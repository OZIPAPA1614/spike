/* =====================================================================
   07zv · ULTRA GRAFİK (AYARLAR → KALİTE → ULTRA; spk_ultra = '1', kapalıyken hiçbir ek iş yapılmaz, eski çizim aynen kalır)
   · Dokular: 07zu'daki malzemeler ekran kartında üretilir (kare başına en çok bir tane; hazır olana kadar eski doku) → renk + kabartma (normal, pürüz, yükseklik).
   · Yüzey shader'ı (UL_FS): paralaks derinlik, kabartma, pürüze göre parlama, gök yansıması, yerden yansıyan ışık, gölgede açılan yarı gölge (07zt haritası),
     gece lambasında kabartma, patlama / namlu / ateş ışığı yüzeylere vurur (en parlak 4 ışık), akan su ve lav.
   · Gökyüzü tam ekran shader'dır: hacimli bulut, güneş, yıldızlar, samanyolu, ay, gezegen.
   · Kare HDR tuvale çizilir (ulBegin) → glFlush ortasında (ulMid) köşe gölgesi (SSAO), ıslak / cilalı zemin ve suda ekran içi yansıma (SSR), güneş huzmesi →
     sonda (ulEnd) ışık taşması (bloom), ton eşleme, renk, kenar yumuşatma (FXAA) + keskinlik.
   · YENİ DOKULAR düğmesi (spk_tex, texPref): malzemelerin renk dokusu YÜKSEK / ORTA / DÜŞÜK'te eski shader'la da kullanılabilir (txSet → 07b render3D), ULTRA'da kapatılabilir.
   · Destek yoksa ya da hata olursa ULT.bad → kendiliğinden YÜKSEK'e döner. Yalnızca görüntü: çarpışma, görüş, isabet değişmez; HUD ayrı tuvaldir.
   ===================================================================== */
const ULT = { on: false, bad: false, why: '', Ps: null, Pn: null, sky: null, pp: null, q: [], mt: null, th: null, N: 0, t: null, hf: 0, ext: false, lod: false, gen: 0, nb: null, det: null, w: 0, h: 0, op: 0, water: 0, in: 0, pl: new Float32Array(16), pc: new Float32Array(12), cam: null };
function ultraPref() { try { return localStorage.getItem('spk_ultra') === '1' && SETTINGS.gfx === 'high'; } catch (e) { return false; } }
function ultraSet(on) { try { localStorage.setItem('spk_ultra', on ? '1' : '0'); } catch (e) { } if (on) { if (ULT.bad || ULT.tbad) ulMatFree(); ULT.bad = ULT.tbad = false; ULT.why = ''; } else if (GLX.ok) ulFree(); }
/* YENİ DOKULAR (spk_tex): seçilmemişse ULTRA'da açık, ötekilerde kapalı; '1' her kalitede açık, '0' ULTRA'da da kapalı (eski dokular, yeni ışık) */
function texPref() { let v = null; try { v = localStorage.getItem('spk_tex'); } catch (e) { } return v === '1' || v !== '0' && ultraPref(); }
function texSet(on) { try { localStorage.setItem('spk_tex', on ? '1' : '0'); } catch (e) { } if (!on || ULT.tbad) ulMatFree(); ULT.tbad = false; }
/* bu karede kullanılacak malzemeler (ULTRA dışında; ULTRA kendi seçer: ulItem) */
const TX_NO = {};
function txSet() { if (ULT.on) return TX_NO; if (!texPref() || ULT.tbad || PKMAP || DWM || FN.on && !S || !GLX.ok) return TX_NO; try { ulMats(); } catch (e) { ULT.tbad = true; console.warn('yeni dokular kapatıldı:', e); GLX.gl.bindFramebuffer(GLX.gl.FRAMEBUFFER, null); GLX.gl.enable(GLX.gl.DEPTH_TEST); GLX.gl.depthMask(true); GLX.gl.viewport(0, 0, GLX.cv.width, GLX.cv.height); } glUse(GLX.base); return ULT.mt && !ULT.tbad ? (ULT.mt.floor && ULT.mt.floor.w > 1 ? { wall: ULT.mt.wall, crate: ULT.mt.crate, low: ULT.mt.low } : ULT.mt) : TX_NO; }
const txOpt = (m, t) => m ? { tex: m.a, ts: m.g ? -m.s : m.s, te: m.g ? 0.75 : 0 } : { tex: t };
function ulMatFree() { const gl = GLX.gl, dm = m => { if (m && m.n) { gl.deleteTexture(m.a); gl.deleteTexture(m.n); } }; if (!gl) return; if (ULT.mt) for (const k in ULT.mt) dm(ULT.mt[k]); dm(ULT.det); ULT.det = null; ULT.mt = null; ULT.th = null; ULT.N = 0; ULT.q = []; _boundTex = null; }
/* kapatılınca ekran kartı belleği boşalır */
function ulFree() {
  const gl = GLX.gl, T = ULT.t; if (!gl || ULT.on) return; if (T) { for (const k of T.all) { gl.deleteTexture(k.t); gl.deleteFramebuffer(k.f); } gl.deleteTexture(T.d); ULT.t = null; } ulMatFree();
}
function ultraOn() { return !ULT.bad && GLX.ok && ultraPref() && !PKMAP && !DWM && !(FN.on && !S); }

