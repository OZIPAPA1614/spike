/* =====================================================================
   08m · İLERLEME ARAYÜZÜ (mantık 02m)
   · Ana menüde ⭐ İLERLEME düğmesi: seviye rozeti, ince XP çubuğu, alınabilir ödül sayısı.
   · İLERLEME ekranı (#scr-prog, sekmeler: GÖREVLER · BATTLE PASS · BAŞARIMLAR · İSTATİSTİK · DERECELİ (08n); kolda L1 / R1):
     görev kartları (ÖDÜLÜ AL, günde 1 ↻ değiştirme), yatay kayan 40 kademelik pass şeridi (fare tekerleği / parmak / kol),
     başarım kategorileri + ilerleme çubukları, istatistik kartları + mod tablosu + son 30 maç (dokununca ayrıntı).
     PROFİL ekranındaki 📊 İSTATİSTİK düğmesi de buraya açılır.
   · Maç sonu (#endXp): kazanılan XP ve dökümü, dolan seviye çubuğu, SEVİYE ATLADIN! + ödül, görev ve pass ilerlemesi, başarımlar.
   · Başarım bildirimi (maç içinde de), seviye rozeti: lobi, skor tabloları, profil kartı, MVP / "seni öldüren" kartı.
   ===================================================================== */
const PGUI = { tab: 'ms', cat: '', hsel: -1, anim: [], done: true };
const fmtN = n => Math.round(+n || 0).toLocaleString(LANG === 'en' ? 'en-US' : 'tr-TR');
const pgPct = v => LANG === 'en' ? v + '%' : '%' + v;
const KIND_LBL = { c: 'KART', t: 'UNVAN', s: 'SPREY', ws: 'SİLAH SKİNİ', cs: 'KARAKTER SKİNİ', kf: 'ÖLDÜRME EFEKTİ' };
const KIND_ICO = { c: '🃏', t: '🏷', s: '🎨', ws: '🔫', cs: '🧍', kf: '✨' };
function itName(it) { if (!it) return ''; const K = SHOP_KIND[it[0]]; if (K) return K.map[it[1]] ? K.map[it[1]].n : ''; const k = PKIND_AL[it[0]], m = k && PKIND[k].M[it[1]]; return m ? m.n : ''; }
/* ödül: "+25 💎" + eşyalar (ayrı metin düğümleri: DOM çevirmeni adları çevirir) */
function rewHtml(gm, its) {
  const a = []; if (gm) a.push('<span class="rg">+' + gm + ' 💎</span>');
  for (const it of its || []) a.push('<span class="ri"><u>' + KIND_ICO[it[0]] + '</u> <span>' + esc(itName(it)) + '</span></span>');
  return a.join(' ');
}

