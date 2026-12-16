/* =====================================================================
   07j · İLETİŞİM ÇİZİMİ: ping işaretleri (3B elmas duvarların arkasından da görünür + mesafe yazısı
         + ekran kenarı oku + mini harita), duvardaki spreyler, duvardan vuruş delikleri,
         SİLAH İNCELEME (birinci şahıs silahı / kılıcı çevirip skini gösterir, yalnızca yerel),
         "seni öldüren" kartı, sohbette telsiz simgesi
   ===================================================================== */
const COMM = { pings: new Map(), holes: [], tex: {}, col: {} };
const PING_TXT = ['burayı işaretledi', 'DÜŞMAN işaretledi', 'TEHLİKE işaretledi'];
const PING_LBL = ['', 'DÜŞMAN', 'TEHLİKE'];
/* renkler: konum = takım rengi, düşman = rakip rengi (08g paleti), tehlike = ikisinden de ayrışan renk */
function pingDgCss() { return PREF.cb === 'd' || PREF.cb === 'p' ? '#c86bff' : '#ff9f1a'; }
function pingCss(ty) { return ty === 1 ? TC.e : ty === 2 ? pingDgCss() : TC.a; }
function pingRGB(ty) { if (ty === 1) return COL.enemy; if (ty !== 2) return COL.ally; const c = pingDgCss(); return COMM.col[c] || (COMM.col[c] = hexRGB(c)); }

/* ---------- olaylar (host anında, istemci anlık görüntüyle) ---------- */
function commEvent(ev, me) {
  if (ev.tmo !== undefined && me && me.team !== ev.tmo) return; // takıma özel olay
  if (ev.k === 'ping') {
    const pp = S.pmap[ev.id], n = pp ? pp.name.replace(' (BOT)', '') : '?', ty = ev.ty | 0;
    COMM.pings.set(ev.id, { x: +ev.x, y: +ev.y, h: +ev.h || 0, ty, e: ev.e || null, s: ev.s || '', t: PING_LIFE, n });
    AU.play(ty === 2 ? 'pingdg' : ty === 1 ? 'pingen' : 'ping', null, null, 0.9, ev.id === G.myId);
    if (!ev.s) { UIS.feed.unshift({ tx: PING_TXT[ty] || PING_TXT[0], n, c: ty, t: PING_LIFE }); if (UIS.feed.length > 6) UIS.feed.pop(); }
  } else if (ev.k === 'spr') {
    if (G.mode === 'client') { S.sprays = (S.sprays || []).filter(q => q.id !== ev.id); S.sprays.push({ id: ev.id, s: ev.s, x: +ev.x, y: +ev.y, h: +ev.h, a: +ev.a }); }
    AU.play('spray', ev.x, ev.y, 1, ev.id === G.myId);
  }
}
function commRound() { COMM.pings.clear(); COMM.holes.length = 0; inspStop(); if (G.mode === 'client' && S && !arOn()) S.sprays = []; }

/* duvardan vuruş: giriş ve çıkış yüzlerinde kıvılcım, toz ve birkaç saniye kalan delik */
function commPenFx(pn, col) {
  if (!Array.isArray(pn) || pn.length < 8) return;
  for (let k = 0; k < 2; k++) {
    const x = +pn[k * 4], y = +pn[k * 4 + 1], h = +pn[k * 4 + 2], a = +pn[k * 4 + 3], nx = Math.cos(a), ny = Math.sin(a);
    addFx({ type: 'impact', x: x + nx * 2, y: y + ny * 2, h, t: 0.22, dur: 0.22, c: col });
    for (let i = 0; i < 5; i++) addFx({ type: 'part', x: x + nx * 3, y: y + ny * 3, h, vx: nx * rand(60, 170) + rand(-45, 45), vy: ny * rand(60, 170) + rand(-45, 45), vh: rand(-20, 90), g: 500, c: [0.62, 0.58, 0.5, 1], s: 2.2, t: 0.5, dur: 0.5 });
    COMM.holes.push({ x: x + nx * 0.6, y: y + ny * 0.6, h: clamp(h, 5, WALL_H - 5), a, t: 8 });
  }
  if (COMM.holes.length > 48) COMM.holes.splice(0, COMM.holes.length - 48);
}

