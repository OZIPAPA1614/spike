/* =====================================================================
   08n · DERECELİ ARAYÜZÜ (mantık 02n, maç 06e)
   · Rozetler kodla çizilir (her lig ayrı biçim / renk, küme noktaları; yerleştirmede "?"): tuvalde önbellekli 64 px tuval,
     DOM'da önbellekli data URL. Lobi, klasik skor tablosu, "seni öldüren" kartı, MVP kartı, maç sonu tablosu, profil kartı.
   · Lobi: host'un DERECELİ anahtarı (yalnızca klasik), kilitli kurallar, DERECELİ bandı (2 insandan azsa uyarı).
     Açık sunucu: "Dereceli oda ara". Maçta üst çubukta DERECELİ etiketi, skor tablosu başlığı.
   · ESC menüsü: dereceli maçta OYUNDAN ÇIK iki kez onaylanır. Maç sonu (#endRk): ±RP, küme çubuğu, TERFİ! / KÜME DÜŞTÜN,
     yerleştirme ilerlemesi.
   · İLERLEME → DERECELİ sekmesi: derece kartı (rozet, RP, G / M, sezonun ve önceki sezonların en yükseği, son 10 maç) +
     sıralama: ARKADAŞLAR (arkadaşların users/<uid>/p/sm özeti) ve GENEL (lb, kural eklenince açılır), DERECE / SEVİYE sırası.
   ===================================================================== */
const RKB = { cv: {}, url: {} }, RKE = { id: null, done: null, t: [] };
RK.v = 'fr'; RK.so = 'r'; RK.frT = 0;

