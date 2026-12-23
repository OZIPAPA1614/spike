/* =====================================================================
   03pk · BİNALARIN İÇİ: büyük şehirdeki her bina (gökdelenler dahil) ve kasabanın apartmanları gezilir. Kapıda [F] GİR → lobi → asansörle istediğin kat → teras.
   · Katlar yerinde kurulur: oyuncu gerçek konumundadır, yalnızca yüksekliği değişir (IN.h; rmFloor). Pencereden gerçek şehir görünür: bulunulan binanın dışı çizilmez (uBx, 07wh bkUni).
   · Kat planı binanın tohumundan: inPlan(q, kat) → tür (lobi, ofis, daire, otel, resto, spor, magaza, oyun, teras). Eşya 07wj inBuild: mesh + çarpışma kutuları (IN.B, bina merkezine göre) + insanlar (IN.P).
   · Odadaki öbür oyuncuların kat yüksekliği konum paketinin 8. alanıdır (p.fh).
   ===================================================================== */
const IN = { on: false, q: null, f: 0, h: 0, c: 0, w: 0, d: 0, B: [], P: [], U: [], k: '', t: 0, el: false };
const IN_N = { koy: ['Ev', 'House', 'Maison', 'Casa', 'Дом', '住宅'], mal: ['Malikane', 'Mansion', 'Manoir', 'Mansión', 'Особняк', '豪宅'], pent: ['Çatı Katı', 'Penthouse', 'Penthouse', 'Ático', 'Пентхаус', '顶层豪宅'], lobi: ['Lobi', 'Lobby', 'Hall', 'Vestíbulo', 'Вестибюль', '大堂'], ofis: ['Ofis', 'Office', 'Bureau', 'Oficina', 'Офис', '办公室'], daire: ['Daire', 'Apartment', 'Appartement', 'Apartamento', 'Квартира', '公寓'], otel: ['Otel Odaları', 'Hotel Rooms', 'Chambres d’hôtel', 'Habitaciones', 'Номера отеля', '酒店客房'], resto: ['Restoran', 'Restaurant', 'Restaurant', 'Restaurante', 'Ресторан', '餐厅'], spor: ['Spor Salonu', 'Gym', 'Salle de sport', 'Gimnasio', 'Спортзал', '健身房'], magaza: ['Mağaza', 'Store', 'Magasin', 'Tienda', 'Магазин', '商店'], oyun: ['Oyun Salonu', 'Game Room', 'Salle de jeux', 'Sala de juegos', 'Игровой зал', '游戏厅'], teras: ['Teras', 'Roof Terrace', 'Terrasse', 'Azotea', 'Терраса', '屋顶露台'] };
for (const k in IN_N) IN_N[k] = _tw([IN_N[k]])[0];
_tw([['GİR', 'ENTER', 'ENTRER', 'ENTRAR', 'ВОЙТИ', '进入'], ['DIŞARI ÇIK', 'GO OUT', 'SORTIR', 'SALIR', 'ВЫЙТИ', '出去'], ['ASANSÖR', 'ELEVATOR', 'ASCENSEUR', 'ASCENSOR', 'ЛИФТ', '电梯'], ['KIYAFET DENE', 'TRY CLOTHES', 'ESSAYER', 'PROBARSE ROPA', 'ПРИМЕРИТЬ', '试穿'], ['{0}. KAT', 'FLOOR {0}', 'ÉTAGE {0}', 'PISO {0}', 'ЭТАЖ {0}', '{0} 楼']]);
/* bina tanımı */
function inCity(b, q) { return q.inq || (q.inq = { id: 'c' + b.i + '_' + b.j + '_' + q.n, cx: q.cx, cy: q.cy, w: q.x1 - q.x0, d: q.y1 - q.y0, h: q.h, st: q.st, sb: q.sb && q.h > 900, k: b.k, ht: q.ht || b.k === 'palas' ? 1 : 0, sd: Math.abs(b.i * 131 + b.j * 17) + q.n * 7 + 3, big: q.st > 8, c: q.c, D: cyDoor(b, q), p0: 105, pt: 150 }); }
function inTown(b) { return b.inq || (b.inq = (() => { const p = b.P(b.W / 2, 0); return { id: 'a' + b.id, tw: b, cx: (b.x0 + b.x1) / 2, cy: (b.y0 + b.y1) / 2, w: b.x1 - b.x0, d: b.y1 - b.y0, h: b.h2, st: 2, k: 'apt', sd: Math.round(b.x0 * 0.3 + b.y0), c: b.c, D: [p[0], p[1], b.a], p0: 114, pt: 150 }; })()); }
/* kasaba evi ve malikane (hm: asansörsüz ev, nk: üst kat sayısı, g: zeminin yüksekliği, D2: arka kapı). EV_G zemin katın tavanı (tip: 07we_evler) */
const EV_G = [140, 104, 106, 134, 146, 104, 92, 128, 106, 110];
function inEv(b) { return b.inq || (b.inq = (() => { const A = evAx(b), p = A.P(A.W / 2, 0), tp = b.tp || 0; return { id: 'e' + Math.round(b.cx) + '_' + Math.round(b.cy), hm: 1, ev: b, tp, nk: [0, 1, 1, 0, 0, 0, 1, 0, 1, 0][tp], cx: b.cx, cy: b.cy, w: b.x1 - b.x0, d: b.y1 - b.y0, h: b.h, st: 0, k: 'ev', sd: Math.abs(Math.round(b.cx * 0.7 + b.cy * 1.3)) % 9973, c: b.c, D: [p[0], p[1], A.an], p0: EV_G[tp] + 6, pt: 104, g: cyH(b.cx, b.cy) }; })()); }
function inMal() { const m = plAll().find(q => q.k === 'mal'); if (!m) return null; return m.inq || (m.inq = { id: 'mal', hm: 1, mal: 1, nk: 1, cx: m.x + 90, cy: m.y, w: 480, d: 860, h: 316, st: 1, k: 'mal', sd: 77, c: [0.95, 0.94, 0.9], D: [m.x + 330, m.y, 0], D2: [m.x - 150, m.y, Math.PI], p0: 156, pt: 154, g: m.h }); }
const inCount = q => q.hm ? q.nk : q.big ? 0 : Math.max(0, Math.floor((q.h - q.p0 - 8) / q.pt)); // lobi ile teras arasındaki kat sayısı
const inBase = (q, f) => (q.g || 0) + (f === 0 ? 2.4 : f > inCount(q) ? q.h + (q.tw ? 16 : 1) : q.p0 + (f - 1) * q.pt + 6);
const inCeil = (q, f) => f === 0 ? (q.big ? Math.min(q.h - 14, 220) : q.p0 - 6) : f > inCount(q) ? 900 : q.pt - 12;
const inDim = (q, f) => { const h = inBase(q, f), k = q.sb ? h < q.h * 0.42 ? 1 : h < q.h * 0.76 ? 0.8 : 0.56 : 1; return [q.w * k, q.d * k]; };
function inPlan(q, f) {
  const n = inCount(q); if (q.hm) return q.mal ? 'mal' : 'koy'; if (f === 0) return q.big ? 'magaza' : 'lobi'; if (f > n) return 'teras'; if (mlAt(q, f)) return 'pent'; /* satılık çatı katı (03pv) */ const r = _rnd(q.sd * 3.1 + f * 7.7), res = q.k === 'apt' || q.k === 'res', job = CY_JOB[q.k] && q.h > 2000;
  if (res) return 'daire'; if (q.ht) return f === n ? 'resto' : f === 1 ? (r < 0.5 ? 'spor' : 'magaza') : 'otel'; if (f === n && q.h > 1100) return 'resto'; if (f === 1) return r < 0.5 ? 'magaza' : 'spor'; if (job) return r < 0.86 ? 'ofis' : 'oyun'; if (q.st === 1 || q.st === 5 || q.st === 3) return r < 0.74 ? 'ofis' : r < 0.84 ? 'spor' : r < 0.93 ? 'oyun' : 'resto'; return q.k === 'mid' ? (r < 0.62 ? 'daire' : r < 0.85 ? 'ofis' : 'otel') : r < 0.4 ? 'otel' : r < 0.75 ? 'daire' : 'ofis';
}
const inName = (q, f) => stL(IN_N[inPlan(q, f)]);
const inHere = (x, y) => IN.on && Math.abs(x - IN.q.cx) < IN.q.w / 2 + 6 && Math.abs(y - IN.q.cy) < IN.q.d / 2 + 6;
/* kapısının önünde olduğum bina */
function inDoor() {
  const me = RM.me; if (!TW.on || TWM.on || IN.on || TWD.c || rmZone(me.x, me.y) !== 30) return null; const ok = D => Math.hypot(D[0] + Math.cos(D[2]) * 26 - me.x, D[1] + Math.sin(D[2]) * 26 - me.y) < 78 && Math.abs(angDiff(LOOK.yaw, D[2] + Math.PI)) < 1.15;
  if (cyOn(me.x, me.y)) { const g = cyGrid(me.x, me.y), b = g && cyBlk(g.i, g.j); if (b) for (const q of b.B) if (!q.skel && !q.vl && !q.film && !q.sah) { const n = q.ev ? inEv(q) : inCity(b, q); if (ok(n.D)) return n; } if (g) return null; for (const b of cyTnNear(me.x, me.y)) if (b.k === 'ev') { const n = inEv(b); if (ok(n.D)) return n; } const pq = plNear(me.x, me.y, 0); if (pq && pq.k === 'mal') { const n = inMal(); if (ok(n.D)) return n; if (ok(n.D2)) return Object.assign(Object.create(n), { bk: n }); } if (pq && pq.H) for (const b of pq.H) { const n = inEv(b); if (ok(n.D)) return n; } return null; }
  for (const b of TW_B) if (b.k === 'apt' && Math.abs(me.x - b.x0) < 700 && Math.abs(me.y - b.y0) < 700) { const n = inTown(b); if (ok(n.D)) return n; } return null;
}
function inGo(q, f, at) { // kata geç; at: [x, y, bakış]
  Object.assign(IN, { on: true, q, f, h: inBase(q, f), c: inCeil(q, f), k: inPlan(q, f), t: RMV.t }); const [w, d] = inDim(q, f); IN.w = w - 16; IN.d = d - 16; inBuild(q, f); const me = RM.me; if (!at) at = inSpot(); me.x = at[0]; me.y = at[1]; me.jz = me.jvz = 0; if (at[2] !== undefined) LOOK.yaw = at[2]; LOOK.pitch = 0; HM.fade = 1;
}
/* asansörün önü */
function inSpot() { if (IN.q.hm) return [IN.q.cx, IN.q.cy, IN.q.D[2] + Math.PI]; const a = IN.q.D[2], r = (Math.abs(Math.cos(a)) > 0.5 ? IN.cw : IN.cd) / 2 + 30; return [IN.q.cx + Math.cos(a) * r, IN.q.cy + Math.sin(a) * r, a]; }
function inEnter(q) { stSnd('door', 0.5); if (q.bk) { q = q.bk; inGo(q, 0, [0, 0]); RM.me.x = q.D2[0] + 52; RM.me.y = q.D2[1]; LOOK.yaw = 0; return; } const a = q.D[2]; inGo(q, 0, [0, 0]); const r = (Math.abs(Math.cos(a)) > 0.5 ? IN.w : IN.d) / 2 - 34; RM.me.x = q.cx + Math.cos(a) * r; RM.me.y = q.cy + Math.sin(a) * r; LOOK.yaw = a + Math.PI; }
/* evin katları arasında (07wr): basamağın ucuna */
function inStep(u) { const q = IN.q; inGo(q, u.to, [q.cx, q.cy]); const p = IN.xy(u.sx, u.sb), me = RM.me; let b = null; for (let r = 0; r < 130 && !b; r += 9) for (let k = 0; k < 12 && !b; k++) { const x = q.cx + p[0] + Math.cos(k * 0.524) * r, y = q.cy + p[1] + Math.sin(k * 0.524) * r; if (inFree(x, y, PR + 1)) b = [x, y]; } if (b) { me.x = b[0]; me.y = b[1]; } LOOK.yaw = q.D[2]; HM.fade = 0.8; stSnd('door', 0.25); }
function inExit(bk) { const D = bk === true && IN.q.D2 || IN.q.D, me = RM.me; IN.on = false; IN.P = []; me.x = D[0] + Math.cos(D[2]) * 34; me.y = D[1] + Math.sin(D[2]) * 34; me.jz = me.jvz = 0; LOOK.yaw = D[2]; HM.fade = 1; stSnd('door', 0.5); }
function inReset() { IN.on = false; IN.P = []; IN.q = null; }
/* çarpışma: dış duvar + eşyalar */
function inFree(x, y, r) { const u = x - IN.q.cx, v = y - IN.q.cy; if (mtOn()) return mtFree(u, v, r); if (Math.abs(u) > IN.w / 2 - r || Math.abs(v) > IN.d / 2 - r) return false; for (const b of IN.B) if (u > b[0] - r && u < b[2] + r && v > b[1] - r && v < b[3] + r) return false; return true; }
function inCam(x, y, h) { const u = x - IN.q.cx, v = y - IN.q.cy; if (mtOn()) return mtCam(u, v, h - IN.h); if (Math.abs(u) > IN.w / 2 - 9 || Math.abs(v) > IN.d / 2 - 9) return IN.f <= inCount(IN.q); const z = h - IN.h; for (const b of IN.B) if (z < b[4] + 5 && b[4] > 50 && u > b[0] - 8 && u < b[2] + 8 && v > b[1] - 8 && v < b[3] + 8) return true; return false; }
/* yakındaki etkileşim */
function inNear() {
  const me = RM.me; if (!IN.on) { const q = inDoor(); return q && { k: 'gir', q, n: 'GİR' }; } if (mtOn()) return mtUses(); const u = me.x - IN.q.cx, v = me.y - IN.q.cy; let b = null, bd = 1e9; for (const o of IN.U) { const d = Math.hypot(o.x - u, o.y - v); if (d < (o.r || 70) && d < bd && Math.abs(angDiff(LOOK.yaw, Math.atan2(o.y - v, o.x - u))) < 1.3) { b = o; bd = d; } } return b;
}
function inUse(u) { if (u.k === 'mt') mtUse(u); else if (u.k === 'gir') inEnter(u.q); else if (u.k === 'cikis') inExit(); else if (u.k === 'asan') inLift(true); else if (u.k === 'gy') gyOpen(u.s); else if (u.k === 'ml') mlUseAt(u); else if (u.k === 'kat') inStep(u); else if (u.k === 'arka') inExit(true); }
function inTick(dt) {
  if (!IN.on) return; const me = RM.me, z = rmZone(me.x, me.y); if (z !== 30 || !inHere(me.x, me.y) || TWM.on) { inReset(); return; } if (mtOn()) { mtTick(dt); return; } const t = RMV.t; for (const p of IN.P) { const dm = Math.hypot(me.x - p.x, me.y - p.y); if (p.hold > 0) p.hold -= dt; const da = angDiff(p.ang, Math.atan2(me.y - p.y, me.x - p.x)); p.hy += ((dm < 170 && Math.abs(da) < 1.4 && p.act !== 'lie' ? clamp(da, -1, 1) : 0) - p.hy) * Math.min(1, dt * 5); if (p.kid && p.r) { const T = twClock() * 0.9 + p.i, x = p.cx + Math.cos(T) * p.r, y = p.cy + Math.sin(T * 1.3) * p.r * 0.6; p.ang = Math.atan2(y - p.y, x - p.x); p.spd = p.hold > 0 ? 0 : 70; if (!(p.hold > 0)) { p.x = x; p.y = y; } p.ph += dt * p.spd * 0.105; } } void t;
}
const inWhere = () => mtOn() ? mtWhere() : IN.q.hm && mlIn() ? stL(MLH[mlIn()].n) + (IN.f ? ' · ' + L2('{0}. KAT', 'FLOOR {0}', [IN.f]) : '') : stL(IN_N[IN.k]) + (IN.f && IN.f <= inCount(IN.q) ? ' · ' + L2('{0}. KAT', 'FLOOR {0}', [IN.f]) : '');
/* dükkânlardaki deneme yerleri: müşterinin durduğu nokta */
for (const id of ['giyim', 'ayak', 'optik', 'kuyum']) { const q = TW_PL[id + '.c1']; RM_USE.push({ x: q[0], y: q[1], r: 74, k: 'gy', s: id, n: 'KIYAFET DENE' }); }
