/* =====================================================================
   03e · MAÇ KURALLARI (host / tek oyunculu otoriter; istemci anlık görüntüden 'mr' alır)
   · UZATMA (yalnızca klasik bomba modu): 10–10'da maç bitmez. Her uzatma rauntunda herkesin
     ekonomisi sıfırlanır ve ¤5000 alır, taraflar her raunt değişir; iki farkla öne geçen kazanır.
     6 uzatma rauntunda kazanan çıkmazsa sonraki raunt ALTIN RAUNT: kazanan maçı alır.
   · TAKTİK MOLA: her takımın maç başına 2 hakkı. İstek sonraki satın alma evresinin başında
     geçerli olur: satın alma +30 sn, herkese "TAKTİK MOLA — <TAKIM>" bandı. Botlar istemez.
   · TESLİM OYLAMASI: 4. rauntten itibaren, takım başına 3 rauntta bir. Takımdaki bütün insan
     oyuncular EVET derse geçer (tek insan tek başına teslim olabilir); 20 sn, HAYIR / süre = red.
   · OYUNCU ATMA OYLAMASI (çok oyunculu, CS gibi): yalnızca TAKIM ARKADAŞI atılabilir, oyu da yalnızca hedefin takımındaki
     diğer insanlar verir (en az 2 seçmen; parkurda takım yok: herkes); salt çoğunluk EVET derse atılır, yerine bot geçer.
     Host atılamaz, deathmatch'te (herkes ayrı takım) atma yok.
   İstemciler {t:'act', a:'tmo' | 'vsur' | 'vkick' | 'vote'} gönderir, host doğrular.
   ===================================================================== */
const OT_CREDITS = 5000, OT_GOLD = 6, TMO_MAX = 2, TMO_TIME = 30, VOTE_TIME = 20, SUR_FROM = 4, SUR_EVERY = 3, KICK_CD = 45, KICK_MIN = 2;
function bombOn() { return !!(S && S.cfg) && bombMode(modeOf(S.cfg.mode)); } // klasik, 2'ye 2, kısa bomba (03l)
function isHuman(p) { return !!p && !p.isBot && p.ctrl !== 'bot'; }
function voteHumans(team) { return S ? S.players.filter(p => isHuman(p) && (team === undefined || p.team === team)) : []; }
function msgTo(p, small) { if (p) emit({ k: 'msg', to: p.id, small }); }

/* ---------- UZATMA ---------- */
/* startRound içinde (taraf değişimi ve doğuşlardan önce) */
function otRoundStart() {
  if (S.round <= MATCH_ROUNDS) { S.ot = 0; S.gold = false; return; }
  S.ot = S.round - MATCH_ROUNDS; S.gold = S.ot > OT_GOLD;
  S.swapped = !S.swapped; // her uzatma rauntunda taraf değişir
  S.lossStreak = [0, 0];
  for (const p of S.players) { resetEconomy(p); p.credits = OT_CREDITS; } // iki takım da eşit: sabit kredi, ulti puanı korunur
}
/* endRound içinde: maçın kazananı (null = devam) */
function otMatchEnd(win) {
  if (kbOn()) return S.score[win] >= (S.cfg.tw || KB_WIN) ? win : null; // kısa bomba: ilk 4 raunt · turnuva: 2, finalde 3 (03n)
  if (S.round < MATCH_ROUNDS) return null;
  const d = S.score[0] - S.score[1];
  if (!S.ot) {
    if (d) return d > 0 ? 0 : 1;
    if (!bombOn()) return -1;
    emit({ k: 'msg', small: S.score[0] + '–' + S.score[1] + ' · UZATMAYA GİDİLİYOR!' });
    return null;
  }
  if (S.gold) return win; // altın raunt: kazanan maçı alır
  return Math.abs(d) >= 2 ? (d > 0 ? 0 : 1) : null;
}

