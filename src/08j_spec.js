/* =====================================================================
   08j · İZLEYİCİ ARAYÜZÜ (ağ tarafı 06d)
   · KATILMA: ODAYA KATIL ekranında "👁 İZLEYİCİ OLARAK KATIL" (maç sürerken de). Lobide istemci
     İZLEYİCİ OL / OYUNCU OL ile geçer; lobide izleyiciler (n/6) listelenir, host çıkarabilir.
   · MAÇTA: takip kamerası (her iki takımdan herhangi bir oyuncu, onun gözünden, silahı elinde) ya da
     SERBEST KAMERA (uçarak, duvarların içinden geçer). Skor tablosu, öldürme akışı, iki takımı da
     gösteren mini harita, oyuncuların üstünde isim + can. Kendi silah / yetenek göstergesi yok,
     ateş / ping / oy / telsiz yok; yazılı sohbet herkese (👁).
   · TUŞLAR (KB_ACTS, değiştirilebilir): E / tık sonraki · Q / sağ tık önceki · F serbest kamera ·
     serbest kamerada WASD + fare, BOŞLUK yukarı, SHIFT aşağı, C yavaş. Dokunmatik: ◀ ▶ · SERBEST ·
     ▲ ▼ + joystick ve sürükleyerek bakış. Kol: R1 / L1 (R2 / L2) oyuncu · △ serbest kamera ·
     sol çubuk uç · sağ çubuk bakış · ✕ / ○ basılı yukarı / aşağı.
   · Maç sonu: tarafsız sonuç (gems yok), host LOBİYE DÖN deyince lobiye dönülür (06d).
   ===================================================================== */
