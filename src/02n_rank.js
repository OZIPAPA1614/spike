/* =====================================================================
   02n · DERECELİ (mantık): PUAN (RP) · KÜMELER · YERLEŞTİRME · SEZON · BEKLEYEN MAÇ · BULUT · ARKADAŞ ÖZETİ · GENEL SIRALAMA
   Veri SHOP.prof.rk (yerelde + hesapta bulutta):
     s sezon (= battle pass sezonu PASS.s) · r puan · q kalan / qt bu sezonun yerleştirme maçı · n toplam dereceli maç (hiç azalmaz)
     w / l bu sezonun galibiyet / yenilgisi · tw toplam galibiyet · bd ulaşılan en iyi küme (sıra + 1) · pk bu sezonun en yükseği
     hs önceki sezonların en yükseği [[sezon, puan]] · h son 10 dereceli maç · pend bekleyen maç { i, t, c } · x sonuçlanan son maçlar
   Puan (Elo): beklenen = 1 / (1 + 10^((rakip ort. − takım ort.) / 400)); K = 32, yerleştirmede 64; takım içi skor sırasına göre
   +4 / +2 küçük ek; yenilgi hiçbir zaman artı olmaz, galibiyet en az +5. Botlar odadaki insanların ortalaması sayılır (06e).
   İlk sezon 5, sonraki sezonlar 3 yerleştirme maçı; yeni sezonda puan 1000'e doğru yarı yarıya yaklaşır, eski sezonun en yükseği kalır.
   BEKLEYEN MAÇ (rkPendSet / rkPendResolve): dereceli maç başlarken profile yazılır. Sonuç gelirse silinir; bilerek çıkma, sayfayı
   kapatma (sonraki açılışta, MAÇA GERİ DÖN süresi geçtikten sonra — 06f rjHold) ve oylamayla atılma = yenilgi; host gidip maç ölürse
   puan değişmez. Maça geri dönen oyuncu maç sonunda normal sonucunu alır.
   Bulutta (02h SHOP.cloud → rkMerge) daha çok dereceli maç oynamış taraf kazanır; bir maç iki kez sayılmaz.
   ===================================================================== */
const RK_START = 1000, RK_PL = 5, RK_PL_S = 3, RK_K = 32, RK_KPL = 64, RK_WMIN = 5, RK_LEAVE = 10, RK_MAX = 4000, RK_H = 10;
// kümelerin alt sınırları: Demir I–III, Bronz, Gümüş, Altın, Platin, Elmas, Ustalar (her biri 3 küme), NOVA (tek)
const RK_MIN = [0, 600, 670, 740, 810, 880, 950, 1020, 1090, 1160, 1230, 1300, 1370, 1440, 1510, 1580, 1650, 1720, 1800, 1880, 1960, 2050];
const RK_TIERS = [
  { n: 'Demir', u: 'DEMİR', c: ['#d4dbe3', '#58616c'] }, { n: 'Bronz', u: 'BRONZ', c: ['#f3b57c', '#7a4219'] },
  { n: 'Gümüş', u: 'GÜMÜŞ', c: ['#f6f9fd', '#7f90a3'] }, { n: 'Altın', u: 'ALTIN', c: ['#ffe27a', '#b07a0c'] },
  { n: 'Platin', u: 'PLATİN', c: ['#93f6e8', '#167a82'] }, { n: 'Elmas', u: 'ELMAS', c: ['#cdbdff', '#4b35b9'] },
  { n: 'Ustalar', u: 'USTALAR', c: ['#ff8fd8', '#8c1866'] }, { n: 'NOVA', u: 'NOVA', c: ['#ff8088', '#8e0f1f'] }
];
const RK_ROM = ['I', 'II', 'III'], RK_EN = ['Iron', 'Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Masters', 'NOVA'];
const RK = { cur: null, last: null, qArm: -1e9, psig: '', sm: '', tab: '' };
const LB = { gs: null, list: [], t: 0 }; // genel sıralama: null denenmedi · load · on · off (kural yok: "yakında") · err

/* ---------- KÜMELER ---------- */
function rkDiv(r) { r = +r || 0; let i = 0; while (i < RK_MIN.length - 1 && r >= RK_MIN[i + 1]) i++; return i; }
function rkTier(i) { return Math.min(7, Math.floor(i / 3)); }
function rkName(i) { const t = rkTier(i); return t === 7 ? 'NOVA' : RK_TIERS[t].n + ' ' + RK_ROM[i % 3]; }
function rkInfo(r) { const i = rkDiv(r), lo = RK_MIN[i], hi = RK_MIN[i + 1]; return { i, t: rkTier(i), n: rkName(i), lo, hi: hi || 0, f: hi ? clamp((r - lo) / (hi - lo), 0, 1) : 1, next: hi ? rkName(i + 1) : '' }; }

