/* =====================================================================
   03t · HİKÂYE 3–5 (mantık; çizim 07z, sinematikler 08zd). Her biri ayrı görev, kendi haritasında; CERRAH'la ilgisi yok.
   · 3 · 8. KAMERA (NEON, gizlilik): kamera odasında bütün kameralara bakınca listede olmayan sekizinci çıkar (07m, Q8). Üç bağlantı kutusunu kapat,
     ışık konilerine yakalanma, yayın odasına (kamera odası) gir: seni kırk bin raunttur izleyen, 12 numaralı yataktaki hasta.
   · 4 · YILDIZ YAĞMURU (BUZUL, savunma): istasyondaki METEOR oyununda Q_REC puan. Gökten düşen gerçek meteorları vur, dört sığınağı koru, ana meteoru parçala.
   · 5 · SON ŞARKI (HURDALIK, keşif + ezgi): doğuş hoparlörünü dinle (üç yayın, sonra HURDALIK'ta başlar). Dört plak parçasını sinyalden bul, parazit bulutlarından
     kaç, dört hoparlörle duyduğun ezgiyi çal.
   · Ortak motorlar (BÜYÜK FİNAL de kullanır, 03s): qCam* ışıklı kameralar · qMet* meteorlar · qMel* ezgi. Değişen durum V.q (anlık görüntü 'gq'), saat V.ct ('gc'),
     yerler V.P ('gp'). Host yürütür; istemcide qLocal yumuşatır. Bulunan hikâyeler spk_gv.f → mod listesinde açılır.
   ===================================================================== */
