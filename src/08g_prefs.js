/* =====================================================================
   08g · GÖRÜNTÜ VE SES AYARLARI (tarayıcıda saklanır)
   · NİŞANGAH (spk_xh): stil (artı / nokta / daire / artı + nokta), renk, boyut, kalınlık, aralık,
     dış çizgi, orta nokta, hareketle açılma (silahın isabet dağılımı). Ayarlarda canlı önizleme.
     Varsayılan = eski nişangâh (camgöbeği artı, 7 px çizgi, 2 px kalınlık, dış çizgi, orta nokta, açılan).
   · GÖRÜŞ AÇISI (spk_fov): yatay derece; varsayılan bilgisayarda 100°, telefonda 96°.
     Dürbün büyütmesi seçilen açıya göre aynı kalır; eldeki silahın kendi açısı var (değişmez).
   · HUD BOYUTU (spk_hud): 2B arayüz tuvali ölçeklenir (07c render), nişangâh kendi boyutunda kalır.
   · RENK KÖRLÜĞÜ MODU (spk_cb): takım / rakip renkleri (TC: HUD yazıları, COL.ally / COL.enemy: 3B,
     --ally / --enemy: menüler) seçilen göz tipine göre ayırt edilebilir renklere döner.
   · SES (spk_vol): ana ses + silah / ayak / yetenek-efekt / arayüz kategorileri (02_audio AU.setVol).
     Eski kayıtlar (spk_snd oyun sesi, spk_mus müzik, spk_vcv / spk_vch sesli sohbet) aynı anlamda kalır.
   ===================================================================== */
const XH_DEF = { st: 'cr', c: 'cy', sz: 7, th: 2, gp: 3, ol: true, dt: true, dy: true };
const XH_ST = ['cr', 'dt', 'ci', 'cd'];
const XH_COLS = { gr: '#3cf07a', cy: '#1ee3cf', ye: '#ffe14d', wh: '#ffffff', re: '#ff4655', pk: '#ff5fd2' };
const XH_CN = { gr: 'YEŞİL', cy: 'CAMGÖBEĞİ', ye: 'SARI', wh: 'BEYAZ', re: 'KIRMIZI', pk: 'PEMBE' };
const FOV_MIN = 75, FOV_MAX = 115, HUD_MIN = 0.75, HUD_MAX = 1.3, DEG = Math.PI / 180;
const VOL_IDS = [['volM', 'm'], ['volW', 'w'], ['volS', 's'], ['volF', 'f'], ['volU', 'u']];
const VOL_DEMO = { m: 'click', w: 'classic', s: 'st_cakil', f: 'orb', u: 'click' }; // kaydırıcı bırakılınca örnek ses
/* takım (ally) / rakip (enemy) renkleri; üçüncüsü koyu zeminde okunan açık rakip rengi.
   Kırmızı-yeşil körlüğünde mavi ↔ turuncu / sarı (Okabe-Ito), mavi-sarıda camgöbeği ↔ kırmızı-pembe */
const CB_PAL = { '': ['#1ee3cf', '#ff4655', '#ff6b78'], d: ['#3d9bff', '#ff6a00', '#ff9346'], p: ['#3d8bff', '#ffe14a', '#ffea80'], t: ['#3ee0ff', '#ff3060', '#ff6c8e'] };
const PREF = { xh: Object.assign({}, XH_DEF), fov: 0, hud: 1, cb: '', pf: true, vol: { m: 1, w: 1, s: 1, f: 1, u: 1 } };
const TC = {}; // HUD takım renkleri (cbApply doldurur): a / e css, aC / eC "r,g,b", aF / eF dolgu, aT / eT hafif, aD / eD koyu yazı
const XHP = { raf: 0 };

function fovDef() { return IS_TOUCH ? 96 : 100; }
/* oyun kamerasının dikey açısı (radyan; eski hesap: yatay açı → dikey, 0.35..1.45 arası).
   Dürbün büyütmesi bu cihazda bugünkü varsayılanla (100° / 96° → 32°) aynı kalır, yalnızca seçilen açıya göre ölçeklenir */
