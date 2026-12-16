/* =====================================================================
   07r · MAÇ TEKRARI (kayıt + oynatma + arayüz)
   KAYIT: her cihaz oynadığı (ya da izlediği) maçı 10 Hz'de kaydeder — kcRecord'dan çağrılır (host: simülasyon, istemci: anlık
     görüntü). Oyuncu başına 8 × Int16 (konum, yükseklik, bakış, durum bayrakları + yuva, can / zırh, silahlar), dünya yalnızca
     değişince (W: evre, skor, bomba, dumanlar, taretler, duvarlar, cesetler, arena, öldürme / ölüm), olaylar (E) ve atışlar (Int16).
     ~2 KB/sn; maç bitince gzip ile sıkıştırılıp IndexedDB'ye (`nova_rp`, son 3 maç) yazılır, kimliği maç geçmişi kaydıyla aynıdır.
     Parkur, serbest, poligon, eğitim kaydedilmez; 45 dakikadan uzun maçın gerisi alınmaz.
   OYNATMA: gerçek oyun çizimiyle — kayıttan kurulan ayrı bir S durumu, izleyici kamerasıyla (08j: oyuncu takibi / serbest kamera).
     Zaman çizelgesi (rauntlar, öldürmelerin ve ölümlerin işaretli), ±10 sn, 0,5× / 1× / 2× / 4×. Maç sonu ekranından açılınca canlı
     maç (ağ, host'un yayını) arkada sürer: RP.live saklanır, rpSwap ile kısa süre geri takılır.
   Klavye: BOŞLUK / K duraklat · ← → 5 sn · ↑ ↓ hız · E / Q oyuncu · F serbest kamera · ESC çık. Kol: ✕ duraklat, L2 / R2 10 sn,
     ↑ ↓ hız, L1 / R1 oyuncu, △ serbest kamera, OPTIONS / ○ çık.
   ===================================================================== */
const RR_DT = 0.1, RR_F = 8, RR_CH = 300, RR_MAX = 2700, RR_KEEP = 3, RR_SH = 8;
const RR_EV = { kill: 1, plant: 1, rend: 1, round: 1, go: 1, fx: 1, snd: 1, ult: 1, nt: 1, sw: 1, reboot: 1, emo: 1, gg: 1, camx: 1, over: 1 };
const RR = { r: null, hid: null, last: null };
const RP = { on: false, R: null, t: 0, rate: 1, play: false, fi: 0, wi: 0, ei: 0, si: 0, live: null, stash: null, back: '', idx: new Map(), busy: false, my0: 'h', mode0: '', uiT: 0 };
function rrOk(m) { return m !== 'pk' && m !== 'fr' && m !== 'tr' && m !== 'tu' && m !== 'gv'; }