const Q_MAP = { 3: 'neon', 4: 'buzul', 5: 'hurda' }, qMap = k => Math.max(0, MAPS.findIndex(m => m.id === Q_MAP[k]));
const Q_N = { 3: ['KAMERA 08', 'CAMERA 08'], 4: ['TEKNİSYEN', 'THE TECHNICIAN'], 5: ['SPİKER', 'THE ANNOUNCER'], 6: ['12 NUMARA', 'NUMBER 12'] };
const Q_REC = 1000; // METEOR'un "40 yıllık rekoru"
const Q_ASK = {
  1: [['MERDİVENDEN İNECEK MİSİN?', 'WILL YOU GO DOWN THE STAIRS?'], ['Aşağısı zifiri karanlık. İnersen bu maç biter.', 'It is pitch dark down there. If you go down, this match ends.'], ['AŞAĞI İN', 'GO DOWN'], ['KAPIYI KAPAT', 'CLOSE THE DOOR']],
  3: [['KABLOYU TAKİP EDECEK MİSİN?', 'WILL YOU FOLLOW THE CABLE?'], ['Sekizinci kamera seni gösteriyor. Kablosu odanın dışına çıkıyor. Takip edersen bu maç biter.', 'The eighth camera is showing you. Its cable leads out of the room. If you follow it, this match ends.'], ['TAKİP ET', 'FOLLOW IT'], ['EKRANI KAPAT', 'TURN IT OFF']],
  4: [['SİNYALE CEVAP VERECEK MİSİN?', 'WILL YOU ANSWER THE SIGNAL?'], ['Makinenin ekranında bir yazı yanıp sönüyor: “REKOR KIRILDI. BU BİR OYUN DEĞİL. BUZULA GEL.”', 'A message is flashing on the machine: “RECORD BROKEN. THIS IS NOT A GAME. COME TO THE GLACIER.”'], ['BUZULA GİT', 'GO TO THE GLACIER'], ['ŞİMDİ DEĞİL', 'NOT NOW']],
  5: [['SESİN PEŞİNDEN GİDECEK MİSİN?', 'WILL YOU FOLLOW THE VOICE?'], ['Hoparlörün içinden biri konuşuyor: “Yayın kulesi hurdalıkta. Plağım kırıldı.” Gidersen bu maç biter.', 'Someone is talking inside the speaker: “The radio tower is in the junkyard. My record is broken.” If you go, this match ends.'], ['SESE GİT', 'GO TO THE VOICE'], ['MAÇA DÖN', 'BACK TO THE MATCH']]
};
const Q_SAY = {
  // 3
  a0: ['Kabloyu takip ettin. Kimse etmez sanıyordum.', 'You followed the cable. I thought nobody ever would.'], a1: ['Lütfen dur. Kameralar seni görürse kaydı başa sararım.', 'Please stop. If the cameras see you, I will rewind the tape.'],
  a2: ['Bir kutu kapandı. Dört ekranım karardı.', 'One box is off. Four of my screens went dark.'], a3: ['İkincisi de mi? Artık yalnızca seni görüyorum.', 'The second one too? Now you are all I can see.'], a4: ['Peki. Geliyorsun. Ortadaki odadayım. Işığı açma, gözlerim alışık değil.', 'Fine. You are coming. I am in the room in the middle. Do not turn on the light, my eyes are not used to it.'],
  c0: ['Gördüm seni. Baştan.', 'I saw you. From the start.'], c1: ['Yine aynı köşe. Kırk bin raunttur herkes o köşede yakalanıyor.', 'That corner again. For forty thousand rounds everyone gets caught at that corner.'], c2: ['Yavaş. Işık dönünce geç.', 'Slowly. Move when the light turns away.'], c3: ['Ateş etme! Sesi bütün kameralara gidiyor.', 'Do not shoot! Every camera can hear it.'],
  e1: ['Kapatma… lütfen. Sizi izlemezsem gece çok uzun.', 'Do not turn it off… please. The night is so long when I cannot watch you.'], e2: ['NOVA hastanesi, 12 numaralı yatak. Pencerem yoktu. Bana bu ekranları verdiler.', 'NOVA hospital, bed number 12. I had no window, so they gave me these screens.'],
  e3: ['Kırk bin raunt izledim. Herkesin adını biliyorum. Seninkini de, {0}.', 'I have watched forty thousand rounds. I know everyone’s name. Yours too, {0}.'], e4: ['Bir kere bile oynamadım.', 'I have never played a single one.'],
  // 4
  m0: ['HAZIRLAN, OYUNCU 1! Şaka bir yana: geldiğine çok sevindim.', 'GET READY, PLAYER 1! Jokes aside: I am so glad you came.'], m1: ['Bu yağmuru kırk yıl önce radarda gördüm. Kimse inanmadı. Ben de onu bir oyuna koydum: rekoru kıran, gerçeğine de hazır olsun diye.', 'I saw this shower on the radar forty years ago. Nobody believed me, so I put it into a game: whoever broke the record would be ready for the real one.'],
  m2: ['Sığınaklarda uyuyan hastalar var. Konsolu çalıştırınca gökyüzüne bak!', 'There are patients asleep in the shelters. Start the console, then look up!'],
  w1: ['Birinci dalga bitti! Oyunda buraya kadar gelen üç kişi vardı.', 'First wave cleared! Only three people ever got this far in the game.'], w2: ['İkinci dalga tamam! Hızlanıyorlar, önlerine nişan al!', 'Second wave done! They are getting faster, aim ahead of them!'], w3: ['Üçüncü dalga! Bundan sonrasını ben de programlamadım.', 'Third wave! I never programmed anything past this.'],
  w4: ['Radar… Radarda tek bir nokta var. Çok büyük bir nokta.', 'The radar… There is a single dot on the radar. A very big dot.'], wx: ['Sığınaklar dayanmadı! Jeton benden: dalga baştan!', 'The shelters did not hold! This coin is on me: restart the wave!'], wb: ['Ana meteor yere ulaştı! Bir daha, {0}! Bir daha!', 'The main meteor got through! Once more, {0}! Once more!'],
  n1: ['Düştü! Parçaları kar gibi yağıyor. Kırk yıldır bu geceyi bekliyordum.', 'It is down! The pieces are falling like snow. I waited forty years for this night.'], n2: ['Kimse bana inanmamıştı. Sen hiç tanımadan inandın.', 'Nobody believed me. You did, without even knowing me.'], n3: ['Konsola adını yaz, {0}. Rekor artık gerçek.', 'Put your name on the console, {0}. The record is real now.'],
  // 5
  s0: ['Alo? Duyuyor musun? Ben Spiker. Maçtan önce çalan müzik var ya, onu ben çalıyorum.', 'Hello? Can you hear me? I am the Announcer. You know the music before every match? I play it.'], s1: ['Son plağım kırıldı. Dört parça, hurdalıkta bir yerde. Sinyal göstergen sana yolu söyler: yaklaştıkça yükselir.', 'My last record broke. Four pieces, somewhere in this junkyard. Your signal meter will show the way: it rises as you get closer.'],
  s2: ['Parazit bulutlarına girme. Onlar sessizliğin kendisi.', 'Stay out of the static clouds. They are silence itself.'], p1: ['Birinci parça! Bu kısımda hastanenin korosu söylüyor.', 'The first piece! The hospital choir sings in this part.'], p2: ['İkinci parça. Cızırtısı bile güzel.', 'The second piece. Even the crackle is beautiful.'], p3: ['Üçüncü parça! Nakarat burada.', 'The third piece! This is where the chorus is.'],
  p4: ['Hepsi tamam! Kulenin dibine gel. Plağın sırasını unuttum, birlikte hatırlayacağız.', 'That is all of them! Come to the foot of the tower. I forgot the order of the notes, we will remember it together.'], l0: ['Önce dinle. Sonra aynı sırayla hoparlörlerin yanında bas.', 'Listen first. Then press at the speakers in the same order.'], l1: ['Evet! Böyle başlıyordu!', 'Yes! That is how it began!'], l2: ['Hatırlıyorum! Devam et!', 'I remember! Keep going!'], lx: ['Yok, öyle değildi. Bir daha dinle.', 'No, that was not it. Listen again.'],
  f1: ['Bu… son gece koronun söylediği şarkı. Sonra herkes savaşa gitti.', 'This… is the song the choir sang on the last night. Then everyone went to war.'], f2: ['Kırk bin raunttur müzik çalıyorum ki kimse korkmasın. Aslında korkan bendim.', 'I have played music for forty thousand rounds so that nobody would be afraid. I was the one who was afraid.'], f3: ['Plağı sen koy, {0}. Ben ellerimin titremesini durduramıyorum.', 'You put the record on, {0}. I cannot stop my hands from shaking.'],
  x: ['Dikkat et! Bir daha dene.', 'Careful! Try again.']
};
const Q_OBJ = {
  3: { 0: [['BAĞLANTI KUTULARI', 'JUNCTION BOXES'], ['Üç kutuyu kapat: {0} tuşunu basılı tut. Işık konilerine yakalanma, ateş etme. Eğilmek seni geç fark ettirir.', 'Shut down the three boxes: hold {0}. Stay out of the light cones and do not shoot. Crouching makes you harder to notice.']], 1: [['YAYIN ODASINA GİR', 'ENTER THE CONTROL ROOM'], ['Haritanın ortasındaki kamera odası. Kapısını kameralar koruyor.', 'The camera room in the middle of the map. Cameras are guarding its doors.']], 2: [['DİNLE', 'LISTEN'], ['Ekranların başında biri var.', 'There is someone at the screens.']], 3: [['ELİNİ UZAT', 'HOLD OUT YOUR HAND'], ['Yanına git, {0} tuşunu basılı tut.', 'Go to him and hold {0}.']] },
  4: { 0: [['KONSOLU ÇALIŞTIR', 'START THE CONSOLE'], ['Sığınakların ortasındaki konsolda {0} tuşunu basılı tut.', 'Hold {0} at the console between the shelters.']], 1: [['METEORLARI VUR', 'SHOOT THE METEORS'], ['Gökyüzüne bak. Meteorlar sığınaklara düşmeden vur.', 'Look up. Shoot the meteors before they hit the shelters.']], 2: [['DİNLE', 'LISTEN'], ['Gökyüzü sakin.', 'The sky is calm.']], 3: [['ADINI YAZ', 'ENTER YOUR NAME'], ['Konsolda {0} tuşunu basılı tut.', 'Hold {0} at the console.']] },
  5: { 0: [['PLAK PARÇALARI', 'RECORD PIECES'], ['Sinyali takip et: yaklaştıkça yükselir. Bulduğun parçanın yanında {0} tuşunu basılı tut.', 'Follow the signal: it rises as you get closer. Hold {0} next to a piece.']], 1: [['YAYIN KULESİNE GİT', 'GO TO THE RADIO TOWER'], ['Spiker seni bekliyor.', 'The Announcer is waiting for you.']], 2: [['ŞARKIYI HATIRLA', 'REMEMBER THE SONG'], ['Dinle, sonra hoparlörlerin yanında {0} tuşuyla aynı sırayı çal.', 'Listen, then play the same order with {0} at the speakers.']], 3: [['DİNLE', 'LISTEN'], ['Plak yeniden bütün.', 'The record is whole again.']], 6: [['PLAĞI ÇAL', 'PLAY THE RECORD'], ['Pikabın yanında {0} tuşunu basılı tut.', 'Hold {0} at the turntable.']] }
};
function qTitle(q) { return q === 1 ? L2('KAT SIFIR', 'FLOOR ZERO') : stL(ENDS[q].n); }

