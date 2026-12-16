/* =====================================================================
   08l · DEATHMATCH ARAYÜZÜ (mantık 03h)
        Üst çubuk: SIRAN (#2 / 10) + öldürmen · süre · LİDERİN öldürmesi + adı.
        Skor tablosu (TAB): tek sıralama (öldürme ↓, ölüm ↑), kendi satırın vurgulu.
        Maç sonu: 🥇🥈🥉 sıralama + MVP kartı; gems sıraya göre (1. galibiyet,
        2. / 3. azaltılmış galibiyet, diğerleri yenilgi; + öldürme başına).
        Lobi: iki takım yerine tek oyuncu listesi, takım boyutu yerine oyuncu sayısı,
        takım ateşi / ajan yasaklama gizli.
   ===================================================================== */
const DM_MEDAL = ['🥇', '🥈', '🥉'];
function dmTopBar(me) {
  const r = dmRank(), A = S.arena, kl = (A && A.kl) || DM_KILLS, cx = W / 2, y = IS_TOUCH ? tT(46) : 10, bw = 150;
  const lead = r[0], place = dmPlace(me), left = me || r[1] || null;
  panel(cx - 70, y, 140, 48, 0.9);
  txt(S.phase === 'end' || S.phase === 'over' ? '—' : fmtTime(S.phaseT), cx, y + 21, 26, PAL.white, 'center');
  txt(S.phase === 'buy' ? 'HAZIRLAN' : 'DEATHMATCH', cx, y + 40, 11, S.phase === 'buy' ? PAL.gold : PAL.dim, 'center');
  // sol: sıran ve öldürmen · sağ: lider
  for (const [p, dir] of [[left, -1], [lead, 1]]) {
    const x0 = dir < 0 ? cx - 76 - bw : cx + 76, mine = !!(p && me && p === me), col = mine ? TC.a : TC.e;
    ctx.fillStyle = 'rgba(10,14,20,0.8)'; ctx.fillRect(x0, y, bw, 48);
    if (!p) continue;
    const f = clamp(p.kills / kl, 0, 1); ctx.fillStyle = col; ctx.globalAlpha = 0.85;
    if (dir < 0) ctx.fillRect(x0 + bw * (1 - f), y + 44, bw * f, 4); else ctx.fillRect(x0, y + 44, bw * f, 4);
    ctx.globalAlpha = 1;
    txt(String(p.kills), dir < 0 ? x0 + bw - 12 : x0 + 12, y + 20, 26, col, dir < 0 ? 'right' : 'left');
    if (dir < 0) { txt(me ? (specInGame() ? 'SIRASI' : 'SIRAN') : '2.', x0 + 10, y + 14, 10, PAL.dim); txt('#' + (me ? place : 2) + ' / ' + r.length, x0 + 10, y + 31, 15, PAL.white); }
    else { txt('LİDER', x0 + bw - 10, y + 14, 10, PAL.dim, 'right'); txt(p.kills ? p.name : '—', x0 + bw - 10, y + 31, 11, mine ? PAL.gold : PAL.white, 'right'); } // henüz öldüren yoksa lider yok
  }
  const info = 'HERKES HERKESE KARŞI · İLK ' + kl + ' ÖLDÜRME KAZANIR';
  ctx.font = 'bold 12px ' + FONT; const tw = ctx.measureText(tl(info)).width + 24;
  panel(cx - tw / 2, y + 54, tw, 20, 0.8); txt(info, cx, y + 64, 12, PAL.gold, 'center');
  UIS.topR = cx + 76 + bw; UIS.topB = y + 76; // öldürme akışı bunun altına iner (07c)
}
/* skor tablosu: tek sıralama */
function dmBoard(me) {
  const r = dmRank(), kl = (S.arena && S.arena.kl) || DM_KILLS, w = Math.min(720, W - 40), x = W / 2 - w / 2;
  const sm = H < 520, top = sm ? 58 : 70; // telefonda 10 oyuncu sığsın
  const foot = IS_TOUCH ? '' : sbFooter(), { rh, h, y } = sbFit(r.length, top, (sm ? 10 : 20) + (foot ? 22 : 0), sm ? 26 : 30); // üst düğme sırasının altında (07c) · telefonda OYUNCU AT ❚❚ menüsünde
  panel(x, y, w, h, 0.94);
  txt('DEATHMATCH · SIRALAMA', x + 20, y + 22, 18, PAL.white);
  { const n = specCount(); if (n) txt('👁 ' + n + ' İZLEYİCİ', x + w / 2 + 40, y + 23, 12, '#b9c3cf'); }
  txt('İLK ' + kl + ' ÖLDÜRME', x + w - 20, y + 22, 14, PAL.gold, 'right');
  if (foot) txt(foot, x + w / 2, y + h - 16, 11, PAL.dim, 'center', 'normal'); // oyuncu atma oylaması nereden açılır (08h)
  const cols = [['#', 16], ['AJAN', 52], ['OYUNCU', 100], ['K', w - 250], ['Ö', w - 190], ['HASAR', w - 120]], png = NET.mode !== 'off';
  if (png) cols.push(['PİNG', w - 320]); // gecikme (08o)
  for (const c of cols) txt(c[0], x + c[1], y + top - 20, 11, PAL.dim);
  r.forEach((p, i) => {
    const ry = y + top - 4 + i * rh, self = !!(me && p === me), ag = AGENTS[p.agent], cy = ry + (rh - 4) / 2;
    ctx.fillStyle = self ? TC.aT : TC.eT; ctx.fillRect(x + 10, ry, w - 20, rh - 4);
    if (self) { ctx.strokeStyle = PAL.gold; ctx.lineWidth = 1; ctx.strokeRect(x + 10.5, ry + 0.5, w - 21, rh - 5); }
    ctx.save(); ctx.globalAlpha = p.alive ? 1 : 0.5;
    txt(String(i + 1), x + 18, cy, 13, i < 3 ? PAL.gold : PAL.white);
    circle(x + 64, cy, sm ? 9 : 11, ag.color); txt(ag.icon, x + 64, cy + 1, sm ? 10 : 11, '#0b1016', 'center');
    const nm = nmT(p) + (p.isBot ? ' [BOT]' : '') + (self && !specInGame() ? '  (SEN)' : ''), ttl = !sm && titleName(p.ptl), ny = ttl ? ry + 9 : cy;
    const nx0 = x + 100 + lvBadge(x + 100, cy, p.plv, sm ? 14 : 16) + 6; // seviye rozeti (08m)
    txt(nm, nx0, ny, 13, self ? TC.a : TC.e);
    if (ttl) txt(ttl, nx0, ry + 21, 9, 'rgba(245,196,81,0.85)', 'left', 'normal');
    if (png) pingDraw(x + w - 320, cy, p);
    txt(String(p.kills), x + w - 250, cy, 13, PAL.white);
    txt(String(p.deaths), x + w - 190, cy, 13, PAL.white);
    txt(String(Math.round(p.dmg || 0)), x + w - 120, cy, 13, PAL.white);
    ctx.restore();
  });
  UIS.sbBox = [y, h];
}
/* maç sonu: sıralama + MVP · dönüş: { place, res (gems türü), draw } */
function dmShowEnd(me) {
  const r = dmRank(), top = r[0], place = me ? r.indexOf(me) + 1 : 0, mw = S.matchWinner, draw = mw === -1 || mw === null;
  const tie = p => !!(draw && top && p && p.kills === top.kills && p.deaths === top.deaths); // süre bitince birinciliğe eşit
  $('endTitle').textContent = !me ? 'DEATHMATCH BİTTİ' : tie(me) ? 'BERABERE' : place === 1 ? 'ŞAMPİYON' : place + '. OLDUN';
  $('endTitle').className = !me ? '' : place && place <= 3 ? 'win' : 'lose';
  $('endScore').style.fontSize = '26px';
  $('endScore').innerHTML = draw || !top ? '<span>BERABERE</span>' : '🏆 ' + esc(top.name) + ' · ' + top.kills + ' <span>ÖLDÜRME</span>';
  $('endNote').textContent = 'DEATHMATCH · herkes herkese karşı';
  $('endTable').innerHTML = '<tr><th>#</th><th>OYUNCU</th><th>AJAN</th><th>K</th><th>Ö</th><th>HASAR</th></tr>' + r.map((p, i) =>
    '<tr class="' + (me && p === me ? 'al' : 'en') + '"><td>' + (DM_MEDAL[i] || (i + 1)) + '</td><td>' + esc(nmT(p)) + (i === 0 && !draw ? ' <b class="mvp">MVP</b>' : '') + (me && p === me ? ' (sen)' : '') + '</td><td>' +
    AGENTS[p.agent].name + '</td><td>' + p.kills + '</td><td>' + p.deaths + '</td><td>' + Math.round(p.dmg || 0) + '</td></tr>').join('');
  profMvp(top || null);
  const res = !me ? null : tie(me) ? 'dm2' : place === 1 ? 'win' : place === 2 ? 'dm2' : place === 3 ? 'dm3' : 'lose';
  return { place, res, draw };
}
/* maç sonu bandı: kazananın adı */
function dmRendMsg(ev, me) {
  const w = ev.w === -1 ? null : S.players.find(p => p.team === ev.w), mine = !!(me && w === me), dr = !w;
  showMsg(dr ? 'BERABERE' : mine ? 'KAZANDIN!' : w.name + ' KAZANDI', ev.why || '', dr ? PAL.gold : mine ? PAL.teal : PAL.red, 4);
  AU.play(mine || dr ? 'win' : 'lose');
}
/* lobi: deathmatch'te tek liste, oyuncu sayısı; diğer modlarda eski hâli */
function dmLobbyUi(L, on) {
  const scr = $('scr-lobby'); scr.classList.toggle('lbdm', !!on);
  const h = scr.querySelector('.teams .t0 h3'), sz = $('lbSize');
  if (h && h._dm !== on) { h._dm = on; h.textContent = on === 'tn' ? 'KATILIMCILAR · EŞLEŞMELER KURAYLA' : on ? 'OYUNCULAR · HERKES HERKESE KARŞI' : 'TAKIM 1 · İLK YARI SALDIRAN'; }
  if (sz._dm !== on) {
    sz._dm = on; for (const o of sz.options) o.textContent = on === true ? (o.value * 2) + ' oyuncu' : o.value + 'v' + o.value;
    const lb = sz.previousElementSibling; if (lb) lb.textContent = on === true ? 'OYUNCU SAYISI' : 'TAKIM BOYUTU';
  }
  if (on === true) $('lbFF').parentNode.style.display = $('lbBanRow').style.display = 'none'; // takım ateşi / ajan yasaklama yok
}

