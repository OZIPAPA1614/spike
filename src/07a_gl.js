/* =====================================================================
   07a · WEBGL MOTORU (harici kütüphane yok)
        shader, matris matematiği, ilkel şekiller, doku üretimi,
        opak/saydam çizim kuyruğu
   ===================================================================== */
const GLX = { mq: [], sm: {}, sl: {},
  gl: null, cv: null, ok: false, L: {}, meshes: {}, tex: {}, oq: [], tq: [], pool: [], pn: 0,
  vp: new Float32Array(16), proj: new Float32Array(16), view: new Float32Array(16), projVM: new Float32Array(16),
  cam: [0, 0, 0], fogCol: [0.05, 0.08, 0.12], fog: [900, 3400], light: [0.36, 0.88, 0.3], ad: [0.48, 0.72, 0], lc: [1, 1, 1], dpr: 1, fovY: 1.2, prim: {},
  hl: [0, 0, 0, 0], hd: [1, 0, 0, 0.88] // kafa lambası (07o): konum + güç (w = 0: kapalı), yön + koni kosinüsü
};
const ZERO3 = [0, 0, 0], ZERO4 = [0, 0, 0, 0];
/* rüzgâr (uWd: zaman, güç, yön x, z): ağırlık |n| − 1 (07va); esinti dalga dalga gelir */
const WIND_GLSL = `vec3 wind(vec3 p, float k){ if (k < 0.01) return vec3(0.0); float ph = dot(p.xz, uWd.zw) * 0.0042, g = 0.55 + 0.45 * sin(uWd.x * 0.9 - ph * 1.7), s = sin(uWd.x * 1.9 - ph * 3.0 + p.y * 0.006) * 0.55 + g; vec3 o = vec3(uWd.z, 0.0, uWd.w) * (s * 11.0); o += vec3(sin(uWd.x * 7.3 + p.x * 0.09 + p.y * 0.05), sin(uWd.x * 6.1 + p.z * 0.08) * 0.8, sin(uWd.x * 8.2 + p.z * 0.1 + p.y * 0.07)) * (0.9 + 1.9 * g); return o * (k * uWd.y); }
`;
/* kırılıp yeri değişen ağaç / lamba (07wh): dairenin içi çizilmez */
const BRK_GLSL = `uniform vec4 uBk[12]; uniform float uBn; uniform vec4 uBx; uniform vec2 uBr; bool gone(vec3 p){ if (p.y > 3.2 && uBx.z > 0.0) { vec2 q = p.xz - uBx.xy; q = abs(vec2(q.x * uBr.x + q.y * uBr.y, q.y * uBr.x - q.x * uBr.y)); if (q.x < uBx.z && q.y < uBx.w) return true; } for (int i = 0; i < 12; i++) { if (float(i) + 0.5 > uBn) break; if (p.y > uBk[i].w && distance(p.xz, uBk[i].xy) < uBk[i].z) return true; } return false; }
`;
const VS_SRC = `attribute vec3 aP; attribute vec3 aN; attribute vec3 aC; attribute vec2 aT;
uniform mat4 uVP; uniform mat4 uM; uniform mat3 uR; uniform vec3 uCam; uniform vec4 uWd;
varying vec3 vN; varying vec3 vC; varying vec2 vT; varying vec3 vP;
${WIND_GLSL}void main(){ vec4 w = uM * vec4(aP, 1.0); if (uWd.y > 0.0) w.xyz += wind(w.xyz, length(aN) - 1.0); gl_Position = uVP * w; vN = uR * aN; vC = aC; vT = aT; vP = w.xyz; }`;
const SUN_GLSL = `// GÜNEŞ IŞIĞI (07zt): gölge haritası güneş yönünde yere izdüşümdür; her texelde ışının geçtiği en yüksek nokta saklanır
uniform sampler2D uSh; uniform sampler2D uSd; uniform vec4 uS0; uniform vec4 uS1; uniform vec4 uS2; uniform vec4 uSN; uniform vec3 uSC;
float upk(vec4 c){ return dot(c, vec4(1.0, 0.00392156863, 1.53787005e-5, 6.03086294e-8)); }
float tap(sampler2D t, vec2 uv, float n, float h){ // 2 × 2 yumuşatılmış karşılaştırma
  vec2 q = uv * n - 0.5, f = fract(q), b = (floor(q) + 0.5) / n; float e = 1.0 / n;
  vec4 s = vec4(step(upk(texture2D(t, b)), h), step(upk(texture2D(t, b + vec2(e, 0.0))), h), step(upk(texture2D(t, b + vec2(0.0, e))), h), step(upk(texture2D(t, b + vec2(e, e))), h));
  return mix(mix(s.x, s.y, f.x), mix(s.z, s.w, f.x), f.y);
}
float lit01(vec2 uv){ vec2 a = step(vec2(0.003), uv) * step(uv, vec2(0.997)); return a.x * a.y; }
float sunSh(vec3 P, vec3 N){
  vec3 p = P + N * uSN.w; float h = (p.y - uS0.z) * uS0.w + 0.00035, s = 1.0; vec2 g = p.xz - p.y * uS0.xy, uv = (g - uS1.xy) * uS1.zw;
  if (lit01(uv) > 0.5) {
    if (uSN.z > 0.5) { float r = 0.85 / uSN.x; s = 0.25 * (tap(uSh, uv + vec2(r, r * 0.4), uSN.x, h) + tap(uSh, uv + vec2(-r * 0.4, r), uSN.x, h) + tap(uSh, uv + vec2(-r, -r * 0.4), uSN.x, h) + tap(uSh, uv + vec2(r * 0.4, -r), uSN.x, h)); }
    else s = tap(uSh, uv, uSN.x, h);
  }
  if (uSN.y > 0.5 && s > 0.0) { p = P + N * 1.6; h = (p.y - uS0.z) * uS0.w + 0.0005; uv = (p.xz - p.y * uS0.xy - uS2.xy) * uS2.zw; if (lit01(uv) > 0.5) s = min(s, tap(uSd, uv, uSN.y, h)); } // oyuncular
  return s;
}
`;
const FS_SRC = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 vN; varying vec3 vC; varying vec2 vT; varying vec3 vP;
uniform vec3 uCam; uniform vec4 uCol; uniform vec3 uEm; uniform float uLit; uniform float uCut; uniform float uTE; uniform float uTS; uniform vec2 uTO; uniform sampler2D uTex; uniform sampler2D uDet; uniform float uDetS; uniform vec2 uDetO; uniform vec3 uFogC; uniform vec2 uFog; uniform vec3 uL; uniform vec3 uAD; uniform vec3 uLC; uniform vec4 uHL; uniform vec4 uHD;
#ifdef SUN
${SUN_GLSL}#endif
${BRK_GLSL}void main(){
  if (uBn > 0.1 && gone(vP)) discard;
  if (abs(uCut - 0.38) < 0.005) { float nd = distance(vP, uCam); if (nd < 190.0 && fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))) > smoothstep(100.0, 190.0, nd)) discard; } // kameranın dibindeki yapraklar görüşü kapatmaz
  vec4 tx = texture2D(uTex, vT * abs(uTS) + uTO); float tG = uTS < 0.0 ? tx.a : 1.0; // uTO: akan desen · uTS: doku ölçeği (yeni dokular 07zu; eksi: alfa = ışıyan yer)
  if (tx.a < uCut) discard; // saydam resimli NPC'ler (kesme)
  if (uDetS > 0.0) tx.rgb *= texture2D(uDet, vP.xz * uDetS + uDetO).rgb * 2.0;
  float vD = distance(vP, uCam); // mesafe parça başına (dev zemin üçgenlerinde doğru sis)
  vec3 base = vC * uCol.rgb * tx.rgb;
  float d = max(dot(normalize(vN), uL), 0.0);
#ifdef SUN
  vec3 sN = normalize(vN); float sS = (d > 0.0 && uLit > 0.5) ? sunSh(vP, sN) * smoothstep(0.0, 0.12, d) : 0.0;
  vec3 sA = uAD.x * mix(vec3(1.0, 0.96, 0.91), vec3(0.92, 0.985, 1.1), sN.y * 0.5 + 0.5); // gölgede gök mavisi, alttan yerin sıcak yansıması
  vec3 sV = normalize(uCam - vP);
  vec3 c = mix(base, base * min(sA + uAD.y * d * sS * uSC, vec3(1.26)) * uLC, uLit) + uEm + base * (uTE * tG);
  c += uSC * (pow(max(dot(sN, normalize(uL + sV)), 0.0), 42.0) * 0.09 * sS * uLit); // hafif parıltı
#else
  vec3 c = mix(base, base * (uAD.x + uAD.y * d) * uLC, uLit) + uEm + base * (uTE * tG); // uTE: desenin parlak yerleri ışık verir
#endif
  if (uHL.w > 0.0) { // GECE: kafa lambası (07o) — yalnızca önündeki koni, mesafeyle söner
    vec3 lv = vP - uHL.xyz; float dl = max(length(lv), 0.001); vec3 ld = lv / dl;
    float sp = smoothstep(uHD.w, uHD.w + 0.07, dot(ld, uHD.xyz)), at = clamp(1.0 - dl / 980.0, 0.0, 1.0);
    c += base * (uHL.w * sp * at * at * mix(0.5, 1.0, max(dot(normalize(vN), -ld), 0.0)) * uLit) * vec3(1.0, 0.95, 0.84);
  }
  float f = clamp((vD - uFog.x) / (uFog.y - uFog.x), 0.0, 1.0);
#ifdef SUN
  vec3 fC = uFogC * mix(vec3(1.0), vec3(1.14, 1.03, 0.86), pow(max(dot(-sV, uL), 0.0), 5.0) * 0.8); // güneşe doğru pus ısınır
  gl_FragColor = vec4(mix(c, fC, f), uCol.a * tx.a);
#else
  gl_FragColor = vec4(mix(c, uFogC, f), uCol.a * tx.a);
