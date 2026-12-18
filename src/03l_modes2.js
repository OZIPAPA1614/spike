/* =====================================================================
   03l · YENİ MODLAR (mantık): TAKIM DEATHMATCH ('td') · 2'YE 2 ('w2') · KISA BOMBA ('kb')
        TAKIM DEATHMATCH: arena modu (03c) — iki takım, yeniden doğma, herkese tüfek + tabanca; her rakip öldürme takıma
          1 puan; sınır (kl) = takım boyutu × 12 (5'e 5'te 60) ya da 8 dakika sonunda önde olan kazanır.
        2'YE 2 (CS Wingman gibi): klasik bomba modu, takım boyutu 2, 12 raunt (6 + 6), uzatma aynı; yalnızca TEK bomba bölgesi
          açık (cfg.os: 'A' | 'B', maç başına rastgele — siteAt kapalı bölgede null döner). Fazla insanlar izleyici olur (w2Fit).
        KISA BOMBA (Valorant Spike Rush gibi): en fazla 7 raunt, ilk 4 raunt kazanan; 3. rauntten sonra taraf değişir; her raunt
          HERKESE AYNI rastgele silah (S.kw), 50 zırh, dolu yetenekler; mağaza, ekonomi, taktik mola ve teslim yok.
        bombOn() üç bomba modunda da doğrudur; dereceli yalnızca klasikte ('bomb').
   ===================================================================== */
const MODE_IDS = ['bomb', 'w2', 'kb', 'gg', 'sn', 'td', 'dm', 'fr', 'pk', 'tr', 'tu', 'gv', 'gv2', 'gv3', 'gv4', 'gv5', 'gv6'];
const MODE_NAMES = { bomb: 'KLASİK', w2: "2'YE 2", kb: 'KISA BOMBA', gg: 'SİLAH YARIŞI', sn: 'SÜPERNOVA', td: 'TAKIM DEATHMATCH', dm: 'DEATHMATCH', fr: 'SERBEST', pk: 'PARKUR', tr: 'ATIŞ POLİGONU', tu: 'EĞİTİM', gv: 'HİKÂYE 1: SON KOPYA', gv2: 'HİKÂYE 2: SON DÜDÜK', gv3: 'HİKÂYE 3: 8. KAMERA', gv4: 'HİKÂYE 4: YILDIZ YAĞMURU', gv5: 'HİKÂYE 5: SON ŞARKI', gv6: 'BÜYÜK FİNAL' }; // gv2–gv6: yalnızca ayarlarda; maç başlarken gv + cfg.s2 / cfg.sk / cfg.gf olur (modeCfgFix)
const TD_PER = 12, W2_ROUNDS = 12, KB_ROUNDS = 7, KB_WIN = 4, KB_BUY = 8;
const KB_POOL = ['sheriff', 'mpist', 'spectre', 'pump', 'vandal', 'phantom', 'lmg', 'dmr', 'operator'];
function bombMode(m) { return m === 'bomb' || m === 'w2' || m === 'kb'; }
function tdOn() { return !!(S && S.cfg && S.cfg.mode === 'td'); }
function w2On() { return !!(S && S.cfg && S.cfg.mode === 'w2'); }
function kbOn() { return !!(S && S.cfg && S.cfg.mode === 'kb'); }
/* lobi / tek oyunculu ayarları moda göre düzelt */
function modeCfgFix(cfg, go) { if (cfg && cfg.mode === 'w2') cfg.teamSize = 2; if (go && cfg && gvMode(cfg.mode)) { const d = cfg.diff, s2 = { gv2: 1, gv3: 3, gv4: 4, gv5: 5, gv6: 2 }[cfg.mode] || (cfg.mode === 'gv' && (cfg.sk || (cfg.gf ? 2 : cfg.s2 ? 1 : 0))) || 0; for (const k in cfg) delete cfg[k]; Object.assign(cfg, gvCfg(s2, d)); } return cfg; }
/* hikâye görevleri: mod listesinde (çok oyunculuda 1 hep açık; tek oyunculuda bitirince · 2: gizli kapı bulununca) */
const gvMode = m => /^gv[2-6]?$/.test(m);
const GV_SUB = { gv: 'HİKÂYE 1: SON KOPYA · NOVA-0 istasyonu: jeneratör, üç çekirdek, kaçış ve Cerrah · odadaki herkes aynı takımda, ölen yeni kopya olarak uyanır', gv2: 'HİKÂYE 2: SON DÜDÜK · karanlık merdiven, KAT SIFIR ve Hakem · odadaki herkes aynı takımda', gv3: 'HİKÂYE 3: 8. KAMERA · gizlilik: kamera ışıklarına yakalanma, seni izleyeni bul · odadaki herkes aynı takımda', gv4: 'HİKÂYE 4: YILDIZ YAĞMURU · gökten düşen meteorları vur, sığınakları koru · odadaki herkes aynı takımda', gv5: 'HİKÂYE 5: SON ŞARKI · kırık plağı sesinden bul, melodiyi çal · odadaki herkes aynı takımda', gv6: 'BÜYÜK FİNAL · beş hikâyenin hepsi tek görevde: tanıdığın herkesi çağır · odadaki herkes aynı takımda' };
function stModeOpts() { mapLocks(); for (const [id, m, on] of [['lbMode', 'gv2', dwFound()], ['spMode', 'gv', gvDone()], ['spMode', 'gv2', dwFound()], ['lbMode', 'gv6', endAll()], ['spMode', 'gv6', endAll()], ...[3, 4, 5].flatMap(k => [['lbMode', 'gv' + k, qSeen(k)], ['spMode', 'gv' + k, qSeen(k)]])]) { const o = $(id) && $(id).querySelector('option[value="' + m + '"]'); if (o) { o.hidden = o.disabled = !on; } } }
/* odanın en fazla oyuncu sayısı */
function lobbyMax() { const L = NET.lobby; return L && L.cfg && L.cfg.mode === 'w2' ? 4 : 10; }
/* maç başında (host / tek oyunculu): 2'ye 2'nin ve turnuva maçının açık bölgesi */
function modeLaunch(cfg) { if (cfg.mode === 'w2' || cfg.tn) { if (cfg.os !== 'A' && cfg.os !== 'B') cfg.os = Math.random() < 0.5 ? 'A' : 'B'; } else delete cfg.os; }
/* 2'ye 2: takım başına en fazla 2 insan — fazlası öbür takıma, o da doluysa izleyiciliğe geçer (host hep oynar) */
function w2Fit(players, cfg) {
  if (cfg.mode !== 'w2') return players;
  cfg.teamSize = 2;
  const T = [[], []], out = [], L = players.slice().sort((a, b) => (b.id === hostId() ? 1 : 0) - (a.id === hostId() ? 1 : 0));
  for (const p of L) { const t = T[p.team].length < 2 ? p.team : T[1 - p.team].length < 2 ? 1 - p.team : -1; if (t < 0) { out.push(p); continue; } p.team = t; T[t].push(p); }
  if (NET.mode === 'host') for (const p of out) { hostSpecSet(p.id, true); netSend(NET.conns[p.id], { t: 'lnote', m: "2'ye 2'de 4 oyuncu var — bu maçı izleyici olarak izliyorsun." }); }
  return players.filter(p => !out.includes(p));
}

