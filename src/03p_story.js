/* =====================================================================
   03p · GİZEMLİ KAPI: istasyondaki karanlık oda, siyah kapşonlu adam ve GÖREV (mode 'gv') — tek oyunculu ya da odadaki herkes birlikte
        (final patronu CERRAH 03q, hikâyenin sonu 08zb)
   · İSTASYON (ST): koridorun sonundaki kapı. Çok oyunculuda kapıyı oda admini açar (ST.md, {t:'rm', k:'st'}); içeri giren herkes sahneyi kendi
     cihazında yaşar, görevi admin kabul eder ve herkes birlikte ışınlanır (ST.mgo, stPull). İçeri girince kapı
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
const ST_ALONE = ['Kapının ardından bir ses: “Bu kapıyı yalnızca oda admini açar.”', 'A voice behind the door: “Only the room admin opens this door.”'];
const ST_OPEN = ['GİZEMLİ KAPI AÇILDI — birlikte girin', 'THE MYSTERIOUS DOOR IS OPEN — go in together'], ST_WAIT = ['Oda admininin kararı bekleniyor…', 'Waiting for the room admin to decide…'];
const stQuiet = () => RM.sp && gvDone(); // sessiz istasyon yalnızca tek oyunculuda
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
function stReset() { Object.assign(ST, { md: 0, mgo: 0, on: false, ph: '', t: 0, door: 0, dw: 0, lit: 0, told: 0, bed: -1, run: -1, runD: 0, ex: null, caf: 0 }); ST.man.on = 0; ST.bag.v = ST.bag.a = ST.bag.n = 0; subClear(); stAskUi(false); stNoteUi(null); }
function stPhase(ph) { ST.ph = ph; ST.t = 0; }
function stUse(u) {
  const me = RM.me, say = (a, c) => showMsg(null, stL(a), c || PAL.teal);
  if (u.k === 'gizem') {
    if (!RM.sp && NET.mode !== 'host') { if (!ST.md) { say(ST_ALONE, PAL.red); stSnd('lock'); } return; }
    if (!RM.sp && !ST.md) { ST.md = 1; stCast(); say(ST_OPEN, PAL.gold); }
    if (!ST.dw) { ST.dw = 1; ST.dwT = 0; stSnd('grind'); }
  } else if (u.k === 'man' || u.k === 'cuppe') stBegin(true);
  else if (RM.sp && gvDone() && (u.k === 'kahve' || u.k === 'oto')) { say(ST_OFF[u.k === 'oto' ? 1 : 0], PAL.dim); stSnd('lock'); }
  else if (u.k === 'kahve') { say(ST_COFFEE[Math.min(ST_COFFEE.length - 1, ST.cafN = (ST.cafN === undefined ? 0 : ST.cafN + 1) % 5)]); ST.caf = performance.now() + 25000; stSnd('coffee'); }
  else if (u.k === 'sp') spUse(u); else if (u.k === 'hm') hmUse(u); else if (u.k === 'an') anUse(u.a); else if (u.k === 'tw' || u.k === 'npc' || u.k === 'top' || u.k === 'cik' || u.k === 'car' || u.k === 'inis') twUse(u); else if (u.k === 'rx') rxUse(u); else if (u.k === 'gir' || u.k === 'ml' || u.k === 'kat' || u.k === 'arka' || u.k === 'cikis' || u.k === 'asan' || u.k === 'gy' || u.k === 'mt') inUse(u);
  else if (u.k === 'oto') { say(pick(ST_VEND)); stSnd('vend'); }
  else if (u.k === 'not') stNoteUi(u.i);
  else if (u.k === 'yat') { stBed(u.b); if (u.b === 8 && !tdNight()) showMsg(null, L2('Gece olunca burada uyuyabilirsin', 'You can sleep here when it is night'), PAL.dim); }
  else if (ST_GYM[u.k]) stEx(u.k); else if (u.k === 'rep') stRep();
  else if (u.k === 'kalk') { if (ST.run >= 0) stRun(-1); else stBed(-1); }
  else if (u.k === 'kos') stRun(u.x < 1000 ? 0 : 1);
  else if (u.k === 'kum') { const B = ST.bag; B.v += 3.4; B.n++; B.t = 2.5; B.d = Math.atan2(u.y - me.y, u.x - me.x); stSnd('bag'); }
}
/* yatak: uzan / kalk (kamera ranzada, 07s rmCamera) · koşu bandı: yerinde koşu */
const ST_BED = [[534, -607, 0], [534, -517, 0], [826, -517, Math.PI], [826, -607, Math.PI], [-556, 416, Math.PI, 52, 0.12], [-464, 416, Math.PI, 56, 0.08], [-408, 1046, Math.PI / 2, 58, 0], [6384, 130, Math.PI, 46, 0.1], [6034, 104, 0, 44, 0.35]], ST_RUNX = [950, 1040];
function stBed(i) { const me = RM.me; if (!me) return; if (i >= 0) { ST.bx = me.x; ST.by = me.y; ST.bed = i; ST.ld = 0; LOOK.yaw = ST_BED[i][2]; LOOK.pitch = ST_BED[i][4] === undefined ? 0.5 : ST_BED[i][4]; AU.play('rustle'); } else if (ST.bed >= 0) { ST.bed = -1; LOOK.pitch = 0; AU.play('rustle'); } }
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
function stLines() { const R = gvRec(); subClear(); subSay(stQuiet() ? ST_MEM : R.k ? ST_AGAIN : ST_INTRO, stQuiet() ? '' : undefined); R.k = (R.k | 0) + 1; gvRecSave(R); }
/* satır atla / hepsini atla */
function stNext() { if (!ST.on) return false; if (ST.ph === 'in' && ST.t > 1.2) ST.t = Math.max(ST.t, 5.2); else if (ST.ph === 'say' || ST.ph === 'no') subNext(); return true; }
function stSkip() { if (!ST.on) return false; if (ST.ph === 'in') { ST.t = Math.max(ST.t, 5.2); } else if (ST.ph === 'say') subClear(); else if (ST.ph === 'ask') stAnswer(false); return true; }
function stAnswer(yes) {
  if (!ST.on || ST.ph !== 'ask') return; stAskUi(false); subClear(); if (!yes && stQuiet()) { ST.on = false; stPhase(''); return; }
  if (yes && !RM.sp && NET.mode !== 'host') return; // kararı oda admini verir
  if (yes) { if (!RM.sp) { ST.mgo = 1; stCast(); } stPhase('tp'); subSay([ST_YES]); stSnd('warp'); } else { stPhase('no'); subSay([ST_NO]); ST.dw = 1; stSnd('grind'); }
}
/* çok oyunculu: kapı / karar herkese gider (host) · alan taraf */
function stCast() { if (NET.mode === 'host') broadcast({ t: 'rm', k: 'st', d: ST.md ? 1 : 0, go: ST.mgo ? 1 : 0 }); }
function stNet(d) {
  if (d.go && !ST.mgo) { ST.mgo = 1; stPull(); return; }
  if (!!d.d !== !!ST.md) { ST.md = d.d ? 1 : 0; if (ST.md && RM.on && !ST.on) { ST.dw = 1; ST.dwT = 0; stSnd('grind'); showMsg(null, stL(ST_OPEN), PAL.gold); } }
}
/* admin görevi kabul etti: nerede olursan ol ışınlanırsın */
function stPull() {
  if (!RM.on || !RM.me) { rmLoad(true, L2('GÖREV: NOVA-0', 'MISSION: NOVA-0')); return; }
  if (ARC.on) arcClose(); if (RMI.chat) rmChat(false); stAskUi(false); stNoteUi(null); if (RM.panel) { RM.panel = false; rmBody(); rmBtns(); } if (ST.bed >= 0) stBed(-1); if (ST.run >= 0) stRun(-1); if (ST.ex) stEx('');
  ST.on = true; ST.told = 1; ST.cam0 = RM.cam; stPhase('tp'); subClear(); subSay([ST_YES]); stSnd('warp');
}
/* her kare (rmMove) */
function stTick(dt) {
  const me = RM.me; if (!me) return; ST.t += dt; ST.ld = (ST.ld || 0) + dt; const z = rmZone(me.x, me.y), M = ST.man;
  // kapı
  if (RM.seq.ph !== 'idle' && !ST.on) { ST.dw = 0; if (ST.bed >= 0) stBed(-1); if (ST.run >= 0) stRun(-1); if (ST.ex) stEx(''); if (z === 5) { me.x = 1200; me.y = -116; } }
  ST.dwT += dt; if (ST.md && !ST.on && RM.seq.ph === 'idle') ST.dw = 1; if (ST.dw && !ST.md && !ST.on && z !== 5 && ST.door >= 1 && ST.dwT > 14 && me.x < RMW.hx1 - 70) { ST.dw = 0; stSnd('slam'); }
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
  } else if (ST.ph === 'say') { if (!subTick(dt)) { stPhase('ask'); if (RM.sp || NET.mode === 'host') stAskUi(true); } if ((ST.hb -= dt) <= 0) { ST.hb = 1.5; stSnd('heart'); } }
  else if (ST.ph === 'no') { if (!subTick(dt)) { ST.on = false; stPhase(''); } }
  else if (ST.ph === 'tp') { subTick(dt); if (ST.t > 2.6) { ST.on = false; stPhase(''); if (RM.sp || NET.mode === 'host') gvStart(); else rmLoad(true, L2('GÖREV: NOVA-0', 'MISSION: NOVA-0')); } }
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
    else if (k === 'tick' || k === 'tock') { const f = k === 'tick' ? 1900 : 1350; AU.tone(o, t, 0.035, 'square', f, f * 0.7, 0.16); AU.noise(o, t, 0.05, 'bandpass', f * 1.4, f * 0.8, 0.5, 5); AU.tone(o, t, 0.09, 'sine', 170, 90, 0.5); }
    else if (k === 'whistle' || k === 'lastwh') { const L = k === 'whistle' ? [[0, 0.16], [0.22, 0.75]] : [[0, 0.3], [0.42, 0.3], [0.86, 2.6]], lf = c.createOscillator(), lg = c.createGain(); lf.frequency.value = 34; lg.gain.value = 190; lf.connect(lg); lf.start(t); lf.stop(t + 4); for (const [q, d] of L) for (const [f, a] of [[2900, 0.2], [3060, 0.14], [5800, 0.05]]) { const s = c.createOscillator(), g = c.createGain(); s.frequency.value = f; lg.connect(s.frequency); g.gain.setValueAtTime(0.0001, t + q); g.gain.linearRampToValueAtTime(a, t + q + 0.02); g.gain.setValueAtTime(a, t + q + d * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + q + d); s.connect(g); g.connect(o); s.start(t + q); s.stop(t + q + d + 0.02); } AU.noise(o, t, 0.5, 'bandpass', 3000, 3000, 0.12, 4); }
    else if (k === 'rewind') { for (let i = 0; i < 16; i++) { const q = t + 0.15 + i * 0.055; AU.tone(o, q, 0.05, 'sawtooth', 500 + i * 130 + R() * 200, 900 + i * 160, 0.09); AU.noise(o, q, 0.04, 'bandpass', 1400 + i * 260, 900, 0.3, 4); } AU.tone(o, t, 1.2, 'sine', 900, 60, 0.3); }
    else if (k === 'birds') { for (let i = 0; i < 14; i++) { const q = t + 0.2 + i * 0.75 + R() * 0.4, f = 2400 + R() * 1500; for (let j = 0; j < 2 + (R() * 3 | 0); j++) AU.tone(o, q + j * 0.11, 0.08, 'sine', f, f * (1.1 + R() * 0.3), 0.07); } }
    else if (k === 'door') { AU.noise(o, t, 0.09, 'lowpass', 900, 300, 0.9, 1); AU.tone(o, t, 0.16, 'sine', 120, 62, 0.8); AU.noise(o, t + 0.12, 0.1, 'bandpass', 1500, 900, 0.2, 2); }
    else if (k === 'engine') { AU.tone(o, t, 0.95, 'sawtooth', 58, 64, 0.16, 0.12); AU.tone(o, t, 0.95, 'triangle', 116, 127, 0.1, 0.12); AU.noise(o, t, 0.95, 'lowpass', 240, 300, 0.32, 0.7, 0.1); }
    else if (k === 'brake') { AU.noise(o, t, 1.5, 'bandpass', 2600, 1300, 0.55, 5, 0.06); AU.tone(o, t, 1.4, 'sawtooth', 1250, 720, 0.07, 0.05); AU.noise(o, t + 1.45, 0.25, 'lowpass', 500, 120, 0.9, 0.8); }
    else if (k === 'drone') { for (const f of [41, 61.5, 82.6]) AU.tone(o, t, 11, 'sawtooth', f, f * 0.98, 0.11, 2.5); AU.noise(o, t, 11, 'lowpass', 180, 420, 0.22, 0.8, 3); }
    else if (k === 'beep') { AU.tone(o, t, 0.07, 'sine', 760, 760, 0.5); AU.tone(o, t, 0.05, 'triangle', 1520, 1500, 0.14); }
    else if (k === 'bag') { AU.tone(o, t, 0.14, 'sine', 130, 62, 0.9); AU.noise(o, t, 0.08, 'lowpass', 1300, 400, 0.8, 1); AU.noise(o, t + 0.12, 0.2, 'bandpass', 2600, 1800, 0.05, 3); }
  } catch (e) { }
}

