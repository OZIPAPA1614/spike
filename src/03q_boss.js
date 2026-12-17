/* =====================================================================
   03q · FİNAL PATRONU: CERRAH (GÖREV'in 4. evresi, 03p gvStage(4) → bsStart) — hastalarını (kopyaları) bırakmayan hastane makinesi
   · S.gv.boss: { x, y, h yükseklik, a yön, hp, max, ph 1–3, st 'in' | 'f' | 'stun' | 'die', op çekirdek açık (sn), cd sıradaki saldırı,
     at sürmekte olan saldırı, tg hedef oyuncu, hz yerdeki / havadaki tehlikeler, cx, cy, R arena }. Vuruş 03'teki bulletHits'ten (bsHit):
     çekirdek açıkken ×2, kapalıyken ×0.55 (zırh). Canı üçte bir azalınca evre değişir: sersemler, oyunculara can + mermi gelir.
     Canı oyuncu sayısıyla artar (BS_HP × (1 + 0.65 · (n − 1))).
   · NİŞAN: hedefin gerçek hızını (p._lp, 03p gvSim) izler ve öne alır (BS_AIM: zorluğa göre öngörü payı + ateşten önce nişanın kilitlendiği süre).
     Son anda yön değiştirince hâlâ kaçılır.
   · Saldırılar (hepsi önceden belli olur): 'isin' kırmızı nişan çizgisi → ışın (3. evrede ateş ederken de döner) · 'igne' koşacağın yere halkalar →
     şırınga yağmuru · 'bicak' yelpaze hâlinde, öne alınmış neşterler · 'sok' yerde büyüyen halka (üstünden zıplanır) · 'kopya' (2. evreden sonra)
     kopya uyandırır · yakına gelene neşter.
   · IŞINLANMA ('tp'): arada bir (BS_TP sn) ışık sütununun içinde kaybolur. Çoğu zaman haritanın başka bir odasına gider (B.far: onu gören olana kadar yalnızca
     iğne yağdırır / kopya uyandırır; 24 sn kimse gelmezse kendisi gelir), bazen hedefin arkasına (pusu) ve hemen şok dalgası vurur. Arenası da taşınır (cx, cy, R). Host yürütür; istemciler bsSnap / bsApply ile görür, arada bsClientTick yumuşatır.
   ===================================================================== */
