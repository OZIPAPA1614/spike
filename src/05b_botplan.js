/* =====================================================================
   05b · BOT TAKTİK PLANI ve İNSANSI DAVRANIŞ
        Her raunt farklı: saldıranlar HIZLI / TOPLU / BÖLÜNME / YAVAŞ / SAHTE taktiklerinden birini
        önceki rauntlara bakarak seçer (aynı taktik üst üste zor gelir, kaybedilen bölge daha az seçilir);
        her bot kendi ara noktasından geçen ayrı bir rota izler, bekleme noktasında takımı bekleyip
        birlikte girer, bazen biri öbür bölgede pusuda (lurk) kalır. Savunanlar her raunt farklı dağılır
        (2-1-2, 3-2, yığılma …), her bot rastgele bir tutuş noktası seçer, bazen öne çıkıp bilgi alır,
        çatışmadan sonra yer değiştirir. Harita başına aday noktalar bir kez hesaplanır (BOTNAV).
        Yolda köşelere göz atma, arkadaşa yapışmama, beklerken bakınma, sinsice yürüme: botAct (05).
   ===================================================================== */
let BOTNAV = null;
function botNav() {
  if (BOTNAV && BOTNAV.md === MAPDATA && BOTNAV.w === MW && BOTNAV.h === MH) return BOTNAV;
  const N = { md: MAPDATA, w: MW, h: MH, sites: {} };
  BOTNAV = N;
  if (!MAPDATA || !MAPDATA.sites) return N;
  const I = (x, y) => y * MW + x;
  const dA = bfsFrom(T_ATK), dD = bfsFrom(T_DEF);
  const free1 = (x, y) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (solidT(x + i, y + j)) return false; return true; };
  const td = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const spread = (arr, n, minD) => {
    const out = [];
    if (!arr.length) return out;
    out.push(arr[Math.floor(Math.random() * arr.length)]);
    while (out.length < n) {
      let best = null, bd = -1;
      for (const c of arr) { let md = 1e9; for (const o of out) md = Math.min(md, td(c, o)); if (md > bd) { bd = md; best = c; } }
      if (!best || bd < (minD || 0)) break;
      out.push(best);
    }
    return out;
  };
  const tcx = t => (t + 0.5) * TILE;
  for (const s of ['A', 'B']) {
    const st = MAPDATA.sites[s]; if (!st || !st.center) continue;
    const tt = s === 'A' ? T_A : T_B, dS = bfsFrom(tt);
    let toS = 1e9;
    for (let k = 0; k < MW * MH; k++) if (grid[k] === tt && dA[k] >= 0) toS = Math.min(toS, dA[k]);
    if (toS >= 1e9) toS = Math.max(10, dA[I(st.center[0], st.center[1])]);
    const via = [], stage = [], hc = [];
    for (let y = 2; y < MH - 2; y++) for (let x = 2; x < MW - 2; x++) {
      const k = I(x, y), t = grid[k];
      if (dA[k] < 0 || dS[k] < 0 || t === T_ATK || t === T_DEF || solidT(x, y) || CAMMASK[k]) continue;
      const f = free1(x, y);
      // ara nokta: saldıranın makul (en kısa yolun ≤ %45 fazlası) bir rotası üstünde, iki uçtan da uzak
      if (f && dA[k] >= 7 && dS[k] >= 9 && dA[k] + dS[k] <= toS * 1.45 + 8) via.push([x, y]);
      // bekleme noktası: bölgeye 5–12 karo kala, saldıranın kısa yolunun üstünde, duvar dibinde
      if (dS[k] >= 5 && dS[k] <= 12 && dA[k] + dS[k] <= toS + 7 && wallAdj[k] >= 1 && wallAdj[k] <= 3) stage.push([x, y]);
      // savunma tutuşu adayı: bölgenin içinde / hemen yanında, savunana yakın taraf
      if (dS[k] <= 7 && dD[k] >= 0 && dD[k] <= dA[k] + 6 && td([x, y], st.center) <= 16) hc.push([x, y]);
    }
    const ents = (st.entry && st.entry.length ? st.entry : [st.center]).map(e => [e[0], e[1]]);
    const hold = [];
    for (const c of hc.sort(() => Math.random() - 0.5)) {
      if (hold.length >= 10) break;
      if (hold.some(h => td(h, c) < 3)) continue;
      let lk = null;
      for (const e of shuffle(ents.slice())) {
        const d = td(c, e);
        if (d < 4 || d > 19) continue;
        if (losClear(tcx(c[0]), tcx(c[1]), tcx(e[0]), tcx(e[1]), true, EYE, 40)) { lk = e; break; }
      }
      if (lk && (wallAdj[I(c[0], c[1])] > 0 || Math.random() < 0.35)) hold.push([c[0], c[1], lk[0], lk[1]]);
    }
    for (const h of st.hold || []) if (!hold.some(o => td(o, h) < 2)) hold.push(h.slice());
    N.sites[s] = { toS, via: spread(via, 10, 4), stage: spread(stage, 8, 3), hold, ents };
  }
  return N;
}

