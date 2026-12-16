/* =====================================================================
   07u · PLAZA görünümü: MAĞAZALAR (mantık 01g) + dışarısı (şehir)
        Dükkan: cepheye ışıklı tabela, tente, duvar lambası, kolonlar; içeride boyalı duvar, zemin, tavan + lambalar, arka ve yan raflar (8 tür),
        tezgah. Vitrin: karo başına cam + arkasında sergilenen ürün; kırılınca cam ve ürün gider, çerçevede cam dişleri, yerde kırıklar kalır.
        Durağan meshler: shG renkli, shE parlak, shT dokulu, shS tabela · değişen (SHP.ver): shD ürün + kırık, shP cam (saydam).
        Dükkanlar oynanışın parçası: düşük grafikte de çizilir (yalnızca süsleri azalır). Şehir (pl…) düşük grafikte çizilmez.
   ===================================================================== */
const SHV = { map: -1, th: null, low: null, ver: -1, tex: null, sig: null, city: null, mini: 0 };
const SHK = { // tür: [tabela yazısı, tabela rengi, duvar, alt duvar, zemin hücresi, ürün renkleri]
  cafe: ['CAFÉ', '#7a4a2c', [0.93, 0.86, 0.74], [0.46, 0.3, 0.2], 8, [[0.95, 0.9, 0.82], [0.62, 0.36, 0.2], [0.86, 0.5, 0.56], [0.97, 0.82, 0.5]]],
  moda: ['MODA', '#b03a6a', [0.96, 0.9, 0.93], [0.72, 0.3, 0.46], 9, [[0.85, 0.2, 0.36], [0.16, 0.18, 0.24], [0.94, 0.92, 0.88], [0.3, 0.45, 0.75]]],
  tech: ['TECH', '#2464b0', [0.88, 0.92, 0.97], [0.16, 0.24, 0.36], 9, [[0.12, 0.13, 0.16], [0.82, 0.84, 0.88], [0.2, 0.6, 1], [0.3, 0.32, 0.36]]],
  sport: ['SPORT', '#2d8a58', [0.9, 0.95, 0.9], [0.14, 0.4, 0.28], 8, [[0.95, 0.5, 0.14], [0.96, 0.96, 0.96], [0.86, 0.16, 0.16], [0.2, 0.42, 0.85]]],
  books: ['BOOKS', '#5a3a7a', [0.94, 0.9, 0.82], [0.36, 0.24, 0.18], 8, [[0.6, 0.16, 0.16], [0.16, 0.32, 0.5], [0.2, 0.44, 0.28], [0.85, 0.66, 0.24]]],
  toys: ['TOYS', '#e08a1e', [1, 0.94, 0.78], [0.2, 0.55, 0.8], 9, [[0.95, 0.26, 0.26], [0.2, 0.55, 0.95], [0.98, 0.8, 0.2], [0.32, 0.75, 0.4]]],
  market: ['MARKET', '#2f8f3a', [0.95, 0.96, 0.92], [0.34, 0.58, 0.3], 9, [[0.9, 0.24, 0.18], [0.98, 0.66, 0.14], [0.44, 0.74, 0.24], [0.95, 0.88, 0.3]]],
  games: ['GAMES', '#7a1fb0', [0.24, 0.2, 0.34], [0.14, 0.11, 0.22], 9, [[1, 0.25, 0.7], [0.2, 0.9, 1], [1, 0.8, 0.2], [0.5, 0.35, 1]]]
};
/* raf resimleri: her tür kendi ürünleriyle */
function shShelf(kind) {
  const K = SHK[kind], hx = v => 'rgb(' + v.map(q => Math.round(q * 255)).join() + ')', C = K[5].map(hx), dark = kind === 'games' || kind === 'tech';
  return c => {
    c.fillStyle = dark ? '#191c28' : '#6b4a30'; c.fillRect(0, 0, 256, 256); const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(255,240,210,0.28)'); g.addColorStop(1, 'rgba(0,0,0,0.35)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256);
    for (let j = 0; j < 3; j++) {
      const y = 78 + j * 84; c.fillStyle = 'rgba(0,0,0,0.42)'; c.fillRect(6, y - 70, 244, 70); c.fillStyle = 'rgba(255,236,190,0.16)'; c.fillRect(6, y - 70, 244, 12);
      let x = 12; while (x < 236) {
        const col = C[(x * 7 + j * 3 | 0) % C.length]; let w = 20;
        if (kind === 'books') { w = 7 + (x * 13 % 8); const h = 42 + (x * 17 % 20); c.fillStyle = col; c.fillRect(x, y - h, w, h); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(x + 1, y - h + 8, w - 2, 3); c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(x + w - 1, y - h, 1, h); w += 1; }
        else if (kind === 'cafe') { w = 34; if (j === 1) { c.fillStyle = '#f2ead8'; c.fillRect(x + 4, y - 26, 20, 22); c.strokeStyle = '#f2ead8'; c.lineWidth = 4; c.beginPath(); c.arc(x + 25, y - 15, 6, -1.4, 1.4); c.stroke(); c.fillStyle = '#5a3218'; c.fillRect(x + 6, y - 26, 16, 4); } else { c.fillStyle = col; c.beginPath(); c.ellipse(x + 15, y - 14, 14, 12, 0, Math.PI, 0); c.fill(); c.fillStyle = '#d8a860'; c.fillRect(x + 3, y - 14, 24, 13); c.fillStyle = '#e8343c'; c.beginPath(); c.arc(x + 15, y - 28, 4, 0, TAU); c.fill(); } }
        else if (kind === 'moda') { w = 24; c.fillStyle = '#c8ccd2'; c.fillRect(x, y - 66, 24, 2); c.fillStyle = col; c.beginPath(); c.moveTo(x + 5, y - 58); c.lineTo(x + 17, y - 58); c.lineTo(x + 22, y - 48); c.lineTo(x + 18, y - 44); c.lineTo(x + 18, y - 8 - (x % 3) * 6); c.lineTo(x + 4, y - 8 - (x % 3) * 6); c.lineTo(x + 4, y - 44); c.lineTo(x, y - 48); c.fill(); }
        else if (kind === 'tech') { w = 42; c.fillStyle = '#0c0e14'; c.fillRect(x, y - 40, 36, 26); const q = c.createLinearGradient(x, y - 40, x + 36, y - 14); q.addColorStop(0, '#2fa0ff'); q.addColorStop(1, '#7a3cff'); c.fillStyle = q; c.fillRect(x + 2, y - 38, 32, 22); c.fillStyle = '#aab2bc'; c.fillRect(x + 12, y - 14, 12, 12); }
        else if (kind === 'sport') { w = 38; if ((x + j) % 2 | 0) { c.fillStyle = col; c.beginPath(); c.arc(x + 17, y - 18, 16, 0, TAU); c.fill(); c.strokeStyle = 'rgba(0,0,0,0.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 1, y - 18); c.lineTo(x + 33, y - 18); c.moveTo(x + 17, y - 34); c.lineTo(x + 17, y - 2); c.stroke(); } else { c.fillStyle = col; c.beginPath(); c.moveTo(x + 2, y - 4); c.lineTo(x + 2, y - 24); c.lineTo(x + 14, y - 24); c.lineTo(x + 32, y - 12); c.lineTo(x + 32, y - 4); c.fill(); c.fillStyle = '#fff'; c.fillRect(x + 2, y - 5, 30, 4); } }
        else if (kind === 'toys') { w = 36; c.fillStyle = col; if (x % 4 < 2) { c.beginPath(); c.arc(x + 16, y - 34, 11, 0, TAU); c.arc(x + 7, y - 43, 5, 0, TAU); c.arc(x + 25, y - 43, 5, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x + 16, y - 13, 13, 14, 0, 0, TAU); c.fill(); c.fillStyle = '#111'; c.fillRect(x + 11, y - 37, 3, 3); c.fillRect(x + 18, y - 37, 3, 3); } else { c.fillRect(x + 2, y - 26, 26, 26); c.fillStyle = 'rgba(255,255,255,0.75)'; c.font = 'bold 18px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ABC'[x % 3], x + 15, y - 12); } }
        else if (kind === 'market') { w = 22; c.fillStyle = col; if (j < 2) { c.fillRect(x + 2, y - 34, 16, 34); c.fillStyle = 'rgba(255,255,255,0.75)'; c.fillRect(x + 2, y - 24, 16, 9); } else { for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x + 6 + (i % 2) * 8, y - 8 - (i >> 1) * 10, 7, 0, TAU); c.fill(); } } }
        else { w = 34; const q = c.createLinearGradient(0, y - 46, 0, y); q.addColorStop(0, col); q.addColorStop(1, '#0a0814'); c.fillStyle = q; c.fillRect(x, y - 46, 28, 46); c.strokeStyle = col; c.lineWidth = 2; c.strokeRect(x + 1, y - 45, 26, 44); c.fillStyle = '#fff'; c.fillRect(x + 8, y - 30, 12, 3); c.fillRect(x + 13, y - 35, 3, 12); }
        x += w;
      }
      c.fillStyle = dark ? '#3a4054' : '#8a6240'; c.fillRect(0, y, 256, 8); c.fillStyle = 'rgba(255,255,255,0.2)'; c.fillRect(0, y, 256, 2);
    }
  };
}
function shTextures() {
  const cells = SHOP_N.map(shShelf).concat([
    c => { for (let i = 0; i < 4; i++) for (let k = 0; k < 2; k++) { const s = 0.86 + ((i * 5 + k * 3) % 4) * 0.06; c.fillStyle = 'rgb(' + [176 * s, 122 * s, 74 * s].map(Math.round).join() + ')'; c.fillRect((i % 2 ? -64 : 0) + k * 128, i * 64, 127, 63); c.fillRect((i % 2 ? -64 : 0) + 256, i * 64, 127, 63); } DP.nz(c, 260, 0.08); },
    c => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const g = c.createLinearGradient(i * 128, j * 128, i * 128 + 128, j * 128 + 128), a = (i + j) & 1; g.addColorStop(0, a ? '#dfe4e8' : '#f6f8f9'); g.addColorStop(1, a ? '#c9d0d6' : '#e6eaed'); c.fillStyle = g; c.fillRect(i * 128, j * 128, 126, 126); } c.strokeStyle = '#aeb6bd'; c.lineWidth = 2; c.strokeRect(0, 0, 128, 128); c.strokeRect(128, 128, 128, 128); },
    c => { // vitrin camı: hafif mavi, çapraz yansımalar
      c.fillStyle = 'rgba(170,215,235,0.26)'; c.fillRect(0, 0, 256, 256); c.fillStyle = 'rgba(255,255,255,0.30)'; c.beginPath(); c.moveTo(20, 256); c.lineTo(120, 0); c.lineTo(168, 0); c.lineTo(68, 256); c.fill(); c.fillStyle = 'rgba(255,255,255,0.20)'; c.beginPath(); c.moveTo(150, 256); c.lineTo(230, 0); c.lineTo(246, 0); c.lineTo(166, 256); c.fill(); c.strokeStyle = 'rgba(235,250,255,0.75)'; c.lineWidth = 5; c.strokeRect(2, 2, 252, 252); },
    DP.poster('#b03a6a', '#ffffff', DA.star, '-50%'), DP.poster('#1f6fb2', '#ffe07a', DA.sun, 'NEW'), DP.poster('#20242c', '#f5c451', DA.rocket, 'HOT'),
    c => { DP.F(c, '#20242b'); c.fillStyle = '#3a414c'; for (let i = 0; i < 4; i++) c.fillRect(0, i * 64, 256, 4); DP.nz(c, 160, 0.1); }, DP.sign('#ffffff', '#1f7a4d', 'OPEN', 66)
  ]);
  SHV.tex = mkTex(canvasOf(1024, 1024, c => cells.forEach((f, i) => { c.save(); c.translate((i % 4) * 256, Math.floor(i / 4) * 256); c.beginPath(); c.rect(1, 1, 254, 254); c.clip(); f(c); c.restore(); })));
  // tabelalar: 2 sütun × 8 satır (512 × 128), ilk 8 dükkan, sonra çatı yazıları
  SHV.sig = mkTex(canvasOf(1024, 1024, c => {
    SHOP_N.map(k => [SHK[k][0], SHK[k][1], '#ffffff']).concat([['PLAZA', '#14202c', '#ffd24a'], ['NOVA', '#14202c', '#33e6ff'], ['HOTEL', '#2a1020', '#ff5da2'], ['CINEMA', '#1c1230', '#b78bff'], ['BANK', '#10281c', '#7cf2a8'], ['CITY FM', '#2a1c0c', '#ffb04a'], ['RADIO', '#101c30', '#7fc2ff'], ['AIR', '#2a1010', '#ff7a6a']]).forEach(([s, bg, fg], i) => {
      const x = (i % 2) * 512, y = (i >> 1) * 128; c.save(); c.beginPath(); c.rect(x, y, 512, 128); c.clip(); const g = c.createLinearGradient(0, y, 0, y + 128); g.addColorStop(0, bg); g.addColorStop(1, '#0c1016'); c.fillStyle = bg; c.fillRect(x, y, 512, 128); c.globalAlpha = 0.35; c.fillStyle = g; c.fillRect(x, y, 512, 128); c.globalAlpha = 1;
      c.strokeStyle = fg; c.lineWidth = 5; c.strokeRect(x + 8, y + 8, 496, 112); c.font = 'bold 84px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = fg; c.shadowBlur = 18; c.fillStyle = fg; c.fillText(s, x + 256, y + 70, 450); c.restore();
    });
  }));
}
const shSUV = i => { const u = (i % 2) / 2 + 0.002, v = (i >> 1) / 8 + 0.002; return [u, v + 0.121, u + 0.496, v + 0.121, u + 0.496, v, u, v]; };
function shSign(i, d, y0, y1, z0, z1) { gquad(SHV.s, dtP(d, y0, z0), dtP(d, y0, z1), dtP(d, y1, z1), dtP(d, y1, z0), [DT.nx, 0, DT.nz], [1, 1, 1], null, shSUV(i)); }
/* yerel eksen: n dışa bakan normal, z bakana göre sağa */
function shFrame(x, z, nx, nz) { DT.ox = x; DT.oz = z; DT.nx = nx; DT.nz = nz; DT.tx = nz; DT.tz = -nx; }
/* cephenin köşesi (d = 0 dış yüz, z = 0 bakana göre sol) */
function shFace(s) { const L = s.W * TILE, X = s.nx ? (s.x0 + (s.nx > 0 ? 1 : 0)) * TILE : (s.ny > 0 ? s.x0 * TILE : s.x0 * TILE + L), Z = s.ny ? (s.y0 + (s.ny > 0 ? 1 : 0)) * TILE : (s.nx > 0 ? s.y0 * TILE + L : s.y0 * TILE); shFrame(X, Z, s.nx, s.ny); return [X, Z]; }
/* karo i (grid sırası) → cephede bakana göre sıra */
const shPos = (s, i) => (s.nx > 0 || s.ny < 0) ? s.W - 1 - i : i;

