/* =====================================================================
   07p · BOMBALAR — ÇİZİM (03j)
   · uçan / yuvarlanan bomba (yay çizerek düşer), molotof ateşi, elde bomba (birinci şahıs + karakterin elinde),
     fırlatma hareketi (olay 'nt'), HUD adı / adedi, mağaza kartları.
   ===================================================================== */
const NADE_TR = { he: 'EL BOMBASI', fl: 'FLAŞ', mo: 'MOLOTOF' };
/* bomba modeli: k = 0 el bombası (yeşil, pimli), 1 flaş (gri, beyaz kapak), 2 molotof (şişe + yanan bez) */
function nadeModel(k, x, h, z, a, pitch, sc, o, t) {
  const R = rotMat(a, pitch || 0, 0, new Array(9)), N = NADES[k] || NADES[0], c = N.col, al = o && o.alpha !== undefined ? o.alpha : 1;
  const base = o && o.vm ? { vm: true } : null, P = (dx, dy, dz) => { const q = xf(R, dx * sc, dy * sc, dz * sc); return [x + q[0], h + q[1], z + q[2]]; };
  const put = (mesh, p, sx, sy, sz, col, ex) => QR(mesh, p[0], p[1], p[2], R, sx * sc, sy * sc, sz * sc, col, Object.assign({}, base, ex || {}));
  if (k === 2) { // molotof: şişe + boyun + yanan bez
    put('cyl', P(0, 0, 0), 3.4, 6, 3.4, [c[0], c[1], c[2], 0.92 * al], { em: [0.08, 0.04, 0.01] });
    put('cyl', P(0, 4.4, 0), 1.4, 3.2, 1.4, [0.5, 0.42, 0.3, al]);
    put('box', P(0, 6.4, 0), 1.6, 1.4, 1.6, [0.86, 0.8, 0.66, al]);
    const fl = 0.8 + 0.25 * Math.sin((t || 0) * 30);
    put('sphere', P(0, 7.6, 0), 2.2 * fl, 3.2 * fl, 2.2 * fl, [1, 0.62, 0.18, 0.9 * al], { add: true, lit: 0 });
    return;
  }
  put('cyl', P(0, 0, 0), 3.6, 5.2, 3.6, [c[0], c[1], c[2], al]);
  if (k === 0) { put('sphere', P(0, 2.4, 0), 3.4, 2.4, 3.4, [c[0] * 0.9, c[1] * 0.9, c[2] * 0.9, al]); put('box', P(1.6, 3.6, 0), 1, 3.2, 1, [0.62, 0.62, 0.6, al]); }
  else { put('cyl', P(0, 3, 0), 3.7, 1, 3.7, [0.95, 0.95, 0.92, al]); put('cyl', P(0, -3, 0), 3.7, 1, 3.7, [0.35, 0.37, 0.4, al]); }
  put('cyl', P(0, 4, 0), 1.3, 2.4, 1.3, [0.45, 0.46, 0.44, al]);
  put('ring', P(0, 5.4, 1.4), 2.2, 2.2, 2.2, [0.7, 0.7, 0.68, al]);
}
/* uçuş yüksekliği: elden düşme noktasına yay, sonra yerde */
function nadeHeight(pr) {
  const D = pr.data || pr, fz = Math.max(1, D.fz || 1), s = clamp((pr.trav || 0) / fz, 0, 1), h0 = D.h0 || 56;
  return s >= 1 ? 4 : lerp(h0, 4, s) + Math.min(260, fz * 0.24) * 4 * s * (1 - s);
}
function nadeProjDraw(pr, t) {
  const D = pr.data || pr, k = D.k | 0, h = nadeHeight(pr), sp = Math.hypot(pr.vx || 0, pr.vy || 0);
  const spin = (pr.trav || 0) * 0.05;
  nadeModel(k, pr.x, h, pr.y, Math.atan2(pr.vy || 0, pr.vx || 1) + spin, sp > 5 ? spin * 1.3 : 0, 1.25, null, t);
  if (k === 2) Q('sphere', pr.x, h + 9, pr.y, 0, 0, 16, 16, 16, [1, 0.55, 0.15, 0.18], { add: true, lit: 0 }); // bezin ışığı
}
/* molotof ateşi: titreşen alevler + kor zemin */
function nadeMoloDraw(a, t, f) {
  const r = a.r, n = SETTINGS.gfx === 'low' ? 7 : 13;
  Q('disc', a.x, 1.3, a.y, 0, 0, r * 2, 1, r * 2, [0.25, 0.07, 0.02, 0.75 * f], { lit: 0, em: [0.35, 0.1, 0.02] });
  for (let i = 0; i < n; i++) {
    const g = i * 2.399, rr = r * 0.82 * Math.sqrt((i + 0.5) / n), x = a.x + Math.cos(g) * rr, y = a.y + Math.sin(g) * rr, fl = 0.7 + 0.35 * Math.sin(t * (17 + i) + i * 1.7);
    Q('cone', x, 26 * fl, y, t * 2 + i, 0, 34, 54 * fl, 34, [0.95, 0.33, 0.06, 0.5 * f], { add: true, lit: 0 });
    Q('cone', x, 15 * fl, y, -t * 3 - i, 0, 20, 30 * fl, 20, [1, 0.7, 0.2, 0.45 * f], { add: true, lit: 0 });
  }
  Q('sphere', a.x, 40, a.y, 0, 0, r * 1.7, 70, r * 1.7, [1, 0.45, 0.12, 0.07 * f], { add: true, lit: 0 }); // ateşin ışığı (gece de görünür)
}
/* elde bomba (karakter): drawGun yerine */
function nadeHandDraw(p, x, h, z, a, o, t) { nadeModel(p && p.gr ? nadeSelView(p) : 0, x, h - 2, z, a, 0, 0.9, o, t); }
function nadeSelView(p) { const g = p.gk | 0; if (p.gr && p.gr[g] > 0) return g; for (let i = 0; i < 3; i++) if (p.gr && p.gr[i] > 0) return i; return g; }
/* birinci şahıs: sağ elde bomba, fırlatınca kol öne savrulur */
function drawNadeVM(p, dt, t, gx, gy, gz, ag) {
  VM.nthrow = Math.max(0, (VM.nthrow || 0) - dt / 0.38);
  const th = VM.nthrow, ph = th > 0 ? 1 - th : 0, sw = Math.sin(ph * Math.PI); // 0 → 1 → 0
  const cs = charSkin(p, t), slc = cs ? cs.suit : ag;
  const hx = gx - 0.6 + sw * -3, hy = gy + 1.2 + sw * 7 - (th > 0 && ph > 0.5 ? (ph - 0.5) * 18 : 0), hz = gz - 1 - sw * 7;
  if (!(th > 0 && ph > 0.45)) nadeModel(nadeSelView(p), hx + 0.4, hy + 1.6, hz, -Math.PI / 2, 0.25, 0.46, { vm: true }, t);
  vmArm([hx, hy - 0.4, hz + 0.6], [hx + 3.4, hy - 7, hz + 6.5], slc, 2.1);
  vmArm([gx - 9.5, gy - 3.5, gz + 2], [gx - 12, gy - 10, gz + 7], slc, 2.0); // sol el aşağıda
}
/* HUD: elde bomba varken ad + adet */
function nadeHudName(me) { const k = nadeSelView(me); return NADE_TR[NADES[k].id]; }
function nadeHudInv(me) { return nadeHas(me) ? '4 Bomba ×' + nadeCount(me) : ''; }
Object.assign(EN_EXACT, {
  'EL BOMBASI': 'HE GRENADE', 'Bomba': 'Grenade', 'FLAŞ': 'FLASHBANG', 'MOLOTOF': 'MOLOTOV', 'El Bombası': 'HE Grenade', 'Flaş': 'Flashbang', 'Molotof': 'Molotov', 'BOMBALAR': 'GRENADES',
  'BOMBALAR (molotof / flaş / el bombası)': 'GRENADES (molotov / flash / HE)', 'SOL TIK: AT': 'LEFT CLICK: THROW', 'SAĞ TIK: YAKINA AT': 'RIGHT CLICK: SHORT TOSS'
});
Object.assign(EN_FRAG, { 'BOMBALAR': 'GRENADES', '4 Bomba ×': '4 Grenade ×', 'Patlar: 330 birim, en çok 98 hasar': 'Explodes: 330 units, up to 98 damage',
  'Gören herkesi kör eder (takım arkadaşını da)': 'Blinds everyone who sees it (teammates too)', 'Yere düşünce 7 sn yanar · içindekiler yanar': 'Burns for 7 s where it lands · hurts anyone inside' });
try { _EN_RE = null; _EN_CACHE.clear(); } catch (e) { }