const BS_R = 54, BS_TOP = 245, BS_HP = { kolay: 9000, normal: 15000, zor: 22000 }, BS_DMG = { kolay: 0.7, normal: 1, zor: 1.3 };
const BS_AIM = { kolay: [0.55, 0.3], normal: [0.9, 0.2], zor: [1, 0.14] }; // [öngörü payı, kilitlenme süresi]
const BS_TP = [0, 20, 16, 12], BS_TPW = 1.1; // evreye göre iki ışınlanma arası (sn) · hazırlanma süresi
const BS_N = ['CERRAH', 'THE SURGEON'];
const BS_SAY = {
  gate: ['Geçit kapandı! Onu kapatan tek kişi var… Arkana bak.', 'The gate is closed! Only one person can do that… Look behind you.'],
  in: ['Hastalarım beni bırakamaz. Hiçbiriniz taburcu değilsiniz.', 'My patients do not leave me. None of you are discharged.'],
  p2: ['Acı yalnızca bir belirtidir. Onu da alırım.', 'Pain is only a symptom. I can take that away too.'],
  p3: ['Seni kırk bin kez iyileştirdim! KIRK BİN KEZ!', 'I have healed you forty thousand times! FORTY THOUSAND!'],
  t0: ['Vizite başka bir odada sürüyor. Beni bulun.', 'The visit continues in another room. Come and find me.'],
  t1: ['Bu koridorları ben çizdim. Her odaya bir adımda varırım.', 'I designed these corridors. Every room is one step away for me.'],
  t2: ['Arkana bakmadın.', 'You did not look behind you.'],
  t3: ['Randevuna gelmedin. Ben geldim.', 'You missed your appointment. So I came to you.'],
  ht: ['Işınlanıyor! Kaçmıyor, seni dolaştırıyor. Oku izle, onu bul.', 'He is teleporting! He is not running away, he is leading you around. Follow the arrow and find him.'],
  die: ['Vizite… bitti…', 'Visiting hours… are over…'],
  h2: ['Sana mermi ve sargı gönderdim. Çekirdeği açıldığında vur!', 'I sent you ammo and bandages. Shoot when his core opens!'],
  h3: ['Son evre. Dayan. Yukarıdaki herkes seni bekliyor.', 'Last phase. Hold on. Everyone up there is counting on you.']
};
/* bir noktanın çevresindeki açıklık (arena seçimi) */
function bsClear(x, y, max) { for (let r = 40; r <= max; r += 40) for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; if (circleHits(x + Math.cos(a) * r, y + Math.sin(a) * r, 4)) return r - 40; } return max; }
function bsStart() {
  const V = S.gv, g = gvAnchor(); let b = null, bs = -1;
  for (const q of mapSpots()) { const d = dist(q.x, q.y, g.x, g.y); if (d > 1500 || ((q.x / 80) | 0) % 2) continue; const c = bsClear(q.x, q.y, 560), s = c - d * 0.12; if (s > bs) { bs = s; b = { x: q.x, y: q.y, c }; } }
  const D = S.cfg.diff, n = Math.max(1, gvHum().length), hp = Math.round((BS_HP[D] || BS_HP.normal) * (1 + 0.65 * (n - 1)) * (V.gf ? 1.15 : 1)), me = gvNear(g.x, g.y) || { x: g.x, y: g.y };
  V.boss = { x: b.x, y: b.y, cx: b.x, cy: b.y, R: Math.max(150, b.c - 90), h: 900, a: Math.atan2(me.y - b.y, me.x - b.x), hp, max: hp, ph: 1, st: 'in', t: 0, op: 0, cd: 1.6, at: null, tg: me.id || null, hz: [], hitT: 0, la: '', slash: 0, gone: 0, tc: 15, tn: 0, far: 0, ft: 0 };
  for (const p of gvFoes()) { p.alive = false; p.hp = 0; }
  gvHum(true).forEach((p, i) => { if (dist(p.x, p.y, g.x, g.y) > 900) { const q = gvAround(g.x, g.y, i + 1); gvPlace(p, q.x, q.y); gvArm(p); p.prot = S.time + 2; gvLook(p, b); } }); // geride kalan arkadaş geçide çekilir
  if (!V.gf) emitFx({ t: 'boom', x: r1(V.P.mac.x), y: r1(V.P.mac.y), r: 400 }); emitSnd('bigboom', me.x, me.y); gvFx({ f: 'sh', v: 14 }); gvSay(bsId('gate'), { c: 1 }); gvSay(bsId('in'), { b: 1 });
}
/* sözün kimliği: BÜYÜK FİNAL'de yeni Cerrah'ın kendi sözleri (03s) */
function bsId(k) { return S.gv.gf && GF_SAY['b' + k] ? 'G.b' + k : 'B.' + k; }
function bsDmg(p, n) { damage(p, n * (BS_DMG[S.cfg.diff] || 1), null, 'hekim', false, false); }
/* mermi: ışın (ox, oy, u) ile gövde / çekirdek; true = isabet */
function bsHit(ox, oy, ux, uy, tp, eh, dmg, w, att) {
  if (att && att.isBot) dmg *= 0.35; // BÜYÜK FİNAL: dost kopyalar
  const B = S.gv.boss, al = (B.x - ox) * ux + (B.y - oy) * uy, hz = (tp === null ? 100 : eh + tp * al) - B.h; if (hz < 4 || hz > BS_TOP) return false; if (B.st === 'in' || B.st === 'die') return true;
  const perp = Math.abs((B.x - ox) * uy - (B.y - oy) * ux), fr = Math.abs(angDiff(B.a, Math.atan2(oy - B.y, ox - B.x))) < 1.25, core = B.op > 0 && fr && perp < 24 && hz > 112 && hz < 168; if (hz > 185 && perp > 24) return false;
  bsHurt(dmg * (core ? 2 : B.op > 0 ? 1 : 0.55), core, att); return true;
}
function bsSword(p, dmg, reach) { const B = S.gv.boss, d = dist(p.x, p.y, B.x, B.y); if (B.st === 'in' || B.st === 'die' || d > reach + BS_R || Math.abs(angDiff(p.ang, Math.atan2(B.y - p.y, B.x - p.x))) > 0.9) return; bsHurt(dmg * (B.op > 0 ? 1.4 : 0.7), B.op > 0, p); }
function bsHurt(n, core, att) {
  const B = S.gv.boss; n = Math.round(n); if (B.st === 'stun') n = Math.round(n * 0.4); const lo = B.max * (1 - B.ph / 3); B.hp = Math.max(B.ph < 3 ? lo : 0, B.hp - n); B.hitT = 0.12; if (att) { att.dmg += n; if (!att.isBot) gvFx({ f: 'bh', id: att.id, n, c: core ? 1 : 0, o: B.op > 0 ? 1 : 0, x: r1(B.x), y: r1(B.y) }); }
  if (B.st !== 'f') return; if (B.hp <= 0) { bsDie(); return; }
  if (B.ph < 3 && B.hp <= lo + 0.5) bsPhase();
}
function bsPhase() {
  const B = S.gv.boss; B.ph++; B.st = 'stun'; B.t = 0; B.at = null; B.hz = []; B.op = 2.4; B.tc = Math.max(B.tc || 0, 7); gvFx({ f: 'sh', v: 9 }); emitSnd('collapse', B.x, B.y); emitFx({ t: 'boom', x: r1(B.x), y: r1(B.y), r: 160 });
  for (const p of gvHum(true)) { p.hp = 100; gvArm(p); emitFx({ t: 'rebirth', x: r1(p.x), y: r1(p.y), x2: r1(p.x), y2: r1(p.y) }); } gvSay(bsId('p' + B.ph), { b: 1, c: 1 }); gvSay(bsId('h' + B.ph));
}
function bsDie() { const B = S.gv.boss; B.st = 'die'; B.t = 0; B.at = null; B.hz = []; B.op = 9; B.bo = 0; emitSnd('collapse', B.x, B.y); gvDropFoes(); endCore(); gvSay(bsId('die'), { b: 1, c: 1 }); } // çekirdeği düştüğü yerde kalır (03s)
/* oyuncu öldü, yeni kopya uyandı: patron biraz toparlanır (arkadaşı ayaktaysa saldırısı sürer) */
function bsWake(mate) { const B = S.gv.boss; if (!B || B.st === 'die') return; if (!mate) { B.at = null; B.hz = []; B.cd = 2; B.op = 0; } const top = B.max * (1 - (B.ph - 1) / 3); B.hp = Math.min(top, B.hp + B.max * (mate ? 0.015 : 0.05)); }
/* hedefin t saniye sonraki yeri: duvarın içine taşmaz */
function bsLead(p, t, k) { const v = p._lp || { vx: 0, vy: 0 }, q = (k === undefined ? (BS_AIM[S.cfg.diff] || BS_AIM.normal)[0] : k) * t; let x = p.x + v.vx * q, y = p.y + v.vy * q; if (circleHits(x, y, 6)) { x = p.x + v.vx * q * 0.4; y = p.y + v.vy * q * 0.4; } return { x, y }; }
/* ışınlanacağı yer: near → hedefin arkasında, görüş içinde · değilse başka bir oda: oyunculardan uzak ve görünmeyen, yürünerek varılan, gövdesinin sığdığı bir açıklık */
function bsSpot(near) {
  const B = S.gv.boss, H = S.players.filter(p => p.team === 0 && p.alive), t = bsTarget() || H[0]; if (!t) return null; let n = 0;
  for (const q of shuffle(mapSpots().slice())) {
    const d = dist(q.x, q.y, t.x, t.y); if (near ? d < 340 || d > 640 || Math.abs(angDiff(t.ang, Math.atan2(q.y - t.y, q.x - t.x))) < 1.5 || !losClear(q.x, q.y, t.x, t.y) : d < 850 || d > 2300 || dist(q.x, q.y, B.x, B.y) < 700 || H.some(p => dist(q.x, q.y, p.x, p.y) < 700 || losClear(q.x, q.y, p.x, p.y))) continue;
    if (++n > 60) break; const c = bsClear(q.x, q.y, 560); if (c < (near ? 120 : 200)) continue; if (!near && gvPath(t, q) > 3400) continue; return { x: q.x, y: q.y, R: Math.max(150, c - 90) };
  }
  return null;
}
function bsTpStart(near) {
  const B = S.gv.boss; let z = bsSpot(near); if (!z) { near = !near; z = bsSpot(near); } B.tc = BS_TP[B.ph] + rand(0, 6); if (!z) { B.tc = 5; return; }
  B.at = { k: 'tp', t: BS_TPW, x: Math.round(z.x), y: Math.round(z.y), R: z.R, w: near ? 0 : 1 }; B.far = 0; emitSnd('rift', B.x, B.y); if (near) emitSnd('rift', z.x, z.y);
}
function bsTpDo() {
  const B = S.gv.boss, A = B.at, me = bsTarget(); gvFx({ f: 'tp', x: Math.round(B.x), y: Math.round(B.y), x2: A.x, y2: A.y, w: A.w }); B.x = B.cx = A.x; B.y = B.cy = A.y; B.R = A.R; B.at = null; B.tn++; if (me) B.a = Math.atan2(me.y - B.y, me.x - B.x); emitSnd('collapse', B.x, B.y);
  if (A.w) { B.far = 1; B.ft = 0; B.cd = 1.6; if (B.tn === 1) { gvSay('B.t0', { b: 1, c: 1 }); gvSay('B.ht'); } else if (Math.random() < 0.5) gvSay('B.t1', { b: 1 }); }
  else { B.at = { k: 'sok', t: 0.9, f: 0, n: 1 }; B.la = 'sok'; emitSnd('quake', B.x, B.y); if (B.late) gvSay('B.t3', { b: 1, c: 1 }); else if (Math.random() < 0.6) gvSay('B.t2', { b: 1 }); } B.late = 0;
}
/* saldırı başına hedef: yakındakiler daha olası; tek kişiye takılıp kalmaz */
function bsTarget(re) { const B = S.gv.boss, H = S.players.filter(p => p.team === 0 && p.alive); if (!H.length) return null; let t = S.pmap[B.tg]; if (!t || !t.alive || t.team !== 0 || (re && H.length > 1)) { let s = 0; const W = H.map(p => { const w = (p.id === B.tg ? 0.5 : 1) * (p.isBot ? 0.3 : 1) / (300 + dist(p.x, p.y, B.x, B.y)); s += w; return w; }); let r = Math.random() * s; t = H[H.length - 1]; for (let i = 0; i < H.length; i++) { r -= W[i]; if (r <= 0) { t = H[i]; break; } } B.tg = t.id; } return t; }
function bsTick(dt) {
  const V = S.gv, B = V.boss, T = S.players.filter(p => p.team === 0 && p.alive), me = bsTarget(); if (!me) return; const AIM = BS_AIM[S.cfg.diff] || BS_AIM.normal, d = dist(me.x, me.y, B.x, B.y), want = Math.atan2(me.y - B.y, me.x - B.x); B.t += dt; B.hitT = Math.max(0, B.hitT - dt); B.op = Math.max(0, B.op - dt);
  for (const p of T) { const a = p.ammo[p.primary]; if (!p.isBot && a && a.mag + a.res <= 0 && S.time > (p._rf || 0)) { p._rf = S.time + 14; gvArm(p); gvFx({ f: 'am', id: p.id }); } } // mermi biterse adam gönderir
  if (B.st === 'in') { // gökten iner
    const k = clamp((B.t - 2.6) / 1.5, 0, 1); B.h = lerp(900, 26, k * k); if (B.t > 2.6 && !B.fall) { B.fall = 1; emitSnd('collapse', B.x, B.y); }
    if (k >= 1) { B.st = 'f'; B.t = 0; B.cd = 2; B.h = 26; gvFx({ f: 'sh', v: 13 }); emitSnd('bigboom', B.x, B.y); emitFx({ t: 'boom', x: r1(B.x), y: r1(B.y), r: 260 }); for (const p of T) { const a = Math.atan2(p.y - B.y, p.x - B.x); if (dist(p.x, p.y, B.x, B.y) < 110) impulse(p, Math.cos(a) * 420, Math.sin(a) * 420, 0.35); } }
    return;
  }
  if (B.st === 'die') {
    if (B.t > 4.4) { if (!B.gone) { B.gone = 1; emitFx({ t: 'boom', x: r1(B.x), y: r1(B.y), r: 420 }); emitSnd('bigboom', B.x, B.y); gvFx({ f: 'sh', v: 15 }); V.late = 0; } B.h = -400; if (B.t > 6) gvStage(5); return; }
    B.h = 26 - 14 * clamp(B.t / 4, 0, 1); if ((B.bo -= dt) <= 0) { B.bo = 0.42; emitFx({ t: 'boom', x: r1(B.x + rand(-60, 60)), y: r1(B.y + rand(-60, 60)), r: 90 }); emitSnd('boom', B.x, B.y); } return;
  }
  B.h = 26 + Math.sin(S.time * 1.7) * 7;
  if (B.st === 'stun') { if (B.t > 2.6) { B.st = 'f'; B.t = 0; B.cd = 1; } return; }
  if (B.grab > 0) { B.at = null; return; } // Sessizler tutuyor (03s)
  // nişan: ışın ateşlenene kadar hedefin koşacağı yeri izler, ateşten hemen önce kilitlenir
  const L = B.at && B.at.k === 'isin', q = L ? bsLead(me, clamp(B.at.t, 0, 0.55) + 0.06) : me, aw = L ? Math.atan2(q.y - B.y, q.x - B.x) : want, turn = L ? (B.at.f > 0 ? (B.ph > 2 ? 0.45 : 0) : B.at.t < AIM[1] ? 0 : 2.3 + 0.5 * B.ph) : 2.4; B.a += clamp(angDiff(B.a, aw), -turn * dt, turn * dt);
  // yürüyüş: arenada kalır, orta mesafeyi sever
  if (!(B.at && B.at.k !== 'igne')) { const s = (68 + 22 * B.ph) * dt * (d > 380 ? 1 : d < 250 ? -0.8 : 0), sd = Math.sin(S.time * 0.5) * 40 * dt, nx = B.x + Math.cos(want) * s - Math.sin(want) * sd, ny = B.y + Math.sin(want) * s + Math.cos(want) * sd; if (dist(nx, ny, B.cx, B.cy) < B.R && !circleHits(nx, ny, BS_R + 14)) { B.x = nx; B.y = ny; } }
  B.nv = Math.max(0, (B.nv || 0) - dt); B.slash = Math.max(0, (B.slash || 0) - dt); if (B.nv <= 0) for (const p of T) if (dist(p.x, p.y, B.x, B.y) < BS_R + PR + 26) { const a = Math.atan2(p.y - B.y, p.x - B.x); B.nv = 1.1; B.slash = 0.35; bsDmg(p, 22); emitSnd('blade', B.x, B.y); impulse(p, Math.cos(a) * 300, Math.sin(a) * 300, 0.22); }
  // ışınlanma: başka odadayken onu gören olunca dövüş sürer, kimse gelmezse kendisi gelir
  B.tc = (B.tc === undefined ? 12 : B.tc) - dt;
  if (B.far) { if (T.some(p => dist(p.x, p.y, B.x, B.y) < 1500 && losClear(p.x, p.y, B.x, B.y))) { B.far = 0; B.tc = Math.max(B.tc, 11); B.cd = Math.max(B.cd, 0.7); } else if ((B.ft = (B.ft || 0) + dt) > 24 && !B.at) { B.late = 1; bsTpStart(1); } }
  else if (B.tc <= 0 && !B.at && B.op <= 0) bsTpStart(B.tn > 0 && Math.random() < (B.ph > 1 ? 0.35 : 0.2));
  // saldırılar
  if (!B.at) {
    if ((B.cd -= dt) <= 0) {
      const K = (B.far ? ['igne'] : ['isin', 'igne', 'bicak', 'sok']).concat(B.ph > 1 && gvFoes().length < 1 + gvHum().length ? ['kopya'] : []).filter(k => B.far || k !== B.la), k = pick(K), o = bsTarget(true) || me; B.la = k;
      if (k === 'isin') B.at = { k, t: 1.15, f: 0, n: B.ph }; else if (k === 'sok') B.at = { k, t: 0.95, f: 0, n: B.ph > 2 ? 2 : 1 }; else if (k === 'kopya') B.at = { k, t: 1 }; else if (k === 'bicak') B.at = { k, t: 0.75, n: B.ph };
      else { B.at = { k, t: 0.5 }; const n = 3 + B.ph * 2 + (T.length > 1 ? T.length : 0); for (let i = 0; i < n; i++) { const p = T.length > 1 ? T[i % T.length] : o, t = 1.1 + i * 0.12, z = bsLead(p, i < T.length ? t : Math.min(t, 1.5) * rand(0.3, 1)), a = rand(0, TAU), r = i < T.length ? 0 : rand(40, 200); B.hz.push({ k: 'igne', x: z.x + Math.cos(a) * r, y: z.y + Math.sin(a) * r, t, d: t, r: 74 }); } }
      emitSnd(k === 'isin' ? 'laserwarn' : k === 'sok' ? 'quake' : k === 'igne' ? 'lockbeep' : k === 'bicak' ? 'blade' : 'rift', B.x, B.y);
    }
  } else {
    const A = B.at; A.t -= dt;
    if (A.k === 'tp') { if (A.t <= 0) bsTpDo(); }
    else if (A.k === 'isin') {
      if (A.f <= 0 && A.t <= 0) { A.f = 0.42; A.ht = {}; emitSnd('laser', B.x, B.y); gvFx({ f: 'sh', v: 4 }); }
      if (A.f > 0) { A.f -= dt; const ux = Math.cos(B.a), uy = Math.sin(B.a); for (const p of T) { if (A.ht[p.id]) continue; const al = (p.x - B.x) * ux + (p.y - B.y) * uy, pe = Math.abs((p.x - B.x) * uy - (p.y - B.y) * ux); if (al > 0 && pe < 32 && losClear(B.x, B.y, p.x, p.y)) { A.ht[p.id] = 1; bsDmg(p, 34); } } if (A.f <= 0) { if (--A.n > 0) A.t = B.ph > 2 ? 0.66 : 0.8; else bsRest(2.8); } }
    } else if (A.k === 'sok') { if (A.t <= 0) { B.hz.push({ k: 'sok', x: B.x, y: B.y, r: 50, t: 9, ht: {} }); emitSnd('collapse', B.x, B.y); gvFx({ f: 'sh', v: 6 }); if (--A.n > 0) A.t = 0.85; else bsRest(2.4); } }
    else if (A.k === 'bicak') { // yelpaze: ortadaki neşter hedefin koşacağı yere
      if (A.t <= 0) { const z = bsLead(me, d / 940), c = Math.atan2(z.y - B.y, z.x - B.x), n = 1 + B.ph; for (let i = -n; i <= n; i++) { const a = c + i * 0.15; B.hz.push({ k: 'bic', x: B.x + Math.cos(a) * 60, y: B.y + Math.sin(a) * 60, vx: Math.cos(a) * 940, vy: Math.sin(a) * 940, t: 2.2, r: 18, ht: {} }); } emitSnd('sword', B.x, B.y); if (--A.n > 0) A.t = 0.6; else bsRest(2.5); }
    }
    else if (A.k === 'kopya') { if (A.t <= 0) { const n = 1 + (B.ph > 2 || S.cfg.diff === 'zor' ? 1 : 0) + (gvHum().length > 2 ? 1 : 0); for (let i = 0; i < n; i++) gvSpawn(B.x, B.y, 120, 700); bsRest(3); } }
    else if (A.t <= 0) bsRest(3.2);
  }
  for (const z of B.hz) {
    z.t -= dt;
    if (z.k === 'igne') { if (z.t <= 0) { emitFx({ t: 'boom', x: r1(z.x), y: r1(z.y), r: 60 }); emitSnd('stone', z.x, z.y); for (const p of T) if (p.alive && dist(p.x, p.y, z.x, z.y) < z.r + 6) bsDmg(p, 26); } }
    else if (z.k === 'bic') { z.x += z.vx * dt; z.y += z.vy * dt; if (rayBlockAt(z.x, z.y)) { z.t = -1; emitFx({ t: 'spark', x: r1(z.x), y: r1(z.y) }); } else for (const p of T) if (!z.ht[p.id] && p.alive && dist(p.x, p.y, z.x, z.y) < PR + 12 && (p.jz || 0) < 40) { z.ht[p.id] = 1; z.t = -1; bsDmg(p, 15); emitSnd('swordhit', p.x, p.y); break; } }
    else { const o = z.r; z.r += 430 * dt; z.ht = z.ht || {}; for (const p of T) { const q = dist(p.x, p.y, z.x, z.y); if (!z.ht[p.id] && p.alive && q >= o - 14 && q <= z.r + 14 && (p.jz || 0) < 11) { z.ht[p.id] = 1; bsDmg(p, 24); impulse(p, (p.x - z.x) / (q || 1) * 330, (p.y - z.y) / (q || 1) * 330, 0.25); } } if (z.r > 900) z.t = -1; }
  }
  B.hz = B.hz.filter(z => z.t > 0);
}
/* saldırı bitti: göğüs açılır, çekirdek korumasız */
function bsRest(op) { const B = S.gv.boss; B.at = null; B.op = Math.max(B.op, op); B.cd = op + [0, 0.7, 0.35, 0.1][B.ph]; emitSnd('puff', B.x, B.y); }
/* ---------- ağ ---------- */
function bsSnap(B) {
  return { x: r1(B.x), y: r1(B.y), h: Math.round(B.h), a: r2(B.a), hp: Math.ceil(B.hp), max: B.max, ph: B.ph, st: B.st, t: r1(B.t), op: r1(B.op), cd: r1(Math.max(0, B.cd)), tg: B.tg, cx: B.cx, cy: B.cy, R: B.R, gone: B.gone ? 1 : 0, sl: r2(B.slash || 0), far: B.far ? 1 : 0, at: B.at ? Object.assign({ k: B.at.k, t: r2(B.at.t), f: r2(B.at.f || 0), n: B.at.n | 0 }, B.at.k === 'tp' ? { x: B.at.x, y: B.at.y, R: B.at.R, w: B.at.w } : {}) : 0,
    hz: B.hz.map(z => [z.k, Math.round(z.x), Math.round(z.y), r2(z.t), r2(z.d || 0), Math.round(z.r), Math.round(z.vx || 0), Math.round(z.vy || 0)]) };
}
function bsApply(d) {
  const V = S.gv, B = V.boss || (V.boss = { x: d.x, y: d.y, h: d.h, a: d.a, hitT: 0, la: '' }), keep = { x: B.x, y: B.y, h: B.h, a: B.a }; Object.assign(B, d, keep); if (dist(B.x, B.y, d.x, d.y) > 260) { B.x = d.x; B.y = d.y; B.a = d.a; } B.nx = d.x; B.ny = d.y; B.nh = d.h; B.na = d.a; B.slash = d.sl; B.at = d.at || null; if (B.at) B.at.ht = {};
  B.hz = (d.hz || []).map(z => ({ k: z[0], x: z[1], y: z[2], t: z[3], d: z[4], r: z[5], vx: z[6], vy: z[7], ht: {} }));
}
function bsClientTick(dt) {
  const B = S.gv.boss, q = Math.min(1, dt * 14); if (B.nx !== undefined) { B.x += (B.nx - B.x) * q; B.y += (B.ny - B.y) * q; B.h += (B.nh - B.h) * q; B.a += angDiff(B.a, B.na) * Math.min(1, dt * 20); }
  B.t += dt; B.op = Math.max(0, B.op - dt); B.hitT = Math.max(0, (B.hitT || 0) - dt); B.slash = Math.max(0, (B.slash || 0) - dt); if (B.at) { B.at.t -= dt; if (B.at.f > 0) B.at.f -= dt; } for (const z of B.hz) { z.t -= dt; if (z.k === 'sok') z.r += 430 * dt; else if (z.k === 'bic') { z.x += z.vx * dt; z.y += z.vy * dt; } }
}
