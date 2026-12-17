/* =====================================================================
   03r · HİKÂYE 2: SON DÜDÜK — gizli kapı, karanlık merdiven, KAT SIFIR ve HAKEM (çizim 07y, son 08zc)
   · GİZLİ KAPI (SD): 12 haritadaki ~390 dekoratif kapıdan yalnızca biri (TAPINAK'ın uzak köşesi) gerçektir. [KULLAN] açar (S.sd, anlık görüntü
     'sd'), ikinci [KULLAN] iner: tek oyunculuda sorulur (#stAsk), çok oyunculuda herkes oylar (S.vote k: 'dw'). Maç biter, herkes 'gv' modunda
     cfg.s2 ile KAT SIFIR'a geçer. Dereceli ve turnuvada kilitlidir. Yeri grafik ayarından bağımsızdır (düşük grafikte kendi kapısı çizilir).
   · HARİTA (DWM, dwLoadMap): ızgara düzdür; yükseklik yalnızca çizimdedir (dwH: 7 kol merdiven, 112 karo, 5880 birim ≈ 147 m aşağı; QR /
     worldToScreen / kamera GLX.dw açıkken kaydırır). Merdiven → DEPO (bomba rafları) → HARİTA ODASI (12 haritanın maketi) → SAYAÇ SALONU.
   · EVRELER (S.gv, s2: 1): 0 in → 1 üç kablo (SESSİZLER görmez, ayak sesi / atış duyar: yavaş yürü) → 2 kabloları küçük raunttan büyüğe tak →
     3 ilk bombayı sök: HAKEM düdüğü kaldırınca düdüğe ateş et, yoksa raunt baştan başlar (son kontrol noktası %34 / %67) → 4 Hakem'i dinle →
     5 son düdüğü çal → gvFinish. Sessizler ölmez: vurulunca 8 sn yatar. Ölen oyuncu kontrol noktasında uyanır.
   · Host yürütür; istemciye gv (evre, df, cp, pz), ge (Sessizler), gh (Hakem) alanları gider; arada dwLocal yumuşatır.
   ===================================================================== */
