/* =====================================================================
   03s · SONLAR (mantık): 5 son + BÜYÜK FİNAL (sinematikler ve SONLAR ekranı 08zd)
   · ENDS: 1 SON KOPYA (geçitten geç) · 2 SON DÜDÜK (düdüğü çal) · 3 İKİ KİŞİLİK KAPSÜL (hikâye 1, 6. evre: geçide girmeden adamın yanında KULLAN) ·
     4 RAUNT 40.001 (aynı evrede Cerrah'ın düştüğü yerdeki çekirdeği al: kötü son) · 5 KİMSE GERİDE KALMADI (hikâye 2, 5. evre: düdüğü çalmadan
     Hakem'e Sessizler'i sor, düdüğü depoya götür, onların arasında çal) · 6 BÜYÜK FİNAL (ilk beşi görülünce açılır).
   · Kayıt: spk_gv.e {1: 1, …} + her sonun unvanı (hesapla taşınır). Bir son görülünce ana menüde SONLAR düğmesi çıkar.
   · BÜYÜK FİNAL (V.gf, cfg.gf; mod kimliği yalnızca ayarlarda 'gv3'): UZAY ÜSSÜ. Evreler 03p ile aynı sayılar: 0 üç kapsülden dost kopya uyandır →
     1 Hakem'in düdüğüyle Sessizler'i çağır → 4 YENİ CERRAH (03q; dostların yardım eder: kopyalar ateş eder, Hakem "FAUL" der, Sessizler tutar) →
     5 konuşma → 6 çekirdeği birlikte söndür → gvFinish. Dost kopyalar: takım 0 botları m0–m2 (gfAlly). Host yürütür; E / hk dwSnap ile gider.
   ===================================================================== */
const ENDS = [null,
  { t: 'sonkopya', s: 1, n: ['SON KOPYA', 'THE LAST COPY'], d: ['Geçitten geçtin. Dört bin yedi yüz on iki kişi Dünya’ya döndü.', 'You walked through the gate. Four thousand seven hundred and twelve people went home to Earth.'], h: ['İstasyonda planlarda olmayan bir kapı var.', 'There is a door on the station that is not on the plans.'], c: ['Herkes evinde.', 'Everyone is home.'] },
  { t: 'sondudug', s: 2, n: ['SON DÜDÜK', 'THE LAST WHISTLE'], d: ['Son düdüğü çaldın. İki takım da kazandı.', 'You blew the last whistle. Both teams won.'], h: ['Yüzlerce kapı duvara açılır. Tapınakta biri aşağı iniyor.', 'Hundreds of doors open onto a wall. One in the temple leads down.'], c: ['Kimse yalnız kalmadı.', 'Nobody was left alone.'] },
  { t: 'yoldas', s: 1, n: ['İKİ KİŞİLİK KAPSÜL', 'A CAPSULE FOR TWO'], d: ['İlk ajanı karanlıkta bırakmadın. Eve iki kişi döndünüz.', 'You did not leave the first agent in the dark. Two of you went home.'], h: ['Geçit açıkken hemen gitme. Işıkları kapatacak olan kim?', 'When the gate is open, do not leave at once. Who will turn off the lights?'], c: ['İkinizin de adı listedeydi.', 'Both your names were on the list.'] },
  { t: 'yenicerrah', s: 1, n: ['RAUNT 40.001', 'ROUND 40,001'], d: ['Cerrah’ın çekirdeğini aldın. Makine yeni doktorunu buldu.', 'You took the Surgeon’s core. The machine found its new doctor.'], h: ['Cerrah düştüğü yerde bir şey bıraktı. Almak istemezsin.', 'The Surgeon left something where he fell. You do not want to take it.'], c: ['Kimse taburcu değil.', 'Nobody is discharged.'] },
  { t: 'geridonen', s: 2, n: ['KİMSE GERİDE KALMADI', 'NOBODY LEFT BEHIND'], d: ['Düdüğü Sessizler’in arasında çaldın. Hepsi maçına döndü.', 'You blew the whistle among the Silent Ones. They all went back to their match.'], h: ['Son düdüğü hemen çalma. Önce Hakem’e yarım bırakanları sor.', 'Do not blow the last whistle yet. Ask the Referee about the ones who quit.'], c: ['Kimse geride kalmadı.', 'Nobody was left behind.'] },
  { t: 'sonraunt', s: 3, n: ['BÜYÜK FİNAL', 'GRAND FINALE'], d: ['Herkesi çağırdın, çekirdeği birlikte söndürdünüz.', 'You called everyone, and together you put out the core.'], h: ['Beş sonu da gör.', 'See all five endings.'], c: ['Herkes burada.', 'Everyone is here.'] }
];
function endRec(R) { if (!R.e || typeof R.e !== 'object') { R.e = {}; if ((R.n | 0) > 0) R.e[1] = 1; if (R.s2 && (R.s2.n | 0) > 0) R.e[2] = 1; } return R.e; } // eski kayıt: iki son da sayılır
function endHas(i, R) { return !!endRec(R || gvRec())[i] || profHas('t', ENDS[i].t); }
function endCount() { const R = gvRec(); let n = 0; for (let i = 1; i <= 5; i++) if (endHas(i, R)) n++; return n; }
const endAll = () => endCount() >= 5;

