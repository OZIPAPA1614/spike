/* =====================================================================
   07s · 3B LOBİ ODASI (çizim): istasyon odası, kalkış kapsülü, uzay (yıldızlar, gezegen, göktaşları, uzaklaşan istasyon), oda HUD'ı.
        Harita / S gerekmez: kendi meshleri (rmB… ilk girişte bir kez), iki geçişte çizilir — önce uzay (sert güneş ışığı), sonra iç mekân.
        Kapsül sabittir; sürüklenirken uzay onun çevresinde kayar ve döner (rmSpace).
   ===================================================================== */
const RMV = { built: false, tex: {}, bSig: '', bT: 0, t: 0, arcS: [], camK: 1, shake: 0, hum: null };
const RM_I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];

/* ---------- meshler ---------- */
/* delikli duvar: eksen 'x' (x = pos düzlemi, a = y) ya da 'y' (y = pos, a = x); n: normalin yönü (±1); delikler [a0, a1, h0, h1] */
function rmWall(g, ax, pos, a0, a1, h0, h1, n, holes, col, uvk) {
  const A = [a0, a1], Hs = [h0, h1]; for (const q of holes) { A.push(q[0], q[1]); Hs.push(q[2], q[3]); }
  for (let a = a0; a < a1; a += 140) A.push(a); Hs.push(h0 + (h1 - h0) * 0.5);
  const u = L => [...new Set(L)].filter(v => v >= L[0] && v <= L[1]).sort((p, q) => p - q), as = u(A), hs = u(Hs), K = uvk || 1 / 170;
  const shade = h => { const f = (h - h0) / (h1 - h0), k = 0.72 + 0.34 * Math.sin(Math.min(1, f * 1.15) * Math.PI * 0.62); return [col[0] * k, col[1] * k, col[2] * k]; };
  for (let i = 0; i + 1 < as.length; i++) for (let j = 0; j + 1 < hs.length; j++) {
    const p = as[i], q = as[i + 1], r = hs[j], s = hs[j + 1], mx = (p + q) / 2, my = (r + s) / 2;
    if (holes.some(o => mx > o[0] && mx < o[1] && my > o[2] && my < o[3])) continue;
    const P = (a, h) => ax === 'x' ? [pos, h, a] : [a, h, pos], N = ax === 'x' ? [n, 0, 0] : [0, 0, n];
    gquad(g, P(p, r), P(q, r), P(q, s), P(p, s), N, shade(r), shade(s), [p * K, -r * K, q * K, -r * K, q * K, -s * K, p * K, -s * K]);
  }
}
function rmFlat(g, x0, y0, x1, y1, h, n, col, K) { K = K || 1 / 160; gquad(g, [x0, h, y0], [x1, h, y0], [x1, h, y1], [x0, h, y1], [0, n, 0], col, col, [x0 * K, y0 * K, x1 * K, y0 * K, x1 * K, y1 * K, x0 * K, y1 * K]); }
const rmBx = (g, x0, h0, y0, x1, h1, y1, c, a, p) => gAppend(g, 'box', (x0 + x1) / 2, (h0 + h1) / 2, (y0 + y1) / 2, a || 0, x1 - x0, h1 - h0, y1 - y0, c, p);
/* pencere çerçevesi */
function rmFrame4(g, ax, pos, a0, a1, h0, h1, w, d, c) {
  const B = (p, q, r, s) => ax === 'x' ? rmBx(g, pos - d, r, p, pos + d, s, q, c) : rmBx(g, p, r, pos - d, q, s, pos + d, c);
  B(a0 - w, a1 + w, h0 - w, h0); B(a0 - w, a1 + w, h1, h1 + w); B(a0 - w, a0, h0, h1); B(a1, a1 + w, h0, h1);
}
const RM_WIN_S = [[210, 490, 62, 178], [520, 800, 62, 178], [830, 950, 62, 178]]; // güney duvarı: büyük pencereler
const RM_CWE = [250, 510, 58, 152], RM_CWN = [1250, 1490, 62, 148]; // kapsül: ön cam, yan camlar
function rmBuild() {
  if (RMV.built || !GLX.ok) return; RMV.built = true;
  const M = RMG, st = [0.5, 0.56, 0.64], dk = [0.17, 0.2, 0.25], teal = [0.12, 0.89, 0.81], gold = [0.96, 0.77, 0.32], red = [1, 0.27, 0.33], mid = [0.32, 0.37, 0.44];
  let W = GB(), F = GB(), P = GB(), E = GB();
  // ---- ODA kabuğu ----
  rmWall(W, 'y', 0, 0, M.W, 0, M.H, 1, [], st);
  rmWall(W, 'y', M.D, 0, M.W, 0, M.H, -1, RM_WIN_S, st);
  rmWall(W, 'x', 0, 0, M.D, 0, M.H, 1, [], [0.46, 0.5, 0.62]);
  rmWall(W, 'x', M.W, 0, M.D, 0, M.H, -1, [[M.dy0, M.dy1, 0, M.dh]], st);
  rmFlat(F, 0, 0, M.W, M.D, 0, 1, [0.62, 0.66, 0.72]); rmFlat(W, 0, 0, M.W, M.D, M.H, -1, [0.28, 0.32, 0.38]);
  for (const w of RM_WIN_S) rmFrame4(P, 'y', M.D, w[0], w[1], w[2], w[3], 9, 8, dk);
  // süpürgelik, tavan kirişleri, ışık şeritleri
  rmBx(P, 0, 0, 0, M.W, 12, 5, dk); rmBx(P, 0, 0, M.D - 5, M.W, 12, M.D, dk); rmBx(P, 0, 0, 0, 5, 12, M.D, dk); rmBx(P, M.W - 5, 0, 0, M.W, 12, M.dy0 - 14, dk); rmBx(P, M.W - 5, 0, M.dy1 + 14, M.W, 12, M.D, dk);
  rmBx(E, 0, 13, 0, M.W, 15, 2, teal); rmBx(E, 0, 13, 0, 2, 15, M.D, teal); rmBx(E, 0, 13, M.D - 2, M.W, 15, M.D, teal);
  for (const x of [190, 375, 560, 745, 930]) { rmBx(P, x - 14, M.H - 18, 0, x + 14, M.H, M.D, mid); rmBx(P, x - 10, 12, 0, x + 10, M.H, 8, mid); }
  for (const y of [190, 380, 570]) for (const x of [282, 468, 652, 838]) { rmBx(E, x - 62, M.H - 6, y - 7, x + 62, M.H - 2, y + 7, [0.86, 0.95, 1]); rmBx(P, x - 68, M.H - 4, y - 12, x + 68, M.H, y + 12, dk); }
  // borular
  for (const [y, r, c] of [[20, 9, mid], [38, 6, [0.5, 0.36, 0.2]]]) gAppend(P, 'cylLo', M.W / 2, M.H - 2 - r, y, 0, r * 2, M.W, r * 2, c, Math.PI / 2);
  // zemin işaretleri: kapsüle giden sarı yol + ışıklı oklar
  rmBx(F, 700, 0, 352, 1100, 0.6, 358, [0.95, 0.75, 0.25]); rmBx(F, 700, 0, 402, 1100, 0.6, 408, [0.95, 0.75, 0.25]);
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) gAppend(E, 'box', 760 + i * 70, 0.7, 380 + s * 8, s * -0.7, 26, 0.8, 5, gold);
  // ---- kurallar terminali + büyük ekran çerçevesi ----
  rmBx(P, 310, 82, 0, 810, 218, 10, dk); rmBx(E, 312, 80, 10, 808, 82, 12, teal);
  rmBx(P, 498, 0, 26, 622, 42, 66, mid); rmBx(P, 490, 42, 20, 630, 48, 74, dk); gAppend(P, 'box', 560, 56, 40, Math.PI / 2, 8, 40, 104, dk, -0.5);
  rmBx(E, 500, 4, 66, 620, 7, 68, teal);
  // ---- arcade makineleri (batı duvarı, doğuya bakar) ----
  [[0.55, 0.16, 0.5], [0.14, 0.38, 0.62], [0.6, 0.28, 0.1], [0.16, 0.45, 0.28]].forEach((c, i) => {
    const y = 132 + i * 140, a = 30;
    rmBx(P, 12, 0, y - a, 70, 58, y + a, c); rmBx(P, 12, 58, y - a, 52, 128, y + a, [c[0] * 0.8, c[1] * 0.8, c[2] * 0.8]); rmBx(P, 12, 128, y - a, 66, 150, y + a, c);
    for (const s of [-1, 1]) { rmBx(P, 10, 0, y + s * a - 2, 72, 152, y + s * a + 2, dk); rmBx(E, 70, 2, y + s * a - 1, 73, 150, y + s * a + 1, [c[0] * 1.7, c[1] * 1.7, c[2] * 1.7]); }
    gAppend(P, 'box', 66, 62, y, 0, 26, 4, 56, dk, 0.25); gAppend(P, 'cylLo', 64, 70, y - 14, 0, 2.5, 12, 2.5, [0.8, 0.8, 0.85]); gAppend(E, 'sphLo', 64, 77, y - 14, 0, 7, 7, 7, red);
    for (let k = 0; k < 3; k++) gAppend(E, 'cylLo', 66, 66.5, y + 2 + k * 9, 0, 5.5, 3, 5.5, [gold, teal, red][k]);
    rmBx(P, 70, 18, y - 8, 71.5, 34, y + 8, dk); rmBx(E, 71.5, 24, y - 1, 72, 30, y + 1, gold);
  });
  // ---- holo masa ----
  gAppend(P, 'cyl', 560, 14, 392, 0, 84, 28, 84, dk); gAppend(P, 'cyl', 560, 34, 392, 0, 130, 12, 130, mid); gAppend(E, 'cyl', 560, 40.5, 392, 0, 108, 1.4, 108, [0.08, 0.42, 0.42]);
  // ---- güney banklar, köşe eşyaları ----
  rmBx(P, 362, 0, 712, 758, 22, 746, dk); rmBx(P, 360, 22, 708, 760, 30, 748, [0.16, 0.42, 0.44]); for (const x of [458, 560, 662]) rmBx(P, x - 1, 22, 707, x + 1, 30.5, 748, dk);
  for (const [x, y] of [[64, 696], [1058, 700]]) { gAppend(P, 'cylLo', x, 14, y, 0, 44, 28, 44, [0.75, 0.78, 0.82]); for (let i = 0; i < 9; i++) { const a = i * 0.7; gAppend(P, 'cone', x + Math.cos(a) * 11, 50 + (i % 3) * 9, y + Math.sin(a) * 11, a, 11, 60, 4, [0.14, 0.46 + (i % 3) * 0.08, 0.22], -0.35); } }
  rmBx(P, 1006, 0, 30, 1094, 60, 116, [0.5, 0.38, 0.2]); rmBx(P, 1016, 60, 40, 1066, 96, 92, [0.28, 0.36, 0.42]); rmBx(E, 1066, 74, 52, 1067, 80, 80, gold);
  gAppend(P, 'cylLo', 960, 34, 60, 0, 44, 68, 44, [0.62, 0.2, 0.2]); gAppend(E, 'cylLo', 960, 50, 60, 0, 45, 4, 45, gold);
  // ---- kapı çerçevesi, koridor ----
  for (const x of [M.W - 12, M.cx0 - 6]) { rmBx(P, x, 0, M.dy0 - 16, x + 18, M.dh + 18, M.dy0, gold.map(v => v * 0.75)); rmBx(P, x, 0, M.dy1, x + 18, M.dh + 18, M.dy1 + 16, gold.map(v => v * 0.75)); rmBx(P, x, M.dh, M.dy0, x + 18, M.dh + 18, M.dy1, gold.map(v => v * 0.75)); }
  mkMesh('rmWalls', W); mkMesh('rmFloor', F); mkMesh('rmProps', P); mkMesh('rmEm', E);
  // ---- KAPSÜL (+ koridor) ----
  W = GB(); F = GB(); P = GB(); E = GB();
  const cw = [0.66, 0.7, 0.76];
  rmWall(W, 'y', M.dy0, M.W, M.cx0, 0, M.dh, 1, [], cw); rmWall(W, 'y', M.dy1, M.W, M.cx0, 0, M.dh, -1, [], cw); rmFlat(F, M.W, M.dy0, M.cx0, M.dy1, 0.1, 1, [0.5, 0.52, 0.56]); rmFlat(W, M.W, M.dy0, M.cx0, M.dy1, M.dh, -1, [0.4, 0.42, 0.46]);
  mkMesh('rcHallW', W); mkMesh('rcHallF', F); W = GB(); F = GB();
  rmWall(W, 'x', M.cx0, M.cy0, M.cy1, 0, M.ch, 1, [[M.dy0, M.dy1, 0, M.dh]], cw);
  rmWall(W, 'x', M.cx1, M.cy0, M.cy1, 0, M.ch, -1, [RM_CWE], cw);
  rmWall(W, 'y', M.cy0, M.cx0, M.cx1, 0, M.ch, 1, [RM_CWN], cw); rmWall(W, 'y', M.cy1, M.cx0, M.cx1, 0, M.ch, -1, [RM_CWN], cw);
  rmFlat(F, M.cx0, M.cy0, M.cx1, M.cy1, 0, 1, [0.5, 0.52, 0.56]); rmFlat(W, M.cx0, M.cy0, M.cx1, M.cy1, M.ch, -1, [0.42, 0.46, 0.52]);
  rmFrame4(P, 'x', M.cx1, ...RM_CWE, 10, 10, dk); for (const y of [M.cy0, M.cy1]) rmFrame4(P, 'y', y, ...RM_CWN, 9, 9, dk);
  for (const a of [337, 423]) rmBx(P, M.cx1 - 5, RM_CWE[2], a - 4, M.cx1 + 5, RM_CWE[3], a + 4, dk);
  rmBx(P, 1512, 0, 302, 1558, 36, 458, mid); gAppend(P, 'box', 1526, 42, 380, 0, 40, 5, 152, dk, -0.35);
  for (let i = 0; i < 9; i++) gAppend(E, 'box', 1520 + (i % 3) * 8, 43.5 + (i % 3) * 3, 322 + i * 14.5, 0, 4, 2, 8, [teal, gold, red][i % 3], -0.35);
  for (const y of [M.cy0 + 18, M.cy1 - 18]) { rmBx(P, 1200, 0, y - 16, 1500, 20, y + 16, dk); rmBx(P, 1200, 20, y - 17, 1500, 27, y + 17, [0.5, 0.16, 0.2]); } // yan koltuklar (üstünde durulabilir: yalnızca süs, çarpışma yok)
  for (const y of [M.cy0 + 70, M.cy1 - 70]) { rmBx(E, 1210, M.ch - 5, y - 4, 1530, M.ch - 2, y + 4, [0.95, 0.9, 0.78]); gAppend(P, 'cylLo', 1370, M.ch - 22, y, 0, 4, 330, 4, [0.85, 0.7, 0.25], Math.PI / 2); for (let i = 0; i < 5; i++) gAppend(P, 'box', 1240 + i * 65, M.ch - 32, y, 0, 3, 18, 8, [0.2, 0.2, 0.22]); }
  rmBx(E, M.cx0 + 1, M.dh + 6, M.dy0 + 20, M.cx0 + 2, M.dh + 14, M.dy1 - 20, red);
  mkMesh('rcWalls', W); mkMesh('rcFloor', F); mkMesh('rcProps', P); mkMesh('rcEm', E);
  // kapı kanadı (yarım): x ekseni kalınlık, z genişlik; küçük camlı
  P = GB(); { const hw = (M.dy1 - M.dy0) / 2; rmBx(P, -5, 0, 0, 5, M.dh, hw, [0.44, 0.48, 0.54]); rmBx(P, -6, 8, 8, 6, 14, hw - 8, gold.map(v => v * 0.8)); rmBx(P, -6, M.dh - 20, 8, 6, M.dh - 14, hw - 8, gold.map(v => v * 0.8)); rmBx(P, -6.5, 64, hw - 30, 6.5, 100, hw - 8, [0.06, 0.08, 0.11]); }
  mkMesh('rcDoor', P);
  // ---- İSTASYONUN DIŞI (uzaklaşırken) ----
  P = GB(); E = GB(); const hl = [0.5, 0.53, 0.58];
  rmBx(P, 0, -50, 0, M.W + 10, M.H + 40, M.D, hl); rmBx(P, 200, M.H + 40, 200, 860, M.H + 150, 560, [0.42, 0.45, 0.5]); rmBx(P, 300, -170, 250, 760, -50, 510, [0.36, 0.39, 0.44]);
  gAppend(P, 'cyl', M.W + 22, 70, 380, 0, 230, 44, 230, gold.map(v => v * 0.7), Math.PI / 2); gAppend(P, 'cyl', M.W + 34, 70, 380, 0, 180, 30, 180, dk, Math.PI / 2);
  for (const s of [-1, 1]) { gAppend(P, 'box', 520, 120, 380 + s * 900, 0, 40, 30, 1100, dk); for (let i = 0; i < 4; i++) { gAppend(P, 'box', 520, 130, 380 + s * (640 + i * 210), 0, 620, 6, 190, [0.1, 0.16, 0.36]); for (let k = 0; k < 5; k++) gAppend(P, 'box', 280 + k * 120, 134, 380 + s * (640 + i * 210), 0, 4, 3, 190, [0.5, 0.55, 0.65]); } }
  gAppend(P, 'cylLo', 540, M.H + 330, 380, 0, 14, 360, 14, dk); gAppend(E, 'sphLo', 540, M.H + 515, 380, 0, 34, 34, 34, red);
  for (const w of RM_WIN_S) rmBx(E, w[0], w[2], M.D, w[1], w[3], M.D + 2, [0.95, 0.85, 0.6]);
  for (let i = 0; i < 26; i++) { const q = _rnd(i * 7.3), z = _rnd(i * 3.1 + 9); rmBx(E, M.W + 10, 10 + q * 220, 30 + z * 690, M.W + 12, 20 + q * 220, 54 + z * 690, i % 4 ? [0.95, 0.85, 0.6] : teal); }
  mkMesh('rsHull', P); mkMesh('rsHullE', E);
  // ---- göktaşları (3 biçim) ----
  for (let v = 0; v < 3; v++) {
    const g = GB(), RS = 9, SS = 12, pt = (a, b) => { b = b % SS; const th = a / RS * Math.PI, ph = b / SS * TAU, k = 0.5 * (0.72 + 0.36 * _rnd(v * 97 + (a === 0 || a === RS ? a * 31 : a * 13 + b * 7.7))); return [Math.sin(th) * Math.cos(ph) * k, Math.cos(th) * k * 0.85, Math.sin(th) * Math.sin(ph) * k]; };
    const tri = (a, b, c) => { const n = v3n(v3c([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]])), o = a[0] * n[0] + a[1] * n[1] + a[2] * n[2] < 0 ? -1 : 1, q = 0.8 + 0.3 * _rnd(a[0] * 91 + c[2] * 57); for (const p of [a, b, c]) gv(g, ...p, n[0] * o, n[1] * o, n[2] * o, [0.46 * q, 0.41 * q, 0.37 * q], 0, 0); };
    for (let i = 0; i < RS; i++) for (let j = 0; j < SS; j++) { const a = pt(i, j), b = pt(i + 1, j), c = pt(i + 1, j + 1), d = pt(i, j + 1); tri(a, b, c); tri(a, c, d); }
    mkMesh('rsRock' + v, g);
  }
  // ---- yıldızlar: birim küre üstünde küçük dörtgenler ----
  { const g = GB(), R = _prng(77); for (let i = 0; i < 1500; i++) {
    const u = R() * 2 - 1, a = R() * TAU, s = Math.sqrt(1 - u * u), p = [s * Math.cos(a), u, s * Math.sin(a)], t = v3n(v3c(p, Math.abs(u) > 0.9 ? [1, 0, 0] : [0, 1, 0])), b = v3c(p, t), k = 0.0008 + Math.pow(R(), 9) * 0.0024, q = 0.35 + R() * 0.65, c = R() < 0.2 ? [1 * q, 0.82 * q, 0.65 * q] : R() < 0.35 ? [0.7 * q, 0.84 * q, 1 * q] : [q, q, q];
    const V = (x, y) => [p[0] + (t[0] * x + b[0] * y) * k, p[1] + (t[1] * x + b[1] * y) * k, p[2] + (t[2] * x + b[2] * y) * k]; gquad(g, V(-1, -1), V(1, -1), V(1, 1), V(-1, 1), [0, 1, 0], c); }
    mkMesh('rsStars', g); }
  // ---- gezegen (düzgün UV) ----
  { const g = GB(), RS = 22, SS = 32; for (let i = 0; i < RS; i++) for (let j = 0; j < SS; j++) { const V = (a, b) => { const th = a / RS * Math.PI, ph = b / SS * TAU, n = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)]; gv(g, n[0] * 0.5, n[1] * 0.5, n[2] * 0.5, ...n, [1, 1, 1], b / SS, a / RS); }; V(i, j); V(i + 1, j); V(i + 1, j + 1); V(i, j); V(i + 1, j + 1); V(i, j + 1); } mkMesh('rsPlanet', g); }
  // ekran dörtgeni: +X'e bakar, u sağa (bakana göre), v aşağı
  { const g = GB(); gquad(g, [0, -0.5, 0.5], [0, -0.5, -0.5], [0, 0.5, -0.5], [0, 0.5, 0.5], [1, 0, 0], null, null, [0, 1, 1, 1, 1, 0, 0, 0]); mkMesh('rmQ', g); }
  rmTextures();
}
function _rnd(x) { const s = Math.sin(x * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }

/* ---------- dokular ---------- */
function rmTextures() {
  const X = RMV.tex, R = _prng(5);
  X.wall = mkTex(canvasOf(256, 256, (c, w, h) => {
    c.fillStyle = '#c9ced6'; c.fillRect(0, 0, w, h); noiseFill(c, w, h, 900, 0.05);
    for (const [x, y, a, b] of [[0, 0, 128, 170], [128, 0, 128, 86], [128, 86, 128, 84], [0, 170, 256, 86]]) { const g = c.createLinearGradient(0, y, 0, y + b); g.addColorStop(0, 'rgba(255,255,255,0.20)'); g.addColorStop(1, 'rgba(0,0,0,0.16)'); c.fillStyle = g; c.fillRect(x + 3, y + 3, a - 6, b - 6); c.strokeStyle = 'rgba(10,16,24,0.75)'; c.lineWidth = 3; c.strokeRect(x + 1.5, y + 1.5, a - 3, b - 3); c.fillStyle = 'rgba(30,38,48,0.7)'; for (const px of [x + 11, x + a - 11]) for (const py of [y + 11, y + b - 11]) { c.beginPath(); c.arc(px, py, 2.6, 0, TAU); c.fill(); } }
    c.fillStyle = 'rgba(20,28,38,0.65)'; for (let i = 0; i < 6; i++) c.fillRect(148, 106 + i * 9, 88, 4);
    c.fillStyle = 'rgba(240,190,60,0.75)'; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(20 + i * 12, 236); c.lineTo(28 + i * 12, 236); c.lineTo(22 + i * 12, 246); c.lineTo(14 + i * 12, 246); c.fill(); }
  }), true);
  X.floor = mkTex(canvasOf(256, 256, (c, w, h) => {
    c.fillStyle = '#8d95a1'; c.fillRect(0, 0, w, h); noiseFill(c, w, h, 1400, 0.07);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const x = i * 128, y = j * 128, g = c.createLinearGradient(x, y, x + 128, y + 128); g.addColorStop(0, 'rgba(255,255,255,0.13)'); g.addColorStop(1, 'rgba(0,0,0,0.15)'); c.fillStyle = g; c.fillRect(x + 3, y + 3, 122, 122); c.strokeStyle = 'rgba(16,22,32,0.8)'; c.lineWidth = 3; c.strokeRect(x + 1.5, y + 1.5, 125, 125);
      c.strokeStyle = 'rgba(255,255,255,0.14)'; c.lineWidth = 2; for (let k = 0; k < 5; k++) for (let m = 0; m < 5; m++) { const s = (k + m) & 1 ? 1 : -1; c.beginPath(); c.moveTo(x + 18 + k * 23 - 5, y + 18 + m * 23 - 5 * s); c.lineTo(x + 18 + k * 23 + 5, y + 18 + m * 23 + 5 * s); c.stroke(); } }
  }), true);
  X.planet = mkTex(canvasOf(512, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); [['#e8f1f5', 0], ['#2f6f9f', 0.14], ['#1d5b8c', 0.5], ['#2c6d97', 0.86], ['#eef5f7', 1]].forEach(([a, b]) => g.addColorStop(b, a)); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const blob = (x, y, r, col) => { for (const ox of [-w, 0, w]) { c.fillStyle = col; c.beginPath(); for (let i = 0; i <= 18; i++) { const a = i / 18 * TAU, k = r * (0.65 + 0.5 * _rnd(x * 3.7 + (i % 18) * 5.1)); c[i ? 'lineTo' : 'moveTo'](x + ox + Math.cos(a) * k * 1.5, y + Math.sin(a) * k); } c.fill(); } };
    for (let i = 0; i < 17; i++) { const x = R() * w, y = 46 + R() * 160, r = 10 + R() * 30; blob(x, y, r, '#4d7a45'); blob(x + 4, y + 2, r * 0.6, '#8b7a48'); }
    c.globalAlpha = 0.5; for (let i = 0; i < 46; i++) { const x = R() * w, y = R() * h; c.fillStyle = '#fff'; for (const ox of [-w, 0, w]) { c.beginPath(); c.ellipse(x + ox, y, 14 + R() * 46, 2 + R() * 5, (R() - 0.5) * 0.3, 0, TAU); c.fill(); } } c.globalAlpha = 1;
  }));
  X.glow = mkTex(canvasOf(128, 128, (c, w) => { const g = c.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.18, 'rgba(255,255,255,0.55)'); g.addColorStop(0.5, 'rgba(255,255,255,0.14)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); }));
  RMV.bCv = canvasOf(1024, 280, () => { }); X.board = mkTex(RMV.bCv);
  RMV.arcS = [0, 1, 2, 3].map(i => { const cv = canvasOf(128, 128, () => { }), mc = canvasOf(256, 64, () => { }); return { cv, tex: mkTex(cv), mc, mt: mkTex(mc), sig: '' }; });
}
function rmTexUp(tex, cv) { const gl = GLX.gl; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); if ((cv.width & (cv.width - 1)) === 0 && (cv.height & (cv.height - 1)) === 0) gl.generateMipmap(gl.TEXTURE_2D); _boundTex = null; }

/* duvardaki ODA KURALLARI ekranı */
function rmRules() {
  const o = id => { const s = $(id), p = s && s.options[s.selectedIndex]; return p ? p.textContent : ''; };
  if (RM.sp) { const m = modeOf($('spMode').value), solo = m === 'tr'; return { t: 'TEK OYUNCULU', r: [['MOD', MODE_NAMES[m]], ['HARİTA', m === 'pk' ? '5 PARKUR' : mapLabel(+$('spMap').value)], solo ? null : [$('spSizeL').textContent, m === 'w2' ? '2v2' : o('spSize')], solo ? null : ['BOT ZORLUĞU', o('spDiff')], m === 'bomb' ? ['RAUNT', $('spRounds').value] : null].filter(Boolean), p: [RM.me ? { n: RM.me.name, a: 1 } : null].filter(Boolean) }; }
  const L = NET.lobby; if (!L) return { t: '', r: [], p: [] }; const c = L.cfg, m = modeOf(c.mode), tn = TN_KINDS[c.tn];
  return { t: 'ODA KODU  ' + (L.code || NET.code || ''), r: [['MOD', tn ? 'TURNUVA' : c.rk && m === 'bomb' ? 'DERECELİ' : MODE_NAMES[m]], ['HARİTA', m === 'pk' ? '5 PARKUR' : mapLabel(c.map === undefined ? 0 : c.map)], ['TAKIM BOYUTU', m === 'dm' || m === 'pk' ? c.teamSize * 2 + ' kişi' : c.teamSize + 'v' + c.teamSize], ['BOT ZORLUĞU', c.diff], ['BOT DOLDURMA', c.fill ? 'AÇIK' : 'KAPALI'], ['TAKIM ATEŞİ', c.ff !== false ? 'AÇIK' : 'KAPALI']],
    p: L.players.map(q => ({ n: nmT(q), a: q.id === hostId(), m: q.team })) };
}
function rmBoard() {
  const now = performance.now(); if (now - RMV.bT < 250) return; RMV.bT = now;
  const d = rmRules(), sig = JSON.stringify(d) + LANG; if (sig === RMV.bSig) return; RMV.bSig = sig;
  const cv = RMV.bCv, c = cv.getContext('2d'), w = cv.width, h = cv.height, T = (s, x, y, z, col, al) => { c.font = 'bold ' + z + 'px ' + FONT; c.textAlign = al || 'left'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(tl(String(s)).toLocaleUpperCase(LANG === 'en' ? 'en' : 'tr-TR'), x, y); };
  c.fillStyle = '#071019'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(30,227,207,0.10)'; for (let y = 0; y < h; y += 6) c.fillRect(0, y, w, 1);
  c.fillStyle = 'rgba(30,227,207,0.16)'; c.fillRect(0, 0, w, 50); T('ODA KURALLARI', 22, 27, 28, '#1ee3cf'); T(d.t, w - 22, 27, 24, '#f5c451', 'right');
  const r = d.r; r.forEach((q, i) => { const x = 22 + Math.floor(i / 3) * 330, y = 88 + (i % 3) * 64; T(q[0], x, y - 12, 15, '#7f93a6'); T(q[1], x, y + 13, 25, '#eef4f8'); });
  c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(686, 66, 2, h - 84); T('OYUNCULAR', 706, 76, 15, '#7f93a6');
  d.p.slice(0, 10).forEach((q, i) => { const x = 706 + Math.floor(i / 5) * 160, y = 106 + (i % 5) * 34; c.font = 'bold 20px ' + FONT; c.textAlign = 'left'; c.fillStyle = q.a ? '#f5c451' : '#dfe8ef'; let n = q.n; while (n.length > 3 && c.measureText(n).width > (q.a ? 118 : 146)) n = n.slice(0, -1); c.fillText((q.a ? '★ ' : '') + n, x, y); });
  rmTexUp(RMV.tex.board, cv);
}
/* makinelerin ekranları: oyunun adı, küçük resim, rekor */
function rmArcScreens() {
  ARC_G.forEach((g, i) => {
    const s = RMV.arcS[i], b = RM.best[i], mb = arcBest(i), sig = LANG + (b ? b.n + b.s : '') + mb; if (s.sig === sig) return; s.sig = sig;
    const c = s.cv.getContext('2d'); c.fillStyle = '#05070c'; c.fillRect(0, 0, 128, 128); c.save(); c.beginPath(); c.rect(0, 24, 128, 72); c.clip(); g.art(c); c.restore();
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 11px ' + FONT; c.fillStyle = '#f5c451'; c.fillText(b ? '★ ' + b.n.slice(0, 10) + ' ' + b.s : mb ? tl('REKORUN') + ' ' + mb : tl('[KULLAN] OYNA'), 64, 112, 122);
    rmTexUp(s.tex, s.cv);
    const q = s.mc.getContext('2d'), gr = q.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, g.c); gr.addColorStop(1, '#0a0e15'); q.fillStyle = gr; q.fillRect(0, 0, 256, 64); q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = 'bold 40px ' + FONT; q.lineWidth = 8; q.strokeStyle = 'rgba(5,7,12,0.85)'; q.strokeText(tl(g.n), 128, 35, 240); q.fillStyle = '#fff'; q.fillText(tl(g.n), 128, 35, 240); rmTexUp(s.mt, s.mc);
  });
}

