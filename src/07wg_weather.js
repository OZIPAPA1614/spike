/* =====================================================================
   07wg · HAVA DURUMU (çizim): yağmur telleri, kar taneleri, yere düşen damlalar, uçuşan yapraklar. Mantık 03ph; gök, ıslaklık, sis 07zx / 07wb.
   · Taneler WX_B'lik kutuda hazır mesh'tir; kutu kameranın çevresinde döşenir ve aşağı kayar (dikiş görünmez). Rüzgâr telleri eğer.
   ===================================================================== */
const WX_B = 640;
function wxBuild() {
  const r = GB(), s = GB(), q = (g, x, y, z, w, h, a) => { const c = Math.cos(a) * w, d = Math.sin(a) * w; gquad(g, [x - c, y, z - d], [x + c, y, z + d], [x + c, y + h, z + d], [x - c, y + h, z - d], [0, 1, 0], [1, 1, 1]); };
  for (let i = 0; i < 520; i++) { const x = _rnd(i * 1.7) * WX_B, y = _rnd(i * 3.1) * WX_B, z = _rnd(i * 7.3) * WX_B, h = 26 + 30 * _rnd(i * 2.9); q(r, x, y, z, 0.3, h, 0.4); q(r, x, y, z, 0.3, h, 1.97); }
  for (let i = 0; i < 430; i++) { const x = _rnd(i * 1.3) * WX_B, y = _rnd(i * 4.7) * WX_B, z = _rnd(i * 6.1) * WX_B, h = 1.6 + 2.2 * _rnd(i * 2.3); q(s, x, y, z, h / 2, h, 0); q(s, x, y, z, h / 2, h, 1.57); }
  mkMesh('wxR', r); mkMesh('wxS', s);
}
function wxDraw(cam, dk, t) {
  const z = rmZone(cam[0], cam[2]); if (z !== 30 || (IN.on ? IN.f <= inCount(IN.q) : twBldAt(cam[0], cam[2])) || SETTINGS.gfx === 'low' && WX.rn < 0.3 && WX.sn < 0.3) return; if (!GLX.meshes.wxR) wxBuild(); const T = twClock(), wx = Math.cos(WX.ang) * WX.wd, wz = Math.sin(WX.ang) * WX.wd, L = lerp(0.86, 0.3, dk) + WX.fl * 0.6, n = IS_TOUCH || SETTINGS.gfx === 'low' ? 0 : 1;
  const box = (m, v, sl, a, sw) => { const R = [1, 0, 0, wx * sl, 1, wz * sl, 0, 0, 1], off = (T * v) % WX_B, gx = Math.floor(cam[0] / WX_B - 0.5 + (n ? 0.5 : 0)), gz = Math.floor(cam[2] / WX_B - 0.5 + (n ? 0.5 : 0)), gy = Math.floor((cam[1] + off) / WX_B - 0.5); for (let i = -n; i <= 1; i++) for (let j = -n; j <= 1; j++) for (let k = 0; k < 2; k++) { const y = (gy + k) * WX_B - off, x = (gx + i) * WX_B + sw * Math.sin(T * 0.9), w = (gz + j) * WX_B + sw * Math.cos(T * 0.7); if (y + WX_B < 0 || !twView(x + WX_B / 2, w + WX_B / 2, WX_B * 0.75)) continue; QR(m, x + wx * sl * (y - cam[1]), y, w + wz * sl * (y - cam[1]), R, 1, 1, 1, [L, L * 1.02, L * 1.08, a], { lit: 0 }); } };
  if (WX.rn > 0.03) { box('wxR', 1500, -0.2, 0.3 * WX.rn, 0); for (let i = 0; i < 34 * (0.4 + 0.6 * n); i++) { const e = T * 2.6 + i * 0.37, c = Math.floor(e), u = e - c, a = _rnd(c * 3.1 + i) * TAU, d = 40 + 420 * Math.sqrt(_rnd(c * 1.7 + i * 5)), x = cam[0] + Math.cos(a) * d, y = cam[2] + Math.sin(a) * d; if (cyOn(x, y) && cyLand(x, y) < 0) continue; const h = rmFloor(x, y) + 2.6; if (IN.on && !inHere(x, y)) continue; QR('ring', x, h, y, RM_I3, 3 + u * 13, 1, 3 + u * 13, [L, L, L * 1.05, 0.34 * (1 - u) * WX.rn], { lit: 0 }); if (u < 0.35) QR('octa', x, h + 5 * u, y, RM_I3, 0.8, 5 * (1 - u), 0.8, [L, L, L, 0.5 * WX.rn], { lit: 0 }); } }
  if (WX.sn > 0.03) box('wxS', 95, -0.5, 0.95 * WX.sn, 26);
  // rüzgârda uçuşan yapraklar
  const nl = Math.round(clamp(WX.wd - 0.3, 0, 1) * 26 * (WX.sn > 0.5 ? 0 : 1)); for (let i = 0; i < nl; i++) { const e = T * 0.16 * (0.8 + WX.wd) + i * 0.618, c = Math.floor(e), u = e - c, a = _rnd(i * 3.7 + c) * TAU, d = 120 + 560 * _rnd(i * 1.9 + c), w = 620 * (u - 0.5), x = cam[0] + Math.cos(a) * d + Math.cos(WX.ang) * w, y = cam[2] + Math.sin(a) * d + Math.sin(WX.ang) * w, h = cam[1] - 30 + 90 * _rnd(i + c * 5) + 26 * Math.sin(T * 1.7 + i); QR('box', x, h, y, rotMat(T * 3 + i, T * 2.3 + i * 2, T * 1.7, new Array(9)), 5, 0.3, 3.2, [[0.62, 0.5, 0.18, 1], [0.42, 0.52, 0.2, 1], [0.6, 0.34, 0.15, 1]][i % 3]); }
}
