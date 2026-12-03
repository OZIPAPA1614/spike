/* =====================================================================
   06e · DERECELİ MAÇ (host otoriter; puan mantığı 02n, arayüz 08n)
   · Lobide host DERECELİ'yi açar (cfg.rk, yalnızca klasik mod): kurallar sabitlenir — 20 raunt (+ uzatma), ajan yasaklama,
     boş yerlere zor botlar; harita varsayılanı OYLAMA. Admin güçleri dereceli maçta kapalıdır (08b).
   · Maç başlarken (selStart → rkPrep) en az 2 insan varsa: insanlar puana göre yılan sırasıyla (A B B A …) takımlara dağılır,
     botlar insanların ortalaması sayılır; cfg.rkm = { id, r: {oyuncu: puan}, q: {oyuncu: kalan yerleştirme}, a: [takım ort.] }
     'start' ile herkese gider. Daha az insanla maç puansız oynanır (cfg.rkx: lobide ve maç başında söylenir).
   · Herkes maç başında kendi profiline "bekleyen maç" yazar (rkStart → rkPendSet). Maç bitince host her insanın puan
     değişimini hesaplar ve 'rkr' olayıyla gönderir (stOver, 03i); herkes kendi satırını kendi profiline yazar.
   · Bağlantısı kopup yeri ayrılan oyuncunun sonucu da hesaplanır: maç bitince dönmeye çalışırsa (host sonucu hâlâ tutuyorsa) 'over' retiyle
     kendi satırı gider ve onu uygular (yarıda bırakma yenilgisi yerine) · dönmezse eskisi gibi yenilgi.
   · ESC → OYUNDAN ÇIK iki kez onaylanır (yenilgi sayılır). Atılan istemci: yenilgi. Host giderse maç yeni host'la sürer (06g) ve sonucu
     o hesaplar; ardıl yoksa / göç olmazsa istemcilerde maç iptal (puan değişmez).
   ===================================================================== */
