/* =====================================================================
   03f · İLETİŞİM (host otoriter): PİNG / İŞARET, HIZLI TELSİZ, SPREY
   · PİNG: nişan yönünde ışın (duvar / zemin, mermi gibi) → takıma 4 sn işaret. Nişangâhın altında
     görünen bir rakip varsa DÜŞMAN işareti (o nokta). Hemen ikinci basış (istemci: dg) → TEHLİKE.
     Oyuncu başına tek işaret; 4 sn'de en fazla 3 istek. Olay yalnızca takıma gider (tmo, 06 netHostUpdate).
   · TELSİZ: 10 hazır mesaj takım sohbetine (telsiz simgesiyle, kısa telsiz sesi); A / B mesajı o bölgeye işaret koyar.
   · SPREY: önündeki duvara (≤ 260 birim) oyuncunun seçtiği sprey; klasikte raunt başına 1, arena modlarında
     20 sn bekleme. Herkes görür (olay + anlık görüntüdeki S.sprays listesi), raunt başında silinir (03 startRound).
   · İstemciler { t: 'act', a: 'ping' | 'radio' | 'spray' } ile ister (06 hostRecv). Parkurda yoktur.
   ===================================================================== */
const PING_LIFE = 4, PING_MAX = 3, PING_WIN = 4, PING_RANGE = 4200, PING_DBL = 1.2;
const RADIO = [
  { m: 'Saldıralım!' }, { m: "A'ya gidiyorum", site: 'A' }, { m: "B'ye gidiyorum", site: 'B' }, { m: 'Yardım lazım!' }, { m: 'Düşman görüldü!' },
  { m: 'Bekleyin' }, { m: 'Anlaşıldı' }, { m: 'Teşekkürler' }, { m: 'Bomba bende', bomb: true }, { m: 'Geri çekilin' }
];
const RADIO_MAX = 3, RADIO_WIN = 5, RADIO_GAP = 0.8;
const SPRAY_RANGE = 260, SPRAY_SZ = 56, SPRAY_CD = 20;

function commOk(p) { return !!(S && p && S.phase !== 'over' && !pkOn()); }
/* reddedilen istek: oyuncuya kısa mesaj (aynı tür 1.5 sn'de bir) */
function commDeny(p, key, text) { const k = '_cm' + key; if (p[k] !== undefined && S.time - p[k] < 1.5) return; p[k] = S.time; msgTo(p, text); }
function commAng(d, p) { return { ang: isFinite(+d.ang) ? +d.ang : p.ang, pt: clamp(isFinite(+d.pt) ? +d.pt : (p.pitch || 0), -1.45, 1.45) }; }

/* ---------------- PİNG ---------------- */
/* nişan ışını: duvar / zemin noktası, nişangâhın altında görünen rakip varsa o (gecikme telafisi: istemcinin gördüğü konum da denenir) */
function pingAim(p, ang, pt) {
  const ux = Math.cos(ang), uy = Math.sin(ang), tp = Math.tan(pt), eh = eyeOf(p);
  const rc0 = raycast(p.x, p.y, ux, uy, PING_RANGE, eh, tp), fox = FLR ? rc0.ox : 0, foz = FLR ? rc0.oz : 0; // iki kat (01f): ışının bittiği kat
  let d = rc0.d;
  if (tp < -1e-4 && !FLR) d = Math.min(d, eh / -tp);
  d = Math.max(16, d - 2);
  const out = { x: p.x + ux * d + fox, y: p.y + uy * d, h: clamp(eh + tp * d + foz, 2, WALL_H), e: null };
  const rw = p.ctrl === 'remote' ? rewindMap(p.rt) : null;
  let best = d + PR;
  for (const e of S.players) {
    if (!e.alive || e.team === p.team || !visibleFPS(p, e)) continue;
    const at = [[e.x, e.y]]; if (rw && rw[e.id]) at.push(rw[e.id]);
    for (const q of at) {
      const along = (q[0] - p.x) * ux + (q[1] - p.y) * uy; if (along < 16 || along > best) continue;
      const perp = Math.abs((q[0] - p.x) * uy - (q[1] - p.y) * ux), hz = eh + tp * along;
      if (perp > PR + 14 + along * 0.012 || hz < liftOf(e) - 26 || hz > topOf(e) + 30) continue;
      best = along; out.e = e;
    }
  }
  if (out.e) { out.x = out.e.x; out.y = out.e.y; out.h = topOf(out.e); }
  return out;
}
/* ty: 0 konum · 1 düşman · 2 tehlike; s: telsizle bölgeye ('A' / 'B') */
function pingEmit(p, ty, x, y, h, e, site) {
  p._ping = { t0: S.time, x, y, h, ty, e: e ? e.id : null };
  const ev = { k: 'ping', id: p.id, ty, x: r1(x), y: r1(y), h: r1(h), tmo: p.team };
  if (e) ev.e = e.id;
  if (site) ev.s = site;
  emit(ev);
}
function hostPing(p, d) {
  if (!commOk(p) || !p.alive || !d) return;
  const t = S.time, q = p._pq || (p._pq = []);
  while (q.length && t - q[0] > PING_WIN) q.shift();
  if (q.length >= PING_MAX) { commDeny(p, 'p', 'ÇOK HIZLI PİNG — BİRAZ BEKLE'); return; }
  q.push(t);
  const cur = p._ping;
  if (d.dg && cur && t - cur.t0 < PING_DBL && cur.ty !== 2) { pingEmit(p, 2, cur.x, cur.y, cur.h, cur.e ? S.pmap[cur.e] : null, null); return; } // çift basış: aynı yere TEHLİKE
  const A = commAng(d, p), a = pingAim(p, A.ang, A.pt);
  pingEmit(p, d.dg ? 2 : a.e ? 1 : 0, a.x, a.y, a.h, a.e, null);
}

