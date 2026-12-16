/* =====================================================================
   06f · MAÇA GERİ DÖN (yeniden katılma) + GECİKME (ping) ÖLÇÜMÜ
   HOST
   · Maç başında (launchGame) maça kimlik verilir (cfg.mid) ve her insan istemciye GİZLİ bir anahtar gider ({t:'rjt'}).
   · İstemci koparsa (ağ, sayfa yenileme, telefonda uygulama kapandı) yerine bot geçer ama YERİ AYRILIR (NET.rj.res):
     herkese "<isim> BAĞLANTISI KOPTU — BOT OYNUYOR". Geçerli anahtarla gelen 'hello' (+ rj) aynı yeri geri alır:
     aynı oyuncu kimliği, takım, para, silahlar, K/Ö, maç sayaçları (p.ms), kozmetik, dereceli katılımı. Bot canlıysa
     oyuncu o bedende devam eder, ölüyse normal şekilde sonraki raunt / doğuşu bekler. Ardından geç 'start' + tam anlık
     görüntü (izleyicilerdeki gibi) ve "<isim> GERİ DÖNDÜ".
   · Ret: maç bitti / başka maç ('over'), oylamayla atıldı ('kick'), bilerek ayrıldı ('left'), anahtar yanlış ('bad').
     Yabancı (anahtarsız) oyuncu maç sürerken yine katılamaz (06_net) — ayrılmış yer başkasına verilmez.
   İSTEMCİ
   · Maç sürerken spk_rejoin: oda kodu, host eş kimliği, maç kimliği, anahtar, oyuncu kimliği, mod, dereceli maç kimliği,
     son görülme (t) ve tahmini maç sonu (e). Normal maç sonunda, bilerek çıkınca, atılınca, host "maç bitti" deyince silinir.
   · Bağlantı sayfa yenilenmeden koparsa: oyun donar, "BAĞLANTI KOPTU — yeniden bağlanılıyor… (n)" (08o), ~60 sn boyunca
     birkaç saniyede bir denenir; ANA MENÜ / süre dolarsa kayıt kalır → ana menüde MAÇA GERİ DÖN.
   · Host 'bye' ile ayrıldıysa: ardılı varsa maç YENİ HOST'la sürer (06g host göçü); yoksa yeniden denenmez, maç iptal (dereceli puan değişmez).
   · DERECELİ (02n): bekleyen maç, kayıt geçerliyken (maç sürüyor olabilir) açılışta yenilgi sayılmaz (rjHold); süre dolunca sayılır.
   6b (HOST GÖÇÜ) İÇİN KANCALAR: rjTarget() yeniden bağlanma hedefi (oda kodu + eş kimliği), rjSetTarget() onu değiştirir;
     hostByeMsg() host ayrılırken istemcilere giden mesaj; rjCanAuto() bağlantı kopunca yeniden denenip denenmeyeceği.
   ===================================================================== */
const RJ_MAX = 45 * 60e3, RJ_AUTO = 60e3, RJ_NF = 3;
const RJ = { tok: null, rec: null, peer: '', auto: null, go: null, keep: false, back: false };

/* ---------- ORTAK ---------- */
function rjNewId(n) {
  const ch = 'abcdefghijkmnpqrstuvwxyz23456789', r = new Uint8Array(n || 12); let s = '';
  try { crypto.getRandomValues(r); } catch (e) { for (let i = 0; i < r.length; i++) r[i] = Math.floor(Math.random() * 256); }
  for (const b of r) s += ch[b % ch.length];
  return s;
}
/* bot devralırken yapay zekâ: parkurda parkur botu, arena modlarında satın almasız */
function rjBotAI(p) {
  if (pkOn()) return pkNewAI(p);
  const ai = newAI(p); if (arOn()) ai.buyDone = true;
  return ai;
}
/* host ayrılırken istemcilere giden son mesaj: + ardıl listesi (6b host göçü, 06g) · pg = sayfa kapanıyor */
function hostByeMsg(pg) { return mgByeMsg(pg); }

