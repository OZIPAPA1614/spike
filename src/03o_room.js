/* =====================================================================
   03o · 3B LOBİ ODASI (mantık): uzay istasyonunda kapalı bir oda — tek oyunculu (scr-sp) ve çok oyunculu (scr-lobby) lobinin
        içinde yürünür hâli. Ekranlar (kurallar) aynıdır; oda onların arkasında çalışır (UI.screen değişmez, 08w).
   · RM.on oda açık · RM.sp tek oyunculu · RM.panel kurallar ekranı açık · RM.me kendi karakterim · RM.P[id] diğerleri.
   · EŞİTLEME ({t:'rm', k}): istemci → host 'p' konumum (10 Hz, değişince) · host → herkes 's' herkesin konumu · 'q' kalkış evresi ·
     'e' emote · 'a' arcade rekoru · 'b' oda rekorları · 'g' iki kişilik arcade (host iletir). Konum göndermeyen (3B oda kapalı /
     eski tarayıcı) oyuncu kapsülde sayılır, beklenmez.
   · KALKIŞ (RM.seq.ph, host yürütür): idle → board kapsül kapısı açılır, herkes girer (en çok 25 sn; dışarıda kalan içeri ışınlanır) →
     close kapı kapanır → drift uzayda sürüklenme (en az 10 sn; ajan seçimi bu sırada, selStart) → load siyah YÜKLENİYOR ekranı →
     launchGame → sinematik giriş. selFinish, maçı hemen başlatmak yerine rmGate'e bırakır (RM.pend).
   ===================================================================== */
const RMG = { W: 1120, D: 760, H: 230, dy0: 300, dy1: 460, dh: 142, cx0: 1180, cx1: 1560, cy0: 220, cy1: 540, ch: 178 };
const RM_T = { board: 25, close: 1.8, drift: 10, after: 4, load: 1.5 }; // sn
const RM_SPD = 235;
/* engeller: kutu [x0, y0, x1, y1] · daire [x, y, r] */
const RM_BOX = [[490, 18, 630, 74], [12, 98, 78, 166], [12, 238, 78, 306], [12, 378, 78, 446], [12, 518, 78, 586], [360, 706, 760, 748], [1000, 24, 1100, 120], [1510, 300, 1560, 460]];
const RM_CIR = [[560, 392, 68], [64, 696, 30], [1058, 700, 30], [960, 60, 26]];
/* etkileşim noktaları: kurallar terminali + arcade makineleri */
const RM_USE = [{ k: 'term', x: 560, y: 100, r: 96 }, { k: 'arc', i: 0, x: 100, y: 132, r: 62 }, { k: 'arc', i: 1, x: 100, y: 272, r: 62 }, { k: 'arc', i: 2, x: 100, y: 412, r: 62 }, { k: 'arc', i: 3, x: 100, y: 552, r: 62 }];
const RM = { on: false, en: true, sp: false, scr: '', panel: false, me: null, P: {}, seq: { ph: 'idle', t0: 0 }, go: null, pend: null, selEnd: 0, door: 0, cam: 1, best: {}, full: 0, sent: '', sentT: 0, emo: 0, arc: -1, pingT: 0, n: [0, 0] };

/* ---------- durum ---------- */
function rmCan() { return RM.en && GLX.ok; }
function rmPh() { return RM.seq.ph; }
function rmT() { return (performance.now() - RM.seq.t0) / 1000; }
/* kalkış başladı (yeni oyuncu alınmaz, ayar / takas / oylama kapalı) */
function rmBusy() { return RM.on && RM.seq.ph !== 'idle'; }
/* yürünüyor mu (kurallar ekranı, ajan seçimi, arcade ya da başka pencere açık değil) */
function rmWalk() { return RM.on && !RM.panel && !G.running && (UI.screen === 'scr-lobby' || UI.screen === 'scr-sp'); }
function rmInCaps(x, y) { return x > RMG.cx0 + 4 && y > RMG.cy0 && y < RMG.cy1; }
function rmHostSide() { return RM.sp || NET.mode === 'host'; }
function rmIsAdmin(id) { return RM.sp ? id === G.myId : id === hostId(); }

