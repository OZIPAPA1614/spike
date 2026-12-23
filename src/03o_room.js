/* =====================================================================
   03o · 3B LOBİ ODASI (mantık): uzay istasyonunda kapalı bir oda — tek oyunculu (scr-sp) ve çok oyunculu (scr-lobby) lobinin
        içinde yürünür hâli. Ekranlar (kurallar) aynıdır; oda onların arkasında çalışır (UI.screen değişmez, 08w).
   · RM.on oda açık · RM.sp tek oyunculu · RM.panel kurallar ekranı açık · RM.me kendi karakterim · RM.P[id] diğerleri.
   · EŞİTLEME ({t:'rm', k}): istemci → host 'p' konumum (10 Hz, değişince) · host → herkes 's' herkesin konumu · 'q' kalkış evresi ·
     'e' emote · 'a' arcade rekoru · 'b' oda rekorları · 'g' iki kişilik arcade (host iletir). Konum göndermeyen (3B oda kapalı /
     eski tarayıcı) oyuncu kapsülde sayılır, beklenmez.
   · KALKIŞ (RM.seq.ph, host yürütür): idle → board kapsül kapısı açılır, herkes girer (en çok 25 sn; dışarıda kalan içeri ışınlanır) →
     close kapı kapanır → drift uzayda sürüklenme (en az 10 sn; ajan seçimi bu sırada, selStart) → load siyah YÜKLENİYOR ekranı →
     launchGame → sinematik giriş. selFinish, maçı hemen başlatmak yerine rmGate'e bırakır (RM.pend).
   · YAŞAM KANADI (RMW): salonun kuzeyinde koridor, kafeterya, yatakhane, spor salonu; doğu ucunda yalnızca tek oyunculuda açılan GİZEMLİ KAPI (03p).
   ===================================================================== */
const RMG = { W: 1120, D: 760, H: 230, dy0: 300, dy1: 460, dh: 142, cx0: 1180, cx1: 1560, cy0: 220, cy1: 540, ch: 178 };
const RM_T = { board: 25, close: 1.8, drift: 10, after: 4, load: 1.5 }; // sn
const RM_SPD = 235, RM_SPE = 172; // istasyonda / Dünya’da
/* YAŞAM KANADI: salonun kuzeyindeki kapı → koridor → kafeterya, yatakhane, spor salonu; koridorun doğu ucunda GİZEMLİ KAPI → karanlık oda (hikâye 03p, çizim 07w) */
const RMW = {
  d0: 170, d1: 290, hx0: 60, hx1: 1240, hy0: -216, hy1: -16, hh: 168, ry0: -640, ry1: -232, rh: 190, dh: 142,
  R: [{ k: 'kaf', n: 'KAFETERYA', x0: 60, x1: 480, d0: 210, d1: 330 }, { k: 'yat', n: 'YATAKHANE', x0: 500, x1: 860, d0: 620, d1: 740 }, { k: 'spo', n: 'SPOR SALONU', x0: 880, x1: 1240, d0: 1000, d1: 1120 }],
  my0: -170, my1: -62, kx0: 1256, kx1: 1856, ky0: -416, ky1: 184, kh: 250
};
/* BATI KANADI (RMX): salonun ve koridorun batısı. Düz planda üst üste binme yok: yükseklik rmFloor(x, y) ile tek değerlidir.
   Kapsül güvertesi (taban fd) üst kattan (0) iki kat aşağıda başlar, tavanı üst katla birdir: balkondan bütün kapılar görünür. */
const RMX = { x0: -800, fd: -240, bx0: -966, bx1: -816, gx0: -1700, gx1: -982, gy0: -216, gy1: 740, gh: 176, sx0: -1286, sy0: 182, sy1: 342, mx0: -2200, mx1: -1716, ry0: -640, ry1: -232 };
/* kaçış kapsülleri: güvertenin kuzey (s −1) ve güney (s 1) duvarında 7 × 3 yuvarlak kapı; alt sıra tabandan açılır. i: kapsül no − 1 */
const RM_BAY = []; for (let i = 0; i < 42; i++) { const s = i % 2 ? 1 : -1, k = (i >> 1) % 7, t = Math.floor((i >> 1) / 7); RM_BAY.push({ i, s, t, x: RMX.gx0 + 51 + k * 102.6, h: RMX.fd + 56 + t * 136, y: s < 0 ? RMX.gy0 : RMX.gy1 }); }
/* istasyonun dış gövdesi [x0, h0, y0, x1, h1, y1, ton]: 07s çizer, sonlardaki kapsüllerin yolu bunlara değmez (08zb fnCapPath) */
const RM_HULL = [[0, -50, 0, RMG.W + 10, RMG.H + 40, RMG.D, 1], [RMW.hx0 - 16, -40, RMW.ry0 - 16, RMW.hx1 + 16, RMW.rh + 30, 0, 0.94], [RMW.kx0, -60, RMW.ky0 - 16, RMW.kx1 + 20, RMW.kh + 20, RMW.ky1 + 12, 0.6],
  [RMX.x0 - 16, -40, RMX.ry0 - 16, RMW.hx0 - 16, RMW.rh + 30, 0, 0.94], [RMX.x0 - 16, -40, 0, 0, 220, 756, 0.9], [RMX.x0 - 16, -46, 756, 0, 236, 1156, 1.02], [RMX.gx0 - 16, RMX.fd - 46, RMX.gy0 - 16, RMX.bx1 + 16, RMX.gh + 30, RMX.gy1 + 16, 0.97], [RMX.mx0 - 16, RMX.fd - 46, RMX.gy0 - 16, RMX.gx0 - 16, -22, RMX.gy1 + 16, 0.86]];
