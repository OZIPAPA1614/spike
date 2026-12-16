/* =====================================================================
   06g · HOST GÖÇÜ: host ayrılınca (bilerek / sayfa kapandı / bağlantısı koptu) maç ve lobi YENİ HOST'la sürer
   HOST
   · Ardıl listesi (MG.sc = [[oyuncu, eş kimliği, isim], …]): bağlı insan OYUNCULAR (izleyici / bot değil); gecikmesi (6a ölçümü,
     25 ms'lik dilimler) en düşük olan önce, eşitlikte katılma sırası. Birinci ancak belirgin biçimde kötüleşirse değişir (titreşmez).
     Herkese {t:'mgl'} ile (değişince + 5 sn'de bir) ve lobi yayınında (sc) gider. Eş kimliği istemcinin kendi MiniPeer kimliğidir:
     eşleştirme sunucusunda kayıtlıdır, başkaları ona doğrudan bağlanabilir (istemci gelen bağlantıyı mgArm ile dinler).
   · YEDEK ({t:'mgb'}) yalnızca ilk 2 ardıla: maçta ~1 sn'de bir + önemli olaylarda (raunt, bomba, öldürme, oylama…): anlık
     görüntüde olmayan host durumu — geri dönme anahtarları / ayrılmış yerler / atılanlar, p.ms sayaçları, girdi sayaçları,
     ekonomi (kayıp serisi), bomba kuruldu mu, nesne kimliği sayacı, parkur bitiş sırası, lobi anahtarları, izleyiciler.
   · Ayrılırken 'bye' içinde ardıl listesi + q (1: bilerek çıktı → yeri ayrılmaz, dereceli yenilgi · 0: sayfa kapandı →
     yeri ayrılır, MAÇA GERİ DÖN ile istemci olarak döner: host da kendi spk_rejoin kaydını tutar, hedef = ardıl).
   İSTEMCİ
   · Host gidince (bye / bağlantı kapandı / maçta ~3 sn anlık görüntü yok): oyun donar, "HOST AYRILDI" (08p);
     listede sırayla ardıla bağlanır (kendi eşiyle: kimliği değişmez). Sıra kendisine gelince BEKLEYEN HOST olur ve yalnızca
     bye onu seçtiyse, başka bir oyuncu ona bağlandıysa ya da eşleştirme sunucusu eski host'u artık tanımıyorsa ('nf' — kendi
     bağlantısının çalıştığını da kanıtlar) host olur. Hiçbiri olmazsa (ör. kendi interneti gitti) 6a'nın BAĞLANTI KOPTU ekranı.
   · YENİ HOST: istemci durumu + yedek → otoriter durum (aynı maç kimliği, raunt, skor, para, silahlar, K/Ö/A, sayaçlar, dereceli);
     botlar yeni yapay zekâ ile sürer, eski host'un oyuncusu bot olur. Oyuncular dönene kadar (en fazla ~6 sn) oyun bekler,
     dönmeyenin yerine bot geçer (yeri ayrılır). Herkese "<isim> YENİ HOST OLDU". Oda kodunun eş kimliği arka planda alınır
     (eski kayıt düşünce); açık odada pub/<kod>.h yeni host'u gösterir. Maç sonu (over) ekranında göç yok.
   · Donup dönen eski host (telefon arka planda): yeni host varsa bunu öğrenir (kendi dedektörü / yeni host'un duyurusu), vazgeçer ve ona
     ayrılmış yerine istemci olarak döner — en yeni host kazanır, bölünme kalmaz (aşağıda).
   ===================================================================== */
const MG_N = 4, MG_SNAP = 3000, MG_DIAL = 7000, MG_PDIAL = 8000, MG_MAX = 24000, MG_HOLD = 6000, MG_PEND = 7000, MG_LOBBY = 10000; // PDIAL: gerçek PeerJS sunucusu olmayan kimliği ~5-6 sn'de bildirir
const MG_EV = { rend: 1, plant: 1, round: 1, kill: 1, over: 1, pkend: 1, pkfin: 1, gg: 1, vote: 1, tmo: 1, reboot: 1 };
const MG = { ct: 0, known: {}, kmid: '', tk: 0, hidT: 0, wokeT: 0, chk: 0, chkT: -1e9, yld: false, sc: [], top: '', sig: '', scT: 0, jn: 0, keys: {}, bk: null, bkT: 1, byeT: 0, endPh: '', hrec: false,
  mk: null, roster: null, cl: null, skip: false, hold: 0, wait: {}, lobbyWait: false, claim: null, claimT: 0, claimN: 0, claimOk: false, lbT: 0 };

/* şu anki host'un oyuncu kimliği (göçten sonra 'h' olmayabilir) */
function hostId() { return (NET.mode === 'host' ? NET.hid : NET.lobby && NET.lobby.hid) || 'h'; }
function mgMyName() {
  const me = S && S.pmap && S.pmap[G.myId], lp = NET.lobby && NET.lobby.players && NET.lobby.players.find(p => p.id === G.myId);
  return String((me && me.name) || (lp && lp.name) || playerName()).replace(/ \(BOT\)$/, '').slice(0, 16);
}

/* ---------------- HOST: ARDIL LİSTESİ ---------------- */
function mgCands() {
  const out = [], L = NET.lobby, inM = !!(G.running && S);
  for (const id in NET.conns) {
    const c = NET.conns[id];
    if (!c || !c.open || c._spec || c._dead || c._bye || !c.peer) continue;
    let nm = '';
    if (inM) { const p = S.pmap[id]; if (!p || !isHuman(p)) continue; nm = p.name; }
    else { const lp = L && L.players.find(p => p.id === id); if (!lp) continue; nm = lp.name; }
    if (!c._jn) c._jn = ++MG.jn;
    out.push({ id, peer: String(c.peer), name: String(nm).replace(/ \(BOT\)$/, '').slice(0, 16), rtt: c._rtt || 0, jn: c._jn });
  }
  return out;
}
const mgBucket = x => x.rtt > 0 ? Math.floor(x.rtt / 25) : 99;
/* sıralama: gecikme dilimi ↑, katılma sırası ↑ · şimdiki birinci (top), en iyiden 1.5 kat + 30 ms'ten kötü değilse yerinde kalır */
function mgOrder(c, top) {
  c.sort((a, b) => mgBucket(a) - mgBucket(b) || a.jn - b.jn);
  const i = top ? c.findIndex(x => x.id === top) : -1;
  if (i > 0) { const t = c[i], tr = t.rtt > 0 ? t.rtt : 2500, br = c[0].rtt > 0 ? c[0].rtt : 2500; if (tr <= br * 1.5 + 30) { c.splice(i, 1); c.unshift(t); } }
  return c;
}
function mgSendList(force) {
  if (NET.mode !== 'host') return;
  const c = mgOrder(mgCands(), MG.top);
  MG.top = c.length ? c[0].id : '';
  MG.sc = c.slice(0, MG_N).map(x => [x.id, x.peer, x.name]);
  // bu maçta / lobide görülen bütün insan eşleri (host donup dönerse "yeni host var mı?" diye bunlara sorar)
  const key = G.running && G.cfg ? String(G.cfg.mid || '') : 'L' + NET.code;
  if (MG.kmid !== key) { MG.kmid = key; MG.known = {}; }
  c.forEach((x, i) => { MG.known[x.id] = [x.id, x.peer, x.name, i]; });
  const sig = JSON.stringify(MG.sc) + hostId(), now = performance.now();
  if (!force && sig === MG.sig && now - MG.scT < 5000) return;
  MG.sig = sig; MG.scT = now;
  broadcast({ t: 'mgl', l: MG.sc, h: hostId() });
}
/* lobi anahtarı: göçte lobideki yerini (kimliğini) geri almak için, her bağlantıya bir kez */
function mgKeys() {
  for (const id in NET.conns) { const c = NET.conns[id]; if (!c || !c.open || c._mk) continue; c._mk = MG.keys[id] = rjNewId(12); netSend(c, { t: 'mgk', id, k: c._mk }); }
}

