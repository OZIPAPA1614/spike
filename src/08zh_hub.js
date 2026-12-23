/* =====================================================================
   08zh · MENÜ KÖŞESİ: ana menünün sağ üstünde üç küçük simge (#mTop) — ARKADAŞLAR (çevrimiçi / istek rozeti), GÜNLÜK (giriş ödülü + bugünün görevleri),
        YENİLİKLER (son güncellemeler) — ve tek teklif kartı (#hbDl, günün paketleri sırayla). Kendiliğinden hiçbir pencere açılmaz; ayrıntı #hbOv'da (seri / haberler).
        Mağazanın GÜNLÜK TEKLİFLER sekmesi (dlRender) ve menü müziği düğmesi de burada. Mantık: 02y (günlük), 02f (arkadaş), 02m (görev).
   Yeni haber: NEWS'in başına ekle (metnin İngilizcesi + 4 sözlük); menüde YENİ rozeti kendiliğinden çıkar (spk_news = görülen son haber).
   ===================================================================== */
Object.assign(EN_EXACT, {
  "ADIM SESLERİ": "FOOTSTEPS",
  "Adım sesi artık bastığın yere göre değişiyor: kum, kar, çim, çakıl, metal, ahşap, ıslak zemin…": "Footsteps now change with the ground you walk on: sand, snow, grass, gravel, metal, wood, wet floor…",
});
_tw([
  ['DEV AÇIK DÜNYA', 'HUGE OPEN WORLD', 'IMMENSE MONDE OUVERT', 'ENORME MUNDO ABIERTO', 'ОГРОМНЫЙ ОТКРЫТЫЙ МИР', '巨大的开放世界'],
  ['Kasabanın kapıları açıldı: NOVA CITY, yedi kasaba, karlı dağ, otoyol ve adalar. Araba sür, 20 istasyonlu metroya bin, içine girilen gökdelenleri gez.', 'The gates of the town are open: NOVA CITY, seven towns, a snowy mountain, a highway and islands. Drive cars, ride a metro with 20 stations and explore the skyscrapers inside.', 'Les portes du bourg sont ouvertes : NOVA CITY, sept villages, une montagne enneigée, une autoroute et des îles. Conduis, prends le métro et ses 20 stations, visite les gratte-ciel.', 'Las puertas del pueblo están abiertas: NOVA CITY, siete pueblos, una montaña nevada, una autopista e islas. Conduce, viaja en un metro de 20 estaciones y explora los rascacielos por dentro.', 'Ворота городка открыты: NOVA CITY, семь посёлков, снежная гора, автомагистраль и острова. Води машины, катайся на метро с 20 станциями, заходи в небоскрёбы.', '小镇的大门打开了：NOVA CITY、七座小镇、雪山、高速公路和海岛。开车兜风，乘坐有 20 个车站的地铁，走进摩天大楼。'],
  ['DENİZ, HAYVANLAR VE AİLEN', 'SEA, ANIMALS AND FAMILY', 'MER, ANIMAUX ET FAMILLE', 'MAR, ANIMALES Y FAMILIA', 'МОРЕ, ЖИВОТНЫЕ И СЕМЬЯ', '大海、动物与家人'],
  ['Yüz, dal, jet skiyle ıssız adalara git ve 74 hayvan türünü bul. Evde ailen seni bekliyor; yolda yardım isteyen insanlara koşan kahraman da sensin.', 'Swim, dive, ride a jet ski to wild islands and find 74 animal species. Your family is waiting at home, and you are the hero who helps people in need.', 'Nage, plonge, file en jet-ski vers des îles sauvages et trouve 74 espèces d’animaux. Ta famille t’attend à la maison, et le héros qui aide les gens, c’est toi.', 'Nada, bucea, ve en moto de agua a islas salvajes y encuentra 74 especies de animales. Tu familia te espera en casa y tú eres el héroe que ayuda a la gente.', 'Плавай, ныряй, мчись на гидроцикле к диким островам и найди 74 вида животных. Дома ждёт семья, а герой, который помогает людям, — это ты.', '游泳、潜水、骑摩托艇去荒岛，找到 74 种动物。家人在家里等你，而帮助他人的英雄就是你。']
]);
const NEWS = [
  { id: 'n11', d: '2026-12-23', ic: '🌍', t: 'DEV AÇIK DÜNYA', s: 'Kasabanın kapıları açıldı: NOVA CITY, yedi kasaba, karlı dağ, otoyol ve adalar. Araba sür, 20 istasyonlu metroya bin, içine girilen gökdelenleri gez.' },
  { id: 'n10', d: '2026-12-23', ic: '🌊', t: 'DENİZ, HAYVANLAR VE AİLEN', s: 'Yüz, dal, jet skiyle ıssız adalara git ve 74 hayvan türünü bul. Evde ailen seni bekliyor; yolda yardım isteyen insanlara koşan kahraman da sensin.' },
  { id: 'n9', d: '2026-12-23', ic: '🏘️', t: 'KASABA', s: 'Evinin bahçe kapısından çık: park, pastane, lokantalar, hastane, mağazalar ve kasabalıların evleri. Herkes seni tanıyor. Boş statta top oyna, PLAZA’yı gez; sonlarda kurtardığın kişiler de burada yaşıyor.' },
  { id: 'n8', d: '2026-12-23', ic: '🏡', t: 'KENDİ EVİN', s: 'SON KOPYA hikâyesini bitirenler artık evinde başlıyor. Bahçedeki kapsülle istasyona çık, istediğin zaman istasyondaki bir kapsülle geri dön. Arkadaşlarınla da!' },
  { id: 'n7', d: '2026-12-19', ic: '👣', t: 'ADIM SESLERİ', s: 'Adım sesi artık bastığın yere göre değişiyor: kum, kar, çim, çakıl, metal, ahşap, ıslak zemin…' },
  { id: 'n6', d: '2026-12-19', ic: '🚀', t: 'DEV İSTASYON', s: 'Lobideki uzay istasyonunda on bir yeni oda: köprü, sera, sinema, reaktör… Merdivenden aşağı in, 42 kaçış kapsülünün kapılarını gör.' },
  { id: 'n5', d: '2026-12-19', ic: '🔥', t: 'GÜNLÜK TEKLİFLER', s: 'Mağazada her gün üç yeni paket: %30, %40 ve %50 ucuz. Sahip olduğun eşyanın parası alınmaz.', go: 'dl', b: 'MAĞAZAYA GİT' },
  { id: 'n4', d: '2026-12-19', ic: '💧', t: 'YENİ ANA MENÜ', s: 'Cam düğmeler, menü müziği, giriş ödülü ve sekmelere ayrılmış sade ayarlar.' },
  { id: 'n3', d: '2026-12-19', ic: '✨', t: 'ULTRA GRAFİK', s: 'Yeni dokular, suda ve zeminde yansımalar, hacimli bulutlar, gerçek gölgeler. AYARLAR → KALİTE → ULTRA.', go: 'set', b: 'AYARLARI AÇ' },
  { id: 'n2', d: '2026-12-18', ic: '🏟', t: 'YENİ HARİTA: STADYUM', s: 'Dolu bir futbol stadı. Hoparlör yok: şarkıyı tribünler söylüyor. SON DÜDÜK hikâyesini bitirince açılır.' },
  { id: 'n1', d: '2026-12-10', ic: '🎬', t: 'ALTI GİZLİ SON', s: 'Haritalara gizlenmiş hikâyeleri bul, altı sonu da gör. Hepsi arkadaşlarınla birlikte de oynanır.' }
].filter(n => !HM_OFF || !['n8', 'n9', 'n10', 'n11'].includes(n.id)); /* kapalı hikâye modunun haberleri gizli */
const HUB = { deal: 0, t: 0, iv: 0, ov: '' };
function newsSeen() { try { return localStorage.getItem('spk_news') === NEWS[0].id; } catch (e) { return true; } }
/* menü müziği (02w 'menu' parçası) açık mı */
function mmPref() { try { return localStorage.getItem('spk_mm') !== '0'; } catch (e) { return true; } }
const MM_SCR = { 'scr-menu': 1, 'scr-play': 1, 'scr-store': 1, 'scr-prof': 1, 'scr-prog': 1, 'scr-friends': 1, 'scr-ends': 1, 'scr-help': 1, 'scr-join': 1, 'scr-pub': 1 };
function mmWant() { return !G.running && !S && !RM.on && !document.hidden && !UI.caseOpen && !!MM_SCR[UI.screen] && mmPref(); }
function hubLeft() { const s = Math.ceil(dayLeft(progNow()) / 1000), f = v => String(v).padStart(2, '0'); return f(Math.floor(s / 3600)) + ':' + f(Math.floor(s / 60) % 60) + ':' + f(s % 60); }
/* paket önizlemesi: eşyalar yan yana */
function dealDraw(cv, D, t) {
  const g = cv.getContext('2d'), n = D.it.length, w = cv.width / n, one = dealDraw.c || (dealDraw.c = document.createElement('canvas')); g.clearRect(0, 0, cv.width, cv.height);
  D.it.forEach(([k, id], i) => { one.width = 180; one.height = 96; previewItem(one, k, id, k === 'kf' ? (t ? t : -1) : t || 0); const s = k === 'cs' ? Math.min(2.5, cv.height / 62) : Math.min((w + 8) / 168, cv.height / 92); g.save(); g.beginPath(); g.rect(w * i, 0, w, cv.height); g.clip(); g.drawImage(one, w * (i + 0.5) - 90 * s, (cv.height - 96 * s) / 2, 180 * s, 96 * s); g.restore(); });
}
function hubRender() {
  if (!$('hbDl') || !SHOP.prof || UI.screen !== 'scr-menu') return; const L = dealsFor(dayNum(progNow())), D = L[HUB.deal % L.length], q = dealPrice(D), key = D.day + D.k;
  $('hbDlN').textContent = tl(D.n); $('hbDl').style.setProperty('--hc', D.c); $('hbDlOff').textContent = q.left.length ? '−' + D.off + '%' : '✓'; $('hbDlP').innerHTML = q.left.length ? '<s>' + fmtN(q.full) + '</s> <b>💎 ' + fmtN(q.pr) + '</b>' : '<b>' + esc(tl('SAHİPSİN')) + '</b>'; if (HUB.dk !== key) { HUB.dk = key; dealDraw($('hbDlC'), D, 0); }
  const n = (dyState().can ? 1 : 0) + hubReady(); $('hbDayN').textContent = n; $('hbDayN').classList.toggle('hidden', !n); $('hbNwN').classList.toggle('hidden', newsSeen()); hubFriends(); // rozetler: alınacak ödül · okunmamış haber
}
/* alınabilir günlük görev sayısı */
function hubReady() { const P = SHOP.prof.pg, M = progEnsure(); return M.dl.filter((id, i) => MSD[id] && M.dp[i] >= MSD[id].g && !P.cl.includes(msKey('d', M, id))).length; }
/* arkadaş simgesi: bekleyen istek kırmızı, çevrimiçi sayısı yeşil */
function hubFriends() { const b = $('hbFrN'); if (!b) return; const on = FR.acc ? FR.onlineCount() : 0, rq = FR.acc ? FR.reqIn.length : 0; b.textContent = rq || on; b.classList.toggle('ok', !rq); b.classList.toggle('hidden', !rq && !on); }
/* ---------- ayrıntı penceresi ---------- */
function hbOpen(k) { HUB.ov = k; hbRender(); $('hbOv').classList.remove('hidden'); if (k === 'nw') { try { localStorage.setItem('spk_news', NEWS[0].id); } catch (e) { } hubRender(); } }
function hbClose() { HUB.ov = ''; $('hbOv').classList.add('hidden'); hubRender(); }
function hbRender() {
  const B = $('hbB'); $('hbT').textContent = tl(HUB.ov === 'nw' ? 'YENİLİKLER' : 'GÜNLÜK');
  if (HUB.ov === 'nw') { B.innerHTML = NEWS.map(n => '<div class="nwr"><div class="nwi">' + n.ic + '</div><div><h3>' + esc(tl(n.t)) + '</h3><small data-noi18n>' + new Date(n.d + 'T12:00').toLocaleDateString(langLoc(), { day: 'numeric', month: 'long', year: 'numeric' }) + '</small><p>' + esc(tl(n.s)) + '</p>' + (n.go ? '<button data-go="' + n.go + '">' + esc(tl(n.b)) + '</button>' : '') + '</div></div>').join(''); for (const b of B.querySelectorAll('[data-go]')) b.onclick = () => { hbClose(); if (b.dataset.go === 'dl') hubStore(); else openSettings(); }; return; }
  const s = dyState(), P = SHOP.prof.pg, M = progEnsure();
  B.innerHTML = '<div class="sub">' + esc(tl('Her gün gir, ödülün büyüsün. Bir gün atlarsan seri başa döner.')) + '</div><div class="dyg">' + DY_R.map((g, i) => '<div class="dyc' + (i < s.n ? ' on' : s.can && i === s.i ? ' nx' : '') + (i === 6 ? ' big' : '') + '"><small>' + (i + 1) + '. ' + esc(tl('GÜN')) + '</small><b>' + (i < s.n ? '✓' : '💎') + '</b><span>+' + g + '</span></div>').join('') + '</div>' +
    '<button id="dyGo" class="primary"' + (s.can ? '' : ' disabled') + '>' + (s.can ? esc(tl('ÖDÜLÜ AL')) + ' · +' + DY_R[s.i] + ' 💎' : esc(tl('YARINKİ ÖDÜL')) + ' · <span class="hbLeft">' + hubLeft() + '</span>') + '</button><h4>' + esc(tl('BUGÜNÜN GÖREVLERİ')) + '</h4>' +
    M.dl.map((id, i) => { const d = MSD[id], v = Math.min(d.g, M.dp[i] | 0), cl = P.cl.includes(msKey('d', M, id)), ok = v >= d.g && !cl; return '<div class="hbq' + (cl ? ' cl' : '') + '"><div><span>' + esc(tl(d.n)) + '</span><div class="bar"><u style="width:' + (v / d.g * 100).toFixed(0) + '%"></u></div></div><em>' + (cl ? '✓' : ok ? '' : fmtN(v) + '/' + fmtN(d.g)) + '</em>' + (cl ? '' : '<button data-ms="' + i + '"' + (ok ? ' class="primary"' : ' disabled') + '>+' + d.xp + ' XP · +' + d.gm + ' 💎</button>') + '</div>'; }).join('') + '<button id="dyAll" class="ghost">' + esc(tl('BÜTÜN GÖREVLER')) + '</button>';
  $('dyGo').onclick = hubClaim; $('dyAll').onclick = () => { hbClose(); progOpen('ms'); }; for (const b of B.querySelectorAll('[data-ms]')) b.onclick = () => { const r = progClaimMs('d', +b.dataset.ms); if (r.r === 'ok') { try { AU.play('buy'); } catch (x) { } pgToast(tl('GÖREV TAMAMLANDI') + ' · +' + r.xp + ' XP · +' + r.gm + ' 💎'); pgUps(r.ups); } hbRender(); hubRender(); progMenuRender(); };
}
function hubClaim() { const g = dyClaim(); if (!g) return; try { AU.init(); AU.resume(); AU.play('buy'); } catch (e) { } uiToast(tl('GİRİŞ ÖDÜLÜ') + ': +' + g + ' 💎'); hubRender(); if (HUB.ov === 'dy') hbRender(); }
function hubStore() { STORE.tab = 'dl'; uiShow('scr-store'); uiStoreRender(); }
/* ---------- MAĞAZA · GÜNLÜK TEKLİFLER ---------- */
function dlRender(grid) {
  const L = dealsFor(dayNum(progNow())), p = SHOP.prof; grid.innerHTML = '<div class="dlh"><span>' + esc(tl('Her gece yarısı üç yeni paket')) + '</span><b>⏳ <span class="hbLeft">' + hubLeft() + '</span></b></div>' + L.map(D => {
    const q = dealPrice(D), own = !q.left.length; return '<div class="dlc" data-k="' + D.k + '" style="--hc:' + D.c + '"><div class="dlt"><b>' + esc(tl(D.n)) + '</b><i>' + (own ? '✓' : '−' + D.off + '%') + '</i></div><div class="dli">' + D.it.map(([k, id]) => { const it = SHOP_KIND[k].map[id], R = itemRar(it); return '<div class="dle' + (p[k].includes(id) ? ' own' : '') + '" style="--rc:' + R.c + '" data-kd="' + k + '" data-id="' + id + '"><canvas width="180" height="96"></canvas><span>' + esc(tl(it.n)) + '</span><small>' + (p[k].includes(id) ? '✓ ' + esc(tl('Sahipsin')) : '💎 ' + fmtN(it.price)) + '</small></div>'; }).join('') + '</div>' +
      '<div class="dlp">' + (own ? '<span>' + esc(tl('Bu paketin hepsi sende')) + '</span>' : '<s>💎 ' + fmtN(q.full) + '</s><b>💎 ' + fmtN(q.pr) + '</b><em>' + fmtN(q.full - q.pr) + ' 💎 ' + esc(tl('KAZANÇ')) + '</em>') + '</div><button class="' + (!own && p.gems >= q.pr ? 'primary' : '') + '"' + (own || p.gems < q.pr ? ' disabled' : '') + '>' + esc(tl(own ? 'SAHİPSİN' : p.gems < q.pr ? 'Yeterli gems yok' : 'PAKETİ AL')) + '</button></div>';
  }).join('');
  for (const e of grid.querySelectorAll('.dle')) previewItem(e.querySelector('canvas'), e.dataset.kd, e.dataset.id, e.dataset.kd === 'kf' ? -1 : 0);
  for (const e of grid.querySelectorAll('.dlc')) e.querySelector('button').onclick = () => { const r = dealBuy(e.dataset.k, L[0].day); if (r === 'ok') { try { AU.init(); AU.play('buy'); } catch (x) { } uiToast(tl(DEALS.find(d => d.k === e.dataset.k).n) + ' ' + tl('alındı!')); } else if (r === 'gems') uiToast('Yeterli gems yok', true); else if (r === 'late') uiToast('Teklifler yenilendi'); uiStoreRender(); };
}
function hubTick() { // saniyede bir: geri sayım, vitrin 6 sn'de bir döner, gün değişince yenilenir
  const a = UI.screen === 'scr-menu', b = UI.screen === 'scr-store' && STORE.tab === 'dl'; if (!a && !b || document.hidden) return; const day = dayNum(progNow()), T = hubLeft(); for (const e of document.querySelectorAll('.hbLeft')) e.textContent = T;
  if (HUB.day !== day) { const f = HUB.day; HUB.day = day; if (f !== undefined) { if (b) uiStoreRender(); else { hubRender(); if (HUB.ov === 'dy') hbRender(); } } } if (a && ++HUB.t % 6 === 0) { HUB.deal++; hubRender(); }
}
function hubInit() {
  const on = (id, f) => { $(id).onclick = f; }; on('hbDl', hubStore); on('hbDay', () => hbOpen('dy')); on('hbFr', () => { if (!FR.acc) { uiAccountOpen('up'); return; } uiShow('scr-friends'); uiRenderFriends(); }); on('hbNw', () => hbOpen('nw')); on('hbX', hbClose); on('stMm', () => { try { localStorage.setItem('spk_mm', mmPref() ? '0' : '1'); } catch (e) { } uiSettingsRefresh(); });
  $('hbDl').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hubStore(); } };
  HUB.iv = setInterval(hubTick, 1000); try { PAD_OV.splice(PAD_OV.indexOf('settings'), 0, 'hbOv'); PAD_FIRST.hbOv = ['#dyGo:not(:disabled)', '#hbX']; PAD_NEW.hbOv = 1; } catch (e) { } // kol (08f)
  const un = () => { if (!MM_SCR[UI.screen] || G.running) return; try { AU.init(); AU.resume(); } catch (e) { } removeEventListener('pointerdown', un); removeEventListener('keydown', un); }; addEventListener('pointerdown', un); addEventListener('keydown', un); // tarayıcı sesi ilk dokunuştan önce açtırmaz
  hubRender();
}
Object.assign(EN_EXACT, {
  'GÜNLÜK TEKLİFLER': 'DAILY DEALS', '🔥 GÜNLÜK TEKLİF': '🔥 DAILY DEAL', '🔥 GÜNLÜK TEKLİFLER': '🔥 DAILY DEALS', 'BAŞLANGIÇ PAKETİ': 'STARTER BUNDLE', 'USTA PAKETİ': 'MASTER BUNDLE', 'EFSANE PAKETİ': 'LEGEND BUNDLE', 'PAKETİ AL': 'BUY BUNDLE', 'KAZANÇ': 'SAVED', 'Her gece yarısı üç yeni paket': 'Three new bundles every midnight',
  'Bu paketin hepsi sende': 'You own everything in this bundle', 'Teklifler yenilendi': 'The deals have changed', 'alındı!': 'unlocked!', 'GÜNLÜK': 'DAILY', 'GÜN': 'DAY', 'GİRİŞ ÖDÜLÜ': 'LOGIN REWARD', 'ÖDÜLÜ AL': 'CLAIM REWARD', 'YARINKİ ÖDÜL': 'NEXT REWARD IN',
  'Her gün gir, ödülün büyüsün. Bir gün atlarsan seri başa döner.': 'Log in every day and the reward grows. Miss a day and the streak starts over.', 'BUGÜNÜN GÖREVLERİ': 'TODAY’S MISSIONS', 'BÜTÜN GÖREVLER': 'ALL MISSIONS', 'YENİLİKLER': 'WHAT’S NEW', 
  'MENÜ MÜZİĞİ': 'MENU MUSIC',
  'Mağazada her gün üç yeni paket: %30, %40 ve %50 ucuz. Sahip olduğun eşyanın parası alınmaz.': 'Three new bundles in the store every day: 30%, 40% and 50% off. You never pay for items you already own.', 'MAĞAZAYA GİT': 'GO TO THE STORE',
  'YENİ ANA MENÜ': 'NEW MAIN MENU', 'Cam düğmeler, menü müziği, giriş ödülü ve sekmelere ayrılmış sade ayarlar.': 'Glass buttons, menu music, a login reward and simpler settings split into tabs.',
  'ULTRA GRAFİK': 'ULTRA GRAPHICS', 'Yeni dokular, suda ve zeminde yansımalar, hacimli bulutlar, gerçek gölgeler. AYARLAR → KALİTE → ULTRA.': 'New textures, reflections on water and floors, volumetric clouds, real shadows. SETTINGS → QUALITY → ULTRA.', 'AYARLARI AÇ': 'OPEN SETTINGS',
  'YENİ HARİTA: STADYUM': 'NEW MAP: STADIUM', 'Dolu bir futbol stadı. Hoparlör yok: şarkıyı tribünler söylüyor. SON DÜDÜK hikâyesini bitirince açılır.': 'A packed football stadium. No speakers: the stands sing the song. Opens after the story LAST WHISTLE.',
  'ALTI GİZLİ SON': 'SIX SECRET ENDINGS', 'Haritalara gizlenmiş hikâyeleri bul, altı sonu da gör. Hepsi arkadaşlarınla birlikte de oynanır.': 'Find the stories hidden in the maps and see all six endings. You can play all of them with your friends too.'
});
try { _EN_RE = null; _EN_CACHE.clear(); } catch (e) { }