/* Raunt içinde geçen süre (sn): satın almada 0, kurulumdan sonra çok büyük (bekleme yok) */
function botLiveT() { return S.phase === 'live' ? ROUND_TIME - S.phaseT : S.phase === 'buy' ? 0 : 1e4; }
function wPick(W) { let s = 0; for (const k in W) s += Math.max(0, W[k]); let r = Math.random() * s; for (const k in W) { r -= Math.max(0, W[k]); if (r <= 0) return k; } return Object.keys(W)[0]; }

function makeRoundPlan() {
  const prev = S.plan, mem = S.botMem || (S.botMem = { h: [] });
  if (prev && prev.sc0 && !prev.rec) {
    prev.rec = 1;
    mem.h.push({ s: prev.site, st: prev.strat, w: S.score[prev.atkTeam] > prev.sc0[prev.atkTeam] ? 1 : 0, pl: prev.pl || null });
    if (mem.h.length > 6) mem.h.shift();
  }
  const atk = S.players.filter(p => sideOf(p.team) === 'atk'), def = S.players.filter(p => sideOf(p.team) === 'def');
  const N = botNav(), H = mem.h, last = H[H.length - 1];
  // ---- saldırı bölgesi: kaybedilen bölgeden kaçın, kazanılanı bazen tekrarla, üç kez üst üste aynı bölge zor ----
  const sw = { A: 1, B: 1 };
  if (last) { sw[last.s] *= last.w ? 1.15 : 0.55; if (H.length >= 2 && H[H.length - 2].s === last.s) sw[last.s] *= 0.55; }
  if (!N.sites.A) sw.A = 0; if (!N.sites.B) sw.B = 0;
  const os = S.cfg.os; if (os) { sw[os] = 1; sw[os === 'A' ? 'B' : 'A'] = 0; } // 2'ye 2: tek bölge (03l)
  const site = (sw.A + sw.B) > 0 ? wPick(sw) : (Math.random() < 0.5 ? 'A' : 'B');
  // ---- taktik ----
  const pistol = S.round === 1 || S.round === HALF_ROUNDS + 1;
  const avgC = atk.length ? atk.reduce((a, p) => a + (p.credits || 0), 0) / atk.length : 0;
  const eco = !pistol && avgC < 2200 && !atk.some(p => p.primary);
  const TW = { rush: 0.16, exec: 0.3, split: 0.2, slow: 0.2, fake: 0.14 };
  if (atk.length < 3) { TW.split = 0.04; TW.fake = 0.04; }
  if (os) TW.fake = 0;
  if (eco) TW.rush += 0.3;
  if (last && TW[last.st] !== undefined) TW[last.st] *= 0.3;
  const strat = wPick(TW);
  const plan = {
    site, strat, roles: {}, routes: {}, smoked: false, sonar: false, rotate: null, rotateT: 0,
    atkTeam: atk.length ? atk[0].team : 0, sc0: S.score.slice(), pl: null, r: {}, used: { A: [], B: [], M: [] },
    nAtk: atk.length, chkT: 0, execT: 0, fakeT: 0, lurkT: 0, push: null
  };
  // ---- zamanlama (raunt süresine göre; kurmaya her zaman vakit kalır) ----
  const sec = tiles => tiles * TILE * 0.82 / RUN;
  const travel = sec(N.sites[site] ? N.sites[site].toS : 30);
  const latest = Math.max(6, ROUND_TIME - 34 - travel * 0.3);
  plan.execT = strat === 'rush' ? 0
    : strat === 'slow' ? ROUND_TIME * rand(0.34, 0.48)
    : strat === 'fake' ? travel * rand(0.9, 1.1) + rand(14, 22)
    : travel * rand(0.85, 1.05) + rand(3, 11);
  plan.execT = Math.min(plan.execT, latest);
  plan.fakeT = strat === 'fake' ? Math.max(0, plan.execT - rand(9, 13)) : 0;
  plan.lurkT = Math.min(latest + 10, plan.execT + rand(6, 16));
  // ---- saldıranlara kişisel rota ----
  const other = site === 'A' ? 'B' : 'A', S0 = N.sites[site], S1 = os ? null : N.sites[other];
  const ids = shuffle(atk.map(p => p.id)), car = S.bomb && S.bomb.carrier;
  const lurk = (atk.length >= 4 && strat !== 'rush' && S1 && S1.stage.length && Math.random() < 0.35) ? ids.find(id => id !== car) : null;
  const stg = S0 ? S0.stage : [];
  const st1 = stg.length ? pick(stg) : null;
  let st2 = st1;
  if (st1 && stg.length > 1) { let bd = -1; for (const c of stg) { const d = Math.hypot(c[0] - st1[0], c[1] - st1[1]); if (d > bd) { bd = d; st2 = c; } } }
  const nearOf = (list, c) => { let b = null, bd = 1e9; for (const e of list) { const d = Math.hypot(e[0] - c[0], e[1] - c[1]); if (d < bd) { bd = d; b = e; } } return b; };
  const near3 = (list, c) => list.slice().sort((a, b) => Math.hypot(a[0] - c[0], a[1] - c[1]) - Math.hypot(b[0] - c[0], b[1] - c[1])).slice(0, 3);
  const nFake = strat === 'fake' ? Math.max(1, Math.round(atk.length * 0.6)) : 0;
  ids.forEach((id, i) => {
    const R = [], wp = (t, w, look) => { if (t) R.push({ tx: t[0], ty: t[1], w: w || 0, look: look || null }); };
    const viaOf = s => (N.sites[s] && N.sites[s].via.length) ? pick(N.sites[s].via) : null;
    const entOf = (s, c) => N.sites[s] ? nearOf(N.sites[s].ents, c || N.sites[s].ents[0]) : null;
    if (id === lurk) {
      const ls = pick(S1.stage);
      if (Math.random() < 0.5) wp(viaOf(other));
      wp(ls, 'L', entOf(other, ls));
    } else if (strat === 'rush') {
      if (Math.random() < 0.5) wp(viaOf(site));
      const e = S0 ? pick(S0.ents) : null; wp(e);
    } else if (strat === 'split' && st1) {
      const g = i % 2 ? st2 : st1, my = pick(near3(stg, g));
      if (Math.random() < 0.35) wp(viaOf(site));
      wp(my, 'x', entOf(site, my)); wp(entOf(site, my));
    } else if (strat === 'slow' && st1) {
      const ctl = Math.random() < 0.3 && S1 ? viaOf(other) : viaOf(site);
      wp(ctl, plan.execT - rand(5, 10), null);
      const my = pick(stg); wp(my, 'x', entOf(site, my)); wp(entOf(site, my));
    } else if (strat === 'fake' && st1 && S1 && S1.stage.length && i < nFake) {
      const fs = pick(S1.stage); wp(fs, 'f', entOf(other, fs));
      const my = pick(near3(stg, st1)); wp(my, 0, null); wp(entOf(site, my));
    } else if (st1) { // TOPLU (ve yedek): aynı bekleme bölgesine farklı yollardan
      if (Math.random() < 0.4) wp(viaOf(site));
      const my = pick(near3(stg, st1)); wp(my, 'x', entOf(site, my)); wp(entOf(site, my));
    } else wp(S0 ? pick(S0.ents) : null);
    plan.r[id] = R;
    plan.routes[id] = 'main';
  });
  // ---- savunma dağılımı ----
  const n = def.length, rec = H.slice(-3).map(h => h.pl || h.s);
  const hot = rec.filter(s => s === 'A').length >= 2 ? 'A' : rec.filter(s => s === 'B').length >= 2 ? 'B' : null;
  const cold = hot === 'A' ? 'B' : 'A';
  let setups;
  if (n >= 5) setups = [[['A', 'A', 'M', 'B', 'B'], 0.34], [['A', 'A', 'A', 'B', 'B'], 0.15], [['A', 'A', 'B', 'B', 'B'], 0.15], [['A', 'M', 'M', 'B', 'B'], 0.1], [['A', 'A', 'M', 'M', 'B'], 0.06], [['A', 'M', 'B', 'B', 'M'], 0.06]];
  else if (n === 4) setups = [[['A', 'A', 'B', 'B'], 0.4], [['A', 'M', 'B', 'B'], 0.2], [['A', 'A', 'M', 'B'], 0.2]];
  else if (n === 3) setups = [[['A', 'M', 'B'], 0.45], [['A', 'A', 'B'], 0.2], [['A', 'B', 'B'], 0.2]];
  else if (n === 2) setups = [[['A', 'B'], 0.7], [['A', 'M'], 0.15], [['M', 'B'], 0.15]];
  else setups = [[[Math.random() < 0.5 ? 'A' : 'B'], 1]];
  if (hot && n >= 3) { const st = Array(n).fill(hot); st[n - 1] = cold; if (n >= 5) st[n - 2] = 'M'; setups.push([st, n >= 5 ? 0.22 : 0.18]); }
  if (os) setups = [[Array(n).fill(os), 0.7], [Array(n).fill(os).map((s, i) => i === 1 ? 'M' : s), 0.3]];
  const SW2 = {}; setups.forEach((s, k) => { SW2[k] = s[1]; });
  const roles = shuffle(setups[+wPick(SW2)][0].slice()).map(r => (r === 'A' || r === 'B') && !N.sites[r] && !(MAPDATA.sites[r]) ? 'M' : r);
  def.forEach((p, i) => { plan.roles[p.id] = roles[i % roles.length]; });
  // bazen bir savunan öne çıkıp bilgi alır, sonra yerine döner
  if (n >= 3 && Math.random() < 0.38) {
    const c = def.filter(p => plan.roles[p.id] === 'A' || plan.roles[p.id] === 'B');
    if (c.length) {
      const p = pick(c), r = plan.roles[p.id], L = N.sites[r] ? N.sites[r].stage : [];
      if (L.length) plan.push = { id: p.id, site: r, t: pick(L), until: rand(9, 20) };
    }
  }
  return plan;
}