/* ---------------- KAYIT ---------------- */
/* maç başı (08_ui uiStartGame) */
function rrStart() {
  if (RP.on || !S || !S.cfg) return;
  RR.hid = null;
  if (!rrOk(modeOf(S.cfg.mode)) || S.cfg.tn) { RR.r = null; return; } // turnuva maçları kaydedilmez (03n)
  const o = RR.r;
  if (o && !o.done && S.cfg.mid && o.mid === S.cfg.mid) { o.s = S; return; } // aynı maça geri dönüldü: kayıt sürer
  const C = S.cfg, c = {}; for (const k of ['mode', 'map', 'tod', 'os', 'rounds', 'teamSize', 'diff', 'ff']) if (C[k] !== undefined) c[k] = C[k];
  RR.r = { s: S, mid: C.mid || '', cfg: c, d: Date.now(), me: G.myId, C: Math.min(16, S.players.length + 1), ids: [], col: new Map(), ro: [], n: 0, ft: [], fr: [], W: [], E: [], sT: [], sV: [], sig: {}, pe: 0, t0: S.time, last: -1, done: false };
  for (const p of S.players) rrCol(RR.r, p);
}
function rrCol(R, p) {
  let c = R.col.get(p.id); if (c !== undefined) return c;
  c = R.ids.length; if (c >= R.C) return -1;
  R.col.set(p.id, c); R.ids.push(p.id);
  R.ro.push({ id: p.id, name: String(p.name).replace(/ \(BOT\)$/, ''), team: p.team, agent: p.agent, bot: !!p.isBot, cos: { sw: p.swt, ws: p.wsk, cs: p.csk, kf: p.kfx, cd: p.pcd, tl: p.ptl, sp: p.psp, lv: p.plv, ct: p.ct } });
  return c;
}
const _rrA = a => Math.round((((a || 0) + Math.PI) % TAU + TAU) % TAU * 10000 - 31416); // −π..π → Int16
/* her kayıt anında (07k kcRecord) */
function rrTick() {
  const R = RR.r; if (!R || R.done || RP.on || R.s !== S || S.phase === 'over') return;
  const t = S.time - R.t0; if (t < R.last || t > RR_MAX) return; // saat geri gitti / çok uzun
  if (R.last >= 0 && t - R.last < RR_DT - 1e-3) return;
  R.last = t;
  const k = R.n % RR_CH; if (!k) R.fr.push(new Int16Array(RR_CH * R.C * RR_F));
  const B = R.fr[R.fr.length - 1], o = k * R.C * RR_F;
  for (const p of S.players) {
    const c = rrCol(R, p); if (c < 0) continue; const i = o + c * RR_F;
    B[i] = Math.round(p.x); B[i + 1] = Math.round(p.y); B[i + 2] = Math.round(p.jz || 0); B[i + 3] = _rrA(p.ang); B[i + 4] = Math.round((p.pitch || 0) * 10000);
    B[i + 5] = 1 | (p.alive ? 2 : 0) | (p.crouch ? 4 : 0) | (p.scoped ? 8 : 0) | (p.hasBomb ? 16 : 0) | ((p.slot & 7) << 5) | (p.prot > S.time ? 256 : 0);
    B[i + 6] = clamp(Math.ceil(p.hp || 0), 0, 127) | (clamp(Math.ceil(p.armor || 0), 0, 127) << 7); B[i + 7] = (KC_WI[p.primary] || 0) | ((KC_WI[p.secondary] || 0) << 6);
  }
  R.ft.push(Math.round(t * 1000)); R.n++;
  rrWorld(R, t);
}
function rrWorld(R, t) {
  const out = {}; let n = 0, put = (k, sig, v) => { if (R.sig[k] !== sig) { R.sig[k] = sig; out[k] = v(); n++; } };
  const pe = t + S.phaseT; if (Math.abs(pe - R.pe) > 2) { R.sig.ph = null; } // süre değişti (mola vb.)
  put('ph', S.phase + S.round, () => { R.pe = pe; return [S.phase, S.round, r1(Math.min(pe, 1e6)), S.ot | 0, S.gold ? 1 : 0]; });
  put('sc', S.score.join() + (S.swapped ? 's' : '') + S.matchWinner, () => [S.score.slice(), S.swapped ? 1 : 0, S.matchWinner]);
  const B = S.bomb; if (B) put('bo', [B.state, B.carrier, B.state === 'carried' ? 0 : (B.x | 0) + ',' + (B.y | 0), B.site, B.defuser].join(), () => [B.state, B.carrier, Math.round(B.x), Math.round(B.y), B.site, r1(t + (B.t || 0)), B.defuser]);
  put('ar', S.areas.map(a => a.id).join(), () => S.areas.map(a => [a.id, a.type, Math.round(a.x), Math.round(a.y), a.r, r1(t + a.t), a.dur, a.team, a.owner, a.pts, a.pr]));
  put('dp', S.deps.map(d => d.id + (d.hp > 0 ? 'c' : 'x') + Math.round((d.ang || 0) * 3)).join(), () => S.deps.map(d => ({ id: d.id, type: d.type, x: Math.round(d.x), y: Math.round(d.y), team: d.team, owner: d.owner, hp: Math.ceil(d.hp || 0), hr: d.hr, ang: r2(d.ang || 0), aim: r2(d.aim || 0), arm: 1, trig: 0, wind: 0, r: d.r || 0 })));
  put('tw', S.twalls.map(w => w.id).join(), () => S.twalls.map(w => [w.id, w.tiles]));
  put('cp', S.corpses.map(c => c.id + (c.x | 0)).join(), () => S.corpses.map(c => [c.id, Math.round(c.x), Math.round(c.y), c.team]));
  put('k', S.players.map(p => p.kills + '/' + p.deaths).join(), () => S.players.map(p => [p.id, p.kills | 0, p.deaths | 0, Math.round(p.dmg || 0), p.ggL !== undefined ? p.ggL : p.gl | 0]));
  if (SHP) put('gl', S.gl ? S.gl.join() : '', () => S.gl ? S.gl.slice() : []); // vitrin camları (01g)
  put('cb', S.cb | 0, () => S.cb | 0); put('td', S.cfg.tod | 0, () => S.cfg.tod | 0); // kırık kameralar · akşam modu (maç içinde değişebilir)
  if (S.arena) { const A = S.arena; put('am', [A.sc.map(v => v | 0), A.zi, A.own, A.win, A.kl].join(), () => ({ m: A.m, sc: A.sc.map(r1), z: A.z, zi: A.zi, ze: r1(t + (A.zt || 0)), own: A.own, win: A.win, kl: A.kl || 0, rk: A.rk || 0 })); }
  if (n) R.W.push([Math.round(t * 1000), out]);
}
/* her olay (07c handleEvent başı) */
function rrEvent(ev) {
  const R = RR.r; if (!R || R.done || R.s !== S || R.last < 0) return;
  const t = Math.round((S.time - R.t0) * 1000); if (t > RR_MAX * 1000) return;
  if (ev.k === 'sh') {
    const c = R.col.get(ev.id); if (c === undefined || R.sT.length > 40000) return;
    R.sT.push(t); R.sV.push(c, KC_WI[ev.w] || 0, Math.round(ev.x), Math.round(ev.y), Math.round(ev.z || 52), Math.round(ev.x2), Math.round(ev.y2), Math.round(ev.z2 === undefined ? 40 : ev.z2)); return;
  }
  if (!RR_EV[ev.k] || R.E.length > 30000) return;
  if (ev.k === 'kill') { R.E.push([t, { k: 'kill', a: ev.a, v: ev.v, w: ev.w, hs: ev.hs ? 1 : 0, wb: ev.wb ? 1 : 0, x: ev.x, y: ev.y }]); return; }
  R.E.push([t, Object.assign({}, ev)]);
}
/* maç bitti (08_ui, maç sonu ekranı kurulunca): kayıt kapanır, belleğe + IndexedDB'ye */
function rrFinish() {
  const R = RR.r; if (!R || R.done || R.n < 20) { rpEndBtn(); return null; }
  R.done = true; R.s = null;
  const rec = { v: 1, id: RR.hid || 'm' + R.d.toString(36), d: R.d, cfg: R.cfg, me: R.me, C: R.C, ids: R.ids, ro: R.ro, n: R.n, dur: R.ft[R.n - 1] / 1000, wt: KC_W.slice(), W: R.W, E: R.E,
    mp: (MAPS[R.cfg.map] || {}).name || '', sc: S ? S.score.slice() : [0, 0], ft: new Uint32Array(R.ft), fr: new Int16Array(R.n * R.C * RR_F), sT: new Uint32Array(R.sT), sV: new Int16Array(R.sV) };
  R.fr.forEach((c, i) => { const a = i * RR_CH * R.C * RR_F, m = rec.fr.length - a; rec.fr.set(m < c.length ? c.subarray(0, m) : c, a); });
  R.fr = []; R.W = []; R.E = []; R.sV = []; R.sT = []; R.ft = [];
  RR.last = rec; rpEndBtn();
  if (RR.hid) rpSave(rec).catch(() => { }); // izleyicinin kaydı yalnızca bellekte (geçmişte satırı yok)
  return rec;
}

