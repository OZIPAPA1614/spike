/* =====================================================================
   03pc_land · KASABANIN ARAZİSİ: düzensiz sınır, kıvrımlı yollar, göl, çiftlik, orman, çınaraltı, basket sahası ve bunların evleri. (Izgara merkez 03pc_town'da.)
   · Sınır TW_BD noktalarından geçen kapalı eğridir; twEdge(x, y) = sınıra uzaklık (içeride artı). 80 birimlik ızgarada bir kez hesaplanır, aradan okunur.
   · TW_CV kıvrımlı yollar (orta çizgi, 40 birimde bir nokta): yarı genişlik TW_CR asfalt, TW_CS kaldırımın dışı. twCrvD(x, y) = en yakın yola uzaklık.
   · twLandB(B): yol boyunca ev / apartman yerleştirir (tohumlu; hiçbir şeye binmez). Hepsi her tarayıcıda aynı çıkar: rastgele sayı yalnızca _rnd'den.
   · Kasaba x > 2600'de değil, y > 1170 olan her yerdedir (istasyonun planı y ≤ 1140): twEarth(x, y).
   ===================================================================== */
const TWN = { x0: 1300, y0: 1156, x1: 12450, y1: 9700, cx: 6480, cy: 2740, px0: 5840, py0: 2180, px1: 7120, py1: 3380 };
const twEarth = (x, y) => x > 2600 || y > 1170 || cyOn(x, y);
/* kapalı ya da açık Catmull-Rom; s: iki nokta arası (birim) */
function twCurve(C, s, closed) { const P = [], n = C.length, at = i => closed ? C[(i + n) % n] : C[clamp(i, 0, n - 1)]; for (let i = 0; i < (closed ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), m = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / s)); for (let k = 0; k < m; k++) { const t = k / m, t2 = t * t, t3 = t2 * t, f = q => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3); P.push([f(0), f(1)]); } } if (!closed) P.push(C[n - 1].slice()); return P; }
const TW_BD = twCurve([[4600, 1010], [7400, 1010], [10300, 1010], [11150, 1270], [11760, 1330], [12210, 1820], [12060, 2380], [12330, 2920], [12080, 3480], [12310, 4060], [11900, 4720], [11330, 5060], [11200, 5610], [11640, 6060], [11960, 6700], [11690, 7380], [11870, 8020], [11320, 8760], [10520, 8890], [9820, 9370], [9010, 9060], [8300, 9270], [7480, 9010], [6780, 9520], [6010, 9240], [5290, 8900], [4590, 9260], [3790, 8890], [3130, 8360], [3010, 7600], [2440, 7090], [2380, 6400], [2560, 5830], [2060, 5480], [1520, 5130], [1410, 4390], [1570, 3700], [1390, 3010], [1620, 2230], [2140, 1580], [2700, 1200], [3300, 1010]], 110, true)
  .map((p, i, A) => { const q = A[(i + 1) % A.length], o = A[(i + A.length - 1) % A.length], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1, k = p[1] < 1200 ? 0 : (_rnd(i * 7.7) - 0.5) * 70 + 34 * Math.sin(i * 0.9); return [p[0] - dy / l * k, p[1] + dx / l * k]; });
