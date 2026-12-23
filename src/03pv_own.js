/* =====================================================================
   03pv · MÜLK: gem'le ev ve araba. Profil alanı mk = { e: [alınan evler], s: başlangıç evi, c: [[tür, renk]], a: kullanılan araba } (gyBuy gibi: bir cihazdaki daha yeni profil geçerli).
   · Evler MLH: eski ev herkesindir. Çatı katları gerçek şehirde bir kulenin katıdır: mlFind her şehirde yeterince geniş en yüksek katı seçer, 03pk inPlan 'pent' der, eşyası 07wj inPent. Kasaba evleri gerçek bir evdir (t, tp), en pahalısı MERCAN MALİKANESİ (03pg 'mal', 07wr).
     Seçili ev başlangıç yeridir; odada da herkes KENDİ profilindeki evden başlar (mlSpawn), penthouse'u olmayan eski evden.
   · Araba (MLC, 25 model): oyuncunun kendi arabası TW_CARS'a eklenen own: 'ben' | oyuncu kimliği kaydıdır (yalnızca sahibi biner). Konum paketinde araba numarası ML_NO = kendi arabam;
     yeri ve rengi { t: 'rm', k: 'oc', c: [tür, renk, x, y, açı] } ile gider (mlNet), biri gelince yeniden yollanır. mlPark boş yol kenarı bulur.
   · Satın alma telefondaki NOVA İLAN uygulamasındadır (08zm, telefon 08zn): [B] tuşu, 📱 düğmesi, evdeki pano, otomobil galerisi.
   ===================================================================== */
