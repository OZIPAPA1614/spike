/* =====================================================================
   07ze · KASABA, EV ve İSTASYON DOKULARI (ULTRA ile açılır): dokular resim dosyası değil, ekran kartında her pikselde hesaplanan malzemelerdir.
        · Malzeme numarası mesh'in kullanılmayan doku koordinatındadır: u = 20 + TM.x. Kurarken `_MT = TM.tugla` yazılır (07a gv / gAppend basar); yazılmayan
          üçgenlere txTag adına, rengine ve yönüne göre malzeme seçer. Dokulu çizimler (tabela, yüz, skin) ve ışıklı parçalar aynen kalır.
        · Desen nesnenin kendi ölçüsündedir (vO): yürüyen insanın, dönen arabanın üstünde kaymaz.
        · İstasyonun zemini parlaktır: oda önce aynalı kamerayla yarım çözünürlükte çizilir (txMirror), zemin onu yansıtır. Kasabada en yakın 8 lamba
          gerçek ışıktır (txLamps): duvarı ve yolu aydınlatır, ıslak gibi parlar.
        · Sahneler TX.sc yazar (1 açık hava, 2 istasyon), glFlush bir kare için bu programla çizer. Hata olursa TX.bad: eski çizim.
   ===================================================================== */
const TM = { duz: 0, siva: 1, tugla: 2, tas: 3, tahta: 4, kiremit: 5, asfalt: 6, beton: 7, cim: 8, yaprak: 9, metal: 10, kumas: 11, cam: 12, kabuk: 13, lambri: 14, zemin: 15, panel: 16, su: 17, kum: 18, boya: 19, parke: 20, ten: 21, plastik: 22, karo: 23, sac: 24, parke2: 25, duvar: 26, arazi: 28, kaldirim: 31 }; // 27 cephe, 29 yaprak, 30 çimen teli (07va, 07zx)
const TX = { P: null, bad: false, sc: 0, nz: null, rf: null, h: 0, L: new Float32Array(32), n: 0, k0: [0.8, 0.9, 1], k1: [0.4, 0.6, 0.9], kg: [0.4, 0.42, 0.38], mm: { rcDoor: 22, fnCap: 22, epCar: 19, rwBag: 11, hmCat: 24, twDog: 24 } };
const TX_VS = `attribute vec3 aP; attribute vec3 aN; attribute vec3 aC; attribute vec2 aT;
uniform mat4 uVP; uniform mat4 uM; uniform mat3 uR; uniform vec4 uWd;
varying vec3 vN; varying vec3 vC; varying vec2 vT; varying vec3 vP; varying vec3 vO; varying vec3 vM;
${WIND_GLSL}void main(){ vec4 w = uM * vec4(aP, 1.0); if (uWd.y > 0.0) w.xyz += wind(w.xyz, length(aN) - 1.0); gl_Position = uVP * w; vN = uR * aN; vC = aC; vT = aT; vP = w.xyz; vO = aP * vec3(length(uM[0].xyz), length(uM[1].xyz), length(uM[2].xyz)); vM = aN; }`;
const TX_FS = `precision highp float;
varying vec3 vN; varying vec3 vC; varying vec2 vT; varying vec3 vP; varying vec3 vO; varying vec3 vM;
uniform vec3 uCam; uniform vec4 uCol; uniform vec3 uEm; uniform float uLit; uniform float uCut; uniform float uTE; uniform float uTS; uniform vec2 uTO; uniform sampler2D uTex; uniform sampler2D uDet; uniform float uDetS; uniform vec2 uDetO; uniform vec3 uFogC; uniform vec2 uFog; uniform vec3 uL; uniform vec3 uAD; uniform vec3 uLC;
uniform float uMt; uniform float uTm; uniform sampler2D uNz; uniform sampler2D uRf; uniform vec4 uRs; uniform float uClp; uniform vec4 uLp[8]; uniform float uLn; uniform vec3 uLk; uniform vec3 uE0; uniform vec3 uE1; uniform vec3 uEg;
float h1(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float seam(float d, float w, float f){ return (1.0 - smoothstep(w, w + f, d)) * min(1.0, 2.5 * w / f); } // çizgi: uzaktan titremez, solar
bool is(float a, float b){ return abs(a - b) < 0.5; }
#ifdef OW
${OW_GLSL}#endif
${BRK_GLSL}void main(){
  if (uBn > 0.1 && gone(vP)) discard;
  if (abs(uCut - 0.38) < 0.005) { float nd = distance(vP, uCam); if (nd < 190.0 && fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))) > smoothstep(100.0, 190.0, nd)) discard; } // kameranın dibindeki yapraklar görüşü kapatmaz
  if (vP.y < uClp) discard; // aynalı çizim: zeminin altı
  float id = uMt > 99.5 ? (vT.x > 9.5 ? floor(vT.x - 19.5) : uMt - 100.0) : uMt; vec2 T = uMt > 99.5 ? vec2(0.5) : vT; // 100 +: dokusuz parça
  vec4 tx = texture2D(uTex, T * abs(uTS) + uTO); float tG = uTS < 0.0 ? tx.a : 1.0; if (id > 28.5 && uCut > 0.0) tx.a *= 1.0 + 0.3 * clamp(log2(max(fwidth(T.x), 1e-6) * 1024.0), 0.0, 4.0); if (tx.a < uCut) discard;
  if (uDetS > 0.0) tx.rgb *= texture2D(uDet, vP.xz * uDetS + uDetO).rgb * 2.0;
  if (is(id, 27.0) && uTS > 0.0) tx = vec4(1.0); // cephe: doku tabela yazılarıdır
  vec3 c = vC * uCol.rgb * tx.rgb, N = normalize(vN), V = uCam - vP; float vD = length(V); V /= vD;
  // desen düzlemi: nesnenin baskın yönü
  vec3 M = normalize(vM), A = abs(M); vec2 p = A.y > 0.62 ? vO.xz : A.x > A.z ? vO.zy : vO.xy; float up = step(0.62, A.y);
  vec2 fv = fwidth(p); float fw = max(max(fv.x, fv.y), 0.02);
  vec4 n1 = texture2D(uNz, p / 610.0), n2 = texture2D(uNz, p / 131.0 + 0.37), n3 = texture2D(uNz, p / 37.0 + 0.11);
  float h = 0.0, ro = 0.9, f0 = 0.02, ao = 1.0, rf = 0.0, k = uLit > 0.5 ? 1.0 : 0.0, lod = clamp(1.0 - (fw - 0.25) * 0.8, 0.0, 1.0);
  vec3 fgx = vec3(0.0); float fgk = 0.0; vec2 gnn = vec2(0.0);
  if (k > 0.5 && id > -0.5 || is(id, 17.0)) {
    if (is(id, 0.0)) { c *= 0.965 + 0.07 * n2.r; h = n3.r * 0.1; ro = 0.7; }
    else if (is(id, 1.0)) { float st = smoothstep(0.55, 0.85, n1.a) * 0.5; c *= (0.88 + 0.2 * n1.r) * (0.95 + 0.1 * n3.r) * (1.0 - 0.1 * st); h = n3.g * 0.32 + n3.r * 0.8 + n2.r * 1.1; ro = 0.95; } // sıva
    else if (is(id, 2.0)) { // tuğla
      vec2 S = vec2(19.0, 7.2), q = p / S; float r = floor(q.y); q.x += 0.5 * mod(r, 2.0); vec2 i = vec2(floor(q.x), r), f = fract(q), d = min(f, 1.0 - f) * S; float m = max(seam(d.x, 0.42, fw), seam(d.y, 0.42, fw)), e = h1(i), e2 = h1(i + 31.0);
      vec3 b = c * (0.78 + 0.34 * mix(0.5, e, lod)) * (0.86 + 0.28 * n3.r); b = mix(b, b * vec3(0.62, 0.55, 0.55), step(0.9, e2) * 0.7 * lod); c = mix(b, c * 0.3 + vec3(0.42, 0.4, 0.37) * (0.85 + 0.3 * n2.r), m * 0.85); c *= 0.9 + 0.2 * n1.r; h = (1.0 - m) * 0.9 + n3.g * 0.5 * (1.0 - m) + e * 0.18; ao = 1.0 - 0.25 * m; }
    else if (is(id, 3.0)) { // kesme taş
      vec2 S = vec2(46.0, 23.0), q = p / S; float r = floor(q.y); q.x += 0.5 * mod(r, 2.0) + 0.16 * h1(vec2(r, 3.0)); vec2 i = vec2(floor(q.x), r), f = fract(q), d = min(f, 1.0 - f) * S + (n3.r - 0.5) * 1.2; float m = max(seam(d.x, 0.7, fw + 0.5), seam(d.y, 0.7, fw + 0.5)), e = h1(i);
      c *= (0.84 + 0.26 * e) * (0.84 + 0.32 * n2.r) * (0.9 + 0.2 * n3.g); c *= 1.0 - 0.45 * m; h = (1.0 - m) * 1.3 + n3.r * 0.9 + n2.r * 1.2; ao = 1.0 - 0.3 * m; ro = 0.85; }
    else if (is(id, 4.0) || is(id, 13.0)) { // tahta · ağaç kabuğu
      bool kb = is(id, 13.0); vec2 u = kb ? p.yx : p; vec4 g = texture2D(uNz, u * (kb ? vec2(0.006, 0.05) : vec2(0.0035, 0.052)) + n1.rg * 0.05); float rg = 0.5 + 0.5 * sin(u.y * (kb ? 1.1 : 0.95) + g.r * 13.0 + n1.r * 9.0);
      if (kb) { c *= 0.5 + 0.85 * g.a; h = g.a * 3.4 + n3.g; ro = 1.0; } else { c *= (0.76 + 0.42 * g.r) * (0.9 + 0.15 * rg * lod + 0.03); c = mix(c, c * vec3(1.06, 0.98, 0.86), n1.g); h = g.r * 0.7 + rg * 0.18; ro = 0.55; f0 = 0.035; } }
    else if (is(id, 5.0)) { // kiremit: eğim boyunca sıralar, her sıra öbürünün üstüne biner
      float sx = A.x > A.z ? 1.0 : 0.0, u = A.y > 0.95 || sx < 0.5 ? vO.x : vO.z, v = -vO.y / max(0.2, sqrt(1.0 - min(0.96, A.y * A.y))); vec2 S = vec2(15.0, 17.0), q = vec2(u, v) / S; float r = floor(q.y); q.x += 0.5 * mod(r, 2.0); vec2 i = vec2(floor(q.x), r), f = fract(q); float a = abs(f.x - 0.5) * 2.0, e = h1(i), arc = sqrt(max(0.0, 1.0 - a * a * 0.92)), fq = fw / 15.0, lip = 1.0 - smoothstep(0.0, 0.14 + fq, f.y), sd = smoothstep(1.0 - 0.2 - fq, 1.0, a);
      float far = clamp(1.4 - fq * 2.2, 0.0, 1.0); c *= mix(1.0, (0.74 + 0.4 * e) * (0.72 + 0.4 * arc), far) * (0.86 + 0.28 * n2.r) * (0.92 + 0.16 * n3.r); c *= 1.0 - far * (0.55 * lip + 0.3 * sd); c = mix(c, vec3(0.3, 0.33, 0.2) * (0.6 + n3.r), smoothstep(0.66, 0.9, n1.a) * 0.4); h = far * (arc * 2.6 + f.y * 2.0) + n3.g * 0.4; ro = 0.8; }
    else if (is(id, 6.0)) { // asfalt: çakıl, yama, çatlak, eskimiş izler
      float g = n3.g, trk = vP.z > 10500.0 && vP.x < 14300.0 && vP.x > -8300.0 ? 1.0 : 0.0; if (trk > 0.5) { vec2 q = abs(mod(vP.xz + vec2(9000.0, -9800.0), 2000.0) - 1000.0); float t = q.x < q.y ? q.x : q.y; t = abs(abs(t - 53.0) - 19.0); c *= 1.0 - 0.17 * smoothstep(14.0, 2.0, t) * (0.6 + 0.5 * n2.r); } float cr = seam(abs(n1.b - 0.5) * 60.0, 0.22, 0.6 + fw * 0.5) * smoothstep(0.62, 0.74, n1.r) * smoothstep(0.35, 0.6, n2.r), pt = smoothstep(0.35, 0.8, n1.a) * 0.45; c *= (0.86 + 0.22 * n1.r) * (0.8 + 0.4 * mix(0.5, g, lod)); c += vec3(0.09) * smoothstep(0.78, 0.9, n3.b) * lod; c *= 1.0 - 0.22 * pt - 0.45 * cr; h = g * 0.35 - cr * 1.2; ro = 0.62 - 0.12 * pt; f0 = 0.04; }
    else if (is(id, 7.0)) { float sp = smoothstep(0.7, 0.85, n3.b) * lod; c *= (0.87 + 0.22 * n2.r) * (0.94 + 0.1 * n3.g) * (0.92 + 0.14 * n1.r); c *= 1.0 - 0.12 * sp; h = n3.g * 0.2 - sp * 0.25 + n2.r * 0.5; ro = 0.7; f0 = 0.035; } // beton, kaldırım taşı
#ifdef OW
    else if (is(id, 8.0)) c = ground(vP.xz, c, 0.0, vD, h, gnn, ro);
#endif
    else if (is(id, 8.0)) { // çimen
      vec4 b = texture2D(uNz, vec2(p.x + p.y * 0.35, p.y - p.x * 0.2) * vec2(0.21, 0.062)), b2 = texture2D(uNz, vec2(p.y - p.x * 0.55, p.x + p.y * 0.3) * vec2(0.17, 0.05) + 0.3); float nr = clamp(1.25 - fw * 0.9, 0.0, 1.0), bl = mix(0.5, max(b.a, b2.a * 0.92), nr); c = mix(vec3(dot(c, vec3(0.33))), c, 0.8);
      c *= (0.84 + 0.28 * n1.r) * (0.86 + 0.26 * n2.r) * (0.5 + 0.92 * bl); c = mix(c, c * vec3(1.32, 1.1, 0.7), smoothstep(0.5, 0.9, n1.a) * 0.3 + (bl - 0.5) * 0.35 * nr); h = bl * 1.9 + n2.r * 1.2; ro = 0.95; }
    else if (is(id, 9.0)) { // yaprak kümeleri
      vec4 b = texture2D(uNz, p / 52.0), b2 = texture2D(uNz, p.yx / 23.0 + 0.4); float l = b.b * 0.6 + b2.b * 0.4, s = smoothstep(0.25, 0.75, l); c *= 0.52 + 0.8 * s; c = mix(c, c * vec3(1.3, 1.16, 0.62), smoothstep(0.6, 0.9, b2.r) * 0.5); h = s * 5.0 + b2.b * 1.6; ro = 0.75; ao = 0.72 + 0.28 * s; }
    else if (is(id, 10.0)) { vec4 g = texture2D(uNz, p * vec2(0.004, 0.09)); c *= (0.94 + 0.1 * g.a) * (0.95 + 0.1 * n1.r); h = g.a * 0.07 + n3.g * 0.08; ro = 0.32 + 0.12 * g.a; f0 = 0.22; } // metal
    else if (is(id, 11.0)) { float w = sin(p.x * 8.5) * sin(p.y * 8.5) * clamp(1.0 - fw * 3.0, 0.0, 1.0); c *= (0.95 + 0.07 * w) * (0.88 + 0.24 * n3.r); h = w * 0.13 + n3.r * 0.8; ro = 1.0; } // kumaş
    else if (is(id, 12.0)) { h = n1.r * 0.4; ro = 0.06; f0 = 0.16; c *= 0.72 + 0.2 * n1.r; } // cam
    else if (is(id, 14.0)) { // ahşap kaplama (yatay lambri)
      float q = p.y / 9.6, r = floor(q), f = fract(q), e = h1(vec2(r, 5.0)); vec4 g = texture2D(uNz, vec2(p.x * 0.004 + e, p.y * 0.06)); float s = seam(f * 9.6, 0.5, fw), far = clamp(1.5 - fw * 0.18, 0.0, 1.0); c *= (0.94 + 0.08 * e) * (0.88 + 0.2 * g.r) * (0.95 + 0.1 * n1.r); c *= 1.0 - 0.5 * s * far - 0.14 * far * smoothstep(0.7, 1.0, f); h = (1.0 - f) * 1.5 * far + g.r * 0.35; ro = 0.7; }
    else if (is(id, 15.0)) { // istasyonun cilalı zemini
      vec2 q = p / 74.0, f = fract(q), d = min(f, 1.0 - f) * 74.0; float m = max(seam(d.x, 0.35, fw), seam(d.y, 0.35, fw)), e = h1(floor(q)); c *= (0.9 + 0.06 * e) * (0.95 + 0.08 * n2.r); c = mix(c, c * vec3(0.72, 0.78, 0.84), smoothstep(0.72, 0.86, n3.b) * 0.24 * lod); c = mix(c, c * vec3(1.05, 1.03, 0.94), smoothstep(0.76, 0.9, n3.r) * 0.3 * lod); c *= 1.0 - 0.3 * m; h = -m * 0.6 + n1.r * 0.7; ro = 0.14 + 0.16 * n2.r; f0 = 0.05; rf = (1.0 - m) * step(0.9, N.y); }
    else if (is(id, 16.0)) { float sp = n3.g; c *= (0.965 + 0.06 * n2.r) * (0.975 + 0.05 * sp); h = sp * 0.22 + n2.r * 0.35; ro = 0.42; f0 = 0.035; } // istasyon duvarı: kendi dokusu + ince pütür
    else if (is(id, 17.0)) { // su
      vec2 q = vP.xz; vec4 a = texture2D(uNz, q / 150.0 + uTm * vec2(0.013, 0.009)), b = texture2D(uNz, q / 67.0 - uTm * vec2(0.012, 0.021)); h = (a.r + b.r) * 3.2; c *= 0.62 + 0.3 * a.r; ro = 0.05; f0 = 0.09; }
    else if (is(id, 18.0)) { c *= (0.85 + 0.26 * n2.r) * (0.88 + 0.24 * n3.g); h = n3.g * 0.7 + n2.r * 2.0; ro = 1.0; } // kum, toprak
    else if (is(id, 19.0)) { float fl = n3.g; c *= 0.97 + 0.06 * fl; h = n1.r * 0.3; ro = 0.12; f0 = 0.07; } // araba boyası
    else if (is(id, 20.0)) { vec4 g = texture2D(uNz, p * vec2(0.0045, 0.05)); c *= (0.76 + 0.44 * g.r) * (0.93 + 0.14 * n2.g); h = g.r * 0.4; ro = 0.28; f0 = 0.045; } // parke (tahtaların kendisi mesh'te)
    else if (is(id, 25.0)) { vec2 S = vec2(96.0, 15.0), q = p / S; float r = floor(q.y); q.x += h1(vec2(r, 1.0)); vec2 i = vec2(floor(q.x), r), f = fract(q), d = min(f, 1.0 - f) * S; float m = max(seam(d.x, 0.3, fw), seam(d.y, 0.3, fw)), e = h1(i); vec4 g = texture2D(uNz, p * vec2(0.0045, 0.05) + e); c *= (0.78 + 0.3 * e) * (0.8 + 0.4 * g.r) * (1.0 - 0.5 * m); h = g.r * 0.4 - m; ro = 0.28; f0 = 0.045; }
    else if (is(id, 21.0)) { c *= 0.97 + 0.06 * n3.r; h = 0.0; ro = 0.6; f0 = 0.03; }
    else if (is(id, 22.0)) { c *= 0.97 + 0.05 * n2.r; h = n2.r * 0.25 + n3.g * 0.07; ro = 0.24; f0 = 0.045; } // beyaz plastik, lake
    else if (is(id, 23.0)) { c *= (0.93 + 0.12 * n2.r); float vn = seam(abs(n1.b - 0.5) * 90.0, 0.5, 1.2 + fw); c *= 1.0 - 0.13 * vn; h = n1.r * 0.3; ro = 0.18; f0 = 0.05; } // fayans / mermer (karolar mesh'te)
    else if (is(id, 26.0)) { c *= (0.95 + 0.08 * n1.r) * (0.97 + 0.06 * n3.r); h = n3.r * 0.35 + n2.r * 0.25; ro = 0.9; } // boyalı iç duvar
    else if (is(id, 28.0)) { // arazi: çimen, toprak, kaya, kar (eğime ve yüksekliğe göre)
      vec4 b = texture2D(uNz, vec2(p.x + p.y * 0.35, p.y - p.x * 0.2) * vec2(0.21, 0.062)), g1 = texture2D(uNz, p / 2300.0), r1 = texture2D(uNz, (A.y > 0.62 ? p : p) / 260.0), r2 = texture2D(uNz, p.yx / 71.0); float nr = clamp(1.25 - fw * 0.9, 0.0, 1.0), sl = 1.0 - normalize(vN).y, hy = vP.y; vec3 gr = mix(c, vec3(dot(c, vec3(0.33))) * vec3(1.02, 1.0, 0.8), 0.22) * (0.72 + 0.5 * n1.r) * (0.8 + 0.36 * n2.r) * (0.62 + 0.72 * mix(0.5, b.a, nr)); gr = mix(gr, gr * vec3(1.4, 1.12, 0.66), smoothstep(0.45, 0.75, g1.r) * 0.55); float cr = seam(abs(r1.b - 0.45) * 60.0, 1.2, 5.0) * 0.6 + seam(abs(r2.b - 0.45) * 26.0, 0.6, 2.0 + fw) * 0.4; vec3 rk = mix(vec3(0.44, 0.41, 0.38), vec3(0.33, 0.32, 0.33), n1.a) * (0.62 + 0.55 * r1.a + 0.25 * n3.r) * (1.0 - 0.45 * cr); rk = mix(rk, rk * vec3(1.15, 1.0, 0.82), g1.r); vec3 so = vec3(0.42, 0.33, 0.23) * (0.7 + 0.5 * n2.r + 0.2 * n3.g);
#ifdef OW
      { float h2, r2; gr = ground(vP.xz, c, sl * 2.2, vD, h2, gnn, r2); so = mix(texture2D(uDet, vP.xz / 178.0).rgb, so, 0.35); b.a = h2 * 0.8; nr = 1.0; }
#endif
      float mr = smoothstep(0.13, 0.26, sl + (n2.r - 0.5) * 0.1 + (n1.r - 0.5) * 0.14 + smoothstep(1800.0, 3200.0, hy) * 0.16), ms = smoothstep(0.05, 0.14, sl + (n1.a - 0.5) * 0.16) * (1.0 - mr); c = mix(mix(gr, so, ms * 0.8), rk, mr); h = mix((b.a * 1.6) * nr + n2.r * 2.0, r1.a * 9.0 + n3.r * 1.5 - cr * 3.0 + r2.r * 3.0, mr); ro = 0.95; float sn = smoothstep(3900.0, 4500.0, hy + 520.0 * (g1.r - 0.5) + 160.0 * (n1.r - 0.5)) * smoothstep(0.44, 0.24, sl + (n2.r - 0.5) * 0.12); c = mix(c, vec3(0.9, 0.93, 0.98) * (0.95 + 0.07 * n2.r), sn); h = mix(h, n1.r * 5.0 + n3.g * 0.3, sn); ro = mix(ro, 0.7, sn); }
    else if (is(id, 31.0)) { // kaldırım: 40'lık plakalar
      vec2 q = p / 40.0; q.x += 0.5 * mod(floor(q.y), 2.0); vec2 i = floor(q), f = fract(q), d = min(f, 1.0 - f) * 40.0; float m = max(seam(d.x, 0.45, fw), seam(d.y, 0.45, fw)), e = h1(i), sp = smoothstep(0.72, 0.86, n3.b) * lod, gm = smoothstep(0.7, 0.9, n2.a) * 0.18; c *= (0.86 + 0.2 * mix(0.5, e, clamp(1.6 - fw * 0.1, 0.0, 1.0))) * (0.86 + 0.24 * n1.r) * (0.92 + 0.14 * n3.g); c *= 1.0 - 0.42 * m - 0.14 * sp - gm; h = -m * 1.1 + n3.g * 0.22 + e * 0.35 - sp * 0.2; ro = 0.72; f0 = 0.035; ao = 1.0 - 0.2 * m; }
#ifdef OW
    else if (is(id, 27.0)) facade(M, V, p, c, h, ro, fgx, fgk, n1, n2, n3, 1.0);
#endif
    else if (is(id, 27.0)) { float wn = smoothstep(0.02, 0.1, c.b - c.r); c *= 0.94 + 0.1 * n2.r; h = -wn * 0.7 + n3.r * 0.25 * (1.0 - wn); ro = mix(0.85, 0.08, wn); f0 = mix(0.02, 0.2, wn); } // gökdelen cephesi: camlar göğü yansıtır
    else if (is(id, 24.0)) { vec4 g = texture2D(uNz, vec2(p.x * 0.09, p.y * 0.012)); c *= 0.74 + 0.5 * g.a; h = g.a * 0.4; ro = 0.6; } // saç, tüy
  }
  vec3 e = uEm + c * (uTE * tG);
#ifdef OW
${OW_LIGHT}#endif
  if (k > 0.5 && id > -0.5 || is(id, 17.0)) {
    // kabartma: yüksekliğin ekrandaki değişiminden normal
    vec3 dx = dFdx(vP), dy = dFdy(vP), r1 = cross(dy, N), r2 = cross(N, dx); float dt = dot(dx, r1), hf = clamp(1.6 - fw * 0.55, 0.0, 1.0); vec3 g = sign(dt) * (dFdx(h) * r1 + dFdy(h) * r2) * hf; float gl = length(g) / max(abs(dt), 1e-6); if (gl > 1.4) g *= 1.4 / gl; N = normalize(abs(dt) * N - g); if (dot(N, V) < 0.0) N = normalize(N - V * dot(N, V) * 1.02);
    float nl = max(dot(N, uL), 0.0), nv = max(dot(N, V), 0.02); vec3 am = uAD.x * mix(vec3(1.05, 1.0, 0.93), vec3(0.96, 1.0, 1.06), N.y * 0.5 + 0.5) * ao;
    vec3 L = (am + uAD.y * nl) * uLC, Hh = normalize(uL + V), sp = uLC * (uAD.y * step(0.001, nl) * pow(max(dot(N, Hh), 0.0), mix(260.0, 10.0, sqrt(ro))) * (1.0 - ro) * 0.9);
    float fr = f0 + (1.0 - f0) * pow(1.0 - nv, 5.0) * (1.0 - ro) ; vec3 R = reflect(-V, N);
    for (int i = 0; i < 8; i++) { if (float(i) >= uLn) break; vec3 l = uLp[i].xyz - vP; float d = length(l), a = clamp(1.0 - d / uLp[i].w, 0.0, 1.0); if (a > 0.0) { l /= d; a *= a; L += uLk * (a * (0.25 + 0.95 * max(dot(N, l), 0.0))); sp += uLk * (a * pow(max(dot(R, l), 0.0), mix(130.0, 8.0, ro)) * (1.0 - ro * 0.75) * 0.9); } } // sıcak lamba ışığı ve yansıması
    if (is(id, 17.0) && k < 0.5) L = vec3(uAD.x + uAD.y);
    c = c * L * (is(id, 12.0) ? 0.75 : 1.0);
    vec3 en = R.y > 0.0 ? mix(uE0, uE1, sqrt(R.y)) : mix(uE0, uEg, min(1.0, -R.y * 5.0));
    if (rf > 0.0 && uRs.z > 0.5) { vec2 s = gl_FragCoord.xy * uRs.xy + N.xz * vec2(0.035, 0.05), o = uRs.xy * (3.0 + 7.0 * ro); vec3 q = texture2D(uRf, s).rgb * 0.36 + (texture2D(uRf, s + vec2(o.x, 0.0)).rgb + texture2D(uRf, s - vec2(o.x, 0.0)).rgb + texture2D(uRf, s + vec2(0.0, o.y)).rgb + texture2D(uRf, s - vec2(0.0, o.y)).rgb) * 0.16; float F = clamp(0.17 + 0.62 * pow(1.0 - nv, 2.6), 0.0, 0.72) * rf; c = c * (1.0 - F * 0.86) + q * vec3(1.06, 0.99, 0.9) * F; } // ılık ayna yansıması
    else c = mix(c, en * (0.55 + 0.45 * uLC), clamp(fr * (1.0 - ro * 0.8), 0.0, 0.8));
    c += sp;
  } else if (k > 0.5) { float nl = max(dot(N, uL), 0.0); c *= (uAD.x + uAD.y * nl) * uLC; for (int i = 0; i < 8; i++) { if (float(i) >= uLn) break; float a = clamp(1.0 - length(uLp[i].xyz - vP) / uLp[i].w, 0.0, 1.0); c += vC * uCol.rgb * tx.rgb * uLk * (a * a * 0.5); } }
  float f = clamp((vD - uFog.x) / (uFog.y - uFog.x), 0.0, 1.0);
  gl_FragColor = vec4(mix(c + e, uFogC, f), uCol.a * tx.a);
}`;
/* gürültü dokusu (256², dikişsiz, mipmap): r bulut, g ince tane, b hücre (yaprak, çakıl, damar), a çizgili bulut */
function txNoise() {
  const gl = GLX.gl, N = 256, D = new Uint8Array(N * N * 4), H = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const vn = (x, y, p, s) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const a = i % p, b = (i + 1) % p, c = j % p, d = (j + 1) % p; return (H(a, c, s) * (1 - f) + H(b, c, s) * f) * (1 - g) + (H(a, d, s) * (1 - f) + H(b, d, s) * f) * g; }, fb = (x, y, p, s, o) => { let v = 0, a = 0.5, t = 0; for (let k = 0; k < o; k++) { v += a * vn(x, y, p, s + k); t += a; x *= 2; y *= 2; p *= 2; a *= 0.55; } return v / t; };
  const C = 14, pts = []; for (let j = 0; j < C; j++) for (let i = 0; i < C; i++) pts.push([(i + 0.1 + 0.8 * H(i, j, 91)) / C, (j + 0.1 + 0.8 * H(i, j, 92)) / C]);
  const st = v => clamp((v - 0.5) * 1.9 + 0.5, 0, 1); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N, v = y / N, o = (y * N + x) * 4; let m = 9; const ci = Math.floor(u * C), cj = Math.floor(v * C); for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const i = (ci + a + C) % C, j = (cj + b + C) % C, q = pts[j * C + i]; let dx = Math.abs(q[0] - u), dy = Math.abs(q[1] - v); if (dx > 0.5) dx = 1 - dx; if (dy > 0.5) dy = 1 - dy; m = Math.min(m, dx * dx + dy * dy); }
    D[o] = 255 * st(fb(u * 4, v * 4, 4, 1, 5)); D[o + 1] = 255 * st(0.6 * H(x, y, 7) + 0.4 * vn(u * 64, v * 64, 64, 8)); D[o + 2] = 255 * clamp(1 - Math.sqrt(m) * C * 1.05, 0, 1); D[o + 3] = 255 * st(fb(u * 16, v * 16, 16, 21, 3)); }
  const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, D); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); if (GLX.aniso) gl.texParameterf(gl.TEXTURE_2D, GLX.aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8); gl.activeTexture(gl.TEXTURE0); return t;
}
/* bu karede dokulu program mı: ULTRA açık, sahne istedi, başka program (güneş, ULTRA maçı) takılı değil */
function txWant() { return !TX.bad && TX.sc > 0 && !ULT.on && GLX.cur === GLX.base && ultraPref(); }
const txWant2 = () => !TX.bad && !ULT.on && ultraPref(); // sahne kurulurken: dokular açık mı
function txUse() {
  const gl = GLX.gl; try {
    if (!TX.P) { if (!gl.getExtension('OES_standard_derivatives')) throw new Error('türev uzantısı yok'); TX.nz = txNoise(); TX.P = GLX.mkProg('#extension GL_OES_standard_derivatives : enable\n', TX_FS, TX_VS); const P = TX.P; for (const u of ['uNz', 'uRf', 'uRs', 'uClp', 'uLp', 'uLn', 'uLk', 'uE0', 'uE1', 'uEg']) P.L[u] = gl.getUniformLocation(P.pr, u); gl.uniform1i(P.L.uNz, 5); gl.uniform1i(P.L.uRf, 6); GLX.cur = null; }
    glUse(TX.P); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, TX.nz); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, TX.sc === 2 && TX.rf ? TX.rf.t : GLX.tex.white); gl.activeTexture(gl.TEXTURE0);
    const L = TX.P.L; TX._mt = -99; gl.uniform1f(L.uTm, RMV.t % 1000); gl.uniform1f(L.uClp, -1e6); gl.uniform4fv(L.uRs, ZERO4); gl.uniform4fv(L.uLp, TX.L); gl.uniform1f(L.uLn, TX.n); gl.uniform3fv(L.uLk, TX.lk || ZERO3); gl.uniform3fv(L.uE0, TX.k0); gl.uniform3fv(L.uE1, TX.k1); gl.uniform3fv(L.uEg, TX.kg); return true;
  } catch (e) { TX.bad = true; console.warn('Dokular açılamadı: ' + (e && e.message)); GLX.cur = null; glUse(GLX.base); return false; }
}
/* çizilen parçanın malzemesi (glDrawItem'dan) */
function txItem(it, L) { const X = RMV.tex, m = it.mt !== undefined && it.mt !== null ? it.mt : it.tex ? X && it.tex === X.wall ? 16 : X && it.tex === X.floor ? 15 : -1 : 100 + (TX.mm[it.mesh] || 0); if (m !== TX._mt) { TX._mt = m; GLX.gl.uniform1f(L.uMt, m); } }
/* parlak zemin: aynı kuyruk aynalı kamerayla yarım çözünürlükte tuvale çizilir */
function txMirror() {
  const gl = GLX.gl, w = Math.max(64, GLX.cv.width >> 1), hh = Math.max(64, GLX.cv.height >> 1); let F = TX.rf; if (!F || F.w !== w || F.h !== hh) { if (F) { gl.deleteTexture(F.t); gl.deleteFramebuffer(F.f); gl.deleteRenderbuffer(F.d); } F = TX.rf = { w, h: hh, t: gl.createTexture(), f: gl.createFramebuffer(), d: gl.createRenderbuffer() }; gl.bindTexture(gl.TEXTURE_2D, F.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, hh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.bindRenderbuffer(gl.RENDERBUFFER, F.d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, hh); gl.bindFramebuffer(gl.FRAMEBUFFER, F.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, F.t, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, F.d); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); throw new Error('ayna tuvali'); } _boundTex = null; }
  const L = TX.P.L, H0 = TX.h, V = TX.mv || (TX.mv = new Float32Array(16)), S = GLX.vp; for (let i = 0; i < 4; i++) { V[i] = S[i]; V[4 + i] = -S[4 + i]; V[8 + i] = S[8 + i]; V[12 + i] = S[12 + i] + 2 * H0 * S[4 + i]; }
  gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, GLX.tex.white); gl.activeTexture(gl.TEXTURE0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, F.f); gl.viewport(0, 0, w, hh); gl.clearColor(0.05, 0.07, 0.11, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(L.uVP, false, V); gl.uniform1f(L.uClp, H0 + 0.6); gl.disable(gl.BLEND); gl.depthMask(true); gl.enable(gl.DEPTH_TEST);
  for (const it of GLX.oq) if (!it.vm && !it.sky) glDrawItem(it); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, GLX.cv.width, GLX.cv.height);
  gl.uniformMatrix4fv(L.uVP, false, S); gl.uniform1f(L.uClp, -1e6); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, F.t); gl.activeTexture(gl.TEXTURE0); gl.uniform4fv(L.uRs, [1 / GLX.cv.width, 1 / GLX.cv.height, 1, 0]);
}
function txEnd() { const gl = GLX.gl; gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, GLX.tex.white); gl.activeTexture(gl.TEXTURE0); glUse(GLX.base); TX.sc = 0; }
/* kameraya en yakın 8 lamba [x, h, y, menzil]; k: güç, c: renk */
function txLamps(L, k, c) { TX.n = 0; if (k < 0.02) return; const C = GLX.cam, D = L.map(q => [Math.hypot(q[0] - C[0], q[2] - C[2]) + (Math.abs(angDiff(GLX.camYaw, Math.atan2(q[2] - C[2], q[0] - C[0]))) > 1.5 ? 260 : 0), q]).filter(q => q[0] < 2200).sort((a, b) => a[0] - b[0]).slice(0, 8); D.forEach(([, q], i) => { let x = q[0], y = q[2]; if (WPS.on) { const A = WPS.in; if (A) { const u = x - A[0], v = y - A[1]; x = A[2] + u * A[4] - v * A[5]; y = A[3] + u * A[5] + v * A[4]; } else [x, y] = wpF(x, y); } TX.L.set([x, q[1], y, q[3]], i * 4); }); TX.n = D.length; TX.lk = [c[0] * k, c[1] * k, c[2] * k]; }
/* gök ve yer yansıması */
function txSky(k0, k1, kg) { TX.k0 = k0; TX.k1 = k1; TX.kg = kg; }

