/* =====================================================================
   08p · HOST GÖÇÜ (arayüz): 6a'nın #rjOv ekranı 'mg' kipinde
   · İstemci: "HOST AYRILDI" · "yeni host: <isim> — bağlanılıyor… (n)" · sıra bendeyse "Yeni host sen oluyorsun…" ·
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
  $('rjOvT').textContent = 'HOST AYRILDI';
  if (!M) { $('rjOvS').textContent = ''; return; }
  $('rjOvS').textContent = M.wait ? 'Diğer oyuncular bekleniyor…' : M.pend ? 'Yeni host sen oluyorsun…' : M.cur ? 'yeni host: ' + M.cur + ' — bağlanılıyor… (' + Math.max(1, M.n) + ')' : 'yeni host aranıyor…';
  $('rjOvD').textContent = M.oldName ? M.oldName + ' oyundan ayrıldı' : '';
  $('rjOvN').textContent = M.match ? 'Maç kaldığı yerden devam edecek — birkaç saniye sürer.' : 'Lobi yeni host\'la sürecek — oda kodu aynı.';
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
  'Lobi yeni host\'la sürecek — oda kodu aynı.': 'The lobby continues with the new host — same room code.'
});
Object.assign(EN_FRAG, { 'yeni host: ': 'new host: ', ' — bağlanılıyor… (': ' — connecting… (', ' oyundan ayrıldı': ' left the game', 'oyuncular yeniden bağlanıyor… (': 'players reconnecting… (' });
try { _EN_RE = null; _EN_CACHE.clear(); } catch (e) { }
