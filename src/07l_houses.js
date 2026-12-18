/* =====================================================================
   07l · HARİTA ÇEVRESİ: EVLER ve YERLEŞİM
        Her haritanın sınır duvarlarının dışına, temasına uygun evler dizilir (yalnızca görsel,
        çarpışma yok): MERKEZ apartman blokları, LİMAN kırmızı tuğla ambarlar ve renkli liman evleri,
        ÇÖL kerpiç evler ve kubbeler, BUZUL karlı çatılı ahşap kulübeler, ORMAN TAPINAĞI kazıklı
        sazdan kulübeler, NEON ışıklı tabelalı dükkanlar, VOLKAN kızıl pencereli taş evler, TROPİK ADA
        kazıklı bungalovlar, UZAY ÜSSÜ yaşam modülleri, SAKURA Japon evleri, HURDALIK teneke barakalar.
        Evlerin önünde sokak lambaları, aralarda çit / bahçe; haritanın dışında zemin.
        Tek oyunculu ve çok oyunculu aynı görünür (harita kimliğinden tohumlu). Diğer dekorlar gibi DÜŞÜK grafikte çizilmez
        (zayıf cihazlarda kare süresi); pencereler tek dörtgen, lambalar kutu: mesh hafif tutulur.
   ===================================================================== */
const HOUSE_ST = {
  merkez: { k: 'block', w: [300, 460], d: [220, 320], fl: [3, 6], fh: 72, walls: [[0.5, 0.54, 0.58], [0.44, 0.47, 0.52], [0.58, 0.56, 0.52]], roof: [[0.28, 0.3, 0.33]], win: [1, 0.84, 0.52], dark: [0.1, 0.12, 0.15], lit: 0.55, top: 'tank', lamp: [1, 0.9, 0.65] },
  liman: { k: 'gable', rows: [[440, 600, 70], [860, 1060, 180]], w: [240, 380], d: [200, 280], fl: [1, 3], fh: 80, walls: [[0.62, 0.28, 0.2], [0.26, 0.44, 0.6], [0.86, 0.8, 0.7], [0.3, 0.54, 0.44], [0.8, 0.62, 0.3]], roof: [[0.42, 0.17, 0.13], [0.3, 0.31, 0.34]], win: [0.75, 0.88, 1], dark: [0.16, 0.22, 0.3], lit: 0.15, chim: 0.4, lamp: [1, 0.92, 0.7] },
  col: { k: 'flat', w: [200, 340], d: [180, 280], fl: [1, 2], fh: 76, walls: [[0.84, 0.7, 0.48], [0.78, 0.63, 0.42], [0.88, 0.76, 0.56]], roof: [[0.8, 0.66, 0.45]], win: [0.2, 0.13, 0.08], dark: [0.2, 0.13, 0.08], lit: 0, dome: 0.4, para: 1 },
  buzul: { k: 'gable', w: [200, 300], d: [180, 240], fl: [1, 2], fh: 74, steep: 1, walls: [[0.42, 0.28, 0.18], [0.5, 0.33, 0.2], [0.36, 0.24, 0.16]], roof: [[0.95, 0.97, 1]], win: [1, 0.78, 0.45], dark: [0.12, 0.1, 0.1], lit: 0.75, chim: 0.8, lamp: [1, 0.85, 0.6] },
  tapinak: { k: 'hut', w: [180, 260], d: [180, 260], fl: [1, 1], fh: 90, stilt: 70, walls: [[0.5, 0.36, 0.22], [0.44, 0.32, 0.2]], roof: [[0.62, 0.52, 0.3], [0.55, 0.46, 0.26]], win: [1, 0.7, 0.35], dark: [0.12, 0.08, 0.05], lit: 0.4, lamp: [1, 0.7, 0.35] },
  neon: { k: 'block', rows: [[24, 56, 50]], w: [260, 400], d: [220, 300], fl: [2, 4], fh: 74, walls: [[0.14, 0.15, 0.19], [0.18, 0.16, 0.22], [0.12, 0.14, 0.18]], roof: [[0.1, 0.1, 0.12]], win: [0.55, 0.85, 1], dark: [0.06, 0.06, 0.09], lit: 0.6, neon: 1, lamp: [0.75, 0.88, 1] },
  volkan: { k: 'flat', w: [200, 320], d: [180, 260], fl: [1, 2], fh: 78, walls: [[0.24, 0.2, 0.19], [0.3, 0.24, 0.22], [0.2, 0.17, 0.16]], roof: [[0.16, 0.13, 0.12]], win: [1, 0.42, 0.1], dark: [0.08, 0.05, 0.04], lit: 0.7, para: 1, lamp: [1, 0.45, 0.12] },
  ada: { k: 'hut', w: [180, 260], d: [160, 230], fl: [1, 1], fh: 90, stilt: 60, walls: [[0.98, 0.9, 0.78], [0.62, 0.86, 0.88], [1, 0.78, 0.7], [0.9, 0.95, 0.7]], roof: [[0.82, 0.7, 0.42], [0.76, 0.64, 0.38]], win: [0.35, 0.6, 0.75], dark: [0.25, 0.4, 0.5], lit: 0, lamp: [1, 0.9, 0.6] },
  uzay: { k: 'module', w: [220, 340], d: [200, 280], fl: [1, 2], fh: 80, walls: [[0.78, 0.8, 0.85], [0.7, 0.72, 0.78], [0.85, 0.86, 0.9]], roof: [[0.6, 0.62, 0.68]], win: [0.35, 0.9, 1], dark: [0.12, 0.2, 0.3], lit: 0.7, lamp: [0.4, 0.9, 1] },
  sakura: { k: 'jp', w: [240, 340], d: [200, 280], fl: [1, 2], fh: 78, walls: [[0.94, 0.92, 0.86], [0.9, 0.88, 0.82]], roof: [[0.22, 0.22, 0.26], [0.35, 0.16, 0.14]], frame: [0.32, 0.2, 0.14], win: [1, 0.9, 0.7], dark: [0.85, 0.82, 0.72], lit: 0.35, lamp: [1, 0.55, 0.4] },
  hurda: { k: 'shack', w: [200, 300], d: [180, 240], fl: [1, 2], fh: 76, walls: [[0.55, 0.3, 0.18], [0.42, 0.44, 0.46], [0.5, 0.45, 0.3], [0.34, 0.4, 0.32]], roof: [[0.45, 0.3, 0.22], [0.38, 0.38, 0.4]], win: [1, 0.85, 0.5], dark: [0.1, 0.1, 0.1], lit: 0.3, lamp: [1, 0.8, 0.45] }
};
function themeKey() { for (const k in THEMES) if (THEMES[k] === THEME) return k; return 'merkez'; }

