/* =====================================================================
   03g · ATIŞ POLİGONU ('tr', yalnızca tek oyunculu)
        Seçilen normal haritada oyuncunun önünde (görüş hattında) farklı
        uzaklıklarda hedefler belirir: oyuncu modeliyle çizilen, ateş etmeyen
        mankenler (duran / sağa-sola kayan / zıplayan). Kafa isabeti kafa sayılır.
        Bütün silahlar bedava (poligon menüsü: mağaza tuşu / POLİGON düğmesi /
        kolda ←), yedek mermi bitmez, yetenekler kısa sürede yeniden dolar.
        Antrenmanlar: SERBEST ATIŞ (sonsuz) · 30 HEDEF (30 öldürme süresi) ·
        REFLEKS (rastgele yerde, rastgele anda beliren hedef: tepki süresi) ·
        TAKİP (45 sn hızlı hareket eden hedefler). Bitince sonuç paneli; en iyi
        sonuçlar bu cihazda (localStorage 'spk_range'). Gems yok.
        Arayüz (menü, HUD, sonuç): 08k.
   ===================================================================== */
const TR_N = 6, TR_ABIL = 4, TR_ULT = 12, TR_CD = 3, TR_RES = 999;
const TR_RX_N = 15, TR_RX_MIN = 10, TR_RX_LIFE = 2.5, TR_TK_TIME = 45, TR_K30 = 30;
/* act: aynı anda hedef sayısı · mv: hareketli hedef oranı · best: rekor yönü */
const TR_DRILLS = {
  free: { n: 'SERBEST ATIŞ', d: 'Sonsuz hedef · duran ve hareketli · istediğin silahla ısın', act: 5, mv: 0.35 },
  k30: { n: '30 HEDEF', d: '30 hedefi en kısa sürede vur', act: 4, mv: 0.3, best: 'min' },
  rx: { n: 'REFLEKS', d: '15 hedef rastgele yerde, rastgele anda belirir · tek isabet yeter', act: 1, mv: 0, best: 'min' },
  tk: { n: 'TAKİP', d: '45 sn · hızlı hareket eden hedefler · en çok öldürme', act: 3, mv: 1, best: 'max' }
};
const TR_ORDER = ['free', 'k30', 'rx', 'tk'];
function trOn() { return !!(S && S.cfg && S.cfg.mode === 'tr'); }
function trMe() { return S ? S.pmap[G.myId] : null; }

/* haritanın yürünebilir, etrafı açık karo merkezleri (saldıran doğuşundan ulaşılabilen) — poligon hedefleri ve
   deathmatch doğuşları (03h) için; harita başına bir kez */
function mapSpots() {
  if (MAPDATA._spots) return MAPDATA._spots;
  const s0 = MAPDATA.spawns.atk[0], seen = new Uint8Array(MW * MH), q = [], out = [], all = [];
  const st = s0 ? s0[1] * MW + s0[0] : -1;
  if (st >= 0 && !solidT(s0[0], s0[1])) { seen[st] = 1; q.push(st); }
  for (let h = 0; h < q.length; h++) {
    const i = q[h], x = i % MW, y = (i / MW) | 0, c = tc(x, y);
    const flat = !FLR || (!FLR.rmp[i] && !FLR.base[i] && !FLR.port[i]); // iki kat (01f): merdiven / ortak bant değil
    if (!CAMMASK[i] && flat) all.push({ x: c.x, y: c.y }); // kamera odasında doğuş / hedef yok (01e)
    if (!circleHits(c.x, c.y, PR + 30) && !CAMMASK[i] && flat) out.push({ x: c.x, y: c.y }); // 4 komşusu da boş: duvara yapışık değil
    for (const [dx, dy] of DIRS8) {
      if (dx && dy) continue;
      const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= MW || ny >= MH) continue;
      if (solidT(nx, ny)) continue;
      const j = flPortK(ny * MW + nx); if (seen[j]) continue; // merdiven kapısı: öbür kat (01f)
      seen[j] = 1; q.push(j);
    }
  }
  if (out.length < 12) for (let y = 1; y < MH - 1 && out.length < 12; y++) for (let x = 1; x < MW - 1; x++) if (!solidT(x, y)) { const c = tc(x, y); out.push({ x: c.x, y: c.y }); } // yedek
  return (MAPDATA._spots = out.length >= 12 ? out : all.length ? all : out);
}

