/* =====================================================================
   03n · TURNUVA (oda içi, tek eleme; host otoriter)
   · Lobide TURNUVA seçilir (cfg.tn): '14' = 1'e 1, 4 katılımcı · '18' = 1'e 1, 8 katılımcı · '24' = 2'ye 2, 4 takım.
     Katılımcılar odaya giriş sırasıyla alınır (fazlası izler), boş yerleri botlar doldurur, eşleşmeler kurayla (insanlar
     ayrı eşleşmelere dağıtılır). 2'ye 2'de lobide aynı takımda olanlar sırayla eş olur.
   · Durum NET.lobby.tn (lobi yayınıyla herkese gider, host göçünde yeni host aynı yerden sürdürür):
       { on, id, k tür, ts takım boyutu, n katılımcı, hn insan sayısı, T [{ p: [{ id, n, u } | { n, b: 1 }] }],
         B [{ r tur, a, b (T sırası | −1), w kazanan | −1, s [skor], how: 'kr' kura | 'wo' hükmen }], cur, ph: 'show' | 'play' | 'done', at, ch }
     B sırası: ilk tur, sonraki tur, …, final (n − 1 maç).
   · Her maç KISA BOMBA kurallarıyla (herkese aynı silah, tek bölge cfg.os), ilk 2 raunt (final: ilk 3) kazanan; ajanlar rastgele,
     ajan seçimi yok. Maçta olmayan herkes (host dahil, tnWatch) izler. Bota karşı bot oynanmaz, kura çekilir; katılımcı
     ayrıldıysa rakibi hükmen kazanır. Maç bitince herkes ağaç ekranına (08u, #scr-tn) döner, sıradaki maç geri sayımla başlar.
   · Taş / XP / istatistik YOK. Şampiyona (en az 2 insanla oynandıysa) unvan 'sampiyon' + kart 'c16' (02l) açılır.
   ===================================================================== */
const TN_KINDS = { 14: { ts: 1, n: 4 }, 18: { ts: 1, n: 8 }, 24: { ts: 2, n: 4 } };
const TN_WAIT0 = 12, TN_WAIT = 10, TN_END = 4.5; // sn: ilk maç öncesi · maçlar arası · maç sonu ekranı
const TN = { timer: 0, ov: 0, got: '', arm: 0 };
function tnKind(v) { return TN_KINDS[v] ? String(v) : ''; }
function tnCur() { const L = NET.lobby; return L && L.tn && L.tn.on ? L.tn : null; }
function tnMatch() { return !!(S && S.cfg && S.cfg.tn); }
/* bu maçtan sonra ağaca dönülecek (turnuva iptal olduysa normal maç sonu ekranı) */
function tnLive() { return tnMatch() && !!tnCur(); }
/* host bu turnuva maçında oynamıyor: izleyici gibi görür (08j specOn) */
function tnWatch() { return NET.mode === 'host' && G.mode === 'host' && tnMatch() && !S.pmap[G.myId]; }
/* maçta oynamayan lobi oyuncusu (host kendisi ya da istemci) */
function tnWatcher(id) { return tnMatch() && NET.lobby && !S.pmap[id] ? NET.lobby.players.find(p => p.id === id) || null : null; }
function tnHere(id) { return !!id && (id === hostId() || !!NET.conns[id]); }
function tnAlive(e) { return e.p.some(h => !h.b && tnHere(h.id)); }
function tnBots(e) { return e.p.every(h => h.b); }
function tnName(t, i) { const e = t && t.T[i]; return e ? e.p.map(h => h.n).join(' & ') : ''; }
function tnMine(t) { return t ? t.T.findIndex(e => e.p.some(h => !h.b && h.id === G.myId)) : -1; }
function tnStage(t, r) { const R = Math.log2(t.n); return ['FİNAL', 'YARI FİNAL', 'ÇEYREK FİNAL'][R - 1 - r] || 'TUR ' + (r + 1); }
/* i. maçın kazananının gideceği yer: [maç sırası, 'a' | 'b'] · final: null */
function tnNextSlot(n, i) { let o = 0, s = n / 2, k = i; while (k >= s) { k -= s; o += s; s /= 2; } return s <= 1 ? null : [o + s + (k >> 1), k & 1 ? 'b' : 'a']; }
/* lobi ayarı: turnuva kuralları sabit (kısa bomba, dereceli / ajan yasaklama yok) · kapatılınca klasik moda döner */
function tnCfgFix(cfg, was) {
  cfg.tn = tnKind(cfg.tn);
  if (!cfg.tn) { delete cfg.tn; if (was) cfg.mode = 'bomb'; return cfg; }
  const K = TN_KINDS[cfg.tn]; cfg.mode = 'kb'; cfg.teamSize = K.ts; cfg.rk = 0; cfg.ban = false; cfg.fill = true;
  return cfg;
}
/* 'rastgele' / 'oylama' seçiliyse en küçük altı haritadan biri (1'e 1'de büyük harita maçı uzatır) */
function tnMap(m) {
  if (m >= 0 && mapOpen(m)) return m;
  return pick(MAPS.map((q, i) => [q.w * q.h, i, q.floors]).filter(q => !q[2] && mapOpen(q[1])).sort((a, b) => a[0] - b[0]).slice(0, 6).map(q => q[1]));
}

