/* =====================================================================
   08t · KLAN ARAYÜZÜ (mantık 02r): PROFİL → KLAN sekmesi
   Klansız: KLAN KUR (etiket + ad), ETİKETLE KATIL (istek), gelen davetler. Klanda: ad, üyeler (çevrimiçi / seviye, kurucu 👑),
   istekler (kurucu: kabul / ret), arkadaşlarından davet, AYRIL / KLANI DAĞIT (iki basış), üye atma. Kural yokken "yakında".
   ===================================================================== */
const CLU = { arm: '', armT: 0 };
function clanUi() { if (PRUI.tab === 'k' && UI.screen === 'scr-prof') { const a = document.activeElement; if (!(a && a.tagName === 'INPUT' && $('prGrid').contains(a) && a.value)) profRender(); } if (UI.screen === 'scr-friends') uiRenderFriends(); }
async function clanDo(b, fn) { if (b) b.disabled = true; const r = await fn(); if (b) b.disabled = false; if (r && r !== 'ok') uiToast(r, true); else try { AU.play('click'); } catch (e) { } profRender(); }
function clanArm(k) { const now = performance.now(); if (CLU.arm === k && now - CLU.armT < 4000) { CLU.arm = ''; return true; } CLU.arm = k; CLU.armT = now; profRender(); setTimeout(() => { if (CLU.arm === k) { CLU.arm = ''; clanUi(); } }, 4100); return false; }
function clanRender() {
  const g = $('prGrid'); g.className = 'prgrid pgk'; $('prNote').textContent = 'Klan etiketin adının önünde görünür: lobide, skor tablosunda, öldürme akışında ve arkadaş listesinde.';
  if (!clLog()) { g.innerHTML = '<div class="clbox"><span>Klan için hesabınla giriş yap</span><button type="button" class="primary" data-cl="acc">HESAP AÇ / GİRİŞ YAP</button></div>'; return; }
  if (CL.gs === null) { CL.gs = 'load'; clLoad(); }
  if (CL.gs === 'load') { g.innerHTML = '<div class="clbox"><span>Yükleniyor…</span></div>'; return; }
  if (CL.gs === 'off') { g.innerHTML = '<div class="clbox"><b>KLANLAR YAKINDA</b><span>Klan kurma ve katılma sunucuda açılınca burada görünecek.</span></div>'; return; }
  if (CL.gs === 'err') { g.innerHTML = '<div class="clbox"><span>Sunucuya ulaşılamadı — internet bağlantını kontrol et.</span><button type="button" data-cl="re">TEKRAR DENE</button></div>'; return; }
  const D = CL.d, btn = (a, t, c, u) => '<button type="button" class="' + (c || '') + '" data-cl="' + a + '"' + (u ? ' data-u="' + esc(u) + '"' : '') + '>' + t + '</button>';
  if (!CL.tag) {
    const inv = Object.keys(CL.inv);
    g.innerHTML = (inv.length ? '<div class="clsec"><h4>DAVETLER</h4>' + inv.map(t => '<div class="clr"><span data-noi18n><b>[' + esc(t) + ']</b> · ' + esc(CL.inv[t].nick) + '</span>' + btn('yes', 'KATIL', 'primary', t) + btn('no', 'REDDET', 'ghost', t) + '</div>').join('') + '</div>' : '') +
      '<div class="clsec"><h4>ETİKETLE KATIL</h4>' + (CL.req ? '<div class="clr"><span><b data-noi18n>[' + esc(CL.req) + ']</b> <span>istek gönderildi, yanıt bekleniyor</span></span>' + btn('cq', 'İPTAL', 'ghost') + '</div>' : '<div class="clr"><input id="clJ" maxlength="5" placeholder="ETİKET" autocomplete="off" spellcheck="false">' + btn('ask', 'İSTEK GÖNDER', 'primary') + '</div>') + '</div>' +
      '<div class="clsec"><h4>KLAN KUR</h4><div class="clr"><input id="clTag" maxlength="5" placeholder="ETİKET" autocomplete="off" spellcheck="false"><input id="clName" class="w" maxlength="20" placeholder="Klan adı" autocomplete="off">' + btn('new', 'KUR', 'primary') + '</div></div>';
    return;
  }
  if (!D) { g.innerHTML = '<div class="clbox"><span>Yükleniyor…</span></div>'; clLoad(); return; }
  const own = D.o === ACC.uid, M = Object.keys(D.m), now = ACC.now(), on = u => { const p = CL.st[u]; return u === ACC.uid || !!(p && now - (p.lastSeen || 0) < 75000); };
  M.sort((a, b) => (b === D.o) - (a === D.o) || on(b) - on(a) || String(D.m[a]).localeCompare(String(D.m[b]), 'tr'));
  const Q = own ? Object.keys(D.q || {}).filter(u => !D.m[u] && !sfUidBlocked(u)) : [], F = FR.list.filter(f => !D.m[f.uid]);
  g.innerHTML = '<div class="clhead"><b class="clt" data-noi18n>[' + esc(CL.tag) + ']</b><span class="cln" data-noi18n>' + esc(D.n) + '</span><small>' + M.length + ' / ' + CL_MAX + ' ÜYE</small>' +
      btn(own ? 'dis' : 'lv', CLU.arm === 'lv' ? 'EMİN MİSİN?' : own ? 'KLANI DAĞIT' : 'AYRIL', 'exit') + '</div>' +
    (Q.length ? '<div class="clsec"><h4>KATILMA İSTEKLERİ</h4>' + Q.map(u => '<div class="clr"><span data-noi18n>' + esc(D.q[u]) + '</span>' + btn('qy', 'KABUL ET', 'primary', u) + btn('qn', 'REDDET', 'ghost', u) + '</div>').join('') + '</div>' : '') +
    '<div class="clsec"><h4>ÜYELER</h4><div class="clm">' + M.map(u => '<div class="clr' + (on(u) ? ' on' : '') + '"><i></i><span data-noi18n>' + (u === D.o ? '👑 ' : '') + esc(D.m[u]) + (CL.st[u] && CL.st[u].sm ? ' <small>' + (LANG === 'en' ? 'Lv ' : 'Sv ') + (CL.st[u].sm.lv | 0) + '</small>' : '') + '</span>' + (own && u !== ACC.uid ? btn('kk', CLU.arm === 'k' + u ? 'EMİN MİSİN?' : 'AT', 'ghost sm', u) : '') + '</div>').join('') + '</div></div>' +
    '<div class="clsec"><h4>ARKADAŞLARINI DAVET ET</h4>' + (F.length ? '<div class="clm">' + F.slice(0, 40).map(f => '<div class="clr' + (f.online ? ' on' : '') + '"><i></i><span data-noi18n>' + esc(f.nick) + '</span>' + (D.i && D.i[f.uid] ? '<small>DAVET EDİLDİ</small>' : btn('inv', 'DAVET ET', 'sm', f.uid)) + '</div>').join('') + '</div>' : '<div class="note">Davet edebileceğin arkadaşın yok — lobide ⋯ ile de davet edebilirsin.</div>') + '</div>';
  clMembers();
}
function clanClick(b) {
  const a = b.dataset.cl, u = b.dataset.u;
  if (a === 'acc') uiAccountOpen('up'); else if (a === 're') { CL.gs = null; profRender(); }
  else if (a === 'new') clanDo(b, () => clCreate($('clTag').value, $('clName').value));
  else if (a === 'ask') clanDo(b, () => clAsk($('clJ').value));
  else if (a === 'cq') clCancelReq(); else if (a === 'yes') clanDo(b, () => clJoinInv(u)); else if (a === 'no') clDropInv(u);
  else if (a === 'qy' || a === 'qn') clanDo(b, () => clAnswer(u, a === 'qy'));
  else if (a === 'inv') { const f = FR.friend(u); clanDo(b, async () => { const r = await clInvite(u, f ? f.nick : '?'); if (r === 'ok' && CL.d) (CL.d.i || (CL.d.i = {}))[u] = ACC.nick; return r; }); }
  else if (a === 'kk') { if (clanArm('k' + u)) clanDo(b, () => clKick(u)); }
  else if (a === 'lv' || a === 'dis') { if (clanArm('lv')) clanDo(b, () => clLeave()); }
}
Object.assign(EN_EXACT, {
  'KLAN': 'CLAN', 'Klan etiketin adının önünde görünür: lobide, skor tablosunda, öldürme akışında ve arkadaş listesinde.': 'Your clan tag shows before your name: in the lobby, on the scoreboard, in the kill feed and in friend lists.',
  'Klan için hesabınla giriş yap': 'Log in with your account to use clans', 'KLANLAR YAKINDA': 'CLANS COMING SOON', 'Klan kurma ve katılma sunucuda açılınca burada görünecek.': 'Creating and joining clans will appear here once it is enabled on the server.',
  'Sunucuya ulaşılamadı — internet bağlantını kontrol et.': 'Could not reach the server — check your internet connection.', 'TEKRAR DENE': 'TRY AGAIN', 'DAVETLER': 'INVITES', 'KATIL': 'JOIN', 'ETİKETLE KATIL': 'JOIN BY TAG', 'ETİKET': 'TAG', 'İSTEK GÖNDER': 'SEND REQUEST',
  'istek gönderildi, yanıt bekleniyor': 'request sent, waiting for an answer', 'KLAN KUR': 'CREATE CLAN', 'Klan adı': 'Clan name', 'KUR': 'CREATE', 'KLANI DAĞIT': 'DISBAND CLAN', 'EMİN MİSİN?': 'ARE YOU SURE?', 'KATILMA İSTEKLERİ': 'JOIN REQUESTS', 'ÜYELER': 'MEMBERS',
  'AT': 'KICK', 'ARKADAŞLARINI DAVET ET': 'INVITE FRIENDS', 'DAVET ET': 'INVITE', 'DAVET EDİLDİ': 'INVITED', 'Davet edebileceğin arkadaşın yok — lobide ⋯ ile de davet edebilirsin.': 'No friends to invite — you can also invite players with ⋯ in the lobby.', 'KLANA DAVET ET': 'INVITE TO CLAN',
  'İzin verilmedi — klan bu arada değişmiş olabilir': 'Not allowed — the clan may have changed', 'Zaten bir klandasın': 'You are already in a clan', 'Etiket 2–5 karakter olmalı (harf / rakam)': 'The tag must be 2–5 characters (letters / digits)', 'Klan adı 3–20 karakter olmalı': 'The clan name must be 3–20 characters',
  'Bu ad uygun değil — başka bir ad seç': 'This name is not allowed — choose another one', 'Önce bir klana katıl': 'Join a clan first', 'Klanına katılmak isteyenler var — PROFİL → KLAN': 'Players want to join your clan — PROFILE → CLAN'
});
EN_RULES.push([/^(\d+) \/ (\d+) ÜYE$/, '$1 / $2 MEMBERS'], [/^\[(\w+)\] klanından çıkarıldın$/, 'You were removed from the clan [$1]'], [/^\[(\w+)\] klanı dağıtıldı$/, 'The clan [$1] was disbanded'], [/^\[(\w+)\] klanına kabul edildin!$/, 'You were accepted into the clan [$1]!'],
  [/^(.+) seni \[(\w+)\] klanına davet etti — PROFİL → KLAN$/, '$1 invited you to the clan [$2] — PROFILE → CLAN'], [/^\[(\w+)\] etiketi alınmış$/, 'The tag [$1] is taken'], [/^\[(\w+)\] diye bir klan yok$/, 'There is no clan [$1]'], [/^Klan dolu \((.+)\)$/, 'The clan is full ($1)'],
  [/^\[(\w+)\] klanına katılma isteği gönderildi$/, 'Join request sent to [$1]'], [/^\[(\w+)\] klanına katıldın!$/, 'You joined the clan [$1]!'], [/^\[(\w+)\] klanından ayrıldın$/, 'You left the clan [$1]'], [/^(.+) klana davet edildi$/, '$1 was invited to the clan'], [/^(.+) zaten klanda$/, '$1 is already in the clan']);