/* ---------- kamera ---------- */
function rmCamera(dt) {
  const me = RM.me, ph = rmPh(), fly = ph === 'drift' || ph === 'load', yaw = LOOK.yaw, pitch = LOOK.pitch, lift = me.jz || 0;
  let ex = me.x, ey = EYE + lift, ez = me.y; RMV.third = RM.cam === 1 && !fly;
  if (RMV.third) {
    const D = 165, cp = Math.cos(pitch), ux = -Math.cos(yaw) * cp, uz = -Math.sin(yaw) * cp; let k = 0;
    for (let i = 1; i <= 16; i++) { const q = i / 16, x = ex + ux * D * q, y = ez + uz * D * q; if (!rmRectIn(x, y, 9) || RM_BOX.some((b, j) => j > 0 && j < 5 && x > b[0] - 6 && x < b[2] + 6 && y > b[1] - 6 && y < b[3] + 6) || RM_CIR.some((c, j) => (j === 1 || j === 2) && Math.hypot(x - c[0], y - c[1]) < c[2] + 14)) break; k = q; }
    RMV.camK = k < RMV.camK ? k : lerp(RMV.camK, k, Math.min(1, dt * 6)); const d = D * RMV.camK;
    ex += ux * d; ez += uz * d; ey = clamp(ey - Math.sin(pitch) * d + 20 * RMV.camK, 14, (rmInCaps(ex, ez) ? RMG.ch : RMG.H) - 10);
  }
  const s = fly && rmT() < 3 ? (3 - rmT()) / 3 : ph === 'close' ? 0.25 : 0; // kalkış sarsıntısı
  if (s) { ey += (Math.random() - 0.5) * 3.2 * s; ez += (Math.random() - 0.5) * 2.4 * s; }
  return [ex, ey, ez, yaw + (s ? (Math.random() - 0.5) * 0.006 * s : 0), pitch];
}