const DW_W = 130, DW_H = 44, DW_FL = { n: 7, y0: 5, y1: 21, dr: 840 }, DW_DEEP = -5880;
let DWM = null; // KAT SIFIR haritası yüklüyse { id }
const DW_RACK = []; for (const y of [11, 14, 17, 26, 29, 32]) for (const x of [37, 44, 51]) DW_RACK.push([x, y, 5, 1]);
const DW_TAB = []; for (const y of [12, 17, 25, 30]) for (const x of [68, 75, 82]) DW_TAB.push([x, y]); // 12 maket masası (3 × 2 karo)
const DW_G1 = [62, 21, 3, 3], DW_G2 = [89, 21, 3, 3], DW_C = { x: 110.5 * 80, y: 22.5 * 80, r: 18.4 }, DW_PIL = [45, 90, 135, 225, 270, 315].map(a => [Math.round(110 + 11 * Math.cos(a * Math.PI / 180)) - 1 + 0, Math.round(22 + 11 * Math.sin(a * Math.PI / 180)) - 1 + 0]);
const DW_N = ['HAKEM', 'THE REFEREE'];
const DW_HINT = ['Yüzlerce kapı duvara açılır. Yalnızca biri aşağı iner. Tapınakta bir kapının altından soğuk geliyor.', 'Hundreds of doors open onto a wall. Only one leads down. In the temple, cold air seeps under one of the doors.'];
const DW_COL = [[1, 0.25, 0.22], [0.3, 0.6, 1], [1, 0.82, 0.25]], DW_CN = [['KIRMIZI KABLO', 'RED WIRE'], ['MAVİ KABLO', 'BLUE WIRE'], ['SARI KABLO', 'YELLOW WIRE']];
const DW_SAY = {
  in: ['Kapı arkandan kapandı. Önünde yalnızca merdiven var.', 'The door closed behind you. There is nothing ahead but stairs.'],
  a: ['Duvardaki sayılar küçülüyor, gördün mü? Her basamak bir raunt. Geriye doğru iniyorsun.', 'The numbers on the wall are getting smaller, do you see? Every step is a round. You are walking back in time.'],
  b: ['Yukarıda vurulan herkes buradan geçti. Yürüyerek inen ilk sensin.', 'Everyone who was shot up there passed through here. You are the first to walk down.'],
  c: ['Durunca bir ayak sesi daha duyuyorsan, dönüp bakma.', 'If you hear one more footstep after you stop, do not look back.'],
  d: ['Geldin. Burası KAT SIFIR. Maçların başladığı yer.', 'You are here. This is FLOOR ZERO. The place where matches begin.'],
  depo: ['Kurulan her bomba buraya düşer. Kırk bin tane. Hepsi hâlâ çalışıyor.', 'Every planted bomb falls down here. Forty thousand of them. All still ticking.'],
  ses: ['Şunlar Sessizler: maçı yarıda bırakanlar. Kimse dönüp bakmadı, gözleri kapandı. Ama duyarlar. Yavaş yürü.', 'Those are the Silent Ones: the ones who quit halfway. Nobody looked back at them, so their eyes closed. But they can hear. Walk slowly.'],
  w0: ['Bir kablo. İki tane daha var.', 'One wire. Two more to go.'], w1: ['İkinci kablo. Biri daha kaldı.', 'The second wire. One left.'], w2: ['Üçü de sende. Doğudaki kapı açıldı.', 'You have all three. The east gate is open.'],
  map: ['Tanıdın mı? Oynadığın bütün haritalar. Yukarıdakiler yalnızca kopyaları.', 'Do you recognise them? Every map you have ever played. The ones up there are only copies.'],
  pz: ['Üç maket yanıyor, üzerinde raunt sayıları var. Kabloları küçük sayıdan büyüğe doğru tak.', 'Three models are lit, each with a round number. Plug the wires in from the smallest number to the largest.'],
  no: ['Yanlış sıra! Düdük çaldı, sayılar değişti.', 'Wrong order! The whistle blew and the numbers changed.'], ok: ['Doğru. Son kapı açılıyor.', 'Correct. The last gate is opening.'],
  z1: ['Onlar mı? Maçı yarıda bıraktılar. Arkalarından düdük çaldım ama bir kez bile adlarını seslenmedim.', 'Them? They left in the middle of the match. I blew my whistle after them, but I never once called their names.'],
  z2: ['Al, düdüğü depoya, onların yanına götür. Görmezler ama duyarlar.', 'Take the whistle to the depot, to where they are. They cannot see, but they can hear.'],
  h1: ['DUR! Maç devam ediyor. Kimse sahadan çıkamaz.', 'STOP! The match is still on. Nobody leaves the field.'],
  h2: ['O bomba ilk maçta kuruldu. Hiç patlamadı, hiç sökülmedi. Maç o yüzden hiç bitmedi.', 'That bomb was planted in the very first match. It never exploded and was never defused. That is why the match never ended.'],
  t: ['Bombayı sök! Hakem düdüğünü kaldırınca düdüğe ateş et, yoksa raunt baştan başlar.', 'Defuse the bomb! When the Referee raises his whistle, shoot it, or the round starts over.'],
  c1: ['Üçte biri tamam! Artık buradan geri dönülmez.', 'One third done! You will not lose this part again.'], c2: ['Az kaldı! Sayaç tekliyor!', 'Almost there! The clock is stuttering!'],
  r0: ['Baştan! Raunt baştan!', 'Again! Start the round again!'], r1: ['Bitmeyecek. Bitmesine izin vermem.', 'It will not end. I will not let it end.'], r2: ['Süre doldu. Yeniden. Hep yeniden.', 'Time is up. Again. Always again.'],
  s0: ['Düdüğüm… Düdüğüme dokunma!', 'My whistle… Do not touch my whistle!'], s1: ['Neden bitirmek istiyorsun?!', 'Why do you want it to be over?!'],
  end: [['Durdu… Kırk bin raunttur ilk kez durdu.', 'It stopped… for the first time in forty thousand rounds.', 1], ['İlk maçı ben yönettim. İki arkadaş vardı, bir bomba, bir de ben. Çok güldük.', 'I refereed the first match. There were two friends, one bomb, and me. We laughed so much.', 1],
    ['Sonra maç bitti. Herkes evine gitti. Ben sahada kaldım.', 'Then the match ended. Everyone went home. I stayed on the field.', 1], ['Bir daha başlasın diye düdüğü çaldım. Sonra bir daha. Sonra bir daha.', 'I blew the whistle so it would start again. And again. And again.', 1],
    ['Maç bitince yalnız kalmaktan korktum, {0}. Hepsi bu.', 'I was afraid of being alone when the match was over, {0}. That is all.', 1], ['Al. Son düdüğü sen çal. Korkma… bu kez ben de geliyorum.', 'Here. You blow the last whistle. Do not worry… this time I am coming too.', 1]]
};
const DW_OBJ = [
  [['AŞAĞI İN', 'GO DOWN'], ['Geri dönüş yok. Merdivenin sonuna kadar in.', 'There is no way back. Walk down to the end of the stairs.']],
  [['ÜÇ KABLOYU BUL', 'FIND THE THREE WIRES'], ['Sessizler görmez, duyar: {1} ile yavaş yürü ya da eğil. Kabloyu almak için {0} tuşunu basılı tut.', 'The Silent Ones are blind but they hear: walk with {1} or crouch. Hold {0} to take a wire.']],
  [['KABLOLARI TAK', 'PLUG IN THE WIRES'], ['Yanan üç maketi bul. En küçük raunt sayısından başla, {0} tuşunu basılı tut.', 'Find the three lit models. Start with the smallest round number and hold {0}.']],
  [['İLK BOMBAYI SÖK', 'DEFUSE THE FIRST BOMB'], ['Bombanın yanında {0} tuşunu basılı tut. Hakem düdüğü kaldırınca DÜDÜĞE ATEŞ ET.', 'Hold {0} next to the bomb. When the Referee raises his whistle, SHOOT THE WHISTLE.']],
  [['HAKEM’İ DİNLE', 'LISTEN TO THE REFEREE'], ['Artık kimse koşmuyor.', 'Nobody is running any more.']],
  [['SON DÜDÜĞÜ ÇAL', 'BLOW THE LAST WHISTLE'], ['Düdüğün yanına git, {0} tuşunu basılı tut. Hakem’in de söyleyecekleri var gibi.', 'Go to the whistle and hold {0}. The Referee seems to have something to say, too.']],
  [['DÜDÜĞÜ SESSİZLER’E GÖTÜR', 'TAKE THE WHISTLE TO THE SILENT ONES'], ['Bomba deposuna dön. Onların arasında {0} tuşunu basılı tut.', 'Go back to the bomb depot. Hold {0} in the middle of them.']]
];

/* ---------- yükseklik (yalnızca çizim): merdiven kolu i, sütun 2 + 4i; çift kollar güneye, tekler kuzeye iner ---------- */
function dwH(x, y) {
  const F = DW_FL, X = x / TILE, Y = y / TILE; if (X >= 2 + 4 * F.n) return DW_DEEP; const i = clamp(Math.floor((X - 1.5) / 4), 0, F.n - 1), dn = i % 2 === 0, k = clamp((Y - F.y0) / (F.y1 - F.y0), 0, 1); return -F.dr * (i + (dn ? k : 1 - k));
}
const dwStairs = (x, y) => x < (2 + 4 * DW_FL.n + 0.5) * TILE; // merdiven bölümü
/* bölge: 0 merdiven · 1 tünel + depo · 2 harita odası · 3 sayaç salonu */
function dwZone(x) { const X = x / TILE; return X < 33.5 ? 0 : X < DW_G1[0] + 1.5 ? 1 : X < DW_G2[0] + 1.5 ? 2 : 3; }
const dwCeilH = z => [205, 190, 235, 640][z];