/* ---------- HOST ---------- */
/* launchGame: insan istemcilere anahtar */
function rjHostStart(roster, cfg) {
  const R = NET.rj = { mid: String(cfg.mid || ''), tok: {}, res: {}, ban: {}, left: {}, name: {} };
  for (const r of roster) {
    if (r.bot) continue;
    if (r.id === G.myId) { R.tok[r.id] = rjNewId(16); continue; } // host'un kendi anahtarı: sayfası kapanırsa ardıla döner (06g, yedekte gider)
    const c = NET.conns[r.id]; if (!c || c._spec) continue;
    R.tok[r.id] = rjNewId(16);
    netSend(c, { t: 'rjt', m: R.mid, k: R.tok[r.id] });
  }
}
/* hostDrop: yer ayrılsın mı (true = geri dönebilir) · bilerek çıkan ('bye') / atılan dönemez */
function rjHostDrop(id, conn, p) {
  const R = NET.rj; if (!R || !R.tok[id]) return false;
  if (conn && conn._bye) { R.left[id] = 1; return false; }
  if (R.ban[id] || !S || S.phase === 'over') return false;
  R.res[id] = Date.now(); R.name[id] = String(p.name).replace(/ \(BOT\)$/, '');
  return true;
}
/* hostRecv 'hello' + rj → true: işlendi (geri alındı ya da reddedildi) */
function hostRejoin(conn, d) {
  const R = NET.rj, q = d.rj && typeof d.rj === 'object' ? d.rj : {}, id = String(q.id || '').slice(0, 12);
  const deny = (why, code, rk) => { netSend(conn, { t: 'deny', why, rj: code, rk }); setTimeout(() => { try { conn.close(); } catch (e) { } }, 300); return true; };
  if (d.mg) mgTrust(R, id, q); // host göçü: yedeği gelmemiş anahtar, beklenen oyuncuda ilk dönüşte kabul (06g)
  if (!R || !G.running || !S || String(q.m || '') !== R.mid || S.phase === 'over') { // maç bitti: geçerli anahtarla gelen ayrılmış oyuncuya dereceli sonucu (06e)
    const v = R && R.rkr && String(q.m || '') === R.mid && R.tok[id] && R.tok[id] === String(q.k || '') && !R.ban[id] && !R.left[id] ? R.rkr.d[id] : null;
    return deny('Maç bitti — geri dönülecek maç yok.', 'over', Array.isArray(v) ? { i: R.rkr.i, v } : undefined);
  }
  if (R.ban[id]) return deny('Oylamayla maçtan atıldın — bu maça geri dönemezsin.', 'kick');
  if (R.left[id]) return deny('Maçtan ayrılmıştın — bu maça geri dönemezsin.', 'left');
  const p = S.pmap[id];
  if (!p || !R.tok[id] || R.tok[id] !== String(q.k || '')) return deny('Geçersiz yeniden katılma anahtarı.', 'bad');
  // eski bağlantı hâlâ açık görünüyorsa (sayfa yenilendi, host henüz fark etmedi) yerini yenisi alır
  const old = NET.conns[id];
  if (old && old !== conn) { old._pid = null; old._dead = true; delete NET.conns[id]; try { old.close(); } catch (e) { } }
  conn._pid = id; NET.conns[id] = conn;
  conn._snPrev = null; conn._evq = []; conn._kf = 0; conn._last = performance.now() + 20000;
  const nm = R.name[id] || String(p.name).replace(/ \(BOT\)$/, '');
  p.ctrl = 'remote'; p.isBot = false; p.ai = null; p.input = blankInput(); p.input.ang = p.ang; p.name = nm; p.posVer = (p.posVer | 0) + 1; p._rej = 0; p._fpSync = 1; // ilk girdide ateş / zıplama sayaçları eşitlenir (boşa atış yok)
  delete R.res[id];
  const lp = NET.lobby.players.find(x => x.id === id); if (lp) lp.name = nm;
  const mg = !!d.mg, quiet = mg && !!MG.wait[id]; // göç sırasında dönüş: durum korunur (06g) · yeni host'un beklediği oyuncu: sessiz · 2 = yeni host diğerlerini bekliyor
  if (mg) mgRejoined(id);
  netSend(conn, { t: 'welcome', id, rj: 1 });
  broadcastLobby();
  netSend(conn, { t: 'start', roster: NET.roster, cfg: G.cfg, rj: 1, mg: mg ? (MG.hold ? 2 : 1) : undefined });
  netSend(conn, { t: 'rjt', m: R.mid, k: R.tok[id] });
  setTimeout(() => pakSendAll(conn), 300);
  setTimeout(vcBroadcastDir, 400);
  if (!quiet) { emit({ k: 'msg', small: nm + ' GERİ DÖNDÜ' }); uiToast(nm + ' maça geri döndü'); }
  return true;
}
/* GECİKME: host her bağlantıya 2 sn'de bir {t:'hp'} gönderir, istemci hemen {t:'hq'} ile döner → conn._rtt.
   Lobide {t:'pg'} ile herkese, maçta anlık görüntü alanı pg ile (yalnızca değişince) gider. */
