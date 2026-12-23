/* =====================================================================
   02i · HERKESE AÇIK SUNUCULAR
   "HERKESE AÇIK SUNUCUYA KATIL" denince oyun, Firebase'deki açık oda
   listesinden (pub/<kod>) uygun bir odayı seçip seni oraya bağlar; boş
   oda yoksa yeni bir açık oda kurar ve başkalarının gelmesini bekler.
   · Açık odayı kuran oyuncu (host) her 8 sn listede "hâlâ buradayım" der;
     30 sn haber vermeyen oda listede görünmez, 2 dk sonra silinir.
   · Lobide en az 2 kişi olunca maç 25 sn içinde kendiliğinden başlar
     (10 kişi dolarsa 3 sn). Boş yerleri botlar doldurur.
   · Maç başlayan odalar listeden çıkar; oyun sürümü farklı odalara girilmez.
   · DERECELİ odalar listede rk: 1 taşır; "Dereceli oda ara" açıksa yalnızca onlara girilir, yoksa dereceli açık oda kurulur (06e).
   · HOST GÖÇÜ (6b, 06g): kayıtta h = şu anki host'un eş kimliği (yeni host oda kodunun kimliğini henüz alamadıysa ona bağlanılır).
   · BÖLGE (6a, 02o): kayıtta rg (host'un bölgesi). Hızlı katılma önce kendi / komşu bölgedeki odaları sıralar, en iyi 3 adayın
     gecikmesini ölçer (pubProbe) ve en düşük gecikmeli odaya girer (eşit sayılırsa kalabalık olan); ölçülemeyenler sonra denenir.
   ===================================================================== */