/* ---------------- HIZLI TELSİZ ---------------- */
function hostRadio(p, i) {
  i = i | 0; const R0 = RADIO[i];
  if (!commOk(p) || !R0) return;
  if (dmOn() || trOn() || tuOn() || (gvOn() && NET.mode === 'off')) { commDeny(p, 'r', 'TELSİZ YOK — TAKIM YOK'); return; } // deathmatch / poligon: herkes tek
  const t = S.time, q = p._rq || (p._rq = []);
  while (q.length && t - q[0] > RADIO_WIN) q.shift();
  if (q.length >= RADIO_MAX || (q.length && t - q[q.length - 1] < RADIO_GAP)) { commDeny(p, 'r', 'TELSİZ: BİRAZ BEKLE'); return; }
  if (R0.bomb && !p.hasBomb) { commDeny(p, 'b', 'BOMBA SENDE DEĞİL'); return; }
  q.push(t);
  emit({ k: 'chat', id: p.id, n: p.name.replace(' (BOT)', ''), tm: p.team, m: R0.m, r: i + 1, tmo: p.team }); // yalnızca takım sohbeti
  const st = R0.site && MAPDATA.sites && MAPDATA.sites[R0.site];
  if (st && p.alive) { const c = tc(st.center[0], st.center[1]); pingEmit(p, 0, c.x, c.y, 30, null, R0.site); }
}

