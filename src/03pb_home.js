/* =====================================================================
   03pb · EV (mantık): hikâye 1 (SON KOPYA) bitince oyun istasyonda değil evde başlar; bahçedeki kapsülle istasyona çıkılır, istasyondaki kapsül
          güvertesinin alt sıradaki kapaklarından istenince eve inilir. Yerleşim 03o (HMG, HM_*), çizim 07wb.
   · hmStart(): bu odaya evde mi başlanır — tek oyunculu: kendi kaydın · odada: kuranın kaydı (cfg.hm) ve kuran o an evdeyse (lobby.at); maçtan dönünce istasyon.
   · hmFly('up' | 'down', i): yolculuk her oyuncunun kendi ekranında; konumu o sırada 33. bölge ("yolda"), arkadaşları kapsülünün kalkıp indiğini bahçede görür.
   · Evdeyken maç başlarsa (kalkış evresi) kısa bir uçuşla doğrudan kalkış kapsülüne gelinir.
   ===================================================================== */
const HM = { fly: null, fade: 0, fx: [], cat: -99 };
const HM_T = { up: [3.6, 5], down: [4.4, 5.2], quick: [2.6, 0] }; // sn: yer sahnesi / uzay (aşağı inerken önce uzay)
const HM_SAY = {
  buz: [['Yarım pizza. Üstünde not var: “Sana ayırdım.”', 'Half a pizza. There is a note on it: “Saved for you.”'], ['Süt, yumurta ve nedense bir uzay çorbası.', 'Milk, eggs and, for some reason, a space soup.'], ['Buzdolabının ışığı yanıyor. Her zamanki gibi.', 'The fridge light is on. As always.']],
  kedi: [['Mırıldıyor.', 'It is purring.'], ['Sana baktı, sonra yine uyudu.', 'It looked at you, then went back to sleep.'], ['Adı Kapsül. Kimse nedenini hatırlamıyor.', 'Its name is Capsule. Nobody remembers why.']],
  posta: [['Kart: “Biz de eve döndük. 12 numaralı odadan sevgiler.”', 'A card: “We are home too. Love from room number 12.”'], ['Elektrik faturası. Uzayda bu yoktu.', 'An electricity bill. We did not have those in space.'], ['Bir çocuk resmi: ev, güneş ve kocaman bir kapsül.', 'A child’s drawing: a house, the sun and a huge capsule.']]
};
const hmBackT = () => endHas(1) ? L2('EVE DÖN', 'GO HOME') : L2('İSTASYONA DÖN', 'BACK TO THE STATION');
function hmCan() { return endHas(1) || !!(!RM.sp && NET.lobby && NET.lobby.cfg.hm); }
function hmStart() { if (RM.sp) return endHas(1); const L = NET.lobby; return !!L && (NET.mode === 'host' ? !!hmHostAt() : !!L.at); }
/* oda kuran evde mi (lobi görünümüyle herkese gider: yeni gelen onun yanında başlar) */
function hmHostAt() { const L = NET.lobby; if (!L || !endHas(1) || L.inGame) return 0; if (RM.on && !RM.sp && RM.me) return rmZone(RM.me.x, RM.me.y) > 29 ? 1 : 0; return L.pld ? 0 : 1; }
function hmSpot(i) { const a = [[6446, 262], [6340, 236], [6510, 250], [6490, 340], [6560, 330], [6520, 110], [6300, 236], [6400, 340]]; return a[i % a.length]; }
function hmReset() { inReset(); Object.assign(HM, { fly: null, fade: hmStart() ? 1 : 0, fx: [] }); }
function hmFly(dir, i, quick) {
  const me = RM.me; if (HM.fly || !me) return; if (i === undefined) { const L = RM_BAY.filter(b => !b.t && b.s > 0); i = L[Math.floor(Math.random() * L.length)].i; } else if (RM_BAY[i].s < 0 && dir === 'down') i++; // güney kapakları kameraya bakar
  if (ST.bed >= 0) stBed(-1); if (TWM.on) twmOut(true); if (TWD.c) twCarOut(true); HM.fly = { dir, i, t: 0, q: quick ? 1 : 0 }; me.x = HMG.tx; me.y = 0; me.jz = me.jvz = 0; me.spd = 0; rmSnd(dir === 'up' ? 'launch' : 'door');
}
function hmSkip() { const F = HM.fly; if (F && F.t > 0.6) F.t = 99; }
/* Dünya'dayken BAŞLAT: herkes istasyona ışınlanır, orada dolaşılır; kalkış yine BAŞLAT ile (ODA KURALLARI terminali). Dünya'daysa true */
const hmOnEarth = () => !!(RM.on && RM.me && rmZone(RM.me.x, RM.me.y) > 29);
function hmWarp() {
  const me = RM.me; if (!RM.on || !me || rmPh() !== 'idle' || !hmOnEarth()) return false; if (SP.k) spEnd(true); HR.j = null; if (IN.on) inReset(); if (ST.bed >= 0) stBed(-1); if (TWM.on) twmOut(true); if (TWD.c) twCarOut(true); HM.fly = null; if (RM.panel) rmPanel(false); const L = rmRoster(), s = rmSpot(Math.max(0, L.findIndex(q => q.id === G.myId))); me.x = s[0]; me.y = s[1]; me.jz = me.jvz = 0; me.spd = 0; me.car = 0; LOOK.yaw = me.ang = Math.atan2(60 - s[1], 560 - s[0]); LOOK.pitch = 0; HM.fade = 1; rmSnd('tp'); showMsg('NOVA İSTASYONU', rmHostSide() ? 'Dolaş, hazır olunca terminalden BAŞLAT de' : 'Oda admini hazır olunca maçı başlatacak', PAL.teal, 4); return true;
}
function hmToStation() { if (!hmOnEarth()) return false; if (NET.mode === 'host') broadcast({ t: 'rm', k: 'ist' }); return hmWarp(); }
/* yolculuk bitti: güvertede kapağın önü / bahçede kapsülün yanı / kalkış kapsülünün içi */
function hmLand() {
  const F = HM.fly, me = RM.me; HM.fly = null; HM.fade = 1; const ph = rmPh();
  if (ph === 'board' || ph === 'close') { const L = rmRoster(), s = rmSpot(Math.max(0, L.findIndex(q => q.id === G.myId)), true); me.x = s[0]; me.y = s[1]; LOOK.yaw = 0; }
  else if (F.dir === 'up') { const b = RM_BAY[F.i]; me.x = b.x; me.y = b.y - b.s * 58; LOOK.yaw = -b.s * Math.PI / 2; }
  else { me.x = HMG.px - 78; me.y = HMG.py - 24; LOOK.yaw = Math.atan2(200 - me.y, 6475 - me.x); if (mlMine().s !== 'ev' && mlHas(mlMine().s) && mlQ(mlMine().s)) ML.go = mlMine().s; }
  LOOK.pitch = 0; me.ang = LOOK.yaw; rmSnd('door');
}
/* kalkış evresi değişti (08w rmOnPhase): evdekiler kısa yoldan gelir */
function hmPhase(ph) { const me = RM.me; if (!me) return; if (ph === 'board') { if (HM.fly) HM.fly.q = 1, HM.fly.t = Math.max(HM.fly.t, 0); else if (rmZone(me.x, me.y) > 29) hmFly('up', undefined, true); } else if (ph === 'close' || ph === 'drift' || ph === 'load') HM.fly = null; }
const hmDur = F => F.q ? HM_T.quick[0] : HM_T[F.dir][0] + HM_T[F.dir][1];
function hmTick(dt) {
  if (!HWM.ok && !HM.fly && RM.me) { if (rmZone(RM.me.x, RM.me.y) > 29) return; if (!document.hidden) hwmStep(IS_TOUCH ? 2.5 : 4, !hmStart()); } // hazırlık sürüyor (07ac): evde dünya bekler, istasyonda arkada ilerler
  mlTick(dt); lfTick(); const F = HM.fly, hz = p => { const z = rmZone(p.x, p.y); return z === 33 ? 33 : z > 29 ? 30 : 0; }; HM.fade = Math.max(0, HM.fade - dt * 1.4); tdTick(dt); wxTick(dt); bkTick(dt); inTick(dt); cfTick(dt); anTick(dt); fmTick(dt); hrTick(dt); spTick(dt); if (TWM.on) twmTick(dt); else twTick(dt); // kasaba (03pc)
  if (F) { const a = F.t; F.t += dt; if (!HWM.ok && F.dir === 'down' && !F.q && F.t >= HM_T.down[0] - 0.02) F.t = HM_T.down[0] - 0.02; // dünya hazır olmadan inilmez
 if (!F.q) { const g = HM_T[F.dir][0]; if (F.dir === 'down' && a < g && F.t >= g) rmSnd('launch'); } if (F.t >= hmDur(F) || F.dir === 'down' && !F.q && HWM.ok && F.t >= HM_T.down[0] && mlMine().s !== 'ev') hmLand(); }
  for (const id in RM.P) { const p = RM.P[id]; if (!p.got || p.rb) continue; const z = rmZone(p.tx, p.ty) === 33 ? 33 : hz(p), o = p._hz; p._hz = z; if (o === undefined || o === z) continue; if (z === 33) HM.fx.push({ k: o === 30 ? 'up' : 'down', t: o === 30 ? 0 : -HM_T.down[0] }); if (z === 33 && o === 30 && rmZone(RM.me.x, RM.me.y) > 29) rmSnd('launch'); }
  for (const e of HM.fx) e.t += dt; HM.fx = HM.fx.filter(e => e.t < (e.k === 'up' ? 5 : HM_T.down[1]));
}
function hmUse(u) {
  const say = a => showMsg(null, stL(a), PAL.teal), next = q => { const L = HM_SAY[q], n = RXS.seen[q] = (RXS.seen[q] === undefined ? 0 : RXS.seen[q] + 1) % L.length; return L[n]; };
  if (u.u === 'kap') hmFly('up'); else if (u.u === 'kedi') { HM.cat = RMV.t; say(next('kedi')); hmPurr(); } else if (u.u === 'buz') { say(next('buz')); stSnd('door', 0.2); } else if (u.u === 'posta') { say(next('posta')); AU.play('rustle'); }
}
function hmPurr() { const c = AU.ctx; if (!c || !AU.enabled) return; const t = c.currentTime + 0.01, o = AU.out(0.5, 0, 'f'); for (let i = 0; i < 26; i++) AU.noise(o, t + i * 0.052, 0.045, 'lowpass', 190, 90, i % 13 > 10 ? 0.1 : 0.55, 1); AU.tone(o, t + 0.2, 0.28, 'triangle', 620, 820, 0.05, 0.08); }
Object.assign(EN_EXACT, {
  "BUZDOLABI": "FRIDGE",
  "KEDİYİ SEV": "PET THE CAT",
  "POSTA KUTUSU": "MAILBOX",
  "KAPSÜLE BİN: İSTASYON": "BOARD THE CAPSULE: STATION",
  "KAPSÜLE BİN: EV": "BOARD THE CAPSULE: HOME",
  "SAVAŞ ALANINA GİDİLİYOR": "ON THE WAY TO THE BATTLEFIELD",
  "NOVA İSTASYONU": "NOVA STATION",
  "KALKIŞ": "TAKE-OFF",
  "EVE DÖNÜŞ": "THE WAY HOME",
  "EVİN": "YOUR HOME",
  "Bahçedeki kapsülle istasyona çık ya da bilgisayardan maç başlat": "Take the capsule in the garden to the station, or start a match from the computer",
  "KENDİ EVİN": "A HOME OF YOUR OWN",
  "SON KOPYA hikâyesini bitirenler artık evinde başlıyor. Bahçedeki kapsülle istasyona çık, istediğin zaman istasyondaki bir kapsülle geri dön. Arkadaşlarınla da!": "Everyone who has finished THE LAST COPY now starts at home. Fly up to the station in the garden capsule and come back in one of the station’s capsules whenever you like. With friends too!"
});