/* ---------------- SAKLAMA (IndexedDB) ---------------- */
function rpDb() {
  return RP._db || (RP._db = new Promise((res, rej) => {
    let q; try { q = indexedDB.open('nova_rp', 1); } catch (e) { rej(e); return; }
    q.onupgradeneeded = () => { q.result.createObjectStore('i', { keyPath: 'id' }); q.result.createObjectStore('b', { keyPath: 'id' }); };
    q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error);
  }));
}
const _rq = q => new Promise((res, rej) => { q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
async function _gz(buf, dir) {
  const C = dir > 0 ? window.CompressionStream : window.DecompressionStream; if (!C) return null;
  return await new Response(new Blob([buf]).stream().pipeThrough(new C('gzip'))).arrayBuffer();
}
function rpPack(R) { // [başlık uzunluğu][JSON][ft][fr][sT][sV] (4 bayta hizalı)
  const H = {}; for (const k in R) if (!(R[k] && R[k].buffer)) H[k] = R[k]; H.nS = R.sT.length;
  const h = new TextEncoder().encode(JSON.stringify(H)), pad = n => (n + 3) & ~3, hb = pad(h.length);
  const out = new ArrayBuffer(4 + hb + R.ft.byteLength + pad(R.fr.byteLength) + R.sT.byteLength + pad(R.sV.byteLength)), u = new Uint8Array(out); new DataView(out).setUint32(0, h.length, true);
  u.set(h, 4); let o = 4 + hb; for (const a of [R.ft, R.fr, R.sT, R.sV]) { u.set(new Uint8Array(a.buffer, a.byteOffset, a.byteLength), o); o += pad(a.byteLength); }
  return out;
}
function rpUnpack(b) {
  const hl = new DataView(b).getUint32(0, true), pad = n => (n + 3) & ~3, R = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, hl))); let o = 4 + pad(hl);
  const T = (C, n) => { const a = new C(b, o, n); o += pad(a.byteLength); return a; };
  R.ft = T(Uint32Array, R.n); R.fr = T(Int16Array, R.n * R.C * RR_F); R.sT = T(Uint32Array, R.nS); R.sV = T(Int16Array, R.nS * RR_SH); return R;
}
async function rpSave(R) {
  const raw = rpPack(R), z = await _gz(raw, 1).catch(() => null), buf = z || raw, db = await rpDb();
  const all = (await _rq(db.transaction('i').objectStore('i').getAll())).sort((a, b) => b.d - a.d);
  const tx = db.transaction(['i', 'b'], 'readwrite'), m = { id: R.id, d: R.d, sz: buf.byteLength, z: z ? 1 : 0, dur: Math.round(R.dur) };
  for (const o of all.slice(RR_KEEP - 1)) { tx.objectStore('i').delete(o.id); tx.objectStore('b').delete(o.id); RP.idx.delete(o.id); }
  tx.objectStore('b').put({ id: R.id, buf }); tx.objectStore('i').put(m);
  await new Promise((res, rej) => { tx.oncomplete = res; tx.onerror = tx.onabort = () => rej(tx.error); });
  RP.idx.set(R.id, m);
}
async function rpIdxLoad() { try { const db = await rpDb(); for (const m of await _rq(db.transaction('i').objectStore('i').getAll())) RP.idx.set(m.id, m); } catch (e) { } }
async function rpLoad(id) {
  if (RR.last && RR.last.id === id) return RR.last;
  const db = await rpDb(), b = await _rq(db.transaction('b').objectStore('b').get(id)); if (!b) return null;
  const m = RP.idx.get(id); return rpUnpack(m && m.z ? await _gz(b.buf, -1) : b.buf);
}

