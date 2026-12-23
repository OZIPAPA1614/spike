/* =====================================================================
   07v · ETKİLEŞİMLİ DEKOR: duvardaki detaylar (07t) ve yerdeki eşyalar (07b buildProps) ateş edilince ya da [KULLAN] ile tepki verir
        Her eşya büyük mesh içinde kendi köşe aralığını bilir (itTake / itUpload); durumu değişince yalnızca o aralık yeniden yüklenir (itSet):
          off: ışığı söner · fall: yere düşer / devrilir · open: kapı açılır · gone: kırılıp yok olur. Yeni rauntta hepsi eski hâline döner.
        ATEŞ: mermi olayının çarptığı nokta bütün cihazlarda aynı olduğu için ağ mesajı gerekmez (itShot). KULLAN: 'dec' olayı (host iletir).
        Yalnızca görüntü + ses: çarpışma, görüş, hasar değişmez. İçi boş eşya yok: yeni tür eklenince IT_K'ye satır ekle (ad, ateş, kullan, renk).
   ===================================================================== */
const IT = { D: [], P: [], ch: new Set(), near: null, nt: 0, useT: 0 };
const IT_K = { // tür: [ad (TR), ateş edilince, kullanınca, parça rengi]
  win: ['PENCERE', 'glass', 'knock', [0.8, 0.94, 1]], door: ['KAPI', 'ping', 'open', [0.8, 0.8, 0.8]], dark: ['KARANLIK MERDİVENDEN İN', 'ping', 'open', [0.8, 0.8, 0.8]], sign: ['TABELA', 'fall', 'fall', [0.9, 0.9, 0.9]], vent: ['HAVALANDIRMA', 'ping', 'knock', [0.8, 0.8, 0.85]],
  ebox: ['ELEKTRİK PANOSU', 'power', 'power', [1, 0.85, 0.3]], lamp: ['LAMBA', 'dark', 'toggle', [1, 0.9, 0.6]], plant: ['BİTKİ', 'leaf', 'leaf', [0.3, 0.7, 0.3]], flowerbox: ['ÇİÇEKLER', 'leaf', 'leaf', [1, 0.6, 0.75]],
  cloth: ['PERDE', 'fall', 'fall', [0.8, 0.4, 0.3]], ac: ['KLİMA', 'dark', 'knock', [0.8, 0.85, 0.9]], chain: ['ZİNCİR', 'ping', 'knock', [0.7, 0.7, 0.72]], torch: ['MEŞALE', 'smoke', 'toggle', [0.4, 0.4, 0.4]],
  gear: ['ÇARK', 'fall', 'fall', [0.8, 0.55, 0.35]], ring: ['HALKA', 'fall', 'fall', [0.9, 0.9, 0.9]], drain: ['BORU', 'gas', 'knock', [0.85, 0.9, 0.95]], neon: ['IŞIK', 'dark', 'toggle', [1, 0.5, 0.9]], scr: ['EKRAN', 'dark', 'toggle', [0.4, 0.9, 1]],
  vine: ['SARMAŞIK', 'leaf', 'leaf', [0.35, 0.65, 0.25]], misc: ['', 'ping', '', [0.8, 0.8, 0.8]], spk: ['HOPARLÖRÜ DİNLE', 'ping', 'knock', [0.8, 0.8, 0.8]],
  chest: ['SANDIK', 'ping', 'coins', [1, 0.8, 0.25]], barrel: ['FIÇI', 'fall', 'fall', [0.6, 0.42, 0.25]], drum: ['VARİL', 'fall', 'fall', [0.7, 0.35, 0.2]], skulls: ['KAFATASLARI', 'gone', 'knock', [0.95, 0.9, 0.8]], crates: ['SANDIKLAR', 'ping', 'knock', [0.6, 0.45, 0.3]],
  sacks: ['ÇUVALLAR', 'leaf', 'leaf', [0.9, 0.8, 0.6]], amphora: ['TESTİ', 'gone', 'fall', [0.8, 0.5, 0.3]], server: ['SUNUCU', 'dark', 'toggle', [0.3, 1, 0.5]], tires: ['LASTİKLER', 'fall', 'fall', [0.2, 0.2, 0.2]], cone: ['KONİLER', 'fall', 'fall', [1, 0.45, 0.15]],
  cactus: ['KAKTÜS', 'leaf', 'ouch', [0.35, 0.65, 0.3]], bush: ['ÇALI', 'leaf', 'leaf', [0.3, 0.62, 0.25]], mushroom: ['MANTARLAR', 'gone', 'leaf', [0.95, 0.3, 0.25]], snowpile: ['KAR YIĞINI', 'leaf', 'leaf', [1, 1, 1]], crystal: ['KRİSTAL', 'gone', 'toggle', [0.6, 0.86, 1]],
  gastank: ['GAZ TÜPÜ', 'gas', 'gas', [0.95, 0.95, 0.95]], vending: ['OTOMAT', 'dark', 'can', [0.9, 0.2, 0.2]], balls: ['TOPLAR', 'leaf', 'knock', [1, 1, 1]], trash: ['ÇÖPLER', 'leaf', 'leaf', [0.5, 0.55, 0.6]]
};
const itMarks = st => { const m = {}; for (const k in st) m[k] = st[k].v.length; return m; };
/* son işaretten beri eklenen köşeleri ayrı eşya yap */
function itTake(st, m, k, nx, nz) {
  const a = {}; let n = 0; for (const s in st) { if (st[s].v.length > m[s]) { a[s] = st[s].v.slice(m[s]); st[s].n = m[s]; n += a[s].length; } } if (!n) return null;
  if (k === 'misc' || k === 'stones' || k === 'pil' || k === 'dec') k = a.detL && !a.detT ? 'scr' : a.detE ? 'neon' : a.detF && !a.det ? (/^(tapinak|ada|sakura|col)$/.test(THEME.decor || '') && k === 'misc' ? 'vine' : 'misc') : 'misc';
  const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const s in a) { const V = a[s]; for (let i = 0; i < V.length; i += 11) for (let j = 0; j < 3; j++) { const v = V[i + j]; if (v < b[j]) b[j] = v; if (v > b[j + 3]) b[j + 3] = v; } }
  return { k, a, p: {}, b, x: (b[0] + b[3]) / 2, h: (b[1] + b[4]) / 2, y: (b[2] + b[5]) / 2, nx, nz, st: '', t: 0, up: FLR && (b[0] + b[3]) / 2 < FLR.split };
}
/* mkMesh gibi parçalı yükler; eşyaların yerini kaydeder */
function itUpload(name, base, items, far) {
  mkMesh(name, GB()); const gl = GLX.gl; if (!gl) return; if (FLR) { flMeshShift(base.v); for (const it of items) if (it.a[name]) flMeshShift(it.a[name]); }
  const cell = Math.max(WW, WH) / 10, G = new Map(), V = base.v, grp = (x, z) => { const k = Math.floor(x / cell) * 4096 + Math.floor(z / cell); let g = G.get(k); if (!g) { g = { a: [], it: [] }; G.set(k, g); } return g; }; let n = 0;
  for (let i = 0; i < V.length; i += 33) { const g = grp((V[i] + V[i + 11] + V[i + 22]) / 3, (V[i + 2] + V[i + 13] + V[i + 24]) / 3).a; for (let j = 0; j < 33; j++) g.push(V[i + j]); }
  for (const it of items) { const a = it.a[name]; if (!a) continue; const g = grp(a[0], a[2]); it.p[name] = { g, off: g.a.length }; for (let i = 0; i < a.length; i++) g.a.push(a[i]); }
  const ch = []; for (const g of G.values()) {
    const a = g.a; let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9; for (let i = 0; i < a.length; i += 11) { const x = a[i], y = a[i + 1], z = a[i + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
    g.b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, g.b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.DYNAMIC_DRAW); n += a.length / 11; g.a = null; ch.push({ b: g.b, n: a.length / 11, bb: [x0 - 70, y0, z0 - 70, x1 + 70, y1, z1 + 70] }); // pay: düşen eşya parçanın dışına taşabilir
  }
  if (ch.length) GLX.meshes[name] = { ch, n, far };
}
/* durum: '' ilk hâl · 'off' · 'fall' · 'open' · 'gone' */
function itSet(it, st) {
  if (it.st === st) return; it.st = st; if (st) IT.ch.add(it); else IT.ch.delete(it); const gl = GLX.gl, fl = it.up ? FLR.fl : 0, nx = it.nx, nz = it.nz;
  let d0 = 1e9, d1 = -1e9, y0 = 1e9; for (const s in it.a) { const V = it.a[s]; for (let i = 0; i < V.length; i += 11) { const d = V[i] * nx + V[i + 2] * nz; if (d < d0) d0 = d; if (d > d1) d1 = d; if (V[i + 1] < y0) y0 = V[i + 1]; } }
  for (const s in it.p) {
    const V = it.a[s], o = new Float32Array(V), em = s === 'detE' || s === 'detL' || s === 'propsE'; let top = -1e9; if (st === 'open' && s === 'detT') for (let i = 1; i < V.length; i += 11) top = Math.max(top, V[i]);
    if (st) for (let i = 0; i < V.length; i += 11) {
      if (st === 'off') { if (em) { const q = it.k === 'torch' ? 0 : 0.07; o[i + 6] *= q; o[i + 7] *= q; o[i + 8] *= q; if (!q) o[i] = o[i + 1] = o[i + 2] = 0; } }
      else if (st === 'gone') o[i] = o[i + 1] = o[i + 2] = 0;
      else if (st === 'open') { if (s === 'detT') o[i + 1] = top - (top - V[i + 1]) * 0.06; }
      else { const d = V[i] * nx + V[i + 2] * nz, dd = (d1 - d0) * 0.5 + (V[i + 1] - y0) * (it.k === 'cloth' ? 0.25 : 1) + 3, m = dd - (d - d0); o[i] += nx * m; o[i + 2] += nz * m; o[i + 1] = fl + 0.9 + (d - d0); const nd = V[i + 3] * nx + V[i + 5] * nz, ny = V[i + 4], q = ny - nd; o[i + 3] += nx * q; o[i + 5] += nz * q; o[i + 4] = nd; }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, it.p[s].g.b); gl.bufferSubData(gl.ARRAY_BUFFER, it.p[s].off * 4, o);
  }
}
function itReset() { for (const it of [...IT.ch]) itSet(it, ''); IT.ch.clear(); }
const itGet = i => i >= 5000 ? IT.P[i - 5000] : IT.D[i];
const itIdx = it => { const a = IT.D.indexOf(it); return a >= 0 ? a : 5000 + IT.P.indexOf(it); };
/* ---------- tepkiler ---------- */
function itParts(it, n, c, o = {}) { const N = IS_TOUCH ? Math.ceil(n / 2) : n, X = o.x === undefined ? it.x : o.x, Y = o.y === undefined ? it.y : o.y, H = o.h === undefined ? it.h : o.h; for (let k = 0; k < N; k++) addFx({ type: 'part', x: X + rand(-8, 8), y: Y + rand(-8, 8), h: H + rand(-8, 10), vx: it.nx * rand(20, 150) + rand(-60, 60), vy: it.nz * rand(20, 150) + rand(-60, 60), vh: rand(o.v0 || 0, o.v1 || 150), g: o.g === undefined ? 460 : o.g, c: [c[0], c[1], c[2], 1], s: rand(1.4, o.s || 3.6), t: o.t || 0.7, dur: o.t || 0.7, add: !!o.add }); }
function itAct(it, what, x, y, h) {
  const c = IT_K[it.k][3], P = { x, y, h }, snd = (n, v) => AU.play(n, it.x, it.y, v === undefined ? 0.6 : v), on = it.st === '';
  switch (what) {
    case 'ping': itParts(it, 5, [1, 0.85, 0.45], Object.assign(P, { add: true, t: 0.3 })); snd('tink', 0.5); break;
    case 'glass': itParts(it, 26, c, Object.assign(P, { s: 3.4 })); snd('glass', 0.55); if (on) itSet(it, 'off'); break;
    case 'dark': itParts(it, 14, [1, 0.82, 0.4], Object.assign(P, { add: true, t: 0.45 })); snd('zap', 0.45); if (on) itSet(it, 'off'); break;
    case 'toggle': itSet(it, on ? 'off' : ''); snd('click2', 0.7); break;
    case 'smoke': if (on) { itSet(it, 'off'); itParts(it, 9, [0.45, 0.45, 0.45], { g: -40, v0: 20, v1: 60, t: 1.1, s: 6 }); snd('puff', 0.5); } break;
    case 'fall': if (on) { itSet(it, 'fall'); itParts(it, 8, [0.6, 0.56, 0.5], { h: 8, t: 0.5 }); snd(it.k === 'cloth' ? 'puff' : 'clang', 0.7); } else if (x === undefined) { itSet(it, ''); snd('click2', 0.6); } break;
    case 'gone': if (on) { itSet(it, 'gone'); itParts(it, 24, c, { s: 5 }); snd(it.k === 'crystal' ? 'glass' : 'crack', 0.7); } break;
    case 'leaf': itParts(it, 14, c, Object.assign(P, { g: 120, v1: 110, t: 1, s: 4 })); snd('rustle', 0.5); break;
    case 'gas': itParts(it, 20, [0.92, 0.95, 1], Object.assign(P, { g: -30, v0: 10, v1: 80, t: 1.2, s: 7 })); snd('puff', 0.8); break;
    case 'open': if (it.st === 'open') itSet(it, ''); else { itSet(it, 'open'); it.t = performance.now() + 8000; } snd('slide', 0.7); break;
    case 'coins': itParts(it, 18, [1, 0.82, 0.25], { v0: 90, v1: 230, t: 1, s: 3.4 }); snd('coins', 0.7); break;
    case 'can': itParts(it, 3, [0.9, 0.2, 0.25], { h: 14, v1: 60, t: 1.6, s: 7 }); snd('clang', 0.5); break;
    case 'ouch': itParts(it, 6, c, { t: 0.5 }); snd('tink', 0.5); break;
    case 'knock': snd(it.k === 'win' || it.k === 'crates' ? 'knock' : 'tink', 0.7); break;
    case 'power': { const off = on; itSet(it, off ? 'off' : ''); itParts(it, 18, [1, 0.85, 0.35], { add: true, t: 0.6 }); snd('zap', 0.8); for (const L of [IT.D, IT.P]) for (const q of L) if (q !== it && q.up === it.up && /^(lamp|neon|scr|win|server|vending)$/.test(q.k) && Math.hypot(q.x - it.x, q.y - it.y) < 640 && (q.st === '' || q.st === 'off')) itSet(q, off ? 'off' : ''); break; }
  }
}
/* mermi (x, y, h): duvarın önündeki eşyaya değdi mi */
function itShot(x0, y0, x, y, h0, h) {
  if (PKMAP || !(IT.D.length + IT.P.length)) return; const L = Math.hypot(x - x0, y - y0) || 1, ux = (x - x0) / L, uy = (y - y0) / L, sh = (h - h0) / L;
  for (const back of [0, 9, 20, 32]) { const X = x - ux * back, Y = y - uy * back, H = h - sh * back;
    for (const Q of [IT.D, IT.P]) for (const it of Q) { const b = it.b; if (X > b[0] - 4 && X < b[3] + 4 && Y > b[2] - 4 && Y < b[5] + 4 && H > b[1] - 3 && H < b[4] + 3 && it.st !== 'gone' && !(it.st === 'fall')) { if (it.k === 'misc' && back) continue; const a = IT_K[it.k][1]; if (a) itAct(it, a, X, Y, H); return; } } }
}
/* ---------- KULLAN ---------- */
function itFind(me) {
  if (!me || !me.alive || PKMAP || !S || S.phase === 'over' || UI.overlay || CINE.on || (KC && KC.on)) return null;
  if (bombOn() && (me.hasBomb && siteAt(me.x, me.y) || S.bomb && S.bomb.state === 'planted' && dist(me.x, me.y, S.bomb.x, S.bomb.y) < 90)) return null; // bomba öncelikli
  { const q = sdFind(me); if (q) return q; } // gizli kapı (03r)
  { const q = qSpkFind(me); if (q) return q; } // doğuş hoparlörü (03t)
  let best = null, bs = 1e9; const eh = eyeOf(me), a = LOOK.yaw;
  for (const Q of [IT.D, IT.P]) for (const it of Q) { if (!IT_K[it.k][2] || it.st === 'gone') continue; const dx = it.x - me.x, dy = it.y - me.y, d = Math.hypot(dx, dy); if (d > 112 || flU(it.x) !== flU(me.x)) continue; const q = Math.abs(angDiff(a, Math.atan2(dy, dx))); if (q > 0.75 && d > 34) continue; const s = d + q * 60 + Math.abs(Math.atan2(it.h - eh, d) - LOOK.pitch) * 40; if (s < bs) { bs = s; best = it; } }
  return best;
}
function itNear(me) { const n = performance.now(); if (n > IT.nt) { IT.nt = n + 90; IT.near = itFind(me); } return IT.near; }
function itUse() {
  const me = S && S.pmap[G.myId], n = performance.now(); if (!me || n < IT.useT) return false; const it = itFind(me); if (!it) return false; IT.useT = n + 260; if (it.sd && sdOk()) { sdUse(); return true; } if (it.qs) { qSpkUse(); return true; } const i = itIdx(it);
  if (G.mode === 'client') netSend(NET.conn, { t: 'act', a: 'dec', i }); else hostDecor(me, i); return true;
}
function hostDecor(p, i) { i = i | 0; if (!p.alive || i < 0 || i > 9999 || S.time < (p._decT || 0)) return; p._decT = S.time + 0.2; emit({ k: 'dec', i, id: p.id }); }
function itEvent(ev) { const it = itGet(ev.i | 0); if (!it) return; const u = IT_K[it.k][2]; if (u) itAct(it, u); if (ev.id === G.myId) { VM.sway = 1; } }
function itTick() { if (!IT.ch.size) return; const n = performance.now(); for (const it of IT.ch) if (it.st === 'open' && n > it.t) { itSet(it, ''); AU.play('slide', it.x, it.y, 0.5); } }
Object.assign(EN_EXACT, {
  'HOPARLÖRÜ DİNLE': 'LISTEN TO THE SPEAKER', 'PENCERE': 'WINDOW', 'KAPI': 'DOOR', 'TABELA': 'SIGN', 'HAVALANDIRMA': 'VENT', 'ELEKTRİK PANOSU': 'FUSE BOX', 'LAMBA': 'LAMP', 'BİTKİ': 'PLANT', 'ÇİÇEKLER': 'FLOWERS', 'PERDE': 'BANNER', 'KLİMA': 'AIR CONDITIONER', 'ZİNCİR': 'CHAIN', 'MEŞALE': 'TORCH',
  'ÇARK': 'GEAR', 'HALKA': 'RING', 'BORU': 'PIPE', 'IŞIK': 'LIGHT', 'EKRAN': 'SCREEN', 'SARMAŞIK': 'VINES', 'SANDIK': 'CHEST', 'FIÇI': 'BARREL', 'VARİL': 'OIL DRUM', 'KAFATASLARI': 'SKULLS', 'SANDIKLAR': 'CRATES', 'ÇUVALLAR': 'SACKS', 'TESTİ': 'JAR', 'SUNUCU': 'SERVER',
  'LASTİKLER': 'TIRES', 'KONİLER': 'CONES', 'KAKTÜS': 'CACTUS', 'ÇALI': 'BUSH', 'MANTARLAR': 'MUSHROOMS', 'KAR YIĞINI': 'SNOW PILE', 'KRİSTAL': 'CRYSTAL', 'GAZ TÜPÜ': 'GAS TANK', 'OTOMAT': 'VENDING MACHINE', 'ÇÖPLER': 'TRASH BAGS'
});
