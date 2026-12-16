/* =====================================================================
   02m · İLERLEME (mantık): SEVİYE / XP · İSTATİSTİK + MAÇ GEÇMİŞİ · BAŞARIMLAR · GÖREVLER · BATTLE PASS
   Veri SHOP.prof.pg'de (yerelde + hesapta bulutta; buluttaki ile birleştirme progMerge, 02h SHOP.cloud):
     x toplam XP · lr ödülü verilmiş son seviye · s / bx sezon ve sezon XP'si (pass) · bc alınan pass kademeleri
     t toplamlar · md mod başına { m, w, k, d, hk, dm, tm } · wk silah başına öldürme · h son 30 maç
     a açılan başarımlar (ödül açılınca verilir) · ms görevler (gün / hafta listesi, ilerleme, değiştirme) · cl alınan görev ödülleri
   Maç sonu (08_ui uiShowEnd → progEnd 08m → progMatchEnd): XP + seviye ödülü + istatistik + geçmiş + görevler + başarımlar.
   Seviye N → N+1: 400 + 120·N XP, sınır yok. Her seviyede biraz gems; 5 / 10 / 20 / 30 / 50'de kilitli profil eşyası (02l).
   XP: klasik, silah yarışı, süpernova, deathmatch, parkur maç sonunda · serbest mod ve poligon XP vermez (görevler hariç) ·
   izleyici hiçbir şey kazanmaz. Battle pass ücretsiz: aynı XP kademe ilerletir (1000 XP / kademe, 40 kademe).
   ===================================================================== */
const PG_H = 30, PG_CL = 40; // son 30 maç · son 40 görev ödülü anahtarı (bulutta küçük kalsın)
const PG_MODES = ['bomb', 'gg', 'sn', 'dm', 'pk', 'w2', 'kb', 'td']; // 'all' başarımı ilk beşini sayar
const PG_MODE_N = { bomb: 'KLASİK', gg: 'SİLAH YARIŞI', sn: 'SÜPERNOVA', dm: 'DEATHMATCH', pk: 'PARKUR', w2: "2'YE 2", kb: 'KISA BOMBA', td: 'TAKIM DEATHMATCH' };
const T_KEYS = ['m', 'w', 'l', 'k', 'd', 'a', 'hk', 'hh', 'sh', 'hi', 'dm', 'pl', 'df', 'mvp', 'ace', 'cl', 'bs', 'wb', 'sw', 'rw', 'tm', 'pkr', 'otw', 'ws', 'wsb', 'mhh', 'k30', 'msn'];
const MD_KEYS = ['m', 'w', 'k', 'd', 'hk', 'dm', 'tm'];
const H_NUM = ['d', 'k', 'de', 'a', 'dm', 'hk', 'sh', 'hi', 'mv', 'x', 'g', 'b', 'pl', 'tm'];
const PROG = { mst: null, last: null, live: { s: null, k: 0, hk: 0, sw: 0, wb: 0, op: 0, ks: 0, bs: 0 } };

/* ---------- SEVİYE ---------- */
function lvNeed(n) { return 400 + 120 * n; }
function lvInfo(x) { let n = 1, r = Math.max(0, Math.floor(+x || 0)); while (r >= lvNeed(n)) { r -= lvNeed(n); n++; } return { lv: n, cur: r, need: lvNeed(n), f: r / lvNeed(n) }; }
function lvXpAt(n) { let s = 0; for (let i = 1; i < n; i++) s += lvNeed(i); return s; } // n. seviyenin başı (toplam XP)
const LV_ITEMS = { 5: ['t', 'tecrube'], 10: ['c', 'c11'], 20: ['s', 'rutbe'], 30: ['t', 'usta'], 50: ['c', 'c12'] };
function lvReward(n) { return { gm: Math.min(100, 20 + 2 * n), it: LV_ITEMS[n] || null }; }
function progLevel() { const p = SHOP.prof || SHOP.load(); return lvInfo(p.pg ? p.pg.x : 0).lv; }

/* ---------- XP (maç sonu) ---------- */
const XP_MODE = {
  bomb: { base: 100, win: 150, draw: 60, kill: 15, hs: 5, a: 5, rw: 10, pln: 25, df: 25, mvp: 50, ace: 100, cl: 50 },
  gg: { base: 80, win: 100, draw: 40, kill: 10, hs: 5, a: 3, mvp: 30 },
  sn: { base: 80, win: 100, draw: 40, kill: 10, hs: 5, a: 3, mvp: 30 },
  dm: { base: 80, p1: 120, p2: 70, p3: 40, kill: 10, hs: 5, mvp: 0 },
  pk: { base: 80, win: 120, pkr: 30 },
  w2: { base: 80, win: 120, draw: 50, kill: 15, hs: 5, a: 5, rw: 10, pln: 25, df: 25, mvp: 40, cl: 40 },
  kb: { base: 60, win: 90, kill: 12, hs: 5, a: 4, rw: 10, pln: 20, df: 20, mvp: 30, ace: 80, cl: 30 },
  td: { base: 80, win: 100, draw: 40, kill: 7, hs: 3, a: 2, mvp: 30 }
};
const XP_CAP = 1500;
const XP_LBL = { base: 'Maç', win: 'Galibiyet', draw: 'Beraberlik', place: 'Sıralama', kill: 'Öldürme', hs: 'Kafadan', a: 'Asist', rw: 'Raunt', pln: 'Bomba', df: 'İmha', mvp: 'MVP', ace: 'ACE', cl: 'Clutch', pkr: 'Parkur raundu' };
/* o: maç bilgisi (08m progEnd) → { xp, L: [[anahtar, adet, xp]] } */
function progXpCalc(o) {
  const X = XP_MODE[o.mo]; if (!X) return { xp: 0, L: [] };
  const L = [], add = (k, n, v) => { if (v > 0) L.push([k, n | 0, Math.round(v)]); };
  add('base', 0, X.base);
  if (o.mo === 'dm') add('place', o.place, o.place === 1 ? X.p1 : o.place === 2 ? X.p2 : o.place === 3 ? X.p3 : 0);
  else if (o.r === 'w') add('win', 0, X.win); else if (o.r === 'd') add('draw', 0, X.draw || 0);
  for (const k of ['kill', 'hs', 'a', 'rw', 'pln', 'df', 'ace', 'cl', 'pkr']) { const n = o[k === 'kill' ? 'k' : k === 'hs' ? 'hk' : k] | 0; add(k, n, n * (X[k] || 0)); }
  if (o.mvp) add('mvp', 0, X.mvp || 0);
  const sum = L.reduce((s, l) => s + l[2], 0);
  return { xp: Math.min(XP_CAP, sum), L };
}