/* ---------- PUAN ---------- */
function rkExpect(ta, ea) { return 1 / (1 + Math.pow(10, (ea - ta) / 400)); }
/* o: { ta: takım ort., ea: rakip ort., res: 1 | 0.5 | 0, pl: yerleştirme maçı, rank: takım içi sıra (0 = en iyi) } → puan değişimi */
function rkDelta(o) {
  const K = o.pl ? RK_KPL : RK_K, E = rkExpect(+o.ta || RK_START, +o.ea || RK_START), b = o.res === 0.5 ? 0 : Math.max(0, 4 - 2 * (o.rank | 0));
  let d = Math.round(K * (o.res - E) + b);
  if (o.res === 1) d = Math.max(RK_WMIN, d); else if (o.res === 0) d = Math.min(-1, d); // yenilgi artıya dönmez, galibiyet en az +5
  return d;
}
const rkRP = c => (c > 0 ? '+' : c < 0 ? '−' : '±') + Math.abs(c | 0) + ' RP';

/* ---------- VERİ ---------- */
function rkBlank() { return { s: PASS.s, r: RK_START, q: RK_PL, qt: RK_PL, n: 0, w: 0, l: 0, tw: 0, bd: 0, pk: 0, hs: [], h: [], pend: null, x: [] }; }
function rkFix(p) {
  const s = p.rk && typeof p.rk === 'object' ? p.rk : {}, o = rkBlank(), I = (v, a, b) => clamp(Math.round(+v || 0), a, b);
  o.s = _N(s.s) || PASS.s;
  if (s.r !== undefined) o.r = I(s.r, 0, RK_MAX);
  if (s.q !== undefined) o.q = I(s.q, 0, RK_PL);
  o.qt = Math.max(o.q, I(s.qt === undefined ? RK_PL : s.qt, 1, RK_PL));
  o.n = Math.min(1e7, _N(s.n)); o.w = Math.min(1e6, _N(s.w)); o.l = Math.min(1e6, _N(s.l)); o.tw = Math.min(1e6, _N(s.tw));
  o.bd = I(s.bd, 0, RK_MIN.length); o.pk = I(s.pk, 0, RK_MAX);
  o.hs = Array.isArray(s.hs) ? s.hs.filter(e => Array.isArray(e) && _N(e[0]) && _N(e[1])).map(e => [_N(e[0]), I(e[1], 0, RK_MAX)]).slice(0, 4) : [];
  o.h = Array.isArray(s.h) ? s.h.filter(e => e && typeof e === 'object' && 'wldak'.includes(e.r) && e.r.length === 1).slice(0, RK_H)
    .map(e => ({ i: String(e.i || '').slice(0, 20), d: _N(e.d), r: e.r, c: I(e.c, -200, 200), a: I(e.a, 0, RK_MAX), pl: e.pl ? 1 : 0 })) : [];
  if (s.pend && typeof s.pend === 'object' && s.pend.i) o.pend = { i: String(s.pend.i).slice(0, 20), t: _N(s.pend.t), c: I(s.pend.c, -100, -1) };
  o.x = Array.isArray(s.x) ? s.x.filter((v, i, A) => typeof v === 'string' && v && A.indexOf(v) === i).map(v => v.slice(0, 20)).slice(0, 6) : [];
  if (o.s !== PASS.s) rkSeason(o);
  p.rk = o; return p;
}
/* yeni sezon: puan 1000'e doğru yarı yarıya, 3 yerleştirme maçı, sezonun en yükseği saklanır */
function rkSeason(o) {
  if (o.pk) o.hs = [[o.s, o.pk]].concat(o.hs).slice(0, 4);
  if (o.n) { o.r = Math.round((o.r + RK_START) / 2); o.q = RK_PL_S; } else { o.r = RK_START; o.q = RK_PL; }
  o.qt = o.q;
  o.s = PASS.s; o.w = 0; o.l = 0; o.pk = 0;
  return o;
}
function rkData() { const Q = SHOP.prof || SHOP.load(); if (!Q.rk) rkFix(Q); return Q.rk; }
/* lobide / maçta host'a bildirilen puan (host doğrular: 02l profCosClean) */
function rkCos() { const R = rkData(); return { rr: R.r, rq: R.q }; }
function rkSeen(R, id) { if (!id) return; R.x = [id].concat(R.x.filter(v => v !== id)).slice(0, 6); }

