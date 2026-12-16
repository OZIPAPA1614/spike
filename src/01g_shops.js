/* =====================================================================
   01g · PLAZA MAĞAZALARI: kalın duvar bloklarına oyulmuş, önü camlı dükkanlar (iki katta da, aynalı → iki takım için adil)
        Vitrin karosu T_GLASS: yürümeyi keser, görüşü ve mermiyi kesmez. Mermi, kılıç, bomba ve fırlatılan her şey camı kırar; kırılan karo
        zemin olur, oradan içeri girilir. İçeride tezgah (T_LOW siper) var. Camlar her rauntta yenilenir; yeniden doğmalı modlarda 45 sn
        sonra, yakınında kimse yoksa. Durum S.gl (30'ar bitlik tam sayılar), anlık görüntüde 'gl', olay 'gls' (çizim 07u).
        Dükkanlar harita verisi (bot noktaları, küreler, hoparlör, kamera) hesaplandıktan SONRA oyulur: kapalıyken içi ulaşılamaz,
        bot planları değişmez; cam kırılınca A* kendiliğinden içeri yol bulur. Bütün istemciler aynı dükkanları üretir (tohum: harita).
   ===================================================================== */
const T_GLASS = 19;                 // sağlam vitrin camı
const GL_D = 12, GL_H = 112;        // camın dış yüzden derinliği, yüksekliği (üstü tabela)
const SHOP_N = ['cafe', 'moda', 'tech', 'sport', 'books', 'toys', 'market', 'games'];
let SHP = null;                     // { list: [{ x0.. }], panes: [{ k, x, y, nx, ny, s }], at: Map(karo → cam), ver }
let SHPMASK = new Uint8Array(1);    // 1: dükkan içi, 2: vitrin
function shopCarve(m) {
  SHP = null; SHPMASK = new Uint8Array(MW * MH); const want = m.gen && m.gen.shops; if (!want || !FLR || PKMAP) return;
  const R = mulberry(strHash(m.id + ':dukkan')), WV = FLR.wv, OX = FLR.ox, HW = WV >> 1, no = new Set();
  for (const s of MAPDATA.speakers || []) no.add(Math.floor((s.y) / TILE) * MW + Math.floor(s.x / TILE));
  for (const c of (CAMR && CAMR.cams) || []) no.add((Math.floor(c.y / TILE) + c.my) * MW + Math.floor(c.x / TILE) + c.mx);
  const isW = (x, y) => tileAt(x, y) === T_WALL && !no.has(y * MW + x);
  const isF = (x, y) => { const t = tileAt(x, y); return t === T_FLOOR || t === T_A || t === T_B; };
  // bir kopyayı (kat, ayna) sına: tx yönü duvar boyunca, -n içeri
  const copies = [[0, 1], [0, -1], [OX, 1], [OX, -1]], mx = (x, c) => (c[1] > 0 ? x : WV - 1 - x) + c[0];
  const W = 4, cand = [];
  for (let y = 2; y < MH - 2; y++) for (let x = 2; x < HW; x++) for (const [nx, ny] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const D of [4, 3]) {
    const tx = ny ? 1 : 0, ty = nx ? 1 : 0; let ok = true;
    for (const c of copies) {
      for (let i = -1; i <= W && ok; i++) for (let d = 0; d <= D + 1 && ok; d++) { const a = x + tx * i - nx * d, b = y + ty * i - ny * d; if (a < 1 || a >= HW || b < 1 || b >= MH - 1 || !isW(mx(a, c), b)) ok = false; }
      for (let i = 0; i < W && ok; i++) for (let d = 1; d <= 2 && ok; d++) if (!isF(mx(x + tx * i + nx * d, c), y + ty * i + ny * d)) ok = false;
      if (!ok) break;
    }
    if (ok) { cand.push({ x, y, nx, ny, tx, ty, D, r: R() }); break; }
  }
  // seç: birbirinden ayrık, ön yüzleri en az 2 karo arayla; önce derin olanlar
  cand.sort((a, b) => b.D - a.D || a.r - b.r); const pick = [], used = new Set();
  for (const c of cand) {
    if (pick.length >= want) break; let bad = false; const cells = [];
    for (let i = -1; i <= W && !bad; i++) for (let d = 0; d <= c.D + 1; d++) { const k = (c.y + c.ty * i - c.ny * d) * 1000 + c.x + c.tx * i - c.nx * d; if (used.has(k)) { bad = true; break; } if (i >= 0 && i < W || true) cells.push(k); }
    if (bad) continue; for (const k of cells) used.add(k); pick.push(c);
  }
  if (!pick.length) return;
  SHP = { list: [], panes: [], at: new Map(), ver: 1, t: [] };
  let n = 0;
  for (const p of pick) for (const c of copies) {
    const s = c[1], nx = p.nx * s, ny = p.ny, sh = { id: SHP.list.length, kind: (n + (c[0] ? 4 : 0) + (s < 0 ? 2 : 0)) % SHOP_N.length, nx, ny, tx: p.tx, ty: p.ty, D: p.D, x: mx(p.x, c), y: p.y, up: !c[0], W, sx: s };
    sh.x0 = sh.tx ? Math.min(mx(p.x, c), mx(p.x + W - 1, c)) : sh.x; sh.y0 = sh.y; // duvar boyunca en küçük karo
    for (let i = 0; i < W; i++) {
      const fx = sh.x0 + sh.tx * i, fy = sh.y0 + sh.ty * i, k = fy * MW + fx;
      grid[k] = T_GLASS; SHPMASK[k] = 2; SHP.at.set(k, SHP.panes.length); SHP.panes.push({ k, x: (fx + 0.5) * TILE + nx * (TILE / 2 - GL_D), y: (fy + 0.5) * TILE + ny * (TILE / 2 - GL_D), nx, ny, s: sh.id, i });
      for (let d = 1; d <= p.D; d++) { const j = (fy - ny * d) * MW + fx - nx * d; grid[j] = T_FLOOR; SHPMASK[j] = 1; }
    }
    const ci = s > 0 || p.ty ? 0 : W - 1; // tezgah: arka köşe (aynada da aynı yerde)
    sh.cx = sh.x0 + sh.tx * ci - nx * p.D; sh.cy = sh.y0 + sh.ty * ci - ny * p.D; sh.ci = ci; grid[sh.cy * MW + sh.cx] = T_LOW;
    SHP.list.push(sh); if (c === copies[3]) n++;
  }
  computeWallAdj();
}
/* ---------- durum ---------- */
const glW = () => Math.ceil(SHP.panes.length / 30);
function glBroken(i) { return !!(S && S.gl && ((S.gl[(i / 30) | 0] | 0) >> (i % 30)) & 1); }
/* bitleri karolara uygula (host, istemci, tekrar) */
function glApply() {
  if (!SHP) return; let ch = false;
  SHP.panes.forEach((p, i) => { const t = glBroken(i) ? T_FLOOR : T_GLASS; if (grid[p.k] !== t) { grid[p.k] = t; ch = true; } }); if (ch) SHP.ver++;
}
function glReset() { if (!SHP || !S) return; S.gl = new Array(glW()).fill(0); SHP.t = []; glApply(); }
/* host: camı kır (att: kıran, botlar sesi duyar) */
function glBreak(i, att) {
  if (!SHP || !S || G.mode === 'client' || glBroken(i)) return; if (!S.gl) S.gl = new Array(glW()).fill(0);
  const p = SHP.panes[i]; S.gl[(i / 30) | 0] |= 1 << (i % 30); SHP.t[i] = S.time; grid[p.k] = T_FLOOR; SHP.ver++;
  emit({ k: 'gls', i, x: r1(p.x), y: r1(p.y) }); botsHear(p.x, p.y, att ? att.team : -9, 620);
}
/* doğru parçası (aynı kat) camları keser: z0 → z1 yükseklik */
function glSegment(x0, y0, x1, y1, z0, z1, att) {
  if (!SHP || !S || G.mode === 'client' || flU(x0) !== flU(x1)) return;
  for (let i = 0; i < SHP.panes.length; i++) {
    const p = SHP.panes[i], a = (x0 - p.x) * p.nx + (y0 - p.y) * p.ny, b = (x1 - p.x) * p.nx + (y1 - p.y) * p.ny; if (a * b > 0 || Math.abs(a - b) < 1e-6) continue;
    const t = a / (a - b), s = p.nx ? lerp(y0, y1, t) - p.y : lerp(x0, x1, t) - p.x; if (Math.abs(s) > TILE / 2) continue;
    const z = lerp(z0, z1, t); if (z < 2 || z > GL_H) continue; glBreak(i, att);
  }
}
function glBlast(x, y, r, att) { if (!SHP || !S || G.mode === 'client') return; SHP.panes.forEach((p, i) => { if (flU(p.x) === flU(x) && Math.hypot(p.x - x, p.y - y) < r) glBreak(i, att); }); }
/* koşarak cama yüklenmek (sessiz yürürken / eğilmişken kırılmaz): 0.12 sn dayanınca kırılır. İstemci host'a bildirir ({t:'act', a:'gls'}) */
function glRun(p, dt, mx, my, inp) {
  if (inp.walk || p.crouch) { p._gr = 0; return; }
  const x = p.x + mx * (PR + 12), y = p.y + my * (PR + 12), k = Math.floor(y / TILE) * MW + Math.floor(x / TILE), i = SHP.at.get(k);
  if (i === undefined || grid[k] !== T_GLASS) { p._gr = 0; return; }
  p._gr = (p._gr || 0) + dt; if (p._gr < 0.12) return; p._gr = -0.4; if (G.mode === 'client') netSend(NET.conn, { t: 'act', a: 'gls', i }); else glBreak(i, p);
}
function hostGlass(p, i) { i = i | 0; const q = SHP && SHP.panes[i]; if (q && p.alive && Math.hypot(p.x - q.x, p.y - q.y) < 110) glBreak(i, p); }
/* kılıç: öndeki cam */
function glSword(p, reach) { if (!SHP) return; const r = reach + 26, z = (p.jz || 0) + 45; for (const a of [0, -0.35, 0.35]) glSegment(p.x, p.y, p.x + Math.cos(p.ang + a) * r, p.y + Math.sin(p.ang + a) * r, z, z, p); }
/* fırlatılan şey vitrin karosuna girdi */
function glTouch(pr) { if (!SHP) return false; const k = Math.floor(pr.y / TILE) * MW + Math.floor(pr.x / TILE), i = SHP.at.get(k); if (i === undefined || grid[k] !== T_GLASS) return false; glBreak(i, getP(pr.owner)); return true; }
function glIn(x, y) { const tx = Math.floor(x / TILE), ty = Math.floor(y / TILE); return tx < 0 || ty < 0 || tx >= MW || ty >= MH ? 0 : SHPMASK[ty * MW + tx]; }
/* yarım saniyede bir (host): ışınlanıp kapalı dükkana giren kilitli kalmaz · arena modlarında camlar yenilenir */
function glTick() {
  if (!SHP || G.mode === 'client' || S.time < (SHP.nt || 0) && S.time > (SHP.nt || 0) - 2) return; SHP.nt = S.time + 0.5;
  for (const p of S.players) if (p.alive && glIn(p.x, p.y)) {
    let best = -1, bd = 1e9, open = false, sh = null;
    SHP.panes.forEach((q, i) => { const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd && flU(q.x) === flU(p.x)) { bd = d; best = i; } }); sh = SHP.panes[best] && SHP.panes[best].s;
    SHP.panes.forEach((q, i) => { if (q.s === sh && glBroken(i)) open = true; }); if (!open && best >= 0) glBreak(best, p);
  }
  if (arOn()) SHP.panes.forEach((q, i) => { if (glBroken(i) && S.time - (SHP.t[i] || 0) > 45 && !S.players.some(p => p.alive && Math.hypot(p.x - q.x, p.y - q.y) < 420)) { S.gl[(i / 30) | 0] &= ~(1 << (i % 30)); glApply(); } });
}
