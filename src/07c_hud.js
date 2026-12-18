/* =====================================================================
   07c · HUD (2D katman, WebGL'in üstünde) ve OLAYLAR
        skor/süre, ajan ikonları, minimap, öldürme akışı, can/zırh/kredi/
        mermi, Q-E-X, nişangah, dürbün, dünya işaretleri, ekran efektleri
   ===================================================================== */
let cv = null, ctx = null, glcv = null, W = 1280, H = 720;
let miniCv = null;
const UIS = { chat: [], healFlash: 0, ff: null, feed: [], msgs: [], banner: null, hit: 0, hitHs: false, hitKill: 0, dmgFlash: 0, dmgDirs: [], pings: [], shake: 0, ultFeed: [], shroudFlash: 0, nukeFlash: 0, beepT: 0, deathBy: undefined, teamSeen: new Set(), menuT: 0, dmgNums: [], killRep: null, deathRep: null };
const UI = { overlay: false, buyOpen: false, pauseOpen: false, board: false, screen: 'menu' };
const KEYS = {}, MOUSE = { x: 640, y: 360, down: false, right: false, fp: 0 };
const LOOK = { yaw: 0, pitch: 0 };
const FONT = '"Bahnschrift","DIN Alternate","Arial Narrow","Roboto Condensed","Segoe UI",Arial,sans-serif';
const SRC_NAMES = { hekim: 'Cerrah', sessiz: 'Sessiz', npc: 'NPC', pill: 'Pill', mod: 'Mod', sword: 'Kılıç', blade: 'Karanlık Kesik', fire: 'Ateş Duvarı', poison: 'Zehir Sisi', mine: 'Tuzak Mayını', turret: 'Mini Taret', shock: 'Şok Oku', orbital: 'Yörünge Lazeri', quake: 'Sarsıntı Dalgası', rift: 'Tektonik Yarık', chain: 'Zincir Yük', overload: 'Aşırı Yük', wolf: 'Gölge Kurdu', bomb: 'BOMBA', nightmare: 'Kabus Alanı', tcollapse: 'Zaman Çöküşü', railgun: 'Railgun', he: 'El Bombası', molo: 'Molotof' };
const REASONS = { elim: 'Rakip takım elendi', time: 'Süre doldu', bomb: 'Bomba patladı', defuse: 'Bomba imha edildi', arena: '' };

function initRender() {
  glcv = document.getElementById('gl'); cv = document.getElementById('hud'); ctx = cv.getContext('2d');
  let ok = false;
  try { ok = glInit(glcv); } catch (e) { console.error(e); ok = false; }
  loadMap(0);
  resize(); window.addEventListener('resize', resize);
  return ok;
}
let HUD_DPR = 1, HUD_K = 1; // HUD_K: çizim sırasında uygulanan HUD ölçeği
/* dokunmatikte üstteki / alttaki düğmelere göre boşluk: düğmeler HUD ile ölçeklenmez, boşluk gerçek pikselde sabit kalır */
function tT(v) { return v / HUD_K; }
function resize() {
  W = window.innerWidth; H = window.innerHeight;
  // arayüz katmanı ekranın piksel yoğunluğunda (yazılar ve simgeler telefonda bulanık/pikselli olmasın)
  HUD_DPR = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.round(W * HUD_DPR); cv.height = Math.round(H * HUD_DPR);
  cv.style.width = W + 'px'; cv.style.height = H + 'px';
  glResize(W, H);
}
function buildMinimap() {
  miniCv = document.createElement('canvas'); miniCv.width = MW * 4; miniCv.height = MH * 4;
  const m = miniCv.getContext('2d');
  m.fillStyle = '#081018'; m.fillRect(0, 0, miniCv.width, miniCv.height);
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const t = grid[y * MW + x];
    if (t === T_WALL || t === T_HID) continue;
    m.fillStyle = t === T_BOX ? '#3a3326' : t === T_LOW ? '#46503a' : t === T_WATER ? '#1d4f6e' : t === T_GLASS ? '#4f9fb8' : (t === T_A || t === T_B) ? '#4a4537' : t === T_ATK ? '#3b2630' : t === T_DEF ? '#1f3b3d' : '#2a3a48';
    m.fillRect(x * 4, y * 4, 4, 4);
  }
  if (stOn()) stMini(m); // saha çizgileri (07zs)
  m.font = 'bold 20px ' + FONT; m.textAlign = 'center'; m.textBaseline = 'middle'; m.fillStyle = 'rgba(245,196,81,0.75)';
  if (MAPDATA && MAPDATA.sites) for (const sn of ['A', 'B']) { const c = MAPDATA.sites[sn].center; m.fillText(sn, (c[0] + 0.5) * 4, (c[1] + 0.5) * 4); }
}
function viewer() {
  const me = S.pmap[G.myId];
  if (!me) return specOn() ? specViewer() : S.players[0]; // izleyici: takip edilen oyuncu ya da serbest kamera (08j)
  if (me.alive) return me;
  const pool = specPool(me);
  let sp = G.spec ? S.pmap[G.spec] : null;
  if (!sp || !pool.includes(sp)) { sp = pool[0] || null; G.spec = sp ? sp.id : null; }
  return sp || me;
}
/* ölüyken izlenebilecekler: önce hayattaki takım arkadaşları; takımda kimse kalmadıysa hayattaki rakipler */
function specPool(me) {
  const mates = S.players.filter(p => p.alive && p.team === me.team);
  return mates.length ? mates : S.players.filter(p => p.alive && p.team !== me.team);
}
function audioListener() {
  if (!S) return { x: 0, y: 0, ang: 0, deaf: false };
  const me = S.pmap[G.myId], v = viewer();
  const ang = (v === me && me && me.alive) ? LOOK.yaw : (v ? v.ang : 0);
  return { x: v ? v.x : 0, y: v ? v.y : 0, ang, deaf: !!(me && me.alive && me.st.deaf > 0) };
}
function showMsg(big, small, col, dur) {
  if (big) UIS.banner = { big, small: small || '', col: col || PAL.white, t: dur || 2.6, dur: dur || 2.6 };
  else if (small) { UIS.msgs.push({ text: small, col: col || PAL.white, t: 2.6 }); if (UIS.msgs.length > 4) UIS.msgs.shift(); }
}
function myTeam() { const me = S && S.pmap[G.myId]; return me ? me.team : specOn() ? perspTeam(null, viewer()) : 0; } // izleyici: takip edilenin takımı
function traceCol(w) { return w && w.trace && w.trace[0] === '#' ? hexRGB(w.trace) : [0.8, 0.9, 1, 1]; }

