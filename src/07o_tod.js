/* =====================================================================
   07o · GÜNDÜZ / GECE
   · Maç başına host seçer: cfg.tod 1 = gündüz, 2 = gece. AKŞAM MODU (cfg.ev: oda admini odada / tek oyunculu ekranında açıp kapatır) açıksa gece, kapalıysa
     gündüz; kural verilmemişse ~%35 gece. NEON ŞEHİR hep gece, parkur / poligon hep gündüz. Akşam modunda 3B lobi odası da kararır (07s rmDark).
     cfg 'start' mesajıyla herkese gider: geç gelen izleyici, geri dönen oyuncu ve yeni host (06g) aynı değeri kullanır.
   · GÜNDÜZ: gökyüzünde güneş (güneşi olmayan temalara da: MERKEZ gündüz gökyüzü, VOLKAN kızıl güneş, UZAY beyaz yıldız);
     güneşe bakınca hafif, göz almayan parlama (todGlare, HUD) — duvar / tavan arkasındaysa yok, yumuşak açılıp kapanır.
   · GECE: hafif karanlık (ay ışığı, yıldızlar, koyu sis). Herkesin kafasında lamba: izlediğin oyuncunun lambası yalnızca
     önündeki koniyi aydınlatır (~23 m, shader uHL / uHD, 07a); diğer oyuncuların lambası + soluk ışık huzmesi görünür (todLamp).
     Botlar gece uzağı yalnızca lamba / namlu ışığı görünce fark eder (todBotSees, 05).
   ===================================================================== */
