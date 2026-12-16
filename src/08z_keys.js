/* =====================================================================
   08z · BÜTÜN TUŞLAR (#kyOv): her tuşun / düğmenin ne yaptığını öğreten ekran.
        Eğitim bitince kendiliğinden açılır (08s tuFinish → DEVAM → #tuOv); AYARLAR → KONTROLLER'den de açılır.
        Kullanılan cihaza göre: klavye + fare (atanan tuşlarla), dokunmatik (ekrandaki düğmeler) ya da kol. Tuşa basınca kartı yanar,
        üstte büyük harflerle açıklaması çıkar; denenenler sayılır. Karta dokunmak / tıklamak da öğretir. Yeni eylem eklenince
        KY_L'ye satır ekle: [kimlik, klavye eylemleri (KB_ACTS) ya da fare, kol eylemi (PAD_PS), dokunmatik öğe, ad, açıklama].
   ===================================================================== */
const KY_L = [
  ['HAREKET', [
    ['move', ['fwd', 'left', 'back', 'right'], 'move', '#tjoy', 'YÜRÜME', 'İleri, sola, geri ve sağa yürürsün.'],
    ['look', 'FARE', 'look', '#look', 'BAKIŞ', 'Etrafına bakar, nişan alırsın.'],
    ['jump', ['jump'], 'jump', '#tbJump', 'ZIPLAMA', 'Alçak engellerin üstünden atlarsın. Havadayken isabetin çok düşer.'],
    ['crouch', ['crouch'], 'crouch', '#tbCrouch', 'EĞİLME', 'Küçük hedef olursun, isabetin artar; sessiz ama yavaşsın.'],
    ['walk', ['walk'], 'walk', '#tbWalk', 'SESSİZ YÜRÜME', 'Ayak sesin duyulmaz, koşarken olduğundan daha isabetlisin.'],
    ['cam', ['cam'], 'cam', '#tbCam', 'KAMERA AÇISI', 'Birinci şahıs, arkadan ve önden görünüm arasında geçer.']]],
  ['SAVAŞ', [
    ['fire', 'SOL TIK', 'fire', '#tbFire', 'ATEŞ', 'Elindeki silahı ateşler, kılıçla vurur, el bombasını uzağa atar.'],
    ['alt', 'SAĞ TIK', 'alt', '#tbScope', 'NİŞAN', 'Dürbünlü silahta yakınlaştırır. Kılıçta ağır vuruş, el bombasında kısa atış yapar.'],
    ['reload', ['reload'], 'reload', '#tbReload', 'ŞARJÖR DEĞİŞTİRME', 'Silahını doldurur. Çatışmadan önce doldur.'],
    ['slot1', ['slot1'], '', '', 'ANA SİLAH', 'Tüfek, keskin nişancı ya da pompalı: satın aldığın büyük silah.'],
    ['slot2', ['slot2'], '', '', 'TABANCA', 'Her zaman yanında olan yedek silah.'],
    ['slot3', ['slot3'], '', '', 'KILIÇ', 'Elindeyken daha hızlı koşarsın; arkadan vurunca iki kat hasar verir.'],
    ['slot4', ['slot4'], '', '', 'EL BOMBALARI', 'Bombayı eline alır; yeniden basınca sıradaki türe geçer (el bombası, flaş, molotof).'],
    ['swap', 'TEKERLEK', 'swap', '#tbSwap', 'SİLAH DEĞİŞTİRME', 'Sıradaki silaha geçer.'],
    ['inspect', ['inspect'], 'inspect', '', 'SİLAHI İNCELEME', 'Silahını ve kaplamasını yakından gösterir.']]],
  ['YETENEK, BOMBA, MAĞAZA', [
    ['q', ['q'], 'q', '#tbQ', '1. YETENEK', 'Ajanının ilk yeteneği. Baktığın yere ya da yöne kullanılır.'],
    ['e', ['e'], 'e', '#tbE', '2. YETENEK', 'Ajanının ikinci yeteneği.'],
    ['x', ['x'], 'x', '#tbX', 'ULTİ', 'En güçlü yeteneğin. Öldürme, bomba ve turkuaz küreler puanını doldurur.'],
    ['use', ['use'], 'use', '#tbUse', 'KULLAN', 'Basılı tut: bombayı kurar ya da imha eder, arkadaşını geri getirir. Kamera odasında kameraları açar.'],
    ['buy', ['buy'], 'buy', '#tbBuy', 'MAĞAZA', 'Raunt başında silah, zırh, yetenek ve el bombası alırsın.'],
    ['drop', ['drop'], 'drop', '#tbDrop', 'BOMBAYI BIRAKMA', 'Taşıdığın bombayı yere bırakır; arkadaşın alabilir.'],
    ['req', ['req'], 'req', '#tbReq', 'BOMBA İSTEME', 'Bombayı taşıyan arkadaşından istersin.']]],
  ['TAKIMLA KONUŞMA', [
    ['ping', ['ping'], 'ping', '#tbPing', 'İŞARET (PİNG)', 'Baktığın yeri takımına gösterir. Hızlıca iki kez: TEHLİKE.'],
    ['radio', ['radio'], 'radio', '#tbRadio', 'HIZLI TELSİZ', 'Hazır mesajlardan birini takımına gönderirsin.'],
    ['voice', ['voice'], '', '#tbMic', 'SESLİ KONUŞMA', 'Basılı tutarken konuşursun. Kısa basış mikrofonu açık bırakır.'],
    ['chat', ['chat'], '', '#tbChat', 'YAZILI SOHBET', 'Herkese mesaj yazarsın.'],
    ['emote', ['emote'], 'emote', '#tbEmote', 'EMOTE', 'El sallar, dans eder, gülersin.'],
    ['spray', ['spray'], 'spray', '', 'SPREY', 'Önündeki duvara resmini çizersin.']]],
  ['MAÇ VE MENÜ', [
    ['pause', 'ESC', 'pause', '#tbPause', 'MENÜ', 'Maça dönme, ayarlar, takım ateşi, akşam modu ve oyundan çıkış burada.'],
    ['board', ['board'], 'board', '#tbBoard', 'SKOR TABLOSU', 'Basılı tut: kim kaç kişi vurdu, kimin ne kadar parası var.'],
    ['tmo', ['tmo'], '', '', 'TAKTİK MOLA', 'Takımın için mola ister: sonraki mağaza süresi uzar.'],
    ['vsur', ['vsur'], '', '', 'TESLİM OYLAMASI', 'İki kez bas: takımına maçı bırakmayı sorar.'],
    ['vyes', ['vyes'], '', '', 'OY: EVET', 'Açık oylamada evet dersin.'],
    ['vno', ['vno'], '', '', 'OY: HAYIR', 'Açık oylamada hayır dersin.'],
    ['mute', ['mute'], '', '', 'OYUN SESİ', 'Bütün sesleri kapatır ya da açar.'],
    ['mus', ['mus', 'musN'], '', '', 'MÜZİK', 'Kendi müziğini açar / kapatır; ikinci tuş sonraki şarkıya geçer.'],
    ['full', '', '', '#tbFull', 'TAM EKRAN', 'Oyunu tam ekran yapar.']]],
  ['ÖLÜNCE VE İZLERKEN', [
    ['spN', ['spNext'], 'spNext', '#tbSpNext', 'SONRAKİ OYUNCU', 'Sıradaki oyuncuyu izlersin.'],
    ['spP', ['spPrev'], 'spPrev', '#tbSpPrev', 'ÖNCEKİ OYUNCU', 'Önceki oyuncuyu izlersin.'],
    ['spF', ['spFree'], 'spFree', '#tbSpFree', 'SERBEST KAMERA', 'Kamerayı haritada istediğin yere uçurursun.']]]
];
/* kol düğmesi (Gamepad sırası) → kart kimlikleri */
const KY_PAD = { 0: ['jump'], 1: ['crouch'], 2: ['reload'], 3: ['swap', 'inspect', 'spF'], 4: ['q', 'spP'], 5: ['e', 'spN'], 6: ['alt'], 7: ['fire'], 8: ['board'], 9: ['pause', 'cam'], 10: ['walk'], 11: ['ping'], 12: ['x'], 13: ['use'], 14: ['buy'], 15: ['drop', 'req'], 17: ['emote', 'radio', 'spray'] };
const KY = { on: false, dev: '', L: [], done: {}, then: null, all: false, esc: 0 };
const kyDev = () => padOn() ? 'pad' : IS_TOUCH ? 'tch' : 'kb';
function kyCaps(r) { // kartın tuş yazıları
  if (KY.dev === 'pad') return r[2] ? [padGlyph(r[2])].filter(x => x !== '—') : [];
  if (KY.dev === 'tch') { if (r[3] === '#tjoy') return ['🕹']; if (r[3] === '#look') return ['👆']; const b = r[3] && $(r[3].slice(1)); return b ? [(b.firstChild && b.firstChild.nodeType === 3 ? b.firstChild.data : b.textContent).trim()] : []; }
  return Array.isArray(r[1]) ? r[1].map(kbLabel).filter(x => x && x !== '—') : r[1] ? [r[1]] : [];
}
const kyCapH = c => c.map(x => '<kbd>' + esc(x) + '</kbd>').join('');
function kyRender() {
  KY.dev = kyDev(); KY.L = []; let h = '';
  for (const [g, R] of KY_L) {
    const q = R.map(r => [r, kyCaps(r)]).filter(x => x[1].length && (x[0][0] !== 'full' || document.fullscreenEnabled)); if (!q.length) continue;
    h += '<h4>' + g + '</h4><div class="kyg">' + q.map(([r, c]) => { KY.L.push(r); return '<button type="button" class="kyc' + (KY.done[r[0]] ? ' ok' : '') + '" data-k="' + r[0] + '"><span class="kyk">' + kyCapH(c) + '</span><span class="kyt"><b>' + r[4] + '</b><small>' + r[5] + '</small></span></button>'; }).join('') + '</div>';
  }
  $('kyBody').innerHTML = h; for (const b of $('kyBody').querySelectorAll('.kyc')) b.onclick = () => kyHit([b.dataset.k], true);
  $('kySub').textContent = KY.dev === 'tch' ? 'Bir düğmeye dokun: ne işe yaradığını öğren.' : KY.dev === 'pad' ? 'Kolda bir tuşa bas: kartı yanar, ne işe yaradığını öğrenirsin.' : 'Bir tuşa bas ya da karta tıkla: kartı yanar, ne işe yaradığını öğrenirsin.';
  kyCount();
}
function kyCount() {
  const n = KY.L.filter(r => KY.done[r[0]]).length, N = KY.L.length; $('kyN').textContent = n + ' / ' + N; $('kyBar').style.width = (N ? n / N * 100 : 0) + '%';
  if (n === N && N && !KY.all) { KY.all = true; AU.play('win'); $('kyOv').classList.add('all'); $('kyMsg').innerHTML = '<span class="kyk"><kbd>✓</kbd></span><span class="kyt"><b>HEPSİNİ ÖĞRENDİN!</b><small>Bütün tuşları denedin. İyi maçlar!</small></span>'; }
}
/* tuşa basıldı / karta dokunuldu: kartlar yanar, ilki üstte anlatılır */
function kyHit(ids, tap) {
  const R = KY.L.filter(r => ids.includes(r[0])); if (!R.length) return;
  for (const r of R) { KY.done[r[0]] = 1; const b = $('kyBody').querySelector('[data-k="' + r[0] + '"]'); if (b) { b.classList.add('ok'); b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); if (r === R[0] && !tap) b.scrollIntoView({ block: 'nearest' }); } }
  const r = R[0]; $('kyMsg').innerHTML = '<span class="kyk">' + kyCapH(kyCaps(r)) + '</span><span class="kyt"><b>' + r[4] + '</b><small>' + r[5] + '</small></span>';
  AU.play('tick'); kyCount();
}
function kyOpen(then) {
  KY.on = true; UI.kyOpen = true; KY.then = then || null; KY.done = {}; KY.all = false; KY.esc = 0; $('kyOv').classList.remove('all', 'hidden');
  $('kyMsg').innerHTML = '<span class="kyk"><kbd>?</kbd></span><span class="kyt"><b>HADİ DENE</b><small>Denediğin her tuş yeşile döner. İstediğin an DEVAM diyebilirsin.</small></span>';
  kyRender(); $('kyBody').scrollTop = 0; unlockPointer(); syncCursor(); for (const k in KEYS) KEYS[k] = false;
}
function kyClose() { if (!KY.on) return; const f = KY.then; KY.on = false; UI.kyOpen = false; KY.then = null; $('kyOv').classList.add('hidden'); syncCursor(); if (f) f(); }
/* klavye: oyun ve tarayıcı tuşu görmez (F1 yardım, F3 ara, TAB odak…); ESC ikinci kez kapatır */
function kyKey(e) {
  if (!KY.on || e.ctrlKey || e.metaKey) return;
  const down = e.type === 'keydown'; e.preventDefault(); e.stopImmediatePropagation(); if (!down || e.repeat) return;
  if (KY.dev !== 'kb' && !IS_TOUCH) { PAD.on = false; kyRender(); }
  if (e.code === 'Escape') { if (KY.esc) { kyClose(); return; } KY.esc = 1; kyHit(['pause']); return; }
  const ids = []; for (const r of KY.L) if (Array.isArray(r[1]) && r[1].some(a => kbIs(e, a))) ids.push(r[0]); if (ids.length) kyHit(ids);
}
/* kol (08f padMenu): her düğme kartını yakar; ○ / OPTIONS ikinci kez kapatır */
function kyPad() {
  if (KY.dev !== 'pad') kyRender();
  for (const i in KY_PAD) if (padDn(+i)) kyHit(KY_PAD[i]);
  if (Math.hypot(PAD.lx, PAD.ly) > 0.7 && !KY.done.move) kyHit(['move']); if (Math.hypot(PAD.rx, PAD.ry) > 0.7 && !KY.done.look) kyHit(['look']);
}
function kyPadBack() { if (KY.esc) { kyClose(); return; } KY.esc = 1; uiToast('Kapatmak için bir kez daha bas'); }
function kyInit() {
  window.addEventListener('keydown', kyKey, true); window.addEventListener('keyup', kyKey, true);
  const o = $('kyOv'); $('kyGo').onclick = () => kyClose(); $('btnKeys').onclick = () => kyOpen();
  o.addEventListener('mousedown', e => { if (KY.dev !== 'kb' || e.target.closest('#kyGo,.kyc')) return; kyHit([e.button === 2 ? 'alt' : 'fire']); });
  o.addEventListener('contextmenu', e => e.preventDefault());
  o.addEventListener('mousemove', e => { if (KY.dev === 'kb' && !KY.done.look && Math.hypot(e.movementX || 0, e.movementY || 0) > 24) kyHit(['look']); });
  o.addEventListener('wheel', () => { if (KY.dev === 'kb' && !KY.done.swap) kyHit(['swap']); }, { passive: true });
  try { PAD_OV.splice(PAD_OV.indexOf('settings'), 0, 'kyOv'); PAD_FIRST.kyOv = ['.kyc']; PAD_NEW.kyOv = 1; } catch (e) { } // kol (08f)
}
Object.assign(EN_EXACT, {
  'BÜTÜN TUŞLAR': 'ALL CONTROLS', '🎓 BÜTÜN TUŞLARI ÖĞREN': '🎓 LEARN ALL CONTROLS', 'DENEDİĞİN': 'TRIED', 'HADİ DENE': 'TRY IT', 'Denediğin her tuş yeşile döner. İstediğin an DEVAM diyebilirsin.': 'Every button you try turns green. You can press CONTINUE at any time.',
  'Bir düğmeye dokun: ne işe yaradığını öğren.': 'Tap a button to learn what it does.', 'Kolda bir tuşa bas: kartı yanar, ne işe yaradığını öğrenirsin.': 'Press a button on the controller: its card lights up and tells you what it does.',
  'Bir tuşa bas ya da karta tıkla: kartı yanar, ne işe yaradığını öğrenirsin.': 'Press a key or click a card: it lights up and tells you what it does.', 'HEPSİNİ ÖĞRENDİN!': 'YOU LEARNED THEM ALL!', 'Bütün tuşları denedin. İyi maçlar!': 'You tried every button. Have fun!',
  'Kapatmak için bir kez daha bas': 'Press once more to close', 'SOL TIK': 'LEFT CLICK', 'SAĞ TIK': 'RIGHT CLICK', 'TEKERLEK': 'WHEEL',
  'HAREKET': 'MOVEMENT', 'YETENEK, BOMBA, MAĞAZA': 'ABILITIES, BOMB, SHOP', 'TAKIMLA KONUŞMA': 'TALKING TO YOUR TEAM', 'MAÇ VE MENÜ': 'MATCH AND MENU', 'ÖLÜNCE VE İZLERKEN': 'WHEN DEAD OR SPECTATING',
  'YÜRÜME': 'MOVING', 'İleri, sola, geri ve sağa yürürsün.': 'Move forward, left, back and right.', 'BAKIŞ': 'LOOKING', 'Etrafına bakar, nişan alırsın.': 'Look around and aim.',
  'ZIPLAMA': 'JUMPING', 'Alçak engellerin üstünden atlarsın. Havadayken isabetin çok düşer.': 'Jump over low cover. Your accuracy drops a lot in the air.', 'EĞİLME': 'CROUCHING', 'Küçük hedef olursun, isabetin artar; sessiz ama yavaşsın.': 'You are a smaller target and more accurate; quiet but slow.',
  'SESSİZ YÜRÜME': 'WALKING', 'Ayak sesin duyulmaz, koşarken olduğundan daha isabetlisin.': 'Your footsteps are silent and you are more accurate than when running.', 'KAMERA AÇISI': 'CAMERA VIEW', 'Birinci şahıs, arkadan ve önden görünüm arasında geçer.': 'Switches between first person, behind and front view.',
  'Elindeki silahı ateşler, kılıçla vurur, el bombasını uzağa atar.': 'Fires your weapon, swings the sword, throws a grenade far.', 'NİŞAN': 'AIM', 'Dürbünlü silahta yakınlaştırır. Kılıçta ağır vuruş, el bombasında kısa atış yapar.': 'Zooms in with scoped weapons. Heavy hit with the sword, short toss with grenades.',
  'ŞARJÖR DEĞİŞTİRME': 'RELOADING', 'Silahını doldurur. Çatışmadan önce doldur.': 'Reloads your weapon. Do it before a fight.', 'ANA SİLAH': 'PRIMARY WEAPON', 'Tüfek, keskin nişancı ya da pompalı: satın aldığın büyük silah.': 'Rifle, sniper or shotgun: the big weapon you bought.',
  'TABANCA': 'PISTOL', 'Her zaman yanında olan yedek silah.': 'The backup weapon you always carry.', 'KILIÇ': 'SWORD', 'Elindeyken daha hızlı koşarsın; arkadan vurunca iki kat hasar verir.': 'You run faster with it in hand; hits from behind deal double damage.',
  'EL BOMBALARI': 'GRENADES', 'Bombayı eline alır; yeniden basınca sıradaki türe geçer (el bombası, flaş, molotof).': 'Takes a grenade in hand; press again for the next type (HE, flashbang, molotov).', 'SİLAH DEĞİŞTİRME': 'SWITCH WEAPON', 'Sıradaki silaha geçer.': 'Switches to the next weapon.',
  'SİLAHI İNCELEME': 'INSPECT WEAPON', 'Silahını ve kaplamasını yakından gösterir.': 'Shows your weapon and its skin up close.',
  '1. YETENEK': 'ABILITY 1', 'Ajanının ilk yeteneği. Baktığın yere ya da yöne kullanılır.': "Your agent's first ability. Used where you are looking.", '2. YETENEK': 'ABILITY 2', 'Ajanının ikinci yeteneği.': "Your agent's second ability.", 'ULTİ': 'ULTIMATE',
  'En güçlü yeteneğin. Öldürme, bomba ve turkuaz küreler puanını doldurur.': 'Your strongest ability. Kills, the bomb and turquoise orbs charge it.', 'KULLAN': 'USE', 'Basılı tut: bombayı kurar ya da imha eder, arkadaşını geri getirir. Kamera odasında kameraları açar.': 'Hold: plants or defuses the bomb, brings a teammate back. Opens the cameras in the camera room.',
  'Raunt başında silah, zırh, yetenek ve el bombası alırsın.': 'Buy weapons, armor, abilities and grenades at the start of a round.', 'BOMBAYI BIRAKMA': 'DROP BOMB', 'Taşıdığın bombayı yere bırakır; arkadaşın alabilir.': 'Drops the bomb you carry so a teammate can take it.',
  'BOMBA İSTEME': 'ASK FOR BOMB', 'Bombayı taşıyan arkadaşından istersin.': 'Asks the teammate who carries the bomb.', 'İŞARET (PİNG)': 'PING', 'Baktığın yeri takımına gösterir. Hızlıca iki kez: TEHLİKE.': 'Shows your team the spot you look at. Twice quickly: DANGER.',
  'Hazır mesajlardan birini takımına gönderirsin.': 'Sends one of the ready messages to your team.', 'SESLİ KONUŞMA': 'VOICE CHAT', 'Basılı tutarken konuşursun. Kısa basış mikrofonu açık bırakır.': 'Hold to talk. A short tap keeps the microphone open.', 'Herkese mesaj yazarsın.': 'Type a message to everyone.',
  'El sallar, dans eder, gülersin.': 'Wave, dance, laugh.', 'Önündeki duvara resmini çizersin.': 'Sprays your picture on the wall in front of you.', 'Maça dönme, ayarlar, takım ateşi, akşam modu ve oyundan çıkış burada.': 'Resume, settings, friendly fire, evening mode and quitting are here.',
  'Basılı tut: kim kaç kişi vurdu, kimin ne kadar parası var.': 'Hold: kills, deaths and money of every player.', 'TAKTİK MOLA': 'TACTICAL TIMEOUT', 'Takımın için mola ister: sonraki mağaza süresi uzar.': 'Calls a timeout for your team: the next buy phase is longer.',
  'TESLİM OYLAMASI': 'SURRENDER VOTE', 'İki kez bas: takımına maçı bırakmayı sorar.': 'Press twice: asks your team to give up the match.', 'OY: EVET': 'VOTE: YES', 'Açık oylamada evet dersin.': 'Votes yes in an open vote.', 'OY: HAYIR': 'VOTE: NO', 'Açık oylamada hayır dersin.': 'Votes no in an open vote.',
  'Bütün sesleri kapatır ya da açar.': 'Turns all sounds off or on.', 'MÜZİK': 'MUSIC', 'Kendi müziğini açar / kapatır; ikinci tuş sonraki şarkıya geçer.': 'Turns your own music on / off; the second key skips to the next song.', 'TAM EKRAN': 'FULLSCREEN', 'Oyunu tam ekran yapar.': 'Makes the game fullscreen.',
  'SONRAKİ OYUNCU': 'NEXT PLAYER', 'Sıradaki oyuncuyu izlersin.': 'Watch the next player.', 'ÖNCEKİ OYUNCU': 'PREVIOUS PLAYER', 'Önceki oyuncuyu izlersin.': 'Watch the previous player.', 'SERBEST KAMERA': 'FREE CAMERA', 'Kamerayı haritada istediğin yere uçurursun.': 'Fly the camera anywhere on the map.'
});