/* ---------------- HOST: YEDEK ---------------- */
function mgBackup() {
  const L = NET.lobby, R = NET.rj;
  const b = { v: 1, h: hostId(), n: mgMyName(), c: NET.code, pc: NET.pc | 0, mk: MG.keys, sp: L ? (L.specs || []) : [], pub: L && L.pub ? 1 : 0 };
  if (G.running && S && R && S.phase !== 'over') {
    b.mid = R.mid; b.rj = { tok: R.tok, res: R.res, ban: R.ban, left: R.left, name: R.name };
    b.ls = S.lossStreak; b.pl = S.planted ? 1 : 0; b.nid = S.nid | 0; b.ms = {}; b.fp = {}; b.md = MODS.run.length;
    if (S.pk) b.ord = S.pk.ord;
    for (const p of S.players) {
      if (p.isBot && !R.tok[p.id] && p.id !== G.myId) continue; // gerçek botların sayacı gerekmez
      b.ms[p.id] = p.ms; b.fp[p.id] = [p.lastFp | 0, p.lastJc | 0, p.frP || '', p.frS || ''];
    }
  }
  return b;
}
function mgSendBackup() {
  if (NET.mode !== 'host' || !MG.sc.length) return;
  let msg = null;
  for (let i = 0; i < 2 && i < MG.sc.length; i++) { const c = NET.conns[MG.sc[i][0]]; if (c && c.open) netSend(c, msg || (msg = { t: 'mgb', b: mgBackup() })); }
}
/* netHostUpdate (anlık görüntü başına, 20 Hz): ~1 sn'de bir + önemli olayda (en sık 0.25 sn'de bir) — ayırma yok */
function mgHostSnap(snap) {
  if (!MG.sc.length) return;
  MG.bkT -= 0.05;
  if (MG.bkT > 0.75) return;
  let hot = MG.bkT <= 0;
  if (!hot) { const ev = snap.ev; for (let i = 0; i < ev.length; i++) if (MG_EV[ev[i].k]) { hot = true; break; } }
  if (!hot) return;
  MG.bkT = 1;
  mgSendBackup();
}
/* broadcastLobby: lobi değişti → liste + yedek (kısa gecikmeyle, toplu) */
function mgLobbyDirty() {
  if (NET.mode !== 'host' || MG.lbT) return;
  MG.lbT = setTimeout(() => { MG.lbT = 0; if (NET.mode !== 'host') return; mgKeys(); mgSendList(false); if (!(G.running && S)) mgSendBackup(); }, 300);
}
/* 2 sn'de bir (06f zamanlayıcısı) */
function mgTick2() {
  if (NET.mode === 'host') {
    mgKeys(); mgSendList(false);
    if (!(G.running && S)) mgSendBackup();
    mgHostRec();
    if (NET.hid && !MG.claim && !MG.claimT) mgClaim();
  }
}
/* host'un kendi MAÇA GERİ DÖN kaydı: sayfa kapanırsa ardıla istemci olarak döner */
function mgHostRec() {
  const R = NET.rj, me = G.running && S && S.pmap[G.myId];
  if (!me || !R || S.phase === 'over' || !R.tok[G.myId] || !MG.sc.length || !NET.code || G.mode !== 'host') { if (MG.hrec) { MG.hrec = false; rjClear(); } return; }
  const m = G.cfg && G.cfg.rkm, now = Date.now();
  const r = { v: 1, c: NET.code, h: MG.sc[0][1], hl: MG.sc.slice(1).map(e => e[1]), m: R.mid, k: R.tok[G.myId], id: G.myId, n: mgMyName(),
    mo: modeOf(G.cfg.mode), rk: m && m.r && m.r[G.myId] !== undefined ? String(m.id) : '', t: now, e: now + rjLeftMs(), tb: RK_TAB };
  MG.hrec = true;
  try { localStorage.setItem('spk_rejoin', JSON.stringify(r)); } catch (e) { }
}
/* rjEnd (uiEndGame başında, S henüz duruyor): host maçı kapatıyor → son yedek, kendi kaydı silinir */
function mgEndHook() {
  if (NET.mode !== 'host' || !G.running || !S) return;
  MG.endPh = S.phase;
  if (S.phase !== 'over') { MG.byeT = performance.now(); try { mgSendBackup(); } catch (e) { } }
  if (MG.hrec) { MG.hrec = false; rjClear(); }
  MG.hold = 0; MG.wait = {};
}
/* host ayrılırken son mesaj (06f hostByeMsg): ardıl listesi · pg = sayfa kapanıyor (yer ayrılır) */
function mgByeMsg(pg) {
  const o = { t: 'bye' };
  if (NET.mode !== 'host' || !MG.sc.length) return o;
  const over = G.running && S ? S.phase === 'over' : !!(NET.lobby && NET.lobby.inGame && MG.endPh === 'over'); // maç sonu ekranından çıkış: göç yok (lobiye dönüldüyse var)
  if (over) return o;
  if (G.running && S && performance.now() - MG.byeT > 400) { MG.byeT = performance.now(); try { mgSendBackup(); } catch (e) { } } // en taze yedek önce gider
  o.mg = { l: MG.sc, q: pg ? 0 : 1, h: hostId(), n: mgMyName() };
  return o;
}

/* ---------------- İSTEMCİ: LİSTE / YEDEK / ANAHTAR ---------------- */
function mgRecv(d) {
  switch (d.t) {
    case 'mgl':
      if (Array.isArray(d.l)) MG.sc = d.l.filter(e => Array.isArray(e) && e[0] && e[1]).slice(0, 6).map(e => [String(e[0]).slice(0, 12), String(e[1]).slice(0, 64), String(e[2] || '').slice(0, 16)]);
      if (NET.lobby && d.h) NET.lobby.hid = String(d.h).slice(0, 12);
      break;
    case 'mgb': if (d.b && typeof d.b === 'object') MG.bk = d.b; break;
    case 'mgk': MG.mk = { id: String(d.id || G.myId).slice(0, 12), k: String(d.k || '').slice(0, 24) }; break;
    case 'mgok': mgDone(String(d.n || '').slice(0, 16)); break;
  }
}
function mgListOf(info) {
  const h = (info && info.h) || hostId(), L = info && Array.isArray(info.l) ? info.l : MG.sc;
  return (L || []).filter(e => Array.isArray(e) && e[0] && e[1] && e[0] !== h).map(e => [String(e[0]).slice(0, 12), String(e[1]).slice(0, 64), String(e[2] || '').slice(0, 16)]);
}
/* göç denensin mi: maç sürüyor (bitmedi) ya da lobideyiz, listede biri var */
function mgCan(info) {
  if (NET.mode !== 'client' || MG.skip || NET.denyWhy || NET.connecting) return false;
  if (!mgListOf(info).length) return false;
  if (G.running && S) return G.mode === 'client' && S.phase !== 'over' && !!(G.cfg && G.cfg.mid);
  return !!NET.lobby;
}
/* clientRecv 'bye' + ardıl bilgisi */
function mgBye(info) { if (MG.cl || !mgCan(info)) return false; mgStart('bye', info); return true; }
/* clientLost başında: true = göç başladı / sürüyor */
function mgLost() {
  if (MG.skip) return false;
  const M = MG.cl;
  if (M) { // göç sırasında bağlandığımız yeni host da düştü: sıradakine
    NET.conn = null; M.ok = 0; clearTimeout(M.timer); M.i++; M.timer = setTimeout(mgStep, 300); return true;
  }
  if (!mgCan()) return false;
  mgStart('lost'); return true;
}
/* clientUpdate (her kare): kendi döngümüz durduysa (telefon arka planda, uzun yükleme) o süre "sessizlik" sayılmaz — ayırma yok */
function mgClientTick() {
  const now = performance.now();
  if (MG.ct && now - MG.ct > 500 && NET.lastSnap) NET.lastSnap += now - MG.ct;
  MG.ct = now;
}
/* clientUpdate: anlık görüntü gelmiyor */
function mgSuspect() { if (MG.cl || !mgCan()) return false; mgStart('snap'); return true; }