/* ---------------- OLAYLAR (host anında, istemci snapshot ile) ---------------- */
function handleEvent(ev) {
  if (!S) return;
  if (!RP.on) rrEvent(ev); // maç tekrarı kaydı (07r)
  if (stOn()) CROWD.event(ev); // STADYUM: tribünler tepki verir (02x)
  const me = S.pmap[G.myId];
  if (PKMAP && pkOn() && pkEvent(ev, me)) return; // parkur olayları (07e)
  switch (ev.k) {
    case 'sh': {
      if (FLR && flU(ev.x) !== flU(ev.x2)) ev = Object.assign({}, ev, { x: flVX(ev.x), z: flVZ(ev.x, ev.z || 52), x2: flVX(ev.x2), z2: flVZ(ev.x2, ev.z2 === undefined ? 40 : ev.z2) }); // iki kat: merdivenden öbür kata giden atış görünür konumla çizilir (01f)
      const w = WEAPONS[ev.w], own = ev.id === G.myId && ev.w !== 'turret';
      const vw = viewer(), fromViewer = vw && ev.id === vw.id && ev.w !== 'turret';
      // SİLAH SKİNİ: mermi rengi + arkasında bıraktığı renkli iz
      const shp = S.pmap[ev.id], sk = shp && shp.wsk && WSK[shp.wsk] && ev.w !== 'turret' ? WSK[shp.wsk] : null;
      const skc = sk ? (sk.rb ? rbCol(S.time * 3 + (ev.x + ev.y) * 0.001) : hexRGB(sk.c[2])) : null;
      const h1 = ev.z || 52, h2 = ev.z2 === undefined ? 40 : ev.z2, rail = ev.w === 'railgun';
      kcShot(ev); // killcam tamponu (07k)
      addFx({ type: 'tracer', x: ev.x, y: ev.y, h: h1, x2: ev.x2, y2: ev.y2, h2, c: skc || traceCol(w), w: (rail ? 4.2 : ev.w === 'operator' ? 2.4 : 1.1) * (sk ? 1.35 : 1), t: rail ? 0.5 : sk ? 0.14 : 0.09, dur: rail ? 0.5 : sk ? 0.14 : 0.09 });
      if (ev.pl) for (let i = 0; i + 2 < ev.pl.length; i += 3) { // pompalı: öbür saçmalar
        addFx({ type: 'tracer', x: ev.x, y: ev.y, h: h1, x2: ev.pl[i], y2: ev.pl[i + 1], h2: ev.pl[i + 2], c: skc || traceCol(w), w: 0.8, t: 0.07, dur: 0.07 });
        if (i % 6 === 0) addFx({ type: 'impact', x: ev.pl[i], y: ev.pl[i + 1], h: ev.pl[i + 2], t: 0.18, dur: 0.18, c: skc });
      }
      if (sk) { // kendi atışında iz, kameranın dibinden değil biraz ileriden başlar (ekranı kaplamasın)
        const L = dist(ev.x, ev.y, ev.x2, ev.y2), off = fromViewer && !CAM.on ? Math.min(90, L * 0.4) : 0, f0 = L > 1 ? off / L : 0;
        addFx({ type: 'trail', x: lerp(ev.x, ev.x2, f0), y: lerp(ev.y, ev.y2, f0), h: lerp(h1, h2, f0), x2: ev.x2, y2: ev.y2, h2, c: skc, w: rail ? 2.2 : 0.55, t: rail ? 1.4 : 0.85, dur: rail ? 1.4 : 0.85, glow: !!sk.glow });
      }
      addFx({ type: 'impact', x: ev.x2, y: ev.y2, h: h2, t: 0.2, dur: 0.2, c: skc });
      itShot(ev.x, ev.y, ev.x2, ev.y2, h1, h2); if (ev.pl) for (let i = 0; i + 2 < ev.pl.length; i += 6) itShot(ev.x, ev.y, ev.pl[i], ev.pl[i + 1], h1, ev.pl[i + 2]); // etkileşimli dekor (07v)
      if (ev.pn) commPenFx(ev.pn, skc); // duvardan vuruş: iki yüzde delik (07j)
      if (!(own && G.mode === 'client')) {
        AU.play(w ? w.snd : 'turret', ev.x, ev.y, 1, own);
        if (fromViewer) { VM.kick = Math.min(1, VM.kick + (gunHeavy(w) ? 1 : 0.45)); VM.flash = 0.05; if (own) UIS.shake = Math.max(UIS.shake, gunHeavy(w) ? 4 : 1); }
        else addFx({ type: 'muzzle', x: ev.x, y: ev.y, h: ev.z || 52, t: 0.06, dur: 0.06 });
      }
      const sh = S.pmap[ev.id];
      if (sh && me && sh.team !== me.team && !(w && w.silenced) && !(me.st.deaf > 0) && dist(ev.x, ev.y, me.x, me.y) < 1500) UIS.pings.push({ x: ev.x, y: ev.y, t: 1.3 });
      break;
    }
    case 'hit': {
      cmbHit(ev);
      const ta = S.pmap[ev.t], aa = S.pmap[ev.a];
      if (ta && aa && ta !== aa && ta.team === aa.team && ev.d > 0) {
        if (ev.a === G.myId) UIS.ff = { text: 'TAKIM ARKADAŞININ CANINI ALDIN!  −' + ev.d + ' · ' + ta.name, t: 2.6, col: PAL.red };
        else if (ev.t === G.myId) UIS.ff = { text: aa.name + ' SENİ VURDU — TAKIM ATEŞİ  −' + ev.d, t: 2.6, col: PAL.gold };
      }
      if (ev.a === G.myId && ev.t !== G.myId) {
        UIS.hit = 0.22; UIS.hitHs = !!ev.hs;
        if (!ev.q) AU.play(ev.hs ? 'hs' : 'hit');
        UIS.dmgNums.push({ x: ev.x, y: ev.y, txt: String(ev.d), c: ev.hs ? '#ffd166' : '#ffffff', t: 0.8, ox: rand(-14, 14) });
      }
      if (ev.t === G.myId) {
        UIS.dmgFlash = Math.min(0.6, UIS.dmgFlash + 0.3);
        if (ev.ax !== null && ev.ax !== undefined) UIS.dmgDirs.push({ x: ev.ax, y: ev.ay, t: 1.2 });
        if (!ev.q) AU.play('hurt');
      } else addFx({ type: 'blood', x: ev.x, y: ev.y, h: ev.hs ? 64 : 42, t: 0.3, dur: 0.3 });
      break;
    }
    case 'npch': // NPC'ye isabet (serbest mod)
      if (ev.a === G.myId) { UIS.hit = 0.22; UIS.hitHs = false; AU.play('hit'); UIS.dmgNums.push({ x: ev.x, y: ev.y, txt: String(ev.d), c: '#d7b3ff', t: 0.8, ox: rand(-14, 14) }); }
      addFx({ type: 'impact', x: ev.x, y: ev.y, h: 60, t: 0.2, dur: 0.2 });
      break;
    case 'nt': { const vw = viewer(); if (vw && ev.id === vw.id) VM.nthrow = 1; break; } // bomba fırlatma (07p)
    case 'sw': {
      const sp = S.pmap[ev.id];
      if (sp) sp._sw = 0.32;
      kcShot(ev, true);
      const vw = viewer();
      if (vw && vw.id === ev.id && !(ev.id === G.myId && G.mode === 'client')) { VM.swing = 1; VM.swingHeavy = !!ev.h; }
      if (!(ev.id === G.myId && G.mode === 'client')) AU.play('sword', ev.x, ev.y, 1, ev.id === G.myId);
      if (ev.hit) AU.play('swordhit', ev.x, ev.y, 1, ev.id === G.myId);
      break;
    }
    case 'card': {
      const c = S.pmap[ev.id], o = S.pmap[ev.o];
      if (c && o && me && c.team === me.team) {
        showMsg(null, (ev.id === G.myId ? 'SEN' : c.name) + ' · ' + o.name + ' OYUNCUSUNUN KARTINI ALDI' + (ev.id === G.myId ? ' — REBOOT İSTASYONUNA GÖTÜR' : ''), PAL.teal);
        AU.play('card', ev.x, ev.y, 1, ev.id === G.myId);
      }
      break;
    }
    case 'reboot': {
      const o = S.pmap[ev.id], b = S.pmap[ev.by];
      if (o && me && o.team === me.team) showMsg(null, o.name + ' YENİDEN DOĞDU (REBOOT · ' + (b ? b.name : '') + ')', TC.a);
      else if (o) showMsg(null, 'RAKİP ' + o.name + ' REBOOT İLE DÖNDÜ', TC.e);
      if (ev.id === G.myId) { G.spec = null; UIS.deathBy = undefined; UIS.deathRep = null; showMsg('YENİDEN DOĞDUN', 'Takım arkadaşın seni reboot etti — sadece tabanca ve kılıcın var', PAL.teal, 2.5); }
      addFx({ type: 'ring', x: ev.x, y: ev.y, r0: 10, r1: 120, c: [0.3, 0.75, 1], t: 0.9, dur: 0.9 });
      addFx({ type: 'glow', x: ev.x, y: 50, z: ev.y, r: 160, c: [0.35, 0.8, 1], t: 0.9, dur: 0.9 });
      break;
    }
    case 'req': {
      const r = S.pmap[ev.id];
      if (r && me && r.team === me.team) AU.play('request');
      break;
    }
    case 'kill': {
      UIS.feed.unshift({ a: ev.a, v: ev.v, w: ev.w, hs: ev.hs, wb: ev.wb ? 1 : 0, t: 6 });
      if (UIS.feed.length > 6) UIS.feed.pop();
      if (ev.a === G.myId && ev.v !== G.myId) { AU.play('kill'); UIS.hitKill = 0.4; }
      if (ev.tk) {
        const tv = S.pmap[ev.v], ta = S.pmap[ev.a];
        if (ev.a === G.myId) UIS.ff = { text: 'TAKIM ARKADAŞININ CANINI ALDIN!  ·  ' + (tv ? tv.name : '') + ' öldü', t: 3.2, col: PAL.red };
        else if (ev.v === G.myId) UIS.ff = { text: (ta ? ta.name : '') + ' SENİ ÖLDÜRDÜ — TAKIM ATEŞİ', t: 3.2, col: PAL.gold };
      }
      if (ev.v === G.myId) { UIS.deathBy = ev.a; G.spec = null; }
      cmbOnKill(ev);
      progLiveKill(ev); // maç içi başarımlar (02m)
      kcOnKill(ev); // KILLCAM: ölen bensem birazdan öldürenin gözünden tekrar (07k)
      kfxOnKill(ev); // öldürme efekti (07i)
      const v = S.pmap[ev.v];
      if (v) addFx({ type: 'ring', x: v.x, y: v.y, r0: 10, r1: 50, c: v.team === myTeam() ? COL.ally : COL.enemy, t: 0.5, dur: 0.5 });
      break;
    }
    case 'snd': AU.play(ev.s, ev.x, ev.y, undefined, ev.id === G.myId); break; // kendi sesin (şarjör) kol hoparlörüne gidebilir
    case 'fx': fxFromEvent(ev, me); break;
    case 'imp': if (G.mode === 'client' && ev.id === G.myId && me) me.imp = { vx: ev.vx, vy: ev.vy, t: ev.d }; break;
    case 'emo': {
      const p = S.pmap[ev.id]; if (!p) break;
      p._emo = { e: ev.e | 0, t: EMOTE_TIME };
      AU.play('emote', ev.x, ev.y, 0.9, ev.id === G.myId);
      break;
    }
    case 'chat':
      if (ev.tmo !== undefined && me && me.team !== ev.tmo) break; // telsiz: yalnızca takım (03f)
      if (!ev.r) sfLog(ev.id, ev.m); // şikayete eklenecek son satırlar (02q)
      if (sfChatOff(ev.id, !!ev.r)) break; // yazıları gizlenen / engellenen oyuncu
      UIS.chat.push({ id: ev.id, n: ev.n, tm: ev.tm, m: ev.m, r: ev.r | 0, sp: ev.sp ? 1 : 0, t: 10 }); if (UIS.chat.length > 40) UIS.chat.shift();
      AU.play(ev.r ? 'radio' : 'click');
      break;
    case 'ping': case 'spr': commEvent(ev, me); break; // ping / sprey (07j)
    case 'dec': itEvent(ev); break; // dekorla etkileşim (07v)
    case 'sd': sdEvent(ev); break; // gizli kapı (03r)
    case 'gs': gvSayEv(ev); break; // görev: telsiz / alt yazı, efekt (03p)
    case 'gf': gvFxEv(ev); break;
    case 'gls': glassFx(ev); break; // vitrin camı kırıldı (07u)
    case 'camx': camBreakFx(ev); break; // güvenlik kamerası vuruldu (07m)
    case 'heal':
      if (ev.id === G.myId) { UIS.healFlash = 0.55; showMsg(null, '+' + ev.a + ' CAN', PAL.green); }
      break;
    case 'msg':
      if (ev.to && ev.to !== G.myId) break;
      if (ev.team !== undefined && me && ev.team !== me.team) break;
      if (ev.side && me && sideOf(me.team) !== ev.side) break;
      showMsg(ev.big, ev.small, ev.big ? PAL.gold : PAL.white);
      break;
    case 'round': {
      itReset(); kfxClear(); commRound(); kcRound(); // dekor eski hâline döner (07v), pingler, delikler, (istemci) spreyler, killcam
      const side = me ? sideOf(me.team) : 'atk';
      if (arOn()) { // arena modları: tek uzun raunt
        const m = arMode();
        showMsg(AR_NAMES[m], m === 'dm' ? 'Herkes herkese karşı · ilk ' + ((S.arena && S.arena.kl) || DM_KILLS) + ' öldürme kazanır' : m === 'td' ? 'Takımca ilk ' + ((S.arena && S.arena.kl) || 60) + ' öldürmeye ulaşan kazanır' : m === 'gg' ? 'Her öldürmede sıradaki silah · kılıçla öldüren kazanır' : m === 'fr' ? 'Görev yok · dolaş · ' + (IS_TOUCH && !padOn() ? '[SPAWN]' : '[Q]') + ' spawn menüsü: silah, NPC, pill' : 'Parlayan bölgeyi tut · 100 puana ilk ulaşan kazanır', PAL.gold, 3.5);
        AU.play('round'); G.spec = null; UIS.deathBy = undefined; UIS.pings.length = 0; cmbReset();
        LOOK.yaw = m === 'dm' && me ? Math.atan2(WH / 2 - me.y, WW / 2 - me.x) : side === 'atk' ? -Math.PI / 2 : Math.PI / 2; LOOK.pitch = 0; // deathmatch: harita ortasına bak (03h)
        if (ev.n === 1 && G.running) cineStart('match');
        break;
      }
      if (ev.n === MATCH_ROUNDS) setTimeout(() => showMsg(null, S && Math.abs(S.score[0] - S.score[1]) === 1 ? 'SON RAUNT! · ' + HALF_ROUNDS + '–' + HALF_ROUNDS + ' OLURSA UZATMA' : 'SON RAUNT!', PAL.gold), 900);
      const sideTxt = (ev.kw && WEAPONS[ev.kw] ? 'BU RAUNT: ' + WEAPONS[ev.kw].name.toLocaleUpperCase('tr-TR') + ' · ' : '') + (ev.kw ? (side === 'atk' ? 'SALDIRI' : 'SAVUNMA') : roundSideTxt(side)); // kısa bomba: rauntun silahı (03l)
      if (ev.ot) showMsg(ev.gd ? 'ALTIN RAUNT' : 'UZATMA ' + ev.ot + ' / ' + OT_GOLD, (ev.gd ? 'BU RAUNDU KAZANAN MAÇI ALIR' : 'TARAFLAR DEĞİŞTİ · HERKESE ¤' + OT_CREDITS + ' · İKİ FARK ATAN KAZANIR') + ' · ' + (side === 'atk' ? 'SALDIRI' : 'SAVUNMA'), PAL.gold, 3.5); // uzatma (03e)
      else if (!me && specOn()) showMsg('RAUNT ' + ev.n + ' / ' + MATCH_ROUNDS, 'İZLEYİCİ MODU · iki takımı da izliyorsun', PAL.gold, 3); // izleyici (08j)
      else showMsg('RAUNT ' + ev.n + ' / ' + MATCH_ROUNDS, sideTxt, side === 'atk' ? PAL.red : PAL.teal, 3);
      AU.play('round'); G.spec = null; UIS.deathBy = undefined; UIS.pings.length = 0; cmbReset();
      LOOK.yaw = side === 'atk' ? -Math.PI / 2 : Math.PI / 2; LOOK.pitch = 0;
      if (ev.n === 1 && G.running) cineStart('match'); // maç başı sinematik giriş
      break;
    }
    case 'go': showMsg(null, dmOn() ? 'BAŞLADI — HERKES RAKİP' : arOn() ? 'BAŞLADI — BARİYERLER KALKTI' : 'RAUNT BAŞLADI — BARİYERLER KALKTI', PAL.gold); AU.play('lockbeep'); break;
    case 'gg': {
      const p = S.pmap[ev.p];
      if (ev.p === G.myId) { showMsg(null, 'SİLAH ' + (ev.l + 1) + '/' + GG_ORDER.length + ' · ' + WEAPONS[GG_ORDER[ev.l]].name, PAL.gold); AU.play('buy'); }
      else if (p && ev.l === GG_ORDER.length - 1) showMsg(null, p.name + ' SON SİLAHTA: KILIÇ!', p.team === myTeam() ? TC.a : TC.e);
      break;
    }
    case 'rend': {
      if (!me && specOn()) { specRoundEnd(ev); break; } // izleyici: hangi takım kazandı (08j)
      const win = ev.w === myTeam();
      if (ev.r === 'arena' && dmOn()) { dmRendMsg(ev, me); break; } // deathmatch: kazananın adı (08l)
      if (ev.r === 'arena') { const dr = ev.w === -1; showMsg(dr ? 'BERABERE' : win ? 'MAÇI KAZANDINIZ' : 'MAÇI KAYBETTİNİZ', ev.why || '', dr ? PAL.gold : win ? PAL.teal : PAL.red, 4); AU.play(win || dr ? 'win' : 'lose'); break; }
      showMsg(win ? 'RAUNDU KAZANDINIZ' : 'RAUNDU KAYBETTİNİZ', REASONS[ev.r] || '', win ? PAL.teal : PAL.red, 4);
      AU.play(win ? 'win' : 'lose');
      break;
    }
    case 'plant':
      showMsg('BOMBA KURULDU', (ev.site || '') + ' BÖLGESİ — ' + BOMB_TIME + ' SANİYE', PAL.red, 3);
      AU.play('plant', ev.x, ev.y); UIS.beepT = 0;
      break;
    case 'ult': {
      const p = S.pmap[ev.id];
      if (p) UIS.ultFeed.push({ text: p.name + ' · ' + AGENTS[p.agent].x.name.toLocaleUpperCase('tr-TR'), ally: p.team === myTeam(), t: 3.5 });
      break;
    }
    case 'buy': if (ev.id === G.myId) { AU.play('buy'); if (UI.buyOpen) uiRenderBuy(); } break;
    case 'vote': case 'tmo': rulesEvent(ev, me); break; // oylama / taktik mola (08h)
    case 'mst': progEvent(ev); break; // maç sonu istatistikleri (03i → 08m)
    case 'rkr': rkEvent(ev); break; // dereceli puan değişimi (06e → 02n)
  }
}
function computeTeamSeen(me) {
  UIS.teamSeen.clear();
  if (!me) return;
  for (const e of S.players) {
    if (!e.alive || e.team === me.team) continue;
    if (e.st.reveal > 0) { UIS.teamSeen.add(e.id); continue; }
    for (const a of S.players) if (a.alive && a.team === me.team && canSee(a, e)) { UIS.teamSeen.add(e.id); break; }
  }
}

