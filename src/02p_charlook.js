/* =====================================================================
   02p · KARAKTER SKİNLERİNİN GÖRÜNÜŞÜ: her skinin kendi deseni + kendi gövdesi
   · CLOOK[id] = [desen, gövde kodu]. Desen (02k) kıyafete (gövde + kollar) doku olarak giydirilir; aynı desen iki karakterde yok.
   · Gövde kodu 6 hane: t gövde · s omuz · h kafa · l bacak · k sırt · a aksesuar (CB_N adları).
     Kodlar genişletilmiş Reed-Solomon [6,3,4] kodundan (GF(5)) seçildi → iki karakter gövdenin en az 4 parçasında farklı.
     Kanatlı skinlerde sırt eşyası yok (kanat sırtta), kabak kafalılarda kafa görünmez: bunlar kanat / kabakla zaten farklı sayılır (cbDist).
     t = 5 (robot gövde) koda sonradan eklenmiş ayrı bir seçenek: yalnızca robotlara, mesafeyi azaltmaz.
   · Yalnızca görünüş: isabet kutusu, takım şeridi (her gövdede göğüste, takım renginde) ve hareket değişmez.
   · Parça: [mesh, fx ileri, y yükseklik, z yan, sx, sy, sz, rol] — 3B (07b drawCharacter) ve mağaza önizlemesi (02h previewChar) aynı listeyi çizer.
     Roller: suit (desenli kıyafet) leg leg2 helm pack skin dark gold acc (vizör rengi) vis (ışıklı vizör) team (takım şeridi) glow (ışık çizgisi)
   ===================================================================== */
