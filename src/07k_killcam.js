/* =====================================================================
   07k · KILLCAM: ölünce, seni öldürenin GÖZÜNDEN son saniyelerin tekrarı
   · Her cihaz son ~5 sn'yi 20 Hz halka tamponda tutar (tipli diziler, kare başına bellek ayırmaz):
     host / tek oyunculuda simülasyondan (recordHistory), istemcide gelen anlık görüntülerden.
     Kare: konum, yükseklik, bakış (yatay / dikey), canlı / eğik / dürbün, yuva ve silahlar + atış olayları.
   · Ölünce ~0,8 sn sonra ~3,5 sn'lik tekrar: kamera öldürenin gözünde (silahı elinde), öldüren atışta
     hafif ağır çekim, "seni öldüren" kartı (ad, unvan, silah, kalan can). Sonra normal izleme ekranı.
   · Tekrar yalnızca ÇİZİMDE: oyuncu alanları çizim boyunca kayıttaki değerlerle değiştirilir, hemen
     geri yüklenir — simülasyon, ağ ve canlı oyuncular etkilenmez.
   · Herhangi bir tuş / tık / dokunuş / kolda ✕ ya da ○ hemen atlar. AYARLAR → KILLCAM (spk_kc).
   · PARKUR'da yok; arena modlarında yalnızca yeniden doğuş beklemesine sığarsa (kısaltılmış).
   ===================================================================== */
const KC_N = 100, KC_C = 24, KC_F = 9, KC_HZ = 0.05, KC_SLOW = 0.35, KC_SW = 0.32;
const KC_W = Object.keys(WEAPONS), KC_WI = {}; KC_W.forEach((k, i) => { KC_WI[k] = i + 1; }); // silah → sıra (0: yok)
const KC_SAVE = ['x', 'y', 'jz', 'ang', 'pitch', 'alive', 'crouch', 'scoped', 'slot', 'primary', 'secondary', 'spd', 'reloadT', 'switchT', '_sw'];
const KC_NONE = [];
const KC = {
  cfg: true,
  T: new Float64Array(KC_N), D: new Float32Array(KC_N * KC_C * KC_F), n: 0, head: 0, last: -1e9, col: new Map(),
  shots: [], swT: new Map(),
  pend: null, on: false, rend: false, t: 0, t0: 0, t1: 0, tD: 0, rate: 1, slow: false, killer: null, d: null, fx: [],
  sv: [], svN: 0, kv: null, cps: [], oc: null, op: null, view: { x: 0, y: 0, h: 0, a: 0, p: 0, sc: false }
};
try { KC.cfg = localStorage.getItem('spk_kc') !== '0'; } catch (e) { }

/* ---------- kayıt ---------- */
function kcReset() { KC.n = 0; KC.head = 0; KC.last = -1e9; KC.col.clear(); KC.shots.length = 0; KC.swT.clear(); KC.pend = null; kcStop(); }
function kcCol(id) { let c = KC.col.get(id); if (c === undefined) { c = KC.col.size; if (c >= KC_C) return -1; KC.col.set(id, c); } return c; }
function kcOldest() { return KC.n ? KC.T[(KC.head - KC.n + KC_N) % KC_N] : 0; }
/* bir kare (host: recordHistory her adımda çağırır, 20 Hz'e seyreltilir · istemci: her anlık görüntüde) */
function kcRecord() {
  rrTick(); // maç tekrarı kaydı (07r)
  if (!S || pkOn()) return;
  if (S.time < KC.last - 1) { KC.n = 0; KC.head = 0; } // zaman geri gitti: yeni maç
  if (S.time - KC.last < KC_HZ - 1e-4) return;
  KC.last = S.time;
  const f = KC.head, o = f * KC_C * KC_F, D = KC.D;
  KC.T[f] = S.time;
  for (let c = 0; c < KC_C; c++) D[o + c * KC_F + 5] = -1; // bu karede yok
  for (const p of S.players) {
    const c = kcCol(p.id); if (c < 0) continue;
    const k = o + c * KC_F;
    D[k] = p.x; D[k + 1] = p.y; D[k + 2] = p.jz || 0; D[k + 3] = p.ang || 0; D[k + 4] = p.pitch || 0;
    D[k + 5] = (p.alive ? 1 : 0) | (p.crouch ? 2 : 0) | (p.scoped ? 4 : 0);
    D[k + 6] = p.slot | 0; D[k + 7] = KC_WI[p.primary] || 0; D[k + 8] = KC_WI[p.secondary] || 0;
  }
  KC.head = (f + 1) % KC_N; if (KC.n < KC_N) KC.n++;
}
/* atış ve kılıç olayları (handleEvent 'sh' / 'sw') */
function kcShot(ev, sw) {
  if (!S || pkOn()) return;
  const L = KC.shots;
  L.push(sw ? { t: S.time, id: ev.id, sw: 1, h: ev.h ? 1 : 0 } : { t: S.time, id: ev.id, x: +ev.x, y: +ev.y, z: +ev.z || 52, x2: +ev.x2, y2: +ev.y2, z2: ev.z2 === undefined ? 40 : +ev.z2, w: ev.w });
  let k = 0; while (k < L.length && (L[k].t < S.time - 6 || L.length - k > 240)) k++;
  if (k) L.splice(0, k);
}