/* ---------- uzay ---------- */
/* sürüklenme süresine göre: istasyonun uzaklığı, uzayın dönüşü */
function rmSpace() { const ph = rmPh(), t = ph === 'drift' ? rmT() : ph === 'load' ? RM_T.drift + rmT() : 0, u = Math.max(0, t - 0.4); return { t: u, off: 46 * u + 38 * u * u, rot: -0.045 * u * u / (u + 2) }; }
function rmDrawSpace(cam) {
  const sp = rmSpace(), cx = (RMG.cx0 + RMG.cx1) / 2, cz = (RMG.cy0 + RMG.cy1) / 2, ca = Math.cos(sp.rot), sa = Math.sin(sp.rot), R = rotMat(sp.rot, 0, 0, new Array(9)), O = COL.white;
  const at = (x, y, z) => { const dx = x - cx, dz = z - cz; return [cx + ca * dx - sa * dz, y, cz + sa * dx + ca * dz]; };
  GLX.ad = [0.14, 1.3, 0]; GLX.lc = [1, 0.97, 0.9]; { const l = [-0.9, 0.4, -0.12], q = [ca * l[0] - sa * l[2], l[1], sa * l[0] + ca * l[2]], n = Math.hypot(...q); GLX.light[0] = q[0] / n; GLX.light[1] = q[1] / n; GLX.light[2] = q[2] / n; }
  QR('rsStars', cam[0], cam[1], cam[2], R, 12000, 12000, 12000, O, { lit: 0, sky: true });
  const X = RMV.tex, bill = (x, y, z, s, col) => { const a = Math.atan2(cam[2] - z, cam[0] - x), h = Math.hypot(cam[0] - x, cam[2] - z); Q('rmQ', x, y, z, a, Math.atan2(cam[1] - y, h), s, s, s, col, { tex: X.glow, add: true, lit: 0, sky: true }); };
  // bulutsu + güneş
  for (const [x, y, z, s, c] of [[-4000, 2500, 9500, 9000, [0.35, 0.1, 0.5, 0.34]], [3000, 800, 10500, 8000, [0.08, 0.3, 0.55, 0.32]], [9500, 3200, -2500, 8500, [0.45, 0.14, 0.3, 0.26]], [-8500, 3800, 3200, 3000, [1, 0.9, 0.66, 0.95]], [-8500, 3800, 3200, 900, [1, 1, 1, 1]]]) { const p = at(x, y, z); bill(p[0], p[1], p[2], s, c); }
  // gezegen + atmosfer, küçük ay
  { const p = at(5200 - sp.off * 0.12, -900, 8200), r = 5400; QR('rsPlanet', p[0], p[1], p[2], rotMat(sp.rot + RMV.t * 0.006, 0.25, 0, new Array(9)), r, r, r, O, { tex: X.planet }); bill(p[0], p[1], p[2], r * 2.05, [0.2, 0.5, 1, 0.3]);
    const m = at(9000, 1500, -1800); QR('rsRock1', m[0], m[1], m[2], R, 1500, 1600, 1500, [1.2, 1.2, 1.25, 1]); }
  // göktaşları: yavaşça yanımızdan geçer
  for (let i = 0; i < 22; i++) {
    const a = _rnd(i * 3.3), b = _rnd(i * 5.7 + 2), c = _rnd(i * 9.1 + 4), L = 9000, x = cx + 5200 - ((a * L + RMV.t * (18 + 20 * b) + sp.off * 0.55) % L), side = i & 1 ? 1 : -1, z = cz + side * (620 + b * 2600), y = (c - 0.45) * 1500, s = 50 + Math.pow(_rnd(i + 0.5), 3) * 420, p = at(x, y, z), q = RMV.t * (0.05 + c * 0.16);
    QR('rsRock' + i % 3, p[0], p[1], p[2], rotMat(q + i, q * 0.7, q * 0.4, _R), s, s, s, O);
  }
  // toz: hız duygusu (yalnızca sürüklenirken)
  if (sp.t > 0) { const v = Math.min(1500, 46 + 76 * sp.t), far = 3400, d = Math.min(46 * sp.t + 38 * sp.t * sp.t, 1e6); for (let i = 0; i < 70; i++) { const a = _rnd(i * 2.7 + 1), b = _rnd(i * 6.1 + 3), c = _rnd(i * 8.3 + 7), x = cx + far / 2 - ((a * far + d * 1.4) % far), s = i & 1 ? 1 : -1, p = at(x, (c - 0.35) * 620, cz + s * (190 + b * 620)); QR('box', p[0], p[1], p[2], R, 3 + v * 0.03, 1.6, 1.6, [0.7, 0.82, 1, 0.5 * Math.min(1, sp.t)], { add: true, lit: 0 }); } }
  // uzaklaşan istasyon
  if (sp.t > 0 && sp.off < 14000) { const p = at(-sp.off, sp.off * 0.02, 0); QR('rsHull', p[0], p[1], p[2], R, 1, 1, 1, O); QR('rsHullE', p[0], p[1], p[2], R, 1, 1, 1, O, { lit: 0 }); if (Math.sin(RMV.t * 5) > 0) { const b = at(540 - sp.off, RMG.H + 515, 380); bill(b[0], b[1], b[2], 260, [1, 0.2, 0.25, 0.8]); } }
}