/* ---------------- KURULUM / MENÜ ---------------- */
function progInit() {
  $('btnProg').onclick = () => { try { AU.init(); AU.play('click'); } catch (e) { } progOpen(); };
  $('btnPrStats').onclick = () => progOpen('st', 'scr-prof');
  $('pgTabs').onclick = e => { const b = e.target.closest && e.target.closest('button[data-tab]'); if (!b) return; PGUI.tab = b.dataset.tab; PGUI.hsel = -1; progRender(); };
  $('pgBody').onclick = pgClick;
  $('pgBody').addEventListener('wheel', e => { // pass şeridi: dikey tekerlek yatay kaydırır
    const tr = e.target.closest && e.target.closest('.bptrack'); if (!tr || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    tr.scrollLeft += e.deltaY; e.preventDefault();
  }, { passive: false });
  progMenuRender();
}
function progStart() { PROG.mst = null; PROG.live = { s: S, k: 0, hk: 0, sw: 0, wb: 0, op: 0, ks: 0, bs: 0 }; }
function progEvent(ev) { if (ev.s && typeof ev.s === 'object') PROG.mst = ev.s[G.myId] || null; }
function progMenu() { try { progCheck(); } catch (e) { console.error(e); } progMenuRender(); }
function progMenuRender() {
  const b = $('btnProg'); if (!b || !SHOP.prof || !SHOP.prof.pg) return;
  const L = lvInfo(SHOP.prof.pg.x), n = progClaimable();
  $('pgMLv').textContent = L.lv; $('pgMN').textContent = n; $('pgMN').classList.toggle('hidden', !n);
  b.style.setProperty('--xpf', (L.f * 100).toFixed(1) + '%');
}
function progUiRefresh() { progMenuRender(); if (UI.screen === 'scr-prog') progRender(); }
function progOpen(tab, back) {
  if (tab) PGUI.tab = tab;
  PGUI.hsel = -1; $('pgBack').dataset.back = back || 'scr-menu';
  uiShow('scr-prog'); try { progCheck(); } catch (e) { console.error(e); }
  progRender();
}

/* ---------------- İLERLEME EKRANI ---------------- */
function progRender() {
  const Q = SHOP.prof; if (!Q || !Q.pg) return;
  const P = Q.pg, L = lvInfo(P.x), M = progEnsure();
  $('pgLv').textContent = L.lv; $('pgLvN').textContent = L.lv;
  $('pgXpT').textContent = fmtN(L.cur) + ' / ' + fmtN(L.need) + ' XP'; $('pgXpF').style.width = (L.f * 100).toFixed(1) + '%';
  $('pgGems').textContent = Q.gems;
  // sekme rozetleri: alınabilir görev / kademe
  let nm = 0; M.dl.forEach((id, i) => { if (MSD[id] && M.dp[i] >= MSD[id].g && !P.cl.includes(msKey('d', M, id))) nm++; });
  M.wl.forEach((id, i) => { if (MSW[id] && M.wp[i] >= MSW[id].g && !P.cl.includes(msKey('w', M, id))) nm++; });
  const badge = { ms: nm, bp: passCanClaim(P).length };
  for (const b of $('pgTabs').querySelectorAll('button')) {
    b.classList.toggle('on', b.dataset.tab === PGUI.tab);
    const i = b.querySelector('i'); if (i) { const n = badge[b.dataset.tab] || 0; i.textContent = n; i.classList.toggle('hidden', !n); }
  }
  const body = $('pgBody'); body.className = 'pgbody pg-' + PGUI.tab;
  body.innerHTML = PGUI.tab === 'bp' ? pgBp() : PGUI.tab === 'ach' ? pgAch() : PGUI.tab === 'st' ? pgSt() : PGUI.tab === 'rk' ? pgRk() : pgMs();
  if (PGUI.tab === 'bp') pgBpAfter();
  if (PGUI.tab === 'rk') pgRkAfter(); // DERECELİ sekmesi (08n)
  progMenuRender();
}
/* kalan süre: "05:12" ya da "3 gün 05:12" (birim ayrı düğüm: çevrilir) */
function pgLeft(ms) {
  const m = Math.max(0, Math.floor(ms / 60000)), d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60), mm = m % 60;
  return (d ? '<b>' + d + '</b> <u>gün</u> ' : '') + '<b>' + String(h).padStart(2, '0') + ':' + String(mm).padStart(2, '0') + '</b>';
}
/* GÖREVLER */
function pgMs() {
  const P = SHOP.prof.pg, M = progEnsure(), now = progNow();
  const nd = new Date(now); nd.setHours(24, 0, 0, 0);
  const nw = new Date(now); nw.setHours(0, 0, 0, 0); nw.setDate(nw.getDate() - ((nw.getDay() + 6) % 7) + 7);
  const card = (kind, i) => {
    const ids = kind === 'd' ? M.dl : M.wl, pr = kind === 'd' ? M.dp : M.wp, d = (kind === 'd' ? MSD : MSW)[ids[i]]; if (!d) return '';
    const cl = P.cl.includes(msKey(kind, M, d.id)), done = pr[i] >= d.g, f = Math.min(1, pr[i] / d.g);
    return '<div class="msc' + (cl ? ' cl' : done ? ' done' : '') + '"><div class="msn">' + esc(d.n) + '</div>' +
      '<div class="pbar"><i style="width:' + (f * 100).toFixed(1) + '%"></i></div>' +
      '<div class="msf"><span>' + fmtN(pr[i]) + ' / ' + fmtN(d.g) + '</span><span class="msrw">+' + d.xp + ' XP · ' + d.gm + ' 💎</span></div>' +
      '<div class="msb">' + (cl ? '<button type="button" class="ghost" disabled>✓ ALINDI</button>' :
        '<button type="button" class="' + (done ? 'primary' : 'ghost') + '" data-cl="' + kind + i + '"' + (done ? '' : ' disabled') + '>' + (done ? 'ÖDÜLÜ AL' : 'DEVAM EDİYOR') + '</button>') +
      (kind === 'd' && !cl && !M.rr ? '<button type="button" class="ghost rr" data-rr="' + i + '" title="Görevi değiştir (günde 1)">↻</button>' : '') + '</div></div>';
  };
  return '<div class="msh"><b>GÜNLÜK GÖREVLER</b><span class="msl"><span>YENİLENMESİNE</span> ' + pgLeft(nd - now) + '</span>' +
    '<span class="msr">' + (M.rr ? '<span>Bugünkü değiştirme hakkını kullandın</span>' : '<span>↻ ile bir görevi değiştirebilirsin (günde 1)</span>') + '</span></div>' +
    '<div class="msg">' + [0, 1, 2].map(i => card('d', i)).join('') + '</div>' +
    '<div class="msh"><b>HAFTALIK GÖREVLER</b><span class="msl"><span>YENİLENMESİNE</span> ' + pgLeft(nw - now) + '</span></div>' +
    '<div class="msg">' + [0, 1, 2].map(i => card('w', i)).join('') + '</div>' +
    '<div class="note">Görevler maç sonunda ilerler · ödül XP ve gems verir · günlükler gece yarısı, haftalıklar pazartesi yenilenir</div>';
}
/* BATTLE PASS */
const PASS_END_TXT = "31 Ocak 2027'de biter";
function pgTierCard(T, n, st) {
  const it = T.it ? T.it[0] : null; let vis, nm;
  if (T.gm) { vis = '<span class="bpg">💎</span>'; nm = '<b>' + T.gm + '</b> 💎'; }
  else {
    const k = it[0], id = it[1];
    vis = k === 'c' ? '<span class="bpcd" style="background-image:url(' + cardUrl(id) + ')"></span>' : k === 's' ? '<img class="bpsp" src="' + sprayUrl(id) + '" alt="">' :
      k === 't' ? '<span class="bpti">🏷</span>' : '<canvas width="120" height="64" data-pk="' + k + '" data-pid="' + id + '"></canvas>';
    nm = '<span>' + esc(itName(it)) + '</span>';
  }
  const more = T.it && T.it.length > 1 ? '<span class="bpplus">+ <span>' + esc(itName(T.it[1])) + '</span></span>' : '';
  return '<button type="button" class="bpc ' + st + (it && SHOP_KIND[it[0]] ? ' ex' : '') + '" data-n="' + n + '"><small>' + n + '</small><div class="bpv">' + vis + '</div>' +
    (it ? '<span class="bpk">' + KIND_LBL[it[0]] + '</span>' : '') + '<span class="bpn">' + nm + '</span>' + more + '<em>' + (st === 'got' ? '✓' : st === 'can' ? 'AL' : '🔒') + '</em></button>';
}
function pgBp() {
  const P = SHOP.prof.pg, n = passTier(P), now = progNow(), act = passActive(now), can = passCanClaim(P), max = PASS.tiers.length;
  const cur = P.bx - n * PASS.per, days = Math.max(0, Math.ceil((PASS.t1 - now) / 864e5));
  return '<div class="bph"><div class="bpst"><b>SEZON 1</b> · <span>' + PASS_END_TXT + '</span> · <span class="bpd">' + (act ? days + ' gün kaldı' : now < PASS.t0 ? 'Sezon henüz başlamadı' : 'Sezon bitti') + '</span></div>' +
    '<div class="bpt"><span>KADEME</span> <b>' + n + '</b> / ' + max + '</div></div>' +
    '<div class="bpx"><div class="xpbar"><i style="width:' + (n >= max ? 100 : cur / PASS.per * 100).toFixed(1) + '%"></i></div><span>' + (n >= max ? '<span>TAMAMLANDI</span>' : fmtN(cur) + ' / ' + fmtN(PASS.per) + ' XP') + '</span></div>' +
    '<div class="bptrack" id="bpTrack">' + PASS.tiers.map((T, i) => pgTierCard(T, i + 1, P.bc.includes(i + 1) ? 'got' : i < n ? 'can' : 'lock')).join('') + '</div>' +
    '<div class="bpf"><button type="button" id="bpAll" class="primary"' + (can.length ? '' : ' disabled') + '>TÜMÜNÜ AL (' + can.length + ')</button>' +
    '<span class="note">Battle Pass ücretsiz: maçlardan ve görevlerden kazandığın XP kademeleri açar (kademe başına 1.000 XP) · 20, 30 ve 40. kademedeki skinler yalnızca burada</span></div>';
}
function pgBpAfter() {
  for (const cv of $('pgBody').querySelectorAll('canvas[data-pk]')) previewItem(cv, cv.dataset.pk, cv.dataset.pid, 0);
  const tr = $('bpTrack'), P = SHOP.prof.pg, first = (passCanClaim(P)[0] || passTier(P) + 1), el = tr && tr.querySelector('[data-n="' + Math.min(PASS.tiers.length, first) + '"]');
  if (el) tr.scrollLeft = Math.max(0, el.offsetLeft - tr.clientWidth * 0.3);
}
/* BAŞARIMLAR */
function pgAch() {
  const Q = SHOP.prof, P = Q.pg, V = achView(Q, null), cat = PGUI.cat;
  const L = ACH.filter(d => !cat || d.c === cat);
  return '<div class="achh"><span class="achn"><b>' + P.a.length + '</b> / ' + ACH.length + '</span> <span>AÇILDI</span>' +
    '<div class="achc">' + [['', 'TÜMÜ']].concat(ACH_CAT).map(([k, nm]) => '<button type="button" class="chip' + (k === cat ? ' on' : '') + '" data-cat="' + k + '">' + nm + '</button>').join('') + '</div></div>' +
    '<div class="achg">' + L.map(d => {
      const on = P.a.includes(d.id), v = Math.min(d.g, d.v(V) | 0), f = on ? 1 : v / d.g;
      return '<button type="button" class="ac' + (on ? ' on' : '') + '" data-a="' + d.id + '"><span class="aci">' + (on ? '🏆' : '🔒') + '</span><span class="acm"><b>' + esc(d.n) + '</b><i>' + esc(d.d) + '</i>' +
        '<span class="pbar"><i style="width:' + (f * 100).toFixed(1) + '%"></i></span></span><span class="acr"><small>' + (on ? '<span>AÇILDI</span>' : fmtN(v) + ' / ' + fmtN(d.g)) + '</small>' + rewHtml(d.gm, d.it) + '</span></button>';
    }).join('') + '</div>';
}
/* İSTATİSTİK */
function pgTime(s) { const m = Math.floor((s | 0) / 60), h = Math.floor(m / 60); return (h ? '<b>' + h + '</b><u>sa</u> ' : '') + '<b>' + (m % 60) + '</b><u>dk</u>'; }
function pgDate(t) { const d = new Date(t || 0), z = n => String(n).padStart(2, '0'); return z(d.getDate()) + '.' + z(d.getMonth() + 1) + ' ' + z(d.getHours()) + ':' + z(d.getMinutes()); }
function pgSt() {
  const P = SHOP.prof.pg, t = P.t, N = k => t[k] | 0, m = N('m');
  const kd = (k, d) => (d ? k / d : k).toFixed(2), pc = (a, b) => pgPct(b ? Math.round(a / b * 100) : 0);
  let fav = null, fk = 0; for (const w in P.wk) if (P.wk[w] > fk) { fk = P.wk[w]; fav = w; }
  const card = (l, v, s) => '<div class="stc"><small>' + l + '</small><b>' + v + '</b>' + (s ? '<i>' + s + '</i>' : '') + '</div>';
  let h = '<div class="stg">' + card('MAÇ', fmtN(m), N('w') + ' ✓ · ' + N('l') + ' ✗') + card('GALİBİYET', pc(N('w'), m)) + card('K/D', kd(N('k'), N('d')), fmtN(N('k')) + ' / ' + fmtN(N('d'))) +
    card('KAFADAN', pc(N('hk'), N('k'))) + card('DOĞRULUK', pc(N('hi'), N('sh'))) + card('OYUN SÜRESİ', pgTime(N('tm'))) +
    card('FAVORİ SİLAH', fav ? '<span>' + esc(WEAPONS[fav].name) + '</span>' : '—', fav ? fmtN(fk) + ' ✦' : '') + card('MVP', fmtN(N('mvp')), N('ace') ? 'ACE ×' + N('ace') : '') + '</div>';
  h += '<h4 class="sth">MODLARA GÖRE</h4><table class="stt"><tr><th>MOD</th><th>MAÇ</th><th>GALİBİYET</th><th>K/D</th><th>ÖLDÜRME</th><th>SÜRE</th></tr>' + PG_MODES.map(mo => {
    const q = P.md[mo] || {}, n = q.m | 0;
    return '<tr' + (n ? '' : ' class="dim"') + '><td>' + PG_MODE_N[mo] + '</td><td>' + n + '</td><td>' + pc(q.w | 0, n) + '</td><td>' + kd(q.k | 0, q.d | 0) + '</td><td>' + fmtN(q.k) + '</td><td>' + pgTime(q.tm) + '</td></tr>';
  }).join('') + '</table>';
  h += '<h4 class="sth">MAÇ GEÇMİŞİ · SON 30</h4>';
  if (!P.h.length) return h + '<div class="note">Henüz maç yok — bir maç bitir, burada görünsün.</div>';
  h += '<div class="hlist">' + P.h.map((e, i) => {
    const res = e.mo === 'dm' || e.mo === 'pk' ? '#' + (e.pl || '?') : e.r === 'w' ? 'ZAFER' : e.r === 'l' ? 'BOZGUN' : 'BERABERE';
    return '<button type="button" class="hr ' + e.r + (i === PGUI.hsel ? ' sel' : '') + '" data-h="' + i + '"><span class="hres">' + res + '</span><span class="hmo">' + PG_MODE_N[e.mo] + '</span><span class="hmp">' + esc(e.mp || '') + '</span>' +
      '<span class="hsc">' + esc(e.sc || '') + '</span><span class="hkd">' + (e.k | 0) + ' / ' + (e.de | 0) + '</span><span class="hxp">+' + (e.x | 0) + ' XP</span><span class="hdt">' + (rpHas(e.i) ? '▶ ' : '') + pgDate(e.d) + '</span></button>' + (i === PGUI.hsel ? pgHist(e) : '');
  }).join('') + '</div>';
  return h;
}
function pgHist(e) {
  const r = (l, v) => '<div><small>' + l + '</small><b>' + v + '</b></div>';
  return '<div class="hdet">' + r('ÖLDÜRME', e.k | 0) + r('ÖLÜM', e.de | 0) + r('ASİST', e.a | 0) + r('HASAR', fmtN(e.dm)) + r('KAFADAN', pgPct(e.k ? Math.round((e.hk | 0) / e.k * 100) : 0)) +
    r('DOĞRULUK', pgPct(e.sh ? Math.round((e.hi | 0) / e.sh * 100) : 0)) + r('MVP', e.mv ? '★' : '—') + r('SÜRE', pgTime(e.tm)) + r('XP', '+' + (e.x | 0)) + r('GEMS', '+' + (e.g | 0) + (e.b ? ' (+' + e.b + ')' : '')) + (rpHas(e.i) ? '<button type="button" class="primary hrp" data-rp="' + esc(e.i) + '">▶ TEKRARI İZLE</button>' : '') + '</div>';
}
function pgToast(msg, bad) { uiToast(msg, bad); }
function pgClick(e) {
  const t = e.target.closest && e.target.closest('button'); if (!t || t.disabled) return;
  if (PGUI.tab === 'rk' && rkTabClick(t)) return; // DERECELİ: görünüm / sıralama düğmeleri (08n)
  if (t.dataset.cl) { // görev ödülü
    const r = progClaimMs(t.dataset.cl[0], +t.dataset.cl.slice(1));
    if (r.r === 'ok') { try { AU.play('buy'); } catch (x) { } pgToast(tl('GÖREV TAMAMLANDI') + ' · +' + r.xp + ' XP · +' + r.gm + ' 💎'); pgUps(r.ups); }
    progRender(); return;
  }
  if (t.dataset.rr !== undefined) { const r = progReroll(+t.dataset.rr); if (r === 'ok') { try { AU.play('click'); } catch (x) { } pgToast(tl('Görev değiştirildi')); } progRender(); return; }
  if (t.dataset.n) { // pass kademesi
    const n = +t.dataset.n, r = progClaimTier(n), T = PASS.tiers[n - 1];
    if (r.r === 'ok') { try { AU.play('buy'); } catch (x) { } pgToast(tl('KADEME') + ' ' + n + ' · ' + (T.gm ? '+' + T.gm + ' 💎' : T.it.map(it => tl(itName(it))).join(' + '))); progRender(); }
    else if (r.r === 'locked') { const P = SHOP.prof.pg; pgToast(tl('KADEME') + ' ' + n + ' · ' + fmtN(n * PASS.per - P.bx) + ' ' + tl('XP daha gerekli'), true); }
    return;
  }
  if (t.id === 'bpAll') { const L = progClaimAllTiers(); if (L.length) { try { AU.play('buy'); } catch (x) { } pgToast(L.length + ' ' + tl('kademe ödülü alındı')); } progRender(); return; }
  if (t.dataset.cat !== undefined) { PGUI.cat = t.dataset.cat; progRender(); return; }
  if (t.dataset.rp) { rpOpen(t.dataset.rp, 'scr-prog'); return; } // maç tekrarı (07r)
  if (t.dataset.h !== undefined) { // maç ayrıntısı aç / kapa
    const i = +t.dataset.h; PGUI.hsel = PGUI.hsel === i ? -1 : i; progRender();
    const el = $('pgBody').querySelector('[data-h="' + i + '"]'), det = $('pgBody').querySelector('.hdet');
    try { (det || el).scrollIntoView({ block: 'nearest' }); } catch (x) { }
    if (el && PAD.on) padSetFoc(el);
    return;
  }
}
/* seviye atlama bildirimi (görev ödülünden sonra) */
function pgUps(ups) {
  for (const u of ups || []) uiToast(tl('SEVİYE ATLADIN!') + ' ' + tl('SEVİYE') + ' ' + u.lv + ' · +' + u.gm + ' 💎' + (u.it ? ' · ' + tl(itName(u.it)) : ''));
}
/* başarım bildirimi (02m progAch): aynı anda açılanlar toplanır (en fazla 2 ayrı bildirim, fazlası tek bildirimde) */
const _achQ = [];
function progToastAch(d) { _achQ.push(d); if (_achQ.length === 1) setTimeout(achFlush, 0); }
function achFlush() {
  const L = _achQ.splice(0), box = $('toasts'); if (!box || !L.length) return;
  const show = html => { const el = document.createElement('div'); el.className = 'toast ach'; el.innerHTML = html; box.appendChild(el); setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 400); }, 4200); };
  if (L.length <= 2) for (const d of L) show('<b>🏆 <span>BAŞARIM AÇILDI</span></b><span class="an">' + esc(d.n) + '</span>' + (d.gm || d.it ? '<small>' + rewHtml(d.gm, d.it) + '</small>' : ''));
  else { const gm = L.reduce((s, d) => s + (d.gm | 0), 0); show('<b>🏆 <b>' + L.length + '</b> <span>BAŞARIM AÇILDI</span></b><span class="an al">' + L.map(d => '<span>' + esc(d.n) + '</span>').join(' · ') + '</span>' + (gm ? '<small><span class="rg">+' + gm + ' 💎</span></small>' : '')); }
  try { AU.play('buy'); } catch (e) { }
}