/* ---------- harita ---------- */
function dwLoadMap() {
  dwMini(); // maketler: başka haritaları üretir, o yüzden önce (07y)
  PKMAP = null; PKNAV = null; setMapSize(DW_W, DW_H); DWM = { id: 'kat0' }; SHP = null; SHPMASK = new Uint8Array(MW * MH); grid.fill(T_WALL); const F = DW_FL;
  for (let i = 0; i < F.n; i++) { const x = 2 + 4 * i; carve(x, F.y0, 3, F.y1 - F.y0); if (i % 2 === 0) carve(x, F.y1, i < F.n - 1 ? 7 : 8, 3); else carve(x, 2, 7, 3); } carve(2, 2, 3, 3);
  carve(34, 8, 28, 28); for (const [x, y, w, h] of DW_RACK) carve(x, y, w, h, T_WALL); carve(65, 10, 24, 24); for (const [x, y] of DW_TAB) carve(x, y, 3, 2, T_LOW);
  for (let y = 3; y < 42; y++) for (let x = 91; x < 130; x++) if (Math.hypot(x + 0.5 - 110.5, y + 0.5 - 22.5) < DW_C.r) carve(x, y, 1, 1); carve(91, 21, 3, 3); for (const [x, y] of DW_PIL) carve(x, y, 2, 2, T_WALL);
  computeWallAdj(); THEME = dwTheme(); WALL_H = THEME.wallH; CUR_MAP = 200; const c = [110, 22];
  MAPDATA = { sites: { A: { center: c }, B: { center: c } }, spawns: { atk: [[3, 3]], def: [[120, 22]] }, orbs: [], heal: [], reboot: [], speakers: [], labels: [], midHold: [], defCenter: c, atkCenter: [3, 3] }; DWM.g = [0, 0];
  if (typeof onMapLoaded === 'function') onMapLoaded();
}
let _dwTh = null;
function dwTheme() { return _dwTh || (_dwTh = Object.assign({}, THEMES.merkez, { alwaysNight: true, wallH: 200, trim: null, decor: null, sun: null, stars: false, clouds: 0, fog: [260, 1500], fogCol: '#020307', amb: 0.34, dif: 0.16, lc: [0.78, 0.86, 1], light: [0.3, 0.9, 0.35] })); }
/* kapılar evreye göre açılır (her cihazda) */
function dwGates() {
  const V = S.gv, w = [V.st >= 2 ? 1 : 0, V.st >= 3 ? 1 : 0]; [DW_G1, DW_G2].forEach((g, i) => { if (DWM.g[i] === w[i]) return; DWM.g[i] = w[i]; DWM.gt = DWM.gt || [0, 0]; DWM.gt[i] = performance.now(); carve(g[0], g[1], g[2], g[3], w[i] ? T_FLOOR : T_WALL); computeWallAdj(); MAPDATA._spots = null; if (typeof buildMinimap === 'function') buildMinimap(); if (w[i]) stSnd('grind'); });
}
const dwPt = (x, y) => ({ x: (x + 0.5) * TILE, y: (y + 0.5) * TILE });

/* ---------- başlangıç ---------- */
const DW_EHP = { kolay: 80, normal: 120, zor: 170 };
function dwCreate() {
  const V = S.gv, W = shuffle([[59, 9], [59, 34], [36, 34], [36, 9], [48, 34], [48, 9]]).slice(0, 3); V.P = { w: W.map(q => dwPt(q[0], q[1])), bomb: { x: DW_C.x, y: DW_C.y }, wh: dwPt(114, 22), g1: dwPt(63, 22), g2: dwPt(90, 22), sz: dwPt(48, 22) };
  Object.assign(V, { E: [], df: 0, cp: 0, fg: 0, pz: null, ln: 0, hk: null, n: 0 }); for (const id in V.pn) V.pn[id] = 1; gvHum().forEach((p, i) => { gvPlace(p, (2.6 + (i % 3) * 0.9) * TILE, (2.7 + Math.floor(i / 3) * 0.5) * TILE); gvArm(p); p.ang = Math.PI / 2; p.input.ang = p.ang; if (p.id === G.myId) { LOOK.yaw = p.ang; LOOK.pitch = -0.2; } else gvFx({ f: 'wk', id: p.id, a: 1.57 }); });
  subClear(); gvSay('D.in', { b: 0 }); stSnd('slam');
}
function dwFoe(x, y, w) { const V = S.gv, f = findFree(x, y, 16); V.E.push({ i: ++V.kc, x: f.x, y: f.y, a: rand(-3, 3), st: 'i', t: rand(0, 4), hp: DW_EHP[S.cfg.diff] || 120, cd: 0, w: w ? 1 : 0, pt: 0, path: null }); }

