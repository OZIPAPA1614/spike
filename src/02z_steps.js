/* =====================================================================
   02z · ZEMİNE GÖRE ADIM SESİ: kum, kar, çim, orman, çakıl, asfalt, ıslak, kaya, metal, beton, karo, ahşap, halı (kodla üretilir, dosya yok)
   · stepSurf(x, y): haritanın zemini (ULT_SET[tema].floor), suya bir karodan yakınsa ıslak, kamera odası karo, STADYUM'da sahanın dışı beton.
   · stepPlay: maçtaki adım (07c footstepSounds) ve yere inme (03_game) · rmStepSnd: lobi istasyonu (03o).
   · STEP_K: bütün zeminler aynı yükseklikte duyulsun diye ölçülmüş çarpanlar (bölüm 33 denetler): duyma mesafesi zeminden zemine değişmez.
   ===================================================================== */
const STEP_K = { kum: 0.34, kar: 0.44, cim: 0.55, orman: 0.6, cakil: 0.53, asfalt: 0.83, islak: 0.38, kaya: 0.64, metal: 0.3, beton: 0.95, karo: 0.73, ahsap: 0.53, hali: 1.2 };
/* n(gecikme, süre, süzgeç, f0, f1, güç, q) gürültü · s(gecikme, süre, biçim, f0, f1, güç) ton; r: 0,86–1,14 rastgele perde (her adım biraz farklı) */
const STEP_FX = {
  kum: (n, s, r) => { n(0, 0.15, 'bandpass', 1500 * r, 620, 0.5, 0.6); n(0.035, 0.17, 'highpass', 3200 * r, 2100, 0.17, 0.5); n(0, 0.07, 'lowpass', 260, 120, 0.5, 0.8); },
  kar: (n, s, r) => { for (let i = 0; i < 6; i++) n(i * 0.021 + Math.random() * 0.008, 0.032, 'bandpass', (1900 + i * 260) * r, 1200, 0.5 - i * 0.04, 1.7); n(0, 0.16, 'bandpass', 820 * r, 420, 0.42, 0.8); },
  cim: (n, s, r) => { n(0, 0.06, 'lowpass', 300, 140, 0.7, 0.8); n(0.01, 0.13, 'bandpass', 3000 * r, 1700, 0.26, 0.7); n(0.06, 0.1, 'highpass', 4600 * r, 3200, 0.1, 0.6); },
  orman: (n, s, r) => { n(0, 0.07, 'lowpass', 280, 130, 0.7, 0.8); for (let i = 0; i < 4; i++) n(0.01 + i * 0.026 + Math.random() * 0.016, 0.03, 'bandpass', (2600 + Math.random() * 2400) * r, 1800, 0.36, 1.4); if (Math.random() < 0.22) n(0.05, 0.022, 'bandpass', 1500, 900, 0.9, 4); },
  cakil: (n, s, r) => { for (let i = 0; i < 7; i++) n(i * 0.014 + Math.random() * 0.014, 0.024, 'bandpass', (2300 + Math.random() * 2600) * r, 1700, 0.5, 3); n(0, 0.07, 'lowpass', 520, 220, 0.5, 0.9); },
  asfalt: (n, s, r) => { n(0, 0.045, 'lowpass', 900 * r, 320, 0.7, 0.9); n(0.012, 0.06, 'bandpass', 2100 * r, 1300, 0.14, 0.8); s(0, 0.05, 'sine', 130 * r, 70, 0.3); },
  islak: (n, s, r) => { n(0, 0.05, 'lowpass', 620, 260, 0.5, 0.9); n(0.012, 0.16, 'bandpass', 1300 * r, 2900, 0.42, 0.9); n(0.06, 0.15, 'highpass', 4200, 5600, 0.13, 0.6); for (let i = 0; i < 2; i++) s(0.05 + Math.random() * 0.07, 0.05, 'sine', (700 + Math.random() * 600) * r, 1500, 0.1); },
  kaya: (n, s, r) => { n(0, 0.04, 'bandpass', 1100 * r, 600, 0.8, 1); n(0.02, 0.07, 'bandpass', 2700 * r, 1700, 0.2, 1.4); n(0, 0.06, 'lowpass', 340, 160, 0.6, 0.9); if (Math.random() < 0.3) n(0.08, 0.03, 'bandpass', 3400, 2200, 0.3, 4); },
  metal: (n, s, r) => { for (const [f, g] of [[212, 0.34], [431, 0.2], [688, 0.13], [1170, 0.07], [1840, 0.04]]) s(0, 0.2 - f / 18000, 'sine', f * r, f * r * 0.985, g); n(0, 0.03, 'bandpass', 1900 * r, 900, 0.5, 1.2); },
  beton: (n, s, r) => { n(0, 0.05, 'lowpass', 720 * r, 260, 0.75, 1); s(0, 0.05, 'sine', 150 * r, 80, 0.35); n(0.02, 0.04, 'bandpass', 1800 * r, 1200, 0.1, 1); },
  karo: (n, s, r) => { n(0, 0.022, 'bandpass', 2300 * r, 1500, 0.62, 1.6); s(0, 0.05, 'triangle', 310 * r, 190, 0.26); n(0.075, 0.02, 'bandpass', 1700 * r, 1200, 0.3, 1.6); },
  ahsap: (n, s, r) => { s(0, 0.1, 'sine', 182 * r, 118, 0.6); s(0, 0.06, 'triangle', 366 * r, 250, 0.2); n(0, 0.03, 'lowpass', 1200, 500, 0.4, 1); if (Math.random() < 0.12) s(0.04, 0.16, 'sawtooth', 420 * r, 520, 0.03); },
  hali: (n, s, r) => { n(0, 0.09, 'lowpass', 300 * r, 130, 0.9, 0.7); n(0.02, 0.08, 'bandpass', 900 * r, 600, 0.12, 0.6); }
};
function stepFx(k) { return (o, t) => { const g = STEP_K[k], r = 0.86 + Math.random() * 0.28; STEP_FX[k]((d, l, f, a, b, v, q) => AU.noise(o, t + d, l, f, a, b, v * g, q), (d, l, w, a, b, v) => AU.tone(o, t + d, l, w, a, b, v * g, 0.002), r); }; }
for (const k in STEP_FX) { SFX['st_' + k] = stepFx(k); SND_CAT['st_' + k] = 's'; }
const STEP_MAT = { fayans: 'karo', izgara: 'metal', catlak: 'kaya' }; // ULT_SET'teki zemin adı → ses
/* oyuncunun bastığı zemin */
function stepSurf(x, y) {
  if (DWM) return 'beton'; if (PKMAP) return 'metal'; const m = MAPS[S && S.cfg ? S.cfg.map : 0], id = m && m.id, tx = Math.floor(x / TILE), ty = Math.floor(y / TILE); if (!id || tx < 1 || ty < 1 || tx >= MW - 1 || ty >= MH - 1) return 'beton'; if (id === 'stadyum' && !stPitch(tx, ty)) return 'beton'; if (CAMMASK[ty * MW + tx]) return 'karo';
  if (id !== 'volkan' && id !== 'hurda' && id !== 'buzul') for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (grid[(ty + j) * MW + tx + i] === T_WATER) return 'islak';
  const u = ULT_SET[id], f = u && u.floor ? u.floor[0] : 'beton'; return STEP_FX[f] ? f : STEP_MAT[f] || 'beton';
}
function stepPlay(x, y, v, own) { AU.play('st_' + stepSurf(x, y), x, y, v, own); }
/* istasyon: odanın zemini */
const RM_SURF = { 12: 'ahsap', 15: 'beton', 16: 'ahsap', 17: 'hali', 18: 'hali', 19: 'metal', 20: 'metal', 21: 'metal', 22: 'beton', 4: 'hali', 30: 'cim', 31: 'ahsap', 32: 'ahsap' };
function rmSurf(x, y) { if (x > 190000) return stepSurf(x - TWM.off, y); if (y > 1150 && twEarth(x, y)) return twSurf(x, y); return RM_SURF[rmZone(x, y)] || 'karo'; }
function rmStepSnd(p, dt, own) {
  if (!(p.spd > RM_SPD * 0.6) || p.jz > 0 || !IN.on && swIn(p.x, p.y) || p.tzf || (own && ST.run >= 0)) { p._stT = Math.min(p._stT === undefined ? 0.1 : p._stT, 0.1); return; } p._stT = (p._stT || 0) - dt; if (p._stT > 0) return; p._stT = 0.34;
  const c = AU.ctx, me = RM.me; if (!c || !AU.enabled || !me || AU.cv.s <= 0.001) return; const d = own ? 0 : Math.hypot(p.x - me.x, p.y - me.y, rmFloor(p.x, p.y) - rmFloor(me.x, me.y)); if (d > 700) return; const g = (own ? 0.35 : 0.6) / (1 + d / 190), pan = d > 8 ? clamp(Math.sin(angDiff(LOOK.yaw, Math.atan2(p.y - me.y, p.x - me.x))), -1, 1) * 0.8 : 0;
  try { SFX['st_' + rmSurf(p.x, p.y)](AU.out(g, pan, 's'), c.currentTime + 0.004); } catch (e) { }
}
