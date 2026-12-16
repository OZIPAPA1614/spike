/* =====================================================================
   08v · TAKAS ARAYÜZÜ (mantık 02s): lobide ⋯ → TAKAS ET → #tkOv
   · Görünümler (TK.s): ask bekleme · in gelen istek (KABUL ET / REDDET) · open iki teklif + eşyalarım (dokun: ekle / çıkar) + ONAYLA ·
     wait tamamlanıyor · done alınan eşyalar. Teklif değişince iki onay da düşer ve ONAYLA 1,5 sn bekler; değeri çok farklı tekliflerde uyarı.
   · Oyun kolu: ○ = VAZGEÇ, R1 / L1 sekme; ESC = VAZGEÇ.
   ===================================================================== */
const TKU = { tab: 'ws', sig: '' };
function tkUiClose() { if (TK.s === 'done' || !TK.s) { tkReset(); tkUi(); } else if (TK.s === 'in') tkAnswer(false); else if (TK.s !== 'wait') tkCancel(); }
function tkTile(key, cls) {
  const x = tkItem(key), b = document.createElement('button'); b.type = 'button'; b.className = 'tki' + (cls || ''); b.dataset.k = key; b.style.setProperty('--rc', itemRar(x.it).c); b.title = tl(itemRar(x.it).n);
  const cv = document.createElement('canvas'); cv.width = 120; cv.height = 56; b.appendChild(cv); try { previewItem(cv, x.kind, x.id, 0.6); } catch (e) { }
  const t = document.createElement('b'); t.textContent = x.it.n; b.appendChild(t); return b;
}
function tkFill(box, L, cls, fn) { box.innerHTML = ''; for (const k of L) { const b = tkTile(k, cls(k)); if (fn) b.onclick = () => fn(k); else b.tabIndex = -1; box.appendChild(b); } }
function tkUi(force) {
  const ov = $('tkOv'); if (!ov) return;
  const on = !!TK.s; if (on !== !!UI.tkOpen) { UI.tkOpen = on; ov.classList.toggle('hidden', !on); TKU.sig = ''; if (on) TKU.tab = 'ws'; }
  if (!on) return;
  const s = TK.s, blk = tkBlock(), go = $('tkGo'), no = $('tkNo'), w = $('tkW');
  const sig = [s, TK.n, TK.mine, TK.his, TK.hisX, TK.okMe, TK.okHis, TKU.tab, LANG, TK.got].map(String).join(';');
  if (force || sig !== TKU.sig) {
    TKU.sig = sig; $('tkN').textContent = TK.n;
    $('tkS').textContent = { ask: 'Takas isteği gönderildi — yanıt bekleniyor…', in: 'Seninle eşya takas etmek istiyor', open: 'Eşyalarına dokunarak ekle ya da çıkar · iki taraf da onaylayınca takas yapılır', wait: 'Takas tamamlanıyor…', done: 'TAKAS TAMAM — aldığın eşyalar:' }[s];
    const B = $('tkB'), op = s === 'open' || s === 'wait';
    B.classList.toggle('hidden', !op && s !== 'done'); B.querySelector('.tkr').classList.toggle('hidden', !op); $('tkT').classList.toggle('hidden', s !== 'open'); w.classList.toggle('hidden', !op);
    if (op) {
      tkFill($('tkMe').querySelector('.tkg'), TK.mine, k => TK.hisX.includes(k) ? ' x hx' : '', s === 'open' ? tkToggle : null);
      tkFill($('tkHe').querySelector('.tkg'), TK.his, k => s === 'open' && tkHas(k) ? ' x' : '', null);
      for (const [id, ok] of [['tkMe', TK.okMe], ['tkHe', TK.okHis && TK.okHis === tkHash()]]) { $(id).classList.toggle('ok', !!ok || s === 'wait'); $(id).querySelector('h4 i').textContent = ok || s === 'wait' ? '✓ ONAYLADI' : ''; }
    }
    const inv = $('tkInv'); inv.classList.toggle('hidden', s !== 'open' && s !== 'done');
    if (s === 'open') {
      for (const b of $('tkT').children) b.classList.toggle('on', b.dataset.k === TKU.tab);
      const L = tkMineAll(TKU.tab), foc = PAD.foc && inv.contains(PAD.foc) ? PAD.foc.dataset.k : '';
      tkFill(inv, L, k => TK.mine.includes(k) ? ' on' : '', tkToggle);
      if (!L.length) inv.innerHTML = '<div class="none">Bu türde takas edilebilecek eşyan yok (Battle Pass eşyaları takas edilemez)</div>';
      if (foc) { const b = [...inv.children].find(x => x.dataset.k === foc); if (b) padSetFoc(b); }
    } else if (s === 'done') tkFill(inv, TK.got, () => '', null);
    no.textContent = s === 'in' ? 'REDDET' : s === 'done' ? 'KAPAT' : 'VAZGEÇ'; no.classList.toggle('hidden', s === 'wait');
    go.textContent = s === 'in' ? 'KABUL ET' : TK.okMe ? 'ONAYLANDI — KARŞI TARAF BEKLENİYOR' : 'ONAYLA'; go.classList.toggle('hidden', s !== 'in' && s !== 'open');
  }
  go.disabled = s === 'open' && (!!blk || !!TK.okMe);
  if (s === 'open') {
    const a = tkVal(TK.mine), b = tkVal(TK.his), far = TK.mine.length && TK.his.length && a > b * 2 && a - b > 150;
    const t = blk || (far ? 'DİKKAT: verdiğin eşyaların değeri aldıklarından çok daha yüksek (💎 ' + a + ' ↔ ' + b + ')' : 'Değer: 💎 ' + a + ' ↔ ' + b); if (w.textContent !== t) w.textContent = t; w.classList.toggle('bad', !!far && !blk);
  }
}
function tkUiInit() {
  $('tkNo').onclick = () => tkUiClose();
  $('tkGo').onclick = () => { if (TK.s === 'in') tkAnswer(true); else tkOk(); };
  for (const b of $('tkT').children) b.onclick = () => { TKU.tab = b.dataset.k; tkUi(true); };
  setInterval(() => { if (TK.s === 'open') tkUi(); }, 300);
}
Object.assign(EN_EXACT, {
  'TAKAS ET': 'TRADE', 'TAKAS ·': 'TRADE ·', 'SİLAH': 'WEAPON', 'KARAKTER': 'CHARACTER', 'SENİN TEKLİFİN': 'YOUR OFFER', 'ONUN TEKLİFİ': 'THEIR OFFER', 'EFEKT': 'EFFECT', '✓ ONAYLADI': '✓ CONFIRMED', 'ONAYLA': 'CONFIRM', 'ONAYLANDI — KARŞI TARAF BEKLENİYOR': 'CONFIRMED — WAITING FOR THEM', 'REDDET': 'DECLINE', 'KABUL ET': 'ACCEPT', 'VAZGEÇ': 'CANCEL',
  'Takas isteği gönderildi — yanıt bekleniyor…': 'Trade request sent — waiting for an answer…', 'Seninle eşya takas etmek istiyor': 'Wants to trade items with you',
  'Eşyalarına dokunarak ekle ya da çıkar · iki taraf da onaylayınca takas yapılır': 'Tap your items to add or remove them · the trade happens when both sides confirm', 'Takas tamamlanıyor…': 'Completing the trade…', 'TAKAS TAMAM — aldığın eşyalar:': 'TRADE COMPLETE — you received:',
  'Bu türde takas edilebilecek eşyan yok (Battle Pass eşyaları takas edilemez)': 'You have no tradable items of this type (Battle Pass items cannot be traded)',
  'İki taraf da en az bir eşya koymalı': 'Both sides must offer at least one item', 'Karşı tarafın koyduğu eşyalardan biri sende zaten var': 'You already own one of the items they offer', 'Koyduğun eşyalardan biri karşı tarafta zaten var': 'They already own one of the items you offer',
  'Koyduğun eşya artık sende değil': 'You no longer own an item you offered', 'Teklif değişti — kontrol et…': 'The offer changed — check it…',
  'Takas için iki oyuncunun da hesabıyla giriş yapmış olması gerekir': 'Both players must be logged in with an account to trade', 'Takas yalnızca lobide yapılır': 'You can only trade in the lobby', 'Takas yalnızca lobideki oyuncularla yapılır': 'You can only trade with players in the lobby',
  'Takas için iki oyuncunun da seviye 3 olması gerekir': 'Both players must be level 3 to trade', 'Zaten bir takas sürüyor': 'A trade is already in progress', 'En fazla 6 eşya': 'At most 6 items', 'Takas iptal edildi': 'Trade cancelled', 'Takas tamamlanamadı — eşyaların geri verildi': 'The trade could not be completed — your items were returned'
});
Object.assign(EN_FRAG, { 'TAKAS TAMAM: ': 'TRADE COMPLETE: ', ' şu an başka bir takasta': ' is in another trade', ' şu an takas yapamıyor': ' cannot trade right now', ' takas isteğini reddetti': ' declined the trade request', ' takası iptal etti': ' cancelled the trade', ' takas isteğine yanıt vermedi': ' did not answer the trade request',
  'DİKKAT: verdiğin eşyaların değeri aldıklarından çok daha yüksek': 'WARNING: you are giving away far more value than you receive', 'TAKAS · ': 'TRADE · ', 'Değer: ': 'Value: ' });
try { _EN_RE = null; _EN_CACHE.clear(); } catch (e) { }