/* ---------- BATTLE PASS (SEZON 1) ---------- */
const PASS = {
  s: 1, n: 'SEZON 1', t0: new Date(2026, 11, 1).getTime(), t1: new Date(2027, 0, 31, 23, 59, 59).getTime(), per: 1000,
  // gm: gems · it: [[tür, kimlik]] (c / t / s profil eşyası, ws / cs skin) — 20 / 30 / 40: yalnızca pass'te olan skinler
  tiers: [
    { gm: 50 }, { it: [['s', 's1']] }, { gm: 50 }, { gm: 60 }, { it: [['c', 'c8']] }, { gm: 60 }, { gm: 60 }, { it: [['t', 'oncu']] }, { gm: 70 }, { it: [['c', 'c13']] },
    { gm: 70 }, { it: [['s', 'rocket']] }, { gm: 70 }, { gm: 80 }, { it: [['s', 'crown']] }, { gm: 80 }, { gm: 80 }, { gm: 80 }, { gm: 90 }, { it: [['ws', 'w45']] },
    { gm: 90 }, { gm: 90 }, { gm: 90 }, { gm: 100 }, { it: [['c', 'c14']] }, { gm: 100 }, { gm: 100 }, { gm: 100 }, { gm: 110 }, { it: [['ws', 'w46']] },
    { gm: 110 }, { it: [['s', 'trophy']] }, { gm: 110 }, { gm: 120 }, { it: [['c', 'c15']] }, { gm: 120 }, { gm: 130 }, { it: [['t', 'firtina']] }, { gm: 150 }, { it: [['cs', 'c66'], ['t', 'sezon1']] }
  ]
};
function passActive(t) { t = t === undefined ? progNow() : t; return t >= PASS.t0 && t <= PASS.t1; }
function passTier(P) { return Math.min(PASS.tiers.length, Math.floor((P.bx || 0) / PASS.per)); }
function passCanClaim(P) { const n = passTier(P), out = []; for (let i = 1; i <= n; i++) if (!P.bc.includes(i)) out.push(i); return out; }

/* ---------- GÖREVLER ---------- */
// f(o): maç sonunda ilerleme · tr: poligonda 30 HEDEF bitince · mo: haftanın farklı modları
const MS_D = [
  { id: 'dw1', n: '1 maç kazan', ne: 'Win 1 match', g: 1, xp: 150, gm: 30, f: o => o.r === 'w' ? 1 : 0 },
  { id: 'dp3', n: '3 maç oyna', ne: 'Play 3 matches', g: 3, xp: 120, gm: 20, f: () => 1 },
  { id: 'dk15', n: '15 öldürme yap', ne: 'Get 15 kills', g: 15, xp: 150, gm: 25, f: o => o.k },
  { id: 'dhs5', n: '5 kafadan öldürme yap', ne: 'Get 5 headshot kills', g: 5, xp: 150, gm: 25, f: o => o.hk },
  { id: 'ddm2', n: '2 deathmatch oyna', ne: 'Play 2 deathmatches', g: 2, xp: 150, gm: 25, f: o => o.mo === 'dm' ? 1 : 0 },
  { id: 'dpl', n: 'Bomba kur', ne: 'Plant the bomb', g: 1, xp: 120, gm: 20, f: o => o.pln },
  { id: 'ddf', n: 'Bomba imha et', ne: 'Defuse the bomb', g: 1, xp: 150, gm: 25, f: o => o.df },
  { id: 'dtr', n: 'Poligonda 30 HEDEF bitir', ne: 'Finish 30 TARGETS in the range', g: 1, xp: 100, gm: 15, tr: 1, f: () => 0 },
  { id: 'dgg', n: 'Silah yarışı oyna', ne: 'Play a gun game', g: 1, xp: 120, gm: 20, f: o => o.mo === 'gg' ? 1 : 0 },
  { id: 'dpk', n: 'Parkur oyna', ne: 'Play a parkour match', g: 1, xp: 120, gm: 20, f: o => o.mo === 'pk' ? 1 : 0 },
  { id: 'ddmg', n: '2.000 hasar ver', ne: 'Deal 2,000 damage', g: 2000, xp: 150, gm: 25, f: o => o.dm },
  { id: 'dsw', n: 'Kılıçla öldür', ne: 'Get a sword kill', g: 1, xp: 150, gm: 25, f: o => o.sw },
  { id: 'drw', n: '10 raunt kazan', ne: 'Win 10 rounds', g: 10, xp: 150, gm: 25, f: o => o.rw },
  { id: 'dmvp', n: 'MVP ol', ne: 'Be the MVP', g: 1, xp: 200, gm: 30, f: o => o.mvp }
];
const MS_W = [
  { id: 'wk100', n: '100 öldürme yap', ne: 'Get 100 kills', g: 100, xp: 600, gm: 100, f: o => o.k },
  { id: 'ww5', n: '5 maç kazan', ne: 'Win 5 matches', g: 5, xp: 600, gm: 100, f: o => o.r === 'w' ? 1 : 0 },
  { id: 'wp10', n: '10 maç oyna', ne: 'Play 10 matches', g: 10, xp: 500, gm: 80, f: () => 1 },
  { id: 'whs25', n: '25 kafadan öldürme yap', ne: 'Get 25 headshot kills', g: 25, xp: 600, gm: 100, f: o => o.hk },
  { id: 'wbm5', n: '5 bomba kur ya da imha et', ne: 'Plant or defuse 5 bombs', g: 5, xp: 500, gm: 80, f: o => (o.pln | 0) + (o.df | 0) },
  { id: 'wmo3', n: '3 farklı modda oyna', ne: 'Play 3 different modes', g: 3, xp: 500, gm: 80, mo: 1, f: () => 0 },
  { id: 'wdmg', n: '15.000 hasar ver', ne: 'Deal 15,000 damage', g: 15000, xp: 600, gm: 100, f: o => o.dm },
  { id: 'wmvp3', n: '3 kez MVP ol', ne: 'Be the MVP 3 times', g: 3, xp: 600, gm: 100, f: o => o.mvp }
];
const MSD = {}, MSW = {};
for (const d of MS_D) MSD[d.id] = d;
for (const d of MS_W) MSW[d.id] = d;

