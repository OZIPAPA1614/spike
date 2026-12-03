/* =====================================================================
   08p · HOST GÖÇÜ (arayüz): 6a'nın #rjOv ekranı 'mg' kipinde
   · İstemci: host 'bye' dediyse "HOST AYRILDI" · "yeni host: <isim> — bağlanılıyor… (n)"; bağlantı koptuysa (host mu gitti, kendi bağlantım mı
     belli değil) 6a gibi "BAĞLANTI KOPTU" · "yeniden bağlanılıyor… (n)" · "Host yanıt vermiyor — yeni host deneniyor: <isim>" · sıra bendeyse "Yeni host sen oluyorsun…" ·
     bağlandıktan sonra yeni host diğerlerini bekliyorsa "Diğer oyuncular bekleniyor…". ANA MENÜ: maçtan çık (kayıt kalır,
     ana menüdeki MAÇA GERİ DÖN ile dönülür).
   · Yeni host: "YENİ HOST SENSİN" · "oyuncular yeniden bağlanıyor… (k/n)" · BEKLEMEDEN DEVAM (gelmeyenin yerine bot).
   · Herkes: HUD'da "<isim> YENİ HOST OLDU" (olay) + bildirim.
   ===================================================================== */
function mgOvShow() {
  rjOvShow('mg');
  $('rjOv').classList.add('mg');
  mgOvRender();
}
function mgOvHide() { if (RJUI.ovMode !== 'mg') return; $('rjOv').classList.remove('mg'); RJUI.ovMode = ''; rjOvHide(); }
function mgOvRender() {
  if (!UI.rjOpen || RJUI.ovMode !== 'mg') return;
  const M = MG.cl, host = NET.mode === 'host' && !!MG.hold;
  $('rjOv').classList.add('ind');
  if (host) {
    let n = 0, w = 0; if (S) for (const p of S.players) if (isHuman(p) && p.id !== G.myId) { n++; if (MG.wait[p.id]) w++; }
    $('rjOvT').textContent = 'YENİ HOST SENSİN';
    $('rjOvS').textContent = 'oyuncular yeniden bağlanıyor… (' + (n - w) + '/' + n + ')';
    $('rjOvD').textContent = '';
    $('rjOvN').textContent = 'Eski host ayrıldı, maç sende sürüyor. Gelemeyen oyuncunun yerine bot geçer.';
    $('rjOvMenu').textContent = 'BEKLEMEDEN DEVAM';
    return;
  }
  // host 'bye' ile ayrıldıysa (ya da yeni host bizi bekletiyorsa) bunu biliyoruz: HOST AYRILDI · bağlantı koptuysa (host mu gitti, benim bağlantım mı?) BAĞLANTI KOPTU
  if (!M) { $('rjOvT').textContent = 'BAĞLANTI KOPTU'; $('rjOvS').textContent = ''; return; }
  const bye = M.why === 'bye', known = bye || !!M.wait, n = Math.max(1, M.n);
  $('rjOvT').textContent = known ? 'HOST AYRILDI' : 'BAĞLANTI KOPTU';
  $('rjOv').classList.toggle('mg', known);
  $('rjOvS').textContent = M.wait ? 'Diğer oyuncular bekleniyor…' : !bye ? 'yeniden bağlanılıyor… (' + n + ')' : M.pend ? 'Yeni host sen oluyorsun…' : M.cur ? 'yeni host: ' + M.cur + ' — bağlanılıyor… (' + n + ')' : 'yeni host aranıyor…';
  $('rjOvD').textContent = M.wait ? (M.cur ? 'yeni host: ' + M.cur : '') : bye ? (M.oldName ? M.oldName + ' oyundan ayrıldı' : '') : M.pend ? 'Host yanıt vermiyor — sıradaki host sensin' : M.cur ? 'Host yanıt vermiyor — yeni host deneniyor: ' + M.cur : '';
  $('rjOvN').textContent = !M.match ? 'Lobi yeni host\'la sürecek — oda kodu aynı.' : known ? 'Maç kaldığı yerden devam edecek — birkaç saniye sürer.' : 'Host ayrıldıysa maç yeni host\'la kaldığı yerden sürer — bu sırada oyun donuk.';
  $('rjOvMenu').textContent = 'ANA MENÜ';
}
function mgOvMenu() {
  if (NET.mode === 'host' && MG.hold) { mgHoldEnd(); return; } // yeni host: beklemeden devam
  mgLeave();
}

Object.assign(EN_EXACT, {
  'HOST AYRILDI': 'HOST LEFT', 'YENİ HOST SENSİN': 'YOU ARE THE NEW HOST', 'BEKLEMEDEN DEVAM': 'CONTINUE NOW',
  'Diğer oyuncular bekleniyor…': 'Waiting for the other players…', 'Yeni host sen oluyorsun…': 'You are becoming the new host…', 'yeni host aranıyor…': 'looking for the new host…',
  'Eski host ayrıldı, maç sende sürüyor. Gelemeyen oyuncunun yerine bot geçer.': 'The old host left, the match now runs on your device. A bot takes over for anyone who cannot come back.',
  'Maç kaldığı yerden devam edecek — birkaç saniye sürer.': 'The match will continue where it left off — this takes a few seconds.',
  'Lobi yeni host\'la sürecek — oda kodu aynı.': 'The lobby continues with the new host — same room code.',
  'Host ayrıldıysa maç yeni host\'la kaldığı yerden sürer — bu sırada oyun donuk.': 'If the host left, the match continues where it left off with a new host — the game is frozen meanwhile.',
  'Host yanıt vermiyor — sıradaki host sensin': 'The host does not answer — you are next in line to host'
});
Object.assign(EN_FRAG, { 'Host yanıt vermiyor — yeni host deneniyor: ': 'The host does not answer — trying the new host: ', 'yeni host: ': 'new host: ', ' — bağlanılıyor… (': ' — connecting… (', ' oyundan ayrıldı': ' left the game', 'oyuncular yeniden bağlanıyor… (': 'players reconnecting… (' });
try { _EN_RE = null; _EN_CACHE.clear(); } catch (e) { }