/* ---------------- İSTEMCİ: GÖÇ DÖNGÜSÜ ---------------- */
function mgStart(why, info) {
  const old = NET.conn, inM = !!(G.running && S);
  NET.conn = null;
  if (old) { old._mgOld = 1; setTimeout(() => { try { old.close(); } catch (e) { } }, 60); }
  const oid = (info && info.h) || hostId();
  let on = info && info.n ? String(info.n) : '';
  if (!on) { const p = inM && S.pmap[oid], lp = NET.lobby && NET.lobby.players && NET.lobby.players.find(q => q.id === oid); on = String((p && p.name) || (lp && lp.name) || 'Host'); }
  const R0 = RJ.rec || rjLoad();
  MG.cl = { t0: performance.now(), why, q: info && info.q ? 1 : 0, list: mgListOf(info).slice(0, 6), i: 0, alive: 0, n: 0,
    oldPeer: old && old.peer ? String(old.peer) : (R0 && R0.h) || '', oldId: oid, oldName: on.replace(/ \(BOT\)$/, '').slice(0, 16), match: inM,
    timer: 0, dial: null, pend: false, pt0: 0, ok: 0, wait: 0, cur: '', dead: {} };
  if (inM) { LOCALFIRE.pend = false; MOUSE.down = false; if (UI.buyOpen) closeBuy(); }
  if (typeof mgOvShow === 'function') mgOvShow();
  MG.cl.timer = setTimeout(mgStep, why === 'bye' ? 250 : 120);
}
function mgStep() {
  const M = MG.cl; if (!M || M.dial || M.pend) return;
  clearTimeout(M.timer);
  if (performance.now() - M.t0 > MG_MAX) { mgFallback(); return; }
  const e = M.list[M.i];
  if (!e) { mgFallback(); return; }
  if (e[0] === G.myId && !NET.spec) { M.cur = ''; mgPending(); return; }
  M.cur = e[2] || '';
  M.n++;
  if (typeof mgOvRender === 'function') mgOvRender();
  M.dial = mgDial(e[1], (res, code, msg) => {
    if (MG.cl !== M || res === 'x') return;
    M.dial = null;
    if (res === 'ok') return; // maç: 'start' (mg) bekleniyor · lobi: bitti
    if (res === 'deny') {
      if (code === 'alive') { if (++M.alive >= 4) { mgFallback(); return; } M.timer = setTimeout(mgStep, 900); return; } // ardıl host'u hâlâ görüyor: kopan benim bağlantım → 6a (eski host'a dön)
      if (M.match && (code === 'over' || code === 'kick' || code === 'left' || code === 'bad')) { mgStop(); rjDenied(code, msg, true); return; }
    }
    if (res === 'nf') M.dead[e[0]] = 1; // eşleştirme sunucusu: bu ardıl da yok (yeni host onu beklemez)
    M.alive = 0; M.i++; M.timer = setTimeout(mgStep, res === 'nf' ? 0 : 250);
  });
}
/* sıra bende: bekleyen host — bye beni seçtiyse hemen, yoksa eski host'u eşleştirme sunucusunda yokla */
function mgPending() {
  const M = MG.cl; if (!M) return;
  M.pend = true; M.pt0 = M.pt0 || performance.now();
  if (typeof mgOvRender === 'function') mgOvRender();
  if (M.why === 'bye' && M.i === 0) { mgPromote(); return; }
  if (!M.oldPeer) { mgPromote(); return; }
  M.dial = mgDial(M.oldPeer, res => {
    if (MG.cl !== M || res === 'x') return;
    M.dial = null;
    if (res === 'nf') { mgPromote(); return; } // eski host kayıtlı değil ve sunucu bana yanıt verdi
    if (res === 'ok') return; // eski host yaşıyor: ona geri döndük
    if (performance.now() - M.pt0 > MG_PEND) { mgFallback(); return; } // kimse gelmedi, eski host belirsiz: host olma
    M.timer = setTimeout(() => { if (MG.cl === M && M.pend && !M.dial) { M.pend = false; mgPending(); } }, 1200);
  }, MG_PDIAL);
}
function mgStop() {
  const M = MG.cl; MG.cl = null;
  if (M) { clearTimeout(M.timer); if (M.dial) { const d = M.dial; M.dial = null; d.cancel(); } }
  if (typeof mgOvHide === 'function') mgOvHide();
}
/* göç olmadı: eski davranış (6a: maçta BAĞLANTI KOPTU ekranı ve eski host'a yeniden deneme; lobide / izleyicide ana menü) */
function mgFallback() {
  const M = MG.cl; mgStop();
  if (M && M.why === 'bye') NET.hostBye = true;
  NET.mode = 'client'; MG.skip = true;
  try { clientLost(); } finally { MG.skip = false; }
}
/* kullanıcı ANA MENÜ dedi (göç ekranında) */
function mgLeave() {
  const M = MG.cl; mgStop();
  if (G.running && M && M.match) { RJ.keep = true; RK.cur = null; if (NET.mode !== 'off') netShutdown(true); uiBackToMenu('Maçtan koptun — ana menüdeki MAÇA GERİ DÖN ile maça dönebilirsin.'); }
  else { if (NET.mode !== 'off') netShutdown(true); uiShow('scr-menu'); }
}
function mgHelloMsg() {
  const M = MG.cl, h = { t: 'hello', name: mgMyName(), uid: FR.uid, cos: SHOP.cos(), spec: NET.spec ? 1 : 0, mg: { id: G.myId, k: MG.mk && MG.mk.id === G.myId ? MG.mk.k : '', h: M ? M.oldId : '' } };
  if (M && M.match && !NET.spec) { const r = rjHello(); if (r) h.rj = r; }
  return h;
}
/* bir eşe bağlan (kendi eşimle: kimliğim değişmez) · cb(res, kod, mesaj): ok · nf (sunucu: kayıtlı değil) · deny · to · cl · x (iptal) */
function mgDial(target, cb, ms) {
  let peer = NET.peer;
  if (!peer || peer.destroyed) {
    try { peer = NET.peer = new Peer(peerOpts()); peer.on('call', c => VC.onCall(c)); mgArm(peer); }
    catch (e) { setTimeout(() => cb('to'), 0); return { cancel() { } }; }
  }
  if (peer.disconnected && !peer._ws) { try { peer.reconnect(); } catch (e) { } }
  let done = false, ok = false, c = null;
  const onErr = e => { if (e && e.type === 'peer-unavailable' && String(e.message || '').indexOf(target) >= 0) end('nf'); };
  const end = (res, code, msg) => {
    if (done) return; done = true; clearTimeout(to);
    try { peer.off('error', onErr); } catch (x) { }
    if (!ok && c) { c._mgOld = 1; try { c.close(); } catch (x) { } }
    cb(res, code, msg);
  };
  peer.on('error', onErr);
  const to = setTimeout(() => end('to'), ms || MG_DIAL);
  try { c = peer.connect(target, { reliable: true, serialization: 'json' }); } catch (e) { setTimeout(() => end('to'), 0); return { cancel() { end('x'); } }; }
  c.on('open', () => { if (!done) netSend(c, mgHelloMsg()); });
  c.on('data', d => {
    if (!ok) {
      if (done || !d || typeof d !== 'object') return;
      if (d.t === 'welcome') { ok = true; mgDialOk(c, d); end('ok'); }
      else if (d.t === 'deny') end('deny', String(d.rj || ''), String(d.why || '').slice(0, 140));
      return;
    }
    if (NET.conn !== c) return;
    if (d && d.t === 'deny') NET.denyWhy = String(d.why || '').slice(0, 140);
    clientRecv(d);
  });
  c.on('close', () => { if (!ok) { end('cl'); return; } if (NET.conn === c) clientLost(); });
  c.on('error', () => { if (!ok) end('cl'); });
  return { cancel() { end('x'); } };
}
function mgDialOk(c, d) {
  const M = MG.cl;
  NET.conn = c; NET.connecting = false; NET.denyWhy = null; NET.hostBye = false; NET.pendingFail = null;
  NET.lastSnap = performance.now();
  G.myId = String(d.id); NET.spec = !!d.spec;
  mgArm(NET.peer);
  if (c.peer && RJ.rec) { try { rjSetTarget(String(c.peer), NET.joinCode); } catch (e) { } } // 6a yeniden bağlanma hedefi = yeni host
  if (M) M.ok = performance.now();
  if (!M || !M.match) { // lobi: hemen devam (yeni host lobiyi yayınlar)
    const nm = M ? M.cur : '';
    mgStop();
    NET.sel = null; NET.selOn = false; rmReset(); // 3B oda: yarım kalan kalkış iptal (yeni host'un odası kapalı olabilir)
    if (!G.running && (UI.screen === 'scr-select' || UI.screen === 'scr-lobby' || UI.screen === 'scr-tn')) { uiShow('scr-lobby'); if (NET.lobby) uiRenderLobby(); }
    uiToast(nm ? nm + ' yeni host oldu' : 'Yeni host\'a bağlandın');
  }
}
/* clientRecv 'start' + mg: aynı maç sürüyor — durumu koru, yeni host'tan anlık görüntü al (yeniden kurma yok) */
function mgResume(d) {
  if (!G.running || !S || !d.cfg || !G.cfg || !d.cfg.mid || d.cfg.mid !== G.cfg.mid || !Array.isArray(d.roster)) return false;
  MG.roster = d.roster;
  G.mode = 'client'; NET.sel = null; NET.selOn = false;
  NET.spec = !d.roster.some(r => r.id === G.myId);
  NET.full = {}; NET.npl = {}; NET.haveOff = false; NET.lastSnap = performance.now();
  for (const p of S.players) { p.ctrl = p.id === G.myId ? 'local' : p.isBot ? 'bot' : 'remote'; p.ai = null; p.hist = []; }
  if (RJ.auto) rjAutoStop();
  RJ.go = null;
  const M = MG.cl;
  if (d.mg === 2 && M) { M.wait = 1; if (typeof mgOvRender === 'function') mgOvRender(); return true; } // yeni host diğerlerini bekliyor
  const same = !!(M && NET.conn && M.oldPeer && String(NET.conn.peer) === M.oldPeer), nm = M && !same ? M.cur : '';
  mgStop();
  if (same || !M) uiToast('Maça geri döndün!'); // host gitmemiş (yalnızca benim bağlantım kopmuştu) · donup dönen eski host yeni host'a katıldı
  else if (nm) { uiToast(nm + ' yeni host oldu'); mgNote(nm); } // bekleme bitmişti (izleyici / geç dönen): uyarı burada
  return true;
}
/* HUD uyarısı (olayı kaçıranlar için, tekrar etmez) */
function mgNote(nm) { const t = nm + ' YENİ HOST OLDU'; if (!UIS.msgs.some(m => m.text === t)) showMsg(null, t); }
/* yeni host 'devam' dedi */
function mgDone(nm) {
  const M = MG.cl; if (!M || !M.ok) return;
  mgStop();
  uiToast((nm || M.cur || 'Yeni host') + ' yeni host oldu');
}

