/* =====================================================================
   06 · ÇOK OYUNCULU (PeerJS / WebRTC)
        Host otoriter simülasyon + istemci tarafı hareket tahmini,
        20 Hz anlık görüntü (snapshot), 30 Hz girdi, interpolasyon,
        gecikme telafisi (lag compensation)
   ===================================================================== */
const PEER_PREFIX = 'spkprtkl2d-';
const INTERP = 0.1;
const NET = {
  mode: 'off', peer: null, conns: {}, conn: null, code: '', lobby: null, sel: null, pc: 0,
  snapT: 0, sendT: 0, offset: 0, haveOff: false, ping: 0, pingT: 0, selTimer: null, connecting: false
};
function netAvailable() { return typeof Peer !== 'undefined'; }
/* Gömülü/korumalı pencere (ör. Claude'un dosya önizlemesi) — bu tür çerçeveler ağ bağlantılarını ve WebRTC'yi engeller */
const IN_FRAME = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
const IN_PREVIEW = IN_FRAME && (() => {
  let o = ''; try { o = String(self.origin !== undefined ? self.origin : location.origin); } catch (e) { }
  let h = ''; try { h = String(location.hostname); } catch (e) { }
  o += ' ' + h;
  return /^null\b/.test(o) || /claude|anthropic|usercontent/i.test((document.referrer || '') + ' ' + o);
})();
const SANDBOX_MSG = 'Çok oyunculu bu önizleme penceresinde çalışmaz: önizleme, internete ve WebRTC bağlantılarına izin vermiyor. ' +
  'Dosyayı indir (önizlemenin sağ üstündeki indirme düğmesi), sonra Safari veya Chrome\'da doğrudan aç. Arkadaşın da öyle açmalı.';
function netBlockedMsg(base) { return IN_FRAME ? (IN_PREVIEW ? SANDBOX_MSG : base + ' (Oyun gömülü bir pencerede açık; dosyayı indirip tarayıcıda doğrudan açmayı dene.)') : base; }
function rtcAvailable() { return typeof RTCPeerConnection !== 'undefined'; }
/* Bağlantı kurulurken PeerJS içinden gelen yakalanamayan hatalar (ör. engellenen WebSocket) bekleyen işlemi hemen düşürür */
window.addEventListener('error', e => {
  if (!NET.pendingFail) return;
  const fn = String((e && e.filename) || ''), msg = String((e && e.message) || '');
  if (/peerjs/i.test(fn) || /^Script error/i.test(msg) || /websocket|insecure|SecurityError/i.test(msg)) {
    const f = NET.pendingFail; NET.pendingFail = null;
    f(netBlockedMsg('Bağlantı tarayıcı tarafından engellendi (' + (msg || 'güvenlik hatası') + ').'));
    try { e.preventDefault(); } catch (x) { }
  }
});
/* ---- ICE (STUN/TURN) yapılandırması ----
   Farklı ağlardaki oyuncular (mobil veri, CGNAT, kurumsal ağ) çoğu zaman doğrudan
   bağlanamaz; bu durumda trafik bir TURN aktarma sunucusundan geçmelidir.
   Varsayılan: Google + Cloudflare STUN ve PeerJS'in ücretsiz TURN sunucuları.
   Kullanıcı kendi TURN bilgilerini (ör. ExpressTURN / Metered ücretsiz hesap) BAĞLANTI AYARLARI'ndan ekleyebilir. */
const ICE_DEFAULT = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun.cloudflare.com:3478' },
  { urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478'], username: 'peerjs', credential: 'peerjsp' }
];
function turnLoad() { try { const t = JSON.parse(localStorage.getItem('spk_turn') || 'null'); return t && typeof t === 'object' ? t : null; } catch (e) { return null; } }
function turnSave(t) { try { if (t) localStorage.setItem('spk_turn', JSON.stringify(t)); else localStorage.removeItem('spk_turn'); } catch (e) { } }
function turnUrls(t) { return t && t.urls ? String(t.urls).split(/[\s,;]+/).map(u => u.trim()).filter(u => /^(turns?|stun):/i.test(u)) : []; }
function iceConfig(relayOnly) {
  const list = [], t = turnLoad(), urls = turnUrls(t);
  if (urls.length) list.push({ urls, username: t.user || '', credential: t.pass || '' });
  for (const s of ICE_DEFAULT) list.push(s);
  const cfg = { iceServers: list, sdpSemantics: 'unified-plan' };
  if (relayOnly) cfg.iceTransportPolicy = 'relay';
  return cfg;
}
function peerOpts() { return { debug: 1, config: iceConfig() }; }
const NET_SIG_ERR = { 'network': 1, 'server-error': 1, 'socket-error': 1, 'socket-closed': 1, 'disconnected': 1 };
function netStatusChanged() { if (typeof uiNetStatus === 'function') uiNetStatus(); }
/* Host'un eşleştirme sunucusu bağlantısı koparsa (telefon arka plana alındı, ağ değişti) yeniden bağlan */
function hostReconnect() {
  const p = NET.peer;
  if (NET.mode !== 'host' || !p || p.destroyed) return;
  if (p.disconnected) { NET.sigOk = false; netStatusChanged(); try { p.reconnect(); } catch (e) { } }
}
function genCode() { const ch = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 5; i++) s += ch[Math.floor(Math.random() * ch.length)]; return s; }
function netSend(conn, msg) { try { if (conn && conn.open) conn.send(msg); } catch (e) { /* yoksay */ } }
function broadcast(msg) { for (const id in NET.conns) netSend(NET.conns[id], msg); }
/* silent: host'a / istemcilere "ayrılıyorum" denmez (06f: bağlantı koptu, yeniden denenecek) */
function netShutdown(silent) {
  try { PUB.stop(); } catch (e) { }
  // host ayrılıyor: istemciler bunu bilsin ('bye' → yeniden bağlanmayı denemez, dereceli maç iptal) · istemci bilerek çıktıysa
  // ('bye' quitToMenu'de gönderildi) — kapatma biraz bekler ki son mesaj karşıya ulaşsın
  const conns = NET.conns, cc = NET.conn, peer = NET.peer; let late = false;
  if (!silent && NET.mode === 'host') for (const id in conns) { const c = conns[id]; if (c && c.open) { netSend(c, hostByeMsg()); late = true; } }
  if (!silent && NET.mode === 'client' && cc && cc.open && NET.byeAt && performance.now() - NET.byeAt < 3000) late = true;
  for (const id in conns) conns[id]._dead = true;
  const kill = () => {
    try { for (const id in conns) conns[id].close(); } catch (e) { }
    try { if (cc) cc.close(); } catch (e) { }
    try { if (peer) peer.destroy(); } catch (e) { }
  };
  if (late) setTimeout(kill, 300); else kill();
  NET.byeAt = 0; NET.rj = null; NET.pg = {};
  if (NET.selTimer) clearInterval(NET.selTimer);
  if (NET.sigTimer) clearInterval(NET.sigTimer);
  NET.sigTimer = null; NET.sigOk = false; NET.pendingFail = null;
  try { VC.reset(); } catch (e) { }
  NET.vs = {}; NET.lchat = [];
  NET.mode = 'off'; NET.lastSnap = 0; NET.peer = null; NET.conns = {}; NET.conn = null; NET.lobby = null; NET.sel = null; NET.selTimer = null; NET.haveOff = false;
  NET.spec = false; NET.selOn = false; NET.roster = null; // izleyici (06d)
  mgReset(); // host göçü: ardıl listesi, yedek, oda kodu devralma (06g)
}