/* ---------------- OYNATMA ---------------- */
async function rpOpen(id, back) {
  if (RP.on || RP.busy) return; RP.busy = true;
  let R = null; try { R = await rpLoad(id); } catch (e) { }
  RP.busy = false;
  if (!R || R.v !== 1) { uiToast('Bu maçın tekrarı artık bu cihazda yok', true); return; }
  rpStart(R, back);
}
function rpStart(R, back) {
  if (RP.on) return;
  RP.live = G.running && S ? { S, myId: G.myId, mode: G.mode, cfg: G.cfg, spec: G.spec } : null; RP.my0 = G.myId; RP.mode0 = G.mode; RP.back = back || 'scr-prog';
  const c = Object.assign({}, R.cfg); if (CUR_MAP !== c.map || PKMAP) loadMap(c.map);
  RP.on = true; RP.R = R; RP.rate = 1; RP.play = true;
  G.mode = 'rp'; G.myId = '__rp'; G.cfg = c; G.running = true; G.paused = false;
  S = newState(c); for (const r of R.ro) { const p = makePlayer(r); p.ctrl = 'remote'; p.ai = null; p.isBot = !!r.bot; S.players.push(p); S.pmap[p.id] = p; }
  if (c.mode === 'dm') dmTeams(S.players); S.known = S.players.map(() => ({})); S.heal = (MAPDATA.heal || []).map(h => ({ id: h.id, x: h.x, y: h.y, cd: 0 })); S.rb = (MAPDATA.reboot || []).map(() => ({ cd: 0 }));
  closeBuy(); $('end').classList.add('hidden'); uiShow(null); CINE.on = false; document.body.classList.remove('cine', 'ovl'); document.body.classList.add('ingame', 'spec', 'rp');
  UI.overlay = false; UI.board = false; SPEC.free = false; SPEC.deadT = 0; G.spec = S.pmap[R.me] ? R.me : null;
  AU.init(); AU.resume(); kcReset(); rpClearFx(); rpSeek(0);
  $('touch').classList.toggle('hidden', !IS_TOUCH); tbApplyMode(); $('rpBar').classList.remove('hidden'); rpMarks(); rpUi(true);
  unlockPointer(); syncCursor(); if (IS_TOUCH) enterFullscreen();
}
function rpClearFx() {
  FX.length = 0; UIS.feed.length = 0; UIS.msgs.length = 0; UIS.banner = null; UIS.ultFeed.length = 0; UIS.pings.length = 0; UIS.dmgNums.length = 0; UIS.chat.length = 0; kfxClear();
  VM.kick = 0; VM.flash = 0; VM.swing = 0; VM.lastW = null; if (S) for (const p of S.players) { p._sw = 0; p._emo = null; }
}
function rpStop() {
  if (!RP.on) return; const L = RP.live; RP.on = false; RP.live = null; RP.play = false; RP.R = null;
  $('rpBar').classList.add('hidden'); rpClearFx(); kcReset(); SPEC.free = false; UI.board = false; document.body.classList.remove('rp', 'spec', 'needlock'); unlockPointer(); tgrid.fill(0);
  if (L) { // canlı maçın sonu ekranına dön
    S = L.S; G.myId = L.myId; G.mode = L.mode; G.cfg = L.cfg; G.spec = L.spec; setMatchRounds(S.cfg); for (const w of S.twalls) for (const i of w.tiles) tgrid[i] = w.id;
    specStart(); tbApplyMode(); $('end').classList.remove('hidden'); syncCursor(); return;
  }
  S = null; G.running = false; G.myId = RP.my0; G.mode = RP.mode0 === 'rp' ? 'sp' : RP.mode0;
  document.body.classList.remove('ingame', 'ovl'); $('touch').classList.add('hidden');
  uiShow(RP.back); if (RP.back === 'scr-prog' && typeof progRender === 'function') progRender();
}
/* canlı maçı kısa süre geri tak (ağ / host adımı), sonra tekrara dön */
function rpSwap(on) {
  if (on) { RP.stash = { S, myId: G.myId, mode: G.mode, cfg: G.cfg, spec: G.spec }; const L = RP.live; S = L.S; G.myId = L.myId; G.mode = L.mode; G.cfg = L.cfg; G.spec = L.spec; RP.on = false; RP.sw = true; }
  else {
    const K = RP.stash; RP.sw = false; if (!RP.live) return;
    if (!G.running || !S) { RP.live = null; RP.stash = null; RP.R = null; $('rpBar').classList.add('hidden'); document.body.classList.remove('rp', 'spec'); return; } // canlı maç bu sırada kapandı (host gitti): tekrar da kapanır
    RP.live.S = S; S = K.S; G.myId = K.myId; G.mode = K.mode; G.cfg = K.cfg; G.spec = K.spec; RP.on = true; RP.stash = null; }
}
function rpLive(fn) { if (!RP.live) return; rpSwap(true); try { fn(); } finally { rpSwap(false); } }

