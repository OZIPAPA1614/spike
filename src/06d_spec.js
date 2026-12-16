/* =====================================================================
   06d · İZLEYİCİLER (çok oyunculu) + MAÇ SONU LOBİYE DÖNÜŞ
   · İzleyici oyuncu yuvası almaz (lobide NET.lobby.specs, en fazla 6), takımları / bot doldurmayı
     etkilemez, maç başladıktan sonra da katılabilir (oyuncular katılamaz). Host anlık görüntüleri
     ona da gönderir; S.pmap'te olmadığı için girdileri ('in') ve eylemleri ('act': ateş, ping, oy,
     telsiz…) host'ta reddedilir, takıma özel olaylar ona gitmez, maçta sesli sohbet ona açılmaz.
     Lobi sohbeti ve maçta yazılı sohbet (herkese, 👁 ile) serbesttir.
   · Lobide oyuncu ↔ izleyici geçişi: {t:'spec', on} (yalnızca lobide, host değil).
   · Açık sunucu eşleşmesi izleyici almaz (PUB.quickJoin oyuncu olarak bağlanır).
   · MAÇ SONU: host LOBİYE DÖN deyince odadaki herkes (izleyiciler dahil) aynı odanın lobisine
     döner ({t:'relobby'}); ANA MENÜ odadan çıkarır (eskisi gibi).
   ===================================================================== */
const SPEC_MAX = 6;
function specList() { return (NET.lobby && NET.lobby.specs) || []; }
function specIsId(id) { return specList().some(s => s.id === id); }
/* izleyici sayısı: host lobiden, istemci maçta anlık görüntüden (sv) */
function specCount() {
  if (NET.mode === 'host') return specList().length + (G.running && tnMatch() ? NET.lobby.players.filter(p => !S.pmap[p.id]).length : 0); // + sırası olmayan turnuva oyuncuları (03n)
  if (NET.mode === 'client') return G.running && S ? S.specN | 0 : specList().length;
  return 0;
}
/* host: izleyici olarak katılma isteği ('hello' + spec) */
function hostSpecJoin(conn, d) {
  const L = NET.lobby; if (!L.specs) L.specs = [];
  if (L.specs.length >= SPEC_MAX) { netSend(conn, { t: 'deny', why: 'İzleyici yeri dolu (' + SPEC_MAX + '/' + SPEC_MAX + ').' }); setTimeout(() => conn.close(), 300); return; }
  const id = 'p' + (++NET.pc), name = String(d.name || 'İzleyici').slice(0, 16);
  conn._pid = id; conn._spec = true; NET.conns[id] = conn;
  L.specs.push({ id, name, uid: String(d.uid || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 40), cos: cosClean(d.cos) });
  netSend(conn, { t: 'welcome', id, spec: 1 });
  setTimeout(() => pakSendAll(conn), 300); // odadaki özel NPC içerikleri (06b): izleyici de görür
  broadcastLobby();
  setTimeout(vcBroadcastDir, 400);
  uiToast(name + ' izleyici olarak katıldı');
  if (G.running && S && NET.roster) { // maç sürüyor: hemen izlemeye başlar (ilk anlık görüntü tam)
    conn._snPrev = null; conn._evq = []; conn._kf = 0; conn._last = performance.now() + 20000;
    netSend(conn, { t: 'start', roster: NET.roster, cfg: G.cfg, spec: 1, mg: d.mg ? (MG.hold ? 2 : 1) : undefined }); // mg: host göçüyle yeniden izleyici (06g)
  }
}
/* host: lobide oyuncu ↔ izleyici */
function hostSpecSet(id, on) {
  const L = NET.lobby, c = NET.conns[id];
  if (!L || !c || L.inGame || NET.sel || rmBusy() || id === hostId() || tnCur()) return; // turnuva sürerken geçiş yok (03n)
  if (!L.specs) L.specs = [];
  if (on) {
    const p = L.players.find(q => q.id === id); if (!p) return;
    if (L.specs.length >= SPEC_MAX) { netSend(c, { t: 'lnote', m: 'İzleyici yeri dolu (' + SPEC_MAX + '/' + SPEC_MAX + ').' }); return; }
    L.players = L.players.filter(q => q !== p);
    L.specs.push({ id, name: p.name, uid: p.uid, cos: p.cos });
    if (L.mv) delete L.mv[id]; // harita oyu sayılmaz
    c._spec = true;
  } else {
    const s = L.specs.find(q => q.id === id); if (!s) return;
    if (L.players.length >= lobbyMax()) { netSend(c, { t: 'lnote', m: 'Oda dolu (' + lobbyMax() + '/' + lobbyMax() + ').' }); return; }
    L.specs = L.specs.filter(q => q !== s);
    const t0 = L.players.filter(p => p.team === 0).length, t1 = L.players.filter(p => p.team === 1).length;
    L.players.push({ id, name: s.name, team: t0 < t1 ? 0 : 1, bot: false, uid: s.uid, cos: s.cos });
    c._spec = false;
  }
  broadcastLobby();
}
/* host: izleyici ayrıldı (hostDrop) */
function hostSpecDrop(id) {
  const L = NET.lobby; if (!L || !specIsId(id)) return false;
  const s = L.specs.find(q => q.id === id);
  L.specs = L.specs.filter(q => q.id !== id);
  broadcastLobby();
  if (s) uiToast(s.name + ' (izleyici) ayrıldı');
  return true;
}
/* lobide: izleyici ol / oyuncu ol (istemci) */
function specRequest(on) { if (NET.mode === 'client' && NET.conn) netSend(NET.conn, { t: 'spec', on: on ? 1 : 0 }); }

