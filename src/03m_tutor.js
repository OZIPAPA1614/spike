/* =====================================================================
   03m · ETKİLEŞİMLİ EĞİTİM (mantık, mode 'tu'; yalnızca tek oyunculu — arayüz 08s)
        MERKEZ haritasında 9 adım: hareket, zıplama, eğilme, nişan-ateş, şarjör, satın alma, yetenek, bomba kurma,
        bomba imha. Her adım: { id, n [tr, en], d() → [tr, en] kısa açıklama (tuş adı o anki girişe göre: klavye / dokunmatik / kol),
        st(me, T) kurulum, ck(me, T, dt) → ilerleme 0..1 (≥ 1: tamam) }. Adımlar botsuz kendi adımında (tuHostTick) çalışır:
        raunt, ekonomi ve maç sonu yok (endRound S.tu varken hiçbir şey yapmaz), bomba patlamaz (sayaç yenilenir).
        Durum `spk_tut`: 'done' bitirdi · 'skip' öneriyi kapattı · yok: ilk kez giren oyuncuya menüde önerilir (tuSuggest).
   ===================================================================== */
const TU_DUMMY = 3;
function tuOn() { return !!(S && S.tu); }
function tuDone() { try { return localStorage.getItem('spk_tut') || ''; } catch (e) { return 'skip'; } }
function tuSave(v) { try { localStorage.setItem('spk_tut', v); } catch (e) { } }
/* ilk kez giren: eğitim bitmemiş / kapatılmamış ve hiç maç oynamamış */
function tuSuggest() { const Q = SHOP.prof || SHOP.load(); return !tuDone() && !(Q.played > 0) && !(Q.pg && Q.pg.x > 0); }
const tuKey = (a, t) => tl(ctlKey(a, t)); // klavyede atanan tuş, dokunmatikte düğme adı, kolda kol tuşu
const tuTch = () => IS_TOUCH && !padOn();
/* yürünebilir açık nokta: p'den [d0, d1] uzaklıkta, görüş hattında, bakış yönüne yakın */
function tuSpot(p, d0, d1) {
  let best = null, bs = 1e9;
  for (const c of mapSpots()) {
    const d = dist(p.x, p.y, c.x, c.y); if (d < d0 || d > d1 || !losClear(p.x, p.y, c.x, c.y)) continue;
    const s = Math.abs(angDiff(p.ang, Math.atan2(c.y - p.y, c.x - p.x))) * 400 + Math.abs(d - (d0 + d1) / 2) + Math.random() * 120; if (s < bs) { bs = s; best = c; }
  }
  return best || { x: p.x, y: p.y };
}
function tuMove(me, x, y, look) {
  const f = findFree(x, y, PR); setPos(me, f.x, f.y); me.vx = me.vy = 0; me.jz = 0; me.jvz = 0;
  if (look) { const a = Math.atan2(look.y - f.y, look.x - f.x); me.ang = a; me.input.ang = a; LOOK.yaw = a; LOOK.pitch = 0; }
}
/* [tr, en, seçili dil] — {0} tuş adı */
const tuT = (a, b, ...k) => { const f = s => s.replace(/\{(\d)\}/g, (m, i) => k[i]); return [f(a), f(b), L2(a, b, k)]; };
const TU_STEPS = [
  { id: 'move', n: ['HAREKET', 'MOVEMENT'],
    d: () => tuTch() ? tuT('Soldaki joystick ile parlayan işarete yürü. Bakmak için ekranın sağ yarısını sürükle.', 'Walk to the glowing marker with the joystick on the left. Drag the right half of the screen to look around.')
      : padOn() ? tuT('SOL ÇUBUK ile parlayan işarete yürü, SAĞ ÇUBUK ile etrafa bak.', 'Walk to the glowing marker with the LEFT STICK, look around with the RIGHT STICK.')
        : tuT('{0} ile parlayan işarete yürü, fare ile etrafa bak.', 'Walk to the glowing marker with {0}, look around with the mouse.', [kbLabel('fwd'), kbLabel('left'), kbLabel('back'), kbLabel('right')].join(' ')),
    st(me, T) { T.mk = tuSpot(me, 420, 800); T.d0 = Math.max(80, dist(me.x, me.y, T.mk.x, T.mk.y)); T.n = 0; },
    ck(me, T) {
      const d = dist(me.x, me.y, T.mk.x, T.mk.y);
      if (d < 55) { if (++T.n >= 2) return 1; T.mk = tuSpot(me, 300, 650); T.d0 = Math.max(80, dist(me.x, me.y, T.mk.x, T.mk.y)); AU.play('click'); return 0.5; }
      return (T.n + clamp(1 - d / T.d0, 0, 0.95)) / 2;
    } },
  { id: 'jump', n: ['ZIPLAMA', 'JUMPING'], d: () => tuT('2 kez zıpla: {0}', 'Jump twice: {0}', tuKey('jump', 'ZIPLA')),
    st(me, T) { T.n = 0; T.air = 0; },
    ck(me, T) { if (me.jz > 8 && !T.air) { T.air = 1; T.n++; } else if (me.jz <= 0.1) T.air = 0; return T.n / 2; } },
  { id: 'crouch', n: ['EĞİLME', 'CROUCHING'], d: () => tuT('Eğil ve kısa süre öyle kal: {0}. Eğilince isabetin artar, küçük hedef olursun.', 'Crouch and stay down for a moment: {0}. Crouching makes you more accurate and a smaller target.', tuKey('crouch', 'EĞİL')),
    st(me, T) { T.c = 0; }, ck(me, T, dt) { if (me.crouch) T.c += dt; return T.c / 1.2; } },
  { id: 'shoot', n: ['NİŞAN VE ATEŞ', 'AIM AND FIRE'],
    d: () => tuTch() ? tuT('Bakışını sürükleyerek nişan al, ATEŞ düğmesine bas. 3 hedefi indir — kafadan vuruş çok daha fazla hasar verir.', 'Drag to aim, press FIRE. Take down 3 targets — headshots deal far more damage.')
      : padOn() ? tuT('SAĞ ÇUBUK ile nişan al, {0} ile ateş et. 3 hedefi indir — kafadan vuruş çok daha fazla hasar verir.', 'Aim with the RIGHT STICK, fire with {0}. Take down 3 targets — headshots deal far more damage.', padGlyph('fire'))
        : tuT('Fare ile nişan al, sol tıkla ateş et. 3 hedefi indir — kafadan vuruş çok daha fazla hasar verir.', 'Aim with the mouse, left click to fire. Take down 3 targets — headshots deal far more damage.'),
    st(me, T) {
      T.n = 0; me.slot = 2; me.ammo.classic = { mag: 12, res: 999 };
      S.players.filter(p => p.tud).forEach((p, i) => { const s = trSpot(me, 220 + i * 60, 620 + i * 60, 0.7, true) || tuSpot(me, 200, 900); p.alive = true; p.hp = 100; p.armor = 0; p.st = {}; setPos(p, s.x, s.y); p.ang = Math.atan2(me.y - s.y, me.x - s.x); p.prot = 0; p.tuT = 0; });
    },
    ck(me, T) {
      const D = S.players.filter(p => p.tud); T.n = D.filter(p => !p.alive).length; me.ammo.classic.res = 999;
      for (const p of D) if (p.alive && !losClear(me.x, me.y, p.x, p.y) && (p.tuT = (p.tuT || 0) + SIM_DT) > 5) { const s = trSpot(me, 220, 700, 1.2, true); if (s) setPos(p, s.x, s.y); p.tuT = 0; } // köşede kalan hedef öne gelir
      return T.n / D.length;
    } },
  { id: 'reload', n: ['ŞARJÖR DEĞİŞTİRME', 'RELOADING'], d: () => tuT('Şarjörün azaldı. Doldur: {0}. Çatışmadan önce şarjörünü hep dolu tut.', 'Your magazine is low. Reload: {0}. Always enter a fight with a full magazine.', tuKey('reload', 'R')),
    st(me) { me.slot = me.primary ? 1 : 2; me.ammo[curW(me)].mag = 2; me.ammo[curW(me)].res = 99; me.reloadT = 0; },
    ck(me) { const w = WEAPONS[curW(me)], a = me.ammo[curW(me)]; return a && a.mag >= w.mag ? 1 : me.reloadT > 0 ? clamp(1 - me.reloadT / w.reload, 0.05, 0.95) : 0; } },
  { id: 'buy', n: ['SATIN ALMA', 'BUYING'], d: () => tuT('Her rauntun başında silah alırsın. Mağazayı aç ({0}) ve bir ana silah al — örneğin Kartal (¤2900). Kalanla zırh alabilirsin.', 'You buy weapons at the start of every round. Open the store ({0}) and buy a primary weapon — for example the Kartal (¤2900). Spend the rest on armor.', tuKey('buy', 'MAĞAZA')),
    st(me) { S.phase = 'buy'; S.phaseT = 60; me.credits = 5000; me.primary = null; me.slot = 2; me.roundBuys = {}; },
    ck(me, T, dt) { S.phaseT = 60; if (!me.primary) return UI.buyOpen ? 0.5 : 0; T.w = (T.w || 0) + dt; return T.w > 0.8 ? 1 : 0.9; },
    en() { if (UI.buyOpen) closeBuy(); S.phase = 'live'; S.phaseT = 1e6; } },
  { id: 'abil', n: ['YETENEK', 'ABILITY'], d: () => tuT('Her ajanın yetenekleri farklı. PUS sis atar: {0} ile baktığın yere duman koy. Duman görüşü keser.', 'Every agent has different abilities. PUS throws smoke: press {0} to place a smoke where you look. Smoke blocks vision.', tuKey('q', 'Q')),
    st(me, T) { const ag = AGENTS[me.agent]; me.ch = { q: ag.q.max, e: ag.e.max }; T.c0 = me.ch.q + me.ch.e; T.w = 0; me.slot = me.primary ? 1 : 2; },
    ck(me, T, dt) { if (me.ch.q + me.ch.e >= T.c0) return 0; T.w += dt; return 0.4 + T.w / 2.5; } },
  { id: 'plant', n: ['BOMBA KURMA', 'PLANTING THE BOMB'], d: () => tuT('Saldıran takım bombayı A ya da B bölgesine kurar. İşarete git ve {0} tuşunu 4 saniye basılı tut.', 'Attackers plant the bomb at site A or B. Go to the marker and hold {0} for 4 seconds.', tuKey('use', 'F')),
    st(me, T) {
      S.swapped = false; const s = MAPDATA.sites.A, c = tc(...(s.plant && s.plant[0] ? s.plant[0] : s.center)); T.mk = { x: c.x, y: c.y };
      let e = null, bd = 1e9; for (const q of mapSpots()) { const d = Math.abs(dist(q.x, q.y, c.x, c.y) - 520); if (d < bd && losClear(q.x, q.y, c.x, c.y)) { bd = d; e = q; } }
      tuMove(me, e ? e.x : c.x - 200, e ? e.y : c.y, c); me.hasBomb = true; me.plantT = 0;
      S.bomb = { state: 'carried', carrier: me.id, x: me.x, y: me.y, t: 0, site: null, defuser: null, prog: 0, half: false }; S.phase = 'live'; S.phaseT = 1e6;
    },
    ck(me, T) { if (S.bomb.state === 'planted') return 1; return me.plantT > 0 ? 0.5 + 0.45 * me.plantT / PLANT_TIME : clamp(0.45 * (1 - dist(me.x, me.y, T.mk.x, T.mk.y) / 520), 0, 0.45); } },
  { id: 'defuse', n: ['BOMBA İMHA', 'DEFUSING THE BOMB'], d: () => tuT('Şimdi savunan sensin. Kurulu bombanın yanına git ve {0} tuşunu 7 saniye basılı tut. İmha kiti bu süreyi 1 saniyeye indirir.', 'Now you are the defender. Go to the planted bomb and hold {0} for 7 seconds. A defuse kit cuts this to 1 second.', tuKey('use', 'F')),
    st(me, T) {
      S.swapped = true; const B = S.bomb; B.state = 'planted'; B.site = B.site || 'A'; B.defuser = null; B.prog = 0; B.half = false; B.t = BOMB_TIME; T.mk = { x: B.x, y: B.y }; S.phase = 'planted'; me.hasBomb = false; me.kit = false;
      let e = null, bd = 1e9; for (const q of mapSpots()) { const d = Math.abs(dist(q.x, q.y, B.x, B.y) - 420); if (d < bd && losClear(q.x, q.y, B.x, B.y)) { bd = d; e = q; } }
      tuMove(me, e ? e.x : B.x + 120, e ? e.y : B.y, B);
    },
    ck(me, T) { const B = S.bomb; if (B.state === 'defused') return 1; if (B.t < 8) B.t = BOMB_TIME; return me.defT > 0 ? 0.3 + 0.65 * me.defT / DEFUSE_TIME : clamp(0.3 * (1 - dist(me.x, me.y, T.mk.x, T.mk.y) / 420), 0, 0.3); } }
];

