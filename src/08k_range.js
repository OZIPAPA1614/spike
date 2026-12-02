/* =====================================================================
   08k · ATIŞ POLİGONU ARAYÜZÜ (mantık 03g)
        POLİGON MENÜSÜ: mağaza tuşu ([B], AYARLAR'dan değiştirilebilir) ·
        dokunmatikte POLİGON düğmesi · kolda ←. Antrenman seçimi (en iyi
        sonuçlarla), bütün silahlar (kılıç dahil), antrenman bitince sonuç paneli
        (TEKRAR / SERBEST ATIŞ). Menü açıkken oyun ve antrenman süresi durur.
        HUD: üstte antrenman + süre + ilerleme, altında İSABET · DOĞRULUK ·
        KAFA · TEPKİ şeridi; hedeflerin üstünde can çubuğu; 3-2-1 geri sayım.
        Skor tablosu tuşu (TAB): istatistikler ve en iyi sonuçlar.
   ===================================================================== */
const TRM = { open: false };
function trMenu(open) {
  if (open === undefined) open = !TRM.open;
  if (open && !(trOn() && G.running && S && S.tr)) return;
  TRM.open = open; UI.trOpen = open;
  $('trOv').classList.toggle('hidden', !open);
  UI.overlay = open || UI.pauseOpen || UI.buyOpen || !!UI.setOpen || !!UI.admOpen || !!UI.frOpen;
  MOUSE.down = false;
  if (G.mode === 'sp') G.paused = open || UI.pauseOpen; // menü açıkken oyun durur
  if (open) { try { unlockPointer(); } catch (e) { } trMenuRender(); }
  else {
    if (S && S.tr && S.tr.st === 'done') trStart('free', true); // sonuçtan çıkınca serbest atışa dön
    if (G.running && !UI.pauseOpen && !UI.admOpen) { try { lockPointer(); } catch (e) { } }
  }
  try { syncCursor(); } catch (e) { }
}
/* antrenman bitti (03g trFinish): menü sonuçla açılır */
function trShowResult() { if (UI.pauseOpen) togglePause(false, true); trMenu(true); }
const trPct = v => Math.round(v * 100) + '%';
function trValTxt(d, v) { return d === 'k30' ? v.toFixed(1) + ' sn' : d === 'rx' ? v + ' ms' : v + ' ÖLDÜRME'; }
function trBestTxt(d, B) { return d === 'free' ? 'Rekor yok · sonsuz' : 'EN İYİ: ' + (typeof B[d] === 'number' ? trValTxt(d, B[d]) : '—'); }
function trResHtml(r) {
  const D = TR_DRILLS[r.d], s = (k, v) => '<span>' + esc(k) + ' <b>' + esc(v) + '</b></span>';
  let h = '<div class="trres"><h3><span>' + esc(D.n) + '</span> · <span>SONUÇ</span></h3><div class="big">' + esc(trValTxt(r.d, r.val)) + '</div>';
  if (r.rec) h += '<span class="rec">YENİ REKOR!</span>';
  else if (r.old !== null) h += '<div class="trst"><span>EN İYİ: <b>' + esc(trValTxt(r.d, r.old)) + '</b></span></div>';
  if (!r.ok) h += '<div class="trst"><span>Rekor için en az ' + TR_RX_MIN + ' hedef vurmalısın</span></div>';
  h += '<div class="trst">' + (r.d === 'rx' ? s('VURULAN', r.n + ' / ' + TR_RX_N) : s('ÖLDÜRME', String(r.kills))) + s('İSABET', String(r.hits)) + s('DOĞRULUK', trPct(r.acc)) + s('KAFA', trPct(r.hsP)) +
    s('ORT. TEPKİ', r.rx ? r.rx + ' ms' : '—') + s('SÜRE', fmtTime2(r.t)) + '</div>';
  h += '<div class="row-btn"><button type="button" id="trFree" class="ghost">SERBEST ATIŞ</button><button type="button" id="trAgain" class="primary">TEKRAR</button></div></div>';
  return h;
}
function trMenuRender() {
  const R = S && S.tr, me = trMe(), B = trBest(), res = R && R.st === 'done' ? R.res : null, cw = me ? curW(me) : '';
  $('trSub').textContent = (padOn() ? padGlyph('buy') + ' / ' + padGlyph('crouch') : IS_TOUCH ? 'POLİGON / ✕' : kbLabel('buy') + ' / ESC') + ' · kapat · menü açıkken oyun durur';
  $('trRes').innerHTML = res ? trResHtml(res) : '';
  $('trDrills').innerHTML = TR_ORDER.map(d => { const D = TR_DRILLS[d]; return '<button type="button" class="frc' + (R && R.d === d && R.st !== 'done' ? ' on' : '') + '" data-d="' + d + '"><b>' + esc(D.n) + '</b><small>' + esc(D.d) + '</small><i>' + esc(trBestTxt(d, B)) + '</i></button>'; }).join('');
  $('trW').innerHTML = WEAPON_ORDER.concat(['sword']).map(id => { const w = WEAPONS[id]; return '<button type="button" class="frc' + (id === cw ? ' on' : '') + '" data-w="' + id + '"><b>' + esc(w.name) + '</b><small>' + esc(w.type) + '</small></button>'; }).join('');
  for (const b of $('trDrills').querySelectorAll('[data-d]')) b.onclick = () => { trStart(b.dataset.d); trMenu(false); };
  for (const b of $('trW').querySelectorAll('[data-w]')) b.onclick = () => { trEquip(b.dataset.w); trMenu(false); };
  if (res) { $('trAgain').onclick = () => { trStart(res.d); trMenu(false); }; $('trFree').onclick = () => { trStart('free', true); trMenu(false); }; }
}