function buildHouses() {
  const key = themeKey(), st = HOUSE_ST[key] || HOUSE_ST.merkez;
  const g = GB(), ge = GB();
  const R = mulberry(strHash(mapDef().id + 'evler')), rr = (a, b) => a + R() * (b - a), ch = a => a[Math.floor(R() * a.length)];
  const X0 = FLR ? FLR.off : 0; // iki katlı haritada görünen alan alt katın yeridir (01f)
  // ---- harita dışı zemin (adada okyanus zaten var) ----
  if (key !== 'ada') {
    const fb = THEME.floor && THEME.floor.bg ? hexRGB(THEME.floor.bg) : [0.25, 0.25, 0.25], c = [fb[0] * 0.95, fb[1] * 0.95, fb[2] * 0.95], E = 4200, n = [0, 1, 0];
    const q = (x0, z0, x1, z1) => gquad(g, [x0, -1, z0], [x1, -1, z0], [x1, -1, z1], [x0, -1, z1], n, c, c);
    q(X0 - E, -E, WW + E, 0); q(X0 - E, WH, WW + E, WH + E); q(X0 - E, 0, X0, WH); q(WW, 0, WW + E, WH);
  }
  if (FLR || stOn()) { mkMesh('houses', g); mkMesh('housesEm', ge); return; } // PLAZA: çevresi şehir (07u plCity)
  // ---- evlerin yerleri: sınır boyunca iki sıra, birbirine girmeden ----
  const spots = [];
  const sides = [[0, -1], [0, 1], [-1, 0], [1, 0]];
  for (const [sx, sz] of sides) {
    const along = sx ? WH : WW - X0;
    (st.rows || [[330, 520, 70], [760, 980, 180]]).forEach(([off0, off1, gap], ri) => {
      let t = -260 + rr(0, 200);
      while (t < along + 260) {
        const w = rr(st.w[0], st.w[1]), d = rr(st.d[0], st.d[1]), off = rr(off0, off1) + d / 2;
        const p = t + w / 2;
        let x, z;
        if (sx) { x = sx < 0 ? X0 - off : WW + off; z = p; } else { z = sz < 0 ? -off : WH + off; x = X0 + p; }
        spots.push({ x, z, w, d, row: ri, sx, sz });
        t += w + gap + rr(0, gap);
      }
    });
  }
  // köşelerde iki kenarın evleri çakışmasın
  const keep = [];
  for (const s of spots) { if (keep.some(o => Math.abs(o.x - s.x) < (o.w + s.w) / 2 + 40 && Math.abs(o.z - s.z) < (o.d + s.d) / 2 + 40) || keep.some(o => Math.hypot(o.x - s.x, o.z - s.z) < Math.max(o.w, o.d, s.w, s.d) * 0.75)) continue; keep.push(s); }
  // ---- tek ev ----
  for (const s of keep) {
    // yüzü haritaya dönük: kenara göre dik açı (çapraz bakmasın)
    const a = s.sx ? (s.sx < 0 ? -Math.PI / 2 : Math.PI / 2) : (s.sz < 0 ? 0 : Math.PI);
    houseOne(g, ge, st, s.x, s.z, a, s.w, s.d, s.row, R, rr, ch, key);
  }
  mkMesh('houses', g); mkMesh('housesEm', ge);
}
/* Yerel → dünya: yerel +X evin genişliği, yerel +Z ön yüz (haritaya bakar) */
function houseOne(g, ge, st, x, z, a, W, D, row, R, rr, ch, key) {
  const ca = Math.cos(a), sa = Math.sin(a);
  const L = (lx, lz) => [x + ca * lx - sa * lz, z + sa * lx + ca * lz];
  const box = (G, lx, y, lz, sx, sy, sz, col, ya, pitch) => { const p = L(lx, lz); gAppend(G, 'box', p[0], y, p[1], a + (ya || 0), sx, sy, sz, col, pitch || 0); };
  const prim = (G, name, lx, y, lz, sx, sy, sz, col, ya) => { const p = L(lx, lz); gAppend(G, name, p[0], y, p[1], a + (ya || 0), sx, sy, sz, col); };
  // tek dörtgen (pencere, çerçeve): ön yüzde (+Z, genişlik yerel X boyunca) ya da yanda (sx = ±1, genişlik yerel Z boyunca) — kutudan 6 kat hafif
  const quadF = (G, lx, y, lz, w, h, col) => { const A = L(lx - w / 2, lz), B = L(lx + w / 2, lz); gquad(G, [A[0], y - h / 2, A[1]], [B[0], y - h / 2, B[1]], [B[0], y + h / 2, B[1]], [A[0], y + h / 2, A[1]], [-sa, 0, ca], col, col); };
  const quadS = (G, sx, lx, y, lz, w, h, col) => { const A = L(lx, lz - w / 2), B = L(lx, lz + w / 2); gquad(G, [A[0], y - h / 2, A[1]], [B[0], y - h / 2, B[1]], [B[0], y + h / 2, B[1]], [A[0], y + h / 2, A[1]], [ca * sx, 0, sa * sx], col, col); };
  const fl = Math.max(st.fl[0], Math.min(st.fl[1], st.fl[0] + Math.floor(R() * (st.fl[1] - st.fl[0] + 1)))) + (row ? (R() < 0.4 ? 1 : 0) : 0);
  const base = st.stilt || 0, H = fl * st.fh, top = base + H;
  const wall = ch(st.walls).map(v => v * rr(0.9, 1.06)), roofC = ch(st.roof).map(v => v * rr(0.9, 1.05));
  // kazıklar (ada, orman)
  if (base) for (const [ox, oz] of [[-W / 2 + 12, -D / 2 + 12], [W / 2 - 12, -D / 2 + 12], [-W / 2 + 12, D / 2 - 12], [W / 2 - 12, D / 2 - 12]]) box(g, ox, base / 2, oz, 9, base, 9, [0.42, 0.3, 0.2]);
  if (base) box(g, 0, base - 4, 0, W + 30, 8, D + 40, [0.5, 0.37, 0.24]); // veranda
  // gövde
  if (st.k === 'module') {
    prim(g, 'cylLo', 0, base + H / 2, 0, W * 0.5, H, W * 0.5, wall);
    prim(g, 'sphLo', 0, top, 0, W * 0.5, W * 0.32, W * 0.5, roofC);
    prim(ge, 'cylLo', 0, base + H * 0.55, 0, W * 0.515, 6, W * 0.515, st.win.map(v => v * 0.8)); // ışıklı pencere bandı
    if (R() < 0.6) { prim(g, 'cylLo', W * 0.75, base + H * 0.35, 0, W * 0.3, H * 0.7, W * 0.3, wall.map(v => v * 0.95)); prim(g, 'sphLo', W * 0.75, base + H * 0.7, 0, W * 0.3, W * 0.2, W * 0.3, roofC); prim(g, 'box', W * 0.4, base + H * 0.3, 0, W * 0.4, H * 0.35, W * 0.18, wall.map(v => v * 0.85)); }
    const ant = rr(60, 160); box(g, -W * 0.2, top + W * 0.25 + ant / 2, 0, 4, ant, 4, [0.6, 0.62, 0.66]); box(ge, -W * 0.2, top + W * 0.25 + ant, 0, 7, 7, 7, R() < 0.5 ? [1, 0.25, 0.25] : st.win);
    return;
  }
  box(g, 0, base + H / 2, 0, W, H, D, wall);
  // pencereler: ön yüz (haritaya bakan) + iki yan; arka sıranın yalnızca önü
  const cols = Math.max(1, Math.floor(W / 90)), sideC = Math.max(1, Math.floor(D / 100));
  const winC = () => R() < st.lit ? [ge, st.win.map(v => v * rr(0.75, 1.05))] : [g, st.dark];
  for (let f = 0; f < fl; f++) {
    const wy = base + f * st.fh + st.fh * 0.56, wh = st.fh * 0.42;
    for (let c = 0; c < cols; c++) {
      const lx = -W / 2 + (c + 0.5) * W / cols;
      if (f === 0 && c === Math.floor(cols / 2) && !base) continue; // kapı yeri
      const [G, col] = winC();
      quadF(G, lx, wy, D / 2 + 1, Math.min(48, W / cols * 0.55), wh, col);
      if (st.frame) quadF(g, lx, wy - wh / 2 - 2, D / 2 + 1.5, Math.min(48, W / cols * 0.55) + 8, 4, st.frame);
    }
    if (!row) for (const sd of [-1, 1]) for (let c = 0; c < sideC; c++) {
      const lz = -D / 2 + (c + 0.5) * D / sideC, [G, col] = winC();
      quadS(G, sd, sd * (W / 2 + 1), wy, lz, Math.min(44, D / sideC * 0.5), wh, col);
    }
  }
  // kapı + basamak
  if (!base) { box(g, 0, st.fh * 0.36, D / 2 + 2, 46, st.fh * 0.72, 4, wall.map(v => v * 0.38)); box(g, 0, 4, D / 2 + 14, 70, 8, 24, [0.5, 0.5, 0.5]); }
  else { box(g, 0, base + st.fh * 0.36, D / 2 + 2, 42, st.fh * 0.7, 4, wall.map(v => v * 0.45)); for (let k = 0; k < 4; k++) box(g, 0, base - 10 - k * (base / 4), D / 2 + 30 + k * 18, 50, 6, 18, [0.45, 0.33, 0.22]); }
  // çatı
  const oh = 22;
  if (st.k === 'gable' || st.k === 'shack' && R() < 0.4) {
    const rh = st.steep ? D * 0.62 : D * 0.42;
    prim(g, 'prism', 0, top + rh / 2, 0, D + oh, rh, W + oh, roofC, Math.PI / 2); // mahya yerel X boyunca
    if (st.steep) prim(g, 'prism', 0, top + rh / 2 + 3, 0, D + oh - 6, rh, W + oh + 4, [0.98, 0.99, 1], Math.PI / 2); // kar
    if (st.chim && R() < st.chim) { box(g, W * 0.28, top + rh * 0.7, -D * 0.12, 28, rh * 0.9, 28, [0.45, 0.35, 0.3]); if (key === 'buzul') box(g, W * 0.28, top + rh * 1.16, -D * 0.12, 32, 6, 32, [0.98, 0.99, 1]); }
  } else if (st.k === 'shack') {
    box(g, 0, top + 10, 0, D + oh, 7, W + oh, roofC, Math.PI / 2, 0.16); // tek yöne eğimli teneke çatı
    if (R() < 0.5) box(g, -W * 0.3, top - H * 0.3, D / 2 + 3, W * 0.25, H * 0.3, 3, [0.6, 0.32, 0.2]); // yama
  } else if (st.k === 'hut') {
    const rh = rr(110, 150);
    prim(g, 'pyr', 0, top + rh / 2 - 6, 0, W + 60, rh, D + 60, roofC, 0);
  } else if (st.k === 'jp') {
    const rh = rr(70, 95);
    prim(g, 'pyr', 0, top + rh / 2 - 4, 0, W + 70, rh, D + 70, roofC, 0);
    if (fl > 1) box(g, 0, base + st.fh + 6, 0, W + 46, 10, D + 46, roofC); // ara saçak
    for (const sx of [-1, 1]) box(g, sx * (W / 2 + 1), base + H / 2, D / 2 + 1, 10, H, 6, st.frame);
    if (R() < 0.7) { const lc = [1, 0.4, 0.3]; box(ge, W * 0.35, base + st.fh * 0.8, D / 2 + 26, 12, 16, 12, lc); }
  } else if (st.k === 'flat') {
    box(g, 0, top + 2, 0, W + 8, 4, D + 8, roofC);
    if (st.para) { box(g, 0, top + 12, D / 2, W, 20, 8, wall); box(g, 0, top + 12, -D / 2, W, 20, 8, wall); box(g, W / 2, top + 12, 0, 8, 20, D, wall); box(g, -W / 2, top + 12, 0, 8, 20, D, wall); }
    if (st.dome && R() < st.dome) prim(g, 'sphLo', rr(-W * 0.2, W * 0.2), top, rr(-D * 0.15, D * 0.15), D * 0.32, D * 0.26, D * 0.32, wall.map(v => v * 1.04));
    if (key === 'volkan' && R() < 0.5) box(ge, rr(-W * 0.3, W * 0.3), top + 4, rr(-D * 0.3, D * 0.3), 18, 4, 18, [1, 0.4, 0.08]);
  } else { // block
    box(g, 0, top + 3, 0, W + 6, 6, D + 6, roofC);
    if (st.top === 'tank' && R() < 0.6) { const tx = rr(-W * 0.25, W * 0.25), tz = rr(-D * 0.2, D * 0.2); box(g, tx, top + 46, tz, 30, 50, 30, [0.4, 0.42, 0.45]); for (const [ox, oz] of [[-11, -11], [11, -11], [-11, 11], [11, 11]]) box(g, tx + ox, top + 10, tz + oz, 3, 20, 3, [0.3, 0.3, 0.32]); }
    if (R() < 0.5) box(g, rr(-W * 0.3, W * 0.3), top + 16, rr(-D * 0.3, D * 0.3), 50, 26, 40, [0.55, 0.57, 0.6]); // klima / çatı odası
    if (st.neon) { // ışıklı tabela ve kat şeritleri
      const NC = [[1, 0.2, 0.7], [0.2, 0.9, 1], [1, 0.8, 0.2], [0.6, 0.3, 1]], c = ch(NC);
      box(ge, 0, base + st.fh + 4, D / 2 + 6, W * rr(0.5, 0.8), 22, 4, c);
      for (let f = 2; f <= fl; f++) box(ge, 0, base + f * st.fh - 4, D / 2 + 2, W + 2, 3, 3, c.map(v => v * 0.6));
      box(g, 0, st.fh * 0.95, D / 2 + 30, W * 0.9, 5, 60, [0.15, 0.15, 0.18]); // tente
    }
  }
  // ön bahçe / çit ve sokak lambası (yalnız ön sıra)
  if (!row) {
    if ((key === 'liman' || key === 'buzul' || key === 'sakura' || key === 'merkez') && R() < 0.55) {
      const fz = D / 2 + 60, fc = key === 'buzul' ? [0.45, 0.32, 0.22] : key === 'sakura' ? [0.3, 0.22, 0.16] : [0.85, 0.85, 0.82];
      box(g, -W / 2 + W * 0.2, 18, fz, W * 0.4, 4, 4, fc); box(g, W / 2 - W * 0.2, 18, fz, W * 0.4, 4, 4, fc);
      for (let k = 0; k <= 6; k++) { const lx = -W / 2 + k * W / 6; if (Math.abs(lx) < 40) continue; box(g, lx, 14, fz, 6, 28, 6, fc); }
      if (key === 'buzul') box(g, 0, 2, fz - 25, W, 4, 50, [0.95, 0.97, 1]);
    }
    if (st.lamp && R() < 0.5) {
      const lx = W / 2 + 30, lz = D / 2 + 70;
      box(g, lx, 80, lz, 4, 160, 4, [0.22, 0.22, 0.24]); box(g, lx - 14, 158, lz, 30, 4, 4, [0.22, 0.22, 0.24]);
      box(ge, lx - 26, 152, lz, 10, 5, 10, st.lamp);
    }
  }
}