function rjPingTick() {
  if (NET.mode !== 'host') return;
  const now = performance.now(), pg = {};
  for (const id in NET.conns) { const c = NET.conns[id]; if (!c || !c.open) continue; netSend(c, { t: 'hp', c: now }); if (c._rtt) pg[id] = c._rtt; }
  NET.pg = pg;
  if (NET.lobby && !NET.lobby.inGame && !NET.sel) { broadcast({ t: 'pg', p: pg }); if (typeof uiLobbyPing === 'function') uiLobbyPing(); }
}
function rjPong(conn, d) {
  const r = performance.now() - (+d.c || 0); if (!(r >= 0 && r < 20000)) return;
  const first = !conn._rtt;
  conn._rtt = Math.max(1, Math.round(first ? r : conn._rtt * 0.6 + r * 0.4));
  if (conn._pid && NET.conns[conn._pid] === conn) { if (!NET.pg) NET.pg = {}; NET.pg[conn._pid] = conn._rtt; }
  if (first && NET.lobby && !NET.lobby.inGame && !NET.sel) { broadcast({ t: 'pg', p: NET.pg }); if (typeof uiLobbyPing === 'function') uiLobbyPing(); } // ilk ölçüm hemen görünsün
}
/* bir oyuncunun gecikmesi (ms) · −1: yok (bot / tek oyunculu / bilinmiyor) · 0: host */
function pingOf(id) {
  if (NET.mode === 'off' || !id) return -1;
  if (id === hostId()) return 0; // host (göçten sonra başka oyuncu olabilir, 06g)
  if (id === G.myId && NET.mode === 'client' && NET.ping > 0 && G.running) return NET.ping;
  const v = NET.pg && NET.pg[id];
  return v > 0 ? v | 0 : -1;
}

