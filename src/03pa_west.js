/* =====================================================================
   03pa · BATI KANADI (etkileşimler): sera, laboratuvar, revir, cephanelik, kupa odası, sinema, köprü ve alt kattaki kapsül güvertesi, reaktör, depo
          (yerleşim ve çarpışma 03o RX_*, çizim 07wa). Hepsi yalnızca görüntü ve yazı; herkes kendi cihazında yaşar.
   ===================================================================== */
const RXS = { su: -99, lab: 0, labT: -99, tara: -99, gun: 0, film: 0, rot: 0, rotT: -99, rea: -99, kut: -99, seen: {}, dr: {}, hat: {} }; // zamanlar RMV.t ile
const RX_SAY = {
  su: [['Bitkiler içti. Bir çiçek daha açtı.', 'The plants drank. Another flower opened.'], ['Ağaç kırk yaşında. Hiç yağmur görmedi.', 'The tree is forty years old. It has never seen rain.'], ['Bu domatesi yeme. Kayıtlı.', 'Do not eat this tomato. It is on the list.']],
  lab: [['Renk değişti. İyiye işaret mi, bilmiyoruz.', 'The colour changed. We do not know if that is a good sign.'], ['Köpürdü, sonra sustu.', 'It foamed, then went quiet.'], ['Not düşüldü: “Bir daha karıştırma.”', 'Noted: “Do not mix again.”']],
  tara: [['Tarama bitti. Sağlamsın.', 'Scan complete. You are healthy.'], ['Nabız hızlı. Kahveyi azalt.', 'Your pulse is fast. Drink less coffee.'], ['Kayıt bulundu: bu taramayı daha önce yaptırmışsın.', 'Record found: you have had this scan before.']],
  kit: [['“Yüzme Öğrenmek.” İçinde kurutulmuş bir yaprak var.', '“Learning to Swim.” There is a dried leaf inside.'], ['“Kırk Bin Rauntluk Maç.” Son sayfası yırtık.', '“The Match of Forty Thousand Rounds.” The last page is torn out.'], ['“Uzayda Çay Demlemek, 3. Baskı.”', '“Brewing Tea in Space, 3rd Edition.”']],
  film: [['FİLM: UZAY KEDİSİ', 'FILM: SPACE CAT'], ['FİLM: SON KAPSÜL', 'FILM: THE LAST CAPSULE'], ['FİLM: KUTUP IŞIKLARI', 'FILM: NORTHERN LIGHTS']],
  rot: [['ROTA: DÜNYA', 'COURSE: EARTH'], ['ROTA: KIZIL GEZEGEN', 'COURSE: RED PLANET'], ['ROTA: HALKALI DEV', 'COURSE: RINGED GIANT'], ['ROTA: BUZ AYI', 'COURSE: ICE MOON']],
  rea: [['Reaktör %120. Lütfen geri çekil.', 'Reactor at 120 %. Please step back.']],
  kut: [['İçinde 400 tane sol ayakkabı var.', 'There are 400 left shoes inside.'], ['İçinde daha küçük bir kasa var.', 'There is a smaller crate inside.'], ['Boş. Dibinde bir not: “Geç kaldın.”', 'Empty. A note at the bottom: “You are too late.”'], ['Yılbaşı süsleri. Hepsi kırmızı.', 'Christmas decorations. All of them red.']],
  kup: ['{0} / 6 son bulundu.', '{0} / 6 endings found.'], kap: ['KAPSÜL {0}: hazır · 4 koltuk · rota Dünya', 'CAPSULE {0}: ready · 4 seats · course Earth']
};
function rxUse(u) {
  const t = RMV.t, k = u.u, say = (a, c, v) => showMsg(null, L2(a[0], a[1], v), c || PAL.teal), next = q => { const L = RX_SAY[q], n = RXS.seen[q] = (RXS.seen[q] === undefined ? Math.floor(Math.random() * L.length) : RXS.seen[q] + 1) % L.length; return L[n]; };
  if (k === 'su') { RXS.su = t; say(next(k)); AU.play('rustle'); } else if (k === 'lab') { RXS.lab++; RXS.labT = t; say(next(k)); stSnd('coffee'); } else if (k === 'tara') { RXS.tara = t; say(next(k)); stSnd('beep'); }
  else if (k === 'gun') { RXS.gun = (RXS.gun + 1) % WEAPON_ORDER.length; AU.play('click'); showMsg(null, WEAPONS[WEAPON_ORDER[RXS.gun]].name, PAL.gold); }
  else if (k === 'kup') { let n = 0; for (let i = 1; i <= 6; i++) if (endHas(i)) n++; say(RX_SAY.kup, PAL.gold, [n]); AU.play('click'); }
  else if (k === 'kit') { say(next(k)); AU.play('rustle'); } else if (k === 'film') { RXS.film = (RXS.film + 1) % 3; say(RX_SAY.film[RXS.film], PAL.gold); AU.play('click'); }
  else if (k === 'rot') { RXS.rot = (RXS.rot + 1) % 4; RXS.rotT = t; say(RX_SAY.rot[RXS.rot]); stSnd('beep'); } else if (k === 'rea') { RXS.rea = t; say(RX_SAY.rea[0], PAL.red); stSnd('tanks'); }
  else if (k === 'kut') { RXS.kut = t; say(next(k)); stSnd('lift'); } else if (k === 'kap') { if (hmCan()) { hmFly('down', u.i); return; } say(RX_SAY.kap, PAL.teal, [String(u.i + 1).padStart(2, '0')]); stSnd('beep'); }
}
const rxSame = (a, b) => a === b || (a > 18 && b > 18 && a < 21 && b < 21); // balkon ile güverte aynı salon
Object.assign(EN_EXACT, {
  'BATI KORİDORU': "WEST CORRIDOR",
  'GÜNEY KORİDORU': "SOUTH CORRIDOR",
  'SERA': "GREENHOUSE",
  'LABORATUVAR': "LABORATORY",
  'REVİR': "MED BAY",
  'CEPHANELİK': "ARMOURY",
  'KUPA ODASI': "TROPHY ROOM",
  'SİNEMA': "CINEMA",
  'KÖPRÜ': "BRIDGE",
  'KAPSÜL GÜVERTESİ': "CAPSULE DECK",
  'REAKTÖR': "REACTOR",
  'DEPO': "STORAGE",
  'DÜNYA’YA DÖNÜŞ': "RETURN TO EARTH",
  '▼ KAPSÜLLER': "▼ CAPSULES",
  'BİTKİLERİ SULA': "WATER THE PLANTS",
  'DENEY YAP': "DO AN EXPERIMENT",
  'TARAMADAN GEÇ': "GET SCANNED",
  'SONRAKİ SİLAH': "NEXT WEAPON",
  'KUPALARA BAK': "LOOK AT THE TROPHIES",
  'KİTAP OKU': "READ A BOOK",
  'SONRAKİ FİLM': "NEXT FILM",
  'OTUR': "SIT DOWN",
  'ROTAYI DEĞİŞTİR': "CHANGE COURSE",
  'KAPTAN KOLTUĞU': "CAPTAIN’S CHAIR",
  'REAKTÖRÜ ZORLA': "OVERLOAD THE REACTOR",
  'KASAYI AÇ': "OPEN THE CRATE",
  'KAPSÜLÜ DENETLE': "CHECK THE CAPSULE",
  'DEV İSTASYON': "GIANT STATION",
  'Lobideki uzay istasyonunda on bir yeni oda: köprü, sera, sinema, reaktör… Merdivenden aşağı in, 42 kaçış kapsülünün kapılarını gör.': "Eleven new rooms on the lobby’s space station: bridge, greenhouse, cinema, reactor… Take the stairs down and see the doors of the 42 escape capsules.",
});
try { _EN_RE = null; _EN_CACHE.clear(); } catch (e) { }
