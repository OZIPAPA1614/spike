/* =====================================================================
   08h · MAÇ KURALLARI ARAYÜZÜ
   · OYLAMA KUTUSU (HUD): "TESLİM OYLAMASI · EVET [K] / HAYIR [L] · 1/2 · 15 sn" — telefonda dokunulan
     EVET / HAYIR düğmeleri; oyun kolunda OPTIONS menüsündeki düğmeler.
   · ESC MENÜSÜ: oy ver, TAKTİK MOLA, TESLİM OL (iki kez bas), OYUNCU ATMA listesi (çok oyunculu).
   · TAKTİK MOLA bandı (geri sayımlı), skor tablosunda kalan molalar, maç sonu notu (teslim / uzatma).
   · LOBİ: harita oylaması kartları. Tuşlar KB_ACTS'tadır (tmo / vsur / vyes / vno).
   ===================================================================== */
const RUL = { surK: 0, surB: 0, vsig: '', psig: '', ksig: '' };
/* ---------- durumlar (istemci de anlık görüntüden hesaplar) ---------- */
function tmoState(me) {
  if (!bombOn() || kbOn() || !isHuman(me)) return null;
  const t = me.team, n = S.tmo[t] | 0;
  if (S.phase === 'over' || S.matchWinner !== null) return { ok: false, n, why: 'MAÇ BİTTİ' };
  if (S.tmoQ[t]) return { ok: false, n, why: 'MOLA İSTENDİ — SONRAKİ SATIN ALMA EVRESİNDE BAŞLAR' };
  if (n <= 0) return { ok: false, n, why: 'TAKTİK MOLA HAKKI KALMADI' };
  return { ok: true, n, why: '' };
}
function surState(me) {
  if (!bombOn() || kbOn() || !isHuman(me)) return null;
  if (S.phase === 'over' || S.matchWinner !== null) return { ok: false, why: 'MAÇ BİTTİ' };
  if (S.vote) return { ok: false, why: 'BAŞKA BİR OYLAMA SÜRÜYOR' };
  if (S.round < SUR_FROM) return { ok: false, why: 'TESLİM: ' + SUR_FROM + '. RAUNTTEN İTİBAREN' };
  const left = S.surLast[me.team] + SUR_EVERY - S.round;
  if (left > 0) return { ok: false, why: 'TESLİM: ' + left + ' RAUNT SONRA' };
  return { ok: true, why: '' };
}
function kickTargets(me) {
  if (G.mode === 'sp' || !S || !isHuman(me) || S.phase === 'over') return [];
  return S.players.filter(p => kickable(p, me)); // yalnızca takım arkadaşı, en az 2 seçmen · host atılamaz (03e)
}
function myVote() {
  const v = S && S.vote; if (!v) return null;
  const el = v.el.includes(G.myId), done = v.y.includes(G.myId) ? 'y' : v.n.includes(G.myId) ? 'n' : '';
  return { v, el, done, can: el && !done, need: v.k === 'sur' ? v.el.length : Math.floor(v.el.length / 2) + 1, left: Math.max(0, Math.ceil(v.end - S.time)) };
}
function voteTitle(v) {
  if (v.k === 'dw') return (v.q | 0) > 2 ? L2('{0} — HEP BİRLİKTE GİDELİM Mİ?', '{0} — SHALL WE ALL GO?', [qTitle(v.q)]) : L2('KARANLIK MERDİVEN — HEP BİRLİKTE İNELİM Mİ?', 'DARK STAIRCASE — SHALL WE ALL GO DOWN?');
  if (v.k === 'sur') return tl('TESLİM OYLAMASI');
  if (v.tgt === G.myId) return tl('SENİ ATMA OYLAMASI');
  const t = S.pmap[v.tgt]; return tl('OYUNCU ATMA') + ': ' + (t ? t.name : '?');
}

