/* =====================================================================
   07m · KAMERA ODASI: kamera ekranı (güvenlik kamerası görünümü), oda dekoru, dünyadaki kameralar
        Odadayken [KULLAN] (F · dokunmatikte KULLAN · kolda ↓): kameralara geç.
        Kamera değiştir: A / D, ← / →, tık (sonraki) · dokunmatik: joystick sağ / sol, ATEŞ (sonraki) ·
        kol: L1 / R1, sol çubuk. Çık: [KULLAN] / ESC · kolda ○. Görüntü yalnızca bu cihazda çizilir:
        kamera, haritadaki o noktadan görüş hattına giren herkesi gösterir (kendi oyuncun odada bekler).
   ===================================================================== */
const CAMV = { on: false, i: 0, sw0: 0, cut: 0, jx: 0,
  obj: { id: '__cam', fc: true, cam: true, name: '', team: 0, x: 0, y: 0, jz: 0, ang: 0, pitch: 0, alive: true, crouch: false, st: {}, spd: 0, ammo: {}, primary: null, secondary: 'classic', slot: 2 } };
function camvCan(me) {
  if (gvOn()) return false; // görevde kapalı: KULLAN çekirdek / jeneratör içindir (03p)
  return !!(CAMR && CAMR.cams && CAMR.cams.length && S && me && me.alive && !PKMAP && !(KC && KC.on) && !CINE.on && S.phase !== 'over' && S.phase !== 'end' && camNoPvp(me));
}
function camvToggle(on) {
  const me = S && S.pmap[G.myId];
  if (on === undefined) on = !CAMV.on;
  if (on && !camvCan(me)) return false;
  if (on === CAMV.on) return CAMV.on;
  CAMV.on = on;
  if (on) { CAMV.sw0 = performance.now() / 1000; CAMV.cut = 0.3; if (CAMV.i >= CAMR.cams.length) CAMV.i = 0; if (typeof inspStop === 'function') inspStop(); Q8.seen = 0; Q8.on = false; q8Step(); }
  try { AU.play('click'); } catch (e) { }
  return CAMV.on;
}
function camvStep(d) {
  if (!CAMV.on || !CAMR || !CAMR.cams.length) return;
  const n = CAMR.cams.length + (Q8.on ? 1 : 0); CAMV.i = ((CAMV.i + d) % n + n) % n; q8Step(); CAMV.sw0 = performance.now() / 1000; CAMV.cut = 0.22;
  try { AU.play('click'); } catch (e) { }
}
/* her kare (render): çıkma koşulları + dokunmatik joystick ile kamera değiştirme */
function camvTick(dt, me) {
  if (CAMV.cut > 0) CAMV.cut -= dt;
  if (!CAMV.on) return;
  if (!camvCan(me) || UI.overlay) { camvToggle(false); return; }
  const jx = TOUCH.jx || 0;
  if (Math.abs(jx) > 0.6 && Math.abs(CAMV.jx) <= 0.6) camvStep(jx > 0 ? 1 : -1);
  CAMV.jx = jx;
}
/* kamera "oyuncusu": render3D bunun gözünden çizer (fc: silah görünümü yok) */
function camvViewer(me) {
  if (q8Is() && me) return q8View(me, CAMV.obj); if (CAMV.i >= CAMR.cams.length) CAMV.i = 0; // 8. kamera (07z)
  const c = CAMR.cams[CAMV.i], o = CAMV.obj, t = performance.now() / 1000 - CAMV.sw0;
  o.x = c.x + Math.cos(c.yaw) * 26; o.y = c.y + Math.sin(c.yaw) * 26; o.jz = c.h - EYE; // merceğin önünden
  o.ang = c.yaw + Math.sin(t * 0.38) * 0.3; o.pitch = c.pitch; o.team = me ? me.team : 0; o.st = {};
  return o;
}
/* tuşlar (08_ui onKeyDown): true = tüketildi */
function camvKey(e, act) {
  const me = S && S.pmap[G.myId];
  if (CAMV.on) {
    if (act === 'use' && q8Is()) { camvToggle(false); qFound(3); qWant(3); return true; }
    if (e.code === 'Escape' || act === 'use') { camvToggle(false); return true; }
    if (act === 'left' || act === 'q' || e.code === 'ArrowLeft') { camvStep(-1); return true; }
    if (act === 'right' || act === 'e' || e.code === 'ArrowRight' || act === 'jump') { camvStep(1); return true; }
    if (act === 'fwd' || act === 'back' || act === 'reload' || act === 'x' || act === 'slot1' || act === 'slot2' || act === 'slot3' || act === 'drop' || act === 'inspect' || act === 'spray' || act === 'ping') return true;
    return false;
  }
  if (act === 'use' && camvCan(me)) { camvToggle(true); return true; }
  return false;
}