/* ---------------- ROZET ---------------- */
function rkPath(g, t) {
  g.beginPath();
  const P = a => { a.forEach((q, k) => k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); };
  const star = (n, r1, r2) => { const a = []; for (let k = 0; k < n * 2; k++) { const r = k % 2 ? r2 : r1, an = -Math.PI / 2 + k * Math.PI / n; a.push([Math.cos(an) * r, Math.sin(an) * r]); } P(a); };
  const shield = top => { top(); g.lineTo(0.8, 0.12); g.quadraticCurveTo(0.76, 0.72, 0, 1); g.quadraticCurveTo(-0.76, 0.72, -0.8, 0.12); g.closePath(); };
  switch (t) {
    case 0: shield(() => { g.moveTo(-0.8, -0.84); g.lineTo(0.8, -0.84); }); break; // DEMİR: düz kalkan
    case 1: shield(() => { g.moveTo(-0.8, -0.86); g.lineTo(-0.28, -0.86); g.lineTo(0, -0.58); g.lineTo(0.28, -0.86); g.lineTo(0.8, -0.86); }); break; // BRONZ: çentikli kalkan
    case 2: { const a = []; for (let k = 0; k < 6; k++) { const an = -Math.PI / 2 + k * Math.PI / 3; a.push([Math.cos(an) * 0.98, Math.sin(an) * 0.98]); } P(a); break; } // GÜMÜŞ: altıgen
    case 3: star(12, 1, 0.8); break; // ALTIN: güneş
    case 4: P([[0, -1], [0.8, 0], [0, 1], [-0.8, 0]]); break; // PLATİN: eşkenar dörtgen
    case 5: P([[-0.55, -0.82], [0.55, -0.82], [0.98, -0.22], [0, 1], [-0.98, -0.22]]); break; // ELMAS: mücevher
    case 6: shield(() => { g.moveTo(-0.82, -0.42); g.lineTo(-0.82, -0.98); g.lineTo(-0.42, -0.68); g.lineTo(0, -1); g.lineTo(0.42, -0.68); g.lineTo(0.82, -0.98); g.lineTo(0.82, -0.42); }); break; // USTALAR: taçlı kalkan
    case 7: star(8, 1, 0.48); break; // NOVA: yıldız
    default: g.arc(0, 0, 0.9, 0, TAU); // yerleştirme
  }
}
function rkPaint(g, S, i) {
  const t = i < 0 ? -1 : rkTier(i), c = t < 0 ? ['#8a94a0', '#2c333c'] : RK_TIERS[t].c;
  g.save(); g.translate(S / 2, S / 2); g.scale(S * 0.46, S * 0.46); g.lineJoin = 'round';
  rkPath(g, t);
  const gr = g.createLinearGradient(0, -1, 0, 1); gr.addColorStop(0, c[0]); gr.addColorStop(1, c[1]);
  g.fillStyle = gr; g.fill(); g.lineWidth = 0.11; g.strokeStyle = 'rgba(0,0,0,0.7)'; g.stroke();
  g.save(); g.scale(0.72, 0.72); rkPath(g, t); g.lineWidth = 0.09; g.strokeStyle = 'rgba(255,255,255,0.5)'; g.stroke(); g.restore();
  g.fillStyle = '#fff'; g.strokeStyle = 'rgba(0,0,0,0.55)'; g.lineWidth = 0.05;
  const spark = (y, r) => { g.beginPath(); for (let k = 0; k < 8; k++) { const rr = k % 2 ? r * 0.32 : r, an = -Math.PI / 2 + k * Math.PI / 4; g[k ? 'lineTo' : 'moveTo'](Math.cos(an) * rr, y + Math.sin(an) * rr); } g.closePath(); g.fill(); g.stroke(); };
  if (t === 7) spark(0, 0.5);
  else if (t >= 0) {
    spark(-0.2, 0.3);
    const n = i % 3 + 1; // küme noktaları: I · II · III
    for (let k = 0; k < n; k++) { g.beginPath(); g.arc((k - (n - 1) / 2) * 0.3, 0.42, 0.11, 0, TAU); g.fill(); g.stroke(); }
  }
  g.restore();
  if (t < 0) { g.fillStyle = '#fff'; g.font = '900 ' + Math.round(S * 0.5) + 'px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', S / 2, S * 0.53); }
}
/* i: küme sırası (0–21) · −1: yerleştirme */
function rkBadgeCv(i) {
  i = i < 0 ? -1 : Math.min(RK_MIN.length - 1, i | 0);
  let c = RKB.cv[i]; if (c) return c;
  c = document.createElement('canvas'); c.width = c.height = 64; rkPaint(c.getContext('2d'), 64, i);
  return (RKB.cv[i] = c);
}
function rkBadgeUrl(i) { i = i < 0 ? -1 : i | 0; return RKB.url[i] || (RKB.url[i] = rkBadgeCv(i).toDataURL()); }
/* tuval (HUD): oyuncunun derece rozeti → genişlik (derecesi yoksa 0) */
function rkBadge(x, cy, p, h) { if (!p || p.isBot || p.prq !== 0 || p.prk === undefined) return 0; ctx.drawImage(rkBadgeCv(rkDiv(p.prk)), x, cy - h / 2, h, h); return h + 2; }
function rkImg(p) { if (!p || p.isBot || p.prq !== 0 || p.prk === undefined) return ''; const i = rkDiv(p.prk); return '<img class="rkb" src="' + rkBadgeUrl(i) + '" alt="" title="' + esc(rkName(i)) + '">'; }
function rkSelfDiv() { const R = rkData(); return R.q ? -1 : rkDiv(R.r); }
/* maçta üst çubuk: DERECELİ etiketi */
function rkTopTag(cx, y) {
  ctx.font = 'bold 10px ' + FONT; const w = ctx.measureText(tl('DERECELİ')).width + 30, x = cx - w / 2;
  panel(x, y, w, 16, 0.9); ctx.fillStyle = '#ffe27a'; ctx.fillRect(x, y + 15, w, 1);
  ctx.drawImage(rkBadgeCv(9), x + 3, y + 1, 14, 14);
  txt('DERECELİ', x + 19, y + 8.5, 10, '#ffe27a');
}