/* ---------- istekler: tek oyunculu / host doğrudan, istemci 'act' ---------- */
function rulesAct(a, extra) {
  const me = S && S.pmap[G.myId]; if (!me) return;
  if (G.mode === 'client') { netSend(NET.conn, Object.assign({ t: 'act', a }, extra || {})); return; }
  if (a === 'tmo') hostTimeout(me);
  else if (a === 'vsur') hostSurrender(me);
  else if (a === 'vkick') hostKickVote(me, String((extra && extra.id) || ''));
  else if (a === 'vote') hostVote(me, !!(extra && extra.y));
}
function reqVote(y) { const mv = myVote(); if (mv && mv.can) { rulesAct('vote', { y: y ? 1 : 0 }); AU.play('click'); } }
function reqTimeout() {
  const me = S && S.pmap[G.myId], st = tmoState(me);
  if (!st) { if (me) showMsg(null, 'TAKTİK MOLA YALNIZCA KLASİK MODDA', PAL.dim); return false; }
  if (!st.ok) { showMsg(null, st.why, PAL.dim); return false; }
  rulesAct('tmo'); return true;
}
/* teslim: yanlışlıkla basılmasın diye iki aşamalı (tuşa / düğmeye 3–4 sn içinde tekrar bas) */
function reqSurrender(armKey) {
  const me = S && S.pmap[G.myId], st = surState(me);
  if (!st) { if (me) showMsg(null, 'TESLİM OYLAMASI YALNIZCA KLASİK MODDA', PAL.dim); return; }
  if (!st.ok) { showMsg(null, st.why, PAL.dim); return; }
  const now = performance.now();
  if (now - RUL[armKey] < (armKey === 'surK' ? 3000 : 4000)) { RUL[armKey] = 0; rulesAct('vsur'); return; }
  RUL[armKey] = now;
  if (armKey === 'surK') showMsg(null, 'TESLİM OYLAMASI: ONAYLAMAK İÇİN ' + kbLabel('vsur') + ' TUŞUNA TEKRAR BAS', PAL.gold);
}
function rulesKey(act) {
  if (!S) return;
  if (act === 'vyes' || act === 'vno') reqVote(act === 'vyes');
  else if (act === 'tmo') reqTimeout();
  else if (act === 'vsur') reqSurrender('surK');
}

/* ---------- olaylar (host anında, istemci anlık görüntüyle) ---------- */
function rulesEvent(ev, me) {
  if (ev.k === 'tmo') { AU.play('lockbeep'); return; }
  if (ev.v === 'dw') { if (ev.s === 'start') { AU.play('request'); showMsg(null, ev.q > 2 ? L2('{0} bir hikâye buldu: {1} (kabul edilirse maç biter)', '{0} found a story: {1} (the match ends if you agree)', [ev.by, qTitle(ev.q)]) : L2('{0} karanlık merdivenden inmek istiyor (maç biter)', '{0} wants to go down the dark stairs (the match ends)', [ev.by]), '#a08cff'); } else showMsg(null, ev.s === 'pass' ? ev.q > 2 ? L2('HERKES GELİYOR', 'EVERYONE IS COMING') : L2('HERKES AŞAĞI İNİYOR', 'EVERYONE IS GOING DOWN') : ev.q > 2 ? L2('ŞİMDİLİK MAÇA DEVAM', 'BACK TO THE MATCH FOR NOW') : L2('ŞİMDİLİK KİMSE İNMİYOR', 'NOBODY IS GOING DOWN FOR NOW'), ev.s === 'pass' ? '#a08cff' : PAL.dim); return; }
  const mine = !!me && (me.team === ev.tm || ev.tm === -1); // atma oylaması hedefin takımında (parkurda herkes)
  if (ev.s === 'start') {
    if (!mine) return;
    AU.play('request');
    showMsg(null, ev.v === 'sur' ? ev.by + ' TESLİM OYLAMASI BAŞLATTI' : ev.by + ' OYUNCU ATMA OYLAMASI BAŞLATTI: ' + ev.tg, PAL.gold);
    return;
  }
  if (ev.v === 'sur') {
    if (ev.s === 'pass') { const my = !!me && me.team === ev.tm; showMsg(my ? 'TESLİM OLDUNUZ' : 'RAKİP TESLİM OLDU', my ? 'Takımın oybirliğiyle teslim oldu' : 'Rakip takım oybirliğiyle teslim oldu', my ? PAL.red : PAL.teal, 4); }
    else if (mine) showMsg(null, ev.s === 'time' ? 'TESLİM OYLAMASI SÜRESİ DOLDU — REDDEDİLDİ' : 'TESLİM OYLAMASI REDDEDİLDİ', PAL.dim);
  } else if (ev.s !== 'pass' && mine) showMsg(null, 'ATMA OYLAMASI REDDEDİLDİ: ' + ev.tg, PAL.dim);
}

