/* =====================================================================
   03p · GİZEMLİ KAPI: istasyondaki karanlık oda, siyah kapşonlu adam ve GÖREV (mode 'gv') — yalnızca tek oyunculu
        (final patronu CERRAH 03q, hikâyenin sonu 08zb)
   · İSTASYON (ST): koridorun sonundaki kapı yalnızca tek oyunculu odada açılır (çok oyunculuda: "Yalnız gel."). İçeri girince kapı
     kapanır, ışık söner (evre 'in'), adam yürüyerek gelir ama karanlıkta görünmez; hikâyeyi anlatır ('say', alt yazılar SUB), bir an
     tüpler yanar (ST.lit), sonunda GÖREV sorulur ('ask', #stAsk): kabul → ışınlanma ('tp') → gvStart · hayır → kapı açılır.
     Yaşam kanadının küçük etkileşimleri de burada: kahve, otomat, notlar, yatak, kum torbası, koşu bandı (stUse).
   · GÖREV (S.gv): UZAY ÜSSÜ haritası, gece. 0 jeneratör → 1 üç hafıza çekirdeği → 2 makineye patlayıcı → 3 süre bitmeden geçide kaç →
     4 CERRAH (03q) → 5 adamın yüzü → 6 geçitten geç → hikâyenin sonu (08zb) → #gvOv. Hikâye bitince istasyon sessizdir (gvDone): tek oyunculu odada
     botlar yok, makineler kapalı, karanlık oda aydınlık ve tüpler boş; cüppe hikâyeyi baştan anlatır. Rakipler oyuncunun kopyalarıdır (aynı ad + numara, aynı görünüm). Ölünce yeni kopya uyanır.
     Kendi adımı var (gvTick); raunt / ekonomi / XP / taş yok. Bitirince 'sonkopya' unvanı (02l), kayıt spk_gv {k hikâye, n, b sn, d}.
   · Metinler [tr, en] çiftleri; fr / es / ru / zh sözlüklerden (L2).
   ===================================================================== */