/* ---------------- LOBİ ---------------- */
function rkLobbyUi(L, host) {
  const row = $('lbRkRow'); if (!row) return;
  const bomb = modeOf(L.cfg.mode) === 'bomb', on = !!(L.cfg.rk && bomb);
  row.style.display = bomb ? '' : 'none';
  $('lbRk').checked = on; $('lbRk').disabled = !host;
  if (on) for (const id of ['lbRounds', 'lbBan', 'lbDiff', 'lbFill']) $(id).disabled = true; // kurallar sabit
  const bar = $('lbRkBar'), n = L.players.filter(p => !p.bot).length;
  bar.classList.toggle('hidden', !on);
  if (on) bar.innerHTML = '<b><img src="' + rkBadgeUrl(9) + '" alt=""> <span>DERECELİ MAÇ</span></b><span>20 raunt · ajan yasaklama · zor botlar · takımlar puana göre dengelenir · çıkan yenilgi sayılır</span>' +
    (n < 2 ? '<em>En az 2 oyuncu gerekli — şu an başlarsa puansız (normal) maç olur</em>' : '');
  $('scr-lobby').classList.toggle('lbrk', on);
}

/* ---------------- ESC MENÜSÜ ---------------- */
function rkPauseUi() {
  const b = $('btnQuit'), s = $('quitSub'); if (!b || !s) return;
  const on = !!(G.running && S && rkMine() && S.phase !== 'over'), armed = on && performance.now() - RK.qArm < 5000, sig = on + '|' + armed;
  if (sig === RK.psig) return; RK.psig = sig;
  b.innerHTML = armed ? esc('EMİN MİSİN? ÇIK — YENİLGİ SAYILIR') : esc('OYUNDAN ÇIK') + ' <span class="kh">ENTER</span>';
  b.classList.toggle('rkwarn', armed);
  s.textContent = on ? (armed ? 'Onaylamak için tekrar bas' : 'Dereceli maçtan çıkarsan yenilgi sayılır') : 'Maçı bırakıp ana menüye dönersin';
  s.classList.toggle('rkwarn', on);
}