/* ---------- başlatma / durdurma ---------- */
/* 'kill' olayı (savaş raporundan sonra): ölen bensem tekrar ~0,8 sn sonra başlar */
function kcOnKill(ev) {
  if (!S || ev.v !== G.myId) return;
  KC.pend = null; kcStop();
  if (!KC.cfg || pkOn() || PKMAP || S.phase === 'over' || !ev.a || ev.a === ev.v || !S.pmap[ev.a] || !S.pmap[G.myId]) return;
  let wait = 0.8, av = 3.5;
  if (arOn()) { wait = 0.5; av = Math.min(3.5, (AR_RESPAWN[arMode()] || 3) - wait - 0.25); if (av < 1.2) return; } // yeniden doğuşa sığmalı
  const r = UIS.deathRep && UIS.deathRep.a === ev.a ? UIS.deathRep : null;
  KC.pend = { w: wait, av, tD: S.time, a: ev.a, d: { w: ev.w, hs: ev.hs ? 1 : 0, wb: ev.wb ? 1 : 0, hp: ev.ah | 0, rec: r ? r.rec : null } };
}
function kcStart() {
  const P = KC.pend; KC.pend = null;
  if (!S || !P || !KC.n || !KC.col.has(P.a)) return false;
  const slow = P.av >= 3, post = clamp(S.time - P.tD, 0, 0.4);
  const span = slow ? P.av - 0.3 / KC_SLOW + 0.3 : P.av; // oyun süresi (ağır çekim penceresi ±0,15 sn)
  const t1 = P.tD + post, t0 = Math.max(kcOldest(), t1 - span);
  if (t1 - t0 < 0.8) return false; // kayıt yok sayılacak kadar kısa
  KC.on = true; KC.t = KC.t0 = t0; KC.t1 = t1; KC.tD = P.tD; KC.killer = P.a; KC.d = P.d; KC.slow = slow; KC.rate = 1;
  KC.fx.length = 0; KC.swT.clear();
  VM.kick = 0; VM.flash = 0; VM.swap = 0; VM.swing = 0; VM.lastW = null;
  document.body.classList.add('kcam');
  return true;
}
function kcStop(skipped) {
  if (!KC.on) return;
  KC.on = false; KC.fx.length = 0; KC.rend = false;
  VM.kick = 0; VM.flash = 0; VM.swing = 0;
  document.body.classList.remove('kcam');
  if (skipped) KC.pend = null;
}
function kcSkip() { if (KC.on || KC.pend) { KC.pend = null; kcStop(true); return true; } return false; }
function kcRound() { KC.pend = null; kcStop(); }
/* klavye (08_ui onKeyDown): her tuş atlar · ESC / duraklat / sohbet atlar ve kendi işini de yapar · ses tuşu atlamaz */
function kcKey(e) {
  if (kbIs(e, 'mute')) return false;
  kcSkip();
  if (e.code === 'Escape' || kbIs(e, 'pause') || kbIs(e, 'chat')) return false;
  e.preventDefault(); return true;
}
/* her kare (render başında): bekleme, ilerleme, ağır çekim, olaylar */
function kcTick(dt, me) {
  if (KC.pend) {
    if (!me || me.alive || !S || S.phase === 'over' || !KC.cfg) KC.pend = null;
    else if (!(UI.pauseOpen && G.mode === 'sp')) { KC.pend.w -= dt; if (KC.pend.w <= 0) kcStart(); } // tek oyunculu duraklatma menüsünde bekler
  }
  if (!KC.on) return;
  if (!me || me.alive || !S || S.phase === 'over' || !KC.cfg || !G.running) { kcStop(); return; }
  if (UI.pauseOpen && G.mode === 'sp') { KC.rate = 0; return; }
  KC.rate = KC.slow && Math.abs(KC.t - KC.tD) < 0.15 ? KC_SLOW : 1;
  const a = KC.t; KC.t = Math.min(KC.t1, KC.t + dt * KC.rate);
  for (const s of KC.shots) if (s.t > a && s.t <= KC.t) kcEvFx(s);
  if (KC.t >= KC.t1 - 1e-6) kcStop();
}
function kcEvFx(s) {
  const own = s.id === KC.killer;
  if (s.sw) { KC.swT.set(s.id, s.t); if (own) { VM.swing = 1; VM.swingHeavy = !!s.h; AU.play('sword', null, null, 0.6, true); } return; }
  const w = WEAPONS[s.w], rail = s.w === 'railgun', L = KC.fx;
  if (L.length > 120) L.splice(0, L.length - 120);
  L.push({ type: 'tracer', x: s.x, y: s.y, h: s.z, x2: s.x2, y2: s.y2, h2: s.z2, c: traceCol(w), w: rail ? 4.2 : s.w === 'operator' ? 2.4 : 1.1, t: rail ? 0.5 : 0.09, dur: rail ? 0.5 : 0.09 });
  L.push({ type: 'impact', x: s.x2, y: s.y2, h: s.z2, t: 0.2, dur: 0.2 });
  if (own) { VM.kick = Math.min(1, VM.kick + (w && w.dmg > 100 ? 1 : 0.45)); VM.flash = 0.05; if (w) AU.play(w.snd, null, null, 0.55, true); }
  else L.push({ type: 'muzzle', x: s.x, y: s.y, h: s.z, t: 0.06, dur: 0.06 });
}

