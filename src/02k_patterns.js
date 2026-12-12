/* =====================================================================
   02k · SİLAH SKİNİ DESENLERİ
   Skinde pat varsa silahın ana gövdesi bu desenle kaplanır (3B: doku, mağaza: 2B desen).
   · Desenler 128×128 kesintisiz döşenir, skin kimliğiyle tohumlanır: her cihazda aynı çıkar.
   · pg: desenin parlak çizgileri kendi ışığını verir · flow: [u, v] desen akar (sn başına döşeme)
   ===================================================================== */
const PAT_S = 128;
const PAT_N = {
  camo: 'Kamuflaj', digi: 'Dijital kamuflaj', waves: 'Dalga deseni', petal: 'Çiçek deseni', bands: 'Şeritli', brushed: 'Fırçalı metal',
  crack: 'Çatlak deseni', scale: 'Pul deseni', splat: 'Sıçrama deseni', grid: 'Neon ızgara', bolt: 'Şimşek deseni', circuit: 'Devre deseni',
  leaf: 'Varak deseni', damask: 'Damask deseni', carbon: 'Karbon örgü', rust: 'Pas deseni', hex: 'Petek deseni', facet: 'Kesme taş',
  aurora: 'Aurora deseni', smoke: 'Duman deseni', plasma: 'Plazma deseni', hazard: 'Tehlike şeridi', flame: 'Alev deseni', stars: 'Yıldızlı',
  flake: 'Kar tanesi', tiger: 'Kaplan deseni',
  pin: 'İnce çizgili', dune: 'Kum tepesi', splinter: 'Kırık kamuflaj', wind: 'Rüzgâr deseni', shard: 'Cam kırığı', lava: 'Lav kabuğu', ember: 'Kor deseni',
  claw: 'Pençe izi', bubble: 'Kabarcık deseni', glitch: 'Bozulma deseni', deco: 'Art deco', coral: 'Mercan deseni', prism: 'Prizma deseni', step: 'Basamak kesim',
  rose: 'Gül kesim', geode: 'Jeot deseni', spiral: 'Girdap deseni', constel: 'Takımyıldız', sunburst: 'Güneş ışını',
  rugby: 'Rugby şeridi', chevron: 'Zikzak', checker: 'Dama deseni', argyle: 'Baklava deseni', plaid: 'Ekose', polka: 'Puantiye', zebra: 'Zebra deseni',
  leopard: 'Leopar deseni', herring: 'Balıksırtı', brick: 'Tuğla deseni', weave: 'Sepet örgü', topo: 'Topoğrafya', maze: 'Labirent', kilim: 'Kilim deseni',
  rings: 'Hedef halkaları', halftone: 'Raster nokta', quilt: 'Kapitone', feather: 'Tüy deseni', skull: 'Kurukafa', runes: 'Rün deseni', marble: 'Mermer',
  drip: 'Boya damlası'
};
function _prng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function _hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
const _hx2 = c => '#' + c.slice(0, 3).map(v => Math.round(clamp(v, 0, 1) * 255).toString(16).padStart(2, '0')).join('');
const _mixH = (a, b, k) => { const x = hexRGB(a), y = hexRGB(b); return _hx2([lerp(x[0], y[0], k), lerp(x[1], y[1], k), lerp(x[2], y[2], k)]); };
const _shH = (a, k) => { const x = hexRGB(a); return _hx2([x[0] * k, x[1] * k, x[2] * k]); };
const _rgba = (h, al) => { const x = hexRGB(h); return 'rgba(' + Math.round(x[0] * 255) + ',' + Math.round(x[1] * 255) + ',' + Math.round(x[2] * 255) + ',' + al + ')'; };
/* kenarlardan taşan şekil, karşı kenarda da çizilir (kesintisiz döşeme) */
function _wrap(fn) { for (const dx of [-PAT_S, 0, PAT_S]) for (const dy of [-PAT_S, 0, PAT_S]) fn(dx, dy); }
/* düzensiz yuvarlak leke (noktalar bir kez üretilir, kopyalarda aynı kalır) */
function _blobPts(R, cx, cy, r, n) { const p = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, rr = r * (0.65 + R() * 0.6); p.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * (0.7 + R() * 0.3)]); } return p; }
function _smooth(g, p, dx, dy) {
  g.beginPath(); const n = p.length, m = (i) => [(p[i % n][0] + p[(i + 1) % n][0]) / 2 + dx, (p[i % n][1] + p[(i + 1) % n][1]) / 2 + dy];
  const s = m(0); g.moveTo(s[0], s[1]);
  for (let i = 1; i <= n; i++) { const q = p[i % n], e = m(i); g.quadraticCurveTo(q[0] + dx, q[1] + dy, e[0], e[1]); }
  g.closePath(); g.fill();
}
/* rastgele yürüyen kırık çizgi (çatlak, şimşek, dal) */
function _walk(R, x, y, n, step, turn, ang) { const p = [[x, y]]; let a = ang === undefined ? R() * TAU : ang; for (let i = 0; i < n; i++) { a += (R() - 0.5) * turn; x += Math.cos(a) * step; y += Math.sin(a) * step; p.push([x, y]); } return p; }
function _strokeP(g, p, dx, dy) { g.beginPath(); g.moveTo(p[0][0] + dx, p[0][1] + dy); for (let i = 1; i < p.length; i++) g.lineTo(p[i][0] + dx, p[i][1] + dy); g.stroke(); }
/* kapalı çokgeni doldur (yol açık kalır: ardından stroke() da çizilebilir) */
function _poly(g, p, dx, dy) { g.beginPath(); g.moveTo(p[0][0] + dx, p[0][1] + dy); for (let i = 1; i < p.length; i++) g.lineTo(p[i][0] + dx, p[i][1] + dy); g.closePath(); g.fill(); }