/* ---------- HOST: KURA ---------- */
function tnEntrants(hs, K) {
  let teams = [];
  if (K.ts === 1) teams = hs.map(h => [h]);
  else {
    const one = [];
    for (const tm of [0, 1]) { const a = hs.filter(p => p.team === tm); while (a.length > 1) teams.push(a.splice(0, 2)); if (a.length) one.push(a[0]); }
    if (one.length === 2 && teams.length + 2 > K.n) teams.push(one); else for (const s of one) teams.push([s]);
  }
  shuffle(teams);
  const names = shuffle(BOT_NAMES.slice()); let bn = 0;
  const T = teams.map(ps => ({ p: ps.map(h => ({ id: h.id, n: h.name, u: h.uid || '' })) }));
  while (T.length < K.n) T.push({ p: [] });
  for (const e of T) while (e.p.length < K.ts) e.p.push({ n: names[bn++ % names.length], b: 1 });
  return T;
}
function tnBuild(hs, k) {
  const K = TN_KINDS[k], n = K.n, T = tnEntrants(hs, K), B = [];
  const pairs = shuffle([...Array(n / 2).keys()]), slots = pairs.map(i => i * 2).concat(shuffle(pairs.slice()).map(i => i * 2 + 1)), seat = [];
  T.forEach((e, i) => { seat[slots[i]] = i; }); // insanlar listenin başında: önce ayrı eşleşmelere
  for (let r = 0, c = n / 2, f = 0; c >= 1; r++, c /= 2) for (let i = 0; i < c; i++, f++) B.push({ r, a: r ? -1 : seat[i * 2], b: r ? -1 : seat[i * 2 + 1], w: -1, s: null, how: '' });
  return { on: 1, id: rjNewId(8), k: String(k), ts: K.ts, n, hn: hs.length, T, B, cur: -1, ph: 'show', at: 0, ch: -1 };
}
function tnStart() {
  const L = NET.lobby, K = L && TN_KINDS[L.cfg.tn];
  if (NET.mode !== 'host' || !K || L.inGame || NET.sel || G.running) return false;
  if (MG.lobbyWait) mgHoldEnd();
  if (L.pub) { try { PUB.stop(); } catch (e) { } }
  const hs = L.players.filter(p => !p.bot && tnHere(p.id)).slice(0, K.n * K.ts);
  L.tn = tnBuild(hs, L.cfg.tn);
  tnShow(L.tn, TN_WAIT0); tnArm();
  broadcastLobby();
  return true;
}
function tnArm() { TN.ov = 0; clearInterval(TN.timer); TN.timer = setInterval(tnTick, 250); }
function tnWin(t, i, w) {
  t.B[i].w = w;
  const nx = tnNextSlot(t.n, i);
  if (nx) t.B[nx[0]][nx[1]] = w; else t.ch = w;
}
/* oynanmayacak maçları sonuçlandırır (bot–bot: kura · ayrılan: hükmen); oynanacak ilk maçın sırası ya da −1 (bitti) */
function tnResolve(t) {
  for (;;) {
    const i = t.B.findIndex(m => m.w < 0 && m.a >= 0 && m.b >= 0); if (i < 0) return -1;
    const m = t.B[i], A = t.T[m.a], B = t.T[m.b], la = tnAlive(A), lb = tnAlive(B), fa = !la && !tnBots(A), fb = !lb && !tnBots(B);
    if (fa !== fb) { m.how = 'wo'; tnWin(t, i, fa ? m.b : m.a); }
    else if (!la && !lb) { m.how = 'kr'; tnWin(t, i, Math.random() < 0.5 ? m.a : m.b); }
    else return i;
  }
}
function tnShow(t, wait) {
  const i = tnResolve(t);
  t.cur = i; t.ph = i < 0 ? 'done' : 'show'; t.at = i < 0 ? 0 : Date.now() + wait * 1000;
}
/* sıradaki maçı başlat */
function tnPlay() {
  const L = NET.lobby, t = tnCur(); if (NET.mode !== 'host' || !t || t.ph !== 'show' || G.running) return false;
  if (MG.lobbyWait) mgHoldEnd();
  const i = tnResolve(t);
  if (i !== t.cur) { tnShow(t, i < 0 ? 0 : 5); broadcastLobby(); return false; } // ayrılan oldu: eşleşme değişti
  const m = t.B[i], C = L.cfg, roster = []; let bn = 0;
  [m.a, m.b].forEach((e, team) => {
    const used = [];
    for (const h of t.T[e].p) {
      const ag = pick(AGENT_IDS.filter(a => !used.includes(a))), lp = !h.b && tnHere(h.id) ? L.players.find(p => p.id === h.id) : null; used.push(ag);
      if (lp) roster.push({ id: lp.id, name: lp.name, team, agent: ag, bot: false, cos: lp.cos ? cosClean(lp.cos) : undefined, uid: lp.uid || undefined });
      else roster.push({ id: 'b' + (++bn), name: h.n, team, agent: ag, bot: true, cos: cosRandomBot() }); // bot ya da ayrılanın yerine bot
    }
  });
  const cfg = { mode: 'kb', tn: 1, tw: tnNextSlot(t.n, i) ? 2 : 3, teamSize: t.ts, fill: true, diff: C.diff, map: tnMap(C.map), ff: C.ff !== false, ev: C.ev ? 1 : 0, tni: [tnStage(t, m.r), tnName(t, m.a), tnName(t, m.b)] };
  t.ph = 'play'; t.at = 0; TN.ov = 0;
  broadcastLobby(); // göçte yeni host hangi maçta olduğumuzu bilsin
  for (const id in NET.conns) NET.conns[id]._last = performance.now() + 20000;
  launchGame(roster, cfg);
  return true;
}
/* maç bitti: sonucu yaz, herkesi ağaç ekranına döndür */
function tnOver() {
  const t = tnCur(); if (NET.mode !== 'host' || !t || t.ph !== 'play' || !S) return;
  const m = t.B[t.cur]; TN.ov = 0;
  m.s = [S.score[0] | 0, S.score[1] | 0]; m.how = '';
  tnWin(t, t.cur, S.matchWinner === 1 ? m.b : m.a);
  tnShow(t, TN_WAIT);
  hostBackToLobby();
}
function tnTick() {
  const t = tnCur();
  if (NET.mode !== 'host' || !t || t.ph === 'done') { clearInterval(TN.timer); TN.timer = 0; return; }
  if (t.ph === 'show') { if (!G.running && !MG.lobbyWait && t.at && Date.now() >= t.at) tnPlay(); return; }
  if (G.running && S && S.phase === 'over') { const now = performance.now(); if (!TN.ov) TN.ov = now; else if (now - TN.ov > TN_END * 1000) tnOver(); }
}
/* turnuvayı kapat: herkes lobi ekranına */
function tnStop() { const L = NET.lobby; if (NET.mode !== 'host' || !L || !L.tn || G.running) return; L.tn = null; clearInterval(TN.timer); TN.timer = 0; broadcastLobby(); try { PUB.beat(); } catch (e) { } }
/* lobi yayını: kalan süreyle */
function tnView(L) { const t = L.tn; return t && t.on ? Object.assign({}, t, { at: 0, left: t.at ? Math.max(0, (t.at - Date.now()) / 1000) : 0 }) : undefined; }
/* HOST GÖÇÜ (06g mgPromote): yeni host turnuvayı son yayından sürdürür */
function tnTake(v) {
  if (!v || !v.on || !Array.isArray(v.T) || !Array.isArray(v.B)) return null;
  setTimeout(tnArm, 0);
  return Object.assign({}, v, { at: v.ph === 'show' ? Date.now() + TN_WAIT0 * 1000 : 0 });
}
/* göçten sonra: maçta oynamayan (izleyen) lobi oyuncusu kendi kimliğiyle döner */
function tnHello(conn, d) {
  const q = d.mg && typeof d.mg === 'object' ? d.mg : {}, id = String(q.id || '').slice(0, 12);
  if (!id || !G.running || !tnWatcher(id) || NET.conns[id] || id === hostId()) return false;
  const key = MG.keys[id]; if (key ? key !== String(q.k || '') : !MG.hold) return false;
  conn._pid = id; NET.conns[id] = conn; conn._mk = key || '';
  netSend(conn, { t: 'welcome', id, spec: 1 }); netSend(conn, { t: 'hp', c: performance.now() });
  broadcastLobby();
  conn._snPrev = null; conn._evq = []; conn._kf = 0; conn._last = performance.now() + 20000;
  netSend(conn, { t: 'start', roster: NET.roster, cfg: G.cfg, spec: 1, mg: MG.hold ? 2 : 1 });
  setTimeout(() => pakSendAll(conn), 300); setTimeout(vcBroadcastDir, 400);
  return true;
}
/* turnuva sürerken odaya dönen katılımcı (hesapla uid, misafirde ad) yerini geri alır */
function tnJoin(lp) {
  const t = tnCur(); if (!t || t.ph === 'done') return;
  for (const e of t.T) for (const h of e.p) if (!h.b && !tnHere(h.id) && (h.u ? h.u === lp.uid : !lp.uid && h.n === lp.name)) { h.id = lp.id; h.n = lp.name; return; }
}
/* şampiyon bensem: unvan + kart (bir kez; en az 2 insan katıldıysa) */
function tnReward() {
  const t = tnCur(); if (!t || t.ph !== 'done' || TN.got === t.id) return;
  TN.got = t.id;
  if (t.hn < 2 || t.ch < 0 || tnMine(t) !== t.ch) return;
  profUnlock('t', 'sampiyon'); profUnlock('c', 'c16');
}