/* ---------------- SPREY ---------------- */
/* önündeki duvar yüzü: merkez (duvardan biraz önde), yükseklik, normal açısı · duvar yoksa null */
function sprayAim(p, ang, pt) {
  const ux = Math.cos(ang), uy = Math.sin(ang), tp = Math.tan(clamp(pt, -1.2, 1.2)), eh = eyeOf(p);
  const rc = raycast(p.x, p.y, ux, uy, SPRAY_RANGE, eh, tp);
  if (!rc.hit || rc.low || rc.fh || (FLR && rc.pt >= 0)) return null; // iki kat: zemin / tavan / öbür kat değil
  const d = rc.d, tx = rc.tx, ty = rc.ty;
  if (d < 4 || (tp < -1e-4 && eh / -tp < d)) return null; // zemine bakıyor
  const wall = (x, y) => tileAt(x, y) === T_WALL && !(x >= 0 && y >= 0 && x < MW && y < MH && tgrid[y * MW + x] > 0);
  if (!wall(tx, ty)) return null;
  let x = p.x + ux * d, y = p.y + uy * d;
  const ex = Math.abs(x - (ux > 0 ? tx * TILE : (tx + 1) * TILE)), ey = Math.abs(y - (uy > 0 ? ty * TILE : (ty + 1) * TILE));
  const fxF = ex <= ey, nx = fxF ? (ux > 0 ? -1 : 1) : 0, ny = fxF ? 0 : (uy > 0 ? -1 : 1);
  const half = SPRAY_SZ / 2 + 2, open = (a, b) => !solidT(a, b);
  // yüz yandaki karoda da sürüyorsa sprey oraya taşabilir; yoksa duvarın kenarından taşmasın
  if (fxF) {
    let lo = ty * TILE, hi = (ty + 1) * TILE;
    if (wall(tx, ty - 1) && open(tx + nx, ty - 1)) lo -= TILE;
    if (wall(tx, ty + 1) && open(tx + nx, ty + 1)) hi += TILE;
    y = clamp(y, lo + half, hi - half);
  } else {
    let lo = tx * TILE, hi = (tx + 1) * TILE;
    if (wall(tx - 1, ty) && open(tx - 1, ty + ny)) lo -= TILE;
    if (wall(tx + 1, ty) && open(tx + 1, ty + ny)) hi += TILE;
    x = clamp(x, lo + half, hi - half);
  }
  const h = clamp(eh + tp * d, SPRAY_SZ / 2 + 4, Math.max(SPRAY_SZ / 2 + 4, WALL_H - SPRAY_SZ / 2 - 4));
  return { x: x + nx * 0.7, y: y + ny * 0.7, h, a: Math.atan2(ny, nx) };
}
function hostSpray(p, d) {
  if (!commOk(p) || !p.alive || !d) return;
  const arena = arOn() || trOn();
  if (!arena && p._sprR === S.round) { commDeny(p, 's', 'SPREY: BU RAUNT KULLANDIN'); return; }
  if (arena && S.time - (p._sprT === undefined ? -99 : p._sprT) < SPRAY_CD) { commDeny(p, 's', 'SPREY: ' + Math.ceil(SPRAY_CD - (S.time - p._sprT)) + ' SN SONRA'); return; }
  const A = commAng(d, p), r = sprayAim(p, A.ang, A.pt);
  if (!r) { commDeny(p, 'w', 'SPREY İÇİN YAKINDAKİ BİR DUVARA BAK'); return; }
  p._sprR = S.round; p._sprT = S.time;
  const rec = { id: p.id, s: PKIND.s.M[p.psp] ? p.psp : PROF_DEF.s, x: r1(r.x), y: r1(r.y), h: r1(r.h), a: r2(r.a) };
  S.sprays = (S.sprays || []).filter(q => q.id !== p.id); S.sprays.push(rec); // oyuncu başına tek sprey (yenisi eskisinin yerine)
  emit(Object.assign({ k: 'spr' }, rec));
}
/* anlık görüntü: [kim, sprey, x, y, h, açı] */
function spraySnap() { return (S.sprays || []).map(s => [s.id, s.s, s.x, s.y, s.h, s.a]); }
function sprayApply(a) { S.sprays = (Array.isArray(a) ? a : []).map(q => ({ id: q[0], s: q[1], x: +q[2], y: +q[3], h: +q[4], a: +q[5] })); }

Object.assign(EN_EXACT, {
  'ÇOK HIZLI PİNG — BİRAZ BEKLE': 'PINGING TOO FAST — WAIT A MOMENT', 'TELSİZ: BİRAZ BEKLE': 'RADIO: WAIT A MOMENT', 'BOMBA SENDE DEĞİL': "YOU DON'T HAVE THE BOMB",
  'SPREY: BU RAUNT KULLANDIN': 'SPRAY: ALREADY USED THIS ROUND', 'SPREY İÇİN YAKINDAKİ BİR DUVARA BAK': 'LOOK AT A NEARBY WALL TO SPRAY',
  'Saldıralım!': "Let's attack!", "A'ya gidiyorum": 'Going to A', "B'ye gidiyorum": 'Going to B', 'Yardım lazım!': 'Need help!', 'Düşman görüldü!': 'Enemy spotted!',
  'Bekleyin': 'Hold on', 'Anlaşıldı': 'Roger that', 'Teşekkürler': 'Thanks', 'Bomba bende': 'I have the bomb', 'Geri çekilin': 'Fall back'
});
EN_RULES.push([/^SPREY: (\d+) SN SONRA$/, 'SPRAY: IN $1 S']);
