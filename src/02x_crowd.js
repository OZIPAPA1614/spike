/* =====================================================================
   02x · TRİBÜN (STADYUM, 01h): hoparlör yok; oyunun üç parçasını seyirci bağırarak söylemeye çalışır. Bütün sesler kodla üretilir.
   · KALABALIK: tek tek sesler değil, yüzlerce kişinin toplamı doğrudan frekans alanında kurulur (pad): her harmonik, akordu tutmayan bir kalabalık kadar
     genişletilir, rastgele evreyle ters FFT alınır → içinden kimse seçilmez, sonsuz döner. Aynı tampon her tribünde ve her notada başka yerinden başlar:
     altı tribünün sesi birbirinden bağımsızdır. Hece: ünlü tamponu (a / o / e) + notanın başında açılan süzgeç (l / n / v).
   · DAĞILIM: altı tribün (CR_SEC) sahnenin çevresinde gerçek yönünde durur (PannerNode); uzaktaki daha kısık, daha boğuk ve geç gelir, hepsi stadın
     yankısına karışır. Tribünün altında ses en yakın çıkıştan, koridor boyunca gelir (cov: sahaya yol uzaklığı): çıkışa yaklaştıkça açılır.
   · ŞARKI: melodi MUS.TRACKS'ten (aynı raunt = aynı parça), 100–108 vuruş, samba davulları: 4 ölçü LA LA, 4 ölçü OOO, 4 ölçü "NO–VA!" (iki yaka karşılıklı),
     4 ölçü "HEY! HEY!" + rulo; her turda ton yükselir. Her tribün ayrı söyler: geç girer, akordu kayar, arada yanlış nota basar, bazen sözü unutur.
   · TEPKİ (event): raunt başlarken yükselen uğultu + düdük, öldürmede "OOOO", bomba kurulunca hızlanan alkış, raunt sonunda gol sesi + Meksika dalgası.
   · YER AÇMA: yakında silah patlayınca tribün kısılır, bir takımda 1 kişi kalınca nefesini tutar (ayak sesleri duyulsun).
   Şarkı MÜZİK, uğultu ve tepkiler EFEKT sesine uyar; YouTube çalarken şarkı susar. Görüntü (07zs) vis() ile aynı vuruşu kullanır; ses yoksa da çalışır.
   ===================================================================== */