/* ---------- İSTEMCİ: KAYIT (spk_rejoin) ---------- */
function rjLoad() {
  try { const r = JSON.parse(localStorage.getItem('spk_rejoin') || 'null'); return r && typeof r === 'object' && r.m && r.k && r.c && r.id ? r : null; } catch (e) { return null; }
}
/* başka bir sekme bu maçı şu an oynuyor (kaydı son ~6 sn'de o tazeledi): bu sekmede MAÇA GERİ DÖN gösterilmez (08o) */
function rjOtherTab(r) { return !!(r && r.tb && r.tb !== RK_TAB && Math.abs(Date.now() - (+r.t || 0)) < 6000); }
/* hâlâ geri dönülebilir mi: son görülmeden 45 dk ve tahmini maç sonu geçmedi */
function rjValid(r, now) { if (!r) return false; now = now || Date.now(); const t = +r.t || 0; return now - t < RJ_MAX && now < (+r.e || 0) && now > t - 60e3; }
/* dereceli bekleyen maç (02n rkPendCheck): bu maç sürüyor olabilir → henüz yenilgi sayma */
function rjHold(id) { const r = rjLoad(); return !!(r && id && r.rk === id && rjValid(r)); }
/* maçın kalan süresi için cömert tahmin (ms) */
function rjLeftMs() {
  if (!S || !S.cfg) return RJ_MAX;
  const mo = modeOf(S.cfg.mode), m = 60e3;
  let v = RJ_MAX;
  if (bombMode(mo)) v = (Math.max(1, MATCH_ROUNDS - S.round + 1) + (S.ot || S.round >= MATCH_ROUNDS - 2 ? 7 : 0)) * 2.6 * m;
  else if (mo === 'pk') v = Math.max(1, PK_ROUNDS - S.round + 1) * 4 * m;
  else if (mo === 'gg' || mo === 'sn' || mo === 'dm' || mo === 'td') v = (S.phase === 'live' ? S.phaseT : AR_TIME + 30) * 1000;
  return clamp(v + 3 * m, 5 * m, RJ_MAX);
}
function rjSave() {
  if (!RJ.tok || !S || !G.cfg || RJ.tok.m !== G.cfg.mid || NET.mode !== 'client') return;
  const code = NET.joinCode || (NET.lobby && NET.lobby.code) || ''; if (!code) return;
  const m = G.cfg.rkm, me = S.pmap[G.myId], now = Date.now();
  const r = { v: 1, c: code, h: RJ.peer || PEER_PREFIX + code.toLowerCase(), m: RJ.tok.m, k: RJ.tok.k, id: G.myId, n: String((me && me.name) || playerName()).replace(/ \(BOT\)$/, '').slice(0, 16),
    mo: modeOf(G.cfg.mode), rk: m && m.r && m.r[G.myId] !== undefined ? String(m.id) : '', t: now, e: now + rjLeftMs(),
    hl: MG.sc.filter(e => e[0] !== G.myId).map(e => e[1]).slice(0, 4), tb: RK_TAB }; // host bulunamazsa sıradaki hedefler: ardıllar (06g) · tb: kaydı tazeleyen sekme
  RJ.rec = r;
  try { localStorage.setItem('spk_rejoin', JSON.stringify(r)); } catch (e) { }
}
function rjClear() {
  RJ.tok = null; RJ.rec = null;
  try { localStorage.removeItem('spk_rejoin'); } catch (e) { }
  if (typeof rjMenu === 'function') rjMenu();
}
/* host'tan anahtar ('rjt') */
function rjGotToken(d) {
  if (!d || !G.cfg) return;
  RJ.tok = { m: String(d.m || '').slice(0, 24), k: String(d.k || '').slice(0, 40) };
  RJ.peer = (NET.conn && NET.conn.peer) || RJ.peer || '';
  rjSave();
}
/* YENİDEN BAĞLANMA HEDEFİ (6b host göçü burayı değiştirir) */
function rjTarget() { const r = RJ.rec || rjLoad(); return r ? { code: r.c, peer: r.h || PEER_PREFIX + String(r.c).toLowerCase() } : null; }
function rjSetTarget(peer, code) {
  const r = RJ.rec || rjLoad(); if (!r) return;
  if (peer) { r.h = String(peer); RJ.peer = r.h; } if (code) r.c = String(code);
  RJ.rec = r; try { localStorage.setItem('spk_rejoin', JSON.stringify(r)); } catch (e) { }
}
function rjHello() { const r = RJ.rec || rjLoad(); return r ? { m: r.m, k: r.k, id: r.id } : null; }
/* 2 sn'de bir: maçtayken kaydı tazele (son görülme + tahmini bitiş), maç bitince sil · host: gecikme ölçümü */
setInterval(() => {
  try {
    if (NET.mode === 'host') rjPingTick();
    mgTick2(); // host göçü: ardıl listesi, lobi yedeği, host'un kendi kaydı (06g)
    if (G.mode === 'client' && G.running && S && !RJ.auto && RJ.tok && NET.mode === 'client' && NET.conn && NET.conn.open) { if (S.phase === 'over') rjClear(); else rjSave(); }
  } catch (e) { console.error(e); }
}, 2000);