/* ---------- MAÇ SONU: herkes aynı odanın lobisine ---------- */
function hostBackToLobby() {
  if (NET.mode !== 'host' || !NET.lobby) return;
  const L = NET.lobby;
  if (G.running) uiEndGame();
  L.inGame = false; L.autoAt = 0; L.mv = {};
  // maçta ayrılanlar (yerine bot geçenler, oylamayla atılanlar) lobiden çıkar
  L.players = L.players.filter(p => p.id === hostId() || (NET.conns[p.id] && !NET.conns[p.id]._spec));
  { const hp = L.players.find(p => p.id === hostId()); if (hp) hp.cos = SHOP.cos(); } // maçta atlanan seviye lobide görünsün (02m) · host göçten sonra başka kimlik (06g)
  L.specs = (L.specs || []).filter(s => NET.conns[s.id]);
  for (const id in NET.conns) { const c = NET.conns[id]; c._snPrev = null; c._evq = []; c._last = performance.now() + 5000; }
  NET.roster = null;
  broadcast({ t: 'relobby' });
  broadcastLobby();
  try { PUB.beat(); } catch (e) { } // açık sunucu listesinde yeniden "lobide"
  uiShow('scr-lobby'); uiRenderLobby();
  if (!tnCur()) uiToast('Herkes lobiye döndü');
}
function clientBackToLobby() {
  if (NET.mode !== 'client') return;
  if (G.running) uiEndGame();
  NET.sel = null; NET.selOn = false; NET.full = {}; NET.npl = {};
  netSend(NET.conn, { t: 'cos', cos: SHOP.cos() }); // yeni seviye / kozmetik lobiye (host doğrular)
  uiShow('scr-lobby'); if (NET.lobby) uiRenderLobby();
  if (!tnCur()) uiToast('Lobiye dönüldü — host yeni maçı başlatabilir');
}

Object.assign(EN_EXACT, {
  'İzleyici yeri dolu (6/6).': 'Spectator slots are full (6/6).', 'Oyun zaten başladı — izleyici olarak katılabilirsin.': 'The game has already started — you can join as a spectator.',
  'Herkes lobiye döndü': 'Everyone is back in the lobby', 'Lobiye dönüldü — host yeni maçı başlatabilir': 'Back in the lobby — the host can start a new match'
});
Object.assign(EN_FRAG, { ' izleyici olarak katıldı': ' joined as a spectator', ' (izleyici) ayrıldı': ' (spectator) left' });