/* ---------------- MAÇ SONU ---------------- */
function rkEndClear() { for (const t of RKE.t) clearTimeout(t); RKE.t = []; RKE.id = null; RKE.done = null; const b = $('endRk'); if (b) { b.innerHTML = ''; b.className = 'hidden'; } }
function rkEndShow() {
  const b = $('endRk'); if (!b || !S || !S.cfg) return;
  if (S.cfg.rkx && !S.cfg.rkm) { b.className = 'rke rkx'; b.innerHTML = '<b>PUANSIZ MAÇ</b> <span>Dereceli için en az 2 oyuncu gerekliydi — puan değişmedi</span>'; return; }
  if (!rkOn() || !S.pmap[G.myId] || S.cfg.rkm.r[G.myId] === undefined) return;
  RKE.id = S.cfg.rkm.id; rkEndRender();
}
function rkEndRender() {
  const b = $('endRk'); if (!b || !RKE.id) return;
  const L = RK.last && RK.last.i === RKE.id ? RK.last : null;
  if (!L) { b.className = 'rke wait'; b.innerHTML = '<b>DERECELİ</b> <span>Sonuç bekleniyor…</span>'; return; }
  if (RKE.done === L) return; RKE.done = L;
  if (L.cancel) { b.className = 'rke rkx'; b.innerHTML = '<b>DERECELİ</b> <span>Maç iptal — puan değişmedi</span>'; return; }
  const R = rkData(), qt = R.qt || RK_PL, rp = '<b class="rkd ' + (L.c > 0 ? 'pos' : 'neg') + '">' + rkRP(L.c) + '</b>';
  const pl0 = L.q0 > 0, pl1 = L.q1 > 0, i0 = rkDiv(L.r0), i1 = rkDiv(L.r1), I1 = rkInfo(L.r1);
  if (pl1) { // yerleştirme sürüyor: rozet yok
    const done = qt - L.q1;
    b.className = 'rke';
    b.innerHTML = '<div class="rkeh"><img class="rkeb" src="' + rkBadgeUrl(-1) + '" alt=""><div class="rkem"><div class="rket"><span>YERLEŞTİRME</span> <b>' + done + '/' + qt + '</b> ' + rp + '</div>' +
      '<div class="rkpips">' + Array.from({ length: qt }, (_, k) => '<i class="' + (k < done ? 'on' : '') + '"></i>').join('') + '</div><small>Kümen yerleştirme maçları bitince belli olur</small></div></div>';
    return;
  }
  const placed = pl0 && !pl1, promo = !pl0 && i1 > i0, demo = !pl0 && i1 < i0, I0 = rkInfo(L.r0);
  const f0 = placed ? 0 : promo ? I0.f : demo ? I0.f : I0.f;
  b.className = 'rke';
  b.innerHTML = '<div class="rkeh"><img class="rkeb" id="rkeB" src="' + rkBadgeUrl(placed ? -1 : i0) + '" alt=""><div class="rkem"><div class="rket"><b id="rkeN"><span>' + (placed ? 'YERLEŞTİRME' : rkName(i0)) + '</span></b> ' + rp + '</div>' +
    '<div class="xpbar rkbar"><i id="rkeF" style="width:' + (f0 * 100).toFixed(1) + '%"></i></div><small id="rkeT"><b>' + L.r1 + '</b> RP' + (I1.hi ? ' · <span>sonraki</span>: <span>' + rkName(I1.i + 1) + '</span> (' + I1.hi + ')' : '') + '</small></div></div>' +
    '<div id="rkeBan" class="rkban hidden"></div>';
  const F = $('rkeF'), at = (ms, f) => RKE.t.push(setTimeout(f, ms)), fill = (pct, ms) => { F.style.transition = ms ? 'width ' + ms + 'ms ease-out' : 'none'; F.style.width = pct + '%'; };
  const swap = (ban, cls) => {
    const im = $('rkeB'); im.src = rkBadgeUrl(i1); im.classList.remove('pop'); void im.offsetWidth; im.classList.add('pop');
    $('rkeN').innerHTML = '<span>' + rkName(i1) + '</span>';
    const bn = $('rkeBan'); bn.className = 'rkban ' + cls; bn.innerHTML = '<span>' + ban + '</span>';
    try { AU.play(cls === 'dn' ? 'lose' : 'win'); } catch (e) { }
  };
  let t = 350;
  if (promo) { at(t, () => fill(100, 600)); t += 650; at(t, () => { fill(0, 0); swap('TERFİ!', 'up'); }); t += 80; }
  else if (demo) { at(t, () => fill(0, 600)); t += 650; at(t, () => { fill(100, 0); swap('KÜME DÜŞTÜN', 'dn'); }); t += 80; }
  else if (placed) { at(t, () => swap('YERLEŞTİRME TAMAMLANDI', 'up')); t += 80; }
  at(t, () => fill((I1.f * 100).toFixed(1), 700));
}

/* ---------------- PROFİL ---------------- */
function rkProfLine() {
  const el = $('prRk'); if (!el) return;
  const R = rkData(), pl = R.q > 0, i = rkDiv(R.r);
  el.innerHTML = '<img class="rkb" src="' + rkBadgeUrl(pl ? -1 : i) + '" alt="">' + (pl ? '<b><span>YERLEŞTİRME</span> ' + ((R.qt || RK_PL) - R.q) + '/' + (R.qt || RK_PL) + '</b>' : '<b><span>' + rkName(i) + '</span></b> · <span class="rkrp">' + R.r + ' RP</span>') +
    rkPeaks(R) + '<u>DERECELİ ›</u>';
}
function rkPeaks(R) { return R.hs.map(e => ' · <span class="rkpk"><b>S' + e[0] + '</b> <span>en yüksek</span>: <span>' + rkName(rkDiv(e[1])) + '</span></span>').join(''); }

