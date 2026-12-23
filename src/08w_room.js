/* =====================================================================
   08w · 3B LOBİ ODASI (arayüz, girdi): mantık 03o, çizim 07s, arcade 08x.
   · uiShow('scr-sp' | 'scr-lobby') → rmScreen odaya ışınlar: ekran (body.rmwalk) gizlenir, odada yürünür. Kurallar ekranı terminalden
     ([KULLAN]), ESC ile, dokunmatikte / kolda düğmeyle açılır (RM.panel); ODADA DOLAŞ / ESC / ○ kapatır. UI.screen hep aynı kalır.
   · #rmTouch telefon katmanı (joystick + bakış + düğmeler) · #rmChat yazı kutusu · #rmLoad siyah YÜKLENİYOR ekranı.
   · Ayarlar → GÖRÜNTÜ → 3B LOBİ ODASI (spk_room, varsayılan açık); kapalıysa ya da WebGL yoksa eski lobi ekranı.
   ===================================================================== */
const RMI = { ptr: {}, jx: 0, jy: 0, pjx: 0, pjy: 0, chat: false, drag: false };
try { RM.en = localStorage.getItem('spk_room') !== '0'; } catch (e) { }
RM.lastS = {};

/* ---------- giriş / çıkış ---------- */
function rmBody() {
  const w = rmWalk() && !ARC.on, b = document.body.classList; b.toggle('room', RM.on); b.toggle('rmwalk', RM.on && !RM.panel); b.toggle('rmplay', w); b.toggle('rmsolo', RM.on && RM.sp); if (!w) { KP.big = false; KP.v = null; b.remove('kpbig'); } // rmwalk: lobi ekranı gizli · rmplay: yürüme girdisi açık
  if ($('rmTouch')) $('rmTouch').classList.toggle('hidden', !(w && IS_TOUCH)); if (!w) rmTouchReset();
}
/* uiShow'dan: odaya gir / çık */
function rmScreen(id) {
  const room = id === 'scr-lobby' || id === 'scr-sp';
  if (room && rmCan()) { if (RM.on && RM.scr !== id) rmExit(); if (!RM.on) rmEnter(id); else if (rmPh() !== 'idle') RM.panel = false; }
  else if (RM.on && !(id === 'scr-select' || id === 'scr-tn' || id === 'scr-net')) rmExit();
  if (RM.on) { if (ARC.on && id !== RM.scr) arcClose(); if (!room && !G.running) unlockPointer(); rmBody(); } // ajan seçimi / turnuva / ağ ekranı odanın üstünde açılır: yürürken alınan fare kilidi bırakılır, imleç görünür
}
function rmEnter(id) {
  Object.assign(RM, { on: true, sp: id === 'scr-sp', scr: id, panel: false, me: null, P: {}, seq: { ph: 'idle', t0: performance.now() }, go: null, pend: null, skip: false, door: 0, best: RM.bestK === (NET.code || '') && id !== 'scr-sp' ? RM.best : {}, bestK: id === 'scr-sp' ? '-' : NET.code || '', sent: '', lastS: {}, full: 0, arc: -1, n: [0, 0], bots: null });
  KP.pg.clear(); KP.big = false; KP.box = null; hmReset(); stReset(); if (RM.sp) rmMkBots(); LOOK.yaw = hmStart() ? 1.25 : -Math.PI / 2; LOOK.pitch = 0; G.freeMouse = false; UIS.msgs.length = 0; UIS.banner = null;
  RM.bT = 0; RMV.bSig = ''; rmSyncRoster(); mlSpawn(); rmBody(); rmBtns(); AU.resume(); rmSnd('tp'); RMV.tp = performance.now();
}
function rmExit() { dynWorld(false); telCam(false); mlClose();
  if (ARC.on) arcClose(); if (RMI.chat) rmChat(false); if (TWM.on) twmOut(true); if (TWD.c) twCarOut(true); if (!G.running) unlockPointer(); stReset(); stScene(false);
  RM.on = false; RM.go = null; RM.pend = null; RM.me = null; RM.P = {}; RM.seq = { ph: 'idle', t0: 0 }; RM.panel = false; rmBody(); rmBtns(); rmHum(); if (UI.screen !== 'game') rmLoad(false); // maça geçerken perdeyi rmLaunched kaldırır
  if ($('spRounds').onchange) $('spRounds').onchange(); // başlat düğmesinin eski yazısı
}
/* kurallar ekranı */
function rmPanel(on) {
  if (on && HM.fly) { hmSkip(); return; } if (!RM.on || (on && stBusy()) || RM.panel === !!on || (on && rmPh() !== 'idle' && !(rmPh() === 'board' && rmHostSide()))) return;
  RM.panel = !!on; if (on) { RM.seen = 1; if (RMI.chat) rmChat(false); unlockPointer(); for (const k in KEYS) KEYS[k] = false; } rmBody(); rmBtns();
  if (!on && !IS_TOUCH && !padOn()) lockPointer(true); AU.play('click');
  const s = $(RM.scr); if (on && s) s.scrollTop = 0;
}
/* kurallar ekranındaki düğmeler: ODADA DOLAŞ, KALKIŞI İPTAL ET */
function rmBtns() {
  for (const id of ['lbRoom', 'spRoom']) $(id).classList.toggle('hidden', !RM.on);
  if (!RM.on) return; const t = rmBusy() ? 'KALKIŞI İPTAL ET' : hmOnEarth() && rmHostSide() ? 'İSTASYONA IŞINLAN' : 'OYUNU BAŞLAT'; $('btnSpGo').textContent = t; if (rmBusy() || !(NET.lobby && NET.lobby.cfg.tn)) $('btnLobbyStart').textContent = t;
}
/* başlat düğmeleri: true = odada işlendi (kalkış sürüyorsa iptal) */
function rmStartBtn() { if (ST.mgo) return true; if (!rmBusy()) return false; rmCancel(); return true; }

