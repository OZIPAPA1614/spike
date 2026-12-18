/* =====================================================================
   02y · GÜNLÜK: giriş ödülü (7 günlük seri) + mağazanın günlük paketleri (mantık; ekran: 08zh menü köşesi, 02h mağaza sekmesi 'dl')
   · Profil alanı dy = { d: son ödül günü ('2026-12-19'), n: serinin kaçıncı günü (1–7) }. Bir gün atlanırsa seri başa döner; 7. günden sonra yeni seri.
     Bulut birleştirme (dyMerge, SHOP.cloud): öteki cihazda alınmış daha yeni günün gems'i kazanan profile eklenir, aynı gün iki kez verilmez.
   · Paketler: her gün 3 tane, tarihe göre herkeste aynı (dealsFor). Her havuz karıştırılıp sırayla gezilir: hepsi bitmeden aynı eşya yeniden gelmez.
     Yalnızca mağazada satılan eşyalar (kasa / battle pass eşyası yok). Sahip olunan eşyanın parası alınmaz: fiyat = eksik eşyaların toplamı × (1 − indirim).
   ===================================================================== */
const DY_R = [25, 30, 40, 50, 60, 75, 150];
const DL_P = { // havuzlar: [tür, en az, en çok fiyat]
  ws0: ['ws', 0, 400], ws1: ['ws', 450, 1300], ws2: ['ws', 1500, 1e9], cs0: ['cs', 0, 450], cs1: ['cs', 500, 1500], cs2: ['cs', 1600, 1e9], kf0: ['kf', 0, 2000], kf1: ['kf', 2200, 1e9]
};
const DEALS = [
  { k: 'a', n: 'BAŞLANGIÇ PAKETİ', off: 30, it: [['ws0', 1], ['cs0', 1]], c: '#4b9dff' },
  { k: 'b', n: 'USTA PAKETİ', off: 40, it: [['ws1', 1], ['cs1', 1], ['kf0', 1]], c: '#c45bff' },
  { k: 'c', n: 'EFSANE PAKETİ', off: 50, it: [['ws2', 2], ['cs2', 1], ['kf1', 1]], c: '#ffc23a' }
];
function dayNum(t) { const d = new Date(t); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); }
function dayLeft(t) { const d = new Date(t); d.setHours(24, 0, 0, 0); return Math.max(0, d.getTime() - t); }
const _dlC = {};
/* havuzun c. turundaki sıra: önceki turun son e eşyası bu turun başına gelmez (ortadakilerle yer değiştirir) */
function dealRow(pl, L, c, e) { const R = msShuffle(L, 'dl' + pl + c), P = msShuffle(L, 'dl' + pl + (c - 1)).slice(-e); for (let i = 0, m = e; i < e && i < R.length; i++) if (P.includes(R[i])) { while (m < R.length - e && P.includes(R[m])) m++; if (m < R.length - e) { const x = R[i]; R[i] = R[m]; R[m++] = x; } } return R; }
/* havuzdan günün n eşyası: karışık listede sırayla ilerler */
function dealPick(pl, n, day) {
  const [kind, lo, hi] = DL_P[pl], L = _dlC[pl] || (_dlC[pl] = SHOP_KIND[kind].list.filter(s => !s.ex && !s.bp && s.price >= lo && s.price <= hi).map(s => s.id)), out = [];
  for (let j = 0; out.length < n && j < n + L.length; j++) { const i = day * n + j, id = dealRow(pl, L, Math.floor(i / L.length), n * 2)[i % L.length]; if (!out.includes(id)) out.push(id); }
  return out.map(id => [kind, id]);
}
function dealsFor(day) { return DEALS.map(D => ({ k: D.k, n: D.n, off: D.off, c: D.c, day, it: D.it.reduce((a, [p, n]) => a.concat(dealPick(p, n, day)), []) })); }
/* bu oyuncuya göre fiyat: { full eksiklerin toplamı, pr indirimli, left eksik eşyalar } */
function dealPrice(D) { const p = SHOP.prof || SHOP.load(), left = D.it.filter(([k, id]) => !p[k].includes(id)), full = left.reduce((a, [k, id]) => a + SHOP_KIND[k].map[id].price, 0); return { left, full, pr: Math.ceil(full * (100 - D.off) / 100 / 5) * 5 }; }
/* paketi al: bütün eşyalar profile girer, her türün ilki kuşanılır */
function dealBuy(k, day) {
  const now = dayNum(progNow()); if (day !== now) return 'late'; // gece yarısı geçti: liste değişti
  const D = dealsFor(now).find(d => d.k === k); if (!D) return 'bad'; const q = dealPrice(D), p = SHOP.prof; if (!q.left.length) return 'owned'; if (p.gems < q.pr) return 'gems';
  p.gems -= q.pr; const eq = {}; for (const [t, id] of q.left) { p[t].push(id); if (!eq[t]) { eq[t] = 1; p[SHOP_KIND[t].eq] = id; } } SHOP.bump(); return 'ok';
}
/* ---------- GİRİŞ ÖDÜLÜ ---------- */
function dyFix(p) { const d = p.dy && typeof p.dy === 'object' ? p.dy : {}; p.dy = { d: typeof d.d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d.d) ? d.d : '', n: clamp(d.n | 0, 0, 7) }; return p; }
/* can: bugün alınabilir · i: sıradaki gün (0–6) · n: alınmış gün sayısı (bu seride) */
function dyState() {
  const p = SHOP.prof || SHOP.load(), y = p.dy, now = progNow(), today = dayKey(now), d = new Date(now); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - 1); const run = y.d === today || y.d === dayKey(d.getTime());
  if (y.d >= today) return { can: false, i: y.n % 7, n: y.n }; const n = run ? y.n % 7 : 0; return { can: true, i: n, n };
}
function dyClaim() { const s = dyState(); if (!s.can) return 0; const p = SHOP.prof, g = DY_R[s.i]; p.gems += g; p.dy = { d: dayKey(progNow()), n: s.i + 1 }; SHOP.bump(); return g; }
function dyMerge(W, L) { if (!L.dy || !L.dy.d || L.dy.d <= W.dy.d) return false; W.gems += DY_R[clamp(L.dy.n, 1, 7) - 1]; W.dy = { d: L.dy.d, n: L.dy.n }; return true; }