function camFovY(asp, scoped) {
  const vy = h => clamp(2 * Math.atan(Math.tan(h * DEG / 2) / asp), 0.35, 1.45), u = vy(PREF.fov || fovDef());
  if (!scoped) return u;
  const M = Math.tan(vy(fovDef()) / 2) / Math.tan(vy(32) / 2);
  return Math.max(0.12, 2 * Math.atan(Math.tan(u / 2) / M));
}
function hudScale() { return PREF.hud; }
function teamCol(ally) { return ally ? TC.a : TC.e; }

function prefLoad() {
  const J = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const x = J('spk_xh'), X = PREF.xh;
  if (x && typeof x === 'object') {
    if (XH_ST.includes(x.st)) X.st = x.st;
    if (typeof x.c === 'string' && XH_COLS[x.c]) X.c = x.c;
    for (const [k, a, b] of [['sz', 2, 20], ['th', 1, 6], ['gp', 0, 20]]) if (typeof x[k] === 'number' && isFinite(x[k])) X[k] = clamp(x[k], a, b);
    for (const k of ['ol', 'dt', 'dy']) if (typeof x[k] === 'boolean') X[k] = x[k];
  }
  const f = +J('spk_fov'); if (f >= FOV_MIN && f <= FOV_MAX) PREF.fov = Math.round(f);
  const h = +J('spk_hud'); if (h >= HUD_MIN && h <= HUD_MAX) PREF.hud = h;
  let c = null; try { c = localStorage.getItem('spk_cb'); } catch (e) { }
  if (c && CB_PAL[c]) PREF.cb = c;
  try { if (localStorage.getItem('spk_pf') === '0') PREF.pf = false; } catch (e) { } // küfür filtresi (02q)
  const v = J('spk_vol');
  if (v && typeof v === 'object') for (const k in PREF.vol) if (typeof v[k] === 'number' && isFinite(v[k])) PREF.vol[k] = clamp(v[k], 0, 1);
  for (const k in PREF.vol) AU.setVol(k, PREF.vol[k]);
}
function prefSave() {
  try {
    localStorage.setItem('spk_xh', JSON.stringify(PREF.xh));
    if (PREF.fov) localStorage.setItem('spk_fov', String(PREF.fov));
    localStorage.setItem('spk_hud', String(PREF.hud));
    localStorage.setItem('spk_cb', PREF.cb);
    localStorage.setItem('spk_pf', PREF.pf ? '1' : '0');
    localStorage.setItem('spk_vol', JSON.stringify(PREF.vol));
  } catch (e) { }
}
/* renk körlüğü paleti: HUD (TC), 3B (COL dizileri yerinde güncellenir) ve menü (CSS değişkenleri) */
function cbApply() {
  const def = !PREF.cb, P = CB_PAL[PREF.cb] || CB_PAL[''], A = hexRGB(P[0]), E = hexRGB(P[1]);
  const i8 = v => Math.round(v * 255), cs = c => i8(c[0]) + ',' + i8(c[1]) + ',' + i8(c[2]);
  const dk = c => '#' + [0, 1, 2].map(i => Math.round(c[i] * 255 * 0.17).toString(16).padStart(2, '0')).join('');
  const mul = (c, k, a) => a === undefined ? [c[0] * k, c[1] * k, c[2] * k] : [c[0] * k, c[1] * k, c[2] * k, a];
  const mute = c => [0.12 + c[0] * 0.42, 0.12 + c[1] * 0.42, 0.12 + c[2] * 0.42, 1];
  TC.a = P[0]; TC.e = P[1]; TC.aC = cs(A); TC.eC = cs(E);
  TC.aF = 'rgba(' + TC.aC + ',0.92)'; TC.eF = 'rgba(' + TC.eC + ',0.92)';
  TC.aT = 'rgba(' + TC.aC + ',0.08)'; TC.eT = 'rgba(' + TC.eC + ',0.08)';
  TC.aD = def ? '#062a27' : dk(A); TC.eD = def ? '#2a0509' : dk(E);
  const set = (k, v) => { if (!COL[k]) COL[k] = v.slice(); else for (let i = 0; i < v.length; i++) COL[k][i] = v[i]; };
  set('ally', A); set('enemy', E); set('ally3', A.slice(0, 3)); set('enemy3', E.slice(0, 3));
  set('xray', def ? [1, 0.25, 0.3, 0.45] : [E[0], E[1], E[2], 0.45]);   // duvar arkasından görünen rakip
  set('xrayEm', def ? [0.6, 0.05, 0.1] : mul(E, 0.6));
  set('reveal', def ? [1, 0.3, 0.35, 0.9] : [E[0], E[1], E[2], 0.9]);   // açığa çıkan rakibin halkası
  set('corA', def ? [0.25, 0.5, 0.5, 1] : mute(A)); set('corE', def ? [0.5, 0.22, 0.25, 1] : mute(E)); // cesetler
  set('emA', def ? [0, 0.6, 0.5] : mul(A, 0.6)); set('emE', def ? [0.8, 0.1, 0.1] : mul(E, 0.8));
  try { const r = document.documentElement.style; r.setProperty('--ally', P[0]); r.setProperty('--enemy', P[1]); r.setProperty('--enemy2', P[2]); } catch (e) { }
}