function tuCreate(roster, cfg) {
  loadMap(cfg.map || 0);
  S = newState(cfg);
  for (const r of roster) { const p = makePlayer(r); S.players.push(p); S.pmap[p.id] = p; }
  for (let i = 0; i < TU_DUMMY; i++) {
    const p = makePlayer({ id: 'tu' + i, name: tl('HEDEF ' + (i + 1)), team: 1, agent: ['volt', 'terra', 'vital'][i], bot: true });
    p.ai = null; p.alive = false; p.hp = 0; p.tud = 1; S.players.push(p); S.pmap[p.id] = p;
  }
  HIST.length = 0;
  S.round = 1; S.phase = 'live'; S.phaseT = 1e6; S.cfg.ff = false; S.cards = null; S.rb = []; S.orbs = []; S.heal = []; S.plan = null;
  const me = S.pmap[G.myId], sp = MAPDATA.spawns.atk[0], c = tc(sp[0], sp[1]);
  me.primary = null; me.secondary = 'classic'; me.slot = 2; me.ch = { q: 0, e: 0 }; me.alive = true; me.hp = 100;
  S.tu = { i: -1, p: 0, ok: 0, T: {}, end: false };
  tuMove(me, c.x, c.y, { x: WW / 2, y: WH / 2 });
  tuGo(0);
}
function tuStep() { return S && S.tu ? TU_STEPS[S.tu.i] : null; }
function tuGo(i) {
  const U = S.tu, me = S.pmap[G.myId], old = TU_STEPS[U.i]; if (old && old.en) old.en(me, U.T);
  if (i >= TU_STEPS.length) { U.i = TU_STEPS.length; U.end = true; tuFinish(); return; }
  if (!me.alive) { me.alive = true; me.hp = 100; me.st = {}; }
  for (const p of S.players) if (p.tud) { p.alive = false; p.hp = 0; } S.corpses = [];
  U.i = i; U.p = 0; U.ok = 0; U.T = {}; TU_STEPS[i].st(me, U.T); AU.play('round');
}
/* duraklatma menüsü: BU ADIMI ATLA */
function tuSkip() { if (!tuOn() || S.tu.end) return; const st = tuStep(); if (st.id === 'plant' && S.bomb.state !== 'planted') { const me = S.pmap[G.myId]; me.hasBomb = false; S.bomb.x = S.tu.T.mk.x; S.bomb.y = S.tu.T.mk.y; S.bomb.site = 'A'; } if (st.id === 'buy') { const me = S.pmap[G.myId]; me.primary = me.primary || 'vandal'; me.ammo.vandal = { mag: 25, res: 99 }; } tuGo(S.tu.i + 1); }
/* ana adım (tek oyunculu) */
function tuHostTick(dt) {
  const U = S.tu, me = S.pmap[G.myId]; S.time += dt;
  updateZones(dt);
  for (const p of S.players) updateStatus(p, dt);
  for (const p of S.players) if (p.alive) movePlayer(p, dt, p.input);
  separatePlayers();
  for (const p of S.players) updateCombat(p, dt);
  updateProjectiles(dt); updateDeps(dt); updateBeams(dt); updateTWalls(dt); updateBomb(dt);
  if (S.bomb.state === 'planted') S.bomb.t -= dt;
  if (me && !me.alive) { me.alive = true; me.hp = 100; me.st = {}; }
  if (me) me.hp = Math.max(me.hp, 40);
  recordHistory();
  if (U.end || !me) return;
  if (U.ok > 0) { U.ok -= dt; if (U.ok <= 0) tuGo(U.i + 1); return; }
  const v = TU_STEPS[U.i].ck(me, U.T, dt); U.p = clamp(v, 0, 1);
  if (v >= 1) { U.ok = 1.1; AU.play('kill'); }
}