/* ---------- kurulurken malzeme seçimi ---------- */
const TX_RE = /^(hm[GWFP]|tw(G|P|T|Tf|Q|L|LT)_\d+l?|tw[MS]|tw[bi].+|t[pqs].+|tw(Fw|Cb|Hr|Gt|Sh)|rmProps|rcProps|rx.+P|rw\w*P|rw(Bag|Bar)|fnGnd|cy[GNTVRD].*|cyBr|cyIs|cyVl\d+)$/;
function txTag(name, V, i0, i1) {
  if (!TX_RE.test(name)) return; const gnd = /^(hmG|twG|fnGnd|cyG|cyT)/.test(name), tree = /^(tw(T|Tf|LT)_|cyV\d|cyV-)/.test(name), man = /^t[pqs]/.test(name) && !/^tw/.test(name), rm = /^(rm|rc|rx|rw)/.test(name), T = TM;
  for (let i = i0 || 0, i9 = i1 || V.length; i < i9; i += 33) {
    if (V[i + 9] > 9.5) continue; const r = V[i + 6], g = V[i + 7], b = V[i + 8], mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = (mx - mn) / (mx + 0.001), ny = V[i + 4], ax = Math.max(Math.abs(V[i + 3]), Math.abs(ny), Math.abs(V[i + 5])) > 0.996, gr = g > r * 1.12 && g > b * 1.12, br = r > g * 1.12 && g > b * 1.08; let m;
    if (man) m = br && r > 0.48 && r - b > 0.14 && g > 0.3 || sat < 0.2 && mx > 0.9 ? T.ten : /^tq/.test(name) ? (r > 0.6 && g < 0.42 && b < 0.42 ? T.ten : T.sac) : T.kumas;
    else if (tree) m = gr ? T.yaprak : T.kabuk;
    else if (gnd && ny > 0.9) m = gr ? T.cim : sat < 0.18 && mx < 0.5 ? T.asfalt : br && r > 0.72 && b < 0.55 ? T.kum : T.beton;
    else if (/^tw[ib]/.test(name) && ax && gr) m = T.boya;
    else if (gr && sat > 0.3 && g < 0.72 && b < g * 0.7 && !rm) m = T.yaprak;
    else if (gr && sat > 0.5 && g < 0.75 && b < g * 0.7 && !(rm && ax)) m = T.yaprak;
    else if (br && sat > 0.28 && mx < (rm ? 0.7 : 0.78) && !(rm && sat > 0.62)) m = T.tahta;
    else if (sat < 0.2 && mx < 0.4) m = T.metal; else if (sat < 0.16 && mx < 0.76) m = rm ? T.metal : T.beton;
    else m = rm ? T.plastik : T.duz;
    V[i + 9] = V[i + 20] = V[i + 31] = 20 + m;
  }
}