/* ---------- 3B: pingler, spreyler, delikler (render3D) ---------- */
const _cmR = new Array(9);
function sprayTex(id) { return COMM.tex[id] || (COMM.tex[id] = mkTex(sprayCanvas(id), false)); }
function commDraw3D(me, v, t, dt) {
  if (!COMM.pings.size && !COMM.holes.length && !(S.sprays && S.sprays.length)) return; // çoğu karede çizilecek bir şey yok
  for (const [id, pg] of COMM.pings) {
    pg.t -= dt; if (pg.t <= 0) { COMM.pings.delete(id); continue; }
    const c = pingRGB(pg.ty), d = Math.hypot(pg.x - GLX.cam[0], pg.y - GLX.cam[2]), s = 10 + d * 0.014; // uzaktan da görünsün
    const a = Math.min(1, pg.t / 0.5, (PING_LIFE - pg.t) / 0.2 + 0.2), y = pg.h + 14 + s + Math.sin(t * 3 + pg.x * 0.01) * 3;
    pg.top = y + s * 0.9;
    Q('octa', pg.x, y, pg.y, t * 1.8, 0, s, s * 1.5, s, [c[0], c[1], c[2], 0.9 * a], { add: true, lit: 0, xray: true });
    Q('octa', pg.x, y, pg.y, -t * 1.8, 0, s * 0.45, s * 0.7, s * 0.45, [1, 1, 1, 0.75 * a], { add: true, lit: 0, xray: true });
    Q('cyl', pg.x, y / 2, pg.y, 0, 0, 1.6, y, 1.6, [c[0], c[1], c[2], 0.3 * a], { add: true, lit: 0 });
    const pulse = (t * (pg.ty === 2 ? 2.4 : 1.2)) % 1;
    Q('ring', pg.x, 1.5, pg.y, 0, 0, 30 + pulse * 50, 1, 30 + pulse * 50, [c[0], c[1], c[2], (1 - pulse) * 0.7 * a], { add: true, lit: 0 });
    if (pg.ty === 2) Q('ring', pg.x, 1.6, pg.y, 0, 0, 26, 1, 26, [c[0], c[1], c[2], 0.8 * a], { add: true, lit: 0 });
  }
  if (S.sprays && S.sprays.length) {
    npcQuad();
    for (const sp of S.sprays) {
      if (Math.abs(sp.x - GLX.cam[0]) + Math.abs(sp.y - GLX.cam[2]) > 4200) continue;
      QR('npcq', sp.x, sp.h, sp.y, rotMat(sp.a, 0, 0, _cmR), 1, SPRAY_SZ, SPRAY_SZ, [0.9, 0.9, 0.9, 0.94], { lit: 0, tex: sprayTex(sp.s), cut: 0.04 });
    }
  }
  for (let i = COMM.holes.length - 1; i >= 0; i--) {
    const hl = COMM.holes[i]; hl.t -= dt; if (hl.t <= 0) { COMM.holes.splice(i, 1); continue; }
    const a = Math.min(1, hl.t / 1.5);
    Q('disc', hl.x, hl.h, hl.y, hl.a, Math.PI / 2, 9, 1, 9, [0.12, 0.1, 0.08, 0.45 * a], { lit: 0 });
    Q('disc', hl.x + Math.cos(hl.a) * 0.15, hl.h, hl.y + Math.sin(hl.a) * 0.15, hl.a, Math.PI / 2, 4.2, 1, 4.2, [0.02, 0.02, 0.02, 0.9 * a], { lit: 0 });
  }
}