/* ---------------- ANA ÇİZİM ---------------- */
function render(dt) {
  if (!S) return;
  const me = S.pmap[G.myId];
  if (!me && specOn()) specTick(dt); // izleyici: serbest kamera hareketi (08j)
  camvTick(dt, me); // kamera odası: çıkış koşulları (07m)
  const v = CAMV.on ? camvViewer(me) : viewer();
  UIS.shake = Math.max(0, UIS.shake - dt * 25);
  kcTick(dt, me); // killcam: bekleme / ilerleme (07k)
  computeTeamSeen(me);
  // host: sabit 60 Hz simülasyon adımları arasında mermileri ileri taşıyarak çiz (yüksek Hz ekranlarda akıcı)
  const ex = G.mode !== 'client' && typeof simAcc === 'number' ? Math.min(simAcc, SIM_DT) : 0;
  if (ex > 0) for (const pr of S.proj) { pr._ox = pr.x; pr._oy = pr.y; pr.x += pr.vx * ex; pr.y += pr.vy * ex; }
  try { if (GLX.ok && !(KC.on && kcRender3D(dt, me))) render3D(dt, me, v); } // killcam: öldürenin gözünden tekrar
  finally { if (ex > 0) for (const pr of S.proj) { pr.x = pr._ox; pr.y = pr._oy; } }
  if (ctx.reset) ctx.reset(); // sızan save/clip durumları birikmesin (nişangâh kaybolma hatası)
  ctx.setTransform(HUD_DPR, 0, 0, HUD_DPR, 0, 0); ctx.clearRect(0, 0, W, H); ctx.globalAlpha = 1;
  if (CINE.on) { drawCine(dt, me); drawChat(dt, me); }
  else { // HUD BOYUTU (08g): tuval ölçeklenir, yerleşim W/H ölçeğe bölünerek yapılır (oranlar ve ekran konumları aynı kalır)
    const k = hudScale(), W0 = W, H0 = H;
    if (k !== 1) { HUD_K = k; W = W0 / k; H = H0 / k; ctx.setTransform(HUD_DPR * k, 0, 0, HUD_DPR * k, 0, 0); }
    try { if (KC.on) drawKillcamHUD(dt, me); else if (CAMV.on) drawCamHUD(dt, me); else drawHUD(dt, me, v); } finally { W = W0; H = H0; HUD_K = 1; }
  }
  bombBeeps(dt); footstepSounds(dt, v);
}
function renderMenuBg(dt) {
  UIS.menuT += dt;
  if (GLX.ok) render3D(dt, null, null);
  ctx.setTransform(HUD_DPR, 0, 0, HUD_DPR, 0, 0); ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(8,13,20,0.55)'; ctx.fillRect(0, 0, W, H);
  vignette('5,8,12', 0.85, 0.2);
}

