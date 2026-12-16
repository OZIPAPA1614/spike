/* =====================================================================
   02q · OYUNCU GÜVENLİĞİ (mantık; arayüz 08r)
   · OTURUMLUK SESSİZE ALMA: bir oyuncunun sesi (SF.m[anahtar].v) ve / veya yazıları (.c) yalnızca bu
     cihazda, sayfa açık kaldıkça gizlenir (02d VC.play / gainFor, 07c 'chat' olayı, lobi sohbeti).
   · ENGELLE (kalıcı): `spk_block` + profil `bl` (bulut): {u uid ya da '', n ad, t zaman, x 1 = engel kaldırıldı}.
     Hesaplı oyuncu uid ile, misafir adıyla tanınır. Engellenenin sesi / yazısı / telsizi gizlenir, arkadaşlık ve
     katılma istekleri yok sayılır (02f). İki cihazın listesi birleşir: aynı oyuncuda son değişiklik geçerlidir.
   · ŞİKAYET: Firebase rep/<kimlik> = {by, u, n, r, m, c, t}. Aynı oyuncu maç başına 1, saatte en fazla 5.
     Yazılamazsa (kural yok / internet yok) `spk_rep` kuyruğunda bekler, sonra yeniden denenir. Okuma: yalnızca OZN (08b).
   · KÜFÜR FİLTRESİ (TR + EN): metin karakter karakter sadeleştirilir (küçük harf, 4→a 3→e 1→i 0→o $→s @→a),
     tekrarlanan harfler ve araya konan nokta / boşluk yakalanır, eşleşen kelime *** olur. Gösterilirken
     uygulanır (asıl metin değişmez). Ayar PREF.pf (`spk_pf`, varsayılan açık). Yeni kullanıcı adlarında hep açık.
   ===================================================================== */
const SF = { m: {}, bl: [], log: {}, rep: { h: [], d: {}, q: [] }, busy: false, cache: new Map() };
const SF_MAX = 100, SF_REASONS = ['hile', 'kufur', 'bozma', 'ad'];
const SF_RN = { hile: 'HİLE', kufur: 'KÜFÜR / HAKARET', bozma: 'OYUNU BOZMA', ad: 'UYGUNSUZ AD' };

/* ---------------- KİMLİK ---------------- */
function sfNorm(n) { return String(n || '').replace(/ \(BOT\)$/, '').trim().toLocaleLowerCase('tr-TR'); }
function sfKey(w) { return w.uid ? 'u:' + w.uid : 'n:' + sfNorm(w.name); }
/* oyun / lobi kimliği → {id, uid, name} */
function sfWho(id) {
  let p = G.running && S && S.pmap ? S.pmap[id] : null;
  if (!p && NET.lobby) p = (NET.lobby.players || []).find(q => q.id === id) || (NET.lobby.specs || []).find(q => q.id === id);
  if (!p && G.running && typeof specList === 'function') p = specList().find(q => q.id === id);
  if (!p) return null;
  let uid = p.uid || '';
  if (!uid && NET.lobby) { const q = (NET.lobby.players || []).concat(NET.lobby.specs || []).find(x => x.id === id); if (q && q.uid) uid = q.uid; }
  return { id, uid, name: String(p.name || '').replace(/ \(BOT\)$/, '') };
}

