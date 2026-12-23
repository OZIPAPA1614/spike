/* =====================================================================
   03pc · KASABA (mantık): evin bahçe kapısından çıkınca küçük bir şehir — park, çarşı, pastane, restoranlar, mağazalar, hastane, berber, NPC'lerin
          evleri (hepsinin içine girilir), STADYUM ve PLAZA'nın gerçek haritaları (boş stat, içinde top; PLAZA'da müşteriler). Çizim 07wc, sözler 03pd.
   · Yerleşim: TW_B binalar (yerel eksen: u cephe boyunca, v kapıdan içeri; b.P(u, v)), TW_KIND eşyalar + duracak yerler (TW_PL['pasta.s1']).
   · Yaşayanlar TW_N: günlük programı (yer:saniye) olan döngü. Nerede oldukları yalnızca saatin işlevidir (twAt): ağ trafiği yok, odadaki herkes aynı kişiyi
     aynı yerde görür. Konuşunca kendi ekranında durur (p.lag), sonra adımını açıp yetişir. Yollar ızgarada A* (kaldırım ucuz, cadde pahalı), kare başına birkaç ms.
   · e: hangi sondan sonra kasabaya yerleştiği (1 ilk ajan, 2 Hakem, 3 On iki numara, 4 Teknisyen, 5 Spiker, 6 kopyalar): yalnızca o sonu görene görünür.
   · Harita gezisi TWM: konum x + 20000 (stat) / + 40000 (PLAZA) = 40. / 41. bölge; harita yalnızca gezenin cihazında yüklenir.
   ===================================================================== */