/* ---------- BAĞLANTI KOPTU (sayfa yenilenmeden): yeniden dene ---------- */
/* clientLost: denensin mi (6b: host göçünde de buradan karar verilir) */
function rjCanAuto() {
  return !!(G.running && S && G.mode === 'client' && !NET.spec && S.phase !== 'over' && !NET.hostBye && RJ.tok && RJ.rec && G.cfg && RJ.tok.m === G.cfg.mid);
}
function rjAutoStart() {
  const A = RJ.auto || (RJ.auto = { t0: performance.now(), n: 0, nf: 0, net: 0, busy: false, timer: 0 });
  clearTimeout(A.timer); A.busy = false;
  NET.mode = 'off'; netShutdown(true); // eski bağlantı (host'a "ayrıldım" denmez)
  LOCALFIRE.pend = false; MOUSE.down = false;
  if (UI.buyOpen) closeBuy();
  if (typeof rjOvShow === 'function') rjOvShow('auto');
  A.timer = setTimeout(rjAutoTry, 700);
}
function rjAutoTry() {
  const A = RJ.auto; if (!A || A.busy) return;
  if (!G.running) { rjAutoStop(); return; }
  if (performance.now() - A.t0 > RJ_AUTO) { // süre doldu: oda hiç bulunamadıysa host oyunu kapatmıştır (maç bitti), yoksa ana menüden yine dönülebilir
    if (A.nf >= RJ_NF && !A.net) rjHostGone(); else rjAutoEnd('Yeniden bağlanılamadı — ana menüdeki MAÇA GERİ DÖN ile tekrar deneyebilirsin.');
    return;
  }
  const T = rjTarget(), r = RJ.rec || rjLoad(); if (!T || !r) { rjAutoEnd('Host ile bağlantı koptu.'); return; }
  A.busy = true; A.n++; A.ok = false;
  if (typeof rjOvRender === 'function') rjOvRender();
  clientJoin(T.code, r.n || playerName(), () => { if (RJ.auto !== A) return; A.ok = true; A.nf = 0; if (typeof rjOvStatus === 'function') rjOvStatus('Bağlandı — maç yükleniyor…'); },
    (msg, code, x) => {
      if (RJ.auto !== A) return;
      A.busy = false;
      if (code && code.indexOf('deny:') === 0) { rjDenied(code.slice(5), msg, true, x && x.rk); return; }
      if (code === 'nf') { A.nf++; mgNextTarget(); } else A.net++; // oda bulunamadı (host'un sunucu bağlantısı yok → sıradaki hedef: ardıl, 06g) · ağ / zaman aşımı
      A.timer = setTimeout(rjAutoTry, 2500);
    }, st => { if (RJ.auto === A && typeof rjOvStatus === 'function') rjOvStatus(st); }, false, { rj: rjHello(), peer: T.peer, quick: true, mg: A.mg });
}
function rjAutoStop() { const A = RJ.auto; if (A) clearTimeout(A.timer); RJ.auto = null; if (typeof rjOvHide === 'function') rjOvHide(); }
/* vazgeç / süre doldu: kayıt ve dereceli bekleyen maç kalır (ana menüden geri dönülebilir) */
function rjAutoEnd(msg) {
  rjAutoStop();
  RJ.keep = true; RK.cur = null;
  if (NET.mode !== 'off') netShutdown(true);
  uiBackToMenu(msg);
}
/* host oyunu kapatmış (~1 dk boyunca oda hiç bulunamadı, kendi bağlantımız sağlam): maç bitti, dereceli puan değişmez */
function rjHostGone() {
  rjAutoStop();
  if (G.running) rkNetLost(false);
  rjClear();
  if (NET.mode !== 'off') netShutdown(true);
  uiBackToMenu('Host oyundan ayrıldı — maç bitti.');
}
/* host geri dönmeyi reddetti · rk: maç bitmişse host'un sakladığı dereceli sonuç ({ i, v: [sonuç, puan] }) */
function rjDenied(code, msg, inGame, rk) {
  const r = RJ.rec || rjLoad();
  if (r && r.rk) {
    const R = rkData();
    if (R.pend && R.pend.i === r.rk) {
      if (inGame) RK.cur = null;
      const o = code === 'over' && rk && typeof rk === 'object' && rk.i === r.rk ? rkApplyRow(rk.i, rk.v) : null; // sen yokken biten maçın gerçek sonucu
      if (o) uiToast(tl('Dereceli maç sen yokken bitti') + ' · ' + tl(o.res === 'w' ? 'ZAFER' : o.res === 'd' ? 'BERABERE' : 'BOZGUN') + ' (' + rkRP(o.c) + ')');
      else rkPendResolve(code === 'kick' ? 'kick' : 'stale');
    }
  }
  rjClear();
  const why = msg || 'Maça geri dönülemedi.';
  if (inGame) { rjAutoStop(); if (NET.mode !== 'off') netShutdown(true); uiBackToMenu(why); }
  else { RJ.go = null; if (typeof rjOvHide === 'function') rjOvHide(); uiToast(why, true); }
}