/* ---------------- MAÇ SONU ---------------- */
function progEndClear() { for (const t of PGUI.anim) clearTimeout(t); PGUI.anim = []; PGUI.done = true; const b = $('endXp'); if (b) { b.innerHTML = ''; b.classList.add('hidden'); } }
/* me: yerel oyuncu · o: { r, place, mvp, sc, g } (08_ui uiShowEnd) */
function progEnd(me, o) {
  if (!me || !S || !S.cfg) return null;
  const mo = modeOf(S.cfg.mode); if (!PG_MODES.includes(mo)) return null;
  const ms = G.mode === 'client' ? (PROG.mst || {}) : stPack(me);
  const info = { mo, mp: PKMAP ? 'PARKUR' : (MAPS[CUR_MAP] || {}).name || '', r: o.r, place: o.place | 0, sc: o.sc || '', k: me.kills | 0, d: me.deaths | 0, dm: Math.round(me.dmg || 0),
    a: ms.a | 0, hk: ms.hk | 0, hh: ms.hh | 0, sh: ms.sh | 0, hi: ms.hi | 0, pln: ms.pl | 0, df: ms.df | 0, ace: ms.ace | 0, cl: ms.cl | 0, bs: ms.bs | 0, wb: ms.wb | 0, sw: ms.sw | 0, rw: ms.rw | 0,
    wk: ms.wk || {}, mvp: o.mvp ? 1 : 0, pkr: mo === 'pk' ? me.pkW | 0 : 0, tm: Math.round(S.time || 0), ot: S.ot ? 1 : 0, g: o.g | 0 };
  const res = progMatchEnd(info);
  progEndRender(res); RR.hid = res.e.i; // maç tekrarı aynı kimlikle saklanır (07r)
  return res;
}
function progEndRender(R) {
  const box = $('endXp'); if (!box) return;
  const M = SHOP.prof.pg.ms, P = SHOP.prof.pg;
  const chips = R.L.map(l => '<span class="xc"><i>' + XP_LBL[l[0]] + '</i>' + (l[1] > 0 ? '<u>×' + l[1] + '</u>' : '') + '<b>+' + l[2] + '</b></span>').join('');
  const ms = M.dl.map((id, i) => { const d = MSD[id]; if (!d) return ''; const ok = M.dp[i] >= d.g, nw = R.ms.includes(d); return '<span class="xm' + (ok ? ' ok' : '') + (nw ? ' nw' : '') + '"><span>' + esc(d.n) + '</span> <b>' + (ok ? '✓' : fmtN(M.dp[i]) + '/' + fmtN(d.g)) + '</b></span>'; }).join('');
  const bp = passActive() ? '<span class="xbp"><span>BATTLE PASS</span> · <span>KADEME</span> <b>' + R.bp0 + (R.bp1 > R.bp0 ? ' → ' + R.bp1 : '') + '</b></span>' : '';
  const ach = R.ach.map(d => '<span class="xa">🏆 <span>' + esc(d.n) + '</span>' + (d.gm ? ' <b>+' + d.gm + ' 💎</b>' : '') + '</span>').join('');
  box.innerHTML = '<div class="exh"><span class="lvb" id="exLv">' + R.lv0.lv + '</span><div class="exb"><div class="xpbar"><i id="exF" style="width:' + (R.lv0.f * 100).toFixed(1) + '%"></i></div>' +
    '<div class="exs"><span id="exT">' + fmtN(R.lv0.cur) + ' / ' + fmtN(R.lv0.need) + ' XP</span>' + bp + '</div></div><b class="exg">+' + R.xp + ' XP</b></div>' +
    '<div class="exl">' + chips + '</div><div id="exUp" class="exup hidden"></div>' +
    '<div class="exm"><span class="xmh">GÖREVLER</span>' + ms + (progClaimable() ? '<span class="xmn">Ödüller İLERLEME ekranında</span>' : '') + '</div>' +
    (ach ? '<div class="exa">' + ach + '</div>' : '');
  box.classList.remove('hidden');
  // çubuk: her seviye atlamada doldur → SEVİYE ATLADIN! → sıfırdan devam
  for (const t of PGUI.anim) clearTimeout(t); PGUI.anim = []; PGUI.done = false;
  const F = $('exF'), at = (ms, f) => PGUI.anim.push(setTimeout(f, ms)), fill = (pct, ms) => { F.style.transition = ms ? 'width ' + ms + 'ms ease-out' : 'none'; F.style.width = pct + '%'; };
  let t = 350;
  R.ups.forEach((u, i) => {
    at(t, () => fill(100, 650)); t += 700;
    at(t, () => {
      fill(0, 0); $('exLv').textContent = u.lv; $('exLv').classList.remove('pop'); void $('exLv').offsetWidth; $('exLv').classList.add('pop');
      const up = R.ups.slice(0, i + 1), gm = up.reduce((s, x) => s + x.gm, 0), its = up.filter(x => x.it).map(x => x.it);
      const el = $('exUp'); el.classList.remove('hidden');
      el.innerHTML = '<b>SEVİYE ATLADIN!</b> <span>SEVİYE</span> <b>' + u.lv + '</b> · <span class="rg">+' + gm + ' 💎</span>' + its.map(it => ' · <span>' + ({ c: 'YENİ KART', t: 'YENİ UNVAN', s: 'YENİ SPREY' }[it[0]] || '') + ':</span> <span>' + esc(itName(it)) + '</span>').join('');
      try { AU.play('win'); } catch (e) { }
    }); t += 120;
  });
  at(t, () => { fill((R.lv1.f * 100).toFixed(1), 700); $('exT').textContent = fmtN(R.lv1.cur) + ' / ' + fmtN(R.lv1.need) + ' XP'; });
  at(t + 750, () => { PGUI.done = true; });
}

