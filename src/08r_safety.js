/* =====================================================================
   08r · OYUNCU GÜVENLİĞİ (arayüz; mantık 02q)
   · Lobide oyuncu satırındaki "⋯" ve duraklatma menüsündeki OYUNCULAR bölümü aynı pencereyi (#sfOv) açar:
     SESİNİ KAPAT / YAZILARINI GİZLE (oturumluk), ENGELLE (kalıcı), ŞİKAYET ET → sebep seç.
   · Ayarlar → SOHBET VE GÜVENLİK: küfür filtresi (stPf, 08g) + ENGELLENEN OYUNCULAR listesi (aynı pencere).
   · Admin paneli (08b, yalnızca OZN): ŞİKAYETLER listesi (rep/), tek tek silme.
   ===================================================================== */
const SFU = { w: null, v: '', sig: '', arm: 0 };

function sfHumans() {
  if (!G.running || !S || G.mode === 'sp') return [];
  const L = S.players.filter(p => p.id !== G.myId && (!p.isBot || p.uid)).map(p => sfWho(p.id));
  for (const s of (typeof specList === 'function' ? specList() : [])) if (s.id !== G.myId) { const w = sfWho(s.id); if (w) L.push(w); }
  return L.filter(Boolean);
}
function sfIcon(w) { return sfBlocked(w) ? '⛔' : (sfMuted(w, 'v') || sfMuted(w, 'c')) ? '🔇' : ''; }
/* lobi satırı: ⋯ (arkadaş düğmesinin yanında) */
function sfSlot(d, p) {
  const w = { id: p.id, uid: p.uid || '', name: p.name }, ic = sfIcon(w);
  const b = document.createElement('button'); b.type = 'button'; b.className = 'sfdot' + (ic ? ' on' : ''); b.textContent = ic || '⋯'; b.title = tl('Sessize al · engelle · şikayet et');
  b.onclick = e => { e.stopPropagation(); sfOpen(w); };
  const f = d.querySelector('.fadd'); if (f) f.after(b); else d.insertBefore(b, d.children[1] || null);
}
/* duraklatma menüsü: insan oyuncular (izleyiciler dahil) */
function sfPauseUi(force) {
  const box = $('pmPl'); if (!box) return;
  const L = UI.pauseOpen || force ? sfHumans() : [], sig = L.map(w => w.id + w.name + sfIcon(w)).join('|') + LANG;
  if (!force && sig === SFU.sig) return; SFU.sig = sig;
  box.classList.toggle('hidden', !L.length);
  $('pmPlL').innerHTML = L.map(w => { const ic = sfIcon(w); return '<button type="button" data-id="' + esc(w.id) + '"' + (ic ? ' class="on"' : '') + '>' + (ic || '⋯') + ' ' + esc(w.name) + '</button>'; }).join('');
  for (const b of $('pmPlL').children) b.onclick = () => { const w = sfWho(b.dataset.id); if (w) sfOpen(w); };
}