/* ---------- evre değişti (her cihazda) ---------- */
function rmOnPhase(ph) {
  if (ph === 'load') rmLoad(true); if (!RM.on) return;
  if (ph !== 'idle') { telCam(false); mlClose(); } if (ph !== 'idle' && ARC.on) arcClose(); if (ph !== 'idle' && RMI.chat) rmChat(false);
  hmPhase(ph); if (ph === 'board') { RM.panel = false; rmSnd('alarm'); if (TK.s && TK.s !== 'wait') tkUiClose(); }
  else if (ph === 'close') {
    const me = RM.me; if (me && !rmInCaps(me.x, me.y)) { const L = rmRoster(), s = rmSpot(Math.max(0, L.findIndex(q => q.id === G.myId)), true); me.x = s[0]; me.y = s[1]; LOOK.yaw = 0; rmSnd('tp'); } // dışarıda kalan ışınlanır
    for (const id in RM.P) { const p = RM.P[id]; if (p.rb && !rmInCaps(p.x, p.y)) { const s = rmSpot(+id.slice(2) + 1, true); p.x = s[0]; p.y = s[1]; } }
    rmSnd('door');
  } else if (ph === 'drift') { rmSnd('launch'); padRumble(0.9, 0.7, 900); }
  else if (ph === 'idle') { RM.n = [0, 0]; rmLoad(false); if (UI.screen === 'scr-select') uiShow(RM.scr); }
  rmBtns(); rmBody();
}
/* ajan seçimi bitti (host: rmGate, istemci: 'q' s: 1): seçim ekranı kapanır, sürüklenme görünür */
function rmSelDone() { NET.sel = null; if (RM.on && UI.screen === 'scr-select') uiShow(RM.scr); }

