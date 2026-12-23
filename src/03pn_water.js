/* =====================================================================
   03pn_water · DENİZ: yüzme ve JET SKİ. Yolsuz küçük adalara yalnızca böyle gidilir.
   · SWM.md çarpışma kipi: 0 herkes (su engeldir) · 1 yüzen oyuncu (su serbest) · 2 jet ski (yalnızca su). 03pg cyHit buna bakar.
   · Deniz tabanı cyH'de kıyıdan uzaklaştıkça alçalır: suya giren kendiliğinden omzuna kadar batar. swIn(x, y): suda mı.
   · Jet skiler TW_CARS'ın sonundadır (k: 8, jet: 1): biniş, iniş, ağ eşlemesi arabalarla aynı koddur (03pe).
   ===================================================================== */
const SWM = { md: 0, t: 0, wk: 0, on: false, h: 0, up: 0 };
const swIn = (x, y) => cyOn(x, y) && cyLand0(x, y) < -14 && !(twCrvD(x, y) < 150) && cyPier(x, y) < 0;
const swMe = () => !!(RM.me && !IN.on && !TWD.c && swIn(RM.me.x, RM.me.y));
_tw([['JET SKİYE BİN', 'RIDE THE JET SKI', 'MONTER SUR LE JET-SKI', 'SUBIR A LA MOTO DE AGUA', 'СЕСТЬ НА ГИДРОЦИКЛ', '骑摩托艇'], ['JET SKİDEN İN', 'GET OFF THE JET SKI', 'DESCENDRE DU JET-SKI', 'BAJAR DE LA MOTO', 'СЛЕЗТЬ С ГИДРОЦИКЛА', '下摩托艇'], ['Aşağı bakıp ileri yüz: dal · ZIPLA: yukarı çık', 'Look down and swim to dive · JUMP: go up', 'Regarde en bas et nage pour plonger · SAUT : remonter', 'Mira abajo y nada para bucear · SALTAR: subir', 'Смотри вниз и плыви, чтобы нырнуть · ПРЫЖОК: вверх', '向下看并前进：潜水 · 跳跃：上浮']]);
/* kıyıda yer bul: (x, y)'den a yönüne yürü, su başlayınca dur */
function swShore(x, y, a) { const c = Math.cos(a), s = Math.sin(a); let on = false; for (let d = 0; d < 9000; d += 40) { const X = x + c * d, Y = y + s * d, l = cyLand0(X, Y); if (l > 60) on = true; else if (on && l < -255 && twCrvD(X, Y) > 260) return [Math.round(X), Math.round(Y), a]; } return null; }
const SW_JET = []; { const T = k => CY_TN.find(q => q.id === k), L = [[T('gunes').x, T('gunes').y, -Math.PI / 2], [T('gunes').x - 1500, T('gunes').y, -1.8], [T('liman').x, T('liman').y, Math.PI / 2], [T('liman').x - 1200, T('liman').y, 1.9], [T('burun').x, T('burun').y, 0.4], [T('dere').x, T('dere').y, -0.7], [T('cinar').x, T('cinar').y, 0.9], [-38000, 22000, Math.PI], [-39000, -6000, Math.PI], [16500, 26000, Math.PI], [16500, 34000, Math.PI], [5000, 45500, Math.PI / 2], [CY.ix, CY.iy, Math.PI / 2], [CY.ix, CY.iy, -Math.PI / 2], [CY.ix + 500, CY.iy, 0.2], [-70000, 25000, Math.PI], [-70000, 31000, Math.PI], [60000, -5000, 0], [60000, -14000, 0]]; for (const q of CY_ISL) { const a = Math.atan2(14500 - q[1], -1800 - q[0]); L.push([q[0], q[1], a]); } for (const q of L) { const p = swShore(...q); if (p) SW_JET.push(p); } }
SW_JET.forEach((p, k) => TW_CARS.push({ i: TW_CARS.length, x: p[0], y: p[1], a: p[2], c: [3, 0, 2, 7, 4, 8][k % 6], v: 0, s: 0, by: null, k: 8, jet: 1, hx: p[0], hy: p[1], ha: p[2] }));
/* büyük dünyaya park etmiş arabalar: şehirde kaldırım kenarı, kasabalarda sokak */
{ let n = 0; for (const [i, j] of cyCells()) { const r = _rnd(i * 5.7 + j * 11.3); if (r > 0.3 || !cyIn(i - 1, j)) continue; TW_CARS.push({ i: TW_CARS.length, x: cyVX(i) + 164, y: cyVY(j) + 560 + Math.round(r * 2600), a: Math.PI / 2, c: Math.floor(r * 90) % 9, v: 0, s: 0, by: null, k: [0, 1, 2, 7, 5, 3, 6, 4, 0, 7][Math.floor(r * 33) % 10] }); n++; } for (const t of CY_TN) for (const q of [0, 2, 3, 5, 8, 11]) { const Z = t.sk.filter(i => CY_CT[i] === 't'); if (q >= Z.length) continue; const P = CY_CV[Z[q]]; let k = Math.floor(P.length * 0.4); while (k < P.length - 2 && twCrvD(P[k][0], P[k][1], Z[q]) < 290) k++; /* kavşağa park edilmez */ if (k > P.length - 3) continue; const a = P[k - 1], b = P[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), an = Math.atan2(b[1] - a[1], b[0] - a[0]); TW_CARS.push({ i: TW_CARS.length, x: P[k][0] - (b[1] - a[1]) / l * 108, y: P[k][1] + (b[0] - a[0]) / l * 108, a: an, c: (n + q) % 9, v: 0, s: 0, by: null, k: [4, 2, 6, 1][(n++ + q) % 4] }); } }
/* yüzme: her karede. SWM.h oyuncunun dünya yüksekliği (ayak); yüzeyde CY.sea − 41. İleri giderken aşağı bakınca dalar, zıpla tuşu yükseltir, bırakınca yavaşça yüzeye çıkar. */
const SW_F = CY.sea - 41;
function swTick(dt) {
  const me = RM.me, on = swMe() && cyH(me.x, me.y) < CY.sea - 20; if (on && !SWM.on) { SWM.h = cyH(me.x, me.y) + (me.jz || 0); if (!SWM.in) { SWM.in = 1; showMsg(null, tl('Aşağı bakıp ileri yüz: dal · ZIPLA: yukarı çık'), PAL.teal, 4); } if (me.jvz < -80) swSplash(0.5); } SWM.on = on; if (!on) return; if (me.spd > 20 && (SWM.sd = (SWM.sd || 0) - dt) <= 0) { SWM.sd = 0.62; const u = SWM.h < CY.sea - 90; const c = AU.ctx; if (c && AU.enabled) try { const o = AU.out(u ? 0.14 : 0.22, 0, 's'), t = c.currentTime + 0.01; AU.noise(o, t, 0.34, 'bandpass', u ? 320 : 700, u ? 180 : 380, 0.4, 0.8); AU.noise(o, t + 0.1, 0.25, 'lowpass', 900, 300, 0.25, 0.8); } catch (e) { } }
}
function swFloat(dt, inp) {
  if (!SWM.on) return false; const me = RM.me, fl = cyH(me.x, me.y), top = Math.max(fl, SW_F); if (SWM.h > top + 6) { me.jvz -= GRAV * dt; SWM.h = Math.max(top, SWM.h + me.jvz * dt); if (SWM.h === top) { me.jvz = 0; swSplash(0.5); } } else {
    me.jvz = 0; let v = 9; if (inp && inp.f > 0.3 && Math.abs(LOOK.pitch) > (SWM.h > SW_F - 6 ? 0.42 : 0.12)) v = Math.sin(LOOK.pitch) * 175 * inp.f; if (SWM.up > 0) { SWM.up -= dt; v = 130; } SWM.h = clamp(SWM.h + v * dt, fl, top); }
  me.jz = Math.max(0, SWM.h - fl); return true;
}
const swDeep = () => SWM.on && SWM.h + EYE < CY.sea - 6;
function swSplash(v) { const c = AU.ctx; if (!c || !AU.enabled) return; try { const o = AU.out(v, 0, 'f'), t = c.currentTime + 0.01; AU.noise(o, t, 0.5, 'bandpass', 1500, 420, 0.7, 0.7); AU.noise(o, t + 0.05, 0.6, 'lowpass', 600, 160, 0.5, 0.8); } catch (e) { } }