const CR_F = { // ünlüler: [formant Hz, bant, kazanç]…
  a: [[820, 260, 1], [1280, 320, 0.8], [2650, 620, 0.32], [3500, 800, 0.17]], o: [[500, 190, 1], [900, 260, 0.62], [2500, 600, 0.13], [3300, 800, 0.07]], e: [[560, 210, 1], [1780, 380, 0.6], [2600, 600, 0.34], [3500, 800, 0.16]]
};
const CR_ANCH = [59, 63, 67, 71], CR_KEY = [0, 2, 3], CR_TP = [-12, -15, -11]; // tampon perdeleri (MIDI) · her turda yükselen ton · parçaların insan sesine aktarımı
const CR_SEC = [[0.25, -1], [0.75, -1], [1, 0], [0.75, 1], [0.25, 1], [0, 0]], CR_A = [0, 4, 5], CR_B = [1, 2, 3]; // altı tribün: sahanın enine oranı, üst (-1) / alt (1) · A yakası, B yakası
const CROWD = {
  n: null, buf: {}, q: null, on: false, bpm: 100, rise: 0, step: 0, nextT: 0, t0: 0, tr: 0, up: 0, wv: -99, hush: 0, gun: 0, ly: [], cnt: { note: 0, clap: 0, wrong: 0, ev: 0 }, st: [], pl: 0, ph: '', mp: -1, cov: null, nxt: null,
  hz(m) { return 440 * Math.pow(2, (m - 69) / 12); },
  /* ---------- sentez ---------- */
  ifft(re, im) { // yerinde, taban 2
    const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let L = 2; L <= n; L <<= 1) { const a = TAU / L, wr = Math.cos(a), wi = Math.sin(a), h = L >> 1; for (let i = 0; i < n; i += L) { let cr = 1, ci = 0; for (let k = 0; k < h; k++) { const p = i + k, q = p + h, xr = re[q] * cr - im[q] * ci, xi = re[q] * ci + im[q] * cr; re[q] = re[p] - xr; im[q] = im[p] - xi; re[p] += xr; im[p] += xi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } } }
  },
  env(v, f, k) { let s = 0; for (const [F, b, g] of CR_F[v]) { const x = (f / k - F) / b; s += g / (1 + x * x); } return s * Math.pow(1 + f / 500, -0.75); },
  /* güç tayfından rastgele evreli, dikişsiz dönen stereo tampon (iki kanal bağımsız); yüksekliği eşitlenir */
  spec(c, N, sr, P) {
    const re = new Float64Array(N), im = new Float64Array(N); for (let k = 1; k < N >> 1; k++) { const e = P[k]; if (e <= 0) continue; for (const j of [k, N - k]) { const a = Math.sqrt(-e * Math.log(1 - Math.random())), p = Math.random() * TAU; re[j] = a * Math.cos(p); im[j] = a * Math.sin(p); } }
    this.ifft(re, im); const b = c.createBuffer(2, N, sr), L = b.getChannelData(0), R = b.getChannelData(1); let s = 0; for (let i = 0; i < N; i++) s += re[i] * re[i] + im[i] * im[i]; const g = 0.16 / Math.sqrt(s / N / 2); for (let i = 0; i < N; i++) { L[i] = re[i] * g; R[i] = im[i] * g; } return b;
  },
  lump(P, f, w, df, sd) { const s = Math.max(1.2, f * sd / df), c = f / df, a = Math.max(1, Math.floor(c - 3 * s)), b = Math.min(P.length - 1, Math.ceil(c + 3 * s)); for (let k = a; k <= b; k++) { const x = (k - c) / s; P[k] += w / s * Math.exp(-0.5 * x * x); } },
  /* aynı notayı tutturmaya çalışan yüzlerce kişi: erkekler bir oktav altta, kadınlar / çocuklar üstte, birkaçı yarım ses kaçırıyor */
  pad(c, v, m) {
    const N = 65536, sr = 24000, df = sr / N, P = new Float64Array(N >> 1); for (const [d, w] of [[-12, 1], [0, 0.5], [-11.2, 0.05], [-13, 0.05], [12, 0.04]]) { const f0 = this.hz(m + d); for (let n = 1; n * f0 < 5200; n++) { const a = this.env(v, n * f0, 1); this.lump(P, n * f0, w * a * a, df, 0.0135); } }
    for (let k = Math.floor(200 / df); k < 6000 / df; k++) { const a = this.env(v, k * df, 1); P[k] += a * a * 0.0007; } return this.spec(c, N, sr, P); // nefes / gürültü
  },
  /* her kafadan bir ses: 420 kişi, rastgele perdeler ve gırtlaklar */
  roar(c, v) {
    const N = 131072, sr = 24000, df = sr / N, P = new Float64Array(N >> 1); for (let i = 0; i < 420; i++) { const f0 = i % 5 < 3 ? 130 + Math.random() * 190 : 240 + Math.random() * 300, k = 0.88 + Math.random() * 0.34, w = 0.4 + Math.random(); for (let n = 1; n * f0 < 5000; n++) { const a = this.env(v, n * f0, k); this.lump(P, n * f0, w * a * a, df, 0.02); } } return this.spec(c, N, sr, P);
  },
  claps(c) { // ~180 kişi, kimse tam aynı anda değil
    const sr = 24000, L = Math.floor(sr * 0.42), b = c.createBuffer(2, L, sr); let m = 0; for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let n = 0; n < 180; n++) { const s = Math.floor((0.1 + (Math.random() + Math.random() + Math.random() - 1.5) * 0.06) * sr), r = Math.exp(-Math.PI * 900 / sr), B = 2 * r * Math.cos(TAU * (700 + Math.random() * 1700) / sr), C = -r * r, g = 0.3 + Math.random() * 0.7; let y1 = 0, y2 = 0; for (let i = 0; i < 700 && s + i < L; i++) { const y = (Math.random() * 2 - 1) * Math.exp(-i / 90) + B * y1 + C * y2; y2 = y1; y1 = y; if (s + i >= 0) d[s + i] += y * g; } } for (let i = 0; i < L; i++) m = Math.max(m, Math.abs(d[i])); } for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < L; i++) d[i] *= 0.8 / m * (i > L - 600 ? (L - i) / 600 : 1); } return b;
  },
  /* stadın yankısı: dağınık, uzun, giderek koyulaşan kuyruk (tek tek yansıma yok) */
  hall(c) { const sr = c.sampleRate, L = Math.floor(sr * 3.4), b = c.createBuffer(2, L, sr); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let y = 0; for (let i = 0; i < L; i++) { const t = i / sr, k = Math.min(0.95, 0.3 + t * 0.35); y = y * k + (Math.random() * 2 - 1) * (1 - k); d[i] = y * Math.min(1, t / 0.07) * Math.exp(-t * 2.5) * 0.9; } } return b; },
  /* tamponlar 80 ms'de bir tane üretilir (her biri ~20 ms; takılma olmasın) */
  prep() {
    if (!this.q) { this.q = [['A'], ['O'], ['c0'], ['c1'], ['c2']]; for (const k of ['a', 'o']) for (const m of CR_ANCH) this.q.push([k, m]); this.q.push(['e', 63], ['e', 67]); }
    if (!this.q.length) return true; const c = AU.ctx, [k, m] = this.q.shift(); this.buf[k + (m || '')] = k === 'A' ? this.roar(c, 'a') : k === 'O' ? this.roar(c, 'o') : m ? this.pad(c, k, m) : this.claps(c); return false;
  },
  /* ---------- yollar: kaynak → tribün (song / amb) → gecikme → hava süzgeci → yön → mix / yankı → örtü süzgeci ---------- */
  build(c) {
    const n = { c }, g = v => { const q = c.createGain(); q.gain.value = v; return q; }, lp = f => { const q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = f; q.Q.value = 0.3; return q; }; n.out = g(1); n.lp = lp(12000); n.lp.connect(n.out); n.out.connect(AU.master); n.cv = c.createConvolver(); n.cv.buffer = this.hall(c); n.wet = g(0.22); n.cv.connect(n.wet); n.wet.connect(n.lp);
    n.sec = CR_SEC.map((q, i) => { const s = { song: g(0), amb: g(0), dl: c.createDelay(0.6), air: lp(6000), dry: g(0.5), pan: c.createPanner ? c.createPanner() : null, rA: g(0.0001), rO: g(0.0001), lo: lp(900), bed: g(0.3) }; s.song.connect(s.dl); s.amb.connect(s.dl); s.dl.connect(s.air); s.air.connect(s.dry); s.air.connect(n.cv); if (s.pan) { s.pan.panningModel = IS_TOUCH ? 'equalpower' : 'HRTF'; s.pan.rolloffFactor = 0; s.dry.connect(s.pan); s.pan.connect(n.lp); } else s.dry.connect(n.lp); s.rA.connect(s.amb); s.rO.connect(s.amb); s.lo.connect(s.bed); s.bed.connect(s.amb); return s; });
    if (!MUS.noise || MUS.noise.sampleRate !== c.sampleRate) { const len = c.sampleRate; MUS.noise = c.createBuffer(1, len, len); const d = MUS.noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; } return n;
  },
  loops(on) { // her tribünün kendi uğultusu: iki döngü, başka yerinden, biraz başka hızda
    const t = AU.ctx.currentTime; for (const s of this.n.sec) { for (const k of ['sA', 'sO']) if (s[k]) { try { s[k].stop(t + 1.5); } catch (e) { } s[k] = null; } if (!on) continue; for (const [k, b, outs] of [['sA', 'A', [s.rA]], ['sO', 'O', [s.rO, s.lo]]]) { const q = AU.ctx.createBufferSource(); q.buffer = this.buf[b]; q.loop = true; q.playbackRate.value = 0.95 + Math.random() * 0.1; for (const o of outs) q.connect(o); q.start(t, Math.random() * 5); s[k] = q; } }
  },
  /* ---------- çalgılar ---------- */
  hit(f0, f1, len, v, t, out, type) { const c = AU.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len * 0.4); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.03); },
  snare(t, v, out) { const c = AU.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), q = c.createGain(); s.buffer = MUS.noise; f.type = 'bandpass'; f.frequency.value = 1900; f.Q.value = 0.6; q.gain.setValueAtTime(0.4 * v, t); q.gain.exponentialRampToValueAtTime(0.0001, t + 0.08); s.connect(f); f.connect(q); q.connect(out); s.start(t, Math.random() * 0.8); s.stop(t + 0.09); },
  drum(t, v) { this.hit(118, 52, 0.45, 1.25 * v, t, this.n.sec[5].song); this.hit(112, 50, 0.45, 0.9 * v, t + 0.012, this.n.sec[2].song); }, // iki kale arkasındaki davulcular
  roll(t, dur, v, k) { const n = Math.round(dur / 0.065), o = this.n.sec[5][k || 'song'], p = this.n.sec[2][k || 'song']; for (let i = 0; i < n; i++) this.snare(t + i * dur / n, v * (0.3 + 0.7 * i / n), i & 1 ? p : o); },
  horn(t, dur, v) { const c = AU.ctx, f = c.createBiquadFilter(), g = c.createGain(), k = 0.94 + Math.random() * 0.1, i = (Math.random() * 6) | 0; f.type = 'bandpass'; f.frequency.value = 800; f.Q.value = 0.6; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09 * v, t + 0.05); g.gain.setValueAtTime(0.09 * v, t + dur * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); f.connect(g); g.connect(this.n.sec[i].amb); for (const q of [233, 311, 370]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(q * k * 0.95, t); o.frequency.exponentialRampToValueAtTime(q * k, t + 0.08); o.connect(f); o.start(t); o.stop(t + dur + 0.03); } },
  whist(t, v) { const c = AU.ctx, o = c.createOscillator(), g = c.createGain(), f = 1800 + Math.random() * 800, L = 0.3 + Math.random() * 0.3; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.4, t + L * 0.45); o.frequency.exponentialRampToValueAtTime(f * (Math.random() < 0.5 ? 1.05 : 1.6), t + L); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.022 * v, t + 0.04); g.gain.setValueAtTime(0.022 * v, t + L * 0.75); g.gain.exponentialRampToValueAtTime(0.0001, t + L); o.connect(g); g.connect(this.n.sec[(Math.random() * 6) | 0].amb); o.start(t); o.stop(t + L + 0.03); },
  clap(t, v, w) { const c = AU.ctx; this.cnt.clap++; for (let i = 0; i < 6; i++) { if (w && !w.includes(i)) continue; const s = c.createBufferSource(), g = c.createGain(); s.buffer = this.buf['c' + ((Math.random() * 3) | 0)]; s.playbackRate.value = 0.9 + Math.random() * 0.2; g.gain.value = 0.62 * v * (0.75 + Math.random() * 0.4); s.connect(g); g.connect(this.n.sec[i].song); s.start(Math.max(0, t - 0.1 + Math.random() * 0.03)); } },
  /* bir hece: her tribünde iki öbek (çoğunluk + geç kalanlar), kendi akordu, gecikmesi ve hatasıyla */
  sing(k, m, t, dur, v, w) {
    const c = AU.ctx, vw = k === 'o' || k === 'no' ? 'o' : k === 'hey' ? 'e' : 'a', soft = k !== 'o' && k !== 'hey'; this.cnt.note++; let a = vw === 'e' ? (m > 65 ? 67 : 63) : CR_ANCH[0]; if (vw !== 'e') for (const q of CR_ANCH) if (Math.abs(q - m) < Math.abs(a - m)) a = q; const b = this.buf[vw + a];
    for (let i = 0; i < 6; i++) {
      const S0 = this.st[i]; if (w && !w.includes(i) || S0.lost > 0 && !w && Math.random() < 0.5) continue; let d = S0.det * 0.7 + (Math.random() - 0.5) * 0.12; if (!w && k !== 'hey' && Math.random() < 0.05) { d += Math.random() < 0.5 ? 1 : -1; this.cnt.wrong++; }
      for (const [lt, g0] of IS_TOUCH ? [[0, 1]] : [[0, 0.85], [0.035 + Math.random() * 0.04, 0.55]]) {
        const T = t + S0.late + lt + Math.random() * 0.015, s = c.createBufferSource(), g = c.createGain(), r = Math.pow(2, (m - a + d) / 12), at = 0.04 + Math.random() * 0.025, pk = v * g0 * S0.v, end = T + Math.max(at + 0.03, dur * 0.78); s.buffer = b; s.loop = true;
        if (k === 'hey') { s.playbackRate.setValueAtTime(r * 0.95, T); s.playbackRate.linearRampToValueAtTime(r * 1.03, T + 0.09); s.playbackRate.linearRampToValueAtTime(r * 0.9, end + 0.12); } else { s.playbackRate.setValueAtTime(r * 0.965, T); s.playbackRate.linearRampToValueAtTime(r, T + 0.1); }
        g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(pk, T + at); g.gain.setValueAtTime(pk, end); g.gain.linearRampToValueAtTime(0, end + 0.09); let o = s; if (soft) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 0.5; f.frequency.setValueAtTime(380, T); f.frequency.exponentialRampToValueAtTime(6500, T + 0.11); s.connect(f); o = f; } o.connect(g); g.connect(this.n.sec[i].song); s.start(T, Math.random() * 2.5); s.stop(end + 0.16);
      }
    }
  },
  bar() { for (const s of this.st) { s.det = clamp(s.det * 0.6 + (Math.random() - 0.5) * 0.4, -0.35, 0.35); s.late = Math.max(0, s.base + (Math.random() - 0.5) * 0.03); s.lost = s.lost > 0 ? s.lost - 1 : Math.random() < 0.07 ? 1 : 0; s.v = 0.75 + Math.random() * 0.4; } }, // ölçü başı: tribünlerin hâli
  /* samba: kalın davul dörtlüklerde, orta davul ve trampet senkoplu */
  groove(st, t, v) { const o = this.n.sec[st & 1 ? 2 : 5].song; if (st % 4 === 0) this.drum(t, (st % 8 ? 0.6 : 0.95) * v); const T = [1, 0, 0, 0.8, 0, 0, 0.9, 0, 0, 0, 0.8, 0, 0.9, 0, 0.6, 0][st]; if (T) this.hit(st % 3 ? 215 : 172, st % 3 ? 135 : 108, 0.17, 0.6 * T * v, t, o, 'triangle'); this.snare(t, [1, 0.25, 0.3, 0.85, 0.25, 0.3, 0.85, 0.25, 0.3, 0.25, 0.9, 0.25, 0.85, 0.3, 0.45, 0.4][st] * 0.62 * v, o); },
  sched(s, t) {
    const L = MUS.TRACKS[this.tr].lead || MUS.LEAD, sd = 60 / this.bpm / 4, bar = Math.floor(s / 16), st = s % 16, sec = ['la', 'o', 'nova', 'hey'][(bar >> 2) % 4], b4 = bar % 4, K = CR_KEY[(bar >> 4) % CR_KEY.length]; if (st === 0) { this.bar(); this.lyr(sec, b4); }
    if (this.ph === 'planted') { const f = this.pl > 0.75 ? 2 : this.pl > 0.4 ? 4 : 8; if (st % 8 === 0) this.drum(t, 0.9); if (st % f === 0) this.clap(t, 0.5 + 0.4 * this.pl); if (this.pl > 0.55 && st % 8 === 0) this.sing('hey', 63 + 3 * this.pl, t, 0.3, 0.4 + 0.5 * this.pl); return; } // bomba kurulu: hızlanan alkış, sonda HEY!
    if (this.ph === 'end') { if (st % 2 === 0) this.clap(t + Math.random() * 0.06, 0.45 + Math.random() * 0.3); if (st % 8 === 0) this.drum(t, 0.8); if (Math.random() < 0.08) this.whist(t, 1); return; } // kutlama
    this.groove(st, t, 0.8); if (st === 4 || st === 12) this.clap(t, sec === 'la' ? 0.6 : 0.8);
    if (sec === 'hey') { if (b4 < 2) { if (st % 8 === 0) this.sing('hey', 64 + K, t, 0.3, 0.95); if (st % 8 === 4) this.clap(t, 0.8); } else { if (st === 0 || b4 === 3 && st === 8) this.sing('hey', 64 + K + (b4 === 3 ? 2 : 0), t, 0.4, 1); if (st % (b4 === 3 ? 2 : 4) === 0) this.clap(t, 0.5 + (b4 - 2 + st / 16) * 0.2); if (b4 === 3 && st === 0) this.roll(t, sd * 15, 0.7); } return; }
    if (sec === 'nova') { const w = b4 === 3 ? null : bar % 2 ? CR_B : CR_A, k = K + (b4 === 3 ? 2 : 0), v = w ? 1.25 : 1; if (st === 0 || b4 === 3 && st === 8) this.sing('no', 64 + k, t, sd * 3.6, v, w); if (st === 4 || b4 === 3 && st === 12) this.sing('va', 64 + k, t, sd * 4, v, w); if (b4 !== 3 && (st === 8 || st === 10 || st === 12)) this.clap(t, 0.8, w); return; }
    if (st % 2) return; const i = b4 * 8 + st / 2, m = L[i]; if (!m) return; let len = 1; while (len < 4 && !L[(i + len) % 32]) len++; this.sing(sec === 'o' || len > 2 ? 'o' : 'la', m + CR_TP[this.tr] + K, t, sd * 2 * len, sec === 'o' ? 1.05 : 0.95);
  },
  /* skor küpündeki söz */
  lyr(sec, b) { this.ly = sec === 'hey' ? ['HEY!', 'HEY!', 'HEY!', 'HEY!'] : sec === 'o' ? ['OOO', 'OOO', 'OOOO'] : sec === 'nova' ? b === 3 ? ['NO–VA!', 'NO–VA!'] : ['NO', 'VA!'] : ['LA', 'LA', 'LA', 'LA', b === 3 ? 'LAAA' : 'LA']; },
  text() { if (!this.on || !this.ly.length || this.hush > 0.5 || this.ph === 'planted') return ''; if (this.ph === 'end') return 'OLEEEY!'; return this.ly.join(' '); },
  /* ---------- olaylar ---------- */
  /* kalabalık kabarır: k 'A' sevinç / gol, 'O' şaşkınlık; tribünler birbiri ardına katılır · sl: perde kayması (son / baş) */
  cheer(v, dur, k, sl) {
    this.up = Math.max(this.up, v); const c = AU.ctx, n = this.n; if (!c || !n || !this.on) return; const t = c.currentTime + 0.02; for (const s of n.sec) { const g = s['r' + k].gain, d = Math.random() * 0.16, q = s['s' + k], pk = v * (0.7 + Math.random() * 0.5); g.cancelScheduledValues(t); g.setValueAtTime(Math.max(0.0001, g.value), t); g.setTargetAtTime(pk, t + d, 0.09); g.setTargetAtTime(0.0001, t + d + dur * 0.45, dur * 0.32); if (q) { const r = 0.95 + Math.random() * 0.1; q.playbackRate.cancelScheduledValues(t); q.playbackRate.setValueAtTime(r * 0.9, t); q.playbackRate.linearRampToValueAtTime(r, t + d + 0.3); q.playbackRate.linearRampToValueAtTime(r * (sl || 0.94), t + d + dur); } }
  },
  /* raunt başlamadan: yükselen uğultu + davul rulosu (left sn) */
  riser(left) { const n = this.n, t = AU.ctx.currentTime + 0.02; for (const s of n.sec) { const g = s.rO.gain, q = s.sO, r = 0.95 + Math.random() * 0.1; g.cancelScheduledValues(t); g.setValueAtTime(Math.max(0.0001, g.value), t); g.exponentialRampToValueAtTime(0.75, t + left); g.setTargetAtTime(0.0001, t + left, 0.2); if (q) { q.playbackRate.cancelScheduledValues(t); q.playbackRate.setValueAtTime(r * 0.8, t); q.playbackRate.linearRampToValueAtTime(r * 1.12, t + left); } } this.roll(t, left, 0.6, 'amb'); },
  event(ev) {
    const now = performance.now(), c = AU.ctx, rdy = !!(c && this.n && this.on), t = rdy ? c.currentTime + 0.03 : 0, N = this.cnt;
    if (ev.k === 'sh') { const L = audioListener(); if (dist(L.x, L.y, ev.x, ev.y) < 1500) this.gun = 1; } // yakında silah: yer aç
    else if (ev.k === 'round') { this.wv = now + 1500; this.up = 1; this.rise = 0; N.ev++; } else if (ev.k === 'go') { N.ev++; stSnd('whistle', 0.35); this.cheer(0.9, 2.8, 'A'); if (rdy) this.horn(t + 0.2, 0.9, 1); }
    else if (ev.k === 'kill') {
      if (now - (this.kt || 0) < 250) return; this.combo = now - (this.kt || 0) < 5000 ? Math.min(3, (this.combo | 0) + 1) : 0; this.kt = now; N.ev++; const mine = ev.a === G.myId && ev.v !== G.myId, v = clamp(0.45 + this.combo * 0.16 + (ev.hs ? 0.1 : 0) + (mine ? 0.16 : 0), 0, 1);
      this.cheer(v, 1.5 + this.combo * 0.5, mine || this.combo > 1 ? 'A' : 'O', ev.v === G.myId ? 0.82 : 0.95); if (rdy) { if (mine || this.combo) for (let i = 0; i < 3; i++) this.clap(t + 0.45 + i * 0.22 + Math.random() * 0.05, 0.6); if (this.combo > 1) this.horn(t + 0.3, 0.6, 0.9); }
    } else if (ev.k === 'plant') { N.ev++; this.cheer(0.9, 3, 'O', 0.86); if (rdy) this.horn(t + 0.2, 1, 0.8); } else if (ev.k === 'ult') { N.ev++; this.cheer(0.4, 1.6, 'O', 1.05); }
    else if (ev.k === 'rend' || ev.k === 'over') { // GOL!
      N.ev++; this.cheer(1.25, ev.k === 'over' ? 9 : 6, 'A', 0.97); this.wv = now + 900; if (rdy) { this.roll(t, 0.6, 0.7, 'amb'); for (const q of [0.25, 0.8, 1.5, 2.6]) this.horn(t + q, 0.5 + Math.random() * 0.5, 1); for (let i = 0; i < 7; i++) this.whist(t + 0.3 + Math.random() * 3.5, 1); } if (ev.k === 'rend' && ev.r !== 'arena') setTimeout(() => { if (this.on || stOn()) stSnd('whistle', 0.3); }, 250);
    }
  },
  /* ---------- her kare ---------- */
  want() { return !!(stOn() && G.running && S && !RP.on && !G.bye && AU.enabled && S.phase !== 'over'); },
  /* tribünün altı: her karonun sahaya yol uzaklığı ve sesin geldiği komşu karo */
  ways() { this.mp = CUR_MAP; const N = MW * MH, d = this.cov = new Int16Array(N).fill(-1), p = this.nxt = new Int32Array(N).fill(-1), q = []; for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (stPitch(x, y) && tileAt(x, y) !== T_WALL) { d[y * MW + x] = 0; q.push(y * MW + x); } for (let h = 0; h < q.length; h++) { const k = q[h], x = k % MW, y = (k / MW) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b, j = Y * MW + X; if (X < 0 || Y < 0 || X >= MW || Y >= MH || d[j] >= 0 || grid[j] === T_WALL) continue; d[j] = d[k] + 1; p[j] = k; q.push(j); } } },
  /* sesin geldiği yön: koridorda birkaç karo ilerisi; açıklık 1 saha … 0 derin tünel */
  from(L) { if (this.mp !== CUR_MAP) this.ways(); let k = clamp(Math.floor(L.y / TILE), 0, MH - 1) * MW + clamp(Math.floor(L.x / TILE), 0, MW - 1), d = Math.max(0, this.cov[k]); const o = Math.exp(-d / 6); for (let i = 0; i < 5 && this.nxt[k] >= 0; i++) k = this.nxt[k]; return { o, a: Math.atan2(((k / MW | 0) + 0.5) * TILE - L.y, (k % MW + 0.5) * TILE - L.x) }; },
  update() {
    const c = AU.ctx; if (!c) return; if (!this.want()) { if (this.on) this.stop(); return; }
    if (!this.q || this.q.length) { const T = performance.now(); if (T - (this.pt || 0) < 80) return; this.pt = T; } if (!this.prep()) return; if (!this.n) this.n = this.build(c); const n = this.n, now = c.currentTime;
    if (!this.on) { this.on = true; this.step = 0; this.nextT = this.t0 = now + 0.1; this.st = [0, 0.016, 0.032, 0.026, 0.01, 0.02].map(base => ({ base, det: 0, late: base, lost: 0, v: 1 })); this.loops(true); n.out.gain.cancelScheduledValues(now); n.out.gain.setTargetAtTime(1, now, 0.4); this.ph = ''; }
    // raunt başı: aynı raunt = herkeste aynı parça
    const ph = S.phase === 'planted' ? 'planted' : S.phase === 'live' ? 'live' : S.phase === 'buy' ? 'buy' : 'end', tr = Math.max(0, (S.round || 1) - 1) % MUS.TRACKS.length; if (ph !== this.ph || tr !== this.tr) { const nb = ph === 'buy' || tr !== this.tr; this.ph = ph; if (nb) { this.tr = tr; this.bpm = 100 + tr * 4; this.step = 0; this.nextT = this.t0 = now + 0.12; if (ph === 'buy') { UIS.msgs.push({ text: '♪ TRİBÜNLER SÖYLÜYOR: ' + MUS.TRACKS[tr].name, col: '#ffd166', t: 3 }); if (UIS.msgs.length > 4) UIS.msgs.shift(); } } }
    if (ph === 'buy' && !this.rise && S.phaseT < 3.4 && S.phaseT > 0.6 && !CINE.on) { this.rise = 1; this.riser(S.phaseT); } if (ph !== 'buy') this.rise = 0; if (ph === 'planted') this.pl = clamp(1 - S.bomb.t / Math.max(1, BOMB_TIME), 0, 1);
    // yer açma: bir takımda tek kişi kaldı / yakında silah
    let h = 0; if (ph === 'live' && !arOn()) { const al = [0, 0], tm = [0, 0]; for (const p of S.players) if (p.team < 2) { tm[p.team]++; if (p.alive) al[p.team]++; } if (tm[0] > 1 && tm[1] > 1 && Math.min(al[0], al[1]) === 1) h = 1; } this.hush += (h - this.hush) * 0.03; this.gun *= 0.965;
    const L = audioListener(), r = stRect(), F = this.from(L), yt = typeof YTM !== 'undefined' && YTM.mu ? 1 : 0, qt = (1 - 0.85 * this.hush) * (1 - 0.5 * this.gun) * (L.deaf ? 0.08 : 1), sg = yt ? 0 : MUS.vol * 0.4 * (ph === 'buy' ? 1 : ph === 'live' ? 0.6 : 0.8) * qt * (G.paused ? 0.5 : 1), ag = (AU.cv.f === undefined ? 1 : AU.cv.f) * 0.5 * (yt ? 0.35 : 1) * (1 - 0.35 * this.gun) * (L.deaf ? 0.08 : 1), bg = (ph === 'buy' ? 0.34 : 0.2) * (1 - 0.6 * this.hush) + (ph === 'planted' ? 0.16 * this.pl : 0);
    CR_SEC.forEach(([fx, fy], i) => {
      const s = n.sec[i], X = r.x0 + (r.x1 - r.x0) * fx + (fx === 0 ? -420 : fx === 1 ? 420 : 0), Y = (r.z0 + r.z1) / 2 + fy * ((r.z1 - r.z0) / 2 + 420), d = Math.hypot(X - L.x, Y - L.y), near = 1 / (1 + d / 2400); s.song.gain.setTargetAtTime(sg, now, 0.25); s.amb.gain.setTargetAtTime(ag, now, 0.2); s.bed.gain.setTargetAtTime(bg, now, 0.5);
      s.dry.gain.setTargetAtTime(2 * near * (0.45 + 0.55 * F.o), now, 0.2); s.air.frequency.setTargetAtTime(1500 + 9500 * near * near, now, 0.2); s.dl.delayTime.setTargetAtTime(Math.min(0.2, d / 65000), now, 0.5);
      if (s.pan) { const a = angDiff(L.ang || 0, Math.atan2(Y - L.y, X - L.x)), b = angDiff(L.ang || 0, F.a), ux = Math.sin(a) * F.o + Math.sin(b) * (1 - F.o), uz = -(Math.cos(a) * F.o + Math.cos(b) * (1 - F.o)), P = s.pan; if (P.positionX) { P.positionX.setTargetAtTime(ux, now, 0.06); P.positionY.setTargetAtTime(0.3, now, 0.06); P.positionZ.setTargetAtTime(uz, now, 0.06); } else P.setPosition(ux, 0.3, uz); }
    });
    n.lp.frequency.setTargetAtTime(520 + 11500 * Math.pow(F.o, 1.6), now, 0.2); n.wet.gain.setTargetAtTime(0.22 * (0.5 + 0.5 * F.o), now, 0.2);
    if (this.nextT < now - 0.3) this.nextT = now + 0.03; const sd = 60 / this.bpm / 4; while (this.nextT < now + 0.2) { if (!yt && MUS.vol > 0.001) this.sched(this.step, this.nextT); this.step++; this.nextT += sd; }
  },
  stop() { this.on = false; this.ph = ''; const now = AU.ctx.currentTime; this.loops(false); this.n.out.gain.cancelScheduledValues(now); this.n.out.gain.setTargetAtTime(0, now, 0.35); for (const s of this.n.sec) for (const g of [s.rA.gain, s.rO.gain]) { g.cancelScheduledValues(now); g.setTargetAtTime(0.0001, now, 0.4); } },
  /* görüntü: b vuruş sayacı, e coşku 0..1.4, w dalganın dilimi (-1 yok) */
  vis(t) {
    const now = performance.now(); this.up *= Math.pow(0.5, Math.min(0.1, (now - (this.vt || now)) / 1000) / 1.6); this.vt = now; const b = this.on && AU.ctx ? (AU.ctx.currentTime - this.t0) * this.bpm / 60 : t * 1.7, ph = S && G.running ? S.phase : 'menu', w = (now - this.wv) / 9000 * ST_NS;
    return { b, e: Math.min(1.4, (ph === 'buy' ? 0.95 : ph === 'live' ? 0.72 - 0.6 * this.hush : ph === 'planted' ? 0.75 + 0.5 * this.pl : ph === 'end' || ph === 'over' ? 1.1 : 0.55) + this.up * 0.6), w: w >= 0 && w < ST_NS * 1.15 ? w % ST_NS : -1 };
  }
};