/* ---------- KURULUM ---------- */
function trCreate(roster, cfg) {
  loadMap(cfg.map || 0);
  S = newState(cfg);
  for (const r of roster) { const p = makePlayer(r); S.players.push(p); S.pmap[p.id] = p; }
  const ags = shuffle(AGENT_IDS.slice());
  for (let i = 0; i < TR_N; i++) { // hedef havuzu: ateş etmeyen mankenler (2. takım)
    const p = makePlayer({ id: 'tg' + i, name: 'HEDEF ' + (i + 1), team: 1, agent: ags[i % ags.length], bot: true });
    p.ai = null; p.alive = false; p.hp = 0; p.tg = { live: false, at: 1e9, dieT: 0 };
    S.players.push(p); S.pmap[p.id] = p;
  }
  HIST.length = 0;
  S.round = 1; S.phase = 'live'; S.phaseT = 1e9; S.cfg.ff = false;
  S.cards = null; S.rb = []; S.orbs = []; S.heal = []; S.plan = null;
  S.trAb = { q: 0, e: 0, x: 0 };
  for (const p of S.players) if (!p.tg) { trPlace(p); p.slot = 1; }
  const me = trMe(); if (me && typeof LOOK !== 'undefined') { LOOK.yaw = me.ang; LOOK.pitch = 0; }
  trStart('free', true);
}
/* oyuncu: saldıran doğuşunda, harita ortasına bakarak; tam can, tüfek + tabanca, yetenekler dolu */
function trPlace(p) {
  const sp = MAPDATA.spawns.atk[0], c = tc(sp[0], sp[1]), f = findFree(c.x, c.y, PR);
  p.alive = true; p.hp = 100; p.armor = 0; p.st = {}; p.imp = null; p.jz = 0; p.jvz = 0; p.crouch = false; p.dotAcc = {}; p.rebirth = null;
  p.fireCD = 0; p.bloom = 0; p.zoneSlow = 1; p.zoneFire = 1; p.reloadT = 0; p.switchT = 0; p.scoped = false; p.hasBomb = false; p.kit = false;
  setPos(p, f.x, f.y);
  p.ang = Math.atan2(WH / 2 - f.y, WW / 2 - f.x); p.pitch = 0;
  p.input = blankInput(); p.input.ang = p.ang; p.input.fp = p.lastFp; p.input.jc = p.lastJc;
  if (!p.primary) p.primary = 'vandal';
  if (!p.secondary) p.secondary = 'classic';
  for (const id of [p.primary, p.secondary]) if (!p.ammo[id]) p.ammo[id] = { mag: WEAPONS[id].mag, res: TR_RES };
  const ag = AGENTS[p.agent]; p.ch = { q: ag.q.max, e: ag.e.max }; p.ult = ag.x.pts;
}
/* poligon menüsünden silah: elde olur, şarjör dolu (kılıç dahil) */
function trEquip(wid) {
  const me = trMe(), w = WEAPONS[wid]; if (!trOn() || !me || !w || w.hidden) return false;
  if (wid === 'sword') me.slot = 3;
  else if (w.slot === 1) { me.primary = wid; me.slot = 1; }
  else { me.secondary = wid; me.slot = 2; }
  if (!w.melee) me.ammo[wid] = { mag: w.mag, res: TR_RES };
  me.reloadT = 0; me.switchT = 0.3; me.scoped = false; me.pend = false;
  emit({ k: 'buy', id: me.id });
  return true;
}