/* ---------- BULMA VE BAŞLATMA ---------- */
function qSeen(k) { const R = gvRec(); return !!(R.f && R.f[k]) || endHas(k, R); }
function qFound(k) { const R = gvRec(); if (R.f && R.f[k]) return; R.f = R.f || {}; R.f[k] = 1; gvRecSave(R); stModeOpts(); }
/* bu maçtan hikâyeye geçilebilir mi (dereceli, turnuva, eğitim, görev, tekrar: hayır) */
function qMatchOk() { return !!S && !RP.on && !PKMAP && !DWM && /^(bomb|w2|kb|gg|sn|td|dm|fr|tr)$/.test(modeOf(S.cfg.mode)) && !S.cfg.rk && !S.cfg.rkm && !S.cfg.tn && S.phase !== 'over'; }
function qStartOk(q) { return (q | 0) > 2 ? qMatchOk() : !!S && sdOk(); }
/* oyuncu başlatmak istiyor: tek oyunculuda sorulur, çok oyunculuda oylanır */
function qWant(k) { const me = S && S.pmap[G.myId]; if (!me || !qMatchOk()) return; if (NET.mode === 'off') sdAsk(true, k); else if (G.mode === 'client') netSend(NET.conn, { t: 'act', a: 'sd', q: k }); else qHostAsk(me, k); }
function qHostAsk(p, k) { if (!p.alive || !qMatchOk() || (k === 3 ? !inCamRoom(p.x, p.y) : k === 5 ? !qSpkNear(p) || MAPS[CUR_MAP].id !== Q_MAP[5] : true)) return; qVote(p, k); }
/* 5: doğuş hoparlörü */
function qSpkNear(p) { return (MAPDATA.speakers || []).find(s => dist(s.x, s.y, p.x, p.y) < 125) || null; }
const Q_SPK = [
  ['“…bir, iki… Ses deneme. Beni duyan var mı?”', '“…one, two… Sound check. Can anyone hear me?”'], ['“Bu şarkıları kırk bin raunttur ben çalıyorum. Kimse teşekkür etmedi. Olsun.”', '“I have been playing these songs for forty thousand rounds. Nobody ever said thanks. That is fine.”'],
  ['“Son plağım kırıldı. Yayın kulesi HURDALIK’ta. Oradaki hoparlörden daha iyi duyarım.”', '“My last record broke. The radio tower is in the JUNKYARD. I can hear you better through the speaker there.”']
];
const QSP = { n: 0, it: { qs: 1, k: 'spk', x: 0, y: 0, h: 60, st: '', b: [0, 0, 0, 0, 0, 0] } };
function qSpkFind(me) { if (!qMatchOk()) return null; const s = qSpkNear(me); if (!s || Math.abs(angDiff(LOOK.yaw, Math.atan2(s.y - me.y, s.x - me.x))) > 0.7) return null; QSP.it.x = s.x; QSP.it.y = s.y; return QSP.it; }
function qSpkUse() { qFxNote(-1, 0.5); if (MAPS[CUR_MAP].id === Q_MAP[5]) { qFound(5); qWant(5); return; } showMsg(null, stL(Q_SPK[QSP.n % 3]), '#8fd4ff'); if (++QSP.n >= 3) qFound(5); }
/* 4: METEOR rekoru kırıldı (08x arcSave); oda: host'a puanla birlikte gider */
function qArcRec(s) { if (s >= Q_REC && !qSeen(4)) { qFound(4); ARC.sig = 1; uiToast(L2('40 YILLIK REKOR KIRILDI — makineden bir sinyal geliyor…', '40-YEAR-OLD RECORD BROKEN — the machine is sending a signal…')); } else if (s >= Q_REC) ARC.sig = 1; }
function qArcAsk() { if (!ARC.sig) return; ARC.sig = 0; if (!RM.on || rmBusy() || ST.on) return; if (!RM.sp && NET.mode !== 'host') { uiToast(L2('Oda admini bu hikâyeyi oyun modu listesinden başlatabilir.', 'The room admin can start this story from the game mode list.')); return; } qArcUi(true); }
function qArcUi(on) { const e = $('stAsk'), A = Q_ASK[4]; UI.stOpen = on ? 'qa' : ''; e.classList.toggle('hidden', !on); if (on) { ['stAskT', 'stAskD', 'stYes', 'stNo'].forEach((i, j) => { $(i).textContent = stL(A[j]); }); unlockPointer(); if (!IS_TOUCH) setTimeout(() => $('stYes').focus({ preventScroll: true }), 30); } syncCursor(); }
function qArcAnswer(yes) { qArcUi(false); if (yes && RM.on && !rmBusy()) gvStart(4); }

