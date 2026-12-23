/* =====================================================================
   08zj · ANA MENÜNÜN ARKA PLANI: oyuna her girişte ve maçtan her dönüşte yazı tura atılır (mbPick): %50 FPS sahnesi (eskisi gibi son harita), %50 HİKÂYE MODU = büyük şehir.
   · Şehir 07we / 07wc ile çizilir; oda açık değildir: mbStory kendi görünmez gözcüsünü (MB.me) yalnızca o kare için RM.me yapar, sonra her şeyi geri koyar.
   · Kurulum karelere bölünür (MB.st), bitene kadar arka plan koyu durur, sonra açılır. Zayıf cihazda (uzun süre < 20 fps) ya da hatada FPS sahnesine dönülür.
   · Denemeler için: window.__mbg = 'fps' | 'sto'.
   ===================================================================== */
const MB = { k: '', st: 0, t: 0, i: 0, a: 0, u: 200, slow: 0, me: { x: 3000, y: 20800, jz: 0, ang: 0, spd: 0 } }, MB_T = 17;
/* çekimler: q 0–1 → [kamera x, yükseklik, y, baktığı x, yükseklik, y] */
const MB_S = [
  q => { const a = -1.9 + q * 0.5; return [3200 + Math.cos(a) * 6200, 2700 - q * 300, 27500 + Math.sin(a) * 6200, 3200, 1000, 27500]; }, // gökdelenlerin çevresinde
  q => [-2500 + q * 1250, 170, 29006, 3500, 520, 29000], // cadde boyunca
  q => [-12500 + q * 900, 1100 + q * 250, 33500 - q * 900, 3200, 1100, 27500], // kırdan siluet
  q => [6000, 260 + q * 420, 19400 + q * 700, 3600, 1050, 28500], // büyük parktan yükseliş
];
function mbPick() { const w = window.__mbg; MB.k = (w ? w === 'sto' : !HM_OFF && !IS_TOUCH && Math.random() < 0.5) ? /* telefonda menüde şehir kurulmaz: bellek */ 'sto' : 'fps'; MB.i = Math.floor(Math.random() * MB_S.length); MB.t = 0; MB.a = 0; MB.slow = 0; MB.u = [120, 260, 420, 752, 900][Math.floor(Math.random() * 5)]; }
/* true: şehir çizildi (ya da hazırlanıyor), menü sahnesine gerek yok */
function mbStory(dt) {
  if (!MB.k) mbPick(); if (MB.k !== 'sto' || !GLX.ok || RM.on) return false;
  const o = [RM.me, TD.t0, TW.on, TOD.night, GLX.ad, GLX.lc, RMV.dk, LOOK.yaw, LOOK.pitch, RM.sp];
  try {
    if (MB.st < 3) { [rmBuild, fnBuild, hmBuild][MB.st](); MB.st++; mbShade(1); return true; }
    if (MB.a >= 1 && !document.hidden) { MB.slow = dt > 0.05 ? MB.slow + dt : Math.max(0, MB.slow - dt * 2); if (MB.slow > 6 && !window.__mbg) { MB.k = 'fps'; return false; } }
    RMV.t += dt; MB.t += dt; if (MB.t > MB_T) { MB.t = 0; MB.i = (MB.i + 1) % MB_S.length; }
    const c = MB_S[MB.i](MB.t / MB_T), yaw = Math.atan2(c[5] - c[2], c[3] - c[0]), cam = [c[0], c[1], c[2], yaw, Math.atan2(c[4] - c[1], Math.hypot(c[3] - c[0], c[5] - c[2]))], me = MB.me;
    me.x = c[0]; me.y = c[2]; RM.me = me; RM.sp = true; TD.t0 = twClock() - MB.u; LOOK.yaw = yaw; LOOK.pitch = cam[4]; RMV.dk = tdDk(); TOD.night = false; GLX.hl[3] = 0;
    wxTick(dt); twTick(dt); cfTick(dt); hmWorld(cam, dt, W / H, null, true); WPS.on2 = false;
    if (MB.a < 1 && (CYX.n > 0 && !CYX.wait && !TWX.q.length || (MB.w = (MB.w || 0) + dt) > 7)) MB.a = Math.min(1, MB.a + dt * 1.1); // yakın mahalleler kuruldu
    mbShade(Math.max(1 - MB.a, 1 - clamp(Math.min(MB.t, MB_T - MB.t) * 1.6, 0, 1)));
  } catch (e) { console.error(e); MB.k = 'fps'; return false; }
  finally { [RM.me, TD.t0, TW.on, TOD.night, GLX.ad, GLX.lc, RMV.dk, LOOK.yaw, LOOK.pitch, RM.sp] = o; }
  return true;
}
/* yazıların okunması için hafif karartma + geçişler */
function mbShade(k) { if (ctx.reset) ctx.reset(); ctx.setTransform(HUD_DPR, 0, 0, HUD_DPR, 0, 0); ctx.clearRect(0, 0, W, H); ctx.fillStyle = 'rgba(6,10,17,' + lerp(0.34, 1, k).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); if (k < 1) vignette('5,8,12', 0.75, 0.25); }
