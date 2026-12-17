/* =====================================================================
   03s · SONLAR (kayıt) ve BÜYÜK FİNAL (görev mantığı). Sinematikler ve SONLAR ekranı 08zd.
   · ENDS: 1 SON KOPYA (03p) · 2 SON DÜDÜK (03r) · 3 8. KAMERA · 4 YILDIZ YAĞMURU · 5 SON ŞARKI (üçü 03t, her biri ayrı görev) · 6 BÜYÜK FİNAL.
   · Kayıt: spk_gv.e {1: 1, …} + her sonun unvanı (hesapla taşınır). Bir son görülünce ana menüde SONLAR düğmesi çıkar, beşi tamamlanınca 6 açılır.
   · BÜYÜK FİNAL (V.gf, cfg.gf; mod 'gv6'): UZAY ÜSSÜ. Beş hikâyeden kısa birer parça + oradan tanıdığın kişi: 0. evrede V.q.fp 0 üç kopyayı uyandır (ilk ajan) ·
     1 kameraların kutusu (12 numara) · 2 ezgi kilidi (Spiker) · 3 meteor dalgası (Teknisyen) → 1. evre Hakem'in düdüğüyle Sessizler'i çağır →
     4 CERRAH'IN KOPYASI (03q; herkes yardım eder: gfHelp) → 5 konuşma → 6 çekirdeği birlikte söndür → gvFinish.
     Dost kopyalar: takım 0 botları m0–m2 (gfAlly). Host yürütür; Sessizler / Hakem dwSnap ile, 03t motorlarının durumu V.q ile gider.
   ===================================================================== */
const ENDS = [null,
  { t: 'sonkopya', s: 1, n: ['SON KOPYA', 'THE LAST COPY'], d: ['Cerrah’ı yendin, dört bin yedi yüz on iki kişi Dünya’ya döndü.', 'You beat the Surgeon, and four thousand seven hundred and twelve people went home to Earth.'], h: ['İstasyonda, planlarda olmayan bir kapı var.', 'There is a door on the station that is not on the plans.'], c: ['Herkes evinde.', 'Everyone is home.'] },
  { t: 'sondudug', s: 2, n: ['SON DÜDÜK', 'THE LAST WHISTLE'], d: ['Hakem’in son düdüğünü çaldın. İki takım da kazandı.', 'You blew the Referee’s last whistle. Both teams won.'], h: ['Yüzlerce kapı duvara açılır. Tapınakta biri aşağı iniyor.', 'Hundreds of doors open onto a wall. One in the temple leads down.'], c: ['Kimse yalnız kalmadı.', 'Nobody was left alone.'] },
  { t: 'sekiz', s: 3, n: ['8. KAMERA', 'CAMERA EIGHT'], d: ['Seni izleyeni buldun. 12 numara ilk kez oynadı.', 'You found the one who was watching. Number 12 played for the first time.'], h: ['Kamera odasında bütün kameralara bak. Saymayı unutma: kaç tane vardı?', 'Look through every camera in the camera room. Keep counting: how many were there?'], c: ['Artık izleyen yok, oynayan var.', 'No more watching. Only playing.'] },
  { t: 'yildiz', s: 4, n: ['YILDIZ YAĞMURU', 'METEOR SHOWER'], d: ['Kırk yıllık rekoru kırdın, sonra gerçek meteorları durdurdun.', 'You broke a forty-year-old record, then stopped the real meteors.'], h: ['İstasyondaki METEOR makinesinde kırk yıldır kimsenin geçemediği bir rekor duruyor: 1000.', 'On the station’s METEOR machine there is a record nobody has beaten in forty years: 1000.'], c: ['Rekor artık gerçek.', 'The record is real now.'] },
  { t: 'sonsarki', s: 5, n: ['SON ŞARKI', 'THE LAST SONG'], d: ['Kırık plağı tamamladın. On iki harita aynı anda dans etti.', 'You completed the broken record. Twelve maps danced at the same time.'], h: ['Doğuştaki hoparlörün yanına git ve dinle. Bir kereden fazla.', 'Go to the speaker at your spawn and listen. More than once.'], c: ['Şarkı bitti. Kimse susmadı.', 'The song ended. Nobody went quiet.'] },
  { t: 'sonraunt', s: 6, n: ['BÜYÜK FİNAL', 'GRAND FINALE'], d: ['Tanıdığın herkesi çağırdın, çekirdeği birlikte söndürdünüz.', 'You called everyone you know, and together you put out the core.'], h: ['Beş sonu da gör.', 'See all five endings.'], c: ['Herkes burada.', 'Everyone is here.'] }
];
function endRec(R) { if (!R.e || typeof R.e !== 'object') { R.e = {}; if ((R.n | 0) > 0) R.e[1] = 1; if (R.s2 && (R.s2.n | 0) > 0) R.e[2] = 1; } return R.e; } // eski kayıt: iki son da sayılır
function endHas(i, R) { return !!endRec(R || gvRec())[i] || profHas('t', ENDS[i].t); }
function endCount() { const R = gvRec(); let n = 0; for (let i = 1; i <= 5; i++) if (endHas(i, R)) n++; return n; }
const endAll = () => endCount() >= 5;
/* SONLAR numarası → gvStart türü */
const endK = e => [0, 0, 1, 3, 4, 5, 2][e];