const TWN = { x0: 4040, y0: 1156, x1: 8600, y1: 4300, cx: 6480, cy: 2740, px0: 5840, py0: 2180, px1: 7120, py1: 3380 };
const TW_RD = [[4040, 1232, 8600, 1428], [5590, 1428, 5790, 3430], [7170, 1428, 7370, 3430], [5790, 1960, 7170, 2130], [4040, 3430, 8600, 3610]]; // caddeler
const TW_ZB = [[6430, 1232, 6530, 1428], [6430, 1960, 6530, 2130], [6430, 3430, 6530, 3610], [5590, 2700, 5790, 2790], [7170, 2700, 7370, 2790], [5590, 3250, 5790, 3340], [7170, 3250, 7370, 3340], [5250, 1232, 5340, 1428], [4715, 1232, 4805, 1428], [5660, 3430, 5750, 3610], [7230, 3430, 7320, 3610], [7230, 1232, 7320, 1428], [5640, 1232, 5730, 1428]]; // yaya geçitleri
const TW_PT = [[6430, 2180, 6530, 3380], [5840, 2700, 7120, 2790], [6390, 1470, 6570, 1912], [5940, 2280, 7020, 2330], [5940, 3230, 7020, 3280], [5940, 2280, 5990, 3280], [6970, 2280, 7020, 3280], [6300, 3658, 6660, 4060]]; // parkın yolları, çarşı geçidi, oyun alanı
const TW_T = 14, TW_CH = 150; // duvar kalınlığı, tavan
/* binalar: k tür, f cephe yönü, h2 dış yükseklik, c dış / i iç renk, r çatı rengi (homes: beşik çatı) */
const TW_B = [
  { id: 'plak', k: 'plak', x0: 5850, y0: 1500, x1: 6100, y1: 1900, f: 's', h2: 292, c: [0.93, 0.74, 0.62], i: [0.86, 0.8, 0.9], s: ['♪ PLAKÇI', '#7a3fa0'] },
  { id: 'pasta', k: 'pasta', x0: 6120, y0: 1500, x1: 6390, y1: 1900, f: 's', h2: 330, c: [0.98, 0.86, 0.88], i: [1, 0.94, 0.92], s: ['PASTANE', '#d6447a'] },
  { id: 'rest', k: 'rest', x0: 6570, y0: 1500, x1: 6860, y1: 1900, f: 's', h2: 300, c: [0.96, 0.9, 0.72], i: [0.98, 0.93, 0.82], s: ['LOKANTA', '#b5402c'] },
  { id: 'market', k: 'market', x0: 6880, y0: 1500, x1: 7120, y1: 1900, f: 's', h2: 270, c: [0.8, 0.9, 0.82], i: [0.95, 0.97, 0.95], s: ['MARKET', '#2c8a4b'] },
  { id: 'hast', k: 'hast', x0: 4960, y0: 2180, x1: 5540, y1: 2800, f: 'e', h2: 420, c: [0.95, 0.97, 0.98], i: [0.93, 0.98, 0.98], s: ['HASTANE', '#d8323c'] },
  { id: 'giyim', k: 'giyim', x0: 5160, y0: 2830, x1: 5540, y1: 3090, f: 'e', h2: 290, c: [0.72, 0.82, 0.92], i: [0.97, 0.95, 0.93], s: ['GİYİM', '#22577f'] },
  { id: 'kebap', k: 'kebap', x0: 5160, y0: 3110, x1: 5540, y1: 3370, f: 'e', h2: 260, c: [0.92, 0.66, 0.5], i: [0.98, 0.9, 0.78], s: ['KEBAPÇI', '#c2541c'] },
  { id: 'kafe', k: 'kafe', x0: 7420, y0: 2830, x1: 7760, y1: 3090, f: 'w', h2: 280, c: [0.78, 0.68, 0.58], i: [0.94, 0.88, 0.8], s: ['KAFE', '#5a3a22'] },
  { id: 'berber', k: 'berber', x0: 7420, y0: 3110, x1: 7760, y1: 3370, f: 'w', h2: 262, c: [0.86, 0.9, 0.95], i: [0.94, 0.96, 0.98], s: ['BERBER', '#1f5f9e'] },
  { id: 'H1', k: 'ev', x0: 5130, y0: 3700, x1: 5450, y1: 4020, f: 'n', c: [0.96, 0.9, 0.78], i: [0.98, 0.95, 0.88], r: [0.72, 0.28, 0.2] }, { id: 'H2', k: 'ev', x0: 5560, y0: 3700, x1: 5880, y1: 4020, f: 'n', c: [0.82, 0.9, 0.95], i: [0.92, 0.96, 1], r: [0.3, 0.4, 0.55] },
  { id: 'H3', k: 'ev', x0: 5970, y0: 3700, x1: 6290, y1: 4020, f: 'n', c: [0.86, 0.92, 0.82], i: [0.95, 0.98, 0.92], r: [0.62, 0.3, 0.2] }, { id: 'H4', k: 'ev', x0: 6680, y0: 3700, x1: 7000, y1: 4020, f: 'n', c: [0.97, 0.88, 0.88], i: [1, 0.95, 0.95], r: [0.42, 0.3, 0.24] },
  { id: 'H5', k: 'ev', x0: 7110, y0: 3700, x1: 7430, y1: 4020, f: 'n', c: [0.95, 0.84, 0.7], i: [0.98, 0.93, 0.85], r: [0.66, 0.34, 0.2] }, { id: 'H6', k: 'ev', x0: 7540, y0: 3700, x1: 7860, y1: 4020, f: 'n', c: [0.84, 0.8, 0.92], i: [0.95, 0.93, 1], r: [0.36, 0.42, 0.5] },
  { id: 'H7', k: 'ev', x0: 5130, y0: 1510, x1: 5450, y1: 1830, f: 'n', c: [0.98, 0.94, 0.9], i: [0.98, 0.96, 0.92], r: [0.62, 0.3, 0.2] }, { id: 'H8', k: 'ev', x0: 7520, y0: 1510, x1: 7840, y1: 1830, f: 'n', c: [0.8, 0.9, 0.86], i: [0.94, 0.98, 0.95], r: [0.3, 0.4, 0.55] }
];
const TW_MALL = { x0: 7420, y0: 2180, x1: 8260, y1: 2780, h: 330, dy: 2480 }, TW_STAD = { x: 4760, y: 640, rx: 690, ry: 470, h: 300 }; // PLAZA ve STADYUM'un dışı
/* eşyalar [u0, v0, u1, v1, yükseklik] ve yerler ad: [u, v, bakış (0 = kapıya), ne yapar]; W cephe, D derinlik */
const TW_KIND = {
  pasta: { b: [[20, 250, 190, 285, 42], [20, 366, 250, 386, 110], [35, 80, 75, 120, 30], [195, 80, 235, 120, 30], [35, 170, 75, 210, 30]], p: { k1: [100, 322, 0, 'work'], c1: [85, 222, Math.PI, 'stand'], c2: [150, 215, Math.PI, 'phone'], s1: [55, 62, Math.PI, 'eat'], s2: [55, 138, 0, 'eat'], s3: [215, 62, Math.PI, 'eat'], s4: [215, 138, 0, 'eat'] } },
  rest: { b: [[20, 270, 220, 300, 44], [20, 366, 270, 386, 60], [40, 70, 80, 110, 30], [210, 70, 250, 110, 30], [40, 170, 80, 210, 30], [210, 170, 250, 210, 30]], p: { k1: [120, 336, Math.PI, 'cook'], w1: [150, 240, Math.PI, 'tray'], w2: [104, 150, Math.PI / 2, 'talk'], w3: [184, 150, -Math.PI / 2, 'talk'], s1: [60, 52, Math.PI, 'eat'], s2: [60, 128, 0, 'eat'], s3: [230, 52, Math.PI, 'eat'], s4: [230, 128, 0, 'eat'], s5: [60, 152, Math.PI, 'eat'], s6: [230, 228, 0, 'eat'] } },
  kebap: { b: [[20, 262, 190, 292, 44], [20, 348, 240, 366, 60], [35, 80, 75, 120, 30], [185, 80, 225, 120, 30]], p: { k1: [110, 322, 0, 'cut'], c1: [90, 236, Math.PI, 'stand'], s1: [55, 62, Math.PI, 'eat'], s2: [55, 138, 0, 'eat'], s3: [205, 62, Math.PI, 'eat'], s4: [205, 138, 0, 'eat'] } },
  kafe: { b: [[20, 222, 190, 252, 44], [20, 308, 240, 326, 90], [35, 80, 75, 120, 30], [185, 80, 225, 120, 30]], p: { k1: [100, 284, 0, 'work'], c1: [90, 196, Math.PI, 'stand'], s1: [55, 62, Math.PI, 'drink'], s2: [55, 138, 0, 'drink'], s3: [205, 62, Math.PI, 'drink'], s4: [205, 138, 0, 'read'] } },
  market: { b: [[150, 50, 222, 74, 40], [20, 120, 88, 146, 80], [20, 196, 88, 222, 80], [152, 134, 220, 160, 80], [152, 210, 220, 236, 80], [20, 368, 220, 386, 118]], p: { k1: [190, 98, 0, 'work'], c1: [128, 60, -Math.PI / 2, 'stand'], b1: [106, 172, Math.PI / 2, 'browse'], b2: [130, 185, -Math.PI / 2, 'browse'], b3: [90, 336, Math.PI, 'browse'] } },
  giyim: { b: [[40, 110, 100, 136, 62], [160, 110, 220, 136, 62], [40, 200, 100, 226, 62], [160, 290, 236, 314, 42], [26, 24, 46, 44, 80], [214, 24, 234, 44, 80]], p: { k1: [198, 338, 0, 'work'], b1: [70, 165, 0, 'browse'], b2: [190, 165, 0, 'browse'], m1: [70, 292, Math.PI / 2, 'mirror'], c1: [150, 262, Math.PI, 'stand'] } },
  plak: { b: [[20, 90, 58, 250, 40], [192, 90, 230, 250, 40], [60, 300, 190, 324, 44]], p: { k1: [125, 354, 0, 'work'], b1: [84, 170, Math.PI / 2, 'browse'], b2: [166, 200, -Math.PI / 2, 'browse'], d1: [110, 240, 0, 'dance'], d2: [146, 120, Math.PI, 'dance'] } },
  berber: { b: [[14, 80, 32, 236, 46]], p: { k1: [92, 112, Math.PI / 2, 'cut'], k2: [92, 200, Math.PI / 2, 'cut'], s1: [62, 112, Math.PI / 2, 'sit'], s2: [62, 200, Math.PI / 2, 'sit'], w1: [228, 110, Math.PI / 2, 'read'], w2: [228, 160, Math.PI / 2, 'phone1'] } },
  hast: { b: [[230, 200, 390, 232, 44], [14, 330, 270, 342, 150], [350, 330, 606, 342, 150], [60, 470, 112, 566, 26], [180, 470, 232, 566, 26], [390, 470, 442, 566, 26], [510, 470, 562, 566, 26], [450, 100, 540, 136, 34]], p: { k1: [310, 264, 0, 'work'], c1: [310, 172, Math.PI, 'stand'], w1: [46, 90, -Math.PI / 2, 'sit'], w2: [46, 134, -Math.PI / 2, 'phone1'], w3: [46, 178, -Math.PI / 2, 'read'], d1: [146, 500, Math.PI / 2, 'talk'], d2: [476, 500, Math.PI / 2, 'talk'], doc: [495, 164, 0, 'read'], e1: [495, 76, Math.PI, 'sit'], b1: [86, 482, 0, 'lie'], b2: [416, 482, 0, 'lie'] } },
  ev: { b: [[14, 110, 44, 204, 30], [205, 88, 255, 132, 30], [180, 284, 306, 306, 42], [148, 280, 178, 306, 104], [20, 226, 112, 300, 26], [286, 180, 306, 250, 112], [96, 60, 104, 60, 0]], p: { so1: [38, 134, -Math.PI / 2, 'sit'], so2: [38, 178, -Math.PI / 2, 'read'], ch1: [230, 70, Math.PI, 'eat'], ch2: [230, 150, 0, 'eat'], st1: [240, 262, Math.PI, 'cook'], bed: [34, 262, Math.PI / 2 * -1, 'lie'], gd: [54, -22, 0, 'water'], dr: [160, -20, Math.PI, 'knock'], in: [160, 190, 0, 'stand'] } }
};
const TW_WALL = [], TW_BOX = [], TW_CIR = [], TW_PL = {}; // [x0, y0, x1, y1, yükseklik]
for (const b of TW_B) {
  const v = b.f === 's' || b.f === 'n'; b.W = v ? b.x1 - b.x0 : b.y1 - b.y0; b.D = v ? b.y1 - b.y0 : b.x1 - b.x0; b.a = { s: Math.PI / 2, n: -Math.PI / 2, e: 0, w: Math.PI }[b.f];
  b.P = b.f === 's' ? (u, w) => [b.x0 + u, b.y1 - w] : b.f === 'n' ? (u, w) => [b.x1 - u, b.y0 + w] : b.f === 'e' ? (u, w) => [b.x1 - w, b.y1 - u] : (u, w) => [b.x0 + w, b.y0 + u];
  b.R = (u0, w0, u1, w1) => { const p = b.P(u0, w0), q = b.P(u1, w1); return [Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[0], q[0]), Math.max(p[1], q[1])]; };
  b.d0 = b.W / 2 - 50; b.d1 = b.W / 2 + 50; b.h = TW_CH; if (!b.h2) b.h2 = TW_CH; const T = TW_T; // kapı cephenin ortasında
  for (const q of [[0, 0, b.d0, T], [b.d1, 0, b.W, T], [0, b.D - T, b.W, b.D], [0, 0, T, b.D], [b.W - T, 0, b.W, b.D]]) { const r = b.R(...q).concat(b.h2); TW_BOX.push(r); TW_WALL.push(r); }
  const K = TW_KIND[b.k]; for (const q of K.b) if (q[4]) { const r = b.R(q[0], q[1], q[2], q[3]).concat(q[4]); TW_BOX.push(r); if (q[4] > 100) TW_WALL.push(r); }
  for (const n in K.p) { const q = K.p[n], p = b.P(q[0], q[1]); TW_PL[b.id + '.' + n] = [p[0], p[1], b.a + q[2], q[3]]; }
}
for (const q of [[TW_MALL.x0, TW_MALL.y0, TW_MALL.x1, TW_MALL.y1, TW_MALL.h]]) { TW_BOX.push(q); TW_WALL.push(q); }
/* park: banklar [x, y, açı], ağaçlar [x, y, ölçek, tür], lambalar; çeşme, heykel, gölet, sahne, oyun alanı */
const TW_FN = [6480, 2430, 64], TW_PO = [6880, 3060, 104], TW_ST = [6300, 2480], TW_FB = [6170, 3010], TW_PG = [6480, 3860];
const TW_BN = [[6400, 2560, 0], [6560, 2560, Math.PI], [6390, 3300, 0], [6930, 2822, -Math.PI / 2], [6220, 2676, Math.PI / 2], [6760, 2676, Math.PI / 2], [6400, 3120, 0], [6720, 3060, 0], [6330, 3700, Math.PI / 2], [6630, 3700, Math.PI / 2], [6050, 2356, Math.PI / 2], [6920, 2356, Math.PI / 2]];
const TW_TR = [[5880, 2220, 0.9, 0], [6120, 2210, 1, 1], [6330, 2220, 0.85, 0], [6640, 2220, 0.9, 0], [6860, 2210, 1, 1], [7080, 2220, 0.9, 0], [5880, 2480, 1, 1], [5885, 2900, 0.95, 0], [5880, 3340, 1, 0], [6130, 3340, 0.9, 1], [6250, 3345, 0.85, 0], [6760, 3345, 0.9, 0], [6860, 3340, 1, 1], [7080, 3340, 0.95, 0], [7080, 2560, 1, 0], [7085, 2920, 0.9, 1], [6130, 2520, 0.9, 0], [6830, 2520, 0.95, 0], [6780, 3200, 0.85, 0],
  [4920, 1560, 1, 0], [4800, 1720, 1.2, 1], [4640, 1560, 1.1, 0], [5490, 1700, 0.8, 0], [4880, 2300, 1.1, 1], [4800, 2620, 1.2, 0], [4900, 2940, 1, 1], [5040, 3200, 1.1, 0], [4760, 3180, 1.3, 1], [7900, 1600, 1, 0], [8060, 1750, 1.2, 1], [8240, 1560, 1.1, 0], [7960, 2960, 1.1, 0], [8140, 3120, 1.2, 1], [7900, 3260, 1, 0], [8380, 2960, 1.3, 0], [5010, 3800, 1.1, 0], [4820, 3900, 1.2, 1], [5500, 4080, 1, 0], [5925, 4060, 1, 1], [6480, 4120, 1.1, 0], [7055, 4070, 1, 0], [7485, 4080, 1, 1], [7960, 3860, 1.1, 0], [8160, 3960, 1.2, 1], [4500, 1900, 1.3, 1], [4420, 2400, 1.2, 0], [4460, 3050, 1.4, 1], [8420, 2100, 1.3, 1], [8460, 3850, 1.3, 0], [4400, 3850, 1.3, 0]];
