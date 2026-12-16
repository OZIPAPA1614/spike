/* =====================================================================
   02s · TAKAS (mantık): aynı lobideki giriş yapmış iki oyuncu arasında kozmetik eşya (silah / karakter kaplaması, öldürme efekti)
   · Mesajlar host üzerinden geçer ({t:'tr', to, k, i, …} → tkRelay): ask istek · yes / no yanıt · of teklif · cx karşının teklifindeki
     "bende zaten var" · ok onay (iki teklifin özeti h) · x iptal · out "eşyalarımı düştüm" · in "aldım".
   · İki taraf da AYNI özeti onaylayınca her taraf önce verdiği eşyayı kendi profilinden düşer (takılıysa çıkar, kayıt p: 1), sonra
     'out' gönderir; aldığı eşyayı yalnızca karşının 'out' bildirimi gelince ekler (p: 0) — eşya iki yerde birden olmaz.
     'in' gelmezse bildirim Firebase gelen kutusuna da yazılır (t 'tro'). Karşıdan ~2 dk bildirim gelmez ve gelen kutusu da boşsa
     eşyalar geri verilir (p: 2); bildirim sonradan gelirse takas yine tamamlanır.
   · Kayıt defteri SHOP.prof.td = [{ i kimlik, u uid, n ad, t zaman, g verilen, r alınan, p durum, a karşıya bildirildi }] (son 40);
     başka cihazın eski profili takas edilen eşyayı geri getirmesin diye bulut birleştirmesinde uygulanır (tkMerge).
   · Battle Pass eşyaları (bp) ve zaten sahip olunan eşya takas edilemez; iki taraf da en az 1, en çok 6 eşya koyar; seviye 3+.
   ===================================================================== */
const TK_MAX = 6, TK_LV = 3, TK_ASK = 30e3, TK_HOLD = 1500, TK_ACK = 6e3, TK_BACK = 120e3, TK_KEEP = 40;
const TK = { s: '', i: '', to: '', uid: '', n: '', init: 0, mine: [], his: [], hisX: [], okMe: '', okHis: '', chg: 0, t: 0, sent: {}, sy: 0, got: [] };
const TK_K = ['ask', 'yes', 'no', 'of', 'cx', 'ok', 'x', 'out', 'in'];

/* ---------- eşya ---------- */
function tkItem(key) { const m = /^(ws|cs|kf):([a-z0-9_]{1,8})$/i.exec(String(key)), it = m && SHOP_KIND[m[1]].map[m[2]]; return it && !it.bp ? { kind: m[1], id: m[2], it } : null; }
function tkList(a) { return Array.isArray(a) ? a.map(String).filter((k, i, A) => tkItem(k) && A.indexOf(k) === i).slice(0, TK_MAX) : []; }
function tkHas(key) { const x = tkItem(key); return !!x && SHOP.owns(x.kind, x.id); }
function tkMineAll(kind) { const p = SHOP.prof || SHOP.load(); return SHOP_KIND[kind].list.filter(it => !it.bp && p[kind].includes(it.id)).map(it => kind + ':' + it.id); }
function tkVal(L) { return L.reduce((a, k) => a + itemVal(tkItem(k).it), 0); }
function tkTake(p, L) { for (const k of L) { const x = tkItem(k); if (!x) continue; const K = SHOP_KIND[x.kind]; p[x.kind] = p[x.kind].filter(id => id !== x.id); if (p[K.eq] === x.id) p[K.eq] = ''; } }
function tkGive(p, L) { for (const k of L) { const x = tkItem(k); if (x && !p[x.kind].includes(x.id)) p[x.kind].push(x.id); } }