const UL_NOISE = `
float h1(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1.0, 0.0)), f.x), mix(h1(i + vec2(0.0, 1.0)), h1(i + 1.0), f.x), f.y); }
float fb(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * vn(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.1; a *= 0.5; } return s; }
`;
/* su yüzeyinin eğimi: dalgalar + küçük kıpırtı (SSR de aynısını kullanır) */
const UL_WAVE = `
vec3 wave(vec2 p, float t){ vec2 g = vec2(0.0); p *= 0.021; float a = 1.0, f = 1.0;
  for (int i = 0; i < 6; i++) { float k = float(i) * 2.39996; vec2 d = vec2(cos(k), sin(k)); g += d * a * cos(dot(p, d) * f * 2.1 + t * (0.9 + 0.35 * float(i))) * 0.5; f *= 1.75; a *= 0.72; }
  vec2 q = p * 9.0 + t * 0.35; float n = vn(q); g += vec2(vn(q + vec2(0.35, 0.0)) - n, vn(q + vec2(0.0, 0.35)) - n) * 2.4; return normalize(vec3(-g.x * 0.085, 1.0, -g.y * 0.085)); }
`;
const UL_FS = `precision highp float;
#define PI 3.14159265
varying vec3 vN; varying vec3 vC; varying vec2 vT; varying vec3 vP;
uniform vec3 uCam; uniform vec4 uCol; uniform vec3 uEm; uniform float uLit; uniform float uCut; uniform float uTE; uniform vec2 uTO; uniform sampler2D uTex; uniform sampler2D uDet; uniform sampler2D uNt; uniform vec3 uFogC; uniform vec2 uFog; uniform vec3 uL; uniform vec3 uAD; uniform vec3 uLC; uniform vec4 uHL; uniform vec4 uHD;
uniform vec4 uNM; uniform vec4 uMt; uniform vec4 uTm; uniform vec3 uK0; uniform vec3 uK1; uniform vec3 uKg; uniform vec3 uKs; uniform vec4 uPL[4]; uniform vec3 uPC[4];
${UL_NOISE}${UL_WAVE}
#ifdef SUN
${SUN_GLSL}
float sunU(vec3 P, vec3 N){ // yarı gölge: gölgeyi düşüren şey ne kadar yukarıdaysa kenar o kadar yumuşak
  vec3 p = P + N * uSN.w; float h = (p.y - uS0.z) * uS0.w + 0.00035, s = 1.0; vec2 uv = (p.xz - p.y * uS0.xy - uS1.xy) * uS1.zw;
  if (lit01(uv) > 0.5) {
    float e = 1.0 / uSN.x, b = 0.0, n = 0.0;
    for (int i = 0; i < 8; i++) { float a = float(i) * 2.39996, r = (1.0 + float(i) * 0.9) * e; float d = upk(texture2D(uSh, uv + vec2(cos(a), sin(a)) * r)) - h; if (d > 0.0) { b += d; n += 1.0; } }
    if (n > 0.5) { float w = clamp(b / n / uS0.w * 0.022 * uS1.z * uSN.x, 0.75, 6.0) * e; s = 0.0; for (int i = 0; i < 9; i++) { float a = float(i) * 2.39996, r = sqrt((float(i) + 0.3) / 9.0) * w; s += tap(uSh, uv + vec2(cos(a), sin(a)) * r, uSN.x, h); } s /= 9.0; }
  }
  if (uSN.y > 0.5 && s > 0.0) { p = P + N * 1.6; h = (p.y - uS0.z) * uS0.w + 0.0005; uv = (p.xz - p.y * uS0.xy - uS2.xy) * uS2.zw; if (lit01(uv) > 0.5) { float r = 0.8 / uSN.y; s = min(s, 0.25 * (tap(uSd, uv + vec2(r, 0.0), uSN.y, h) + tap(uSd, uv - vec2(r, 0.0), uSN.y, h) + tap(uSd, uv + vec2(0.0, r), uSN.y, h) + tap(uSd, uv - vec2(0.0, r), uSN.y, h))); } }
  return s;
}
#endif
#ifdef LOD
#define TX(t, u) texture2DGradEXT(t, u, ux, uy)
#else
#define TX(t, u) texture2D(t, u)
#endif
float lum(vec3 c){ return dot(c, vec3(0.3, 0.59, 0.11)); }
float vn3(vec3 p){ float i = floor(p.z), f = fract(p.z); f = f * f * (3.0 - 2.0 * f); return mix(vn(p.xy + i * 37.0), vn(p.xy + i * 37.0 + 37.0), f); }
vec3 skyG(vec3 d){ return mix(uK0 * (1.0 - 0.15 * smoothstep(0.02, 0.3, -d.y)), uK1, pow(clamp(d.y, 0.0, 1.0), 0.55)); }
float ggx(vec3 N, vec3 V, vec3 Li, float ro){ vec3 H = normalize(V + Li); float a = max(ro * ro, 0.012), a2 = a * a, nh = max(dot(N, H), 0.0), q = nh * nh * (a2 - 1.0) + 1.0, k = a * 0.5 + 0.02, nl = max(dot(N, Li), 0.0), nv = max(dot(N, V), 0.02); return min(a2 / (PI * q * q) * 0.25 / ((nl * (1.0 - k) + k) * (nv * (1.0 - k) + k)), 60.0) * nl; }
void main(){
  vec3 V = uCam - vP; float vD = length(V); V /= max(vD, 0.001);
  vec3 gN = normalize(vN), N = gN, px = dFdx(vP), py = dFdy(vP); float md = uNM.x, ro = uMt.x, me = uMt.y, glw = 0.0, wet = 0.0, al = uCol.a; vec3 base; vec3 xe = vec3(0.0);
  if (md > 0.5 && md < 2.5) { // ---- üretilmiş malzeme: duvar / kasa / siper (1), zemin (2)
    bool fl = md > 1.5; vec2 uv = (fl ? vP.xz : vT) * uNM.y, ux = dFdx(uv), uy = dFdy(uv);
    vec3 a = cross(py, gN), b = cross(gN, px); float dt = dot(px, a); dt = abs(dt) < 1e-9 ? 1e-9 : dt; vec3 gu = (a * ux.x + b * uy.x) / dt, gv = (a * ux.y + b * uy.y) / dt; float nv = dot(V, gN);
#ifdef LOD
    float dp = uNM.z * (1.0 - smoothstep(420.0, 1000.0, vD)); // paralaks
    if (dp > 0.02 && nv > 0.05) { vec2 st = -vec2(dot(V, gu), dot(V, gv)) / max(nv, 0.24) * dp / 12.0, q = uv; float z = 1.0, hh = 1.0, hp = 1.0; for (int i = 0; i < 12; i++) { hp = hh; hh = texture2DGradEXT(uNt, q, ux, uy).a; if (hh >= z) break; q += st; z -= 0.0833; } if (z < 0.999) { float A = max(hh - z, 0.0), B = max(z + 0.0833 - hp, 0.0); q -= st * A / max(A + B, 0.001); } uv = q; }
#endif
    vec4 nt = TX(uNt, uv), tx;
    if (fl) {
      vec4 m = TX(uDet, uv); tx = texture2D(uTex, vT);
      if (uMt.w > 0.5) { vec2 u2 = vec2(uv.y, -uv.x) * 0.71 + 0.37; float k = smoothstep(0.36, 0.64, vn(vP.xz / 300.0)); vec4 m2 = texture2D(uDet, u2), n2 = texture2D(uNt, u2); n2.xy = vec2(1.0 - n2.y, n2.x); m = mix(m, m2, k); nt = mix(nt, n2, k); } // tekrar gizlenir
      if (uMt.w > 1.5) { float g = smoothstep(0.03, 0.1, tx.g - max(tx.r, tx.b)); vec2 sg = abs(fract(vP.xz / 160.0 + 0.5) - 0.5) * 160.0; float cn = fb(vP.xz / 26.0), cs = smoothstep(2.2, 0.8, min(sg.x, sg.y)); m = mix(vec4(vec3((0.4 + 0.2 * cn) * (1.0 - 0.45 * cs)), 0.0), m, g); nt = mix(vec4(0.5, 0.5, 0.42 + 0.4 * cn, 0.8), nt, g); } // STADYUM: çim yalnızca sahada
      base = vC * uCol.rgb * tx.rgb * m.rgb * 2.0; me = m.a * 0.6; base = mix(base, lum(base) * vec3(0.95, 1.16, 0.6), 0.42 * smoothstep(0.03, 0.12, tx.g - max(tx.r, tx.b))); // boyanın yeşili doğala yaklaşır
    } else { tx = TX(uTex, uv); base = vC * uCol.rgb * tx.rgb; if (uNM.w > 0.0) glw = tx.a * uNM.w; else me = tx.a; }
    ro = nt.b; vec2 n = nt.rg * 2.0 - 1.0; N = normalize(gN * sqrt(max(1.0 - dot(n, n), 0.04)) + normalize(gu) * n.x + normalize(gv) * n.y);
    base *= 0.86 + 0.28 * vn(vec2(vP.x + vP.y * 0.7, vP.z + vP.y * 0.4) / 210.0);
  } else if (md > 2.5) { // ---- su (3) / lav, zehir (4)
    float t = uTm.x;
    if (md < 3.5) { // derin renk + dipte ışık kırılması; gök ve çevre SSR ile yansır
      N = wave(vP.xz, t); ro = 0.05; float nv = max(dot(N, V), 0.0); vec2 q = vP.xz * 0.034 + N.xz * 3.0; float a = vn(q + vec2(t * 0.22, -t * 0.16)), b = vn(q * 1.27 + vec2(5.0 - t * 0.19, t * 0.21)), k = 1.0 - abs(a - b) * 3.2; base = uCol.rgb * mix(0.34, 0.62, nv) + uCol.rgb * vec3(0.9, 1.1, 1.1) * pow(max(k, 0.0), 5.0) * 0.42 * nv; if (uEm.g > 0.2) { float z = smoothstep(0.35, 0.7, fb(vP.xz / 120.0 + N.xz * 1.6 + t * 0.03)); base *= 0.5; xe = uEm * (0.12 + 0.5 * z * z); vec2 c = vP.xz / 26.0, i = floor(c); float e = h1(i), u = fract(t * (0.25 + 0.3 * e) + e * 7.0), r = length(fract(c) - 0.5 - (vec2(h1(i + 4.0), e) - 0.5) * 0.5); xe += uEm * step(0.72, h1(i + 8.0)) * smoothstep(0.05, 0.0, abs(r - 0.22 * u)) * (1.0 - u) * 1.4; } }
    else { // lav / zehirli atık: kabuk adaları arasında parlayan akıntı
      vec2 p = vP.xz / 88.0, w = vec2(fb(p + t * 0.03), fb(p + 5.2 - t * 0.025)); float n = fb(p * 1.5 + w * 2.2 + t * 0.02), m = vn(vP.xz * 0.11), k = smoothstep(0.41, 0.66, n + (m - 0.5) * 0.05), ed = smoothstep(0.38, 0.46, n) * (1.0 - smoothstep(0.46, 0.56, n)); base = uCol.rgb * mix(0.07, 0.4, k) * (0.6 + 0.8 * m); xe = uEm * (pow(k, 1.6) * 0.75 + 0.5 * ed * ed) + uEm * vec3(1.0, 0.85, 0.5) * pow(k, 6.0) * 0.55; ro = mix(0.85, 0.28, k); float e = fb(p * 1.5 + vec2(0.07, 0.0) + w * 2.2 + t * 0.02) - n, e2 = fb(p * 1.5 + vec2(0.0, 0.07) + w * 2.2 + t * 0.02) - n; N = normalize(vec3(-e * 6.0, 1.0, -e2 * 6.0)); }
  } else { // ---- fotoğraf dokulu / düz renkli her şey
    vec4 tx = texture2D(uTex, vT + uTO); if (tx.a < uCut) discard; base = vC * uCol.rgb * tx.rgb; al *= tx.a;
    if (md < -1.5) { vec2 q = (vT + uTO) * uNM.y, qx = dFdx(q), qy = dFdy(q); vec3 a = cross(py, gN), b = cross(gN, px); float dt = dot(px, a); dt = abs(dt) < 1e-9 ? 1e-9 : dt; vec3 gu = (a * qx.x + b * qy.x) / dt, gv = (a * qx.y + b * qy.y) / dt; float lu = length(gu), lv = length(gv); if (lu > 1e-5 && lv > 1e-5) { vec4 nt = texture2D(uNt, q); vec2 n = (nt.rg * 2.0 - 1.0) * uNM.z; N = normalize(gN + gu / lu * n.x + gv / lv * n.y); base *= 1.0 + (nt.a - 0.5) * 0.45 * min(uNM.z * 2.0, 1.0); ro = clamp(ro + (nt.b - 0.82) * 0.9, 0.12, 0.95); } }
    else if (md < -0.5) { vec3 an = abs(gN); vec2 q = an.y > 0.6 ? vP.xz : an.x > an.z ? vP.zy : vP.xy; vec3 T = an.x > an.z && an.y <= 0.6 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0), B = an.y > 0.6 ? vec3(0.0, 0.0, 1.0) : vec3(0.0, 1.0, 0.0); vec4 nt = texture2D(uNt, q / 130.0); vec2 n = (nt.rg * 2.0 - 1.0) * uNM.z; N = normalize(gN + T * n.x + B * n.y); base *= 0.8 + 0.4 * nt.a; base *= 0.9 + 0.2 * vn(q / 170.0);
      if (uMt.w > 0.5 && max(an.x, max(an.y, an.z)) < 0.992 && (vC.g > vC.r * 1.08 && vC.g > vC.b * 1.12 || uMt.w > 1.5 && vC.r > 0.75 && vC.b > 0.5 && vC.r > vC.g * 1.12)) { float a = vn3(vP * 0.16), b = vn3(vP * 0.42 + 9.0), l = a * 0.55 + b * 0.45, k = 1.0 - smoothstep(1500.0, 4200.0, vD); if (abs(dot(V, gN)) < 0.62 * l * k) discard; float s = smoothstep(0.25, 0.7, l); base *= mix(1.0, 0.45 + 0.95 * s, 0.35 + 0.65 * k); vec3 e = vec3(vn3(vP * 0.42 + vec3(9.6, 9.0, 9.0)), vn3(vP * 0.42 + vec3(9.0, 9.6, 9.0)), vn3(vP * 0.42 + vec3(9.0, 9.0, 9.6))) - b; N = normalize(gN - e * 2.2 * k); ro = 0.8; } } // ağaç: yaprak kümeleri, tırtıklı kenar
    if (uMt.z > 0.0) { vec2 dx = dFdx(vT), dy = dFdy(vT); float h0 = lum(tx.rgb), hx = lum(texture2D(uTex, vT + uTO + dx).rgb) - h0, hy = lum(texture2D(uTex, vT + uTO + dy).rgb) - h0; vec3 r1 = cross(py, N), r2 = cross(N, px); float de = dot(px, r1); vec3 g = sign(de) * (hx * r1 + hy * r2) * uMt.z; N = normalize(abs(de) * N - g); }
    if (md > -0.5 && uMt.w > 0.5 && uMt.w < 1.5) { vec2 q = vP.xz * uNM.y; vec3 m = texture2D(uDet, q).rgb; float h0 = lum(m), hx = lum(texture2D(uDet, q + dFdx(q)).rgb) - h0, hy = lum(texture2D(uDet, q + dFdy(q)).rgb) - h0; base *= m * 2.0; vec3 r1 = cross(py, gN), r2 = cross(gN, px); float de = dot(px, r1); N = normalize(abs(de) * gN - sign(de) * (hx * r1 + hy * r2) * 1.6); } // eski zemin fotoğrafı
    if (md > -0.5 && uMt.w > 3.5) { float t = uTm.x; vec3 q = vP * 0.026 + vec3(0.0, -t * 0.12, t * 0.05); q += (vec3(vn3(q * 1.7), vn3(q * 1.7 + 11.0), vn3(q * 1.7 + 23.0)) - 0.5) * 1.3; float n = vn3(q) * 0.46 + vn3(q * 2.3 + 4.0) * 0.28 + vn3(q * 4.9) * 0.16 + vn3(q * 10.3) * 0.1; base *= (0.5 + 1.1 * smoothstep(0.22, 0.8, n)) * (0.85 + 0.35 * gN.y); if (al < 0.5) al *= smoothstep(0.38, 0.62, n) * 1.8 * smoothstep(0.0, 0.5, abs(dot(V, gN))); } // duman: kıvrımlı, üstü aydınlık
    else if (md > -0.5 && uMt.w > 2.8) { float t = uTm.x, n = vn3(vP * vec3(0.075, 0.05, 0.075) + vec3(0.0, -t * 3.4, t * 0.6)) * 0.65 + vn3(vP * 0.17 + vec3(4.0, -t * 5.5, 0.0)) * 0.35, y = clamp(vT.y, 0.0, 1.0), k = smoothstep(0.02, 0.34, n + 0.16 - y * 0.72) * pow(abs(dot(V, gN)), 1.4); al *= k * 1.5; base = mix(base, vec3(1.0, 0.82, 0.42) * max(base.r, base.g), k * (1.0 - y) * 0.6) * 1.7; } // alev dili
    else if (md > -0.5 && uMt.w > 2.4) base *= 1.45; // ateş, ışın, namlu: parlaklık taşar
  }
  // ---- ışık
  float gl0 = max(dot(gN, uL), 0.0), NL = max(dot(N, uL), 0.0), sh = smoothstep(0.0, 0.1, gl0); vec3 sc = vec3(1.0);
#ifdef SUN
  sh = (gl0 > 0.0 && uLit > 0.5) ? sunU(vP, gN) * sh : 0.0; sc = uSC;
#endif
  vec3 F0 = mix(vec3(0.04), base, me), amb = uAD.x * mix(uKg, uKs, N.y * 0.5 + 0.5), lt = amb + uAD.y * NL * sh * sc;
  vec3 c = mix(base, base * (1.0 - 0.35 * me) * lt * uLC, uLit) + uEm * step(md, 2.5) + xe + base * (uTE + glw);
  float nv = max(dot(N, V), 0.0), fr = pow(1.0 - nv, 5.0), gs = 1.0 - ro; vec3 Fe = F0 + (max(vec3(gs), F0) - F0) * fr;
  c += uLit * sh * uAD.y * sc * Fe * ggx(N, V, uL, ro) * 1.5; // güneş parlaması
  float ri = 0.0, on = step(0.5, uTm.z);
  bool flr = (md > 1.5 && md < 3.5) && on > 0.5 && gN.y > 0.7;
  if (flr) { ri = clamp(lum(Fe) * gs * gs * (md > 2.5 ? 2.6 : 1.7) + (md > 2.5 ? 0.05 : 0.0), 0.0, 0.9); c *= 1.0 - 0.75 * ri; } // zemin ve su: yansıma ekrandan (SSR) gelir, gücü alfa kanalında
  else c += uLit * uTm.y * Fe * gs * gs * skyG(reflect(-V, N)) * (0.35 + 0.65 * sh);
  if (uHL.w > 0.0) { // gece: kafa lambası
    vec3 lv = vP - uHL.xyz; float dl = max(length(lv), 0.001); vec3 ld = lv / dl; float sp = smoothstep(uHD.w - 0.02, uHD.w + 0.085, dot(ld, uHD.xyz)), at = clamp(1.0 - dl / 1080.0, 0.0, 1.0), q = uHL.w * sp * at * at * uLit;
    c += vec3(1.0, 0.95, 0.84) * q * (base * mix(0.32, 1.12, max(dot(N, -ld), 0.0)) + Fe * ggx(N, V, -ld, max(ro, 0.16)) * 1.3);
  }
  for (int i = 0; i < 4; i++) if (uPL[i].w > 0.0) { vec3 d = uPL[i].xyz - vP; float l = max(length(d), 0.01), at = max(1.0 - l / uPL[i].w, 0.0); d /= l; c += uPC[i] * (uLit * at * at) * (base * (max(dot(N, d), 0.0) * 0.85 + 0.15) + Fe * ggx(N, V, d, max(ro, 0.2))); }
  if (uLit < 0.5 && on > 0.5 && md < 2.5) c *= 1.0 + 0.6 * smoothstep(0.6, 1.1, max(c.r, max(c.g, c.b))); // ışıklı yüzeyler parlar (bloom)
  float f = clamp((vD - uFog.x) / (uFog.y - uFog.x), 0.0, 1.0); vec3 fC = mix(uFogC, skyG(-V), 0.3 * f);
#ifdef SUN
  fC *= mix(vec3(1.0), vec3(1.22, 1.05, 0.82), pow(max(dot(-V, uL), 0.0), 5.0) * 0.85);
#endif
  c = mix(c, fC, f); gl_FragColor = vec4(min(c, vec3(24.0)), on > 0.5 ? ri * (1.0 - f) : al);
}`;

