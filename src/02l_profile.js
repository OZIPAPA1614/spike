/* =====================================================================
   02l · OYUNCU PROFİLİ: KART, UNVAN, SPREY (katalog + kodla çizim)
   · Kart arka planları ve 12 hazır sprey tuvalde çizilir (dış resim yok).
   · Seçimler ve açılanlar SHOP.prof.pr'de: { c: kart, t: unvan, s: sprey, u: { c: [], t: [], s: [] } }
     (yerelde ve hesapta bulutta saklanır). Kilitli olanlar ileride (ilerleme) profUnlock ile açılır.
   · Seçilenler kozmetikle (SHOP.cos → cosClean) odaya gider: cd kart · tl unvan · sp sprey.
   ===================================================================== */
const PCARDS = [
  { id: 'c0', n: 'Gece Mavisi' }, { id: 'c1', n: 'Kızıl Şerit' }, { id: 'c2', n: 'Altın Petek' }, { id: 'c3', n: 'Neon Izgara' },
  { id: 'c4', n: 'Orman Kamuflajı' }, { id: 'c5', n: 'Karbon Örgü' }, { id: 'c6', n: 'Fırtına' }, { id: 'c7', n: 'Okyanus' },
  { id: 'c8', n: 'Nova Patlaması', lock: '10 maç kazan' }, { id: 'c9', n: 'Kasa Avcısı', lock: '20 kasa aç' }, { id: 'c10', n: 'Efsane', lock: '100 maç kazan' }
];
const PTITLES = [
  { id: 'yeni', n: 'Yeni Ajan' }, { id: 'takim', n: 'Takım Oyuncusu' }, { id: 'gece', n: 'Gece Kuşu' }, { id: 'sessiz', n: 'Sessiz Gölge' },
  { id: 'telsiz', n: 'Telsizci' }, { id: 'kaptan', n: 'Kaptan' }, { id: 'ggwp', n: 'GG WP' },
  { id: 'keskin', n: 'Keskin Nişancı', lock: 'Atmaca ile 50 öldürme' }, { id: 'kilic', n: 'Kılıç Ustası', lock: 'Kılıçla 25 öldürme' },
  { id: 'kasa', n: 'Kasa Avcısı', lock: '20 kasa aç' }, { id: 'bomba', n: 'Bomba Uzmanı', lock: '15 bomba kur ya da imha et' },
  { id: 'duvar', n: 'Duvar Delen', lock: 'Duvardan 10 öldürme' }, { id: 'parkur', n: 'Parkur Kralı', lock: '5 parkur raundu kazan' },
  { id: 'efsane', n: 'Efsane', lock: '100 maç kazan' }
];
const PSPRAYS = [
  { id: 'gg', n: 'GG' }, { id: 'ez', n: 'EZ' }, { id: 'skull', n: 'Kuru Kafa' }, { id: 'fire', n: 'Alev' }, { id: 'heart', n: 'Kalp' },
  { id: 'crown', n: 'Taç', lock: 'Bir maçta MVP ol' }, { id: 'nova', n: 'NOVA' }, { id: 'laugh', n: 'Kahkaha' }, { id: 'thumb', n: 'Süper' },
  { id: 'qm', n: '?!' }, { id: 'star', n: 'Parlak Yıldız' }, { id: 'bolt', n: 'Yıldırım' }
];
const PKIND = { c: { L: PCARDS, M: {} }, t: { L: PTITLES, M: {} }, s: { L: PSPRAYS, M: {} } };
for (const k in PKIND) for (const it of PKIND[k].L) PKIND[k].M[it.id] = it;
const PROF_DEF = { c: 'c0', t: 'yeni', s: 'gg' };
const PKIND_AL = { card: 'c', title: 't', spray: 's', c: 'c', t: 't', s: 's' };

