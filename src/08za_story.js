/* =====================================================================
   08za · İSTASYONA GİRİŞ EKRANI + GİZEMLİ KAPI / GÖREV ARAYÜZÜ (mantık 03p, çizim 07w)
   · stGate: TEK OYUNCULU'ya basınca istasyon hemen açılmaz — #stIn: uzayda istasyona yaklaşma, kenetlenme, hava kilidi kapıları
     kapanıp açılır; o sırada oda arkada kurulur (ilk giriş ~3.4 sn, sonrakiler ~2.2 sn). Klasik lobi ekranında (oda kapalı) yok.
   · stHud: karanlık odada sinema bandı + alt yazı · #stAsk görevi kabul et / geri dön · #stNote not okuma · gvTopBar görev paneli,
     yön oku, alt yazı · #gvOv görev sonu. Kol: bu pencereler PAD_OV'da.
   ===================================================================== */
const STG = { on: false, t0: 0, dur: 0, raf: 0, n: 0, fr: 0, st: null, tip: '' };
const STG_STEP = [['İstasyona yaklaşılıyor', 'Approaching the station'], ['Kenetleniyor', 'Docking'], ['Hava kilidi basınçlanıyor', 'Pressurising the airlock'], ['Kapılar açılıyor', 'Opening the doors']];
const STG_TIP = [['Kuralları duvardaki ekrandan ayarlar, oyunu oradan başlatırsın.', 'Set the rules at the wall screen and start the game there.'], ['Kuzeydeki kapı yaşam kanadına çıkar: kafeterya, yatakhane, spor salonu.', 'The north door leads to the living quarters: cafeteria, dormitory, gym.'], ['Arcade makinelerinde dört küçük oyun var. Rekorun saklanır.', 'The arcade machines have four small games. Your best score is kept.'], ['Koridorun sonundaki kapı planlarda yok.', 'The door at the end of the corridor is not on the plans.'], ['Kahve içersen bir süre daha hızlı yürürsün.', 'Drink a coffee and you walk faster for a while.']];
function stGate() {
  if (STG.on) return; if (!rmCan() || endHas(1) && !HM_OFF) { uiShow('scr-sp'); return; } // hikâye 1 bitti: evde başlanır (03pb)
  const e = $('stIn'); STG.on = true; STG.t0 = performance.now(); STG.dur = STG.n++ ? 2200 : 3400; STG.fr = 0; STG.ent = 0; STG.st = STG.st || Array.from({ length: 170 }, (_, i) => [_rnd(i * 3.3) * 2 - 1, _rnd(i * 7.1 + 2) * 2 - 1, _rnd(i * 5.3 + 4)]);
  STG.tip = stL(STG_TIP[(STG.n - 1) % STG_TIP.length]); $('stInT').textContent = L2('NOVA İSTASYONU', 'NOVA STATION'); $('stInTip').textContent = STG.tip; e.classList.remove('hidden', 'out'); UI.stOpen = 'in'; stSnd('dock'); stGateFrame();
}
/* dt: geçen süre oranı k 0 → 1; 0.62'de kapılar kapalı, 0.74'ten sonra açılır */
function stGateFrame() {
  if (!STG.on) return; const k = clamp((performance.now() - STG.t0) / STG.dur, 0, 1), cv = $('stInC'), w = cv.width = innerWidth, h = cv.height = innerHeight, c = cv.getContext('2d'), m = Math.min(w, h);
  if (k > 0.1 && !STG.ent) { STG.ent = 1; uiShow('scr-sp'); } // oda perdenin arkasında kurulur
  const cl = easeIO(clamp((k - 0.5) / 0.12, 0, 1)), op = easeIO(clamp((k - 0.78) / 0.22, 0, 1));
  c.clearRect(0, 0, w, h);
  if (op <= 0) {
    const g = c.createRadialGradient(w * 0.5, h * 0.42, 0, w * 0.5, h * 0.42, Math.max(w, h) * 0.75); g.addColorStop(0, '#13233d'); g.addColorStop(0.5, '#080f1d'); g.addColorStop(1, '#03060c'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (const s of STG.st) { const z = ((s[2] - k * 0.55) % 1 + 1) % 1, q = 0.16 / (0.1 + z), x = w / 2 + s[0] * w * 0.5 * q, y = h * 0.42 + s[1] * h * 0.5 * q, r = Math.min(2.4, 0.5 + q * 0.5); c.fillStyle = 'rgba(210,228,255,' + (0.25 + 0.7 * (1 - z)).toFixed(2) + ')'; c.fillRect(x, y, r, r); }
    { const r = w * 0.8, y = h * 1.02 + r * 0.72, p = c.createRadialGradient(w * 0.42, y - r * 0.9, r * 0.1, w * 0.5, y, r); p.addColorStop(0, '#4d93c2'); p.addColorStop(0.55, '#1c4a75'); p.addColorStop(1, '#081a2e'); const at = c.createRadialGradient(w * 0.5, y, r * 0.985, w * 0.5, y, r * 1.07); at.addColorStop(0, 'rgba(110,190,255,0.75)'); at.addColorStop(0.3, 'rgba(74,166,255,0.28)'); at.addColorStop(1, 'rgba(74,166,255,0)'); c.fillStyle = at; c.beginPath(); c.arc(w * 0.5, y, r * 1.07, 0, TAU); c.fill(); c.fillStyle = p; c.beginPath(); c.arc(w * 0.5, y, r, 0, TAU); c.fill(); }
    stGateShip(c, w / 2, h * 0.42, m * (0.16 + 0.62 * Math.pow(k / 0.62, 2.4)), k);
  }
  // hava kilidi kapıları
  const half = w / 2 * (op > 0 ? 1 - op : cl);
  if (half > 0.5) for (const s of [-1, 1]) {
    const x0 = s < 0 ? half - w / 2 : w - half, g = c.createLinearGradient(x0, 0, x0 + w / 2, 0); g.addColorStop(0, s < 0 ? '#c9d4dc' : '#f4f7f9'); g.addColorStop(1, s < 0 ? '#f4f7f9' : '#c9d4dc'); c.fillStyle = g; c.fillRect(x0, 0, w / 2, h);
    c.fillStyle = '#7fd2c3'; c.fillRect(x0, h * 0.5 - h * 0.05, w / 2, h * 0.07); c.fillStyle = '#5db1e2'; c.fillRect(x0, h * 0.5 + h * 0.03, w / 2, h * 0.014); const ed = s < 0 ? x0 + w / 2 : x0; c.fillStyle = '#24313d'; c.fillRect(ed - (s < 0 ? 7 : 0), 0, 7, h); for (let i = 0; i < 12; i++) { c.fillStyle = i & 1 ? '#24313d' : '#e7a92c'; c.fillRect(ed - (s < 0 ? 22 : -8), i * h / 12, 14, h / 12); }
    c.strokeStyle = 'rgba(60,84,104,0.4)'; c.lineWidth = 2; for (const a of [0.2, 0.8]) c.strokeRect(x0 + w * 0.06, h * a - h * 0.13, w * 0.36, h * 0.26); c.fillStyle = '#10202e'; c.beginPath(); c.arc(x0 + w / 4, h * 0.5, m * 0.07, 0, TAU); c.fill(); c.strokeStyle = '#8fa2b1'; c.lineWidth = 6; c.stroke();
  }
  const i = k < 0.36 ? 0 : k < 0.6 ? 1 : k < 0.78 ? 2 : 3; if (i !== STG.i) { STG.i = i; $('stInS').textContent = stL(STG_STEP[i]) + '…'; if (i === 2) stSnd('slam', 0.6); if (i === 3) rmSnd('door'); } $('stInB').style.width = Math.round(Math.min(1, k / 0.8) * 100) + '%'; $('stInX').style.opacity = String(1 - op); $('stInX').classList.toggle('lt', cl > 0.6);
  if (k >= 1 && ++STG.fr > 2) { STG.on = false; STG.i = -1; $('stIn').classList.add('hidden'); if (UI.stOpen === 'in') UI.stOpen = ''; return; }
  requestAnimationFrame(stGateFrame);
}
/* istasyonun silueti: halka, gövde, güneş panelleri, ışıklı pencereler, kapsül */
function stGateShip(c, x, y, s, k) {
  c.save(); c.translate(x, y); c.rotate(-0.1 + k * 0.07); const R = (a, b, d, e, f) => { c.fillStyle = f; c.fillRect(a * s, b * s, d * s, e * s); };
  for (const q of [-1, 1]) { R(q > 0 ? 0.34 : -1.0, -0.015, 0.66, 0.03, '#59636f'); for (let i = 0; i < 3; i++) { const a = q * (0.5 + i * 0.2); R(a - 0.085, -0.3, 0.17, 0.6, '#16305c'); c.strokeStyle = 'rgba(140,180,230,0.5)'; c.lineWidth = Math.max(0.5, s * 0.004); for (let j = 0; j < 5; j++) c.strokeRect((a - 0.085) * s, (-0.3 + j * 0.12) * s, 0.17 * s, 0.12 * s); } }
  c.strokeStyle = '#8e9aa6'; c.lineWidth = s * 0.06; c.beginPath(); c.ellipse(0, 0, s * 0.42, s * 0.15, 0, 0, TAU); c.stroke(); c.strokeStyle = 'rgba(30,227,207,0.8)'; c.lineWidth = s * 0.01; c.beginPath(); c.ellipse(0, 0, s * 0.42, s * 0.15, 0, 0, TAU); c.stroke();
  const g = c.createLinearGradient(-0.2 * s, 0, 0.2 * s, 0); g.addColorStop(0, '#6f7c89'); g.addColorStop(0.4, '#eef2f5'); g.addColorStop(1, '#586472'); c.fillStyle = g; c.beginPath(); c.moveTo(-0.16 * s, -0.3 * s); c.lineTo(0.16 * s, -0.3 * s); c.lineTo(0.2 * s, -0.2 * s); c.lineTo(0.2 * s, 0.24 * s); c.lineTo(0.12 * s, 0.34 * s); c.lineTo(-0.12 * s, 0.34 * s); c.lineTo(-0.2 * s, 0.24 * s); c.lineTo(-0.2 * s, -0.2 * s); c.fill(); R(-0.2, -0.13, 0.4, 0.03, '#46b8a6');
  for (let r = 0; r < 4; r++) for (let i = 0; i < 7; i++) if (_rnd(r * 9 + i * 3.7) > 0.3) R(-0.165 + i * 0.05, -0.07 + r * 0.075, 0.028, 0.03, r === 3 && i > 3 ? '#ff5560' : '#ffe2a3');
  R(-0.008, -0.5, 0.016, 0.2, '#8e9aa6'); c.fillStyle = Math.sin(performance.now() / 160) > 0 ? '#ff4655' : '#5b1a22'; c.beginPath(); c.arc(0, -0.51 * s, s * 0.016, 0, TAU); c.fill(); R(-0.07, 0.34, 0.14, 0.05, '#e7a92c'); c.restore();
}

/* ---------- karanlık oda: pencereler ---------- */
function stAskUi(on) {
  const e = $('stAsk'); if (!e) return; if (!on) { if (UI.stOpen === 'ask') UI.stOpen = ''; if (!e.classList.contains('hidden')) { e.classList.add('hidden'); if (RM.on && rmWalk() && !IS_TOUCH && !padOn()) lockPointer(true); } return; }
  const R = gvRec(); $('stYes').textContent = L2('GÖREVİ KABUL ET', 'ACCEPT THE MISSION'); $('stNo').textContent = L2('GERİ DÖN', 'GO BACK'); $('stAskT').textContent = L2('GÖREVİ KABUL EDİYOR MUSUN?', 'DO YOU ACCEPT THE MISSION?'); const n = RM.sp ? 1 : NET.lobby ? NET.lobby.players.length : 1; $('stAskD').textContent = (n > 1 ? L2('NOVA-0 · kopya makinesini yok edin. Odadaki {0} kişi birlikte gider.', 'NOVA-0 · destroy the copy machine. All {0} of you go together.', [n]) : L2('NOVA-0 · kopya makinesini yok et. Tek başına, karanlıkta.', 'NOVA-0 · destroy the copy machine. Alone, in the dark.')) + (R.n ? ' ' + L2('En iyi süren: {0}', 'Your best time: {0}', [fmtTime(R.b)]) : ''); UI.stOpen = 'ask'; unlockPointer(); e.classList.remove('hidden'); if (!IS_TOUCH) setTimeout(() => $('stYes').focus({ preventScroll: true }), 30);
}
function stNoteUi(i) {
  const e = $('stNote'); if (!e) return; if (i === null) { if (UI.stOpen === 'note') UI.stOpen = ''; if (!e.classList.contains('hidden')) { e.classList.add('hidden'); if (RM.on && rmWalk() && !IS_TOUCH && !padOn()) lockPointer(true); } return; }
  const n = (stQuiet() ? ST_NOTES2 : ST_NOTES)[i]; $('stNoteT').textContent = stL(n[0]); $('stNoteB').textContent = stL(n[1]); UI.stOpen = 'note'; unlockPointer(); e.classList.remove('hidden'); AU.play('rustle'); if (!IS_TOUCH) setTimeout(() => $('stNoteX').focus({ preventScroll: true }), 30);
}
function stOvEsc() { if (UI.stOpen === 'dw') { sdAnswer(false); return; } if (UI.stOpen === 'qa') { qArcAnswer(false); return; } if (UI.stOpen === 'note') stNoteUi(null); else if (UI.stOpen === 'ask') stAnswer(false); }
/* alt yazı: konuşan + yazı makinesi; y: panelin alt kenarı */
function subDraw(cx, y, mw, top) {
  const c = SUB.cur; if (!c) return; const z = IS_TOUCH ? 15 : 18; ctx.font = 'normal ' + z + 'px ' + FONT; const L = wrapText(c.s, mw - 36), n = SUB.t * SUB_CPS, lh = z * 1.36, h = L.length * lh + 34, y0 = top ? y : y - h; let w = 0; for (const s of L) w = Math.max(w, ctx.measureText(s).width); w = Math.max(w + 40, 180);
  ctx.globalAlpha = Math.min(1, SUB.t * 5); panel(cx - w / 2, y0, w, h, 0.82); ctx.fillStyle = '#a08cff'; ctx.fillRect(cx - w / 2, y0, 3, h); ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.font = 'bold 12px ' + FONT; ctx.fillStyle = '#b9aaff'; ctx.fillText(c.sp, cx - w / 2 + 18, y0 + 15);
  ctx.font = 'normal ' + z + 'px ' + FONT; ctx.fillStyle = '#f1f4f8'; let k = 0; for (let i = 0; i < L.length; i++) { const s = L[i].slice(0, Math.max(0, Math.ceil(n - k))); k += L[i].length + 1; if (s) ctx.fillText(s, cx - w / 2 + 18, y0 + 28 + lh * (i + 0.45)); } ctx.globalAlpha = 1;
}
/* karanlık odanın arayüzü: true = odanın olağan paneli çizilmez */
function stHud(dt) {
  stScene(ST.on && ST.ph !== 'ask'); if (ST.ex && ST.ex.n) txt('× ' + ST.ex.n, W / 2, H * 0.6, 28, PAL.gold, 'center');
  if (!ST.on && !stDark()) { if (ST.run >= 0) txt(Math.round(ST.runD) + ' m', W / 2, H * 0.62, 26, PAL.teal, 'center'); if (ST.bag.n > 1) txt('× ' + ST.bag.n, W / 2, H * 0.6, 26, PAL.gold, 'center'); return false; }
  const bh = ST.on ? Math.round(H * 0.085 * Math.min(1, ST.ph === 'in' ? ST.t / 1.2 : 1)) : 0; if (bh) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, bh); ctx.fillRect(0, H - bh, W, bh); }
  subDraw(W / 2, H - bh - (IS_TOUCH ? 14 : 26), Math.min(W - 40, 720)); drawCenterMsgs(dt);
  if (ST.ph === 'say' && SUB.cur) { const s = padOn() ? '✕ ' + L2('devam', 'next') + ' · ○ ' + L2('atla', 'skip') : IS_TOUCH ? L2('Dokun: devam · Basılı tut: atla', 'Tap: next · Hold: skip') : L2('BOŞLUK: devam · ESC: atla', 'SPACE: next · ESC: skip'); ctx.font = 'normal 12px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(200,210,222,0.6)'; ctx.fillText(s, W / 2, H - bh / 2); }
  if (ST.ph === 'ask' && !RM.sp && NET.mode !== 'host') { txt(stL(ST_WAIT), W / 2, H * 0.5, 18, PAL.gold, 'center'); ctx.font = 'normal 12px ' + FONT; ctx.fillStyle = 'rgba(200,210,222,0.7)'; ctx.fillText(padOn() ? '○ ' + L2('çık', 'leave') : IS_TOUCH ? L2('Basılı tut: çık', 'Hold: leave') : L2('ESC: çık', 'ESC: leave'), W / 2, H * 0.5 + 24); }
  if (ST.ph === 'tp') { const k = clamp((ST.t - 1.1) / 1.4, 0, 1); ctx.fillStyle = 'rgba(214,204,255,' + (k * k).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); }
  const u = rmNear(); RM.near = u; if (u) { const s = kbHintFix('[F] ' + tl(u.n)); ctx.font = 'bold 15px ' + FONT; const q = ctx.measureText(s).width + 34, y = H * 0.68; panel(W / 2 - q / 2, y, q, 34, 0.86); txt('[F] ' + tl(u.n), W / 2, y + 17, 15, PAL.white, 'center'); }
  return true;
}