const TOD_NIGHT_P = 0.35;
const TOD = { th: null, day: null, nt: null, night: false, sunVis: 0, glare: null, hd: [1, 0, 0] };
/* host: maçın zamanı (cfg.tod verilmişse o) */
function todRoll(cfg) {
  if (cfg.tod === 1 || cfg.tod === 2) return cfg.tod;
  if (cfg.mode === 'pk' || cfg.mode === 'tr' || cfg.mode === 'tu') return 1; if (cfg.mode === 'gv') return 2; // görev hep karanlık (03p)
  const m = MAPS[cfg.map | 0] || MAPS[0];
  if (m && m.theme && m.theme.alwaysNight) return 2;
  if (cfg.ev !== undefined) return cfg.ev ? 2 : 1; // AKŞAM MODU
  return Math.random() < TOD_NIGHT_P ? 2 : 1;
}
/* AKŞAM MODU: tek oyunculu ayarı (spk_ev) + lobide admin düğmesi */
function evPref() { try { return localStorage.getItem('spk_ev') === '1'; } catch (e) { return false; } }
const evText = on => 'AKŞAM MODU (KARANLIK): ' + (on ? 'AÇIK' : 'KAPALI');
function evUi() {
  const b = $('spEv'), l = $('lbEv'), c = NET.lobby && NET.lobby.cfg; if (b) { b.textContent = evText(evPref()); b.classList.toggle('on', evPref()); }
  if (l && c) { const t = evText(c.ev) + (NET.mode === 'host' ? '' : ' (oda sahibi değiştirir)'); if (l.dataset.t !== t) { l.dataset.t = t; l.textContent = t; } l.classList.toggle('on', !!c.ev); l.disabled = NET.mode !== 'host'; }
}
/* maç içinde: ESC menüsündeki düğme — oda admini (tek oyunculuda sen) gündüz ↔ gece; herkese anlık görüntüyle gider ('td') */
function evFixed() { return !S || !S.cfg || !!PKMAP || THEME.alwaysNight || trOn() || tuOn() || gvOn() || rkOn(); } // NEON hep gece, parkur / poligon / eğitim hep gündüz, dereceli maçta kural değişmez
function setEvening(on) {
  if (evFixed() || G.mode === 'client') return; S.cfg.tod = on ? 2 : 1;
  if (NET.mode === 'host' && NET.lobby) NET.lobby.cfg.ev = on ? 1 : 0; else try { localStorage.setItem('spk_ev', on ? '1' : '0'); } catch (e) { }
  emit({ k: 'msg', small: on ? 'AKŞAM OLDU — KAFA LAMBALARI YANDI' : 'GÜNDÜZ OLDU — KAFA LAMBALARI SÖNDÜ' }); evUi(); evPauseUi();
}
function evPauseUi() {
  const b = $('btnEv'); if (!b) return; b.classList.toggle('hidden', evFixed()); if (evFixed()) return;
  const on = nightOn(), can = G.mode !== 'client'; b.textContent = evText(on) + (can ? '' : ' (oda sahibi değiştirir)'); b.disabled = !can; b.classList.toggle('on', on);
}
function evInit() {
  $('btnEv').onclick = () => setEvening(!nightOn());
  $('spEv').onclick = () => { try { localStorage.setItem('spk_ev', evPref() ? '0' : '1'); } catch (e) { } evUi(); };
  $('lbEv').onclick = () => { if (NET.mode !== 'host' || !NET.lobby) return; NET.lobby.cfg.ev = NET.lobby.cfg.ev ? 0 : 1; broadcastLobby(); uiRenderLobby(); };
  evUi();
}
function nightOn() { if (!S && FN.on) return !!FN.nt; if (!S && TWM.on) return !!TWM.nt; return !!(S && !PKMAP && ((S.cfg && S.cfg.tod === 2) || THEME.alwaysNight)); }
const todMix = (a, b, k) => { const A = hexRGB(a), B = hexRGB(b), h = v => Math.round(clamp(v, 0, 1) * 255).toString(16).padStart(2, '0'); return '#' + h(A[0] + (B[0] - A[0]) * k) + h(A[1] + (B[1] - A[1]) * k) + h(A[2] + (B[2] - A[2]) * k); };
/* gündüz görünümü: güneşi olmayan temalara güneş eklenir */
function todDayOf(th) {
  if (th.sun || th.alwaysNight) return th;
  const o = Object.assign({}, th);
  if (th === THEMES.merkez) Object.assign(o, { sky: ['#4a7fae', '#c6d7e4'], fogCol: '#aabdcb', amb: 0.56, dif: 0.66, lc: [1, 0.98, 0.94], light: [0.45, 0.82, 0.36],
    stars: false, clouds: 7, sun: { dir: [0.45, 0.6, -0.5], col: [1, 0.97, 0.88], size: 26 } });
  else if (th === THEMES.volkan) o.sun = { dir: [-0.55, 0.32, 0.62], col: [1, 0.55, 0.32], size: 46 }; // dumanlı kızıl güneş
  else o.sun = { dir: [0.35, 0.42, -0.75], col: [1, 1, 0.96], size: 16 }; // uzay: çıplak yıldız
  return o;
}
/* gece görünümü: koyu gökyüzü + ay + yıldızlar, ay ışığı (hafif karanlık) */
function todNightOf(th) {
  if (th.alwaysNight) return th;
  return Object.assign({}, th, {
    sky: ['#03060e', todMix(th.fogCol, '#0e1729', 0.84)], fogCol: todMix(th.fogCol, '#090f1b', 0.86), fog: [th.fog[0] * 0.6, th.fog[1] * 0.74],
    amb: 0.36, dif: 0.2, lc: [0.72, 0.8, 1], light: [-0.5, 0.62, 0.69], // ışık ay yönünden (07b buildSkyMeshFor: az 2.2, yükseklik 0.55)
    sun: null, stars: true, moon: true, cloudCol: [0.16, 0.18, 0.24], clouds: Math.min(th.clouds || 0, 4)
  }, th.night || null); // STADYUM: projektörler yanar (01h)
}
function todCur() {
  if (TOD.th !== THEME) { TOD.th = THEME; TOD.day = todDayOf(THEME); TOD.nt = todNightOf(THEME); }
  TOD.night = nightOn();
  return TOD.night ? TOD.nt : TOD.day;
}
/* render3D başında: ışık / sis / gökyüzü bu kareye göre */
function todFrame() {
  const V = todCur(), L = V.light, l = Math.hypot(L[0], L[1], L[2]) || 1;
  GLX.light[0] = L[0] / l; GLX.light[1] = L[1] / l; GLX.light[2] = L[2] / l;
  GLX.ad = [V.amb, V.dif, 0]; GLX.lc = V.lc;
  GLX.hl[3] = 0; TOD.glare = null;
  if (gvOn() && S.gv.s2) { const k = S.gv.lit, F = dwFog(); GLX.ad = [V.amb * k, V.dif * k, 0]; return Object.assign({}, V, { fog: F, fogCol: S.gv.st > 3 ? '#0d0c12' : '#020307' }); } // KAT SIFIR (03r): bölgeye göre
  if (gvOn()) { const k = S.gv.lit, f = 0.45 + 0.55 * Math.min(1, k); GLX.ad = [V.amb * k, V.dif * k, 0]; return Object.assign({}, V, { fog: [V.fog[0] * f, V.fog[1] * f], fogCol: todMix(V.fogCol, '#020308', 1 - Math.min(1, k)) }); } // görev: jeneratör çalışana kadar çok karanlık (03p)
  return V;
}
/* kafa lambası: (x, h, z) GL uzayında göz, yaw / pitch bakış */
function todLampSet(x, h, z, yaw, pitch) {
  const cp = Math.cos(pitch);
  GLX.hl[0] = x; GLX.hl[1] = h; GLX.hl[2] = z; GLX.hl[3] = SETTINGS.gfx === 'low' ? 1.05 : 1.15;
  GLX.hd[0] = Math.cos(yaw) * cp; GLX.hd[1] = Math.sin(pitch); GLX.hd[2] = Math.sin(yaw) * cp; GLX.hd[3] = 0.86;
}
/* diğer oyuncuların lambası (kafada parlak nokta) + soluk ışık huzmesi */
function todLamp(p, A, top, alpha, R) {
  const pit = p.pitch || 0, cp = Math.cos(pit), fx = Math.cos(A) * cp, fz = Math.sin(A) * cp, fy = Math.sin(pit);
  const o = xf(R, 8.5, top - 9, 0), x = p.x + o[0], h = o[1], z = p.y + o[2];
  Q('sphere', x, h, z, 0, 0, 3.4, 3.4, 3.4, [1, 0.97, 0.86, alpha], { lit: 0, em: [1, 0.95, 0.8] });
  Q('sphere', x + fx * 2, h + fy * 2, z + fz * 2, 0, 0, 9, 9, 9, [1, 0.92, 0.7, 0.2 * alpha], { add: true, lit: 0 });
  if (SETTINGS.gfx === 'low') return;
  const L = 400;
  Q('cone', x + fx * L / 2, h + fy * L / 2, z + fz * L / 2, A, pit + Math.PI / 2, 210, L, 210, [1, 0.94, 0.78, (ULT.on ? 0.018 : 0.035) * alpha], { add: true, lit: 0 });
}
/* gündüz: güneşin ekrandaki yeri ve görünürlüğü (render3D kamerası kurulunca) */
function todSunGlare(V, v, ex, ey, ez, yaw, pitch, dt) {
  if (TOD.night || !V.sun || !v || !v.alive || v.fc) { TOD.sunVis = 0; return; }
  const d = V.sun.dir, l = Math.hypot(d[0], d[1], d[2]), dx = d[0] / l, dy = d[1] / l, dz = d[2] / l;
  const cp = Math.cos(pitch), al = dx * Math.cos(yaw) * cp + dy * Math.sin(pitch) + dz * Math.sin(yaw) * cp; // bakış ↔ güneş
  let vis = 0;
  if (al > 0.15) { // güneş ekranda olabilir: hâle için de görünürlük
    const hl = Math.hypot(dx, dz) || 1e-6, tanE = dy / hl, eye = eyeOf(v);
    const covered = FLR && flCeilAt(v.x, v.y) < 1e8 || stCover(v.x, v.y); // PLAZA alt kat: tavan
    if (!covered) {
      const maxD = tanE > 0.02 ? Math.min(4200, Math.max(0, (WALL_H * 1.05 - eye) / tanE)) : 4200;
      vis = raycast(v.x, v.y, dx / hl, dz / hl, maxD, eye, tanE).hit ? 0 : 1;
    }
  }
  TOD.sunVis += (vis - TOD.sunVis) * Math.min(1, dt * 7);
  if (TOD.sunVis < 0.01) return;
  // ekran konumu (0–1): kamera GL uzayında (iki katta zaten kaydırılmış), HUD ölçeğinden bağımsız
  const m = GLX.vp, D = 2600, X = ex + dx * D, Y = ey + dy * D, Z = ez + dz * D;
  const cx = m[0] * X + m[4] * Y + m[8] * Z + m[12], cy = m[1] * X + m[5] * Y + m[9] * Z + m[13], cw = m[3] * X + m[7] * Y + m[11] * Z + m[15];
  if (cw <= 1) return;
  const k = clamp((al - 0.7) / 0.29, 0, 1);
  TOD.glare = { u: cx / cw * 0.5 + 0.5, v: 1 - (cy / cw * 0.5 + 0.5), k: k * k * (3 - 2 * k) * TOD.sunVis, hv: TOD.sunVis, sc: v.scoped ? 1 : 0, c: V.sun.col || [1, 0.97, 0.85] };
}
/* HUD: hafif parlama (rahatsız etmesin: en çok ~%40, güneşin çevresi; ekranın geri kalanı yalnızca %6 aydınlanır) */
function todGlare() {
  const G0 = TOD.glare; if (!G0 || G0.hv < 0.01) return;
  const g = { x: G0.u * W, y: G0.v * H }, k = G0.k * (G0.sc ? 1.15 : 1), r = Math.min(W, H) * 0.42, c = G0.c, rgb = Math.round(255 * c[0]) + ',' + Math.round(250 * c[1]) + ',' + Math.round(235 * c[2]);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  // güneşin yumuşak hâlesi (görünürken hep; duvar arkasındaysa yok)
  const hr = Math.min(W, H) * 0.16; let gr = ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, hr);
  gr.addColorStop(0, 'rgba(' + rgb + ',' + (0.42 * G0.hv).toFixed(3) + ')'); gr.addColorStop(0.3, 'rgba(' + rgb + ',' + (0.2 * G0.hv).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(' + rgb + ',0)');
  ctx.fillStyle = gr; ctx.fillRect(g.x - hr, g.y - hr, hr * 2, hr * 2);
  if (k < 0.01) { ctx.restore(); return; }
  gr = ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, r);
  gr.addColorStop(0, 'rgba(255,248,228,' + (0.36 * k).toFixed(3) + ')'); gr.addColorStop(0.2, 'rgba(255,236,196,' + (0.2 * k).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(255,230,190,0)');
  ctx.fillStyle = gr; ctx.fillRect(g.x - r, g.y - r, r * 2, r * 2);
  ctx.fillStyle = 'rgba(255,240,215,' + (0.06 * k).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H);
  // mercek yansımaları: güneşten ekran ortasına doğru birkaç soluk halka
  const cx = W / 2, cy = H / 2;
  for (const [f, s, a] of [[0.55, 0.05, 0.08], [1.25, 0.09, 0.05], [1.6, 0.035, 0.09]]) {
    const x = g.x + (cx - g.x) * f, y = g.y + (cy - g.y) * f, rr = Math.min(W, H) * s;
    gr = ctx.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(255,226,170,' + (a * k).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(255,226,170,0)');
    ctx.fillStyle = gr; ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }
  ctx.restore();
}
/* botlar gece: yakını görür; uzaktakini ancak kendi lambasının konisinde, rakibin lambası ona dönükse ya da ateş ediyorsa */
function todBotSees(p, e, d) {
  if (d < 720 || !nightOn() || THEME.flood) return true; // projektörlü stadyumda herkes görünür
  if (S.time - (typeof e.lastShot === 'number' ? e.lastShot : -9) < 0.5) return true; // namlu ışığı
  const ab = Math.abs(angDiff(p.ang, Math.atan2(e.y - p.y, e.x - p.x))), ae = Math.abs(angDiff(e.ang, Math.atan2(p.y - e.y, p.x - e.x)));
  return (ab < 0.5 && d < 1000) || (ae < 0.6 && d < 2200);
}
Object.assign(EN_EXACT, {
  'AKŞAM OLDU — KAFA LAMBALARI YANDI': 'NIGHT FALLS — HEAD LAMPS ON', 'GÜNDÜZ OLDU — KAFA LAMBALARI SÖNDÜ': 'DAYBREAK — HEAD LAMPS OFF',
  'AKŞAM MODU (KARANLIK): AÇIK': 'EVENING MODE (DARK): ON', 'AKŞAM MODU (KARANLIK): KAPALI': 'EVENING MODE (DARK): OFF', 'AKŞAM MODU': 'EVENING MODE',
  'AKŞAM MODU (KARANLIK): AÇIK (oda sahibi değiştirir)': 'EVENING MODE (DARK): ON (room owner decides)', 'AKŞAM MODU (KARANLIK): KAPALI (oda sahibi değiştirir)': 'EVENING MODE (DARK): OFF (room owner decides)'
});
