/* =====================================================================
   08s · EĞİTİM ARAYÜZÜ (mantık 03m)
        Ana menüde 🎓 EĞİTİM düğmesi; ilk kez giren oyuncuya menüde öneri bandı (#tuBan: BAŞLA / ✕). Oyunda üstte adım paneli
        (n / 9, başlık, kısa açıklama, ilerleme çubuğu, adım noktaları), dünyada parlayan işaret + yön oku + mini harita noktası.
        Duraklatma menüsünde BU ADIMI ATLA. Yeni hesap açılınca kendiliğinden başlar (tuAuto). Bitince önce BÜTÜN TUŞLAR (08z), sonra #tuOv: BOTLARA KARŞI OYNA / ATIŞ POLİGONU / ANA MENÜ.
   ===================================================================== */
function tuStart() {
  AU.init(); AU.resume(); if (NET.mode !== 'off') netShutdown();
  NET.mode = 'off'; G.myId = 'h';
  launchGame([{ id: 'h', name: playerName(), team: 0, agent: 'mist', bot: false, cos: SHOP.cos() }], { mode: 'tu', map: 0, teamSize: 1, fill: false, diff: 'kolay', tod: 1 });
}
function tuMenu() { // ana menü bandı (08_ui uiShow)
  const on = tuSuggest() && $('rjBan').classList.contains('hidden') && !FR.pops.length;
  $('tuBan').classList.toggle('hidden', !on); document.body.classList.toggle('tuon', on);
}
function tuFinish() {
  tuSave('done'); AU.play('win');
  setTimeout(() => { if (!tuOn() || !S.tu.end) return; if (UI.pauseOpen) togglePause(false, true); UI.tuOpen = true; UI.overlay = true; unlockPointer();
    kyOpen(() => { $('tuOv').classList.remove('hidden'); syncCursor(); }); }, 900); // önce BÜTÜN TUŞLAR (08z), DEVAM → sırada ne var
}
function tuClose(go) {
  UI.tuOpen = false; $('tuOv').classList.add('hidden'); UI.overlay = false;
  if (G.running) uiBackToMenu();
  if (go) { $('spMode').value = go; $('spMode').dispatchEvent(new Event('change')); uiShow('scr-sp'); }
}
function tuPauseUi() { const b = $('btnTuSkip'); if (b) b.classList.toggle('hidden', !tuOn() || S.tu.end); }