/* ---------- ANTRENMAN ---------- */
function trNew(d) {
  return { d, st: 'cd', cd: TR_CD, t: 0, shots: 0, hitShots: 0, hitShot: -1, hits: 0, hs: 0, kills: 0, rxSum: 0, rxCnt: 0, rxN: 0, rxMiss: 0, res: null, dead: 0 };
}
/* antrenmanı (yeniden) başlat: hedefler temizlenir, istatistikler sıfırlanır, 3 sn geri sayım (now: hemen) */
function trStart(d, now) {
  if (!S) return;
  const R = S.tr = trNew(TR_DRILLS[d] ? d : 'free');
  if (now) { R.st = 'run'; R.cd = 0; }
  for (const p of S.players) if (p.tg) trHide(p, true);
  return R;
}
function trHide(p, corpse) {
  p.alive = false; p.hp = 0; p.st = {}; p.input = blankInput();
  const T = p.tg; T.live = false; T.at = 1e9;
  if (corpse) { T.dieT = 0; S.corpses = S.corpses.filter(c => c.id !== p.id); }
}
/* oyuncunun önünde, [d0, d1] uzaklıkta, bakış yönüne ±cone, görüş hattında boş nokta: bulamazsa uzaklık ve açı
   gevşer; loose ise (oyuncu uzun süre duvara bakıyor) açı koşulu da kalkar */
function trSpot(me, d0, d1, cone, loose) {
  const L = mapSpots(), yaw = me.ang, eh = eyeOf(me), n = loose ? 220 : 160;
  for (let k = 0; k < n; k++) {
    const rl = k < 80 ? 0 : k < 160 ? 1 : 2;
    const c = L[(Math.random() * L.length) | 0], dx = c.x - me.x, dy = c.y - me.y, d = Math.hypot(dx, dy);
    if (d < d0 * (rl ? 0.6 : 1) || d > d1 * (1 + rl * 0.6)) continue;
    if (rl < 2 && Math.abs(angDiff(yaw, Math.atan2(dy, dx))) > cone * (1 + rl * 0.6)) continue;
    let near = false; for (const o of S.players) if (o !== me && o.alive && dist2(o.x, o.y, c.x, c.y) < 110 * 110) { near = true; break; }
    if (near) continue;
    if (!losClear(me.x, me.y, c.x, c.y, true, eh, 46)) continue;
    const f = findFree(c.x + rand(-16, 16), c.y + rand(-16, 16), PR);
    return f;
  }
  return null;
}
function trSpawn(p, R) {
  const me = trMe(); if (!me || !me.alive) return false;
  const rx = R.d === 'rx', tk = R.d === 'tk', D = TR_DRILLS[R.d];
  const f = trSpot(me, rx ? 320 : 300, rx ? 1300 : tk ? 1150 : 1900, rx ? 0.5 : tk ? 0.85 : 1.0, (p.tg.fails | 0) > (rx ? 8 : 3));
  if (!f) { p.tg.fails = (p.tg.fails | 0) + 1; return false; }
  p.alive = true; p.hp = rx ? 1 : 100; p.armor = 0; p.st = {}; p.dotAcc = {}; p.imp = null; p.jz = 0; p.jvz = 0; p.crouch = false;
  p.prot = 0; p.respawnAt = 0; p.rebirth = null; p.slot = 2; p.scoped = false;
  setPos(p, f.x, f.y);
  const a = Math.atan2(me.y - f.y, me.x - f.x);
  p.ang = a; p.pitch = 0; p.input = blankInput(); p.input.ang = a; p.input.jc = p.lastJc;
  const mv = !rx && (tk || Math.random() < D.mv);
  p.tg = { live: true, at: 1e9, dieT: 0, t0: S.time, hitT: undefined, mv, ux: -Math.sin(a), uy: Math.cos(a), dir: Math.random() < 0.5 ? -1 : 1,
    ax: f.x, ay: f.y, amp: tk ? rand(120, 260) : rand(80, 200), sw: S.time + rand(0.5, 1.4), rev: S.time, sp: tk ? 1 : rand(0.5, 0.85), jT: S.time + rand(1.2, 3) };
  S.corpses = S.corpses.filter(c => c.id !== p.id);
  if (!rx) emitFx({ t: 'rebirth', x: r1(f.x), y: r1(f.y), x2: r1(f.x), y2: r1(f.y) });
  return true;
}
/* hedef hareketi: hep oyuncuya bakar; hareketliler eksen üzerinde sağa-sola kayar (TAKİP'te zıplar da) */
function trMove(p, R) {
  const T = p.tg, inp = p.input, me = trMe();
  inp.mvx = 0; inp.mvy = 0; inp.fire = false; inp.walk = false;
  if (me) { const a = Math.atan2(me.y - p.y, me.x - p.x); p.ang = a; inp.ang = a; }
  if (!T.mv) return;
  const off = (p.x - T.ax) * T.ux + (p.y - T.ay) * T.uy, now = S.time;
  let flip = (off > T.amp && T.dir > 0) || (off < -T.amp && T.dir < 0) || now > T.sw;
  if (!flip && now - T.rev > 0.3 && p.spd < 20) flip = true; // duvara / başka hedefe takıldı
  if (flip) { T.dir = off > T.amp ? -1 : off < -T.amp ? 1 : -T.dir; T.sw = now + rand(0.35, R.d === 'tk' ? 1.1 : 1.7); T.rev = now; }
  inp.mvx = T.ux * T.dir * T.sp; inp.mvy = T.uy * T.dir * T.sp;
  if (R.d === 'tk' && now > T.jT) { inp.jc = (p.lastJc + 1) | 0; T.jT = now + rand(1.4, 3.4); }
}

