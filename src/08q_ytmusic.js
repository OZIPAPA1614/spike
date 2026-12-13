/* =====================================================================
   08q · MAÇTA MÜZİK (YouTube)
   · Ana menünün sağ üstündeki ♪ düğmesi (#btnYt, yalnızca ana menüde) müzik panelini (#ytOv) açar: YOUTUBE HESABINI BAĞLA (bu tarayıcıda
     YouTube girişi → gömülü oynatıcı o hesabı kullanır, Premium'da reklam yok; oyun hesabı göremez) + 3 YouTube linki
     (spk_yt = { on, l: [3 link], v: ses, i: çalan sıra }); maçta sırayla çalar, biten / açılamayan sonrakine geçer.
   · Maç bitince (over) ya da maçtan çıkınca oynatıcı KAPANIR (destroy, iframe kaldırılır); sonraki maçta yeniden kurulur.
   · YouTube kuralları gereği oynatıcı GÖRÜNÜR (#ytBox, 200×200, üstüne hiçbir şey binmez), ses değiştirilmez / ayrılmaz (reverb yok),
     arka planda çalmaz: menü / ayarlar / maç sonu açıkken ya da sekme gizliyken oynatıcı gizlenir ve durur.
   · Yer: sağ altta — bilgisayarda mermi kutusunun hemen üstünde (HUD ölçeğine göre), telefonda köşede; telefonda sağ alttaki dokunmatik
     düğme kümesi oynatıcının soluna kayar (ytShift). Üstünde şarkı adı + altında sanatçı (getVideoData), ⏭ sonraki / ✕ kapat.
   · Müziği yalnızca oyuncu duyar (oynatıcı onun cihazında). Çalarken p.mu = 1: istemci {t:'mu'} gönderir, host anlık görüntüde 'mu' yollar;
     karakterde kulaklık + uçuşan notalar (07b drawCharacter) herkese görünür. Çalarken oyunun hoparlör müziği (MUS) yerelde kısılır.
   · Tuşlar: mus (O) aç / kapat, musN (N) sonraki · duraklatma menüsü #pmMus · testler window.YT taklidiyle (internet yok).
   ===================================================================== */
