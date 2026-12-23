/* =====================================================================
   07zb · DIŞ DÜNYA IŞIĞININ SHADER PARÇALARI (07ze TX_FS içine `#ifdef OW` ile girer; akış ve açıklama 07zx)
   ===================================================================== */
const CITY_IN = (typeof CY_C !== 'undefined' ? CY_C : [{ x: 5000, y: 29000, a: 17000, b: 14200 }]).map((c, i) => 'length((w - vec2(' + c.x + '.0, ' + c.y + '.0)) / vec2(' + c.a + '.0, ' + c.b + '.0)) < 0.95' + (i ? '' : ' && abs(w.x - 13000.0) > 900.0')).join(' || ');
const OW_GLSL = `
uniform sampler2D uS1; uniform sampler2D uS2; uniform mat4 uL1; uniform mat4 uL2; uniform vec4 uSp; uniform vec3 uSu; uniform vec3 uAs; uniform vec3 uAg; uniform vec4 uWe; uniform vec4 uOw; uniform vec3 uCc; uniform float uXp; uniform vec3 uFg;
// uSp: 1/boyut, yakın kayma, uzak kayma, güç · uWe: ıslak, kar, yağmur, bulut · uOw: opak mı, gece, pencere ışığı, sis yoğunluğu
float s8(sampler2D m, vec3 q, float r, float an){ float s = 0.0; for (int i = 0; i < 8; i++) { float a = an + float(i) * 2.39996, d = sqrt((float(i) + 0.4) / 8.0) * r; s += step(q.z, texture2D(m, q.xy + vec2(cos(a), sin(a)) * d).r); } return s / 8.0; }
float sunS(vec3 P, vec3 N){
  float an = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))) * 6.2832; vec3 a = (uL1 * vec4(P + N * uSp.y, 1.0)).xyz * 0.5 + 0.5, e = abs(a - 0.5); float m = max(e.x, e.y), s = 1.0;
  if (m < 0.49) { s = s8(uS1, a - vec3(0.0, 0.0, 0.00012), 2.0 * uSp.x, an); if (m < 0.42) return s; }
  vec3 b = (uL2 * vec4(P + N * uSp.z, 1.0)).xyz * 0.5 + 0.5; e = abs(b - 0.5); float f = max(e.x, e.y), t = f < 0.49 ? mix(s8(uS2, b - vec3(0.0, 0.0, 0.0002), 1.6 * uSp.x, an), 1.0, smoothstep(0.42, 0.49, f)) : 1.0;
  return m < 0.49 ? mix(s, t, smoothstep(0.42, 0.49, m)) : t;
}
vec3 envC(vec3 R, float city){ // yansıyan gök: bulut + karşıdaki binalar
  vec3 s = R.y > 0.0 ? mix(uE0, uE1, pow(R.y, 0.55)) : mix(uE0, uEg, min(1.0, -R.y * 4.0)); if (R.y > 0.02) { vec2 q = R.xz / (R.y + 0.14) * 0.055 + uTm * vec2(0.0002, 0.00013); s = mix(s, uCc, smoothstep(0.62 - uWe.w * 0.55, 0.9 - uWe.w * 0.5, texture2D(uNz, q).r * 0.7 + texture2D(uNz, q * 3.1).r * 0.3) * 0.85 * smoothstep(0.02, 0.3, R.y)); }
  if (city > 0.5) { float a = atan(R.z, R.x) * 9.0, i = floor(a), e = h1(vec2(i, 3.0)), hh = 0.04 + 0.5 * e * e, x = fract(a); if (R.y < hh && R.y > -0.6) { vec2 g = vec2(x * 7.0, R.y * 46.0), f = abs(fract(g) - 0.5); float w = step(f.x, 0.3) * step(f.y, 0.33), l = step(0.55, h1(floor(g) + i)); vec3 b = mix(vec3(0.42, 0.4, 0.38), vec3(0.3, 0.36, 0.42), h1(vec2(i, 9.0))) * (uAs + uSu * 0.3 * (0.4 + 0.6 * h1(vec2(i, 5.0)))); b = mix(b, b * 0.55 + vec3(1.0, 0.78, 0.45) * l * uOw.z * 0.9, w); s = mix(s, b, 0.8); } }
  return s;
}
uniform sampler2D uGn; uniform vec4 uIr; uniform vec3 uIh; // uDet: orman toprağı (yaprak, yosun, dal), uRf: çimen dokusu, uGn: toprağın kabartması (07zu, 07zx OW.gd)
/* çimen ve toprak tek yüzeydir: ORMAN TAPINAĞI zemini + aralarında seyrelen çimen; t: bölgenin yeşili */
vec3 ground(vec2 w, vec3 t, float dry, float vD, out float h, out vec2 n, out float ro){
  vec2 u = w / 178.0, u2 = vec2(u.y, -u.x) * 0.71 + 0.37; float a = texture2D(uNz, w / 1450.0).r, b = texture2D(uNz, w / 370.0 + 0.3).r, d = texture2D(uNz, w / 96.0).r, k = smoothstep(0.4, 0.6, texture2D(uNz, w / 730.0 + 0.6).a);
  vec3 s = mix(texture2D(uDet, u).rgb, texture2D(uDet, u2).rgb, k); vec4 m = texture2D(uGn, u), q = texture2D(uGn, u2); q.xy = vec2(1.0 - q.y, q.x); m = mix(m, q, k); vec3 g1 = mix(texture2D(uRf, w / 121.0).rgb, texture2D(uRf, u2 * 1.37).rgb, k); float gl = dot(g1, vec3(0.33)) * 2.3;
  float g = smoothstep(0.34, 0.62, a * 0.42 + b * 0.38 + d * 0.2 - dry * 0.3 + (gl - 0.7) * 0.22 - (m.a - 0.4) * 0.3); vec3 gc = mix(vec3(dot(t, vec3(0.33))), t, 0.62) * vec3(0.95, 0.88, 0.8) * (0.34 + 0.78 * gl) * (0.8 + 0.4 * b); gc = mix(gc, gc * vec3(1.2, 1.08, 0.78), smoothstep(0.45, 0.75, d) * 0.4); s = mix(s, s * vec3(0.86, 1.06, 0.72), 0.45); s *= 0.82 + 0.34 * a;
  h = mix(m.a * 0.6, gl * 1.0, g); n = (m.xy * 2.0 - 1.0) * (1.0 - 0.6 * g); ro = 0.92; float f = smoothstep(1500.0, 5200.0, vD); return mix(mix(s, gc, g), mix(s, gc, 0.62), f * 0.7);
}
float lmK(float x){ return min(min(abs(x - 330.0), abs(x - 730.0)), min(abs(x - 1270.0), abs(x - 1670.0))); }
/* büyük şehrin bütün cadde lambaları: ızgaradan hesaplanır (yer cyMBlk'taki lamp ile aynı) */
vec2 wpG(vec2 p){ vec2 u = max(max(vec2(1150.0, -1300.0) - p, vec2(0.0)), p - vec2(12550.0, 9650.0)), v = max(max(vec2(-2600.0, -1300.0) - p, vec2(0.0)), p - vec2(2700.0, 1200.0)); float m = smoothstep(300.0, 6800.0, min(length(u), length(v))); vec2 a = p * ${WP.k1.toFixed(6)} + vec2(0.9, 0.35), b = p * ${WP.k2.toFixed(5)} + vec2(2.1, 1.2); return m * vec2(${WP.b1}.0 * sin(a.x) * cos(a.y) + ${WP.b2}.0 * sin(b.x) * cos(b.y), -(${WP.b1}.0 * cos(a.x) * sin(a.y) + ${WP.b2}.0 * cos(b.x) * sin(b.y))); }
vec3 cityL(vec3 P, vec3 N){
  if (P.y > 520.0) return vec3(0.0); vec2 w = P.xz; for (int i = 0; i < 3; i++) w = P.xz - wpG(w); /* görünen yer → düz ızgara (03pg wpI) */ if (!(${CITY_IN})) return vec3(0.0); vec2 q = mod(w + vec2(12000.0, -15000.0) + 128.0, 2000.0) - 128.0, s = abs(mod(w + vec2(13000.0, -14000.0), 2000.0) - 1000.0); float hy = 170.0 - P.y, r = 0.0;
  vec3 a = vec3(lmK(q.x), hy, s.y - 183.0), b = vec3(s.x - 183.0, hy, lmK(q.y)); float da = dot(a, a), db = dot(b, b), up = 0.35 + 0.65 * max(N.y, 0.0); r = (up + 0.5 * (1.0 - abs(N.y))) * step(0.0, hy + 8.0) * (exp(-da / 52000.0) * 26000.0 / (da + 16000.0) + exp(-db / 52000.0) * 26000.0 / (db + 16000.0)); return vec3(1.0, 0.76, 0.46) * r * 3.6 * uOw.y;
}
float ins(vec2 p, vec4 r, vec2 e){ vec2 a = smoothstep(r.xy - e, r.xy + e, p) * (1.0 - smoothstep(r.zw - e, r.zw + e, p)); return a.x * a.y; }
/* cephe: c duvar rengi (ışıksız), gx cam (ışıklı), gk camın payı */
void facade(vec3 M, vec3 V, vec2 p, inout vec3 c, inout float h, inout float ro, out vec3 gx, out float gk, vec4 n1, vec4 n2, vec4 n3, float shd){
  float st = floor(vT.x / 1000.0 + 0.0001); gx = vec3(0.0); gk = 0.0; vec2 w = vec2(vT.x - st * 1000.0, vT.y), e = fwidth(w), i = floor(w), f = w - i; vec3 Tn = vec3(M.z, 0.0, -M.x); float dn = max(dot(V, M), 0.03), fp = max(fwidth(p.x), fwidth(p.y));
  vec3 D = vec3(-dot(V, Tn), -V.y, dn); vec4 r = vec4(0.2, 0.2, 0.8, 0.86); vec2 S = vec2(65.0, 75.0); float dp = 7.0, fr = 1.0, pn = 0.5; vec3 fc = vec3(0.86, 0.86, 0.84), wl = c, tint = vec3(0.86, 0.95, 0.97); float gl = 0.0;
  float dirt = 0.82 + 0.3 * n1.r; dirt *= 0.9 + 0.2 * texture2D(uNz, p * vec2(0.021, 0.0016)).r;
  if (st < 0.5) { vec2 q = p / vec2(33.0, 25.0); q.x += 0.5 * mod(floor(q.y), 2.0); vec2 k = fract(q), d = min(k, 1.0 - k) * vec2(33.0, 25.0); float m = max(seam(d.x, 0.35, fp), seam(d.y, 0.35, fp)); wl *= (0.9 + 0.16 * h1(floor(q))) * (1.0 - 0.3 * m) * (0.92 + 0.14 * n3.r); h = -m * 0.8 + n3.r * 0.3; }
  else if (st < 1.5) { r = vec4(0.018, 0.02, 0.982, 0.98); dp = 1.6; gl = 1.0; fc = vec3(0.34, 0.37, 0.4); tint = vec3(0.62, 0.8, 0.9); pn = 9.0; fr = 0.5; }
  else if (st < 2.5) { r = vec4(0.17, 0.22, 0.83, 0.84); wl *= 0.95 + 0.1 * n3.g; h = n3.g * 0.25; }
  else if (st < 3.5) { r = vec4(-1.0, 0.34, 2.0, 0.88); dp = 5.0; fc = vec3(0.22, 0.24, 0.26); float s = seam(abs(fract(w.x * 0.5) - 0.5) * 130.0, 0.4, fp); wl *= (1.0 - 0.35 * s) * (0.93 + 0.12 * n2.r); h = -s; pn = 0.0; }
  else if (st < 4.5) { r = vec4(0.25, 0.2, 0.75, 0.82); dp = 6.0; vec2 q = p / vec2(19.0, 7.2); q.x += 0.5 * mod(floor(q.y), 2.0); vec2 k = fract(q), d = min(k, 1.0 - k) * vec2(19.0, 7.2); float m = max(seam(d.x, 0.4, fp), seam(d.y, 0.4, fp)); vec3 b = wl * (0.74 + 0.42 * mix(0.5, h1(floor(q)), clamp(1.4 - fp * 0.4, 0.0, 1.0))); wl = mix(b, wl * 0.35 + vec3(0.4, 0.38, 0.35), m * 0.8); h = (1.0 - m) * 0.8 + n3.g * 0.3; float lt = ins(f, vec4(0.2, 0.82, 0.8, 0.9), e) + ins(f, vec4(0.2, 0.15, 0.8, 0.2), e); wl = mix(wl, vec3(0.74, 0.71, 0.66), lt * 0.9); }
  else if (st < 5.5) { r = vec4(0.03, 0.015, 0.97, 0.985); dp = 1.8; gl = 1.0; fc = vec3(0.16, 0.14, 0.12); tint = vec3(0.6, 0.62, 0.62); pn = 9.0; fr = 0.5; }
  else if (st < 6.5) { r = vec4(0.09, 0.13, 0.91, 0.91); dp = 15.0; fc = vec3(0.2, 0.22, 0.24); wl *= 0.95 + 0.09 * n2.r; h = n3.g * 0.15; }
  else if (st < 7.5) { r = vec4(0.22, 0.1, 0.78, 0.86); wl *= 0.94 + 0.1 * n3.g; h = n3.g * 0.25; float bd = ins(f, vec4(-1.0, 0.94, 2.0, 1.0), e); wl = mix(wl, vec3(0.82), bd * 0.7); }
  else if (st < 8.5) { S = vec2(130.0, 105.0); r = vec4(0.035, 0.035, 0.965, 0.75); dp = 5.0; fc = vec3(0.13, 0.13, 0.14); wl = vec3(0.3, 0.3, 0.31) * (0.9 + 0.2 * n2.r); pn = 9.0; tint = vec3(0.94, 0.97, 0.97); }
  else if (st < 9.5) { S = vec2(130.0, 230.0); r = vec4(0.012, 0.03, 0.988, 0.94); dp = 2.0; fc = vec3(0.7, 0.72, 0.74); tint = vec3(0.86, 0.95, 0.98); }
  else if (st < 10.5) { S = vec2(130.0, 105.0); r = vec4(0.05, 0.05, 0.95, 0.9); dp = 7.0; }
  else { c = wl * dirt * (0.93 + 0.12 * n3.g); h = n3.g * 0.2; ro = 0.9; return; }
  float sd = h1(i + st * 13.0), s2 = h1(i.yx + 7.0 + st), s3 = h1(i + vec2(3.0, 51.0)), far = smoothstep(0.3, 1.0, max(e.x, e.y)); vec2 gp = f * S + D.xy / dn * dp, g = gp / S; float wm = ins(f, r, e * 0.75), gm = ins(g, r, e * 0.75); gm = mix(gm, 1.0, far);
  if (st > 7.5 && st < 8.5) { // tabela bandı + yazı
    float sg = ins(f, vec4(0.03, 0.79, 0.97, 0.97), e), hu = floor(s2 * 6.0); vec3 sc = hu < 1.0 ? vec3(0.72, 0.13, 0.1) : hu < 2.0 ? vec3(0.08, 0.26, 0.55) : hu < 3.0 ? vec3(0.1, 0.42, 0.24) : hu < 4.0 ? vec3(0.13, 0.13, 0.15) : hu < 5.0 ? vec3(0.86, 0.62, 0.12) : vec3(0.42, 0.16, 0.5); vec2 q = vec2((f.x - 0.05) / 0.9, (f.y - 0.8) / 0.16); float lt = step(0.0, q.x) * step(q.x, 1.0) * step(0.0, q.y) * step(q.y, 1.0) * texture2D(uTex, vec2(q.x, (floor(h1(i + 61.0) * 16.0) + 1.0 - q.y) / 16.0)).r, on = 1.0; wl = mix(wl, sc * (0.9 + 0.1 * n3.r), sg); wl = mix(wl, vec3(0.95), sg * on * lt * (1.0 - far)); gx = (sc * 1.1 + vec3(1.7) * on * lt) * uOw.z; gk = sg * uOw.z * 0.75; h = 0.0; }
  c = wl * mix(dirt, 1.0, gl * 0.6); c *= 1.0 - 0.22 * (1.0 - gl) * ins(f, vec4(r.x + 0.04, r.y - 0.16, r.z - 0.04, r.y), e + vec2(0.05, 0.03)) * n2.r; // pencere altı izi
  c = mix(c, wl * 0.5, wm * (1.0 - gm)); h *= 1.0 - wm; if (wm < 0.003) { ro = 0.9; return; }
  // çerçeve
  float t = fr * 2.2; vec4 ri = vec4(r.xy + t / S, r.zw - t / S); float fm = 1.0 - ins(g, ri, e * 0.75); if (pn < 1.0 && pn > 0.1) fm = max(fm, seam(abs(g.x - pn) * S.x, 1.0, fp)); if (st > 3.5 && st < 4.5) fm = max(fm, seam(abs(g.y - 0.5) * S.y, 0.9, fp)); if (st > 2.5 && st < 3.5 || st > 9.5) fm = max(fm, seam(min(g.x, 1.0 - g.x) * S.x, 1.0, fp)); if (st > 7.5 && st < 8.5) { float dr = step(0.7, g.x) * step(0.3, s3); fm = max(fm, max(seam(abs(g.x - 0.7) * S.x, 1.6, fp), max(seam(abs(g.y - 0.62) * S.y, 1.2, fp) * dr, seam(abs(g.x - 0.74) * S.x, 0.8, fp) * step(abs(g.y - 0.33), 0.1) * dr))); } if (gl > 0.5) fm = max(fm, ins(g, vec4(-1.0, 0.0, 2.0, 0.13), e) * 0.92); fm *= 1.0 - far * 0.65;
  c = mix(c, fc * (0.95 + 0.1 * n3.r), wm * gm * fm); float gg = wm * gm * (1.0 - fm); if (gg < 0.003) return;
  // camın arkasındaki oda
  float dep = st > 7.5 ? 170.0 : 85.0; vec3 p0 = vec3(clamp(gp, vec2(0.5), S - 0.5), 0.0), iv = 1.0 / (D + sign(D + 1e-5) * 1e-4), t3 = (step(vec3(0.0), D) * vec3(S, dep) - p0) * iv; float tt = min(min(t3.x, t3.y), t3.z); vec3 hp = p0 + D * tt; float hu = h1(i + 21.0); vec3 rc = mix(vec3(0.74, 0.7, 0.63), hu < 0.3 ? vec3(0.5, 0.6, 0.66) : hu < 0.5 ? vec3(0.7, 0.52, 0.42) : vec3(0.82, 0.8, 0.76), 0.7), ic; float lmp = 0.0;
  if (tt == t3.z) { ic = rc; if (st > 7.5) { vec2 q = hp.xy / vec2(8.5, 15.0), k = fract(q); float e1 = h1(floor(q) + i * 7.0); ic = mix(vec3(0.24, 0.2, 0.17), 0.3 + 0.7 * vec3(h1(floor(q) + 2.0), e1, h1(floor(q) + 9.0)), step(0.16, k.x) * step(0.18, k.y) * step(k.y, 0.45 + 0.5 * e1) * step(hp.y, S.y * 0.74)); } else { vec2 q = hp.xy / S; float a = 0.1 + 0.5 * s2; ic = mix(ic, vec3(0.3, 0.22, 0.16) + 0.25 * s3, step(a, q.x) * step(q.x, a + 0.35) * step(q.y, 0.3 + 0.35 * s3)); ic = mix(ic, vec3(h1(i + 5.0), h1(i + 6.0), h1(i + 8.0)) * 0.8, step(0.56, q.y) * step(q.y, 0.8) * step(0.3, q.x) * step(q.x, 0.62) * step(0.4, sd)); } }
  else if (tt == t3.y) { if (D.y > 0.0) { ic = vec3(0.85); vec2 q = abs(hp.xz - vec2(S.x * 0.5, dep * 0.4)); lmp = step(q.x, 16.0) * step(q.y, 6.0); } else ic = mix(vec3(0.44, 0.31, 0.2), vec3(0.42, 0.42, 0.44), step(0.5, s2)) * (0.8 + 0.3 * step(0.5, fract(hp.x / 9.0))); } else ic = rc * 0.8;
  float cw = st > 7.5 ? 0.0 : s2, bl = step(0.56, cw), bh = 0.95 - 0.75 * h1(i + 77.0), cu = st > 1.5 && st < 2.5 || st > 3.5 && st < 4.5 || st > 6.5 ? 1.0 : 0.0, cur = max(bl * step(bh, g.y) * (gl > 0.5 ? 0.8 : 1.0), cu * step(0.36, abs(g.x - 0.5) + 0.05 * sin(g.y * 9.0)) * step(0.3, s3)) * step(st, 7.5); vec3 cc = mix(vec3(0.82, 0.78, 0.7), vec3(0.72, 0.74, 0.76), s3) * (0.88 + 0.12 * sin(bl > 0.5 ? gp.y * 1.9 : gp.x * 1.6)); 
  float on = step(st > 7.5 ? 0.12 : 0.56, h1(i + 33.0)) * uOw.z; vec3 lc = mix(vec3(1.0, 0.74, 0.42), vec3(0.86, 0.93, 1.0), step(st > 0.5 && st < 1.5 || st > 4.5 && st < 5.5 || st > 2.5 && st < 3.5 ? 0.35 : 0.85, h1(i + 41.0))), dl = uAs * 0.34 + uSu * 0.1 * shd; float fz = 1.0 - 0.6 * hp.z / dep;
  vec3 il = dl * fz + lc * on * (0.75 + 0.5 * sd) * (1.15 - 0.5 * hp.z / dep), room = ic * il + lc * lmp * (on * 2.6 + 0.12); room = mix(room, cc * (dl * 1.5 + lc * on * 0.62), cur); room = mix(room, (vec3(0.42, 0.4, 0.37) * dl * 0.75 + lc * (st > 7.5 ? 0.7 : 0.3) * uOw.z * 0.62), far);
  vec3 gn = normalize(M + Tn * (sd - 0.5 + (n1.r - 0.5) * 0.12) * 0.03 + vec3(0.0, (s3 - 0.5 + (n1.a - 0.5) * 0.06) * 0.03, 0.0)), R = reflect(-V, gn); float nv = max(dot(gn, V), 0.0), F = mix(0.09 + 0.2 * gl, 1.0, pow(1.0 - nv, 4.2)); if (gl > 0.5) F = max(F, 0.36); vec3 ev = envC(R, 1.0) * (gl > 0.5 ? mix(vec3(1.0), tint * 1.25, 0.75) : vec3(1.0)); float sp = pow(max(dot(R, uL), 0.0), 900.0) * 14.0 + pow(max(dot(R, uL), 0.0), 60.0) * 0.25;
  vec3 gc = room * tint * (1.0 - F) + ev * F + uSu * sp * shd * (0.3 + F); gx = mix(gx, gc, gg); gk = max(gk, gg); ro = 0.9;
}
`;
/* 07ze TX_FS'nin sonuna eklenen ışık: c yüzey rengi, h kabartma, ro pürüz, f0 parlaklık */
const OW_LIGHT = `
  if (uOw.x > -1.0) {
    bool leaf = is(id, 29.0) || is(id, 30.0); float ri = 0.0, wx = max(uXp, is(id, 5.0) ? 1.0 : 0.0); vec3 G = normalize(vN), col;
    if (k > 0.5 && id > -1.5 || is(id, 17.0)) {
      float wmk = 0.0; vec3 dx = dFdx(vP), dy = dFdy(vP);
      if (wx > 0.5 && !is(id, 17.0) && !is(id, 27.0)) {
        float up2 = smoothstep(0.55, 0.85, G.y), por = is(id, 6.0) ? 0.5 : is(id, 8.0) || is(id, 28.0) ? 0.3 : 0.38; c *= 1.0 - uWe.x * por * (0.6 + 0.4 * up2); ro = mix(ro, min(ro, 0.34), uWe.x * 0.75);
        if (uWe.x > 0.02 && G.y > 0.93 && !leaf && !is(id, 8.0) && !is(id, 28.0) && !is(id, 18.0)) { float q = texture2D(uNz, vP.xz / 690.0 + 0.2).r * 0.72 + texture2D(uNz, vP.xz / 170.0).r * 0.28; wmk = smoothstep(0.62 - 0.2 * uWe.x, 0.74 - 0.2 * uWe.x, q) * uWe.x; ri = mix(0.12 * uWe.x * uWe.x, 1.0, wmk); }
        if (uWe.y > 0.01) { float s = uWe.y * smoothstep(0.35, 0.75, G.y) * smoothstep(0.18, 0.5, n2.r * 0.6 + n1.r * 0.3 + uWe.y * 0.8); if (is(id, 6.0)) s *= 0.55 + 0.4 * n1.a; if (leaf) s *= 0.55; c = mix(c, vec3(0.88, 0.91, 0.96) * (0.95 + 0.08 * n3.g), s); ro = mix(ro, 0.8, s); ri *= 1.0 - s; h = mix(h, n2.r * 2.2 + n3.g * 0.3, s); wmk *= 1.0 - s; }
      }
      if (leaf) { N = G; c = mix(vec3(dot(c, vec3(0.3, 0.55, 0.15))), c, 0.68) * (is(id, 30.0) ? vec3(0.82, 0.86, 0.66) : vec3(0.92, 0.88, 0.8)); } else {
        vec3 r1 = cross(dy, N), r2 = cross(N, dx); float dt = dot(dx, r1), hf = clamp(1.7 - fw * 0.5, 0.0, 1.0) * (1.0 - wmk); vec3 g = sign(dt) * (dFdx(h) * r1 + dFdy(h) * r2) * hf; float gn = length(g) / max(abs(dt), 1e-6); if (gn > 1.3) g *= 1.3 / gn; N = normalize(abs(dt) * N - g);
        if (wmk > 0.02 && uWe.z > 0.02) { vec2 q = vP.xz / 15.0, i = floor(q), f = fract(q) - 0.5; float e = h1(i), u = fract(uTm * (0.9 + 0.5 * e) + e * 9.0); vec2 o = (vec2(h1(i + 5.0), h1(i + 9.0)) - 0.5) * 0.5, d = f - o; float l = length(d), w = sin((l - u * 0.4) * 60.0) * smoothstep(0.09, 0.0, abs(l - u * 0.4)) * (1.0 - u); N = normalize(N + vec3(d.x, 0.0, d.y) / max(l, 0.01) * w * 0.22 * uWe.z * wmk * clamp(1.6 - vD / 700.0, 0.0, 1.0)); }
        if (is(id, 8.0) || is(id, 28.0)) N = normalize(N + vec3(gnn.x, 0.0, gnn.y) * (0.95 * clamp(1.4 - vD / 1800.0, 0.0, 1.0) * (1.0 - 0.7 * uWe.y)));
        if (dot(N, V) < 0.0) N = normalize(N - V * dot(N, V) * 1.02);
      }
      float gl0 = max(dot(G, uL), 0.0), nl = max(dot(N, uL), 0.0), nv = max(dot(N, V), 0.03), sh = 1.0, cs = 1.0 - 0.55 * smoothstep(0.52, 0.72, texture2D(uNz, vP.xz / 15000.0 + uTm * 0.0011).r + uWe.w * 0.1) * step(uWe.w, 0.8) * smoothstep(0.1, 0.4, uWe.w);
      if (uSp.w > 0.01 && (leaf || dot(G, uL) > -0.02 || is(id, 21.0))) sh = mix(1.0, sunS(vP, leaf ? uL : G), uSp.w); else if (uSp.w > 0.01) sh = 0.0; sh *= cs;
      vec3 am = mix(uAg, uAs, N.y * 0.5 + 0.5) * ao; am *= 0.86 + 0.14 * G.y; vec2 iq = vP.xz - uIr.xy; iq = abs(vec2(iq.x * uBr.x + iq.y * uBr.y, iq.y * uBr.x - iq.x * uBr.y)); if (iq.x < uIr.z && iq.y < uIr.w && vP.y > uIh.x && vP.y < uIh.y) am = mix(vec3(0.74, 0.69, 0.62), vec3(0.93, 0.9, 0.86), N.y * 0.5 + 0.5) * uIh.z * ao; /* binanın içi */ vec3 L = am;
      if (leaf) { float w = is(id, 30.0) ? 0.75 : max((dot(N, uL) + 0.45) / 1.45, 0.0), tr = pow(max(dot(-V, uL), 0.0), 3.0) * 0.9 + 0.22; L = am * 1.05 + uSu * sh * (w * 0.72 + tr * vec3(0.62, 0.7, 0.26)); }
      else L += uSu * (sh * nl);
      float a2 = max(ro * ro, 0.012); a2 *= a2; vec3 H = normalize(uL + V); float nh = max(dot(N, H), 0.0), q = nh * nh * (a2 - 1.0) + 1.0, gg = min(a2 / (3.1416 * q * q) * 0.25 / max(nv, 0.12), 30.0), fre = f0 + (1.0 - f0) * pow(1.0 - nv, 5.0) * (1.0 - ro); vec3 sp = leaf ? vec3(0.0) : uSu * (sh * nl * gg * (f0 + 0.02) * 2.2), R = reflect(-V, N);
      for (int i = 0; i < 8; i++) { if (float(i) >= uLn) break; vec3 l = uLp[i].xyz - vP; float d = length(l), a = clamp(1.0 - d / uLp[i].w, 0.0, 1.0); if (a > 0.0) { l /= d; a *= a; L += uLk * (a * (0.16 + 1.1 * max(dot(N, l), 0.0))); sp += uLk * (a * pow(max(dot(R, l), 0.0), mix(130.0, 8.0, ro)) * (1.0 - ro * 0.75) * (0.8 + 2.0 * wmk)); } }
      if (uOw.y > 0.02 && !is(id, 28.0)) L += cityL(vP, N) * (leaf ? 0.6 : 1.0); vec3 gx = fgx; float gk = fgk;
      if (is(id, 17.0)) { vec2 q2 = vP.xz; vec4 a = texture2D(uNz, q2 / 420.0 + uTm * vec2(0.006, 0.004)), b = texture2D(uNz, q2 / 143.0 - uTm * vec2(0.008, 0.013)), d = texture2D(uNz, q2 / 47.0 + uTm * vec2(-0.02, 0.017)); float hw = a.r * 11.0 + b.r * 4.0 + d.r * 1.3; vec3 r1 = cross(dy, G), r2 = cross(G, dx); float dt = dot(dx, r1); vec3 g = sign(dt) * (dFdx(hw) * r1 + dFdy(hw) * r2) * clamp(1.4 - fw * 0.03, 0.25, 1.0); N = normalize(abs(dt) * G - g); nv = max(dot(N, V), 0.03); R = reflect(-V, N); R.y = abs(R.y); float F = 0.03 + 0.97 * pow(1.0 - nv, 4.0); vec3 dc = vC * uCol.rgb * vec3(0.55, 0.62, 0.62); c = dc * (uAs + uSu * (0.35 + 0.4 * a.r) * sh * max(uL.y, 0.0)); c += vec3(0.05, 0.16, 0.15) * (uSu * sh) * pow(max(a.r * 0.6 + b.r * 0.4, 0.0), 3.0) * 0.8; c = mix(c, envC(R, 0.0), F * 0.75); H = normalize(uL + V); c += uSu * sh * pow(max(dot(N, H), 0.0), 420.0) * 5.0; c += vec3(0.7) * (uAs + uSu * 0.4) * smoothstep(0.74, 0.86, b.r * 0.6 + d.r * 0.4) * 0.25; ri = F * 0.35 * step(0.9, G.y) * step(vP.y, 60.0); col = c; }
      else {
        col = c * L * (is(id, 12.0) ? 0.6 : 1.0); vec3 en = envC(R, is(id, 12.0) && vP.z > 10000.0 ? 1.0 : 0.0) * (is(id, 15.0) ? 0.6 : 1.0); float er = clamp((is(id, 12.0) ? 0.12 + 0.88 * pow(1.0 - nv, 4.0) : fre) * (1.0 - ro * 0.85), 0.0, 0.85); if (leaf) er = 0.0; col = mix(col, en, er * (0.4 + 0.6 * cs)) + sp;
        if (ri > 0.0) { float F = clamp(0.05 + 0.95 * pow(1.0 - max(dot(G, V), 0.0), 3.6), 0.0, 0.9) * ri; col *= 1.0 - F * 0.9; ri = F; }
        if (is(id, 27.0)) col = mix(col, gx, gk);
      }
    } else { col = k > 0.5 ? c * (mix(uAg, uAs, G.y * 0.5 + 0.5) + uSu * max(dot(G, uL), 0.0) * (uSp.w > 0.01 ? sunS(vP, G) : 1.0)) : c * (1.0 + 0.7 * uOw.y * smoothstep(0.75, 1.0, max(c.r, max(c.g, c.b)))); if (k > 0.5) for (int i = 0; i < 8; i++) { if (float(i) >= uLn) break; float a = clamp(1.0 - length(uLp[i].xyz - vP) / uLp[i].w, 0.0, 1.0); col += c * uLk * (a * a * 0.5); } }
    vec3 dv = -V; float f = clamp((vD - uFog.x) / (uFog.y - uFog.x), 0.0, 1.0); f = f * f * (3.0 - 2.0 * f); float hz = uOw.w * exp(-max(vP.y, 0.0) * 0.00045); f = max(f, 1.0 - exp(-vD * hz)); vec3 fc = uFg + uSu * pow(max(dot(dv, uL), 0.0), 7.0) * 0.16 * uSp.w; vec3 o = min(mix(col + e, fc, f), vec3(20.0));
    gl_FragColor = vec4(o, uOw.x > 0.5 ? ri * (1.0 - f) : uCol.a * tx.a); return;
  }
`;