/* ---------------- ENGEL LİSTESİ ---------------- */
function sfListClean(a) {
  if (!Array.isArray(a)) return [];
  const M = new Map(), old = Date.now() - 60 * 864e5;
  for (const e of a) {
    if (!e || typeof e !== 'object') continue;
    const o = { u: String(e.u || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 40), n: String(e.n || '').slice(0, 16), t: Math.max(0, Math.floor(+e.t || 0)) };
    if (!o.u && !o.n) continue;
    if (e.x) { if (o.t < old) continue; o.x = 1; } // kaldırılmış engel 60 gün hatırlanır (diğer cihaz geri getirmesin)
    const k = sfKey({ uid: o.u, name: o.n }), c = M.get(k);
    if (!c || o.t > c.t || (o.t === c.t && o.x && !c.x)) M.set(k, o);
  }
  return [...M.values()].sort((p, q) => q.t - p.t || (p.u + p.n < q.u + q.n ? -1 : 1)).slice(0, SF_MAX);
}
function sfLoad() {
  const J = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  SF.bl = sfListClean(J('spk_block'));
  const r = J('spk_rep') || {}, now = Date.now();
  SF.rep.h = Array.isArray(r.h) ? r.h.filter(t => now - t < 3600e3 && t <= now) : [];
  SF.rep.d = r.d && typeof r.d === 'object' ? r.d : {};
  for (const k in SF.rep.d) if (now - SF.rep.d[k] > 2 * 864e5) delete SF.rep.d[k];
  SF.rep.q = Array.isArray(r.q) ? r.q.filter(x => x && x.id && x.r && now - (x.at || 0) < 30 * 864e5).slice(-20) : [];
}
function sfSave() { try { localStorage.setItem('spk_block', JSON.stringify(SF.bl)); } catch (e) { } }
function sfRepSave() { try { localStorage.setItem('spk_rep', JSON.stringify(SF.rep)); } catch (e) { } }
function sfBlockList() { return SF.bl.filter(e => !e.x); }
function sfBlocked(w) {
  if (!w || !SF.bl.length) return false;
  const nn = sfNorm(w.name);
  return SF.bl.some(e => !e.x && (e.u ? (w.uid ? e.u === w.uid : nn && sfNorm(e.n) === nn) : (!w.uid && nn && sfNorm(e.n) === nn)));
}
function sfUidBlocked(uid) { return !!uid && SF.bl.some(e => !e.x && e.u === uid); }
function sfSetBlock(w, on) {
  const e = { u: w.uid || '', n: String(w.name || '').slice(0, 16), t: Date.now() }; if (!on) e.x = 1;
  const same = q => sfKey({ uid: q.u, name: q.n }) === sfKey(w) || (!on && !w.uid && q.u && sfNorm(q.n) === sfNorm(w.name)); // adıyla eşleşen hesaplı engel de kalkar
  SF.bl = sfListClean([e].concat(SF.bl.map(q => same(q) && !on ? Object.assign({}, q, { x: 1, t: e.t }) : q).filter(q => !same(q) || !on)));
  sfSave();
  if (on && w.uid && FR.acc) { // arkadaşsa çıkar, bekleyen isteklerini sil
    if (FR.isFriend(w.uid)) FR.remove(w.uid);
    FR.reqOut = FR.reqOut.filter(r => r.uid !== w.uid);
    if (FR.reqIn.some(r => r.uid === w.uid)) { FR.reqIn = FR.reqIn.filter(r => r.uid !== w.uid); ACC.inboxDel(w.uid).catch(() => { }); }
    FR.pops = FR.pops.filter((p, i) => i === 0 || p.uid !== w.uid); if (FR.pops[0] && FR.pops[0].uid === w.uid) uiFriendPopAnswer(null);
    FR.save(); uiFriendsChanged();
  }
  try { if (SHOP.prof) { SHOP.prof.bl = SF.bl.slice(); SHOP.bump(); } } catch (x) { } // hesapta buluta da gider
}
/* bulut birleştirme (02h SHOP.cloud): W kazanan profil, cp buluttaki; dönen true → buluta yazılmalı */
function sfMerge(W, L, cp) {
  const s = a => JSON.stringify(a || []), cs = s(cp.bl), ws = s(W.bl), M = sfListClean([].concat(SF.bl, W.bl || [], L.bl || []));
  W.bl = M; SF.bl = M.slice(); sfSave();
  return s(M) !== cs || s(M) !== ws;
}

/* ---------------- OTURUMLUK SESSİZ ---------------- */
function sfMuted(w, k) { const m = w && SF.m[sfKey(w)]; return !!(m && m[k]); }
function sfSetMute(w, k, on) { const key = sfKey(w), m = SF.m[key] || (SF.m[key] = {}); if (on) m[k] = 1; else delete m[k]; if (!m.v && !m.c) delete SF.m[key]; }
function sfAny() { if (SF.bl.length) return true; for (const k in SF.m) return true; return false; }
function sfVoiceOff(id) { if (id === G.myId || !sfAny()) return false; const w = sfWho(id); return !!w && (sfMuted(w, 'v') || sfBlocked(w)); }
/* radio: telsiz (hazır cümle) yalnızca engellenince gizlenir */
function sfChatOff(id, radio) { if (id === G.myId || !sfAny()) return false; const w = sfWho(id); return !!w && ((!radio && sfMuted(w, 'c')) || sfBlocked(w)); }