/* ---------- iç mekân ---------- */
function rmDrawInside(cam, dt) {
  const t = RMV.t, X = RMV.tex, M = RMG, W1 = COL.white, ph = rmPh(), fly = ph === 'drift' || ph === 'load';
  GLX.ad = [0.8, 0.5, 0]; GLX.lc = [1, 1, 1]; { const n = Math.hypot(0.35, 0.86, 0.36); GLX.light[0] = 0.35 / n; GLX.light[1] = 0.86 / n; GLX.light[2] = 0.36 / n; }
  const st = (m, tex, lit) => QR(m, 0, 0, 0, RM_I3, 1, 1, 1, W1, tex ? { tex } : lit === 0 ? { lit: 0 } : null);
  if (!fly) { st('rmWalls', X.wall); st('rmFloor', X.floor); st('rmProps'); st('rmEm', null, 0); }
  st('rcHallW', X.wall); st('rcHallF', X.floor);
  st('rcWalls', X.wall); st('rcFloor', X.floor); st('rcProps'); st('rcEm', null, 0);
  // kapı kanatları
  { const o = easeIO(RM.door) * 74, cy = (M.dy0 + M.dy1) / 2, x = M.cx0 - 16, I2 = rotMat(Math.PI, 0, 0, new Array(9)); QR('rcDoor', x, 0, cy + o, RM_I3, 1, 1, 1, W1); QR('rcDoor', x, 0, cy - o, I2, 1, 1, 1, W1); }
  const gls = (a, x, h, z, w, hh) => Q('rmQ', x, h, z, a, 0, 1, hh, w, [0.5, 0.8, 1, 0.05], { add: true, lit: 0 });
  gls(Math.PI, M.cx1 - 1, 105, 380, 260, 94); for (const y of [M.cy0 + 1, M.cy1 - 1]) gls(Math.PI / 2, 1370, 105, y, 240, 86);
  if (!fly) {
    for (const w of RM_WIN_S) gls(-Math.PI / 2, (w[0] + w[1]) / 2, 120, M.D - 1, w[1] - w[0], 116);
    QR('rmQ', 560, 150, 11, rotMat(Math.PI / 2, 0, 0, new Array(9)), 1, 131, 480, W1, { tex: X.board, lit: 0 });
    Q('rmQ', 560, 60, 45, Math.PI / 2, 0.5, 1, 32, 96, [0.5, 1, 0.95, 0.9], { tex: X.board, lit: 0 });
    for (let i = 0; i < 4; i++) { const fl = 0.92 + 0.08 * Math.sin(t * 9 + i * 2); Q('rmQ', 58, 95, 132 + i * 140, 0, 0.14, 1, 56, 56, [fl, fl, fl, 1], { tex: RMV.arcS[i].tex, lit: 0 }); const mg = 0.85 + 0.15 * Math.sin(t * 3 + i); Q('rmQ', 67, 139, 132 + i * 140, 0, 0, 1, 18, 56, [mg, mg, mg, 1], { tex: RMV.arcS[i].mt, lit: 0 }); }
    // holo masa: dönen gezegen + halkalar
    Q('cone', 560, 84, 392, 0, Math.PI, 104, 88, 104, [0.1, 0.9, 0.85, 0.07], { add: true, lit: 0 }); QR('rsPlanet', 560, 92 + Math.sin(t * 1.2) * 2, 392, rotMat(t * 0.5, 0.2, 0, new Array(9)), 50, 50, 50, [0.4, 1, 0.95, 0.55], { tex: X.planet, add: true, lit: 0 });
    for (let i = 0; i < 2; i++) Q('ring', 560, 92, 392, t * (0.8 - i * 1.7), 0.35 - i * 0.9, 76 + i * 14, 1, 76 + i * 14, [0.3, 1, 0.9, 0.7], { add: true, lit: 0 });
    // kapsül kapısının üstündeki lamba: kapalı kırmızı, açık yeşil
    const op = ph === 'board', k = op ? 0.6 + 0.4 * Math.sin(t * 8) : 0.7; Q('box', M.W - 14, M.dh + 34, 380, 0, 0, 8, 12, 90, op ? [0.2, k, 0.35, 1] : [k, 0.14, 0.18, 1], { lit: 0 });
    if (op) for (let i = 0; i < 5; i++) { const q = ((t * 1.6 - i * 0.2) % 1 + 1) % 1; Q('box', 760 + i * 70, 1.4, 380, 0, 0, 30, 0.8, 40, [1, 0.8, 0.3, 0.55 * q], { add: true, lit: 0 }); }
  } else { // kapalı kapının arkası uzay: motor parıltısı
    const f = 0.7 + 0.3 * Math.sin(t * 31); Q('sphere', M.cx0 - 60, 70, 380, 0, 0, 60, 60 * f, 90, [0.3, 0.7, 1, 0.4], { add: true, lit: 0 });
  }
  // oyuncular
  const me = RM.me, all = Object.values(RM.P).filter(p => p.got); if (RMV.third) all.push(me);
  for (const p of all) {
    if (p !== me && Math.hypot(p.x - cam[0], p.y - cam[2]) < 14) continue;
    drawCharacter(p, 'ally', 1, false, t);
    if (!p.jz) Q('disc', p.x, 0.9, p.y, 0, 0, 34, 1, 34, [0, 0, 0, 0.3], { lit: 0 });
  }
}
function rmRender(dt) {
  if (!GLX.ok || !RM.me) return;
  rmBuild(); RMV.t += dt; rmBoard(); rmArcScreens();
  const cam = rmCamera(dt), asp = W / H, nt = TOD.night, ad = GLX.ad, lc = GLX.lc; TOD.night = false; GLX.hl[3] = 0;
  GLX.fog[0] = 1e5; GLX.fog[1] = 2e5; GLX.fogCol[0] = 0.01; GLX.fogCol[1] = 0.015; GLX.fogCol[2] = 0.03;
  try {
    glBeginFrame([0.008, 0.012, 0.028]); glSetCamera(cam[0], cam[1], cam[2], cam[3], cam[4], camFovY(asp, false), asp);
    rmDrawSpace(cam); glFlush(); GLX.oq.length = 0; GLX.tq.length = 0; GLX.pn = 0;
    rmDrawInside(cam, dt); glFlush();
  } finally { TOD.night = nt; GLX.ad = ad; GLX.lc = lc; }
}