/* ---------- SONUÇ ---------- */
/* res: 'w' | 'l' | 'd' | 'a' (bilerek çıktı / sayfayı kapattı) | 'k' (oylamayla atıldı) · c: puan değişimi · id: maç */
function rkApply(res, c, id) {
  const R = rkData();
  c = clamp(Math.round(+c || 0), -200, 200);
  const o = { i: id, r0: R.r, q0: R.q, res, c };
  R.r = clamp(R.r + c, 0, RK_MAX); R.n++;
  if (res === 'w') { R.w++; R.tw++; } else if (res !== 'd') R.l++;
  const pl = R.q > 0; if (pl) R.q--;
  if (!R.q) { R.pk = Math.max(R.pk, R.r); R.bd = Math.max(R.bd, rkDiv(R.r) + 1); }
  R.h.unshift({ i: String(id || '').slice(0, 20), d: progNow(), r: res, c, a: R.r, pl: pl ? 1 : 0 }); if (R.h.length > RK_H) R.h.length = RK_H;
  if (R.pend && R.pend.i === id) R.pend = null;
  rkSeen(R, id);
  o.r1 = R.r; o.q1 = R.q; o.pl = pl;
  RK.last = o;
  try { progAch(null); } catch (e) { } // ilk dereceli galibiyet / Altın (02m)
  SHOP.bump();
  try { rkPubSync(); lbWriteMine(); } catch (e) { }
  return o;
}
/* maç sonu (host 'rkr' olayı, 06e): yalnızca bu cihazda bekleyen maça bir kez uygulanır */
function rkEvent(ev) {
  if (!ev || !ev.d || typeof ev.d !== 'object' || !SHOP.prof) return;
  if (rkApplyRow(ev.i, ev.d[G.myId]) && typeof rkEndRender === 'function') rkEndRender();
}
/* host'un hesapladığı satır v = [sonuç, puan] → bekleyen maç i'ye (yoksa / başka maçsa null) · geri dönüş reddinde de (06f) */
function rkApplyRow(i, v) {
  const R = rkData();
  if (!Array.isArray(v) || !R.pend || R.pend.i !== i) return null;
  const res = v[0] === 'w' || v[0] === 'd' ? v[0] : 'l';
  let c = Math.round(+v[1] || 0);
  c = res === 'w' ? clamp(c, RK_WMIN, 120) : res === 'l' ? clamp(c, -120, -1) : clamp(c, -60, 60);
  return rkApply(res, c, i);
}

/* ---------- BEKLEYEN MAÇ (6. aşamada yeniden katılma / host göçü buraya bağlanır) ---------- */
const RK_TAB = (() => { try { let t = sessionStorage.getItem('spk_tab'); if (!t) { t = Math.random().toString(36).slice(2, 10); sessionStorage.setItem('spk_tab', t); } return t; } catch (e) { return 'x'; } })();
/* m: cfg.rkm (06e) · team: oyuncunun takımı → çıkarsa uygulanacak yenilgi şimdiden hesaplanır */
function rkPendSet(m, team) {
  const R = rkData();
  if (R.pend && R.pend.i !== m.id) rkPendResolve('stale');
  const a = Array.isArray(m.a) ? m.a : [RK_START, RK_START];
  R.pend = { i: String(m.id).slice(0, 20), t: progNow(), c: rkDelta({ ta: a[team], ea: a[1 - team], res: 0, pl: R.q > 0, rank: 99 }) };
  SHOP.bump();
}
/* why: 'leave' (ESC → çık, onaylı) · 'stale' (sayfa kapanmış: sonraki açılışta) · 'kick' (oylamayla atıldı) → yenilgi
        'cancel' (host gitti / sonuç gelmedi) → puan değişmez */