/* batı kanadının odaları: bölge no = 10 + sıra; h taban, c tavan (dünya yüksekliği) */
const RX_R = [
  { k: 'kn', n: 'BATI KORİDORU', x0: RMX.x0, y0: RMW.hy0, x1: 44, y1: RMW.hy1, h: 0, c: RMW.hh }, { k: 'ks', n: 'GÜNEY KORİDORU', x0: RMX.x0, y0: 606, x1: -16, y1: 740, h: 0, c: RMW.hh },
  { k: 'ser', n: 'SERA', x0: -370, y0: RMX.ry0, x1: 44, y1: RMX.ry1, h: 0, c: 214 }, { k: 'lab', n: 'LABORATUVAR', x0: RMX.x0, y0: RMX.ry0, x1: -386, y1: RMX.ry1, h: 0, c: 190 },
  { k: 'rev', n: 'REVİR', x0: -400, y0: 0, x1: -16, y1: 288, h: 0, c: 190 }, { k: 'cep', n: 'CEPHANELİK', x0: RMX.x0, y0: 0, x1: -416, y1: 288, h: 0, c: 190 },
  { k: 'kut', n: 'KUPA ODASI', x0: -400, y0: 304, x1: -16, y1: 590, h: 0, c: 190 }, { k: 'sin', n: 'SİNEMA', x0: RMX.x0, y0: 304, x1: -416, y1: 590, h: 0, c: 204 },
  { k: 'kop', n: 'KÖPRÜ', x0: RMX.x0, y0: 756, x1: -16, y1: 1140, h: 0, c: 204 }, { k: 'bal', n: 'KAPSÜL GÜVERTESİ', x0: RMX.bx0, y0: RMX.gy0, x1: RMX.bx1, y1: RMX.gy1, h: 0, c: RMX.gh },
  { k: 'gvr', n: 'KAPSÜL GÜVERTESİ', x0: RMX.gx0, y0: RMX.gy0, x1: RMX.gx1, y1: RMX.gy1, h: RMX.fd, c: RMX.gh }, { k: 'rea', n: 'REAKTÖR', x0: RMX.mx0, y0: RMX.gy0, x1: RMX.mx1, y1: 252, h: RMX.fd, c: -40 }, { k: 'dep', n: 'DEPO', x0: RMX.mx0, y0: 268, x1: RMX.mx1, y1: RMX.gy1, h: RMX.fd, c: -40 }
];
const RXZ = {}; RX_R.forEach((q, i) => { RXZ[q.k] = 10 + i; q.z = 10 + i; });
/* EV (hikâye 1'i bitirenlerin başladığı yer, 03pb / 07wb): istasyonun planından çok uzakta, aynı koordinat düzleminde. Bölgeler: 30 bahçe · 31 oturma odası + mutfak · 32 yatak odası · 33 yolda (kapsülde) */
const HMG = { x0: 6000, xm: 6220, x1: 6700, y1: 400, h: 150, gx0: 5700, gx1: 7300, gy0: 416, gy1: 1140, d0: 6420, d1: 6530, px: 6900, py: 800, tx: 110000 };
const HM_BOX = [[6480, 0, 6700, 44], [6440, 0, 6478, 42, 1], [6238, 60, 6262, 190], [6370, 66, 6410, 194], [6636, 296, 6700, 384], [6238, 350, 6262, 398, 1], [6004, 30, 6104, 130], [6006, 134, 6036, 160], [6150, 0, 6218, 44, 1], [6004, 330, 6080, 396], // mutfak, buzdolabı, televizyon, koltuk, masa, kitaplık · yatak, komodin, dolap, sandık
  [6150, 640, 6260, 680], [6700, 396, 6790, 440], [5984, 396, 6000, 420]]; // bank, odun yığını
const HM_CIR = [[6600, 180, 44], [6336, 300, 11], [HMG.px, HMG.py, 50], [5860, 600, 26], [5830, 950, 24], [6240, 1010, 24], [7180, 520, 24], [7200, 1040, 26], [6560, 1092, 10], [6360, 560, 9], [6660, 700, 9]]; // yemek masası, kedi, kapsül, ağaçlar, posta kutusu, bahçe lambaları
const HM_USE = [{ k: 'term', x: 6622, y: 340, r: 56 }, { k: 'rx', u: 'film', x: 6284, y: 92, r: 42, n: 'SONRAKİ FİLM' }, { k: 'yat', b: 7, x: 6344, y: 146, r: 44, n: 'OTUR' }, { k: 'yat', b: 8, x: 6126, y: 84, r: 46, n: 'UZAN' }, { k: 'hm', u: 'buz', x: 6459, y: 70, r: 50, n: 'BUZDOLABI' }, { k: 'hm', u: 'kedi', x: 6336, y: 300, r: 50, n: 'KEDİYİ SEV' }, { k: 'hm', u: 'posta', x: 6560, y: 1092, r: 62, n: 'POSTA KUTUSU' }, { k: 'hm', u: 'kap', x: HMG.px, y: HMG.py, r: 112, n: 'KAPSÜLE BİN: İSTASYON' }].map(u => Object.assign(u, { hm: 1 }));
/* kapı geçitleri: [eksen, açıklık a0–a1, derinlik p0–p1, koşul, bölge (p0 tarafı), bölge (p1 tarafı), sürgülü kapı, taban, botların ara noktaları] */
const RM_PASS = [['y', RMW.d0, RMW.d1, RMW.hy1, 0, null, 1, 0]].concat(RMW.R.map((q, i) => ['y', q.d0, q.d1, RMW.ry1, RMW.hy0, null, 2 + i, 1]), [['x', RMW.my0, RMW.my1, RMW.hx1, RMW.kx0, () => ST.door > 0.55, 1, 5],
  ['x', RMW.my0, RMW.my1, 44, 60, null, 10, 1], ['x', 614, 730, -16, 0, null, 11, 0], ['x', RMW.my0, RMW.my1, RMX.bx1, RMX.x0, null, 19, 10, 1], ['x', 614, 730, RMX.bx1, RMX.x0, null, 19, 11, 1],
  ['y', -220, -100, RMX.ry1, RMW.hy0, null, 12, 10, 1], ['y', -650, -530, RMX.ry1, RMW.hy0, null, 13, 10, 1], ['y', -270, -150, RMW.hy1, 0, null, 10, 14, 1], ['y', -670, -550, RMW.hy1, 0, null, 10, 15, 1],
  ['y', -270, -150, 590, 606, null, 16, 11, 1], ['y', -670, -550, 590, 606, null, 17, 11, 1], ['y', -470, -350, 740, 756, null, 11, 18, 1],
  ['x', RMX.sy0, RMX.sy1, RMX.gx1, RMX.bx0, null, 20, 19, 0, 0, [[-1336, 262], [-914, 262]]], ['x', -42, 78, RMX.mx1, RMX.gx0, null, 21, 20, 1, RMX.fd], ['x', 444, 564, RMX.mx1, RMX.gx0, null, 22, 20, 1, RMX.fd], ['x', 240, 340, HMG.xm, HMG.xm + 16, null, 32, 31], ['y', HMG.d0, HMG.d1, HMG.y1, HMG.gy0, null, 31, 30], ['y', 6430, 6535, HMG.gy1, 1156, null, 30, 30]]);
