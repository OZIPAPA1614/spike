/* =====================================================================
   08i · İLETİŞİM ARAYÜZÜ + PROFİL EKRANI
   · TELSİZ / EMOTE kutusu (#emoteBox, iki sekme): klavyede H (telsiz) / Z (emote) + 1–0, telefonda
     TELSİZ / EMOTE düğmeleri (dokunarak), kolda touchpad + yön tuşları + ✕ (L1 / R1 sekme).
     EMOTE sekmesinde SPREY de var (telefon / kol için).
   · PİNG (V / orta tık / PİNG düğmesi / R3; hemen ikinci basış: TEHLİKE), SPREY (J), SİLAH İNCELEME (I,
     kolda △ basılı, telefonda ⇄ basılı). İstekler host'a gider (03f), inceleme yereldir (07j).
   · PROFİL ekranı (ana menü): kart, unvan, sprey seçimi (SHOP.prof.pr, 02l). Lobide mini kart + unvan,
     maç sonunda MVP kartı. Duraklatma menüsünde KAMERA düğmesi (kolda R3 artık ping).
   ===================================================================== */
const CUI = { tab: 'r', pingT: 0, eat: {}, sig: '' };
const PRUI = { tab: 'c' };

/* ---------------- TELSİZ / EMOTE KUTUSU ---------------- */
function commBuild() {
  const box = $('emoteBox');
  box.innerHTML = '<div class="eh" id="cbH" data-noi18n></div><div class="st-tabs cbtabs"><button type="button" data-ct="r">TELSİZ</button><button type="button" data-ct="e">EMOTE</button></div>' +
    '<div class="eg cbr" id="cbR">' + RADIO.map((r, i) => '<button type="button" data-r="' + i + '"><b data-noi18n></b><span>' + esc(r.m) + '</span></button>').join('') + '</div>' +
    '<div class="eg" id="cbE">' + EMOTES.map((m, i) => '<button type="button" data-e="' + i + '"><i>' + m.e + '</i><b data-noi18n></b><span>' + m.n + '</span></button>').join('') +
    '<button type="button" data-c="spray" class="cbspr"><img id="cbSprI" alt=""><b data-noi18n></b><span>SPREY</span></button></div>';
  for (const bt of box.querySelectorAll('[data-ct]')) bt.onclick = e => { e.preventDefault(); commTab(bt.dataset.ct); };
  for (const bt of box.querySelectorAll('[data-r],[data-e],[data-c]')) bt.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); commPick(bt); });
}
function commTab(t) {
  CUI.tab = t === 'e' || soloOn() ? 'e' : 'r'; // takımsız modlarda telsiz yok (03h)
  const box = $('emoteBox');
  for (const b of box.querySelectorAll('[data-ct]')) { b.classList.toggle('on', b.dataset.ct === CUI.tab); b.classList.toggle('hidden', b.dataset.ct === 'r' && soloOn()); }
  $('cbR').classList.toggle('hidden', CUI.tab !== 'r'); $('cbE').classList.toggle('hidden', CUI.tab !== 'e');
  CUI.sig = ''; commRefresh();
}
/* başlık (tuş yazıları) + duruma göre kapalı düğmeler: "Bomba bende" yalnızca bomba sendeyken, sprey parkurda yok */
function commRefresh() {
  const me = S && S.pmap[G.myId], bomb = !!(me && me.hasBomb), sp = !pkOn() && !!(me && me.alive);
  const r = CUI.tab === 'r', key = padOn() ? 'p' : IS_TOUCH ? 't' : 'k', sig = [CUI.tab, bomb, sp, key, LANG, kbLabel('radio'), kbLabel('emote')].join('|');
  if (sig === CUI.sig) return; CUI.sig = sig;
  const name = r ? 'TELSİZ' : 'EMOTE';
  $('cbH').textContent = key === 'p' ? tl(name) + ' · ' + padGlyph('jump') + ' ' + tl('ile seç') + ' · ' + padGlyph('q') + ' / ' + padGlyph('e') + ' ' + tl('sekme') + ' · ' + tl('kapat: ') + padGlyph('crouch')
    : key === 't' ? tl(name + ' · dokunarak seç') : tl(name) + ' · ' + tl('rakamla seç') + ' · ' + tl('kapat: ') + kbLabel(r ? 'radio' : 'emote');
  // seçim tuşları: sayı sırası, menüyü açan tuşlar (6 telsiz / 7 emote) atlanır → 1–5, 8, 9, 0, -, = (sayısal tuş takımı 1–0 da olur)
  const SC = commSelCodes(), lb = c => c ? kbLayKey(c) : '';
  $('cbR').querySelectorAll('button').forEach((b, i) => { const x = b.querySelector('b'); if (x) x.textContent = key === 'k' ? lb(SC[i]) : String((i + 1) % 10); });
  $('cbE').querySelectorAll('button').forEach((b, i) => { const x = b.querySelector('b'); if (x) x.textContent = key === 'k' ? lb(SC[i]) : String(i + 1); });
  const rb = $('cbR').querySelector('[data-r="8"]'); if (rb) rb.disabled = !bomb;
  const sb = $('emoteBox').querySelector('[data-c="spray"]'); if (sb) sb.disabled = !sp;
  const im = $('cbSprI'); if (im) { const u = sprayUrl(profData().s); if (im.getAttribute('src') !== u) im.src = u; }
}
/* force: true aç / false kapat / undefined aç-kapa · tab: 'r' telsiz, 'e' emote (açıkken başka sekmeye basınca o sekmeye geçer) */
function commToggle(force, tab) {
  let open;
  if (force === false) open = false;
  else if (force === true) open = true;
  else if (tab && UI.emoteOpen && CUI.tab !== tab && !(tab === 'r' && soloOn())) open = true;
  else open = !UI.emoteOpen;
  UI.emoteOpen = open && !!(G.running && S);
  $('emoteBox').classList.toggle('hidden', !UI.emoteOpen);
  if (UI.emoteOpen) commTab(tab || CUI.tab);
}
function commPick(el) {
  if (!el || el.disabled) return;
  if (el.dataset.r !== undefined) { commToggle(false); doRadio(+el.dataset.r); }
  else if (el.dataset.e !== undefined) doEmote(+el.dataset.e);
  else if (el.dataset.c === 'spray') { commToggle(false); doSpray(); }
}
/* kutu açıkken sayı sırası seçer — menüyü açan tuşlar hariç (aynı sekmenin tuşu kapatır, öbürü sekme değiştirir: onKeyDown) ·
   sayısal tuş takımı 1–0 her zaman sırayla seçer */