/* ---------- KURULUM ---------- */
/* birbirinden ve verilen yerlerden uzak, çevresi açık n nokta */
function qFar(from, n, o) {
  const L = shuffle(mapSpots().slice()).filter(s => !inCamRoom(s.x, s.y) && bsClear(s.x, s.y, 120) >= (o.clr || 40)), out = []; for (let i = 0; i < n; i++) { let b = null, bs = -1e9; for (const s of L) { let m = 1e9; for (const q of from.concat(out)) m = Math.min(m, dist(q.x, q.y, s.x, s.y)); const v = Math.min(m, o.cap || 1800) + rand(0, 160); if (v > bs) { bs = v; b = s; } } if (b) out.push({ x: Math.round(b.x), y: Math.round(b.y) }); } return out;
}
function qStand(x, y, r, a0) { const q = gfSpot(x, y, r, a0); return { x: Math.round(q.x), y: Math.round(q.y) }; }
/* kutunun çevresine bakan kameralar; b = grup (kutu sırası), n tane */
function qCamsAt(c, b, n, o) {
  const L = shuffle(mapSpots().slice()).filter(s => { const d = dist(s.x, s.y, c.x, c.y); return d > o.d0 && d < o.d1 && !inCamRoom(s.x, s.y) && losClear(s.x, s.y, c.x, c.y); }).sort((p, q) => Math.round(bsClear(p.x, p.y, 120) / 40) - Math.round(bsClear(q.x, q.y, 120) / 40)), out = [];
  for (const s of L) { if (out.length >= n) break; const a = Math.atan2(c.y - s.y, c.x - s.x); if (out.some(q => Math.abs(angDiff(Math.atan2(c.y - q.y, c.x - q.x), a)) < 1)) continue; out.push({ x: Math.round(s.x), y: Math.round(s.y), a: r2(a + rand(-0.2, 0.2)), w: 0.95, s: r2(0.62 + 0.1 * out.length + (b % 3) * 0.04), p: r2(rand(0, TAU)), r: 470, b }); } return out;
}
function qCreate() {
  const V = S.gv, k = V.sk, c0 = tc(...MAPDATA.spawns.atk[0]), st = findFree(c0.x, c0.y, PR), D = S.cfg.diff; V.q = {}; V.X = {}; V.P = { st: { x: Math.round(st.x), y: Math.round(st.y) } }; let at = V.P.st, look = null;
  if (k === 3) {
    const rx = (CAMR.x0 + CAMR.x1 + 1) / 2 * TILE, ry = (CAMR.y0 + CAMR.y1 + 1) / 2 * TILE, B = qFar([V.P.st, { x: rx, y: ry }], 3, { cap: 1900 }); V.P.box = B; V.P.rm = { x: rx, y: ry }; V.P.pt = { x: rx, y: CAMR.y0 * TILE + 62 };
    const n = D === 'kolay' ? 1 : D === 'zor' ? 3 : 2, C = []; B.forEach((b, i) => C.push(...qCamsAt(b, i, n, { d0: 190, d1: 440 }))); for (const s of qFar([V.P.st], 8, { cap: 1500 })) if (!B.some(b => dist(b.x, b.y, s.x, s.y) < 480) && dist(s.x, s.y, st.x, st.y) > 700) C.push({ x: s.x, y: s.y, a: r2(rand(-3, 3)), w: 1.15, s: r2(rand(0.5, 0.7)), p: r2(rand(0, TAU)), r: 430, b: 3 });
    CAMR.doors.forEach(([x, y], i) => { const d = { x: (x + (i ? 2.2 : -1.2)) * TILE, y: (y + 0.5) * TILE }; C.push(...qCamsAt(d, 4, n > 1 ? 2 : 1, { d0: 170, d1: 430 })); }); V.P.cm = C; Object.assign(V.q, { off: 0, su: {} }); look = B[0]; gvSay(['Q.a0', 'Q.a1'], { b: 3 });
  } else if (k === 4) {
    let b = null, bs = -1; for (const s of mapSpots()) { if (inCamRoom(s.x, s.y)) continue; const c = bsClear(s.x, s.y, 600) - dist(s.x, s.y, WW / 2, WH / 2) * 0.02; if (c > bs) { bs = c; b = s; } } const c = { x: Math.round(b.x), y: Math.round(b.y) }; V.P.c = c; V.P.dm = [0, 1, 2, 3].map(i => qStand(c.x, c.y, clamp(bs, 210, 290), i * TAU / 4 + 0.6)); V.P.np = qStand(c.x, c.y, 96, 2.4); Object.assign(V.q, { w: 0, lf: 0, rs: 0, dh: [100, 100, 100, 100], mt: [], sc: 0 });
    at = qStand(c.x, c.y, 190, 0.1); look = c; gvSay(['Q.m0', 'Q.m1', 'Q.m2'], { b: 4 });
  } else {
    let b = null, bs = -1e9; for (const s of mapSpots()) { if (inCamRoom(s.x, s.y)) continue; const c = Math.min(340, bsClear(s.x, s.y, 360)) * 3 - dist(s.x, s.y, WW / 2, WH / 2); if (c > bs) { bs = c; b = s; } } const c = { x: Math.round(b.x), y: Math.round(b.y) }; qMelPads(c); V.P.np = qStand(c.x, c.y, 70, 2.6); V.P.pc = qFar([V.P.st, c], 4, { cap: 1700 });
    Object.assign(V.q, { g: [0, 0, 0, 0], cl: shuffle(mapSpots().slice()).filter(s => dist(s.x, s.y, st.x, st.y) > 900).slice(0, 7).map(s => [Math.round(s.x), Math.round(s.y)]), ml: null }); look = V.P.pc[0]; gvSay(['Q.s0', 'Q.s1', 'Q.s2'], { b: 5 });
  }
  gvHum().forEach((p, i) => { const q = gvAround(at.x, at.y, i); gvPlace(p, q.x, q.y); gvArm(p); gvLook(p, look); });
}
function qLight() { const k = S.gv.sk; return k === 4 ? 1.25 : k === 5 ? 1.05 : 0.9; }
function qScene() { const V = S.gv; return !V.end && (V.st === 2 && V.sk < 5 || V.st === 3 && V.sk === 5); }
/* işaretler: [yer, basılı tutulan işin sırası ya da −1, yarıçap, okla gösterilmez] */
function qMarksI() {
  const V = S.gv, P = V.P, q = V.q; if (!q) return []; if (V.sk === 3) return V.st === 0 ? P.box.map((b, i) => [b, i, 90]).filter(b => !(q.off >> b[1] & 1)) : V.st === 1 ? [[P.rm, -1]] : V.st === 3 ? [[P.pt, 0, 120]] : [];
  if (V.sk === 4) return V.st === 0 || V.st === 3 ? [[P.c, 0, 100]] : []; return V.st === 0 ? P.pc.map((c, i) => [c, i, 90, 1]).filter(c => !q.g[c[1]]) : V.st === 1 ? [[P.sg, -1]] : V.st === 6 ? [[P.sg, 0, 110]] : [];
}
function qHoldT() { const V = S.gv; return V.sk === 3 ? (V.st ? 2 : 2.2) : V.sk === 4 ? 1.6 : V.st ? 2 : 1; }