const RM_RECT = [[RMW.hx0, RMW.hy0, RMW.hx1, RMW.hy1]].concat(RMW.R.map(q => [q.x0, RMW.ry0, q.x1, RMW.ry1]), [[RMW.kx0, RMW.ky0, RMW.kx1, RMW.ky1]], RX_R.map(q => [q.x0, q.y0, q.x1, q.y1]), [[HMG.x0, 0, HMG.xm, HMG.y1], [HMG.xm + 16, 0, HMG.x1, HMG.y1], [HMG.gx0, HMG.gy0, HMG.gx1, HMG.gy1], [1000, 1156, 12700, 9800]]); // son: kasaba (03pc)
/* tabanın yüksekliği: güverte, reaktör ve depo aşağıda; aradaki merdiven eğimli */
function rmFloor(x, y) { if (IN.on && inHere(x, y)) return IN.h + (IN.k === 'metro' ? mtFl(x - IN.q.cx, y - IN.q.cy) : 0); if (cyOn(x, y)) return cyH(x, y); if (x >= RMX.bx0 || y > 1170) return 0; if (y >= RMX.sy0 && y <= RMX.sy1 && x > RMX.sx0) return (x - RMX.bx0) / (RMX.bx0 - RMX.sx0) * -RMX.fd; return RMX.fd; }
/* bölge: 0 salon · 1 koridor · 2 kafeterya · 3 yatakhane · 4 spor salonu · 5 karanlık oda · 6 kapsül · 10+ batı kanadı (RX_R) · 30+ ev */
function rmZone(x, y) {
  if (cyOn(x, y)) return 30;
  if (x > 2600 || y > 1170) return x > 1e5 ? twmZone(x) : y > 1150 || x > 7400 ? 30 : y > HMG.y1 + 8 ? 30 : x < HMG.xm + 8 ? 32 : 31;
  if (x < -8 || (x < 52 && y < -8)) { for (const q of RX_R) if (x >= q.x0 - 8 && x <= q.x1 + 8 && y >= q.y0 - 8 && y <= q.y1 + 8) return q.z; return 10; }
  if (x >= RMG.W && y > RMG.cy0 - 4) return 6; if (y >= -8) return x > RMG.W ? 5 : 0; if (x > RMW.hx1 + 8) return 5;
  if (y > RMW.hy0 - 8) return 1; return x < RMW.R[0].x1 + 10 ? 2 : x < RMW.R[1].x1 + 10 ? 3 : 4;
}
function rmCeil(x, y) { if (IN.on && inHere(x, y)) return IN.h + IN.c; const z = rmZone(x, y); for (const q of RM_PASS) { const a = q[0] === 'y' ? x : y, p = q[0] === 'y' ? y : x; if (a >= q[1] && a <= q[2] && p >= q[3] - 8 && p <= q[4] + 8 && q[7] !== 19) return RMW.dh + (q[9] || 0); } if (z > 29) return z === 31 || z === 32 ? HMG.h : twBldAt(x, y) ? TW_CH : rmFloor(x, y) + 900; if (z > 9) return RX_R[z - 10].c; return z === 0 ? RMG.H : z === 1 ? RMW.hh : z === 5 ? RMW.kh : z === 6 ? RMG.ch : RMW.rh; }
/* batı kanadının eşyaları (çizim 07wa): engeller ve etkileşimler (rxUse, 03pa) */
const RX_BOX = [[-344, -600, -284, -300], [-46, -600, 14, -300], // sera: yan tarhlar
  [-770, -636, -420, -590], [-690, -470, -490, -410], [-416, -560, -388, -320, 1], // laboratuvar: tezgâh, ada, raf
  [-380, 190, -330, 284], [-290, 190, -240, 284], [-200, 190, -150, 284], [-396, 20, -366, 130, 1], [-72, 18, -20, 96], // revir: yataklar, ilaç dolabı, masa
  [-796, 40, -758, 250], [-446, 40, -420, 250, 1], [-742, 252, -688, 288], [-520, 254, -476, 288], // cephanelik: tezgâh, dolaplar, sandıklar
  [-398, 370, -368, 582, 1], [-46, 370, -18, 582, 1], // kupa odası: kitaplıklar
  [-664, 326, -632, 506], [-572, 326, -540, 506], [-480, 326, -448, 506], [-462, 546, -418, 590], // sinema: koltuk sıraları, patlamış mısır
  [-760, 1096, -56, 1140], [-796, 800, -758, 1050], [-58, 800, -20, 1050], // köprü: pencere önü konsolu, yan konsollar
  [-844, 380, -818, 560], // balkon: bank
  [RMX.sx0, RMX.sy0 - 10, RMX.gx1, RMX.sy0, 1], [RMX.sx0, RMX.sy1, RMX.gx1, RMX.sy1 + 10, 1], [-1060, -160, -996, -90], [-1060, 600, -996, 670], [-1070, 440, -996, 500], // güverte: merdivenin yanları, yükler
  [-1800, 180, -1730, 246], [-2180, 290, -2090, 420, 1], [-2190, 560, -2070, 720, 1], [-1960, 650, -1840, 730, 1], [-1980, 290, -1860, 350, 1], [-2000, 470, -1900, 530]]; // reaktör konsolu · depo: kasalar, forklift
const RX_CIR = [[-163, -450, 58], [-770, -530, 26], [-770, -450, 26], [-770, -370, 26], [-608, 180, 34], [-210, 462, 38], [-408, 950, 66], [-408, 1046, 18], [-1500, -10, 24], [-1500, 534, 24], [-1180, -10, 24], [-1180, 534, 24], [-1980, 18, 76], [-2150, -170, 36], [-2150, 206, 36], [-1780, -176, 30]].concat([0, 1, 2, 3, 4, 5].map(i => [-358 + i * 60, 336, 17]));
const RX_USE = [{ k: 'rx', u: 'su', x: -163, y: -450, r: 96, n: 'BİTKİLERİ SULA' }, { k: 'rx', u: 'lab', x: -590, y: -440, r: 110, n: 'DENEY YAP' }, { k: 'rx', u: 'tara', x: -90, y: 206, r: 58, n: 'TARAMADAN GEÇ' }, { k: 'rx', u: 'gun', x: -608, y: 180, r: 92, n: 'SONRAKİ SİLAH' },
  { k: 'rx', u: 'kup', x: -208, y: 340, r: 84, n: 'KUPALARA BAK' }, { k: 'rx', u: 'kit', x: -372, y: 470, r: 64, n: 'KİTAP OKU' }, { k: 'rx', u: 'film', x: -700, y: 470, r: 62, n: 'SONRAKİ FİLM' }, { k: 'yat', b: 4, x: -602, y: 416, r: 44, n: 'OTUR' }, { k: 'yat', b: 5, x: -510, y: 416, r: 44, n: 'OTUR' },
  { k: 'rx', u: 'rot', x: -408, y: 950, r: 100, n: 'ROTAYI DEĞİŞTİR' }, { k: 'yat', b: 6, x: -408, y: 1046, r: 48, n: 'KAPTAN KOLTUĞU' }, { k: 'rx', u: 'rea', x: -1765, y: 213, r: 76, n: 'REAKTÖRÜ ZORLA' }, { k: 'rx', u: 'kut', x: -2070, y: 420, r: 84, n: 'KASAYI AÇ' }]
  .concat(RM_BAY.filter(b => !b.t).map(b => ({ k: 'rx', u: 'kap', i: b.i, x: b.x, y: b.y - b.s * 24, r: 46, n: 'KAPSÜLÜ DENETLE' })));
/* engeller: kutu [x0, y0, x1, y1] · daire [x, y, r] */
const RM_BOX = [[490, 18, 630, 74], [12, 98, 78, 166, 1], [12, 238, 78, 306, 1], [12, 378, 78, 446, 1], [12, 518, 78, 586, 1], [360, 706, 760, 748], [1000, 24, 1100, 120], [1510, 300, 1560, 460],
  [60, -610, 112, -320], [428, -300, 480, -232, 1], [60, -216, 100, -176], // kafeterya: tezgâh, otomat · koridor: bank
  [500, -634, 600, -580, 1], [500, -544, 600, -490, 1], [500, -454, 600, -400, 1], [760, -634, 860, -580, 1], [760, -544, 860, -490, 1], [760, -454, 860, -400, 1], [500, -268, 596, -232, 1], [776, -300, 860, -252], // yatakhane: ranzalar, dolaplar, masa
  [920, -636, 980, -520], [1010, -636, 1070, -520], [1204, -600, 1240, -470], [900, -420, 960, -290], // spor salonu: koşu bantları, halter rafı, bench
  [372, -216, 548, -190], [772, -216, 948, -190]].concat(RX_BOX, HM_BOX); // koridor bankları (5. değer 1: kamerayı da engeller)
