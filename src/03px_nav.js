/* =====================================================================
   03px · NAVİGASYON: haritada bir yere dokun → işaret + yollardan rota. Rota küçük ve büyük haritada çizgi, yolda oklar; ekranda dönüş oku ve kalan yol; varış yerinde ışık sütunu.
   · Yol ağı nvBuildG (bir kez, dilim dilim): CY_CV (otoyol, kır yolu, sokak, kavşak halkası), eski kasabanın yolları (TW_RD, TW_CV) ve şehirlerin ızgarası. Düğüm X, Y; A[n] = [komşu, maliyet, uzunluk, …]; H: parçaların karesi.
     Yolların uçları dokundukları yola bağlanır (T kavşağı). Yeni bir yol türü eklenirse NV_K'ye maliyeti yazılmalı.
   · Rota: varış noktasından bütün ağa Dijkstra (nvDijG, dilim dilim), N[n] = hedefe doğru sonraki düğüm. Oyuncu nereye saparsa sapsın nvPath yeni rotayı hemen bulur.
   · NV.au 0 elle konan işaret (mor), 1 süren kahraman işinin hedefi (altın). Yalnızca bu oyuncunun ekranındadır, varınca silinir.
   ===================================================================== */
const NV = { on: false, x: 0, y: 0, n: '', au: 0, G: null, gb: null, dj: null, ok: false, r: [], C: [], len: 0, off: 0, t: 0, px: 0, py: 0, tr: null };
const NV_C = ['#b45cff', '#ffc23d'], NV_V = [[0.7, 0.36, 1], [1, 0.76, 0.24]], NV_K = { h: 0.72, s: 0.95, g: 1, b: 1, r: 1, m: 1.25, t: 1.12, i: 1 }, NV_Q = 700;
const NV_T = _tw([['YOL TARİFİ', 'DIRECTIONS', 'ITINÉRAIRE', 'CÓMO LLEGAR', 'МАРШРУТ', '导航'], ['ROTAYI SİL', 'CLEAR ROUTE', 'EFFACER', 'BORRAR RUTA', 'УБРАТЬ', '清除路线'], ['HEDEFE VARDIN', 'YOU HAVE ARRIVED', 'TU ES ARRIVÉ', 'HAS LLEGADO', 'ТЫ НА МЕСТЕ', '已到达目的地'], ['TAKSİ', 'TAXI', 'TAXI', 'TAXI', 'ТАКСИ', '出租车'],
  ['Bir yere dokun: işaret konur, yol tarifi başlar', 'Tap a place to mark it and get directions', 'Touche un lieu : repère et itinéraire', 'Toca un lugar: marca y ruta', 'Коснись места: метка и маршрут', '点击任意地点：标记并开始导航'], ['Rota hazır: mor çizgiyi takip et', 'Route ready: follow the purple line', 'Itinéraire prêt : suis la ligne violette', 'Ruta lista: sigue la línea morada', 'Маршрут готов: следуй по фиолетовой линии', '路线已就绪：跟随紫色线']]), nvT = i => stL(NV_T[i]);