function rkPendResolve(why) {
  const R = rkData(), p = R.pend; if (!p) return null;
  if (why === 'cancel') {
    R.pend = null; rkSeen(R, p.i); RK.last = { i: p.i, cancel: 1 }; SHOP.bump();
    if (typeof uiToast === 'function') uiToast(tl('Maç iptal — puan değişmedi'));
    return RK.last;
  }
  const c = Math.min(-1, p.c - (why === 'kick' ? 0 : RK_LEAVE)), o = rkApply(why === 'kick' ? 'k' : 'a', c, p.i);
  o.why = why;
  const msg = { leave: 'Dereceli maçtan ayrıldın — yenilgi sayıldı', stale: 'Yarıda bıraktığın dereceli maç yenilgi sayıldı', kick: 'Dereceli maçtan atıldın — yenilgi sayıldı' }[why];
  if (msg && typeof uiToast === 'function') uiToast(tl(msg) + ' (' + rkRP(c) + ')', true);
  return o;
}
/* aynı tarayıcıda başka bir sekme bu maçı şu an oynuyor mu (2 sn'de bir yoklama, 06e) */
function rkAlive(id) { try { const a = JSON.parse(localStorage.getItem('spk_rkon') || 'null'); return !!(a && a.i === id && a.tab !== RK_TAB && Date.now() - a.t < 8000); } catch (e) { return false; } }
/* açılışta (soft = false) sonuçsuz kalmış maç yenilgidir · buluttan gelen (soft) başka cihazda sürüyor olabilir: 1 saat beklenir */
function rkPendCheck(soft) {
  const Q = SHOP.prof; if (!Q || !Q.rk || !Q.rk.pend) return null;
  const p = Q.rk.pend;
  if (RK.cur === p.i && typeof G !== 'undefined' && G.running) return null;
  if (rkAlive(p.i)) return null;
  if (typeof rjHold === 'function' && rjHold(p.i)) return null; // maç sürüyor olabilir: MAÇA GERİ DÖN süresi bitene kadar bekler (06f)
  if (soft && progNow() - p.t < 3600e3) return null;
  return rkPendResolve('stale');
}

/* ---------- BULUT BİRLEŞTİRME (02h SHOP.cloud) ----------
   Daha çok dereceli maç oynamış taraf (n) bütünüyle kazanır. Bekleyen maç: diğer tarafta sonuçlandıysa (x) silinir;
   sonuçlanmamışsa ve aynı noktadaysa (ya da bu cihazda şu an oynanıyorsa) korunur. */
function rkMerge(W, L) {
  const a0 = W && W.rk, b = L && L.rk; if (!a0 || !b) return false;
  let a = a0, o = b, ch = false;
  if (b.n > a0.n) { a = W.rk = JSON.parse(JSON.stringify(b)); o = a0; ch = true; }
  for (const id of o.x) if (!a.x.includes(id)) { a.x.push(id); ch = true; }
  if (a.x.length > 6) a.x.length = 6;
  if (a.pend && o.x.includes(a.pend.i)) { a.pend = null; ch = true; }
  if (o.pend && !a.x.includes(o.pend.i) && !(a.pend && a.pend.i === o.pend.i)) {
    const run = o.pend.i === RK.cur; // bu cihazda şu an oynanan maç
    if (run || (!a.pend && o.n === a.n)) { a.pend = Object.assign({}, o.pend); ch = true; }
  }
  return ch;
}

/* ---------- ARKADAŞ ÖZETİ (users/<uid>/p/sm: arkadaşlar okur) ---------- */
function rkSummary() { const Q = SHOP.prof || SHOP.load(), R = rkData(); return { lv: progLevel(), r: R.r, q: R.q, w: R.w, l: R.l, s: R.s, pk: R.pk, k: Q.pg ? Q.pg.t.k | 0 : 0 }; }
function rkSmClean(s) {
  if (!s || typeof s !== 'object') return null;
  const I = (v, a, b) => clamp(Math.round(+v || 0), a, b);
  return { lv: I(s.lv, 1, 9999), r: I(s.r === undefined ? RK_START : s.r, 0, RK_MAX), q: I(s.q === undefined ? RK_PL : s.q, 0, RK_PL), w: I(s.w, 0, 1e6), l: I(s.l, 0, 1e6), s: I(s.s, 0, 999), pk: I(s.pk, 0, RK_MAX), k: I(s.k, 0, 2e9) };
}
/* değişince yaz (ayrı istek: kurallar bu alanı reddetse bile durum / arkadaşlık bozulmaz) */
function rkPubSync() {
  if (!(FR && FR.acc && ACC.uid)) return;
  const sm = rkSummary(), j = JSON.stringify(sm);
  if (j === RK.sm) return;
  RK.sm = j;
  ACC.db('PATCH', 'users/' + ACC.uid + '/p', { sm }).catch(() => { RK.sm = ''; });
}