/* karedeki oyuncular (iki kayıt arasında yumuşak geçiş) */
function rpApply(t) {
  const R = RP.R, T = R.ft, ms = t * 1000; let i = RP.fi;
  if (i >= R.n || T[i] > ms) i = 0; while (i + 1 < R.n && T[i + 1] <= ms) i++; RP.fi = i;
  const j = Math.min(R.n - 1, i + 1), f = j > i ? clamp((ms - T[i]) / (T[j] - T[i]), 0, 1) : 0, dt = (T[j] - T[i]) / 1000, F = R.fr, oa = i * R.C * RR_F, ob = j * R.C * RR_F;
  for (let c = 0; c < R.ids.length; c++) {
    const p = S.pmap[R.ids[c]]; if (!p) continue; const a = oa + c * RR_F, b0 = ob + c * RR_F;
    if (!(F[a + 5] & 1)) { p.alive = false; continue; }
    const b = F[b0 + 5] & 1 ? b0 : a, jump = Math.abs(F[b] - F[a]) + Math.abs(F[b + 1] - F[a + 1]) > 220, q = jump ? (f < 0.5 ? 0 : 1) : f, L = k => F[a + k] + (F[b + k] - F[a + k]) * q;
    p.x = L(0); p.y = L(1); p.jz = L(2); p.ang = F[a + 3] / 10000 + angDiff(F[a + 3] / 10000, F[b + 3] / 10000) * q; p.pitch = L(4) / 10000;
    const k = f < 0.5 ? a : b, fl = F[k + 5], was = p.alive;
    p.alive = !!(fl & 2); p.crouch = !!(fl & 4); p.scoped = !!(fl & 8); p.hasBomb = !!(fl & 16); p.slot = (fl >> 5) & 7; p.prot = fl & 256 ? S.time + 1 : 0;
    p.hp = F[k + 6] & 127; p.armor = (F[k + 6] >> 7) & 127; p.primary = R.wt[(F[k + 7] & 63) - 1] || null; p.secondary = R.wt[((F[k + 7] >> 6) & 63) - 1] || null;
    if (p.primary && !WEAPONS[p.primary]) p.primary = 'vandal'; if (p.secondary && !WEAPONS[p.secondary]) p.secondary = 'classic';
    p.spd = dt > 0 && !jump ? Math.hypot(F[b] - F[a], F[b + 1] - F[a + 1]) / dt : 0; p.vx = p.vy = 0; p.reloadT = p.switchT = 0;
    if (!was && p.alive) p._emo = null;
  }
}
/* t'ye kadar olan dünya değişiklikleri */
function rpWorld(t) {
  const W = RP.R.W, ms = t * 1000 + 1;
  for (; RP.wi < W.length && W[RP.wi][0] <= ms; RP.wi++) {
    const w = W[RP.wi][1];
    if (w.ph) { S.phase = w.ph[0]; S.round = w.ph[1]; S._pe = w.ph[2]; S.ot = w.ph[3]; S.gold = !!w.ph[4]; }
    if (w.sc) { S.score = w.sc[0].slice(); S.swapped = !!w.sc[1]; S.matchWinner = w.sc[2]; }
    if (w.bo) { const b = w.bo; S.bomb = { state: b[0], carrier: b[1], x: b[2], y: b[3], site: b[4], t: 0, defuser: b[6], prog: 0, half: false }; S._be = b[5]; }
    if (w.ar) S._ar = w.ar.map(a => ({ id: a[0], type: a[1], x: a[2], y: a[3], r: a[4], te: a[5], t: 1, dur: a[6], team: a[7], owner: a[8], pts: a[9] || undefined, pr: a[10] }));
    if (w.dp) S.deps = w.dp.map(d => Object.assign({}, d));
    if (w.tw) { S.twalls = w.tw.map(x => ({ id: x[0], tiles: x[1], hp: 100, t: 9 })); tgrid.fill(0); for (const x of S.twalls) for (const i of x.tiles) tgrid[i] = x.id; }
    if (w.cp) S.corpses = w.cp.map(c => ({ id: c[0], x: c[1], y: c[2], team: c[3] }));
    if (w.k) for (const k of w.k) { const p = S.pmap[k[0]]; if (p) { p.kills = k[1]; p.deaths = k[2]; p.dmg = k[3]; p.gl = p.ggL = k[4]; } }
    if (w.gl) { S.gl = w.gl.slice(); glApply(); }
    if (w.cb !== undefined) S.cb = w.cb; if (w.td) S.cfg.tod = w.td;
    if (w.am) S.arena = Object.assign({}, w.am);
  }
  S.phaseT = Math.max(0, (S._pe || 0) - t); if (S.bomb.state === 'planted') S.bomb.t = Math.max(0, S._be - t);
  if (S.bomb.state === 'carried') { const c = S.pmap[S.bomb.carrier]; if (c) { S.bomb.x = c.x; S.bomb.y = c.y; } }
  S.areas = (S._ar || []).filter(a => (a.t = a.te - t) > 0); if (S.arena && S.arena.ze) S.arena.zt = Math.max(0, S.arena.ze - t);
}
function rpFire(i) { // kayıtlı atış → 'sh' olayı
  const R = RP.R, V = R.sV, o = i * RR_SH, w = R.wt[V[o + 1] - 1]; if (!w || !WEAPONS[w]) return;
  const ev = { k: 'sh', id: R.ids[V[o]], w, x: V[o + 2], y: V[o + 3], z: V[o + 4], x2: V[o + 5], y2: V[o + 6], z2: V[o + 7] };
  if (WEAPONS[w].pel) { const d = dist(ev.x, ev.y, ev.x2, ev.y2) * 0.07; ev.pl = []; for (let k = 0; k < 5; k++) ev.pl.push(ev.x2 + rand(-d, d), ev.y2 + rand(-d, d), clamp(ev.z2 + rand(-d, d), 0, WALL_H)); }
  handleEvent(ev);
}
function rpEvent(ev) {
  if (ev.k === 'round') { kfxClear(); if (!arOn()) showMsg('RAUNT ' + ev.n + (S.ot ? '' : ' / ' + MATCH_ROUNDS), ev.kw && WEAPONS[ev.kw] ? 'BU RAUNT: ' + WEAPONS[ev.kw].name.toLocaleUpperCase('tr-TR') : '', PAL.gold, 2); AU.play('round'); return; }
  if (ev.k === 'over') return;
  handleEvent(Object.assign({}, ev));
}
/* zamanda git: dünya baştan kurulur, aradaki olaylar oynatılmaz */
function rpSeek(t) {
  const R = RP.R; if (!R) return; t = clamp(t, 0, R.dur);
  RP.t = t; RP.fi = 0; RP.wi = 0; S._ar = []; S.corpses = []; S.deps = []; S.twalls = []; tgrid.fill(0); S.cb = 0; S.gl = null; glApply(); for (const p of S.players) { p.kills = p.deaths = p.dmg = 0; }
  rpClearFx(); S.time = t; rpApply(t); rpWorld(t);
  const ms = t * 1000; RP.ei = 0; while (RP.ei < R.E.length && R.E[RP.ei][0] < ms) RP.ei++; RP.si = 0; while (RP.si < R.sT.length && R.sT[RP.si] < ms) RP.si++;
  SPEC.deadT = 0; rpUi(true);
}
function rpAdvance(dt) {
  const R = RP.R; if (!RP.play || document.hidden) return;
  const t = Math.min(R.dur, RP.t + dt * RP.rate), ms = t * 1000; RP.t = t; S.time = t;
  rpApply(t); rpWorld(t);
  while (RP.si < R.sT.length && R.sT[RP.si] <= ms) rpFire(RP.si++);
  while (RP.ei < R.E.length && R.E[RP.ei][0] <= ms) rpEvent(R.E[RP.ei++][1]);
  if (t >= R.dur) { RP.play = false; rpUi(true); }
}
function rpToggle() { if (!RP.on) return; if (!RP.play && RP.t >= RP.R.dur - 0.05) rpSeek(0); RP.play = !RP.play; rpUi(true); }
const RP_RATES = [0.5, 1, 2, 4];
function rpRate(v) { RP.rate = v; rpUi(true); }
function rpRateStep(d) { rpRate(RP_RATES[clamp(RP_RATES.indexOf(RP.rate) + d, 0, RP_RATES.length - 1)]); }