const COMM_SEL = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0', 'Minus', 'Equal'];
function commSelCodes() { const sk = new Set([KB.b.radio && KB.b.radio.c, KB.b.emote && KB.b.emote.c]); return COMM_SEL.filter(c => !sk.has(c)); }
function commKey(e) {
  if (!UI.emoteOpen) return false;
  if (kbIs(e, 'radio') || kbIs(e, 'emote')) return false; // menü tuşu
  let i = commSelCodes().indexOf(e.code);
  if (i < 0) { const m = /^Numpad(\d)$/.exec(e.code || ''); if (m) i = +m[1] === 0 ? 9 : +m[1] - 1; }
  if (i < 0) return false;
  e.preventDefault(); CUI.eat[e.code] = 1;
  if (e.repeat) return true;
  commPick($(CUI.tab === 'r' ? 'cbR' : 'cbE').children[i]);
  return true;
}
function commEatUp(e) { if (CUI.eat[e.code]) { delete CUI.eat[e.code]; return true; } return false; }

/* ---------------- İSTEKLER (tek oyunculu / host doğrudan, istemci 'act') ---------------- */
const r3 = v => Math.round(v * 1000) / 1000;
function commSend(d) {
  const me = S && S.pmap[G.myId]; if (!me) return;
  if (G.mode === 'client') { netSend(NET.conn, Object.assign({ t: 'act' }, d)); return; }
  if (d.a === 'ping') hostPing(me, d); else if (d.a === 'radio') hostRadio(me, d.i); else if (d.a === 'spray') hostSpray(me, d);
}
function doPing() {
  const me = S && S.pmap[G.myId]; if (!me || !me.alive || UI.overlay || CINE.on || pkOn()) return;
  const now = performance.now(), dg = now - CUI.pingT < 400 ? 1 : 0; CUI.pingT = dg ? 0 : now; // hemen ikinci basış: TEHLİKE
  commSend({ a: 'ping', ang: r3(LOOK.yaw), pt: r3(LOOK.pitch), dg });
}
function doRadio(i) {
  const me = S && S.pmap[G.myId], R0 = RADIO[i | 0]; if (!me || !R0 || soloOn()) return;
  if (R0.bomb && !me.hasBomb) { showMsg(null, 'BOMBA SENDE DEĞİL', PAL.dim); return; }
  commSend({ a: 'radio', i: i | 0 });
}
function doSpray() {
  const me = S && S.pmap[G.myId]; if (!me || !me.alive || UI.overlay || CINE.on || pkOn()) return;
  commSend({ a: 'spray', ang: r3(LOOK.yaw), pt: r3(LOOK.pitch) });
}
/* duraklatma menüsünde TELSİZ / EMOTE: kolda touchpad (17) olmasa da, telefonda ve klavyede de açılır (izleyicide yok; takımsız modlarda yalnızca EMOTE) */
function commPauseBtn() {
  const b = $('btnPauseComm'); if (!b) return;
  const me = S && G.running ? S.pmap[G.myId] : null;
  b.classList.toggle('hidden', !me);
  if (!me) return;
  const solo = soloOn(), kh = IS_TOUCH || padOn() ? '' : ' <span class="kh">' + esc(kbLabel(solo ? 'emote' : 'radio')) + '</span>';
  b.innerHTML = esc(solo ? 'EMOTE' : 'TELSİZ / EMOTE') + kh;
}
function commFromPause() { if (!(S && G.running && S.pmap[G.myId])) return; togglePause(false); commToggle(true, soloOn() ? 'e' : 'r'); }
/* duraklatma menüsündeki KAMERA düğmesi (F3 tuşu da çalışır) */
function camBtnLabel() { const b = $('btnPauseCam'); if (b) b.textContent = 'KAMERA: ' + (['BİRİNCİ ŞAHIS', 'ARKADAN', 'ÖNDEN'][CAM.mode] || ''); } // (DOM çevirmeni İngilizceye çevirir)

