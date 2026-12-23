/* =====================================================================
   03pf · KASABADA GÜN DÖNGÜSÜ + UYKU + ODADA / KASABADA PİNG (mantık). Çizim ve mini harita: 07wd.
   · Ev ve kasaba (bölge 30+): bir gün 20 dakikadır — gündüz 12 dk, akşam 1 dk, gece 6,4 dk, sabah 40 sn (TD_T). Evdeki yatağa uzanınca gece geçer.
     Saat TD.t0'dan (günün başı) hesaplanır; odada host tutar ve herkese yollar ({t:'rm', k:'dn'}). İstasyonun ışığı AKŞAM MODU ayarıdır, değişmez;
     o ayar değişirse kasabanın saati de akşama / sabaha gider.
   · Uyumak için Dünya'daki oyuncuların en az yarısı yatakta olmalı ({k:'zz'}). Gece kasabalıların üçte ikisi evine gider (twHome).
   · PİNG (Z, R3, telefonda ◆): baktığın yer ya da kişi işaretlenir, 9 sn; odadaki herkes görür ({k:'pg'}).
   ===================================================================== */
const TD_T = { day: 720, dusk: 60, night: 384, dawn: 40 }, TD_C = TD_T.day + TD_T.dusk + TD_T.night + TD_T.dawn;
const TD = { t0: null, ev: null, n: 1, zz: false, lie: 0, hold: 0, f: 0, cnt: null, was: 0, cr: 0 };
try { TD.n = Math.max(1, localStorage.getItem('spk_day') | 0); } catch (e) { }
/* günün kaçıncı saniyesi */
function tdU() { if (window.__tdU !== undefined) return window.__tdU; if (TD.t0 === null) return 0; const u = twClock() - TD.t0; return ((u % TD_C) + TD_C) % TD_C; }
/* karanlık 0–1 */
function tdDk() { const u = tdU(), a = TD_T.day, b = a + TD_T.dusk, c = b + TD_T.night; return u < a ? 0 : u < b ? (u - a) / TD_T.dusk : u < c ? 1 : 1 - (u - c) / TD_T.dawn; }
const tdNight = () => tdDk() > 0.5;
/* duvar saati: gündüz 07–20, akşam 20–21, gece 21–06, sabah 06–07 */
function tdHour() { const u = tdU(), T = TD_T, a = T.day, b = a + T.dusk, c = b + T.night; return (u < a ? 7 + u / a * 13 : u < b ? 20 + (u - a) / T.dusk : u < c ? 21 + (u - b) / T.night * 9 : 30 + (u - c) / T.dawn) % 24; }
function tdSet(u) { TD.t0 = twClock() - u; TD.was = tdNight(); }
const tdHost = () => RM.sp || NET.mode !== 'client';
function tdCast(w) { if (NET.mode === 'host' && !RM.sp) broadcast({ t: 'rm', k: 'dn', e: Math.round(tdU()), z: TD.cnt || 0, w: w ? 1 : 0, n: TD.n }); }
function tdRecv(d) { if (d.k !== 'dn' || tdHost()) return; const u = rmNum(d.e, 0, TD_C); if (TD.t0 === null || Math.abs(tdU() - u) > 4) tdSet(u); TD.cnt = Array.isArray(d.z) ? [d.z[0] | 0, d.z[1] | 0] : null; if (d.w) tdWake(clamp(d.n | 0, 1, 1e5)); }
/* sabah oldu */
function tdWake(n) {
  tdSet(0); if (n) TD.n = n; else TD.n++; try { localStorage.setItem('spk_day', TD.n); } catch (e) { } const z = TD.zz; TD.zz = false; TD.cnt = null; TD.hold = 0; TD.lie = 0; if (!RM.me || rmZone(RM.me.x, RM.me.y) < 30) return;
  if (z && (ST.bed === 8 || ST.bed === ML_BD)) stBed(-1); showMsg(L2('GÜNAYDIN', 'GOOD MORNING'), L2('{0}. gün başladı', 'Day {0} begins', [TD.n]), PAL.gold); tdBirds();
}
/* her kare (03pb hmTick) */
function tdTick(dt) {
  if (RM.sp || NET.mode !== 'client') { const e = rmDark() ? 1 : 0; if (TD.t0 === null) { tdSet(e ? TD_T.day + TD_T.dusk : 20); tdCast(); } else if (TD.ev !== null && TD.ev !== e) { tdSet(e ? TD_T.day + TD_T.dusk : 0); tdCast(); } TD.ev = e; }
  const me = RM.me, z = me ? rmZone(me.x, me.y) : 0, on = z > 29, nt = tdNight(); if (!on) { TD.zz = false; TD.f = 0; TD.was = nt; TD.lie = 0; return; }
  if (nt !== TD.was) { TD.was = nt; if (nt && !TD.zz) showMsg(L2('GECE OLDU', 'NIGHT HAS FALLEN'), L2('Evindeki yatağa uzanıp uyuyabilirsin', 'You can go home and sleep in your bed'), PAL.teal); else if (!nt) { if (NET.mode !== 'client' || RM.sp) { TD.n++; try { localStorage.setItem('spk_day', TD.n); } catch (e) { } } tdBirds(); } }
  // yatakta: gece olunca kendiliğinden uyur
  TD.lie = (ST.bed === 8 || ST.bed === ML_BD) ? TD.lie + dt : 0; const zz = (ST.bed === 8 || ST.bed === ML_BD) && nt && TD.lie > 1.1; if (zz !== TD.zz) { TD.zz = zz; if (!tdHost()) rmSend({ k: 'zz', s: zz ? 1 : 0 }); }
  TD.f = clamp(TD.f + (TD.zz ? dt / 1.3 : -dt / 1.6), 0, 1);
  if (tdHost()) { let n = 1, s = TD.zz ? 1 : 0; if (!RM.sp) for (const id in RM.P) { const p = RM.P[id]; if (p.rb || !p.got || rmZone(p.x, p.y) < 30) continue; n++; if (p.zz) s++; } const c = s ? [s, Math.ceil(n / 2)] : null, k = c && c.join(); if (k !== (TD.cnt && TD.cnt.join())) { TD.cnt = c; tdCast(); } TD.hold = c && nt && s >= c[1] ? TD.hold + dt : 0; if (TD.hold > 3.2) { const m = TD.n + 1; for (const id in RM.P) RM.P[id].zz = 0; const w = TD.zz; TD.zz = w; tdWake(m); tdCast(1); } }
  // gece dışarıda cırcır böcekleri
  if (nt && z === 30 && !TWD.c && !twBldAt(me.x, me.y)) { TD.cr -= dt; if (TD.cr < 0) { TD.cr = 1.6 + Math.random() * 2.6; const c = AU.ctx; if (c && AU.enabled) try { const o = AU.out(0.1, 0, 'f'), t = c.currentTime + 0.01, f = 3900 + Math.random() * 500; for (let i = 0; i < 9; i++) AU.tone(o, t + i * 0.055 + (i > 4 ? 0.2 : 0), 0.035, 'sine', f, f * 0.98, 0.1, 0.006); } catch (e) { } } }
}
function tdBirds() { const c = AU.ctx; if (!c || !AU.enabled) return; try { const o = AU.out(0.22, 0, 'f'), t = c.currentTime + 0.4; for (let i = 0; i < 12; i++) { const s = t + i * 0.27 + (i % 3) * 0.05, f = 2300 + (i * 733) % 1500; AU.tone(o, s, 0.09, 'sine', f, f * 1.35, 0.13, 0.01); AU.tone(o, s + 0.1, 0.07, 'sine', f * 1.3, f * 0.95, 0.1, 0.01); } } catch (e) { } }
/* gece evine giden kasabalılar: p.sl. Yakındaysan ya da görüyorsan yer değiştirmez; evlerin yataklarında uyurlar, yatağı olmayan apartmandadır */
function twHome(p, dm, nt, q) {
  if (!TD.bd) { TD.bd = {}; const used = new Set(TW_N.flatMap(q => q.st.map(s => s.k))), B = Object.keys(TW_PL).filter(k => /^H\d+\.bed$/.test(k) && !used.has(k)); for (const q of TW_N) if (!q.z && !q.w && !(q.l && q.l.k) && twSleeper(q) && B.length) TD.bd[q.id] = TW_PL[B.shift()]; }
  const g = !!nt && twSleeper(p); if (g !== !!p.sl) { const b = TD.bd[p.id], me = RM.me, seen = dm < 260 || (dm < 1500 && Math.abs(angDiff(LOOK.yaw, Math.atan2(q.y - me.y, q.x - me.x))) < 1.25) || (b && Math.hypot(b[0] - me.x, b[1] - me.y) < 300); if (!seen || TD.f > 0.95 || p.x0h === undefined) p.sl = g; } p.x0h = 1;
  if (!p.sl) return false; const b = TD.bd[p.id]; p.spd = 0; p.lag = 0; if (!b) { p.vis = 0; p.x = p.y = -9999; return true; } p.vis = 1; p.x = b[0]; p.y = b[1]; p.act = b[3]; p.k = ''; p.au = 0; p.ang = p.ca = b[2]; p.hy = 0; p.lx = p.x; p.ly = p.y; if (p.hold > 0) p.hold -= RMV.t - (p.hq || RMV.t); p.hq = RMV.t; return true;
}
const twSleeper = p => !p.e && !p.st.some(s => /^(hast|eczane|otel|itfa)\./.test(s.k)) && ((p.w ? TW_M[p.w] : p).i % 3) !== 0;

