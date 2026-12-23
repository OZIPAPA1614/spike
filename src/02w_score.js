/* =====================================================================
   02w · HİKÂYE MÜZİKLERİ (özgün, tamamen sentezlenmiş; hoparlörden değil doğrudan çalar, MÜZİK ses ayarına uyar)
   · SCORE.want(): duruma göre parça → 'boss' CERRAH dövüşü (146 BPM, re minör: yaylı ostinato, taiko, korno ezgisi; her evrede yeni katman,
     3. evrede koro + bir ton yukarı + hızlanır; sersemleyince ritim susar) · 'bosse' patron ölürken (re majöre çözülen dev akor) · 'calm' adamın
     yüzü ve geçit · 'home' Dünya'ya dönüş (72 BPM, piyano + sıcak yaylılar, sahne ilerledikçe dolar) · 'fin' "SON" yazısı: ritim durur,
     akorlar uzar (Si♭ → Do → Re; son akor ~13 sn tınlar), koro, korno, timpani, çanlar.
   · Parçalar birbirine yumuşak geçer (her parçanın kendi veri yolu: bus). Bu çalarken doğuş hoparlörü (MUS) susar; YouTube çalıyorsa ikisi de.
   · Notalar MIDI; ezgiler ölçü başına [başlangıç (sekizlik), nota, uzunluk (sekizlik)].
   ===================================================================== */