const RM_CIR = [[560, 392, 68], [40, 34, 24], [1058, 700, 30], [960, 60, 26], [210, -520, 42], [370, -520, 42], [210, -390, 42], [370, -390, 42], [1150, -400, 20], [1212, -42, 18]].concat(RX_CIR, HM_CIR);
/* etkileşim noktaları: kurallar terminali + arcade makineleri */
const RM_USE = [{ k: 'term', x: 560, y: 100, r: 96 }, { k: 'arc', i: 0, x: 100, y: 132, r: 62 }, { k: 'arc', i: 1, x: 100, y: 272, r: 62 }, { k: 'arc', i: 2, x: 100, y: 412, r: 62 }, { k: 'arc', i: 3, x: 100, y: 552, r: 62 },
  { k: 'kahve', x: 128, y: -480, r: 58, n: 'KAHVE AL' }, { k: 'oto', x: 414, y: -266, r: 52, n: 'OTOMAT' }, { k: 'not', i: 0, x: 462, y: -440, r: 60, n: 'DUYURU PANOSU' },
  { k: 'yat', x: 612, y: -607, r: 46, b: 0, n: 'UZAN' }, { k: 'yat', x: 612, y: -517, r: 46, b: 1, n: 'UZAN' }, { k: 'yat', x: 748, y: -517, r: 46, b: 2, n: 'UZAN' }, { k: 'yat', x: 748, y: -607, r: 46, b: 3, n: 'UZAN' }, { k: 'not', i: 1, x: 790, y: -276, r: 62, n: 'GÜNLÜK' },
  { k: 'bench', x: 982, y: -350, r: 46, n: 'BENCH PRESS' }, { k: 'dmb', x: 1184, y: -535, r: 44, n: 'HALTER' }, { k: 'bar', x: 906, y: -488, r: 42, n: 'BARFİKS' }, { k: 'mat', x: 1137, y: -553, r: 44, n: 'ŞINAV' }, { k: 'kum', x: 1150, y: -400, r: 72, n: 'KUM TORBASI' }, { k: 'kos', x: 950, y: -500, r: 48, n: 'KOŞU BANDI' }, { k: 'kos', x: 1040, y: -500, r: 48, n: 'KOŞU BANDI' }, { k: 'not', i: 2, x: 1196, y: -254, r: 56, n: 'DOLAP NOTU' },
  { k: 'gizem', x: 1226, y: -116, r: 84, n: 'GİZEMLİ KAPI' }].concat(RX_USE, HM_USE);
const RM = { on: false, en: true, sp: false, scr: '', panel: false, me: null, P: {}, seq: { ph: 'idle', t0: 0 }, go: null, pend: null, selEnd: 0, door: 0, cam: 1, best: {}, full: 0, sent: '', sentT: 0, emo: 0, arc: -1, pingT: 0, n: [0, 0] };

/* ---------- durum ---------- */
function rmCan() { return RM.en && GLX.ok; }
function rmPh() { return RM.seq.ph; }
function rmT() { return (performance.now() - RM.seq.t0) / 1000; }
/* kalkış başladı (yeni oyuncu alınmaz, ayar / takas / oylama kapalı) */
function rmBusy() { return RM.on && (RM.seq.ph !== 'idle' || !!ST.mgo); } // ST.mgo: görev kabul edildi, herkes ışınlanıyor (03p)
/* yürünüyor mu (kurallar ekranı, ajan seçimi, arcade ya da başka pencere açık değil) */
function rmWalk() { return RM.on && !RM.panel && !G.running && (UI.screen === 'scr-lobby' || UI.screen === 'scr-sp'); }
function rmInCaps(x, y) { return x > RMG.cx0 + 4 && x < RMG.cx1 + 10 && y > RMG.cy0 && y < RMG.cy1; }
/* bu dikdörtgenin içinde mi (yarıçap payıyla) */
const rmIn4 = (x, y, r, q) => x >= q[0] + r && x <= q[2] - r && y >= q[1] + r && y <= q[3] - r;
function rmHostSide() { return RM.sp || NET.mode === 'host'; }
function rmIsAdmin(id) { return RM.sp ? id === G.myId : id === hostId(); }

/* ---------- çarpışma ---------- */
function rmRectIn(x, y, r) {
  if (cyOn(x, y)) return x > CYB.x0 && x < CYB.x1 && y > CYB.y0 && y < CYB.y1; // büyük dünya (03pg cyHit)
  if (x >= r && x <= RMG.W - r && y >= r && y <= RMG.D - r) return true;
  const open = RM.door > 0.55;
  if (x >= RMG.cx0 + r && x <= RMG.cx1 - r && y >= RMG.cy0 + r && y <= RMG.cy1 - r) return true;
  if (open && x > RMG.W - r - 2 && x < RMG.cx0 + r + 2 && y >= RMG.dy0 + r && y <= RMG.dy1 - r) return true;
  if (y > r && y < 1140 && x > r && x < RMG.cx0) return false; // kanatlar y < 0'da ve x < 0'da
  for (const q of RM_RECT) if (rmIn4(x, y, r, q)) return true;
  for (const q of RM_PASS) { const a = q[0] === 'y' ? x : y, p = q[0] === 'y' ? y : x; if (a >= q[1] + r && a <= q[2] - r && p > q[3] - r - 2 && p < q[4] + r + 2 && (!q[5] || q[5]())) return true; }
  return false;
}
function rmFree(x, y, r) {
  if (IN.on) return inFree(x, y, r); // binanın içi (03pk)
  if (!rmRectIn(x, y, r) || ((cyOn(x, y) || y > 1140 && twEarth(x, y)) && twHit(x, y, r))) return false;
  for (const b of RM_BOX) if (x > b[0] - r && x < b[2] + r && y > b[1] - r && y < b[3] + r) return false;
  for (const c of RM_CIR) if (Math.hypot(x - c[0], y - c[1]) < c[2] + r) return false;
  return true;
}
/* adım: önce tam, olmazsa eksen eksen; dairelerin kenarından kayar */
function rmStep(p, dx, dy, r) {
  let nx = p.x + dx, ny = p.y + dy;
  for (const c of IN.on ? [] : (cyOn(p.x, p.y) || p.y > 1140 && twEarth(p.x, p.y)) ? TW_CIR : RM_CIR) { if (c[2] > 200 && nx > TW_PIER[0] - 40 && nx < TW_PIER[2] && ny > TW_PIER[1] && ny < TW_PIER[3]) continue; /* iskele */ if (Math.abs(nx - c[0]) > 260 || bkHas(c[0], c[1])) continue; const ex = nx - c[0], ey = ny - c[1], d = Math.hypot(ex, ey) || 1, m = c[2] + r + 0.5; if (d < m) { nx = c[0] + ex / d * m; ny = c[1] + ey / d * m; } }
  if (rmFree(nx, ny, r)) { p.x = nx; p.y = ny; return true; }
  if (rmFree(p.x + dx, p.y, r)) { p.x += dx; return true; }
  if (rmFree(p.x, p.y + dy, r)) { p.y += dy; return true; }
  return false;
}
/* boş bir nokta (başlangıç / kapsül yeri); i: sıra */
function rmSpot(i, caps) {
  if (caps) { const c = i % 4, q = Math.floor(i / 4) % 3; return [1236 + c * 72, 296 + q * 84]; }
  const a = i * 2.4 + 0.6, r = 128 + (i % 3) * 30; let x = 560 + Math.cos(a) * r * 1.5, y = 430 + Math.sin(a) * r;
  return rmFree(x, y, PR + 2) ? [x, y] : [560, 560];
}