#endif
}`;

/* ---------- matris yardımcıları (sütun öncelikli) ---------- */
function m4Persp(o, fovy, asp, n, f) {
  const t = 1 / Math.tan(fovy / 2), nf = 1 / (n - f);
  o.fill(0); o[0] = t / asp; o[5] = t; o[10] = (f + n) * nf; o[11] = -1; o[14] = 2 * f * n * nf; return o;
}
function m4LookAt(o, ex, ey, ez, cx, cy, cz) {
  let zx = ex - cx, zy = ey - cy, zz = ez - cz, l = Math.hypot(zx, zy, zz) || 1; zx /= l; zy /= l; zz /= l;
  let xx = zz, xy = 0, xz = -zx; l = Math.hypot(xx, xy, xz) || 1; xx /= l; xy /= l; xz /= l; // up=(0,1,0) × z
  const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
  o[0] = xx; o[1] = yx; o[2] = zx; o[3] = 0; o[4] = xy; o[5] = yy; o[6] = zy; o[7] = 0; o[8] = xz; o[9] = yz; o[10] = zz; o[11] = 0;
  o[12] = -(xx * ex + xy * ey + xz * ez); o[13] = -(yx * ex + yy * ey + yz * ez); o[14] = -(zx * ex + zy * ey + zz * ez); o[15] = 1; return o;
}
function m4Mul(o, a, b) {
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    o[j * 4 + i] = a[i] * b[j * 4] + a[4 + i] * b[j * 4 + 1] + a[8 + i] * b[j * 4 + 2] + a[12 + i] * b[j * 4 + 3];
  }
  return o;
}
/* 2D açı a (oyun düzlemi) → 3D dönüş: Ry(-a)·Rz(pitch)·Rx(roll); yerel +X ileri, +Y yukarı, +Z sağ */
function rotMat(a, pitch, roll, out) {
  const o = out || new Array(9);
  const cy = Math.cos(-a), sy = Math.sin(-a), cp = Math.cos(pitch || 0), sp = Math.sin(pitch || 0), cr = Math.cos(roll || 0), sr = Math.sin(roll || 0);
  o[0] = cy * cp; o[1] = sp; o[2] = -sy * cp;
  o[3] = -cy * sp * cr + sy * sr; o[4] = cp * cr; o[5] = sy * sp * cr + cy * sr;
  o[6] = cy * sp * sr + sy * cr; o[7] = -cp * sr; o[8] = -sy * sp * sr + cy * cr;
  return o;
}
function xf(R, x, y, z) { return [R[0] * x + R[3] * y + R[6] * z, R[1] * x + R[4] * y + R[7] * z, R[2] * x + R[5] * y + R[8] * z]; }
function hexRGB(h, a) {
  const n = parseInt(h.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, a === undefined ? 1 : a];
}

/* Ekran kartı belleği geri alınırsa (telefonda arka plandan dönünce ya da bellek dolunca) bütün dokular ve mesh'ler gider, ekran donar.
   Sayfa kendini yeniler (maçtaysan menüde MAÇA GERİ DÖN çıkar); kısa sürede üçüncü kez olursa grafik ayarı düşürülür. Testlerde kapalı. */
_tw([['Grafikler yenileniyor…', 'Refreshing the graphics…', 'Actualisation des graphismes…', 'Actualizando los gráficos…', 'Обновляем графику…', '正在刷新画面…']]);
function glLost(e) {
  e.preventDefault(); if (GLX.lost || window.__NOSPLASH) return; GLX.lost = 1; let n = 1; try { const q = JSON.parse(sessionStorage.getItem('spk_lost') || '[]').filter(t => Date.now() - t < 240000); q.push(Date.now()); n = q.length; sessionStorage.setItem('spk_lost', JSON.stringify(q)); if (n > 2) { localStorage.setItem('spk_ultra', '0'); localStorage.setItem('spk_gfx', n > 3 ? 'low' : 'mid'); } } catch (x) { }
  const d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;z-index:999;display:flex;align-items:center;justify-content:center;background:#05090f;color:#dfe8f0;font:600 18px sans-serif'; d.textContent = tl('Grafikler yenileniyor…'); document.body.appendChild(d); if (n < 6) setTimeout(() => location.reload(), 900);
}
/* ---------- kurulum ---------- */
function glInit(canvas) {
  GLX.cv = canvas;
  const mobile = IS_TOUCH;
  let gl = null;
  try { gl = canvas.getContext('webgl', { antialias: true, alpha: false, powerPreference: 'high-performance' }) || canvas.getContext('experimental-webgl'); } catch (e) { gl = null; }
  if (!gl) return false; canvas.addEventListener('webglcontextlost', glLost);
  GLX.gl = gl;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const prog = (def, fs, vs) => { const pr = gl.createProgram(), L = {};
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs || VS_SRC)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, def + (fs || FS_SRC)));
  gl.bindAttribLocation(pr, 0, 'aP'); gl.bindAttribLocation(pr, 1, 'aN'); gl.bindAttribLocation(pr, 2, 'aC'); gl.bindAttribLocation(pr, 3, 'aT');
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
  gl.useProgram(pr);
  for (const u of ['uVP', 'uM', 'uR', 'uCam', 'uCol', 'uEm', 'uLit', 'uCut', 'uTE', 'uTS', 'uTO', 'uTex', 'uDet', 'uDetS', 'uDetO', 'uFogC', 'uFog', 'uL', 'uAD', 'uLC', 'uHL', 'uHD', 'uSh', 'uSd', 'uS0', 'uS1', 'uS2', 'uSN', 'uSC', 'uNt', 'uNM', 'uMt', 'uTm', 'uK0', 'uK1', 'uKg', 'uKs', 'uPL', 'uPC', 'uWd', 'uBk', 'uBn', 'uBr', 'uBx']) L[u] = gl.getUniformLocation(pr, u);
  gl.uniform4fv(L.uHL, [0, 0, 0, 0]); gl.uniform4fv(L.uHD, [1, 0, 0, 0.88]); gl.uniform1i(L.uTex, 0); gl.uniform1i(L.uDet, 1); gl.uniform1f(L.uDetS, 0); gl.uniform1f(L.uCut, 0); gl.uniform1f(L.uTE, 0); gl.uniform1f(L.uTS, 1); gl.uniform2fv(L.uTO, [0, 0]); return { pr, L }; };
  GLX.shc = sh; GLX.mkProg = prog; GLX.base = prog(''); GLX.cur = null; glUse(GLX.base); // güneşli program (07zt) ilk gerektiğinde derlenir
  for (let i = 0; i < 4; i++) gl.enableVertexAttribArray(i);
  gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
  GLX.vx = gl.getExtension('OES_vertex_array_object');
  GLX.aniso = gl.getExtension('EXT_texture_filter_anisotropic') || gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
  buildPrimitives();
  loadTexPack();
  buildTextures();
  GLX.ok = true;
  return true;
}
function glResize(w, h) {
  if (!GLX.ok) return;
  // ekranın gerçek piksel yoğunluğunda çiz (telefonda da keskin görüntü); kalite yalnızca üst sınırı belirler
  const q = (typeof SETTINGS !== 'undefined' && SETTINGS.gfx) || 'high', dpr = window.devicePixelRatio || 1;
  // bilgisayarda (yüksek kalite) 1x ekranlarda da 1,25 kat çizilip küçültülür: kenarlar daha temiz
  const hi = IS_TOUCH ? Math.min(dpr, DYN.e ? 1.6 : ultraPref() ? 1.7 : 2) : Math.min(Math.max(dpr, 1.25), 2);
  GLX.dpr = (q === 'low' ? Math.min(dpr, 1) : q === 'mid' ? Math.min(dpr, 1.5) : hi) * DYN.s; // grafik kalitesi × otomatik ölçek
  GLX.cv.width = Math.round(w * GLX.dpr); GLX.cv.height = Math.round(h * GLX.dpr);
  GLX.cv.style.width = w + 'px'; GLX.cv.style.height = h + 'px';
}

/* ---------- OTOMATİK ÇÖZÜNÜRLÜK ----------
   Kare hızı düşerse çizim çözünürlüğü kademeli olarak azaltılır (en fazla %50), oyun akıcılaşınca
   yavaşça geri yükseltilir. Takılmaya yol açan ölçeğe 20 sn boyunca geri dönülmez (gidip gelme olmasın). */
const DYN = { s: 1, acc: 0, n: 0, good: 0, bad: 0, upT: -1e9, fix: 0, cap: 1, capT: 0, min: 0.7, mx: 0 };
/* açık dünyaya girince (telefon): geçen sefer akıcı olan çözünürlükten başlar, ilk saniyeler takılmaz */
function dynWorld(on) { if (!IS_TOUCH || !!DYN.e === on) return; DYN.e = on; let v = 0.85; if (on) try { v = clamp(+localStorage.getItem('spk_dyn') || 0.85, 0.58, 1); } catch (e) { } DYN.s = on ? v : 1; DYN.acc = 0; DYN.n = 0; DYN.good = 0; DYN.cap = 1; glResize(window.innerWidth, window.innerHeight); }
function dynRes(rawDt) {
  if (!GLX.ok || document.hidden || rawDt > 0.5) { DYN.acc = 0; DYN.n = 0; return; }
  DYN.acc += rawDt; DYN.n++; if (rawDt > DYN.mx) DYN.mx = rawDt;
  if (DYN.acc < 1) return;
  const fps = DYN.n / DYN.acc, now = performance.now(), steady = DYN.mx < 1.3 * DYN.acc / DYN.n; DYN.acc = 0; DYN.n = 0; DYN.mx = 0;
  // tarayıcı kare hızını kendisi 30'a sabitlemişse (ör. iPhone güç tasarrufu modu) çözünürlüğü düşürmenin faydası yok
  if (steady && fps > 28 && fps < 32) return;
  if (now > DYN.capT) DYN.cap = 1;
  let ns = DYN.s;
  if (fps < 50) { DYN.good = 0; if (IS_TOUCH && fps >= 25 && ++DYN.bad < 2) return; DYN.bad = 0; if (now - DYN.upT < 45000) DYN.fix++; DYN.cap = Math.min(DYN.cap, DYN.s * 0.97); DYN.capT = now + (IS_TOUCH ? DYN.fix ? 6e5 : 9e4 : 20000); ns = DYN.s * (fps < 25 ? 0.7 : fps < 35 ? 0.8 : IS_TOUCH ? 0.86 : 0.9); }
  else if (fps >= 57) { DYN.bad = 0; if (++DYN.good >= (IS_TOUCH ? 14 : 4)) { DYN.good = 0; ns = Math.min(DYN.cap, DYN.s * (IS_TOUCH ? 1.16 : 1.08), 1); if (ns - DYN.s > 0.01) DYN.upT = now; } } // telefonda seyrek ve büyük adım: her boyut değişimi küçük bir takılmadır
  else DYN.good = DYN.bad = 0;
  ns = clamp(ns, IS_TOUCH ? (ultraPref() ? 0.58 : DYN.min) : Math.max(DYN.min, 0.8), 1);
  if (Math.abs(ns - DYN.s) > 0.01) { DYN.s = ns; if (DYN.e) try { localStorage.setItem('spk_dyn', ns.toFixed(2)); } catch (e) { } glResize(window.innerWidth, window.innerHeight); }
}

/* ---------- geometri ---------- */
var _MT = 0; // kurulan parçanın malzemesi (07ze TM); 0: txTag seçer
/* Köşe dizisi: büyüyen Float32Array (köşe başına 11 sayı). Sıradan dizi + push milyonlarca sayılık çöp bırakıyordu, çöp toplanırken oyun 30–50 ms duruyordu.
   g.v dolu kısmı verir (okuma / yerinde değiştirme); yazmak için gv / gquad / gAppend ya da gbRoom + g.f. gbGive: işi biten dizi havuza döner. */
const GB0 = new Float32Array(0), GBP = [];
class GBuf {
  constructor() { this.f = GB0; this.n = 0; }
  get v() { return this.f.subarray(0, this.n); }
  set v(a) { this.f = a instanceof Float32Array ? a : new Float32Array(a); this.n = a.length; }
}
function GB() { return new GBuf(); }
function gbRoom(g, k) {
  const need = g.n + k, o = g.f; if (need <= o.length) return; let c = o.length ? o.length * 2 : 5632; while (c < need) c *= 2;
  let f = null, z = -1; for (let i = 0; i < GBP.length; i++) if (GBP[i].length >= c && (z < 0 || GBP[i].length < GBP[z].length)) z = i; if (z >= 0 && GBP[z].length <= c * 4) { f = GBP[z]; GBP.splice(z, 1); } else f = new Float32Array(c);
  if (g.n) f.set(o.subarray(0, g.n)); g.f = f; if (o.length) gbPool(o);
}
function gbPool(f) { if (f.length < 5632 || (f.length & (f.length - 1)) && f.length % 5632) return; GBP.push(f); if (GBP.length > 40) GBP.shift(); let t = 0; for (const q of GBP) t += q.length; while (t > (IS_TOUCH ? 4e6 : 8e6) && GBP.length) t -= GBP.shift().length; }
function gbGive(g) { if (g instanceof GBuf && g.f.length && !g.keep) { const f = g.f; g.f = GB0; g.n = 0; gbPool(f); } }
function gv(g, x, y, z, nx, ny, nz, c, u, v) { let i = g.n; if (i + 11 > g.f.length) gbRoom(g, 11); const f = g.f; f[i] = x; f[i + 1] = y; f[i + 2] = z; f[i + 3] = nx; f[i + 4] = ny; f[i + 5] = nz; f[i + 6] = c[0]; f[i + 7] = c[1]; f[i + 8] = c[2]; f[i + 9] = _MT ? 20 + _MT : u; f[i + 10] = v; g.n = i + 11; }
const _gT = [0, 0, 1, 0, 1, 1, 0, 1], _g1 = [1, 1, 1], _gR = new Array(9);
function gquad(g, p0, p1, p2, p3, n, c0, c1, uv) {
  const C0 = c0 || _g1, C1 = c1 || C0, T = uv || _gT, a = n[0], b = n[1], c = n[2];
  gv(g, p0[0], p0[1], p0[2], a, b, c, C0, T[0], T[1]); gv(g, p1[0], p1[1], p1[2], a, b, c, C0, T[2], T[3]); gv(g, p2[0], p2[1], p2[2], a, b, c, C1, T[4], T[5]);
  gv(g, p0[0], p0[1], p0[2], a, b, c, C0, T[0], T[1]); gv(g, p2[0], p2[1], p2[2], a, b, c, C1, T[4], T[5]); gv(g, p3[0], p3[1], p3[2], a, b, c, C1, T[6], T[7]);
}
/* PERFORMANS: büyük dünya meshleri (duvar, zemin, dekor, eşyalar…) parçalara bölünür; her karede
   yalnızca kameranın görüş alanına giren parçalar çizilir. Sisin tamamen yuttuğu uzak küçük eşyalar
   (fogCull) hiç çizilmez. Görüntü aynı kalır, ekran kartının işi 2-4 kat azalır. */
/* değer: parçanın bu mesafeden uzaktaysa hiç çizilmediği mesafe (0 = yalnızca görüş alanı kontrolü).
   Süs eşyaları (fıçı, sandık, lamba…) oyunu etkilemez; 2600 birimden (~32 karo) uzakta birkaç piksel kalırlar. */
/* iki katlı haritada sim koordinatıyla kurulan dünya meshleri: üst kat üçgenleri görünür konuma taşınır (01f) */
const FL_MESH = { floor: 1, walls: 1, trim: 1, crates: 1, lows: 1, water: 1, props: 1, decor: 1, decorEm: 1, det: 1, detE: 1, detT: 1, detL: 1, detF: 1, shG: 1, shE: 1, shT: 1, shS: 1, shD: 1, shP: 1, propsE: 1 };
function flMeshShift(V) {
  for (let i = 0; i < V.length; i += 33) {
    if ((V[i] + V[i + 11] + V[i + 22]) / 3 >= FLR.split) continue;
    for (let j = 0; j < 33; j += 11) { V[i + j] += FLR.off; V[i + j + 1] += FLR.fl; }
  }
}
const CHUNKED = { floor: 0, walls: 0, trim: 0, crates: 0, lows: 0, water: 0, props: 2600, decor: 0, decorEm: 0, houses: 0, housesEm: 0, det: 3400, detE: 4200, detT: 3400, detL: 4200, detF: 2600, shG: 0, shE: 0, shT: 4200, shD: 2800, plC: 0 };
const SM_NO = /^(cy|tw(GE?|PE?|Tf?|Vf?|LE?|LT|LV|QE?|N|F|M|Of?|Bl|Be)_|tw[beij][a-zA-Z\d]|hm|rx|rw|rs|rc|mt|sky|wx)/; // durağan dünya parçaları: işlemcide kopyası tutulmaz
const PRIM_NO = /^(cy[A-Z]|tw(?!e|K)|tq|tp|rx|rm|hm|mt|bkM|spG|ct)/;
/* SIKIŞIK KÖŞELER: büyük dünyanın durağan parçaları ekran kartında 44 yerine 28 bayt tutar (yer 3 × float, normal 4 × int8, renk 4 × uint8, doku 2 × float); işlemcideki dizi hep 11 float'tır.
   Rüzgârda sallananların normali birden uzundur (ağırlık) → normal float kalır, 36 bayt. Renk 0–1 dışındaysa sıkıştırılmaz. Tamponun biçimi b.q'dadır, glBindMesh ona göre bağlar. Bütün alanlar 4 bayta hizalı (Metal / D3D11 kopya çıkarmasın). */
const PK_RE = /^(cy[A-Z]|tw[A-Z]|twb|twe[a-z]|twi|twj|tq|tp|rx|rs|rc|ct[A-Z]|mt)/, PK_NO = /^(twK|cySea|rsPl|rsSt)/, PKB = { f: null, b: null, u: null };
function pkFmt(name, V, n) { // → 0 (olduğu gibi) | 28 | 36
  if (n < 3300 || !PK_RE.test(name) || PK_NO.test(name)) return 0; let q = 28; for (let i = 0; i < n; i += 11) { const r = V[i + 6], g = V[i + 7], b = V[i + 8]; if (!(r >= 0 && r <= 1.002 && g >= 0 && g <= 1.002 && b >= 0 && b <= 1.002)) return 0; if (q === 28) { const a = V[i + 3], c = V[i + 4], d = V[i + 5]; if (a * a + c * c + d * d > 1.01) q = 36; } } return q;
}
function pkPut(V, i0, i1, q) { // [i0, i1) float'ları → bayt dizisi (ortak bellek, hemen yüklenmeli)
  const nb = (i1 - i0) / 11 * q; if (!PKB.f || PKB.f.byteLength < nb) { const a = new ArrayBuffer(Math.max(nb, 5958 * 36)); PKB.f = new Float32Array(a); PKB.b = new Int8Array(a); PKB.u = new Uint8Array(a); } const F = PKB.f, B = PKB.b, U = PKB.u, s = q >> 2, sh = q === 28, k = 127.02;
  for (let i = i0, o = 0, b = 12; i < i1; i += 11, o += s, b += q) { F[o] = V[i]; F[o + 1] = V[i + 1]; F[o + 2] = V[i + 2]; let c = b + 12, t = o + 7; if (sh) { B[b] = V[i + 3] * k; B[b + 1] = V[i + 4] * k; B[b + 2] = V[i + 5] * k; B[b + 3] = 0; c = b + 4; t = o + 5; } else { F[o + 3] = V[i + 3]; F[o + 4] = V[i + 4]; F[o + 5] = V[i + 5]; } U[c] = V[i + 6] * 254.9 + 0.5; U[c + 1] = V[i + 7] * 254.9 + 0.5; U[c + 2] = V[i + 8] * 254.9 + 0.5; U[c + 3] = 255; F[t] = V[i + 9]; F[t + 1] = V[i + 10]; }
  return U.subarray(0, nb);
}
function mkMesh(name, g) {
  if (GLX.mq.on) { GLX.mq.push([name, g]); return; } // adım adım kurucular (07ac): bükme + yükleme karelere yayılır
  mkMesh1(name, g);
}
function mkMesh1(name, g, ok) { // ok: bükme ve malzeme hazır (07ac)
  const gl = GLX.gl, old = GLX.meshes[name];
  if (old) { try { if (old.b) glDelBuf(old.b); if (old.ch) for (const c of old.ch) glDelBuf(c.b); } catch (e) { } }
  if (!g.v.length) { delete GLX.meshes[name]; return; }
  if (FLR && FL_MESH[name]) flMeshShift(g.v); // iki kat (01f)
  if (!(g instanceof GBuf)) { const q = GB(); q.v = g.v; g = q; } if (!ok) { wpBake(name, g); txTag(name, g.v); } // büyük dünyanın kıvrımı (03pg), malzemeler (07ze)
  if (g.v.length < 200000 && !PRIM_NO.test(name)) GLX.prim[name] = new Float32Array(g.v); else delete GLX.prim[name]; // yalnızca başka mesh kuranlar (temel biçimler, araba kasası, kasaba pencereleri) bellekte kalır: iPhone 1 GB'ı aşan sayfayı kapatır
  const V9 = g.v, nv = V9.length / 11; if (nv <= 700 && !SM_NO.test(name)) GLX.sm[name] = new Float32Array(g.v); else if (GLX.sm[name]) delete GLX.sm[name]; // toplu çizim (07ab)
  if (name in CHUNKED && nv > 6000 && typeof WW === 'number' && WW > 0) {
    const cell = Math.max(WW, WH) / (CHUNKED[name] ? 10 : 5), V = g.v, groups = new Map();
    for (let i = 0; i < V.length; i += 33) { // üçgen başına: ağırlık merkezine göre parça
      const cx = (V[i] + V[i + 11] + V[i + 22]) / 3, cz = (V[i + 2] + V[i + 13] + V[i + 24]) / 3;
      const k = Math.floor(cx / cell) * 4096 + Math.floor(cz / cell);
      let a = groups.get(k); if (!a) { a = []; groups.set(k, a); }
      for (let j = 0; j < 33; j++) a.push(V[i + j]);
    }
    const ch = [];
    for (const a of groups.values()) {
      let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9;
      for (let i = 0; i < a.length; i += 11) { const x = a[i], y = a[i + 1], z = a[i + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.STATIC_DRAW);
      ch.push({ b, n: a.length / 11, bb: [x0, y0, z0, x1, y1, z1] });
    }
    GLX.meshes[name] = { ch, n: nv, far: CHUNKED[name] };
    return;
  }
  const b = gl.createBuffer(), q9 = pkFmt(name, V9, V9.length); if (q9) b.q = q9;
  gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, q9 ? pkPut(V9, 0, V9.length, q9) : V9, gl.STATIC_DRAW);
  let bs = null; { const V = V9; let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9; for (let i = 0; i < V.length; i += 11) { const x = V[i], y = V[i + 1], z = V[i + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; } bs = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2]; } // sınır küresi (07zx)
  GLX.meshes[name] = { b, n: nv, bs };
}
/* görüş piramidi (frustum) düzlemleri: VP matrisinden */
const FRU = new Float32Array(24);
function glFrustum() {
  const m = GLX.vp;
  for (let p = 0; p < 6; p++) {
    const r = p >> 1, s = p & 1 ? -1 : 1;
    let a = m[3] + s * m[r], b = m[7] + s * m[4 + r], c = m[11] + s * m[8 + r], d = m[15] + s * m[12 + r];
    const l = Math.hypot(a, b, c) || 1; FRU[p * 4] = a / l; FRU[p * 4 + 1] = b / l; FRU[p * 4 + 2] = c / l; FRU[p * 4 + 3] = d / l;
  }
}
function bbVisible(bb, far) {
  for (let p = 0; p < 6; p++) {
    const a = FRU[p * 4], b = FRU[p * 4 + 1], c = FRU[p * 4 + 2], d = FRU[p * 4 + 3];
    if (a * (a > 0 ? bb[3] : bb[0]) + b * (b > 0 ? bb[4] : bb[1]) + c * (c > 0 ? bb[5] : bb[2]) + d < 0) return false;
  }
  if (far) { // uzak (ya da sisin tamamen yuttuğu) parça
    const cx = clamp(GLX.cam[0], bb[0], bb[3]), cz = clamp(GLX.cam[2], bb[2], bb[5]);
    if (Math.hypot(cx - GLX.cam[0], cz - GLX.cam[2]) > Math.min(far, GLX.fog[1] + 40)) return false;
  }
  return true;
}
function buildPrimitives() {
  // birim küp (merkezli, -0.5..0.5)
  let g = GB(); const h = 0.5;
  gquad(g, [-h, -h, h], [h, -h, h], [h, h, h], [-h, h, h], [0, 0, 1]);
  gquad(g, [h, -h, -h], [-h, -h, -h], [-h, h, -h], [h, h, -h], [0, 0, -1]);
  gquad(g, [h, -h, h], [h, -h, -h], [h, h, -h], [h, h, h], [1, 0, 0]);
  gquad(g, [-h, -h, -h], [-h, -h, h], [-h, h, h], [-h, h, -h], [-1, 0, 0]);
  gquad(g, [-h, h, h], [h, h, h], [h, h, -h], [-h, h, -h], [0, 1, 0]);
  gquad(g, [-h, -h, -h], [h, -h, -h], [h, -h, h], [-h, -h, h], [0, -1, 0]);
  mkMesh('box', g);
  // küre
  g = GB(); const RS = 10, SS = 14;
  for (let i = 0; i < RS; i++) for (let j = 0; j < SS; j++) {
    const P = (a, b) => { const th = a / RS * Math.PI, ph = b / SS * TAU; return [Math.sin(th) * Math.cos(ph) * 0.5, Math.cos(th) * 0.5, Math.sin(th) * Math.sin(ph) * 0.5]; };
    const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1);
    const N = p => [p[0] * 2, p[1] * 2, p[2] * 2];
    gv(g, ...a, ...N(a), [1, 1, 1], 0, 0); gv(g, ...b, ...N(b), [1, 1, 1], 0, 1); gv(g, ...c, ...N(c), [1, 1, 1], 1, 1);
    gv(g, ...a, ...N(a), [1, 1, 1], 0, 0); gv(g, ...c, ...N(c), [1, 1, 1], 1, 1); gv(g, ...d, ...N(d), [1, 1, 1], 1, 0);
  }
  mkMesh('sphere', g);
  // düşük poligonlu küre (dekor için)
  g = GB();
  for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) {
    const P = (a, b) => { const th = a / 5 * Math.PI, ph = b / 7 * TAU; return [Math.sin(th) * Math.cos(ph) * 0.5, Math.cos(th) * 0.5, Math.sin(th) * Math.sin(ph) * 0.5]; };
    const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1), N = q => [q[0] * 2, q[1] * 2, q[2] * 2];
    gv(g, ...a, ...N(a), [1, 1, 1], 0, 0); gv(g, ...b, ...N(b), [1, 1, 1], 0, 1); gv(g, ...c, ...N(c), [1, 1, 1], 1, 1);
    gv(g, ...a, ...N(a), [1, 1, 1], 0, 0); gv(g, ...c, ...N(c), [1, 1, 1], 1, 1); gv(g, ...d, ...N(d), [1, 1, 1], 1, 0);
  }
  mkMesh('sphLo', g);
  // orta çözünürlüklü küre (bulutlar)
  g = GB();
  for (let i = 0; i < 6; i++) for (let j = 0; j < 10; j++) {
    const P = (a, b) => { const th = a / 6 * Math.PI, ph = b / 10 * TAU; return [Math.sin(th) * Math.cos(ph) * 0.5, Math.cos(th) * 0.5, Math.sin(th) * Math.sin(ph) * 0.5]; };
    const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1), N = q => [q[0] * 2, q[1] * 2, q[2] * 2];
    gv(g, ...a, ...N(a), [1, 1, 1], 0, 0); gv(g, ...b, ...N(b), [1, 1, 1], 0, 1); gv(g, ...c, ...N(c), [1, 1, 1], 1, 1);
    gv(g, ...a, ...N(a), [1, 1, 1], 0, 0); gv(g, ...c, ...N(c), [1, 1, 1], 1, 1); gv(g, ...d, ...N(d), [1, 1, 1], 1, 0);
  }
  mkMesh('sphMd', g);
  // silindir (yarıçap 0.5, yükseklik 1, merkezli)
  const CS = 18;
  g = GB();
  for (let i = 0; i < CS; i++) {
    const a0 = i / CS * TAU, a1 = (i + 1) / CS * TAU, c0 = Math.cos(a0) * 0.5, s0 = Math.sin(a0) * 0.5, c1 = Math.cos(a1) * 0.5, s1 = Math.sin(a1) * 0.5;
    gquad(g, [c0, -h, s0], [c1, -h, s1], [c1, h, s1], [c0, h, s0], [Math.cos(a0), 0, Math.sin(a0)]);
    gv(g, 0, h, 0, 0, 1, 0, [1, 1, 1], 0.5, 0.5); gv(g, c0, h, s0, 0, 1, 0, [1, 1, 1], 0, 0); gv(g, c1, h, s1, 0, 1, 0, [1, 1, 1], 1, 0);
    gv(g, 0, -h, 0, 0, -1, 0, [1, 1, 1], 0.5, 0.5); gv(g, c1, -h, s1, 0, -1, 0, [1, 1, 1], 1, 0); gv(g, c0, -h, s0, 0, -1, 0, [1, 1, 1], 0, 0);
  }
  mkMesh('cyl', g);
  // düşük poligonlu silindir (dekor: ağaç gövdesi, direk, baca)
  g = GB();
  for (let i = 0; i < 8; i++) {
    const a0 = i / 8 * TAU, a1 = (i + 1) / 8 * TAU, c0 = Math.cos(a0) * 0.5, s0 = Math.sin(a0) * 0.5, c1 = Math.cos(a1) * 0.5, s1 = Math.sin(a1) * 0.5;
    gquad(g, [c0, -h, s0], [c1, -h, s1], [c1, h, s1], [c0, h, s0], [Math.cos((a0 + a1) / 2), 0, Math.sin((a0 + a1) / 2)]);
    gv(g, 0, h, 0, 0, 1, 0, [1, 1, 1], 0.5, 0.5); gv(g, c0, h, s0, 0, 1, 0, [1, 1, 1], 0, 0); gv(g, c1, h, s1, 0, 1, 0, [1, 1, 1], 1, 0);
  }
  mkMesh('cylLo', g);
  // dekor silindiri: sarmal UV (fıçı, varil), 12 dilim
  g = GB();
  for (let i = 0; i < 12; i++) {
    const a0 = i / 12 * TAU, a1 = (i + 1) / 12 * TAU, c0 = Math.cos(a0) * 0.5, s0 = Math.sin(a0) * 0.5, c1 = Math.cos(a1) * 0.5, s1 = Math.sin(a1) * 0.5;
    gquad(g, [c0, -h, s0], [c1, -h, s1], [c1, h, s1], [c0, h, s0], [Math.cos((a0 + a1) / 2), 0, Math.sin((a0 + a1) / 2)], null, null, [i / 12, 0, (i + 1) / 12, 0, (i + 1) / 12, 1, i / 12, 1]);
    gv(g, 0, h, 0, 0, 1, 0, [1, 1, 1], 0.5, 0.5); gv(g, c0, h, s0, 0, 1, 0, [1, 1, 1], 0.5 + c0, 0.5 + s0); gv(g, c1, h, s1, 0, 1, 0, [1, 1, 1], 0.5 + c1, 0.5 + s1);
  }
  mkMesh('pcyl', g);
  // koni
  g = GB();
  for (let i = 0; i < CS; i++) {
    const a0 = i / CS * TAU, a1 = (i + 1) / CS * TAU;
    gv(g, Math.cos(a0) * 0.5, -h, Math.sin(a0) * 0.5, Math.cos(a0), 0.5, Math.sin(a0), [1, 1, 1], 0, 0);
    gv(g, Math.cos(a1) * 0.5, -h, Math.sin(a1) * 0.5, Math.cos(a1), 0.5, Math.sin(a1), [1, 1, 1], 1, 0);
    gv(g, 0, h, 0, Math.cos((a0 + a1) / 2), 0.5, Math.sin((a0 + a1) / 2), [1, 1, 1], 0.5, 1);
  }
  mkMesh('cone', g);
  // disk ve halka (XZ düzlemi, y=0)
  g = GB();
  for (let i = 0; i < 28; i++) { const a0 = i / 28 * TAU, a1 = (i + 1) / 28 * TAU; gv(g, 0, 0, 0, 0, 1, 0, [1, 1, 1], 0.5, 0.5); gv(g, Math.cos(a1) * 0.5, 0, Math.sin(a1) * 0.5, 0, 1, 0, [1, 1, 1], 0.5 + Math.cos(a1) * 0.5, 0.5 + Math.sin(a1) * 0.5); gv(g, Math.cos(a0) * 0.5, 0, Math.sin(a0) * 0.5, 0, 1, 0, [1, 1, 1], 0.5 + Math.cos(a0) * 0.5, 0.5 + Math.sin(a0) * 0.5); }
  mkMesh('disc', g);
  g = GB();
  for (let i = 0; i < 40; i++) {
    const a0 = i / 40 * TAU, a1 = (i + 1) / 40 * TAU, ri = 0.43, ro = 0.5;
    gquad(g, [Math.cos(a0) * ri, 0, Math.sin(a0) * ri], [Math.cos(a1) * ri, 0, Math.sin(a1) * ri], [Math.cos(a1) * ro, 0, Math.sin(a1) * ro], [Math.cos(a0) * ro, 0, Math.sin(a0) * ro], [0, 1, 0]);
  }
  mkMesh('ring', g);
  // hilal (VEX ultisi) XZ düzleminde, +X yönüne bakar
  g = GB();
  for (let i = 0; i < 20; i++) {
    const a0 = -1.15 + i / 20 * 2.3, a1 = -1.15 + (i + 1) / 20 * 2.3, w0 = 0.12 * Math.cos(a0 * 1.2), w1 = 0.12 * Math.cos(a1 * 1.2);
    gquad(g, [Math.cos(a0) * (0.5 - w0), 0, Math.sin(a0) * (0.5 - w0)], [Math.cos(a1) * (0.5 - w1), 0, Math.sin(a1) * (0.5 - w1)], [Math.cos(a1) * 0.5, 0, Math.sin(a1) * 0.5], [Math.cos(a0) * 0.5, 0, Math.sin(a0) * 0.5], [0, 1, 0]);
  }
  mkMesh('crescent', g);
  // sekizyüzlü
  g = GB(); const V = [[0.5, 0, 0], [-0.5, 0, 0], [0, 0.5, 0], [0, -0.5, 0], [0, 0, 0.5], [0, 0, -0.5]];
  for (const [a, b, c] of [[0, 2, 4], [4, 2, 1], [1, 2, 5], [5, 2, 0], [4, 3, 0], [1, 3, 4], [5, 3, 1], [0, 3, 5]]) {
    const A = V[a], B = V[b], C = V[c], n = [(A[0] + B[0] + C[0]), (A[1] + B[1] + C[1]), (A[2] + B[2] + C[2])];
    gv(g, ...A, ...n, [1, 1, 1], 0, 0); gv(g, ...B, ...n, [1, 1, 1], 1, 0); gv(g, ...C, ...n, [1, 1, 1], 0, 1);
  }
  mkMesh('octa', g);
  // dört yüzlü piramit (taban -0.5, tepe +0.5)
  g = GB(); const PB = [[-h, -h, -h], [h, -h, -h], [h, -h, h], [-h, -h, h]];
  for (let i = 0; i < 4; i++) { const a = PB[i], b = PB[(i + 1) % 4], n = [(a[0] + b[0]), 0.5, (a[2] + b[2])]; gv(g, ...a, ...n, [1, 1, 1], 0, 0); gv(g, ...b, ...n, [1, 1, 1], 1, 0); gv(g, 0, h, 0, ...n, [1, 1, 1], 0.5, 1); }
  mkMesh('pyr', g);
  // üçgen prizma (beşik çatı): taban y -0.5, mahya y +0.5 (x = 0), z ekseni boyunca uzanır
  g = GB();
  { const W = [1, 1, 1], sl = Math.SQRT1_2;
    gquad(g, [-h, -h, h], [0, h, h], [0, h, -h], [-h, -h, -h], [-sl, sl, 0], W, W, [0, 0, 1, 0, 1, 1, 0, 1]);
    gquad(g, [0, h, h], [h, -h, h], [h, -h, -h], [0, h, -h], [sl, sl, 0], W, W, [0, 0, 1, 0, 1, 1, 0, 1]);
    gv(g, -h, -h, h, 0, 0, 1, W, 0, 0); gv(g, h, -h, h, 0, 0, 1, W, 1, 0); gv(g, 0, h, h, 0, 0, 1, W, 0.5, 1);
    gv(g, h, -h, -h, 0, 0, -1, W, 0, 0); gv(g, -h, -h, -h, 0, 0, -1, W, 1, 0); gv(g, 0, h, -h, 0, 0, -1, W, 0.5, 1); }
  mkMesh('prism', g);
}
/* Bir ilkel şekli dönüştürüp toplu (statik) geometriye ekle — dekor tek çizim çağrısında */
/* cell: dekor doku atlasındaki hücre (4×4); verilirse UV'ler o hücreye eşlenir */
function gAppend(g, name, x, y, z, a, sx, sy, sz, col, pitch, cell) {
  const src = GLX.prim[name]; if (!src) return;
  const R = rotMat(a || 0, pitch || 0, 0, _gR), r0 = R[0], r1 = R[1], r2 = R[2], r3 = R[3], r4 = R[4], r5 = R[5], r6 = R[6], r7 = R[7], r8 = R[8], N = src.length; gbRoom(g, N); const f = g.f, m = _MT ? 20 + _MT : 0, c0 = col[0], c1 = col[1], c2 = col[2]; let o = g.n;
  const at = cell !== undefined && cell !== null, cu = at ? (cell % 4) * 0.25 + 0.012 : 0, cv = at ? Math.floor(cell / 4) * 0.25 + 0.012 : 0;
  for (let i = 0; i < N; i += 11, o += 11) {
    const px = src[i] * sx, py = src[i + 1] * sy, pz = src[i + 2] * sz, nx = src[i + 3], ny = src[i + 4], nz2 = src[i + 5];
    let u = src[i + 9], v = src[i + 10];
    if (at) { u = cu + clamp(u, 0, 1) * 0.226; v = cv + clamp(v, 0, 1) * 0.226; } if (m) u = m;
    f[o] = x + r0 * px + r3 * py + r6 * pz; f[o + 1] = y + r1 * px + r4 * py + r7 * pz; f[o + 2] = z + r2 * px + r5 * py + r8 * pz;
    f[o + 3] = r0 * nx + r3 * ny + r6 * nz2; f[o + 4] = r1 * nx + r4 * ny + r7 * nz2; f[o + 5] = r2 * nx + r5 * ny + r8 * nz2;
    f[o + 6] = src[i + 6] * c0; f[o + 7] = src[i + 7] * c1; f[o + 8] = src[i + 8] * c2; f[o + 9] = u; f[o + 10] = v;
  } g.n = o;
}

/* ---------- dokular (canvas ile üretilir) ---------- */
/* bağlı dokuya resim yükler. Safari (iPhone / iPad / Mac) yarı saydam canvas'ı WebGL'e verirken renkleri alfaya geri böler ve 255'i aşan değer 0'a sarar:
   yumuşak ışıklarda renkli noktalar. Orada saydam yeri olan canvas'ın baytları getImageData ile (kırpılmış) alınıp ham verilir. */
const TEX_RAW = (() => { const u = navigator.userAgent; return /AppleWebKit/.test(u) && !/Chrome|Chromium|Android/.test(u); })();
function texPut(src) {
  const gl = GLX.gl; let d = src.raw;
  if (!d && (TEX_RAW || window.__texRaw) && src.getContext) try { const q = src.getContext('2d').getImageData(0, 0, src.width, src.height).data; for (let i = 3; i < q.length; i += 4) if (q[i] < 255) { d = new Uint8Array(q.buffer); break; } } catch (e) { }
  if (d) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, src.width, src.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
}
function mkTex(src, repeat) {
  const gl = GLX.gl, t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  texPut(src);
  const pot = (src.width & (src.width - 1)) === 0 && (src.height & (src.height - 1)) === 0;
  if (pot) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }
  else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  const wrap = repeat && pot ? gl.REPEAT : gl.CLAMP_TO_EDGE;
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  if (pot && GLX.aniso) gl.texParameterf(gl.TEXTURE_2D, GLX.aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(IS_TOUCH ? 4 : 8, GLX.anM || (GLX.anM = gl.getParameter(GLX.aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT))));
  _boundTex = null;
  return t;
}
/* yumuşak ışık lekesi (beyaz, alfa = parlaklık; k: [uzaklık 0–1, alfa]). Canvas'tan DEĞİL ham bayttan: Safari (iPhone / iPad) yarı saydam canvas'ı geri açarken
   255'i aşan renkler 0'a sarıyor ve bütün ışıklarda renkli noktalar çıkıyordu. */
function glowTex(n, k) {
  const d = new Uint8Array(n * n * 4), m = (n - 1) / 2; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const r = Math.min(1, Math.hypot(x - m, y - m) / m); let i = 1; while (i < k.length - 1 && r > k[i][0]) i++; const a = k[i - 1], b = k[i], v = r >= 1 ? 0 : lerp(a[1], b[1], (r - a[0]) / (b[0] - a[0])), o = (y * n + x) * 4; d[o] = d[o + 1] = d[o + 2] = 255; d[o + 3] = Math.round(v * 255); }
  return mkTex({ width: n, height: n, raw: d });
}
/* ---------- fotoğraf doku paketi (01c, CC0) ---------- */
const TEXIMG = {};
let TEXPACK_READY = false;
function loadTexPack() {
  if (typeof TEXPACK_SRC === 'undefined') return;
  const keys = Object.keys(TEXPACK_SRC); let left = keys.length;
  for (const k of keys) {
    const im = new Image();
    im.onload = () => { TEXIMG[k] = im; if (--left === 0) texPackDone(); };
    im.onerror = () => { if (--left === 0) texPackDone(); };
    im.src = TEXPACK_SRC[k];
  }
}
function texPackDone() { TEXPACK_READY = true; if (GLX.ok && CUR_MAP >= 0) buildThemeTextures(THEME); }
/* Dekor doku atlası (4×4 hücre, 256 px): Poly Haven CC0 fotoğraflarından türetilir.
   0 ahşap · 1 koyu metal · 2 altın · 3 kemik · 4 çuval bezi · 5 pas boyalı varil · 6 taş · 7 pişmiş toprak
   8 yaprak · 9 sunucu paneli · 10 beyaz · 11 siyah · 12 kırmızı boya · 13 kar · 14 kaktüs · 15 kauçuk */
const PC = { wood: 0, metal: 1, gold: 2, bone: 3, burlap: 4, rust: 5, stone: 6, clay: 7, leaf: 8, panel: 9, white: 10, black: 11, red: 12, snow: 13, cactus: 14, rubber: 15 };
function buildPropAtlas() {
  const spec = [
    ['weathered_brown_planks', null, '#8a6040'], ['rusty_metal_03', '#9aa0a8', '#6a6e75'], ['rusty_metal_03', '#ffe27a', '#d6aa38'], ['snow_02', '#f2e4c6', '#e6d8b8'],
    ['sand_03', '#f0d8a8', '#b49870'], ['rusty_metal_03', '#e07040', '#a85030'], ['concrete_layers', '#d8d4cc', '#8a8680'], ['rock_pitted_mossy', '#f0a070', '#b8673c'],
    ['leaves_forest_ground', '#6fc050', '#3c6a2a'], ['painted_concrete_02', '#6a7484', '#2a2f38'], [null, null, '#ffffff'], [null, null, '#141414'],
    ['rusty_metal_03', '#ff5040', '#b02a22'], ['snow_02', '#ffffff', '#f2f6fa'], ['leaves_forest_ground', '#4c9a40', '#3f7a35'], ['granular_concrete', '#404040', '#262626']];
  return canvasOf(1024, 1024, (c) => {
    spec.forEach(([img, tint, base], k) => {
      const x = (k % 4) * 256, y = Math.floor(k / 4) * 256, im = img && TEXIMG[img];
      c.save(); c.beginPath(); c.rect(x, y, 256, 256); c.clip();
      if (im) {
        c.drawImage(im, x, y, 256, 256);
        // metal/kauçuk/panel: önce renksizleştir (pas tonunu al), sonra renklendir
        if (k === PC.metal || k === PC.rubber || k === PC.panel || k === PC.white) { c.globalCompositeOperation = 'saturation'; c.fillStyle = '#808080'; c.fillRect(x, y, 256, 256); }
        if (tint) { c.globalCompositeOperation = 'multiply'; c.fillStyle = tint; c.fillRect(x, y, 256, 256); }
        c.globalCompositeOperation = 'source-over';
      } else { c.fillStyle = base; c.fillRect(x, y, 256, 256); }
      if (k === PC.burlap) { c.strokeStyle = 'rgba(80,60,30,0.18)'; c.lineWidth = 1; for (let i = 0; i < 256; i += 5) { c.beginPath(); c.moveTo(x + i, y); c.lineTo(x + i, y + 256); c.moveTo(x, y + i); c.lineTo(x + 256, y + i); c.stroke(); } }
      if (k === PC.panel) { c.fillStyle = 'rgba(0,0,0,0.45)'; for (let i = 20; i < 250; i += 26) c.fillRect(x + 18, y + i, 220, 10); }
      if (k === PC.cactus) { c.strokeStyle = 'rgba(20,50,20,0.5)'; c.lineWidth = 6; for (let i = 16; i < 256; i += 32) { c.beginPath(); c.moveTo(x + i, y); c.lineTo(x + i, y + 256); c.stroke(); } }
      c.restore();
    });
  });
}
/* Su dokusu: dikişsiz dalga/ışık kırılması (kostik) deseni; render'da iki katman farklı yönlere kayar */
const ZERO2 = [0, 0];
function buildWaterCanvas() {
  const N = 256, c = document.createElement('canvas'); c.width = c.height = N;
  const x2 = c.getContext('2d'), img = x2.createImageData(N, N), d = img.data;
  const W = [[3, 2, 0.0], [-2, 3, 1.3], [5, -1, 2.1], [1, 4, 4.0], [-4, -3, 0.7], [6, 2, 3.3]];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x / N, v = y / N;
    let s = 0; for (const [a, b, ph] of W) s += Math.sin(TAU * (a * u + b * v) + ph);
    let s2 = 0; for (const [a, b, ph] of W) s2 += Math.sin(TAU * (b * u - a * v) + ph * 1.7);
    const caust = Math.pow(1 - Math.min(1, Math.abs(s) / 2.2), 5) + 0.6 * Math.pow(1 - Math.min(1, Math.abs(s2) / 2.2), 6);
    const base = 0.42 + 0.08 * Math.sin(TAU * (2 * u + v)) + 0.06 * Math.sin(TAU * (u - 3 * v) + 1);
    const L = Math.min(1, base + caust * 0.42), k = (y * N + x) * 4;
    d[k] = L * 225; d[k + 1] = L * 242; d[k + 2] = L * 255; d[k + 3] = 255;
  }
  x2.putImageData(img, 0, 0);
  return c;
}
/* Fotoğrafı tuvale çiz, isteğe bağlı renk çarpanı ve parlaklık uygula */
function photoCanvas(name, size, tint, fn) {
  const im = TEXIMG[name]; if (!im) return null;
  return canvasOf(size, size, (c, w, h) => {
    c.drawImage(im, 0, 0, w, h);
    if (tint) { c.globalCompositeOperation = 'multiply'; c.fillStyle = tint; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over'; }
    if (fn) fn(c, w, h);
  });
}
function canvasOf(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; }
function noiseFill(c, w, h, n, a) { for (let i = 0; i < n; i++) { c.fillStyle = 'rgba(' + (Math.random() < 0.5 ? '0,0,0' : '255,255,255') + ',' + Math.random() * a + ')'; c.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 4, 2 + Math.random() * 3); } }
function buildTextures() {
  GLX.tex.white = mkTex(canvasOf(2, 2, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 2, 2); }), false);
  GLX.tex.stone = mkTex(canvasOf(128, 128, (c, w, h) => {
    c.fillStyle = '#8a7556'; c.fillRect(0, 0, w, h); noiseFill(c, w, h, 500, 0.15);
    c.strokeStyle = 'rgba(40,28,15,0.7)'; c.lineWidth = 3; c.beginPath(); c.moveTo(10, 30); c.lineTo(60, 64); c.lineTo(40, 120); c.moveTo(60, 64); c.lineTo(118, 50); c.stroke();
  }), true);
}
function buildThemeTextures(th) {
  const gl = GLX.gl;
  for (const k of ['wall', 'crate', 'low', 'floor', 'det']) if (GLX.tex[k]) { try { gl.deleteTexture(GLX.tex[k]); } catch (e) { } GLX.tex[k] = null; }
  const P = th.pack || {};
  const wc = P.wall && photoCanvas(P.wall, 512, P.wallTint, P.wallFx || null);
  GLX.tex.wall = mkTex(wc || canvasOf(256, 256, th.wall), true);
  const cc = P.crate && photoCanvas(P.crate, 256, P.crateTint, (c, w, h) => {
    // kasa çerçevesi: kenar çıtaları + çapraz destek
    c.strokeStyle = P.crateFrame || 'rgba(30,22,14,0.85)'; c.lineWidth = 14; c.strokeRect(7, 7, w - 14, h - 14);
    c.lineWidth = 6; c.globalAlpha = 0.55; c.beginPath(); c.moveTo(14, 14); c.lineTo(w - 14, h - 14); c.stroke(); c.globalAlpha = 1;
  });
  GLX.tex.crate = mkTex(cc || canvasOf(128, 128, th.crate), true);
  const dc = P.floor && photoCanvas(P.floor + '_d', 512, null);
  if (dc) GLX.tex.det = mkTex(dc, true);
  if (GLX.tex.props) { try { gl.deleteTexture(GLX.tex.props); } catch (e) { } }
  GLX.tex.props = mkTex(buildPropAtlas(), false);
  if (!GLX.tex.water) GLX.tex.water = mkTex(buildWaterCanvas(), true);
  GLX.tex.low = mkTex(canvasOf(128, 128, th.low), true);
  GLX.tex.floor = PKMAP ? mkTex(pkFloorCanvas(th), true) : mkTex(buildFloorCanvas(th), false); // parkur: tekrarlanan karo dokusu
}
/* Zemin: 2048×1024 tek doku — temaya göre karo/kum/kar/çim/asfalt; site harfleri, çizgiler, su */
function buildFloorCanvas(th) {
  const F = th.floor, map = mapDef();
  const mx = Math.min(4096, (GLX.gl && GLX.gl.getParameter(GLX.gl.MAX_TEXTURE_SIZE)) || 2048);
  const big = (MW * 16 > 2048 || map.hiFloor) && (!(typeof IS_TOUCH !== 'undefined' && IS_TOUCH) || SETTINGS.gfx === 'high');
  const fw = big ? mx : 2048, fh = big ? Math.min(2048, Math.round(fw * MH / MW)) : 1024;
  return canvasOf(fw, fh, (c, w, h) => {
    const sx = w / WW, sy = h / WH;
    c.fillStyle = F.bg; c.fillRect(0, 0, w, h);
    const col = t => (t === T_A || t === T_B) ? F.site : t === T_ATK ? F.atk : t === T_DEF ? F.def : F.floor;
    const seams = F.style === 'tiles' || F.style === 'concrete';
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
      const t = grid[y * MW + x]; if (t === T_WALL || t === T_BOX) continue;
      const X = x * TILE * sx, Y = y * TILE * sy, TW = TILE * sx + 1, TH = TILE * sy + 1;
      if (t === T_WATER) { c.fillStyle = F.water; c.fillRect(X, Y, TW, TH); continue; }
      if (t === T_LOW) { c.fillStyle = F.low; c.fillRect(X, Y, TW, TH); continue; }
      const gr = map.pitch && stPitch(x, y), cc = gr ? (t === T_A || t === T_B ? F.site : F.grass) : col(t); // STADYUM: çim (biçme şeritleri)
      if (gr) { c.fillStyle = cc[((x - map.pitch.x0) >> 2) & 1]; c.fillRect(X, Y, TW, TH); continue; }
      const alt = F.style === 'concrete' ? ((x >> 1) + (y >> 1)) % 2 : (x + y) % 2;
      c.fillStyle = seams ? (alt ? cc[0] : cc[1]) : cc[0];
      c.fillRect(X, Y, TW, TH);
      if (seams && (F.style === 'tiles' || (x % 2 === 0 && y % 2 === 0))) { c.strokeStyle = 'rgba(0,0,0,0.18)'; c.lineWidth = 1; c.strokeRect(X + 0.5, Y + 0.5, (F.style === 'concrete' ? 2 : 1) * TILE * sx - 1, (F.style === 'concrete' ? 2 : 1) * TILE * sy - 1); }
      if ((t === T_A || t === T_B) && !seams) { c.strokeStyle = 'rgba(0,0,0,0.14)'; c.lineWidth = 1; c.strokeRect(X + 0.5, Y + 0.5, TW - 2, TH - 2); }
    }
    // malzeme ayrıntısı
    if (F.style === 'sand') { nz(c, w, h, Math.round(9000 * w * h / 2097152), 0.06); c.strokeStyle = 'rgba(120,90,50,0.10)'; c.lineWidth = 2; for (let i = 0; i < 260; i++) { const x0 = Math.random() * w, y0 = Math.random() * h; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + 20, y0 - 6, x0 + 44, y0); c.stroke(); } }
    else if (F.style === 'pitch') stGrass(c, w, h);
    else if (F.style === 'snow') { nz(c, w, h, Math.round(7000 * w * h / 2097152), 0.05, false); c.fillStyle = 'rgba(150,190,220,0.12)'; for (let i = 0; i < 120; i++) { c.beginPath(); c.ellipse(Math.random() * w, Math.random() * h, rand(6, 30), rand(4, 14), rand(0, 3), 0, TAU); c.fill(); } }
    else if (F.style === 'grass') { for (let i = 0, nG = Math.round(9000 * w * h / 2097152); i < nG; i++) { c.fillStyle = 'rgba(' + randi(40, 90) + ',' + randi(80, 130) + ',' + randi(30, 60) + ',' + rand(0.08, 0.25) + ')'; c.fillRect(Math.random() * w, Math.random() * h, 2, 4); } c.fillStyle = 'rgba(110,90,60,0.18)'; for (let i = 0; i < 80; i++) { c.beginPath(); c.ellipse(Math.random() * w, Math.random() * h, rand(8, 30), rand(5, 16), rand(0, 3), 0, TAU); c.fill(); } }
    else if (F.style === 'asphalt') { nz(c, w, h, Math.round(9000 * w * h / 2097152), 0.08); c.fillStyle = 'rgba(0,0,0,0.25)'; for (let i = 0; i < 60; i++) { c.beginPath(); c.ellipse(Math.random() * w, Math.random() * h, rand(6, 22), rand(4, 12), rand(0, 3), 0, TAU); c.fill(); } }
    else noiseFill(c, w, h, Math.round(4000 * w * h / 2097152), 0.05);
    c.save(); c.scale(sx, sy);
    // su dalgaları
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (grid[y * MW + x] === T_WATER) {
      c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 3;
      for (let k = 0; k < 3; k++) { const yy = y * TILE + 8 + k * 12 + ((x * 7) % 6); c.beginPath(); c.moveTo(x * TILE + 4, yy); c.quadraticCurveTo(x * TILE + 20, yy - 5, x * TILE + 36, yy); c.stroke(); }
    }
    const edgeLines = (types, color, dash, lw) => {
      c.setLineDash(dash); c.lineWidth = lw || 6; c.strokeStyle = color;
      for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
        const t = grid[y * MW + x]; if (!types.includes(t)) continue;
        const X = x * TILE, Y = y * TILE;
        const e = (nx, ny, x1, y1, x2, y2) => { const n = tileAt(nx, ny); if (!types.includes(n) && n !== T_WALL && n !== T_BOX) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); } };
        e(x, y - 1, X, Y, X + TILE, Y); e(x, y + 1, X, Y + TILE, X + TILE, Y + TILE); e(x - 1, y, X, Y, X, Y + TILE); e(x + 1, y, X + TILE, Y, X + TILE, Y + TILE);
      }
      c.setLineDash([]);
    };
    if (F.lines) edgeLines([T_WATER], F.lines, [18, 12], 5);
    if (map.lines && F.lines) { c.strokeStyle = F.lines; c.lineWidth = 5; c.setLineDash([40, 30]); for (const l of map.lines) { c.beginPath(); c.moveTo(l[0] * TILE, l[1] * TILE); c.lineTo(l[2] * TILE, l[3] * TILE); c.stroke(); } c.setLineDash([]); }
    edgeLines([T_A], '#f5c451', [16, 10]); edgeLines([T_B], '#f5c451', [16, 10]);
    edgeLines([T_ATK], '#ff4655', []);
    edgeLines([T_DEF], '#1ee3cf', []);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = 'bold 230px ' + FONT; c.fillStyle = 'rgba(245,196,81,0.55)';
    for (const sname of ['A', 'B']) { const ce = MAPDATA.sites[sname].center; c.fillText(sname, (ce[0] + 0.5) * TILE, (ce[1] + 1) * TILE); }
    c.font = 'bold 34px ' + FONT; c.fillStyle = F.style === 'snow' || F.style === 'sand' ? 'rgba(60,50,40,0.45)' : 'rgba(255,255,255,0.45)';
    for (const l of MAPDATA.labels) if (l[0].length > 1) c.fillText(l[0], l[1] * TILE, l[2] * TILE + 22);
    c.restore();
  });
}

/* ---------- çizim kuyruğu ---------- */
function poolItem() {
  let it = GLX.pool[GLX.pn];
  if (!it) { it = { M: new Float32Array(16), R: new Float32Array(9), S4: new Float32Array(4), ws: null, bt: 0, bd: 0, zd: 0, pg: 0, I: 0 }; GLX.pool[GLX.pn] = it; }
  GLX.pn++;
  return it;
}
/* QR: dönüş matrisi R ile; (x, y=yükseklik, z=2D y) */
const _wR = new Array(9); function wpR(R, C, S) { for (let i = 0; i < 9; i += 3) { const a = R[i], b = R[i + 2]; _wR[i] = a * C - b * S; _wR[i + 1] = R[i + 1]; _wR[i + 2] = a * S + b * C; } return _wR; }
function QR(mesh, x, y, z, R, sx, sy, sz, col, o) {
  if (DWM && GLX.dw && (x !== 0 || z !== 0) && !(o && (o.vm || o.sky))) y += dwH(x, z); // KAT SIFIR (03r): merdivende yükseklik yalnızca çizimde
  if (FLR && GLX.flx && x < FLR.split && (x !== 0 || z !== 0) && !(o && (o.vm || o.sky))) { x += FLR.off; y += FLR.fl; } // iki kat (01f): üst kat alt katın üstünde görünür (statik dünya meshleri (0,0,0) zaten taşındı)
  if (WPS.on && !(o && (o.vm || o.wr))) { // büyük dünya: konum ve yön bükülmüş uzaya taşınır (03pg wpA)
    if (o && o.sky) { x += GLX.camV[0] - GLX.cam[0]; z += GLX.camV[2] - GLX.cam[2]; }
    else if (x !== 0 || z !== 0) { const A = WPS.a || WPS.in; if (A) { const u = x - A[0], v = z - A[1], C = A[4], S = A[5]; x = A[2] + u * C - v * S; z = A[3] + u * S + v * C; if (S) R = wpR(R, C, S); } else if (twoD(x, z) > 300) { const t = wpT(x, z), C = Math.cos(t[2]), S = Math.sin(t[2]); x = t[0]; z = t[1]; R = wpR(R, C, S); } }
  }
  const it = poolItem(), M = it.M; it.ws = null; it.bt = 0; it.I = R === RM_I3 && x === 0 && y === 0 && z === 0 && sx === 1 && sy === 1 && sz === 1 ? 1 : 0; // I: yerinde kurulmuş dünya parçası (dönüşümsüz)
  M[0] = R[0] * sx; M[1] = R[1] * sx; M[2] = R[2] * sx; M[3] = 0;
  M[4] = R[3] * sy; M[5] = R[4] * sy; M[6] = R[5] * sy; M[7] = 0;
  M[8] = R[6] * sz; M[9] = R[7] * sz; M[10] = R[8] * sz; M[11] = 0;
  M[12] = x; M[13] = y; M[14] = z; M[15] = 1;
  for (let i = 0; i < 9; i++) it.R[i] = R[i];
  it.mesh = mesh; it.col = col; it.em = (o && o.em) || ZERO3; it.lit = (o && o.lit === 0) ? 0 : 1; it.tex = (o && o.tex) || null;
  it.add = !!(o && o.add); it.xray = !!(o && o.xray); it.vm = !!(o && o.vm); it.sky = !!(o && o.sky);
  it.det = (o && o.det) || null; it.detS = (o && o.detS) || 0; it.detO = (o && o.detO) || null; it.cut = (o && o.cut) || 0;
  it.te = (o && o.te) || 0; it.ts = (o && o.ts) || 1; it.to = (o && o.to) || null; it.mt = o ? o.mt : null;
  const tr = col[3] < 0.999 || it.add || it.xray;
  if (tr) { { const c = GLX.camV || GLX.cam; it.dist = (x - c[0]) ** 2 + (y - c[1]) ** 2 + (z - c[2]) ** 2; } GLX.tq.push(it); } else GLX.oq.push(it);
  return it;
}
const _R = new Array(9);
function Q(mesh, x, y, z, a, pitch, sx, sy, sz, col, o) { return QR(mesh, x, y, z, rotMat(a, pitch, o && o.roll, _R), sx, sy, sz, col, o); }
/* İki 3D nokta arasında ince kutu (iz, ışın, çizgi) */
function Qline(x1, y1, z1, x2, y2, z2, w, col, o) {
  const dx = x2 - x1, dz = z2 - z1, dy = y2 - y1, hl = Math.hypot(dx, dz), l = Math.hypot(hl, dy);
  if (l < 0.01) return;
  QR('box', (x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2, rotMat(Math.atan2(dz, dx), Math.atan2(dy, hl), 0, _R), l, w, w, col, o);
}
let _boundTex = null;
let _detOn = true, _cut = 0, _te = 0, _ts = 1, _toOn = false, _idM = false, _wc = false, _em0 = false, _lit = -1;
/* programı değiştir (temel / güneşli): her programın kendi uniform değerleri vardır, önbellek sıfırlanır */
function glUse(P) { if (GLX.cur === P) return; GLX.cur = P; GLX.L = P.L; GLX.gl.useProgram(P.pr); _boundTex = null; _detOn = true; _toOn = true; _cut = -1; _te = -1; _ts = 0; GLX._bn = -1; _idM = _wc = _em0 = false; _lit = -1; TX._mt = -99; OW._xp = -1; }
function glBindMesh(gl, b) {
  const X = GLX.vx; if (X) { let v = b._va; if (v) { X.bindVertexArrayOES(v); return; } v = b._va = X.createVertexArrayOES(); X.bindVertexArrayOES(v); for (let i = 0; i < 4; i++) gl.enableVertexAttribArray(i); } // VAO: ilk seferde tarif edilir, sonra tek çağrı
  gl.bindBuffer(gl.ARRAY_BUFFER, b); const q = b.q; if (q) { // sıkışık (pkPut)
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, q, 0); if (q === 28) gl.vertexAttribPointer(1, 4, gl.BYTE, true, 28, 12); else gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 36, 12); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, q, q - 12); gl.vertexAttribPointer(3, 2, gl.FLOAT, false, q, q - 8); return;
  }
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 44, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 44, 12);
  gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 44, 24); gl.vertexAttribPointer(3, 2, gl.FLOAT, false, 44, 36);
}
/* tamponu ve onun köşe dizisi nesnesini sil (nesne kalırsa bellek boşalmaz) */
function glDelBuf(b) { if (!b) return; const gl = GLX.gl; if (b._va && GLX.vx) { GLX.vx.bindVertexArrayOES(null); GLX.vx.deleteVertexArrayOES(b._va); b._va = null; } gl.deleteBuffer(b); }
function glDrawItem(it) {
  const gl = GLX.gl, L = GLX.L, m = GLX.meshes[it.mesh];
  if (!m) return;
  if (m.ch) { // parçalı dünya meshi (birim dönüşümle çizilir): görünmeyen parçaları atla
    let any = false;
    for (const c of m.ch) if (c.vis = bbVisible(c.bb, m.far)) any = true;
    if (!any) return;
  } else glBindMesh(gl, m.b);
  if (!it.I || !_idM) { gl.uniformMatrix4fv(L.uM, false, it.M); gl.uniformMatrix3fv(L.uR, false, it.R); _idM = !!it.I; } // aynı değer iki kez gönderilmez
  if (it.col !== COL.white || !_wc) { gl.uniform4fv(L.uCol, it.col); _wc = it.col === COL.white; } if (it.em !== ZERO3 || !_em0) { gl.uniform3fv(L.uEm, it.em); _em0 = it.em === ZERO3; } if (it.lit !== _lit) { _lit = it.lit; gl.uniform1f(L.uLit, _lit); }
  const ul = GLX.cur.ul, tx = ul ? ulItem(it, L) : it.tex || GLX.tex.white; // ULTRA (07zv): malzeme dokuları
  if (L.uBn) bkUni(it, L);
  if (GLX.cur === TX.P) txItem(it, L); else if (GLX.cur.ow) { txItem(it, L); owItem(it, L); }
  if (it.det && !ul) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, it.det); gl.activeTexture(gl.TEXTURE0); gl.uniform1f(L.uDetS, it.detS); gl.uniform2fv(L.uDetO, it.detO || ZERO2); _detOn = true; }
  else if (_detOn) { gl.uniform1f(L.uDetS, 0); _detOn = false; }
  if (tx !== _boundTex) { gl.bindTexture(gl.TEXTURE_2D, tx); _boundTex = tx; }
  if ((it.cut || 0) !== _cut) { _cut = it.cut || 0; gl.uniform1f(L.uCut, _cut); }
  if (it.te !== _te) { _te = it.te; gl.uniform1f(L.uTE, _te); }
  if (it.ts !== _ts) { _ts = it.ts; gl.uniform1f(L.uTS, _ts); }
  if (it.to || _toOn) { gl.uniform2fv(L.uTO, it.to || ZERO2); _toOn = !!it.to; }
  if (m.ch) { for (const c of m.ch) if (c.vis) { glBindMesh(gl, c.b); gl.drawArrays(gl.TRIANGLES, 0, c.n); GLX.stV += c.n; } }
  else { gl.drawArrays(gl.TRIANGLES, m.f || 0, m.n); GLX.stV += m.n; }
}
function glBeginFrame(clear) {
  const gl = GLX.gl;
  gl.viewport(0, 0, GLX.cv.width, GLX.cv.height);
  gl.clearColor(clear[0], clear[1], clear[2], 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  GLX.oq.length = 0; GLX.tq.length = 0; GLX.pn = 0; _boundTex = null; GLX.stV = 0;
}
function glSetCamera(ex, ey, ez, yaw, pitch, fovY, aspect) {
  const lx = ex, lz = ez, ly = yaw; if (WPS.on) { const A = WPS.in; if (A) { const u = ex - A[0], v = ez - A[1]; ex = A[2] + u * A[4] - v * A[5]; ez = A[3] + u * A[5] + v * A[4]; yaw += Math.atan2(A[5], A[4]); } else { const t = wpT(ex, ez, yaw); ex = t[0]; ez = t[1]; yaw += t[2]; } } GLX.camV = [ex, ey, ez]; GLX.camYawV = yaw; // GLX.cam mantık konumu, camV görünen
  const fx = Math.cos(yaw) * Math.cos(pitch), fy = Math.sin(pitch), fz = Math.sin(yaw) * Math.cos(pitch);
  m4LookAt(GLX.view, ex, ey, ez, ex + fx, ey + fy, ez + fz);
  m4Persp(GLX.proj, fovY, aspect, 3, WPS.on ? CY_FAR : 7500 * MS);
  m4Mul(GLX.vp, GLX.proj, GLX.view);
  GLX.cam[0] = lx; GLX.cam[1] = ey; GLX.cam[2] = lz; GLX.fovY = fovY; GLX.camYaw = ly;
  glFrustum();
}
/* kameranın ve ışığın her programa ortak değerleri */
function glCommon(L) { const gl = GLX.gl;
  gl.uniformMatrix4fv(L.uVP, false, GLX.vp); gl.uniform3fv(L.uCam, GLX.camV || GLX.cam);
  gl.uniform3fv(L.uFogC, GLX.fogCol); gl.uniform3fv(L.uL, GLX.light); gl.uniform3fv(L.uAD, GLX.ad); gl.uniform3fv(L.uLC, GLX.lc);
  gl.uniform4fv(L.uHL, GLX.hl); gl.uniform4fv(L.uHD, GLX.hd); gl.uniform4fv(L.uWd, GLX.wd || ZERO4); gl.uniform2fv(L.uFog, GLX.fog); // kafa lambası (gece, 07o) · rüzgâr (03ph)
}
function glFlush() {
  _idM = _wc = _em0 = false; _lit = -1; btBuild(); const ow = owWant() && owBegin(), txs = !ow && txWant() && txUse(), gl = GLX.gl, L = GLX.L; // ow: dış dünya ışığı (07zx)
  if (!ow) glCommon(L);
  // önce opak dünya (önden arkaya yakın sıra: duvar/zemin), SONRA gökyüzü yalnızca boş kalan piksellere
  // (derinlik testiyle) — ekranın büyük kısmında gökyüzü boşuna boyanmaz
  if (txs && TX.sc === 2) txMirror();
  gl.disable(gl.BLEND); gl.depthMask(true); gl.enable(gl.DEPTH_TEST);
  if (ow) owOpaque(); else if (ULT.on) ulOpaque(); else if (WPS.on && !(txs && TX.sc === 2)) owOpaque(); else for (const it of GLX.oq) if (!it.vm && !it.sky) glDrawItem(it);
  gl.uniform2fv(L.uFog, [1e6, 2e6]); gl.depthMask(false); gl.enable(gl.BLEND);
  if (ow) owSky(); else if (ULT.on) ulSky(); else for (const it of GLX.oq) if (it.sky) { gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); glDrawItem(it); }
  if (!ow) for (const it of GLX.tq) if (it.sky) { if (it.add) gl.blendFunc(gl.SRC_ALPHA, gl.ONE); else gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); glDrawItem(it); }
  if (ow) owMid(); else if (ULT.on) ulMid(); // ULTRA: köşe gölgesi, yansıma, güneş huzmesi (saydamlardan önce)
  gl.uniform2fv(L.uFog, GLX.fog); gl.disable(gl.BLEND); gl.depthMask(true);
  if (!BT.on) GLX.tq.sort((a, b) => b.dist - a.dist);
  gl.enable(gl.BLEND); gl.depthMask(false);
  if (BT.on) btTrans(); else for (const it of GLX.tq) {
    if (it.vm || it.sky) continue;
    if (it.add) gl.blendFunc(gl.SRC_ALPHA, gl.ONE); else gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    if (it.xray) gl.disable(gl.DEPTH_TEST);
    glDrawItem(it);
    if (it.xray) gl.enable(gl.DEPTH_TEST);
  }
  gl.depthMask(true); gl.disable(gl.BLEND); if (ow) owEnd(); else if (txs) txEnd(); else TX.sc = 0; OW.want = false;
}
/* Silah görünümü: derinlik temizlenir, kamera uzayında ayrı projeksiyon */
function glFlushViewmodel(aspect) {
  const gl = GLX.gl, L = GLX.L;
  gl.clear(gl.DEPTH_BUFFER_BIT);
  m4Persp(GLX.projVM, 1.05, aspect, 0.5, 400);
  gl.uniformMatrix4fv(L.uVP, false, GLX.projVM); gl.uniform3fv(L.uCam, ZERO3); gl.uniform2fv(L.uFog, [5000, 6000]);
  gl.uniform3fv(L.uL, [0.3, 0.8, 0.5]); gl.uniform3fv(L.uAD, GLX.hl[3] > 0 ? [0.4, 0.5, 0] : [0.5, 0.7, 0]); gl.uniform3fv(L.uLC, GLX.hl[3] > 0 ? [0.86, 0.88, 0.96] : [1, 1, 1]); // gece: elindeki silah biraz loş
  gl.uniform4fv(L.uHL, ZERO4);
  for (const it of GLX.oq) if (it.vm) glDrawItem(it);
  gl.enable(gl.BLEND); gl.depthMask(false); gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
  for (const it of GLX.tq) if (it.vm) glDrawItem(it);
  gl.depthMask(true); gl.disable(gl.BLEND);
}
/* Dünya noktasını ekran pikseline çevir (HUD etiketleri için) */
function worldToScreen(x, h, y) {
  if (FLR && x < FLR.split) { x += FLR.off; h += FLR.fl; } // üst kat (01f)
  if (DWM) h += dwH(x, y);
  const m = GLX.vp;
  const cx = m[0] * x + m[4] * h + m[8] * y + m[12], cy = m[1] * x + m[5] * h + m[9] * y + m[13], cw = m[3] * x + m[7] * h + m[11] * y + m[15];
  if (cw <= 1) return null;
  return [(cx / cw * 0.5 + 0.5) * W, (1 - (cy / cw * 0.5 + 0.5)) * H, cw];
}