/* ---------- HİKÂYE 1 ve 2'nin yan yolları ---------- */
/* Cerrah'ın çekirdeği: düştüğü yerde kalır (geçidin dibine düştüyse biraz ötede) */
function endCore() {
  const V = S.gv, B = V.boss, g = V.P.gate; let z = { x: B.x, y: B.y }; if (!V.gf && dist(z.x, z.y, g.x, g.y) < 260) { let bs = -1; for (const q of mapSpots()) { const d = dist(q.x, q.y, g.x, g.y); if (d < 270 || d > 620 || !losClear(q.x, q.y, g.x, g.y)) continue; const s = -Math.abs(d - 340); if (bs === -1 || s > bs) { bs = s; z = { x: q.x, y: q.y }; } } }
  V.P = Object.assign({}, V.P, { cz: { x: Math.round(z.x), y: Math.round(z.y) } });
}
/* işaretler: [yer, sıra, yarıçap, yan yol mu (ok ve küçük haritada gösterilmez)] */
function endMarksI() { const V = S.gv, L = [[V.P.gate, -1]]; if (V.st === 6) { L.push([gvMan(), 0, 76, 1]); if (V.P.cz) L.push([V.P.cz, 1, 90, 1]); } return L; }
/* yan yolların sözleri (host, her 0,2 sn) */
function endNear(H) {
  const V = S.gv, M = V.sm || (V.sm = {}); if (!M.a && H.some(p => dist(p.x, p.y, gvMan().x, gvMan().y) < 130)) { M.a = 1; gvSay('S.m6', { c: 1 }); } if (!M.b && V.P.cz && H.some(p => dist(p.x, p.y, V.P.cz.x, V.P.cz.y) < 240)) { M.b = 1; gvSay('S.k6', { c: 1 }); }
}
/* işaretin yanındaki yazı: [işaret sırası] → metin */
function endPrompt(i) {
  const V = S.gv; if (V.gf) return V.st === 0 ? L2('KOPYAYI UYANDIR', 'WAKE THE COPY') : V.st === 1 ? L2('DÜDÜĞÜ ÇAL', 'BLOW THE WHISTLE') : L2('BİRLİKTE SÖNDÜRÜN', 'PUT IT OUT TOGETHER');
  if (V.s2) return V.st !== 5 ? '' : i === 1 ? L2('SESSİZLER’İ SOR', 'ASK ABOUT THE SILENT ONES') : i === 2 ? L2('DÜDÜĞÜ BURADA ÇAL', 'BLOW THE WHISTLE HERE') : L2('SON DÜDÜĞÜ ÇAL', 'BLOW THE LAST WHISTLE');
  return V.st !== 6 ? '' : i === 0 ? L2('ELİNİ UZAT: BİRLİKTE GİDİN', 'HOLD OUT YOUR HAND: GO TOGETHER') : L2('ÇEKİRDEĞİ AL', 'TAKE THE CORE');
}
/* hikâye 2, 5. evre: 0 düdük · 1 Hakem'e sor · 2 depoda çal */
function dwWhMarks() { const V = S.gv, P = V.P; if (V.wc) return [[P.sz, 2, 130]]; return [[P.wh, 0]].concat(V.hk ? [[V.hk, 1, 110, 1]] : []); }
function dwAsk() {
  const V = S.gv; V.wc = 1; V.hs = [0, 0, 0]; gvSay(['D.z1', 'D.z2'], { b: 2, c: 1 }); emitSnd('orb', V.P.wh.x, V.P.wh.y); V.E = []; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.2, r = 150 + (i % 2) * 70; dwFoe(V.P.sz.x + Math.cos(a) * r * 1.3, V.P.sz.y + Math.sin(a) * r); const e = V.E[i]; e.st = 'k'; e.a = a + Math.PI; }
}