/* ---------------- HUD ---------------- */
function trTopBar(me) {
  const R = S.tr; if (!R) return;
  trTargetBars(me);
  const D = TR_DRILLS[R.d], st = trStats(R), w = 300, x = W / 2 - w / 2, y = IS_TOUCH ? tT(46) : 10;
  panel(x, y, w, 50, 0.9); ctx.fillStyle = PAL.gold; ctx.fillRect(x, y, w, 2);
  txt(D.n, x + 12, y + 15, 12, PAL.gold);
  const tm = R.d === 'tk' ? Math.max(0, TR_TK_TIME - R.t) : R.t;
  txt(fmtTime2(tm), x + 12, y + 35, 22, R.d === 'tk' && R.st === 'run' && tm < 10 ? PAL.red : PAL.white);
  txt(R.d === 'rx' ? 'HEDEF' : 'ÖLDÜRME', x + w - 12, y + 14, 10, PAL.dim, 'right');
  txt(R.d === 'k30' ? R.kills + ' / ' + TR_K30 : R.d === 'rx' ? Math.min(R.rxN, TR_RX_N) + ' / ' + TR_RX_N : String(R.kills), x + w - 12, y + 34, 20, PAL.white, 'right');
  const f = R.d === 'k30' ? R.kills / TR_K30 : R.d === 'rx' ? (R.rxCnt + R.rxMiss) / TR_RX_N : R.d === 'tk' ? R.t / TR_TK_TIME : 0;
  if (f > 0) { ctx.fillStyle = PAL.gold; ctx.fillRect(x, y + 48, w * clamp(f, 0, 1), 2); }
  // istatistik şeridi
  const y2 = y + 54, cw = w / 4;
  panel(x, y2, w, 34, 0.8);
  const cells = [['İSABET', String(R.hits)], ['DOĞRULUK', trPct(st.acc)], ['KAFA', trPct(st.hsP)], ['TEPKİ', st.rx ? st.rx + ' ms' : '—']];
  for (let i = 0; i < 4; i++) { const c = cells[i], mx = x + cw * i + cw / 2; txt(c[1], mx, y2 + 13, 15, PAL.white, 'center'); txt(c[0], mx, y2 + 27, 9, PAL.dim, 'center'); }
  // menü ipucu
  const info = IS_TOUCH && !padOn() ? '[POLİGON] silah · antrenman' : '[B] POLİGON MENÜSÜ · silah · antrenman'; // [B]: atanan tuş / kolda ← (kbHintFix)
  ctx.font = 'bold 11px ' + FONT; const tw = ctx.measureText(tl(info)).width + 20;
  panel(W / 2 - tw / 2, y2 + 38, tw, 18, 0.75); txt(info, W / 2, y2 + 47, 11, PAL.gold, 'center');
  UIS.topR = Math.max(x + w, W / 2 + tw / 2); UIS.topB = y2 + 60; // öldürme akışı bunun altına iner
  // geri sayım / başla (telefonda üst panelin altına iner)
  const cy = Math.max(H * 0.36, UIS.topB + 48);
  if (R.st === 'cd') {
    txt(String(Math.max(1, Math.ceil(R.cd))), W / 2, cy, 72, PAL.gold, 'center');
    txt('HAZIRLAN', W / 2, cy + 50, 16, PAL.white, 'center'); txt(D.n, W / 2, cy + 72, 13, PAL.gold, 'center');
  } else if (R.st === 'run' && R.t < 0.7) txt('BAŞLA!', W / 2, cy, 52, PAL.gold, 'center');
}
/* görünen hedeflerin üstünde can çubuğu (REFLEKS'te tek isabet: çubuk yok) */
function trTargetBars(me) {
  const v = me && me.alive ? me : null; if (!v || !GLX.ok || S.tr.d === 'rx') return;
  for (const p of S.players) {
    if (!p.tg || !p.alive || !losClear(v.x, v.y, p.x, p.y, false, eyeOf(v), topOf(p))) continue;
    const s = worldToScreen(p.x, topOf(p) + 12, p.y); if (!s) continue;
    const k = clamp(1.3 - dist(v.x, v.y, p.x, p.y) / 1600, 0.55, 1.1);
    hpBar(s[0], s[1], 36 * k, p.hp / 100, p.hp < 35 ? PAL.red : TC.e);
  }
}
/* TAB: istatistik tablosu + en iyi sonuçlar */
function trBoard() {
  const R = S.tr; if (!R) return;
  const D = TR_DRILLS[R.d], st = trStats(R), B = trBest(), w = Math.min(460, W - 40), h = 300, x = W / 2 - w / 2, y = H / 2 - h / 2;
  panel(x, y, w, h, 0.94); ctx.fillStyle = PAL.gold; ctx.fillRect(x, y, w, 2);
  txt('ATIŞ POLİGONU', x + 20, y + 24, 18, PAL.white);
  txt(D.n, x + w - 20, y + 24, 13, PAL.gold, 'right');
  const rows = [['SÜRE', fmtTime2(R.t)], ['ÖLDÜRME', String(R.kills)], ['ATIŞ', String(R.shots)], ['İSABET', String(R.hits)], ['DOĞRULUK', trPct(st.acc)], ['KAFA', trPct(st.hsP)], ['ORT. TEPKİ', st.rx ? st.rx + ' ms' : '—']];
  rows.forEach((r, i) => { const ry = y + 56 + i * 22; txt(r[0], x + 24, ry, 12, PAL.dim); txt(r[1], x + w / 2 - 10, ry, 13, PAL.white, 'right'); });
  txt('EN İYİ', x + w / 2 + 20, y + 56, 12, PAL.gold);
  ['k30', 'rx', 'tk'].forEach((d, i) => { const ry = y + 80 + i * 22; txt(TR_DRILLS[d].n, x + w / 2 + 20, ry, 12, PAL.dim); txt(typeof B[d] === 'number' ? trValTxt(d, B[d]) : '—', x + w - 24, ry, 13, PAL.white, 'right'); });
  txt('Gems yok · sonuçlar bu cihazda saklanır', W / 2, y + h - 18, 11, PAL.dim, 'center', 'normal');
}