/* ---------- SESSİZLER ---------- */
/* oyuncunun çıkardığı ses (duyulma yarıçapı) */
function dwNoise(p) {
  const sh = S.time - (typeof p.lastShot === 'number' ? p.lastShot : -9) < 0.25, w = WEAPONS[curW(p)]; if (sh) return w.melee ? 260 : w.silenced ? 620 : 1500; if (p.jz > 6) return 480;
  if (p.crouch) return p.spd > 20 ? 75 : 40; if (p.spd > RUN * 0.5 && !(p.input && p.input.walk)) return 640; return p.spd > 20 ? 130 : p.input && p.input.use ? 150 : 45;
}
function dwFoeTick(dt) {
  const V = S.gv, T = S.players.filter(p => p.team === 0 && p.alive), D = S.cfg.diff, q = D === 'kolay' ? 0.82 : D === 'zor' ? 1.14 : 1, dm = D === 'kolay' ? 22 : D === 'zor' ? 42 : 32; if (!V.E.length) return;
  for (const e of V.E) {
    e.cd = Math.max(0, e.cd - dt); if (e.st === 'k') continue; if (e.st === 'd') { if ((e.t -= dt) <= 0) { e.st = 'i'; e.t = 2; e.hp = DW_EHP[D] || 120; emitSnd('rustle', e.x, e.y); } continue; }
    let b = null, bl = 0; for (const p of T) { let r = e.w ? 1e5 : dwNoise(p); const d = dist(e.x, e.y, p.x, p.y); if (!e.w && !losClear(e.x, e.y, p.x, p.y, true)) r *= 0.62; if (d < r && r - d > bl) { bl = r - d; b = p; } }
    if (b) { if (e.st !== 'c') { e.pt = 0; if (S.time > (V.ht || 0)) { V.ht = S.time + 0.7; gvFx({ f: 'he', x: r1(e.x), y: r1(e.y) }); } } e.st = 'c'; e.tx = b.x; e.ty = b.y; e.t = 2.6; }
    const at = e.tx === undefined || dist(e.x, e.y, e.tx, e.ty) < 34; let sp = e.st === 'c' ? RUN * 0.84 * q : e.st === 's' ? RUN * 0.36 : RUN * 0.22;
    if (e.st === 'c' && !b && (at || (e.t -= dt) <= 0)) { e.st = 's'; e.t = 3.4; e.tx = undefined; } else if (e.st !== 'c') { if ((e.t -= dt) <= 0 && e.st === 's') { e.st = 'i'; e.tx = undefined; } if (at) { if ((e.wt = (e.wt || 0) - dt) > 0) sp = 0; else { const a = rand(0, TAU), r = rand(120, e.st === 's' ? 260 : 620), f = findFree(clamp((e.hx || (e.hx = e.x)) + Math.cos(a) * r, 34.5 * TILE, 127 * TILE), clamp((e.hy || (e.hy = e.y)) + Math.sin(a) * r, 4 * TILE, 40 * TILE), 16); if (dwZone(f.x) === dwZone(e.x)) { e.tx = f.x; e.ty = f.y; e.path = null; e.pt = 0; } e.wt = rand(0.6, 2.4); } } }
    if (sp && e.tx !== undefined) {
      if ((e.pt -= dt) <= 0) { e.pt = e.st === 'c' ? 0.45 : 3; e.path = walkLine(e.x, e.y, e.tx, e.ty, 14) ? null : findPath(e.x, e.y, e.tx, e.ty); } let gx = e.tx, gy = e.ty; while (e.path && e.path.length && dist(e.x, e.y, e.path[0].x, e.path[0].y) < 26) e.path.shift(); if (e.path && e.path.length) { gx = e.path[0].x; gy = e.path[0].y; }
      const a = Math.atan2(gy - e.y, gx - e.x); e.a += clamp(angDiff(e.a, a), -7 * dt, 7 * dt); let vx = Math.cos(a) * sp, vy = Math.sin(a) * sp; for (const o of V.E) if (o !== e && o.st !== 'd') { const d = dist(o.x, o.y, e.x, e.y); if (d < 34 && d > 0.1) { vx += (e.x - o.x) / d * 60; vy += (e.y - o.y) / d * 60; } } moveCircle(e, vx * dt, vy * dt, 14);
    }
    if (e.cd <= 0) for (const p of T) if (dist(p.x, p.y, e.x, e.y) < 44 && (p.jz || 0) < 50) { e.cd = 1.15; e.a = Math.atan2(p.y - e.y, p.x - e.x); gvFx({ f: 'at', i: e.i }); damage(p, dm, null, 'sessiz', false, false); impulse(p, Math.cos(e.a) * 260, Math.sin(e.a) * 260, 0.2); emitSnd('swordhit', e.x, e.y); break; }
  }
}
/* mermi / kılıç: bir Sessiz vuruldu → yatar, sonra kalkar */
function dwHurt(e, n, att) {
  const V = S.gv; if (e.st === 'd' || e.st === 'k') return; e.hp -= n; if (att) { att.dmg += Math.round(n); gvFx({ f: 'bh', id: att.id, n: Math.round(n), c: 0, o: 1, x: r1(e.x), y: r1(e.y) }); e.st = 'c'; e.tx = att.x; e.ty = att.y; e.t = 3; }
  if (e.hp <= 0) { e.st = 'd'; e.t = e.w ? 12 : 8; V.k++; emitSnd('clang', e.x, e.y); emitFx({ t: 'spark', x: r1(e.x), y: r1(e.y) }); if (e.w) e.dead = 1; }
}
function dwSword(p, dmg, reach) { const V = S.gv; for (const e of V.E) { const d = dist(p.x, p.y, e.x, e.y); if (e.st !== 'd' && e.st !== 'k' && d < reach + 20 && Math.abs(angDiff(p.ang, Math.atan2(e.y - p.y, e.x - p.x))) < 0.9) { dwHurt(e, dmg * 1.4, p); return; } } }