/* ---------------- GELEN BAĞLANTI (istemcinin eşine) ---------------- */
function mgArm(peer) {
  if (!peer || peer._mgArm) return; peer._mgArm = 1;
  peer.on('connection', c => mgIncoming(c));
  // ardıl olabilmek için eşleştirme sunucusuna kayıtlı kal
  peer.on('disconnected', () => { if (NET.peer === peer && NET.mode === 'client' && !peer.destroyed) setTimeout(() => { try { if (!peer.destroyed && peer.disconnected && !peer._ws) peer.reconnect(); } catch (e) { } }, 1500); });
}
function mgIncoming(c) {
  c.on('data', d => mgRoute(c, d));
  const drop = () => { if (NET.mode === 'host' && c._pid) hostDrop(c); };
  c.on('close', drop); c.on('error', drop);
  setTimeout(() => { if (!c._pid && NET.mode !== 'host' && !c._dead) { try { c.close(); } catch (e) { } } }, 15000);
}
function mgRoute(c, d) {
  if (NET.mode === 'host') { hostRecv(c, d); return; }
  if (d && d.t === 'mgq') { netSend(c, { t: 'mgq', on: 0 }); setTimeout(() => { try { c.close(); } catch (e) { } }, 300); return; } // host değilim
  if (!d || typeof d !== 'object' || d.t !== 'hello' || c._mgSeen) return;
  c._mgSeen = 1;
  const deny = (why, code) => { netSend(c, { t: 'deny', why, rj: code }); setTimeout(() => { try { c.close(); } catch (e) { } }, 300); };
  if (!d.mg || NET.mode !== 'client') { deny('Oda bulunamadı.', ''); return; }
  // host benim için hâlâ yaşıyor mu? (maçta: son 1.5 sn'de anlık görüntü · lobide: bağlantı açık — host arka plandayken ping gecikebilir)
  const fresh = NET.conn && NET.conn.open && (!(G.running && S) || performance.now() - (NET.lastSnap || 0) < 1500);
  if (!MG.cl && fresh) { deny('Host hâlâ bağlı — tekrar dene.', 'alive'); return; }
  if (!MG.cl) { if (!mgCan()) { deny('Host hâlâ bağlı — tekrar dene.', 'alive'); return; } mgStart('peer'); }
  const M = MG.cl;
  if (!M || NET.spec || !M.list.some(e => e[0] === G.myId)) { deny('Bu oyuncu host olamaz.', 'no'); return; }
  if (!mgPromote()) { deny('Bu oyuncu host olamaz.', 'no'); return; }
  hostRecv(c, d);
}