/* ---------- BAŞARIMLAR ---------- */
// c: kategori · v(V): ilerleme (V = achView) · g: hedef · gm: gems · it: kilitli profil eşyaları (02l) · live: maç içinde öldürünce de bakılır
const ACH_CAT = [['sv', 'SAVAŞ'], ['zf', 'ZAFER'], ['tk', 'TAKTİK'], ['md', 'MODLAR'], ['ko', 'KOLEKSİYON'], ['il', 'İLERLEME']];
const ACH = [
  { id: 'k1', c: 'sv', n: 'İlk Kan', ne: 'First Blood', d: 'İlk öldürmeni yap', de: 'Get your first kill', g: 1, v: V => V.k, gm: 25, live: 1 },
  { id: 'k100', c: 'sv', n: 'Avcı', ne: 'Hunter', d: '100 öldürme yap', de: 'Get 100 kills', g: 100, v: V => V.k, gm: 100, live: 1 },
  { id: 'k1000', c: 'sv', n: 'Ölüm Makinesi', ne: 'Killing Machine', d: '1.000 öldürme yap', de: 'Get 1,000 kills', g: 1000, v: V => V.k, gm: 400, live: 1 },
  { id: 'hs100', c: 'sv', n: 'Kafa Avcısı', ne: 'Headhunter', d: '100 kafadan öldürme yap', de: 'Get 100 headshot kills', g: 100, v: V => V.hk, gm: 150, live: 1 },
  { id: 'mhh', c: 'sv', n: 'Nişancı', ne: 'Marksman', d: 'Bir maçta 10 kafadan vuruş yap', de: 'Land 10 headshots in one match', g: 10, v: V => V.mhh, gm: 100 },
  { id: 'ace', c: 'sv', n: 'ACE', ne: 'ACE', d: 'Klasikte bir rauntta 5 öldürme yap', de: 'Get 5 kills in one round in Classic', g: 1, v: V => V.ace, gm: 200 },
  { id: 'clutch', c: 'sv', n: 'Son Adam', ne: 'Last One Standing', d: 'Takımında tek kalıp en az 2 rakibe karşı rauntu kazan', de: 'Win a round as the last one alive against 2+ enemies', g: 1, v: V => V.cl, gm: 100 },
  { id: 'ks10', c: 'sv', n: 'Durdurulamaz', ne: 'Unstoppable', d: 'Ölmeden 10 öldürme yap', de: 'Get 10 kills without dying', g: 10, v: V => V.bs, gm: 100, live: 1 },
  { id: 'sw1', c: 'sv', n: 'Kılıç Darbesi', ne: 'Blade Strike', d: 'Kılıçla öldür', de: 'Get a sword kill', g: 1, v: V => V.sw, gm: 25, live: 1 },
  { id: 'sw25', c: 'sv', n: 'Kılıç Ustası', ne: 'Sword Master', d: 'Kılıçla 25 öldürme', de: '25 sword kills', g: 25, v: V => V.sw, it: [['t', 'kilic']], live: 1 },
  { id: 'wb1', c: 'sv', n: 'Duvar Arkası', ne: 'Through the Wall', d: 'Duvardan öldür', de: 'Get a wallbang kill', g: 1, v: V => V.wb, gm: 25, live: 1 },
  { id: 'wb10', c: 'sv', n: 'Duvar Delen', ne: 'Wallbanger', d: 'Duvardan 10 öldürme', de: '10 wallbang kills', g: 10, v: V => V.wb, it: [['t', 'duvar']], live: 1 },
  { id: 'op50', c: 'sv', n: 'Keskin Nişancı', ne: 'Sharpshooter', d: 'Atmaca ile 50 öldürme', de: '50 kills with the Atmaca', g: 50, v: V => V.op, it: [['t', 'keskin']], live: 1 },
  { id: 'dmg', c: 'sv', n: 'Yıkım', ne: 'Devastation', d: '50.000 hasar ver', de: 'Deal 50,000 damage', g: 50000, v: V => V.dm, gm: 150 },
  { id: 'w1', c: 'zf', n: 'İlk Zafer', ne: 'First Victory', d: 'İlk maçını kazan', de: 'Win your first match', g: 1, v: V => V.w, gm: 50 },
  { id: 'w10', c: 'zf', n: 'Galip', ne: 'Victor', d: '10 maç kazan', de: 'Win 10 matches', g: 10, v: V => V.w, it: [['c', 'c8']] },
  { id: 'w100', c: 'zf', n: 'Efsane', ne: 'Legend', d: '100 maç kazan', de: 'Win 100 matches', g: 100, v: V => V.w, gm: 500, it: [['c', 'c10'], ['t', 'efsane']] },
  { id: 'ws5', c: 'zf', n: 'Seri Galip', ne: 'Winning Streak', d: 'Üst üste 5 maç kazan', de: 'Win 5 matches in a row', g: 5, v: V => V.wsb, gm: 150 },
  { id: 'otw', c: 'zf', n: 'Uzatma Kahramanı', ne: 'Overtime Hero', d: 'Uzatmada bir maç kazan', de: 'Win a match in overtime', g: 1, v: V => V.otw, gm: 100 },
  { id: 'mvp1', c: 'zf', n: 'Maçın Yıldızı', ne: 'Star of the Match', d: 'Bir maçta MVP ol', de: 'Be the MVP of a match', g: 1, v: V => V.mvp, it: [['s', 'crown']] },
  { id: 'mvp25', c: 'zf', n: 'Süperstar', ne: 'Superstar', d: '25 kez MVP ol', de: 'Be the MVP 25 times', g: 25, v: V => V.mvp, gm: 200 },
  { id: 'pl10', c: 'tk', n: 'Bombacı', ne: 'Bomber', d: '10 bomba kur', de: 'Plant 10 bombs', g: 10, v: V => V.pl, gm: 100 },
  { id: 'df10', c: 'tk', n: 'İmha Uzmanı', ne: 'Defuser', d: '10 bomba imha et', de: 'Defuse 10 bombs', g: 10, v: V => V.df, gm: 100 },
  { id: 'bm15', c: 'tk', n: 'Bomba Uzmanı', ne: 'Bomb Expert', d: '15 bomba kur ya da imha et', de: 'Plant or defuse 15 bombs', g: 15, v: V => V.bomb, it: [['t', 'bomba']] },
  { id: 'rw100', c: 'tk', n: 'Raunt Avcısı', ne: 'Round Hunter', d: '100 raunt kazan', de: 'Win 100 rounds', g: 100, v: V => V.rw, gm: 150 },
  { id: 'dmw', c: 'md', n: 'Tek Kurt', ne: 'Lone Wolf', d: 'Bir deathmatch kazan', de: 'Win a deathmatch', g: 1, v: V => V.dmw, gm: 100 },
  { id: 'ggw', c: 'md', n: 'Silah Ustası', ne: 'Arms Master', d: 'Bir silah yarışı kazan', de: 'Win a gun game', g: 1, v: V => V.ggw, gm: 75 },
  { id: 'pkw', c: 'md', n: 'Parkur Şampiyonu', ne: 'Parkour Champion', d: 'Bir parkur maçı kazan', de: 'Win a parkour match', g: 1, v: V => V.pkw, gm: 100 },
  { id: 'pkr5', c: 'md', n: 'Parkur Kralı', ne: 'Parkour King', d: '5 parkur raundu kazan', de: 'Win 5 parkour rounds', g: 5, v: V => V.pkr, it: [['t', 'parkur']] },
  { id: 'all', c: 'md', n: 'Her Telden', ne: 'Jack of All Modes', d: 'Her modda bir maç bitir', de: 'Finish a match in every mode', g: 5, v: V => V.modes, gm: 200 },
  { id: 'k30', c: 'md', n: 'Refleks Ustası', ne: 'Reflex Master', d: "Poligonda 30 HEDEF'i 45 sn'nin altında bitir", de: 'Finish 30 TARGETS in the range in under 45 s', g: 1, v: V => V.k30 > 0 && V.k30 <= 450 ? 1 : 0, it: [['t', 'refleks']] },
  { id: 'case1', c: 'ko', n: 'Şanslı mıyım?', ne: 'Feeling Lucky?', d: 'Bir kasa aç', de: 'Open a case', g: 1, v: V => V.co, gm: 50 },
  { id: 'case20', c: 'ko', n: 'Kasa Avcısı', ne: 'Case Hunter', d: '20 kasa aç', de: 'Open 20 cases', g: 20, v: V => V.co, it: [['c', 'c9'], ['t', 'kasa']] },
  { id: 'own10', c: 'ko', n: 'Koleksiyoncu', ne: 'Collector', d: '10 skin ya da efekte sahip ol', de: 'Own 10 skins or effects', g: 10, v: V => V.own, gm: 150 },
  { id: 'lv10', c: 'il', n: 'Yükselen Yıldız', ne: 'Rising Star', d: "Seviye 10'a ulaş", de: 'Reach level 10', g: 10, v: V => V.lv, gm: 150 },
  { id: 'lv25', c: 'il', n: 'Kıdemli', ne: 'Veteran', d: "Seviye 25'e ulaş", de: 'Reach level 25', g: 25, v: V => V.lv, gm: 300 },
  { id: 'm50', c: 'il', n: 'Sadık Ajan', ne: 'Loyal Agent', d: '50 maç oyna', de: 'Play 50 matches', g: 50, v: V => V.m, gm: 150 },
  { id: 'ms10', c: 'il', n: 'Görev Adamı', ne: 'Mission Runner', d: '10 görev tamamla', de: 'Complete 10 missions', g: 10, v: V => V.msn, gm: 100 }
];
const ACHM = {};
for (const d of ACH) ACHM[d.id] = d;
/* başarım değerleri: toplamlar + türetilmişler (+ maç içindeki öldürmeler) */
function achView(Q, L) {
  const P = Q.pg, md = m => (P.md[m] && P.md[m].w) | 0, V = Object.assign({}, P.t);
  for (const k of T_KEYS) V[k] = V[k] | 0;
  V.op = P.wk.operator | 0; V.lv = lvInfo(P.x).lv; V.co = Q.co | 0; V.own = Q.ws.length + Q.cs.length + Q.kf.length;
  V.modes = PG_MODES.slice(0, 5).filter(m => P.md[m] && P.md[m].m).length; V.dmw = md('dm'); V.ggw = md('gg'); V.pkw = md('pk'); V.bomb = V.pl + V.df;
  V.rkw = Q.rk ? Q.rk.tw | 0 : 0; V.rkd = Q.rk ? Q.rk.bd | 0 : 0; // dereceli (02n)
  if (L) { V.k += L.k; V.hk += L.hk; V.sw += L.sw; V.wb += L.wb; V.op += L.op; V.bs = Math.max(V.bs, L.bs); }
  return V;
}