/* ---------- oyuncular ---------- */
function rmMk(id, name, cos, uid) {
  const h = (parseInt(String(id).replace(/\D/g, ''), 10) || 0) + (/^rb/.test(id) ? 3 : 0); // kıyafet rengi: odaya giriş sırasına göre, her cihazda aynı
  const p = makePlayer({ id, name, team: 0, agent: AGENT_IDS[h % AGENT_IDS.length], cos, uid });
  p.rm = 1; p.ai = null; p.ang = -Math.PI / 2; p.tx = p.x; p.ty = p.y; p.ta = p.ang; p.arc = -1; p._cs = JSON.stringify(cos || 0); p.gy = gyParse(cos && cos.gy);
  return p;
}
/* lobideki herkes (izleyiciler dahil): { id, name, cos, uid } */
function rmRoster() {
  if (RM.sp) return [{ id: G.myId, name: playerNameRm(), cos: SHOP.cos() }].concat(RM.bots || []);
  const L = NET.lobby; return L ? L.players.filter(p => !p.bot).concat(L.specs || []) : [];
}
function playerNameRm() { return FR.nick || ($('inName').value || '').trim().slice(0, 16) || 'Ajan'; }
function rmSyncRoster() {
  const L = rmRoster(), seen = {};
  L.forEach((q, i) => {
    seen[q.id] = 1; const mine = q.id === G.myId, cs = JSON.stringify(q.cos || 0);
    let p = mine ? RM.me : RM.P[q.id];
    if (!p || p.id !== q.id) { // yeni gelen (göçten sonra kendi kimliğim de değişebilir)
      const o = mine && RM.me; p = rmMk(q.id, q.name, q.cos, q.uid);
      if (o) { p.x = o.x; p.y = o.y; p.ang = o.ang; } else if (mine || q.rb) { const s = mine && hmStart() ? hmSpot(i) : rmSpot(mine ? (RM.sp ? 0 : i) : i, false); p.x = s[0]; p.y = s[1]; if (mine) p.ang = LOOK.yaw; }
      if (mine) RM.me = p; else RM.P[q.id] = p;
      p.rb = !!q.rb; if (q.rb) p.got = 1;
    }
    p.name = q.name; if (p._cs !== cs) { p._cs = cs; const c = cosClean(q.cos); p.wsk = c.ws; p.csk = c.cs; p.swt = c.sw; p.ct = c.ct; p.gy = gyParse(c.gy); if (mine && GYU.on) gyShow(); }
  });
  for (const id in RM.P) if (!seen[id]) delete RM.P[id];
}
/* tek oyunculu: odada gezen dört bot (yalnızca görüntü; kadro buildRoster'da kurulur) */
function rmMkBots() { if (gvDone()) { RM.bots = []; return; } const n = shuffle(BOT_NAMES.slice()); RM.bots = [0, 1, 2, 3].map(i => ({ id: 'rb' + i, name: n[i], cos: cosRandomBot(), rb: 1 })); }
const RM_WAY = [[-160, -330], [-560, -320], [-210, 130], [-520, 200], [-210, 400], [-610, 560], [-560, 860], [-250, 900], [-890, 420], [-1400, 80], [-1560, 560], [-1340, 620], [-1500, 262], [-1840, 60], [-1800, 500],
  [130, 132], [130, 272], [130, 412], [130, 552], [470, 150], [650, 150], [420, 640], [560, 650], [700, 640], [960, 420], [960, 560], [840, 200], [330, 300], [330, 520], [780, 420],
  [150, -440], [290, -450], [300, -330], [130, -290], [680, -560], [680, -420], [640, -320], [1150, -330], [950, -490], [1090, -300], [700, -120], [300, -120]];
/* iki bölge arasındaki ara noktalar: kapılardan düz geçilir (tek oyunculu botlar) */
function rmRoute(x0, y0, x1, y1) {
  const Z = z => z === 6 ? 0 : z, a = Z(rmZone(x0, y0)), b = Z(rmZone(x1, y1)), L = []; if (a === b) return [[x1, y1]]; const pr = { [a]: null }, q = [a];
  for (let i = 0; i < q.length && !(b in pr); i++) for (const p of RM_PASS) { if (p[5]) continue; const o = p[6] === q[i] ? p[7] : p[7] === q[i] ? p[6] : -1; if (o >= 0 && !(o in pr)) { pr[o] = [q[i], p]; q.push(o); } }
  for (let z = b; pr[z]; z = pr[z][0]) { const p = pr[z][1], m = (p[1] + p[2]) / 2, A = p[10] ? p[10][0] : p[0] === 'y' ? [m, p[3] - 44] : [p[3] - 44, m], B = p[10] ? p[10][1] : p[0] === 'y' ? [m, p[4] + 44] : [p[4] + 44, m]; if (p[6] === z) L.unshift(B, A); else L.unshift(A, B); }
  L.push([x1, y1]); return L;
}
function rmBotTick(p, dt) {
  const ph = rmPh(), go = ph === 'board';
  if (go && rmInCaps(p.x, p.y)) { const i = +p.id.slice(2), s = rmSpot(i + 1, true); rmBotGo(p, s[0], s[1], dt, 1); return; }
  if (ph === 'close' || ph === 'drift' || ph === 'load') { p.spd = 0; return; }
  if (go && rmZone(p.x, p.y) !== 0 && rmZone(p.x, p.y) !== 6) { if (!p.rt || p.rtG !== 1) { p.rt = rmRoute(p.x, p.y, 600, 200); p.rtG = 1; } const w = p.rt[0]; if (w && rmBotGo(p, w[0], w[1], dt, 1.25)) p.rt.shift(); if (!p.rt.length) p.rt = null; return; } // kanattaki bot önce salona
  if (go) { const al = p.x > 860 && Math.abs(p.y - 380) < 46; rmBotGo(p, al ? RMG.cx0 + 70 : RMG.W - 160, 380, dt, 1); return; } // önce kapının hizası
  p.bw = (p.bw || 0) - dt;
  if (!p.bt || p.bw < -16) { p.bt = pick(RM_WAY); p.bw = 0; p.rtG = 0; p.rt = rmRoute(p.x, p.y, p.bt[0], p.bt[1]); }
  if (p.rt && p.rt.length > 1) { if (rmBotGo(p, p.rt[0][0], p.rt[0][1], dt, 0.62)) p.rt.shift(); p.bw = Math.max(p.bw, -8); return; }
  if (rmBotGo(p, p.bt[0], p.bt[1], dt, 0.62)) { if (p.bw <= 0 && !p.bs) { p.bs = 1; p.bw = rand(1.5, 6); if (p.bt[0] < 200) p.ta = Math.PI; } else if (p.bs && p.bw <= 0) { p.bs = 0; p.bt = null; if (Math.random() < 0.2) p._emo = { e: randi(0, EMOTES.length - 1), t: EMOTE_TIME }; } }
}
function rmBotGo(p, x, y, dt, k) {
  const d = Math.hypot(x - p.x, y - p.y); if (d < 14) { p.spd = 0; return true; }
  p.ta = Math.atan2(y - p.y, x - p.x); const s = Math.min(d, RM_SPD * k * dt), ox = p.x, oy = p.y;
  rmStep(p, Math.cos(p.ta) * s, Math.sin(p.ta) * s, PR); p.spd = RM_SPD * k;
  if (Math.hypot(p.x - ox, p.y - oy) < s * 0.3) { p.stk = (p.stk || 0) + dt; rmStep(p, Math.cos(p.ta + 1.35) * s, Math.sin(p.ta + 1.35) * s, PR); if (p.stk > 2.5) { p.bt = null; p.stk = 0; } } else p.stk = 0;
  return false;
}