/* ---------------- ŞİKAYET ---------------- */
/* her yazanın son satırları (şikayete eklenir) */
function sfLog(id, text) {
  const w = sfWho(id); if (!w || !text) return;
  const k = sfKey(w), a = SF.log[k] || (SF.log[k] = []); a.push(String(text).slice(0, 120)); if (a.length > 8) a.shift();
}
function sfMatchId() { return ((G.running && S && S.cfg && S.cfg.mid) || (NET.lobby && NET.lobby.mid) || '') + '|' + (NET.code || (NET.lobby && NET.lobby.code) || 'sp'); }
/* 'ok' | 'acc' hesap gerekli | 'dup' bu maçta zaten | 'lim' saatlik sınır */
function sfReport(w, reason) {
  if (!SF_REASONS.includes(reason) || !w) return 'bad';
  if (!(FR.acc && ACC.uid)) return 'acc';
  const now = Date.now(), R = SF.rep, dk = sfMatchId() + '|' + sfKey(w);
  R.h = R.h.filter(t => now - t < 3600e3);
  if (R.d[dk]) return 'dup';
  if (R.h.length >= 5) return 'lim';
  const d = new Date(now), p2 = n => String(n).padStart(2, '0');
  const m = [(NET.code || (NET.lobby && NET.lobby.code) || ''), G.running && S ? (S.cfg.mode || 'bomb') : 'lobi', p2(d.getUTCDate()) + '.' + p2(d.getUTCMonth() + 1) + ' ' + p2(d.getUTCHours()) + ':' + p2(d.getUTCMinutes()) + 'Z'].join(' · ').slice(0, 40);
  const rec = { by: ACC.uid, u: w.uid || '', n: String(w.name || '').slice(0, 16) || '?', r: reason, m, c: (SF.log[sfKey(w)] || []).join('\n').slice(0, 1000) };
  R.h.push(now); R.d[dk] = now;
  R.q.push({ id: now.toString(36) + Math.random().toString(36).slice(2, 10), r: rec, at: now }); if (R.q.length > 20) R.q.shift();
  sfRepSave();
  return 'ok';
}
/* kuyruktaki şikayetleri yaz; dönen: kalan (bu hesaba ait) kayıt sayısı */
async function sfFlush() {
  const mine = () => SF.rep.q.filter(x => x.r.by === ACC.uid);
  if (SF.busy || !(FR.acc && ACC.uid) || !SF.rep.q.length) return mine().length;
  SF.busy = true;
  try {
    for (const x of mine()) {
      await ACC.db('PUT', 'rep/' + x.id, Object.assign({}, x.r, { t: { '.sv': 'timestamp' } }));
      SF.rep.q = SF.rep.q.filter(y => y !== x); sfRepSave();
    }
  } catch (e) { } // izin yok (kural henüz eklenmedi) / internet yok: kuyrukta kalır
  SF.busy = false;
  return mine().length;
}
setInterval(() => { if (SF.rep.q.length && !document.hidden) sfFlush(); }, 120e3);

/* ---------------- KÜFÜR FİLTRESİ ---------------- */
const SF_LEET = { '4': 'a', '3': 'e', '1': 'i', '0': 'o', '$': 's', '@': 'a' };
/* kalıplar: her harf tekrarlanabilir; i = i / ı, İ = yalnızca i, ^ = kelime başı (sonrası ek olabilir),
   = kelimenin tamamı, * = kelimenin içinde de. Çift harf (nigger) en az iki kez yazılmalı. (?!…) istisna (ör. göt ama götür değil) */