/* ---------- çizim: kayıttaki değerleri geçici olarak uygula ---------- */
function kcFrame(t) {
  const n = KC.n; if (!n) return null;
  let lo = 0;
  for (let i = n - 1; i >= 0; i--) if (KC.T[(KC.head - n + i + KC_N) % KC_N] <= t) { lo = i; break; }
  const a = (KC.head - n + lo + KC_N) % KC_N, b = lo + 1 < n ? (KC.head - n + lo + 1 + KC_N) % KC_N : a;
  const ta = KC.T[a], tb = KC.T[b];
  KC._f = b !== a && tb > ta ? clamp((t - ta) / (tb - ta), 0, 1) : 0; KC._dt = tb - ta;
  KC._a = a; KC._b = b; return true;
}
function kcBegin() {
  if (!S || !kcFrame(KC.t)) return false;
  const D = KC.D, f = KC._f, dt = KC._dt, oa = KC._a * KC_C * KC_F, ob = KC._b * KC_C * KC_F;
  let i = 0;
  KC.rend = true;
  for (const p of S.players) {
    const sv = KC.sv[i] || (KC.sv[i] = {}); i++;
    for (let j = 0; j < KC_SAVE.length; j++) sv[KC_SAVE[j]] = p[KC_SAVE[j]];
    sv.p = p;
    const c = KC.col.get(p.id);
    if (c === undefined || D[oa + c * KC_F + 5] < 0) { p.alive = false; continue; }
    const ka = oa + c * KC_F, kb0 = ob + c * KC_F, kb = D[kb0 + 5] < 0 ? ka : kb0;
    const xa = D[ka], ya = D[ka + 1], xb = D[kb], yb = D[kb + 1], jump = Math.abs(xb - xa) + Math.abs(yb - ya) > 160;
    p.x = jump ? (f < 0.5 ? xa : xb) : xa + (xb - xa) * f; p.y = jump ? (f < 0.5 ? ya : yb) : ya + (yb - ya) * f;
    p.jz = jump ? D[f < 0.5 ? ka + 2 : kb + 2] : D[ka + 2] + (D[kb + 2] - D[ka + 2]) * f;
    p.ang = D[ka + 3] + angDiff(D[ka + 3], D[kb + 3]) * f; p.pitch = D[ka + 4] + (D[kb + 4] - D[ka + 4]) * f;
    const kk = f < 0.5 ? ka : kb, fl = D[kk + 5];
    p.alive = !!(fl & 1); p.crouch = !!(fl & 2); p.scoped = !!(fl & 4);
    p.slot = D[kk + 6] | 0; p.primary = KC_W[(D[kk + 7] | 0) - 1] || null; p.secondary = KC_W[(D[kk + 8] | 0) - 1] || null;
    p.spd = dt > 0 && !jump ? Math.hypot(xb - xa, yb - ya) / dt : 0;
    p.reloadT = 0; p.switchT = 0;
    const st = KC.swT.get(p.id); p._sw = st !== undefined && KC.t - st < KC_SW ? KC_SW - (KC.t - st) : 0;
  }
  KC.svN = i;
  // tekrarın o anında canlı olanların cesedi gizlenir · mermi / yetenek topları çizilmez (canlı konumlarındalar)
  KC.cps.length = 0; for (const c of S.corpses) { const p = S.pmap[c.id]; if (!p || !p.alive) KC.cps.push(c); }
  KC.oc = S.corpses; S.corpses = KC.cps; KC.op = S.proj; S.proj = KC_NONE;
  KC.kv = S.pmap[KC.killer] || null;
  return !!KC.kv;
}
function kcEnd() {
  for (let i = 0; i < KC.svN; i++) { const sv = KC.sv[i], p = sv.p; if (!p) continue; for (let j = 0; j < KC_SAVE.length; j++) p[KC_SAVE[j]] = sv[KC_SAVE[j]]; sv.p = null; }
  KC.svN = 0;
  if (S && KC.oc) S.corpses = KC.oc; if (S && KC.op) S.proj = KC.op;
  KC.oc = KC.op = null; KC.rend = false;
}
/* render (07c): tekrar çizildiyse true */
function kcRender3D(dt, me) {
  let ok = false;
  try {
    if (kcBegin()) {
      const v = KC.kv, V = KC.view;
      V.x = v.x; V.y = v.y; V.a = v.ang; V.p = v.pitch || 0; V.sc = !!(v.alive && v.scoped); V.alive = !!v.alive;
      render3D(dt, me, v); V.h = GLX.cam[1]; ok = true;
    }
  } finally { kcEnd(); }
  if (!ok) kcStop();
  return ok;
}
/* tekrarın efektleri (izler ağır çekimde yavaşlar) · canlı efektler yalnızca yaşlanır */
function kcDrawFX(dt) {
  drawFX(dt * (KC.rate || 1), KC.fx);
  for (let i = FX.length - 1; i >= 0; i--) { const f = FX[i]; f.t -= dt; if (f.t <= 0) FX.splice(i, 1); }
}

