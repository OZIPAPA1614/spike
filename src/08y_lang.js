/* =====================================================================
   08y · DİL SEÇİMİ: hesap oluşturunca açılan #langOv (6 dil), hesap ekranındaki küçük dil satırı ve AYARLAR → DİL düğmeleri.
   Dil bilgisi 02e_lang.js içindedir; burada yalnızca düğmeler var. Dil adları her zaman kendi dilinde yazılır (data-noi18n).
   ===================================================================== */
const LANG_Q = { tr: 'Hangi dilde oynamak istersin?', en: 'Which language do you want to play in?', fr: 'Dans quelle langue veux-tu jouer ?', es: '¿En qué idioma quieres jugar?', ru: 'На каком языке хочешь играть?', zh: '你想用哪种语言游玩？' };
const LANG_ST = { tut: false };
const langHtml = () => LANGS.map(([k, n]) => '<button data-v="' + k + '" lang="' + k + '"' + (k === LANG ? ' class="sel"' : '') + '>' + n + '</button>').join('');
function langPick(l) {
  setLang(l); uiSettingsRefresh(); G._buySig = null; if (UI.buyOpen) uiRenderBuy(); langUi();
}
function langUi() {
  for (const id of ['stLang', 'acLang', 'lgGrid']) { const el = $(id); if (el) for (const b of el.querySelectorAll('button')) b.classList.toggle('sel', b.dataset.v === LANG); }
  const q = $('lgQ'); if (q) q.textContent = LANG_Q[LANG] || LANG_Q.en;
}
/* hesap oluşturulduktan hemen sonra (08_ui accGo) */
function langAsk() { LANG_ST.tut = true; langUi(); $('langOv').classList.remove('hidden'); const b = $('lgGrid').querySelector('.sel'); if (b) setTimeout(() => b.focus({ preventScroll: true }), 60); }
function langClose() { $('langOv').classList.add('hidden'); if (LANG_ST.tut) { LANG_ST.tut = false; tuAuto(); } } // yeni hesap: dil seçildi → eğitim (08s)
function langInit() {
  kyInit(); // BÜTÜN TUŞLAR ekranı (08z)
  for (const id of ['stLang', 'acLang', 'lgGrid']) { const el = $(id); el.innerHTML = langHtml(); for (const b of el.querySelectorAll('button')) b.onclick = () => langPick(b.dataset.v); }
  $('lgGo').onclick = langClose; langUi();
  try { PAD_OV.splice(PAD_OV.indexOf('accOv'), 0, 'langOv'); PAD_FIRST.langOv = ['#lgGrid button.sel', '#lgGo']; PAD_NEW.langOv = 1; } catch (e) { } // kol (08f)
}
Object.assign(EN_EXACT, { 'Sonradan AYARLAR bölümünden değiştirebilirsin.': 'You can change it later in SETTINGS.', 'DEVAM': 'CONTINUE' });