/* ---------------- HUD ---------------- */
function circle(x, y, r, fill, stroke, lw) {
  ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2; ctx.stroke(); }
}
function drawBombIcon(x, y, s, blink) {
  ctx.save(); ctx.translate(x, y);
  // C4: üç kalıp, bant ve yanıp sönen LED
  const w = s * 2, h = s * 1.3;
  ctx.fillStyle = '#a89a6a'; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-w / 2, -h / 6 - 0.5, w, 1); ctx.fillRect(-w / 2, h / 6 - 0.5, w, 1);
  ctx.fillStyle = '#26282b'; ctx.fillRect(-w * 0.32, -h / 2, w * 0.14, h); ctx.fillRect(w * 0.18, -h / 2, w * 0.14, h);
  ctx.strokeStyle = '#ff4655'; ctx.lineWidth = 1.5; ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = blink ? '#ff4655' : '#5a1820'; ctx.beginPath(); ctx.arc(w * 0.02, 0, s * 0.28, 0, TAU); ctx.fill();
  ctx.restore();
}
function hpBar(x, y, w, f, col) {
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x - w / 2 - 1, y - 1, w + 2, 6);
  ctx.fillStyle = col; ctx.fillRect(x - w / 2, y, w * clamp(f, 0, 1), 4);
}
function vignette(col, a, inner) {
  const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * (inner || 0.3), W / 2, H / 2, Math.max(W, H) * 0.7);
  g.addColorStop(0, 'rgba(' + col + ',0)'); g.addColorStop(1, 'rgba(' + col + ',' + a + ')');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function fmtTime(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
function panel(x, y, w, h, a) { ctx.fillStyle = 'rgba(15,25,35,' + (a || 0.82) + ')'; ctx.fillRect(x, y, w, h); }
function txt(s, x, y, size, col, align, weight) {
  ctx.font = (weight || 'bold') + ' ' + size + 'px ' + FONT; ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = col; ctx.fillText(kbHintFix(tl(s)), x, y); // ipuçlarında atanan tuşlar (08e)
}
function drawTopBar(me) {
  if (arOn() && S.arena) { arTopBar(me); return; }
  if (S.tu) { tuTopBar(me); return; } // eğitim adımı (08s)
  if (S.gv) { gvTopBar(me); return; } // görev (08za)
  if (S.tr) { trTopBar(me); return; } // atış poligonu: antrenman, süre, isabet istatistikleri (08k)
  const mt = me ? me.team : 0, et = 1 - mt, cx = W / 2, y = IS_TOUCH ? tT(46) : 10; // dokunmatikte üstteki düğme sırasının altında
  const myScore = S.score[mt], enScore = S.score[et];
  panel(cx - 60, y, 120, 48, 0.9);
  let timeTxt = fmtTime(S.phaseT), timeCol = PAL.white;
  if (S.phase === 'planted') { timeCol = PAL.red; timeTxt = ''; }
  if (S.phase === 'end' || S.phase === 'over') timeTxt = '—';
  txt(timeTxt, cx, y + 21, 26, timeCol, 'center');
  if (S.phase === 'planted') {
    const sp = S.bomb, blink = (S.time * (sp.t < 10 ? 4 : 2)) % 1 < 0.5;
    drawBombIcon(cx, y + 20, 13, blink);
    txt(Math.ceil(sp.t) + 's', cx + 34, y + 21, 14, PAL.red, 'center');
  }
  const phaseName = S.phase === 'buy' ? (S.tmoOn ? 'TAKTİK MOLA' : kbOn() ? 'HAZIRLAN' : 'SATIN ALMA') : S.phase === 'planted' ? 'BOMBA KURULU' : S.phase === 'end' ? 'RAUNT SONU' : S.phase === 'over' ? 'MAÇ BİTTİ' : 'RAUNT ' + S.round + (S.ot ? '' : '/' + MATCH_ROUNDS);
  txt(phaseName, cx, y + 40, 11, S.phase === 'buy' ? PAL.gold : PAL.dim, 'center');
  if (S.ot) { // UZATMA: orta panelin altında (03e)
    const ot = S.gold ? '★ ALTIN RAUNT' : 'UZATMA ' + S.ot + '/' + OT_GOLD;
    panel(cx - 52, y + 50, 104, 17, 0.9); ctx.fillStyle = PAL.gold; ctx.fillRect(cx - 52, y + 66, 104, 1);
    txt(ot, cx, y + 59, 10, PAL.gold, 'center');
  }
  if (rkOn()) rkTopTag(cx, y + (S.ot ? 69 : 50)); // DERECELİ etiketi (08n)
  if (S.cfg.tn) tnTopTag(cx, y + 67); // TURNUVA: tur + eşleşme (08u)
  ctx.fillStyle = TC.aF; ctx.fillRect(cx - 124, y, 60, 48);
  txt(String(myScore), cx - 94, y + 25, 30, TC.aD, 'center');
  ctx.fillStyle = TC.eF; ctx.fillRect(cx + 64, y, 60, 48);
  txt(String(enScore), cx + 94, y + 25, 30, TC.eD, 'center');
  txt(sideOf(mt) === 'atk' ? 'SALDIRAN' : 'SAVUNAN', cx - 94, y + 58, 10, TC.a, 'center');
  txt(sideOf(et) === 'atk' ? 'SALDIRAN' : 'SAVUNAN', cx + 94, y + 58, 10, TC.e, 'center');
  const drawIcons = (team, dir) => {
    const ps = S.players.filter(p => p.team === team);
    ps.forEach((p, i) => {
      const x = dir < 0 ? cx - 148 - i * 36 : cx + 148 + i * 36, yy = y + 24;
      const ag = AGENTS[p.agent];
      ctx.save(); ctx.globalAlpha = p.alive ? 1 : 0.35;
      circle(x, yy, 15, p.alive ? ag.color : '#3a4450', team === mt ? TC.a : TC.e, 2);
      txt(ag.icon, x, yy + 1, 13, '#0b1016', 'center');
      ctx.restore();
      if (!p.alive) { ctx.strokeStyle = PAL.red; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 9, yy - 9); ctx.lineTo(x + 9, yy + 9); ctx.stroke(); }
      if (team === mt && p.alive) { ctx.fillStyle = TC.a; ctx.fillRect(x - 13, yy + 19, 26 * Math.min(1, p.hp / 100), 3); }
      if (p.ult >= AGENTS[p.agent].x.pts && (team === mt)) circle(x + 11, yy - 11, 4, PAL.gold);
    });
  };
  const cmp = IS_TOUCH && W < 1150;
  let ne = 0; for (const p of S.players) if (p.team === et) ne++;
  UIS.topR = cx + (cmp ? 185 : 165 + Math.max(0, ne - 1) * 36); UIS.topB = y + 66; // öldürme akışı bunun altına iner
  if (!cmp) { drawIcons(mt, -1); drawIcons(et, 1); }
  else { const al = (tm) => S.players.filter(p => p.team === tm && p.alive).length; txt(al(mt) + ' CANLI', cx - 150, y + 24, 12, TC.a, 'center'); txt(al(et) + ' CANLI', cx + 150, y + 24, 12, TC.e, 'center'); }
  // ulti duyuruları
  let uy = y + 78;
  for (let i = UIS.ultFeed.length - 1; i >= 0; i--) {
    const u = UIS.ultFeed[i]; u.t -= 1 / 60;
    if (u.t <= 0) { UIS.ultFeed.splice(i, 1); continue; }
    ctx.save(); ctx.globalAlpha = Math.min(1, u.t);
    txt('⚡ ' + u.text, cx, uy, 13, u.ally ? TC.a : TC.e, 'center'); ctx.restore(); uy += 18;
  }
}
/* Büyük haritalarda mini harita oyuncuyu merkeze alan yakın bir görünüm gösterir (TAB: tüm harita) */
function miniDims() { const mw = IS_TOUCH ? Math.min(170, W * 0.2) : Math.min(250, W * 0.2); return { mw, mh: Math.round(mw * 0.78) }; }
function drawMinimap(me, v) {
  if (DWM) return; // KAT SIFIR'ın planı yok (03r)
  const { mw, mh } = miniDims(), x0 = 14, y0 = IS_TOUCH ? tT(48) : 14;
  const full = !!UI.board; // TAB basılıyken tüm harita
  const fc = (v && v.alive) ? v : me;
  const [bx0, bx1] = FLR && !full ? flMiniBounds(fc ? fc.x : WW) : [0, WW]; // iki kat (01f): yalnızca bulunulan kat
  const vw = full ? WW : Math.min(bx1 - bx0, 10000), vh = full ? WH : vw * mh / mw;
  const s = full ? Math.min(mw / WW, mh / WH) : mw / vw;
  let ox = full ? 0 : clamp((fc ? fc.x : WW / 2) - vw / 2, bx0, Math.max(bx0, bx1 - vw)), oy = full ? 0 : clamp((fc ? fc.y : WH / 2) - vh / 2, 0, Math.max(0, WH - vh));
  const ex = full ? (mw - WW * s) / 2 : 0, ey = full ? (mh - WH * s) / 2 : 0;
  panel(x0 - 4, y0 - 4, mw + 8, mh + 8, 0.85);
  ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, mw, mh); ctx.clip();
  if (me && me.st.shroud > 0) {
    for (let i = 0; i < 60; i++) { ctx.fillStyle = 'rgba(80,90,110,' + Math.random() * 0.4 + ')'; ctx.fillRect(x0 + Math.random() * mw, y0 + Math.random() * mh, 6, 2); }
    txt('KARANLIK ÖRTÜ', x0 + mw / 2, y0 + mh / 2, 13, PAL.dim, 'center'); ctx.restore(); return;
  }
  const k = miniCv.width / WW;
  ctx.imageSmoothingEnabled = false;
  if (full) ctx.drawImage(miniCv, x0 + ex, y0 + ey, WW * s, WH * s);
  else ctx.drawImage(miniCv, ox * k, oy * k, vw * k, vh * k, x0, y0, mw, mh);
  ctx.imageSmoothingEnabled = true;
  const P = (x, y) => [x0 + ex + (x - ox) * s, y0 + ey + (y - oy) * s];
  if (FLR) { // kat adı (TAB: iki kat yan yana)
    if (full) { txt('ÜST KAT', P(FLR.wv * TILE / 2, 0)[0], y0 + 12, 12, PAL.gold, 'center'); txt('ALT KAT', P(FLR.off + FLR.wv * TILE / 2, 0)[0], y0 + 12, 12, PAL.gold, 'center'); }
    else if (fc) txt(flFloorName(fc.x), x0 + mw / 2, y0 + mh - 10, 11, PAL.gold, 'center');
  }
  ctx.fillStyle = '#6e5b41';
  for (const w of S.twalls) for (const i of w.tiles) { const [px, py] = P((i % MW) * TILE, ((i / MW) | 0) * TILE); ctx.fillRect(px, py, TILE * s, TILE * s); }
  for (const a of S.areas) {
    if (a.type === 'smoke') { const [px, py] = P(a.x, a.y); circle(px, py, a.r * s, 'rgba(110,116,170,0.85)'); }
    else if (a.type === 'nightmare' || a.type === 'tcollapse') { const [px, py] = P(a.x, a.y); circle(px, py, a.r * s, null, a.type === 'nightmare' ? 'rgba(180,108,255,0.7)' : 'rgba(62,193,255,0.7)', 1.5); }
  }
  if (me && v && v.alive) {
    const vp = visionOf(v), [px, py] = P(v.x, v.y), a0 = (v === me ? LOOK.yaw : v.ang);
    ctx.fillStyle = 'rgba(236,232,225,0.1)'; ctx.beginPath(); ctx.moveTo(px, py); ctx.arc(px, py, Math.min(vp.far, 650) * s, a0 - vp.fov / 2, a0 + vp.fov / 2); ctx.closePath(); ctx.fill();
  }
  for (let i = UIS.pings.length - 1; i >= 0; i--) {
    const pg = UIS.pings[i]; pg.t -= 1 / 60;
    if (pg.t <= 0) { UIS.pings.splice(i, 1); continue; }
    const [px, py] = P(pg.x, pg.y); circle(px, py, 3 + (1.3 - pg.t) * 6, null, 'rgba(' + TC.eC + ',' + pg.t / 1.3 + ')', 1.5);
  }
  if (arOn()) arDrawMinimap(P, s, me);
  if (S.tu) tuDrawMinimap(P);
  if (S.gv) gvDrawMinimap(P);
  if (frOn()) frDrawMinimap(P);
  const spc = !me && specOn(), mt = spc ? perspTeam(null, v) : me ? me.team : 0; // izleyici: iki takım da, takip edilen beyaz
  for (const p of S.players) {
    if (!p.alive) continue;
    const [px, py] = P(p.x, p.y), self = spc ? p === v : p.id === G.myId;
    if (p.team === mt || spc) {
      const col = self ? '#fff' : p.team === mt ? TC.a : TC.e;
      circle(px, py, self ? 4.5 : 3.5, col);
      ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.beginPath(); const pa = p.id === G.myId && p.alive ? LOOK.yaw : p.ang; ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(pa) * 8, py + Math.sin(pa) * 8); ctx.stroke();
    } else if (UIS.teamSeen.has(p.id)) circle(px, py, 3.5, TC.e);
  }
  if (spc && v && v.fc) { const [px, py] = P(v.x, v.y); ctx.strokeStyle = PAL.gold; ctx.lineWidth = 1.5; ctx.strokeRect(px - 4, py - 4, 8, 8); } // serbest kamera
  const sp = S.bomb;
  if (sp.state === 'planted' || (sp.state === 'dropped' && ((me && sideOf(me.team) === 'atk') || spc))) { const [px, py] = P(sp.x, sp.y); drawBombIcon(px, py, 5, S.time * 3 % 1 < 0.5); }
  // reboot istasyonları ve takım kartları
  (MAPDATA.reboot || []).forEach((r, i) => {
    const [px, py] = P(r.x, r.y), cd = S.rb[i] && S.rb[i].cd > 0;
    ctx.fillStyle = cd ? 'rgba(255,70,85,0.9)' : 'rgba(80,190,255,0.95)'; ctx.fillRect(px - 4, py - 4, 8, 8);
    ctx.fillStyle = '#0b121a'; ctx.fillRect(px - 2, py - 2, 4, 4);
  });
  for (const c of S.cards || []) if (c.team === mt && !c.carrier) { const [px, py] = P(c.x, c.y); ctx.fillStyle = TC.a; ctx.fillRect(px - 2.5, py - 3.5, 5, 7); }
  for (const h of S.heal || []) { const [px, py] = P(h.x, h.y), on = !(h.cd > 0); ctx.fillStyle = on ? PAL.green : 'rgba(60,240,122,0.3)'; ctx.fillRect(px - 4, py - 1.5, 8, 3); ctx.fillRect(px - 1.5, py - 4, 3, 8); }
  // bölge yönleri (görünüm dışındaysa kenarda ok)
  if (S.cfg && S.cfg.os) { const c = tc(...MAPDATA.sites[S.cfg.os === 'A' ? 'B' : 'A'].center), [px, py] = P(c.x, c.y); if (px > x0 && px < x0 + mw && py > y0 && py < y0 + mh) { circle(px, py, 8, 'rgba(15,20,26,0.92)', 'rgba(255,70,85,0.9)', 1.5); txt('✕', px, py + 1, 10, PAL.red, 'center'); } } // 2'ye 2: kapalı bölge
  if (!full) for (const sn of S.cfg && S.cfg.os ? [S.cfg.os] : ['A', 'B']) {
    const c = tc(...MAPDATA.sites[sn].center); let [px, py] = P(c.x, c.y);
    if (px < x0 || px > x0 + mw || py < y0 || py > y0 + mh) {
      px = clamp(px, x0 + 9, x0 + mw - 9); py = clamp(py, y0 + 9, y0 + mh - 9);
      circle(px, py, 8, 'rgba(15,25,35,0.9)', 'rgba(245,196,81,0.9)', 1.5); txt(sn, px, py + 4, 11, PAL.gold, 'center');
    }
  }
  commMinimap(P, x0, y0, mw, mh); // takımın pingleri (07j)
  ctx.restore();
}
/* telefonda öldürme akışı, öldürme ve ölüm bilgisi küçük ve tek satır: ekranın ortası açık kalır */
const cutName = s => (s = String(s || '?')).length > 13 ? s.slice(0, 12) + '…' : s;
function drawFeed(dt) {
  if (!IS_TOUCH) { feedDraw(dt, 1, 0); return; } const k = 0.78, y0 = tT(50); ctx.save(); ctx.translate(W * (1 - k), y0 * (1 - k)); ctx.scale(k, k); feedDraw(dt, k, y0); ctx.restore(); UIS.feedB = y0 + (UIS.feedB - y0) * k; // sağ üst köşeye göre küçültülür
}
function feedDraw(dt, k, y0) {
  let y = IS_TOUCH ? tT(50) : 16; const n = IS_TOUCH ? 3 : 6; let i0 = 0;
  for (let i = UIS.feed.length - 1; i >= 0; i--) { UIS.feed[i].t -= dt; if (UIS.feed[i].t <= 0) UIS.feed.splice(i, 1); }
  const mt = myTeam();
  UIS.feedB = y;
  for (const f of UIS.feed) {
    if (i0++ >= n) break;
    if (f.tx) { y = feedPingLine(f, y) + 28; UIS.feedB = y; continue; } // ping satırı (07j)
    const a = S.pmap[f.a], v = S.pmap[f.v];
    const an = a ? (IS_TOUCH ? cutName(nmT(a)) : nmT(a)) : '', vn = v ? (IS_TOUCH ? cutName(nmT(v)) : nmT(v)) : '?'; // + klan etiketi (02r)
    const wn = WEAPONS[f.w] ? WEAPONS[f.w].name : (SRC_NAMES[f.w] || f.w);
    ctx.font = 'bold 13px ' + FONT;
    const mid = '  [' + wn + (f.hs ? ' ✦' : '') + (f.wb ? ' · DUVARDAN' : '') + ']  ';
    const w1 = ctx.measureText(an).width, w2 = ctx.measureText(tl(mid)).width, w3 = ctx.measureText(vn).width, tw = w1 + w2 + w3 + 20;
    const x = W - 14 - tw - (typeof YTM !== 'undefined' && YTM.vis ? (YTM.feedOff || 0) / (HUD_K || 1) : 0); // telefonda sağ üstteki müzik oynatıcısının solunda (08q)
    if (W - (W - x) * k < UIS.topR + 8 && y0 + (y - y0) * k < UIS.topB) y = y0 + (UIS.topB + 4 - y0) / k; // üst çubuğun üstüne binmesin
    ctx.save(); ctx.globalAlpha = Math.min(1, f.t);
    const mine = f.a === G.myId || f.v === G.myId;
    panel(x, y, tw, 24, mine ? 0.95 : 0.75);
    if (mine) { ctx.strokeStyle = PAL.gold; ctx.lineWidth = 1.5; ctx.strokeRect(x + 0.5, y + 0.5, tw - 1, 23); }
    txt(an, x + 10, y + 12, 13, a && a.team === mt ? TC.a : TC.e);
    txt(mid, x + 10 + w1, y + 12, 13, f.hs ? PAL.gold : PAL.white);
    txt(vn, x + 10 + w1 + w2, y + 12, 13, v && v.team === mt ? TC.a : TC.e);
    ctx.restore();
    y += 28; UIS.feedB = y;
  }
}
function abilityBox(x, y, w, h, key, name, charges, max, ready, ult, pts, col) {
  panel(x, y, w, h, 0.85);
  ctx.strokeStyle = ready ? col : 'rgba(139,151,143,0.35)'; ctx.lineWidth = ready ? 2 : 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  if (ult && ready) { ctx.fillStyle = 'rgba(245,196,81,' + (0.12 + 0.08 * Math.sin(S.time * 5)) + ')'; ctx.fillRect(x, y, w, h); }
  txt(key, x + 7, y + 10, 12, ready ? col : PAL.dim);
  const words = tl(name).toLocaleUpperCase(langLoc()).split(' '); // önce çeviri, sonra en dengeli yerden iki satır
  ctx.font = 'bold 10px ' + FONT;
  let L1 = words.join(' '), L2_ = '', bw = Infinity;
  for (let i = 1; i < words.length; i++) { const a = words.slice(0, i).join(' '), b = words.slice(i).join(' '), q = Math.max(ctx.measureText(a).width, ctx.measureText(b).width); if (q < bw) { bw = q; L1 = a; L2_ = b; } }
  const fz = Math.max(7, Math.min(10, 10 * (w - 8) / Math.max(1, ctx.measureText(L1).width, ctx.measureText(L2_).width)));
  txt(L1, x + w / 2, y + h / 2 - (L2_ ? 4 : 0), fz, ready ? PAL.white : PAL.dim, 'center');
  if (L2_) txt(L2_, x + w / 2, y + h / 2 + 8, fz, ready ? PAL.white : PAL.dim, 'center');
  if (ult) {
    for (let i = 0; i < pts; i++) { const px = x + w / 2 - (pts - 1) * 4.5 + i * 9; circle(px, y + h - 8, 3, i < charges ? PAL.gold : 'rgba(139,151,143,0.35)'); }
  } else for (let i = 0; i < max; i++) { const px = x + w / 2 - (max - 1) * 5 + i * 10; ctx.fillStyle = i < charges ? col : 'rgba(139,151,143,0.35)'; ctx.fillRect(px - 3, y + h - 10, 6, 5); }
}
function drawBottom(me) {
  const ag = AGENTS[me.agent], by = H - 78;
  // can / zırh
  panel(18, by, 210, 62);
  txt(String(Math.ceil(me.hp)), 30, by + 30, me.hp >= 200 ? 33 : 42, me.hp < 35 ? PAL.red : PAL.white); // admin canı (3 hane) çubuğa taşmasın
  txt('CAN', 30, by + 54, 10, PAL.dim);
  ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(110, by + 14, 104, 6);
  ctx.fillStyle = me.hp < 35 ? PAL.red : PAL.white; ctx.fillRect(110, by + 14, 104 * Math.min(1, me.hp / 100), 6);
  ctx.fillStyle = 'rgba(159,216,255,0.2)'; ctx.fillRect(110, by + 28, 104, 6);
  ctx.fillStyle = '#9fd8ff'; ctx.fillRect(110, by + 28, 104 * Math.min(1, me.armor / 50), 6);
  txt('⛨ ' + Math.ceil(me.armor), 110, by + 48, 16, '#9fd8ff');
  if (me.kit) txt('✂ KİT', 158, by + 48, 12, PAL.green);
  txt(ag.name, 214, by + 48, 12, ag.color, 'right');
  // yetenekler
  const bw = 78, bh = 56, gap = 8, x0 = W / 2 - (bw * 3 + gap * 2) / 2;
  const kl = k => ctlKey(k); // klavyede atanan tuş (08e) · oyun kolunda kol tuşu (08f)
  if (frOn()) abilityBox(W / 2 - bw / 2, by + 4, bw, bh, ctlKey('spawn', 'Q'), 'SPAWN MENÜSÜ', 0, 0, true, false, 0, PAL.gold); // serbest: spawn menüsü
  else if (!arOn()) { // silah yarışı / süpernova'da yetenek yok: kutular da çizilmez
    abilityBox(x0, by + 4, bw, bh, kl('q'), ag.q.name, me.ch.q, ag.q.max, me.ch.q > 0, false, 0, ag.color);
    abilityBox(x0 + bw + gap, by + 4, bw, bh, kl('e'), ag.e.name, me.ch.e, ag.e.max, me.ch.e > 0, false, 0, ag.color);
    abilityBox(x0 + (bw + gap) * 2, by + 4, bw, bh, kl('x'), ag.x.name, me.ult, 0, me.ult >= ag.x.pts, true, ag.x.pts, PAL.gold);
  }
  // durum çipleri
  const chips = [];
  const st = me.st;
  if (st.blind > 0) chips.push(['KÖR', st.blind]); if (st.deaf > 0) chips.push(['SAĞIR', st.deaf]); if (st.lock > 0) chips.push(['KİLİTLİ', st.lock]);
  if (st.concuss > 0) chips.push(['SARSILMIŞ', st.concuss]); if (st.knock > 0) chips.push(['HAVADA', st.knock]); if (st.near > 0) chips.push(['YAKIN GÖRÜŞ', st.near]);
  if (st.shroud > 0) chips.push(['KARANLIK', st.shroud]); if (st.reveal > 0) chips.push(['AÇIĞA ÇIKTIN', st.reveal]); if (me.zoneSlow < 1 || st.slow > 0) chips.push(['YAVAŞ', st.slow || 0]);
  if (st.invis > 0) chips.push(['GÖRÜNMEZ', st.invis]); if (st.clone > 0) chips.push(['KÜL KLONU', st.clone]); if (st.ovl > 0) chips.push(['AŞIRI YÜK', st.ovl]); if (st.boost > 0) chips.push(['HIZ', st.boost]);
  let cxp = W / 2 - chips.length * 50;
  for (const c of chips) {
    panel(cxp, by - 26, 96, 20, 0.85);
    txt(c[0] + (c[1] ? ' ' + c[1].toFixed(1) : ''), cxp + 48, by - 16, 11, PAL.gold, 'center'); cxp += 100;
  }
  // silah
  const wid = curW(me), w = WEAPONS[wid], am = me.ammo[wid] || { mag: 0, res: 0 };
  panel(W - 238, by, 220, 62);
  txt(w.nade ? nadeHudName(me) : w.name.toUpperCase(), W - 30, by + 14, 13, PAL.dim, 'right');
  if (me.st.ovl > 0) txt('⚡ IŞIN', W - 30, by + 38, 30, '#f7f35a', 'right');
  else if (w.nade) { txt('×' + (me.gr ? me.gr[nadeSelView(me)] | 0 : 0), W - 30, by + 38, 30, PAL.white, 'right'); if (!IS_TOUCH && !padOn()) { txt('SOL TIK: AT', W - 226, by + 31, 10, PAL.dim); txt('SAĞ TIK: YAKINA AT', W - 226, by + 43, 9, PAL.dim); } }
  else if (w.melee) txt('⚔ HIZLI KOŞU', W - 30, by + 38, 20, PAL.teal, 'right');
  else if (me.reloadT > 0) txt('ŞARJÖR...', W - 30, by + 38, 22, PAL.gold, 'right');
  else { txt(String(am.mag), W - 92, by + 38, 34, am.mag <= Math.ceil(w.mag * 0.25) ? PAL.red : PAL.white, 'right'); txt('/ ' + am.res, W - 30, by + 42, 16, PAL.dim, 'right'); }
  txt('¤ ' + me.credits, W - 226, by + 14, 14, PAL.gold);
  txt((me.primary ? '1 ' + WEAPONS[me.primary].name + '  ' : '') + (me.secondary ? '2 ' + WEAPONS[me.secondary].name + '  ' : '') + '3 Kılıç' + (nadeHas(me) ? '  ' + nadeHudInv(me) : ''), W - 226, by + 52, 11, PAL.dim);
}
/* ---------- SAVAŞ RAPORU (Valorant tarzı) ----------
   Her isabet kaydedilir: kim kime, hangi bölgeye (kafa / gövde / bacak; yetenek-kılıç-taret "diğer"), ne kadar.
   Birini öldürünce: ona nereye kaç isabet ve ne kadar hasar verdiğin (sağda, öldürme akışının altında).
   Ölünce: seni öldürenin sana nereye ne kadar vurduğu, senin ona verdiğin hasar ve sana vuran diğerleri. */