/* ---------------- PENCERE ---------------- */
function sfOpen(w) { SFU.w = w; SFU.v = 'p'; sfShowOv(); }
function sfOpenList() { SFU.w = null; SFU.v = 'l'; sfShowOv(); }
function sfShowOv() { UI.sfOpen = true; UI.overlay = true; MOUSE.down = false; $('sfOv').classList.remove('hidden'); if (G.running) { unlockPointer(); syncCursor(); } sfRender(); }
function sfClose() {
  UI.sfOpen = false; SFU.w = null; $('sfOv').classList.add('hidden');
  UI.overlay = UI.pauseOpen || UI.buyOpen || !!UI.setOpen || !!UI.admOpen;
  if (G.running) syncCursor();
  sfChanged();
}
function sfBack() { if (SFU.v === 'r') { SFU.v = 'p'; sfRender(); } else sfClose(); }
/* görünen yerleri tazele: lobi satırları + sohbet, duraklatma listesi, ayar sayısı */
function sfChanged() {
  if (UI.screen === 'scr-lobby' && NET.lobby) { NET.lchat = (NET.lchat || []).filter(c => !sfChatOff(c.id)); uiRenderLobby(); }
  if (G.running && UIS.chat) UIS.chat = UIS.chat.filter(c => !sfChatOff(c.id, !!c.r));
  if (UI.pauseOpen) sfPauseUi(true);
  sfSetUi();
}
function sfSetUi() { const b = $('stBlk'); if (b) b.textContent = 'LİSTE (' + sfBlockList().length + ')'; }
function sfRender() {
  const B = $('sfB'), w = SFU.w; B.innerHTML = ''; B.className = SFU.v === 'l' ? '' : 'two';
  $('sfX').textContent = SFU.v === 'r' ? 'GERİ' : 'KAPAT';
  const add = (t, fn, c) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; if (c) b.className = c; b.onclick = fn; B.appendChild(b); return b; };
  if (SFU.v === 'l') {
    $('sfT').removeAttribute('data-noi18n'); $('sfT').textContent = 'ENGELLENEN OYUNCULAR';
    const L = sfBlockList(); $('sfS').textContent = L.length ? 'Sesleri ve yazıları gizli · istekleri sana ulaşmaz' : 'Engellediğin oyuncu yok';
    for (const e of L) {
      const r = document.createElement('div'); r.className = 'sfrow'; r.innerHTML = '<span data-noi18n>' + esc(e.n || '—') + '</span>';
      const b = document.createElement('button'); b.type = 'button'; b.className = 'ghost'; b.textContent = 'ENGELİ KALDIR'; b.onclick = () => { sfSetBlock({ uid: e.u, name: e.n }, false); sfChanged(); sfRender(); };
      r.appendChild(b); B.appendChild(r);
    }
    return;
  }
  if (!w) { sfClose(); return; }
  $('sfT').setAttribute('data-noi18n', ''); $('sfT').textContent = w.name;
  if (SFU.v === 'r') {
    $('sfS').textContent = 'Şikayet sebebini seç — son yazdıkları da eklenir';
    for (const r of SF_REASONS) add(SF_RN[r], () => sfDoReport(r), 'bad');
    return;
  }
  const bl = sfBlocked(w), mv = sfMuted(w, 'v'), mc = sfMuted(w, 'c');
  $('sfS').textContent = bl ? 'Bu oyuncu engelli: sesi ve yazıları gizli' : 'Sessize alma bu oturum için geçerlidir, engelleme kalıcıdır';
  const b1 = add(mv ? 'SESİNİ AÇ' : 'SESİNİ KAPAT', () => { sfSetMute(w, 'v', !mv); sfChanged(); sfRender(); }, mv ? 'on' : '');
  const b2 = add(mc ? 'YAZILARINI GÖSTER' : 'YAZILARINI GİZLE', () => { sfSetMute(w, 'c', !mc); sfChanged(); sfRender(); }, mc ? 'on' : '');
  b1.disabled = b2.disabled = bl;
  add(bl ? 'ENGELİ KALDIR' : 'ENGELLE', () => { sfSetBlock(w, !bl); uiToast(bl ? 'Engel kaldırıldı' : 'Oyuncu engellendi'); sfChanged(); sfRender(); }, bl ? 'on' : 'bad');
  add('ŞİKAYET ET', () => { SFU.v = 'r'; sfRender(); }, 'bad');
  if (w.uid && CL.tag && CL.d && !CL.d.m[w.uid] && !bl) { const b = add('KLANA DAVET ET', async () => { b.disabled = true; const r = await clInvite(w.uid, w.name); if (r !== 'ok') { uiToast(r, true); b.disabled = false; } }, 'wide'); } // klan (02r)
  if (!G.running && NET.mode !== 'off' && !bl) add('TAKAS ET', () => { if (tkAsk(w)) sfClose(); }, 'wide'); // takas (02s)
}
async function sfDoReport(r) {
  const w = SFU.w, q = sfReport(w, r);
  if (q !== 'ok') {
    uiToast(q === 'acc' ? 'Şikayet etmek için hesabınla giriş yap' : q === 'dup' ? 'Bu oyuncuyu bu maçta zaten şikayet ettin' : q === 'lim' ? 'Çok fazla şikayet — bir saatte en fazla 5' : 'Şikayet gönderilemedi', true);
    return;
  }
  SFU.v = 'p'; sfRender();
  const left = await sfFlush();
  uiToast(left ? 'Şikayetin kaydedildi — sunucuya ulaşınca gönderilecek' : 'Şikayetin gönderildi — teşekkürler');
}

/* ---------------- ADMİN: ŞİKAYET LİSTESİ ---------------- */
const SFA = { nick: {} };
async function sfAdmLoad() {
  if (!admIs()) return;
  const msg = $('admRepMsg'), box = $('admRepL'); msg.style.color = ''; msg.textContent = 'Yükleniyor…'; box.innerHTML = '';
  let d; try { d = await ACC.db('GET', 'rep', undefined, 'orderBy=%22%24key%22&limitToLast=60') || {}; }
  catch (e) { msg.style.color = '#ff6b78'; msg.textContent = /DB 40[13]/.test(e.message) ? '✗ İzin yok: Firebase kurallarına şikayet (rep) kuralı eklenmemiş' : '✗ ' + ACC.errText(e.message); return; }
  const L = Object.keys(d).map(id => Object.assign({ id }, d[id])).sort((a, b) => (b.t || 0) - (a.t || 0));
  msg.textContent = L.length ? L.length + ' şikayet' : 'Şikayet yok';
  const cnt = {}; for (const x of L) { const k = x.u || x.n; cnt[k] = (cnt[k] || 0) + 1; }
  await Promise.all([...new Set(L.map(x => x.by))].filter(u => u && !(u in SFA.nick)).slice(0, 40).map(async u => { try { SFA.nick[u] = await ACC.db('GET', 'users/' + encodeURIComponent(u) + '/p/nick') || '?'; } catch (e) { } }));
  if (!ADM.open) return;
  for (const x of L) {
    const r = document.createElement('div'); r.className = 'ar'; const n = cnt[x.u || x.n];
    r.innerHTML = '<div><b>' + esc(x.n || '?') + '</b>' + (x.u ? '' : ' (' + esc(tl('misafir')) + ')') + ' · ' + esc(tl(SF_RN[x.r] || String(x.r))) + (n > 1 ? ' · ×' + n : '') +
      '<small>' + esc(tl('şikayet eden: ')) + esc(SFA.nick[x.by] || String(x.by || '').slice(0, 8)) + ' · ' + esc(x.m || '') + ' · ' + esc(x.t ? new Date(x.t).toLocaleString(LANG === 'en' ? 'en-GB' : langLoc()) : '') + '</small>' + (x.c ? '<pre>' + esc(x.c) + '</pre>' : '') + '</div>';
    const b = document.createElement('button'); b.type = 'button'; b.textContent = tl('SİL');
    b.onclick = async () => { b.disabled = true; try { await ACC.db('DELETE', 'rep/' + x.id); r.remove(); } catch (e) { b.disabled = false; } };
    r.appendChild(b); box.appendChild(r);
  }
}

