/* =====================================================================
   08zb · HİKÂYE 1'İN SONU (sinematik, 3B): CERRAH yenilip geçitten geçilince (03p gvFinish → fnStart)
   · Sahneler FN_SC: 0 boş salonda ilk ajan ışıkları kapatır · 1 uzaydan istasyon kararır, hastaların kapsülleri Dünya'ya gider ·
     2 şafakta paraşütle iniş, herkes evinde · 3 "SON" yazısı + sonuç paneli (#gvOv). Ekran #scr-fin (ATLA düğmesi; ESC / BOŞLUK / kol ✕).
   · Maç kapanmıştır (S yok); 08_ui frame menü arka planı yerine fnFrame'i çizer. Salon 07s'nin, istasyon dışı rsHull meshlerini kullanır.
   ===================================================================== */
const FN = { on: false, i: 0, t: 0, r: null, ppl: null, fl: 1, sn: -1 };
const FN_SAY = [
  [['NOVA İSTASYONU. Kırk yıldır ilk kez sessiz.', 'NOVA STATION. Silent for the first time in forty years.'], ['Arcade kapandı. Kahve makinesi soğudu. Son ışığı ilk ajan söndürdü.', 'The arcade is off. The coffee machine went cold. The first agent turned off the last light.']],
  [['Bütün hastalar taburcu edildi: dört bin yedi yüz on iki kişi.', 'All patients were discharged: four thousand seven hundred and twelve people.'], ['Kapsüller bir bir ayrıldı. Hepsinin rotası aynıydı: Dünya.', 'One by one the capsules left. They all had the same course: Earth.']],
  [['Herkes evine döndü.', 'Everyone came home.'], ['Sen de, {0}. Bu kez kopyan değil. Sen.', 'So did you, {0}. Not a copy this time. You.']]
];
const FN_MIN = [7.5, 9, 10], fnMin = () => (FN.r && FN.r.e > 2 ? EN_FIN[FN.r.e].min : FN.r && FN.r.s2 ? FN2_MIN : FN_MIN)[FN.i] || 1e9;
function fnStart(r) { // r.e: hangi son (03s)
  if (!r.e) r.e = r.sk || (r.gf ? 6 : r.s2 ? 2 : 1); FN.r = r; FN.enK = ''; setTimeout(() => {
    if (!gvOn() || !S.gv.end) return; const me = S.pmap[G.myId], nm = me ? String(me.name).replace(/ \(BOT\)$/, '') : playerName(), mp = NET.mode !== 'off'; if (UI.pauseOpen) togglePause(false, true); uiEndGame(); if (mp) gvLobbyIdle();
    Object.assign(FN, { on: true, mp, i: 0, t: 0, nm, sn: -1, ppl: null, tt: 0, end: false, rt: 0, r });
    uiShow('scr-fin'); $('fnSkip').classList.remove('hidden'); rmBuild(); fnBuild(); fnScene(0); AU.play('win');
  }, 950);
}
/* çok oyunculu: maç bitti, oda açık kalır — herkes sinematiği kendi cihazında izler, sonra odaya döner (06d hostBackToLobby'nin ekransız hâli) */
function gvLobbyIdle() {
  NET.sel = null; NET.selOn = false; NET.full = {}; NET.npl = {}; if (NET.mode === 'client') { netSend(NET.conn, { t: 'cos', cos: SHOP.cos() }); return; } const L = NET.lobby; if (!L) return;
  L.inGame = false; L.autoAt = 0; L.mv = {}; L.players = L.players.filter(p => p.id === hostId() || (NET.conns[p.id] && !NET.conns[p.id]._spec)); L.specs = (L.specs || []).filter(s => NET.conns[s.id]); NET.roster = null;
  for (const id in NET.conns) { const c = NET.conns[id]; c._snPrev = null; c._evq = []; c._last = performance.now() + 5000; } broadcastLobby(); try { PUB.beat(); } catch (e) { }
}
function fnScene(i) { FN.i = i; FN.t = 0; FN.sn = -1; subClear(); if (i === 3) $('fnSkip').classList.add('hidden'); if (FN.r && FN.r.e > 2) { enScene(i); return; } if (FN.r && FN.r.s2) { dwFinScene(i); return; } if (FN_SAY[i]) subSay(FN_SAY[i], '', [FN.nm]); }
function fnSkip() { if (FN.ep) { epSkip(); return; } if (FN.on && FN.i < 3) fnScene(3); else if (FN.on && FN.t > 1.5) FN.t = Math.max(FN.t, FN_END); }
const FN_END = 9.4; // "SON": son akor oturunca (02w sFin, 8.9 sn) sonuç paneli açılır; tuş beklemeden açar
function fnStop() { FN.on = false; FN.ep = null; { const b = $('epBack'); if (b) b.classList.add('hidden'); } subClear(); fn2Stop(); FN.camf = FN.sl = FN.bs = null; FN.man = null; }
/* başka ekran açıldı: sinematik ve sonuç paneli kapanır */
function fnAbort() { fnStop(); if (UI.gvOpen) gvOvHide(); }
function fnKey(e) { if (FN.ep && FN.ep.s === 6) return; if (['Escape', 'Space', 'Enter'].includes(e.code) && !e.repeat && (!FN.end || FN.ep)) { e.preventDefault(); fnSkip(); } }
/* şafak: kasaba (07wc), parkın ortası = (0, 0) · çevresindeki arazinin yüksekliği (190'lık ağ) · dıştaki ağaçlar [x, y, ölçek] */
const FN_OX = -TWN.cx, FN_OY = -TWN.cy;
const FN_SZ = 250;
function fnHill(a, b) { const d = Math.hypot(a, b) * FN_SZ; return d < 5400 ? 0 : (d - 5400) * 0.16 * (0.7 + 0.6 * Math.sin(a * 0.45) * Math.cos(b * 0.37)); }
function fnHgt(x, y) { const u = x / FN_SZ, v = y / FN_SZ, a = Math.floor(u), b = Math.floor(v), p = u - a, q = v - b; return lerp(lerp(fnHill(a, b), fnHill(a + 1, b), p), lerp(fnHill(a, b + 1), fnHill(a + 1, b + 1), p), q); }
const FN_TR = []; for (let i = 0; i < 46; i++) { const a = _rnd(i * 3.3) * TAU, d = 5500 + _rnd(i * 5.9) * 900; FN_TR.push([Math.cos(a) * d, Math.sin(a) * d, 0.8 + _rnd(i) * 0.8]); }
/* kapsüllerin ineceği yerler: evlere, ağaçlara, insanlara, kameranın yoluna ve birbirine değmez ([x, y, paraşütün yattığı yön, ilk yükseklik, hız]);
   kameradan bakınca bir evin arkasına düşenler sahne bitene dek çatının üstünde, gökte kalır (evin içinden geçiyor gibi görünmesin) */