const ST = { on: false, ph: '', t: 0, door: 0, dw: 0, dwT: 0, lit: 0, man: { x: 0, y: 0, a: Math.PI, on: 0 }, told: 0, bed: -1, run: -1, runD: 0, ex: null, caf: 0, bag: { v: 0, a: 0, n: 0, t: 0 }, bx: 0, by: 0, stepT: 0, fl: 1 };
const SUB = { q: [], cur: null, t: 0, sp: '' };
const ST_NAME = ['???', '???'];
/* ---------- metinler ---------- */
const ST_INTRO = [
  ['Dur. Işık arama. Bu odada ışık yok.', 'Stop. Do not look for a light. There is no light in this room.'],
  ['Yukarıda herkes oyun oynuyor, kahve içiyor, kapsüle biniyor. Kimse asıl soruyu sormuyor:', 'Up there everyone plays games, drinks coffee, boards the capsule. Nobody asks the real question:'],
  ['Maçta vurulduğunda… bir sonraki rauntta uyanan kim?', 'When you are shot in a match… who wakes up in the next round?'],
  ['Anlatayım. Burası eskiden bir hastaneydi. Adı NOVA. Duvarlar bu yüzden hâlâ beyaz.', 'Let me tell you. This used to be a hospital. Its name was NOVA. That is why the walls are still white.'],
  ['İlk ajanı buraya getirdiler. Ağır yaralıydı. Doktorlar onu bırakmak istemedi.', 'They brought the first agent here, badly wounded. The doctors did not want to let go.'],
  ['Onun bir kopyasını yaptılar. Kopya da vuruldu. Bir tane daha yaptılar. Sonra bir tane daha.', 'So they made a copy. The copy was shot too. They made another one. Then another.'],
  ['Kırk bin raunt geçti. Hastane fabrika oldu. Savaş da bir oyun.', 'Forty thousand rounds went by. The hospital became a factory. And the war became a game.'],
  ['İnanmıyor musun? O zaman bak. Yalnızca bir an.', 'You do not believe me? Then look. Only for a moment.'],
  ['Hepsinin yüzü aynı. Tanıdın mı?', 'They all have the same face. Do you recognise it?', 1],
  ['Sıradaki rauntta uyanacak olanlar bunlar.', 'These are the ones who wake up in the next round.', 1],
  ['Kopya makinesi eski istasyonda, NOVA-0’da. Orada kırk yıldır ışık yanmıyor.', 'The copy machine is on the old station, NOVA-0. No light has been on there for forty years.'],
  ['Üç hafıza çekirdeğini topla, makineyi patlat, geçide geri dön.', 'Collect the three memory cores, blow up the machine, get back to the gate.'],
  ['Seni vurmaya çalışacaklar. İyi de nişan alırlar. Çünkü onlar sensin.', 'They will try to shoot you. They aim well, too. Because they are you.']
];
const ST_AGAIN = [
  ['Geri döndün. Hep dönersin.', 'You came back. You always do.'],
  ['Makine hâlâ çalışıyor. Her raunt bir kopya daha. NOVA-0 seni bekliyor.', 'The machine is still running. One more copy every round. NOVA-0 is waiting for you.']
];
/* hikâye bittikten sonra: karanlık oda aydınlık, tüpler boş; cüppenin cebindeki kayıt görevi baştan anlatır */
const ST_MEM = [
  ['Cüppe boş. Cebinde bir kayıt cihazı var.', 'The robe is empty. There is a recorder in its pocket.'],
  ['“Hatırlamak istersen, o geceyi baştan anlatırım.”', '“If you want to remember, I will tell you about that night again.”']
];
const ST_NO = ['Peki. Kapı açık. Ama bu odayı bir kez gören, bir daha unutamaz.', 'Very well. The door is open. But whoever has seen this room once can never forget it.'];
const ST_YES = ['Gözlerini kapat.', 'Close your eyes.'];
const ST_ALONE = ['Kapının ardından bir ses: “Yalnız gel.”', 'A voice behind the door: “Come alone.”'];
/* notlar: [başlık, gövde] — hikâyenin ipuçları */
const ST_NOTES = [
  [['DUYURU PANOSU', 'NOTICE BOARD'], ['Yemek saati 12:00. Lütfen tek tabak alın.\n\nMutfaktan not: Dün akşam aynı kişi yedi kez sıraya girdi. Yedisinde de kendini ilk kez gelmiş gibi tanıttı.\n\nKoridorun sonundaki kapıyı temizlikçiye sormayın. O kapı planlarda yok.', 'Lunch is at 12:00. One plate per person, please.\n\nNote from the kitchen: last night the same person joined the queue seven times. All seven times he introduced himself as if it were the first.\n\nDo not ask the cleaner about the door at the end of the corridor. It is not on the plans.']],
  [['GÜNLÜK', 'DIARY'], ['41. gün: Uyuyamıyorum. Duvarın öbür tarafından ayak sesi geliyor.\n\n42. gün: Kapı yalnızca koridorda tek başıma kaldığımda aralanıyor.\n\n43. gün: İçeride biri var. Kapşonlu. Yüzünü göremedim ama sesi… sesi benim sesim.', 'Day 41: I cannot sleep. There are footsteps on the other side of the wall.\n\nDay 42: The door only opens a crack when I am alone in the corridor.\n\nDay 43: Someone is in there. He wears a hood. I could not see his face, but his voice… his voice is mine.']],
  [['DOLAP NOTU', 'LOCKER NOTE'], ['Bu dolap sana ait. Şifren doğum günün.\n\nİçindeki forma yırtık. Üstünde senin adın ve bir numara yazıyor: 12.\n\nBu istasyona daha bugün geldiğini sanıyordun.', 'This locker is yours. The code is your birthday.\n\nThe jersey inside is torn. It has your name on it and a number: 12.\n\nYou thought you had arrived at this station today.']]
];
const ST_COFFEE = [['Kahve aldın. Bir süre daha hızlı yürürsün.', 'You got a coffee. You walk faster for a while.'], ['İkinci bardak. Kalbin de hızlandı.', 'Second cup. Your heart is faster too.'], ['Bardağın altında bir yazı var: “Uyanık kal.”', 'There is something written under the cup: “Stay awake.”']];
const ST_VEND = [['Otomattan çikolata düştü.', 'A chocolate bar fell out of the machine.'], ['Otomat paranı yuttu.', 'The machine swallowed your money.'], ['İki tane birden düştü. Bugün şanslısın.', 'Two fell out at once. Lucky day.'], ['Son kullanma tarihi: kırk yıl önce.', 'Best before: forty years ago.']];
const ST_OFF = [['Makine kapalı. Üstünde bir not: “Herkes evine döndü.”', 'The machine is off. A note on it says: “Everyone went home.”'], ['Otomat boş. Son çikolatayı Dünya’ya götürmüşler.', 'The vending machine is empty. They took the last chocolate to Earth.']];
/* hikâye bittikten sonra aynı yerlerdeki notlar */
const ST_NOTES2 = [
  [['DUYURU PANOSU', 'NOTICE BOARD'], ['İSTASYON KAPATILDI.\n\nBütün hastalar taburcu edildi. Kapsüller Dünya’ya ulaştı, herkes evinde.\n\nSon çıkan ışığı söndürsün.', 'THE STATION IS CLOSED.\n\nAll patients have been discharged. The capsules reached Earth, everyone is home.\n\nLast one out, please turn off the lights.']],
  [['GÜNLÜK', 'DIARY'], ['44. gün: Duvarın arkasındaki ses sustu.\n\n45. gün: Pencereden Dünya’yı gördüm. Hatırladığımdan daha mavi.\n\nSon gün: Eve dönüyorum. Bu defteri burada bırakıyorum.', 'Day 44: The sound behind the wall has stopped.\n\nDay 45: I saw Earth through the window. It is bluer than I remembered.\n\nLast day: I am going home. I am leaving this diary here.']],
  [['DOLAP NOTU', 'LOCKER NOTE'], ['Dolap boş. Formayı yanına almışsın.\n\nNumaranın üstü çizilmiş. Yalnızca adın kalmış.', 'The locker is empty. You took the jersey with you.\n\nThe number is crossed out. Only your name is left.']]
];
/* görev sırasında telsizden gelen ses */
const GV_SAY = {
  go: ['NOVA-0’dasın. Fenerin sende, gerisi karanlık. Önce jeneratörü bul.', 'You are on NOVA-0. You have your lamp, the rest is dark. Find the generator first.'],
  pow: ['Işık… Kırk yıl sonra. Onlar da uyandı. Çekirdekleri topla.', 'Light… after forty years. They woke up as well. Collect the cores.'],
  c0: ['Birinci çekirdek. “Denek rahat uyuyor” yazmışlar. O denek hiç uyumadı.', 'First core. “The subject is sleeping well,” they wrote. That subject never slept.'],
  c1: ['İkinci çekirdek. Uzun bir isim listesi. Hep aynı isim: {0}.', 'Second core. A long list of names. Always the same name: {0}.'],
  c2: ['Üçüncü çekirdek. Artık makine senin kim olduğunu biliyor. Onu patlat.', 'Third core. Now the machine knows who you are. Blow it up.'],
  set: ['Kuruldu. Geçit, ilk uyandığın yerde. KOŞ!', 'It is set. The gate is where you first woke up. RUN!'],
  late: ['Geç kaldın. Ama makine seni bir kez daha uyandırdı.', 'Too late. But the machine woke you up one more time.'],
  d0: ['Bir kopya daha uyandı: {0} #{1}. Devam et.', 'One more copy woke up: {0} #{1}. Keep going.'],
  d1: ['Üzülme. Önceki de aynı köşede düştü.', 'Do not be sad. The one before you fell at the same corner.'],
  d2: ['Acımadı, değil mi? İşte bunu hiçbiri sormuyor.', 'It did not hurt, did it? That is what none of them ever asks.']
};
const GV_END = [
  ['Bitti. Yaklaş, artık yüzümü görebilirsin.', 'It is over. Come closer, you may see my face now.'],
  ['Evet. Senin yüzün. Ben ilk ajanım. Cerrah’ın bırakamadığı ilk hasta.', 'Yes. Your face. I am the first agent. The first patient the Surgeon could not let go.', 1],
  ['Sen de son kopyasın, {0}. Makine yok, Cerrah yok. İstasyondaki herkes taburcu.', 'And you are the last copy, {0}. No machine, no Surgeon. Everyone on the station is discharged.', 1],
  ['Geçitten geç. Hepsini evine, Dünya’ya götür. Işıkları ben kapatırım.', 'Walk through the gate. Take them all home, to Earth. I will turn off the lights.', 1]
];
const GV_OBJ = [
  [['JENERATÖRÜ ÇALIŞTIR', 'START THE GENERATOR'], ['Karanlıkta işareti bul, {0} tuşunu basılı tut.', 'Find the marker in the dark and hold {0}.']],
  [['HAFIZA ÇEKİRDEKLERİ', 'MEMORY CORES'], ['Üç çekirdeği topla: yanına git, {0} tuşunu basılı tut. Kopyalar onları koruyor.', 'Collect the three cores: go to one and hold {0}. Copies are guarding them.']],
  [['MAKİNEYİ PATLAT', 'BLOW UP THE MACHINE'], ['Kopya makinesine git, patlayıcıyı kur: {0} tuşunu basılı tut.', 'Go to the copy machine and set the charge: hold {0}.']],
  [['GEÇİDE KAÇ', 'RUN TO THE GATE'], ['Patlamadan önce ilk uyandığın yere dön.', 'Get back to where you first woke up before it explodes.']],
  [['CERRAH’I YEN', 'DEFEAT THE SURGEON'], ['Göğsündeki çekirdek açılınca ona ateş et. Yerdeki halkalardan kaç, şok dalgasının üstünden zıpla.', 'When the core in his chest opens, shoot it. Stay out of the circles, jump over the shock wave.']],
  [['ADAMI DİNLE', 'LISTEN TO THE MAN'], ['O burada.', 'He is here.']],
  [['GEÇİTTEN GEÇ', 'WALK THROUGH THE GATE'], ['Işığa yürü.', 'Walk into the light.']]
];
const stL = (a, ...k) => L2(a[0], a[1], k.length ? k : null);

