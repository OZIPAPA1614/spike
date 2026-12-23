/* =====================================================================
   07ab · TOPLU ÇİZİM (açık dünya: ev, kasaba, şehirler): telefonda takılmanın asıl sebebi üçgen değil ÇİZİM ÇAĞRISI sayısıdır.
   · Küçük, dokusuz parçalar (kol, bacak, kutu, uzak teker, gölge halkası, su damlası…) işlemcide yerlerine konup tek tampona yazılır; bir karede birkaç çağrıyla çizilir (BT.G: opak takımlar, BT.R: saydam sıralar).
   · glBindMesh köşe dizisi nesnesi (VAO) kullanır: beş çağrı yerine bir. Tampon silen herkes glDelBuf kullanır.
   · GLX.sm[ad]: küçük mesh'lerin işlemcideki kopyası (mkMesh yazar) · GLX.sl[ad]: uzaktan kullanılan sade eşi.
   ===================================================================== */
const BT = { V: null, cap: 0, b: null, k: 0, L: [[], [], [], [], [], []], P: [], R: [], D: [], on: false, n: 0, run: null, nr: 1500, off: false };
/* toplu çizilebilir mi: düz renkli, özel ayarı olmayan parça → köşeleri */
function btOk(it) { if (it.tex || it.te || it.cut || it.det || it.to || it.xray || it.vm || it.sky || it.em !== ZERO3 || it.mt < -0.5) return null; return GLX.sm[it.mesh] || null; }
/* it'i V'nin o. sayısından başlayarak dünyadaki yerine yazar */
function btPut(it, P, V, o) {
  const M = it.M, R = it.R, c = it.col, m0 = M[0], m1 = M[1], m2 = M[2], m4 = M[4], m5 = M[5], m6 = M[6], m8 = M[8], m9 = M[9], m10 = M[10], tx = M[12], ty = M[13], tz = M[14], r0 = R[0], r1 = R[1], r2 = R[2], r3 = R[3], r4 = R[4], r5 = R[5], r6 = R[6], r7 = R[7], r8 = R[8], n = P.length, c0 = c[0], c1 = c[1], c2 = c[2];
  const mt = it.mt === null || it.mt === undefined ? 100 + (TX.mm[it.mesh] || 0) : it.mt, own = mt > 99.5, id = own ? mt - 80 : 20 + mt; // malzeme köşeye yazılır (07ze: u = 20 + numara)
  for (let i = 0; i < n; i += 11, o += 11) {
    const x = P[i], y = P[i + 1], z = P[i + 2], a = P[i + 3], b = P[i + 4], d = P[i + 5], u = P[i + 9];
    V[o] = m0 * x + m4 * y + m8 * z + tx; V[o + 1] = m1 * x + m5 * y + m9 * z + ty; V[o + 2] = m2 * x + m6 * y + m10 * z + tz;
    V[o + 3] = r0 * a + r3 * b + r6 * d; V[o + 4] = r1 * a + r4 * b + r7 * d; V[o + 5] = r2 * a + r5 * b + r8 * d;
    V[o + 6] = P[i + 6] * c0; V[o + 7] = P[i + 7] * c1; V[o + 8] = P[i + 8] * c2; V[o + 9] = own && u > 9.5 ? u : id; V[o + 10] = P[i + 10];
  } return o;
}
function btInit() {
  const gl = GLX.gl; BT.cap = 11 * (IS_TOUCH ? 90000 : 150000); BT.V = new Float32Array(BT.cap); BT.b = [0, 1, 2].map(() => gl.createBuffer()); const I = new Float32Array(16); I[0] = I[5] = I[10] = I[15] = 1;
  BT.P = BT.L.map((_, g) => ({ M: I, R: new Float32Array(RM_I3), I: 1, mesh: '_bt' + g, col: COL.white, em: ZERO3, lit: g < 4 ? 1 : 0, tex: null, det: null, cut: 0, te: 0, ts: 1, to: null, mt: 100, zd: -1, pg: 0, bt: 0 })); for (let g = 0; g < 6; g++) OW.xp['_bt' + g] = g & 1; // tek numaralar yağmur / kar altında (07zx owItem)
  BT.run = Object.assign({}, BT.P[4], { mesh: '_btr', col: [1, 1, 1, 1] }); OW.xp._btr = 0;
}
/* kuyruktaki küçük parçaları tampona yazar. it.bt: 1 toplu çizilecek, 2 hiç çizilmeyecek (görünmüyor ya da birkaç piksel) */
function btBuild() {
  BT.on = false; if (BT.off || !WPS.on) return; const gl = GLX.gl; if (!BT.V) btInit(); const c = GLX.camV || GLX.cam, sm = IS_TOUCH ? 0.0065 : 0.0022, L = BT.L, V = BT.V; for (const q of L) q.length = 0;
  let nv = 0; for (const it of GLX.oq) { const P = btOk(it); if (!P) continue; const s = owSph(it); if (!s) continue; const dx = s[0] - c[0], dy = s[1] - c[1], dz = s[2] - c[2], d = Math.sqrt(dx * dx + dy * dy + dz * dz), nr = d < BT.nr; if (s[3] - 14 < d * sm || !nr && !owVis(s)) { it.bt = 2; continue; } if (nv + P.length > BT.cap - 220000) continue; nv += P.length; it.bt = 1; it.bd = d; let xp = OW.xp[it.mesh]; if (xp === undefined) xp = OW.xp[it.mesh] = OW_XP.test(it.mesh) ? 1 : 0; L[(it.lit ? nr ? 0 : 2 : 4) + xp].push(it); }
  let o = 0; for (let g = 0; g < 6; g++) { const o0 = o; for (const it of L[g]) { const lo = it.bd > 620 && GLX.sl[it.mesh]; o = btPut(it, lo || GLX.sm[it.mesh], V, o); } GLX.meshes['_bt' + g] = { b: null, f: o0 / 11, n: (o - o0) / 11, bs: null }; }
  // saydamlar: uzaktan yakına; gölge halkaları önce ve tek seferde, aynı ayarlı komşular birleşir
  const tq = GLX.tq, R = BT.R; tq.sort((a, b) => b.dist - a.dist); R.length = 0; let cur = null; const end = () => { if (cur) { cur.n = o / 11 - cur.f; cur = null; } }, open = (add, lit, al) => { end(); R.push(cur = { f: o / 11, n: 0, add, lit, al }); };
  for (const it of tq) if (it.mesh === 'disc' && !it.add && !it.lit && btOk(it) && o < BT.cap - 40000) { if (!cur) open(false, 0, 0.28); o = btPut(it, GLX.sm.disc, V, o); it.bt = 1; } end();
  for (const it of tq) { if (it.vm || it.sky || it.bt) continue; const P = btOk(it); if (!P || o + P.length > BT.cap) { end(); R.push(it); continue; } const al = it.add ? 1 : Math.round(it.col[3] * 50) / 50; if (!cur || cur.add !== it.add || cur.lit !== it.lit || cur.al !== al) open(it.add, it.lit, al); const q = it.col, z = o; o = btPut(it, P, V, o); if (it.add) for (let i = z; i < o; i += 11) { V[i + 6] *= q[3]; V[i + 7] *= q[3]; V[i + 8] *= q[3]; } } end();
  BT.n = o / 11; const b = BT.b[BT.k = (BT.k + 1) % 3]; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, V.subarray(0, o), gl.DYNAMIC_DRAW); for (let g = 0; g < 6; g++) GLX.meshes['_bt' + g].b = b; GLX.meshes._btr = { b, f: 0, n: 0, bs: null }; BT.on = true;
}
/* saydam sıra (glFlush'tan): karıştırma açık, derinliğe yazılmıyor */
function btTrans() {
  const gl = GLX.gl, m = GLX.meshes._btr, I = BT.run; let add = null; for (const q of BT.R) { if (q.add !== add) { add = q.add; gl.blendFunc(gl.SRC_ALPHA, add ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA); }
    if (q.f !== undefined) { if (!q.n) continue; m.f = q.f; m.n = q.n; I.lit = q.lit; I.col = [1, 1, 1, q.al]; glDrawItem(I); continue; } if (q.xray) gl.disable(gl.DEPTH_TEST); glDrawItem(q); if (q.xray) gl.enable(gl.DEPTH_TEST); }
}
/* yakındaki toplu parçaların gölgesi (07zx owShadow): ilk iki takım yan yana durur */
const btCast = () => { const a = GLX.meshes._bt0, b = GLX.meshes._bt1; return BT.on && a && b && a.n + b.n ? [a.b, a.f, a.n + b.n] : null; };