const TW_LP = []; for (const y of [1206, 1454]) for (let x = 4300; x < 8500; x += 380) if (y > 1300 || Math.abs(x - 6482) > 90) TW_LP.push([x, y]); for (const x of [5564, 5816, 7144, 7396]) for (let y = 1700; y < 3380; y += 420) if (Math.abs(y - 2480) > 60 || x < 7390) TW_LP.push([x, y]); for (let x = 4460; x < 8500; x += 380) TW_LP.push([x, 3636]); for (const q of [[6400, 2310], [6560, 2310], [6400, 2830], [6560, 2830], [5960, 2830], [7000, 2830]]) TW_LP.push(q);
const TW_CARS = [[5060, 1262, 0, 0], [5850, 1262, 0, 1], [7000, 1400, Math.PI, 2], [8000, 1262, 0, 3], [5614, 2050, Math.PI / 2, 4], [7346, 1620, -Math.PI / 2, 1], [5200, 3456, 0, 2], [7900, 3584, Math.PI, 0], [6000, 3584, Math.PI, 3]]; // park etmiş arabalar
for (const q of TW_TR) TW_CIR.push([q[0], q[1], 13 * q[2]]); for (const q of TW_LP) TW_CIR.push([q[0], q[1], 6]); TW_CIR.push(TW_FN, TW_PO, [TW_ST[0], TW_ST[1], 34]);
for (const q of TW_CARS) { const v = Math.abs(Math.sin(q[2])) > 0.5; TW_BOX.push([q[0] - (v ? 40 : 100), q[1] - (v ? 100 : 40), q[0] + (v ? 40 : 100), q[1] + (v ? 100 : 40), 60]); }
for (const q of TW_BN) { const c = Math.cos(q[2]), s = Math.sin(q[2]), w = Math.abs(s) * 40 + Math.abs(c) * 7, d = Math.abs(c) * 40 + Math.abs(s) * 7; TW_BOX.push([q[0] - c * 9 - w, q[1] - s * 9 - d, q[0] - c * 9 + w, q[1] - s * 9 + d, 30]); }
TW_BOX.push([6380, 3960, 6400, 4040, 60], [6560, 3800, 6640, 3830, 60], [6350, 3830, 6440, 3850, 70], [5800, 3700, 5800, 3700, 0]); // kaydırak, tahterevalli, salıncak
TW_BN.forEach((q, i) => { const c = Math.cos(q[2]), s = Math.sin(q[2]); for (const k of [0, 1]) TW_PL['b.' + (i * 2 + k)] = [q[0] + s * (k ? 17 : -17) + c * 2, q[1] - c * (k ? 17 : -17) + s * 2, q[2], 'sit']; });
Object.assign(TW_PL, { 'f.1': [6392, 2446, 0, 'stand'], 'f.2': [6568, 2420, Math.PI, 'phone'], 'f.gt': [6480, 2524, Math.PI / 2, 'guitar'], 'f.l1': [6440, 2600, -0.9, 'talk'], 'f.l2': [6524, 2606, -2.2, 'dance'], 'p.fish': [6760, 3010, 0.3, 'fish'], 'p.duck': [6880, 2938, Math.PI / 2, 'feed'], 'p.pt': [6700, 2880, 0.8, 'paint'], 'p.run1': [5965, 2305, 0, 'stretch'], 'p.run2': [6995, 2305, 0, 'pass'], 'p.run3': [6995, 3255, 0, 'pass'], 'p.run4': [5965, 3255, 0, 'pass'], 'fb.r': [6170, 3130, -Math.PI / 2, 'whistle'], 'fb.1': [6100, 2960, 0, 'play'], 'fb.2': [6240, 2960, 0, 'play'], 'fb.3': [6100, 3060, 0, 'play'], 'fb.4': [6240, 3060, 0, 'play'],
  'pg.1': [6420, 3800, -Math.PI / 2, 'play'], 'pg.2': [6520, 3900, 0, 'play'], 'pg.3': [6600, 3866, -Math.PI / 2, 'play'], 'st.1': [6300, 2548, -Math.PI / 2, 'stand'], 'st.2': [6344, 2540, -1.9, 'phone'], 'bus.1': [5480, 1464, -Math.PI / 2, 'phone'], 'bus.2': [5410, 1464, -Math.PI / 2, 'stand'], 'sg.1': [4700, 1200, -Math.PI / 2, 'stand'], 'pz.1': [7396, 2400, Math.PI, 'phone'], 'sw.1': [5815, 1912, 0, 'sweep'], 'sw.2': [6480, 1700, -Math.PI / 2, 'sweep'], 'sw.3': [7146, 1930, 0, 'sweep'], 'sw.4': [6480, 2290, 0, 'sweep'], 'al.1': [6446, 1640, 0, 'talk'], 'al.2': [6490, 1640, Math.PI, 'talk'], 'gate': [6482, 1186, -Math.PI / 2, 'wave'] });