/* ---------- kayıt defteri (profil) ---------- */
function tkFix(p) {
  const L = Array.isArray(p.td) ? p.td : Object.values(p.td || {});
  p.td = L.filter(e => e && typeof e === 'object' && e.i).map(e => ({ i: String(e.i).slice(0, 16), u: String(e.u || '').slice(0, 40), n: String(e.n || '').slice(0, 16), t: +e.t || 0, g: tkList(e.g), r: tkList(e.r), p: clamp(e.p | 0, 0, 2), a: e.a ? 1 : 0 })).slice(-TK_KEEP);
  return p;
}
/* buluttan gelen / yerel profil birleşmesi: kazanan tarafta (W) olmayan takaslar uygulanır, durumlar eşitlenir */
function tkMerge(W, L) {
  let ch = false;
  for (const e of L.td || []) {
    const w = W.td.find(x => x.i === e.i);
    if (!w) { if (e.p !== 2) tkTake(W, e.g); if (e.p === 0) tkGive(W, e.r); W.td.push(Object.assign({}, e)); ch = true; continue; }
    if (w.p !== e.p && w.p !== 0) { // 1 bekliyor → 0 tamam / 2 geri verildi · 2 → 0 geç tamamlandı
      if (e.p === 0) { tkTake(W, w.g); tkGive(W, w.r); w.p = 0; ch = true; }
      else if (e.p === 2) { tkGive(W, w.g); w.p = 2; ch = true; }
    }
    if (e.a && !w.a) { w.a = 1; ch = true; }
  }
  if (ch) { W.td.sort((a, b) => a.t - b.t); W.td = W.td.slice(-TK_KEEP); }
  return ch;
}

/* ---------- kimle takas edilebilir ---------- */
function tkWhy(w) {
  if (!w || !w.uid || !FR.acc || !FR.uid) return 'Takas için iki oyuncunun da hesabıyla giriş yapmış olması gerekir';
  if (G.running || NET.mode === 'off' || NET.sel || NET.selOn || UI.screen !== 'scr-lobby') return 'Takas yalnızca lobide yapılır';
  const L = NET.lobby, p = L && L.players.find(q => q.id === w.id);
  if (!p || p.uid !== w.uid || w.uid === FR.uid || !L.players.some(q => q.id === G.myId)) return 'Takas yalnızca lobideki oyuncularla yapılır';
  if (progLevel() < TK_LV || ((p.cos && p.cos.lv) | 0) < TK_LV) return 'Takas için iki oyuncunun da seviye ' + TK_LV + ' olması gerekir';
  return '';
}

