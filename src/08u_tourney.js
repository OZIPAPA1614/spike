/* =====================================================================
   08u · TURNUVA ARAYÜZÜ (mantık 03n)
   · LOBİ: #lbTn seçimi (moda bağlı satırlar gizlenir, oyuncu listesi katılımcı listesi olur, TURNUVAYI BAŞLAT).
   · AĞAÇ EKRANI #scr-tn: turlar sütun sütun, skor / KURA / HÜKMEN, sıradaki maç + geri sayım, lobi sohbeti (aynı kutu taşınır);
     host: ŞİMDİ BAŞLAT, TURNUVAYI BİTİR (iki basış), bitince LOBİYE DÖN. uiRenderLobby her yayında tnLobbyUi'yi çağırır.
   · MAÇTA: üst çubuğun altında "YARI FİNAL · Ali – Veli" etiketi; maç bitince maç sonu ekranı yerine kazanan bandı (tnOverUi).
   ===================================================================== */
const TNU = { sig: '', qT: -1e9, msg: null };
const TN_NAMES = { 14: "1'E 1 · 4 katılımcı", 18: "1'E 1 · 8 katılımcı", 24: "2'YE 2 · 4 takım" };

/* ---------- LOBİ ---------- */
function tnLobbyCfg(L, host) {
  const K = TN_KINDS[L.cfg.tn], sel = $('lbTn'); if (!sel) return;
  sel.value = tnKind(L.cfg.tn); sel.disabled = !host;
  $('scr-lobby').classList.toggle('lbtn', !!K);
  $('lbSize').parentNode.style.display = K || L.cfg.mode === 'w2' ? 'none' : '';
  $('btnLobbyStart').textContent = K ? 'TURNUVAYI BAŞLAT' : 'MAÇI BAŞLAT';
  const nt = $('lbTnNote'); nt.classList.toggle('hidden', !K);
  if (!K) return;
  const n = L.players.filter(p => !p.bot).length, cap = K.n * K.ts;
  nt.textContent = 'Tek eleme · maçlar sırayla oynanır, sırası olmayanlar izler · ilk 2 raunt (finalde 3) kazanan · boş yerleri botlar doldurur' + (K.ts === 2 ? ' · aynı takımdaki oyuncular eş olur' : '') + (n > cap ? ' · ilk ' + cap + ' oyuncu oynar, diğerleri izler' : '');
  $('lbCfgText').textContent = 'TURNUVA: ' + TN_NAMES[L.cfg.tn] + ' · Harita: ' + mapLabel(L.cfg.map === MAP_VOTE ? -1 : L.cfg.map) + ' · Zorluk: ' + L.cfg.diff;
  if (K.ts === 1) $('lbFF').parentNode.style.display = 'none';
}
/* uiRenderLobby sonunda: turnuva sürüyorsa ağaç ekranı, bittiyse lobi */
function tnLobbyUi() {
  if (G.running) return;
  const t = tnCur();
  if (t) {
    if (UI.screen === 'scr-lobby') { uiShow('scr-tn'); TNU.sig = ''; TNU.qT = -1e9; $('tnChat').appendChild($('lbChat')); }
    if (UI.screen === 'scr-tn') tnRender();
    tnReward();
  } else if (UI.screen === 'scr-tn') uiShow('scr-lobby');
  if (!t && $('lbChat').parentNode === $('tnChat')) $('lbPub').parentNode.insertBefore($('lbChat'), $('lbPub'));
}