function sfInit() {
  $('sfX').onclick = () => sfBack();
  $('stBlk').onclick = () => sfOpenList();
  $('admRepGo').onclick = () => sfAdmLoad();
  sfSetUi(); setTimeout(() => sfFlush(), 15e3);
}
Object.assign(EN_EXACT, {
  'SOHBET VE GÜVENLİK': 'CHAT & SAFETY', 'KÜFÜR FİLTRESİ': 'PROFANITY FILTER', 'ENGELLENEN OYUNCULAR': 'BLOCKED PLAYERS', 'OYUNCULAR': 'PLAYERS',
  'Küfür filtresi sohbetteki küfürleri *** olarak gösterir. Oyuncuları lobide adının yanındaki ⋯ ile ya da maçta menüdeki OYUNCULAR bölümünden sessize alabilir, engelleyebilir ve şikayet edebilirsin.':
    'The profanity filter shows swear words as *** in chat. You can mute, block and report players with the ⋯ next to their name in the lobby or from the PLAYERS section of the in-match menu.',
  'Sessize al · engelle · şikayet et': 'Mute · block · report', 'Sesleri ve yazıları gizli · istekleri sana ulaşmaz': 'Their voice and messages are hidden · their requests never reach you',
  'Engellediğin oyuncu yok': 'You have not blocked anyone', 'ENGELİ KALDIR': 'UNBLOCK', 'ENGELLE': 'BLOCK', 'ŞİKAYET ET': 'REPORT', 'SESİNİ KAPAT': 'MUTE VOICE', 'SESİNİ AÇ': 'UNMUTE VOICE',
  'YAZILARINI GİZLE': 'HIDE MESSAGES', 'YAZILARINI GÖSTER': 'SHOW MESSAGES', 'Şikayet sebebini seç — son yazdıkları da eklenir': 'Choose a reason — their latest messages are attached',
  'Bu oyuncu engelli: sesi ve yazıları gizli': 'This player is blocked: voice and messages are hidden', 'Sessize alma bu oturum için geçerlidir, engelleme kalıcıdır': 'Muting lasts for this session, blocking is permanent',
  'Engel kaldırıldı': 'Player unblocked', 'Oyuncu engellendi': 'Player blocked', 'HİLE': 'CHEATING', 'KÜFÜR / HAKARET': 'ABUSIVE LANGUAGE', 'OYUNU BOZMA': 'GRIEFING', 'UYGUNSUZ AD': 'INAPPROPRIATE NAME',
  'Şikayet etmek için hesabınla giriş yap': 'Log in with your account to report players', 'Bu oyuncuyu bu maçta zaten şikayet ettin': 'You already reported this player in this match',
  'Çok fazla şikayet — bir saatte en fazla 5': 'Too many reports — at most 5 per hour', 'Şikayet gönderilemedi': 'The report could not be sent',
  'Şikayetin kaydedildi — sunucuya ulaşınca gönderilecek': 'Report saved — it will be sent once the server accepts it', 'Şikayetin gönderildi — teşekkürler': 'Report sent — thank you',
  'Bu kullanıcı adı uygun değil — başka bir ad seç.': 'This username is not allowed — choose another one.',
  'ŞİKAYETLER': 'REPORTS', 'LİSTELE': 'LOAD LIST', 'Yükleniyor…': 'Loading…', 'Şikayet yok': 'No reports', 'misafir': 'guest', 'şikayet eden: ': 'reported by: ',
  '✗ İzin yok: Firebase kurallarına şikayet (rep) kuralı eklenmemiş': '✗ No permission: the report (rep) rule has not been added to the Firebase rules'
});
EN_RULES.push([/^LİSTE \((\d+)\)$/, 'LIST ($1)'], [/^(\d+) şikayet$/, '$1 reports']);
