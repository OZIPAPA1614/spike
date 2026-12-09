/* =====================================================================
   07n · İKİ KATLI HARİTA ÇİZİMİ: karo karo zemin (merdiven boşlukları açık), alt katın tavanı ve
         tavan lambaları, basamaklı merdivenler, mini haritada yalnızca bulunulan kat
   ===================================================================== */
/* zemin: her yürünebilir karo bir dörtgen (doku tüm ızgaraya yayılır); boşluk / rampa / ortak bant çizilmez */
/* aynı satırdaki ardışık karolar tek şerit dörtgen olur (doku konuma göre olduğundan görüntü aynı, çizim çok daha hafif) */
function flRows(ok, emit) {
  for (let y = 0; y < MH; y++) { let x0 = -1; for (let x = 0; x <= MW; x++) { const o = x < MW && x !== FLR.wv && x !== FLR.wv + 1 && ok(x, y); if (o && x0 < 0) x0 = x; else if (!o && x0 >= 0) { emit(x0, x, y); x0 = -1; } } }
}
function flFloorMesh(g) {
  const n = [0, 1, 0];
  flRows((x, y) => { const k = y * MW + x, t = grid[k]; return t !== T_WALL && t !== T_HID && !FLR.rmp[k] && !(FLR.base[k] > 0); }, // rampa (basamaklar çizilir) / alt kattaki ortak bant (üst katın zemini görünür)
    (x0, x1, y) => { const X = x0 * TILE, Z = y * TILE, X2 = x1 * TILE, Z2 = Z + TILE; gquad(g, [X, 0, Z], [X2, 0, Z], [X2, 0, Z2], [X, 0, Z2], n, null, null, [X / WW, Z / WH, X2 / WW, Z / WH, X2 / WW, Z2 / WH, X / WW, Z2 / WH]); });
}
function flBuildMeshes() {
  if (!FLR || PKMAP) { mkMesh('flceil', GB()); mkMesh('flceilEm', GB()); mkMesh('flstairs', GB()); return; }
  const g = GB(), ge = GB(), FL = FLR.fl, c = [0.78, 0.8, 0.84], n = [0, -1, 0];
  // alt katın tavanı (aşağı bakar) + düzenli tavan lambaları
  const okC = (x, y) => { const k = y * MW + x; return x >= FLR.ox && grid[k] !== T_WALL && FLR.ceil[k] <= FL + 1; };
  flRows(okC, (x0, x1, y) => { const X = x0 * TILE, Z = y * TILE, X2 = x1 * TILE, Z2 = Z + TILE, h = FL - 0.6; gquad(g, [X, h, Z], [X, h, Z2], [X2, h, Z2], [X2, h, Z], n, c, c); });
  for (let y = 1; y < MH; y += 3) for (let x = FLR.ox + 1; x < MW; x += 3) if (okC(x, y)) gquad(ge, [x * TILE + 17, FL - 1.2, y * TILE + 33], [x * TILE + 17, FL - 1.2, y * TILE + 47], [x * TILE + 63, FL - 1.2, y * TILE + 47], [x * TILE + 63, FL - 1.2, y * TILE + 33], n, [1, 0.97, 0.88], [1, 0.97, 0.88]); // tavan lambası
  mkMesh('flceil', g); mkMesh('flceilEm', ge);
  // basamaklar: rampa başına 24 basamak (fizik düz rampadır, ayak basamağa oturur) + korkuluk
  const s = GB(), stepC = [0.66, 0.68, 0.72], noseC = [0.95, 0.72, 0.18], rail = [0.3, 0.32, 0.36];
  for (const tw of FLR.towers) {
    const y0 = Math.min(tw.rows[0], tw.rows[1]) * TILE, y1 = (Math.max(tw.rows[0], tw.rows[1]) + 1) * TILE, cz = (y0 + y1) / 2, wz = y1 - y0;
    const x0 = tw.dir > 0 ? (tw.xb + FLR.ox) * TILE : (tw.xb + FLR.ox + 1) * TILE, sw = TILE / 4, N = 24;
    for (let i = 0; i < N; i++) {
      const h = (i + 1) / N * FL, cx = x0 + tw.dir * (i + 0.5) * sw;
      gAppend(s, 'box', cx, h / 2, cz, 0, sw, h, wz, stepC.map(v => v * (0.94 + (i % 2) * 0.06)));
      gAppend(s, 'box', cx + tw.dir * (sw / 2 - 2), h + 0.6, cz, 0, 4, 1.2, wz, noseC); // basamak burnu (sarı şerit)
    }
    // iki yanda korkuluk: rampa boyunca eğimli boru
    const L = 6 * TILE, ang = Math.atan2(FL, L), mid = x0 + tw.dir * L / 2;
    for (const zz of [y0 + 8, y1 - 8]) {
      gAppend(s, 'box', mid, FL / 2 + 46, zz, tw.dir > 0 ? 0 : Math.PI, Math.hypot(L, FL), 4, 4, rail, ang);
      for (let i = 0; i <= 6; i += 2) gAppend(s, 'cylLo', x0 + tw.dir * i * TILE, i / 6 * FL + 23, zz, 0, 3, 46, 3, rail);
    }
  }
  mkMesh('flstairs', s);
}
function flDraw3D(t) {
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  if (GLX.meshes.flceil) QR('flceil', 0, 0, 0, I3, 1, 1, 1, COL.wall);
  if (GLX.meshes.flceilEm) QR('flceilEm', 0, 0, 0, I3, 1, 1, 1, COL.white, { lit: 0 });
  if (GLX.meshes.flstairs) QR('flstairs', 0, 0, 0, I3, 1, 1, 1, COL.wall);
}
/* mini harita: yalnızca bulunulan katın yarısı (TAB: iki kat yan yana) */
function flMiniBounds(x) { if (!FLR) return [0, WW]; return x < FLR.split ? [0, FLR.wv * TILE] : [FLR.off, WW]; }
function flFloorName(x) { return flU(x) ? 'ÜST KAT · A' : 'ALT KAT · B'; }
Object.assign(EN_EXACT, { 'ÜST KAT · A': 'UPPER FLOOR · A', 'ALT KAT · B': 'LOWER FLOOR · B', 'ÜST KAT': 'UPPER FLOOR', 'ALT KAT': 'LOWER FLOOR' });
