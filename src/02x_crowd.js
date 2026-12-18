/* =====================================================================
   02x · TRİBÜN (STADYUM, 01h): hoparlör yok; oyunun üç parçasını seyirci bağırarak söylemeye çalışır. Bütün sesler kodla üretilir.
   · KORO: 'la', 'na', 'o', 'no', 'va', 'hey' heceleri bir kez hesaplanır (CR_V: ~40 kişilik grup; her ses testere dalgası → ünlünün formantları,
     kendi akordu, titremesi, nota başında aşağıdan kayması, gecikmesi). Nota = en yakın tampon, çalma hızıyla perdeye getirilir.
   · ŞARKI: melodi MUS.TRACKS'ten (aynı raunt = aynı parça), 104–112 vuruş, samba davulları: 4 ölçü LA LA, 4 ölçü OOO, 4 ölçü "NO–VA!" (iki yaka karşılıklı),
     4 ölçü "HEY! HEY!" + davul rulosu; her turda ton yükselir. Dört tribün ayrı söyler: geç girer, akordu kayar, arada yanlış nota basar, bazen sözü unutur.
   · TEPKİ (event): raunt başlarken yükselen "OOOO" + düdük + korna, öldürmede bağırış (seninki daha büyük, üst üste olunca korna), bomba kurulunca hızlanan alkış
     ve "HEY!", raunt sonunda gol sesi + korna + ıslıklar + Meksika dalgası; 1 kişi kalınca tribün nefesini tutar (ayak sesleri duyulsun).
   · Yere göre: yakın tribün daha yüksek, sağ / sol; tünellerde boğuk. Şarkı MÜZİK, uğultu ve tepkiler EFEKT sesine uyar; YouTube çalarken şarkı susar.
   Görüntü (07zs) vis() ile aynı vuruşu kullanır; ses yoksa da çalışır.
   ===================================================================== */