/* ---------------- SEVİYE ROZETİ (tuval: skor tabloları, kartlar) ---------------- */
/* sol kenarı x, ortası cy, yüksekliği h olan altıgen rozet → genişliği */
function lvBadgeDraw(g, x, cy, h, lv) {
  const s = String(lv | 0 || 1), w = Math.max(h * 1.15, h * (0.42 + 0.36 * s.length)), k = h * 0.28;
  g.save();
  g.beginPath(); g.moveTo(x + k, cy - h / 2); g.lineTo(x + w - k, cy - h / 2); g.lineTo(x + w, cy); g.lineTo(x + w - k, cy + h / 2); g.lineTo(x + k, cy + h / 2); g.lineTo(x, cy); g.closePath();
  const hi = lv >= 50 ? ['#ff3ec8', '#7a1a5a'] : lv >= 30 ? ['#f5c451', '#7a5408'] : lv >= 10 ? ['#3ec1ff', '#124a6a'] : ['#8a96a4', '#2a333c'];
  const gr = g.createLinearGradient(0, cy - h / 2, 0, cy + h / 2); gr.addColorStop(0, hi[0]); gr.addColorStop(1, hi[1]);
  g.fillStyle = gr; g.fill(); g.lineWidth = Math.max(1, h * 0.07); g.strokeStyle = 'rgba(0,0,0,0.55)'; g.stroke();
  g.fillStyle = '#fff'; g.font = '900 ' + Math.round(h * 0.62) + 'px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = 'rgba(0,0,0,0.7)'; g.shadowBlur = 2; g.fillText(s, x + w / 2, cy + h * 0.04);
  g.restore();
  return w;
}
/* HUD (skor tabloları, her kare): rozet seviye + boy + ölçek başına bir kez küçük tuvale çizilir, sonra yalnızca kopyalanır */
const LVB = new Map();
function lvBadge(x, cy, lv, h) {
  h = h || 15;
  const sc = HUD_DPR * HUD_K, s = String(lv | 0 || 1), key = s + '|' + h + '|' + sc;
  let c = LVB.get(key);
  if (!c) {
    if (LVB.size > 200) LVB.clear();
    const w = Math.max(h * 1.15, h * (0.42 + 0.36 * s.length)), p = 2; // p: kenar çizgisi / gölge payı
    c = document.createElement('canvas'); c.width = Math.ceil((w + p * 2) * sc); c.height = Math.ceil((h + p * 2) * sc);
    const g = c.getContext('2d'); g.scale(sc, sc); lvBadgeDraw(g, p, p + h / 2, h, lv | 0 || 1);
    c._w = w; c._p = p; c._dw = c.width / sc; c._dh = c.height / sc;
    LVB.set(key, c);
  }
  ctx.drawImage(c, x - c._p, cy - h / 2 - c._p, c._dw, c._dh);
  return c._w;
}

