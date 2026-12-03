/* =====================================================================
   08o · MAÇA GERİ DÖN (arayüz) · GECİKME ÇUBUKLARI · BÖLGE AYARI · AÇIK ODA LİSTESİ
   · Ana menü bandı (#rjBan): kopan maç sürüyorsa MAÇA GERİ DÖN (oda kodu, mod, ne zaman koptu; dereceli uyarısı),
     ✕ VAZGEÇ (derecelide iki basış: yenilgi sayılır). Kol: menüde ilk odak bu düğme.
   · Yeniden bağlanma ekranı (#rjOv): 'auto' = maçta bağlantı koptu, sayaçlı deneme + ANA MENÜ · 'go' = menüden dönülüyor + İPTAL.
   · Lobi ve skor tablosunda gecikme: 4 çubuk + ms (renk: renk körlüğü paletinden takım / altın / rakip rengi).
   · Ayarlar → ÇOK OYUNCULU → BÖLGE (Otomatik / TR / EU / …) · açık sunucu ekranında aday odalar (bölge + gecikme).
   ===================================================================== */
const RJUI = { forgetT: 0, ovMode: '', ovT: 0 };
/* "Oda K7M2Q · KLASİK · bağlantı 42 sn önce koptu" (dile göre burada kurulur: #rjInfo çeviri gözlemcisine kapalı, her saniye yenilenir) */
function rjAgo(ms) {
  const s = Math.max(0, Math.round(ms / 1000)), v = s < 90 ? s : Math.round(s / 60);
  return LANG === 'en' ? 'disconnected ' + v + (s < 90 ? ' s' : ' min') + ' ago' : 'bağlantı ' + v + (s < 90 ? ' sn' : ' dk') + ' önce koptu';
}
function rjRoom(r) { return (LANG === 'en' ? 'Room ' : 'Oda ') + r.c + ' · ' + tl(RJ_MODE[r.mo] || ''); }
const RJ_MODE = { bomb: 'KLASİK', gg: 'SİLAH YARIŞI', sn: 'SÜPERNOVA', dm: 'DEATHMATCH', fr: 'SERBEST', pk: 'PARKUR' };
/* ana menü bandı */
function rjMenu() {
  const ban = $('rjBan'); if (!ban) return;
  let r; try { localStorage.getItem('spk_rejoin'); r = rjLoad(); } catch (e) { r = RJ.rec; } // kayıt ortak (localStorage): diğer sekmenin tazelemesi / silmesi de görünür
  if (r && !rjValid(r)) { // süre doldu: kayıt silinir, dereceli bekleyen maç artık yenilgi (02n)
    rjClear(); r = null;
    try { rkPendCheck(false); } catch (e) { }
  }
  const show = !!r && !G.running && NET.mode === 'off' && !RJ.go && !rjOtherTab(r); // aynı maç başka sekmede sürüyorsa gizli (o sekme kapanınca / ~6 sn tazelenmezse görünür)
  ban.classList.toggle('hidden', !show);
  document.body.classList.toggle('rjon', show);
  if (!show) return;
  RJ.rec = r;
  $('rjInfo').textContent = rjRoom(r) + ' · ' + rjAgo(Date.now() - r.t);
  const R = r.rk && SHOP.prof && SHOP.prof.rk, rk = !!(R && R.pend && R.pend.i === r.rk);
  $('rjRk').classList.toggle('hidden', !rk);
  if (performance.now() - RJUI.forgetT > 5000) RJUI.forgetT = 0;
  $('rjForget').textContent = RJUI.forgetT ? 'EMİN MİSİN? YENİLGİ SAYILIR' : '✕ VAZGEÇ';
  $('rjForget').classList.toggle('warn', !!RJUI.forgetT);
}
/* yeniden bağlanma ekranı */
function rjOvShow(mode) {
  RJUI.ovMode = mode; RJUI.ovT = performance.now();
  UI.rjOpen = true; $('rjOv').classList.remove('hidden'); $('rjOv').classList.toggle('go', mode === 'go');
  if (G.running) unlockPointer();
  $('rjOvS').textContent = mode === 'go' ? 'Eşleştirme sunucusuna bağlanılıyor…' : 'yeniden bağlanılıyor…';
  $('rjOvD').textContent = '';
  rjOvRender(); syncCursor();
}
function rjOvHide() { if (!UI.rjOpen) return; UI.rjOpen = false; $('rjOv').classList.add('hidden'); syncCursor(); }
function rjOvStatus(st) { if (UI.rjOpen) $('rjOvD').textContent = String(st || ''); }
function rjOvRender() {
  if (!UI.rjOpen) return;
  if (RJUI.ovMode === 'mg') { mgOvRender(); return; } // host göçü ekranı (08p)
  const go = RJUI.ovMode === 'go', A = RJ.auto, r = RJ.rec || rjLoad();
  $('rjOvT').textContent = go ? 'MAÇA GERİ DÖNÜLÜYOR' : 'BAĞLANTI KOPTU';
  if (!go) $('rjOvS').textContent = 'yeniden bağlanılıyor… (' + (A ? Math.max(1, A.n) : 1) + ')';
  const f = go ? -1 : A ? clamp(1 - (performance.now() - A.t0) / RJ_AUTO, 0, 1) : 0;
  $('rjOv').classList.toggle('ind', f < 0);
  if (f >= 0) $('rjOvF').style.width = (f * 100).toFixed(1) + '%';
  $('rjOvN').textContent = go ? (r ? rjRoom(r) : '') : 'Maç sürüyor — bu sırada senin yerine bot oynuyor. Bağlanınca kaldığın yerden devam edersin.';
  $('rjOvMenu').textContent = go ? 'İPTAL' : 'ANA MENÜ';
}
function rjOvMenu() {
  if (RJUI.ovMode === 'mg') { mgOvMenu(); return; } // host göçü (08p)
  if (RJUI.ovMode === 'go') { rjGoCancel(); return; }
  if (RJ.auto) rjAutoEnd('Maçtan koptun — ana menüdeki MAÇA GERİ DÖN ile maça dönebilirsin.');
  else rjOvHide();
}

