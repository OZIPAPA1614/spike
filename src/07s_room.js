/* =====================================================================
   07s · 3B LOBİ ODASI (çizim): istasyon odası, kalkış kapsülü, uzay (yıldızlar, gezegen, göktaşları, uzaklaşan istasyon), oda HUD'ı.
        Harita / S gerekmez: kendi meshleri (rmB… ilk girişte bir kez), iki geçişte çizilir — önce uzay (sert güneş ışığı), sonra iç mekân.
        Kapsül sabittir; sürüklenirken uzay onun çevresinde kayar ve döner (rmSpace).
   ===================================================================== */
const RMV = { built: false, tex: {}, bSig: '', bT: 0, t: 0, arcS: [], camK: 1, shake: 0, hum: null, dk: -1 };
const RM_I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];

/* ---------- meshler ---------- */
/* delikli duvar: eksen 'x' (x = pos düzlemi, a = y) ya da 'y' (y = pos, a = x); n: normalin yönü (±1); delikler [a0, a1, h0, h1] */
function rmWall(g, ax, pos, a0, a1, h0, h1, n, holes, col, uvk) {
  const A = [a0, a1], Hs = [h0, h1]; for (const q of holes) { A.push(q[0], q[1]); Hs.push(q[2], q[3]); }
  for (let a = a0; a < a1; a += 140) A.push(a); Hs.push(h0 + (h1 - h0) * 0.5);
  const u = L => [...new Set(L)].filter(v => v >= L[0] && v <= L[1]).sort((p, q) => p - q), as = u(A), hs = u(Hs), K = uvk || 1 / 170;
  const shade = h => { const f = (h - h0) / (h1 - h0), k = 0.88 + 0.13 * Math.sin(Math.min(1, f * 1.15) * Math.PI * 0.62); return [col[0] * k, col[1] * k, col[2] * k]; };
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
const RM_NL = [[400, 60, 'y'], [870, 60, 'y'], [300, RMG.D - 60, 'y'], [815, RMG.D - 60, 'y'], [RMG.W - 60, 150, 'x'], [RMG.W - 60, 620, 'x'], [60, 82, 'x']]; // gece lambaları (x, y, duvar ekseni)
/* duvar tabelaları: a bakış yönü (rmQ +X'e bakar), w × h boyut, f çerçeve; yazılar rmSigns() */
const RM_SIGNS = [
  { x: 2.4, y: 190, z: 342, a: 0, w: 190, h: 30, n: 'ARCADE', c: '#2f9fe0' },
  { x: RMG.W - 14.6, y: RMG.dh + 48, z: 380, a: Math.PI, w: 150, h: 26, n: 'KAPSÜL', c: '#e7a92c', i: '▲' },
  { x: 98, y: 128, z: 2.6, a: Math.PI / 2, w: 96, h: 120, f: 1, p: 0 }, { x: RMG.W - 2.6, y: 128, z: 225, a: Math.PI, w: 96, h: 120, f: 1, p: 1 }, { x: RMG.W - 2.6, y: 128, z: 680, a: Math.PI, w: 96, h: 120, f: 1, p: 2 }
];
function rmBuild() {
  if (RMV.built || !GLX.ok) return; RMV.built = true;
  /* beyaz, ferah istasyon (hastane paleti: beyaz, açık gri, nane, gök mavisi); koridor değil, geniş salon */
  const M = RMG, st = [0.99, 1, 1.01], wh = [0.95, 0.97, 0.985], dk = [0.2, 0.25, 0.31], gr = [0.62, 0.68, 0.73], lg = [0.82, 0.87, 0.9], mint = [0.5, 0.84, 0.77], sky = [0.42, 0.7, 0.9], teal = [0.12, 0.89, 0.81], gold = [0.96, 0.77, 0.32], red = [1, 0.27, 0.33], mid = [0.7, 0.76, 0.81];
  let W = GB(), F = GB(), P = GB(), E = GB(), L = GB();
  // ---- ODA kabuğu ----
  rmWall(W, 'y', 0, 0, M.W, 0, M.H, 1, [[RMW.d0, RMW.d1, 0, RMW.dh]], st); // yaşam kanadının kapısı (07w)
  rmWall(W, 'y', M.D, 0, M.W, 0, M.H, -1, RM_WIN_S, [1.12, 1.13, 1.14]);
  rmWall(W, 'x', 0, 0, M.D, 0, M.H, 1, [[614, 730, 0, RMW.dh]], st); // güney koridoru (batı kanadı 07wa)
  rmWall(W, 'x', M.W, 0, M.D, 0, M.H, -1, [[M.dy0, M.dy1, 0, M.dh]], [1.12, 1.13, 1.14]);
  rmFlat(F, 0, 0, M.W, M.D, 0, 1, [0.93, 0.95, 0.96]); rmFlat(W, 0, 0, M.W, M.D, M.H, -1, [1.2, 1.22, 1.24]);
  for (const w of RM_WIN_S) { rmFrame4(P, 'y', M.D, w[0], w[1], w[2], w[3], 9, 8, lg); rmBx(P, w[0] - 14, w[2] - 14, M.D - 22, w[1] + 14, w[2] - 9, M.D, wh); } // pencere + denizlik
  // süpürgelik, tutunma korkuluğu, nane + mavi duvar bandı (kapı, terminal ve makineler dışında)
  rmBx(P, 0, 0, 0, RMW.d0 - 12, 13, 4, gr); rmBx(P, RMW.d1 + 12, 0, 0, M.W, 13, 4, gr); rmBx(P, 0, 0, M.D - 4, M.W, 13, M.D, gr); rmBx(P, 0, 0, 0, 4, 13, 602, gr); rmBx(P, 0, 0, 742, 4, 13, M.D, gr); rmBx(P, M.W - 4, 0, 0, M.W, 13, M.dy0 - 14, gr); rmBx(P, M.W - 4, 0, M.dy1 + 14, M.W, 13, M.D, gr);
  const band = (h0, h1, c, d, G) => { rmBx(G, 0, h0, 0, RMW.d0 - 12, h1, d, c); rmBx(G, 820, h0, 0, M.W, h1, d, c); rmBx(G, 0, h0, M.D - d, M.W, h1, M.D, c); rmBx(G, 0, h0, 0, d, h1, 602, c); rmBx(G, M.W - d, h0, 0, M.W, h1, M.dy0 - 16, c); rmBx(G, M.W - d, h0, M.dy1 + 16, M.W, h1, M.D, c); };
  band(30, 45, mint, 0.8, P); band(47, 50, sky, 0.8, P);
  const rail = (x0, y0, x1, y1) => { const X = x1 > x0; rmBx(P, x0, 36, y0, x1, 41, y1, wh); for (let i = 0; i <= 4; i++) { const q = i / 4; X && y1 - y0 < 8 ? rmBx(P, lerp(x0 + 6, x1 - 8, q), 35, Math.min(y0, y0 < 100 ? 0 : y0), lerp(x0 + 6, x1 - 8, q) + 3, 38, Math.max(y1, y0 < 100 ? y1 : M.D), gr) : rmBx(P, Math.min(x0, x0 < 100 ? 0 : x0), 35, lerp(y0 + 6, y1 - 8, q), Math.max(x1, x0 < 100 ? x1 : M.W), 38, lerp(y0 + 6, y1 - 8, q) + 3, gr); } };
  rail(26, 7, 150, 10); rail(M.W - 10, 40, M.W - 7, M.dy0 - 40); rail(M.W - 10, M.dy1 + 40, M.W - 7, 690); // korkuluk: kuzey-batı ve doğu duvarı
  // tavan: ince kasetler, büyük ışık panelleri, hava ızgaraları
  for (const x of [190, 375, 560, 745, 930]) rmBx(P, x - 5, M.H - 7, 0, x + 5, M.H, M.D, lg);
  for (const y of [285, 475]) rmBx(P, 0, M.H - 6, y - 4, M.W, M.H, y + 4, lg);
  for (const y of [190, 380, 570]) for (const x of [97, 282, 468, 652, 838, 1025]) { rmBx(L, x - 64, M.H - 6, y - 26, x + 64, M.H - 3, y + 26, [1, 1, 1]); rmBx(P, x - 69, M.H - 4, y - 31, x + 69, M.H - 0.5, y + 31, lg); for (const k of [-21, 21]) rmBx(P, x + k - 0.7, M.H - 6.6, y - 26, x + k + 0.7, M.H - 5, y + 26, lg); }
  for (const [x, y] of [[282, 60], [838, 60], [282, 700], [838, 700]]) { rmBx(P, x - 26, M.H - 4, y - 26, x + 26, M.H, y + 26, lg); for (let i = 0; i < 6; i++) rmBx(P, x - 22, M.H - 5.4, y - 21 + i * 8, x + 22, M.H - 4, y - 18 + i * 8, gr); }
  for (const [x, y] of [[190, 285], [560, 285], [930, 285], [190, 475], [930, 475]]) { gAppend(P, 'cylLo', x, M.H - 9, y, 0, 16, 5, 16, wh); gAppend(E, 'sphLo', x, M.H - 12, y, 0, 3.4, 3.4, 3.4, red); } // duman dedektörleri
  // köşe sütunları (yuvarlatılmış) + yatay ışık şeridi
  for (const [x, y] of [[0, 0], [M.W, 0], [0, M.D], [M.W, M.D]]) gAppend(P, 'cyl', x, M.H / 2, y ? y : 7, 0, 44, M.H, 44, wh); // kuzeydekiler yaşam kanadına taşmasın
  rmBx(E, 0, M.H - 22, 0, M.W, M.H - 19, 2, [0.62, 0.95, 0.92]); rmBx(E, 0, M.H - 22, 0, 2, M.H - 19, M.D, [0.62, 0.95, 0.92]); rmBx(E, 0, M.H - 22, M.D - 2, M.W, M.H - 19, M.D, [0.62, 0.95, 0.92]); rmBx(E, M.W - 2, M.H - 22, 0, M.W, M.H - 19, M.D, [0.62, 0.95, 0.92]);
  // zemin: hastane yönlendirme çizgileri — nane: kurallar ekranı, mavi: arcade, sarı: kapsül (ortada birleşir)
  const ln = (x0, y0, x1, y1, c) => rmBx(F, Math.min(x0, x1) - 3, 0, Math.min(y0, y1) - 3, Math.max(x0, x1) + 3, 0.5, Math.max(y0, y1) + 3, c), LM = [0.3, 0.78, 0.68], LB = [0.3, 0.6, 0.9], LG = [0.98, 0.78, 0.3];
  ln(560, 92, 560, 300, LM); ln(150, 342, 440, 342, LB); ln(150, 342, 150, 132, LB); ln(150, 342, 150, 552, LB); for (let i = 0; i < 4; i++) ln(96, 132 + i * 140, 150, 132 + i * 140, LB);
  ln(680, 352, 1100, 352, LG); ln(680, 408, 1100, 408, LG);
  gAppend(F, 'cyl', 560, 0.4, 150, 0, 30, 0.8, 30, LM);
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) gAppend(E, 'box', 760 + i * 70, 0.7, 380 + s * 8, s * -0.7, 26, 0.8, 5, gold);
  gAppend(F, 'cyl', 560, 0.35, 392, 0, 236, 0.7, 236, [0.8, 0.92, 0.9]); gAppend(F, 'cyl', 560, 0.5, 392, 0, 222, 0.7, 222, [0.95, 0.97, 0.98]);
  // ---- kurallar terminali + büyük ekran çerçevesi ----
  rmBx(P, 302, 74, 0, 818, 226, 6, wh); rmBx(P, 310, 82, 0, 810, 218, 10, dk); rmBx(E, 312, 80, 10, 808, 82, 12, teal);
  rmBx(P, 498, 0, 26, 622, 42, 66, wh); rmBx(P, 490, 42, 20, 630, 48, 74, gr); rmBx(P, 498, 12, 66, 622, 15, 67, mint); gAppend(P, 'box', 560, 56, 40, Math.PI / 2, 8, 40, 104, dk, -0.5);
  rmBx(E, 500, 4, 66, 620, 7, 68, teal);
  // ---- arcade makineleri (batı duvarı, doğuya bakar): beyaz gövde, renkli kenar ----
  [[0.95, 0.35, 0.72], [0.25, 0.62, 0.98], [1, 0.56, 0.2], [0.28, 0.8, 0.45]].forEach((c, i) => {
    const y = 132 + i * 140, a = 30;
    rmBx(P, 12, 0, y - a, 70, 58, y + a, wh); rmBx(P, 12, 58, y - a, 52, 128, y + a, [0.16, 0.2, 0.26]); rmBx(P, 12, 128, y - a, 66, 150, y + a, wh); rmBx(P, 70, 8, y - a + 2, 70.8, 14, y + a - 2, c);
    for (const s of [-1, 1]) { rmBx(P, 10, 0, y + s * a - 2, 72, 152, y + s * a + 2, c.map(v => v * 0.8 + 0.12)); rmBx(E, 70, 2, y + s * a - 1, 73, 150, y + s * a + 1, c); }
    gAppend(P, 'box', 66, 62, y, 0, 26, 4, 56, dk, 0.25); gAppend(P, 'cylLo', 64, 70, y - 14, 0, 2.5, 12, 2.5, [0.8, 0.8, 0.85]); gAppend(E, 'sphLo', 64, 77, y - 14, 0, 7, 7, 7, red);
    for (let k = 0; k < 3; k++) gAppend(E, 'cylLo', 66, 66.5, y + 2 + k * 9, 0, 5.5, 3, 5.5, [gold, teal, red][k]);
    rmBx(P, 70, 18, y - 8, 71.5, 34, y + 8, gr); rmBx(E, 71.5, 24, y - 1, 72, 30, y + 1, gold);
    gAppend(F, 'cylLo', 96, 0.4, y, 0, 46, 0.8, 46, [0.86, 0.93, 0.97]);
  });
  // ---- holo masa ----
  gAppend(P, 'cyl', 560, 14, 392, 0, 84, 28, 84, lg); gAppend(P, 'cyl', 560, 34, 392, 0, 130, 12, 130, wh); gAppend(P, 'cyl', 560, 30, 392, 0, 132, 2.4, 132, mint); gAppend(E, 'cyl', 560, 40.5, 392, 0, 108, 1.4, 108, [0.08, 0.5, 0.5]);
  // ---- güney banklar: beyaz ayak, nane minder, sırt, aralarında sehpa ----
  rmBx(P, 362, 0, 712, 758, 22, 746, lg); rmBx(P, 360, 22, 708, 760, 30, 748, mint); for (const x of [458, 560, 662]) rmBx(P, x - 1.5, 22, 707, x + 1.5, 31, 748, wh); for (const x of [372, 748]) rmBx(P, x - 3, 0, 709, x + 3, 22, 747, gr);
  // ---- bitkiler, acil durum dolabı, su sebili, ilk yardım sedyesi değil: tekerlekli malzeme arabası ----
  for (const [x, y] of [[40, 34], [1058, 700]]) { gAppend(P, 'cylLo', x, 14, y, 0, 44, 28, 44, wh); gAppend(P, 'cylLo', x, 24, y, 0, 45, 4, 45, mint); gAppend(P, 'cylLo', x, 28, y, 0, 38, 1, 38, [0.35, 0.26, 0.2]); for (let i = 0; i < 12; i++) { const a = i * 0.7; gAppend(P, 'cone', x + Math.cos(a) * 11, 50 + (i % 3) * 9, y + Math.sin(a) * 11, a, 11, 60, 4, [0.2, 0.58 + (i % 3) * 0.08, 0.3], -0.35); } }
  rmBx(P, 1006, 0, 30, 1094, 60, 116, wh); rmBx(P, 1005, 18, 116, 1095, 20, 116.8, gr); rmBx(P, 1005, 38, 116, 1095, 40, 116.8, gr); for (const h of [10, 29, 50]) rmBx(P, 1042, h - 1, 116, 1058, h + 1.5, 118, gr); rmBx(P, 1016, 60, 40, 1066, 96, 92, lg); rmBx(P, 1018, 62, 92, 1064, 94, 92.8, sky); rmBx(E, 1066, 74, 52, 1067, 80, 80, teal);
  rmBx(P, 1072, 60, 44, 1088, 74, 60, mint); rmBx(P, 1074, 60, 68, 1088, 68, 82, [0.98, 0.72, 0.4]); // dolabın üstündeki kutular
  gAppend(P, 'cylLo', 960, 34, 60, 0, 44, 68, 44, wh); gAppend(P, 'cylLo', 960, 84, 60, 0, 34, 34, 34, [0.55, 0.8, 0.95]); gAppend(P, 'cylLo', 960, 69, 60, 0, 46, 3, 46, gr); rmBx(P, 954, 50, 81, 966, 54, 86, sky); gAppend(E, 'cylLo', 960, 26, 60, 0, 45, 3, 45, teal); // su sebili
  // duvar ayrıntıları: yeşil-beyaz ilk yardım dolabı, yangın tüpü, dezenfektan, priz kutuları, interkom
  rmBx(P, 880, 96, 0, 924, 140, 9, wh); rmBx(P, 898, 104, 9, 906, 132, 9.8, [0.2, 0.7, 0.45]); rmBx(P, 888, 114, 9, 916, 122, 9.8, [0.2, 0.7, 0.45]);
  rmBx(P, 838, 92, 0, 860, 122, 12, wh); rmBx(E, 844, 112, 12, 854, 116, 12.6, sky); rmBx(P, 844, 86, 3, 854, 92, 11, gr);
  gAppend(P, 'cylLo', 1104, 64, 610, 0, 17, 46, 17, [0.86, 0.2, 0.22]); gAppend(P, 'cylLo', 1104, 90, 610, 0, 7, 8, 7, dk); rmBx(P, 1112, 40, 596, M.W, 98, 624, wh);
  for (const [x, y, z] of [[M.W - 5, 170, 1], [M.W - 5, 560, 1], [0, 84, 0], [0, 598, 0]]) { rmBx(P, x, 78, y - 9, x + 5, 104, y + 9, wh); rmBx(E, z ? x - 0.6 : x + 5, 94, y - 5, z ? x : x + 5.6, 99, y + 5, teal); for (let i = 0; i < 3; i++) rmBx(P, z ? x - 0.5 : x + 5, 82 + i * 3, y - 5, z ? x : x + 5.5, 83.4 + i * 3, y + 5, gr); }
  // duvar saati (ibreler rmDrawInside'da) + tabela / afiş çerçeveleri
  gAppend(P, 'cyl', 950, 178, 2, Math.PI / 2, 46, 5, 46, gr, Math.PI / 2); gAppend(P, 'cyl', 950, 178, 3, Math.PI / 2, 41, 5, 41, [1, 1, 1], Math.PI / 2);
  for (const s of RM_SIGNS) if (s.f) { const w = s.w / 2 + 3, h = s.h / 2 + 3; s.a === 0 ? rmBx(P, 0, s.y - h, s.z - w, 2, s.y + h, s.z + w, gr) : s.a === Math.PI ? rmBx(P, M.W - 2, s.y - h, s.z - w, M.W, s.y + h, s.z + w, gr) : rmBx(P, s.x - w, s.y - h, s.z < 100 ? 0 : M.D - 2, s.x + w, s.y + h, s.z < 100 ? 2 : M.D, gr); }
  // ---- kapı çerçevesi, koridor ----
  for (const x of [M.W - 12, M.cx0 - 6]) { rmBx(P, x, 0, M.dy0 - 16, x + 18, M.dh + 18, M.dy0, mint); rmBx(P, x, 0, M.dy1, x + 18, M.dh + 18, M.dy1 + 16, mint); rmBx(P, x, M.dh, M.dy0, x + 18, M.dh + 18, M.dy1, mint); }
  rmBx(P, M.W - 14, 0, M.dy0 - 20, M.W, M.dh + 26, M.dy0 - 16, wh); rmBx(P, M.W - 14, 0, M.dy1 + 16, M.W, M.dh + 26, M.dy1 + 20, wh); rmBx(P, M.W - 14, M.dh + 18, M.dy0 - 20, M.W, M.dh + 26, M.dy1 + 20, wh);
  mkMesh('rmWalls', W); mkMesh('rmFloor', F); mkMesh('rmProps', P); mkMesh('rmEm', E); mkMesh('rmLamp', L);
  // cilalı zeminde tavan ışıklarının yansıması + pencere önü aydınlığı (toplamalı)
  { const g = GB(), fl = (x, y, a, b, k) => gquad(g, [x - a, 0.95, y - b], [x + a, 0.95, y - b], [x + a, 0.95, y + b], [x - a, 0.95, y + b], [0, 1, 0], [k, k, k], null, [0, 0, 1, 0, 1, 1, 0, 1]); for (const y of [190, 380, 570]) for (const x of [97, 282, 468, 652, 838, 1025]) fl(x, y, 84, 46, 1); mkMesh('rmGloss', g); }
  // akşam modu: duvar dibi gece lambaları (ışık havuzu + ampul)
  { const g = GB(), e = GB(); for (const [x, y, n] of RM_NL) { const c = [1, 0.82, 0.55]; gquad(g, [x - 95, 1.1, y - 95], [x + 95, 1.1, y - 95], [x + 95, 1.1, y + 95], [x - 95, 1.1, y + 95], [0, 1, 0], c, null, [0, 0, 1, 0, 1, 1, 0, 1]);
      const V = n === 'y' ? (a, h) => [x + a, h, y < 100 ? 1.4 : M.D - 1.4] : (a, h) => [x < 100 ? 1.4 : M.W - 1.4, h, y + a]; gquad(g, V(-80, -10), V(80, -10), V(80, 130), V(-80, 130), n === 'y' ? [0, 0, y < 100 ? 1 : -1] : [x < 100 ? 1 : -1, 0, 0], c, null, [0, 1, 1, 1, 1, 0, 0, 0]);
      n === 'y' ? rmBx(e, x - 14, 18, y < 100 ? 0 : M.D - 4, x + 14, 23, y < 100 ? 4 : M.D, [1, 0.86, 0.6]) : rmBx(e, x < 100 ? 0 : M.W - 4, 18, y - 14, x < 100 ? 4 : M.W, 23, y + 14, [1, 0.86, 0.6]); }
    mkMesh('rmNl', g); mkMesh('rmNlE', e); }
  // ---- KAPSÜL (+ koridor) ----
  W = GB(); F = GB(); P = GB(); E = GB();
  const cw = [0.99, 1, 1.01];
  rmWall(W, 'y', M.dy0, M.W, M.cx0, 0, M.dh, 1, [], cw); rmWall(W, 'y', M.dy1, M.W, M.cx0, 0, M.dh, -1, [], cw); rmFlat(F, M.W, M.dy0, M.cx0, M.dy1, 0.1, 1, [0.9, 0.93, 0.95]); rmFlat(W, M.W, M.dy0, M.cx0, M.dy1, M.dh, -1, [1.15, 1.17, 1.2]);
  mkMesh('rcHallW', W); mkMesh('rcHallF', F); W = GB(); F = GB();
  rmWall(W, 'x', M.cx0, M.cy0, M.cy1, 0, M.ch, 1, [[M.dy0, M.dy1, 0, M.dh]], cw);
  rmWall(W, 'x', M.cx1, M.cy0, M.cy1, 0, M.ch, -1, [RM_CWE], cw);
  rmWall(W, 'y', M.cy0, M.cx0, M.cx1, 0, M.ch, 1, [RM_CWN], cw); rmWall(W, 'y', M.cy1, M.cx0, M.cx1, 0, M.ch, -1, [RM_CWN], cw);
  rmFlat(F, M.cx0, M.cy0, M.cx1, M.cy1, 0, 1, [0.9, 0.93, 0.95]); rmFlat(W, M.cx0, M.cy0, M.cx1, M.cy1, M.ch, -1, [1.15, 1.17, 1.2]);
  rmFrame4(P, 'x', M.cx1, ...RM_CWE, 10, 10, lg); for (const y of [M.cy0, M.cy1]) { rmFrame4(P, 'y', y, ...RM_CWN, 9, 9, lg); const q = y === M.cy0 ? 1 : -1; rmBx(P, M.cx0, 30, Math.min(y, y + q * 0.8), M.cx1, 42, Math.max(y, y + q * 0.8), mint); rmBx(P, M.cx0, 44, Math.min(y, y + q * 0.8), M.cx1, 47, Math.max(y, y + q * 0.8), sky); rmBx(P, M.cx0, 0, Math.min(y, y + q * 4), M.cx1, 10, Math.max(y, y + q * 4), gr); }
  for (const a of [337, 423]) rmBx(P, M.cx1 - 5, RM_CWE[2], a - 4, M.cx1 + 5, RM_CWE[3], a + 4, lg);
  rmBx(P, 1512, 0, 302, 1558, 36, 458, wh); gAppend(P, 'box', 1526, 42, 380, 0, 40, 5, 152, dk, -0.35);
  for (let i = 0; i < 9; i++) gAppend(E, 'box', 1520 + (i % 3) * 8, 43.5 + (i % 3) * 3, 322 + i * 14.5, 0, 4, 2, 8, [teal, gold, red][i % 3], -0.35);
  for (const y of [M.cy0 + 18, M.cy1 - 18]) { rmBx(P, 1200, 0, y - 16, 1500, 20, y + 16, lg); rmBx(P, 1200, 20, y - 17, 1500, 27, y + 17, mint); for (let i = 1; i < 5; i++) rmBx(P, 1200 + i * 60 - 1.5, 20, y - 17.5, 1200 + i * 60 + 1.5, 28, y + 17.5, wh); } // yan koltuklar (üstünde durulabilir: yalnızca süs, çarpışma yok)
  for (const y of [M.cy0 + 70, M.cy1 - 70]) { rmBx(E, 1210, M.ch - 5, y - 7, 1530, M.ch - 2, y + 7, [1, 1, 1]); gAppend(P, 'cylLo', 1370, M.ch - 22, y, 0, 4, 330, 4, gr, Math.PI / 2); for (let i = 0; i < 5; i++) gAppend(P, 'box', 1240 + i * 65, M.ch - 32, y, 0, 3, 18, 8, mint); }
  rmBx(E, M.cx0 + 1, M.dh + 6, M.dy0 + 20, M.cx0 + 2, M.dh + 14, M.dy1 - 20, red);
  mkMesh('rcWalls', W); mkMesh('rcFloor', F); mkMesh('rcProps', P); mkMesh('rcEm', E);
  // kapı kanadı (yarım): x ekseni kalınlık, z genişlik; küçük camlı
  P = GB(); { const hw = (M.dy1 - M.dy0) / 2; rmBx(P, -5, 0, 0, 5, M.dh, hw, wh); rmBx(P, -6, 8, 8, 6, 14, hw - 8, mint); rmBx(P, -6, 30, 4, 6, 42, hw - 2, mint); rmBx(P, -6, M.dh - 20, 8, 6, M.dh - 14, hw - 8, sky); rmBx(P, -7, 48, 6, 7, 78, 9, gr); rmBx(P, -6.5, 64, hw - 30, 6.5, 100, hw - 8, [0.06, 0.08, 0.11]); }
  mkMesh('rcDoor', P);
  // ---- İSTASYONUN DIŞI (uzaklaşırken) ----
  P = GB(); E = GB(); const hl = [0.5, 0.53, 0.58];
  for (const b of RM_HULL) rmBx(P, b[0], b[1], b[2], b[3], b[4], b[5], hl.map(v => v * b[6])); rmBx(P, 200, M.H + 40, 200, 860, M.H + 150, 560, [0.42, 0.45, 0.5]); rmHullWest(P, E, hl); rmBx(P, 300, -170, 250, 760, -50, 510, [0.36, 0.39, 0.44]);
  gAppend(P, 'cyl', M.W + 22, 70, 380, 0, 230, 44, 230, gold.map(v => v * 0.7), Math.PI / 2); gAppend(P, 'cyl', M.W + 34, 70, 380, 0, 180, 30, 180, dk, Math.PI / 2);
  for (const s of [-1, 1]) { gAppend(P, 'box', 520, 120, 380 + s * 900, 0, 40, 30, 1100, dk); for (let i = 0; i < 4; i++) { gAppend(P, 'box', 520, 130, 380 + s * (640 + i * 210), 0, 620, 6, 190, [0.1, 0.16, 0.36]); for (let k = 0; k < 5; k++) gAppend(P, 'box', 280 + k * 120, 134, 380 + s * (640 + i * 210), 0, 4, 3, 190, [0.5, 0.55, 0.65]); } }
  for (let i = 0; i < 70; i++) { const a = _rnd(i * 3.9), b = _rnd(i * 7.3 + 1), c = _rnd(i * 5.1 + 2), k = 0.36 + 0.2 * c, col = [k, k * 1.05, k * 1.12], s = 14 + c * 46; if (i < 34) rmBx(P, 20 + a * 1060, M.H + 38, 20 + b * 700, 20 + a * 1060 + s, M.H + 46 + c * 22, 20 + b * 700 + s * 0.7, col); else if (i < 52) rmBx(P, 30 + a * 1040, -44 + b * 70, M.D - 2, 30 + a * 1040 + s, -30 + b * 70 + s * 0.3, M.D + 5 + c * 8, col); else rmBx(P, RMW.hx0 + a * 1100, RMW.rh + 28, RMW.ry0 + b * 560, RMW.hx0 + a * 1100 + s, RMW.rh + 36 + c * 16, RMW.ry0 + b * 560 + s, col); } // gövde ayrıntıları
  for (const [x, y] of [[180, 640], [960, 120]]) { gAppend(P, 'cylLo', x, M.H + 70, y, 0, 10, 70, 10, dk); gAppend(P, 'cone', x, M.H + 112, y, 0.6, 130, 34, 130, [0.7, 0.73, 0.78], 2.5); } rmBx(P, 60, 196, M.D, 1060, 204, M.D + 4, [0.3, 0.62, 0.56]);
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
  rmTextures(); rwBuild(); rxBuild(); // yaşam kanadı + karanlık oda (07w)
}
/* batı kanadının dışı: üst kat, köprü, iki katlı kapsül güvertesi (42 kapak), reaktör ve depo modülleri */
function rmHullWest(P, E, hl) {
  const X = RMX, c = k => hl.map(v => v * k), dk = [0.2, 0.22, 0.26], wa = [0.95, 0.85, 0.6], teal = [0.12, 0.89, 0.81], gold = [0.96, 0.77, 0.32], o = 16;
  rmBx(P, X.x0 + 90, 236, 800, -110, 262, 1110, c(0.8));
  rmBx(P, X.gx0 + 60, X.gh + 30, 20, X.gx1 - 60, X.gh + 84, 500, c(0.78)); rmBx(P, X.mx0 + 60, -22, -130, X.mx1 - 70, 16, 210, c(0.72)); rmBx(P, X.mx0 + 60, -22, 320, X.mx1 - 70, 4, 640, c(0.76));
  rmBx(P, X.x0, X.fd + 40, 120, -60, -40, 620, c(0.68)); for (const y of [40, 440]) gAppend(P, 'cyl', X.mx0 - 40, -150, y, 0, 190, 90, 190, dk, Math.PI / 2); for (const y of [40, 440]) gAppend(E, 'cyl', X.mx0 - 86, -150, y, 0, 140, 6, 140, [0.35, 0.8, 1], Math.PI / 2); // itki çanları
  for (const b of RM_BAY) { const z = b.y + b.s * 16; gAppend(P, 'cyl', b.x, b.h, z + b.s * 3, Math.PI / 2, 96, 10, 96, gold.map(v => v * 0.62), Math.PI / 2); gAppend(P, 'cyl', b.x, b.h, z + b.s * 5, Math.PI / 2, 82, 10, 82, dk, Math.PI / 2); gAppend(E, 'cyl', b.x, b.h, z + b.s * 7, Math.PI / 2, 58, 8, 58, [0.5, 0.78, 0.9], Math.PI / 2); rmBx(E, b.x - 6, b.h + 50, Math.min(z, z + b.s * 4), b.x + 6, b.h + 55, Math.max(z, z + b.s * 4), teal); }
  rmBx(E, X.x0 + 34, 46, 1156, -50, 150, 1158, wa); for (let i = 0; i < 8; i++) rmBx(P, X.x0 + 28 + i * 101, 40, 1156, X.x0 + 38 + i * 101, 156, 1161, c(0.7)); // köprünün büyük camı
  for (const [a, b] of [[-330, -20], [-760, -440]]) rmBx(E, a, 60, X.ry0 - o - 2, b, 160, X.ry0 - o, wa); rmBx(E, X.gx0 - o - 2, 10, -60, X.gx0 - o, 146, 580, wa);
  for (let i = 0; i < 60; i++) { const a = _rnd(i * 4.3 + 5), b = _rnd(i * 6.9 + 2), k = 0.36 + 0.2 * _rnd(i * 2.2), s = 16 + _rnd(i * 8.8) * 44, col = [k, k * 1.05, k * 1.12]; if (i < 26) rmBx(P, X.x0 + a * 740, 219, -600 + b * 1300, X.x0 + a * 740 + s, 226 + k * 22, -600 + b * 1300 + s * 0.8, col); else if (i < 44) rmBx(P, X.gx0 + a * 830, X.gh + 28, X.gy0 + b * 900, X.gx0 + a * 830 + s, X.gh + 36 + k * 20, X.gy0 + b * 900 + s, col); else { const y = -34 + b * 62; rmBx(P, X.x0 + a * 740, y, 755, X.x0 + a * 740 + s, y + 10, 1157 + k * 8, col); } }
  for (let i = 0; i < 22; i++) { const q = _rnd(i * 5.3 + 4), z = _rnd(i * 3.7 + 6); rmBx(E, X.mx0 + 30 + q * 420, X.fd + 10 + z * 170, X.gy1 + o, X.mx0 + 52 + q * 420, X.fd + 20 + z * 170, X.gy1 + o + 2, i % 4 ? wa : teal); }
  gAppend(P, 'cylLo', -1300, X.gh + 190, 260, 0, 12, 240, 12, dk); gAppend(E, 'sphLo', -1300, X.gh + 312, 260, 0, 30, 30, 30, [1, 0.27, 0.33]);
}
function _rnd(x) { const s = Math.sin(x * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }

/* ---------- dokular ---------- */
function rmTextures() {
  const X = RMV.tex, R = _prng(5);
  X.wall = mkTex(canvasOf(256, 256, (c, w, h) => { // beyaz duvar panelleri: ince derzler, hafif kabartma
    c.fillStyle = '#f3f6f8'; c.fillRect(0, 0, w, h); noiseFill(c, w, h, 500, 0.016);
    for (const [x, y, a, b] of [[0, 0, 128, 170], [128, 0, 128, 170], [0, 170, 256, 86]]) { const g = c.createLinearGradient(0, y, 0, y + b); g.addColorStop(0, 'rgba(255,255,255,0.75)'); g.addColorStop(1, 'rgba(120,150,170,0.10)'); c.fillStyle = g; c.fillRect(x + 2, y + 2, a - 4, b - 4); c.strokeStyle = 'rgba(120,140,155,0.55)'; c.lineWidth = 1.6; c.strokeRect(x + 1, y + 1, a - 2, b - 2); c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 1; c.strokeRect(x + 2.6, y + 2.6, a - 5, b - 5); c.fillStyle = 'rgba(140,158,172,0.55)'; for (const px of [x + 9, x + a - 9]) for (const py of [y + 9, y + b - 9]) { c.beginPath(); c.arc(px, py, 1.5, 0, TAU); c.fill(); } }
  }), true);
  X.floor = mkTex(canvasOf(256, 256, (c, w, h) => { // açık renk, cilalı karo
    c.fillStyle = '#e9eef0'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const x = i * 128, y = j * 128, g = c.createLinearGradient(x, y, x + 128, y + 128); g.addColorStop(0, (i + j) & 1 ? '#e3ebed' : '#f4f7f8'); g.addColorStop(1, (i + j) & 1 ? '#d6e1e3' : '#e6edef'); c.fillStyle = g; c.fillRect(x, y, 128, 128); }
    for (let i = 0; i < 620; i++) { c.fillStyle = ['rgba(120,145,155,0.20)', 'rgba(110,190,175,0.22)', 'rgba(255,255,255,0.6)', 'rgba(95,120,135,0.16)'][i % 4]; const z = 0.7 + R() * 1.7; c.beginPath(); c.ellipse(R() * w, R() * h, z, z * 0.6, R() * 3, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(135,155,168,0.75)'; c.lineWidth = 2; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) c.strokeRect(i * 128, j * 128, 128, 128);
  }), true);
  X.planet = mkTex(canvasOf(512, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); [['#e8f1f5', 0], ['#2f6f9f', 0.14], ['#1d5b8c', 0.5], ['#2c6d97', 0.86], ['#eef5f7', 1]].forEach(([a, b]) => g.addColorStop(b, a)); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const blob = (x, y, r, col) => { for (const ox of [-w, 0, w]) { c.fillStyle = col; c.beginPath(); for (let i = 0; i <= 18; i++) { const a = i / 18 * TAU, k = r * (0.65 + 0.5 * _rnd(x * 3.7 + (i % 18) * 5.1)); c[i ? 'lineTo' : 'moveTo'](x + ox + Math.cos(a) * k * 1.5, y + Math.sin(a) * k); } c.fill(); } };
    for (let i = 0; i < 17; i++) { const x = R() * w, y = 46 + R() * 160, r = 10 + R() * 30; blob(x, y, r, '#4d7a45'); blob(x + 4, y + 2, r * 0.6, '#8b7a48'); }
    c.globalAlpha = 0.5; for (let i = 0; i < 46; i++) { const x = R() * w, y = R() * h; c.fillStyle = '#fff'; for (const ox of [-w, 0, w]) { c.beginPath(); c.ellipse(x + ox, y, 14 + R() * 46, 2 + R() * 5, (R() - 0.5) * 0.3, 0, TAU); c.fill(); } } c.globalAlpha = 1;
  }));
  X.glow = glowTex(128, [[0, 1], [0.02, 1], [0.18, 0.55], [0.5, 0.14], [1, 0]]);
  RMV.bCv = canvasOf(1024, 280, () => { }); X.board = mkTex(RMV.bCv);
  RMV.sg = RM_SIGNS.map(q => { const cv = canvasOf(q.f ? 256 : 512, q.f ? 320 : 64, () => { }); return { cv, tex: mkTex(cv) }; });
  RMV.arcS = [0, 1, 2, 3].map(i => { const cv = canvasOf(128, 128, () => { }), mc = canvasOf(256, 64, () => { }); return { cv, tex: mkTex(cv), mc, mt: mkTex(mc), sig: '' }; });
}
function rmTexUp(tex, cv) { const gl = GLX.gl; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); texPut(cv); if ((cv.width & (cv.width - 1)) === 0 && (cv.height & (cv.height - 1)) === 0) gl.generateMipmap(gl.TEXTURE_2D); _boundTex = null; }