/* ---------------- NİŞANGAH ÇİZİMİ (oyun HUD'u ve önizleme ortak) ----------------
   gap: merkezden çizgilerin başladığı uzaklık (px); dpr: tuvalin piksel yoğunluğu (keskin çizgi için) */
function xhDraw(g, x, y, c, gap, dpr) {
  const col = XH_COLS[c.c] || XH_COLS.cy, th = c.th, L = c.sz, st = c.st, d = dpr || 1;
  const odd = Math.round(th * d) % 2 === 1; // tek piksel kalınlık: yarım piksel kaydır
  x = (Math.round(x * d) + (odd ? 0.5 : 0)) / d; y = (Math.round(y * d) + (odd ? 0.5 : 0)) / d;
  if (st !== 'dt') {
    g.beginPath();
    if (st === 'ci') g.arc(x, y, gap + L, 0, TAU);
    else { g.moveTo(x - gap - L, y); g.lineTo(x - gap, y); g.moveTo(x + gap, y); g.lineTo(x + gap + L, y); g.moveTo(x, y - gap - L); g.lineTo(x, y - gap); g.moveTo(x, y + gap); g.lineTo(x, y + gap + L); }
    if (c.ol) { g.lineWidth = th + 2; g.strokeStyle = 'rgba(0,0,0,0.6)'; g.stroke(); }
    g.lineWidth = th; g.strokeStyle = col; g.stroke();
  }
  const r = st === 'dt' ? Math.max(1, L * 0.4) : st === 'cd' ? th * 0.8 + 1 : c.dt ? th * 0.8 : 0;
  if (r > 0) {
    if (c.ol && (st === 'dt' || st === 'cd')) { g.beginPath(); g.arc(x, y, r + 1, 0, TAU); g.fillStyle = 'rgba(0,0,0,0.6)'; g.fill(); }
    g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = col; g.fill();
  }
}
/* önizleme: solda karanlık, sağda aydınlık sahne; hareketle açılma açıksa aralık nefes alır */
function xhPrevDraw(t) {
  const cv = $('xhPrev'); if (!cv) return;
  const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
  const d = Math.min(window.devicePixelRatio || 1, 2), pw = Math.round(w * d), ph = Math.round(h * d);
  if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
  const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
  const hw = w / 2, gr = (y0, a, b) => { const q = g.createLinearGradient(0, y0, 0, h); q.addColorStop(0, a); q.addColorStop(1, b); return q; };
  g.fillStyle = gr(0, '#2a3a48', '#0e161e'); g.fillRect(0, 0, hw, h);
  g.fillStyle = '#34485a'; g.fillRect(hw * 0.06, h * 0.3, hw * 0.2, h * 0.7); g.fillRect(hw * 0.74, h * 0.16, hw * 0.2, h * 0.84);
  g.fillStyle = '#1b2631'; g.fillRect(0, h * 0.82, hw, h * 0.18);
  g.fillStyle = gr(0, '#dbe6ee', '#93a6b6'); g.fillRect(hw, 0, w - hw, h);
  g.fillStyle = '#c9b089'; g.fillRect(hw + hw * 0.08, h * 0.5, hw * 0.24, h * 0.5); g.fillRect(hw + hw * 0.7, h * 0.38, hw * 0.22, h * 0.62);
  g.fillStyle = '#e9e3d6'; g.fillRect(hw, h * 0.84, w - hw, h * 0.16);
  const X = PREF.xh, sp = X.dy ? (0.5 - 0.5 * Math.cos(t * 2.2)) * 18 : 0;
  xhDraw(g, hw / 2, h / 2, X, X.gp + sp, d); xhDraw(g, hw + hw / 2, h / 2, X, X.gp + sp, d);
  g.fillStyle = 'rgba(236,232,225,0.18)'; g.fillRect(hw - 0.5, 0, 1, h);
}
/* ayarlar açıkken önizlemeyi canlandır (yalnızca hareketle açılma açıkken sürekli) */
function xhPrevLoop() {
  if (XHP.raf) return;
  const f = now => { XHP.raf = 0; if (!UI.setOpen) return; xhPrevDraw(now / 1000); if (PREF.xh.dy) XHP.raf = requestAnimationFrame(f); };
  XHP.raf = requestAnimationFrame(f);
}