/* Botun kişisel rotası (dünya koordinatı) */
function botRouteFor(p) {
  const L = (S.plan && S.plan.r && S.plan.r[p.id]) || [];
  return L.map(w => { const a = tc(w.tx, w.ty), l = w.look ? tc(w.look[0], w.look[1]) : null; return { x: a.x + rand(-14, 14), y: a.y + rand(-14, 14), w: w.w, look: l, t0: 0 }; });
}
/* Bekleme noktasında kalan süre */
function botWaitLeft(w) {
  const plan = S.plan, el = botLiveT();
  const until = w.w === 'x' ? plan.execT : w.w === 'f' ? plan.fakeT : w.w === 'L' ? plan.lurkT : (+w.w || 0);
  return until - el;
}
/* Takım kayıp verince ya da bölgede düşman görülünce bekleme kısalır (insanlar da erken girer / döner) */
function botPlanCheck(team) {
  const plan = S.plan; if (!plan || S.time < plan.chkT) return;
  plan.chkT = S.time + 1;
  const el = botLiveT(); if (el > 1e3) return;
  const alive = S.players.filter(o => o.team === team && o.alive).length;
  if (alive < plan.nAtk && !plan.hurry) { plan.hurry = 1; plan.execT = Math.min(plan.execT, el + rand(2, 5)); plan.fakeT = Math.min(plan.fakeT, el + 1); }
  if (el > plan.execT + 4) plan.lurkT = Math.min(plan.lurkT, el + rand(4, 10)); // giriş başladı: pusudaki yavaşça döner
}
/* Saldıran: rota → bekle → giriş. Hedef yoksa null. */
function botAtkRouteGoal(p, ai) {
  if (!ai.route) ai.route = botRouteFor(p);
  botPlanCheck(p.team);
  while (ai.route.length) {
    const w0 = ai.route[0];
    if (!w0.t0) w0.t0 = S.time;
    const d0 = dist(p.x, p.y, w0.x, w0.y), left = w0.w ? botWaitLeft(w0) : 0;
    // ulaşılamayan / çok uzun süren ara nokta bırakılır
    if (S.time - w0.t0 > 40 + Math.max(0, left) && !(d0 < 60 && left > 0)) { ai.route.shift(); continue; }
    if (d0 >= (w0.w ? 40 : 80)) break;
    if (w0.w && left > 0) return { x: w0.x, y: w0.y, key: 'stg' + ai.route.length, hold: true, look: w0.look || null, wait: 1 };
    ai.route.shift();
  }
  if (!ai.route.length) return null;
  const w = ai.route[0];
  return { x: w.x, y: w.y, key: 'r' + ai.route.length, sneak: !!(w.w && botWaitLeft(w) > 2 && S.plan.strat !== 'rush' && dist(p.x, p.y, w.x, w.y) < 520) };
}
/* Savunan: tutuş noktası seç (takım arkadaşlarıyla çakışmadan, her raunt farklı) */
function botPickHold(p, ai, role, rot) {
  const plan = S.plan, N = botNav();
  const list = role === 'M' ? MAPDATA.midHold : (N.sites[role] && N.sites[role].hold.length ? N.sites[role].hold : MAPDATA.sites[role].hold);
  const used = plan.used[role] || (plan.used[role] = []);
  if (ai.holdIdx !== undefined && ai.holdRole && plan.used[ai.holdRole]) { const u = plan.used[ai.holdRole], k = u.indexOf(ai.holdIdx); if (k >= 0) u.splice(k, 1); }
  let opts = list.map((_, i) => i).filter(i => !used.includes(i) && i !== ai.holdIdx);
  if (!opts.length) opts = list.map((_, i) => i);
  // dönerken (rotate) bölgeye yakın olanlar önce
  let idx = pick(opts);
  if (rot && opts.length > 1) {
    const dd = i => dist(p.x, p.y, (list[i][0] + 0.5) * TILE, (list[i][1] + 0.5) * TILE);
    opts.sort((a, b) => dd(a) - dd(b)); idx = opts[Math.random() < 0.6 ? 0 : 1];
  }
  used.push(idx);
  const h = list[idx], a = tc(h[0], h[1]), l = tc(h[2], h[3]);
  ai.hold = { x: a.x + rand(-12, 12), y: a.y + rand(-12, 12), lx: l.x, ly: l.y }; ai.holdRole = role; ai.holdIdx = idx; ai.holdT = S.time;
}