/* ---------- BÜYÜK FİNAL ---------- */
const GF_N = ['CERRAH’IN KOPYASI', 'THE SURGEON’S COPY'];
const GF_SAY = {
  go: ['Geldin. Kopya makinesi patlarken son bir kopya daha çıkarmış: Cerrah’ın kendisi. Raunt 40.001’i başlatmak istiyor.', 'You came. As it blew up, the copy machine made one last copy: the Surgeon himself. He wants to start round 40,001.'],
  go2: ['Onu tek başına yenemezsin. Ama bu yolda çok kişi tanıdın. Önce kapsüllerdeki kopyaları uyandır: bu kez senin yanında dövüşecekler.', 'You cannot beat him alone. But you met a lot of people on the way. Wake the copies in the capsules first: this time they will fight on your side.'],
  c0: ['Biri uyandı. “Yine mi ben?” dedi. Evet. Ama bu kez aynı taraftasınız.', 'One is awake. “Me again?” he said. Yes. But this time you are on the same side.'],
  c1: ['İkincisi de ayakta. Üçünüz yan yana yürüyünce kimin asıl olduğunu kimse sormuyor.', 'The second one is up. When you walk side by side, nobody asks who the original is.'],
  c2: ['Hepsi uyandı. Sırada güvenlik var. Orada seni tanıyan biri nöbet tutuyor.', 'They are all awake. Security is next. Someone who knows you is on watch there.'],
  k1: ['Ben 12 numara. Bütün kameralar bende, şu dördü hariç: onları makine yönetiyor. Kutuyu kapat, gerisi bende.', 'Number 12 here. Every camera is mine except these four: the machine runs them. Shut down the box and leave the rest to me.'],
  k2: ['Hepsi bende. Seni görüyorum. Bu kez iyi anlamda.', 'They are all mine now. I can see you. In a good way this time.'],
  d1: ['Spiker konuşuyor! Bu kapının kilidi bir şarkı. Tabii ki bir şarkı! Dinle, sonra çal.', 'This is the Announcer! The lock on this door is a song. Of course it is a song! Listen, then play it.'],
  d2: ['Açıldı! Ritim duygun gelişmiş.', 'It is open! Your sense of rhythm has improved.'],
  t1: ['OYUNCU 1, yukarı bak! Makine gökyüzünü üstümüze indiriyor. İki kapsülde dostların uyuyor, onları koru!', 'PLAYER 1, look up! The machine is bringing the sky down on us. Friends of yours are asleep in two capsules, protect them!'],
  t2: ['Tertemiz! Bu kez jeton bile istemedim.', 'All clear! I did not even ask for a coin this time.'],
  c3: ['Şimdi makinenin yanına git. Orada eski bir hakem bekliyor.', 'Now go to the machine. An old referee is waiting there.'],
  tx: ['Kapsüller dayanmadı! Bir daha!', 'The capsules did not hold! Again!'],
  hk: ['DUR! … Alışkanlık. Bu maçı bitirmeye geldim. Düdük sende kalsın, {0}: onlar benim düdüğüme değil, seninkine gelir.', 'STOP! … Old habit. I came to end this match. Keep the whistle, {0}: they will not come for mine, they will come for yours.'],
  se: ['Duydular. Sessizler bu kez maçı bırakmıyor.', 'They heard you. This time the Silent Ones are not leaving the match.'],
  bgate: ['O geliyor. Herkes yerine!', 'He is coming. Everyone, to your places!'],
  bin: ['Her şeyin bir kopyası olur. Benim de. Raunt 40.001 başlıyor.', 'Everything has a copy. So do I. Round 40,001 begins.'],
  bp2: ['Siz benim hastalarımsınız! Neden ona yardım ediyorsunuz?!', 'You are my patients! Why are you helping him?!'],
  bh2: ['Kaçmıyorlar, gördün mü? Çekirdeği açılınca hep birlikte vurun!', 'They are not running, do you see? When his core opens, shoot together!'],
  bp3: ['Hep birlikte mi?! Bu… bu reçetede yok!', 'All of you together?! That… that is not in the prescription!'],
  bh3: ['Son evre. Bu kez ben de buradayım. Hepimiz buradayız.', 'Last phase. This time I am here too. We are all here.'],
  bdie: ['Kopyanın… kopyası… yokmuş…', 'A copy… has no… copy…'],
  e1: ['Bitti. Bu kez gerçekten bitti.', 'It is over. This time it is really over.', 1],
  e2: ['Skor tablosuna baktım. Yazacak bir şey bulamadım. Galiba iyi bir şey bu.', 'I looked at the scoreboard and found nothing to write. I think that is a good thing.', 1],
  e3: ['Çekirdek hâlâ atıyor, {0}. Onu hep tek başına birileri taşıdı. Gel, bu kez birlikte söndürelim.', 'The core is still beating, {0}. It was always carried by someone alone. Come, let us put it out together this time.', 1]
};
const GF_PART = [null, [['KAMERALARI DEVRET', 'HAND OVER THE CAMERAS'], ['Kutuyu kapat: {0} tuşunu basılı tut. Işık konilerine yakalanırsan alarm kopyaları uyandırır.', 'Shut down the box: hold {0}. If a light cone catches you, the alarm wakes some copies.']], [['ŞARKILI KİLİT', 'THE SINGING LOCK'], ['Hoparlörlerin arasına gir. Dinle, sonra {0} tuşuyla aynı sırayı çal.', 'Step between the speakers. Listen, then play the same order with {0}.']], [['KAPSÜLLERİ KORU', 'PROTECT THE CAPSULES'], ['Kapsüllerin yanına git ve gökten düşen meteorları vur.', 'Go to the capsules and shoot the meteors falling from the sky.']]];
const GF_OBJ = { 0: [['KOPYALARI UYANDIR', 'WAKE THE COPIES'], ['Üç kapsülü bul, {0} tuşunu basılı tut. Uyanan kopya senin yanında dövüşür.', 'Find the three capsules and hold {0}. Every copy you wake fights on your side.']], 1: [['SESSİZLER’İ ÇAĞIR', 'CALL THE SILENT ONES'], ['Hakem makinenin yanında bekliyor. Yanında {0} tuşunu basılı tutup düdüğü çal.', 'The Referee is waiting by the machine. Stand next to it and hold {0} to blow the whistle.']], 4: [['CERRAH’IN KOPYASINI YEN', 'DEFEAT THE SURGEON’S COPY'], ['Dostların yardım edecek. Çekirdeği açılınca ateş et.', 'Your friends will help. Shoot when his core opens.']], 5: [['DİNLE', 'LISTEN'], ['Herkes burada.', 'Everyone is here.']], 6: [['ÇEKİRDEĞİ SÖNDÜR', 'PUT OUT THE CORE'], ['Çekirdeğin yanına git, {0} tuşunu basılı tut. Bu kez hep birlikte.', 'Go to the core and hold {0}. All together this time.']] };
/* dost kopya mı (uyandırılana kadar kapsülünde) */
function gfAlly(p) { return !!(S && S.gv && S.gv.gf && p.isBot && /^m[0-2]$/.test(p.id)); }
function gfRoster(H) { return [0, 1, 2].map(i => { const q = H[i % H.length]; return { id: 'm' + i, name: q.name, team: 0, agent: q.agent, bot: true, cos: q.cos }; }); }
/* görevin çapası: adamın durduğu yer, patronun ineceği çevre */
function gvAnchor() { const V = S.gv; return V.gf ? (V.st >= 5 && V.P.cz) || V.P.mac : V.P.gate; }
function gfCreate() { const V = S.gv, P = V.P, F = qFar([P.gate, P.mac].concat(P.core), 3, { cap: 1400, clr: 80 }); P.box = [F[0]]; P.cm = qCamsAt(F[0], 0, S.cfg.diff === 'kolay' ? 2 : S.cfg.diff === 'zor' ? 4 : 3, { d0: 190, d1: 440 }); qMelPads(F[1]); P.c = F[2]; P.dm = [0, 1].map(i => qStand(P.c.x, P.c.y, 130, i * Math.PI + 0.5)); V.X = {}; V.q = { fp: 0, off: 0, su: {}, ml: null, mt: [], dh: [100, 100], lf: 0, rs: 0, w: 9, sc: 0 }; Object.assign(V, { E: [], df: 0, cp: 0, fg: 0, pz: null, ln: 0, hk: null, wc: 0, hw: 15, sw: 26, tw: 34, bw: 20, wv: 12 }); S.players.forEach(p => { if (gfAlly(p)) { p.base = p.name; p.alive = false; p.hp = 0; } }); gvSay(['G.go', 'G.go2']); }
const gfHoldT = () => ({ 0: 2, 1: 2.6, 6: 4 })[S.gv.st] || 0;
function gfMarksI() { const V = S.gv; const q = V.q, fp = q ? q.fp : 0; if (V.st === 0) return fp === 1 ? [[V.P.box[0], 0, 90]] : fp === 2 ? q.ml ? [] : [[V.P.sg, -1]] : fp === 3 ? [[V.P.c, -1]] : V.P.core.map((c, i) => [c, i, 96]).filter(q => !V.got[q[1]]); if (V.st === 1) return V.wc ? [] : [[V.P.mac, 0, 150]]; if (V.st === 4) return V.boss ? [[V.boss, -1]] : []; if (V.st === 6 && V.P.cz) return [[V.P.cz, 0, 130]]; return []; }
/* yere yakın boş nokta (Hakem, Sessizler) */
function gfSpot(x, y, r, a0) { for (let k = 0; k < 16; k++) { const a = a0 + (k & 1 ? -1 : 1) * Math.ceil(k / 2) * 0.4, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r; if (!circleHits(X, Y, 20)) return { x: X, y: Y }; } return { x, y }; }
function gfE(x, y, a, st) { const V = S.gv; V.E.push({ i: ++V.kc, x, y, a, st, t: 9, hp: 99, cd: 0, w: 0, pt: 0, path: null }); emitFx({ t: 'rebirth', x: r1(x), y: r1(y), x2: r1(x), y2: r1(y) }); }
function gfRing(x, y, r, n, st) { S.gv.E = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, q = gfSpot(x, y, r, a); gfE(q.x, q.y, Math.atan2(y - q.y, x - q.x), st); } }
function gfTick(dt, H, any) {
  const V = S.gv, hard = S.cfg.diff === 'zor' ? 1 : S.cfg.diff === 'kolay' ? -1 : 0, ex = Math.max(0, gvHum().length - 1), alive = gvFoes().length;
  V.ct += dt; const q = V.q, P = V.P, X = V.X || (V.X = {});
  if (V.st === 0) {
    if (q.fp === 0) P.core.forEach((c, i) => { if (!V.got[i] && !V.guard[i] && any(c, 1900)) { V.guard[i] = 1; for (let k = 0; k < 2 + hard + ex; k++) gvSpawn(c.x, c.y, 60, 620); } }); if (q.fp < 3 && (V.wv -= dt) <= 0) { V.wv = 24 - hard * 3; const p = pick(H); if (alive < 2 + hard + ex) gvSpawn(p.x, p.y, 700, 2200); }
    if (q.fp === 0) { const i = gvHoldTick(dt); if (i >= 0) { const c = P.core[i], n = V.got.reduce((a, b) => a + b, 0); V.got[i] = 1; V.hs[i] = 0; gvHeal(); emitSnd('ult', c.x, c.y); gfWake(i, c); gvSay('G.c' + n); if (n >= 2) gfPart(1); } }
    else if (q.fp === 1) { qCamTick(dt, H); if (!X.a && any(P.box[0], 800)) { X.a = 1; gvSay('G.k1', { b: 6, c: 1 }); } if (gvHoldTick(dt) >= 0) { q.off = 31; q.su = {}; emitSnd('zap', P.box[0].x, P.box[0].y); gvHeal(); gvSay('G.k2', { b: 6, c: 1 }); gfPart(2); } }
    else if (q.fp === 2) { if (!q.ml && !X.b && any(P.sg, 240)) { X.b = 1; gvSay('G.d1', { b: 5, c: 1 }); qMelStart([4]); } else if (qMelTick(dt, H)) { gvHeal(); gvSay('G.d2', { b: 5, c: 1 }); gfPart(3); } }
    else if (!X.c) { if (any(P.c, 340)) { X.c = 1; gvDropFoes(); qMetWave(9); q.rs = 2.5; gvSay('G.t1', { b: 4, c: 1 }); } }
    else { const done = qMetTick(dt, H); for (const p of H) { const a = p.ammo[p.primary]; if (a && a.mag + a.res < 12 && S.time > (p._rf || 0)) { p._rf = S.time + 5; gvArm(p); gvFx({ f: 'am', id: p.id }); } } if (X.fail) { X.fail = 0; q.mt = []; q.dh = [100, 100]; qMetWave(9); q.rs = 3.5; gvFx({ f: 'qr' }); gvSay('G.tx', { b: 4, c: 1 }); }
      else if (done) { gvHeal(true); gvSay('G.t2', { b: 4, c: 1 }); gvSay('G.c3'); V.st = 1; V.hs = [0, 0, 0]; const m = P.mac, z = gfSpot(m.x, m.y, 120, Math.PI / 2 + 0.7); V.hk = { x: z.x, y: z.y, h: 0, a: 0, st: 'down', t: 0, hp: 1, ta: 0, n: 0 }; } }
  } else if (V.st === 1) {
    const m = gvNear(V.hk.x, V.hk.y); if (m) V.hk.a += angDiff(V.hk.a, Math.atan2(m.y - V.hk.y, m.x - V.hk.x)) * Math.min(1, dt * 3); if (!V.ln && any(V.hk, 520)) { V.ln = 1; gvDropFoes(); gvSay('G.hk', { b: 2, c: 1 }); }
    if (V.wc) { if ((V.wc -= dt) <= 0) { V.wc = 0; V.E = []; gvStage(4); } } else if (gvHoldTick(dt) >= 0) { V.wc = 5.5; gvFx({ f: 'lw' }); gvFx({ f: 'sh', v: 8 }); gfRing(V.P.mac.x, V.P.mac.y, 210, 8, 'i'); gvSay('G.se', { c: 1 }); }
  } else if (V.st === 4) { bsTick(dt); if (V.st === 4) gfHelp(dt); }
  else if (V.st === 5) { for (const p of H) p.hp = 100; if (!SUB.cur && !SUB.q.length) { V.st = 6; V.hs = [0, 0, 0]; } }
  else if (V.st === 6 && gvHoldTick(dt) >= 0) { gvFx({ f: 'st' }); gvFinish(); }
}
/* 0. evrenin parçaları: 0 kopyalar · 1 kameralar · 2 ezgi · 3 meteorlar */
function gfPart(i) { const V = S.gv; V.q.fp = i; V.hs = [0, 0, 0]; V.q.su = {}; }
/* Cerrah'ın çekirdeği düştüğü yerde kalır */
function gfCore() { const V = S.gv; V.P = Object.assign({}, V.P, { cz: { x: Math.round(V.boss.x), y: Math.round(V.boss.y) } }); }
/* kapsüldeki kopya uyanır: takımına katılır */
function gfWake(i, c) { const p = S.pmap['m' + i]; if (!p) return; const q = gfSpot(c.x, c.y, 60, i * 2); S.gv.kc++; p.name = (p.base || p.name) + ' #' + (40001 - i * 7); gvPlace(p, q.x, q.y); gvArm(p); p.ctrl = 'bot'; p.ai = newAI(p); p.ai.buyDone = true; p.prot = S.time + 2; emitFx({ t: 'rebirth', x: r1(q.x), y: r1(q.y), x2: r1(q.x), y2: r1(q.y) }); }
/* dost kopyalar Cerrah'a ateş eder (gvSim: bot düşüncesinden hemen sonra) */
function gfAim() {
  const V = S.gv, B = V.boss; if (V.st !== 4 || !B || B.st !== 'f' && B.st !== 'stun') return; for (const p of S.players) { if (!gfAlly(p) || !p.alive || (p.ai && p.ai.target)) continue; const d = dist(p.x, p.y, B.x, B.y); if (d > 1500 || !losClear(p.x, p.y, B.x, B.y)) continue;
    p.ang = p.input.ang = Math.atan2(B.y - p.y, B.x - p.x); p.pitch = p.input.pitch = Math.atan2(B.h + (B.op > 0 ? 142 : 90) - eyeOf(p), d); p.input.fire = (S.time * 0.8 + p.id.charCodeAt(1) * 0.37) % 1 < 0.5; if (d < 260) { p.input.mvx = -Math.cos(p.ang); p.input.mvy = -Math.sin(p.ang); } }
}
/* yardım: 12 numara ışınlanmayı iptal eder · Teknisyen meteor düşürür · Spiker'in bası sersemletir · Hakem faul çalar (saldırı iptal, çekirdek açılır) · Sessizler tutar (kıpırdayamaz, çekirdek açık) */
function gfHelp(dt) {
  const V = S.gv, B = V.boss, K = V.hk; if (!B || !K) return; if (B.st !== 'f') { if (B.st !== 'stun' && V.E.length) V.E = []; return; }
  if (!K.ok || dist(K.x, K.y, B.cx, B.cy) > 1200) { const q = gfSpot(B.cx, B.cy, Math.min(B.R, 330), rand(0, TAU)); K.x = q.x; K.y = q.y; K.ok = 1; emitFx({ t: 'rebirth', x: r1(q.x), y: r1(q.y), x2: r1(q.x), y2: r1(q.y) }); } K.a += angDiff(K.a, Math.atan2(B.y - K.y, B.x - K.x)) * Math.min(1, dt * 4); if (K.st === 'up' && (K.t -= dt) <= 0) K.st = 'down';
  if (B.grab > 0) { B.grab -= dt; B.op = Math.max(B.op, 0.3); for (const e of V.E) e.a = Math.atan2(B.y - e.y, B.x - e.x); if (B.grab <= 0) { for (const e of V.E) emitFx({ t: 'rebirth', x: r1(e.x), y: r1(e.y), x2: r1(e.x), y2: r1(e.y) }); V.E = []; B.cd = 1; } return; }
  for (const k of ['hw', 'sw', 'tw', 'bw']) V[k] = (typeof V[k] === 'number' ? V[k] : rand(8, 22)) - dt; // (yeni host'ta yeniden kurulur)
  const tp = B.at && B.at.k === 'tp';
  if (tp && B.at.w && B.at.t < 0.5 && !B.at.see) { B.at.see = 1; if (Math.random() < 0.6) { B.at = null; bsRest(3); gvFx({ f: 'g12' }); return; } }
  if (V.tw <= 0 && !tp && !B.far) { V.tw = 33 + rand(0, 8); gvFx({ f: 'gme', x: r1(B.x), y: r1(B.y) }); emitFx({ t: 'boom', x: r1(B.x), y: r1(B.y), r: 300 }); emitSnd('bigboom', B.x, B.y); gvFx({ f: 'sh', v: 9 }); bsHurt(B.max * 0.035, true, null); if (B.st !== 'f') return; }
  if (V.bw <= 0 && B.at && !tp) { V.bw = 29 + rand(0, 8); B.at = null; B.hz = []; bsRest(3.2); gvFx({ f: 'gba', x: r1(B.x), y: r1(B.y) }); return; }
  if (V.hw <= 0 && B.at && !tp && B.at.t < 0.6) { V.hw = 21 + rand(0, 5); B.at = null; B.hz = []; bsRest(3.4); K.st = 'up'; K.t = K.t0 = 1.6; gvFx({ f: 'fo' }); }
  else if (V.sw <= 0 && !B.at && !B.far) { V.sw = 27 + rand(0, 6); B.grab = 4; B.hz = []; gfRing(B.x, B.y, BS_R + 22, 7, 'c'); gvFx({ f: 'gr', x: r1(B.x), y: r1(B.y) }); }
}
/* efektler (her cihazda) */
function gfFxEv(ev) {
  if (ev.f === 'fo') { stSnd('whistle', 0.8); showMsg(L2('HAKEM: FAUL!', 'REFEREE: FOUL!'), L2('Saldırı iptal. ŞİMDİ ATEŞ ET!', 'Attack cancelled. SHOOT NOW!'), PAL.gold, 1.8); }
  else if (ev.f === 'gr') { AU.play('moan', ev.x, ev.y, 1); showMsg(L2('SESSİZLER ONU TUTTU!', 'THE SILENT ONES ARE HOLDING HIM!'), L2('Çekirdek açık. HEP BİRLİKTE!', 'The core is open. ALL TOGETHER!'), PAL.teal, 1.8); }
  else if (ev.f === 'g12') { stSnd('rewind', 0.5); showMsg(L2('12 NUMARA: SENİ GÖRÜYORUM!', 'NUMBER 12: I CAN SEE YOU!'), L2('Işınlanamadı. ATEŞ ET!', 'He could not teleport. SHOOT!'), '#7fe9ff', 1.8); }
  else if (ev.f === 'gme') { const V = S.gv; V.gm = { x: ev.x, y: ev.y, t: performance.now() }; showMsg(L2('TEKNİSYEN: REKOR DENEMESİ!', 'TECHNICIAN: HIGH SCORE!'), L2('Meteor tam üstüne düştü!', 'A meteor hit him dead on!'), '#ffb13e', 1.8); }
  else if (ev.f === 'gba') { for (let i = 0; i < 4; i++) setTimeout(() => qFxNote(i, 1), i * 130); AU.play('bigboom', ev.x, ev.y, 0.7); showMsg(L2('SPİKER: BAS GELİYOR!', 'ANNOUNCER: HERE COMES THE BASS!'), L2('Sersemledi. ATEŞ ET!', 'He is dazed. SHOOT!'), '#9dff8a', 1.8); }
  else return false; return true;
}
/* çizim (07w gvDrawWorld'den) */
function gfDraw(t) {
  const V = S.gv, P = V.P, add = { add: true, lit: 0 }, gl = { lit: 0 }; if (!GLX.meshes.hkBody) hkMesh(); for (const e of V.E || []) slDraw(e, t); if (V.hk && V.st > 0) hkDraw(V.hk, t, 5);
  P.core.forEach((c, i) => { const got = V.got[i]; Q('cyl', c.x, 8, c.y, 0, 0, 66, 16, 66, [0.22, 0.24, 0.28, 1]); Q('cyl', c.x, 116, c.y, 0, 0, 60, 10, 60, [0.22, 0.24, 0.28, 1]); Q('cyl', c.x, 64, c.y, 0, 0, 54, 96, 54, got ? [0.3, 0.4, 0.5, 0.06] : [0.35, 0.8, 1, 0.2 + 0.05 * Math.sin(t * 3 + i)], add); if (got) return; const p = gvDummy(4 + i); p.x = c.x; p.y = c.y; p.ang = t * 0.15 + i * 2; p.jz = 20 + Math.sin(t * 1.3 + i) * 3; drawCharacter(p, 'ally', 1, false, t * 0.2 + i); });
  if (V.st === 5 || V.st === 6) endCoreDraw(P.cz, t, 1); qgDraw(t); if (V.st > 4 && P.cz) [4, 5, 6].forEach((k, i) => { const z = V['np' + k] || (V['np' + k] = gfSpot(P.cz.x, P.cz.y, 150, 3.4 + i * 0.6)); qNpc(k, z.x, z.y, Math.atan2(P.cz.y - z.y, P.cz.x - z.x), t); });
}
/* yerdeki çekirdek: atan kalp */
function endCoreDraw(z, t, big) { if (!z) return; const b = Math.pow(Math.max(0, Math.sin(t * 3.2)), 8), k = 0.65 + 0.5 * b, add = { add: true, lit: 0 }, h = 26 + (big ? 10 : 0); Q('sphere', z.x, h, z.y, t * 0.4, 0, 20 + 5 * b, 23 + 5 * b, 20 + 5 * b, [1 * k, 0.16 * k, 0.12 * k, 1], { lit: 0 }); Q('sphere', z.x, h, z.y, 0, 0, 46 + 30 * b, 46 + 30 * b, 46 + 30 * b, [1, 0.2, 0.14, 0.16 + 0.2 * b], add); Q('disc', z.x, 1.8, z.y, 0, 0, 170 + 60 * b, 1, 170 + 60 * b, [1, 0.15, 0.1, 0.16 + 0.14 * b], add); for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.5; Q('box', z.x + Math.cos(a) * 17, 8, z.y + Math.sin(a) * 17, -a, 0.5, 22, 5, 7, [0.75, 0.78, 0.8, 1]); } if (big) Q('cyl', z.x, 170, z.y, 0, 0, 12, 340, 12, [1, 0.3, 0.2, 0.2], add); }