/* ---------- KAMERA EKRANI (HUD) ---------- */
function drawCamHUD(dt, me) {
  const e8 = q8Is(), c = CAMR.cams[e8 ? 0 : CAMV.i], n = CAMR.cams.length, t = performance.now() / 1000;
  ctx.save();
  ctx.fillStyle = 'rgba(20,60,45,0.16)'; ctx.fillRect(0, 0, W, H);                 // yeşilimsi güvenlik kamerası tonu
  ctx.fillStyle = 'rgba(0,0,0,0.13)'; for (let y = (t * 40 | 0) % 3; y < H; y += 3) ctx.fillRect(0, y, W, 1); // tarama çizgileri
  vignette('0,0,0', 0.7, 0.3);
  const dead = !e8 && camBroken(CAMV.i); UIS.camDead = dead; if (e8) q8Hud(); // vurulmuş kamera (01e): maç sonuna kadar görüntü yok
  if (dead) {
    ctx.fillStyle = '#07090b'; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 420; i++) { const g = 40 + Math.random() * 120 | 0; ctx.fillStyle = 'rgba(' + g + ',' + g + ',' + g + ',0.5)'; ctx.fillRect(Math.random() * W, Math.random() * H, 2 + Math.random() * 18, 1 + Math.random() * 2); }
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(W / 2 - 240, H / 2 - 64, 480, 120);
    txt('NO SIGNAL', W / 2, H / 2 - 18, 46, t % 1 < 0.7 ? '#f2f2f2' : '#9a9a9a', 'center');
    txt(tl('KAMERA VURULDU — MAÇ SONUNA KADAR ÇALIŞMAZ'), W / 2, H / 2 + 30, 14, '#ff7a85', 'center');
  }
  if (CAMV.cut > 0) { // geçişte parazit
    const a = clamp(CAMV.cut / 0.22, 0, 1);
    for (let i = 0; i < 160; i++) { const g = 120 + Math.random() * 135 | 0; ctx.fillStyle = 'rgba(' + g + ',' + g + ',' + g + ',' + (0.55 * a) + ')'; ctx.fillRect(Math.random() * W, Math.random() * H, 4 + Math.random() * 60, 2 + Math.random() * 4); }
  }
  // köşe çerçeveleri
  ctx.strokeStyle = 'rgba(230,255,240,0.75)'; ctx.lineWidth = 3;
  const m = 22, L = 34;
  for (const [x, y, sx, sy] of [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]]) { ctx.beginPath(); ctx.moveTo(x, y + sy * L); ctx.lineTo(x, y); ctx.lineTo(x + sx * L, y); ctx.stroke(); }
  if (!dead && t % 1 < 0.6) { ctx.fillStyle = '#ff3346'; ctx.beginPath(); ctx.arc(46, 48, 7, 0, TAU); ctx.fill(); }
  txt(dead ? 'OFFLINE' : 'REC', dead ? 40 : 60, 48, 16, '#ff6170', 'left');
  txt(tl('KAMERA') + ' ' + (CAMV.i + 1) + '/' + n + '  ·  ' + tl(c.name), 40, 78, 17, '#eafff5', 'left');
  // sağ üst: raunt süresi + skor + saat
  const sc = S.score || [0, 0], myT = me ? me.team : 0;
  txt((S.phase === 'planted' ? '💣 ' : '') + fmtTime(S.phase === 'planted' ? S.bomb.t : S.phaseT), W - 44, 48, 18, S.phase === 'planted' ? '#ff6170' : '#eafff5', 'right');
  txt(sc[myT] + ' : ' + sc[1 - myT], W - 44, 76, 15, '#cfe', 'right');
  const d = new Date(); txt(String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ':' + String(d.getSeconds()).padStart(2, '0'), W - 44, H - 48, 13, 'rgba(230,255,240,0.8)', 'right', 'normal');
  // kamera listesi (sol alt)
  const tch = IS_TOUCH && !padOn(), lh = tch ? 15 : 18, y0 = tch ? 104 : H - 64 - n * lh; // dokunmatik: liste üstte (joystick / butonlar altta)
  for (let k = 0; k < n; k++) { const br = camBroken(k); txt((k === CAMV.i ? '▶ ' : '   ') + (k + 1) + '  ' + tl(CAMR.cams[k].name) + (br ? '  ✕ ' + tl('SİNYAL YOK') : ''), 40, y0 + k * lh, 12, br ? (k === CAMV.i ? '#ff8a94' : 'rgba(255,120,130,0.55)') : k === CAMV.i ? '#eafff5' : 'rgba(220,240,230,0.55)', 'left', k === CAMV.i ? 'bold' : 'normal'); }
  if (Q8.on) txt((e8 ? '▶ ' : '   ') + (n + 1) + '  ???', 40, y0 + n * lh, 12, e8 ? '#ff6a6a' : 'rgba(255,120,120,0.75)', 'left');
  // ipucu (alt orta)
  const U = typeof kbLabel === 'function' ? kbLabel('use') : 'F', Lk = typeof kbLabel === 'function' ? kbLabel('left') : 'A', Rk = typeof kbLabel === 'function' ? kbLabel('right') : 'D';
  const hint = padOn() ? '[L1] [R1]  ' + tl('KAMERA DEĞİŞTİR') + '  ·  [○]  ' + tl('ÇIK')
    : IS_TOUCH ? '◀ ▶  ' + tl('KAMERA DEĞİŞTİR') + '  ·  ' + tl('ATEŞ') + ': ' + tl('SONRAKİ') + '  ·  ' + tl('KULLAN') + ': ' + tl('ÇIK')
    : '[' + Lk + '] [' + Rk + '] / ← →  ' + tl('KAMERA DEĞİŞTİR') + '  ·  ' + tl('TIKLA') + ': ' + tl('SONRAKİ') + '  ·  [' + U + '] / ESC: ' + tl('ÇIK');
  ctx.font = 'bold 13px ' + FONT; const tw = ctx.measureText(hint).width + 30, hx = tch ? W - 30 - tw : W / 2 - tw / 2, hy = tch ? 96 : H - 46; // dokunmatik: sağ üstte, skorun altında
  panel(hx, hy, tw, 26, 0.7); txt(hint, hx + tw / 2, hy + 13, 13, '#eafff5', 'center');
  ctx.restore();
  drawCenterMsgs(dt);
  drawChat(dt, me);
}