const CMB = new Map(); // 'saldıran>hedef' → { a, t, d, n[4], zd[4], src{}, m }
const CMB_Z = ['KAFA', 'GÖVDE', 'BACAK'];
function cmbReset() { CMB.clear(); UIS.killRep = null; UIS.deathRep = null; }
function cmbHit(ev) {
  if (!ev.a || !ev.t || ev.a === ev.t) return;
  const k = ev.a + '>' + ev.t; let r = CMB.get(k);
  if (!r) CMB.set(k, r = { a: ev.a, t: ev.t, d: 0, n: [0, 0, 0, 0], zd: [0, 0, 0, 0], src: {}, m: null });
  const d = ev.r !== undefined ? ev.r : ev.d, z = ev.bp === 0 || ev.bp === 1 || ev.bp === 2 ? ev.bp : 3;
  r.d += d; r.zd[z] += d; if (!ev.q) r.n[z]++;
  if (z === 3 && ev.w) r.src[ev.w] = (r.src[ev.w] || 0) + d;
  if (ev.ax !== null && ev.ax !== undefined) r.m = Math.round(dist(ev.ax, ev.ay, ev.x, ev.y) / 40);
}
function cmbGet(a, t) { const r = CMB.get(a + '>' + t); return r ? { a: r.a, t: r.t, d: r.d, n: r.n.slice(), zd: r.zd.slice(), src: Object.assign({}, r.src), m: r.m } : null; }
function cmbOnKill(ev) {
  const me = G.myId;
  if (ev.a === me && ev.v !== me && !ev.tk) UIS.killRep = { v: ev.v, w: ev.w, rec: cmbGet(me, ev.v), t: 4.5, dur: 4.5 };
  if (ev.v === me && ev.a && ev.a !== me && !ev.tk) { // bomba / kendi kendine / takım ateşi: rapor yok
    const others = [];
    for (const r of CMB.values()) if (r.t === me && r.a !== ev.a && r.d > 0) others.push({ a: r.a, d: r.d });
    others.sort((x, y) => y.d - x.d);
    UIS.deathRep = { a: ev.a, w: ev.w, rec: cmbGet(ev.a, me), mine: cmbGet(me, ev.a), others, hp: ev.ah | 0, hs: ev.hs ? 1 : 0, wb: ev.wb ? 1 : 0 }; // + öldürenin kalan canı (kart)
  } else if (ev.v === me) UIS.deathRep = null;
  for (const [k, r] of CMB) if (r.t === ev.v) CMB.delete(k); // ölenin bu canı bitti: ona verilen hasar sıfırlanır
}
function srcName(w) { return WEAPONS[w] ? WEAPONS[w].name : (SRC_NAMES[w] || w || ''); }
function hitsTxt(n) { return n + ' isabet'; }
/* insan silüeti: vurulan bölgeler renkli (isabet payına göre koyu), vurulmayanlar soluk */
function cmbFigure(cx, y, rec, col) {
  const tot = rec ? rec.n[0] + rec.n[1] + rec.n[2] : 0, a0 = ctx.globalAlpha;
  const set = z => { const on = rec && rec.n[z] > 0; ctx.fillStyle = on ? col : 'rgba(236,232,225,0.16)'; ctx.globalAlpha = on ? a0 * (0.55 + 0.45 * rec.n[z] / Math.max(1, tot)) : a0; };
  set(0); ctx.beginPath(); ctx.arc(cx, y + 8, 7.5, 0, Math.PI * 2); ctx.fill();
  set(1); ctx.fillRect(cx - 11, y + 18, 22, 29); ctx.fillRect(cx - 16, y + 19, 4, 22); ctx.fillRect(cx + 12, y + 19, 4, 22);
  set(2); ctx.fillRect(cx - 10, y + 49, 9, 28); ctx.fillRect(cx + 1, y + 49, 9, 28);
  ctx.globalAlpha = a0;
}
/* bölge satırları (silüetin yanında): BÖLGE · N isabet · hasar */
function cmbRows(x, x2, y, rec, col) {
  const ys = [y + 8, y + 32, y + 63];
  for (let z = 0; z < 3; z++) {
    const n = rec ? rec.n[z] : 0, on = n > 0;
    txt(CMB_Z[z], x, ys[z], 12, on ? PAL.white : PAL.dim);
    txt(hitsTxt(n), x + 62, ys[z], 12, on ? PAL.white : PAL.dim, 'left', 'normal');
    txt(on ? String(rec.zd[z]) : '—', x2, ys[z], 14, on ? col : PAL.dim, 'right');
  }
}
function cmbOtherTxt(rec) {
  const parts = []; for (const w in rec.src) parts.push(srcName(w) + ' ' + rec.src[w]);
  return parts.join(' · ');
}
/* birini öldürünce: sağda, öldürme akışının altında kısa süre */
function drawKillRep(dt, me) {
  const k = UIS.killRep; if (!k || !S) return;
  k.t -= dt; if (k.t <= 0) { UIS.killRep = null; return; }
  if (me && !me.alive && UIS.deathRep) return; // ölünce ölüm raporu öncelikli
  const v = S.pmap[k.v], r = k.rec, oth = r && r.zd[3] > 0;
  if (IS_TOUCH) { // telefon: tek satır
    const a = tl('ÖLDÜRDÜN') + ' ', b = cutName(v && v.name) + ' ', c = r && r.d ? '−' + r.d : ''; ctx.font = 'bold 11px ' + FONT; const wa = ctx.measureText(a).width, wb = ctx.measureText(b).width, tw = wa + wb + ctx.measureText(c).width + 16, x = W - 14 - tw, y = (UIS.feedB || tT(50)) + 2;
    ctx.save(); ctx.globalAlpha = Math.min(1, k.t / 0.6); panel(x, y, tw, 18, 0.8); txt(a, x + 8, y + 9, 11, PAL.gold); txt(b, x + 8 + wa, y + 9, 11, TC.e); txt(c, x + 8 + wa + wb, y + 9, 11, PAL.gold); ctx.restore(); return;
  }
  const w = 268, h = 128 + (oth ? 20 : 0), x = W - 14 - w, y = (UIS.feedB || (IS_TOUCH ? tT(50) : 16)) + 6;
  ctx.save(); ctx.globalAlpha = Math.min(1, k.t / 0.6, (k.dur - k.t) / 0.15);
  panel(x, y, w, h, 0.9); ctx.fillStyle = PAL.gold; ctx.fillRect(x, y, 3, h);
  ctx.font = 'bold 11px ' + FONT; const lw = ctx.measureText(tl('ÖLDÜRDÜN')).width;
  txt('ÖLDÜRDÜN', x + 13, y + 15, 11, PAL.gold);
  txt(v ? v.name : '?', x + 21 + lw, y + 15, 15, TC.e);
  txt((r ? r.d : 0) + ' HASAR', x + w - 12, y + 15, 13, PAL.gold, 'right');
  txt(srcName(k.w) + (r && r.m !== null ? ' · ' + r.m + ' m' : ''), x + 13, y + 33, 11, PAL.dim, 'left', 'normal');
  cmbFigure(x + 34, y + 44, r, PAL.gold);
  cmbRows(x + 66, x + w - 12, y + 44, r, PAL.gold);
  if (oth) txt('DİĞER · ' + cmbOtherTxt(r), x + 13, y + h - 12, 11, PAL.dim, 'left', 'normal');
  ctx.restore();
}
/* ölünce: ölüm panelinin üstünde, yeniden doğana / raunt bitene kadar */
function drawDeathRep(me) {
  const d = UIS.deathRep; if (!d || IS_TOUCH) return; // telefonda ölüm şeridi yeter (drawDeathPanel)
  const k = S.pmap[d.a], r = d.rec, oth = r && r.zd[3] > 0, mi = d.mine, os = d.others.slice(0, 3);
  const band = bombOn() && !!k && k.team !== me.team, o = band ? 18 : 0; // klasik: "SENİ ÖLDÜREN" kartı başlık olur (07j)
  const w = Math.min(360, W - 20), h = 168 + o + (oth ? 18 : 0) + (os.length ? 18 : 0), x = -w / 2, y = -h;
  // ölüm panelinin üstüne oturur; küçük ekranda üst çubuğa taşmasın diye küçülür
  const sc = Math.min(1, (H - 132 - Math.max(IS_TOUCH ? tT(46) + 14 : 74, (UIS.topB || 0) + 6)) / h);
  ctx.save(); ctx.translate(W / 2, H - 132); ctx.scale(sc, sc);
  panel(x, y, w, h, 0.9); ctx.fillStyle = PAL.red; ctx.fillRect(x, y, w, 3);
  if (band) drawKillerBand(x, y, w, 62, k, d);
  else {
    txt(k ? k.name + ' SENİ ÖLDÜRDÜ' : 'ÖLDÜN', x + 14, y + 18, 15, k && k.team !== me.team ? TC.e : PAL.red);
    txt((r ? r.d : 0) + ' HASAR ALDIN', x + w - 14, y + 18, 13, PAL.red, 'right');
    txt(srcName(d.w) + (r && r.m !== null ? ' · ' + r.m + ' m' : ''), x + 14, y + 37, 11, PAL.dim, 'left', 'normal');
  }
  cmbFigure(x + 38, y + 50 + o, r, PAL.red);
  cmbRows(x + 72, x + w - 14, y + 50 + o, r, PAL.red);
  let yy = y + 140 + o;
  if (oth) { txt('DİĞER · ' + cmbOtherTxt(r), x + 14, yy, 11, PAL.dim, 'left', 'normal'); yy += 18; }
  ctx.fillStyle = 'rgba(236,232,225,0.12)'; ctx.fillRect(x + 12, yy - 8, w - 24, 1);
  const mz = mi ? [0, 1, 2].filter(z => mi.n[z]).map(z => CMB_Z[z] + ' ' + mi.n[z]).join(' · ') : '';
  txt('SEN ONA', x + 14, yy + 8, 12, PAL.teal);
  txt(mi && mi.d ? mi.d + ' HASAR' + (mz ? '  (' + mz + ')' : '') : 'HASAR VEREMEDİN', x + w - 14, yy + 8, 12, mi && mi.d ? PAL.teal : PAL.dim, 'right', mi && mi.d ? 'bold' : 'normal');
  yy += 24;
  if (os.length) txt('SANA VURAN DİĞERLERİ · ' + os.map(o => ((S.pmap[o.a] || {}).name || '?') + ' ' + o.d).join(' · '), x + 14, yy, 11, PAL.dim, 'left', 'normal');
  ctx.restore();
}
/* telefon: altta iki satırlık ince şerit (ateş düğmeleri ölüyken gizli: body.tdead) */
function drawDeathStrip(me, v, killer) {
  const d = UIS.deathRep, rsp = me.respawnAt || me.rsp, w = Math.min(330, W - 24), x = W / 2 - w / 2, y = H - 46, card = (S.cards || []).find(c => c.owner === me.id);
  panel(x, y, w, 38, 0.78); ctx.fillStyle = PAL.red; ctx.fillRect(x, y, 3, 38);
  txt('ÖLDÜN' + (killer ? ' — ' + cutName(killer.name) : ''), x + 12, y + 12, 13, PAL.red);
  if (d) txt(srcName(d.w) + (d.hs ? ' ✦' : '') + (d.hp ? ' · ♥ ' + d.hp : ''), x + w - 10, y + 12, 11, PAL.white, 'right', 'normal');
  if (arOn() && rsp && S.phase === 'live') txt('YENİDEN DOĞUŞ: ' + Math.max(0, Math.ceil(rsp - S.time)) + ' sn', x + 12, y + 28, 11, PAL.gold);
  else if (v && v !== me) { txt((v.team !== me.team ? 'İZLENİYOR (RAKİP): ' : 'İZLENİYOR: ') + cutName(v.name), x + 12, y + 28, 11, v.team !== me.team ? TC.e : PAL.white, 'left', 'normal'); txt('DOKUN: DEĞİŞTİR', x + w - 10, y + 28, 10, PAL.dim, 'right', 'normal'); }
  else txt('Takımında hayatta kimse kalmadı', x + 12, y + 28, 11, PAL.dim, 'left', 'normal');
  if (card && (S.phase === 'live' || S.phase === 'planted')) { const t = card.carrier ? 'KARTIN TAŞINIYOR' : 'KARTIN YERDE'; ctx.font = 'bold 10px ' + FONT; const tw = ctx.measureText(tl(t)).width + 16; panel(W / 2 - tw / 2, y - 20, tw, 17, 0.75); txt(t, W / 2, y - 11, 10, PAL.teal, 'center'); }
}
function drawDeathPanel(me, v) {
  const killer = S.pmap[UIS.deathBy];
  if (IS_TOUCH) { drawDeathStrip(me, v, killer); return; }
  panel(W / 2 - 180, H - 96, 360, 70, 0.9);
  txt('ÖLDÜN' + (killer ? ' — ' + killer.name + ' (' + AGENTS[killer.agent].name + ')' : ''), W / 2, H - 76, 16, PAL.red, 'center');
  const rsp = me.respawnAt || me.rsp;
  if (arOn() && rsp && S.phase === 'live') txt('YENİDEN DOĞUŞ: ' + Math.max(0, Math.ceil(rsp - S.time)) + ' sn', W / 2, H - 50, 14, PAL.gold, 'center');
  else if (v && v !== me) txt((v.team !== me.team ? 'İZLENİYOR (RAKİP): ' : 'İZLENİYOR: ') + v.name + '   [BOŞLUK] değiştir', W / 2, H - 50, 12, v.team !== me.team ? TC.e : PAL.white, 'center');
  else txt('Takımında hayatta kimse kalmadı', W / 2, H - 50, 12, PAL.dim, 'center');
  const myCard = (S.cards || []).find(c => c.owner === me.id);
  if (myCard && (S.phase === 'live' || S.phase === 'planted')) {
    const cr = myCard.carrier ? S.pmap[myCard.carrier] : null;
    const t = cr ? 'KARTIN ' + cr.name.toLocaleUpperCase('tr-TR') + ' OYUNCUSUNDA — REBOOT İSTASYONUNA GÖTÜRÜYOR' : 'KARTIN YERDE — BİR TAKIM ARKADAŞI ALIP REBOOT ETMELİ';
    ctx.font = 'bold 12px ' + FONT; const tw = ctx.measureText(tl(t)).width + 26;
    panel(W / 2 - tw / 2, H - 124, tw, 22, 0.85); txt(t, W / 2, H - 113, 12, PAL.teal, 'center');
  }
}
function drawHints(me) {
  let h = null;
  const sp = S.bomb;
  if (S.phase === 'buy' && me.alive) h = arOn() || kbOn() ? 'HAZIRLAN · ' + Math.ceil(S.phaseT) + ' sn' : '[B] MAĞAZA · ' + Math.ceil(S.phaseT) + ' sn';
  else if (me.alive && me.hasBomb && S.phase === 'live') h = siteAt(me.x, me.y) ? '[F] BASILI TUT: BOMBA KUR' : 'BOMBA SENDE — ' + (S.cfg.os || 'A/B') + ' bölgesine götür · [G] bırak';
  else if (me.alive && S.phase === 'planted' && sideOf(me.team) === 'def' && dist(me.x, me.y, sp.x, sp.y) < 58) h = '[F] BASILI TUT: BOMBA İMHA ET' + (me.kit ? ' · KİT: 1 SN' : '');
  const myCards = me.alive ? (S.cards || []).filter(c => c.carrier === me.id) : [];
  if (myCards.length && (S.phase === 'live' || S.phase === 'planted')) {
    let near = -1; (MAPDATA.reboot || []).forEach((r, i) => { if (dist(me.x, me.y, r.x, r.y) < REBOOT_R) near = i; });
    const names = myCards.map(c => (S.pmap[c.owner] || {}).name || '?').join(', ');
    if (near >= 0) h = S.rb[near] && S.rb[near].cd > 0 ? 'REBOOT İSTASYONU SOĞUYOR · ' + Math.ceil(S.rb[near].cd) + ' sn' : '[F] BASILI TUT: ' + names.toLocaleUpperCase('tr-TR') + ' — REBOOT';
    else if (!h) h = '🂠 KART: ' + names + ' — A veya B\'deki REBOOT istasyonuna götür';
  }
  if (!h && me.alive && sideOf(me.team) === 'atk' && !me.hasBomb && sp.state === 'carried' && (S.phase === 'live' || S.phase === 'buy')) {
    const c = S.pmap[sp.carrier]; if (c && c.team === me.team && (!IS_TOUCH || padOn()) && S.phase !== 'buy') h = 'BOMBA: ' + c.name + ' · [T] İSTE';
  }
  if (!h && me.alive && me.prot > S.time && S.phase === 'live' && dmOn()) h = 'DOĞUŞ KORUMASI';
  { const q = itNear(me); if (q && q.sd && S.sd) h = '[F] ' + tl(IT_K.dark[0]); } // gizli merdiven (03r): bomba ipucundan önce
  if (!h || S.phase === 'buy') { const it = !camvCan(me) && itNear(me); if (it) h = (h && S.phase === 'buy' ? tl(h) + ' · ' : '') + '[F] ' + tl(IT_K[it.k][0]); } // etkileşimli dekor (07v)
  if (!h && camvCan(me)) h = '[F] KAMERALAR · KAMERA ODASI: ÇATIŞMA YOK'; // kamera odası (07m) // deathmatch: yeniden doğunca kısa koruma (03h)
  if (h) { ctx.font = 'bold 14px ' + FONT; const tw = ctx.measureText(kbHintFix(tl(h))).width + 30; panel(W / 2 - tw / 2, H - 140, tw, 26, 0.8); txt(h, W / 2, H - 127, 14, PAL.gold, 'center'); }
  const prog = me.plantT > 0 ? [me.plantT / PLANT_TIME, 'BOMBA KURULUYOR'] : me.defT > 0 ? [me.defT / DEFUSE_TIME, 'BOMBA İMHA EDİLİYOR'] : me.rbT > 0 ? [me.rbT / REBOOT_TIME, 'REBOOT EDİLİYOR'] : null;
  if (prog) {
    const w = 320, x = W / 2 - w / 2, y = H / 2 + 70;
    panel(x - 4, y - 22, w + 8, 40, 0.88);
    txt(prog[1], W / 2, y - 10, 12, PAL.gold, 'center');
    ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(x, y, w, 8);
    ctx.fillStyle = PAL.gold; ctx.fillRect(x, y, w * clamp(prog[0], 0, 1), 8);
    if (me.defT > 0) { ctx.fillStyle = '#fff'; ctx.fillRect(x + w / 2 - 1, y - 3, 2, 14); }
  }
}
function drawCenterMsgs(dt) {
  const tmo = tmoBanner(); // TAKTİK MOLA bandı (08h) raunt bandının yerine geçer
  if (UIS.banner) {
    const b = UIS.banner; b.t -= dt;
    if (b.t <= 0) UIS.banner = null;
    else if (!tmo) {
      const a = Math.min(1, b.t / 0.4, (b.dur - b.t) / 0.2 + 0.2);
      ctx.save(); ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(15,25,35,0.78)'; ctx.fillRect(0, H * 0.24, W, 92);
      ctx.fillStyle = b.col; ctx.fillRect(0, H * 0.24, W, 3); ctx.fillRect(0, H * 0.24 + 89, W, 3);
      txt(b.big, W / 2, H * 0.24 + 38, 40, b.col, 'center');
      txt(b.small, W / 2, H * 0.24 + 72, 15, PAL.white, 'center', 'normal');
      ctx.restore();
    }
  }
  let y = (IS_TOUCH ? tT(46) + 82 : 96) + (UIS.voteOff || 0); // dokunmatikte üst panel aşağıda olduğundan mesajlar da aşağıda · oylama kutusu açıksa onun altında
  if (S && (S.tr || S.tu || S.gv)) y = Math.max(y, UIS.topB + 6); // atış poligonu: üst panel daha uzun (08k)
  for (let i = UIS.msgs.length - 1; i >= 0; i--) { UIS.msgs[i].t -= dt; if (UIS.msgs[i].t <= 0) UIS.msgs.splice(i, 1); }
  for (const m of UIS.msgs) {
    ctx.save(); ctx.globalAlpha = Math.min(1, m.t);
    ctx.font = 'bold 13px ' + FONT; const tw = ctx.measureText(tl(m.text)).width + 28;
    panel(W / 2 - tw / 2, y, tw, 24, 0.8); txt(m.text, W / 2, y + 12, 13, m.col, 'center');
    ctx.restore(); y += 28;
  }
}