const PATGEN = {
  camo(g, C, R) {
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S);
    for (const col of [C.x[0] || _mixH(C.m, C.d, 0.5), C.d, C.a]) {
      g.fillStyle = col;
      for (let i = 0; i < 7; i++) { const p = _blobPts(R, R() * PAT_S, R() * PAT_S, 9 + R() * 14, 9); _wrap((dx, dy) => _smooth(g, p, dx, dy)); }
    }
  },
  digi(g, C, R) {
    const cs = 8, n = PAT_S / cs, cols = [C.d, C.a, C.x[0] || _mixH(C.m, C.d, 0.5)];
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S);
    for (let k = 0; k < 34; k++) {
      g.fillStyle = cols[k % 3]; let x = Math.floor(R() * n), y = Math.floor(R() * n);
      for (let s = 0; s < 6 + R() * 6; s++) { g.fillRect(((x % n) + n) % n * cs, ((y % n) + n) % n * cs, cs, cs); if (R() < 0.5) x += R() < 0.5 ? 1 : -1; else y += R() < 0.5 ? 1 : -1; }
    }
  },
  waves(g, C, R) {
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S);
    const f = [1, 2, 1, 3], cols = [C.d, C.a, C.x[0] || _mixH(C.m, C.a, 0.5), C.d];
    for (let k = 0; k < 8; k++) {
      const y0 = k * 16, A = 3 + R() * 4, ph = R() * TAU, fr = f[k % 4], th = 3 + R() * 5;
      g.fillStyle = cols[k % 4];
      _wrap((dx, dy) => { if (dx) return; g.beginPath(); for (let x = 0; x <= PAT_S; x += 4) g.lineTo(x, y0 + dy + Math.sin(x / PAT_S * TAU * fr + ph) * A); for (let x = PAT_S; x >= 0; x -= 4) g.lineTo(x, y0 + dy + th + Math.sin(x / PAT_S * TAU * fr + ph + 0.6) * A); g.closePath(); g.fill(); });
    }
    if (C.x[1]) { g.strokeStyle = C.x[1]; g.lineWidth = 0.8; for (let k = 0; k < 8; k++) { const y0 = k * 16 + 8, ph = R() * TAU; _wrap((dx, dy) => { if (dx) return; g.beginPath(); for (let x = 0; x <= PAT_S; x += 4) g.lineTo(x, y0 + dy + Math.sin(x / PAT_S * TAU * 2 + ph) * 2.5); g.stroke(); }); } }
  },
  petal(g, C, R) {
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S);
    g.strokeStyle = C.d; g.lineWidth = 1.6; g.lineCap = 'round';
    for (let i = 0; i < 4; i++) { const p = _walk(R, R() * PAT_S, R() * PAT_S, 10, 7, 1.2); _wrap((dx, dy) => _strokeP(g, p, dx, dy)); }
    for (let i = 0; i < 16; i++) {
      const x = R() * PAT_S, y = R() * PAT_S, r = 3 + R() * 3, rot = R() * TAU, col = i % 3 ? C.a : (C.x[0] || '#ffffff');
      _wrap((dx, dy) => { for (let k = 0; k < 5; k++) { const a = rot + k / 5 * TAU; g.fillStyle = col; g.beginPath(); g.ellipse(x + dx + Math.cos(a) * r, y + dy + Math.sin(a) * r, r * 0.9, r * 0.5, a, 0, TAU); g.fill(); } g.fillStyle = C.x[1] || '#ffd166'; g.beginPath(); g.arc(x + dx, y + dy, r * 0.4, 0, TAU); g.fill(); });
    }
  },
  bands(g, C) {
    const gr = g.createLinearGradient(0, 0, 0, PAT_S), cs = [C.m, C.a, C.d, C.x[0] || C.m, C.m];
    cs.forEach((c, i) => gr.addColorStop(i / (cs.length - 1), c)); g.fillStyle = gr; g.fillRect(0, 0, PAT_S, PAT_S);
    g.fillStyle = 'rgba(0,0,0,0.18)'; for (let y = 0; y < PAT_S; y += 8) g.fillRect(0, y, PAT_S, 1.5);
  },
  brushed(g, C, R) {
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S);
    for (let i = 0; i < 260; i++) { g.fillStyle = R() < 0.5 ? 'rgba(255,255,255,' + R() * 0.25 + ')' : 'rgba(0,0,0,' + R() * 0.18 + ')'; g.fillRect(0, R() * PAT_S, PAT_S, 0.6 + R() * 0.8); }
  },
  crack(g, C, R) {
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S);
    g.fillStyle = _rgba(C.d, 0.35); for (let i = 0; i < 10; i++) { const p = _blobPts(R, R() * PAT_S, R() * PAT_S, 8 + R() * 16, 8); _wrap((dx, dy) => _smooth(g, p, dx, dy)); }
    g.lineCap = 'round'; g.lineJoin = 'round';
    const lines = []; for (let i = 0; i < 7; i++) { const p = _walk(R, R() * PAT_S, R() * PAT_S, 9, 7, 1.4); lines.push(p); const b = p[Math.floor(R() * p.length)]; lines.push(_walk(R, b[0], b[1], 4, 6, 1.6)); }
    for (const [w, col] of [[3.2, C.a], [1.1, C.x[0] || _mixH(C.a, '#ffffff', 0.55)]]) { g.strokeStyle = col; g.lineWidth = w; for (const p of lines) _wrap((dx, dy) => _strokeP(g, p, dx, dy)); }
  },
  scale(g, C) {
    g.fillStyle = C.d; g.fillRect(0, 0, PAT_S, PAT_S);
    for (let row = -1; row <= 9; row++) for (let col = -1; col <= 8; col++) {
      const x = col * 16 + (row % 2 ? 8 : 0), y = row * 14;
      const gr = g.createRadialGradient(x, y - 4, 1, x, y, 11); gr.addColorStop(0, _mixH(C.m, '#ffffff', 0.15)); gr.addColorStop(0.75, C.m); gr.addColorStop(1, _shH(C.m, 0.55));
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, 10.5, 0, Math.PI); g.lineTo(x - 10.5, y - 6); g.lineTo(x + 10.5, y - 6); g.closePath(); g.fill();
      g.strokeStyle = C.a; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, 10.5, 0.15, Math.PI - 0.15); g.stroke();
    }
  },
  splat(g, C, R) {
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S);
    for (let i = 0; i < 9; i++) {
      const x = R() * PAT_S, y = R() * PAT_S, r = 4 + R() * 9, col = i % 4 ? C.a : C.d, drops = [];
      for (let k = 0; k < 9; k++) { const a = R() * TAU, d = r * (1.1 + R() * 1.6); drops.push([x + Math.cos(a) * d, y + Math.sin(a) * d, 0.8 + R() * 2.2, a]); }
      const p = _blobPts(R, x, y, r, 10);
      _wrap((dx, dy) => { g.fillStyle = col; _smooth(g, p, dx, dy); for (const [px, py, s, a] of drops) { g.beginPath(); g.arc(px + dx, py + dy, s, 0, TAU); g.fill(); g.strokeStyle = col; g.lineWidth = s * 0.7; g.beginPath(); g.moveTo(x + dx + Math.cos(a) * r * 0.8, y + dy + Math.sin(a) * r * 0.8); g.lineTo(px + dx, py + dy); g.stroke(); } });
    }
  },
  grid(g, C, R) {
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S);
    for (const [w, al] of [[4, 0.18], [1.4, 1]]) { g.strokeStyle = _rgba(C.a, al); g.lineWidth = w; for (let i = 0; i <= PAT_S; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, PAT_S); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(PAT_S, i); g.stroke(); } }
    g.fillStyle = C.x[0] || '#ffffff'; for (let i = 0; i < 10; i++) { const x = Math.floor(R() * 8) * 16, y = Math.floor(R() * 8) * 16; _wrap((dx, dy) => { g.beginPath(); g.arc(x + dx, y + dy, 2.2, 0, TAU); g.fill(); }); }
  },
  bolt(g, C, R) {
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S); g.lineJoin = 'miter';
    const L = []; for (let i = 0; i < 10; i++) { const a = R() * TAU, p = [[R() * PAT_S, R() * PAT_S]]; for (let k = 0; k < 8; k++) { const q = p[p.length - 1], aa = a + (k % 2 ? 0.9 : -0.9) + (R() - 0.5) * 0.5; p.push([q[0] + Math.cos(aa) * 9, q[1] + Math.sin(aa) * 9]); } L.push(p); }
    for (const [w, col] of [[4, _rgba(C.a, 0.3)], [1.8, C.a], [0.7, '#ffffff']]) { g.strokeStyle = col; g.lineWidth = w; for (const p of L) _wrap((dx, dy) => _strokeP(g, p, dx, dy)); }
  },
  circuit(g, C, R) {
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S); g.lineCap = 'round'; g.lineJoin = 'round';
    const T = [];
    for (let i = 0; i < 16; i++) {
      let x = Math.floor(R() * 16) * 8, y = Math.floor(R() * 16) * 8; const p = [[x, y]], dir = Math.floor(R() * 4);
      for (let k = 0; k < 3 + R() * 4; k++) { const d = (dir + (R() < 0.35 ? (R() < 0.5 ? 1 : -1) : 0) + 4) % 4, l = 8 * (1 + Math.floor(R() * 3)); x += [l, 0, -l, 0][d]; y += [0, l, 0, -l][d]; p.push([x, y]); }
      T.push(p);
    }
    g.strokeStyle = _rgba(C.a, 0.25); g.lineWidth = 3.5; for (const p of T) _wrap((dx, dy) => _strokeP(g, p, dx, dy));
    g.strokeStyle = C.a; g.lineWidth = 1.3; for (const p of T) _wrap((dx, dy) => _strokeP(g, p, dx, dy));
    for (const p of T) for (const q of [p[0], p[p.length - 1]]) _wrap((dx, dy) => { g.fillStyle = C.m; g.beginPath(); g.arc(q[0] + dx, q[1] + dy, 2.6, 0, TAU); g.fill(); g.strokeStyle = C.x[0] || _mixH(C.a, '#ffffff', 0.4); g.lineWidth = 1.2; g.stroke(); });
  },
  leaf(g, C, R) {
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S);
    for (let i = 0; i < 40; i++) {
      const x = R() * PAT_S, y = R() * PAT_S, r = 4 + R() * 9, n = 4 + Math.floor(R() * 3), a0 = R() * TAU, pts = [];
      for (let k = 0; k < n; k++) { const a = a0 + k / n * TAU + R() * 0.5; pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
      const col = [C.a, _shH(C.m, 0.82), _mixH(C.m, '#ffffff', 0.25)][i % 3];
      _wrap((dx, dy) => { g.fillStyle = col; g.beginPath(); pts.forEach((q, k) => k ? g.lineTo(q[0] + dx, q[1] + dy) : g.moveTo(q[0] + dx, q[1] + dy)); g.closePath(); g.fill(); });
    }
    g.strokeStyle = _rgba(C.d, 0.6); g.lineWidth = 0.7; for (let i = 0; i < 8; i++) { const p = _walk(R, R() * PAT_S, R() * PAT_S, 6, 6, 1.5); _wrap((dx, dy) => _strokeP(g, p, dx, dy)); }
  },
  damask(g, C) {
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S);
    const motif = (x, y) => {
      g.save(); g.translate(x, y); g.strokeStyle = C.a; g.fillStyle = C.a; g.lineWidth = 1.4;
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, 12); g.bezierCurveTo(s * 14, 6, s * 14, -10, s * 4, -12); g.stroke(); g.beginPath(); g.arc(s * 9, 2, 3, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(0, -4); g.quadraticCurveTo(s * 8, -16, 0, -20); g.stroke(); }
      g.beginPath(); g.moveTo(0, -14); g.lineTo(3, -6); g.lineTo(0, 4); g.lineTo(-3, -6); g.closePath(); g.fill();
      g.beginPath(); g.arc(0, 14, 2, 0, TAU); g.fill(); g.restore();
    };
    for (let y = 0; y <= PAT_S; y += 64) for (let x = 0; x <= PAT_S; x += 64) { motif(x, y); motif(x + 32, y + 32); }
    g.fillStyle = _rgba(C.a, 0.5); for (let y = 16; y < PAT_S; y += 32) for (let x = 16; x < PAT_S; x += 32) { g.beginPath(); g.arc(x, y, 1.3, 0, TAU); g.fill(); }
  },
  carbon(g, C) {
    const cs = 8, lt = _mixH(C.m, '#ffffff', 0.2), dk = _shH(C.m, 0.55);
    for (let y = 0; y < PAT_S; y += cs) for (let x = 0; x < PAT_S; x += cs) {
      const hz = ((x / cs) + (y / cs)) % 2 === 0, gr = hz ? g.createLinearGradient(x, y, x, y + cs) : g.createLinearGradient(x, y, x + cs, y);
      gr.addColorStop(0, dk); gr.addColorStop(0.5, lt); gr.addColorStop(1, dk); g.fillStyle = gr; g.fillRect(x, y, cs, cs);
    }
    g.fillStyle = 'rgba(0,0,0,0.35)'; for (let i = 0; i <= PAT_S; i += cs) { g.fillRect(i, 0, 0.6, PAT_S); g.fillRect(0, i, PAT_S, 0.6); }
  },
  rust(g, C, R) {
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S);
    const cols = [_rgba(C.d, 0.35), _rgba(C.a, 0.55), _rgba(_mixH(C.m, '#ffffff', 0.25), 0.3), _rgba(C.d, 0.6)];
    for (let i = 0; i < 70; i++) { const p = _blobPts(R, R() * PAT_S, R() * PAT_S, 2 + R() * (i % 4 === 1 ? 10 : 6), 7); g.fillStyle = cols[i % 4]; _wrap((dx, dy) => _smooth(g, p, dx, dy)); }
  },
  hex(g, C) {
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S);
    const sx = 16, sy = PAT_S / 10, ry = sy / 1.5, P = [[0, -ry], [8, -ry / 2], [8, ry / 2], [0, ry], [-8, ry / 2], [-8, -ry / 2]];
    for (const [w, col] of [[3.5, _rgba(C.a, 0.25)], [1.3, C.a]]) {
      g.strokeStyle = col; g.lineWidth = w;
      for (let r = -1; r <= 10; r++) for (let c = -1; c <= 8; c++) { const x = c * sx + (r % 2 ? 8 : 0), y = r * sy; g.beginPath(); P.forEach((q, k) => k ? g.lineTo(x + q[0] * 0.86, y + q[1] * 0.86) : g.moveTo(x + q[0] * 0.86, y + q[1] * 0.86)); g.closePath(); g.stroke(); }
    }
  },
  facet(g, C, R) {
    const n = 8, cs = PAT_S / n, J = [];
    for (let j = 0; j < n; j++) { J.push([]); for (let i = 0; i < n; i++) J[j].push([(R() - 0.5) * cs * 0.7, (R() - 0.5) * cs * 0.7]); }
    const P = (i, j) => { const q = J[((j % n) + n) % n][((i % n) + n) % n]; return [i * cs + q[0], j * cs + q[1]]; };
    for (let j = -1; j <= n; j++) for (let i = -1; i <= n; i++) {
      const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1);
      for (const tri of [[a, b, c], [a, c, d]]) { const k = 0.6 + R() * 0.75; g.fillStyle = k > 1.15 ? _mixH(C.m, '#ffffff', (k - 1.15) * 1.6) : _shH(C.m, k); g.beginPath(); tri.forEach((q, z) => z ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fill(); g.strokeStyle = _rgba(C.a, 0.45); g.lineWidth = 0.7; g.stroke(); }
    }
  },
  aurora(g, C, R) {
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S);
    const cols = [C.a, C.x[0] || C.d, C.a];
    for (let k = 0; k < 6; k++) {
      const y0 = R() * PAT_S, A = 6 + R() * 10, ph = R() * TAU, fr = 1 + Math.floor(R() * 2), th = 8 + R() * 14;
      _wrap((dx, dy) => { if (dx) return; const gr = g.createLinearGradient(0, y0 + dy - th, 0, y0 + dy + th); gr.addColorStop(0, _rgba(cols[k % 3], 0)); gr.addColorStop(0.5, _rgba(cols[k % 3], 0.55)); gr.addColorStop(1, _rgba(cols[k % 3], 0)); g.fillStyle = gr;
        g.beginPath(); for (let x = 0; x <= PAT_S; x += 4) g.lineTo(x, y0 + dy - th + Math.sin(x / PAT_S * TAU * fr + ph) * A); for (let x = PAT_S; x >= 0; x -= 4) g.lineTo(x, y0 + dy + th + Math.sin(x / PAT_S * TAU * fr + ph) * A); g.closePath(); g.fill(); });
    }
  },
  smoke(g, C, R) {
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S);
    for (let i = 0; i < 46; i++) {
      const x = R() * PAT_S, y = R() * PAT_S, r = 6 + R() * 16, col = i % 3 ? (C.x[0] || '#ffffff') : C.d;
      _wrap((dx, dy) => { const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); gr.addColorStop(0, _rgba(col, 0.28)); gr.addColorStop(1, _rgba(col, 0)); g.fillStyle = gr; g.fillRect(x + dx - r, y + dy - r, r * 2, r * 2); });
    }
    g.strokeStyle = _rgba(C.x[0] || '#ffffff', 0.35); g.lineWidth = 1; for (let i = 0; i < 7; i++) { const p = _walk(R, R() * PAT_S, R() * PAT_S, 12, 5, 0.9); _wrap((dx, dy) => _strokeP(g, p, dx, dy)); }
  },
  plasma(g, C) {
    const id = g.createImageData(PAT_S, PAT_S), d = id.data, a = hexRGB(C.m), b = hexRGB(C.x[0] || C.d), c = hexRGB(C.a), w = TAU / PAT_S;
    for (let y = 0; y < PAT_S; y++) for (let x = 0; x < PAT_S; x++) {
      const v = (Math.sin(x * w * 2) + Math.sin(y * w * 3 + Math.sin(x * w) * 2) + Math.sin((x + y) * w * 2) + Math.sin((x - y) * w * 1)) / 4;
      const k = (v + 1) / 2, s = Math.pow(Math.abs(Math.sin(v * 5)), 6), i = (y * PAT_S + x) * 4;
      for (let q = 0; q < 3; q++) d[i + q] = Math.round(255 * clamp(lerp(a[q], b[q], k) * (1 - s) + c[q] * s, 0, 1));
      d[i + 3] = 255;
    }
    g.putImageData(id, 0, 0);
  },
  hazard(g, C) {
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S); g.fillStyle = C.a;
    for (let k = -PAT_S; k < PAT_S * 2; k += 32) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 16, 0); g.lineTo(k + 16 - PAT_S, PAT_S); g.lineTo(k - PAT_S, PAT_S); g.closePath(); g.fill(); }
    g.fillStyle = 'rgba(0,0,0,0.25)'; for (let y = 0; y < PAT_S; y += 32) g.fillRect(0, y, PAT_S, 1.2);
  },
  flame(g, C, R) {
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S);
    const F = []; for (let i = 0; i < 12; i++) F.push([R() * PAT_S, R() * PAT_S, 7 + R() * 7, 22 + R() * 26, (R() - 0.5) * 10]);
    for (const [col, k] of [[C.d, 1.25], [C.a, 1], [C.x[0] || '#fff3a0', 0.55]]) {
      g.fillStyle = col;
      for (const [x, y, w, h, sw] of F) _wrap((dx, dy) => { const X = x + dx, Y = y + dy, ww = w * k, hh = h * k; g.beginPath(); g.moveTo(X - ww, Y); g.bezierCurveTo(X - ww, Y - hh * 0.5, X + sw - ww * 0.2, Y - hh * 0.7, X + sw, Y - hh); g.bezierCurveTo(X + sw * 0.4 + ww * 0.4, Y - hh * 0.6, X + ww, Y - hh * 0.4, X + ww, Y); g.quadraticCurveTo(X, Y + ww * 0.8, X - ww, Y); g.fill(); });
    }
  },
  stars(g, C, R) {
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S);
    for (let i = 0; i < 8; i++) { const x = R() * PAT_S, y = R() * PAT_S, r = 18 + R() * 26, col = C.x[i % Math.max(1, C.x.length)] || C.d; _wrap((dx, dy) => { const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); gr.addColorStop(0, _rgba(col, 0.55)); gr.addColorStop(1, _rgba(col, 0)); g.fillStyle = gr; g.fillRect(x + dx - r, y + dy - r, r * 2, r * 2); }); }
    for (let i = 0; i < 70; i++) { const x = R() * PAT_S, y = R() * PAT_S, s = R() < 0.85 ? 0.5 + R() * 0.8 : 1.5 + R(), col = R() < 0.6 ? '#ffffff' : C.a; _wrap((dx, dy) => { g.fillStyle = col; g.beginPath(); g.arc(x + dx, y + dy, s, 0, TAU); g.fill(); if (s > 1.4) { g.fillRect(x + dx - s * 3, y + dy - 0.4, s * 6, 0.8); g.fillRect(x + dx - 0.4, y + dy - s * 3, 0.8, s * 6); } }); }
  },
  flake(g, C, R) {
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S); g.lineCap = 'round';
    g.strokeStyle = _rgba(C.d, 0.35); g.lineWidth = 0.8; for (let i = 0; i < 10; i++) { const p = _walk(R, R() * PAT_S, R() * PAT_S, 6, 8, 1.2); _wrap((dx, dy) => _strokeP(g, p, dx, dy)); }
    for (let i = 0; i < 11; i++) {
      const x = R() * PAT_S, y = R() * PAT_S, r = 5 + R() * 7, rot = R(), col = i % 2 ? (C.x[0] || '#ffffff') : C.a;
      _wrap((dx, dy) => { g.strokeStyle = col; g.lineWidth = 1.1; for (let k = 0; k < 6; k++) { const a = rot + k / 6 * TAU, ex = Math.cos(a), ey = Math.sin(a); g.beginPath(); g.moveTo(x + dx, y + dy); g.lineTo(x + dx + ex * r, y + dy + ey * r); g.stroke();
        for (const s of [-1, 1]) { const bx = x + dx + ex * r * 0.6, by = y + dy + ey * r * 0.6, ba = a + s * 0.7; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + Math.cos(ba) * r * 0.35, by + Math.sin(ba) * r * 0.35); g.stroke(); } } });
    }
  },
  tiger(g, C, R) { // sivrilen, dalgalı, yer yer çatallanan çizgiler
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S);
    const band = (x, y, h, w, bend, ph, col) => {
      const L = [], Rr = [], n = 14;
      for (let k = 0; k <= n; k++) { const t = k / n, cx = x + Math.sin(t * Math.PI * 1.4 + ph) * bend, ww = w * Math.sin(t * Math.PI); L.push([cx - ww, y + t * h]); Rr.push([cx + ww, y + t * h]); }
      const pts = L.concat(Rr.reverse());
      _wrap((dx, dy) => { g.fillStyle = col; g.beginPath(); pts.forEach((q, k) => k ? g.lineTo(q[0] + dx, q[1] + dy) : g.moveTo(q[0] + dx, q[1] + dy)); g.closePath(); g.fill(); });
    };
    for (let i = 0; i < 9; i++) {
      const x = i / 9 * PAT_S + R() * 5, y = R() * PAT_S, h = 50 + R() * 50, w = 3.5 + R() * 3, bend = 4 + R() * 7, ph = R() * TAU, col = C.x[0] && i % 3 === 2 ? C.x[0] : C.a;
      band(x, y, h, w, bend, ph, col);
      if (R() < 0.7) band(x + 5 + R() * 4, y + h * (0.2 + R() * 0.4), h * 0.35, w * 0.6, 3, ph + 1, col); // çatal
    }
  },
  /* ---- her skinin kendine ait deseni olsun diye eklenen desenler ---- */
  pin(g, C) { // ince çizgili kumaş: dikey ana çizgi + iki ince yan çizgi, hafif yatay doku
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S);
    for (let y = 0; y < PAT_S; y += 2) { g.fillStyle = y % 4 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.09)'; g.fillRect(0, y, PAT_S, 1); }
    for (let x = 0; x < PAT_S; x += 32) {
      g.fillStyle = C.a; g.fillRect(x, 0, 1.4, PAT_S);
      g.fillStyle = _rgba(C.a, 0.55); g.fillRect(x + 14, 0, 0.7, PAT_S); g.fillRect(x + 18, 0, 0.7, PAT_S);
    }
  },
  dune(g, C, R) { // kum tepesi: üst üste dalgalı sırtlar, sırtın altında gölge, kum taneleri
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S);
    const sh = C.x[0] || _mixH(C.m, C.d, 0.45), lt = C.x[1] || _mixH(C.m, '#ffffff', 0.4);
    for (let k = 0; k < 9; k++) {
      const y0 = k * PAT_S / 9 + R() * 4, A = 3 + R() * 5, ph = R() * TAU, ph2 = R() * TAU, fr = 1 + Math.floor(R() * 2), th = 5 + R() * 4;
      const yAt = x => y0 + Math.sin(x / PAT_S * TAU * fr + ph) * A + Math.sin(x / PAT_S * TAU * (fr + 2) + ph2) * A * 0.3;
      _wrap((dx, dy) => {
        if (dx) return;
        g.fillStyle = _rgba(sh, 0.55); g.beginPath();
        for (let x = 0; x <= PAT_S; x += 4) g.lineTo(x, yAt(x) + dy);
        for (let x = PAT_S; x >= 0; x -= 4) g.lineTo(x, yAt(x) + dy + th * (0.6 + 0.4 * Math.sin(x / PAT_S * TAU * 2 + ph)));
        g.closePath(); g.fill();
        g.strokeStyle = lt; g.lineWidth = 1.1; g.beginPath(); for (let x = 0; x <= PAT_S; x += 4) g.lineTo(x, yAt(x) + dy); g.stroke();
      });
    }
    for (let i = 0; i < 220; i++) { g.fillStyle = R() < 0.5 ? _rgba(C.d, 0.25) : _rgba(lt, 0.3); g.fillRect(Math.floor(R() * PAT_S), Math.floor(R() * PAT_S), 1, 1); }
  },
  splinter(g, C, R) { // kırık kamuflaj: aynı yöne bakan sivri çokgenler + kısa yağmur çizgileri
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S);
    const base = R() * Math.PI, cols = [C.x[0] || _mixH(C.m, C.d, 0.4), C.d, _shH(C.d, 0.7)];
    for (let c = 0; c < 3; c++) for (let i = 0; i < 10 - c * 3; i++) {
      const x = R() * PAT_S, y = R() * PAT_S, a = base + (R() - 0.5) * 0.6, L = 16 + R() * 26, W = 4 + R() * 8, ux = Math.cos(a), uy = Math.sin(a);
      const pts = [[-L / 2, (R() - 0.5) * W * 0.4], [(R() - 0.3) * L * 0.4, W], [L / 2, (R() - 0.5) * W * 0.4], [(R() - 0.7) * L * 0.4, -W * (0.5 + R() * 0.5)]].map(([s, t]) => [x + ux * s - uy * t, y + uy * s + ux * t]);
      _wrap((dx, dy) => { g.fillStyle = cols[c]; _poly(g, pts, dx, dy); });
    }
    const ra = base + Math.PI / 2; g.strokeStyle = _rgba(C.d, 0.5); g.lineWidth = 0.8;
    for (let i = 0; i < 46; i++) { const x = R() * (PAT_S - 6) + 3, y = R() * (PAT_S - 6) + 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(ra) * 3, y + Math.sin(ra) * 3); g.stroke(); }
  },
  wind(g, C, R) { // rüzgâr: uçları incelen yatay savrulma çizgileri + kum taneleri
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S);
    const cols = [C.x[0] || C.d, C.a, C.x[1] || '#ffffff'];
    for (let i = 0; i < 34; i++) {
      const x = R() * PAT_S, y = R() * PAT_S, L = 20 + R() * 50, th = 0.8 + R() * 2.2, cv = (R() - 0.5) * 8, col = _rgba(cols[i % 3], 0.35 + R() * 0.5);
      _wrap((dx, dy) => {
        const X = x + dx, Y = y + dy; g.fillStyle = col; g.beginPath(); g.moveTo(X, Y);
        g.quadraticCurveTo(X + L / 2, Y + cv - th, X + L, Y + cv * 0.3); g.quadraticCurveTo(X + L / 2, Y + cv + th, X, Y); g.fill();
      });
    }
    for (let i = 0; i < 160; i++) { g.fillStyle = _rgba(R() < 0.5 ? C.d : cols[2], 0.35); g.fillRect(Math.floor(R() * PAT_S), Math.floor(R() * PAT_S), 1, 1); }
  },
  shard(g, C, R) { // cam kırığı: darbe noktasından yayılan çatlaklar + halkalar, parlak yüzlü parçalar
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S);
    for (let c = 0; c < 2; c++) {
      const cx = c * 64 + 16 + R() * 32, cy = c * 64 + 16 + R() * 32, n = 8 + Math.floor(R() * 3), A = [], rr = [7 + R() * 3, 16 + R() * 4, 28 + R() * 5, 42 + R() * 6];
      for (let k = 0; k < n; k++) A.push((k + R() * 0.6) / n * TAU);
      const P = (k, j) => { const kk = ((k % n) + n) % n, a = A[kk], r = rr[j] * (0.85 + ((kk * 7 + j * 3) % 5) * 0.06); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
      for (let k = 0; k < n; k++) for (let j = 0; j < 3; j++) {
        if (R() < 0.5) continue;
        const q = [P(k, j), P(k + 1, j), P(k + 1, j + 1), P(k, j + 1)], al = 0.25 + R() * 0.5;
        _wrap((dx, dy) => { const gr = g.createLinearGradient(q[0][0] + dx, q[0][1] + dy, q[2][0] + dx, q[2][1] + dy); gr.addColorStop(0, _rgba(C.a, al * 0.6)); gr.addColorStop(1, _rgba(C.a, 0)); g.fillStyle = gr; _poly(g, q, dx, dy); });
      }
      for (const [w, col] of [[2.6, _rgba(C.a, 0.35)], [0.9, C.x[0] || _mixH(C.a, '#ffffff', 0.5)]]) {
        g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'round';
        _wrap((dx, dy) => {
          for (let k = 0; k < n; k++) { g.beginPath(); g.moveTo(cx + dx, cy + dy); for (let j = 0; j < 4; j++) { const p = P(k, j); g.lineTo(p[0] + dx, p[1] + dy); } g.stroke(); }
          for (let j = 0; j < 4; j++) { g.beginPath(); for (let k = 0; k <= n; k++) { const p = P(k, j); g.lineTo(p[0] + dx, p[1] + dy); } g.stroke(); }
        });
      }
    }
  },
  lava(g, C, R) { // lav kabuğu: koyu kabuk plakaları, aralarında parlayan çatlaklar (döşenen Voronoi)
    const id = g.createImageData(PAT_S, PAT_S), d = id.data, P = [], m = hexRGB(C.m), k0 = hexRGB(C.d), a = hexRGB(C.a), h = hexRGB(C.x[0] || '#ffffff'), H = PAT_S / 2;
    for (let i = 0; i < 15; i++) P.push([R() * PAT_S, R() * PAT_S, 0.7 + R() * 0.6]);
    for (let y = 0; y < PAT_S; y++) for (let x = 0; x < PAT_S; x++) {
      let d1 = 1e9, d2 = 1e9, s = 1;
      for (const p of P) { let ex = Math.abs(x - p[0]), ey = Math.abs(y - p[1]); if (ex > H) ex = PAT_S - ex; if (ey > H) ey = PAT_S - ey; const dd = Math.sqrt(ex * ex + ey * ey); if (dd < d1) { d2 = d1; d1 = dd; s = p[2]; } else if (dd < d2) d2 = dd; }
      const e = d2 - d1, glow = Math.exp(-e / 2.2), core = Math.exp(-e / 0.8), t = clamp(d1 / 16, 0, 1), i4 = (y * PAT_S + x) * 4;
      for (let q = 0; q < 3; q++) { const base = lerp(m[q] * s, k0[q], t * 0.6); d[i4 + q] = Math.round(255 * clamp(base * (1 - glow) + a[q] * glow * (1 - core) + h[q] * core, 0, 1)); }
      d[i4 + 3] = 255;
    }
    g.putImageData(id, 0, 0);
  },
  ember(g, C, R) { // kor: kül lekeleri üzerinde yukarı uçuşan, kuyruklu kıvılcımlar
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S); g.lineCap = 'round';
    for (let i = 0; i < 12; i++) { const p = _blobPts(R, R() * PAT_S, R() * PAT_S, 6 + R() * 14, 9), col = _rgba(i % 2 ? C.d : _mixH(C.m, C.a, 0.18), 0.6); _wrap((dx, dy) => { g.fillStyle = col; _smooth(g, p, dx, dy); }); }
    const hot = C.x[0] || '#fff3a0';
    for (let i = 0; i < 38; i++) {
      const x = R() * PAT_S, y = R() * PAT_S, s = 0.6 + R() * 1.6, L = 4 + R() * 12, sw = (R() - 0.5) * 4;
      _wrap((dx, dy) => {
        const X = x + dx, Y = y + dy, gr = g.createLinearGradient(X, Y, X + sw, Y + L); gr.addColorStop(0, _rgba(C.a, 0.85)); gr.addColorStop(1, _rgba(C.a, 0));
        g.strokeStyle = gr; g.lineWidth = s * 1.2; g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + sw * 1.5, Y + L * 0.5, X + sw, Y + L); g.stroke();
        g.fillStyle = hot; g.beginPath(); g.arc(X, Y, s, 0, TAU); g.fill();
      });
    }
  },
  claw(g, C, R) { // pençe izi: üçlü, uçları sivrilen eğri yırtıklar (koyu iz + parlak kenar)
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S);
    for (let i = 0; i < 8; i++) { const p = _blobPts(R, R() * PAT_S, R() * PAT_S, 10 + R() * 14, 8), col = _rgba(C.d, 0.22); _wrap((dx, dy) => { g.fillStyle = col; _smooth(g, p, dx, dy); }); }
    const slash = (x, y, a, L, w, bend) => {
      const ux = Math.cos(a), uy = Math.sin(a), vx = -uy, vy = ux, A = [], B = [];
      for (let k = 0; k <= 12; k++) { const t = k / 12, ww = w * Math.sin(t * Math.PI) * (1 - t * 0.35), o = Math.sin(t * Math.PI) * bend, px = x + ux * L * t + vx * o, py = y + uy * L * t + vy * o; A.push([px + vx * ww, py + vy * ww]); B.push([px - vx * ww, py - vy * ww]); }
      return A.concat(B.reverse());
    };
    for (let i = 0; i < 6; i++) {
      const x = R() * PAT_S, y = R() * PAT_S, a = R() * TAU, L = 26 + R() * 22, w = 2.2 + R() * 1.6, bend = (R() - 0.5) * 10, vx = -Math.sin(a), vy = Math.cos(a);
      for (let c = 0; c < 3; c++) {
        const off = (c - 1) * 7, pts = slash(x + vx * off, y + vy * off, a, L * (c === 1 ? 1 : 0.85), w, bend), hi = pts.map(([px, py]) => [px - vx * 0.9, py - vy * 0.9]);
        _wrap((dx, dy) => { g.fillStyle = C.a; _poly(g, hi, dx, dy); g.fillStyle = C.d; _poly(g, pts, dx, dy); });
      }
    }
  },
  bubble(g, C, R) { // kabarcık: farklı boyda halkalı kabarcıklar, parlak tepe noktası
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S);
    const B = []; for (let i = 0; i < 34; i++) B.push([R() * PAT_S, R() * PAT_S, i < 6 ? 8 + R() * 8 : 1.5 + R() * 5]);
    for (const [x, y, r] of B) _wrap((dx, dy) => {
      const X = x + dx, Y = y + dy, gr = g.createRadialGradient(X - r * 0.3, Y - r * 0.3, r * 0.1, X, Y, r);
      gr.addColorStop(0, _rgba(C.a, 0.05)); gr.addColorStop(0.8, _rgba(C.a, 0.22)); gr.addColorStop(1, _rgba(C.a, 0.6));
      g.fillStyle = gr; g.beginPath(); g.arc(X, Y, r, 0, TAU); g.fill();
      g.strokeStyle = C.a; g.lineWidth = Math.max(0.6, r * 0.12); g.stroke();
      g.fillStyle = C.x[0] || '#ffffff'; g.beginPath(); g.arc(X - r * 0.4, Y - r * 0.4, Math.max(0.5, r * 0.18), 0, TAU); g.fill();
    });
  },
  glitch(g, C, R) { // bozulma: kaymış yatay bloklar, renk ayrışması, tarama çizgileri, piksel kırıntıları
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S);
    const cols = [C.a, C.d, C.x[0] || '#3ef1ff', '#ff3e6c'];
    for (let i = 0; i < 26; i++) {
      const y = Math.floor(R() * 64) * 2, h = 1 + Math.floor(R() * 6), x = R() * PAT_S, w = 8 + R() * 50, col = _rgba(cols[i % 4], 0.35 + R() * 0.6), sub = i % 3 === 0;
      for (const ox of [-PAT_S, 0]) for (const oy of [-PAT_S, 0]) {
        g.fillStyle = col; g.fillRect(x + ox, y + oy, w, h);
        if (sub) { g.fillStyle = _rgba(cols[2], 0.5); g.fillRect(x + ox + 3, y + oy + h, w * 0.6, 1); }
      }
    }
    g.fillStyle = 'rgba(0,0,0,0.22)'; for (let y = 0; y < PAT_S; y += 3) g.fillRect(0, y, PAT_S, 1);
    g.fillStyle = _rgba(C.a, 0.8); for (let i = 0; i < 14; i++) g.fillRect(Math.floor(R() * 32) * 4, Math.floor(R() * 32) * 4, 4, 4);
  },
  deco(g, C) { // art deco: pul gibi dizilmiş yelpazeler, ışınsal çizgiler, iç içe yaylar
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S);
    const W = 32, H = 16;
    for (let r = -1; r <= PAT_S / H + 1; r++) for (let c = -1; c <= PAT_S / W + 1; c++) {
      const x = c * W + (r & 1 ? W / 2 : 0), y = r * H + H;
      g.fillStyle = r & 1 ? C.m : _mixH(C.m, C.a, 0.08); g.beginPath(); g.arc(x, y, 16, Math.PI, TAU); g.closePath(); g.fill();
      g.strokeStyle = C.a; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, 15.4, Math.PI, TAU); g.stroke();
      g.lineWidth = 0.7; for (const rr of [10, 5]) { g.beginPath(); g.arc(x, y, rr, Math.PI, TAU); g.stroke(); }
      for (let k = 1; k < 8; k++) { const a = Math.PI + k / 8 * Math.PI; g.beginPath(); g.moveTo(x + Math.cos(a) * 5, y + Math.sin(a) * 5); g.lineTo(x + Math.cos(a) * 15, y + Math.sin(a) * 15); g.stroke(); }
    }
  },
  coral(g, C, R) { // mercan: kalın başlayıp incelen, çatallanan dallar + polip noktaları
    g.fillStyle = _mixH(C.d, C.a, 0.3); g.fillRect(0, 0, PAT_S, PAT_S); g.lineCap = 'round';
    const S = [], br = (x, y, a, w, d) => {
      const L = 6 + R() * 6, x2 = x + Math.cos(a) * L, y2 = y + Math.sin(a) * L; S.push([x, y, x2, y2, w]);
      if (d <= 0 || w < 1) return;
      br(x2, y2, a + (R() - 0.5) * 0.6, w * 0.85, d - 1);
      if (R() < 0.45) br(x2, y2, a + (R() < 0.5 ? -1 : 1) * (0.5 + R() * 0.5), w * 0.7, d - 2);
    };
    for (let i = 0; i < 6; i++) br(R() * PAT_S, R() * PAT_S, -Math.PI / 2 + (R() - 0.5) * 1.2, 4 + R() * 2, 6);
    for (const [k, col] of [[1.35, _shH(C.m, 0.6)], [1, C.m], [0.4, _mixH(C.m, '#ffffff', 0.35)]]) {
      g.strokeStyle = col;
      for (const [x, y, x2, y2, w] of S) _wrap((dx, dy) => { g.lineWidth = w * k; g.beginPath(); g.moveTo(x + dx, y + dy); g.lineTo(x2 + dx, y2 + dy); g.stroke(); });
    }
    g.fillStyle = C.a;
    for (let i = 0; i < 40; i++) { const s = S[Math.floor(R() * S.length)], px = s[2] + (R() - 0.5) * s[4], py = s[3] + (R() - 0.5) * s[4], pr = 0.7 + R() * 0.6; _wrap((dx, dy) => { g.beginPath(); g.arc(px + dx, py + dy, pr, 0, TAU); g.fill(); }); }
  },
  prism(g, C, R) { // prizma: düzenli üçgen ızgara, her üçgende farklı yönde ışık geçişi + çapraz tayf çizgileri
    const W = 32, H = 32, N = PAT_S / (W / 2), M = PAT_S / H, rnd = [];
    for (let k = 0; k < N * M; k++) rnd.push([R() * TAU, 0.3 + R() * 0.7]);
    for (let j = 0; j < M; j++) for (let i = -1; i <= N; i++) {
      const [ang, k] = rnd[j * N + ((i % N) + N) % N], x0 = i * W / 2, y0 = j * H, up = ((i + j) & 1) === 0;
      const P = up ? [[x0, y0 + H], [x0 + W / 2, y0], [x0 + W, y0 + H]] : [[x0, y0], [x0 + W, y0], [x0 + W / 2, y0 + H]];
      const cx = x0 + W / 2, cy = y0 + H / 2, gr = g.createLinearGradient(cx - Math.cos(ang) * 16, cy - Math.sin(ang) * 16, cx + Math.cos(ang) * 16, cy + Math.sin(ang) * 16);
      gr.addColorStop(0, C.m); gr.addColorStop(1, _mixH(C.m, C.d, k));
      g.fillStyle = gr; _poly(g, P, 0, 0); g.strokeStyle = _rgba(C.a, 0.7); g.lineWidth = 0.8; g.stroke();
    }
    const sp = ['#ff4d4d', '#ffb84d', '#fff04d', '#4dff88', '#4dc3ff', '#9b6bff'];
    for (let b = 0; b < 2; b++) {
      const y = R() * PAT_S;
      sp.forEach((c, k) => { g.strokeStyle = _rgba(c, 0.35); g.lineWidth = 1.3; for (const oy of [-PAT_S, 0, PAT_S]) { g.beginPath(); g.moveTo(0, y + oy + k * 1.4 - PAT_S); g.lineTo(PAT_S, y + oy + k * 1.4); g.stroke(); } });
    }
  },
  step(g, C) { // basamak kesim (zümrüt kesimi): köşeleri kesik, iç içe dikdörtgen basamaklar
    g.fillStyle = C.d; g.fillRect(0, 0, PAT_S, PAT_S);
    const W = 64, H = 32, oct = (x, y, w, h, c) => { g.beginPath(); g.moveTo(x + c, y); g.lineTo(x + w - c, y); g.lineTo(x + w, y + c); g.lineTo(x + w, y + h - c); g.lineTo(x + w - c, y + h); g.lineTo(x + c, y + h); g.lineTo(x, y + h - c); g.lineTo(x, y + c); g.closePath(); };
    for (let r = 0; r < PAT_S / H; r++) for (let c = -1; c <= PAT_S / W; c++) {
      const x = c * W + (r & 1 ? W / 2 : 0), y = r * H;
      for (let k = 0; k < 5; k++) {
        const ins = 1.5 + k * 3.2; oct(x + ins, y + ins, W - ins * 2, H - ins * 2, Math.max(1, 7 - k * 1.2));
        g.fillStyle = k % 2 ? _shH(C.m, 0.78 + k * 0.08) : _mixH(C.m, '#ffffff', 0.05 + k * 0.05); g.fill();
        g.strokeStyle = _rgba(C.a, 0.55); g.lineWidth = 0.7; g.stroke();
      }
      g.strokeStyle = _rgba(C.a, 0.3); g.lineWidth = 0.6; g.beginPath();
      for (const [sx, sy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const ox = sx ? -1 : 1, oy = sy ? -1 : 1, X = x + sx * W, Y = y + sy * H; g.moveTo(X + ox * 4, Y + oy * 4); g.lineTo(X + ox * 15, Y + oy * 15); }
      g.stroke();
    }
  },
  rose(g, C) { // gül kesim (yakut): ortada sekizgen tabla, çevresinde ışığı farklı kıran üçgen halkalar
    g.fillStyle = C.d; g.fillRect(0, 0, PAT_S, PAT_S);
    const shade = (a, k) => { const v = 0.6 + 0.45 * Math.cos(a - 2.3) * k; return v > 1 ? _mixH(C.m, '#ffffff', Math.min(0.6, (v - 1) * 1.5)) : _shH(C.m, v); };
    const tri = (p, col) => { g.fillStyle = col; _poly(g, p, 0, 0); g.strokeStyle = _rgba(C.a, 0.5); g.lineWidth = 0.6; g.stroke(); };
    for (const [cx, cy] of [[32, 32], [96, 32], [32, 96], [96, 96]]) {
      const ring = (r, n, off) => { const o = []; for (let k = 0; k < n; k++) { const a = (k + off) / n * TAU; o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, a]); } return o; };
      const A = ring(11, 8, 0), B = ring(21, 8, 0.5), E = ring(29, 16, 0);
      g.fillStyle = _mixH(C.m, '#ffffff', 0.12); _poly(g, A, 0, 0); g.strokeStyle = _rgba(C.a, 0.5); g.stroke(); // tabla
      for (let k = 0; k < 8; k++) { tri([A[k], A[(k + 1) % 8], B[k]], shade(B[k][2], 1.3)); tri([B[k], B[(k + 1) % 8], A[(k + 1) % 8]], shade(A[(k + 1) % 8][2] + 1, 1)); }
      for (let k = 0; k < 8; k++) { tri([B[k], E[2 * k], E[2 * k + 1]], shade(E[2 * k][2] + 0.4, 1.1)); tri([B[k], E[2 * k + 1], E[(2 * k + 2) % 16]], shade(E[2 * k + 1][2] - 0.4, 1.1)); tri([B[k], E[(2 * k + 2) % 16], B[(k + 1) % 8]], shade(B[k][2] + 2, 0.8)); }
    }
    g.fillStyle = C.a;
    for (const x of [0, 64, 128]) for (const y of [0, 64, 128]) { g.beginPath(); g.moveTo(x, y - 4); g.lineTo(x + 1.2, y - 1.2); g.lineTo(x + 4, y); g.lineTo(x + 1.2, y + 1.2); g.lineTo(x, y + 4); g.lineTo(x - 1.2, y + 1.2); g.lineTo(x - 4, y); g.lineTo(x - 1.2, y - 1.2); g.closePath(); g.fill(); }
  },
  geode(g, C, R) { // jeot / akik: düzensiz iç içe bantlar, ortada dışa bakan kristal uçları
    const id = g.createImageData(PAT_S, PAT_S), d = id.data, m = hexRGB(C.m), k0 = hexRGB(C.d), a = hexRGB(C.a), P = [];
    for (let i = 0; i < 3; i++) P.push([R() * PAT_S, R() * PAT_S, R() * TAU, 3 + Math.floor(R() * 3), 2 + R() * 3]);
    for (let y = 0; y < PAT_S; y++) for (let x = 0; x < PAT_S; x++) {
      let best = 1e9;
      for (const p of P) { let ex = x - p[0], ey = y - p[1]; ex -= Math.round(ex / PAT_S) * PAT_S; ey -= Math.round(ey / PAT_S) * PAT_S; const dd = Math.sqrt(ex * ex + ey * ey) + Math.sin(Math.atan2(ey, ex) * p[3] + p[2]) * p[4]; if (dd < best) best = dd; }
      const b = best / 4.2, f = b - Math.floor(b), band = ((Math.floor(b) % 4) + 4) % 4, sh = 0.75 + 0.25 * Math.sin(f * Math.PI), edge = f < 0.1 ? 1 : 0, i4 = (y * PAT_S + x) * 4;
      for (let q = 0; q < 3; q++) {
        let v = (band === 0 ? k0[q] : band === 2 ? lerp(m[q], a[q], 0.55) : m[q]) * sh;
        v = lerp(v, 1, edge * 0.3); if (best < 6) v = lerp(a[q], 1, 0.3);
        d[i4 + q] = Math.round(255 * clamp(v, 0, 1));
      }
      d[i4 + 3] = 255;
    }
    g.putImageData(id, 0, 0);
    const wc = C.x[0] || '#ffffff';
    for (const p of P) {
      const sp = []; for (let k = 0; k < 9; k++) sp.push([k / 9 * TAU + R() * 0.3, 5 + R() * 4]);
      _wrap((dx, dy) => { g.fillStyle = wc; for (const [an, L] of sp) { const X = p[0] + dx, Y = p[1] + dy; g.beginPath(); g.moveTo(X + Math.cos(an - 0.35) * 2.5, Y + Math.sin(an - 0.35) * 2.5); g.lineTo(X + Math.cos(an) * L, Y + Math.sin(an) * L); g.lineTo(X + Math.cos(an + 0.35) * 2.5, Y + Math.sin(an + 0.35) * 2.5); g.closePath(); g.fill(); } });
    }
  },
  spiral(g, C, R) { // girdap: iki merkezden dönerek uzaklaşan sarmal kollar
    const id = g.createImageData(PAT_S, PAT_S), d = id.data, m = hexRGB(C.m), a = hexRGB(C.a), x0 = hexRGB(C.x[0] || C.a), P = [[R() * 64, R() * 64, 3, 5], [64 + R() * 64, 64 + R() * 64, 2, -4.5]];
    for (let y = 0; y < PAT_S; y++) for (let x = 0; x < PAT_S; x++) {
      let best = 1e9, v = 0;
      for (const p of P) { let ex = x - p[0], ey = y - p[1]; ex -= Math.round(ex / PAT_S) * PAT_S; ey -= Math.round(ey / PAT_S) * PAT_S; const r = Math.sqrt(ex * ex + ey * ey); if (r < best) { best = r; v = Math.sin(Math.atan2(ey, ex) * p[2] + Math.log(r + 1) * p[3]); } }
      const s = Math.pow((v + 1) / 2, 3) * clamp(best / 10, 0, 1) * clamp((64 - best) / 30, 0.25, 1), i4 = (y * PAT_S + x) * 4;
      for (let q = 0; q < 3; q++) d[i4 + q] = Math.round(255 * clamp(lerp(m[q], lerp(a[q], x0[q], clamp(best / 64, 0, 1)), s), 0, 1));
      d[i4 + 3] = 255;
    }
    g.putImageData(id, 0, 0);
  },
  constel(g, C, R) { // takımyıldız: çizgiyle bağlanmış yıldız kümeleri + dört kollu parlak kutup yıldızı
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S);
    for (let i = 0; i < 50; i++) { g.fillStyle = _rgba(C.x[1] || C.a, 0.25 + R() * 0.35); g.fillRect(Math.floor(R() * PAT_S), Math.floor(R() * PAT_S), 1, 1); }
    const wc = C.x[0] || '#ffffff';
    for (let c = 0; c < 4; c++) {
      const S = [[R() * PAT_S, R() * PAT_S, -1]], n = 4 + Math.floor(R() * 3);
      for (let k = 1; k < n; k++) { const pi = Math.floor(R() * k), q = S[pi], a = R() * TAU, L = 9 + R() * 12; S.push([q[0] + Math.cos(a) * L, q[1] + Math.sin(a) * L, pi]); }
      _wrap((dx, dy) => {
        g.strokeStyle = _rgba(C.a, 0.55); g.lineWidth = 0.7;
        for (let k = 1; k < S.length; k++) { const q = S[S[k][2]]; g.beginPath(); g.moveTo(q[0] + dx, q[1] + dy); g.lineTo(S[k][0] + dx, S[k][1] + dy); g.stroke(); }
        g.fillStyle = wc; for (const s of S) { g.beginPath(); g.arc(s[0] + dx, s[1] + dy, 1.3, 0, TAU); g.fill(); }
      });
    }
    const nx = R() * PAT_S, ny = R() * PAT_S;
    _wrap((dx, dy) => {
      const X = nx + dx, Y = ny + dy, gr = g.createRadialGradient(X, Y, 0, X, Y, 14); gr.addColorStop(0, _rgba(C.a, 0.6)); gr.addColorStop(1, _rgba(C.a, 0));
      g.fillStyle = gr; g.fillRect(X - 14, Y - 14, 28, 28);
      g.fillStyle = wc; g.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU - Math.PI / 2, rr = k % 2 ? 2 : 9; g.lineTo(X + Math.cos(a) * rr, Y + Math.sin(a) * rr); } g.closePath(); g.fill();
    });
  },
  sunburst(g, C, R) { // güneş ışını: iki merkezden yayılan, uçlara doğru sönen ışın demetleri + parlak çekirdek
    const id = g.createImageData(PAT_S, PAT_S), d = id.data, m = hexRGB(C.m), k0 = hexRGB(C.d), a = hexRGB(C.a), h = hexRGB(C.x[0] || '#ffffff');
    const P = [[16 + R() * 32, 16 + R() * 32, 14, R() * TAU], [80 + R() * 32, 80 + R() * 32, 11, R() * TAU]];
    for (let y = 0; y < PAT_S; y++) for (let x = 0; x < PAT_S; x++) {
      let best = 1e9, th = 0, p0 = P[0];
      for (const p of P) { let ex = x - p[0], ey = y - p[1]; ex -= Math.round(ex / PAT_S) * PAT_S; ey -= Math.round(ey / PAT_S) * PAT_S; const r = Math.sqrt(ex * ex + ey * ey); if (r < best) { best = r; th = Math.atan2(ey, ex); p0 = p; } }
      const ray = Math.pow(0.5 + 0.5 * Math.cos(th * p0[2] + p0[3] + Math.sin(best * 0.15) * 0.4), 4), fall = clamp(1 - best / 60, 0, 1), core = clamp(1 - best / 9, 0, 1), i4 = (y * PAT_S + x) * 4;
      for (let q = 0; q < 3; q++) { let v = lerp(m[q], k0[q], fall); v = lerp(v, a[q], ray * fall * 0.9); v = lerp(v, h[q], core); d[i4 + q] = Math.round(255 * clamp(v, 0, 1)); }
      d[i4 + 3] = 255;
    }
    g.putImageData(id, 0, 0);
  },
  /* ---- karakter skinleri için ek desenler (02p: her karakterin kendine ait deseni) ---- */
  rugby(g, C) { // kalın + ince yatay şeritler, hafif dikey dokuma
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S);
    for (let y = 0; y < PAT_S; y += 32) { g.fillStyle = C.a; g.fillRect(0, y, PAT_S, 13); g.fillStyle = C.x[0] || C.d; g.fillRect(0, y + 19, PAT_S, 3); }
    g.fillStyle = 'rgba(0,0,0,0.08)'; for (let x = 0; x < PAT_S; x += 2) g.fillRect(x, 0, 1, PAT_S);
  },
  chevron(g, C) { // zikzak: V şeklinde, sırayla iki renkli şeritler
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S);
    const zig = x => { const q = ((x % 32) + 32) % 32; return (q < 16 ? q : 32 - q) * 0.75; };
    for (let y0 = -32; y0 < PAT_S + 32; y0 += 16) {
      g.fillStyle = ((y0 / 16) & 1) ? C.a : (C.x[0] || C.d); g.beginPath();
      for (let x = 0; x <= PAT_S; x += 16) g.lineTo(x, y0 + zig(x));
      for (let x = PAT_S; x >= 0; x -= 16) g.lineTo(x, y0 + zig(x) + 7);
      g.closePath(); g.fill();
    }
  },
  checker(g, C) { // dama: iki renkli kareler, her karenin içinde ince çerçeve
    for (let y = 0; y < PAT_S; y += 16) for (let x = 0; x < PAT_S; x += 16) {
      const on = ((x + y) / 16) & 1; g.fillStyle = on ? C.a : C.m; g.fillRect(x, y, 16, 16);
      g.strokeStyle = _rgba(on ? C.m : C.a, 0.35); g.lineWidth = 1; g.strokeRect(x + 3.5, y + 3.5, 9, 9);
    }
  },
  argyle(g, C) { // baklava: iki tonlu baklava dilimleri + kesik çapraz dikişler
    g.fillStyle = C.d; g.fillRect(0, 0, PAT_S, PAT_S);
    const dia = (x, y, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x, y - 32); g.lineTo(x + 16, y); g.lineTo(x, y + 32); g.lineTo(x - 16, y); g.closePath(); g.fill(); };
    for (let y = -64; y <= PAT_S; y += 64) for (let x = -32; x <= PAT_S + 32; x += 32) { dia(x, y, C.m); dia(x + 16, y + 32, _mixH(C.m, C.x[0] || C.a, 0.45)); }
    const L = Math.hypot(64, PAT_S) / 24; g.strokeStyle = C.a; g.lineWidth = 1; g.setLineDash([L, L]);
    for (let x = -PAT_S; x <= PAT_S; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 64, PAT_S); g.stroke(); g.beginPath(); g.moveTo(x + 64, 0); g.lineTo(x, PAT_S); g.stroke(); }
    g.setLineDash([]);
  },
  plaid(g, C) { // ekose: üst üste binen yarı saydam yatay + dikey bantlar, çapraz dokuma
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S);
    const B = [[0, 22, C.d, 0.55], [30, 8, C.a, 0.5], [44, 3, C.x[0] || '#ffffff', 0.6], [52, 10, C.d, 0.35]];
    for (const off of [0, 64]) for (const [p, w, c, al] of B) { g.fillStyle = _rgba(c, al); g.fillRect(0, off + p, PAT_S, w); g.fillRect(off + p, 0, w, PAT_S); }
    g.fillStyle = 'rgba(0,0,0,0.08)';
    for (let k = -PAT_S; k < PAT_S; k += 4) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + PAT_S, PAT_S); g.lineTo(k + PAT_S + 1.2, PAT_S); g.lineTo(k + 1.2, 0); g.closePath(); g.fill(); }
  },
  polka(g, C) { // puantiye: kaydırılmış sıralarda yuvarlak benekler + parlama
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S);
    for (let y = 0; y <= PAT_S; y += 32) for (let x = 0; x <= PAT_S; x += 32) for (const [ox, oy] of [[0, 0], [16, 16]]) {
      const X = x + ox, Y = y + oy; g.fillStyle = C.a; g.beginPath(); g.arc(X, Y, 6, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.arc(X - 2, Y - 2, 2, 0, TAU); g.fill();
    }
  },
  zebra(g, C) { // zebra: çapraz, kalınlığı değişen keskin çizgiler (döşenen alan)
    const id = g.createImageData(PAT_S, PAT_S), d = id.data, m = hexRGB(C.m), a = hexRGB(C.a), w = TAU / PAT_S;
    for (let y = 0; y < PAT_S; y++) for (let x = 0; x < PAT_S; x++) {
      const v = Math.sin((x + y) * w * 5 + 1.8 * Math.sin(x * w * 2 + 0.7) + 0.9 * Math.sin(y * w * 3)), e = clamp((v - 0.1) * 6, 0, 1), i4 = (y * PAT_S + x) * 4;
      for (let q = 0; q < 3; q++) d[i4 + q] = Math.round(255 * clamp(lerp(m[q], a[q], e), 0, 1));
      d[i4 + 3] = 255;
    }
    g.putImageData(id, 0, 0);
  },
  leopard(g, C, R) { // leopar: kırık koyu halkalar içinde açık benekler + küçük noktalar
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S); g.lineCap = 'round';
    const inner = _mixH(C.m, C.a, 0.45);
    for (let i = 0; i < 22; i++) {
      const x = R() * PAT_S, y = R() * PAT_S, r = 4 + R() * 4, p = _blobPts(R, x, y, r * 0.7, 7), segs = [], lw = 1.6 + R() * 1.2;
      let a = R() * TAU; for (let k = 0; k < 3; k++) { const L = 1.2 + R() * 0.8; segs.push([a, a + L]); a += L + 0.35 + R() * 0.3; }
      _wrap((dx, dy) => { g.fillStyle = inner; _smooth(g, p, dx, dy); g.strokeStyle = C.d; g.lineWidth = lw; for (const [a0, a1] of segs) { g.beginPath(); g.arc(x + dx, y + dy, r, a0, a1); g.stroke(); } });
    }
    for (let i = 0; i < 30; i++) { const x = R() * PAT_S, y = R() * PAT_S, r = 1 + R() * 1.5; _wrap((dx, dy) => { g.fillStyle = C.d; g.beginPath(); g.arc(x + dx, y + dy, r, 0, TAU); g.fill(); }); }
  },
  herring(g, C) { // balıksırtı: sütun sütun ters yöne yatan kısa tahtalar
    g.fillStyle = C.d; g.fillRect(0, 0, PAT_S, PAT_S);
    for (let i = 0; i < PAT_S / 16; i++) for (let y = -16; y < PAT_S + 16; y += 8) {
      const x0 = i * 16, s = i & 1 ? -1 : 1; g.fillStyle = ((y / 8 + i) & 1) ? C.m : _mixH(C.m, C.a, 0.3);
      g.beginPath(); g.moveTo(x0 + 0.6, y); g.lineTo(x0 + 15.4, y + 8 * s); g.lineTo(x0 + 15.4, y + 8 * s + 6.2); g.lineTo(x0 + 0.6, y + 6.2); g.closePath(); g.fill();
    }
  },
  brick(g, C, R) { // tuğla duvar: kaydırılmış sıralar, tuğla başına ton farkı, derzler
    g.fillStyle = C.d; g.fillRect(0, 0, PAT_S, PAT_S);
    const sh = []; for (let k = 0; k < 32; k++) sh.push(0.8 + R() * 0.35);
    for (let r = 0; r < PAT_S / 16; r++) for (let c = -1; c < PAT_S / 32; c++) {
      const x = c * 32 + (r & 1 ? 16 : 0), k = sh[r * 4 + ((c % 4) + 4) % 4], col = k > 1 ? _mixH(C.m, '#ffffff', (k - 1) * 0.8) : _shH(C.m, k);
      g.fillStyle = col; g.fillRect(x + 1, r * 16 + 1, 30, 14);
      g.fillStyle = _rgba(C.a, 0.25); g.fillRect(x + 1, r * 16 + 1, 30, 2);
    }
  },
  weave(g, C) { // sepet örgüsü: 16 px'lik bloklarda sırayla yatay / dikey üçlü şeritler
    g.fillStyle = C.d; g.fillRect(0, 0, PAT_S, PAT_S);
    for (let by = 0; by < PAT_S; by += 16) for (let bx = 0; bx < PAT_S; bx += 16) {
      const hz = ((bx + by) / 16) & 1;
      for (let k = 0; k < 3; k++) {
        const o = 1 + k * 5, gr = hz ? g.createLinearGradient(0, by + o, 0, by + o + 4) : g.createLinearGradient(bx + o, 0, bx + o + 4, 0);
        gr.addColorStop(0, _shH(C.m, 0.75)); gr.addColorStop(0.5, _mixH(C.m, C.a, 0.3)); gr.addColorStop(1, _shH(C.m, 0.7)); g.fillStyle = gr;
        if (hz) g.fillRect(bx + 0.5, by + o, 15, 4); else g.fillRect(bx + o, by + 0.5, 4, 15);
      }
    }
  },
  topo(g, C) { // topoğrafya: eş yükselti çizgileri, her dördüncüsü kalın
    const id = g.createImageData(PAT_S, PAT_S), d = id.data, m = hexRGB(C.m), a = hexRGB(C.a), w = TAU / PAT_S;
    for (let y = 0; y < PAT_S; y++) for (let x = 0; x < PAT_S; x++) {
      const v = Math.sin(x * w + 0.4) + Math.sin(y * w * 2 + 1.1) + 0.8 * Math.sin((x + y) * w + 2.3) + 0.6 * Math.sin((x - 2 * y) * w + 0.2), f = (v + 3) * 2.2;
      const k = Math.round(f), dd = Math.abs(f - k), thr = k % 4 === 0 ? 0.13 : 0.07, line = clamp((thr - dd) / thr * 2.5, 0, 1), sh = 0.92 + 0.04 * v, i4 = (y * PAT_S + x) * 4;
      for (let q = 0; q < 3; q++) d[i4 + q] = Math.round(255 * clamp(lerp(m[q] * sh, a[q], line * 0.9), 0, 1));
      d[i4 + 3] = 255;
    }
    g.putImageData(id, 0, 0);
  },
  maze(g, C, R) { // labirent: her hücrede / ya da \ (kesintisiz döşenir)
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S); g.lineCap = 'square'; g.strokeStyle = C.a; g.lineWidth = 2;
    const L = []; for (let y = 0; y < PAT_S; y += 8) for (let x = 0; x < PAT_S; x += 8) L.push(R() < 0.5 ? [x, y, x + 8, y + 8] : [x + 8, y, x, y + 8]);
    _wrap((dx, dy) => { g.beginPath(); for (const [a, b, c, e] of L) { g.moveTo(a + dx, b + dy); g.lineTo(c + dx, e + dy); } g.stroke(); });
  },
  kilim(g, C) { // kilim: sıra sıra testere dişi üçgenler, küçük baklavalar, ince şeritler
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S);
    for (let r = 0; r < PAT_S / 32; r++) {
      const y = r * 32;
      g.fillStyle = C.a; g.beginPath(); g.moveTo(0, y + 12); for (let x = 0; x < PAT_S; x += 16) { g.lineTo(x + 8, y + 2); g.lineTo(x + 16, y + 12); } g.closePath(); g.fill();
      g.fillStyle = C.d; g.fillRect(0, y + 12, PAT_S, 2);
      g.fillStyle = C.x[0] || C.a; for (let x = 0; x < PAT_S; x += 16) { const X = x + 8, Y = y + 21; g.beginPath(); g.moveTo(X, Y - 4.5); g.lineTo(X + 4.5, Y); g.lineTo(X, Y + 4.5); g.lineTo(X - 4.5, Y); g.closePath(); g.fill(); }
      g.fillStyle = _rgba(C.a, 0.6); g.fillRect(0, y + 28, PAT_S, 1.5);
    }
  },
  rings(g, C) { // hedef halkaları: kaydırılmış ızgarada iç içe daireler
    g.fillStyle = C.d; g.fillRect(0, 0, PAT_S, PAT_S);
    for (let y = 0; y <= PAT_S; y += 64) for (let x = 0; x <= PAT_S; x += 64) for (const [ox, oy] of [[0, 0], [32, 32]]) {
      for (let r = 22, k = 0; r > 2; r -= 5, k++) { g.fillStyle = k % 2 ? C.m : C.a; g.beginPath(); g.arc(x + ox, y + oy, r, 0, TAU); g.fill(); }
    }
  },
  halftone(g, C) { // raster: düzenli ızgarada büyüklüğü dalgalanan noktalar
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S); g.fillStyle = C.a; const w = TAU / PAT_S;
    for (let y = 4; y < PAT_S; y += 8) for (let x = 4; x < PAT_S; x += 8) {
      const v = (Math.sin(x * w + y * w) + Math.sin(x * w * 2 - y * w + 1)) / 2; g.beginPath(); g.arc(x, y, 0.6 + (v + 1) * 1.7, 0, TAU); g.fill();
    }
  },
  quilt(g, C) { // kapitone: çapraz dikişlerle bölünmüş kabarık baklavalar, köşelerde düğme
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S);
    const lt = _mixH(C.m, '#ffffff', 0.25);
    for (let j = -1; j <= PAT_S / 16; j++) for (let i = -1; i <= PAT_S / 16; i++) for (const [cx, cy] of [[8 + 16 * i, 16 * j], [16 * i, 8 + 16 * j]]) {
      const gr = g.createRadialGradient(cx - 1, cy - 2, 0, cx, cy, 8); gr.addColorStop(0, lt); gr.addColorStop(1, _rgba(C.m, 0)); g.fillStyle = gr; g.fillRect(cx - 8, cy - 8, 16, 16);
    }
    g.strokeStyle = _shH(C.m, 0.62); g.lineWidth = 1.4;
    for (let k = -8; k <= 16; k++) { g.beginPath(); g.moveTo(16 * k, 0); g.lineTo(16 * k - PAT_S, PAT_S); g.stroke(); g.beginPath(); g.moveTo(16 * k, 0); g.lineTo(16 * k + PAT_S, PAT_S); g.stroke(); }
    g.fillStyle = C.a; for (let y = 0; y <= PAT_S; y += 8) for (let x = (y / 8) & 1 ? 8 : 0; x <= PAT_S; x += 16) { g.beginPath(); g.arc(x, y, 1.3, 0, TAU); g.fill(); }
  },
  feather(g, C, R) { // tüy: eğri gövde çizgisi, iki yana açılan ince tüy telleri
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S); g.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const x = R() * PAT_S, y = R() * PAT_S, a = R() * TAU, L = 24 + R() * 16, bend = (R() - 0.5) * 0.6, col = i % 3 ? C.a : (C.x[0] || C.d), P = [];
      for (let k = 0; k <= 20; k++) { const t = k / 20, n = bend * 10 * t * t; P.push([x + Math.cos(a) * L * t - Math.sin(a) * n, y + Math.sin(a) * L * t + Math.cos(a) * n]); }
      _wrap((dx, dy) => {
        g.strokeStyle = _rgba(col, 0.5); g.lineWidth = 0.8; g.beginPath();
        for (let k = 1; k < 20; k++) { const [px, py] = P[k], t = k / 20, wl = Math.sin(t * Math.PI) * 8 + 1.5; for (const s of [-1, 1]) { const ba = a + s * 0.9 + bend * t; g.moveTo(px + dx, py + dy); g.lineTo(px + dx + Math.cos(ba) * wl, py + dy + Math.sin(ba) * wl); } }
        g.stroke(); g.strokeStyle = col; g.lineWidth = 1.4; _strokeP(g, P, dx, dy);
      });
    }
  },
  skull(g, C) { // kurukafa: kaydırılmış ızgarada küçük kafatasları
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S);
    const sk = (x, y) => {
      g.fillStyle = C.a; g.beginPath(); g.arc(x, y - 2, 6, 0, TAU); g.fill(); g.fillRect(x - 3.5, y + 2, 7, 4.5);
      g.fillStyle = C.m; for (const ex of [-2.4, 2.4]) { g.beginPath(); g.arc(x + ex, y - 2, 1.7, 0, TAU); g.fill(); }
      g.beginPath(); g.moveTo(x, y + 0.2); g.lineTo(x - 1, y + 2); g.lineTo(x + 1, y + 2); g.closePath(); g.fill();
      for (const tx of [-1.8, 0, 1.8]) g.fillRect(x + tx - 0.4, y + 4, 0.8, 2.5);
    };
    for (let y = 0; y < PAT_S; y += 32) for (let x = 0; x < PAT_S; x += 32) { sk(x + 8, y + 9); sk(x + 24, y + 25); }
  },
  runes(g, C, R) { // rünler: ızgarada çerçeveli, parlayan, rastgele çizgili semboller
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S); g.lineCap = 'round'; g.lineJoin = 'round';
    for (let y = 0; y < PAT_S; y += 32) for (let x = 0; x < PAT_S; x += 32) {
      const P = i => [x + 8 + (i % 3) * 8, y + 6 + Math.floor(i / 3) * 10], segs = []; let cur = Math.floor(R() * 9);
      for (let k = 0; k < 4; k++) { let nx = Math.floor(R() * 9); if (nx === cur) nx = (nx + 4) % 9; segs.push([cur, nx]); cur = R() < 0.6 ? nx : Math.floor(R() * 9); }
      for (const [w, col] of [[3.2, _rgba(C.a, 0.3)], [1.3, C.a]]) { g.strokeStyle = col; g.lineWidth = w; for (const [a, b] of segs) { const p = P(a), q = P(b); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); } }
      g.strokeStyle = _rgba(C.a, 0.25); g.lineWidth = 0.8; g.strokeRect(x + 3.5, y + 2.5, 25, 27);
    }
  },
  marble(g, C) { // mermer: türbülanslı koyu damarlar + ince parlak çizgiler (döşenen alan)
    const id = g.createImageData(PAT_S, PAT_S), d = id.data, m = hexRGB(C.m), k0 = hexRGB(C.d), a = hexRGB(C.a), w = TAU / PAT_S;
    for (let y = 0; y < PAT_S; y++) for (let x = 0; x < PAT_S; x++) {
      const t = Math.sin((x * 2 + y) * w) * 1.1 + Math.sin(y * w * 3 + 0.5) * 0.7 + Math.sin((x * 3 - y * 2) * w + 1.3) * 0.5 + Math.sin((x * 5 + y * 4) * w + 2) * 0.25;
      const vein = Math.pow(1 - Math.abs(Math.sin((x + y * 2) * w + t * 2.2)), 10), thin = Math.pow(1 - Math.abs(Math.sin((x * 2 - y) * w + t * 3)), 18), soft = 0.5 + 0.5 * Math.sin(t * 1.3), i4 = (y * PAT_S + x) * 4;
      for (let q = 0; q < 3; q++) { let v = lerp(m[q], k0[q], soft * 0.25); v = lerp(v, k0[q], vein * 0.8); v = lerp(v, a[q], thin * 0.6); d[i4 + q] = Math.round(255 * clamp(v, 0, 1)); }
      d[i4 + 3] = 255;
    }
    g.putImageData(id, 0, 0);
  },
  drip(g, C, R) { // boya damlası: üstteki boya şeridinden aşağı akan, uçları yuvarlak damlalar
    g.fillStyle = C.m; g.fillRect(0, 0, PAT_S, PAT_S);
    for (const [y0, col] of [[0, C.a], [64, C.x[0] || C.d]]) {
      g.fillStyle = col; g.fillRect(0, y0, PAT_S, 5);
      for (let i = 0; i < 9; i++) { const x = 6 + R() * 116, L = 8 + R() * 40, w = 2 + R() * 3; g.fillRect(x - w / 2, y0, w, L); g.beginPath(); g.arc(x, y0 + L, w * 0.8, 0, TAU); g.fill(); }
    }
  }
};
/* skinin desen tuvali (önbellekli) · willReadFrequently: tuval CPU belleğinde kalır, GPU sıfırlanınca boşalmaz */
const _PATC = {};
function patCanvas(sk) {
  if (!sk || !sk.pat || !PATGEN[sk.pat]) return null;
  const old = _PATC[sk.id];
  if (old) { try { if (old.getContext('2d').getImageData(0, 0, 1, 1).data[3]) return old; } catch (e) { return old; } } // desenler opak: köşe saydamsa tuval boşalmış, yeniden üret
  const cv = document.createElement('canvas'); cv.width = cv.height = PAT_S;
  const pk = sk.pk || sk.c, g = cv.getContext('2d', { willReadFrequently: true }), C = { m: pk[0], d: pk[1], a: pk[2], x: sk.pc || [] };
  try { PATGEN[sk.pat](g, C, _prng(_hashStr(sk.id + sk.pat))); } catch (e) { g.fillStyle = sk.c[0]; g.fillRect(0, 0, PAT_S, PAT_S); }
  return (_PATC[sk.id] = cv);
}
/* desenin akış kayması (döşeme birimi) */
function patFlow(sk, t) { return sk && sk.flow ? [((t * sk.flow[0]) % 1 + 1) % 1, ((t * sk.flow[1]) % 1 + 1) % 1] : null; }
Object.assign(EN_FRAG, {
  'Dijital kamuflaj': 'Digital camo', 'Kamuflaj': 'Camo', 'Dalga deseni': 'Wave pattern', 'Çiçek deseni': 'Flower pattern', 'Şeritli': 'Striped', 'Fırçalı metal': 'Brushed metal',
  'Çatlak deseni': 'Crack pattern', 'Pul deseni': 'Scale pattern', 'Sıçrama deseni': 'Splatter pattern', 'Neon ızgara': 'Neon grid', 'Şimşek deseni': 'Lightning pattern',
  'Devre deseni': 'Circuit pattern', 'Varak deseni': 'Gold leaf', 'Damask deseni': 'Damask pattern', 'Karbon örgü': 'Carbon weave', 'Pas deseni': 'Rust pattern', 'Petek deseni': 'Honeycomb',
  'Kesme taş': 'Cut gem', 'Aurora deseni': 'Aurora pattern', 'Duman deseni': 'Smoke pattern', 'Plazma deseni': 'Plasma pattern', 'Tehlike şeridi': 'Hazard stripes',
  'Alev deseni': 'Flame pattern', 'Yıldızlı': 'Starry', 'Kar tanesi': 'Snowflakes', 'Kaplan deseni': 'Tiger pattern',
  'İnce çizgili': 'Pinstripe', 'Kum tepesi': 'Dune ripples', 'Kırık kamuflaj': 'Splinter camo', 'Rüzgâr deseni': 'Wind streaks', 'Cam kırığı': 'Shattered glass',
  'Lav kabuğu': 'Lava crust', 'Kor deseni': 'Embers', 'Pençe izi': 'Claw marks', 'Kabarcık deseni': 'Bubbles', 'Bozulma deseni': 'Glitch pattern', 'Art deco': 'Art deco',
  'Mercan deseni': 'Coral pattern', 'Prizma deseni': 'Prism pattern', 'Basamak kesim': 'Step cut', 'Gül kesim': 'Rose cut', 'Jeot deseni': 'Geode pattern',
  'Girdap deseni': 'Vortex pattern', 'Takımyıldız': 'Constellations', 'Güneş ışını': 'Sunburst',
  'Rugby şeridi': 'Rugby stripes', 'Zikzak': 'Chevron', 'Dama deseni': 'Checkerboard', 'Baklava deseni': 'Argyle', 'Ekose': 'Plaid', 'Puantiye': 'Polka dots',
  'Zebra deseni': 'Zebra pattern', 'Leopar deseni': 'Leopard pattern', 'Balıksırtı': 'Herringbone', 'Tuğla deseni': 'Brick pattern', 'Sepet örgü': 'Basket weave',
  'Topoğrafya': 'Topographic', 'Labirent': 'Maze', 'Kilim deseni': 'Kilim pattern', 'Hedef halkaları': 'Target rings', 'Raster nokta': 'Halftone',
  'Kapitone': 'Quilted', 'Tüy deseni': 'Feathers', 'Kurukafa': 'Skulls', 'Rün deseni': 'Runes', 'Mermer': 'Marble', 'Boya damlası': 'Paint drips', ' · akan': ' · flowing', ' · ışıklı': ' · glowing', ' · gökkuşağı': ' · rainbow', 'Düz renk': 'Solid color'
});
try { _EN_RE = null; _EN_CACHE.clear(); } catch (e) { }
