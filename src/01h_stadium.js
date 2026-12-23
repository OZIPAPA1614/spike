/* =====================================================================
   01h · STADYUM — Dünya'da, dolu tribünlerin ortasında bir futbol sahası. "SON DÜDÜK" (Hakem görevi, 03r) bitince açılır.
        Öteki haritalar gibi üreteçten çıkmaz, elle çizilidir (rastgelelik yok → her cihazda aynı); sol yarı çizilir, sağa aynalanır.
        Saha gerçek oranlarda: orta yuvarlak (içindeki blok kamera odası), iki ceza sahası = A ve B bölgesi, kaleler duvara oyulmuş
        (içine girilir, bomba kalenin içine de kurulur). Savunan üst tribünün altından üç kapıyla, saldıran alt tribünün altındaki
        tünellerden, soyunma ve ısınma odalarından çıkar. Engeller: reklam panosu duvarları, malzeme sandıkları, alçak LED panolar.
        Tribün, seyirci, kale, çizgiler: 07zs · hoparlör yok, şarkıyı seyirci bağırarak söyler: 02x.
   ===================================================================== */
const STP = { x0: 5, y0: 13, x1: 92, y1: 66, gy: 37, gh: 6, bx: 14, by0: 26, by1: 53 }; // saha (karo, dahil) · kale ağzı · ceza sahası derinliği ve sınırı
THEMES.stadyum = Object.assign({}, THEMES.merkez, {
  pack: { wall: 'painted_concrete_02', wallTint: '#e6ebf2', floor: 'granular_concrete', crate: 'painted_concrete_02', crateTint: '#9dbdf0', crateFrame: 'rgba(214,222,232,0.95)', detS: 1 / 130,
    wallFx(c, w, h) { c.fillStyle = 'rgba(236,241,247,0.6)'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(18,44,92,0.86)'; c.fillRect(0, h * 0.62, w, h * 0.38); c.fillStyle = 'rgba(245,196,81,0.9)'; c.fillRect(0, h * 0.6, w, h * 0.025); c.strokeStyle = 'rgba(20,28,40,0.35)'; c.lineWidth = 3; for (let x = 0; x <= w; x += w / 4) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } } },
  sky: ['#3d86d2', '#cfe4f4'], fogCol: '#bfd5e6', fog: [1900, 8200], wallH: 120, amb: 0.58, dif: 0.6, lc: [1, 0.99, 0.95], light: [0.42, 0.86, 0.3],
  trim: [0.96, 0.78, 0.24], stars: false, sun: { dir: [0.4, 0.66, 0.36], col: [1, 0.97, 0.88], size: 24 }, clouds: 6,
  // maç gecesi: projektörler yanar → öteki haritaların gecesinden aydınlık (07o)
  night: { amb: 0.46, dif: 0.4, lc: [0.94, 0.97, 1.04], light: [0.3, 0.92, 0.22], fog: [1500, 7600] }, flood: true,
  floor: { style: 'pitch', bg: '#3c4148', floor: ['#7d848c', '#777e86'], site: ['#3b8743', '#337a3b'], atk: ['#8e5f63', '#86585c'], def: ['#4f8386', '#487c7f'], water: '#2a6a98', low: '#39424e', grass: ['#36803f', '#2e7437'] },
  wall(c, w, h) { c.fillStyle = '#cdd5de'; c.fillRect(0, 0, w, h); nz(c, w, h, 500, 0.06); c.fillStyle = '#1b3a72'; c.fillRect(0, h * 0.62, w, h * 0.38); c.fillStyle = '#f5c451'; c.fillRect(0, h * 0.6, w, 6); },
  crate(c, w, h) { c.fillStyle = '#39506e'; c.fillRect(0, 0, w, h); nz(c, w, h, 300, 0.1); c.strokeStyle = '#c9d2dc'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8); c.fillStyle = '#f5c451'; c.fillRect(34, 56, 60, 14); },
  low(c, w, h) { c.translate(0, h); c.scale(1, -1); /* siperin yan yüzünde doku baş aşağı: yazı düz dursun */ c.fillStyle = '#e3e8ee'; c.fillRect(0, 0, w, h); c.fillStyle = '#14233f'; c.fillRect(0, 12, w, h - 24); c.fillStyle = '#1ee3cf'; c.font = '900 40px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('NOVA', w / 2, h / 2 + 2, w - 12); c.fillStyle = '#f5c451'; c.fillRect(0, 12, w, 4); c.fillRect(0, h - 16, w, 4); },
  decor: 'stadyum'
});
MAPS.push({ id: 'stadyum', name: 'STADYUM', desc: 'Dünya’da dolu bir futbol stadı · şarkıyı tribünler söyler', w: 98, h: 98, theme: THEMES.stadyum, lock: 2, pitch: STP, crowd: 1, hiFloor: 1,
  build() { stGen(this); } });

/* ---------- KİLİT: m.lock = görülmesi gereken son (03s ENDS) ---------- */
const mapOpen = i => { const m = MAPS[i]; return !!m && (!m.lock || endHas(m.lock)); };
const openMaps = () => MAPS.map((m, i) => i).filter(mapOpen);
/* oda: kilit oda kurucusunun kaydına bakar; istemciler L.cfg.ul'den öğrenir (uiRenderLobby / mvRender) */
function lobbyMapOpen(i) { const m = MAPS[i]; return !!m && (!m.lock || (NET.mode === 'client' ? !!(NET.lobby && NET.lobby.cfg && NET.lobby.cfg.ul) : mapOpen(i))); }
/* host: lobi ayarına kilit bilgisini yaz; kilitli harita seçiliyse rastgeleye döner */
function mapCfgFix(cfg) { if (!cfg) return cfg; cfg.ul = MAPS.some((m, i) => m.lock && mapOpen(i)) ? 1 : 0; cfg.hm = endHas(1) ? 1 : 0; if (cfg.map >= 0 && !mapOpen(cfg.map)) cfg.map = -1; return cfg; }

/* ---------- SAHA ---------- */
const stOn = () => !!THEME.flood && !PKMAP && !DWM;
const stPitch = (tx, ty) => tx >= STP.x0 && tx <= STP.x1 && ty >= STP.y0 && ty <= STP.y1;
/* tribünün altı (tüneller, odalar, kale içi): üstü kapalı */
function stCover(x, y) { return stOn() && !stPitch(Math.floor(x / TILE), Math.floor(y / TILE)); }
function stGen(m) {
  const W = MW, P = STP, F = T_FLOOR, put = (x, y, w, h, t) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) { grid[j * W + i] = t; grid[j * W + W - 1 - i] = t === T_A ? T_B : t; } };
  const HW = W >> 1, my = P.gy + P.gh / 2;                       // orta çizgi: x = 49, y = 40
  put(P.x0, P.y0, HW - P.x0, P.y1 - P.y0 + 1, F);                // çim
  put(P.x0, P.by0, P.bx, P.by1 - P.by0 + 1, T_A);                // ceza sahası = bölge
  put(P.x0 - 3, P.gy, 3, P.gh, T_A);                             // kalenin içi
  // ---- savunan: üst tribünün altı ----
  put(29, 3, HW - 29, 6, T_DEF);                                 // takım koridoru
  put(18, 4, 11, 4, F); put(8, 2, 10, 8, F);                     // geçit → loca
  put(10, 10, 4, 3, F); put(30, 9, 4, 4, F); put(42, 9, 3, 4, F); // kapılar: köşe · yan · orta
  // ---- saldıran: alt tribünün altı ----
  put(40, 90, HW - 40, 6, T_ATK);
  put(46, 67, HW - 46, 23, F);                                   // oyuncu tüneli (6 karo)
  put(42, 76, HW - 42, 7, F);                                    // karma alan
  put(12, 84, 34, 4, F);                                         // servis koridoru
  put(12, 67, 4, 17, F);                                         // köşe tüneli
  put(22, 73, 15, 9, F); put(28, 82, 4, 2, F); put(27, 67, 4, 6, F); put(37, 77, 5, 3, F); // soyunma odası ve dört kapısı
  put(3, 73, 8, 9, F); put(11, 76, 1, 3, F); put(6, 67, 3, 6, F); // ısınma odası
  put(2, 73, 1, 9, T_WALL);
  // ---- engeller: reklam panosu duvarları ----
  for (const [x, y, w, h] of [[22, 17, 2, 7], [22, 56, 2, 7], [25, 36, 2, 8], [31, 29, 7, 2], [31, 49, 7, 2], [34, 16, 2, 6], [34, 58, 2, 6], [43, 24, 6, 2], [43, 55, 6, 2], [12, 19, 6, 2], [12, 59, 6, 2], [41, 33, 1, 3], [41, 44, 1, 3],
    [45, my - 4, 4, 8]]) put(x, y, w, h, T_WALL);                // sonuncusu orta blok: içi kamera odası (01e)
  // malzeme sandıkları
  for (const [x, y, w, h] of [[9, 30, 2, 2], [9, 48, 2, 2], [14, 35, 1, 2], [14, 43, 1, 2], [19, 30, 1, 2], [19, 48, 1, 2], [28, 23, 2, 2], [28, 55, 2, 2], [37, 38, 2, 1], [37, 41, 2, 1], [40, 18, 2, 1], [40, 61, 2, 1], [7, 16, 2, 2], [7, 62, 2, 2], [29, 33, 1, 2], [29, 45, 1, 2],
    [24, 75, 2, 1], [34, 79, 1, 2], [43, 77, 1, 2], [5, 75, 1, 2], [20, 5, 2, 1], [11, 4, 2, 2]]) put(x, y, w, h, T_BOX);
  // alçak LED panolar
  for (const [x, y, w, h] of [[8, 24, 4, 1], [8, 55, 4, 1], [10, 36, 1, 3], [10, 41, 1, 3], [21, 33, 1, 3], [21, 44, 1, 3], [17, 33, 1, 3], [17, 44, 1, 3], [20, 39, 1, 2], [28, 18, 4, 1], [28, 61, 4, 1], [38, 25, 3, 1], [38, 54, 3, 1], [32, 35, 4, 1], [32, 44, 4, 1], [30, 39, 1, 2], [44, 30, 3, 1], [44, 49, 3, 1], [25, 28, 3, 1], [25, 51, 3, 1],
    [19, 14, 1, 2], [37, 14, 1, 2], [19, 64, 1, 2], [37, 64, 1, 2], [29, 77, 3, 1], [24, 86, 3, 1], [36, 85, 3, 1], [13, 72, 2, 1], [47, 72, 2, 1]]) put(x, y, w, h, T_LOW);
  m.centerBlock = [HW - 4, my - 4, 8, 8];
  // reboot istasyonu: ceza sahasının köşesinde, kale çizgisinde (arkası duvar)
  const rb = [P.x0, 28, 1, 0]; grid[rb[1] * W + rb[0]] = grid[rb[1] * W + W - 1 - rb[0]] = T_BOX; m.rbTiles = [rb, [W - 1 - rb[0], rb[1], -1, 0]];
  // bot verisi
  m.entries = [[19, 51], [13, 54], [19, 40], [13, 25]]; m.mid = [HW - 1, my - 7]; m.midRoute = [[HW - 1, my + 6], [39, my], [19, my]];
  m.orbs = [[33, my], [W - 34, my]];
  const L = [['ORTA SAHA', HW, my - 8.5], ['OYUNCU TÜNELİ', HW, 79.5], ['SAVUNMA KAPISI', HW, 11]];
  for (const [n, x, y] of [['KORNER', 8, 14.5], ['KANAT', 27, 26], ['ORTA', 31, 40], ['LOCA', 13, 6.5], ['KÖŞE TÜNELİ', 14, 78], ['SOYUNMA ODASI', 29.5, 79], ['ISINMA ODASI', 7, 79.5], ['SERVİS KORİDORU', 29, 85]]) L.push(['A ' + n, x, y], ['B ' + n, W - x, y]);
  m.labels = L;
}