function drawHUD(dt, me, v) {
  if (!me && specOn()) { drawSpecHUD(dt, v); return; } // izleyici (08j)
  if (PKMAP && pkOn()) { drawPkHUD(dt, me, v); return; }
  UIS.topR = 0; UIS.topB = 0;
  drawScreenFX(dt, me, v);
  drawWorldMarkers(dt, me, v);
  drawTopBar(me);
  drawMinimap(me, v);
  drawFeed(dt);
  if (me) {
    if (me.alive) { UIS.deathRep = null; if (IS_TOUCH && !padOn()) drawMobileStats(me); else drawBottom(me); } // kolla oynarken dokunmatik butonlar gizli: yetenek kutuları altta
    else { drawDeathPanel(me, v); drawDeathRep(me); }
    drawHints(me);
  }
  drawKillRep(dt, me);
  drawCenterMsgs(dt);
  drawFFMsg(dt);
  drawVoiceList(me);
  drawChat(dt, me);
  drawEmotes(dt, me, v);
  drawCrosshair(me, v);
  if (UI.board) drawScoreboard(me);
  if (G.mode === 'client') txt('PING ' + NET.ping + 'ms', W - 14, H - 12, 12, PAL.dim, 'right', 'normal');
}
/* EMOTE baloncukları: oyuncunun başının üstünde emoji; kendi emote'un ekranın üstünde */
function drawEmotes(dt, me, v) {
  for (const p of S.players) {
    const em = p._emo; if (!em || em.t <= 0) continue;
    em.t -= dt; if (em.t <= 0 || !p.alive) { p._emo = null; continue; }
    const age = EMOTE_TIME - em.t, pop = Math.min(1, age / 0.18), fade = Math.min(1, em.t / 0.4), sym = EMOTES[em.e].e;
    if (p === v && v.alive) {   // birinci şahıs: kendi emote'un
      ctx.save(); ctx.globalAlpha = fade; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const s = 44 * (0.6 + 0.4 * pop); ctx.font = s + 'px sans-serif'; ctx.fillText(sym, W / 2, H * 0.24);
      ctx.font = 'bold 13px ' + FONT; ctx.fillStyle = PAL.white; ctx.fillText(tl(EMOTES[em.e].n), W / 2, H * 0.24 + 34); ctx.restore();
      continue;
    }
    const ally = me && p.team === me.team;
    if (!ally && !UIS.teamSeen.has(p.id) && !(v && losClear(v.x, v.y, p.x, p.y))) continue;
    const sc = worldToScreen(p.x, P_TOP + 40 + age * 6, p.y); if (!sc) continue;
    const d = dist(v.x, v.y, p.x, p.y), k = clamp(1.25 - d / 1800, 0.55, 1.15) * (0.5 + 0.5 * pop), r = 22 * k;
    ctx.save(); ctx.globalAlpha = fade;
    ctx.fillStyle = 'rgba(15,25,35,0.85)'; ctx.beginPath(); ctx.arc(sc[0], sc[1], r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = ally ? TC.a : TC.e; ctx.lineWidth = 2; ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = Math.round(24 * k) + 'px sans-serif'; ctx.fillText(sym, sc[0], sc[1] + 1);
    ctx.restore();
  }
}
/* Mikrofon simgesi (vektör, her cihazda aynı görünür) */
function drawMic(x, y, col, talking) {
  ctx.save(); ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 1.7;
  ctx.beginPath(); ctx.arc(x, y - 4, 3.2, Math.PI, 0); ctx.lineTo(x + 3.2, y + 1); ctx.arc(x, y + 1, 3.2, 0, Math.PI); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, 6, 0.1, Math.PI - 0.1); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + 6); ctx.lineTo(x, y + 9); ctx.moveTo(x - 3.5, y + 9); ctx.lineTo(x + 3.5, y + 9); ctx.stroke();
  if (talking) { const k = 0.5 + 0.5 * Math.sin(performance.now() / 120); ctx.globalAlpha = 0.35 + 0.5 * k; ctx.beginPath(); ctx.arc(x, y - 1, 10, -0.7, 0.7); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y - 1, 10, Math.PI - 0.7, Math.PI + 0.7); ctx.stroke(); }
  ctx.restore();
}
/* Solda: sesli sohbette konuşanlar (isminin yanında mikrofon) */
function drawVoiceList(me) {
  if (typeof VC === 'undefined') return;
  const sp = VC.speakers(); if (!sp.length) return;
  const { mh } = miniDims(); let y = IS_TOUCH ? tT(48) + mh + 96 : 14 + mh + 14; const x = 14;
  for (const p of sp.slice(0, 8)) {
    const self = p.id === G.myId, ally = me && p.team === me.team, col = self ? PAL.white : ally ? TC.a : TC.e;
    const name = self ? 'SEN' + (VC.open ? ' · MİKROFON AÇIK' : '') : p.name.replace(' (BOT)', '');
    ctx.font = 'bold 13px ' + FONT; const w = ctx.measureText(tl(name)).width + 46;
    panel(x, y, w, 26, 0.8); ctx.fillStyle = col; ctx.fillRect(x, y, 3, 26);
    drawMic(x + 17, y + 13, col, true); txt(name, x + 32, y + 13, 13, col);
    y += 30;
  }
}
/* Solda altta: yazılı sohbet */
function wrapText(s, maxW) {
  const words = String(s).split(' '), out = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { out.push(cur); cur = w; } else cur = t; }
  if (cur) out.push(cur); return out.slice(0, 4);
}
function drawChat(dt, me) {
  const all = UIS.chat; if (!CHAT.open) for (const c of all) c.t -= dt;
  const shown = CHAT.open ? all.slice(-10) : all.filter(c => c.t > 0).slice(-6);
  if (!shown.length) return;
  const x = 18, maxW = Math.min(520, W * 0.42); let y = H - (IS_TOUCH ? tT(214) : 124);
  ctx.save();
  for (let i = shown.length - 1; i >= 0 && y > 240; i--) {
    const c = shown[i], a = CHAT.open ? 1 : Math.min(1, c.t / 1.5);
    const self = c.id === G.myId, ally = me && c.tm === me.team, col = self ? PAL.gold : c.sp ? '#b9c3cf' : ally ? TC.a : TC.e;
    const cp = S.pmap[c.id], name = (c.sp ? '👁 ' : '') + (cp && cp.ct ? '[' + cp.ct + '] ' : '') + c.n + ': ', ri = c.r ? 16 : 0, msg = c.r ? tl(c.m) : sfShow(c.m); // telsiz mesajı: simge + çevrilmiş metin · izleyici: göz simgesi · küfür filtresi (02q)
    ctx.font = 'bold 14px ' + FONT; const nw = ctx.measureText(name).width + ri;
    ctx.font = 'normal 14px ' + FONT; const lines = wrapText(msg, maxW - nw);
    const bh = lines.length * 19 + 6; y -= bh + 3;
    ctx.globalAlpha = a * 0.62; ctx.fillStyle = '#0b121a';
    let bw = 0; lines.forEach((l, k) => { bw = Math.max(bw, (k ? 0 : nw) + ctx.measureText(l).width); }); ctx.fillRect(x - 6, y, bw + 14, bh);
    ctx.globalAlpha = a;
    if (ri) drawRadioIcon(x + 5, y + 12, col);
    ctx.font = 'bold 14px ' + FONT; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(name, x + ri, y + 12);
    ctx.font = 'normal 14px ' + FONT; ctx.fillStyle = c.r ? '#ffe7a3' : PAL.white;
    lines.forEach((l, k) => ctx.fillText(l, x + (k ? 0 : nw), y + 12 + k * 19));
  }
  ctx.restore();
}
/* Takım ateşi uyarısı (ekranın altında) */
function drawFFMsg(dt) {
  const f = UIS.ff; if (!f) return;
  f.t -= dt; if (f.t <= 0) { UIS.ff = null; return; }
  ctx.save(); ctx.globalAlpha = Math.min(1, f.t * 2);
  ctx.font = 'bold 17px ' + FONT; const tw = ctx.measureText(tl('⚠ ' + f.text)).width + 30, y = H - (IS_TOUCH ? tT(150) : 176);
  ctx.fillStyle = 'rgba(40,6,12,0.88)'; ctx.fillRect(W / 2 - tw / 2, y, tw, 34);
  ctx.fillStyle = f.col; ctx.fillRect(W / 2 - tw / 2, y, 4, 34); ctx.fillRect(W / 2 + tw / 2 - 4, y, 4, 34);
  txt('⚠ ' + f.text, W / 2, y + 17, 17, f.col, 'center');
  ctx.restore();
}
function drawMobileStats(me) {
  const { mw, mh } = miniDims(), y = tT(48) + mh + 10, x = 10, w = mw + 8;
  const wid = curW(me), wpn = WEAPONS[wid], am = me.ammo[wid] || { mag: 0, res: 0 };
  panel(x, y, w, 64, 0.82);
  txt(String(Math.ceil(me.hp)), x + 8, y + 18, 24, me.hp < 35 ? PAL.red : PAL.white);
  txt('⛨' + Math.ceil(me.armor), x + 56, y + 18, 14, '#9fd8ff');
  txt('¤' + me.credits, x + w - 6, y + 18, 13, PAL.gold, 'right');
  ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(x + 8, y + 32, w - 16, 4);
  ctx.fillStyle = me.hp < 35 ? PAL.red : PAL.white; ctx.fillRect(x + 8, y + 32, (w - 16) * Math.min(1, me.hp / 100), 4);
  const ammoTxt = me.st.ovl > 0 ? '⚡ IŞIN' : wpn.nade ? '×' + (me.gr ? me.gr[nadeSelView(me)] | 0 : 0) : wpn.melee ? '⚔' : me.reloadT > 0 ? 'ŞARJÖR...' : am.mag + ' / ' + am.res;
  txt(wpn.nade ? nadeHudName(me) : wpn.name.toUpperCase(), x + 8, y + 50, 11, PAL.dim);
  txt(ammoTxt, x + w - 6, y + 50, 15, !wpn.melee && am.mag <= Math.ceil(wpn.mag * 0.25) ? PAL.red : PAL.white, 'right');
  const st = me.st, chips = [];
  if (st.blind > 0) chips.push('KÖR'); if (st.deaf > 0) chips.push('SAĞIR'); if (st.lock > 0) chips.push('KİLİTLİ'); if (st.concuss > 0) chips.push('SARSILMIŞ');
  if (st.near > 0) chips.push('YAKIN GÖRÜŞ'); if (st.shroud > 0) chips.push('KARANLIK'); if (st.reveal > 0) chips.push('AÇIĞA ÇIKTIN'); if (st.invis > 0) chips.push('GÖRÜNMEZ');
  if (st.clone > 0) chips.push('KÜL'); if (st.ovl > 0) chips.push('AŞIRI YÜK'); if (me.zoneSlow < 1 || st.slow > 0) chips.push('YAVAŞ');
  if (chips.length) txt(chips.join(' · '), x, y + 78, 11, PAL.gold);
}
/* Dünya işaretleri: takım arkadaşı isimleri, bomba konumu, hasar sayıları */
function drawWorldMarkers(dt, me, v) {
  if (!GLX.ok) return;
  const mt = me ? me.team : 0;
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  for (const p of S.players) {
    if (!p.alive || p === v || p.team !== mt) continue;
    const s = worldToScreen(p.x, P_TOP + 14, p.y); if (!s) continue;
    const d = dist(v.x, v.y, p.x, p.y), sc = clamp(1.3 - d / 1600, 0.65, 1.1);
    ctx.font = 'bold ' + Math.round(12 * sc) + 'px ' + FONT;
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillText(nmT(p), s[0] + 1, s[1] + 1);
    ctx.fillStyle = TC.a; ctx.fillText(nmT(p), s[0], s[1]);
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(s[0] - 16 * sc, s[1] + 4, 32 * sc, 4);
    ctx.fillStyle = TC.a; ctx.fillRect(s[0] - 16 * sc, s[1] + 4, 32 * sc * Math.min(1, p.hp / 100), 4);
    if (p.hasBomb) drawBombIcon(s[0] + 26 * sc, s[1] - 4, 6, true);
  }
  for (const p of S.players) {
    if (!p.alive || p.team === mt || !(p.st.reveal > 0) || (v.alive && visibleFPS(v, p))) continue;
    const s = worldToScreen(p.x, P_TOP + 12, p.y); if (!s) continue;
    ctx.fillStyle = 'rgba(' + TC.eC + ',' + (0.6 + 0.3 * Math.sin(S.time * 10)) + ')';
    ctx.beginPath(); ctx.moveTo(s[0], s[1] + 8); ctx.lineTo(s[0] - 7, s[1] - 4); ctx.lineTo(s[0] + 7, s[1] - 4); ctx.closePath(); ctx.fill();
  }
  const sp = S.bomb;
  if (sp.state === 'planted' || (sp.state === 'dropped' && me && sideOf(me.team) === 'atk')) {
    const s = worldToScreen(sp.x, 40, sp.y);
    if (s) {
      const blink = sp.state === 'planted' ? (S.time * (sp.t < 10 ? 4 : 1.5)) % 1 < 0.5 : true;
      drawBombIcon(s[0], s[1], 10, blink);
      txt(Math.round(dist(v.x, v.y, sp.x, sp.y) / 40) + 'm', s[0], s[1] + 22, 11, PAL.red, 'center');
    }
  }
  // reboot kartları (takımın) ve istasyonlar
  for (const c of S.cards || []) {
    if (c.carrier || c.team !== mt) continue;
    const s = worldToScreen(c.x, 52, c.y); if (!s) continue;
    const o = S.pmap[c.owner];
    txt('🂠 ' + (o ? o.name : 'KART'), s[0], s[1], 12, TC.a, 'center');
    txt(Math.round(dist(v.x, v.y, c.x, c.y) / 40) + 'm', s[0], s[1] + 14, 10, PAL.dim, 'center');
  }
  if ((S.cards || []).some(c => c.carrier === (me && me.id))) {
    (MAPDATA.reboot || []).forEach((r, i) => {
      const s = worldToScreen(r.x, 130, r.y); if (!s) return;
      const cd = S.rb[i] && S.rb[i].cd > 0;
      txt('⟳ REBOOT ' + r.site + (cd ? ' · ' + Math.ceil(S.rb[i].cd) + 's' : ''), s[0], s[1], 13, cd ? PAL.red : '#7fd4ff', 'center');
      txt(Math.round(dist(v.x, v.y, r.x, r.y) / 40) + 'm', s[0], s[1] + 15, 10, PAL.dim, 'center');
    });
  }
  for (let i = UIS.dmgNums.length - 1; i >= 0; i--) {
    const d = UIS.dmgNums[i]; d.t -= dt;
    if (d.t <= 0) { UIS.dmgNums.splice(i, 1); continue; }
    const s = worldToScreen(d.x, 80 + (0.8 - d.t) * 30, d.y); if (!s) continue;
    ctx.save(); ctx.globalAlpha = Math.min(1, d.t * 1.5);
    txt(d.txt, s[0] + d.ox + 1, s[1] + 1, 16, '#000', 'center'); txt(d.txt, s[0] + d.ox, s[1], 16, d.c, 'center');
    ctx.restore();
  }
  commDrawHud(dt, me, v); // ping yazıları (07j)
}
function drawScreenFX(dt, me, v) {
  todGlare(); // gündüz: güneşe bakınca hafif parlama (07o)
  if (v && v.alive) {
    for (const a of S.areas) {
      if (a.type === 'smoke' && inR(v, a.x, a.y, a.r * smokeScale(a) - 4)) { ctx.fillStyle = 'rgba(88,92,135,0.93)'; ctx.fillRect(0, 0, W, H); }
    }
  }
  if (me && me.alive) {
    for (const a of S.areas) {
      if (a.team === me.team || !inR(me, a.x, a.y, a.r)) continue;
      if (a.type === 'nightmare') { ctx.fillStyle = 'rgba(90,20,140,0.18)'; ctx.fillRect(0, 0, W, H); }
      if (a.type === 'tcollapse') { ctx.fillStyle = 'rgba(40,140,220,0.14)'; ctx.fillRect(0, 0, W, H); }
      if (a.type === 'poison') { ctx.fillStyle = 'rgba(90,200,80,0.1)'; ctx.fillRect(0, 0, W, H); }
      if (a.type === 'firewall') { ctx.fillStyle = 'rgba(255,120,40,0.12)'; ctx.fillRect(0, 0, W, H); }
    }
    for (const a of S.areas) if (a.type === 'molo' && inR(me, a.x, a.y, a.r + PR * 0.5) && (!FLR || (me.x < FLR.split) === (a.x < FLR.split))) { // molotof: herkesi yakar (03j)
      ctx.fillStyle = 'rgba(255,110,30,' + (0.14 + 0.04 * Math.sin(S.time * 14)) + ')'; ctx.fillRect(0, 0, W, H);
    }
    if (me.st.shroud > 0) vignette('0,0,0', 0.9, 0.15);
    if (me.st.near > 0) vignette('10,12,20', 0.92, 0.1);
    if (me.st.lock > 0) { ctx.fillStyle = 'rgba(255,209,102,0.1)'; ctx.fillRect(0, 0, W, H); }
    if (me.hp < 35) vignette('255,40,60', 0.35 + 0.15 * Math.sin(S.time * 6), 0.35);
    if (me.st.blind > 0) { ctx.fillStyle = 'rgba(255,255,250,' + clamp(me.st.blind / 0.9, 0, 1) * 0.97 + ')'; ctx.fillRect(0, 0, W, H); }
    if (me.st.deaf > 0) { ctx.strokeStyle = 'rgba(154,167,199,0.35)'; ctx.lineWidth = 10; ctx.strokeRect(5, 5, W - 10, H - 10); }
  }
  if (UIS.shroudFlash > 0) { UIS.shroudFlash -= dt; ctx.fillStyle = 'rgba(0,0,0,' + clamp(UIS.shroudFlash, 0, 0.8) + ')'; ctx.fillRect(0, 0, W, H); }
  if (UIS.dmgFlash > 0) { UIS.dmgFlash -= dt; vignette('255,40,60', UIS.dmgFlash, 0.4); }
  if (UIS.healFlash > 0) { UIS.healFlash -= dt; vignette('60,240,122', UIS.healFlash, 0.4); }
  if (UIS.nukeFlash > 0) { UIS.nukeFlash -= dt * 0.8; ctx.fillStyle = 'rgba(255,230,230,' + clamp(UIS.nukeFlash, 0, 1) * 0.8 + ')'; ctx.fillRect(0, 0, W, H); }
  if (me && me.alive) for (let i = UIS.dmgDirs.length - 1; i >= 0; i--) {
    const d = UIS.dmgDirs[i]; d.t -= dt; if (d.t <= 0) { UIS.dmgDirs.splice(i, 1); continue; }
    const rel = angDiff(LOOK.yaw, Math.atan2(d.y - me.y, d.x - me.x)), r = Math.min(W, H) * 0.2;
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(rel - Math.PI / 2);
    ctx.strokeStyle = 'rgba(255,70,85,' + d.t / 1.2 + ')'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(0, 0, r, -0.28, 0.28); ctx.stroke(); ctx.restore();
  }
}
function drawCrosshair(me, v) {
  if (UIS.hit > 0) UIS.hit -= 1 / 60;
  if (UIS.hitKill > 0) UIS.hitKill -= 1 / 60;
  if (!me || !me.alive || UI.overlay) return;
  if (CAM.on && CAM.mode === 2) return; // önden kamera: nişangâh yok
  // HUD BOYUTU'ndan bağımsız: gerçek ekran pikselinde çizilir (kendi boyut ayarı var)
  const k = HUD_K, SW = W * k, SH = H * k, x = SW / 2, y = SH / 2, w = WEAPONS[curW(me)];
  ctx.save(); if (k !== 1) ctx.setTransform(HUD_DPR, 0, 0, HUD_DPR, 0, 0);
  if (me.scoped) {
    const R = Math.min(SW, SH) * 0.46;
    ctx.fillStyle = '#000';
    ctx.beginPath(); ctx.rect(0, 0, SW, SH); ctx.arc(x, y, R, 0, TAU, true); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - R, y); ctx.lineTo(x + R, y); ctx.moveTo(x, y - R); ctx.lineTo(x, y + R); ctx.stroke();
    circle(x, y, 2, PAL.red);
  } else if (me.st.ovl > 0) {
    circle(x, y, 10 + Math.sin(S.time * 20) * 2, null, '#f7f35a', 2);
  } else {
    // NİŞANGAH ayarları (08g): hareketle açılırsa aralık = isabet dağılımının ekrandaki yarıçapı (en az ayarlanan aralık)
    const X = PREF.xh, spr = Math.tan(calcSpread(me, w)) / Math.tan(GLX.fovY / 2) * (SH / 2);
    xhDraw(ctx, x, y, X, X.dy ? clamp(spr, X.gp, 110) : X.gp, HUD_DPR);
  }
  if (UIS.hit > 0) {
    ctx.strokeStyle = UIS.hitKill > 0 ? PAL.red : UIS.hitHs ? PAL.gold : '#fff'; ctx.lineWidth = 2.5;
    const a = 6, b = 13;
    ctx.beginPath(); ctx.moveTo(x - b, y - b); ctx.lineTo(x - a, y - a); ctx.moveTo(x + b, y - b); ctx.lineTo(x + a, y - a); ctx.moveTo(x - b, y + b); ctx.lineTo(x - a, y + a); ctx.moveTo(x + b, y + b); ctx.lineTo(x + a, y + a); ctx.stroke();
  }
  ctx.restore();
}
/* skor tabloları: telefonda üstteki düğme sırasının altından başlar, ekrana sığmazsa satırlar kısalır
   n satır · top: panelin üstünden ilk satıra · pad: son satırdan sonra · rh0: normal satır yüksekliği */