const SPEC = { free: false, h: 160, deadT: 0, cam: { id: '__fc', fc: true, name: '', team: -1, x: 0, y: 0, jz: 0, ang: 0, pitch: 0, alive: true, crouch: false, st: {}, spd: 0 } };
function specOn() { return RP.on || (NET.mode === 'client' && !!NET.spec) || tnWatch(); } // + maç tekrarı (07r) · + turnuvada sırası olmayan host (03n)
function specInGame() { return specOn() && G.running && !!S && !S.pmap[G.myId]; }
/* çizim / HUD için "bakış takımı": oyuncunun kendi takımı · izleyicide takip edilenin takımı · serbest kamerada 1. takım */
function perspTeam(me, v) { if (me) return me.team; if (dmOn()) return v && !v.fc ? v.team : -1; return v && !v.fc && (v.team === 0 || v.team === 1) ? v.team : 0; } // deathmatch: takip edilen dışında herkes rakip
function specFirst() {
  let best = null;
  for (const p of S.players) if (p.alive && (!best || p.team < best.team)) best = p;
  return best || S.players[0] || null;
}
/* render başına: takip edilen (ölünce kısa süre sonra takımındaki bir sonrakine geçer) ya da serbest kamera */
function specViewer() {
  if (SPEC.free) return SPEC.cam;
  let p = G.spec ? S.pmap[G.spec] : null;
  if (!p) { p = specFirst(); G.spec = p ? p.id : null; }
  return p || SPEC.cam;
}
/* sıradaki / önceki oyuncu (iki takım: önce 1. takım, sonra 2. takım) */
function specList2() {
  const L = []; if (dmOn()) { for (const p of dmRank()) if (p.alive) L.push(p); return L; } // deathmatch: sıralamaya göre
  for (const t of [0, 1]) for (const p of S.players) if (p.team === t && p.alive) L.push(p);
  return L;
}
function specCycle(dir) {
  if (!specInGame() || UI.overlay) return;
  const L = specList2(); if (!L.length) return;
  const was = SPEC.free; SPEC.free = false; SPEC.deadT = 0;
  let i = L.findIndex(p => p.id === G.spec);
  if (was) { // serbest kameradan: kameraya en yakın oyuncu
    let bd = 1e18; L.forEach((p, k) => { const d = dist2(p.x, p.y, SPEC.cam.x, SPEC.cam.y); if (d < bd) { bd = d; i = k; } });
    G.spec = L[i].id;
  } else G.spec = L[((i < 0 ? (dir > 0 ? -1 : 0) : i) + dir + L.length) % L.length].id;
  VM.lastW = null; // silah çekme animasyonu
}
function specFreeToggle() {
  if (!specInGame() || UI.overlay) return;
  if (SPEC.free) { specCycle(1); return; }
  const v = specViewer(), c = SPEC.cam;
  c.x = v.x; c.y = v.y; c.ang = v.ang || 0; c.pitch = clamp(v.pitch || 0, -1.3, 1.3);
  SPEC.h = (v.alive ? eyeOf(v) : 160) + 24;
  LOOK.yaw = c.ang; LOOK.pitch = c.pitch;
  SPEC.free = true; c.jz = SPEC.h - EYE;
  showMsg(null, 'SERBEST KAMERA', PAL.gold);
}
/* her kare: takip edilen öldüyse 1,2 sn sonra sonraki · serbest kamerada uçuş */
function specTick(dt) {
  if (!S) return;
  if (!SPEC.free) {
    const p = G.spec ? S.pmap[G.spec] : null;
    if (p && !p.alive) {
      SPEC.deadT += dt;
      if (SPEC.deadT > 1.2) { let n = null; for (const q of S.players) if (q.alive && (!n || (q.team === p.team) > (n.team === p.team))) n = q; if (n) { G.spec = n.id; SPEC.deadT = 0; VM.lastW = null; } }
    } else SPEC.deadT = 0;
    return;
  }
  const c = SPEC.cam, blocked = UI.overlay || CHAT.open;
  c.ang = LOOK.yaw; c.pitch = LOOK.pitch;
  let f = 0, r = 0, u = 0;
  if (!blocked) {
    if (kbHeld('fwd') || kbArrow('ArrowUp')) f += 1; if (kbHeld('back') || kbArrow('ArrowDown')) f -= 1;
    if (kbHeld('right') || kbArrow('ArrowRight')) r += 1; if (kbHeld('left') || kbArrow('ArrowLeft')) r -= 1;
    f += -TOUCH.jy - PAD.my; r += TOUCH.jx + PAD.mx;
    if (kbHeld('jump') || TOUCH.spUp || PAD.spUp) u += 1;
    if (kbHeld('crouch') || TOUCH.spDn || PAD.spDn) u -= 1;
  }
  const l = Math.hypot(f, r); if (l > 1) { f /= l; r /= l; }
  const sp = (kbHeld('walk') ? 260 : 760) * dt, cp = Math.cos(c.pitch), ca = Math.cos(c.ang), sa = Math.sin(c.ang);
  c.x = clamp(c.x + (ca * cp * f - sa * r) * sp, 0, WW); c.y = clamp(c.y + (sa * cp * f + ca * r) * sp, 0, WH);
  SPEC.h = clamp(SPEC.h + (Math.sin(c.pitch) * f + u) * sp, 12, WALL_H * 4 + 400);
  c.jz = SPEC.h - EYE; c.spd = 0;
}
/* maç başında (uiStartGame) */
function specStart() {
  SPEC.free = false; SPEC.deadT = 0; TOUCH.spUp = TOUCH.spDn = false;
  document.body.classList.toggle('spec', specInGame());
}
/* klavye (08_ui onKeyDown): izleyici eylemleri · sohbet, ESC, duraklat, ses kendi işini yapar */
function specKeyDown(e) {
  if (e.code === 'Escape' || kbIs(e, 'chat') || kbIs(e, 'pause') || kbIs(e, 'mute') || kbIs(e, 'board')) return false;
  const act = kbAct(e) || (kbIs(e, 'spNext') ? 'spNext' : kbIs(e, 'spPrev') ? 'spPrev' : kbIs(e, 'spFree') ? 'spFree' : null);
  if (act || ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  if (!isLocked() && !UI.overlay && !G.freeMouse && !IS_TOUCH && (kbLocks(e) || act)) lockPointer(true); // serbest kamerada fareyle bakış
  if (e.repeat || UI.overlay) return true;
  if (kbIs(e, 'spNext')) specCycle(1);
  else if (kbIs(e, 'spPrev')) specCycle(-1);
  else if (kbIs(e, 'spFree')) specFreeToggle();
  return true;
}
/* oyun kolu (08f padGame): R1 / R2 sonraki, L1 / L2 önceki, △ serbest kamera, ✕ (takipte) sonraki, sol çubuk uç, sağ çubuk bakış, ✕ / ○ basılı yukarı / aşağı */
function padSpec(dt) {
  const dz = PAD.cfg.dz;
  let k = padDzK(PAD.lx, PAD.ly, dz);
  PAD.mx = PAD.lx * k; PAD.my = PAD.ly * k; PAD.fire = PAD.alt = PAD.crouch = PAD.use = false;
  PAD.spUp = SPEC.free && PAD.cur[0]; PAD.spDn = SPEC.free && PAD.cur[1];
  k = padDzK(PAD.rx, PAD.ry, dz);
  if (k > 0) {
    const m = Math.min(1, Math.hypot(PAD.rx, PAD.ry) * k), c = Math.pow(m, 0.8), sp = PAD.cfg.sens;
    LOOK.yaw += PAD.rx * k * c * 3.4 * sp * dt;
    LOOK.pitch = clamp(LOOK.pitch + (PAD.cfg.inv ? 1 : -1) * PAD.ry * k * c * 2.3 * sp * dt, -1.4, 1.4);
  }
  if (padDn(5) || padDn(7) || (!SPEC.free && padDn(0))) specCycle(1);
  if (padDn(4) || padDn(6)) specCycle(-1);
  if (padDn(3)) specFreeToggle();
  if (padDn(8)) { UI.board = true; PAD.boardOn = true; }
  if (padDn(9)) togglePause(true);
}
/* dokunmatik: düğme yazısı (0,2 sn'de bir) */
function specUiTick() {
  if (!IS_TOUCH || !specInGame()) return;
  const b = $('tbSpFree'), t = SPEC.free ? 'TAKİP ET' : 'SERBEST KAMERA';
  if (b && b.dataset.t !== t) { b.dataset.t = t; b.textContent = t; }
}

/* ---------- HUD ---------- */
function specTeamName(t) { if (dmOn()) { const p = S.players.find(q => q.team === t); return p ? p.name : '—'; } if (tnMatch() && S.cfg.tni) return S.cfg.tni[t + 1]; return t === 0 ? 'TAKIM 1' : 'TAKIM 2'; } // deathmatch: oyuncunun adı
function specRoundEnd(ev) {
  if (ev.r === 'arena') { const dr = ev.w === -1; showMsg(dr ? 'BERABERE' : specTeamName(ev.w) + ' KAZANDI', ev.why || '', PAL.gold, 4); return; }
  showMsg(specTeamName(ev.w) + ' RAUNDU KAZANDI', REASONS[ev.r] || '', PAL.gold, 4);
}
/* oyuncuların üstünde isim + can (iki takım) */
function specMarkers(v) {
  if (!GLX.ok || !v) return;
  const mt = perspTeam(null, v);
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  for (const p of S.players) {
    if (!p.alive || p === v) continue;
    const s = worldToScreen(p.x, topOf(p) + 14, p.y); if (!s) continue;
    const d = dist(v.x, v.y, p.x, p.y), sc = clamp(1.3 - d / 1600, 0.6, 1.1), col = p.team === mt ? TC.a : TC.e;
    ctx.font = 'bold ' + Math.round(12 * sc) + 'px ' + FONT;
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillText(nmT(p), s[0] + 1, s[1] + 1); ctx.fillStyle = col; ctx.fillText(nmT(p), s[0], s[1]);
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(s[0] - 16 * sc, s[1] + 4, 32 * sc, 4);
    ctx.fillStyle = col; ctx.fillRect(s[0] - 16 * sc, s[1] + 4, 32 * sc * clamp(p.hp / 100, 0, 1), 4);
    if (p.hasBomb) drawBombIcon(s[0] + 26 * sc, s[1] - 4, 6, true);
  }
  const sp = S.bomb;
  if (sp && (sp.state === 'planted' || sp.state === 'dropped')) {
    const s = worldToScreen(sp.x, 40, sp.y);
    if (s) { drawBombIcon(s[0], s[1], 10, sp.state === 'planted' ? (S.time * (sp.t < 10 ? 4 : 1.5)) % 1 < 0.5 : true); txt(Math.round(dist(v.x, v.y, sp.x, sp.y) / 40) + 'm', s[0], s[1] + 22, 11, PAL.red, 'center'); }
  }
}
function specHint(free) {
  if (RP.on && !IS_TOUCH && !padOn()) return free ? 'WASD + ' + tl('FARE') + ': ' + tl('UÇ') + ' · [' + kbLabel('spFree') + '] ' + tl('TAKİBE DÖN') + ' · K ⏯ · ← → 5 sn' : '[' + kbLabel('spNext') + '] / [' + kbLabel('spPrev') + '] ' + tl('OYUNCU DEĞİŞTİR') + ' · [' + kbLabel('spFree') + '] ' + tl('SERBEST KAMERA') + ' · ' + tl('BOŞLUK') + ' ⏯ · ← → 5 sn · ↑ ↓ ×';
  if (padOn()) return free ? tl('SOL ÇUBUK') + ': ' + tl('UÇ') + ' · ' + padGlyph('spUd') + ': ' + tl('YUKARI / AŞAĞI') + ' · ' + padGlyph('spFree') + ': ' + tl('TAKİBE DÖN')
    : padGlyph('spNext') + ' / ' + padGlyph('spPrev') + ': ' + tl('OYUNCU DEĞİŞTİR') + ' · ' + padGlyph('spFree') + ': ' + tl('SERBEST KAMERA');
  if (IS_TOUCH) return free ? tl('JOYSTICK: UÇ · ▲ ▼: YUKARI / AŞAĞI') : tl('◀ ▶ İLE OYUNCU DEĞİŞTİR · DOKUN: SONRAKİ');
  return free ? 'WASD + ' + tl('FARE') + ': ' + tl('UÇ') + ' · [' + kbLabel('jump') + '] ' + tl('YUKARI') + ' · [' + kbLabel('crouch') + '] ' + tl('AŞAĞI') + ' · [' + kbLabel('spFree') + '] ' + tl('TAKİBE DÖN')
    : '[' + kbLabel('spNext') + '] / ' + tl('TIK') + ': ' + tl('SONRAKİ') + ' · [' + kbLabel('spPrev') + '] / ' + tl('SAĞ TIK') + ': ' + tl('ÖNCEKİ') + ' · [' + kbLabel('spFree') + '] ' + tl('SERBEST KAMERA');
}
/* altta: izlenen oyuncunun bilgisi + tuşlar */
function specPanel(v, lift) {
  const free = !v || v.fc, w = Math.min(IS_TOUCH ? 380 : 470, W - 24), h = free ? 50 : 72, x = W / 2 - w / 2, y = H - h - (IS_TOUCH ? tT(14) : 18) - (lift || 0);
  panel(x, y, w, h, 0.88); ctx.fillStyle = '#b9c3cf'; ctx.fillRect(x, y, w, 2);
  txt(RP.on ? '▶ TEKRAR' : '👁 İZLEYİCİ', x + 12, y + 14, 11, '#b9c3cf');
  const n = specCount(); if (n > 1) txt(n + ' İZLEYİCİ', x + w - 12, y + 14, 10, PAL.dim, 'right', 'normal');
  if (free) txt('SERBEST KAMERA', W / 2, y + 16, 15, PAL.gold, 'center');
  else {
    const ag = AGENTS[v.agent] || { name: '', color: PAL.white }, col = TC.a, wid = curW(v), wn = WEAPONS[wid] ? WEAPONS[wid].name : '';
    txt(nmT(v), W / 2, y + 16, 16, col, 'center');
    const sub = pkOn() ? tl('İLERLEME') + ' ' + Math.round((v.pkP || 0) * 100) + '% · 🏆 ' + (v.pkW | 0) : ag.name + ' · ' + (dmOn() ? tl('SIRA') + ' ' + dmPlace(v) : tl(specTeamName(v.team))) + ' · ' + v.kills + ' / ' + v.deaths; // parkurda takım / ajan yok · deathmatch: sırası
    txt(sub, W / 2, y + 33, 11, PAL.dim, 'center', 'normal');
    const bx = x + 14, bw = Math.min(150, w * 0.32);
    ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(bx, y + 40, bw, 5);
    ctx.fillStyle = v.hp < 35 ? PAL.red : PAL.white; ctx.fillRect(bx, y + 40, bw * clamp(v.hp / 100, 0, 1), 5);
    txt(v.alive ? Math.ceil(v.hp) + ' CAN · ⛨ ' + Math.ceil(v.armor || 0) : 'ÖLDÜ', bx, y + 30, 12, v.alive ? PAL.white : PAL.red, 'left');
    txt(wn, x + w - 14, y + 30, 12, PAL.white, 'right');
    if (v.hasBomb) drawBombIcon(x + w - 20, y + 44, 6, true);
  }
  txt(specHint(free), W / 2, y + h - 11, 11, PAL.dim, 'center', 'normal');
}
function drawSpecHUD(dt, v) {
  const pm = v && !v.fc ? v : null;
  if (PKMAP && pkOn()) { drawPkHUD(dt, null, v); specPanel(v, IS_TOUCH ? 0 : 44); return; } // parkur: alttaki pist çubuğunun üstünde
  UIS.topR = 0; UIS.topB = 0;
  drawScreenFX(dt, null, v);
  specMarkers(v);
  drawTopBar(pm);
  drawMinimap(null, v);
  if (IS_TOUCH && !padOn()) { UIS.topR = W; UIS.topB = tT(146); } // telefonda öldürme akışı sağ üstteki izleyici düğmelerinin altından başlar
  drawFeed(dt);
  specPanel(v, RP.on ? (IS_TOUCH ? tT(58) : 74) / HUD_K : 0); // tekrarda oynatma çubuğunun üstünde (07r)
  drawCenterMsgs(dt);
  drawChat(dt, null);
  drawEmotes(dt, null, v);
  if (pm && pm.alive && !UI.overlay) { if (pm.scoped) kcScope(); else circle(W / 2, H / 2, 2, 'rgba(255,255,255,0.85)', 'rgba(0,0,0,0.6)', 1); }
  if (UI.board) drawScoreboard(pm);
}

/* ---------- maç sonu (izleyici): tarafsız sonuç, gems yok ---------- */
function specShowEnd() {
  closeBuy(); if (UI.pauseOpen) togglePause(false, true);
  $('endGems').innerHTML = '<span>İzleyiciler gems kazanmaz</span>';
  if (pkOn()) { pkShowEnd(null); profMvp(null); $('endTitle').textContent = 'PARKUR BİTTİ'; $('endTitle').className = ''; $('endNote').textContent = ''; }
  else if (dmOn()) dmShowEnd(null); // deathmatch: sıralama (08l)
  else {
    const mw = S.matchWinner, draw = mw === -1 || mw === null;
    $('endTitle').textContent = draw ? 'BERABERE' : 'MAÇ BİTTİ'; $('endTitle').className = '';
    $('endScore').style.fontSize = ''; $('endScore').textContent = S.score[0] + ' — ' + S.score[1];
    $('endNote').textContent = draw ? '' : specTeamName(mw) + ' KAZANDI';
    const rows = S.players.slice().sort((a, b) => a.team - b.team || b.kills - a.kills || (b.dmg || 0) - (a.dmg || 0));
    const mvp = S.players.slice().sort((a, b) => b.kills - a.kills || (b.dmg || 0) - (a.dmg || 0))[0];
    profMvp(mvp);
    $('endTable').innerHTML = '<tr><th>OYUNCU</th><th>AJAN</th><th>K</th><th>Ö</th><th>HASAR</th></tr>' + rows.map(p =>
      '<tr class="' + (p.team === 0 ? 'al' : 'en') + '"><td>' + esc(nmT(p)) + (p === mvp ? ' <b class="mvp">MVP</b>' : '') + '</td><td>' + AGENTS[p.agent].name + '</td><td>' + p.kills + '</td><td>' + p.deaths + '</td><td>' + Math.round(p.dmg || 0) + '</td></tr>').join('');
  }
  endLobbyUi();
  $('end').classList.remove('hidden'); unlockPointer(); syncCursor(); AU.play('win');
}
/* maç sonu düğmeleri: host LOBİYE DÖN (herkes döner) · istemci: bekleme notu */
function endLobbyUi() {
  const b = $('btnEndLobby'), w = $('endWait'); if (!b || !w) return;
  b.classList.toggle('hidden', NET.mode !== 'host');
  w.classList.toggle('hidden', NET.mode !== 'client');
  w.textContent = NET.mode === 'client' ? 'Host LOBİYE DÖN derse sen de odanın lobisine dönersin · ANA MENÜ: odadan çık' : '';
}

/* ---------- LOBİ ---------- */
function specLobbyRender() {
  const box = $('lbSpec'), L = NET.lobby; if (!box || !L) return;
  const host = NET.mode === 'host', sl = L.specs || [], me = specIsId(G.myId);
  let h = '<div class="lbsh">👁 <span>İZLEYİCİLER</span> · ' + sl.length + '/' + SPEC_MAX + '</div><div class="lbsl">';
  h += sl.length ? sl.map(s => '<span class="spc' + (s.id === G.myId ? ' me' : '') + '">' + esc(s.name) + (host ? '<b class="kick" data-k="' + esc(s.id) + '" title="Çıkar">✕</b>' : '') + '</span>').join('') : '<span class="none">İzleyici yok</span>';
  h += '</div>';
  if (NET.mode === 'client') h += '<button type="button" id="lbSpecBtn" class="ghost">' + (me ? '🎮 OYUNCU OL' : '👁 İZLEYİCİ OL') + '</button>';
  box.innerHTML = h;
  for (const k of box.querySelectorAll('[data-k]')) k.onclick = () => hostKick(k.dataset.k);
  const bt = $('lbSpecBtn'); if (bt) { bt.disabled = !!(L.inGame || L.sel); bt.onclick = () => specRequest(!specIsId(G.myId)); }
  const wt = $('lbWaitT');
  if (wt) { const t = me ? (NET.selOn || L.sel ? 'Ajan seçimi sürüyor — maç başlayınca izlemeye başlayacaksın' : 'İzleyicisin: maçta oynamazsın, iki takımı da izlersin') : "Host'un maçı başlatması bekleniyor..."; if (wt.dataset.t !== t) { wt.dataset.t = t; wt.textContent = t; } }
  for (const b of document.querySelectorAll('#lbVoteG .mvc')) b.disabled = me || !lobbyMapOpen(+b.dataset.m); // izleyici harita oyu veremez · kilitli harita (01h)
}

/* ---------- kurulum ---------- */
function specInit() {
  const jb = $('btnConnectSpec');
  if (jb) jb.onclick = () => {
    const code = $('inCode').value.trim().toUpperCase();
    if (code.length < 4) { $('joinStatus').textContent = 'Geçerli bir oda kodu gir.'; return; }
    $('joinStatus').textContent = 'Bağlanılıyor (izleyici)...'; $('btnConnect').disabled = jb.disabled = true;
    clientJoin(code, playerName(), () => { $('btnConnect').disabled = jb.disabled = false; if (!G.running) { uiShow('scr-lobby'); uiRenderLobby(); } },
      err => { $('btnConnect').disabled = jb.disabled = false; $('joinStatus').textContent = err; },
      msg => { if (UI.screen === 'scr-join') $('joinStatus').textContent = msg; }, true);
  };
  const eb = $('btnEndLobby'); if (eb) eb.onclick = () => hostBackToLobby();
}

Object.assign(EN_EXACT, {
  'İZLEYİCİ: SONRAKİ OYUNCU': 'SPECTATOR: NEXT PLAYER', 'İZLEYİCİ: ÖNCEKİ OYUNCU': 'SPECTATOR: PREVIOUS PLAYER', 'İZLEYİCİ: SERBEST KAMERA': 'SPECTATOR: FREE CAMERA',
  'İZLEYİCİ: ÖNCEKİ': 'SPECTATOR: PREVIOUS', 'İZLEYİCİ: SONRAKİ': 'SPECTATOR: NEXT', 'İZLEYİCİ: YUKARI': 'SPECTATOR: UP', 'İZLEYİCİ: AŞAĞI': 'SPECTATOR: DOWN',
  'SERBEST KAMERA': 'FREE CAMERA', 'TAKİP ET': 'FOLLOW', '👁 İZLEYİCİ': '👁 SPECTATOR', 'TIK': 'CLICK', 'ÖLDÜ': 'DEAD', 'TAKIM 1': 'TEAM 1', 'TAKIM 2': 'TEAM 2',
  'TAKIM 1 KAZANDI': 'TEAM 1 WINS', 'TAKIM 2 KAZANDI': 'TEAM 2 WINS', 'TAKIM 1 RAUNDU KAZANDI': 'TEAM 1 WINS THE ROUND', 'TAKIM 2 RAUNDU KAZANDI': 'TEAM 2 WINS THE ROUND',
  'PARKUR BİTTİ': 'PARKOUR OVER', 'İzleyiciler gems kazanmaz': 'Spectators do not earn gems',
  'UÇ': 'FLY', 'YUKARI / AŞAĞI': 'UP / DOWN', 'TAKİBE DÖN': 'BACK TO FOLLOW', 'OYUNCU DEĞİŞTİR': 'SWITCH PLAYER', 'YUKARI': 'UP', 'AŞAĞI': 'DOWN',
  'SONRAKİ': 'NEXT', 'ÖNCEKİ': 'PREVIOUS', 'SAĞ TIK': 'RIGHT CLICK', 'JOYSTICK: UÇ · ▲ ▼: YUKARI / AŞAĞI': 'JOYSTICK: FLY · ▲ ▼: UP / DOWN',
  '◀ ▶ İLE OYUNCU DEĞİŞTİR · DOKUN: SONRAKİ': '◀ ▶ TO SWITCH PLAYER · TAP: NEXT',
  'İZLEYİCİLER': 'SPECTATORS', 'İzleyici yok': 'No spectators', '🎮 OYUNCU OL': '🎮 BECOME A PLAYER', '👁 İZLEYİCİ OL': '👁 BECOME A SPECTATOR',
  'Ajan seçimi sürüyor — maç başlayınca izlemeye başlayacaksın': 'Agent select in progress — you will start watching when the match begins',
  'İzleyicisin: maçta oynamazsın, iki takımı da izlersin': 'You are a spectator: you do not play, you watch both teams',
  '👁 İZLEYİCİ OLARAK KATIL': '👁 JOIN AS SPECTATOR', 'Bağlanılıyor (izleyici)...': 'Connecting (spectator)...',
  'İzleyiciler maç başladıktan sonra da katılabilir (en fazla 6). Oynamazlar; iki takımı da izler, takip ya da serbest kamera kullanırlar.':
    'Spectators can join even after the match has started (up to 6). They do not play; they watch both teams with a follow or free camera.',
  'LOBİYE DÖN': 'BACK TO LOBBY', 'Host LOBİYE DÖN derse sen de odanın lobisine dönersin · ANA MENÜ: odadan çık': 'If the host picks BACK TO LOBBY you return to the room lobby too · MAIN MENU: leave the room',
  'İZLEYİCİ MODU · iki takımı da izliyorsun': 'SPECTATOR MODE · you are watching both teams'
});
Object.assign(EN_FRAG, { ' CAN · ⛨ ': ' HP · ⛨ ', ' · 👁 izleyicisin': ' · 👁 you are spectating', ' İzleyici: ': ' Spectators: ' });
EN_RULES.push([/^(👁 )?(\d+) İZLEYİCİ$/, (m, a, n) => (a || '') + n + (n === '1' ? ' SPECTATOR' : ' SPECTATORS')]); // skor tablosu / izleyici paneli
try { _EN_RE = null; _EN_CACHE.clear(); } catch (e) { } // yeni çeviriler sözlüğe girsin