const GAME_VER = 24; // 15: yeniden katılma + bölge / gecikme (6a) · 16: host göçü (6b) · 17: yeni silahlar · 18: 3B lobi odası · 20: hikâye çok oyunculu (gv), ikinci hikâye, Cerrah · 21: üç yeni hikâye, BÜYÜK FİNAL, ışınlanan Cerrah · 24: telefon, 25 araba, yeni evler
const PUB = {
  on: false, code: null, timer: null, autoTimer: null, skew: 0, skewOk: false, searching: false, cancelled: false, rk: false,
  async req(method, path, body, keep) {
    let r;
    try { r = await fetch(FB.db + '/' + path + '.json', { method, body: body === undefined ? undefined : JSON.stringify(body), keepalive: !!keep }); }
    catch (e) { throw new Error('NETWORK'); }
    if (!r.ok) throw new Error('DB ' + r.status);
    return r.json();
  },
  /* sunucu saati (oda kayıtlarının tazeliğini doğru ölçmek için) */
  async clock() {
    if (this.skewOk) return;
    const t0 = Date.now(), v = await this.req('PUT', 'clk', { '.sv': 'timestamp' }), t1 = Date.now();
    if (typeof v === 'number') { this.skew = v - (t0 + t1) / 2; this.skewOk = true; }
  },
  now() { return Date.now() + this.skew; },
  humans() { return NET.lobby ? NET.lobby.players.filter(p => !p.bot).length : 0; },
  /* ---- host: odayı herkese aç / kapat ---- */
  start() {
    if (NET.mode !== 'host' || !NET.lobby) return;
    this.on = true; NET.lobby.pub = true; this.code = NET.code;
    this.beat();
    clearInterval(this.timer); this.timer = setInterval(() => this.beat(), 8000);
    clearInterval(this.autoTimer); this.autoTimer = setInterval(() => this.autoTick(), 1000);
  },
  stop(keepFlag) {
    const c = this.code;
    this.on = false; this.code = null;
    clearInterval(this.timer); clearInterval(this.autoTimer); this.timer = this.autoTimer = null;
    if (NET.lobby && !keepFlag) { NET.lobby.pub = false; NET.lobby.autoAt = 0; }
    if (c) this.req('DELETE', 'pub/' + c).catch(() => { });
  },
  beat() {
    if (!this.on || NET.mode !== 'host' || !NET.code || !NET.lobby) return;
    if (this.code !== NET.code) { if (this.code) this.req('DELETE', 'pub/' + this.code).catch(() => { }); this.code = NET.code; }
    const L = NET.lobby, hostP = L.players.find(p => p.id === hostId());
    this.req('PUT', 'pub/' + NET.code, { n: String(hostP ? hostP.name : 'Oda').slice(0, 16), p: this.humans(), mx: lobbyMax(), mo: modeOf(L.cfg.mode), g: L.inGame || NET.sel || rmBusy() ? 1 : 0, m: L.cfg.map, rk: L.cfg.rk && modeOf(L.cfg.mode) === 'bomb' ? 1 : 0, rg: rgMine(), h: NET.peer && NET.peer.id ? String(NET.peer.id) : '', ts: { '.sv': 'timestamp' }, v: GAME_VER }).catch(() => { }); // h: host'un eş kimliği (göçten sonra oda kodundan farklı, 06g)
  },
  /* lobide yeterli kişi olunca maçı kendiliğinden başlat */
  autoTick() {
    const L = NET.lobby;
    if (!this.on || NET.mode !== 'host' || !L || L.inGame || NET.sel || rmBusy() || L.cfg.tn || tnCur()) return;
    const n = this.humans();
    if (n < 2) { if (L.autoAt) { L.autoAt = 0; broadcastLobby(); } return; }
    const want = n >= lobbyMax() ? 3000 : 25000, now = Date.now();
    if (!L.autoAt || L.autoAt - now > want) { L.autoAt = now + want; broadcastLobby(); }
    if (now >= L.autoAt) { L.autoAt = 0; this.beat(); rmStart(L.players.filter(p => !p.bot), L.cfg, true); }
  },
  /* ---- açık odaları listele ---- */
  async list() {
    try { await this.clock(); } catch (e) { }
    const all = await this.req('GET', 'pub') || {}, now = this.now(), out = [];
    for (const code in all) {
      const r = all[code]; if (!r || typeof r !== 'object') continue;
      const age = now - (r.ts || 0);
      if (age > 120000) { this.req('DELETE', 'pub/' + code).catch(() => { }); continue; }  // terk edilmiş kaydı temizle
      if (age > 30000 || r.v !== GAME_VER) continue;
      out.push({ code, n: String(r.n || 'Oda'), p: r.p | 0, mx: r.mx | 0 || 10, g: !!r.g, m: r.m, rk: !!r.rk, mo: MODE_NAMES[r.mo] ? r.mo : 'bomb', rg: RG_NAME[r.rg] ? r.rg : '', h: typeof r.h === 'string' ? r.h.slice(0, 64) : '' });
    }
    return out;
  },
  /* ---- HIZLI KATIL: uygun bir açık odaya gir, yoksa yeni açık oda kur ---- */
  async quickJoin(name, ui) {
    if (this.searching) return;
    this.searching = true; this.cancelled = false;
    try {
      ui.status('Açık sunucular aranıyor…');
      let rooms = [];
      try { rooms = await this.list(); } catch (e) { ui.status('Sunucu listesine ulaşılamadı — yeni bir açık oda kuruluyor…'); }
      if (this.cancelled) return;
      const all = rooms.length, players = rooms.reduce((a, r) => a + r.p, 0), me = rgMine();
      ui.info(all ? 'Açık oda: ' + all + ' · Dereceli: ' + rooms.filter(r => r.rk).length + ' · Oyuncu: ' + players + ' · Bölgen: ' + rgName(me) : 'Şu an açık oda yok · Bölgen: ' + rgName(me));
      // önce bölge yakınlığı (aynı → komşu → uzak), sonra dolmaya en yakın (ama dolu olmayan) lobiler; eşit olanlar arasında rastgele
      // normal arama dereceli odaya sokmaz (çıkmak puan kaybettirir) · "Dereceli oda ara" yalnızca dereceli odalara
      const cand = rooms.filter(r => !r.g && r.p < r.mx && (this.rk ? !!r.rk : !r.rk)).map(r => Object.assign(r, { rd: rgDist(me, r.rg), k: r.p + Math.random() * 0.9, ping: null }))
        .sort((a, b) => a.rd - b.rd || b.k - a.k).slice(0, 4);
      this.cand = cand; if (ui.list) ui.list(cand);
      // en iyi 3 adayın gerçek gecikmesi (aynı anda, kısa süre): en düşük gecikmeli oda önce, ölçülemeyenler sonra
      if (cand.length > 1) {
        ui.status('Odaların gecikmesi ölçülüyor…');
        let pr = {}; try { const hs = {}; for (const r of cand) if (r.h) hs[r.code] = r.h; pr = await pubProbe(cand.slice(0, 3).map(r => r.code), 2500, hs); } catch (e) { }
        if (this.cancelled) return;
        for (const r of cand) { const q = pr[r.code]; if (!q) continue; r.ping = q.ms; r.p = Math.max(r.p, q.p); if (q.g) r.g = true; if (q.rg) r.rg = q.rg; }
        const B = r => r.ping === null ? 1e9 : Math.floor(r.ping / 30); // ~30 ms içindekiler eşit sayılır
        cand.sort((a, b) => B(a) - B(b) || a.rd - b.rd || b.k - a.k);
        for (let i = cand.length - 1; i >= 0; i--) if (cand[i].g || cand[i].p >= cand[i].mx) cand.splice(i, 1); // bu arada maç başlamış / dolmuş
        if (ui.list) ui.list(cand);
      }
      for (const r of cand) {
        if (this.cancelled) return;
        ui.status('Odaya bağlanılıyor: ' + r.n + ' (' + r.p + '/' + r.mx + ')' + (r.rg ? ' · ' + r.rg : '') + (r.ping !== null ? ' · ' + r.ping + ' ms' : '') + (r.rk ? ' · DERECELİ' : '') + '…');
        if (ui.list) ui.list(cand, r.code);
        const ok = await new Promise(res => clientJoin(r.code, name, () => res(true), () => res(false), m => { if (!this.cancelled) ui.status(m); }, false, r.h ? { peer: r.h } : undefined)); // göçten sonra host'un eşi kayıtta (06g)
        if (this.cancelled) { if (ok) netShutdown(); return; }
        if (ok) { ui.joined(); return; }
        netShutdown();
      }
      if (this.cancelled) return;
      ui.status('Uygun açık oda yok — yeni bir açık sunucu kuruluyor…');
      await new Promise(res => hostCreate(name, () => {
        if (this.cancelled) { netShutdown(); res(); return; }
        NET.lobby.cfg.map = MAP_VOTE; // açık odalarda harita oylamayla seçilir (oy yoksa rastgele) — 06c
        if (this.rk) { NET.lobby.cfg.rk = 1; rkCfgFix(NET.lobby.cfg); } // dereceli oda arandıysa yeni oda da dereceli (06e)
        this.start(); ui.hosted(); res();
      }, err => { ui.fail(err); netShutdown(); res(); }));
    } finally { this.searching = false; }
  },
  cancel() { this.cancelled = true; this.searching = false; if (NET.mode !== 'off') netShutdown(); }
};
/* sekme kapanırken açık oda kaydını hemen sil */
window.addEventListener('pagehide', () => { if (PUB.code) { try { PUB.req('DELETE', 'pub/' + PUB.code, undefined, true).catch(() => { }); } catch (e) { } } });