/* ---------- TAKTİK MOLA ---------- */
function hostTimeout(p) {
  if (!bombOn() || kbOn() || !isHuman(p) || S.phase === 'over' || S.matchWinner !== null) return;
  const t = p.team;
  if (S.tmo[t] <= 0) { msgTo(p, 'TAKIMININ TAKTİK MOLA HAKKI KALMADI'); return; }
  if (S.tmoQ[t]) { msgTo(p, 'TAKTİK MOLA ZATEN İSTENDİ — SONRAKİ SATIN ALMA EVRESİNDE'); return; }
  S.tmoQ[t] = 1;
  emit({ k: 'msg', team: t, small: p.name + ' TAKTİK MOLA İSTEDİ — SONRAKİ SATIN ALMA EVRESİ +' + TMO_TIME + ' SN' });
  emit({ k: 'msg', team: 1 - t, small: 'RAKİP TAKIM TAKTİK MOLA İSTEDİ' });
}
/* startRound içinde (satın alma süresi ayarlandıktan sonra): bekleyen molalar başlar */
function tmoRoundStart() {
  const on = [];
  for (const t of [0, 1]) if (S.tmoQ[t]) { S.tmoQ[t] = 0; if (S.tmo[t] > 0) { S.tmo[t]--; on.push(t); } }
  S.tmoOn = on.length ? on : null;
  if (on.length) { S.phaseT += TMO_TIME * on.length; emit({ k: 'tmo', t: on }); }
}