/* ---------- TAKIM DEATHMATCH ---------- */
function tdSetup() { const n = Math.max(1, ...[0, 1].map(t => S.players.filter(p => p.team === t).length)); S.arena.kl = TD_PER * Math.min(5, n); }
function tdOnKill(t, att) {
  if (S.phase !== 'live' || !att || att === t || att.team === t.team) return;
  const A = S.arena; A.sc[att.team]++;
  if (A.sc[att.team] >= A.kl) arFinish(att.team, A.kl + ' ÖLDÜRMEYE ULAŞTI');
}

/* ---------- KISA BOMBA ---------- */
/* startRound içinde (host): sıradaki silah (liste bitmeden tekrar etmez), tam yetenek, 50 zırh */
function kbRound() {
  if (!S.kbL || !S.kbL.length) { S.kbL = shuffle(KB_POOL.slice()); if (S.kbL[0] === S.kw) S.kbL.push(S.kbL.shift()); }
  const id = S.kw = S.kbL.shift(), w = WEAPONS[id];
  for (const p of S.players) {
    p.primary = w.slot === 1 ? id : null; p.secondary = w.slot === 2 ? id : 'classic'; p.slot = w.slot; p.armor = 50; p.kit = false; p.credits = 0;
    p.ammo = { classic: { mag: WEAPONS.classic.mag, res: WEAPONS.classic.res } }; p.ammo[id] = { mag: w.mag, res: w.res };
    const ag = AGENTS[p.agent]; for (const k of ['q', 'e']) p.ch[k] = ag[k].max;
    if (S.round > 1) p.ult = Math.min(ag.x.pts, p.ult + 1);
    if (p.ai) p.ai.buyDone = true;
  }
}
/* raunt başı bandının alt yazısı */
function roundSideTxt(side) {
  const os = S && S.cfg && S.cfg.os;
  return side === 'atk' ? (os ? 'SALDIRI — Bombayı ' + os + ' bölgesine kur' : 'SALDIRI — Bombayı A veya B bölgesine kur') : os ? 'SAVUNMA — ' + os + ' bölgesini koru, bombayı imha et' : 'SAVUNMA — Bölgeleri koru, bombayı imha et';
}
/* mod açıklaması (tek oyunculu ekranı + lobi) */
const MODE_SUB = {
  td: 'TAKIM DEATHMATCH · iki takım, ölünce 3 sn sonra yeniden doğarsın · takımca öldürme sınırına ilk ulaşan ya da 8 dakika sonunda önde olan kazanır',
  w2: "2'YE 2 · klasik bomba maçı, 12 raunt (6 + 6) · yalnızca tek bomba bölgesi açık",
  kb: 'KISA BOMBA · ilk 4 raunt kazanan · her raunt herkese aynı rastgele silah, dolu yetenekler · mağaza yok'
};
Object.assign(EN_EXACT, {
  "KLASİK · 5v5 taktik bomba maçı": 'CLASSIC · 5v5 tactical bomb match',
  "2'YE 2 · tek bölge, 12 raunt": '2V2 · one bomb site, 12 rounds', 'KISA BOMBA · 4 raunt kazanan, herkese aynı silah': 'SPIKE SPRINT · first to 4, same weapon for all', 'TAKIM DEATHMATCH · iki takım, yeniden doğmalı': 'TEAM DEATHMATCH · two teams, respawns',
  [MODE_SUB.td]: 'TEAM DEATHMATCH · two teams, respawn 3 s after dying · the first team to the kill limit, or the leader after 8 minutes, wins',
  [MODE_SUB.w2]: '2V2 · classic bomb match, 12 rounds (6 + 6) · only one bomb site is open', [MODE_SUB.kb]: 'SPIKE SPRINT · first to 4 rounds · everyone gets the same random weapon each round, full abilities · no store',
  "2'YE 2": '2V2', 'KISA BOMBA': 'SPIKE SPRINT', 'TAKIM DEATHMATCH': 'TEAM DEATHMATCH', 'KISA BOMBADA MAĞAZA YOK — HERKESE AYNI SİLAH': 'NO STORE IN SPIKE SPRINT — SAME WEAPON FOR EVERYONE',
  "2'ye 2'de 4 oyuncu var — bu maçı izleyici olarak izliyorsun.": '2v2 has 4 players — you are spectating this match.',
  'SALDIRI — Bombayı A bölgesine kur': 'ATTACK — Plant the bomb at site A', 'SALDIRI — Bombayı B bölgesine kur': 'ATTACK — Plant the bomb at site B',
  'SAVUNMA — A bölgesini koru, bombayı imha et': 'DEFENSE — Hold site A, defuse the bomb', 'SAVUNMA — B bölgesini koru, bombayı imha et': 'DEFENSE — Hold site B, defuse the bomb',
  'BOMBA SENDE — A bölgesine götür · [G] bırak': 'YOU HAVE THE BOMB — take it to site A · [G] drop', 'BOMBA SENDE — B bölgesine götür · [G] bırak': 'YOU HAVE THE BOMB — take it to site B · [G] drop',
  'ÖNCE 4 RAUNT KAZANAN TAKIM MAÇI ALIR': 'THE FIRST TEAM TO WIN 4 ROUNDS TAKES THE MATCH'
});
Object.assign(EN_FRAG, { "Mod: 2'YE 2 · ": 'Mode: 2V2 · ', 'Mod: KISA BOMBA · ': 'Mode: SPIKE SPRINT · ', 'Mod: TAKIM DEATHMATCH · ': 'Mode: TEAM DEATHMATCH · ', 'BU RAUNT: ': 'THIS ROUND: ', '3 Kılıç': '3 Sword', ' (sen)': ' (you)', 'Takımca ilk ': 'First team to ', ' öldürmeye ulaşan kazanır': ' kills wins' });
EN_RULES.push([/^İLK (\d+) KILLS WINS$/, 'FIRST TO $1 KILLS WINS']);