const SCORE = {
  n: null, cur: '', bus: null, step: 0, nextT: 0, t0: 0, bpm: 146, lv: 0, br: 0,
  BOSS: {
    // A: re minör yürüyüş · B: açılan bölüm — [bas, akor]
    ch: [[38, [57, 62, 65]], [38, [57, 62, 65]], [34, [58, 62, 65]], [36, [55, 60, 64]], [43, [55, 58, 62]], [38, [57, 62, 65]], [34, [58, 62, 65]], [33, [57, 61, 64]],
      [38, [57, 62, 65]], [41, [57, 60, 65]], [36, [55, 60, 64]], [43, [58, 62, 67]], [34, [58, 62, 65]], [41, [57, 60, 65]], [33, [57, 61, 64]], [33, [57, 61, 64]]],
    ml: [[[0, 62, 3], [3, 69, 3], [6, 67, 1], [7, 65, 1]], [[0, 69, 6], [6, 65, 1], [7, 67, 1]], [[0, 70, 3], [3, 69, 3], [6, 67, 2]], [[0, 72, 5], [5, 70, 1], [6, 69, 1], [7, 67, 1]],
      [[0, 70, 3], [3, 69, 1], [4, 67, 2], [6, 70, 2]], [[0, 69, 4], [4, 65, 2], [6, 62, 2]], [[0, 65, 3], [3, 67, 1], [4, 69, 2], [6, 70, 2]], [[0, 69, 4], [4, 73, 4]],
      [[0, 74, 4], [4, 77, 3], [7, 76, 1]], [[0, 77, 4], [4, 72, 4]], [[0, 76, 3], [3, 74, 1], [4, 72, 4]], [[0, 74, 4], [4, 70, 2], [6, 72, 2]],
      [[0, 74, 3], [3, 72, 1], [4, 70, 2], [6, 74, 2]], [[0, 72, 4], [4, 69, 4]], [[0, 76, 4], [4, 73, 2], [6, 76, 2]], [[0, 81, 8]]],
    os: [0, 0, 2, 0, 1, 0, 2, 0, 3, 0, 2, 0, 1, 0, 2, 1]
  },
  HOME: {
    // Dmaj7 – Bm7 – Gmaj7 – A6: [bas, akor (yayvan)]
    ch: [[38, [57, 61, 66, 69]], [35, [57, 62, 66, 69]], [43, [59, 62, 66, 69]], [33, [57, 61, 64, 71]]],
    ml: [[[0, 78, 3], [3, 76, 1], [4, 74, 2], [6, 69, 2]], [[0, 74, 3], [3, 73, 1], [4, 71, 4]], [[0, 71, 2], [2, 74, 2], [4, 78, 3], [7, 76, 1]], [[0, 76, 6], [6, 73, 2]],
      [[0, 81, 3], [3, 78, 1], [4, 76, 2], [6, 74, 2]], [[0, 78, 4], [4, 74, 4]], [[0, 79, 2], [2, 78, 2], [4, 76, 2], [6, 74, 2]], [[0, 76, 8]]]
  },
  hz(m) { return 440 * Math.pow(2, (m + this.tp - 69) / 12); }, // tp: parçanın ton kayması (yarım ses)
  tp: 0,
  kr(...P) { for (const p of P) try { p.automationRate = 'k-rate'; } catch (e) { } }, // parametre 128 örnekte bir hesaplanır: işlemci yükü ~3'te birine iner
  build(c, dest) {
    const n = { c }; n.in = c.createGain(); n.out = c.createGain(); n.out.gain.value = 0;
    const cp = c.createDynamicsCompressor(); cp.threshold.value = -16; cp.ratio.value = 3.2; cp.attack.value = 0.006; cp.release.value = 0.2;
    n.in.connect(cp); cp.connect(n.out); n.out.connect(dest);
    // salon yankısı: 3,4 sn, koyu kuyruk
    const sr = c.sampleRate, L = Math.floor(sr * 3.4), b = c.createBuffer(2, L, sr); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let lp = 0; for (let i = 0; i < L; i++) { const q = i / L; lp += ((Math.random() * 2 - 1) - lp) * (0.75 - 0.55 * q); d[i] = lp * Math.pow(1 - q, 2.6) * (i < sr * 0.012 ? i / (sr * 0.012) : 1); } }
    n.rv = c.createConvolver(); n.rv.buffer = b; const rg = c.createGain(); rg.gain.value = 0.85; n.rv.connect(rg); rg.connect(n.in);
    const N = c.createBuffer(1, sr * 2, sr), d = N.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; n.nz = N; return n;
  },
  /* ---- çalgılar: b = parçanın veri yolu {d kuru, r yankılı} ---- */
  mkBus(n, t, v) { const c = n.c, b = { c, n, g: c.createGain(), d: c.createGain(), r: c.createGain() }; b.g.gain.setValueAtTime(v === undefined ? 1 : v, t); b.r.gain.value = 0.34; b.d.connect(b.g); b.d.connect(b.r); b.g.connect(n.in); b.rg = c.createGain(); b.rg.gain.setValueAtTime(1, t); b.r.connect(b.rg); b.rg.connect(n.rv); return b; },
  pan(b, p) { const c = b.c; if (!p || !c.createStereoPanner) return b.d; const q = c.createStereoPanner(); q.pan.value = p; q.connect(b.d); return q; },
  o(b, ty, f, t, d, out, det) { const o = b.c.createOscillator(); this.kr(o.frequency, o.detune); o.type = ty; o.frequency.setValueAtTime(f, t); if (det) o.detune.value = det; o.connect(out); o.start(t); o.stop(t + d + 0.03); return o; },
  ad(b, t, a, v, hold, r) { const g = b.c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setValueAtTime(v, t + Math.max(a, hold)); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(a, hold) + r); return g; },
  lpf(b, f, q) { const l = b.c.createBiquadFilter(); this.kr(l.frequency, l.Q, l.detune, l.gain); l.type = 'lowpass'; l.frequency.value = f; l.Q.value = q || 0.6; return l; },
  noise(b, t, d, ty, f0, f1, v, q, at) { const c = b.c, s = c.createBufferSource(), f = c.createBiquadFilter(); this.kr(f.frequency, f.Q, f.detune, f.gain); s.buffer = b.n.nz; s.loop = true; f.type = ty; f.Q.value = q || 0.7; f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + d); const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + (at || 0.003)); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(f); f.connect(g); g.connect(b.d); s.start(t, Math.random()); s.stop(t + d + 0.03); },
  /* yaylılar: uzun akor */
  str(b, t, L, d, v, a, cut, rel) { const V = IS_TOUCH ? [-8, 8] : [-10, 1, 9], lp = this.lpf(b, cut || 2200), g = this.ad(b, t, a || 0.25, v, d, rel || 0.5); lp.connect(g); g.connect(b.d); for (const m of L) for (const q of V) this.o(b, 'sawtooth', this.hz(m), t, d + (rel || 0.5), lp, q + (m % 3) * 2); },
  /* kısa yaylı vuruşu (ostinato) */
  spic(b, t, m, v, p) { const f = this.lpf(b, 3200, 1.4); f.frequency.setValueAtTime(3400, t); f.frequency.exponentialRampToValueAtTime(700, t + 0.13); const g = this.ad(b, t, 0.006, v, 0.03, 0.12); f.connect(g); g.connect(this.pan(b, p)); this.o(b, 'sawtooth', this.hz(m), t, 0.16, f, -6); this.o(b, 'sawtooth', this.hz(m), t, 0.16, f, 7); },
  /* korno / trompet: açılan süzgeç */
  brass(b, t, m, d, v, br) { const f = this.lpf(b, 500, 1.1), k = br || 1; f.frequency.setValueAtTime(420, t); f.frequency.exponentialRampToValueAtTime(2700 * k, t + 0.07); f.frequency.exponentialRampToValueAtTime(1500 * k, t + Math.max(0.12, d)); const g = this.ad(b, t, 0.03, v, d * 0.86, 0.16); f.connect(g); g.connect(b.d); for (const q of [-7, 6]) this.o(b, 'sawtooth', this.hz(m), t, d + 0.1, f, q); this.o(b, 'square', this.hz(m - 12), t, d + 0.1, f, 2); },
  /* koro "a": testere → üç biçimlendirici süzgeç, titreşim */
  choir(b, t, L, d, v, a, rel) {
    const c = b.c, g = this.ad(b, t, a || 0.3, v, d, rel || 0.7), x = c.createGain(), lf = c.createOscillator(), lg = c.createGain(); lf.frequency.value = 5.1; lg.gain.value = 16; lf.connect(lg); lf.start(t); lf.stop(t + d + (rel || 0.7)); g.connect(b.d); g.connect(b.r);
    for (const [f0, q, k] of [[720, 5, 1], [1180, 7, 0.55], [2850, 9, 0.22]]) { const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = f0; f.Q.value = q; const y = c.createGain(); y.gain.value = k * 2.4; x.connect(f); f.connect(y); y.connect(g); }
    for (const m of L) for (const q of IS_TOUCH ? [0] : [-12, 11]) { const o = this.o(b, 'sawtooth', this.hz(m), t, d + (rel || 0.7), x, q); lg.connect(o.detune); }
  },
  bass(b, t, m, d, v) { const f = this.lpf(b, 420, 2), g = this.ad(b, t, 0.01, v, d * 0.8, 0.12); f.connect(g); g.connect(b.d); this.o(b, 'sawtooth', this.hz(m), t, d, f, 3); this.o(b, 'sine', this.hz(m - (m > 35 ? 12 : 0)), t, d, g); },
  taiko(b, t, v, hi) { const c = b.c, o = c.createOscillator(), f = hi ? 150 : 96, g = this.ad(b, t, 0.003, v, 0.02, hi ? 0.3 : 0.62); o.frequency.setValueAtTime(f * 1.9, t); o.frequency.exponentialRampToValueAtTime(f * 0.5, t + (hi ? 0.1 : 0.2)); o.connect(g); g.connect(b.d); o.start(t); o.stop(t + 0.8); this.noise(b, t, hi ? 0.07 : 0.11, 'lowpass', 1500, 260, v * 0.75, 0.8); },
  timp(b, t, m, v, d) { const g = this.ad(b, t, 0.004, v, 0.02, d || 1.2); g.connect(b.d); const o = this.o(b, 'sine', this.hz(m) * 1.06, t, d || 1.2, g); o.frequency.exponentialRampToValueAtTime(this.hz(m), t + 0.07); const h = this.ad(b, t, 0.003, v * 0.35, 0.01, 0.4); h.connect(b.d); this.o(b, 'sine', this.hz(m) * 1.5, t, 0.5, h); this.noise(b, t, 0.05, 'lowpass', 900, 300, v * 0.4, 0.7); },
  roll(b, t, m, d, v0, v1) { const N = Math.round(d * 15); for (let i = 0; i < N; i++) this.timp(b, t + i / N * d, m, lerp(v0, v1, i / N), 0.4); },
  sn(b, t, v) { this.noise(b, t, 0.16, 'bandpass', 1900, 1100, v, 0.6); this.noise(b, t, 0.05, 'highpass', 4200, 0, v * 0.6); const g = this.ad(b, t, 0.002, v * 0.5, 0.01, 0.09); g.connect(b.d); this.o(b, 'triangle', 196, t, 0.1, g); },
  cym(b, t, v, d) { this.noise(b, t, d || 2.6, 'highpass', 5200, 3400, v, 0.5); this.noise(b, t, 0.4, 'bandpass', 3000, 1500, v * 0.6, 0.6); },
  swell(b, t, d, v) { this.noise(b, t, d + 0.06, 'highpass', 2600, 6200, v, 0.5, d); },
  bell(b, t, m, v, d) { for (const [k, a, q] of [[1, 1, 1], [2.76, 0.35, 0.5], [5.4, 0.14, 0.25]]) { const g = this.ad(b, t, 0.003, v * a, 0.01, (d || 2.4) * q); g.connect(b.d); g.connect(b.r); this.o(b, 'sine', this.hz(m) * k, t, (d || 2.4) * q, g); } },
  /* piyano: sönen üst sesler + tokmak */
  pno(b, t, m, v, d) { const f = this.lpf(b, Math.min(5200, 900 + this.hz(m) * 4)), P = this.pan(b, clamp((m - 66) / 60, -0.4, 0.4)); f.connect(P); for (const [k, a, q] of [[1, 1, 1], [2.002, 0.42, 0.62], [3.006, 0.18, 0.4], [4.02, 0.1, 0.28]]) { const g = this.ad(b, t, 0.004, v * a, 0.01, d * q); g.connect(f); this.o(b, 'sine', this.hz(m) * k, t, d * q, g); } this.noise(b, t, 0.025, 'bandpass', 1400, 700, v * 0.14, 0.9); },
  flute(b, t, m, d, v) { const c = b.c, g = this.ad(b, t, 0.09, v, d * 0.85, 0.28), lf = c.createOscillator(), lg = c.createGain(); g.connect(b.d); g.connect(b.r); lf.frequency.value = 4.6; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(9, t + Math.min(0.5, d)); lf.connect(lg); lf.start(t); lf.stop(t + d + 0.35); for (const [k, a] of [[1, 1], [2, 0.16], [3, 0.05]]) { const h = c.createGain(); h.gain.value = a; h.connect(g); const o = this.o(b, 'sine', this.hz(m) * k, t, d + 0.3, h); lg.connect(o.detune); } this.noise(b, t, Math.min(0.3, d), 'bandpass', this.hz(m) * 2, 0, v * 0.1, 3, 0.05); },

  /* ---------- CERRAH ---------- */
  sBoss(b, s, t) {
    const B = this.BOSS, sd = 60 / this.bpm / 4, bar = Math.floor(s / 16), st = s % 16, lv = this.lv, up = lv > 2 ? 2 : 0, dur = sd * 16;
    if (bar < 3) { // iniş: alçak tınılar, yükselen timpani, koro
      if (s === 0) { this.bass(b, t, 38, dur * 3, 0.2); this.choir(b, t, [50, 57, 62], dur * 2.8, 0.05, dur * 1.8); this.str(b, t, [38, 50], dur * 2.8, 0.035, dur * 1.5, 900); this.roll(b, t + dur, 38, dur * 1.9, 0.02, 0.34); }
      if (st === 0 || st === 10) this.taiko(b, t, 0.3 + bar * 0.12); if (bar === 2 && st === 0) this.swell(b, t, dur * 0.95, 0.12); return;
    }
    const i = (bar - 3) % 16, [root, ch] = B.ch[i], A = i < 8, P = m => m + up;
    if (this.br > 0) { // sersemledi: ritim susar, koro ve tek vuruşlar
      if (st === 0) { this.choir(b, t, [50, 57, 62, 65].map(P), dur * 0.95, 0.07, 0.2); this.str(b, t, [38, 50, 57].map(P), dur * 0.95, 0.04, 0.1, 1500); this.taiko(b, t, 0.75); } if (st % 2 === 0) this.timp(b, t, P(38), 0.1 + st / 16 * 0.3, 0.35); return;
    }
    // ostinato
    { const c4 = [root + 12 < 48 ? root + 24 : root + 12, ch[0], ch[1], ch[2]], k = B.os[st], m = P(k ? c4[k] : c4[0]), ac = st % 4 === 0 ? 1 : 0.62; this.spic(b, t, m, 0.085 * ac, -0.35); if (lv > 1) this.spic(b, t, m + 12, 0.04 * ac, 0.4); }
    // bas + yaylı zemin
    if (st === 0 || st === 8 || (lv > 1 && st === 14)) this.bass(b, t, P(root), sd * (st === 14 ? 1.8 : 6.5), 0.3); if (st === 0) { this.str(b, t, ch.map(P), dur * 0.97, A ? 0.022 : 0.032, 0.08, 1900 + lv * 350, 0.25); if (lv > 1) this.choir(b, t, ch.map(m => P(m)), dur * 0.95, lv > 2 ? 0.075 : 0.05, 0.12, 0.3); }
    // vurmalılar
    if (st === 0 || st === 6 || st === 10) this.taiko(b, t, st ? 0.5 : 0.85); if (lv > 1 && (st === 3 || st === 13)) this.taiko(b, t, 0.36, 1); if (lv > 2 && st % 4 === 2) this.taiko(b, t, 0.4, 1);
    if (st === 4 || st === 12) this.sn(b, t, 0.2 + lv * 0.05); if (lv > 1 && st % 2 === 1) this.noise(b, t, 0.04, 'highpass', 7800, 0, 0.035); if (i % 8 === 7 && st >= 8) this.sn(b, t, 0.08 + (st - 8) * 0.03); if (i % (lv > 2 ? 4 : 8) === 0 && st === 0) { this.cym(b, t, 0.16); this.timp(b, t, P(38), 0.5); } if (i % 8 === 7 && st === 0) this.swell(b, t, dur * 0.97, 0.1);
    // ezgi: A korno, B yaylı + korno
    if (st % 2 === 0) for (const [p, m, l] of B.ml[i]) if (p === st / 2) { const d = l * sd * 2; if (A || lv > 1) this.brass(b, t, P(m), d, A ? 0.062 : 0.045, 0.8 + lv * 0.15); if (lv > 2 && A) this.brass(b, t, P(m) + 12, d, 0.03, 1.3); if (!A) this.str(b, t, [P(m), P(m) + 12], d, 0.04, 0.05, 3600, 0.2); if (lv > 2) this.choir(b, t, [P(m)], d, 0.05, 0.06, 0.2); }
  },
  /* patron yıkılıyor: düşen vuruşlar → re majör */
  sBossEnd(b, t) {
    const D = 4.4; this.cym(b, t, 0.2, 3); this.taiko(b, t, 1); this.brass(b, t, 50, 1.6, 0.07); this.brass(b, t, 56, 1.6, 0.05); this.str(b, t, [50, 56, 62, 65], 2.2, 0.03, 0.02, 2600, 1.2); for (let i = 1; i < 9; i++) this.taiko(b, t + i * 0.42, 0.5 - i * 0.03, i % 2);
    this.roll(b, t + 2.2, 38, D - 2.2, 0.03, 0.4); this.swell(b, t + 2.4, D - 2.4, 0.2); this.choir(b, t + 2.2, [57, 61, 64], D - 2.3, 0.07, 1.4, 0.15); this.str(b, t + 2.2, [45, 57, 61, 64], D - 2.3, 0.03, 1.4, 2400, 0.15);
    this.big(b, t + D, 38, [50, 57, 62, 66, 69], 5.5, 1); this.brass(b, t + D, 74, 3.4, 0.05, 1.2); this.bell(b, t + D, 86, 0.08, 4);
  },
  /* dev akor: yaylı + korno + koro + timpani + zil */
  big(b, t, root, L, d, v, rel) {
    rel = rel || 3; this.taiko(b, t, 0.9 * v); this.timp(b, t, root, 0.6 * v, 2); this.cym(b, t, 0.18 * v, 3.2); this.bass(b, t, root, d, 0.26 * v); this.str(b, t, L, d, 0.034 * v, 0.06, 3000, rel); this.str(b, t, L.slice(-2).map(m => m + 12), d, 0.018 * v, 0.3, 4600, rel); this.choir(b, t, L.slice(1), d, 0.085 * v, 0.15, rel);
    for (const m of [L[0], L[1], L[3] || L[2]]) this.brass(b, t, m, Math.min(d, 3.6), 0.042 * v, 1);
  },
  /* ---------- SAKİN: adamın yüzü, geçit ---------- */
  sCalm(b, s, t) {
    const H = this.HOME, sd = 60 / this.bpm / 4, bar = Math.floor(s / 16), st = s % 16, [root, ch] = H.ch[bar % 4], dur = sd * 16;
    if (st === 0) { this.str(b, t, [root + 12].concat(ch.slice(0, 3)), dur, 0.018, 1.2, 1100, 1.4); this.pno(b, t, root + 12, 0.1, 4); } if (st === 4 || st === 10) this.pno(b, t, ch[st === 4 ? 1 : 3] + 12, 0.07, 3.4); if (bar % 4 === 3 && st === 8) this.bell(b, t, 81, 0.02, 3);
  },
  /* ---------- DÜNYA'YA DÖNÜŞ ---------- */
  sHome(b, s, t) {
    const H = this.HOME, sd = 60 / this.bpm / 4, bar = Math.floor(s / 16), st = s % 16, [root, ch] = H.ch[bar % 4], dur = sd * 16, lv = this.lv; // lv 0 ışıklar sönerken · 1 uzay · 2 Dünya
    if (st === 0) { this.str(b, t, ch, dur, 0.014 + lv * 0.004, 1.1, 1000 + lv * 350, 1.5); if (lv) { this.bass(b, t, root + (root < 36 ? 12 : 0), dur * 0.92, 0.1); } if (lv > 1) this.choir(b, t, ch.slice(1), dur, 0.02, 1.2, 1.2); }
    { const A = [root + 12, ch[0], ch[1], ch[2], ch[3], ch[2], ch[1], ch[0]]; if (st % 2 === 0) this.pno(b, t + (st % 4 ? 0.012 : 0), A[st / 2] + (st === 8 ? 12 : 0), (st === 0 ? 0.13 : 0.075) * (0.85 + 0.3 * Math.random()), 2.8); } // yumuşak kırık akor
    if (lv && st === 12 && bar % 2) this.bell(b, t, ch[3] + 12, 0.022, 3.2);
    if (lv) { if (st === 0 || st === 10) this.taiko(b, t, 0.11); if (st % 4 === 2) this.noise(b, t, 0.09, 'highpass', 6500, 0, 0.012, 0.6, 0.03); if (st === 8) this.noise(b, t, 0.16, 'bandpass', 2300, 1500, 0.018, 0.8, 0.02); } // fırça
    if (st % 2 === 0 && (lv > 1 || (lv && bar % 4 > 1))) for (const [p, m, l] of H.ml[bar % 8]) if (p === st / 2) { const d = l * sd * 2; this.flute(b, t, m, d, lv > 1 ? 0.06 : 0.04); if (lv > 1) this.str(b, t, [m - 12], d, 0.02, 0.14, 2600, 0.5); }
  },
  /* ---------- "SON": ritim durur, akorlar uzar ---------- */
  sFin(b, t) {
    const C = [[0.12, 34, [50, 58, 62, 65, 70], 2.7], [3, 36, [52, 55, 60, 64, 72], 3.1], [6.5, 38, [50, 57, 62, 67, 74], 2.3]]; // Si♭ · Do · Re(sus4)
    this.swell(b, t, 0.12, 0.1); C.forEach(([q, r, L, d], i) => { this.big(b, t + q, r, L, d, 0.85 + i * 0.12, 0.45); this.swell(b, t + q + d - 1, 1.15, 0.09 + i * 0.05); this.roll(b, t + q + d - 1.1, r, 1.2, 0.02, 0.22 + i * 0.08); });
    for (const [q, m, d] of [[0.12, 74, 1.5], [1.65, 77, 1.2], [3, 76, 1.7], [4.75, 79, 1.5], [6.5, 81, 2.2]]) { this.brass(b, t + q, m, d, 0.06, 1.2); this.str(b, t + q, [m, m + 12], d, 0.028, 0.08, 4200, 0.4); } // son ezgi
    const E = t + 8.9; this.big(b, E, 38, [50, 57, 62, 66, 74], 9, 1.15, 5.5); this.brass(b, E, 78, 4.2, 0.055, 1.25); this.choir(b, E, [66, 69, 74, 78], 9, 0.06, 0.4, 5); this.str(b, E + 0.1, [78, 81, 86], 9, 0.014, 1.6, 5200, 5.5);
    [62, 66, 69, 74, 78, 81, 86, 90].forEach((m, i) => this.bell(b, E + 0.12 + i * 0.16, m, 0.045, 5)); this.roll(b, E + 2.6, 38, 2.6, 0.03, 0.34); this.swell(b, E + 3, 2.2, 0.14); this.taiko(b, E + 5.3, 1); this.timp(b, E + 5.3, 26, 0.6, 3.4); this.cym(b, E + 5.3, 0.17, 5); [74, 81, 86, 93].forEach((m, i) => this.bell(b, E + 5.4 + i * 0.3, m, 0.03, 5));
  },

  /* dans: SON ŞARKI'nın sonu — dört notalık ezgi (03t Q_NOTE: re, fa♯, la, re) nakaratta */
  sDance(b, s, t) {
    const sd = 60 / this.bpm / 4, bar = Math.floor(s / 16), st = s % 16, [root, ch] = [[38, [62, 66, 69]], [33, [61, 64, 69]], [35, [62, 66, 71]], [31, [59, 62, 67]]][bar % 4], full = bar > 1;
    if (st % 4 === 0 && (bar || st > 3)) { this.taiko(b, t, 0.75); this.noise(b, t, 0.02, 'highpass', 3000, 0, 0.1, 0.7); } if (full && st % 8 === 4) this.sn(b, t, 0.3); if (st % 4 === 2) this.noise(b, t, 0.06, 'highpass', 7200, 0, 0.09, 0.7, 0.02); if (full && st % 2) this.noise(b, t, 0.03, 'highpass', 8200, 0, 0.035, 0.7, 0.01);
    if (st % 4 === 2) this.bass(b, t, root, sd * 2, 0.3); if (st === 0) { this.str(b, t, ch, sd * 16, 0.022, 0.1, 1900 + 300 * Math.min(4, bar), 0.4); if (bar > 3) this.choir(b, t, ch, sd * 15, 0.04, 0.3, 0.4); }
    if ([0, 3, 6, 10, 12].includes(st)) ch.forEach(m => this.pno(b, t, m + 12, 0.05, 0.5)); const ml = [[74, 0, 3], [78, 3, 3], [81, 6, 4], [86, 10, 5]]; if (full) for (const [m, p, l] of ml) if (p === st) { this.bell(b, t, m + (bar % 4 === 3 ? -2 : 0), 0.06, 1.2); this.flute(b, t, m + (bar % 4 === 3 ? -2 : 0), l * sd, 0.07); if (bar > 5) this.brass(b, t, m - 12, l * sd, 0.05, 1.1); } if (bar % 4 === 3 && st === 8) this.swell(b, t, sd * 8, 0.07);
  },

  /* ---------- ANA MENÜ: "NOVA" — dört bölüm, 32 ölçüde bir döner: sis → ezgi → ritim → nefes ---------- */
  MENU: {
    ch: [[38, [57, 60, 64, 69]], [34, [58, 62, 65, 69]], [41, [57, 60, 64, 67]], [36, [55, 60, 64, 67]], [38, [57, 60, 64, 69]], [34, [58, 62, 65, 69]], [43, [58, 62, 65, 70]], [33, [57, 62, 64, 69]]], // rem9 · si♭7 · fa7 · do · rem9 · si♭7 · solm7 · la4
    ml: [[[0, 74, 3], [3, 77, 1], [4, 76, 2], [6, 69, 2]], [[0, 74, 6], [6, 72, 2]], [[0, 72, 3], [3, 76, 1], [4, 77, 2], [6, 81, 2]], [[0, 79, 8]], [[0, 81, 3], [3, 84, 1], [4, 81, 2], [6, 77, 2]], [[0, 77, 5], [5, 76, 1], [6, 74, 2]], [[0, 74, 2], [2, 77, 2], [4, 82, 3], [7, 81, 1]], [[0, 76, 4], [4, 73, 4]]]
  },
  sMenu(b, s, t) {
    const M = this.MENU, sd = 60 / this.bpm / 4, bar = Math.floor(s / 16), st = s % 16, c = bar % 32, [root, ch] = M.ch[bar % 8], dur = sd * 16, sec = c >> 3, mel = sec === 1 || sec === 2;
    if (st === 0) { this.str(b, t, [root + 12, ...ch.slice(0, 3)], dur, sec === 2 ? 0.02 : 0.016, 1.1, sec === 3 ? 900 : 1300, 1.5); if (sec) this.bass(b, t, root, dur * 0.9, sec === 2 ? 0.16 : 0.1); if (sec === 3 || c === 0) this.choir(b, t, ch.slice(1), dur * 0.9, 0.022, 1.4, 1.4); }
    if (st % 2 === 0) { const A = [ch[0], ch[2], ch[3], ch[1] + 12, ch[3], ch[2], ch[1] + 12, ch[3]], i = st / 2; if (sec !== 3 || i % 2 === 0) this.pno(b, t + (i % 2 ? 0.014 : 0), A[i] + (sec === 2 && i === 4 ? 12 : 0), (i ? 0.045 : 0.075) * (0.8 + 0.4 * Math.random()), 2.2); } // kırık akor
    if (sec === 2) { if (st === 0 || st === 10) this.taiko(b, t, st ? 0.2 : 0.32); if (st === 4 || st === 12) this.noise(b, t, 0.15, 'bandpass', 2100, 1300, 0.05, 0.7); if (st % 2 === 0) this.noise(b, t, 0.035, 'highpass', 7600, 0, st % 4 ? 0.02 : 0.011, 0.6); } else if (sec === 1 && st % 4 === 2) this.noise(b, t, 0.05, 'highpass', 7000, 0, 0.011, 0.6, 0.02);
    if (mel && st % 2 === 0) for (const [p, m, l] of M.ml[bar % 8]) if (p === st / 2) { const d = l * sd * 2; if (sec === 1) this.flute(b, t, m, d, 0.035); else { this.str(b, t, [m, m - 12], d, 0.02, 0.1, 3200, 0.5); this.bell(b, t, m + 12, 0.014, 2); } }
    if (c % 8 === 7 && st === 8 && sec < 3) this.swell(b, t, sd * 8, 0.03); if (st === 0 && (c === 16 || c === 24)) this.cym(b, t, 0.05, 3); if (sec === 3 && st === 8 && bar % 2) this.bell(b, t, ch[3] + 12, 0.025, 4);
  },

  /* ---------- HİKÂYE 2 ---------- */
  /* karanlık merdiven, depo, maketler: uğultu, uzak piyano, metal sesleri */
  sDeep(b, s, t) {
    const sd = 60 / this.bpm / 4, bar = Math.floor(s / 16), st = s % 16, dur = sd * 16, R = [36, 36, 32, 34][bar % 4], lv = this.lv; if (st === 0) { this.str(b, t, [R, R + 7, R + 12], dur, 0.017, 1.6, 520, 1.8); const g = this.ad(b, t, 1, 0.14, dur * 0.8, 1); g.connect(b.d); this.o(b, 'sine', this.hz(R), t, dur, g); }
    if (st === 4 && bar % 2 === 0) { this.pno(b, t, [72, 75, 67, 74][(bar >> 1) % 4], 0.07, 4); this.pno(b, t + sd * 3, [71, 74, 68, 70][(bar >> 1) % 4], 0.05, 4); } if (bar % 4 === 3 && st === 8) this.bell(b, t, 49, 0.05, 5); if (bar % 3 === 1 && st === 10) this.noise(b, t, 2.6, 'bandpass', 320, 900, 0.022, 4, 1.3); if (lv > 0 && (st === 0 || st === 3)) this.taiko(b, t, st ? 0.1 : 0.16); if (lv > 1 && bar % 2 && st === 0) this.choir(b, t, [60, 63, 67], dur * 0.9, 0.018, 1.8, 1.4);
  },
  CLOCK: { ch: [[36, [60, 63, 67]], [32, [60, 63, 68]], [41, [60, 65, 68]], [31, [59, 62, 67]], [36, [60, 63, 67]], [39, [58, 63, 67]], [32, [60, 63, 68]], [31, [59, 62, 67]]],
    ml: [[[0, 72, 3], [3, 75, 1], [4, 79, 4]], [[0, 80, 3], [3, 79, 1], [4, 75, 4]], [[0, 77, 3], [3, 75, 1], [4, 72, 2], [6, 77, 2]], [[0, 74, 4], [4, 71, 4]], [[0, 79, 3], [3, 84, 1], [4, 82, 2], [6, 79, 2]], [[0, 82, 3], [3, 79, 1], [4, 75, 4]], [[0, 80, 2], [2, 79, 2], [4, 77, 2], [6, 75, 2]], [[0, 74, 4], [4, 79, 4]]] },
  /* sayaç salonu: saat tıkırtısı üstünde yükselen ostinato; kontrol noktalarında katman eklenir */
  sClock(b, s, t) {
    const B = this.CLOCK, sd = 60 / this.bpm / 4, bar = Math.floor(s / 16), st = s % 16, i = bar % 8, [root, ch] = B.ch[i], lv = this.lv, dur = sd * 16; this.noise(b, t, 0.025, 'bandpass', st % 4 ? 5200 : 3600, 0, st % 4 ? 0.05 : 0.12, 6); if (st % 8 === 0) this.bell(b, t, st ? 84 : 91, 0.025, 0.5);
    if (bar > 0) { const A = [root + 24, ch[0], ch[1], ch[2]], k = [0, 2, 1, 3, 0, 2, 1, 2][st % 8]; this.spic(b, t, A[k] + (st % 16 > 11 ? 12 : 0), st % 4 ? 0.05 : 0.08, st % 2 ? 0.35 : -0.35); } if (st === 0) { this.bass(b, t, root, dur * 0.9, 0.22); this.str(b, t, ch, dur, 0.02 + lv * 0.006, 0.1, 1700 + lv * 500, 0.3); if (lv > 0) this.choir(b, t, ch, dur * 0.95, 0.03 + lv * 0.015, 0.2, 0.3); } if (st === 0 || st === 6 || st === 11) this.taiko(b, t, st ? 0.4 : 0.7); if (lv > 0 && (st === 4 || st === 12)) this.sn(b, t, 0.16 + lv * 0.05); if (lv > 1 && st % 2) this.taiko(b, t, 0.2, 1); if (i === 7 && st === 0) this.swell(b, t, dur, 0.08); if (i === 0 && st === 0 && bar) this.cym(b, t, 0.12);
    if (bar > 1 && st % 2 === 0) for (const [p, m, l] of B.ml[i]) if (p === st / 2) { const d = l * sd * 2; this.str(b, t, [m, m - 12], d, 0.03, 0.04, 3400, 0.2); if (lv > 0) this.brass(b, t, m - 12, d, 0.05, 0.9 + lv * 0.2); if (lv > 1) this.brass(b, t, m, d, 0.035, 1.3); }
  },
  /* ---------- yürütme ---------- */
  SONG: { boss: { f: 'sBoss', bpm: 146, v: 1 }, bosse: { one: 'sBossEnd', v: 1, cut: 0.12 }, calm: { f: 'sCalm', bpm: 60, v: 0.9 }, home: { f: 'sHome', bpm: 72, v: 1.05 }, fin: { one: 'sFin', v: 1.1, cut: 0.9 },
    deep: { f: 'sDeep', bpm: 60, v: 1 }, clock: { f: 'sClock', bpm: 120, v: 1 }, calm2: { f: 'sCalm', bpm: 56, v: 0.9, tp: -2 }, home2: { f: 'sHome', bpm: 80, v: 1.05, tp: 3 }, fin2: { one: 'sFin', v: 1.1, cut: 0.9, tp: 3 },
    home3: { f: 'sHome', bpm: 88, v: 1.1, tp: 5 }, fin3: { one: 'sFin', v: 1.2, cut: 0.9, tp: 5 }, dance: { f: 'sDance', bpm: 118, v: 1.15 }, menu: { f: 'sMenu', bpm: 92, v: 0.72, cut: 1.4 } },
  /* şu an hangi parça */
  want() {
    if (!AU.ctx || !AU.enabled || G.bye || MUS.vol <= 0.001 || (typeof YTM !== 'undefined' && YTM.mu)) return '';
    if (FN.on && FN.ep) return FN.ep.s === 2 || FN.ep.s === 3 ? 'calm' : ''; // 10 YIL SONRA (08ze): müzik bir anda kesilir
    if (FN.on) { const e = (FN.r && FN.r.e) || 1; return e === 5 && FN.i < 3 ? 'dance' : (FN.i < 3 ? 'home' : 'fin') + (e === 2 || e === 4 ? '2' : e > 4 ? '3' : ''); }
    if (mmWant()) return 'menu'; // ana menü (08zh)
    if (TEL.mu && RM.on && !G.running) return TEL.mu; // telefondaki müzik (08zn)
    if (!G.running || RP.on || !gvOn()) return ''; const V = S.gv; if (V.s2) return V.st > 3 ? 'calm2' : V.st === 3 && V.fg ? 'clock' : 'deep';
    if (V.gf && V.st < 4) return V.q && V.q.ml ? '' : 'clock'; if (V.sk) return V.sk === 3 ? (V.st > 1 ? 'calm' : 'deep') : V.sk === 4 ? (V.st === 1 ? 'clock' : 'calm2') : V.st > 2 ? 'calm2' : '';
    if (V.st === 4 && V.boss) return V.boss.st === 'die' ? 'bosse' : 'boss'; return V.st > 4 ? V.st === 5 && this.cur === 'bosse' && AU.ctx.currentTime < this.t0 + 9 ? 'bosse' : 'calm' : '';
  },
  play(name) {
    const c = AU.ctx, now = c.currentTime, Q = this.SONG[name], o = this.bus; if (!this.n) this.n = this.build(c, AU.master);
    if (o) { const f = FN.ep && !Q ? 0.02 : Q && Q.cut || 0.8; for (const g of [o.g, o.rg]) { g.gain.cancelScheduledValues(now); g.gain.setValueAtTime(g.gain.value, now); g.gain.linearRampToValueAtTime(0, now + f); } setTimeout(() => { try { o.g.disconnect(); o.rg.disconnect(); o.d.disconnect(); } catch (e) { } }, f * 1000 + 400); }
    this.cur = name; this.bus = null; if (!Q) return; const b = this.bus = this.mkBus(this.n, now, Q.v); this.step = 0; this.nextT = this.t0 = now + 0.06; this.bpm = Q.bpm || 100; this.tp = Q.tp || 0; this.br = 0; this.land = 0; if (Q.one) this[Q.one](b, this.t0);
  },
  /* patron yere indi / evre değişti: sıradaki ölçüye atla, çarpışma */
  jump(bar) { if (!this.bus) return; const now = AU.ctx.currentTime; this.step = bar * 16; this.nextT = now + 0.03; this.cym(this.bus, this.nextT, 0.2); this.timp(this.bus, this.nextT, 38, 0.6); },
  /* her kare (08_ui frame → MUS.update) */
  update() {
    const w = this.want(); if (w !== this.cur) { if (!w && !this.bus) { this.cur = ''; return; } this.play(w); } if (!this.n) return;
    const c = AU.ctx, now = c.currentTime; this.n.out.gain.setTargetAtTime(MUS.vol * 1.15 * (G.paused && G.running ? 0.45 : 1), now, 0.12); if (!this.cur) return; const Q = this.SONG[this.cur]; if (!Q.f) return;
    if (TEL.mu && RM.on && !G.running) this.lv = 3; else if (this.cur === 'boss') { const B = S.gv.boss; if (B.st !== 'in' && !this.land) { this.land = 1; this.jump(3); } const br = B.st === 'stun' ? 1 : 0; if (this.br && !br) this.jump(3 + (B.ph > 2 ? 0 : 8)); else if (br && !this.br) this.jump(Math.max(3, Math.floor(this.step / 16))); this.br = br; this.lv = B.ph; this.bpm = B.ph > 2 ? 156 : Q.bpm; }
    else if (this.cur === 'home' || this.cur === 'home2' || this.cur === 'home3') this.lv = FN.i; else if (this.cur === 'deep') this.lv = S.gv.st; else if (this.cur === 'clock' && S.gv.sk) { this.lv = Math.min(2, S.gv.q ? S.gv.q.w >> 1 : 0); this.bpm = 112 + 5 * (S.gv.q ? Math.min(5, S.gv.q.w) : 0); } else if (this.cur === 'deep' && S.gv.sk) this.lv = 1; else if (this.cur === 'clock' && S.gv.gf) { this.lv = S.gv.st ? 2 : Math.min(1, S.gv.got.reduce((a, b) => a + b, 0)); this.bpm = 112 + this.lv * 8; } else if (this.cur === 'clock') { this.lv = S.gv.cp; this.bpm = 120 + S.gv.cp * 8 + (S.gv.tm < 15 ? 12 : 0); }
    if (this.nextT < now - 0.3) this.nextT = now + 0.03; // sekme arka plandaydıysa
    while (this.nextT < now + 0.2) { this[Q.f](this.bus, this.step, this.nextT); this.step++; this.nextT += 60 / this.bpm / 4; }
  }
};