/* ---------------- YENİ HOST OL ---------------- */
function mgPromote() {
  const M = MG.cl; if (!M) return false;
  const B0 = MG.bk, B = B0 && (!G.cfg || !B0.mid || B0.mid === G.cfg.mid) ? B0 : {};
  mgStop();
  const peer = NET.peer, inM = !!(M.match && G.running && S && S.phase !== 'over'), now = performance.now(), Lv = NET.lobby || { players: [], specs: [], cfg: {} }, oid = M.oldId;
  NET.mode = 'host'; NET.hid = G.myId; NET.conn = null; NET.conns = {}; NET.connecting = false; NET.pendingFail = null; NET.hostBye = false; NET.denyWhy = null;
  NET.code = String(B.c || NET.joinCode || Lv.code || '').toUpperCase(); NET.pg = {}; NET.full = {}; NET.npl = {};
  let pc = B.pc | 0; const scan = id => { const m = /^p(\d+)$/.exec(String(id || '')); if (m) pc = Math.max(pc, +m[1]); };
  for (const p of Lv.players || []) scan(p.id); for (const s of Lv.specs || []) scan(s.id); if (S && S.players) for (const p of S.players) scan(p.id);
  NET.pc = pc;
  const sp = Array.isArray(B.sp) && B.sp.length >= (Lv.specs || []).length ? B.sp : (Lv.specs || []);
  NET.lobby = { players: (Lv.players || []).filter(p => inM || p.id !== oid).map(p => Object.assign({}, p)), specs: inM ? [] : sp.map(s => Object.assign({}, s)),
    cfg: Object.assign({}, Lv.cfg || {}), inGame: inM, pub: !!(B.pub || Lv.pub), mv: inM ? {} : Object.assign({}, Lv.mv || {}), autoAt: 0, tn: tnTake(Lv.tn) }; // turnuva kaldığı yerden (03n)
  NET.vs = Object.assign({}, Lv.vs || {});
  NET.sel = null; NET.selOn = false;
  MG.keys = Object.assign({}, B.mk || {}); MG.wait = {}; MG.bk = null; MG.sc = []; MG.sig = ''; MG.top = ''; MG.bkT = 1; MG.claimN = 0;
  if (inM) { G.mode = 'host'; mgTakeMatch(M, B); }
  else {
    if (G.running) uiEndGame(); // (maç sonu ekranında olmaz; güvenlik)
    for (const p of NET.lobby.players) if (p.id !== G.myId) MG.wait[p.id] = 1;
    for (const s of NET.lobby.specs) MG.wait[s.id] = 1;
    MG.lobbyWait = true; MG.hold = now + MG_LOBBY;
  }
  if (peer && !peer._mgHost) { peer._mgHost = 1; peer.on('disconnected', () => { if (NET.peer !== peer || NET.mode !== 'host') return; NET.sigOk = false; netStatusChanged(); setTimeout(hostReconnect, 500); }); }
  NET.sigOk = !!(peer && peer.open);
  if (NET.sigTimer) clearInterval(NET.sigTimer);
  NET.sigTimer = setInterval(hostReconnect, 3000);
  if (NET.lobby.pub) { try { PUB.start(); setTimeout(() => { try { PUB.beat(); } catch (e) { } }, 2500); } catch (e) { } } // eski host'un sildiği kayıt geri gelsin
  mgClaim();
  if (inM) { if (MG.hold && typeof mgOvShow === 'function') mgOvShow(); }
  else { if (rmBusy()) rmPhase('idle'); uiShow('scr-lobby'); uiRenderLobby(); uiToast('Host ayrıldı — yeni host sensin. Oda kodu aynı: ' + NET.code); }
  return true;
}
/* istemcinin maç durumu + yedek → otoriter host durumu */
function mgTakeMatch(M, B) {
  const R = NET.rj = { mid: String(G.cfg.mid || ''), tok: {}, res: {}, ban: {}, left: {}, name: {} };
  if (B.rj && typeof B.rj === 'object') for (const k of ['tok', 'res', 'ban', 'left', 'name']) if (B.rj[k] && typeof B.rj[k] === 'object') R[k] = Object.assign({}, B.rj[k]);
  if (!R.tok[G.myId] && RJ.tok && RJ.tok.m === R.mid && RJ.tok.k) R.tok[G.myId] = RJ.tok.k;
  MG.hrec = true; // istemciyken yazılan kayıt (eski host'a dönük) artık host kaydı: mgHostRec yeniler ya da (ardıl yoksa) siler
  NET.roster = Array.isArray(MG.roster) ? MG.roster : S.players.map(p => ({ id: p.id, name: String(p.name).replace(/ \(BOT\)$/, ''), team: p.team, agent: p.agent, bot: !!p.isBot }));
  const ms = B.ms || {}, fp = B.fp || {}, oid = M.oldId, nowD = Date.now(), gone = [];
  S.players.forEach((p, i) => {
    p.respawnAt = +p.rsp || 0; if (p.gl !== undefined) p.ggL = p.gl | 0; p.kit = !!p.kit; p.pkSlot = i;
    p.fireCD = 0; p.pend = false; p.pendT = 0; p.dotAcc = {}; p.roundBuys = {}; p.rebirth = null; p.dby = {}; p._rej = 0; p.netMv = 0; p.hist = [];
    p.ms = ms[p.id] && typeof ms[p.id] === 'object' ? Object.assign(msNew(), ms[p.id]) : (p.ms || msNew());
    const f = fp[p.id];
    if (f) { p.lastFp = f[0] | 0; p.lastJc = f[1] | 0; if (f[2]) p.frP = f[2]; if (f[3]) p.frS = f[3]; }
    if (frOn()) { if (!p.frP && p.primary) p.frP = p.primary; if (!p.frS && p.secondary) p.frS = p.secondary; p.modSpd = 0; } // modlar eski host'ta kaldı
    if (p.id === G.myId) { p.ctrl = 'local'; p.isBot = false; if (!f) { p.lastFp = p.input.fp | 0; p.lastJc = p.input.jc | 0; } return; }
    p.imp = null; p.input = blankInput(); p.input.ang = p.ang; p.input.pitch = p.pitch || 0; p.input.fp = p.lastFp | 0; p.input.jc = p.lastJc | 0;
    if (p.id === oid) { // eski host: bot devralır · bilerek çıktıysa yeri ayrılmaz (geri dönemez), sayfa kapandıysa / koptuysa ayrılır
      const nm = String(p.name).replace(/ \(BOT\)$/, '');
      if (M.why === 'bye' && M.q) R.left[oid] = 1; else if (!R.left[oid] && !R.ban[oid] && R.tok[oid]) { R.res[oid] = nowD; R.name[oid] = nm; }
      p.isBot = true; p.ctrl = 'bot'; p.name = nm + ' (BOT)'; p.ai = rjBotAI(p);
      return;
    }
    if (p.isBot) { p.ctrl = 'bot'; p.ai = rjBotAI(p); return; }
    p.ctrl = 'remote'; p.ai = null; p._fpSync = 1; MG.wait[p.id] = 1; // geri bağlanması bekleniyor (donuk)
    if (M.dead[p.id]) gone.push(p.id); // göçte onun da gittiği anlaşıldı: beklenmez
  });
  // anlık görüntüde olmayan host durumu
  S.lossStreak = Array.isArray(B.ls) ? [B.ls[0] | 0, B.ls[1] | 0] : (S.lossStreak || [0, 0]);
  S.planted = B.pl !== undefined ? !!B.pl : !!(S.bomb && (S.bomb.state === 'planted' || S.bomb.state === 'defused' || S.bomb.state === 'exploded'));
  S.evq = []; S.stepT = 0; S.defAlert = -9; S.frQ = [];
  if (B.mst) S._mst = 1; if (B.rkr) S._rkr = 1;
  if (S.vote && S.vote.k === 'kick' && (S.vote.tgt === G.myId || S.vote.tgt === oid)) S.vote = null; // host atılamaz
  // nesneler: anlık görüntüde gelmeyen iç alanlar
  let mx = B.nid | 0;
  const idMax = a => { if (a) for (const o of a) { const v = typeof o.id === 'number' ? o.id : parseInt(String(o.id).replace(/\D/g, ''), 10) || 0; if (v > mx) mx = v; } };
  idMax(S.proj); idMax(S.areas); idMax(S.deps); idMax(S.beams); idMax(S.twalls); idMax(S.cards); idMax(S.orbs); idMax(S.npcs);
  S.nid = mx + 1;
  S.proj = (S.proj || []).filter(pr => PROJ[pr.type]);
  for (const pr of S.proj) { const v = Math.hypot(pr.vx, pr.vy) || 1; pr.ghost = !!pr.gh; pr.owner = pr.owner || null; pr.bounces = pr.bounces | 0; pr.hit = {}; pr.data = pr.data || {}; pr.life = clamp(((pr.maxD || 0) - (pr.trav || 0)) / v + 0.3, 0.2, 6);
    if (pr.type === 'nade') { pr.data = { k: pr.k | 0, fz: pr.fz || 0, h0: pr.h0 || 56 }; pr.life = Math.max(0.05, pr.fu || 0.5); pr.bounces = 8; pr.owner = pr.ow || null; } } // bomba: fünye kaldığı yerden (03j)
  for (const a of S.areas || []) if (!a.data) a.data = a.type === 'sonar' ? { pulses: 0, next: 9 } : {};
  for (const dp of S.deps || []) { if (dp.type === 'turret') { dp.cd = 0; dp.range = dp.range || 660; } }
  for (const bm of S.beams || []) { if (bm.type === 'orbital') { bm.gap = bm.gap || 0.45; bm.next = bm.next || 0; bm.flash = 0; } }
  for (const n of S.npcs || []) { n.path = null; n.pi = 0; n.rp = 0; n.hitT = S.time + 1; }
  if (!frOn() && S.npcs && !S.npcs.length) delete S.npcs; // istemcide boş liste olarak gelmişti (asıl host'taki gibi yok)
  if (S.heal) for (const h of S.heal) h.cd = h.cd ? 2 : 0;
  S.known = dmOn() ? S.players.map(() => ({})) : [{}, {}];
  if (S.pk) S.pk.ord = Array.isArray(B.ord) ? B.ord.slice() : Object.keys(S.pk.fin || {}).sort((a, b) => S.pk.fin[a] - S.pk.fin[b]);
  if (!pkOn() && !S.tr) S.plan = makeRoundPlan();
  HIST.length = 0;
  G.paused = false;
  if (frOn() && (B.md | 0) > 0) emit({ k: 'msg', small: 'MODLAR DURDU — modlar yalnızca eski host\'ta çalışıyordu' });
  if (gone.length) mgBotify(gone);
  let w = 0; for (const id in MG.wait) w++;
  if (w) MG.hold = performance.now() + MG_HOLD; else mgHoldEnd();
}
/* simAdvance: oyuncular dönene kadar (en fazla ~6 sn) simülasyon bekler — ayırma yok */
function mgHolding() {
  if (!MG.hold || NET.mode !== 'host') return false;
  let left = 0; for (const id in MG.wait) left++;
  if (left && performance.now() < MG.hold) return true;
  mgHoldEnd(); return false;
}
/* bekleme bitti: dönmeyenin yerine bot (yeri ayrılır) · "YENİ HOST OLDU" */
function mgHoldEnd() {
  MG.hold = 0;
  if (MG.lobbyWait) {
    MG.lobbyWait = false; const L = NET.lobby;
    if (L && NET.mode === 'host') { L.players = L.players.filter(p => p.id === G.myId || !MG.wait[p.id] || NET.conns[p.id]); L.specs = (L.specs || []).filter(s => !MG.wait[s.id] || NET.conns[s.id]); broadcastLobby(); }
    MG.wait = {}; return;
  }
  if (!G.running || !S || NET.mode !== 'host') { MG.wait = {}; return; }
  mgBotify(Object.keys(MG.wait));
  MG.wait = {};
  const nm = mgMyName();
  emit({ k: 'msg', small: nm + ' YENİ HOST OLDU' });
  broadcast({ t: 'mgok', n: nm });
  if (typeof mgOvHide === 'function') mgOvHide();
  uiToast('Yeni host sensin — maç devam ediyor');
  mgSendList(true);
}
/* selStart (lobi göçünden hemen sonra maç başlatılırsa): henüz dönmeyenler kadroya alınmaz */
function mgSelPlayers(pl) { if (!MG.lobbyWait || NET.mode !== 'host') return pl; const w = MG.wait; mgHoldEnd(); return pl.filter(p => !w[p.id] || NET.conns[p.id] || p.id === G.myId); }
/* dönmeyen oyuncuların yerine bot (yeri ayrılır: anahtarıyla döner) */
function mgBotify(ids) {
  const R = NET.rj, nowD = Date.now();
  for (const id of ids) {
    delete MG.wait[id];
    const p = S.pmap[id]; if (!p || p.ctrl !== 'remote' || NET.conns[id]) continue;
    const nm = String(p.name).replace(/ \(BOT\)$/, '');
    p.ctrl = 'bot'; p.isBot = true; p.ai = rjBotAI(p); p.name = nm + ' (BOT)';
    if (R && R.tok[id] && !R.left[id] && !R.ban[id]) { R.res[id] = nowD; R.name[id] = nm; }
    emit({ k: 'msg', small: nm + ' BAĞLANTISI KOPTU — BOT OYNUYOR' });
  }
}
/* hostRejoin: göçle dönen oyuncu · yedeği gelmemiş anahtar ilk dönüşte kabul (yalnızca beklenen oyuncu) */
function mgTrust(R, id, q) { if (R && !R.tok[id] && MG.wait[id] && q && q.k) R.tok[id] = String(q.k).slice(0, 40); }
function mgRejoined(id) { delete MG.wait[id]; }
/* hostRecv 'hello' + mg (lobi): lobideki yerini (kimliğini) geri alır · true = işlendi */
function mgHello(conn, d) {
  const q = d.mg && typeof d.mg === 'object' ? d.mg : {}, id = String(q.id || '').slice(0, 12), L = NET.lobby;
  if (!L || NET.mode !== 'host' || (G.running && S) || NET.sel || !id || NET.conns[id]) return false;
  const key = MG.keys[id];
  if (key ? key !== String(q.k || '') : !MG.wait[id]) return false; // anahtar uymuyor: normal katılım (yeni kimlik)
  const lp = L.players.find(p => p.id === id), sp = (L.specs || []).find(s => s.id === id);
  if (!lp && !sp) return false;
  conn._pid = id; NET.conns[id] = conn; conn._mk = key || ''; if (key) MG.keys[id] = key;
  if (sp) conn._spec = true;
  delete MG.wait[id];
  if (lp) { lp.name = String(d.name || lp.name).slice(0, 16); lp.cos = cosClean(d.cos); lp.uid = String(d.uid || lp.uid || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 40); }
  netSend(conn, { t: 'welcome', id, spec: sp ? 1 : undefined }); netSend(conn, { t: 'hp', c: performance.now() });
  setTimeout(() => pakSendAll(conn), 300);
  broadcastLobby(); setTimeout(vcBroadcastDir, 400);
  return true;
}