/* ---------- PİNG ---------- */
const KP = { pg: new Map(), last: [], big: false, dn: false };
const KP_LIFE = 9;
/* kameradan bakılan ilk duvar / yer / kişi */
function kpAim() {
  const me = RM.me, tw = TWM.on, c = GLX.cam, off = tw ? TWM.off : 0, yaw = LOOK.yaw, pt = LOOK.pitch, ux = Math.cos(yaw) * Math.cos(pt), uh = Math.sin(pt), uy = Math.sin(yaw) * Math.cos(pt), x0 = c[0], h0 = c[1], y0 = c[2], mx = tw ? 5000 : rmZone(me.x, me.y) > 29 ? 3600 : 1700; let D = mx;
  if (tw) { const [ox, oh] = flShiftOn(me.x - off), rc = raycast(x0 - ox, y0, Math.cos(yaw), Math.sin(yaw), mx); D = Math.min(mx, rc.hit ? rc.d / Math.max(0.2, Math.cos(pt)) : mx); const gh = (me.jz || 0) + oh - (me.jz > 0 && !FLR ? me.jz : 0); if (uh < -0.01) D = Math.min(D, (h0 - gh) / -uh); let e = null; for (const p of TWM.N || []) { const q = kpHit(p.x + ox - x0, (p.h || 0) + oh - h0, p.y - y0, ux, uh, uy); if (q && q < D) { D = q; e = p; } } return { x: e ? e.x + off : x0 - ox + ux * D + off, y: e ? e.y : y0 + uy * D, h: e ? (e.h || 0) : Math.max(0, h0 + uh * D - oh), e: e ? e.n : '' }; }
  const eye = RMV.third ? 150 : 20; for (let d = 10; d < mx; d += 9) { const x = x0 + ux * d, y = y0 + uy * d, h = h0 + uh * d; if (h <= rmFloor(x, y)) { D = d; break; } if (d < eye) continue; if ((cyOn(x, y) || y > 1140 && twEarth(x, y)) ? (cyOn(x, y) ? cyCam(x, y, h) : twCamHit2(x, y, h) || !twIn(x, y)) : !(x > 2600 && h > HMG.h) && !rmRectIn(x, y, 1) && !(x > 2600 && y > 1100)) { D = d; break; } }
  let e = ''; const L = Object.values(RM.P).filter(p => p.got).map(p => [p, p.name]).concat(TW.on ? TW_N.filter(p => p.vis).map(p => [p, p.n]) : []); let b = null; for (const [p, n] of L) { const q = kpHit(p.x - x0, rmFloor(p.x, p.y) - h0, p.y - y0, ux, uh, uy); if (q && q < D && q > eye * 0.5) { D = q; b = p; e = n; } }
  return b ? { x: b.x, y: b.y, h: rmFloor(b.x, b.y) + 90, e } : { x: x0 + ux * D, y: y0 + uy * D, h: Math.max(rmFloor(x0 + ux * D, y0 + uy * D), h0 + uh * D), e: '' };
}
function twCamHit2(x, y, h) { for (const b of twNearW(x, y)) if (h < b[4] && x > b[0] && x < b[2] && y > b[1] && y < b[3]) return true; return false; }
/* ışın kişiye değiyor mu: uzaklık ya da 0 (kişi: tabanı (dx, dh, dy), boyu 95, yarıçapı 24) */
function kpHit(dx, dh, dy, ux, uh, uy) { const k = ux * ux + uy * uy; if (k < 0.02) return 0; const d = (dx * ux + dy * uy) / k; if (d < 20) return 0; const r = Math.hypot(ux * d - dx, uy * d - dy), h = uh * d - dh; return r < 24 + d * 0.006 && h > -6 && h < 100 ? d : 0; }
function rmPing() {
  if (!RM.on || !RM.me || !rmWalk() || ST.on || HM.fly || rmPh() !== 'idle' && rmPh() !== 'drift' || stDark()) return; const now = performance.now(); KP.last = KP.last.filter(t => now - t < 4000); if (KP.last.length > 2) return; KP.last.push(now);
  const a = kpAim(), m = { x: Math.round(a.x), y: Math.round(a.y), h: Math.round(a.h), e: a.e }; kpShow(G.myId, m); rmSend(Object.assign({ k: 'pg' }, m));
}
function kpClean(d) { return { x: rmNum(d.x, CYB.x0, 400000), y: rmNum(d.y, CYB.y0, CYB.y1), h: rmNum(d.h, -400, 6000), e: String(d.e || '').slice(0, 24) }; }
function kpShow(id, m) { KP.pg.set(id, Object.assign({ t: KP_LIFE }, m)); AU.play('ping', null, null, 0.9, id === G.myId); }
/* yerin adı */
function kpPlace(p) { if (p.e) return nmL(p.e); const x = p.x, y = p.y; if (twEarth(x, y)) { for (const u of [[TW_STAD.x, TW_STAD.y, 720, 'STADYUM'], [(TW_MALL.x0 + TW_MALL.x1) / 2, TW_MALL.dy, 460, 'PLAZA'], [TW_ST[0], TW_ST[1], 60, 'HEYKEL']]) if (x < 1e5 && Math.hypot(x - u[0], y - u[1]) < u[2]) return tl(u[3]); return y > 1150 || x > 1e5 ? twWhere(x, y) : tl('EVİN'); } const z = rmZone(x, y); return tl(z === 0 ? 'ANA SALON' : z === 5 || z === 6 ? 'KAPSÜL' : z < 5 ? z === 1 ? 'YAŞAM KANADI' : RMW.R[z - 2].n : RX_ZN(z)); }