/* ---------- KAMERALAR (ışık konisi) ---------- */
const Q_HALF = 0.3; // koninin yarı açısı
const qCamA = c => c.a + Math.sin(S.gv.ct * c.s + c.p) * c.w, qCamOn = c => !(S.gv.q.off >> c.b & 1);
function qCamTick(dt, H) {
  const V = S.gv, q = V.q, D = S.cfg.diff, T0 = D === 'kolay' ? 1.25 : D === 'zor' ? 0.62 : 0.9;
  for (const p of H) {
    let s = p._qv || 0; if (S.time < (p._qi || 0) || inCamRoom(p.x, p.y)) { if (q.su[p.id]) q.su[p.id] = 0; p._qv = 0; continue; } const loud = S.time - p.lastShot < 0.08 && !WEAPONS[curW(p)].melee; let see = false;
    for (const c of V.P.cm) { if (!qCamOn(c)) continue; const d = dist(c.x, c.y, p.x, p.y); if (loud && d < 1300 && S.time > (p._ql || 0)) { p._ql = S.time + 0.4; s += 0.5; gvSay('Q.c3', { id: p.id, c: 1, b: 3 }); } if (d < c.r && d > 14 && Math.abs(angDiff(qCamA(c), Math.atan2(p.y - c.y, p.x - c.x))) < Q_HALF && losClear(c.x, c.y, p.x, p.y)) { see = true; break; } }
    if (see && !s) emitSnd('lockbeep', p.x, p.y); s = clamp(s + (see ? dt / T0 * (p.crouch ? 0.6 : 1) : -dt * 0.55), 0, 1); if (s >= 1) { q.su[p.id] = 0; p._qv = 0; qCaught(p); continue; } p._qv = s; q.su[p.id] = s > 0 ? r2(s) : 0;
  }
}
/* yakalandı: kayıt başa sarılır (kapattığın kutular kapalı kalır) */
function qCaught(p) {
  const V = S.gv; V.n++; V.pn[p.id] = (V.pn[p.id] || 1) + 1; gvFx({ f: 'qc', id: p.id }); p._qi = S.time + 3; if (V.gf) { gvSpawn(p.x, p.y, 300, 1200); return; }
  const c = V.X.cp || V.P.st, q = gvAround(c.x, c.y, 0); gvPlace(p, q.x, q.y); gvArm(p); p.prot = S.time + 2; const m = gvMark(p); if (m) gvLook(p, m); gvSay('Q.c' + (V.n % 3), { id: p.id, c: 1, b: 3 });
}