/* ---------- HAKEM ---------- */
const DW_UP = { kolay: [3.2, 2.9, 2.6], normal: [2.6, 2.35, 2.1], zor: [2.2, 1.95, 1.7] }, DW_WHR = { kolay: 34, normal: 27, zor: 23 };
function dwHakHp() { return Math.round(105 * (1 + 0.5 * (Math.max(1, gvHum().length) - 1))); }
/* düdüğün yeri: sağ elinde, kaldırınca başının yanında */
function dwWhPos(K) { const a = K.a, f = 30, s = 34; return { x: K.x + Math.cos(a) * f - Math.sin(a) * s, y: K.y + Math.sin(a) * f + Math.cos(a) * s, h: K.h + 168 }; }
function dwHakAim(ox, oy, ux, uy, tp, eh) {
  const K = S.gv.hk; if (!K || K.st !== 'up') return null; const w = dwWhPos(K), al = (w.x - ox) * ux + (w.y - oy) * uy, R = DW_WHR[S.cfg.diff] || 27; if (al <= 0) return null; return Math.abs((w.x - ox) * uy - (w.y - oy) * ux) > R || (tp !== null && Math.abs(eh + tp * al - w.h) > R + 4) ? null : al;
}
function dwHakHit(dmg, att) { const K = S.gv.hk; if (K.st !== 'up') return; const w = dwWhPos(K); K.hp -= dmg; gvFx({ f: 'bh', id: att.id, n: Math.round(dmg), c: 1, o: 1, x: r1(w.x), y: r1(w.y) }); if (K.hp <= 0) dwStun(); }
function dwStun() { const V = S.gv, K = V.hk; K.st = 'stun'; K.t = 5; K.n = (K.n | 0) + 1; gvFx({ f: 'sh', v: 8 }); emitSnd('glass', K.x, K.y); emitSnd('clang', K.x, K.y); gvFx({ f: 'ws' }); for (const e of V.E) if (e.st !== 'd') { e.st = 'd'; e.t = 3.2; } if (K.n < 3) gvSay('D.s' + (K.n - 1), { b: 2, c: 1 }); }
/* düdük çaldı: raunt baştan */
function dwRewind(why) {
  const V = S.gv, H = S.players.filter(p => p.team === 0); V.n++; for (const p of gvHum()) V.pn[p.id] = (V.pn[p.id] || 1) + 1; V.df = [0, 34, 67][V.cp]; V.tm = DW_TM; V.E = V.E.filter(e => !e.w); V.wv = 5; Object.assign(V.hk, { st: 'idle', t: rand(8, 10) });
  H.forEach((p, i) => { const q = gvAround(93.6 * TILE, 22.5 * TILE, i); gvPlace(p, q.x, q.y); gvArm(p); p.prot = S.time + 2; if (p.ctrl === 'bot') { p.ai = newAI(p); p.ai.buyDone = true; } gvLook(p, V.P.bomb); }); gvFx({ f: 'rw' }); gvSay(why === 't' ? 'D.r2' : V.n % 2 ? 'D.r0' : 'D.r1', { b: 2, c: 1 });
}
const DW_TM = 100; // sayaç: 1:40, her kontrol noktasında yeniden dolar
function dwFight(dt) {
  const V = S.gv, K = V.hk, H = gvHum(true), B = V.P.bomb, ex = Math.max(0, gvHum().length - 1), D = S.cfg.diff;
  // sökme
  const n = H.filter(p => p.input.use && dist(p.x, p.y, B.x, B.y) < 100).length; V.hd = n; if (n) { V.df = Math.min(100, V.df + dt * (100 / 27) * (1 + 0.45 * (n - 1))); if ((V.sn = (V.sn || 0) - dt) <= 0) { V.sn = 0.5; emitSnd('click2', B.x, B.y); } }
  const c = V.df >= 67 ? 2 : V.df >= 34 ? 1 : 0; if (c > V.cp) { V.cp = c; V.tm = DW_TM; gvSay('D.c' + c, { c: 1 }); emitSnd('orb', B.x, B.y); gvFx({ f: 'sh', v: 5 }); for (const p of H) { p.hp = 100; gvArm(p); } }
  if (V.df >= 100) { dwStage(4); return; } if ((V.tm -= dt) <= 0) { dwRewind('t'); return; }
  for (const p of H) { const a = p.ammo[p.primary]; if (a && a.mag + a.res <= 0 && S.time > (p._rf || 0)) { p._rf = S.time + 10; gvArm(p); gvFx({ f: 'am', id: p.id }); } }
  // Hakem: bombanın çevresinde süzülür, düdüğü kaldırır
  const me = gvNear(K.x, K.y) || B; K.ta = K.ta === undefined ? 0 : K.ta; const gx = B.x + Math.cos(K.ta) * 400, gy = B.y + Math.sin(K.ta) * 400; K.x += clamp((gx - K.x) * 1.1, -190, 190) * dt; K.y += clamp((gy - K.y) * 1.1, -190, 190) * dt; K.h += ((K.st === 'stun' ? 20 : 90 + Math.sin(S.time * 1.3) * 14) - K.h) * Math.min(1, dt * 2.4); K.a += clamp(angDiff(K.a, Math.atan2(me.y - K.y, me.x - K.x)), -3 * dt, 3 * dt); K.t -= dt;
  if (K.st === 'idle') { if (K.t < 1.4 && !K.mv) { K.mv = 1; K.ta = Math.atan2(K.y - B.y, K.x - B.x) + rand(1.2, 4.6); } if (K.t <= 0) { K.st = 'up'; K.mv = 0; K.t = K.t0 = (DW_UP[D] || DW_UP.normal)[V.cp]; K.hp = dwHakHp(); emitSnd('laserwarn', K.x, K.y); gvFx({ f: 'wu' }); } }
  else if (K.st === 'up') { if (K.t <= 0) { dwRewind('w'); return; } }
  else if (K.st === 'stun' && K.t <= 0) { K.st = 'idle'; K.t = rand(8.5, 11.5) - V.cp; }
  // düdüğün çağırdığı Sessizler
  V.E = V.E.filter(e => !(e.dead && e.st === 'd' && e.t < 6)); if ((V.wv -= dt) <= 0) { V.wv = (D === 'zor' ? 6.5 : D === 'kolay' ? 11 : 8.5) - V.cp; if (V.E.filter(e => e.w).length < 2 + V.cp + ex + (D === 'zor' ? 1 : 0)) { const L = [[110, 5], [110, 39], [123, 12], [123, 32], [97, 12], [97, 32]].map(q => dwPt(q[0], q[1])).filter(q => !H.some(p => dist(p.x, p.y, q.x, q.y) < 420)); if (L.length) { const q = pick(L); dwFoe(q.x, q.y, 1); emitFx({ t: 'rebirth', x: r1(q.x), y: r1(q.y), x2: r1(q.x), y2: r1(q.y) }); } } }
}

