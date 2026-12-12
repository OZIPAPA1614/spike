/* =====================================================================
   01e · KAMERA ODASI — her haritada bir tane, iki takımın ortak odası
        Ortadaki büyük görüş kesici bloğun (m.centerBlock) içine oyulmuş gizli oda: batı ve doğu
        yüzünde birer dar kapı (harita ayna simetrik → iki takım için adil). İçeride PvP yok:
        içerideki oyuncu hasar almaz; içeriden ateş, kılıç ve yetenek kullanılamaz.
        Odadayken [KULLAN] ile haritadaki kameralara bakılır (07m): A / B bölgesi, orta, girişler,
        doğuş çıkışları. Oda ve kameralar haritadan hesaplanır: host ve istemciler aynısını üretir.
   ===================================================================== */
let CAMR = null;                      // { x0, y0, x1, y1 (iç karolar, dahil), doors, cams: [{ x, y, h, yaw, pitch, name }] }
let CAMMASK = new Uint8Array(1);      // oda içi karoları (bot yol maliyeti, doğuş / bot noktası dışlama)
const CAM_H = 104;                    // kameraların yüksekliği (duvarın hemen altı)
function camRoomCarve(m) {
  CAMR = null; CAMMASK = new Uint8Array(MW * MH);
  const cb = m && m.centerBlock; if (!cb || PKMAP) return;
  const [bx, by, bw, bh] = cb;
  if (bw < 8 || bh < 8) return;
  for (let y = by; y < by + bh; y++) for (let x = bx; x < bx + bw; x++) if (tileAt(x, y) !== T_WALL) return; // blok bozulmuşsa oda yok
  const x0 = bx + 1, x1 = bx + bw - 2, y0 = by + 2, y1 = by + bh - 3;   // iç: 6 × 4 karo
  carve(x0, y0, x1 - x0 + 1, y1 - y0 + 1, T_FLOOR);
  const dy = y1, doors = [[bx, dy], [bx + bw - 1, dy]];
  for (const [x, y] of doors) grid[y * MW + x] = T_FLOOR;
  // kapı önü (iki yanda simetrik) boş kalsın
  for (const [x, y] of [[bx - 1, dy], [bx + bw, dy]]) { const t = tileAt(x, y); if (t === T_BOX || t === T_LOW || t === T_WALL) grid[y * MW + x] = T_FLOOR; }
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) CAMMASK[y * MW + x] = 1;
  CAMR = { x0, y0, x1, y1, doors, cams: [] };
}
function camTile(tx, ty) { return !!CAMR && tx >= CAMR.x0 && tx <= CAMR.x1 && ty >= CAMR.y0 && ty <= CAMR.y1; }
function inCamRoom(x, y) { return !!CAMR && camTile(Math.floor(x / TILE), Math.floor(y / TILE)); }
/* İçeride PvP yok: oyuncu odadaysa ne vurabilir ne vurulabilir */
function camNoPvp(p) { return !!(CAMR && p && typeof p.x === 'number' && inCamRoom(p.x, p.y)); }

/* Kameralar: her hedef için duvara monte, hedefi gören, mümkün olduğunca uzak bir köşe */
function camRoomCams(m) {
  if (!CAMR || !MAPDATA || !MAPDATA.sites) return;
  const R = mulberry(strHash((m.id || 'x') + ':kamera')), D = MAPDATA;
  const cen = p => p ? [p[0], p[1]] : null;
  const tg = [
    ['A BÖLGESİ', cen(D.sites.A && D.sites.A.center)], ['B BÖLGESİ', cen(D.sites.B && D.sites.B.center)], ['ORTA ALAN', cen(m.mid || [MW >> 1, MH >> 1])],
    ['A GİRİŞİ', cen(D.sites.A && D.sites.A.entry && D.sites.A.entry[0])], ['B GİRİŞİ', cen(D.sites.B && D.sites.B.entry && D.sites.B.entry[0])],
    ['SALDIRAN ÇIKIŞI', cen(D.atkCenter)], ['SAVUNAN ÇIKIŞI', cen(D.defCenter)]
  ];
  const cams = [], tcx = v => (v + 0.5) * TILE;
  for (const [name, T] of tg) {
    if (!T) continue;
    let best = null, bs = -1e9;
    for (let y = Math.max(1, T[1] - 12); y <= Math.min(MH - 2, T[1] + 12); y++) for (let x = Math.max(1, T[0] - 12); x <= Math.min(MW - 2, T[0] + 12); x++) {
      if (solidT(x, y) || CAMMASK[y * MW + x] || !wallAdj[y * MW + x]) continue;
      const d = Math.hypot(x - T[0], y - T[1]); if (d < 3 || d > 12) continue;
      // monte edilecek duvar: hedefin ters yönündeki dik komşu (oda / alan önünde kalır)
      let mount = null, md = -2;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (tileAt(x + dx, y + dy) !== T_WALL) continue;
        const dot = -(dx * (T[0] - x) + dy * (T[1] - y)) / d; if (dot > md) { md = dot; mount = [dx, dy]; }
      }
      if (!mount) continue;
      const px = tcx(x) + mount[0] * (TILE / 2 - 12), py = tcx(y) + mount[1] * (TILE / 2 - 12);
      if (!losClear(px, py, tcx(T[0]), tcx(T[1]), true, CAM_H, 30)) continue;
      const s = Math.min(d, 10) + md * 2 + (wallAdj[y * MW + x] >= 3 ? 1.2 : 0) + R() * 1.5 - (cams.some(c => Math.hypot(c.x - px, c.y - py) < 300) ? 8 : 0);
      if (s > bs) { bs = s; best = { x: px, y: py, tx: tcx(T[0]), ty: tcx(T[1]), mount }; }
    }
    if (!best) continue;
    const dd = Math.hypot(best.tx - best.x, best.ty - best.y);
    cams.push({ name, x: best.x, y: best.y, h: CAM_H, yaw: Math.atan2(best.ty - best.y, best.tx - best.x), pitch: Math.atan2(30 - CAM_H, Math.max(dd, 1)) * 0.8, mx: best.mount[0], my: best.mount[1] });
  }
  CAMR.cams = cams;
}
/* KAMERALAR VURULABİLİR: mermi kameraya değerse kamera maç sonuna kadar SİNYAL YOK (S.cb bit maskesi; host karar verir,
   anlık görüntüde 'cb', olay 'camx' kıvılcım + ses; raunt değişince düzelmez, yeni maçta newState sıfırlar) */
function camBroken(i) { return !!(S && ((S.cb | 0) & (1 << i))); }
function camShot(ox, oy, ux, uy, tp, eh, end) {
  if (!CAMR || !CAMR.cams || !CAMR.cams.length || !S || G.mode === 'client' || PKMAP || tp === null) return;
  for (let k = 0; k < CAMR.cams.length; k++) {
    if (camBroken(k)) continue;
    const c = CAMR.cams[k];
    if (FLR && flU(c.x) !== flU(ox)) continue; // iki katlı haritada yalnızca aynı kattaki kamera
    const dx = c.x - ox, dy = c.y - oy, t = dx * ux + dy * uy;
    if (t <= 0 || t > end + 10) continue;                       // duvarın arkasındaki kamera vurulmaz
    if (Math.abs(dx * uy - dy * ux) > 12 || Math.abs(eh + tp * t - c.h) > 12) continue;
    S.cb = (S.cb | 0) | (1 << k);
    emit({ k: 'camx', i: k, x: r1(c.x), y: r1(c.y), h: c.h });
  }
}