/* ---------------- HOST ---------------- */
function hostCreate(name, onReady, onErr) {
  if (!netAvailable()) { onErr('PeerJS kütüphanesi yüklenemedi (internet bağlantısı gerekli).'); return; }
  NET.mode = 'host'; G.myId = 'h'; NET.hid = null; NET.pc = 0; pakReset(); pakAddSaved();
  NET.lobby = { players: [{ id: 'h', name, team: 0, bot: false, uid: FR.uid, cos: SHOP.cos() }], specs: [], cfg: { teamSize: 5, fill: true, diff: 'normal', map: 0, ff: true, ev: evPref() ? 1 : 0 }, inGame: false }; // ev: AKŞAM MODU (07o)
  if (!rtcAvailable()) { onErr(netBlockedMsg('Bu tarayıcı WebRTC desteklemiyor.')); return; }
  let opened = false, failed = false;
  const fail = msg => { if (opened || failed) return; failed = true; clearTimeout(to); NET.pendingFail = null; onErr(msg); };
  NET.pendingFail = fail;
  const to = setTimeout(() => fail(netBlockedMsg('Eşleştirme sunucusuna (PeerJS) ulaşılamadı. İnternet bağlantını kontrol et ya da biraz sonra tekrar dene.')), IN_FRAME ? 8000 : 20000);
  const tryOpen = (attempt) => {
    if (failed) return;
    NET.code = genCode();
    let peer;
    try { peer = new Peer(PEER_PREFIX + NET.code.toLowerCase(), peerOpts()); }
    catch (e) { fail(netBlockedMsg('Bağlantı başlatılamadı (' + (e && e.message ? e.message : e) + ').')); return; }
    NET.peer = peer;
    peer.on('open', () => {
      NET.sigOk = true;
      if (!opened) { opened = true; clearTimeout(to); NET.pendingFail = null; onReady(NET.code); }
      netStatusChanged();
    });
    peer.on('error', e => {
      const ty = e && e.type ? e.type : String(e);
      if (NET.peer !== peer) return;
      if (ty === 'unavailable-id' && !opened && attempt < 4) { try { peer.destroy(); } catch (x) { } tryOpen(attempt + 1); return; }
      if (ty === 'peer-unavailable') return; // bir istemci koptu
      if (!opened) { fail(NET_SIG_ERR[ty] ? netBlockedMsg('Eşleştirme sunucusuna (PeerJS) ulaşılamadı (' + ty + '). İnternetini kontrol et ya da biraz sonra tekrar dene.') : netBlockedMsg('Bağlantı hatası: ' + ty)); return; }
      // oda açıldıktan sonraki sunucu hataları odayı kapatmaz; bağlı oyuncular doğrudan bağlı kalır
      NET.sigOk = false; netStatusChanged();
      setTimeout(hostReconnect, 1500);
    });
    peer.on('disconnected', () => { if (NET.peer !== peer) return; NET.sigOk = false; netStatusChanged(); setTimeout(hostReconnect, 500); });
    peer.on('call', c => VC.onCall(c));
    peer.on('connection', conn => {
      conn.on('data', d => hostRecv(conn, d));
      conn.on('close', () => hostDrop(conn));
      conn.on('error', () => hostDrop(conn));
    });
  };
  tryOpen(0);
  if (NET.sigTimer) clearInterval(NET.sigTimer);
  NET.sigTimer = setInterval(hostReconnect, 3000);
}
function lobbyView() { const L = NET.lobby; return { players: L.players, specs: (L.specs || []).map(s => ({ id: s.id, name: s.name, uid: s.uid })), cfg: L.cfg, code: NET.code, vs: NET.vs || {}, pub: !!L.pub, autoIn: L.autoAt ? Math.max(0, (L.autoAt - Date.now()) / 1000) : 0, mv: L.mv || {}, inGame: !!L.inGame, sel: !!NET.sel || rmBusy(), rg: rgMine(), hid: hostId(), sc: MG.sc, tn: tnView(L), at: hmHostAt() }; } // + host kimliği, ardıl listesi (06g)
function broadcastLobby() { if (NET.lobby) mapCfgFix(NET.lobby.cfg); broadcast({ t: 'lobby', lobby: lobbyView() }); if (typeof uiRenderLobby === 'function') uiRenderLobby(); mgLobbyDirty(); }
function hostRecv(conn, d) {
  if (!d || typeof d !== 'object' || conn._dead) return;
  conn._last = conn._rx = performance.now(); // _rx: gerçekten veri geldi (donup dönen host bağlıları buna bakar, 06g)
  if (d instanceof ArrayBuffer) { vcHostAudio(conn, d); return; } // sesli sohbet paketi
  switch (d.t) {
    case 'hello': {
      if (conn._pid) return; // bağlantı başına bir kez
      if (d.mg && (mgHello(conn, d) || tnHello(conn, d))) break; // HOST GÖÇÜ: lobideki yerini anahtarla geri alır (06g) · turnuva maçını izleyen oyuncu (03n)
      if (d.spec) { hostSpecJoin(conn, d); break; } // İZLEYİCİ: maç sürerken de katılabilir (06d)
      if (d.rj && hostRejoin(conn, d)) break; // MAÇA GERİ DÖN: anahtarla ayrılmış yerine döner ya da gerekçeyle reddedilir (06f)
      if (NET.lobby.inGame || NET.sel || rmBusy()) { netSend(conn, { t: 'deny', why: 'Oyun zaten başladı — izleyici olarak katılabilirsin.' }); setTimeout(() => conn.close(), 300); return; }
      if (NET.lobby.players.length >= lobbyMax()) { netSend(conn, { t: 'deny', why: 'Oda dolu (' + lobbyMax() + '/' + lobbyMax() + ').' }); setTimeout(() => conn.close(), 300); return; }
      const id = 'p' + (++NET.pc);
      conn._pid = id; NET.conns[id] = conn;
      const t0 = NET.lobby.players.filter(p => p.team === 0).length, t1 = NET.lobby.players.filter(p => p.team === 1).length;
      NET.lobby.players.push({ id, name: String(d.name || 'Oyuncu').slice(0, 16), team: t0 <= t1 ? (t0 < t1 ? 0 : 1) : 1, bot: false, uid: String(d.uid || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 40), cos: cosClean(d.cos) });
      tnJoin(NET.lobby.players[NET.lobby.players.length - 1]); // turnuvada yeri varsa geri alır (03n)
      netSend(conn, { t: 'welcome', id }); netSend(conn, { t: 'hp', c: performance.now() }); // + ilk gecikme ölçümü (06f)
      setTimeout(() => pakSendAll(conn), 300); // içerik (özel NPC resim/ses) — 06b
      broadcastLobby();
      setTimeout(vcBroadcastDir, 400);
      uiToast((d.name || 'Oyuncu') + ' lobiye katıldı');
      break;
    }
    case 'ping': netSend(conn, { t: 'pong', c: d.c }); break;
    case 'hq': rjPong(conn, d); break; // host'un ölçtüğü gecikme (06f)
    case 'probe': { // açık sunucu eşleşmesi gecikme yoklaması (02o): oyuncu eklenmez, bağlantı birkaç sn'de kapanır
      if (conn._pid) break;
      netSend(conn, { t: 'probe', c: d.c, p: PUB.humans(), g: NET.lobby && (NET.lobby.inGame || NET.sel || rmBusy()) ? 1 : 0, rg: rgMine() });
      if (!conn._probeT) conn._probeT = setTimeout(() => { if (!conn._pid) try { conn.close(); } catch (e) { } }, 6000);
      break;
    }
    case 'bye': conn._bye = 1; break; // istemci bilerek çıktı: geri dönemez (06f)
    case 'mgq': mgQuery(conn, d); break; // host göçü: "bu maçı sen mi yürütüyorsun?" (06g)
    case 'mgnew': mgNewHost(d); break; // yeni host oda kodunu alamadı, kendini duyurdu: donup döndüysem ona geçerim (06g)
    case 'pk0': case 'pk1': if (!conn._spec) pakRecv(conn, d); break; // istemcinin yüklediği içerik (06b) · izleyici yükleyemez
    case 'spec': if (conn._pid) hostSpecSet(conn._pid, !!d.on); break; // lobide oyuncu ↔ izleyici (06d)
    case 'cos': { // maç sonu lobiye dönünce güncel kozmetik + seviye (02m) · yalnızca lobide, saniyede en fazla bir
      const now = performance.now(); if (!conn._pid || NET.lobby.inGame || now - (conn._cosT || 0) < 1000) break; conn._cosT = now;
      const lp = NET.lobby.players.find(p => p.id === conn._pid) || (NET.lobby.specs || []).find(p => p.id === conn._pid);
      if (lp) { lp.cos = cosClean(d.cos); broadcastLobby(); }
      break;
    }
    case 'rm': rmHostRecv(conn, d); break; // 3B lobi odası: konum, emote, arcade (03o)
    case 'tr': if (conn._pid) tkRelay(conn._pid, d); break; // takas: lobideki iki oyuncu arasında (02s)
    case 'vt': if (conn._pid) vcHostSet(conn._pid, d.vm ? 1 : 0, d.vt ? 1 : 0); break;
    case 'mu': ytHostMu(conn, d); break; // maçta müzik dinliyor: kulaklık + notalar (08q)
    case 'chat': if (G.running && S && conn._pid) hostChat(conn._pid, d.m); break;
    case 'lchat': if (conn._pid) lobbyChatHost(conn._pid, d.m); break;
    case 'pick': if (NET.sel) { selApplyPick(conn._pid, d.agent); } break;
    case 'lock': if (NET.sel) { selApplyLock(conn._pid); } break;
    case 'ban': if (NET.sel) banApplyVote(conn._pid, d.agent); break; // ajan yasaklama oyu (06c)
    case 'banlock': if (NET.sel) banApplyLock(conn._pid); break;
    case 'mvote': if (conn._pid) mvHost(conn._pid, d.m); break; // harita oylaması (06c)
    case 'in': {
      if (!G.running || !S) return;
      const p = S.pmap[conn._pid]; if (!p || p.ctrl !== 'remote') return;
      if (p._fpSync) { p._fpSync = 0; p.lastFp = d.fp | 0; p.lastJc = d.jc | 0; } // geri dönüş / göç: sayaçlar eşitlenir, boşa atış yok
      const jz = p.alive ? (PKMAP ? clamp(+d.jz || 0, -420, 420) : FLR ? clamp(+d.jz || 0, -FLR.fl, FLR.fl + 90) : clamp(+d.jz || 0, 0, 90)) : 0; // iki kat: rampa / bant
      let nb = false;
      if (p.alive && d.pv >= p.posVer && isFinite(d.x) && isFinite(d.y)) {
        const nx = clamp(+d.x, PR, WW - PR), ny = clamp(+d.y, PR, WH - PR);
        nb = nbPush(p, +d.ts, nx, ny, jz, d.pv | 0); // gönderenin saatiyle tampona: host adımında yumuşakça uygulanır (nbApply)
        if (!nb) nbSet(p, nx, ny, jz, 15); // saatsiz mesaj: eskisi gibi hemen
      }
      const inp = p.input;
      inp.ang = +d.ang || 0; inp.mvx = +d.mvx || 0; inp.mvy = +d.mvy || 0; inp.walk = !!d.walk; inp.fire = !!d.fire;
      inp.fp = d.fp | 0; inp.alt = !!d.alt; inp.use = !!d.use; inp.crouch = !!d.cr; inp.pitch = clamp(+d.pt || 0, -1.45, 1.45); inp.jc = d.jc | 0;
      if (!nb || !p.alive) p.jz = jz; // tampondaysa yükseklik de konumla birlikte gelir
      p.ang = inp.ang; p.pitch = inp.pitch; p.netMv = clamp(+d.mv || 0, 0, 3); p.rt = +d.rt || 0;
      break;
    }
    case 'act': {
      if (!G.running || !S) return;
      const p = S.pmap[conn._pid]; if (!p) return;
      if (d.a === 'abil') useAbility(p, d.k, { x: +d.tx, y: +d.ty, ang: +d.ang });
      else if (d.a === 'buy') buyItem(p, d.it);
      else if (d.a === 'reload') startReload(p);
      else if (d.a === 'slot') switchSlot(p, d.s | 0);
      else if (d.a === 'drop') dropBomb(p);
      else if (d.a === 'req') requestBomb(p);
      else if (d.a === 'emote') hostEmote(p, d.e);
      else if (d.a === 'dec') hostDecor(p, d.i); // dekorla etkileşim (07v)
      else if (d.a === 'sd') { if (d.q) qHostAsk(p, d.q | 0); else hostSd(p); } // gizli kapı (03r)
      else if (d.a === 'gls') hostGlass(p, d.i); // koşarak kırılan vitrin camı (01g)
      else if (d.a === 'tmo') hostTimeout(p); // maç kuralları (03e): taktik mola, teslim / atma oylaması, oy
      else if (d.a === 'vsur') hostSurrender(p);
      else if (d.a === 'vkick') hostKickVote(p, String(d.id || ''));
      else if (d.a === 'vote') hostVote(p, !!d.y);
      else if (d.a === 'ping') hostPing(p, d); // iletişim (03f): ping, telsiz, sprey — host doğrular, sınırlar
      else if (d.a === 'radio') hostRadio(p, d.i);
      else if (d.a === 'spray') hostSpray(p, d);
      else if (frOn()) frAct(p, d); // serbest mod: silah / NPC / pill istekleri (03d)
      break;
    }
  }
}
function hostDrop(conn) {
  const id = conn._pid; if (!id || NET.conns[id] !== conn) return;
  delete NET.conns[id];
  if (NET.vs) delete NET.vs[id];
  setTimeout(vcBroadcastDir, 50);
  try { conn.close(); } catch (e) { }
  if (hostSpecDrop(id)) return; // izleyici ayrıldı (06d)
  if (G.running && S && S.pmap[id]) {
    // yerine bot geçer; bilerek çıkmadıysa / atılmadıysa YERİ AYRILIR: anahtarıyla geri dönebilir (06f)
    const p = S.pmap[id], nm = String(p.name).replace(/ \(BOT\)$/, ''), res = rjHostDrop(id, conn, p);
    p.ctrl = 'bot'; p.isBot = true; p.ai = rjBotAI(p); p.name = nm + ' (BOT)';
    emit({ k: 'msg', small: nm + (res ? ' BAĞLANTISI KOPTU — BOT OYNUYOR' : ' AYRILDI — BOT DEVRALDI') });
  } else if (NET.lobby) {
    const lp = NET.lobby.players.find(p => p.id === id);
    NET.lobby.players = NET.lobby.players.filter(p => p.id !== id);
    if (NET.sel) { NET.sel.players = NET.sel.players.filter(p => p.id !== id); selBroadcast(); }
    broadcastLobby();
    if (lp) uiToast(lp.name + ' ayrıldı');
  }
}
/* Uzak oyuncunun konumu (host). İstemcinin ~30 Hz 'in' mesajları ağda düzensiz aralıklarla gelir; geldiği anda atanınca oyuncu
   host'ta kare kare zıplıyor, 20 Hz anlık görüntüyle de bu düzensizlik öbür istemcilere taşınıyordu (karşıdaki oyuncular takılarak
   yürüyordu). Mesaj gönderenin saatiyle (ts) küçük bir tampona girer; her host adımında (60 Hz) iki örnek arasında ilerletilir.
   Gecikme = gönderim aralığı + dalgalanmaya göre 25–120 ms; örnek gecikirse en çok 0.1 sn düz devam edilir. Tek yol bu olduğu için
   host'un ekranı, isabet / geri sarma geçmişi (HIST) ve anlık görüntüler aynı akıcı konumu kullanır. */