const YTM = { on: false, l: ['', '', ''], v: 0.6, i: 0, player: null, ready: false, api: 0, cbs: [], vis: false, mu: 0, sentT: 0, bad: 0, vid: '', meta: null, shiftSig: '', placeSig: '' };
/* link → 11 karakterlik video kimliği (watch?v=, youtu.be, shorts, embed, live, music.youtube.com; çıplak kimlik de olur) */
function ytId(s) {
  s = String(s || '').trim(); if (!s) return '';
  const m = /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/|v\/))([A-Za-z0-9_-]{11})(?![A-Za-z0-9_-])/.exec(s);
  if (m) return m[1];
  return /^[A-Za-z0-9_-]{11}$/.test(s) ? s : '';
}
function ytIds() { return YTM.l.map(ytId).filter(Boolean); }
function ytLoad() {
  try {
    const o = JSON.parse(localStorage.getItem('spk_yt') || 'null');
    if (o && typeof o === 'object') {
      YTM.on = !!o.on; YTM.l = [0, 1, 2].map(k => String((o.l || [])[k] || '').slice(0, 200));
      if (typeof o.v === 'number' && isFinite(o.v)) YTM.v = clamp(o.v, 0, 1);
      YTM.i = Math.max(0, o.i | 0);
    }
  } catch (e) { }
}
function ytSave() { try { localStorage.setItem('spk_yt', JSON.stringify({ on: YTM.on ? 1 : 0, l: YTM.l, v: YTM.v, i: YTM.i })); } catch (e) { } }
/* başlık / kanal → şarkı adı + sanatçı ("Sanatçı - Şarkı (Official Video)" → Şarkı / Sanatçı) */
function ytMeta(title, author) {
  let t = String(title || '').replace(/\s*[\(\[][^\)\]]*(official|lyric|audio|video|clip|klip|visuali[sz]er|hd|4k|remaster|söz|resmi)[^\)\]]*[\)\]]/gi, '').replace(/\s+/g, ' ').trim();
  let a = String(author || '').replace(/\s*-\s*Topic\s*$/i, '').replace(/VEVO\s*$/i, '').trim();
  const m = /^(.+?)\s+[-–—|]\s+(.+)$/.exec(t); if (m) { a = m[1].trim(); t = m[2].trim(); }
  return { t: t || String(title || ''), a };
}
/* YouTube IFrame API (bir kez yüklenir; testlerde window.YT taklidi hazır) */
function ytApi(cb) {
  if (window.YT && window.YT.Player) { cb(); return; }
  YTM.cbs.push(cb); if (YTM.api) return; YTM.api = 1;
  const prev = window.onYouTubeIframeAPIReady;
  window.onYouTubeIframeAPIReady = () => { try { if (prev) prev(); } catch (e) { } const L = YTM.cbs; YTM.cbs = []; for (const f of L) { try { f(); } catch (e) { } } };
  const sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; sc.async = true;
  sc.onerror = () => { YTM.api = 0; YTM.cbs = []; ytMsg('YouTube yüklenemedi — internet bağlantını kontrol et', true); };
  document.head.appendChild(sc);
}
function ytMake() {
  if (YTM.player || YTM.making) return;
  const ids = ytIds(); if (!ids.length) return;
  YTM.making = 1;
  ytApi(() => {
    YTM.making = 0; if (YTM.player) return;
    const L = ytIds(); if (!L.length) return;
    YTM.i %= L.length; YTM.vid = L[YTM.i];
    try {
      YTM.player = new window.YT.Player('ytFrame', {
        width: 200, height: 200, videoId: YTM.vid,
        playerVars: { autoplay: 0, playsinline: 1, rel: 0, controls: 1, fs: 0 },
        events: {
          onReady: () => { YTM.ready = true; ytVol(); if (YTM.vis) ytPlay(); },
          onStateChange: e => { if (e && e.data === 0) ytNext(true); else if (e && e.data === 1) YTM.bad = 0; YTM.meta = null; },
          onError: () => { YTM.bad++; if (YTM.bad < ytIds().length + 1) ytNext(true); else ytMsg('Linklerdeki videolar oyunda çalınamıyor (sahibi izin vermiyor ya da link bozuk)', true); }
        }
      });
    } catch (e) { YTM.player = null; }
  });
}
function ytPlay() { const P = YTM.player; if (!P || !YTM.ready) return; try { ytVol(); P.playVideo(); } catch (e) { } }
function ytPause() { const P = YTM.player; if (!P || !YTM.ready) return; try { P.pauseVideo(); } catch (e) { } }
function ytVol() { const P = YTM.player; if (!P || !YTM.ready) return; try { P.setVolume(Math.round(100 * YTM.v * (typeof PREF !== 'undefined' ? PREF.vol.m : 1) * (AU.enabled ? 1 : 0))); } catch (e) { } }
/* sonraki şarkı (auto: bitti / hata) */
function ytNext(auto) {
  const L = ytIds(); if (!L.length) return;
  YTM.i = (YTM.i + 1) % L.length; YTM.vid = L[YTM.i]; YTM.meta = null; ytSave();
  const P = YTM.player; if (!P || !YTM.ready) return;
  try { if (YTM.vis) P.loadVideoById(YTM.vid); else P.cueVideoById(YTM.vid); } catch (e) { }
  if (!auto) AU.play('click');
}
function ytToggle() {
  if (!ytIds().length) { showMsg(null, 'MÜZİK İÇİN ANA MENÜDEKİ ♪ DÜĞMESİNDEN YOUTUBE LİNKİ EKLE', PAL.dim); return; }
  YTM.on = !YTM.on; ytSave(); ytSetUi();
  showMsg(null, YTM.on ? 'MÜZİK AÇIK' : 'MÜZİK KAPALI', YTM.on ? PAL.teal : PAL.dim);
  ytTick();
}
/* oynatıcı şimdi görünmeli mi? (görünmüyorsa çalmaz) */
function ytWant() {
  if (!YTM.on || !ytIds().length || !G.running || !S) return false;
  if (CINE.on || UI.overlay || UI.pauseOpen || UI.setOpen || UI.admOpen || S.phase === 'over') return false;
  if (document.body.classList.contains('tedit')) return false;
  if (typeof document.visibilityState === 'string' && document.visibilityState === 'hidden') return false;
  return true;
}
/* yer: bilgisayarda mermi kutusunun üstü, telefonda sağ alt köşe */
function ytPlace() {
  const box = $('ytBox'); if (!box) return;
  const k = typeof hudScale === 'function' ? hudScale() : 1, sig = (IS_TOUCH ? 't' : 'd') + k;
  if (sig === YTM.placeSig) return; YTM.placeSig = sig;
  box.classList.toggle('yttop', !!IS_TOUCH);
  if (IS_TOUCH) { box.style.right = 'max(6px, env(safe-area-inset-right))'; box.style.top = 'max(6px, env(safe-area-inset-top))'; box.style.bottom = 'auto'; } // telefonda sağ üst köşe
  else { box.style.right = Math.round(18 * k) + 'px'; box.style.bottom = Math.round(78 * k + 8) + 'px'; box.style.top = 'auto'; }
}
/* telefonda (oynatıcı sağ üstte): oynatıcı + şarkı adıyla aynı yükseklikteki sağ taraftaki dokunmatik düğmeler hep birlikte oynatıcının soluna kayar
   (YouTube: oynatıcının üstüne bir şey binmez); öldürme akışı da oynatıcının soluna çizilir (YTM.feedOff, 07c drawFeed) */
