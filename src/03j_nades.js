/* =====================================================================
   03j · BOMBALAR (CS gibi): EL BOMBASI, FLAŞ, MOLOTOF
   · Mağazadan (yalnızca satın alma evresinde, bomba modunda) alınır: el bombası ¤300 (1), flaş ¤200 (2), molotof ¤400 (1).
     p.gr = [el bombası, flaş, molotof] adet, p.gk = elde seçili tür. Ölünce gider; sağ kalan sonraki raunda taşır;
     taraf değişimi / uzatma ekonomisi sıfırlanınca gider.
   · 4. yuva (tuş 4, kolda / telefonda SİLAH DEĞİŞTİR döngüsü): bombayı eline al, tekrar 4 → sonraki tür.
     Sol tık / ATEŞ / R2 uzağa fırlatır, sağ tık / NİŞAN / L2 yakına yuvarlar; yukarı bakınca daha uzağa gider.
   · Mermi 'nade' (04 PROJ): duvarlardan seker, yere düşünce yuvarlanıp yavaşlar, merdiven kapısından öbür kata geçer.
     EL BOMBASI 1,6 sn sonra patlar (330 birim, en çok 98 hasar, duvar arkasına geçmez) · FLAŞ 1,4 sn sonra: onu gören
     HERKESİ (takım arkadaşı ve atan da) bakış açısı ve mesafeye göre kör eder · MOLOTOF yere düşünce (en geç 2,2 sn) 7 sn
     yanan ateş alanı ('molo'): içindekiler saniyede ~40 hasar alır. Takım hasarı oyunun dost ateşi ayarına uyar (ffOn).
   · Botlar parası artınca ara sıra alır; son görülen rakibe / bölgeye ya da kurulu bombanın üstüne atar (nadeBotUse).
   ===================================================================== */
