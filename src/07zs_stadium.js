/* =====================================================================
   07zs · STADYUM (çizim): iki katlı tribün çanağı, binlerce seyirci, çatı + projektörler, kaleler, saha çizgileri, reklam panoları, orta bloğun
        üstünde dört yüzlü skor küpü, tünellerin tavanı. Yalnızca görsel: çarpışma, görüş ve mermi değişmez (kurallar 01h).
        Seyirci: 1024 × 512 resim (32 kişi × 2 poz: elleri aşağıda / havada, ağzı açık); tribün 24 dilim × 2 gruba bölünür, her grup şarkının
        vuruşuyla zıplar (CROWD.vis, 02x), gol sesinde hepsi ayağa kalkar, raunt sonunda Meksika dalgası döner. Dokunmatikte seyirci ikişerli
        (yarı köşe), DÜŞÜK grafikte tribün tek dokulu eğimdir (birkaç dörtgen). Gece: projektörler + telefon ışıkları.
   ===================================================================== */
const STD = { map: -1, gfx: '', tex: {}, sc: null, sg: '', st: 0, en: 0.3, y: new Float32Array(48), fl: [] };
const ST_NS = 24, ST_LOW = { d: 14, n: 13, w: 46, h: 28 }, ST_UP = { d: 650, n: 12, w: 44, h: 38, y: 610 }; // alt / üst tribün: başlangıç, sıra, sıra derinliği, yükselişi
Object.assign(CHUNKED, { stBowl: 0, stRoof: 0, stAd: 0, stLed: 0, stLine: 0 });
const stRect = () => ({ x0: STP.x0 * TILE, z0: STP.y0 * TILE, x1: (STP.x1 + 1) * TILE, z1: (STP.y1 + 1) * TILE });
/* çanağın d uzaklığındaki halkası: [x, z, dışa normal x, z, çevre konumu 0..1] */
function stRing(d, nl, ns, na) {
  const r = stRect(), L = r.x1 - r.x0, H = r.z1 - r.z0, P = 2 * (L + H), o = [], side = (ax, az, bx, bz, nx, nz, n, s0, len) => { for (let i = 0; i <= n; i++) { const k = i / n; o.push([ax + (bx - ax) * k + nx * d, az + (bz - az) * k + nz * d, nx, nz, (s0 + len * k) / P]); } },
    arc = (cx, cz, a0, s) => { for (let i = 1; i < na; i++) { const a = a0 + i / na * Math.PI / 2, c = Math.cos(a), q = Math.sin(a); o.push([cx + c * d, cz + q * d, c, q, s / P]); } };
  side(r.x0, r.z0, r.x1, r.z0, 0, -1, nl, 0, L); arc(r.x1, r.z0, -Math.PI / 2, L); side(r.x1, r.z0, r.x1, r.z1, 1, 0, ns, L, H); arc(r.x1, r.z1, 0, L + H);
  side(r.x1, r.z1, r.x0, r.z1, 0, 1, nl, L + H, L); arc(r.x0, r.z1, Math.PI / 2, 2 * L + H); side(r.x0, r.z1, r.x0, r.z0, -1, 0, ns, 2 * L + H, H); arc(r.x0, r.z0, Math.PI, P); o.push(o[0].slice(0, 4).concat([1])); return o;
}
/* iki halka arasında şerit: A (y0) içte / altta, B (y1) dışta / üstte; n: düşey bileşen (1 üst, -1 alt, 0: içe bakan duvar) */
function stBand(g, A, y0, B, y1, n, c, o = {}) {
  let u = 0; for (let i = 0; i + 1 < A.length; i++) {
    const a = A[i], b = A[i + 1], p = B[i], q = B[i + 1], k = typeof c === 'function' ? c(i) : c, N = n ? [0, n, 0] : [-(a[2] + b[2]) / 2, 0, -(a[3] + b[3]) / 2]; if (o.out) for (const j of [0, 2]) N[j] = -N[j];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u1 = u + L / (o.len || 100);
    gquad(g, [a[0], y0, a[1]], [b[0], y0, b[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], N, k, o.c1 || k, [u, o.v || 1, u1, o.v || 1, u1, 0, u, 0]); u = u1;
  }
}
function stUp(name, g, pad) { // tek parça + görüş kutusu (yukarı zıplama payı)
  mkMesh(name, GB()); const gl = GLX.gl, V = g.v; if (!V.length) return; let b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let i = 0; i < V.length; i += 11) for (let j = 0; j < 3; j++) { const v = V[i + j]; if (v < b[j]) b[j] = v; if (v > b[j + 3]) b[j + 3] = v; }
  const B = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, B); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); b[4] += pad || 0; GLX.meshes[name] = { ch: [{ b: B, n: V.length / 11, bb: b }], n: V.length / 11, far: 0 };
}

