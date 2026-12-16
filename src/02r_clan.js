/* =====================================================================
   02r · KLAN (mantık; arayüz 08t)
   Firebase `cl/<ETİKET>` = { n ad, o kurucu uid, m üyeler {uid: nick}, q katılma istekleri {uid: nick}, i davetler {uid: davet eden} } ·
   `users/<uid>/p/cl` = etiket (herkese açık durum). Etiket 2–5 karakter (A–Z, 0–9), en fazla CL_MAX üye. Haklar (tools/firebase_rules.json):
   kurucu klanı siler, isteği kabul / reddeder, üye atar; üyeler davet eder; herkes istek gönderir, davetliyse kendini ekler, kendi çıkar.
   Davet ve kabul, gelen kutusuyla da haber verilir (users/<uid>/inbox/<gönderen>: t 'cli' davet / 'clo' kabul).
   Kural yayınlanana kadar okuma reddedilir → CL.gs = 'off', arayüz "yakında" der, hiçbir şey yazılmaz. Etiket kozmetikle (cos.ct)
   odaya gider: lobide, skor tablosunda, öldürme akışında… adın önünde [ETİKET] (nmT).
   ===================================================================== */
const CL_MAX = 30;
const CL = { gs: null, tag: '', d: null, t: 0, inv: {}, req: '', reqT: 0, busy: false, st: {}, stT: 0, seen: '' };
function clTagClean(t) {
  return String(t || '').toLocaleUpperCase('tr-TR').replace(/[ÇĞİIÖŞÜ]/g, c => ({ 'Ç': 'C', 'Ğ': 'G', 'İ': 'I', 'I': 'I', 'Ö': 'O', 'Ş': 'S', 'Ü': 'U' }[c])).replace(/[^A-Z0-9]/g, '').slice(0, 5);
}
function clTagOk(t) { return /^[A-Z0-9]{2,5}$/.test(t); }
function clTagOf(c) { const t = clTagClean(c && c.ct); return clTagOk(t) ? t : ''; }
/* adın önünde klan etiketi (oyuncu nesnesi ya da lobi kaydı) */
function nmT(p) { if (!p) return ''; const t = p.ct || (p.cos && clTagOf(p.cos)) || ''; return (t ? '[' + t + '] ' : '') + p.name; }
function clLog() { return !!(FR.acc && ACC.uid && ACC.nick); }
function clErr(e) { const m = String(e && e.message || ''); return /DB 40[13]/.test(m) ? 'İzin verilmedi — klan bu arada değişmiş olabilir' : ACC.errText(m); }
const clP = t => 'cl/' + encodeURIComponent(t);
function clSaveReq(t) { CL.req = t; CL.reqT = 0; try { if (t) localStorage.setItem('spk_clq', t); else localStorage.removeItem('spk_clq'); } catch (e) { } }
try { CL.req = clTagClean(localStorage.getItem('spk_clq') || ''); } catch (e) { }
/* etiketimi yaz (ayrı istek: kurallar bu alanı reddetse bile durum / arkadaşlık bozulmaz) */
async function clSetTag(t) {
  CL.tag = t || ''; CL.t = 0; CL.setT = Date.now(); if (!t) CL.d = null;
  clCosPush(); clChanged();
  await ACC.db('PATCH', 'users/' + ACC.uid + '/p', { cl: t || null }).catch(() => { });
}
/* lobideyken yeni etiket odaya gitsin */
function clCosPush() {
  if (NET.mode === 'client' && NET.lobby && !G.running) netSend(NET.conn, { t: 'cos', cos: SHOP.cos() });
  else if (NET.mode === 'host' && NET.lobby && !G.running) { const p = NET.lobby.players.find(q => q.id === hostId()); if (p) { p.cos = SHOP.cos(); broadcastLobby(); } }
}
function clChanged() { if (typeof clanUi === 'function') clanUi(); }
/* 15 sn'lik eşitleme (02f doSync): me = kendi herkese açık durumum */
function clSync(me) {
  if (!clLog()) return;
  const t = clTagClean(me && me.cl); if (t !== CL.tag && !CL.busy && Date.now() - (CL.setT || 0) > 12e3) { // (yeni yazılan etiket sunucuya ulaşsın)
    CL.tag = clTagOk(t) ? t : ''; CL.d = null; CL.t = 0; clCosPush(); }
  const now = Date.now();
  if (CL.tag && now - CL.t > 120e3) clLoad();
  else if (!CL.tag && CL.req && now - CL.reqT > 60e3) { CL.reqT = now; clCheckReq(); }
}
/* klanımı indir; artık üye değilsem (atıldım / dağıtıldı) etiketi sil */
async function clLoad() { // aynı anda bir indirme: sürenin bitmesi beklenir, sonra güncel etiketle yenisi
  while (CL.p) await CL.p; CL.p = clLoad1(); try { await CL.p; } finally { CL.p = null; }
}
async function clLoad1() {
  if (!clLog()) return; CL.busy = true; const tag = CL.tag;
  try {
    const d = await ACC.db('GET', tag ? clP(tag) : 'cl/AA'); CL.gs = 'on'; CL.t = Date.now();
    if (tag && tag === CL.tag) {
      if (!d || !d.m || !d.m[ACC.uid]) { CL.busy = false; uiToast(d ? '[' + tag + '] klanından çıkarıldın' : '[' + tag + '] klanı dağıtıldı', true); await clSetTag(''); }
      else {
        CL.d = d; const q = Object.keys(d.q || {}).filter(u => !sfUidBlocked(u)).sort().join();
        if (d.o === ACC.uid && q && q !== CL.seen) uiToast('Klanına katılmak isteyenler var — PROFİL → KLAN'); CL.seen = q;
      }
    }
  } catch (e) { CL.gs = /DB 40[13]/.test(String(e && e.message)) ? 'off' : 'err'; }
  CL.busy = false; clChanged();
}
/* gönderdiğim istek kabul edildi mi */
async function clCheckReq() {
  const t = CL.req; if (!t || CL.tag || !clLog()) return;
  try { const v = await ACC.db('GET', clP(t) + '/m/' + ACC.uid); if (v && !CL.tag && CL.req === t) { clSaveReq(''); await clSetTag(t); uiToast('[' + t + '] klanına kabul edildin!'); clLoad(); } } catch (e) { }
}
/* gelen kutusu (02f doSync): 'cli' davet · 'clo' isteğin kabul edildi */
function clInbox(from, m, nick) {
  const t = clTagClean(m.c); if (!clTagOk(t)) return;
  if (m.t === 'cli') { if (CL.tag === t) return; if (!CL.inv[t]) uiToast(nick + ' seni [' + t + '] klanına davet etti — PROFİL → KLAN'); CL.inv[t] = { nick, from }; clChanged(); }
  else if (m.t === 'clo' && !CL.tag) { if (!CL.req) clSaveReq(t); clCheckReq(); } // (bu arada düzenli kontrol zaten almış olabilir)
}
/* ---------- eylemler: 'ok' ya da hata metni ---------- */
async function clCreate(tag, name) {
  tag = clTagClean(tag); name = chatClean(name).slice(0, 20);
  if (CL.tag) return 'Zaten bir klandasın'; if (!clTagOk(tag)) return 'Etiket 2–5 karakter olmalı (harf / rakam)'; if (name.length < 3) return 'Klan adı 3–20 karakter olmalı';
  if (sfBadNick(tag) || sfBadNick(name)) return 'Bu ad uygun değil — başka bir ad seç';
  try {
    if (await ACC.db('GET', clP(tag) + '/o')) return '[' + tag + '] etiketi alınmış';
    await ACC.db('PUT', clP(tag), { n: name, o: ACC.uid, m: { [ACC.uid]: ACC.nick } });
    clSaveReq(''); await clSetTag(tag); await clLoad(); return 'ok';
  } catch (e) { return clErr(e); }
}
/* etiketle katıl: davetliysen hemen, değilsen kurucuya istek */
async function clAsk(tag) {
  tag = clTagClean(tag); if (CL.tag) return 'Zaten bir klandasın'; if (!clTagOk(tag)) return 'Etiket 2–5 karakter olmalı (harf / rakam)';
  try {
    const d = await ACC.db('GET', clP(tag)); if (!d || !d.o) return '[' + tag + '] diye bir klan yok';
    if (d.m && d.m[ACC.uid]) { await clSetTag(tag); await clLoad(); return 'ok'; }
    if (Object.keys(d.m || {}).length >= CL_MAX) return 'Klan dolu (' + CL_MAX + ' / ' + CL_MAX + ')';
    if (d.i && d.i[ACC.uid]) return clJoinInv(tag);
    await ACC.db('PUT', clP(tag) + '/q/' + ACC.uid, ACC.nick); clSaveReq(tag); clChanged(); uiToast('[' + tag + '] klanına katılma isteği gönderildi'); return 'ok';
  } catch (e) { return clErr(e); }
}
async function clJoinInv(tag) {
  try {
    await ACC.db('PUT', clP(tag) + '/m/' + ACC.uid, ACC.nick); await ACC.db('DELETE', clP(tag) + '/i/' + ACC.uid).catch(() => { }); if (CL.req === tag) ACC.db('DELETE', clP(tag) + '/q/' + ACC.uid).catch(() => { });
    delete CL.inv[tag]; clSaveReq(''); await clSetTag(tag); await clLoad(); uiToast('[' + tag + '] klanına katıldın!'); return 'ok';
  } catch (e) { delete CL.inv[tag]; clChanged(); return clErr(e); }
}
function clDropInv(tag) { delete CL.inv[tag]; ACC.db('DELETE', clP(tag) + '/i/' + ACC.uid).catch(() => { }); clChanged(); }
function clCancelReq() { const t = CL.req; clSaveReq(''); if (t) ACC.db('DELETE', clP(t) + '/q/' + ACC.uid).catch(() => { }); clChanged(); }
async function clInvite(uid, nick) {
  if (!CL.tag || !CL.d || !uid) return 'Önce bir klana katıl'; if (CL.d.m[uid]) return nick + ' zaten klanda'; if (Object.keys(CL.d.m).length >= CL_MAX) return 'Klan dolu (' + CL_MAX + ' / ' + CL_MAX + ')';
  try { await ACC.db('PUT', clP(CL.tag) + '/i/' + uid, ACC.nick); await FR.inboxPut(uid, { t: 'cli', c: CL.tag }); uiToast(nick + ' klana davet edildi'); return 'ok'; } catch (e) { return clErr(e); }
}
async function clAnswer(uid, ok) { // kurucu: katılma isteği
  const q = CL.d && CL.d.q && CL.d.q[uid]; if (!q) return 'ok'; const t = CL.tag;
  try {
    if (ok) { if (Object.keys(CL.d.m).length >= CL_MAX) return 'Klan dolu (' + CL_MAX + ' / ' + CL_MAX + ')'; await ACC.db('PUT', clP(t) + '/m/' + uid, q); FR.inboxPut(uid, { t: 'clo', c: t }); }
    await ACC.db('DELETE', clP(t) + '/q/' + uid); await clLoad(); return 'ok';
  } catch (e) { return clErr(e); }
}
async function clKick(uid) { try { await ACC.db('DELETE', clP(CL.tag) + '/m/' + uid); await clLoad(); return 'ok'; } catch (e) { return clErr(e); } }
/* üye ayrılır · kurucu klanı dağıtır */
async function clLeave() {
  if (!CL.tag) return 'ok'; const t = CL.tag, own = CL.d && CL.d.o === ACC.uid;
  try { await ACC.db('DELETE', own ? clP(t) : clP(t) + '/m/' + ACC.uid); } catch (e) { return clErr(e); }
  await clSetTag(''); uiToast(own ? '[' + t + '] klanı dağıtıldı' : '[' + t + '] klanından ayrıldın'); return 'ok';
}
/* üyelerin durumu (sekme açılınca, dakikada bir) */
async function clMembers() {
  if (!CL.d || Date.now() - CL.stT < 60e3) return; CL.stT = Date.now();
  await Promise.all(Object.keys(CL.d.m).slice(0, CL_MAX).map(async u => { try { CL.st[u] = await ACC.db('GET', 'users/' + u + '/p') || {}; } catch (e) { } }));
  clChanged();
}