/* ---------- ODA DEKORU (statik mesh) ---------- */
function camRoomScreens() {
  if (!CAMR) return [];
  const xa = CAMR.x0 * TILE + 70, xb = (CAMR.x1 + 1) * TILE - 70, wy = CAMR.y0 * TILE + 5, out = [];
  for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) out.push({ x: xa + (xb - xa) * (k + 0.5) / 4, y: wy, h: 62 + r * 36 });
  return out;
}
function camRoomBuildMesh() {
  if (!CAMR || PKMAP) { mkMesh('camroom', GB()); return; }
  const g = GB(), Hw = WALL_H;
  const X0 = CAMR.x0 * TILE, X1 = (CAMR.x1 + 1) * TILE, Y0 = CAMR.y0 * TILE, Y1 = (CAMR.y1 + 1) * TILE, cx = (X0 + X1) / 2;
  const dark = [0.16, 0.17, 0.19], metal = [0.35, 0.37, 0.4];
  // konsol masası + ekran çerçeveleri (kuzey duvarı)
  gAppend(g, 'box', cx, 17, Y0 + 26, 0, X1 - X0 - 100, 34, 44, dark);
  gAppend(g, 'box', cx, 35, Y0 + 30, 0, X1 - X0 - 96, 3, 50, metal);
  for (const s of camRoomScreens()) gAppend(g, 'box', s.x, s.h, s.y + 2, 0, (X1 - X0 - 140) / 4 - 4, 34, 5, [0.08, 0.08, 0.09]);
  // iki sandalye
  for (const sx of [-0.22, 0.22]) { const x = cx + (X1 - X0) * sx; gAppend(g, 'cylLo', x, 12, Y0 + 92, 0, 6, 24, 6, metal); gAppend(g, 'box', x, 26, Y0 + 92, 0, 32, 6, 30, [0.12, 0.13, 0.2]); gAppend(g, 'box', x, 44, Y0 + 108, 0, 32, 34, 5, [0.12, 0.13, 0.2]); }
  // tavan (yukarıdan bakınca blok kapalı görünür: oda gizli) + tavan lambası
  gAppend(g, 'box', (X0 + X1) / 2, Hw - 3, (Y0 + Y1) / 2, 0, X1 - X0 + 2 * TILE, 6, Y1 - Y0 + 2, [0.42, 0.44, 0.48]);
  // kapı kasaları
  for (const [dx, dy] of CAMR.doors) { const x = dx * TILE, y = dy * TILE; gAppend(g, 'box', x + TILE / 2, Hw * 0.86, y + TILE / 2, 0, TILE + 4, Hw * 0.28, TILE + 4, dark); }
  // dünyadaki kameralar: duvar kolu + gövde + mercek
  for (const c of CAMR.cams) {
    const bx = c.x + c.mx * 8, by = c.y + c.my * 8;
    gAppend(g, 'box', bx, c.h + 6, by, 0, 8, 22, 8, metal);
    gAppend(g, 'box', c.x, c.h, c.y, c.yaw, 26, 13, 13, [0.85, 0.86, 0.88], c.pitch * 0.6);
    gAppend(g, 'cylLo', c.x + Math.cos(c.yaw) * 13, c.h - 1, c.y + Math.sin(c.yaw) * 13, 0, 9, 9, 9, [0.1, 0.1, 0.12]);
  }
  mkMesh('camroom', g);
}
/* her kare: ekranlar (parazitli görüntü) ve kameraların kırmızı ışığı */
function camRoomDraw3D(t, v) {
  if (!CAMR || PKMAP || !GLX.meshes.camroom) return;
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  QR('camroom', 0, 0, 0, I3, 1, 1, 1, COL.wall);
  const sw = ((CAMR.x1 - CAMR.x0 + 1) * TILE - 140) / 4 - 10;
  camRoomScreens().forEach((s, k) => {
    const f = 0.55 + 0.25 * Math.sin(t * (3 + k) + k * 1.7) + (Math.random() < 0.04 ? 0.3 : 0);
    QR('box', s.x, s.h, s.y + 5, I3, sw, 28, 1.5, [0.2, 0.5, 0.42, 1], { lit: 0, em: [0.15 * f, 0.55 * f, 0.42 * f] });
  });
  const on = t % 1.2 < 0.6;
  CAMR.cams.forEach((c, k) => {
    if (camBroken(k)) { // vurulmuş: kararmış gövde, ışık yok, ara sıra kıvılcım
      Q('box', c.x, c.h, c.y, c.yaw, c.pitch * 0.6, 27.5, 13.8, 13.8, [0.07, 0.07, 0.08, 1]);
      if (Math.random() < 0.015) addFx({ type: 'part', x: c.x, y: c.y, h: c.h, vx: rand(-60, 60), vy: rand(-60, 60), vh: rand(20, 120), g: 600, c: [1, 0.8, 0.35, 1], s: 2.5, t: 0.35, dur: 0.35, add: true });
      return;
    }
    if (CAMV.on && k === CAMV.i && v && v.cam) return; // bakılan kameranın ışığı görüntüye girmesin
    if (on) QR('sphLo', c.x - Math.cos(c.yaw) * 4, c.h + 8, c.y - Math.sin(c.yaw) * 4, I3, 4, 4, 4, [1, 0.2, 0.2, 1], { lit: 0, em: [1, 0.15, 0.15] });
  });
}