/* ---------- profil verisi (SHOP.prof.pr) ---------- */
function profFix(p) {
  const r = p.pr && typeof p.pr === 'object' ? p.pr : {}, u = r.u && typeof r.u === 'object' ? r.u : {};
  const L = (a, M) => Array.isArray(a) ? a.filter((id, i, A) => typeof id === 'string' && M[id] && M[id].lock && A.indexOf(id) === i) : [];
  const o = { c: '', t: '', s: '', u: { c: L(u.c, PKIND.c.M), t: L(u.t, PKIND.t.M), s: L(u.s, PKIND.s.M) } };
  for (const k of ['c', 't', 's']) { const it = PKIND[k].M[r[k]]; o[k] = it && (!it.lock || o.u[k].includes(it.id)) ? it.id : PROF_DEF[k]; }
  p.pr = o; return p;
}
function profData() { const p = SHOP.prof || SHOP.load(); if (!p.pr) profFix(p); return p.pr; }
/* sahip mi (kilitsizler herkesin) */
function profHas(kind, id) { const k = PKIND_AL[kind], it = k && PKIND[k].M[id]; if (!it) return false; return !it.lock || profData().u[k].includes(id); }
/* İLERLEME (sonraki aşama) için: kilitli kartı / unvanı / spreyi aç · 'ok' yeni açıldı, 'owned' zaten açık, 'bad' yok */
function profUnlock(kind, id, quiet) {
  const k = PKIND_AL[kind], it = k && PKIND[k].M[id]; if (!it) return 'bad';
  if (profHas(k, id)) return 'owned';
  profData().u[k].push(id); SHOP.bump();
  if (!quiet && typeof uiToast === 'function') uiToast(tl({ c: 'YENİ KART AÇILDI: ', t: 'YENİ UNVAN AÇILDI: ', s: 'YENİ SPREY AÇILDI: ' }[k]) + tl(it.n));
  if (typeof profRender === 'function') profRender();
  return 'ok';
}
/* seç (kilitliyse 'lock') */
function profSel(kind, id) {
  const k = PKIND_AL[kind], it = k && PKIND[k].M[id]; if (!it) return 'bad';
  if (!profHas(k, id)) return 'lock';
  const d = profData(); if (d[k] === id) return 'ok';
  d[k] = id; SHOP.bump(); return 'ok';
}
function profCos() { const d = profData(); return { cd: d.c, tl: d.t, sp: d.s }; }
/* ağdan gelen kart / unvan / sprey (host doğrular; bilinmeyen → varsayılan) */
function profCosClean(c) {
  c = c && typeof c === 'object' ? c : {};
  return { cd: PKIND.c.M[c.cd] ? c.cd : PROF_DEF.c, tl: PKIND.t.M[c.tl] ? c.tl : PROF_DEF.t, sp: PKIND.s.M[c.sp] ? c.sp : PROF_DEF.s };
}
function titleName(id) { const t = PKIND.t.M[id]; return t ? t.n : ''; }
function profBotCos() { const f = k => pick(PKIND[k].L.filter(x => !x.lock)).id; return { cd: f('c'), tl: f('t'), sp: f('s') }; }