/* tam ekran geçişler: vQ = -1..1 */
const UL_VQ = 'attribute vec3 aP; varying vec2 vQ; varying vec2 vU; uniform float uZ; void main(){ vQ = aP.xy; vU = aP.xy * 0.5 + 0.5; gl_Position = vec4(aP.xy, uZ, 1.0); }';
const UL_H = 'precision highp float; varying vec2 vQ; varying vec2 vU;\n';
const UL_CAM = 'uniform vec3 uCam; uniform vec3 uF; uniform vec3 uX; uniform vec3 uY; uniform vec2 uNF; uniform sampler2D uD; float lin(vec2 u){ float d = texture2D(uD, u).r * 2.0 - 1.0; return 2.0 * uNF.x * uNF.y / (uNF.y + uNF.x - d * (uNF.y - uNF.x)); }\n';
const UL_SKY = UL_H + 'uniform vec3 uF; uniform vec3 uX; uniform vec3 uY;' + `uniform vec3 uK0; uniform vec3 uK1; uniform vec3 uSd; uniform vec3 uSc; uniform vec4 uSk; uniform vec3 uCc; uniform vec3 uCs; uniform vec4 uMo; uniform vec4 uPn; uniform vec3 uPa; uniform vec3 uPb; uniform vec3 uPr; uniform float uHz;
${UL_NOISE}
float dens(vec2 p){ float n = fb(p), m = vn(p * 0.42 + 7.0); return n * 0.78 + m * 0.3; }
void main(){
  vec3 d = normalize(uF + uX * vQ.x + uY * vQ.y); float y = max(d.y, 0.0), sd = max(dot(d, uSd), 0.0); vec3 c = mix(uK0 * (1.0 - 0.15 * smoothstep(0.02, 0.3, -d.y)), uK1, pow(clamp(d.y, 0.0, 1.0), 0.55));
  if (uSk.z > 0.0) { // yıldızlar + samanyolu
    vec2 q = vec2(atan(d.z, d.x) * 57.0 * max(0.25, sqrt(1.0 - d.y * d.y)), asin(clamp(d.y, -1.0, 1.0)) * 57.0); float fade = smoothstep(-0.02, 0.22, d.y);
    for (int k = 0; k < 2; k++) { vec2 g = q * (k == 0 ? 0.55 : 1.15) + float(k) * 31.0, i = floor(g), f = fract(g) - 0.5; float e = h1(i), tw = 0.7 + 0.3 * sin(uSk.x * (1.5 + 3.0 * e) + e * 40.0); vec2 o = (vec2(h1(i + 3.0), h1(i + 9.0)) - 0.5) * 0.7; float r = length(f - o); c += fade * uSk.z * step(0.55, e) * tw * smoothstep(0.1 * (0.4 + e * 0.6), 0.0, r) * mix(vec3(0.75, 0.85, 1.2), vec3(1.2, 1.0, 0.8), h1(i + 5.0)) * (0.5 + 2.4 * pow(e, 9.0)); }
    float b = dot(d, normalize(vec3(0.62, 0.42, -0.66))); float mw = exp(-b * b * 22.0); vec2 mp = q * 0.045; float mn = fb(mp * 2.0 + 4.0); c += fade * uSk.z * mw * (mn * mn * 0.5) * vec3(0.5, 0.55, 0.85) * (1.0 - 0.75 * smoothstep(0.45, 0.7, fb(mp * 3.4)) * exp(-b * b * 90.0));
  }
  if (uMo.w > 0.0) { float m = dot(d, uMo.xyz), r = acos(clamp(m, -1.0, 1.0)) / uMo.w; vec3 X = normalize(cross(uMo.xyz, vec3(0.0, 1.0, 0.0))), Y = cross(X, uMo.xyz); vec2 q = vec2(dot(d, X), dot(d, Y)) / uMo.w; c += vec3(0.5, 0.6, 0.85) * (0.22 * exp(-r * 0.55) + 0.05 * exp(-r * 0.12)); float cr = fb(q * 2.2 + 3.0) * 0.6 + 0.4 * smoothstep(0.3, 0.6, vn(q * 5.0)); c = mix(c, vec3(1.25, 1.22, 1.1) * (0.5 + 0.75 * cr) * (0.55 + 0.45 * sqrt(max(1.0 - r * r, 0.0))), smoothstep(1.02, 0.97, r)); }
  if (uPn.w > 0.0) { // dev gezegen + halka
    vec3 X = normalize(cross(uPn.xyz, vec3(0.25, 1.0, 0.1))), Y = cross(X, uPn.xyz); vec2 q = vec2(dot(d, X), dot(d, Y)) / uPn.w * step(0.0, dot(d, uPn.xyz)); float r2 = dot(q, q), fr = step(0.0, dot(d, uPn.xyz)); vec3 Ls = uSd;
    float rr = length(vec2(q.x, q.y * 4.6)), rg = smoothstep(1.32, 1.38, rr) * smoothstep(2.25, 2.15, rr) * (0.45 + 0.55 * vn(vec2(rr * 26.0, 1.0))) * step(0.08, abs(rr - 1.82) * 8.0);
    if (fr > 0.5 && r2 < 1.02) { float nz = sqrt(max(1.0 - r2, 0.0)); vec3 n = X * q.x + Y * q.y - uPn.xyz * nz; float la = q.y + 0.05 * fb(q * 6.0 + uSk.x * 0.01), bn = fb(vec2(q.x * 1.4 + uSk.x * 0.006, la * 13.0)), st = vn(vec2(0.5, la * 7.0)); vec3 pc = mix(uPa, uPb, smoothstep(0.25, 0.75, bn * 0.6 + st * 0.5)); pc *= 0.75 + 0.5 * bn; vec2 sp = (q - vec2(0.35, -0.32)) * vec2(2.6, 5.4); pc = mix(pc, uPb * 0.75, smoothstep(1.0, 0.5, length(sp + 0.3 * vn(q * 9.0)))); float l = clamp(dot(n, Ls) * 1.2 + 0.25, 0.02, 1.0); c = mix(c, pc * l * 1.25 + vec3(0.5, 0.55, 0.9) * pow(1.0 - nz, 4.0) * l * 0.7, smoothstep(1.02, 0.99, r2)); }
    else if (fr > 0.5) c += uPa * 0.14 * exp(-(sqrt(r2) - 1.0) * 7.0);
    if (fr > 0.5 && (q.y < 0.0 || r2 > 1.0)) c = mix(c, uPr * 0.95, rg * 0.8);
  }
  vec3 sun = uSc * (pow(sd, 6.0) * 0.1 + pow(sd, 48.0) * 0.22 + pow(sd, 700.0) * 0.9); float disc = smoothstep(uHz, uHz + (1.0 - uHz) * 0.25, sd); float cov = 0.0;
  if (uSk.y > 0.0 && d.y > 0.0) { // bulutlar: kalınlık + güneşe bakan yüzü aydınlık
    vec2 p = d.xz / (d.y + 0.1) * 1.15 + uSk.x * vec2(0.005, 0.0032); float n = dens(p), th = 0.82 - uSk.y; cov = smoothstep(th, th + 0.17, n);
    if (cov > 0.004) { vec2 o = uSd.xz / (length(uSd.xz) + 0.2) * 0.17; float n2 = dens(p + o), n3 = dens(p + o * 2.3), li = clamp(0.62 + (n - n2) * 2.4 + (n - n3) * 1.0, 0.0, 1.0), dk = smoothstep(th + 0.12, th + 0.5, n); vec3 cc = mix(uCs, uCc, li * (1.0 - 0.35 * dk)); cc += uSc * pow(sd, 10.0) * (1.0 - cov * 0.75) * 0.75; cov *= smoothstep(0.015, 0.2, d.y) * 0.94; cc = mix(uK0, cc, smoothstep(0.0, 0.3, d.y)); c = mix(c, cc, cov); }
    vec2 ci = d.xz / (d.y + 0.16) * vec2(0.5, 1.7) + uSk.x * 0.002; c = mix(c, uCc, smoothstep(0.52, 0.85, fb(ci + fb(ci * 2.0))) * 0.3 * smoothstep(0.1, 0.45, d.y) * (1.0 - cov));
  }
  c += sun * (1.0 - cov * 0.7) + uSc * disc * 9.0 * (1.0 - cov * 0.97) * step(0.0, d.y + 0.03);
  gl_FragColor = vec4(c, 1.0);
}`;
/* köşe gölgesi (yarım çözünürlük) */
const UL_AO = UL_H + UL_CAM + `uniform vec2 uPx; uniform vec2 uT2;
vec3 pos(vec2 u){ u = (floor(u / uPx) + 0.5) * uPx; return vec3((u * 2.0 - 1.0) * uT2, 1.0) * lin(u); }
void main(){
  vec3 P = pos(vU + uPx * 0.25); float z = P.z; if (z > 2600.0) { gl_FragColor = vec4(1.0); return; }
  vec3 o0 = vec3(vU + uPx * 0.25, 0.0), a = pos(o0.xy + vec2(uPx.x, 0.0)) - P, b = P - pos(o0.xy - vec2(uPx.x, 0.0)), c = pos(o0.xy + vec2(0.0, uPx.y)) - P, d = P - pos(o0.xy - vec2(0.0, uPx.y));
  vec3 N = normalize(cross(abs(a.z) < abs(b.z) ? a : b, abs(c.z) < abs(d.z) ? c : d)); if (N.z > 0.0) N = -N;
  vec2 fc = floor(gl_FragCoord.xy); float rn = fract(52.9829189 * fract(dot(fc, vec2(0.06711056, 0.00583715)))) * 6.2832, R = 46.0, o = 0.0, rs = min(R / (z * uT2.y) * 0.5, 0.22);
  for (int i = 0; i < 14; i++) { float k = (float(i) + 0.5) / 14.0, an = rn + float(i) * 2.39996; vec2 u = vU + vec2(cos(an) * uT2.y / uT2.x, sin(an)) * rs * k; vec3 v = pos(u) - P; float l2 = dot(v, v), vn = dot(v, N); o += max(0.0, vn - 0.6 - z * 0.0016) / (sqrt(l2) + 0.5) * smoothstep(R * R * 1.7, 0.0, l2); }
  float ao = clamp(1.0 - o / 14.0 * 2.5, 0.0, 1.0); gl_FragColor = vec4(mix(ao, 1.0, smoothstep(1500.0, 2600.0, z)));
}`;
const UL_AOB = UL_H + UL_CAM + `uniform sampler2D uA; uniform vec2 uPx; void main(){ float z = lin(vU), s = 0.0, w = 0.0; for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { vec2 u = vU + vec2(float(x), float(y)) * uPx; float k = exp(-abs(lin(u) - z) / (2.0 + z * 0.012)); s += texture2D(uA, u).r * k; w += k; } float a = s / max(w, 0.001); gl_FragColor = vec4(mix(vec3(0.1, 0.11, 0.15), vec3(1.0), a), 1.0); }`;
/* yansıma: zemin ve su (yarım çözünürlük) */
const UL_SSR = UL_H + UL_CAM + `uniform sampler2D uA; uniform vec2 uT2; uniform vec3 uK0; uniform vec3 uK1; uniform vec4 uW; ${UL_NOISE}${UL_WAVE}
vec3 skyG(vec3 d){ return mix(uK0 * (1.0 - 0.15 * smoothstep(0.02, 0.3, -d.y)), uK1, pow(clamp(d.y, 0.0, 1.0), 0.55)); }
void main(){
  gl_FragColor = vec4(0.0); float dd = texture2D(uD, vU).r; if (dd > 0.99999 || texture2D(uA, vU).a < 0.01) return;
  float z = lin(vU); vec3 W = uCam + (uF + uX * vQ.x + uY * vQ.y) * z, D = normalize(W - uCam), N; bool wt = uW.y > 0.5 && abs(W.y - 0.8) < 0.42;
  if (wt) { N = wave(W.xz, uW.x); N = normalize(mix(vec3(0.0, 1.0, 0.0), N, 0.8 / (1.0 + z * 0.0008))); } else N = normalize(vec3((vn(W.xz * 0.55) - 0.5) * uW.z, 1.0, (vn(W.zx * 0.55 + 9.0) - 0.5) * uW.z));
  vec3 R = reflect(D, N); R.y = abs(R.y); vec3 ux = uX / uT2.x, uy = uY / uT2.y, Rv = vec3(dot(R, ux), dot(R, uy), dot(R, uF)), p = vec3(vQ * uT2, 1.0) * z; float st = 5.0 + z * 0.018, hit = 0.0; st *= 0.8 + 0.4 * h1(floor(gl_FragCoord.xy)); p += Rv * 2.0; vec2 u = vU;
  for (int i = 0; i < 44; i++) { p += Rv * st; st *= 1.075; if (p.z < 4.0) break; u = p.xy / (p.z * uT2) * 0.5 + 0.5; if (u.x < 0.0 || u.x > 1.0 || u.y < 0.0 || u.y > 1.0) break; float dz = p.z - lin(u); if (dz > 0.0) { if (dz < st * 1.7 + 12.0) { hit = 1.0; break; } } }
  vec3 sk = skyG(R) * uW.w, c = sk;
  if (hit > 0.5) { vec3 a = p - Rv * st, b = p; for (int i = 0; i < 5; i++) { vec3 m = (a + b) * 0.5; vec2 q = m.xy / (m.z * uT2) * 0.5 + 0.5; if (m.z - lin(q) > 0.0) { b = m; u = q; } else a = m; } vec2 e = smoothstep(vec2(0.0), vec2(0.07), u) * smoothstep(vec2(0.0), vec2(0.05), 1.0 - u); c = mix(sk, min(texture2D(uA, u).rgb, vec3(6.0)), e.x * e.y); }
  else if (Rv.z > 0.02) { vec2 q = Rv.xy / (Rv.z * uT2) * 0.5 + 0.5; if (q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0 && texture2D(uD, q).r > 0.99999) { vec2 e = smoothstep(vec2(0.0), vec2(0.1), q) * smoothstep(vec2(0.0), vec2(0.1), 1.0 - q); c = mix(sk, min(texture2D(uA, q).rgb, vec3(5.0)), e.x * e.y); } }
  gl_FragColor = vec4(c, 1.0);
}`;
const UL_ADD = UL_H + 'uniform sampler2D uA; uniform vec2 uPx; void main(){ gl_FragColor = vec4((texture2D(uA, vU).rgb * 2.0 + texture2D(uA, vU + vec2(uPx.x, 0.0)).rgb + texture2D(uA, vU - vec2(uPx.x, 0.0)).rgb + texture2D(uA, vU + vec2(0.0, uPx.y * 1.6)).rgb + texture2D(uA, vU - vec2(0.0, uPx.y * 1.6)).rgb) / 6.0, 1.0); }';
/* güneş huzmesi: gökyüzü maskesi güneşten dışa bulanıklaşır (çeyrek çözünürlük) */
const UL_RAY = UL_H + UL_CAM + 'uniform sampler2D uA; uniform vec4 uSp; void main(){ vec2 u = vU, s = (uSp.xy - vU) * 0.92 / 40.0; float j = h1x(gl_FragCoord.xy); vec3 c = vec3(0.0); float w = 1.0; u += s * j; for (int i = 0; i < 40; i++) { if (texture2D(uD, u).r > 0.99999) c += min(texture2D(uA, u).rgb, vec3(3.0)) * w; w *= 0.965; u += s; } vec2 q = (vU - uSp.xy) * vec2(uSp.z, 1.0); gl_FragColor = vec4(c / 24.0 * uSp.w * exp(-dot(q, q) * 2.4), 1.0); }'.replace('void main(){', 'float h1x(vec2 p){ return fract(52.9829189 * fract(dot(floor(p), vec2(0.06711056, 0.00583715)))); } void main(){');
/* ışık taşması */
const UL_DN = UL_H + 'uniform sampler2D uA; uniform vec2 uPx; uniform float uTh; void main(){ vec3 c = vec3(0.0); for (int i = 0; i < 4; i++) { vec2 o = vec2(i == 0 || i == 2 ? -1.0 : 1.0, i < 2 ? -1.0 : 1.0); vec3 s = min(texture2D(uA, vU + o * uPx).rgb, vec3(12.0)); if (uTh > 0.0) { float l = max(s.r, max(s.g, s.b)); s *= smoothstep(uTh, uTh + 0.7, l) / (1.0 + l * 0.12); } c += s; } gl_FragColor = vec4(c * 0.25, 1.0); }';
const UL_UP = UL_H + 'uniform sampler2D uA; uniform vec2 uPx; uniform float uK; void main(){ vec3 c = texture2D(uA, vU).rgb * 4.0; for (int i = 0; i < 4; i++) { float s = i == 0 || i == 2 ? -1.0 : 1.0, t = i < 2 ? -1.0 : 1.0; c += texture2D(uA, vU + vec2(s, t) * uPx).rgb; c += 2.0 * texture2D(uA, vU + (i < 2 ? vec2(s, 0.0) : vec2(0.0, s)) * uPx).rgb; } gl_FragColor = vec4(c / 16.0 * uK, 1.0); }';
/* son görüntü: ton eşleme + renk */
const UL_FIN = UL_H + `uniform sampler2D uA; uniform sampler2D uB; uniform sampler2D uC; uniform vec4 uG; uniform vec3 uSc;
void main(){
  vec3 c = texture2D(uA, vU).rgb + texture2D(uB, vU).rgb * uG.x; if (uG.y > 0.0) c += texture2D(uC, vU).rgb * uSc * uG.y; c *= uG.z;
  vec3 k = max(c - 0.66, 0.0) / 0.34; c = min(c, vec3(0.66)) + 0.34 * (1.0 - exp(-k * 0.92)); // yumuşak parlak uç
  float l = dot(c, vec3(0.3, 0.59, 0.11)); c = mix(vec3(l), c, 1.03); c = mix(c, c * c * (3.0 - 2.0 * c), 0.26); c += mix(vec3(-0.006, 0.0, 0.016), vec3(0.016, 0.006, -0.012), smoothstep(0.15, 0.75, l)); // karşıtlık + soğuk gölge, sıcak ışık
  vec2 q = vQ * vec2(0.86, 0.8); c *= 1.0 - 0.17 * dot(q, q) * dot(q, q) * 1.6; c += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0;
  c = clamp(c, 0.0, 1.0); gl_FragColor = vec4(c, dot(c, vec3(0.3, 0.59, 0.11)));
}`;
/* kenar yumuşatma + keskinlik */
const UL_AA = UL_H + `uniform sampler2D uA; uniform vec2 uPx;
void main(){
  vec4 m = texture2D(uA, vU); float nw = texture2D(uA, vU + vec2(-1.0, -1.0) * uPx).a, ne = texture2D(uA, vU + vec2(1.0, -1.0) * uPx).a, sw = texture2D(uA, vU + vec2(-1.0, 1.0) * uPx).a, se = texture2D(uA, vU + uPx).a; float lo = min(m.a, min(min(nw, ne), min(sw, se))), hi = max(m.a, max(max(nw, ne), max(sw, se)));
  if (hi - lo < max(0.035, hi * 0.09)) { vec3 n = texture2D(uA, vU + vec2(0.0, uPx.y)).rgb, s = texture2D(uA, vU - vec2(0.0, uPx.y)).rgb, e = texture2D(uA, vU + vec2(uPx.x, 0.0)).rgb, w = texture2D(uA, vU - vec2(uPx.x, 0.0)).rgb; gl_FragColor = vec4(clamp(m.rgb + (m.rgb * 4.0 - n - s - e - w) * 0.16, 0.0, 1.0), 1.0); return; }
  vec2 d = vec2(-((nw + ne) - (sw + se)), (nw + sw) - (ne + se)); float r = max((nw + ne + sw + se) * 0.03125, 0.0078); d = clamp(d / (min(abs(d.x), abs(d.y)) + r), -8.0, 8.0) * uPx;
  vec3 a = 0.5 * (texture2D(uA, vU - d * 0.16667).rgb + texture2D(uA, vU + d * 0.16667).rgb), b = a * 0.5 + 0.25 * (texture2D(uA, vU - d * 0.5).rgb + texture2D(uA, vU + d * 0.5).rgb); float l = dot(b, vec3(0.3, 0.59, 0.11)); gl_FragColor = vec4(l < lo || l > hi ? a : b, 1.0);
}`;