const _tE = { c: 80, w: 0, h: 0, d: null };
function twEdge(x, y) {
  const E = _tE; if (!E.d) { E.w = Math.ceil((TWN.x1 - TWN.x0 + 1200) / E.c) + 2; E.h = Math.ceil((TWN.y1 - TWN.y0 + 1200) / E.c) + 2; E.d = new Float32Array(E.w * E.h); const B = TW_BD, n = B.length; for (let j = 0; j < E.h; j++) for (let i = 0; i < E.w; i++) { const X = TWN.x0 - 600 + i * E.c, Y = TWN.y0 - 600 + j * E.c; let m = 1e12, ins = false; for (let a = 0, b = n - 1; a < n; b = a++) { const p = B[a], q = B[b], dx = q[0] - p[0], dy = q[1] - p[1], t = clamp(((X - p[0]) * dx + (Y - p[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1), ex = X - p[0] - dx * t, ey = Y - p[1] - dy * t; m = Math.min(m, ex * ex + ey * ey); if ((p[1] > Y) !== (q[1] > Y) && X < dx * (Y - p[1]) / dy + p[0]) ins = !ins; } E.d[j * E.w + i] = (ins ? 1 : -1) * Math.sqrt(m); } }
  const u = clamp((x - TWN.x0 + 600) / E.c, 0, E.w - 1.001), v = clamp((y - TWN.y0 + 600) / E.c, 0, E.h - 1.001), i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, k = j * E.w + i, D = E.d; return (D[k] * (1 - f) + D[k + 1] * f) * (1 - g) + (D[k + E.w] * (1 - f) + D[k + E.w + 1] * f) * g;
}
/* ---------- kıvrımlı yollar ---------- */
const TW_CR = 112, TW_CS = 151, TW_CV = [
  [[10390, 1330], [10800, 1400], [11360, 1640], [11700, 2200], [11560, 2850], [11690, 3450], [11470, 4050], [11020, 4500], [10390, 4790]], // doğu mahallesi
  [[10390, 3520], [10850, 3420], [11240, 3060], [11560, 2850]],
  [[10390, 6060], [10850, 6250], [11300, 6720], [11160, 7350], [11300, 7950], [10820, 8360], [10100, 8420], [9500, 8800], [8800, 8540], [8100, 8740], [7400, 8440], [6700, 8930], [5950, 8680], [5200, 8340], [4500, 8690], [3850, 8330], [3500, 7750], [3270, 7200], [2870, 6700], [3090, 6060]], // güney halkası
  [[6480, 6060], [6560, 6500], [6250, 7000], [6650, 7500], [6450, 8000], [6700, 8930]],
  [[8790, 6060], [8860, 6500], [8570, 7000], [8800, 7500], [8600, 8000], [8800, 8540]],
  [[4390, 6060], [4300, 6500], [4650, 7000], [4500, 7500], [4750, 8050], [4500, 8690]],
  [[4650, 7000], [5250, 7230], [5800, 6950], [6250, 7000]],
  [[3090, 1330], [2600, 1540], [2150, 2050], [1870, 2700], [2020, 3250], [2500, 3480], [3090, 3520]], // batı köyü
  [[2020, 3250], [1780, 3800], [1880, 4450], [2320, 4780], [3090, 4790]]
].map(C => twCurve(C, 40));
/* eski kasabadan büyük dünyaya çıkan yollar (03pg): güneyde iki, batıda ve doğuda birer; sınır yalnızca burada açıktır (twGate) */
const CY_GT = [[[6700, 8930], [6620, 9700], [6180, 10250], [6000, 10800]], [[10100, 8420], [10380, 9200], [10220, 10100], [10000, 10800]], [[1810, 3950], [900, 4150], [-900, 3850], [-2202, 4270]], [[11620, 3250], [12500, 3300], [13900, 3800]]].map(C => twCurve(C, 40));
function twGate(x, y) { let m = 1e9; for (const P of CY_GT) for (let i = 1; i < P.length; i += 2) m = Math.min(m, Math.hypot(P[i][0] - x, P[i][1] - y)); return m; }
const _tC = new Map(); function twCrvAdd(P, e, o, c) { for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], s = [a[0], a[1], b[0], b[1], o || 0, c === undefined ? -1 : c]; for (let y = Math.floor((Math.min(a[1], b[1]) - e) / 200); y <= Math.floor((Math.max(a[1], b[1]) + e) / 200); y++) for (let x = Math.floor((Math.min(a[0], b[0]) - e) / 200); x <= Math.floor((Math.max(a[0], b[0]) + e) / 200); x++) { const k = y * 4096 + x; let L = _tC.get(k); if (!L) _tC.set(k, L = []); L.push(s); } } }
TW_CV.forEach(P => twCrvAdd(P, 420)); CY_GT.forEach((P, i) => twCrvAdd(P, 420, 0, i)); // sıra CY_CV ile aynı
/* en yakın kıvrımlı yolun orta çizgisine uzaklık (420'den uzaksa 1e4) */
function twCrvD(x, y, not) { // o: geniş yolun (otoyol) fazladan yarı genişliği düşülür; not: bu sıradaki yol sayılmaz
  const L = _tC.get(Math.floor(y / 200) * 4096 + Math.floor(x / 200)); let m = 1e8, w = 1e8; if (L) for (const s of L) { if (not !== undefined && s[5] === not) continue; const dx = s[2] - s[0], dy = s[3] - s[1], t = clamp(((x - s[0]) * dx + (y - s[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1), ex = x - s[0] - dx * t, ey = y - s[1] - dy * t, d = ex * ex + ey * ey; if (s[4]) w = Math.min(w, Math.sqrt(d) - s[4]); else m = Math.min(m, d); } return Math.max(0, Math.min(Math.sqrt(m), w)); }
/* en yakın yol parçası: { s: parça [x0, y0, x1, y1, CY_CO, yol], t: parçanın neresi (0–1), d: twCrvD gibi uzaklık }; yoksa null (03pg cyH yolu enine düzler) */
const _tCN = { s: null, t: 0, d: 0 };
function twCrvN(x, y) { const L = _tC.get(Math.floor(y / 200) * 4096 + Math.floor(x / 200)); if (!L) return null; let bd = 1e9, bs = null, bt = 0; for (const s of L) { const dx = s[2] - s[0], dy = s[3] - s[1], t = clamp(((x - s[0]) * dx + (y - s[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1), d = Math.hypot(x - s[0] - dx * t, y - s[1] - dy * t) - s[4]; if (d < bd) { bd = d; bs = s; bt = t; } } if (!bs) return null; _tCN.s = bs; _tCN.t = bt; _tCN.d = bd; return _tCN; }
/* ---------- göl (üst üste daireler), çiftlik, orman, çınaraltı, basket ---------- */
const TW_LK = [[9900, 7150, 430], [10340, 7330, 380], [9620, 7560, 330], [10130, 6890, 300], [10010, 7700, 260]], TW_PIER = [9420, 7120, 9760, 7176], twLake = (x, y) => { let m = 1e9; for (const c of TW_LK) m = Math.min(m, Math.hypot(x - c[0], y - c[1]) - c[2]); return m; };
const TW_FARM = { x0: 7010, y0: 6330, x1: 8330, y1: 8120, bx: 7900, by: 6440, mx: 7240, my: 6560 }, TW_FOR = { x0: 3520, y0: 6330, x1: 4200, y1: 7300, fx: 3860, fy: 6800 }, TW_CIN = [2480, 2560], TW_BSK = [10700, 2060, 11180, 2340];
const TW_FLD = [[7070, 6800, 7600, 7180, 0], [7740, 6800, 8270, 7180, 1], [7070, 7320, 7600, 7700, 2], [7740, 7320, 8270, 7700, 3]]; // tarlalar: buğday, ayçiçeği, lahana, mısır
const TW_COW = [[7180, 7860, 0.4, 0], [7400, 7960, 2.2, 0], [7700, 7880, -0.7, 0], [7960, 7980, 1.4, 0], [8180, 7850, 3.6, 0], [7560, 6480, 0.9, 1], [7650, 6580, 2.6, 1], [7500, 6620, -1.2, 1], [7690, 6440, 4.1, 1]]; // inek, koyun
const TW_TEA = [[2330, 2430], [2640, 2440], [2320, 2690], [2650, 2700]], TW_PIC = [[3720, 6600], [4020, 6640], [3700, 7050]]; // çay bahçesi masaları, piknik masaları
const twLandIn = (x, y, r) => twLake(x, y) < 90 + r || [TW_FARM, TW_FOR].some(q => x > q.x0 - r && x < q.x1 + r && y > q.y0 - r && y < q.y1 + r) || Math.hypot(x - TW_CIN[0], y - TW_CIN[1]) < 300 + r || (x > TW_BSK[0] - 40 - r && x < TW_BSK[2] + 40 + r && y > TW_BSK[1] - 40 - r && y < TW_BSK[3] + 40 + r);
/* yerin adı */
function twLandAt(x, y) { return twLake(x, y) < 130 ? 'GÖL' : x > TW_FARM.x0 && x < TW_FARM.x1 && y > TW_FARM.y0 && y < TW_FARM.y1 ? 'ÇİFTLİK' : x > TW_FOR.x0 - 40 && x < TW_FOR.x1 + 40 && y > TW_FOR.y0 - 40 && y < TW_FOR.y1 + 40 ? 'ORMAN PARKI' : Math.hypot(x - TW_CIN[0], y - TW_CIN[1]) < 280 ? 'ÇINARALTI' : x > TW_BSK[0] - 30 && x < TW_BSK[2] + 30 && y > TW_BSK[1] - 30 && y < TW_BSK[3] + 30 ? 'BASKET SAHASI' : ''; }
/* ---------- yol boyundaki binalar; TW_PN: kapıdan kaldırıma yollar ---------- */
const TW_PN = [];
function twLandB(B) {
  const out = [], R = i => _rnd(i * 2.17 + 41), hit = (q, m) => B.concat(out).some(b => q[0] < b.x1 + m && q[2] > b.x0 - m && q[1] < b.y1 + m && q[3] > b.y0 - m) || TW_PN.some(p => q[0] < p[2] + 8 && q[2] > p[0] - 8 && q[1] < p[3] + 8 && q[3] > p[1] - 8), old = q => q[2] > 2952 - 30 && q[0] < 10528 + 30 && q[1] < 6198 + 30;
  let nh = 19, na = 23, sp = [['gkaf', 'kafe', 260, 340, 'GÖL KAFE', '#1f7a8c'], ['mmar', 'market', 240, 400, 'MAHALLE MARKETİ', '#2e7d32']]; const fit = (P, k0, side, S, W, D) => { for (let k = k0; k < P.length - 4; k++) { const a = P[k - 1], b = P[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l * side, ny = (b[0] - a[0]) / l * side, v = Math.abs(ny) > Math.abs(nx), f = v ? (ny > 0 ? 'n' : 's') : nx > 0 ? 'w' : 'e', w = v ? W : D, d = v ? D : W; if (Math.max(Math.abs(nx), Math.abs(ny)) < 0.78) continue;
    for (let o = D / 2 + 170; o < D / 2 + 260; o += 18) { const cx = Math.round((P[k][0] + nx * o) / 10) * 10, cy = Math.round((P[k][1] + ny * o) / 10) * 10, q = [cx - w / 2, cy - d / 2, cx + w / 2, cy + d / 2]; if (old(q) || hit(q, 62)) continue; let ok = true; for (let i = 0; i <= 8 && ok; i++) for (let j = 0; j <= 8 && ok; j++) { if (i > 0 && i < 8 && j > 0 && j < 8) continue; const x = lerp(q[0], q[2], i / 8), y = lerp(q[1], q[3], j / 8); if (twCrvD(x, y) < 164 || twEdge(x, y) < 70 || twLandIn(x, y, 20)) ok = false; } if (!ok) continue;
      // kapının önünden kaldırıma
      const fx = f === 'e' ? 1 : f === 'w' ? -1 : 0, fy = f === 's' ? 1 : f === 'n' ? -1 : 0, X = cx + fx * w / 2, Y = cy + fy * d / 2; let e = 0; while (e < 260 && twCrvD(X + fx * e, Y + fy * e) > TW_CS - 14) e += 10; if (e >= 260) continue; const p = fx ? [Math.min(X, X + fx * e), Y - 34, Math.max(X, X + fx * e), Y + 34] : [X - 34, Math.min(Y, Y + fy * e), X + 34, Math.max(Y, Y + fy * e)]; if (hit([p[0] - 12, p[1] - 12, p[2] + 12, p[3] + 12], 0)) continue; return { q, f, p, k }; } } return null; };
  const put = (P, k0, side, S, i) => { const r = fit(P, k0, side, S, S[2], S[3]); if (!r) return 0; const q = r.q, n = out.length; TW_PN.push(r.p); if (S[1] === 'ev') out.push(_tH('H' + nh++, q[0], q[1], r.f, _TC[Math.floor(R(i) * 10)], _TR[Math.floor(R(i + 9) * 6)])); else if (S[1] === 'apt') out.push(_tb('apt' + na++, 'apt', q[0], q[1], q[2], q[3], r.f, 400 + Math.round(R(i) * 11) * 20, _TC[Math.floor(R(i + 3) * 10)], _TC[0])); else out.push(_tb(S[0], S[1], q[0], q[1], q[2], q[3], r.f, 270, _TC[S[0] === 'gkaf' ? 7 : 2], [0.95, 0.93, 0.88], S[4], S[5])); void n; return r.k + Math.round(((r.f === 'n' || r.f === 's' ? q[2] - q[0] : q[3] - q[1]) + 60) / 40); };
  // önce özel dükkânlar: kafe gölün batısındaki yolda, market orman yolunda
  put(TW_CV[4], 14, 1, sp[0], 1) || put(TW_CV[4], 14, -1, sp[0], 1); put(TW_CV[5], 26, 1, sp[1], 2) || put(TW_CV[5], 26, -1, sp[1], 2);
  TW_CV.forEach((P, c) => { for (const side of [1, -1]) { let k = 5 + Math.floor(R(c * 5 + side) * 5), i = c * 100 + (side > 0 ? 0 : 50); while (k && k < P.length - 6) { const apt = c < 2 ? R(i) > 0.55 : c > 6 ? false : R(i) > 0.8; k = put(P, k, side, apt ? ['', 'apt', 330, 330] : ['', 'ev', 320, 320], i++); if (k) k += Math.floor(R(i * 3) * 9); } } });
  return out;
}
