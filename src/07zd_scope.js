/* =====================================================================
   07zd · DÜRBÜN: silah göze kaldırılır, görüntü yumuşakça yaklaşır, mercek açılır (≈ 0,24 sn; bırakınca tersi). Yalnızca görüntü: isabet, hız ve fare
          duyarlılığı p.scoped'a bağlıdır, değişmedi.
   · SCP.k 0–1 geçiş (render3D → scpStep, izlenen oyuncuya göre) · scpFov: görüş açısı · scpPose: elde tutulan silahın yolu (drawViewmodel)
   · scpDraw: gövdeli mercek — halka, mercek gölgesi, cam yansıması, kademeli nişan çizgileri; fareyle hafifçe gecikir, ateş edince teper.
   ===================================================================== */
const SCP = { k: 0, id: '', w: 'operator', ox: 0, oy: 0, yaw: 0, pit: 0, kick: 0, tr: 0, lt: 0, on: false };
const scpE = (a, b) => { const u = clamp((SCP.k - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
function scpStep(v, on, dt, yaw, pit) {
  const id = v ? v.id + (KC.rend ? 'k' : '') : ''; if (id !== SCP.id) { SCP.id = id; SCP.k = on ? 1 : 0; SCP.on = on; SCP.yaw = yaw; SCP.pit = pit; SCP.ox = SCP.oy = 0; }
  if (on !== SCP.on) { SCP.on = on; if (v && v.id === G.myId && !KC.rend) scpSnd(on); } if (on && v) SCP.w = curW(v); if (!v || !v.alive || v.pill) SCP.k = 0;
  SCP.k = CAM.mode > 0 && !on && !specOn() ? 0 : clamp(SCP.k + (on ? dt / 0.24 : -dt / 0.17), 0, 1);
  const f = Math.min(1, dt * 11), dy = clamp(angDiff(SCP.yaw, yaw), -0.2, 0.2), dp = clamp(pit - SCP.pit, -0.2, 0.2); SCP.yaw = yaw; SCP.pit = pit; SCP.ox = lerp(SCP.ox, clamp(-dy / Math.max(dt, 0.004) * 0.09, -1, 1), f); SCP.oy = lerp(SCP.oy, clamp(dp / Math.max(dt, 0.004) * 0.09, -1, 1), f); SCP.kick = Math.max(0, SCP.kick - dt * 4.2);
  if (v && v.lastShot !== SCP.ls) { if (SCP.ls !== undefined && v.lastShot > SCP.ls && on) SCP.kick = 1; SCP.ls = v.lastShot; }
}
/* iki görüş açısı arasında büyütme oranına göre geçiş */
function scpFov(asp) { const e = scpE(0.3, 1), a = Math.tan(camFovY(asp, false) / 2); if (e <= 0) return camFovY(asp, false); const b = Math.tan(camFovY(asp, true) / 2); return 2 * Math.atan(a * Math.pow(b / a, e)); }
/* silahın göze gelişi: [x, y, z] ve açı çarpanı; mercek açılınca silah çizilmez */
function scpPose(wid, sc) { const e = scpE(0, 0.72), b = mdlGun(wid).box; return { e, y: -(b[3] - 0.9) * sc, z: -9.5 }; }
const scpGunOn = () => SCP.k < 0.74;
function scpSnd(on) { const c = AU.ctx; if (!c || !AU.enabled) return; try { const o = AU.out(0.5, 0, 'f'), t = c.currentTime + 0.005; if (on) { AU.noise(o, t, 0.13, 'bandpass', 900, 2600, 0.1, 0.9); AU.tone(o, t + 0.13, 0.03, 'square', 2100, 1500, 0.045); AU.noise(o, t + 0.13, 0.03, 'highpass', 3800, 5200, 0.16, 1.2); } else { AU.noise(o, t, 0.12, 'bandpass', 2200, 700, 0.09, 0.9); AU.tone(o, t + 0.01, 0.025, 'square', 1500, 1100, 0.035); } } catch (e) { } }
/* mercek (ekran pikseli: k = HUD_K çarpanı çağıranda kaldırılmış olur) */
function scpDraw() {
  const e = scpE(0.5, 0.95); if (e <= 0) return; const k = HUD_K, SW = W * k, SH = H * k, q = 1 - e, m = Math.min(SW, SH), kick = SCP.kick * SCP.kick, x = SW / 2, y = SH / 2, R = m * (0.455 + q * 0.42 + kick * 0.02), bx = x + SCP.ox * m * 0.05, by = y + SCP.oy * m * 0.05 + q * m * 0.12 + kick * m * 0.035, dm = SCP.w === 'dmr', rr = m * 0.075; ctx.save(); if (k !== 1) ctx.setTransform(HUD_DPR, 0, 0, HUD_DPR, 0, 0);
  const ring = (r, r2, st) => { ctx.fillStyle = st; ctx.beginPath(); ctx.arc(bx, by, r2, 0, TAU); ctx.arc(bx, by, r, 0, TAU, true); ctx.fill(); }, grad = (r0, r1, S) => { const g = ctx.createRadialGradient(bx, by, Math.max(0.1, r0), bx, by, r1); for (const [a, c] of S) g.addColorStop(a, c); return g; };
  // gözün çevresi: dünya tamamen kaybolmaz, dürbüne doğru koyulaşır
  ctx.globalAlpha = e; const far = Math.hypot(SW, SH) * 0.62; ring(R + rr * 0.9, far + R, grad(R + rr, far, [[0, 'rgba(3,4,6,0.97)'], [0.35, 'rgba(5,7,10,0.9)'], [1, 'rgba(8,11,15,0.74)']]));
  // ayar kuleleri (üst: yükseklik, sağ: rüzgâr) ve gövde halkası
  const tur = (a, w, h) => { ctx.save(); ctx.translate(bx, by); ctx.rotate(a); const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, '#0b0d10'); g.addColorStop(0.32, '#3b424b'); g.addColorStop(0.5, '#5a636e'); g.addColorStop(0.7, '#2a3037'); g.addColorStop(1, '#090b0d'); ctx.fillStyle = g; ctx.fillRect(-w / 2, -R - rr - h, w, h + rr * 0.6); ctx.fillStyle = 'rgba(0,0,0,0.4)'; for (let i = 0; i < 11; i++) ctx.fillRect(-w / 2 + (i + 0.35) * w / 11, -R - rr - h, w / 34, h * 0.62); ctx.fillStyle = '#d8dde3'; ctx.fillRect(-w / 60, -R - rr - h * 0.3, w / 30, h * 0.22); ctx.restore(); }; tur(0, R * 0.34, m * 0.05); tur(Math.PI / 2, R * 0.3, m * 0.042);
  ring(R, R + rr, grad(R, R + rr, [[0, '#020304'], [0.12, '#15191e'], [0.3, '#3a424c'], [0.42, '#59636f'], [0.55, '#2c333b'], [0.8, '#14181c'], [1, '#050607']])); ctx.lineWidth = Math.max(1, m * 0.0022); ctx.strokeStyle = 'rgba(180,200,215,0.28)'; ctx.beginPath(); ctx.arc(bx, by, R + rr * 0.42, -2.5, -0.7); ctx.stroke(); ctx.strokeStyle = 'rgba(180,200,215,0.12)'; ctx.beginPath(); ctx.arc(bx, by, R + rr * 0.42, 0.6, 2.2); ctx.stroke();
  // merceğin içi: kenar gölgesi (göz kayınca yer değiştirir), camın ince renkli yansıması
  ctx.beginPath(); ctx.arc(bx, by, R, 0, TAU); ctx.clip(); { const sx = bx - SCP.ox * R * 0.5, sy = by - SCP.oy * R * 0.5 - q * R * 0.5, g = ctx.createRadialGradient(sx, sy, R * 0.62, sx, sy, R * 1.06); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(0,0,0,0.1)'); g.addColorStop(0.8, 'rgba(0,0,0,0.42)'); g.addColorStop(1, 'rgba(0,0,0,0.94)'); ctx.fillStyle = g; ctx.fillRect(bx - R, by - R, R * 2, R * 2); }
  { const g = ctx.createLinearGradient(bx - R, by - R, bx + R * 0.4, by + R * 0.5); g.addColorStop(0, 'rgba(120,190,255,0.1)'); g.addColorStop(0.35, 'rgba(120,220,200,0.035)'); g.addColorStop(0.6, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(bx - R, by - R, R * 2, R * 2); ctx.strokeStyle = 'rgba(190,225,255,0.1)'; ctx.lineWidth = R * 0.05; ctx.beginPath(); ctx.arc(bx - SCP.ox * R * 0.2, by - SCP.oy * R * 0.2, R * 0.9, -2.6, -1.75); ctx.stroke(); }
  // nişan çizgileri her zaman ekranın tam ortasında: merminin gittiği yer
  ctx.globalAlpha = scpE(0.72, 1); const u = m / 720, nt = TOD.night || (THEME && THEME.alwaysNight), ink = nt ? 'rgba(255,120,110,0.85)' : 'rgba(8,10,12,0.92)', halo = nt ? 'rgba(0,0,0,0.45)' : 'rgba(255,255,255,0.28)', L = (a, b, c, d, w) => { for (const [st, z] of [[halo, w + 1.6 * u], [ink, w]]) { ctx.strokeStyle = st; ctx.lineWidth = Math.max(z === w ? 1 : 1.6, z); ctx.beginPath(); ctx.moveTo(x + a, y + b); ctx.lineTo(x + c, y + d); ctx.stroke(); } };
  const s = R * 0.2, gp = 9 * u; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], ...(dm ? [] : [[0, -1]])]) { L(i * gp, j * gp, i * R * 0.62, j * R * 0.62, 1.3 * u); L(i * R * 0.62, j * R * 0.62, i * R * 1.05, j * R * 1.05, 5 * u); for (let n = 1; n < 6; n++) { const d = n * s * 0.5, w = (n % 2 ? 4 : 7) * u; L(i * d - j * w, j * d - i * w, i * d + j * w, j * d + i * w, 1.2 * u); } }
  if (!dm) { ctx.font = 'bold ' + Math.round(9 * u + 2) + 'px ' + FONT; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = ink; for (const n of [2, 4]) ctx.fillText(n, x + 11 * u, y + n * s * 0.5); }
  const rd = '#ff3b30'; ctx.shadowColor = 'rgba(255,50,40,0.9)'; ctx.shadowBlur = 7 * u; if (dm) { ctx.strokeStyle = rd; ctx.lineWidth = 2.2 * u; ctx.lineJoin = 'miter'; ctx.beginPath(); ctx.moveTo(x - 8 * u, y + 9 * u); ctx.lineTo(x, y); ctx.lineTo(x + 8 * u, y + 9 * u); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, 30 * u, -2.7, -0.44); ctx.stroke(); } else { ctx.fillStyle = rd; ctx.beginPath(); ctx.arc(x, y, Math.max(1.6, 2.2 * u), 0, TAU); ctx.fill(); }
  ctx.restore();
}