/* ---------- HUD: taktik mola bandı, skor tablosu, maç sonu ---------- */
function tmoBanner() {
  if (!S || S.phase !== 'buy' || !S.tmoOn || !S.tmoOn.length || !bombOn()) return false;
  const me = S.pmap[G.myId], mt = me ? me.team : 0, on = S.tmoOn, both = on.length > 1, t = on[0];
  const name = both ? 'İKİ TAKIM' : sideOf(t) === 'atk' ? 'SALDIRANLAR' : 'SAVUNANLAR';
  const col = both ? PAL.gold : t === mt ? TC.a : TC.e, sm = IS_TOUCH ? 0.72 : 1, y = IS_TOUCH ? Math.max(H * 0.24, (UIS.topB || 0) + 6) : H * 0.24; // telefonda üst çubuğun altında
  ctx.save();
  ctx.fillStyle = 'rgba(15,25,35,0.86)'; ctx.fillRect(0, y, W, 104 * sm);
  ctx.fillStyle = col; ctx.fillRect(0, y, W, 3); ctx.fillRect(0, y + 104 * sm - 3, W, 3);
  txt('⏸ TAKTİK MOLA — ' + name, W / 2, y + 30 * sm, Math.round(34 * sm), col, 'center');
  txt(fmtTime(S.phaseT), W / 2, y + 64 * sm, Math.round(28 * sm), PAL.white, 'center');
  txt((both ? 'İki takım da mola aldı' : t === mt ? 'Takımın mola aldı — planınızı konuşun' : 'Rakip takım mola aldı') + ' · RAUNT ' + S.round, W / 2, y + 90 * sm, 13, PAL.dim, 'center', 'normal');
  ctx.restore();
  UIS.tmoDrawn = (UIS.tmoDrawn | 0) + 1;
  return true;
}
function sbHeader(mt) {
  if (!S || !bombOn()) return '';
  let s = 'TAKTİK MOLA · SİZ ' + (S.tmo[mt] | 0) + ' · RAKİP ' + (S.tmo[1 - mt] | 0);
  if (S.ot) s += ' · ' + (S.gold ? 'ALTIN RAUNT' : 'UZATMA ' + S.ot + '/' + OT_GOLD);
  return s;
}
function sbFooter() {
  if (!S || G.mode === 'sp' || !kickTargets(S.pmap[G.myId]).length) return '';
  return 'OYUNCU ATMA OYLAMASI: ' + (padOn() ? padGlyph('pause') : IS_TOUCH ? '❚❚' : 'ESC') + ' MENÜSÜ → OYUNCU AT';
}
function endNoteText(mt) {
  if (!S || pkOn() || !bombOn()) return '';
  if (S.surr === 0 || S.surr === 1) return S.surr === mt ? 'TAKIMIN TESLİM OLDU' : 'RAKİP TAKIM TESLİM OLDU';
  if (S.ot) return S.gold ? 'ALTIN RAUNTTA BİTTİ' : 'UZATMADA BİTTİ · ' + S.ot + '. UZATMA RAUNDU';
  return '';
}