/* ---------------- İLERLEME → DERECELİ ---------------- */
const RK_RES = { w: '✓', l: '✗', d: '=', a: '✗ ÇIKTI', k: '✗ ATILDI' };
function pgRk() {
  const R = rkData(), I = rkInfo(R.r), pl = R.q > 0, qt = R.qt || RK_PL, wr = R.w + R.l ? Math.round(R.w / (R.w + R.l) * 100) : 0;
  const st = (l, v) => '<div class="stc"><small>' + l + '</small><b>' + v + '</b></div>';
  let h = '<div class="rkcard"><img class="rkbig" src="' + rkBadgeUrl(pl ? -1 : I.i) + '" alt=""><div class="rkci"><small><span>SEZON</span> ' + R.s + ' · <span>DERECEN</span></small>' +
    (pl ? '<b class="rkcn"><span>YERLEŞTİRME</span> ' + (qt - R.q) + '/' + qt + '</b><div class="rkpips">' + Array.from({ length: qt }, (_, k) => '<i class="' + (k < qt - R.q ? 'on' : '') + '"></i>').join('') + '</div><i>Kümen yerleştirme maçları bitince belli olur</i>'
      : '<b class="rkcn"><span>' + I.n + '</span></b><div class="xpbar rkbar"><i style="width:' + (I.f * 100).toFixed(1) + '%"></i></div><i><b>' + R.r + '</b> RP' + (I.hi ? ' · <span>sonraki</span>: <span>' + I.next + '</span> (' + I.hi + ')' : '') + '</i>') +
    '</div><div class="rkcs">' + st('GALİBİYET / YENİLGİ', R.w + ' / ' + R.l) + st('KAZANMA ORANI', pgPct(wr)) + st('BU SEZON EN YÜKSEK', R.pk ? '<span>' + rkName(rkDiv(R.pk)) + '</span>' : '—') + st('MAÇ', fmtN(R.n)) + '</div></div>';
  if (R.hs.length) h += '<div class="note rkpast">' + rkPeaks(R).slice(3) + '</div>';
  h += '<div class="rkhl"><span class="rkhh">SON 10</span>' + (R.h.length ? R.h.map(e => '<span class="rkhc ' + (e.r === 'w' ? 'w' : e.r === 'd' ? 'd' : 'l') + '" title="' + pgDate(e.d) + '"><u>' + RK_RES[e.r] + '</u> <b>' + rkRP(e.c) + '</b></span>').join('') : '<span class="note">Henüz dereceli maç yok — çok oyunculu odada host DERECELİ\'yi açınca başlar</span>') + '</div>';
  const ch = (k, v, l) => '<button type="button" class="chip' + (RK[k] === v ? ' on' : '') + '" data-' + (k === 'v' ? 'rkv' : 'rks') + '="' + v + '">' + l + '</button>';
  h += '<div class="rklh"><div class="rkseg">' + ch('v', 'fr', 'ARKADAŞLAR') + ch('v', 'gl', 'GENEL') + '</div><div class="rkso"><span>SIRALA</span> ' + ch('so', 'r', 'DERECE') + ch('so', 'lv', 'SEVİYE') + '</div></div>' +
    '<div id="rkLb" class="rklb">' + rkLbHtml() + '</div>';
  return h;
}
function pgRkAfter() {
  if (!(FR.acc && ACC.uid)) return;
  if (RK.v === 'gl' && (LB.gs === null || LB.gs === 'err')) lbSession();
  if (RK.v === 'fr' && Date.now() - RK.frT > 20000) { RK.frT = Date.now(); Promise.resolve(FR.doSync()).then(rkLbUi, () => { }); }
}
function rkLbUi() { if (UI.screen === 'scr-prog' && PGUI.tab === 'rk' && $('rkLb')) $('rkLb').innerHTML = rkLbHtml(); }
function rkSort(L) {
  const rk = e => e.q === 0 ? 1 : 0;
  return L.sort(RK.so === 'lv' ? (a, b) => (b.lv | 0) - (a.lv | 0) || rk(b) - rk(a) || b.r - a.r : (a, b) => rk(b) - rk(a) || (rk(a) ? b.r - a.r : 0) || (b.lv | 0) - (a.lv | 0));
}
function rkRow(e, k) {
  const ok = e.q === 0, i = rkDiv(e.r);
  return '<div class="rkr' + (e.me ? ' me' : '') + (e.q === undefined ? ' nod' : '') + '"><span class="rkp">' + (k + 1) + '</span><img class="rkb" src="' + rkBadgeUrl(ok ? i : -1) + '" alt=""><span class="rknm" data-noi18n>' + esc(e.n) + '</span>' +
    '<span class="rktn">' + (e.q === undefined ? '—' : ok ? '<span>' + rkName(i) + '</span>' : '<span>YERLEŞTİRME</span>') + '</span><span class="rkrp">' + (ok ? e.r + ' RP' : '—') + '</span>' +
    '<span class="lvb sm">' + (e.lv || '–') + '</span><span class="rkwl">' + (e.w !== undefined ? e.w + '–' + e.l : '') + '</span></div>';
}
function rkLbHtml() {
  if (!(FR.acc && ACC.uid)) return '<div class="rklog"><span>Sıralama için hesabınla giriş yap</span><button type="button" class="primary" data-rkacc="1">HESAP AÇ / GİRİŞ YAP</button></div>';
  const head = '<div class="rkr rkhd"><span class="rkp">#</span><span></span><span class="rknm">OYUNCU</span><span class="rktn">DERECE</span><span class="rkrp">PUAN</span><span>SV</span><span class="rkwl">G–M</span></div>';
  if (RK.v === 'fr') {
    const me = Object.assign({ n: FR.nick || ACC.nick, me: 1 }, rkSummary());
    const L = rkSort([me].concat(FR.list.map(f => Object.assign({ n: f.nick, uid: f.uid }, f.sm || {}))));
    return head + L.map(rkRow).join('') + (FR.list.length ? '' : '<div class="note">Henüz arkadaşın yok — çok oyunculu lobide oyuncunun yanındaki + ARKADAŞ EKLE ile ekle</div>');
  }
  if (LB.gs === 'off') return '<div class="rkoff"><b>GENEL SIRALAMA YAKINDA</b><span>Tüm oyuncuların sıralaması çok yakında burada olacak</span></div>';
  if (LB.gs === 'err') return '<div class="rkoff"><b>Sıralamaya ulaşılamadı</b><button type="button" class="ghost" data-rkre="1">TEKRAR DENE</button></div>';
  if (LB.gs !== 'on') return '<div class="note">Yükleniyor…</div>';
  if (!LB.list.length) return '<div class="note">Listede henüz kimse yok — yerleştirme maçlarını bitiren ilk oyuncu sen ol</div>';
  const L = rkSort(LB.list.map(e => Object.assign({ q: 0, me: e.uid === ACC.uid ? 1 : 0 }, e)));
  return head + L.map(rkRow).join('') + '<div class="note">İlk 100 oyuncu (puana göre)</div>';
}
function rkTabClick(t) {
  const d = t.dataset;
  if (d.rkv) { RK.v = d.rkv; progRender(); return true; }
  if (d.rks) { RK.so = d.rks; progRender(); return true; }
  if (d.rkacc) { uiAccountOpen('up'); return true; }
  if (d.rkre) { lbSession(true); return true; }
  return false;
}