/* ---------------- AYARLAR ARAYÜZÜ ---------------- */
function prefUiRefresh() {
  if (!$('xhSt')) return;
  const X = PREF.xh, seg = (id, v) => { for (const b of $(id).querySelectorAll('button')) b.classList.toggle('sel', b.dataset.v === v); };
  const tog = (id, on) => { const b = $(id); b.textContent = on ? 'AÇIK' : 'KAPALI'; b.classList.toggle('off', !on); };
  const pct = v => v <= 0.001 ? 'KAPALI' : Math.round(v * 100) + '%', row = (id, on) => $(id).closest('.setrow').classList.toggle('na', !on);
  seg('xhSt', X.st); seg('xhCol', X.c); seg('stCb', PREF.cb);
  $('xhColV').textContent = XH_CN[X.c] || '';
  $('xhSz').value = X.sz; $('xhSzV').textContent = X.sz;
  $('xhTh').value = X.th; $('xhThV').textContent = X.th;
  $('xhGp').value = X.gp; $('xhGpV').textContent = X.gp;
  tog('stPf', PREF.pf); if (typeof sfSetUi === 'function') sfSetUi(); // engellenenler (08r)
  tog('xhOl', X.ol); tog('xhDt', X.dt); tog('xhDy', X.dy);
  // seçilen stilde işe yaramayan satırlar soluk (yine de değiştirilebilir)
  row('xhTh', X.st !== 'dt'); row('xhGp', X.st !== 'dt'); row('xhDy', X.st !== 'dt'); row('xhDt', X.st === 'cr' || X.st === 'ci');
  const fv = PREF.fov || fovDef(); $('fovR').value = fv; $('fovV').textContent = fv + '°';
  $('hudR').value = PREF.hud; $('hudV').textContent = Math.round(PREF.hud * 100) + '%';
  for (const [id, k] of VOL_IDS) { $(id).value = PREF.vol[k]; $(id + 'V').textContent = pct(PREF.vol[k]); }
  xhPrevLoop();
}
function prefInit() {
  $('xhCol').innerHTML = Object.keys(XH_COLS).map(k => '<button data-v="' + k + '" style="--c:' + XH_COLS[k] + '"><i></i></button>').join('');
  const done = () => { prefSave(); prefUiRefresh(); };
  const seg = (id, fn) => { for (const b of $(id).querySelectorAll('button')) b.onclick = () => { fn(b.dataset.v); done(); }; };
  seg('xhSt', v => { PREF.xh.st = v; });
  seg('xhCol', v => { PREF.xh.c = v; });
  seg('stCb', v => { PREF.cb = CB_PAL[v] ? v : ''; cbApply(); });
  const rng = (id, fn) => { $(id).oninput = () => { fn(+$(id).value); done(); }; };
  rng('xhSz', v => { PREF.xh.sz = clamp(Math.round(v), 2, 20); });
  rng('xhTh', v => { PREF.xh.th = clamp(Math.round(v * 2) / 2, 1, 6); });
  rng('xhGp', v => { PREF.xh.gp = clamp(Math.round(v), 0, 20); });
  rng('fovR', v => { PREF.fov = clamp(Math.round(v), FOV_MIN, FOV_MAX); });
  rng('hudR', v => { PREF.hud = clamp(Math.round(v * 100) / 100, HUD_MIN, HUD_MAX); });
  for (const [id, k] of VOL_IDS) {
    rng(id, v => { PREF.vol[k] = clamp(v, 0, 1); AU.setVol(k, PREF.vol[k]); });
    $(id).onchange = () => { try { AU.init(); AU.resume(); AU.play(VOL_DEMO[k]); } catch (e) { } }; // bırakınca örnek ses
  }
  const tg = (id, k) => { $(id).onclick = () => { PREF.xh[k] = !PREF.xh[k]; done(); }; };
  tg('xhOl', 'ol'); tg('xhDt', 'dt'); tg('xhDy', 'dy');
  $('stPf').onclick = () => { PREF.pf = !PREF.pf; done(); if (NET.lobby) uiRenderLobbyChat(); };
  $('xhReset').onclick = () => { PREF.xh = Object.assign({}, XH_DEF); done(); uiToast('Nişangah varsayılana döndü'); };
  window.addEventListener('resize', () => { if (UI.setOpen) xhPrevDraw(performance.now() / 1000); });
  prefUiRefresh();
}
prefLoad(); cbApply();