/* ---------- oylama kutusu + ESC menüsü (5 Hz) ---------- */
function rulesUiTick() {
  vbUpdate();
  if (UI.pauseOpen) { pmRefresh(false); rkPauseUi(); } // + dereceli çıkış uyarısı (08n)
}
function vbUpdate() {
  const box = $('voteBox'); if (!box) return;
  const me = S && G.running ? S.pmap[G.myId] : null, mv = me ? myVote() : null;
  let show = false;
  if (mv && !CINE.on && !UI.pauseOpen && !UI.setOpen && !UI.tedit && S.phase !== 'over') show = mv.el || me.team === mv.v.team || (mv.v.k === 'kick' && mv.v.team === -1 && isHuman(me));
  box.classList.toggle('hidden', !show);
  if (!show) { UIS.voteOff = 0; RUL.vsig = ''; return; }
  const v = mv.v, btns = mv.can && IS_TOUCH && !padOn();
  let keys;
  if (!mv.el) keys = tl('OY VEREMEZSİN');
  else if (mv.done) keys = tl(mv.done === 'y' ? 'OY VERDİN: EVET' : 'OY VERDİN: HAYIR');
  else if (padOn()) keys = tl('EVET / HAYIR') + ': ' + padGlyph('pause') + ' ' + tl('MENÜSÜ');
  else if (IS_TOUCH) keys = tl('EVET / HAYIR');
  else keys = tl('EVET') + ' [' + kbLabel('vyes') + '] / ' + tl('HAYIR') + ' [' + kbLabel('vno') + ']';
  const title = voteTitle(v), s = keys + ' · ' + v.y.length + '/' + mv.need + ' · ' + tl(mv.left + ' sn'), sig = title + '|' + s + '|' + btns;
  if (sig !== RUL.vsig) {
    RUL.vsig = sig; $('voteT').textContent = title; $('voteS').textContent = s;
    $('voteB').style.display = btns ? 'flex' : 'none'; $('voteY').textContent = tl('EVET'); $('voteN').textContent = tl('HAYIR');
  }
  // telefonda kutu üst çubuğun altında; ortadaki mesajlar kutunun altına iner
  if (IS_TOUCH) { const k = hudScale(); box.style.top = Math.round(46 + 70 * k) + 'px'; UIS.voteOff = Math.max(0, (box.offsetHeight + 6) / k - 12); }
  else { box.style.top = ''; UIS.voteOff = 0; }
}
function pmRefresh(force) {
  sfPauseUi(force); // OYUNCULAR: sessize al / engelle / şikayet (08r)
  const box = $('pmRules'); if (!box) return;
  const me = S && G.running ? S.pmap[G.myId] : null;
  const ts = me ? tmoState(me) : null, ss = me ? surState(me) : null, kt = me ? kickTargets(me) : [], mv = me ? myVote() : null;
  const vote = !!(mv && mv.el), armed = performance.now() - RUL.surB < 4000, show = !!(ts || ss || kt.length || vote);
  const sig = JSON.stringify([show, ts, ss, kt.map(p => p.id + ':' + p.name), mv && [voteTitle(mv.v), mv.v.y.length, mv.need, mv.done, mv.left], armed, !!S && !!S.vote, LANG, padOn()]);
  if (!force && sig === RUL.psig) return;
  RUL.psig = sig;
  box.classList.toggle('hidden', !show);
  if (!show) return;
  // oylama
  $('pmVote').classList.toggle('hidden', !vote);
  if (vote) {
    $('pmVoteT').textContent = voteTitle(mv.v) + ' · ' + mv.v.y.length + '/' + mv.need + ' · ' + tl(mv.left + ' sn') + (mv.done ? ' · ' + tl(mv.done === 'y' ? 'OY VERDİN: EVET' : 'OY VERDİN: HAYIR') : '');
    $('pmYes').textContent = tl('EVET'); $('pmNo').textContent = tl('HAYIR');
    $('pmYes').disabled = $('pmNo').disabled = !mv.can;
  }
  // taktik mola + teslim
  $('pmRow').classList.toggle('hidden', !ts && !ss);
  const kh = a => IS_TOUCH || padOn() ? '' : ' <span class="kh">' + esc(kbLabel(a)) + '</span>';
  $('pmTmo').classList.toggle('hidden', !ts);
  if (ts) { $('pmTmo').innerHTML = esc(tl('TAKTİK MOLA') + ' (' + ts.n + ')') + kh('tmo'); $('pmTmo').disabled = !ts.ok; }
  $('pmSur').classList.toggle('hidden', !ss);
  if (ss) { $('pmSur').innerHTML = esc(tl(armed && ss.ok ? 'EMİN MİSİN? TEKRAR BAS' : 'TESLİM OL')) + (armed ? '' : kh('vsur')); $('pmSur').disabled = !ss.ok; }
  const why = [ts && !ts.ok ? ts.why : '', ss && !ss.ok ? ss.why : ''].filter(Boolean).map(tl).join(' · ');
  $('pmNote').textContent = why || (ts || ss ? tl('Taktik mola: sonraki satın alma +30 sn · Teslim: takımdaki herkes EVET derse') : '');
  // oyuncu atma (çok oyunculu)
  $('pmKick').classList.toggle('hidden', !kt.length);
  if (kt.length) {
    const ks = kt.map(p => p.id + ':' + p.name).join(',') + '|' + (!!S.vote) + LANG;
    if (ks !== RUL.ksig) {
      RUL.ksig = ks;
      $('pmKick').querySelector('.pmlbl').textContent = tl('OYUNCU ATMA OYLAMASI');
      $('pmKickL').innerHTML = kt.map(p => '<button type="button" data-id="' + esc(p.id) + '"' + (S.vote ? ' disabled' : '') + '>✕ ' + esc(tl('AT')) + ': ' + esc(p.name) + '</button>').join('');
    }
  } else RUL.ksig = '';
}