/* ---------- mesajlaşma ---------- */
function tkSend(o, to) {
  const m = Object.assign({ t: 'tr', to: to || TK.to, i: TK.i }, o);
  if (NET.mode === 'host') tkRelay(hostId(), m); else if (NET.mode === 'client') netSend(NET.conn, m);
}
function tkClean(d) {
  if (!d || !TK_K.includes(d.k)) return null;
  const o = { t: 'tr', k: d.k, i: String(d.i || '').slice(0, 16) };
  if (d.k === 'of') o.g = tkList(d.g); if (d.k === 'cx') o.x = tkList(d.x);
  if (d.k === 'ok' || d.k === 'out') o.h = String(d.h || '').slice(0, 160);
  if (d.k === 'no') o.w = String(d.w || '').slice(0, 12);
  return o.i ? o : null;
}
/* HOST: iki lobi oyuncusu arasında ilet (giriş yapmış olmalılar; saniyede en çok 20 mesaj) */
function tkRelay(from, d) {
  const L = NET.lobby, to = String((d && d.to) || '').slice(0, 12), m = tkClean(d); if (!L || !m || from === to) return;
  const P = L.players.find(p => p.id === from), Q = L.players.find(p => p.id === to), c = NET.conns[from], now = performance.now(); if (!P || !Q || !P.uid || !Q.uid) return;
  if (c) { if (now - (c._trT || 0) > 1000) { c._trT = now; c._trN = 0; } if (++c._trN > 20) return; }
  m.from = from;
  if (to === hostId()) tkRecv(m); else if (NET.conns[to]) netSend(NET.conns[to], m);
}
function tkRecv(m) {
  const d = tkClean(m), p = NET.lobby && NET.lobby.players.find(q => q.id === m.from); if (!d || !p || !p.uid) return;
  const same = TK.i === d.i && TK.to === p.id;
  switch (d.k) {
    case 'ask': {
      const w = { id: p.id, uid: p.uid, name: p.name };
      if (sfBlocked(w)) return; // engellenen: sessizce yok sayılır (02q)
      const why = TK.s && TK.s !== 'done' ? 'busy' : tkWhy(w) ? 'cant' : ''; if (why) { netTkNo(p.id, d.i, why); return; }
      tkReset(); Object.assign(TK, { s: 'in', i: d.i, to: p.id, uid: p.uid, n: p.name, init: 0, t: performance.now() }); tkUi(true); AU.play('buy'); break;
    }
    case 'no': if (same && TK.s === 'ask') { const n = TK.n; tkReset(); tkUi(); uiToast(d.w === 'busy' ? n + ' şu an başka bir takasta' : d.w === 'cant' ? n + ' şu an takas yapamıyor' : n + ' takas isteğini reddetti', true); } break;
    case 'yes': if (same && TK.s === 'ask') tkOpen(); break;
    case 'x': if (same && (TK.s === 'in' || TK.s === 'open')) { const n = TK.n; tkReset(); tkUi(); uiToast(n + ' takası iptal etti', true); } break;
    case 'of': if (same && TK.s === 'open') { tkStale(); TK.his = d.g; TK.okMe = TK.okHis = ''; TK.hisX = TK.hisX.filter(k => TK.mine.includes(k)); TK.chg = performance.now(); tkSend({ k: 'cx', x: TK.his.filter(tkHas) }); tkUi(); } break;
    case 'cx': if (same && TK.s === 'open') { TK.hisX = d.x; tkUi(); } break;
    case 'ok': if (same && TK.s === 'open') { TK.okHis = d.h; tkTry(); tkUi(); } break;
    case 'out': tkOut(d.i, d.h, p.uid); break;
    case 'in': { const e = SHOP.prof.td.find(x => x.i === d.i && x.u === p.uid); if (e && !e.a) { e.a = 1; SHOP.bump(); } break; }
  }
}
function netTkNo(to, i, w) { const o = TK.i; TK.i = i; tkSend({ k: 'no', w }, to); TK.i = o; }

