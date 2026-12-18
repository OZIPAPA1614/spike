/* =====================================================================
   06c · LOBİ KURALLARI: HARİTA OYLAMASI + AJAN YASAKLAMA (host otoriter)
   · HARİTA OYLAMASI: lobide harita "OYLAMA" seçiliyse (cfg.map = -2) herkes bir harita kartına
     oy verir (istemci {t:'mvote', m}); sayılar lobi yayınıyla canlı güncellenir. Maç başlarken
     (host düğmesi ya da açık sunucunun otomatik başlatması — ikisi de selStart) en çok oy alan
     harita seçilir: eşitlikte en çok oy alanlardan rastgele, hiç oy yoksa rastgele.
   · AJAN YASAKLAMA (cfg.ban): ajan seçimi ~12 sn'lik yasaklama evresiyle başlar. Her takımın
     insanları yasaklanacak ajana oy verir ({t:'ban'} / {t:'banlock'}); en çok oy alan yasaklanır,
     eşitlikte rastgele, insanı olmayan / oy vermeyen takım rastgele yasaklar. Yasaklı ajanları kimse
     (insan, bot, süre dolunca otomatik seçim, buildRoster bot doldurma) alamaz. PARKUR'da ajan yok.
   ===================================================================== */
const MAP_VOTE = -2, BAN_TIME = 12;
/* ---------- HARİTA OYLAMASI ---------- */
function mvCounts(L) {
  const c = new Array(MAPS.length).fill(0);
  if (L && L.mv) for (const id in L.mv) {
    const m = L.mv[id];
    if (m >= 0 && m < MAPS.length && lobbyMapOpen(m) && L.players.some(p => p.id === id)) c[m]++; // lobiden çıkanın oyu sayılmaz
  }
  return c;
}
function mapVotePick(L) {
  const c = mvCounts(L), mx = Math.max(0, ...c), top = [];
  c.forEach((n, i) => { if (n === mx && mapOpen(i)) top.push(i); }); // kilitli harita çıkmaz (01h)
  return pick(top);
}
function mvHost(id, m) {
  const L = NET.lobby;
  if (!L || L.inGame || NET.sel || rmBusy() || L.cfg.map !== MAP_VOTE || L.cfg.mode === 'pk') return;
  m = m | 0; if (!mapOpen(m) || !L.players.some(p => p.id === id)) return;
  (L.mv || (L.mv = {}))[id] = m;
  broadcastLobby();
}
/* lobide oy ver: host doğrudan, istemci mesajla */
function mvVote(m) {
  if (NET.mode === 'host') mvHost(G.myId, m);
  else if (NET.mode === 'client') netSend(NET.conn, { t: 'mvote', m });
}

/* ---------- AJAN YASAKLAMA ---------- */
function banOn(cfg) { return !!(cfg && cfg.ban) && cfg.mode !== 'pk' && cfg.mode !== 'dm' && cfg.mode !== 'td' && cfg.mode !== 'tr'; } // parkur / deathmatch / poligon: yasaklama yok
function banBanned(agent) { const s = NET.sel; return !!(s && s.bans && s.bans.includes(agent)); }
/* selStart içinde: yasaklama evresiyle başla */
function banInit(s) {
  if (!banOn(s.cfg)) { s.ph = 'pick'; return; }
  s.ph = 'ban'; s.remain = BAN_TIME; s.bv = {}; s.bl = {}; s.bans = null;
}
function banApplyVote(id, agent) {
  const s = NET.sel; if (!s || s.ph !== 'ban' || !agentOk(agent) || s.bl[id]) return;
  if (!s.players.some(p => p.id === id)) return;
  s.bv[id] = agent; selBroadcast();
}
function banApplyLock(id) {
  const s = NET.sel; if (!s || s.ph !== 'ban' || !s.bv[id]) return;
  s.bl[id] = true; selBroadcast();
}
function banAllLocked(s) { return s.players.length > 0 && s.players.every(p => s.bl[p.id]); }
/* oylar sayılır, her takım bir ajan yasaklar → seçim evresi */
function banFinish() {
  const s = NET.sel; if (!s || s.ph !== 'ban') return;
  const bans = [];
  for (const team of [0, 1]) {
    const c = {};
    for (const p of s.players) if (p.team === team && agentOk(s.bv[p.id])) c[s.bv[p.id]] = (c[s.bv[p.id]] || 0) + 1;
    const mx = Math.max(0, ...Object.values(c));
    let ag = mx ? pick(Object.keys(c).filter(a => c[a] === mx)) : null;
    if (!ag) ag = pick(AGENT_IDS.filter(a => !bans.includes(a))); // oy yok / insan yok: rastgele (diğer takımın yasağı dışında)
    bans.push(ag);
  }
  s.bans = bans; s.cfg.bans = bans.slice();
  s.ph = 'pick'; s.remain = 35;
  selBroadcast();
}
/* ekrandan: yasak oyu / kilit */
function banVote(agent) {
  if (NET.mode === 'client') netSend(NET.conn, { t: 'ban', agent }); else banApplyVote(G.myId, agent);
}
function banLock() {
  if (NET.mode === 'client') netSend(NET.conn, { t: 'banlock' }); else banApplyLock(G.myId);
}