/* ---------- alt yazılar (karanlık oda + görev) ---------- */
function subSay(L, sp, k) { for (const a of L) SUB.q.push({ s: L2(a[0], a[1], k || ['', '']), lit: a[2] ? 1 : 0, sp: sp === undefined ? stL(ST_NAME) : sp }); }
function subClear() { SUB.q.length = 0; SUB.cur = null; SUB.t = 0; }
const SUB_CPS = 36, subDur = c => c.s.length / SUB_CPS + 1.5 + c.s.length * 0.022;
function subTick(dt) {
  if (!SUB.cur) { if (!SUB.q.length) return false; SUB.cur = SUB.q.shift(); SUB.t = 0; SUB.m = 0; }
  SUB.t += dt; const n = SUB.t * SUB_CPS; if (n < SUB.cur.s.length && (SUB.m -= dt) <= 0) { SUB.m = 0.085; if (/[^\s.,…?!“”:]/.test(SUB.cur.s[Math.floor(n)] || ' ')) stSnd('voice'); }
  if (SUB.t > subDur(SUB.cur)) SUB.cur = null;
  return true;
}
/* yazı bitmediyse tamamla, bittiyse sonraki satır */
function subNext() { const c = SUB.cur; if (!c) return; const full = c.s.length / SUB_CPS; if (SUB.t < full) SUB.t = full; else SUB.cur = null; }