/* ---------- evreler ---------- */
function dwPuzzle() { const V = S.gv, m = shuffle([...Array(12).keys()]).slice(0, 3), r = shuffle([2, 3, 5, 7, 8, 11, 12, 14, 17, 19, 21, 24]).slice(0, 3); V.pz = { m, r, d: [0, 0, 0] }; V.hs = [0, 0, 0]; }
const dwTabPt = i => ({ x: (DW_TAB[i][0] + 1.5) * TILE, y: (DW_TAB[i][1] + 1) * TILE });
function dwStage(i) {
  const V = S.gv; V.st = i; V.hs = [0, 0, 0]; const ex = Math.max(0, gvHum().length - 1);
  if (i === 1) { gvSay(['D.depo', 'D.ses']); const n = (S.cfg.diff === 'zor' ? 8 : S.cfg.diff === 'kolay' ? 4 : 6) + ex, L = shuffle([[46, 12], [55, 16], [42, 19], [55, 22], [49, 27], [58, 30], [40, 30], [47, 33], [58, 12], [38, 12]]); for (let k = 0; k < n && k < L.length; k++) { const q = dwPt(L[k][0], L[k][1]); dwFoe(q.x, q.y); } }
  else if (i === 2) { dwPuzzle(); emitSnd('collapse', V.P.g1.x, V.P.g1.y); }
  else if (i === 3) { gvSay('D.ok', { c: 1 }); emitSnd('collapse', V.P.g2.x, V.P.g2.y); V.E = []; }
  else if (i === 4) { V.tm = 0; for (const e of V.E) { e.st = 'k'; } Object.assign(V.hk, { st: 'down', t: 0 }); gvFx({ f: 'sh', v: 12 }); gvFx({ f: 'st' }); emitSnd('collapse', V.P.bomb.x, V.P.bomb.y); for (const p of gvHum(true)) p.hp = 100; gvSay('D.end', { b: 2, c: 1 }); }
}
function dwTick(dt) {
  const V = S.gv, H = gvHum(true); for (const p of S.players) if (p.team === 0 && !p.alive && S.time >= p.respawnAt) dwWake(p); dwGates(); if (!H.length) return; const far = Math.max(...H.map(p => p.x)), any = x => H.some(p => p.x > x * TILE);
  if (V.st === 0) { const d = -Math.min(...H.map(p => dwH(p.x, p.y))), L = [[900, 'a'], [2300, 'b'], [3900, 'c'], [5500, 'd']]; if (V.ln < 4 && d > L[V.ln][0]) { gvSay('D.' + L[V.ln][1]); V.ln++; } if (far > 34.6 * TILE) dwStage(1); }
  if (V.st === 1) { const i = gvHoldTick(dt); if (i >= 0) { const n = V.got.reduce((a, b) => a + b, 0); V.got[i] = 1; V.hs[i] = 0; emitSnd('orb', V.P.w[i].x, V.P.w[i].y); gvSay('D.w' + n); if (n >= 2) dwStage(2); } }
  else if (V.st === 2) {
    if (V.ln < 5 && any(65.6)) { V.ln = 5; gvSay(['D.map', 'D.pz'], { c: 1 }); } const i = gvHoldTick(dt), Z = V.pz;
    if (i >= 0) { V.hs[i] = 0; if (Z.r.every((r, k) => Z.d[k] || r >= Z.r[i])) { Z.d[i] = 1; const q = dwTabPt(Z.m[i]); emitSnd('orb', q.x, q.y); if (Z.d.every(Boolean)) dwStage(3); } else { const q = dwTabPt(Z.m[i]); dwPuzzle(); gvSay('D.no', { c: 1 }); gvFx({ f: 'rwl' }); gvFx({ f: 'sh', v: 6 }); for (let k = 0; k < 2; k++) { const p = pick(H), s = [[86, 12], [86, 32], [66, 12], [66, 32]].map(u => dwPt(u[0], u[1])).sort((a, b) => dist(b.x, b.y, p.x, p.y) - dist(a.x, a.y, p.x, p.y))[k]; dwFoe(s.x, s.y); } } }
  } else if (V.st === 3) {
    if (!V.fg) { if (any(92.6)) { V.fg = 1; V.tm = DW_TM; V.wv = 9; V.hk = { x: DW_C.x + 520, y: DW_C.y, h: 330, a: Math.PI, st: 'idle', t: 13, hp: 1, ta: 0, n: 0 }; gvSay(['D.h1', 'D.h2'], { b: 2, c: 1 }); gvSay('D.t'); for (const p of gvHum(true)) if (p.x < 91 * TILE) { const q = gvAround(93.6 * TILE, 22.5 * TILE, 1); gvPlace(p, q.x, q.y); gvArm(p); gvLook(p, V.P.bomb); } } } else dwFight(dt);
  } else if (V.st === 4) { for (const p of H) p.hp = 100; const K = V.hk, f = dwPt(115.4, 22); K.x += (f.x - K.x) * Math.min(1, dt * 1.6); K.y += (f.y - K.y) * Math.min(1, dt * 1.6); K.h += (0 - K.h) * Math.min(1, dt * 1.6); const m = gvNear(K.x, K.y); if (m) K.a += angDiff(K.a, Math.atan2(m.y - K.y, m.x - K.x)) * Math.min(1, dt * 3); K.t += dt; if (K.t > 2 && !SUB.cur && !SUB.q.length) dwStage(5); }
  else if (V.st === 5) { const K = V.hk, f = dwPt(118.4, 22); if (!V.wc) { const k = Math.min(1, dt * 1.2); K.x += (f.x - K.x) * k; K.y += (f.y - K.y) * k; } K.h += (0 - K.h) * Math.min(1, dt * 1.6); const i = gvHoldTick(dt); if (i === 1) dwAsk(); else if (i >= 0) { if (i === 2) for (const e of V.E) { e.st = 'i'; e.t = 9; } gvFx({ f: 'lw' }); gvFinish(i === 2 ? 5 : 2); return; } } // 03s: düdüğü Sessizler'e götürmek
  if (V.st < 4) dwFoeTick(dt);
}
/* ölen oyuncu: kontrol noktası (arkadaşı ayaktaysa yanında) */
function dwWake(p) {
  const V = S.gv; V.n++; V.pn[p.id] = (V.pn[p.id] || 1) + 1; const m = gvHum(true).find(q => q !== p && !(V.st === 1 && V.E.some(e => dist(e.x, e.y, q.x, q.y) < 300))), c = m || (V.st < 1 ? dwPt(3, 3) : V.st === 1 ? dwPt(31, 22) : V.st === 2 ? dwPt(63, 22) : dwPt(93, 22)), q = gvAround(c.x, c.y, m ? 1 : 0); gvPlace(p, q.x, q.y); gvArm(p); p.prot = S.time + 2.4; if (p.ctrl === 'bot') { p.ai = newAI(p); p.ai.buyDone = true; }
  for (const e of V.E) if (dist(e.x, e.y, q.x, q.y) < 420) { e.st = 'd'; e.t = 4; } gvLook(p, gvMark(p) || { x: q.x + 100, y: q.y }); emitFx({ t: 'rebirth', x: r1(q.x), y: r1(q.y), x2: r1(q.x), y2: r1(q.y) });
}
/* işaretler (03p gvMarksI) */
function dwMarksI() {
  const V = S.gv, P = V.P, me = gvMe(); if (V.st === 1) return P.w.map((q, i) => [q, i]).filter(q => !V.got[q[1]]); if (V.st === 2) { if (!V.pz || !me || dwZone(me.x) < 2) return [[P.g1, -1]]; return V.pz.m.map((t, i) => [dwTabPt(t), i, 180]).filter(q => !V.pz.d[q[1]]); }
  if (V.st === 3) return V.fg ? [[P.bomb, -1]] : [[P.g2, -1]]; if (V.st === 4) return V.hk ? [[V.hk, -1]] : []; if (V.st === 5) return dwWhMarks(); return [];
}
function dwHoldT(i) { return S.gv.st === 5 && i === 1 ? 0.7 : [0, 2, 1.2, 0, 0, 2.2][S.gv.st] || 0; }
function dwScene() { const V = S.gv; return V.st === 4 && !V.end; }
/* viewer'ın bulunduğu bölgeye göre ışık */
function dwLight() { const V = S.gv, me = gvMe(), z = me ? dwZone(me.x) : 0; return V.st >= 4 ? 2.5 : [0.5, 1.15, 1.6, 2][z]; }
/* sis: bölgeye göre, yumuşak geçişli */
function dwFog() { const me = gvMe(), z = me ? dwZone(me.x) : 0, f = [[180, 1500], [500, 3000], [900, 3600], [1500, 5600]][z], X = DWM || {}, q = X.fg || (X.fg = f.slice()); q[0] += (f[0] - q[0]) * 0.03; q[1] += (f[1] - q[1]) * 0.03; return [q[0], q[1]]; }