/* ---------- dokular ---------- */
const ST_SKIN = ['#f1c7a3', '#e0a981', '#c98d62', '#a56d45', '#7c4e30', '#f6d5b8'], ST_HAIR = ['#1b1512', '#3a2417', '#6b4526', '#c69a4a', '#2a2a2e', '#8c3b22'];
/* i: 0–11 kırmızı tribün, 12–23 turkuaz tribün, 24–31 tarafsız */
function stFan(c, x, y, i, up) {
  const rnd = k => _rnd(i * 7.13 + k * 3.7), skin = ST_SKIN[(rnd(1) * 6) | 0], hair = ST_HAIR[(rnd(2) * 6) | 0], G = i < 12 ? 0 : i < 24 ? 1 : 2, sh = G === 0 ? ['#d8343f', '#b3222e', '#f3f0ea'][(rnd(3) * 2.4) | 0] : G === 1 ? ['#14a89b', '#0d7f86', '#f3f0ea'][(rnd(3) * 2.4) | 0] : ['#2c3e66', '#f5c451', '#5b6470', '#7b4aa0', '#e8e6e0'][(rnd(3) * 5) | 0], tr = G === 0 ? '#ffe9d0' : G === 1 ? '#f5c451' : '#ffffff', w = 15 + rnd(4) * 4, hy = 40 + rnd(5) * 6;
  c.save(); c.translate(x + 32, y); c.lineCap = 'round'; c.lineJoin = 'round';
  const arm = (pts, col, lw) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(pts[0], pts[1]); for (let k = 2; k < pts.length; k += 2) c.lineTo(pts[k], pts[k + 1]); c.stroke(); };
  const Y = hy + 18; // omuz
  if (up) for (const s of [-1, 1]) { const ex = s * (w + 7), hx = s * (w - 1 + rnd(6) * 8), hh = 6 + rnd(7 + s) * 8; arm([s * (w - 3), Y + 4, ex, Y - 14, hx, hh + 6], skin, 7); arm([s * (w - 3), Y + 4, ex, Y - 12], sh, 10); }
  c.fillStyle = sh; c.beginPath(); c.moveTo(-w, Y + 6); c.quadraticCurveTo(-w, Y - 4, -7, Y - 5); c.lineTo(7, Y - 5); c.quadraticCurveTo(w, Y - 4, w, Y + 6); c.lineTo(w - 2, 128); c.lineTo(-w + 2, 128); c.fill(); c.fillStyle = 'rgba(0,0,0,0.16)'; c.fillRect(-w + 2, 108, 2 * w - 4, 20);
  if (rnd(8) < 0.45) { c.fillStyle = tr; c.fillRect(-w + 1, Y + 18, 2 * w - 2, 7); } else if (rnd(8) < 0.7) { c.fillStyle = tr; c.font = 'bold 22px sans-serif'; c.textAlign = 'center'; c.fillText(String(1 + ((rnd(9) * 11) | 0)), 0, Y + 34); }
  if (!up) { for (const s of [-1, 1]) { arm([s * (w - 2), Y + 5, s * (w + 1), Y + 26, s * 5, Y + 22], sh, 9); arm([s * 9, Y + 23, s * 3, Y + 18], skin, 7); } }
  c.fillStyle = skin; c.fillRect(-4, hy + 8, 8, 8); c.beginPath(); c.ellipse(0, hy, 10.5, 12.5, 0, 0, TAU); c.fill();
  c.fillStyle = hair; c.beginPath(); c.arc(0, hy - 3, 11.5, Math.PI, 0); if (rnd(10) < 0.35) { c.lineTo(12, hy + 12); c.lineTo(8, hy + 2); c.lineTo(-8, hy + 2); c.lineTo(-12, hy + 12); } else c.quadraticCurveTo(0, hy - 9, -11.5, hy - 3); c.fill();
  if (rnd(11) < 0.3) { c.fillStyle = G === 2 ? '#f5c451' : sh; c.beginPath(); c.arc(0, hy - 5, 12, Math.PI, 0); c.fill(); c.fillRect(-2, hy - 7, 17, 4); } // şapka
  c.fillStyle = '#1a1210'; c.fillRect(-5.5, hy - 1, 3, 3); c.fillRect(2.5, hy - 1, 3, 3); if (G < 2 && rnd(12) < 0.4) { c.fillStyle = G ? '#14c9b8' : '#e8424e'; c.fillRect(-9, hy + 3, 5, 3); c.fillRect(4, hy + 3, 5, 3); } // yüz boyası
  c.fillStyle = '#4a1512'; c.beginPath(); c.ellipse(0, hy + 6.5, up ? 4.6 : 3.4, up ? 5 : 1.8, 0, 0, TAU); c.fill();
  if (rnd(13) < 0.34) { const a = G === 1 ? '#14a89b' : '#d8343f', b = '#fff5e0'; if (up) { for (let k = 0; k < 6; k++) { c.fillStyle = k & 1 ? b : a; c.fillRect(-27 + k * 9, 3 + Math.abs(k - 2.5) * 1.3, 9, 11); } } else for (let k = 0; k < 4; k++) { c.fillStyle = k & 1 ? b : a; c.fillRect(-12 + k * 6, hy + 11, 6, 7); } } // atkı
  c.restore();
}
/* reklam panoları (kurmaca): [yazı, zemin, yazı rengi] */
const ST_ADS = [['NOVA', '#0c1422', '#1ee3cf'], ['OZN STUDIOS', '#f5c451', '#14202e'], ['METEOR', '#2a1248', '#ffb13d'], ['GEMS', '#0d6f8c', '#e9fbff'], ['PLAZA', '#e9edf2', '#1b3a72'], ['NOVA', '#d8343f', '#ffffff'], ['PONG', '#101010', '#7dff9a'], ['★ FINAL ★', '#1b3a72', '#f5c451'],
  ['KOPYA COLA', '#b3131f', '#ffffff'], ['40.001', '#1a1d22', '#ff5a68'], ['NOVA CUP', '#14a89b', '#ffffff'], ['OZN', '#111a2c', '#ffffff'], ['GEMS', '#5b2c91', '#ffe07a'], ['TV · 8', '#e9edf2', '#d8343f'], ['NOVA', '#f1f3f6', '#14202e'], ['EARTH', '#1f6b34', '#ffffff']];
