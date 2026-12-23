/* =====================================================================
   08zj · ANA MENÜNÜN ARKA PLANI: oyuna her girişte ve maçtan her dönüşte yazı tura atılır (mbPick): %50 FPS sahnesi (eskisi gibi son harita), %50 HİKÂYE MODU = büyük şehir.
   · Şehir 07we / 07wc ile çizilir; oda açık değildir: mbStory kendi görünmez gözcüsünü (MB.me) yalnızca o kare için RM.me yapar, sonra her şeyi geri koyar.
   · Kurulum karelere bölünür (MB.st), bitene kadar arka plan koyu durur, sonra açılır. Zayıf cihazda (uzun süre < 20 fps) ya da hatada FPS sahnesine dönülür.
   · Denemeler için: window.__mbg = 'fps' | 'sto'.
   ===================================================================== */
const MB = { k: '', st: 0, t: 0, i: 0, a: 0, u: 200, slow: 0, me: { x: 3000, y: 20800, jz: 0, ang: 0, spd: 0 } }, MB_T = 17;
/* çekimler: q 0–1 → [kamera x, yükseklik, y, baktığı x, yükseklik, y] */
const MB_S = [
  q => { const a = 0.7 + q * 0.55; return [3000 + Math.cos(a) * 4300, 2150 - q * 250, 20800 + Math.sin(a) * 4300, 3000, 760, 20800]; }, // gökdelenlerin çevresinde
  q => [-1500 + q * 1250, 170, 20806, 3500, 620, 20800], // cadde boyunca
  q => [15300 - q * 500, 520 + q * 160, 18600 + q * 900, 3000, 900, 20900], // denizden siluet
  q => [2075, 95 + q * 330, 19600 + q * 700, 3000, 420 + q * 260, 22600], // parkın yanından yükseliş
];
function mbPick() { const w = window.__mbg; MB.k = (w ? w === 'sto' : Math.random() < 0.5) ? 'sto' : 'fps'; MB.i = Math.floor(Math.random() * MB_S.length); MB.t = 0; MB.a = 0; MB.slow = 0; MB.u = [200, 200, 752, 900][Math.floor(Math.random() * 4)]; }
/* true: şehir çizildi (ya da hazırlanıyor), menü sahnesine gerek yok */
function mbStory(dt) {
  if (!MB.k) mbPick(); if (MB.k !== 'sto' || !GLX.ok || RM.on) return false;
  const o = [RM.me, TD.t0, TW.on, TOD.night, GLX.ad, GLX.lc, RMV.dk, LOOK.yaw, LOOK.pitch, RM.sp];
  try {
    if (MB.st < 3) { [rmBuild, fnBuild, hmBuild][MB.st](); MB.st++; mbShade(1); return true; }
    if (MB.a >= 1 && !document.hidden) { MB.slow = dt > 0.05 ? MB.slow + dt : Math.max(0, MB.slow - dt * 2); if (MB.slow > 6 && !window.__mbg) { MB.k = 'fps'; return false; } }
    RMV.t += dt; MB.t += dt; if (MB.t > MB_T) { MB.t = 0; MB.i = (MB.i + 1) % MB_S.length; }
    const c = MB_S[MB.i](MB.t / MB_T), yaw = Math.atan2(c[5] - c[2], c[3] - c[0]), cam = [c[0], c[1], c[2], yaw, Math.atan2(c[4] - c[1], Math.hypot(c[3] - c[0], c[5] - c[2]))], me = MB.me;
    me.x = clamp(c[0], 200, 13000); me.y = clamp(c[2], 11500, 30000); RM.me = me; RM.sp = true; TD.t0 = twClock() - MB.u; LOOK.yaw = yaw; LOOK.pitch = cam[4]; RMV.dk = tdDk(); TOD.night = false; GLX.hl[3] = 0;
    wxTick(dt); twTick(dt); cfTick(dt); hmWorld(cam, dt, W / H, null, true);
    if (MB.a < 1 && (CYX.n > 0 && !CYX.wait && !TWX.q.length || (MB.w = (MB.w || 0) + dt) > 7)) MB.a = Math.min(1, MB.a + dt * 1.1); // yakın mahalleler kuruldu
    mbShade(Math.max(1 - MB.a, 1 - clamp(Math.min(MB.t, MB_T - MB.t) * 1.6, 0, 1)));
  } catch (e) { console.error(e); MB.k = 'fps'; return false; }
  finally { [RM.me, TD.t0, TW.on, TOD.night, GLX.ad, GLX.lc, RMV.dk, LOOK.yaw, LOOK.pitch, RM.sp] = o; }
  return true;
}
/* yazıların okunması için hafif karartma + geçişler */
function mbShade(k) { if (ctx.reset) ctx.reset(); ctx.setTransform(HUD_DPR, 0, 0, HUD_DPR, 0, 0); ctx.clearRect(0, 0, W, H); ctx.fillStyle = 'rgba(6,10,17,' + lerp(0.34, 1, k).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); if (k < 1) vignette('5,8,12', 0.75, 0.25); }