const CR_V = { // [başlangıç formantları, hedef formantlar, kazançlar, başta kısıklık, kayma]
  la: [[380, 1150, 2700], [880, 1320, 2700, 3550], [1, 0.9, 0.62, 0.42], 0.3], na: [[270, 1050, 2200], [860, 1290, 2650, 3500], [1, 0.9, 0.58, 0.4], 0.22], o: [[430, 800, 2500], [540, 930, 2600, 3350], [1, 0.8, 0.4, 0.28], 0.75],
  no: [[260, 950, 2200], [550, 940, 2600, 3350], [1, 0.8, 0.42, 0.3], 0.18], va: [[320, 900, 2200], [880, 1320, 2650, 3500], [1, 0.95, 0.65, 0.45], 0.2], hey: [[600, 1750, 2500], [540, 1950, 2650, 3550], [1, 0.8, 0.5, 0.25], 0.5, -5], a: [[700, 1150, 2500], [900, 1350, 2700, 3600], [1, 0.85, 0.5, 0.3], 0.6]
};
const CR_ANCH = [59, 64, 69, 73], CR_KEY = [0, 2, 3], CR_TP = [-12, -15, -11]; // tampon perdeleri (MIDI) · parçaların insan sesine aktarımı
const CROWD = {
  n: null, buf: {}, q: null, on: false, bpm: 104, key: 0, rise: 0, step: 0, nextT: 0, t0: 0, tr: 0, en: 0.3, up: 0, wv: -99, hush: 0, ly: [], lyT: 0, cnt: { note: 0, clap: 0, boo: 0, wrong: 0, ev: 0 }, st: [], pl: 0, ph: '',
  hz(m) { return 440 * Math.pow(2, (m - 69) / 12); },
  /* ---------- sentez ---------- */
  /* bir hecenin koro tamponu: kind (CR_V), midi perde (kadın / çocuk; erkekler bir oktav alt), dur sn, N ses, spread: rastgele perdeler (uğultu) */
  voices(c, kind, midi, dur, N, spread) {
    const sr = 24000, L = Math.floor(sr * dur), b = c.createBuffer(2, L, sr), oL = b.getChannelData(0), oR = b.getChannelData(1), V = CR_V[kind], G = [[0.94, -0.75], [1, 0.3], [1.08, -0.2], [1.17, 0.8]], rn = () => Math.random() + Math.random() + Math.random() - 1.5;
    for (let g = 0; g < 4; g++) {
      const src = new Float32Array(L), n = Math.max(1, Math.round(N / 4)); if (N === 1 && g) break;
      for (let v = 0; v < n; v++) {
        const man = g < 2 || (g === 2 && v % 2), m0 = spread ? 50 + Math.random() * 22 : midi - (man ? 12 : 0) + rn() * 0.42, on = N === 1 ? 0 : Math.floor(Math.random() * 0.05 * sr), sc = -(0.6 + Math.random() * 2.2), sl = 0.05 + Math.random() * 0.09, vr = 4.6 + Math.random() * 1.6, vd = 0.12 + Math.random() * 0.22, dr = rn() * 0.5, fall = V[4] || 0, at = 0.012 + Math.random() * 0.02, am = 0.6 + Math.random() * 0.7, tp = Math.random() * 6; let p = Math.random(), f = 0;
        for (let i = on, k = 0; i < L; i++, k++) {
          if ((k & 31) === 0) { const t = k / sr; f = this.hz(m0 + sc * Math.exp(-t / sl) + Math.sin(TAU * vr * t + tp) * vd * Math.min(1, t * 3) + dr * t + (fall ? fall * Math.max(0, t - 0.16) / 0.5 : 0)) / sr; }
          p += f; if (p >= 1) p -= 1; let s = 1 - 2 * p; if (p < f) { const x = p / f; s -= 1 - (x + x - x * x); } else if (p > 1 - f) { const x = (p - 1) / f; s += x * x + x + x + 1; } // testere (polyBLEP)
          const t = k / sr; src[i] += (s + (Math.random() - 0.5) * 0.25) * am * Math.min(1, t / at);
        }
      }
      // formant süzgeçleri (paralel), ilk 110 ms başlangıçtan hedefe kayar
      const [k, pan] = G[g], F = V[1].length, y1 = new Float64Array(F), y2 = new Float64Array(F), A = new Float64Array(F), B = new Float64Array(F), C = new Float64Array(F), bw = [95, 120, 170, 260], lg = Math.cos((pan + 1) * Math.PI / 4), rg = Math.sin((pan + 1) * Math.PI / 4), dl = g * 190;
      for (let i = 0; i < L; i++) {
        if ((i & 63) === 0) { const t = i / sr, u = clamp((t - 0.02) / 0.1, 0, 1), e = u * u * (3 - 2 * u); for (let j = 0; j < F; j++) { const f0 = V[0][j] || V[1][j], fr = (f0 + (V[1][j] - f0) * e) * k, r = Math.exp(-Math.PI * bw[j] * (spread ? 1.6 : 1) / sr); B[j] = 2 * r * Math.cos(TAU * fr / sr); C[j] = -r * r; A[j] = (1 - r) * V[2][j] * (j & 1 ? -1 : 1); } }
        let o = 0; const x = src[i]; for (let j = 0; j < F; j++) { const y = A[j] * x + B[j] * y1[j] + C[j] * y2[j]; y2[j] = y1[j]; y1[j] = y; o += y; }
        const t = i / sr; o *= V[3] + (1 - V[3]) * clamp((t - 0.03) / 0.07, 0, 1); if (i + dl < L) { oL[i + dl] += o * lg; oR[i + dl] += o * rg; }
      }
    }
    return this.norm(b, spread ? 0 : 0.06);
  },
  norm(b, fade) { let m = 1e-6; for (let ch = 0; ch < b.numberOfChannels; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (a > m) m = a; } } const F = Math.floor((fade || 0) * b.sampleRate); for (let ch = 0; ch < b.numberOfChannels; ch++) { const d = b.getChannelData(ch), L = d.length; for (let i = 0; i < L; i++) { d[i] *= 0.9 / m; if (F && i > L - F) d[i] *= (L - i) / F; } } return b; },
  /* uzak kalabalık uğultusu (dikişsiz döngü): süzülmüş gürültü + konuşma ritminde dalgalanma */
  bed(c) {
    const sr = 24000, L = sr * 5, b = c.createBuffer(2, L, sr), X = sr >> 1; for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch), t = new Float32Array(L + X); for (const [f, bw, g] of [[260, 160, 0.9], [520, 190, 1], [1050, 300, 0.6], [2300, 700, 0.22]]) { const r = Math.exp(-Math.PI * bw / sr), B = 2 * r * Math.cos(TAU * f / sr), C = -r * r, ph = [0, 1, 2, 3].map(() => [0.7 + Math.random() * 5, Math.random() * TAU]); let y1 = 0, y2 = 0, a = 1; for (let i = 0; i < L + X; i++) { if ((i & 255) === 0) { a = 1; for (const q of ph) a += 0.16 * Math.sin(TAU * q[0] * i / sr + q[1]); } const y = (Math.random() * 2 - 1) * (1 - r) * g * a + B * y1 + C * y2; y2 = y1; y1 = y; t[i] += y; } } for (let i = 0; i < L; i++) d[i] = i < X ? t[i] * Math.sqrt(i / X) + t[L + i] * Math.sqrt(1 - i / X) : t[i]; } return this.norm(b);
  },
  claps(c) { // ~70 kişi, 70 ms'ye yayılmış
    const sr = 24000, L = Math.floor(sr * 0.34), b = c.createBuffer(2, L, sr); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let n = 0; n < 70; n++) { const s = Math.floor(Math.abs(Math.random() + Math.random() - 1) * 0.07 * sr), f = 850 + Math.random() * 1500, r = Math.exp(-Math.PI * 520 / sr), B = 2 * r * Math.cos(TAU * f / sr), C = -r * r, g = 0.4 + Math.random() * 0.6; let y1 = 0, y2 = 0; for (let i = 0; i < sr * 0.05 && s + i < L; i++) { const y = (Math.random() * 2 - 1) * Math.exp(-i / (sr * 0.006)) + B * y1 + C * y2; y2 = y1; y1 = y; d[s + i] += y * g; } } } return this.norm(b, 0.05);
  },
  /* tamponlar 80 ms'de bir tane üretilir (her biri ~20 ms; takılma olmasın) */
  prep() {
    if (!this.q) { this.q = [['bed'], ['clap'], ['a']]; for (const k of ['la', 'o', 'na']) for (const m of CR_ANCH) this.q.push([k, m]); this.q.push(['no', 64], ['va', 64], ['hey', 64], ['solo', 64]); }
    if (!this.q.length) return true; const c = AU.ctx, [k, m] = this.q.shift(); this.buf[k + (m || '')] = k === 'bed' ? this.bed(c) : k === 'clap' ? this.claps(c) : k === 'a' ? this.voices(c, 'a', 60, 2.6, 56, true) : k === 'solo' ? this.voices(c, 'va', m, 1.2, 1) : this.voices(c, k, m, k === 'hey' ? 0.6 : 1.5, 40); return false;
  },
  /* ---------- yollar ---------- */
  build(c) {
    const n = { c }, g = v => { const q = c.createGain(); q.gain.value = v; return q; }; n.out = g(1); n.lp = c.createBiquadFilter(); n.lp.type = 'lowpass'; n.lp.frequency.value = 12000; n.lp.Q.value = 0.4; n.lp.connect(n.out); n.out.connect(AU.master);
    n.song = g(0); n.amb = g(0); n.sh = c.createWaveShaper(); n.sh.curve = MUS.curve(2.4); n.song.connect(n.sh); n.sh.connect(n.lp); n.amb.connect(n.lp); n.cv = c.createConvolver(); n.cv.buffer = MUS.impulse(c, 3); n.wet = g(0.34); n.sh.connect(n.cv); n.amb.connect(n.cv); n.cv.connect(n.wet); n.wet.connect(n.lp);
    n.st = []; for (let i = 0; i < 4; i++) { const s = { g: g(0.5), p: c.createStereoPanner ? c.createStereoPanner() : null }; if (s.p) { s.g.connect(s.p); s.p.connect(n.song); } else s.g.connect(n.song); n.st.push(s); }
    n.roar = g(0.0001); n.roar.connect(n.amb); n.bedG = g(0.5); n.bedG.connect(n.amb); if (!MUS.noise || MUS.noise.sampleRate !== c.sampleRate) { const len = c.sampleRate; MUS.noise = c.createBuffer(1, len, len); const d = MUS.noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; }
    return n;
  },
  src(b, t, rate, gain, out, dur) { const c = AU.ctx, s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.setValueAtTime(gain, t); if (dur) { g.gain.setValueAtTime(gain, t + Math.max(0.05, dur - 0.07)); g.gain.linearRampToValueAtTime(0, t + dur + 0.05); } s.connect(g); g.connect(out); s.start(t); if (dur) s.stop(t + dur + 0.08); return s; },
  drum(t, v) { const c = AU.ctx, o = c.createOscillator(), g = c.createGain(), n = this.n; o.frequency.setValueAtTime(128, t); o.frequency.exponentialRampToValueAtTime(54, t + 0.16); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.8 * v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5); o.connect(g); g.connect(n.song); o.start(t); o.stop(t + 0.55); const s = c.createBufferSource(), f = c.createBiquadFilter(), q = c.createGain(); s.buffer = MUS.noise; f.type = 'bandpass'; f.frequency.value = 420; q.gain.setValueAtTime(0.35 * v, t); q.gain.exponentialRampToValueAtTime(0.0001, t + 0.07); s.connect(f); f.connect(q); q.connect(n.song); s.start(t, Math.random() * 0.5); s.stop(t + 0.1); },
  /* orta davul / trampet: samba */
  tom(t, v, f) { const c = AU.ctx, o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.62, t + 0.09); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5 * v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.17); o.connect(g); g.connect(this.n.song); o.start(t); o.stop(t + 0.2); },
  snare(t, v, out) { const c = AU.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), q = c.createGain(); s.buffer = MUS.noise; f.type = 'bandpass'; f.frequency.value = 2100; f.Q.value = 0.7; q.gain.setValueAtTime(0.5 * v, t); q.gain.exponentialRampToValueAtTime(0.0001, t + 0.075); s.connect(f); f.connect(q); q.connect(out || this.n.song); s.start(t, Math.random() * 0.8); s.stop(t + 0.09); },
  roll(t, dur, v, out) { const n = Math.round(dur / 0.062); for (let i = 0; i < n; i++) this.snare(t + i * dur / n, v * (0.35 + 0.65 * i / n), out); },
  /* taraftar kornası (üç ses) ve parmak ıslığı */
  horn(t, dur, v) { const c = AU.ctx, f = c.createBiquadFilter(), g = c.createGain(), k = 0.97 + Math.random() * 0.06; f.type = 'bandpass'; f.frequency.value = 950; f.Q.value = 0.55; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.17 * v, t + 0.03); g.gain.setValueAtTime(0.17 * v, t + dur * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); f.connect(g); g.connect(this.n.amb); for (const q of [311, 370, 466]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(q * k * 0.94, t); o.frequency.exponentialRampToValueAtTime(q * k, t + 0.06); o.connect(f); o.start(t); o.stop(t + dur + 0.03); } },
  whist(t, v) { const c = AU.ctx, o = c.createOscillator(), g = c.createGain(), f = 1900 + Math.random() * 700, L = 0.28 + Math.random() * 0.25; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.45, t + L * 0.45); o.frequency.exponentialRampToValueAtTime(f * (Math.random() < 0.5 ? 1.05 : 1.7), t + L); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05 * v, t + 0.03); g.gain.setValueAtTime(0.05 * v, t + L * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + L); o.connect(g); let d = this.n.amb; if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = Math.random() * 1.6 - 0.8; p.connect(d); d = p; } g.connect(d); o.start(t); o.stop(t + L + 0.03); },
  clap(t, v, w) { for (let i = 0; i < 4; i++) if (!w || w.includes(i)) { this.src(this.buf.clap, t + Math.random() * 0.025, 0.94 + Math.random() * 0.12, 0.42 * v, this.n.st[i].g); } this.cnt.clap++; },
  /* bir nota: dört tribün kendi gecikmesi, akordu ve hatasıyla */
  sing(k, m, t, dur, v, w) {
    this.cnt.note++; const one = k === 'no' || k === 'va' || k === 'hey'; let a = 64; if (!one) for (const q of CR_ANCH) if (Math.abs(q - m) < Math.abs(a - m)) a = q; const b = this.buf[k + a];
    for (let i = 0; i < 4; i++) { const S0 = this.st[i]; if (w && !w.includes(i)) continue; if (S0.lost > 0 && !one) { if (Math.random() < 0.5) continue; } let d = S0.det + (Math.random() - 0.5) * 0.3; if (!one && Math.random() < 0.06) { d += Math.random() < 0.5 ? 1 : -1.5; this.cnt.wrong++; } this.src(b, t + S0.late + Math.random() * 0.03, Math.pow(2, (m - a + d) / 12), v * S0.v * (S0.lost > 0 ? 0.6 : 1), this.n.st[i].g, Math.min(dur * 1.02, 1.5)); }
    if (!one && Math.random() < 0.05) this.src(this.buf.solo64, t + 0.05, Math.pow(2, (m - 64 + 0.6 + Math.random()) / 12), v * 0.22, this.n.st[(Math.random() * 4) | 0].g, dur); // sesi herkesten yüksek çıkan, akortsuz biri
  },
  bar() { // ölçü başı: tribünlerin hâli
    for (const s of this.st) { s.det = clamp(s.det * 0.6 + (Math.random() - 0.5) * 0.5, -0.45, 0.45); s.late = Math.max(0, s.base + (Math.random() - 0.5) * 0.03); s.lost = s.lost > 0 ? s.lost - 1 : Math.random() < 0.07 ? 1 : 0; s.v = 0.8 + Math.random() * 0.35; }
  },
  /* samba: kalın davul dörtlüklerde, orta davul ve trampet senkoplu */
  groove(st, t, v) { if (st % 4 === 0) this.drum(t, (st % 8 ? 0.62 : 1) * v); const T = [1, 0, 0, 0.8, 0, 0, 0.9, 0, 0, 0, 0.8, 0, 0.9, 0, 0.6, 0][st]; if (T) this.tom(t, T * v, st % 3 ? 215 : 172); this.snare(t, ([1, 0.3, 0.35, 0.85, 0.3, 0.35, 0.85, 0.3, 0.35, 0.3, 0.9, 0.3, 0.85, 0.35, 0.5, 0.45][st]) * 0.5 * v); },
  sched(s, t) {
    const T = MUS.TRACKS[this.tr], L = T.lead || MUS.LEAD, sd = 60 / this.bpm / 4, bar = Math.floor(s / 16), st = s % 16, SEC = ['la', 'o', 'nova', 'hey'], sec = SEC[(bar >> 2) % 4], b4 = bar % 4, K = CR_KEY[(bar >> 4) % CR_KEY.length]; if (st === 0) { this.bar(); this.lyr(sec, b4, t); if (b4 === 0 && bar) this.horn(t, 0.45, 0.7); }
    if (this.ph === 'planted') { const f = this.pl > 0.75 ? 1 : this.pl > 0.5 ? 2 : this.pl > 0.22 ? 4 : 8; if (st % Math.max(2, f) === 0) this.drum(t, st % 8 ? 0.55 : 1); if (st % f === 0) this.clap(t, (f === 1 && st % 2 ? 0.4 : 0.65) + 0.35 * this.pl); if (this.pl > 0.5 && st % 8 === 0) this.sing('hey', 62 + 4 * this.pl, t, 0.4, 0.5 + 0.5 * this.pl); return; } // bomba kurulu: hızlanan alkış, sonda HEY!
    if (this.ph === 'end') { if (st % 2 === 0) this.clap(t, 0.55 + Math.random() * 0.4); if (st % 8 === 0) { this.drum(t, 1); this.sing('hey', 64, t, 0.4, 0.8); } if (Math.random() < 0.16) this.whist(t, 1); return; } // kutlama
    this.groove(st, t, 0.85); if (st === 4 || st === 12) this.clap(t, sec === 'la' ? 0.8 : 1); if (Math.random() < 0.02) this.whist(t, 0.8);
    if (sec === 'hey') { if (b4 < 2) { if (st % 4 === 0) { this.sing('hey', 64 + K, t, 0.34, 1); this.clap(t, 0.9); } } else { if (st === 0 || b4 === 3 && st === 8) this.sing('hey', 64 + K + (b4 === 3 ? 2 : 0), t, 0.5, 1.05); if (st % 2 === 0) this.clap(t, 0.5 + (b4 - 2 + st / 16) * 0.3); if (b4 === 3 && st === 0) this.roll(t, sd * 15, 0.9); } return; }
    if (sec === 'nova') { const w = b4 === 3 ? null : bar % 2 ? [2, 3] : [0, 1], k = K + (b4 === 3 ? 2 : 0); if (st === 0 || b4 === 3 && st === 8) this.sing('no', 64 + k, t, sd * 3.7, 1.05, w); if (st === 4 || b4 === 3 && st === 12) this.sing('va', 64 + k, t, sd * 4.2, 1.15, w); if (b4 !== 3 && (st === 8 || st === 10 || st === 11 || st === 12 || st === 14)) this.clap(t, 0.95); return; }
    if (b4 === 3 && st === 14) this.sing('hey', 64 + K, t, 0.32, 1);
    if (st % 2) return; const i = b4 * 8 + st / 2, m = L[i]; if (!m) return; let len = 1; while (len < 4 && !L[(i + len) % 32]) len++; const k = sec === 'o' ? 'o' : i % 2 ? 'na' : 'la'; this.sing(len > 2 ? 'o' : k, m + CR_TP[this.tr] + K, t, sd * 2 * len * 0.96, sec === 'o' ? 1.1 : 1);
  },
  /* skor küpündeki söz */
  lyr(sec, b, t) { this.ly = sec === 'hey' ? ['HEY!', 'HEY!', 'HEY!', 'HEY!'] : sec === 'o' ? ['OOO', 'OOO', 'OOOO'] : sec === 'nova' ? b === 3 ? ['NO–VA!', 'NO–VA!'] : ['NO', 'VA!'] : ['LA', 'LA', 'LA', 'LA', b === 3 ? 'LAAA' : 'LA']; this.lyT = t; },
  text() { if (!this.on || !this.ly.length || this.hush > 0.5 || this.ph === 'planted') return ''; if (this.ph === 'end') return 'OLEEEY!'; return this.ly.join(' '); },
  /* ---------- olaylar ---------- */
  cheer(v, dur, pitch) { // v: 0..1.3; rastgele perdeli bağırış + uğultu kabarır + ıslıklar
    this.up = Math.max(this.up, v); const c = AU.ctx, n = this.n; if (!c || !n || !this.buf.a) return; const t = c.currentTime + 0.03, p = pitch || 0.97 + Math.random() * 0.14; for (let k = 0; k * 1.3 < Math.max(0.1, dur - 1); k++) this.src(this.buf.a, t + k * 1.3, p * (1 + k * 0.025), 0.95 * v * (k ? 0.8 : 1), n.amb, Math.min(dur, 2.4)); for (let i = 0; i < v * dur * 1.6; i++) this.whist(t + 0.1 + Math.random() * dur, 1.1);
    const g = n.roar.gain; g.cancelScheduledValues(t); g.setValueAtTime(Math.max(0.0001, g.value), t); g.linearRampToValueAtTime(2.1 * v, t + 0.09); g.setTargetAtTime(0.0001, t + dur * 0.55, dur * 0.35);
  },
  /* raunt başlamadan: yükselen "OOOO" + davul rulosu (left sn) */
  riser(left) { const c = AU.ctx, n = this.n, t = c.currentTime + 0.02, s = c.createBufferSource(), g = c.createGain(); s.buffer = this.buf.a; s.loop = true; s.loopStart = 0.3; s.loopEnd = 2.3; s.playbackRate.setValueAtTime(0.72, t); s.playbackRate.linearRampToValueAtTime(1.25, t + left); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.8, t + left); g.gain.linearRampToValueAtTime(0, t + left + 0.15); s.connect(g); g.connect(n.amb); s.start(t); s.stop(t + left + 0.2); this.roll(t, left, 0.8, n.amb); },
  event(ev) {
    const now = performance.now(), c = AU.ctx, rdy = !!(c && this.n && this.buf.a), t = rdy ? c.currentTime + 0.03 : 0, N = this.cnt;
    if (ev.k === 'round') { this.wv = now + 1500; this.up = 1; this.rise = 0; N.ev++; } else if (ev.k === 'go') { N.ev++; stSnd('whistle', 0.5); this.cheer(1, 2.6, 1.08); if (rdy) { this.horn(t, 0.9, 1.2); this.clap(t, 1); } }
    else if (ev.k === 'kill') {
      if (now - (this.kt || 0) < 250) return; this.combo = now - (this.kt || 0) < 5000 ? Math.min(3, (this.combo | 0) + 1) : 0; this.kt = now; N.ev++; const mine = ev.a === G.myId && ev.v !== G.myId, dead = ev.v === G.myId;
      this.cheer(clamp(0.5 + this.combo * 0.2 + (ev.hs ? 0.12 : 0) + (mine ? 0.25 : 0), 0, 1.25), 1.4 + this.combo * 0.6 + (mine ? 0.4 : 0), dead ? 0.8 : 1 + this.combo * 0.04 + (ev.hs ? 0.06 : 0)); if (rdy) { this.clap(t + 0.12, 0.8); if (mine || this.combo) this.clap(t + 0.36, 0.9); if (this.combo > 0) this.horn(t + 0.1, 0.35 + this.combo * 0.2, 0.9); }
    } else if (ev.k === 'plant') { N.ev++; this.cheer(1, 3, 0.84); if (rdy) this.horn(t, 1.1, 1); } else if (ev.k === 'ult') { N.ev++; this.cheer(0.55, 1.4, 1.12); }
    else if (ev.k === 'rend' || ev.k === 'over') { // GOL!
      N.ev++; const L = ev.k === 'over' ? 8 : 5.5; this.cheer(1.25, L, 1.05); this.wv = now + 900; if (rdy) { this.roll(t, 0.7, 1, this.n.amb); for (const q of [0.05, 0.5, 0.95, 1.15, 1.35, 2.4]) this.horn(t + q, q === 1.35 ? 1 : 0.36, 1.3); } if (ev.k === 'rend' && ev.r !== 'arena') setTimeout(() => { if (this.on || stOn()) stSnd('whistle', 0.4); }, 250);
    }
  },
  /* ---------- her kare ---------- */
  want() { return !!(stOn() && G.running && S && !RP.on && !G.bye && AU.enabled && S.phase !== 'over'); },
  update() {
    const c = AU.ctx; if (!c) return; if (!this.want()) { if (this.on) this.stop(); return; }
    if (!this.q || this.q.length) { const T = performance.now(); if (T - (this.pt || 0) < 80) return; this.pt = T; } if (!this.prep()) return; if (!this.n) this.n = this.build(c); const n = this.n, now = c.currentTime;
    if (!this.on) { this.on = true; this.step = 0; this.nextT = this.t0 = now + 0.1; this.st = [0, 0.028, 0.055, 0.04].map(base => ({ base, det: 0, late: base, lost: 0, v: 1 })); this.bd = this.src(this.buf.bed, now, 1, 1, n.bedG); this.bd.loop = true; this.rs = this.src(this.buf.bed, now, 1.32, 1, n.roar); this.rs.loop = true; n.out.gain.cancelScheduledValues(now); n.out.gain.setTargetAtTime(1, now, 0.1); this.ph = ''; }
    // raunt başı: aynı raunt = herkeste aynı parça
    const ph = S.phase === 'planted' ? 'planted' : S.phase === 'live' ? 'live' : S.phase === 'buy' ? 'buy' : 'end', tr = Math.max(0, (S.round || 1) - 1) % MUS.TRACKS.length; if (ph !== this.ph || tr !== this.tr) { const nb = ph === 'buy' || tr !== this.tr; this.ph = ph; if (nb) { this.tr = tr; this.bpm = 104 + tr * 4; this.step = 0; this.nextT = this.t0 = now + 0.12; if (ph === 'buy') { UIS.msgs.push({ text: '♪ TRİBÜNLER SÖYLÜYOR: ' + MUS.TRACKS[tr].name, col: '#ffd166', t: 3 }); if (UIS.msgs.length > 4) UIS.msgs.shift(); } } }
    if (ph === 'buy' && !this.rise && S.phaseT < 3.4 && S.phaseT > 0.6 && !CINE.on) { this.rise = 1; this.riser(S.phaseT); } if (ph !== 'buy') this.rise = 0;
    if (ph === 'planted') this.pl = clamp(1 - S.bomb.t / Math.max(1, BOMB_TIME), 0, 1);
    // bir takımda tek kişi kalınca tribün susar
    let h = 0; if (ph === 'live' && !arOn()) { const al = [0, 0], tm = [0, 0]; for (const p of S.players) if (p.team < 2) { tm[p.team]++; if (p.alive) al[p.team]++; } if (tm[0] > 1 && tm[1] > 1 && Math.min(al[0], al[1]) === 1) h = 1; } this.hush += (h - this.hush) * 0.03;
    // yer: dört yaka (üst, sağ, alt, sol)
    const L = audioListener(), r = stRect(), cov = stCover(L.x, L.y), D = [[L.y - r.z0, -Math.PI / 2], [r.x1 - L.x, 0], [r.z1 - L.y, Math.PI / 2], [L.x - r.x0, Math.PI]], yt = typeof YTM !== 'undefined' && YTM.mu ? 1 : 0, duck = (ph === 'buy' ? 1 : ph === 'end' ? 0.95 : ph === 'planted' ? 0.85 : 0.7) * (1 - 0.88 * this.hush) * (L.deaf ? 0.1 : 1) * (G.paused ? 0.5 : 1);
    D.forEach(([d, a], i) => { const s = n.st[i]; d = Math.max(0, d); s.g.gain.setTargetAtTime(0.3 + 0.62 / (1 + d / 900), now, 0.15); if (s.p) s.p.pan.setTargetAtTime(clamp(Math.sin(angDiff(L.ang || 0, a)), -1, 1) * 0.6, now, 0.08); });
    n.song.gain.setTargetAtTime(yt ? 0 : MUS.vol * 0.44 * duck, now, 0.25); n.amb.gain.setTargetAtTime((AU.cv.f === undefined ? 1 : AU.cv.f) * 0.6 * (yt ? 0.35 : 1) * (L.deaf ? 0.1 : 1), now, 0.2); n.bedG.gain.setTargetAtTime((ph === 'buy' ? 0.36 : 0.2) * (1 - 0.5 * this.hush) + (ph === 'planted' ? 0.12 * this.pl : 0), now, 0.4); n.lp.frequency.setTargetAtTime(cov ? 640 : 12000, now, 0.18); n.out.gain.setTargetAtTime(cov ? 0.82 : 1, now, 0.2);
    if (this.nextT < now - 0.3) this.nextT = now + 0.03; const sd = 60 / this.bpm / 4; while (this.nextT < now + 0.2) { if (!yt && MUS.vol > 0.001) this.sched(this.step, this.nextT); this.step++; this.nextT += sd; }
  },
  stop() { this.on = false; this.ph = ''; const c = AU.ctx, now = c.currentTime; for (const s of [this.bd, this.rs]) if (s) try { s.stop(now + 1.2); } catch (e) { } this.bd = this.rs = null; this.n.out.gain.cancelScheduledValues(now); this.n.out.gain.setTargetAtTime(0, now, 0.3); this.n.roar.gain.cancelScheduledValues(now); this.n.roar.gain.setTargetAtTime(0.0001, now, 0.2); },
  /* görüntü: b vuruş sayacı, e coşku 0..1.4, w dalganın dilimi (-1 yok) */
  vis(t) {
    const now = performance.now(); this.up *= Math.pow(0.5, Math.min(0.1, (now - (this.vt || now)) / 1000) / 1.6); this.vt = now; const b = this.on && AU.ctx ? (AU.ctx.currentTime - this.t0) * this.bpm / 60 : t * 1.75, ph = S && G.running ? S.phase : 'menu', w = (now - this.wv) / 9000 * ST_NS;
    return { b, e: Math.min(1.4, (ph === 'buy' ? 0.95 : ph === 'live' ? 0.72 - 0.6 * this.hush : ph === 'planted' ? 0.75 + 0.5 * this.pl : ph === 'end' || ph === 'over' ? 1.1 : 0.55) + this.up * 0.6), w: w >= 0 && w < ST_NS * 1.15 ? w % ST_NS : -1 };
  }
};
