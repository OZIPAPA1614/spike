/* =====================================================================
   03q · FİNAL PATRONU: BAŞHEKİM (GÖREV'in 4. evresi, 03p gvStage(4) → bsStart) — hastalarını (kopyaları) bırakmayan hastane makinesi
   · S.gv.boss: { x, y, h yükseklik, a yön, hp, max, ph 1–3, st 'in' | 'f' | 'stun' | 'die', op çekirdek açık (sn), cd sıradaki saldırı,
     at sürmekte olan saldırı, hz yerdeki tehlikeler, cx, cy, R arena }. Vuruş 03'teki bulletHits'ten (bsHit): çekirdek açıkken ×2,
     kapalıyken ×0.55 (zırh). Canı üçte bir azalınca evre değişir: sersemler, oyuncuya can + mermi gelir, saldırıları hızlanır.
   · Saldırılar (hepsi önceden belli olur): 'isin' kırmızı nişan çizgisi → ışın · 'igne' yerde halkalar → şırınga yağmuru ·
     'sok' yerde büyüyen halka (üstünden zıplanır) · 'kopya' (2. evreden sonra) iki kopya uyandırır · yakına gelene neşter.
   ===================================================================== */
const BS_R = 54, BS_TOP = 245, BS_HP = { kolay: 4200, normal: 6500, zor: 9000 }, BS_DMG = { kolay: 0.7, normal: 1, zor: 1.3 };
const BS_N = ['BAŞHEKİM', 'THE CHIEF'];
const BS_SAY = {
  gate: ['Geçit kapandı! Onu kapatan tek kişi var… Arkana bak.', 'The gate is closed! Only one person can do that… Look behind you.'],
  in: ['Hastalarım beni bırakamaz. Hiçbiriniz taburcu değilsiniz.', 'My patients do not leave me. None of you are discharged.'],
  p2: ['Acı yalnızca bir belirtidir. Onu da alırım.', 'Pain is only a symptom. I can take that away too.'],
  p3: ['Seni kırk bin kez iyileştirdim! KIRK BİN KEZ!', 'I have healed you forty thousand times! FORTY THOUSAND!'],
  die: ['Vizite… bitti…', 'Visiting hours… are over…'],
  h2: ['Sana mermi ve sargı gönderdim. Çekirdeği açıldığında vur!', 'I sent you ammo and bandages. Shoot when his core opens!'],
  h3: ['Son evre. Dayan. Yukarıdaki herkes seni bekliyor.', 'Last phase. Hold on. Everyone up there is counting on you.']
};
/* bir noktanın çevresindeki açıklık (arena seçimi) */
function bsClear(x, y, max) { for (let r = 40; r <= max; r += 40) for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; if (circleHits(x + Math.cos(a) * r, y + Math.sin(a) * r, 4)) return r - 40; } return max; }
function bsStart() {
  const V = S.gv, g = V.P.gate, me = S.pmap[G.myId]; let b = null, bs = -1;
  for (const q of mapSpots()) { const d = dist(q.x, q.y, g.x, g.y); if (d > 1500 || ((q.x / 80) | 0) % 2) continue; const c = bsClear(q.x, q.y, 560), s = c - d * 0.12; if (s > bs) { bs = s; b = { x: q.x, y: q.y, c }; } }
  const D = S.cfg.diff, hp = BS_HP[D] || BS_HP.normal; V.boss = { x: b.x, y: b.y, cx: b.x, cy: b.y, R: Math.max(150, b.c - 90), h: 900, a: Math.atan2(me.y - b.y, me.x - b.x), hp, max: hp, ph: 1, st: 'in', t: 0, op: 0, cd: 1.6, at: null, hz: [], hitT: 0, la: '', dr: 0 };
  for (const p of S.players) if (p.isBot && p.alive) { p.alive = false; p.hp = 0; }
  emitFx({ t: 'boom', x: r1(V.P.mac.x), y: r1(V.P.mac.y), r: 400 }); emitSnd('bigboom', me.x, me.y); UIS.shake = Math.max(UIS.shake, 14); subClear(); subSay([BS_SAY.gate]); subSay([BS_SAY.in], stL(BS_N));
}
function bsDmg(me, n) { damage(me, n * (BS_DMG[S.cfg.diff] || 1), null, 'hekim', false, false); }
/* mermi: ışın (ox, oy, u) ile gövde / çekirdek; true = isabet */
function bsHit(ox, oy, ux, uy, tp, eh, dmg, w) {
  const B = S.gv.boss, al = (B.x - ox) * ux + (B.y - oy) * uy, hz = (tp === null ? 100 : eh + tp * al) - B.h; if (hz < 4 || hz > BS_TOP) return false; if (B.st === 'in' || B.st === 'die') return true;
  const perp = Math.abs((B.x - ox) * uy - (B.y - oy) * ux), fr = Math.abs(angDiff(B.a, Math.atan2(oy - B.y, ox - B.x))) < 1.25, core = B.op > 0 && fr && perp < 24 && hz > 112 && hz < 168; if (hz > 185 && perp > 24) return false;
  bsHurt(dmg * (core ? 2 : B.op > 0 ? 1 : 0.55), core); return true;
}
function bsSword(p, dmg, reach) { const B = S.gv.boss, d = dist(p.x, p.y, B.x, B.y); if (B.st === 'in' || B.st === 'die' || d > reach + BS_R || Math.abs(angDiff(p.ang, Math.atan2(B.y - p.y, B.x - p.x))) > 0.9) return; bsHurt(dmg * (B.op > 0 ? 1.4 : 0.7), B.op > 0); }
function bsHurt(n, core) {
  const B = S.gv.boss; n = Math.round(n); if (B.st === 'stun') n = Math.round(n * 0.4); const lo = B.max * (1 - B.ph / 3); B.hp = Math.max(B.ph < 3 ? lo : 0, B.hp - n); B.hitT = 0.12; S.pmap[G.myId].dmg += n;
  UIS.hit = 0.22; UIS.hitHs = core; AU.play(core ? 'hs' : 'hit'); UIS.dmgNums.push({ x: B.x, y: B.y, txt: String(n), c: core ? '#ffd166' : B.op > 0 ? '#ffffff' : '#93a0ad', t: 0.8, ox: rand(-26, 26) });
  if (B.st !== 'f') return; if (B.hp <= 0) { bsDie(); return; }
  if (B.ph < 3 && B.hp <= lo + 0.5) bsPhase();
}
function bsRefill(me) { me.hp = 100; gvArm(me); emitFx({ t: 'rebirth', x: r1(me.x), y: r1(me.y), x2: r1(me.x), y2: r1(me.y) }); }
function bsPhase() {
  const V = S.gv, B = V.boss, me = S.pmap[G.myId]; B.ph++; B.st = 'stun'; B.t = 0; B.at = null; B.hz = []; B.op = 2.4; UIS.shake = Math.max(UIS.shake, 9); emitSnd('collapse', B.x, B.y); emitFx({ t: 'boom', x: r1(B.x), y: r1(B.y), r: 160 });
  if (me.alive) bsRefill(me); subClear(); subSay([B.ph === 2 ? BS_SAY.p2 : BS_SAY.p3], stL(BS_N)); subSay([B.ph === 2 ? BS_SAY.h2 : BS_SAY.h3]);
}
function bsDie() {
  const B = S.gv.boss; B.st = 'die'; B.t = 0; B.at = null; B.hz = []; B.op = 9; B.bo = 0; emitSnd('collapse', B.x, B.y); for (const p of S.players) if (p.isBot && p.alive) { p.alive = false; p.hp = 0; emitFx({ t: 'rebirth', x: r1(p.x), y: r1(p.y), x2: r1(p.x), y2: r1(p.y) }); }
  subClear(); subSay([BS_SAY.die], stL(BS_N));
}
/* oyuncu öldü, yeni kopya uyandı: patron biraz toparlanır */
function bsWake() { const B = S.gv.boss; if (!B || B.st === 'die') return; B.at = null; B.hz = []; B.cd = 2; B.op = 0; const top = B.max * (1 - (B.ph - 1) / 3); B.hp = Math.min(top, B.hp + B.max * 0.05); }
function bsTick(dt) {
  const V = S.gv, B = V.boss, me = S.pmap[G.myId], d = dist(me.x, me.y, B.x, B.y), want = Math.atan2(me.y - B.y, me.x - B.x); B.t += dt; B.hitT = Math.max(0, B.hitT - dt); B.op = Math.max(0, B.op - dt);
  { const a = me.ammo[me.primary]; if (me.alive && a && a.mag + a.res <= 0 && S.time > (B.rf || 0)) { B.rf = S.time + 14; gvArm(me); showMsg(null, L2('MERMİ GELDİ', 'AMMO DELIVERED'), PAL.teal); AU.play('reload'); } } // mermi biterse adam gönderir
  if ((B.dr -= dt) <= 0 && B.st !== 'die') { B.dr = [0, 0.62, 0.5, 0.4][B.ph]; stSnd('drum'); }
  if (B.st === 'in') { // gökten iner
    const k = clamp((B.t - 2.6) / 1.5, 0, 1); B.h = lerp(900, 26, k * k); if (B.t > 2.6 && !B.fall) { B.fall = 1; emitSnd('collapse', B.x, B.y); }
    if (k >= 1) { B.st = 'f'; B.t = 0; B.cd = 2; B.h = 26; UIS.shake = Math.max(UIS.shake, 13); emitSnd('bigboom', B.x, B.y); emitFx({ t: 'boom', x: r1(B.x), y: r1(B.y), r: 260 }); if (d < 110) me.imp = { vx: Math.cos(want) * 420, vy: Math.sin(want) * 420, t: 0.35 }; }
    return;
  }
  if (B.st === 'die') {
    if (B.t > 4.4) { if (!B.gone) { B.gone = 1; emitFx({ t: 'boom', x: r1(B.x), y: r1(B.y), r: 420 }); emitSnd('bigboom', B.x, B.y); UIS.shake = Math.max(UIS.shake, 15); V.late = 0; } B.h = -400; if (B.t > 6) gvStage(5); return; }
    B.h = 26 - 14 * clamp(B.t / 4, 0, 1); if ((B.bo -= dt) <= 0) { B.bo = 0.42; emitFx({ t: 'boom', x: r1(B.x + rand(-60, 60)), y: r1(B.y + rand(-60, 60)), r: 90 }); emitSnd('boom', B.x, B.y); } return;
  }
  B.h = 26 + Math.sin(S.time * 1.7) * 7;
  if (B.st === 'stun') { if (B.t > 2.6) { B.st = 'f'; B.t = 0; B.cd = 1; } return; }
  // yürüyüş: arenada kalır, orta mesafeyi sever
  const turn = B.at && B.at.k === 'isin' ? (B.at.t < 0.35 ? 0 : 0.95) : 2; B.a += clamp(angDiff(B.a, want), -turn * dt, turn * dt);
  if (!(B.at && B.at.k !== 'igne')) { const s = (68 + 22 * B.ph) * dt * (d > 380 ? 1 : d < 250 ? -0.8 : 0), sd = Math.sin(S.time * 0.5) * 40 * dt, nx = B.x + Math.cos(want) * s - Math.sin(want) * sd, ny = B.y + Math.sin(want) * s + Math.cos(want) * sd; if (dist(nx, ny, B.cx, B.cy) < B.R && !circleHits(nx, ny, BS_R + 14)) { B.x = nx; B.y = ny; } }
  if (d < BS_R + PR + 26 && (B.nv = (B.nv || 0) - dt) <= 0) { B.nv = 1.1; B.slash = 0.35; bsDmg(me, 22); emitSnd('blade', B.x, B.y); me.imp = { vx: Math.cos(want) * 300, vy: Math.sin(want) * 300, t: 0.22 }; } B.slash = Math.max(0, (B.slash || 0) - dt);
  // saldırılar
  if (!B.at) {
    if ((B.cd -= dt) <= 0) {
      const L = ['isin', 'igne', 'sok'].concat(B.ph > 1 && S.players.filter(p => p.isBot && p.alive).length < 2 ? ['kopya'] : []).filter(k => k !== B.la), k = pick(L); B.la = k;
      if (k === 'isin') B.at = { k, t: 1.25, f: 0, n: B.ph }; else if (k === 'sok') B.at = { k, t: 0.95, f: 0, n: B.ph > 2 ? 2 : 1 }; else if (k === 'kopya') B.at = { k, t: 1 };
      else { B.at = { k, t: 0.5 }; const n = 3 + B.ph * 2; for (let i = 0; i < n; i++) { const a = rand(0, TAU), r = i ? rand(70, 250) : 0; B.hz.push({ k: 'igne', x: me.x + (me.vx || 0) * 0.35 + Math.cos(a) * r, y: me.y + (me.vy || 0) * 0.35 + Math.sin(a) * r, t: 1.15 + i * 0.13, d: 1.15 + i * 0.13, r: 74 }); } }
      emitSnd(k === 'isin' ? 'laserwarn' : k === 'sok' ? 'quake' : k === 'igne' ? 'lockbeep' : 'rift', B.x, B.y);
    }
  } else {
    const A = B.at; A.t -= dt;
    if (A.k === 'isin') {
      if (A.f <= 0 && A.t <= 0) { A.f = 0.42; A.hit = 0; emitSnd('laser', B.x, B.y); UIS.shake = Math.max(UIS.shake, 4); }
      if (A.f > 0) { A.f -= dt; if (!A.hit && me.alive) { const ux = Math.cos(B.a), uy = Math.sin(B.a), al = (me.x - B.x) * ux + (me.y - B.y) * uy, pe = Math.abs((me.x - B.x) * uy - (me.y - B.y) * ux); if (al > 0 && pe < 30 && losClear(B.x, B.y, me.x, me.y)) { A.hit = 1; bsDmg(me, 34); } } if (A.f <= 0) { if (--A.n > 0) A.t = 0.8; else bsRest(2.8); } }
    } else if (A.k === 'sok') { if (A.t <= 0) { B.hz.push({ k: 'sok', x: B.x, y: B.y, r: 50, t: 9, hit: 0 }); emitSnd('collapse', B.x, B.y); UIS.shake = Math.max(UIS.shake, 6); if (--A.n > 0) A.t = 0.85; else bsRest(2.4); } }
    else if (A.k === 'kopya') { if (A.t <= 0) { const n = 1 + (B.ph > 2 || S.cfg.diff === 'zor' ? 1 : 0); for (let i = 0; i < n; i++) gvSpawn(B.x, B.y, 120, 700); bsRest(3); } }
    else if (A.t <= 0) bsRest(3.2);
  }
  for (const z of B.hz) {
    z.t -= dt;
    if (z.k === 'igne' && z.t <= 0) { z.x2 = 1; emitFx({ t: 'boom', x: r1(z.x), y: r1(z.y), r: 60 }); emitSnd('stone', z.x, z.y); if (me.alive && dist(me.x, me.y, z.x, z.y) < z.r + 6) bsDmg(me, 26); }
    else if (z.k === 'sok') { const o = z.r; z.r += 430 * dt; const q = dist(me.x, me.y, z.x, z.y); if (!z.hit && me.alive && q >= o - 14 && q <= z.r + 14 && (me.jz || 0) < 11) { z.hit = 1; bsDmg(me, 24); me.imp = { vx: (me.x - z.x) / (q || 1) * 330, vy: (me.y - z.y) / (q || 1) * 330, t: 0.25 }; } if (z.r > 900) z.t = -1; }
  }
  B.hz = B.hz.filter(z => z.t > 0);
}
/* saldırı bitti: göğüs açılır, çekirdek korumasız */
function bsRest(op) { const B = S.gv.boss; B.at = null; B.op = Math.max(B.op, op); B.cd = op + [0, 0.7, 0.35, 0.1][B.ph]; emitSnd('puff', B.x, B.y); }