Object.assign(EN_EXACT, {
  'GÖRÜNTÜ': 'DISPLAY', 'GÖRÜŞ AÇISI': 'FIELD OF VIEW', 'HUD BOYUTU': 'HUD SIZE', 'RENK KÖRLÜĞÜ MODU': 'COLOR-BLIND MODE',
  'KIRMIZI-YEŞİL': 'RED-GREEN', 'MAVİ-SARI': 'BLUE-YELLOW', 'DÖTERANOPİ': 'DEUTERANOPIA', 'PROTANOPİ': 'PROTANOPIA', 'TRİTANOPİ': 'TRITANOPIA',
  'Rakip ve takım renkleri: karakter şeridi, isimler, mini harita, öldürme akışı, skor.': 'Enemy and team colors: character stripe, names, minimap, kill feed, score.',
  'NİŞANGAH': 'CROSSHAIR', 'STİL': 'STYLE', 'ARTI': 'CROSS', 'NOKTA': 'DOT', 'DAİRE': 'CIRCLE', 'ARTI + NOKTA': 'CROSS + DOT',
  'RENK': 'COLOR', 'BOYUT': 'SIZE', 'KALINLIK': 'THICKNESS', 'ARALIK': 'GAP', 'DIŞ ÇİZGİ': 'OUTLINE', 'ORTA NOKTA': 'CENTER DOT', 'HAREKETLE AÇILSIN': 'DYNAMIC SPREAD',
  'YEŞİL': 'GREEN', 'CAMGÖBEĞİ': 'CYAN', 'SARI': 'YELLOW', 'BEYAZ': 'WHITE', 'KIRMIZI': 'RED', 'PEMBE': 'PINK',
  'Hareketle açılsın: koşarken, zıplarken ve seri atışta çizgiler açılır; merminin dağılacağı alanı gösterir. Kapalıyken nişangah hep aynı kalır.':
    'Dynamic spread: the lines open up while running, jumping and spraying, showing where your bullets can land. When off, the crosshair never changes.',
  'NİŞANGAHI VARSAYILANA DÖNDÜR': 'RESET CROSSHAIR TO DEFAULT', 'Nişangah varsayılana döndü': 'Crosshair reset to default',
  'ANA SES': 'MASTER VOLUME', 'SİLAH SESLERİ': 'WEAPON SOUNDS', 'AYAK SESLERİ': 'FOOTSTEPS', 'YETENEK VE EFEKTLER': 'ABILITIES & EFFECTS', 'ARAYÜZ SESLERİ': 'INTERFACE SOUNDS',
  'Ana ses her şeyi ayarlar (müzik ve sesli sohbet dahil). Oyun sesi kapalıyken efektler ve müzik susar.':
    'Master volume controls everything (music and voice chat included). With game sound off, effects and music are muted.'
});