/* ---------------- ARAYÜZ ---------------- */
function rpMarks() { // rauntlar (beyaz), öldürmelerin (takım rengi), ölümlerin (rakip rengi)
  const R = RP.R, pc = t => (clamp(t / (R.dur * 1000), 0, 1) * 100).toFixed(2); let h = '';
  for (const [t, e] of R.E) { const c = e.k === 'round' ? 'r' : e.k === 'kill' && e.a === R.me && e.v !== R.me ? 'k' : e.k === 'kill' && e.v === R.me ? 'd' : ''; if (c) h += '<i class="' + c + '" style="left:' + pc(t) + '%"></i>'; }
  $('rpMk').innerHTML = h;
}
function rpUi(force) {
  if (!RP.on) return; const now = performance.now(); if (!force && now - RP.uiT < 200) return; RP.uiT = now;
  const R = RP.R; $('rpPlay').textContent = RP.play ? '⏸' : '▶'; $('rpTm').textContent = fmtTime(Math.floor(RP.t)) + ' / ' + fmtTime(Math.floor(R.dur));
  const s = $('rpSl'); s.max = Math.round(R.dur * 10); if (document.activeElement !== s || !RP.drag) s.value = Math.round(RP.t * 10);
  for (const b of $('rpSpd').children) b.classList.toggle('on', +b.dataset.v === RP.rate);
  $('rpFree').classList.toggle('on', SPEC.free); if (IS_TOUCH) tbApplyMode();
}
function rpUiTick() { rpUi(false); specUiTick(); }
/* klavye (08_ui onKeyDown) */
function rpKey(e) {
  const c = e.code; if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(c)) e.preventDefault();
  if (c === 'Escape') { rpStop(); return; }
  if (c === 'ArrowLeft' || c === 'ArrowRight') { KEYS[c] = false; rpSeek(RP.t + (c === 'ArrowLeft' ? -5 : 5)); return; }
  if (e.repeat) return;
  if (c === 'ArrowUp' || c === 'ArrowDown') { KEYS[c] = false; rpRateStep(c === 'ArrowUp' ? 1 : -1); return; }
  if (c === 'KeyK' || (c === 'Space' && !SPEC.free)) { rpToggle(); return; }
  if (kbIs(e, 'spNext')) specCycle(1); else if (kbIs(e, 'spPrev')) specCycle(-1); else if (kbIs(e, 'spFree')) { specFreeToggle(); if (SPEC.free) lockPointer(true); else unlockPointer(); }
  rpUi(true);
}
/* oyun kolu (08f padGame) */
function rpPad(dt) {
  if (padDn(9) || (!SPEC.free && padDn(1))) { rpStop(); return; }
  if (padDn(6)) rpSeek(RP.t - 10); if (padDn(7)) rpSeek(RP.t + 10);
  if (padDn(14)) rpSeek(RP.t - 10); if (padDn(15)) rpSeek(RP.t + 10); if (padDn(12)) rpRateStep(1); if (padDn(13)) rpRateStep(-1);
  if (!SPEC.free && padDn(0)) { rpToggle(); return; }
  const a = PAD.prev[6], b = PAD.prev[7]; PAD.prev[6] = PAD.prev[7] = true; try { padSpec(dt); } finally { PAD.prev[6] = a; PAD.prev[7] = b; } // L2 / R2 burada oyuncu değiştirmez
}
/* maç sonu ekranındaki düğme */
function rpEndBtn() { const b = $('btnEndRp'); if (b) b.classList.toggle('hidden', !RR.last || !RR.r || !RR.r.done || !G.running); }
function rpHas(id) { return RP.idx.has(id) || !!(RR.last && RR.last.id === id); }
function rpInit() {
  rpIdxLoad();
  $('btnEndRp').onclick = () => { if (RR.last) rpStart(RR.last); };
  $('rpPlay').onclick = () => rpToggle(); $('rpBk').onclick = () => rpSeek(RP.t - 10); $('rpFw').onclick = () => rpSeek(RP.t + 10); $('rpX').onclick = () => rpStop();
  $('rpPrev').onclick = () => { specCycle(-1); rpUi(true); }; $('rpNext').onclick = () => { specCycle(1); rpUi(true); };
  $('rpFree').onclick = () => { specFreeToggle(); if (SPEC.free && !IS_TOUCH) lockPointer(true); rpUi(true); };
  $('rpSpd').innerHTML = RP_RATES.map(v => '<button type="button" data-v="' + v + '">' + (v === 0.5 ? '½' : v) + '×</button>').join(''); for (const b of $('rpSpd').children) b.onclick = () => rpRate(+b.dataset.v);
  const s = $('rpSl'); s.oninput = () => { RP.drag = true; rpSeek(+s.value / 10); }; s.onchange = () => { RP.drag = false; s.blur(); };
  for (const b of $('rpBar').querySelectorAll('button')) b.addEventListener('click', () => b.blur()); // BOŞLUK düğmeyi değil oynatmayı tetiklesin
}
Object.assign(EN_EXACT, {
  '▶ TEKRARI İZLE': '▶ WATCH REPLAY', 'Bu maçın tekrarı artık bu cihazda yok': 'The replay of this match is no longer on this device', 'TEKRAR · ': 'REPLAY · ', '▶ TEKRAR': '▶ REPLAY',
  'Son 3 maçın tekrarı bu cihazda saklanır.': 'Replays of your last 3 matches are kept on this device.'
});