let _fnLn = null;
/* kameranın son yerinden bakınca önündeki evlerin çatısının eğimi (0: önünde ev yok) */
const FN_BL = TW_B.map(b => [(b.x0 + b.x1) / 2 + FN_OX, (b.y0 + b.y1) / 2 + FN_OY, Math.hypot(b.W, b.D) / 2, b.k === 'ev' ? 285 : b.h2 + 44]).filter(q => Math.hypot(q[0], q[1]) < 3600).concat([[(TW_MALL.x0 + TW_MALL.x1) / 2 + FN_OX, (TW_MALL.y0 + TW_MALL.y1) / 2 + FN_OY, 500, TW_MALL.h + 80], [TW_STAD.x + FN_OX, TW_STAD.y + FN_OY, TW_STAD.rx, 570]]); // [x, y, yarıçap, yükseklik]
function fnRoof(x, y) { const cx = 130, cy = 560, d = Math.hypot(x - cx, y - cy), a = Math.atan2(y - cy, x - cx); let r = 0; for (const h of FN_BL) { const e = Math.hypot(h[0] - cx, h[1] - cy); if (e < d + h[2] + 60 && Math.abs(angDiff(a, Math.atan2(h[1] - cy, h[0] - cx))) < Math.asin(Math.min(1, h[2] / e)) + Math.atan(170 / d)) r = Math.max(r, (h[3] - 118) / Math.max(120, e - h[2])); } return r; }
function fnLand() {
  if (_fnLn) return _fnLn; const L = [], seg = (x, y) => { const ax = 270, ay = 1150, bx = 110, by = 480, q = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2), 0, 1); return Math.hypot(x - lerp(ax, bx, q), y - lerp(ay, by, q)); };
  const ok = (x, y, r) => Math.hypot(x / 1.25, y + 40) > 470 + r && seg(x, y) > 330 + r && !FN_BL.some(h => Math.hypot(x - h[0], y - h[1]) < h[2] + 10 + r) && !TW_TR.some(q => Math.hypot(x - q[0] - FN_OX, y - q[1] - FN_OY) < 66 * q[2] + r * 0.6) && !twHit(x - FN_OX, y - FN_OY, Math.min(r, 60)) && !FN_TR.some(t => Math.hypot(x - t[0], y - t[1]) < 66 * t[2] + r) && !(Math.abs(x + 40) < 120 + r && Math.abs(y) < 800); let n = 0;
  for (let i = 0; i < 30000 && L.length < 16; i++) { const a = -Math.PI / 2 + (_rnd(i * 2.9 + 0.4) - 0.5) * (i < 8000 ? 2.4 : 5.4), d = 560 + _rnd(i * 6.1 + 2) * 1500, x = Math.cos(a) * d, y = Math.sin(a) * d, w = _rnd(i * 4.4) * TAU, cx = x + Math.cos(w) * 150, cy = y + Math.sin(w) * 150, D = Math.hypot(x - 130, y - 560), k = fnRoof(x, y);
    if ((k ? n > 11 : i > 900 && i < 1800) || !ok(x, y, 60) || !ok(cx, cy, 176) || L.some(q => Math.hypot(q[0] - x, q[1] - y) < 430)) continue; if (!k) { L.push([x, y, w, 360 + _rnd(i * 4.7) * 1150, 62]); continue; }
    const A = Math.atan2(y - 560, x - 130); if (L.some(q => q[5] !== undefined && Math.abs(angDiff(q[5], A)) < 0.1)) continue;
    n++; const he = 150 + (k + 0.02) * D, hs = 118 + (0.22 + 0.13 * _rnd(i * 4.7)) * D, v = Math.max(9, (hs - he) / 20); L.push([x, y, w, he + v * FN_T, v, A]); }
  return _fnLn = L;
}
const FN_T = 25; // iniş sahnesi + SON yazısı (sn)
/* ev: g gövde, E ışıklı pencereler; a ön yüzün baktığı yön */
function fnHouse(g, E, x, y, a, c, r) {
  const wh = [0.95, 0.97, 0.985]; const m0 = _MT; const ca = Math.cos(-a), sa = Math.sin(-a), P = (u, v) => [x + ca * u + sa * v, y - sa * u + ca * v], bx = (u, h, v, su, sh, sv, col, G) => { const q = P(u, v); gAppend(G || g, 'box', q[0], h, q[1], a, su, sh, sv, col); }; _MT = Math.round(x + y) % 2 ? TM.siva : TM.lambri; bx(0, 62, 0, 190, 124, 240, c); _MT = TM.tas; bx(0, 6, 0, 198, 12, 248, [0.5, 0.48, 0.45]); _MT = m0;
    _MT = 0; rfGable(g, (u, w) => P(w - 95, u - 120), 240, 190, 123, { r: 92, c: r, w: c, mt: TM.siva, ch: [180, 56] }); bx(96, 46, 0, 4, 92, 46, [0.45, 0.28, 0.18]); bx(98.5, 46, 14, 2, 6, 6, [0.95, 0.8, 0.3]); for (const v of [-74, 74]) { bx(96, 70, v, 4, 52, 46, wh); bx(98, 70, v, 2, 44, 38, [1, 0.86, 0.5], E); bx(99, 70, v, 2, 44, 3, wh); bx(99, 42, v, 14, 10, 52, [0.5, 0.32, 0.2]); for (let k = 0; k < 4; k++) bx(100, 50, v - 18 + k * 12, 8, 9, 8, [[1, 0.4, 0.5], [1, 0.8, 0.3], [0.9, 0.5, 1]][k % 3]); } 
}
function fnBuild() {
  if (GLX.meshes.fnGnd) return; const wh = [0.95, 0.97, 0.985], org = [0.96, 0.5, 0.18], dk = [0.2, 0.25, 0.31], R = _rnd;
  // gökyüzü kubbesi: şafak
  let g = GB(); const st = [[-0.12, [0.98, 0.72, 0.42]], [0.02, [1, 0.74, 0.46]], [0.12, [1, 0.66, 0.5]], [0.28, [0.82, 0.62, 0.68]], [0.5, [0.5, 0.58, 0.8]], [0.8, [0.26, 0.42, 0.72]], [1, [0.2, 0.34, 0.64]]];
  for (let i = 0; i + 1 < st.length; i++) for (let j = 0; j < 40; j++) { const P = (q, k) => { const y = st[q][0], r = Math.sqrt(Math.max(0, 1 - y * y)), a = k / 40 * TAU; return [Math.cos(a) * r, y, Math.sin(a) * r]; }; gquad(g, P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), [0, 1, 0], st[i][1], st[i + 1][1]); } mkMesh('fnSky', g);
  // çayır, tepeler, yol, evler, ağaçlar, çitler
  g = GB(); let E = GB(); const N = 26, SZ = FN_SZ; for (let i = -N; i < N; i++) for (let j = -N; j < N; j++) { const k = 0.8 + 0.3 * R(i * 7.1 + j * 3.7), hgt = fnHill; gquad(g, [i * SZ, hgt(i, j) - 1.4, j * SZ], [(i + 1) * SZ, hgt(i + 1, j) - 1.4, j * SZ], [(i + 1) * SZ, hgt(i + 1, j + 1) - 1.4, (j + 1) * SZ], [i * SZ, hgt(i, j + 1) - 1.4, (j + 1) * SZ], [0, 1, 0], [0.36 * k, 0.6 * k, 0.24 * k]); }
  for (let i = 0; i < 9; i++) gAppend(g, 'sphLo', Math.cos(i * 0.72) * (7000 + R(i) * 700), -160, Math.sin(i * 0.72) * (7000 + R(i) * 700), i, 3800, 900 + R(i * 3) * 700, 1500, [0.2, 0.36 + 0.06 * (i % 3), 0.3]);
  FN_TR.forEach(([x, y, s], i) => { const h = fnHgt(x, y) - 6; gAppend(g, 'cylLo', x, h + 30 * s, y, 0, 16 * s, 60 * s, 16 * s, [0.42, 0.3, 0.2]); if (i % 3) for (let k = 0; k < 3; k++) gAppend(g, 'cone', x, h + (80 + k * 42) * s, y, i, (120 - k * 28) * s, 76 * s, (120 - k * 28) * s, [0.16 + 0.02 * k, 0.42 + 0.05 * k, 0.24]); else for (let k = 0; k < 4; k++) gAppend(g, 'sphLo', x + Math.cos(k * 2) * 26 * s, h + (96 + (k % 2) * 26) * s, y + Math.sin(k * 2) * 26 * s, k, 80 * s, 72 * s, 80 * s, [0.5 + 0.08 * (k % 2), 0.6, 0.2]); });
  mkMesh('fnGnd', g);
  // kaçış kapsülü + paraşüt
  g = GB(); rwLathe(g, 0, 0, [[0, 34], [10, 44], [56, 34], [86, 18], [94, 12]], 18, wh); rwLathe(g, 0, 0, [[16, 43.4], [26, 41]], 18, [0.3, 0.75, 0.68]); gAppend(g, 'cyl', 0, 2, 0, 0, 70, 6, 70, dk); gAppend(g, 'box', 36, 40, 0, 0, 8, 46, 26, [0.2, 0.3, 0.4]); gAppend(g, 'cyl', 0, 96, 0, 0, 20, 8, 20, org); mkMesh('fnCap', g);
  g = GB(); for (let i = 0; i < 6; i++) for (let j = 0; j < 20; j++) { const V = (a, b) => { const th = a / 6 * Math.PI * 0.46, ph = b / 20 * TAU; return [Math.sin(th) * Math.cos(ph) * 150, 250 + Math.cos(th) * 92, Math.sin(th) * Math.sin(ph) * 150]; }, c = j % 4 < 2 ? org : wh; gquad(g, V(i, j), V(i, j + 1), V(i + 1, j + 1), V(i + 1, j), v3n([Math.cos((j + 0.5) / 20 * TAU), 1, Math.sin((j + 0.5) / 20 * TAU)]), c); }
  for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; for (let i = 0; i < 6; i++) { const q = (i + 0.5) / 6; gAppend(g, 'box', Math.cos(a) * lerp(10, 148, q), lerp(96, 264, q), Math.sin(a) * lerp(10, 148, q), -a, 24, 1.4, 1.4, [0.85, 0.85, 0.85], 0.88); } } mkMesh('fnChute', g);
}
/* Dünya'daki insanlar: ikişer ikişer buluşanlar, el sallayanlar; 0 = sen, 1–2 = ailen */
function fnPeople() {
  if (FN.ppl) return; const L = [], mk = (x, y, a, e, me) => { const p = rmMk('fn' + L.length, '', me ? SHOP.cos() : cosRandomBot()); if (me) p.agent = ST.agent || p.agent; p.x = x; p.y = y; p.ang = a; p.e = e; L.push(p); return p; };
  mk(-40, 330, -Math.PI / 2, -1, 1); mk(-70, 60, Math.PI / 2, 2); mk(0, 50, Math.PI / 2, 0); for (let i = 0; i < 7; i++) { const a = 0.5 + i * 0.82, d = 300 + _rnd(i * 4) * 170, x = Math.cos(a) * d * 1.25, y = Math.sin(a) * d - 60; if ((Math.abs(x) < 150 && y > 0) || twHit(x - 24 - FN_OX, y - FN_OY, 14) || twHit(x + 24 - FN_OX, y - FN_OY, 14)) continue; mk(x - 24, y, 0, [2, 5, 1, 0][i % 4]); mk(x + 24, y, Math.PI, [2, 4, 0, 1][i % 4]); } (FN.r && FN.r.who || []).slice(0, 9).forEach((q, i) => { const s = i % 2 ? 1 : -1, p = mk(-40 + s * (70 + 46 * (i >> 1)), 170 + 34 * (i >> 1), -Math.PI / 2, [2, 4, 5, 1][i % 4]), c = cosClean(q.cos); p.agent = q.agent || p.agent; p.csk = c.cs; p.wsk = c.ws; p.mate = q.name; }); if (FN.r && FN.r.e === 6) { const p = mk(8, 330, -Math.PI / 2, 2, 1); p.tw = 1; } if (FN.r && FN.r.e === 6) for (let i = 0; i < 6; i++) mk(150 + (i % 3) * 52, 170 + Math.floor(i / 3) * 56, -2.4, [1, 2, 4, 5, 2, 1][i], i < 3); FN.ppl = L; // birlikte bitirdiğin arkadaşların
}
function fnFrame(dt) { if (!HWM.ok && !document.hidden) hwmStep(3);
  if (FN.ep) { epFrame(dt); return; } // 10 YIL SONRA (08ze)
  FN.t += dt; RMV.t += dt; const sub = subTick(dt); if (FN.i < 3 && FN.t > fnMin() && !sub) fnScene(FN.i + 1);
  if (FN.r && FN.r.e > 2) { enFrame(FN.t, dt, W / H); fnHud(dt); return; } // 3–6 (08zd)
  if (FN.r && FN.r.s2) { fn2Frame(FN.t, dt, W / H); fnHud(dt); return; } // HİKÂYE 2 (08zc)
  const t = FN.t, asp = W / H, nt = TOD.night, ad = GLX.ad, lc = GLX.lc; TOD.night = false; GLX.hl[3] = 0; GLX.fog[0] = 1e5; GLX.fog[1] = 2e5;
  try { if (FN.i === 0) fnHall(t, dt, asp); else if (FN.i === 1) fnSpace(t, asp); else fnEarth(FN.i === 3 ? 60 + t : t, asp); } finally { TOD.night = nt; GLX.ad = ad; GLX.lc = lc; }
  fnHud(dt);
}
/* 0: boş salon; ışıklar sırayla söner, ilk ajan salonun ortasında */
function fnHall(t, dt, asp, o) {
  const k = o ? o.k(t) : t < 2.6 ? 0 : t < 4 ? 0.45 : t < 5.4 ? 0.8 : 1; if (k !== FN.sn) { if (FN.sn >= 0) stSnd('off'); FN.sn = k; } RMV.dk = (RMV.dk < 0 ? 0 : RMV.dk) + (k - RMV.dk) * Math.min(1, dt * 9); rmSigns(); rmArcScreens();
  if (!FN.man) { FN.man = rmMk('fnm', '', SHOP.cos()); } const m = FN.man; m.agent = ST.agent || m.agent; m.x = 340; m.y = 400; m.ang = Math.PI * 0.36; const sv = [RM.me, RM.P, RMV.third]; RM.me = m; RM.P = o ? o.P : {}; RMV.third = true; if (o && o.e === 4) { m.x = -900; m.y = -900; }
  const cam = [452 + t * 9, 88 + t * 3.5, 622 + t * 7]; GLX.fogCol[0] = GLX.fogCol[1] = GLX.fogCol[2] = 0.01; glBeginFrame([0.008, 0.012, 0.028]); glSetCamera(cam[0], cam[1], cam[2], Math.atan2(400 - cam[2], 352 - cam[0]), -0.07, 0.9, asp);
  try { rmDrawSpace(cam); glFlush(); GLX.oq.length = 0; GLX.tq.length = 0; GLX.pn = 0; rmDrawInside(cam, dt); if (!(o && o.e === 4)) drawHood(m.x, m.y, m.ang, t, 5, true, 0); if (o && o.draw) o.draw(t); glFlush(); } finally { RM.me = sv[0]; RM.P = sv[1]; RMV.third = sv[2]; RMV.dk = k ? RMV.dk : 0; }
}
/* kapsülün yolu: güvertedeki kapısından (RM_BAY) düz dışarı çıkar, istasyonun çevresinden dolaşır, Dünya'ya gider (kübik Bezier) */
const FN_ER = [-5200, -2600, -8800, 7600]; // Dünya [x, h, y, çap]
function fnCapPath(i, last) {
  const [ex, ey, ez, er] = FN_ER, b = RM_BAY[i % RM_BAY.length], R = k => _rnd(i * 5 + k), s1 = [ex + (R(0) - 0.5) * 3600, ey + er * 0.36, ez + er * 0.36], P0 = [b.x, b.h, b.y + b.s * 34];
  if (last) return [P0, [b.x + 260, b.h + 130, b.y + 1250], [-3900, 420, 2300], [ex + 400, ey + er * 0.4, ez + er * 0.4]];
  return b.s < 0 ? [P0, [b.x - 60 + R(1) * 120, b.h + 20, b.y - 1300], [-2400 - R(2) * 900, -600 - R(3) * 700, -4600], s1] : [P0, [b.x - 120 + R(1) * 160, b.h - 30 - b.t * 20, b.y + 900 + R(2) * 500], [-4600 - R(2) * 900, -260 - R(3) * 420, 1500 + R(1) * 500], s1];
}
function fnBez(P, q) { const u = 1 - q, a = u * u * u, b = 3 * u * u * q, c = 3 * u * q * q, d = q * q * q; return [0, 1, 2].map(k => a * P[0][k] + b * P[1][k] + c * P[2][k] + d * P[3][k]); }
/* 1: uzay; pencereler söner, kapsüller Dünya'ya */
function fnSpace(t, asp, o) { // o.rev: kapsüller döner, ışıklar yanar (son 4) · o.last: herkesten sonra kalkan kapsül
  const rev = o && o.rev, LT = 3.2; // son kapsülün kalkışı
  const O = COL.white, X = RMV.tex, a = 1.42 + t * 0.02, d = 2950 - t * 46, cx = -420, cz = 60, cam = o && o.cam || [cx + Math.cos(a) * d, 620 - t * 22, cz + Math.sin(a) * d], [ex, ey, ez, er] = FN_ER; GLX.fogCol[0] = 0.01; GLX.fogCol[1] = 0.015; GLX.fogCol[2] = 0.03;
  glBeginFrame([0.006, 0.01, 0.022]); glSetCamera(cam[0], cam[1], cam[2], cam.length > 3 ? cam[3] : Math.atan2(cz - cam[2], cx - cam[0]) - 0.04, cam.length > 3 ? cam[4] : -0.2, 0.85, asp); GLX.ad = [0.14, 1.25, 0]; GLX.lc = [1, 0.96, 0.88]; { const l = [0.62, 0.5, 0.6], n = Math.hypot(...l); for (let i = 0; i < 3; i++) GLX.light[i] = l[i] / n; }
  const bill = (x, y, z, s, col) => { const h = Math.hypot(cam[0] - x, cam[2] - z); Q('rmQ', x, y, z, Math.atan2(cam[2] - z, cam[0] - x), Math.atan2(cam[1] - y, h), s, s, s, col, { tex: X.glow, add: true, lit: 0, sky: true }); };
  QR('rsStars', cam[0], cam[1], cam[2], RM_I3, 14000, 14000, 14000, O, { lit: 0, sky: true }); bill(ex, ey, ez, er * 2.06, [0.25, 0.55, 1, 0.42]); QR('rsPlanet', ex, ey, ez, rotMat(1 + t * 0.01, 0.3, 0, new Array(9)), er, er, er, [1.15, 1.15, 1.15, 1], { tex: X.planet });
  QR('rsHull', 0, 0, 0, RM_I3, 1, 1, 1, O); const k = o && o.solo ? 1 : rev ? clamp((t - 3) / 3, 0, 1) : clamp(1 - (t - (o && o.last ? 4.6 : 2.4)) / 3.2, 0, 1), fl = k > 0 && k < 1 && Math.sin(t * 37) > 0.3 ? 0.35 : 1; if (k > 0) QR('rsHullE', 0, 0, 0, RM_I3, 1, 1, 1, [k * fl, k * fl * (rev ? 0.3 : 1), k * fl * (rev ? 0.25 : 1), 1], { lit: 0 });
  // q: yolun neresinde (0 kapı … 1 Dünya); s ölçek
  const cap = (P, q, s, glow, back) => { const p = fnBez(P, q), n = fnBez(P, Math.min(1, q + 0.01)), m = q > 0.985 ? fnBez(P, q - 0.01) : null, v = m ? [p[0] - m[0], p[1] - m[1], p[2] - m[2]] : [n[0] - p[0], n[1] - p[1], n[2] - p[2]], f = back ? -1 : 1, l = Math.hypot(...v) || 1, w = v.map(c => c / l * f), yw = Math.atan2(w[2], w[0]), pt = Math.asin(clamp(w[1], -1, 1)), e = clamp(q * 60, 0, 1);
    QR('fnCap', p[0] - w[0] * 45 * s, p[1] - w[1] * 45 * s, p[2] - w[2] * 45 * s, rotMat(yw, pt - Math.PI / 2, 0, new Array(9)), s, s, s, O); bill(p[0] - w[0] * 78 * s, p[1] - w[1] * 78 * s, p[2] - w[2] * 78 * s, 165 * s * (0.35 + 0.65 * e), glow); return p; };
  if (o && o.solo) o.solo(cap, bill); else for (let i = 0; i < 42; i++) { const u = t - 0.5 - ((i * 17) % 42) * 0.2, P = fnCapPath(i); let q; if (rev) { const qm = 0.3 + 0.34 * _rnd(i * 9), z = t < 3 ? qm + t * 0.012 : qm + 0.036 - (t - 3) * (0.085 + 0.045 * _rnd(i)); if (z <= 0.004) continue; q = z; } else { if (u < 0) continue; const v = u * 0.06 + u * u * 0.013; q = v * v; if (q >= 1) continue; }
    cap(P, q, 0.85, rev && t > 3 ? [1, 0.25, 0.2, 0.75] : [0.35, 0.75, 1, 0.75], rev && t > 3); }
  if (o && o.last) { const u = t - LT, v = u * 0.07 + u * u * 0.006, q = v * v; if (u > 0 && q < 1) { const p = cap(fnCapPath(13, 1), q, lerp(0.85, o.last > 1 ? 1.9 : 1.5, clamp(u / 2.2, 0, 1)), [1, 0.8, 0.45, 0.85]); bill(p[0], p[1], p[2], 130, [1, 0.9, 0.6, 0.3]); } }
  glFlush();
}
/* 2–3: Dünya, şafak */
function fnEarth(t, asp, o) { // o.tw: ilk ajan yanında (son 3, 6) · o.all: herkes (son 6)
  fnPeople(); const O = COL.white, X = RMV.tex, late = t >= 60, u = late ? t - 60 : t, k = late ? 1 : easeIO(clamp(u / 6.5, 0, 1)), cam = [lerp(260, 130, k) + (late ? u * 4 : 0), lerp(760, 118, k) + (late ? Math.min(60, u * 5) : 0), lerp(1150, 560, k) + (late ? u * 5 : 0)], lk = [lerp(-200, -50, k), lerp(520, late ? 120 + Math.min(120, u * 12) : 74, k), lerp(-500, 60, k)];
  GLX.fog[0] = 1500; GLX.fog[1] = 6500; GLX.fogCol[0] = 1; GLX.fogCol[1] = 0.76; GLX.fogCol[2] = 0.54; glBeginFrame([1, 0.74, 0.46]); glSetCamera(cam[0], cam[1], cam[2], Math.atan2(lk[2] - cam[2], lk[0] - cam[0]), Math.atan2(lk[1] - cam[1], Math.hypot(lk[0] - cam[0], lk[2] - cam[2])), 0.95, asp);
  GLX.ad = [0.62, 0.62, 0]; GLX.lc = [1, 0.9, 0.76]; { const l = [-0.45, 0.42, -0.5], n = Math.hypot(...l); for (let i = 0; i < 3; i++) GLX.light[i] = l[i] / n; }
  QR('fnSky', cam[0], 0, cam[2], RM_I3, 9000, 9000, 9000, O, { lit: 0, sky: true }); const bill = (x, y, z, s, col) => { const h = Math.hypot(cam[0] - x, cam[2] - z); Q('rmQ', x, y, z, Math.atan2(cam[2] - z, cam[0] - x), Math.atan2(cam[1] - y, h), s, s, s, col, { tex: X.glow, add: true, lit: 0, sky: true }); }; bill(-4200, 900 + u * 6, -6800, 5200, [1, 0.72, 0.4, 0.75]); bill(-4200, 900 + u * 6, -6800, 1250, [1, 0.97, 0.85, 1]);
  QR('fnGnd', 0, 0, 0, RM_I3, 1, 1, 1, O); twBuild(true); twWarm(4); twStatic(FN_OX, FN_OY, 0.35, u); { const T0 = twClock(), t = RMV.t; for (const q of TW_N) { if (!q.sg || q.z) continue; const w = twAt(q, T0); twWiggle(q, w, T0); const x = w.x + FN_OX, y = w.y + FN_OY; if (Math.hypot(x / 1.2, y) < 150 || Math.hypot(x + 40, y - 380) < 120 || !twView(x, y, 60) || Math.hypot(x - cam[0], y - cam[2]) > 1900) continue; q.x = w.x; q.y = w.y; q.ang = w.a; q.act = w.act; q.spd = w.spd; q.k = w.k; q.hy = 0; q.ph = T0 * w.spd * 0.105 + q.i; if (w.act !== 'walk' && Math.hypot(x, y) < 640 && T0 % 7 < 4) q.wv = t + 0.2; twMan(q, t, FN_OX, FN_OY); } } // kasabalılar işinde gücünde; parktakiler el sallar
  // inen kapsüller; biri indi: seninki
  const T = late ? u + 13 : u; QR('fnCap', -40, 0, 420, rotMat(-Math.PI / 2, 0, 0, new Array(9)), 1, 1, 1, O); fnLand().forEach(([x, z, w, h0, v], i) => { const g0 = fnHgt(x, z), h = Math.max(g0, h0 - T * v), air = h > g0, sw = air ? Math.sin(T * 0.9 + i) * 0.09 : 0, R = rotMat(i, 0, sw, new Array(9)); QR('fnCap', x, h, z, R, 1, 1, 1, O); if (air) QR('fnChute', x, h, z, R, 1, 1, 1, O); else { const cx = x + Math.cos(w) * 150, cz = z + Math.sin(w) * 150, k = clamp((h0 - T * v - g0) / -70, 0, 1), y = lerp(0, -300, k); QR('fnChute', lerp(x, cx, k), Math.max(g0 + y, fnHgt(cx, cz) - 318), lerp(z, cz, k), RM_I3, lerp(1, 1.1, k), 1, lerp(1, 1.1, k), [0.95, 0.95, 0.95, 1]); } });
  // insanlar: sen kapsülden çıkıp ailene koşarsın
  FN.ppl.forEach((p, i) => { if (p.tw) { const m = FN.ppl[0]; p.x = m.x + 46; p.y = m.y + 10; p.ang = m.ang; p.spd = m.spd; p._emo = m._emo && T > 9 ? { e: 2, t: m._emo.t } : null; } else if (i === 0) { const g = clamp((T - 4.2) / 3.6, 0, 1); p.y = lerp(350, 108, g); p.ang = -Math.PI / 2; p.spd = g > 0 && g < 1 ? 190 : 0; if (g >= 1) p._emo = { e: 2, t: EMOTE_TIME - (T % 2.6) }; } else if (i < 3) { const g = clamp((T - 6.2) / 1.2, 0, 1); p.y = lerp(i === 1 ? 10 : -14, i === 1 ? 62 : 52, g); p.spd = g > 0 && g < 1 ? 120 : 0; p._emo = { e: g >= 1 ? 2 : 0, t: EMOTE_TIME - ((T + i) % 2.4) }; } else p._emo = { e: p.e, t: EMOTE_TIME - ((T + i * 0.37) % 2.6) }; if ((i === 0 || p.tw) && T < 3.6) return; drawCharacter(p, 'ally', 1, false, T + i); if (p.tw) drawHood(p.x, p.y, p.ang, T, 1.2, true, 0); Q('disc', p.x, 1.4, p.y, 0, 0, 40, 1, 40, [0, 0, 0, 0.25], { lit: 0 }); });
  if (o && (o.all || o.pt)) enEarthAll(T, late, u, o.all);
  for (let i = 0; i < 12; i++) { const x = ((i * 310 + T * (34 + i)) % 3600) - 1800, y = 560 + _rnd(i) * 260, w = Math.sin(T * 8 + i) * 0.6; for (const s of [-1, 1]) QR('box', x, y + Math.abs(w) * 6, -900 - _rnd(i * 3) * 900 + s * 9, rotMat(0, 0, s * w, new Array(9)), 7, 1.4, 19, [0.2, 0.18, 0.22, 1]); } // kuşlar
  TX.sc = 1; TX.n = 0; txSky([1, 0.8, 0.58], [0.42, 0.52, 0.78], [0.42, 0.4, 0.3]); // ULTRA dokuları (07ze)
  glFlush();
}
/* birlikte bitirdiğin arkadaşların adları */
function fnMates() { FN.tags = []; if ((FN.i < 2 && !(FN.r && FN.r.s2 && FN.i === 1)) || !FN.ppl) return; for (const p of FN.ppl) if (p.mate) { const q = rmW2S(p.x, 96, p.y); if (q) FN.tags.push([q[0], q[1], p.mate]); } }
function fnHud(dt) {
  fnMates();
  if (ctx.reset) ctx.reset(); ctx.setTransform(HUD_DPR, 0, 0, HUD_DPR, 0, 0); ctx.clearRect(0, 0, W, H); const t = FN.t, bh = Math.round(H * 0.1), mn = fnMin(), s2 = FN.r && FN.r.s2, EN = ENDS[(FN.r && FN.r.e) || 1]; let f = FN.i < 3 ? Math.max(0, 1 - t / 1.1) : 0, c = FN.i === 0 ? '225,218,255' : '0,0,0'; if (FN.i < 3 && t > mn - 0.5 && !SUB.q.length && SUB.cur && SUB.t > subDur(SUB.cur) - 0.8) { f = Math.max(f, clamp(1 - (subDur(SUB.cur) - SUB.t) / 0.8, 0, 1)); c = '0,0,0'; }
  ctx.fillStyle = '#000'; if (FN.i < 3) { ctx.fillRect(0, 0, W, bh); ctx.fillRect(0, H - bh, W, bh); subDraw(W / 2, H - bh - 14, Math.min(W - 40, 760)); }
  for (const q of FN.tags) { ctx.font = 'bold 13px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(40,20,10,0.6)'; ctx.fillText(q[2], q[0] + 1, q[1] + 1); ctx.fillStyle = '#fff'; ctx.fillText(q[2], q[0], q[1]); }
  if (FN.i === 3) {
    const k = clamp(t / 1.4, 0, 1) * (FN.end ? 0 : 1), z = Math.min(W * 0.11, H * 0.2); ctx.globalAlpha = k; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.shadowColor = 'rgba(60,20,10,0.55)'; ctx.shadowBlur = 24; ctx.fillStyle = '#fff'; ctx.font = 'bold ' + Math.round(z) + 'px ' + FONT; const y0 = H * (EN === ENDS[6] ? 0.3 : 0.44); ctx.fillText(L2('SON', 'THE END'), W / 2, y0); ctx.font = 'bold ' + Math.round(z * 0.24) + 'px ' + FONT; ctx.fillText('NOVA · ' + (EN.s < 6 ? L2('HİKÂYE {0}', 'STORY {0}', [EN.s]) + ': ' : '') + stL(EN.n), W / 2, y0 - z * 0.8); ctx.font = 'normal ' + Math.round(z * 0.19) + 'px ' + FONT; ctx.fillText(stL(EN.c), W / 2, y0 + z * 0.78); enCredits(t, y0 + z * 0.9, z); ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    if (t > FN_END && !FN.end) { FN.end = true; if (FN.r.rep) { if (FN.r.e === 6) { epStart(endOpen); return; } fnStop(); endOpen(); return; } gvEndUi(FN.r); }
  }
  if (f > 0) { ctx.fillStyle = 'rgba(' + c + ',' + f.toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); }
}