/* ---------- çarpışma (03o rmFree / rmCamIn'den) ---------- */
const twIn = (x, y) => x > 3900 && x < 9000 && y > 1140 && y < 4400;
function twHit(x, y, r) { for (const b of TW_BOX) if (b[4] && x > b[0] - r && x < b[2] + r && y > b[1] - r && y < b[3] + r) return true; for (const c of TW_CIR) { const a = x - c[0], d = y - c[1], m = c[2] + r; if (a * a + d * d < m * m) return true; } return false; }
function twCamHit(x, y, h) { for (const b of TW_WALL) if (h < b[4] + 6 && x > b[0] - 8 && x < b[2] + 8 && y > b[1] - 8 && y < b[3] + 8) return true; return false; }
function twBldAt(x, y) { if (!twIn(x, y)) return null; for (const b of TW_B) if (x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1) return b; return null; }
const twR4 = (x, y, L, e) => L.some(q => x >= q[0] - (e || 0) && x <= q[2] + (e || 0) && y >= q[1] - (e || 0) && y <= q[3] + (e || 0));
/* yerin türü: 0 iç mekân, 1 kaldırım / yol, 2 yaya geçidi, 3 çimen, 4 cadde */
function twGround(x, y) { if (twBldAt(x, y)) return 0; if (twR4(x, y, TW_ZB)) return 2; if (twR4(x, y, TW_RD)) return 4; if (twR4(x, y, TW_PT) || twR4(x, y, TW_RD, 48)) return 1; return 3; }
function twSurf(x, y) { const b = twBldAt(x, y); return b ? b.k === 'ev' || b.k === 'plak' || b.k === 'kafe' || b.k === 'giyim' ? 'ahsap' : 'karo' : twGround(x, y) === 3 ? 'cim' : 'beton'; }

/* ---------- YOLLAR ---------- */
const TWG = { c: 30, w: 0, h: 0, g: null, q: [], job: null }; TWG.w = Math.ceil((TWN.x1 - TWN.x0) / TWG.c); TWG.h = Math.ceil((TWN.y1 - TWN.y0) / TWG.c);
const twCell = (x, y) => clamp(Math.floor((y - TWN.y0) / TWG.c), 0, TWG.h - 1) * TWG.w + clamp(Math.floor((x - TWN.x0) / TWG.c), 0, TWG.w - 1), twXY = k => [TWN.x0 + (k % TWG.w + 0.5) * TWG.c, TWN.y0 + (Math.floor(k / TWG.w) + 0.5) * TWG.c];
function twGrid() { if (TWG.g) return; const g = TWG.g = new Uint8Array(TWG.w * TWG.h); for (let k = 0; k < g.length; k++) { const [x, y] = twXY(k); g[k] = twHit(x, y, 13) ? 0 : [10, 10, 11, 17, 60][twGround(x, y)]; } }
/* yarıda kesilebilen A*: iş = { a, b, done(path) } */
function twPathJob(a, b, done) {
  const N = TWG.w * TWG.h, G = new Float64Array(N).fill(1e12), F = new Int32Array(N).fill(-1), C = new Uint8Array(N), heap = [], s = twNearCell(a[0], a[1]), e = twNearCell(b[0], b[1]), ex = e % TWG.w, ey = Math.floor(e / TWG.w);
  const h = k => { const dx = Math.abs(k % TWG.w - ex), dy = Math.abs(Math.floor(k / TWG.w) - ey); return 10 * Math.max(dx, dy) + 4 * Math.min(dx, dy); }, less = (p, q) => p[0] < q[0] || (p[0] === q[0] && p[1] < q[1]);
  const push = v => { let i = heap.push(v) - 1; while (i) { const p = (i - 1) >> 1; if (!less(v, heap[p])) break; heap[i] = heap[p]; i = p; } heap[i] = v; }, pop = () => { const t = heap[0], v = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && less(heap[c + 1], heap[c])) c++; if (!less(heap[c], v)) break; heap[i] = heap[c]; i = c; } heap[i] = v; } return t; };
  G[s] = 0; push([h(s), s]);
  return n => { // n düğüm işle; bitince true
    while (n-- > 0) {
      if (!heap.length) { done([a, b]); return true; } const k = pop()[1]; if (C[k]) continue; C[k] = 1;
      if (k === e) { const L = [b]; for (let q = k; q >= 0; q = F[q]) L.unshift(twXY(q)); L[0] = a; L.splice(L.length - 2, 1); done(twSmooth(L)); return true; }
      const x = k % TWG.w, y = Math.floor(k / TWG.w); for (let i = 0; i < 8; i++) { const dx = [1, -1, 0, 0, 1, 1, -1, -1][i], dy = [0, 0, 1, -1, 1, -1, 1, -1][i], X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= TWG.w || Y >= TWG.h) continue; const m = Y * TWG.w + X, g = TWG.g[m]; if (!g || C[m] || (dx && dy && (!TWG.g[y * TWG.w + X] || !TWG.g[Y * TWG.w + x]))) continue; const c = G[k] + g * (dx && dy ? 1.41 : 1); if (c < G[m]) { G[m] = c; F[m] = k; push([c + h(m), m]); } }
    } return false;
  };
}
function twNearCell(x, y) { const k = twCell(x, y); if (TWG.g[k]) return k; let b = k, bd = 1e9; const cx = k % TWG.w, cy = Math.floor(k / TWG.w); for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const X = cx + i, Y = cy + j; if (X < 0 || Y < 0 || X >= TWG.w || Y >= TWG.h) continue; const m = Y * TWG.w + X; if (!TWG.g[m]) continue; const p = twXY(m), d = Math.hypot(p[0] - x, p[1] - y); if (d < bd && !twWallBetween(x, y, p[0], p[1])) { bd = d; b = m; } } return b; }
function twWallBetween(x0, y0, x1, y1) { for (let i = 1; i < 8; i++) { const u = i / 8; if (twCamHitR(lerp(x0, x1, u), lerp(y0, y1, u))) return true; } return false; }
function twCamHitR(x, y) { for (const b of TW_WALL) if (x > b[0] && x < b[2] && y > b[1] && y < b[3]) return true; return false; }
/* düz giden noktaları at, köşeleri yuvarla */
function twSmooth(L) { const A = [L[0]]; for (let i = 1; i + 1 < L.length; i++) { const p = A[A.length - 1], q = L[i], r = L[i + 1]; if (Math.abs((q[0] - p[0]) * (r[1] - q[1]) - (q[1] - p[1]) * (r[0] - q[0])) > 1) A.push(q); } A.push(L[L.length - 1]); if (A.length < 3) return A; const B = [A[0]]; for (let i = 1; i + 1 < A.length; i++) { const p = A[i - 1], q = A[i], r = A[i + 1], c = (o, m) => { const d = Math.hypot(o[0] - q[0], o[1] - q[1]) || 1, k = Math.min(m, d * 0.45) / d; return [q[0] + (o[0] - q[0]) * k, q[1] + (o[1] - q[1]) * k]; }; B.push(c(p, 16), c(r, 16)); } B.push(A[A.length - 1]); return B; }