/* ---------------- ODA KODU: kodun eş kimliğini devral (eski kayıt düşünce) ---------------- */
function mgClaim() {
  clearTimeout(MG.claimT); MG.claimT = 0;
  if (NET.mode !== 'host' || !NET.code || !NET.hid || !netAvailable()) return;
  const want = PEER_PREFIX + NET.code.toLowerCase();
  if ((NET.peer && NET.peer.id === want) || (MG.claim && !MG.claim.destroyed)) return;
  let p; try { p = new Peer(want, peerOpts()); } catch (e) { MG.claimT = setTimeout(mgClaim, 8000); return; }
  MG.claim = p; MG.claimOk = false; MG.claimN++;
  p.on('open', () => { if (MG.claim === p) { MG.claimOk = true; netStatusChanged(); } });
  p.on('connection', c => mgIncoming(c));
  p.on('error', e => {
    if (MG.claim !== p) return;
    const ty = e && e.type;
    if (ty === 'unavailable-id' || (!MG.claimOk && NET_SIG_ERR[ty])) { MG.claim = null; try { p.destroy(); } catch (x) { } if (NET.mode === 'host') MG.claimT = setTimeout(mgClaim, MG.claimN < 30 ? 6000 : 30000); }
    if (ty === 'unavailable-id') mgAnnounce(want); // kod hâlâ eski host'ta: donup döndüyse yeni host olduğumuzu öğrensin (ölü kayıtsa kimse duymaz)
  });
  p.on('disconnected', () => { if (MG.claim === p && !p.destroyed) setTimeout(() => { try { if (MG.claim === p && p.disconnected && !p._ws) p.reconnect(); } catch (x) { } }, 1500); });
}
function mgCodeOk() { return !NET.hid || MG.claimOk || !!(NET.peer && NET.peer.id === PEER_PREFIX + String(NET.code || '').toLowerCase()); }
/* açık oda kaydındaki host eş kimliği (kodla katılırken oda bulunamazsa) */
function mgPubHost(code) { return PUB.req('GET', 'pub/' + String(code).toUpperCase()).then(r => r && typeof r === 'object' && typeof r.h === 'string' ? r.h.slice(0, 64) : '').catch(() => ''); }
/* 6a: kayıtlı hedef bulunamadı → sıradaki (ardıllar, sonra oda kodu) */
function mgNextTarget() {
  const r = RJ.rec || rjLoad(); if (!r || !r.c) return false;
  const all = [r.h].concat(Array.isArray(r.hl) ? r.hl : []).concat([PEER_PREFIX + String(r.c).toLowerCase()]).filter((v, i, a) => v && a.indexOf(v) === i);
  if (all.length < 2) return false;
  r.h = all[1]; r.hl = all.slice(2).concat([all[0]]); RJ.rec = r; RJ.peer = r.h;
  try { localStorage.setItem('spk_rejoin', JSON.stringify(r)); } catch (e) { }
  return true;
}