/* ---------- VERİ: boş / düzelt ---------- */
function progBlank() { return { x: 0, lr: 1, s: PASS.s, bx: 0, t: {}, md: {}, wk: {}, h: [], a: [], ms: msFix(null), cl: [], bc: [] }; }
const _N = v => Math.max(0, Math.floor(+v || 0));
function histFix(e) {
  const o = { i: String(e.i).slice(0, 16), mo: e.mo, r: e.r === 'w' || e.r === 'l' ? e.r : 'd', mp: String(e.mp || '').slice(0, 24), sc: String(e.sc || '').slice(0, 14) };
  for (const k of H_NUM) if (e[k]) o[k] = _N(e[k]);
  return o;
}
function msFix(m) {
  m = m && typeof m === 'object' ? m : {};
  const L = (a, M) => Array.isArray(a) ? a.filter((id, i, A) => M[id] && A.indexOf(id) === i).slice(0, 3) : [];
  const o = { d: typeof m.d === 'string' ? m.d.slice(0, 10) : '', dl: L(m.dl, MSD), dp: [], rr: m.rr ? 1 : 0, w: typeof m.w === 'string' ? m.w.slice(0, 10) : '', wl: L(m.wl, MSW), wp: [], wm: _N(m.wm) & 31 };
  o.dp = o.dl.map((_, i) => _N(Array.isArray(m.dp) ? m.dp[i] : 0)); o.wp = o.wl.map((_, i) => _N(Array.isArray(m.wp) ? m.wp[i] : 0));
  if (o.dl.length !== 3) { o.d = ''; o.dl = []; o.dp = []; } // eksik liste: bugünün listesi yeniden kurulur
  if (o.wl.length !== 3) { o.w = ''; o.wl = []; o.wp = []; }
  return o;
}
function progFix(p) {
  const s = p.pg && typeof p.pg === 'object' ? p.pg : {}, o = progBlank();
  const SL = (a, f) => Array.isArray(a) ? a.filter(f) : [];
  o.x = Math.min(1e9, _N(s.x)); o.lr = Math.max(1, _N(s.lr)); o.s = _N(s.s) || PASS.s; o.bx = Math.min(1e7, _N(s.bx));
  const t = s.t && typeof s.t === 'object' ? s.t : {}; for (const k of T_KEYS) { const v = Math.min(2e9, _N(t[k])); if (v) o.t[k] = v; }
  const md = s.md && typeof s.md === 'object' ? s.md : {};
  for (const m of PG_MODES) { const q = md[m]; if (!q || typeof q !== 'object') continue; const r = {}; for (const k of MD_KEYS) { const v = _N(q[k]); if (v) r[k] = v; } o.md[m] = r; }
  const wk = s.wk && typeof s.wk === 'object' ? s.wk : {}; for (const k in wk) if (WEAPONS[k] && _N(wk[k])) o.wk[k] = _N(wk[k]);
  o.h = SL(s.h, e => e && typeof e === 'object' && e.i && PG_MODES.includes(e.mo)).map(histFix).sort((a, b) => (b.d || 0) - (a.d || 0)).slice(0, PG_H);
  o.a = SL(s.a, (id, i, A) => !!ACHM[id] && A.indexOf(id) === i);
  o.cl = SL(s.cl, (k, i, A) => typeof k === 'string' && k.length < 32 && A.indexOf(k) === i).slice(-PG_CL);
  o.bc = SL(s.bc, (n, i, A) => Number.isInteger(n) && n >= 1 && n <= PASS.tiers.length && A.indexOf(n) === i);
  o.ms = msFix(s.ms);
  if (!p.pg) { if (p.played) o.t.m = _N(p.played); if (p.won) o.t.w = _N(p.won); } // ilerleme öncesi profil: eski maç / galibiyet sayıları
  if (o.s !== PASS.s) { o.s = PASS.s; o.bx = 0; o.bc = []; } // yeni sezon: pass baştan
  p.pg = o; return p;
}

