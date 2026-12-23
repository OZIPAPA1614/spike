/* =====================================================================
   03pw · ŞEHİR HAYATI: haritadan taksiyle yolculuk, kamu binaları (hastane, polis, itfaiye, okul, banka), polis ve ambulans araçları, sokak satıcıları ve müzisyenler. Gökyüzü trafiği ve bütün çizim 07wq.
   · lfSvc(): her şehirde beş bina, bloklardan sabit seçilir (herkeste aynı). lfVen(): park / meydan / sahil kenarındaki tezgâhlar; LF.m çarpışma için blok anahtarıyla tutulur.
   ===================================================================== */
const LF = { S: null, V: null, m: new Map(), P: [], sel: null, tx: null, L: '' };
const LF_K = {
  hast: { ic: '🏥', c: ['#ffffff', '#d8232f'], n: ['ŞEHİR HASTANESİ', 'CITY HOSPITAL', 'HÔPITAL', 'HOSPITAL', 'БОЛЬНИЦА', '市立医院'] }, polis: { ic: '👮', c: ['#143a86', '#ffffff'], n: ['POLİS MERKEZİ', 'POLICE STATION', 'COMMISSARIAT', 'COMISARÍA', 'ПОЛИЦИЯ', '警察局'] },
  itfa: { ic: '🚒', c: ['#c21d1d', '#ffe9b0'], n: ['İTFAİYE', 'FIRE STATION', 'POMPIERS', 'BOMBEROS', 'ПОЖАРНАЯ ЧАСТЬ', '消防站'] }, okul: { ic: '🏫', c: ['#e8a51c', '#2a1c08'], n: ['ŞEHİR OKULU', 'CITY SCHOOL', 'ÉCOLE', 'ESCUELA', 'ШКОЛА', '市立学校'] }, banka: { ic: '🏦', c: ['#0f5a44', '#f4dc9a'], n: ['NOVA BANKASI', 'NOVA BANK', 'BANQUE NOVA', 'BANCO NOVA', 'БАНК NOVA', 'NOVA 银行'] }
};
for (const k in LF_K) _tw([LF_K[k].n]);
const LF_T = _tw([['TAKSİYLE GİT', 'GO BY TAXI', 'Y ALLER EN TAXI', 'IR EN TAXI', 'ЕХАТЬ НА ТАКСИ', '打车前往'], ['İyi yolculuklar!', 'Have a good trip!', 'Bon voyage !', '¡Buen viaje!', 'Счастливого пути!', '一路顺风！'], ['Sol tık: ortadaki yeri seç, yine sol tık: taksiyle git', 'Left click: pick the place in the middle, click again: go by taxi', 'Clic gauche : choisir le lieu au centre, encore un clic : y aller en taxi', 'Clic izquierdo: elegir el lugar del centro, otro clic: ir en taxi', 'Левая кнопка: выбрать место в центре, ещё раз: ехать на такси', '左键：选择中间的地点，再次点击：打车前往'], ['Şu an taksi çağıramazsın.', 'You cannot call a taxi right now.', 'Tu ne peux pas appeler un taxi maintenant.', 'Ahora no puedes pedir un taxi.', 'Сейчас нельзя вызвать такси.', '现在无法叫出租车。']]), lfT = i => stL(LF_T[i]);
const LF_SAY = {
  simit: _tw([['Taze simit! Fırından yeni çıktı, buyur.', 'Fresh simit! Straight from the oven, here you go.', 'Simit tout frais ! Il sort du four, tiens.', '¡Simit recién hecho! Acaba de salir del horno, toma.', 'Свежий симит! Только из печи, держи.', '新鲜的芝麻圈！刚出炉，请拿好。'], ['Bir tane de martılara al istersen.', 'Get one for the seagulls too, if you like.', 'Prends-en un pour les mouettes aussi, si tu veux.', 'Llévate otro para las gaviotas, si quieres.', 'Возьми ещё один для чаек.', '也给海鸥带一个吧。']]),
  misir: _tw([['Közde mısır! Tuzu bol, afiyet olsun.', 'Grilled corn! Plenty of salt, enjoy.', 'Maïs grillé ! Bien salé, régale-toi.', '¡Maíz a la brasa! Con mucha sal, que aproveche.', 'Кукуруза на углях! Соли не жалел, угощайся.', '炭烤玉米！盐撒得足，慢用。'], ['Kahramanımıza ikram, para istemez.', 'On the house for our hero.', 'C’est offert pour notre héros.', 'Invita la casa para nuestro héroe.', 'Для нашего героя бесплатно.', '请我们的英雄吃，不要钱。']]),
  muzik: _tw([['Bu şarkı NOVA için. İyi dinlemeler!', 'This song is for NOVA. Enjoy!', 'Cette chanson est pour NOVA. Bonne écoute !', 'Esta canción es para NOVA. ¡Que la disfrutes!', 'Эта песня для NOVA. Приятного вечера!', '这首歌献给 NOVA，请欣赏！'], ['Bir istek parçan var mı? Hepsini bilirim.', 'Any requests? I know them all.', 'Une demande spéciale ? Je les connais toutes.', '¿Alguna petición? Me las sé todas.', 'Есть любимая песня? Я знаю все.', '想点歌吗？我全都会。']])
};
const LF_L = [{ g: 'm', sk: 2, hr: ['sapka', 1], sh: 3, lg: 2, x: 'onluk biyik' }, { g: 'f', sk: 1, hr: ['ortu', 1], sh: 6, lg: 1, x: 'onlukk etek' }, { g: 'm', sk: 0, hr: ['uzun', 2], sh: 9, lg: 0, x: 'gozluk' }];
/* kamu binaları */
function lfSvc() {
  if (LF.S) return LF.S; const O = []; for (const c of CY_C) { const L = []; for (const [i, j] of cyCells()) { if (cyCty(i, j) !== c) continue; const b = cyBlk(i, j); if (!b || CY_JOB[b.k] || /^(villa|ev|park|saha|sahne|film|arena|insaat|oto|avm|sahil)$/.test(b.k)) continue; for (const q of b.B) { if (q.skel || q.st > 7 || q.h < 230 || q.h > 1000 || q.job) continue; L.push([_rnd(i * 5.3 + j * 9.7 + q.n * 2.1), b, q]); } } L.sort((a, b) => a[0] - b[0]); const U = [];
    for (const k in LF_K) { const z = L.find(([, b, q]) => !U.some(u => u[0] === b || Math.hypot(u[1].cx - q.cx, u[1].cy - q.cy) < 2700)) || L.find(([, b]) => !U.some(u => u[0] === b)); if (!z) continue; U.push([z[1], z[2]]); z[2].svc = k; O.push({ k, q: z[2], D: cyDoor(z[1], z[2]), x: z[2].cx, y: z[2].cy }); } } return LF.S = O;
}
/* satıcılar: üç türden sırayla; [x, y, açı, tür] */
function lfVen() {
  if (LF.V) return LF.V; LF.V = []; const O = []; let n = 0; for (const [i, j] of cyCells()) { const b = cyBlk(i, j); if (!b || !/^(park|meydan|sahil|sahne|avm|nova)$/.test(b.k)) continue; let ok = null; for (const [u, v, a] of [[0.3, 44, -Math.PI / 2], [0.7, 44, -Math.PI / 2], [0.42, 44, -Math.PI / 2], [0.58, 60, -Math.PI / 2]]) { const x = b.x0 + b.L * u, y = b.y0 + v; if (!cyHit(x, y, 46) && !cyHit(x, y - 60, 20)) { ok = [x, y, a]; break; } } if (!ok) continue; const k = ['simit', 'muzik', 'misir'][n % 3], q = { x: ok[0], y: ok[1], a: ok[2], k, n: n++ }; O.push(q); const K = cyKey(i, j), L = LF.m.get(K); L ? L.push(q) : LF.m.set(K, [q]); } return LF.V = O;
}
/* tezgâhın sağlam kutusu */
function lfHit(x, y, r) { const g = LF.V && cyGrid(x, y), L = g && LF.m.get(cyKey(g.i, g.j)); if (L) for (const q of L) if (q.k !== 'muzik' && Math.abs(x - q.x) < 42 + r && Math.abs(y - q.y) < 20 + r) return true; return false; }
/* yakındaki satıcı insanlar (twFolk'a katılır) */
function lfTick() {
  const me = RM.me; if (!me || !cyOn(me.x, me.y) || IN.on || !HWM.ok) { LF.P = []; return; } if ((LF.t = (LF.t || 0) + 1) % 20) return; const N = tdNight(), L = lfVen().filter(q => Math.hypot(q.x - me.x, q.y - me.y) < 2300 && !(N && q.k === 'simit')); if (L.length === LF.P.length && L.every((q, i) => LF.P[i].lf === q)) return;
  LF.P = L.map(q => q.p || (q.p = (() => { const t = ['simit', 'misir', 'muzik'].indexOf(q.k), a = q.a, bk = q.k === 'muzik' ? 0 : -40; return { id: 'lf' + t, lf: q, l: LF_L[t], n: ['Simitçi', 'Mısırcı', 'Müzisyen'][t], i: 900 + q.n, x: q.x + Math.cos(a) * bk, y: q.y + Math.sin(a) * bk, ang: a, ca: a, act: q.k === 'muzik' ? 'dance' : 'stand', spd: 0, ph: q.n, h: 0, hy: 0, vis: 1, lines: LF_SAY[q.k], ti: undefined }; })()));
}
/* konuşunca (twTalk'tan sonra): ikram ya da şarkı */
function lfGive(p) { if (!p.lf) return; if (p.lf.k === 'muzik') twTune({ i: Math.floor(RMV.t) }); else TW.item = { k: p.lf.k, t: 26 }; TW.hearts = RMV.t; }
/* ---------- taksi: haritada bir işarete dokun ---------- */
function lfPick(x, y, r) { // ekran noktası → en yakın işaret
  const v = KP.v, B = v && v.k; if (!B || !KP.P) return false; let b = null, bd = r || 24; for (const m of B === KPM.b.c ? kpMarksC() : B === KPM.b.t ? kpMarks('t') : []) { const p = KP.P(m[0], m[1]), d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; b = m; } } LF.sel = b; if (b) AU.play('click'); return !!b;
}
/* TAB haritası (fare kilitli): ortadaki yere tıkla, yine tıkla */
function lfClick() { if (!KP.v || KP.big || IS_TOUCH) return false; if (LF.sel && lfCan()) { const p = KP.P && KP.P(LF.sel[0], LF.sel[1]); if (p && Math.hypot(p[0] - W / 2, p[1] - H / 2) < 90) { lfTaxi(LF.sel); return true; } } lfPick(W / 2, H / 2, 60); return true; }
const lfCan = () => hmOnEarth() && !TWM.on && !ST.on && !SP.k && rmPh() === 'idle' && rmZone(RM.me.x, RM.me.y) !== 33;
function lfTaxi(m) {
  const me = RM.me; if (!m || !lfCan()) { showMsg(null, lfT(3), PAL.red); return false; } if (TWD.c) twCarOut(true); if (ST.bed >= 0) stBed(-1); if (IN.on) inReset(); let b = null; for (let r = 0; r < 2600 && !b; r += r < 400 ? 34 : 90) for (let k = 0, n = r ? 16 : 1; k < n && !b; k++) { const x = m[0] + Math.cos(k / n * TAU) * r, y = m[1] + Math.sin(k / n * TAU) * r; if (rmZone(x, y) !== 30 || twBldAt(x, y) || !rmFree(x, y, PR + 6)) continue; if (cyOn(x, y) ? cyLand0(x, y) < 70 || cyGround(x, y) === 4 : twGround(x, y) === 4) continue; b = [x, y]; }
  if (!b) { showMsg(null, lfT(3), PAL.red); return false; } me.x = b[0]; me.y = b[1]; me.jz = me.jvz = 0; LOOK.yaw = me.ang = Math.atan2(m[1] - b[1], m[0] - b[0]); LOOK.pitch = -0.03; HM.fade = 1; kpClose(); LF.sel = null; stSnd('door', 0.5); showMsg('🚕 ' + tl(m[3]), lfT(1), PAL.gold, 3); return true;
}
/* polis ve ambulans: trafikten birkaç araç */
TW_TF.forEach((c, i) => { if (c.k > 7 || !c.big) return; if (i % 17 === 5) { c.k = 0; c.c = 1; c.sv = 'polis'; } else if (i % 23 === 9) { c.k = 3; c.c = 1; c.sv = 'amb'; } });