/* ---------- kalkış (host / tek oyunculu) ---------- */
/* selStart'ın yerine: 3B oda açıksa önce kapsül */
function rmStart(players, cfg, auto) { // auto: açık odanın geri sayımı (beklemeden kalkar)
  if (NET.mode === 'client') return; // kalkışı yalnızca oda admini başlatır
  if (!RM.on || !rmCan() || !rmHostSide()) { selStart(players, cfg); return; }
  if (RM.seq.ph !== 'idle') return; if (!auto && hmToStation()) return; // Dünya'dayken: önce istasyon, kalkış oradan
  RM.go = { sp: RM.sp ? players : null, cfg: Object.assign({}, cfg) }; RM.pend = null; RM.selEnd = 0;
  if (NET.lobby) NET.lobby.autoAt = 0;
  rmPhase('board');
  if (NET.mode === 'host') { broadcastLobby(); try { PUB.beat(); } catch (e) { } }
}
function rmCancel() {
  if (!rmHostSide() || RM.seq.ph !== 'board') return;
  RM.go = null; rmPhase('idle'); if (NET.mode === 'host') { broadcastLobby(); try { PUB.beat(); } catch (e) { } }
}
/* kalkış yarıda kaldı (host değişti): yalnızca bu cihazda sıfırla */
function rmReset() { if (RM.seq.ph !== 'idle') { RM.seq = { ph: 'idle', t0: performance.now() }; rmOnPhase('idle'); } }
function rmPhase(ph) { RM.seq = { ph, t0: performance.now() }; rmOnPhase(ph); rmCastSeq(); }
function rmCastSeq() { if (NET.mode === 'host') broadcast({ t: 'rm', k: 'q', ph: RM.seq.ph, el: r2(rmT()), n: RM.n, s: RM.pend ? 1 : 0 }); RM.castT = performance.now(); }
/* kapsülde kaç kişi var: [içeride, toplam] (konum göndermeyen beklenmez) */
function rmCount() {
  const now = performance.now(); let n = 0, t = 0;
  for (const q of rmRoster()) {
    const p = q.id === G.myId ? RM.me : RM.P[q.id]; if (!p) continue;
    if (q.id !== G.myId && !p.rb && (!p.got || now - p.got > 4000)) continue;
    t++; if (rmInCaps(p.x, p.y)) n++;
  }
  return [n, t];
}
/* 100 ms'de bir (sekme arka plandayken de) */
function rmTick() {
  if (!RM.on) return;
  if (!G.running) rmNet();
  if (!rmHostSide()) return;
  if (RM.seq.ph === 'idle') { if (NET.mode === 'host' && performance.now() - (RM.castT || 0) > 3000) { rmCastSeq(); if (ST.md) stCast(); broadcast({ t: 'rm', k: 'b', b: RM.best }); tdCast(); } return; } // yeni gelen de evreyi ve rekorları bilsin
  const t = rmT(), ph = RM.seq.ph;
  if (ph === 'board') {
    const n = rmCount(); if (n.join() !== RM.n.join()) { RM.n = n; rmCastSeq(); }
    if ((t > 2 && n[0] >= n[1]) || t > RM_T.board) rmPhase('close');
  } else if (ph === 'close') {
    if (t > RM_T.close) {
      rmPhase('drift'); const g = RM.go; RM.go = null; if (!g) { rmPhase('idle'); return; }
      selStart(g.sp || NET.lobby.players.filter(p => !p.bot), g.cfg); // ajan seçimi sürüklenirken; bitince rmGate
    }
  } else if (ph === 'drift') {
    if (RM.pend && t > RM_T.drift && (!RM.pend.sel || performance.now() - RM.selEnd > RM_T.after * 1000)) rmPhase('load');
    else if (RM.pend && RM.skip) rmPhase('load');
  } else if (ph === 'load' && t > RM_T.load && RM.pend) {
    const g = RM.pend; RM.pend = null; RM.skip = false;
    for (const id in NET.conns) NET.conns[id]._last = performance.now() + 20000;
    launchGame(rmFixRoster(g.roster), g.cfg);
  }
  if (performance.now() - (RM.castT || 0) > 1000) rmCastSeq();
}
/* sürüklenirken ayrılanın yerine bot (kadro ajan seçiminin sonunda kurulmuştu) */
function rmFixRoster(L) { if (NET.mode === 'host') for (const r of L) if (!r.bot && r.id !== hostId() && !NET.conns[r.id]) { r.bot = true; r.cos = cosRandomBot(); delete r.uid; } return L; }
/* selFinish: kadro hazır — kapsüldeysek maç sürüklenme bitince başlar (true = bekletildi) */
function rmGate(roster, cfg) {
  if (!RM.on || !rmHostSide() || RM.seq.ph !== 'drift') return false;
  RM.pend = { roster, cfg, sel: UI.screen === 'scr-select' }; RM.selEnd = performance.now();
  rmSelDone(); rmCastSeq(); return true;
}