/* host sekmeyi kapatırsa / sayfadan çıkarsa istemcilere son bir 'bye' (gidebilirse): yeniden denemezler, dereceli iptal */
window.addEventListener('pagehide', () => { try { if (NET.mode === 'host') for (const id in NET.conns) netSend(NET.conns[id], hostByeMsg(true)); } catch (e) { } }); // + ardıl (06g): yer ayrılır
/* sekme kapanıyor / yenileniyor: kayıt artık bu sekmede oynanmıyor → diğer sekmede (ya da yenilenen sayfada) bant hemen görünür */
window.addEventListener('pagehide', () => { try { const r = rjLoad(); if (r && r.tb === RK_TAB) { r.tb = ''; localStorage.setItem('spk_rejoin', JSON.stringify(r)); } } catch (e) { } });

/* ---------- ANA MENÜDEN: MAÇA GERİ DÖN ---------- */
function rjGo() {
  const r = RJ.rec || rjLoad();
  if (!r || !rjValid(r)) { rjClear(); return; }
  if (RJ.go || G.running) return;
  if (NET.mode !== 'off') netShutdown();
  try { AU.init(); AU.resume(); } catch (e) { }
  const T = rjTarget(), me = RJ.go = { t0: performance.now() };
  RJ.rec = r;
  if (typeof rjOvShow === 'function') rjOvShow('go');
  clientJoin(T.code, r.n || playerName(), () => { if (RJ.go === me && typeof rjOvStatus === 'function') rjOvStatus('Bağlandı — maç yükleniyor…'); },
    (msg, code, x) => {
      if (RJ.go !== me) return;
      if (code && code.indexOf('deny:') === 0) { rjDenied(code.slice(5), msg, false, x && x.rk); return; }
      if (code === 'nf' && (RJ.goN = (RJ.goN | 0) + 1) < 4 && mgNextTarget()) { RJ.go = null; setTimeout(rjGo, 300); return; } // host göçü: sıradaki hedef (ardıl / oda kodu)
      RJ.goN = 0;
      RJ.go = null; if (typeof rjOvHide === 'function') rjOvHide();
      uiToast(code === 'nf' ? 'Oda bulunamadı — host oyunu kapatmış ya da bağlantısı kopmuş olabilir. Biraz sonra tekrar dene.' : msg || 'Maça bağlanılamadı.', true);
      if (typeof rjMenu === 'function') rjMenu();
    }, st => { if (RJ.go === me && typeof rjOvStatus === 'function') rjOvStatus(st); }, false, { rj: rjHello(), peer: T.peer, quick: true });
}
/* bekleme ekranında İPTAL */
function rjGoCancel() { if (!RJ.go) return; RJ.go = null; if (NET.mode !== 'off') netShutdown(true); if (typeof rjOvHide === 'function') rjOvHide(); if (typeof rjMenu === 'function') rjMenu(); }
/* kaydı bilerek bırak: dereceli bekleyen maç yenilgi sayılır */
function rjForget() {
  const r = RJ.rec || rjLoad();
  if (r && r.rk) { const R = rkData(); if (R.pend && R.pend.i === r.rk) rkPendResolve('leave'); }
  rjClear();
}