/* ---------- akış ---------- */
/* onay yoldayken bozulan teklif: karşı tarafın 'out' bildirimi 60 sn içinde gelirse yine geçerli */
function tkStale() { const now = performance.now(); for (const k in TK.sent) if (TK.sent[k].i === TK.i && !TK.sent[k].x) TK.sent[k].x = now; }
function tkReset() { tkStale(); Object.assign(TK, { s: '', i: '', to: '', uid: '', n: '', init: 0, mine: [], his: [], hisX: [], okMe: '', okHis: '', chg: 0, got: [] }); }
function tkAsk(w) {
  const why = TK.s && TK.s !== 'done' ? 'Zaten bir takas sürüyor' : tkWhy(w); if (why) { uiToast(why, true); return false; }
  tkReset(); Object.assign(TK, { s: 'ask', i: rjNewId(10), to: w.id, uid: w.uid, n: w.name, init: 1, t: performance.now() });
  tkSend({ k: 'ask' }); tkUi(true); return true;
}
function tkAnswer(ok) { if (TK.s !== 'in') return; if (ok) { tkSend({ k: 'yes' }); tkOpen(); } else { tkSend({ k: 'no', w: '' }); tkReset(); tkUi(); } }
function tkOpen() { TK.s = 'open'; TK.chg = performance.now(); tkUi(true); }
/* vazgeç: eşyalar düşüldükten sonra iptal yok */
function tkCancel() { if (TK.s === 'ask' || TK.s === 'in' || TK.s === 'open') tkSend({ k: 'x' }); if (TK.s === 'wait') return; tkReset(); tkUi(); }
function tkToggle(key) {
  if (TK.s !== 'open' || !tkHas(key)) return false;
  const on = TK.mine.includes(key); if (!on && TK.mine.length >= TK_MAX) { uiToast('En fazla ' + TK_MAX + ' eşya', true); return false; }
  TK.mine = on ? TK.mine.filter(k => k !== key) : TK.mine.concat([key]); TK.okMe = TK.okHis = ''; TK.chg = performance.now(); tkStale();
  TK.hisX = TK.hisX.filter(k => TK.mine.includes(k));
  tkSend({ k: 'of', g: TK.mine }); tkUi(); return true;
}
/* iki teklifin özeti (başlatanın teklifi önce) */
function tkHash() { const a = TK.mine.slice().sort().join(), b = TK.his.slice().sort().join(); return TK.init ? a + '|' + b : b + '|' + a; }
/* onaya engel ('' = onaylanabilir) */
function tkBlock() {
  if (TK.s !== 'open') return '-';
  if (!TK.mine.length || !TK.his.length) return 'İki taraf da en az bir eşya koymalı';
  if (TK.his.some(tkHas)) return 'Karşı tarafın koyduğu eşyalardan biri sende zaten var';
  if (TK.hisX.length) return 'Koyduğun eşyalardan biri karşı tarafta zaten var';
  if (!TK.mine.every(tkHas)) return 'Koyduğun eşya artık sende değil';
  if (performance.now() - TK.chg < TK_HOLD) return 'Teklif değişti — kontrol et…';
  return '';
}
function tkOk() {
  if (tkBlock()) return false;
  TK.okMe = tkHash(); TK.sent[TK.i + TK.okMe] = { i: TK.i, u: TK.uid, n: TK.n, g: TK.mine.slice(), r: TK.his.slice(), me: FR.uid };
  tkSend({ k: 'ok', h: TK.okMe }); tkTry(); tkUi(); return true;
}
function tkTry() { if (TK.s === 'open' && TK.okMe && TK.okMe === tkHash() && TK.okHis === TK.okMe) tkCommit(TK.sent[TK.i + TK.okMe], TK.okMe); }
/* 1. adım: verdiklerimi düş, kaydet, bildir */
function tkCommit(sn, h) {
  const p = SHOP.prof; if (!sn || sn.me !== FR.uid || p.td.some(e => e.i === sn.i)) return false;
  if (!sn.g.every(tkHas) || sn.r.some(tkHas)) { if (TK.i === sn.i && TK.s === 'open') { tkSend({ k: 'x' }); tkReset(); tkUi(); uiToast('Takas iptal edildi', true); } return false; }
  tkTake(p, sn.g); p.td.push({ i: sn.i, u: sn.u, n: sn.n, t: Date.now(), g: sn.g, r: sn.r, p: 1, a: 0 }); p.td = p.td.slice(-TK_KEEP); SHOP.bump();
  if (TK.i === sn.i) { TK.s = 'wait'; tkUi(); }
  const to = TK.i === sn.i ? TK.to : ((NET.lobby && NET.lobby.players.find(q => q.uid === sn.u)) || {}).id;
  if (to && NET.mode !== 'off') { const o = TK.i; TK.i = sn.i; tkSend({ k: 'out', h }, to); TK.i = o; }
  return true;
}
/* 2. adım: karşı taraf eşyalarını düştü → aldıklarımı ekle */
function tkOut(i, h, uid) {
  const p = SHOP.prof; let e = p.td.find(x => x.i === i && x.u === uid);
  if (!e) { const sn = TK.sent[i + h]; if (!sn || sn.u !== uid || (sn.x && performance.now() - sn.x > 60e3) || !tkCommit(sn, h)) return false; e = p.td.find(x => x.i === i); } // onayım yoldayken teklif değişmiş / pencere kapanmış olabilir
  if (e.p !== 0) { if (e.p === 2) tkTake(p, e.g); tkGive(p, e.r); e.p = 0; SHOP.bump(); tkDone(e); }
  const q = NET.lobby && NET.lobby.players.find(x => x.uid === uid); if (q && NET.mode !== 'off') { const o = TK.i; TK.i = i; tkSend({ k: 'in' }, q.id); TK.i = o; }
  return true;
}
function tkDone(e) {
  if (TK.i === e.i) { TK.s = 'done'; TK.got = e.r.slice(); tkUi(true); }
  uiToast('TAKAS TAMAM: ' + e.r.map(k => tl(tkItem(k).it.n)).join(', ')); AU.play('buy');
  if (NET.mode === 'client' && !G.running) netSend(NET.conn, { t: 'cos', cos: SHOP.cos() }); // takılı eşya çıktıysa lobide de görünsün
  else if (NET.mode === 'host' && NET.lobby && !NET.lobby.inGame) { const hp = NET.lobby.players.find(q => q.id === hostId()); if (hp) { hp.cos = SHOP.cos(); broadcastLobby(); } }
}
/* gelen kutusu: karşı tarafın bildirimi (bağlantı koptuysa) */
function tkInbox(from, m) { tkOut(String(m.i || '').slice(0, 16), String(m.h || '').slice(0, 160), from); }
/* saniyede bir: istek süresi, lobiden çıkan / başlayan maç, bildirimi gecikenler, geri verme */
function tkTick() {
  const now = performance.now();
  if (TK.s === 'ask' && now - TK.t > TK_ASK) { const n = TK.n; tkSend({ k: 'x' }); tkReset(); tkUi(); uiToast(n + ' takas isteğine yanıt vermedi', true); }
  else if (TK.s === 'ask' || TK.s === 'in' || TK.s === 'open') {
    const p = NET.mode !== 'off' && NET.lobby && NET.lobby.players.find(q => q.id === TK.to && q.uid === TK.uid);
    if (!p || G.running || UI.screen !== 'scr-lobby' || NET.sel || NET.selOn) { if (p) tkSend({ k: 'x' }); tkReset(); tkUi(); uiToast('Takas iptal edildi', true); } else if (TK.s === 'open') tkUi();
  }
  if (!FR.acc || !SHOP.prof || SHOP.key !== 'spk_prof_' + FR.uid) return;
  for (const e of SHOP.prof.td) {
    const age = Date.now() - e.t;
    if (!e.a && e.p !== 2 && age > TK_ACK && !TK.busy) { // 'in' gelmedi: gelen kutusuna bırak
      TK.busy = 1; const uid = FR.uid, h = tkEntryHash(e);
      ACC.db('PUT', 'users/' + e.u + '/inbox/' + uid, { t: 'tro', i: e.i, h, nick: FR.nick, ts: { '.sv': 'timestamp' } })
        .then(() => { const q = SHOP.prof.td.find(x => x.i === e.i); if (q && FR.uid === uid && !q.a) { q.a = 1; SHOP.bump(); } }).catch(() => { }).finally(() => { setTimeout(() => { TK.busy = 0; }, 5000); });
    }
    if (e.p === 1 && age > TK_BACK && TK.sy > e.t + TK_BACK) { // karşı taraf hiç düşmedi: geri ver
      tkGive(SHOP.prof, e.g); e.p = 2; SHOP.bump(); if (TK.i === e.i) tkReset(); tkUi(); uiToast('Takas tamamlanamadı — eşyaların geri verildi', true);
    }
  }
}
/* kayıttan özet: başlatan bilinmez, karşı taraf iki sırayı da dener */
function tkEntryHash(e) { for (const k in TK.sent) if (TK.sent[k].i === e.i) return k.slice(e.i.length); return ''; }
setInterval(tkTick, 1000);