/* ---------- HUD: ping yazıları (ekranda değilse kenarda ok) ---------- */
function pingDiamond(x, y, r, col, dg) {
  ctx.beginPath(); ctx.moveTo(x, y - r * 1.3); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r * 1.3); ctx.lineTo(x - r, y); ctx.closePath();
  ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.stroke();
  ctx.fillStyle = col; ctx.fill();
  if (dg) { ctx.fillStyle = '#10141a'; ctx.fillRect(x - 1.2, y - r * 0.75, 2.4, r * 0.9); ctx.fillRect(x - 1.2, y + r * 0.35, 2.4, 2.4); }
}
function commDrawHud(dt, me, v) {
  if (!COMM.pings.size || !v) return;
  for (const pg of COMM.pings.values()) {
    const col = pingCss(pg.ty), a = Math.min(1, pg.t / 0.5), m = Math.round(dist(v.x, v.y, pg.x, pg.y) / 40) + 'm';
    const lbl = pg.s ? pg.s + ' · ' + pg.n : pg.ty ? PING_LBL[pg.ty] : pg.n;
    const s = worldToScreen(pg.x, (pg.top || pg.h + 40) + 6, pg.y);
    ctx.save(); ctx.globalAlpha = a;
    if (s && s[0] > 8 && s[0] < W - 8 && s[1] > 30 && s[1] < H - 8) { // (W, H ve worldToScreen HUD ölçeğinde)
      const x = s[0], y = s[1];
      ctx.font = 'bold 12px ' + FONT; const tw = Math.max(ctx.measureText(tl(lbl)).width, 30) + 14;
      panel(x - tw / 2, y - 31, tw, 28, 0.72); ctx.fillStyle = col; ctx.fillRect(x - tw / 2, y - 31, tw, 2);
      txt(lbl, x, y - 21, 12, col, 'center'); txt(m, x, y - 9, 10, PAL.white, 'center', 'normal');
    } else { // ekran dışı: nişangâhın çevresinde yön oku
      const ref = v === me && me && me.alive ? LOOK.yaw : v.ang, rel = angDiff(ref, Math.atan2(pg.y - v.y, pg.x - v.x));
      const x = W / 2 + Math.sin(rel) * Math.min(W * (IS_TOUCH ? 0.28 : 0.4), H * 0.62), y = H / 2 - Math.cos(rel) * H * 0.24; // telefonda kenardaki düğmelerden uzak
      pingDiamond(x, y, 7, col, pg.ty === 2);
      txt(m, x, y + 17, 10, col, 'center');
    }
    ctx.restore();
  }
}
/* mini harita: ping elmasları (görünüm dışındaysa kenarda) */
function commMinimap(P, x0, y0, mw, mh) {
  for (const pg of COMM.pings.values()) {
    let [px, py] = P(pg.x, pg.y); px = clamp(px, x0 + 6, x0 + mw - 6); py = clamp(py, y0 + 8, y0 + mh - 8);
    ctx.save(); ctx.globalAlpha = Math.min(1, pg.t / 0.5); pingDiamond(px, py, 5, pingCss(pg.ty), pg.ty === 2); ctx.restore();
  }
}
/* öldürme akışı tarzı ping satırı (07c drawFeed) */
function feedPingLine(f, y) {
  ctx.font = 'bold 13px ' + FONT;
  const an = f.n + ': ', w1 = ctx.measureText(an).width, w2 = ctx.measureText(tl(f.tx)).width, tw = w1 + w2 + 38;
  let x = W - 14 - tw; if (x < UIS.topR + 8 && y < UIS.topB) y = UIS.topB + 4;
  ctx.save(); ctx.globalAlpha = Math.min(1, f.t);
  panel(x, y, tw, 24, 0.75);
  pingDiamond(x + 14, y + 12, 5, pingCss(f.c), f.c === 2);
  txt(an, x + 26, y + 12, 13, TC.a); txt(f.tx, x + 26 + w1, y + 12, 13, f.c ? pingCss(f.c) : PAL.white);
  ctx.restore();
  return y;
}
/* sohbette telsiz simgesi (vektör) */
function drawRadioIcon(x, y, col) {
  ctx.save(); ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 1.6;
  ctx.fillRect(x - 4, y - 4, 8, 11); ctx.beginPath(); ctx.moveTo(x + 2.5, y - 4); ctx.lineTo(x + 2.5, y - 10); ctx.stroke();
  ctx.fillStyle = '#0b121a'; ctx.fillRect(x - 2.6, y - 2.4, 5.2, 3); ctx.fillRect(x - 2.6, y + 2, 5.2, 1.2); ctx.fillRect(x - 2.6, y + 4.2, 5.2, 1.2);
  ctx.restore();
}

