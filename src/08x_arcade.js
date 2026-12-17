/* =====================================================================
   08x · ARCADE (3B lobi odasındaki dört makine): YILAN, BLOK KIRICI, METEOR, PONG — #arcOv penceresinde 360 × 270 tuval.
   · Oyun: { n ad, c renk, d açıklama, art(c) makine ekranındaki resim (128 × 128), init(), tick(dt, i), draw(c) } · i: girdi
     { x, y −1..1 yön, a basış, px / py parmak ya da fare (tuval içinde, yoksa −1) }. A.s puan, A.over bitti.
   · Rekor spk_arc (bu cihaz) + oda rekoru (RM.best, host'ta). Taş / XP vermez.
   · PONG: odada başka biri de PONG açarsa ikisi karşılaşır (RM 'g' mesajları host üzerinden); ilk açan topu hesaplar (A.hst).
   ===================================================================== */
const ARC = { on: false, g: 0, A: null, acc: 0, rec: [0, 0, 0, 0], px: -1, py: -1, sw: null, dir: null, press: false, peer: '', hst: false, seen: 0, netT: 0, wait: 0 };
const AW = 360, AH = 270;
try { const v = JSON.parse(localStorage.getItem('spk_arc') || '[]'); for (let i = 0; i < 4; i++) ARC.rec[i] = Math.max(0, v[i] | 0); } catch (e) { }
function arcBest(i) { return ARC.rec[i] | 0; }
const arcT = (c, s, x, y, z, col, al) => { c.font = 'bold ' + z + 'px ' + FONT; c.textAlign = al || 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y); };
const arcS = (f0, f1, d, v) => { try { if (AU.ctx && AU.enabled) AU.tone(AU.out(v || 0.5, 0, 'u'), AU.ctx.currentTime, d || 0.07, 'square', f0, f1, 0.12); } catch (e) { } };
const ARC_G = [
  { n: 'YILAN', c: '#3ef17a', d: 'Yön tuşları · yemi ye, kendine ve duvara çarpma',
    art(c) { c.fillStyle = '#3ef17a'; for (const [x, y] of [[20, 74], [32, 74], [44, 74], [44, 62], [44, 50], [56, 50], [68, 50], [80, 50]]) c.fillRect(x, y, 11, 11); c.fillStyle = '#ff4655'; c.fillRect(98, 50, 11, 11); },
    init() { const A = { s: 0, b: [[6, 7], [5, 7], [4, 7]], d: [1, 0], q: [], t: 0, f: null }; this.food(A); return A; },
    food(A) { const fr = []; for (let x = 0; x < 24; x++) for (let y = 0; y < 17; y++) if (!A.b.some(p => p[0] === x && p[1] === y)) fr.push([x, y]); A.f = fr.length ? pick(fr) : null; },
    tick(dt, i, A) {
      const w = i.dx || i.dy ? [i.dx, i.dy] : null; if (w) { const l = A.q.length ? A.q[A.q.length - 1] : A.d; if ((w[0] !== -l[0] || w[1] !== -l[1]) && (w[0] !== l[0] || w[1] !== l[1]) && A.q.length < 3) A.q.push(w); }
      A.t += dt; const st = Math.max(0.06, 0.13 - A.s * 0.0006); if (A.t < st) return; A.t -= st;
      if (A.q.length) A.d = A.q.shift(); const h = [A.b[0][0] + A.d[0], A.b[0][1] + A.d[1]];
      if (h[0] < 0 || h[1] < 0 || h[0] > 23 || h[1] > 16 || A.b.slice(0, -1).some(p => p[0] === h[0] && p[1] === h[1])) { A.over = 1; return; }
      A.b.unshift(h); if (A.f && h[0] === A.f[0] && h[1] === A.f[1]) { A.s += 10; arcS(500, 900); this.food(A); if (!A.f) A.over = 1; } else A.b.pop();
    },
    draw(c, A) { c.fillStyle = 'rgba(62,241,122,0.05)'; for (let x = 0; x < 24; x++) for (let y = 0; y < 17; y++) if ((x + y) & 1) c.fillRect(x * 15, 15 + y * 15, 15, 15); if (A.f) { c.fillStyle = '#ff4655'; c.beginPath(); c.arc(A.f[0] * 15 + 7.5, 22.5 + A.f[1] * 15, 6, 0, TAU); c.fill(); } A.b.forEach((p, i) => { c.fillStyle = i ? 'rgb(' + [40 + i, 200 - Math.min(90, i * 3), 110].join() + ')' : '#b8ffcf'; c.fillRect(p[0] * 15 + 1, 16 + p[1] * 15, 13, 13); }); } },
  { n: 'BLOK KIRICI', c: '#3ec1ff', d: 'Sol / sağ ya da fare / parmak · topu düşürme, blokları kır',
    art(c) { ['#ff4655', '#f5c451', '#3ef17a'].forEach((q, r) => { c.fillStyle = q; for (let i = 0; i < 5; i++) c.fillRect(8 + i * 23, 30 + r * 11, 20, 8); }); c.fillStyle = '#fff'; c.beginPath(); c.arc(70, 74, 4, 0, TAU); c.fill(); c.fillStyle = '#3ec1ff'; c.fillRect(46, 88, 36, 5); },
    init() { const A = { s: 0, lv: 0, lf: 3, px: 180, w: 62 }; this.level(A); return A; },
    level(A) { A.lv++; A.k = []; for (let r = 0; r < Math.min(7, 3 + A.lv); r++) for (let i = 0; i < 9; i++) if (A.lv < 2 || (i * 7 + r * 5 + A.lv) % 6) A.k.push([9 + i * 38, 34 + r * 14, r]); this.ball(A); },
    ball(A) { A.x = A.px; A.y = 236; const v = 185 + A.lv * 18, a = -Math.PI / 2 + rand(-0.5, 0.5); A.vx = Math.cos(a) * v; A.vy = Math.sin(a) * v; A.hold = 0.7; },
    tick(dt, i, A) {
      if (i.px >= 0) A.px += clamp(i.px - A.px, -900 * dt, 900 * dt); A.px = clamp(A.px + i.x * 330 * dt, A.w / 2, AW - A.w / 2);
      if (A.hold > 0) { A.hold -= dt; A.x = A.px; return; }
      A.x += A.vx * dt; A.y += A.vy * dt; if (A.x < 5) { A.x = 5; A.vx = Math.abs(A.vx); } if (A.x > AW - 5) { A.x = AW - 5; A.vx = -Math.abs(A.vx); } if (A.y < 25) { A.y = 25; A.vy = Math.abs(A.vy); }
      if (A.vy > 0 && A.y > 243 && A.y < 254 && Math.abs(A.x - A.px) < A.w / 2 + 5) { const v = Math.hypot(A.vx, A.vy) * 1.015, a = -Math.PI / 2 + clamp((A.x - A.px) / (A.w / 2), -1, 1) * 1.05; A.vx = Math.cos(a) * v; A.vy = Math.sin(a) * v; A.y = 243; arcS(300, 360); }
      const j = A.k.findIndex(b => A.x > b[0] - 5 && A.x < b[0] + 39 && A.y > b[1] - 5 && A.y < b[1] + 16);
      if (j >= 0) { const b = A.k[j], ox = Math.min(Math.abs(A.x - b[0]), Math.abs(b[0] + 34 - A.x)), oy = Math.min(Math.abs(A.y - b[1]), Math.abs(b[1] + 11 - A.y)); if (ox < oy && (A.x < b[0] || A.x > b[0] + 34)) A.vx *= -1; else A.vy *= -1; A.k.splice(j, 1); A.s += 10; arcS(620, 760); if (!A.k.length) { A.s += 50; this.level(A); } }
      if (A.y > AH + 8) { arcS(240, 80, 0.2); if (--A.lf <= 0) A.over = 1; else this.ball(A); }
    },
    draw(c, A) { const C = ['#ff4655', '#ff8a3e', '#f5c451', '#3ef17a', '#1ee3cf', '#3ec1ff', '#a86bff']; for (const b of A.k) { c.fillStyle = C[b[2] % 7]; c.fillRect(b[0], b[1], 34, 11); } c.fillStyle = '#eaf6ff'; c.fillRect(A.px - A.w / 2, 247, A.w, 7); c.beginPath(); c.arc(A.x, A.y, 5, 0, TAU); c.fill(); for (let i = 0; i < A.lf; i++) { c.fillStyle = '#ff4655'; c.fillRect(8 + i * 12, AH - 9, 8, 4); } } },
  { n: 'METEOR', c: '#ffb13e', d: 'Yön tuşları ya da fare / parmak · gemi kendi ateş eder, göktaşlarından kaç',
    art(c) { c.fillStyle = '#8f7f70'; for (const [x, y, r] of [[34, 42, 12], [86, 38, 9], [100, 66, 7]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } c.fillStyle = '#f5c451'; c.fillRect(62, 50, 3, 12); c.fillStyle = '#ffb13e'; c.beginPath(); c.moveTo(64, 70); c.lineTo(76, 92); c.lineTo(52, 92); c.fill(); },
    init() { return { s: 0, x: 180, y: 235, lf: 3, r: [], b: [], p: [], t: 0, ft: 0, inv: 1.5, n: 0 }; },
    tick(dt, i, A) {
      A.t += dt; if (A.inv > 0) A.inv -= dt;
      if (i.px >= 0) { A.x += clamp(i.px - A.x, -520 * dt, 520 * dt); A.y += clamp(i.py - 18 - A.y, -520 * dt, 520 * dt); } A.x = clamp(A.x + i.x * 230 * dt, 12, AW - 12); A.y = clamp(A.y + i.y * 200 * dt, 60, AH - 14);
      if ((A.ft -= dt) <= 0) { A.ft = 0.17; A.b.push([A.x, A.y - 12]); }
      if ((A.n -= dt) <= 0) { A.n = Math.max(0.22, 0.85 - A.t * 0.008); const r = rand(9, 22), v = rand(45, 85) + A.t * 0.9; A.r.push({ x: rand(15, AW - 15), y: -24, vx: rand(-28, 28), vy: v, r, a: rand(0, TAU), h: r > 16 ? 3 : r > 12 ? 2 : 1 }); }
      for (const b of A.b) b[1] -= 420 * dt; A.b = A.b.filter(b => b[1] > 15);
      for (const m of A.r) { m.x += m.vx * dt; m.y += m.vy * dt; m.a += dt; if (m.x < m.r || m.x > AW - m.r) m.vx *= -1;
        for (const b of A.b) if (Math.hypot(b[0] - m.x, b[1] - m.y) < m.r + 3) { b[1] = -99; if (--m.h <= 0 && !m.d) { m.d = 1; A.s += m.r > 16 ? 30 : m.r > 12 ? 20 : 10; arcS(260, 90, 0.12); for (let k = 0; k < 7; k++) A.p.push([m.x, m.y, rand(-70, 70), rand(-70, 70), 0.5]); if (m.r > 16) for (const s of [-1, 1]) A.r.push({ x: m.x + s * 8, y: m.y, vx: s * rand(30, 70), vy: m.vy * 0.9, r: 10, a: 0, h: 1 }); } }
        if (!m.d && A.inv <= 0 && Math.hypot(A.x - m.x, A.y - m.y) < m.r + 8) { m.d = 1; A.inv = 1.6; arcS(200, 50, 0.3, 0.8); if (--A.lf <= 0) A.over = 1; } }
      A.r = A.r.filter(m => !m.d && m.y < AH + 30); for (const p of A.p) { p[0] += p[2] * dt; p[1] += p[3] * dt; p[4] -= dt; } A.p = A.p.filter(p => p[4] > 0);
    },
    draw(c, A) { c.fillStyle = 'rgba(255,255,255,0.5)'; for (let i = 0; i < 34; i++) c.fillRect(_rnd(i) * AW, (_rnd(i + 50) * AH + A.t * (20 + (i % 3) * 25)) % AH, 1.5, 1.5);
      for (const m of A.r) { c.save(); c.translate(m.x, m.y); c.rotate(m.a); c.fillStyle = '#8f7f70'; c.strokeStyle = '#c9b8a4'; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, k = m.r * (0.8 + 0.28 * _rnd(i * 3 + Math.round(m.r * 9))); c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * k, Math.sin(a) * k); } c.closePath(); c.fill(); c.stroke(); c.restore(); }
      c.fillStyle = '#f5c451'; for (const b of A.b) c.fillRect(b[0] - 1.5, b[1], 3, 9); for (const p of A.p) { c.fillStyle = 'rgba(255,177,62,' + p[4] * 2 + ')'; c.fillRect(p[0], p[1], 3, 3); }
      if (A.inv <= 0 || (A.t * 12 | 0) & 1) { c.fillStyle = '#ffb13e'; c.beginPath(); c.moveTo(A.x, A.y - 12); c.lineTo(A.x + 11, A.y + 10); c.lineTo(A.x, A.y + 5); c.lineTo(A.x - 11, A.y + 10); c.fill(); c.fillStyle = '#3ec1ff'; c.fillRect(A.x - 2, A.y + 7, 4, 5 + Math.random() * 5); }
      for (let i = 0; i < A.lf; i++) { c.fillStyle = '#ffb13e'; c.fillRect(8 + i * 12, AH - 9, 8, 4); } } },
  { n: 'PONG', c: '#ff5ac8', d: 'Yukarı / aşağı ya da fare / parmak · 5 sayıya ulaşan kazanır · odada biri daha açarsa karşılaşırsınız',
    art(c) { c.fillStyle = '#ff5ac8'; c.fillRect(14, 44, 5, 26); c.fillStyle = '#3ec1ff'; c.fillRect(109, 56, 5, 26); c.fillStyle = '#fff'; c.fillRect(72, 58, 7, 7); c.fillStyle = 'rgba(255,255,255,0.35)'; for (let y = 28; y < 94; y += 10) c.fillRect(63, y, 2, 5); },
    init() { const A = { s: 0, lv: 1, sc: [0, 0], y: [142, 142], bx: 180, by: 142, vx: 0, vy: 0, hold: 1 }; this.serve(A, Math.random() < 0.5 ? 1 : -1); return A; },
    serve(A, d) { A.bx = 180; A.by = 142; const a = rand(-0.5, 0.5), v = 190 + A.lv * 16; A.vx = Math.cos(a) * v * d; A.vy = Math.sin(a) * v; A.hold = 0.9; },
    mv(A, k, i, dt) { if (i.py >= 0) A.y[k] += clamp(i.py - A.y[k], -460 * dt, 460 * dt); A.y[k] = clamp(A.y[k] + i.y * 270 * dt, 46, AH - 30); },
    tick(dt, i, A) {
      const duel = !!ARC.peer;
      if (duel && !ARC.hst) { this.mv(A, 1, i, dt); return; } // konuk: top host'tan gelir (arcNet)
      this.mv(A, 0, i, dt);
      if (!duel) { const sp = 92 + A.lv * 26, t = A.vx > 0 ? A.by + Math.sin(performance.now() / 400) * 10 : 142; A.y[1] = clamp(A.y[1] + clamp(t - A.y[1], -sp * dt, sp * dt), 46, AH - 30); }
      if (A.hold > 0) { A.hold -= dt; return; }
      A.bx += A.vx * dt; A.by += A.vy * dt; if (A.by < 25) { A.by = 25; A.vy = Math.abs(A.vy); } if (A.by > AH - 6) { A.by = AH - 6; A.vy = -Math.abs(A.vy); }
      const hit = (k, x, d) => { if (Math.sign(A.vx) === d && Math.abs(A.bx - x) < 8 && Math.abs(A.by - A.y[k]) < 27) { const v = Math.min(520, Math.hypot(A.vx, A.vy) * 1.05), a = clamp((A.by - A.y[k]) / 24, -1, 1) * 0.95; A.vx = -d * Math.cos(a) * v; A.vy = Math.sin(a) * v; A.bx = x - d * 8; arcS(k ? 340 : 420, 460); if (!k && !duel) A.s += 2; } };
      hit(0, 18, -1); hit(1, AW - 18, 1);
      if (A.bx < -8 || A.bx > AW + 8) { const w = A.bx < 0 ? 1 : 0; A.sc[w]++; arcS(w ? 220 : 600, w ? 120 : 900, 0.2); if (!w && !duel) A.s += 10;
        if (A.sc[w] >= 5) { if (duel) { A.over = 1; A.win = w; } else if (w) A.over = 1; else { A.s += 50; A.lv++; A.sc = [0, 0]; } } this.serve(A, w ? -1 : 1); }
    },
    draw(c, A) { c.fillStyle = 'rgba(255,255,255,0.25)'; for (let y = 24; y < AH; y += 16) c.fillRect(179, y, 2, 8); const mine = ARC.peer && !ARC.hst ? 1 : 0; c.fillStyle = '#ff5ac8'; c.fillRect(12, A.y[0] - 22, 7, 44); c.fillStyle = '#3ec1ff'; c.fillRect(AW - 19, A.y[1] - 22, 7, 44); c.fillStyle = '#fff'; c.fillRect(A.bx - 4, A.by - 4, 8, 8);
      arcT(c, A.sc[0], 140, 44, 28, 'rgba(255,255,255,0.6)'); arcT(c, A.sc[1], 220, 44, 28, 'rgba(255,255,255,0.6)'); const op = ARC.peer ? (RM.P[ARC.peer] || {}).name || '?' : tl('BOT') + ' · ' + tl('SEVİYE') + ' ' + A.lv; arcT(c, mine ? op : tl('SEN'), 60, AH - 10, 10, '#ff5ac8'); arcT(c, mine ? tl('SEN') : op, 300, AH - 10, 10, '#3ec1ff'); } }
];