/* ---------- GENEL SIRALAMA (lb/<uid>: Firebase kuralı eklenince kendiliğinden açılır) ----------
   Oturumda bir kez okunur (puana göre ilk 100). İzin yoksa "yakında" ve hiç yazılmaz; okunabiliyorsa kendi kaydın
   giriş / dereceli maç sonrası yazılır (yerleştirmeyi bitirmiş oyuncular). */
function lbParse(d) {
  const out = [];
  if (d && typeof d === 'object') for (const uid in d) {
    const e = d[uid]; if (!e || typeof e !== 'object' || typeof e.n !== 'string') continue;
    out.push({ uid: String(uid).slice(0, 40), n: e.n.slice(0, 16), r: clamp(Math.round(+e.r || 0), 0, RK_MAX), lv: clamp(Math.round(+e.lv || 1), 1, 9999), u: +e.u || 0 });
  }
  return out.sort((a, b) => b.r - a.r || b.lv - a.lv).slice(0, 100);
}
async function lbSession(force) {
  if (!(FR && FR.acc && ACC.uid) || LB.gs === 'load' || (LB.gs && LB.gs !== 'err' && !force)) return;
  LB.gs = 'load'; if (typeof rkLbUi === 'function') rkLbUi();
  try {
    let d;
    try { d = await ACC.db('GET', 'lb', undefined, 'orderBy=%22r%22&limitToLast=100'); }
    catch (e) { if (!/DB 400/.test(String(e && e.message))) throw e; d = await ACC.db('GET', 'lb'); } // sıralama dizini yoksa düz oku
    LB.list = lbParse(d); LB.gs = 'on'; LB.t = Date.now();
    lbWriteMine();
  } catch (e) { LB.gs = /DB 40[13]/.test(String(e && e.message)) ? 'off' : 'err'; }
  if (typeof rkLbUi === 'function') rkLbUi();
}
function lbWriteMine() {
  if (LB.gs !== 'on' || !(FR && FR.acc && ACC.uid && ACC.nick)) return;
  const R = rkData(); if (R.q > 0) return; // yerleştirme bitmeden listede yok
  const e = { n: String(ACC.nick).slice(0, 16), r: R.r, lv: progLevel(), t: rkDiv(R.r), u: { '.sv': 'timestamp' } };
  ACC.db('PUT', 'lb/' + ACC.uid, e).then(() => {
    LB.list = LB.list.filter(x => x.uid !== ACC.uid).concat([{ uid: ACC.uid, n: e.n, r: e.r, lv: e.lv, u: Date.now() }]).sort((a, b) => b.r - a.r || b.lv - a.lv).slice(0, 100);
    if (typeof rkLbUi === 'function') rkLbUi();
  }).catch(() => { });
}

/* ---------- BAŞARIMLAR (02m) ---------- */
ACH.push(
  { id: 'rk1', c: 'zf', n: 'Dereceli Zafer', ne: 'Ranked Victory', d: 'İlk dereceli maçını kazan', de: 'Win your first ranked match', g: 1, v: V => V.rkw, gm: 100 },
  { id: 'rkau', c: 'il', n: 'Altın Lig', ne: 'Gold League', d: "Dereceli'de Altın kümesine yüksel", de: 'Reach Gold in ranked', g: 1, v: V => V.rkd >= 10 ? 1 : 0, gm: 200 }
);
for (const d of ACH) ACHM[d.id] = d;

/* ---------- ÇEVİRİLER ---------- */
{
  const o = { 'İlk dereceli maçını kazan': 'Win your first ranked match', 'Dereceli Zafer': 'Ranked Victory', 'Altın Lig': 'Gold League', "Dereceli'de Altın kümesine yüksel": 'Reach Gold in ranked' };
  for (let i = 0; i < RK_MIN.length; i++) { const t = rkTier(i); o[rkName(i)] = t === 7 ? 'NOVA' : RK_EN[t] + ' ' + RK_ROM[i % 3]; }
  RK_TIERS.forEach((T, t) => { o[T.u] = RK_EN[t].toUpperCase(); });
  Object.assign(EN_EXACT, o, {
    'Maç iptal — puan değişmedi': 'Match cancelled — rating unchanged', 'Dereceli maçtan ayrıldın — yenilgi sayıldı': 'You left a ranked match — counted as a loss',
    'Yarıda bıraktığın dereceli maç yenilgi sayıldı': 'The ranked match you left unfinished counted as a loss', 'Dereceli maçtan atıldın — yenilgi sayıldı': 'You were kicked from a ranked match — counted as a loss'
  });
}
try { _EN_RE = null; _EN_CACHE.clear(); } catch (e) { }
