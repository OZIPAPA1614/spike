/* =====================================================================
   07ac · ADIM ADIM KURMA: büyük dünyanın parçaları (bloklar, sokaklar, arazi, yollar, iç mekânlar) oyunu dondurmadan kurulur.
   · Kurucular üreteçtir (function*): her yield'de karenin süresi bittiyse iş sonraki karede kaldığı yerden sürer. Malzeme (_MT) iş başına saklanır.
   · Üreteç içinde çağrılan mkMesh sıraya girer (GLX.mq); mkMeshG bükmeyi, malzemeyi, diziyi ve belleğe yüklemeyi küçük dilimlere böler.
   · KRC.q: bu karede kurulmak istenenler [öncelik, ad, üreteç]; aynı anda tek iş yürür. Yeni bir büyük parça: kurucuyu function* yap, döngülerine yield koy, listeye ekle.
   ===================================================================== */
const KRC = { job: null, q: [], x: [], y: [], k: {}, w: 0 }; // x: başka dosyaların istekleri (cyDraw sıraya katar)
/* hepsi birden (testler, fotoğraf) */
function stAll(g) { for (const z of g) void z; }
/* bir üreteci bir adım ilerlet → bitti mi */
function stStep(J, now) { const m0 = _MT, on = GLX.mq.on; _MT = J.mt || 0; GLX.mq.on = !now; /* now: mesh'ler sıraya girmeden yüklenir */ try { return J.g.next().done; } finally { GLX.mq.on = on; J.mt = _MT; _MT = m0; } }
function* mkMeshG(name, g) {
  if (!(g instanceof GBuf)) { const q = GB(); q.v = g.v; g = q; } yield* wpBakeG(name, g); let V = g.v; const n = V.length; if (n && TX_RE.test(name)) for (let i = 0; i < n; i += 99000) { txTag(name, V, i, Math.min(n, i + 99000)); yield; }
  if (n < 33000) { mkMesh1(name, g, 1); gbGive(g); return; }
  const A = V, B = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let i = 0; i < n; i += 176000) { stBox(V, i, Math.min(n, i + 176000), B); yield; }
  const gl = GLX.gl, b = gl.createBuffer(), q = pkFmt(name, A, n), D = q || 44, st = 5957 * 11; if (q) b.q = q; yield; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, n / 11 * D, gl.STATIC_DRAW); yield;
  for (let i = 0; i < n; i += st) { const e = Math.min(n, i + st); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferSubData(gl.ARRAY_BUFFER, i / 11 * D, q ? pkPut(A, i, e, q) : A.subarray(i, e)); yield; }
  const old = GLX.meshes[name]; if (old) try { if (old.b) glDelBuf(old.b); if (old.ch) for (const c of old.ch) glDelBuf(c.b); } catch (e) { } if (GLX.sm[name]) delete GLX.sm[name];
  if (n < 200000 && !PRIM_NO.test(name)) GLX.prim[name] = A.slice(); else delete GLX.prim[name]; GLX.meshes[name] = { b, n: n / 11, bs: [(B[0] + B[3]) / 2, (B[1] + B[4]) / 2, (B[2] + B[5]) / 2, Math.hypot(B[3] - B[0], B[4] - B[1], B[5] - B[2]) / 2] }; gbGive(g);
}
function stBox(V, i0, i1, B) { let [a, b, c, d, e, f] = B; for (let i = i0; i < i1; i += 11) { const x = V[i], y = V[i + 1], z = V[i + 2]; if (x < a) a = x; if (x > d) d = x; if (y < b) b = y; if (y > e) e = y; if (z < c) c = z; if (z > f) f = z; } B[0] = a; B[1] = b; B[2] = c; B[3] = d; B[4] = e; B[5] = f; }
/* kare başına ms kadar iş */
function stPump(ms, cam) {
  const t0 = performance.now(), Q = GLX.mq; for (;;) {
    if (Q.length) { const q = Q[0]; if (!q.g) q.g = mkMeshG(q[0], q[1]); if (q.g.next().done) Q.shift(); }
    else if (KRC.job) { const J = KRC.job; let e = true; try { e = stStep(J); } catch (x) { KRC.err = (KRC.err || 0) + 1; if (window.__stErr) throw x; console.warn('kurma', J.k, x); } if (e) { KRC.job = null; KRC.lk = J.k; CYX.n++; if (J.p) CYX.at[J.k] = J.p; } }
    else { let b = -1; for (let i = 0; i < KRC.q.length; i++) if (KRC.q[i] && (b < 0 || KRC.q[i][0] < KRC.q[b][0])) b = i; if (b < 0) break; const w = KRC.q[b]; KRC.q[b] = null; CYX.done[w[1]] = 1; KRC.job = { k: w[1], g: typeof w[2] === 'function' ? w[2]() : w[2], mt: 0, p: w[3] }; }
    if (performance.now() - t0 >= ms) break;
  } let n = Q.length + (KRC.job ? 1 : 0); for (const w of KRC.q) if (w) n++; CYX.wait = n;
}
/* ---------- EV DÜNYASININ HAZIRLIĞI ----------
   Oyun içinde kurulacak ağır iş kalmasın: hesap işleri ana menünün boş karelerinde (hwmIdle), kalanı eve girince perdenin arkasında dilim dilim biter (hwmStep; ilerleme çubuğu twCurtain).
   Yeni bir ağır ilk kurulum (doku, ızgara, mesh) buraya eklenir. */
