/* =====================================================================
   07zt · GÜNEŞ IŞIĞI: gündüz gerçek gölgeler + sıcak güneş, mavimsi gölge, güneşe doğru ısınan pus (shader: 07a FS_SRC, #ifdef SUN). AYARLAR → GÖRÜNTÜ'den
        açılıp kapanır (spk_sun; seçilmemişse DÜŞÜK kalitede kapalı, ötekilerde açık); kapalıyken eski shader çalışır, hiçbir ek iş yapılmaz.
   · Gölge haritası güneş yönünde YERE izdüşümdür: doku karosu (x − y·sx, z − y·sz), değeri o ışının geçtiği en yüksek nokta. Nokta kayıtlı yükseklikten
     alçaktaysa gölgededir. Sabit dünya (duvar, kasa, dekor, ev, tribün) bir kez çizilir, mesh listesi değişince yenilenir; oyuncular ve hareketli
     eşyalar her kare kameranın çevresindeki küçük ikinci haritaya çizilir.
   · Işık yönü gökteki güneşten gelir (en çok ~60° eğik: gölgeler uzayıp haritayı kaplamasın); yerin güneşteki parlaklığı eskisiyle aynı tutulur.
   · Kapalı yerde (tünel, kamera odası, PLAZA alt katı) ortam ışığı göz alışması gibi açılır.
   · Gece, KAT SIFIR ve güneşi olmayan sahnelerde kapalıdır. Yalnızca görüntü: rakip görünmüyorsa gölgesi de çizilmez (07b drawCharacter).
   ===================================================================== */
