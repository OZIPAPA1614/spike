/* =====================================================================
   02o · BÖLGE + GECİKME ÖLÇÜMÜ (herkese açık sunucu eşleşmesi, 02i)
   · Bölge cihazın saat diliminden bulunur (Intl … timeZone; bulunamazsa dil): TR · EU · ME · NA · SA · AS · OC · AF.
     Ayarlar → BÖLGE ile elle seçilebilir (spk_region; boş = otomatik). Host açık oda kaydına rg olarak yazar.
   · HIZLI KATIL önce kendi bölgendeki (sonra komşu bölgelerdeki) odaları sıralar, en iyi 3 adaya aynı anda kısa bir
     "yoklama" bağlantısı açar ({t:'probe'} × 3 → en düşük gidiş-dönüş), sonra gecikmesi en düşük odaya girer.
     Host yoklamayı oyuncu eklemeden yanıtlar (06_net hostRecv 'probe') ve bağlantıyı birkaç saniyede kapatır.
   ===================================================================== */
const RG_IDS = ['TR', 'EU', 'ME', 'NA', 'SA', 'AS', 'OC', 'AF'];
const RG_NAME = { TR: 'Türkiye', EU: 'Avrupa', ME: 'Orta Doğu', NA: 'Kuzey Amerika', SA: 'Güney Amerika', AS: 'Asya', OC: 'Okyanusya', AF: 'Afrika' };
const RG_NEAR = { TR: ['EU', 'ME'], EU: ['TR', 'ME', 'AF'], ME: ['TR', 'EU', 'AS'], NA: ['SA'], SA: ['NA'], AS: ['OC', 'ME'], OC: ['AS'], AF: ['EU', 'ME'] };
const RG_ME = /^(Asia\/(Dubai|Riyadh|Qatar|Bahrain|Kuwait|Muscat|Aden|Baghdad|Tehran|Amman|Beirut|Damascus|Jerusalem|Tel_Aviv|Gaza|Hebron|Nicosia|Famagusta|Baku|Tbilisi|Yerevan)|Africa\/Cairo|Iran|Israel|Egypt)$/;
const RG_SA = /^(America\/(Sao_Paulo|Argentina\/.+|Buenos_Aires|Cordoba|Santiago|Punta_Arenas|Lima|Bogota|Caracas|La_Paz|Montevideo|Asuncion|Guayaquil|Cayenne|Paramaribo|Guyana|Fortaleza|Recife|Bahia|Belem|Manaus|Cuiaba|Campo_Grande|Porto_Velho|Boa_Vista|Rio_Branco|Eirunepe|Noronha|Araguaina|Maceio|Santarem)|Atlantic\/Stanley|Pacific\/(Galapagos|Easter)|Brazil\/.+|Chile\/.+)$/;
/* saat dilimi (+ dil yedeği) → bölge kodu */
function rgFromTz(tz, lang) {
  tz = String(tz || '');
  if (/^(Europe\/Istanbul|Asia\/Istanbul|Turkey)$/.test(tz)) return 'TR';
  if (RG_ME.test(tz)) return 'ME';
  if (/^(Europe\/|Arctic\/)/.test(tz) || /^Atlantic\/(Reykjavik|Canary|Faroe|Faeroe|Madeira|Azores)$/.test(tz) || /^(GB|Eire|Poland|Portugal|Iceland)$/.test(tz)) return 'EU';
  if (RG_SA.test(tz)) return 'SA';
  if (/^(America|Canada|US|Mexico)\//.test(tz) || /^Pacific\/Honolulu$/.test(tz)) return 'NA';
  if (/^(Australia|Antarctica)\//.test(tz) || /^Pacific\//.test(tz) || /^NZ$/.test(tz)) return 'OC';
  if (/^Africa\//.test(tz)) return 'AF';
  if (/^(Asia|Indian)\//.test(tz) || /^(Japan|Singapore|Hongkong|PRC|ROC|ROK)$/.test(tz)) return 'AS';
  const l = String(lang || '').toLowerCase();
  if (/^tr/.test(l)) return 'TR';
  if (/^(ar|fa|he)\b/.test(l)) return 'ME';
  if (/^(pt-br|es-(ar|cl|co|pe|ve|uy|py|bo|ec))/.test(l)) return 'SA';
  if (/^(en-us|en-ca|es-mx|es-us|fr-ca)/.test(l)) return 'NA';
  if (/^(en-au|en-nz)/.test(l)) return 'OC';
  if (/^(ja|ko|zh|hi|th|vi|id|ms|bn|ur)\b/.test(l)) return 'AS';
  return 'EU';
}
let RG_AUTO = '';
function rgDetect() {
  if (RG_AUTO) return RG_AUTO;
  let tz = '', lang = '';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { }
  try { lang = navigator.language || ''; } catch (e) { }
  return (RG_AUTO = rgFromTz(tz, lang));
}
/* ayarlardaki seçim (spk_region) ya da otomatik */
function rgPref() { try { const v = localStorage.getItem('spk_region'); return RG_IDS.includes(v) ? v : ''; } catch (e) { return ''; } }
function rgMine() { return rgPref() || rgDetect(); }
function rgSet(v) { try { if (RG_IDS.includes(v)) localStorage.setItem('spk_region', v); else localStorage.removeItem('spk_region'); } catch (e) { } }
function rgName(c) { return RG_NAME[c] || '?'; }
/* 0 aynı bölge · 1 komşu · 1.5 bilinmiyor (eski sürüm oda) · 2 uzak */
function rgDist(a, b) { if (!a || !b || !RG_NAME[b]) return 1.5; return a === b ? 0 : (RG_NEAR[a] || []).includes(b) ? 1 : 2; }

/* ---------- YOKLAMA: odalara gerçek gecikme (ms) ----------
   codes: oda kodları (en fazla 3) · ms: eşleştirme sunucusuna bağlandıktan sonra bekleme süresi.
   Sonuç { KOD: { ms, p (insan sayısı), g (maçta), rg } } — yanıt vermeyen oda listede yok. */
function pubProbe(codes, ms, hs) { // hs: { kod: host eş kimliği } (göçten sonra, 06g)
  return new Promise(res => {
    const out = {}; codes = (codes || []).slice(0, 3);
    if (!codes.length || !netAvailable() || !rtcAvailable()) { res(out); return; }
    let peer = null, done = false, left = codes.length, tB = 0;
    const conns = [];
    const fin = () => {
      if (done) return; done = true; clearTimeout(tA); clearTimeout(tB);
      for (const c of conns) { try { c.close(); } catch (e) { } }
      try { peer.destroy(); } catch (e) { }
      res(out);
    };
    const tA = setTimeout(fin, ms + 5000); // eşleştirme sunucusuna da ulaşılamazsa
    try { peer = new Peer(peerOpts()); } catch (e) { clearTimeout(tA); res(out); return; }
    peer.on('error', () => { }); // olmayan oda: 'peer-unavailable' — süre dolunca biter
    peer.on('open', () => {
      if (done) return;
      tB = setTimeout(fin, ms);
      for (const code of codes) {
        let c; try { c = peer.connect((hs && hs[code]) || PEER_PREFIX + String(code).toLowerCase(), { reliable: true, serialization: 'json' }); } catch (e) { continue; }
        conns.push(c);
        let n = 0, best = Infinity;
        const send = () => netSend(c, { t: 'probe', c: performance.now() });
        c.on('open', send);
        c.on('data', d => {
          if (done || !d || d.t !== 'probe') return;
          const r = performance.now() - (+d.c || 0);
          if (r >= 0 && r < best) best = r;
          out[code] = { ms: Math.max(1, Math.round(best)), p: d.p | 0, g: !!d.g, rg: RG_NAME[d.rg] ? d.rg : '' };
          if (++n < 3) send(); else { try { c.close(); } catch (e) { } if (--left <= 0) fin(); }
        });
      }
    });
  });
}

/* bölge adları birleşik metinlerin içinde de çevrilsin (ör. "Bölgen: Avrupa") */
Object.assign(EN_FRAG, {
  'Avrupa': 'Europe', 'Orta Doğu': 'Middle East', 'Kuzey Amerika': 'North America', 'Güney Amerika': 'South America',
  'Asya': 'Asia', 'Okyanusya': 'Oceania', 'Afrika': 'Africa', ' · Bölgen: ': ' · Your region: ', 'Odaların gecikmesi ölçülüyor…': 'Measuring room latency…'
});
try { _EN_RE = null; _EN_CACHE.clear(); } catch (e) { }