/* ---------- çarpışma ---------- */
function rmRectIn(x, y, r) {
  if (x >= r && x <= RMG.W - r && y >= r && y <= RMG.D - r) return true;
  const open = RM.door > 0.55;
  if (x >= RMG.cx0 + r && x <= RMG.cx1 - r && y >= RMG.cy0 + r && y <= RMG.cy1 - r) return true;
  return open && x > RMG.W - r - 2 && x < RMG.cx0 + r + 2 && y >= RMG.dy0 + r && y <= RMG.dy1 - r;
}
function rmFree(x, y, r) {
  if (!rmRectIn(x, y, r)) return false;
  for (const b of RM_BOX) if (x > b[0] - r && x < b[2] + r && y > b[1] - r && y < b[3] + r) return false;
  for (const c of RM_CIR) if (Math.hypot(x - c[0], y - c[1]) < c[2] + r) return false;
  return true;
}
/* adım: önce tam, olmazsa eksen eksen; dairelerin kenarından kayar */
function rmStep(p, dx, dy, r) {
  let nx = p.x + dx, ny = p.y + dy;
  for (const c of RM_CIR) { const ex = nx - c[0], ey = ny - c[1], d = Math.hypot(ex, ey) || 1, m = c[2] + r + 0.5; if (d < m) { nx = c[0] + ex / d * m; ny = c[1] + ey / d * m; } }
  if (rmFree(nx, ny, r)) { p.x = nx; p.y = ny; return true; }
  if (rmFree(p.x + dx, p.y, r)) { p.x += dx; return true; }
  if (rmFree(p.x, p.y + dy, r)) { p.y += dy; return true; }
  return false;
}
/* boş bir nokta (başlangıç / kapsül yeri); i: sıra */
function rmSpot(i, caps) {
  if (caps) { const c = i % 4, q = Math.floor(i / 4) % 3; return [1236 + c * 72, 296 + q * 84]; }
  const a = i * 2.4 + 0.6, r = 128 + (i % 3) * 30; let x = 560 + Math.cos(a) * r * 1.5, y = 430 + Math.sin(a) * r;
  return rmFree(x, y, PR + 2) ? [x, y] : [560, 560];
}