const CLOOK = {
  c01: ['carbon', '401230'], c02: ['dune', '122142'], c03: ['camo', '102204'], c04: ['digi', '133124'], c05: ['leopard', '021201'], c06: ['waves', '031420'],
  c07: ['petal', '403301'], c08: ['bands', '023322'], c09: ['brushed', '504242'], c10: ['smoke', '202332'], c11: ['scale', '144101'], c12: ['bubble', '324424'],
  c13: ['crack', '112423'], c14: ['lava', '322303'], c15: ['grid', '222220'], c16: ['bolt', '033041'], c17: ['glitch', '034304'], c18: ['leaf', '111110'],
  c19: ['damask', '441011'], c20: ['prism', '043210'], c21: ['skull', '410141'], c22: ['plaid', '002121'], c23: ['flake', '323111'], c24: ['polka', '231131'],
  c25: ['pin', '444440'], c26: ['quilt', '340120'], c27: ['feather', '430034'], c28: ['flame', '240042'], c29: ['facet', '433413'], c30: ['shard', '040331'],
  c31: ['circuit', '542402'], c32: ['constel', '120021'], c33: ['hazard', '010224'], c34: ['ember', '132311'], c35: ['rose', '114044'], c36: ['stars', '412212'],
  c37: ['plasma', '101441'], c38: ['sunburst', '001313'], c39: ['claw', '030112'], c40: ['aurora', '032233'], c41: ['spiral', '044023'], c42: ['tiger', '121334'],
  c43: ['drip', '140414'], c44: ['chevron', '143343'], c65: ['deco', '424002'], c45: ['herring', '113231'], c46: ['weave', '020443'], c47: ['topo', '141222'],
  c48: ['kilim', '124213'], c49: ['rugby', '104320'], c50: ['coral', '130240'], c51: ['rings', '013103'], c52: ['marble', '024130'], c53: ['splinter', '134432'],
  c54: ['checker', '041144'], c55: ['halftone', '003434'], c56: ['maze', '142030'], c57: ['rust', '103012'], c58: ['splat', '123400'], c59: ['zebra', '110302'],
  c60: ['brick', '012340'], c61: ['runes', '014411'], c62: ['geode', '011032'], c63: ['hex', '022014'], c64: ['step', '131003'], c66: ['argyle', '100133']
};
const CB_DEF = { t: 0, s: 0, h: 0, l: 0, k: 0, a: 0 }; // skinsiz ajan: eski görünüş
const CB_N = {
  t: ['Düz gövde', 'Zırhlı gövde', 'V gövde', 'İri gövde', 'Uzun ceket', 'Robot gövde'],
  s: ['Omuzluksuz', 'Kare omuzluk', 'Yuvarlak omuzluk', 'Dikenli omuzluk', 'Katmanlı omuzluk'],
  h: ['Düz kafa', 'Yuvarlak kafa', 'Uzun kafa', 'T vizörlü kask', 'Tek gözlü kafa'],
  l: ['Düz bacak', 'Bot', 'Dizlik', 'Bol pantolon', 'Zırh eteği'],
  k: ['Sırt çantası', 'Pelerin', 'Oksijen tüpleri', 'Sırtı boş', 'Telsiz'],
  a: ['Aksesuarsız', 'Kemer', 'Atkı', 'Amblem', 'Fişeklik']
};
/* çok koyu kıyafette desenin "koyu" rengi biraz aydınlatılır, yoksa desen görünmez */
function _cpLum(h) { const c = hexRGB(h); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
for (const s of CSKINS) {
  const L = CLOOK[s.id]; if (!L) continue;
  s.pat = L[0]; s.bcode = L[1];
  s.body = { t: +L[1][0], s: +L[1][1], h: +L[1][2], l: +L[1][3], k: +L[1][4], a: +L[1][5] };
  if (s.hat === 'wings') s.body.k = 3; // kanat sırtta: sırt eşyası yok
  if (!s.pk) s.pk = [s.suit, _cpLum(s.suit) > 0.12 ? _shH(s.suit, 0.55) : _mixH(s.suit, s.visor, 0.28), s.visor];
  if (!s.pc) s.pc = [s.helm, s.pack];
}
/* iki gövde arasındaki GÖRÜNEN fark (parça sayısı): kanat ↔ sırt eşyası, kabak ↔ kafa her zaman farklı sayılır */
function cbVis(sk, slot) { return !((slot === 'h' && sk.hat === 'pumpkin') || (slot === 'k' && sk.hat === 'wings')); }
function cbDist(a, b) {
  let d = 0;
  for (const k of ['t', 's', 'h', 'l', 'k', 'a']) { const va = cbVis(a, k), vb = cbVis(b, k); d += va && vb ? (a.body[k] !== b.body[k] ? 1 : 0) : va !== vb ? 1 : 0; }
  return d;
}

/* ---------- gövde geometrisi (yerel: fx ileri, y yukarı, z yan; eğilmede dy / gövde kayması cx / kafa kayması hx) ---------- */
// gövde: parçalar + göğüs W (genişlik) D (derinlik), bel Ww Dw, ön yüz F (y≈41)
const CB_T = [
  { W: 22, D: 12, Ww: 22, Dw: 12, F: 6, P: [['box', 0, 41, 0, 12, 30, 22, 'suit']] },
  { W: 22, D: 12, Ww: 22, Dw: 12, F: 6.5, P: [['box', 0, 41, 0, 12, 30, 22, 'suit'], ['box', 0.8, 40, 0, 11.4, 9, 20, 'helm'], ['box', 0.9, 37.2, 0, 11.6, 0.8, 20.4, 'dark'], ['box', 0.9, 42.4, 0, 11.6, 0.8, 20.4, 'dark'], ['box', 0, 56.6, 0, 10, 2.2, 15, 'helm']] },
  { W: 24, D: 12, Ww: 15, Dw: 10, F: 6, P: [['box', 0, 46, 0, 12, 20, 24, 'suit'], ['box', 0, 31, 0, 10, 10, 15, 'suit']] },
  { W: 26, D: 14, Ww: 26, Dw: 14, F: 8, P: [['box', 0, 42, 0, 14, 32, 26, 'suit'], ['box', 3, 36, 0, 10, 13, 20, 'suit']] },
  { W: 22, D: 12, Ww: 22, Dw: 12, F: 6, P: [['box', 0, 41, 0, 12, 30, 22, 'suit'], ['box', -0.5, 21, 0, 12.6, 12, 22.6, 'suit'], ['box', 0.2, 56, 0, 12.4, 3, 16, 'pack']] },
  { W: 23, D: 13, Ww: 23, Dw: 13, F: 6.5, P: [['box', 0, 41, 0, 13, 30, 23, 'suit'], ['box', 6.6, 40, 0, 0.6, 7, 9, 'vis'], ['box', 0, 37, 11.7, 8, 9, 0.7, 'dark'], ['box', 0, 37, -11.7, 8, 9, 0.7, 'dark'], ['box', 0, 57, 0, 8, 2.5, 10, 'pack']] }
];
// kafa: L = şapkanın yükselmesi
const CB_H = [
  { L: 0, P: [['box', 0, 64, 0, 12, 13, 12, 'skin'], ['box', 5.6, 65, 0, 2, 4, 10, 'vis'], ['box', 0, 71.5, 0, 13, 3, 13, 'helm']] },
  { L: 0, P: [['sphere', 0, 64.5, 0, 13.5, 14, 13.5, 'skin'], ['box', 5.9, 65, 0, 1.6, 3.6, 9, 'vis'], ['sphere', 0, 70, 0, 13, 7, 13, 'helm']] },
  { L: 3, P: [['box', 0, 65.5, 0, 11, 16, 11, 'skin'], ['box', 5.1, 67.5, 0, 2, 3, 9, 'vis'], ['box', 0, 74.5, 0, 12, 3, 12, 'helm']] },
  { L: 0, P: [['box', 0, 63.5, 0, 12, 11, 12, 'skin'], ['box', -0.8, 66.5, 0, 13, 10, 15.5, 'helm'], ['box', 5.9, 66, 0, 1.4, 2.4, 12, 'vis'], ['box', 5.9, 62.8, 0, 1.4, 4.2, 2.6, 'vis']] },
  { L: 0, P: [['box', 0, 64, 0, 12, 13, 12, 'helm'], ['box', 6.1, 65.5, 0, 0.8, 6.4, 6.4, 'dark'], ['sphere', 6.3, 65.5, 0, 1.4, 4.2, 4.2, 'vis'], ['box', 0, 71.5, 0, 13, 3, 13, 'pack']] }
];
function _cbSides(out, fn) { for (const s of [-1, 1]) fn(s); return out; }
/* gövdenin bacak dışındaki tüm parçaları (eğilme durumuna göre önbellekli) */
const _CBP = {};
function cbStatic(b, cr) {
  const key = b.t + '' + b.s + b.h + b.l + b.k + b.a + (cr ? 'c' : '');
  if (_CBP[key]) return _CBP[key];
  const T = CB_T[b.t] || CB_T[0], H = CB_H[b.h] || CB_H[0], dy = cr ? -21 : 0, cx = cr ? 2 : 0, hx = cr ? 3 : 0, out = [];
  const add = (m, fx, y, z, sx, sy, sz, r, head) => out.push([m, fx + (head ? hx : cx), y + dy, z, sx, sy, sz, r]);
  for (const q of T.P) add(...q);
  add('box', 0.4, 49, 0, T.D + 0.6, 4, T.W + 0.6, 'team');            // takım şeridi her gövdede göğüste
  add('box', 0.4, 33, 0, T.Dw + 0.4, 1.6, T.Ww + 0.4, 'glow');        // ışıklı skinlerin bel çizgisi
  const bx = -T.D / 2;
  switch (b.k) {                                                        // sırt
    case 0: add('box', bx - 0.5, 44, 0, 3, 22, 16, 'pack'); break;
    case 1: add('box', bx - 0.9, 36.5, 0, 1.2, 38, T.W - 2, 'pack'); add('box', bx - 0.6, 55, 0, 1.6, 2.4, T.W - 1, 'helm'); break;
    case 2: _cbSides(out, s => { add('cyl', bx - 3.6, 44, 4.6 * s, 6.6, 22, 6.6, 'pack'); add('cyl', bx - 3.6, 31.6, 4.6 * s, 4.4, 3, 4.4, 'vis'); }); break;
    case 4: add('box', bx - 2.6, 45, 0, 5.2, 20, 13, 'pack'); add('box', bx - 3, 64, 4.5, 0.8, 18, 0.8, 'dark'); add('sphere', bx - 3, 73.5, 4.5, 2.2, 2.2, 2.2, 'vis'); break;
  }
  const z0 = T.W / 2;
  switch (b.s) {                                                        // omuz
    case 1: _cbSides(out, s => add('box', 0, 55.5, (z0 + 1) * s, 13, 4, 8, 'helm')); break;
    case 2: _cbSides(out, s => add('sphere', 0, 54, (z0 + 0.5) * s, 10, 9, 10, 'pack')); break;
    case 3: _cbSides(out, s => { add('box', 0, 55, (z0 + 0.5) * s, 9, 3, 7, 'helm'); add('cone', 0, 60, (z0 + 1) * s, 3.5, 7, 3.5, 'helm'); add('cone', -3, 59, (z0 + 1) * s, 2.6, 5, 2.6, 'helm'); }); break;
    case 4: _cbSides(out, s => { add('box', 0, 56, (z0 + 0.8) * s, 12.5, 2.4, 8, 'helm'); add('box', 0, 53.2, (z0 + 1.8) * s, 11.5, 2.4, 6.5, 'pack'); add('box', 0, 50.4, (z0 + 2.6) * s, 10.5, 2.4, 5, 'helm'); }); break;
  }
  switch (b.a) {                                                        // aksesuar
    case 1: add('box', 0, 28.5, 0, T.Dw + 0.8, 2.6, T.Ww + 0.8, 'dark'); add('box', T.Dw / 2 + 0.45, 28.5, 0, 0.6, 2.8, 3.4, 'gold'); break;
    case 2: add('box', 0, 57.3, 0, T.D + 1, 3, 16, 'acc'); add('box', bx - 0.6, 50.5, 4, 1, 11, 3.5, 'acc'); add('box', T.D / 2 + 0.6, 54, -4, 1, 5, 3.5, 'acc'); break;
    case 3: add('box', T.F + 0.35, 40.5, 0, 0.6, 7, 2.2, 'vis'); add('box', T.F + 0.35, 41.5, 0, 0.6, 2.2, 7, 'vis'); break;
    case 4: for (let k = 0; k <= 6; k++) { const z = lerp(-z0 + 3, z0 - 3, k / 6), y = lerp(56, 29, k / 6); if (y > 45.5 && y < 53) continue; add('box', T.F + 0.4, y, z, 0.8, 4.6, 4.2, 'dark'); add('box', T.F + 0.85, y, z, 0.4, 1.6, 1.6, 'gold'); } break;
  }
  if (b.l === 4) _cbSides(out, s => { add('box', T.Dw / 2 + 0.4, 23, 5 * s, 1.4, 10, 8.5, 'helm'); add('box', 0, 23, (T.Ww / 2 + 0.4) * s, 9, 10, 1.4, 'helm'); }); // zırh eteği
  for (const q of H.P) add(...q, true);
  out.T = T; out.L = H.L;
  return (_CBP[key] = out);
}
/* bacaklar (yürüme salınımı sw ile her karede) */
function cbLegs(b, cr, sw, out) {
  out.length = 0;
  const L = b.l, push = (fx, y, z, sx, sy, sz, r) => out.push(['box', fx, y, z, sx, sy, sz, r]);
  if (cr) {
    const wz = L === 3 ? 10 : 8;
    push(5, 6, -5, 16, 12, wz, 'leg'); push(-4, 7, 5, 10, 14, wz, 'leg');
    if (L === 1) { push(10.5, 3, -5, 9, 6, 9.6, 'pack'); push(-1, 3, 5, 9, 6, 9.6, 'pack'); }
    if (L === 2) push(13.2, 9, -5, 1.6, 6, 7, 'helm');
    return out;
  }
  for (const [fx, z] of [[sw, -5], [-sw, 5]]) {
    if (L === 1) { push(fx, 16, z, 9, 20, 8, 'leg'); push(fx + 1.2, 4, z, 12, 8, 9.6, 'pack'); }
    else if (L === 3) { push(fx, 15, z, 11, 22, 10, 'leg'); push(fx, 3, z, 9.4, 6, 8.4, 'leg2'); }
    else { push(fx, 13, z, 9, 26, 8, 'leg'); if (L === 2) push(fx + 4.7, 15, z, 1.6, 6, 7, 'helm'); }
  }
  return out;
}
const _CBL = [];
Object.assign(EN_FRAG, {
  'Düz gövde': 'Plain torso', 'Zırhlı gövde': 'Armored torso', 'V gövde': 'V torso', 'İri gövde': 'Bulky torso', 'Uzun ceket': 'Long coat', 'Robot gövde': 'Robot torso'
});
try { _EN_RE = null; _EN_CACHE.clear(); } catch (e) { }