/* ---------- AĞAÇ ---------- */
function tnSide(t, m, k) {
  const e = m[k], o = k === 'a' ? 0 : 1, mine = e >= 0 && e === tnMine(t), gone = e >= 0 && !tnBots(t.T[e]) && !t.T[e].p.some(h => !h.b && NET.lobby.players.some(p => p.id === h.id));
  const sc = m.s ? String(m.s[o]) : m.w >= 0 && m.w === e ? '✓' : '';
  return '<div class="tns' + (m.w >= 0 ? (m.w === e ? ' w' : ' l') : '') + (mine ? ' me' : '') + '"><span data-noi18n>' + (e >= 0 ? esc(tnName(t, e)) : '—') + '</span>' +
    (e >= 0 && tnBots(t.T[e]) ? '<i>BOT</i>' : gone ? '<i>AYRILDI</i>' : '') + '<b>' + sc + '</b></div>';
}
function tnRender() {
  const t = tnCur(); if (!t) return;
  const host = NET.mode === 'host', R = Math.log2(t.n), done = t.ph === 'done';
  let h = '', f = 0;
  for (let r = 0, c = t.n / 2; r < R; r++, c /= 2) {
    h += '<div class="tnc"><h4>' + tnStage(t, r) + '</h4><div class="tncb">';
    for (let i = 0; i < c; i++, f++) {
      const m = t.B[f], on = f === t.cur && !done;
      h += '<div class="tnm' + (on ? ' on' : '') + '" data-i="' + f + '">' + tnSide(t, m, 'a') + tnSide(t, m, 'b') + (m.how ? '<em>' + (m.how === 'kr' ? 'KURA' : 'HÜKMEN') + '</em>' : on ? '<em class="go">SIRADAKİ</em>' : '') + '</div>';
    }
    h += '</div></div>';
  }
  h += '<div class="tnc ch"><h4>ŞAMPİYON</h4><div class="tncb"><div class="tnch' + (t.ch >= 0 ? ' on' : '') + '"><span>🏆</span><b data-noi18n>' + (t.ch >= 0 ? esc(tnName(t, t.ch)) : '?') + '</b></div></div></div>';
  const tree = $('tnTree'); if (TNU.sig !== h) { TNU.sig = h; tree.innerHTML = h; tree.className = 'tntree n' + t.n; }
  $('tnSub').textContent = (TN_NAMES[t.k] || '') + ' · tek eleme';
  $('tnGo').classList.toggle('hidden', !host); $('tnEnd').classList.toggle('hidden', !host || done); $('tnLeave').classList.toggle('hidden', host);
  const gt = done ? 'LOBİYE DÖN' : 'ŞİMDİ BAŞLAT'; if ($('tnGo').textContent !== gt) $('tnGo').textContent = gt;
  tnCount();
}
/* alt satır: sıradaki maç, geri sayım, benim durumum (0,25 sn'de bir) */
function tnCount() {
  const t = tnCur(), box = $('tnNext'); if (!t || !box) return;
  const L = NET.lobby, me = tnMine(t), m = t.B[t.cur];
  let a = '', b = '', n = '';
  if (t.ph === 'done') {
    a = '<b class="chp">🏆 <span data-noi18n>' + esc(tnName(t, t.ch)) + '</span> <span>ŞAMPİYON</span></b>';
    b = me >= 0 && me === t.ch ? (t.hn >= 2 ? 'Tebrikler! Şampiyon unvanı ve kartı PROFİL ekranında' : 'Tebrikler! Unvan ve kart için en az 2 oyuncu gerekir') : NET.mode === 'host' ? 'LOBİYE DÖN ile yeni bir maç ya da turnuva başlatabilirsin' : 'Host lobiye dönünce yeni maç ya da turnuva başlayabilir';
  } else if (m) {
    const left = NET.mode === 'host' ? (t.at - Date.now()) / 1000 : (t.left || 0) - (performance.now() - (L._at || performance.now())) / 1000;
    n = String(Math.max(0, Math.ceil(left)));
    a = '<span>' + tnStage(t, m.r) + '</span> · <b data-noi18n>' + esc(tnName(t, m.a)) + ' – ' + esc(tnName(t, m.b)) + '</b>';
    const out = me >= 0 && t.B.some(q => q.w >= 0 && q.w !== me && (q.a === me || q.b === me));
    b = me < 0 ? 'İzleyicisin: maçları izlersin' : m.a === me || m.b === me ? 'SIRA SENDE — hazır ol!' : out ? 'Elendin — kalan maçları izleyebilirsin' : 'Sıradaki maçı izleyeceksin';
  }
  const h = '<div class="tnl"><div>' + a + '</div><small' + (m && (m.a === me || m.b === me) && me >= 0 ? ' class="my"' : '') + '>' + b + '</small></div>' + (n ? '<div class="tnt" data-noi18n>' + n + '</div>' : '');
  if (box._h !== h) { box._h = h; box.innerHTML = h; }
  const armed = performance.now() - TNU.qT < 4000, et = armed ? 'EMİN MİSİN? BİTİR' : 'TURNUVAYI BİTİR'; if ($('tnEnd').textContent !== et) $('tnEnd').textContent = et;
}
function tnUiInit() {
  $('tnGo').onclick = () => { const t = tnCur(); if (NET.mode !== 'host' || !t) return; if (t.ph === 'done') tnStop(); else tnPlay(); };
  $('tnEnd').onclick = () => { if (performance.now() - TNU.qT < 4000) { TNU.qT = -1e9; tnStop(); } else { TNU.qT = performance.now(); tnCount(); } };
  setInterval(() => { if (UI.screen === 'scr-tn') tnCount(); }, 250);
}

