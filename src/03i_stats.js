/* =====================================================================
   03i · MAÇ İSTATİSTİKLERİ (host / tek oyunculu toplar)
   Her oyuncunun maç içi sayaçları p.ms'de: atış (sh), isabetli atış (hi), kafadan vuruş (hh) / öldürme (hk),
   asist (a: son 10 sn'de hasar verip öldürmeyen), bomba kurma (pl) / imha (df), ACE (klasikte bir rauntta 5 öldürme),
   clutch (cl: takımında tek kalıp ≥ 2 rakibe karşı rauntu kazanma), en uzun seri (bs), duvardan (wb) / kılıçla (sw) öldürme,
   kazanılan raunt (rw), silah başına öldürme (wk). Öldürme / ölüm / hasar zaten oyuncuda (kills / deaths / dmg, anlık
   görüntüyle istemciye gider). Maç bitince (simAdvance) host insan oyuncuların sayaçlarını tek bir 'mst' olayıyla
   gönderir (bir kez, ~birkaç yüz bayt); istemci kendi satırını alır (02m / 08m progEnd).
   ===================================================================== */
const MS_KEYS = ['sh', 'hi', 'hh', 'hk', 'a', 'pl', 'df', 'ace', 'cl', 'bs', 'wb', 'sw', 'rw'];
function msNew() { return { sh: 0, hi: 0, hh: 0, hk: 0, a: 0, pl: 0, df: 0, ace: 0, cl: 0, bs: 0, wb: 0, sw: 0, rw: 0, ks: 0, hn: 0, kr: -1, rkN: 0, cr: -1, wk: {} }; }
/* fireWeapon: n0 = atıştan önceki isabet sayacı */
function stShot(p, n0) { const m = p.ms; if (!m) return; m.sh++; if (m.hn > n0) m.hi++; }
/* damage: rakibe isabet */
function stHit(t, att, hs, src) {
  const m = att.ms; if (!m || !t.dby) return;
  m.hn++; if (hs && src !== 'sword' && WEAPONS[src]) m.hh++;
  t.dby[att.id] = S.time;
}
/* killPlayer: seri, kafadan / duvardan / kılıçla, ACE, asist, clutch */
function stKill(t, att, src, hs) {
  if (t.ms) t.ms.ks = 0;
  const kid = att && att !== t && att.team !== t.team ? att.id : null;
  if (kid && att.ms) {
    const m = att.ms;
    if (hs) m.hk++;
    if (WB_DMG) m.wb++;
    if (src === 'sword') m.sw++;
    if (WEAPONS[src]) m.wk[src] = (m.wk[src] | 0) + 1;
    if (++m.ks > m.bs) m.bs = m.ks;
    if (bombOn()) { if (m.kr !== S.round) { m.kr = S.round; m.rkN = 0; } if (++m.rkN === 5) m.ace++; }
  }
  if (t.dby) {
    for (const id in t.dby) { if (id === kid || S.time - t.dby[id] > 10) continue; const q = S.pmap[id]; if (q && q.ms && q.team !== t.team) q.ms.a++; }
    t.dby = {};
  }
  if (bombOn() && (S.phase === 'live' || S.phase === 'planted')) {
    let n = 0, last = null, en = 0;
    for (const p of S.players) { if (!p.alive) continue; if (p.team === t.team) { n++; last = p; } else en++; }
    if (n === 1 && en >= 2 && last.ms && last.ms.cr !== S.round) last.ms.cr = S.round; // clutch durumu bu raunt
  }
}
/* endRound: kazanılan raunt + clutch */
function stRoundEnd(win) {
  for (const p of S.players) { const m = p.ms; if (!m || p.team !== win) continue; m.rw++; if (m.cr === S.round) m.cl++; }
}
function stPack(p) { const m = p && p.ms, o = {}; if (!m) return o; for (const k of MS_KEYS) if (m[k]) o[k] = m[k]; if (Object.keys(m.wk).length) o.wk = Object.assign({}, m.wk); return o; }
/* maç bitti (host / tek oyunculu): insanların sayaçları herkese */
function stOver() {
  if (!S || S._mst) return; S._mst = 1;
  const s = {}; for (const p of S.players) if (!p.isBot) s[p.id] = stPack(p);
  emit({ k: 'mst', s });
  rkHostEnd(); // dereceli: herkesin puan değişimi (06e)
}