/* ---------- OYLAMALAR (teslim / oyuncu atma) ---------- */
function voteOk(p) { return !!S && isHuman(p) && S.phase !== 'over' && S.matchWinner === null; }
function hostSurrender(p) {
  if (!bombOn() || kbOn() || !voteOk(p)) return;
  if (S.vote) { msgTo(p, 'BAŞKA BİR OYLAMA SÜRÜYOR'); return; }
  if (S.round < SUR_FROM) { msgTo(p, 'TESLİM OYLAMASI ' + SUR_FROM + '. RAUNTTEN İTİBAREN AÇILABİLİR'); return; }
  const left = S.surLast[p.team] + SUR_EVERY - S.round;
  if (left > 0) { msgTo(p, 'TAKIMIN 3 RAUNTTA BİR TESLİM OYLAMASI AÇABİLİR · ' + left + ' RAUNT SONRA'); return; }
  S.surLast[p.team] = S.round;
  voteStart({ k: 'sur', team: p.team, el: voteHumans(p.team).map(q => q.id) }, p);
}
/* atma oylamasında hedefin takımı (parkurda takım yok: -1 = herkes) ve oy verenler: hedefin takımındaki diğer insanlar */
function kickTeam(t) { return pkOn() ? -1 : t.team; }
function kickVoters(t) { const tm = kickTeam(t); return voteHumans(tm < 0 ? undefined : tm).filter(q => q.id !== t.id); }
/* bu oyuncu için atma oylaması açılabilir mi (istemci de aynı kuralla listeler, 08h) */
function kickable(t, by) {
  return !!t && !!by && !dmOn() && t.id !== hostId() && t.id !== by.id && isHuman(t) && (kickTeam(t) < 0 || t.team === by.team) && kickVoters(t).length >= KICK_MIN;
}
function hostKickVote(p, tid) {
  if (NET.mode !== 'host' || !voteOk(p)) return; // yalnızca çok oyunculu odada
  const t = S.pmap[tid];
  if (!kickable(t, p)) { msgTo(p, 'BU OYUNCU İÇİN ATMA OYLAMASI AÇILAMAZ'); return; }
  if (S.vote) { msgTo(p, 'BAŞKA BİR OYLAMA SÜRÜYOR'); return; }
  if (S.time < (p._kickT || 0)) { msgTo(p, 'YENİ ATMA OYLAMASI İÇİN ' + Math.ceil(p._kickT - S.time) + ' SN BEKLE'); return; }
  p._kickT = S.time + KICK_CD;
  voteStart({ k: 'kick', tgt: t.id, team: kickTeam(t), el: kickVoters(t).map(q => q.id) }, p);
}
function voteStart(v, p) {
  v.by = p.id; v.y = [p.id]; v.n = []; v.end = S.time + VOTE_TIME; // başlatan EVET sayılır
  S.vote = v;
  const t = v.tgt ? S.pmap[v.tgt] : null;
  emit({ k: 'vote', s: 'start', v: v.k, q: v.q, tm: v.team, by: p.name, tg: t ? t.name : '' });
  voteCheck();
}
function hostVote(p, yes) {
  const v = S && S.vote;
  if (!v || !p || !v.el.includes(p.id) || v.y.includes(p.id) || v.n.includes(p.id)) return;
  (yes ? v.y : v.n).push(p.id);
  voteCheck();
}
function voteCheck() {
  const v = S.vote; if (!v) return;
  // maçtan ayrılan (bota dönen) oyuncu oy veremez: seçmenlerden düşer
  v.el = v.el.filter(id => isHuman(S.pmap[id]));
  v.y = v.y.filter(id => v.el.includes(id)); v.n = v.n.filter(id => v.el.includes(id));
  if (v.k === 'kick' && !isHuman(S.pmap[v.tgt])) { voteEnd(false, 'x'); return; } // hedef zaten ayrıldı
  const n = v.el.length;
  if (!n) { voteEnd(false, 'x'); return; }
  if (v.k === 'kick' && n < KICK_MIN) { voteEnd(false); return; } // seçmen ayrıldı: tek kişi kimseyi atamaz
  if (v.k === 'sur') { // oybirliği
    if (v.n.length) voteEnd(false);
    else if (v.y.length >= n) voteEnd(true);
  } else { // salt çoğunluk
    if (v.y.length * 2 > n) voteEnd(true);
    else if ((n - v.n.length) * 2 <= n) voteEnd(false);
  }
}
/* hostTick başında (her modda) */
function voteTick() {
  const v = S.vote; if (!v) return;
  if (S.phase === 'over') { voteEnd(false, 'x'); return; }
  if (S.time >= v.end) { voteEnd(false, 't'); return; }
  if (((S._vtk = (S._vtk | 0) + 1) % 20) === 0) voteCheck();
}
function voteEnd(pass, why) {
  const v = S.vote; if (!v) return;
  S.vote = null;
  const t = v.tgt ? S.pmap[v.tgt] : null;
  if (why !== 'x') emit({ k: 'vote', s: pass ? 'pass' : why === 't' ? 'time' : 'fail', v: v.k, q: v.q, tm: v.team, tg: t ? t.name : '', y: v.y.length, n: v.el.length });
  if (!pass) return;
  if (v.k === 'dw') { setTimeout(() => { if (S && G.running && G.mode === 'host' && qStartOk(v.q)) dwGo(v.q); }, 900); return; } // gizli merdiven (03r)
  if (v.k === 'sur') surrenderMatch(v.team);
  else kickByVote(v.tgt);
}
function surrenderMatch(team) {
  if (!S || S.phase === 'over' || S.matchWinner !== null) return;
  S.surr = team; S.matchWinner = 1 - team;
  S.phase = 'over'; S.phaseT = 0;
  for (const p of S.players) { p.plantT = 0; p.defT = 0; p.rbT = 0; }
  emit({ k: 'over', w: S.matchWinner, sur: team });
}
function kickByVote(id) {
  const p = S.pmap[id]; if (!p) return;
  emit({ k: 'msg', small: p.name + ' OYLAMAYLA MAÇTAN ATILDI' });
  if (NET.mode !== 'host') return;
  hostKick(id, 'Oyuncu oylamasıyla maçtan atıldın.'); // istemciye bildirilir, bağlantı kapanır → hostDrop: yerine bot geçer
  setTimeout(() => { const c = NET.conns[id]; if (c) hostDrop(c); }, 400);
}

/* ---------- anlık görüntü (istemciye) ---------- */
function rulesSnap() {
  const v = S.vote;
  return { ot: S.ot | 0, gd: S.gold ? 1 : 0, tm: S.tmo, tq: S.tmoQ, to: S.tmoOn || 0, sl: S.surLast, su: S.surr,
    vo: v ? { k: v.k, tm: v.team, tg: v.tgt || '', by: v.by, el: v.el, y: v.y, n: v.n, e: r2(v.end), q: v.q | 0 } : 0 };
}
function rulesApply(m) {
  if (!m || !S) return;
  S.ot = m.ot | 0; S.gold = !!m.gd; S.tmo = m.tm || [0, 0]; S.tmoQ = m.tq || [0, 0]; S.tmoOn = m.to || null;
  S.surLast = m.sl || [-99, -99]; S.surr = m.su === undefined || m.su === null ? -1 : m.su;
  const v = m.vo;
  S.vote = v ? { k: v.k, team: v.tm, tgt: v.tg, by: v.by, el: v.el || [], y: v.y || [], n: v.n || [], end: +v.e || 0, q: v.q | 0 } : null;
}