/* ---------- YÜKLENİYOR ekranı ---------- */
function rmLoad(on, text) {
  const e = $('rmLoad'); clearTimeout(RMI.ldT); if (!e) return;
  if (on) { const c = RM.pend && RM.pend.cfg || NET.lobby && NET.lobby.cfg; e.classList.remove('hidden', 'out'); $('rmLoadM').textContent = text ? text : c && c.map >= 0 && MAPS[c.map] && c.mode !== 'pk' ? MAPS[c.map].name : ''; RMI.ldT = setTimeout(() => rmLoad(false), 20000); }
  else if (!e.classList.contains('hidden')) { e.classList.add('out'); RMI.ldT = setTimeout(() => e.classList.add('hidden'), 450); }
}
/* uiStartGame: harita yüklendi, sinematik başladı — ilk kareler çizilince perde kalkar */
function rmLaunched() { if (!$('rmLoad').classList.contains('hidden')) { let n = 3; const f = () => (n-- > 0 ? requestAnimationFrame(f) : rmLoad(false)); f(); clearTimeout(RMI.ldT); RMI.ldT = setTimeout(() => rmLoad(false), 1500); } }

/* ---------- girdi ---------- */
function rmOv() { return GYU.on || IN.el || UI.fmOpen || UI.stOpen || UI.sfOpen || UI.tkOpen || UI.setOpen || UI.frOpen || RMI.chat || !$('frPop').classList.contains('hidden'); }
function rmInput() {
  if (!rmWalk() || ARC.on || rmOv() || HM.fly) return { f: 0, r: 0, walk: false }; let f = 0, r = 0;
  if (kbHeld('fwd') || kbArrow('ArrowUp')) f += 1; if (kbHeld('back') || kbArrow('ArrowDown')) f -= 1; if (kbHeld('right') || kbArrow('ArrowRight')) r += 1; if (kbHeld('left') || kbArrow('ArrowLeft')) r -= 1;
  return { f: f - RMI.jy - RMI.pjy, r: r + RMI.jx + RMI.pjx, walk: kbHeld('walk') };
}
function rmLook(dx, dy, k) { k = k * SETTINGS.sens; LOOK.yaw += dx * k; LOOK.pitch = clamp(LOOK.pitch - dy * k, -1.2, 1.2); }
function rmUseKey() {
  if (HM.fly) { hmSkip(); return; } if (!rmWalk() || rmOv() || ARC.on || stNext()) return; const u = rmNear(); if (!u) return;
  if (u.k === 'term') rmPanel(true); else if (u.k === 'arc') arcOpen(u.i);
  else if (u.k === 'pl') { const L = rmRoster().find(q => q.id === u.id); if (L) { unlockPointer(); sfOpen({ id: L.id, uid: L.uid || '', name: L.name }); } }
  else stUse(u);
}
function rmCam() { RM.cam = 1 - RM.cam; showMsg(null, RM.cam ? 'KAMERA: ARKADAN' : 'KAMERA: BİRİNCİ ŞAHIS', PAL.teal); }
function rmSkip() { if (RM.sp && rmPh() === 'drift' && RM.pend) { RM.skip = true; return true; } return false; }
function rmKey(e) { // onKeyDown: maç yokken, oda açıkken
  if (ARC.on) { arcKey(e); return; }
  if (UI.stOpen) { if (e.code === 'Escape') stOvEsc(); return; }
  if (ST.on) { const a = kbAct(e); if (a || /^(Space|Tab|Enter|Escape|Arrow)/.test(e.code)) e.preventDefault(); if (e.repeat) return; if (e.code === 'Escape') stSkip(); else if (e.code === 'Space' || e.code === 'Enter' || kbIs(e, 'use') || kbIs(e, 'jump')) stNext(); return; }
  if (e.code === 'Escape' && KP.big) { kpClose(); return; }
  if (e.code === 'Escape') { if (RM.panel) { if (performance.now() - (RMI.unT || 0) > 300) rmPanel(false); } else if (rmWalk()) rmPanel(true); return; }
  if (!rmWalk() || rmOv()) return; const act = kbAct(e);
  if (act || ['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault(); if (e.repeat) return; if (act === 'board' && KP.big) { kpClose(); KEYS[e.code] = false; return; }
  const m = /^Digit([1-6])$/.exec(e.code); if (m) { rmEmote(+m[1] - 1); return; }
  if (kbIs(e, 'chat')) { KEYS[e.code] = false; rmChat(true); return; }
  if (!isLocked() && !G.freeMouse && kbLocks(e)) lockPointer(true);
  if (kbIs(e, 'use')) rmUseKey(); else if (kbIs(e, 'jump')) { if (!rmSkip()) rmJump(); } else if (kbIs(e, 'cam')) rmCam(); else if (kbIs(e, 'ping')) rmPing(); else if (act === 'mute') AU.setEnabled(!AU.enabled);
}
/* oyun kolu: sol çubuk yürü · sağ çubuk bak · ✕ zıpla · ↓ kullan · △ kamera · □ emote · OPTIONS kurallar · arcade: ✕ ateş / tekrar, ○ kapat */
function rmPad(dt) {
  if (!PAD.on) { RMI.pjx = RMI.pjy = 0; return; }
  if (ARC.on) { RMI.pjx = RMI.pjy = 0; if (padDn(1) || padDn(9)) arcClose(); else if (padDn(0)) ARC.press = true; return; }
  const dz = PAD.cfg.dz; let k = padDzK(PAD.lx, PAD.ly, dz); RMI.pjx = PAD.lx * k; RMI.pjy = PAD.ly * k;
  k = padDzK(PAD.rx, PAD.ry, dz); if (KP.v) { if (padDn(0)) nvClick(); if (padDn(1) && KP.big) { kpClose(); return; } if (padDn(1) || padDn(2)) { navOff(); LF.sel = null; } if (k > 0) kpPan(-PAD.rx * k * 700 * dt, -PAD.ry * k * 700 * dt); if (PAD.cur[5] || PAD.cur[7]) kpZoom(1 + 1.8 * dt, W / 2, H / 2); if (PAD.cur[4] || PAD.cur[6]) kpZoom(1 / (1 + 1.8 * dt), W / 2, H / 2); return; } if (k > 0) { const m = Math.min(1, Math.hypot(PAD.rx, PAD.ry) * k), c = Math.pow(m, 0.8), sp = PAD.cfg.sens; LOOK.yaw += PAD.rx * k * c * 3.4 * sp * dt; LOOK.pitch = clamp(LOOK.pitch + (PAD.cfg.inv ? 1 : -1) * PAD.ry * k * c * 2.3 * sp * dt, -1.2, 1.2); }
  if (ST.on) { if (padDn(0) || padDn(13)) stNext(); else if (padDn(1)) stSkip(); return; }
  if (TEL.cam) { if (padDn(0) || padDn(7)) TEL.shot = 1; if (padDn(3)) telFlip(); if (padDn(1) || padDn(12)) telCamOff(); return; } if (padDn(12) && telCan()) { mlOpen(); return; } // telefon (08zn)
  if (padDn(0)) { if (!rmSkip()) rmJump(); } if (padDn(13)) rmUseKey(); if (padDn(3)) rmCam(); if (padDn(11)) rmPing(); if (padDn(7)) rmThrow(); if (padDn(2)) { RM.emo = (RM.emo + 1) % EMOTES.length; rmEmote(RM.emo); } if (padDn(9)) rmPanel(true);
}
/* fare (glcv mousedown / document mousemove / mouseup) */
function rmMouseDown(e) { AU.resume(); if (!rmWalk() || IS_TOUCH || rmOv()) return; if (TEL.cam) { if (!isLocked()) { RMI.drag = true; lockPointer(true); } else if (e.button === 0) TEL.shot = 1; else telFlip(); return; } if (isLocked() && KP.v && !KP.big && !ST.on) { if (e.button === 0) lfClick(); else if (e.button === 2) { navOff(); LF.sel = null; } return; } if (!isLocked() && !ST.on) { const k = hudScale(), x = e.clientX / k, y = e.clientY / k, b = KP.box; if (KP.big) { if (!kpTap(x, y)) { RMI.drag = true; RMI.dn = [x, y]; } return; } if (b && x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h) { kpOpen(); return; } } if (ST.on && isLocked()) stNext(); RMI.drag = true; if (!isLocked()) lockPointer(true); else if (e.button === 0) rmThrow(); }
function rmMouseMove(e) { if (!rmWalk() || IS_TOUCH || ARC.on || rmOv()) return; if (KP.v && (isLocked() || RMI.drag)) { const k = hudScale(), q = RMI.drag ? 1 : -1; kpPan(q * (e.movementX || 0) / k, q * (e.movementY || 0) / k); return; } if (isLocked() || RMI.drag) rmLook(clamp(e.movementX || 0, -260, 260), clamp(e.movementY || 0, -260, 260), 0.0022); }
/* fare kilidi beklenmedik açıldı (ESC): kurallar ekranı */
function rmUnlocked() { if (MLU.on || KP.big || !G._want || G._ownUn && performance.now() - G._ownUn < 2500 || !(G._lkT > G._lockReqT)) return; /* son istekten sonra kilit hiç alınmadıysa (tarayıcı reddetti / hemen bıraktı) oyuncu ESC'ye basmamıştır: kamera, oda paneli açılmaz */ G._want = false; /* kilidi biz açtıysak (G._want) sayılmaz: yavaş cihazda olay geç ve birkaç kez gelir */ if (TEL.cam) { if (!G._noPauseOnUnlock) telCamOff(); return; } if (ST.on && rmWalk() && !rmOv() && !G._noPauseOnUnlock) { stSkip(); return; } if (rmWalk() && !ARC.on && !rmOv() && !G._noPauseOnUnlock && rmPh() === 'idle') { RMI.unT = performance.now(); rmPanel(true); } }
/* yazılı sohbet kutusu (çok oyunculu) */
function rmChat(on) {
  if (on && (RM.sp || !RM.on)) return; RMI.chat = !!on; const b = $('rmChat'), i = $('rmChatIn'); b.classList.toggle('hidden', !on);
  if (on) { for (const k in KEYS) KEYS[k] = false; unlockPointer(); i.value = ''; setTimeout(() => i.focus(), 0); } else { i.blur(); if (rmWalk() && !IS_TOUCH && !padOn()) lockPointer(true); }
}
function rmTouchReset() { RMI.jx = RMI.jy = 0; for (const k in RMI.ptr) { const P = RMI.ptr[k]; if (P.el) P.el.classList.remove('on'); if (P.act === 'mic') VC.keyUp(); delete RMI.ptr[k]; } const j = $('rmJoy'); if (j) { j.classList.remove('act'); j.style.left = j.style.top = ''; $('rmKnob').style.transform = ''; } }
function rmTouchInit() {
  const L = $('rmTouch'), joy = $('rmJoy'), kn = $('rmKnob');
  const act = { tel: () => { if (telCan()) mlOpen(); }, ping: rmPing, tas: rmThrow, use: rmUseKey, jump: () => { if (!stNext() && !rmSkip()) rmJump(); }, rules: () => { if (!stSkip()) rmPanel(true); }, cam: rmCam, chat: () => rmChat(true), emote: () => { RM.emo = (RM.emo + 1) % EMOTES.length; rmEmote(RM.emo); }, mic: () => VC.keyDown() };
  L.addEventListener('pointerdown', e => {
    e.preventDefault(); AU.resume(); const el = e.target.closest('[data-rm]'), P = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY };
    if (ST.on) { P.role = 'look'; P.hold = setTimeout(() => { if (RMI.ptr[e.pointerId] === P && ST.on && Math.hypot(P.x - P.sx, P.y - P.sy) < 14) { P.role = 'skip'; stSkip(); } }, 750); RMI.ptr[e.pointerId] = P; return; } // konuşma: dokun = devam, basılı tut = atla
    if (el) { P.role = 'btn'; P.act = el.dataset.rm; P.el = el; el.classList.add('on'); RMI.ptr[e.pointerId] = P; act[P.act](); return; }
    { const b = KP.box, k = hudScale(), x = e.clientX / k, y = e.clientY / k; if (KP.big && !ST.on) { P.role = kpTap(x, y) ? 'map0' : 'map'; P.t0 = performance.now(); RMI.ptr[e.pointerId] = P; try { L.setPointerCapture(e.pointerId); } catch (q) { } return; } if (b && !ST.on && x > b.x - 8 && x < b.x + b.w + 8 && y > b.y - 8 && y < b.y + b.h + 8) { rmTouchReset(); kpOpen(); P.role = 'map0'; RMI.ptr[e.pointerId] = P; return; } } // haritaya dokun: büyüt / kapat
    if (e.clientX < innerWidth * 0.42) { P.role = 'joy'; joy.classList.add('act'); joy.style.left = e.clientX + 'px'; joy.style.top = e.clientY + 'px'; } else P.role = 'look';
    RMI.ptr[e.pointerId] = P; try { L.setPointerCapture(e.pointerId); } catch (x) { }
  }, { passive: false });
  L.addEventListener('pointermove', e => {
    const P = RMI.ptr[e.pointerId]; if (!P) return; e.preventDefault();
    if (P.role === 'joy') { let dx = e.clientX - P.sx, dy = e.clientY - P.sy; const l = Math.hypot(dx, dy); if (l > 50) { dx *= 50 / l; dy *= 50 / l; } RMI.jx = dx / 50; RMI.jy = dy / 50; kn.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; }
    else if (P.role === 'map') { const k = hudScale(), O = Object.values(RMI.ptr).filter(q => q.role === 'map' && q !== P)[0]; if (O) { const d0 = Math.hypot(P.x - O.x, P.y - O.y), d1 = Math.hypot(e.clientX - O.x, e.clientY - O.y); if (d0 > 8 && d1 > 8) kpZoom(d1 / d0, (e.clientX + O.x) / 2 / k, (e.clientY + O.y) / 2 / k); kpPan((e.clientX - P.x) / 2 / k, (e.clientY - P.y) / 2 / k); } else kpPan((e.clientX - P.x) / k, (e.clientY - P.y) / k); }
    else if (P.role === 'look') rmLook(e.clientX - P.x, e.clientY - P.y, 0.0055); P.x = e.clientX; P.y = e.clientY;
  }, { passive: false });
  const up = e => { const P = RMI.ptr[e.pointerId]; if (!P) return; clearTimeout(P.hold); delete RMI.ptr[e.pointerId]; if (P.role === 'look' && ST.on && Math.hypot(P.x - P.sx, P.y - P.sy) < 14) stNext(); if (P.role === 'map' && KP.big && Math.hypot(P.x - P.sx, P.y - P.sy) < 10 && performance.now() - (P.t0 || 0) < 600) { const k = hudScale(); nvTap(P.x / k, P.y / k); } if (P.role === 'joy') { RMI.jx = RMI.jy = 0; joy.classList.remove('act'); joy.style.left = joy.style.top = ''; kn.style.transform = ''; } else if (P.role === 'btn') { P.el.classList.remove('on'); if (P.act === 'mic') VC.keyUp(); } };
  L.addEventListener('pointerup', up); L.addEventListener('pointercancel', up);
}

/* ---------- sesler ---------- */
function rmSnd(k) {
  const c = AU.ctx; if (!c || !AU.enabled) return; const t = c.currentTime + 0.01;
  try {
    const o = AU.out(0.8, 0, 'f');
    if (k === 'tp') { AU.tone(o, t, 0.5, 'sine', 320, 1500, 0.16); AU.tone(o, t + 0.08, 0.5, 'triangle', 640, 2600, 0.07); AU.noise(o, t, 0.45, 'bandpass', 900, 4200, 0.14, 2); }
    else if (k === 'alarm') { for (let i = 0; i < 3; i++) { AU.tone(o, t + i * 0.5, 0.2, 'square', 620, 620, 0.1); AU.tone(o, t + i * 0.5 + 0.22, 0.2, 'square', 470, 470, 0.1); } AU.noise(o, t, 1.1, 'bandpass', 420, 1500, 0.35, 0.8); }
    else if (k === 'door') { AU.noise(o, t, 0.9, 'bandpass', 1500, 380, 0.45, 0.8); AU.tone(o, t + 0.82, 0.25, 'sine', 120, 45, 0.9); AU.noise(o, t + 0.85, 0.7, 'highpass', 2400, 5200, 0.16, 0.6); }
    else if (k === 'launch') { AU.noise(o, t, 3.2, 'lowpass', 240, 60, 1.3, 0.7); AU.tone(o, t, 2.4, 'sine', 70, 30, 0.8, 0.3); AU.noise(o, t + 0.1, 1.2, 'bandpass', 700, 180, 0.4, 0.7); }
  } catch (e) { }
}
/* ---------- kurulum + ayar ---------- */
function rmSetUi() { const b = $('stRoom'); if (b) { b.textContent = RM.en ? 'AÇIK' : 'KAPALI'; b.classList.toggle('off', !RM.en); } }
function rmInit() {
  rmTouchInit(); gyInit(); fmInit(); mlInit(); arcInit(); rmSetUi();
  $('lbRoom').onclick = $('spRoom').onclick = () => rmPanel(false);
  $('lbSet').onclick = () => openSettings();
  $('stRoom').onclick = () => { RM.en = !RM.en; try { localStorage.setItem('spk_room', RM.en ? '1' : '0'); } catch (e) { } rmSetUi(); const s = UI.screen; if (!G.running && (s === 'scr-lobby' || s === 'scr-sp') && rmPh() === 'idle') { if (RM.en) rmScreen(s); else { rmExit(); rmBtns(); $('spRounds').onchange(); if (NET.lobby) uiRenderLobby(); } } };
  const i = $('rmChatIn'); i.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); const v = i.value; rmChat(false); lobbyChatSend(v); } else if (e.key === 'Escape') { e.preventDefault(); rmChat(false); } });
  $('rmChatGo').onclick = () => { const v = i.value; rmChat(false); lobbyChatSend(v); };
  window.addEventListener('mouseup', e => { const k = hudScale(), d = RMI.dn; RMI.dn = null; if (d && KP.big && Math.hypot(e.clientX / k - d[0], e.clientY / k - d[1]) < 6) nvTap(d[0], d[1]); RMI.drag = false; }); window.addEventListener('wheel', e => { if (!RM.on || !KP.v || rmOv()) return; const k = hudScale(); kpZoom(Math.exp(-e.deltaY * 0.0016), isLocked() ? W / 2 : e.clientX / k, isLocked() ? H / 2 : e.clientY / k); }, { passive: true });
  document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement) G._lkT = performance.now(); else if (!G.running && RM.on) rmUnlocked(); }); // G._lkT: kilidin gerçekten alındığı an
}
Object.assign(EN_EXACT, {
  '3B LOBİ ODASI': '3D LOBBY ROOM', 'Lobide uzay istasyonundaki odada dolaşırsın; maç başlayınca kapsülle kalkılır. Kapalıyken eski lobi ekranı gelir (zayıf cihazlar için).': 'In the lobby you walk around a room on a space station, and a capsule takes off when the match starts. When off you get the old lobby screen (for weak devices).',
  '🚶 ODADA DOLAŞ': '🚶 WALK AROUND', 'KALKIŞI İPTAL ET': 'CANCEL LAUNCH', 'OYUNU BAŞLAT': 'START GAME', 'Kapsül kalkıyor — maç birazdan başlayacak': 'The capsule is leaving — the match starts soon',
  'DİĞERLERİ BEKLENİYOR': 'WAITING FOR THE OTHERS', 'KAPSÜLE GİR!': 'GET IN THE CAPSULE!', 'Kapsülde': 'In the capsule', 'kapı kapanıyor:': 'door closes in:', 'KAPI KAPANIYOR': 'THE DOOR IS CLOSING', 'Tutunun, kalkıyoruz': 'Hold on, we are taking off',
  'UZAYDA SÜRÜKLENİYORSUNUZ': 'DRIFTING IN SPACE', '[BOŞLUK] ATLA': '[SPACE] SKIP', 'Atlamak için ZIPLA düğmesine dokun': 'Tap JUMP to skip', 'Savaş alanına yaklaşılıyor…': 'Approaching the battlefield…',
  'TEK OYUNCULU ODA': 'SINGLE PLAYER ROOM', 'Kuralları terminalden ayarla, hazır olunca başlat': 'Set the rules at the terminal and start when ready', 'ODA KODU': 'ROOM CODE', 'ODA KODU:': 'ROOM CODE:', 'Oda admini': 'Room admin', 'oyuncu': 'players', '★ SEN': '★ YOU', '★ ODA ADMİNİ': '★ ROOM ADMIN', 'KAPSÜL': 'CAPSULE',
  '[F] ODA KURALLARI': '[F] ROOM RULES', '[F] ODA KURALLARINI GÖR': '[F] SEE THE ROOM RULES', 'ODA KURALLARI': 'ROOM RULES', 'SOL ÇUBUK': 'LEFT STICK', 'YÜRÜ': 'WALK', 'ZIPLA': 'JUMP', 'KULLAN': 'USE', 'KAMERA': 'CAMERA', 'SOHBET': 'CHAT', 'Bakmak için ekrana tıkla': 'Click the screen to look around', '🎤 KONUŞUYORSUN': '🎤 YOU ARE TALKING',
  'KAMERA: ARKADAN': 'CAMERA: THIRD PERSON', 'KAMERA: BİRİNCİ ŞAHIS': 'CAMERA: FIRST PERSON', 'MOD': 'MODE', 'HARİTA': 'MAP', 'TAKIM BOYUTU': 'TEAM SIZE', 'BOT ZORLUĞU': 'BOT DIFFICULTY', 'BOT DOLDURMA': 'BOT FILL', 'TAKIM ATEŞİ': 'FRIENDLY FIRE', 'RAUNT': 'ROUNDS', '5 PARKUR': '5 COURSES', 'DERECELİ': 'RANKED', 'OYUNCULAR': 'PLAYERS', 'TEK OYUNCULU': 'SINGLE PLAYER',
  'YÜKLENİYOR': 'LOADING', 'KURALLAR': 'RULES', 'KURALLAR VE BAŞLAT': 'RULES & START', 'YILAN': 'SNAKE', 'BLOK KIRICI': 'BRICK BREAKER', 'METEOR': 'METEOR', 'REKORUN': 'YOUR BEST', 'ODA REKORU': 'ROOM BEST', '[KULLAN] OYNA': '[USE] PLAY', 'PUAN': 'SCORE', 'OYUN BİTTİ': 'GAME OVER', 'YENİ REKOR': 'NEW BEST', 'KAZANDIN!': 'YOU WON!', 'KAYBETTİN': 'YOU LOST', 'SEN': 'YOU', 'BOT': 'BOT', 'SEVİYE': 'LEVEL',
  'Yön tuşları · yemi ye, kendine ve duvara çarpma': 'Arrow keys · eat the food, do not hit yourself or the wall', 'Sol / sağ ya da fare / parmak · topu düşürme, blokları kır': 'Left / right or mouse / finger · keep the ball up, break the bricks', 'Yön tuşları ya da fare / parmak · gemi kendi ateş eder, göktaşlarından kaç': 'Arrow keys or mouse / finger · the ship fires by itself, avoid the rocks', 'Yukarı / aşağı ya da fare / parmak · 5 sayıya ulaşan kazanır · odada biri daha açarsa karşılaşırsınız': 'Up / down or mouse / finger · first to 5 wins · if someone else in the room opens it you play each other',
  'Rakibin yeniden başlatmasını bekle': 'Waiting for your opponent to restart', 'Tekrar oynamak için dokun': 'Tap to play again', '✕: tekrar oyna': '✕: play again', 'BOŞLUK: tekrar oyna': 'SPACE: play again', 'PONG: rakibin ': 'PONG: your opponent is ', 'Rakibin ayrıldı — bota karşı devam': 'Your opponent left — continuing against the bot'
});
Object.assign(EN_FRAG, { ' kişi': ' players' });
try { _EN_RE = null; _EN_CACHE.clear(); } catch (e) { }