/* ---------- oyuncular ---------- */
function rmMk(id, name, cos, uid) {
  const h = (parseInt(String(id).replace(/\D/g, ''), 10) || 0) + (/^rb/.test(id) ? 3 : 0); // kıyafet rengi: odaya giriş sırasına göre, her cihazda aynı
  const p = makePlayer({ id, name, team: 0, agent: AGENT_IDS[h % AGENT_IDS.length], cos, uid });
  p.rm = 1; p.ai = null; p.ang = -Math.PI / 2; p.tx = p.x; p.ty = p.y; p.ta = p.ang; p.arc = -1; p._cs = JSON.stringify(cos || 0);
  return p;
}
/* lobideki herkes (izleyiciler dahil): { id, name, cos, uid } */
function rmRoster() {
  if (RM.sp) return [{ id: G.myId, name: playerNameRm(), cos: SHOP.cos() }].concat(RM.bots || []);
  const L = NET.lobby; return L ? L.players.filter(p => !p.bot).concat(L.specs || []) : [];
}
function playerNameRm() { return FR.nick || ($('inName').value || '').trim().slice(0, 16) || 'Ajan'; }
function rmSyncRoster() {
  const L = rmRoster(), seen = {};
  L.forEach((q, i) => {
    seen[q.id] = 1; const mine = q.id === G.myId, cs = JSON.stringify(q.cos || 0);
    let p = mine ? RM.me : RM.P[q.id];
    if (!p || p.id !== q.id) { // yeni gelen (göçten sonra kendi kimliğim de değişebilir)
      const o = mine && RM.me; p = rmMk(q.id, q.name, q.cos, q.uid);
      if (o) { p.x = o.x; p.y = o.y; p.ang = o.ang; } else if (mine || q.rb) { const s = rmSpot(mine ? (RM.sp ? 0 : i) : i, false); p.x = s[0]; p.y = s[1]; if (mine) p.ang = LOOK.yaw; }
      if (mine) RM.me = p; else RM.P[q.id] = p;
      p.rb = !!q.rb; if (q.rb) p.got = 1;
    }
    p.name = q.name; if (p._cs !== cs) { p._cs = cs; const c = cosClean(q.cos); p.wsk = c.ws; p.csk = c.cs; p.swt = c.sw; p.ct = c.ct; }
  });
  for (const id in RM.P) if (!seen[id]) delete RM.P[id];
}
/* tek oyunculu: odada gezen dört bot (yalnızca görüntü; kadro buildRoster'da kurulur) */
function rmMkBots() { const n = shuffle(BOT_NAMES.slice()); RM.bots = [0, 1, 2, 3].map(i => ({ id: 'rb' + i, name: n[i], cos: cosRandomBot(), rb: 1 })); }
const RM_WAY = [[130, 132], [130, 272], [130, 412], [130, 552], [470, 150], [650, 150], [420, 640], [560, 650], [700, 640], [960, 420], [960, 560], [840, 200], [330, 300], [330, 520], [780, 420]];
function rmBotTick(p, dt) {
  const ph = rmPh(), go = ph === 'board';
  if (go && rmInCaps(p.x, p.y)) { const i = +p.id.slice(2), s = rmSpot(i + 1, true); rmBotGo(p, s[0], s[1], dt, 1); return; }
  if (ph === 'close' || ph === 'drift' || ph === 'load') { p.spd = 0; return; }
  if (go) { const al = p.x > 860 && Math.abs(p.y - 380) < 46; rmBotGo(p, al ? RMG.cx0 + 70 : RMG.W - 160, 380, dt, 1); return; } // önce kapının hizası
  p.bw = (p.bw || 0) - dt;
  if (!p.bt || p.bw < -9) { p.bt = pick(RM_WAY); p.bw = 0; }
  if (rmBotGo(p, p.bt[0], p.bt[1], dt, 0.62)) { if (p.bw <= 0 && !p.bs) { p.bs = 1; p.bw = rand(1.5, 6); if (p.bt[0] < 200) p.ta = Math.PI; } else if (p.bs && p.bw <= 0) { p.bs = 0; p.bt = null; if (Math.random() < 0.2) p._emo = { e: randi(0, EMOTES.length - 1), t: EMOTE_TIME }; } }
}
function rmBotGo(p, x, y, dt, k) {
  const d = Math.hypot(x - p.x, y - p.y); if (d < 14) { p.spd = 0; return true; }
  p.ta = Math.atan2(y - p.y, x - p.x); const s = Math.min(d, RM_SPD * k * dt), ox = p.x, oy = p.y;
  rmStep(p, Math.cos(p.ta) * s, Math.sin(p.ta) * s, PR); p.spd = RM_SPD * k;
  if (Math.hypot(p.x - ox, p.y - oy) < s * 0.3) { p.stk = (p.stk || 0) + dt; rmStep(p, Math.cos(p.ta + 1.35) * s, Math.sin(p.ta + 1.35) * s, PR); if (p.stk > 2.5) { p.bt = null; p.stk = 0; } } else p.stk = 0;
  return false;
}