function shBuild() {
  SHV.map = CUR_MAP; SHV.th = THEME; SHV.ver = -1; const low = SHV.low = SETTINGS.gfx === 'low';
  for (const k of ['shG', 'shE', 'shT', 'shS', 'shD', 'shP']) mkMesh(k, GB()); if (!SHP || !GLX.ok) return;
  if (!SHV.tex) shTextures();
  const keep = [DT.g, DT.e, DT.t, DT.l, DT.f, DT.al, DT.R, DT.H]; DT.g = GB(); DT.e = GB(); DT.t = GB(); DT.l = DT.t; DT.f = DT.t; DT.al = []; SHV.s = GB(); DT.H = WALL_H; const R = DT.R = mulberry(strHash(mapDef().id + ':vitrin')), H = WALL_H, CH = 128;
  const wq = (y0, y1, z0, z1, d, col, g) => gquad(g || DT.g, dtP(d, y0, z0), dtP(d, y0, z1), dtP(d, y1, z1), dtP(d, y1, z0), [DT.nx, 0, DT.nz], col.map(v => v * 0.82), col);
  for (const s of SHP.list) {
    const kind = SHOP_N[s.kind], K = SHK[kind], L = s.W * TILE, T = (s.D + 1) * TILE, fr = kind === 'games' || kind === 'tech' ? [0.14, 0.16, 0.2] : kind === 'cafe' || kind === 'books' ? [0.34, 0.22, 0.15] : [0.9, 0.92, 0.94], hx = hexRGB(K[1]).slice(0, 3);
    const F = shFace(s), back = () => shFrame(F[0] - s.nx * T, F[1] - s.ny * T, s.nx, s.ny), left = () => { shFace(s); const tx = DT.tx, tz = DT.tz; shFrame(F[0], F[1], tx, tz); }, right = () => { shFace(s); const tx = DT.tx, tz = DT.tz; shFrame(F[0] + tx * L - s.nx * T, F[1] + tz * L - s.ny * T, -tx, -tz); };
    // ---- cephe: lento + tabela, çerçeve direkleri, eşik, tente, lambalar ----
    dbx(-16, 4, GL_H, H + 2.5, 0, L, fr); dbx(0, 6, H - 8, H + 3, -2, L + 2, [0.9, 0.92, 0.94]); dbx(4, 7, GL_H + 8, GL_H + 46, 22, L - 22, [0.1, 0.12, 0.15]); shSign(s.kind, 7.4, GL_H + 10, GL_H + 44, 25, L - 25);
    for (let i = 0; i <= s.W; i++) { const z = clamp(i * TILE, 3, L - 3); dbx(-GL_D - 4, -2, 0, GL_H, z - 3, z + 3, fr); } dbx(-GL_D - 5, -1, GL_H - 4, GL_H, 0, L, fr);
    for (const z of [26, L - 26]) { dbx(4, 14, GL_H + 50, GL_H + 53, z - 2, z + 2, [0.2, 0.22, 0.25]); dbx(8, 15, GL_H + 46, GL_H + 50, z - 6, z + 6, [1, 0.93, 0.74], true); }
    if (!low && s.id % 2 === 0) dslope(4, GL_H + 8, 13, GL_H - 6, 4, L - 4, 16, hx.map(v => v * 1.05), [0.95, 0.94, 0.9]);
    // ---- iç: zemin, tavan, çatı ----
    for (let i = 0; i < s.W; i++) for (let d = 0; d <= s.D; d++) { const z = i * TILE, a = -d * TILE, b = a - TILE; gquad(DT.t, dtP(a, 0.75, z), dtP(a, 0.75, z + TILE), dtP(b, 0.75, z + TILE), dtP(b, 0.75, z), [0, 1, 0], [1, 1, 1], null, dtUV(K[4])); }
    gquad(DT.g, dtP(-GL_D, CH, 0), dtP(-GL_D, CH, L), dtP(-T, CH, L), dtP(-T, CH, 0), [0, -1, 0], [0.95, 0.95, 0.94]); if (s.up) gquad(DT.g, dtP(0, H, 0), dtP(0, H, L), dtP(-T, H, L), dtP(-T, H, 0), [0, 1, 0], [0.5, 0.54, 0.6]);
    for (let d = 1; d <= s.D; d += 2) for (const q of [0.27, 0.73]) { const z = L * q, a = -(d + 0.35) * TILE; gquad(DT.e, dtP(a, CH - 1, z - 34), dtP(a, CH - 1, z + 34), dtP(a - 26, CH - 1, z + 34), dtP(a - 26, CH - 1, z - 34), [0, -1, 0], kind === 'games' ? [0.75, 0.6, 1] : [1, 0.97, 0.88]); }
    // ---- duvarlar + raflar ----
    back(); wq(0, 40, 0, L, 0.8, K[3]); wq(40, CH, 0, L, 0.8, K[2]); dbx(0, 3, 38, 42, 0, L, fr);
    dbx(0, 12, 4, 10, 14, L - 14, fr); dbx(0, 12, 100, 105, 14, L - 14, fr); for (let i = 0; i <= 3; i++) { const z = 14 + (L - 34) * i / 3; dbx(0, 12, 4, 105, z, z + 6, fr); if (i < 3) dtx(s.kind, 9, 10, 100, z + 6, z + (L - 34) / 3); }
    shSign(s.kind, 1.6, 108, 125, L / 2 - 52, L / 2 + 52);
    for (const side of [left, right]) { side(); wq(0, 40, 0, T, 0.8, K[3]); wq(40, CH, 0, T, 0.8, K[2]); dbx(0, 3, 38, 42, side === left ? GL_D : 0, side === left ? T : T - GL_D, fr); const a = side === left ? 108 : 34, b = side === left ? T - 34 : T - 108, n = Math.max(1, Math.floor((b - a) / 84)), w = (b - a) / n;
      for (let i = 0; i < n; i++) { if (!low || i === 0) { dbx(0, 10, 4, 92, a + i * w, a + i * w + 4, fr); dtx(s.kind, 7.5, 8, 88, a + i * w + 4, a + (i + 1) * w); } } dbx(0, 10, 88, 93, a, b + 4, fr); dbx(0, 10, 3, 8, a, b + 4, fr); dbx(0, 10, 4, 92, b, b + 4, fr);
      if (!low) { const z = side === left ? 62 : T - 62; dbx(0, 2, 52, 106, z - 21, z + 21, fr); dtx(11 + (s.id + (side === left ? 0 : 1)) % 3, 2.4, 54, 104, z - 19, z + 19); } }
    // ---- tezgah (çarpışması olan alçak siper karosu) ----
    shFrame((s.cx + 0.5) * TILE, (s.cy + 0.5) * TILE, s.nx, s.ny); dbx(-40.4, 40.4, 0, 47, -40.4, 40.4, K[3]); dbx(-41.5, 42.5, 47, 51, -41.5, 41.5, fr.map(v => v * 0.9 + 0.08)); dbx(40.4, 41.2, 8, 40, -32, 32, hx); dbx(4, 22, 51, 62, 8, 30, [0.16, 0.18, 0.22]); dbx(22, 22.6, 53, 61, 10, 28, [0.3, 0.85, 1], true); dbx(-20, -4, 51, 58, -30, -10, K[5][1]);
    // ---- pendant lambalar ----
    if (!low) { shFace(s); for (const q of [0.5]) for (let d = 1; d <= s.D; d += 2) { const a = -(d + 0.9) * TILE, z = L * q; dbx(a - 0.8, a + 0.8, 106, CH, z - 0.8, z + 0.8, [0.2, 0.2, 0.22]); dbx(a - 7, a + 7, 99, 106, z - 7, z + 7, hx); dbx(a - 5, a + 5, 97, 99, z - 5, z + 5, [1, 0.92, 0.7], true); } }
  }
  mkMesh('shG', DT.g); mkMesh('shE', DT.e); mkMesh('shT', DT.t); mkMesh('shS', SHV.s); SHV.s = null;
  [DT.g, DT.e, DT.t, DT.l, DT.f, DT.al, DT.R, DT.H] = keep;
}
/* camın arkasındaki ürün (yerel: vitrin karosu ortası z = 0, d = -46) */
function shItem(kind, v, C) {
  const c = C[v % C.length], e = C[(v + 1) % C.length], wd = [0.5, 0.36, 0.24], wh = [0.92, 0.93, 0.94], ped = (h, w, col) => { dbx(-46 - w, -46 + w, 0, h, -w, w, col); dbx(-47 - w, -45 + w, h, h + 2, -w - 1, w + 1, wh); };
  const bx = (d, y0, y1, z, w, dd, col, em) => dbx(-46 + d - dd, -46 + d + dd, y0, y1, z - w, z + w, col, em);
  if (kind === 'moda') { bx(0, 0, 2, 0, 12, 12, wh); bx(0, 2, 34, -5, 3.6, 4, e); bx(0, 2, 34, 5, 3.6, 4, e); bx(0, 34, 66, 0, 11, 6, c); bx(0, 38, 64, -14, 3, 4, c); bx(0, 38, 64, 14, 3, 4, c); bx(0, 66, 70, 0, 3, 3, wh); bx(0, 70, 84, 0, 6, 6, wh); if (v % 2) bx(0, 82, 86, 0, 10, 10, e); }
  else if (kind === 'tech') { ped(34, 20, [0.16, 0.18, 0.22]); bx(-4, 37, 62, 0, 19, 1.2, [0.08, 0.09, 0.12]); bx(-2.6, 39, 60, 0, 17, 0.4, v % 2 ? [0.25, 0.6, 1] : [0.5, 0.3, 1], true); bx(6, 36, 38, 0, 18, 8, [0.6, 0.63, 0.68]); }
  else if (kind === 'cafe') { ped(36, 18, wd); for (const [y, w] of [[38, 15], [46, 11], [54, 7]]) bx(0, y, y + 8, 0, w, w, y === 46 ? c : [0.97, 0.93, 0.88]); bx(0, 62, 66, 0, 2, 2, [0.9, 0.15, 0.2]); }
  else if (kind === 'sport') { ped(26, 18, [0.18, 0.2, 0.22]); for (let i = 0; i < 3; i++) { const r = 11 - i * 3.6; bx(0, 28 + 11 - r, 28 + 11 + r, 0, Math.sqrt(121 - (11 - r) * (11 - r)) * 0.5 + r * 0.4, 8 + i, c); } bx(0, 56, 80, -16, 1.6, 1.6, wd); bx(0, 78, 100, -16, 9, 1.2, e); }
  else if (kind === 'books') { ped(28, 20, wd); for (let i = 0; i < 6; i++) bx((i % 2) * 2, 30 + i * 5, 34.6 + i * 5, (i % 3 - 1) * 2, 14, 10, C[(v + i) % C.length]); bx(0, 60, 84, 0, 9, 2, c); bx(2.2, 64, 80, 0, 6, 0.4, [0.96, 0.9, 0.75]); }
  else if (kind === 'toys') { ped(18, 20, e); bx(0, 20, 44, 0, 12, 9, c); bx(0, 44, 62, 0, 10, 9, c); bx(0, 60, 67, -8, 3.6, 3, c); bx(0, 60, 67, 8, 3.6, 3, c); bx(9.2, 50, 54, 0, 4, 1.2, wh); bx(9.4, 54, 57, -4, 1.3, 1, [0.06, 0.06, 0.08]); bx(9.4, 54, 57, 4, 1.3, 1, [0.06, 0.06, 0.08]); bx(0, 22, 38, -14, 3, 5, c); bx(0, 22, 38, 14, 3, 5, c); }
  else if (kind === 'market') { for (let j = 0; j < 2; j++) { const y = j * 30; bx(-6 * j, y, y + 22, 0, 30, 18, wd); for (let i = 0; i < 10; i++) bx(-12 + (i >> 2) * 10 - 6 * j, y + 20, y + 28 + (i % 3), -24 + (i % 5) * 12, 5, 4.5, C[(v + j) % C.length].map(q => q * (0.85 + (i % 4) * 0.06))); } }
  else { bx(-8, 0, 78, 0, 17, 14, [0.16, 0.13, 0.26]); bx(6.4, 44, 70, 0, 14, 0.5, c, true); bx(6, 34, 38, 0, 15, 8, e); bx(6.4, 72, 78, 0, 16, 0.6, e, true); bx(13, 38, 45, -6, 1, 1, [0.9, 0.2, 0.25]); }
}
/* camlar, ürünler, kırıklar: cam durumu değişince yeniden */
function shDyn() {
  SHV.ver = SHP.ver; const keep = [DT.g, DT.e, DT.t, DT.l, DT.f, DT.al], D = GB(), P = GB(); DT.g = D; DT.e = D; DT.t = P; DT.l = P; DT.f = P; DT.al = []; const Sh = [0.72, 0.88, 0.94];
  SHP.panes.forEach((p, i) => {
    const s = SHP.list[p.s], kind = SHOP_N[s.kind]; shFace(s); const z0 = shPos(s, p.i) * TILE, R = mulberry(i * 7919 + 3);
    if (grid[p.k] === T_GLASS) {
      gquad(P, dtP(-GL_D, 0, z0 + 3), dtP(-GL_D, 0, z0 + TILE - 3), dtP(-GL_D, GL_H - 4, z0 + TILE - 3), dtP(-GL_D, GL_H - 4, z0 + 3), [DT.nx, 0, DT.nz], [1, 1, 1], null, dtUV(10)); if (p.i === 1) dtx(15, -GL_D + 0.5, 46, 64, z0 + 28, z0 + 60);
      const ox = DT.ox, oz = DT.oz; DT.ox += DT.tx * (z0 + TILE / 2); DT.oz += DT.tz * (z0 + TILE / 2); shItem(kind, i + s.id, SHK[kind][5]); DT.ox = ox; DT.oz = oz;
    } else {
      const tri = (a, b, c, n) => { gv(D, ...a, ...n, Sh, 0, 0); gv(D, ...b, ...n, Sh, 0, 0); gv(D, ...c, ...n, Sh, 0, 0); }, N = [DT.nx, 0, DT.nz];
      for (let k = 0; k < 9; k++) { const z = z0 + 5 + k * 8, h = 4 + R() * 13; tri(dtP(-GL_D, 0, z), dtP(-GL_D, 0, z + 8), dtP(-GL_D, h, z + 2 + R() * 4), N); const g = 6 + R() * 16; tri(dtP(-GL_D, GL_H - 4, z), dtP(-GL_D, GL_H - 4 - g, z + 2 + R() * 4), dtP(-GL_D, GL_H - 4, z + 8), N); }
      for (const [z, q] of [[z0 + 3, 1], [z0 + TILE - 3, -1]]) for (let k = 0; k < 8; k++) { const y = 8 + k * 12; tri(dtP(-GL_D, y, z), dtP(-GL_D, y + 5, z + q * (3 + R() * 9)), dtP(-GL_D, y + 12, z), N); }
      for (let k = 0; k < 26; k++) { const d = -GL_D - 30 + R() * 78, z = z0 + R() * TILE, a = R() * TAU, r = 2 + R() * 5, f = q => dtP(d + Math.cos(a + q) * r, 1.1, z + Math.sin(a + q) * r); tri(f(0), f(2), f(4.1), [0, 1, 0]); }
    }
  });
  mkMesh('shD', D); mkMesh('shP', P); [DT.g, DT.e, DT.t, DT.l, DT.f, DT.al] = keep;
}
/* cam kırıldı: kıvılcım gibi saçılan parçalar + ses (istemci biti hemen işler) */
function glassFx(ev) {
  if (!S || !SHP) return; const p = SHP.panes[ev.i]; if (!p) return;
  if (G.mode === 'client' && !glBroken(ev.i)) { if (!S.gl) S.gl = new Array(glW()).fill(0); S.gl[(ev.i / 30) | 0] |= 1 << (ev.i % 30); glApply(); }
  const n = IS_TOUCH ? 22 : 44; for (let k = 0; k < n; k++) { const s = rand(-36, 36); addFx({ type: 'part', x: p.x - p.ny * s * (p.ny ? 1 : 0) + (p.ny ? 0 : 0) + (p.nx ? 0 : 0), y: p.y + (p.nx ? s : 0), h: rand(8, 104), vx: p.nx * rand(-90, 190) + rand(-50, 50), vy: p.ny * rand(-90, 190) + rand(-50, 50), vh: rand(-20, 120), g: 560, c: [0.82, 0.94, 1, 1], s: rand(1.6, 4.4), t: 0.9, dur: 0.9, add: k % 3 === 0 }); }
  AU.play('glass', p.x, p.y, 1);
}
function shDraw(t) {
  if (!SHP || PKMAP) return; const low = SETTINGS.gfx === 'low'; if (SHV.map !== CUR_MAP || SHV.th !== THEME || SHV.low !== low || !GLX.meshes.shG) shBuild(); if (SHV.ver !== SHP.ver) shDyn();
  const I = RM_I3, W1 = COL.white, nt = TOD.night; QR('shG', 0, 0, 0, I, 1, 1, 1, W1, nt ? { te: 0.34 } : null); QR('shT', 0, 0, 0, I, 1, 1, 1, W1, { tex: SHV.tex, te: nt ? 0.42 : 0.12 }); QR('shD', 0, 0, 0, I, 1, 1, 1, W1, { te: nt ? 0.4 : 0.1 });
  QR('shE', 0, 0, 0, I, 1, 1, 1, W1, { lit: 0 }); QR('shS', 0, 0, 0, I, 1, 1, 1, W1, { lit: 0, tex: SHV.sig }); QR('shP', 0, 0, 0, I, 1, 1, 1, [1, 1, 1, 0.98], { tex: SHV.tex, lit: 0 }).dist = 9e14;
  if (!low) plDraw(t);
}
/* ---------- DIŞARISI: PLAZA'nın çevresindeki şehir (görünen yer: alt katın koordinatları) ---------- */
function plCity() {
  SHV.city = CUR_MAP; const R = mulberry(strHash('plaza:sehir')), rr = (a, b) => a + R() * (b - a), g = GB(), e = GB(), s = SHV.s = GB(), B = [GB(), GB(), GB()], X0 = FLR.off, X1 = WW, Z1 = WH, cx = (X0 + X1) / 2, cz = Z1 / 2;
  if (!SHV.win) SHV.win = [['#31506c', '#86b4d4', 8, 8, 0.12], ['#8d8478', '#33404e', 6, 8, 0.4], ['#b8bec6', '#2c3c50', 5, 10, 0.3]].map(([w, gl, nx, ny, gap], q) => mkTex(canvasOf(256, 256, c => {
    c.fillStyle = w; c.fillRect(0, 0, 256, 256); const W = 256 / nx, H = 256 / ny, r = mulberry(q + 5); for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const lit = r() < 0.3, a = c.createLinearGradient(0, y * H, 0, y * H + H); a.addColorStop(0, lit ? '#ffe9ae' : gl); a.addColorStop(1, lit ? '#ffc766' : q ? '#18222e' : '#3f6f94'); c.fillStyle = a; c.fillRect(x * W + W * gap / 2, y * H + H * 0.14, W * (1 - gap), H * 0.72); c.fillStyle = 'rgba(255,255,255,0.14)'; c.fillRect(x * W + W * gap / 2, y * H + H * 0.14, W * (1 - gap) * 0.4, H * 0.72); } }), true));
  const K = 1 / 300, tw = (gg, x, z, w, d, y0, y1, c) => { const o = rr(0, 1), P = (a, b) => [x + a * w / 2, z + b * d / 2], f = (a, b, n, L) => { const u = Math.round(L * K * 8) / 8 || 0.5; gquad(gg, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], n, c, c, [o, -y0 * K, o + u, -y0 * K, o + u, -y1 * K, o, -y1 * K]); }; f(P(-1, 1), P(1, 1), [0, 0, 1], w); f(P(1, -1), P(-1, -1), [0, 0, -1], w); f(P(1, 1), P(1, -1), [1, 0, 0], d); f(P(-1, -1), P(-1, 1), [-1, 0, 0], d); gquad(g, [x - w / 2, y1, z - d / 2], [x + w / 2, y1, z - d / 2], [x + w / 2, y1, z + d / 2], [x - w / 2, y1, z + d / 2], [0, 1, 0], [0.4, 0.43, 0.47]); };
  const box = (x, y, z, w, h, d, c, em) => gAppend(em ? e : g, 'box', x, y, z, 0, w, h, d, c);
  const tower = (x, z, h, w, big) => {
    const q = Math.floor(R() * 3), gg = B[q], t = rr(0.82, 1.08), c = [t, t, t * rr(0.98, 1.05)]; let y = 0, ww = w, dd = w * rr(0.75, 1.15); const n = big ? 1 + Math.floor(R() * 3) : 1;
    for (let k = 0; k < n; k++) { const y1 = k === n - 1 ? h : y + (h - y) * rr(0.45, 0.65); tw(gg, x, z, ww, dd, y, y1, c); box(x, y1 + 5, z, ww + 12, 12, dd + 12, [0.82, 0.85, 0.88]); y = y1; ww *= 0.74; dd *= 0.74; }
    const k = R(); if (k < 0.35) { box(x, y + 130, z, 7, 250, 7, [0.6, 0.62, 0.66]); box(x, y + 262, z, 16, 16, 16, [1, 0.2, 0.2], true); } else if (k < 0.65) { box(x - ww * 0.2, y + 34, z, ww * 0.35, 56, dd * 0.35, [0.58, 0.6, 0.63]); box(x + ww * 0.22, y + 22, z + dd * 0.1, ww * 0.22, 34, dd * 0.3, [0.7, 0.72, 0.74]); } else if (k < 0.8) gAppend(g, 'cylLo', x, y + 10, z, 0, ww * 0.7, 10, ww * 0.7, [0.3, 0.33, 0.36]);
    if (big && R() < 0.5) { const a = Math.atan2(cz - z, cx - x), nx = Math.abs(Math.cos(a)) > Math.abs(Math.sin(a)) ? Math.sign(Math.cos(a)) : 0, nz = nx ? 0 : Math.sign(Math.sin(a)), L = Math.min(ww * 1.4, 420), hh = L / 4; shFrame(x + nx * ww * 0.5 - (nz * L) / 2 * 1 + 0, z + nz * dd * 0.5 + nx * L / 2, nx, nz); shSign(8 + Math.floor(R() * 8), 6, y + 24, y + 24 + hh, 0, L); box(x + nx * ww * 0.46, y + 14, z + nz * dd * 0.46, nx ? 8 : L, 26, nz ? 8 : L, [0.25, 0.27, 0.3]); }
  };
  const ring = (off, step, hm, hM, wm, wM, big) => { for (let k = 0; k < 4; k++) { const L = (k < 2 ? X1 - X0 : Z1) + off * 1.7; for (let a = -off * 0.85; a < L - off * 0.85; a += step * rr(0.85, 1.25)) { const o = off + rr(0, step * 0.6), h = rr(hm, hM), w = rr(wm, wM); if (k === 0) tower(X0 + a, -o, h, w, big); else if (k === 1) tower(X0 + a, Z1 + o, h, w, big); else if (k === 2) tower(X0 - o, a, h, w, big); else tower(X1 + o, a, h, w, big); } } };
  ring(520, 560, 420, 820, 260, 380, false); ring(1250, 760, 800, 1650, 320, 480, true); ring(2500, 980, 1500, 3300, 420, 640, true);
  // çevre yolu: asfalt, kaldırım, şerit, ağaç, lamba, araba
  const P0 = [X0 - 250, -250], P1 = [X1 + 250, Z1 + 250], strip = (x0, z0, x1, z1, y, c) => gquad(g, [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], [0, 1, 0], c), as = [0.2, 0.21, 0.23], kb = [0.66, 0.67, 0.68];
  strip(P0[0], P0[1], P1[0], -80, 0, as); strip(P0[0], Z1 + 80, P1[0], P1[1], 0, as); strip(P0[0], -80, X0 - 80, Z1 + 80, 0, as); strip(X1 + 80, -80, P1[0], Z1 + 80, 0, as);
  strip(X0 - 80, -80, X1 + 80, 0, 4, kb); strip(X0 - 80, Z1, X1 + 80, Z1 + 80, 4, kb); strip(X0 - 80, 0, X0, Z1, 4, kb); strip(X1, 0, X1 + 80, Z1, 4, kb);
  const car = (x, z, a) => { const c = [[0.8, 0.16, 0.14], [0.14, 0.34, 0.7], [0.92, 0.92, 0.94], [0.16, 0.17, 0.2], [0.95, 0.74, 0.12]][Math.floor(R() * 5)]; gAppend(g, 'box', x, 22, z, a, 150, 26, 62, c); gAppend(g, 'box', x - Math.cos(a) * 8, 44, z - Math.sin(a) * 8, a, 82, 22, 54, [0.12, 0.16, 0.2]); for (const q of [-46, 46]) gAppend(g, 'box', x + Math.cos(a) * q, 10, z + Math.sin(a) * q, a, 24, 20, 66, [0.06, 0.06, 0.07]); gAppend(e, 'box', x + Math.cos(a) * 75.5, 24, z + Math.sin(a) * 75.5, a, 1, 7, 52, [1, 0.95, 0.75]); gAppend(e, 'box', x - Math.cos(a) * 75.5, 26, z - Math.sin(a) * 75.5, a, 1, 6, 54, [1, 0.12, 0.1]); };
  for (let x = P0[0]; x < P1[0]; x += 120) for (const z of [-165, Z1 + 165]) strip(x, z - 3, x + 60, z + 3, 0.6, [0.95, 0.9, 0.6]); for (let z = P0[1]; z < P1[1]; z += 120) for (const x of [X0 - 165, X1 + 165]) strip(x - 3, z, x + 3, z + 60, 0.6, [0.95, 0.9, 0.6]);
  for (let x = X0; x < X1; x += rr(420, 800)) { car(x, -205, 0); car(x + 220, Z1 + 125, Math.PI); } for (let z = 0; z < Z1; z += rr(460, 820)) { car(X0 - 205, z, Math.PI / 2); car(X1 + 125, z + 200, -Math.PI / 2); }
  const pole = (x, z) => { box(x, 130, z, 7, 260, 7, [0.22, 0.24, 0.27]); box(x, 262, z, 46, 7, 12, [0.22, 0.24, 0.27]); box(x, 257, z, 40, 3, 9, [1, 0.94, 0.75], true); }, tree = (x, z) => { box(x, 60, z, 12, 120, 12, [0.36, 0.26, 0.18]); for (let k = 0; k < 3; k++) gAppend(g, 'sphLo', x + rr(-24, 24), 150 + k * 34, z + rr(-24, 24), 0, rr(90, 120), rr(70, 90), rr(90, 120), [0.2, 0.46 + R() * 0.14, 0.22]); };
  for (let x = X0; x < X1; x += 380) for (const z of [-44, Z1 + 44]) { pole(x, z); tree(x + 190, z); } for (let z = 120; z < Z1; z += 380) for (const x of [X0 - 44, X1 + 44]) { pole(x, z); tree(x, z + 190); }
  // çatı yazısı: PLAZA (kuzey ve güney duvarının üstünde)
  for (const n of [1, -1]) { const z = n > 0 ? 30 : Z1 - 30, L = 900, y = FLR.fl * 2 + 30; shFrame(cx - n * L / 2, z, 0, n); shSign(8, 0, y, y + 210, 0, L); for (let i = 0; i < 6; i++) box(cx - L / 2 + 60 + i * (L - 120) / 5, y - 20 + 80, z - n * 12, 10, 240, 10, [0.3, 0.32, 0.35]); box(cx, y + 105, z - n * 6, L + 16, 226, 6, [0.12, 0.14, 0.17]); }
  mkMesh('plC', g); mkMesh('plE', e); mkMesh('plS', s); B.forEach((b, i) => mkMesh('plW' + i, b)); SHV.s = null;
  // zeplin + sıcak hava balonu (hareketli)
  const bl = GB(); gAppend(bl, 'sphMd', 0, 0, 0, 0, 620, 170, 170, [0.9, 0.92, 0.95]); gAppend(bl, 'box', 0, -96, 0, 0, 130, 34, 46, [0.22, 0.26, 0.32]); for (const a of [0, 1.571]) gAppend(bl, 'box', -280, 0, 0, 0, 90, a ? 10 : 190, a ? 190 : 10, [0.85, 0.2, 0.22]); gAppend(bl, 'box', 10, 0, 0, 0, 300, 30, 172, [0.16, 0.5, 0.8]); mkMesh('plZ', bl);
  const ba = GB(); for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, b = (k + 1) / 12 * TAU, c = k & 1 ? [0.95, 0.35, 0.25] : [0.98, 0.88, 0.5]; let p = null; for (let j = 0; j <= 8; j++) { const th = j / 8 * Math.PI, r = Math.sin(th) * (th > 1.57 ? 1 - (th - 1.57) * 0.36 : 1) * 110, y = Math.cos(th) * 130, q = [[Math.cos(a) * r, y, Math.sin(a) * r], [Math.cos(b) * r, y, Math.sin(b) * r]]; if (p) gquad(ba, q[0], q[1], p[1], p[0], v3n([Math.cos((a + b) / 2) * Math.sin(th), Math.cos(th), Math.sin((a + b) / 2) * Math.sin(th)]), c); p = q; } } gAppend(ba, 'box', 0, -190, 0, 0, 46, 34, 46, [0.5, 0.34, 0.2]); for (const [x, z] of [[-20, -20], [20, -20], [-20, 20], [20, 20]]) gAppend(ba, 'box', x, -152, z, 0, 1.6, 60, 1.6, [0.3, 0.25, 0.2]); mkMesh('plB', ba);
}
function plDraw(t) {
  if (SHV.city !== CUR_MAP || !GLX.meshes.plC) plCity(); const I = RM_I3, W1 = COL.white, nt = TOD.night, te = nt ? 0.95 : 0;
  for (let i = 0; i < 3; i++) QR('plW' + i, 0, 0, 0, I, 1, 1, 1, W1, { tex: SHV.win[i], te: te }); QR('plC', 0, 0, 0, I, 1, 1, 1, W1); QR('plE', 0, 0, 0, I, 1, 1, 1, nt ? W1 : [0.8, 0.8, 0.8, 1], { lit: 0 }); QR('plS', 0, 0, 0, I, 1, 1, 1, W1, { lit: 0, tex: SHV.sig });
  const cx = (FLR.off + WW) / 2, cz = WH / 2, a = t * 0.02, o = { vmOff: 1 }, R1 = rotMat(a + Math.PI / 2, 0, 0, new Array(9)); QR('plZ', cx + Math.cos(a) * 2900, 1500 + Math.sin(t * 0.2) * 30, cz + Math.sin(a) * 2900, R1, 1, 1, 1, W1, nt ? { te: 0.5 } : null);
  for (const [k, r, h, s] of [[0.7, 1900, 1150, 1.3], [2.9, 2300, 1380, 1.6], [4.6, 1700, 980, 1]]) QR('plB', cx + Math.cos(k + t * 0.004) * r, h + Math.sin(t * 0.25 + k) * 40, cz + Math.sin(k + t * 0.004) * r, I, s, s, s, W1, nt ? { te: 0.5 } : null);
}