/* ---------- YAŞAYANLAR ---------- */
/* l görünüş: g m/f, k çocuk ölçeği, sk ten, hr [biçim, renk], sh gömlek, lg pantolon, x ek (07wc twBody) · p program · v hız · w: yanında yürüdüğü kişi */
const TW_N = [
  { id: 'nermin', n: 'Nermin', l: { g: 'f', sk: 1, hr: ['topuz', 1], sh: 1, lg: 0, x: 'onluk' }, p: 'pasta.k1:38 pasta.c2:4 pasta.k1:30' },
  { id: 'riza', n: 'Rıza Usta', l: { g: 'm', sk: 2, hr: ['asci', 0], sh: 9, lg: 0, x: 'biyik onluk' }, p: 'rest.k1:60 rest.w1:4' },
  { id: 'kerem', n: 'Kerem', l: { g: 'm', sk: 1, hr: ['kisa', 0], sh: 9, lg: 0, x: 'onlukk' }, p: 'rest.w1:7 rest.w2:6 rest.w1:5 rest.w3:7' },
  { id: 'cemal', n: 'Cemal Usta', l: { g: 'm', sk: 3, hr: ['kel', 0], sh: 0, lg: 0, x: 'biyik onluk' }, p: 'kebap.k1:70 kebap.c1:4' },
  { id: 'defne', n: 'Defne', l: { g: 'f', sk: 0, hr: ['uzun', 3], sh: 4, lg: 1, x: 'onlukk' }, p: 'kafe.k1:44 kafe.c1:5' },
  { id: 'huseyin', n: 'Hüseyin Amca', l: { g: 'm', sk: 2, hr: ['kisa', 4], sh: 5, lg: 2, x: 'biyik yelek yasli' }, p: 'market.k1:52 market.b3:8 market.k1:30' },
  { id: 'levent', n: 'Levent', l: { g: 'm', sk: 1, hr: ['kivir', 0], sh: 7, lg: 1, x: 'gozluk sakal' }, p: 'plak.k1:26 plak.d1:16 plak.b1:9' },
  { id: 'sami', n: 'Sami', l: { g: 'm', sk: 2, hr: ['kisa', 0], sh: 9, lg: 0, x: 'biyik' }, p: 'berber.k1:48 berber.k2:12' },
  { id: 'selin', n: 'Selin', l: { g: 'f', sk: 0, hr: ['kut', 2], sh: 0, lg: 3, x: 'etek' }, p: 'giyim.k1:24 giyim.b1:9 giyim.b2:9' },
  { id: 'elif', n: 'Hemşire Elif', l: { g: 'f', sk: 1, hr: ['topuz', 1], sh: 6, lg: 6, x: '' }, p: 'hast.k1:36 hast.d1:12 hast.k1:20 hast.d2:12' },
  { id: 'aylin', n: 'Dr. Aylin', l: { g: 'f', sk: 1, hr: ['uzun', 0], sh: 6, lg: 1, x: 'doktor gozluk' }, p: 'hast.doc:26 hast.d2:14 hast.d1:14' },
  { id: 'osman', n: 'Osman Dede', l: { g: 'm', sk: 0, hr: ['kel', 5], sh: 9, lg: 5, x: 'sakal yasli' }, p: 'hast.b1:600' },
  { id: 'zeynep', n: 'Zeynep', l: { g: 'f', sk: 2, hr: ['uzun', 1], sh: 2, lg: 1, x: '' }, p: 'hast.w1:30 hast.e1:22 pasta.c1:7 pasta.s4:26 H4.so1:24 b.6:22' },
  { id: 'tarik', n: 'Tarık', l: { g: 'm', sk: 1, hr: ['kivir', 1], sh: 3, lg: 1, x: 'sakal' }, p: 'berber.w2:12 berber.s1:34 kafe.c1:6 kafe.s4:30 pz.1:8 b.23:20' },
  { id: 'mert', n: 'Mert', l: { g: 'm', sk: 1, hr: ['kisa', 1], sh: 6, lg: 1, x: '' }, p: 'kafe.s1:34 f.l1:14 pasta.s1:28 H3.so1:26 b.4:20' },
  { id: 'irem', n: 'İrem', l: { g: 'f', sk: 0, hr: ['uzun', 2], sh: 8, lg: 3, x: 'etek' }, w: 'mert', p: 'kafe.s2:34 f.l2:14 pasta.s2:28 H3.so2:26 b.5:20' },
  { id: 'fatma', n: 'Fatma Teyze', l: { g: 'f', sk: 1, hr: ['ortu', 1], sh: 2, lg: 2, x: 'etek yasli' }, v: 52, p: 'H1.st1:28 H1.gd:16 market.b1:12 market.c1:6 b.14:24' },
  { id: 'ali', n: 'Ali', l: { g: 'm', sk: 3, hr: ['kisa', 0], sh: 1, lg: 0, x: 'sort bant' }, v: 150, p: 'p.run1:9 p.run2:0 p.run3:0 p.run4:0 p.run1:3 p.run2:0 p.run3:0 p.run4:0' },
  { id: 'can', n: 'Can', l: { g: 'm', k: 0.7, sk: 1, hr: ['kisa', 0], sh: 1, lg: 1, x: 'sort' }, v: 120, p: 'fb.1:46 pasta.c2:8 pg.1:26' },
  { id: 'ada', n: 'Ada', l: { g: 'f', k: 0.66, sk: 0, hr: ['kuyruk', 2], sh: 8, lg: 3, x: 'etek' }, v: 115, p: 'fb.2:46 pasta.c1:8 pg.2:26' },
  { id: 'efe', n: 'Efe', l: { g: 'm', k: 0.62, sk: 2, hr: ['kivir', 0], sh: 4, lg: 1, x: 'sort' }, v: 112, p: 'fb.3:50 pg.3:34 H2.in:10' },
  { id: 'duru', n: 'Duru', l: { g: 'f', k: 0.72, sk: 1, hr: ['uzun', 1], sh: 3, lg: 1, x: '' }, v: 118, p: 'fb.4:50 pg.2:20 H2.so1:16' },
  { id: 'burak', n: 'Burak', l: { g: 'm', sk: 1, hr: ['kapson', 1], sh: 5, lg: 1, x: 'kopek' }, p: 'H5.in:12 b.20:14 p.duck:10 b.13:16 f.1:9' },
  { id: 'melis', n: 'Melis', l: { g: 'f', sk: 0, hr: ['kut', 3], sh: 7, lg: 1, x: 'bere' }, p: 'p.pt:90 kafe.s3:24' },
  { id: 'hakan', n: 'Hakan', l: { g: 'm', sk: 2, hr: ['sapka', 0], sh: 10, lg: 2, x: 'biyik' }, p: 'sw.1:14 sw.2:16 sw.3:14 sw.4:16' },
  { id: 'gizem', n: 'Gizem', l: { g: 'f', sk: 1, hr: ['kivir', 1], sh: 4, lg: 1, x: 'gozluk' }, p: 'b.8:44 plak.b2:14 kafe.s4:0 H8.so2:22' },
  { id: 'yusuf', n: 'Yusuf', l: { g: 'm', sk: 2, hr: ['uzun', 0], sh: 3, lg: 1, x: 'sakal' }, p: 'f.gt:110 plak.b2:10' },
  { id: 'nazli', n: 'Nazlı', l: { g: 'f', sk: 1, hr: ['kuyruk', 0], sh: 8, lg: 1, x: '' }, p: 'bus.1:20 giyim.b2:12 giyim.m1:14 pz.1:10 H8.ch1:22' },
  { id: 'emre', n: 'Emre', l: { g: 'm', sk: 0, hr: ['kisa', 2], sh: 6, lg: 2, x: 'ceket' }, p: 'rest.s1:36 al.1:12 b.0:16 H7.so1:18' },
  { id: 'derya', n: 'Derya', l: { g: 'f', sk: 2, hr: ['kut', 0], sh: 2, lg: 0, x: 'ceket' }, w: 'emre', p: 'rest.s2:36 al.2:12 b.1:16 H7.so2:18' },
  { id: 'kadir', n: 'Kadir Dede', l: { g: 'm', sk: 1, hr: ['sapka', 4], sh: 5, lg: 2, x: 'sakal yelek yasli' }, v: 48, p: 'p.fish:120 b.15:20' },
  { id: 'leyla', n: 'Leyla', l: { g: 'f', sk: 2, hr: ['ortu', 5], sh: 7, lg: 2, x: 'etek' }, p: 'b.17:44 H2.st1:22 market.b2:12 H2.gd:12' },
  { id: 'veli', n: 'Postacı Veli', l: { g: 'm', sk: 1, hr: ['sapka', 1], sh: 11, lg: 2, x: 'biyik canta' }, v: 86, p: 'H1.dr:5 H2.dr:5 H3.dr:5 H4.dr:5 H5.dr:5 H6.dr:5 kebap.s1:18 H8.dr:5 gate:7 H7.dr:5' },
  { id: 'ajan', n: 'İLK AJAN', e: 1, z: 1, p: 'H6.in:12 pasta.s3:30 st.1:14 b.2:22 gate:8' },
  { id: 'hakem', n: 'HAKEM', e: 2, z: 2, v: 74, p: 'fb.r:70 f.2:14 p.duck:12' },
  { id: 'on2', n: 'ON İKİ', e: 3, z: 3, p: 'kafe.c1:8 b.7:20 sg.1:12 fb.r:0 f.1:12 b.11:16' },
  { id: 'tekn', n: 'TEKNİSYEN', e: 4, z: 4, p: 'bus.2:18 plak.b1:12 kebap.s3:26 pg.1:10 b.10:14' },
  { id: 'spik', n: 'SPİKER', e: 5, z: 5, p: 'plak.d2:22 f.l1:20 pasta.c2:8 b.9:16' },
  { id: 'kop1', n: '{0} (2)', e: 6, z: 6, p: 'rest.s3:40 giyim.m1:16 b.18:20' }, { id: 'kop2', n: '{0} (3)', e: 6, z: 6, p: 'rest.s4:36 berber.s2:30 st.2:14' }
];
const TW_M = {}; TW_N.forEach((p, i) => { p.i = i; TW_M[p.id] = p; p.v = p.v || 64 + (i * 7) % 15; p.st = p.p.split(' ').map(s => { const [k, d] = s.split(':'); return { k, d: +d, q: TW_PL[k] }; }); p.lag = 0; p.x = p.st[0].q[0]; p.y = p.st[0].q[1]; p.ang = p.st[0].q[2]; p.act = p.st[0].q[3]; p.hy = 0; p.ph = i; p.sg = null; });
const TW = { on: false, k: null, hi: {}, say: [], ball: null, item: null, mt: 0, warm: 0 };
const twClock = () => (window.__twT !== undefined ? window.__twT : ACC.now() / 1000);
const twLive = p => !p.e || endHas(p.e);
/* yolları sırayla kur: kişi başına bütün bacaklar bitince p.sg hazır */
function twWarm(ms) {
  twGrid(); const t0 = performance.now(); while (performance.now() - t0 < ms) {
    if (!TWG.job) { const p = TW_N.find(q => !q.sg && !q.err); if (!p) return true; if (!p.L) p.L = []; const i = p.L.length, n = p.st.length; const ld = p.w && TW_M[p.w]; if (ld) { if (!ld.sg) { p.err = 1; continue; } p.L = ld.L; p.v = ld.v; twSched(p); continue; } if (i === n || n === 1) { twSched(p); continue; } const a = p.st[i].q, b = p.st[(i + 1) % n].q; TWG.job = twPathJob([a[0], a[1]], [b[0], b[1]], L => p.L.push(L)); }
    if (TWG.job(260)) TWG.job = null;
  } return false;
}
function twSched(p) { const S = []; let t = 0; p.st.forEach((s, i) => { if (s.d) { S.push({ t0: t, t1: t + s.d, s }); t += s.d; } const L = p.L[i]; if (!L) return; const D = [0]; for (let j = 1; j < L.length; j++) D.push(D[j - 1] + Math.hypot(L[j][0] - L[j - 1][0], L[j][1] - L[j - 1][1])); const len = D[D.length - 1]; if (len < 4) return; S.push({ t0: t, t1: t + len / p.v, L, D, len, i }); t += len / p.v; }); p.C = t; p.sg = S; }
/* T anında nerede, ne yapıyor */
function twAt(p, T) {
  const C = p.C; T = ((T % C) + C) % C; let lo = 0, hi = p.sg.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (T < p.sg[m].t1) hi = m; else lo = m + 1; } const g = p.sg[lo];
  if (g.s) return { x: g.s.q[0], y: g.s.q[1], a: g.s.q[2], act: g.s.q[3], spd: 0, u: T - g.t0, k: g.s.k };
  const d = (T - g.t0) * p.v; let a = 1, b = g.D.length - 1; while (a < b) { const m = (a + b) >> 1; if (g.D[m] < d) a = m + 1; else b = m; } const P = g.L[a - 1], N = g.L[a], w = g.D[a] - g.D[a - 1] || 1, u = clamp((d - g.D[a - 1]) / w, 0, 1); const r = { x: lerp(P[0], N[0], u), y: lerp(P[1], N[1], u), a: Math.atan2(N[1] - P[1], N[0] - P[0]), act: 'walk', spd: p.v, u: 0, k: '' };
  if (p.w) { const A = p.st[g.i].q, B = p.st[(g.i + 1) % p.st.length].q, e = Math.min(1, d / 90), f = Math.min(1, (g.len - d) / 90); for (const w of [19, 14, 9, 4]) { const ox = r.x - Math.sin(r.a) * w, oy = r.y + Math.cos(r.a) * w; if (twHit(ox, oy, 9)) continue; r.x = ox; r.y = oy; break; } r.x = lerp(A[0], r.x, e); r.y = lerp(A[1], r.y, e); r.x = lerp(B[0], r.x, f); r.y = lerp(B[1], r.y, f); } // yanındakiyle kol kola
  return r;
}
/* oyunu oynayan çocuklar / danslar: durduğu yerin çevresinde küçük hareket */
function twWiggle(p, q, T) { if (q.act !== 'play') return; const r = 40 + 14 * Math.sin(T * 0.31 + p.i), a = T * (0.9 + 0.13 * (p.i % 4)) + p.i * 1.9; let x = q.x + Math.cos(a) * r, y = q.y + Math.sin(a * 1.3) * r * 0.8; if (twHit(x, y, 9)) { x = q.x; y = q.y; } const dx = -Math.sin(a) * r * 0.9, dy = Math.cos(a * 1.3) * r; q.x = x; q.y = y; q.a = Math.atan2(dy, dx); q.spd = 90; }
/* her kare: herkes */
function twTick(dt) {
  const me = RM.me, z = me ? rmZone(me.x, me.y) : 0; TW.on = !!me && z > 29 && z < 33; if (z > 29) twWarm(TW.on && z === 30 ? 3 : 6); if (!TW.on) { TW.say.length = 0; return; }
  const T = twClock(), t = RMV.t; for (const p of TW_N) {
    if (!p.sg || !twLive(p)) { p.vis = 0; continue; } p.vis = 1; if (p.hold > 0) { p.hold -= dt; p.lag += dt; } else if (p.lag > 0) p.lag = Math.max(0, p.lag - dt * 0.35); const q = twAt(p, T - p.lag); twWiggle(p, q, p.hold > 0 ? p.hT : (p.hT = T)); const dm = Math.hypot(me.x - q.x, me.y - q.y);
    if (q.act === 'walk' && dm < 34 && !(p.hold > 0) && !p.w) { const a = Math.atan2(me.y - q.y, me.x - q.x); if (Math.abs(angDiff(q.a, a)) < 1.1) { p.bk = (p.bk || 0) + dt; if (p.bk < 1.6) p.lag += dt * 1.35; } } else p.bk = Math.max(0, (p.bk || 0) - dt * 0.4); // önünde duruyorsan bekler, sonra yanından geçer
    const nx = q.x, ny = q.y; p.spd = p.hold > 0 && q.act !== 'play' ? 0 : p.bk > 0 && p.bk < 1.6 && dm < 36 ? 0 : q.spd; if (p.hold > 0 && q.act === 'play') p.spd = 0; p.x = nx; p.y = ny; p.act = q.act; p.k = q.k; p.au = q.u; const face = p.hold > 0 && !/sit|eat|drink|lie|read|phone1/.test(q.act) ? Math.atan2(me.y - ny, me.x - nx) : q.a; if (p.ca === undefined || Math.abs(p.lx - nx) + Math.abs(p.ly - ny) > 200) p.ca = face; p.ca += angDiff(p.ca, face) * Math.min(1, dt * 7); p.ang = p.ca; p.lx = nx; p.ly = ny; p.ph += dt * p.spd * 0.105;
    // başını sana çevirir; ilk kez yaklaşınca selam verir
    const da = angDiff(p.ang, Math.atan2(me.y - ny, me.x - nx)), look = dm < 190 && Math.abs(da) < 1.5 && q.act !== 'lie' ? clamp(da, -1.05, 1.05) : 0; p.hy += (look - p.hy) * Math.min(1, dt * 5);
    if (dm < 165 && !(TW.hi[p.id] > T - 240) && !ST.on && rmWalk() && T - (TW.last || 0) > 2.4 && twSee(me.x, me.y, nx, ny)) { TW.hi[p.id] = T; TW.last = T; p.wv = t + 2.2; twSay(p, twGreet(p)); }
  }
  for (const s of TW.say) s.t -= dt; TW.say = TW.say.filter(s => s.t > 0); if (TW.item) { TW.item.t -= dt; if (TW.item.t <= 0) TW.item = null; } twBall(dt, me);
}
function twSee(x0, y0, x1, y1) { return !twWallBetween(x0, y0, x1, y1); }
function twSay(p, a) { TW.say = TW.say.filter(s => s.p !== p); if (a) TW.say.push({ p, s: stL(a, playerNameRm()), t: 3.2 + stL(a).length * 0.045 }); }
function twGreet(p) { const L = p.e ? TW_HI.h : TW_HI.n, own = TW_SAY[p.id]; void own; return L[(p.i * 5 + (TW.hn = (TW.hn || 0) + 1)) % L.length]; }
/* en yakın kişi (03o rmNear) */
function twNear(bd) { const me = RM.me; if (!TW.on || TWM.on) return TWM.on ? twmNear(bd) : null; let b = null; for (const p of TW_N) { if (!p.vis) continue; const d = Math.hypot(p.x - me.x, p.y - me.y); if (d < 92 && d < bd && Math.abs(angDiff(LOOK.yaw, Math.atan2(p.y - me.y, p.x - me.x))) < 0.8 && twSee(me.x, me.y, p.x, p.y)) { b = p; bd = d; } } return b && { k: 'npc', p: b, n: 'KONUŞ' }; }
function twTalk(p) {
  const L = TW_SAY[p.id] || TW_SAY.pz, i = p.ti = p.ti === undefined ? 0 : (p.ti + 1) % L.length; p.hold = 6.5; TW.hi[p.id] = twClock(); p.wv = 0; p.tk = RMV.t + 3; twSay(p, L[i]); twVoice(p);
  const it = { nermin: ['kek', 'cay'], riza: ['corba'], kerem: ['corba'], cemal: ['kebap'], defne: ['kahve'], huseyin: ['elma'], ada: ['sapka'] }[p.id]; if (it && p.id !== 'ada') { TW.item = { k: it[i % it.length], t: 11, d: 11 }; showMsg(null, L2('Afiyet olsun!', 'Enjoy!'), PAL.gold); }
  if (p.e && i === 0) { rmEmote(2); for (let k = 0; k < 7; k++) TW.hearts = RMV.t; } if (p.id === 'yusuf' || p.id === 'levent' || p.id === 'spik') twTune(p); if (p.id === 'elif' || p.id === 'aylin') { TW.pulse = RMV.t; stSnd('beep'); }
}
/* konuşma sesi: kişiye göre tınısı değişen kısa heceler */
function twVoice(p) { const c = AU.ctx; if (!c || !AU.enabled) return; try { const o = AU.out(0.32, 0, 'f'), t = c.currentTime + 0.01, k = p.l && p.l.k, f0 = p.z === 2 ? 95 : k ? 330 : p.l && p.l.g === 'f' ? 225 : 135, n = 7 + p.i % 4; for (let i = 0; i < n; i++) { const f = f0 * (1 + 0.16 * Math.sin(i * 2.1 + p.i)) * (i === n - 1 ? 0.84 : 1); AU.tone(o, t + i * 0.115, 0.1, i % 3 ? 'triangle' : 'sine', f * 1.05, f, 0.16, 0.02); AU.noise(o, t + i * 0.115, 0.05, 'bandpass', f * 5 + 200 * (i % 3), f * 4, 0.05, 3); } } catch (e) { } }
function twTune(p) { const c = AU.ctx; if (!c || !AU.enabled) return; try { const o = AU.out(0.5, 0, 'f'), t = c.currentTime + 0.1, N = [0, 4, 7, 12, 11, 7, 9, 4, 5, 9, 7, 4, 2, 5, 4, 0]; N.forEach((n, i) => { const f = 220 * Math.pow(2, (n + (p.i % 3) * 2) / 12); AU.tone(o, t + i * 0.24, 0.5, 'triangle', f, f, 0.16, 0.01); AU.tone(o, t + i * 0.24, 0.25, 'sine', f * 2, f * 2, 0.05, 0.005); }); } catch (e) { } }