/* ---------- "SENİ ÖLDÜREN" kartı (klasik modda ölüm raporunun başlığı) ---------- */
function drawKillerBand(x, y, w, h, k, d) {
  cardBlit(ctx, k.pcd, x, y, w, h);
  const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, 'rgba(8,12,18,0.8)'); g.addColorStop(0.5, 'rgba(8,12,18,0.18)'); g.addColorStop(1, 'rgba(8,12,18,0.74)');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = PAL.red; ctx.fillRect(x, y, w, 3);
  txt('SENİ ÖLDÜREN', x + 14, y + 13, 10, PAL.dim);
  txt(nmT(k), x + 14, y + 31, 17, TC.e);
  { ctx.font = 'bold 17px ' + FONT; const bx = x + 20 + ctx.measureText(tl(k.name)).width, lw = lvBadge(bx, y + 31, k.plv, 16); rkBadge(bx + lw + 4, y + 31, k, 18); } // seviye (08m) + derece (08n)
  const tt = titleName(k.ptl); if (tt) txt(tt, x + 14, y + 49, 11, PAL.gold);
  txt(srcName(d.w) + (d.hs ? ' ✦' : '') + (d.wb ? ' · DUVARDAN' : ''), x + w - 14, y + 14, 12, PAL.white, 'right');
  if (d.hp) txt('KALAN CAN: ' + d.hp, x + w - 14, y + 32, 13, d.hp < 35 ? PAL.red : PAL.green, 'right');
  txt((d.rec ? d.rec.d : 0) + ' HASAR ALDIN', x + w - 14, y + 49, 11, PAL.red, 'right');
}

/* ---------- SİLAH İNCELEME (yalnızca yerel görünüm) ---------- */
const INSP = { on: false, t: 0, dur: 2.5, wid: '', fp: 0 };
function inspStart() {
  const me = S && S.pmap[G.myId];
  if (!me || !me.alive || me.scoped || me.reloadT > 0 || me.switchT > 0 || me.pill || me.slot === 4 || (me.st && me.st.ovl > 0) || UI.overlay || CINE.on) return false; // elde bomba incelenmez
  if (INSP.on && INSP.t < 0.6) return true; // yeni başladı
  INSP.on = true; INSP.t = 0; INSP.wid = curW(me); INSP.fp = MOUSE.fp;
  return true;
}
function inspStop() { INSP.on = false; }
/* her kare: ateş, şarjör, silah değiştirme, nişan alma hemen iptal eder */
function inspTick(dt) {
  if (!INSP.on) return;
  const me = S && S.pmap[G.myId];
  if (!me || !me.alive || me.scoped || me.reloadT > 0 || me.switchT > 0 || curW(me) !== INSP.wid || MOUSE.fp !== INSP.fp || MOUSE.down || MOUSE.right ||
    TOUCH.fire || TOUCH.alt || PAD.fire || PAD.alt || (me.st && me.st.ovl > 0) || (VM.swing || 0) > 0) { INSP.on = false; return; }
  INSP.t += dt; if (INSP.t >= INSP.dur) INSP.on = false;
}
/* tüfek / tabanca: [zaman, x, y, z, sapma, eğim, yuvarlanma] — kaldır, yana çevir, ters çevir, geri koy */
const INSP_K = [[0, 0, 0, 0, 0, 0, 0], [0.4, -5.5, 2.0, 2.4, 0.95, 0.22, 0.35], [1.15, -6.0, 2.4, 2.1, 1.25, 0.12, 0.5],
  [1.6, -5.0, 1.8, 2.5, -0.2, 0.08, 3.0], [2.1, -3.5, 1.2, 1.8, -0.75, 0.04, 3.15], [2.5, 0, 0, 0, 0, 0, TAU]];