const NETB = new WeakMap();
function nbPush(p, ts, x, y, z, pv) {
  if (!(ts > 0) || !isFinite(ts)) return false;
  const now = performance.now() / 1000, dl = now - ts;
  let B = NETB.get(p);
  if (!B || ts < B.lt - 1 || Math.abs(dl - B.off) > 1.5) { B = { q: [], off: dl, jit: 0.004, iv: 1 / 30, bd: 0.04, lt: ts - 1 / 30 }; NETB.set(p, B); } // yeni bağlantı / yenilenen sayfa: saat baştan
  if (ts <= B.lt) return true; // eski ya da aynı örnek
  if (ts - B.lt > 0.5) B.q.length = 0; // uzun ara (kopup dönme): eski örneklerle karıştırma
  else B.iv += (clamp(ts - B.lt, 0.005, 0.2) - B.iv) * 0.1;
  B.lt = ts;
  if (dl < B.off) B.off = dl; else B.off += (dl - B.off) * 0.002; // en kısa gecikme = dalgalanmasız yol
  B.jit += (Math.max(0, dl - B.off) - B.jit) * 0.05;
  B.q.push([ts, x, y, z, pv]); if (B.q.length > 40) B.q.shift();
  return true;
}
/* konumu uygula: duvarın içindeyse ~0.5 sn sonra en yakın boş yere (eskisi gibi) */
function nbSet(p, x, y, z, lim) {
  PKZ = PKMAP ? z : 0; const hit = circleHits(x, y, PR - 3); PKZ = 0;
  if (!hit || dist(x, y, p.x, p.y) < 4) { p.x = x; p.y = y; p._rej = 0; }
  else if (++p._rej > lim) { const f = findFree(x, y, PR); p._rej = 0; setPos(p, f.x, f.y); } // oyuncu host'ta eski yerde "donmuş" kalmasın
}
/* hostTick başında: tampondaki konumları oynat */
function nbApply(dt) {
  if (NET.mode !== 'host' || !S) return;
  const now = performance.now() / 1000 - Math.max(0, simAcc - dt); // bu adımın gerçek zamanı (bir karede iki adım çalışırsa ikisi farklı anlardır)
  for (const p of S.players) {
    if (p.ctrl !== 'remote') continue; const B = NETB.get(p); if (!B) continue; const q = B.q;
    while (q.length && q[0][4] < p.posVer) q.shift(); // ışınlanma / yeniden doğuştan önceki örnekler
    if (!p.alive) { q.length = 0; continue; }
    if (!q.length) continue;
    B.bd += (clamp(0.6 * B.iv + 1.5 * B.jit + 0.008, 0.025, 0.12) - B.bd) * Math.min(1, dt * 2);
    const t = now - B.off - B.bd; // gönderenin saatinde oynatma anı
    while (q.length > 2 && q[1][0] <= t) q.shift();
    const late = t > q[q.length - 1][0] + 0.1; if (late && B.hold) continue; B.hold = late; // yeni örnek yok: son konum bir kez uygulanır, sonra host'un konumuna dokunulmaz
    const a = q[0]; let x = a[1], y = a[2], z = a[3];
    if (q.length > 1 && t > a[0]) {
      const b = q[1], dd = Math.abs(b[1] - a[1]) + Math.abs(b[2] - a[2]), span = Math.max(1e-3, b[0] - a[0]);
      if (dd > 160) { if (t >= b[0]) { x = b[1]; y = b[2]; z = b[3]; } } // kat geçişi / ışınlanma: atlar
      else if (t <= b[0]) { const f = (t - a[0]) / span; x = lerp(a[1], b[1], f); y = lerp(a[2], b[2], f); z = lerp(a[3], b[3], f); }
      else { // yeni örnek gecikti: kısa süre aynı hızla devam
        x = b[1]; y = b[2]; z = b[3];
        const e = Math.min(t - b[0], 0.1), vx = (b[1] - a[1]) / span, vy = (b[2] - a[2]) / span;
        if (span > 0.004 && Math.hypot(vx, vy) < RUN * 2) { const ex = x + vx * e, ey = y + vy * e; PKZ = PKMAP ? z : 0; if (!circleHits(ex, ey, PR - 3)) { x = ex; y = ey; } PKZ = 0; }
      }
    }
    nbSet(p, x, y, z, 30); p.jz = z;
  }
}
function hostKick(id, why) { if (NET.rj) NET.rj.ban[id] = 1; /* atılan geri dönemez (06f) */ const c = NET.conns[id]; if (c) { netSend(c, { t: 'deny', why: why || 'Host tarafından çıkarıldın.' }); setTimeout(() => { try { c.close(); } catch (e) { } }, 200); } }