/* ---------- ANA ADIM (tek oyunculu) ---------- */
function trHostTick(dt) {
  const R = S.tr, me = trMe();
  S.time += dt;
  if (R.st === 'cd') { R.cd -= dt; if (R.cd <= 0) { R.st = 'run'; R.cd = 0; AU.play('lockbeep'); } }
  else if (R.st === 'run') R.t += dt;
  for (const p of S.players) if (p.tg && p.tg.live && p.alive) trMove(p, R);
  updateZones(dt);
  for (const p of S.players) updateStatus(p, dt);
  for (const p of S.players) if (p.alive) movePlayer(p, dt, p.input);
  separatePlayers();
  for (const p of S.players) updateCombat(p, dt);
  updateProjectiles(dt); updateDeps(dt); updateBeams(dt); updateTWalls(dt);
  updateOrbs(); updateHeal(dt);
  if (me) trSelf(me, dt);
  trTargets(R);
  recordHistory();
}
/* oyuncu: yedek mermi bitmez, yetenekler kısa sürede dolar; bir şey öldürürse hemen geri gelir */
function trSelf(me, dt) {
  const R = S.tr, A = S.trAb;
  if (!me.alive) { if (!R.dead) R.dead = S.time + 1.5; else if (S.time >= R.dead) { R.dead = 0; trPlace(me); } return; }
  for (const k in me.ammo) me.ammo[k].res = TR_RES;
  const ag = AGENTS[me.agent];
  for (const k of ['q', 'e']) {
    if (me.ch[k] >= ag[k].max) { A[k] = 0; continue; }
    A[k] += dt; if (A[k] >= TR_ABIL) { A[k] = 0; me.ch[k] = ag[k].max; }
  }
  if (me.ult >= ag.x.pts) A.x = 0;
  else { A.x += dt; if (A.x >= TR_ULT) { A.x = 0; me.ult = ag.x.pts; } }
}
function trTargets(R) {
  let n = 0;
  for (const p of S.players) {
    const T = p.tg; if (!T) continue;
    if (T.live && !p.alive) { // vuruldu (killPlayer: ceset + öldürme akışı + öldürme efekti)
      T.live = false; T.at = 1e9; T.dieT = S.time;
      if (R.st === 'run' && !(R.d === 'k30' && R.kills >= TR_K30)) R.kills++; // aynı anda birkaç hedef düşse de 30 / 30
    }
    if (T.dieT && S.time - T.dieT > 1.1) { T.dieT = 0; S.corpses = S.corpses.filter(c => c.id !== p.id); }
    if (T.live && R.d === 'rx' && S.time - T.t0 > TR_RX_LIFE) { trHide(p, true); R.rxMiss++; showMsg(null, 'KAÇIRDIN', PAL.red); }
    if (T.live || T.at < 1e9) n++;
  }
  if (R.st !== 'run') return;
  if ((R.d === 'k30' && R.kills >= TR_K30) || (R.d === 'tk' && R.t >= TR_TK_TIME) || (R.d === 'rx' && R.rxN >= TR_RX_N && !n)) { trFinish(R); return; }
  const want = R.d === 'rx' ? (R.rxN < TR_RX_N ? 1 : 0) : TR_DRILLS[R.d].act;
  for (const p of S.players) {
    if (n >= want) break;
    const T = p.tg; if (!T || T.live || T.at < 1e9) continue;
    T.at = S.time + (R.d === 'rx' ? rand(0.7, 2.1) : R.t < 0.2 ? n * 0.15 : rand(0.3, 0.8)); n++;
    if (R.d === 'rx') R.rxN++;
  }
  for (const p of S.players) { const T = p.tg; if (T && !T.live && T.at <= S.time && !trSpawn(p, R)) T.at = S.time + 0.25; }
}
/* ateş / kılıç savuruşu (03 fireWeapon / swingSword) */
function trShot(p) { const R = S.tr; if (R && R.st === 'run' && p.id === G.myId) R.shots++; }
/* hasar (03 damage): yalnızca oyuncunun silah / kılıç isabetleri sayılır; ilk isabet = tepki süresi */
function trOnDamage(t, att, hs, src) {
  const R = S.tr, T = t.tg; if (!R || !T || !T.live || R.st !== 'run' || !att || att.id !== G.myId || !WEAPONS[src]) return;
  R.hits++; if (hs && src !== 'sword') R.hs++;
  if (R.hitShot !== R.shots) { R.hitShot = R.shots; R.hitShots++; }
  if (T.hitT === undefined) { T.hitT = S.time; R.rxSum += (S.time - T.t0) * 1000; R.rxCnt++; }
}
function trStats(R) {
  return { acc: R.shots ? Math.min(1, R.hitShots / R.shots) : 0, hsP: R.hits ? R.hs / R.hits : 0, rx: R.rxCnt ? Math.round(R.rxSum / R.rxCnt) : 0 };
}
/* en iyi sonuçlar (bu cihaz): k30 sn (az), rx ms (az), tk öldürme (çok) */
function trBest() { try { const o = JSON.parse(localStorage.getItem('spk_range') || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
function trBestSave(o) { try { localStorage.setItem('spk_range', JSON.stringify(o)); } catch (e) { } }
function trFinish(R) {
  R.st = 'done';
  for (const p of S.players) if (p.tg) trHide(p, true);
  const st = trStats(R), D = TR_DRILLS[R.d];
  const val = R.d === 'k30' ? Math.round(R.t * 10) / 10 : R.d === 'rx' ? st.rx : R.kills;
  const ok = R.d !== 'rx' || R.rxCnt >= TR_RX_MIN;
  const B = trBest(), old = typeof B[R.d] === 'number' ? B[R.d] : null;
  const rec = !!D.best && ok && (old === null || (D.best === 'min' ? val < old : val > old));
  if (rec) { B[R.d] = val; trBestSave(B); }
  R.res = { d: R.d, val, old, best: rec ? val : old, rec, ok, acc: st.acc, hsP: st.hsP, rx: st.rx, kills: R.kills, hits: R.hits, shots: R.shots, t: R.t, miss: R.rxMiss, n: R.rxCnt };
  AU.play(rec ? 'win' : 'round');
  if (typeof progRange === 'function') progRange(R.res); // 30 HEDEF görevi + başarım (02m), XP yok
  if (typeof trShowResult === 'function') trShowResult(R.res); // sonuç paneli (08k)
}