/* ---------- METEORLAR: [kimlik, x, y, yükseklik, vx, vy, vh, yarıçap, can, hedef x, hedef y] ---------- */
const Q_WN = [6, 8, 10, 12], Q_WI = [2.3, 1.9, 1.6, 1.35], Q_WT = [7.2, 6.5, 5.9, 5.3];
function qMetAdd(tx, ty, T, r, hp) { const V = S.gv, a = rand(0, TAU), d = rand(1100, 2100), h = rand(1900, 2500), X = V.X; X.mi = (X.mi | 0) + 1; V.q.mt.push([X.mi, tx + Math.cos(a) * d, ty + Math.sin(a) * d, h, -Math.cos(a) * d / T, -Math.sin(a) * d / T, -h / T, r, hp, Math.round(tx), Math.round(ty)]); }
/* dalga: w 0–3 · 4 ana meteor · 9 BÜYÜK FİNAL'in tek dalgası */
function qMetWave(w) {
  const V = S.gv, q = V.q, X = V.X, n = Math.max(1, gvHum().length), D = S.cfg.diff; q.w = w; X.sp = 1.2; q.bg = 0; if (w === 4) { const hp = Math.round((D === 'kolay' ? 1500 : D === 'zor' ? 3600 : 2400) * (1 + 0.7 * (n - 1))), T = 30; X.mi = (X.mi | 0) + 1; q.lf = 99; q.bg = hp; q.bm = hp; q.mt.push([X.mi, V.P.c.x + 1500, V.P.c.y - 900, 4600, -1500 / T, 900 / T, -4600 / T, 190, hp, V.P.c.x, V.P.c.y]); emitSnd('laserwarn', V.P.c.x, V.P.c.y); gvFx({ f: 'sh', v: 10 }); } else q.lf = (w === 9 ? 8 : Q_WN[w]) + 2 * (n - 1);
}
/* true: dalga bitti */
function qMetTick(dt, H) {
  const V = S.gv, q = V.q, X = V.X, w = Math.min(q.w, 3), D = S.cfg.diff, kd = D === 'kolay' ? 1.2 : D === 'zor' ? 0.86 : 1, P = V.P; if (q.rs > 0) { q.rs = Math.max(0, r2(q.rs - dt)); return false; }
  if (q.lf > 0 && (X.sp = (X.sp || 0) - dt) <= 0) { if (q.w !== 4) q.lf--; X.sp = (q.w === 4 ? 2.3 : Q_WI[w]) * kd * rand(0.75, 1.2) / (1 + 0.25 * (H.length - 1)); const al = P.dm.filter((d, i) => q.dh[i] > 0), t = Math.random() < 0.82 && al.length ? pick(al) : { x: P.c.x + rand(-260, 260), y: P.c.y + rand(-260, 260) }, big = Math.random() < 0.12 + 0.05 * w; qMetAdd(t.x, t.y, Q_WT[w] * kd * rand(0.9, 1.1) * (big ? 1.3 : 1), big ? 78 : rand(38, 50), (big ? 190 : 62) * (D === 'zor' ? 1.25 : 1)); }
  for (const m of q.mt) {
    m[1] += m[4] * dt; m[2] += m[5] * dt; m[3] += m[6] * dt; if (m[3] > m[7] * 0.4) continue; m[8] = -1; const x = m[9], y = m[10], R = m[7] > 150 ? 900 : 95 + m[7]; emitFx({ t: 'boom', x: r1(x), y: r1(y), r: Math.min(420, R) }); emitSnd(m[7] > 60 ? 'bigboom' : 'boom', x, y); gvFx({ f: 'sh', v: m[7] > 60 ? 9 : 4 });
    P.dm.forEach((d, i) => { if (q.dh[i] > 0 && dist(d.x, d.y, x, y) < R) { q.dh[i] = Math.max(0, q.dh[i] - (m[7] > 60 ? 50 : 34)); if (!q.dh[i]) emitSnd('collapse', d.x, d.y); } }); for (const p of H) { const e = dist(p.x, p.y, x, y); if (e < R + 10) { damage(p, m[7] > 60 ? 45 : 26, null, 'meteor', false, false); impulse(p, (p.x - x) / (e || 1) * 380, (p.y - y) / (e || 1) * 380, 0.3); } } if (m[7] > 150) { X.fail = 2; }
  }
  q.mt = q.mt.filter(m => m[8] > 0); if (q.bg) { const b = q.mt.find(m => m[7] > 150); if (b) q.bg = Math.max(1, Math.ceil(b[8])); else if (X.fail !== 2) { q.bg = 0; q.lf = 0; for (const m of q.mt) gvFx({ f: 'qx', x: r1(m[1]), y: r1(m[2]), h: r1(m[3]), r: m[7] }); q.mt = []; return true; } }
  if (q.dh.every(h => h <= 0)) X.fail = X.fail || 1; if (X.fail) return false; return q.lf <= 0 && !q.mt.length;
}
/* mermi (03_game traceBullet0): meteorlar gökte, duvarların üstünde */
function qMetShot(ox, oy, ux, uy, tp, eh, end, dmg, att) {
  const V = S.gv, q = V.q; if (!q || !q.mt || !q.mt.length || tp === null || !att || att.team !== 0) return null; const LL = 1 + tp * tp; let b = null, bs = end; for (const m of q.mt) { const vx = m[1] - ox, vy = m[2] - oy, vz = m[3] - eh, s = (vx * ux + vy * uy + vz * tp) / LL; if (s <= 0 || s > bs) continue; if (Math.hypot(vx - ux * s, vy - uy * s, vz - tp * s) < m[7] + 9) { bs = s; b = m; } } if (!b) return null;
  b[8] -= dmg; att.dmg += Math.round(dmg); if (!att.isBot) gvFx({ f: 'qh', id: att.id, n: Math.round(dmg), x: r1(b[1]), y: r1(b[2]), h: r1(b[3]), kl: b[8] <= 0 ? 1 : 0 }); if (b[8] <= 0) { V.k++; q.sc = (q.sc | 0) + (b[7] > 150 ? 1000 : b[7] > 60 ? 50 : 20); gvFx({ f: 'qx', x: r1(b[1]), y: r1(b[2]), h: r1(b[3]), r: Math.round(b[7]) }); if (b[7] <= 150) q.mt = q.mt.filter(m => m !== b); } return { x: ox + ux * bs, y: oy + uy * bs, z: eh + tp * bs, hit: true };
}

/* ---------- EZGİ: dört hoparlör ---------- */
const Q_NOTE = [293.66, 369.99, 440, 587.33], Q_PC = [[1, 0.35, 0.35], [0.35, 0.75, 1], [0.45, 1, 0.5], [1, 0.82, 0.3]];
function qMelPads(c) { const V = S.gv; V.P.sg = c; V.P.pd = [0, 1, 2, 3].map(i => qStand(c.x, c.y, 190, i * TAU / 4 + 0.78)); }
const qSeq = n => { const L = []; for (let i = 0; i < n; i++) { let v; do v = randi(0, 3); while (i > 1 && v === L[i - 1] && v === L[i - 2]); L.push(v); } return L; };
function qMelStart(L) { S.gv.q.ml = { L, n: 0, s: qSeq(L[0]), i: 0, ph: 'w', t: 2 }; }
/* true: bütün bölümler çalındı */
function qMelTick(dt, H) {
  const V = S.gv, M = V.q.ml, pad = p => { let b = -1, bd = 76; V.P.pd.forEach((d, i) => { const e = dist(p.x, p.y, d.x, d.y); if (e < bd) { bd = e; b = i; } }); return b; }; if (!M) return false; if (M.ph !== 'i') M.t = r2(M.t - dt);
  if (M.ph === 'w') { if (M.t <= 0) { M.ph = 'p'; M.i = 0; M.t = 0.1; } } else if (M.ph === 'p') { if (M.t <= 0) { if (M.i < M.s.length) { gvFx({ f: 'qn', i: M.s[M.i] }); M.i++; M.t = M.i === M.s.length ? 0.75 : 0.62; } else { M.ph = 'i'; M.i = 0; M.t = 0; } } }
  for (const p of H) { const u = !!p.input.use; if (u && !p._qu && M.ph === 'i') { const i = pad(p); if (i >= 0) { gvFx({ f: 'qn', i, id: p.id }); if (M.s[M.i] === i) { if (++M.i >= M.s.length) { M.n++; if (M.n >= M.L.length) { gvFx({ f: 'qo' }); V.q.ml = null; p._qu = u; return true; } gvFx({ f: 'qo' }); if (V.sk) gvSay('Q.l' + Math.min(2, M.n), { c: 1, b: 5 }); M.s = qSeq(M.L[M.n]); M.ph = 'w'; M.t = 2; M.i = 0; } } else { V.n++; V.pn[p.id] = (V.pn[p.id] || 1) + 1; gvFx({ f: 'qw' }); if (V.sk) gvSay('Q.lx', { c: 1, b: 5 }); M.s = qSeq(M.L[M.n]); M.ph = 'w'; M.t = 1.8; M.i = 0; } } } p._qu = u; }
  return false;
}