const ML_NO = 900, ML = { go: '', pk: 0, t: 0, nk: '', sp: null, fam: [], up: false };
/* evler, ucuzdan pahalıya: t kasaba + tp ev tipi (07we_evler) ya da k şehir (kulenin üst katı); o: oda, m: m² (ilanda) */
const MLH = {
  ev: { p: 0, k: -1, ic: '🏠', o: 3, m: 120, n: ['ESKİ EV', 'OLD HOUSE', 'ANCIENNE MAISON', 'CASA VIEJA', 'СТАРЫЙ ДОМ', '老房子'], d: ['Bahçesinde kapsül pisti olan ev. Hep senin.', 'The house with the capsule pad in the garden. Always yours.', 'La maison avec la piste de capsule au jardin. Toujours à toi.', 'La casa con la pista de cápsulas en el jardín. Siempre tuya.', 'Дом с площадкой для капсулы в саду. Он всегда твой.', '花园里有太空舱平台的家，永远属于你。'] },
  kutuk: { p: 1800, t: 'cam', tp: 3, ic: '🪵', o: 2, m: 80, n: ['KÜTÜK EV', 'LOG CABIN', 'CABANE EN RONDINS', 'CABAÑA DE TRONCOS', 'БРЕВЕНЧАТЫЙ ДОМ', '原木小屋'], d: ['ÇAMKÖY’de, verandalı ve şömineli. Odunlar bizden.', 'In PINEWOOD, with a porch and a fireplace. Firewood included.', 'À PINBOIS, avec véranda et cheminée. Bois inclus.', 'En VILLAPINO, con porche y chimenea. Leña incluida.', 'В СОСНОВКЕ, с верандой и камином. Дрова в подарок.', '位于松林村，带门廊和壁炉，附送木柴。'] },
  dag: { p: 2800, t: 'cam', tp: 7, ic: '⛺', o: 2, m: 95, n: ['ÜÇGEN DAĞ EVİ', 'A-FRAME CHALET', 'CHALET TRIANGULAIRE', 'CHALET TRIANGULAR', 'ДОМ-ШАЛАШ', '三角木屋'], d: ['Çatısı yere iner, önü boydan boya cam. Çam kokusu bedava.', 'The roof reaches the ground, the front is all glass. Pine scent for free.', 'Le toit touche le sol, la façade est toute en verre. Odeur de pin offerte.', 'El tejado llega al suelo y el frente es todo cristal. Aroma a pino gratis.', 'Крыша до земли, фасад целиком из стекла. Запах сосны бесплатно.', '屋顶直抵地面，正面全玻璃，松香免费。'] },
  cift: { p: 3800, t: 'dere', tp: 9, ic: '🐓', o: 3, m: 140, n: ['ÇİFTLİK EVİ', 'FARMHOUSE', 'MAISON DE FERME', 'CASA DE CAMPO', 'ФЕРМЕРСКИЙ ДОМ', '农家大屋'], d: ['DERELİ’de, uzun verandalı. Horoz sesiyle uyanmak isteyene.', 'In RIVERSIDE, with a long porch. For those who like to wake up with the rooster.', 'À RIVE-DOUCE, avec une longue véranda. Pour ceux qui aiment le chant du coq.', 'En RIBERA, con un largo porche. Para quien quiera despertar con el gallo.', 'В ЗАРЕЧЬЕ, с длинной верандой. Для тех, кто любит просыпаться с петухами.', '位于河畔镇，带长廊，适合喜欢鸡鸣唤醒的人。'] },
  tas: { p: 5000, t: 'liman', tp: 4, ic: '🧱', o: 3, m: 130, n: ['TAŞ EV', 'STONE HOUSE', 'MAISON EN PIERRE', 'CASA DE PIEDRA', 'КАМЕННЫЙ ДОМ', '石头屋'], d: ['ESKİ LİMAN’da, begonvilli. Yazın serin, kışın sıcak.', 'In OLD HARBOUR, covered in bougainvillea. Cool in summer, warm in winter.', 'Au VIEUX-PORT, sous les bougainvilliers. Fraîche l’été, chaude l’hiver.', 'En PUERTO VIEJO, con buganvillas. Fresca en verano, cálida en invierno.', 'В СТАРОЙ ГАВАНИ, в бугенвиллеях. Летом прохладно, зимой тепло.', '位于老港镇，爬满三角梅，冬暖夏凉。'] },
  ege: { p: 6500, t: 'gunes', tp: 5, ic: '🫒', o: 3, m: 145, n: ['BEYAZ EGE EVİ', 'WHITE AEGEAN HOUSE', 'MAISON BLANCHE ÉGÉENNE', 'CASA BLANCA EGEA', 'БЕЛЫЙ ЭГЕЙСКИЙ ДОМ', '爱琴海白屋'], d: ['GÜNEŞLİ’de, mavi kubbeli ve çardaklı. Deniz yürüme mesafesinde.', 'In SUNNY BAY, with a blue dome and a pergola. The sea is a short walk away.', 'À la BAIE DU SOLEIL, dôme bleu et pergola. La mer est à deux pas.', 'En BAHÍA DEL SOL, con cúpula azul y pérgola. El mar está a un paseo.', 'В СОЛНЕЧНОЙ БУХТЕ, с синим куполом и перголой. До моря пешком.', '位于阳光湾，蓝色穹顶配凉棚，步行可到海边。'] },
  cumba: { p: 8000, t: 'cinar', tp: 6, ic: '🏯', o: 5, m: 210, n: ['CUMBALI KONAK', 'BAY-WINDOW MANOR', 'MAISON À ENCORBELLEMENT', 'CASONA CON MIRADOR', 'ОСОБНЯК С ЭРКЕРОМ', '凸窗古宅'], d: ['ÇINARLI’da, iki katlı ahşap konak. Merdiveni gıcırdar, o da süsü.', 'In PLANETREE, a two-storey wooden manor. The stairs creak, that is part of the charm.', 'Aux PLATANES, une demeure en bois à deux étages. L’escalier grince, c’est son charme.', 'En LOS PLÁTANOS, casona de madera de dos plantas. La escalera cruje, es su encanto.', 'В ПЛАТАНОВО, двухэтажный деревянный особняк. Лестница скрипит — это изюминка.', '位于梧桐镇的两层木宅，楼梯吱呀作响，别有风味。'] },
  villa: { p: 10000, t: 'gunes', tp: 1, ic: '🏡', o: 5, m: 260, n: ['MODERN VİLLA', 'MODERN VILLA', 'VILLA MODERNE', 'VILLA MODERNA', 'СОВРЕМЕННАЯ ВИЛЛА', '现代别墅'], d: ['GÜNEŞLİ’de, geniş camlı ve teraslı. Garajı var.', 'In SUNNY BAY, with large windows, a terrace and a garage.', 'À la BAIE DU SOLEIL, grandes baies vitrées, terrasse et garage.', 'En BAHÍA DEL SOL, grandes ventanales, terraza y garaje.', 'В СОЛНЕЧНОЙ БУХТЕ, с большими окнами, террасой и гаражом.', '位于阳光湾，大落地窗、露台和车库。'] },
  mercan: { p: 12000, k: 1, ic: '🌴', o: 4, m: 240, n: ['SAHİL ÇATI KATI', 'BEACH LOFT', 'LOFT DE LA PLAGE', 'LOFT DE LA PLAYA', 'ЛОФТ У ПЛЯЖА', '海滩阁楼'], d: ['MERCAN SAHİL’de, kumsala birkaç adım.', 'In CORAL BEACH, a few steps from the sand.', 'À CORAIL PLAGE, à deux pas du sable.', 'En PLAYA CORAL, a unos pasos de la arena.', 'На КОРАЛЛОВОМ БЕРЕГУ, в двух шагах от песка.', '位于珊瑚海滩，离沙滩仅几步之遥。'] },
  san: { p: 15000, k: 2, ic: '🌇', o: 4, m: 280, n: ['SAN NOVA ÇATI KATI', 'SAN NOVA LOFT', 'LOFT DE SAN NOVA', 'LOFT DE SAN NOVA', 'ЛОФТ В САН-НОВЕ', 'SAN NOVA 阁楼'], d: ['Tepe yazısını ve okyanusu gören geniş kat.', 'A wide floor with a view of the hill sign and the ocean.', 'Un grand étage avec vue sur l’enseigne et l’océan.', 'Un piso amplio con vistas al letrero y al océano.', 'Просторный этаж с видом на надпись на холме и океан.', '宽敞楼层，可远眺山顶大字与海洋。'] },
  nova: { p: 22000, k: 0, ic: '🌃', o: 5, m: 340, n: ['NOVA PENTHOUSE', 'NOVA PENTHOUSE', 'PENTHOUSE NOVA', 'ÁTICO NOVA', 'ПЕНТХАУС НОВА', 'NOVA 顶层豪宅'], d: ['NOVA CITY’nin en yüksek kulesinde. Bütün şehir ayağının altında.', 'In the tallest tower of NOVA CITY. The whole city lies below you.', 'Dans la plus haute tour de NOVA CITY. Toute la ville à tes pieds.', 'En la torre más alta de NOVA CITY. Toda la ciudad a tus pies.', 'В самой высокой башне NOVA CITY. Весь город под ногами.', '位于 NOVA CITY 最高的塔楼，整座城市尽收眼底。'] },
  mal: { p: 50000, mal: 1, ic: '🏰', o: 12, m: 1650, n: ['MERCAN MALİKANESİ', 'CORAL MANSION', 'MANOIR CORAIL', 'MANSIÓN CORAL', 'КОРАЛЛОВЫЙ ОСОБНЯК', '珊瑚庄园'], d: ['MERCAN SAHİL’in kuzeyinde, denize karşı. Havuz, jakuzi, garaj, helikopter pisti, kubbeli salon. Daha iyisi yok.', 'North of CORAL BEACH, facing the sea. Pool, jacuzzi, garage, helipad and a domed hall. Nothing beats it.', 'Au nord de CORAIL PLAGE, face à la mer. Piscine, jacuzzi, garage, héliport et hall à coupole. Rien de mieux.', 'Al norte de PLAYA CORAL, frente al mar. Piscina, jacuzzi, garaje, helipuerto y salón con cúpula. No hay nada mejor.', 'К северу от КОРАЛЛОВОГО БЕРЕГА, у моря. Бассейн, джакузи, гараж, вертолётная площадка и зал под куполом. Лучше нет.', '珊瑚海滩以北，面朝大海：泳池、按摩池、车库、直升机坪和穹顶大厅，无可比拟。'] }
};
for (const id in MLH) { _tw([MLH[id].n, MLH[id].d]); }
/* arabalar: tür 07wf CR_K (0–7) ve 07wf_cars2 (11–28); s: en yüksek hız, a: ivme (1 = sıradan). Sıra: ucuzdan pahalıya. Markalar uydurmadır. */
const ML_KT = {
  mikro: ['MİKRO', 'MICRO', 'MICRO', 'MICRO', 'МИКРО', '微型车'],
  sehir: ['ŞEHİR ARABASI', 'CITY CAR', 'CITADINE', 'COCHE URBANO', 'ГОРОДСКАЯ', '城市小车'],
  klasik: ['KLASİK', 'CLASSIC', 'CLASSIQUE', 'CLÁSICO', 'КЛАССИКА', '经典老爷车'],
  sedan: ['SEDAN', 'SEDAN', 'BERLINE', 'SEDÁN', 'СЕДАН', '轿车'],
  steysin: ['STEYŞIN', 'STATION WAGON', 'BREAK', 'FAMILIAR', 'УНИВЕРСАЛ', '旅行车'],
  van: ['MİNİBÜS', 'VAN', 'MONOSPACE', 'FURGONETA', 'МИНИВЭН', '面包车'],
  eskip: ['ESKİ PİKAP', 'OLD PICKUP', 'VIEUX PICK-UP', 'CAMIONETA ANTIGUA', 'СТАРЫЙ ПИКАП', '老皮卡'],
  pikap: ['PİKAP', 'PICKUP', 'PICK-UP', 'CAMIONETA', 'ПИКАП', '皮卡'],
  suv: ['ARAZİ ARACI', 'SUV', 'SUV', 'TODOTERRENO', 'ВНЕДОРОЖНИК', '越野车'],
  jip: ['DAĞ JİPİ', 'OFF-ROADER', 'FRANCHISSEUR', 'TODOTERRENO DURO', 'ДЖИП', '硬派越野'],
  karavan: ['KARAVAN', 'CAMPER VAN', 'CAMPING-CAR', 'AUTOCARAVANA', 'АВТОДОМ', '房车'],
  ev: ['ELEKTRİKLİ', 'ELECTRIC', 'ÉLECTRIQUE', 'ELÉCTRICO', 'ЭЛЕКТРОКАР', '电动车'],
  kupe: ['KUPE', 'COUPE', 'COUPÉ', 'CUPÉ', 'КУПЕ', '双门跑车'],
  kros: ['KROS KUPE', 'CROSSOVER', 'CROSSOVER', 'CROSSOVER', 'КРОССОВЕР', '跨界车'],
  acik: ['ÜSTÜ AÇIK', 'ROADSTER', 'CABRIOLET', 'DESCAPOTABLE', 'РОДСТЕР', '敞篷车'],
  retro: ['RETRO', 'RETRO CRUISER', 'RÉTRO', 'RETRO', 'РЕТРО', '复古车'],
  kasli: ['KASLI SPOR', 'MUSCLE CAR', 'MUSCLE CAR', 'MUSCLE CAR', 'МАСЛКАР', '肌肉车'],
  luks: ['LÜKS SEDAN', 'LUXURY SEDAN', 'BERLINE DE LUXE', 'SEDÁN DE LUJO', 'ЛЮКС-СЕДАН', '豪华轿车'],
  dev: ['DEV PİKAP', 'MONSTER PICKUP', 'PICK-UP GÉANT', 'PICKUP GIGANTE', 'МОНСТР-ПИКАП', '巨轮皮卡'],
  spor: ['SPOR ARABA', 'SPORTS CAR', 'VOITURE DE SPORT', 'DEPORTIVO', 'СПОРТКАР', '跑车'],
  yaris: ['YARIŞ ARABASI', 'RACE CAR', 'VOITURE DE COURSE', 'COCHE DE CARRERAS', 'ГОНОЧНАЯ', '赛车'],
  limo: ['LİMUZİN', 'LIMOUSINE', 'LIMOUSINE', 'LIMUSINA', 'ЛИМУЗИН', '加长轿车'],
  super: ['SÜPER SPOR', 'SUPERCAR', 'SUPERCAR', 'SUPERDEPORTIVO', 'СУПЕРКАР', '超级跑车'],
  hiper: ['HİPER SPOR', 'HYPERCAR', 'HYPERCAR', 'HIPERDEPORTIVO', 'ГИПЕРКАР', '极速超跑'],
  altin: ['ALTIN HİPER', 'GOLD HYPERCAR', 'HYPERCAR EN OR', 'HIPERDEPORTIVO DE ORO', 'ЗОЛОТОЙ ГИПЕРКАР', '黄金超跑']
};
for (const k in ML_KT) ML_KT[k] = _tw([ML_KT[k]])[0];
const MLC = [{ k: 11, p: 800, m: 'LODOS PİRE', t: 'mikro', s: 0.82, a: 0.85 },
  { k: 1, p: 1200, m: 'LODOS CİTY', t: 'sehir', s: 0.9, a: 0.95 },
  { k: 6, p: 1600, m: 'NOVA 1967', t: 'klasik', s: 0.86, a: 0.85 },
  { k: 0, p: 2000, m: 'NOVA S2', t: 'sedan', s: 1, a: 1 },
  { k: 12, p: 2300, m: 'NOVA AİLE', t: 'steysin', s: 1, a: 0.98 },
  { k: 3, p: 2500, m: 'KAYA TAŞIR', t: 'van', s: 0.9, a: 0.85 },
  { k: 28, p: 2800, m: 'KAYA 1952', t: 'eskip', s: 0.86, a: 0.9 },
  { k: 4, p: 3400, m: 'KAYA P4', t: 'pikap', s: 0.96, a: 1.05 },
  { k: 2, p: 4000, m: 'KAYA DORUK', t: 'suv', s: 1, a: 1.05 },
  { k: 18, p: 4800, m: 'KAYA DAĞCI', t: 'jip', s: 0.94, a: 1.15 },
  { k: 24, p: 5200, m: 'KAYA GEZGİN', t: 'karavan', s: 0.86, a: 0.8 },
  { k: 20, p: 6000, m: 'VOLTA E1', t: 'ev', s: 1.08, a: 1.7 },
  { k: 13, p: 7000, m: 'NOVA GT', t: 'kupe', s: 1.13, a: 1.3 },
  { k: 26, p: 7800, m: 'ZİRVE X', t: 'kros', s: 1.1, a: 1.25 },
  { k: 15, p: 8800, m: 'LODOS RÜZGÂR', t: 'acik', s: 1.15, a: 1.4 },
  { k: 25, p: 9500, m: 'ZİRVE 1959', t: 'retro', s: 1, a: 1 },
  { k: 14, p: 11000, m: 'NOVA KASIRGA', t: 'kasli', s: 1.2, a: 1.55 },
  { k: 16, p: 13000, m: 'ZİRVE ROYAL', t: 'luks', s: 1.16, a: 1.3 },
  { k: 19, p: 15000, m: 'KAYA DEV', t: 'dev', s: 1, a: 1.5 },
  { k: 5, p: 17000, m: 'ŞİMŞEK S', t: 'spor', s: 1.26, a: 1.65 },
  { k: 23, p: 20000, m: 'NOVA YARIŞ', t: 'yaris', s: 1.36, a: 2 },
  { k: 17, p: 22000, m: 'ZİRVE LİMUZİN', t: 'limo', s: 1.06, a: 0.95 },
  { k: 21, p: 28000, m: 'ŞİMŞEK SÜPER', t: 'super', s: 1.44, a: 2.2 },
  { k: 22, p: 38000, m: 'ŞİMŞEK HİPER', t: 'hiper', s: 1.56, a: 2.6 },
  { k: 27, p: 60000, m: 'ŞİMŞEK ALTIN', t: 'altin', s: 1.62, a: 2.8 }];