Object.assign(EN_EXACT, {
  'DEATHMATCH · herkes herkese karşı, 30 öldürme': 'DEATHMATCH · free for all, 30 kills', 'DEATHMATCH · herkes herkese karşı': 'DEATHMATCH · free for all',
  'DEATHMATCH · SIRALAMA': 'DEATHMATCH · STANDINGS', 'DEATHMATCH BİTTİ': 'DEATHMATCH OVER', 'SIRAN': 'YOUR RANK', 'LİDER': 'LEADER', 'KAZANDIN!': 'YOU WON!',
  'OYUNCULAR · HERKES HERKESE KARŞI': 'PLAYERS · FREE FOR ALL', 'OYUNCU SAYISI': 'PLAYERS', 'MAÇA BAŞLA': 'START MATCH', 'OYUNCULAR': 'PLAYERS',
  'HERKES HERKESE KARŞI': 'FREE FOR ALL', 'Takım yok · herkes rakip · ölünce hemen yeniden doğarsın': 'No teams · everyone is an enemy · you respawn right after dying',
  'SIRA': 'RANK', 'SIRASI': 'RANK', 'BAŞLADI — HERKES RAKİP': 'GO — EVERYONE IS AN ENEMY', 'DOĞUŞ KORUMASI': 'SPAWN PROTECTION'
});
Object.assign(EN_FRAG, {
  'DEATHMATCH · herkes herkese karşı · ölünce 2 sn sonra yeniden doğarsın · ilk ': 'DEATHMATCH · free for all · respawn 2 s after dying · first to ',
  ' öldürme ya da 8 dakika sonunda en çok öldüren kazanır': ' kills, or the most kills after 8 minutes, wins',
  'Herkes herkese karşı · ilk ': 'Free for all · first to ', ' öldürme kazanır': ' kills wins', 'HERKES HERKESE KARŞI · İLK ': 'FREE FOR ALL · FIRST TO ', ' ÖLDÜRME KAZANIR': ' KILLS WINS',
  'Mod: DEATHMATCH · herkes herkese karşı · ': 'Mode: DEATHMATCH · free for all · ', ' ÖLDÜRMEYE ULAŞTI': ' KILLS REACHED',
  'ÖLDÜN — ': 'YOU DIED — ', // ölüm paneli: öldürenin adı (07c)
  ' ÖLDÜRME': ' KILLS'
});
EN_RULES.push([/^(.+) KAZANDI$/, '$1 WINS'], [/^(\d+) oyuncu$/, '$1 players'], [/^İLK (\d+) KILLS$/, 'FIRST TO $1 KILLS'], [/^(\d+) KILLS REACHED$/, 'REACHED $1 KILLS']);