/* ---------- ağ ---------- */
function dwSnap(o) {
  const V = S.gv; Object.assign(o.gv, { df: r1(V.df), cp: V.cp, fg: V.fg, pz: V.pz, ln: V.ln, hd: V.hd | 0, wc: V.wc ? r1(V.wc) : 0 }); o.ge = (V.E || []).map(e => [e.i, Math.round(e.x), Math.round(e.y), r2(e.a), e.st, r1(e.t), e.w, e.dead | 0]);
  const K = V.hk; o.gh = K ? [r1(K.x), r1(K.y), Math.round(K.h), r2(K.a), K.st, r1(K.t), Math.ceil(K.hp), K.t0 || 0, K.n | 0, K.ta || 0] : 0;
}
function dwApply(d) {
  const V = S.gv; if (!V.E) V.E = []; if (d.ge) { const old = {}; for (const e of V.E) old[e.i] = e; V.E = d.ge.map(q => { const e = old[q[0]] || { i: q[0], x: q[1], y: q[2], a: q[3], hp: 100, cd: 0, pt: 0 }; e.nx = q[1]; e.ny = q[2]; e.na = q[3]; e.st = q[4]; e.t = q[5]; e.w = q[6]; e.dead = q[7]; return e; }); }
  if ('gh' in d) { const q = d.gh; if (!q) V.hk = null; else { const K = V.hk || (V.hk = { x: q[0], y: q[1], h: q[2], a: q[3] }); K.nx = q[0]; K.ny = q[1]; K.nh = q[2]; K.na = q[3]; K.st = q[4]; K.t = q[5]; K.hp = q[6]; K.t0 = q[7]; K.n = q[8]; K.ta = q[9]; } }
}
/* her cihazda: kapılar, yumuşatma, arkandan gelen ayak sesi, sayaç tıkırtısı */
function dwLocal(dt) {
  const V = S.gv, cl = G.mode === 'client', k = Math.min(1, dt * 12); if (!V.P || !DWM) return; if (cl) { dwGates(); for (const e of V.E || []) if (e.nx !== undefined) { e.x += (e.nx - e.x) * k; e.y += (e.ny - e.y) * k; e.a += angDiff(e.a, e.na) * k; } const K = V.hk; if (K && K.nx !== undefined) { K.x += (K.nx - K.x) * k; K.y += (K.ny - K.y) * k; K.h += (K.nh - K.h) * k; K.a += angDiff(K.a, K.na) * k; K.t -= dt; } if (V.hd && V.df < 100) V.df = Math.min([34, 67, 100][V.cp] + 1, V.df + dt * 3.5); }
  const me = S.pmap[G.myId], X = DWM; if (!me) return; const z = dwZone(me.x);
  if (z === 0 && me.alive) { if (me.spd > 60) { X.mv = (X.mv || 0) + dt; X.sl = 0; } else if (X.mv > 1.6) { X.sl = (X.sl || 0) + dt; if (X.sl > 0.45 && !X.ec) { X.ec = 2; X.et = 0; } } if (X.ec) { X.et -= dt; if (X.et <= 0) { stSnd('step', 0.16 + 0.1 * X.ec); X.et = 0.5; if (!--X.ec) X.mv = 0; } } }
  if (V.st < 4 && z > 0 && z < 3) { X.tk = (X.tk || 0) - dt; if (X.tk <= 0) { X.tk = 1; X.tn = (X.tn | 0) + 1; X.tb = performance.now(); stSnd(X.tn % 2 ? 'tick' : 'tock', z === 1 ? 0.34 : 0.2); } }
  else if (V.st === 3 && V.fg) { X.tk = (X.tk || 0) - dt; if (X.tk <= 0) { X.tk = V.tm < 15 ? 0.5 : 1; X.tn = (X.tn | 0) + 1; X.tb = performance.now(); stSnd(X.tn % 2 ? 'tick' : 'tock', 0.5); } }
}
/* efektler (her cihazda, 03p gvFxEv) */
function dwFxEv(ev) {
  const V = S.gv, X = DWM || {}; if (ev.f === 'he') { AU.play('moan', ev.x, ev.y, 0.9); }
  else if (ev.f === 'at') { const e = (V.E || []).find(q => q.i === ev.i); if (e) e.hit = performance.now(); }
  else if (ev.f === 'wu') { X.wu = performance.now(); showMsg(L2('HAKEM DÜDÜĞÜ KALDIRDI', 'THE REFEREE RAISES HIS WHISTLE'), L2('DÜDÜĞE ATEŞ ET!', 'SHOOT THE WHISTLE!'), PAL.gold, 1.8); AU.play('lockbeep'); }
  else if (ev.f === 'ws') { X.ws = performance.now(); showMsg(null, L2('DÜDÜK DÜŞTÜ — ŞİMDİ SÖK!', 'WHISTLE DOWN — DEFUSE NOW!'), PAL.teal); }
  else if (ev.f === 'rw' || ev.f === 'rwl') { X.rw = performance.now(); X.rl = ev.f === 'rwl' ? 1 : 0; stSnd('whistle', 0.9); stSnd('rewind', 0.8); if (ev.f === 'rw') showMsg(L2('RAUNT BAŞTAN', 'ROUND RESTART'), null, PAL.red, 1.8); }
  else if (ev.f === 'st') { X.stp = performance.now(); stSnd('off'); } else if (ev.f === 'lw') stSnd('lastwh', 1);
}