/* ---------- GECİKME ÇUBUKLARI ---------- */
function pingQ(v) { return v <= 60 ? 4 : v <= 120 ? 3 : v <= 220 ? 2 : 1; }
/* tuval (skor tabloları): x = sol kenar, cy = satır ortası */
function pingDraw(x, cy, p) {
  if (!p || p.isBot) return;
  const v = pingOf(p.id);
  if (v === 0) { txt('HOST', x, cy, 10, PAL.dim); return; }
  if (v < 0) { txt('—', x + 6, cy, 11, PAL.dim); return; }
  const q = pingQ(v), col = q >= 3 ? TC.a : q === 2 ? PAL.gold : TC.e;
  for (let i = 0; i < 4; i++) { const h = 3 + i * 2.5; ctx.fillStyle = i < q ? col : 'rgba(236,232,225,0.18)'; ctx.fillRect(x + i * 4, cy + 5 - h, 3, h); }
  txt(v + ' ms', x + 19, cy, 11, col, 'left', 'normal');
}
function pingHtml(id) {
  const v = pingOf(id); if (v <= 0) return ''; // bilinmiyor / host
  return '<i class="pb q' + pingQ(v) + '"><i></i><i></i><i></i><i></i></i><b>' + v + ' ms</b>';
}
/* lobi satırı (uiRenderLobby) */
function pingSlot(d, p) {
  if (!d || !p || p.bot || NET.mode === 'off' || p.id === hostId()) return;
  const s = document.createElement('span'); s.className = 'png'; s.dataset.pid = p.id; s.innerHTML = pingHtml(p.id);
  const nm = d.firstElementChild; if (nm && nm.nextSibling) d.insertBefore(s, nm.nextSibling); else d.appendChild(s);
}
/* yeni ölçümler gelince yalnızca çubuklar güncellenir (lobi yeniden çizilmez) */
function uiLobbyPing() {
  if (UI.screen !== 'scr-lobby') return;
  for (const el of document.querySelectorAll('#scr-lobby .png[data-pid]')) el.innerHTML = pingHtml(el.dataset.pid);
  uiNetStatus();
}

/* ---------- AÇIK SUNUCU: aday odalar ---------- */
function pubListRender(L, cur) {
  const box = $('pubList'); if (!box) return;
  if (!L || !L.length) { box.innerHTML = ''; box.classList.add('hidden'); return; }
  const me = rgMine();
  box.classList.remove('hidden');
  box.innerHTML = L.map(r => {
    const pg = r.ping === null || r.ping === undefined ? '' : r.ping, q = pg === '' ? 0 : pingQ(pg);
    return '<div class="pubr' + (r.code === cur ? ' cur' : '') + (r.rg && r.rg === me ? ' same' : '') + '"><b class="rgtag" title="' + esc(tl(rgName(r.rg))) + '">' + esc(r.rg || '?') + '</b><span class="pn">' + esc(r.n) + '</span>' +
      (r.rk ? '<i class="prk">🏆</i>' : '') + '<span class="pp">' + r.p + '/' + r.mx + '</span><span class="pms' + (q ? ' q' + q : '') + '">' + (pg === '' ? '—' : pg + ' ms') + '</span></div>';
  }).join('');
}

