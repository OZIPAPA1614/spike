/* =====================================================================
   07w · YAŞAM KANADI + KARANLIK ODA + GÖREV (çizim): istasyonun koridoru, kafeterya, yatakhane, spor salonu (RMW, 03o), GİZEMLİ KAPI,
        ardındaki karanlık oda (kopya tüpleri yalnızca ST.lit kadar görünür) ve siyah kapşonlu adam (drawHood).
        rwBuild: meshler bir kez (07s rmBuild sonunda) · rwDraw: kanat (salondan da kapıdan görünür) · rwDark: yalnızca karanlık oda.
        Görev haritasındaki cisimler: gvDrawWorld (jeneratör, hafıza çekirdekleri, kopya makinesi, geçit, adam).
   ===================================================================== */
const RW = { sgL: '', sg: [], bots: null, pk: '' };
const RW_SIGNS = [
  { x: 230, y: 164, z: 2.6, a: Math.PI / 2, w: 150, h: 25, n: 'YAŞAM KANADI', c: '#25b39a' }, { x: 230, y: 159.5, z: -18.6, a: -Math.PI / 2, w: 130, h: 16, n: 'ANA SALON', c: '#2f9fe0' },
  { x: 270, y: 159.5, z: -213.4, a: Math.PI / 2, w: 130, h: 16, n: 'KAFETERYA', c: '#e7a92c' }, { x: 680, y: 159.5, z: -213.4, a: Math.PI / 2, w: 130, h: 16, n: 'YATAKHANE', c: '#2f9fe0' }, { x: 1060, y: 159.5, z: -213.4, a: Math.PI / 2, w: 130, h: 16, n: 'SPOR SALONU', c: '#46b35e' },
  { x: 62.6, y: 142, z: -470, a: 0, w: 120, h: 60, menu: 1, c: '#e7a92c' }
];
/* tabana göre yarıçap profilinden dönel yüzey: prof [[h, r], …]; fold: kumaş kıvrımı */
function rwLathe(g, x, y, prof, seg, col, fold, a0, a1, sx, sz) {
  a0 = a0 || 0; a1 = a1 === undefined ? TAU : a1; sx = sx || 1; sz = sz || 1; const P = (i, j) => { const a = a0 + (a1 - a0) * j / seg, q = prof[i], r = q[1] * (1 + (fold || 0) * Math.cos(a * 7) * (1 - i / prof.length)); return [x + Math.cos(a) * r * sx + (q[2] || 0), q[0], y + Math.sin(a) * r * sz]; };
  for (let i = 0; i + 1 < prof.length; i++) for (let j = 0; j < seg; j++) { const A = P(i, j), B = P(i, j + 1), C = P(i + 1, j + 1), D = P(i + 1, j), am = a0 + (a1 - a0) * (j + 0.5) / seg, sl = (prof[i][1] - prof[i + 1][1]) / Math.max(0.1, prof[i + 1][0] - prof[i][0]), n = v3n([Math.cos(am), sl, Math.sin(am)]), k = fold ? 0.86 + 0.2 * Math.cos(am * 7) : 1, c = [col[0] * k, col[1] * k, col[2] * k]; gquad(g, A, B, C, D, n, c); }
}
function rwBuild() {
  const M = RMW, st = [0.99, 1, 1.01], wh = [0.95, 0.97, 0.985], dk = [0.2, 0.25, 0.31], gr = [0.62, 0.68, 0.73], lg = [0.82, 0.87, 0.9], mint = [0.5, 0.84, 0.77], sky = [0.42, 0.7, 0.9], teal = [0.12, 0.89, 0.81], gold = [0.96, 0.77, 0.32], red = [1, 0.27, 0.33], org = [0.98, 0.68, 0.32], wood = [0.78, 0.6, 0.42], steel = [0.36, 0.38, 0.42], grn = [0.34, 0.74, 0.44];
  let W = GB(), F = GB(), P = GB(), E = GB(), L = GB();
  const cyl = (g, x, h, y, d, hh, c, mesh, a, p) => gAppend(g, mesh || 'cylLo', x, h, y, a || 0, d, hh, d, c, p);
  // ---- geçitler (kapı içleri) + çerçeveler ----
  const frame = (x0, x1, y0, y1, c, rust) => { const H = M.dh, w = 10, e = 1.6, u = 9; for (const [p, q] of [[y0 - 5, y0 + 3], [y1 - 3, y1 + 5]]) { rmBx(P, x0 - w, 0, p, x0 + e, H + u, q, c); rmBx(P, x1 - e, 0, p, x1 + w, H + u, q, c); rmBx(P, x0 + e, H - e, p, x1 - e, H + u, q, c); } };
  for (const q of [[M.d0, M.d1, M.hy1, 0]].concat(M.R.map(r => [r.d0, r.d1, M.ry1, M.hy0]))) { rmWall(W, 'x', q[0], q[2], q[3], 0, M.dh, 1, [], st); rmWall(W, 'x', q[1], q[2], q[3], 0, M.dh, -1, [], st); rmFlat(W, q[0], q[2], q[1], q[3], M.dh, -1, st); rmFlat(F, q[0], q[2], q[1], q[3], 0.05, 1, [0.86, 0.9, 0.92]); frame(q[0], q[1], q[2], q[3], q[3] === 0 ? mint : q[0] < 400 ? org.map(v => v * 0.95 + 0.04) : q[0] < 800 ? sky : grn); }
  // ---- KORİDOR: doğuya doğru kararır, kirlenir ----
  const dim = x => 1 - 0.52 * clamp((x - 820) / 420, 0, 1), seg = [M.hx0, 320, 580, 820, 925, 1030, 1135, M.hx1], tint = (x, c) => { const k = dim(x); return [c[0] * k, c[1] * k * (0.97 + 0.03 * k), c[2] * k * (0.9 + 0.1 * k)]; }, holesN = M.R.map(r => [r.d0, r.d1, 0, M.dh]);
  for (let i = 0; i + 1 < seg.length; i++) { const a = seg[i], b = seg[i + 1], x = (a + b) / 2, c = tint(x, st); rmWall(W, 'y', M.hy0, a, b, 0, M.hh, 1, holesN, c); rmWall(W, 'y', M.hy1, a, b, 0, M.hh, -1, [[M.d0, M.d1, 0, M.dh]], c); rmFlat(F, a, M.hy0, b, M.hy1, 0, 1, tint(x, [0.93, 0.95, 0.96])); rmFlat(W, a, M.hy0, b, M.hy1, M.hh, -1, tint(x, [1.12, 1.14, 1.16])); }
  rmWall(W, 'x', M.hx0, M.hy0, M.hy1, 0, M.hh, 1, [[M.my0, M.my1, 0, M.dh]], st); rmWall(W, 'x', M.hx1, M.hy0, M.hy1, 0, M.hh, -1, [[M.my0, M.my1, 0, M.dh]], tint(1240, st));
  const bandH = (y, n, sk) => { for (let x = M.hx0; x < M.hx1; x += 20) { if (sk.some(s => x + 20 > s[0] - 12 && x < s[1] + 12)) continue; const c = dim(x), z0 = n > 0 ? y : y - 0.8, z1 = n > 0 ? y + 0.8 : y; rmBx(P, x, 30, z0, x + 20, 45, z1, mint.map(v => v * c)); rmBx(P, x, 47, z0, x + 20, 50, z1, sky.map(v => v * c)); rmBx(P, x, 0, n > 0 ? y : y - 3, x + 20, 11, n > 0 ? y + 3 : y, gr.map(v => v * c)); } };
  bandH(M.hy0, 1, M.R.map(r => [r.d0, r.d1])); bandH(M.hy1, -1, [[M.d0, M.d1]]);
  for (const x of [150, 330, 510, 690, 870]) { rmBx(L, x - 56, M.hh - 5, -134, x + 56, M.hh - 2, -98, [1, 1, 1]); rmBx(P, x - 61, M.hh - 3, -139, x + 61, M.hh, -93, lg); }
  for (const x of [1050, 1190]) rmBx(P, x - 61, M.hh - 3, -139, x + 61, M.hh, -93, lg.map(v => v * 0.6));
  for (const x of [420, 600, 780, 960, 1120]) rmBx(P, x - 4, M.hh - 6, M.hy0, x + 4, M.hh, M.hy1, lg.map(v => v * dim(x)));
  // zemin çizgileri: nane ana hat, kapı renklerinde kollar; doğu ucunda silinir
  const ln = (x0, y0, x1, y1, c) => rmBx(F, Math.min(x0, x1) - 3, 0, Math.min(y0, y1) - 3, Math.max(x0, x1) + 3, 0.5, Math.max(y0, y1) + 3, c), LM = [0.3, 0.78, 0.68];
  ln(230, -8, 230, -116, LM); ln(230, -116, 1060, -116, LM); ln(270, -116, 270, -226, org); ln(680, -116, 680, -226, [0.3, 0.6, 0.9]); ln(1060, -116, 1060, -226, grn.map(v => v * 0.8)); for (const x of [1078, 1100, 1128]) ln(x, -116, x + 8, -116, LM.map(v => v * 0.5));
  for (const x of [372, 772]) { rmBx(P, x, 0, -214, x + 176, 18, -192, lg); rmBx(P, x - 2, 18, -216, x + 178, 26, -190, x < 500 ? mint : sky); for (const k of [0.33, 0.66]) rmBx(P, x + 176 * k - 1, 18, -216, x + 176 * k + 1, 27, -189, wh); } // banklar
  { const x = 80, y = -196; cyl(P, x, 14, y, 34, 28, wh); cyl(P, x, 28, y, 29, 1, [0.35, 0.26, 0.2]); for (let i = 0; i < 10; i++) { const a = i * 0.7; gAppend(P, 'cone', x + Math.cos(a) * 9, 46 + (i % 3) * 8, y + Math.sin(a) * 9, a, 9, 50, 4, [0.2, 0.58 + (i % 3) * 0.08, 0.3], -0.35); } }
  // doğu ucu: eski koliler, uyarı şeridi, çizikler, yerde kâğıtlar
  rmBx(P, 1196, 0, -60, 1230, 26, -26, [0.5, 0.4, 0.28]); gAppend(P, 'box', 1212, 36, -42, 0.4, 24, 20, 22, [0.44, 0.35, 0.25]); for (let i = 0; i < 9; i++) gAppend(F, 'box', 1150 + i * 10, 0.6, -116, 0.7, 4, 0.8, 118, i & 1 ? [0.72, 0.55, 0.1] : [0.1, 0.1, 0.11]);
  for (let i = 0; i < 5; i++) gAppend(F, 'box', 1010 + _rnd(i * 3.1) * 180, 0.5, -60 - _rnd(i * 7.7) * 120, _rnd(i) * 6, 9, 0.4, 12, [0.72, 0.7, 0.62]);
  for (let i = 0; i < 4; i++) gAppend(P, 'box', 1239.4, 70 + i * 5, -38 - i * 2, 0, 0.8, 1.2, 26, [0.22, 0.2, 0.2], 0);
  { const c = steel.map(v => v * 0.55); rmBx(P, 1232, 0, M.my0 - 16, 1262, M.dh + 18, M.my0, c); rmBx(P, 1232, 0, M.my1, 1262, M.dh + 18, M.my1 + 16, c); rmBx(P, 1232, M.dh, M.my0, 1262, M.dh + 18, M.my1, c); for (let i = 0; i < 7; i++) for (const y of [M.my0 - 8, M.my1 + 8]) gAppend(P, 'cylLo', 1231.5, 10 + i * 22, y, 0, 4, 2, 4, steel, Math.PI / 2); }
  mkMesh('rwHW', W); mkMesh('rwHF', F); mkMesh('rwHP', P); mkMesh('rwHL', L);
  // ---- ODALAR ----
  W = GB(); F = GB(); P = GB(); E = GB(); L = GB(); const RH = M.rh, N = M.ry0, So = M.ry1, WN = [[130, 410, 62, 150], [600, 760, 62, 150], [915, 1120, 58, 158]], fl = [[0.96, 0.93, 0.88], [0.86, 0.91, 0.98], [0.84, 0.9, 0.88]], wc = [[1.0, 0.985, 0.95], [0.93, 0.97, 1.03], [0.95, 1, 0.97]];
  M.R.forEach((r, i) => {
    rmWall(W, 'y', N, r.x0, r.x1, 0, RH, 1, [WN[i]], wc[i]); rmWall(W, 'y', So, r.x0, r.x1, 0, RH, -1, [[r.d0, r.d1, 0, M.dh]], wc[i]); rmWall(W, 'x', r.x0, N, So, 0, RH, 1, [], wc[i]); rmWall(W, 'x', r.x1, N, So, 0, RH, -1, [], wc[i]); rmFlat(F, r.x0, N, r.x1, So, 0, 1, fl[i]); rmFlat(W, r.x0, N, r.x1, So, RH, -1, [1.15, 1.17, 1.19]);
    rmFrame4(P, 'y', N, WN[i][0], WN[i][1], WN[i][2], WN[i][3], 8, 7, lg); const c = [org, sky, grn][i];
    rmBx(P, r.x0, 0, N, r.x1, 11, N + 3, gr); rmBx(P, r.x0, 0, N, r.x0 + 3, 11, So, gr); rmBx(P, r.x1 - 3, 0, N, r.x1, 11, So, gr); for (const [a, b] of [[r.x0, r.d0 - 12], [r.d1 + 12, r.x1]]) { rmBx(P, a, 0, So - 3, b, 11, So, gr); rmBx(P, a, 32, So - 0.8, b, 44, So, c); } rmBx(P, r.x0, 32, N, r.x1, 44, N + 0.8, c); rmBx(P, r.x0, 32, N, r.x0 + 0.8, 44, So, c); rmBx(P, r.x1 - 0.8, 32, N, r.x1, 44, So, c);
    const mx = (r.x0 + r.x1) / 2; for (const y of [-540, -330]) for (const s of i ? [0] : [-1, 1]) { const x = mx + s * 105; rmBx(L, x - 48, RH - 5, y - 18, x + 48, RH - 2, y + 18, i === 1 ? [1, 0.93, 0.8] : [1, 1, 1]); rmBx(P, x - 53, RH - 3, y - 23, x + 53, RH, y + 23, lg); }
  });
  // KAFETERYA: tezgâh, vitrin, kahve makinesi, menü, masalar + tabureler, otomat, duyuru panosu
  rmBx(P, 62, 0, -608, 108, 42, -322, wh); rmBx(P, 60, 42, -610, 112, 47, -320, wood); rmBx(P, 108, 8, -600, 109, 34, -330, org); rmBx(E, 108.5, 37, -606, 110, 39, -324, [1, 0.85, 0.55]);
  rmBx(P, 66, 47, -600, 104, 50, -512, lg); for (const h of [50, 64]) for (let i = 0; i < 5; i++) { const y = -592 + i * 17, c = [[0.9, 0.55, 0.6], [0.95, 0.85, 0.5], [0.55, 0.33, 0.2], [0.98, 0.95, 0.9], [0.6, 0.8, 0.45]][(i + (h > 60 ? 2 : 0)) % 5]; cyl(P, 86, h + 3, y, 11, 6, c); if (i % 2) cyl(P, 86, h + 7, y, 3, 2, [0.85, 0.15, 0.2]); } rmBx(P, 68, 62, -600, 102, 64, -512, lg); rmBx(P, 66, 78, -600, 104, 80, -512, gr);
  rmBx(P, 66, 47, -500, 94, 92, -462, dk); rmBx(P, 94, 78, -498, 102, 90, -464, steel); rmBx(P, 94, 47, -498, 106, 50, -464, steel); rmBx(E, 94, 84, -496, 102.6, 87, -490, red); rmBx(E, 94, 84, -486, 102.6, 87, -480, teal); cyl(P, 100, 54, -488, 6, 8, wh); cyl(P, 100, 54, -474, 6, 8, wh); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) cyl(P, 72 + j * 7, 94 + (i % 2) * 5, -494 + i * 8, 6, 5, wh);
  rmBx(P, 66, 47, -440, 100, 49, -400, steel); for (let i = 0; i < 3; i++) cyl(P, 82, 51, -432 + i * 12, 10, 3, [[0.98, 0.5, 0.2], [0.85, 0.2, 0.2], [0.95, 0.85, 0.3]][i]); cyl(P, 84, 57, -370, 22, 20, lg); cyl(P, 84, 68, -370, 23, 2, gr); rmBx(P, 60, 108, -534, 61.6, 176, -406, dk);
  for (const [x, y] of [[210, -520], [370, -520], [210, -390], [370, -390]]) { cyl(P, x, 2, y, 34, 4, gr); cyl(P, x, 19, y, 7, 36, gr); cyl(P, x, 38, y, 62, 3.5, wh, 'cyl'); cyl(P, x, 36, y, 60, 1.6, org, 'cyl'); for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + 0.5 + (x + y) * 0.01, sx = x + Math.cos(a) * 41, sy = y + Math.sin(a) * 41; cyl(P, sx, 12, sy, 5, 24, gr); cyl(P, sx, 25, sy, 20, 5, k & 1 ? mint : org); } const a = _rnd(x + y) * 6; cyl(P, x + Math.cos(a) * 14, 42, y + Math.sin(a) * 14, 6, 7, wh); cyl(P, x - Math.cos(a) * 12, 41, y - Math.sin(a) * 12, 18, 1.6, lg); cyl(P, x - Math.cos(a) * 12, 42.6, y - Math.sin(a) * 12, 10, 2, [0.85, 0.6, 0.35]); cyl(P, x, RH - 30, y, 2, 60, gr); gAppend(P, 'cone', x, RH - 62, y, 0, 34, 18, 34, org); gAppend(E, 'sphLo', x, RH - 70, y, 0, 9, 9, 9, [1, 0.93, 0.75]); }
  rmBx(P, 430, 0, -300, 480, 138, -234, [0.24, 0.3, 0.5]); rmBx(E, 428.6, 46, -294, 430, 126, -254, [0.75, 0.88, 1]); rmBx(E, 428.6, 130, -296, 430, 136, -238, org); rmBx(P, 428.4, 14, -292, 430, 34, -256, dk); rmBx(E, 428.4, 84, -248, 430, 104, -240, teal); for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) rmBx(P, 426.6, 50 + i * 19, -292 + j * 7.6, 428.6, 62 + i * 19, -287 + j * 7.6, [[0.9, 0.2, 0.25], [0.95, 0.8, 0.2], [0.2, 0.6, 0.35], [0.55, 0.3, 0.7], [0.95, 0.5, 0.15]][(i * 2 + j) % 5]);
  rmBx(P, 476.5, 76, -486, 480, 136, -394, wood); rmBx(P, 475.6, 79, -483, 476.6, 133, -397, [0.82, 0.66, 0.45]); for (let i = 0; i < 7; i++) { const y = -476 + (i % 4) * 20, h = 84 + ((i / 4) | 0) * 25; gAppend(P, 'box', 475.2, h + 9, y + 8, 0, 0.6, 20, 15, [[1, 1, 0.95], [1, 0.95, 0.6], [0.8, 0.92, 1]][i % 3]); gAppend(E, 'sphLo', 474.8, h + 18, y + 8, 0, 2.4, 2.4, 2.4, red); }
  // YATAKHANE: üç + üç ranza, dolaplar, masa + açık günlük, halı
  [[500, -607, 1], [500, -517, 1], [500, -427, 1], [860, -607, -1], [860, -517, -1], [860, -427, -1]].forEach(([x, y, s], i) => {
    const X = a => x + a * s, B = (a0, h0, b0, a1, h1, b1, c, g) => rmBx(g || P, Math.min(X(a0), X(a1)), h0, y + b0, Math.max(X(a0), X(a1)), h1, y + b1, c), bl = [sky, mint, org, [0.62, 0.55, 0.85], [0.9, 0.55, 0.55], grn][i];
    for (const a of [3, 95]) for (const b of [-25, 23]) B(a, 0, b, a + 3, 132, b + 3, gr); for (const h of [20, 84]) { B(2, h, -26, 99, h + 5, 27, gr); B(4, h + 5, -24, 97, h + 13, 25, wh); B(34, h + 8, -25, 98, h + 15, 26, bl); B(7, h + 12, -17, 27, h + 18, 18, [1, 1, 1]); if (h > 50) B(4, h + 13, s > 0 === (i % 2 === 0) ? 24 : -26, 97, h + 22, s > 0 === (i % 2 === 0) ? 26 : -24, lg); } for (let k = 0; k < 6; k++) B(99, 14 + k * 16, -20, 101, 17 + k * 16, -4, gr); B(99, 0, -21, 102, 112, -19, gr); B(99, 0, -5, 102, 112, -3, gr); B(1, 62, -10, 2, 68, 10, [1, 0.9, 0.65], E);
  });
  for (let i = 0; i < 4; i++) { const x = 500 + i * 24; rmBx(P, x + 0.8, 0, -268, x + 23.2, 136, -234, [sky, lg, sky, lg][i].map(v => v * 0.92)); for (let k = 0; k < 3; k++) rmBx(P, x + 6, 112 + k * 6, -268.8, x + 18, 114 + k * 6, -268, dk); rmBx(P, x + 18, 66, -269.6, x + 20, 78, -268, gr); }
  rmBx(P, 778, 36, -300, 858, 40, -254, wood); for (const x of [780, 852]) for (const y of [-298, -260]) rmBx(P, x, 0, y, x + 4, 36, y + 4, gr); rmBx(P, 800, 40, -290, 822, 41.6, -268, [0.98, 0.96, 0.88]); rmBx(P, 823, 40, -290, 845, 41.6, -268, [0.98, 0.96, 0.88]); for (let i = 0; i < 5; i++) for (const x of [803, 826]) rmBx(P, x, 41.6, -287 + i * 4, x + 15, 41.9, -286 + i * 4, [0.35, 0.35, 0.45]); cyl(P, 851, 42, -262, 10, 2, dk); cyl(P, 851, 52, -262, 2, 20, dk); gAppend(P, 'cone', 848, 64, -264, 0, 15, 10, 15, org); gAppend(E, 'sphLo', 848, 59, -264, 0, 7, 5, 7, [1, 0.9, 0.6]); cyl(P, 812, 12, -318, 5, 24, gr); cyl(P, 812, 25, -318, 24, 5, sky);
  rmBx(F, 626, 0, -610, 734, 0.8, -380, [0.55, 0.72, 0.86]); rmBx(F, 634, 0.8, -602, 726, 1.2, -388, [0.72, 0.85, 0.94]);
  // SPOR SALONU: koşu bantları, bench, halterler, minder, duvar barları, dolap
  for (const x of [950, 1040]) { rmBx(P, x - 28, 0, -636, x + 28, 9, -520, steel); rmBx(P, x - 20, 9, -622, x + 20, 10.5, -522, [0.1, 0.11, 0.13]); for (const s of [-1, 1]) { rmBx(P, x + s * 25 - 2, 9, -630, x + s * 25 + 2, 66, -626, gr); gAppend(P, 'box', x + s * 25, 62, -604, 0, 3.4, 3.4, 48, dk); } gAppend(P, 'box', x, 72, -628, 0, 56, 20, 5, dk, 0); rmBx(E, x - 18, 66, -625.4, x + 18, 78, -624.8, teal); rmBx(E, x - 28.5, 4, -520, x + 28.5, 6, -519.4, grn); }
  rmBx(P, 922, 18, -412, 938, 25, -296, dk); rmBx(P, 926, 0, -406, 934, 18, -400, gr); rmBx(P, 926, 0, -308, 934, 18, -302, gr); for (const x of [908, 950]) rmBx(P, x, 0, -412, x + 4, 60, -408, gr); rmBx(F, 896, 0, -424, 966, 0.8, -286, [0.3, 0.36, 0.42]);
  rmBx(P, 1206, 0, -598, 1238, 6, -472, dk); for (const h of [20, 44, 68]) { rmBx(P, 1212, h, -598, 1238, h + 3, -472, gr); for (let i = 0; i < 5; i++) { const y = -586 + i * 25, r = 8 + (2 - ((h / 24) | 0)) * 1.6, c = [red, gold, sky, mint, dk][i]; rmBx(P, 1215, h + 3 + r / 2 - 1, y - 1, 1235, h + 3 + r / 2 + 1.5, y + 1.5, lg); for (const x of [1214, 1231]) rmBx(P, x, h + 3, y - r / 2, x + 5, h + 3 + r, y + r / 2, c); } }
  rmBx(F, 1086, 0, -624, 1188, 3, -482, [0.25, 0.5, 0.85]); rmBx(F, 1092, 3, -618, 1182, 3.3, -488, [0.34, 0.6, 0.93]); for (let i = 0; i < 9; i++) rmBx(P, 881, 16 + i * 15, -560, 885, 19 + i * 15, -470, wood); for (const y of [-562, -516, -472]) rmBx(P, 880, 10, y, 887, 146, y + 4, wood.map(v => v * 0.8));
  rmBx(P, 1172, 0, -252, 1236, 132, -234, grn.map(v => v * 0.85)); for (const x of [1193, 1214]) rmBx(P, x, 2, -253, x + 1, 130, -252, dk); for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) rmBx(P, 1177 + i * 21, 108 + k * 6, -252.8, 1188 + i * 21, 110 + k * 6, -252, dk); gAppend(P, 'box', 1204, 78, -253, 0, 12, 15, 0.8, [1, 0.96, 0.7]); gAppend(P, 'cylLo', 1150, RH - 3, -400, 0, 14, 6, 14, steel);
  mkMesh('rwRW', W); mkMesh('rwRF', F); mkMesh('rwRP', P); mkMesh('rwRE', E); mkMesh('rwRL', L);
  // pencere önü + lamba havuzları (toplamalı) · kum torbası · sürgülü kapılar · gizemli kapı
  { const g = GB(), q = (x, y, a, b, k) => gquad(g, [x - a, 1.6, y - b], [x + a, 1.6, y - b], [x + a, 1.6, y + b], [x - a, 1.6, y + b], [0, 1, 0], k, null, [0, 0, 1, 0, 1, 1, 0, 1]); for (const x of [150, 330, 510, 690, 870]) q(x, -116, 84, 46, [1, 1, 1]); for (const [x, y] of [[210, -520], [370, -520], [210, -390], [370, -390]]) q(x, y, 80, 80, [1, 0.85, 0.6]); q(680, -430, 120, 160, [1, 0.9, 0.75]); q(1060, -430, 150, 170, [1, 1, 1]); mkMesh('rwGl', g); }
  { const g = GB(); gAppend(g, 'cylLo', 0, -30, 0, 0, 1.6, 60, 1.6, gr); gAppend(g, 'cyl', 0, -98, 0, 0, 34, 78, 34, [0.72, 0.16, 0.18]); for (const h of [-62, -98, -134]) gAppend(g, 'cyl', 0, h, 0, 0, 34.8, 4, 34.8, dk); gAppend(g, 'cylLo', 0, -58, 0, 0, 22, 3, 22, dk); mkMesh('rwBag', g); }
  { const g = GB(); rmBx(g, -54, -1.5, -1.5, 54, 1.5, 1.5, lg); for (const s of [-1, 1]) for (const [d, r] of [[44, 34], [49, 28]]) gAppend(g, 'box', s * d, 0, 0, 0, 4, r, r * 0.8, d > 46 ? red : dk); mkMesh('rwBar', g); } // bench halteri
  { const g = GB(); rmBx(g, -11, -1.3, -1.3, 11, 1.3, 1.3, lg); for (const s of [-1, 1]) { gAppend(g, 'box', s * 10, 0, 0, 0, 6, 11, 11, gold); gAppend(g, 'box', s * 14, 0, 0, 0, 3, 8, 8, dk); } mkMesh('rwDb', g); } // dambıl
  { const g = GB(); rmBx(g, -60, 0, -3, 60, M.dh, 3, wh); rmBx(g, -52, 52, -3.6, 52, 112, 3.6, [0.55, 0.75, 0.86]); rmBx(g, -60, 8, -3.8, 60, 14, 3.8, sky); rmBx(g, -56, 60, -5, -53, 86, 5, gr); mkMesh('rwDr', g); }
  { const g = GB(), rs = [0.2, 0.17, 0.16], hw = (M.my1 - M.my0) / 2; rmBx(g, -5, 0, -hw, 5, M.dh, hw, rs); for (let i = 0; i < 3; i++) rmBx(g, -7, 12 + i * 46, -hw + 6, 7, 16 + i * 46, hw - 6, [0.13, 0.12, 0.12]); for (const y of [-hw + 4, hw - 8]) rmBx(g, -7, 4, y, 7, M.dh - 4, y + 4, [0.13, 0.12, 0.12]); for (let i = 0; i < 6; i++) gAppend(g, 'box', -5.6, 30 + (i % 2) * 70, -38 + i * 15, 0.02, 0.8, 22, 4, [0.34, 0.2, 0.13], 0); gAppend(g, 'cyl', -5, 92, 0, 0, 30, 4, 30, [0.1, 0.1, 0.11], Math.PI / 2); gAppend(g, 'cyl', -5.4, 92, 0, 0, 22, 4, 22, [0.3, 0.16, 0.12], Math.PI / 2); gAppend(g, 'box', -7.6, 92, 0, 0, 0.6, 24, 4, [0.1, 0.1, 0.11], 0); for (let i = 0; i < 7; i++) gAppend(g, 'box', -5.8, 20, -36 + i * 12, 0, 1, 15, 5, i & 1 ? [0.5, 0.38, 0.08] : [0.06, 0.06, 0.07]); mkMesh('rwMy', g); }
  // ---- KARANLIK ODA: kırık panolar, kablolar, tüpler ----
  W = GB(); F = GB(); P = GB(); const dw = [0.5, 0.54, 0.56]; rmWall(W, 'x', M.kx0, M.ky0, M.ky1, 0, M.kh, 1, [[M.my0, M.my1, 0, M.dh]], dw); rmWall(W, 'x', M.kx1, M.ky0, M.ky1, 0, M.kh, -1, [], dw); rmWall(W, 'y', M.ky0, M.kx0, M.kx1, 0, M.kh, 1, [], dw); rmWall(W, 'y', M.ky1, M.kx0, M.kx1, 0, M.kh, -1, [], dw); rmFlat(F, M.kx0, M.ky0, M.kx1, M.ky1, 0, 1, [0.4, 0.43, 0.45]); rmFlat(W, M.kx0, M.ky0, M.kx1, M.ky1, M.kh, -1, [0.35, 0.37, 0.4]);
  for (const [x, y] of RW_TANK) { cyl(P, x, 7, y, 74, 14, steel, 'cyl'); cyl(P, x, 139, y, 72, 18, steel, 'cyl'); cyl(P, x, 190, y, 16, 100, [0.2, 0.22, 0.25]); for (const s of [-1, 1]) cyl(P, x + s * 18, 190, y, 7, 110, [0.16, 0.18, 0.2]); const c = x > 1780 ? [x - 40, y] : [x, y + (y < -116 ? 40 : -40)]; gAppend(P, 'box', c[0], 13, c[1], 0, x > 1780 ? 6 : 26, 26, x > 1780 ? 26 : 6, dk); }
  for (let i = 0; i < 7; i++) cyl(P, 1330 + i * 76, M.kh - 14, -116 + Math.sin(i * 2) * 60, 5, 520, [0.14, 0.15, 0.17], 'cylLo', 0, Math.PI / 2);
  mkMesh('rwDW', W); mkMesh('rwDF', F); mkMesh('rwDP', P);
  { const g = GB(); for (const [x, y] of RW_TANK) gquad(g, [x - 95, 1.2, y - 95], [x + 95, 1.2, y - 95], [x + 95, 1.2, y + 95], [x - 95, 1.2, y + 95], [0, 1, 0], [0.25, 1, 0.75], null, [0, 0, 1, 0, 1, 1, 0, 1]); mkMesh('rwDG', g); }
  rwHoodMesh();
}
const RW_TANK = [[1420, -352], [1520, -352], [1620, -352], [1720, -352], [1808, -262], [1808, -164], [1808, -66], [1808, 32], [1720, 122], [1620, 122], [1520, 122], [1420, 122]];
/* siyah kapşonlu adam: yere kadar cüppe, kolları önde birleşik, derin kapşon (yüz yerinde boşluk) */
function rwHoodMesh() {
  if (GLX.meshes.hoodB) return; const c = [0.055, 0.055, 0.065], c2 = [0.035, 0.035, 0.042];
  let g = GB(); rwLathe(g, 0, 0, [[0, 19], [5, 18.4], [20, 15.6], [38, 13.4], [50, 13.2], [57, 12.2], [61, 8.4], [63, 5]], 28, c, 0.09, 0, TAU, 0.86, 1.12);
  for (const s of [-1, 1]) { gAppend(g, 'cylLo', 1, 48, s * 13, 0, 9, 22, 9, c, -0.15); gAppend(g, 'box', 7.5, 39, s * 8, s * -0.95, 17, 9, 8.5, c); } gAppend(g, 'box', 12.5, 38.5, 0, 0, 7, 8, 13, c2); for (const s of [-1, 1]) gAppend(g, 'box', 15.4, 20, s * 2.2, 0, 0.8, 30, 1, [0.1, 0.1, 0.11]); mkMesh('hoodB', g);
  g = GB(); rwLathe(g, 0, 0, [[58, 9.5], [63, 10.6], [69, 10.4], [75, 8.6], [80, 5], [82.5, 0.4, -2]], 20, c, 0, 0.72, TAU - 0.72, 1.06, 0.94); gAppend(g, 'sphere', 1.2, 68, 0, 0, 14, 19, 14.5, [0, 0, 0]); gAppend(g, 'cone', -7.5, 74, 0, 0, 9, 13, 10, c, 0.9); rwLathe(g, 0, 0, [[56, 13], [60, 12], [63, 9]], 18, c, 0.05); mkMesh('hoodU', g);
  g = GB(); rwLathe(g, 0, 0, [[55, 13.6], [59, 13.2], [62, 10.6], [63, 8]], 20, c, 0.08); gAppend(g, 'sphLo', -9, 60, 0, 0, 13, 9, 17, c); mkMesh('hoodD', g);
}
/* k: renk çarpanı · dn: kapşon indi (yüzü yerine p'nin karakteri çizilir) */
function drawHood(x, y, a, t, k, dn, h0) {
  rwHoodMesh(); const R = rotMat(a, 0, Math.sin(t * 1.1) * 0.012, new Array(9)), br = Math.sin(t * 1.6) * 0.5, col = [k, k, k, 1]; QR('hoodB', x, (h0 || 0) + br * 0.2, y, R, 1, 1 + br * 0.004, 1, col); QR(dn ? 'hoodD' : 'hoodU', x, (h0 || 0) + br, y, R, 1, 1, 1, col);
}
/* kapı tabelaları, menü panosu */
function rwSigns() {
  if (RW.sgL === LANG) return; RW.sgL = LANG;
  RW_SIGNS.forEach((q, i) => {
    if (!RW.sg[i]) { const cv = canvasOf(q.menu ? 256 : 512, q.menu ? 128 : 64, () => { }); RW.sg[i] = { cv, tex: mkTex(cv) }; }
    const { cv, tex } = RW.sg[i], c = cv.getContext('2d'), w = cv.width, h = cv.height, U = s => tl(s).toLocaleUpperCase(langLoc()); c.textBaseline = 'middle'; c.textAlign = 'center';
    if (q.menu) { c.fillStyle = '#18222c'; c.fillRect(0, 0, w, h); c.fillStyle = q.c; c.font = 'bold 20px ' + FONT; c.fillText(U('GÜNÜN MENÜSÜ'), w / 2, 18, w - 20); c.fillRect(20, 31, w - 40, 2); c.fillStyle = '#eef4f8'; c.font = '15px ' + FONT; c.textAlign = 'left'; ['Uzay çorbası', 'Yıldız makarna', 'Ay keki', 'Kahve (sınırsız)'].forEach((s, k) => { c.fillText(tl(s), 24, 48 + k * 21, 170); c.fillStyle = q.c; c.fillRect(206, 45 + k * 21, 24, 5); c.fillStyle = '#eef4f8'; }); }
    else { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = q.c; c.fillRect(0, 0, w, 8); c.fillRect(0, h - 8, w, 8); c.font = 'bold 36px ' + FONT; c.fillStyle = '#24435a'; c.fillText(U(q.n), w / 2, h / 2 + 1, w - 50); }
    rmTexUp(tex, cv);
  });
}
/* ---------- kanat ---------- */
function rwDraw(cam, dt, dk) {
  const t = RMV.t, X = RMV.tex, M = RMW, W1 = COL.white, me = RM.me, z = rmZone(cam[0], cam[2]), li = 1 - dk; if (z === 6) return; rwSigns();
  const st = (m, tex, lit) => QR(m, 0, 0, 0, RM_I3, 1, 1, 1, W1, tex ? { tex } : lit === 0 ? { lit: 0 } : null), lp = 0.16 + 0.84 * li, lamp = m => QR(m, 0, 0, 0, RM_I3, 1, 1, 1, [lp, lp, lp + 0.06 * dk, 1], { lit: 0 });
  st('rwHW', X.wall); st('rwHF', X.floor); st('rwHP'); lamp('rwHL'); st('rwRW', X.wall); st('rwRF', X.floor); st('rwRP'); st('rwRE', null, 0); lamp('rwRL'); QR('rwGl', 0, 0, 0, RM_I3, 1, 1, 1, [1, 1, 1, 0.24 * li + 0.05], { tex: X.glow, add: true, lit: 0 });
  RW_SIGNS.forEach((q, i) => { const k = 1 - 0.3 * dk; QR('rmQ', q.x, q.y, q.z, rotMat(q.a, 0, 0, new Array(9)), 1, q.h, q.w, [k, k, k, 1], { tex: RW.sg[i].tex, lit: 0 }); });
  // titreyen ve sönük lamba
  { const f = Math.sin(t * 23) * Math.sin(t * 7.1) > 0.35 || Math.sin(t * 1.3) > 0.2 ? 1 : 0.2, k = f * lp; rmBxQ(1050, M.hh - 3.5, -116, 112, 3, 36, [k, k, k * 0.95, 1]); rmBxQ(1190, M.hh - 3.5, -116, 112, 3, 36, [0.16, 0.15, 0.15, 1]); QR('rmQ', 1050, 1.8, -116, rotMat(0, Math.PI / 2, 0, new Array(9)), 1, 170, 92, [1, 1, 0.95, 0.22 * f * li], { tex: X.glow, add: true, lit: 0 }); }
  // sürgülü kapılar: yaklaşınca açılır
  const who = [me].concat(Object.values(RM.P)); M.R.forEach((r, i) => { if (!i) return; const cx = (r.d0 + r.d1) / 2, cy = (M.ry1 + M.hy0) / 2, op = who.some(p => p && Math.hypot(p.x - cx, p.y - cy) < 118) ? 1 : 0; r.op = (r.op || 0) + clamp(op - (r.op || 0), -dt * 2.2, dt * 2.6); QR('rwDr', cx + easeIO(r.op) * 119, 0, cy, RM_I3, 1, 1, 1, W1); });
  // kum torbası
  { const B = ST.bag, d = B.d || 0, a = B.a || 0, dx = Math.cos(d) * Math.sin(a), dz = Math.sin(d) * Math.sin(a), ca = Math.cos(a), up = [-dx, ca, -dz], rx = v3n(v3c(up, [0, 0, 1])), rz = v3c(rx, up); QR('rwBag', 1150, M.rh - 6, -400, [...rx, ...up, ...rz], 1, 1, 1, W1); }
  { const e = ST.ex, b = e && e.k === 'bench'; QR('rwBar', 930, b ? 61 + e.v * 25 : 62, b ? -356 : -406, RM_I3, 1, 1, 1, W1); if (e && e.k === 'dmb') for (const q of [-1, 1]) { const a = LOOK.yaw, f = 16 + e.v * 5, h = 36 + e.v * 30; QR('rwDb', me.x + Math.cos(a) * f - Math.sin(a) * q * 15, h, me.y + Math.sin(a) * f + Math.cos(a) * q * 15, rotMat(a, 0, 0, new Array(9)), 1, 1, 1, W1); } }
  if (ST.run >= 0) for (let i = 0; i < 5; i++) { const y = -620 + ((t * 170 + i * 20) % 98); rmBxQ(ST_RUNX[ST.run], 10.9, y, 38, 0.6, 2, [0.3, 0.32, 0.36, 1]); }
  // gizemli kapı + ardındaki boşluk, üstündeki kırmızı lamba
  { const o = easeIO(ST.door) * 106, cy = (M.my0 + M.my1) / 2, k = 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(t * 1.7)), 6); QR('rwMy', 1248, 0, cy + o, RM_I3, 1, 1, 1, W1); const dn = RM.sp && gvDone(); rmBxQ(1259, M.dh / 2, cy, 2, M.dh, M.my1 - M.my0 + 4, dn ? [0.3, 0.29, 0.26, 1] : [0, 0, 0, 1]); rmBxQ(1230, M.dh + 10, cy, 5, 7, 24, dn ? [0.15, 0.85, 0.4, 1] : [0.9 * k, 0.08, 0.1, 1]); QR('rmQ', 1226, M.dh + 10, cy, rotMat(Math.PI, 0, 0, new Array(9)), 1, 90, 130, dn ? [0.2, 1, 0.5, 0.3] : [1, 0.12, 0.14, 0.34 * k], { tex: X.glow, add: true, lit: 0 }); if (ST.door > 0.02 && !dn) for (let i = 0; i < 6; i++) { const q = ((t * 0.22 + i / 6) % 1); QR('rmQ', 1236 - q * 130, 14 + q * 14, cy - 40 + i * 16, rotMat(Math.PI, 0, 0, new Array(9)), 1, 60 + q * 90, 90 + q * 110, [0.1, 0.11, 0.13, 0.5 * ST.door * Math.sin(q * Math.PI)], { tex: X.glow, lit: 0 }); } }
  for (const w of [[130, 410, 62, 150], [600, 760, 62, 150], [915, 1120, 58, 158]]) Q('rmQ', (w[0] + w[1]) / 2, (w[2] + w[3]) / 2, M.ry0 + 1, Math.PI / 2, 0, 1, w[3] - w[2], w[1] - w[0], [0.5, 0.8, 1, 0.05], { add: true, lit: 0 });
  if (dk > 0.02) for (const [x, y] of [[420, -30], [960, -30], [84, -280], [836, -340], [1226, -300]]) QR('rmQ', x, 2, y, rotMat(0, Math.PI / 2, 0, new Array(9)), 1, 190, 190, [1, 0.82, 0.55, 0.5 * dk], { tex: X.glow, add: true, lit: 0 });
}
function rmBxQ(x, h, y, a, b, c, col, o) { QR('box', x, h, y, RM_I3, a, b, c, col, o || { lit: 0 }); }
/* ---------- karanlık oda (yalnızca içerideyken) ---------- */
function rwDark(cam, dt) {
  const t = RMV.t, X = RMV.tex, M = RMW, W1 = COL.white, me = RM.me, dn = RM.sp && gvDone(), li = ST.lit * ST.fl, st = (m, tex) => QR(m, 0, 0, 0, RM_I3, 1, 1, 1, W1, tex ? { tex } : null);
  GLX.ad = dn ? [0.85, 0.42, 0] : [0.006 + 0.2 * li, 0.1 * li, 0]; GLX.lc = dn ? [1, 0.95, 0.86] : [0.45, 1, 0.8]; GLX.light[0] = -0.3; GLX.light[1] = 0.9; GLX.light[2] = 0.3;
  st('rwDW', X.wall); st('rwDF', X.floor); st('rwDP'); const cy = (M.my0 + M.my1) / 2, o = easeIO(ST.door) * 106; QR('rwMy', 1248, 0, cy + o, RM_I3, 1, 1, 1, W1);
  { const k = 0.055 + 0.02 * Math.sin(t * 2), q = ST.door; rmBxQ(1257, 0.8, cy, 1.5, 1.2, 100, [k * 2.2, k * 0.3, k * 0.3, 1]); if (q > 0.01) { const w = Math.min(106, o); rmBxQ(1243, M.dh / 2, M.my0 + w / 2 + 1, 1, M.dh, w, [0.62, 0.68, 0.72, 1]); QR('rmQ', 1330, 1.5, M.my0 + w / 2, rotMat(0, Math.PI / 2, 0, new Array(9)), 1, 260, w * 1.6, [0.7, 0.8, 0.85, 0.32 * q], { tex: X.glow, add: true, lit: 0 }); } } // kapının altından sızan kızıl ışık · açıkken koridorun ışığı
  if (li > 0.01) {
    QR('rwDG', 0, 0, 0, RM_I3, 1, 1, 1, [1, 1, 1, 0.5 * li], { tex: X.glow, add: true, lit: 0 }); const ck = me._cs + me.agent;
    if (!RW.bots || RW.ck !== ck) { RW.ck = ck; RW.bots = RW_TANK.map((q, i) => { const p = rmMk('rbt' + i, '', SHOP.cos()); p.agent = me.agent; p.x = q[0]; p.y = q[1]; p.ang = Math.atan2(cy - q[1], 1500 - q[0]); return p; }); }
    RW.bots.forEach((p, i) => { p.jz = 22 + Math.sin(t * 0.8 + i * 1.3) * 4; if (Math.hypot(p.x - me.x, p.y - me.y) < 700) drawCharacter(p, 'ally', 1, false, t * 0.2 + i); });
    for (const [x, y] of RW_TANK) { Q('cyl', x, 72, y, 0, 0, 62, 116, 62, [0.1, 0.85, 0.6, 0.17 * li], { add: true, lit: 0 }); for (let k = 0; k < 4; k++) { const h = 18 + ((t * 24 + k * 31 + x) % 106); Q('sphere', x + Math.sin(k * 2 + x) * 18, h, y + Math.cos(k * 3 + y) * 18, 0, 0, 3, 3, 3, [0.5, 1, 0.9, 0.5 * li], { add: true, lit: 0 }); } }
  }
  if (dn) { // hikâye bitti: tüpler boş ve sönük, cüppe yerde, kayıt cihazının ışığı yanıyor
    for (const [x, y] of RW_TANK) Q('cyl', x, 72, y, 0, 0, 62, 116, 62, [0.6, 0.8, 0.85, 0.07], { add: true, lit: 0 }); rwHoodMesh(); QR('hoodB', 1566, 0.5, -116, rotMat(0.7, 0, 0, new Array(9)), 1.7, 0.1, 1.5, W1); QR('hoodU', 1585, 5, -62 - 54, rotMat(0.9, -1.35, 0, new Array(9)), 1, 0.55, 1.1, W1);
    rmBxQ(1552, 9, -106, 13, 5, 8, [0.5, 0.53, 0.58, 1], {}); if (Math.sin(t * 3) > 0) Q('sphere', 1552, 12, -106, 0, 0, 3, 3, 3, [1, 0.25, 0.2, 1], { lit: 0 }); QR('rmQ', 1566, 1.5, -116, rotMat(0, Math.PI / 2, 0, new Array(9)), 1, 220, 220, [1, 0.94, 0.8, 0.4], { tex: X.glow, add: true, lit: 0 });
  }
  else if (ST.man.on > 0) drawHood(ST.man.x, ST.man.y, ST.man.a, t, 1, false, 0);
  if (ST.ph === 'tp') { const k = clamp(ST.t / 2.4, 0, 1); for (let i = 0; i < 6; i++) { const q = (t * 1.1 + i / 6) % 1; Q('ring', me.x, 4 + q * 120, me.y, t * 2 + i, 0, 84 - q * 26, 1, 84 - q * 26, [0.55, 0.4, 1, (1 - q) * k], { add: true, lit: 0 }); } Q('disc', me.x, 2, me.y, 0, 0, 120 * k, 1, 120 * k, [0.5, 0.4, 1, 0.35 * k], { add: true, lit: 0 }); }
}