/* ---------- kurulum ---------- */
function ulProg(fs, names, vs) {
  const gl = GLX.gl, pr = gl.createProgram(), L = {}; gl.attachShader(pr, GLX.shc(gl.VERTEX_SHADER, vs || UL_VQ)); gl.attachShader(pr, GLX.shc(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(pr, 0, 'aP'); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
  for (const u of names) L[u] = gl.getUniformLocation(pr, u); return { pr, L };
}
function ulInit() {
  const gl = GLX.gl; if (!gl.getExtension('OES_standard_derivatives')) throw new Error('türev uzantısı yok'); if (!gl.getExtension('WEBGL_depth_texture')) throw new Error('derinlik dokusu yok');
  const hf = gl.getExtension('OES_texture_half_float'); gl.getExtension('OES_texture_half_float_linear'); gl.getExtension('EXT_color_buffer_half_float'); ULT.hf = hf ? hf.HALF_FLOAT_OES : 0; ULT.lod = !!gl.getExtension('EXT_shader_texture_lod');
  ULT.def = '#extension GL_OES_standard_derivatives : enable\n' + (ULT.lod ? '#extension GL_EXT_shader_texture_lod : enable\n#define LOD\n' : '');
  const C = ['uZ', 'uCam', 'uF', 'uX', 'uY', 'uNF', 'uD', 'uA', 'uB', 'uC', 'uPx', 'uT2', 'uK0', 'uK1', 'uW', 'uSp', 'uTh', 'uK', 'uG', 'uSc'];
  ULT.sky = ulProg(UL_SKY, ['uZ', 'uF', 'uX', 'uY', 'uK0', 'uK1', 'uSd', 'uSc', 'uSk', 'uCc', 'uCs', 'uMo', 'uPn', 'uPa', 'uPb', 'uPr', 'uHz']);
  ULT.pp = { ao: ulProg(UL_AO, C), aob: ulProg(UL_AOB, C), ssr: ulProg(UL_SSR, C), add: ulProg(UL_ADD, C), ray: ulProg(UL_RAY, C), dn: ulProg(UL_DN, C), up: ulProg(UL_UP, C), fin: ulProg(UL_FIN, C), aa: ulProg(UL_AA, C) };
  for (const k in ULT.pp) { const P = ULT.pp[k]; gl.useProgram(P.pr); gl.uniform1i(P.L.uA, 0); gl.uniform1i(P.L.uD, 1); gl.uniform1i(P.L.uB, 1); gl.uniform1i(P.L.uC, 4); gl.uniform1f(P.L.uZ, 0); } GLX.cur = null;
}
function ulScene(sun) { const gl = GLX.gl, P = GLX.mkProg(ULT.def + (sun ? '#define SUN\n' : ''), UL_FS); P.ul = true; gl.uniform1i(P.L.uNt, 4); GLX.cur = null; return P; }
function ulTex(w, h, hdr, fl) {
  const gl = GLX.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, hdr && ULT.hf || gl.UNSIGNED_BYTE, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, fl || gl.LINEAR], [gl.TEXTURE_MAG_FILTER, fl || gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); _boundTex = null; return { t, f, w, h };
}
function ulTargets(w, h) {
  const gl = GLX.gl, T = ULT.t; if (T && T.w === w && T.h === h) return; if (T) { for (const k of T.all) { gl.deleteTexture(k.t); gl.deleteFramebuffer(k.f); } gl.deleteTexture(T.d); } const H = (n, d) => Math.max(1, Math.round(n / d)), all = [], mk = (a, b, hdr) => { const q = ulTex(a, b, hdr); all.push(q); return q; };
  const build = () => {
    const N = { w, h, all, c: mk(w, h, true) }; N.d = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, N.d); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT, w, h, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, N.c.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, N.d, 0); return gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE ? N : null;
  };
  let N = build(); if (!N && ULT.hf) { ULT.hf = 0; N = build(); } if (!N) throw new Error('tuval desteklenmiyor');
  N.ao = mk(H(w, 2), H(h, 2), false); N.aob = mk(H(w, 2), H(h, 2), false); N.ssr = mk(H(w, 2), H(h, 2), true); N.ray = mk(H(w, 4), H(h, 4), true); N.ldr = mk(w, h, false); N.bl = []; for (let i = 0, d = IS_TOUCH ? 4 : 2; i < (IS_TOUCH ? 4 : 6); i++, d *= 2) N.bl.push(mk(H(w, d), H(h, d), true)); ULT.t = N; _boundTex = null;
}