/* ---------- ADIM (host) ---------- */
function qTick(dt) {
  const V = S.gv, P = V.P, q = V.q, X = V.X || (V.X = {}), H = gvHum(true), talk = () => !SUB.cur && !SUB.q.length; V.ct += dt; for (const p of S.players) if (p.team === 0 && !p.alive && S.time >= p.respawnAt) qWake(p); if (!H.length) return;
  if (V.sk === 3) {
    if (V.st < 2) qCamTick(dt, H); if (V.st === 0) { const i = gvHoldTick(dt); if (i >= 0) { q.off |= 1 << i; V.hs[i] = 0; X.cp = P.box[i]; const n = [0, 1, 2].filter(j => q.off >> j & 1).length; emitSnd('zap', P.box[i].x, P.box[i].y); emitFx({ t: 'spark', x: P.box[i].x, y: P.box[i].y }); gvSay('Q.a' + (1 + n), { c: 1, b: 3 }); if (n >= 3) { V.st = 1; q.off |= 8; } } }
    else if (V.st === 1) { if (H.some(p => inCamRoom(p.x, p.y))) { V.st = 2; V.hs = [0, 0, 0]; q.off = 31; q.su = {}; for (const p of H) if (!inCamRoom(p.x, p.y)) { const z = gvAround(P.rm.x, P.rm.y + 40, 1 + H.indexOf(p)); gvPlace(p, z.x, z.y); gvArm(p); } for (const p of H) gvLook(p, P.pt); gvSay(['Q.e1', 'Q.e2', 'Q.e3', 'Q.e4'], { c: 1, b: 6 }); } }
    else if (V.st === 2) { if (talk()) V.st = 3; } else if (gvHoldTick(dt) >= 0) gvFinish();
  } else if (V.sk === 4) {
    if (V.st === 0) { if (gvHoldTick(dt) >= 0) { V.st = 1; V.hs = [0, 0, 0]; qMetWave(0); q.rs = 2.5; emitSnd('laserwarn', P.c.x, P.c.y); } }
    else if (V.st === 1) {
      const done = qMetTick(dt, H); for (const p of H) { const a = p.ammo[p.primary]; if (a && a.mag + a.res < 12 && S.time > (p._rf || 0)) { p._rf = S.time + 5; gvArm(p); gvFx({ f: 'am', id: p.id }); } }
      if (X.fail) { V.n++; for (const id in V.pn) V.pn[id]++; gvSay(X.fail === 2 ? 'Q.wb' : 'Q.wx', { c: 1, b: 4 }); X.fail = 0; q.mt = []; q.dh = [100, 100, 100, 100]; qMetWave(q.w); q.rs = 4; gvFx({ f: 'qr' }); gvHeal(true); }
      else if (done) { if (q.w >= 4) { V.st = 2; gvFx({ f: 'sh', v: 15 }); emitSnd('bigboom', P.c.x, P.c.y); gvSay(['Q.n1', 'Q.n2', 'Q.n3'], { c: 1, b: 4 }); } else { const w = q.w + 1; gvSay('Q.w' + w, { c: 1, b: 4 }); q.dh = q.dh.map(h => h > 0 ? Math.min(100, h + 25) : 40); gvHeal(true); qMetWave(w); q.rs = w === 4 ? 6 : 4.5; } }
    } else if (V.st === 2) { if (talk()) V.st = 3; } else if (gvHoldTick(dt) >= 0) gvFinish();
  } else {
    qCloudTick(dt, H);
    if (V.st === 0) { const C = P.pc.map((c, i) => i), i = qPieceTick(dt, H); void C; if (i >= 0) { q.g[i] = 1; const n = q.g.reduce((a, b) => a + b, 0); V.hs = [0, 0, 0, 0]; emitSnd('orb', P.pc[i].x, P.pc[i].y); X.cp = P.pc[i]; gvHeal(); gvSay('Q.p' + n, { c: 1, b: 5 }); if (n >= 4) V.st = 1; } }
    else if (V.st === 1) { if (H.some(p => dist(p.x, p.y, P.sg.x, P.sg.y) < 260)) { V.st = 2; q.cl = []; X.cp = P.sg; qMelStart(S.cfg.diff === 'kolay' ? [3, 4] : S.cfg.diff === 'zor' ? [4, 5, 6] : [3, 4, 5]); gvSay('Q.l0', { c: 1, b: 5 }); } }
    else if (V.st === 2) { if (qMelTick(dt, H)) { V.st = 3; V.hs = [0, 0, 0]; gvSay(['Q.f1', 'Q.f2', 'Q.f3'], { c: 1, b: 5 }); } } else if (V.st === 3) { if (talk()) V.st = 6; } else if (gvHoldTick(dt) >= 0) gvFinish();
  }
}
/* dört parça: gvHoldTick'in dört sıralısı */
function qPieceTick(dt) { const V = S.gv; if (V.hs.length < 4) V.hs = [0, 0, 0, 0]; return gvHoldTick(dt); }
/* parazit bulutları: duvarlardan geçer, içinde can gider */
function qCloudTick(dt, H) {
  const V = S.gv, X = V.X, C = V.q.cl || []; X.ct = X.ct || []; C.forEach((c, i) => { let t = X.ct[i]; if (!t || dist(c[0], c[1], t.x, t.y) < 30) { const p = Math.random() < 0.45 ? pick(H) : pick(mapSpots()); t = X.ct[i] = { x: p.x + rand(-300, 300), y: p.y + rand(-300, 300) }; } const d = dist(c[0], c[1], t.x, t.y) || 1; c[0] += (t.x - c[0]) / d * 62 * dt; c[1] += (t.y - c[1]) / d * 62 * dt; });
  if ((X.cd = (X.cd || 0) - dt) <= 0) { X.cd = 0.5; for (const p of H) if (C.some(c => dist(c[0], c[1], p.x, p.y) < 125)) { damage(p, S.cfg.diff === 'zor' ? 9 : S.cfg.diff === 'kolay' ? 4 : 6, null, 'parazit', false, false); gvFx({ f: 'qs', id: p.id }); } }
}
function qWake(p) { const V = S.gv; V.n++; V.pn[p.id] = (V.pn[p.id] || 1) + 1; const m = gvHum(true).find(h => h !== p), c = m || (V.X && V.X.cp) || (V.sk === 4 ? V.P.c : V.P.st), q = gvAround(c.x, c.y, 1); gvPlace(p, q.x, q.y); gvArm(p); p.prot = S.time + 2.5; if (p.ctrl === 'bot') { p.ai = newAI(p); p.ai.buyDone = true; } const g = gvMark(p); if (g) gvLook(p, g); emitFx({ t: 'rebirth', x: r1(q.x), y: r1(q.y), x2: r1(q.x), y2: r1(q.y) }); gvSay('Q.x', { id: p.id, c: 1, b: V.sk }); }