/* ---------- TOP: parkta ve statta ---------- */
function twBall(dt, me) {
  const st = TWM.on && TWM.k === 'st'; if (TWM.on && !st) return; if (!TW.ball || TW.ball.st !== st) TW.ball = st ? { st, x: WW / 2 - 560, y: WH / 2, h: 9, vx: 0, vy: 0, vh: 0, sp: 0, g: 0 } : { st, x: 6330, y: 2960, h: 9, vx: 0, vy: 0, vh: 0, sp: 0 };
  const b = TW.ball, mx = me.x - (st ? TWM.off : 0), d = Math.hypot(b.x - mx, b.y - me.y), hit = (x, y) => st ? circleHits(x, y, 9) : !rmRectIn(x, y, 9) || twHit(x, y, 9);
  if (d < 27 && b.h < 40) { const a = Math.atan2(b.y - me.y, b.x - mx), v = Math.max(120, me.spd * 1.25); b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v; if (me.spd > 200) b.vh = Math.max(b.vh, 60); }
  const n = Math.max(1, Math.ceil(Math.hypot(b.vx, b.vy) * dt / 8)); for (let i = 0; i < n; i++) { const x = b.x + b.vx * dt / n, y = b.y + b.vy * dt / n; if (!hit(x, b.y)) b.x = x; else b.vx *= -0.6; if (!hit(b.x, y)) b.y = y; else b.vy *= -0.6; }
  b.vh -= 520 * dt; b.h += b.vh * dt; if (b.h < 9) { b.h = 9; b.vh = b.vh < -70 ? -b.vh * 0.55 : 0; } const k = Math.exp(-dt * (b.h > 10 ? 0.25 : 1.1)); b.vx *= k; b.vy *= k; b.sp += Math.hypot(b.vx, b.vy) * dt / 9;
  if (st && !b.gl) { const L = b.x < (STP.x0) * TILE - 12, R = b.x > (STP.x1 + 1) * TILE + 12; if ((L || R) && b.y > STP.gy * TILE && b.y < (STP.gy + STP.gh) * TILE) { b.g++; b.gl = 2.2; showMsg('GOL!', b.g + '', PAL.gold); stSnd('beep'); AU.play('win'); } } else if (b.gl) { b.gl -= dt; if (b.gl <= 0) { const g = b.g; TW.ball = null; twBall(0, me); TW.ball.g = g; } }
}
function twKick() { const b = TW.ball, st = b.st, v = 640; b.vx = Math.cos(LOOK.yaw) * v; b.vy = Math.sin(LOOK.yaw) * v; b.vh = 90 + Math.max(0, LOOK.pitch) * 420; b.x += Math.cos(LOOK.yaw) * 4; AU.play('land', b.x, b.y, 0.9, true); void st; }
const twBallNear = () => { const b = TW.ball, me = RM.me; return !!b && !b.gl && b.h < 40 && Math.hypot(b.x - (me.x - (b.st ? TWM.off : 0)), b.y - me.y) < 62; };