/* ---------- MAÇ AKIŞI KANCALARI (08_ui) ---------- */
/* uiStartGame (rkStart'tan önce): geri dönüldüyse yer tutucu ekranlar kapanır; başka bir maç başladıysa eski kayıt silinir */
function rjStarted() {
  RJ.goN = 0;
  RJ.back = !!(RJ.auto || RJ.go) && G.mode === 'client';
  if (RJ.auto) { clearTimeout(RJ.auto.timer); RJ.auto = null; }
  RJ.go = null;
  if (typeof rjOvHide === 'function') rjOvHide();
  if (RJ.back) { NET.rjYaw = true; uiToast('Maça geri döndün!'); }
  const r = RJ.rec || rjLoad();
  if (r && (!G.cfg || G.cfg.mid !== r.m)) rjClear(); // başka maça girdin: eski maç bırakıldı
}
/* uiEndGame: bilerek çıkış / maç sonu / atılma → kayıt silinir (vazgeç / süre dolduysa kalır) */
function rjEnd() {
  mgEndHook(); // host: son yedek, kendi kaydı silinir (06g)
  if (RJ.auto) rjAutoStop();
  if (RJ.go) { RJ.go = null; if (typeof rjOvHide === 'function') rjOvHide(); }
  if (!RJ.keep && G.running) { // yalnızca gerçekten oynanan maç kapanırken · göçle host olan istemcinin eski kaydı da (bu maçınki) silinir
    const r = RJ.rec || rjLoad();
    if (G.mode === 'client' || (r && G.cfg && r.m === G.cfg.mid)) rjClear();
  }
  RJ.keep = false; RJ.back = false;
}

Object.assign(EN_EXACT, {
  'Maç bitti — geri dönülecek maç yok.': 'The match is over — there is no match to return to.',
  'Oylamayla maçtan atıldın — bu maça geri dönemezsin.': 'You were kicked from the match by vote — you cannot return to it.',
  'Maçtan ayrılmıştın — bu maça geri dönemezsin.': 'You left the match — you cannot return to it.',
  'Geçersiz yeniden katılma anahtarı.': 'Invalid rejoin key.',
  'Yeniden bağlanılamadı — ana menüdeki MAÇA GERİ DÖN ile tekrar deneyebilirsin.': 'Could not reconnect — you can try again with REJOIN MATCH in the main menu.',
  'Host oyundan ayrıldı — maç bitti.': 'The host left the game — the match is over.', 'Host odadan ayrıldı.': 'The host left the room.',
  'Maça geri dönülemedi.': 'Could not return to the match.', 'Maça bağlanılamadı.': 'Could not connect to the match.',
  'Oda bulunamadı — host oyunu kapatmış ya da bağlantısı kopmuş olabilir. Biraz sonra tekrar dene.': 'Room not found — the host may have closed the game or lost connection. Try again a little later.',
  'Bağlandı — maç yükleniyor…': 'Connected — loading the match…', 'Maça geri döndün!': 'You are back in the match!'
});
Object.assign(EN_FRAG, { 'Dereceli maç sen yokken bitti': 'The ranked match ended while you were away' });
Object.assign(EN_FRAG, {
  ' BAĞLANTISI KOPTU — BOT OYNUYOR': ' LOST CONNECTION — A BOT IS PLAYING', ' GERİ DÖNDÜ': ' IS BACK', ' maça geri döndü': ' is back in the match',
  'Oda henüz bulunamadı, tekrar deneniyor… (': 'Room not found yet, retrying… ('
});
try { _EN_RE = null; _EN_CACHE.clear(); } catch (e) { }