/* duvardaki ODA KURALLARI ekranı */
function rmRules() {
  const o = id => { const s = $(id), p = s && s.options[s.selectedIndex]; return p ? p.textContent : ''; };
  { const g = RM.sp ? $('spMode').value : NET.lobby && NET.lobby.cfg.mode; if (gvMode(g) && !(NET.lobby && NET.lobby.cfg.tn)) return { t: RM.sp ? 'TEK OYUNCULU' : 'ODA KODU  ' + (NET.lobby.code || NET.code || ''), r: [['MOD', MODE_NAMES[g]], ['BOT ZORLUĞU', RM.sp ? o('spDiff') : NET.lobby.cfg.diff]], p: RM.sp ? [RM.me ? { n: RM.me.name, a: 1 } : null].filter(Boolean) : NET.lobby.players.map(q => ({ n: nmT(q), a: q.id === hostId(), m: 0 })) }; } // hikâye (03p)
  if (RM.sp) { const m = modeOf($('spMode').value), solo = m === 'tr'; return { t: 'TEK OYUNCULU', r: [['MOD', MODE_NAMES[m]], ['HARİTA', m === 'pk' ? '5 PARKUR' : mapLabel(+$('spMap').value)], solo ? null : [$('spSizeL').textContent, m === 'w2' ? '2v2' : o('spSize')], solo ? null : ['BOT ZORLUĞU', o('spDiff')], m === 'bomb' ? ['RAUNT', $('spRounds').value] : null, ['AKŞAM MODU', evPref() ? 'AÇIK' : 'KAPALI']].filter(Boolean), p: [RM.me ? { n: RM.me.name, a: 1 } : null].filter(Boolean) }; }
  const L = NET.lobby; if (!L) return { t: '', r: [], p: [] }; const c = L.cfg, m = modeOf(c.mode), tn = TN_KINDS[c.tn];
  return { t: 'ODA KODU  ' + (L.code || NET.code || ''), r: [['MOD', tn ? 'TURNUVA' : c.rk && m === 'bomb' ? 'DERECELİ' : MODE_NAMES[m]], ['HARİTA', m === 'pk' ? '5 PARKUR' : mapLabel(c.map === undefined ? 0 : c.map)], ['TAKIM BOYUTU', m === 'dm' || m === 'pk' ? c.teamSize * 2 + ' kişi' : c.teamSize + 'v' + c.teamSize], ['BOT ZORLUĞU', c.diff], ['BOT DOLDURMA', c.fill ? 'AÇIK' : 'KAPALI'], ['TAKIM ATEŞİ', c.ff !== false ? 'AÇIK' : 'KAPALI'], ['AKŞAM MODU', c.ev ? 'AÇIK' : 'KAPALI'], m === 'bomb' && !tn ? ['RAUNT', c.rounds || 20] : null].filter(Boolean),
    p: L.players.map(q => ({ n: nmT(q), a: q.id === hostId(), m: q.team })) };
}
function rmBoard() {
  const now = performance.now(); if (now - RMV.bT < 250) return; RMV.bT = now;
  const d = rmRules(), sig = JSON.stringify(d) + LANG; if (sig === RMV.bSig) return; RMV.bSig = sig;
  const cv = RMV.bCv, c = cv.getContext('2d'), w = cv.width, h = cv.height, T = (s, x, y, z, col, al) => { c.font = 'bold ' + z + 'px ' + FONT; c.textAlign = al || 'left'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(tl(String(s)).toLocaleUpperCase(langLoc()), x, y); };
  c.fillStyle = '#071019'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(30,227,207,0.10)'; for (let y = 0; y < h; y += 6) c.fillRect(0, y, w, 1);
  c.fillStyle = 'rgba(30,227,207,0.16)'; c.fillRect(0, 0, w, 50); T('ODA KURALLARI', 22, 27, 28, '#1ee3cf'); T(d.t, w - 22, 27, 24, '#f5c451', 'right');
  const r = d.r; r.forEach((q, i) => { const x = 22 + Math.floor(i / 4) * 330, y = 82 + (i % 4) * 52; T(q[0], x, y - 11, 14, '#7f93a6'); T(q[1], x, y + 11, 23, '#eef4f8'); });
  c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(686, 66, 2, h - 84); T('OYUNCULAR', 706, 76, 15, '#7f93a6');
  d.p.slice(0, 10).forEach((q, i) => { const x = 706 + Math.floor(i / 5) * 160, y = 106 + (i % 5) * 34; c.font = 'bold 20px ' + FONT; c.textAlign = 'left'; c.fillStyle = q.a ? '#f5c451' : '#dfe8ef'; let n = q.n; while (n.length > 3 && c.measureText(n).width > (q.a ? 118 : 146)) n = n.slice(0, -1); c.fillText((q.a ? '★ ' : '') + n, x, y); });
  rmTexUp(RMV.tex.board, cv);
}
/* duvar tabelaları ve afişler (dile göre bir kez çizilir) */
const RM_POST = [['🧑‍🚀', 'KALKIŞTAN ÖNCE', 'SIKI TUTUN', '#2f9fe0'], ['🤝', 'TAKIMINA', 'SELAM VER', '#25b39a'], ['🚀', 'SIRADAKİ DURAK', 'SAVAŞ ALANI', '#e7a92c']];
function rmSigns() {
  if (RMV.sgL === LANG) return; RMV.sgL = LANG;
  RM_SIGNS.forEach((q, i) => {
    const { cv, tex } = RMV.sg[i], c = cv.getContext('2d'), w = cv.width, h = cv.height, T = (s, x, y, z, col, mw) => { c.font = 'bold ' + z + 'px ' + FONT; c.fillStyle = col; c.fillText(s, x, y, mw); }, U = s => tl(s).toLocaleUpperCase(langLoc());
    c.clearRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle';
    if (!q.f) { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = q.c; c.fillRect(0, 0, w, 7); c.fillRect(0, h - 7, w, 7); T((q.i ? q.i + '  ' : '◀  ') + U(q.n) + (q.i ? '  ' + q.i : '  ▶'), w / 2, h / 2 + 1, 38, '#24435a', w - 40); rmTexUp(tex, cv); return; }
    const [e, a, b, col] = RM_POST[q.p]; c.fillStyle = '#fbfdfe'; c.fillRect(0, 0, w, h); c.fillStyle = col; c.fillRect(0, 0, w, 186); c.fillStyle = 'rgba(255,255,255,0.16)'; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(128, 96, 30 + k * 26, 0, TAU); c.fill(); }
    T(e, 128, 100, 92, '#fff'); T(U(a), 128, 220, 23, '#5b7284', 232); T(U(b), 128, 256, 32, '#1d3446', 232); c.fillStyle = col; c.fillRect(88, 288, 80, 6); rmTexUp(tex, cv);
  });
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
/* arkadan kamera buraya girebilir mi: güverte ile balkon aynı boşluktur (h: kameranın yüksekliği, fl: oyuncunun tabanı) */
function rmCamIn(x, y, h, fl) { const X = RMX; if (cyOn(x, y) || y > 1140 && twEarth(x, y)) return rmRectIn(x, y, 9) && !twCamHit(x, y, h); if (x > X.gx0 + 9 && x < X.bx1 - 9 && y > X.gy0 + 9 && y < X.gy1 - 9) { if (fl > X.fd) return true; return x < X.gx1 - 9 && (h > rmFloor(x, y) + 10); } if (x < 60 && RM_PASS.some((p, k) => { if (!p[8] || RXS.dr[k] > 0.6) return false; const v = p[0] === 'y' ? y : x; return v > p[3] - 9 && v < p[4] + 9 && (p[0] === 'y' ? x > p[1] && x < p[2] : y > p[1] && y < p[2]); })) return false; return rmRectIn(x, y, 9); } // kapalı kapının içinden geçmez
function rmCamera(dt) {
  if (TWD.c) return twCarCam(); if (GYU.on) return gyCam(); if (TEL.cam && TEL.cam.s) return telSelf(RM.me); // telefonun ön kamerası (08zn)
  const me = RM.me, ph = rmPh(), fly = ph === 'drift' || ph === 'load', yaw = LOOK.yaw, pitch = LOOK.pitch, lift = me.jz || 0;
  const fl = rmFloor(me.x, me.y); const pk = psc(); let ex = me.x, ey = EYE * pk + lift + fl, ez = me.y; RMV.third = RM.cam === 1 && !TEL.cam && !fly && !stDark() && ST.bed < 0 && !(ST.ex && ST_GYM[ST.ex.k].cam);
  if (ST.ex && ST_GYM[ST.ex.k].cam) { const g = ST_GYM[ST.ex.k].cam; return [g[0], g[1] + (ST.ex.k === 'mat' ? ST.ex.v * 20 : 0), g[2], yaw, pitch]; } // bench / şınav
  if (ST.bed >= 0) { const b = ST_BED[ST.bed]; return [b[0], b[3] || 45, b[1], yaw, pitch]; } // ranzada uzanıyor (03p)
  if (RMV.third) {
    const D = pk < 1 ? 182 : 165, cp = Math.cos(pitch), ux = -Math.cos(yaw) * cp, uz = -Math.sin(yaw) * cp; let k = 0;
    for (let i = 1; i <= 16; i++) { const q = i / 16, x = ex + ux * D * q, y = ez + uz * D * q; if (!rmCamIn(x, y, Math.min(ey - Math.sin(pitch) * D * q + 20 * q, rmCeil(x, y) - 10), fl) || RM_BOX.some(b => b[4] && x > b[0] - 6 && x < b[2] + 6 && y > b[1] - 6 && y < b[3] + 6) || RM_CIR.some((c, j) => (j === 1 || j === 2 || (c[2] === 24 && c[0] < RMX.gx1 && c[0] > RMX.gx0)) && Math.hypot(x - c[0], y - c[1]) < c[2] + 14)) break; k = q; }
    RMV.camK = k < RMV.camK ? k : lerp(RMV.camK, k, Math.min(1, dt * 6)); const d = D * RMV.camK;
    ex += ux * d; ez += uz * d; ey = clamp(ey - Math.sin(pitch) * d + 20 * RMV.camK, rmFloor(ex, ez) + 14, rmCeil(ex, ez) - 10); if (SWM.on && SWM.h > CY.sea - 60) ey = Math.max(ey, CY.sea + 16);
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
  { const p = at(1900 - sp.off * 0.1, 900, -9800), r = 2300; QR('rsPlanet', p[0], p[1], p[2], rotMat(sp.rot - RMV.t * 0.004 + 2, 0.5, 0, new Array(9)), r, r, r, [1.5, 0.82, 0.5, 1], { tex: X.planet }); bill(p[0], p[1], p[2], r * 2.1, [1, 0.5, 0.2, 0.28]); Q('ring', p[0], p[1], p[2], sp.rot + 0.4, 0.42, r * 2.3, 1, r * 2.3, [1, 0.78, 0.5, 0.5], { add: true, lit: 0, sky: true }); } // kuzeyde halkalı gezegen (yaşam kanadının pencereleri)
  // göktaşları: yavaşça yanımızdan geçer
  for (let i = 0; i < 22; i++) {
    const a = _rnd(i * 3.3), b = _rnd(i * 5.7 + 2), c = _rnd(i * 9.1 + 4), L = 9000, x = cx + 5200 - ((a * L + RMV.t * (18 + 20 * b) + sp.off * 0.55) % L), side = i & 1 ? 1 : -1, z = cz + side * ((side < 0 ? 1350 : 620) + b * 2600), y = (c - 0.45) * 1500, s = 50 + Math.pow(_rnd(i + 0.5), 3) * 420, p = at(x, y, z), q = RMV.t * (0.05 + c * 0.16);
    QR('rsRock' + i % 3, p[0], p[1], p[2], rotMat(q + i, q * 0.7, q * 0.4, _R), s, s, s, O);
  }
  // toz: hız duygusu (yalnızca sürüklenirken)
  if (sp.t > 0) { const v = Math.min(1500, 46 + 76 * sp.t), far = 3400, d = Math.min(46 * sp.t + 38 * sp.t * sp.t, 1e6); for (let i = 0; i < 70; i++) { const a = _rnd(i * 2.7 + 1), b = _rnd(i * 6.1 + 3), c = _rnd(i * 8.3 + 7), x = cx + far / 2 - ((a * far + d * 1.4) % far), s = i & 1 ? 1 : -1, p = at(x, (c - 0.35) * 620, cz + s * (190 + b * 620)); QR('box', p[0], p[1], p[2], R, 3 + v * 0.03, 1.6, 1.6, [0.7, 0.82, 1, 0.5 * Math.min(1, sp.t)], { add: true, lit: 0 }); } }
  // uzaklaşan istasyon
  if (sp.t > 0 && sp.off < 14000) { const p = at(-sp.off, sp.off * 0.02, 0); QR('rsHull', p[0], p[1], p[2], R, 1, 1, 1, O); QR('rsHullE', p[0], p[1], p[2], R, 1, 1, 1, O, { lit: 0 }); if (Math.sin(RMV.t * 5) > 0) { const b = at(540 - sp.off, RMG.H + 515, 380); bill(b[0], b[1], b[2], 260, [1, 0.2, 0.25, 0.8]); } }
}

/* ---------- iç mekân ---------- */
function rmDrawInside(cam, dt) {
  if (!FN.on) kpDraw3D();
  TX.sc = 2; TX.h = rmFloor(cam[0], cam[2]); txSky([0.8, 0.86, 0.92], [0.95, 0.97, 1], [0.6, 0.62, 0.66]); txLamps(RM_NL.map(q => [q[0], 24, q[1], 260]), 0.8 * (RMV.dk || 0), [1, 0.78, 0.5]);
  const t = RMV.t, X = RMV.tex, M = RMG, W1 = COL.white, ph = rmPh(), fly = ph === 'drift' || ph === 'load';
  const dk = RMV.dk, li = 1 - dk, LC = [1 - 0.28 * dk, 1 - 0.18 * dk, 1]; // dk: akşam modu 0 → 1
  GLX.ad = [0.9 - 0.67 * dk, 0.2 - 0.06 * dk, 0]; GLX.lc = LC; { const n = Math.hypot(0.35, 0.86, 0.36); GLX.light[0] = 0.35 / n; GLX.light[1] = 0.86 / n; GLX.light[2] = 0.36 / n; }
  const st = (m, tex, lit) => QR(m, 0, 0, 0, RM_I3, 1, 1, 1, W1, tex ? { tex } : lit === 0 ? { lit: 0 } : null);
  if (!fly && stDark()) { rwDark(cam, dt); return; } // gizemli kapının ardı
  const vs = fly ? null : rxVis(cam), hl = !vs || vs[0]; if (!fly) { if (!vs || vs[1]) rwDraw(cam, dt, dk); rxDraw(cam, dt, dk, vs); }
  if (!fly && hl) {
    st('rmWalls', X.wall); st('rmFloor', X.floor); st('rmProps'); st('rmEm', null, 0); const lp = 0.16 + 0.84 * li; QR('rmLamp', 0, 0, 0, RM_I3, 1, 1, 1, [lp, lp, lp + 0.06 * dk, 1], { lit: 0 });
    if (!txWant2()) QR('rmGloss', 0, 0, 0, RM_I3, 1, 1, 1, [1, 1, 1, 0.30 * li + 0.03], { tex: X.glow, add: true, lit: 0 });
    if (dk > 0.02) { QR('rmNl', 0, 0, 0, RM_I3, 1, 1, 1, [1, 1, 1, 0.62 * dk], { tex: X.glow, add: true, lit: 0 }); QR('rmNlE', 0, 0, 0, RM_I3, 1, 1, 1, [1, 1, 1, 1], { lit: 0 }); }
    RM_SIGNS.forEach((q, i) => { const k = q.f ? 0.28 + 0.72 * li : 1 - 0.25 * dk; QR('rmQ', q.x, q.y, q.z, rotMat(q.a, 0, 0, new Array(9)), 1, q.h, q.w, [k, k, k, 1], { tex: RMV.sg[i].tex, lit: 0 }); });
    { const d = new Date(), s = d.getSeconds(), mn = d.getMinutes() + s / 60, hr = d.getHours() % 12 + mn / 60, hand = (a, L, w, c, z) => { const u = a * TAU; QR('box', 950 + Math.sin(u) * L / 2, 178 + Math.cos(u) * L / 2, z, rmRz(u), w, L, 0.6, c, { lit: 0 }); }, k = 0.12 + 0.1 * li; hand(hr / 12, 11, 1.8, [k, k, k + 0.05, 1], 6.2); hand(mn / 60, 16, 1.2, [k, k, k + 0.05, 1], 6.6); hand(s / 60, 17, 0.5, [0.9, 0.2, 0.25, 1], 7); for (let i = 0; i < 12; i++) { const u = i / 12 * TAU; QR('box', 950 + Math.sin(u) * 17.6, 178 + Math.cos(u) * 17.6, 5.9, rmRz(u), i % 3 ? 0.7 : 1.4, 3, 0.4, [k, k + 0.04, k + 0.08, 1], { lit: 0 }); } }
  }
  const gls = (a, x, h, z, w, hh) => Q('rmQ', x, h, z, a, 0, 1, hh, w, [0.5, 0.8, 1, 0.05], { add: true, lit: 0 });
  if (hl) { st('rcHallW', X.wall); st('rcHallF', X.floor);
  st('rcWalls', X.wall); st('rcFloor', X.floor); st('rcProps'); st('rcEm', null, 0);
  // kapı kanatları
  { const o = easeIO(RM.door) * 74, cy = (M.dy0 + M.dy1) / 2, x = M.cx0 - 16, I2 = rotMat(Math.PI, 0, 0, new Array(9)); QR('rcDoor', x, 0, cy + o, RM_I3, 1, 1, 1, W1); QR('rcDoor', x, 0, cy - o, I2, 1, 1, 1, W1); }
  gls(Math.PI, M.cx1 - 1, 105, 380, 260, 94); for (const y of [M.cy0 + 1, M.cy1 - 1]) gls(Math.PI / 2, 1370, 105, y, 240, 86); }
  if (!fly && hl) {
    for (const w of RM_WIN_S) gls(-Math.PI / 2, (w[0] + w[1]) / 2, 120, M.D - 1, w[1] - w[0], 116);
    QR('rmQ', 560, 150, 11, rotMat(Math.PI / 2, 0, 0, new Array(9)), 1, 131, 480, W1, { tex: X.board, lit: 0 });
    Q('rmQ', 560, 60, 45, Math.PI / 2, 0.5, 1, 32, 96, [0.5, 1, 0.95, 0.9], { tex: X.board, lit: 0 });
    for (let i = 0; i < 4; i++) { const fl = (0.92 + 0.08 * Math.sin(t * 9 + i * 2)) * (FN.on ? li : 1); // hikâyenin sonunda makineler söner (08zb)
      Q('rmQ', 58, 95, 132 + i * 140, 0, 0.14, 1, 56, 56, [fl, fl, fl, 1], { tex: RMV.arcS[i].tex, lit: 0 }); const mg = (0.85 + 0.15 * Math.sin(t * 3 + i)) * (FN.on ? li : 1); Q('rmQ', 67, 139, 132 + i * 140, 0, 0, 1, 18, 56, [mg, mg, mg, 1], { tex: RMV.arcS[i].mt, lit: 0 }); }
    // holo masa: dönen gezegen + halkalar
    if (!(FN.on && dk > 0.8)) {
    Q('cone', 560, 84, 392, 0, Math.PI, 104, 88, 104, dk > 0.5 ? [0.1, 0.9, 0.85, 0.07] : [0.1, 0.75, 0.75, 0.13], { add: dk > 0.5, lit: 0 }); QR('rsPlanet', 560, 92 + Math.sin(t * 1.2) * 2, 392, rotMat(t * 0.5, 0.2, 0, new Array(9)), 50, 50, 50, dk > 0.5 ? [0.4, 1, 0.95, 0.55] : [0.7, 1.15, 1.15, 0.86], { tex: X.planet, add: dk > 0.5, lit: 0 }); // aydınlıkta toplamalı ışık beyazda kaybolur
    for (let i = 0; i < 2; i++) Q('ring', 560, 92, 392, t * (0.8 - i * 1.7), 0.35 - i * 0.9, 76 + i * 14, 1, 76 + i * 14, dk > 0.5 ? [0.3, 1, 0.9, 0.7] : [0.08, 0.62, 0.62, 0.85], { add: dk > 0.5, lit: 0 });
    }
    // kapsül kapısının üstündeki lamba: kapalı kırmızı, açık yeşil
    const op = ph === 'board', k = op ? 0.6 + 0.4 * Math.sin(t * 8) : 0.7; Q('box', M.W - 14, M.dh + 34, 380, 0, 0, 8, 12, 90, op ? [0.2, k, 0.35, 1] : [k, 0.14, 0.18, 1], { lit: 0 });
    if (op) for (let i = 0; i < 5; i++) { const q = ((t * 1.6 - i * 0.2) % 1 + 1) % 1; Q('box', 760 + i * 70, 1.4, 380, 0, 0, 30, 0.8, 40, [1, 0.8, 0.3, 0.55 * q], { add: true, lit: 0 }); }
  } else if (fly) { // kapalı kapının arkası uzay: motor parıltısı
    const f = 0.7 + 0.3 * Math.sin(t * 31); Q('sphere', M.cx0 - 60, 70, 380, 0, 0, 60, 60 * f, 90, [0.3, 0.7, 1, 0.4], { add: true, lit: 0 });
  }
  rmPeople(cam);
}
/* odadakiler (istasyon ve ev) */
/* çizilen kişinin parçalarını ayağının çevresinde küçültür */
function rmShrink(p, n0, n1, h) { const k = PSC, q = WPS.on ? WPS.in ? (A => { const u = p.x - A[0], v = p.y - A[1]; return [A[2] + u * A[4] - v * A[5], A[3] + u * A[5] + v * A[4]]; })(WPS.in) : wpF(p.x, p.y) : [p.x, p.y]; for (const [Q, n] of [[GLX.oq, n0], [GLX.tq, n1]]) for (let i = n; i < Q.length; i++) { const M = Q[i].M; if (!M) continue; for (let j = 0; j < 12; j++) M[j] *= k; M[12] = q[0] + (M[12] - q[0]) * k; M[13] = h + (M[13] - h) * k; M[14] = q[1] + (M[14] - q[1]) * k; } }
function rmPeople(cam) {
  const t = RMV.t;
  const me = RM.me, mu = mtOn(), all = Object.values(RM.P).filter(p => p.got && !p.car && (p.fh < -300) === mu); if (RMV.third && !TWD.c) all.push(me);
  for (const p of all) {
    const fh = p !== me && p.fh ? p.fh : rmFloor(p.x, p.y), jz = p.jz || 0; if (p !== me && Math.hypot(p.x - cam[0], p.y - cam[2], (fh + EYE - cam[1]) * 0.5) < 14) continue;
    if (p === me && Math.hypot(p.x - cam[0], p.y - cam[2]) < 24) continue; // sırt duvara dayalı: kamera başın içinde kalmasın
    p.jz = jz + fh; const n0 = GLX.oq.length, n1 = GLX.tq.length, sm = !p.fh && !(p === me && IN.on) && swIn(p.x, p.y) && fh < CY.sea - 30; drawCharacter(p, 'ally', 1, false, t); p.jz = jz; if (psc() < 1) rmShrink(p, n0, n1, fh + jz); if (sm) { swPose(p, n0, fh + jz); continue; }
    if (!jz) Q('disc', p.x, 0.9 + fh, p.y, 0, 0, 34, 1, 34, [0, 0, 0, 0.3], { lit: 0 });
  }
}
/* z ekseni çevresinde dönüş (saat ibreleri; QR satır düzeni rotMat ile aynı) */
function rmRz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
/* AKŞAM MODU açık mı: odada admin kuralı (cfg.ev), tek oyunculuda kendi ayarın */
function rmDark() { return RM.sp ? evPref() : !!(NET.lobby && NET.lobby.cfg.ev); }
function rmRender(dt) {
  if (!GLX.ok || !RM.me) return;
  rmBuild(); RMV.t += dt; rmBoard(); rmArcScreens(); rmSigns();
  { const g = rmZone(RM.me.x, RM.me.y) > 29 ? tdDk() : rmDark() ? 1 : 0; RMV.dk = RMV.dk === undefined || RMV.dk < 0 || TD.f > 0.98 ? g : RMV.dk + clamp(g - RMV.dk, -dt * 1.1, dt * 1.1); /* ev ve kasaba: gün döngüsü (03pf) */ }
  const cam = rmCamera(dt), asp = W / H, nt = TOD.night, ad = GLX.ad, lc = GLX.lc; TOD.night = false; GLX.hl[3] = 0;
  GLX.fog[0] = 1e5; GLX.fog[1] = 2e5; GLX.fogCol[0] = 0.01; GLX.fogCol[1] = 0.015; GLX.fogCol[2] = 0.03;
  try {
    if (HM.fly || rmZone(RM.me.x, RM.me.y) > 29) { if (TWM.on && !HM.fly) { twmRender(dt); return; } hmRender(cam, dt, asp); return; } // ev ve kapsül yolculuğu (07wb)
    glBeginFrame([0.008, 0.012, 0.028]); glSetCamera(cam[0], cam[1], cam[2], cam[3], cam[4], camFovY(asp, false), asp);
    rmDrawSpace(cam); glFlush(); GLX.oq.length = 0; GLX.tq.length = 0; GLX.pn = 0;
    rmDrawInside(cam, dt); glFlush();
  } finally { TOD.night = nt; GLX.ad = ad; GLX.lc = lc; }
}

/* ---------- HUD ---------- */
/* worldToScreen'in iki katlı harita kaydırması olmayan hâli */
function rmW2S(x, h, y) { if (WPS.on2) { const A = WPS.in; if (A) { const u = x - A[0], v = y - A[1]; x = A[2] + u * A[4] - v * A[5]; y = A[3] + u * A[5] + v * A[4]; } else [x, y] = wpF(x, y); } const m = GLX.vp, w = m[3] * x + m[7] * h + m[11] * y + m[15]; if (w <= 1) return null; return [((m[0] * x + m[4] * h + m[8] * y + m[12]) / w * 0.5 + 0.5) * W, (1 - ((m[1] * x + m[5] * h + m[9] * y + m[13]) / w * 0.5 + 0.5)) * H, w]; }
function rmHud(dt) {
  if (ctx.reset) ctx.reset(); ctx.setTransform(HUD_DPR, 0, 0, HUD_DPR, 0, 0); ctx.clearRect(0, 0, W, H);
  if (!RM.me || TEL.cam) return;
  const k = hudScale(), W0 = W, H0 = H; if (k !== 1) { HUD_K = k; W = W0 / k; H = H0 / k; ctx.setTransform(HUD_DPR * k, 0, 0, HUD_DPR * k, 0, 0); }
  try { rmHudIn(dt); } finally { W = W0; H = H0; HUD_K = 1; }
}
function rmTalk(id) { const me = id === G.myId; if (me) return VC.talking; const v = ((NET.mode === 'host' ? NET.vs : NET.lobby && NET.lobby.vs) || {})[id]; return !!(v && v.vt && !sfVoiceOff(id)); }
function rmTag(p, name) {
  if (TWM.on) { if (rmZone(p.x, p.y) !== rmZone(RM.me.x, RM.me.y)) return; } else if (p.x > 1e5) return;
  const o = TWM.on ? flShiftOn(p.x - TWM.off) : [0, 0], s = rmW2S(p.x + o[0] - (TWM.on ? TWM.off : 0), P_TOP + 16 + (p.jz || 0) + o[1] + (p.fh || rmFloor(p.x, p.y)), p.y); if (!s) return;
  const x = s[0], y = s[1], d = s[2], z = Math.round(clamp(15 - d / 110, 9, 14)), ad = rmIsAdmin(p.id), tk = rmTalk(p.id);
  ctx.font = 'bold ' + z + 'px ' + FONT; const w = ctx.measureText(name).width + (tk ? z + 8 : 0) + 14;
  panel(x - w / 2, y - z * 0.8, w, z * 1.6, 0.76); if (tk) { ctx.fillStyle = '#3ef17a'; ctx.fillRect(x - w / 2, y + z * 0.8 - 2, w, 2); }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = ad ? PAL.gold : p.rb ? '#c3ced8' : PAL.white; ctx.fillText((tk ? '🎤 ' : '') + name, x, y);
  if (ad) txt(RM.sp ? '★ SEN' : '★ ODA ADMİNİ', x, y - z * 1.5, Math.max(8, z - 4), PAL.gold, 'center');
  if (p._emo) txt(EMOTES[p._emo.e].e, x, y - z * (ad ? 3 : 2), 20, PAL.white, 'center');
}
function rmHudIn(dt) {
  if (hmHud(dt)) return; const ph = rmPh(), t = rmT(), me = RM.me, dim = !rmWalk(), top = IS_TOUCH ? 8 : 12;
  if (!stDark()) for (const id in RM.P) { const p = RM.P[id]; if (p.got && (rxSame(rmZone(p.x, p.y), rmZone(me.x, me.y)) || Math.hypot(p.x - me.x, p.y - me.y) < 260)) rmTag(p, (p.ct ? '[' + p.ct + '] ' : '') + p.name); }
  if (RMV.third && me._emo) { const s = rmW2S(me.x, P_TOP + 18 + (me.jz || 0) + rmFloor(me.x, me.y), me.y); if (s) txt(EMOTES[me._emo.e].e, s[0], s[1], 24, PAL.white, 'center'); }
  if (dim && UI.screen !== 'scr-select') { ctx.fillStyle = 'rgba(8,13,20,0.5)'; ctx.fillRect(0, 0, W, H); }
  swHud(); if (!dim) { hrHud(); spHud(); } if (dim) { tdHud(); return; } twHud(); if (TWD.c) twCarHud();
  if (stHud(dt)) return; // karanlık oda: alt yazılar (08za)
  // üstte: oda kodu / evre
  const cx = W / 2; let a = '', b = '', col = PAL.white;
  if (ph === 'board') { a = rmInCaps(me.x, me.y) ? 'DİĞERLERİ BEKLENİYOR' : 'KAPSÜLE GİR!'; b = tl('Kapsülde') + ' ' + RM.n[0] + ' / ' + RM.n[1] + ' · ' + tl('kapı kapanıyor:') + ' ' + Math.max(0, Math.ceil(RM_T.board - t)); col = PAL.gold; }
  else if (ph === 'close') { a = 'KAPI KAPANIYOR'; b = 'Tutunun, kalkıyoruz'; col = PAL.red; }
  else if (ph === 'drift') { a = 'UZAYDA SÜRÜKLENİYORSUNUZ'; b = RM.pend && RM.sp && !IS_TOUCH ? '[BOŞLUK] ATLA' : RM.pend && RM.sp ? 'Atlamak için ZIPLA düğmesine dokun' : 'Savaş alanına yaklaşılıyor…'; col = PAL.teal; }
  else if (RM.sp && rmZone(me.x, me.y) > 29) { const w = twWhere(me.x, me.y), h = mlIn(); a = w || 'EVİN'; b = h ? mlHas(h) ? '🔑 ' + mlT(17) : mlT(16) + ' · 💎 ' + MLH[h].p : w ? 'Herkesle konuş, dükkânlara gir. Statta ve PLAZA’da gez' : 'Bahçedeki kapsülle istasyona çık ya da bilgisayardan istasyona ışınlan'; }
  else if (RM.sp) { a = 'TEK OYUNCULU ODA'; b = gvDone() ? 'İstasyon sessiz. Herkes Dünya’ya döndü' : 'Kuralları terminalden ayarla, hazır olunca başlat'; }
  else { const L = NET.lobby || { players: [] }; a = tl('ODA KODU') + ': ' + (L.code || NET.code || ''); const h = L.players.find(q => q.id === hostId()); b = L.players.length + ' ' + tl('oyuncu') + ' · ' + tl('Oda admini') + ': ' + (h ? h.name : '') + (L.pub ? ' · 🌐' : ''); }
  if (IS_TOUCH && TWD.c) b = ''; /* direksiyonda: hız göstergesine yer kalsın */ ctx.font = 'bold 17px ' + FONT; const wa = ctx.measureText(tl(a)).width; ctx.font = 'normal 12px ' + FONT; const w = Math.max(wa, ctx.measureText(tl(b)).width) + 36;
  panel(cx - w / 2, top, w, b ? 46 : 32, 0.86); ctx.fillStyle = col; ctx.fillRect(cx - w / 2, top, w, 2); txt(a, cx, top + 17, 17, col, 'center'); txt(b, cx, top + 35, 12, '#c3ced8', 'center', 'normal');
  if (NET.lobby && NET.lobby.pub && ph === 'idle') { const e = $('lbPub').textContent; if (e) txt(e, cx, top + 60, 12, PAL.teal, 'center', 'normal'); }
  drawCenterMsgs(dt);
  // kapsül yön oku
  if (ph === 'board' && !rmInCaps(me.x, me.y) && me.x < 5000) { const s = rmW2S(RMG.W, 120, 380); if (s) { txt('▼', s[0], s[1] - 26 + Math.sin(RMV.t * 6) * 5, 24, PAL.gold, 'center'); txt('KAPSÜL', s[0], s[1] - 48, 13, PAL.gold, 'center'); } }
  // ilk girişte: başlatılan yer (terminal) işaretlenir
  if (ph === 'idle' && rmHostSide() && !RM.seen && rmZone(me.x, me.y) === 0 && Math.hypot(me.x - 560, me.y - 60) > 120) { const s = rmW2S(560, 78, 46); if (s) { txt('▼', s[0], s[1] - 14 + Math.sin(RMV.t * 5) * 4, 20, PAL.teal, 'center'); txt('KURALLAR VE BAŞLAT', s[0], s[1] - 34, 12, PAL.teal, 'center'); } }
  if (!stDark()) kpHud(dt); document.body.classList.toggle('rmtas', bkCan()); document.body.classList.toggle('rmtel', hmOnEarth() && (hmCan() || RM.sp && endHas(1)));
  // etkileşim ipucu
  const u = rmOv() ? null : rmNear(); RM.near = u;
  if (u && !(u.k === 'inis' && Math.abs(TWD.v) > 70) && !(u.k === 'kalk' && TD.f > 0.3)) {
    let s = u.k === 'term' ? (rmHostSide() ? '[F] ODA KURALLARI' : '[F] ODA KURALLARINI GÖR') : u.k === 'arc' ? '[F] ' + tl(ARC_G[u.i].n) : u.n ? '[F] ' + tl(u.u === 'kap' && !u.hm && hmCan() ? 'KAPSÜLE BİN: EV' : u.k === 'yat' && u.b === 8 && tdNight() ? 'UYU' : u.n) : '[F] ' + (RM.P[u.id] ? RM.P[u.id].name : '');
    if (IS_TOUCH && !padOn()) s = tl(s).replace(/^\[[^\]]*\]\s*/, ''); ctx.font = 'bold 15px ' + FONT; const q = ctx.measureText(kbHintFix(tl(s))).width + 34, y = H * (IS_TOUCH ? 0.6 : 0.68); panel(cx - q / 2, y, q, 34, 0.86); ctx.fillStyle = PAL.teal; ctx.fillRect(cx - q / 2, y, 3, 34); txt(s, cx, y + 17, 15, PAL.white, 'center');
  }
  // sohbetin son satırları
  if (!RM.sp) { const L = (NET.lchat || []).slice(-5), y0 = H - (IS_TOUCH ? 190 : kpMiniRect().h + 100) - L.length * 17; L.forEach((m, i) => { ctx.font = 'normal 12px ' + FONT; const n = m.n + ': ', s = sfShow(m.m); const nw = ctx.measureText(n).width, ww = nw + ctx.measureText(s).width; panel(12, y0 + i * 17 - 8, Math.min(ww, 420) + 12, 17, 0.72); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = PAL.teal; ctx.fillText(n, 18, y0 + i * 17, 420); ctx.fillStyle = PAL.white; ctx.fillText(s, 18 + nw, y0 + i * 17, Math.max(40, 420 - nw)); }); }
  if (!IS_TOUCH || padOn()) {
    const h = padOn() ? tl('SOL ÇUBUK') + ': ' + tl('YÜRÜ') + ' · ↓: ' + tl('KULLAN') + ' · ✕: ' + tl('ZIPLA') + ' · △: ' + tl('KAMERA') + ' · □: EMOTE · OPTIONS: ' + tl('ODA KURALLARI')
      : 'WASD: ' + tl('YÜRÜ') + ' · [' + kbLabel('use') + '] ' + tl('KULLAN') + ' · [ESC] ' + tl('ODA KURALLARI') + ' · [' + kbLabel('cam') + '] ' + tl('KAMERA') + ' · [1–6] EMOTE' + (hmCan() && hmOnEarth() ? ' · [' + kbLabel('buy') + '] ' + telT('tel') : '') + (bkCan() ? ' · [' + tl('SOL TIK') + '] ' + tl('TAŞ AT') : '') + (RM.sp ? '' : ' · [' + kbLabel('voice') + '] ' + tl('BAS-KONUŞ') + ' · [' + kbLabel('chat') + '] ' + tl('SOHBET'));
    ctx.font = 'normal 12px ' + FONT; let q = ctx.measureText(h).width; if (q > W - 40) { const z = Math.max(8, 12 * (W - 40) / q); ctx.font = 'normal ' + z.toFixed(1) + 'px ' + FONT; q = ctx.measureText(h).width; } q += 24; panel(cx - q / 2, H - 34, q, 24, 0.84); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#c3ced8'; ctx.fillText(h, cx, H - 22); // dar pencerede yazı küçülür
    if (!isLocked() && !padOn() && !G.freeMouse) txt('Bakmak için ekrana tıkla', cx, H - 50, 12, PAL.gold, 'center', 'normal');
  }
  if (VC.talking) txt('🎤 KONUŞUYORSUN', 18, IS_TOUCH ? H - 22 : H - kpMiniRect().h - 84, 13, '#3ef17a');
  kpMini(); tdHud();
}
/* ana döngü (08_ui frame): oda açıkken menü arka planının yerine */
function rmFrame(dt) {
  dynWorld(!!RM.me && rmZone(RM.me.x, RM.me.y) > 29); rmSyncRoster(); rmMove(dt); telLive(dt); rmRender(dt); telFrame(); if (RM.me && !TWM.on && rmZone(RM.me.x, RM.me.y) > 29) memTrim(); rmHud(dt); if (ARC.on) arcFrame(dt); rmHum();
}
/* kapsül uğultusu */
function rmHum() {
  const c = AU.ctx, on = (rmPh() === 'drift' || rmPh() === 'close') && RM.on && AU.enabled; if (!c) return;
  if (on && !RMV.hum) { try { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = AU.noiseBuf; s.loop = true; f.type = 'lowpass'; f.frequency.value = 130; g.gain.value = 0.0001; s.connect(f); f.connect(g); g.connect(AU.bus('f')); s.start(); g.gain.setTargetAtTime(0.5, c.currentTime, 0.6); g.gain.setTargetAtTime(0.16, c.currentTime + 3, 1.2); RMV.hum = { s, g }; } catch (e) { } }
  else if (!on && RMV.hum) { const h = RMV.hum; RMV.hum = null; try { h.g.gain.setTargetAtTime(0.0001, c.currentTime, 0.2); h.s.stop(c.currentTime + 1); } catch (e) { } }
}
Object.assign(EN_EXACT, { 'KALKIŞTAN ÖNCE': 'BEFORE TAKE-OFF', 'SIKI TUTUN': 'HOLD ON TIGHT', 'TAKIMINA': 'SAY HELLO TO', 'SELAM VER': 'YOUR TEAM', 'SIRADAKİ DURAK': 'NEXT STOP', 'SAVAŞ ALANI': 'THE BATTLEFIELD' });