/* ---------- KART ARKA PLANLARI ---------- */
function cardPaint(g, w, h, id) {
  const R = _prng(_hashStr('card' + id)), lg = (x0, y0, x1, y1, st) => { const q = g.createLinearGradient(x0, y0, x1, y1); st.forEach((c, i) => q.addColorStop(i / (st.length - 1), c)); return q; };
  g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip();
  switch (id) {
    case 'c1': { // kızıl çapraz şeritler
      g.fillStyle = lg(0, 0, w, h, ['#24080d', '#120509']); g.fillRect(0, 0, w, h);
      g.save(); g.translate(w * 0.62, 0); g.rotate(0.5);
      for (let i = -4; i < 7; i++) { g.fillStyle = i % 3 === 0 ? 'rgba(255,70,85,0.85)' : 'rgba(255,70,85,0.28)'; g.fillRect(i * h * 0.34, -h, h * (i % 3 === 0 ? 0.16 : 0.07), h * 4); }
      g.restore(); g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(0, h * 0.86, w, Math.max(1, h * 0.02));
      break;
    }
    case 'c2': { // altın petek
      g.fillStyle = lg(0, 0, 0, h, ['#3a2b07', '#151003']); g.fillRect(0, 0, w, h);
      const r = h * 0.17, dx = r * 1.732, dy = r * 1.5;
      g.lineWidth = Math.max(1, h * 0.018);
      for (let row = -1; row * dy < h + r; row++) for (let col = -1; col * dx < w + dx; col++) {
        const cx = col * dx + (row & 1 ? dx / 2 : 0), cy = row * dy, k = clamp(1 - cx / w, 0, 1);
        g.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; g[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath();
        g.strokeStyle = 'rgba(245,196,81,' + (0.25 + 0.55 * k) + ')'; g.stroke();
        if (R() < 0.12) { g.fillStyle = 'rgba(245,196,81,' + (0.2 + 0.3 * k) + ')'; g.fill(); }
      }
      break;
    }
    case 'c3': { // neon ızgara (synthwave)
      g.fillStyle = lg(0, 0, 0, h, ['#1a0633', '#3b0a52', '#0b0217']); g.fillRect(0, 0, w, h);
      const hz = h * 0.55;
      g.fillStyle = lg(0, h * 0.1, 0, hz, ['#ffd35a', '#ff3e9a']); g.beginPath(); g.arc(w * 0.72, hz, h * 0.32, Math.PI, 0); g.fill();
      g.fillStyle = '#1a0633'; for (let i = 0; i < 4; i++) g.fillRect(w * 0.72 - h * 0.33, hz - h * (0.05 + i * 0.07), h * 0.66, h * 0.022 * (4 - i) * 0.5);
      g.strokeStyle = 'rgba(255,62,200,0.75)'; g.lineWidth = Math.max(1, h * 0.012);
      for (let i = 0; i < 7; i++) { const y = hz + (h - hz) * Math.pow(i / 6, 1.7); g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      g.strokeStyle = 'rgba(62,220,255,0.6)';
      for (let i = -10; i <= 10; i++) { g.beginPath(); g.moveTo(w * 0.5 + i * w * 0.04, hz); g.lineTo(w * 0.5 + i * w * 0.2, h); g.stroke(); }
      break;
    }
    case 'c4': { // orman kamuflajı
      g.fillStyle = '#3b4a2a'; g.fillRect(0, 0, w, h);
      for (const col of ['#2b3a1f', '#5a5a34', '#1c2414', '#6b6340']) { g.fillStyle = col; for (let i = 0; i < 9; i++) _smooth(g, _blobPts(R, R() * w, R() * h, h * (0.12 + R() * 0.16), 8), 0, 0); }
      break;
    }
    case 'c5': { // karbon örgü
      g.fillStyle = '#121417'; g.fillRect(0, 0, w, h);
      const s = Math.max(4, h * 0.09);
      for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) {
        const on = ((x / s | 0) + (y / s | 0)) & 1;
        g.fillStyle = lg(x, y, x + (on ? s : 0), y + (on ? 0 : s), on ? ['#2c3036', '#16181c'] : ['#1e2126', '#3a3f46']); g.fillRect(x + 0.5, y + 0.5, s - 1, s - 1);
      }
      g.fillStyle = lg(0, 0, w, 0, ['rgba(255,255,255,0)', 'rgba(255,255,255,0.12)', 'rgba(255,255,255,0)']); g.fillRect(0, 0, w, h);
      break;
    }
    case 'c6': { // fırtına: mor gök, şimşekler
      g.fillStyle = lg(0, 0, 0, h, ['#1b0f38', '#2c1650', '#0c0718']); g.fillRect(0, 0, w, h);
      for (let i = 0; i < 3; i++) {
        const p = _walk(R, w * (0.35 + i * 0.25), -4, 9, h * 0.13, 1.6, Math.PI / 2 + (R() - 0.5) * 0.6);
        g.lineCap = 'round'; g.lineJoin = 'round';
        g.strokeStyle = 'rgba(180,140,255,0.35)'; g.lineWidth = Math.max(3, h * 0.07); _strokeP(g, p, 0, 0);
        g.strokeStyle = '#f3ecff'; g.lineWidth = Math.max(1, h * 0.022); _strokeP(g, p, 0, 0);
      }
      break;
    }
    case 'c7': { // okyanus dalgaları
      g.fillStyle = lg(0, 0, 0, h, ['#0b4f7a', '#06263f']); g.fillRect(0, 0, w, h);
      for (let i = 0; i < 6; i++) {
        const y0 = h * (0.25 + i * 0.15), A = h * 0.05, f = 6 + i;
        g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 4) g.lineTo(x, y0 + Math.sin(x / w * f + i) * A); g.lineTo(w, h); g.closePath();
        g.fillStyle = 'rgba(' + (40 + i * 10) + ',' + (150 + i * 14) + ',' + (200 + i * 8) + ',0.16)'; g.fill();
      }
      break;
    }
    case 'c8': { // nova patlaması
      g.fillStyle = '#160609'; g.fillRect(0, 0, w, h);
      const cx = w * 0.78, cy = h * 0.5;
      for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; g.fillStyle = i & 1 ? 'rgba(255,70,85,0.3)' : 'rgba(245,196,81,0.22)'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * w, cy + Math.sin(a) * w); g.lineTo(cx + Math.cos(a + 0.11) * w, cy + Math.sin(a + 0.11) * w); g.fill(); }
      const rg = g.createRadialGradient(cx, cy, 0, cx, cy, h * 0.6); rg.addColorStop(0, 'rgba(255,240,200,0.95)'); rg.addColorStop(0.25, 'rgba(255,70,85,0.6)'); rg.addColorStop(1, 'rgba(255,70,85,0)');
      g.fillStyle = rg; g.fillRect(0, 0, w, h); sprStar4(g, cx, cy, h * 0.3, '#ff4655');
      break;
    }
    case 'c9': { // kasa avcısı: altın-mor kırıklar
      g.fillStyle = lg(0, 0, w, h, ['#2a0f3d', '#140720']); g.fillRect(0, 0, w, h);
      for (let i = 0; i < 26; i++) {
        const x = R() * w, y = R() * h, s = h * (0.08 + R() * 0.28), a = R() * TAU;
        g.fillStyle = R() < 0.5 ? 'rgba(255,210,58,' + (0.2 + R() * 0.5) + ')' : 'rgba(211,44,230,' + (0.2 + R() * 0.45) + ')';
        g.beginPath(); g.moveTo(x + Math.cos(a) * s, y + Math.sin(a) * s); g.lineTo(x + Math.cos(a + 2.2) * s * 0.6, y + Math.sin(a + 2.2) * s * 0.6); g.lineTo(x + Math.cos(a + 4) * s * 0.5, y + Math.sin(a + 4) * s * 0.5); g.closePath(); g.fill();
      }
      break;
    }
    case 'c10': { // efsane: hologram gökkuşağı + parıltı
      g.fillStyle = lg(0, 0, w, h, ['#ff3ec8', '#7a5cff', '#2ee6d6', '#f5f07a', '#ff8a3d']); g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(10,6,20,0.38)'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) { const x = R() * w, y = R() * h, s = 0.6 + R() * 2.2; g.fillStyle = 'rgba(255,255,255,' + (0.35 + R() * 0.6) + ')'; g.fillRect(x, y, s, s); }
      g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = Math.max(1, h * 0.02); for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(w * (0.1 + i * 0.22), 0); g.lineTo(w * (0.1 + i * 0.22) - h * 0.6, h); g.stroke(); }
      break;
    }
    default: { // c0 gece mavisi: gece göğü
      g.fillStyle = lg(0, 0, w, h, ['#0e1d33', '#12405a', '#0b1626']); g.fillRect(0, 0, w, h);
      for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(220,240,255,' + (0.2 + R() * 0.6) + ')'; const s = 0.6 + R() * 1.6; g.fillRect(R() * w, R() * h, s, s); }
      g.fillStyle = lg(0, 0, w, 0, ['rgba(30,227,207,0)', 'rgba(30,227,207,0.16)', 'rgba(30,227,207,0)']); g.save(); g.translate(w * 0.5, 0); g.rotate(0.35); g.fillRect(-w * 0.1, -h, w * 0.2, h * 3); g.restore();
    }
  }
  g.restore();
}
const _CARDC = {};
function cardCanvas(id, w, h) {
  id = PKIND.c.M[id] ? id : PROF_DEF.c; w = w || 480; h = h || 144;
  const k = id + ':' + w + 'x' + h; if (_CARDC[k]) return _CARDC[k];
  const c = document.createElement('canvas'); c.width = w; c.height = h; cardPaint(c.getContext('2d'), w, h, id);
  return (_CARDC[k] = c);
}
const _CARDU = {};
function cardUrl(id) { id = PKIND.c.M[id] ? id : PROF_DEF.c; return _CARDU[id] || (_CARDU[id] = cardCanvas(id, 240, 72).toDataURL('image/png')); }
/* kart görseli: arka plan "kaplar" gibi (oran korunur, ortadan kırpılır) */
function cardBlit(g, id, x, y, w, h) {
  const c = cardCanvas(id), s = Math.max(w / c.width, h / c.height), sw = w / s, sh = h / s;
  g.drawImage(c, (c.width - sw) / 2, (c.height - sh) / 2, sw, sh, x, y, w, h);
}