/* ---------- ekran katmanı ---------- */
function kcScope() {
  const k = HUD_K, SW = W * k, SH = H * k, x = SW / 2, y = SH / 2, R = Math.min(SW, SH) * 0.46;
  ctx.save(); if (k !== 1) ctx.setTransform(HUD_DPR, 0, 0, HUD_DPR, 0, 0);
  ctx.fillStyle = '#000'; ctx.beginPath(); ctx.rect(0, 0, SW, SH); ctx.arc(x, y, R, 0, TAU, true); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - R, y); ctx.lineTo(x + R, y); ctx.moveTo(x, y - R); ctx.lineTo(x, y + R); ctx.stroke();
  circle(x, y, 2, PAL.red); ctx.restore();
}
function kcSkipHint() { return padOn() ? padGlyph('kcSkip') + ' ' + tl('ATLA') : IS_TOUCH ? 'ATLAMAK İÇİN DOKUN' : 'HERHANGİ BİR TUŞ: ATLA'; }
function drawKillcamHUD(dt, me) {
  const k = S.pmap[KC.killer], d = KC.d || {}, V = KC.view, sm = IS_TOUCH ? 0.85 : 1;
  if (V.sc) kcScope();
  else if (V.alive) { circle(W / 2, H / 2, 2.2, 'rgba(255,255,255,0.9)', 'rgba(0,0,0,0.6)', 1); }
  const bb = Math.round(Math.min(H * 0.075, 46)), bh = IS_TOUCH ? Math.max(bb, Math.round(tT(44))) : bb; // telefonda üst şerit üstteki düğmeleri de kapsar
  ctx.fillStyle = 'rgba(0,0,0,0.82)'; ctx.fillRect(0, 0, W, bh); ctx.fillRect(0, H - bb, W, bb);
  const pr = clamp((KC.t - KC.t0) / Math.max(0.01, KC.t1 - KC.t0), 0, 1);
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(0, H - bb, W, 3); ctx.fillStyle = PAL.red; ctx.fillRect(0, H - bb, W * pr, 3);
  // KILLCAM etiketi (kayıt ışığı) · ağır çekim · atla ipucu (telefonda alt şeritte)
  const lx = IS_TOUCH ? tT(150) : 18, on = (performance.now() / 520) % 1 < 0.62;
  circle(lx + 6, bh / 2, 5.5, on ? PAL.red : 'rgba(255,70,85,0.35)');
  txt('KILLCAM', lx + 18, bh / 2, Math.round(19 * sm), PAL.white);
  ctx.font = 'bold ' + Math.round(19 * sm) + 'px ' + FONT; const kw = ctx.measureText('KILLCAM').width;
  txt('ÖLDÜRENİN GÖZÜNDEN', lx + 28 + kw, bh / 2 + 1, Math.round(11 * sm), PAL.dim, 'left', 'normal');
  if (KC.rate > 0 && KC.rate < 1) txt('◷ YAVAŞ ÇEKİM', W / 2, bh + 18, Math.round(13 * sm), PAL.gold, 'center');
  if (IS_TOUCH && !padOn()) txt(kcSkipHint(), W / 2, H - bb / 2 + 1, Math.round(12 * sm), PAL.dim, 'center');
  else txt(kcSkipHint(), W - 18, bh / 2, Math.round(12 * sm), PAL.dim, 'right');
  // "seni öldüren" kartı (3a): isim, unvan, silah, kalan can
  if (k) {
    const w = Math.min(430, W - 24), h = 62, x = W / 2 - w / 2, y = H - bb - h - (IS_TOUCH ? 8 : 14);
    const q = IS_TOUCH ? 0.74 : 1; ctx.save(); ctx.translate(W / 2 * (1 - q), (y + h) * (1 - q)); ctx.scale(q, q); panel(x, y, w, h, 0.9); drawKillerBand(x, y, w, h, k, d); ctx.restore(); // telefonda küçük
  }
  UIS.topR = W; UIS.topB = bh + 2; // öldürme akışı şeridin altından başlar
  drawFeed(dt); drawCenterMsgs(dt); drawChat(dt, me);
}