for (const q of MLC) q.n = ML_KT[q.t]; const MLCM = {}; for (const q of MLC) MLCM[q.k] = q; const ML_P0 = { s: 1, a: 1 }, mlPerf = c => c.jet ? ML_P0 : MLCM[crKind(c)] || ML_P0;
/* otomobil galerileri: her şehirde başka altı araba (07wj) */
const ML_GL = [[13, 2, 20, 16, 4, 0], [15, 25, 28, 24, 18, 11], [21, 22, 14, 23, 19, 27]], mlGal = q => ML_GL[CY_C.reduce((a, c) => Math.hypot(c.x - q.cx, c.y - q.cy) < Math.hypot(a.x - q.cx, a.y - q.cy) ? c : a).k];
const ML_T = _tw([
  ['MÜLKLERİM', 'MY PROPERTY', 'MES BIENS', 'MIS PROPIEDADES', 'МОЯ СОБСТВЕННОСТЬ', '我的资产'], ['EVLER', 'HOMES', 'MAISONS', 'CASAS', 'ДОМА', '房产'], ['ARABALAR', 'CARS', 'VOITURES', 'COCHES', 'МАШИНЫ', '汽车'], ['SATIN AL', 'BUY', 'ACHETER', 'COMPRAR', 'КУПИТЬ', '购买'], // 0–3
  ['BURADAN BAŞLA', 'START HERE', 'COMMENCER ICI', 'EMPEZAR AQUÍ', 'НАЧИНАТЬ ЗДЕСЬ', '从这里开始'], ['BURADAN BAŞLIYORSUN', 'YOU START HERE', 'TU COMMENCES ICI', 'EMPIEZAS AQUÍ', 'ТЫ НАЧИНАЕШЬ ЗДЕСЬ', '你从这里开始'], ['YANIMA GETİR', 'BRING IT HERE', 'FAIS-LA VENIR', 'TRÁELO AQUÍ', 'ПОДАТЬ СЮДА', '开到我身边'], ['KULLAN', 'USE THIS', 'UTILISER', 'USAR', 'ВЫБРАТЬ', '使用'], // 4–7
  ['KAPAT', 'CLOSE', 'FERMER', 'CERRAR', 'ЗАКРЫТЬ', '关闭'], ['Yeterli gem yok.', 'Not enough gems.', 'Pas assez de gems.', 'No tienes suficientes gemas.', 'Не хватает гемов.', '宝石不足。'], ['Hayırlı olsun! Artık senin.', 'Congratulations! It is yours now.', 'Félicitations ! C’est à toi.', '¡Enhorabuena! Ya es tuyo.', 'Поздравляем! Теперь это твоё.', '恭喜！现在归你了。'], ['Araban yakında, yolun kenarında.', 'Your car is nearby, at the roadside.', 'Ta voiture est tout près, au bord de la route.', 'Tu coche está cerca, junto a la carretera.', 'Машина рядом, у обочины.', '你的车就停在附近的路边。'], // 8–11
  ['Arabanı yalnızca açık havada, bir yolun yakınında çağırabilirsin.', 'You can only call your car outdoors, near a road.', 'Tu peux appeler ta voiture seulement dehors, près d’une route.', 'Solo puedes llamar a tu coche al aire libre, cerca de una carretera.', 'Машину можно вызвать только на улице, рядом с дорогой.', '只能在户外的道路附近叫车。'], ['Bir sonraki girişinde bu evde başlarsın. İstersen şimdi git.', 'Next time you start in this home. You can also go now.', 'La prochaine fois, tu commences ici. Tu peux aussi y aller maintenant.', 'La próxima vez empiezas aquí. También puedes ir ahora.', 'В следующий раз ты начнёшь здесь. Можно пойти и сейчас.', '下次将从这个家开始，也可以现在就去。'], ['ŞİMDİ GİT', 'GO NOW', 'Y ALLER', 'IR AHORA', 'ПЕРЕЙТИ', '现在去'], ['RENK', 'COLOUR', 'COULEUR', 'COLOR', 'ЦВЕТ', '颜色'], // 12–15
  ['SATILIK', 'FOR SALE', 'À VENDRE', 'EN VENTA', 'ПРОДАЁТСЯ', '出售'], ['EVİN', 'YOUR HOME', 'TA MAISON', 'TU CASA', 'ТВОЙ ДОМ', '你的家'], ['İSTASYONA ÇIK', 'GO TO THE STATION', 'ALLER À LA STATION', 'IR A LA ESTACIÓN', 'НА СТАНЦИЮ', '前往空间站'], ['KULLANILAN ARABAN', 'YOUR CURRENT CAR', 'TA VOITURE ACTUELLE', 'TU COCHE ACTUAL', 'ТЕКУЩАЯ МАШИНА', '当前座驾'], // 16–19
  ['Gem ile ev ve araba alabilirsin: {0}', 'You can buy homes and cars with gems: {0}', 'Achète des maisons et des voitures avec des gems : {0}', 'Compra casas y coches con gemas: {0}', 'Покупай дома и машины за гемы: {0}', '可以用宝石购买房子和汽车：{0}'] // 20
]), mlT = i => stL(ML_T[i]);
const mlMine = () => { const p = SHOP.prof || SHOP.load(); return p.mk || { e: [], s: 'ev', c: [], a: 0 }; }, mlHas = id => id === 'ev' || mlMine().e.includes(id);
function mlFix(p) {
  const m = p.mk && typeof p.mk === 'object' ? p.mk : null; if (!m) { delete p.mk; return p; } const e = Array.isArray(m.e) ? m.e.filter((id, i, a) => MLH[id] && id !== 'ev' && a.indexOf(id) === i) : [], S = new Set(), c = Array.isArray(m.c) ? m.c.filter(q => Array.isArray(q) && MLCM[q[0]] && q[1] >= 0 && q[1] < 9 && !S.has(q[0]) && S.add(q[0])).map(q => [q[0] | 0, q[1] | 0]) : [];
  if (!e.length && !c.length) delete p.mk; else p.mk = { e, s: e.includes(m.s) ? m.s : 'ev', c, a: c.some(q => q[0] === m.a) ? m.a : c.length ? c[0][0] : 0 }; return p;
}
const mlProf = () => { const p = SHOP.prof || SHOP.load(); return p.mk || (p.mk = { e: [], s: 'ev', c: [], a: 0 }); };
/* al / seç / boya → 'ok' | 'gems' | 'owned' | 'bad' */
function mlBuyHome(id) { const H = MLH[id], p = SHOP.prof || SHOP.load(); if (!H || !H.p) return 'bad'; if (mlHas(id)) return 'owned'; if (p.gems < H.p) return 'gems'; const m = mlProf(); p.gems -= H.p; m.e.push(id); m.s = id; SHOP.bump(); return 'ok'; }
function mlPick(id) { if (!mlHas(id)) return 'bad'; if (id === 'ev' && !(SHOP.prof || SHOP.load()).mk) return 'ok'; mlProf().s = id; mlFix(SHOP.prof); SHOP.bump(); return 'ok'; }
function mlBuyCar(k, c) { const C = MLCM[k], p = SHOP.prof || SHOP.load(); if (!C) return 'bad'; const m = mlProf(); if (m.c.some(q => q[0] === k)) { mlFix(p); return 'owned'; } if (p.gems < C.p) { mlFix(p); return 'gems'; } p.gems -= C.p; m.c.push([k, clamp(c | 0, 0, 8)]); m.a = k; SHOP.bump(); mlSync(); return 'ok'; }
function mlUse(k) { const m = mlMine(); if (!m.c.some(q => q[0] === k)) return 'bad'; m.a = k; SHOP.bump(); mlSync(); return 'ok'; }
function mlPaint(k, c) { const q = mlMine().c.find(z => z[0] === k); if (!q) return 'bad'; q[1] = clamp(c | 0, 0, 8); SHOP.bump(); mlSync(); return 'ok'; }
/* ---------- evler ---------- */
/* her şehirde, eni ve boyu yeterli en yüksek kat (NOVA CITY'de NOVA KULESİ öncelikli) */
function mlFind() {
  for (const id in MLH) MLH[id].q = null; const B = {}; for (const [i, j] of cyCells()) { const b = cyBlk(i, j), c = cyCty(i, j).k; if (b) for (const q of b.B) { if (q.skel || q.ev || q.vl || q.film || q.sah || q.st > 8 || q.h < 400) continue; const n = inCity(b, q); for (let f = inCount(n); f > 1; f--) { const d = inDim(n, f); if (Math.min(d[0], d[1]) < 430) continue; const s = inBase(n, f) + (q.job === 'nova' ? 9000 : 0); if (!B[c] || s > B[c][0]) B[c] = [s, n, f]; break; } } }
  for (const id in MLH) { const Hm = MLH[id], z = B[Hm.k]; if (z) { Hm.q = z[1]; Hm.f = z[2]; } else if (Hm.mal) { Hm.q = inMal(); Hm.f = 0; } else if (Hm.t) { const T = CY_TN.find(t => t.id === Hm.t); let b = null, bd = 1e9; for (const e of cyTowns()) { if (e.t !== Hm.t || e.k !== 'ev' || e.tp !== Hm.tp) continue; const d = Math.abs(Math.hypot(e.cx - T.x, e.cy - T.y) - T.r * 0.55); if (d < bd) { bd = d; b = e; } } if (b) { Hm.q = inEv(b); Hm.f = 0; } } }
}
const mlQ = id => { if (MLH.nova.q === undefined) mlFind(); return id !== 'ev' && MLH[id] && MLH[id].q ? MLH[id] : null; };
function mlAt(q, f) { if (!q || q.tw || q.mt !== undefined || !q.hm && f < 2) return ''; if (MLH.nova.q === undefined) mlFind(); for (const id in MLH) if (MLH[id].q === q && (q.hm || MLH[id].f === f)) return id; return ''; }
/* haritadaki ev işareti: seçili evim (küçük haritanın kenarında hep görünür) */
const mlHome = m => { const s = mlMine().s; return s === 'ev' ? m[2] === '🏠' : m[3] === MLH[s].n[0]; };
const mlIn = () => IN.on ? mlAt(IN.q, IN.f) : '';
/* çatı katına geç; ML.sp: inPent'in bıraktığı giriş noktası */
function mlGo(id) { const H = mlQ(id), me = RM.me; if (!H || !me) return false; if (TWD.c) twCarOut(true); if (ST.bed >= 0) stBed(-1); if (IN.on) inReset(); inGo(H.q, H.f); const s = ML.sp; if (s) { let b = null; for (let r = 0; r < 150 && !b; r += 12) for (let k = 0; k < 12 && !b; k++) { const x = s[0] + Math.cos(k * 0.524) * r, y = s[1] + Math.sin(k * 0.524) * r; if (inFree(x, y, PR + 2)) b = [x, y]; } if (b) { me.x = b[0]; me.y = b[1]; } LOOK.yaw = me.ang = Math.atan2(s[3] - me.y, s[2] - me.x); } LOOK.pitch = -0.04; HM.fade = 1; return true; }
/* eski eve dön (panelden) */
function mlGoOld() { const me = RM.me, s = hmSpot(0); if (!me) return; if (TWD.c) twCarOut(true); if (ST.bed >= 0) stBed(-1); if (IN.on) inReset(); if (TWM.on) twmOut(true); me.x = s[0]; me.y = s[1]; me.jz = me.jvz = 0; LOOK.yaw = me.ang = 1.25; LOOK.pitch = 0; HM.fade = 1; }
/* odaya girerken (08w rmEnter): seçili evim çatı katıysa oradan başlarım; dünya hazır olunca (07ac) hmTick içeri alır */
function mlSpawn() { ML.go = ''; ML.pk = 1; ML.nk = ''; const me = RM.me; if (!me || !hmStart()) return; const s = mlMine().s, H = s !== 'ev' && mlHas(s) ? mlQ(s) : null; if (!H) return; ML.go = s; me.x = H.q.cx + 10; me.y = H.q.cy - H.q.d * 0.3; }
/* ---------- araba ---------- */
function mlCar(id) { let c = TW_CARS.find(q => q.own === id); if (!c) { c = { i: TW_CARS.length, x: -9e5, y: -9e5, a: 0, c: 0, v: 0, s: 0, by: null, k: 0, own: id }; TW_CARS.push(c); } return c; }
const mlNo = c => c.own ? ML_NO : c.i + 1;
/* seçili arabanın görünüşünü uygula */
function mlSync() { const m = mlMine(), q = m.c.find(z => z[0] === m.a); if (!q) return null; const c = mlCar('ben'); if (c.k !== q[0]) { c.dm = 0; c.dn = null; c.dv = (c.dv || 0) + 1; c.mv = ''; } c.k = q[0]; c.c = q[1]; return c; }
/* (tx, ty) yakınında boş yol kenarı: şehir ızgarası, kasaba caddeleri, kıvrımlı yollar; bulunamazsa açık düzlük → [x, y, açı] ya da null */
function mlSpot(c, tx, ty, mn) {
  let b = null, bd = 1e9; const px = c.x, py = c.y, me = RM.me; c.x = c.y = -9e5; const ok = (x, y, a) => { const d = Math.hypot(x - tx, y - ty); if (d >= bd || d < (mn || 0) || d > 1700) return; if (!IN.on && Math.hypot(x - me.x, y - me.y) < 86) return; if (TW_CARS.some(q => q !== c && Math.abs(q.x - x) < 230 && Math.abs(q.y - y) < 230 && Math.hypot(q.x - x, q.y - y) < 212) || twCarHits(c, x, y, a)) return; b = [x, y, a]; bd = d; };
  if (cyOn(tx, ty) || cyGrid(tx, ty)) { const i0 = Math.round((tx - CY.x0) / CY.P), j0 = Math.round((ty - CY.y0) / CY.P); for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) { const X = cyVX(i), Y = cyVY(j); for (let u = 420; u <= CY.P - 420; u += 60) { if (cyStH(i, j)) { ok(X + u, Y - 164, 0); ok(X + u, Y + 164, Math.PI); } if (cyStV(i, j)) { ok(X + 164, Y + u, Math.PI / 2); ok(X - 164, Y + u, -Math.PI / 2); } } } }
  if (!cyGrid(tx, ty)) { for (const r of TW_RD) { const h = r[2] - r[0] > r[3] - r[1]; for (let u = (h ? r[0] : r[1]) + 130; u < (h ? r[2] : r[3]) - 120; u += 60) { if (TW_RD.some(z => z !== r && twR4(h ? u : (r[0] + r[2]) / 2, h ? (r[1] + r[3]) / 2 : u, [z], 190))) continue; if (h) { ok(u, r[1] + 48, 0); ok(u, r[3] - 48, Math.PI); } else { ok(r[0] + 48, u, -Math.PI / 2); ok(r[2] - 48, u, Math.PI / 2); } } } }
  for (const [L, w] of (cyOn(tx, ty) ? CY_CV.map((P, i) => [P, TW_CR + CY_CO[i] - 46]) : TW_CV.map(P => [P, TW_CR - 46]))) { if (cyOn(tx, ty) && w > 300) continue; for (let i = 2; i < L.length - 2; i++) { const p = L[i]; if (Math.abs(p[0] - tx) > 1500 || Math.abs(p[1] - ty) > 1500) continue; const a = Math.atan2(L[i + 1][1] - L[i - 1][1], L[i + 1][0] - L[i - 1][0]); ok(p[0] - Math.sin(a) * w, p[1] + Math.cos(a) * w, a); ok(p[0] + Math.sin(a) * w, p[1] - Math.cos(a) * w, a + Math.PI); } }
  if (!b) for (let r = Math.max(130, mn || 0); r < 900 && !b; r += 45) for (let q = 0; q < 20 && !b; q++) { const w = q * 0.314, x = tx + Math.cos(w) * r, y = ty + Math.sin(w) * r; if (rmZone(x, y) !== 30 || cyOn(x, y) && cyLand0(x, y) < 60) continue; for (const a of [0, Math.PI / 2, 0.8, -0.8]) ok(x, y, a); }
  c.x = px; c.y = py; return b;
}
/* arabam: yanıma (ya da verilen yerin yanına) gelsin */
function mlCall(tx, ty, mn) { const c = mlSync(); if (!c || c.by) return false; const s = mlSpot(c, tx, ty, mn); if (!s) return false; c.x = s[0]; c.y = s[1]; c.a = s[2]; c.s = 0; c.v = 0; c.br = false; ML.nk = ''; return true; }
/* oturum başında: seçili evin kapısına yakın */
function mlCarHome() { const m = mlMine(); if (!m.c.length) return; const H = m.s !== 'ev' ? mlQ(m.s) : null, D = H && H.q.D; if (H && H.q.mal) { const c = mlSync(); if (c && !c.by) { c.x = H.q.cx + 440; c.y = H.q.cy - 210; c.a = 1.2; c.s = c.v = 0; ML.nk = ''; } return; } // malikanenin avlusu
  mlCall(D ? D[0] + Math.cos(D[2]) * 60 : 6960, D ? D[1] + Math.sin(D[2]) * 60 : 1212, 0); }