/* ---------- ağ ---------- */
function rmSelf() { const p = RM.me; return [Math.round(p.x), Math.round(p.y), r2(p.ang), Math.round(p.jz || 0), p.spd > 20 ? 1 : 0, RM.arc, p.car | 0, IN.on ? Math.round(rmFloor(p.x, p.y)) : 0]; }
function rmNet() {
  if (RM.sp || !RM.me || NET.mode === 'off') return;
  const now = performance.now(), me = rmSelf(), s = me.join();
  if (NET.mode === 'client') { if (NET.conn && (s !== RM.sent || now - RM.sentT > 1000)) { RM.sent = s; RM.sentT = now; netSend(NET.conn, { t: 'rm', k: 'p', p: me }); } return; }
  // host: yalnızca değişenler, ~2 sn'de bir tam
  const full = now - RM.full > 2000, o = {}; let any = false; if (full) RM.full = now;
  const put = (id, a) => { const k = a.join(); if (full || RM.lastS[id] !== k) { RM.lastS[id] = k; o[id] = a; any = true; } };
  put(G.myId, me); for (const id in RM.P) { const p = RM.P[id]; if (p.got && p.na) put(id, p.na); }
  if (any) broadcast({ t: 'rm', k: 's', p: o });
}
function rmNum(v, a, b) { v = +v; return isFinite(v) ? clamp(v, a, b) : a; }
function rmPos(id, a) {
  const p = RM.P[id]; if (!p || p.rb || !Array.isArray(a)) return;
  const x = rmNum(a[0], CYB.x0, 400000), y = rmNum(a[1], CYB.y0, CYB.y1), first = !p.got;
  p.tx = x; p.ty = y; p.ta = rmNum(a[2], -99, 99); p.tz = rmNum(a[3], 0, 640); p.mv = a[4] ? 1 : 0; p.arc = clamp(a[5] | 0, -1, 9); p.car = (a[6] | 0) === ML_NO ? ML_NO : clamp(a[6] | 0, 0, TW_CARS.length); p.fh = Math.round(rmNum(a[7] || 0, -600, 6000)); p.got = performance.now(); p.na = [Math.round(x), Math.round(y), r2(p.ta), Math.round(p.tz), p.mv, p.arc, p.car, p.fh];
  if (first || Math.hypot(x - p.x, y - p.y) > 260) { p.x = x; p.y = y; p.ang = p.ta; }
}
/* host: istemciden */
function rmHostRecv(conn, d) {
  const id = conn._pid; if (!id || G.running || !NET.lobby) return;
  const now = performance.now(); if (now - (conn._rmT || 0) > 1000) { conn._rmT = now; conn._rmN = 0; } if (++conn._rmN > 60) return;
  if (d.k === 'p') { if (!RM.P[id]) rmSyncRoster(); rmPos(id, d.p); }
  else if (d.k === 'e') { const e = clamp(d.e | 0, 0, EMOTES.length - 1); rmEmoteShow(id, e); for (const o in NET.conns) if (o !== id) netSend(NET.conns[o], { t: 'rm', k: 'e', id, e }); }
  else if (d.k === 'pg') { conn._pgT = (conn._pgT || []).filter(t => now - t < 4000); if (conn._pgT.length > 2) return; conn._pgT.push(now); const m = kpClean(d); kpShow(id, m); for (const o in NET.conns) if (o !== id) netSend(NET.conns[o], Object.assign({ t: 'rm', k: 'pg', id }, m)); }
  else if (d.k === 'oc') { conn._ocT = (conn._ocT || []).filter(t => now - t < 4000); if (conn._ocT.length > 6) return; conn._ocT.push(now); if (mlRecv(id, d.c)) for (const o in NET.conns) if (o !== id) netSend(NET.conns[o], { t: 'rm', k: 'oc', id, c: d.c.slice(0, 5) }); } // oyuncunun kendi arabası (03pv)
  else if (d.k === 'bk') { conn._bkT = (conn._bkT || []).filter(t => now - t < 1000); if (conn._bkT.length > 25) return; conn._bkT.push(now); if (bkRecv(d.e, id)) for (const o in NET.conns) if (o !== id) netSend(NET.conns[o], { t: 'rm', k: 'bk', e: d.e }); }
  else if (d.k === 'zz') { if (RM.P[id]) RM.P[id].zz = d.s ? 1 : 0; }
  else if (d.k === 'a') rmScore(id, d.g | 0, d.s | 0);
  else if (d.k === 'g') { const to = String(d.to || '').slice(0, 12), m = arcNetClean(d.m); if (!m) return; if (to === hostId()) arcNet(id, m); else if (NET.conns[to]) netSend(NET.conns[to], { t: 'rm', k: 'g', id, m }); }
}
/* istemci: host'tan */
function rmRecv(d) {
  if (d.k === 'q') {
    const ph = ['idle', 'board', 'close', 'drift', 'load'].includes(d.ph) ? d.ph : 'idle', ch = ph !== RM.seq.ph; if (ch && !RM.on && ph !== 'idle') { if (!G.running && ph === 'board') uiToast('Kapsül kalkıyor — maç birazdan başlayacak'); }
    RM.seq = { ph, t0: performance.now() - rmNum(d.el, 0, 600) * 1000 }; if (Array.isArray(d.n)) RM.n = [d.n[0] | 0, d.n[1] | 0];
    if (ch) rmOnPhase(ph);
    if (d.s && ph === 'drift') rmSelDone();
  } else if (d.k === 'st') stNet(d); // gizemli kapı (03p)
  else if (d.k === 'ist') hmWarp(); // admin maç için istasyona çağırdı (03pb)
  else if (d.k === 'dn') tdRecv(d); // gün döngüsü (03pf)
  else if (d.k === 'bk') bkRecv(d.e, 'host'); // kırılanlar (03pj)
  else if (d.k === 'pg') kpShow(String(d.id).slice(0, 12), kpClean(d));
  else if (d.k === 'oc') mlRecv(String(d.id).slice(0, 12), d.c);
  else if (d.k === 's' && d.p && typeof d.p === 'object') { for (const id in d.p) if (id !== G.myId) rmPos(id, d.p[id]); }
  else if (d.k === 'e') rmEmoteShow(String(d.id), clamp(d.e | 0, 0, EMOTES.length - 1));
  else if (d.k === 'b' && d.b && typeof d.b === 'object') { RM.best = {}; for (const g in d.b) if (d.b[g]) RM.best[g | 0] = { n: String(d.b[g].n || '').slice(0, 16), s: d.b[g].s | 0 }; }
  else if (d.k === 'g') { const m = arcNetClean(d.m); if (m) arcNet(String(d.id).slice(0, 12), m); }
}
function rmSend(o, to) {
  if (RM.sp || NET.mode === 'off') return;
  if (NET.mode === 'client') netSend(NET.conn, Object.assign({ t: 'rm' }, o, to ? { to } : {}));
  else if (o.k === 'e') broadcast({ t: 'rm', k: 'e', id: G.myId, e: o.e });
  else if (o.k === 'bk') broadcast({ t: 'rm', k: 'bk', e: o.e });
  else if (o.k === 'pg' || o.k === 'oc') broadcast(Object.assign({ t: 'rm', id: G.myId }, o));
  else if (o.k === 'a') rmScore(G.myId, o.g, o.s);
  else if (o.k === 'g' && NET.conns[to]) netSend(NET.conns[to], { t: 'rm', k: 'g', id: G.myId, m: o.m });
}
/* emote */
function rmEmoteShow(id, e) { const p = id === G.myId ? RM.me : RM.P[id]; if (p) p._emo = { e, t: EMOTE_TIME }; }
function rmEmote(i) { if (!RM.me || ST.on || (RM.me._emo && RM.me._emo.t > EMOTE_TIME - 0.5)) return; rmEmoteShow(G.myId, i); rmSend({ k: 'e', e: i }); }
/* oda rekorları (host tutar) */
function rmScore(id, g, s) {
  if (g < 0 || g > 9 || !(s > 0) || s > 1e7 || NET.mode !== 'host') return;
  const p = rmRoster().find(q => q.id === id); if (!p || (RM.best[g] && RM.best[g].s >= s)) return;
  RM.best[g] = { n: p.name, s }; broadcast({ t: 'rm', k: 'b', b: RM.best });
}
/* her kare: kendi hareketim + diğerlerinin yumuşatılması */
function rmMove(dt) {
  const me = RM.me; if (!me) return; hmTick(dt); stTick(dt); // gizemli kapı, yatak, koşu bandı (03p)
  const ph = rmPh(), want = ph === 'board' || ph === 'close' && rmT() < 0.1 ? 1 : 0;
  RM.door = clamp(RM.door + (want ? dt / 1.2 : -dt / 0.9), 0, 1);
  if (TWD.c) { twDrive(dt); rmMoveOthers(dt); return; }
  const inp = rmInput(), l = Math.hypot(inp.f, inp.r), k = stHold(l) ? 0 : l > 1 ? 1 / l : 1, sp = (inp.walk ? 0.5 : performance.now() < ST.caf ? 1.35 : 1) * (psc() < 1 ? RM_SPE : RM_SPD), sp0 = me.spd;
  const ca = Math.cos(LOOK.yaw), sa = Math.sin(LOOK.yaw), vx = (ca * inp.f - sa * inp.r) * k * sp, vy = (sa * inp.f + ca * inp.r) * k * sp;
  me.ang = LOOK.yaw; me.pitch = LOOK.pitch; me.spd = k ? Math.hypot(vx, vy) : sp0;
  if (k && me.spd > 1) { const n = Math.max(1, Math.ceil(me.spd * dt / 8)); SWM.md = 1; const sw = SWM.on ? 0.62 : 1; try { for (let i = 0; i < n; i++) (TWM.on ? twmStep : rmStep)(me, vx * sw * dt / n, vy * sw * dt / n, PR); } finally { SWM.md = 0; } } swTick(dt);
  if (ph === 'drift' || ph === 'load') me.tzf = 7 + Math.sin(performance.now() / 900) * 4; else me.tzf = 0; // yerçekimi yok: hafifçe süzülür
  if (me.tzf) { me.jvz = 0; me.jz += (me.tzf - me.jz) * Math.min(1, dt * 1.5); }
  else if (swFloat(dt, inp)) { } else if (TWM.on) twmFall(me, dt); else if (me.jz > 0 || me.jvz > 0) { me.jvz -= GRAV * dt; me.jz += me.jvz * dt; if (me.jz <= 0) { me.jz = 0; me.jvz = 0; } }
  rmMoveOthers(dt);
}
function rmMoveOthers(dt) {
  const me = RM.me;
  let i = 0;
  for (const id in RM.P) {
    const p = RM.P[id]; i++;
    if (p.rb) { rmBotTick(p, dt); p.ang += angDiff(p.ang, p.ta) * Math.min(1, dt * 7); p.jz = me.tzf ? (p.jz || 0) + (7 + Math.sin(performance.now() / 900 + i * 1.7) * 4 - (p.jz || 0)) * Math.min(1, dt * 1.5) : 0; }
    else if (p.got) { const q = Math.min(1, dt * 11), ox = p.x, oy = p.y; p.x += (p.tx - p.x) * q; p.y += (p.ty - p.y) * q; p.ang += angDiff(p.ang, p.ta) * q; p.jz = (p.jz || 0) + ((p.tz || 0) - (p.jz || 0)) * q; p.spd = p.mv ? (psc() < 1 ? RM_SPE : RM_SPD) : Math.min(RM_SPD, Math.hypot(p.x - ox, p.y - oy) / Math.max(dt, 1e-3) * 0.5); }
  }
  if (!TWD.c) rmStepSnd(me, dt, true); for (const id in RM.P) if (RM.P[id].got && !RM.P[id].car) rmStepSnd(RM.P[id], dt, false); // adım sesi: odanın zeminine göre (02z)
  for (const p of [me].concat(Object.values(RM.P))) if (p._emo) { p._emo.t -= dt; if (p._emo.t <= 0) p._emo = null; }
}
function rmJump() { if (HM.fly) { hmSkip(); return; } if (TWD.c) { twHorn(); return; } if (ST.bed >= 0 || ST.run >= 0 || ST.ex) { stBed(-1); stRun(-1); stEx(''); return; } if (ST.on) return; if (SWM.on) { SWM.up = 0.7; return; } const p = RM.me; if (p && !p.tzf && (TWM.on ? p.jvz === 0 && p.jz <= flGroundAt(p.x - TWM.off, p.y) + 1 : p.jz <= 0)) { p.jvz = JUMP_V; p.jz += 0.01; } }
/* baktığım / yanımdaki etkileşim: terminal, arcade, oyuncu */
function rmNear() {
  const me = RM.me; if (!me || HM.fly || rmPh() !== 'idle' || stBusy()) return null; if (ST.ex) return { k: 'rep', n: 'TEKRAR YAP' }; if (ST.bed >= 0 || ST.run >= 0) return { k: 'kalk', n: ST.run >= 0 ? 'DUR' : 'KALK' }; if (stDark() && RM.sp && gvDone()) return Math.hypot(1566 - me.x, -116 - me.y) < 110 ? { k: 'cuppe', n: 'KAYDI DİNLE' } : null; if (stDark()) return ST.man.on && ST.told && Math.hypot(ST.man.x - me.x, ST.man.y - me.y) < 190 ? { k: 'man', n: 'KONUŞ' } : null;
  let b = null, bd = 1e9;
  for (const u of RM_USE) { if (u.k === 'gizem' && ST.door > 0.9) continue; const d = Math.hypot(u.x - me.x, u.y - me.y); if (d < u.r && d < bd) { b = u; bd = d; } }
  if (TWM.on) return twNear(1e9) || rmNearPl(); { const q = spNear(); if (q) return q; } if (TWD.c) return { k: 'inis', n: TWD.c.jet ? 'JET SKİDEN İN' : 'ARABADAN İN' }; if (IN.on) return mtOn() && mtUses() || twNear(1e9) || inNear() || rmNearPl(); { const q = twNear(b && b.k !== 'yat' ? bd : 1e9); if (q) return q; } if (b && b.u === 'zil') { const g = inNear(); if (g) return g; } if (b) return b; { const q = inNear(); if (q) return q; } { const q = twCarNear(1e9); if (q) return q; } { const q = mtNear(); if (q) return q; } { const q = anNear(); if (q) return q; } // kasabalılar, top (03pc)
  return rmNearPl();
}
function rmNearPl() { const me = RM.me; let b = null, bd = 110; if (!RM.sp) for (const id in RM.P) { const p = RM.P[id], d = Math.hypot(p.x - me.x, p.y - me.y); if (p.got && d < bd && Math.abs(angDiff(LOOK.yaw, Math.atan2(p.y - me.y, p.x - me.x))) < 0.6) { b = { k: 'pl', id }; bd = d; } } return b; }
setInterval(() => { try { rmTick(); } catch (e) { console.error(e); } }, 100);
/* sesli sohbet (02d gainFor): odada yöne göre sağ / sol, uzaktan en az %55 — herkes duyulur */
function rmGain(id) {
  const me = RM.me, p = RM.P[id]; if (!me || !p || !p.got) return [1, 0];
  const d = Math.hypot(p.x - me.x, p.y - me.y); return [clamp(1.1 - d / 1600, 0.55, 1), d > 40 ? Math.sin(angDiff(LOOK.yaw, Math.atan2(p.y - me.y, p.x - me.x))) * 0.6 : 0];
}