/* kamera vuruldu (olay 'camx'): istemci bit'i hemen işaretler, kıvılcım + ses */
function camBreakFx(ev) {
  if (!S) return;
  if (G.mode === 'client' && typeof ev.i === 'number') S.cb = (S.cb | 0) | (1 << ev.i);
  const c = CAMR && CAMR.cams[ev.i], x = c ? c.x : +ev.x, y = c ? c.y : +ev.y, h = c ? c.h : +ev.h;
  for (let k = 0; k < 16; k++) addFx({ type: 'part', x, y, h, vx: rand(-170, 170), vy: rand(-170, 170), vh: rand(40, 240), g: 600, c: [1, 0.82, 0.38, 1], s: 3, t: 0.55, dur: 0.55, add: true });
  addFx({ type: 'impact', x, y, h, t: 0.25, dur: 0.25 });
  AU.play('zap', x, y, 0.9);
  if (CAMV.on && CAMV.i === ev.i) CAMV.cut = 0.4;
}
Object.assign(EN_EXACT, {
  'SİNYAL YOK': 'NO SIGNAL', 'KAMERA VURULDU — MAÇ SONUNA KADAR ÇALIŞMAZ': 'CAMERA DESTROYED — OFFLINE UNTIL THE END OF THE MATCH',
  'KAMERA': 'CAMERA', 'A BÖLGESİ': 'SITE A', 'B BÖLGESİ': 'SITE B', 'ORTA ALAN': 'MID', 'A GİRİŞİ': 'A ENTRANCE', 'B GİRİŞİ': 'B ENTRANCE',
  'SALDIRAN ÇIKIŞI': 'ATTACKER EXIT', 'SAVUNAN ÇIKIŞI': 'DEFENDER EXIT', 'KAMERA DEĞİŞTİR': 'SWITCH CAMERA', 'ÇIK': 'EXIT', 'SONRAKİ': 'NEXT', 'KULLAN': 'USE',
  '[F] KAMERALAR · KAMERA ODASI: ÇATIŞMA YOK': '[F] CAMERAS · CAMERA ROOM: NO FIGHTING'
});