/* ---------------- ESKİ HOST DONUP DÖNDÜ (telefon arka planda, ekran kilitli) ----------------
   Host'un döngüsü ~2.5 sn'den uzun durduysa (ya da yeni host oda koduna "yeni host benim" dediyse) bu maçta / lobide görülen insan
   eşlerinden şu an kendisine bağlı OLMAYANLARA sorar ({t:'mgq'}): aynı maçı (lobiyi) yürüten bir host varsa yeni host odur — eski
   host vazgeçer: kalan bağlantılarına "yeni host'a geçin" der, host döngüsünü durdurur, açık oda kaydına dokunmaz ve 6a'nın
   BAĞLANTI KOPTU ekranıyla kendi anahtarıyla (ayrılmış yerine) yeni host'a OYUNCU olarak döner (dereceli: bilerek çıkış sayılmaz).
   Kimse uzaklaşmadıysa (herkes hâlâ bağlı) hiçbir şey değişmez. */
setInterval(() => { const now = performance.now(), gap = MG.tk ? now - MG.tk : 0; MG.tk = now; if (gap > 2500) mgWoke(); }, 500);
document.addEventListener('visibilitychange', () => { if (document.hidden) MG.hidT = performance.now(); else if (MG.hidT && performance.now() - MG.hidT > 2500) { MG.hidT = 0; mgWoke(); } });
function mgWoke() {
  if (NET.mode !== 'host' || MG.chk || MG.yld) return;
  MG.wokeT = performance.now();
  MG.chk = setTimeout(() => { MG.chk = 0; mgCheck(''); }, 600); // kapanma olayları gelsin, bağlı kalanlar girdi göndersin
}
/* hostRecv 'mgnew': yeni host (oda kodunu alamayan) kendini duyurdu → doğrula */
function mgNewHost(d) { if (NET.mode === 'host' && d && typeof d.p === 'string') mgCheck(d.p.slice(0, 64)); }
function mgCheck(extra) {
  const now = performance.now();
  if (NET.mode !== 'host' || MG.yld || now - MG.chkT < 4000) return;
  const inM = !!(G.running && S && NET.rj && S.phase !== 'over'); if (!inM && (G.running || !NET.lobby)) return;
  const me = NET.peer && NET.peer.id, list = [];
  if (extra && extra !== me) list.push(extra);
  const ks = Object.keys(MG.known).map(k => MG.known[k]).sort((a, b) => a[3] - b[3]);
  for (const e of ks) {
    const c = NET.conns[e[0]], fresh = c && c.open && (c._rx || 0) > (extra ? now - 1500 : MG.wokeT); // donmadan sonra / son 1.5 sn'de konuştu: hâlâ bende
    if (!fresh && e[1] !== me && !list.includes(e[1])) list.push(e[1]);
  }
  if (!list.length) return;
  MG.chkT = now;
  mgProbe(list.slice(0, 6), inM ? NET.rj.mid : '', f => { if (f && NET.mode === 'host' && !MG.yld) mgYield(f); });
}
/* kısa ömürlü ayrı bir eşle sor (pubProbe gibi): sıradaki ilk "evet" (aynı maçın host'u) kazanır */
function mgProbe(list, mid, cb) {
  let P = null, done = false; const res = new Array(list.length), conns = [];
  const fin = () => {
    if (done) return; done = true; clearTimeout(tA);
    for (const c of conns) { try { c.close(); } catch (e) { } } try { P.destroy(); } catch (e) { }
    let f = null; for (let i = 0; i < list.length; i++) if (res[i] && res[i].on) { f = res[i]; break; }
    cb(f);
  };
  const settle = () => { for (let i = 0; i < list.length; i++) { if (res[i] === undefined) return; if (res[i].on) break; } fin(); };
  const tA = setTimeout(fin, 7000); // gerçek PeerJS sunucusu olmayan kimliği ~5-6 sn'de bildirir
  try { P = new Peer(peerOpts()); } catch (e) { clearTimeout(tA); cb(null); return; }
  P.on('error', e => { if (e && e.type === 'peer-unavailable') { list.forEach((pid, i) => { if (res[i] === undefined && String(e.message || '').indexOf(pid) >= 0) res[i] = { on: 0 }; }); settle(); } });
  P.on('open', () => list.forEach((pid, i) => {
    let c; try { c = P.connect(pid, { reliable: true, serialization: 'json' }); } catch (e) { res[i] = { on: 0 }; settle(); return; }
    conns.push(c);
    c.on('open', () => netSend(c, { t: 'mgq', m: mid, c: NET.code }));
    c.on('data', d => { if (!d || d.t !== 'mgq' || res[i] !== undefined) return; res[i] = { on: d.on ? 1 : 0, peer: String(d.p || pid).slice(0, 64), id: String(d.h || '').slice(0, 12), n: String(d.n || '').slice(0, 16) }; settle(); });
    c.on('close', () => { if (res[i] === undefined) { res[i] = { on: 0 }; settle(); } });
  }));
}
/* hostRecv 'mgq': aynı maçı (ya da aynı kodun lobisini) yürütüyor muyum? */
function mgQuery(conn, d) {
  if (conn._pid) return;
  const m = String(d.m || ''), inM = !!(G.running && S && NET.rj && S.phase !== 'over');
  const on = m ? (inM && NET.rj.mid === m) : (!G.running && !!NET.lobby && !NET.sel && NET.code === String(d.c || '').toUpperCase());
  netSend(conn, { t: 'mgq', on: on && !MG.yld ? 1 : 0, p: NET.peer && NET.peer.id, h: hostId(), n: mgMyName() });
  setTimeout(() => { if (!conn._pid) { try { conn.close(); } catch (e) { } } }, 3000);
}
/* yeni host olarak oda kodu kimliğine "buradayım" (eski host donmuşsa döndüğünde öğrenir) */
function mgAnnounce(want) {
  const pr = NET.peer; if (NET.mode !== 'host' || !pr || pr.destroyed) return;
  let c; try { c = pr.connect(want, { reliable: true, serialization: 'json' }); } catch (e) { return; }
  c.on('open', () => netSend(c, { t: 'mgnew', m: G.running && NET.rj ? NET.rj.mid : '', p: pr.id, id: G.myId, n: mgMyName() }));
  setTimeout(() => { try { c.close(); } catch (e) { } }, 4000);
}
/* eski host vazgeçer: f = { peer, id, n } yeni host */
function mgYield(f) {
  if (NET.mode !== 'host' || MG.yld) return;
  MG.yld = true;
  const R = NET.rj, me = G.myId, inM = !!(G.running && S && R && S.phase !== 'over' && R.tok[me]);
  const by = { t: 'bye', mg: { l: [[f.id || 'x', f.peer, f.n || '']], q: 0, h: me, n: mgMyName() } };
  for (const id in NET.conns) netSend(NET.conns[id], by); // hâlâ bende olanlar da yeni host'a geçsin (bölünme kalmaz)
  try { clearInterval(PUB.timer); clearInterval(PUB.autoTimer); PUB.timer = PUB.autoTimer = null; PUB.on = false; PUB.code = null; } catch (e) { } // açık oda kaydı artık yeni host'un
  uiToast((f.n || 'Başka bir oyuncu') + ' yeni host oldu — maça oyuncu olarak dönülüyor');
  const code = NET.code;
  if (inM) {
    G.paused = true; // host döngüsü durur
    const m = G.cfg && G.cfg.rkm, now = Date.now(), hl = Object.keys(MG.known).map(k => MG.known[k]).sort((a, b) => a[3] - b[3]).map(e => e[1]).filter(p => p !== f.peer);
    RJ.tok = { m: R.mid, k: R.tok[me] }; RJ.peer = f.peer;
    RJ.rec = { v: 1, c: code, h: f.peer, hl: hl.slice(0, 4), m: R.mid, k: R.tok[me], id: me, n: mgMyName(), mo: modeOf(G.cfg.mode), rk: m && m.r && m.r[me] !== undefined ? String(m.id) : '', t: now, e: now + rjLeftMs() };
    try { localStorage.setItem('spk_rejoin', JSON.stringify(RJ.rec)); } catch (e) { }
    MG.hrec = false; MG.hold = 0; MG.wait = {};
    setTimeout(() => { // bye'lar gitsin; sonra 6a: BAĞLANTI KOPTU → kendi anahtarıyla yeni host'a (eski eş + oda kodu kimliği bırakılır)
      MG.yld = false; G.paused = false; if (!G.running || !S) return;
      G.mode = 'client'; NET.mode = 'client'; rjAutoStart();
      const A = RJ.auto; if (A) { A.mg = 1; clearTimeout(A.timer); rjAutoTry(); } // hemen dene · durum korunur (yeniden kurma yok)
    }, 300);
  } else {
    setTimeout(() => {
      MG.yld = false; netShutdown(true);
      clientJoin(code, playerName(), () => { uiShow('scr-lobby'); uiRenderLobby(); }, err => { uiShow('scr-menu'); uiToast(err || 'Odaya bağlanılamadı.', true); }, null, false, { peer: f.peer, quick: true });
    }, 300);
  }
}