/* ---------- ZAMAN (gün gece yarısı, hafta pazartesi yenilenir; hesapla girildiyse sunucu saatine göre) ---------- */
function progNow() { if (typeof window !== 'undefined' && window.__progNow) return +window.__progNow; return typeof FR !== 'undefined' && FR.acc && ACC.uid ? ACC.now() : Date.now(); }
function dayKey(t) { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function weekKey(t) { const d = new Date(t); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return dayKey(d.getTime()); }
function msShuffle(pool, seed) { const R = _prng(_hashStr(seed)), a = pool.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); const x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
function msKey(kind, M, id) { return kind + (kind === 'd' ? M.d : M.w) + ':' + id; }
/* bugünün / bu haftanın görevleri (tarihe göre her cihazda aynı) */
function progEnsure() {
  const Q = SHOP.prof || SHOP.load(), M = Q.pg.ms, now = progNow(), dk = dayKey(now), wk = weekKey(now);
  if (M.d !== dk) { M.d = dk; M.dl = msShuffle(MS_D, 'd' + dk).slice(0, 3).map(d => d.id); M.dp = [0, 0, 0]; M.rr = 0; }
  if (M.w !== wk) { M.w = wk; M.wl = msShuffle(MS_W, 'w' + wk).slice(0, 3).map(d => d.id); M.wp = [0, 0, 0]; M.wm = 0; }
  return M;
}
/* görev ilerlemesi (maç sonu) → yeni tamamlananlar */
function msProgress(o) {
  const M = progEnsure(), done = [], P = SHOP.prof.pg;
  const step = (ids, pr, D, kind) => ids.forEach((id, i) => {
    const d = D[id]; if (!d || pr[i] >= d.g || P.cl.includes(msKey(kind, M, id))) return;
    let inc = d.f(o) | 0;
    if (d.mo) { const bit = 1 << PG_MODES.indexOf(o.mo); if (bit > 0 && !(M.wm & bit)) inc = 1; }
    if (inc > 0) { pr[i] = Math.min(d.g, pr[i] + inc); if (pr[i] >= d.g) done.push(d); }
  });
  step(M.dl, M.dp, MSD, 'd'); step(M.wl, M.wp, MSW, 'w');
  { const bit = 1 << PG_MODES.indexOf(o.mo); if (bit > 0) M.wm |= bit; }
  return done;
}
/* ödülü al (XP + gems) · kind: 'd' günlük / 'w' haftalık · i: sıra */
function progClaimMs(kind, i) {
  const Q = SHOP.prof || SHOP.load(), P = Q.pg, M = progEnsure();
  const ids = kind === 'd' ? M.dl : M.wl, pr = kind === 'd' ? M.dp : M.wp, d = (kind === 'd' ? MSD : MSW)[ids[i]];
  if (!d) return { r: 'bad' };
  const key = msKey(kind, M, d.id);
  if (P.cl.includes(key)) return { r: 'claimed' };
  if ((pr[i] | 0) < d.g) return { r: 'notyet' };
  P.cl.push(key); if (P.cl.length > PG_CL) P.cl.splice(0, P.cl.length - PG_CL);
  P.t.msn = (P.t.msn | 0) + 1;
  const out = { r: 'ok', d, xp: d.xp, gm: d.gm, ups: [], g0: Q.gems };
  Q.gems += d.gm; progAddXp(d.xp, out);
  out.ach = progAch(null);
  SHOP.bump();
  return out;
}
/* günde bir kez ücretsiz değiştirme (alınmamış günlük görev): yerine tarihe göre belirli bir görev gelir */
function progReroll(i) {
  const P = (SHOP.prof || SHOP.load()).pg, M = progEnsure(), id = M.dl[i];
  if (!id) return 'bad';
  if (M.rr) return 'used';
  if (P.cl.includes(msKey('d', M, id))) return 'claimed';
  const pool = msShuffle(MS_D, 'r' + M.d).filter(d => !M.dl.includes(d.id));
  if (!pool.length) return 'bad';
  M.dl[i] = pool[0].id; M.dp[i] = 0; M.rr = 1;
  SHOP.bump(); return 'ok';
}
/* poligon (03g trFinish): 30 HEDEF görevi + başarım rekoru (XP yok) */
function progRange(res) {
  if (!res || res.d !== 'k30' || !SHOP.prof) return;
  const Q = SHOP.prof, P = Q.pg, M = progEnsure(), t10 = Math.round((res.t || 0) * 10);
  if (t10 > 0 && (!P.t.k30 || t10 < P.t.k30)) P.t.k30 = t10;
  M.dl.forEach((id, i) => { const d = MSD[id]; if (d && d.tr && M.dp[i] < d.g) M.dp[i] = d.g; });
  progAch(null);
  SHOP.bump();
}

/* ---------- ÖDÜLLER ---------- */
/* eşya ver: c / t / s → kilitli profil eşyası (02l) · ws / cs / kf → skin / efekt (02h) */
function giveTo(Q, it) {
  if (!it) return false;
  const k = it[0], id = it[1];
  if (SHOP_KIND[k]) { if (!SHOP_KIND[k].map[id] || Q[k].includes(id)) return false; Q[k].push(id); return true; }
  const kk = PKIND_AL[k], m = kk && PKIND[kk].M[id]; if (!m || !m.lock) return false;
  if (!Q.pr || !Q.pr.u) profFix(Q);
  if (Q.pr.u[kk].includes(id)) return false;
  Q.pr.u[kk].push(id); return true;
}
/* XP ekle → seviye atlayınca ödül (gems + kilometre taşı eşyası) · out.ups'a yazılır */
function progAddXp(n, out) {
  const Q = SHOP.prof || SHOP.load(), P = Q.pg;
  n = Math.max(0, Math.round(n || 0));
  if (n) { P.x = Math.min(1e9, P.x + n); if (passActive()) P.bx = Math.min(1e7, P.bx + n); }
  progLvSync(Q, out);
}
function progLvSync(Q, out) {
  const P = Q.pg, L = lvInfo(P.x).lv;
  while (P.lr < L) {
    P.lr++; const r = lvReward(P.lr);
    Q.gems += r.gm; if (r.it) giveTo(Q, r.it);
    if (out && out.ups) out.ups.push({ lv: P.lr, gm: r.gm, it: r.it });
  }
}
/* başarımları dene (L: maç içi öldürmeler) → yeni açılanlar; ödül hemen verilir, bildirim 08m */
function progAch(L) {
  const Q = SHOP.prof || SHOP.load(), P = Q.pg, V = achView(Q, L), got = [];
  for (const d of ACH) {
    if (P.a.includes(d.id) || (L && !d.live) || (d.v(V) | 0) < d.g) continue;
    P.a.push(d.id); got.push(d);
    if (d.gm) Q.gems += d.gm;
    for (const it of d.it || []) giveTo(Q, it);
  }
  if (got.length && !PROG.quiet && typeof progToastAch === 'function') for (const d of got) progToastAch(d);
  return got;
}
/* menüye dönünce / kasa kapanınca: koleksiyon / seviye başarımları + bekleyen seviye ödülleri */
function progCheck() {
  const Q = SHOP.prof || SHOP.load(); if (!Q.pg) return [];
  progEnsure();
  const g0 = Q.gems, lr0 = Q.pg.lr, got = progAch(null);
  progLvSync(Q, null);
  if (got.length || Q.gems !== g0 || Q.pg.lr !== lr0) SHOP.bump();
  return got;
}
/* battle pass kademesini al */
function progClaimTier(n) {
  const Q = SHOP.prof || SHOP.load(), P = Q.pg, T = PASS.tiers[n - 1];
  if (!T) return { r: 'bad' };
  if (P.bc.includes(n)) return { r: 'claimed' };
  if (passTier(P) < n) return { r: 'locked' };
  P.bc.push(n);
  if (T.gm) Q.gems += T.gm;
  for (const it of T.it || []) giveTo(Q, it);
  progAch(null); // ör. koleksiyon (skin sayısı)
  SHOP.bump();
  return { r: 'ok', T };
}
function progClaimAllTiers() { const P = (SHOP.prof || SHOP.load()).pg, L = passCanClaim(P), out = []; for (const n of L) { const r = progClaimTier(n); if (r.r === 'ok') out.push(n); } return out; }

/* ---------- MAÇ SONU ---------- */
let _pgN = 0;
function pgId() { return Date.now().toString(36) + (++_pgN).toString(36) + Math.floor(Math.random() * 1296).toString(36); }
/* o: { mo, mp, r: 'w'|'l'|'d', place, sc, k, d, a, dm, hk, hh, sh, hi, pln, df, ace, cl, bs, wb, sw, rw, pkr, wk, mvp, tm, ot, g }
   → { xp, L, lv0, lv1, ups, ach, ms, bp0, bp1, bg } (08m maç sonu panelinde gösterir) */
function progMatchEnd(o) {
  const Q = SHOP.prof || SHOP.load(), P = Q.pg;
  progEnsure();
  const calc = progXpCalc(o), out = { xp: calc.xp, L: calc.L, lv0: lvInfo(P.x), ups: [], ach: [], ms: [], g0: Q.gems, bp0: passTier(P), bx0: P.bx, mo: o.mo };
  const t = P.t, inc = (k, v) => { v = _N(v); if (v) t[k] = (t[k] | 0) + v; }, mx = (k, v) => { v = _N(v); if (v > (t[k] | 0)) t[k] = v; };
  const win = o.r === 'w';
  inc('m', 1); inc(win ? 'w' : o.r === 'l' ? 'l' : '', 1); delete t[''];
  for (const k of ['k', 'd', 'a', 'hk', 'hh', 'sh', 'hi', 'dm', 'df', 'ace', 'cl', 'wb', 'sw', 'rw', 'tm', 'pkr']) inc(k, o[k]);
  inc('pl', o.pln); inc('mvp', o.mvp ? 1 : 0); mx('bs', o.bs); mx('mhh', o.hh);
  if (win) { t.ws = (t.ws | 0) + 1; mx('wsb', t.ws); } else delete t.ws;
  if (win && o.ot && o.mo === 'bomb') inc('otw', 1);
  { const m = P.md[o.mo] || (P.md[o.mo] = {}), mi = (k, v) => { v = _N(v); if (v) m[k] = (m[k] | 0) + v; };
    mi('m', 1); mi('w', win ? 1 : 0); mi('k', o.k); mi('d', o.d); mi('hk', o.hk); mi('dm', o.dm); mi('tm', o.tm); }
  for (const w in o.wk || {}) if (WEAPONS[w] && _N(o.wk[w])) P.wk[w] = (P.wk[w] | 0) + _N(o.wk[w]);
  const e = histFix({ i: pgId(), d: progNow(), mo: o.mo, mp: o.mp, r: o.r, sc: o.sc, k: o.k, de: o.d, a: o.a, dm: o.dm, hk: o.hk, sh: o.sh, hi: o.hi, mv: o.mvp ? 1 : 0, x: calc.xp, g: o.g, pl: o.place, tm: o.tm });
  P.h.unshift(e); if (P.h.length > PG_H) P.h.length = PG_H;
  out.ms = msProgress(o);
  progAddXp(calc.xp, out);
  PROG.live = { s: null, k: 0, hk: 0, sw: 0, wb: 0, op: 0, ks: 0, bs: 0 };
  PROG.quiet = true; try { out.ach = progAch(null); } finally { PROG.quiet = false; } // maç sonu panelinde gösterilir (bildirim yok)
  out.bg = Q.gems - out.g0; if (out.bg) e.b = out.bg; // seviye + başarım gems'i (maç gems'i e.g)
  out.lv1 = lvInfo(P.x); out.bp1 = passTier(P); out.bx1 = P.bx; out.e = e;
  SHOP.bump();
  PROG.last = out;
  return out;
}
/* maç içi: öldürünce bazı başarımlar hemen açılır (yalnızca kayıt tutulan modlarda; izleyici değil) */
function progLiveKill(ev) {
  if (!S || !S.cfg || !G.running || !PG_MODES.includes(modeOf(S.cfg.mode)) || S.cfg.tn || !S.pmap[G.myId] || !SHOP.prof) return;
  const L = PROG.live;
  if (L.s !== S) { PROG.live = { s: S, k: 0, hk: 0, sw: 0, wb: 0, op: 0, ks: 0, bs: 0 }; return progLiveKill(ev); }
  if (ev.v === G.myId) { L.ks = 0; return; }
  if (ev.a !== G.myId || ev.tk) return;
  L.k++; if (ev.hs) L.hk++; if (ev.w === 'sword') L.sw++; if (ev.wb) L.wb++; if (ev.w === 'operator') L.op++;
  L.ks++; if (L.ks > L.bs) L.bs = L.ks;
  if (progAch(L).length) SHOP.bump();
}

/* ---------- BULUT BİRLEŞTİRME (02h SHOP.cloud) ----------
   W: kazanan profil (sürümü yüksek olan), L: diğeri. L'de olup W'de olmayan ilerleme W'ye eklenir, hiçbir şey iki kez sayılmaz:
   · maçlar (kimliğe göre): XP'si, gems'i, toplamlara katkısı · görev / pass / başarım ödülleri (anahtara göre, ödülün gems'i W'ye)
   · L'nin verdiği seviye ödülleri (gems L'de kalmıştı) · toplamlar en az L kadar · görev ilerlemesi en yükseği
   W değiştiyse true (çağıran sürümü artırıp buluta yazar). */
function progMerge(W, L) {
  const a = W && W.pg, b = L && L.pg; if (!a || !b) return false;
  let ch = false, gm = 0, ax = 0, ab = 0;
  const ext = {}, emd = {}, E = (o, k, v) => { v = _N(v); if (v) o[k] = (o[k] | 0) + v; };
  // 1) maç geçmişi (W doluysa en eskisinden eski olanlar budanmış sayılır)
  const ids = new Set(a.h.map(e => e.i)), full = a.h.length >= PG_H, old = full ? a.h[a.h.length - 1].d || 0 : -1;
  for (const e of b.h) {
    if (ids.has(e.i) || (full && (e.d || 0) <= old)) continue;
    a.h.push(e); ids.add(e.i); ch = true;
    gm += e.g | 0; ax += e.x | 0; if (a.s === b.s && passActive(e.d || 0)) ab += e.x | 0;
    E(ext, 'm', 1); E(ext, e.r === 'w' ? 'w' : e.r === 'l' ? 'l' : 'x', 1);
    for (const [k, f] of [['k', 'k'], ['d', 'de'], ['a', 'a'], ['hk', 'hk'], ['sh', 'sh'], ['hi', 'hi'], ['dm', 'dm'], ['mvp', 'mv'], ['tm', 'tm']]) E(ext, k, e[f]);
    const q = emd[e.mo] || (emd[e.mo] = {});
    E(q, 'm', 1); E(q, 'w', e.r === 'w' ? 1 : 0); E(q, 'k', e.k); E(q, 'd', e.de); E(q, 'hk', e.hk); E(q, 'dm', e.dm); E(q, 'tm', e.tm);
  }
  if (ch) { a.h.sort((p, q) => (q.d || 0) - (p.d || 0)); if (a.h.length > PG_H) a.h.length = PG_H; }
  // 2) toplamlar: en az L kadar, W + L'nin fazladan maçları
  for (const k of T_KEYS) {
    const tv = a.t[k] | 0, uv = b.t[k] | 0;
    const v = k === 'k30' ? (tv && uv ? Math.min(tv, uv) : tv || uv) : k === 'ws' ? tv : Math.max(tv + (ext[k] | 0), uv);
    if (v !== tv) { if (v) a.t[k] = v; else delete a.t[k]; ch = true; }
  }
  for (const m of PG_MODES) {
    const A = a.md[m] || {}, B = b.md[m] || {}, X = emd[m] || {};
    for (const k of MD_KEYS) { const v = Math.max((A[k] | 0) + (X[k] | 0), B[k] | 0); if (v !== (A[k] | 0)) { A[k] = v; a.md[m] = A; ch = true; } }
  }
  for (const w in b.wk) { const v = Math.max(a.wk[w] | 0, b.wk[w] | 0); if (v !== (a.wk[w] | 0)) { a.wk[w] = v; ch = true; } }
  // 3) başarımlar
  for (const id of b.a) if (!a.a.includes(id) && ACHM[id]) { a.a.push(id); const d = ACHM[id]; gm += d.gm | 0; for (const it of d.it || []) giveTo(W, it); ch = true; }
  // 4) görev ödülleri (bugünün / bu haftanın anahtarları; eskiler zaten alınamaz)
  { const now = progNow(), dk = 'd' + dayKey(now) + ':', wk = 'w' + weekKey(now) + ':';
    for (const k of b.cl) {
      if (a.cl.includes(k) || !(k.startsWith(dk) || k.startsWith(wk))) continue;
      const d = (k[0] === 'd' ? MSD : MSW)[k.slice(k.indexOf(':') + 1)];
      if (d) { gm += d.gm; ax += d.xp; if (passActive()) ab += d.xp; }
      a.cl.push(k); ch = true;
    }
    if (a.cl.length > PG_CL) a.cl.splice(0, a.cl.length - PG_CL); }
  // 5) pass kademeleri (aynı sezon)
  if (a.s === b.s) for (const n of b.bc) if (!a.bc.includes(n)) { a.bc.push(n); const T = PASS.tiers[n - 1]; if (T) { gm += T.gm | 0; for (const it of T.it || []) giveTo(W, it); } ch = true; }
  // 6) XP (en az L kadar)
  { const x = Math.max(a.x + ax, b.x); if (x !== a.x) { a.x = x; ch = true; } }
  if (a.s === b.s) { const bx = Math.max(a.bx + ab, b.bx); if (bx !== a.bx) { a.bx = bx; ch = true; } }
  // 7) seviye ödülleri: L'nin verdikleri W'ye (gems L'de kalmıştı), sonra iki tarafın toplamıyla ulaşılan yeni seviyeler
  if (b.lr > a.lr) { for (let n = a.lr + 1; n <= b.lr; n++) { const r = lvReward(n); gm += r.gm; if (r.it) giveTo(W, r.it); } a.lr = b.lr; ch = true; }
  { const lv = lvInfo(a.x).lv; while (a.lr < lv) { a.lr++; const r = lvReward(a.lr); gm += r.gm; if (r.it) giveTo(W, r.it); ch = true; } }
  // 8) görev ilerlemesi
  if (msMerge(a.ms, b.ms)) ch = true;
  // 9) açılmış profil eşyaları (kart / unvan / sprey)
  if (W.pr && L.pr) for (const k of ['c', 't', 's']) for (const id of L.pr.u[k] || []) if (!W.pr.u[k].includes(id)) { W.pr.u[k].push(id); ch = true; }
  if (gm) W.gems += gm;
  return ch;
}
function msMerge(a, b) {
  let ch = false;
  const one = (dk, lk, pk) => {
    if (!b[dk] || !b[lk].length) return;
    if (!a[dk] || b[dk] > a[dk]) { a[dk] = b[dk]; a[lk] = b[lk].slice(); a[pk] = b[pk].slice(); if (dk === 'd') a.rr = b.rr; else a.wm = b.wm; ch = true; return; }
    if (a[dk] !== b[dk]) return;
    a[lk].forEach((id, i) => { const j = b[lk].indexOf(id); if (j >= 0 && (b[pk][j] | 0) > (a[pk][i] | 0)) { a[pk][i] = b[pk][j]; ch = true; } });
    if (dk === 'd' && b.rr && !a.rr) { a.rr = 1; ch = true; }
    if (dk === 'w' && (a.wm | b.wm) !== a.wm) { a.wm |= b.wm; ch = true; }
  };
  one('d', 'dl', 'dp'); one('w', 'wl', 'wp');
  return ch;
}
/* rozet sayısı: alınabilir görev + pass kademesi */
function progClaimable() {
  const Q = SHOP.prof || SHOP.load(); if (!Q.pg) return 0;
  const P = Q.pg, M = progEnsure(); let n = passCanClaim(P).length;
  M.dl.forEach((id, i) => { const d = MSD[id]; if (d && M.dp[i] >= d.g && !P.cl.includes(msKey('d', M, id))) n++; });
  M.wl.forEach((id, i) => { const d = MSW[id]; if (d && M.wp[i] >= d.g && !P.cl.includes(msKey('w', M, id))) n++; });
  return n;
}

/* ---------- ÇEVİRİLER (görev / başarım adları) ---------- */
{ const o = {}; for (const d of MS_D.concat(MS_W)) o[d.n] = d.ne; for (const d of ACH) { o[d.n] = d.ne; o[d.d] = d.de; } Object.assign(EN_EXACT, o); }
Object.assign(EN_EXACT, {
  'KLASİK': 'CLASSIC', 'Maç': 'Match', 'Galibiyet': 'Win', 'Beraberlik': 'Draw', 'Sıralama': 'Placement', 'Öldürme': 'Kills', 'Kafadan': 'Headshots', 'Asist': 'Assists',
  'Raunt': 'Rounds', 'Bomba': 'Bomb plants', 'İmha': 'Defuses', 'Clutch': 'Clutch', 'Parkur raundu': 'Parkour rounds', 'SAVAŞ': 'COMBAT', 'ZAFER': 'VICTORY', 'TAKTİK': 'TACTICS',
  'MODLAR': 'MODES', 'KOLEKSİYON': 'COLLECTION', 'SEZON 1': 'SEASON 1'
});
try { _EN_RE = null; _EN_CACHE.clear(); } catch (e) { }