/* ---------- pencere ---------- */
function arcOpen(g) {
  if (!RM.on || ARC.on) return; ARC.on = true; ARC.g = g; RM.arc = g; ARC.peer = ''; ARC.hst = false; ARC.px = ARC.py = -1; ARC.dir = null; ARC.press = false;
  $('arcOv').classList.remove('hidden'); rmBody(); unlockPointer(); arcNew();
  $('arcN').textContent = ARC_G[g].n; $('arcD').textContent = ARC_G[g].d; $('arcOv').style.setProperty('--ac', ARC_G[g].c);
  if (g === 3) arcSeek();
  AU.play('buy');
}
function arcClose() {
  if (!ARC.on) return; arcSave(); if (ARC.peer) rmSend({ k: 'g', m: { k: 'l' } }, ARC.peer);
  ARC.on = false; ARC.peer = ''; RM.arc = -1; $('arcOv').classList.add('hidden'); rmBody(); qArcAsk();
}
function arcNew() { ARC.A = ARC_G[ARC.g].init(); ARC.acc = 0; arcInfo(); }
function arcSave() {
  const A = ARC.A, g = ARC.g; if (!A || A.sv || ARC.peer || A.duel) return; A.sv = 1;
  if (A.s > ARC.rec[g]) { ARC.rec[g] = A.s; A.nb = A.s > 0; try { localStorage.setItem('spk_arc', JSON.stringify(ARC.rec)); } catch (e) { } }
  if (A.s > 0) rmSend({ k: 'a', g, s: A.s }); arcInfo(); if (g === 2) qArcRec(A.s); // YILDIZ YAĞMURU (03t)
}
function arcInfo() { const b = RM.best[ARC.g]; $('arcR').innerHTML = '<span>REKORUN</span> <b>' + arcBest(ARC.g) + '</b>' + (RM.sp ? '' : ' · <span>ODA REKORU</span> <b data-noi18n>' + (b ? esc(b.n) + ' ' + b.s : '—') + '</b>'); ARC.infS = (b ? b.n + b.s : '') + arcBest(ARC.g); }
function arcInput(dt) {
  const o = { x: 0, y: 0, dx: 0, dy: 0, a: ARC.press, px: ARC.px, py: ARC.py }; ARC.press = false;
  const K = KEYS; if (K.ArrowLeft || K.KeyA) o.x -= 1; if (K.ArrowRight || K.KeyD) o.x += 1; if (K.ArrowUp || K.KeyW) o.y -= 1; if (K.ArrowDown || K.KeyS) o.y += 1;
  if (PAD.on) { const k = padDzK(PAD.lx, PAD.ly, PAD.cfg.dz); o.x += PAD.lx * k; o.y += PAD.ly * k; if (PAD.prev[14]) o.x -= 1; if (PAD.prev[15]) o.x += 1; if (PAD.prev[12]) o.y -= 1; if (PAD.prev[13]) o.y += 1; if (!ARC.dir && Math.max(Math.abs(o.x), Math.abs(o.y)) > 0.6) ARC.dir = Math.abs(o.x) > Math.abs(o.y) ? [Math.sign(o.x), 0] : [0, Math.sign(o.y)]; }
  o.x = clamp(o.x, -1, 1); o.y = clamp(o.y, -1, 1); if (o.x || o.y) ARC.px = ARC.py = -1; // tuş / kol: fare konumu bırakılır
  if (ARC.dir) { o.dx = ARC.dir[0]; o.dy = ARC.dir[1]; ARC.dir = null; } return o;
}
function arcFrame(dt) {
  const A = ARC.A, G0 = ARC_G[ARC.g], c = $('arcC').getContext('2d'); if (!A) return;
  const i = arcInput(dt); if (A.over) { if (!A.sv) { A.duel = !!ARC.peer; arcSave(); A.ot = performance.now(); } if (i.a && performance.now() - A.ot > 500 && !(ARC.peer && !ARC.hst)) arcNew(); }
  else { ARC.acc = Math.min(0.1, ARC.acc + dt); while (ARC.acc >= 1 / 60 && !A.over) { ARC.acc -= 1 / 60; G0.tick(1 / 60, i, A); i.dx = i.dy = 0; } }
  if (ARC.g === 3) arcNetTick();
  const B = ARC.A; c.fillStyle = '#05070c'; c.fillRect(0, 0, AW, AH); G0.draw(c, B);
  c.fillStyle = 'rgba(255,255,255,0.06)'; c.fillRect(0, 0, AW, 15); arcT(c, tl('PUAN') + '  ' + B.s, AW / 2, 8, 11, G0.c); c.fillStyle = 'rgba(0,0,0,0.13)'; for (let y = 0; y < AH; y += 3) c.fillRect(0, y, AW, 1);
  if (ARC.g === 2 && !B.over) arcT(c, B.s >= Q_REC ? L2('★ 40 YILLIK REKOR KIRILDI', '★ 40-YEAR RECORD BROKEN') : L2('40 YILLIK REKOR: {0}', '40-YEAR RECORD: {0}', [Q_REC]), AW / 2, 24, 8, B.s >= Q_REC ? '#f5c451' : 'rgba(255,255,255,0.45)');
  if (B.over) { c.fillStyle = 'rgba(5,7,12,0.78)'; c.fillRect(0, 88, AW, 96); const w = ARC.peer || B.duel ? (B.win === (ARC.hst ? 0 : 1) ? 'KAZANDIN!' : 'KAYBETTİN') : 'OYUN BİTTİ'; arcT(c, tl(w), AW / 2, 112, 24, G0.c); arcT(c, B.nb ? '★ ' + tl('YENİ REKOR') + ': ' + B.s : tl('PUAN') + ': ' + B.s, AW / 2, 138, 14, '#f5c451'); arcT(c, tl(ARC.peer && !ARC.hst ? 'Rakibin yeniden başlatmasını bekle' : IS_TOUCH && !padOn() ? 'Tekrar oynamak için dokun' : padOn() ? '✕: tekrar oyna' : 'BOŞLUK: tekrar oyna'), AW / 2, 164, 12, '#cfd8e0'); }
  const b = RM.best[ARC.g], s = (b ? b.n + b.s : '') + arcBest(ARC.g); if (s !== ARC.infS) arcInfo();
}
function arcKey(e) {
  if (e.code === 'Escape') { arcClose(); return; }
  const D = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] }[e.code];
  if (D || e.code === 'Space' || e.code === 'Enter') e.preventDefault(); if (e.repeat) return;
  if (D) ARC.dir = D; if (e.code === 'Space' || e.code === 'Enter') ARC.press = true;
}