/* ---------- ayar ---------- */
function kcUiRefresh() { const b = $('stKc'); if (!b) return; b.textContent = KC.cfg ? 'AÇIK' : 'KAPALI'; b.classList.toggle('off', !KC.cfg); }
function kcInit() {
  const b = $('stKc'); if (!b) return;
  b.onclick = () => {
    KC.cfg = !KC.cfg; try { localStorage.setItem('spk_kc', KC.cfg ? '1' : '0'); } catch (e) { }
    if (!KC.cfg) { KC.pend = null; kcStop(); }
    kcUiRefresh();
  };
  kcUiRefresh();
}
Object.assign(EN_EXACT, {
  'KILLCAM': 'KILLCAM', 'ÖLDÜRENİN GÖZÜNDEN': "KILLER'S VIEW", '◷ YAVAŞ ÇEKİM': '◷ SLOW MOTION', 'ATLAMAK İÇİN DOKUN': 'TAP TO SKIP', 'HERHANGİ BİR TUŞ: ATLA': 'ANY KEY: SKIP',
  'KILLCAM (ÖLDÜRENİN GÖZÜNDEN TEKRAR)': "KILLCAM (REPLAY FROM THE KILLER'S VIEW)",
  'Ölünce seni öldürenin gözünden son saniyelerin kısa tekrarı. Herhangi bir tuş, tık, dokunuş ya da kolda ✕ / ○ atlar.':
    'When you die, a short replay of the last seconds from your killer\'s view. Any key, click, tap or ✕ / ○ on a controller skips it.'
});