function stTextures() {
  const T = STD.tex, gl = GLX.gl; for (const k in T) if (k !== 'sc') { try { gl.deleteTexture(T[k]); } catch (e) { } delete T[k]; }
  const fans = canvasOf(1024, 512, c => { for (let i = 0; i < 32; i++) for (const u of [0, 1]) stFan(c, (i % 16) * 64, (u * 2 + (i >> 4)) * 128, i, u === 1); }); T.fan = mkTex(fans, false);
  T.low = mkTex(canvasOf(512, 512, c => { c.fillStyle = '#23304a'; c.fillRect(0, 0, 512, 512); for (let r = 0; r < 8; r++) { c.fillStyle = r & 1 ? '#1d2940' : '#2a3a5c'; c.fillRect(0, r * 64, 512, 64); for (let k = 0; k < 11; k++) { const i = (_rnd(r * 5.1 + k * 2.3) * 32) | 0, u = _rnd(r + k * 7.7) < 0.4 ? 1 : 0; c.drawImage(fans, (i % 16) * 64, (u * 2 + (i >> 4)) * 128, 64, 128, k * 46.5 + (r & 1) * 12, r * 64 - 34, 52, 104); } } }), true);
  T.ad = mkTex(canvasOf(1024, 512, c => ST_ADS.forEach(([s, bg, fg], i) => { const x = (i % 4) * 256, y = (i >> 2) * 128; c.fillStyle = '#0a0d12'; c.fillRect(x, y, 256, 128); c.fillStyle = bg; c.fillRect(x + 5, y + 5, 246, 118); const g = c.createLinearGradient(0, y, 0, y + 128); g.addColorStop(0, 'rgba(255,255,255,0.2)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,0.25)'); c.fillStyle = g; c.fillRect(x + 5, y + 5, 246, 118); c.fillStyle = fg; c.fillRect(x + 22, y + 100, 212, 6); c.font = '900 64px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x + 128, y + 58, 214); })), false);
  T.led = mkTex(canvasOf(2048, 64, c => { c.fillStyle = '#05070c'; c.fillRect(0, 0, 2048, 64); c.font = '900 42px ' + FONT; c.textBaseline = 'middle'; const W0 = [['NOVA', '#1ee3cf'], ['★', '#f5c451'], [L2('HOŞ GELDİN DÜNYA', 'HELLO EARTH'), '#ffffff'], ['★', '#f5c451'], ['OZN STUDIOS', '#ffb13d'], ['★', '#f5c451'], [L2('SON DÜDÜK DEĞİL', 'NOT THE LAST WHISTLE'), '#ff6a78'], ['★', '#f5c451']]; let tot = 0; for (const q of W0) { q[2] = c.measureText(q[0]).width; tot += q[2]; } const gap = Math.max(16, (2048 - tot) / W0.length), k = Math.min(1, (2048 - gap * W0.length) / tot); let x = gap / 2; for (const [s, col, w] of W0) { c.fillStyle = col; c.fillText(s, x, 34, w * k); x += w * k + gap; } c.fillStyle = 'rgba(0,0,0,0.32)'; for (let q = 0; q < 2048; q += 4) c.fillRect(q, 0, 1, 64); for (let q = 0; q < 64; q += 4) c.fillRect(0, q, 2048, 1); }), true);
  T.net = mkTex(canvasOf(128, 128, c => { c.clearRect(0, 0, 128, 128); c.strokeStyle = '#ffffff'; c.lineWidth = 5; for (let i = 0; i <= 128; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 128); c.moveTo(0, i); c.lineTo(128, i); c.stroke(); } }), true);
  T.flag = mkTex(canvasOf(512, 128, c => [['#d8343f', '#ffffff', 'A'], ['#14a89b', '#ffffff', 'B'], ['#f5c451', '#14202e', 'NOVA'], ['#1b3a72', '#f5c451', '★']].forEach(([a, b, s], i) => { const x = i * 128; c.fillStyle = a; c.fillRect(x, 0, 128, 128); c.fillStyle = b; if (i < 2) c.fillRect(x, 48, 128, 32); c.font = '900 ' + (s.length > 1 ? 40 : 78) + 'px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; if (i < 2) { c.fillStyle = a; c.beginPath(); c.arc(x + 64, 64, 34, 0, TAU); c.fill(); c.fillStyle = b; c.font = '900 50px ' + FONT; } c.fillText(s, x + 64, 68, 110); })), false);
}

/* ---------- kuruluş ---------- */
function stdReset() { STD.map = -1; if (!stOn() && STD.tex.fan) for (const n of ['stBowl', 'stRoof', 'stRoofE', 'stCeil', 'stCeilE', 'stLine', 'stLed', 'stAd', 'stGoal', 'stNet', 'stCube', 'stScr', 'stLow', 'stPh0', 'stPh1'].concat(...Array.from({ length: ST_NS }, (_, i) => ['stC' + i + '_0', 'stC' + i + '_1']))) mkMesh(n, GB()); }
function stBuild() {
  STD.map = CUR_MAP; STD.gfx = SETTINGS.gfx; STD.sg = ''; stTextures(); const low = SETTINGS.gfx === 'low', r = stRect(), cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2, H = WALL_H, R = mulberry(strHash('stadyum:seyirci')), wh = [0.92, 0.94, 0.96];
  const nl = 12, ns = 8, na = 6, ring = d => stRing(d, nl, ns, na), seat = [[0.16, 0.28, 0.52], [0.2, 0.34, 0.6]], conc = [0.5, 0.53, 0.57];
  // ---- tribün basamakları ----
  let g = GB(); const rows = []; const tier = (T, y0) => { let y = y0; for (let i = 0; i < T.n; i++) { const A = ring(T.d + i * T.w), B = ring(T.d + (i + 1) * T.w); rows.push([T.d + (i + 0.55) * T.w, y, T === ST_UP ? 1 : 0, i]); if (!low) { stBand(g, A, y, B, y, 1, k => (k % 5 === 2 ? conc : seat[(k >> 1) & 1])); stBand(g, B, y, B, y + T.h, 0, conc.map(v => v * 0.75)); } y += T.h; } return y; };
  const A0 = ring(2); stBand(g, A0, H - 2, A0, H + 16, 0, wh); stBand(g, A0, H + 16, ring(ST_LOW.d), H + 16, 1, wh); // korkuluk
  const yl = tier(ST_LOW, H + 16), B0 = ring(ST_UP.d - 10); stBand(g, B0, yl - 40, B0, ST_UP.y + 8, 0, [0.16, 0.2, 0.3]); stBand(g, ring(ST_LOW.d + ST_LOW.n * ST_LOW.w), yl, B0, yl, 1, conc); stBand(g, B0, ST_UP.y + 8, ring(ST_UP.d), ST_UP.y, 1, wh);
  const yu = tier(ST_UP, ST_UP.y), dB = ST_UP.d + ST_UP.n * ST_UP.w + 30, W0 = ring(dB); stBand(g, ring(dB - 30), yu, W0, yu, 1, conc); stBand(g, W0, yu - 40, W0, 1400, 0, [0.13, 0.16, 0.23]); { const F = ring(dB + 6), fc = [0.62, 0.66, 0.72], inM = q => q[0] > -20 && q[0] < WW + 20 && q[1] > -20 && q[1] < WH + 20; stBand(g, F, H + 1, F, 1400, 0, fc, { out: 1 }); for (let i = 0; i + 1 < F.length; i++) { const a = F[i], b = F[i + 1]; if (!inM(a) && !inM(b)) gquad(g, [a[0], -1, a[1]], [b[0], -1, b[1]], [b[0], H + 1, b[1]], [a[0], H + 1, a[1]], [a[2], 0, a[3]], fc); } } // dış cephe: tünellerin içinden geçmez
  // iki kat arasında koridor ağızları (koyu) + üst duvarda pencereler
  for (const d of [[ST_UP.d - 11.5, yl + 8, yl + 74], [dB - 1.5, yu + 20, yu + 110]]) { const q = ring(d[0]); for (let i = 0; i + 1 < q.length; i += 2) { const a = q[i], b = q[i + 1], k0 = 0.3, k1 = 0.7, p = k => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], A = p(k0), B = p(k1); gquad(g, [A[0], d[1], A[1]], [B[0], d[1], B[1]], [B[0], d[2], B[1]], [A[0], d[2], A[1]], [-a[2], 0, -a[3]], [0.05, 0.06, 0.09]); } }
  mkMesh('stBowl', g);
  // ---- çatı: içe uzanan halka + direkler + projektör şeridi ----
  g = GB(); const e = GB(), ri = ring(420), ro = ring(dB + 40); stBand(g, ri, 1270, ro, 1400, 1, [0.8, 0.84, 0.9]); stBand(g, ri, 1252, ro, 1382, -1, [0.34, 0.4, 0.52]); stBand(g, ri, 1240, ri, 1282, 0, wh); stBand(g, ro, 1382, ro, 1410, 0, wh, { out: 1 });
  if (!low) for (let i = 0; i < ro.length - 1; i += 2) { const a = ri[i], b = ro[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); gAppend(g, 'box', (a[0] + b[0]) / 2, 1308, (a[1] + b[1]) / 2, Math.atan2(b[1] - a[1], b[0] - a[0]), l, 16, 14, [0.72, 0.76, 0.82], Math.atan2(130, l)); const c = W0[i]; gAppend(g, 'box', c[0] - c[2] * 8, (H + 1400) / 2, c[1] - c[3] * 8, 0, 22, 1398 - H, 22, [0.6, 0.64, 0.7]); }
  mkMesh('stRoof', g);
  { const q = stRing(428, 20, 12, 6); for (let i = 0; i + 1 < q.length; i++) { const a = q[i], b = q[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 40) continue; const A = Math.atan2(b[1] - a[1], b[0] - a[0]); for (const k of l > 260 ? [0.28, 0.72] : [0.5]) gAppend(e, 'box', a[0] + (b[0] - a[0]) * k, 1243, a[1] + (b[1] - a[1]) * k, A, Math.min(110, l * 0.4), 14, 26, [1, 1, 0.95]); } } mkMesh('stRoofE', e);
  // ---- tribünün altı: tavan + lambalar ----
  g = GB(); const el = GB(), cq = (x0, z0, x1, z1) => { gquad(g, [x0, H + 0.6, z0], [x1, H + 0.6, z0], [x1, H + 0.6, z1], [x0, H + 0.6, z1], [0, -1, 0], [0.5, 0.54, 0.6]); }; cq(0, 0, WW, r.z0); cq(0, r.z1, WW, WH); cq(0, r.z0, r.x0, r.z1); cq(r.x1, r.z0, WW, r.z1);
  for (let y = 2; y < MH - 1; y += 3) for (let x = 2; x < MW - 1; x++) { if (stPitch(x, y) || tileAt(x, y) === T_WALL || tileAt(x - 1, y) === T_WALL || x % 4 !== 2 && x % 4 !== 1 || (x < MW / 2 ? x % 4 === 1 : x % 4 === 2)) continue; gAppend(el, 'box', (x + 0.5) * TILE, H - 2, (y + 0.5) * TILE, 0, 62, 4, 12, [1, 0.98, 0.9]); }
  mkMesh('stCeil', g); mkMesh('stCeilE', el);
  // ---- saha çizgileri ----
  g = GB(); const LC = [0.95, 0.97, 0.95], ln = (x0, z0, x1, z1, w = 9) => { const a = Math.atan2(z1 - z0, x1 - x0), px = -Math.sin(a) * w / 2, pz = Math.cos(a) * w / 2, h = 0.75; gquad(g, [x0 + px, h, z0 + pz], [x1 + px, h, z1 + pz], [x1 - px, h, z1 - pz], [x0 - px, h, z0 - pz], [0, 1, 0], LC); }, arc = (x, z, R0, a0, a1, n) => { for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n; ln(x + Math.cos(a) * R0, z + Math.sin(a) * R0, x + Math.cos(b) * R0, z + Math.sin(b) * R0); } };
  const ux = (r.x1 - r.x0) / 105, uz = (r.z1 - r.z0) / 68, tz0 = r.z0 + 70, tz1 = r.z1 - 70, gx = 8; ln(r.x0 + gx, tz0, r.x1 - gx, tz0); ln(r.x0 + gx, tz1, r.x1 - gx, tz1); ln(cx, tz0, cx, tz1); arc(cx, cz, 9.15 * ux, 0, TAU, 56);
  for (const s of [1, -1]) { const X = s > 0 ? r.x0 + gx : r.x1 - gx, bx = s > 0 ? (STP.x0 + STP.bx) * TILE + 9 : r.x1 - STP.bx * TILE - 9, z0 = STP.by0 * TILE - 9, z1 = (STP.by1 + 1) * TILE + 9, gx1 = X + s * 5.5 * ux, gz = 9.16 * uz, sp = X + s * 11 * ux, R0 = 9.15 * ux, th = Math.acos(Math.min(1, Math.abs(bx - sp) / R0));
    ln(X, tz0, X, tz1); ln(X, z0, bx, z0); ln(bx, z0, bx, z1); ln(bx, z1, X, z1); ln(X, cz - gz, gx1, cz - gz); ln(gx1, cz - gz, gx1, cz + gz); ln(gx1, cz + gz, X, cz + gz); arc(sp, cz, R0, s > 0 ? -th : Math.PI - th, s > 0 ? th : Math.PI + th, 14); gAppend(g, 'disc', sp, 0.8, cz, 0, 22, 1, 22, LC);
    for (const [z, a] of [[tz0, s > 0 ? 0 : Math.PI / 2], [tz1, s > 0 ? -Math.PI / 2 : Math.PI]]) arc(X, z, 70, a, a + Math.PI / 2, 6); }
  mkMesh('stLine', g);
  // ---- sahaya bakan duvarlar: kenarda akan LED şerit, engellerde reklam panoları ----
  g = GB(); const ad = GB(), isW = (x, y) => tileAt(x, y) === T_WALL; let na0 = 0;
  for (const [nx, nz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const rx = nz, rz = -nx, Amax = nx ? MW : MH, Bmax = nx ? MH : MW; for (let a = 0; a < Amax; a++) { let s = -1; for (let b = 0; b <= Bmax; b++) { const x = nx ? a : b, y = nx ? b : a, on = b < Bmax && isW(x, y) && stPitch(x + nx, y + nz) && !isW(x + nx, y + nz) && !CAMMASK[(y + nz) * MW + x + nx]; if (on) { if (s < 0) s = b; continue; } if (s < 0) continue;
      const L = b - s, per = nx ? !stPitch(a, s) : !stPitch(s, a), P = (t, h, d) => { const f = (nx ? a + (nx > 0 ? 1 : 0) : a + (nz > 0 ? 1 : 0)) * TILE, q = t * TILE; return nx ? [f + nx * d, h, q] : [q, h, f + nz * d]; }, t0 = rx + rz > 0 ? s : b, dir = rx + rz > 0 ? 1 : -1;
      if (per) { const u0 = (dir > 0 ? s : -b) * TILE / 1408, u1 = u0 + L * TILE / 1408; gquad(g, P(t0, 14, 2.4), P(t0 + dir * L, 14, 2.4), P(t0 + dir * L, 58, 2.4), P(t0, 58, 2.4), [nx, 0, nz], [1, 1, 1], null, [u0, 1, u1, 1, u1, 0, u0, 0]); }
      else { const n = Math.max(1, Math.round(L / 2)), w = L / n; for (let i = 0; i < n; i++) { const c = L < 2 ? 11 : (na0++ * 5 + (L > 3 ? i : 0)) % 16, u = (c % 4) / 4 + 0.002, v = (c >> 2) / 4 + 0.004, A = t0 + dir * (w * i + 0.03), B = t0 + dir * (w * (i + 1) - 0.03); gquad(ad, P(A, 16, 2.2), P(B, 16, 2.2), P(B, 106, 2.2), P(A, 106, 2.2), [nx, 0, nz], [1, 1, 1], null, [u, v + 0.242, u + 0.246, v + 0.242, u + 0.246, v, u, v]); } } s = -1; } } }
  stBand(g, ring(ST_UP.d - 14), ST_UP.y - 62, ring(ST_UP.d - 14), ST_UP.y - 4, 0, [1, 1, 1], { len: 1856 }); mkMesh('stLed', g); mkMesh('stAd', ad);
  // ---- kaleler + köşe bayrakları + tünel kapısı ----
  g = GB(); const nt = GB(), zA = STP.gy * TILE, zB = (STP.gy + STP.gh) * TILE, zt = 102; for (const s of [1, -1]) { const X = s > 0 ? r.x0 : r.x1, fx = X + s * 7, bk = X - s * 236; for (const z of [zA + 3, zB - 3]) gAppend(g, 'pcyl', fx, zt / 2, z, 0, 11, zt, 11, wh); gAppend(g, 'box', fx, zt, cz, 0, 11, 11, zB - zA + 5, wh);
    const N = (a, b, c, d, n, w, h) => gquad(nt, a, b, c, d, n, [1, 1, 1], null, [0, h, w, h, w, 0, 0, 0]), wz = (zB - zA) / 80; N([bk, 0, zA + 4], [bk, 0, zB - 4], [bk, 92, zB - 4], [bk, 92, zA + 4], [s, 0, 0], wz, 1.15); N([fx, zt, zA + 4], [fx, zt, zB - 4], [bk, 92, zB - 4], [bk, 92, zA + 4], [0, 1, 0], wz, 3); for (const z of [zA + 4, zB - 4]) N([fx, 0, z], [bk, 0, z], [bk, 92, z], [fx, zt, z], [0, 0, z < cz ? 1 : -1], 3, 1.2);
    for (const z of [tz0, tz1]) { const X1 = X + s * gx; gAppend(g, 'cylLo', X1, 36, z, 0, 3.4, 72, 3.4, [0.95, 0.85, 0.3]); gquad(g, [X1, 52, z], [X1 + s * 26, 55, z + 3], [X1 + s * 26, 68, z + 3], [X1, 71, z], [0, 0, 1], s > 0 ? [0.86, 0.2, 0.25] : [0.1, 0.68, 0.62]); } }
  for (const [x0, x1, z, col] of [[46, 52, r.z1, [0.85, 0.2, 0.25]], [42, 45, r.z0, [0.1, 0.68, 0.62]], [53, 56, r.z0, [0.1, 0.68, 0.62]]]) { const s = z === r.z1 ? -1 : 1; gAppend(g, 'box', (x0 + x1) / 2 * TILE, 110, z + s * 4, 0, (x1 - x0) * TILE + 30, 18, 8, col); }
  mkMesh('stGoal', g); mkMesh('stNet', nt);
  // ---- skor küpü: orta bloğun üstünde (kolonlar, kasa) ----
  g = GB(); const cw = 300, q = cw - 26; for (const a of [-1, 1]) for (const b of [-1, 1]) gAppend(g, 'box', cx + a * (q - 30), (H + 250) / 2 + H / 2, cz + b * (q - 30), 0, 22, 250, 22, [0.5, 0.54, 0.6]); gAppend(g, 'box', cx, 220, cz, 0, cw * 2 + 14, 16, cw * 2 + 14, [0.14, 0.17, 0.22]); gAppend(g, 'box', cx, 506, cz, 0, cw * 2 + 14, 16, cw * 2 + 14, [0.14, 0.17, 0.22]); gAppend(g, 'box', cx, 363, cz, 0, cw * 2 - 4, 270, cw * 2 - 4, [0.06, 0.07, 0.1]); mkMesh('stCube', g);
  g = GB(); for (const [nx, nz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const rx = nz, rz = -nx, P = (k, h) => [cx + nx * cw + rx * k * cw, h, cz + nz * cw + rz * k * cw]; gquad(g, P(-1, 230), P(1, 230), P(1, 497), P(-1, 497), [nx, 0, nz], [1, 1, 1], null, [0, 1, 1, 1, 1, 0, 0, 0]); } stUp('stScr', g);
  // ---- SEYİRCİ ----
  const S0 = []; for (let i = 0; i < ST_NS * 2; i++) S0.push(GB()); const pair = IS_TOUCH, ph = [GB(), GB()]; STD.fl = []; STD.n = 0;
  if (low) { g = GB(); for (const T of [[ST_LOW, H + 16], [ST_UP, ST_UP.y]]) stBand(g, ring(T[0].d), T[1] + 20, ring(T[0].d + T[0].n * T[0].w), T[1] + T[0].n * T[0].h + 20, 1, [1, 1, 1], { len: 330, v: 3 }); mkMesh('stLow', g); }
  else {
    mkMesh('stLow', GB()); const L = r.x1 - r.x0, D = r.z1 - r.z0, P0 = 2 * (L + D), sp = pair ? 92 : 46, put = (x, z, nx, nz, s, y, k) => { // nx, nz: sahaya bakan yön
      const f = clamp((x - r.x0) / L, 0, 1), u = R(); let c = u < 0.16 ? 24 + ((R() * 8) | 0) : R() < f * f * (3 - 2 * f) ? 12 + ((R() * 12) | 0) : (R() * 12) | 0; if (pair && c % 16 === 15) c--; const w = pair ? 88 : 44 * (0.94 + R() * 0.12), h = 88 * (0.93 + R() * 0.14), rx = nz * w / 2, rz = -nx * w / 2, b = (k ? 0.8 : 0.96) * (0.86 + R() * 0.2), C = [b, b, b], G = S0[Math.min(ST_NS - 1, (s * ST_NS) | 0) * 2 + (R() < 0.5 ? 0 : 1)], u0 = (c % 16) / 16 + 0.0012, v0 = (c >> 4) / 4 + 0.002, uw = (pair ? 2 : 1) / 16 - 0.0024, n = [nx * 0.45, 0.8, nz * 0.45];
      gquad(G, [x - rx, y - 8, z - rz], [x + rx, y - 8, z + rz], [x + rx, y - 8 + h, z + rz], [x - rx, y - 8 + h, z - rz], n, C, null, [u0, v0 + 0.245, u0 + uw, v0 + 0.245, u0 + uw, v0, u0, v0]); STD.n += pair ? 2 : 1;
      if (R() < 0.05) { const q = ph[R() < 0.5 ? 0 : 1], X = x + nx * 14, Z = z + nz * 14, o = 2.6; gquad(q, [X - nz * o, y + 66, Z + nx * o], [X + nz * o, y + 66, Z - nx * o], [X + nz * o, y + 71, Z - nx * o], [X - nz * o, y + 71, Z + nx * o], [nx, 0, nz], [1, 0.97, 0.85]); } };
    const line = (ax, az, dx, dz, len, nx, nz, s0, y, k) => { for (let t = sp / 2 + R() * 10; t < len - sp / 3; t += sp) { if (((t + 40) % 640) < 74 || R() < 0.04) continue; const j = (R() - 0.5) * 8; put(ax + dx * (t + j), az + dz * (t + j), nx, nz, (s0 + t) / P0, y, k); } };
    for (const [d, y, k] of rows) { line(r.x0, r.z0 - d, 1, 0, L, 0, 1, 0, y, k); line(r.x1 + d, r.z0, 0, 1, D, -1, 0, L, y, k); line(r.x1, r.z1 + d, -1, 0, L, 0, -1, L + D, y, k); line(r.x0 - d, r.z1, 0, -1, D, 1, 0, 2 * L + D, y, k);
      for (const [x, z, a, s] of [[r.x1, r.z0, -Math.PI / 2, L], [r.x1, r.z1, 0, L + D], [r.x0, r.z1, Math.PI / 2, 2 * L + D], [r.x0, r.z0, Math.PI, P0 - 1]]) { const n = Math.floor(d * Math.PI / 2 / sp); for (let i = 0; i < n; i++) { if (R() < 0.05) continue; const A = a + (i + 0.5) / n * Math.PI / 2, c = Math.cos(A), q0 = Math.sin(A); put(x + c * d, z + q0 * d, -c, -q0, s / P0, y, k); } } }
    for (let i = 0; i < (pair ? 8 : 18); i++) { const q = ring(ST_LOW.d + (4 + (i * 5) % 8) * ST_LOW.w), p = q[Math.floor((i + 0.3 + R() * 0.4) / (pair ? 8 : 18) * (q.length - 1))], y = H + 16 + (4 + (i * 5) % 8) * ST_LOW.h; STD.fl.push([p[0], y, p[1], -p[2], -p[3], p[0] < cx ? (i % 3 ? 0 : 2) : i % 3 ? 1 : 3, R() * 6]); }
  }
  for (let i = 0; i < S0.length; i++) stUp('stC' + (i >> 1) + '_' + (i & 1), S0[i], 60); stUp('stPh0', ph[0], 40); stUp('stPh1', ph[1], 40);
  for (let i = 0; i < 4; i++) { g = GB(); gquad(g, [0, -0.5, 0], [1, -0.5, 0], [1, 0.5, 0], [0, 0.5, 0], [0, 0.6, 0.8], [1, 1, 1], null, [i / 4 + 0.004, 1, (i + 1) / 4 - 0.004, 1, (i + 1) / 4 - 0.004, 0, i / 4 + 0.004, 0]); mkMesh('stFl' + i, g); }
}

/* ---------- skor küpü ---------- */
function stScore() {
  const now = performance.now(); if (STD.tex.sc && now - STD.st < 240) return; STD.st = now;
  let a = '–', b = '–', top = 'NOVA', bot = '', hot = 0, la = '', lb = ''; const ly = CROWD.text();
  if (S && !RP.on) {
    const me = S.pmap[G.myId], mt = perspTeam(me, viewer()); top = S.phase === 'planted' ? tl('BOMBA KURULDU') : S.phase === 'over' ? 'FINAL' : fmtTime(Math.max(0, S.phaseT)); hot = S.phase === 'planted' ? 1 : 0;
    if (dmOn()) { const R = dmRank(); a = R[0] ? R[0].kills | 0 : 0; b = R[1] ? R[1].kills | 0 : 0; la = R[0] ? R[0].name : ''; lb = R[1] ? R[1].name : ''; }
    else { const sc = S.arena && S.arena.sc ? S.arena.sc.map(Math.floor) : S.score; a = sc[mt]; b = sc[1 - mt]; la = tl('TAKIMIN'); lb = tl('RAKİP'); }
  }
  bot = ly || tl('STADYUM'); const sg = [top, a, b, la, lb, bot, TC.a, TC.e].join('|'); if (sg === STD.sg && STD.tex.sc) return; STD.sg = sg;
  if (!STD.sc) STD.sc = canvasOf(512, 256, () => { }); const c = STD.sc.getContext('2d'); c.fillStyle = hot ? '#2a0a10' : '#070b14'; c.fillRect(0, 0, 512, 256); c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = hot ? '#ff4655' : '#f5c451'; c.font = '900 46px ' + FONT; c.fillText(top, 256, 34, 480); c.font = '900 118px ' + FONT; c.fillStyle = TC.a || PAL.teal; c.fillText(String(a), 130, 122, 200); c.fillStyle = TC.e || PAL.red; c.fillText(String(b), 382, 122, 200); c.fillStyle = '#ffffff'; c.font = '900 70px ' + FONT; c.fillText(':', 256, 114);
  c.font = 'bold 22px ' + FONT; c.fillStyle = 'rgba(255,255,255,0.75)'; c.fillText(la, 130, 186, 220); c.fillText(lb, 382, 186, 220); c.fillStyle = '#12203a'; c.fillRect(0, 206, 512, 50); c.fillStyle = ly ? '#ffe07a' : '#9fc4ff'; c.font = '900 32px ' + FONT; c.fillText(bot, 256, 233, 490);
  c.fillStyle = 'rgba(0,0,0,0.22)'; for (let y = 0; y < 256; y += 4) c.fillRect(0, y, 512, 1);
  const gl = GLX.gl; if (STD.tex.sc) try { gl.deleteTexture(STD.tex.sc); } catch (e) { } STD.tex.sc = mkTex(STD.sc, false);
}

/* ---------- çizim ---------- */
function stDraw(t) {
  if (!stOn()) return; if (STD.map !== CUR_MAP || STD.gfx !== SETTINGS.gfx) stBuild();
  const I3 = RM_I3, W1 = COL.white, T = STD.tex, low = SETTINGS.gfx === 'low', nt = TOD.night, V = CROWD.vis(t), q = (m, o, c) => QR(m, 0, 0, 0, I3, 1, 1, 1, c || W1, o); STD.en += (V.e - STD.en) * 0.06; const E = STD.en;
  stScore(); q('stLine'); q('stCeil'); q('stCeilE', { lit: 0 }); q('stBowl'); q('stRoof'); { const k = nt ? 1 : 0.86; q('stRoofE', { lit: 0 }, [k, k, k, 1]); } q('stGoal'); q('stCube'); q('stScr', { tex: T.sc, lit: 0 });
  q('stLed', { tex: T.led, lit: 0, to: [(t * 0.022) % 1, 0] }, nt ? [0.95, 0.95, 0.95, 1] : [0.88, 0.88, 0.88, 1]); q('stAd', { tex: T.ad, te: nt ? 0.5 : 0.22 }); q('stNet', { tex: T.net }, [1, 1, 1, 0.8]);
  if (TWM.on && !S) return; // kasabadan gezilirken stat bomboş (03pc)
  const bt = V.b;
  if (low) { const y = Math.abs(Math.sin(bt * Math.PI)) * 6 * E; QR('stLow', 0, y, 0, I3, 1, 1, 1, W1, { tex: T.low }); }
  else {
    const tint = nt ? [0.92, 0.94, 1, 1] : W1, up = { tex: T.fan, cut: 0.45, to: [0, 0.5] }, dn = { tex: T.fan, cut: 0.45 }, wp = V.w; // wp: dalganın tepesi (dilim), -1 yok
    for (let i = 0; i < ST_NS; i++) { let w = 0; if (wp >= 0) { const d = Math.abs(i - wp), e = Math.min(d, ST_NS - d); w = Math.max(0, 1 - e / 1.9); }
      for (let j = 0; j < 2; j++) { const k = bt + (E > 0.75 ? 0 : j * 0.5) + i * 0.02, hop = Math.abs(Math.sin(k * Math.PI)), y = hop * (2 + 13 * E) + w * 20, hands = w > 0.35 || E > 1.05 || E > 0.45 && ((Math.floor(k) + j + (i >> 2)) & 1) === 0; const n = i * 2 + j; STD.y[n] += (y - STD.y[n]) * 0.5; QR('stC' + i + '_' + j, 0, STD.y[n], 0, I3, 1, 1, 1, tint, hands ? up : dn); } }
    for (const [x, y, z, nx, nz, c, p] of STD.fl) { const a = Math.atan2(-nx, nz) + Math.sin(t * (1.1 + E) + p) * 0.7, sw = Math.sin(t * (1.6 + E * 1.4) + p) * (0.16 + 0.12 * E), px = nx * 20 + x, pz = nz * 20 + z; QR('cylLo', px, y + 88, pz, rotMat(a, sw, 0, new Array(9)), 4, 176, 4, [0.8, 0.8, 0.82, 1]); const o = xf(rotMat(a, sw, 0, _R), 0, 132, 0); QR('stFl' + c, px + o[0], y + 88 + o[1] - 44, pz + o[2], rotMat(a, sw + Math.sin(t * 5 + p) * 0.06, 0, _R), 128, 82, 1, W1, { tex: T.flag }); }
    if (nt) { const a = { lit: 0, add: true }; for (let j = 0; j < 2; j++) QR('stPh' + j, 0, 0, 0, I3, 1, 1, 1, [1, 1, 1, 0.55 + 0.4 * Math.sin(t * 2.1 + j * 3)], a); }
  }
}

/* ---------- zemin dokusu, mini harita, sinematik ---------- */
function stGrass(c, w, h) {
  const r = stRect(), x0 = r.x0 / WW * w, z0 = r.z0 / WH * h, x1 = r.x1 / WW * w, z1 = r.z1 / WH * h; noiseFill(c, w, h, Math.round(3000 * w * h / 2097152), 0.05); c.save(); c.beginPath(); c.rect(x0, z0, x1 - x0, z1 - z0); c.clip();
  for (let i = 0, n = Math.round(15000 * w * h / 2097152); i < n; i++) { c.fillStyle = Math.random() < 0.5 ? 'rgba(20,70,24,' + rand(0.06, 0.2) + ')' : 'rgba(150,215,110,' + rand(0.04, 0.16) + ')'; c.fillRect(rand(x0, x1), rand(z0, z1), 2, 4); }
  for (const s of [0, 1]) for (let i = 0; i < 26; i++) { c.fillStyle = 'rgba(120,104,62,' + rand(0.04, 0.12) + ')'; c.beginPath(); c.ellipse(s ? x1 - rand(4, 70) : x0 + rand(4, 70), (z0 + z1) / 2 + rand(-60, 60), rand(8, 26), rand(5, 14), rand(0, 3), 0, TAU); c.fill(); } c.restore();
}
function stMini(m) {
  const k = 4 / TILE, r = stRect(), P = STP; m.save(); m.globalCompositeOperation = 'source-atop';
  for (let y = P.y0; y <= P.y1; y++) for (let x = P.x0; x <= P.x1; x++) { const t = grid[y * MW + x]; if (t === T_FLOOR || t === T_A || t === T_B) { m.fillStyle = ((x - P.x0) >> 2) & 1 ? '#1f4a2b' : '#24542f'; m.fillRect(x * 4, y * 4, 4, 4); } }
  m.strokeStyle = 'rgba(255,255,255,0.5)'; m.lineWidth = 1; const z0 = r.z0 * k + 3, z1 = r.z1 * k - 3, x0 = r.x0 * k + 0.5, x1 = r.x1 * k - 0.5, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; m.strokeRect(x0, z0, x1 - x0, z1 - z0); m.beginPath(); m.moveTo(cx, z0); m.lineTo(cx, z1); m.stroke(); m.beginPath(); m.arc(cx, cz, 9.15 * (r.x1 - r.x0) / 105 * k, 0, TAU); m.stroke();
  m.strokeRect(x0, P.by0 * 4, P.bx * 4, (P.by1 - P.by0 + 1) * 4); m.strokeRect(x1 - P.bx * 4, P.by0 * 4, P.bx * 4, (P.by1 - P.by0 + 1) * 4); m.restore();
}
/* maç başı uçuşu: kamera çanağın içinde kalır (çatıya / tribüne girmez) */
function stCine(L) {
  if (!stOn()) return L; const r = stRect(), cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
  L.forEach((s, i) => { if (s.me) return; if (!i) { s.p0 = [cx - 2500, 900, cz + 1500]; s.p1 = [cx - 500, 620, cz + 1250]; s.l0 = [cx + 600, 300, r.z0 - 400]; s.l1 = [cx + 900, 330, r.z0 - 400]; return; }
    const X = s.l0[0], Z = s.l0[2], d = X < cx - 400 ? 1 : X > cx + 400 ? -1 : 0; if (d) { s.p0 = [X + d * 1900, 640, Z + 900]; s.p1 = [X + d * 1000, 330, Z + 420]; } else { s.p0 = [X - 1500, 760, Z + 1400]; s.p1 = [X - 760, 560, Z + 1150]; } }); return L;
}
Object.assign(EN_EXACT, { 'Dünya’da dolu bir futbol stadı · şarkıyı tribünler söyler': 'A packed football stadium on Earth · the stands sing the song', '🔒 son düdükten sonra açılır': '🔒 opens after the last whistle', 'YENİ HARİTA AÇILDI: STADYUM': 'NEW MAP UNLOCKED: STADIUM', 'TOPLAR': 'BALLS',
  'HOŞ GELDİN DÜNYA': 'HELLO EARTH', 'SON DÜDÜK DEĞİL': 'NOT THE LAST WHISTLE' });
Object.assign(EN_FRAG, { 'STADYUM': 'STADIUM', ' · son düdükten sonra açılır': ' · opens after the last whistle', 'TRİBÜNLER SÖYLÜYOR: ': 'THE STANDS ARE SINGING: ' });
EN_EXACT['Her maçta 12 haritadan biri rastgele seçilir.'] = 'One of the 12 maps is picked at random every match.';
try { _EN_RE = null; _EN_CACHE.clear(); } catch (e) { }