/* oda: arabamın yeri ve rengi herkese gider; değişince ve biri gelince */
function mlNet(dt) {
  if (RM.sp || NET.mode === 'off' || (ML.t += dt) < 0.8) return; ML.t = 0; for (const c of TW_CARS) if (c.own && c.own !== 'ben' && !RM.P[c.own]) { c.x = c.y = -9e5; c.by = null; }
  const c = TW_CARS.find(q => q.own === 'ben'); if (c && c.by) return; const s = c && c.x > -8e5 ? [c.k, c.c, Math.round(c.x), Math.round(c.y), r2(c.a)] : 0, k = JSON.stringify(s) + Object.keys(RM.P).filter(id => !RM.P[id].rb && RM.P[id].got).sort().join(); if (k === ML.nk) return; ML.nk = k; if (s) rmSend({ k: 'oc', c: s });
}
function mlRecv(id, a) { if (!id || id === G.myId || !Array.isArray(a) || a.length < 5) return false; const k = a[0] | 0; if (!MLCM[k]) return false; const c = mlCar(id), n = [rmNum(a[2], -2e5, 2e5), rmNum(a[3], -2e5, 2e5), rmNum(a[4], -99, 99)]; c.k = k; c.c = clamp(a[1] | 0, 0, 8); if (!c.by) { c.x = n[0]; c.y = n[1]; c.a = n[2]; } return true; }
/* her kare (03pb hmTick) */
function mlTick(dt) { telTick(dt); nvTick(dt); if (ML.go) { const s = ML.go; ML.go = ''; mlGo(s); } if (ML.pk && TW.on) { ML.pk = 0; mlCarHome(); } mlNet(dt);
  if (!ML.hn && TW.on && !HM.fly && !ST.on && !UI.overlay && (ML.ht = (ML.ht || 0) + dt) > 16) { ML.hn = 1; let s = '1'; try { s = localStorage.getItem('spk_mlh'); localStorage.setItem('spk_mlh', '1'); } catch (e) { } if (!s) showMsg('📱 ' + telT('tel'), telT('ad', IS_TOUCH ? '📱' : padOn() ? 'D-PAD ↑' : '[' + kbLabel('buy') + ']'), PAL.gold, 6); } // ilk kez: nereden alınır
}
/* çatı katındaki yerler */
function mlUseAt(u) { if (u.u === 'piy') twTune({ i: Math.floor(RMV.t) }); else if (u.u === 'pano') mlOpen('ev', mlIn()); else if (u.u === 'car') mlOpen('car', u.kd); else if (u.u === 'yat') stBed(ML_BD); else if (u.u === 'kap') { const F = () => { hmFly('up'); if (HM.fly) HM.fly.t = HM_T.up[0]; }; if (IN.on) inReset(); F(); } }
const ML_BD = ST_BED.length; ST_BED.push([0, 0, 0, 50, 0.42]);