/* ---------- İNSANSI HAREKET (hedef görünmüyorken) ---------- */
/* Yolda arada bir yandaki açıklığa / köşeye göz at */
function botGlance(p, ai, moveA) {
  if (S.time < (ai.glT || 0)) return ai.glA;
  if (S.time < (ai.glNext || 0)) return null;
  ai.glNext = S.time + rand(1.1, 2.8);
  let best = null, bd = 150;
  for (const o of [0.6, -0.6, 1.1, -1.1, 1.6, -1.6]) {
    const a = moveA + o * rand(0.85, 1.15);
    const r = raycast(p.x, p.y, Math.cos(a), Math.sin(a), 900);
    const d = r.d + rand(0, 90);
    if (d > bd) { bd = d; best = a; }
  }
  if (best === null) return null;
  ai.glA = best; ai.glT = S.time + rand(0.3, 0.75);
  return best;
}
/* Önünde yakın takım arkadaşı varsa yavaşla (tek sıra halinde yapışık yürümesinler) */
function botCrowded(p, ux, uy) {
  for (const o of S.players) {
    if (o === p || !o.alive || o.team !== p.team) continue;
    const dx = o.x - p.x, dy = o.y - p.y, d = Math.hypot(dx, dy);
    if (d < 72 && d > 1 && (dx * ux + dy * uy) / d > 0.55) return true;
  }
  return false;
}
/* Mermisi olan silah yuvası (1 ana, 2 tabanca; yoksa 0) */
function botHasAmmo(p, slot) {
  const id = slot === 1 ? p.primary : slot === 2 ? (p.secondary || 'classic') : null;
  if (!id) return false;
  const a = p.ammo && p.ammo[id];
  return !a || a.mag > 0 || a.res > 0; // kayıt yoksa (ör. modlarda sınırsız) dolu say
}
function botGunSlot(p) { return botHasAmmo(p, 1) ? 1 : botHasAmmo(p, 2) ? 2 : 0; }