function sbFit(n, top, pad, rh0) {
  const y0 = IS_TOUCH ? tT(46) + 4 : 4, av = H - y0 - 4;
  const rh = Math.max(18, Math.min(rh0, Math.floor((av - top - pad) / Math.max(1, n)))), h = top + n * rh + pad;
  return { rh, h, y: Math.max(y0, H / 2 - h / 2) };
}
function drawScoreboard(me) {
  if (dmOn() && S.arena) { dmBoard(me); return; } // deathmatch: tek sıralama (08l)
  if (S.tr) { trBoard(); return; } // poligon: istatistikler ve en iyi sonuçlar (08k)
  const mt = me ? me.team : 0, w = Math.min(820, W - 40), x = W / 2 - w / 2;
  const rows = S.players.slice().sort((a, b) => (a.team === mt ? 0 : 1) - (b.team === mt ? 0 : 1) || b.kills - a.kills);
  const foot = IS_TOUCH ? '' : sbFooter(), fh = foot ? 22 : 0; // telefonda yer yok: OYUNCU AT ❚❚ menüsünde
  let F = sbFit(rows.length, 66, 24 + fh, 30); const sm = F.rh < 30; // sığmıyor: başlık da sıkışır
  if (sm) F = sbFit(rows.length, 56, 8 + fh, 30);
  const { rh, h, y } = F, ty = sm ? 18 : 22, top = sm ? 56 : 66, bh = rh - 4;
  panel(x, y, w, h, 0.94);
  const sbt = rkOn() ? 'SKOR TABLOSU · DERECELİ' : 'SKOR TABLOSU'; // dereceli maç (08n)
  txt(sbt, x + 20, y + ty, 18, rkOn() ? '#ffe27a' : PAL.white);
  { const n = specCount(); if (n) { ctx.font = 'bold 18px ' + FONT; txt('👁 ' + n + ' İZLEYİCİ', x + 34 + ctx.measureText(tl(sbt)).width, y + ty + 1, 12, '#b9c3cf'); } } // izleyici sayısı (06d)
  txt(S.score[mt] + ' — ' + S.score[1 - mt], x + w - 20, y + ty, 18, PAL.gold, 'right');
  const hd = sbHeader(mt); if (hd) txt(hd, x + w / 2 + 20, y + ty, 12, PAL.gold, 'center'); // kalan taktik mola + uzatma (08h)
  if (foot) txt(foot, x + w / 2, y + h - 16, 11, PAL.dim, 'center', 'normal'); // oyuncu atma oylaması nereden açılır
  const cols = [['AJAN', 20], ['OYUNCU', 80], ['K', w - 330], ['Ö', w - 280], ['HASAR', w - 220], ['KREDİ', w - 140], ['ULTİ', w - 60]], png = NET.mode !== 'off';
  if (png) cols.push(['PİNG', w - 400]); // çok oyunculu: gecikme (08o)
  for (const c of cols) txt(c[0], x + c[1], y + top - 16, 11, PAL.dim);
  rows.forEach((p, i) => {
    const ry = y + top + i * rh, cy = ry + bh / 2, ally = p.team === mt, ag = AGENTS[p.agent];
    ctx.fillStyle = ally ? TC.aT : TC.eT; ctx.fillRect(x + 10, ry, w - 20, bh);
    ctx.save(); ctx.globalAlpha = p.alive ? 1 : 0.45;
    circle(x + 34, cy, Math.min(11, bh / 2 - 1), ag.color); txt(ag.icon, x + 34, cy + 1, 11, '#0b1016', 'center');
    const nm = nmT(p) + (p.isBot ? ' [BOT]' : '') + (p.id === G.myId ? '  (SEN)' : ''), ttl = bh >= 22 && titleName(p.ptl), ny = ttl ? cy - 4 : cy; // unvan ismin altında (02l)
    const lw = lvBadge(x + 80, cy, p.plv, 16), nx0 = x + 80 + lw + 6 + rkBadge(x + 84 + lw, cy, p, Math.min(18, bh)); // seviye (08m) + derece rozeti (08n)
    txt(nm, nx0, ny, 13, ally ? TC.a : TC.e);
    if (ttl) txt(ttl, nx0, cy + 8, 9, 'rgba(245,196,81,0.85)', 'left', 'normal');
    { const self = p.id === G.myId, vm = self ? !!VC.stream : !!p.vm, vt = self ? VC.talking : !!p.vt && (ally || (VC.in[p.id] && VC.in[p.id].g > 0.03));
      if (vm || vt) { ctx.font = 'bold 13px ' + FONT; const nx = nx0 + ctx.measureText(tl(nm)).width + 14; drawMic(nx, ny, vt ? (ally ? TC.a : TC.e) : 'rgba(236,232,225,0.35)', vt); } }
    if (png) pingDraw(x + w - 400, cy, p);
    txt(String(p.kills), x + w - 330, cy, 13, PAL.white);
    txt(String(p.deaths), x + w - 280, cy, 13, PAL.white);
    txt(String(Math.round(p.dmg || 0)), x + w - 220, cy, 13, PAL.white);
    txt(ally ? '¤ ' + p.credits : '—', x + w - 140, cy, 13, PAL.gold);
    txt(p.ult + '/' + ag.x.pts, x + w - 60, cy, 13, p.ult >= ag.x.pts ? PAL.gold : PAL.white);
    ctx.restore();
  });
  UIS.sbBox = [y, h]; // (testler: tablo ekrana sığıyor mu)
}

/* ---------------- SES YARDIMCILARI ---------------- */
function bombBeeps(dt) {
  const sp = S.bomb;
  if (sp.state !== 'planted' || S.phase !== 'planted') return;
  UIS.beepT -= dt;
  if (UIS.beepT <= 0) {
    UIS.beepT = sp.t > 15 ? 1 : sp.t > 8 ? 0.55 : sp.t > 3 ? 0.28 : 0.12;
    AU.play('bombbeep', sp.x, sp.y, 1.4);
  }
}
function footstepSounds(dt, v) {
  for (const p of S.players) {
    if (!p.alive) continue;
    if (p.spd > RUN * 0.62) {
      p._stepT = (p._stepT || 0) - dt;
      if (p._stepT <= 0) { p._stepT = 0.33; AU.play('step', p.x, p.y, p.id === G.myId ? 0.35 : 0.9, p.id === G.myId); }
    }
  }
}