/* ---------------- AJAN SEÇİMİ (host/tek oyunculu ortak) ---------------- */
function selStart(players, cfg) {
  cfg = Object.assign({}, cfg); delete cfg.bans;
  modeCfgFix(cfg, true); players = w2Fit(players, cfg); // 2'ye 2: takım başına en fazla 2 insan (03l)
  players = mgSelPlayers(players); // host göçünden sonra henüz dönmeyen oyuncu kadroya girmez (06g)
  rkPrep(players, cfg); // DERECELİ: puana göre takımlar + puanlar + maç kimliği (06e)
  if (cfg.map === MAP_VOTE && cfg.mode !== 'pk') { const L = NET.lobby, m = mapVotePick(L); cfg.mapVote = mvCounts(L)[m]; cfg.map = m; } // harita oylaması (06c)
  if (cfg.map >= 0 && !mapOpen(cfg.map)) cfg.map = -1; // kilitli harita (01h)
  if (cfg.map === undefined || cfg.map === null || cfg.map < 0) cfg.map = pick(openMaps());
  if (cfg.mode === 'pk') cfg.pkSeed = randi(1, 2000000000); // PARKUR: 5 parkur bu tohumdan üretilir
  NET.sel = { players: players.map(p => ({ id: p.id, name: p.name, team: p.team, cos: p.cos, uid: p.uid || undefined })), picks: {}, locks: {}, remain: 35, cfg };
  banInit(NET.sel); // ajan yasaklama evresi (06c)
  try { PUB.beat(); } catch (e) { } // açık sunucu listesinde "maç başladı" olarak işaretle
  if (NET.selTimer) clearInterval(NET.selTimer);
  let last = Date.now();
  NET.selTimer = setInterval(() => {
    const now = Date.now(); NET.sel.remain -= (now - last) / 1000; last = now;
    if (NET.sel.ph === 'ban') { if (NET.sel.remain <= 0 || banAllLocked(NET.sel)) banFinish(); else selBroadcast(); return; }
    const allLocked = NET.sel.players.every(p => NET.sel.locks[p.id]);
    if (NET.sel.remain <= 0 || allLocked) { clearInterval(NET.selTimer); NET.selTimer = null; selFinish(); }
    else selBroadcast();
  }, 250);
  selBroadcast();
  if (cfg.mode === 'pk' || cfg.mode === 'dm' || cfg.mode === 'td' || cfg.mode === 'gv') { clearInterval(NET.selTimer); NET.selTimer = null; selFinish(); } // parkurda ve deathmatch'te ajan seçimi yok (yetenek yok: karakter görünüşü rastgele)
}
function selTaken(team, agent, exceptId) {
  if (banBanned(agent)) return true; // yasaklı ajanı kimse alamaz (06c)
  return NET.sel.players.some(p => p.team === team && p.id !== exceptId && NET.sel.picks[p.id] === agent);
}
/* ağdan gelen ajan kimliği gerçek bir ajan mı ('constructor' / 'toString' gibi nesne alanları değil) */
function agentOk(a) { return typeof a === 'string' && AGENT_IDS.includes(a); }
function selApplyPick(id, agent) {
  const s = NET.sel; if (!s || s.ph === 'ban' || !agentOk(agent) || s.locks[id]) return;
  const pl = s.players.find(p => p.id === id); if (!pl) return;
  if (selTaken(pl.team, agent, id)) return;
  s.picks[id] = agent; selBroadcast();
}
function selApplyLock(id) {
  const s = NET.sel; if (!s || s.ph === 'ban' || !s.picks[id]) return;
  s.locks[id] = true; selBroadcast();
}
function selBroadcast() {
  if (!NET.sel) return;
  if (NET.mode === 'host') broadcast({ t: 'sel', sel: NET.sel });
  if (typeof uiRenderSelect === 'function') uiRenderSelect(NET.sel);
}
function selFinish() {
  const s = NET.sel, humans = [];
  for (const p of s.players) {
    let ag = s.picks[p.id];
    if (!ag || selTaken(p.team, ag, p.id)) { const free = AGENT_IDS.filter(a => !selTaken(p.team, a, p.id)); ag = pick(free); s.picks[p.id] = ag; }
    humans.push({ id: p.id, name: p.name, team: p.team, agent: ag, bot: false, cos: p.cos ? cosClean(p.cos) : undefined, uid: p.uid || undefined });
  }
  const roster = buildRoster(humans, s.cfg);
  NET.sel = null;
  // lobide/ajan seçiminde uzun süre sessiz kalan istemciler maç başında düşürülmesin;
  // istemcinin büyük haritayı yüklemesi için de ek süre tanı
  for (const id in NET.conns) NET.conns[id]._last = performance.now() + 20000;
  if (rmGate(roster, s.cfg)) return; // 3B oda: kapsül sürüklenmesi bitince başlar (03o)
  launchGame(roster, s.cfg);
}
const BOT_NAMES = ['Kuzgun', 'Atlas', 'Ege', 'Poyraz', 'Kor', 'Demir', 'Yıldız', 'Tufan', 'Alaz', 'Bora', 'Kaya', 'Sarp'];
function buildRoster(humans, cfg) {
  if (cfg.mode === 'dm') return dmRoster(humans, cfg); // herkes kendi takımı (03h)
  if (cfg.mode === 'gv') return gvRoster(humans, cfg); // görev: herkes aynı takımda + kopyalar (03p)
  if (cfg.mode === 'tr') return humans.map(h => Object.assign({}, h, { team: 0 })); // poligon: hedefler oyunun içinde (03g)
  const roster = humans.map(h => Object.assign({}, h));
  const names = shuffle(BOT_NAMES.slice());
  let bn = 0;
  for (const team of [0, 1]) {
    let n = roster.filter(r => r.team === team).length;
    const target = cfg.fill ? cfg.teamSize : cfg.mode === 'fr' ? n : Math.max(1, n); // serbest: boş takıma bot eklenmez
    while (n < target) {
      const used = new Set(roster.filter(r => r.team === team).map(r => r.agent).concat(cfg.bans || [])); // yasaklı ajanlar botlara da verilmez (06c)
      const ag = pick(AGENT_IDS.filter(a => !used.has(a)));
      roster.push({ id: 'b' + (++bn), name: names[(bn - 1) % names.length], team, agent: ag, bot: true, cos: cosRandomBot() });
      n++;
    }
  }
  return roster;
}
function launchGame(roster, cfg) {
  G.mode = NET.mode === 'host' ? 'host' : 'sp';
  if (NET.mode === 'host') cfg.mid = rjNewId(10); else delete cfg.mid; // maç kimliği: yeniden katılma anahtarları bu maça bağlı (06f)
  if (NET.lobby) NET.lobby.pld = 1; // maçtan dönünce istasyonda başlanır (03pb)
  modeLaunch(cfg); // 2'ye 2'nin açık bölgesi (03l)
  cfg.tod = todRoll(cfg); // gündüz / gece (07o): start ile herkese gider
  G.cfg = cfg; NET.roster = NET.mode === 'host' ? roster : null; // geç gelen izleyiciye gönderilir (06d)
  createGame(roster, cfg);
  for (const id in (NET.vs || {})) if (S.pmap[id]) { S.pmap[id].vm = NET.vs[id].vm; S.pmap[id].vt = NET.vs[id].vt; }
  if (NET.mode === 'host') { for (const id in NET.conns) { NET.conns[id]._snPrev = null; NET.conns[id]._evq = []; } NET.lobby.inGame = true; NET.lobby.autoAt = 0; try { PUB.beat(); } catch (e) { } broadcast({ t: 'start', roster, cfg }); rjHostStart(roster, cfg); vcBroadcastDir(); }
  uiStartGame();
}