const NADES = [
  { id: 'he', n: 'El Bombası', price: 300, max: 1, fuse: 1.6, col: [0.3, 0.4, 0.22] },
  { id: 'fl', n: 'Flaş', price: 200, max: 2, fuse: 1.4, col: [0.78, 0.8, 0.84] },
  { id: 'mo', n: 'Molotof', price: 400, max: 1, fuse: 2.2, col: [0.55, 0.32, 0.12] }
];
const NADE_IX = Object.assign(Object.create(null), { he: 0, fl: 1, mo: 2 });
const NADE_HE_R = 330, NADE_HE_DMG = 98, NADE_FL_R = 1500, NADE_MO_R = 120, NADE_MO_DUR = 7, NADE_MO_DPS = 40;
function nadeHas(p) { return !!(p && p.gr && (p.gr[0] > 0 || p.gr[1] > 0 || p.gr[2] > 0)); }
function nadeCount(p) { return p && p.gr ? (p.gr[0] | 0) + (p.gr[1] | 0) + (p.gr[2] | 0) : 0; }
/* elde seçili tür (yoksa sahip olunan ilki); hiç yoksa -1 */
function nadeSel(p) {
  if (!nadeHas(p)) return -1;
  const g = p.gk | 0; if (p.gr[g] > 0) return g;
  for (let i = 0; i < 3; i++) if (p.gr[i] > 0) { p.gk = i; return i; }
  return -1;
}
function nadeReset(p) { p.gr = [0, 0, 0]; if (p.slot === 4) p.slot = p.primary ? 1 : 2; }
/* satın alma (03 buyItem çağırır) */
function nadeBuy(p, id) {
  const k = NADE_IX[id], N = NADES[k];
  if (!p.gr) p.gr = [0, 0, 0];
  if (p.gr[k] >= N.max || p.credits < N.price) return false;
  p.credits -= N.price; p.gr[k]++;
  if (!(p.gr[p.gk | 0] > 0)) p.gk = k;
  return true;
}
/* 4. yuva: ele al / sonraki tür */
function nadeEquip(p) {
  if (!nadeHas(p) || !p.alive) return false;
  if (p.slot === 4) { for (let j = 1; j <= 3; j++) { const i = ((p.gk | 0) + j) % 3; if (p.gr[i] > 0) { p.gk = i; break; } } return true; }
  nadeSel(p); p.slot = 4; p.switchT = 0.35; p.reloadT = 0; p.scoped = false; p.pend = false; // önceki atışın tıkı bombayı fırlatmasın
  return true;
}
/* fırlat: strong = uzağa (sol tık), değilse yakına yuvarla (sağ tık) */
function nadeThrow(p, strong, tgt) {
  const k = nadeSel(p); if (k < 0) { if (p.slot === 4) p.slot = p.primary ? 1 : 2; return false; }
  const a = tgt ? Math.atan2(tgt.y - p.y, tgt.x - p.x) : p.ang, pit = clamp(p.pitch || 0, -0.8, 0.9);
  let fz = tgt ? clamp(dist(p.x, p.y, tgt.x, tgt.y), 120, 1150) : (strong ? 700 : 290) * (1 + 0.85 * clamp(pit + 0.08, -0.55, 0.8));
  const sp = (strong || (tgt && fz > 380)) ? 820 : 430, ux = Math.cos(a), uy = Math.sin(a);
  let sx = p.x + ux * (PR + 4), sy = p.y + uy * (PR + 4);
  if (rayBlockAt(sx, sy)) { sx = p.x; sy = p.y; }
  p.gr[k]--;
  S.proj.push({ id: nid(), type: 'nade', owner: p.id, team: p.team, x: sx, y: sy, vx: ux * sp, vy: uy * sp, trav: 0, maxD: 1e9, bounces: 8, ghost: false,
    life: NADES[k].fuse, r: 4, hit: {}, data: { k, fz: r1(fz), h0: r1(eyeOf(p) - 8) } });
  p.fireCD = 0.55; p.lastThrow = S.time; p.pend = false;
  if (p.st.invis) delete p.st.invis;
  emit({ k: 'nt', id: p.id, g: k }); // fırlatma: el hareketi + ses
  emitSnd('throw', p.x, p.y);
  botsHear(p.x, p.y, p.team, 300);
  if (p.slot === 4) { if (!nadeHas(p)) { p.slot = p.primary ? 1 : 2; p.switchT = 0.4; } else nadeSel(p); }
  return true;
}
/* updateCombat: elde bomba varken (w.nade) */
function nadeCombat(p, inp) {
  const alt = !!inp.alt, altDn = alt && !p._nAlt; p._nAlt = alt;
  if (!nadeHas(p)) { p.slot = p.primary ? 1 : 2; p.switchT = 0.3; return; }
  if (p.fireCD > 0 || p.switchT > 0) return;
  if (p.pend) nadeThrow(p, true);
  else if (altDn) nadeThrow(p, false);
}
/* mermi: düşene kadar uçar, sonra yuvarlanıp yavaşlar · molotof yere düşünce tutuşur */
function nadeSteer(pr, dt) {
  const D = pr.data; if (!D) return;
  if (pr.trav >= D.fz) {
    if (D.k === 2) { pr.life = 0; return; }
    if (!D.gd) { D.gd = 1; pr.vx *= 0.35; pr.vy *= 0.35; } // yere çarptı: hız düşer, kısa yuvarlanır
    const f = Math.exp(-dt * 4.5); pr.vx *= f; pr.vy *= f;
    if (pr.vx * pr.vx + pr.vy * pr.vy < 64) { pr.vx = 0; pr.vy = 0; }
  }
}
function nadeLand(pr) {
  const D = pr.data || {}, own = getP(pr.owner) || { id: pr.owner, team: pr.team };
  if (D.k === 0) nadeHE(pr.x, pr.y, getP(pr.owner), pr.team);
  else if (D.k === 1) nadeFlash(pr.x, pr.y);
  else nadeFire(pr.x, pr.y, own);
}
/* EL BOMBASI: düşman her zaman, takım arkadaşı / atan dost ateşi açıksa */
function nadeHE(x, y, att, team) {
  glBlast(x, y, NADE_HE_R * 1.2, att); // vitrin camları (01g)
  const ff = ffOn();
  for (const t of S.players) {
    if (!t.alive || (t.team === team && !ff)) continue;
    const ax = x + (FLR ? flShift(t.x, x) : 0), d = dist(t.x, t.y, ax, y);
    if (d > NADE_HE_R || !losClear(x, y, t.x, t.y, true, 20, 40)) continue;
    damage(t, NADE_HE_DMG * (1 - d / NADE_HE_R), att, 'he');
  }
  for (const dp of S.deps) if (dp.team !== team && dp.hp > 0 && inR(dp, x, y, NADE_HE_R)) damageDep(dp, NADE_HE_DMG);
  emitFx({ t: 'boom', x: r1(x), y: r1(y), r: NADE_HE_R });
  emitSnd('boom', x, y);
  botsHear(x, y, team, 1600);
}
/* FLAŞ: patlamayı gören herkes (bakış açısı + mesafe), duman ve duvar keser */
function nadeFlash(x, y) {
  emitFx({ t: 'flash', x: r1(x), y: r1(y) });
  emitSnd('flash', x, y);
  for (const p of S.players) {
    if (!p.alive) continue;
    const ax = x + (FLR ? flShift(p.x, x) : 0), d = dist(p.x, p.y, ax, y);
    if (d > NADE_FL_R || !losClear(p.x, p.y, x, y, false, eyeOf(p), 30)) continue;
    const off = Math.abs(angDiff(p.ang, Math.atan2(y - p.y, ax - p.x))), far = clamp((d - 220) / (NADE_FL_R - 220), 0, 1);
    const dur = off < 1.05 ? 3.4 * (1 - 0.72 * far) : off < 1.9 ? 1.6 * (1 - 0.7 * far) : d < 500 ? 0.45 : 0;
    if (dur > 0.05) p.st.blind = Math.max(p.st.blind || 0, dur);
  }
}
/* MOLOTOF: yere düşünce ateş alanı */
function nadeFire(x, y, own) {
  addArea('molo', { x, y }, { r: NADE_MO_R, dur: NADE_MO_DUR }, own);
  emitSnd('fire', x, y);
  botsHear(x, y, own ? own.team : -1, 700);
}
/* 04 updateZones: ateşin içindekiler (dost ateşi kapalıysa takım arkadaşı yanmaz) */
function nadeFireTick(a, dt, own) {
  const ff = ffOn();
  for (const t of S.players) {
    if (!t.alive || (t.team === a.team && !ff) || !inR(t, a.x, a.y, a.r + PR * 0.5)) continue;
    if (FLR && (t.x < FLR.split) !== (a.x < FLR.split)) continue;
    dot(t, NADE_MO_DPS, dt, own, 'molo'); t.zoneSlow = Math.min(t.zoneSlow, 0.8);
  }
}
/* BOTLAR: satın alma (ekonomi iyiyse) */
function nadeBotBuy(p) {
  if (!p.gr) p.gr = [0, 0, 0];
  const want = shuffle(['fl', 'he', 'mo', 'fl']).slice(0, p.credits >= 2400 ? 2 : 1);
  for (const id of want) if (p.credits >= NADES[NADE_IX[id]].price + 500 && Math.random() < 0.65) nadeBuy(p, id);
}
/* BOTLAR: kullanım — son görülen rakibe molotof / el bombası, bölgeye girerken flaş, kurulu bombaya molotof */
function nadeBotUse(p, ai, vis, lk, siteC, dSite, side, preplant) {
  if (!nadeHas(p) || p.fireCD > 0 || S.time - (typeof p.lastThrow === 'number' ? p.lastThrow : -9) < 2.5 || p.slot === 4) return false;
  const D2 = o => dist(p.x, p.y, o.x, o.y), sp = S.bomb;
  // takım arkadaşını vurmasın / kör etmesin: hedefin yakınında arkadaş varsa atmaz (flaşta yalnızca insan arkadaşlar, geniş alan)
  const safe = (k, o) => !S.players.some(q => q.alive && q !== p && q.team === p.team && (k === 1 ? !q.isBot && dist(q.x, q.y, o.x, o.y) < 800 : dist(q.x, q.y, o.x, o.y) < (k === 0 ? NADE_HE_R + 80 : NADE_MO_R + 100)));
  const at = (k, o) => { if (!(p.gr[k] > 0) || !safe(k, o) || !losClear(p.x, p.y, o.x, o.y, true)) return false; p.gk = k; p.ang = Math.atan2(o.y - p.y, o.x - p.x); return nadeThrow(p, true, o); };
  if (!vis && side === 'def' && sp.state === 'planted' && sp.defuser === null && S.players.some(e => e.alive && e.team !== p.team && dist(e.x, e.y, sp.x, sp.y) < 300) && D2(sp) > 200 && D2(sp) < 1100) {
    if (at(2, sp) || at(0, sp)) return true;
  }
  if (!vis && lk && D2(lk) > 260 && D2(lk) < 1000 && Math.random() < 0.3) { if (at(2, lk) || at(0, lk) || (Math.random() < 0.5 && at(1, lk))) return true; }
  if (!vis && side === 'atk' && preplant && siteC && dSite > 320 && dSite < 900 && !ai.used.nade && Math.random() < 0.45) { ai.used.nade = 1; if (at(1, siteC) || at(0, siteC)) return true; }
  return false;
}