/* ---------- SPREYLER (128×128, saydam zemin, sprey boya görünümü) ---------- */
function sprStar4(g, x, y, r, col) {
  g.fillStyle = col; g.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, rr = i & 1 ? r * 0.3 : r; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  g.closePath(); g.fill();
}
function sprayPaint(g, id) {
  const S0 = 128, R = _prng(_hashStr('spray' + id));
  g.clearRect(0, 0, S0, S0); g.lineJoin = 'round'; g.lineCap = 'round';
  const glow = (col, b) => { g.shadowColor = col; g.shadowBlur = b; };
  const word = (s, size, fill, stroke, y) => {
    g.font = '900 ' + size + 'px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
    glow(stroke, 6); g.lineWidth = size * 0.16; g.strokeStyle = stroke; g.strokeText(s, 64, y || 66);
    g.shadowBlur = 0; g.fillStyle = fill; g.fillText(s, 64, y || 66);
  };
  const drip = (col, n) => { g.fillStyle = col; for (let i = 0; i < n; i++) { const x = 26 + R() * 76, y = 78 + R() * 10, l = 8 + R() * 22; g.fillRect(x, y, 2.6, l); g.beginPath(); g.arc(x + 1.3, y + l, 2.2, 0, TAU); g.fill(); } };
  switch (id) {
    case 'gg': word('GG', 74, '#f5c451', '#3a2300'); drip('#f5c451', 4); break;
    case 'ez': word('EZ', 76, '#2ee6d6', '#ff3e9a'); drip('#2ee6d6', 3); break;
    case 'qm': word('?!', 86, '#ff4655', '#ffffff'); break;
    case 'nova': {
      word('NOVA', 44, '#ece8e1', '#1a1d24', 78);
      sprStar4(g, 64, 36, 22, '#ff4655'); g.fillStyle = '#ffe2e5'; g.beginPath(); g.arc(64, 36, 3.5, 0, TAU); g.fill();
      break;
    }
    case 'skull': {
      glow('rgba(0,0,0,0.7)', 6); g.fillStyle = '#ece8e1';
      g.beginPath(); g.arc(64, 54, 36, Math.PI * 0.85, Math.PI * 2.15); g.lineTo(88, 88); g.lineTo(40, 88); g.closePath(); g.fill();
      g.fillRect(44, 84, 40, 18); g.shadowBlur = 0;
      g.fillStyle = '#16181c'; g.beginPath(); g.ellipse(50, 58, 10, 12, 0.2, 0, TAU); g.ellipse(78, 58, 10, 12, -0.2, 0, TAU); g.fill();
      g.beginPath(); g.moveTo(64, 70); g.lineTo(58, 82); g.lineTo(70, 82); g.closePath(); g.fill();
      for (let i = 0; i < 4; i++) g.fillRect(48 + i * 9, 92, 2.5, 10);
      g.fillStyle = '#ff4655'; g.beginPath(); g.arc(50, 58, 3, 0, TAU); g.arc(78, 58, 3, 0, TAU); g.fill();
      break;
    }
    case 'fire': {
      const fl = (s, col) => {
        g.fillStyle = col; g.beginPath(); g.moveTo(64, 118 - 4 * s);
        g.bezierCurveTo(20 + 8 * s, 112 - 6 * s, 26 + 10 * s, 60, 52 + 4 * s, 18 + 20 * s);
        g.bezierCurveTo(54, 44 + 10 * s, 66, 50 + 6 * s, 70, 40 + 16 * s);
        g.bezierCurveTo(80, 56 + 6 * s, 84, 30 + 18 * s, 84 - 2 * s, 22 + 26 * s);
        g.bezierCurveTo(110 - 10 * s, 60, 108 - 8 * s, 112 - 6 * s, 64, 118 - 4 * s); g.fill();
      };
      glow('rgba(255,90,20,0.8)', 10); fl(0, '#ff3d1f'); g.shadowBlur = 0; fl(1, '#ff8a1f'); fl(2, '#ffd23a');
      break;
    }
    case 'heart': {
      const ht = (s, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(64, 108 - s); g.bezierCurveTo(8 + s, 72, 18 + s, 18 + s, 64, 44 + s * 0.6); g.bezierCurveTo(110 - s, 18 + s, 120 - s, 72, 64, 108 - s); g.fill(); };
      glow('rgba(255,40,80,0.8)', 10); ht(0, '#d81b45'); g.shadowBlur = 0; ht(8, '#ff4f72');
      g.fillStyle = 'rgba(255,255,255,0.75)'; g.beginPath(); g.ellipse(42, 46, 8, 5, -0.6, 0, TAU); g.fill();
      break;
    }
    case 'crown': {
      glow('rgba(255,200,40,0.8)', 10); g.fillStyle = '#f5c451';
      g.beginPath(); g.moveTo(18, 96); g.lineTo(12, 38); g.lineTo(40, 62); g.lineTo(64, 24); g.lineTo(88, 62); g.lineTo(116, 38); g.lineTo(110, 96); g.closePath(); g.fill();
      g.shadowBlur = 0; g.fillStyle = '#c99a12'; g.fillRect(18, 90, 92, 12);
      for (const [x, y, c] of [[12, 38, '#ff4655'], [64, 24, '#2ee6d6'], [116, 38, '#ff4655']]) { g.fillStyle = c; g.beginPath(); g.arc(x, y, 6, 0, TAU); g.fill(); }
      for (const [x, c] of [[40, '#2ee6d6'], [64, '#ff4655'], [88, '#2ee6d6']]) { g.fillStyle = c; g.beginPath(); g.arc(x, 80, 5, 0, TAU); g.fill(); }
      break;
    }
    case 'laugh': {
      glow('rgba(0,0,0,0.6)', 6); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(64, 64, 46, 0, TAU); g.fill(); g.shadowBlur = 0;
      g.strokeStyle = '#3a2300'; g.lineWidth = 5; g.beginPath(); g.arc(46, 52, 9, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.beginPath(); g.arc(82, 52, 9, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
      g.fillStyle = '#5a0a0a'; g.beginPath(); g.moveTo(34, 70); g.quadraticCurveTo(64, 116, 94, 70); g.closePath(); g.fill();
      g.fillStyle = '#fff'; g.fillRect(42, 70, 44, 7);
      g.fillStyle = '#5ec8ff'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(64 + s * 40, 58); g.quadraticCurveTo(64 + s * 52, 78, 64 + s * 44, 84); g.quadraticCurveTo(64 + s * 34, 76, 64 + s * 40, 58); g.fill(); }
      break;
    }
    case 'thumb': {
      glow('rgba(0,0,0,0.6)', 6); g.fillStyle = '#ffb547';
      const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.fill(); };
      rr(44, 54, 52, 56, 12); rr(56, 16, 20, 50, 10); g.shadowBlur = 0;
      g.fillStyle = '#e08f20'; for (let i = 0; i < 3; i++) g.fillRect(70, 68 + i * 13, 26, 3);
      g.fillStyle = '#2b5fa8'; rr(22, 56, 24, 56, 6);
      break;
    }
    case 'star': {
      glow('rgba(255,210,60,0.9)', 12); g.fillStyle = '#ffd23a'; g.beginPath();
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i & 1 ? 22 : 54; g[i ? 'lineTo' : 'moveTo'](64 + Math.cos(a) * r, 66 + Math.sin(a) * r); }
      g.closePath(); g.fill(); g.shadowBlur = 0;
      g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.arc(56, 56, 6, 0, TAU); g.fill();
      break;
    }
    case 'bolt': {
      glow('rgba(255,230,60,0.9)', 10); g.fillStyle = '#ffe14a'; g.strokeStyle = '#3a2a00'; g.lineWidth = 5;
      g.beginPath(); g.moveTo(76, 8); g.lineTo(30, 72); g.lineTo(60, 72); g.lineTo(46, 120); g.lineTo(98, 50); g.lineTo(66, 50); g.lineTo(84, 8); g.closePath(); g.stroke(); g.fill();
      break;
    }
  }
  g.shadowBlur = 0;
  // sprey boyası: kenarlarda ince zerrecikler
  const d = g.getImageData(0, 0, S0, S0).data;
  for (let i = 0; i < 260; i++) {
    const x = R() * S0 | 0, y = R() * S0 | 0, a = d[(y * S0 + x) * 4 + 3];
    if (a < 40) continue;
    const ang = R() * TAU, r = 3 + R() * 7;
    g.fillStyle = 'rgba(' + d[(y * S0 + x) * 4] + ',' + d[(y * S0 + x) * 4 + 1] + ',' + d[(y * S0 + x) * 4 + 2] + ',' + (0.3 + R() * 0.5) + ')';
    g.fillRect(x + Math.cos(ang) * r, y + Math.sin(ang) * r, 1.4, 1.4);
  }
}
const _SPRC = {}, _SPRU = {};
function sprayCanvas(id) {
  id = PKIND.s.M[id] ? id : PROF_DEF.s; if (_SPRC[id]) return _SPRC[id];
  const c = document.createElement('canvas'); c.width = c.height = 128; sprayPaint(c.getContext('2d', { willReadFrequently: true }), id);
  return (_SPRC[id] = c);
}
function sprayUrl(id) { id = PKIND.s.M[id] ? id : PROF_DEF.s; return _SPRU[id] || (_SPRU[id] = sprayCanvas(id).toDataURL('image/png')); }