function rkOn() { return !!(S && S.cfg && S.cfg.rkm); }
function rkMine() { return rkOn() && G.running && S.cfg.rkm.r[G.myId] !== undefined && !!S.pmap[G.myId]; }
/* dereceli kurallar (lobi + maç başı) */
function rkCfgFix(cfg) {
  if (!cfg) return cfg;
  if (cfg.rk && modeOf(cfg.mode) !== 'bomb') cfg.rk = 0;
  if (cfg.rk) { cfg.rk = 1; cfg.rounds = 20; cfg.ban = true; cfg.diff = 'zor'; cfg.fill = true; }
  return cfg;
}
/* selStart başında (host): takımları puana göre dengele, maç kimliği + puanlar */
function rkPrep(players, cfg) {
  delete cfg.rkm; delete cfg.rkx;
  if (!cfg.rk || NET.mode !== 'host' || modeOf(cfg.mode) !== 'bomb') { cfg.rk = 0; return; }
  rkCfgFix(cfg);
  if (players.length < 2) { cfg.rkx = 1; return; } // tek insan: puansız maç
  const r = {}, q = {};
  for (const p of players) { const c = p.id === G.myId ? SHOP.cos() : profCosClean(p.cos); r[p.id] = c.rr; q[p.id] = c.rq; }
  const ord = players.slice().sort((x, y) => r[y.id] - r[x.id] || (x.id < y.id ? -1 : 1));
  ord.forEach((p, i) => { p.team = [0, 1, 1, 0][i % 4]; }); // yılan sırası
  const all = ord.reduce((s, p) => s + r[p.id], 0) / ord.length;
  const a = [0, 1].map(t => {
    const hs = ord.filter(p => p.team === t), nb = Math.max(0, (cfg.teamSize | 0) - hs.length), n = hs.length + nb;
    return Math.round(n ? (hs.reduce((s, p) => s + r[p.id], 0) + nb * all) / n : all);
  });
  cfg.rkm = { id: pgId(), r, q, a };
}
/* maç bitti (host, stOver): insanların puan değişimi → 'rkr' (ayrılan / atılan zaten kendi cihazında yenilgi yazdı) */
function rkHostEnd() {
  const m = S && S.cfg && S.cfg.rkm; if (!m || G.mode === 'client' || S._rkr) return; S._rkr = 1;
  const d = {}, a = Array.isArray(m.a) ? m.a : [RK_START, RK_START], W = S.matchWinner;
  const R = NET.rj, res0 = R && R.mid === G.cfg.mid ? R.res : {}; // yeri ayrılmış (bağlantısı kopmuş, bot oynuyor) oyuncu: sonucu host'ta saklanır (06f)
  for (const id in m.r) {
    const p = S.pmap[id]; if (!p || !(isHuman(p) || res0[id]) || (p.team !== 0 && p.team !== 1)) continue;
    const res = W === 0 || W === 1 ? (p.team === W ? 1 : 0) : 0.5;
    const tm = S.players.filter(x => x.team === p.team).sort((x, y) => y.kills - x.kills || (y.dmg || 0) - (x.dmg || 0));
    d[id] = [res === 1 ? 'w' : res === 0 ? 'l' : 'd', rkDelta({ ta: a[p.team], ea: a[1 - p.team], res, pl: (m.q[id] | 0) > 0, rank: tm.indexOf(p) })];
  }
  emit({ k: 'rkr', i: m.id, d });
  if (R && R.mid === G.cfg.mid) R.rkr = { i: m.id, d }; // maç bittikten sonra dönmeye çalışana 'over' retiyle birlikte gider
}
/* uiStartGame: bekleyen maç profile yazılır */
function rkStart() {
  RK.cur = null; RK.qArm = -1e9; RK.last = null; RK.psig = '';
  const m = S && S.cfg && S.cfg.rkm, me = S && S.pmap[G.myId];
  if (S && S.cfg && S.cfg.rkx && me) uiToast(tl('Puansız maç: dereceli için en az 2 oyuncu gerekli'));
  if (!m || !me || m.r[G.myId] === undefined) return;
  RK.cur = m.id; rkPendSet(m, me.team); rkBeat();
  if (!RJ.back) uiToast(tl('DERECELİ MAÇ — takımlar puana göre dengelendi')); // geri dönüşte tekrar söylenmez (06f)
}
/* maç yerelde kapanırken (uiEndGame): hâlâ bekleyen maç → maç bitmişse sonuç gelmemiştir (iptal), bitmemişse çıkılmıştır (yenilgi) */
function rkEndGame() {
  const id = RK.cur; RK.cur = null; RK.qArm = -1e9;
  const R = SHOP.prof && SHOP.prof.rk; if (!id || !R || !R.pend || R.pend.i !== id) return;
  rkPendResolve(S && S.phase === 'over' ? 'cancel' : 'leave');
}
/* istemcinin bağlantısı koptu (clientLost): oylamayla atıldıysa yenilgi, host gittiyse / maç öldüyse puan değişmez */
function rkNetLost(kicked) {
  const id = RK.cur, R = SHOP.prof && SHOP.prof.rk; if (!id || !R || !R.pend || R.pend.i !== id) return;
  RK.cur = null;
  rkPendResolve(kicked && !(S && S.phase === 'over') ? 'kick' : 'cancel');
}
/* ESC → OYUNDAN ÇIK: dereceli maçta önce onay (5 sn içinde ikinci basış) → yenilgi; true = bu basış yalnızca uyardı */
function rkQuitGuard() {
  if (!rkMine() || S.phase === 'over') return false;
  const now = performance.now();
  if (now - RK.qArm < 5000) { RK.qArm = -1e9; const id = RK.cur; RK.cur = null; if (SHOP.prof.rk.pend && SHOP.prof.rk.pend.i === id) rkPendResolve('leave'); return false; }
  RK.qArm = now; try { AU.play('empty'); } catch (e) { }
  if (typeof rkPauseUi === 'function') rkPauseUi();
  return true;
}
/* aynı tarayıcıdaki diğer sekmeler bu maçı "yarıda bırakılmış" saymasın (02n rkAlive) */
function rkBeat() { if (RK.cur && G.running) try { localStorage.setItem('spk_rkon', JSON.stringify({ i: RK.cur, t: Date.now(), tab: RK_TAB })); } catch (e) { } }
setInterval(rkBeat, 2000);