/* ---------- GÖREV: haritadaki cisimler ---------- */
function gvDrawWorld(t) {
  const V = S.gv, P = V.P; if (V.sk) { if (P) qDraw(t); return; } if (!P || V.s2) { if (V.s2 && P) dwDraw(t); return; } const on = V.st > 0 || V.gf, B = (x, h, y, a, sx, sy, sz, c, o) => Q('box', x, h, y, a, 0, sx, sy, sz, c, o), dkc = [0.22, 0.24, 0.28, 1], gl = { lit: 0 }, add = { add: true, lit: 0 };
  const beam = (m, c) => { const p = 0.75 + 0.25 * Math.sin(t * 4); Q('ring', m.x, 2, m.y, t * 0.8, 0, 130, 1, 130, [c[0], c[1], c[2], 0.9], add); Q('disc', m.x, 1.5, m.y, 0, 0, 126, 1, 126, [c[0], c[1], c[2], 0.12], add); Q('cyl', m.x, 170, m.y, 0, 0, 14, 340, 14, [c[0], c[1], c[2], 0.22 * p], add); };
  // jeneratör
  { const g = P.gen; B(g.x, 16, g.y, 0.4, 74, 32, 44, dkc); B(g.x, 40, g.y, 0.4, 60, 18, 34, [0.5, 0.42, 0.16, 1]); for (let i = 0; i < 3; i++) Q('cyl', g.x - 20 + i * 20, 54, g.y + 4 - i * 4, t * (on ? 7 : 0), 0, 13, 14, 13, [0.3, 0.32, 0.36, 1]); const c = on ? [0.2, 1, 0.45] : [1, 0.2, 0.2], k = on ? 1 : 0.5 + 0.5 * Math.sin(t * 4); Q('sphere', g.x, 68, g.y, 0, 0, 8, 8, 8, [c[0] * k, c[1] * k, c[2] * k, 1], gl); if (!on) beam(g, [0.96, 0.77, 0.32]); }
  // hafıza çekirdekleri
  if (V.gf) gfDraw(t); else P.core.forEach((c, i) => { const got = V.got[i]; Q('cyl', c.x, 12, c.y, 0, 0, 52, 24, 52, dkc); Q('cyl', c.x, 25, c.y, 0, 0, 40, 3, 40, got ? [0.2, 0.22, 0.25, 1] : [0.35, 0.7, 1, 1], gl); if (got) return; const h = 58 + Math.sin(t * 1.7 + i) * 5; Q('octa', c.x, h, c.y, t * 1.2, 0, 22, 30, 22, [0.55, 0.85, 1, 1], { lit: 0, em: [0.3, 0.5, 0.7] }); for (let k = 0; k < 2; k++) Q('ring', c.x, h, c.y, t * (1 - k * 2), 0.5 - k, 48, 1, 48, [0.4, 0.8, 1, 0.7], add); if (V.st === 1) beam(c, [0.4, 0.8, 1]); });
  // kopya makinesi: üç tüp + gövde
  { const m = P.mac, boom = V.st >= 3; B(m.x, 10, m.y - 64, 0, 190, 20, 56, dkc); B(m.x, 128, m.y - 64, 0, 190, 16, 60, dkc); for (let i = -1; i <= 1; i++) { const x = m.x + i * 60, c = boom ? [1, 0.25, 0.2] : [0.1, 0.9, 0.6], k = boom ? 0.5 + 0.5 * Math.sin(t * 14 + i) : 1; Q('cyl', x, 70, m.y - 64, 0, 0, 46, 100, 46, [c[0], c[1], c[2], 0.22 * k], add); if (!boom) { const p = gvDummy(i + 1); p.x = x; p.y = m.y - 64; p.ang = Math.PI / 2; p.jz = 24 + Math.sin(t + i) * 3; drawCharacter(p, 'enemy', 1, false, t * 0.2 + i); } }
    if (boom) { B(m.x, 30, m.y - 30, 0, 22, 12, 10, [0.3, 0.1, 0.1, 1]); if (Math.sin(t * 12) > 0) Q('sphere', m.x, 40, m.y - 30, 0, 0, 7, 7, 7, [1, 0.2, 0.2, 1], gl); } if (V.st === (V.gf ? 1 : 2)) beam(m, [1, 0.35, 0.3]); } if (V.gf && V.st === 0) P.core.forEach((c, i) => { if (!V.got[i]) beam(c, [0.4, 0.8, 1]); });
  bsDraw(t); // CERRAH (07x)
  // geçit: ayakta halka + adam
  { const g = P.gate, op = V.gf ? 0.12 : V.st >= 6 ? 1 : V.st === 3 || V.st === 5 ? 0.55 : 0.12, c = [0.6, 0.5, 1]; for (let i = 0; i < 3; i++) Q('ring', g.x, 62, g.y, 0.3, Math.PI / 2, 118 - i * 10, 1, 118 - i * 10, [c[0], c[1], c[2], op], add); if (op > 0.2) { Q('sphere', g.x, 62, g.y, t, 0, 100 * op, 100 * op, 8, [0.5, 0.45, 1, 0.16 + 0.1 * Math.sin(t * 5)], add); Q('disc', g.x, 2, g.y, 0, 0, 190, 1, 190, [0.5, 0.45, 1, 0.16 * op], add); } if (!V.gf && (V.st === 3 || V.st === 6)) beam(g, c);
    if (V.st === 3 || V.st >= 5) { const me = gvMe(), mp = gvMan(), a = Math.atan2(me.y - mp.y, me.x - mp.x), dn = V.rv > 0.4 || (V.gf && V.st > 4); if (dn) { const p = gvDummy(0); p.x = mp.x; p.y = mp.y; p.ang = a; p.jz = 0; p.crouch = false; drawCharacter(p, 'ally', 1, false, t * 0.3); } drawHood(mp.x, mp.y, a, t, dn ? 3.2 : 1.6, dn, 0); if (V.st >= 5) Q('disc', mp.x, 1.8, mp.y, 0, 0, 150, 1, 150, [0.6, 0.55, 0.9, 0.16], add); } }
}
/* geçidin yanında boş bir nokta */
function gvMan() { const V = S.gv, g = gvAnchor(), k = g.x + ',' + g.y; if (!V.man || V.manK !== k) { V.manK = k; let b = { x: g.x + 60, y: g.y }; for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, x = g.x + Math.cos(a) * 92, y = g.y + Math.sin(a) * 92; if (!circleHits(x, y, 24)) { b = { x, y }; break; } } V.man = b; } return V.man; }
/* görevdeki "ben" görüntüleri (tüplerde ve kapşonun altında) */
function gvDummy(i) { const V = S.gv, me = gvMe(); V.dm = V.dm || []; if (!V.dm[i]) { const p = makePlayer({ id: 'gd' + i, name: '', team: 0, agent: me.agent, cos: SHOP.cos() }); p.ai = null; p.rm = 1; V.dm[i] = p; } return V.dm[i]; }
function gvDrawMinimap(P) { const V = S.gv; for (const m of gvMarks()) { const [px, py] = P(m.x, m.y); circle(px, py, 5 + Math.sin(performance.now() / 200), V.st === 2 ? PAL.red : V.st === 1 ? '#66ccff' : V.st >= 3 ? '#a08cff' : PAL.gold, '#10161d', 1.5); } }
