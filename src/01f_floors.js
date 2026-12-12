/* =====================================================================
   01f · İKİ KATLI HARİTA (PLAZA): katlar, merdivenler, kat geçişi
        Motor tek katlı bir karo ızgarasıdır; iki kat aynı ızgarada YAN YANA tutulur:
          sol yarı  = ÜST KAT (A bölgesi) · sağ yarı = ALT KAT (B bölgesi) · arada 2 karo duvar.
        Çizimde üst kat, alt katın tam üstüne taşınır (x += FLR.off, yükseklik += FLR.fl): oyuncu iki katı
        üst üste görür. Böylece çarpışma, botlar, ağ ve yetenekler değişmeden çalışır.
        Merdiven: alt kattaki rampa (0 → fl) tavandaki boşluktan çıkar; rampanın üst ucunda 2 karoluk
        "ortak bant" iki katta da aynıdır; bandın öbür ucuna (kapı karosu) basan oyuncu öbür kata geçer
        (x ± off, yükseklik ∓ fl). Işınlar (görüş, mermi, ping) da kapı karosundan öbür kata geçer;
        alt katın tavanı (fl) ve rampaların yüzeyi ışını keser.
        Harita bir kat için genBigMap ile üretilir (aynalı labirent), iki kata kopyalanır: üst katta B,
        alt katta A boş zemine döner → tüm ızgara yine aynalıdır (A ↔ B), bot verisi aynen çalışır.
   ===================================================================== */
const T_HID = 18;     // merdiven boşluğu (üst katta): katı, çizilmez, ışını keser
let FLR = null;       // { fl, wv, ox (karo), off (birim), split, port, rmp, rx, base, ceil, towers }
function flOn() { return !!FLR; }
function flU(x) { return !!FLR && x < FLR.split; }                  // sim x → üst katta mı?
/* p2'yi p1'in katına taşıyan kayma (birim) ve yükseklik farkı */
function flShift(x1, x2) { if (!FLR) return 0; const a = x1 < FLR.split, b = x2 < FLR.split; return a === b ? 0 : a ? -FLR.off : FLR.off; }
function flShiftZ(x1, x2) { if (!FLR) return 0; const a = x1 < FLR.split, b = x2 < FLR.split; return a === b ? 0 : a ? -FLR.fl : FLR.fl; }
/* zemin yüksekliği (kendi katına göre): rampa, ortak bant (alt katta fl), düz zemin 0 */
function flGround(x, y) {
  if (!FLR) return 0;
  const tx = Math.floor(x / TILE), ty = Math.floor(y / TILE);
  if (tx < 0 || ty < 0 || tx >= MW || ty >= MH) return 0;
  const k = ty * MW + tx, d = FLR.rmp[k];
  if (d) { const s = clamp(d > 0 ? x - FLR.rx[k] : FLR.rx[k] - x, 0, FLR.rl) / FLR.rl; return FLR.base[k] + s * FLR.fl; }
  return FLR.base[k];
}
/* dikey hareket: rampada ve bantta zemine yapışır, düşer, zıplar (movePlayer'dan) */
function flVertical(p, dt, g) {
  if (p.jvz > 0 || p.jz > g + 14) {
    p.jz += p.jvz * dt - 0.5 * GRAV * dt * dt; p.jvz -= GRAV * dt;
    const ceil = flCeilAt(p.x, p.y); if (p.jz + P_TOP > ceil - 2) { p.jz = ceil - 2 - P_TOP; if (p.jvz > 0) p.jvz = 0; } // alt katın tavanı
    if (p.jz <= g && p.jvz <= 0) { p.jz = g; p.jvz = 0; if (p.ctrl === 'local' && typeof AU !== 'undefined') AU.play('land', p.x, p.y, 0.7, true); }
  } else { p.jz = g; p.jvz = 0; }
}
function flCeilAt(x, y) { if (!FLR) return 1e9; const tx = Math.floor(x / TILE), ty = Math.floor(y / TILE); if (tx < 0 || ty < 0 || tx >= MW || ty >= MH) return 1e9; return FLR.ceil[ty * MW + tx]; }
/* yerden yükseklik (havada mı?) */
function flAir(p) { return (p.jz || 0) - (FLR ? flGround(p.x, p.y) : 0); }
/* kapı karosuna basan öbür kata geçer; true = geçti */
function flPortal(o, hasZ) {
  if (!FLR) return false;
  const tx = Math.floor(o.x / TILE), ty = Math.floor(o.y / TILE);
  if (tx < 0 || ty < 0 || tx >= MW || ty >= MH) return false;
  const d = FLR.port[ty * MW + tx]; if (!d) return false;
  o.x += d * TILE; if (hasZ) o.jz = (o.jz || 0) + (d < 0 ? -FLR.fl : FLR.fl);
  return true;
}
/* karo → kapı karosuysa öbür kattaki karşılığı (A* / BFS komşuluğu) */
function flPortK(k) { return FLR && FLR.port[k] ? k + FLR.port[k] : k; }
/* çizim: sim konumu → görünen konum (alt kat koordinatları) */
function flVX(x) { return FLR && x < FLR.split ? x + FLR.off : x; }
function flVZ(x, z) { return FLR && x < FLR.split ? z + FLR.fl : z; }
/* görünen x'in hangi kattaki sim x'i olduğu bilinmez; bot hedefleri için: hedefi botun katına taşı */
function flApp(px, tx) { return tx + flShift(px, tx); }

