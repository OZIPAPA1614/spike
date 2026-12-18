/* =====================================================================
   08zg · LIQUID GLASS: ana menünün (ve OYNA ekranının) bütün düğmeleri sıvı cam — biçim ve renkler template.html'de (#scr-menu / #scr-play)
   · Kırılma: her düğmenin boyutuna göre bir mercek haritası çizilir (kenara yakın yerde arkadaki görüntü içeri doğru bükülür, kırmızı / mavi hafif ayrılır) ve
     SVG süzgeci olarak backdrop-filter'a verilir. Bunu yalnızca Chromium çizer (body.lqr); öteki tarayıcılar ve telefon bulanık cam görür, DÜŞÜK kalitede
     (body.lql) arka plan süzgeci hiç yoktur.
   · Işık: kenar parıltısı fareyi izler (--mx / --my), basınca düğme esner.
   ===================================================================== */
const LQ = { n: 0, on: false, sv: null, el: [], raf: 0, x: 0, y: 0, ro: null };
const lqOk = () => !IS_TOUCH && !!window.chrome && typeof ResizeObserver === 'function' && !!window.CSS && CSS.supports('backdrop-filter', 'url(#a) blur(1px)');
/* w × h, köşe r: kenardan b piksel içeri doğru azalan bükülme; R = x, G = y kayması (0,5 = yok) */
function lqMap(w, h, r) {
  return canvasOf(w, h, c => {
    const im = c.createImageData(w, h), d = im.data, b = Math.min(h * 0.48, 30), hx = w / 2, hy = h / 2;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const px = x + 0.5 - hx, py = y + 0.5 - hy, qx = Math.abs(px) - hx + r, qy = Math.abs(py) - hy + r, l = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)), dist = -(l + Math.min(Math.max(qx, qy), 0) - r);
      let nx = 0, ny = 0; if (qx > 0 && qy > 0 && l > 0.001) { nx = qx / l; ny = qy / l; } else if (qx > qy) nx = 1; else ny = 1; if (px < 0) nx = -nx; if (py < 0) ny = -ny;
      const t = clamp(1 - dist / b, 0, 1), m = 1 - Math.sqrt(Math.max(0, 1 - t * t)), k = (y * w + x) * 4; // daire kesitli cam kenarı
      d[k] = 127.5 - nx * m * 127.5; d[k + 1] = 127.5 - ny * m * 127.5; d[k + 2] = 128; d[k + 3] = 255;
    }
    c.putImageData(im, 0, 0);
  }).toDataURL();
}
function lqFilter(id, w, h, r) {
  const S = 'http://www.w3.org/2000/svg', mk = (n, a, p) => { const e = document.createElementNS(S, n); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
  if (!LQ.sv) { LQ.sv = document.createElementNS(S, 'svg'); LQ.sv.setAttribute('width', 0); LQ.sv.setAttribute('height', 0); LQ.sv.style.cssText = 'position:absolute;pointer-events:none'; LQ.sv.setAttribute('aria-hidden', 'true'); document.body.appendChild(LQ.sv); }
  const old = document.getElementById(id); if (old) old.remove(); const f = mk('filter', { id, x: 0, y: 0, width: w, height: h, filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' }, LQ.sv), s = Math.min(h * 1.15, 72);
  mk('feImage', { href: lqMap(w, h, r), x: 0, y: 0, width: w, height: h, preserveAspectRatio: 'none', result: 'm' }, f);
  const CH = [[1.1, '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0', 'r'], [1, '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0', 'g'], [0.9, '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0', 'b']]; // renkler biraz farklı kırılır
  for (const [k, v, n] of CH) { mk('feDisplacementMap', { in: 'SourceGraphic', in2: 'm', scale: (s * k).toFixed(1), xChannelSelector: 'R', yChannelSelector: 'G', result: 'd' + n }, f); mk('feColorMatrix', { in: 'd' + n, type: 'matrix', values: v, result: n }, f); }
  mk('feBlend', { in: 'r', in2: 'g', mode: 'screen', result: 'rg' }, f); mk('feBlend', { in: 'rg', in2: 'b', mode: 'screen' }, f);
}
/* düğmenin boyutu değişti (dil, pencere, gizli → görünür): merceği yeniden çiz */
function lqFit(b) {
  const w = Math.round(b.offsetWidth), h = Math.round(b.offsetHeight); if (w < 8 || h < 8 || b._lq === w + 'x' + h) return; b._lq = w + 'x' + h;
  const id = 'lq' + (b._lqi || (b._lqi = ++LQ.n)), r = Math.min(parseFloat(getComputedStyle(b).borderTopLeftRadius) || 0, h / 2, w / 2); lqFilter(id, w, h, r); b.style.setProperty('--lq', 'url(#' + id + ')');
}
function lqLight() { LQ.raf = 0; for (const b of LQ.el) { const r = b.getBoundingClientRect(); if (!r.width) continue; b.style.setProperty('--mx', (LQ.x - r.left).toFixed(0) + 'px'); b.style.setProperty('--my', (LQ.y - r.top).toFixed(0) + 'px'); } }
function lqMode() { document.body.classList.toggle('lql', SETTINGS.gfx === 'low'); document.body.classList.toggle('lqr', LQ.on && SETTINGS.gfx !== 'low'); }
function lqInit() {
  LQ.el = [...document.querySelectorAll('#scr-menu button:not(.hbt), #scr-play .menu-col button')]; LQ.on = lqOk(); lqMode();
  if (!IS_TOUCH) addEventListener('pointermove', e => { if (UI.screen !== 'scr-menu' && UI.screen !== 'scr-play') return; LQ.x = e.clientX; LQ.y = e.clientY; if (!LQ.raf) LQ.raf = requestAnimationFrame(lqLight); }, { passive: true });
  if (!LQ.on) return; LQ.ro = new ResizeObserver(L => { try { for (const e of L) lqFit(e.target); } catch (x) { LQ.on = false; lqMode(); } }); for (const b of LQ.el) LQ.ro.observe(b);
}