/* ---------- düzgün beşik çatı (her kalitede) ----------
   P(u, w) → [x, y]: u mahya boyunca (0–W), w derinlik (0–D); H: duvarın üstü, o: { r yükseklik, c kiremit, w duvar rengi, mt duvar malzemesi, ov saçak, su yan saçak } */
function rfQ(g, a, b, c, d, hint, col, c1) { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1, s = n[0] * hint[0] + n[1] * hint[1] + n[2] * hint[2] < 0 ? -1 / l : 1 / l; gquad(g, a, b, c, d, n.map(k => k * s), col, c1); }
function rfGable(g, P, W, D, H, o) {
  const m0 = _MT, R = o.r, ov = o.ov || 20, su = o.su === undefined ? 14 : o.su, sl = R / (D / 2), he = H - ov * sl, wh = o.t || [0.95, 0.95, 0.93], T = 7, pt = (u, w, h) => { const q = P(u, w); return [q[0], h, q[1]]; }, dir = (u, w, h) => { const a = P(0, 0), b = P(u, w); return [b[0] - a[0], h, b[1] - a[1]]; }, c = o.c, d = c.map(v => v * 0.86);
  for (const s of [0, 1]) { const w0 = s ? D + ov : -ov, wr = D / 2, f = dir(0, s ? 1 : -1, 0), up = [f[0], 0.5, f[2]]; // iki eğim: üst yüz, saçak altı, ön kenar
    _MT = TM.kiremit; const n = 4; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, q = k => [lerp(w0, wr, k), lerp(he, H + R, k) + T], [wa, ha] = q(a), [wb, hb] = q(b), L = 0.94 + 0.03 * i; rfQ(g, pt(-su, wa, ha), pt(W + su, wa, ha), pt(W + su, wb, hb), pt(-su, wb, hb), up, c.map(v => v * L)); }
    _MT = TM.tahta; rfQ(g, pt(-su, w0, he), pt(W + su, w0, he), pt(W + su, wr, H + R), pt(-su, wr, H + R), [0, -1, 0], wh.map(v => v * 0.8)); _MT = TM.duz; rfQ(g, pt(-su, w0, he - 3), pt(W + su, w0, he - 3), pt(W + su, w0, he + T), pt(-su, w0, he + T), f, wh); // alın tahtası
    for (const e of [0, 1]) { const u = e ? W + su : -su, k = dir(e ? 1 : -1, 0, 0); rfQ(g, pt(u, w0, he - 4), pt(u, wr, H + R - 4), pt(u, wr, H + R + T + 1), pt(u, w0, he + T + 1), k, wh); const u2 = e ? u - 5 : u + 5; rfQ(g, pt(u, w0, he + T + 1.4), pt(u, wr, H + R + T + 1.4), pt(u2, wr, H + R + T + 1.4), pt(u2, w0, he + T + 1.4), up, wh); }
    _MT = TM.metal; const gt = P(W / 2, s ? D + ov + 4 : -ov - 4), ln = dir(1, 0, 0), al = Math.atan2(ln[2], ln[0]), gc = [0.62, 0.63, 0.65]; gAppend(g, 'box', gt[0], he + 3, gt[1], al, W + su * 2, 6, 7, gc); if (o.pipe !== 0) for (const u of [6, W - 6]) { const b = P(u, s ? D + 4 : -4); gAppend(g, 'cylLo', b[0], (he - 6) / 2, b[1], 0, 5, he - 6, 5, gc); const e1 = P(u, s ? D + ov + 3 : -ov - 3); gAppend(g, 'cylLo', (b[0] + e1[0]) / 2, he - 4, (b[1] + e1[1]) / 2, Math.atan2(e1[1] - b[1], e1[0] - b[0]), 5, Math.hypot(e1[0] - b[0], e1[1] - b[1]), 5, gc, Math.PI / 2); } }
  const rm = P(W / 2, D / 2), ln = dir(1, 0, 0); _MT = TM.kiremit; gAppend(g, 'cyl', rm[0], H + R + T - 1, rm[1], Math.atan2(ln[2], ln[0]), 11, W + su * 2 + 2, 11, d, Math.PI / 2); // mahya
  for (const e of [0, 1]) { const u = e ? W : 0, k = dir(e ? 1 : -1, 0, 0); _MT = o.mt || TM.siva; const n = 6; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, w0 = D / 2 * a, w1 = D - w0, v0 = D / 2 * b, v1 = D - v0; rfQ(g, pt(u, w0, H + R * a), pt(u, w1, H + R * a), pt(u, v1, H + R * b), pt(u, v0, H + R * b), k, o.w); } // kalkan duvarı + çatı arası penceresi
    if (R > 70 && o.win !== 0) { const p = P(e ? W + 1 : -1, D / 2), al = Math.atan2(k[2], k[0]); _MT = TM.duz; gAppend(g, 'cyl', p[0], H + R * 0.42, p[1], al, 34, 4, 34, wh, Math.PI / 2); _MT = TM.cam; gAppend(g, 'cyl', p[0] + Math.sign(k[0]) * 1, H + R * 0.42, p[1] + Math.sign(k[2]) * 1, al, 27, 4, 27, [0.36, 0.5, 0.6], Math.PI / 2); _MT = TM.duz; gAppend(g, 'box', p[0] + Math.sign(k[0]) * 1.6, H + R * 0.42, p[1] + Math.sign(k[2]) * 1.6, al, 4, 28, 2.4, wh); gAppend(g, 'box', p[0] + Math.sign(k[0]) * 1.6, H + R * 0.42, p[1] + Math.sign(k[2]) * 1.6, al, 4, 2.4, 28, wh); } }
  if (o.ch) { const [u, w] = o.ch, q = P(u, w), b = H + R * (1 - Math.abs(w - D / 2) / (D / 2)) - 12, t = H + R + 34, al = Math.atan2(ln[2], ln[0]); _MT = TM.tugla; gAppend(g, 'box', q[0], (b + t) / 2, q[1], al, 30, t - b, 26, [0.66, 0.4, 0.32]); _MT = TM.beton; gAppend(g, 'box', q[0], t + 3, q[1], al, 38, 6, 34, [0.72, 0.7, 0.66]); _MT = TM.tugla; for (const s of [-7, 7]) { const z = dir(s, 0, 0); gAppend(g, 'cylLo', q[0] + z[0], t + 12, q[1] + z[2], 0, 9, 14, 9, [0.7, 0.4, 0.3]); } }
  _MT = m0;
}