/* ---------- kalkış (host / tek oyunculu) ---------- */
/* selStart'ın yerine: 3B oda açıksa önce kapsül */
function rmStart(players, cfg) {
  if (NET.mode === 'client') return; // kalkışı yalnızca oda admini başlatır
  if (!RM.on || !rmCan() || !rmHostSide()) { selStart(players, cfg); return; }
  if (RM.seq.ph !== 'idle') return;
  RM.go = { sp: RM.sp ? players : null, cfg: Object.assign({}, cfg) }; RM.pend = null; RM.selEnd = 0;
  if (NET.lobby) NET.lobby.autoAt = 0;
  rmPhase('board');
  if (NET.mode === 'host') { broadcastLobby(); try { PUB.beat(); } catch (e) { } }
}
function rmCancel() {
  if (!rmHostSide() || RM.seq.ph !== 'board') return;
  RM.go = null; rmPhase('idle'); if (NET.mode === 'host') { broadcastLobby(); try { PUB.beat(); } catch (e) { } }
}
/* kalkış yarıda kaldı (host değişti): yalnızca bu cihazda sıfırla */
function rmReset() { if (RM.seq.ph !== 'idle') { RM.seq = { ph: 'idle', t0: performance.now() }; rmOnPhase('idle'); } }
function rmPhase(ph) { RM.seq = { ph, t0: performance.now() }; rmOnPhase(ph); rmCastSeq(); }
function rmCastSeq() { if (NET.mode === 'host') broadcast({ t: 'rm', k: 'q', ph: RM.seq.ph, el: r2(rmT()), n: RM.n, s: RM.pend ? 1 : 0 }); RM.castT = performance.now(); }
/* kapsülde kaç kişi var: [içeride, toplam] (konum göndermeyen beklenmez) */
function rmCount() {
  const now = performance.now(); let n = 0, t = 0;
  for (const q of rmRoster()) {
    const p = q.id === G.myId ? RM.me : RM.P[q.id]; if (!p) continue;
    if (q.id !== G.myId && !p.rb && (!p.got || now - p.got > 4000)) continue;
    t++; if (rmInCaps(p.x, p.y)) n++;
  }
  return [n, t];
}
/* 100 ms'de bir (sekme arka plandayken de) */
function rmTick() {
  if (!RM.on) return;
  if (!G.running) rmNet();
  if (!rmHostSide()) return;
  if (RM.seq.ph === 'idle') { if (NET.mode === 'host' && performance.now() - (RM.castT || 0) > 3000) { rmCastSeq(); broadcast({ t: 'rm', k: 'b', b: RM.best }); } return; } // yeni gelen de evreyi ve rekorları bilsin
  const t = rmT(), ph = RM.seq.ph;
  if (ph === 'board') {
    const n = rmCount(); if (n.join() !== RM.n.join()) { RM.n = n; rmCastSeq(); }
    if ((t > 2 && n[0] >= n[1]) || t > RM_T.board) rmPhase('close');
  } else if (ph === 'close') {
    if (t > RM_T.close) {
      rmPhase('drift'); const g = RM.go; RM.go = null; if (!g) { rmPhase('idle'); return; }
      selStart(g.sp || NET.lobby.players.filter(p => !p.bot), g.cfg); // ajan seçimi sürüklenirken; bitince rmGate
    }
  } else if (ph === 'drift') {
    if (RM.pend && t > RM_T.drift && (!RM.pend.sel || performance.now() - RM.selEnd > RM_T.after * 1000)) rmPhase('load');
    else if (RM.pend && RM.skip) rmPhase('load');
  } else if (ph === 'load' && t > RM_T.load && RM.pend) {
    const g = RM.pend; RM.pend = null; RM.skip = false;
    for (const id in NET.conns) NET.conns[id]._last = performance.now() + 20000;
    launchGame(rmFixRoster(g.roster), g.cfg);
  }
  if (performance.now() - (RM.castT || 0) > 1000) rmCastSeq();
}
/* sürüklenirken ayrılanın yerine bot (kadro ajan seçiminin sonunda kurulmuştu) */
function rmFixRoster(L) { if (NET.mode === 'host') for (const r of L) if (!r.bot && r.id !== hostId() && !NET.conns[r.id]) { r.bot = true; r.cos = cosRandomBot(); delete r.uid; } return L; }
/* selFinish: kadro hazır — kapsüldeysek maç sürüklenme bitince başlar (true = bekletildi) */
function rmGate(roster, cfg) {
  if (!RM.on || !rmHostSide() || RM.seq.ph !== 'drift') return false;
  RM.pend = { roster, cfg, sel: UI.screen === 'scr-select' }; RM.selEnd = performance.now();
  rmSelDone(); rmCastSeq(); return true;
}