function ytShift(on) {
  const els = Array.from(document.querySelectorAll('#touch .tb, #tjoy'));
  for (const el of els) el.style.translate = '';
  YTM.feedOff = 0;
  if (!on || !IS_TOUCH) return;
  const R = $('ytBox').getBoundingClientRect(); if (!R.width) return;
  const top = R.top - 6, bot = R.bottom + 6, dx = Math.round(window.innerWidth - R.left + 6);
  for (const el of els) {
    if (el.classList.contains('hidden') || getComputedStyle(el).display === 'none') continue;
    const b = el.getBoundingClientRect(); if (!b.width) continue;
    if ((b.left + b.right) / 2 > window.innerWidth * 0.5 && b.bottom > top && b.top < bot) el.style.translate = (-dx) + 'px 0';
  }
  YTM.feedOff = dx;
}
/* çalma durumu → p.mu (kulaklık + notalar herkese görünür) */
function ytMuSet(v) {
  const me = S && S.pmap[G.myId], now = performance.now();
  if (G.mode === 'client') {
    if (v !== YTM.mu || (me && (me.mu | 0) !== v && now - YTM.sentT > 1500)) { YTM.sentT = now; netSend(NET.conn, { t: 'mu', v }); }
    if (me) me.mu = v;
  } else if (me) me.mu = v;
  if (v !== YTM.mu) { try { if (MUS.n) MUS.n.out.gain.value = v ? 0 : MUS.vol * 0.7; } catch (e) { } }
  YTM.mu = v;
}
/* host: istemcinin müzik durumu */
function ytHostMu(conn, d) { const p = S && conn && S.pmap[conn._pid]; if (p) p.mu = d.v ? 1 : 0; }
/* oynatıcıyı tamamen kapat (maç bitti / maçtan çıkıldı): iframe kaldırılır, sonraki maçta yeniden kurulur */
function ytKill() {
  const P = YTM.player; YTM.player = null; YTM.ready = false; YTM.making = 0; YTM.meta = null;
  if (P) { try { P.stopVideo && P.stopVideo(); } catch (e) { } try { P.destroy && P.destroy(); } catch (e) { } }
  const w = $('ytWrap'); if (w) w.innerHTML = '<div id="ytFrame"></div>';
}
function ytTick() {
  const box = $('ytBox'); if (!box) return;
  const want = ytWant();
  if (!want && YTM.player && (!G.running || !S || S.phase === 'over')) { ytKill(); YTM.vis = false; box.classList.add('hidden'); requestAnimationFrame(() => ytShift(false)); } // maç bitti: kapat
  if (want !== YTM.vis) {
    YTM.vis = want; box.classList.toggle('hidden', !want);
    if (want) { ytPlace(); if (!YTM.player) ytMake(); else ytPlay(); }
    else ytPause();
    requestAnimationFrame(() => ytShift(want && IS_TOUCH));
  } else if (want) { ytPlace(); if (IS_TOUCH) ytShift(true); } // her turda: maç içinde beliren düğmeler (ör. keskin nişancıda NİŞAN) de kayar
  let st = -1; try { st = YTM.player && YTM.ready ? YTM.player.getPlayerState() : -1; } catch (e) { }
  ytMuSet(want && (st === 1 || st === 3) ? 1 : 0);
  if (want) { ytVol(); ytCapUi(); }
  // çalarken oyunun hoparlör müziği bu cihazda kısılır (sonradan kurulan müzik düğümü de)
  try { if (YTM.mu && MUS.n && MUS.n.out.gain.value > 0.001) MUS.n.out.gain.value = 0; } catch (e) { }
}
function ytCapUi() {
  if (YTM.meta && YTM.meta.vid === YTM.vid) return;
  let d = null; try { d = YTM.player && YTM.ready && YTM.player.getVideoData ? YTM.player.getVideoData() : null; } catch (e) { }
  if (!d || !d.title) { $('ytT').textContent = tl('YÜKLENİYOR…'); $('ytA').textContent = ''; return; }
  const m = ytMeta(d.title, d.author); YTM.meta = { vid: YTM.vid, t: m.t, a: m.a };
  $('ytT').textContent = m.t; $('ytT').title = m.t; $('ytA').textContent = m.a; $('ytA').title = m.a;
}
function ytMsg(t, bad) { const el = $('ytMsg'); if (!el) return; el.textContent = tl(t); el.style.color = bad ? 'var(--red)' : ''; }
/* ana menüdeki ♪ paneli */
function ytPanel(on) {
  const ov = $('ytOv'); if (!ov) return;
  UI.ytOpen = !!on; ov.classList.toggle('hidden', !on);
  if (on) ytSetUi(); else { const ae = document.activeElement; if (ae && ov.contains(ae)) ae.blur(); }
}
/* YouTube hesabı: gömülü oynatıcıya ayrıca hesap bağlanamaz; bu tarayıcıda YouTube'a giriş yapılınca oynatıcı o hesabı kullanır (Premium → reklamsız) */
const YT_LOGIN = 'https://accounts.google.com/ServiceLogin?service=youtube&continue=' + encodeURIComponent('https://www.youtube.com/');
function ytAccount() {
  let w = null; try { w = window.open(YT_LOGIN, '_blank', 'noopener'); } catch (e) { }
  const st = $('ytAccSt'); if (st) st.textContent = tl('YouTube giriş sayfası yeni sekmede açıldı: giriş yap, sonra bu sekmeye dön. Maçtaki oynatıcı o hesapla açılır.');
  return w;
}
/* ayarlar bölümü (♪ paneli) */
function ytSetUi() {
  const nb = $('btnYt'); if (nb) nb.classList.toggle('on', YTM.on && !!ytIds().length);
  const b = $('ytOn'); if (!b) return;
  b.textContent = tl(YTM.on ? 'AÇIK' : 'KAPALI'); b.classList.toggle('off', !YTM.on);
  for (let k = 0; k < 3; k++) {
    const el = $('ytL' + k); if (!el) continue;
    if (document.activeElement !== el) el.value = YTM.l[k];
    el.placeholder = tl((k + 1) + '. şarkı — YouTube linki');
    el.classList.toggle('bad', !!YTM.l[k].trim() && !ytId(YTM.l[k]));
  }
  $('ytVolR').value = YTM.v; $('ytVolV').textContent = Math.round(YTM.v * 100) + '%';
  const n = ytIds().length, badN = YTM.l.filter(s => s.trim() && !ytId(s)).length;
  ytMsg(badN ? 'Kırmızı kutudaki link bir YouTube videosu linki değil' : n ? n + ' şarkı hazır' + (YTM.on ? '' : ' · maçta çalması için MAÇTA MÜZİK: AÇIK yap') : 'Henüz link yok — 3 YouTube linki yapıştır', !!badN);
}
/* duraklatma menüsü (kolda da erişilsin) */
function ytPauseUi() {
  const r = $('pmMus'); if (!r) return;
  const has = !!ytIds().length && G.running; r.classList.toggle('hidden', !has);
  if (!has) return;
  const kh = a => IS_TOUCH || padOn() ? '' : ' <span class="kh">' + esc(kbLabel(a)) + '</span>';
  $('btnPauseMus').innerHTML = esc(tl(YTM.on ? 'MÜZİĞİ KAPAT' : 'MÜZİĞİ AÇ')) + kh('mus');
  $('btnPauseMusN').innerHTML = esc(tl('SONRAKİ ŞARKI')) + kh('musN');
  $('btnPauseMusN').disabled = !YTM.on;
}
function ytInit() {
  ytLoad();
  $('ytOn').onclick = () => { YTM.on = !YTM.on; ytSave(); ytSetUi(); };
  for (let k = 0; k < 3; k++) {
    const el = $('ytL' + k);
    el.oninput = () => {
      const old = ytIds().join(','); YTM.l[k] = String(el.value || '').slice(0, 200);
      if (ytIds().join(',') !== old) { YTM.i = 0; YTM.meta = null; if (YTM.player && YTM.ready) { const L = ytIds(); if (L.length) { YTM.vid = L[0]; try { YTM.player.cueVideoById(YTM.vid); } catch (e) { } } } }
      ytSave(); ytSetUi();
    };
    el.onkeydown = e => e.stopPropagation(); // tuş atamaları link yazarken çalışmasın
  }
  $('ytVolR').oninput = () => { YTM.v = clamp(+$('ytVolR').value, 0, 1); ytSave(); ytSetUi(); ytVol(); };
  $('ytNext').onclick = e => { e.preventDefault(); ytNext(false); };
  $('ytOff').onclick = e => { e.preventDefault(); YTM.on = false; ytSave(); ytSetUi(); ytTick(); showMsg(null, 'MÜZİK KAPALI', PAL.dim); };
  $('btnPauseMus').onclick = () => { ytToggle(); ytPauseUi(); };
  $('btnPauseMusN').onclick = () => { ytNext(false); ytPauseUi(); };
  $('btnYt').onclick = () => ytPanel(true);
  $('ytClose').onclick = () => ytPanel(false);
  $('ytAcc').onclick = () => ytAccount();
  $('ytOv').onclick = e => { if (e.target === $('ytOv')) ytPanel(false); }; // panelin dışına tıklayınca kapanır
  document.addEventListener('visibilitychange', () => ytTick());
  window.addEventListener('resize', () => { YTM.placeSig = ''; if (YTM.vis && IS_TOUCH) requestAnimationFrame(() => ytShift(true)); });
  ytSetUi();
  setInterval(ytTick, 200);
}
Object.assign(EN_EXACT, {
  'MAÇTA MÜZİK (YOUTUBE)': 'IN-MATCH MUSIC (YOUTUBE)', 'MAÇTA MÜZİK': 'IN-MATCH MUSIC', 'MÜZİK SESİ': 'MUSIC VOLUME', 'MÜZİK: AÇ / KAPAT': 'MUSIC: ON / OFF',
  'MÜZİĞİ AÇ': 'MUSIC ON', 'MÜZİĞİ KAPAT': 'MUSIC OFF', 'SONRAKİ ŞARKI': 'NEXT SONG', 'MÜZİK AÇIK': 'MUSIC ON', 'MÜZİK KAPALI': 'MUSIC OFF',
  'MÜZİK AÇ / KAPAT': 'MUSIC ON / OFF', 'MÜZİK AÇ / KAPAT (YOUTUBE)': 'MUSIC ON / OFF (YOUTUBE)', 'YÜKLENİYOR…': 'LOADING…', 'Henüz link yok': 'No links yet',
  'MÜZİK İÇİN ANA MENÜDEKİ ♪ DÜĞMESİNDEN YOUTUBE LİNKİ EKLE': 'ADD YOUTUBE LINKS WITH THE ♪ BUTTON IN THE MAIN MENU FOR MUSIC',
  'Henüz link yok — 3 YouTube linki yapıştır': 'No links yet — paste 3 YouTube links', '♪ MAÇTA MÜZİK (YOUTUBE)': '♪ IN-MATCH MUSIC (YOUTUBE)', '3 ŞARKI LİNKİ': '3 SONG LINKS',
  'YOUTUBE HESABINI BAĞLA': 'CONNECT YOUTUBE ACCOUNT', 'TAMAM': 'OK', 'Maçta müzik (YouTube)': 'In-match music (YouTube)',
  "Bu tarayıcıda YouTube'a giriş yaparsan maçtaki oynatıcı o hesabı kullanır: YouTube Premium'da reklam çıkmaz. (Chrome / Edge'de çalışır; Safari ve Firefox'un gizlilik ayarları engelleyebilir.)":
    "If you sign in to YouTube in this browser, the in-match player uses that account: no ads with YouTube Premium. (Works in Chrome / Edge; Safari and Firefox privacy settings may block it.)",
  'YouTube giriş sayfası yeni sekmede açıldı: giriş yap, sonra bu sekmeye dön. Maçtaki oynatıcı o hesapla açılır.': 'The YouTube sign-in page opened in a new tab: sign in, then come back to this tab. The in-match player will use that account.',
  'Maçta sırayla çalar. Küçük YouTube oynatıcısı açılır, üstünde şarkının adı ve sanatçı yazar. Müziği yalnızca sen duyarsın; dinlerken karakterinde kulaklık olur ve etrafından notalar uçar, bunu herkes görür. Menü açıkken ya da oyun arka plandayken müzik durur, maç bitince oynatıcı kapanır.':
    'They play in turn during a match. A small YouTube player opens with the song name and artist. Only you hear the music; while you listen your character wears headphones with notes flying around, and everyone sees that. The music stops while a menu is open or the game is in the background, and the player closes when the match ends.',
  'Kırmızı kutudaki link bir YouTube videosu linki değil': 'The link in the red box is not a YouTube video link',
  'YouTube yüklenemedi — internet bağlantını kontrol et': 'YouTube could not be loaded — check your internet connection',
  'Linklerdeki videolar oyunda çalınamıyor (sahibi izin vermiyor ya da link bozuk)': 'The linked videos cannot be played in the game (embedding disabled or broken link)',
  '3 YouTube linki yapıştır: maçta sırayla çalar. Sağ altta küçük YouTube oynatıcısı açılır, üstünde şarkının adı ve sanatçı yazar. Müziği yalnızca sen duyarsın; dinlerken karakterinde kulaklık olur ve etrafından notalar uçar, bunu herkes görür. Menü açıkken ya da oyun arka plandayken müzik durur.':
    'Paste 3 YouTube links: they play in turn during a match. A small YouTube player opens at the bottom right with the song name and artist above it. Only you hear the music; while you listen your character wears headphones with notes flying around, and everyone sees that. The music stops while a menu is open or the game is in the background.'
});
Object.assign(EN_FRAG, { '. şarkı — YouTube linki': '. song — YouTube link', ' şarkı hazır': ' songs ready', ' · maçta çalması için MAÇTA MÜZİK: AÇIK yap': ' · set IN-MATCH MUSIC: ON to play it in matches' });
try { _EN_RE = null; _EN_CACHE.clear(); } catch (e) { }