/* ---------- GERÇEK HARİTALAR: STADYUM (boş) ve PLAZA ---------- */
const TWM = { on: false, k: '', off: 0, cam: null, N: null, ck: 1 };
const twmZone = x => x > 35000 ? 41 : 40;
function twmGo(k) {
  if (TWM.wait) return; TWM.wait = 1; const i = MAPS.findIndex(m => m.id === (k === 'st' ? 'stadyum' : 'plaza')); rmLoad(true, tl(MAPS[i].name)); setTimeout(() => {
    TWM.wait = 0; if (!RM.on || !RM.me || rmPh() !== 'idle') { rmLoad(false); return; } const me = RM.me; loadMap(i); Object.assign(TWM, { on: true, k, off: k === 'st' ? 20000 : 40000, N: null, ck: 1 }); TW.ball = null; if (ST.bed >= 0) stBed(-1);
    const s = k === 'st' ? { x: WW / 2 - 260, y: WH / 2 } : twmDoor(); TWM.d = s; me.x = TWM.off + s.x; me.y = s.y; me.jz = flGroundAt(s.x, s.y); me.jvz = 0; LOOK.yaw = s.a || 0; LOOK.pitch = 0; HM.fade = 1; let n = 3; const f = () => (n-- > 0 ? requestAnimationFrame(f) : rmLoad(false)); f();
  }, 90);
}
const flGroundAt = (x, y) => FLR ? flGround(x, y) : 0;
function twmDoor() { const L = mapSpots().filter(q => !FLR || q.x > FLR.split); let b = L[0], bs = 1e9; for (const q of L) { const s = q.x - FLR.split + Math.abs(q.y - WH / 2) * 0.3; if (s < bs && !circleHits(q.x, q.y, 40)) { bs = s; b = q; } } return { x: b.x, y: b.y, a: 0 }; }
function twmOut(quiet) { if (!TWM.on) return; const k = TWM.k, me = RM.me; Object.assign(TWM, { on: false, cam: null, N: null }); TW.ball = null; if (me && !quiet) { if (k === 'st') { me.x = 4760; me.y = 1200; LOOK.yaw = Math.PI / 2; } else { me.x = 7396; me.y = TW_MALL.dy; LOOK.yaw = Math.PI; } me.jz = me.jvz = 0; HM.fade = 1; } loadMap(0); }
function twmStep(me, dx, dy) { const o = { x: me.x - TWM.off, y: me.y, jz: me.jz }; moveCircle(o, dx, dy, PR); if (FLR && flPortal(o, true)) me.jz = o.jz; me.x = o.x + TWM.off; me.y = o.y; }
function twmFall(me, dt) { const x = me.x - TWM.off; if (FLR) { const p = { x, y: me.y, jz: me.jz, jvz: me.jvz || 0 }; flVertical(p, dt, flGround(x, me.y)); me.jz = p.jz; me.jvz = p.jvz; } else if (me.jz > 0 || me.jvz > 0) { me.jvz -= GRAV * dt; me.jz += me.jvz * dt; if (me.jz <= 0) me.jz = me.jvz = 0; } }
function twmTick(dt) {
  const me = RM.me, x = me.x - TWM.off, t = RMV.t; if (TWM.k === 'st') { twBall(dt, me); return; }
  if (!TWM.N) { const R = mulberry(strHash('plazahalk')), L = mapSpots(), up = L.filter(q => q.x < FLR.split), dn = L.filter(q => q.x > FLR.split); TWM.N = []; for (let i = 0; i < 18; i++) { const A = i % 2 ? up : dn, st = [0, 1, 2, 3].map(() => { const q = A[Math.floor(R() * A.length)]; return { k: '', d: 6 + R() * 16, q: [q.x, q.y, R() * 6.28, ['phone', 'talk', 'stand', 'browse'][Math.floor(R() * 4)]] }; }); TWM.N.push({ id: 'pz' + i, i: 50 + i, n: TW_PZ[i % TW_PZ.length][0], l: TW_PZ[i % TW_PZ.length][1], st, L: [], v: 58 + R() * 24, lag: 0, hy: 0, ph: i, x: -999, y: 0, ang: 0 }); } }
  const p0 = TWM.N.find(q => !q.sg); if (p0) { const i = p0.L.length; if (i === p0.st.length) twSched(p0); else { const a = p0.st[i].q, b = p0.st[(i + 1) % p0.st.length].q, P = findPath(a[0], a[1], b[0], b[1]) || []; const L = [[a[0], a[1]]].concat(P.map(q => [q.x, q.y])); L.push([b[0], b[1]]); if (L.some((q, j) => j && Math.hypot(q[0] - L[j - 1][0], q[1] - L[j - 1][1]) > 500)) p0.L.push([[a[0], a[1]], [a[0], a[1]]]); else p0.L.push(twSmooth(L)); } }
  const T = twClock(); for (const p of TWM.N) { if (!p.sg) continue; if (p.hold > 0) { p.hold -= dt; p.lag += dt; } const q = twAt(p, T - p.lag); p.spd = p.hold > 0 ? 0 : q.spd; p.x = q.x; p.y = q.y; p.act = q.act; const dm = Math.hypot(x - q.x, me.y - q.y), a = p.hold > 0 ? Math.atan2(me.y - q.y, x - q.x) : q.a; p.ang += angDiff(p.ang, a) * Math.min(1, dt * 7); p.ph += dt * p.spd * 0.105; const da = angDiff(p.ang, Math.atan2(me.y - q.y, x - q.x)); p.hy += ((dm < 190 && Math.abs(da) < 1.5 ? clamp(da, -1, 1) : 0) - p.hy) * Math.min(1, dt * 5); p.vis = 1; if (dm < 150 && !(TW.hi[p.id] > T - 240) && T - (TW.last || 0) > 2.6 && rmWalk()) { TW.hi[p.id] = T; TW.last = T; p.wv = t + 2.2; twSay(p, twGreet(p)); } }
  for (const s of TW.say) s.t -= dt; TW.say = TW.say.filter(s => s.t > 0);
}
function twmNear(bd) {
  const me = RM.me, x = me.x - TWM.off; if (TWM.k === 'st' && twBallNear()) return { k: 'top', n: 'ŞUT ÇEK' }; let b = null; for (const p of TWM.N || []) { const d = Math.hypot(p.x - x, p.y - me.y); if (p.sg && d < 92 && d < bd && Math.abs(angDiff(LOOK.yaw, Math.atan2(p.y - me.y, p.x - x))) < 0.8) { b = p; bd = d; } } if (b) return { k: 'npc', p: b, n: 'KONUŞ' };
  return TWM.d && Math.hypot(x - TWM.d.x, me.y - TWM.d.y) < 110 ? { k: 'cik', n: 'KASABAYA DÖN' } : null;
}