/* ---------------- PROFİL EKRANI ---------------- */
function profCardDraw(g, w, h, cd, name, title, lv, rk) { // rk: derece kümesi (−1 / undefined: yok, 08n)
  cardBlit(g, cd, 0, 0, w, h);
  const q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(0, 'rgba(6,10,16,0.75)'); q.addColorStop(0.62, 'rgba(6,10,16,0.22)'); q.addColorStop(1, 'rgba(6,10,16,0.05)');
  g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(245,196,81,0.9)'; g.fillRect(0, 0, Math.max(3, w * 0.01), h);
  g.textAlign = 'left'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(0,0,0,0.7)'; g.shadowBlur = 6;
  g.font = '900 ' + Math.round(h * 0.25) + 'px ' + FONT; g.fillStyle = '#fff'; g.fillText(String(name || ''), w * 0.05, h * 0.42);
  g.font = '700 ' + Math.round(h * 0.14) + 'px ' + FONT; g.fillStyle = '#f5c451'; g.fillText(tl(title || '').toLocaleUpperCase(LANG === 'en' ? 'en' : 'tr-TR'), w * 0.05, h * 0.7);
  g.shadowBlur = 0;
  if (lv) { const bh = h * 0.3, bx = w * 0.97 - bh * (0.42 + 0.36 * String(lv).length); lvBadgeDraw(g, bx, h * 0.24, bh, lv); // seviye rozeti (08m)
    if (rk >= 0) g.drawImage(rkBadgeCv(rk), bx - bh * 1.45, h * 0.24 - bh * 0.68, bh * 1.36, bh * 1.36); } // derece rozeti (08n)
}
function profName() { return (typeof FR !== 'undefined' && FR.nick) || ($('inName') && $('inName').value.trim()) || 'AJAN'; }
function profRender() {
  const scr = $('scr-prof'); if (!scr || scr.classList.contains('hidden')) return;
  const d = profData(), k = PRUI.tab, L = k === 'k' ? [] : PKIND[k].L;
  { const c = $('prCard'); profCardDraw(c.getContext('2d'), c.width, c.height, d.c, (CL.tag && clLog() ? '[' + CL.tag + '] ' : '') + profName(), titleName(d.t), progLevel(), rkSelfDiv()); }
  rkProfLine(); // derece + sezonların en yükseği (08n)
  $('prSpr').src = sprayUrl(d.s); $('prSprN').textContent = PKIND.s.M[d.s].n;
  for (const b of $('prTabs').querySelectorAll('button')) b.classList.toggle('on', b.dataset.tab === k);
  scr.classList.toggle('pkl', k === 'k');
  if (k === 'k') { clanRender(); return; } // KLAN (08t)
  const g = $('prGrid'); g.className = 'prgrid pg' + k;
  g.innerHTML = L.map(it => {
    const own = profHas(k, it.id), sel = d[k] === it.id;
    const vis = k === 'c' ? '<span class="pcv" style="background-image:url(' + cardUrl(it.id) + ')"></span>' : k === 's' ? '<img class="psv" src="' + sprayUrl(it.id) + '" alt="">' : '';
    return '<button type="button" class="pri' + (sel ? ' sel' : '') + (own ? '' : ' lk') + '" data-id="' + it.id + '">' + vis + '<b>' + esc(it.n) + '</b>' +
      (own ? (sel ? '<small class="ok">SEÇİLİ</small>' : '<small>SEÇ</small>') : '<small>🔒 ' + esc(tl(it.lock)) + '</small>') + '</button>';
  }).join('');
  $('prNote').textContent = k === 'c' ? 'Kartın lobide, maç sonunda (MVP olursan) ve öldürdüğün rakibin ekranında görünür.' : k === 't' ? 'Unvanın lobide ve skor tablosunda isminin altında görünür.' : 'Sprey: maçta T tuşu (telefonda / kolda TELSİZ / EMOTE menüsü) — önündeki duvara, klasikte raunt başına 1.';
}
function profOpen() { uiShow('scr-prof'); profRender(); }