/* oyun birimi → yol uzunluğu yazısı (hız göstergesiyle aynı ölçü: 18,9 birim = 1 m) */
function nvKm(d) { const m = d / 18.93; return m < 95 ? Math.max(5, Math.round(m / 5) * 5) + ' m' : m < 950 ? Math.round(m / 10) * 10 + ' m' : (m / 1000).toFixed(1).replace('.', LANG === 'en' || LANG === 'zh' ? '.' : ',') + ' km'; }
/* ---------- yol ağı ---------- */
function* nvBuildG() {
  const G = { X: [], Y: [], A: [], R: [], H: new Map() }, E = [], nd = (x, y, r) => { G.X.push(x); G.Y.push(y); G.A.push([]); G.R.push(r ? 1 : 0); return G.X.length - 1; };
  const ed = (a, b, k, id) => { const x0 = G.X[a], y0 = G.Y[a], x1 = G.X[b], y1 = G.Y[b], d = Math.hypot(x1 - x0, y1 - y0); G.A[a].push(b, d * k, d); G.A[b].push(a, d * k, d); if (id === undefined) return; const s = [a, b, k, id]; for (let i = Math.floor(Math.min(x0, x1) / NV_Q); i <= Math.floor(Math.max(x0, x1) / NV_Q); i++) for (let j = Math.floor(Math.min(y0, y1) / NV_Q); j <= Math.floor(Math.max(y0, y1) / NV_Q); j++) { const q = (i + 500) * 4096 + j + 500, L = G.H.get(q); L ? L.push(s) : G.H.set(q, [s]); } };
  const line = (P, k, id, st, ring) => { const I = [], n = P.length - 1, cl = Math.hypot(P[0][0] - P[n][0], P[0][1] - P[n][1]) < 2; for (let i = 0; i < n; i += st) I.push(i); I.push(n); let f = -1, p = -1; I.forEach((i, j) => { const q = cl && j === I.length - 1 ? f : nd(P[i][0], P[i][1], ring); if (p >= 0) ed(p, q, k, id); else f = q; p = q; }); if (!cl) E.push([f, id], [p, id]); };
  for (let i = 0; i < CY_CV.length; i++) { if (CY_CT[i] === 'p') continue; /* yarış pisti yol değildir */ line(CY_CV[i], NV_K[CY_CT[i]] || 1, i, i < 4 ? 4 : 2, CY_CT[i] === 'r'); if (i % 24 === 0) yield; } TW_CV.forEach((P, i) => line(P, 1.08, 5000 + i, 4)); yield;
  // eski kasabanın düz yolları: kesiştikleri yerler ortak düğüm
  { const HY = TW_RH.map(r => (r[1] + r[3]) / 2), VX = TW_RV.map(r => (r[0] + r[2]) / 2), K = {}, X = (h, v) => K[h + '_' + v] || (K[h + '_' + v] = nd(VX[v], HY[h])), on = (h, v) => VX[v] > TW_RH[h][0] - 10 && VX[v] < TW_RH[h][2] + 10 && HY[h] > TW_RV[v][1] - 120 && HY[h] < TW_RV[v][3] + 120;
    const road = (L, a, b, mk, id) => { L.sort((p, q) => p[0] - q[0]); if (!L.length || L[0][0] > a + 200) { const n = mk(a + 20); L.unshift([a, n]); E.push([n, id]); } if (L[L.length - 1][0] < b - 200) { const n = mk(b - 20); L.push([b, n]); E.push([n, id]); } for (let i = 1; i < L.length; i++) ed(L[i - 1][1], L[i][1], 1.05, id); };
    TW_RH.forEach((r, h) => road(TW_RV.map((_, v) => v).filter(v => on(h, v)).map(v => [VX[v], X(h, v)]), r[0], r[2], x => nd(x, HY[h]), 6000 + h)); TW_RV.forEach((r, v) => road(TW_RH.map((_, h) => h).filter(h => on(h, v)).map(h => [HY[h], X(h, v)]), r[1], r[3], y => nd(VX[v], y), 6100 + v)); }
  // şehir ızgarası
  for (const c of CY_C) { const K = {}, X = (i, j) => K[i + '_' + j] || (K[i + '_' + j] = nd(cyVX(i), cyVY(j))); for (let i = c.i0; i <= c.i1 + 1; i++) { for (let j = c.j0; j <= c.j1 + 1; j++) { if (cyStH(i, j) && cyCty2(i, j, c)) ed(X(i, j), X(i + 1, j), 1, 7000 + j); if (cyStV(i, j) && cyCty2(i, j, c)) ed(X(i, j), X(i, j + 1), 1, 8000 + i); } yield; } }
  // uçları değdikleri yola bağla
  let c = 0; G.un = 0; for (const [n, id] of E) { const x = G.X[n], y = G.Y[n], q = nvNear(G, x, y, 190, id) || id < 4000 && !CY_TN.some(t => Math.hypot(t.x - x, t.y - y) < t.r + 600) && nvNear(G, x, y, 700, id); /* tek başına yan yol (poligon, pist) biraz uzaktan bağlanır */ if (q) { const p = nd(q[2], q[3], G.R[q[1][0]] && G.R[q[1][1]]), s = q[1]; ed(n, p, 1); ed(p, s[0], s[2]); ed(p, s[1], s[2]); } else G.un++; if (++c % 60 === 0) yield; }
  NV.G = G;
}
/* ızgara parçası bu şehrin mi (şehirler aynı sonsuz ızgarada) */
const cyCty2 = (i, j, c) => i >= c.i0 && i <= c.i1 + 1 && j >= c.j0 && j <= c.j1 + 1;
/* (x, y) noktasına en yakın yol parçası → [uzaklık, parça, X, Y] */
function nvNear(G, x, y, T, not) {
  for (const R of T ? [T] : [500, 1500, 4500, 14000, 40000]) { let b = null, bd = R; for (let i = Math.floor((x - R) / NV_Q); i <= Math.floor((x + R) / NV_Q); i++) for (let j = Math.floor((y - R) / NV_Q); j <= Math.floor((y + R) / NV_Q); j++) { const L = G.H.get((i + 500) * 4096 + j + 500); if (L) for (const s of L) { if (s[3] === not) continue; const ax = G.X[s[0]], ay = G.Y[s[0]], dx = G.X[s[1]] - ax, dy = G.Y[s[1]] - ay, l = dx * dx + dy * dy, u = l ? clamp(((x - ax) * dx + (y - ay) * dy) / l, 0, 1) : 0, X = ax + dx * u, Y = ay + dy * u, d = Math.hypot(X - x, Y - y); if (d < bd) { bd = d; b = [d, s, X, Y]; } } } if (b) return b; }
  return null;
}
/* varıştan bütün ağa en kısa yollar */
function* nvDijG(G, x, y) {
  const n = G.X.length, D = new Float64Array(n).fill(1e15), N = new Int32Array(n).fill(-2), Q = [], s = nvNear(G, x, y); if (!s) return;
  const up = (d, u) => { let i = Q.length; Q.push(null); while (i) { const p = (i - 1) >> 1; if (Q[p][0] <= d) break; Q[i] = Q[p]; i = p; } Q[i] = [d, u]; }, pop = () => { const r = Q[0], e = Q.pop(); if (Q.length) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= Q.length) break; if (c + 1 < Q.length && Q[c + 1][0] < Q[c][0]) c++; if (Q[c][0] >= e[0]) break; Q[i] = Q[c]; i = c; } Q[i] = e; } return r; };
  for (const u of [s[1][0], s[1][1]]) { const d = Math.hypot(G.X[u] - s[2], G.Y[u] - s[3]) * s[1][2]; if (d < D[u]) { D[u] = d; N[u] = -1; up(d, u); } }
  let c = 0; while (Q.length) { const [d, u] = pop(); if (d > D[u]) continue; const A = G.A[u]; for (let i = 0; i < A.length; i += 3) { const v = A[i], e = d + A[i + 1]; if (e < D[v]) { D[v] = e; N[v] = u; up(e, v); } } if (++c % 500 === 0) yield; }
  NV.D = D; NV.N = N; NV.s = s; NV.ok = true; NV.t = 9;
}
/* oyuncudan varışa nokta dizisi [x, y, bayrak: 1 kavşak halkası, 2 yol ayrımı] */
function nvPath() {
  const G = NV.G, me = RM.me, s = nvNear(G, me.x, me.y), e = NV.s, L = []; const add = (x, y, f) => { const o = L[L.length - 1]; if (o) { const d = Math.hypot(x - o[0], y - o[1]); if (d < 1) { o[2] |= f; return; } const n = Math.floor(d / 420); for (let i = 1; i <= n; i++) L.push([lerp(o[0], x, i / (n + 1)), lerp(o[1], y, i / (n + 1)), 0]); } L.push([x, y, f]); };
  add(me.x, me.y, 0); NV.off = s ? s[0] : 0; if (s && s[0] < Math.hypot(NV.x - me.x, NV.y - me.y) + 700) { add(s[2], s[3], 0); const q = s[1], z = e[1]; if (!(q[0] === z[0] && q[1] === z[1])) { const c = i => Math.hypot(s[2] - G.X[i], s[3] - G.Y[i]) * q[2] + NV.D[i]; let u = c(q[0]) <= c(q[1]) ? q[0] : q[1]; for (let k = 0; u >= 0 && k < 9000; k++) { add(G.X[u], G.Y[u], G.R[u] ? 1 : G.A[u].length > 6 ? 2 : 0); u = NV.N[u]; } } add(e[2], e[3], 0); } add(NV.x, NV.y, 0);
  const C = [0]; for (let i = 1; i < L.length; i++) C.push(C[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1])); NV.r = L; NV.C = C; NV.len = C[C.length - 1]; NV.tr = nvTurn();
}
/* rotada s birim ilerideki nokta */
function nvAt(s) { const C = NV.C, L = NV.r; s = clamp(s, 0, NV.len); let a = 0, b = C.length - 1; while (b - a > 1) { const m = (a + b) >> 1; C[m] <= s ? a = m : b = m; } const u = C[b] > C[a] ? (s - C[a]) / (C[b] - C[a]) : 0; return [lerp(L[a][0], L[b][0], u), lerp(L[a][1], L[b][1], u)]; }
const nvDir = (a, b) => { const p = nvAt(a), q = nvAt(b); return Math.atan2(q[1] - p[1], q[0] - p[0]); };
/* sıradaki dönüş { d uzaklık, a açı (+ sağ), o dönel kavşak }; dönüş yoksa a: 0 */
function nvTurn() {
  const L = NV.r, C = NV.C; for (let i = 1; i < L.length - 1; i++) { const c = C[i]; if (c > 14000) break; if (L[i][2] === 1) { let j = i; while (j + 1 < L.length && L[j + 1][2] === 1) j++; return { d: c, a: angDiff(nvDir(Math.max(0, c - 260), Math.max(1, c - 20)), nvDir(C[j] + 10, C[j] + 260)), o: 1 }; } if (L[i][2] !== 2 || c < 25) continue; const a = angDiff(nvDir(Math.max(0, c - 150), c - 12), nvDir(c + 12, c + 150)); if (Math.abs(a) > 0.55) return { d: c, a, o: 0 }; }
  return { d: NV.len, a: 0, o: 0, e: 1 };
}
/* ---------- işaret koy / sil ---------- */
function navSet(x, y, n, au) { Object.assign(NV, { on: true, x, y, n: n || '', au: au ? 1 : 0, ok: false, r: [], C: [], len: 0, dj: null, t: 9, tr: null, sd: au ? 1 : 0 }); if (!au) AU.play('ping'); }
function navOff(q) { if (!NV.on) return; NV.on = false; NV.dj = null; NV.ok = false; NV.r = []; NV.C = []; if (!q) AU.play('click'); }
const nvIs = m => NV.on && !NV.au && Math.hypot(NV.x - m[0], NV.y - m[1]) < 60, nvEarth = () => !!RM.me && rmZone(RM.me.x, RM.me.y) > 29 && !TWM.on && !HM.fly;
/* haritada (x, y) ekran noktasına dokunuldu: r içinde simge varsa orası, yoksa tam o nokta */
function nvTap(x, y, r) {
  const v = KP.v, B = v && v.k; if (!B || !KP.P || !nvEarth()) return lfPick(x, y, r); const o = NV.on && !NV.au && KP.P(NV.x, NV.y); if (o && Math.hypot(o[0] - x, o[1] - y) < (r || 24)) { LF.sel = [NV.x, NV.y, '📍', NV.n]; AU.play('click'); return true; }
  if (!lfPick(x, y, r)) { const s = kpView(B), X = v.x + (x - W / 2) / s, Y = v.y + (y - H / 2) / s, q = B === KPM.b.c ? wpI(X, Y) : [X, Y]; LF.sel = [q[0], q[1], '📍', twWhere(q[0], q[1])]; } const m = LF.sel; navSet(m[0], m[1], m[3]); return true;
}
/* haritanın ortasına tıkla (TAB haritası, kol): önce işaret, aynı yere ikinci kez taksi */
function nvClick() { const m = LF.sel; if (!KP.v) return false; if (m && lfCan()) { const p = KP.P && KP.P(m[0], m[1]); if (p && Math.hypot(p[0] - W / 2, p[1] - H / 2) < 60) { lfTaxi(m); return true; } } nvTap(W / 2, H / 2, 60); return true; }
/* süren kahraman işinin yeri belliyse rota kendiliğinden */
function nvJob() { const J = HR.j; return J && !IN.on && (J.k === 'hasta' || J.k === 'taksi' || J.k === 'kargo' || J.s > 0 && J.k !== 'deniz') ? J : null; }
/* her kare (03pv mlTick): hesap dilim dilim */
function nvTick(dt) {
  const me = RM.me; if (!me) return; const J = nvJob(); if (J && (!NV.on || NV.au && Math.hypot(NV.x - J.x, NV.y - J.y) > 80)) navSet(J.x, J.y, J.nm || '', 1); else if (NV.on && NV.au && !J) navOff(1);
  if (!NV.on || !nvEarth()) return; const t = performance.now(), run = g => { let d = false; do d = g.next().done; while (!d && performance.now() - t < 3); return d; };
  if (!NV.G) { if (!NV.gb) NV.gb = nvBuildG(); if (run(NV.gb)) NV.gb = null; return; } if (!NV.ok) { if (!NV.dj) NV.dj = nvDijG(NV.G, NV.x, NV.y); if (run(NV.dj)) NV.dj = null; return; }
  if ((NV.t += dt) > 0.4 || Math.hypot(me.x - NV.px, me.y - NV.py) > 60) { NV.t = 0; NV.px = me.x; NV.py = me.y; nvPath(); if (!NV.sd) { NV.sd = 1; showMsg(null, '📍 ' + (NV.n ? tl(NV.n) + ' · ' : '') + nvT(5), PAL.gold); } }
  if (!NV.au && Math.hypot(me.x - NV.x, me.y - NV.y) < (TWD.c ? 300 : 170)) { const n = NV.n; navOff(1); AU.play('orb'); showMsg('🏁 ' + tl(n), nvT(2), PAL.gold, 3); }
}
/* ---------- çizim ---------- */
/* işaret iğnesi */
function nvPin(p, k) { const c = NV_C[NV.au], z = k || 1; ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(z, z); ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-3, -6, -9, -9, -9, -16); ctx.arc(0, -16, 9, Math.PI, 0); ctx.bezierCurveTo(9, -9, 3, -6, 0, 0); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -16, 3.4, 0, TAU); ctx.fill(); ctx.restore(); }
/* rota çizgisi: P(x, y) → ekran; F: bu noktadan uzak parçalar atlanır */
function nvLine(P, w, F) {
  const L = NV.r; if (!NV.on || L.length < 2) return; const me = RM.me, Z = F ? L.map(q => Math.abs(q[0] - me.x) < F && Math.abs(q[1] - me.y) < F ? P(q[0], q[1]) : null) : L.map(q => P(q[0], q[1])), n = Z.length; ctx.save(); ctx.lineJoin = ctx.lineCap = 'round';
  const seg = (a, b) => { ctx.beginPath(); let on = false; for (let i = a; i <= b; i++) { const p = Z[i]; if (!p) { on = false; continue; } on ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); on = true; } ctx.stroke(); }, a = NV.off > 240 ? 1 : 0, last = Math.hypot(L[n - 1][0] - L[n - 2][0], L[n - 1][1] - L[n - 2][1]) > 240 ? n - 2 : n - 1;
  ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = w + 3; seg(a, last); ctx.strokeStyle = NV_C[NV.au]; ctx.lineWidth = w; seg(a, last); ctx.setLineDash([w * 1.2, w * 1.6]); ctx.lineWidth = w * 0.7; if (a) seg(0, 1); if (last < n - 1) seg(last, n - 1); ctx.restore();
}
/* küçük harita (07wd kpRadar'dan, kırpılmış alanın içinde): çizgi, sonra kenara yapışan iğne */
function nvRadar(P, x, y, w, h, cx, cy) { if (!NV.on) return; const p = P(NV.x, NV.y), e = 13; if (!(p[0] > x + e && p[0] < x + w - e && p[1] > y + e + 12 && p[1] < y + h - 4)) { const dx = p[0] - cx, dy = p[1] - cy, k = Math.min(dx > 0 ? (x + w - e - cx) / dx : dx < 0 ? (x + e - cx) / dx : 9e9, dy > 0 ? (y + h - 5 - cy) / dy : dy < 0 ? (y + e + 12 - cy) / dy : 9e9); p[0] = cx + dx * k; p[1] = cy + dy * k; } nvPin(p, 0.8); }
/* dönüş oku: a açısı (0 düz, + sağ), o dönel kavşak */
function nvArrow(x, y, z, a, o, c) { ctx.save(); ctx.translate(x, y); ctx.strokeStyle = ctx.fillStyle = c; ctx.lineWidth = z * 0.2; ctx.lineCap = 'butt'; ctx.lineJoin = 'round'; const X = Math.sin(a), Y = -Math.cos(a), r = o ? z * 0.24 : 0, T = z * 0.5; ctx.beginPath(); ctx.moveTo(0, z * 0.62); ctx.lineTo(0, r); if (!o) ctx.lineTo(X * T, Y * T); ctx.stroke(); if (o) { ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(X * r, Y * r); ctx.lineTo(X * T, Y * T); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(X * z * 0.86, Y * z * 0.86); ctx.lineTo(X * T * 0.8 - Y * z * 0.3, Y * T * 0.8 + X * z * 0.3); ctx.lineTo(X * T * 0.8 + Y * z * 0.3, Y * T * 0.8 - X * z * 0.3); ctx.closePath(); ctx.fill(); ctx.restore(); }
/* ekrandaki yol tarifi: küçük haritanın yanında */
function nvHud(r) {
  const T = NV.tr; if (!NV.on || !T || !NV.r.length || IN.on || !nvEarth()) return; const c = NV_C[NV.au], n = NV.n ? tl(NV.n) : '', x = r.x + r.w + 14, y = IS_TOUCH ? r.y : r.y + r.h - 58, a = nvKm(T.d), b = (n ? n + ' · ' : '') + nvKm(NV.len); ctx.font = 'bold 13px ' + FONT; const w = clamp(ctx.measureText(b).width, 60, 190) + 74; panel(x, y, w, 58, 0.88); ctx.fillStyle = c; ctx.fillRect(x, y, 3, 58); T.e ? nvPin([x + 30, y + 42], 1.3) : nvArrow(x + 30, y + 27, 22, T.a, T.o, c);
  txt(a, x + 56, y + 21, 20, PAL.white, 'left'); ctx.font = 'bold 13px ' + FONT; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = c; ctx.fillText(b, x + 56, y + 43, 190);
}
/* büyük haritada seçilen yerin kutusu: yol tarifi / rotayı sil + taksi */
function nvPanel() {
  const m = LF.sel, p = KP.P(m[0], m[1]), on = nvIs(m), t = lfCan(), bw = 148, bh = 42, w = bw * 2 + 24, h = 82, x = clamp(p[0] - w / 2, 12, Math.max(12, W - w - 76)), y = p[1] + 30 + h > H - 8 ? p[1] - 44 - h : p[1] + 26, bt = (X, s, c) => { ctx.fillStyle = 'rgba(255,255,255,0.09)'; ctx.fillRect(X, y + 32, bw, bh); ctx.fillStyle = c; ctx.fillRect(X, y + 32, bw, 3); ctx.font = 'bold 14px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, X + bw / 2, y + 54, bw - 10); };
  if (!on) { ctx.strokeStyle = PAL.gold; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p[0], p[1], 19 + 2 * Math.sin(RMV.t * 6), 0, TAU); ctx.stroke(); } panel(x, y, w, h, 0.95); ctx.font = 'bold 13px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = PAL.white; ctx.fillText((m[3] ? tl(m[3]) + ' · ' : '') + nvKm(on && NV.len || Math.hypot(m[0] - RM.me.x, m[1] - RM.me.y)), x + w / 2, y + 17, w - 16);
  LF.nx = [x + 8, y + 32, bw, bh]; bt(x + 8, on ? '✕ ' + nvT(1) : '📍 ' + nvT(0), on ? '#ff7a86' : NV_C[0]); if (t) { LF.bx = [x + 16 + bw, y + 32, bw, bh]; bt(x + 16 + bw, '🚕 ' + nvT(3), PAL.gold); } else LF.bx = null;
}
/* dokunuş kutunun düğmesinde mi (07wd kpTap) */
function nvPanelTap(x, y) { const m = LF.sel, hit = T => T && x > T[0] && x < T[0] + T[2] && y > T[1] && y < T[1] + T[3]; if (!m) return false; if (hit(LF.bx)) { lfTaxi(m); return true; } if (hit(LF.nx)) { if (nvIs(m)) { navOff(); LF.sel = null; } else navSet(m[0], m[1], m[3]); return true; } return false; }
/* 3B: varışta ışık sütunu, yolda akan oklar (07wd kpDraw3D'den) */
function nvDraw() {
  if (!NV.on || !nvEarth() || IN.on || mtOn()) return; const me = RM.me, c = NV_V[NV.au], d = Math.hypot(NV.x - me.x, NV.y - me.y), fl = Math.max(rmFloor(NV.x, NV.y), CY.sea), k = clamp((d - 150) / 700, 0.12, 1); QR('cyl', NV.x, fl + 1500, NV.y, RM_I3, 40 + d * 0.006, 3000, 40 + d * 0.006, [c[0], c[1], c[2], 0.34 * k], { lit: 0, add: true }); const u = (RMV.t * 0.9) % 1; QR('ring', NV.x, fl + 3, NV.y, RM_I3, 120 + u * 120, 1, 120 + u * 120, [c[0], c[1], c[2], 0.8 * (1 - u)], { lit: 0 });
  if (NV.r.length < 2 || NV.off > 420) return; if (!GLX.meshes.nvO) { const g = GB(), w = [1, 1, 1]; for (const s of [-1, 1]) { const Q = [[-13, 0, s * 30], [10, 0, 0], [26, 0, 0], [3, 0, s * 30]]; gquad(g, ...Q, [0, 1, 0], w); gquad(g, ...Q.reverse(), [0, 1, 0], w); } mkMesh('nvO', g); }
  const s0 = NV.off + (TWD.c ? 190 : 90), gap = TWD.c ? 150 : 95, f = (RMV.t * (TWD.c ? 150 : 80)) % gap; for (let i = 0; i < 8; i++) { const s = s0 + i * gap + f; if (s > NV.len - 60) break; const p = nvAt(s), q = nvAt(s + 26), a = Math.atan2(q[1] - p[1], q[0] - p[0]), h = rmFloor(p[0], p[1]), h2 = rmFloor(q[0], q[1]), al = 0.86 * Math.min(1, (i * gap + f) / gap) * (1 - (i * gap + f) / (8 * gap)); if (al < 0.03) continue; wpA(p[0], p[1], a); QR('nvO', p[0], h + 5, p[1], rotMat(a, Math.atan2(h2 - h, 26), 0, new Array(9)), TWD.c ? 1.9 : 1.2, 1, TWD.c ? 1.6 : 1.1, [c[0], c[1], c[2], al], { lit: 0 }); wpA(); }
}