/* ---------- PONG: iki oyuncu ---------- */
function arcNetClean(m) {
  if (!m || !['j', 'y', 'n', 'l', 'b', 'p'].includes(m.k)) return null; const o = { k: m.k }, N = v => rmNum(v, -20, 400);
  if (m.k === 'b') { if (!Array.isArray(m.b) || !Array.isArray(m.s)) return null; o.b = [N(m.b[0]), N(m.b[1]), rmNum(m.b[2], -600, 600), rmNum(m.b[3], -600, 600)]; o.y = N(m.y); o.s = [clamp(m.s[0] | 0, 0, 9), clamp(m.s[1] | 0, 0, 9)]; o.o = m.o ? 1 : 0; o.w = m.w ? 1 : 0; }
  if (m.k === 'p') o.y = N(m.y); return o;
}
/* PONG açan başka biri varsa ona katılmak iste */
function arcSeek() { if (RM.sp) return; for (const id in RM.P) if (RM.P[id].arc === 3 && RM.P[id].got) { rmSend({ k: 'g', m: { k: 'j' } }, id); return; } }
function arcDuel(id, hst) { ARC.peer = id; ARC.hst = hst; ARC.seen = performance.now(); arcNew(); ARC.A.duel = 1; uiToast(tl('PONG: rakibin ') + ((RM.P[id] || {}).name || '?')); AU.play('lockbeep'); }
function arcNet(id, m) {
  const on = ARC.on && ARC.g === 3, A = ARC.A;
  if (m.k === 'j') { if (on && !ARC.peer) { arcSave(); arcDuel(id, true); rmSend({ k: 'g', m: { k: 'y' } }, id); } else rmSend({ k: 'g', m: { k: 'n' } }, id); return; }
  if (!on) return;
  if (m.k === 'y' && !ARC.peer) { arcDuel(id, false); return; }
  if (id !== ARC.peer) return; ARC.seen = performance.now();
  if (m.k === 'l') arcAlone();
  else if (m.k === 'p' && ARC.hst) A.y[1] = clamp(m.y, 46, AH - 30);
  else if (m.k === 'b' && !ARC.hst) { if (A.over && !m.o) { arcNew(); ARC.A.duel = 1; } const B = ARC.A; B.bx = m.b[0]; B.by = m.b[1]; B.vx = m.b[2]; B.vy = m.b[3]; B.y[0] = m.y; B.sc = m.s; if (m.o && !B.over) { B.over = 1; B.win = m.w; } }
}
function arcAlone() { ARC.peer = ''; ARC.hst = false; uiToast('Rakibin ayrıldı — bota karşı devam'); arcNew(); }
function arcNetTick() {
  if (!ARC.peer) return; const now = performance.now(), A = ARC.A; if (now - ARC.seen > 4000 || !RM.P[ARC.peer]) { arcAlone(); return; }
  if (!ARC.hst && !A.over) { A.bx = clamp(A.bx + A.vx / 60, -8, AW + 8); A.by = clamp(A.by + A.vy / 60, 25, AH - 6); } // paketler arası yumuşatma
  if (now - ARC.netT < 50) return; ARC.netT = now;
  rmSend({ k: 'g', m: ARC.hst ? { k: 'b', b: [r1(A.bx), r1(A.by), A.hold > 0 ? 0 : r1(A.vx), A.hold > 0 ? 0 : r1(A.vy)], y: r1(A.y[0]), s: A.sc, o: A.over ? 1 : 0, w: A.win ? 1 : 0 } : { k: 'p', y: r1(A.y[1]) } }, ARC.peer);
}
function arcInit() {
  const cv = $('arcC'), P = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * AW, (e.clientY - r.top) / r.height * AH]; };
  cv.addEventListener('pointerdown', e => { e.preventDefault(); AU.resume(); const [x, y] = P(e); ARC.px = x; ARC.py = y; ARC.sw = [x, y]; ARC.press = true; try { cv.setPointerCapture(e.pointerId); } catch (x) { } });
  cv.addEventListener('pointermove', e => { const [x, y] = P(e); if (e.pointerType !== 'mouse' && !ARC.sw) return; ARC.px = x; ARC.py = y; if (ARC.sw) { const dx = x - ARC.sw[0], dy = y - ARC.sw[1]; if (Math.max(Math.abs(dx), Math.abs(dy)) > 18) { ARC.dir = Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]; ARC.sw = [x, y]; } } });
  const up = e => { ARC.sw = null; if (e.pointerType !== 'mouse') ARC.px = ARC.py = -1; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  $('arcX').onclick = () => arcClose();
}