/* lobi: mini kart (yuvanın arka planı) + ismin altında unvan */
function profSlot(d, p) {
  if (!p || p.bot) return;
  const c = profCosClean(p.cos || (p.id === G.myId ? SHOP.cos() : null));
  d.classList.add('pslot'); d.style.setProperty('--pc', 'url(' + cardUrl(c.cd) + ')'); d.dataset.tl = c.tl;
  const nm = d.firstElementChild; if (nm) {
    const lv = document.createElement('b'); lv.className = 'plv'; lv.textContent = p.id === G.myId ? progLevel() : c.lv; nm.insertBefore(lv, nm.firstChild); // seviye (08m)
    const rq = p.id === G.myId ? rkData().q : c.rq, rr = p.id === G.myId ? rkData().r : c.rr;
    if (!rq) { const im = document.createElement('img'); im.className = 'rkb'; im.src = rkBadgeUrl(rkDiv(rr)); im.alt = ''; im.title = rkName(rkDiv(rr)); nm.insertBefore(im, lv.nextSibling); } // derece (08n)
    const t = document.createElement('small'); t.className = 'ptl'; t.textContent = titleName(c.tl); nm.appendChild(t);
  }
}
/* maç sonu: MVP'nin kartı */
function profMvp(p) {
  const box = $('endMvp'); if (!box) return;
  if (!p) { box.innerHTML = ''; return; }
  box.innerHTML = '<div class="mvpc" style="--pc:url(' + cardUrl(p.pcd) + ')"><div><em>MVP</em><b><span class="plv">' + (p.plv || 1) + '</span>' + rkImg(p) + esc(nmT(p)) + '</b><i>' + esc(titleName(p.ptl)) + '</i></div><span>' +
    esc(AGENTS[p.agent] ? AGENTS[p.agent].name : '') + '<br>' + p.kills + ' / ' + p.deaths + ' · ' + Math.round(p.dmg || 0) + ' ' + esc('HASAR') + '</span></div>';
}