/* ---------- görev paneli ---------- */
function gvTopBar(me) {
  const V = S.gv; stScene(V.s2 ? dwScene() : V.sk ? qScene() : V.st === 5 && !V.end); if (!V.P) return; if (V.s2) { dwTopBar(me); return; } if (V.sk) { qTopBar(me); return; } const fp = V.gf && V.st === 0 && V.q ? V.q.fp : 0, o = V.gf ? fp ? GF_PART[fp] : GF_OBJ[V.st] : GV_OBJ[V.st], ww = IS_TOUCH ? Math.min(380, W - 420) : 440, w = Math.max(320, ww), x = W / 2 - w / 2, y = IS_TOUCH ? tT(46) : 10, col = V.st === 3 || V.st === 4 ? PAL.red : V.st >= 5 ? '#a08cff' : PAL.gold, n3 = V.st === (V.gf ? 0 : 1) && !fp; if (V.st === 4 && V.boss && V.boss.st !== 'in') { const bh = bsBar(x, y, w); UIS.topR = x + w; UIS.topB = y + bh + 6; gvOver(me, x, y, w, bh, PAL.red); return; }
  ctx.font = 'normal 14px ' + FONT; const key = tl(ctlKey('use', 'KULLAN')), L = wrapText(stL(o[1], key), w - 28), h = 56 + L.length * 18;
  panel(x, y, w, h, 0.9); ctx.fillStyle = col; ctx.fillRect(x, y, w, 3); ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.font = 'bold 11px ' + FONT; ctx.fillStyle = col; ctx.fillText((V.gf ? L2('BÜYÜK FİNAL', 'GRAND FINALE') : L2('GÖREV', 'MISSION')) + ' · NOVA-0', x + 14, y + 16);
  ctx.textAlign = 'right'; ctx.fillStyle = PAL.dim; ctx.fillText((me ? me.name + ' #' + (V.pn[me.id] || 1) : '') + '  ·  ' + fmtTime(V.t), x + w - 14, y + 16);
  ctx.textAlign = 'left'; ctx.font = 'bold 18px ' + FONT; ctx.fillStyle = PAL.white; ctx.fillText(stL(o[0]) + (n3 ? '  ' + V.got.reduce((a, b) => a + b, 0) + ' / 3' : ''), x + 14, y + 35);
  if (V.st === 3) { ctx.textAlign = 'right'; ctx.font = 'bold 24px ' + FONT; ctx.fillStyle = V.tm < 10 && Math.sin(S.time * 12) > 0 ? PAL.white : PAL.red; ctx.fillText(fmtTime(V.tm), x + w - 14, y + 37); }
  ctx.font = 'normal 14px ' + FONT; ctx.textAlign = 'left'; ctx.fillStyle = '#d5dbe2'; L.forEach((s, i) => ctx.fillText(s, x + 14, y + 55 + i * 18)); UIS.topR = x + w; UIS.topB = y + h + 6;
  const hp = gvMyHold(); if (hp > 0) { const bw = 240, f = hp, bx = W / 2 - bw / 2, by = H * 0.6; panel(bx - 8, by - 24, bw + 16, 42, 0.82); ctx.textAlign = 'center'; ctx.font = 'bold 13px ' + FONT; ctx.fillStyle = PAL.white; ctx.fillText(V.gf ? endPrompt((gvMarkAt(me, 1.4) || [0, 0])[1]) : stL([['ÇALIŞTIRILIYOR', 'STARTING'], ['ÇEKİRDEK ALINIYOR', 'TAKING THE CORE'], ['PATLAYICI KURULUYOR', 'SETTING THE CHARGE']][V.st]), W / 2, by - 11); ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fillRect(bx, by, bw, 9); ctx.fillStyle = col; ctx.fillRect(bx, by, bw * f, 9); }
  gvOver(me, x, y, w, h, col);
}
/* yön oku, alt yazı, bitiş parlaması */
function gvOver(me, x, y, w, h, col) {
  const V = S.gv; if (V.gf) { qScreenFx(); qOver(me); if (V.st === 0 && V.q && V.q.fp > 1) { const w2 = Math.min(w, 420), x2 = W / 2 - w2 / 2; if (V.q.fp === 2 && V.q.ml) { panel(x2, y + h + 6, w2, 32, 0.85); qMelHud(x2 + 12, y + h + 14, w2 - 24); } else if (V.q.fp === 3 && (V.q.lf || (V.q.mt || []).length)) { panel(x2, y + h + 6, w2, 32, 0.85); qDomeBars(x2 + 12, y + h + 14, w2 - 24); } } } if (!V.end && me && me.alive && (V.st !== 5 || V.s2)) gvArrow(me, gvMark(), col); enPrompts(me);
  subDraw(W / 2, IS_TOUCH ? y + h + 8 : H - 128, Math.min(IS_TOUCH ? W - 440 : W - 560, 640), IS_TOUCH);
  if (V.end) { const k = clamp((performance.now() - V.fin) / 900, 0, 1); ctx.fillStyle = 'rgba(225,218,255,' + k.toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); }
}
function gvArrow(me, m, col) {
  if (!m) return; const d = dist(me.x, me.y, m.x, m.y), q = worldToScreen(m.x, m.max ? 290 : 90, m.y), s = Math.round(d / 40) + ' m';
  if (q && q[0] > 60 && q[0] < W - 60 && q[1] > 60 && q[1] < H - 60) { ctx.save(); ctx.translate(q[0], q[1] - 18); ctx.rotate(Math.PI / 4); ctx.fillStyle = col; ctx.fillRect(-6, -6, 12, 12); ctx.restore(); ctx.font = 'bold 12px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = PAL.white; ctx.fillText(s, q[0], q[1] - 36); return; }
  const a = angDiff(LOOK.yaw, Math.atan2(m.y - me.y, m.x - me.x)); if (m.max && Math.abs(a) < 0.7) return; const k = a > 0 ? 1 : -1, x = W / 2 + k * Math.min(W * 0.3, 260), y = H * 0.5; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x + k * 18, y); ctx.lineTo(x - k * 6, y - 14); ctx.lineTo(x - k * 6, y + 14); ctx.closePath(); ctx.fill(); ctx.font = 'bold 12px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y + 28);
}
/* hikâyenin sonu: sonuç paneli (sinematiğin 3. sahnesinin üstünde, 08zb) */
function gvEndUi(r) {
  UI.gvOpen = true; unlockPointer(); const d = r.n - 1, rk = d === 0 ? L2('ORİJİNAL', 'ORIGINAL') : d <= 3 ? L2('SAĞLAM KOPYA', 'SOLID COPY') : L2('YIPRANMIŞ KOPYA', 'WORN-OUT COPY'), mp = NET.mode !== 'off', cl = NET.mode === 'client';
  $('gvT').textContent = r.e > 2 ? stL(ENDS[r.e].n) : r.s2 ? L2('HİKÂYE 2 TAMAMLANDI', 'STORY 2 COMPLETE') : L2('HİKÂYE 1 TAMAMLANDI', 'STORY 1 COMPLETE'); $('gvS').textContent = r.e > 2 ? stL(ENDS[r.e].d) : r.s2 ? L2('Son düdük çaldı. Sayaç durdu, maç bitti ve kimse yalnız kalmadı.', 'The last whistle has blown. The clock stopped, the match is over and nobody was left alone.') : L2('Cerrah yenildi, NOVA istasyonu kapandı, herkes Dünya’ya, evine döndü.', 'The Surgeon is defeated, NOVA station is closed, and everyone is back home on Earth.');
  const row = (a, b) => '<div><span>' + esc(a) + '</span><b>' + esc(b) + '</b></div>'; $('gvR').innerHTML = row(L2('SÜRE', 'TIME'), fmtTime(r.s) + (r.nb ? ' ★' : '')) + row(L2('EN İYİ SÜRE', 'BEST TIME'), fmtTime(r.b)) + (r.who && r.who.length ? row(L2('EKİP', 'TEAM'), r.who.map(q => q.name).concat(FN.nm).join(', ')) : '') + (r.sk ? (r.sk === 4 ? row(L2('VURULAN METEOR', 'METEORS SHOT DOWN'), String(r.k)) : '') + row(r.sk === 3 ? L2('YAKALANMA', 'TIMES CAUGHT') : L2('BAŞTAN DENEME', 'RETRIES'), String(d)) : r.s2 ? row(L2('BAŞTAN BAŞLAYAN RAUNT', 'ROUNDS RESTARTED'), String(d)) : row(L2('UYANAN KOPYAN', 'COPIES OF YOU USED'), String(r.n)) + row(L2('İNDİRİLEN KOPYA', 'COPIES TAKEN DOWN'), String(r.k)) + row(L2('NOTUN', 'YOUR GRADE'), rk)) + (r.nt ? '<p>' + esc(tl('YENİ UNVAN AÇILDI: ') + tl(PKIND.t.M[ENDS[r.e].t].n)) + '</p>' : '') + endNote(r) + (r.e === 1 && !dwFound() ? '<p class="gvh">' + esc(stL(DW_HINT)) + '</p>' : '');
  $('gvBack').textContent = mp ? L2('ODAYA DÖN', 'BACK TO THE ROOM') : hmBackT(); $('gvAgain').textContent = L2('TEKRAR OYNA', 'PLAY AGAIN'); $('gvAgain').classList.toggle('hidden', cl); $('gvOv').classList.remove('hidden'); AU.play('win');
}
/* sonuç panelinde: kaç son bulundu, ne açıldı (03s) */
function endNote(r) { if (r.spec || r.e === 6) return ''; const q = r.q === undefined ? endCount() : r.q; return '<p><b>' + esc(L2('SONLAR: {0} / 5', 'ENDINGS: {0} / 5', [q])) + '</b>' + (q >= 5 && (r.q0 | 0) < 5 && r.fr ? '<br>' + esc(L2('BÜYÜK FİNAL AÇILDI! Ana menüde SONLAR bölümünden başlat.', 'GRAND FINALE UNLOCKED! Start it from ENDINGS in the main menu.')) : r.fr && q === 1 ? '<br>' + esc(L2('Ana menüde SONLAR bölümü açıldı.', 'The ENDINGS section is now open in the main menu.')) : '') + '</p>' + (r.e === 2 && r.fr ? '<p><b>⚽ ' + esc(tl('YENİ HARİTA AÇILDI: STADYUM')) + '</b></p>' : ''); } // STADYUM (01h)
function gvClose(go) {
  if (go === 'st' && FN.r && FN.r.e === 6 && !FN.r.epd) { FN.r.epd = 1; const r = FN.r; epStart(() => { FN.r = r; gvClose('st'); }); return; } // BÜYÜK FİNAL bitti: 10 yıl sonra (08ze)
  const s2 = FN.r ? FN.r.sk || (FN.r.gf ? 2 : FN.r.s2 ? 1 : 0) : 0; gvOvHide(); fnStop();
  if (NET.mode !== 'off' && NET.lobby && go) { uiShow('scr-lobby'); uiRenderLobby(); if (go === 'again' && NET.mode === 'host') gvStart(s2); return; } // oda açık: herkes aynı odada
  if (NET.mode !== 'off') netShutdown(); uiShow('scr-menu'); if (go === 'st') stGate(); else if (go === 'again') gvStart(s2);
}
function gvOvHide() { UI.gvOpen = false; $('gvOv').classList.add('hidden'); }
function stInit() {
  $('stYes').onclick = () => UI.stOpen === 'dw' ? sdAnswer(true) : UI.stOpen === 'qa' ? qArcAnswer(true) : stAnswer(true); $('stNo').onclick = () => UI.stOpen === 'dw' ? sdAnswer(false) : UI.stOpen === 'qa' ? qArcAnswer(false) : stAnswer(false); $('stNoteX').onclick = () => stNoteUi(null); $('stNote').addEventListener('pointerdown', e => { if (e.target === $('stNote')) stNoteUi(null); });
  $('gvBack').onclick = () => gvClose('st'); $('gvAgain').onclick = () => gvClose('again'); $('gvMenu').onclick = () => gvClose(''); $('fnSkip').onclick = () => fnSkip();
  try { PAD_OV.splice(PAD_OV.indexOf('settings'), 0, 'stAsk', 'stNote', 'gvOv'); PAD_FIRST.stAsk = ['#stYes']; PAD_FIRST.stNote = ['#stNoteX']; PAD_FIRST.gvOv = ['#gvBack']; PAD_NEW.stAsk = PAD_NEW.stNote = PAD_NEW.gvOv = 1; } catch (e) { } // kol (08f)
}
Object.assign(EN_EXACT, {
  'GÖREV': 'MISSION', 'Son Kopya': 'The Last Copy', 'Gizemli kapının ardındaki görevi bitir': 'Finish the mission behind the mysterious door', 'YAŞAM KANADI': 'LIVING QUARTERS', 'ANA SALON': 'MAIN HALL', 'KAFETERYA': 'CAFETERIA', 'YATAKHANE': 'DORMITORY', 'SPOR SALONU': 'GYM', 'GİZEMLİ KAPI': 'MYSTERIOUS DOOR',
  'KAHVE AL': 'GET COFFEE', 'OTOMAT': 'VENDING MACHINE', 'DUYURU PANOSU': 'NOTICE BOARD', 'UZAN': 'LIE DOWN', 'KALK': 'GET UP', 'DUR': 'STOP', 'GÜNLÜK': 'DIARY', 'KUM TORBASI': 'PUNCHING BAG', 'KOŞU BANDI': 'TREADMILL', 'DOLAP NOTU': 'LOCKER NOTE', 'KONUŞ': 'TALK', 'KAYDI DİNLE': 'PLAY THE RECORDING', 'BENCH PRESS': 'BENCH PRESS', 'HALTER': 'DUMBBELLS', 'BARFİKS': 'PULL-UPS', 'ŞINAV': 'PUSH-UPS', 'TEKRAR YAP': 'DO A REP', 'Bırakmak için yürü': 'Walk away to stop', 'ISINDIN!': 'WARMED UP!', 'GÜÇLENİYORSUN!': 'GETTING STRONGER!', 'DURDURULAMAZSIN!': 'UNSTOPPABLE!', 'ATLA': 'SKIP', 'Cerrah': 'The Surgeon', 'İstasyon sessiz. Herkes Dünya’ya döndü': 'The station is silent. Everyone went back to Earth', 'GÜNÜN MENÜSÜ': "TODAY'S MENU", 'Uzay çorbası': 'Space soup', 'Yıldız makarna': 'Star pasta', 'Ay keki': 'Moon cake', 'Kahve (sınırsız)': 'Coffee (unlimited)',
  'HİKÂYE 1: SON KOPYA': 'STORY 1: THE LAST COPY', 'HİKÂYE 2: SON DÜDÜK': 'STORY 2: THE LAST WHISTLE', 'HİKÂYE 1: SON KOPYA · birlikte görev': 'STORY 1: THE LAST COPY · co-op mission', 'HİKÂYE 2: SON DÜDÜK · birlikte görev': 'STORY 2: THE LAST WHISTLE · co-op mission', 'HİKÂYE 1: SON KOPYA · görev': 'STORY 1: THE LAST COPY · mission', 'HİKÂYE 2: SON DÜDÜK · görev': 'STORY 2: THE LAST WHISTLE · mission',
  [GV_SUB.gv]: 'STORY 1: THE LAST COPY · NOVA-0 station: generator, three cores, the escape and the Surgeon · everyone in the room is on one team, the fallen wake up as a new copy', [GV_SUB.gv2]: 'STORY 2: THE LAST WHISTLE · the dark stairs, FLOOR ZERO and the Referee · everyone in the room is on one team',
  'GÖREVE BAŞLA': 'START THE MISSION', 'KARANLIK MERDİVENDEN İN': 'GO DOWN THE DARK STAIRS', 'Sessiz': 'Silent One', 'Son Düdük': 'The Last Whistle', 'Yüzlerce kapıdan yalnızca biri aşağı iner: onu bul ve son düdüğü çal': 'Only one door in hundreds leads down: find it and blow the last whistle',
  'GÖREVİ KABUL ET': 'ACCEPT THE MISSION', 'GERİ DÖN': 'GO BACK', 'KAPAT': 'CLOSE'
});
Object.assign(EN_FRAG, { 'Mod: HİKÂYE 1: SON KOPYA': 'Mode: STORY 1: THE LAST COPY', 'Mod: HİKÂYE 2: SON DÜDÜK': 'Mode: STORY 2: THE LAST WHISTLE' });
try { _EN_RE = null; _EN_CACHE.clear(); } catch (e) { }