/* ---------------- ANLIK GÖRÜNTÜ (SNAPSHOT) ---------------- */
function snapP(p) {
  const st = {}; for (const k in p.st) if (p.st[k] > 0) st[k] = r2(p.st[k]);
  return {
    id: p.id, name: p.name, team: p.team, agent: p.agent, isBot: p.isBot, x: r1(p.x), y: r1(p.y), ang: r2(p.ang), pitch: r2(p.pitch || 0), vx: r1(p.vx), vy: r1(p.vy),
    hp: Math.ceil(p.hp), armor: Math.ceil(p.armor), alive: p.alive, credits: p.credits, primary: p.primary, secondary: p.secondary, slot: p.slot,
    ammo: p.ammo, ch: p.ch, ult: p.ult, st, slowAmt: p.slowAmt, zoneSlow: r2(p.zoneSlow), zoneFire: r2(p.zoneFire), hasBomb: p.hasBomb, kit: p.kit ? 1 : 0,
    plantT: r2(p.plantT), defT: r2(p.defT), crouch: p.crouch, kills: p.kills, deaths: p.deaths, dmg: Math.round(p.dmg), posVer: p.posVer, reloadT: r2(p.reloadT),
    switchT: r2(p.switchT), bloom: Math.round(p.bloom * 1000) / 1000, scoped: p.scoped, spd: Math.round(p.spd), shotN: p.shotN, jz: r1(p.jz || 0), rbT: r2(p.rbT || 0), tk: p.tk || 0, vm: p.vm ? 1 : 0, vt: p.vt ? 1 : 0, mu: p.mu ? 1 : 0,
    gl: p.ggL | 0, rsp: r1(p.respawnAt || 0), prot: r1(p.prot || 0), pill: p.pill || '', modSpd: p.modSpd || 0, gr: p.gr || [0, 0, 0], gk: p.gk | 0, // bombalar (03j)
    pkCp: p.pkCp | 0, pkW: p.pkW | 0, pkP: r2(p.pkP || 0), pkF: p.pkF || 0, pkSum: r2(p.pkSum || 0), pkT: r1(p.pkT || 0)
  };
}
function makeSnapshot() {
  return Object.assign(gvSnap(), { // + görev / hikâye durumu: gv, gp, gb, ge (03p)
    tm: r2(S.time), ph: S.phase, pt: r2(S.phaseT), rd: S.round, ff: ffOn() ? 1 : 0, td: S.cfg.tod | 0, sc: S.score, sw: S.swapped ? 1 : 0, mw: S.matchWinner, res: S.lastResult,
    pl: S.players.map(snapP),
    pj: S.proj.map(pr => { const o = { id: pr.id, type: pr.type, x: r1(pr.x), y: r1(pr.y), vx: r1(pr.vx), vy: r1(pr.vy), team: pr.team, r: pr.r, trav: r1(pr.trav), maxD: r1(pr.maxD), gh: pr.ghost ? 1 : 0 };
      if (pr.type === 'nade') { o.k = pr.data.k; o.fz = pr.data.fz; o.h0 = pr.data.h0; o.fu = r2(pr.life); o.ow = pr.owner; } return o; }), // bomba: tür, düşme mesafesi, fünye (03j)
    ar: S.areas.map(a => ({ id: a.id, type: a.type, x: r1(a.x), y: r1(a.y), r: a.r, t: r2(a.t), dur: a.dur, team: a.team, owner: a.owner, pts: a.pts, pr: a.pr })),
    dp: S.deps.map(d => ({ id: d.id, type: d.type, x: r1(d.x), y: r1(d.y), team: d.team, owner: d.owner, hp: Math.ceil(d.hp || 0), hr: d.hr, ang: r2(d.ang || 0), aim: r2(d.aim || 0), arm: r2(d.arm || 0), trig: r2(d.trig || 0), wind: r2(d.wind || 0), r: d.r || 0 })),
    bm: S.beams.map(b => ({ id: b.id, type: b.type, x1: b.x1, y1: b.y1, x2: b.x2, y2: b.y2, w: b.w, wind: r2(b.wind), shots: b.shots, team: b.team })),
    tw: S.twalls.map(w => ({ id: w.id, tiles: w.tiles, hp: Math.ceil(w.hp), t: r1(w.t) })),
    sp: { state: S.bomb.state, carrier: S.bomb.carrier, x: r1(S.bomb.x), y: r1(S.bomb.y), t: r2(S.bomb.t), site: S.bomb.site, defuser: S.bomb.defuser, prog: r2(S.bomb.prog), half: S.bomb.half },
    ob: S.orbs, cp: S.corpses, cd: S.cards || [], rb: (S.rb || []).map(r => r2(r.cd)), hl: (S.heal || []).map(h => h.cd > 0 ? 1 : 0), ev: S.evq.slice(),
    pk: S.pk ? { bk: S.pk.bk, fin: S.pk.fin, w: S.pk.winner, c: S.pk.champ, t0: r2(S.pk.t0) } : 0,
    np: S.npcs ? S.npcs.map(n => [n.id, n.k, r1(n.x), r1(n.y), Math.ceil(n.hp || 0)]) : 0, nk: pakMeta(S.npcK),
    am: S.arena ? { m: S.arena.m, sc: S.arena.sc.map(r1), z: S.arena.z, zi: S.arena.zi, zt: r1(S.arena.zt), own: S.arena.own, win: S.arena.win, kl: S.arena.kl || 0, rk: S.arena.rk || 0 } : 0, // + deathmatch: öldürme sınırı, son sıralama (03h)
    mr: rulesSnap(), // maç kuralları: uzatma, taktik mola, oylama (03e)
    sy: spraySnap(), // duvardaki spreyler (03f): geç gelen anlık görüntüde de görünür
    gl: S.gl || undefined, // kırık vitrin camları (01g)
    cb: S.cb | 0, // vurulan güvenlik kameraları (01e): maç boyunca SİNYAL YOK
    sd: S.sd | 0, // gizli kapı açıldı (03r)
    sv: specCount(), // izleyici sayısı (skor tablosu, 06d)
    pg: NET.pg || 0 // host'un ölçtüğü gecikmeler (06f): 2 sn'de bir değişir
  });
}
function netHostUpdate(dt) {
  if (NET.mode !== 'host') { S.evq.length = 0; return; }
  NET.hbT = (NET.hbT || 0) - dt;
  if (NET.hbT <= 0) {
    NET.hbT = 1;
    const now = performance.now();
    for (const id in NET.conns) { const c = NET.conns[id]; if (!c._last) c._last = now; if (now - c._last > 10000) hostDrop(c); }
  }
  NET.snapT -= dt;
  if (NET.snapT > 0) return;
  NET.snapT = 1 / 20;
  const snap = makeSnapshot();
  mgHostSnap(snap); // host göçü: ardıllara yedek (~1 sn + önemli olaylar, 06g)
  S.evq.length = 0;
  // FARK (delta) GÖNDERİMİ: kanal sıralı + güvenilir olduğundan her istemciye yalnızca son
  // gönderilenden bu yana DEĞİŞEN alanlar gider (veri ~4-5 kat azalır). Bağlantısı yavaş olan
  // istemcinin kuyruğu dolarsa o anlık görüntü atlanır (olaylar biriktirilir) — hat tıkanmaz.
  const J = { top: {}, pl: {} };
  for (const k in snap) if (k !== 'pl' && k !== 'ev') J.top[k] = JSON.stringify(snap[k]);
  for (const sp of snap.pl) { const o = J.pl[sp.id] = {}; for (const k in sp) o[k] = JSON.stringify(sp[k]); }
  for (const id in NET.conns) {
    const c = NET.conns[id]; if (!c || !c.open) continue;
    const q = c._evq || (c._evq = []);
    const cp = S.pmap[id];
    for (const e of snap.ev) if (e.tmo === undefined || (cp && cp.team === e.tmo)) q.push(e); // takıma özel olaylar (ping, telsiz) yalnızca o takıma
    if (q.length > 400) q.splice(0, q.length - 400);
    const dc = c.dataChannel;
    if (dc && dc.bufferedAmount > 96 * 1024) { c._skip = (c._skip || 0) + 1; continue; }
    // her 2 sn'de bir TAM görüntü: istemcide herhangi bir şey kaymışsa (oyuncu görünmez kalmış vb.) kendiliğinden düzelir
    if ((c._kf = (c._kf || 0) + 1) >= 40) { c._kf = 0; c._snPrev = null; }
    const prev = c._snPrev || (c._snPrev = { top: {}, pl: {} }), out = {};
    for (const k in J.top) if (k === 'tm' || prev.top[k] !== J.top[k]) { out[k] = snap[k]; prev.top[k] = J.top[k]; }
    out.ev = q.splice(0, q.length);
    out.pl = [];
    for (const sp of snap.pl) {
      const pj = J.pl[sp.id], pp = prev.pl[sp.id] || (prev.pl[sp.id] = {});
      let o = null;
      for (const k in pj) if (pp[k] !== pj[k]) { (o || (o = { id: sp.id }))[k] = sp[k]; pp[k] = pj[k]; }
      if (o) out.pl.push(o);
    }
    netSend(c, { t: 's', s: out });
  }
}

/* ---------------- İSTEMCİ ---------------- */
const NAT_MSG = 'Oda bulundu ama host ile bağlantı kurulamadı (NAT / güvenlik duvarı engeli — farklı ağlarda sık olur). ' +
  'Çözüm: ana menü → BAĞLANTI AYARLARI\'ndan ücretsiz bir TURN sunucusu ekleyin (host\'un eklemesi genelde yeterli) ve odayı yeniden kurup tekrar deneyin.';
/* spec: izleyici olarak katıl (06d) · opt (06f): { rj: yeniden katılma anahtarı, peer: hedef eş kimliği (6b host göçü), quick: kısa süreler, mg: durumu koruyarak dön (06g) }
   onErr(mesaj, kod): kod 'deny:<sebep>' (host reddetti) · 'nf' (oda bulunamadı) · yoksa ağ / zaman aşımı */
