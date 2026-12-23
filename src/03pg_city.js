/* =====================================================================
   03pg · BÜYÜK ŞEHİR (mantık): eski kasabanın güneyinde 12 × 11 caddelik şehir (gökdelenli merkez), batıda yolu zirveye çıkan DAĞ, doğuda köprüyle geçilen ADA, çevresi deniz.
   · Her şey konumun işlevidir (tohumlu _rnd), bellekte liste tutulmaz: cyLand(x, y) kıyıya uzaklık (karada artı), cyH(x, y) yerin yüksekliği, cyBlk(i, j) bir ada
     (blok) dolusu bina / ağaç / lamba — ilk istendiğinde kurulur. Çizim 07we.
   · Eski kasabadan iki yolla çıkılır (CY_GT, 03pc_land'deki halka yolundan): sınır orada açıktır (twHit).
   · Yükseklik yalnızca çizimde ve kamerada vardır (rmFloor); hareket düzlemdedir. Uzak bölgeler: 33 yolculuk x > 1e5 · 42 metro x > 119000 · 43 kule katı x > 139000 · 40 / 41 stat, PLAZA x > 190000.
   ===================================================================== */
const CY = { vx: [], hy: [], P: 2000, rw: 110, sw: 170, x0: -8000, y0: 10800, nx: 12, ny: 11, dx: 3000, dy: 20800, mx: -17800, my: 20500, mr: 7600, ix: 26500, iy: 20800, bx0: 14900, bx1: 21900, blk: new Map(), sea: -26 };
for (let i = 0; i < CY.nx; i++) CY.vx.push(CY.x0 + i * CY.P); for (let j = 0; j < CY.ny; j++) CY.hy.push(CY.y0 + j * CY.P); CY.x1 = CY.vx[CY.nx - 1]; CY.y1 = CY.hy[CY.ny - 1];
const CYB = { x0: -27000, y0: 8000, x1: 34000, y1: 34000 };
/* dağ yolu: ovadan doğu eteğine, sonra sarmal */
const CY_MT = (() => { const L = [[-8000, 20800], [-9200, 20800], [-10000, 20560]]; for (let k = 0; k <= 60; k++) { const u = k / 60, a = u * 2.6 * TAU, r = lerp(7050, 640, Math.pow(u, 0.9)); L.push([CY.mx + Math.cos(a) * r, CY.my + Math.sin(a) * r]); } return L; })();
const CY_IR = r => Array.from({ length: 24 }, (_, k) => { const a = Math.PI + k / 24 * TAU, R = r * (1 + 0.1 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 5)); return [CY.ix + Math.cos(a) * R * 1.05, CY.iy + Math.sin(a) * R]; });
const CY_CV = [CY_GT[0], CY_GT[1], twCurve(CY_MT, 60), [], [], []]; { const R = CY_IR(3500); CY_CV[3] = twCurve([[14000, 20800], [18000, 20800], [21600, 20800], [R[0][0] - 40, R[0][1]]], 60); CY_CV[4] = twCurve(R, 60, true); CY_CV[4].push(CY_CV[4][0]); CY_CV[5] = twCurve([[CY_IR(3500)[6][0], CY_IR(3500)[6][1]], [26300, 19600], [26700, 21900], [CY_IR(3500)[18][0], CY_IR(3500)[18][1]]], 60); }
for (let i = 2; i < CY_CV.length; i++) twCrvAdd(CY_CV[i], 540);
/* ---------- kıyı ---------- */
const cyIsl = (x, y) => { const dx = x - CY.ix, dy = y - CY.iy, a = Math.atan2(dy, dx); return 5150 + 620 * Math.sin(a * 3 + 1) + 380 * Math.sin(a * 5) + 200 * Math.sin(a * 9 + 2) - Math.hypot(dx, dy); };
const cyMain = (x, y) => Math.min(15350 + 420 * Math.sin(y / 1900) + 220 * Math.sin(y / 770 + 2) - x, 32350 + 460 * Math.sin(x / 2300) + 260 * Math.sin(x / 900 + 1) - y, x + 26000 + 600 * Math.sin(y / 2100), y - 10150 - 110 * Math.sin(x / 700));
const cyBridge = (x, y) => x > CY.bx0 && x < CY.bx1 ? 150 - Math.abs(y - 20800) : -1e4;
function cyLand(x, y) { return Math.max(cyMain(x, y), x > 19000 ? cyIsl(x, y) : -1e4, cyBridge(x, y)); }
const cySt = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function cyN(x, y) { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), r = (a, b) => _rnd(a * 12.99 + b * 78.23 + 0.5); return lerp(lerp(r(i, j), r(i + 1, j), u), lerp(r(i, j + 1), r(i + 1, j + 1), u), v); }
/* yerin yüksekliği; ham: yolun yanındaki düzleme olmadan */
function cyH(x, y) {
  if (y < 9600) return 0; if (x > CY.bx0 && x < CY.bx1 && Math.abs(y - 20800) < 240) { const t = (x - CY.bx0) / (CY.bx1 - CY.bx0); return 270 * cySt(0, 0.24, t) * (1 - cySt(0.76, 1, t)); }
  let h = 0; if (x < -8600) { const d = Math.hypot(x - CY.mx, y - CY.my), u = Math.max(0, 1 - Math.max(d, 560) / CY.mr), b = 3300 * Math.pow(u, 1.22), k = cySt(130, 620, twCrvD(x, y)); h = b + (u > 0 ? k * u * (cyN(x / 900, y / 900) - 0.36) * 900 * Math.min(1, u * 3) + k * u * (cyN(x / 260, y / 260) - 0.5) * 260 : 0); h += k * cySt(-8600, -10400, x) * (1 - Math.min(1, u * 6)) * cyN(x / 1300 + 7, y / 1300) * 130; if (d < 760) h = Math.max(h, 3300 * Math.pow(1 - 560 / CY.mr, 1.22)); }
  else if (x > 19000) { const s = cyIsl(x, y); if (s > 900) { const k = cySt(130, 500, twCrvD(x, y)); h = k * cySt(900, 2400, s) * cyN(x / 800, y / 800) * 240; } }
  const s = cyLand(x, y); if (s < 260) h = lerp(CY.sea + 3, h, clamp(s / 260, 0, 1)); return h;
}
const cyOn = y => y > 9600;
/* ızgaranın neresi: { v, h: en yakın caddeye uzaklık, i, j: blok } ya da null */
function cyGrid(x, y) { if (x < CY.x0 - CY.sw || x > CY.x1 + CY.sw || y < CY.y0 - CY.sw || y > CY.y1 + CY.sw) return null; const a = Math.round((x - CY.x0) / CY.P), b = Math.round((y - CY.y0) / CY.P); return { v: Math.abs(x - CY.x0 - a * CY.P), h: Math.abs(y - CY.y0 - b * CY.P), a, b, i: Math.floor((x - CY.x0) / CY.P), j: Math.floor((y - CY.y0) / CY.P) }; }
/* özel bloklar */
const CY_SP = { '4,4': 'nova', '6,5': 'medya', '3,6': 'kargo', '5,5': 'park', '5,6': 'park', '7,3': 'insaat', '2,3': 'park', '8,7': 'park', '1,7': 'saha', '9,2': 'oto', '5,3': 'avm' };
const CY_JOB = { nova: { n: 'NOVA KULESİ', h: 3600, c: [0.36, 0.52, 0.66] }, medya: { n: 'GÖK MEDYA', h: 2900, c: [0.5, 0.36, 0.56] }, kargo: { n: 'ATLAS KARGO', h: 2500, c: [0.62, 0.42, 0.26] } };
const CY_CL = [[0.8, 0.78, 0.74], [0.68, 0.62, 0.56], [0.56, 0.62, 0.68], [0.74, 0.66, 0.6], [0.6, 0.44, 0.38], [0.86, 0.84, 0.8], [0.42, 0.48, 0.56], [0.7, 0.72, 0.72]];
function cyBlk(i, j) {
  if (i < 0 || j < 0 || i > CY.nx - 2 || j > CY.ny - 2) return null; const K = i * 64 + j; let b = CY.blk.get(K); if (b) return b; const s = CY.sw, X0 = CY.x0 + i * CY.P + s, Y0 = CY.y0 + j * CY.P + s, L = CY.P - 2 * s, S = i * 37.7 + j * 91.3, R = n => _rnd(S + n * 1.931), dd = Math.hypot(X0 + L / 2 - CY.dx, Y0 + L / 2 - CY.dy); let k = CY_SP[i + ',' + j] || (dd < 4300 ? 'dt' : dd < 8000 ? 'mid' : R(1) > 0.9 ? 'park' : 'res');
  b = { i, j, k, x0: X0, y0: Y0, L, B: [], T: [], P: [], dd }; const add = (x, y, w, d, h, st, o) => b.B.push(Object.assign({ x0: x, y0: y, x1: x + w, y1: y + d, h: Math.round(h / 75) * 75 + 30, st, c: CY_CL[Math.floor(R(b.B.length + 40) * 8)], n: b.B.length }, o)), tr = (x, y, z) => b.T.push([x, y, z || 0.9 + 0.5 * R(b.T.length + 90)]);
  if (k === 'dt' || k === 'nova' || k === 'medya' || k === 'kargo') { // merkez: büyük kuleler, aralarında küçük meydan
    const J = CY_JOB[k]; if (J) { add(X0 + L / 2 - 330, Y0 + 90, 660, 560, J.h, k === 'nova' ? 1 : k === 'medya' ? 5 : 3, { c: J.c, job: k, sb: 1 }); for (let q = 0; q < 10; q++) tr(X0 + 150 + (q % 5) * (L - 300) / 4, Y0 + 900 + (q > 4 ? 260 : 0)); add(X0 + 20, Y0 + L - 420, 470, 400, 500 + R(5) * 600, 2); add(X0 + L - 490, Y0 + L - 420, 470, 400, 500 + R(6) * 700, 6); }
    else { const f = Math.max(0.35, 1 - dd / 5600); for (let a = 0; a < 2; a++) for (let c = 0; c < 2; c++) { const q = a * 2 + c, w = 560 + R(q * 3 + 2) * 190, d = 560 + R(q * 3 + 3) * 190, x = a ? X0 + L - w - 8 : X0 + 8, y = c ? Y0 + L - d - 8 : Y0 + 8; if (R(q + 20) > 0.93) { for (let t = 0; t < 5; t++) tr(x + 100 + (t % 3) * 180, y + 120 + (t > 2 ? 260 : 0)); continue; } add(x, y, w, d, 700 + R(q + 9) * 2300 * f, Math.floor(R(q + 14) * 8), { sb: R(q + 30) > 0.45 ? 1 : 0 }); } }
  } else if (k === 'park') { for (let q = 0; q < 46; q++) { const x = X0 + 60 + R(q * 2 + 200) * (L - 120), y = Y0 + 60 + R(q * 2 + 201) * (L - 120); if (Math.hypot(x - X0 - L / 2, y - Y0 - L / 2) < 400 || Math.abs(x - X0 - L / 2) < 70 || Math.abs(y - Y0 - L / 2) < 70) continue; tr(x, y); } b.po = [X0 + L / 2, Y0 + L / 2, 250]; }
  else if (k === 'insaat') { add(X0 + 420, Y0 + 420, 760, 620, 1250, 8, { skel: 1 }); b.cr = [X0 + 300, Y0 + 300]; }
  else if (k === 'saha') { b.fb = 1; for (let q = 0; q < 12; q++) tr(X0 + 70 + q * (L - 140) / 11, Y0 + 60); }
  else if (k === 'oto') { add(X0 + 180, Y0 + 40, 1300, 560, 230, 9, { id: 'galeri2', n2: 'NOVA OTOMOTİV' }); }
  else if (k === 'avm') { add(X0 + 60, Y0 + 60, L - 120, 900, 420, 10, { id: 'avm', n2: 'ŞEHİR ÇARŞISI' }); for (let q = 0; q < 14; q++) tr(X0 + 120 + (q % 7) * 225, Y0 + 1180 + (q > 6 ? 260 : 0)); }
  else { const g = L / 3; for (let a = 0; a < 3; a++) for (let c = 0; c < 3; c++) { if (a === 1 && c === 1) { for (let q = 0; q < 4; q++) tr(X0 + g + 120 + (q % 2) * 300, Y0 + g + 120 + (q > 1 ? 300 : 0)); continue; } const q = a * 3 + c, w = g - 40 - R(q + 3) * 70, d = g - 40 - R(q + 13) * 70, x = a === 0 ? X0 + 8 : a === 2 ? X0 + L - w - 8 : X0 + g + (g - w) / 2, y = c === 0 ? Y0 + 8 : c === 2 ? Y0 + L - d - 8 : Y0 + g + (g - d) / 2; if (R(q + 60) > (k === 'mid' ? 0.93 : 0.82)) { for (let t = 0; t < 4; t++) tr(x + 90 + (t % 2) * 250, y + 90 + (t > 1 ? 250 : 0)); if (R(q) > 0.5) b.P.push([x + 40, y + 40, w - 80, d - 80]); continue; } add(x, y, w, d, k === 'mid' ? 340 + R(q + 23) * 720 : 190 + R(q + 23) * 330, Math.floor(R(q + 33) * 8)); } }
  b.B.forEach(q => { q.cx = (q.x0 + q.x1) / 2; q.cy = (q.y0 + q.y1) / 2; }); CY.blk.set(K, b); return b;
}
/* binaların önündeki kapı: en yakın caddeye bakan kenar [x, y, bakış] */
function cyDoor(b, q) { const a = [[q.cx, q.y0, -Math.PI / 2, q.y0 - b.y0], [q.cx, q.y1, Math.PI / 2, b.y0 + b.L - q.y1], [q.x0, q.cy, Math.PI, q.x0 - b.x0], [q.x1, q.cy, 0, b.x0 + b.L - q.x1]]; a.sort((m, n) => m[3] - n[3]); return a[0]; }
/* ---------- dağ, ova, ada ağaçları (400'lük kare başına en çok bir); ada villaları ---------- */
function cyTree(cx, cy) { const r = _rnd(cx * 7.31 + cy * 3.77 + 0.2), x = (cx + 0.15 + 0.7 * _rnd(cx * 1.7 + cy * 9.1)) * 400, y = (cy + 0.15 + 0.7 * _rnd(cx * 5.3 + cy * 2.9)) * 400; if (y < 10300 || cyGrid(x, y)) return null; const s = cyLand(x, y), isl = x > 19000; if (s < (isl ? 320 : 200) || twCrvD(x, y) < 190 || cyBridge(x, y) > -200) return null; const h = cyH(x, y); if (r > (isl ? 0.42 : h > 2300 ? 0.12 : 0.6)) return null; if (isl && CY_VL.some(v => Math.abs(x - v.cx) < 420 && Math.abs(y - v.cy) < 420)) return null; return [x, y, 0.9 + _rnd(cx + cy * 31) * 0.8, isl ? 2 : h > 1500 || r > 0.3 ? 1 : 0, h]; }
const CY_VL = []; { const P = CY_CV[4]; let n = 0; for (let k = 14; k < P.length - 10; k += 17) for (const s of [1, -1]) { const a = P[k - 1], b = P[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l * s, ny = (b[0] - a[0]) / l * s, x = P[k][0] + nx * 460, y = P[k][1] + ny * 460, v = Math.abs(ny) > Math.abs(nx), w = v ? 460 : 380, d = v ? 380 : 460; if (cyIsl(x, y) < 520 || CY_VL.some(q => Math.abs(q.cx - x) < 640 && Math.abs(q.cy - y) < 640)) continue; let ok = true; for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0], [0, 1], [1, 0], [-1, 0], [0, -1]]) if (twCrvD(x + i * w / 2, y + j * d / 2) < 150) ok = false; if (!ok) continue; CY_VL.push({ i: n++, cx: x, cy: y, x0: x - w / 2, y0: y - d / 2, x1: x + w / 2, y1: y + d / 2, h: 210, f: v ? (ny > 0 ? 'n' : 's') : nx > 0 ? 'w' : 'e', fl: cyH(x, y) }); } }
const CY_LH = [CY.ix + 4300, CY.iy - 300]; // deniz feneri
/* ---------- çarpışma ---------- */
function cyHit(x, y, r) {
  if (y < 10900 && twCrvD(x, y) < 150 - r * 0.4) return false; if (cyLand(x, y) < r + 14) return true; const g = cyGrid(x, y);
  if (g) { if (g.v < CY.sw || g.h < CY.sw) { if (g.v > CY.rw && g.h > CY.rw || (g.v > CY.rw && g.v < CY.sw) !== (g.h > CY.rw && g.h < CY.sw)) for (const l of cyLamps(g)) if (Math.hypot(x - l[0], y - l[1]) < 6 + r && !bkHas(l[0], l[1])) return true; return false; } const b = cyBlk(g.i, g.j); if (!b) return false; for (const q of b.B) if (!q.skel && x > q.x0 - r && x < q.x1 + r && y > q.y0 - r && y < q.y1 + r) return true; for (const t of b.T) if (Math.hypot(x - t[0], y - t[1]) < 13 * t[2] + r && !bkHas(t[0], t[1])) return true; if (b.po && Math.hypot(x - b.po[0], y - b.po[1]) < b.po[2] + r) return true; return false; }
  if (twCrvD(x, y) < 130) return false; for (const v of x > 19000 ? CY_VL : []) if (x > v.x0 - r && x < v.x1 + r && y > v.y0 - r && y < v.y1 + r) return true; if (x > 19000 && Math.hypot(x - CY_LH[0], y - CY_LH[1]) < 70 + r) return true;
  const a = Math.floor(x / 400), c = Math.floor(y / 400); const t = cyTree(a, c); return !!(t && Math.hypot(x - t[0], y - t[1]) < 13 * t[2] + r && !bkHas(t[0], t[1]));
}
/* cadde lambaları: kavşaktan kavşağa dörder, iki kaldırımda */
function cyLamps(g) { const o = [], X = CY.x0 + g.a * CY.P, Y = CY.y0 + g.b * CY.P; for (const s of [-1, 1]) for (const k of [330, 730, -330, -730]) { o.push([X + s * 128, Y + k], [X + k, Y + s * 128]); } return o; }
/* kameranın çarptığı duvar */
function cyCam(x, y, h) { const g = cyGrid(x, y); if (g) { const b = cyBlk(g.i, g.j); if (b) for (const q of b.B) if (!q.skel && h < q.h + 10 && x > q.x0 - 10 && x < q.x1 + 10 && y > q.y0 - 10 && y < q.y1 + 10) return true; return false; } if (x > 19000) for (const v of CY_VL) if (h < v.fl + v.h + 60 && x > v.x0 - 10 && x < v.x1 + 10 && y > v.y0 - 10 && y < v.y1 + 10) return true; return h < cyH(x, y) + 8; }
/* yerin türü (03pc twGround ile aynı): 1 kaldırım, 2 geçit, 3 çimen, 4 cadde · 5 kum, 6 kaya / kar */
function cyGround(x, y) { const g = cyGrid(x, y); if (g) { if (g.v < CY.rw || g.h < CY.rw) return (g.v < CY.rw && g.h > 128 && g.h < 190) || (g.h < CY.rw && g.v > 128 && g.v < 190) ? 2 : 4; if (g.v < CY.sw || g.h < CY.sw) return 1; const b = cyBlk(g.i, g.j); return b && (b.k === 'park' || b.k === 'saha') ? 3 : 1; } const d = twCrvD(x, y); if (d < TW_CR) return 4; if (d < TW_CS) return 1; if (cyLand(x, y) < 330) return 5; return cyH(x, y) > 1500 ? 6 : 3; }
/* yerin adı */
function cyWhere(x, y) { if (x > CY.bx0 + 200 && x < CY.bx1) return 'KÖPRÜ'; if (x > 19000) return 'ADA'; if (x < -9800) return cyH(x, y) > 2700 ? 'DAĞIN ZİRVESİ' : 'DAĞ'; const g = cyGrid(x, y); if (g) { const b = cyBlk(g.i, g.j); if (b) { if (CY_JOB[b.k] && g.v > CY.sw && g.h > CY.sw) return CY_JOB[b.k].n; if (b.k === 'park') return 'ŞEHİR PARKI'; if (b.k === 'oto') return 'NOVA OTOMOTİV'; if (b.k === 'avm') return 'ŞEHİR ÇARŞISI'; return b.dd < 4300 ? 'ŞEHİR MERKEZİ' : b.dd < 8000 ? 'ÇARŞI MAHALLESİ' : 'YENİ MAHALLE'; } } return cyLand(x, y) < 700 ? 'SAHİL' : 'YENİ MAHALLE'; }
