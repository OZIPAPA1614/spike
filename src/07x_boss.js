/* =====================================================================
   07x · CERRAH (çizim): yüzen hastane makinesi — beyaz zırhlı önlük, açılan göğüs + çekirdek, cerrah başı ve lambası, dört kol,
        sırtında iki kopya tüpü; yerdeki tehlikeler ve ışın. Mantık 03q.
   ===================================================================== */
function bsMesh() {
  if (GLX.meshes.bsRobe) return; const w = [0.93, 0.95, 0.97], g = [0.62, 0.68, 0.73], m = [0.3, 0.62, 0.56], dk = [0.16, 0.19, 0.23];
  let G1 = GB(); rwLathe(G1, 0, 0, [[0, 20], [10, 40], [34, 50], [62, 46], [92, 37], [104, 33]], 24, w, 0.05); rwLathe(G1, 0, 0, [[34, 51], [40, 50.6]], 24, m, 0.05); rwLathe(G1, 0, 0, [[86, 39.5], [94, 37.8]], 24, dk, 0); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; gAppend(G1, 'box', Math.cos(a) * 46, 52, Math.sin(a) * 46, -a, 3, 34, 9, i % 2 ? g : m); } mkMesh('bsRobe', G1);
  G1 = GB(); gAppend(G1, 'box', -14, 140, 0, 0, 34, 76, 78, dk); for (const s of [-1, 1]) { gAppend(G1, 'cyl', -4, 172, s * 52, 0, 40, 30, 40, w); gAppend(G1, 'cyl', -4, 188, s * 52, 0, 30, 6, 30, m); gAppend(G1, 'box', -2, 118, s * 34, 0, 40, 14, 14, g); } gAppend(G1, 'cyl', 0, 186, 0, 0, 30, 14, 30, g); gAppend(G1, 'cyl', 2, 110, 0, 0, 60, 14, 60, g); for (let i = 0; i < 5; i++) gAppend(G1, 'box', 2, 116 + i * 12, 0, 0, 22, 3, 60, g); mkMesh('bsTorso', G1);
  G1 = GB(); gAppend(G1, 'box', 18, 142, 20, 0.16, 12, 64, 40, w); gAppend(G1, 'box', 25, 150, 20, 0.16, 2, 22, 7, m); gAppend(G1, 'box', 25, 150, 20, 0.16, 2, 7, 22, m); gAppend(G1, 'box', 22, 114, 20, 0.16, 9, 10, 40, g); mkMesh('bsPlate', G1);
  G1 = GB(); gAppend(G1, 'sphere', 0, 212, 0, 0, 36, 42, 36, [0.86, 0.82, 0.78]); gAppend(G1, 'sphere', -2, 222, 0, 0, 39, 30, 39, m); gAppend(G1, 'cyl', -1, 219, 0, 0, 39.5, 5, 39.5, m.map(v => v * 0.8)); gAppend(G1, 'box', 12, 202, 0, 0, 16, 16, 27, [0.75, 0.9, 0.93]); for (const s of [-1, 1]) { gAppend(G1, 'box', 17.4, 213.5, s * 7.5, 0, 2, 5, 8, [0.05, 0.05, 0.06]); gAppend(G1, 'box', 4, 202, s * 17.5, 0, 22, 2, 2, w); } gAppend(G1, 'cyl', 18, 229, 0, 0, 19, 6, 19, g, Math.PI / 2); mkMesh('bsHead', G1);
}
function bsDraw(t) {
  const V = S.gv, B = V.boss; if (!B || B.gone) return; bsMesh(); const c = Math.cos(B.a), s = Math.sin(B.a), sk = B.st === 'die' || B.st === 'stun' ? 1 : 0, jx = sk * Math.sin(t * 41) * 2.4, jy = sk * Math.cos(t * 37) * 2.4, x = B.x + jx, y = B.y + jy, h = B.h, add = { add: true, lit: 0 }, f = B.hitT > 0 ? 1.7 : 1, dm = 1 - 0.14 * (B.ph - 1), K = [f * dm, f * dm, f * dm, 1], R = rotMat(B.a, 0, sk ? Math.sin(t * 9) * 0.07 : 0, new Array(9)), N = (m, o) => QR(m, x, h, y, R, 1, 1, 1, K, o);
  const pt = (a, b, d) => [x + c * a - s * d, h + b, y + s * a + c * d], part = (m, a, b, d, sx, sy, sz, col, o) => { const p = pt(a, b, d); QR(m, p[0], p[1], p[2], R, sx, sy, sz, col, o); };
  const red = B.ph === 3 ? [1, 0.2, 0.16] : B.ph === 2 ? [1, 0.55, 0.15] : [0.15, 0.95, 0.75], pu = 0.75 + 0.25 * Math.sin(t * (4 + B.ph * 3));
  N('bsRobe'); N('bsTorso'); N('bsHead');
  // göğüs plakaları: op > 0 → iki yana açılır, çekirdek parlar
  B.o2 = (B.o2 || 0) + ((B.op > 0 ? 1 : 0) - (B.o2 || 0)) * 0.12; for (const q of [-1, 1]) { const d = B.o2 * 26 * q, Rp = rotMat(B.a, 0, 0, new Array(9)); if (q < 0) { Rp[6] *= -1; Rp[7] *= -1; Rp[8] *= -1; } QR('bsPlate', x - s * d, h, y + c * d, Rp, 1, 1, 1, K); }
  part('sphere', 10, 142, 0, 34, 40, 34, [red[0] * pu, red[1] * pu, red[2] * pu, 1], { lit: 0, em: red }); if (B.o2 > 0.1) { part('sphere', 12, 142, 0, 62, 66, 62, [red[0], red[1], red[2], 0.22 * B.o2 * pu], add); part('ring', 24, 142, 0, 1, 1, 1, [1, 1, 1, 0], add); }
  // cerrah lambası: göz gibi, baktığı yere ışık
  part('sphere', 21, 229, 0, 14, 16, 16, [1, 0.97, 0.85, 1], { lit: 0 }); { const p = pt(230, 100, 0); Q('cone', p[0], p[1], p[2], B.a, -0.52 + Math.PI / 2, 170, 460, 170, [1, 0.95, 0.8, 0.05], add); } for (const q of [-1, 1]) part('sphere', 18.6, 213.5, q * 7.5, 2.4, 4, 5, [red[0], red[1], red[2], 1], { lit: 0 });
  part('cone', 0, -14, 0, 44, 44, 44, [0.3, 0.75, 1, 0.25 * pu], add); Q('disc', x, 1.6, y, 0, 0, 190, 1, 190, [red[0] * 0.5, red[1] * 0.5, red[2] * 0.5, 0.22], add);
  // kollar: [omuz yüksekliği, yan, uç]
  const seg = (p, q, w, col) => { const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], l = Math.hypot(dx, dz), L = Math.hypot(l, dy); QR('box', (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2, rotMat(Math.atan2(dz, dx), Math.atan2(dy, l), 0, new Array(9)), L, w, w, col); }, W1 = [0.85 * f, 0.88 * f, 0.9 * f, 1], G2 = [0.4, 0.45, 0.5, 1], up = B.at && B.at.k === 'sok' ? 1 : 0, sl = (B.slash || 0) / 0.35;
  for (const q of [-1, 1]) {
    const sw = Math.sin(t * 1.6 + q) * 8; let a = pt(0, 172, q * 56), e = pt(26 + sw, 150 + up * 70, q * 86), w = pt(66 + sw + sl * 40, 118 + up * 110 - sl * 20, q * (66 - sl * 40)); seg(a, e, 13, W1); Q('sphere', e[0], e[1], e[2], 0, 0, 17, 17, 17, G2); seg(e, w, 10, W1); Q('sphere', w[0], w[1], w[2], 0, 0, 13, 13, 13, G2);
    for (let i = -1; i <= 1; i++) seg(w, pt(88 + sw + sl * 46, 108 + up * 124 + i * 9 - sl * 20, q * (62 - sl * 44) + i * 5), 3.4, [0.75, 0.78, 0.82, 1]); // pençe
    a = pt(2, 122, q * 40); e = pt(34, 96 + sw, q * 72); w = pt(74, 92 - sw, q * 44); seg(a, e, 9, G2); seg(e, w, 7, W1); if (q > 0) { seg(w, pt(98, 90 - sw, q * 42), 7, [0.5, 1, 0.8, 1]); seg(pt(98, 90 - sw, q * 42), pt(122, 89 - sw, q * 41), 1.4, [0.9, 0.95, 1, 1]); } else seg(w, pt(112, 94 - sw, q * 40), 3, [0.95, 0.98, 1, 1]); // şırınga · neşter
  }
  // sırttaki tüpler: içlerinde kopyalar
  for (const q of [-1, 1]) { const p = pt(-44, 0, q * 26), d = gvDummy(q > 0 ? 1 : 2); d.x = p[0]; d.y = p[2]; d.ang = B.a + Math.PI; d.jz = h + 104; drawCharacter(d, 'enemy', 1, false, t * 0.2 + q); part('cyl', -44, 144, q * 26, 40, 96, 40, [0.1, 0.9, 0.6, 0.18], add); part('cyl', -44, 98, q * 26, 44, 8, 44, G2); part('cyl', -44, 194, q * 26, 44, 8, 44, G2); }
  // saldırılar
  const A = B.at; if (A && A.k === 'isin') { const o = pt(26, 142, 0), L = 1500, ux = c, uz = s, me = S.pmap[B.tg] || gvMe(), pi = Math.atan2(44 - o[1], Math.max(170, dist(me.x, me.y, B.x, B.y) - 26)), rc = Math.min(raycast(B.x, B.y, ux, uz, L).d, (o[1] - 2) / Math.tan(-pi)), dy = Math.tan(pi) * rc, q = [o[0] + ux * rc / 2, o[2] + uz * rc / 2], bl = Math.hypot(rc, dy); if (A.f > 0) { Q('sphere', o[0] + ux * rc, 6, o[2] + uz * rc, 0, 0, 90, 40, 90, [1, 0.5, 0.3, 0.6], add); Q('box', q[0], o[1] + dy / 2, q[1], B.a, pi, bl, 17, 17, [1, 0.35, 0.3, 0.85], add); Q('box', q[0], o[1] + dy / 2, q[1], B.a, pi, bl, 44, 44, [1, 0.2, 0.15, 0.3], add); } else { const k = clamp(1 - A.t, 0.25, 1); Q('box', q[0], 2.4, q[1], B.a, 0, rc, 0.8, 58, [1, 0.15, 0.12, 0.2 * k + (A.t < 0.35 && Math.sin(t * 50) > 0 ? 0.25 : 0)], add); Q('box', q[0], o[1] + dy / 2, q[1], B.a, pi, bl, 1.6, 1.6, [1, 0.2, 0.2, 0.9], add); } }
  for (const z of B.hz) {
    if (z.k === 'igne') { const k = 1 - z.t / z.d; Q('ring', z.x, 2, z.y, 0, 0, z.r * 2, 1, z.r * 2, [1, 0.25, 0.2, 0.9], add); Q('disc', z.x, 1.7, z.y, 0, 0, z.r * 2 * k, 1, z.r * 2 * k, [1, 0.2, 0.15, 0.36], add); const yy = 20 + z.t * 1100; if (z.t < 0.6) { Q('cyl', z.x, yy + 40, z.y, 0, 0, 15, 60, 15, [0.6, 1, 0.85, 0.9]); Q('cone', z.x, yy, z.y, 0, Math.PI, 5, 30, 5, [0.9, 0.95, 1, 1]); } }
    else if (z.k === 'bic') { const a = Math.atan2(z.vy, z.vx); Q('box', z.x, 52, z.y, a, 0, 34, 2, 7, [0.92, 0.96, 1, 1], { lit: 0 }); Q('box', z.x - Math.cos(a) * 24, 52, z.y - Math.sin(a) * 24, a, 0, 18, 4, 4, [0.2, 0.75, 0.6, 1]); Q('box', z.x - Math.cos(a) * 46, 52, z.y - Math.sin(a) * 46, a, 0, 70, 1.2, 3, [0.6, 0.95, 1, 0.35], add); }
    else { for (let i = 0; i < 2; i++) Q('ring', z.x, 4 + i * 9, z.y, 0, 0, z.r * 2 - i * 14, 1, z.r * 2 - i * 14, [1, 0.6 - i * 0.2, 0.2, 0.85 - i * 0.3], add); }
  }
  if (B.st === 'in' && B.h > 40) { const k = clamp(B.t / 2.6, 0, 1); Q('ring', B.x, 2, B.y, t * 2, 0, 320 * k, 1, 320 * k, [1, 0.25, 0.2, 0.9], add); Q('disc', B.x, 1.6, B.y, 0, 0, 320 * k, 1, 320 * k, [1, 0.2, 0.15, 0.18], add); }
}
/* patronun can çubuğu (görev panelinin yerinde) */
function bsBar(x, y, w) {
  const B = S.gv.boss, f = clamp(B.hp / B.max, 0, 1), h = 62; B.hs = B.hs === undefined ? f : B.hs + (f - B.hs) * 0.06; panel(x, y, w, h, 0.9); ctx.fillStyle = PAL.red; ctx.fillRect(x, y, w, 3); ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.font = 'bold 18px ' + FONT; ctx.fillStyle = PAL.white; ctx.fillText(stL(BS_N), x + 14, y + 20);
  ctx.textAlign = 'right'; ctx.font = 'bold 12px ' + FONT; ctx.fillStyle = B.op > 0 && B.st !== 'die' ? PAL.gold : PAL.dim; ctx.fillText(B.op > 0 && B.st !== 'die' ? L2('ÇEKİRDEK AÇIK — ATEŞ ET!', 'CORE OPEN — SHOOT!') : L2('EVRE {0} / 3', 'PHASE {0} / 3', [B.ph]), x + w - 14, y + 20);
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x + 14, y + 36, w - 28, 14); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(x + 14, y + 36, (w - 28) * B.hs, 14); ctx.fillStyle = B.op > 0 ? PAL.gold : PAL.red; ctx.fillRect(x + 14, y + 36, (w - 28) * f, 14); ctx.fillStyle = '#0c121a'; for (const q of [1 / 3, 2 / 3]) ctx.fillRect(x + 14 + (w - 28) * q - 1, y + 36, 2, 14); return h;
}