/* ---------- LOBİ: harita oylaması kartları ---------- */
function mvRender() {
  const L = NET.lobby, box = $('lbVote'); if (!box) return;
  const on = !!(L && L.cfg && L.cfg.map === MAP_VOTE && L.cfg.mode !== 'pk');
  box.classList.toggle('hidden', !on);
  if (!on) return;
  const g = $('lbVoteG');
  if (g.children.length !== MAPS.length) {
    g.innerHTML = MAPS.map((m, i) => {
      const t = m.theme, f = t.floor || {}, sky = t.sky || ['#223', '#334'];
      // küçük önizleme: gökyüzü → zemin → bölge → su renkleri (haritanın teması)
      const bg = 'linear-gradient(90deg,' + sky[0] + ',' + sky[1] + ' 38%,' + (f.floor ? f.floor[0] : '#556') + ' 38%,' + (f.floor ? f.floor[1] : '#556') + ' 64%,' + (f.site ? f.site[0] : '#776') + ' 64%,' + (f.site ? f.site[1] : '#776') + ' 82%,' + (f.water || f.bg || '#246') + ' 82%)';
      return '<button type="button" class="mvc" data-m="' + i + '"><span class="mvp" style="background:' + bg + '"></span><span class="mvn">' + esc(m.name) + '</span><span class="mvd">' + esc(m.desc) + '</span><b class="mvk"></b></button>';
    }).join('');
    for (const b of g.querySelectorAll('.mvc')) b.onclick = () => mvVote(+b.dataset.m);
  }
  const c = mvCounts(L), mine = (L.mv || {})[G.myId], mx = Math.max(0, ...c);
  for (const b of g.children) {
    const i = +b.dataset.m;
    const lk = !lobbyMapOpen(i); b.disabled = lk; b.classList.toggle('lock', lk); { const d = b.querySelector('.mvd'), t = lk ? '🔒 son düdükten sonra açılır' : MAPS[i].desc; if (d.dataset.t !== t) { d.dataset.t = t; d.textContent = t; } } // kilitli harita (01h)
    b.classList.toggle('mine', mine === i); b.classList.toggle('top', mx > 0 && c[i] === mx);
    b.querySelector('.mvk').textContent = c[i] ? c[i] + ' OY' : '';
  }
}

/* ---------- kurulum ---------- */
function rulesInit() {
  $('voteY').addEventListener('click', e => { e.preventDefault(); reqVote(true); });
  $('voteN').addEventListener('click', e => { e.preventDefault(); reqVote(false); });
  $('pmYes').onclick = () => { reqVote(true); setTimeout(() => pmRefresh(true), 80); };
  $('pmNo').onclick = () => { reqVote(false); setTimeout(() => pmRefresh(true), 80); };
  $('pmTmo').onclick = () => { reqTimeout(); setTimeout(() => pmRefresh(true), 80); };
  $('pmSur').onclick = () => { reqSurrender('surB'); pmRefresh(true); setTimeout(() => pmRefresh(true), 80); };
  $('pmKickL').addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('button[data-id]'); if (!b || b.disabled) return;
    rulesAct('vkick', { id: b.dataset.id }); setTimeout(() => pmRefresh(true), 120);
  });
}