/* ---------------- KURULUM ---------------- */
function commInit() {
  commBuild();
  $('btnProf').onclick = () => profOpen();
  $('prTabs').onclick = e => { const b = e.target.closest && e.target.closest('button[data-tab]'); if (!b) return; PRUI.tab = b.dataset.tab; profRender(); };
  $('prGrid').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { const b = e.target.parentNode.querySelector('button'); if (b) b.click(); } });
  $('prGrid').onclick = e => {
    const cb = e.target.closest && e.target.closest('button[data-cl]'); if (cb) { clanClick(cb); return; } // KLAN (08t)
    const b = e.target.closest && e.target.closest('button[data-id]'); if (!b) return;
    const k = PRUI.tab, r = profSel(k, b.dataset.id);
    if (r === 'lock') { const it = PKIND[k].M[b.dataset.id]; uiToast(tl('KİLİTLİ') + ' — ' + tl(it.lock), true); try { AU.play('empty'); } catch (x) { } }
    else { try { AU.init(); AU.play('click'); } catch (x) { } }
    profRender();
  };
  $('btnPauseCam').onclick = () => { camCycle(); camBtnLabel(); };
  $('btnPauseComm').onclick = () => commFromPause();
}

Object.assign(EN_EXACT, {
  'PİNG / İŞARET (2 KEZ: TEHLİKE)': 'PING / MARK (TWICE: DANGER)', 'HIZLI TELSİZ': 'QUICK RADIO', 'SPREY': 'SPRAY', 'SİLAHI İNCELE': 'INSPECT WEAPON',
  'PİNG': 'PING', 'TELSİZ': 'RADIO', 'TELSİZ / EMOTE': 'RADIO / EMOTE', 'PROFİL': 'PROFILE', '👤 PROFİL': '👤 PROFILE', 'KART': 'CARD', 'UNVAN': 'TITLE', 'SEÇİLİ': 'SELECTED', 'SEÇ': 'SELECT', 'KİLİTLİ': 'LOCKED',
  'ile seç': 'to pick', 'sekme': 'tab', 'seç': 'pick', 'rakamla seç': 'pick with the number keys', 'TELSİZ · dokunarak seç': 'RADIO · tap to pick', 'EMOTE · dokunarak seç': 'EMOTE · tap to pick',
  'Oyuncu kartın ve unvanın lobide, skor tablosunda, maç sonunda ve seni öldürdüğün rakibin ekranında görünür · Sprey: T tuşu ya da TELSİZ / EMOTE menüsü':
    'Your player card and title show in the lobby, on the scoreboard, at match end and on the screen of the enemy you kill · Spray: T key or the RADIO / EMOTE menu',
  'Kartın lobide, maç sonunda (MVP olursan) ve öldürdüğün rakibin ekranında görünür.': 'Your card shows in the lobby, at match end (if you are MVP) and on the screen of the enemy you kill.',
  'Unvanın lobide ve skor tablosunda isminin altında görünür.': 'Your title shows under your name in the lobby and on the scoreboard.',
  'Sprey: maçta T tuşu (telefonda / kolda TELSİZ / EMOTE menüsü) — önündeki duvara, klasikte raunt başına 1.': 'Spray: T in a match (RADIO / EMOTE menu on phones / controllers) — on the wall in front of you, once per round in classic mode.',
  'Ping · iki kez: tehlike': 'Ping · twice: danger', 'Hızlı telsiz': 'Quick radio', 'kapat: ': 'close: '
});
try { _EN_RE = null; _EN_CACHE.clear(); } catch (e) { } // yeni çeviriler sözlüğe girsin