/* ---------- kayıt ---------- */
function gvRec() { try { const o = JSON.parse(localStorage.getItem('spk_gv') || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
function gvRecSave(o) { try { localStorage.setItem('spk_gv', JSON.stringify(o)); } catch (e) { } }

/* hikâyenin sonu görüldü mü (hesapta unvan olarak da saklanır: başka cihazda da sessiz istasyon) */
function gvDone() { return (gvRec().n | 0) > 0 || profHas('t', 'sonkopya'); }
/* ---------- İSTASYON: kapı ve karanlık oda ---------- */
/* hikâye sürüyor: yürüme, kurallar ekranı, emote kapalı */
function stBusy() { return ST.on; }
/* konuşma sahnesi: dokunmatik düğmeler, joystick ve tuş ipuçları gizlenir (body.story) */
function stScene(on) { if (ST.sc !== !!on) { ST.sc = !!on; document.body.classList.toggle('story', ST.sc); } }
function stDark() { const m = RM.me; return RM.on && !!m && m.x > RMW.hx1 + 8 && m.y < RMW.ky1 + 8 && rmZone(m.x, m.y) === 5; }
function stReset() { Object.assign(ST, { on: false, ph: '', t: 0, door: 0, dw: 0, lit: 0, told: 0, bed: -1, run: -1, runD: 0, ex: null, caf: 0 }); ST.man.on = 0; ST.bag.v = ST.bag.a = ST.bag.n = 0; subClear(); stAskUi(false); stNoteUi(null); }
function stPhase(ph) { ST.ph = ph; ST.t = 0; }
function stUse(u) {
  const me = RM.me, say = (a, c) => showMsg(null, stL(a), c || PAL.teal);
  if (u.k === 'gizem') {
    if (!RM.sp) { say(ST_ALONE, PAL.red); stSnd('lock'); return; }
    if (!ST.dw) { ST.dw = 1; ST.dwT = 0; stSnd('grind'); }
  } else if (u.k === 'man' || u.k === 'cuppe') stBegin(true);
  else if (RM.sp && gvDone() && (u.k === 'kahve' || u.k === 'oto')) { say(ST_OFF[u.k === 'oto' ? 1 : 0], PAL.dim); stSnd('lock'); }
  else if (u.k === 'kahve') { say(ST_COFFEE[Math.min(ST_COFFEE.length - 1, ST.cafN = (ST.cafN === undefined ? 0 : ST.cafN + 1) % 5)]); ST.caf = performance.now() + 25000; stSnd('coffee'); }
  else if (u.k === 'oto') { say(pick(ST_VEND)); stSnd('vend'); }
  else if (u.k === 'not') stNoteUi(u.i);
  else if (u.k === 'yat') stBed(u.b);
  else if (ST_GYM[u.k]) stEx(u.k); else if (u.k === 'rep') stRep();
  else if (u.k === 'kalk') { if (ST.run >= 0) stRun(-1); else stBed(-1); }
  else if (u.k === 'kos') stRun(u.x < 1000 ? 0 : 1);
  else if (u.k === 'kum') { const B = ST.bag; B.v += 3.4; B.n++; B.t = 2.5; B.d = Math.atan2(u.y - me.y, u.x - me.x); stSnd('bag'); }
}
/* yatak: uzan / kalk (kamera ranzada, 07s rmCamera) · koşu bandı: yerinde koşu */
const ST_BED = [[534, -607, 0], [534, -517, 0], [826, -517, Math.PI], [826, -607, Math.PI]], ST_RUNX = [950, 1040];
function stBed(i) { const me = RM.me; if (!me) return; if (i >= 0) { ST.bx = me.x; ST.by = me.y; ST.bed = i; ST.ld = 0; LOOK.yaw = ST_BED[i][2]; LOOK.pitch = 0.5; AU.play('rustle'); } else if (ST.bed >= 0) { ST.bed = -1; LOOK.pitch = 0; AU.play('rustle'); } }
function stRun(i) { const me = RM.me; if (!me) return; if (i >= 0) { ST.bx = me.x; ST.by = me.y; ST.run = i; ST.ld = 0; ST.runD = 0; me.x = ST_RUNX[i]; me.y = -576; LOOK.yaw = -Math.PI / 2; AU.play('click'); } else if (ST.run >= 0) { ST.run = -1; me.x = ST.bx; me.y = ST.by; AU.play('click'); } }
/* spor aletleri: [x, y, bakış, kamera (bench / şınav: birinci şahıs), bir tekrarın süresi] — KULLAN: tekrar, yürü / zıpla: bırak */
const ST_GYM = { bench: { x: 978, y: -350, a: -Math.PI / 2, cam: [930, 43, -326], p: 0.52, d: 0.95 }, dmb: { x: 1184, y: -535, a: 0, d: 0.8 }, bar: { x: 897, y: -490, a: Math.PI, d: 1 }, mat: { x: 1137, y: -553, a: -Math.PI / 2, cam: [1137, 15, -553], p: -0.1, d: 0.85 } };
function stEx(k) {
  const me = RM.me, g = ST_GYM[k]; if (!me) return; if (!k) { if (ST.ex) { ST.ex = null; me.x = ST.bx; me.y = ST.by; me.jz = 0; me.jvz = 0; LOOK.pitch = 0; AU.play('click'); } return; }
  ST.bx = me.x; ST.by = me.y; ST.ld = 0; ST.ex = { k, n: 0, t: 0, v: 0 }; me.x = g.x; me.y = g.y; LOOK.yaw = g.a; LOOK.pitch = g.p || 0; AU.play('clang', undefined, undefined, 0.35); showMsg(null, 'Bırakmak için yürü', PAL.dim);
}
function stRep() { const e = ST.ex; if (!e || e.t > 0.12) return; e.t = ST_GYM[e.k].d; e.n++; stSnd(e.k === 'bench' || e.k === 'dmb' ? 'lift' : 'push'); if (e.n % 10 === 0) { showMsg(null, e.n === 10 ? 'ISINDIN!' : e.n === 20 ? 'GÜÇLENİYORSUN!' : 'DURDURULAMAZSIN!', PAL.gold); AU.play('kill'); } }
/* rmMove'dan: yürüme girdisi (f, r) yatakta / bantta kalkmaya çevrilir; true = yürüme yok */
function stHold(l) {
  if (ST.on) return true; if (ST.bed < 0 && ST.run < 0 && !ST.ex) return false;
  if (l > 0.35) { if (ST.ld > 0.45) { stRun(-1); stBed(-1); stEx(''); ST.ld = 0; return false; } } return true;
}
function stBegin(talk) {
  const me = RM.me; ST.on = true; ST.told = 1; ST.talk = talk ? 1 : 0; ST.cam0 = RM.cam; stPhase(talk ? 'say' : 'in'); if (!talk) { ST.dw = 0; ST.man.on = 0; }
  if (talk) stLines(); for (const k in KEYS) KEYS[k] = false; me.spd = 0;
}
function stLines() { const R = gvRec(); subClear(); subSay(gvDone() ? ST_MEM : R.k ? ST_AGAIN : ST_INTRO, gvDone() ? '' : undefined); R.k = (R.k | 0) + 1; gvRecSave(R); }
/* satır atla / hepsini atla */
function stNext() { if (!ST.on) return false; if (ST.ph === 'in' && ST.t > 1.2) ST.t = Math.max(ST.t, 5.2); else if (ST.ph === 'say' || ST.ph === 'no') subNext(); return true; }
function stSkip() { if (!ST.on) return false; if (ST.ph === 'in') { ST.t = Math.max(ST.t, 5.2); } else if (ST.ph === 'say') subClear(); else if (ST.ph === 'ask') stAnswer(false); return true; }
function stAnswer(yes) {
  if (!ST.on || ST.ph !== 'ask') return; stAskUi(false); subClear(); if (!yes && gvDone()) { ST.on = false; stPhase(''); return; }
  if (yes) { stPhase('tp'); subSay([ST_YES]); stSnd('warp'); } else { stPhase('no'); subSay([ST_NO]); ST.dw = 1; stSnd('grind'); }
}
/* her kare (rmMove) */
function stTick(dt) {
  const me = RM.me; if (!me) return; ST.t += dt; ST.ld = (ST.ld || 0) + dt; const z = rmZone(me.x, me.y), M = ST.man;
  // kapı
  if (RM.seq.ph !== 'idle' && !ST.on) { ST.dw = 0; if (ST.bed >= 0) stBed(-1); if (ST.run >= 0) stRun(-1); if (ST.ex) stEx(''); if (z === 5) { me.x = 1200; me.y = -116; } }
  ST.dwT += dt; if (ST.dw && !ST.on && z !== 5 && ST.door >= 1 && ST.dwT > 14 && me.x < RMW.hx1 - 70) { ST.dw = 0; stSnd('slam'); }
  ST.door = clamp(ST.door + (ST.dw ? dt / 2 : -dt * 3), 0, 1);
  if (z !== 5 && !ST.on) { ST.told = 0; M.on = Math.max(0, M.on - dt); }
  const dn = RM.sp && gvDone(); if (dn && !ST.on && RM.seq.ph === 'idle') { ST.dw = 1; ST.dwT = 0; } // hikâye bitti: kapı açık, oda aydınlık
  if (z === 5 && !dn && !ST.on && !ST.told && me.x > RMW.kx0 + 46) stBegin(false);
  // ışık: tüpler yalnızca bir an, titreyerek
  const lw = ST.on && ST.ph === 'say' && SUB.cur && SUB.cur.lit ? 1 : 0; ST.lit += (lw - ST.lit) * Math.min(1, dt * (lw ? 5 : 9)); ST.fl = lw && Math.random() < 0.06 ? 0.45 : Math.min(1, ST.fl + dt * 9);
  if (lw && !ST.lw) stSnd('tanks'); if (!lw && ST.lw) stSnd('off'); ST.lw = lw;
  if (ST.bag.a || ST.bag.v) { const B = ST.bag; B.v += (-B.a * 26 - B.v * 1.5) * dt; B.a = clamp(B.a + B.v * dt, -0.9, 0.9); if (Math.abs(B.a) < 0.004 && Math.abs(B.v) < 0.02) B.a = B.v = 0; } if (ST.bag.t > 0) { ST.bag.t -= dt; if (ST.bag.t <= 0) ST.bag.n = 0; }
  if (ST.ex) { const e = ST.ex, g = ST_GYM[e.k]; e.t = Math.max(0, e.t - dt); e.v = e.t > 0 ? Math.sin(Math.PI * (1 - e.t / g.d)) : 0; me.spd = 0; if (e.k === 'bar') { me.jz = 16 + e.v * 24; me.jvz = 0; } }
  if (ST.run >= 0) { me.spd = RM_SPD; ST.runD += dt * 5.6; }
  if (!ST.on) return;
  me.spd = 0;
  if (ST.ph === 'in') { // kapı kapanır, kalp sesi, ayak sesleri yaklaşır
    if (ST.t < 0.1 && ST.door > 0.9) stSnd('slam'); const tx = 1420, d = tx - me.x; if (Math.abs(d) > 2) { me.x += clamp(d, -dt * 120, dt * 120); me.y += (-116 - me.y) * Math.min(1, dt * 2); me.spd = 90; }
    LOOK.yaw += angDiff(LOOK.yaw, 0) * Math.min(1, dt * 1.6) * (ST.t < 2.5 ? 1 : 0); LOOK.pitch += (0 - LOOK.pitch) * Math.min(1, dt * 1.2) * (ST.t < 2.5 ? 1 : 0);
    if (ST.t > 1.6) { M.on = 1; const k = clamp((ST.t - 1.6) / 4, 0, 1); M.x = lerp(1800, 1566, k); M.y = -116; M.a = Math.PI; if (k < 1 && (ST.stepT -= dt) <= 0) { ST.stepT = 0.62; stSnd('step', 0.25 + k * 0.75); } }
    if ((ST.hb = (ST.hb || 0) - dt) <= 0) { ST.hb = 1.05; stSnd('heart'); }
    if (ST.t > 6.4) { M.on = 1; M.x = 1566; M.y = -116; stPhase('say'); stLines(); }
  } else if (ST.ph === 'say') { if (!subTick(dt)) { stPhase('ask'); stAskUi(true); } if ((ST.hb -= dt) <= 0) { ST.hb = 1.5; stSnd('heart'); } }
  else if (ST.ph === 'no') { if (!subTick(dt)) { ST.on = false; stPhase(''); } }
  else if (ST.ph === 'tp') { subTick(dt); if (ST.t > 2.6) { ST.on = false; stPhase(''); gvStart(); } }
}
/* sesler (üretilir) */
function stSnd(k, v) {
  const c = AU.ctx; if (!c || !AU.enabled) return; const t = c.currentTime + 0.01, R = Math.random;
  try {
    if (k === 'voice') { const o = AU.out(0.5, 0, 'f'), f = 74 + R() * 16; AU.tone(o, t, 0.1, 'sawtooth', f, f * 0.86, 0.11); AU.tone(o, t, 0.09, 'sine', f * 2.02, f * 1.8, 0.1); AU.noise(o, t, 0.07, 'lowpass', 420 + R() * 300, 200, 0.16, 1.4); return; }
    const o = AU.out(v === undefined ? 0.9 : v, 0, 'f');
    if (k === 'lock') { AU.tone(o, t, 0.08, 'square', 150, 110, 0.25); AU.noise(o, t, 0.1, 'bandpass', 700, 300, 0.7, 1.4); AU.tone(o, t + 0.16, 0.1, 'square', 130, 90, 0.22); AU.noise(o, t + 0.16, 0.12, 'bandpass', 600, 260, 0.6, 1.4); }
    else if (k === 'dock') { AU.noise(o, t, 1.9, 'lowpass', 160, 420, 0.5, 0.7); AU.tone(o, t, 1.8, 'sine', 52, 74, 0.4, 0.4); for (let i = 0; i < 3; i++) AU.tone(o, t + 0.5 + i * 0.42, 0.09, 'sine', 980, 980, 0.07); }
    else if (k === 'grind') { AU.noise(o, t, 2, 'bandpass', 180, 420, 0.8, 1.6); AU.tone(o, t, 1.9, 'sawtooth', 46, 62, 0.14, 0.2); for (let i = 0; i < 6; i++) AU.noise(o, t + 0.2 + i * 0.29 + R() * 0.1, 0.09, 'bandpass', 900 + R() * 900, 500, 0.35, 3); AU.noise(o, t + 1.5, 1.6, 'highpass', 2600, 900, 0.14, 0.6); }
    else if (k === 'slam') { AU.tone(o, t, 0.7, 'sine', 92, 30, 1.4); AU.noise(o, t, 0.35, 'lowpass', 900, 120, 1.3, 0.8); AU.noise(o, t + 0.1, 1.6, 'bandpass', 240, 120, 0.25, 2); }
    else if (k === 'step') { AU.tone(o, t, 0.16, 'sine', 84, 44, 0.9); AU.noise(o, t, 0.09, 'lowpass', 600, 180, 0.7, 1); AU.noise(o, t + 0.03, 0.22, 'bandpass', 1800, 900, 0.05, 1); }
    else if (k === 'heart') { AU.tone(o, t, 0.13, 'sine', 58, 40, 0.5); AU.tone(o, t + 0.2, 0.15, 'sine', 50, 34, 0.36); }
    else if (k === 'tanks') { for (let i = 0; i < 3; i++) AU.noise(o, t + i * 0.12, 0.06, 'bandpass', 2400, 1200, 0.5, 4); AU.tone(o, t, 2.4, 'sawtooth', 100, 100, 0.05, 0.1); AU.tone(o, t, 2.4, 'sine', 200, 201, 0.1, 0.1); AU.noise(o, t + 0.2, 2, 'bandpass', 500, 900, 0.12, 2); }
    else if (k === 'off') { AU.tone(o, t, 0.5, 'sine', 190, 40, 0.35); AU.noise(o, t, 0.12, 'bandpass', 1400, 300, 0.5, 2); }
    else if (k === 'warp') { AU.tone(o, t, 2.6, 'sine', 60, 900, 0.4, 0.4); AU.tone(o, t + 0.2, 2.4, 'triangle', 90, 1800, 0.14, 0.6); AU.noise(o, t, 2.6, 'bandpass', 200, 5200, 0.45, 1.2); }
    else if (k === 'coffee') { AU.noise(o, t, 1.2, 'bandpass', 900, 1700, 0.28, 1.4); AU.tone(o, t + 1.25, 0.1, 'triangle', 1240, 1240, 0.16); }
    else if (k === 'vend') { AU.tone(o, t, 0.06, 'square', 880, 880, 0.08); AU.noise(o, t + 0.2, 0.5, 'bandpass', 300, 500, 0.3, 2); AU.tone(o, t + 0.85, 0.16, 'sine', 170, 70, 0.8); AU.noise(o, t + 0.85, 0.1, 'lowpass', 800, 300, 0.6, 1); }
    else if (k === 'drum') { AU.tone(o, t, 0.2, 'sine', 74, 38, 0.55); AU.noise(o, t, 0.05, 'lowpass', 300, 100, 0.3, 1); }
    else if (k === 'dawn') { [261.6, 329.6, 392, 523.3, 659.3].forEach((f, i) => { AU.tone(o, t + i * 0.35, 4.2 - i * 0.3, 'sine', f, f, 0.1, 0.5); AU.tone(o, t + i * 0.35, 4 - i * 0.3, 'triangle', f / 2, f / 2, 0.05, 0.7); }); }
    else if (k === 'lift') { AU.noise(o, t, 0.16, 'bandpass', 900, 1500, 0.1, 2); for (const f of [620, 930]) AU.tone(o, t + 0.5, 0.16, 'triangle', f, f * 0.97, 0.1); AU.noise(o, t + 0.5, 0.05, 'bandpass', 1500, 700, 0.3, 1.5); }
    else if (k === 'push') { AU.noise(o, t, 0.3, 'bandpass', 500, 900, 0.16, 1.2); AU.noise(o, t + 0.45, 0.28, 'bandpass', 800, 420, 0.12, 1.2); }
    else if (k === 'bag') { AU.tone(o, t, 0.14, 'sine', 130, 62, 0.9); AU.noise(o, t, 0.08, 'lowpass', 1300, 400, 0.8, 1); AU.noise(o, t + 0.12, 0.2, 'bandpass', 2600, 1800, 0.05, 3); }
  } catch (e) { }
}

/* ---------- GÖREV (mode 'gv') ---------- */
const GV_MAP = 8, GV_POOL = 6, GV_DK = [0.3, 0.8, 0.8, 0.95, 1.15, 1.1, 1.1]; // harita: UZAY ÜSSÜ · evreye göre ışık (jeneratör çalışana kadar çok karanlık)
function gvOn() { return !!(S && S.gv); }
function gvStart() {
  AU.init(); AU.resume(); if (NET.mode !== 'off') netShutdown(); NET.mode = 'off'; G.myId = 'h'; const d = $('spDiff').value, look = { agent: ST.agent = RM.me ? RM.me.agent : ST.agent || 'mist' };
  rmLoad(true, L2('GÖREV: NOVA-0', 'MISSION: NOVA-0'));
  setTimeout(() => { if (G.running) return; subClear(); launchGame([{ id: 'h', name: playerName(), team: 0, agent: look.agent, bot: false, cos: SHOP.cos() }], { mode: 'gv', map: GV_MAP, teamSize: 1, fill: false, diff: d, tod: 2 }); }, 1300);
}
function gvPath(a, b) { const p = findPath(a.x, a.y, b.x, b.y); if (!p) return 1e9; let l = 0, q = a; for (const c of p) { l += dist(q.x, q.y, c.x, c.y); q = c; } return l; }
function gvCreate(roster, cfg) {
  loadMap(cfg.map); S = newState(cfg); HIST.length = 0;
  for (const r of roster) { const p = makePlayer(r); S.players.push(p); S.pmap[p.id] = p; }
  const me = S.pmap[G.myId] || S.players[0], R0 = roster[0];
  for (let i = 0; i < GV_POOL; i++) { const p = makePlayer({ id: 'k' + i, name: R0.name, team: 1, agent: R0.agent, bot: true, cos: R0.cos }); p.alive = false; p.hp = 0; S.players.push(p); S.pmap[p.id] = p; }
  S.round = 1; S.phase = 'live'; S.phaseT = 1e6; S.cfg.ff = false; S.cards = null; S.rb = []; S.orbs = []; S.heal = (MAPDATA.heal || []).map(h => ({ id: h.id, x: h.x, y: h.y, cd: 0 })); S.known = [{}, {}]; S.plan = makeRoundPlan();
  S.bomb = { state: 'none', carrier: null, x: 0, y: 0, t: 0, site: null, defuser: null, prog: 0, half: false }; glReset();
  const c0 = tc(...MAPDATA.spawns.atk[0]), st = findFree(c0.x, c0.y, PR), sp = mapSpots(), F = q => { // kamera odasının içine / kapısına düşmez (orada KULLAN kameraları açar)
      const f = findFree(q.x, q.y, PR), cam = (x, y) => { const X = Math.floor(x / TILE), Y = Math.floor(y / TILE); for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (CAMMASK[(Y + b) * MW + X + a]) return true; return false; }; if (!CAMR || !cam(f.x, f.y)) return { x: f.x, y: f.y };
      let b = null, bd = 1e9; for (const s of sp) { const d = dist(s.x, s.y, f.x, f.y); if (d < bd && !cam(s.x, s.y) && !circleHits(s.x, s.y, 46)) { bd = d; b = s; } } return b ? { x: b.x, y: b.y } : { x: f.x, y: f.y }; }, sn = snSpots();
  // yerler: geçit (doğuş), jeneratör (~1500 birim ötede), çekirdekler A / orta / B, makine öbür uçta
  let gen = st, bd = 1e9; for (const q of sp) { const d = Math.abs(dist(q.x, q.y, st.x, st.y) - 1300); if (d < bd && !losClear(q.x, q.y, st.x, st.y)) { const l = gvPath(st, q); if (l < 3200 && d + (l - 1300) * 0.2 < bd) { bd = d + (l - 1300) * 0.2; gen = q; } } }
  const A = F(tc(...MAPDATA.sites.A.center)), B = F(tc(...MAPDATA.sites.B.center)), mid = F(sn[Math.min(2, sn.length - 1)]), mac = F(tc(...MAPDATA.defCenter));
  S.gv = { st: 0, h: 0, got: [0, 0, 0], n: 1, kc: 1, k: 0, t: 0, tm: 0, tm0: 0, wv: 6, end: false, open: 0, guard: [0, 0, 0, 0], lit: 0, P: { gen: { x: gen.x, y: gen.y }, core: [A, mid, B], mac, gate: { x: st.x, y: st.y } }, boom: 0 };
  gvPlace(me, st.x, st.y); gvArm(me); me.ang = Math.atan2(gen.y - st.y, gen.x - st.x); me.input.ang = me.ang; LOOK.yaw = me.ang; LOOK.pitch = 0;
  subClear(); subSay([GV_SAY.go]);
}
function gvPlace(p, x, y) { p.alive = true; p.hp = 100; p.st = {}; p.imp = null; p.vx = p.vy = 0; p.jz = p.jvz = 0; p.crouch = false; p.dotAcc = {}; p.fireCD = 0; p.bloom = 0; p.zoneSlow = p.zoneFire = 1; p.rebirth = null; p.respawnAt = 0; p.reloadT = 0; p.scoped = false; setPos(p, x, y); p.input = Object.assign(blankInput(), { ang: p.ang, fp: p.lastFp, jc: p.lastJc }); S.corpses = S.corpses.filter(c => c.id !== p.id); }
function gvArm(p, wid) {
  if (p.isBot) { const w = WEAPONS[wid]; p.primary = w.slot === 1 ? wid : null; p.secondary = w.slot === 1 ? 'classic' : wid; p.slot = w.slot; p.ammo = { classic: { mag: 12, res: 90 } }; p.ammo[wid] = { mag: w.mag, res: w.mag * 8 }; p.armor = 0; return; }
  p.primary = p.primary || 'vandal'; p.secondary = p.secondary || 'classic'; p.slot = 1; p.armor = Math.max(p.armor, 50); p.ch = { q: 0, e: 0 }; p.ult = 0;
  for (const id of [p.primary, p.secondary]) p.ammo[id] = { mag: WEAPONS[id].mag, res: Math.max(WEAPONS[id].mag * 5, 60) };
}
/* kopya uyandır: (x, y) çevresinde, oyuncunun görmediği bir yerde */
function gvSpawn(x, y, dMin, dMax) {
  const V = S.gv, me = S.pmap[G.myId], p = S.players.find(q => q.isBot && !q.alive && S.time > (q.respawnAt || 0)); if (!p) return null; let L = [];
  for (const q of mapSpots()) { const d = dist(q.x, q.y, x, y); if (d < dMin || d > dMax || dist(q.x, q.y, me.x, me.y) < 520) continue; if (me.alive && losClear(q.x, q.y, me.x, me.y) && dist(q.x, q.y, me.x, me.y) < 1500) continue; L.push(q); }
  if (!L.length) return null; const s = pick(L); V.kc++; p.name = S.pmap[G.myId].name + ' #' + (V.n + V.kc); gvPlace(p, s.x, s.y); p.hp = S.cfg.diff === 'kolay' ? 55 : S.cfg.diff === 'zor' ? 90 : 70; gvArm(p, pick(V.st < 2 ? ['classic', 'spectre', 'mpist'] : ['spectre', 'vandal', 'pump'])); p.ang = rand(-3, 3); p.ai = newAI(p); p.ai.buyDone = true; p.ai.gx = { x, y };
  emitFx({ t: 'rebirth', x: r1(s.x), y: r1(s.y), x2: r1(s.x), y2: r1(s.y) }); return p;
}
/* bot hedefi (05 arGoal): gördüğünü kovala, yoksa oyuncunun bulunduğu yere yaklaş ya da yerini koru */
function gvGoal(p, ai) {
  const me = S.pmap[G.myId], V = S.gv; if (ai.lk && S.time - ai.lk.t < 5) return { x: ai.lk.x, y: ai.lk.y, key: 'gk' + ((ai.lk.x / 160) | 0) + '_' + ((ai.lk.y / 160) | 0) };
  if (!ai.gt || S.time > ai.gt) { ai.gt = S.time + rand(4, 8); const h = V.st >= 3 || Math.random() < 0.6, c = h && me.alive ? me : ai.gx || me, f = findFree(c.x + rand(-260, 260), c.y + rand(-260, 260), PR); ai.gp = { x: f.x, y: f.y, n: ((ai.gp && ai.gp.n) | 0) + 1 }; }
  return { x: ai.gp.x, y: ai.gp.y, key: 'gv' + ai.gp.n, hold: dist(p.x, p.y, ai.gp.x, ai.gp.y) < 40 };
}
function gvOnKill(t, att) {
  const V = S.gv; if (t.isBot) { t.respawnAt = S.time + 3; if (att && !att.isBot) V.k++; return; }
  t.respawnAt = S.time + 3; V.h = 0; t.gn = V.n;
}
/* şu anki işaret */
function gvMarks() {
  const V = S.gv; if (!V || V.end) return []; if (V.st === 0) return [V.P.gen]; if (V.st === 1) return V.P.core.filter((c, i) => !V.got[i]); if (V.st === 2) return [V.P.mac]; if (V.st === 4) return V.boss ? [V.boss] : []; return [V.P.gate];
}
function gvMark() { const me = S.pmap[G.myId]; let b = null, bd = 1e9; for (const m of gvMarks()) { const d = me ? dist(me.x, me.y, m.x, m.y) : 0; if (d < bd) { bd = d; b = m; } } return b; }
function gvHoldT() { return [3, 2, 4][S.gv.st] || 0; }
const GV_R = 84;
function gvStage(i) {
  const V = S.gv, me = S.pmap[G.myId]; V.st = i; V.h = 0; V.wv = [0, 10, 12, 4, 0, 0, 0][i];
  if (i > 0 && i < 5) { me.hp = 100; gvArm(me); }
  if (i === 1) { subSay([GV_SAY.pow]); emitSnd('ult', me.x, me.y); }
  else if (i === 3) { V.tm = V.tm0 = Math.round(gvPath(V.P.mac, V.P.gate) / (RUN * 0.78)) + 16; subClear(); subSay([GV_SAY.set]); emitSnd('lock', me.x, me.y); }
  else if (i === 4) bsStart();
  else if (i === 5) { for (const p of S.players) if (p.isBot && p.alive) { p.alive = false; p.hp = 0; emitFx({ t: 'rebirth', x: r1(p.x), y: r1(p.y), x2: r1(p.x), y2: r1(p.y) }); } subClear(); subSay(GV_END, undefined, [me.name]); V.rv = 0; }
  else if (i === 6) { V.open = 1; emitSnd('ult', me.x, me.y); }
}
function gvTick(dt) {
  const V = S.gv, me = S.pmap[G.myId]; S.time += dt; if (!me) return;
  for (const p of S.players) if (p.ctrl === 'bot') botUpdate(p, dt);
  updateZones(dt); for (const p of S.players) updateStatus(p, dt);
  for (const p of S.players) if (p.alive) movePlayer(p, dt, p.input);
  separatePlayers(); for (const p of S.players) updateCombat(p, dt);
  updateProjectiles(dt); updateDeps(dt); updateBeams(dt); updateTWalls(dt); glTick(); updateHeal(dt); footstepsHear(dt); recordHistory();
  subTick(dt); V.lit += (GV_DK[V.st] - V.lit) * Math.min(1, dt * 1.4); if (V.end) return; V.t += dt;
  if (!me.alive) { if (S.time >= me.respawnAt) gvWake(me); return; }
  // kopyalar
  const alive = S.players.filter(p => p.isBot && p.alive).length, hard = S.cfg.diff === 'zor' ? 1 : S.cfg.diff === 'kolay' ? -1 : 0;
  if (V.st === 1) V.P.core.forEach((c, i) => { if (!V.got[i] && !V.guard[i] && dist(me.x, me.y, c.x, c.y) < 1900) { V.guard[i] = 1; for (let k = 0; k < 2 + hard; k++) gvSpawn(c.x, c.y, 60, 620); } });
  if (V.st === 2 && !V.guard[3] && dist(me.x, me.y, V.P.mac.x, V.P.mac.y) < 1900) { V.guard[3] = 1; for (let k = 0; k < 3 + hard; k++) gvSpawn(V.P.mac.x, V.P.mac.y, 60, 620); }
  if (V.st >= 1 && V.st <= 3 && (V.wv -= dt) <= 0) { V.wv = [0, 24, 20, 9][V.st] - hard * 3; if (alive < (V.st === 3 ? 4 : 3) + hard) gvSpawn(me.x, me.y, 700, 2200); }
  // etkileşim
  const m = gvMark(), near = m && dist(me.x, me.y, m.x, m.y) < GV_R;
  if (V.st <= 2) {
    if (near && me.input.use) { V.h += dt; if ((V.sn = (V.sn || 0) - dt) <= 0) { V.sn = 0.5; emitSnd('click2', m.x, m.y); } } else V.h = Math.max(0, V.h - dt * 2);
    if (V.h >= gvHoldT()) {
      if (V.st === 0) gvStage(1);
      else if (V.st === 1) { const i = V.P.core.indexOf(m), n = V.got.reduce((a, b) => a + b, 0); V.got[i] = 1; V.h = 0; me.hp = Math.min(100, me.hp + 40); gvArm(me); emitSnd('orb', m.x, m.y); subSay([GV_SAY['c' + n]], undefined, [me.name]); if (n >= 2) gvStage(2); }
      else gvStage(3);
    }
  } else if (V.st === 3) {
    V.tm -= dt; if (near || dist(me.x, me.y, m.x, m.y) < 230) { gvStage(4); return; }
    if (V.tm <= 0) { V.boom = 1; emitFx({ t: 'boom', x: r1(me.x), y: r1(me.y), r: 420 }); emitSnd('boom', me.x, me.y); V.late = 1; damage(me, 999, null, 'bomb', false, true); }
  } else if (V.st === 4) bsTick(dt);
  else if (V.st === 5) { me.hp = 100; if (SUB.cur && SUB.cur.lit) V.rv = Math.min(1, V.rv + dt * 0.8); if (!SUB.cur && !SUB.q.length) gvStage(6); }
  else if (V.st === 6 && dist(me.x, me.y, V.P.gate.x, V.P.gate.y) < 40) gvFinish();
}
/* ölen oyuncu: yeni kopya, evrenin kontrol noktasında */
function gvWake(me) {
  const V = S.gv; V.n++; let c = V.P.gate; if (V.st === 4) { const B = V.boss; c = { x: B.cx, y: B.cy }; } else if (V.st === 3) { c = V.P.mac; V.tm = V.tm0; }
  else if (V.st > 0) { const a = [V.P.gen].concat(V.P.core.filter((q, i) => V.got[i])); let bd = 1e9; const m = gvMark() || c; for (const q of a) { const d = dist(q.x, q.y, m.x, m.y); if (d < bd) { bd = d; c = q; } } }
  const L = mapSpots().filter(q => dist(q.x, q.y, c.x, c.y) < (V.st === 4 ? 760 : 420) && (V.st !== 4 || dist(q.x, q.y, V.boss.x, V.boss.y) > 330) && !S.players.some(p => p.isBot && p.alive && dist(p.x, p.y, q.x, q.y) < 480)), s = L.length ? pick(L) : c;
  for (const p of S.players) if (p.isBot && p.alive && dist(p.x, p.y, s.x, s.y) < 380) { p.alive = false; p.hp = 0; }
  gvPlace(me, s.x, s.y); me.armor = 0; gvArm(me); me.prot = S.time + 1.8; if (V.st === 4) bsWake(); const g = gvMark(); if (g) { me.ang = Math.atan2(g.y - s.y, g.x - s.x); me.input.ang = me.ang; LOOK.yaw = me.ang; LOOK.pitch = 0; }
  emitFx({ t: 'rebirth', x: r1(s.x), y: r1(s.y), x2: r1(s.x), y2: r1(s.y) }); subClear(); subSay([V.late ? GV_SAY.late : GV_SAY['d' + (V.n === 2 ? 0 : V.n % 3)]], undefined, [me.name, V.n]); V.late = 0;
}
function gvFinish() {
  const V = S.gv, R = gvRec(); V.end = true; V.fin = performance.now(); R.n = (R.n | 0) + 1; const s = Math.round(V.t); R.nb = !R.b || s < R.b ? 1 : 0; if (R.nb) R.b = s; R.d = R.d === undefined ? V.n - 1 : Math.min(R.d, V.n - 1); const nb = R.nb; delete R.nb; gvRecSave(R);
  V.nt = profUnlock('t', 'sonkopya', true) === 'ok'; subClear(); stSnd('warp'); fnStart({ s, n: V.n, k: V.k, nb, b: R.b, nt: V.nt });
}