/* ---------- BÜYÜK FİNAL ---------- */
const GF_N = ['YENİ CERRAH', 'THE NEW SURGEON'];
const GF_SAY = {
  go: ['Geldin. Kırk bin birinci raunt başladı. Bir kopya çekirdeği aldı ve yeni Cerrah oldu. Yüzü yine bizim yüzümüz.', 'You came. Round forty thousand and one has begun. A copy took the core and became the new Surgeon. His face is our face again.'],
  go2: ['Onu tek başına yenemezsin. Bu yüzden tek başına değilsin. Önce kapsüllerdeki kopyaları uyandır: bu kez senin yanında dövüşecekler.', 'You cannot beat him alone. That is why you are not alone. Wake the copies in the capsules first: this time they will fight on your side.'],
  c0: ['Biri uyandı. “Yine mi ben?” dedi. Evet. Ama bu kez aynı taraftasınız.', 'One is awake. “Me again?” he said. Yes. But this time you are on the same side.'],
  c1: ['İkincisi de ayakta. Üçünüz yan yana yürüyünce kimin asıl olduğunu kimse sormuyor.', 'The second one is up. When you walk side by side, nobody asks who the original is.'],
  c2: ['Hepsi uyandı. Şimdi makinenin yanına git. Orada eski bir hakem bekliyor.', 'They are all awake. Now go to the machine. An old referee is waiting there.'],
  hk: ['DUR! … Alışkanlık. Bu maçı bitirmeye geldim. Düdük sende kalsın, {0}: onlar benim düdüğüme değil, seninkine gelir.', 'STOP! … Old habit. I came to end this match. Keep the whistle, {0}: they will not come for mine, they will come for yours.'],
  se: ['Duydular. Sessizler bu kez maçı bırakmıyor.', 'They heard you. This time the Silent Ones are not leaving the match.'],
  bgate: ['O geliyor. Herkes yerine!', 'He is coming. Everyone, to your places!'],
  bin: ['Taburcu yok. Raunt 40.002. 40.003. Hep ben uyanacağım.', 'Nobody is discharged. Round 40,002. 40,003. It will always be me who wakes up.'],
  bp2: ['Siz benim hastalarımsınız! Neden ona yardım ediyorsunuz?!', 'You are my patients! Why are you helping him?!'],
  bh2: ['Kaçmıyorlar, gördün mü? Çekirdeği açılınca hep birlikte vurun!', 'They are not running, do you see? When his core opens, shoot together!'],
  bp3: ['Bırakırsam… kim olacağım ben?!', 'If I let go… who will I be?!'],
  bh3: ['Son evre. Bu kez ben de buradayım. Hepimiz buradayız.', 'Last phase. This time I am here too. We are all here.'],
  bdie: ['Yoruldum… Biri… ışığı kapatsın…', 'I am tired… Somebody… turn off the light…'],
  e1: ['Bitti. Bu kez gerçekten bitti.', 'It is over. This time it is really over.', 1],
  e2: ['Skor tablosuna baktım. Yazacak bir şey bulamadım. Galiba iyi bir şey bu.', 'I looked at the scoreboard and found nothing to write. I think that is a good thing.', 1],
  e3: ['Çekirdek hâlâ atıyor, {0}. Onu hep tek başına birileri taşıdı. Gel, bu kez birlikte söndürelim.', 'The core is still beating, {0}. It was always carried by someone alone. Come, let us put it out together this time.', 1]
};
const GF_OBJ = { 0: [['KOPYALARI UYANDIR', 'WAKE THE COPIES'], ['Üç kapsülü bul, {0} tuşunu basılı tut. Uyanan kopya senin yanında dövüşür.', 'Find the three capsules and hold {0}. Every copy you wake fights on your side.']], 1: [['SESSİZLER’İ ÇAĞIR', 'CALL THE SILENT ONES'], ['Hakem makinenin yanında bekliyor. Yanında {0} tuşunu basılı tutup düdüğü çal.', 'The Referee is waiting by the machine. Stand next to it and hold {0} to blow the whistle.']], 4: [['YENİ CERRAH’I YEN', 'DEFEAT THE NEW SURGEON'], ['Dostların yardım edecek. Çekirdeği açılınca ateş et.', 'Your friends will help. Shoot when his core opens.']], 5: [['DİNLE', 'LISTEN'], ['Herkes burada.', 'Everyone is here.']], 6: [['ÇEKİRDEĞİ SÖNDÜR', 'PUT OUT THE CORE'], ['Çekirdeğin yanına git, {0} tuşunu basılı tut. Bu kez hep birlikte.', 'Go to the core and hold {0}. All together this time.']] };
/* dost kopya mı (uyandırılana kadar kapsülünde) */
function gfAlly(p) { return !!(S && S.gv && S.gv.gf && p.isBot && /^m[0-2]$/.test(p.id)); }
function gfRoster(H) { return [0, 1, 2].map(i => { const q = H[i % H.length]; return { id: 'm' + i, name: q.name, team: 0, agent: q.agent, bot: true, cos: q.cos }; }); }
/* görevin çapası: adamın durduğu yer, patronun ineceği çevre */
function gvAnchor() { const V = S.gv; return V.gf ? (V.st >= 5 && V.P.cz) || V.P.mac : V.P.gate; }
function gfCreate() { const V = S.gv; Object.assign(V, { E: [], df: 0, cp: 0, fg: 0, pz: null, ln: 0, hk: null, hw: 15, sw: 24, wv: 12 }); S.players.forEach(p => { if (gfAlly(p)) { p.base = p.name; p.alive = false; p.hp = 0; } }); gvSay(['G.go', 'G.go2']); }
const gfHoldT = () => ({ 0: 2, 1: 2.6, 6: 4 })[S.gv.st] || 0;
function gfMarksI() { const V = S.gv; if (V.st === 0) return V.P.core.map((c, i) => [c, i, 96]).filter(q => !V.got[q[1]]); if (V.st === 1) return V.wc ? [] : [[V.P.mac, 0, 150]]; if (V.st === 4) return V.boss ? [[V.boss, -1]] : []; if (V.st === 6 && V.P.cz) return [[V.P.cz, 0, 130]]; return []; }
/* yere yakın boş nokta (Hakem, Sessizler) */
function gfSpot(x, y, r, a0) { for (let k = 0; k < 16; k++) { const a = a0 + (k & 1 ? -1 : 1) * Math.ceil(k / 2) * 0.4, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r; if (!circleHits(X, Y, 20)) return { x: X, y: Y }; } return { x, y }; }
function gfE(x, y, a, st) { const V = S.gv; V.E.push({ i: ++V.kc, x, y, a, st, t: 9, hp: 99, cd: 0, w: 0, pt: 0, path: null }); emitFx({ t: 'rebirth', x: r1(x), y: r1(y), x2: r1(x), y2: r1(y) }); }
function gfRing(x, y, r, n, st) { S.gv.E = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, q = gfSpot(x, y, r, a); gfE(q.x, q.y, Math.atan2(y - q.y, x - q.x), st); } }
function gfTick(dt, H, any) {
  const V = S.gv, hard = S.cfg.diff === 'zor' ? 1 : S.cfg.diff === 'kolay' ? -1 : 0, ex = Math.max(0, gvHum().length - 1), alive = gvFoes().length;
  if (V.st === 0) {
    V.P.core.forEach((c, i) => { if (!V.got[i] && !V.guard[i] && any(c, 1900)) { V.guard[i] = 1; for (let k = 0; k < 2 + hard + ex; k++) gvSpawn(c.x, c.y, 60, 620); } }); if ((V.wv -= dt) <= 0) { V.wv = 22 - hard * 3; const p = pick(H); if (alive < 3 + hard + ex) gvSpawn(p.x, p.y, 700, 2200); }
    const i = gvHoldTick(dt); if (i >= 0) { const c = V.P.core[i], n = V.got.reduce((a, b) => a + b, 0); V.got[i] = 1; V.hs[i] = 0; gvHeal(); emitSnd('ult', c.x, c.y); gfWake(i, c); gvSay('G.c' + n); if (n >= 2) { V.st = 1; V.hs = [0, 0, 0]; const m = V.P.mac, q = gfSpot(m.x, m.y, 120, Math.PI / 2 + 0.7); V.hk = { x: q.x, y: q.y, h: 0, a: 0, st: 'down', t: 0, hp: 1, ta: 0, n: 0 }; } }
  } else if (V.st === 1) {
    const m = gvNear(V.hk.x, V.hk.y); if (m) V.hk.a += angDiff(V.hk.a, Math.atan2(m.y - V.hk.y, m.x - V.hk.x)) * Math.min(1, dt * 3); if (!V.ln && any(V.hk, 520)) { V.ln = 1; gvDropFoes(); gvSay('G.hk', { b: 2, c: 1 }); }
    if (V.wc) { if ((V.wc -= dt) <= 0) { V.wc = 0; V.E = []; gvStage(4); } } else if (gvHoldTick(dt) >= 0) { V.wc = 5.5; gvFx({ f: 'lw' }); gvFx({ f: 'sh', v: 8 }); gfRing(V.P.mac.x, V.P.mac.y, 210, 8, 'i'); gvSay('G.se', { c: 1 }); }
  } else if (V.st === 4) { bsTick(dt); if (V.st === 4) gfHelp(dt); }
  else if (V.st === 5) { for (const p of H) p.hp = 100; if (!SUB.cur && !SUB.q.length) { V.st = 6; V.hs = [0, 0, 0]; } }
  else if (V.st === 6 && gvHoldTick(dt) >= 0) { gvFx({ f: 'st' }); gvFinish(); }
}
/* kapsüldeki kopya uyanır: takımına katılır */
function gfWake(i, c) { const p = S.pmap['m' + i]; if (!p) return; const q = gfSpot(c.x, c.y, 60, i * 2); S.gv.kc++; p.name = (p.base || p.name) + ' #' + (40001 - i * 7); gvPlace(p, q.x, q.y); gvArm(p); p.ctrl = 'bot'; p.ai = newAI(p); p.ai.buyDone = true; p.prot = S.time + 2; emitFx({ t: 'rebirth', x: r1(q.x), y: r1(q.y), x2: r1(q.x), y2: r1(q.y) }); }
/* dost kopyalar Cerrah'a ateş eder (gvSim: bot düşüncesinden hemen sonra) */
function gfAim() {
  const V = S.gv, B = V.boss; if (V.st !== 4 || !B || B.st !== 'f' && B.st !== 'stun') return; for (const p of S.players) { if (!gfAlly(p) || !p.alive || (p.ai && p.ai.target)) continue; const d = dist(p.x, p.y, B.x, B.y); if (d > 1500 || !losClear(p.x, p.y, B.x, B.y)) continue;
    p.ang = p.input.ang = Math.atan2(B.y - p.y, B.x - p.x); p.pitch = p.input.pitch = Math.atan2(B.h + (B.op > 0 ? 142 : 90) - eyeOf(p), d); p.input.fire = (S.time * 0.8 + p.id.charCodeAt(1) * 0.37) % 1 < 0.5; if (d < 260) { p.input.mvx = -Math.cos(p.ang); p.input.mvy = -Math.sin(p.ang); } }
}
/* yardım: Hakem faul çalar (saldırı iptal, çekirdek açılır) · Sessizler tutar (kıpırdayamaz, çekirdek açık) */
function gfHelp(dt) {
  const V = S.gv, B = V.boss, K = V.hk; if (!B || !K) return; if (B.st !== 'f') { if (B.st !== 'stun' && V.E.length) V.E = []; return; }
  if (!K.ok || dist(K.x, K.y, B.cx, B.cy) > 1200) { const q = gfSpot(B.cx, B.cy, Math.min(B.R, 330), rand(0, TAU)); K.x = q.x; K.y = q.y; K.ok = 1; emitFx({ t: 'rebirth', x: r1(q.x), y: r1(q.y), x2: r1(q.x), y2: r1(q.y) }); } K.a += angDiff(K.a, Math.atan2(B.y - K.y, B.x - K.x)) * Math.min(1, dt * 4); if (K.st === 'up' && (K.t -= dt) <= 0) K.st = 'down';
  if (B.grab > 0) { B.grab -= dt; B.op = Math.max(B.op, 0.3); for (const e of V.E) e.a = Math.atan2(B.y - e.y, B.x - e.x); if (B.grab <= 0) { for (const e of V.E) emitFx({ t: 'rebirth', x: r1(e.x), y: r1(e.y), x2: r1(e.x), y2: r1(e.y) }); V.E = []; B.cd = 1; } return; }
  V.hw -= dt; V.sw -= dt; const tp = B.at && B.at.k === 'tp';
  if (V.hw <= 0 && B.at && !tp && B.at.t < 0.6) { V.hw = 21 + rand(0, 5); B.at = null; B.hz = []; bsRest(3.4); K.st = 'up'; K.t = K.t0 = 1.6; gvFx({ f: 'fo' }); }
  else if (V.sw <= 0 && !B.at && !B.far) { V.sw = 27 + rand(0, 6); B.grab = 4; B.hz = []; gfRing(B.x, B.y, BS_R + 22, 7, 'c'); gvFx({ f: 'gr', x: r1(B.x), y: r1(B.y) }); }
}
/* efektler (her cihazda) */
function gfFxEv(ev) {
  if (ev.f === 'fo') { stSnd('whistle', 0.8); showMsg(L2('HAKEM: FAUL!', 'REFEREE: FOUL!'), L2('Saldırı iptal. ŞİMDİ ATEŞ ET!', 'Attack cancelled. SHOOT NOW!'), PAL.gold, 1.8); }
  else if (ev.f === 'gr') { AU.play('moan', ev.x, ev.y, 1); showMsg(L2('SESSİZLER ONU TUTTU!', 'THE SILENT ONES ARE HOLDING HIM!'), L2('Çekirdek açık. HEP BİRLİKTE!', 'The core is open. ALL TOGETHER!'), PAL.teal, 1.8); }
  else return false; return true;
}
/* çizim (07w gvDrawWorld'den) */
function gfDraw(t) {
  const V = S.gv, P = V.P, add = { add: true, lit: 0 }, gl = { lit: 0 }; if (!GLX.meshes.hkBody) hkMesh(); for (const e of V.E || []) slDraw(e, t); if (V.hk && V.st > 0) hkDraw(V.hk, t, 5);
  P.core.forEach((c, i) => { const got = V.got[i]; Q('cyl', c.x, 8, c.y, 0, 0, 66, 16, 66, [0.22, 0.24, 0.28, 1]); Q('cyl', c.x, 116, c.y, 0, 0, 60, 10, 60, [0.22, 0.24, 0.28, 1]); Q('cyl', c.x, 64, c.y, 0, 0, 54, 96, 54, got ? [0.3, 0.4, 0.5, 0.06] : [0.35, 0.8, 1, 0.2 + 0.05 * Math.sin(t * 3 + i)], add); if (got) return; const p = gvDummy(4 + i); p.x = c.x; p.y = c.y; p.ang = t * 0.15 + i * 2; p.jz = 20 + Math.sin(t * 1.3 + i) * 3; drawCharacter(p, 'ally', 1, false, t * 0.2 + i); });
  if (V.st === 5 || V.st === 6) endCoreDraw(P.cz, t, 1);
}
/* yerdeki çekirdek: atan kalp */
function endCoreDraw(z, t, big) { if (!z) return; const b = Math.pow(Math.max(0, Math.sin(t * 3.2)), 8), k = 0.65 + 0.5 * b, add = { add: true, lit: 0 }, h = 26 + (big ? 10 : 0); Q('sphere', z.x, h, z.y, t * 0.4, 0, 20 + 5 * b, 23 + 5 * b, 20 + 5 * b, [1 * k, 0.16 * k, 0.12 * k, 1], { lit: 0 }); Q('sphere', z.x, h, z.y, 0, 0, 46 + 30 * b, 46 + 30 * b, 46 + 30 * b, [1, 0.2, 0.14, 0.16 + 0.2 * b], add); Q('disc', z.x, 1.8, z.y, 0, 0, 170 + 60 * b, 1, 170 + 60 * b, [1, 0.15, 0.1, 0.16 + 0.14 * b], add); for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.5; Q('box', z.x + Math.cos(a) * 17, 8, z.y + Math.sin(a) * 17, -a, 0.5, 22, 5, 7, [0.75, 0.78, 0.8, 1]); } if (big) Q('cyl', z.x, 170, z.y, 0, 0, 12, 340, 12, [1, 0.3, 0.2, 0.2], add); }
