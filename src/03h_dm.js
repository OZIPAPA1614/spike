/* =====================================================================
   03h · DEATHMATCH ('dm'): HERKES HERKESE KARŞI (tek oyunculu botlarla + çok oyunculu)
        Motor iki takım üzerine kurulu; deathmatch'te takım kimlikleri korunur ama
        her oyuncu KENDİ takımıdır (team = kadrodaki sırası). Böylece "takım
        arkadaşı mı?" diye bakan her yer (hasar, bot hedefi, mini harita, isim /
        ana hat renkleri, öldürme akışı, ses, ping, sohbet) kendiliğinden "diğer
        herkes rakip" olarak çalışır. Takımı 0/1 dizisi gibi kullanan yerler
        (S.known, skor, spawn bariyeri, izleyici, lobi) burada / ilgili dosyada ele alınır.
        Arena modu (03c): ölünce ~2 sn sonra rakiplerden uzak ve görülmeyen bir noktada
        doğulur (kısa koruma), herkese tüfek + tabanca; mağaza, yetenek, bomba yok.
        30 öldürmeye ilk ulaşan ya da 8 dakika sonunda en çok öldüren kazanır.
        Gems: 1. = galibiyet, 2. ve 3. azaltılmış galibiyet, diğerleri yenilgi (+ öldürme).
        Arayüz (üst çubuk, skor tablosu, maç sonu sıralaması, lobi): 08l.
   ===================================================================== */
const DM_KILLS = 30, DM_MAX = 10;
Object.assign(GEM_REWARD, { dm2: 100, dm3: 70 }); // 2. ve 3. sıra (02h award)
function dmOn() { return !!(S && S.cfg && S.cfg.mode === 'dm'); }
/* takımsız modlar (parkur, deathmatch, poligon): telsiz yok */
function soloOn() { return pkOn() || dmOn() || trOn() || tuOn() || (gvOn() && NET.mode === 'off'); }
/* her oyuncu kendi takımı: takım kimliği = kadrodaki sıra (host ve istemcide aynı sıra) */
function dmTeams(list) { list.forEach((p, i) => { p.team = i; }); }
/* kadro: insanlar + bot doldurma (takım boyutu × 2, en fazla 10; doldurma kapalıysa en az 2 oyuncu) */
function dmRoster(humans, cfg) {
  const roster = humans.map(h => Object.assign({}, h)), names = shuffle(BOT_NAMES.slice());
  const n = Math.max(2, roster.length, cfg.fill ? Math.min(DM_MAX, (cfg.teamSize | 0) * 2) : 0);
  let bn = 0;
  while (roster.length < n) {
    const used = new Set(roster.map(r => r.agent).concat(cfg.bans || [])), free = AGENT_IDS.filter(a => !used.has(a));
    roster.push({ id: 'b' + (++bn), name: names[(bn - 1) % names.length], team: 0, agent: pick(free.length ? free : AGENT_IDS), bot: true, cos: cosRandomBot() });
  }
  dmTeams(roster);
  return roster;
}
/* arSetup sonunda (host): takımlar, bot bilgisi (takım başına), dağınık başlangıç noktaları */
function dmSetup() {
  const A = S.arena;
  dmTeams(S.players);
  S.known = S.players.map(() => ({}));
  A.kl = A.kl || DM_KILLS; A.rk = null;
  const placed = [];
  for (const p of S.players) {
    const c = dmFarSpot(placed), f = findFree(c.x, c.y, PR);
    p.x = f.x; p.y = f.y; p.posVer++; p.vx = 0; p.vy = 0;
    p.ang = Math.atan2(WH / 2 - f.y, WW / 2 - f.x); p.input.ang = p.ang;
    placed.push(f);
  }
}
/* başlangıç: yerleşmiş oyunculardan en uzak nokta */
function dmFarSpot(pts) {
  const L = mapSpots(); let best = L[0], bd = -1;
  for (let k = 0; k < 28; k++) {
    const c = L[(Math.random() * L.length) | 0]; let nd = 1e12;
    for (const q of pts) nd = Math.min(nd, dist2(q.x, q.y, c.x, c.y));
    if (nd > bd) { bd = nd; best = c; }
  }
  return best;
}
/* yeniden doğuş: canlı rakiplerden uzak, mümkünse hiçbirinin görmediği nokta */
function dmSpawnSpot(p) {
  const L = mapSpots(); let best = null, bs = -1e18;
  for (let k = 0; k < 18; k++) {
    const c = L[(Math.random() * L.length) | 0]; let nd = 1e9, seen = 0;
    for (const o of S.players) {
      if (o === p || !o.alive) continue;
      const d = dist(o.x, o.y, c.x, c.y); if (d < nd) nd = d;
      if (!seen && d < 2400 && losClear(o.x, o.y, c.x, c.y, true)) seen = 1;
    }
    const sc = Math.min(nd, 2600) - seen * 2000;
    if (sc > bs) { bs = sc; best = c; }
  }
  return best || L[0];
}
/* sıralama: öldürme ↓, ölüm ↑, hasar ↓, kimlik — maç bitince host'un sırası (S.arena.rk) herkeste aynı */
const DMR = { s: null, t: -9, L: [], rk: null, R: [] };
function dmCmp(a, b) { return b.kills - a.kills || a.deaths - b.deaths || (b.dmg || 0) - (a.dmg || 0) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0); }
function dmRank(fresh) {
  const A = S.arena;
  if (A && A.rk && A.rk.length) {
    if (DMR.rk !== A.rk || DMR.s !== S) { DMR.rk = A.rk; DMR.s = S; DMR.R = A.rk.map(id => S.pmap[id]).filter(Boolean); for (const p of S.players) if (!DMR.R.includes(p)) DMR.R.push(p); DMR.t = -9; }
    return DMR.R;
  }
  if (!fresh && DMR.s === S && Math.abs(S.time - DMR.t) < 0.2 && DMR.L.length === S.players.length) return DMR.L;
  DMR.s = S; DMR.t = S.time; DMR.rk = null;
  DMR.L = S.players.slice().sort(dmCmp);
  return DMR.L;
}
/* üst çubuk / izleyici için sıra: eşit öldürme + ölüm aynı sırayı paylaşır (maç başında herkes 1.); maç bitince son sıralama */
function dmPlace(p) {
  if (!p) return 0;
  if (S.arena && S.arena.rk && S.arena.rk.length) return dmRank().indexOf(p) + 1;
  let n = 1; for (const q of S.players) if (q.kills > p.kills || (q.kills === p.kills && q.deaths < p.deaths)) n++;
  return n;
}
/* süre doldu: en çok öldüren (eşitlikte az ölen) kazanır; tam eşitlik berabere */
function dmTimeUp() {
  const r = dmRank(true), a = r[0], b = r[1];
  const w = a && (!b || a.kills > b.kills || (a.kills === b.kills && a.deaths < b.deaths)) ? a.team : -1;
  arFinish(w, 'Süre doldu');
}
/* öldürme (arOnKill): sınıra ulaşan kazanır */
function dmOnKill(t, att) {
  if (S.phase !== 'live' || !att || att === t) return;
  const kl = S.arena.kl || DM_KILLS;
  if (att.kills >= kl) arFinish(att.team, kl + ' ÖLDÜRMEYE ULAŞTI');
}