Object.assign(EN_EXACT, {
  'Kızıl Şerit': 'Crimson Stripe', 'Altın Petek': 'Golden Honeycomb', 'Neon Izgara': 'Neon Grid', 'Karbon Örgü': 'Carbon Weave', 'Fırtına': 'Storm',
  'Nova Patlaması': 'Nova Burst', 'Kasa Avcısı': 'Case Hunter', 'Efsane': 'Legend',
  'Yeni Ajan': 'New Agent', 'Takım Oyuncusu': 'Team Player', 'Gece Kuşu': 'Night Owl', 'Sessiz Gölge': 'Silent Shadow', 'Telsizci': 'Radio Operator', 'Kaptan': 'Captain',
  'Keskin Nişancı': 'Sharpshooter', 'Kılıç Ustası': 'Sword Master', 'Bomba Uzmanı': 'Bomb Expert', 'Duvar Delen': 'Wallbanger', 'Parkur Kralı': 'Parkour King',
  'Kuru Kafa': 'Skull', 'Alev': 'Flame', 'Kalp': 'Heart', 'Taç': 'Crown', 'Kahkaha': 'Laughing Face', 'Süper': 'Thumbs Up', 'Parlak Yıldız': 'Shining Star', 'Yıldırım': 'Thunderbolt',
  '10 maç kazan': 'Win 10 matches', '20 kasa aç': 'Open 20 cases', '100 maç kazan': 'Win 100 matches', 'Atmaca ile 50 öldürme': '50 kills with the Atmaca',
  'Kılıçla 25 öldürme': '25 sword kills', '15 bomba kur ya da imha et': 'Plant or defuse 15 bombs', 'Duvardan 10 öldürme': '10 wallbang kills',
  '5 parkur raundu kazan': 'Win 5 parkour rounds', 'Bir maçta MVP ol': 'Be the MVP of a match',
  'YENİ KART AÇILDI: ': 'NEW CARD UNLOCKED: ', 'YENİ UNVAN AÇILDI: ': 'NEW TITLE UNLOCKED: ', 'YENİ SPREY AÇILDI: ': 'NEW SPRAY UNLOCKED: '
});