function clientJoin(code, name, onOk, onErr, onStatus, spec, opt) {
  opt = opt || {};
  if (!netAvailable()) { onErr('PeerJS kütüphanesi yüklenemedi (internet bağlantısı gerekli).'); return; }
  code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length < 4) { onErr('Geçerli bir oda kodu gir.'); return; }
  if (!rtcAvailable()) { onErr(netBlockedMsg('Bu tarayıcı WebRTC desteklemiyor.')); return; }
  NET.mode = 'client'; NET.connecting = true; NET.denyWhy = null; NET.hostBye = false; NET.joinCode = code;
  let target = opt.peer || PEER_PREFIX + code.toLowerCase(), pubTried = !!opt.peer;
  const st = m => { if (onStatus) onStatus(m); };
  let stage = 'server', tries = 0, done = false, peer = null;
  const fail = (msg, kod, x) => { // x: ret mesajı (06f: maç bittiyse dereceli sonuç)
    if (done) return; done = true; clearTimeout(to);
    if (!peer || NET.peer === peer) { NET.connecting = false; NET.pendingFail = null; NET.conn = null; netShutdown(true); } // bu arada başka bağlantı kurulduysa ona dokunma
    onErr(msg, kod, x);
  };
  NET.pendingFail = fail;
  const to = setTimeout(() => fail(stage === 'server' ? netBlockedMsg('Eşleştirme sunucusuna (PeerJS) ulaşılamadı. İnternet bağlantını kontrol et ya da biraz sonra tekrar dene.')
    : stage === 'room' ? 'Oda bulunamadı. Kodu kontrol et; host\'un oyunu açık ve lobide olmalı.' : NAT_MSG, stage === 'room' ? 'nf' : ''), opt.quick ? 12000 : 35000);
  st('Eşleştirme sunucusuna bağlanılıyor…');
  try { peer = new Peer(peerOpts()); }
  catch (e) { fail(netBlockedMsg('Bağlantı başlatılamadı (' + (e && e.message ? e.message : e) + ').')); return; }
  NET.peer = peer;
  peer.on('call', c => VC.onCall(c));
  if (IN_FRAME) setTimeout(() => { if (!done && stage === 'server') fail(netBlockedMsg('Eşleştirme sunucusuna (PeerJS) ulaşılamadı.')); }, 8000);
  const attempt = () => {
    if (done || NET.peer !== peer) return;
    stage = 'room'; st(tries ? 'Oda aranıyor… (' + (tries + 1) + '. deneme)' : 'Oda aranıyor…');
    const c = peer.connect(target, { reliable: true, serialization: 'json' });
    NET.conn = c;
    const mine = () => NET.conn === c && !done;
    // ICE durumunu izle: "checking" → NAT geçişi sürüyor, "failed" → doğrudan/aktarma yolu yok
    let polls = 0;
    const watchIce = () => {
      if (!mine()) return;
      const pc = c.peerConnection;
      if (!pc) { if (++polls < 150) setTimeout(watchIce, 100); return; }
      const h = () => {
        if (!mine()) return;
        const s2 = pc.iceConnectionState;
        if (s2 === 'checking' || s2 === 'new') { stage = 'ice'; st('Oda bulundu, bağlantı kuruluyor (NAT geçişi)…'); }
        else if (s2 === 'failed') fail(NAT_MSG);
      };
      pc.addEventListener('iceconnectionstatechange', h); h();
    };
    watchIce();
    c.on('open', () => { if (!mine()) return; stage = 'hello'; st('Bağlandı, lobiye giriliyor…'); netSend(c, { t: 'hello', name, uid: FR.uid, cos: SHOP.cos(), spec: spec ? 1 : 0, rj: opt.rj || undefined, mg: opt.mg ? { id: G.myId } : undefined }); }); // mg: donup dönen eski host — maç durumu korunur (06g)
    c.on('data', d => {
      if (NET.conn !== c) return;
      if (d && d.t === 'welcome') { if (done) return; done = true; NET.connecting = false; clearTimeout(to); NET.pendingFail = null; G.myId = d.id; NET.spec = !!d.spec; pakReset(); mgArm(peer); onOk(d); if (!d.spec) setTimeout(pakUploadSaved, 300); } // mgArm: ardıl olursam başkaları bana bağlanır (06g)
      else if (d && d.t === 'deny') { NET.denyWhy = String(d.why || '').slice(0, 140); fail(d.why, 'deny:' + String(d.rj || ''), d); return; } // maçtayken: bağlantı kapanınca bu sebep gösterilir
      clientRecv(d);
    });
    const onClose = () => {
      if (NET.conn !== c) return;
      if (NET.connecting) { if (stage === 'ice' || stage === 'hello') fail(stage === 'ice' ? NAT_MSG : 'Host bağlantıyı kapattı.', ''); }
      else clientLost();
    };
    c.on('close', onClose);
    c.on('error', onClose);
  };
  peer.on('open', () => { if (NET.peer === peer) attempt(); });
  peer.on('error', e => {
    if (NET.peer !== peer) return;
    const ty = e && e.type ? e.type : String(e);
    if (!NET.connecting) return; // maç sırasında sunucu hataları önemsiz (veri doğrudan akar)
    if (ty === 'peer-unavailable') {
      // host'un sunucu bağlantısı geçici kopmuş olabilir (ör. telefonda başka uygulamaya geçti): birkaç kez dene
      if (++tries < (opt.quick ? 2 : 4)) { stage = 'room'; st('Oda henüz bulunamadı, tekrar deneniyor… (' + tries + '/' + (opt.quick ? 1 : 3) + ')'); setTimeout(attempt, opt.quick ? 1200 : 2000); }
      else if (!pubTried) { // host değişmiş olabilir (06g): açık odaysa kayıttaki yeni host'a bağlan
        pubTried = true;
        mgPubHost(code).then(h => { if (done || NET.peer !== peer) return; if (h && h !== target) { target = h; tries = 0; attempt(); } else fail('Oda bulunamadı. Kodu kontrol et; host\'un oyunu açık ve lobide olmalı. (Host telefondaysa kodu paylaşırken oyunu arka planda bırakmasın.)', 'nf'); });
      }
      else fail('Oda bulunamadı. Kodu kontrol et; host\'un oyunu açık ve lobide olmalı. (Host telefondaysa kodu paylaşırken oyunu arka planda bırakmasın.)', 'nf');
      return;
    }
    if (NET_SIG_ERR[ty] && stage !== 'server') { try { if (!peer.destroyed && peer.disconnected) peer.reconnect(); } catch (x) { } return; }
    fail(NET_SIG_ERR[ty] || ty === 'server-error' ? netBlockedMsg('Eşleştirme sunucusuna (PeerJS) ulaşılamadı (' + ty + '). İnternetini kontrol et ya da biraz sonra tekrar dene.') : netBlockedMsg('Bağlantı hatası: ' + ty));
  });
  peer.on('disconnected', () => { if (NET.peer === peer && NET.connecting) { try { if (!peer.destroyed) peer.reconnect(); } catch (x) { } } });
}
/* Bağlantı testi: eşleştirme sunucusu + STUN (genel IP) + TURN (aktarma) adaylarını kontrol eder */
function netDiag(done) {
  const res = { sig: null, host: false, srflx: false, relay: false, relayCustom: false, err: '' };
  let pending = 2;
  const fin = () => { if (--pending === 0) done(res); };
  // 1) eşleştirme sunucusu
  if (!netAvailable()) { res.sig = false; fin(); }
  else {
    let p = null, ok = false;
    const t = setTimeout(() => { if (!ok) { res.sig = false; try { p.destroy(); } catch (e) { } fin(); } }, 10000);
    try {
      p = new Peer(peerOpts());
      p.on('open', () => { if (ok) return; ok = true; clearTimeout(t); res.sig = true; try { p.destroy(); } catch (e) { } fin(); });
      p.on('error', () => { if (ok) return; ok = true; clearTimeout(t); res.sig = false; try { p.destroy(); } catch (e) { } fin(); });
    } catch (e) { ok = true; clearTimeout(t); res.sig = false; fin(); }
  }
  // 2) ICE adayları
  if (!rtcAvailable()) { res.err = 'WebRTC kullanılamıyor'; fin(); return; }
  try {
    const t = turnLoad(), cu = turnUrls(t);
    const pc = new RTCPeerConnection(iceConfig());
    pc.createDataChannel('t');
    let closed = false;
    const end = () => { if (closed) return; closed = true; try { pc.close(); } catch (e) { } fin(); };
    pc.onicecandidate = e => {
      if (!e.candidate) { end(); return; }
      const c = e.candidate.candidate || '';
      if (/ typ host/.test(c)) res.host = true;
      if (/ typ srflx/.test(c)) res.srflx = true;
      if (/ typ relay/.test(c)) {
        res.relay = true;
        const url = e.candidate.url || '';
        if (cu.length && (!url || cu.some(u => url.indexOf(u.replace(/^(turns?):/i, '').split('?')[0]) >= 0))) res.relayCustom = true;
      }
    };
    pc.createOffer().then(o => pc.setLocalDescription(o)).catch(err => { res.err = String(err); end(); });
    setTimeout(end, 9000);
  } catch (e) { res.err = String(e); fin(); }
}
function clientLost() {
  if (NET.mode !== 'client') return;
  if (RP.on) rpStop(); // maç tekrarı izlenirken bağlantı koptu (07r)
  if (FN.on) { FN.mp = false; netShutdown(true); return; } // hikâyenin sonu izlenirken oda kapandı: sinematik sürer (08zb)
  if (mgLost()) return; // HOST GÖÇÜ: ardıla bağlan / yeni host ol (06g)
  const why = NET.denyWhy; NET.denyWhy = null; // host çıkardıysa (ör. atma oylaması) sebebi
  if (!why && rjCanAuto()) { rjAutoStart(); return; } // maç sürerken bağlantı koptu: oyun donar, yeniden bağlanmayı dener (06f)
  if (G.running) rkNetLost(!!why); // DERECELİ: atıldıysan yenilgi, host gittiyse maç iptal (06e)
  NET.mode = 'off'; // kapanırken gelen 'close' olayı clientLost'u ikinci kez çalıştırmasın (çift bildirim)
  netShutdown(true);
  uiBackToMenu(why || (NET.hostBye ? (G.running ? 'Host oyundan ayrıldı — maç bitti.' : 'Host odadan ayrıldı.') : 'Host ile bağlantı koptu.'));
}
function clientRecv(d) {
  if (!d || typeof d !== 'object') return;
  if (d instanceof ArrayBuffer) { const pk = vxParse(d); if (pk) VC.play(pk.id, pk.data); return; } // sesli sohbet paketi
  if (RP.on && (d.t === 'relobby' || d.t === 'start' || d.t === 'bye' || d.t === 'sel')) rpStop(); // host lobiye döndü / ayrıldı: tekrar kapanır (07r)
  switch (d.t) {
    case 'lobby': NET.lobby = d.lobby; NET.lobby._at = performance.now(); NET.spec = specIsId(G.myId) || (G.running && tnMatch() && !S.pmap[G.myId]); NET.selOn = !!NET.lobby.sel; if (typeof uiRenderLobby === 'function') uiRenderLobby(); break;
    case 'sel': if (NET.spec) { if (!NET.selOn) { NET.selOn = true; uiRenderLobby(); } break; } NET.sel = d.sel; uiRenderSelect(d.sel); break; // izleyici ajan seçmez: lobide bekler
    case 'relobby': clientBackToLobby(); break; // maç sonu: host herkesi lobiye döndürdü (06d)
    case 'lnote': uiToast(String(d.m || '').slice(0, 120), true); break;
    case 'rm': rmRecv(d); break; // 3B lobi odası + kalkış evreleri (03o)
    case 'tr': tkRecv(d); break; // takas (02s)
    case 'dwgo': dwPull(+d.q || 1); break; // gizli merdiven: host aşağı iniyor (03r)
    case 'rjt': rjGotToken(d); break; // yeniden katılma anahtarı (06f)
    case 'hp': netSend(NET.conn, { t: 'hq', c: d.c }); break; // host gecikmeyi ölçüyor (06f)
    case 'pg': NET.pg = d.p && typeof d.p === 'object' ? d.p : {}; if (typeof uiLobbyPing === 'function') uiLobbyPing(); break;
    case 'bye': if (d.mg && mgBye(d.mg)) break; NET.hostBye = true; clientLost(); break; // host ayrıldı: ardılı varsa yeni host'a (06g), yoksa yeniden denenmez (06f)
    case 'mgl': case 'mgb': case 'mgk': case 'mgok': mgRecv(d); break; // ardıl listesi / yedek / lobi anahtarı / yeni host devam (06g)
    case 'start':
      if (d.mg && mgResume(d)) break; // host göçü: aynı maç sürüyor, durum korunur (06g)
      MG.roster = d.roster; // yeni host olursam geç gelenlere gönderilir (06g)
      NET.sel = null; NET.selOn = false; G.mode = 'client'; G.cfg = d.cfg; NET.spec = !d.roster.some(r => r.id === G.myId); // kadroda değilsem izleyiciyim
      kcReset();
      if (d.cfg.mode === 'pk') pkLoadMap(1, d.cfg.pkSeed); else if (d.cfg.s2) dwLoadMap(); else loadMap(d.cfg.map || 0);
      S = newState(d.cfg); if (d.cfg.mode === 'gv') { S.gv = gvBlank(d.cfg); subClear(); } // görev (03p)
      if (d.cfg.mode === 'pk') S.pk = { bk: (PKMAP.brk || []).map(() => 3), fin: {}, winner: null, champ: null, t0: 0, ord: [] };
      for (const r of d.roster) { const p = makePlayer(r); p.ctrl = r.id === G.myId ? 'local' : (r.bot ? 'bot' : 'remote'); p.ai = null; S.players.push(p); S.pmap[p.id] = p; }
      NET.haveOff = false; NET.lastSnap = performance.now(); NET.full = {}; NET.npl = {};
      { const me = S.pmap[G.myId]; if (me) { LOOK.yaw = d.cfg.mode === 'pk' ? 0 : sideOf(me.team) === 'atk' ? -Math.PI / 2 : Math.PI / 2; LOOK.pitch = 0; } }
      uiStartGame();
      break;
    case 's': if (RP.on) rpLive(() => clientApplySnap(d.s)); else clientApplySnap(d.s); break; // maç tekrarı izlenirken canlı maç arkada (07r)
    case 'pk0': case 'pk1': pakRecv(NET.conn, d); break; // odanın içeriği (06b)
    case 'vdir': VC.setDir(d.d); break;
    case 'lchat': lobbyChatAdd(d); break;
    case 'pong': NET.ping = Math.round(performance.now() - d.c); break;
  }
}
function clientApplySnap(d) {
  if (!S) return;
  NET.lastSnap = performance.now();
  // farkı son bilinen tam durumla birleştir (gelmeyen alanlar değişmemiştir)
  const F = NET.full || (NET.full = {}), PL = NET.npl || (NET.npl = {});
  for (const k in d) if (k !== 'pl' && k !== 'ev') F[k] = d[k];
  const s = Object.assign({}, F); s.ev = d.ev || [];
  s.pl = (d.pl || []).map(dp => Object.assign(PL[dp.id] || (PL[dp.id] = {}), dp));
  const hasPj = 'pj' in d, hasTw = 'tw' in d;
  const now = performance.now() / 1000, off = s.tm - now;
  if (!NET.haveOff || Math.abs(off - NET.offset) > 0.25) { NET.offset = off; NET.haveOff = true; }
  else NET.offset = NET.offset * 0.92 + off * 0.08;
  const prevPhase = S.phase;
  // PARKUR: raunt değişince yeni parkuru (aynı tohumdan) üret; ardından kırık barikatlar
  if (S.cfg && S.cfg.mode === 'pk') {
    if (s.rd >= 1 && s.rd !== S.round && (!PKMAP || PKMAP.round !== s.rd)) pkLoadMap(s.rd, S.cfg.pkSeed);
    if (s.pk && PKMAP) { S.pk = Object.assign(S.pk || {}, { bk: s.pk.bk || [], fin: s.pk.fin || {}, winner: s.pk.w, champ: s.pk.c, t0: s.pk.t0 }); pkBroken.fill(0); (s.pk.bk || []).forEach((h, n) => { if (h <= 0 && PKMAP.brk[n] !== undefined) pkBroken[PKMAP.brk[n]] = 1; }); }
  }
  if (S.cfg && s.ff !== undefined) S.cfg.ff = !!s.ff;
  if (S.cfg && s.td) S.cfg.tod = s.td; // AKŞAM MODU maç içinde değişebilir (07o)
  S.specN = s.sv | 0; // izleyici sayısı (06d)
  if ('pg' in d) NET.pg = s.pg || {}; // gecikmeler (06f)
  S.time = s.tm; S.phase = s.ph; S.phaseT = s.pt; S.round = s.rd; S.score = s.sc; S.swapped = !!s.sw; S.matchWinner = s.mw; S.lastResult = s.res;
  if (s.mr) rulesApply(s.mr); // olaylardan önce (03e)
  // konumu değişmeyen uzak oyuncular için de interpolasyon geçmişine nokta ekle
  for (const id in PL) if (!d.pl || !d.pl.some(x => x.id === id)) { const p = S.pmap[id], sp = PL[id]; if (p && id !== G.myId && p.hist) { p.hist.push({ t: s.tm, x: sp.x, y: sp.y, a: sp.ang, pt: sp.pitch || 0, z: sp.jz || 0 }); if (p.hist.length > 24) p.hist.shift(); } }
  for (const sp of s.pl) {
    let p = S.pmap[sp.id];
    if (!p) { p = makePlayer({ id: sp.id, name: sp.name, team: sp.team, agent: sp.agent, bot: sp.isBot }); p.ai = null; S.players.push(p); S.pmap[p.id] = p; }
    if (sp.id === G.myId) {
      if (NET.rjYaw && sp.ang !== undefined) { LOOK.yaw = sp.ang; LOOK.pitch = 0; NET.rjYaw = false; } // geri dönünce bot'un baktığı yöne (06f)
      const keep = { x: p.x, y: p.y, ang: p.ang, pitch: p.pitch, crouch: p.crouch, vx: p.vx, vy: p.vy, imp: p.imp, posVer: p.posVer, spd: p.spd, input: p.input, ctrl: 'local', jz: p.jz, jvz: p.jvz, lastJc: p.lastJc };
      const wasAlive = p.alive;
      Object.assign(p, sp); Object.assign(p, keep); p.st = Object.assign({}, sp.st);
      if (sp.posVer > keep.posVer || (!wasAlive && sp.alive)) { p.x = sp.x; p.y = sp.y; p.posVer = sp.posVer; p.vx = 0; p.vy = 0; p.imp = null; p.jz = 0; p.jvz = 0; }
      if (!sp.alive) p.imp = null;
    } else {
      const hist = p.hist || [];
      Object.assign(p, sp); p.st = Object.assign({}, sp.st);
      p.hist = hist;
      hist.push({ t: s.tm, x: sp.x, y: sp.y, a: sp.ang, pt: sp.pitch || 0, z: sp.jz || 0 });
      if (hist.length > 24) hist.shift();
    }
  }
  gvApply(s, d); // görev / hikâye (03p)
  if (hasPj) { // mermiler: snapshot konumuna ışınlanmak yerine yumuşakça yaklaş (titreme olmasın)
    const old = {}; for (const pr of S.proj || []) old[pr.id] = pr;
    const age = clamp(clientServerNow() - s.tm, 0, 0.25);
    for (const np of s.pj) {
      np.tx = np.x + np.vx * age; np.ty = np.y + np.vy * age;
      const o = old[np.id];
      np.ox = 0; np.oy = 0;
      if (o && Math.abs(o.x - np.tx) + Math.abs(o.y - np.ty) < 260) { np.ox = o.x - np.tx; np.oy = o.y - np.ty; }
      np.x = np.tx + np.ox; np.y = np.ty + np.oy;
    }
  }
  if (hasPj) S.proj = s.pj;
  if ('ar' in d) S.areas = s.ar;
  if ('dp' in d) S.deps = s.dp;
  if ('bm' in d) S.beams = s.bm;
  if ('sp' in d) S.bomb = s.sp;
  if ('ob' in d) S.orbs = s.ob;
  if ('cp' in d) S.corpses = s.cp;
  if ('am' in d) S.arena = s.am || null;
  if ('np' in d) frClientNpcs(s.np || []);
  if ('nk' in d) S.npcK = pakMergeKinds(s.nk); // değerler anlık görüntüden, resim/ses içerikten (06b)
  if ('cd' in d) S.cards = s.cd || [];
  if ('rb' in d) S.rb = (s.rb || []).map(cd => ({ cd }));
  if ('hl' in d || !S.heal) S.heal = (MAPDATA.heal || []).map((h, i) => ({ id: h.id, x: h.x, y: h.y, cd: s.hl && s.hl[i] ? 1 : 0 }));
  if (hasTw) { S.twalls = s.tw; tgrid.fill(0); for (const w of S.twalls) for (const i of w.tiles) tgrid[i] = w.id; }
  if ('sy' in d) sprayApply(s.sy); // spreyler (03f)
  if ('gl' in d) { S.gl = Array.isArray(d.gl) ? d.gl : null; glApply(); } // vitrin camları (01g)
  if ('sd' in d) S.sd = d.sd | 0;
  if ('cb' in d) S.cb = d.cb | 0; // vurulan kameralar (01e)
  kcRecord(); // killcam tamponu: bu anlık görüntünün konumları (07k)
  for (const ev of s.ev) handleEvent(ev);
  if (prevPhase !== S.phase && S.phase === 'buy') LOCALFIRE.mag = null;
  NET.lastSnap = performance.now(); // uzun işlemden (parkur haritası üretimi) sonra da taze say (06g)
}
function clientServerNow() { return performance.now() / 1000 + NET.offset; }
function clientInterp() {
  const rt = clientServerNow() - INTERP;
  for (const p of S.players) {
    if (p.id === G.myId || !p.hist || !p.hist.length) continue;
    const h = p.hist;
    if (rt <= h[0].t) { p.x = h[0].x; p.y = h[0].y; p.ang = h[0].a; continue; }
    let done = false;
    for (let i = h.length - 1; i > 0; i--) {
      if (h[i - 1].t <= rt && rt <= h[i].t) {
        const f = (rt - h[i - 1].t) / Math.max(1e-6, h[i].t - h[i - 1].t);
        const a = h[i - 1], b = h[i];
        if (FLR && dist(a.x, a.y, b.x, b.y) > 160) { p.x = b.x; p.y = b.y; p.jz = b.z || 0; p.ang = b.a; p.pitch = b.pt || 0; done = true; break; } // iki kat: kat geçişinde yükseklik de atlar (01f)
        if (dist(a.x, a.y, b.x, b.y) > 160) { p.x = b.x; p.y = b.y; } else { p.x = lerp(a.x, b.x, f); p.y = lerp(a.y, b.y, f); }
        p.ang = a.a + angDiff(a.a, b.a) * f; p.pitch = lerp(a.pt || 0, b.pt || 0, f); p.jz = lerp(a.z || 0, b.z || 0, f); done = true; break;
      }
    }
    if (!done) {
      const l = h[h.length - 1], k = h[h.length - 2]; p.x = l.x; p.y = l.y; p.ang = l.a;
      if (k && !FLR && !PKMAP && p.alive) { // anlık görüntü gecikti: donup sıçramak yerine en çok 0.1 sn aynı hızla devam (yalnızca görüntü)
        const sp = l.t - k.t, e = Math.min(rt - l.t, 0.1), vx = (l.x - k.x) / Math.max(1e-3, sp), vy = (l.y - k.y) / Math.max(1e-3, sp);
        if (sp > 0.004 && Math.hypot(vx, vy) < RUN * 2) { const ex = l.x + vx * e, ey = l.y + vy * e; if (!circleHits(ex, ey, PR - 3)) { p.x = ex; p.y = ey; } }
      }
    }
  }
}
/* İstemci kendi atışını anında hisseder (ses + namlu alevi); isabet hesabı host'ta */
const LOCALFIRE = { cd: 0, lastFp: 0, pend: false, pendT: 0, mag: null };
function clientUpdate(dt) {
  if (RJ.auto || MG.cl) { MG.ct = 0; return; } // bağlantı koptu / host göçü sürüyor: oyun donar (06f, 06g)
  mgClientTick();
  const me = S.pmap[G.myId];
  if (NET.lastSnap && performance.now() - NET.lastSnap > MG_SNAP && mgSuspect()) return; // ~3 sn anlık görüntü yok: host gitmiş olabilir (06g)
  if (NET.lastSnap && performance.now() - NET.lastSnap > 10000) { clientLost(); return; }
  clientInterp(); if (S.gv) gvClientTick(dt); // görev: alt yazı, patron, sayaçlar (03p)
  for (const pr of S.proj) {
    if (pr.tx === undefined) { pr.tx = pr.x; pr.ty = pr.y; pr.ox = 0; pr.oy = 0; }
    const nx = pr.tx + pr.vx * dt, ny = pr.ty + pr.vy * dt;
    if (pr.gh || !rayBlockAt(nx, ny)) { pr.tx = nx; pr.ty = ny; if (FLR) { const o = { x: nx, y: ny }; if (flPortal(o)) pr.tx = o.x; } } // duvarın içine tahmin etme; host sektirir/patlatır · merdiven kapısı (01f)
    const k = Math.exp(-dt * 12); pr.ox *= k; pr.oy *= k; // düzeltme farkı yumuşakça erir (gecikme yok)
    pr.x = pr.tx + pr.ox; pr.y = pr.ty + pr.oy;
    pr.trav = (pr.trav || 0) + Math.hypot(pr.vx, pr.vy) * dt;
  }
  for (const a of S.areas) a.t -= dt;
  for (const p of S.players) for (const k in p.st) { p.st[k] -= dt; if (p.st[k] <= 0) delete p.st[k]; }
  if (S.bomb.state === 'planted') S.bomb.t = Math.max(0, S.bomb.t - dt);
  if (S.phase !== 'over') S.phaseT = Math.max(0, S.phaseT - dt);
  if (me) {
    const inp = buildLocalInput(me);
    me.input = inp;
    if (me.alive) {
      me.ang = inp.ang; me.pitch = inp.pitch; me.crouch = !!inp.crouch && !(me.st.knock > 0);
      movePlayer(me, dt, inp);
      separateOne(me);
      clientPredictFire(me, inp, dt);
    }
    NET.sendT -= dt;
    if (NET.sendT <= 0) {
      NET.sendT = 1 / 30;
      netSend(NET.conn, { t: 'in', x: r1(me.x), y: r1(me.y), ang: r2(inp.ang), pt: r2(inp.pitch), mvx: r2(inp.mvx), mvy: r2(inp.mvy), walk: inp.walk, cr: inp.crouch, fire: inp.fire, fp: inp.fp, alt: inp.alt, use: inp.use, mv: r2(me.spd / RUN), pv: me.posVer, rt: r2(clientServerNow() - INTERP), jc: inp.jc, jz: r1(me.jz || 0), ts: Math.round(performance.now()) / 1000 }); // ts: bu konumun kendi saatimdeki anı (host akıcı oynatır, nbPush)
    }
  }
  NET.pingT -= dt;
  if (NET.pingT <= 0) { NET.pingT = 2; netSend(NET.conn, { t: 'ping', c: performance.now() }); }
}
function clientPredictFire(me, inp, dt) {
  const LF = LOCALFIRE, wid = curW(me), w = wid === 'sword' ? swordStats(me) : WEAPONS[wid];
  LF.cd -= dt * (me.zoneFire || 1);
  if (inp.fp !== LF.lastFp) { LF.lastFp = inp.fp; LF.pend = true; LF.pendT = 0.35; }
  if (LF.pend) { LF.pendT -= dt; if (LF.pendT <= 0) LF.pend = false; }
  if (me.pill || S.phase === 'buy' || S.phase === 'over' || me.st.ovl > 0 || me.st.lock > 0 || me.st.knock > 0 || inp.use || me.plantT > 0 || me.defT > 0) return;
  if (me.reloadT > 0 || me.switchT > 0) return;
  if (w.melee) {
    const heavy = inp.alt && !inp.fire && !LF.pend;
    if ((inp.fire || LF.pend || heavy) && LF.cd <= 0) { LF.cd = 1 / (heavy ? w.heavyRate : w.rate); LF.pend = false; VM.swing = 1; VM.swingHeavy = heavy; AU.play('sword', me.x, me.y, 1, true); }
    return;
  }
  const am = me.ammo[wid]; if (!am || am.mag <= 0) return;
  const want = w.auto ? (inp.fire || LF.pend) : LF.pend;
  if (want && LF.cd <= 0) {
    LF.cd = 1 / w.rate; LF.pend = false;
    am.mag--;
    AU.play(w.snd, me.x, me.y, 1, true);
    VM.kick = Math.min(1, VM.kick + (gunHeavy(w) ? 1 : 0.45)); VM.flash = 0.05;
    UIS.shake = Math.max(UIS.shake, gunHeavy(w) ? 4 : 1);
  }
}