/* ---------------- KURULUM ---------------- */
function rkInit() {
  $('lbRk').onchange = () => {
    if (NET.mode !== 'host' || !NET.lobby) return;
    const c = NET.lobby.cfg; c.rk = $('lbRk').checked ? 1 : 0;
    if (c.rk) c.map = MAP_VOTE; // dereceli: harita varsayılan olarak oylamayla
    rkCfgFix(c); broadcastLobby(); try { PUB.beat(); } catch (e) { }
  };
  try { $('pubRk').checked = localStorage.getItem('spk_pubrk') === '1'; } catch (e) { }
  $('pubRk').onchange = () => { try { localStorage.setItem('spk_pubrk', $('pubRk').checked ? '1' : '0'); } catch (e) { } };
  $('prRk').onclick = () => progOpen('rk', 'scr-prof');
}

Object.assign(EN_EXACT, {
  'DERECELİ': 'RANKED', 'DERECELİ MAÇ': 'RANKED MATCH', 'YERLEŞTİRME': 'PLACEMENT', 'TERFİ!': 'PROMOTED!', 'KÜME DÜŞTÜN': 'DEMOTED', 'YERLEŞTİRME TAMAMLANDI': 'PLACEMENT COMPLETE',
  'PUANSIZ MAÇ': 'UNRANKED MATCH', 'Sonuç bekleniyor…': 'Waiting for the result…', 'sonraki': 'next', 'en yüksek': 'peak', 'DERECELİ ›': 'RANKED ›', 'SEZON': 'SEASON', 'DERECEN': 'YOUR RANK',
  'Kümen yerleştirme maçları bitince belli olur': 'Your rank is revealed after your placement matches', 'GALİBİYET / YENİLGİ': 'WINS / LOSSES', 'KAZANMA ORANI': 'WIN RATE',
  'BU SEZON EN YÜKSEK': 'SEASON PEAK', 'SON 10': 'LAST 10', '✗ ÇIKTI': '✗ LEFT', '✗ ATILDI': '✗ KICKED',
  "Henüz dereceli maç yok — çok oyunculu odada host DERECELİ'yi açınca başlar": 'No ranked matches yet — they start when the host turns on RANKED in a multiplayer room',
  'GENEL': 'GLOBAL', 'SIRALA': 'SORT', 'DERECE': 'RANK', 'OYUNCU': 'PLAYER', 'PUAN': 'RATING', 'SV': 'LV', 'G–M': 'W–L',
  'Sıralama için hesabınla giriş yap': 'Log in with your account to see the leaderboard', 'HESAP AÇ / GİRİŞ YAP': 'SIGN UP / LOG IN',
  'Henüz arkadaşın yok — çok oyunculu lobide oyuncunun yanındaki + ARKADAŞ EKLE ile ekle': 'No friends yet — add players with + ADD FRIEND next to their name in a multiplayer lobby',
  'GENEL SIRALAMA YAKINDA': 'GLOBAL LEADERBOARD COMING SOON', 'Tüm oyuncuların sıralaması çok yakında burada olacak': 'The ranking of all players will be here very soon',
  'Sıralamaya ulaşılamadı': 'Could not load the leaderboard', 'TEKRAR DENE': 'TRY AGAIN', 'Yükleniyor…': 'Loading…',
  'Listede henüz kimse yok — yerleştirme maçlarını bitiren ilk oyuncu sen ol': 'Nobody is on the list yet — be the first to finish your placement matches', 'İlk 100 oyuncu (puana göre)': 'Top 100 players (by rating)',
  '20 raunt · ajan yasaklama · zor botlar · takımlar puana göre dengelenir · çıkan yenilgi sayılır': '20 rounds · agent ban · hard bots · teams balanced by rating · leaving counts as a loss',
  'En az 2 oyuncu gerekli — şu an başlarsa puansız (normal) maç olur': 'At least 2 players needed — if it starts now it is a normal (unranked) match',
  '🏆 DERECELİ (puanlı maç · kurallar sabit: 20 raunt, ajan yasaklama, zor botlar)': '🏆 RANKED (rated match · fixed rules: 20 rounds, agent ban, hard bots)',
  '🏆 Dereceli oda ara': '🏆 Look for ranked rooms', 'EMİN MİSİN? ÇIK — YENİLGİ SAYILIR': 'SURE? LEAVE — COUNTS AS A LOSS', 'Onaylamak için tekrar bas': 'Press again to confirm',
  'Dereceli maçtan çıkarsan yenilgi sayılır': 'Leaving a ranked match counts as a loss', 'Maçı bırakıp ana menüye dönersin': 'You leave the match and return to the main menu',
  'Dereceli için en az 2 oyuncu gerekliydi — puan değişmedi': 'Ranked needs at least 2 players — rating unchanged', 'Puansız maç: dereceli için en az 2 oyuncu gerekli': 'Unranked match: ranked needs at least 2 players',
  'DERECELİ MAÇ — takımlar puana göre dengelendi': 'RANKED MATCH — teams balanced by rating', 'Dereceli maçta admin güçleri kapalı': 'Admin powers are off in ranked matches',
  'SKOR TABLOSU · DERECELİ': 'SCOREBOARD · RANKED'
});
Object.assign(EN_FRAG, { ' · Dereceli: ': ' · Ranked: ', ' · DERECELİ…': ' · RANKED…' });
EN_RULES.push([/^YERLEŞTİRME (\d)\/(\d)$/, 'PLACEMENT $1/$2']);
try { _EN_RE = null; _EN_CACHE.clear(); } catch (e) { }