/* kılıç: [zaman, el konumu, kılıç yönü, keskin kenar] — yatay tut, yüzlerini göster, ucu yukarı */
const INSP_SW = [[0, [7.2, -7.6, -16], [-0.42, 1, -0.5], [-1, 0, 0]], [0.45, [3.6, -5.0, -16.5], [-1, 0.3, -0.25], [0, 0, 1]],
  [1.05, [3.3, -4.7, -16.5], [-1, 0.24, -0.3], [0, 1, 0]], [1.65, [3.6, -5.0, -16.5], [-1, 0.3, -0.25], [0, 0, -1]],
  [2.1, [5.6, -5.8, -16], [-0.35, 1, -0.45], [-1, 0, 0]], [2.5, [7.2, -7.6, -16], [-0.42, 1, -0.5], [-1, 0, 0]]];
function inspSeg(K) {
  const t = clamp(INSP.t, 0, INSP.dur); let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], f0 = clamp((t - a[0]) / Math.max(1e-4, b[0] - a[0]), 0, 1);
  return [a, b, f0 * f0 * (3 - 2 * f0)];
}
function inspPose() {
  if (!INSP.on) return null;
  const [a, b, f] = inspSeg(INSP_K), L = j => a[j] + (b[j] - a[j]) * f;
  return { x: L(1), y: L(2), z: L(3), ya: L(4), pa: L(5), ra: L(6) };
}
function inspSwordPose() {
  if (!INSP.on) return null;
  const [a, b, f] = inspSeg(INSP_SW), L = (u, v) => [u[0] + (v[0] - u[0]) * f, u[1] + (v[1] - u[1]) * f, u[2] + (v[2] - u[2]) * f];
  return { h: L(a[1], b[1]), d: v3n(L(v3n(a[2]), v3n(b[2]))), e: L(a[3], b[3]) };
}

Object.assign(SFX, {
  ping(o, t) { AU.tone(o, t, 0.09, 'sine', 1320, 1320, 0.22); AU.tone(o, t + 0.08, 0.16, 'sine', 1760, 1760, 0.2); },
  pingen(o, t) { AU.tone(o, t, 0.07, 'square', 1500, 1500, 0.14); AU.tone(o, t + 0.07, 0.07, 'square', 1500, 1500, 0.14); AU.tone(o, t + 0.14, 0.18, 'triangle', 2000, 1900, 0.2); },
  pingdg(o, t) { [0, 0.11, 0.22].forEach(d => AU.tone(o, t + d, 0.08, 'sawtooth', 980, 760, 0.16)); },
  radio(o, t) { AU.noise(o, t, 0.08, 'bandpass', 2400, 1800, 0.35, 2); AU.tone(o, t + 0.06, 0.07, 'square', 1180, 1180, 0.12); AU.tone(o, t + 0.15, 0.09, 'square', 1580, 1580, 0.12); AU.noise(o, t + 0.24, 0.06, 'bandpass', 2600, 2000, 0.25, 2); },
  spray(o, t) { AU.noise(o, t, 0.12, 'highpass', 4200, 0, 0.35, 0.8); AU.noise(o, t + 0.1, 0.38, 'highpass', 5200, 0, 0.45, 0.7); }
});
for (const n of ['ping', 'pingen', 'pingdg', 'radio']) SND_CAT[n] = 'u';
Object.assign(EN_EXACT, {
  'burayı işaretledi': 'pinged this spot', 'DÜŞMAN işaretledi': 'spotted an ENEMY', 'TEHLİKE işaretledi': 'marked DANGER', 'DÜŞMAN': 'ENEMY', 'TEHLİKE': 'DANGER',
  'SENİ ÖLDÜREN': 'KILLED BY'
});
Object.assign(EN_FRAG, { ' · DUVARDAN': ' · WALLBANG', 'KALAN CAN: ': 'HP LEFT: ' });