/* ---------- ağ ---------- */
function rmSelf() { const p = RM.me; return [Math.round(p.x), Math.round(p.y), r2(p.ang), Math.round(p.jz || 0), p.spd > 20 ? 1 : 0, RM.arc]; }
function rmNet() {
  if (RM.sp || !RM.me || NET.mode === 'off') return;
  const now = performance.now(), me = rmSelf(), s = me.join();
  if (NET.mode === 'client') { if (NET.conn && (s !== RM.sent || now - RM.sentT > 1000)) { RM.sent = s; RM.sentT = now; netSend(NET.conn, { t: 'rm', k: 'p', p: me }); } return; }
  // host: yalnızca değişenler, ~2 sn'de bir tam
  const full = now - RM.full > 2000, o = {}; let any = false; if (full) RM.full = now;
  const put = (id, a) => { const k = a.join(); if (full || RM.lastS[id] !== k) { RM.lastS[id] = k; o[id] = a; any = true; } };
  put(G.myId, me); for (const id in RM.P) { const p = RM.P[id]; if (p.got && p.na) put(id, p.na); }
  if (any) broadcast({ t: 'rm', k: 's', p: o });
}
function rmNum(v, a, b) { v = +v; return isFinite(v) ? clamp(v, a, b) : a; }
function rmPos(id, a) {
  const p = RM.P[id]; if (!p || p.rb || !Array.isArray(a)) return;
  const x = rmNum(a[0], 0, RMG.cx1), y = rmNum(a[1], 0, RMG.D), first = !p.got;
  p.tx = x; p.ty = y; p.ta = rmNum(a[2], -99, 99); p.tz = rmNum(a[3], 0, 90); p.mv = a[4] ? 1 : 0; p.arc = clamp(a[5] | 0, -1, 9); p.got = performance.now(); p.na = [Math.round(x), Math.round(y), r2(p.ta), Math.round(p.tz), p.mv, p.arc];
  if (first || Math.hypot(x - p.x, y - p.y) > 260) { p.x = x; p.y = y; p.ang = p.ta; }
}
/* host: istemciden */
function rmHostRecv(conn, d) {
  const id = conn._pid; if (!id || G.running || !NET.lobby) return;
  const now = performance.now(); if (now - (conn._rmT || 0) > 1000) { conn._rmT = now; conn._rmN = 0; } if (++conn._rmN > 60) return;
  if (d.k === 'p') { if (!RM.P[id]) rmSyncRoster(); rmPos(id, d.p); }
  else if (d.k === 'e') { const e = clamp(d.e | 0, 0, EMOTES.length - 1); rmEmoteShow(id, e); for (const o in NET.conns) if (o !== id) netSend(NET.conns[o], { t: 'rm', k: 'e', id, e }); }
  else if (d.k === 'a') rmScore(id, d.g | 0, d.s | 0);
  else if (d.k === 'g') { const to = String(d.to || '').slice(0, 12), m = arcNetClean(d.m); if (!m) return; if (to === hostId()) arcNet(id, m); else if (NET.conns[to]) netSend(NET.conns[to], { t: 'rm', k: 'g', id, m }); }
}
/* istemci: host'tan */
function rmRecv(d) {
  if (d.k === 'q') {
    const ph = ['idle', 'board', 'close', 'drift', 'load'].includes(d.ph) ? d.ph : 'idle', ch = ph !== RM.seq.ph; if (ch && !RM.on && ph !== 'idle') { if (!G.running && ph === 'board') uiToast('Kapsül kalkıyor — maç birazdan başlayacak'); }
    RM.seq = { ph, t0: performance.now() - rmNum(d.el, 0, 600) * 1000 }; if (Array.isArray(d.n)) RM.n = [d.n[0] | 0, d.n[1] | 0];
    if (ch) rmOnPhase(ph);
    if (d.s && ph === 'drift') rmSelDone();
  } else if (d.k === 's' && d.p && typeof d.p === 'object') { for (const id in d.p) if (id !== G.myId) rmPos(id, d.p[id]); }
  else if (d.k === 'e') rmEmoteShow(String(d.id), clamp(d.e | 0, 0, EMOTES.length - 1));
  else if (d.k === 'b' && d.b && typeof d.b === 'object') { RM.best = {}; for (const g in d.b) if (d.b[g]) RM.best[g | 0] = { n: String(d.b[g].n || '').slice(0, 16), s: d.b[g].s | 0 }; }
  else if (d.k === 'g') { const m = arcNetClean(d.m); if (m) arcNet(String(d.id).slice(0, 12), m); }
}
function rmSend(o, to) {
  if (RM.sp || NET.mode === 'off') return;
  if (NET.mode === 'client') netSend(NET.conn, Object.assign({ t: 'rm' }, o, to ? { to } : {}));
  else if (o.k === 'e') broadcast({ t: 'rm', k: 'e', id: G.myId, e: o.e });
  else if (o.k === 'a') rmScore(G.myId, o.g, o.s);
  else if (o.k === 'g' && NET.conns[to]) netSend(NET.conns[to], { t: 'rm', k: 'g', id: G.myId, m: o.m });
}
/* emote */
function rmEmoteShow(id, e) { const p = id === G.myId ? RM.me : RM.P[id]; if (p) p._emo = { e, t: EMOTE_TIME }; }
function rmEmote(i) { if (!RM.me || (RM.me._emo && RM.me._emo.t > EMOTE_TIME - 0.5)) return; rmEmoteShow(G.myId, i); rmSend({ k: 'e', e: i }); }
/* oda rekorları (host tutar) */
function rmScore(id, g, s) {
  if (g < 0 || g > 9 || !(s > 0) || s > 1e7 || NET.mode !== 'host') return;
  const p = rmRoster().find(q => q.id === id); if (!p || (RM.best[g] && RM.best[g].s >= s)) return;
  RM.best[g] = { n: p.name, s }; broadcast({ t: 'rm', k: 'b', b: RM.best });
}
/* her kare: kendi hareketim + diğerlerinin yumuşatılması */
function rmMove(dt) {
  const me = RM.me; if (!me) return;
  const ph = rmPh(), want = ph === 'board' || ph === 'close' && rmT() < 0.1 ? 1 : 0;
  RM.door = clamp(RM.door + (want ? dt / 1.2 : -dt / 0.9), 0, 1);
  const inp = rmInput(), l = Math.hypot(inp.f, inp.r), k = l > 1 ? 1 / l : 1, sp = (inp.walk ? 0.5 : 1) * RM_SPD;
  const ca = Math.cos(LOOK.yaw), sa = Math.sin(LOOK.yaw), vx = (ca * inp.f - sa * inp.r) * k * sp, vy = (sa * inp.f + ca * inp.r) * k * sp;
  me.ang = LOOK.yaw; me.pitch = LOOK.pitch; me.spd = Math.hypot(vx, vy);
  if (me.spd > 1) { const n = Math.max(1, Math.ceil(me.spd * dt / 8)); for (let i = 0; i < n; i++) rmStep(me, vx * dt / n, vy * dt / n, PR); }
  if (ph === 'drift' || ph === 'load') me.tzf = 7 + Math.sin(performance.now() / 900) * 4; else me.tzf = 0; // yerçekimi yok: hafifçe süzülür
  if (me.tzf) { me.jvz = 0; me.jz += (me.tzf - me.jz) * Math.min(1, dt * 1.5); }
  else if (me.jz > 0 || me.jvz > 0) { me.jvz -= GRAV * dt; me.jz += me.jvz * dt; if (me.jz <= 0) { me.jz = 0; me.jvz = 0; } }
  let i = 0;
  for (const id in RM.P) {
    const p = RM.P[id]; i++;
    if (p.rb) { rmBotTick(p, dt); p.ang += angDiff(p.ang, p.ta) * Math.min(1, dt * 7); p.jz = me.tzf ? (p.jz || 0) + (7 + Math.sin(performance.now() / 900 + i * 1.7) * 4 - (p.jz || 0)) * Math.min(1, dt * 1.5) : 0; }
    else if (p.got) { const q = Math.min(1, dt * 11), ox = p.x, oy = p.y; p.x += (p.tx - p.x) * q; p.y += (p.ty - p.y) * q; p.ang += angDiff(p.ang, p.ta) * q; p.jz = (p.jz || 0) + ((p.tz || 0) - (p.jz || 0)) * q; p.spd = p.mv ? RM_SPD : Math.min(RM_SPD, Math.hypot(p.x - ox, p.y - oy) / Math.max(dt, 1e-3) * 0.5); }
  }
  for (const p of [me].concat(Object.values(RM.P))) if (p._emo) { p._emo.t -= dt; if (p._emo.t <= 0) p._emo = null; }
}
function rmJump() { const p = RM.me; if (p && p.jz <= 0 && !p.tzf) { p.jvz = JUMP_V; p.jz = 0.01; } }
/* baktığım / yanımdaki etkileşim: terminal, arcade, oyuncu */
function rmNear() {
  const me = RM.me; if (!me || rmPh() !== 'idle') return null;
  let b = null, bd = 1e9; const f = (x, y) => Math.abs(angDiff(LOOK.yaw, Math.atan2(y - me.y, x - me.x)));
  for (const u of RM_USE) { const d = Math.hypot(u.x - me.x, u.y - me.y); if (d < u.r && d < bd) { b = u; bd = d; } }
  if (b) return b;
  if (!RM.sp) for (const id in RM.P) { const p = RM.P[id], d = Math.hypot(p.x - me.x, p.y - me.y); if (p.got && d < 110 && d < bd && f(p.x, p.y) < 0.6) { b = { k: 'pl', id }; bd = d; } }
  return b;
}
setInterval(() => { try { rmTick(); } catch (e) { console.error(e); } }, 100);
/* sesli sohbet (02d gainFor): odada yöne göre sağ / sol, uzaktan en az %55 — herkes duyulur */
function rmGain(id) {
  const me = RM.me, p = RM.P[id]; if (!me || !p || !p.got) return [1, 0];
  const d = Math.hypot(p.x - me.x, p.y - me.y); return [clamp(1.1 - d / 1600, 0.55, 1), d > 40 ? Math.sin(angDiff(LOOK.yaw, Math.atan2(p.y - me.y, p.x - me.x))) * 0.6 : 0];
}