/* ---------- HUD ---------- */
/* worldToScreen'in iki katlı harita kaydırması olmayan hâli */
function rmW2S(x, h, y) { const m = GLX.vp, w = m[3] * x + m[7] * h + m[11] * y + m[15]; if (w <= 1) return null; return [((m[0] * x + m[4] * h + m[8] * y + m[12]) / w * 0.5 + 0.5) * W, (1 - ((m[1] * x + m[5] * h + m[9] * y + m[13]) / w * 0.5 + 0.5)) * H, w]; }
function rmHud(dt) {
  if (ctx.reset) ctx.reset(); ctx.setTransform(HUD_DPR, 0, 0, HUD_DPR, 0, 0); ctx.clearRect(0, 0, W, H);
  if (!RM.me) return;
  const k = hudScale(), W0 = W, H0 = H; if (k !== 1) { HUD_K = k; W = W0 / k; H = H0 / k; ctx.setTransform(HUD_DPR * k, 0, 0, HUD_DPR * k, 0, 0); }
  try { rmHudIn(dt); } finally { W = W0; H = H0; HUD_K = 1; }
}
function rmTalk(id) { const me = id === G.myId; if (me) return VC.talking; const v = ((NET.mode === 'host' ? NET.vs : NET.lobby && NET.lobby.vs) || {})[id]; return !!(v && v.vt && !sfVoiceOff(id)); }
function rmTag(p, name) {
  const s = rmW2S(p.x, P_TOP + 16 + (p.jz || 0), p.y); if (!s) return;
  const x = s[0], y = s[1], d = s[2], z = Math.round(clamp(15 - d / 110, 9, 14)), ad = rmIsAdmin(p.id), tk = rmTalk(p.id);
  ctx.font = 'bold ' + z + 'px ' + FONT; const w = ctx.measureText(name).width + (tk ? z + 8 : 0) + 14;
  panel(x - w / 2, y - z * 0.8, w, z * 1.6, 0.66); if (tk) { ctx.fillStyle = '#3ef17a'; ctx.fillRect(x - w / 2, y + z * 0.8 - 2, w, 2); }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = ad ? PAL.gold : p.rb ? PAL.dim : PAL.white; ctx.fillText((tk ? '🎤 ' : '') + name, x, y);
  if (ad) txt(RM.sp ? '★ SEN' : '★ ODA ADMİNİ', x, y - z * 1.5, Math.max(8, z - 4), PAL.gold, 'center');
  if (p._emo) txt(EMOTES[p._emo.e].e, x, y - z * (ad ? 3 : 2), 20, PAL.white, 'center');
}
function rmHudIn(dt) {
  const ph = rmPh(), t = rmT(), me = RM.me, dim = !rmWalk(), top = IS_TOUCH ? 8 : 12;
  for (const id in RM.P) { const p = RM.P[id]; if (p.got) rmTag(p, (p.ct ? '[' + p.ct + '] ' : '') + p.name); }
  if (RMV.third && me._emo) { const s = rmW2S(me.x, P_TOP + 18 + (me.jz || 0), me.y); if (s) txt(EMOTES[me._emo.e].e, s[0], s[1], 24, PAL.white, 'center'); }
  if (dim && UI.screen !== 'scr-select') { ctx.fillStyle = 'rgba(8,13,20,0.5)'; ctx.fillRect(0, 0, W, H); }
  if (dim) return;
  // üstte: oda kodu / evre
  const cx = W / 2; let a = '', b = '', col = PAL.white;
  if (ph === 'board') { a = rmInCaps(me.x, me.y) ? 'DİĞERLERİ BEKLENİYOR' : 'KAPSÜLE GİR!'; b = tl('Kapsülde') + ' ' + RM.n[0] + ' / ' + RM.n[1] + ' · ' + tl('kapı kapanıyor:') + ' ' + Math.max(0, Math.ceil(RM_T.board - t)); col = PAL.gold; }
  else if (ph === 'close') { a = 'KAPI KAPANIYOR'; b = 'Tutunun, kalkıyoruz'; col = PAL.red; }
  else if (ph === 'drift') { a = 'UZAYDA SÜRÜKLENİYORSUNUZ'; b = RM.pend && RM.sp && !IS_TOUCH ? '[BOŞLUK] ATLA' : RM.pend && RM.sp ? 'Atlamak için ZIPLA düğmesine dokun' : 'Savaş alanına yaklaşılıyor…'; col = PAL.teal; }
  else if (RM.sp) { a = 'TEK OYUNCULU ODA'; b = 'Kuralları terminalden ayarla, hazır olunca başlat'; }
  else { const L = NET.lobby || { players: [] }; a = tl('ODA KODU') + ': ' + (L.code || NET.code || ''); const h = L.players.find(q => q.id === hostId()); b = L.players.length + ' ' + tl('oyuncu') + ' · ' + tl('Oda admini') + ': ' + (h ? h.name : '') + (L.pub ? ' · 🌐' : ''); }
  ctx.font = 'bold 17px ' + FONT; const wa = ctx.measureText(tl(a)).width; ctx.font = 'normal 12px ' + FONT; const w = Math.max(wa, ctx.measureText(tl(b)).width) + 36;
  panel(cx - w / 2, top, w, 46, 0.78); ctx.fillStyle = col; ctx.fillRect(cx - w / 2, top, w, 2); txt(a, cx, top + 17, 17, col, 'center'); txt(b, cx, top + 35, 12, PAL.dim, 'center', 'normal');
  if (NET.lobby && NET.lobby.pub && ph === 'idle') { const e = $('lbPub').textContent; if (e) txt(e, cx, top + 60, 12, PAL.teal, 'center', 'normal'); }
  drawCenterMsgs(dt);
  // kapsül yön oku
  if (ph === 'board' && !rmInCaps(me.x, me.y)) { const s = rmW2S(RMG.W, 120, 380); if (s) { txt('▼', s[0], s[1] - 26 + Math.sin(RMV.t * 6) * 5, 24, PAL.gold, 'center'); txt('KAPSÜL', s[0], s[1] - 48, 13, PAL.gold, 'center'); } }
  // ilk girişte: başlatılan yer (terminal) işaretlenir
  if (ph === 'idle' && rmHostSide() && !RM.seen && Math.hypot(me.x - 560, me.y - 60) > 120) { const s = rmW2S(560, 78, 46); if (s) { txt('▼', s[0], s[1] - 14 + Math.sin(RMV.t * 5) * 4, 20, PAL.teal, 'center'); txt('KURALLAR VE BAŞLAT', s[0], s[1] - 34, 12, PAL.teal, 'center'); } }
  // etkileşim ipucu
  const u = rmNear(); RM.near = u;
  if (u) {
    const s = u.k === 'term' ? (rmHostSide() ? '[F] ODA KURALLARI' : '[F] ODA KURALLARINI GÖR') : u.k === 'arc' ? '[F] ' + tl(ARC_G[u.i].n) : '[F] ' + (RM.P[u.id] ? RM.P[u.id].name : '');
    ctx.font = 'bold 15px ' + FONT; const q = ctx.measureText(kbHintFix(tl(s))).width + 34, y = H * (IS_TOUCH ? 0.6 : 0.68); panel(cx - q / 2, y, q, 34, 0.86); ctx.fillStyle = PAL.teal; ctx.fillRect(cx - q / 2, y, 3, 34); txt(s, cx, y + 17, 15, PAL.white, 'center');
  }
  // sohbetin son satırları
  if (!RM.sp) { const L = (NET.lchat || []).slice(-5), y0 = H - (IS_TOUCH ? 190 : 96) - L.length * 17; L.forEach((m, i) => { ctx.font = 'normal 12px ' + FONT; const n = m.n + ': ', s = sfShow(m.m); const nw = ctx.measureText(n).width, ww = nw + ctx.measureText(s).width; panel(12, y0 + i * 17 - 8, Math.min(ww, 420) + 12, 17, 0.45); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = PAL.teal; ctx.fillText(n, 18, y0 + i * 17, 420); ctx.fillStyle = PAL.white; ctx.fillText(s, 18 + nw, y0 + i * 17, Math.max(40, 420 - nw)); }); }
  if (!IS_TOUCH || padOn()) {
    const h = padOn() ? tl('SOL ÇUBUK') + ': ' + tl('YÜRÜ') + ' · ↓: ' + tl('KULLAN') + ' · ✕: ' + tl('ZIPLA') + ' · △: ' + tl('KAMERA') + ' · □: EMOTE · OPTIONS: ' + tl('ODA KURALLARI')
      : 'WASD: ' + tl('YÜRÜ') + ' · [' + kbLabel('use') + '] ' + tl('KULLAN') + ' · [ESC] ' + tl('ODA KURALLARI') + ' · [' + kbLabel('cam') + '] ' + tl('KAMERA') + ' · [1–6] EMOTE' + (RM.sp ? '' : ' · [' + kbLabel('voice') + '] ' + tl('BAS-KONUŞ') + ' · [' + kbLabel('chat') + '] ' + tl('SOHBET'));
    ctx.font = 'normal 12px ' + FONT; const q = ctx.measureText(h).width + 24; panel(cx - q / 2, H - 34, q, 24, 0.6); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = PAL.dim; ctx.fillText(h, cx, H - 22);
    if (!isLocked() && !padOn() && !G.freeMouse) txt('Bakmak için ekrana tıkla', cx, H - 50, 12, PAL.gold, 'center', 'normal');
  }
  if (VC.talking) txt('🎤 KONUŞUYORSUN', 18, H - 22, 13, '#3ef17a');
}
/* ana döngü (08_ui frame): oda açıkken menü arka planının yerine */
function rmFrame(dt) {
  rmSyncRoster(); rmMove(dt); rmRender(dt); rmHud(dt); if (ARC.on) arcFrame(dt); rmHum();
}
/* kapsül uğultusu */
function rmHum() {
  const c = AU.ctx, on = (rmPh() === 'drift' || rmPh() === 'close') && RM.on && AU.enabled; if (!c) return;
  if (on && !RMV.hum) { try { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = AU.noiseBuf; s.loop = true; f.type = 'lowpass'; f.frequency.value = 130; g.gain.value = 0.0001; s.connect(f); f.connect(g); g.connect(AU.bus('f')); s.start(); g.gain.setTargetAtTime(0.5, c.currentTime, 0.6); g.gain.setTargetAtTime(0.16, c.currentTime + 3, 1.2); RMV.hum = { s, g }; } catch (e) { } }
  else if (!on && RMV.hum) { const h = RMV.hum; RMV.hum = null; try { h.g.gain.setTargetAtTime(0.0001, c.currentTime, 0.2); h.s.stop(c.currentTime + 1); } catch (e) { } }
}
