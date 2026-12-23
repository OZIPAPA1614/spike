/* =====================================================================
   03pm · METRO (mantık): üç hat, 20 istasyon (şehir + yedi kasaba + ada); kaldırımdaki girişten [F] ile inilir, trene binilir, istenen durakta inilir. Çizim 07wk.
   · İstasyon ve tren, binaların içi gibi (03pk IN) yerinde ama yerin altındadır (IN.h = MT_H); IN.q.mt = istasyon no. u hat boyunca, v karşıdan karşıya: ada peron |v| < 125, raylar ±188.
   · Bekleyen / gelen trenler saatin işlevidir (mtTrain), herkes aynı treni görür. Binince yolculuk kendi ekranında (MTR.r): oyuncu yerinde durur, istasyon ve tünel akar; yolun ortasında konum öbür istasyona taşınır.
   · v > 0 rayı listede ileri (dir 1), v < 0 rayı geri gider. Son durakta tren yön değiştirir. KASABA (M1–M3) ve ŞEHİR MERKEZİ'nde (M1–M2) hat değiştirilir (aktarma).
   ===================================================================== */
const MT_H = -420, MT_L = 1500, MT_W = 520, MT_C = 206, MT_TV = 188, MT_CY = 36, MT_RT = 12, MT_RD = 4200, MT_DW = 11;
const MT_LN = [{ n: 'M1', c: [0.86, 0.2, 0.19], s: '#e23b3b' }, { n: 'M2', c: [0.13, 0.46, 0.86], s: '#1f7ae0' }, { n: 'M3', c: [0.12, 0.62, 0.36], s: '#1f9d58' }];
const MT_ST = (() => { // [hat, x, y, ad]; sıra hattın sırasıdır. Şehirdekiler kavşağa, kasabalardakiler merkezin yanındaki boş yere oturur (mtDoors)
  const T = k => CY_TN.find(t => t.id === k), t = (l, k) => [l, T(k).x, T(k).y, T(k).n], c = (l, x, y, n) => { const p = cySnap(x, y); return [l, p[0], p[1], _tw([n])[0]]; }, K = ['KASABA', 'TOWN', 'LE BOURG', 'EL PUEBLO', 'ГОРОДОК', '小镇'], M = ['ŞEHİR MERKEZİ', 'CITY CENTRE', 'CENTRE-VILLE', 'CENTRO', 'ЦЕНТР ГОРОДА', '市中心'], kn = _tw([K])[0];
  return [
    t(0, 'gunes'), [0, 6480, 6060, kn], c(0, 6000, 15000, ['ŞEHİR KAPISI', 'CITY GATE', 'PORTE DE LA VILLE', 'PUERTA DE LA CIUDAD', 'ГОРОДСКИЕ ВОРОТА', '城门']), c(0, 4000, 23000, ['BÜYÜK PARK', 'GRAND PARK', 'GRAND PARC', 'GRAN PARQUE', 'БОЛЬШОЙ ПАРК', '大公园']), c(0, 4000, 29000, M), c(0, 4000, 37000, ['GÜNEY MAHALLE', 'SOUTH SIDE', 'QUARTIER SUD', 'BARRIO SUR', 'ЮЖНЫЙ РАЙОН', '南区']), t(0, 'liman'),
    t(1, 'cam'), c(1, -8000, 27000, ['DAĞ YOLU', 'MOUNTAIN ROAD', 'ROUTE DE LA MONTAGNE', 'CAMINO DE LA MONTAÑA', 'ГОРНАЯ ДОРОГА', '山路']), c(1, -4000, 29000, ['BATI MAHALLE', 'WEST SIDE', 'QUARTIER OUEST', 'BARRIO OESTE', 'ЗАПАДНЫЙ РАЙОН', '西区']), c(1, 2000, 27000, ['NOVA KULESİ', 'NOVA TOWER', 'TOUR NOVA', 'TORRE NOVA', 'БАШНЯ NOVA', 'NOVA 大厦']), c(1, 4000, 29000, M), c(1, 8000, 31000, ['GÖK MEDYA', 'SKY MEDIA', 'CIEL MÉDIA', 'CIELO MEDIA', 'НЕБО МЕДИА', '天空传媒']), c(1, 16000, 33000, ['DOĞU YAKASI', 'EAST SIDE', 'RIVE EST', 'LADO ESTE', 'ВОСТОЧНЫЙ БЕРЕГ', '东岸']), t(1, 'cinar'),
    t(2, 'ova'), [2, 6480, 6060, kn], t(2, 'dere'), t(2, 'burun'), [2, CY.ix, CY.iy, _tw([['ADA MERKEZ', 'ISLAND CENTRE', 'CENTRE DE L’ÎLE', 'CENTRO DE LA ISLA', 'ЦЕНТР ОСТРОВА', '岛中心']])[0]]
  ].map(([l, x, y, n], i) => ({ i, l, x, y, n }));
})();
for (const s of MT_ST) { const L = MT_ST.filter(q => q.l === s.l); s.k = L.indexOf(s); s.nx = L[s.k + 1] || null; s.pv = L[s.k - 1] || null; s.tr = MT_ST.find(q => q !== s && q.x === s.x && q.y === s.y) || null; }
const mtLine = l => MT_ST.filter(q => q.l === l), mtGo = (s, d) => d > 0 ? s.nx : s.pv, mtEnd = (s, d) => { let q = s; while (mtGo(q, d)) q = mtGo(q, d); return q; }, mtNm = s => stL(s.n);
_tw([['METROYA İN', 'TAKE THE METRO', 'DESCENDRE AU MÉTRO', 'BAJAR AL METRO', 'СПУСТИТЬСЯ В МЕТРО', '进入地铁'], ['TRENE BİN', 'BOARD THE TRAIN', 'MONTER DANS LE TRAIN', 'SUBIR AL TREN', 'СЕСТЬ В ПОЕЗД', '上车（地铁）'], ['TRENDEN İN', 'GET OFF', 'DESCENDRE DU TRAIN', 'BAJAR DEL TREN', 'ВЫЙТИ ИЗ ПОЕЗДА', '下车（地铁）'], ['CADDEYE ÇIK', 'EXIT TO THE STREET', 'SORTIR DANS LA RUE', 'SALIR A LA CALLE', 'ВЫЙТИ НА УЛИЦУ', '出站'], ['HAT DEĞİŞTİR', 'CHANGE LINES', 'CHANGER DE LIGNE', 'CAMBIAR DE LÍNEA', 'ПЕРЕСАДКА', '换乘'], ['METRO', 'METRO', 'MÉTRO', 'METRO', 'МЕТРО', '地铁'], ['ÇIKIŞ', 'EXIT', 'SORTIE', 'SALIDA', 'ВЫХОД', '出口']]);
const MTR = { r: null, lt: [0, 0], ph: ['', ''], T: [], ev: 0 };
const mtOn = () => IN.on && IN.q && IN.q.mt !== undefined, mtSt = () => MT_ST[IN.q.mt];
/* istasyon kaydı (IN.q biçiminde) */
const mtQ = s => s.q || (s.q = { id: 'mt' + s.i, mt: s.i, cx: s.x, cy: s.y, w: 2200, d: 1000, lw: 1600, ld: 560, h: 0, st: 0, sb: 0, k: 'metro', sd: s.i * 77 + 5, big: 1, c: [0.8, 0.8, 0.8], D: [s.x, s.y, 0], p0: 105, pt: 150 });
/* caddedeki girişler: kaldırımın kenarında ince uzun merdiven kutusu [x, y, yön]; kasabada ve adada boş yer aranır */
function mtDoors() {
  if (MTR.d) return MTR.d; const free = (x, y, a) => { for (let u = -70; u <= 110; u += 30) for (const v of [-30, 0, 30]) { const X = x + Math.cos(a) * u - Math.sin(a) * v, Y = y + Math.sin(a) * u + Math.cos(a) * v; if (twHit(X, Y, 8, true) || twGround(X, Y) === 4 || twGround(X, Y) === 2 || twBldAt(X, Y)) return false; } return true; }; MTR.d = [];
const D = []; for (const s of MT_ST) { if (cyGrid(s.x, s.y) && cyOn(s.x, s.y)) { let o = null; for (const [sx, sy] of s.l === 1 ? [[-1, -1], [1, -1], [-1, 1], [1, 1]] : [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const x = s.x + sx * 140, y = s.y + (sy > 0 ? 840 : -1160); if (!o && free(x, y, sy * Math.PI / 2) && !D.some(d => Math.hypot(d[0] - x, d[1] - y) < 200)) o = [x, y, sy * Math.PI / 2, s.i]; } D.push(o || [s.x + 140, s.y + 840, Math.PI / 2, s.i]); continue; } let o = null; for (let r = s.x === 6480 ? 90 : 420; r < 2600 && !o; r += 40) for (let k = 0; k < 24 && !o; k++) { const q = k * 0.2618 + s.l, x = s.x + Math.cos(q) * r, y = s.y + Math.sin(q) * r; if (cyOn(x, y) && (cyLand0(x, y) < 300 || twCrvD(x, y) > 330)) continue; if (D.some(d => Math.hypot(d[0] - x, d[1] - y) < 260)) continue; for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) if (free(x, y, a)) { o = [x, y, a, s.i]; break; } } D.push(o || [s.x, s.y, 0, s.i]); } return MTR.d = D;
}
/* giriş kutusu sağlamdır (yürürken, arabayla) */
function mtHit(x, y, r) { for (const d of mtDoors()) { const dx = x - d[0], dy = y - d[1]; if (dx * dx + dy * dy > 12000) continue; const C = Math.cos(d[2]), S = Math.sin(d[2]), u = dx * C + dy * S, v = -dx * S + dy * C; if (u > -64 - r && u < 40 + r && Math.abs(v) < 27 + r) return true; } return false; }
function mtNear() { const me = RM.me; for (const d of mtDoors()) { const x = d[0] + Math.cos(d[2]) * 62, y = d[1] + Math.sin(d[2]) * 62; if (Math.hypot(me.x - d[0], me.y - d[1]) < 140 && Math.hypot(me.x - x, me.y - y) < 92) return { k: 'mt', u: 'gir', s: d[3], n: 'METROYA İN' }; } return null; }
/* ---------- tren ---------- */
/* s istasyonunda d yönündeki trenin yeri: { u, op: kapı açıklığı 0–1, st: gel | dur | git | yok, t: kalkışa / gelişe kalan sn } */
function mtTrain(s, d) {
  const T = twClock() + s.k * 7.3 + (d > 0 ? 0 : 17) + s.l * 5, p = ((T % MT_CY) + MT_CY) % MT_CY, L = 3400; if (p < 6) { const k = 1 - p / 6; return { u: -d * L * k * k, op: 0, st: 'gel', t: 6 - p }; }
  if (p < 6 + MT_DW) { const q = p - 6; return { u: 0, op: clamp(Math.min(q - 0.6, MT_DW - 1 - q) * 1.2, 0, 1), st: 'dur', t: MT_DW - q }; } if (p < 23) { const k = (p - 6 - MT_DW) / 6; return { u: d * L * k * k, op: 0, st: 'git', t: MT_CY - p + 6 }; } return { u: 1e5, op: 0, st: 'yok', t: MT_CY - p + 6 };
}
/* görünen tren: kendi yolculuğum varsa o ray bana göre */
function mtSee(d) { const r = MTR.r, s = mtSt(); if (r && r.d0 === d) { if (r.st === 'yol') return { u: 0, op: 0, st: 'yol', t: 0 }; return { u: 0, op: clamp(Math.min(r.t - 0.5, r.dw - 0.9 - r.t) * 1.2, 0, 1), st: 'dur', t: r.dw - r.t }; } const L = MTR.lv; if (L && L.d0 === d && L.i === s.i) { const u = L.t; if (u < 7) return { u: L.dir * 3400 * (u / 6) * (u / 6), op: 0, st: 'git', t: 9 }; } return mtTrain(s, d); }
/* yolculukta istasyonun kayması: + ileride */
function mtOff() { const r = MTR.r; if (!r || r.st !== 'yol') return 0; const k = clamp(r.t / MT_RT, 0, 1), s = MT_RD * (k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k)); return r.sw ? r.dir * (MT_RD - s) : -r.dir * s; }
const mtSpd = () => { const r = MTR.r; if (!r || r.st !== 'yol') return 0; const k = clamp(r.t / MT_RT, 0, 1); return MT_RD / MT_RT * 4 * Math.min(k, 1 - k); };
function mtSnd(k, v) { const c = AU.ctx; if (!c || !AU.enabled) return; try { const o = AU.out(v || 0.4, 0, 'f'), t = c.currentTime + 0.01; if (k === 'ding') { AU.tone(o, t, 0.5, 'sine', 784, 784, 0.16, 0.01); AU.tone(o, t + 0.28, 0.7, 'sine', 587, 587, 0.16, 0.01); } else if (k === 'kapi') { AU.noise(o, t, 0.5, 'bandpass', 900, 500, 0.3, 1.2); AU.noise(o, t + 0.45, 0.08, 'lowpass', 500, 200, 0.5, 1); } else if (k === 'gel') AU.noise(o, t, 5, 'lowpass', 160, 520, 0.5, 0.8); else if (k === 'git') AU.noise(o, t, 5, 'lowpass', 520, 140, 0.45, 0.8); else if (k === 'ray') { for (const q of [0, 0.13]) AU.noise(o, t + q, 0.07, 'lowpass', 320, 120, 0.55, 1); } } catch (e) { } }
/* ---------- hareket ---------- */
function mtFree(u, v, r) {
  const R = MTR.r; if (R) { const a = Math.abs(v - R.d0 * MT_TV); if (Math.abs(u) > 528 - r) return false; const c = Math.abs(((u + 543) % 362 + 362) % 362 - 181); /* vagonun ortasından uzaklık */ if (c > 170 - r && a > 24 - r * 0.5) return false; const dr = c < 22 || Math.abs(c - 118) < 22; return a < (dr ? 49 : 31) - r * 0.5; }
  if (Math.abs(v) > 122 - r || Math.abs(u) > 552 - r) return false; for (const b of IN.B) if (u > b[0] - r && u < b[2] + r && v > b[1] - r && v < b[3] + r) return false; return true;
}
function mtEnter(i, from) {
  const s = MT_ST[i], me = RM.me; stSnd('door', 0.4); MTR.r = null; MTR.lv = null; MTR.s0 = ''; const q = mtQ(s); Object.assign(IN, { on: true, q, f: 0, h: MT_H, c: MT_C, k: 'metro', t: RMV.t, w: 2200, d: 1000 }); mtBuild(s); const e = from === 'ak' ? 1 : -1; me.x = q.cx + e * 520; me.y = q.cy + (e < 0 ? 66 : -66); me.jz = me.jvz = 0; LOOK.yaw = e < 0 ? 0 : Math.PI; LOOK.pitch = 0; HM.fade = 1; showMsg(tl('METRO') + ' ' + MT_LN[s.l].n, mtNm(s), PAL.teal, 2.2);
}
function mtExit() { const s = mtSt(), d = mtDoors().find(q => q[3] === s.i), me = RM.me; inReset(); MTR.r = null; let x = d[0] + Math.cos(d[2]) * 84, y = d[1] + Math.sin(d[2]) * 84; for (let k = 0; k < 24 && !rmFree(x, y, 12); k++) { x = d[0] + Math.cos(d[2] + k * 0.52) * (84 + k * 3); y = d[1] + Math.sin(d[2] + k * 0.52) * (84 + k * 3); } me.x = x; me.y = y; me.jz = me.jvz = 0; LOOK.yaw = d[2]; HM.fade = 1; stSnd('door', 0.4); }
function mtUses() { // içeride: merdiven, tren kapısı
  const me = RM.me, u = me.x - IN.q.cx, v = me.y - IN.q.cy, R = MTR.r, s = mtSt(); if (R) return R.st === 'dur' && mtSee(R.d0).op > 0.5 ? { k: 'mt', u: 'in', n: 'TRENDEN İN' } : null;
  if (Math.abs(u) > 500 && Math.abs(v) < 118) return u > 0 && s.tr ? { k: 'mt', u: 'akt', n: 'HAT DEĞİŞTİR' } : { k: 'mt', u: 'cik', n: 'CADDEYE ÇIK' }; if (Math.abs(v) > 58 && Math.abs(u) < 545) { const d = v > 0 ? 1 : -1; if (mtSee(d).op > 0.5) return { k: 'mt', u: 'bin', d, n: 'TRENE BİN' }; } return null;
}
function mtUse(u) {
  const me = RM.me; if (u.u === 'gir') { mtEnter(u.s); return; } if (u.u === 'cik') { mtExit(); return; } if (u.u === 'akt') { mtEnter(mtSt().tr.i, 'ak'); return; }
  const q = IN.q, dx = me.x - q.cx, near = L => L.reduce((a, b) => Math.abs(b - dx) < Math.abs(a - dx) ? b : a), D = [-480, -362, -244, -118, 0, 118, 244, 362, 480];
  if (u.u === 'bin') { const w = mtSee(u.d), s = mtSt(); MTR.r = { d0: u.d, dir: mtGo(s, u.d) ? u.d : -u.d, st: 'dur', t: 1.8, dw: Math.max(3.4, w.t + 1.8), i: s.i }; me.x = q.cx + near(D); me.y = q.cy + u.d * MT_TV; LOOK.yaw = u.d > 0 ? -Math.PI / 2 : Math.PI / 2; mtSnd('ding', 0.3); }
  else if (u.u === 'in') { const R = MTR.r; me.x = q.cx + near(D); me.y = q.cy + R.d0 * 92; LOOK.yaw = R.d0 > 0 ? -Math.PI / 2 : Math.PI / 2; MTR.lv = { d0: R.d0, dir: R.dir, t: R.t - R.dw, i: IN.q.mt }; MTR.r = null; }
}
/* her karede: yolculuk, sesler, yolcuların yeri (03pk inTick'ten) */
function mtTick(dt) {
  const R = MTR.r, me = RM.me; if (MTR.lv) { const o = MTR.lv.t; MTR.lv.t += dt; if (o < 0 && MTR.lv.t >= 0) mtSnd('git', 0.35); if (MTR.lv.t > 7 && mtTrain(mtSt(), MTR.lv.d0).st !== 'dur') MTR.lv = null; }
  if (R) { const t0 = R.t; R.t += dt; if (R.st === 'dur') { if (t0 < R.dw - 1.4 && R.t >= R.dw - 1.4) mtSnd('kapi', 0.4); if (R.t >= R.dw) { R.st = 'yol'; R.t = 0; R.sw = 0; const n = mtGo(MT_ST[R.i], R.dir); showMsg(null, L2('Sonraki istasyon: {0}', 'Next station: {0}', [mtNm(n)]), PAL.teal); mtSnd('git', 0.4); } }
    else { if (!R.sw && R.t >= MT_RT / 2) { R.sw = 1; const a = IN.q, n = mtGo(MT_ST[R.i], R.dir), q = mtQ(n); me.x += q.cx - a.cx; me.y += q.cy - a.cy; R.i = n.i; IN.q = q; mtBuild(n, true); } R.rl = (R.rl || 0) + mtSpd() * dt; if (R.rl > 420) { R.rl = 0; mtSnd('ray', 0.28); } if (R.t >= MT_RT) { const s = MT_ST[R.i]; R.st = 'dur'; R.t = 0; R.dw = MT_DW; if (!mtGo(s, R.dir)) { R.dir = -R.dir; showMsg(mtNm(s), L2('Son durak', 'Last stop'), PAL.teal, 3); } else showMsg(mtNm(s), s.tr ? L2('Aktarma: {0}', 'Change here for {0}', [MT_LN[s.tr.l].n]) : '', PAL.teal, 3); mtSnd('ding', 0.35); mtSnd('kapi', 0.4); } } }
  else for (const d of [1, -1]) { const w = mtSee(d), i = d > 0 ? 1 : 0; if (MTR.ph[i] !== w.st) { if (w.st === 'gel') mtSnd('gel', 0.35); else if (w.st === 'dur') { mtSnd('kapi', 0.35); mtSnd('ding', 0.2); } else if (w.st === 'git' && MTR.ph[i]) mtSnd('git', 0.35); MTR.ph[i] = w.st; } }
  // yolcular: perondakiler istasyonla, trendekiler trenle birlikte kayar
  const o = mtOff(), W = [mtSee(-1), mtSee(1)]; for (const p of IN.P) { const w = p.td ? W[p.td > 0 ? 1 : 0] : null, s = w ? w.u : o; p.x = IN.q.cx + p.u0 + s; p.y = IN.q.cy + p.v0; p.vis = Math.abs(p.u0 + s) < 1500 ? 1 : 0; p.cx = p.x; p.cy = p.y; const da = angDiff(p.ang, Math.atan2(me.y - p.y, me.x - p.x)), dm = Math.hypot(me.x - p.x, me.y - p.y); p.hy += ((dm < 170 && Math.abs(da) < 1.4 ? clamp(da, -1, 1) : 0) - p.hy) * Math.min(1, dt * 5); }
}
const mtWhere = () => MTR.r ? tl('METRO') + ' ' + MT_LN[mtSt().l].n : tl('METRO') + ' ' + MT_LN[mtSt().l].n + ' · ' + mtNm(mtSt());

/* kameranın çarpacağı yer (yerel u, v, perondan yükseklik) */
function mtCam(u, v, h) { const R = MTR.r; if (R) return Math.abs(v - R.d0 * MT_TV) > 45 || Math.abs(u) > 535 || h > 112 || h < 6; if (Math.abs(u) > 740 || h < 4 && Math.abs(v) < 134) return true; const a = Math.abs(v); if (a > 246) return true; const tp = a < 120 ? 194 : a < 196 ? lerp(190, 160, (a - 120) / 76) : lerp(160, 70, (a - 196) / 50); if (h > tp) return true; for (const d of [-1, 1]) { const w = mtSee(d); if (Math.abs(u - w.u) < 575 && Math.abs(v - d * MT_TV) < 58) return true; } for (const b of IN.B) if (b[4] > 100 && u > b[0] - 6 && u < b[2] + 6 && v > b[1] - 6 && v < b[3] + 6) return true; return false; }