/* ---------- GİZLİ KAPI ---------- */
const SD = { map: 'tapinak', x: 1760, y: 6720, nx: 0, nz: -1, w: 82, h: 92, it: null, kt: 0 }; // duvar yüzündeki ortası + normali
function sdHere() { return !PKMAP && !DWM && !!MAPS[CUR_MAP] && MAPS[CUR_MAP].id === SD.map; }
/* bu maçta açılır mı (dereceli, turnuva, eğitim, görev, tekrar: hayır) */
function sdOk() { return !!S && sdHere() && !RP.on && /^(bomb|w2|kb|gg|sn|td|dm|fr)$/.test(modeOf(S.cfg.mode)) && !S.cfg.rk && !S.cfg.rkm && !S.cfg.tn && S.phase !== 'over'; }
function dwFound() { return !!gvRec().dw || profHas('t', 'sondudug'); }
/* etkileşimli eşya olarak kapı: yüksek grafikte gerçek dekor kapısı, düşükte kendi nesnesi */
function sdItem() {
  if (!sdHere()) return null; let it = SD.it; if (!it || (it.syn && IT.D.length) || (!it.syn && !IT.D.includes(it))) { it = IT.D.find(q => q.k === 'door' && Math.abs(q.x - SD.x) < 30 && Math.abs(q.y - SD.y) < 30) || { syn: 1, k: 'door', x: SD.x, y: SD.y + SD.nz * 5, h: 46, nx: SD.nx, nz: SD.nz, st: '', up: false, b: [0, 0, 0, 0, 0, 0] }; it.sd = 1; SD.it = it; }
  it.k = S && S.sd ? 'dark' : 'door'; if (!it.syn && S && S.sd && it.st !== 'open') { itSet(it, 'open'); it.t = 1e15; } return it;
}
function sdFind(me) { if (!sdOk()) return null; const it = sdItem(); if (!it) return null; const dx = it.x - me.x, dy = it.y - me.y, d = Math.hypot(dx, dy); return d < 118 && Math.abs(angDiff(LOOK.yaw, Math.atan2(dy, dx))) < 0.9 ? it : null; }
function sdUse() { const me = S.pmap[G.myId]; if (!me || !sdOk()) return; if (S.sd && NET.mode === 'off') { sdAsk(true); return; } if (G.mode === 'client') netSend(NET.conn, { t: 'act', a: 'sd' }); else hostSd(me); }
function hostSd(p) {
  if (!sdOk() || !p.alive || dist(p.x, p.y, SD.x, SD.y) > 170) return; if (!S.sd) { S.sd = 1; emit({ k: 'sd', id: p.id }); return; } if (S.vote || S.time < (S.sdT || 0)) { if (S.vote) msgTo(p, 'BAŞKA BİR OYLAMA SÜRÜYOR'); return; }
  S.sdT = S.time + 25; voteStart({ k: 'dw', el: S.players.filter(isHuman).map(q => q.id) }, p);
}
/* kapı açıldı (her cihazda) */
function sdEvent(ev) { const p = S.pmap[ev.id]; S.sd = 1; const R = gvRec(); if (!R.dw) { R.dw = 1; gvRecSave(R); stModeOpts(); } const it = sdItem(); if (it) AU.play('slide', it.x, it.y, 1); stSnd('grind', 0.8); SD.ot = performance.now(); showMsg(L2('KARANLIK BİR MERDİVEN', 'A DARK STAIRCASE'), p ? L2('{0} bir kapı açtı. Arkasında duvar yok.', '{0} opened a door. There is no wall behind it.', [p.name]) : null, '#a08cff', 3); }
/* tek oyunculu: inmek istiyor musun */
function sdAsk(on) {
  const e = $('stAsk'); UI.stOpen = on ? 'dw' : ''; e.classList.toggle('hidden', !on); UI.overlay = on || UI.pauseOpen || UI.buyOpen; G.paused = on || UI.pauseOpen; MOUSE.down = false; if (on) { $('stAskT').textContent = L2('MERDİVENDEN İNECEK MİSİN?', 'WILL YOU GO DOWN THE STAIRS?'); $('stAskD').textContent = L2('Aşağısı zifiri karanlık. İnersen bu maç biter.', 'It is pitch dark down there. If you go down, this match ends.'); $('stYes').textContent = L2('AŞAĞI İN', 'GO DOWN'); $('stNo').textContent = L2('KAPIYI KAPAT', 'CLOSE THE DOOR'); unlockPointer(); if (!IS_TOUCH) setTimeout(() => $('stYes').focus({ preventScroll: true }), 30); } else if (G.running && !IS_TOUCH && !padOn()) lockPointer(true); syncCursor();
}
function sdAnswer(yes) { sdAsk(false); if (yes && S && sdOk()) dwGo(); }
/* maç biter, herkes aşağı (host / tek oyunculu) */
function dwGo() {
  const mp = NET.mode === 'host', A = {}; for (const p of S.players) if (!p.isBot) A[p.id] = p.agent; ST.agent = A[G.myId] || ST.agent; if (mp) broadcast({ t: 'dwgo' }); stSnd('warp'); rmLoad(true, L2('KAT SIFIR', 'FLOOR ZERO')); uiEndGame(); if (mp) gvLobbyIdle(); uiShow(null); gvStart(1, A);
}
/* istemci: host aşağı iniyor */
function dwPull() { if (RP.on) rpStop(); stSnd('warp'); if (G.running) uiEndGame(); NET.sel = null; NET.full = {}; NET.npl = {}; uiShow(null); rmLoad(true, L2('KAT SIFIR', 'FLOOR ZERO')); }