/* ---------------- KURULUM ---------------- */
function trInit() {
  $('trX').onclick = () => trMenu(false);
}

Object.assign(EN_EXACT, {
  'ATIŞ POLİGONU': 'SHOOTING RANGE', 'SERBEST ATIŞ': 'FREE FIRE', '30 HEDEF': '30 TARGETS', 'REFLEKS': 'REFLEX', 'TAKİP': 'TRACKING', 'ANTRENMAN': 'DRILLS',
  'Sonsuz hedef · duran ve hareketli · istediğin silahla ısın': 'Endless targets · static and moving · warm up with any weapon',
  '30 hedefi en kısa sürede vur': 'Hit 30 targets as fast as you can',
  '15 hedef rastgele yerde, rastgele anda belirir · tek isabet yeter': '15 targets pop up at random spots and times · one hit is enough',
  '45 sn · hızlı hareket eden hedefler · en çok öldürme': '45 s · fast-moving targets · most kills',
  'SİLAHLAR · bedava, yedek mermi sınırsız': 'WEAPONS · free, unlimited reserve ammo', 'SONUÇ': 'RESULT', 'YENİ REKOR!': 'NEW RECORD!', 'Rekor yok · sonsuz': 'No record · endless',
  'VURULAN': 'HIT', 'İSABET': 'HITS', 'DOĞRULUK': 'ACCURACY', 'TEPKİ': 'REACTION', 'ORT. TEPKİ': 'AVG REACTION', 'ATIŞ': 'SHOTS', 'HEDEF': 'TARGETS', 'ÖLDÜRME': 'KILLS',
  'EN İYİ': 'BEST', 'BAŞLA!': 'GO!', 'KAÇIRDIN': 'MISSED', 'POLİGON': 'RANGE', 'Gems yok · sonuçlar bu cihazda saklanır': 'No gems · results are saved on this device',
  'ATIŞ POLİGONU · hedeflere ateş et, antrenman': 'SHOOTING RANGE · shoot targets, practice drills',
  'ATIŞ POLİGONU · bedava silahlar, sınırsız mermi, hedefler · SERBEST ATIŞ, 30 HEDEF, REFLEKS, TAKİP · en iyi sonuçların kaydedilir · gems yok': 'SHOOTING RANGE · free weapons, unlimited ammo, targets · FREE FIRE, 30 TARGETS, REFLEX, TRACKING · your best results are saved · no gems',
  'TELSİZ YOK — TAKIM YOK': 'NO RADIO — NO TEAMS', 'MAĞAZA / POLİGON MENÜSÜ': 'SHOP / RANGE MENU', '[POLİGON] silah · antrenman': '[RANGE] weapons · drills'
});
Object.assign(EN_FRAG, {
  'EN İYİ: ': 'BEST: ', ' · kapat · menü açıkken oyun durur': ' · close · the game pauses while the menu is open', '] POLİGON MENÜSÜ · silah · antrenman': '] RANGE MENU · weapons · drills',
  'Rekor için en az ': 'For a record hit at least ', ' hedef vurmalısın': ' targets', ' · ATIŞ POLİGONU · yeteneklerini denemek için ajanını seç': ' · SHOOTING RANGE · pick an agent to practice its abilities',
  'POLİGON / ✕': 'RANGE / ✕'
});
EN_RULES.push([/^HEDEF (\d+)$/, 'TARGET $1']); // ' ÖLDÜRME' parçası 08l'de