/* ---------- etkileşimler (03o RM_USE) ---------- */
const TW_USE = [{ u: 'stad', x: 4760, y: 1200, r: 96, n: 'STADYUMA GİR' }, { u: 'plaza', x: 7396, y: TW_MALL.dy, r: 90, n: 'PLAZA’YA GİR' }, { u: 'dilek', x: TW_FN[0], y: TW_FN[1], r: 100, n: 'DİLEK TUT' }, { u: 'heykel', x: TW_ST[0], y: TW_ST[1], r: 76, n: 'HEYKELE BAK' }, { u: 'ayna', x: TW_PL['giyim.m1'][0], y: TW_PL['giyim.m1'][1], r: 44, n: 'AYNAYA BAK' }, { u: 'plakc', x: TW_PL['plak.b2'][0], y: TW_PL['plak.b2'][1], r: 40, n: 'PLAK DİNLE' }, { u: 'ordek', x: TW_PO[0], y: TW_PO[1], r: 142, n: 'ÖRDEKLERE EKMEK AT' }].map(q => Object.assign(q, { k: 'tw' }));
[[3, 0], [12, 0], [19, 0], [21, 0]].forEach(([i]) => { const q = TW_PL['b.' + i], n = ST_BED.length; ST_BED.push([q[0], q[1], q[2], 44, 0.02]); TW_USE.push({ k: 'yat', b: n, x: q[0], y: q[1], r: 42, n: 'OTUR' }); });
RM_USE.push(...TW_USE);
function twUse(u) {
  if (u.k === 'npc') { twTalk(u.p); return; } if (u.k === 'top') { twKick(); return; } if (u.k === 'cik') { twmOut(); return; } const say = a => showMsg(null, stL(a, playerNameRm()), PAL.teal);
  if (u.u === 'stad') twmGo('st'); else if (u.u === 'plaza') twmGo('pl'); else if (u.u === 'dilek') { TW.coin = RMV.t; say(TW_MSG.dilek); stSnd('beep'); } else if (u.u === 'heykel') say(TW_MSG.heykel[endCount() > 4 ? 1 : 0]); else if (u.u === 'ayna') say(TW_MSG.ayna); else if (u.u === 'plakc') { twTune({ i: Math.floor(RMV.t) }); say(TW_MSG.plak); } else if (u.u === 'ordek') { TW.crumb = RMV.t; say(TW_MSG.ordek); }
}
/* üstteki yazı: neredesin */
function twWhere(x, y) { if (x > 15000) return tl(TWM.k === 'st' ? 'STADYUM' : 'PLAZA'); if (y < 1150) return ''; const b = twBldAt(x, y); if (b) return b.s ? tl(b.s[0].replace('♪ ', '')) : tl('KASABA EVİ'); return tl(x > TWN.px0 && x < TWN.px1 && y > TWN.py0 && y < TWN.py1 ? 'KASABA PARKI' : 'KASABA'); }