/* ---------- AYARLAR: BÖLGE ---------- */
function rgUiRefresh() {
  const sel = $('stRegion'); if (!sel) return;
  const auto = rgDetect();
  sel.innerHTML = '<option value="">' + esc('Otomatik · ' + rgName(auto)) + ' (' + auto + ')</option>' + RG_IDS.map(c => '<option value="' + c + '">' + c + ' · ' + esc(rgName(c)) + '</option>').join('');
  sel.value = rgPref();
}

function rjInit() {
  RJ.rec = rjLoad();
  $('btnRejoin').onclick = () => { RJ.goN = 0; rjGo(); };
  $('rjForget').onclick = () => {
    const r = RJ.rec || rjLoad(), R = r && r.rk && SHOP.prof && SHOP.prof.rk, rk = !!(R && R.pend && R.pend.i === r.rk);
    if (rk && !RJUI.forgetT) { RJUI.forgetT = performance.now(); rjMenu(); return; } // dereceli: ikinci basış onaylar
    RJUI.forgetT = 0; rjForget(); rjMenu();
  };
  $('rjOvMenu').onclick = () => rjOvMenu();
  try { PAD_OV.splice(PAD_OV.indexOf('pause') + 1, 0, 'rjOv'); PAD_FIRST.rjOv = ['#rjOvMenu']; PAD_NEW.rjOv = 1; PAD_FIRST['scr-menu'].unshift('#btnRejoin'); } catch (e) { } // kol (08f)
  rgUiRefresh();
  $('stRegion').onchange = () => { rgSet($('stRegion').value); rgUiRefresh(); try { PUB.beat(); } catch (e) { } if (UI.screen === 'scr-lobby') uiNetStatus(); };
  setInterval(() => {
    if (UI.screen === 'scr-menu') rjMenu();
    else if (RJ.rec && !G.running && !rjValid(RJ.rec)) rjMenu(); // süre doldu
    if (UI.rjOpen) rjOvRender();
  }, 1000);
  rjMenu();
}

Object.assign(EN_EXACT, {
  '⟲ MAÇA GERİ DÖN': '⟲ REJOIN MATCH', '✕ VAZGEÇ': '✕ DISMISS', 'EMİN MİSİN? YENİLGİ SAYILIR': 'ARE YOU SURE? COUNTS AS A LOSS',
  '🏆 Dereceli maç devam ediyor olabilir: GERİ DÖN — dönmezsen yenilgi sayılır': '🏆 The ranked match may still be running: REJOIN — if you do not return it counts as a loss',
  'BAĞLANTI KOPTU': 'CONNECTION LOST', 'MAÇA GERİ DÖNÜLÜYOR': 'REJOINING MATCH', 'İPTAL': 'CANCEL',
  'Maç sürüyor — bu sırada senin yerine bot oynuyor. Bağlanınca kaldığın yerden devam edersin.': 'The match is still running — a bot plays for you meanwhile. Once connected you continue where you left off.',
  'Maçtan koptun — ana menüdeki MAÇA GERİ DÖN ile maça dönebilirsin.': 'You dropped out of the match — use REJOIN MATCH in the main menu to return.',
  'ÇOK OYUNCULU': 'MULTIPLAYER', 'BÖLGE': 'REGION', 'Otomatik': 'Automatic', 'PİNG': 'PING',
  'Açık sunucu ararken önce kendi bölgendeki odalar seçilir, sonra gecikmesi (ping) en düşük olana girilir. Otomatik: cihazının saat diliminden bulunur.': 'When searching for a public server, rooms in your own region are picked first, then you join the one with the lowest latency (ping). Automatic: detected from your device\'s time zone.'
});
Object.assign(EN_FRAG, {
  'yeniden bağlanılıyor… (': 'reconnecting… (', 'yeniden bağlanılıyor…': 'reconnecting…', 'Oda bölgesi: ': 'Room region: ', 'Otomatik · ': 'Automatic · '
});
EN_EXACT.PARKUR = EN_EXACT.PARKUR || 'PARKOUR';
try { _EN_RE = null; _EN_CACHE.clear(); } catch (e) { }