const HWM = { q: null, job: null, n: 0, s: 0, ok: false }, HWM_C = 5, HWM_N = 5200; // ilk HWM_C iş yalnızca hesap; HWM_N: yaklaşık adım sayısı
function hwmList() {
  const pre = function* () { twQ(); while (TWX.job || TWX.q.length) { twStep(0); yield; } }, cam = () => { const m = RM.me || { x: 6446, y: 262 }; return [m.x, 60, m.y, 0, 0]; };
  return [cyTownsG, mtDoorsG, twGridG, function* () { while (!twWarm(1.2)) yield; }, function* () { cyTowns(); yield; for (const [a, b] of cyCells()) { cyBlk(a, b); yield; } plAll(); yield; if (MLH.nova.q === undefined) mlFind(); yield; lfSvc(); yield; lfVen(); },
    function* () { const B = kpBase('t'); yield; if (!B.d) yield* kpDarkG(B); },
    () => { rmBuild(); }, () => { fnBuild(); }, () => { hmBuild(); }, () => { gdTex(); }, () => { twIco(); }, () => { trTex(); }, () => { const k = SHOP.cos(), c = k && k.cs && CSK[k.cs]; if (c && c.pat) patTex(c); }, function* () { if (txWant2() && !OW.bad && !OW.P) try { yield* owInitG(); } catch (e) { owFail(e); } },
    pre, function* () { const me = mlMine().a; for (const k in CR_K) { if (k > 7 && +k !== me) continue; if (!GLX.meshes['twK' + k + 'P']) crBuild(+k); yield; } }, function* () { if (!GLX.meshes.rmQ) return; while (!(TWX.sgL === LANG && TWX.sgN >= TW_SG.length)) { twSigns(); yield; } }, () => { cyFacade(); }, () => { lfBuild(); }, () => { if (txWant2()) cySigns(); },
    function* () { let k = 0; do { CYX.fast = 1; CYX.wait = 0; cyDraw(cam(), RMV.dk || 0, RMV.t); GLX.oq.length = GLX.tq.length = 0; yield; } while (CYX.wait > 0 && ++k < 900); CYX.fast = 0; }];
}
/* ms kadar iş; cpu: yalnızca hesap → hepsi bitti mi */
function hwmStep(ms, cpu) {
  if (HWM.ok) return true; if (!HWM.q) { HWM.q = hwmList(); HWM.n = HWM.q.length; } const t0 = performance.now(); do {
    if (!HWM.job) { if (!HWM.q.length) { HWM.ok = true; CYX.fast = 0; hwmGl(); return true; } if (cpu && HWM.n - HWM.q.length >= HWM_C) return false; try { const g = HWM.q.shift()(); if (g && g.next) HWM.job = { g, mt: 0 }; } catch (e) { console.warn('hazırlık', e); if (window.__stErr) throw e; } HWM.s++; continue; }
    HWM.s++; try { if (stStep(HWM.job, 1)) HWM.job = null; } catch (e) { HWM.job = null; console.warn('hazırlık', e); if (window.__stErr) throw e; }
  } while (performance.now() - t0 < ms); if (HWM.n - HWM.q.length > HWM_C) hwmGl(); return false;
}
/* ev dünyasında (istasyonda değil: iki maç arasında yeniden üretilmesin) maçın ULTRA dokuları ve gölge haritası gereksizdir (telefonda ~70 MB): boşaltılır, maçta ve menüde kendiliğinden yeniden üretilir (render3D) */
function memTrim() {
  if (ULT.on || !(ULT.t || ULT.mt || SUN.st || SUN.dy)) return; const gl = GLX.gl; ulFree(); for (const k of ['st', 'dy']) { const q = SUN[k]; if (q) { gl.deleteTexture(q.t); gl.deleteFramebuffer(q.f); if (q.rb) gl.deleteRenderbuffer(q.rb); SUN[k] = null; } } SUN.sig = []; SUN.ls = ''; _boundTex = null;
}
/* dokular ve gölgelendiriciler kurulunca WebGL durumu baştaki hâline döner */
function hwmGl() { const gl = GLX.gl; gl.colorMask(true, true, true, true); gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, GLX.cv.width, GLX.cv.height); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.activeTexture(gl.TEXTURE0); _boundTex = null; GLX.cur = null; glUse(GLX.base); }
/* ana menüde: ilk saniyeden sonra kare başına birkaç ms, yalnızca hesap */
function hwmIdle(dt) { if (HWM.ok || document.hidden) return; HWM.w = (HWM.w || 0) + dt; if (HWM.w > 1.2 && dt < 0.05) hwmStep(IS_TOUCH ? 3 : 5, 1); }