const SF_WORDS = [
  // Türkçe
  '=amk', '=amq', '=aq', '=amına', '^amınak', '^amınas', '^amınıs', '^amını', '^amınd', '^aminak(?:o|u)', '^amina ko(?:y|r)', '^amcık', '^amcığ', '^amcig', '=oç', '^oçl', '^oros[pb]', '^orusp', '^orsp', '*orospu', '*oruspu',
  '^piç', '^yarak', '^yara[ğg][iıa]', '^yarra[kğg]', '^dalyarak', '^göt(?!ür|ur|eb)', '^gotver', '^gotlek', '^gotun', '^ibne', '^ipne', '^pezeven', '^gavat', '^kahpe', '^kahbe', '^kaltak', '^puşt', '^taşak', '^tassak', '^yavşak',
  '^şerefsiz', '^serefsiz', '^fahişe', '^kevaşe', '^godoş', '=sİk', '^sİkİk', '^sİkİş', '^sİkİm', '^sİkİyİ', '^sikem', '^siker', '^sikey', '^sİkece', '^sİkti', '^siktir', '*sikeyim', '*sikerim', '^sktir', '=sktr', '^hasiktir', '^hassiktir', '^hasktir',
  '^sıç(?!ra|an)', '=bok', '^boktan', '^bokyedi',
  // English
  '*fuck', '=fck', '=fuk', '^shit(?!ak)', '*bullshit', '^bitch', '*sonofabitch', '^cunt', '=dick', '=dicks', '^dickhead', '=cock', '=cocks', '^cocksuck', '^puss[yi](?!cat|foot)', '^whore', '^slut', '^bastard', '^retard', '^asshole', '^arsehole',
  '^nigger', '^nigga', '^faggot', '=fag', '=fags', '^wanker', '^twat', '^motherf', '^jerkoff'
];
const SF_L = 'a-zçğışöüâîû0-9';
let _SF_RE = null; // [kelime başında, her yerde] (geriye bakış kullanılmaz: eski iPhone Safari desteklemez)
function sfRe() {
  if (_SF_RE) return _SF_RE;
  const sep = '[._\\-*\'`~|,·]?', gap = '[\\s._\\-*\'`~|,·/]{1,3}', A = [], B = [];
  for (const w of SF_WORDS) {
    const k = w[0]; let b = w.slice(1), tail = ''; const q = b.indexOf('(?'); if (q >= 0) { tail = b.slice(q); b = b.slice(0, q); }
    const L = []; // [harf sınıfı, tekrar]
    for (let i = 0; i < b.length; i++) {
      let c = b[i];
      if (c === '[') { const j = b.indexOf(']', i); c = b.slice(i, j + 1); i = j; }
      else if (c === 'i') c = '[iı]'; else if (c === 'İ') c = 'i';
      if (L.length && L[L.length - 1][0] === c) L[L.length - 1][1]++; else L.push([c, 1]);
    }
    const run = L.map(([c, n]) => n > 1 ? '(?:' + c + sep + '){' + n + ',}' : c + '+').join(sep);
    (k === '*' ? A : B).push(run + tail + (k === '=' ? '(?![' + SF_L + '])' : ''));
    // harfler tek tek ayrılmış: "s i k t i r", "a.m.k" — her harften sonra ayraç, son harf de tek başına
    const one = []; for (const [c, n] of L) for (let i = 0; i < n; i++) one.push(c);
    if (one.length > 2 && !tail) B.push(one.join(gap) + '(?![' + SF_L + '])');
  }
  return _SF_RE = [new RegExp('(^|[^' + SF_L + '])(?:' + B.join('|') + ')', 'g'), new RegExp('()(?:' + A.join('|') + ')', 'g')];
}
/* karakter karakter (aynı uzunlukta) sade hâl */
function sfPlain(s) {
  let o = '';
  for (let i = 0; i < s.length; i++) { const c = s[i], l = SF_LEET[c] || c.toLocaleLowerCase('tr-TR'); o += l.length === 1 ? l : c; }
  return o;
}
function sfHits(s) {
  const t = sfPlain(s), out = [], L = new RegExp('[' + SF_L + ']');
  for (const re of sfRe()) {
    let m; re.lastIndex = 0;
    while ((m = re.exec(t))) {
      let a = m.index + m[1].length, b = m.index + m[0].length; if (b <= a) { re.lastIndex = a + 1; continue; }
      while (a > 0 && L.test(t[a - 1])) a--; while (b < t.length && L.test(t[b])) b++; // kelimenin tamamı (ekleriyle)
      out.push([a, b]); re.lastIndex = Math.max(m.index + 1, b);
    }
  }
  return out.sort((p, q) => p[0] - q[0] || q[1] - p[1]);
}
function sfCensor(s) {
  s = String(s); const c = SF.cache.get(s); if (c !== undefined) return c;
  let o = '', p = 0; for (const [a, b] of sfHits(s)) { if (a < p) continue; o += s.slice(p, a) + '***'; p = b; }
  o += s.slice(p);
  if (SF.cache.size > 500) SF.cache.clear(); SF.cache.set(s, o); return o;
}
/* sohbette gösterilen metin (ayar kapalıysa olduğu gibi) */
function sfShow(s) { return PREF.pf === false ? String(s) : sfCensor(s); }
/* yeni kullanıcı adında küfür: ayraçlar ve rakamlarla gizlenmiş hâli de */
function sfBadNick(n) { n = String(n || ''); return sfHits(n).length > 0 || sfHits(n.replace(/[_.\-\d]+/g, ' ')).length > 0 || sfHits(n.replace(/[_.\-]+/g, '')).length > 0; }
sfLoad();