/* ---------------- HUD ---------------- */
function tuTopBar(me) {
  const U = S.tu, N = TU_STEPS.length, st = TU_STEPS[Math.min(U.i, N - 1)], w = Math.min(470, W - (IS_TOUCH ? 420 : 520)), ww = Math.max(340, w), x = W / 2 - ww / 2, y = IS_TOUCH ? tT(46) : 10;
  ctx.font = 'normal 14px ' + FONT; const tx = U.end ? [L2('İlk maçına hazırsın!', 'You are ready for your first match!')] : wrapText(st.d()[2], ww - 28), h = 58 + tx.length * 18;
  panel(x, y, ww, h, 0.92); ctx.fillStyle = U.ok > 0 || U.end ? PAL.teal : PAL.gold; ctx.fillRect(x, y, ww, 3);
  ctx.font = 'bold 11px ' + FONT; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = PAL.gold; ctx.fillText(L2('EĞİTİM', 'TRAINING') + ' · ' + Math.min(U.i + 1, N) + ' / ' + N, x + 14, y + 16);
  ctx.font = 'bold 18px ' + FONT; ctx.fillStyle = PAL.white; ctx.fillText(U.end ? L2('EĞİTİM TAMAMLANDI', 'TRAINING COMPLETE') : L2(st.n[0], st.n[1]), x + 14, y + 35);
  if (U.ok > 0) { ctx.textAlign = 'right'; ctx.fillStyle = PAL.teal; ctx.fillText(L2('✓ TAMAM', '✓ WELL DONE'), x + ww - 14, y + 35); }
  ctx.font = 'normal 14px ' + FONT; ctx.textAlign = 'left'; ctx.fillStyle = '#d5dbe2'; tx.forEach((t, i) => ctx.fillText(t, x + 14, y + 56 + i * 18));
  for (let i = 0; i < N; i++) circle(x + ww - 14 - (N - 1 - i) * 12, y + 16, 3.5, i < U.i || (i === U.i && U.ok > 0) ? PAL.teal : i === U.i ? PAL.gold : 'rgba(255,255,255,0.22)');
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x, y + h - 5, ww, 5); ctx.fillStyle = U.ok > 0 || U.end ? PAL.teal : PAL.gold; ctx.fillRect(x, y + h - 5, ww * (U.end || U.ok > 0 ? 1 : U.p), 5);
  UIS.topR = x + ww; UIS.topB = y + h + 6;
  tuArrow(me);
}
/* işaret: ekrandaysa uzaklık yazısı, değilse kenarda yön oku */
function tuMark() { const U = S.tu, m = U && !U.end && U.ok <= 0 && U.T.mk; return m || null; }
function tuArrow(me) {
  const m = tuMark(); if (!m || !me) return;
  const d = dist(me.x, me.y, m.x, m.y), q = worldToScreen(m.x, 70, m.y), t = Math.round(d / 40) + ' m';
  if (q && q[0] > 60 && q[0] < W - 60 && q[1] > 60 && q[1] < H - 60) {
    ctx.save(); ctx.translate(q[0], q[1] - 18); ctx.rotate(Math.PI / 4); ctx.fillStyle = PAL.gold; ctx.fillRect(-6, -6, 12, 12); ctx.restore();
    ctx.font = 'bold 12px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = PAL.white; ctx.fillText(t, q[0], q[1] - 36); return;
  }
  const a = angDiff(LOOK.yaw, Math.atan2(m.y - me.y, m.x - me.x)), s = a > 0 ? 1 : -1, x = W / 2 + s * Math.min(W * 0.3, 260), y = H * 0.5;
  ctx.fillStyle = PAL.gold; ctx.beginPath(); ctx.moveTo(x + s * 18, y); ctx.lineTo(x - s * 6, y - 14); ctx.lineTo(x - s * 6, y + 14); ctx.closePath(); ctx.fill();
}
function tuDrawWorld(t) {
  const m = tuMark(); if (!m) return;
  const p = 0.75 + 0.25 * Math.sin(t * 4), g = flGround ? 0 : 0;
  Q('ring', m.x, 2 + g, m.y, t * 0.8, 0, 96, 1, 96, [0.96, 0.77, 0.32, 0.95], { add: true, lit: 0 });
  Q('disc', m.x, 1.5 + g, m.y, 0, 0, 92, 1, 92, [0.96, 0.77, 0.32, 0.16], { add: true, lit: 0 });
  Q('cyl', m.x, 160, m.y, 0, 0, 16, 320, 16, [0.96, 0.77, 0.32, 0.3 * p], { add: true, lit: 0 });
}
function tuDrawMinimap(P) { const m = tuMark(); if (!m) return; const [px, py] = P(m.x, m.y); circle(px, py, 5 + Math.sin(performance.now() / 200), PAL.gold, '#10161d', 1.5); }

/* hesap oluşturup dil seçince kendiliğinden başlar (08y langClose) */
function tuAuto() { if (tuDone() === 'done' || G.running || NET.mode !== 'off') return; tuStart(); }
function tuInit() {
  $('btnTut').onclick = () => tuStart(); $('tuGo').onclick = () => tuStart();
  $('tuNo').onclick = () => { tuSave('skip'); tuMenu(); };
  $('btnTuSkip').onclick = () => { tuSkip(); togglePause(false); };
  $('tuGoSp').onclick = () => tuClose('bomb'); $('tuGoTr').onclick = () => tuClose('tr'); $('tuGoMenu').onclick = () => tuClose('');
  if (UI.screen === 'scr-menu') tuMenu();
}
Object.assign(EN_EXACT, {
  '🎓 EĞİTİM': '🎓 TRAINING', 'EĞİTİM': 'TRAINING', 'İlk kez mi oynuyorsun? 3 dakikalık eğitimle başla.': 'First time here? Start with the 3-minute training.', 'BAŞLA': 'START', 'BU ADIMI ATLA': 'SKIP THIS STEP',
  '🎓 EĞİTİM TAMAMLANDI': '🎓 TRAINING COMPLETE', 'Hareket, ateş, satın alma, yetenek ve bomba: hepsini öğrendin. Sırada ne var?': 'Movement, shooting, buying, abilities and the bomb: you know it all. What next?',
  'BOTLARA KARŞI OYNA': 'PLAY VS BOTS', 'Daha fazlası: AYARLAR → KONTROLLER & KURALLAR': 'More: SETTINGS → CONTROLS & RULES'
});
