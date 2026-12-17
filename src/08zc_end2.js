/* =====================================================================
   08zc · HİKÂYE 2'NİN SONU: SON DÜDÜK (sinematik; akış ve HUD 08zb fnFrame / fnHud, r.s2 iken)
   · 0 sayaç durur: KAT SIFIR'da bombalar söner, Hakem ayağa kalkar · 1 MERKEZ'de iki takım silahları bırakıp ortada buluşur · 2 ADA'da gece: ateşin
     başında herkes (Hakem de), havai fişekler · 3 "SON" — kamera göğe yükselir, akorlar uzar (02w), sonuç paneli.
   · Gerçek haritalar render3D ile çizilir: FN.cam [x, h, y, yaw, pitch], FN.draw(t) karakterleri ekler, FN.nt gece.
   ===================================================================== */
const FN2_SAY = [
  [['Son düdük çaldı. Kırk bin raunt sonra ilk kez kimse baştan başlamadı.', 'The last whistle blew. After forty thousand rounds, for the first time nobody started over.'], ['Bombalar birer birer sustu.', 'One by one the bombs fell silent.']],
  [['Yukarıda iki takım silahlarını yere bıraktı ve ortada buluştu.', 'Up above, the two teams laid down their guns and met in the middle.'], ['Skor tablosunda ilk kez şu yazıyordu: İKİNİZ DE KAZANDINIZ.', 'For the first time the scoreboard said: YOU BOTH WON.']],
  [['Hakem de geldi. Bu kez maç bitince kimse gitmedi.', 'The Referee came along too. This time nobody left when the match was over.'], ['Ve sen, {0}, ilk kez bir raundun bitmesini istemedin.', 'And you, {0}, for once did not want the round to end.']]
];
const FN2_MIN = [8.5, 10, 10.5];
function dwFinScene(i) {
  FN.cam = null; FN.draw = null; FN.nt = 0; const R = FN.r, who = (R.who || []).slice(0, 9), L = FN.ppl = [], mk = (x, y, a, e, o) => { const p = rmMk('f2' + L.length, '', o && o.cos || cosRandomBot()); if (o && o.agent) p.agent = o.agent; p.x = p.x0 = x; p.y = p.y0 = y; p.ang = a; p.e = e; p.mate = o && o.mate || ''; L.push(p); return p; }, me = { cos: SHOP.cos(), agent: ST.agent };
  if (FN2_SAY[i]) subSay(FN2_SAY[i], '', [FN.nm]); if (i < 3) FN.hk = null;
  if (i === 0) {
    dwLoadMap(); THEME.amb = 0.8; THEME.dif = 0.34; DWM.stp = performance.now() + 1500; const C = DW_C; FN.hk = { x: C.x + 400, y: C.y, h: 0, a: Math.PI, st: 'down', t: 0, n: 0 }; mk(C.x + 320, C.y + 6, 0, -1, me); who.forEach((q, k) => mk(C.x + 296 - (k >> 1) * 30, C.y + (k % 2 ? 1 : -1) * (44 + (k >> 1) * 34), 0, -1, { cos: q.cos, agent: q.agent, mate: q.name }));
    FN.draw = t => { const u = FN.t, K = FN.hk; hkDraw(K, t, 5); drawC4(C.x, 24, C.y, 0.5, 0, 4.6, 'planted', 0, 1); for (const p of L) { drawCharacter(p, 'ally', 1, false, t); Q('disc', p.x, 1.3, p.y, 0, 0, 38, 1, 38, [0, 0, 0, 0.3], { lit: 0 }); } const k = clamp((u - 4) / 4.5, 0, 1); if (k > 0) for (let j = 0; j < 3; j++) Q('cone', C.x + 360, 300, C.y, 0, 0, 260 + j * 160, 620, 260 + j * 160, [1, 0.93, 0.74, 0.07 * k], { add: true, lit: 0 }); };
  } else if (i === 1) {
    loadMap(0); const b = fn2Spot(); FN.c = b; const n = 5, side = [[me].concat(who.map(q => ({ cos: q.cos, agent: q.agent, mate: q.name }))), []]; for (const s of [-1, 1]) for (let k = 0; k < n; k++) { const o = side[s < 0 ? 0 : 1][k] || null, w = (k - 2) * 42, p = mk(b.x + s * b.r * 0.95, b.y + w, s < 0 ? 0 : Math.PI, k % 2 ? 2 : 1, o); p.s = s; p.w = w; }
    FN.draw = t => { const u = FN.t, g = easeIO(clamp((u - 1.4) / 4.4, 0, 1)); for (const p of L) { p.x = lerp(b.x + p.s * b.r * 0.95, b.x + p.s * 25, g); p.y = b.y + p.w; p.spd = g > 0 && g < 1 ? 170 : 0; p._emo = g >= 1 ? { e: p.e, t: EMOTE_TIME - ((t + p.w * 0.01) % 2.4) } : null; drawCharacter(p, p.s < 0 ? 'ally' : 'enemy', 1, false, t); Q('disc', p.x, 1.3, p.y, 0, 0, 38, 1, 38, [0, 0, 0, 0.28], { lit: 0 }); if (u > 1.2) QR(GLX.meshes.gun_vandal ? 'gun_vandal' : 'box', 0, -900, 0, RM_I3, 0.01, 0.01, 0.01, COL.white); if (u > 1) drawGun(p.s < 0 ? 'vandal' : 'phantom', b.x + p.s * b.r * 0.82, 3.2, b.y + p.w + 10, 0.6 + p.w, 0, 1, { roll: Math.PI / 2 }, null, t); } };
  } else if (i === 2) {
    const m = MAPS.findIndex(q => q.id === 'ada'); loadMap(m < 0 ? 0 : m); FN.nt = 1; const b = fn2Spot(); FN.c = b; FN.hk = { x: b.x + 104, y: b.y - 30, h: 0, a: Math.atan2(30, -104), st: 'down', t: 0, n: 0 }; const N = Math.max(9, who.length + 5), o = [me].concat(who.map(q => ({ cos: q.cos, agent: q.agent, mate: q.name }))); for (let k = 0; k < N; k++) { const a = 0.25 + k / (N + 0.6) * TAU; if (Math.abs(angDiff(a, -0.28)) < 0.3) continue; mk(b.x + Math.cos(a) * 112, b.y + Math.sin(a) * 112, a + Math.PI, [1, 2, 4, 5, 2][k % 5], o[L.length]); }
    FN.draw = t => fn2Party(t, b, L);
  } else if (i === 3) { if (!FN.hk || !FN.c || DWM || FN.nt0 !== 2) { const s = FN.t; subClear(); dwFinScene(2); subClear(); FN.t = s; } else { FN.nt = 1; FN.ppl = FN.p2; FN.draw = t => fn2Party(t, FN.c, FN.ppl); } }
  if (i === 2) { FN.nt0 = 2; FN.p2 = L; } else if (i < 2) FN.nt0 = i; if (i === 3) FN.late = 1; else FN.late = 0;
}
/* haritanın en açık yeri */
function fn2Spot() { let b = null, bs = -1; mapSpots().forEach((q, i) => { if (i % 3) return; const c = bsClear(q.x, q.y, 520), s = c - dist(q.x, q.y, WW / 2, WH / 2) * 0.03; if (s > bs) { bs = s; b = { x: q.x, y: q.y, r: clamp(c, 170, 420) }; } }); return b || { x: WW / 2, y: WH / 2, r: 200 }; }
/* ateş, dans, havai fişek */
function fn2Party(t, b, L) {
  const add = { add: true, lit: 0 }; GLX.ad = [0.5, 0.34, 0]; GLX.lc = [1, 0.86, 0.72]; GLX.hl[3] = 0; for (let k = 0; k < 5; k++) { const a = k * 1.257; Q('cylLo', b.x + Math.cos(a) * 11, 10, b.y + Math.sin(a) * 11, -a, 0.9, 7, 36, 7, [0.34, 0.2, 0.1, 1]); }
  for (let k = 0; k < 9; k++) { const q = (t * (0.9 + _rnd(k) * 0.5) + k / 9) % 1, a = k * 2.4; Q('cone', b.x + Math.cos(a) * 7 * (1 - q), 14 + q * 52, b.y + Math.sin(a) * 7 * (1 - q), t * 3 + k, 0, 20 * (1 - q), 34 * (1 - q * 0.4), 20 * (1 - q), [1, 0.75 - q * 0.5, 0.2 - q * 0.15, 0.75 * (1 - q)], add); } for (let k = 0; k < 14; k++) { const q = (t * 0.35 + k / 14) % 1; Q('octa', b.x + Math.sin(k * 4 + t) * 20, 30 + q * 220, b.y + Math.cos(k * 3 + t) * 20, 0, 0, 2.4, 2.4, 2.4, [1, 0.6, 0.2, 1 - q], add); } { const f = 0.9 + 0.1 * Math.sin(t * 11); Q('disc', b.x, 1.6, b.y, 0, 0, 520 * f, 1, 520 * f, [1, 0.55, 0.2, 0.17], add); Q('disc', b.x, 1.8, b.y, 0, 0, 240 * f, 1, 240 * f, [1, 0.7, 0.3, 0.22], add); }
  for (const p of L) { p._emo = { e: p.e, t: EMOTE_TIME - ((t + p.x0 * 0.013) % 2.6) }; drawCharacter(p, 'ally', 1, false, t); Q('disc', p.x, 1.3, p.y, 0, 0, 38, 1, 38, [0, 0, 0, 0.3], { lit: 0 }); } const K = FN.hk; if (K) { K.h = Math.abs(Math.sin(t * 3)) * 9; hkDraw(K, t, 5); }
  const T = t * 0.62; for (let k = 0; k < 7; k++) { const u = T + k / 7 * 1.9, c = Math.floor(u / 1.9), q = (u % 1.9) / 1.9, r = _rnd(c * 3.1 + k * 7), a = r * TAU, d = 760 + _rnd(c + k * 5) * 700, x = b.x + Math.cos(a) * d, y = b.y + Math.sin(a) * d, h = 620 + _rnd(c * 5 + k) * 520, col = [[1, 0.4, 0.4], [0.4, 0.8, 1], [1, 0.85, 0.35], [0.6, 1, 0.5], [0.9, 0.5, 1]][(c + k) % 5]; if (q < 0.28) { Q('sphere', x, h * q / 0.28, y, 0, 0, 8, 22, 8, [1, 0.9, 0.6, 0.9], add); continue; } const e = (q - 0.28) / 0.72, R = 230 * (1 - Math.pow(1 - e, 3)); for (let j = 0; j < 26; j++) { const z = 1 - 2 * (j + 0.5) / 26, s = Math.sqrt(1 - z * z), g = j * 2.4; Q('octa', x + Math.cos(g) * s * R, h + z * R - e * e * 120, y + Math.sin(g) * s * R, 0, 0, 22 - 10 * e, 22 - 10 * e, 22 - 10 * e, [col[0], col[1], col[2], Math.max(0.01, 1 - e)], add); } }
}
/* 08zb fnFrame: kamera + gerçek harita */
function fn2Frame(t, dt, asp) {
  UIS.menuT += dt; const b = FN.c || { x: 0, y: 0, r: 200 }, look = (x, h, y, lx, lh, ly) => { FN.cam = [x, h, y, Math.atan2(ly - y, lx - x), Math.atan2(lh - h, Math.hypot(lx - x, ly - y))]; }; FX.length = 0; void asp;
  if (FN.camf) FN.camf(t, look); else if (FN.i === 0) { const C = DW_C, k = easeIO(clamp(t / 8, 0, 1)); look(C.x + 60 - k * 260, 70 + k * 190, C.y + 200 - k * 130, C.x + 420 + k * 400, 46 + k * 150, C.y); if (FN.hk) FN.hk.h = -6 + 6 * k; }
  else if (FN.i === 1) { const k = easeIO(clamp(t / 9, 0, 1)), a = 1.1 + t * 0.07, d = lerp(Math.min(b.r, 330), 190, k); look(b.x + Math.cos(a) * d, lerp(150, 92, k), b.y + Math.sin(a) * d, b.x, 46, b.y); }
  else { const u = FN.i === 3 ? FN.t : 0, a = 2.2 + (FN.i === 3 ? FN.t + 10 : t) * 0.06, d = Math.min(b.r, 290) + u * 9; look(b.x + Math.cos(a) * d, 120 + Math.min(u, 14) * 34, b.y + Math.sin(a) * d, b.x - Math.cos(a) * Math.min(u, 12) * 60, 60 + Math.min(u, 12) * 66, b.y - Math.sin(a) * Math.min(u, 12) * 60); }
  render3D(dt, null, null);
}
function fn2Stop() { FN.cam = null; FN.camf = null; FN.draw = null; FN.nt = 0; FN.c = null; FN.hk = null; FN.p2 = null; FN.nt0 = -1; if (_dwTh) { _dwTh.amb = 0.34; _dwTh.dif = 0.16; } if (DWM && !G.running) loadMap(0); }