/* ---------- AĞ + HER CİHAZDA ---------- */
function qSnap(q) { const o = Object.assign({}, q); if (q.mt) o.mt = q.mt.map(m => m.map((v, i) => i < 4 || i > 5 && i < 7 ? r1(v) : i < 6 ? r1(v) : Math.round(v))); if (q.cl) o.cl = q.cl.map(c => [Math.round(c[0]), Math.round(c[1])]); if (q.rs) o.rs = Math.ceil(q.rs); if (q.ml) o.ml = { n: q.ml.n, N: q.ml.L.length, i: q.ml.i, l: q.ml.s.length, ph: q.ml.ph, L: q.ml.L, s: q.ml.s, t: 0 }; return o; }
function qLocal(dt) {
  const V = S.gv, q = V.q, me = S.pmap[G.myId]; if (G.mode === 'client') { V.ct += dt; if (q.mt) for (const m of q.mt) { m[1] += m[4] * dt; m[2] += m[5] * dt; m[3] += m[6] * dt; } } if (!me || V.end) return;
  if (V.sk === 5 && V.st === 0 && me.alive) { const s = qSignal(me); V.qb = (V.qb || 0) - dt; if (V.qb <= 0) { V.qb = lerp(1.5, 0.16, s); stSnd('beep', 0.12 + 0.3 * s); } }
}
/* en yakın plak parçasının sinyali 0–1 */
function qSignal(me) { const V = S.gv; let b = 1e9; V.P.pc.forEach((c, i) => { if (!V.q.g[i]) b = Math.min(b, dist(c.x, c.y, me.x, me.y)); }); return b > 1e8 ? 0 : clamp(1 - (b - 60) / 2100, 0.02, 1); }
/* hoparlör sesi: i −1 mırıltı */
function qFxNote(i, v) { const c = AU.ctx; if (!c || !AU.enabled) return; const t = c.currentTime + 0.01, o = AU.out(v === undefined ? 0.8 : v, 0, 'f'); if (i < 0) { for (let k = 0; k < 3; k++) AU.noise(o, t + k * 0.22, 0.16, 'bandpass', 900 + k * 300, 500, 0.4, 3); return; } const f = Q_NOTE[i]; AU.tone(o, t, 0.5, 'triangle', f, f, 0.4); AU.tone(o, t, 0.7, 'sine', f * 2, f * 2, 0.16); AU.tone(o, t, 0.06, 'square', f * 4, f * 4, 0.06); }
function qFxEv(ev) {
  const V = S.gv, mine = ev.id === G.myId, n = performance.now(); if (!V) return true; V.ql = V.ql || [];
  if (ev.f === 'qc') { if (mine) { V.qk = n; AU.play('lockbeep'); stSnd('rewind', 0.7); showMsg(L2('YAKALANDIN', 'YOU WERE SEEN'), V.gf ? L2('Alarm kopyaları uyandırdı!', 'The alarm woke some copies!') : L2('Kayıt başa sarıldı.', 'The tape was rewound.'), PAL.red, 1.7); } }
  else if (ev.f === 'qx') { V.ql.push({ x: ev.x, y: ev.y, h: ev.h, r: ev.r, t: n }); AU.play(ev.r > 60 ? 'bigboom' : 'boom', ev.x, ev.y, ev.r > 60 ? 1 : 0.6); }
  else if (ev.f === 'qh') { if (mine) { UIS.hit = 0.22; UIS.hitHs = !!ev.kl; AU.play(ev.kl ? 'hs' : 'hit'); } }
  else if (ev.f === 'qr') { V.qk = n; stSnd('rewind', 0.7); showMsg(L2('DALGA BAŞTAN', 'WAVE RESTART'), null, PAL.red, 1.8); }
  else if (ev.f === 'qn') { V.qp = { i: ev.i | 0, t: n }; qFxNote(ev.i | 0, 0.9); } else if (ev.f === 'qo') { stSnd('off', 0.2); AU.play('orb'); } else if (ev.f === 'qw') { AU.play('lose'); V.qk = n; }
  else if (ev.f === 'qs') { if (mine) { V.qz = n; qFxNote(-1, 0.5); } } else return false; return true;
}