const SUN = { P: null, D: null, on: false, bad: false, slow: 0, off: false, L: [0, 1, 0], sl: [0, 0], col: [1, 1, 1], st: null, dy: null, sig: [], ls: '', cx: 0, cz: 0, n: 0, nd: 0, in: 0, y0: -60, yr: 3200 };
function sunPref() { let v = null; try { v = localStorage.getItem('spk_sun'); } catch (e) { } return v === '1' || v !== '0' && SETTINGS.gfx !== 'low' && !SUN.off; }
function sunSet(on) { try { localStorage.setItem('spk_sun', on ? '1' : '0'); } catch (e) { } SUN.off = false; SUN.slow = 0; }
/* render3D: bu karede güneş var mı; ışık yönünü ve gücünü ayarla */
function sunFrame(V, ex, ez, dt, v) {
  SUN.on = false; if (SUN.bad || TOD.night || !V.sun || DWM || !GLX.ok || !sunPref()) return;
  // ayar seçilmemişse ve cihaz yetişemiyorsa (çözünürlük sonuna kadar düşmüş, yine < 30 kare) kendiliğinden kapanır
  if (dt > 0.034 && dt < 0.5 && DYN.s <= 0.81 && S && G.running) { if ((SUN.slow += dt) > 8) { let v = null; try { v = localStorage.getItem('spk_sun'); } catch (e) { } if (v !== '1') { SUN.off = true; return; } SUN.slow = 0; } } else SUN.slow = Math.max(0, SUN.slow - dt);
  const d = V.sun.dir, h = Math.hypot(d[0], d[2]) || 1e-6, y = Math.max(d[1], h * 0.58), l = Math.hypot(h, y), L = SUN.L, oy = GLX.light[1]; L[0] = d[0] / l; L[1] = y / l; L[2] = d[2] / l;
  // tavanın altındayken (tünel, kamera odası, PLAZA alt katı) göz alışır: ortam ışığı yavaşça açılır
  const ins = !!v && v.x !== undefined && (stCover(v.x, v.y) || inCamRoom(v.x, v.y) || !!FLR && flCeilAt(v.x, v.y) < 1e8) ? 1 : 0; SUN.in += (ins - SUN.in) * Math.min(1, (dt || 0.016) * 2.5);
  GLX.ad = [GLX.ad[0] * (1 + 0.42 * SUN.in), GLX.ad[1] * clamp(1.02 * oy / L[1], 0.85, 1.6), 0]; GLX.light[0] = L[0]; GLX.light[1] = L[1]; GLX.light[2] = L[2]; SUN.sl = [L[0] / L[1], L[2] / L[1]]; const c = V.sun.col || [1, 0.97, 0.88]; SUN.col = [1.06 * (0.35 + 0.65 * c[0]), 1.02 * (0.35 + 0.65 * c[1]), 0.94 * (0.35 + 0.65 * c[2])]; SUN.cx = ex; SUN.cz = ez; SUN.on = true;
}
/* yükseklik yazan küçük program */
function sunInit() {
  const gl = GLX.gl, pr = gl.createProgram(); gl.attachShader(pr, GLX.shc(gl.VERTEX_SHADER, 'attribute vec3 aP; uniform mat4 uM; uniform vec4 uS0; uniform vec4 uS1; varying float vH; void main(){ vec4 w = uM * vec4(aP, 1.0); vH = (w.y - uS0.z) * uS0.w; gl_Position = vec4((w.xz - w.y * uS0.xy - uS1.xy) * uS1.zw * 2.0 - 1.0, 1.0 - 2.0 * clamp(vH, 0.0, 1.0), 1.0); }'));
  gl.attachShader(pr, GLX.shc(gl.FRAGMENT_SHADER, '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\nvarying float vH; uniform float uHm; void main(){ if (vH > uHm) discard; vec4 e = fract(clamp(vH, 0.0, 0.99999) * vec4(1.0, 255.0, 65025.0, 16581375.0)); gl_FragColor = e - e.yzww * vec4(0.00392156863, 0.00392156863, 0.00392156863, 0.0); }'));
  gl.bindAttribLocation(pr, 0, 'aP'); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); SUN.D = { pr, L: {} }; for (const u of ['uM', 'uS0', 'uS1', 'uHm']) SUN.D.L[u] = gl.getUniformLocation(pr, u);
}
function sunMap(n, keep) { // n × n yükseklik dokusu + derinlik
  const gl = GLX.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); _boundTex = null;
  const f = gl.createFramebuffer(), m = { t, f, n, rb: null, keep }; gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return m;
}
/* L: [mesh, matris]… → m haritasına; R: [ox, oz, 1/w, 1/h] */
function sunPass(m, L, R, hm) {
  const gl = GLX.gl, D = SUN.D.L; gl.bindFramebuffer(gl.FRAMEBUFFER, m.f); if (!m.rb) { m.rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, m.rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, m.n, m.n); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, m.rb); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('gölge tamponu'); }
  gl.viewport(0, 0, m.n, m.n); gl.disable(gl.BLEND); gl.depthMask(true); gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(SUN.D.pr); GLX.cur = null; gl.uniform4f(D.uS0, SUN.sl[0], SUN.sl[1], SUN.y0, 1 / SUN.yr); gl.uniform4fv(D.uS1, R); gl.uniform1f(D.uHm, (hm - SUN.y0) / SUN.yr);
  for (const [M, mt] of L) { gl.uniformMatrix4fv(D.uM, false, mt); if (M.ch) for (const c of M.ch) { glBindMesh(gl, c.b); gl.drawArrays(gl.TRIANGLES, 0, c.n); } else { glBindMesh(gl, M.b); gl.drawArrays(gl.TRIANGLES, 0, M.n); } }
  if (!m.keep) { gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, null); gl.deleteRenderbuffer(m.rb); m.rb = null; } gl.bindFramebuffer(gl.FRAMEBUFFER, null);
}
/* sabit dünya meshi mi (birim matris) */
const sunFix = M => M[0] === 1 && M[5] === 1 && M[10] === 1 && M[12] === 0 && M[13] === 0 && M[14] === 0;
function sunDraw() {
  const gl = GLX.gl, st = [], dy = [], big = SETTINGS.gfx === 'high' && !IS_TOUCH, R2 = 1000;
  for (const it of GLX.oq) {
    if (it.vm || it.sky || !it.lit || it.xray) continue; const m = GLX.meshes[it.mesh]; if (!m) continue;
    if (sunFix(it.M)) { if (it.mesh !== 'stLine' && (FLR || it.mesh !== 'floor')) st.push([m, it.M]); } else if ((it.M[12] || it.M[14]) && !m.ch && Math.abs(it.M[12] - SUN.cx) < R2 && Math.abs(it.M[14] - SUN.cz) < R2 && Math.hypot(it.M[0], it.M[1], it.M[2]) < 420) dy.push([m, it.M]);
  }
  // sabit harita: mesh listesi, güneş yönü ya da kalite değiştiyse yeniden çizilir
  const N = Math.min(big ? 4096 : 2048, gl.getParameter(gl.MAX_TEXTURE_SIZE)), pad = stOn() ? 1300 : 500, ls = N + '|' + WW + '|' + WH + '|' + SUN.sl.map(v => v.toFixed(4)).join(); let ch = ls !== SUN.ls || st.length !== SUN.sig.length; if (!ch) for (let i = 0; i < st.length; i++) if (st[i][0] !== SUN.sig[i]) { ch = true; break; }
  if (!SUN.st || SUN.st.n !== N) { if (SUN.st) { gl.deleteTexture(SUN.st.t); gl.deleteFramebuffer(SUN.st.f); } SUN.st = sunMap(N, false); ch = true; }
  SUN.R1 = [-pad, -pad, 1 / (WW + 2 * pad), 1 / (WH + 2 * pad)]; if (ch) { sunPass(SUN.st, st, SUN.R1, stOn() ? 1600 : FLR ? 900 : 640); SUN.sig = st.map(q => q[0]); SUN.ls = ls; SUN.n++; }
  // hareketliler
  const nd = SETTINGS.gfx === 'low' ? 0 : IS_TOUCH ? 512 : 1024; SUN.nd = 0; if (nd && dy.length && dy.length < 1400) { if (!SUN.dy || SUN.dy.n !== nd) { if (SUN.dy) { gl.deleteTexture(SUN.dy.t); gl.deleteFramebuffer(SUN.dy.f); if (SUN.dy.rb) gl.deleteRenderbuffer(SUN.dy.rb); } SUN.dy = sunMap(nd, true); } const w = R2 * 2 / nd, ox = Math.round((SUN.cx - R2) / w) * w, oz = Math.round((SUN.cz - R2) / w) * w; SUN.R2 = [ox, oz, 1 / (R2 * 2), 1 / (R2 * 2)]; sunPass(SUN.dy, dy, SUN.R2, 3000); SUN.nd = nd; }
}
/* P programının gölge değişkenleri + dokuları (birim 2, 3) */
function sunUni(P) {
  const gl = GLX.gl, L = P.L, tx = Math.max(1 / SUN.R1[2], 1 / SUN.R1[3]) / SUN.st.n; glUse(P); gl.uniform1i(L.uSh, 2); gl.uniform1i(L.uSd, 3);
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, SUN.st.t); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, SUN.nd ? SUN.dy.t : SUN.st.t); gl.activeTexture(gl.TEXTURE0);
  gl.uniform4f(L.uS0, SUN.sl[0], SUN.sl[1], SUN.y0, 1 / SUN.yr); gl.uniform4fv(L.uS1, SUN.R1); gl.uniform4fv(L.uS2, SUN.R2 || SUN.R1); gl.uniform4f(L.uSN, SUN.st.n, SUN.nd, SETTINGS.gfx === 'high' && !IS_TOUCH ? 1 : 0, 1.5 + tx * 1.7); gl.uniform3fv(L.uSC, SUN.col);
}
function sunBegin() {
  if (!SUN.on) return; const gl = GLX.gl;
  try {
    if (!SUN.D) sunInit(); sunDraw(); gl.viewport(0, 0, GLX.cv.width, GLX.cv.height); GLX.cur = null; if (ULT.on) return; // ULTRA kendi programını kullanır (07zv)
    if (!SUN.P) SUN.P = GLX.mkProg('#define SUN\n'); sunUni(SUN.P);
  } catch (e) { console.warn('güneş ışığı kapatıldı:', e); SUN.bad = true; SUN.on = false; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, GLX.cv.width, GLX.cv.height); GLX.cur = null; glUse(GLX.base); }
}
Object.assign(EN_EXACT, { 'GÜNEŞ IŞIĞI VE GÖLGELER': 'SUNLIGHT AND SHADOWS', 'Gündüz maçlarında duvarlar, ağaçlar ve oyuncular gerçek gölge düşürür. Oyun yavaşlarsa kapat.': 'In daytime matches walls, trees and players cast real shadows. Turn it off if the game slows down.' });
try { _EN_RE = null; _EN_CACHE.clear(); } catch (e) { }