Object.assign(EN_EXACT, {
  'TAKTİK MOLA İSTE': 'CALL TACTICAL TIMEOUT', 'TESLİM OYLAMASI (2 KEZ BAS)': 'SURRENDER VOTE (PRESS TWICE)', 'OY: EVET': 'VOTE: YES', 'OY: HAYIR': 'VOTE: NO',
  'TESLİM OYLAMASI': 'SURRENDER VOTE', 'SENİ ATMA OYLAMASI': 'VOTE TO KICK YOU', 'OYUNCU ATMA': 'KICK PLAYER', 'OY VEREMEZSİN': 'YOU CANNOT VOTE',
  'OY VERDİN: EVET': 'YOU VOTED: YES', 'OY VERDİN: HAYIR': 'YOU VOTED: NO', 'EVET / HAYIR': 'YES / NO', 'MENÜSÜ': 'MENU', 'EVET': 'YES', 'HAYIR': 'NO',
  'TAKTİK MOLA': 'TACTICAL TIMEOUT', 'TESLİM OL': 'SURRENDER', 'EMİN MİSİN? TEKRAR BAS': 'SURE? PRESS AGAIN', 'AT': 'KICK',
  'OYUNCU ATMA OYLAMASI': 'KICK VOTE', 'MAÇ BİTTİ': 'MATCH OVER', 'BAŞKA BİR OYLAMA SÜRÜYOR': 'ANOTHER VOTE IS RUNNING',
  'MOLA İSTENDİ — SONRAKİ SATIN ALMA EVRESİNDE BAŞLAR': 'TIMEOUT CALLED — STARTS AT THE NEXT BUY PHASE', 'TAKTİK MOLA HAKKI KALMADI': 'NO TACTICAL TIMEOUTS LEFT',
  'TAKIMININ TAKTİK MOLA HAKKI KALMADI': 'YOUR TEAM HAS NO TACTICAL TIMEOUTS LEFT', 'TAKTİK MOLA ZATEN İSTENDİ — SONRAKİ SATIN ALMA EVRESİNDE': 'TIMEOUT ALREADY CALLED — AT THE NEXT BUY PHASE',
  'RAKİP TAKIM TAKTİK MOLA İSTEDİ': 'THE ENEMY TEAM CALLED A TACTICAL TIMEOUT', 'TAKTİK MOLA YALNIZCA KLASİK MODDA': 'TACTICAL TIMEOUTS ONLY IN CLASSIC MODE',
  'TESLİM OYLAMASI YALNIZCA KLASİK MODDA': 'SURRENDER VOTES ONLY IN CLASSIC MODE', 'BU OYUNCU İÇİN ATMA OYLAMASI AÇILAMAZ': 'YOU CANNOT START A KICK VOTE FOR THIS PLAYER',
  'TESLİM OLDUNUZ': 'YOU SURRENDERED', 'RAKİP TESLİM OLDU': 'THE ENEMY SURRENDERED', 'Takımın oybirliğiyle teslim oldu': 'Your team surrendered unanimously', 'Rakip takım oybirliğiyle teslim oldu': 'The enemy team surrendered unanimously',
  'TESLİM OYLAMASI SÜRESİ DOLDU — REDDEDİLDİ': 'SURRENDER VOTE TIMED OUT — REJECTED', 'TESLİM OYLAMASI REDDEDİLDİ': 'SURRENDER VOTE REJECTED',
  'TAKIMIN TESLİM OLDU': 'YOUR TEAM SURRENDERED', 'RAKİP TAKIM TESLİM OLDU': 'THE ENEMY TEAM SURRENDERED', 'ALTIN RAUNTTA BİTTİ': 'DECIDED IN THE GOLDEN ROUND',
  'ALTIN RAUNT': 'GOLDEN ROUND', '★ ALTIN RAUNT': '★ GOLDEN ROUND',
  'Taktik mola: sonraki satın alma +30 sn · Teslim: takımdaki herkes EVET derse': 'Timeout: next buy phase +30 s · Surrender: if everyone on the team votes YES',
  'Oyuncu oylamasıyla maçtan atıldın.': 'You were kicked from the match by a player vote.', 'AJAN YASAKLA': 'BAN AN AGENT', 'YASAKLA': 'BAN', 'YASAKLANDI ✓': 'BANNED ✓', 'YASAKLI': 'BANNED',
  'yasak seçiyor…': 'choosing a ban…', 'AJAN YASAKLAMA': 'AGENT BAN', 'AÇIK · ajan seçiminden önce her takım 1 ajan yasaklar': 'ON · each team bans 1 agent before agent select',
  'AJAN YASAKLAMA (ajan seçiminden önce her takım 1 ajan yasaklar)': 'AGENT BAN (each team bans 1 agent before agent select)',
  'HARİTA OYLAMASI · bir karta dokunarak oy ver — en çok oy alan harita oynanır': 'MAP VOTE · tap a card to vote — the map with the most votes is played',
  'OYLAMA · oyuncular haritayı seçer': 'VOTE · players pick the map', 'Oylama': 'Vote',
  ['TESLİM OYLAMASI ' + SUR_FROM + '. RAUNTTEN İTİBAREN AÇILABİLİR']: 'SURRENDER VOTES OPEN FROM ROUND ' + SUR_FROM, ['TESLİM: ' + SUR_FROM + '. RAUNTTEN İTİBAREN']: 'SURRENDER: FROM ROUND ' + SUR_FROM,
  'SON RAUNT! · 10–10 OLURSA UZATMA': 'FINAL ROUND! · OVERTIME AT 10–10',
  // harita açıklamaları (tek oyunculu notu ve oylama kartları)
  'Kapalı tesis · derli toplu, dar dönüşler': 'Indoor facility · compact, tight corners', 'Konteyner limanı · geniş ve açık · gündüz': 'Container port · wide and open · daytime',
  'Antik kalıntılar · geniş orta avlu': 'Ancient ruins · wide central courtyard', 'Kutup üssü · uzun hatlar, donmuş havuzlar': 'Polar base · long lanes, frozen pools',
  'Tapınak şehri · dolambaçlı yollar, gölet': 'Temple city · winding paths, pond', 'Gece şehri · sıkışık sokaklar, pasajlar': 'Night city · cramped streets, arcades',
  'Lav gölleri ve bazalt kayalar · kızıl gökyüzü, uzakta tüten yanardağ': 'Lava lakes and basalt rocks · red sky, a smoking volcano in the distance',
  'Palmiyeli kumsal ve lagün · geniş ve güneşli, her yerde su': 'Palm beach and lagoon · wide and sunny, water everywhere',
  'Yörüngedeki istasyon · panelli koridorlar, gökte dev gezegen': 'Orbital station · paneled corridors, a giant planet in the sky',
  'Kiraz ağaçları ve pagodalar · dolambaçlı sokaklar, koi gölleri': 'Cherry trees and pagodas · winding streets, koi ponds',
  'Paslı fabrika ve hurda yığınları · bacalar, zehirli atık havuzları': 'Rusty factory and scrap heaps · chimneys, toxic waste pools'
});
Object.assign(EN_FRAG, {
  'İki takım da mola aldı': 'Both teams took a timeout', 'Takımın mola aldı — planınızı konuşun': 'Your team took a timeout — talk through your plan', 'Rakip takım mola aldı': 'The enemy team took a timeout',
  'BU RAUNDU KAZANAN MAÇI ALIR': 'WHOEVER WINS THIS ROUND WINS THE MATCH', 'ALTIN RAUNT': 'GOLDEN ROUND', ' · SALDIRI': ' · ATTACK', ' · SAVUNMA': ' · DEFENSE', 'Harita: Oylama': 'Map: Vote',
  ' · UZATMAYA GİDİLİYOR!': ' · GOING TO OVERTIME!', 'UZATMA ': 'OVERTIME ', 'TARAFLAR DEĞİŞTİ · HERKESE ¤': 'SIDES SWAPPED · EVERYONE GETS ¤', ' · İKİ FARK ATAN KAZANIR': ' · FIRST TO LEAD BY TWO WINS',
  [' TAKTİK MOLA İSTEDİ — SONRAKİ SATIN ALMA EVRESİ +' + TMO_TIME + ' SN']: ' CALLED A TACTICAL TIMEOUT — NEXT BUY PHASE +' + TMO_TIME + ' S', '⏸ TAKTİK MOLA — ': '⏸ TACTICAL TIMEOUT — ',
  'SALDIRANLAR': 'ATTACKERS', 'SAVUNANLAR': 'DEFENDERS', 'İKİ TAKIM': 'BOTH TEAMS', 'TAKTİK MOLA · SİZ ': 'TIMEOUTS · YOU ', ' · RAKİP ': ' · ENEMY ',
  'TAKIMIN 3 RAUNTTA BİR TESLİM OYLAMASI AÇABİLİR · ': 'YOUR TEAM CAN START A SURRENDER VOTE ONCE EVERY 3 ROUNDS · ',
  ' RAUNT SONRA': ' ROUND(S) LATER', 'TESLİM: ': 'SURRENDER: ', 'YENİ ATMA OYLAMASI İÇİN ': 'WAIT ', ' SN BEKLE': ' S FOR A NEW KICK VOTE',
  ' OYLAMAYLA MAÇTAN ATILDI': ' WAS KICKED BY VOTE', ' TESLİM OYLAMASI BAŞLATTI': ' STARTED A SURRENDER VOTE', ' OYUNCU ATMA OYLAMASI BAŞLATTI: ': ' STARTED A KICK VOTE: ',
  'ATMA OYLAMASI REDDEDİLDİ: ': 'KICK VOTE REJECTED: ', 'TESLİM OYLAMASI: ONAYLAMAK İÇİN ': 'SURRENDER VOTE: PRESS ', ' TUŞUNA TEKRAR BAS': ' AGAIN TO CONFIRM',
  'OYUNCU ATMA OYLAMASI: ': 'KICK VOTE: ', ' MENÜSÜ → OYUNCU AT': ' MENU → KICK PLAYER', 'UZATMADA BİTTİ · ': 'DECIDED IN OVERTIME · ', '. UZATMA RAUNDU': ' OVERTIME ROUND(S)',
  ' · Ajan yasaklama: Açık': ' · Agent ban: On', ' (OYLAMA: ': ' (VOTE: ', ' OY)': ' VOTES)', ' · TAKIMINLA YASAKLANACAK AJANI SEÇ': ' · PICK AN AGENT TO BAN WITH YOUR TEAM', ' · YASAKLI: ': ' · BANNED: ',
  'YASAK: ': 'BAN: '
});
EN_RULES.push([/^(\d+) OY$/, '$1 VOTES']); // harita kartındaki oy sayısı
/* RAUNT SAYISI (lobi / tek oyunculu): seçeneklere göre metinler */
for (const r of ROUND_OPTS) {
  const h = r / 2;
  EN_EXACT['SON RAUNT! · ' + h + '–' + h + ' OLURSA UZATMA'] = 'FINAL ROUND! · OVERTIME AT ' + h + '–' + h;
  EN_EXACT['Botlara karşı tam maç · ' + r + ' raunt · ' + h + '. rauntten sonra taraf değişir'] = 'Full match vs bots · ' + r + ' rounds · sides swap after round ' + h;
  EN_EXACT[r + ' raunt (' + h + ' + ' + h + ')'] = r + ' rounds (' + h + ' + ' + h + ')';
}
Object.assign(EN_EXACT, { 'RAUNT SAYISI': 'NUMBER OF ROUNDS' });
Object.assign(EN_FRAG, { ' · Raunt: ': ' · Rounds: ' });