/* netShutdown: her şey sıfırlanır */
function mgReset() {
  const M = MG.cl; MG.cl = null; if (M) { clearTimeout(M.timer); if (M.dial) { const d = M.dial; M.dial = null; try { d.cancel(); } catch (e) { } } }
  if (MG.claim) { try { MG.claim.destroy(); } catch (e) { } } MG.claim = null; MG.claimOk = false; clearTimeout(MG.claimT); MG.claimT = 0;
  clearTimeout(MG.lbT); MG.lbT = 0;
  MG.sc = []; MG.sig = ''; MG.top = ''; MG.bk = null; MG.mk = null; MG.hold = 0; MG.wait = {}; MG.lobbyWait = false; MG.keys = {}; MG.known = {}; MG.kmid = '';
  clearTimeout(MG.chk); MG.chk = 0;
  NET.hid = null;
}

/* 1 sn'de bir: göç zaman aşımları */
setInterval(() => {
  try {
    const now = performance.now(), M = MG.cl;
    if (M && M.ok && now - M.ok > (M.wait ? 12000 : 8000)) { // bağlandık ama maç gelmedi / yeni host devam demedi
      if (M.wait && G.running && NET.conn && NET.conn.open) mgDone(''); else { NET.conn = null; mgLost(); }
    }
    if (M && !M.dial && !M.pend && !M.ok && now - M.t0 > MG_MAX) mgFallback();
    if (NET.mode === 'host' && MG.hold && !(G.running && S) && !MG.lobbyWait) MG.hold = 0;
    if (NET.mode === 'host' && MG.lobbyWait) { let w = 0; for (const id in MG.wait) w++; if (!w || now > MG.hold) mgHoldEnd(); } // lobi: herkes döndü / süre doldu
  } catch (e) { console.error(e); }
}, 1000);

Object.assign(EN_EXACT, {
  'Host hâlâ bağlı — tekrar dene.': 'The host is still connected — try again.', 'Oda bulunamadı.': 'Room not found.', 'Bu oyuncu host olamaz.': 'This player cannot become the host.',
  'Yeni host sensin — maç devam ediyor': 'You are the new host — the match goes on', 'Yeni host\'a bağlandın': 'Connected to the new host',
  'MODLAR DURDU — modlar yalnızca eski host\'ta çalışıyordu': 'MODS STOPPED — mods only ran on the old host', 'Odaya bağlanılamadı.': 'Could not connect to the room.'
});
Object.assign(EN_FRAG, {
  ' YENİ HOST OLDU': ' IS THE NEW HOST', ' yeni host oldu — maça oyuncu olarak dönülüyor': ' is the new host — rejoining the match as a player', ' yeni host oldu': ' is the new host', 'Başka bir oyuncu': 'Another player', 'Host ayrıldı — yeni host sensin. Oda kodu aynı: ': 'The host left — you are the new host. Same room code: '
});
try { _EN_RE = null; _EN_CACHE.clear(); } catch (e) { }
