/* =====================================================================
   03ph · HAVA DURUMU + RÜZGÂR + GÜNEŞ (ev, kasaba, büyük şehir). Çizim 07wg.
   · Hava saatin işlevidir: her WX_S saniyede bir yeni hava (tohumlu), geçiş 40 sn; odadaki herkes aynı havayı görür. Deneme: window.__wx = 'yagmur' (anında).
   · WX: cl bulut 0–1 · rn yağmur · sn kar · wd rüzgâr · fg sis · th fırtına · wet ıslaklık (yağınca birikir, sonra kurur) · fl şimşek parlaması.
   · sunDir(): güneşin (gece ayın) yönü şehrin saatinden — sabah ve akşam alçak, sıcak renkli.
   ===================================================================== */
const WX_S = 280, WX_K = { acik: { cl: 0.12, wd: 0.25, i: '☀️' }, parca: { cl: 0.42, wd: 0.4, i: '⛅' }, kapali: { cl: 0.85, wd: 0.5, fg: 0.12, i: '☁️' }, yagmur: { cl: 0.95, wd: 0.7, rn: 0.75, fg: 0.3, i: '🌧️' }, firtina: { cl: 1, wd: 1.25, rn: 1, fg: 0.4, th: 1, i: '⛈️' }, sis: { cl: 0.6, wd: 0.08, fg: 1, i: '🌫️' }, kar: { cl: 0.9, wd: 0.35, sn: 1, fg: 0.45, i: '❄️' } };
const WX = { k: 'acik', cl: 0.12, rn: 0, sn: 0, wd: 0.25, fg: 0, th: 0, wet: 0, wh: 0, fl: 0, t: 0, snd: null, ang: 0.6 };
function wxAt(n) { const r = _rnd(n * 7.913 + 3.1), p = n < 1 ? 'acik' : r < 0.36 ? 'acik' : r < 0.6 ? 'parca' : r < 0.72 ? 'kapali' : r < 0.85 ? 'yagmur' : r < 0.91 ? 'firtina' : r < 0.96 ? 'sis' : 'kar'; return p; }
function wxTick(dt) {
  const T = twClock(), n = Math.floor(T / WX_S), k = window.__wx || wxAt(n), A = WX_K[k], q = window.__wx ? 1 : Math.min(1, dt / 14), F = ['cl', 'rn', 'sn', 'wd', 'fg', 'th']; if (WX.k !== k) { const o = WX.k; WX.k = k; if (o && RM.on && rmZone(RM.me.x, RM.me.y) > 29 && rmZone(RM.me.x, RM.me.y) < 33) { if (k === 'yagmur' || k === 'firtina') showMsg(null, L2('Yağmur başlıyor…', 'It is starting to rain…'), PAL.dim); else if (k === 'kar') showMsg(null, L2('Kar yağıyor!', 'It is snowing!'), PAL.white); } }
  if (!WX.t) for (const f of F) WX[f] = A[f] || 0; WX.t += dt; for (const f of F) WX[f] += ((A[f] || 0) - WX[f]) * q; WX.wet = window.__wx ? (A.rn ? 1 : 0) : clamp(WX.wet + (WX.rn > 0.15 ? dt * WX.rn / 25 : -dt / 90), 0, 1); WX.wh = window.__wx ? (A.sn ? 1 : 0) : clamp(WX.wh + (WX.sn > 0.3 ? dt / 60 : -dt / 80), 0, 1); WX.ang = 0.6 + 0.5 * Math.sin(T / 97);
  // şimşek: saatten; ses ışıktan sonra gelir
  WX.fl = 0; if (WX.th > 0.4) { const s = Math.floor(T / 7), r = _rnd(s * 3.77), a = T - s * 7 - r * 5; if (r > 0.35 && a > 0 && a < 0.5) { WX.fl = Math.max(0, 1 - a * 3) * (0.6 + 0.4 * Math.sin(a * 60)); if (WX.ls !== s) { WX.ls = s; wxThunder(0.6 + r * 2); } } }
  wxSound();
}
function wxThunder(d) { const c = AU.ctx; if (!c || !AU.enabled || !wxOut()) return; try { const o = AU.out(0.55, 0, 'f'), t = c.currentTime + d; AU.noise(o, t, 2.6, 'lowpass', 420, 50, 0.9, 0.6); AU.noise(o, t + 0.1, 0.5, 'lowpass', 1400, 200, 0.35, 0.7); AU.tone(o, t, 1.8, 'sine', 62, 28, 0.5, 0.05); } catch (e) { } }
/* dışarıda mıyım (kapalı yerde ses kısılır, damla düşmez) */
function wxOut() { const m = RM.me; if (!m || !RM.on || TWM.on && TWM.k !== 'st') return false; const z = rmZone(m.x, m.y); if (IN.on) return IN.f > inCount(IN.q); return z === 30 && !twBldAt(m.x, m.y) || z === 40; }
function wxSound() {
  const c = AU.ctx; if (!c) return; const z = RM.on && RM.me ? rmZone(RM.me.x, RM.me.y) : 0, on = AU.enabled && z > 29 && z < 33 && !HM.fly, k = wxOut() ? 1 : 0.28; if (!on) { if (WX.snd) { const s = WX.snd; WX.snd = null; try { s.a.gain.setTargetAtTime(0, c.currentTime, 0.2); s.b.gain.setTargetAtTime(0, c.currentTime, 0.2); s.x.stop(c.currentTime + 1); s.y.stop(c.currentTime + 1); } catch (e) { } } return; }
  if (!WX.snd) try { const mk = (t, f, q) => { const s = c.createBufferSource(), l = c.createBiquadFilter(), g = c.createGain(); s.buffer = AU.noiseBuf; s.loop = true; l.type = t; l.frequency.value = f; l.Q.value = q; g.gain.value = 0; s.connect(l); l.connect(g); g.connect(AU.bus('f')); s.start(0, Math.random()); return [s, g, l]; }, [x, a] = mk('highpass', 1900, 0.4), [y, b, l] = mk('bandpass', 320, 0.7); WX.snd = { x, a, y, b, l }; } catch (e) { return; }
  const T = twClock(), s = WX.snd, t = c.currentTime; s.a.gain.setTargetAtTime(0.055 * WX.rn * k, t, 0.5); s.b.gain.setTargetAtTime((0.02 + 0.05 * WX.wd * (0.6 + 0.4 * Math.sin(T * 0.7) * Math.sin(T * 0.23))) * WX.wd * k, t, 0.4); s.l.frequency.setTargetAtTime(260 + 240 * WX.wd * (0.5 + 0.5 * Math.sin(T * 0.41)), t, 0.5);
}
/* güneş: yön (yerden ışığa), renk, güç; gece ay */
function sunDir() { const h = tdHour(), d = h > 5.6 && h < 20.6, u = d ? (h - 5.6) / 15 : ((h + 24 - 20.6) % 24) / 9, a = u * Math.PI, el = Math.max(0.09, Math.sin(a) * (d ? 0.95 : 0.8)), x = Math.cos(a) * 0.92, z = 0.42; const l = Math.hypot(x, el, z); return { d: [x / l, el / l, z / l], day: d, e: el / l }; }
Object.assign(L10N.fr, { 'Yağmur başlıyor…': 'Il commence à pleuvoir…', 'Kar yağıyor!': 'Il neige !' }); Object.assign(L10N.es, { 'Yağmur başlıyor…': 'Empieza a llover…', 'Kar yağıyor!': '¡Está nevando!' }); Object.assign(L10N.ru, { 'Yağmur başlıyor…': 'Начинается дождь…', 'Kar yağıyor!': 'Идёт снег!' }); Object.assign(L10N.zh, { 'Yağmur başlıyor…': '开始下雨了……', 'Kar yağıyor!': '下雪了！' });