/* ---------- HARİTA ÜRETİMİ ---------- */
function genFloors(m) {
  const F = m.floors, Wv = F.vw, H = F.vh, FL = F.fl;
  // 1) bir katın yerleşimi: aynalı labirent (A solda, B sağda)
  setMapSize(Wv, H); grid.fill(T_WALL);
  genBigMap(m);
  const L = grid.slice(), HW = Wv >> 1, OX = Wv + 2, mid = !!(m.gen && m.gen.siteMid); // mid: bölge katın ortasında → üst katta hepsi A, alt katta hepsi B
  // 2) iki kat yan yana: sol = ÜST (B → zemin), sağ = ALT (A → zemin)
  setMapSize(2 * Wv + 2, H); grid.fill(T_WALL);
  for (let y = 0; y < H; y++) for (let x = 0; x < Wv; x++) {
    const t = L[y * Wv + x];
    grid[y * MW + x] = t === T_B ? (mid ? T_A : T_FLOOR) : t;
    grid[y * MW + x + OX] = t === T_A ? (mid ? T_B : T_FLOOR) : t;
  }
  const N = MW * MH;
  FLR = { fl: FL, wv: Wv, ox: OX, off: OX * TILE, split: (Wv + 1) * TILE, rl: 6 * TILE,
    port: new Int16Array(N), rmp: new Int8Array(N), rx: new Float32Array(N), base: new Float32Array(N), ceil: new Float32Array(N), towers: [] };
  // üretecin verdiği noktalar: A tarafı üst katta (aynı koordinat), B tarafı alt katta (+OX)
  if (m.rbTiles && m.rbTiles[1]) m.rbTiles[1][0] += OX;
  if (m.orbs && m.orbs[1]) m.orbs[1][0] += OX;
  if (m.labels) { const ext = []; for (const l of m.labels) { if (l[0] === 'ORTA') { ext.push(['ORTA', l[1] + OX, l[2]]); } else if (l[1] >= HW) l[1] += OX; } m.labels = m.labels.concat(ext); }
  if (m.centerBlock) m.centerBlock = [m.centerBlock[0] + OX, m.centerBlock[1], m.centerBlock[2], m.centerBlock[3]]; // kamera odası alt katta
  // 3) merdiven kuleleri: her doğuş odasında iki tane (sol / sağ), rampa alt katta
  const [spw, sph] = m.gen.spawn || [18, 7];
  const def0 = 2, atk0 = H - 2 - sph;
  for (const [r0, back, T] of [[def0, 'top', T_DEF], [atk0 + sph - 2, 'bot', T_ATK]]) {
    const rows = [r0, r0 + 1], wallRow = back === 'top' ? r0 + 2 : r0 - 1;
    for (const [xb, dir] of [[HW - (spw >> 1) + 1, 1], [HW + (spw >> 1) - 2, -1]]) flTower(T, rows, wallRow, xb, dir);
  }
  // 4) tavan: alt katta her yerde fl (merdiven boşlukları hariç), üst katta yok
  for (let y = 0; y < H; y++) for (let x = 0; x < MW; x++) { const k = y * MW + x; if (FLR.ceil[k] === 0) FLR.ceil[k] = x >= OX ? FL : 1e9; }
}
/* tek merdiven kulesi: T doğuş karosu, rows 2 satır, wallRow yan duvar satırı, xb rampanın alt karosu (L koordinatı), dir yükseliş yönü */
function flTower(T, rows, wallRow, xb, dir) {
  const OX = FLR.ox, FL = FLR.fl;
  const set = (x, y, t) => { grid[y * MW + x] = t; };
  const K = (x, y) => y * MW + x;
  const x0 = dir > 0 ? xb * TILE : (xb + 1) * TILE; // rampanın alt kenarı (L birimi)
  for (const y of rows) {
    for (let i = 0; i < 6; i++) {
      const lx = xb + i * dir;
      // alt kat: rampa
      set(lx + OX, y, T); const kg = K(lx + OX, y); FLR.rmp[kg] = dir; FLR.rx[kg] = x0 + OX * TILE; FLR.base[kg] = 0; FLR.ceil[kg] = 1e9;
      // üst kat: alttaki 4 karo boşluk, üstteki 2 karo rampanın kopyası (ortak bant), en alttaki kopya kapı
      const ku = K(lx, y);
      if (i < 4) { set(lx, y, T_HID); FLR.ceil[ku] = 1e9; }
      else { set(lx, y, T); FLR.rmp[ku] = dir; FLR.rx[ku] = x0; FLR.base[ku] = -FL; FLR.ceil[ku] = 1e9; if (i === 4) FLR.port[ku] = OX; }
    }
    // ortak bant: alt katta fl yüksekliğinde zemin (ikincisi kapı), üst katta normal zemin
    for (let j = 6; j <= 7; j++) {
      const lx = xb + j * dir, kg = K(lx + OX, y);
      set(lx + OX, y, T); FLR.base[kg] = FL; FLR.ceil[kg] = 1e9; if (j === 7) FLR.port[kg] = -OX;
      set(lx, y, T); FLR.ceil[K(lx, y)] = 1e9;
    }
    set(xb + 8 * dir + OX, y, T_WALL);      // alt kat: bandın sonu duvar
    set(xb - dir, y, T_WALL);               // üst kat: boşluğun başı duvar
  }
  // yan duvar: alt katta rampa + bant boyunca, üst katta yalnızca boşluk / kopya boyunca
  for (let i = 0; i <= 8; i++) set(xb + i * dir + OX, wallRow, T_WALL);
  for (let i = 0; i <= 5; i++) set(xb + i * dir, wallRow, T_WALL);
  FLR.towers.push({ T, rows, wallRow, xb, dir });
}