/* ---------- GÖREV (mode 'gv'): tek oyunculu ya da odadaki herkes birlikte (host yürütür, durum 'gv' / 'gp' / 'gb' alanlarıyla gider) ---------- */
const GV_MAP = 8, GV_POOL = 6, GV_DK = [0.3, 0.8, 0.8, 0.95, 1.15, 1.1, 1.1]; // harita: UZAY ÜSSÜ · evreye göre ışık (jeneratör çalışana kadar çok karanlık)
function gvOn() { return !!(S && S.gv); }
/* takım 0 = oyuncular (kopanın yerine geçen bot dahil), takım 1 = kopyalar */
function gvHum(al) { return S.players.filter(p => p.team === 0 && !p.isBot && (!al || p.alive)); }
function gvFoes() { return S.players.filter(p => p.team === 1 && p.alive); }
function gvMe() { return S.pmap[G.myId] || viewer(); } // izleyicide takip edilen oyuncu
function gvNear(x, y, al) { let b = null, bd = 1e9; for (const p of S.players) { if (p.team !== 0 || (al !== false && !p.alive)) continue; const d = dist(p.x, p.y, x, y) + (p.isBot ? 400 : 0); if (d < bd) { bd = d; b = p; } } return b; }
/* telsiz / alt yazı herkese kendi dilinde: i = metin kimlikleri ('S.go'), c: öncekileri sil, b: konuşan (1 Cerrah, 2 Hakem), id: yalnızca o oyuncu, a: {1} */
function gvSay(i, o) { emit(Object.assign({ k: 'gs', i: [].concat(i) }, o || {})); }
function gvSayEv(ev) {
  if (ev.id && ev.id !== G.myId) return; if (ev.c) subClear(); const T = { S: GV_SAY, B: BS_SAY, E: { all: GV_END }, D: DW_SAY, G: GF_SAY, Q: Q_SAY }, me = S.pmap[G.myId];
  for (const q of ev.i) { const [t, k] = q.split('.'), L = (T[t] || {})[k]; if (L) subSay(Array.isArray(L[0]) ? L : [L], ev.b ? stL(ev.b === 2 ? DW_N : ev.b > 2 ? Q_N[ev.b] : S.gv && S.gv.gf ? GF_N : BS_N) : ev.b === 0 ? '' : undefined, [me ? String(me.name).replace(/ \(BOT\)$/, '') : '???', ev.a === undefined ? '' : ev.a]); }
}
/* görev efektleri (her cihazda) */
function gvFx(o) { emit(Object.assign({ k: 'gf' }, o)); }
function gvFxEv(ev) {
  const V = S.gv, mine = ev.id === G.myId; if (!V) return;
  if (ev.f === 'sh') UIS.shake = Math.max(UIS.shake, +ev.v || 0);
  else if (ev.f === 'wk') { if (mine) { LOOK.yaw = +ev.a || 0; LOOK.pitch = 0; G.spec = null; } }
  else if (ev.f === 'tp') bsTpFx(ev);
  else if (ev.f === 'am') { if (mine) { showMsg(null, L2('MERMİ GELDİ', 'AMMO DELIVERED'), PAL.teal); AU.play('reload'); } }
  else if (ev.f === 'bh') { if (V.boss) V.boss.hitT = 0.12; if (mine) { UIS.hit = 0.22; UIS.hitHs = !!ev.c; AU.play(ev.c ? 'hs' : 'hit'); UIS.dmgNums.push({ x: ev.x, y: ev.y, txt: String(ev.n), c: ev.c ? '#ffd166' : ev.o ? '#ffffff' : '#93a0ad', t: 0.8, ox: rand(-26, 26) }); } }
  else if (ev.f === 'fin') gvFinal(ev);
  else if (!gfFxEv(ev) && !qFxEv(ev)) dwFxEv(ev);
}
/* kadro: oyuncular + uyanacak kopyaları (aynı ad ve görünüm; istemciler kozmetiği 'start'tan alır) */
function gvRoster(H, cfg) {
  const L = H.map(h => Object.assign({}, h, { team: 0, bot: false })); if (cfg.s2 || cfg.sk) return L; if (cfg.gf) L.push(...gfRoster(H));
  for (let i = 0, n = Math.min(12, GV_POOL + 2 * (H.length - 1)); i < n; i++) { const q = H[i % H.length]; L.push({ id: 'k' + i, name: q.name, team: 1, agent: q.agent, bot: true, cos: q.cos }); } return L;
}
const gvCfg = (k, d) => ({ mode: 'gv', s2: +k === 1 ? 1 : 0, gf: +k === 2 ? 1 : 0, sk: +k > 2 ? +k : 0, map: +k === 1 ? 0 : +k > 2 ? qMap(+k) : GV_MAP, teamSize: 1, fill: false, diff: d || 'normal', ff: false, tod: 2 });
/* başlat: k 0 HİKÂYE 1 · 1 HİKÂYE 2 (03r) · 2 BÜYÜK FİNAL (03s) · 3–5 HİKÂYE 3–5 (03t) · çok oyunculuda host, lobideki herkesle */
function gvStart(k, AG) { // AG: maçtan inenlerin ajanları (03r dwGo)
  AU.init(); AU.resume(); const mp = NET.mode === 'host' && NET.lobby; if (!mp) { if (NET.mode !== 'off') netShutdown(); NET.mode = 'off'; G.myId = 'h'; } const ag = ST.agent = RM.me ? RM.me.agent : ST.agent || 'mist';
  k = +k || 0; rmLoad(true, k > 2 ? stL(ENDS[k].n) : k === 2 ? L2('BÜYÜK FİNAL', 'GRAND FINALE') : k === 1 ? L2('KAT SIFIR', 'FLOOR ZERO') : L2('GÖREV: NOVA-0', 'MISSION: NOVA-0'));
  setTimeout(() => {
    if (G.running) return; subClear(); let H = [{ id: 'h', name: playerName(), team: 0, agent: ag, bot: false, cos: SHOP.cos() }];
    if (mp) { if (NET.mode !== 'host' || !NET.lobby) return; ST.mgo = 0; H = NET.lobby.players.filter(p => !p.bot && (p.id === hostId() || NET.conns[p.id])).map(p => ({ id: p.id, name: p.name, team: 0, agent: (AG && AG[p.id]) || (p.id === G.myId ? ag : RM.P[p.id] && RM.P[p.id].agent) || AGENT_IDS[0], bot: false, cos: p.cos ? cosClean(p.cos) : undefined, uid: p.uid || undefined })); for (const id in NET.conns) NET.conns[id]._last = performance.now() + 20000; }
    const c = gvCfg(k, mp ? NET.lobby.cfg.diff : $('spDiff').value); launchGame(gvRoster(H, c), c);
  }, 1300);
}
function gvPath(a, b) { const p = findPath(a.x, a.y, b.x, b.y); if (!p) return 1e9; let l = 0, q = a; for (const c of p) { l += dist(q.x, q.y, c.x, c.y); q = c; } return l; }
function gvBlank(c) { const s2 = c.s2, gf = c.gf; return { s2: s2 ? 1 : 0, gf: gf ? 1 : 0, sk: c.sk | 0, q: null, ct: 0, st: 0, hs: [0, 0, 0], got: [0, 0, 0], n: 1, pn: {}, kc: 1, k: 0, t: 0, tm: 0, tm0: 0, wv: 6, end: false, open: 0, guard: [0, 0, 0, 0], lit: s2 ? 0.5 : gf || c.sk ? 0.7 : 0, P: null, boom: 0 }; }
function gvCreate(roster, cfg) {
  if (cfg.s2) dwLoadMap(); else loadMap(cfg.map); S = newState(cfg); HIST.length = 0;
  for (const r of roster) { const p = makePlayer(r); if (r.team === 1) { p.alive = false; p.hp = 0; p.base = r.name; } S.players.push(p); S.pmap[p.id] = p; }
  if (!roster.some(r => r.team === 1) && !cfg.s2 && !cfg.sk) for (const r of gvRoster(roster, cfg).slice(roster.length)) { const p = makePlayer(r); p.alive = false; p.hp = 0; p.base = r.name; S.players.push(p); S.pmap[p.id] = p; }
  S.round = 1; S.phase = 'live'; S.phaseT = 1e6; S.cfg.ff = false; S.cards = null; S.rb = []; S.orbs = []; S.heal = (MAPDATA.heal || []).map(h => ({ id: h.id, x: h.x, y: h.y, cd: 0 })); S.known = [{}, {}]; S.plan = cfg.s2 || cfg.sk ? null : makeRoundPlan();
  S.bomb = { state: 'none', carrier: null, x: 0, y: 0, t: 0, site: null, defuser: null, prog: 0, half: false }; glReset(); S.gv = gvBlank(cfg); for (const p of gvHum()) S.gv.pn[p.id] = 1;
  if (cfg.s2) { dwCreate(); return; } if (cfg.sk) { qCreate(); return; }
  const c0 = tc(...MAPDATA.spawns.atk[0]), st = findFree(c0.x, c0.y, PR), sp = mapSpots(), F = q => { // kamera odasının içine / kapısına düşmez (orada KULLAN kameraları açar)
      const f = findFree(q.x, q.y, PR), cam = (x, y) => { const X = Math.floor(x / TILE), Y = Math.floor(y / TILE); for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (CAMMASK[(Y + b) * MW + X + a]) return true; return false; }; if (!CAMR || !cam(f.x, f.y)) return { x: f.x, y: f.y };
      let b = null, bd = 1e9; for (const s of sp) { const d = dist(s.x, s.y, f.x, f.y); if (d < bd && !cam(s.x, s.y) && !circleHits(s.x, s.y, 46)) { bd = d; b = s; } } return b ? { x: b.x, y: b.y } : { x: f.x, y: f.y }; }, sn = snSpots();
  // yerler: geçit (doğuş), jeneratör (~1500 birim ötede), çekirdekler A / orta / B, makine öbür uçta
  let gen = st, bd = 1e9; for (const q of sp) { const d = Math.abs(dist(q.x, q.y, st.x, st.y) - 1300); if (d < bd && !losClear(q.x, q.y, st.x, st.y)) { const l = gvPath(st, q); if (l < 3200 && d + (l - 1300) * 0.2 < bd) { bd = d + (l - 1300) * 0.2; gen = q; } } }
  const A = F(tc(...MAPDATA.sites.A.center)), B = F(tc(...MAPDATA.sites.B.center)), mid = F(sn[Math.min(2, sn.length - 1)]), mac = F(tc(...MAPDATA.defCenter));
  S.gv.P = { gen: { x: gen.x, y: gen.y }, core: [A, mid, B], mac, gate: { x: st.x, y: st.y } };
  gvHum().forEach((p, i) => { const q = gvAround(st.x, st.y, i); gvPlace(p, q.x, q.y); gvArm(p); gvLook(p, S.gv.gf ? A : gen); }); subClear(); if (S.gv.gf) gfCreate(); else gvSay('S.go');
}
/* merkezin çevresinde i. oyuncuya yer */
function gvAround(x, y, i) { if (!i) return { x, y }; for (const r of [52, 84, 120]) { const a = i * 1.05 + r, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r; if (!circleHits(X, Y, PR) && walkLine(x, y, X, Y, PR)) return { x: X, y: Y }; } return { x, y }; }
function gvLook(p, m) { p.ang = Math.atan2(m.y - p.y, m.x - p.x); p.input.ang = p.ang; if (p.id === G.myId) { LOOK.yaw = p.ang; LOOK.pitch = 0; } else gvFx({ f: 'wk', id: p.id, a: r2(p.ang) }); }
function gvPlace(p, x, y) { p.alive = true; p.hp = 100; p.st = {}; p.imp = null; p.vx = p.vy = 0; p.jz = p.jvz = 0; p.crouch = false; p.dotAcc = {}; p.fireCD = 0; p.bloom = 0; p.zoneSlow = p.zoneFire = 1; p.rebirth = null; p.respawnAt = 0; p.reloadT = 0; p.scoped = false; setPos(p, x, y); p.input = Object.assign(blankInput(), { ang: p.ang, fp: p.lastFp, jc: p.lastJc }); S.corpses = S.corpses.filter(c => c.id !== p.id); }
function gvArm(p, wid) {
  if (p.team === 1) { const w = WEAPONS[wid]; p.primary = w.slot === 1 ? wid : null; p.secondary = w.slot === 1 ? 'classic' : wid; p.slot = w.slot; p.ammo = { classic: { mag: 12, res: 90 } }; p.ammo[wid] = { mag: w.mag, res: w.mag * 8 }; p.armor = 0; return; }
  p.primary = p.primary || 'vandal'; p.secondary = p.secondary || 'classic'; p.slot = 1; p.armor = Math.max(p.armor, 50); p.ch = { q: 0, e: 0 }; p.ult = 0;
  for (const id of [p.primary, p.secondary]) p.ammo[id] = { mag: WEAPONS[id].mag, res: Math.max(WEAPONS[id].mag * 5, 60) };
}
/* kopya uyandır: (x, y) çevresinde, hiçbir oyuncunun görmediği bir yerde */
function gvSpawn(x, y, dMin, dMax) {
  const V = S.gv, H = gvHum(true), p = S.players.find(q => q.team === 1 && !q.alive && S.time > (q.respawnAt || 0)); if (!p) return null; let L = [];
  for (const q of mapSpots()) { const d = dist(q.x, q.y, x, y); if (d < dMin || d > dMax || H.some(m => { const e = dist(q.x, q.y, m.x, m.y); return e < 520 || (e < 1500 && losClear(q.x, q.y, m.x, m.y)); })) continue; L.push(q); }
  if (!L.length) return null; const s = pick(L); V.kc++; p.name = (p.base || 'Ajan') + ' #' + (V.n + V.kc); gvPlace(p, s.x, s.y); p.hp = S.cfg.diff === 'kolay' ? 55 : S.cfg.diff === 'zor' ? 90 : 70; gvArm(p, pick(V.st < 2 ? ['classic', 'spectre', 'mpist'] : ['spectre', 'vandal', 'pump'])); p.ang = rand(-3, 3); p.ctrl = 'bot'; p.ai = newAI(p); p.ai.buyDone = true; p.ai.gx = { x, y };
  emitFx({ t: 'rebirth', x: r1(s.x), y: r1(s.y), x2: r1(s.x), y2: r1(s.y) }); return p;
}
/* bot hedefi (05 arGoal): gördüğünü kovala, yoksa oyuncunun bulunduğu yere yaklaş ya da yerini koru · kopan oyuncunun botu arkadaşını izler */
function gvGoal(p, ai) {
  const V = S.gv; let me = gvNear(p.x, p.y); if (p.team === 0) { const H = gvHum(true); me = H[0] || p; if (dist(p.x, p.y, me.x, me.y) < 260) return { x: p.x, y: p.y, key: 'gw', hold: true }; }
  if (ai.lk && S.time - ai.lk.t < 5) return { x: ai.lk.x, y: ai.lk.y, key: 'gk' + ((ai.lk.x / 160) | 0) + '_' + ((ai.lk.y / 160) | 0) };
  if (!ai.gt || S.time > ai.gt) { ai.gt = S.time + rand(4, 8); const h = p.team === 0 || V.st >= 3 || Math.random() < 0.6, c = h && me ? me : ai.gx || me || p, f = findFree(c.x + rand(-260, 260), c.y + rand(-260, 260), PR); ai.gp = { x: f.x, y: f.y, n: ((ai.gp && ai.gp.n) | 0) + 1 }; }
  return { x: ai.gp.x, y: ai.gp.y, key: 'gv' + ai.gp.n, hold: dist(p.x, p.y, ai.gp.x, ai.gp.y) < 40 };
}
function gvOnKill(t, att) { t.respawnAt = S.time + 3; if (t.team === 1 && att && att.team === 0) S.gv.k++; }
/* şu anki işaretler: [{x, y}, hs sırası, erişim yarıçapı (yoksa GV_R)] */
function gvMarksI() {
  const V = S.gv; if (!V || V.end || !V.P) return []; if (V.s2) return dwMarksI(); if (V.gf) return gfMarksI(); if (V.sk) return qMarksI(); if (V.st === 0) return [[V.P.gen, 0]]; if (V.st === 1) return V.P.core.map((c, i) => [c, i]).filter(q => !V.got[q[1]]); if (V.st === 2) return [[V.P.mac, 0]]; if (V.st === 4) return V.boss ? [[V.boss, -1]] : []; return [[V.P.gate, -1]];
}
function gvMarks() { return gvMarksI().filter(q => !q[3]).map(q => q[0]); }
/* oyuncunun yanında durduğu işaret (birden çoksa en yakını) */
function gvMarkAt(p, x) { let b = null, bd = 1e9; for (const q of gvMarksI()) { const d = dist(p.x, p.y, q[0].x, q[0].y); if (q[1] >= 0 && d < (q[2] || GV_R) * (x || 1) && d < bd) { bd = d; b = q; } } return b; }
function gvMark(p) { const me = p || gvMe(); let b = null, bd = 1e9; for (const m of gvMarks()) { const d = me ? dist(me.x, me.y, m.x, m.y) : 0; if (d < bd) { bd = d; b = m; } } return b; }
function gvHoldT(i) { const V = S.gv; return V.s2 ? dwHoldT(i) : V.gf ? gfHoldT() : V.sk ? qHoldT() : [3, 2, 4][V.st] || 0; }
const GV_R = 84;
/* yanımdaki işin ilerlemesi (0–1) */
function gvMyHold() { const me = S.pmap[G.myId], q = me && gvMarkAt(me, 1.4), T = q ? gvHoldT(q[1]) : 0; return T ? clamp(S.gv.hs[q[1]] / T, 0, 1) : 0; }
/* basılı tutulan işler: birden çok kişi aynı işi hızlandırır; biten işaretin sırası, yoksa −1 */
function gvHoldTick(dt) {
  const V = S.gv, H = gvHum(true).filter(p => p.input.use).map(p => gvMarkAt(p)); let done = -1; for (const [m, i] of gvMarksI()) { const T = i < 0 ? 0 : gvHoldT(i); if (!T) continue; const n = H.filter(q => q && q[1] === i).length;
    if (n) { V.hs[i] += dt * (1 + 0.5 * (n - 1)); if ((V.sn = (V.sn || 0) - dt) <= 0) { V.sn = 0.5; emitSnd('click2', m.x, m.y); } } else V.hs[i] = Math.max(0, V.hs[i] - dt * 2); if (V.hs[i] >= T) done = i; }
  return done;
}
function gvHeal(full) { for (const p of gvHum(true)) { p.hp = full ? 100 : Math.min(100, p.hp + 40); gvArm(p); } }
function gvDropFoes() { for (const p of gvFoes()) { p.alive = false; p.hp = 0; emitFx({ t: 'rebirth', x: r1(p.x), y: r1(p.y), x2: r1(p.x), y2: r1(p.y) }); } }
function gvStage(i) {
  const V = S.gv, G0 = V.P.gate; V.st = i; V.hs = [0, 0, 0]; V.wv = [0, 10, 12, 4, 0, 0, 0][i]; if (i > 0 && i < 5) gvHeal(true);
  if (i === 1) { gvSay('S.pow'); emitSnd('ult', V.P.gen.x, V.P.gen.y); }
  else if (i === 3) { V.tm = V.tm0 = Math.round(gvPath(V.P.mac, G0) / (RUN * 0.78)) + 16; gvSay('S.set', { c: 1 }); emitSnd('lock', V.P.mac.x, V.P.mac.y); }
  else if (i === 4) bsStart();
  else if (i === 5) { gvDropFoes(); V.rv = 0; if (V.gf) { V.E = []; gfRing(V.P.cz.x, V.P.cz.y, 190, 6, 'i'); const q = gfSpot(V.P.cz.x, V.P.cz.y, 120, 2.2); Object.assign(V.hk, { x: q.x, y: q.y, st: 'down' }); gvSay('G.e1', { c: 1 }); gvSay('G.e2', { b: 2 }); gvSay('G.e3'); } else gvSay('E.all', { c: 1 }); }
  else if (i === 6) { V.open = 1; emitSnd('ult', G0.x, G0.y); }
}
/* ortak simülasyon adımı (görev ve HİKÂYE 2) */
function gvSim(dt) {
  S.time += dt; for (const p of S.players) if (p.ctrl === 'bot' && p.alive && p.ai) botUpdate(p, dt); if (S.gv.gf) gfAim();
  updateZones(dt); for (const p of S.players) updateStatus(p, dt);
  for (const p of S.players) if (p.alive) { if (p.ctrl !== 'remote') movePlayer(p, dt, p.input); else p.spd = p.netMv * RUN; }
  separatePlayers(); for (const p of S.players) updateCombat(p, dt);
  updateProjectiles(dt); updateDeps(dt); updateBeams(dt); updateTWalls(dt); glTick(); updateHeal(dt); footstepsHear(dt); recordHistory();
  for (const p of S.players) if (p.alive) { const o = p._lp || (p._lp = { x: p.x, y: p.y, vx: 0, vy: 0 }), k = Math.min(1, dt * 9), vx = (p.x - o.x) / dt, vy = (p.y - o.y) / dt; if (Math.abs(vx) + Math.abs(vy) < 1500) { o.vx += (vx - o.vx) * k; o.vy += (vy - o.vy) * k; } o.x = p.x; o.y = p.y; } // gerçek hız (uzak oyuncularda da): Cerrah nişanı öne alır
}
/* her cihazda: alt yazı, ışık, sayaçların yumuşatılması (istemcide ayrıca patronun yeri) */
function gvLocal(dt) { const V = S.gv; subTick(dt); V.lit += ((V.s2 ? dwLight() : V.gf ? 1.05 : V.sk ? qLight() : GV_DK[V.st]) - V.lit) * Math.min(1, dt * 1.4); if (V.st === 5 && !V.s2 && SUB.cur && SUB.cur.lit) V.rv = Math.min(1, (V.rv || 0) + dt * 0.8); if (V.s2) dwLocal(dt); if (V.q) qLocal(dt); if (V.gf && G.mode === 'client') { const K = V.hk, k = Math.min(1, dt * 12); for (const e of V.E || []) if (e.nx !== undefined) { e.x = e.nx; e.y = e.ny; e.a = e.na; } if (K && K.nx !== undefined) { K.x = K.nx; K.y = K.ny; K.h = K.nh; K.a += angDiff(K.a, K.na) * k; K.t -= dt; } } }
function gvClientTick(dt) { const V = S.gv; gvLocal(dt); if (V.end) return; V.t += dt; if (V.tm > 0) V.tm = Math.max(0, V.tm - dt); if (V.boss) bsClientTick(dt); }
function gvTick(dt) {
  const V = S.gv; gvSim(dt); gvLocal(dt); if (V.end) return; V.t += dt; if (V.s2) { dwTick(dt); return; } if (V.sk) { qTick(dt); return; }
  for (const p of S.players) if (p.team === 0 && !p.alive && S.time >= p.respawnAt && !(gfAlly(p) && !V.got[+p.id[1]])) gvWake(p);
  const H = gvHum(true), hard = S.cfg.diff === 'zor' ? 1 : S.cfg.diff === 'kolay' ? -1 : 0, ex = Math.max(0, gvHum().length - 1); if (!H.length) return;
  // kopyalar
  const alive = gvFoes().length, any = (q, r) => H.some(p => dist(p.x, p.y, q.x, q.y) < r); if (V.gf) { gfTick(dt, H, any); return; }
  if (V.st === 1) V.P.core.forEach((c, i) => { if (!V.got[i] && !V.guard[i] && any(c, 1900)) { V.guard[i] = 1; for (let k = 0; k < 2 + hard + ex; k++) gvSpawn(c.x, c.y, 60, 620); } });
  if (V.st === 2 && !V.guard[3] && any(V.P.mac, 1900)) { V.guard[3] = 1; for (let k = 0; k < 3 + hard + ex; k++) gvSpawn(V.P.mac.x, V.P.mac.y, 60, 620); }
  if (V.st >= 1 && V.st <= 3 && (V.wv -= dt) <= 0) { V.wv = [0, 24, 20, 9][V.st] - hard * 3; const p = pick(H); if (alive < (V.st === 3 ? 4 : 3) + hard + ex) gvSpawn(p.x, p.y, 700, 2200); }
  if (V.st <= 2) {
    const i = gvHoldTick(dt); if (i < 0) return;
    if (V.st === 0) gvStage(1);
    else if (V.st === 1) { const m = V.P.core[i], n = V.got.reduce((a, b) => a + b, 0); V.got[i] = 1; V.hs[i] = 0; gvHeal(); emitSnd('orb', m.x, m.y); gvSay('S.c' + n); if (n >= 2) gvStage(2); }
    else gvStage(3);
  } else if (V.st === 3) {
    V.tm -= dt; if (any(V.P.gate, 230)) { gvStage(4); return; }
    if (V.tm <= 0) { V.boom = 1; V.late = 1; V.tm = V.tm0; for (const p of H) { emitFx({ t: 'boom', x: r1(p.x), y: r1(p.y), r: 420 }); damage(p, 999, null, 'bomb', false, true); } emitSnd('boom', H[0].x, H[0].y); }
  } else if (V.st === 4) bsTick(dt);
  else if (V.st === 5) { for (const p of H) p.hp = 100; if (!SUB.cur && !SUB.q.length) gvStage(6); }
  else if (V.st === 6 && any(V.P.gate, 40)) gvFinish();
}
/* ölen oyuncu: yeni kopya, evrenin kontrol noktasında · arkadaşı ayaktaysa onun yanında */
function gvWake(p) {
  const V = S.gv, al = gfAlly(p); if (!al) { V.n++; V.pn[p.id] = (V.pn[p.id] || 1) + 1; } let c = gvAnchor(); const mate = gvHum(true).find(q => q !== p);
  if (V.st === 4) { const B = V.boss; c = { x: B.cx, y: B.cy }; } else if (mate) c = mate; else if (V.st === 3) { c = V.P.mac; V.tm = V.tm0; }
  else if (V.st > 0) { const a = [V.P.gen].concat(V.P.core.filter((q, i) => V.got[i])); let bd = 1e9; const m = gvMark(p) || c; for (const q of a) { const d = dist(q.x, q.y, m.x, m.y); if (d < bd) { bd = d; c = q; } } }
  const L = mapSpots().filter(q => dist(q.x, q.y, c.x, c.y) < (V.st === 4 ? 760 : 420) && (V.st !== 4 || dist(q.x, q.y, V.boss.x, V.boss.y) > 330) && !gvFoes().some(o => dist(o.x, o.y, q.x, q.y) < 480)), s = L.length ? pick(L) : c;
  for (const o of gvFoes()) if (dist(o.x, o.y, s.x, s.y) < 380) { o.alive = false; o.hp = 0; }
  gvPlace(p, s.x, s.y); p.armor = 0; gvArm(p); p.prot = S.time + 1.8; if (p.ctrl === 'bot') { p.ai = newAI(p); p.ai.buyDone = true; } if (V.st === 4 && !al) bsWake(!!mate); const g = gvMark(p); if (g) gvLook(p, g);
  emitFx({ t: 'rebirth', x: r1(s.x), y: r1(s.y), x2: r1(s.x), y2: r1(s.y) }); if (al) return; const n = V.pn[p.id]; gvSay(V.late ? 'S.late' : 'S.d' + (n === 2 ? 0 : n % 3), { id: p.id, c: 1, a: n }); if (!mate || !V.late) V.late = 0;
}
/* e: hangi son (03s ENDS; yoksa yolun kendi sonu) */
function gvFinish(e) { const V = S.gv; if (V.end) return; V.end = true; gvFx({ f: 'fin', e: e || V.sk || (V.gf ? 6 : V.s2 ? 2 : 1), s: Math.round(V.t), kl: V.k, pn: V.pn }); }
/* her cihazda: kendi rekoru ve unvanı, sonra sinematik (08zb) */
function gvFinal(ev) {
  const V = S.gv, R = gvRec(), s2 = V.s2, gf = V.gf, sk = V.sk, e = clamp(ev.e | 0 || sk || (gf ? 6 : s2 ? 2 : 1), 1, 6), E0 = endRec(R), q0 = endCount(), k2 = e > 2 ? 'q' + e : 's2', A = e > 1 ? (R[k2] = R[k2] && typeof R[k2] === 'object' ? R[k2] : {}) : R, n = (ev.pn && ev.pn[G.myId]) || 1, s = ev.s | 0; V.end = true; if (V.fin) return; V.fin = performance.now(); subClear(); stSnd('warp');
  const who = S.players.filter(p => p.team === 0 && p.id !== G.myId && !gfAlly(p)).map(p => ({ name: String(p.name).replace(/ \(BOT\)$/, ''), agent: p.agent, cos: { ws: p.wsk, cs: p.csk } })), me = S.pmap[G.myId];
  if (!me) { fnStart({ s, n, k: ev.kl | 0, nb: 0, b: s, nt: 0, s2, gf, sk, e, who, spec: 1 }); return; } // izleyici: yalnızca sinematik
  const fr = !E0[e]; E0[e] = 1; A.n = (A.n | 0) + 1; const nb = !A.b || s < A.b ? 1 : 0; if (nb) A.b = s; ST.agent = me.agent; A.d = A.d === undefined ? n - 1 : Math.min(A.d, n - 1); gvRecSave(R);
  fnStart({ s, n, k: ev.kl | 0, nb, b: A.b, nt: profUnlock('t', ENDS[e].t, true) === 'ok', s2, gf, sk, e, who, fr, q0, q: endCount() }); mapLocks(); // SON DÜDÜK bitti: STADYUM açılır (01h)
}
/* ---------- AĞ: anlık görüntü alanları ---------- */
function gvSnap() {
  const V = S.gv; if (!V) return {}; const o = { gv: { s2: V.s2, st: V.st, hs: V.hs.map(r2), got: V.got, n: V.n, pn: V.pn, kc: V.kc, k: V.k, t: Math.floor(V.t), tm: r1(V.tm), tm0: V.tm0, wv: Math.ceil(V.wv), open: V.open, guard: V.guard, boom: V.boom, end: V.end ? 1 : 0 }, gp: V.P };
  if (V.boss) o.gb = bsSnap(V.boss); if (V.s2 || V.gf) dwSnap(o); if (V.q) { o.gq = qSnap(V.q); o.gc = r2(V.ct); } return o;
}
function gvApply(s, d) {
  if (!('gv' in d || 'gp' in d || 'gb' in d || 'ge' in d || 'gq' in d || 'gc' in d)) return; const V = S.gv || (S.gv = gvBlank(S.cfg));
  if (d.gp) V.P = d.gp; if (d.gv) { const t = V.t, tm = V.tm, e = V.end; Object.assign(V, d.gv); V.end = e || !!d.gv.end; if (Math.abs(V.t - t) < 1.6) V.t = t; if (Math.abs(V.tm - tm) < 0.35) V.tm = tm; } if (d.gb) bsApply(d.gb); if (V.s2 || V.gf) dwApply(d); if (d.gq) V.q = d.gq; if (d.gc !== undefined && Math.abs(d.gc - V.ct) > 0.12) V.ct = d.gc;
}