/* ---------- MAÇTA ---------- */
function tnTopTag(cx, y) {
  const i = S.cfg.tni; if (!i) return;
  const s = '🏆 ' + tl(i[0]) + ' · ' + String(i[1]).slice(0, 22) + ' – ' + String(i[2]).slice(0, 22);
  ctx.font = 'bold 11px ' + FONT; const w = ctx.measureText(s).width + 18;
  panel(cx - w / 2, y, w, 17, 0.9); ctx.fillStyle = PAL.gold; ctx.fillRect(cx - w / 2, y + 16, w, 1);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = PAL.gold; ctx.fillText(s, cx, y + 9);
}
/* uiGameTick: turnuva maçı bitti — maç sonu ekranı (taş / XP) yok, kazanan bandı; host ~4,5 sn sonra herkesi ağaca döndürür */
function tnOverUi() {
  closeBuy(); if (UI.pauseOpen) togglePause(false, true);
  const i = S.cfg.tni || ['', '', ''], w = i[S.matchWinner === 1 ? 2 : 1], me = S.pmap[G.myId], fin = S.cfg.tw === 3;
  showMsg(String(w), fin ? 'TURNUVA ŞAMPİYONU!' : 'TUR ATLADI', PAL.gold, TN_END + 1);
  AU.play(!me || me.team === S.matchWinner ? 'win' : 'lose');
}

Object.assign(EN_EXACT, {
  'TURNUVA': 'TOURNAMENT', 'TURNUVAYI BAŞLAT': 'START TOURNAMENT', 'TURNUVAYI BİTİR': 'END TOURNAMENT', 'EMİN MİSİN? BİTİR': 'SURE? END IT', 'ŞİMDİ BAŞLAT': 'START NOW',
  'KAPALI · normal maç': 'OFF · normal match', "1'E 1 · 4 katılımcı, tek eleme": '1V1 · 4 entrants, single elimination', "1'E 1 · 8 katılımcı, tek eleme": '1V1 · 8 entrants, single elimination', "2'YE 2 · 4 takım, tek eleme": '2V2 · 4 teams, single elimination',
  "1'E 1 · 4 katılımcı · tek eleme": '1V1 · 4 entrants · single elimination', "1'E 1 · 8 katılımcı · tek eleme": '1V1 · 8 entrants · single elimination', "2'YE 2 · 4 takım · tek eleme": '2V2 · 4 teams · single elimination',
  'FİNAL': 'FINAL', 'YARI FİNAL': 'SEMI-FINAL', 'ÇEYREK FİNAL': 'QUARTER-FINAL', 'ŞAMPİYON': 'CHAMPION', 'KURA': 'DRAW', 'HÜKMEN': 'WALKOVER', 'SIRADAKİ': 'NEXT', 'AYRILDI': 'LEFT',
  'KATILIMCILAR · EŞLEŞMELER KURAYLA': 'ENTRANTS · PAIRINGS BY DRAW',
  'Tebrikler! Şampiyon unvanı ve kartı PROFİL ekranında': 'Congratulations! The champion title and card are in PROFILE', 'Tebrikler! Unvan ve kart için en az 2 oyuncu gerekir': 'Congratulations! The title and card need at least 2 players',
  'LOBİYE DÖN ile yeni bir maç ya da turnuva başlatabilirsin': 'Use BACK TO LOBBY to start a new match or tournament', 'Host lobiye dönünce yeni maç ya da turnuva başlayabilir': 'A new match or tournament can start once the host returns to the lobby',
  'İzleyicisin: maçları izlersin': 'You are a spectator: you watch the matches', 'SIRA SENDE — hazır ol!': 'YOU ARE UP — get ready!', 'Elendin — kalan maçları izleyebilirsin': 'You are out — you can watch the remaining matches', 'Sıradaki maçı izleyeceksin': 'You will watch the next match',
  'TURNUVA ŞAMPİYONU!': 'TOURNAMENT CHAMPION!', 'TUR ATLADI': 'ADVANCES',
  'Turnuva Şampiyonu': 'Tournament Champion', 'Şampiyon': 'Champion', 'Bir turnuva kazan (en az 2 oyuncuyla)': 'Win a tournament (with at least 2 players)'
});
Object.assign(EN_FRAG, {
  'Tek eleme · maçlar sırayla oynanır, sırası olmayanlar izler · ilk 2 raunt (finalde 3) kazanan · boş yerleri botlar doldurur': 'Single elimination · matches are played one after another while the others watch · first to 2 rounds (3 in the final) · bots fill empty places',
  ' · aynı takımdaki oyuncular eş olur': ' · players on the same team become partners', ' oyuncu oynar, diğerleri izler': ' players play, the rest watch', ' · ilk ': ' · the first ',
  'TURNUVA: ': 'TOURNAMENT: ', "1'E 1 · 4 katılımcı": '1V1 · 4 entrants', "1'E 1 · 8 katılımcı": '1V1 · 8 entrants', "2'YE 2 · 4 takım": '2V2 · 4 teams', ' RAUNDU KAZANDI': ' WINS THE ROUND'
});
try { _EN_RE = null; _EN_CACHE.clear(); } catch (e) { }