/* ---------- doku üretimi ---------- */
function ulBake(q) { // q: { k: malzeme, A, B, C, str: kabartma (doku birimi başına) } → { a: renk, n: kabartma }
  const gl = GLX.gl, n = ULT.N, body = ULM[q.k], P = ulProg(ULM_LIB + 'uniform float uN;\n' + body + '\nvoid main(){ vec3 c; vec4 m = M(vU, c); if (uPass < 0.5) { gl_FragColor = vec4(clamp(c * mix(1.0, m.z, 0.6), 0.0, 1.0), clamp(m.w, 0.0, 1.0)); } else { float e = 1.0 / uN; vec3 t; vec2 g = vec2(M(vU + vec2(e, 0.0), t).x - m.x, M(vU + vec2(0.0, e), t).x - m.x) * uStr / e; vec3 k = normalize(vec3(-g, 1.0)); gl_FragColor = vec4(k.xy * 0.5 + 0.5, clamp(m.y, 0.04, 1.0), clamp(m.x, 0.0, 1.0)); } }', ['uA', 'uB', 'uC', 'uPass', 'uStr', 'uN', 'uZ']);
  gl.useProgram(P.pr); GLX.cur = null; const hx = s => s ? hexRGB(s).slice(0, 3) : ZERO3; gl.uniform3fv(P.L.uA, hx(q.A)); gl.uniform3fv(P.L.uB, hx(q.B)); gl.uniform3fv(P.L.uC, hx(q.C)); gl.uniform1f(P.L.uStr, q.str); gl.uniform1f(P.L.uN, n); gl.uniform1f(P.L.uZ, 0); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(false); gl.viewport(0, 0, n, n); glBindMesh(gl, ulNb());
  const out = []; for (let i = 0; i < 2; i++) { const T = ulTex(n, n, false); gl.uniform1f(P.L.uPass, i); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(T.f); gl.bindTexture(gl.TEXTURE_2D, T.t); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT); if (GLX.aniso) gl.texParameterf(gl.TEXTURE_2D, GLX.aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(16, gl.getParameter(GLX.aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); out.push(T.t); }
  gl.deleteProgram(P.pr); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.viewport(0, 0, GLX.cv.width, GLX.cv.height); _boundTex = null; ULT.gen++; return { a: out[0], n: out[1] };
}
/* bu haritanın malzemeleri: sıraya koy, kare başına bir tane üret */
function ulMats() {
  const N = Math.min(window.__ultN || (SETTINGS.gfx === 'low' ? 512 : IS_TOUCH || !ultraPref() ? 1024 : 2048), GLX.gl.getParameter(GLX.gl.MAX_TEXTURE_SIZE)); if (ULT.N !== N) { ulMatFree(); ULT.N = N; }
  if (ULT.th !== THEME) { const gl = GLX.gl; if (ULT.mt) for (const k in ULT.mt) { const m = ULT.mt[k]; if (m && m.n) { gl.deleteTexture(m.a); gl.deleteTexture(m.n); } } ULT.mt = {}; ULT.q = []; ULT.th = THEME; const k = Object.keys(THEMES).find(k => THEMES[k] === THEME); ULT.leaf = { tapinak: 1, sakura: 2, ada: 1, buzul: 1, merkez: 1, col: 1 }[k] || 0; const set = ULT_SET[k]; if (set) for (const s of ['wall', 'floor', 'crate', 'low']) if (set[s]) ULT.q.push([s, set[s]]); if (!ULT.det) ULT.q.push(['det', null]); }
  const j = ULT.q.shift(); if (!j) return; const [s, d] = j;
  if (s === 'det') { ULT.det = ulBake({ k: 'beton2', A: '#808080', str: 0.02 }); return; }
  if (s === 'floor') { const W = 1 / d[1], D = d[2] * 0.42, m = ulBake({ k: d[0], A: '#8c8c8c', B: '#666666', C: '#000000', str: D * 1.5 / W }); m.s = d[1]; m.d = D; m.w = d[3] || 0; ULT.mt.floor = m; return; }
  const W = 80 / d[1], D = d[5] * 0.42, m = ulBake({ k: d[0], A: d[2], B: d[3], C: d[4], str: D * 1.5 / W }); m.s = d[1]; m.d = D; m.g = d[6] || 0; ULT.mt[s] = m;
}

/* ---------- kare akışı ---------- */
function ulFrame(V, ex, ey, ez, yaw, pitch, fovY, asp, t, v, dt) {
  ULT.on = false; if (!ultraOn()) return; const ins = !!v && v.x !== undefined && (stCover(v.x, v.y) || inCamRoom(v.x, v.y) || !!FLR && flCeilAt(v.x, v.y) < 1e8) ? 1 : 0; ULT.in += (ins - ULT.in) * Math.min(1, (dt || 0.016) * 2.5);
  try {
    const gl = GLX.gl; if (!ULT.pp) ulInit(); if (texPref()) ulMats(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); const cp = Math.cos(pitch), T = Math.tan(fovY / 2), cy = Math.cos(yaw), sy = Math.sin(yaw), sp = Math.sin(pitch);
    ULT.cam = { p: [ex, ey, ez], f: [cy * cp, sp, sy * cp], x: [-sy * T * asp, 0, cy * T * asp], y: [-cy * sp * T, cp * T, -sy * sp * T], t2: [T * asp, T], nf: [3, 7500 * MS] }; ULT.V = V; ULT.time = t; { const we = THEME.floor.waterEm; ULT.water = GLX.meshes.water && !(we && we[0] > we[1]) ? 1 : 0; } ULT.on = true;
    const k0 = hexRGB(V.sky[1]), k1 = hexRGB(V.sky[0]), F = THEME.floor, g = hexRGB((F.grass || F.floor)[0]), nt = TOD.night, m1 = Math.max(k1[0], k1[1], k1[2], 0.05), gm = Math.max(g[0], g[1], g[2], 0.05), mx = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
    ULT.k0 = k0.slice(0, 3); ULT.k1 = k1.slice(0, 3); ULT.ks = mx([1.04, 1.04, 1.06], k1.slice(0, 3).map(v => v / m1 * 1.12), nt ? 0.12 : 0.32); ULT.kg = mx([0.74, 0.74, 0.74], g.slice(0, 3).map(v => v / gm * 0.86), (F.grass ? 0.32 : 0.5) * (1 - 0.9 * ULT.in)); ULT.ks = mx(ULT.ks, [0.98, 0.97, 0.95], ULT.in * 0.8);
  } catch (e) { ulFail(e); }
}
function ulFail(e) { const gl = GLX.gl; ULT.bad = true; ULT.why = String(e && e.message || e).slice(0, 200); ULT.on = false; console.warn('ULTRA grafik kapatıldı:', e); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, GLX.cv.width, GLX.cv.height); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true); GLX.cur = null; glUse(GLX.base); try { showMsg(null, 'ULTRA GRAFİK BU CİHAZDA ÇALIŞMADI — YÜKSEK KALİTEYE DÖNÜLDÜ', PAL.gold); } catch (x) { } }
/* patlama, namlu, ateş: toplamalı parlak kürelerden en güçlü 4 ışık */
function ulLights() {
  const L = []; for (const it of GLX.tq) { if (!it.add || it.vm || it.sky || it.mesh !== 'sphere' && it.mesh !== 'octa' && it.mesh !== 'cyl' && it.mesh !== 'cone') continue; const r = Math.min(Math.hypot(it.M[0], it.M[1], it.M[2]), 260), a = it.col[3]; if (r < 5 || a < 0.16) continue; const cx = it.M[12] - GLX.cam[0], cz = it.M[14] - GLX.cam[2], d = Math.hypot(cx, cz); if (d > 2200 || d < 1) continue; L.push([a * (30 + r) / (1 + d * 0.0012), it, Math.min(150 + r * 4, 620), a]); }
  L.sort((a, b) => b[0] - a[0]); ULT.pl.fill(0); ULT.pc.fill(0); let n = 0; for (const q of L) { if (n >= 4) break; const M = q[1].M; let dup = false; for (let i = 0; i < n; i++) if (Math.hypot(ULT.pl[i * 4] - M[12], ULT.pl[i * 4 + 2] - M[14]) < 60) { dup = true; break; } if (dup) continue; const c = q[1].col, k = 1.5 * Math.min(1, q[3] * 1.3); ULT.pl.set([M[12], Math.max(M[13], 14), M[14], q[2]], n * 4); ULT.pc.set([c[0] * k, c[1] * k, c[2] * k], n * 3); n++; }
}
function ulUni(P, vm) {
  const gl = GLX.gl; glUse(P); const L = P.L; gl.uniform4f(L.uTm, ULT.time, vm ? 0.75 : (TOD.night ? 0.5 : 0.85) * (1 - 0.8 * ULT.in), 1, TOD.night ? 1 : 0); gl.uniform3fv(L.uK0, ULT.k0); gl.uniform3fv(L.uK1, ULT.k1); gl.uniform3fv(L.uKg, ULT.kg); gl.uniform3fv(L.uKs, ULT.ks); if (vm) { gl.uniform4fv(L.uPL, new Float32Array(16)); } else { gl.uniform4fv(L.uPL, ULT.pl); gl.uniform3fv(L.uPC, ULT.pc); } ULT.cn = null;
}
function ulBegin() {
  if (!ULT.on) return; const gl = GLX.gl;
  try {
    if (gl.isContextLost()) { ULT.on = false; return; } const day = SUN.on; if (day && !ULT.Ps) ULT.Ps = ulScene(true); if (!ULT.Pn) ULT.Pn = ulScene(false); ulTargets(GLX.cv.width, GLX.cv.height); ulLights();
    gl.bindFramebuffer(gl.FRAMEBUFFER, ULT.t.c.f); gl.viewport(0, 0, ULT.t.w, ULT.t.h); gl.depthMask(true); gl.enable(gl.DEPTH_TEST); gl.clearColor(GLX.fogCol[0], GLX.fogCol[1], GLX.fogCol[2], 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    ulUnb(); GLX.cur = null; const P = day ? ULT.Ps : ULT.Pn; if (day) { sunUni(P); gl.uniform3fv(P.L.uSC, SUN.col.map(v => v * 0.6 + 0.42)); } ulUni(P, false); if (day) GLX.ad = [GLX.ad[0] * 1.04, GLX.ad[1] * 1.12, 0]; gl.uniform1i(P.L.uNt, 4);
  } catch (e) { ulFail(e); }
}
/* glDrawItem: bu parçanın malzemesi → ana doku */
const UL_ST = { props: 1.1, propsE: 0, decor: 0, det: 0.5, detT: 0.4, shG: 0, shE: 0, shT: 0.4, shS: 0.4, shD: 0.5, shP: 0.5 };
function ulItem(it, L) {
  const gl = GLX.gl, A = ULT.mt || {}; let tx = it.tex || GLX.tex.white, md = 0, sc = 1, dp = 0, gw = 0, ro = 0.66, me = 0, bp = 0, fw = 0, nt = null;
  if (it.vm) { ro = 0.32; me = 0.4; if (ULT.det) { md = -2; sc = 0.6; dp = 0.07; nt = ULT.det.n; } }
  else if (it.mesh === 'water') { md = it.em[0] > 0.3 && it.em[0] > it.em[1] ? 4 : 3; } // lav 4; su ve zehirli atık 3
  else if (it.lit && sunFix(it.M)) {
    const n = it.mesh, m = n === 'walls' ? A.wall : n === 'crates' ? A.crate : n === 'lows' ? A.low : n === 'floor' ? A.floor : null;
    if (m) { md = n === 'floor' ? 2 : 1; sc = m.s; dp = m.d; gw = m.g || 0; nt = m.n; if (md === 2) { fw = m.w; gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, m.a); gl.activeTexture(gl.TEXTURE0); } else tx = m.a; }
    else if (ULT.det && n !== 'floor') { md = -1; dp = it.tex ? 0.35 : 0.8; nt = ULT.det.n; ro = 0.78; fw = it.tex || n !== 'decor' && n !== 'houses' ? 0 : ULT.leaf; bp = it.tex ? (UL_ST[n] === undefined ? 0.4 : UL_ST[n]) * 2 : 0; } else if (n === 'floor' && it.det) { fw = 1; sc = it.detS; gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, it.det); gl.activeTexture(gl.TEXTURE0); } else bp = !it.tex || n === 'floor' ? 0 : UL_ST[n] === undefined ? 1.2 : UL_ST[n];
  }
  else if (it.add) fw = it.mesh === 'cone' && it.col[3] > 0.2 && it.M[5] > 12 ? 3 : 2.5; else if (!it.lit && it.mesh === 'sphere' && it.col[3] < 0.999 && it.M[5] > 90) fw = 4;
  else if (it.lit) { ro = 0.62; bp = it.tex ? 0.5 : 0; if (ULT.det) { md = -2; sc = 0.35; dp = 0.5; nt = ULT.det.n; } }
  gl.uniform4f(L.uNM, md, sc, dp, gw); gl.uniform4f(L.uMt, ro, me, bp, fw);
  if (nt && nt !== ULT.cn) { gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, nt); gl.activeTexture(gl.TEXTURE0); ULT.cn = nt; }
  return tx;
}
/* önce duvarlar, en son zemin: ağır shader görünmeyen piksellerde çalışmasın */
const UL_OR = { walls: 0, crates: 0, lows: 0, floor: 2, water: 2 };
function ulOpaque() { for (let k = 0; k < 3; k++) for (const it of GLX.oq) if (!it.vm && !it.sky && (UL_OR[it.mesh] === undefined ? 1 : UL_OR[it.mesh]) === k) glDrawItem(it); }
/* tam ekran geçiş: hedef F (null = ekran), dokular [birim 0, 1, 4] */
function ulPass(P, F, t0, t1, t4) {
  const gl = GLX.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, F ? F.f : null); gl.viewport(0, 0, F ? F.w : GLX.cv.width, F ? F.h : GLX.cv.height); gl.useProgram(P.pr); GLX.cur = null; const b = (u, t) => { if (!t) return; gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); }; b(1, t1); b(4, t4); b(0, t0); gl.activeTexture(gl.TEXTURE0); _boundTex = null; return P.L;
}
function ulUnb() { const gl = GLX.gl; for (const u of [1, 4]) { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, GLX.tex.white); } gl.activeTexture(gl.TEXTURE0); ULT.cn = null; } // tuvalin kendi dokuları birimlerde kalmasın (geri besleme)
function ulNb() { if (ULT.nb) return ULT.nb; const gl = GLX.gl, g = GB(); gv(g, -1, -1, 0, 0, 0, 1, [1, 1, 1], 0, 0); gv(g, 3, -1, 0, 0, 0, 1, [1, 1, 1], 0, 0); gv(g, -1, 3, 0, 0, 0, 1, [1, 1, 1], 0, 0); ULT.nb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ULT.nb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.v), gl.STATIC_DRAW); return ULT.nb; } // tüm ekranı kaplayan üçgen
function ulTri() { const gl = GLX.gl; glBindMesh(gl, ulNb()); gl.drawArrays(gl.TRIANGLES, 0, 3); }
function ulCam(L) { const gl = GLX.gl, C = ULT.cam; gl.uniform3fv(L.uCam, C.p); gl.uniform3fv(L.uF, C.f); gl.uniform3fv(L.uX, C.x); gl.uniform3fv(L.uY, C.y); gl.uniform2fv(L.uNF, C.nf); gl.uniform2fv(L.uT2, C.t2); }
/* gökyüzü: boş kalan piksellere (derinlik 1) */
function ulSky() {
  if (!GLX.oq.some(it => it.sky)) return; const gl = GLX.gl, V = ULT.V, P = ULT.sky, L = P.L, C = ULT.cam, n3 = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }; gl.useProgram(P.pr); const K = Object.keys(THEMES).find(k => THEMES[k] === THEME);
  gl.uniform1f(L.uZ, 0.9999999); gl.uniform3fv(L.uF, C.f); gl.uniform3fv(L.uX, C.x); gl.uniform3fv(L.uY, C.y); gl.uniform3fv(L.uK0, ULT.k0); gl.uniform3fv(L.uK1, ULT.k1);
  const sd = V.sun ? n3(V.sun.dir) : V.moon ? n3([-0.5, 0.52, 0.69]) : [0.3, 0.6, 0.3], sc = V.sun ? (V.sun.col || [1, 0.97, 0.88]) : ZERO3; gl.uniform3fv(L.uSd, n3(sd)); gl.uniform3fv(L.uSc, sc); gl.uniform1f(L.uHz, V.sun ? Math.cos(V.sun.size / 900 / 2 / 0.46 * 0.8) : 2);
  let cv = V.clouds ? 0.13 + 0.021 * Math.min(V.clouds, 12) : 0, cc = (V.cloudCol || [1.06, 1.06, 1.1]).slice(), cs = V.cloudCol ? cc.map(v => v * 0.45) : [0.62, 0.68, 0.78]; if (K === 'volkan') { cv = 0.5; cc = TOD.night ? [0.2, 0.09, 0.06] : [0.62, 0.3, 0.2]; cs = [0.1, 0.05, 0.045]; } else if (K === 'neon') { cv = 0.34; cc = [0.3, 0.16, 0.42]; cs = [0.05, 0.03, 0.1]; } else if (K === 'uzay') cv = 0; else if (V.sun) { cc = [1.08, 1.06, 1.06].map((v, i) => v * (0.45 + 0.55 * sc[i])); cs = ULT.k1.map((v, i) => v * 0.3 + [0.5, 0.53, 0.6][i]).map((v, i) => Math.min(v, cc[i] * 0.8)); }
  gl.uniform4f(L.uSk, ULT.time, cv, V.stars ? (K === 'neon' ? 0.5 : 1) : 0, 0); gl.uniform3fv(L.uCc, cc); gl.uniform3fv(L.uCs, cs); const me = 0.55, mz = 2.2; gl.uniform4f(L.uMo, Math.cos(me) * Math.cos(mz), Math.sin(me), Math.cos(me) * Math.sin(mz), V.moon ? 0.042 : 0);
  const p = V.planet; if (p) { gl.uniform4f(L.uPn, ...n3(p.dir), p.size / 2 / 0.45 * 1.12); gl.uniform3fv(L.uPa, p.col); gl.uniform3fv(L.uPb, p.col2); gl.uniform3fv(L.uPr, p.ring || ZERO3); } else gl.uniform4f(L.uPn, 0, 1, 0, 0);
  gl.disable(gl.BLEND); ulTri(); GLX.cur.L && gl.useProgram(GLX.cur.pr); gl.enable(gl.BLEND);
}
/* opak dünya + gökyüzü bitti: köşe gölgesi, yansıma, huzme */
function ulMid() {
  const gl = GLX.gl, T = ULT.t, p = ULT.pp, C = ULT.cam, keep = GLX.cur; if (IS_TOUCH && !window.__ultFull) { ULT.ray = 0; gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); ulUnb(); glUse(keep); if (keep.ul) gl.uniform4f(GLX.L.uTm, ULT.time, 0.6, 0, TOD.night ? 1 : 0); return; } /* telefon: köşe gölgesi, yansıma ve huzme geçişleri yok — karoyla çizen ekran kartında tuvali yarıda bırakmak en pahalı iş; dokular, güneş gölgesi, ışık taşması kalır */ gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.disable(gl.BLEND); let L;
  L = ulPass(p.ao, T.ao, null, T.d); ulCam(L); gl.uniform2f(L.uPx, 1 / T.w, 1 / T.h); ulTri();
  L = ulPass(p.aob, T.aob, T.ao.t, T.d); ulCam(L); gl.uniform2f(L.uPx, 1 / T.ao.w, 1 / T.ao.h); ulTri();
  gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ZERO, gl.SRC_COLOR, gl.ZERO, gl.ONE); L = ulPass(p.add, T.c, T.aob.t); gl.uniform2f(L.uPx, 0, 0); ulTri(); gl.disable(gl.BLEND);
  if (ULT.mt && ULT.mt.floor || ULT.water) {
    L = ulPass(keep === OW.P ? OW.ssr : p.ssr, T.ssr, T.c.t, T.d); ulCam(L); gl.uniform3fv(L.uK0, ULT.k0); gl.uniform3fv(L.uK1, ULT.k1); gl.uniform4f(L.uW, ULT.time, ULT.water, 0.035, (TOD.night ? 0.9 : 0.95) * (1 - 0.85 * ULT.in)); ulTri();
    gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.DST_ALPHA, gl.ONE, gl.ZERO, gl.ONE); L = ulPass(p.add, T.c, T.ssr.t); gl.uniform2f(L.uPx, 1 / T.ssr.w, 1 / T.ssr.h); ulTri(); gl.disable(gl.BLEND);
  }
  ULT.ray = 0; const V = ULT.V; if (V.sun) { const d = V.sun.dir, l = Math.hypot(d[0], d[1], d[2]), dt = (a, b) => (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]), z = dt(d, C.f) / l; if (z > 0.12) { const x = dt(d, C.x) / l / (C.t2[0] * C.t2[0]) / z, y = dt(d, C.y) / l / (C.t2[1] * C.t2[1]) / z; if (Math.abs(x) < 1.9 && Math.abs(y) < 1.9) { ULT.ray = clamp((z - 0.12) * 2, 0, 1) * clamp((1.9 - Math.max(Math.abs(x), Math.abs(y))) * 1.4, 0, 1); L = ulPass(p.ray, T.ray, T.c.t, T.d); ulCam(L); gl.uniform4f(L.uSp, x * 0.5 + 0.5, y * 0.5 + 0.5, C.t2[0] / C.t2[1], 1); ulTri(); } } }
  gl.bindFramebuffer(gl.FRAMEBUFFER, T.c.f); gl.viewport(0, 0, T.w, T.h); gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); ulUnb(); glUse(keep); if (keep.ul) gl.uniform4f(GLX.L.uTm, ULT.time, 0.6, 0, TOD.night ? 1 : 0);
}
/* kare bitti: ekrana */
function ulEnd() {
  if (!ULT.on) return; const gl = GLX.gl, T = ULT.t, p = ULT.pp; let L; gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.disable(gl.BLEND);
  for (let i = 0; i < T.bl.length; i++) { const s = i ? T.bl[i - 1] : T.c; L = ulPass(p.dn, T.bl[i], s.t); gl.uniform2f(L.uPx, 0.5 / T.bl[i].w, 0.5 / T.bl[i].h); gl.uniform1f(L.uTh, i ? 0 : 1.02); ulTri(); }
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); for (let i = T.bl.length - 1; i > 0; i--) { L = ulPass(p.up, T.bl[i - 1], T.bl[i].t); gl.uniform2f(L.uPx, 1 / T.bl[i].w, 1 / T.bl[i].h); gl.uniform1f(L.uK, 0.85); ulTri(); } gl.disable(gl.BLEND);
  const sc = ULT.V.sun && ULT.V.sun.col || [1, 1, 1]; L = ulPass(p.fin, T.ldr, T.c.t, T.bl[0].t, T.ray.t); gl.uniform4f(L.uG, TOD.night ? 0.14 : 0.12, ULT.ray * 0.3, 1.0, 0); gl.uniform3fv(L.uSc, sc); ulTri();
  L = ulPass(p.aa, null, T.ldr.t); gl.uniform2f(L.uPx, 1 / T.w, 1 / T.h); ulTri();
  gl.enable(gl.DEPTH_TEST); gl.depthMask(true); GLX.cur = null; glUse(GLX.base); ULT.on = false;
}
Object.assign(EN_EXACT, { 'YENİ DOKULAR': 'NEW TEXTURES', 'Duvar, kasa, siper ve zemin için yeni dokular. ULTRA’da kendiliğinden açılır; öteki kalitelerde de açabilir, ULTRA’da kapatabilirsin.': 'New textures for walls, crates, cover and floors. ULTRA turns them on by itself; you can also turn them on at the other qualities or off in ULTRA.', 'Ultra: yeni dokular, kabartma, yansıma, hacimli bulut, ışık huzmesi — güçlü ekran kartı ister': 'Ultra: new textures, depth, reflections, volumetric clouds, light shafts — needs a strong graphics card', 'ULTRA GRAFİK BU CİHAZDA ÇALIŞMADI — YÜKSEK KALİTEYE DÖNÜLDÜ': 'ULTRA GRAPHICS DID NOT WORK ON THIS DEVICE — BACK TO HIGH QUALITY' });
try { _EN_RE = null; _EN_CACHE.clear(); } catch (e) { }