Object.assign(EN_EXACT, {
  'İLERLEME': 'PROGRESS', '⭐ İLERLEME': '⭐ PROGRESS', 'GÖREVLER': 'MISSIONS', 'BATTLE PASS': 'BATTLE PASS', 'BAŞARIMLAR': 'ACHIEVEMENTS', 'İSTATİSTİK': 'STATS', '📊 İSTATİSTİK': '📊 STATS',
  'SEVİYE': 'LEVEL', 'SEVİYE ATLADIN!': 'LEVEL UP!', 'GÜNLÜK GÖREVLER': 'DAILY MISSIONS', 'HAFTALIK GÖREVLER': 'WEEKLY MISSIONS', 'YENİLENMESİNE': 'RESETS IN', 'gün': 'd',
  'ÖDÜLÜ AL': 'CLAIM', '✓ ALINDI': '✓ CLAIMED', 'DEVAM EDİYOR': 'IN PROGRESS', 'Görevi değiştir (günde 1)': 'Reroll mission (once a day)',
  'Bugünkü değiştirme hakkını kullandın': 'You used today\'s reroll', '↻ ile bir görevi değiştirebilirsin (günde 1)': 'Use ↻ to reroll one mission (once a day)',
  'Görevler maç sonunda ilerler · ödül XP ve gems verir · günlükler gece yarısı, haftalıklar pazartesi yenilenir': 'Missions progress at match end · rewards give XP and gems · dailies reset at midnight, weeklies on Monday',
  "31 Ocak 2027'de biter": 'Ends on 31 January 2027', 'Sezon henüz başlamadı': 'The season has not started yet', 'Sezon bitti': 'The season is over', 'KADEME': 'TIER', 'TAMAMLANDI': 'COMPLETE',
  'Battle Pass ücretsiz: maçlardan ve görevlerden kazandığın XP kademeleri açar (kademe başına 1.000 XP) · 20, 30 ve 40. kademedeki skinler yalnızca burada': 'The Battle Pass is free: XP from matches and missions unlocks tiers (1,000 XP per tier) · the skins at tiers 20, 30 and 40 are only here',
  'AL': 'CLAIM', 'AÇILDI': 'UNLOCKED', 'TÜMÜ': 'ALL', 'BAŞARIM AÇILDI': 'ACHIEVEMENT UNLOCKED', 'GALİBİYET': 'WIN RATE', 'KAFADAN': 'HEADSHOTS', 'OYUN SÜRESİ': 'PLAYTIME', 'FAVORİ SİLAH': 'FAVOURITE WEAPON',
  'MODLARA GÖRE': 'BY MODE', 'MOD': 'MODE', 'MAÇ GEÇMİŞİ · SON 30': 'MATCH HISTORY · LAST 30', 'Henüz maç yok — bir maç bitir, burada görünsün.': 'No matches yet — finish a match and it shows up here.',
  'ÖLÜM': 'DEATHS', 'ASİST': 'ASSISTS', 'sa': 'h', 'dk': 'min', 'GÖREV TAMAMLANDI': 'MISSION COMPLETE', 'Görev değiştirildi': 'Mission rerolled', 'XP daha gerekli': 'more XP needed', 'kademe ödülü alındı': 'tier rewards claimed',
  'YENİ KART': 'NEW CARD', 'YENİ UNVAN': 'NEW TITLE', 'YENİ SPREY': 'NEW SPRAY', 'Ödüller İLERLEME ekranında': 'Claim rewards in PROGRESS', 'SİLAH SKİNİ': 'WEAPON SKIN', 'KARAKTER SKİNİ': 'CHARACTER SKIN',
  'ÖLDÜRME EFEKTİ': 'KILL EFFECT', 'Seviye, görevler, battle pass, başarımlar, istatistik': 'Level, missions, battle pass, achievements, stats'
});
EN_RULES.push([/^(\d+) gün kaldı$/, '$1 days left'], [/^TÜMÜNÜ AL \((\d+)\)$/, 'CLAIM ALL ($1)']);
try { _EN_RE = null; _EN_CACHE.clear(); } catch (e) { }