/* ---------- KATLARA DUYARLI BFS / A* komşuluğu ---------- */
/* (01_core: bfsFrom ve findPath kapı karolarında öbür kata atlar) */
/* karo x → görünen karo x (A* sezgisi) */
function flVT(tx) { return FLR && tx * TILE < FLR.split ? tx + FLR.ox : tx; }
/* Işının [t0, t1] aralığı (tek karo, kendi katının koordinatında: x0 / h0 kayma uygulanmış) kendi katının
   tavanına ya da zeminine / rampasına çarpıyor mu? Çarptığı mesafe, yoksa -1 */
function flBand(x0, y0, ux, uy, h0, sl, t0, t1, tx, ty) {
  if (tx < 0 || ty < 0 || tx >= MW || ty >= MH || t1 <= t0) return -1;
  const k = ty * MW + tx, zA = h0 + sl * t0, zB = h0 + sl * t1, c = FLR.ceil[k];
  if (zA > c + 0.5) return t0;
  if (zB > c + 0.5) return t0 + (c - zA) / (zB - zA) * (t1 - t0);
  const e = Math.min(0.5, (t1 - t0) / 2);
  const gA = FLR.rmp[k] ? flGround(x0 + ux * (t0 + e), y0 + uy * (t0 + e)) : FLR.base[k], gB = FLR.rmp[k] ? flGround(x0 + ux * (t1 - e), y0 + uy * (t1 - e)) : gA;
  const fa = zA - gA, fb = zB - gB;
  if (fa < -0.5) return t0;
  if (fb < -0.5) return t0 + Math.max(0, fa) / Math.max(1e-6, fa - fb) * (t1 - t0);
  return -1;
}
