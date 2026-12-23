#!/usr/bin/env python3
"""NOVA günlük sağlık kontrolü.

Kullanım (depo kökünden):  python3 tests/check.py [--quick] [--only=11,12]  (--only: yalnızca tests/sections.py bölümleri)
  1) src/ derlenir ve yayındaki index.html ile karşılaştırılır (biri index.html'i elle değiştirdiyse yakalar)
  2) index.html tarayıcıda açılır: menüler, mağaza (desenli skinler, öldürme efektleri, kasa açma), ayarlar, dil
  3) Her haritada botlarla maç oynatılır (--quick değilse 2 haritada TAM maç)
  3b) PARKUR modu: botlarla 5 raunt (--quick: 1 raunt)
  3c) SİLAH YARIŞI ve SÜPERNOVA: botlarla maç (--quick: 4 dk) · 3c2) DEATHMATCH: botlarla tam maç (kısaltılmış öldürme sınırı)
  4) Tek oyunculu arayüz akışı (ajan seçimi → sinematik giriş → oyun → çizim) + PARKUR arayüz akışı
  4c) Kontrol ayarları (tuş atama, dokunmatik düzen) · 4d) Oyun kolu (sahte standart kol: menü gezinme, oyunda tuşlar, telefonda dokunmatik gizleme)
  4e) Görüntü ve ses ayarları (nişangah, görüş açısı, HUD boyutu, renk körlüğü, ses kategorileri)
  4f) Maç kuralları · 4g) İletişim: PROFİL (kart / unvan / sprey), ping, telsiz, duvardan vuruş, silah inceleme, sprey, "seni öldüren" kartı
  4i) ATIŞ POLİGONU (isabet / kafa / doğruluk, REFLEKS, 30 HEDEF + rekor, sınırsız mermi, menüden silah, kol, telefon) ve DEATHMATCH (tek oyunculu)
  5) Çok oyunculu: yerel eşleştirme sunucusuyla host + istemci (oda, katılma, maç, hareket, sohbet, ses) + PARKUR eşitlemesi
     + maç kuralları + iletişim (kart / unvan eşitlemesi, takıma özel ping / telsiz, sprey) + DEATHMATCH (host ↔ istemci rakip, izleyici, aynı sıralama)
  4j) İLERLEME: maç sonu XP / seviye, istatistik + geçmiş, başarımlar, görevler, battle pass, kol, telefon, İngilizce · 5f) istemcinin kendi istatistiği
  6) Herkese açık sunucu eşleşmesi (yerel Firebase taklidiyle) · 7b) İLERLEME bulut birleştirme (iki cihaz, aynı hesap)
  4k) DERECELİ: puan hesabı, kümeler, sezon, bekleyen maç, bulut, kol, İngilizce, telefon · 5g) 3 tarayıcıda dereceli maç (dengeleme, ±RP,
      atılma / çıkma = yenilgi, host gidince yeni host, tek insan puansız) · 6b) dereceli açık oda · 7c) ARKADAŞLAR / GENEL sıralama (Firebase taklidi)
  5h–5j) MAÇA GERİ DÖN: kopan istemcinin yerine bot + uyarı, yeni sayfadan menü bandıyla (kol) dönüş, aynı yer / para / skor / sayaçlar, sayfa
      yenilenmeden kendiliğinden yeniden bağlanma, yabancı / yanlış anahtar / atılan reddi, maç sonu XP · dereceli geri dönüş + dönmeyene yenilgi ·
      deathmatch ve parkur · 6c) bölge (saat dilimi) + gecikmeye göre açık oda eşleşmesi, yoklama oyuncu eklemez · 6d) İngilizce + telefon arayüzü
  5k–5m) HOST GÖÇÜ: ardıl sırası, liste + yedek, kendi bağlantısı kopan ardıl host olmaz, host çöker → ardıl yeni host (dereceli, istemci + izleyici,
      durum, botlar, girdi, uyarı), eski host MAÇA GERİ DÖN ile döner, maç sonu ±RP / XP / istatistik · lobi göçü (aynı kod, ayarlar, kimlikler, kodla
      yeni oyuncu), ajan seçiminde → lobi, deathmatch'te bilerek çıkış · zincir (host + ardıl) + kurulu bomba, parkur, ardılsız → maç biter · 6e) arayüz
  5n) HOST ARKA PLANDA: donan (CDP Debugger.pause) host kısa donmada host kalır, uzun donmada yeni host'u bulup (duyuru / dedektör) ona istemci olarak döner
  6f) İnceleme düzeltmeleri: telefonda skor tabloları / maç sonu düğmesi sığar, duraklatma menüsünde TELSİZ / EMOTE (kol), PROFİL İngilizce kilit
      yazıları, başka sekmede süren maç için bant gizli, normal arama dereceli odaya girmez (atma oylaması 5c / 5g, dereceli sonuç 5i, profil indirme 7b)
  10) TUŞ DÜZENİ (Shift yürü, C eğil, ENTER sohbet, F1/F2 oy…) · GÜNDÜZ (güneş + hafif parlama) / GECE (kafa lambası) · BOMBALAR (el bombası,
      flaş, molotof: mağaza, 4. yuva, fırlatma, etkiler, botlar) + 2 tarayıcıda zaman ve bomba eşitlemesi
  11) OYUNCU GÜVENLİĞİ (tests/sections.py): küfür filtresi, sessize al / yazılarını gizle, engelle (bulut), şikayet + admin listesi
  12) YENİ SİLAHLAR: makineli tabanca, pompalı, ağır makineli, yarı otomatik nişancı
  13) YENİ MODLAR: TAKIM DEATHMATCH, 2'YE 2 (tek bölge), KISA BOMBA
  14) ETKİLEŞİMLİ EĞİTİM: 9 adım gerçek tuşlarla, öneri bandı, kol, telefon, İngilizce
  15) MAÇ TEKRARI: kayıt = gerçek, oynatma, saklama, kol, telefon, 2 tarayıcı
  16) KLAN: kur / istek / davet / at / ayrıl / dağıt, kurallar, adların önünde etiket
  17) TURNUVA: kura, ağaç, 3 tarayıcıda maçlar + izleyenler, şampiyon ödülü, host göçü, hükmen, telefon, İngilizce
  18) TAKAS: istek, teklif, iki onay, eşya değişimi + bulut, kopan bağlantı, geri verme, telefon, İngilizce
  21) PLAZA mağazaları (kırılan cam), etkileşimli eşyalar, yaşam kanadı, gizemli kapı, hikâye görevi, CERRAH, hikâyenin sonu (tek, 2 tarayıcı, telefon, İngilizce, kol)
  22) ÇOK OYUNCULU HİKÂYE 1: gizemli kapı herkese birlikte, ortak görev, CERRAH (can, nişan, birden çok hedef), istemci eşitlemesi, host göçü, ortak son, müzikler
  23) HİKÂYE 2 · SON DÜDÜK: 12 haritada tek gizli kapı, merdiven, KAT SIFIR'ın bütün evreleri, Hakem, son · 3 tarayıcı (oylama, eşitleme), telefon, İngilizce
  24) SONLAR: ışınlanan Cerrah, gizli girişler, HİKÂYE 3–5 ve BÜYÜK FİNAL baştan sona, SONLAR ekranı, 10 YIL SONRA kapanışı (tek oyunculu) · telefon, İngilizce, Rusça
  26) STADYUM: kilit (SON DÜDÜK'ten sonra), saha, tribün, bağırarak söylenen şarkı ve tepkiler, gece, 2 tarayıcı (oda kurucusunun kilidi, oylama), telefon, İngilizce
  27) IŞIK / ULTRA: güneş ışığı düğmesi (gölge ölçümü, gece / düşükte kapalı, yavaş cihazda kendiliğinden kapanır), ULTRA grafik 13 haritada gündüz + gece, doku üretimi, bellek, hata → YÜKSEK, telefon, 6 dil
  28) LIQUID GLASS: ana menü ve OYNA ekranı düğmeleri (mercek, kalite, fare ışığı, kol odağı, telefon, 6 dil)
  29) MENÜ KÖŞESİ / GÜNLÜK: giriş ödülü (seri, iki cihaz), günlük paketler (fiyat, tekrar, gece yarısı), simgeler ve rozetler, yenilikler, menü müziği, telefon, 6 dil
  30) SADE AYARLAR + TELEFONDA ÖLÜM BİLGİSİ: beş sekme, ⓘ açıklamalar, kol, telefon, 6 dil · ölünce tek ince şerit, dövüş düğmeleri gizli, akış en çok 3 satır
  25) SONLAR BİRLİKTE: aynı dört görev 3 tarayıcıda, maçtan oylamayla geçiş, finalde host göçü, herkese son ve kapanış
  19) 3B LOBİ ODASI: yürüme, terminal, arcade, kapsül → uzay → YÜKLENİYOR → sinematik, 3 tarayıcı, kol, telefon, İngilizce (1–18. bölümler klasik lobi ekranıyla: spk_room 0)
  20) DİLLER (6 dil, kayıttan sonra dil → eğitim), AKŞAM MODU (oda + maç, 2 tarayıcı), HARİTA DETAYLARI (12 harita), telefon
Çıkış kodu 0 = sorun yok. Her bulgu "FAIL:" ile başlar.
"""
import functools, http.server, json, os, re, socketserver, subprocess, sys, tempfile, threading, time, urllib.request
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QUICK = '--quick' in sys.argv
ONLY = next((a[7:].split(',') for a in sys.argv if a.startswith('--only=')), None)  # --only=11,12: yalnızca tests/sections.py bölümleri (geliştirirken)
SHOTS = os.environ.get('NOVA_SHOTS', '')  # ekran görüntüleri klasörü (isteğe bağlı)
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
ARGS = ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist',
        '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--disable-features=WebRtcHideLocalIpsWithMdns']
FAILS = []
def fail(msg): FAILS.append(msg); print('FAIL:', msg, flush=True)
def ok(msg): print('ok  :', msg, flush=True)

# ---------- 1) derleme tutarlılığı ----------
tmp = tempfile.mkdtemp()
built = os.path.join(tmp, 'built.html')
subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'build.py'), os.path.join(ROOT, 'src'), built], check=True, capture_output=True)
chk = subprocess.run(['node', '--check', built + '.js'], capture_output=True, text=True)
if chk.returncode: fail('src/ JavaScript sözdizimi hatası: ' + chk.stderr[:600])
else: ok('src/ derlendi, sözdizimi temiz')
# aynı adlı iki işlev (sonraki öncekini sessizce ezer) ve eski iPhone'ların açamadığı geriye bakan regex
_js = open(built + '.js', encoding='utf8').read(); _fn = re.findall(r'^(?:async )?function\*? ([A-Za-z_$][\w$]*)', _js, re.M); _dup = sorted({n for n in _fn if _fn.count(n) > 1}) if len(_fn) != len(set(_fn)) else []
if _dup: fail('aynı adlı işlev: ' + ', '.join(_dup))
if re.search(r'/[^/\n]*\(\?<[=!][^/\n]*/[a-z]*', re.sub(r'/\*.*?\*/', '', _js, flags=re.S)): fail('geriye bakan regex ((?<!…)): iOS 16.4 öncesi açılmaz')
_fn = {}  # aynı adlı iki genel fonksiyon: dosyalar birleştirildiği için sonraki öncekini sessizce ezer
for _l in open(built + '.js', encoding='utf-8'):
    _m = re.match(r'(?:async )?function\*? ([A-Za-z_$][\w$]*)', _l)
    if _m: _fn[_m[1]] = _fn.get(_m[1], 0) + 1
if [k for k, v in _fn.items() if v > 1]: fail('src/ içinde aynı adlı fonksiyonlar (biri ötekini eziyor): ' + ', '.join(k for k, v in _fn.items() if v > 1))
if open(built, encoding='utf-8').read() != open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read():
    fail('index.html, src/ derlemesiyle AYNI DEĞİL (biri index.html\'i elle değiştirmiş ya da derlemeyi unutmuş). '
         'Farkı src/ içine işle, sonra: python3 tools/build.py src index.html')
else: ok('index.html = src/ derlemesi')

# ---------- yerel sunucular ----------
class Q(socketserver.ThreadingMixIn, socketserver.TCPServer): allow_reuse_address = True; daemon_threads = True  # tek iş parçacığında boşta bekleyen bir bağlantı sayfa yüklemesini kilitlemesin
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = Q(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT))
PORT = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
SIG, FBP = PORT + 1, PORT + 2
sig = subprocess.Popen([sys.executable, os.path.join(ROOT, 'tests', 'sigserver.py'), str(SIG)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
fb = subprocess.Popen([sys.executable, os.path.join(ROOT, 'tests', 'fbmock.py'), str(FBP)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(0.8)
URL = f'http://127.0.0.1:{PORT}/index.html'
INIT = ("window.__NOSPLASH=1;window.__mbg='fps';window.__PEER_OPTS={host:'127.0.0.1',port:%d,secure:false,path:'/'};" % SIG +
        "window.__FB_OPTS={auth:'http://127.0.0.1:%d/v1/',tok:'http://127.0.0.1:%d/token',db:'http://127.0.0.1:%d/db'};" % (FBP, FBP, FBP) +
        "try{localStorage.setItem('spk_mus','0');localStorage.setItem('spk_gfx','low');localStorage.setItem('spk_guest','1');if(!localStorage.getItem('spk_lang'))localStorage.setItem('spk_lang','tr');localStorage.setItem('spk_room','0');}catch(e){}")  # spk_room 0: 3B lobi odası kapalı (klasik lobi ekranı) — oda 19. bölümde açık denenir

def page(ctx, tag, errs, nick, vw=None, init=''):
    pg = ctx.new_page()
    if vw: pg.set_viewport_size(vw)
    pg.on('pageerror', lambda e: errs.append(f'{tag} sayfa hatası: {e} {str(e.stack)[:400]}'))
    pg.on('console', lambda m: errs.append(f'{tag} konsol hatası: {m.text[:300]}') if m.type == 'error' and 'Failed to load' not in m.text and 'ERR_' not in m.text else None)
    pg.add_init_script(INIT + init + ("try{localStorage.setItem('spk_nick',%s);}catch(e){}" % json.dumps(nick)))
    pg.goto(URL); pg.wait_for_timeout(700)
    if pg.is_visible('#accOv'):
        try: pg.click('#accGuest'); pg.wait_for_timeout(200)
        except Exception: pass
    return pg

def until(pg, js, n=60, step=250):
    for _ in range(n):
        try:
            if pg.evaluate(js): return True
        except Exception: pass
        pg.wait_for_timeout(step)
    return False

def report_errs(errs, where):
    if errs:
        uniq = list(dict.fromkeys(errs))
        fail(f'{where}: {len(uniq)} farklı tarayıcı hatası, ilki: {uniq[0]}')
        for e in uniq[1:5]: print('      ', e)
    else: ok(f'{where}: tarayıcı hatası yok')

class OnlyDone(Exception): pass
class SecT:  # tests/sections.py bölümlerinin kullandığı ortak yardımcılar
    pass
for _k in ('page', 'until', 'fail', 'ok', 'report_errs', 'QUICK', 'SHOTS', 'FBP', 'SIG', 'URL', 'PORT', 'ROOT', 'INIT'): setattr(SecT, _k, staticmethod(globals()[_k]) if callable(globals()[_k]) else globals()[_k])
sys.path.insert(0, os.path.join(ROOT, 'tests'))
import sections
try:
  with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME, args=ARGS)
    if ONLY:
        for s in ONLY: sections.SECTIONS[s](b, SecT)
        b.close(); raise OnlyDone

    # ---------- 1b) açılış ekranı (OZN studios → NOVA yükleme) ----------
    errs = []
    ctx = b.new_context(viewport={'width': 960, 'height': 540})
    try:
        SP = ctx.new_page()
        SP.on('pageerror', lambda e: errs.append(f'AÇILIŞ sayfa hatası: {e}'))
        SP.add_init_script("try{localStorage.setItem('spk_mus','0');localStorage.setItem('spk_guest','1');localStorage.setItem('spk_nick','Acilis');}catch(e){}")
        SP.goto(URL); SP.wait_for_timeout(300)
        if not SP.evaluate("() => !!document.getElementById('splash') && document.getElementById('splash').classList.contains('on')"): fail('açılış ekranı görünmedi')
        elif not until(SP, "() => !document.getElementById('splash') && UI.screen==='scr-menu'", 60): fail('açılış ekranı kapanmadı / menü gelmedi')
        else: ok('açılış ekranı: OZN studios → NOVA yükleme → menü')
    except Exception as e: fail('açılış ekranı: ' + str(e)[:300])
    report_errs(errs, 'açılış ekranı')
    ctx.close()

    # ---------- 2) menüler ----------
    errs = []
    ctx = b.new_context(viewport={'width': 1100, 'height': 680}, permissions=['microphone'])
    M = page(ctx, 'MENÜ', errs, 'Kontrol')
    try:
        M.click('#btnStore'); M.wait_for_timeout(300)
        for tab, want in (('sw', 5), ('ws', 40), ('cs', 40), ('kf', 12), ('cr', 3)):
            M.click(f'#stTabs button[data-tab={tab}]'); M.wait_for_timeout(250)
            n = M.evaluate("() => document.querySelectorAll('#stGrid .sc').length")
            if n < want: fail(f'mağaza sekmesi {tab}: yalnızca {n} kart')
        # öldürme efekti satın al + kuşan; kasaya özel eşya satın alınamaz
        r = M.evaluate("() => { SHOP.prof.gems = 20000; SHOP.save(); const a = SHOP.buy('kf', 'k04'), b = SHOP.buy('ws', 'w41'); return [a, b, SHOP.prof.kfx, SHOP.cos().kf, SHOP.prof.gems]; }")
        if r[:4] != ['ok', 'ex', 'k04', 'k04'] or r[4] != 20000 - 1600: fail(f'mağaza: öldürme efekti alma / kasaya özel eşya kuralı bozuk {r}')
        # KASA: arayüzden aç, atla, sonuç; gems düşer, eşya envantere girer (kopyaysa iade)
        M.click('#stTabs button[data-tab=cr]'); M.wait_for_timeout(250)
        g0 = M.evaluate("() => SHOP.prof.gems")
        M.click('#stGrid .sc.case >> nth=0 >> button'); M.wait_for_timeout(700)
        if not M.evaluate("() => UI.caseOpen && CASEUI.spin && !$('caseOv').classList.contains('hidden')"): fail('kasa açılış ekranı / dönen şerit başlamadı')
        M.click('#caseSkip'); M.wait_for_timeout(300)
        r = M.evaluate("() => { const r = CASEUI.res; return { vis: !$('caseRes').classList.contains('hidden'), own: SHOP.owns(r.kind, r.id), dup: r.dup, ref: r.refund, gems: SHOP.prof.gems, spin: CASEUI.spin }; }")
        price = M.evaluate("() => CASEM.cs1.price")
        if not r['vis'] or r['spin'] or not r['own'] or r['gems'] != g0 - price + (r['ref'] if r['dup'] else 0): fail(f'kasa sonucu hatalı {r} (önce {g0})')
        M.keyboard.press('Escape'); M.wait_for_timeout(200)
        if M.evaluate("() => UI.caseOpen || !$('caseOv').classList.contains('hidden')"): fail('kasa ekranı ESC ile kapanmadı')
        st = M.evaluate("() => { const save = JSON.stringify(SHOP.prof); SHOP.prof.gems = 1e9; const n = {}; let bad = 0; for (const c of CASES) for (let i = 0; i < 600; i++) { const r = SHOP.openCase(c.id); if (r.r !== 'ok' || !SHOP.owns(r.kind, r.id)) bad++; n[r.rar] = (n[r.rar] || 0) + 1; } SHOP.prof = SHOP.fix(JSON.parse(save)); SHOP.save(); const dd = caseOdds(CASEM.cs4).find(o => o.r.k === 'ultra'); return { n, bad, sum: CASES.map(c => Math.round(caseOdds(c).reduce((a, o) => a + o.p, 0))), dd: dd && dd.p, ddn: dd && dd.n, dds: dd && _pct(dd.p), ddx: CASES.filter(c => c.id !== 'cs4' && caseOdds(c).some(o => o.r.k === 'ultra')).length }; }")
        if st['bad'] or any(s != 100 for s in st['sum']) or not st['n'].get('gold'): fail(f'kasa olasılıkları / açılışları hatalı {st}')
        elif st['dd'] is None or abs(st['dd'] - 0.001) > 1e-9 or st['ddn'] != 1 or st['dds'] != '%0,001' or st['ddx']: fail(f"Dederam (★★ Efsanevi) Yeniden Başlıyoruz kasasında tam %0,001 değil / yanlış yazılıyor {st}")
        else: ok(f"kasalar: arayüzden açıldı, 1800 açılışta nadirlik dağılımı {st['n']}")
        M.click('#scr-store [data-back]'); M.wait_for_timeout(200)
        M.click('#btnSettings'); M.wait_for_timeout(200); M.evaluate("() => closeSettings && closeSettings()")
        M.click('#btnSettings'); M.wait_for_timeout(200); M.click('#btnFriends'); M.wait_for_timeout(200); M.click('#scr-friends [data-back]'); M.wait_for_timeout(200)
        M.click('#btnSettings'); M.wait_for_timeout(200); M.click('#btnHelp'); M.wait_for_timeout(200); M.click('#scr-help [data-back]'); M.wait_for_timeout(200)
        M.click('#btnPlay'); M.wait_for_timeout(200)
        if not M.is_visible('#btnSP') or not M.is_visible('#btnPub'): fail('OYNA ekranında oyun türleri görünmüyor')
        M.click('#scr-play [data-back]'); M.wait_for_timeout(200)
        M.evaluate("() => setLang('en')"); M.wait_for_timeout(200); M.evaluate("() => setLang('tr')")
        ok('menü, mağaza, ayarlar, arkadaşlar, dil açıldı')
    except Exception as e: fail('menü gezintisi: ' + str(e)[:300])

    # ---------- 3) botlarla maçlar (tüm haritalar) ----------
    M.evaluate("""() => { window.__start = (mi, i) => {
        const A=['vex','ignis','mist','aegis','pulse'], B=['chrono','terra','vital','volt','phantom'];
        const t0 = i%2 ? B : A, t1 = i%2 ? A : B, roster=[];
        t0.forEach((a,j)=>roster.push({id:j?'x'+j:'h',name:a,team:0,agent:a,bot:j>0,cos:j%2?(j===1?{sw:4,ws:'w20',cs:'c20',kf:'k04'}:{sw:4,ws:'w42',cs:'c43',kf:'k13'}):{ws:'w40',cs:'c40',kf:['k03','k11'][j%4>>1]}}));
        t1.forEach((a,j)=>roster.push({id:'y'+j,name:a,team:1,agent:a,bot:true}));
        NET.mode='off'; G.myId='h'; launchGame(roster, {teamSize:5, fill:true, diff:['kolay','normal','zor'][i%3], map:mi});
        const me=S.pmap.h; me.ctrl='bot'; me.isBot=true; me.ai=newAI(me); G.paused=true; }; }""")
    nmaps = M.evaluate("() => MAPS.length")
    full = set() if QUICK else {0, nmaps - 2, nmaps - 1}  # MERKEZ, PLAZA (iki kat), STADYUM (açık saha)
    for mi in range(nmaps):
        before = len(errs)
        try:
            M.evaluate(f"() => __start({mi}, {mi})")
            limit = 4200 if mi in full else 150
            sim, r = 0, None
            while True:
                r = M.evaluate("() => { for (let i=0;i<3600;i++){ hostTick(SIM_DT); S.evq.length=0; if (S.phase==='over') break; } render(1/60); return {phase:S.phase, round:S.round, score:S.score, map:MAPS[CUR_MAP].id}; }")
                sim += 60
                if r['phase'] == 'over' or sim >= limit: break
            if mi in full and r['phase'] != 'over': fail(f"harita {r['map']}: tam maç {sim} sn'de bitmedi ({r})")
            elif len(errs) == before: ok(f"harita {mi} {r['map']}: {'TAM maç ' + str(r['score']) if mi in full else str(r['round']) + '. raunda kadar'} hatasız")
        except Exception as e: fail(f'harita {mi}: ' + str(e)[:300])
    # ---------- 3b) PARKUR: botlarla 5 raunt ----------
    try:
        M.evaluate("""() => { const A=['vex','ignis','mist','aegis','pulse'], B=['chrono','terra','vital','volt','phantom'], roster=[];
            A.forEach((a,j)=>roster.push({id:j?'x'+j:'h',name:a,team:0,agent:a,bot:j>0})); B.forEach((a,j)=>roster.push({id:'y'+j,name:a,team:1,agent:a,bot:true}));
            NET.mode='off'; G.myId='h'; launchGame(roster, {teamSize:5, fill:true, diff:'normal', map:0, mode:'pk', pkSeed: 777});
            const me=S.pmap.h; me.ctrl='bot'; me.isBot=true; me.ai=pkNewAI(me); G.paused=true;
            window.__pkr=[]; const o=pkEndRound; pkEndRound=(w,r)=>{ window.__pkr.push(r); o(w,r); }; }""")
        want = 1 if QUICK else 5
        sim, r = 0, None
        while sim < 1500:
            r = M.evaluate("() => { for (let i=0;i<3600;i++){ hostTick(SIM_DT); S.evq.length=0; if (S.phase==='over') break; } render(1/60); return {phase:S.phase, round:S.round, ends:window.__pkr.slice(), wins:S.players.reduce((a,p)=>a+(p.pkW||0),0), map:PKMAP&&PKMAP.name}; }")
            sim += 60
            if r['phase'] == 'over' or len(r['ends']) >= want: break
        if len(r['ends']) < want: fail(f'PARKUR: {sim} sn\'de {want} raunt bitmedi ({r})')
        elif r['ends'].count('fin') < max(1, want - 1): fail(f'PARKUR: botlar bitişe varamıyor (raunt sonları: {r["ends"]})')
        elif not QUICK and r['phase'] != 'over': fail(f'PARKUR: 5 raunttan sonra maç bitmedi ({r})')
        else: ok(f"PARKUR: botlarla {len(r['ends'])} raunt ({r['ends'].count('fin')} tanesi bitişe varılarak), harita {r['map']}")
    except Exception as e: fail('PARKUR bot maçı: ' + str(e)[:300])
    # ---------- 3c) SİLAH YARIŞI ve SÜPERNOVA: botlarla maç ----------
    for mode, name in (('gg', 'SİLAH YARIŞI'), ('sn', 'SÜPERNOVA')):
        before = len(errs)
        try:
            M.evaluate("""(mode) => { const A=['vex','ignis','mist','aegis','pulse'], B=['chrono','terra','vital','volt','phantom'], roster=[];
                A.forEach((a,j)=>roster.push({id:j?'x'+j:'h',name:a,team:0,agent:a,bot:j>0})); B.forEach((a,j)=>roster.push({id:'y'+j,name:a,team:1,agent:a,bot:true}));
                NET.mode='off'; G.myId='h'; launchGame(roster, {teamSize:5, fill:true, diff:'normal', map:0, mode});
                const me=S.pmap.h; me.ctrl='bot'; me.isBot=true; me.ai=newAI(me); G.paused=true; }""", mode)
            limit = 240 if QUICK else 900
            sim, r = 0, None
            while sim < limit:
                r = M.evaluate("() => { for (let i=0;i<3600;i++){ hostTick(SIM_DT); S.evq.length=0; if (S.phase==='over') break; } render(1/60); const A=S.arena; return {phase:S.phase, sc:A?A.sc.map(Math.round):null, lv:Math.max(...S.players.map(p=>p.ggL|0)), kills:S.players.reduce((a,p)=>a+p.kills,0), bomb:S.players.some(p=>p.hasBomb)}; }")
                sim += 60
                if r['phase'] == 'over': break
            if r['bomb']: fail(f'{name}: bomba taşıyan oyuncu var')
            elif r['kills'] < 5: fail(f'{name}: botlar savaşmıyor ({r})')
            elif mode == 'gg' and r['lv'] < 2: fail(f'{name}: silah seviyesi ilerlemiyor ({r})')
            elif mode == 'sn' and max(r['sc']) < 10: fail(f'{name}: bölge puanı birikmiyor ({r})')
            elif not QUICK and r['phase'] != 'over': fail(f"{name}: maç {sim} sn'de bitmedi ({r})")
            elif len(errs) == before: ok(f"{name}: botlarla {'TAM maç' if r['phase'] == 'over' else str(sim) + ' sn'} · {r['kills']} öldürme · " + (f"en yüksek seviye {r['lv'] + 1}/8" if mode == 'gg' else f"puan {r['sc']}"))
        except Exception as e: fail(f'{name} bot maçı: ' + str(e)[:300])
    # ---------- 3c2) DEATHMATCH: botlarla hızlı tam maç (öldürme sınırı kısaltılmış) — herkes kendi takımı, botlar herkesle savaşır ----------
    before = len(errs)
    try:
        M.evaluate("""() => { const roster = []; for (let j = 0; j < 8; j++) roster.push({ id: j ? 'x' + j : 'h', name: 'D' + j, team: j % 2, agent: AGENT_IDS[j], bot: j > 0 });
            NET.mode = 'off'; G.myId = 'h'; launchGame(roster, { teamSize: 4, fill: true, diff: 'normal', map: 1, mode: 'dm' });
            const me = S.pmap.h; me.ctrl = 'bot'; me.isBot = true; me.ai = newAI(me); G.paused = true; S.arena.kl = 6; window.__dmk = []; }""")
        sim, r = 0, None
        while sim < 900:
            r = M.evaluate("""() => { for (let i = 0; i < 3600; i++) { hostTick(SIM_DT); for (const e of S.evq) if (e.k === 'kill' && e.a && e.a !== e.v) { const a = S.pmap[e.a], v = S.pmap[e.v]; if (a.team === v.team) window.__dmk.push(e.a + '>' + e.v); } S.evq.length = 0; if (S.phase === 'over') break; }
                UI.board = true; render(1/60); UI.board = false; render(1/60);
                const w = S.players.find(p => p.team === S.matchWinner);
                return { phase: S.phase, kills: S.players.map(p => p.kills), teams: new Set(S.players.map(p => p.team)).size, known: S.known.length, bomb: S.players.some(p => p.hasBomb), same: window.__dmk.length,
                  w: w ? w.kills : -1, rk: S.arena.rk ? S.arena.rk[0] === (w && w.id) : null, fight: S.players.filter(p => p.kills > 0).length }; }""")
            sim += 60
            if r['phase'] == 'over': break
        if r['phase'] != 'over': fail(f'DEATHMATCH: botlarla maç {sim} sn\'de bitmedi (sınır 6) {r}')
        elif r['teams'] != 8 or r['known'] != 8 or r['bomb'] or r['same']: fail(f'DEATHMATCH: herkes kendi takımı değil / bomba / aynı takımdan öldürme {r}')
        elif r['w'] != 6 or not r['rk'] or r['fight'] < 3: fail(f'DEATHMATCH: kazanan / sıralama / botlar herkesle savaşmıyor {r}')
        else:
            M.evaluate("() => { G.overShown = true; uiShowEnd(); }")
            if len(errs) == before: ok(f"DEATHMATCH: botlarla tam maç ({sim} sn) · 8 oyuncu 8 ayrı takım · {sum(r['kills'])} öldürme, {r['fight']} farklı oyuncu öldürdü · 6 öldürmeye ulaşan kazandı, sıralama ilk sırada · skor tablosu ve maç sonu çizildi")
    except Exception as e: fail('DEATHMATCH bot maçı: ' + str(e)[:300])
    # ---------- 3d) ÖLDÜRME EFEKTLERİ: hepsini baştan sona çiz; 'kill' olayı öldürenin efektini başlatır ----------
    before = len(errs)
    try:
        M.evaluate("""() => { const A=['vex','ignis','mist','aegis','pulse'], B=['chrono','terra','vital','volt','phantom'], roster=[];
            A.forEach((a,j)=>roster.push({id:j?'x'+j:'h',name:a,team:0,agent:a,bot:j>0,cos:{kf:'k05',cs:'c21'}})); B.forEach((a,j)=>roster.push({id:'y'+j,name:a,team:1,agent:a,bot:true,cos:{cs:'c2'+(j+5)}}));
            NET.mode='off'; G.myId='h'; launchGame(roster, {teamSize:5, fill:true, diff:'normal', map:0}); CINE.on=false; G.paused=true; window.__kr = {drawn:0, hidden:0}; }""")
        for kid in M.evaluate("() => KFXS.map(k => k.id)"): # her efekt ayrı adımda (tek görevde yüzlerce kare yazılımsal GPU'yu zaman aşımına sokar)
            M.evaluate("""(kid) => { const k = KFX[kid], me=S.pmap.h, v=S.pmap.y0, out=window.__kr; kfxClear(); v.x = me.x + Math.cos(LOOK.yaw)*150; v.y = me.y + Math.sin(LOOK.yaw)*150; const f = kfxStart(k.id, v, me);
              if (!f) return; if (kfxHides(v.id)) out.hidden++;
              for (let t = 0; t <= k.dur + 0.1; t += 0.2) { S.time = f.t0 + t; render(1/60); } out.drawn++; }""", kid)
            M.wait_for_timeout(30)
        r = M.evaluate("""() => { const me=S.pmap.h, v=S.pmap.y0, out=window.__kr;
            kfxClear(); S.time += 1; S.phase = 'live'; S.phaseT = 100; damage(v, 999, me, 'vandal');
            const kf = KFXA.find(f => f.id === v.id); out.kill = kf ? kf.k : null; out.alive = v.alive;
            S.time += 5; render(1/60); out.left = KFXA.length; out.lost = GLX.gl.isContextLost(); return out; }""")
        if r['drawn'] != M.evaluate("() => KFXS.length") or r['hidden'] != r['drawn']: fail(f'öldürme efektleri çizilemedi {r}')
        elif r['kill'] != 'k05' or r['alive']: fail(f'öldürünce öldürme efekti başlamadı {r}')
        elif r['left']: fail(f'öldürme efekti süresi bitince silinmedi {r}')
        elif r['lost']: fail(f'öldürme efektleri çizilirken WebGL bağlamı kayboldu {r}')
        elif len(errs) == before: ok(f"öldürme efektleri: {r['drawn']} efekt baştan sona çizildi, öldürünce efekt başlıyor")
    except Exception as e: fail('öldürme efektleri: ' + str(e)[:300])
    # ---------- 3e) SİLAH DESENLERİ: her desenli skinin dokusu üretilir, elde ve 3. şahısta desenle çizilir ----------
    before = len(errs)
    try:
        r = M.evaluate("""() => { const me=S.pmap.h, o=S.pmap.x1; for (const q of [me, o]) { q.alive=true; q.primary='vandal'; q.ammo.vandal={mag:25,res:50}; q.slot=1; }
            o.x = me.x + Math.cos(LOOK.yaw)*90; o.y = me.y + Math.sin(LOOK.yaw)*90;
            const L = WSKINS.filter(s => s.pat), out = { n: L.length, cv: 0, tex: 0, uniq: new Set(), pats: new Set() };
            for (const s of L) { const c = patCanvas(s); if (c && c.width === PAT_S) { out.cv++; out.pats.add(s.pat);
                const d = c.getContext('2d').getImageData(0, 0, PAT_S, PAT_S).data; let h = 0; for (let i = 0; i < d.length; i += 3) h = (Math.imul(h, 31) + d[i]) | 0; out.uniq.add(h); }
              me.wsk = o.wsk = s.id; S.time += 0.3; render(1/60); if (gunColsFor('vandal', me, S.time).tex) out.tex++; }
            out.plain = WSKINS.filter(s => !s.pat && !s.rb).map(s => s.id); out.noname = [...out.pats].filter(p => !PAT_N[p] || tlEN(PAT_N[p]) === PAT_N[p] && p !== 'deco');
            out.dup = Object.entries(L.reduce((a, s) => (a[s.pat] = (a[s.pat] || []).concat(s.id), a), {})).filter(e => e[1].length > 1);
            out.uniq = out.uniq.size; out.pats = out.pats.size; out.lost = GLX.gl.isContextLost(); return out; }""")
        if r['n'] < 30 or r['cv'] != r['n'] or r['tex'] != r['n'] or r['lost']: fail(f'silah desenleri üretilemedi / çizilemedi {r}')
        elif r['pats'] != r['n'] or r['dup'] or r['uniq'] != r['n'] or r['plain'] or r['noname']: fail(f'silah skinlerinin desenleri birbirinden farklı değil / adsız {r}')
        elif len(errs) == before: ok(f"silah desenleri: {r['n']} desenli skin dokusuyla çizildi, her skinin kendi deseni var (aynı desen yok)")
    except Exception as e: fail('silah desenleri: ' + str(e)[:300])
    # ---------- 3e2) KARAKTER SKİNLERİ (02p): her karakterin kendi deseni + kendi gövdesi (iki karakter en az 4 gövde parçasında farklı),
    #              3B (ayakta / eğilmiş / emote) ve mağaza önizlemesi hatasız; skinsiz ajan eski gövdede ----------
    before = len(errs)
    try:
        r = M.evaluate("""() => { const me = S.pmap.h, o = S.pmap.x1, out = { n: CSKINS.length, nopat: [], dup: [], uniq: new Set(), noname: [], tex: 0, near: [], prev: 0 };
            const seen = {}; for (const s of CSKINS) { if (!s.pat || !PATGEN[s.pat] || !s.body) { out.nopat.push(s.id); continue; } (seen[s.pat] = seen[s.pat] || []).push(s.id);
              if (!PAT_N[s.pat] || (tlEN(PAT_N[s.pat]) === PAT_N[s.pat] && s.pat !== 'deco')) out.noname.push(s.pat);
              const c = patCanvas(s), d = c.getContext('2d').getImageData(0, 0, PAT_S, PAT_S).data; let h = 0; for (let i = 0; i < d.length; i += 3) h = (Math.imul(h, 31) + d[i]) | 0; out.uniq.add(h); }
            out.dup = Object.entries(seen).filter(e => e[1].length > 1); out.uniq = out.uniq.size;
            for (let i = 0; i < CSKINS.length; i++) for (let j = i + 1; j < CSKINS.length; j++) { const d = cbDist(CSKINS[i], CSKINS[j]); if (d < 4) out.near.push([CSKINS[i].id, CSKINS[j].id, d]); }
            o.alive = true; o.x = me.x + Math.cos(LOOK.yaw) * 80; o.y = me.y + Math.sin(LOOK.yaw) * 80;
            for (const s of CSKINS) { o.csk = s.id; for (const [cr, em] of [[false, null], [true, null], [false, { e: 1, t: 1 }]]) { o.crouch = cr; o._emo = em; S.time += 0.2; render(1/60); } if (patTex(s)) out.tex++;
              const cv = document.createElement('canvas'); cv.width = 120; cv.height = 150; previewItem(cv, 'cs', s.id, 0); out.prev++; }
            o.crouch = false; o._emo = null; o.csk = '';
            const d0 = cbStatic(CB_DEF, false); out.def = JSON.stringify(d0[0]) + d0.length; out.lost = GLX.gl.isContextLost(); return out; }""")
        if r['nopat'] or r['dup'] or r['uniq'] != r['n'] or r['noname'] or r['n'] < 60: fail(f'karakter skinlerinin desenleri eksik / aynı / adsız {r}')
        elif r['near']: fail(f"karakter skinlerinin gövdeleri birbirine fazla benziyor (4 parçadan az fark): {r['near'][:8]}")
        elif r['tex'] != r['n'] or r['prev'] != r['n'] or r['lost']: fail(f'karakter skinleri 3B / mağazada çizilemedi {r}')
        elif r['def'] != '["box",0,41,0,12,30,22,"suit"]7': fail(f"skinsiz ajanın gövdesi değişti {r['def']}")
        elif len(errs) == before: ok(f"karakter skinleri: {r['n']} karakterin her birinin kendi deseni ve gövdesi var (iki karakter en az 4 parçada farklı), ayakta / eğilmiş / emote 3B ve mağaza önizlemesi hatasız")
    except Exception as e: fail('karakter skinleri: ' + str(e)[:300])
    # ---------- 3f) KAMERA ODASI: her haritada ortak oda (doğuştan ulaşılır) + kameralar · içeride PvP yok · [F] kamera ekranı ----------
    before = len(errs)
    try:
        r = M.evaluate("""() => { const out = []; for (let i = 0; i < MAPS.length; i++) { loadMap(i); let reach = false;
              if (CAMR) { const d = bfsFrom(T_ATK); reach = d[CAMR.y0 * MW + CAMR.x0] >= 0 && d[CAMR.y1 * MW + CAMR.x1] >= 0; }
              out.push([MAPS[i].id, !!CAMR, CAMR ? CAMR.cams.length : 0, reach]); } return out; }""")
        bad = [x for x in r if not x[1] or x[2] < 5 or not x[3]]
        if bad: fail(f'kamera odası yok / kamerası eksik / ulaşılamıyor: {bad}')
        M.evaluate("""() => { const roster=[{id:'h',name:'Ben',team:0,agent:'vex'},{id:'y0',name:'Bot',team:1,agent:'volt',bot:true}];
            NET.mode='off'; G.myId='h'; launchGame(roster, {teamSize:1, fill:false, diff:'normal', map:0}); CINE.on=false; G.paused=true; S.phase='live'; S.phaseT=80;
            const me = S.pmap.h, c = tc((CAMR.x0 + CAMR.x1) / 2, CAMR.y1); me.x = c.x; me.y = c.y; me.hasBomb = false; render(1/60); }""")
        M.keyboard.press('KeyF'); M.wait_for_timeout(120)
        c1 = M.evaluate("() => { render(1/60); return [CAMV.on, CAMV.i, camNoPvp(S.pmap.h), CAMR.cams.length]; }")
        M.keyboard.press('KeyD'); M.wait_for_timeout(80)
        c2 = M.evaluate("() => { render(1/60); return CAMV.i; }")
        M.keyboard.press('Escape'); M.wait_for_timeout(80)
        c3 = M.evaluate("() => CAMV.on")
        pv = M.evaluate("""() => { const me = S.pmap.h, b = S.pmap.y0; S.phase = 'live'; b.alive = true; b.hp = 100; b.x = me.x - 3 * TILE; b.y = me.y; me.hp = 100;
            damage(me, 40, b, 'vandal'); damage(b, 40, me, 'vandal'); const in1 = [me.hp, b.hp, useAbility(me, 'q', { x: me.x + 200, y: me.y })];
            const mag = me.ammo.classic.mag; me.input.fp = (me.input.fp + 1) | 0; G.paused = false; for (let i = 0; i < 20; i++) hostTick(SIM_DT); G.paused = true;
            me.x = (CAMR.x0 - 3) * TILE; damage(me, 10, b, 'vandal'); return in1.concat([mag - me.ammo.classic.mag, me.hp]); }""")
        if c1[0] is not True or not c1[2] or c2 != (c1[1] + 1) % c1[3] or c3: fail(f'kamera ekranı açılmadı / kamera değişmedi / ESC ile kapanmadı {c1} {c2} {c3}')
        elif pv != [100, 100, False, 0, 90]: fail(f'kamera odasında PvP yasağı bozuk (can, rakip can, yetenek, atılan mermi, dışarıda can) {pv}')
        elif len(errs) == before: ok(f"kamera odası: {len(r)} haritada oda + {min(x[2] for x in r)}–{max(x[2] for x in r)} kamera, doğuştan ulaşılıyor · [F] kamera ekranı, kamera değiştirme, ESC · içeride hasar / ateş / yetenek yok, dışarıda var")
    except Exception as e: fail('kamera odası: ' + str(e)[:300])
    # ---------- 3g) KAMERAYA ATEŞ: vurulan kamera maç boyunca SİNYAL YOK (NO SIGNAL ekranı, listede işaretli), ıska / diğer kameralar sağlam,
    #              sonraki raunt da kırık, yeni maçta düzelir ----------
    before = len(errs)
    try:
        r = M.evaluate("""() => { const roster=[{id:'h',name:'Ben',team:0,agent:'vex'},{id:'y0',name:'Bot',team:1,agent:'volt',bot:true}];
            NET.mode='off'; G.myId='h'; launchGame(roster, {teamSize:1, fill:false, diff:'normal', map:0}); CINE.on=false; G.paused=true; S.phase='live'; S.phaseT=120;
            const me = S.pmap.h, o = S.pmap.y0; o.x = 1e4; o.y = 1e4; const out = { n: CAMR.cams.length, start: S.cb | 0 };
            const c = CAMR.cams[0]; me.x = c.x + Math.cos(c.yaw) * 220; me.y = c.y + Math.sin(c.yaw) * 220; me.jz = 0;
            const a = Math.atan2(c.y - me.y, c.x - me.x), d = Math.hypot(c.x - me.x, c.y - me.y), pt = Math.atan2(c.h - eyeOf(me), d);
            traceBullet(me.x, me.y, a + 0.25, 3000, me.team, me, 'vandal', WEAPONS.vandal, null, pt, eyeOf(me), false); out.miss = S.cb | 0;
            traceBullet(me.x, me.y, a, 3000, me.team, me, 'vandal', WEAPONS.vandal, null, pt, eyeOf(me), false);
            out.hit = [camBroken(0), CAMR.cams.slice(1).some((q, k) => camBroken(k + 1)), S.evq.some(e => e.k === 'camx' && e.i === 0)];
            LOOK.yaw = a; LOOK.pitch = pt; render(1/60);
            const cc = tc((CAMR.x0 + CAMR.x1) / 2, CAMR.y1); me.x = cc.x; me.y = cc.y; me.hasBomb = false; render(1/60);
            camvToggle(true); CAMV.i = 0; CAMV.cut = 0; render(1/60); out.dead = UIS.camDead; camvStep(1); CAMV.cut = 0; render(1/60); out.alive1 = !UIS.camDead; camvToggle(false);
            startRound(); out.nextRound = camBroken(0); out.newMatch = newState(S.cfg).cb; return out; }""")
        if r['n'] < 5 or r['start'] or r['miss'] or r['hit'] != [True, False, True]: fail(f'KAMERAYA ATEŞ: kamera vurulamıyor / ıska ya da başka kamera kırılıyor {r}')
        elif not r['dead'] or not r['alive1']: fail(f'KAMERAYA ATEŞ: vurulan kamerada NO SIGNAL yok ya da sağlam kamerada var {r}')
        elif not r['nextRound'] or r['newMatch'] != 0: fail(f'KAMERAYA ATEŞ: kırık kamera sonraki rauntta düzeldi ya da yeni maçta kırık kaldı {r}')
        elif len(errs) == before: ok("KAMERAYA ATEŞ: mermi kameraya değince kamera kırılıyor (ıska ve diğer kameralar sağlam), kamera ekranında NO SIGNAL, sonraki rauntta da kırık, yeni maçta düzeliyor")
    except Exception as e: fail('kameraya ateş: ' + str(e)[:300])
    report_errs(errs, 'menü + bot maçları')
    ctx.close()

    # ---------- 4) tek oyunculu arayüz akışı ----------
    errs = []
    ctx = b.new_context(viewport={'width': 960, 'height': 540})
    S1 = page(ctx, 'TEK', errs, 'Tekci')
    try:
        S1.click('#btnPlay'); S1.click('#btnSP'); S1.click('#btnSpGo'); S1.wait_for_timeout(300)
        S1.click('#selGrid .agent >> nth=0'); S1.click('#btnLock')
        if not until(S1, "() => !!(G.running && S)", 40): fail('tek oyunculu maç başlamadı')
        ci = S1.evaluate("() => [CINE.on, S.phaseT]")
        if not ci[0] or ci[1] <= 20: fail(f'sinematik giriş başlamadı ya da satın alma süresine eklenmedi: {ci}')
        S1.keyboard.press('Space'); S1.wait_for_timeout(300)
        ci = S1.evaluate("() => [CINE.on, S.phaseT]")
        if ci[0] or ci[1] > 20.5: fail(f'sinematik giriş BOŞLUK ile atlanmadı: {ci}')
        else: ok('sinematik giriş: başladı, satın alma süresi korundu, atlanabildi')
        S1.evaluate("() => { S.phase='live'; S.phaseT=60; }")
        S1.keyboard.down('KeyW'); S1.wait_for_timeout(800); S1.keyboard.up('KeyW')
        S1.keyboard.press('F3'); S1.wait_for_timeout(300); S1.keyboard.press('F3'); S1.wait_for_timeout(300); S1.keyboard.press('F3')
        S1.wait_for_timeout(500)
        ok('tek oyunculu: ajan seçimi, hareket, kamera, çizim')
    except Exception as e: fail('tek oyunculu akış: ' + str(e)[:300])
    report_errs(errs, 'tek oyunculu')
    ctx.close()

    # ---------- 4a2) raunt sayısı (tek oyunculu): 6 raunt → 3. rauntten sonra taraf değişir, 3–3'te uzatma ----------
    errs = []
    ctx = b.new_context(viewport={'width': 960, 'height': 540})
    R1 = page(ctx, 'RAUNT', errs, 'Rauntcu')
    try:
        R1.click('#btnPlay'); R1.click('#btnSP'); R1.select_option('#spMode', 'bomb'); R1.select_option('#spRounds', '6'); R1.wait_for_timeout(100)
        sub = R1.inner_text('#spSub'); R1.click('#btnSpGo'); R1.wait_for_timeout(300)
        R1.click('#selGrid .agent >> nth=0'); R1.click('#btnLock')
        if not until(R1, "() => !!(G.running && S)", 40): raise Exception('maç başlamadı')
        rr = R1.evaluate("""() => { cineStop(false); const out = [MATCH_ROUNDS, HALF_ROUNDS, S.cfg.rounds, localStorage.getItem('spk_rounds')];
            S.round = 3; S.score = [2, 0]; S.phase = 'live'; endRound(0, 'elim'); S.phaseT = 0; for (let i = 0; i < 5 && S.round < 4; i++) hostTick(SIM_DT);
            out.push(S.round, S.swapped); S.round = 6; S.score = [2, 3]; S.phase = 'live'; S.matchWinner = null; endRound(0, 'elim'); out.push(S.matchWinner); return out; }""")
        if '6 raunt' not in sub or rr[:4] != [6, 3, 6, '6'] or rr[4] != 4 or rr[5] is not True or rr[6] not in (None, -2):
            fail(f'raunt sayısı (tek oyunculu 6): {sub!r} {rr}')
        else: ok('raunt sayısı: tek oyunculuda 6 raunt seçildi ve kaydedildi, 3. rauntten sonra taraf değişti, 3–3 uzatmaya gitti')
        R1.evaluate("() => { uiBackToMenu(); localStorage.removeItem('spk_rounds'); }")
    except Exception as e: fail('raunt sayısı: ' + str(e)[:300])
    report_errs(errs, 'raunt sayısı')
    ctx.close()

    # ---------- 4b) PARKUR arayüz akışı ----------
    errs = []
    ctx = b.new_context(viewport={'width': 960, 'height': 540})
    P1 = page(ctx, 'PARKUR', errs, 'Parkurcu')
    try:
        P1.click('#btnPlay'); P1.click('#btnSP'); P1.select_option('#spMode', 'pk'); P1.click('#btnSpGo')
        if not until(P1, "() => !!(G.running && S && PKMAP && S.cfg.mode==='pk')", 40): fail('PARKUR başlamadı')
        P1.keyboard.press('Space')
        if not until(P1, "() => S.phase==='live'", 60): fail('PARKUR geri sayımı bitmedi')
        # başlangıç alanının ortasından koş: doğuş yeri rastgele, kenar sıralardan (cy ± 4) dümdüz koşan oyuncu pist kayınca boşluğa düşüp başa dönebiliyordu
        P1.evaluate("() => { LOOK.yaw = 0; setPos(S.pmap.h, 5.5 * TILE, (PKMAP.cy + 0.5) * TILE); window.__mz = 0; window.__x0 = S.pmap.h.x; setInterval(() => { window.__mz = Math.max(window.__mz, S.pmap.h.jz); }, 16); }")
        P1.keyboard.down('KeyW'); P1.wait_for_timeout(900); P1.keyboard.press('Space'); P1.wait_for_timeout(900); P1.keyboard.up('KeyW')
        mv = P1.evaluate("() => [S.pmap.h.x - window.__x0, window.__mz]")
        if mv[0] < 150: fail(f'PARKUR: oyuncu ilerlemedi ({mv})')
        elif mv[1] < 20: fail(f'PARKUR: zıplama çalışmadı ({mv})')
        P1.evaluate("() => { const me=S.pmap.h; setPos(me, (PKMAP.finX-2)*TILE, (PKMAP.cy+0.5)*TILE); LOOK.yaw=0; }")
        P1.keyboard.down('KeyW'); P1.wait_for_timeout(1500); P1.keyboard.up('KeyW')
        if not until(P1, "() => S.phase==='end' && S.pk.winner==='h'", 20): fail('PARKUR: bitiş çizgisi raundu bitirmedi')
        else: ok('PARKUR: mod seçimi, sinematik, geri sayım, koşu, zıplama, bitiş')
    except Exception as e: fail('PARKUR arayüz akışı: ' + str(e)[:300])
    report_errs(errs, 'parkur')
    ctx.close()

    # ---------- 4c) kontrol ayarları: tuş atama, dokunmatik düzen, moda göre butonlar ----------
    errs = []
    ctx = b.new_context(viewport={'width': 1100, 'height': 700})
    K1 = page(ctx, 'TUŞ', errs, 'Tuscu')
    def sp_go(pg, mode):
        pg.click('#btnPlay'); pg.click('#btnSP'); pg.select_option('#spMode', mode); pg.click('#btnSpGo'); pg.wait_for_timeout(300)
        if mode != 'pk': pg.click('#selGrid .agent >> nth=0'); pg.click('#btnLock')
        if not until(pg, "() => !!(G.running && S)", 40): raise Exception(mode + ' maçı başlamadı')
        pg.evaluate("() => { cineStop(false); S.phase = 'live'; S.phaseT = 200; if (UI.pauseOpen) togglePause(false); updateTouchButtons(); }"); pg.wait_for_timeout(200)
    try:
        K1.click('#btnSettings'); K1.wait_for_timeout(200); K1.click('#setTabs [data-tab=knt]'); K1.click('#setKeys summary')
        K1.click('#keyList button[data-k=fwd]'); K1.keyboard.press('KeyI')
        K1.click('#keyList button[data-k=jump]'); K1.keyboard.press('KeyR')
        K1.click('#keyList button[data-k=chat]'); K1.keyboard.press('Escape'); K1.wait_for_timeout(100)
        kb = K1.evaluate("() => [KB.b.fwd.c, KB.b.jump.c, KB.b.reload.c, KB.b.chat.c, UI.setOpen, !!localStorage.getItem('spk_keys')]")
        if kb != ['KeyI', 'KeyR', 'Space', 'Enter', True, True]: fail(f'tuş atama: atama / yer değiştirme / ESC iptal bozuk {kb}')
        K1.click('#btnSetBack'); K1.wait_for_timeout(200)
        sp_go(K1, 'bomb')
        K1.evaluate("() => { for (const p of S.players) if (p.isBot) { p.ctrl = 'remote'; p.ai = null; } }") # botlar yanından geçip itmesin (yalnızca tuşlar ölçülür)
        p0 = K1.evaluate("() => [S.pmap.h.x, S.pmap.h.y]")
        K1.keyboard.down('KeyW'); K1.wait_for_timeout(500); K1.keyboard.up('KeyW'); K1.wait_for_timeout(150)
        p1 = K1.evaluate("() => [S.pmap.h.x, S.pmap.h.y]")
        K1.keyboard.down('KeyI'); K1.wait_for_timeout(600); K1.keyboard.up('KeyI'); K1.wait_for_timeout(150)
        p2 = K1.evaluate("() => [S.pmap.h.x, S.pmap.h.y]")
        K1.evaluate("() => { const me = S.pmap.h; me.ammo[curW(me)].mag = 1; }"); K1.keyboard.press('Space'); K1.wait_for_timeout(150)
        rl = K1.evaluate("() => S.pmap.h.reloadT > 0")
        dd = lambda a, c: abs(a[0] - c[0]) + abs(a[1] - c[1])
        if dd(p0, p1) > 5 or dd(p1, p2) < 40 or not rl: fail(f'tuş atama oyunda çalışmıyor: eski W {dd(p0, p1):.0f}, yeni İLERİ {dd(p1, p2):.0f}, BOŞLUK=şarjör {rl}')
        K1.evaluate("() => { uiBackToMenu(); kbReset(); }")
        if K1.evaluate("() => KB.b.fwd.c") != 'KeyW': fail('tuş atama: varsayılana dönmedi')
        else: ok('tuş atama: atandı, çakışan tuşla yer değişti, ESC iptal, oyunda yeni tuşlar çalışıyor, varsayılana döndü')
    except Exception as e: fail('tuş atama: ' + str(e)[:300])
    ctx.close()
    ctx = b.new_context(viewport={'width': 844, 'height': 390}, has_touch=True, is_mobile=True)
    T1 = page(ctx, 'DOKUNMATİK', errs, 'Dokuncu'); T1.goto(URL + '?touch=1'); T1.wait_for_timeout(700)
    try:
        if T1.is_visible('#accOv'): T1.click('#accGuest'); T1.wait_for_timeout(200)
        T1.click('#btnSettings'); T1.wait_for_timeout(200); T1.click('#setTabs [data-tab=knt]'); T1.click('#btnTouchEdit'); T1.wait_for_timeout(300)
        FR_ = "() => { const r = $('tbFire').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width]; }"
        r0 = T1.evaluate(FR_)
        T1.mouse.move(r0[0], r0[1]); T1.mouse.down(); T1.mouse.move(r0[0] - 150, r0[1] - 110, steps=8); T1.mouse.up()
        T1.evaluate("() => { $('tedSize').value = 1.4; $('tedSize').oninput(); }"); T1.click('#tedSave'); T1.wait_for_timeout(200)
        sv = T1.evaluate("() => JSON.parse(localStorage.getItem('spk_tlay') || '{}').tbFire || null")
        if not sv or abs(sv['s'] - 1.4) > 0.01: fail(f'dokunmatik düzen kaydedilmedi {sv}')
        T1.reload(); T1.wait_for_timeout(800)
        sp_go(T1, 'bomb')
        r1 = T1.evaluate(FR_)
        if abs(r1[0] - (r0[0] - 150)) > 6 or abs(r1[1] - (r0[1] - 110)) > 6 or r1[2] < r0[2] * 1.3: fail(f'dokunmatik düzen oyunda uygulanmadı: önce {r0}, sonra {r1}')
        VIS = "() => [...document.querySelectorAll('#touch .tb')].filter(e => getComputedStyle(e).display !== 'none').map(e => e.id)"
        seen = {'bomb': T1.evaluate(VIS)}
        for m in ('gg', 'pk', 'fr'):
            T1.evaluate("() => uiBackToMenu()"); T1.wait_for_timeout(200); sp_go(T1, m); seen[m] = T1.evaluate(VIS)
        bad = []
        if not {'tbQ', 'tbE', 'tbX', 'tbUse'} <= set(seen['bomb']) or 'tbMic' in seen['bomb']: bad.append('klasik')
        if set(seen['gg']) & {'tbQ', 'tbE', 'tbX', 'tbBuy', 'tbDrop'} or not {'tbSwap', 'tbUse'} <= set(seen['gg']): bad.append('silah yarışı')
        if set(seen['pk']) & {'tbQ', 'tbReload', 'tbSwap', 'tbWalk', 'tbBuy', 'tbUse'} or 'tbJump' not in seen['pk']: bad.append('parkur')
        if set(seen['fr']) & {'tbQ', 'tbDrop'} or not {'tbBuy', 'tbChat', 'tbUse'} <= set(seen['fr']): bad.append('serbest')  # KULLAN: etkileşimli eşyalar parkur dışında her modda (07v)
        if bad: fail(f'moda göre butonlar yanlış: {bad} {seen}')
        else: ok('dokunmatik düzen: buton taşındı ve büyütüldü, kaydedildi, oyunda uygulandı · her modda yalnızca gerekli butonlar')
    except Exception as e: fail('dokunmatik düzen: ' + str(e)[:300])
    report_errs(errs, 'kontrol ayarları')
    ctx.close()

    # ---------- 4d) oyun kolu (PlayStation / standart kol): bağlanma, menü gezinme, oyunda tuşlar, telefonda dokunmatik gizleme ----------
    # Playwright gerçek kol takamaz: navigator.getGamepads sahte bir standart kol döndürür, durumunu test değiştirir
    PADMOCK = r"""(() => { const btns = []; for (let i = 0; i < 18; i++) btns.push({ pressed: false, touched: false, value: 0 });
      window.__pad = { id: 'Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)', index: 0, connected: false, mapping: 'standard', axes: [0, 0, 0, 0], buttons: btns, timestamp: 0,
        vibrationActuator: { type: 'dual-rumble', n: 0, playEffect() { this.n++; return Promise.resolve('complete'); } } };
      Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => [window.__pad.connected ? window.__pad : null, null, null, null] });
      window.__frames = n => new Promise(r => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); });
      window.__tap = async (i) => { const b = __pad.buttons[i]; b.pressed = true; b.value = 1; await __frames(3); b.pressed = false; b.value = 0; await __frames(3); };
      window.__stick = async (a, v, n) => { __pad.axes[a] = v; await __frames(n); __pad.axes[a] = 0; await __frames(2); }; })();"""
    ptap = lambda pg, i: pg.evaluate("(i) => __tap(i)", i)
    pfoc = lambda pg: pg.evaluate("() => PAD.foc ? (PAD.foc.id || PAD.foc.className) : ''")
    PCON = "() => { __pad.connected = true; window.dispatchEvent(new Event('gamepadconnected')); }"
    errs = []
    ctx = b.new_context(viewport={'width': 1100, 'height': 700})
    G1 = page(ctx, 'KOL', errs, 'Kolcu', init=PADMOCK)
    try:
        G1.evaluate(PCON)
        if not until(G1, "() => PAD.idx === 0 && PAD.ps && [...document.querySelectorAll('#toasts .toast')].some(t => t.textContent.includes('PlayStation kolu bağlandı'))", 20): fail('oyun kolu: "PlayStation kolu bağlandı" bildirimi / durumu yok')
        # ana menü: ↓ (ilk basış yalnızca odağı gösterir) ↓ ↓ ↓ → AYARLAR (araya İLERLEME girdi) · ✕ açar · → kaydırıcı · ○ kapatır · ↑ ↑ ✕ → MAĞAZA · R1 sekme · ○ geri
        for i in (13, 13, 13, 13): ptap(G1, i)
        f1 = pfoc(G1); ptap(G1, 0)
        st = G1.evaluate("() => [UI.setOpen, !!document.querySelector('#settings .padfoc'), $('padStat').textContent]")
        G1.evaluate("() => { setTab('knt'); padSetFoc($('padSens')); }"); ptap(G1, 15)
        sens = G1.evaluate("() => [PAD.cfg.sens, JSON.parse(localStorage.getItem('spk_pad') || '{}').s]")
        ptap(G1, 1); f2 = pfoc(G1); so = G1.evaluate("() => UI.setOpen")
        en = G1.evaluate("() => { setLang('en'); const t = [$('setPad').querySelector('summary').textContent, $('padStat').textContent, $('padMap').textContent.includes('Switch weapon')]; setLang('tr'); return t; }")
        ptap(G1, 12); ptap(G1, 12); G1.evaluate("() => { SHOP.prof.gems = 5000; SHOP.save(); }"); ptap(G1, 0); ptap(G1, 5)
        stv = G1.evaluate("() => [UI.screen, STORE.tab]")
        # kasa: R1 ×3 → KASALAR · ↓ kasa · ✕ seç · ✕ aç · ✕ atla → odak KAPAT'ta (✕'e basmaya devam eden yanlışlıkla yeni kasa almasın) · ○ kapat → odak kasada
        for i in (5, 5, 5, 13, 0, 0): ptap(G1, i)
        until(G1, "() => UI.caseOpen", 12); ptap(G1, 0); G1.wait_for_timeout(250)
        cz = G1.evaluate("() => [STORE.tab, UI.caseOpen, !!CASEUI.spin, PAD.foc && PAD.foc.id]")
        ptap(G1, 1); cz.append(G1.evaluate("() => !UI.caseOpen && !!PAD.foc && PAD.foc.classList.contains('case')"))
        ptap(G1, 1); back = G1.evaluate("() => UI.screen")
        bad = []
        if f1 != 'btnSettings': bad.append(f'↓ ile AYARLAR\'a gelinmedi ({f1})')
        if not st[0] or not st[1] or 'bağlı' not in st[2]: bad.append(f'✕ ile ayarlar / odak / kol durumu {st}')
        if sens[0] <= 1.01 or abs((sens[1] or 0) - sens[0]) > 1e-6: bad.append(f'→ ile kaydırıcı değişmedi / kaydedilmedi {sens}')
        if so or f2 != 'btnSettings': bad.append(f'○ ile ayarlar kapanmadı ya da odak dönmedi ({so}, {f2})')
        if en[0] != 'CONTROLLER' or 'PlayStation controller connected' not in en[1] or not en[2]: bad.append(f'İngilizce çeviri {en}')
        if stv != ['scr-store', 'ws']: bad.append(f'mağaza / R1 sekme {stv}')
        if cz != ['cr', True, False, 'caseClose', True]: bad.append(f'kasa ekranı (sekme, açık, dönüyor, odak, kapanınca odak kasada) {cz}')
        if back != 'scr-menu': bad.append(f'mağazadan ○ ile dönülmedi ({back})')
        if bad: fail('oyun kolu menü gezinmesi: ' + ' · '.join(bad))
        else: ok('oyun kolu: bağlandı bildirimi · menüde ↓ ✕ ○ ile ayarlar ve mağaza, → kaydırıcı, R1 sekme, kasa aç / atla / kapat · İngilizce')
        # tek oyunculu maça yalnızca kolla gir: OYNA → TEK OYUNCULU → AJAN SEÇİMİ → ✕ ajanı seç → ✕ tekrar: KİLİTLE
        ptap(G1, 12); ptap(G1, 0); ptap(G1, 0); ptap(G1, 0)
        until(G1, "() => UI.screen === 'scr-select'", 20); ptap(G1, 15); ptap(G1, 0)
        if not G1.evaluate("() => !!(NET.sel && NET.sel.picks.h)"): raise Exception('ajan seçimi: ✕ ajanı seçmedi (odak: ' + pfoc(G1) + ')')
        ptap(G1, 0)
        if not until(G1, "() => !!(G.running && S)", 40): raise Exception('kolla tek oyunculu maça girilemedi (odak: ' + pfoc(G1) + ')')
        until(G1, "() => CINE.on", 8); ptap(G1, 0)
        r = {'cine': G1.evaluate("() => CINE.on")}
        G1.evaluate("() => { S.phase = 'live'; S.phaseT = 200; window.__mz = 0; setInterval(() => { window.__mz = Math.max(window.__mz, S.pmap.h.jz || 0); }, 16); }")
        p0 = G1.evaluate("() => [S.pmap.h.x, S.pmap.h.y]")
        G1.evaluate("() => { __pad.axes[1] = -1; }"); G1.wait_for_timeout(600); G1.evaluate("() => { __pad.axes[1] = 0; }"); G1.wait_for_timeout(150)
        p1 = G1.evaluate("() => [S.pmap.h.x, S.pmap.h.y]"); r['move'] = round(abs(p1[0] - p0[0]) + abs(p1[1] - p0[1]))
        y0 = G1.evaluate("() => LOOK.yaw"); G1.evaluate("() => __stick(2, 1, 10)"); r['look'] = round(G1.evaluate("() => LOOK.yaw") - y0, 2)
        a0 = G1.evaluate("() => { const me = S.pmap.h; return [me.ammo[curW(me)].mag, MOUSE.fp]; }"); ptap(G1, 7); G1.wait_for_timeout(150)
        a1 = G1.evaluate("() => { const me = S.pmap.h; return [me.ammo[curW(me)].mag, MOUSE.fp, __pad.vibrationActuator.n]; }")
        r['fire'] = a1[0] < a0[0] and a1[1] == a0[1] + 1; r['rumble'] = a1[2] > 0
        ptap(G1, 0); G1.wait_for_timeout(400); r['jump'] = G1.evaluate("() => window.__mz") > 5
        G1.evaluate("() => { const me = S.pmap.h; me.ammo[curW(me)].mag = 1; }"); ptap(G1, 2); r['reload'] = G1.evaluate("() => S.pmap.h.reloadT > 0")
        s0 = G1.evaluate("() => S.pmap.h.slot"); ptap(G1, 3); r['swap'] = G1.evaluate("() => S.pmap.h.slot") != s0
        # basılı tutulanlar: ○ eğil · L2 nişan · ↓ kullan
        G1.evaluate("() => { for (const i of [1, 6, 13]) { __pad.buttons[i].pressed = true; __pad.buttons[i].value = 1; } }"); G1.evaluate("() => __frames(3)")
        r['hold'] = G1.evaluate("() => { const q = buildLocalInput(S.pmap.h); return [q.crouch, q.alt, q.use]; }")
        G1.evaluate("() => { for (const i of [1, 6, 13]) { __pad.buttons[i].pressed = false; __pad.buttons[i].value = 0; } }"); G1.evaluate("() => __frames(3)")
        r['hold'] += G1.evaluate("() => { const q = buildLocalInput(S.pmap.h); return [q.crouch, q.alt, q.use]; }")
        r['labels'] = G1.evaluate("() => [ctlKey('q'), ctlKey('x'), kbHintFix('[F] BASILI TUT: BOMBA KUR'), $('lockHint').classList.contains('hidden')]")
        # benzetim, rakip önümüze konmadan durur (kilitlenme ölçümü bitince açılır): yoksa bot arada bizi vurup öldürebiliyor → nişan yardımı hedef bulamıyor
        r['assist'] = G1.evaluate("""() => { const me = S.pmap.h, e = S.players.find(p => p.team !== me.team); G.paused = true; e.alive = true; e.st = {}; let ok = false;
            for (let k = 0; k < 16 && !ok; k++) { const a = k * Math.PI / 8, x = me.x + Math.cos(a) * 160, y = me.y + Math.sin(a) * 160; if (!rayBlockAt(x, y) && losClear(me.x, me.y, x, y)) { setPos(e, x, y); LOOK.yaw = a; ok = true; } }
            const a1 = padAssist(me); PAD.cfg.aim = false; const a2 = padAssist(me); PAD.cfg.aim = true; return [ok, a1, a2]; }""")
        # Fortnite gibi: L2'ye basınca yakındaki rakibe kilitlenir (yardım kapalıyken kilitlenmez) · R2 basılıyken takip
        r['snap'] = G1.evaluate("""async () => { const me = S.pmap.h, e = S.players.find(p => p.team !== me.team); G.paused = true;
            const ta = () => Math.atan2(e.y - me.y, e.x - me.x), hold = async (i, n) => { const b = __pad.buttons[i]; b.pressed = true; b.value = 1; await __frames(n); b.pressed = false; b.value = 0; await __frames(3); };
            LOOK.yaw = ta() + 0.12; LOOK.pitch = 0.25; await hold(6, 20); const e1 = Math.abs(angDiff(LOOK.yaw, ta())), p1 = Math.abs(LOOK.pitch);
            PAD.cfg.aim = false; LOOK.yaw = ta() + 0.12; await hold(6, 20); const e2 = Math.abs(angDiff(LOOK.yaw, ta())); PAD.cfg.aim = true;
            LOOK.yaw = ta() + 0.07; await hold(7, 30); const e3 = Math.abs(angDiff(LOOK.yaw, ta()));
            G.paused = false; return [e1 < 0.03, p1 < 0.2, e2 > 0.1, e3 < 0.05]; }""")
        # kol hoparlörü: kolun ses aygıtı bulunur; kendi şarjör sesin ve kendi öldürme efektin koldan, diğer sesler hoparlörden
        r['spk'] = G1.evaluate("""async () => { const md = navigator.mediaDevices, old = md.enumerateDevices.bind(md);
            md.enumerateDevices = async () => [{ kind: 'audiooutput', label: 'Hoparlör', deviceId: 'default' }, { kind: 'audiooutput', label: 'Wireless Controller', deviceId: 'padspk' }];
            const d = await padSpkFind(false); md.enumerateDevices = old;
            AU.init(); let sp = 0, mo = 0; const oSp = AU.spkPlay, oOut = AU.out;
            AU.spkPlay = () => { sp++; return true; }; AU.out = function (g, p, k) { mo++; return oOut.call(AU, g, p, k); };
            AU.spk.on = true; AU.spk.dev = 'x';
            AU.play('reload', null, null, 1, true); AU.play('reload', S.pmap.h.x + 3, S.pmap.h.y, 1, false); AU.play('kconf', null, null, 1, true, 'kfx'); AU.play('vandal', null, null, 1, true);
            const r1 = [sp, mo]; AU.spk.on = false; AU.play('reload', null, null, 1, true); const r2 = [sp, mo];
            AU.spkPlay = oSp; AU.out = oOut; AU.spk.dev = ''; return [d && d.deviceId, r1, r2]; }""")
        ptap(G1, 9); r['pause'] = G1.evaluate("() => [UI.pauseOpen, PAD.foc && PAD.foc.id]"); ptap(G1, 1); r['resume'] = not G1.evaluate("() => UI.pauseOpen")
        G1.evaluate("() => { __pad.connected = false; }")
        r['lost'] = until(G1, "() => PAD.idx === -1 && !PAD.on && UI.pauseOpen && [...document.querySelectorAll('#toasts .toast')].some(t => t.textContent.includes('bağlantısı kesildi'))", 20)
        exp = {'cine': False, 'fire': True, 'rumble': True, 'jump': True, 'reload': True, 'swap': True, 'hold': [True, True, True, False, False, False],
               'labels': ['L1', '↑', '[↓] BASILI TUT: BOMBA KUR', True], 'assist': [True, 0.7, 1], 'snap': [True, True, True, True], 'spk': ['padspk', [2, 2], [2, 3]], 'pause': [True, 'btnResume'], 'resume': True, 'lost': True}
        if r['move'] < 40 or r['look'] < 0.2 or any(r[k] != v for k, v in exp.items()): fail(f'oyun kolu oyunda beklenen gibi değil: {r}')
        else: ok(f"oyun kolu oyunda: maça kolla girildi, ✕ sinematiği atladı, sol çubuk hareket ({r['move']}), sağ çubuk bakış, R2 ateş + titreşim, ✕ zıpla, □ şarjör, △ silah, ○ / L2 / ↓ basılı, OPTIONS menü, kol tuşu yazıları, nişan yardımı, kol kopunca menü")
    except Exception as e: fail('oyun kolu: ' + str(e)[:300])
    ctx.close()
    ctx = b.new_context(viewport={'width': 844, 'height': 390}, has_touch=True, is_mobile=True)
    T2 = page(ctx, 'KOL-DOKUNMATİK', errs, 'KolDokun', init=PADMOCK); T2.goto(URL + '?touch=1'); T2.wait_for_timeout(700)
    try:
        if T2.is_visible('#accOv'): T2.click('#accGuest'); T2.wait_for_timeout(200)
        T2.evaluate(PCON)
        sp_go(T2, 'bomb')
        TD = "() => getComputedStyle($('touch')).display"
        d0 = T2.evaluate(TD); q0 = T2.evaluate("() => [S.pmap.h.x, S.pmap.h.y]")
        T2.evaluate("() => { TOUCH.jx = 1; TOUCH.ptr[77] = { role: 'joy' }; __pad.axes[1] = -1; }"); T2.wait_for_timeout(500); T2.evaluate("() => { __pad.axes[1] = 0; }"); T2.wait_for_timeout(150)
        d1 = T2.evaluate(TD); q1 = T2.evaluate("() => [S.pmap.h.x, S.pmap.h.y]")
        stuck = T2.evaluate("() => TOUCH.jx !== 0 || Object.keys(TOUCH.ptr).length > 0") # gizlenen katmanda basılı kalan joystick bırakılmalı
        T2.touchscreen.tap(420, 200); T2.wait_for_timeout(250)
        d2 = T2.evaluate(TD); on2 = T2.evaluate("() => PAD.on")
        mv = abs(q1[0] - q0[0]) + abs(q1[1] - q0[1])
        if d0 == 'none' or d1 != 'none' or d2 == 'none' or on2 or mv < 40 or stuck: fail(f'oyun kolu telefonda: dokunmatik butonlar önce {d0}, kolla {d1}, dokununca {d2} (kol etkin {on2}), hareket {mv:.0f}, basılı kalan joystick {stuck}')
        else: ok('oyun kolu telefonda: kolla oynarken dokunmatik butonlar gizlendi (basılı kalan joystick bırakıldı), ekrana dokununca geri geldi')
    except Exception as e: fail('oyun kolu telefonda: ' + str(e)[:300])
    report_errs(errs, 'oyun kolu')
    ctx.close()

    # ---------- 4e) görüntü ve ses ayarları: nişangah, görüş açısı, HUD boyutu, renk körlüğü, ses kategorileri ----------
    errs = []
    ctx = b.new_context(viewport={'width': 1100, 'height': 700}, device_scale_factor=1)
    D1 = page(ctx, 'GÖRÜNTÜ', errs, 'Gorucu')
    RNG = "([id, v]) => { const e = $(id); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }"
    SP_GO = """() => { const A=['vex','ignis','mist','aegis','pulse'], B=['chrono','terra','vital','volt','phantom'], roster=[];
        A.forEach((a,j)=>roster.push({id:j?'x'+j:'h',name:a,team:0,agent:a,bot:j>0})); B.forEach((a,j)=>roster.push({id:'y'+j,name:a,team:1,agent:a,bot:true}));
        NET.mode='off'; G.myId='h'; launchGame(roster, {teamSize:5, fill:true, diff:'normal', map:0}); cineStop(false); S.phase='live'; S.phaseT=200; G.paused=true;
        if (UI.setOpen) closeSettings(); if (UI.pauseOpen) togglePause(false); const me=S.pmap.h; me.scoped=false; UIS.hit=0; UIS.banner=null; UIS.msgs.length=0; }"""
    # HUD tuvalinin ekran merkezindeki piksel (render çizdikten hemen sonra)
    PIX = "([x, y]) => { render(1/60); const c = document.getElementById('hud'), d = c.getContext('2d').getImageData(Math.round(x * HUD_DPR), Math.round(y * HUD_DPR), 1, 1).data; return [d[0], d[1], d[2]]; }"
    near = lambda a, b, t=30: all(abs(x - y) <= t for x, y in zip(a, b))
    try:
        D1.click('#btnSettings'); D1.wait_for_timeout(200)
        bad = []
        # kol menüde yeni denetimlere ulaşır, kaydırıcıyı → ile değiştirir (08f padList / padRange)
        reach = D1.evaluate("""() => { const L = []; for (const t of ['gen', 'gor', 'ses', 'xh', 'knt']) { setTab(t); document.querySelectorAll('#settings details').forEach(d => d.open = true); L.push(...padList($('settings'))); } const ids = ['xhSz', 'xhTh', 'xhGp', 'xhOl', 'xhDy', 'xhReset', 'fovR', 'hudR', 'volM', 'volW', 'volS', 'volF', 'volU'];
            const miss = ids.filter(i => !L.includes($(i))); for (const q of ['#xhSt [data-v=dt]', '#xhCol [data-v=re]', '#stCb [data-v=d]']) if (!L.includes(document.querySelector(q))) miss.push(q);
            const f0 = PREF.fov || fovDef(); padRange($('fovR'), 1); const f1 = PREF.fov; padRange($('fovR'), -1); return [miss, f1 - f0, PREF.fov]; }""")
        if reach[0] or reach[1] <= 0: bad.append(f'oyun kolu yeni ayarlara ulaşamıyor / kaydırıcı değişmiyor {reach}')
        # nişangah: arayüzden stil / renk / boyut / hareketle açılma
        D1.click('#setTabs [data-tab=xh]'); D1.click('#xhSt button[data-v=dt]'); D1.click('#xhCol button[data-v=re]'); D1.evaluate(RNG, ['xhSz', 20]); D1.click('#xhDy')
        xs = D1.evaluate("() => [JSON.parse(localStorage.getItem('spk_xh') || '{}'), PREF.xh, $('xhColV').textContent, $('xhSzV').textContent]")
        if [xs[0].get(k) for k in ('st', 'c', 'sz', 'dy', 'ol')] != ['dt', 're', 20, False, True] or xs[1] != xs[0] or xs[2] != 'KIRMIZI' or xs[3] != '20': bad.append(f'nişangah ayarı kaydedilmedi {xs}')
        pv = D1.evaluate("() => { const c = $('xhPrev'); xhPrevDraw(0); const d = c.getContext('2d').getImageData(Math.round(c.width / 4), Math.round(c.height / 2), 1, 1).data; return [d[0], d[1], d[2]]; }")
        if not near(pv, [255, 70, 85]): bad.append(f'nişangah önizlemesi seçilen rengi göstermiyor {pv}')
        # görüş açısı, HUD boyutu, renk körlüğü
        D1.evaluate(RNG, ['fovR', 80]); D1.evaluate(RNG, ['hudR', 1.2]); D1.click('#setTabs [data-tab=gor]'); D1.click('#stCb button[data-v=d]')
        dv = D1.evaluate("() => [PREF.fov, PREF.hud, PREF.cb, localStorage.getItem('spk_fov'), localStorage.getItem('spk_hud'), localStorage.getItem('spk_cb'), teamCol(false), teamCol(true), COL.enemy.slice(0, 3).map(v => Math.round(v * 255)), getComputedStyle(document.documentElement).getPropertyValue('--enemy').trim(), $('fovV').textContent]")
        if dv[:6] != [80, 1.2, 'd', '80', '1.2', 'd'] or dv[6] == '#ff4655' or dv[6] == dv[7] or dv[8] != [255, 106, 0] or dv[9] != dv[6] or dv[10] != '80°': bad.append(f'görüş açısı / HUD / renk körlüğü ayarı hatalı {dv}')
        cbs = D1.evaluate("() => { const out = {}; for (const m of ['', 'd', 'p', 't']) { PREF.cb = m; cbApply(); out[m || 'off'] = [teamCol(true), teamCol(false)]; } PREF.cb = 'd'; cbApply(); return out; }")
        if len({v[1] for v in cbs.values()}) != 4 or cbs['off'] != ['#1ee3cf', '#ff4655'] or any(v[0] == v[1] for v in cbs.values()): bad.append(f'renk körlüğü paletleri {cbs}')
        # ses: kategori düzeyleri ilgili kazanç düğümüne gider ve kaydedilir; eski OYUN SESİ düğmesi çalışır
        D1.evaluate("() => { AU.init(); }")
        for i, (sid, v) in enumerate((('volM', 0.9), ('volW', 0.2), ('volS', 0.35), ('volF', 0.5), ('volU', 0))): D1.evaluate(RNG, [sid, v])
        au = D1.evaluate("""() => { const r = x => Math.round(x * 100) / 100, g = AU.cg; let n = 0; const o = AU.out; AU.out = function () { n++; return o.apply(this, arguments); };
            AU.play('click'); const nu = n; AU.play('vandal', undefined, undefined, 1); AU.play('step'); AU.out = o;
            return { gain: [r(AU.root.gain.value), r(g.w.gain.value), r(g.s.gain.value), r(g.f.gain.value), r(g.u.gain.value)], saved: JSON.parse(localStorage.getItem('spk_vol') || '{}'),
              cat: ['vandal', 'reload', 'step', 'land', 'click', 'win', 'heal', 'kpop'].map(k => AU.catOf(k)), mutedPlayed: nu, played: n, lbl: $('volUV').textContent }; }""")
        if au['gain'] != [0.9, 0.2, 0.35, 0.5, 0] or au['saved'] != {'m': 0.9, 'w': 0.2, 's': 0.35, 'f': 0.5, 'u': 0} or au['cat'] != ['w', 'w', 's', 's', 'u', 'u', 'f', 'f'] or au['mutedPlayed'] != 0 or au['played'] != 2 or au['lbl'] != 'KAPALI':
            bad.append(f'ses kategorileri hatalı {au}')
        D1.click('#setTabs [data-tab=ses]'); D1.click('#stSound'); m0 = D1.evaluate("() => [AU.enabled, AU.master.gain.value, localStorage.getItem('spk_snd')]"); D1.click('#stSound')
        m1 = D1.evaluate("() => [AU.enabled, Math.round(AU.master.gain.value * 100) / 100, localStorage.getItem('spk_snd')]")
        if m0 != [False, 0, '0'] or m1 != [True, 0.55, '1']: bad.append(f'OYUN SESİ aç/kapa bozuldu {m0} {m1}')
        en = D1.evaluate("() => { setLang('en'); const t = [$('setTabs').querySelector('[data-tab=xh]').textContent, $('volW').closest('.setrow').querySelector('span').textContent, $('xhColV').textContent, $('stCb').querySelector('[data-v=t]').textContent]; setLang('tr'); return t; }")
        if en != ['🎯 CROSSHAIR', 'WEAPON SOUNDS', 'RED', 'BLUE-YELLOWTRITANOPIA']: bad.append(f'İngilizce çeviri {en}')
        # yeniden yükle: hepsi kalır
        D1.reload(); D1.wait_for_timeout(800)
        if D1.is_visible('#accOv'): D1.click('#accGuest'); D1.wait_for_timeout(200)
        D1.click('#btnSettings'); D1.wait_for_timeout(200)
        rl = D1.evaluate("() => [PREF.xh.st, PREF.xh.c, PREF.xh.sz, PREF.xh.dy, PREF.fov, PREF.hud, PREF.cb, teamCol(false), AU.cv.w, AU.cv.u, AU.mv, $('fovR').value, $('volW').value, $('hudV').textContent, $('xhSt').querySelector('.sel').dataset.v]")
        if rl != ['dt', 're', 20, False, 80, 1.2, 'd', '#ff6a00', 0.2, 0, 0.9, '80', '0.2', '120%', 'dt']: bad.append(f'yeniden yüklenince ayarlar kayboldu {rl}')
        # maçta: nişangah ekran merkezinde seçilen renkte, HUD ölçeği dönüşümde, görüş açısı izdüşümde, takım renkleri üst çubukta
        D1.evaluate(SP_GO); W2 = D1.evaluate("() => [W / 2, H / 2]")
        g = {'xh': D1.evaluate(PIX, W2)}
        g['hudT'] = D1.evaluate("() => { let a = 0; const o = drawTopBar; window.drawTopBar = m => { a = ctx.getTransform().a / HUD_DPR; o(m); }; render(1/60); const a1 = a; PREF.hud = 1; render(1/60); const b = a; PREF.hud = 1.2; window.drawTopBar = o; return [Math.round(a1 * 100) / 100, b]; }")
        g['xh12'] = D1.evaluate(PIX, W2)  # HUD 1.2'de de nişangah tam merkezde
        g['enBox'] = D1.evaluate(PIX, [W2[0] + 70 * 1.2, 14 * 1.2])
        D1.evaluate("() => { PREF.cb = ''; cbApply(); }"); g['enBox0'] = D1.evaluate(PIX, [W2[0] + 70 * 1.2, 14 * 1.2]); D1.evaluate("() => { PREF.cb = 'd'; cbApply(); }")
        g['fov'] = D1.evaluate("""() => { const me = S.pmap.h, asp = W / H, f = {}, r = x => Math.round(x * 1000) / 1000;
            for (const v of [0, 80, 105]) { PREF.fov = v; me.scoped = false; render(1/60); const a = GLX.fovY; me.scoped = true; for (let i = 0; i < 20; i++) render(1/60); f[v] = [a, GLX.fovY]; me.scoped = false; for (let i = 0; i < 20; i++) render(1/60); }
            me.scoped = false; PREF.fov = 80; const old = Math.min(1.45, 2 * Math.atan(Math.tan(50 * Math.PI / 180) / asp));
            const zoom = v => r(Math.tan(f[v][1] / 2) / Math.tan(f[v][0] / 2));
            return { def: r(f[0][0]) === r(old), wider: f[105][0] > f[0][0] && f[0][0] > f[80][0], zoom: [zoom(0), zoom(80), zoom(105)], want: r(Math.tan(16 * Math.PI / 180) / Math.tan(50 * Math.PI / 180)), vm: GLX.projVM[5] > 0 }; }""")
        if not near(g['xh'], [255, 70, 85]) or not near(g['xh12'], [255, 70, 85]): bad.append(f"maçta nişangah merkezde seçilen renkte değil {g['xh']} / HUD 1.2: {g['xh12']}")
        if g['hudT'] != [1.2, 1]: bad.append(f"HUD boyutu çizim dönüşümüne uygulanmadı {g['hudT']}")
        if not (g['enBox'][0] > 200 and 60 < g['enBox'][1] < 150 and g['enBox'][2] < 60) or not g['enBox0'][2] > 60: bad.append(f"renk körlüğü modu üst çubuktaki rakip rengini değiştirmedi {g['enBox']} / kapalı {g['enBox0']}")
        fz = g['fov']
        if not fz['def'] or not fz['wider'] or any(abs(z - fz['want']) > 0.002 for z in fz['zoom']): bad.append(f'görüş açısı izdüşüme doğru uygulanmadı / dürbün büyütmesi değişti {fz}')
        if bad: fail('görüntü / ses ayarları: ' + ' · '.join(bad))
        else: ok(f"görüntü ve ses ayarları: nişangah (stil, renk, boyut, önizleme, maçta merkezde), görüş açısı + sabit dürbün büyütmesi, HUD boyutu, renk körlüğü paletleri, 5 ses kategorisi, kol erişimi, İngilizce, yeniden yükleyince kalıyor")
    except Exception as e: fail('görüntü / ses ayarları: ' + str(e)[:300])
    ctx.close()
    # telefonda büyük HUD: üst çubuk dokunmatik düğmelerin altında, öldürme akışı üst çubuğun üstüne binmiyor, her şey ekranda
    ctx = b.new_context(viewport={'width': 844, 'height': 390}, has_touch=True, is_mobile=True, device_scale_factor=1)
    D2 = page(ctx, 'GÖRÜNTÜ-TEL', errs, 'GoruTel', init="try{localStorage.setItem('spk_hud','1.3');localStorage.setItem('spk_cb','p');}catch(e){}"); D2.goto(URL + '?touch=1'); D2.wait_for_timeout(700)
    try:
        if D2.is_visible('#accOv'): D2.click('#accGuest'); D2.wait_for_timeout(200)
        D2.evaluate(SP_GO)
        r = D2.evaluate("""() => { for (const p of S.players) p.name = 'WWWWWWWWWW'; /* geniş satır: üst çubuğun hizasına girer, altına inmeli */ UIS.feed.push({ a: 'h', v: 'y1', w: 'vandal', hs: true, t: 9 }, { a: 'y2', v: 'x2', w: 'operator', t: 9 }); let top = null; const o = drawTopBar;
            window.drawTopBar = m => { top = [Math.round(ctx.getTransform().d / HUD_DPR * 100) / 100, Math.round(tT(46) * HUD_K)]; o(m); }; render(1/60); window.drawTopBar = o; const k = 1.3, bt = $('tbPause').getBoundingClientRect().bottom;
            return { k: top[0], fov: PREF.fov || fovDef(), topY: top[1], topBpx: Math.round(UIS.topB * k), feedBpx: Math.round(UIS.feedB * k), feedOk: UIS.feedB > UIS.topB, btn: Math.round(bt), h: innerHeight, cb: teamCol(false) }; }""")
        if r['k'] != 1.3 or r['fov'] != 96 or r['topY'] < r['btn'] or not r['feedOk'] or r['feedBpx'] > r['h'] or r['cb'] != '#ffe14a': fail(f'telefonda HUD %130 / görüş açısı / renk körlüğü {r}')
        else: ok(f"telefonda HUD %130: üst çubuk düğmelerin altında, öldürme akışı üst çubuğun altına iniyor ({r['feedBpx']} px < {r['h']}), varsayılan görüş açısı 96°")
    except Exception as e: fail('telefonda HUD boyutu: ' + str(e)[:300])
    report_errs(errs, 'görüntü ve ses ayarları')
    ctx.close()

    # ---------- 4f) maç kuralları (tek oyunculu): uzatma, taktik mola, teslim oylaması, ajan yasaklama ----------
    errs = []
    ctx = b.new_context(viewport={'width': 1100, 'height': 700})
    R1 = page(ctx, 'KURAL', errs, 'Kuralci')
    RND = """const rnd = w => { endRound(w, 'elim'); S.phaseT = 0; hostTick(SIM_DT); return { rd: S.round, sc: S.score.slice(), ot: S.ot, gold: S.gold, side: sideOf(0), mw: S.matchWinner, ph: S.phase,
        cr: [...new Set(S.players.map(p => p.credits))], pri: S.players.filter(p => p.primary).length, bomb: S.players.filter(p => p.hasBomb).map(p => sideOf(p.team)),
        spawn: S.players.every(p => tileTypeAt(p.x, p.y) === (sideOf(p.team) === 'atk' ? T_ATK : T_DEF)) }; };"""
    TXTS = "() => { const seen = []; const o = txt; window.txt = function (s) { seen.push(String(s)); return o.apply(this, arguments); }; try { render(1/60); } finally { window.txt = o; } return seen; }"
    try:
        bad = []; BUY_T = R1.evaluate("() => BUY_TIME")
        # UZATMA: 10–10'da maç bitmez · uzatma rauntlarında herkese ¤5000, taraflar her raunt değişir · 2 farkla kazanılır
        R1.evaluate(SP_GO)
        ot = R1.evaluate("() => { " + RND + " const out = []; S.round = 19; S.score = [9, 9]; S.phase = 'live'; out.push(rnd(0)); out.push(rnd(1)); out.push(rnd(0)); out.push(rnd(0)); return out; }")
        a, o1, o2, w = ot
        if a['rd'] != 20 or a['mw'] is not None: bad.append(f'20. raunda geçilmedi {a}')
        if o1['rd'] != 21 or o1['sc'] != [10, 10] or o1['mw'] is not None or o1['ot'] != 1 or o1['cr'] != [5000] or o1['pri'] or o1['side'] == a['side'] or not o1['spawn'] or o1['bomb'] != ['atk']:
            bad.append(f'10–10\'da uzatma başlamadı / kredi / taraf / doğuş {o1}')
        if o2['ot'] != 2 or o2['side'] == o1['side'] or o2['mw'] is not None or o2['cr'] != [5000] or not o2['spawn']: bad.append(f'2. uzatma rauntunda taraf değişmedi / kredi {o2}')
        if w['sc'] != [12, 10] or w['mw'] != 0 or w['ph'] != 'over': bad.append(f'uzatmada 2 farkla kazanılmadı {w}')
        R1.evaluate(SP_GO)
        g = R1.evaluate("() => { " + RND + " const out = []; S.round = 20; S.score = [10, 9]; S.phase = 'live'; out.push(rnd(1)); for (let i = 0; i < 6; i++) out.push(rnd(i % 2)); out.push(rnd(1)); return out; }")
        if [x['ot'] for x in g[:7]] != [1, 2, 3, 4, 5, 6, 7] or [x['gold'] for x in g[:7]] != [False] * 6 + [True] or any(x['mw'] is not None for x in g[:7]) or g[7]['mw'] != 1 or g[7]['sc'] != [13, 14]:
            bad.append(f'6 uzatma rauntundan sonra ALTIN RAUNT olmadı {[(x["ot"], x["gold"], x["sc"], x["mw"]) for x in g]}')
        # uzatma üst çubukta + skor tablosunda · botlar taraf değişiminde satın alıp oynuyor
        R1.evaluate(SP_GO)
        R1.evaluate("() => { " + RND + " S.round = 20; S.score = [10, 9]; S.phase = 'live'; rnd(1); rnd(0); UIS.banner = null; }")
        tb = R1.evaluate(TXTS)
        if 'UZATMA 2/6' not in tb or 'SATIN ALMA' not in tb: bad.append(f'üst çubukta UZATMA yazmıyor {[t for t in tb if "UZATMA" in t or "SATIN" in t]}')
        bt = R1.evaluate("""() => { const p0 = {}; for (const p of S.players) p0[p.id] = [p.x, p.y]; for (let i = 0; i < 60 * 32; i++) hostTick(SIM_DT);
            return { ph: S.phase, buy: S.players.filter(p => p.primary).length, moved: S.players.filter(p => Math.hypot(p.x - p0[p.id][0], p.y - p0[p.id][1]) > 120).length, ot: S.ot }; }""")
        if bt['ph'] not in ('live', 'planted', 'end') or bt['buy'] < 6 or bt['moved'] < 6: bad.append(f'botlar uzatma rauntunda satın almıyor / oynamıyor {bt}')
        # TAKTİK MOLA: Y ile istek → sonraki satın alma +30 sn, bant, sayaç düşer · menü düğmesi · en fazla 2 · botlar istemez
        R1.evaluate(SP_GO)
        R1.keyboard.press('F4'); R1.wait_for_timeout(80); R1.keyboard.press('F4'); R1.wait_for_timeout(80)
        t0 = R1.evaluate("() => [S.tmoQ.slice(), S.tmo.slice(), S.phaseT > 150]")
        R1.evaluate("() => { endRound(1, 'elim'); S.phaseT = 0; hostTick(SIM_DT); UIS.banner = null; UIS.tmoDrawn = 0; }")
        tb = R1.evaluate(TXTS)
        t1 = R1.evaluate("() => [S.phase, Math.round(S.phaseT), S.tmo.slice(), S.tmoOn, S.tmoQ.slice(), UIS.tmoDrawn > 0, sbHeader(0)]")
        if t0 != [[1, 0], [2, 2], True]: bad.append(f'taktik mola isteği (Y) kaydedilmedi {t0}')
        if t1[:5] != ['buy', BUY_T + 30, [1, 2], [0], [0, 0]] or not t1[5] or t1[6] != 'TAKTİK MOLA · SİZ 1 · RAKİP 2' or '⏸ TAKTİK MOLA — SALDIRANLAR' not in tb or 'TAKTİK MOLA' not in tb:
            bad.append(f'taktik mola: satın alma +30 sn / bant / sayaç {t1} {[t for t in tb if "MOLA" in t]}')
        R1.evaluate("() => { togglePause(true); }"); R1.wait_for_timeout(150)
        pm = R1.evaluate("() => [!$('pmRules').classList.contains('hidden'), $('pmTmo').textContent, $('pmTmo').disabled, padList($('pause')).includes($('pmTmo'))]") # oyun kolu da ulaşır (pasif TESLİM OL atlanır)
        R1.click('#pmTmo'); R1.wait_for_timeout(150)
        R1.evaluate("() => { togglePause(false); G.paused = true; endRound(1, 'elim'); S.phaseT = 0; hostTick(SIM_DT); }")
        t2 = R1.evaluate("() => [Math.round(S.phaseT), S.tmo.slice()]")
        R1.keyboard.press('F4'); R1.wait_for_timeout(80)
        R1.evaluate("() => { togglePause(true); }"); R1.wait_for_timeout(150)
        t3 = R1.evaluate("() => [S.tmoQ.slice(), $('pmTmo').disabled, $('pmNote').textContent]")
        R1.evaluate("() => { togglePause(false); G.paused = true; }")
        if not pm[0] or '(1)' not in pm[1] or pm[2] or not pm[3] or t2 != [BUY_T + 30, [0, 2]] or t3[0] != [0, 0] or not t3[1] or 'KALMADI' not in t3[2]: bad.append(f'taktik mola menü düğmesi / en fazla 2 {pm} {t2} {t3}')
        # TESLİM OYLAMASI: 4. rauntten önce açılmaz · iki kez U · ikinci insan HAYIR → red · 3 rauntta bir · süre dolar → red · tek insan tek başına teslim olur
        R1.evaluate(SP_GO)
        R1.evaluate("() => { S.round = 3; const q = S.pmap.x1; q.ctrl = 'remote'; q.isBot = false; q.ai = null; }")
        R1.keyboard.press('F6'); R1.keyboard.press('F6'); R1.wait_for_timeout(100)
        s0 = R1.evaluate("() => !!S.vote")
        R1.evaluate("() => { S.round = 4; }")
        R1.keyboard.press('F6'); R1.wait_for_timeout(80); s1a = R1.evaluate("() => !!S.vote"); R1.keyboard.press('F6'); R1.wait_for_timeout(300)
        s1 = R1.evaluate("() => [S.vote && S.vote.k, S.vote && S.vote.el, S.vote && S.vote.y, !$('voteBox').classList.contains('hidden'), $('voteT').textContent, $('voteS').textContent]")
        R1.evaluate("() => hostVote(S.pmap.x1, false)")
        s2 = R1.evaluate("() => [S.vote, S.phase, S.surLast[0]]")
        R1.keyboard.press('F6'); R1.keyboard.press('F6'); R1.wait_for_timeout(100)
        s3 = R1.evaluate("() => !!S.vote")
        R1.evaluate("() => { S.surLast = [-99, -99]; togglePause(true); }"); R1.wait_for_timeout(150)
        R1.click('#pmSur'); R1.wait_for_timeout(100); s4a = R1.evaluate("() => [!!S.vote, $('pmSur').textContent]"); R1.click('#pmSur'); R1.wait_for_timeout(150)
        s4 = R1.evaluate("() => [S.vote && S.vote.k, !$('pmVote').classList.contains('hidden'), $('pmYes').disabled]")
        R1.evaluate("() => { togglePause(false); G.paused = true; S.vote.end = S.time + 0.1; for (let i = 0; i < 20; i++) hostTick(SIM_DT); }")
        s5 = R1.evaluate("() => [S.vote, S.phase]")
        if s0 or s1a or s1[:3] != ['sur', ['h', 'x1'], ['h']] or not s1[3] or s1[4] != 'TESLİM OYLAMASI' or '1/2' not in s1[5] or '20 sn' not in s1[5]: bad.append(f'teslim oylaması başlamadı / kutu {s0} {s1a} {s1}')
        if s2 != [None, 'live', 4] or s3: bad.append(f'teslim: HAYIR ile red / 3 rauntta bir kuralı {s2} {s3}')
        if s4a[0] or 'EMİN' not in s4a[1] or s4 != ['sur', True, True] or s5 != [None, 'live']: bad.append(f'teslim: menüden (iki kez) / süre dolunca red {s4a} {s4} {s5}')
        R1.evaluate("() => { const q = S.pmap.x1; q.ctrl = 'bot'; q.isBot = true; q.ai = newAI(q); S.surLast = [-99, -99]; window.__g0 = SHOP.prof.gems; G.paused = false; }")
        R1.keyboard.press('F6'); R1.keyboard.press('F6')
        until(R1, "() => !$('end').classList.contains('hidden')", 30)
        s6 = R1.evaluate("() => [S.phase, S.matchWinner, S.surr, $('endTitle').textContent, $('endNote').textContent, SHOP.prof.gems > window.__g0]")
        if s6 != ['over', 1, 0, 'BOZGUN', 'TAKIMIN TESLİM OLDU', True]: bad.append(f'tek başına teslim olunmadı / maç sonu {s6}')
        R1.evaluate("() => uiBackToMenu()")
        # İngilizce: bant ve oylama kutusu
        en = R1.evaluate("() => { setLang('en'); const r = [tl('⏸ TAKTİK MOLA — SALDIRANLAR'), tl('TESLİM OYLAMASI'), tl('UZATMA 2/6'), tl('TAKTİK MOLA · SİZ 1 · RAKİP 2'), tl('Harita: Oylama · Takım boyutu: 5v5')]; setLang('tr'); return r; }")
        if en != ['⏸ TACTICAL TIMEOUT — ATTACKERS', 'SURRENDER VOTE', 'OVERTIME 2/6', 'TIMEOUTS · YOU 1 · ENEMY 2', 'Map: Vote · Team size: 5v5']: bad.append(f'İngilizce çeviri {en}')
        # AJAN YASAKLAMA (tek oyunculu ayarı): yasak evresi → takım 1 ajan yasaklar, rakip rastgele · yasaklıyı kimse (botlar, otomatik seçim) alamaz
        R1.click('#btnPlay'); R1.click('#btnSP'); R1.select_option('#spMode', 'bomb'); R1.select_option('#spBan', '1'); R1.click('#btnSpGo')
        until(R1, "() => UI.screen === 'scr-select' && NET.sel", 20)
        b0 = R1.evaluate("() => [NET.sel.ph, $('selH').textContent, $('btnLock').textContent, localStorage.getItem('spk_ban')]")
        R1.click('.agent[data-id="vex"]'); R1.click('#btnLock')
        until(R1, "() => NET.sel && NET.sel.ph === 'pick'", 20)
        b1 = R1.evaluate("() => { const s = NET.sel; document.querySelector('.agent[data-id=\"vex\"]').onclick(); return [s.bans, s.picks.h || null, document.querySelector('.agent[data-id=\"vex\"]').classList.contains('banned'), $('selH').textContent]; }")
        R1.evaluate("() => { NET.sel.remain = 0; }")
        until(R1, "() => !!(G.running && S)", 20)
        b2 = R1.evaluate("() => [S.cfg.bans, S.players.filter(p => S.cfg.bans.includes(p.agent)).length, S.players.length, S.pmap.h.agent]")
        if b0 != ['ban', 'AJAN YASAKLA', 'YASAKLA', '1'] or b1[0][0] != 'vex' or b1[0][1] == 'vex' or len(b1[0]) != 2 or b1[1] or not b1[2] or b1[3] != 'AJANINI SEÇ' or b2[0] != b1[0] or b2[1] or b2[2] != 10:
            bad.append(f'ajan yasaklama (tek oyunculu) {b0} {b1} {b2}')
        R1.evaluate("() => { uiBackToMenu(); $('spBan').value = '0'; $('spBan').onchange(); }")
        # telefonda: ❚❚ ile menüdeki kurallar, oylama kutusunda dokunulan EVET
        ctx2 = b.new_context(viewport={'width': 844, 'height': 390}, has_touch=True, is_mobile=True)
        T3 = page(ctx2, 'KURAL-TEL', errs, 'KuralTel'); T3.goto(URL + '?touch=1'); T3.wait_for_timeout(700)
        if T3.is_visible('#accOv'): T3.click('#accGuest'); T3.wait_for_timeout(200)
        T3.evaluate(SP_GO); T3.wait_for_timeout(300)
        T3.tap('#tbPause'); T3.wait_for_timeout(250)
        tp = T3.evaluate("() => [UI.pauseOpen, !$('pmRules').classList.contains('hidden'), $('pmTmo').offsetHeight > 0]")
        T3.evaluate("() => { togglePause(false); G.paused = true; S.round = 6; const q = S.pmap.x1; q.ctrl = 'remote'; q.isBot = false; q.ai = null; hostSurrender(q); }")
        vb = until(T3, "() => !$('voteBox').classList.contains('hidden') && getComputedStyle($('voteB')).display === 'flex'", 20)
        if vb: T3.tap('#voteY'); T3.wait_for_timeout(300)
        tv = T3.evaluate("() => [S.phase, S.surr, S.vote]")
        if tp != [True, True, True] or not vb or tv != ['over', 0, None]: bad.append(f'telefonda menü / oylama kutusu düğmesi {tp} {vb} {tv}')
        ctx2.close()
        if bad: fail('maç kuralları: ' + ' · '.join(bad))
        else: ok('maç kuralları: 10–10 → uzatma (¤5000, her raunt taraf değişir, 2 fark, 6 rauntta sonra ALTIN RAUNT, botlar oynuyor, üst çubuk) · taktik mola (F4 / menü, +30 sn, bant, sayaç, en fazla 2) · teslim oylaması (4. raunt, iki kez bas, HAYIR / süre → red, 3 rauntta bir, tek başına teslim + maç sonu) · ajan yasaklama · telefonda ❚❚ menüsü ve dokunulan EVET · oyun kolu menüden ulaşır · İngilizce')
    except Exception as e: fail('maç kuralları: ' + str(e)[:300])
    report_errs(errs, 'maç kuralları')
    ctx.close()

    # ---------- 4g) iletişim (tek oyunculu): profil kartı / unvan / sprey, ping, telsiz, duvardan vuruş, silah inceleme, sprey, "seni öldüren" kartı ----------
    errs = []
    ctx = b.new_context(viewport={'width': 1100, 'height': 700})
    I1 = page(ctx, 'İLETİŞİM', errs, 'Iletisimci', init=PADMOCK)
    CM_GO = """(mi) => { const A=['vex','ignis','mist','aegis','pulse'], B=['chrono','terra','vital','volt','phantom'], roster=[];
        A.forEach((a,j)=>roster.push({id:j?'x'+j:'h',name:j?a:'Mert',team:0,agent:a,bot:j>0,cos:j?{cd:'c2',tl:'kaptan'}:SHOP.cos()})); B.forEach((a,j)=>roster.push({id:'y'+j,name:a,team:1,agent:a,bot:true,cos:{cd:'c6',tl:'telsiz',sp:'skull'}}));
        NET.mode='off'; G.myId='h'; launchGame(roster, {teamSize:5, fill:true, diff:'normal', map:mi}); cineStop(false); S.phase='live'; S.phaseT=200; G.paused=true;
        if (UI.setOpen) closeSettings(); if (UI.pauseOpen) togglePause(false); for (const p of S.players) if (p.id !== 'h') p.alive = false;
        const me = S.pmap.h; me.switchT = 0; me.reloadT = 0; UIS.msgs.length = 0; UIS.feed.length = 0; UIS.chat.length = 0; COMM.pings.clear(); }"""
    try:
        bad = []
        # PROFİL ekranı: kart / unvan / sprey seçimi, kilitli kart seçilemez, kol erişimi, yeniden yükleyince kalır, profUnlock
        I1.click('#btnProf'); I1.wait_for_timeout(250)
        I1.click('#prTabs button[data-tab=t]'); I1.click('#prGrid button[data-id=gece]')
        I1.click('#prTabs button[data-tab=s]'); I1.click('#prGrid button[data-id=fire]')
        I1.click('#prTabs button[data-tab=c]'); I1.click('#prGrid button[data-id=c3]'); I1.click('#prGrid button[data-id=c10]')
        pr = I1.evaluate("() => [SHOP.prof.pr.c, SHOP.prof.pr.t, SHOP.prof.pr.s, SHOP.cos().tl, SHOP.cos().cd, padList($('scr-prof')).filter(e => e.classList.contains('pri')).length === PCARDS.length, !!padList($('scr-prof')).find(e => e.dataset.tab === 's')]")
        pu = I1.evaluate("() => [profUnlock('card', 'c10', true), profUnlock('card', 'c10', true), profSel('c', 'c10'), profUnlock('title', 'yok', true)]")
        I1.reload(); I1.wait_for_timeout(800)
        if I1.is_visible('#accOv'): I1.click('#accGuest'); I1.wait_for_timeout(200)
        pr2 = I1.evaluate("() => [SHOP.prof.pr.c, SHOP.prof.pr.t, SHOP.prof.pr.s, SHOP.prof.pr.u.c]")
        if pr != ['c3', 'gece', 'fire', 'gece', 'c3', True, True] or pu != ['ok', 'owned', 'ok', 'bad'] or pr2 != ['c10', 'gece', 'fire', ['c10']]: bad.append(f'profil seçimi / kilit / kalıcılık {pr} {pu} {pr2}')
        # PİNG: klavye (V) → takım işareti + akış satırı · kol (R3) · görünen rakip → DÜŞMAN · iki kez → TEHLİKE · 4 sn'de en fazla 3
        I1.evaluate(CM_GO, 0)
        I1.keyboard.press('KeyZ'); I1.wait_for_timeout(80)
        p1 = I1.evaluate("() => { const g = COMM.pings.get('h'); return g ? [g.ty, UIS.feed.length ? UIS.feed[0].tx : ''] : null; }")
        I1.evaluate(PCON); until(I1, "() => PAD.idx === 0", 20)
        I1.evaluate("() => { COMM.pings.clear(); S.pmap.h._pq = []; CUI.pingT = 0; }")
        ptap(I1, 11); I1.wait_for_timeout(80)
        p2 = I1.evaluate("() => { const g = COMM.pings.get('h'); return g ? g.ty : null; }")
        ok_e = I1.evaluate("""() => { const me = S.pmap.h, e = S.pmap.y0; e.alive = true; e.st = {}; e.hp = 100; let ok = false;
            for (let k = 0; k < 16 && !ok; k++) { const a = k * Math.PI / 8, x = me.x + Math.cos(a) * 320, y = me.y + Math.sin(a) * 320; if (!rayBlockAt(x, y) && losClear(me.x, me.y, x, y)) { setPos(e, x, y); LOOK.yaw = a; LOOK.pitch = 0; ok = true; } }
            COMM.pings.clear(); me._pq = []; me._ping = null; CUI.pingT = 0; return ok; }""")
        I1.keyboard.press('KeyZ'); I1.wait_for_timeout(60)
        en = I1.evaluate("() => { const g = COMM.pings.get('h'); return g ? [g.ty, g.e] : null; }")
        I1.keyboard.press('KeyZ'); I1.wait_for_timeout(60)
        dg = I1.evaluate("() => { const g = COMM.pings.get('h'); return g ? g.ty : null; }")
        rl = I1.evaluate("""() => { const me = S.pmap.h; me._pq = []; me._ping = null; delete me._cmp; UIS.msgs.length = 0; let n = 0; const oh = handleEvent;
            window.handleEvent = ev => { if (ev.k === 'ping') n++; return oh(ev); };
            try { for (let i = 0; i < 6; i++) { CUI.pingT = 0; doPing(); } } finally { window.handleEvent = oh; }
            render(1/60); S.time += PING_WIN + 0.1; CUI.pingT = 0; doPing(); return [n, UIS.msgs.filter(m => m.text.includes('ÇOK HIZLI')).length, me._pq.length]; }""")
        if p1 != [0, 'burayı işaretledi'] or p2 != 0 or not ok_e or en != [1, 'y0'] or dg != 2 or rl != [3, 1, 1]: bad.append(f'ping: klavye {p1}, kol {p2}, düşman {ok_e} {en}, tehlike {dg}, sınır {rl}')
        # TELSİZ: 6 → TELSİZ sekmesi, 1 → takım sohbetine "Saldıralım!" · 7 → EMOTE sekmesi · kolda touchpad + → + ✕ → "A'ya gidiyorum" + A'ya işaret
        I1.evaluate("() => { S.pmap.h._rq = []; UIS.chat.length = 0; }")
        I1.keyboard.press('Digit6'); I1.wait_for_timeout(100)
        rb = I1.evaluate("() => [UI.emoteOpen, CUI.tab, !$('cbR').classList.contains('hidden'), $('cbR').children.length, $('cbR').querySelector('[data-r=\"8\"]').disabled === !S.pmap.h.hasBomb]")
        I1.keyboard.press('Digit1'); I1.wait_for_timeout(100)
        rc = I1.evaluate("() => [UI.emoteOpen, UIS.chat.map(c => [c.m, c.r])]")
        I1.keyboard.press('Digit6'); I1.wait_for_timeout(60); I1.keyboard.press('Digit7'); I1.wait_for_timeout(60)
        rt = I1.evaluate("() => { const r = [UI.emoteOpen, CUI.tab, $('cbE').children.length]; toggleEmote(false); S.time += 3; COMM.pings.clear(); return r; }")
        # kol: touchpad son sekmeyle (EMOTE) açar · L1 → TELSİZ sekmesi · → ikinci mesaj · ✕ gönderir
        ptap(I1, 17); I1.wait_for_timeout(100); ptap(I1, 4); I1.wait_for_timeout(60); ptap(I1, 15); ptap(I1, 0); I1.wait_for_timeout(100)
        rp = I1.evaluate("() => { const g = COMM.pings.get('h'); return [UI.emoteOpen, UIS.chat.length ? UIS.chat[UIS.chat.length - 1].m : '', g ? g.s : '']; }")
        if rb != [True, 'r', True, 10, True] or rc != [False, [['Saldıralım!', 1]]] or rt != [True, 'e', 7] or rp != [False, "A'ya gidiyorum", 'A']: bad.append(f'telsiz: kutu {rb}, mesaj {rc}, sekme {rt}, kol {rp}')
        # DUVARDAN VURUŞ (ince duvarlı harita): ince duvarın arkasındakine daha az hasar + "duvardan", kalın duvar ve harita sınırı geçirmez
        I1.evaluate(CM_GO, 2)
        wb = I1.evaluate("""() => { const me = S.pmap.h, e = S.pmap.y0; let thin = null, thick = null;
            for (let y = 2; y < MH - 2 && (!thin || !thick); y++) for (let x = 3; x < MW - 4; x++) { const i = y * MW + x;
              if (!thin && grid[i] === T_WALL && !solidT(x - 1, y) && !solidT(x + 1, y) && !solidT(x - 2, y) && !solidT(x + 2, y)) thin = [x, y];
              if (!thick && grid[i] === T_WALL && grid[i + 1] === T_WALL && !solidT(x - 1, y) && !solidT(x + 2, y) && !solidT(x + 3, y)) thick = [x, y]; }
            const shoot = (sx, sy, tx, ty, hp) => { setPos(me, sx, sy); setPos(e, tx, ty); e.alive = true; e.hp = hp || 100; e.armor = 0; me.alive = true;
              let d = 0, w = 0; const oh = handleEvent; window.handleEvent = ev => { if (ev.k === 'hit' && ev.t === e.id) { d = ev.d; w = ev.wb || 0; } return oh(ev); };
              const a = Math.atan2(ty - sy, tx - sx), pt = Math.atan2(46 - EYE, Math.hypot(tx - sx, ty - sy));
              let res; try { res = traceBullet(sx, sy, a, WEAPONS.vandal.range, me.team, me, 'vandal', WEAPONS.vandal, null, pt, EYE, false); } finally { window.handleEvent = oh; }
              return [d, w, !!res.pen]; };
            const out = { thin: !!thin, thick: !!thick };
            if (thin) { const [x, y] = thin; out.open = shoot((x - 1.5) * TILE, (y + 0.5) * TILE, (x - 0.5) * TILE, (y + 0.5) * TILE); out.wall = shoot((x - 1.5) * TILE, (y + 0.5) * TILE, (x + 1.5) * TILE, (y + 0.5) * TILE);
              UIS.feed.length = 0; out.kill = shoot((x - 1.5) * TILE, (y + 0.5) * TILE, (x + 1.5) * TILE, (y + 0.5) * TILE, 10).concat([UIS.feed.length ? UIS.feed[0].wb : -1, e.alive]); }
            if (thick) { const [x, y] = thick; out.thick = shoot((x - 0.5) * TILE, (y + 0.5) * TILE, (x + 2.5) * TILE, (y + 0.5) * TILE); }
            out.border = [penSolid(0, 5), penSolid(MW - 1, 5), penSolid(5, 0), penSolid(5, MH - 1), wallPen(0.5 * TILE + 40, 5.5 * TILE, -1, 0, 40, 0, 5, 200, 9000)];
            out.stone = (() => { if (!thin) return null; const [x, y] = thin, i = y * MW + x; tgrid[i] = 999; const r = shoot((x - 1.5) * TILE, (y + 0.5) * TILE, (x + 1.5) * TILE, (y + 0.5) * TILE); tgrid[i] = 0; return r; })();
            return out; }""")
        if not wb['thin'] or wb['open'] != [40, 0, False] or wb['wall'] != [22, 1, True] or wb['kill'][1:] != [1, True, 1, False] or (wb['thick'] and wb['thick'] != [0, 0, False]) or wb['border'] != [False, False, False, False, None] or wb['stone'] != [0, 0, False]:
            bad.append(f'duvardan vuruş {wb}')
        # SİLAH İNCELEME: I başlatır, ateş (R2) iptal eder · △ basılı (0,5 sn) inceler, silah değişmez · △ dokunuş silah değiştirir
        I1.evaluate(CM_GO, 0)
        I1.keyboard.press('KeyY'); I1.wait_for_timeout(200)
        i1 = I1.evaluate("() => [INSP.on, INSP.t > 0.05]")
        ptap(I1, 7); I1.wait_for_timeout(60)
        i2 = I1.evaluate("() => INSP.on")
        # △ basılı: 0,5 sn dolana (PAD.triT = -1) kadar bekle, sonra hemen bak — sabit 36 kare yavaş (yazılım) çizimde ~3 sn sürüyor,
        # 0,5 sn + 2,5 sn'lik inceleme bitmiş oluyordu (rastgele hata)
        i3 = I1.evaluate("""async () => { const me = S.pmap.h, s0 = me.slot, b = __pad.buttons[3]; me.switchT = 0; b.pressed = true; b.value = 1; await __frames(2);
            for (let n = 0; n < 240 && PAD.triT >= 0; n++) await __frames(1); const on = INSP.on; b.pressed = false; b.value = 0; await __frames(4);
            const s1 = me.slot; me.switchT = 0; await __tap(3); return [on, s1 === s0, me.slot !== s1]; }""")
        if i1 != [True, True] or i2 or i3 != [True, True, True]: bad.append(f'silah inceleme: başla {i1}, ateşle iptal {not i2}, kol △ {i3}')
        # SPREY: J ile duvara (profilde seçilen sprey), raunt başına 1, sonraki rauntta silinir
        sp0 = I1.evaluate("""() => { const me = S.pmap.h; let ok = false;
            for (let i = 0; i < 500 && !ok; i++) { if (i) { const x = me.x + rand(-900, 900), y = me.y + rand(-900, 900); if (circleHits(x, y, PR)) continue; setPos(me, x, y); }
              for (let k = 0; k < 16 && !ok; k++) { const a = k * Math.PI / 8; if (sprayAim(me, a, 0)) { LOOK.yaw = a; LOOK.pitch = 0; ok = true; } } }
            UIS.msgs.length = 0; return ok; }""")
        I1.keyboard.press('KeyT'); I1.wait_for_timeout(60); I1.keyboard.press('KeyT'); I1.wait_for_timeout(60)
        sp1 = I1.evaluate("() => [S.sprays.length, S.sprays[0] && S.sprays[0].s, UIS.msgs.some(m => m.text.includes('BU RAUNT')), (render(1/60), GLX.gl.isContextLost())]")
        sp2 = I1.evaluate("() => { endRound(0, 'elim'); S.phaseT = 0; hostTick(SIM_DT); S.phase = 'live'; return [S.round, S.sprays.length, S.pmap.h._sprR !== S.round]; }")
        if not sp0 or sp1 != [1, 'fire', True, False] or sp2 != [2, 0, True]: bad.append(f'sprey: duvar {sp0}, yerleşti / tek {sp1}, yeni raunt {sp2}')
        # "SENİ ÖLDÜREN" kartı (klasik): öldürenin adı, unvanı, kalan canı · skor tablosunda unvanlar
        kc = I1.evaluate("""() => { const me = S.pmap.h, e = S.pmap.y0; e.alive = true; e.hp = 73; me.alive = true; S.phase = 'live'; damage(me, 999, e, 'vandal'); UIS.banner = null;
            const seen = []; const o = txt; window.txt = function (s) { seen.push(String(s)); return o.apply(this, arguments); };
            try { render(1/60); UI.board = true; render(1/60); } finally { window.txt = o; UI.board = false; }
            return [UIS.deathRep && UIS.deathRep.hp, seen.includes('SENİ ÖLDÜREN'), seen.includes('Telsizci'), seen.includes('KALAN CAN: 73'), seen.includes('Kaptan'), seen.includes('Gece Kuşu')]; }""")
        if kc != [73, True, True, True, True, True]: bad.append(f'seni öldüren kartı / skor tablosu unvanları {kc}')
        en = I1.evaluate("() => { setLang('en'); const r = [tl('burayı işaretledi'), tl(\"A'ya gidiyorum\"), tl('SPREY: 12 SN SONRA'), tl('Gece Kuşu'), tl('SENİ ÖLDÜREN'), tl('KALAN CAN: 73'), tl('  [x · DUVARDAN]  ')]; setLang('tr'); return r; }")
        if en != ['pinged this spot', 'Going to A', 'SPRAY: IN 12 S', 'Night Owl', 'KILLED BY', 'HP LEFT: 73', '  [x · WALLBANG]  ']: bad.append(f'İngilizce çeviri {en}')
        # telefonda: PİNG ve TELSİZ düğmeleri (parkurda gizli), dokunulan telsiz mesajı, ⇄ basılı tut → inceleme, dokun → silah değiştir
        ctx2 = b.new_context(viewport={'width': 844, 'height': 390}, has_touch=True, is_mobile=True)
        T4 = page(ctx2, 'İLETİŞİM-TEL', errs, 'IletTel'); T4.goto(URL + '?touch=1'); T4.wait_for_timeout(700)
        if T4.is_visible('#accOv'): T4.click('#accGuest'); T4.wait_for_timeout(200)
        T4.evaluate(CM_GO, 0); T4.evaluate("() => { S.pmap.h.primary = 'vandal'; S.pmap.h.ammo.vandal = { mag: 25, res: 50 }; updateTouchButtons(); }"); T4.wait_for_timeout(150)
        tv = T4.evaluate("() => ['tbPing', 'tbRadio'].map(id => getComputedStyle($(id)).display !== 'none')")
        T4.tap('#tbPing'); T4.wait_for_timeout(100)
        tp = T4.evaluate("() => COMM.pings.has('h')")
        T4.tap('#tbRadio'); T4.wait_for_timeout(150)
        tr0 = T4.evaluate("() => [UI.emoteOpen, CUI.tab]")
        T4.tap('#cbR [data-r=\"6\"]'); T4.wait_for_timeout(150)
        tr = T4.evaluate("() => [UI.emoteOpen, UIS.chat.length ? UIS.chat[UIS.chat.length - 1].m : '']")
        r0 = T4.evaluate("() => { const r = $('tbSwap').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, S.pmap.h.slot]; }")
        T4.mouse.move(r0[0], r0[1]); T4.mouse.down(); T4.wait_for_timeout(700); ins = T4.evaluate("() => [INSP.on, S.pmap.h.slot]"); T4.mouse.up(); T4.wait_for_timeout(100)
        T4.evaluate("() => { S.pmap.h.switchT = 0; }"); T4.tap('#tbSwap'); T4.wait_for_timeout(150)
        sw = T4.evaluate("() => S.pmap.h.slot")
        pkh = T4.evaluate("() => { const m = S.cfg.mode; S.cfg.mode = 'pk'; const h = tbModeHidden(); S.cfg.mode = m; return [!!h.tbPing, !!h.tbRadio]; }")
        ctx2.close()
        if tv != [True, True] or not tp or tr0 != [True, 'r'] or tr != [False, 'Anlaşıldı'] or ins != [True, r0[2]] or sw == r0[2] or pkh != [True, True]:
            bad.append(f'telefonda: düğmeler {tv}, ping {tp}, telsiz {tr0} {tr}, ⇄ basılı {ins} (önce {r0[2]}), dokun {sw}, parkurda gizli {pkh}')
        if bad: fail('iletişim: ' + ' · '.join(bad))
        else: ok('iletişim: PROFİL (kart / unvan / sprey, kilit, profUnlock, kalıcı, kol erişimi) · ping (Z, R3, düşman, iki kez tehlike, 4 sn\'de 3) · telsiz (6 + 1, 7 sekme, kol touchpad) · duvardan vuruş (ince duvar ×0,55 + DUVARDAN, kalın / sınır / taş siper geçirmez) · silah inceleme (Y, △ basılı, ateşle iptal) · sprey (T, raunt başına 1, yeni rauntta silinir) · seni öldüren kartı · skor tablosunda unvan · telefonda PİNG / TELSİZ / ⇄ basılı · İngilizce')
    except Exception as e: fail('iletişim: ' + str(e)[:300])
    report_errs(errs, 'iletişim')
    ctx.close()

    # ---------- 4h) KILLCAM (tek oyunculu): öldürenin gözünden tekrar, kendiliğinden biter, tuş / tık / dokunuş / kol atlar, ayarla kapanır, arena kısalır, parkurda yok ----------
    errs = []
    ctx = b.new_context(viewport={'width': 1100, 'height': 700})
    K2 = page(ctx, 'KILLCAM', errs, 'Killcamci', init=PADMOCK)
    # y0 rakip, 3 sn boyunca bana bakarak yana kayar (kayıt tamponu dolar) · x1, x2 canlı takım arkadaşları (izleme sırası) · simülasyon durmuş (G.paused)
    KC_GO = """(mode) => { const A=['vex','ignis','mist','aegis','pulse'], B=['chrono','terra','vital','volt','phantom'], roster=[];
        A.forEach((a,j)=>roster.push({id:j?'x'+j:'h',name:j?a:'Mert',team:0,agent:a,bot:j>0})); B.forEach((a,j)=>roster.push({id:'y'+j,name:a,team:1,agent:a,bot:true,cos:{cd:'c6',tl:'telsiz'}}));
        NET.mode='off'; G.myId='h'; launchGame(roster, {teamSize:5, fill:true, diff:'normal', map:0, mode}); cineStop(false); S.phase='live'; S.phaseT=200; G.paused=true;
        if (UI.setOpen) closeSettings(); if (UI.pauseOpen) togglePause(false);
        for (const p of S.players) if (p.id !== 'h') { p.ctrl = 'remote'; p.ai = null; p.alive = ['y0', 'x1', 'x2'].includes(p.id); }
        const me = S.pmap.h, e = S.pmap.y0; e.primary = 'vandal'; e.slot = 1; e.ammo.vandal = { mag: 25, res: 50 }; e.hp = 64; e.prot = 0; me.prot = 0;
        let bx = 0, by = 0; for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; bx = me.x + Math.cos(a) * 420; by = me.y + Math.sin(a) * 420; if (!circleHits(bx, by, PR + 30) && losClear(me.x, me.y, bx, by)) break; }
        window.__traj = t => [bx + Math.sin(t * 2) * 25, by + Math.cos(t * 1.3) * 20];
        for (let i = 0; i < 180; i++) { const q = __traj(S.time); e.x = q[0]; e.y = q[1]; e.ang = Math.atan2(me.y - e.y, me.x - e.x); e.pitch = -0.04; e.input.ang = e.ang; e.input.pitch = e.pitch; hostTick(SIM_DT); }
        return KC.n; }"""
    KILL = "() => { const me = S.pmap.h; me.alive = true; me.hp = 100; me.armor = 0; S.phase = 'live'; damage(me, 999, S.pmap.y0, 'vandal'); return [me.alive, !!KC.pend, KC.on]; }"
    try:
        bad = []
        n0 = K2.evaluate(KC_GO, 'bomb')
        k0 = K2.evaluate(KILL)
        live = K2.evaluate("() => { const e = S.pmap.y0; return [e.x, e.y]; }")
        h0 = K2.evaluate("() => { UIS.banner = null; const seen = []; const o = txt; window.txt = function (s) { seen.push(String(s)); return o.apply(this, arguments); }; try { render(1/60); } finally { window.txt = o; } return [KC.on, seen.some(t => t.startsWith('ÖLDÜN')), seen.includes('KILLCAM')]; }")
        K2.evaluate("() => { window.__kr = 1; window.__kon = 0; window.__koff = 0; window.__kv = setInterval(() => { if (KC.on) { window.__kr = Math.min(window.__kr, KC.rate); if (!__kon) __kon = performance.now(); } else if (__kon && !__koff) __koff = performance.now(); }, 16); }")
        on = until(K2, "() => KC.on", 12, 200)
        # kamera = öldürenin kayıttaki gözü (konum + bakış), canlı oyun değişmedi, KILLCAM katmanı + "seni öldüren" kartı
        cam = K2.evaluate("""() => { const V = KC.view, q = __traj(KC.t), me = S.pmap.h, e = S.pmap.y0;
            const seen = []; const o = txt; window.txt = function (s) { seen.push(String(s)); return o.apply(this, arguments); }; try { render(1/60); } finally { window.txt = o; }
            const V2 = KC.view, q2 = __traj(KC.t);
            return { killer: KC.killer, pos: Math.round(Math.hypot(V2.x - q2[0], V2.y - q2[1])), cam: Math.round(Math.hypot(GLX.cam[0] - V2.x, GLX.cam[2] - V2.y)), eye: Math.round(GLX.cam[1]),
              ang: Math.abs(angDiff(V2.a, Math.atan2(me.y - q2[1], me.x - q2[0]))) < 0.1, live: [e.x, e.y], meDead: !me.alive, seen: ['KILLCAM', 'SENİ ÖLDÜREN', 'KALAN CAN: 64', 'chrono'].filter(t => seen.includes(t)).length }; }""")
        end = until(K2, "() => !KC.on && __koff > 0", 40, 200)
        en = K2.evaluate("() => { clearInterval(__kv); const r = [Math.round((__koff - __kon) / 100) / 10, __kr < 0.5, KC.t >= KC.t1 - 0.02, KC.slow]; UIS.banner = null; const seen = []; const o = txt; window.txt = function (s) { seen.push(String(s)); return o.apply(this, arguments); }; try { render(1/60); } finally { window.txt = o; } r.push(seen.some(t => t.startsWith('ÖLDÜN'))); return r; }")
        K2.keyboard.press('Space'); K2.wait_for_timeout(100); s1 = K2.evaluate("() => G.spec"); K2.keyboard.press('Space'); K2.wait_for_timeout(100); s2 = K2.evaluate("() => G.spec")
        if n0 < 55 or k0 != [False, True, False] or h0 != [False, True, False] or not on or cam['killer'] != 'y0' or cam['pos'] > 30 or cam['cam'] > 1 or not 50 < cam['eye'] < 80 or not cam['ang'] or cam['live'] != live or not cam['meDead'] or cam['seen'] != 4:
            bad.append(f'tekrar başlamadı / öldürenin gözü değil: kayıt {n0}, ölüm {k0} {h0}, başladı {on}, {cam}')
        if not end or not 2.8 <= en[0] <= 5.5 or en[1:] != [True, True, True, True]: bad.append(f'kendiliğinden bitmedi / ağır çekim / sonra ölüm ekranı: {end} {en}')
        if not s1 or s1 == s2 or {s1, s2} != {'x1', 'x2'}: bad.append(f'killcam sonrası izleme (BOŞLUK) bozuk {s1} {s2}')
        # atla: tuş · tık · kol ✕ · kol ○
        K2.evaluate(PCON); until(K2, "() => PAD.idx === 0", 20)
        sk = []
        for how in ('key', 'click', 'pad0', 'pad1'):
            K2.evaluate(KILL)
            if not until(K2, "() => KC.on", 12, 200): sk.append(how + ': başlamadı'); continue
            if how == 'key': K2.keyboard.press('KeyR')
            elif how == 'click': K2.mouse.click(550, 350)
            else: ptap(K2, int(how[-1]))
            K2.wait_for_timeout(120)
            if K2.evaluate("() => KC.on || !!KC.pend"): sk.append(how + ': atlamadı')
        if sk: bad.append('atlama: ' + ', '.join(sk))
        # ayar: KILLCAM kapalı → tekrar yok (kalıcı) · açınca geri gelir
        K2.evaluate("() => { __pad.connected = false; openSettings(); }"); K2.wait_for_timeout(300); K2.click('#stKc')
        so = K2.evaluate("() => [KC.cfg, localStorage.getItem('spk_kc'), $('stKc').textContent]")
        K2.evaluate("() => closeSettings()"); K2.evaluate(KILL); K2.wait_for_timeout(1400)
        so.append(K2.evaluate("() => KC.on || !!KC.pend"))
        K2.evaluate("() => { openSettings(); $('stKc').click(); closeSettings(); }")
        so.append(K2.evaluate("() => KC.cfg"))
        if so != [False, '0', 'KAPALI', False, True]: bad.append(f'KILLCAM ayarı {so}')
        # arena (silah yarışı): yeniden doğuşa sığacak kadar kısa, ağır çekimsiz
        K2.evaluate(KC_GO, 'gg'); K2.evaluate(KILL)
        ar = until(K2, "() => KC.on", 12, 200) and K2.evaluate("() => [KC.t1 - KC.t0 <= AR_RESPAWN.gg - 0.7, KC.slow, KC.killer]")
        # parkurda yok: ölüm olayı tekrar başlatmaz, kayıt tutulmaz
        K2.evaluate("() => uiBackToMenu()"); K2.wait_for_timeout(200); sp_go(K2, 'pk')
        pk = K2.evaluate("() => { const o = S.players.find(p => p.id !== G.myId); for (let i = 0; i < 30; i++) hostTick(SIM_DT); kcOnKill({ k: 'kill', a: o.id, v: G.myId }); return [!!KC.pend, KC.n]; }")
        if ar != [True, False, 'y0'] or pk != [False, 0]: bad.append(f'arena kısaltma {ar} / parkurda yok {pk}')
        # telefonda: ekrana dokunmak atlar
        ctx2 = b.new_context(viewport={'width': 844, 'height': 390}, has_touch=True, is_mobile=True)
        T5 = page(ctx2, 'KILLCAM-TEL', errs, 'KcTel'); T5.goto(URL + '?touch=1'); T5.wait_for_timeout(700)
        if T5.is_visible('#accOv'): T5.click('#accGuest'); T5.wait_for_timeout(200)
        T5.evaluate(KC_GO, 'bomb'); T5.evaluate(KILL)
        tt = [until(T5, "() => KC.on", 12, 200)]
        T5.touchscreen.tap(420, 150); T5.wait_for_timeout(150); tt.append(T5.evaluate("() => KC.on"))
        ctx2.close()
        if tt != [True, False]: bad.append(f'telefonda dokunarak atlama {tt}')
        if bad: fail('KILLCAM: ' + ' · '.join(bad))
        else: ok(f"KILLCAM: ölünce ~0,8 sn sonra öldürenin kayıttaki gözünden tekrar (konum ±{cam['pos']}, bakış, kart, kalan can), ağır çekim, {en[0]} sn'de kendiliğinden bitti, sonra ölüm ekranı ve izleme · tuş / tık / kol ✕ ○ / dokunuş atlar · ayarla kapanır · silah yarışında kısa · parkurda yok · canlı oyun etkilenmedi")
    except Exception as e: fail('KILLCAM: ' + str(e)[:300])
    report_errs(errs, 'killcam')
    ctx.close()

    # ---------- 4i) EĞİTİM MODLARI (tek oyunculu): ATIŞ POLİGONU ve DEATHMATCH ----------
    # hedefi oyuncunun önüne (görüş hattında) koyar, kamerayı hz yüksekliğine çevirir; hedef doğurma durur (__tt ile geri gelir)
    TR_PUT = """(hz) => { const me = S.pmap.h; for (const p of S.players) if (p.tg) { trHide(p, true); p.tg.at = 1e12; }
      const L = mapSpots(); let c = null; for (const q of L) { const d = dist(me.x, me.y, q.x, q.y); if (d > 300 && d < 650 && losClear(me.x, me.y, q.x, q.y, true, eyeOf(me), 74)) { c = q; break; } }
      const t = S.pmap.tg0; t.alive = true; t.hp = 100; t.armor = 0; t.st = {}; t.crouch = false; setPos(t, c.x, c.y);
      t.tg = { live: true, at: 1e12, dieT: 0, t0: S.time - 0.4, mv: false, ux: 0, uy: 0, dir: 1, ax: c.x, ay: c.y, amp: 0, sw: 1e9, rev: 0, sp: 0, jT: 1e9 };
      const dx = c.x - me.x, dy = c.y - me.y, d = Math.hypot(dx, dy); LOOK.yaw = Math.atan2(dy, dx); LOOK.pitch = Math.atan2(hz - eyeOf(me), d); me.bloom = 0;
      if (!window.__tt) { window.__tt = trTargets; trTargets = () => {}; } return Math.round(d); }"""
    TR_AIM = "(id) => { const me = S.pmap.h, t = S.pmap[id], dx = t.x - me.x, dy = t.y - me.y, d = Math.hypot(dx, dy); LOOK.yaw = Math.atan2(dy, dx); LOOK.pitch = Math.atan2(44 - eyeOf(me), d); me.bloom = 0; }"
    errs = []
    ctx = b.new_context(viewport={'width': 1100, 'height': 650})
    TR = page(ctx, 'POLİGON', errs, 'Poligoncu', init=PADMOCK)
    try:
        bad = []
        TR.evaluate("() => { localStorage.removeItem('spk_range'); SHOP.prof.gems = 500; SHOP.save(); }")
        TR.click('#btnPlay'); TR.click('#btnSP'); TR.select_option('#spMode', 'tr'); TR.wait_for_timeout(100)
        sub = TR.inner_text('#spSub'); TR.click('#btnSpGo'); TR.wait_for_timeout(300)
        TR.click('#selGrid .agent[data-id="vex"]'); TR.click('#btnLock')
        if not until(TR, "() => !!(G.running && S && S.tr)", 40): raise Exception('poligon başlamadı')
        st = TR.evaluate("() => [S.phase, CINE.on, S.tr.d, S.tr.st, S.players.filter(p => p.tg).length, S.pmap.h.agent, localStorage.getItem('spk_mode'), curW(S.pmap.h)]")
        tg = until(TR, "() => S.players.filter(p => p.tg && p.alive).length >= 3", 20)
        if 'POLİGONU' not in sub or st != ['live', False, 'free', 'run', 6, 'vex', 'tr', 'vandal'] or not tg: bad.append(f'başlangıç {st} hedef {tg} {sub!r}')
        # kafaya tek atış (fare tıkı): isabet + kafa + doğruluk + tepki · ıska: doğruluk düşer
        TR.evaluate("() => trStart('free', true)"); TR.evaluate(TR_PUT, 67); TR.wait_for_timeout(150)
        TR.evaluate("() => { MOUSE.fp = (MOUSE.fp + 1) | 0; }"); TR.wait_for_timeout(400)
        h1 = TR.evaluate("() => [S.tr.shots, S.tr.hits, S.tr.hs, S.tr.hitShots, S.pmap.tg0.alive, S.tr.rxCnt]")
        TR.evaluate("() => { LOOK.yaw += 0.4; MOUSE.fp = (MOUSE.fp + 1) | 0; }"); TR.wait_for_timeout(400)
        TR.evaluate("() => { trTargets = window.__tt; window.__tt = null; }"); TR.wait_for_timeout(200)
        h2 = TR.evaluate("() => { const s = trStats(S.tr); return [S.tr.shots, S.tr.hits, S.tr.kills, s.acc, s.hsP, s.rx > 300 && s.rx < 1500]; }")
        if h1 != [1, 1, 1, 1, False, 1] or h2 != [2, 1, 1, 0.5, 1, True]: bad.append(f'isabet / kafa / doğruluk {h1} {h2}')
        # sınırsız yedek mermi: şarjör biter → yeniden dolar, yedek hep dolu
        TR.evaluate("() => { const a = S.pmap.h.ammo.vandal; a.mag = 1; a.res = 3; }"); TR.wait_for_timeout(100)
        TR.evaluate("() => { LOOK.pitch = 0.6; MOUSE.fp = (MOUSE.fp + 1) | 0; }")
        am = until(TR, "() => S.pmap.h.ammo.vandal.mag === WEAPONS.vandal.mag && S.pmap.h.reloadT <= 0", 24) and TR.evaluate("() => S.pmap.h.ammo.vandal.res")
        if am != 999: bad.append(f'sınırsız yedek mermi {am}')
        # REFLEKS: geri sayım → rastgele yerde tek hedef → vurunca tepki süresi
        TR.evaluate("() => trStart('rx')")
        rx = [until(TR, "() => S.tr.st === 'run'", 30), until(TR, "() => S.players.some(p => p.tg && p.tg.live)", 30)]
        for _ in range(4):
            if TR.evaluate("() => S.tr.rxCnt") > 0: break
            TR.evaluate(TR_AIM, TR.evaluate("() => S.players.find(p => p.tg && p.tg.live).id")); TR.wait_for_timeout(80)
            TR.evaluate("() => { MOUSE.fp = (MOUSE.fp + 1) | 0; }"); TR.wait_for_timeout(350)
        TR.wait_for_timeout(150)
        rx.append(TR.evaluate("() => [S.tr.rxCnt, S.tr.kills, Math.round(S.tr.rxSum), S.tr.hits]"))
        if not rx[0] or not rx[1] or rx[2][0] != 1 or rx[2][1] != 1 or rx[2][3] != 1 or not (60 < rx[2][2] < 2500): bad.append(f'REFLEKS tepki süresi {rx}')
        # 30 HEDEF: 30 öldürme → sonuç paneli, rekor kaydedilir; tekrar oynayınca eski rekor görünür
        TR.evaluate("() => trStart('k30', true)")
        K30 = "() => { const me = S.pmap.h; for (const t of S.players) if (t.tg && t.tg.live && t.alive) { trShot(me); damage(t, 200, me, 'vandal', false); } return S.tr.st; }"
        for _ in range(60):
            if TR.evaluate(K30) == 'done': break
            TR.wait_for_timeout(200)
        k1 = TR.evaluate("() => [S.tr.st, S.tr.res.d, S.tr.res.kills, S.tr.res.rec, S.tr.res.val, JSON.parse(localStorage.getItem('spk_range') || '{}').k30, UI.trOpen, G.paused, $('trRes').textContent.includes('YENİ REKOR'), $('trRes').textContent.includes('30 HEDEF')]")
        if k1[:2] != ['done', 'k30'] or k1[2] != 30 or k1[3] is not True or not k1[4] or k1[5] != k1[4] or k1[6:] != [True, True, True, True]: bad.append(f'30 HEDEF sonuç / rekor {k1}')
        TR.evaluate("() => localStorage.setItem('spk_range', JSON.stringify({ k30: 0.5 }))") # geçilemeyecek rekor: tekrar oynayınca eskisi görünür
        TR.click('#trAgain'); TR.wait_for_timeout(200)
        k2 = [TR.evaluate("() => [UI.trOpen, G.paused, S.tr.d, S.tr.st]")]
        for _ in range(60):
            if TR.evaluate("() => S.tr.st === 'run'"): break
            TR.wait_for_timeout(200)
        for _ in range(60):
            if TR.evaluate(K30) == 'done': break
            TR.wait_for_timeout(200)
        k2.append(TR.evaluate("() => [S.tr.res.rec, S.tr.res.old !== null, $('trRes').textContent.includes('EN İYİ'), $('trDrills').textContent.includes('EN İYİ: ' + JSON.parse(localStorage.getItem('spk_range')).k30.toFixed(1))]"))
        if k2 != [[False, False, 'k30', 'cd'], [False, True, True, True]]: bad.append(f'30 HEDEF tekrar / eski rekor {k2}')
        TR.click('#trFree'); TR.wait_for_timeout(200)
        # TAKİP: süre (45 sn) dolunca biter, öldürme sayısı rekor olur
        tk = TR.evaluate("""() => { trStart('tk', true); const R = S.tr, me = S.pmap.h; for (let i = 0; i < 90; i++) hostTick(SIM_DT);
            const mv = S.players.filter(p => p.tg && p.tg.live && p.tg.mv).length; for (const t of S.players) if (t.tg && t.tg.live) damage(t, 200, me, 'vandal');
            for (let i = 0; i < 5; i++) hostTick(SIM_DT); R.t = TR_TK_TIME - 0.01; for (let i = 0; i < 3; i++) hostTick(SIM_DT);
            return [mv, R.st, R.res && R.res.val, R.res && R.res.rec, JSON.parse(localStorage.getItem('spk_range')).tk, UI.trOpen]; }""")
        if tk[0] < 1 or tk[1] != 'done' or not tk[2] or tk[3] is not True or tk[4] != tk[2] or tk[5] is not True: bad.append(f'TAKİP (hareketli hedefler, süre, rekor) {tk}')
        TR.click('#trFree'); TR.wait_for_timeout(200)
        # poligon menüsü (mağaza tuşu): silah seç → elinde, menü kapanır, yedek sınırsız · kılıç
        TR.keyboard.press('KeyB'); TR.wait_for_timeout(200)
        w1 = TR.evaluate("() => [UI.trOpen, G.paused, document.querySelectorAll('#trW [data-w]').length, S.tr.d, S.tr.st]")
        TR.click('#trW [data-w=operator]'); TR.wait_for_timeout(200)
        w1.append(TR.evaluate("() => [UI.trOpen, G.paused, curW(S.pmap.h), S.pmap.h.ammo.operator.res]"))
        TR.keyboard.press('KeyB'); TR.wait_for_timeout(150); TR.click('#trW [data-w=sword]'); TR.wait_for_timeout(150)
        w1.append(TR.evaluate("() => curW(S.pmap.h)"))
        TR.keyboard.press('KeyB'); TR.wait_for_timeout(150); TR.keyboard.press('Escape'); TR.wait_for_timeout(150)
        w1.append(TR.evaluate("() => [UI.trOpen, UI.pauseOpen]"))
        if w1 != [True, True, 12, 'free', 'run', [False, False, 'operator', 999], 'sword', [False, False]]: bad.append(f'poligon menüsü / silah seçimi {w1}')
        # yetenekler kısa sürede dolar
        ab = TR.evaluate("() => { const me = S.pmap.h, A = AGENTS[me.agent]; me.ch.q = 0; me.ult = 0; for (let i = 0; i < 60 * (TR_ULT + 0.5); i++) hostTick(SIM_DT); return [me.ch.q === A.q.max, me.ult === A.x.pts]; }")
        if ab != [True, True]: bad.append(f'yetenek dolumu {ab}')
        # oyun kolu: ← menüyü açar, ✕ antrenman seçer, ○ kapatır
        TR.evaluate(PCON); TR.wait_for_timeout(300)
        ptap(TR, 14); p1 = TR.evaluate("() => [UI.trOpen, PAD.foc && PAD.foc.dataset.d]")
        ptap(TR, 1); p2 = TR.evaluate("() => UI.trOpen")
        ptap(TR, 14); ptap(TR, 15); ptap(TR, 0); p3 = TR.evaluate("() => [UI.trOpen, S.tr.d, S.tr.st]")
        TR.evaluate("() => { __pad.connected = false; }"); TR.wait_for_timeout(700); TR.evaluate("() => { if (UI.pauseOpen) togglePause(false); }") # kol kopunca açılan menü kapanır
        if p1 != [True, 'free'] or p2 is not False or p3 != [False, 'k30', 'cd']: bad.append(f'oyun kolu: ← menü {p1}, ○ kapat {p2}, → ✕ antrenman seç {p3}')
        # skor tablosu (TAB) · gems yok · İngilizce
        tb = TR.evaluate("() => { const seen = []; const o = txt; window.txt = function (s) { seen.push(String(s)); return o.apply(this, arguments); }; UI.board = true; try { render(1/60); } finally { window.txt = o; UI.board = false; } return [seen.includes('ATIŞ POLİGONU'), seen.includes('ORT. TEPKİ'), seen.includes('DOĞRULUK'), SHOP.prof.gems]; }")
        en = TR.evaluate("async () => { setLang('en'); trMenu(true); await new Promise(r => setTimeout(r, 60)); const t = [$('trOv').textContent.includes('SHOOTING RANGE'), $('trOv').textContent.includes('REFLEX'), tl('[B] POLİGON MENÜSÜ · silah · antrenman'), tl('EN İYİ: 18 ÖLDÜRME')]; trMenu(false); setLang('tr'); return t; }")
        if tb != [True, True, True, 500] or en != [True, True, '[B] RANGE MENU · weapons · drills', 'BEST: 18 KILLS']: bad.append(f'skor tablosu / gems / İngilizce {tb} {en}')
        TR.keyboard.press('Escape'); TR.wait_for_timeout(250); pz = TR.evaluate("() => [UI.pauseOpen, G.paused]")
        TR.evaluate("() => $('btnQuit').click()"); TR.wait_for_timeout(250); pz += TR.evaluate("() => [G.running, UI.screen, UI.trOpen]")
        if pz != [True, True, False, 'scr-menu', False]: bad.append(f'ESC menüsü / ana menüye dönüş {pz}')
        if bad: fail('ATIŞ POLİGONU: ' + ' · '.join(bad))
        else: ok(f"ATIŞ POLİGONU: başladı (hedefler, tüfek), kafaya atış isabet + kafa sayıldı, ıska doğruluğu %50'ye düşürdü, tepki ölçüldü · sınırsız yedek mermi · REFLEKS {rx[2][2]} ms · 30 HEDEF {k1[4]} sn → rekor kaydedildi, tekrar oynayınca eski rekor · TAKİP {tk[2]} öldürme rekor · menüden silah (Atmaca, kılıç) · yetenekler doldu · kol ← / ✕ / ○ · gems yok · ESC menüsü, ana menüye dönüş")
    except Exception as e: fail('ATIŞ POLİGONU: ' + str(e)[:300])
    # ---- DEATHMATCH (tek oyunculu, botlarla) ----
    try:
        bad = []
        TR.evaluate("() => { SHOP.prof.gems = 1000; SHOP.save(); }")
        TR.click('#btnPlay'); TR.click('#btnSP'); TR.select_option('#spMode', 'dm'); TR.select_option('#spSize', '3'); TR.wait_for_timeout(100)
        lb = TR.evaluate("() => [$('btnSpGo').textContent, $('spSizeL').textContent, $('spSize').selectedOptions[0].textContent, $('spSideRow').style.display, $('spRoundsRow').style.display]")
        TR.click('#btnSpGo')
        if not until(TR, "() => !!(G.running && S && S.arena && S.arena.m === 'dm')", 40): raise Exception('deathmatch başlamadı')
        d0 = TR.evaluate("() => [S.players.length, new Set(S.players.map(p => p.team)).size, S.players.every(p => p.primary === 'vandal' && p.secondary === 'classic'), S.players.some(p => p.hasBomb), CINE.on, S.known.length, S.arena.kl]")
        if lb != ['MAÇA BAŞLA', 'OYUNCU SAYISI', '6 oyuncu', 'none', 'none'] or d0 != [6, 6, True, False, True, 6, 30]: bad.append(f'başlangıç {lb} {d0}')
        # geri sayımda yerinde: W ile yürünmez
        TR.keyboard.press('Space'); TR.wait_for_timeout(200)
        fz = TR.evaluate("() => { const me = S.pmap.h, x = me.x, y = me.y; me.input.mvx = 1; me.input.mvy = 0; movePlayer(me, 0.2, me.input); return [S.phase, Math.round(Math.hypot(me.x - x, me.y - y))]; }")
        if fz != ['buy', 0]: bad.append(f'geri sayımda hareket {fz}')
        # FFA: bot botu vurur, oyuncu herkesi vurur (mermi yolu), bot rakibi görür
        # (botlar geri sayımda arada bir zıplar (05_bots): havadaki bot c'yi kafadan vurup öldürüyordu → herkes yere indirilir)
        ff = TR.evaluate("""() => { cineStop(false); S.phase = 'live'; S.phaseT = 300; const [h, a, c] = S.players; for (const p of S.players) { p.prot = 0; p.jz = 0; p.jvz = 0; }
            const L = mapSpots(); let s = null; for (const q of L) if (!circleHits(q.x + 400, q.y, PR) && losClear(q.x, q.y, q.x + 400, q.y, true, 64, 64) && !S.players.some(o => o !== a && o !== c && o !== h && Math.abs(o.y - q.y) < 40 && o.x > q.x - 20 && o.x < q.x + 420)) { s = q; break; }
            setPos(a, s.x, s.y); setPos(c, s.x + 200, s.y); setPos(h, s.x + 400, s.y); a.ang = 0; c.ang = Math.PI; h.ang = Math.PI;
            const v0 = c.hp + c.armor, pt = Math.atan2(40 - 64, 200);
            const r1 = traceBullet(a.x, a.y, 0, 3000, a.team, a, 'vandal', WEAPONS.vandal, null, pt, eyeOf(a), ffOn()); const v1 = c.hp + c.armor;
            const r2 = traceBullet(h.x, h.y, Math.PI, 3000, h.team, h, 'vandal', WEAPONS.vandal, null, pt, eyeOf(h), ffOn()); const v2 = c.hp + c.armor;
            perceive(a, a.ai, DIFF.normal, SIM_DT); const seen = !!((a.ai.visNow && a.ai.visNow.id === c.id) || S.known[a.team][c.id]);
            for (const p of S.players) if (p.isBot) { p.ctrl = 'remote'; p.ai = null; } // botlar durur (sıralama denetimi)
            return [v0 - v1 > 0, v1 - v2 > 0, !!r1.hit, !!r2.hit, seen, a.team !== c.team && h.team !== c.team]; }""")
        if ff != [True, True, True, True, True, True]: bad.append(f'herkes herkese karşı (bot→bot, oyuncu→bot, bot görüşü) {ff}')
        # ölünce ~2 sn sonra rakiplerden uzakta doğar, kısa koruma (hasar almaz)
        rs = TR.evaluate("""() => { const [h, a, c] = S.players; damage(c, 999, a, 'vandal'); const dead = !c.alive; for (let i = 0; i < 60 * 2.35; i++) hostTick(SIM_DT);
            const hp = c.hp; damage(c, 60, h, 'vandal'); let nd = 1e9; for (const o of S.players) if (o !== c && o.alive) nd = Math.min(nd, dist(o.x, o.y, c.x, c.y));
            return [dead, c.alive, c.prot - S.time > 0.5, c.hp === hp, nd > 250, c.primary === 'vandal' && c.ammo.vandal.mag === WEAPONS.vandal.mag]; }""")
        if rs != [True, True, True, True, True, True]: bad.append(f'yeniden doğuş / koruma {rs}')
        # sıralama: üst çubuk (sıran / lider) ve skor tablosu
        #   (herkes 0 öldürmedeyken sıra paylaşılır: #1 · korumalıyken DOĞUŞ KORUMASI ipucu)
        sb = TR.evaluate("""() => { const [h, a, c, d] = S.players; const seen = []; const o = txt; window.txt = function (s) { seen.push(String(s)); return o.apply(this, arguments); };
            const draw = b => { seen.length = 0; UI.board = b; try { render(1/60); } finally { UI.board = false; } };
            try { S.players.forEach(p => { p.kills = 0; p.deaths = 0; }); h.alive = true; h.prot = S.time + 1; dmRank(true); draw(false); const s0 = [seen.includes('#1 / 6'), seen.includes('DOĞUŞ KORUMASI')];
              h.prot = 0; d.kills = 5; h.kills = 3; a.kills = 1; dmRank(true); draw(true);
              const r = dmRank(true); return s0.concat([r[0] === d, r[1] === h, seen.includes('#2 / 6'), seen.includes('LİDER'), seen.includes(d.name), seen.includes('DEATHMATCH · SIRALAMA'), seen.includes('İLK 30 ÖLDÜRME'), !seen.includes('DOĞUŞ KORUMASI')]); }
            finally { window.txt = o; } }""")
        if sb != [True] * 10: bad.append(f'üst çubuk / skor tablosu sıralaması / doğuş koruması {sb}')
        # öldürme sınırı: liderin 6. öldürmesi maçı bitirir, kazanan o; maç sonu sıralama + gems sıraya göre (2. = azaltılmış galibiyet)
        g0 = TR.evaluate("() => SHOP.prof.gems")
        en = TR.evaluate("""() => { const [h, a, c, d] = S.players; S.arena.kl = 6; c.prot = 0; c.alive = true; c.hp = 100; damage(c, 999, d, 'vandal');
            const out = [S.phase, S.matchWinner === d.team, S.arena.rk && S.arena.rk[0] === d.id && S.arena.rk[1] === h.id]; S.phaseT = 0; hostTick(SIM_DT); out.push(S.phase); return out; }""")
        ov = until(TR, "() => G.overShown && !$('end').classList.contains('hidden')", 30)
        ed = TR.evaluate("() => [$('endTitle').textContent, $('endTable').rows[1].textContent.includes('🥇') && $('endTable').rows[1].textContent.includes(S.players[3].name), $('endTable').rows[2].textContent.includes('(sen)'), SHOP.prof.gems - ((PROG.last && PROG.last.bg) || 0)]") # seviye / başarım gems'i (02m) ayrı
        want = 100 + 3 * 5
        if en != ['end', True, True, 'over'] or not ov or ed[:3] != ['2. OLDUN', True, True] or ed[3] - g0 != want: bad.append(f'öldürme sınırı / kazanan / maç sonu / gems {en} {ov} {ed} (beklenen +{want})')
        until(TR, "() => PGUI.done", 20)
        px = TR.evaluate("() => { const e = SHOP.prof.pg.h[0]; return [PROG.last.xp, e.mo, e.pl, e.r, e.k, e.x, SHOP.prof.pg.md.dm.m, $('endXp').textContent.includes('+180 XP')]; }") # 80 + 2. sıra 70 + 3 × 10
        if px != [180, 'dm', 2, 'l', 3, 180, 1, True]: bad.append(f'deathmatch XP / geçmiş {px}')
        TR.evaluate("() => uiBackToMenu()")
        if bad: fail('DEATHMATCH (tek oyunculu): ' + ' · '.join(bad))
        else: ok('DEATHMATCH (tek oyunculu): 6 oyuncu 6 ayrı takım, tüfek + tabanca, bomba yok · geri sayımda yerinde · bot botu, oyuncu herkesi vurur, bot rakibi görür · ~2 sn sonra uzakta doğuş + koruma (ipucu) · üst çubuk (eşitlikte ortak sıra) ve skor tablosu sıralaması · 6. öldürmede lider kazandı · maç sonu 🥇 sıralama, 2. sıraya +' + str(want) + ' gems')
    except Exception as e: fail('DEATHMATCH (tek oyunculu): ' + str(e)[:300])
    report_errs(errs, 'poligon + deathmatch')
    ctx.close()
    # telefonda: poligonda yetenek + POLİGON düğmesi, deathmatch'te yetenek / mağaza / telsiz yok
    errs = []
    ctx = b.new_context(viewport={'width': 844, 'height': 390}, has_touch=True, is_mobile=True)
    T6 = page(ctx, 'EĞİTİM-TEL', errs, 'EgitimTel'); T6.goto(URL + '?touch=1'); T6.wait_for_timeout(700)
    try:
        if T6.is_visible('#accOv'): T6.click('#accGuest'); T6.wait_for_timeout(200)
        VIS = "() => [...document.querySelectorAll('#touch .tb')].filter(e => getComputedStyle(e).display !== 'none').map(e => e.id)"
        T6.evaluate("() => { NET.mode = 'off'; G.myId = 'h'; launchGame([{ id: 'h', name: 'Tel', team: 0, agent: 'ignis', bot: false }], { teamSize: 1, fill: false, diff: 'normal', map: 0, mode: 'tr' }); updateTouchButtons(); }"); T6.wait_for_timeout(300)
        vt = T6.evaluate(VIS); bt = T6.evaluate("() => $('tbBuy').textContent")
        T6.tap('#tbBuy'); T6.wait_for_timeout(200); mo = T6.evaluate("() => UI.trOpen"); T6.tap('#trX'); T6.wait_for_timeout(200); mc = T6.evaluate("() => UI.trOpen")
        T6.evaluate("() => { uiBackToMenu(); NET.mode = 'off'; G.myId = 'h'; launchGame(buildRoster([{ id: 'h', name: 'Tel', team: 0, agent: 'ignis', cos: SHOP.cos() }], { teamSize: 2, fill: true, mode: 'dm' }), { teamSize: 2, fill: true, diff: 'normal', map: 0, mode: 'dm' }); cineStop(false); S.phase = 'live'; updateTouchButtons(); }"); T6.wait_for_timeout(300)
        vd = T6.evaluate(VIS)
        bad = []
        if not {'tbQ', 'tbE', 'tbX', 'tbBuy', 'tbSwap', 'tbFire', 'tbUse'} <= set(vt) or set(vt) & {'tbDrop', 'tbRadio', 'tbMic'} or bt != 'POLİGON' or mo is not True or mc is not False: bad.append(f'poligon {vt} {bt} {mo} {mc}')
        if set(vd) & {'tbQ', 'tbE', 'tbX', 'tbBuy', 'tbDrop', 'tbRadio'} or not {'tbSwap', 'tbFire', 'tbPing', 'tbUse'} <= set(vd): bad.append(f'deathmatch {vd}')
        if bad: fail('moda göre dokunmatik butonlar (poligon / deathmatch): ' + ' · '.join(bad))
        else: ok('telefon: poligonda yetenek butonları + POLİGON menü düğmesi, deathmatch\'te yetenek / mağaza / bomba / telsiz yok')
    except Exception as e: fail('eğitim modları telefonda: ' + str(e)[:300])
    report_errs(errs, 'eğitim modları telefonda')
    ctx.close()

    # ---------- 4j) İLERLEME: XP / seviye (maç sonu, seviye ödülü + kilometre taşı), istatistik + geçmiş, başarımlar (maç içi bildirim, bir kez),
    #      görevler (tarihe göre aynı, ilerleme, bir kez alma, günde bir değiştirme, gün / hafta yenilenmesi), battle pass (kademe, pass'e özel skin,
    #      satılmaz, kasada yok), yeniden yüklemede kalıcı, arayüz (sekme, geçmiş ayrıntısı, kol, telefon, İngilizce) ----------
    errs = []
    ctx = b.new_context(viewport={'width': 1100, 'height': 680})
    PG = page(ctx, 'İLERLEME', errs, 'Ilerici', init=PADMOCK)
    PG_GO = """() => { const A=['vex','ignis','mist','aegis','pulse'], B=['chrono','terra','vital','volt','phantom'], roster=[];
        A.forEach((a,j)=>roster.push({id:j?'x'+j:'h',name:j?a:'Ilerici',team:0,agent:a,bot:j>0,cos:j?undefined:SHOP.cos()})); B.forEach((a,j)=>roster.push({id:'y'+j,name:a,team:1,agent:a,bot:true}));
        NET.mode='off'; G.myId='h'; launchGame(roster, {teamSize:5, fill:true, diff:'normal', map:0}); cineStop(false); S.phase='live'; S.phaseT=200; G.paused=true; }"""
    PG_INFO = "({ mo: 'gg', mp: 'X', r: 'l', place: 0, sc: '0–0', k: 0, d: 0, dm: 0, a: 0, hk: 0, hh: 0, sh: 0, hi: 0, pln: 0, df: 0, ace: 0, cl: 0, bs: 0, wb: 0, sw: 0, rw: 0, wk: {}, mvp: 0, pkr: 0, tm: 60, ot: 0, g: 0 })"
    try:
        bad = []
        # A) tek oyunculu klasik maç sonu: 12 öldürme (3 kafadan), 2 asist, 9 raunt, 1 bomba, galibiyet, MVP → 620 XP; seviye 4 → 5 (+30 gems, unvan Tecrübeli)
        PG.evaluate(PG_GO)
        PG.evaluate("""() => { const P = SHOP.prof.pg; P.x = lvXpAt(5) - 100; P.lr = 4; SHOP.save(); window.__g0 = SHOP.prof.gems; window.__x0 = P.x;
            const me = S.pmap.h; me.kills = 12; me.deaths = 5; me.dmg = 1800; Object.assign(me.ms, { hk: 3, hh: 5, a: 2, rw: 9, pl: 1, sh: 40, hi: 18, wk: { vandal: 12 } });
            for (const p of S.players) if (p !== me) { p.kills = 0; p.dmg = 0; }
            S.score = [10, 6]; S.matchWinner = 0; S.phase = 'over'; S.phaseT = 0; G.paused = false; }""")
        if not until(PG, "() => G.overShown && PGUI.done && !$('end').classList.contains('hidden')", 40): raise Exception('maç sonu XP paneli bitmedi')
        a1 = PG.evaluate("""() => { const P = SHOP.prof.pg, L = PROG.last, e = P.h[0];
            return { xp: L.xp, dx: P.x - __x0, lv: lvInfo(P.x).lv, lr: P.lr, tec: profHas('t', 'tecrube'), crown: profHas('s', 'crown'), mst: !!S._mst,
              up: !$('exUp').classList.contains('hidden') && $('exUp').textContent.includes('SEVİYE ATLADIN') && $('exUp').textContent.includes('Tecrübeli'), exLv: $('exLv').textContent,
              gm: SHOP.prof.gems - __g0 - L.bg, bgok: L.bg === L.ups.reduce((s, u) => s + u.gm, 0) + L.ach.reduce((s, d) => s + (d.gm | 0), 0) && L.ups.some(u => u.lv === 5 && u.gm === 30),
              ach: ['k1', 'w1', 'mvp1'].every(id => P.a.includes(id) && L.ach.some(d => d.id === id)), list: $('endXp').textContent.includes('İlk Zafer'),
              e: [e.mo, e.r, e.k, e.de, e.dm, e.hk, e.x, e.g, e.sc, e.mv, e.sh, e.hi, e.a], t: [P.t.m, P.t.w, P.t.k, P.t.hk, P.t.rw, P.t.pl, (P.md.bomb || {}).m, P.wk.vandal],
              panel: $('endXp').textContent.includes('+620 XP'), gems: $('endGems').textContent.startsWith('+210') }; }""")
        want = {'xp': 620, 'dx': 620, 'lv': 5, 'lr': 5, 'tec': True, 'crown': True, 'mst': True, 'up': True, 'exLv': '5', 'gm': 210, 'bgok': True, 'ach': True, 'list': True,
                'e': ['bomb', 'w', 12, 5, 1800, 3, 620, 210, '10–6', 1, 40, 18, 2], 't': [1, 1, 12, 3, 9, 1, 1, 12], 'panel': True, 'gems': True}
        if a1 != want: bad.append(f'klasik maç sonu XP / seviye / geçmiş {a1}')
        PG.evaluate("() => uiBackToMenu()")
        # C) maç içinde öldürünce başarım: kılıçla öldürme → Kılıç Darbesi (+25) bildirimi, ikinci kez verilmez
        PG.evaluate(PG_GO)
        c1 = PG.evaluate("""() => { const g0 = SHOP.prof.gems, had = SHOP.prof.pg.a.includes('sw1');
            handleEvent({ k: 'kill', a: 'h', v: 'y0', w: 'sword', hs: 0 }); handleEvent({ k: 'kill', a: 'h', v: 'y1', w: 'sword', hs: 0 });
            return [had, SHOP.prof.pg.a.filter(x => x === 'sw1').length, SHOP.prof.gems - g0]; }""")
        c1.append(until(PG, "() => [...document.querySelectorAll('#toasts .toast.ach')].some(t => t.textContent.includes('Kılıç Darbesi'))", 12))
        PG.evaluate("() => uiBackToMenu()")
        c2 = PG.evaluate("() => { const g0 = SHOP.prof.gems; SHOP.prof.co = 20; uiShow('scr-menu'); const a = SHOP.prof.pg.a, r = [a.includes('case1'), a.includes('case20'), profHas('c', 'c9'), profHas('t', 'kasa'), SHOP.prof.gems - g0]; uiShow('scr-menu'); r.push(SHOP.prof.gems - g0); return r; }")
        if c1 != [False, 1, 25, True] or c2 != [True, True, True, True, 50, 50]: bad.append(f'başarım (maç içi bildirim, bir kez; kasa başarımları + profUnlock) {c1} {c2}')
        # D) görevler: tarihe göre aynı liste, maç sonunda ilerleme, bir kez alma, günde bir değiştirme, gece yarısı / pazartesi yenilenme
        d1 = PG.evaluate("""() => { const T0 = new Date(2026, 11, 9, 15, 0).getTime(); window.__progNow = T0;
            const P = SHOP.prof.pg, M = P.ms; M.d = ''; M.w = ''; progEnsure(); const L1 = M.dl.slice(), W1 = M.wl.slice();
            M.d = ''; M.w = ''; progEnsure();
            const same = JSON.stringify(L1) === JSON.stringify(M.dl) && JSON.stringify(W1) === JSON.stringify(M.wl) && JSON.stringify(L1) === JSON.stringify(msShuffle(MS_D, 'd2026-12-09').slice(0, 3).map(d => d.id)) && M.w === '2026-12-07';
            M.dl = ['dk15', 'dp3', 'dw1']; M.dp = [0, 0, 0]; M.rr = 0; M.wl = ['wk100', 'ww5', 'wp10']; M.wp = [0, 0, 0];
            const R = progMatchEnd(Object.assign(""" + PG_INFO + """, { r: 'w', k: 20 }));
            const prog = [M.dp.slice(), M.wp.slice(), R.ms.map(d => d.id).sort().join(',')];
            const g0 = SHOP.prof.gems, x0 = P.x, c1 = progClaimMs('d', 0), c2 = progClaimMs('d', 0), c3 = progClaimMs('d', 1);
            const cg = SHOP.prof.gems - g0 === 25 + c1.ups.reduce((s, u) => s + u.gm, 0) + c1.ach.reduce((s, d) => s + (d.gm | 0), 0), cx = P.x - x0;
            progOpen('ms'); const btn = document.querySelector('#pgBody [data-cl="d2"]'); const bt = btn ? btn.textContent : ''; if (btn) btn.click();
            const ui = [bt, P.cl.includes('d2026-12-09:dw1'), !!document.querySelector('#pgBody [data-cl="d0"]'), document.querySelectorAll('#pgBody .msc.cl').length];
            const nx = msShuffle(MS_D, 'r2026-12-09').filter(d => !['dk15', 'dp3', 'dw1'].includes(d.id))[0].id;
            const rr = [progReroll(1), M.dl[1] === nx, M.dp[1], progReroll(1), progReroll(0)];
            window.__progNow = new Date(2026, 11, 9, 23, 59).getTime(); progEnsure(); const same2 = M.d === '2026-12-09';
            window.__progNow = new Date(2026, 11, 10, 0, 1).getTime(); progEnsure(); const day = [same2, M.d, M.dp.join(','), M.rr, M.w, M.wp.join(',')];
            window.__progNow = new Date(2026, 11, 14, 10).getTime(); progEnsure(); day.push(M.w, M.wp.join(','));
            return { same, prog, claim: [c1.r, c2.r, c3.r, cg, cx], ui, rr, day }; }""")
        wd = {'same': True, 'prog': [[15, 1, 1], [20, 1, 1], 'dk15,dw1'], 'claim': ['ok', 'claimed', 'notyet', True, 150], 'ui': ['ÖDÜLÜ AL', True, False, 2], 'rr': ['ok', True, 0, 'used', 'used'],
              'day': [True, '2026-12-10', '0,0,0', 0, '2026-12-07', '20,1,1', '2026-12-14', '0,0,0']}
        if d1 != wd: bad.append(f'görevler {d1}')
        # E) battle pass: kademe 20 = pass'e özel silah skini (satılmaz, kasada yok), alınınca sahip, ikinci kez / kilitli alınmaz; TÜMÜNÜ AL; sezon dışı XP saymaz
        e1 = PG.evaluate("""() => { window.__progNow = new Date(2026, 11, 15, 12).getTime(); const Q = SHOP.prof, P = Q.pg;
            const buy0 = SHOP.buy('ws', 'w45'), inCase = CASES.some(c => c.all.some(([k, id]) => ['w45', 'w46', 'c66'].includes(id)));
            STORE.tab = 'ws'; uiShow('scr-store'); uiStoreRender(); const sc = document.querySelector('#stGrid .sc[data-id="w45"] button'), store = !!sc && sc.disabled && sc.textContent.includes('BATTLE PASS');
            P.bx = 20 * PASS.per + 500; P.bc = []; SHOP.save(); progOpen('bp');
            const card = document.querySelector('#bpTrack [data-n="20"]'), st = [card.classList.contains('can'), document.querySelector('#bpTrack [data-n="21"]').classList.contains('lock'), document.querySelectorAll('#bpTrack .bpc').length];
            card.click();
            const own = SHOP.owns('ws', 'w45'), again = progClaimTier(20).r, lock = progClaimTier(21).r;
            const g0 = Q.gems, a0 = P.a.slice(); document.getElementById('bpAll').click();
            const exp = PASS.tiers.slice(0, 19).reduce((s, T) => s + (T.gm | 0), 0) + P.a.filter(id => !a0.includes(id)).reduce((s, id) => s + (ACHM[id].gm | 0), 0), dg = Q.gems - g0;
            const its = [profHas('c', 'c8'), profHas('s', 's1'), profHas('t', 'oncu'), profHas('c', 'c13'), profHas('s', 'rocket')];
            const bx0 = P.bx; window.__progNow = new Date(2027, 2, 1).getTime(); progAddXp(500, null); const off = [P.bx === bx0, passActive()]; window.__progNow = new Date(2026, 11, 15, 12).getTime();
            progAddXp(500, null); off.push(P.bx === bx0 + 500);
            SHOP.save(); return [buy0, inCase, store, st, own, again, lock, dg === exp || [dg, exp], P.bc.length, its, off]; }""")
        if e1 != ['ex', False, True, [True, True, 40], True, 'claimed', 'locked', True, 20, [True] * 5, [True, False, True]]: bad.append(f'battle pass {e1}')
        # İSTATİSTİK: kartlar, mod tablosu, geçmiş satırına dokununca ayrıntı · BAŞARIMLAR kategorisi
        s1 = PG.evaluate("""() => { progOpen('st'); const n = document.querySelectorAll('#pgBody .hr').length; document.querySelector('#pgBody [data-h="1"]').click();
            const det = document.querySelector('#pgBody .hdet'); const r = [n, document.querySelectorAll('#pgBody .stc').length, document.querySelectorAll('#pgBody .stt tr').length, !!det && det.textContent.includes('1.800'), document.querySelector('#pgBody .hr.sel').dataset.h];
            progOpen('ach'); document.querySelector('#pgBody [data-cat="ko"]').click(); r.push(document.querySelectorAll('#pgBody .ac').length === ACH.filter(d => d.c === 'ko').length, document.querySelectorAll('#pgBody .ac.on').length >= 2); return r; }""")
        if s1[0] < 2 or s1[1:] != [8, 9, True, '1', True, True]: # mod tablosu: 8 mod + başlık
             bad.append(f'istatistik / başarım ekranı {s1}')
        # yeniden yükleyince kalır
        before = PG.evaluate("() => { const P = SHOP.prof.pg; return [P.x, P.a.slice().sort().join(','), P.bc.slice().sort((a, b) => a - b).join(','), P.h.length, P.t.k, SHOP.owns('ws', 'w45'), SHOP.prof.pr.u.t.slice().sort().join(',')]; }")
        PG.reload(); PG.wait_for_timeout(800)
        if PG.is_visible('#accOv'): PG.click('#accGuest'); PG.wait_for_timeout(200)
        after = PG.evaluate("() => { const P = SHOP.prof.pg; return [P.x, P.a.slice().sort().join(','), P.bc.slice().sort((a, b) => a - b).join(','), P.h.length, P.t.k, SHOP.owns('ws', 'w45'), SHOP.prof.pr.u.t.slice().sort().join(',')]; }")
        if before != after: bad.append(f'yeniden yüklemede kayboldu {before} → {after}')
        # kol: İLERLEME ✕ ile açılır, R1 sekme (BATTLE PASS), ↓ şeride, → sonraki kademe (şerit kayar), ✕ alır, ○ ana menü
        PG.evaluate(PCON); until(PG, "() => PAD.idx === 0", 20)
        PG.evaluate("() => { const P = SHOP.prof.pg; P.bc = P.bc.filter(n => n > 3); SHOP.save(); PGUI.tab = 'ms'; uiShow('scr-menu'); }")
        ptap(PG, 13); PG.evaluate("() => padSetFoc($('btnProg'))"); ptap(PG, 0)
        k1 = [PG.evaluate("() => UI.screen")]; ptap(PG, 5); k1.append(PG.evaluate("() => PGUI.tab"))
        ptap(PG, 13); f1 = PG.evaluate("() => PAD.foc && PAD.foc.classList.contains('bpc') ? +PAD.foc.dataset.n : 0")
        ptap(PG, 15); f2 = PG.evaluate("() => PAD.foc && PAD.foc.classList.contains('bpc') ? +PAD.foc.dataset.n : 0")
        PG.evaluate("() => padSetFoc(document.querySelector('#bpTrack [data-n=\"2\"]'))"); ptap(PG, 0)
        k1.append(PG.evaluate("() => SHOP.prof.pg.bc.includes(2)")); ptap(PG, 1); k1.append(PG.evaluate("() => UI.screen"))
        if k1 != ['scr-prog', 'bp', True, 'scr-menu'] or not f1 or f2 <= f1: bad.append(f'kol ile İLERLEME {k1} odak {f1} → {f2}')
        PG.evaluate("() => { __pad.connected = false; }")
        # İngilizce: ekran ve maç sonu paneli
        en = PG.evaluate("""async () => { setLang('en'); const bad = new Set(), scan = root => { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (/[ÇĞİÖŞÜçğıöşü]/.test(n.data) && !n.parentNode.closest('[data-noi18n]')) bad.add(n.data.trim()); };
            for (const t of ['ms', 'bp', 'ach', 'st']) { progOpen(t); if (t === 'st') document.querySelector('#pgBody [data-h="0"]').click(); await new Promise(r => setTimeout(r, 80)); scan($('scr-prog')); }
            progEndRender(progMatchEnd(Object.assign(""" + PG_INFO + """, { r: 'w', k: 3, mvp: 1 }))); await new Promise(r => setTimeout(r, 80)); scan($('endXp')); progEndClear(); uiShow('scr-menu'); await new Promise(r => setTimeout(r, 80)); scan($('scr-menu'));
            const t = [$('pgTabs').textContent, tl('58 gün kaldı')]; setLang('tr'); return [[...bad].slice(0, 6), t]; }""")
        if en[0] or 'MISSIONS' not in en[1][0] or en[1][1] != '58 days left': bad.append(f'İngilizce {en}')
        if bad: fail('İLERLEME: ' + ' · '.join(bad))
        else: ok('İLERLEME: klasik maç sonu +620 XP (döküm), seviye 4 → 5 (+30 gems, Tecrübeli unvanı, SEVİYE ATLADIN!), istatistik + geçmiş doğru · başarımlar: maç içinde bildirim, ödül bir kez, kasa başarımları kart / unvan açtı · görevler: tarihe göre aynı liste, ilerleme, bir kez alma, günde bir değiştirme, gece yarısı / pazartesi yenilenme · battle pass: pass\'e özel skin satılmaz / kasada yok, alınınca sahip, TÜMÜNÜ AL, sezon dışı XP saymaz · yeniden yüklemede kalıcı · İSTATİSTİK / BAŞARIMLAR ekranı · kol · İngilizce')
    except Exception as e: fail('İLERLEME: ' + str(e)[:300])
    report_errs(errs, 'ilerleme')
    ctx.close()
    # telefonda: İLERLEME ekranı sığar (GERİ görünür), pass şeridi yatay kayar
    errs = []
    ctx = b.new_context(viewport={'width': 844, 'height': 390}, has_touch=True, is_mobile=True)
    PT = page(ctx, 'İLERLEME-TEL', errs, 'IlerTel'); PT.goto(URL + '?touch=1'); PT.wait_for_timeout(700)
    try:
        if PT.is_visible('#accOv'): PT.click('#accGuest'); PT.wait_for_timeout(200)
        PT.tap('#btnProg'); PT.wait_for_timeout(250)
        r = PT.evaluate("""() => { const out = []; for (const t of ['ms', 'bp', 'ach', 'st']) { progOpen(t); const b = $('pgBack').getBoundingClientRect(), tb = $('pgTabs').getBoundingClientRect(); out.push(b.bottom <= innerHeight + 1 && b.top > 0 && tb.top >= 0 && document.documentElement.scrollWidth <= innerWidth); }
            progOpen('bp'); const tr = $('bpTrack'); out.push(tr.scrollWidth > tr.clientWidth * 3); return out; }""")
        PT.tap('#pgTabs button[data-tab="ach"]'); PT.wait_for_timeout(150); r.append(PT.evaluate("() => PGUI.tab"))
        if r != [True, True, True, True, True, 'ach']: fail(f'İLERLEME telefonda sığmıyor / şerit kaymıyor {r}')
        else: ok('telefon: İLERLEME ekranının dört sekmesi de sığıyor (GERİ görünür), pass şeridi yatay kayıyor, sekmeye dokunma çalışıyor')
    except Exception as e: fail('İLERLEME telefonda: ' + str(e)[:300])
    report_errs(errs, 'ilerleme telefonda')
    ctx.close()

    # ---------- 4k) DERECELİ (tek sayfa): puan hesabı (beklenen, yerleştirme K'si, yenilgi asla artı, galibiyet en az +5), küme sınırları,
    #      sezon sıfırlama, yerleştirme → rozet + başarımlar, bulut birleştirme (rk), bekleyen maç: yeniden yükleme = yenilgi, maçta çıkış onayı,
    #      admin güçleri kapalı, DERECELİ sekmesi (kol R1, İngilizce), lobi bandı İngilizce ----------
    errs = []
    ctx = b.new_context(viewport={'width': 1100, 'height': 680})
    RU = page(ctx, 'DERECE', errs, 'Derececi', init=PADMOCK)
    try:
        bad = []
        u = RU.evaluate("""() => { const o = {};
            o.e = [rkExpect(1000, 1000), Math.round(rkExpect(1200, 1000) * 1000) / 1000];
            o.d = [rkDelta({ ta: 1000, ea: 1000, res: 1, rank: 0 }), rkDelta({ ta: 1000, ea: 1000, res: 1, pl: 1, rank: 0 }), rkDelta({ ta: 1000, ea: 1000, res: 0, rank: 1 }),
                   rkDelta({ ta: 600, ea: 2000, res: 0, rank: 0 }), rkDelta({ ta: 2000, ea: 600, res: 1, rank: 4 }), rkDelta({ ta: 1000, ea: 1500, res: 1, rank: 2 }), rkDelta({ ta: 1000, ea: 1000, res: 0, pl: 1, rank: 9 })];
            let n = 0; for (let ta = 0; ta <= 3000; ta += 150) for (let ea = 0; ea <= 3000; ea += 150) for (let k = 0; k < 6; k++) for (const pl of [0, 1]) if (rkDelta({ ta, ea, res: 0, rank: k, pl }) >= 0 || rkDelta({ ta, ea, res: 1, rank: k, pl }) < RK_WMIN) n++;
            o.bad = n;
            o.n = [0, 599, 600, 739, 740, 949, 950, 1000, 1159, 1160, 1300, 1799, 1800, 2049, 2050, 3999].map(r => rkName(rkDiv(r)));
            const I = rkInfo(1195); o.inf = [I.n, I.next, I.hi, Math.round(I.f * 100)];
            const p = { rk: { s: 1, r: 1400, q: 0, qt: 5, n: 12, w: 7, l: 5, pk: 1450, hs: [] } }; PASS.s = 2; rkFix(p); PASS.s = 1;
            o.sz = [p.rk.s, p.rk.r, p.rk.q, p.rk.qt, p.rk.w, p.rk.l, p.rk.pk, JSON.stringify(p.rk.hs), p.rk.n];
            const p2 = { rk: { s: 1 } }; PASS.s = 2; rkFix(p2); PASS.s = 1; o.sz2 = [p2.rk.r, p2.rk.q];
            // yerleştirme: 5 galibiyet → küme görünür, rozet lobiye gider, iki başarım
            const R = rkData(), P = SHOP.prof.pg; Object.assign(R, rkBlank()); const c0 = SHOP.cos().rq;
            for (let k = 0; k < 5; k++) rkApply('w', 36, 'pl' + k);
            o.pl = [c0, R.r, R.q, R.w, R.n, R.pk, R.bd, SHOP.cos().rq, SHOP.cos().rr, rkSelfDiv(), P.a.includes('rk1'), P.a.includes('rkau'), R.h.length, R.h[0].pl, RK.last.pl];
            return o; }""")
        wu = {'e': [0.5, 0.76], 'd': [20, 36, -14, -1, 5, 30, -32], 'bad': 0,
              'n': ['Demir I', 'Demir I', 'Demir II', 'Demir III', 'Bronz I', 'Bronz III', 'Gümüş I', 'Gümüş I', 'Gümüş III', 'Altın I', 'Altın III', 'Elmas III', 'Ustalar I', 'Ustalar III', 'NOVA', 'NOVA'],
              'inf': ['Altın I', 'Altın II', 1230, 50], 'sz': [2, 1200, 3, 3, 0, 0, 0, '[[1,1450]]', 12], 'sz2': [1000, 5],
              'pl': [5, 1180, 0, 5, 5, 1180, 10, 0, 1180, 9, True, True, 5, 1, True]}
        if u != wu: bad.append(f'puan / küme / sezon / yerleştirme {u}')
        # bulut: çok maç oynamış taraf kazanır · başka cihazda sonuçlanmış bekleyen maç silinir · buluttan gelen 2 saatlik bekleyen maç = yenilgi, yenisi bekler
        cl = RU.evaluate("""() => { const J = o => JSON.parse(JSON.stringify(o)), out = [];
            let C = J(SHOP.prof); C.v = SHOP.prof.v + 5; C.rk.n += 2; C.rk.r = 1300; SHOP.cloud(C); out.push(SHOP.prof.rk.r, SHOP.prof.rk.n);
            SHOP.prof.rk.n += 5; SHOP.prof.rk.r = 1500; SHOP.bump(); C = J(SHOP.prof); C.v = SHOP.prof.v + 5; C.rk.n -= 5; C.rk.r = 900; SHOP.cloud(C); out.push(SHOP.prof.rk.r, SHOP.prof.rk.n);
            SHOP.prof.rk.pend = { i: 'pA', t: progNow(), c: -16 }; SHOP.bump(); C = J(SHOP.prof); C.v = SHOP.prof.v + 5; C.rk.pend = null; C.rk.x = ['pA']; SHOP.cloud(C); out.push(SHOP.prof.rk.pend, SHOP.prof.rk.r);
            C = J(SHOP.prof); C.v = SHOP.prof.v + 5; C.rk.pend = { i: 'pB', t: progNow() - 7200e3, c: -16 }; const n0 = SHOP.prof.rk.n; SHOP.cloud(C); out.push(SHOP.prof.rk.pend, SHOP.prof.rk.r, SHOP.prof.rk.n - n0, SHOP.prof.rk.h[0].i, SHOP.prof.rk.h[0].r);
            C = J(SHOP.prof); C.v = SHOP.prof.v + 5; C.rk.pend = { i: 'pC', t: progNow(), c: -16 }; SHOP.cloud(C); out.push(SHOP.prof.rk.pend && SHOP.prof.rk.pend.i);
            SHOP.prof.rk.pend = null; SHOP.bump(); return out; }""")
        if cl != [1300, 7, 1500, 12, None, 1500, None, 1474, 1, 'pB', 'a', 'pC']: bad.append(f'bulut birleştirme (rk) {cl}')
        # bekleyen maç kalmışken sayfa kapanır → yeniden açılışta yenilgi (−16 − 10) + bildirim
        RU.evaluate("() => { const R = rkData(); R.r = 1200; R.q = 0; SHOP.save(); rkPendSet({ id: 'pendT1', a: [1000, 1000] }, 0); }")
        RU.reload(); RU.wait_for_timeout(300)
        rl = [until(RU, "() => [...document.querySelectorAll('#toasts .toast')].some(t => t.textContent.includes('Yarıda bıraktığın dereceli maç yenilgi sayıldı (−26 RP)'))", 20)]
        if RU.is_visible('#accOv'): RU.click('#accGuest'); RU.wait_for_timeout(200)
        rl.append(RU.evaluate("() => { const R = rkData(); return [R.pend, R.r, R.h[0].i, R.h[0].r, R.h[0].c, R.x[0]]; }"))
        if rl != [True, [None, 1174, 'pendT1', 'a', -26, 'pendT1']]: bad.append(f'yeniden yüklemede bekleyen maç yenilgi sayılmadı {rl}')
        # maçta (tek cihazda taklit): admin güçleri kapalı, üst çubukta DERECELİ, çıkış iki kez onay → yenilgi
        mt = RU.evaluate("""() => { const A = ['vex', 'ignis'], roster = [{ id: 'h', name: 'Derececi', team: 0, agent: 'vex', bot: false, cos: SHOP.cos() }, { id: 'y0', name: 'B', team: 1, agent: 'ignis', bot: true }];
            NET.mode = 'off'; G.myId = 'h'; launchGame(roster, { teamSize: 1, fill: true, diff: 'zor', map: 0, rounds: 20, rkm: { id: 'mT', r: { h: 1174 }, q: { h: 0 }, a: [1174, 1174] } }); cineStop(false); S.phase = 'live'; S.phaseT = 99;
            const out = [rkMine(), rkData().pend && rkData().pend.i, admGameOk()]; admRender(); out.push($('admGameMsg').textContent);
            const seen = []; const o = txt; window.txt = function (s) { seen.push(String(s)); return o.apply(this, arguments); }; UI.board = true; try { render(1/60); } finally { window.txt = o; UI.board = false; }
            out.push(seen.includes('DERECELİ'), seen.includes('SKOR TABLOSU · DERECELİ'));
            togglePause(true); quitToMenu(); rkPauseUi(); out.push(G.running, $('btnQuit').textContent, $('quitSub').textContent);
            quitToMenu(); const R = rkData(); out.push(G.running, R.pend, R.h[0].i, R.h[0].r, R.r); return out; }""")
        if mt != [True, 'mT', False, 'Dereceli maçta admin güçleri kapalı', True, True, True, 'EMİN MİSİN? ÇIK — YENİLGİ SAYILIR', 'Onaylamak için tekrar bas', False, None, 'mT', 'a', 1148]:
            bad.append(f'maçta admin / etiket / çıkış onayı {mt}')
        # DERECELİ sekmesi: kol R1 ile ulaşılır · İngilizce (sekme, lobi bandı, maç sonu paneli, çıkış uyarısı) Türkçe kalmaz
        RU.evaluate(PCON); until(RU, "() => PAD.idx === 0", 20)
        RU.evaluate("() => { uiShow('scr-menu'); progOpen('ms'); }")
        for _ in range(4): ptap(RU, 5)
        k1 = RU.evaluate("() => [PGUI.tab, !!document.querySelector('#pgBody .rkcard'), document.querySelectorAll('#pgBody [data-rkv]').length]")
        RU.evaluate("() => { __pad.connected = false; }")
        if k1 != ['rk', True, 2]: bad.append(f'kol ile DERECELİ sekmesi {k1}')
        en = RU.evaluate("""async () => { setLang('en'); const bad = new Set(), w = () => new Promise(r => setTimeout(r, 90)), scan = root => { const t = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = t.nextNode())) if (/[ÇĞİÖŞÜçğıöşü]/.test(n.data) && !n.parentNode.closest('[data-noi18n]')) bad.add(n.data.trim()); };
            for (const v of ['fr', 'gl']) { RK.v = v; progOpen('rk'); await w(); scan($('scr-prog')); }
            const R = rkData(); R.q = 2; progOpen('rk'); await w(); scan($('scr-prog')); R.q = 0;
            NET.lobby = { players: [{ id: 'h', name: 'X', team: 0, bot: false, cos: SHOP.cos() }], specs: [], cfg: { teamSize: 5, fill: true, diff: 'zor', map: -2, ff: true, mode: 'bomb', ban: true, rounds: 20, rk: 1 }, code: 'ABCDE' };
            uiShow('scr-lobby'); uiRenderLobby(); await w(); scan($('lbRkBar')); scan($('lbRkRow')); const lb = [$('lbRkBar').textContent, getComputedStyle($('scr-lobby').querySelector('h2'), '::after').content];
            NET.lobby = null; uiShow('scr-menu');
            $('end').classList.remove('hidden'); RKE.id = 'zz'; RKE.done = null; RK.last = { i: 'zz', r0: 1150, r1: 1170, q0: 0, q1: 0, c: 20, res: 'w' }; rkEndRender(); await new Promise(r => setTimeout(r, 1300)); scan($('endRk'));
            const end = [$('endRk').textContent.includes('PROMOTED!'), $('rkeN').textContent, $('endRk').textContent.includes('+20 RP')]; rkEndClear(); $('end').classList.add('hidden');
            const t = [$('pgTabs').textContent.includes('RANKED'), tl('YERLEŞTİRME 3/5'), tl('Altın II')]; setLang('tr'); return [[...bad].slice(0, 6), t, lb, end]; }""")
        if en[0] or en[1] != [True, 'PLACEMENT 3/5', 'Gold II'] or 'RANKED MATCH' not in en[2][0] or 'At least 2 players' not in en[2][0] or en[2][1] != '"RANKED"' or en[3] != [True, 'Gold I', True]:
            bad.append(f'İngilizce {en}')
        if bad: fail('DERECELİ: ' + ' · '.join(bad))
        else: ok('DERECELİ: puan hesabı (beklenen 0.5 / 0.76, galibiyet +20, yerleştirmede +36, yenilgi asla artı, galibiyet en az +5), küme sınırları (Demir I … NOVA), yeni sezonda 1400 → 1200 + 3 yerleştirme + eski en yüksek saklandı, 5 yerleştirme → Altın I rozeti + 2 başarım · bulutta çok maçlı taraf kazandı, başka cihazda sonuçlanan bekleyen maç silindi, eski bekleyen maç yenilgi · yeniden yüklemede yarıda kalan maç yenilgi (−26 RP, bildirim) · maçta admin güçleri kapalı, DERECELİ etiketi, çıkış iki kez onay → yenilgi · kol R1 ile sekme · İngilizcede Türkçe kalmadı')
    except Exception as e: fail('DERECELİ: ' + str(e)[:300])
    report_errs(errs, 'dereceli')
    ctx.close()
    # telefonda: DERECELİ sekmesi sığar (iki görünüm), maç sonu paneli sığar
    errs = []
    ctx = b.new_context(viewport={'width': 844, 'height': 390}, has_touch=True, is_mobile=True)
    PT = page(ctx, 'DERECE-TEL', errs, 'DereceTel'); PT.goto(URL + '?touch=1'); PT.wait_for_timeout(700)
    try:
        if PT.is_visible('#accOv'): PT.click('#accGuest'); PT.wait_for_timeout(200)
        PT.evaluate("() => { const R = rkData(); R.q = 0; R.r = 1185; R.w = 4; R.l = 2; R.pk = 1200; R.hs = [[1, 1320]]; for (let k = 0; k < 10; k++) R.h.push({ i: 'x' + k, d: Date.now(), r: 'wlwakwlwwl'[k], c: 15 - k * 3, a: 1100, pl: 0 }); SHOP.save(); }")
        PT.tap('#btnProg'); PT.wait_for_timeout(250); PT.tap('#pgTabs button[data-tab="rk"]'); PT.wait_for_timeout(250)
        FIT = "() => { const b = $('pgBack').getBoundingClientRect(), tb = $('pgTabs').getBoundingClientRect(); return b.bottom <= innerHeight + 1 && b.top > 0 && tb.top >= 0 && document.documentElement.scrollWidth <= innerWidth; }"
        r = [PT.evaluate("() => PGUI.tab"), PT.evaluate(FIT)]
        if SHOTS: PT.screenshot(path=SHOTS + '/rk_tab_phone.png')
        PT.tap('#pgBody [data-rkv="gl"]'); PT.wait_for_timeout(150); r.append(PT.evaluate("() => RK.v")); r.append(PT.evaluate(FIT))
        r.append(PT.evaluate("""async () => { uiShow(null); $('end').classList.remove('hidden'); $('endTitle').textContent = 'ZAFER'; $('endScore').textContent = '13 — 9';
            RKE.id = 'zz'; RKE.done = null; RK.last = { i: 'zz', r0: 1185, r1: 1150, q0: 0, q1: 0, c: -35, res: 'l' }; rkEndRender(); await new Promise(r => setTimeout(r, 1300));
            const e = $('endRk').getBoundingClientRect(); return e.width <= innerWidth && e.height < 140 && $('endRk').textContent.includes('KÜME DÜŞTÜN'); }"""))
        if SHOTS: PT.screenshot(path=SHOTS + '/rk_end_phone.png')
        if r != ['rk', True, 'gl', True, True]: fail(f'DERECELİ telefonda sığmıyor {r}')
        else: ok('telefon: DERECELİ sekmesi (ARKADAŞLAR / GENEL) sığıyor, dokunmayla görünüm değişiyor, maç sonu KÜME DÜŞTÜN paneli sığıyor')
    except Exception as e: fail('DERECELİ telefonda: ' + str(e)[:300])
    report_errs(errs, 'dereceli telefonda')
    ctx.close()

    # ---------- 5) çok oyunculu ----------
    errs = []
    ctx = b.new_context(viewport={'width': 560, 'height': 340}, permissions=['microphone'])
    H = page(ctx, 'HOST', errs, 'HostKontrol'); C = page(ctx, 'İSTEMCİ', errs, 'MisafirKontrol')
    try:
        H.evaluate("() => { const p = SHOP.prof; p.kf.push('k04'); p.kfx = 'k04'; p.cs.push('c26'); p.csk = 'c26'; SHOP.save(); }")
        C.evaluate("() => { const p = SHOP.prof; p.kf.push('k11'); p.kfx = 'k11'; p.ws.push('w37'); p.wsk = 'w37'; p.cs.push('c27'); p.csk = 'c27'; SHOP.save(); }")
        H.click('#btnPlay'); H.click('#btnHost')
        if not until(H, "() => UI.screen==='scr-lobby' && (document.getElementById('lbCode').textContent||'').replace(/-/g,'').length>=5", 60): fail('oda açılamadı')
        code = H.inner_text('#lbCode')
        C.click('#btnPlay'); C.click('#btnJoin'); C.fill('#inCode', code); C.click('#btnConnect')
        if not until(C, "() => UI.screen==='scr-lobby'", 80): fail('istemci odaya katılamadı: ' + C.inner_text('#joinStatus')[:200])
        H.select_option('#lbSize', '1'); H.select_option('#lbRounds', '10'); H.wait_for_timeout(600);
        if not until(C, "() => $('lbRounds').value === '10' && $('lbRounds').disabled && $('lbCfgText').textContent.includes('Raunt: 10')", 20): fail('raunt sayısı lobide istemciye gitmedi')
        H.click('#btnLobbyStart')
        until(C, "() => UI.screen==='scr-select'", 60)
        C.click('.agent[data-id="vex"]'); C.wait_for_timeout(200); C.click('#btnLock')
        H.click('.agent[data-id="mist"]'); H.wait_for_timeout(200); H.click('#btnLock')
        if not until(C, "() => !!(G.running && S && S.pmap.h)", 80): fail('çok oyunculu maç istemcide başlamadı')
        elif C.evaluate("() => [MATCH_ROUNDS, HALF_ROUNDS]") != [10, 5] or H.evaluate("() => [MATCH_ROUNDS, HALF_ROUNDS]") != [10, 5]: fail('raunt sayısı (10) maçta host / istemcide uygulanmadı')
        H.evaluate("() => { S.phase='live'; S.phaseT=200; }"); C.evaluate("() => { if (UI.pauseOpen) togglePause(false); }")
        H.wait_for_timeout(800)
        x0 = H.evaluate("() => [S.pmap.p1.x, S.pmap.p1.y]")
        C.keyboard.down('KeyW'); C.wait_for_timeout(900); C.keyboard.up('KeyW'); C.wait_for_timeout(600)
        x1 = H.evaluate("() => [S.pmap.p1.x, S.pmap.p1.y]")
        if abs(x1[0] - x0[0]) + abs(x1[1] - x0[1]) < 20: fail('host, istemcinin hareketini görmüyor')
        cp = C.evaluate("() => [S.pmap[G.myId].x, S.pmap[G.myId].y]")
        if abs(cp[0] - x1[0]) + abs(cp[1] - x1[1]) > 120: fail(f'istemci konumu host\'ta farklı: {cp} vs {x1}')
        bid = 'h'
        H.evaluate("(id) => { const q=S.pmap[id]; q.hp=37; q.credits=1234; }", bid); H.wait_for_timeout(700)
        if C.evaluate("(id) => [S.pmap[id].hp, S.pmap[id].credits]", bid) != [37, 1234]: fail('istemci host\'taki değişikliği almadı (snapshot)')
        C.keyboard.press('Enter'); C.wait_for_timeout(250); C.keyboard.type('selam'); C.keyboard.press('Enter'); C.wait_for_timeout(900)
        if 'selam' not in H.evaluate("() => JSON.stringify(UIS.chat)"): fail('sohbet mesajı host\'a gitmedi')
        C.evaluate("async () => { try { AU.ctx && AU.ctx.resume(); } catch(e){} return await VC.ensureMic(); }")
        H.evaluate("() => { window.__vp=0; const o=VC.play.bind(VC); VC.play=(id,d)=>{ window.__vp++; o(id,d); }; const h=S.pmap.h, c=S.pmap.p1; setPos(c, h.x+40, h.y); }")
        C.keyboard.down('KeyV'); C.wait_for_timeout(1800); C.keyboard.up('KeyV')
        if not H.evaluate("() => window.__vp > 0"): fail('sesli sohbet paketi host\'a ulaşmadı')
        cz = [H.evaluate("() => [S.pmap.p1.kfx, S.pmap.p1.wsk, S.pmap.p1.csk]"), C.evaluate("() => [S.pmap.h.kfx, S.pmap.h.csk]")]
        if cz != [['k11', 'w37', 'c27'], ['k04', 'c26']]: fail(f'kozmetikler (skin / öldürme efekti) odada eşitlenmedi {cz}')
        H.evaluate("() => damage(S.pmap.p1, 999, S.pmap.h, 'vandal')")
        if not until(C, "() => KFXA.some(f => f.id === G.myId && f.k === 'k04')", 20): fail('istemci kendisini öldürenin öldürme efektini görmedi')
        ok('çok oyunculu: oda, katılma, maç, hareket, snapshot, sohbet, ses, skin ve öldürme efekti eşitlemesi')
    except Exception as e: fail('çok oyunculu: ' + str(e)[:300])
    report_errs(errs, 'çok oyunculu')
    ctx.close()

    # ---------- 5b) çok oyunculu PARKUR: aynı harita, raunt geçişi, barikat eşitlemesi ----------
    errs = []
    ctx = b.new_context(viewport={'width': 560, 'height': 340})
    H = page(ctx, 'PK-HOST', errs, 'PkHost'); C = page(ctx, 'PK-İSTEMCİ', errs, 'PkMisafir')
    GH = "() => { let h=0; for (let i=0;i<grid.length;i++) h=(h*31+grid[i])|0; return [PKMAP && PKMAP.round, MW, MH, h]; }"
    try:
        H.click('#btnPlay'); H.click('#btnHost')
        if not until(H, "() => UI.screen==='scr-lobby' && (document.getElementById('lbCode').textContent||'').replace(/-/g,'').length>=5", 60): fail('PARKUR odası açılamadı')
        code = H.inner_text('#lbCode')
        C.click('#btnPlay'); C.click('#btnJoin'); C.fill('#inCode', code); C.click('#btnConnect')
        if not until(C, "() => UI.screen==='scr-lobby'", 80): fail('istemci PARKUR odasına katılamadı')
        H.select_option('#lbMode', 'pk'); H.select_option('#lbSize', '2'); H.wait_for_timeout(600); H.click('#btnLobbyStart')
        if not until(C, "() => !!(G.running && S && PKMAP && S.pmap.h)", 80): fail('PARKUR istemcide başlamadı')
        H.evaluate("() => { cineStop(false); S.phase='live'; S.phaseT=200; S.pk.t0=S.time; }"); C.evaluate("() => { cineStop(false); if (UI.pauseOpen) togglePause(false); }")
        H.wait_for_timeout(600)
        if H.evaluate(GH) != C.evaluate(GH): fail(f'PARKUR: host ve istemcinin haritası farklı {H.evaluate(GH)} / {C.evaluate(GH)}')
        x0 = H.evaluate("() => S.pmap.p1.x")
        C.evaluate("() => { LOOK.yaw = 0; }"); C.keyboard.down('KeyW'); C.wait_for_timeout(900); C.keyboard.up('KeyW'); C.wait_for_timeout(500)
        if H.evaluate("() => S.pmap.p1.x") - x0 < 40: fail('PARKUR: host istemcinin koşusunu görmüyor')
        H.evaluate("() => { if (S.pk.bk.length) { S.pk.bk[0]=0; pkBroken[PKMAP.brk[0]]=1; } }"); H.wait_for_timeout(700)
        if C.evaluate("() => !PKMAP.brk.length || pkBroken[PKMAP.brk[0]] === 1") is not True: fail('PARKUR: kırılan barikat istemciye gitmedi')
        H.evaluate("() => { pkEndRound(S.pmap.h, 'fin'); S.phaseT = 0.05; }")
        if not until(C, "() => PKMAP && PKMAP.round === 2 && S.round === 2", 60): fail('PARKUR: istemci 2. raunt haritasına geçmedi')
        elif H.evaluate(GH) != C.evaluate(GH): fail('PARKUR: 2. rauntta host ve istemcinin haritası farklı')
        elif C.evaluate("() => S.pmap.h.pkW") != 1: fail('PARKUR: raunt galibiyeti istemciye gitmedi')
        else: ok('çok oyunculu PARKUR: aynı harita, koşu, barikat, raunt geçişi')
    except Exception as e: fail('çok oyunculu PARKUR: ' + str(e)[:300])
    report_errs(errs, 'çok oyunculu parkur')
    ctx.close()

    # ---------- 5c) çok oyunculu maç kuralları: harita oylaması, ajan yasaklama, oyuncu atma, teslim oylaması, uzatma eşitlemesi ----------
    errs = []
    ctx = b.new_context(viewport={'width': 760, 'height': 460})
    H = page(ctx, 'KURAL-HOST', errs, 'KuralHost'); C = page(ctx, 'KURAL-İST1', errs, 'KuralMisafir'); D = page(ctx, 'KURAL-İST2', errs, 'KuralUcuncu'); E = page(ctx, 'KURAL-İST3', errs, 'KuralDorduncu')
    try:
        bad = []
        H.click('#btnPlay'); H.click('#btnHost')
        if not until(H, "() => UI.screen==='scr-lobby' && (document.getElementById('lbCode').textContent||'').replace(/-/g,'').length>=5", 60): raise Exception('oda açılamadı')
        code = H.inner_text('#lbCode')
        C.click('#btnPlay'); C.click('#btnJoin'); C.fill('#inCode', code); C.click('#btnConnect')
        if not until(C, "() => UI.screen==='scr-lobby'", 80): raise Exception('1. istemci katılamadı')
        # HARİTA OYLAMASI (2 kişilik oda): kartlar herkeste, sayılar canlı, en çok oy alan harita oynanır
        H.select_option('#lbMap', '-2')
        if not until(C, "() => !$('lbVote').classList.contains('hidden') && $('lbVoteG').children.length === MAPS.length", 20): bad.append('istemcide harita oylaması kartları görünmüyor')
        if C.evaluate("() => padList($('scr-lobby')).filter(e => e.classList.contains('mvc')).length") != H.evaluate("() => openMaps().length"): bad.append('oyun kolu harita kartlarına ulaşamıyor')
        C.click('#lbVoteG .mvc[data-m="3"]'); H.click('#lbVoteG .mvc[data-m="7"]')
        until(C, "() => mvCounts(NET.lobby)[7] === 1", 20); H.click('#lbVoteG .mvc[data-m="3"]')
        mv1 = until(C, "() => mvCounts(NET.lobby)[3] === 2 && mvCounts(NET.lobby)[7] === 0 && $('lbVoteG').children[3].querySelector('.mvk').textContent === '2 OY' && $('lbVoteG').children[3].classList.contains('mine')", 20)
        tie = H.evaluate("() => { const L = { players: [{ id: 'a' }, { id: 'b' }, { id: 'c' }], mv: { a: 1, b: 2, x: 2 } }, s = new Set(); for (let i = 0; i < 60; i++) s.add(mapVotePick(L)); const e = new Set(); for (let i = 0; i < 200; i++) e.add(mapVotePick({ players: [], mv: {} })); return [[...s].sort(), e.size]; }")
        if not mv1: bad.append('harita oyları canlı güncellenmedi: ' + str(C.evaluate("() => mvCounts(NET.lobby)")))
        if tie != [[1, 2], H.evaluate("() => openMaps().length")]: bad.append(f'oy eşitliği / oy yoksa rastgele harita {tie}')
        D.click('#btnPlay'); D.click('#btnJoin'); D.fill('#inCode', code); D.click('#btnConnect')
        if not until(D, "() => UI.screen==='scr-lobby' && mvCounts(NET.lobby)[3] === 2", 80): raise Exception('2. istemci katılamadı / oyları görmüyor')
        E.click('#btnPlay'); E.click('#btnJoin'); E.fill('#inCode', code); E.click('#btnConnect')
        if not until(E, "() => UI.screen==='scr-lobby' && NET.lobby.players.length === 4", 80): raise Exception('3. istemci katılamadı')
        # 1. ve 3. istemci host'un takımına (atma + teslim testi için: 3 insan), 2. istemci rakip; AJAN YASAKLAMA açık
        H.evaluate("() => { NET.lobby.players.find(p => p.id === 'p1').team = 0; NET.lobby.players.find(p => p.id === 'p2').team = 1; NET.lobby.players.find(p => p.id === 'p3').team = 0; broadcastLobby(); }")
        H.check('#lbBan'); H.select_option('#lbSize', '3'); H.wait_for_timeout(500)
        if not C.evaluate("() => NET.lobby.cfg.ban === true && $('lbBan').checked && $('lbBan').disabled"): bad.append('istemci ajan yasaklama ayarını görmüyor')
        H.click('#btnLobbyStart')
        if not until(D, "() => UI.screen==='scr-select' && NET.sel && NET.sel.ph === 'ban'", 40): raise Exception('yasaklama evresi istemcide başlamadı')
        H.evaluate("() => { NET.sel.remain = 60; }") # dört tarayıcıda dört tıklama yavaş makinede 12 saniyeyi aşabilir (herkes kilitleyince evre yine hemen biter)
        # AJAN YASAKLAMA: takım 0'ın üç insanı vex, takım 1 ignis · yasaklılar seçilemez · nesne alanı ('constructor') ajan sayılmaz
        pv = [D.evaluate("() => padList($('scr-select')).filter(e => e.classList.contains('agent')).length")]
        D.evaluate("() => { netSend(NET.conn, { t: 'ban', agent: 'constructor' }); netSend(NET.conn, { t: 'ban', agent: 'toString' }); }"); D.wait_for_timeout(400)
        evil = [H.evaluate("() => NET.sel.bv.p2 === undefined")]
        H.click('.agent[data-id="vex"]'); C.click('.agent[data-id="vex"]'); E.click('.agent[data-id="vex"]'); D.click('.agent[data-id="ignis"]')
        until(H, "() => NET.sel && NET.sel.bv.p1 === 'vex' && NET.sel.bv.p3 === 'vex' && NET.sel.bv.p2 === 'ignis'", 20)
        bv = C.evaluate("() => document.querySelector('.agent[data-id=\"vex\"] .bc').textContent")
        H.click('#btnLock'); C.click('#btnLock'); D.click('#btnLock'); E.click('#btnLock')
        if not until(D, "() => NET.sel && NET.sel.ph === 'pick' && NET.sel.bans", 30): raise Exception('yasaklama evresi bitmedi')
        bn = D.evaluate("() => [NET.sel.bans, NET.sel.cfg.map, [...document.querySelectorAll('#selGrid .agent.banned')].map(e => e.dataset.id).sort()]")
        pv.append(D.evaluate("() => padList($('scr-select')).filter(e => e.classList.contains('agent')).length"))
        if pv != [10, 8]: bad.append(f'oyun kolu: yasak evresinde 10, seçimde yasaklılar hariç 8 ajana ulaşmalı {pv}')
        D.evaluate("() => { netSend(NET.conn, { t: 'pick', agent: 'ignis' }); netSend(NET.conn, { t: 'pick', agent: 'constructor' }); netSend(NET.conn, { t: 'pick', agent: '__proto__' }); }"); D.wait_for_timeout(400)
        evil.append(H.evaluate("() => NET.sel.picks.p2 === undefined"))
        if bv != '✕3' or bn[0] != ['vex', 'ignis'] or bn[1] != 3 or bn[2] != ['ignis', 'vex'] or evil != [True, True]: bad.append(f'ajan yasaklama çok oyunculu {bv} {bn} · yasaklı / geçersiz ajan reddi {evil}')
        H.click('.agent[data-id="mist"]'); H.wait_for_timeout(150); H.click('#btnLock')
        C.click('.agent[data-id="chrono"]'); C.wait_for_timeout(150); C.click('#btnLock')
        D.click('.agent[data-id="terra"]'); D.wait_for_timeout(150); D.click('#btnLock')
        E.click('.agent[data-id="pulse"]'); E.wait_for_timeout(150); E.click('#btnLock')
        if not until(D, "() => !!(G.running && S && S.pmap.h)", 80) or not until(E, "() => !!(G.running && S && S.pmap.h)", 80): raise Exception('maç istemcide başlamadı')
        ag = H.evaluate("() => [CUR_MAP, S.players.length, S.players.filter(p => ['vex', 'ignis'].includes(p.agent)).length]")
        if ag != [3, 6, 0] or C.evaluate("() => CUR_MAP") != 3: bad.append(f'oylanan harita oynanmadı / yasaklı ajan alındı {ag}')
        H.evaluate("() => { cineStop(false); S.phase = 'live'; S.phaseT = 200; S.round = 5; }")
        for X in (C, D, E): X.evaluate("() => { cineStop(false); if (UI.pauseOpen) togglePause(false); }")
        H.wait_for_timeout(400)
        # OYUNCU ATMA (CS gibi): host atılamaz · rakip atılamaz (listede yok, istek reddedilir) · 1. istemci takım arkadaşını (3. istemci) oylamaya koyar,
        # seçmenler hedefin takımındaki diğer insanlar (host + 1. istemci) → host EVET (K) → atılır, yerine bot · sonra takımda tek seçmen kalır: atma yok
        H.bring_to_front()
        C.evaluate("() => rulesAct('vkick', { id: 'h' })"); C.evaluate("() => rulesAct('vkick', { id: 'p2' })"); D.evaluate("() => rulesAct('vkick', { id: 'p1' })"); C.wait_for_timeout(500)
        hk = H.evaluate("() => !!S.vote")
        dk = D.evaluate("() => [kickTargets(S.pmap[G.myId]).length, $('pmKick').classList.contains('hidden') || !UI.pauseOpen]")
        C.evaluate("() => togglePause(true)"); C.wait_for_timeout(300)
        kl = C.evaluate("() => [...document.querySelectorAll('#pmKickL button')].map(b => b.dataset.id)")
        C.click('#pmKickL button[data-id="p3"]')
        kv = until(H, "() => S.vote && S.vote.k === 'kick' && !$('voteBox').classList.contains('hidden') && $('voteS').textContent.includes('1/2')", 20)
        kd = H.evaluate("() => [S.vote && S.vote.tgt, S.vote && S.vote.el, $('voteT').textContent]")
        ke = until(E, "() => !!S.vote && myVote() && !myVote().el && S.vote.tgt === G.myId", 20) and D.evaluate("() => !!S.vote && myVote() && !myVote().el") # hedef oy veremez · rakip de
        H.keyboard.press('F1')
        kp = until(H, "() => !S.vote && S.pmap.p3.isBot && S.pmap.p3.ctrl === 'bot' && !NET.conns.p3", 30)
        kc = until(E, "() => UI.screen === 'scr-menu' && NET.mode === 'off' && [...document.querySelectorAll('#toasts .toast')].some(t => t.textContent.includes('oylamasıyla'))", 30)
        C.evaluate("() => togglePause(false)")
        H.evaluate("() => { for (const p of S.players) p._kickT = 0; }"); H.evaluate("() => rulesAct('vkick', { id: 'p1' })"); H.wait_for_timeout(300)
        k1 = [H.evaluate("() => [!!S.vote, kickTargets(S.pmap.h).length, kickVoters(S.pmap.p1).length]"), C.evaluate("() => kickTargets(S.pmap[G.myId]).length")]
        if hk or dk != [0, True] or kl != ['p3'] or not kv or kd[:2] != ['p3', ['h', 'p1']] or not ke or not kp or not kc or k1 != [[False, 0, 1], 0]:
            bad.append(f'oyuncu atma oylaması: host / rakip oylanmamalı {hk} {dk}, liste {kl}, oylama {kv} {kd} hedef/rakip oy veremez {ke}, atıldı {kp}, istemci menüde {kc}, tek seçmenli takımda atma yok {k1}')
        # TESLİM (aynı takımda 2 insan): HAYIR → red · süre dolar → red · EVET → maç biter, iki tarafta da doğru maç sonu
        H.bring_to_front() # oylama kutusu çizim döngüsünde güncellenir (arka plandaki sekmede rAF durur)
        C.keyboard.press('F6'); C.wait_for_timeout(60); C.keyboard.press('F6')
        s1 = until(H, "() => S.vote && S.vote.k === 'sur' && !$('voteBox').classList.contains('hidden')", 20)
        until(C, "() => !!S.vote", 20); s1c = C.evaluate("() => [S.vote && S.vote.el, S.vote && S.vote.y]")
        H.keyboard.press('F2')
        s2 = until(H, "() => !S.vote && S.phase === 'live'", 20) and until(C, "() => !S.vote && S.phase === 'live'", 20)
        H.evaluate("() => { S.surLast = [-99, -99]; }"); until(C, "() => { const s = surState(S.pmap[G.myId]); return !!s && s.ok; }", 60) # anlık görüntü istemciye varsın
        C.evaluate("() => togglePause(true)"); C.wait_for_timeout(300); C.click('#pmSur'); C.wait_for_timeout(100); C.click('#pmSur')
        until(H, "() => !!S.vote", 20); until(C, "() => !!S.vote", 20); H.evaluate("() => { S.vote.end = S.time + 0.4; }")
        s3 = until(H, "() => !S.vote && S.phase === 'live'", 20) and until(C, "() => !S.vote && S.phase === 'live'", 20)
        C.evaluate("() => togglePause(false)")
        H.evaluate("() => { S.surLast = [-99, -99]; }"); until(C, "() => { const s = surState(S.pmap[G.myId]); return !!s && s.ok; }", 60) # anlık görüntü istemciye varsın
        C.keyboard.press('F6'); C.wait_for_timeout(60); C.keyboard.press('F6')
        until(H, "() => !!S.vote", 20); H.keyboard.press('F1')
        C.bring_to_front() # maç sonu ekranı çizim döngüsünde açılır
        s4 = until(C, "() => !$('end').classList.contains('hidden')", 40)
        s4r = [H.evaluate("() => [S.phase, S.matchWinner, S.surr]"), C.evaluate("() => [S.phase, S.matchWinner, S.surr, $('endTitle').textContent, $('endNote').textContent]")]
        if not s1 or s1c != [['h', 'p1'], ['p1']] or not s2 or not s3 or not s4 or s4r != [['over', 1, 0], ['over', 1, 0, 'BOZGUN', 'TAKIMIN TESLİM OLDU']]:
            bad.append(f'çok oyunculu teslim oylaması: başladı {s1} {s1c}, HAYIR {s2}, süre {s3}, maç sonu {s4} {s4r}')
        if bad: fail('çok oyunculu maç kuralları: ' + ' · '.join(bad))
        else: ok('çok oyunculu maç kuralları: harita oylaması (canlı sayılar, en çok oy, eşitlik rastgele), ajan yasaklama (takım oyu, yasaklıyı kimse alamıyor), geçersiz ajan kimliği reddi, oyuncu atma (yalnızca takım arkadaşı, rakip / host atılamaz, hedefin takımı oy verir, çoğunluk, bot devralır, atılan menüye döner, tek seçmenli takımda atma yok), teslim (HAYIR / süre / EVET, iki tarafta maç sonu)')
    except Exception as e: fail('çok oyunculu maç kuralları: ' + str(e)[:300])
    report_errs(errs, 'çok oyunculu maç kuralları')
    ctx.close()
    # uzatma ve taktik mola istemciye anlık görüntüyle gider
    errs = []
    ctx = b.new_context(viewport={'width': 560, 'height': 340})
    H = page(ctx, 'UZATMA-HOST', errs, 'UzHost'); C = page(ctx, 'UZATMA-İST', errs, 'UzMisafir')
    try:
        H.click('#btnPlay'); H.click('#btnHost')
        if not until(H, "() => UI.screen==='scr-lobby' && (document.getElementById('lbCode').textContent||'').replace(/-/g,'').length>=5", 60): raise Exception('oda açılamadı')
        code = H.inner_text('#lbCode')
        C.click('#btnPlay'); C.click('#btnJoin'); C.fill('#inCode', code); C.click('#btnConnect')
        if not until(C, "() => UI.screen==='scr-lobby'", 80): raise Exception('istemci katılamadı')
        H.select_option('#lbSize', '1'); H.wait_for_timeout(500); H.click('#btnLobbyStart')
        until(C, "() => UI.screen==='scr-select'", 60)
        C.click('.agent[data-id="vex"]'); C.wait_for_timeout(200); C.click('#btnLock')
        H.click('.agent[data-id="mist"]'); H.wait_for_timeout(200); H.click('#btnLock')
        if not until(C, "() => !!(G.running && S && S.pmap.h)", 80): raise Exception('maç istemcide başlamadı')
        H.evaluate("() => { cineStop(false); S.round = 20; S.score = [10, 9]; S.phase = 'live'; S.phaseT = 100; }"); C.evaluate("() => { cineStop(false); if (UI.pauseOpen) togglePause(false); }")
        C.keyboard.press('F4'); C.wait_for_timeout(500)
        H.evaluate("() => { endRound(1, 'elim'); S.phaseT = 0.05; }")
        until(H, "() => S.round === 21", 20)
        sy = until(C, "() => S.round === 21 && S.ot === 1 && S.phase === 'buy' && S.tmoOn && S.tmoOn[0] === 1 && S.tmo[1] === 1 && S.pmap[G.myId].credits === 5000", 40)
        C.bring_to_front()
        cs = C.evaluate("() => { UIS.banner = null; const seen = []; const o = txt; window.txt = function (s) { seen.push(String(s)); return o.apply(this, arguments); }; try { render(1/60); } finally { window.txt = o; } return [S.swapped, S.phaseT > 40, seen.filter(t => t.includes('UZATMA') || t.includes('MOLA'))]; }")
        hs = H.evaluate("() => S.swapped")
        if not sy or cs[0] != hs or not cs[1] or 'UZATMA 1/6' not in cs[2] or '⏸ TAKTİK MOLA — SALDIRANLAR' not in cs[2] and '⏸ TAKTİK MOLA — SAVUNANLAR' not in cs[2]:
            fail(f'uzatma / taktik mola istemciye gitmedi: {sy} {cs} host taraf {hs}')
        else: ok('çok oyunculu: istemcinin taktik mola isteği host\'ta işlendi; uzatma (raunt, taraf, ¤5000) ve mola bandı istemcide görünüyor')
    except Exception as e: fail('çok oyunculu uzatma: ' + str(e)[:300])
    report_errs(errs, 'çok oyunculu uzatma')
    ctx.close()

    # ---------- 5d) çok oyunculu iletişim: kart / unvan eşitlemesi, takıma özel ping ve telsiz, sprey (herkes görür, raunt başında silinir) ----------
    errs = []
    ch = b.new_context(viewport={'width': 760, 'height': 460}); cc = b.new_context(viewport={'width': 760, 'height': 460})
    try:
        bad = []
        H = page(ch, 'İLT-HOST', errs, 'IltHost'); C = page(cc, 'İLT-İSTEMCİ', errs, 'IltMisafir')
        C.evaluate("() => { profSel('c', 'c4'); profSel('t', 'kaptan'); profSel('s', 'heart'); }")
        H.click('#btnPlay'); H.click('#btnHost')
        if not until(H, "() => UI.screen==='scr-lobby' && (document.getElementById('lbCode').textContent||'').replace(/-/g,'').length>=5", 60): raise Exception('oda açılamadı')
        code = H.inner_text('#lbCode')
        C.click('#btnPlay'); C.click('#btnJoin'); C.fill('#inCode', code); C.click('#btnConnect')
        if not until(C, "() => UI.screen==='scr-lobby'", 80): raise Exception('istemci katılamadı')
        lb = until(H, "() => [...document.querySelectorAll('#scr-lobby .slot.pslot')].some(d => d.dataset.tl === 'kaptan' && d.textContent.includes('Kaptan') && d.style.getPropertyValue('--pc').includes('data:image'))", 40)
        lbc = until(C, "() => [...document.querySelectorAll('#scr-lobby .slot.pslot')].filter(d => d.querySelector('.ptl')).length === 2", 40)
        H.evaluate("() => { NET.lobby.players.find(p => p.id === 'p1').team = 0; broadcastLobby(); }")
        H.select_option('#lbSize', '1'); H.wait_for_timeout(500); H.click('#btnLobbyStart')
        until(C, "() => UI.screen==='scr-select'", 60)
        C.click('.agent[data-id="vex"]'); C.wait_for_timeout(200); C.click('#btnLock')
        H.click('.agent[data-id="mist"]'); H.wait_for_timeout(200); H.click('#btnLock')
        if not until(C, "() => !!(G.running && S && S.pmap.h)", 80): raise Exception('maç istemcide başlamadı')
        H.evaluate("() => { cineStop(false); S.phase = 'live'; S.phaseT = 200; for (const p of S.players) if (p.isBot) { p.ctrl = 'remote'; p.ai = null; } }") # botlar durur (ateş etmez)
        C.evaluate("() => { cineStop(false); if (UI.pauseOpen) togglePause(false); }")
        H.wait_for_timeout(500)
        cz = [H.evaluate("() => { const q = S.pmap.p1; return [q.pcd, q.ptl, q.psp]; }"), C.evaluate("() => { const q = S.pmap[G.myId], h = S.pmap.h; return [q.ptl, h.ptl]; }")]
        sb = H.evaluate("() => { UI.board = true; const seen = []; const o = txt; window.txt = function (s) { seen.push(String(s)); return o.apply(this, arguments); }; try { render(1/60); } finally { window.txt = o; UI.board = false; } return seen.includes('Kaptan'); }")
        if not lb or not lbc or cz != [['c4', 'kaptan', 'heart'], ['kaptan', 'yeni']] or not sb: bad.append(f'kart / unvan eşitlemesi: lobi {lb} {lbc}, maçta {cz}, skor tablosu {sb}')
        # aynı takım: istemcinin pingini host görür, host'unkini istemci görür; istemcinin telsizi host'un takım sohbetinde
        C.evaluate("() => { COMM.pings.clear(); LOOK.pitch = -0.25; }"); H.evaluate("() => { COMM.pings.clear(); LOOK.pitch = -0.25; }")
        C.keyboard.press('KeyZ')
        pa = until(H, "() => COMM.pings.has('p1')", 20) and until(C, "() => COMM.pings.has('p1')", 20)
        H.keyboard.press('KeyZ')
        pb = until(C, "() => COMM.pings.has('h') && COMM.pings.get('h').n === 'IltHost'", 20)
        C.evaluate("() => doRadio(4)")
        ra = until(H, "() => UIS.chat.some(c => c.id === 'p1' && c.r === 5 && c.m === 'Düşman görüldü!')", 20)
        # rakip takım: host'un pingi ve telsizi istemciye gitmez (host kendisi görür)
        H.evaluate("() => { S.pmap.p1.team = 1; }")
        until(C, "() => S.pmap[G.myId].team === 1", 20)
        C.evaluate("() => { COMM.pings.clear(); UIS.chat.length = 0; }")
        H.evaluate("() => { const me = S.pmap.h; me._pq = []; me._rq = []; COMM.pings.clear(); CUI.pingT = 0; doPing(); doRadio(6); }")
        H.wait_for_timeout(900)
        hid = [C.evaluate("() => [COMM.pings.has('h'), UIS.chat.some(c => c.id === 'h')]"), H.evaluate("() => [COMM.pings.has('h'), UIS.chat.some(c => c.id === 'h' && c.r === 7)]")]
        H.evaluate("() => { S.pmap.p1.team = 0; }")
        if not pa or not pb or not ra or hid != [[False, False], [True, True]]: bad.append(f'takıma özel ping / telsiz: istemci→host {pa}, host→istemci {pb}, telsiz {ra}, rakip takım (istemci, host) {hid}')
        # SPREY: host'unki istemcide (olay + anlık görüntü), istemcinin isteği host'ta; raunt başına 1; yeni rauntta silinir
        FIND = """() => { const me = S.pmap[G.myId]; let ok = false;
            for (let i = 0; i < 500 && !ok; i++) { if (i) { const x = me.x + rand(-700, 700), y = me.y + rand(-700, 700); if (circleHits(x, y, PR + 2)) continue; me.x = x; me.y = y; me.vx = me.vy = 0; }
              for (let k = 0; k < 16 && !ok; k++) { const a = k * Math.PI / 8; if (sprayAim(me, a, 0)) { LOOK.yaw = a; LOOK.pitch = 0; ok = true; } } }
            return ok; }"""
        f1 = H.evaluate(FIND); H.keyboard.press('KeyT')
        s1 = until(C, "() => (S.sprays || []).some(s => s.id === 'h' && s.s === 'gg')", 20)
        f2 = C.evaluate(FIND); C.wait_for_timeout(500); C.keyboard.press('KeyT')
        s2 = until(H, "() => (S.sprays || []).some(s => s.id === 'p1' && s.s === 'heart')", 20) and until(C, "() => (S.sprays || []).length === 2", 20)
        H.keyboard.press('KeyT'); H.wait_for_timeout(300)
        s3 = H.evaluate("() => S.sprays.filter(s => s.id === 'h').length")
        H.evaluate("() => { endRound(0, 'elim'); S.phaseT = 0.05; }")
        s4 = until(C, "() => S.round >= 2 && !(S.sprays || []).length", 40)
        if not f1 or not f2 or not s1 or not s2 or s3 != 1 or not s4: bad.append(f'sprey: duvar {f1} {f2}, host→istemci {s1}, istemci→host {s2}, raunt başına 1 ({s3}), yeni rauntta silindi {s4}')
        if bad: fail('çok oyunculu iletişim: ' + ' · '.join(bad))
        else: ok('çok oyunculu iletişim: kart / unvan / sprey lobide, maçta ve skor tablosunda eşit · ping ve telsiz yalnızca takıma (rakip takım görmez) · sprey herkese, raunt başına 1, yeni rauntta silinir')
    except Exception as e: fail('çok oyunculu iletişim: ' + str(e)[:300])
    report_errs(errs, 'çok oyunculu iletişim')
    ch.close(); cc.close()

    # ---------- 5e) İZLEYİCİ + istemcide KILLCAM: lobide oyuncu ↔ izleyici, maç sürerken izleyici katılır (kadroya / takımlara girmez), anlık görüntü,
    #      takip / serbest kamera (klavye, dokunmatik, kol), eylemleri host'ta reddedilir, sohbet herkese, skor tablosunda sayı, maç sonu LOBİYE DÖN, en fazla 6 ----------
    errs = []
    ch = b.new_context(viewport={'width': 760, 'height': 460}); cc = b.new_context(viewport={'width': 760, 'height': 460})
    cv = b.new_context(viewport={'width': 844, 'height': 390}, has_touch=True, is_mobile=True)
    SEEN = "() => { const seen = []; const o = txt; window.txt = function (s) { seen.push(String(s)); return o.apply(this, arguments); }; UI.board = true; try { render(1/60); } finally { window.txt = o; UI.board = false; } return seen.includes('👁 1 İZLEYİCİ'); }"
    VIS = "() => [...document.querySelectorAll('#touch .tb')].filter(e => getComputedStyle(e).display !== 'none').map(e => e.id).sort().join(',')"
    try:
        bad = []
        H = page(ch, 'İZL-HOST', errs, 'IzHost'); C = page(cc, 'İZL-İSTEMCİ', errs, 'IzMisafir')
        V = page(cv, 'İZLEYİCİ', errs, 'Izleyen', init=PADMOCK); V.goto(URL + '?touch=1'); V.wait_for_timeout(700)
        if V.is_visible('#accOv'): V.click('#accGuest'); V.wait_for_timeout(200)
        H.click('#btnPlay'); H.click('#btnHost')
        if not until(H, "() => UI.screen==='scr-lobby' && (document.getElementById('lbCode').textContent||'').replace(/-/g,'').length>=5", 60): raise Exception('oda açılamadı')
        code = H.inner_text('#lbCode')
        C.click('#btnPlay'); C.click('#btnJoin'); C.fill('#inCode', code); C.click('#btnConnect')
        if not until(C, "() => UI.screen==='scr-lobby'", 80): raise Exception('istemci katılamadı')
        # lobide: istemci İZLEYİCİ OL → oyuncu yuvası boşalır → OYUNCU OL → geri döner
        C.click('#lbSpecBtn')
        l1 = until(H, "() => NET.lobby.specs.length === 1 && NET.lobby.players.length === 1 && NET.conns.p1._spec && document.querySelectorAll('#lbSpec .spc').length === 1", 20) and until(C, "() => NET.spec && $('lbSpecBtn').textContent.includes('OYUNCU') && $('lbTeam0').textContent.indexOf('IzMisafir') < 0 && $('lbTeam1').textContent.indexOf('IzMisafir') < 0", 20)
        C.click('#lbSpecBtn')
        l2 = until(H, "() => NET.lobby.specs.length === 0 && NET.lobby.players.length === 2 && !NET.conns.p1._spec", 20) and until(C, "() => !NET.spec && $('lbSpecBtn').textContent.includes('İZLEYİCİ')", 20)
        if not l1 or not l2: bad.append(f'lobide oyuncu ↔ izleyici geçişi {l1} {l2}')
        H.evaluate("() => { NET.lobby.players.find(p => p.id === 'p1').team = 1; broadcastLobby(); }")
        H.select_option('#lbSize', '2'); H.wait_for_timeout(500); H.click('#btnLobbyStart')
        until(C, "() => UI.screen==='scr-select'", 60)
        C.click('.agent[data-id="vex"]'); C.wait_for_timeout(200); C.click('#btnLock')
        H.click('.agent[data-id="mist"]'); H.wait_for_timeout(200); H.click('#btnLock')
        if not until(C, "() => !!(G.running && S && S.pmap.h)", 80): raise Exception('maç istemcide başlamadı')
        H.evaluate("() => { cineStop(false); S.phase = 'live'; S.phaseT = 200; for (const p of S.players) if (p.isBot) { p.ctrl = 'remote'; p.ai = null; } }") # botlar durur
        C.evaluate("() => { cineStop(false); if (UI.pauseOpen) togglePause(false); }")
        # maç sürerken: oyuncu olarak katılınamaz, izleyici olarak katılınır
        pj = H.evaluate("() => { let why = ''; const c = { open: true, send(m) { if (m && m.t === 'deny') why = m.why; }, close() { this.open = false; } }; hostRecv(c, { t: 'hello', name: 'Gec' }); return [why.includes('izleyici'), NET.lobby.players.length, !c._pid]; }")
        V.click('#btnPlay'); V.click('#btnJoin'); V.fill('#inCode', code); V.click('#btnConnectSpec')
        j = until(V, "() => G.running && S && NET.spec && !S.pmap[G.myId] && S.players.length === 4", 80)
        hj = H.evaluate("() => [NET.lobby.specs.map(s => s.id), S.players.length, !!S.pmap.p2, NET.lobby.players.length, S.players.filter(p => p.team === 0).length, S.players.filter(p => p.team === 1).length]")
        H.evaluate("() => { S.pmap.h.hp = 42; }")
        V.bring_to_front()
        sn = until(V, "() => S.pmap.h.hp === 42 && S.specN === 1", 30) and V.evaluate("() => [document.body.classList.contains('spec'), !!viewer() && viewer().id === G.spec]")
        if pj != [True, 2, True] or not j or hj != [['p2'], 4, False, 2, 2, 2] or sn != [True, True]: bad.append(f'maç sürerken katılma: oyuncu reddi {pj}, izleyici {j} {hj}, anlık görüntü {sn}')
        # takip: E / Q, dokunmatik ◀ ▶ · serbest kamera: F, W ile uçar, kamera serbest kamerada · dokunmatik düğmeler yalnızca izleyiciye göre
        V.wait_for_timeout(400)
        f0 = V.evaluate("() => G.spec"); vis0 = V.evaluate(VIS)
        V.keyboard.press('KeyE'); V.wait_for_timeout(120); f1 = V.evaluate("() => G.spec")
        V.keyboard.press('KeyQ'); V.wait_for_timeout(120); f2 = V.evaluate("() => G.spec")
        V.tap('#tbSpNext'); V.wait_for_timeout(150); f3 = V.evaluate("() => [G.spec, viewer().id, viewer().team]")
        V.keyboard.press('KeyF'); V.wait_for_timeout(200)
        c0 = V.evaluate("() => [SPEC.free, SPEC.cam.x, SPEC.cam.y]"); vis1 = V.evaluate(VIS)
        V.keyboard.down('KeyW'); V.wait_for_timeout(700); V.keyboard.up('KeyW'); V.wait_for_timeout(150)
        c1 = V.evaluate("() => [SPEC.free, Math.round(Math.hypot(SPEC.cam.x - %f, SPEC.cam.y - %f)), Math.round(Math.hypot(GLX.cam[0] - SPEC.cam.x, GLX.cam[2] - SPEC.cam.y)), viewer().fc]" % (c0[1], c0[2]))
        V.tap('#tbSpFree'); V.wait_for_timeout(150); c2 = V.evaluate("() => [SPEC.free, !!G.spec]")
        V.evaluate(PCON); until(V, "() => PAD.idx === 0", 20)
        g0 = V.evaluate("() => G.spec"); ptap(V, 5); g1 = V.evaluate("() => G.spec"); ptap(V, 3); g2 = V.evaluate("() => SPEC.free"); ptap(V, 3); g3 = V.evaluate("() => SPEC.free")
        V.evaluate("() => { __pad.connected = false; }")
        exp_vis0 = 'tbBoard,tbChat,tbFull,tbPause,tbSpFree,tbSpNext,tbSpPrev'
        if not f0 or f1 == f0 or f2 != f0 or f3[0] == f2 or f3[0] != f3[1] or not c0[0] or not c1[0] or c1[1] < 150 or c1[2] > 1 or not c1[3] or c2 != [False, True] or vis0 != exp_vis0:
            bad.append(f'takip / serbest kamera: E/Q {f0} {f1} {f2}, ▶ {f3}, F {c0} uçuş {c1}, takibe dön {c2}, butonlar {vis0} / {vis1}')
        if ',tbSpDn,' not in ',' + vis1 + ',' or ',tbSpUp,' not in ',' + vis1 + ',' or 'tbFire' in vis1: bad.append(f'serbest kamerada ▲ ▼ yok / ateş var {vis1}')
        if g1 == g0 or g2 is not True or g3 is not False: bad.append(f'kol: R1 sonraki {g0} {g1}, △ serbest kamera {g2} {g3}')
        # izleyicinin eylemleri host'ta reddedilir (ping, mola, oy, satın alma, sprey, girdi ile ateş) · sohbet herkese gider
        V.evaluate("""() => { for (const d of [{ t: 'act', a: 'ping', ang: 0, pt: -0.2 }, { t: 'act', a: 'tmo' }, { t: 'act', a: 'vsur' }, { t: 'act', a: 'vote', y: 1 }, { t: 'act', a: 'buy', it: 'vandal' }, { t: 'act', a: 'spray', ang: 0, pt: 0 },
            { t: 'act', a: 'radio', i: 1 }, { t: 'in', x: 300, y: 300, ang: 0, fire: true, fp: 7, pv: 99 }, { t: 'mvote', m: 2 }]) netSend(NET.conn, d); chatSend('selam izleyiciden'); }""")
        H.wait_for_timeout(900)
        rj = H.evaluate("() => [S.players.length, !!S.pmap.p2, COMM.pings.size, S.tmoQ.join(','), !!S.vote, (S.sprays || []).length, UIS.chat.filter(c => !c.sp).length, UIS.chat.some(c => c.sp && c.id === 'p2' && c.m === 'selam izleyiciden')]")
        cch = until(C, "() => UIS.chat.some(c => c.sp && c.m === 'selam izleyiciden')", 20)
        H.bring_to_front(); sbh = H.evaluate(SEEN); C.bring_to_front(); sbc = C.evaluate(SEEN)
        if rj != [4, False, 0, '0,0', False, 0, 0, True] or not cch or not sbh or not sbc: bad.append(f'izleyici eylemleri reddedilmedi / sohbet / skor tablosu sayısı: {rj} {cch} {sbh} {sbc}')
        # KILLCAM istemcide: host istemciyi öldürür → istemci host'un (anlık görüntülerden kaydedilen) gözünden tekrar · izleyicide tekrar yok
        C.wait_for_timeout(1500)
        H.evaluate("() => damage(S.pmap.p1, 999, S.pmap.h, 'vandal')")
        kc = until(C, "() => KC.on && KC.killer === 'h'", 30) and C.evaluate("() => { const h = S.pmap.h; return [Math.round(Math.hypot(KC.view.x - h.x, KC.view.y - h.y)), Math.round(Math.hypot(GLX.cam[0] - KC.view.x, GLX.cam[2] - KC.view.y))]; }")
        kv = V.evaluate("() => KC.on || !!KC.pend")
        if not kc or kc[0] > 40 or kc[1] > 1 or kv: bad.append(f'istemcide killcam {kc}, izleyicide olmamalı {kv}')
        # maç sonu: izleyicide tarafsız sonuç (gems yok) → host LOBİYE DÖN → herkes aynı odanın lobisinde, izleyici hâlâ izleyici
        H.evaluate("() => surrenderMatch(0)")
        V.bring_to_front()
        e1 = until(V, "() => !$('end').classList.contains('hidden')", 40) and V.evaluate("() => [$('endTitle').textContent, $('endNote').textContent, $('endGems').textContent.includes('gems kazanmaz'), !$('endWait').classList.contains('hidden'), $('btnEndLobby').classList.contains('hidden')]")
        H.bring_to_front(); until(H, "() => !$('end').classList.contains('hidden')", 40); H.click('#btnEndLobby')
        e2 = until(V, "() => UI.screen === 'scr-lobby' && !G.running && NET.spec && NET.mode === 'client' && $('lbWaitT').textContent.includes('İzleyicisin')", 30) and until(C, "() => UI.screen === 'scr-lobby' && !G.running && !NET.spec", 30)
        e3 = H.evaluate("() => [UI.screen, NET.lobby.inGame, NET.lobby.players.map(p => p.id).join(','), NET.lobby.specs.map(s => s.id).join(','), $('lbNet').textContent.includes('İzleyici: 1/6')]")
        if e1 != ['MAÇ BİTTİ', 'TAKIM 2 KAZANDI', True, True, True] or not e2 or e3 != ['scr-lobby', False, 'h,p1', 'p2', True]: bad.append(f'maç sonu / lobiye dönüş: izleyici {e1}, lobide {e2}, host {e3}')
        # en fazla 6 izleyici (sahte bağlantılarla)
        cap = H.evaluate("""() => { const fk = []; let deny = 0; for (let i = 0; i < 6; i++) { const c = { open: true, peer: 'x' + i, send(m) { if (m && m.t === 'deny') deny++; }, close() { this.open = false; } }; hostRecv(c, { t: 'hello', name: 'S' + i, spec: 1 }); fk.push(c); }
            const n = NET.lobby.specs.length; for (const c of fk) if (c._pid) hostDrop(c); return [n, deny, NET.lobby.specs.length]; }""")
        if cap != [6, 1, 1]: bad.append(f'izleyici sınırı (6) {cap}')
        if bad: fail('İZLEYİCİ: ' + ' · '.join(bad))
        else: ok('İZLEYİCİ: lobide oyuncu ↔ izleyici, maç sürerken izleyici katıldı (oyuncu katılamadı), kadroda / takımlarda yok, anlık görüntü alıyor, takip (E / Q, ▶, R1) ve serbest kamera (F, W ile uçuş, △, TAKİP ET), eylemleri host\'ta reddedildi, sohbet herkese, skor tablosunda izleyici sayısı, en fazla 6 · istemcide killcam (host\'un gözü) · maç sonu tarafsız sonuç, LOBİYE DÖN ile herkes lobide')
    except Exception as e: fail('İZLEYİCİ: ' + str(e)[:300])
    report_errs(errs, 'izleyici')
    ch.close(); cc.close(); cv.close()

    # ---------- 5f) çok oyunculu DEATHMATCH: lobide tek liste, host ve istemci rakip, öldürme eşitlenir, istemcide killcam + yeniden doğuş,
    #      maç sürerken izleyici katılır, öldürme sınırında maç biter, sıralama host / istemci / izleyicide aynı ----------
    errs = []
    ch = b.new_context(viewport={'width': 760, 'height': 460}); cc = b.new_context(viewport={'width': 760, 'height': 460}); cv = b.new_context(viewport={'width': 760, 'height': 460})
    try:
        bad = []
        H = page(ch, 'DM-HOST', errs, 'DmHost'); C = page(cc, 'DM-İSTEMCİ', errs, 'DmMisafir'); V = page(cv, 'DM-İZLEYİCİ', errs, 'DmIzleyen')
        H.click('#btnPlay'); H.click('#btnHost')
        if not until(H, "() => UI.screen==='scr-lobby' && (document.getElementById('lbCode').textContent||'').replace(/-/g,'').length>=5", 60): raise Exception('oda açılamadı')
        code = H.inner_text('#lbCode')
        C.click('#btnPlay'); C.click('#btnJoin'); C.fill('#inCode', code); C.click('#btnConnect')
        if not until(C, "() => UI.screen==='scr-lobby'", 80): raise Exception('istemci katılamadı')
        H.select_option('#lbMode', 'dm'); H.select_option('#lbSize', '2'); H.wait_for_timeout(700)
        lb = C.evaluate("() => [$('lbMode').value, $('scr-lobby').classList.contains('lbdm'), $('lbCfgText').textContent.includes('DEATHMATCH'), document.querySelectorAll('#lbTeam0 .slot').length, document.querySelectorAll('#lbTeam1 .slot').length, $('lbSize').selectedOptions[0].textContent]")
        lh = H.evaluate("() => [document.querySelectorAll('#lbTeam0 .sw').length, getComputedStyle($('lbBanRow')).display, getComputedStyle($('lbFF').parentNode).display]")
        if lb != ['dm', True, True, 4, 0, '4 oyuncu'] or lh != [0, 'none', 'none']: bad.append(f'lobi (tek liste, oyuncu sayısı) {lb} {lh}')
        H.click('#btnLobbyStart')
        if not until(C, "() => !!(G.running && S && S.pmap.h && S.arena && S.arena.m === 'dm')", 80): raise Exception('deathmatch istemcide başlamadı')
        cid = C.evaluate("() => G.myId")
        tm = [H.evaluate("() => S.players.map(p => p.id + ':' + p.team).join(' ')"), C.evaluate("() => S.players.map(p => p.id + ':' + p.team).join(' ')")]
        H.evaluate("() => { cineStop(false); S.phase = 'live'; S.phaseT = 300; for (const p of S.players) { p.prot = 0; if (p.isBot) { p.ctrl = 'remote'; p.ai = null; } } }") # botlar durur
        C.evaluate("() => { cineStop(false); if (UI.pauseOpen) togglePause(false); }")
        H.wait_for_timeout(500)
        # host istemciyi (mermi yolu) vurur: rakip
        en = H.evaluate("""(id) => { const h = S.pmap.h, c = S.pmap[id]; const L = mapSpots(); let s = null;
            for (const q of L) if (!circleHits(q.x + 200, q.y, PR) && losClear(q.x, q.y, q.x + 200, q.y, true, 64, 64) && !S.players.some(o => o !== h && o !== c && Math.abs(o.y - q.y) < 40 && o.x > q.x - 20 && o.x < q.x + 220)) { s = q; break; }
            setPos(h, s.x, s.y); setPos(c, s.x + 200, s.y); const v0 = c.hp + c.armor;
            const r = traceBullet(h.x, h.y, 0, 3000, h.team, h, 'vandal', WEAPONS.vandal, null, Math.atan2(40 - 64, 200), eyeOf(h), ffOn()); return [!!r.hit, v0 - c.hp - c.armor > 0]; }""", cid)
        ce = C.evaluate("() => [S.pmap[G.myId].team !== S.pmap.h.team, perspTeam(S.pmap[G.myId], null) === S.pmap[G.myId].team]")
        if len(set(tm)) != 1 or len(set(x.split(':')[1] for x in tm[0].split())) != 4 or en != [True, True] or ce != [True, True]: bad.append(f'takımlar / host ↔ istemci rakip {tm} {en} {ce}')
        # öldürme: host'ta sayılır, istemciye gider; istemcide killcam, sonra koruma ile yeniden doğuş
        H.evaluate("(id) => damage(S.pmap[id], 999, S.pmap.h, 'vandal')", cid)
        C.bring_to_front()
        k1 = [until(C, "() => S.pmap.h.kills === 1 && !S.pmap[G.myId].alive", 20), until(C, "() => KC.on", 16, 200), until(C, "() => S.pmap[G.myId].alive", 24)]
        k1.append(C.evaluate("() => [S.pmap[G.myId].deaths, S.pmap[G.myId].prot > S.time]"))
        if k1 != [True, True, True, [1, True]]: bad.append(f'öldürme eşitleme / killcam / yeniden doğuş {k1}')
        # maç sürerken izleyici katılır: kadroya girmez, sıralamayla gezinir, takip edilen dışında herkes rakip renginde
        V.click('#btnPlay'); V.click('#btnJoin'); V.fill('#inCode', code); V.click('#btnConnectSpec')
        V.bring_to_front()
        vj = until(V, "() => G.running && S && NET.spec && !S.pmap[G.myId] && S.players.length === 4 && S.arena && S.arena.m === 'dm'", 80)
        vs = V.evaluate("""() => { const L = specList2(), v = viewer(); const seen = []; const o = txt; window.txt = function (s) { seen.push(String(s)); return o.apply(this, arguments); };
            UI.board = true; try { render(1/60); } finally { window.txt = o; UI.board = false; }
            return [L.length === S.players.filter(p => p.alive).length, perspTeam(null, v) === v.team, perspTeam(null, SPEC.cam) === -1, seen.includes('DEATHMATCH · SIRALAMA'), seen.includes('LİDER')]; }""")
        if not vj or vs != [True, True, True, True, True]: bad.append(f'izleyici {vj} {vs}')
        # öldürme sınırı (2): host bir bot daha öldürür → maç biter; sıralama üç ekranda aynı
        H.bring_to_front()
        H.evaluate("(id) => { const m = S.pmap[id].ms; m.sh = 7; m.hi = 3; }", cid) # istemcinin atışları host'ta sayılır → maç sonu 'mst' ile istemciye (03i)
        H.evaluate("() => { S.arena.kl = 2; const v = S.players.find(p => p.isBot && p.alive); v.prot = 0; damage(v, 999, S.pmap.h, 'vandal'); }")
        ends = []
        for pg in (H, C, V):
            pg.bring_to_front()
            ends.append(until(pg, "() => S.phase === 'over' && G.overShown && !$('end').classList.contains('hidden')", 60))
        RK = "() => [...$('endTable').rows].slice(1).map(r => r.cells[1].textContent.replace(' (sen)', '').replace(' MVP', '')).join(',')"
        rk = [pg.evaluate(RK) for pg in (H, C, V)]
        tt = [pg.evaluate("() => $('endTitle').textContent") for pg in (H, C, V)]
        gm = [H.evaluate("() => $('endGems').textContent"), C.evaluate("() => $('endGems').textContent"), V.evaluate("() => $('endGems').textContent.includes('gems kazanmaz')")]
        if ends != [True, True, True] or len(set(rk)) != 1 or not rk[0].startswith('DmHost') or tt[0] != 'ŞAMPİYON' or not tt[1].endswith('OLDUN') or tt[2] != 'DEATHMATCH BİTTİ' or not gm[0].startswith('+160') or not gm[1].startswith('+30') or not gm[2]:
            bad.append(f'maç sonu: {ends} sıralama {rk} başlık {tt} gems {gm}')
        # İLERLEME: istemci kendi istatistiğini host'tan alır (atış / isabet), XP sırasına göre; host da; izleyici hiçbir şey kazanmaz
        until(C, "() => PGUI.done", 20)
        pc = C.evaluate("() => { const e = SHOP.prof.pg.h[0], me = S.pmap[G.myId], pl = dmRank().indexOf(me) + 1; return [e && e.mo, e && e.de, e && e.sh, e && e.hi, !!e && e.x === 80 + ({ 1: 120, 2: 70, 3: 40 }[pl] || 0) + me.kills * 10, !!e && e.pl === pl, !!PROG.mst, !$('endXp').classList.contains('hidden'), SHOP.prof.pg.x === e.x]; }")
        ph = H.evaluate("() => { const e = SHOP.prof.pg.h[0]; return [e.mo, e.r, e.k, e.pl, e.x, SHOP.prof.pg.t.w]; }")
        pv = V.evaluate("() => [SHOP.prof.pg.h.length, SHOP.prof.pg.x, $('endXp').classList.contains('hidden')]")
        if pc != ['dm', 1, 7, 3, True, True, True, True, True] or ph != ['dm', 'w', 2, 1, 220, 1] or pv != [0, 0, True]: bad.append(f'ilerleme: istemci {pc} host {ph} izleyici {pv}')
        if bad: fail('çok oyunculu DEATHMATCH: ' + ' · '.join(bad))
        else: ok('çok oyunculu DEATHMATCH: lobide tek liste (4 oyuncu), ajan seçimi yok, herkes ayrı takım (host ve istemcide aynı), host ↔ istemci rakip, öldürme eşitlendi, istemcide killcam + korumalı yeniden doğuş · izleyici katıldı (sıralamayla gezinme, takip edilen dışında herkes rakip) · 2 öldürmede maç bitti, sıralama üç ekranda aynı, gems sıraya göre (izleyiciye yok) · XP: istemci kendi istatistiğini (atış / isabet) host\'tan aldı, host 220 XP, izleyici hiçbir şey kazanmadı')
    except Exception as e: fail('çok oyunculu DEATHMATCH: ' + str(e)[:300])
    report_errs(errs, 'çok oyunculu deathmatch')
    ch.close(); cc.close(); cv.close()

    # ---------- 5g) çok oyunculu DERECELİ (3 tarayıcı): host DERECELİ'yi açar (kurallar kilitli, istemcilerde etiket + rozetler), takımlar puana göre
    #      dengelenir, host her insanın puan değişimini gönderir, herkes kendi profiline yazar, maç sonunda ±RP · 2. maç: oylamayla atılan = yenilgi,
    #      host bilerek çıkar = yenilgi, kalan istemci yeni host olur, maç sürer, sonucunu kendisi hesaplar (6b) · tek insanlı oda: puansız ----------
    errs = []
    ch = b.new_context(viewport={'width': 960, 'height': 540}); cc = b.new_context(viewport={'width': 960, 'height': 540}); cd = b.new_context(viewport={'width': 760, 'height': 460})
    SETRK = "([r, q]) => { const R = rkData(); R.r = r; R.q = q; R.qt = 5; SHOP.save(); }"
    START = "() => { const s = NET.sel; if (s && s.ph === 'ban') banFinish(); const t = NET.sel, free = AGENT_IDS.filter(a => !t.bans.includes(a)); t.players.forEach((p, i) => { t.picks[p.id] = free[i]; t.locks[p.id] = true; }); selBroadcast(); }"
    try:
        bad = []
        H = page(ch, 'DER-HOST', errs, 'DerHost'); C = page(cc, 'DER-İST1', errs, 'DerMisafir'); D = page(cd, 'DER-İST2', errs, 'DerUcuncu')
        H.evaluate(SETRK, [1500, 0]); C.evaluate(SETRK, [900, 0]); D.evaluate(SETRK, [1100, 2])
        H.click('#btnPlay'); H.click('#btnHost')
        if not until(H, "() => UI.screen==='scr-lobby' && (document.getElementById('lbCode').textContent||'').replace(/-/g,'').length>=5", 60): raise Exception('oda açılamadı')
        code = H.inner_text('#lbCode')
        for X in (C, D):
            X.click('#btnPlay'); X.click('#btnJoin'); X.fill('#inCode', code); X.click('#btnConnect')
            if not until(X, "() => UI.screen==='scr-lobby'", 80): raise Exception('istemci katılamadı')
        H.select_option('#lbSize', '1'); H.wait_for_timeout(300)
        H.check('#lbRk')
        lb = until(C, "() => NET.lobby.cfg.rk === 1 && $('lbRk').checked && $('lbRk').disabled && !$('lbRkBar').classList.contains('hidden') && $('scr-lobby').classList.contains('lbrk') && $('lbRounds').value === '20' && $('lbBan').checked && $('lbDiff').value === 'zor' && $('lbMap').value === '-2' && document.querySelectorAll('#scr-lobby .slot img.rkb').length === 2", 40)
        lh = H.evaluate("() => [$('lbRounds').disabled, $('lbBan').disabled, $('lbDiff').disabled, $('lbFill').disabled, getComputedStyle($('lbRkRow')).display !== 'none', $('lbRkBar').textContent.includes('En az 2')]")
        if SHOTS: C.bring_to_front(); C.wait_for_timeout(200); C.screenshot(path=SHOTS + '/rk_lobby_desktop.png')
        if not lb or lh != [True, True, True, True, True, False]: bad.append(f'lobi: istemci DERECELİ\'yi görmüyor / kurallar kilitli değil {lb} {lh}')
        # 1. MAÇ: puana göre yılan sırası → host (1500) tek, iki istemci (1100 + 900) karşı takımda
        H.click('#btnLobbyStart')
        if not until(H, "() => !!NET.sel && NET.sel.ph === 'ban'", 40): raise Exception('dereceli maç ajan yasaklama evresiyle başlamadı')
        H.evaluate(START)
        if not until(D, "() => !!(G.running && S && S.pmap.h)", 80): raise Exception('dereceli maç istemcide başlamadı')
        cid, did = C.evaluate("() => G.myId"), D.evaluate("() => G.myId")
        m1 = H.evaluate("() => S.cfg.rkm")
        tm = [H.evaluate(f"() => [S.pmap.h.team, S.pmap['{cid}'].team, S.pmap['{did}'].team, MATCH_ROUNDS, (S.cfg.bans || []).length, S.cfg.diff]"), C.evaluate("() => [S.cfg.rkm && S.cfg.rkm.id, rkData().pend && rkData().pend.i, MATCH_ROUNDS]"), D.evaluate("() => rkData().pend && rkData().pend.i")]
        if tm != [[0, 1, 1, 20, 2, 'zor'], [m1['id'], m1['id'], 20], m1['id']] or m1['a'] != [1500, 1000] or H.evaluate("() => rkData().pend && rkData().pend.i") != m1['id']:
            bad.append(f'takım dengeleme / bekleyen maç {tm} {m1}')
        H.evaluate("() => { cineStop(false); S.phase = 'live'; S.phaseT = 200; }")
        for X in (C, D): X.evaluate("() => { cineStop(false); if (UI.pauseOpen) togglePause(false); }")
        C.bring_to_front(); C.wait_for_timeout(400)
        sb = C.evaluate("() => { const seen = []; const o = txt; window.txt = function (s) { seen.push(String(s)); return o.apply(this, arguments); }; UI.board = true; try { render(1/60); } finally { window.txt = o; } return [seen.includes('SKOR TABLOSU · DERECELİ'), seen.includes('DERECELİ'), S.players.filter(p => p.prq === 0).length]; }")
        if SHOTS:
            C.wait_for_timeout(150); C.screenshot(path=SHOTS + '/rk_scoreboard_desktop.png')
            C.set_viewport_size({'width': 844, 'height': 390}); C.wait_for_timeout(400); C.screenshot(path=SHOTS + '/rk_scoreboard_phone_size.png'); C.set_viewport_size({'width': 960, 'height': 540}); C.wait_for_timeout(200)
        C.evaluate("() => { UI.board = false; }")
        if sb != [True, True, 2]: bad.append(f'maçta DERECELİ etiketi / skor tablosunda rozetler {sb}')
        # maç biter: istemcilerin takımı kazanır (D 5, C 2 öldürme) → host −26, C +32, D (yerleştirme, K = 64) +65
        H.evaluate(f"() => {{ S.pmap['{did}'].kills = 5; S.pmap['{cid}'].kills = 2; S.pmap.h.kills = 1; S.score = [4, 11]; S.matchWinner = 1; S.phase = 'over'; S.phaseT = 0; }}")
        ends = []
        for X in (H, C, D):
            X.bring_to_front()
            ends.append(until(X, "() => G.overShown && !$('end').classList.contains('hidden') && /[+−]\\d+ RP/.test($('endRk').textContent)", 60))
        res = [X.evaluate("() => { const R = rkData(); return [R.r, R.q, R.n, R.w, R.l, R.pend, R.h[0] && R.h[0].c, R.h[0] && R.h[0].r]; }") for X in (H, C, D)]
        et = [X.evaluate("() => $('endRk').textContent") for X in (H, C, D)]
        if SHOTS: C.bring_to_front(); C.wait_for_timeout(1500); C.screenshot(path=SHOTS + '/rk_end_desktop.png')
        if ends != [True] * 3 or res != [[1474, 0, 1, 0, 1, None, -26, 'l'], [932, 0, 1, 1, 0, None, 32, 'w'], [1165, 1, 1, 1, 0, None, 65, 'w']] \
           or '−26 RP' not in et[0] or '+32 RP' not in et[1] or 'YERLEŞTİRME' not in et[2] or '4/5' not in et[2] or '+65 RP' not in et[2]:
            bad.append(f'maç sonu puanlar: ekran {ends}, profiller {res}, panel {et}')
        # LOBİYE DÖN → istemcilerin yeni puanı lobide host'a gider
        H.bring_to_front(); H.click('#btnEndLobby')
        rl = until(H, f"() => UI.screen === 'scr-lobby' && profCosClean(NET.lobby.players.find(p => p.id === '{cid}').cos).rr === 932", 40) and until(C, "() => UI.screen === 'scr-lobby'", 40) and until(D, "() => UI.screen === 'scr-lobby'", 40)
        if not rl: bad.append('lobiye dönüşte yeni puan host\'a gitmedi')
        # 2. MAÇ: D oylamayla atılır (yenilgi) · host bilerek çıkar (onay → yenilgi) · C'de maç iptal, puan değişmez
        H.click('#btnLobbyStart'); until(H, "() => !!NET.sel && NET.sel.ph === 'ban'", 40); H.evaluate(START)
        if not until(D, "() => !!(G.running && S && S.pmap.h && S.cfg.rkm)", 80) or not until(C, "() => !!(G.running && S && S.cfg.rkm)", 80): raise Exception('2. dereceli maç başlamadı')
        H.evaluate("() => { cineStop(false); S.phase = 'live'; S.phaseT = 200; S.round = 5; }")
        for X in (C, D): X.evaluate("() => { cineStop(false); if (UI.pauseOpen) togglePause(false); }")
        H.wait_for_timeout(400)
        c0, d0, h0 = C.evaluate("() => [rkData().r, rkData().n]"), D.evaluate("() => rkData().pend"), H.evaluate("() => rkData().pend")
        # atma oylaması: rakip (host → C) atılamaz, takımında tek seçmen kalan (C → D) atma açamaz — dereceli 1'e 1 kötüye kullanım yok
        H.evaluate(f"() => rulesAct('vkick', {{ id: '{cid}' }})"); C.evaluate(f"() => rulesAct('vkick', {{ id: '{did}' }})"); C.wait_for_timeout(500)
        kv0 = [H.evaluate("() => !!S.vote"), C.evaluate("() => kickTargets(S.pmap[G.myId]).length"), H.evaluate("() => kickTargets(S.pmap.h).length")]
        if kv0 != [False, 0, 0]: bad.append(f'dereceli: rakip / tek seçmenli takımda atma oylaması açıldı {kv0}')
        H.evaluate(f"() => kickByVote('{did}')") # (geçmiş bir oylama gibi) atılan: dereceli yenilgi
        D.bring_to_front()
        kd = until(D, "() => UI.screen === 'scr-menu' && NET.mode === 'off' && rkData().h[0].r === 'k'", 40)
        kr = D.evaluate("() => { const R = rkData(); return [R.pend, R.h[0].c, R.r, R.q, R.l]; }")
        if not kd or kr != [None, d0['c'], 1165 + d0['c'], 0, 1]: bad.append(f'oylamayla atılan dereceli yenilgi almadı {kd} {kr} (bekleyen {d0})')
        H.bring_to_front(); H.evaluate("() => togglePause(true)"); H.wait_for_timeout(200)
        H.click('#btnQuit'); H.wait_for_timeout(250)
        q1 = H.evaluate("() => [G.running, $('btnQuit').textContent, $('quitSub').textContent]")
        H.click('#btnQuit')
        hq = until(H, "() => UI.screen === 'scr-menu' && !G.running", 20)
        hr = H.evaluate("() => { const R = rkData(); return [R.pend, R.h[0].r, R.h[0].c, R.r]; }")
        C.bring_to_front()
        # 6b: host bilerek çıkınca maç bitmez — tek kalan insan C yeni host olur (eski host'un yeri ayrılmaz), sonucu kendisi hesaplar
        cq = until(C, "() => G.running && NET.mode === 'host' && G.mode === 'host' && !MG.hold && S.pmap.h.isBot && NET.rj.left.h === 1 && !!S.cfg.rkm", 60)
        tmc = C.evaluate("() => S.pmap[G.myId].team")
        C.evaluate(f"() => {{ S.score = [{tmc} === 0 ? 11 : 6, {tmc} === 0 ? 6 : 11]; S.matchWinner = {tmc}; S.phase = 'over'; S.phaseT = 0; }}")
        ce = until(C, "() => G.overShown && /[+−]\\d+ RP/.test($('endRk').textContent)", 60)
        cr = C.evaluate("() => { const R = rkData(); return [R.n, R.pend, R.h[0] && R.h[0].r, R.h[0] && R.h[0].c > 0]; }")
        C.evaluate("() => uiBackToMenu()"); C.wait_for_timeout(300)
        cst = C.evaluate("() => [localStorage.getItem('spk_rejoin'), UI.screen, $('rjBan').classList.contains('hidden')]") # istemciyken yazılan (eski host'a dönük) kayıt kalmadı
        if cst != [None, 'scr-menu', True]: bad.append(f'göçle host olan istemcide maç bitince eski MAÇA GERİ DÖN kaydı / bandı kaldı {cst}')
        if q1 != [True, 'EMİN MİSİN? ÇIK — YENİLGİ SAYILIR', 'Onaylamak için tekrar bas'] or not hq or hr != [None, 'a', h0['c'] - 10, 1474 + h0['c'] - 10]:
            bad.append(f'host bilerek çıkınca onay / yenilgi {q1} {hq} {hr} (bekleyen {h0})')
        if not cq or not ce or cr != [c0[1] + 1, None, 'w', True]: bad.append(f'host bilerek çıkınca istemci yeni host olmadı / dereceli sonucu hesaplanmadı {cq} {ce} {cr} önce {c0}')
        # TEK İNSANLI ODA: DERECELİ açık ama puansız oynanır
        H.bring_to_front(); H.click('#btnPlay'); H.click('#btnHost')
        if not until(H, "() => UI.screen==='scr-lobby' && (document.getElementById('lbCode').textContent||'').replace(/-/g,'').length>=5", 60): raise Exception('oda açılamadı (tek kişi)')
        H.select_option('#lbSize', '1'); H.check('#lbRk'); H.wait_for_timeout(300)
        one = [H.evaluate("() => $('lbRkBar').textContent.includes('En az 2 oyuncu gerekli')")]
        if SHOTS:
            H.evaluate("() => $('lbRkRow').scrollIntoView({ block: 'center' })"); H.wait_for_timeout(200); H.screenshot(path=SHOTS + '/rk_lobby_rules_desktop.png')
            H.set_viewport_size({'width': 844, 'height': 390}); H.wait_for_timeout(300); H.evaluate("() => $('lbRkBar').scrollIntoView({ block: 'center' })"); H.wait_for_timeout(200); H.screenshot(path=SHOTS + '/rk_lobby_phone_size.png'); H.set_viewport_size({'width': 960, 'height': 540})
        r0 = H.evaluate("() => [rkData().r, rkData().n]")
        H.click('#btnLobbyStart'); until(H, "() => !!NET.sel", 40); H.evaluate(START)
        until(H, "() => !!(G.running && S)", 60)
        one.append(H.evaluate("() => [S.cfg.rkx, !!S.cfg.rkm, rkData().pend]"))
        H.evaluate("() => { cineStop(false); S.score = [11, 2]; S.matchWinner = 0; S.phase = 'over'; S.phaseT = 0; }")
        one.append(until(H, "() => G.overShown && !$('end').classList.contains('hidden') && $('endRk').textContent.includes('PUANSIZ MAÇ')", 40))
        one.append(H.evaluate("() => [rkData().r, rkData().n]") == r0)
        if one != [True, [1, False, None], True, True]: bad.append(f'tek insanlı oda puansız olmalı {one}')
        if bad: fail('çok oyunculu DERECELİ: ' + ' · '.join(bad))
        else: ok('çok oyunculu DERECELİ: lobide anahtar + kilitli kurallar (20 raunt, yasaklama, zor botlar, harita oylaması), istemcide etiket + rozetler · takımlar puana göre (1500 | 1100 + 900), ajan yasaklama evresi, herkes bekleyen maçı yazdı · maçta etiket + skor tablosunda rozetler · maç sonu host −26, istemci +32, yerleştirmedeki istemci +65 (4/5), ±RP paneli · lobiye dönüşte yeni puan host\'ta · oylamayla atılan yenilgi, host bilerek çıkınca (iki onay) yenilgi, kalan istemci yeni host oldu ve dereceli sonucunu kendisi hesapladı (6b) · tek insanlı odada puansız maç')
    except Exception as e: fail('çok oyunculu DERECELİ: ' + str(e)[:300])
    report_errs(errs, 'çok oyunculu dereceli')
    ch.close(); cc.close(); cd.close()

    # ---------- 5h) MAÇA GERİ DÖN (3 tarayıcı): istemci maçta düşer → host'ta bot devralır + herkese uyarı, yeri ayrılır · aynı tarayıcıda yeni sayfa
    #      (telefon boyutu) → ana menüde MAÇA GERİ DÖN (kolla ✕) → aynı oyuncu / takım / para / K-Ö / host'taki sayaçlar, anlık görüntü, hareket host'ta,
    #      "geri döndü" · sayfa yenilenmeden bağlantı kopunca BAĞLANTI KOPTU ekranı + kendiliğinden dönüş · yabancı / yanlış anahtar / eski maç reddi ·
    #      oylamayla atılan geri dönemez · maç sonu istatistik + XP · lobide ve skor tablosunda gecikme, oda bölgesi ----------
    errs = []
    ch = b.new_context(viewport={'width': 960, 'height': 540}); cc = b.new_context(viewport={'width': 960, 'height': 540}); cd = b.new_context(viewport={'width': 760, 'height': 460})
    try:
        bad = []
        H = page(ch, 'GERİ-HOST', errs, 'GeriHost'); C = page(cc, 'GERİ-İST', errs, 'GeriMisafir'); D = page(cd, 'GERİ-İST2', errs, 'GeriUcuncu')
        H.click('#btnPlay'); H.click('#btnHost')
        if not until(H, "() => UI.screen==='scr-lobby' && (document.getElementById('lbCode').textContent||'').replace(/-/g,'').length>=5", 60): raise Exception('oda açılamadı')
        code = H.inner_text('#lbCode')
        for X in (C, D):
            X.click('#btnPlay'); X.click('#btnJoin'); X.fill('#inCode', code); X.click('#btnConnect')
            if not until(X, "() => UI.screen==='scr-lobby'", 80): raise Exception('istemci katılamadı')
        # lobide gecikme çubukları (host hariç herkes) + oda bölgesi
        lp = until(C, "() => [...document.querySelectorAll('#scr-lobby .slot .png')].filter(e => /^\\d+ ms$/.test(e.textContent)).length === 2 && $('lbNet').textContent.includes('Oda bölgesi') && !!document.querySelector('#lbNet .rgtag')", 40)
        lph = until(H, "() => [...document.querySelectorAll('#scr-lobby .slot .png')].filter(e => /^\\d+ ms$/.test(e.textContent)).length === 2", 20)
        if not lp or not lph: bad.append(f'lobide gecikme / bölge {lp} {lph}')
        if SHOTS: C.bring_to_front(); C.screenshot(path=SHOTS + '/6a_lobi_ping_pc.png')
        cid, did = C.evaluate("() => G.myId"), D.evaluate("() => G.myId")
        H.evaluate(f"() => {{ NET.lobby.players.find(p => p.id === '{cid}').team = 1; NET.lobby.players.find(p => p.id === '{did}').team = 0; broadcastLobby(); }}")
        H.select_option('#lbSize', '2'); H.wait_for_timeout(400); H.click('#btnLobbyStart')
        until(C, "() => UI.screen==='scr-select'", 60)
        for X, a in ((C, 'vex'), (D, 'ignis'), (H, 'mist')): X.click(f'.agent[data-id="{a}"]'); X.wait_for_timeout(150); X.click('#btnLock')
        if not until(C, "() => !!(G.running && S && S.pmap.h)", 80) or not until(D, "() => !!(G.running && S)", 80): raise Exception('maç başlamadı')
        H.evaluate("() => { cineStop(false); S.phase = 'live'; S.phaseT = 200; for (const p of S.players) if (p.isBot) { p.ctrl = 'remote'; p.ai = null; } }")
        for X in (C, D): X.evaluate("() => { cineStop(false); if (UI.pauseOpen) togglePause(false); }")
        rec = until(C, f"() => {{ const r = JSON.parse(localStorage.getItem('spk_rejoin') || 'null'); return !!r && r.id === '{cid}' && r.c === '{code}' && r.m === S.cfg.mid && r.k.length >= 16 && r.e > Date.now(); }}", 20)
        # skor tablosunda gecikme sütunu (insanlarda ms, host'ta HOST)
        C.bring_to_front(); C.wait_for_timeout(2200)
        sb = C.evaluate("() => { const seen = []; const o = txt; window.txt = function (s) { seen.push(String(s)); return o.apply(this, arguments); }; UI.board = true; try { render(1/60); } finally { window.txt = o; UI.board = false; } return [seen.includes('PİNG'), seen.filter(t => /^\\d+ ms$/.test(t)).length, seen.includes('HOST')]; }")
        if not rec or sb[0] is not True or sb[1] < 2 or not sb[2]: bad.append(f'kayıt {rec} / skor tablosunda gecikme {sb}')
        H.evaluate("(id) => { const q = S.pmap[id]; q.credits = 3456; q.kills = 3; q.deaths = 1; q.ms.sh = 11; q.ms.hi = 5; }", cid)
        team0 = H.evaluate(f"() => S.pmap['{cid}'].team")
        # yeri devralan bot yürür ama kimseyi görmez: rakibe rastlayıp öldürürse para / öldürme / atış sayaçları (haklı olarak) artar, aşağıdaki "aynı değerlerle döndü" ölçümü rastgele bozulurdu
        H.evaluate("(id) => { const o = perceive; window.perceive = (p, ai, D, dt) => { if (p.id === id) { ai.visNow = null; return; } o(p, ai, D, dt); }; }", cid)
        D.evaluate("() => { UIS.msgs.length = 0; }")
        # 1) sayfa kapanır → host'ta bot devralır, yer ayrılır, herkese uyarı
        C.close()
        H.bring_to_front()
        t1 = until(H, f"() => S.pmap['{cid}'].isBot && S.pmap['{cid}'].ctrl === 'bot' && !NET.conns['{cid}'] && !!NET.rj.res['{cid}'] && UIS.msgs.some(m => m.text === 'GeriMisafir BAĞLANTISI KOPTU — BOT OYNUYOR')", 80)
        t1d = until(D, "() => UIS.msgs.some(m => m.text === 'GeriMisafir BAĞLANTISI KOPTU — BOT OYNUYOR')", 20)
        if not t1 or not t1d: bad.append(f'kopunca bot + uyarı {t1} {t1d}')
        # yabancı (anahtarsız) / yanlış anahtar / eski maçın anahtarı: reddedilir, ayrılmış yer kimseye verilmez
        st = H.evaluate(f"""() => {{ const R = NET.rj, out = []; for (const h of [{{ t: 'hello', name: 'Yabanci' }}, {{ t: 'hello', name: 'Sahte', rj: {{ m: R.mid, k: 'yanlis', id: '{cid}' }} }}, {{ t: 'hello', name: 'Eski', rj: {{ m: 'eskimac', k: R.tok['{cid}'], id: '{cid}' }} }}]) {{
            let why = '', rj = ''; const c = {{ open: true, send(m) {{ if (m && m.t === 'deny') {{ why = m.why; rj = m.rj || ''; }} }}, close() {{ this.open = false; }} }}; hostRecv(c, h); out.push([rj, !!why, !c._pid]); }}
            return [out, S.pmap['{cid}'].ctrl, !NET.conns['{cid}'], NET.lobby.players.length]; }}""")
        if st != [[['', True, True], ['bad', True, True], ['over', True, True]], 'bot', True, 3]: bad.append(f'yabancı / yanlış anahtar / eski maç reddi {st}')
        # 2) aynı tarayıcıda yeni sayfa (telefon boyutu, oyun kolu): ana menüde MAÇA GERİ DÖN → kolda ✕
        C2 = page(cc, 'GERİ-İST-YENİ', errs, 'GeriMisafir', init=PADMOCK)
        bn = C2.evaluate(f"() => [!$('rjBan').classList.contains('hidden'), $('rjInfo').textContent.includes('{code}'), $('rjInfo').textContent.includes('KLASİK'), $('rjRk').classList.contains('hidden')]")
        C2.set_viewport_size({'width': 844, 'height': 390}); C2.wait_for_timeout(300)
        fit = C2.evaluate("() => { const r = $('btnRejoin').getBoundingClientRect(), q = $('btnPlay').getBoundingClientRect(), s = document.querySelector('#scr-menu .menu-col').getBoundingClientRect(); return [r.top >= 0 && r.bottom <= innerHeight, q.bottom <= innerHeight, s.bottom <= innerHeight + 1, document.documentElement.scrollWidth <= innerWidth]; }")
        if SHOTS: C2.screenshot(path=SHOTS + '/6a_menu_banner_tel.png')
        C2.evaluate(PCON); until(C2, "() => PAD.idx === 0", 20); C2.wait_for_timeout(200)
        ptap(C2, 13); foc = C2.evaluate("() => PAD.foc && PAD.foc.id") # ilk ↓ odağı gösterir: ilk odak MAÇA GERİ DÖN
        ptap(C2, 0)
        rj = until(C2, f"() => G.running && S && G.myId === '{cid}' && S.pmap['{cid}'] && S.pmap['{cid}'].credits === 3456 && !UI.rjOpen", 80)
        rs = C2.evaluate(f"() => {{ const me = S.pmap['{cid}']; return [me.team, me.credits, me.kills, me.deaths, NET.spec, me.ctrl]; }}")
        rh = H.evaluate(f"() => {{ const q = S.pmap['{cid}']; return [q.isBot, q.ctrl, q.name, !!NET.conns['{cid}'], !NET.rj.res['{cid}'], UIS.msgs.some(m => m.text === 'GeriMisafir GERİ DÖNDÜ'), q.ms.sh]; }}")
        if bn != [True, True, True, True] or fit != [True, True, True, True] or foc != 'btnRejoin' or not rj or rs != [team0, 3456, 3, 1, False, 'local'] or rh != [False, 'remote', 'GeriMisafir', True, True, True, 11]:
            bad.append(f'menüden geri dönüş: bant {bn} telefon {fit} kol odak {foc}, döndü {rj} {rs}, host {rh}')
        C2.evaluate("() => { __pad.connected = false; window.dispatchEvent(new Event('gamepaddisconnected')); }")
        C2.set_viewport_size({'width': 960, 'height': 540})
        # geri dönen istemci oynar: girdisi host'ta doğrulanır (hareket), anlık görüntü alır
        C2.bring_to_front(); C2.evaluate("() => { if (UI.pauseOpen) togglePause(false); }"); C2.wait_for_timeout(300)
        x0 = H.evaluate(f"() => [S.pmap['{cid}'].x, S.pmap['{cid}'].y]")
        C2.keyboard.down('KeyW'); C2.wait_for_timeout(900); C2.keyboard.up('KeyW'); C2.wait_for_timeout(500)
        x1 = H.evaluate(f"() => [S.pmap['{cid}'].x, S.pmap['{cid}'].y]")
        H.evaluate("() => { S.pmap.h.hp = 61; }")
        sn = until(C2, "() => S.pmap.h.hp === 61", 20)
        if abs(x1[0] - x0[0]) + abs(x1[1] - x0[1]) < 20 or not sn: bad.append(f'geri dönen istemci hareket etmiyor / anlık görüntü yok {x0} {x1} {sn}')
        # 3) sayfa yenilenmeden bağlantı kopar → BAĞLANTI KOPTU ekranı → kendiliğinden döner
        C2.evaluate("() => NET.conn.close()")
        ov = until(C2, "() => UI.rjOpen && !$('rjOv').classList.contains('hidden') && $('rjOvT').textContent === 'BAĞLANTI KOPTU' && /yeniden bağlanılıyor… \\(\\d\\)/.test($('rjOvS').textContent) && G.running", 20)
        ab = until(C2, f"() => G.running && !RJ.auto && !UI.rjOpen && NET.mode === 'client' && G.myId === '{cid}' && S.pmap['{cid}'].credits === 3456", 80)
        ah = until(H, f"() => !S.pmap['{cid}'].isBot && !!NET.conns['{cid}']", 20)
        if not ov or not ab or not ah: bad.append(f'kendiliğinden yeniden bağlanma: ekran {ov}, döndü {ab}, host {ah}')
        # 4) oylamayla atılan geri dönemez (eski kaydı geri koysa da)
        drec = D.evaluate("() => localStorage.getItem('spk_rejoin')")
        H.evaluate(f"() => kickByVote('{did}')") # (geçmiş bir oylama gibi)
        kd = until(D, "() => UI.screen === 'scr-menu' && NET.mode === 'off' && !localStorage.getItem('spk_rejoin') && $('rjBan').classList.contains('hidden')", 40)
        D.evaluate("(r) => { localStorage.setItem('spk_rejoin', r); rjMenu(); }", drec)
        kb = D.evaluate("() => !$('rjBan').classList.contains('hidden')")
        D.click('#btnRejoin')
        kr = until(D, "() => !localStorage.getItem('spk_rejoin') && [...document.querySelectorAll('#toasts .toast')].some(t => t.textContent.includes('geri dönemezsin')) && UI.screen === 'scr-menu' && !G.running", 60)
        kh = H.evaluate(f"() => [!!NET.rj.ban['{did}'], S.pmap['{did}'].isBot, !NET.conns['{did}']]")
        if not drec or not kd or not kb or not kr or kh != [True, True, True]: bad.append(f'atılan geri dönebildi / ret yok: {bool(drec)} {kd} {kb} {kr} {kh}')
        # 5) maç biter: geri dönen istemci bütün maçın istatistiğini (host'taki sayaçlar) ve XP'yi alır, kayıt silinir
        H.evaluate(f"() => {{ S.score = [3, 11]; S.matchWinner = {team0}; S.phase = 'over'; S.phaseT = 0; }}")
        C2.bring_to_front()
        en = until(C2, "() => G.overShown && !$('end').classList.contains('hidden') && !$('endXp').classList.contains('hidden')", 60)
        ex = C2.evaluate("() => { const e = SHOP.prof.pg.h[0]; return [e && e.k, e && e.sh, e && e.hi, e && e.r, !!e && e.x > 0, $('endTitle').textContent]; }")
        cl = until(C2, "() => !localStorage.getItem('spk_rejoin')", 20)
        if not en or ex != [3, 11, 5, 'w', True, 'ZAFER'] or not cl: bad.append(f'maç sonu istatistik / XP {en} {ex} kayıt silindi {cl}')
        if bad: fail('MAÇA GERİ DÖN: ' + ' · '.join(bad))
        else: ok('MAÇA GERİ DÖN: lobide gecikme + oda bölgesi, skor tablosunda PİNG · sayfa kapanınca host\'ta bot + "bağlantısı koptu" (herkeste), yer ayrıldı · yabancı / yanlış anahtar / eski maç reddedildi · yeni sayfada (telefon boyutu) MAÇA GERİ DÖN bandı, kolla ✕ → aynı oyuncu, takım, para, K/Ö, host\'ta sayaçlar, "geri döndü", hareket + anlık görüntü · bağlantı kopunca BAĞLANTI KOPTU ekranı ve kendiliğinden dönüş · oylamayla atılan dönemedi · maç sonunda istatistik (11 atış) + XP, kayıt silindi')
    except Exception as e: fail('MAÇA GERİ DÖN: ' + str(e)[:300])
    report_errs(errs, 'maça geri dön')
    ch.close(); cc.close(); cd.close()

    # ---------- 5i) DERECELİ + MAÇA GERİ DÖN: istemci dereceli maçta sayfayı kapatır → yeni sayfa açılışta bekleyen maçı yenilgi SAYMAZ (maç sürüyor
    #      olabilir), menüde dereceli uyarılı MAÇA GERİ DÖN → döner → maç sonunda normal dereceli sonucu · süresi geçmiş kayıt açılışta yenilgi ·
    #      süresi geçmemiş kayıt bekler, ✕ VAZGEÇ iki basışla yenilgi ----------
    errs = []
    ch = b.new_context(viewport={'width': 760, 'height': 460}); cc = b.new_context(viewport={'width': 760, 'height': 460})
    try:
        bad = []
        H = page(ch, 'DGERİ-HOST', errs, 'DGeriHost'); C = page(cc, 'DGERİ-İST', errs, 'DGeriMisafir')
        H.evaluate(SETRK, [1200, 0]); C.evaluate(SETRK, [1000, 0])
        H.click('#btnPlay'); H.click('#btnHost')
        if not until(H, "() => UI.screen==='scr-lobby' && (document.getElementById('lbCode').textContent||'').replace(/-/g,'').length>=5", 60): raise Exception('oda açılamadı')
        code = H.inner_text('#lbCode')
        C.click('#btnPlay'); C.click('#btnJoin'); C.fill('#inCode', code); C.click('#btnConnect')
        if not until(C, "() => UI.screen==='scr-lobby'", 80): raise Exception('istemci katılamadı')
        H.select_option('#lbSize', '1'); H.wait_for_timeout(300); H.check('#lbRk'); H.wait_for_timeout(300)
        H.click('#btnLobbyStart'); until(H, "() => !!NET.sel", 40); H.evaluate(START)
        if not until(C, "() => !!(G.running && S && S.cfg.rkm && S.pmap.h)", 80): raise Exception('dereceli maç başlamadı')
        cid, mid = C.evaluate("() => G.myId"), C.evaluate("() => S.cfg.rkm.id")
        H.evaluate("() => { cineStop(false); S.phase = 'live'; S.phaseT = 200; for (const p of S.players) if (p.isBot) { p.ctrl = 'remote'; p.ai = null; } }")
        C.evaluate("() => { cineStop(false); if (UI.pauseOpen) togglePause(false); }")
        rc = until(C, f"() => {{ const r = JSON.parse(localStorage.getItem('spk_rejoin') || 'null'); return !!r && r.rk === '{mid}' && rkData().pend && rkData().pend.i === '{mid}'; }}", 20)
        C.close()
        until(H, f"() => S.pmap['{cid}'].isBot && !!NET.rj.res['{cid}']", 80)
        C2 = page(cc, 'DGERİ-İST-YENİ', errs, 'DGeriMisafir')
        p2 = C2.evaluate(f"() => {{ const R = rkData(); return [R.pend && R.pend.i === '{mid}', R.n, R.l, !$('rjBan').classList.contains('hidden'), !$('rjRk').classList.contains('hidden')]; }}")
        C2.click('#btnRejoin')
        rj = until(C2, f"() => G.running && S && G.myId === '{cid}' && !!S.cfg.rkm && !UI.rjOpen && RK.cur === '{mid}'", 80)
        # yine düşer ve maç o yokken biter (takımı kazanır) → MAÇA GERİ DÖN: host "maç bitti" derken sakladığı dereceli sonucu da gönderir → yarıda bırakma
        # yenilgisi değil, gerçek sonuç (+RP)
        C2.close()
        rs = until(H, f"() => S.pmap['{cid}'].isBot && !!NET.rj.res['{cid}']", 80)
        tm = H.evaluate(f"() => S.pmap['{cid}'].team")
        H.evaluate(f"() => {{ S.pmap['{cid}'].kills = 4; S.score = [{tm} === 0 ? 11 : 4, {tm} === 0 ? 4 : 11]; S.matchWinner = {tm}; S.phase = 'over'; S.phaseT = 0; }}")
        rs = rs and until(H, f"() => !!(NET.rj && NET.rj.rkr && NET.rj.rkr.d['{cid}'])", 60)
        C2 = page(cc, 'DGERİ-İST-3', errs, 'DGeriMisafir')
        b3 = C2.evaluate("() => !$('rjBan').classList.contains('hidden')")
        C2.click('#btnRejoin')
        en = until(C2, "() => !rkData().pend && !localStorage.getItem('spk_rejoin') && [...document.querySelectorAll('#toasts .toast')].some(t => t.textContent.includes('sen yokken bitti'))", 60)
        rr = C2.evaluate(f"() => {{ const R = rkData(); return [R.pend, R.n, R.w, R.l, R.h[0] && R.h[0].r, R.h[0] && R.h[0].c > 0, R.h[0] && R.h[0].i === '{mid}', R.r > 1000]; }}")
        if not rc or p2 != [True, 0, 0, True, True] or not rj or not rs or not b3 or not en or rr != [None, 1, 1, 0, 'w', True, True, True]:
            bad.append(f'dereceli geri dönüş: kayıt {rc}, açılışta {p2}, döndü {rj}, yine düştü / maç bitti {rs}, bant {b3}, sonuç {en} {rr}')
        # hiç dönmeyen: kayıt süresi geçince açılışta yenilgi (−10 bırakma cezasıyla) · süresi geçmemişse bekler, VAZGEÇ (iki basış) yenilgi
        C2.evaluate("() => uiBackToMenu()")
        PEND = """(o) => { const R = rkData(), now = Date.now(), n = R.n; R.pend = { i: o.i, t: now - o.ago, c: -14 }; SHOP.save();
            localStorage.setItem('spk_rejoin', JSON.stringify({ v: 1, c: 'QWERT', h: 'x', m: 'm' + o.i, k: 'k'.repeat(16), id: 'p7', n: 'DGeriMisafir', mo: 'bomb', rk: o.i, t: now - o.ago, e: now + o.left })); return n; }"""
        n0 = C2.evaluate(PEND, {'i': 'eskimac1', 'ago': 46 * 60000, 'left': 10 * 60000}) # n0 aynı adımda (menünün 1 sn'lik denetimi araya girip bekleyeni çözse de sonuç aynı)
        C2.reload(); C2.wait_for_timeout(800)
        ex = C2.evaluate("() => { const R = rkData(); return [R.pend, R.h[0] && R.h[0].i, R.h[0] && R.h[0].r, R.h[0] && R.h[0].c, R.n, localStorage.getItem('spk_rejoin'), $('rjBan').classList.contains('hidden')]; }")
        C2.evaluate(PEND, {'i': 'eskimac2', 'ago': 60000, 'left': 20 * 60000})
        C2.reload(); C2.wait_for_timeout(800)
        hd = C2.evaluate("() => { const R = rkData(); return [R.pend && R.pend.i, !$('rjBan').classList.contains('hidden'), !$('rjRk').classList.contains('hidden')]; }")
        C2.click('#rjForget'); f1 = C2.evaluate("() => [rkData().pend && rkData().pend.i, $('rjForget').textContent]")
        C2.click('#rjForget'); f2 = C2.evaluate("() => { const R = rkData(); return [R.pend, R.h[0].i, R.h[0].r, localStorage.getItem('spk_rejoin'), $('rjBan').classList.contains('hidden')]; }")
        if ex != [None, 'eskimac1', 'a', -24, n0 + 1, None, True] or hd != ['eskimac2', True, True] or f1 != ['eskimac2', 'EMİN MİSİN? YENİLGİ SAYILIR'] or f2 != [None, 'eskimac2', 'a', None, True]:
            bad.append(f'dönmeyen oyuncu: süresi geçmiş {ex}, geçmemiş {hd}, vazgeç {f1} {f2}')
        if bad: fail('DERECELİ geri dönüş: ' + ' · '.join(bad))
        else: ok('DERECELİ geri dönüş: sayfa kapanıp açılınca bekleyen maç yenilgi sayılmadı (maç sürüyor), menüde dereceli uyarılı MAÇA GERİ DÖN, döndü · yine düştü, maç o yokken bitti → MAÇA GERİ DÖN: host\'un sakladığı gerçek sonuç (+RP, galibiyet) uygulandı · dönmeyen: süre geçince açılışta yenilgi (−24), süre geçmeden bekledi, ✕ VAZGEÇ iki basışla yenilgi')
    except Exception as e: fail('DERECELİ geri dönüş: ' + str(e)[:300])
    report_errs(errs, 'dereceli geri dönüş')
    ch.close(); cc.close()

    # ---------- 5j) DEATHMATCH ve PARKUR'da geri dönüş: deathmatch'te sayfa kapanır → yeni sayfadan dönen oyuncu kendi takım kimliğini (herkes ayrı
    #      takım) ve öldürmelerini korur · parkurda 2. rauntta bağlantı kopar → kendiliğinden döner, aynı raunt haritası ----------
    errs = []
    ch = b.new_context(viewport={'width': 760, 'height': 460}); cc = b.new_context(viewport={'width': 760, 'height': 460})
    GH = "() => { let h=0; for (let i=0;i<grid.length;i++) h=(h*31+grid[i])|0; return [PKMAP && PKMAP.round, MW, MH, h]; }"
    try:
        bad = []
        H = page(ch, 'DMGERİ-HOST', errs, 'DmGeriHost'); C = page(cc, 'DMGERİ-İST', errs, 'DmGeriMisafir')
        H.click('#btnPlay'); H.click('#btnHost')
        if not until(H, "() => UI.screen==='scr-lobby' && (document.getElementById('lbCode').textContent||'').replace(/-/g,'').length>=5", 60): raise Exception('oda açılamadı')
        code = H.inner_text('#lbCode')
        C.click('#btnPlay'); C.click('#btnJoin'); C.fill('#inCode', code); C.click('#btnConnect')
        if not until(C, "() => UI.screen==='scr-lobby'", 80): raise Exception('istemci katılamadı')
        H.select_option('#lbMode', 'dm'); H.select_option('#lbSize', '2'); H.wait_for_timeout(500); H.click('#btnLobbyStart')
        if not until(C, "() => !!(G.running && S && S.arena && S.arena.m === 'dm' && S.pmap.h)", 80): raise Exception('deathmatch başlamadı')
        cid = C.evaluate("() => G.myId")
        H.evaluate("(id) => { cineStop(false); S.phase = 'live'; S.phaseT = 300; for (const p of S.players) if (p.isBot) { p.ctrl = 'remote'; p.ai = null; } S.pmap[id].kills = 2; }", cid)
        C.evaluate("() => { cineStop(false); if (UI.pauseOpen) togglePause(false); }")
        until(C, "() => !!localStorage.getItem('spk_rejoin')", 20)
        t0 = H.evaluate(f"() => S.pmap['{cid}'].team")
        C.close()
        dr = until(H, f"() => S.pmap['{cid}'].isBot && !!NET.rj.res['{cid}']", 80)
        C2 = page(cc, 'DMGERİ-İST-YENİ', errs, 'DmGeriMisafir')
        bn = C2.evaluate("() => [!$('rjBan').classList.contains('hidden'), $('rjInfo').textContent.includes('DEATHMATCH')]")
        C2.click('#btnRejoin')
        rj = until(C2, f"() => G.running && S && G.myId === '{cid}' && dmOn() && S.pmap['{cid}'].kills === 2 && !UI.rjOpen", 80)
        dm = C2.evaluate(f"() => [S.pmap['{cid}'].team, new Set(S.players.map(p => p.team)).size === S.players.length, S.pmap['{cid}'].team !== S.pmap.h.team, perspTeam(S.pmap['{cid}'], null) === S.pmap['{cid}'].team]")
        hk = H.evaluate(f"() => [S.pmap['{cid}'].team, S.pmap['{cid}'].isBot, new Set(S.players.map(p => p.team)).size === S.players.length]")
        if not dr or bn != [True, True] or not rj or dm != [t0, True, True, True] or hk != [t0, False, True]: bad.append(f'deathmatch: düştü {dr}, bant {bn}, döndü {rj} {dm}, host {hk}')
        # LOBİYE DÖN → PARKUR: 2. rauntta bağlantı kopar → kendiliğinden döner, aynı raunt haritası
        H.evaluate("() => hostBackToLobby()")
        until(C2, "() => UI.screen === 'scr-lobby' && !G.running", 30)
        H.select_option('#lbMode', 'pk'); H.wait_for_timeout(400); H.click('#btnLobbyStart')
        if not until(C2, "() => !!(G.running && S && PKMAP && S.cfg.mode === 'pk' && S.pmap.h)", 80): raise Exception('parkur başlamadı')
        H.evaluate("() => { cineStop(false); S.phase = 'live'; S.phaseT = 200; S.pk.t0 = S.time; pkEndRound(S.pmap.h, 'fin'); S.phaseT = 0.05; }")
        C2.evaluate("() => { cineStop(false); if (UI.pauseOpen) togglePause(false); }")
        r2 = until(C2, "() => PKMAP && PKMAP.round === 2 && S.round === 2", 60)
        C2.evaluate("() => NET.conn.close()")
        ov = until(C2, "() => UI.rjOpen && (!!RJ.auto || !!MG.cl) && $('rjOvT').textContent === 'BAĞLANTI KOPTU'", 20) # 6b: önce ardıl / eski host denenir (göç farkındalıklı yeniden bağlanma)
        pb = until(C2, f"() => G.running && !RJ.auto && !UI.rjOpen && G.myId === '{cid}' && PKMAP && PKMAP.round === 2 && S.round === 2", 80)
        same = H.evaluate(GH) == C2.evaluate(GH)
        ph = until(H, f"() => !S.pmap['{cid}'].isBot && !!NET.conns['{cid}']", 20)
        if not r2 or not ov or not pb or not same or not ph: bad.append(f'parkur: 2. raunt {r2}, ekran {ov}, döndü {pb}, aynı harita {same}, host {ph}')
        # host çöker ('bye' gidemez), istemcinin ardıl listesi yok (ör. eski sürüm host; göç 5k–5m'de): istemci ~1 dk dener, oda hiç bulunamazsa maç bitti
        H.evaluate("() => { window.mgSendList = () => { }; MG.sc = []; broadcast({ t: 'mgl', l: [], h: 'h' }); }"); C2.wait_for_timeout(400)
        if C2.evaluate("() => MG.sc.length") != 0: bad.append('ardıl listesi boşaltılamadı')
        H.evaluate("() => { window.hostByeMsg = () => ({ t: 'yok' }); }"); H.close()
        hg = until(C2, "() => UI.rjOpen && !!RJ.auto && RJ.auto.nf >= 3", 120)
        C2.evaluate("() => { if (RJ.auto) RJ.auto.t0 -= 61000; }") # 1 dakikayı bekleme
        hg2 = until(C2, "() => UI.screen === 'scr-menu' && !G.running && !RJ.auto && !localStorage.getItem('spk_rejoin') && [...document.querySelectorAll('#toasts .toast')].some(t => t.textContent.includes('Host oyundan ayrıldı'))", 60)
        if not hg or not hg2: bad.append(f'host çöktü: denemeler {hg}, maç bitti {hg2}')
        if bad: fail('DEATHMATCH / PARKUR geri dönüş: ' + ' · '.join(bad))
        else: ok('DEATHMATCH / PARKUR geri dönüş: deathmatch\'te yeni sayfadan dönen oyuncu kendi takım kimliğini ve öldürmelerini korudu (herkes ayrı takım) · parkurda 2. rauntta bağlantı koptu, kendiliğinden döndü, aynı raunt haritası · host çökünce oda bulunamadı → maç bitti, kayıt silindi')
    except Exception as e: fail('DEATHMATCH / PARKUR geri dönüş: ' + str(e)[:300])
    report_errs(errs, 'deathmatch / parkur geri dönüş')
    ch.close(); cc.close()

    # ---------- 5k) HOST GÖÇÜ (4 tarayıcı: host + 2 istemci + izleyici, dereceli klasik): ardıl sırası (en düşük gecikme, eşitlikte katılma sırası,
    #      birinci titreşmez) · ardıl listesi herkeste, yedek yalnızca ardıllarda · kendi bağlantısı kopan ardıl host OLMAZ (6a BAĞLANTI KOPTU, sonra eski
    #      host'a döner) · host sayfası ÇÖKER (bye yok) → ardıl yeni host, diğer istemci + izleyici bağlanır (~3-6 sn), aynı raunt / skor / para / K-Ö /
    #      sayaç / süre, botlar hareket eder, istemcinin girdisi kabul edilir, herkese "… YENİ HOST OLDU", eski host'un yeri bot (ayrılmış) · eski host sayfayı
    #      açar → MAÇA GERİ DÖN → yeni host'a istemci olarak döner · maç sonu: herkeste dereceli ±RP, XP, istatistik (eski host'un saydığı atışlar dahil) ----------
    errs = []
    ch = b.new_context(viewport={'width': 760, 'height': 460}); cc = b.new_context(viewport={'width': 760, 'height': 460})
    cd = b.new_context(viewport={'width': 760, 'height': 460}); ce = b.new_context(viewport={'width': 760, 'height': 460})
    LIVE = "() => { cineStop(false); if (UI.pauseOpen) togglePause(false); }"
    MSTART = "() => { const s = NET.sel; if (s && s.ph === 'ban') banFinish(); const t = NET.sel, free = AGENT_IDS.filter(a => !(t.bans || []).includes(a)); t.players.forEach((p, i) => { t.picks[p.id] = free[i]; t.locks[p.id] = true; }); selBroadcast(); }"
    def mg_room(H, players, spec=None, size='2', mode=None):
        H.click('#btnPlay'); H.click('#btnHost')
        if not until(H, "() => UI.screen==='scr-lobby' && (document.getElementById('lbCode').textContent||'').replace(/-/g,'').length>=5", 60): raise Exception('oda açılamadı')
        code = H.inner_text('#lbCode')
        for X in players:
            X.click('#btnPlay'); X.click('#btnJoin'); X.fill('#inCode', code); X.click('#btnConnect')
            if not until(X, "() => UI.screen==='scr-lobby'", 80): raise Exception('istemci katılamadı')
        if spec:
            spec.click('#btnPlay'); spec.click('#btnJoin'); spec.fill('#inCode', code); spec.click('#btnConnectSpec')
            if not until(spec, "() => UI.screen==='scr-lobby' && NET.spec", 80): raise Exception('izleyici katılamadı')
        if mode: H.select_option('#lbMode', mode)
        H.select_option('#lbSize', size); H.wait_for_timeout(500)
        return code
    try:
        bad = []
        H = page(ch, 'GÖÇ-HOST', errs, 'GocHost'); C = page(cc, 'GÖÇ-İST1', errs, 'GocBir'); D = page(cd, 'GÖÇ-İST2', errs, 'GocIki'); E = page(ce, 'GÖÇ-İZLEYİCİ', errs, 'GocIzle')
        od = H.evaluate("""() => { const o = (c, t) => mgOrder(c, t).map(x => x.id).join(','); return [o([{ id: 'a', rtt: 90, jn: 1 }, { id: 'b', rtt: 30, jn: 2 }, { id: 'c', rtt: 31, jn: 3 }], ''),
            o([{ id: 'a', rtt: 0, jn: 1 }, { id: 'b', rtt: 140, jn: 2 }], ''), o([{ id: 'a', rtt: 60, jn: 1 }, { id: 'b', rtt: 20, jn: 2 }], 'a'), o([{ id: 'a', rtt: 200, jn: 1 }, { id: 'b', rtt: 25, jn: 2 }], 'a')]; }""")
        if od != ['b,c,a', 'b,a', 'a,b', 'b,a']: bad.append(f'ardıl sırası (gecikme, katılma sırası, titreşmeme) {od}')
        H.evaluate(SETRK, [1200, 0]); C.evaluate(SETRK, [1100, 0]); D.evaluate(SETRK, [1000, 0])
        code = mg_room(H, (C, D), spec=E, size='2')
        H.check('#lbRk'); H.wait_for_timeout(300)
        H.click('#btnLobbyStart'); until(H, "() => !!NET.sel", 40); H.evaluate(MSTART)
        if not until(C, "() => !!(G.running && S && S.cfg.rkm && S.pmap.h)", 80) or not until(D, "() => !!(G.running && S)", 80) or not until(E, "() => !!(G.running && S && NET.spec)", 80): raise Exception('dereceli maç başlamadı')
        cid, did = C.evaluate("() => G.myId"), D.evaluate("() => G.myId")
        mid = H.evaluate("() => S.cfg.rkm.id")
        H.evaluate("() => { cineStop(false); S.phase = 'live'; S.phaseT = 150; S.round = 6; S.score = [3, 2]; for (const p of S.players) if (p.isBot) { p.ctrl = 'remote'; p.ai = null; } }")
        for X in (C, D, E): X.evaluate(LIVE)
        H.evaluate(f"() => {{ const c = S.pmap['{cid}'], d = S.pmap['{did}']; c.credits = 4321; c.kills = 2; c.deaths = 1; c.ms.sh = 9; d.credits = 2900; d.kills = 3; d.deaths = 2; d.ms.sh = 17; d.ms.hi = 6; }}")
        lst = until(D, f"() => MG.sc.length === 2 && MG.sc.some(e => e[0] === '{cid}') && MG.sc.some(e => e[0] === '{did}') && NET.lobby.hid === 'h'", 30) and until(E, "() => MG.sc.length === 2", 20)
        bk = [until(C, "() => !!(MG.bk && MG.bk.rj && MG.bk.rj.tok && MG.bk.ms)", 20), until(D, "() => !!(MG.bk && MG.bk.rj)", 20), E.evaluate("() => !MG.bk")]
        hr0 = H.evaluate("() => { const r = JSON.parse(localStorage.getItem('spk_rejoin') || 'null'); return !!r && r.id === 'h' && r.h === MG.sc[0][1] && r.k === NET.rj.tok.h && r.rk === S.cfg.rkm.id; }")
        if not lst or bk != [True, True, True] or not hr0: bad.append(f'ardıl listesi herkeste {lst}, yedek yalnızca ardıllarda {bk}, host\'un kendi kaydı {hr0}')
        # A) birinci ardılın KENDİ bağlantısı kopar (eşleştirme sunucusu da yok): host OLMAZ, 6a ekranı; ağ gelince eski host'a döner
        sc0 = H.evaluate("() => MG.sc.map(e => e[0])")
        X1, X2 = (C, D) if sc0[0] == cid else (D, C); x1 = sc0[0]
        X1.evaluate("() => { window.__RealPeer = window.Peer; window.Peer = function () { throw new Error('ağ yok'); }; const pr = NET.peer; pr._connect = () => { }; pr._closeWs(); NET.conn.close(); }")
        on = until(X1, "() => UI.rjOpen && !!RJ.auto && $('rjOvT').textContent === 'BAĞLANTI KOPTU'", 80)
        oh = [X1.evaluate("() => [NET.mode === 'host', G.mode]"), H.evaluate(f"() => [NET.mode, S.pmap['{x1}'].isBot, !!NET.rj.res['{x1}']]"), X2.evaluate("() => [NET.mode, !!MG.cl, !!(NET.conn && NET.conn.open)]")]
        X1.evaluate("() => { window.Peer = window.__RealPeer; }")
        ob = until(X1, "() => G.running && !RJ.auto && !UI.rjOpen && NET.mode === 'client' && NET.conn && NET.conn.open", 120) and until(H, f"() => !S.pmap['{x1}'].isBot && !!NET.conns['{x1}']", 20)
        if not on or oh != [[False, 'client'], ['host', True, True], ['client', False, True]] or not ob: bad.append(f'kendi bağlantısı kopan ardıl: 6a ekranı {on}, durum {oh}, eski host\'a döndü {ob}')
        H.evaluate(f"() => {{ S.pmap['{x1}'].credits = {4321 if x1 == cid else 2900}; S.phaseT = 150; }}")
        until(H, f"() => MG.sc.length === 2 && MG.sc.every(e => !!NET.conns[e[0]] && NET.conns[e[0]].peer === e[1])", 30)
        H.wait_for_timeout(1300)
        # B) host sayfası ÇÖKER ('bye' gitmez)
        sc = H.evaluate("() => MG.sc.map(e => e[0])")
        S1, S2 = (C, D) if sc[0] == cid else (D, C); s1, s2 = (cid, did) if sc[0] == cid else (did, cid)
        S2.evaluate("() => { UIS.msgs.length = 0; }"); E.evaluate("() => { UIS.msgs.length = 0; }")
        pre = H.evaluate("() => [S.round, S.score.join('-'), Math.round(S.phaseT)]")
        s1n = S1.evaluate("() => mgMyName()")
        H.evaluate("() => { window.hostByeMsg = () => ({ t: 'yok' }); }"); t0 = time.time(); H.close()
        nh = until(S1, "() => NET.mode === 'host' && G.mode === 'host' && G.running && !MG.hold", 120, 100); tn = round(time.time() - t0, 1)
        rc = until(S2, "() => NET.mode === 'client' && G.running && !MG.cl && !UI.rjOpen && NET.conn && NET.conn.open", 80, 100) and until(E, "() => NET.mode === 'client' && G.running && NET.spec && !MG.cl && NET.conn && NET.conn.open", 80, 100)
        ta = round(time.time() - t0, 1)
        st = S1.evaluate(f"""() => {{ const c = S.pmap['{cid}'], d = S.pmap['{did}'], h = S.pmap.h; return [S.round, S.score.join('-'), S.phase, c.credits, c.kills, c.deaths, d.credits, d.kills, d.deaths, d.ms.sh, c.ms.sh, h.isBot, h.ctrl, h.name,
            !!NET.rj.res.h, !NET.rj.left.h, NET.hid === G.myId, S.cfg.rkm && S.cfg.rkm.id, G.cfg.mid === NET.rj.mid, Object.keys(NET.conns).length]; }}""")
        pt = S1.evaluate("() => Math.round(S.phaseT)")
        nt = [S2.evaluate("(n) => UIS.msgs.some(m => m.text === n + ' YENİ HOST OLDU')", s1n), E.evaluate("(n) => UIS.msgs.some(m => m.text === n + ' YENİ HOST OLDU')", s1n), S2.evaluate("() => [NET.lobby.hid, pingOf(NET.lobby.hid)]")]
        if not nh or not rc or tn > 9 or ta > 10: bad.append(f'çöken host: yeni host {nh} ({tn} sn), diğerleri bağlandı {rc} ({ta} sn)')
        if st != [6, '3-2', 'live', 4321, 2, 1, 2900, 3, 2, 17, 9, True, 'bot', 'GocHost (BOT)', True, True, True, mid, True, 2] or not (pre[2] - 12 <= pt <= pre[2]): bad.append(f'yeni host\'ta durum {st} süre {pre} → {pt}')
        if nt != [True, True, [s1, 0]]: bad.append(f'"YENİ HOST OLDU" uyarısı / host kimliği {nt}')
        if SHOTS: S2.bring_to_front(); S2.screenshot(path=SHOTS + '/6b_yeni_host_uyari_pc.png')
        # botlar (eski host dahil) hareket eder · kalan istemcinin girdisi yeni host'ta kabul edilir
        S1.evaluate("() => { for (const p of S.players) if (p.isBot && p.id !== 'h') { p.ctrl = 'bot'; p.ai = rjBotAI(p); } }")
        b0 = S1.evaluate("() => S.players.filter(p => p.isBot && p.alive).map(p => [p.x, p.y])")
        S1.wait_for_timeout(1500)
        b1 = S1.evaluate("() => S.players.filter(p => p.isBot && p.alive).map(p => [p.x, p.y])")
        mv = sum(1 for a, c in zip(b0, b1) if abs(a[0] - c[0]) + abs(a[1] - c[1]) > 15)
        S1.evaluate("() => { for (const p of S.players) if (p.isBot) { p.ctrl = 'remote'; p.ai = null; } }")
        x0 = S1.evaluate(f"() => [S.pmap['{s2}'].x, S.pmap['{s2}'].y]")
        S2.bring_to_front(); S2.evaluate(LIVE); S2.wait_for_timeout(200)
        S2.keyboard.down('KeyW'); S2.wait_for_timeout(900); S2.keyboard.up('KeyW'); S2.wait_for_timeout(500)
        x1 = S1.evaluate(f"() => [S.pmap['{s2}'].x, S.pmap['{s2}'].y]")
        S1.evaluate("() => { S.pmap.h.hp = 63; }")
        sn = until(S2, "() => S.pmap.h.hp === 63", 20) and until(E, "() => S.pmap.h.hp === 63", 20)
        if mv < 1 or abs(x1[0] - x0[0]) + abs(x1[1] - x0[1]) < 20 or not sn: bad.append(f'yeni host\'ta botlar hareket {mv}, istemci girdisi {x0} → {x1}, anlık görüntü {sn}')
        # C) eski host sayfayı yeniden açar → MAÇA GERİ DÖN bandı → yeni host'a istemci olarak döner (aynı yer, bot bırakır)
        H2 = page(ch, 'GÖÇ-ESKİ-HOST', errs, 'GocHost')
        bn = H2.evaluate(f"() => [!$('rjBan').classList.contains('hidden'), $('rjInfo').textContent.includes('{code}'), !$('rjRk').classList.contains('hidden'), rkData().pend && rkData().pend.i]")
        H2.click('#btnRejoin')
        hb = until(H2, "() => G.running && S && G.myId === 'h' && NET.mode === 'client' && !UI.rjOpen && RK.cur === S.cfg.rkm.id", 80)
        hb2 = S1.evaluate("() => [S.pmap.h.isBot, S.pmap.h.ctrl, S.pmap.h.name, !!NET.conns.h, !NET.rj.res.h]")
        if bn != [True, True, True, mid] or not hb or hb2 != [False, 'remote', 'GocHost', True, True]: bad.append(f'eski host geri dönüş: bant {bn}, döndü {hb}, yeni host\'ta {hb2}')
        # D) maç sonu yeni host'ta: herkeste dereceli ±RP + XP + istatistik (eski host'un saydığı 17 atış)
        tm = S1.evaluate(f"() => S.pmap['{s1}'].team")
        S1.evaluate(f"() => {{ S.score = [{tm} === 0 ? 11 : 5, {tm} === 0 ? 5 : 11]; S.matchWinner = {tm}; S.phase = 'over'; S.phaseT = 0; }}")
        ends = []
        for X in (S1, S2, H2):
            X.bring_to_front()
            ends.append(until(X, "() => G.overShown && !$('end').classList.contains('hidden') && /[+−]\\d+ RP/.test($('endRk').textContent) && !$('endXp').classList.contains('hidden')", 60))
        rk = [X.evaluate(f"() => {{ const R = rkData(), h = SHOP.prof.pg.h[0]; return [R.pend, R.h[0] && R.h[0].i === '{mid}', R.n, !!h && h.x > 0]; }}") for X in (S1, S2, H2)]
        dsh = (D if s2 == did else S1).evaluate("() => [SHOP.prof.pg.h[0].sh, SHOP.prof.pg.h[0].hi, SHOP.prof.pg.h[0].k]")
        if ends != [True] * 3 or rk != [[None, True, 1, True]] * 3 or dsh != [17, 6, 3]: bad.append(f'maç sonu (dereceli / XP / istatistik): ekran {ends}, profiller {rk}, sayaçlar {dsh}')
        if bad: fail('HOST GÖÇÜ: ' + ' · '.join(bad))
        else: ok(f'HOST GÖÇÜ: ardıl sırası (gecikme → katılma sırası, birinci titreşmez), liste herkeste, yedek yalnızca ardıllarda, host\'un kendi kaydı · kendi bağlantısı kopan ardıl host olmadı (BAĞLANTI KOPTU, sonra eski host\'a döndü) · host çöktü → {tn} sn\'de yeni host, {ta} sn\'de herkes bağlı; aynı raunt / skor / para / K-Ö / sayaçlar / süre, eski host bot (yeri ayrılmış), "YENİ HOST OLDU" (istemci + izleyici), botlar hareket ediyor, istemci girdisi kabul · eski host MAÇA GERİ DÖN ile istemci olarak döndü · maç sonunda herkese dereceli ±RP, XP, istatistik (17 atış)')
    except Exception as e: fail('HOST GÖÇÜ: ' + str(e)[:300])
    report_errs(errs, 'host göçü')
    for X in (ch, cc, cd, ce): X.close()

    # ---------- 5l) HOST GÖÇÜ: LOBİ + BİLEREK ÇIKIŞ · host lobiden ayrılır → ardıl aynı oda kodu, ayarlar ve oyuncu kimlikleriyle lobi host'u, izleyici yine
    #      izleyici · yeni gelen oyuncu ODA KODUYLA yeni host'a katılır (kodun eş kimliği devralındı) · ajan seçiminde host ayrılır → herkes lobiye döner ·
    #      DEATHMATCH'te host bilerek çıkar (ESC → OYUNDAN ÇIK, bye) → yeni host: öldürmeler, öldürme sınırı, ayrı takımlar korunur, eski host'un yeri AYRILMAZ ----------
    errs = []
    cx5 = [b.new_context(viewport={'width': 760, 'height': 460}) for _ in range(5)]
    try:
        bad = []
        H = page(cx5[0], 'LGÖÇ-HOST', errs, 'LgHost'); C = page(cx5[1], 'LGÖÇ-İST1', errs, 'LgBir'); D = page(cx5[2], 'LGÖÇ-İST2', errs, 'LgIki'); E = page(cx5[3], 'LGÖÇ-İZL', errs, 'LgIzle')
        code = mg_room(H, (C, D), spec=E, size='3', mode='gg')
        H.select_option('#lbDiff', 'kolay'); H.wait_for_timeout(500)
        cid, did, eid = C.evaluate("() => G.myId"), D.evaluate("() => G.myId"), E.evaluate("() => G.myId")
        if not until(C, "() => MG.sc.length === 2 && !!MG.mk && !!MG.bk && NET.lobby.cfg.mode === 'gg'", 30): bad.append('lobide ardıl listesi / anahtar / yedek gelmedi')
        sc = H.evaluate("() => MG.sc.map(e => e[0])")
        L1, L2 = (C, D) if sc[0] == cid else (D, C); l1, l2 = sc[0], sc[1]
        t0 = time.time(); H.click('#btnLobbyLeave')
        lm = until(L1, "() => NET.mode === 'host' && UI.screen === 'scr-lobby' && !MG.lobbyWait", 60, 100) and until(L2, "() => NET.mode === 'client' && UI.screen === 'scr-lobby' && !MG.cl && NET.lobby.hid !== 'h'", 60, 100) \
            and until(E, "() => NET.mode === 'client' && NET.spec && !MG.cl && NET.lobby.hid !== 'h'", 60, 100)
        tl_ = round(time.time() - t0, 1)
        lh = L1.evaluate("() => [NET.code, NET.lobby.players.map(p => p.id).sort().join(','), NET.lobby.specs.map(s => s.id).join(','), NET.lobby.cfg.mode, NET.lobby.cfg.teamSize, NET.lobby.cfg.diff, $('lbHostCtl').style.display !== 'none', $('lbCode').textContent]")
        lc = [L2.evaluate("() => [G.myId, NET.lobby.hid, $('lbCode').textContent, document.querySelector('#scr-lobby .slot b.tag') && document.querySelector('#scr-lobby .slot b.tag').closest('.slot').textContent.includes(NET.lobby.players.find(p => p.id === NET.lobby.hid).name)]"), E.evaluate("() => [G.myId, NET.spec]")]
        if not lm or lh != [code, ','.join(sorted([cid, did])), eid, 'gg', 3, 'kolay', True, code] or lc != [[l2, l1, code, True], [eid, True]]:
            bad.append(f'lobi göçü ({tl_} sn): yeni host {lm} {lh}, diğerleri {lc}')
        if SHOTS: L2.bring_to_front(); L2.screenshot(path=SHOTS + '/6b_lobi_gocu_pc.png')
        # yeni host lobi sohbetine yazar (kimliği 'h' değil): herkeste yeni host'un adıyla görünür
        L1.evaluate("() => lobbyChatSend('yeni hosttan merhaba')")
        LCH = f"() => (NET.lchat || []).some(m => m.id === '{l1}' && m.m === 'yeni hosttan merhaba' && m.n === NET.lobby.players.find(p => p.id === '{l1}').name)"
        if not (until(L1, LCH, 20) and until(L2, LCH, 20) and until(E, LCH, 20)): bad.append('göçten sonra yeni host\'un lobi sohbeti görünmüyor / yanlış isimle')
        # oda koduyla yeni oyuncu (yeni host oda kodunun eş kimliğini devraldı)
        F = page(cx5[4], 'LGÖÇ-YENİ', errs, 'LgYeni')
        F.click('#btnPlay'); F.click('#btnJoin'); F.fill('#inCode', code); F.click('#btnConnect')
        fj = until(F, "() => UI.screen === 'scr-lobby' && NET.mode === 'client'", 80) and until(L1, "() => MG.claimOk && NET.lobby.players.length === 3", 20)
        if not fj: bad.append(f'oda koduyla yeni host\'a katılma {F.inner_text("#joinStatus")[:120]}')
        # ajan seçiminde yeni host ayrılır → herkes (sıradaki ardılla) lobiye döner
        until(L1, "() => MG.sc.length === 2", 20); L1.wait_for_timeout(700)
        L1.click('#btnLobbyStart')
        se = until(L2, "() => UI.screen === 'scr-select'", 40) and until(F, "() => UI.screen === 'scr-select'", 40)
        sc2 = L1.evaluate("() => MG.sc.map(e => e[0])")
        fid = F.evaluate("() => G.myId")
        M1, M2 = (L2, F) if sc2[0] == l2 else (F, L2)
        L1.evaluate("() => netShutdown()"); L1.evaluate("() => uiShow('scr-menu')")
        sl = until(M1, "() => NET.mode === 'host' && UI.screen === 'scr-lobby' && !NET.sel && !NET.lobby.inGame && !MG.lobbyWait", 60, 100) and until(M2, "() => NET.mode === 'client' && UI.screen === 'scr-lobby' && !NET.sel && !MG.cl", 60, 100) \
            and until(E, "() => UI.screen === 'scr-lobby' && NET.spec && !MG.cl", 60, 100)
        if not se or not sl or M1.evaluate("() => NET.lobby.players.map(p => p.id).sort().join(',')") != ','.join(sorted([l2, fid])): bad.append(f'ajan seçiminde göç → lobi: seçim {se}, lobi {sl}')
        # DEATHMATCH: host bilerek çıkar (bye) → yeni host, öldürmeler + sınır korunur, eski host'un yeri ayrılmaz
        M1.select_option('#lbMode', 'dm'); M1.select_option('#lbSize', '2'); M1.wait_for_timeout(500)
        M1.click('#btnLobbyStart')
        ds = until(M2, "() => !!(G.running && S && dmOn())", 80) and until(E, "() => !!(G.running && S && dmOn() && NET.spec)", 80)
        m1, m2 = M1.evaluate("() => G.myId"), M2.evaluate("() => G.myId")
        M1.evaluate(f"() => {{ cineStop(false); S.phase = 'live'; S.phaseT = 300; S.arena.kl = 9; for (const p of S.players) if (p.isBot) {{ p.ctrl = 'remote'; p.ai = null; }} S.pmap['{m1}'].kills = 5; S.pmap['{m2}'].kills = 7; S.pmap['{m2}'].deaths = 2; }}")
        for X in (M2, E): X.evaluate(LIVE)
        until(M2, "() => MG.sc.length === 1 && !!(MG.bk && MG.bk.rj)", 30)
        tms = M1.evaluate("() => S.players.map(p => p.id + ':' + p.team).join(',')")
        M1.bring_to_front(); M1.evaluate("() => togglePause(true)"); M1.click('#btnQuit')
        dq = until(M2, "() => NET.mode === 'host' && G.running && !MG.hold", 60, 100) and until(E, "() => NET.mode === 'client' && G.running && NET.spec && !MG.cl", 60, 100)
        dmv = M2.evaluate(f"() => [S.arena.kl, S.pmap['{m1}'].kills, S.pmap['{m2}'].kills, S.pmap['{m2}'].deaths, S.players.map(p => p.id + ':' + p.team).join(','), dmPlace(S.pmap['{m2}']), S.pmap['{m1}'].isBot, NET.rj.left['{m1}'] === 1, !NET.rj.res['{m1}']]")
        mq = M1.evaluate("() => [UI.screen, NET.mode, localStorage.getItem('spk_rejoin')]")
        M2.evaluate(f"() => {{ const a = S.pmap['{m2}'], t = S.pmap['{m1}']; a.kills = 8; killPlayer(t, a, 'vandal', false); }}")
        dw = until(M2, "() => S.phase === 'end' || S.phase === 'over'", 20) and until(E, f"() => S.arena && Array.isArray(S.arena.rk) && S.arena.rk[0] === '{m2}'", 20)
        if not ds or not dq or dmv != [9, 5, 7, 2, tms, 1, True, True, True] or mq != ['scr-menu', 'off', None] or not dw: bad.append(f'deathmatch bilerek çıkış: başladı {ds}, göç {dq}, durum {dmv} (takımlar {tms}), eski host {mq}, 9. öldürmede bitti {dw}')
        if bad: fail('HOST GÖÇÜ (lobi / bilerek çıkış): ' + ' · '.join(bad))
        else: ok(f'HOST GÖÇÜ (lobi / bilerek çıkış): host lobiden ayrıldı → {tl_} sn\'de ardıl aynı kod, ayarlar (mod, takım boyutu, zorluk) ve kimliklerle lobi host\'u, izleyici yine izleyici · yeni oyuncu oda koduyla yeni host\'a katıldı · ajan seçiminde host ayrıldı → herkes lobide · deathmatch\'te host bilerek çıktı → yeni host\'ta öldürmeler, sınır (9), ayrı takımlar korundu, eski host\'un yeri ayrılmadı, 9. öldürmede maç bitti')
    except Exception as e: fail('HOST GÖÇÜ (lobi / bilerek çıkış): ' + str(e)[:300])
    report_errs(errs, 'host göçü lobi')
    for X in cx5: X.close()

    # ---------- 5m) HOST GÖÇÜ: ZİNCİR + BOMBA + PARKUR + ARDILSIZ · kurulmuş bomba varken host VE birinci ardıl birlikte çöker → ikinci ardıl yeni host
    #      (birinciyi beklemez, onun yerine de bot), izleyici ona bağlanır, bomba kurulu kalır, sayaç işler ve patlar · PARKUR 2. rauntta host çöker →
    #      tek kalan oyuncu yeni host, aynı raunt haritası · ardıl yoksa (tek insan host + izleyici) eski davranış: maç biter ----------
    errs = []
    cx6 = [b.new_context(viewport={'width': 760, 'height': 460}) for _ in range(4)]
    GH = "() => { let h=0; for (let i=0;i<grid.length;i++) h=(h*31+grid[i])|0; return [PKMAP && PKMAP.round, MW, MH, h]; }"
    try:
        bad = []
        H = page(cx6[0], 'ZGÖÇ-HOST', errs, 'ZgHost'); C = page(cx6[1], 'ZGÖÇ-İST1', errs, 'ZgBir'); D = page(cx6[2], 'ZGÖÇ-İST2', errs, 'ZgIki'); E = page(cx6[3], 'ZGÖÇ-İZL', errs, 'ZgIzle')
        mg_room(H, (C, D), spec=E, size='2')
        H.click('#btnLobbyStart'); until(H, "() => !!NET.sel", 40); H.evaluate(MSTART)
        if not until(C, "() => !!(G.running && S && S.pmap.h)", 80) or not until(D, "() => !!(G.running && S)", 80) or not until(E, "() => !!(G.running && S)", 80): raise Exception('maç başlamadı')
        H.evaluate("() => { cineStop(false); S.phase = 'live'; S.phaseT = 60; S.round = 4; S.score = [1, 2]; for (const p of S.players) if (p.isBot) { p.ctrl = 'remote'; p.ai = null; } const a = S.players.find(p => sideOf(p.team) === 'atk'); a.hasBomb = true; S.bomb.carrier = a.id; S.bomb.state = 'carried'; plantBomb(a, 'A'); }")
        for X in (C, D, E): X.evaluate(LIVE)
        until(D, "() => MG.sc.length === 2 && !!(MG.bk && MG.bk.pl === 1)", 30); until(C, "() => !!(MG.bk && MG.bk.pl === 1)", 30)
        cid, did = C.evaluate("() => G.myId"), D.evaluate("() => G.myId")
        sc = H.evaluate("() => MG.sc.map(e => e[0])")
        S1, S2 = (C, D) if sc[0] == cid else (D, C); s1, s2 = sc[0], sc[1]
        atk = H.evaluate("() => teamOfSide('atk')")
        bt0 = H.evaluate("() => S.bomb.t")
        for X in (H, S1): X.evaluate("() => { window.hostByeMsg = () => ({ t: 'yok' }); }")
        t0 = time.time(); H.close(); S1.close()
        ch_ = until(S2, "() => NET.mode === 'host' && G.running && !MG.hold", 120, 100); tz = round(time.time() - t0, 1)
        ce_ = until(E, "() => NET.mode === 'client' && G.running && NET.spec && !MG.cl && NET.conn && NET.conn.open", 80, 100)
        zb = S2.evaluate(f"() => [S.phase, S.bomb.state, S.bomb.site, S.planted, S.round, S.score.join('-'), S.pmap['{s1}'].isBot, !!NET.rj.res['{s1}'], S.pmap.h.isBot, Math.round(S.bomb.t)]")
        S2.wait_for_timeout(1500)
        bt2 = S2.evaluate("() => S.bomb.t")
        S2.evaluate("() => { S.bomb.t = 0.4; }")
        bx = until(S2, "() => S.lastResult && S.lastResult.reason === 'bomb'", 30) and until(E, "() => S.lastResult && S.lastResult.reason === 'bomb'", 30)
        zs = S2.evaluate("() => S.score.join('-')")
        if not ch_ or not ce_ or tz > 10 or zb[:9] != ['planted', 'planted', 'A', True, 4, '1-2', True, True, True] or not (bt0 - 14 < zb[9] <= bt0) or not (bt2 < zb[9]) or not bx or zs != ('2-2' if atk == 0 else '1-3'):
            bad.append(f'zincir + bomba: yeni host {ch_} ({tz} sn), izleyici {ce_}, durum {zb} (önce {round(bt0)} sn, sonra {round(bt2, 1)}), patladı {bx} skor {zs}')
        for X in (S2, E):
            try: X.close()
            except Exception: pass
        # PARKUR: 2. rauntta host çöker → tek kalan oyuncu yeni host, aynı raunt haritası, botlar koşar
        H = page(cx6[0], 'PGÖÇ-HOST', errs, 'PgHost'); C = page(cx6[1], 'PGÖÇ-İST', errs, 'PgMisafir')
        mg_room(H, (C,), size='2', mode='pk')
        H.click('#btnLobbyStart')
        if not until(C, "() => !!(G.running && S && PKMAP && S.pmap.h)", 80): raise Exception('parkur başlamadı')
        H.evaluate("() => { cineStop(false); S.phase = 'live'; S.phaseT = 200; S.pk.t0 = S.time; pkEndRound(S.pmap.h, 'fin'); S.phaseT = 0.05; }"); C.evaluate(LIVE)
        r2 = until(C, "() => PKMAP && PKMAP.round === 2 && S.round === 2", 60)
        H.evaluate("() => { S.phase = 'live'; S.phaseT = 200; S.pk.t0 = S.time; }")
        until(C, "() => !!(MG.bk && MG.bk.rj)", 20)
        g0 = C.evaluate(GH)
        H.evaluate("() => { window.hostByeMsg = () => ({ t: 'yok' }); }"); H.close()
        pm = until(C, "() => NET.mode === 'host' && G.running && !MG.hold", 120, 100)
        pv = C.evaluate("() => [PKMAP.round, S.round, S.pmap.h.pkW, S.pmap.h.isBot, S.phase]")
        bx0 = C.evaluate("() => S.players.filter(p => p.isBot).map(p => p.x)")
        C.wait_for_timeout(1500)
        bx1 = C.evaluate("() => S.players.filter(p => p.isBot).map(p => p.x)")
        if not r2 or not pm or C.evaluate(GH) != g0 or pv != [2, 2, 1, True, 'live'] or not any(b1 - b0 > 30 for b0, b1 in zip(bx0, bx1)): bad.append(f'parkur göçü: 2. raunt {r2}, yeni host {pm}, durum {pv}, harita aynı {C.evaluate(GH) == g0}, botlar {bx0} → {bx1}')
        try: C.close()
        except Exception: pass
        # SÜPERNOVA ve SERBEST: host çöker → puanlar / NPC'ler yeni host'ta sürer
        for md in ('sn', 'fr'):
            H = page(cx6[0], 'MGÖÇ-HOST-' + md, errs, 'MdHost'); C = page(cx6[1], 'MGÖÇ-İST-' + md, errs, 'MdMisafir')
            mg_room(H, (C,), size='2', mode=md)
            H.click('#btnLobbyStart'); until(H, "() => !!NET.sel || G.running", 40); H.evaluate("() => { if (NET.sel) (" + MSTART + ")(); }")
            if not until(C, "() => !!(G.running && S && S.arena && S.pmap.h)", 80): raise Exception(md + ' başlamadı')
            H.evaluate("() => { cineStop(false); S.phase = 'live'; S.phaseT = 300; if (S.arena.m === 'sn') S.arena.sc = [37, 12]; else { frSpawnNpc(S.pmap.h, 'cube'); frSpawnNpc(S.pmap.h, 'melon'); } }"); C.evaluate(LIVE)
            until(C, "() => !!(MG.bk && MG.bk.rj)", 20); C.wait_for_timeout(300)
            H.evaluate("() => { window.hostByeMsg = () => ({ t: 'yok' }); }"); H.close()
            mm = until(C, "() => NET.mode === 'host' && G.running && !MG.hold", 120, 100)
            n0 = C.evaluate("() => S.npcs ? S.npcs.map(n => [n.x, n.y]) : []"); C.wait_for_timeout(1200)
            mv = C.evaluate("() => [S.arena.m, S.arena.sc.map(Math.floor).join('-'), S.npcs ? S.npcs.length : -1, S.pmap.h.isBot, S.phase]")
            n1 = C.evaluate("() => S.npcs ? S.npcs.map(n => [n.x, n.y]) : []")
            want = ['sn', '37-12', -1, True, 'live'] if md == 'sn' else ['fr', mv[1], 2, True, 'live']
            if not mm or mv[:1] + mv[2:] != want[:1] + want[2:] or (md == 'sn' and not (37 <= int(mv[1].split('-')[0]) <= 42 and 12 <= int(mv[1].split('-')[1]) <= 17)) or (md == 'fr' and not any(abs(a[0] - c[0]) + abs(a[1] - c[1]) > 10 for a, c in zip(n0, n1))):
                bad.append(f'{md} göçü: yeni host {mm}, durum {mv}, NPC hareketi {n0} → {n1}')
            try: C.close()
            except Exception: pass
        # ARDIL YOK: tek insan host (botlarla) + izleyici → host çıkınca eski davranış (maç biter)
        H = page(cx6[0], 'AGÖÇ-HOST', errs, 'AgHost'); E = page(cx6[3], 'AGÖÇ-İZL', errs, 'AgIzle')
        mg_room(H, (), spec=E, size='2')
        H.click('#btnLobbyStart'); until(H, "() => !!NET.sel", 40); H.evaluate(MSTART)
        if not until(E, "() => !!(G.running && S && NET.spec)", 80): raise Exception('ardılsız maç başlamadı')
        H.evaluate("() => { cineStop(false); S.phase = 'live'; S.phaseT = 200; }")
        H.wait_for_timeout(2300)
        ns = [H.evaluate("() => MG.sc.length"), E.evaluate("() => MG.sc.length")]
        H.evaluate("() => togglePause(true)"); H.click('#btnQuit')
        ne = until(E, "() => UI.screen === 'scr-menu' && !G.running && NET.mode === 'off' && [...document.querySelectorAll('#toasts .toast')].some(t => t.textContent.includes('Host oyundan ayrıldı'))", 40)
        if ns != [0, 0] or not ne: bad.append(f'ardıl yokken maç bitmeli: liste {ns}, izleyici ana menüde {ne}')
        if bad: fail('HOST GÖÇÜ (zincir / bomba / parkur / ardılsız): ' + ' · '.join(bad))
        else: ok(f'HOST GÖÇÜ (zincir / bomba / parkur / ardılsız): host + birinci ardıl birlikte çöktü → {tz} sn\'de ikinci ardıl yeni host, izleyici bağlandı, kurulu bomba korundu, sayaç işledi, patladı (saldıran takıma raunt) · parkurda 2. rauntta host çöktü → yeni host aynı haritada, botlar koşuyor · süpernova puanları ve serbest moddaki NPC\'ler (yeni host\'ta kovalıyor) korundu · ardıl yokken (tek insan + izleyici) maç eskisi gibi bitti')
    except Exception as e: fail('HOST GÖÇÜ (zincir / bomba / parkur / ardılsız): ' + str(e)[:300])
    report_errs(errs, 'host göçü zincir')
    for X in cx6: X.close()

    # ---------- 5n) HOST ARKA PLANDA (telefonda bildirime bakar / ekranı kilitler): host sayfası CDP Debugger.pause ile donar · kısa donma (2 sn) + görünür
    #      oldu: kimse ayrılmadı → hiçbir şey değişmez · ~6.5 sn donma (dedektörü kapalı): diğerleri yeni host'a geçer, eski host dönünce yeni host'un oda kodu
    #      duyurusundan öğrenir, host olmaktan vazgeçer, BAĞLANTI KOPTU ekranıyla ayrılmış yerine istemci olarak döner (aynı kimlik / takım / para / K-Ö / sayaç,
    #      dereceli bekleyen maç bırakma sayılmaz, hareket eder) · yeni host da donar → kendi dedektörüyle sonraki host'u bulur, ona istemci olur · maç sonunda
    #      üçüne de normal dereceli sonuç (galibiyet / yenilgi, bırakma değil) ----------
    errs = []
    cxf = [b.new_context(viewport={'width': 760, 'height': 460}) for _ in range(3)]
    def mg_pause(ctx, pg):
        cdp = ctx.new_cdp_session(pg); cdp.send('Debugger.enable'); cdp.send('Debugger.pause'); return cdp
    try:
        bad = []
        H = page(cxf[0], 'DON-HOST', errs, 'DonHost'); C = page(cxf[1], 'DON-İST1', errs, 'DonBir'); D = page(cxf[2], 'DON-İST2', errs, 'DonIki')
        H.evaluate(SETRK, [1200, 0]); C.evaluate(SETRK, [1100, 0]); D.evaluate(SETRK, [1000, 0])
        mg_room(H, (C, D), size='2')
        H.check('#lbRk'); H.wait_for_timeout(300)
        H.click('#btnLobbyStart'); until(H, "() => !!NET.sel", 40); H.evaluate(MSTART)
        if not until(C, "() => !!(G.running && S && S.cfg.rkm && S.pmap.h)", 80) or not until(D, "() => !!(G.running && S && S.cfg.rkm)", 80): raise Exception('dereceli maç başlamadı')
        cid, did = C.evaluate("() => G.myId"), D.evaluate("() => G.myId")
        mid = H.evaluate("() => S.cfg.rkm.id")
        H.evaluate("() => { cineStop(false); S.phase = 'live'; S.phaseT = 200; S.round = 4; S.score = [2, 1]; for (const p of S.players) if (p.isBot) { p.ctrl = 'remote'; p.ai = null; } const h = S.pmap.h; h.credits = 3777; h.kills = 4; h.deaths = 1; h.ms.sh = 21; }")
        for X in (C, D): X.evaluate(LIVE)
        until(C, "() => !!(MG.bk && MG.bk.rj)", 20); until(D, "() => !!(MG.bk && MG.bk.rj)", 20); H.wait_for_timeout(600)
        # A) kısa donma (2 sn) + "görünür oldu": herkes hâlâ bağlı → yoklama bile yapılmaz, hiçbir şey değişmez
        cdp = mg_pause(cxf[0], H); time.sleep(2.0); cdp.send('Debugger.resume')
        H.evaluate("() => mgWoke()"); H.wait_for_timeout(2000)
        sh = [H.evaluate("() => [NET.mode, G.mode, Object.keys(NET.conns).length, MG.chkT > 0]")] + [X.evaluate("() => [NET.mode, !!MG.cl, !!(NET.conn && NET.conn.open)]") for X in (C, D)]
        if sh != [['host', 'host', 2, False], ['client', False, True], ['client', False, True]]: bad.append(f'kısa donmada bir şey değişti {sh}')
        # B) ~6.5 sn donma, dedektörü kapalı: yeni host'un oda kodu duyurusuyla vazgeçer ve ona istemci olarak döner
        H.evaluate("() => { window.mgWoke = () => { }; }")
        sc = H.evaluate("() => MG.sc.map(e => e[0])")
        S1, S2 = (C, D) if sc[0] == cid else (D, C); s1, s2 = (cid, did) if sc[0] == cid else (did, cid)
        t0 = time.time(); cdp.send('Debugger.pause')
        nh = until(S1, "() => NET.mode === 'host' && G.running && !MG.hold", 80, 100)
        time.sleep(max(0, 6.5 - (time.time() - t0))); cdp.send('Debugger.resume'); cdp.detach(); t1 = time.time()
        yb = until(H, "() => G.running && NET.mode === 'client' && G.mode === 'client' && G.myId === 'h' && !RJ.auto && !UI.rjOpen && S.pmap.h.credits === 3777", 120); ty = round(time.time() - t1, 1)
        hy = H.evaluate(f"() => [S.pmap.h.kills, S.pmap.h.deaths, NET.spec, rkData().pend && rkData().pend.i, RK.cur, PUB.on]")
        sy = S1.evaluate("() => [S.pmap.h.isBot, S.pmap.h.ctrl, S.pmap.h.name, !!NET.conns.h, !NET.rj.res.h, S.pmap.h.ms.sh, UIS.msgs.some(m => m.text === 'DonHost GERİ DÖNDÜ')]")
        x0 = S1.evaluate("() => [S.pmap.h.x, S.pmap.h.y]")
        H.bring_to_front(); H.evaluate(LIVE); H.wait_for_timeout(200); H.keyboard.down('KeyW'); H.wait_for_timeout(900); H.keyboard.up('KeyW'); H.wait_for_timeout(500)
        x1 = S1.evaluate("() => [S.pmap.h.x, S.pmap.h.y]")
        if not nh or not yb or hy != [4, 1, False, mid, mid, False] or sy != [False, 'remote', 'DonHost', True, True, 21, True] or abs(x1[0] - x0[0]) + abs(x1[1] - x0[1]) < 20:
            bad.append(f'donan host (duyuru): diğerleri göçtü {nh}, döndü {yb} ({ty} sn) {hy}, yeni host\'ta {sy}, hareket {x0} → {x1}')
        # C) yeni host da donar (dedektörü açık): sonraki host'u kendisi bulur, ona istemci olur
        S1.wait_for_timeout(2300)
        sc2 = S1.evaluate("() => MG.sc.map(e => e[0])")
        T1 = S2 if sc2[0] == s2 else H; t1id = sc2[0]
        for X in (S2, H): X.evaluate("() => { window.mgAnnounce = () => { }; }") # duyuru yok: yalnızca dedektör
        cd1 = mg_pause(cxf[[H, C, D].index(S1)], S1); t0 = time.time()
        nh2 = until(T1, "() => NET.mode === 'host' && G.running && !MG.hold", 80, 100)
        time.sleep(max(0, 6.5 - (time.time() - t0))); cd1.send('Debugger.resume'); cd1.detach(); t1 = time.time()
        y2 = until(S1, f"() => G.running && NET.mode === 'client' && G.mode === 'client' && G.myId === '{s1}' && !RJ.auto && !UI.rjOpen", 120); ty2 = round(time.time() - t1, 1)
        tv = T1.evaluate(f"() => [S.pmap['{s1}'].isBot, !!NET.conns['{s1}'], Object.keys(NET.conns).length, NET.hid === '{t1id}']")
        if not nh2 or not y2 or tv != [False, True, 2, True]: bad.append(f'donan yeni host (dedektör): sonraki host {nh2}, döndü {y2} ({ty2} sn), {tv}')
        # maç sonu: üçüne de normal dereceli sonuç
        tw = T1.evaluate("() => S.pmap.h.team")
        T1.evaluate(f"() => {{ S.score = [{tw} === 0 ? 11 : 4, {tw} === 0 ? 4 : 11]; S.matchWinner = {tw}; S.phase = 'over'; S.phaseT = 0; }}")
        ends, rk = [], []
        for X in (H, S1, S2):
            X.bring_to_front()
            ends.append(until(X, "() => G.overShown && /[+−]\\d+ RP/.test($('endRk').textContent)", 60))
            rk.append(X.evaluate(f"() => {{ const R = rkData(), me = S.pmap[G.myId]; return [R.pend, R.h[0] && R.h[0].i === '{mid}', R.h[0] && R.h[0].r === (me.team === {tw} ? 'w' : 'l'), R.n]; }}"))
        if ends != [True] * 3 or rk != [[None, True, True, 1]] * 3: bad.append(f'maç sonu dereceli: ekran {ends}, profiller {rk}')
        if bad: fail('HOST ARKA PLANDA: ' + ' · '.join(bad))
        else: ok(f'HOST ARKA PLANDA: 2 sn donma → hiçbir şey değişmedi · 6.5 sn donma → diğerleri göçtü, eski host yeni host\'un duyurusuyla {ty} sn\'de vazgeçip ayrılmış yerine istemci olarak döndü (para, K/Ö, sayaçlar, dereceli katılım korundu, hareket ediyor) · yeni host da dondu → kendi dedektörüyle {ty2} sn\'de sonraki host\'a istemci oldu · maç sonunda üçüne de normal dereceli sonuç')
    except Exception as e: fail('HOST ARKA PLANDA: ' + str(e)[:300])
    report_errs(errs, 'host arka planda')
    for X in cxf: X.close()

    # ---------- 6) herkese açık sunucu ----------
    errs = []
    ctx = b.new_context(viewport={'width': 520, 'height': 320})
    A = page(ctx, 'AÇIK-A', errs, 'AcikA'); B = page(ctx, 'AÇIK-B', errs, 'AcikB')
    try:
        A.click('#btnPlay'); A.click('#btnPub')
        if not until(A, "() => UI.screen==='scr-lobby' && PUB.on", 60): fail('açık sunucu kurulamadı')
        A.wait_for_timeout(800)
        B.click('#btnPlay'); B.click('#btnPub')
        if not until(B, "() => UI.screen==='scr-lobby' && NET.mode==='client'", 80): fail('ikinci oyuncu açık sunucuya katılamadı')
        elif A.evaluate("() => NET.lobby.players.filter(p=>!p.bot).length") < 2: fail('açık sunucuda host 2. oyuncuyu görmüyor')
        else:
            ok('herkese açık sunucu eşleşmesi')
            # açık odada harita oylamayla seçilir: otomatik başlatma en çok oy alan haritayla başlar
            B.click('#lbVoteG .mvc[data-m="5"]')
            if not until(A, "() => NET.lobby.cfg.map === MAP_VOTE && mvCounts(NET.lobby)[5] === 1", 20): fail('açık sunucu: harita oylaması yok / oy host\'a gitmedi')
            else:
                A.evaluate("() => { NET.lobby.autoAt = Date.now() - 1; }")
                if not until(A, "() => !!NET.sel && NET.sel.cfg.map === 5 && NET.sel.cfg.mapVote === 1", 20): fail('açık sunucu: otomatik başlatma oylanan haritayı seçmedi ' + str(A.evaluate("() => NET.sel && NET.sel.cfg.map")))
                else: ok('açık sunucu: harita oylaması, otomatik başlatma oylanan haritayla başladı')
    except Exception as e: fail('açık sunucu: ' + str(e)[:300])
    report_errs(errs, 'açık sunucu')
    ctx.close()
    # ---------- 6b) herkese açık sunucu + DERECELİ: "Dereceli oda ara" açıkken dereceli açık oda kurulur (listede rk: 1), ikinci oyuncu ona girer ----------
    errs = []
    ctx = b.new_context(viewport={'width': 520, 'height': 320})
    A = page(ctx, 'AÇIK-DER-A', errs, 'AcikDerA'); B = page(ctx, 'AÇIK-DER-B', errs, 'AcikDerB')
    try:
        A.click('#btnPlay'); A.check('#pubRk'); A.click('#btnPub')
        if not until(A, "() => UI.screen==='scr-lobby' && PUB.on && NET.lobby.cfg.rk === 1 && NET.lobby.cfg.rounds === 20 && NET.lobby.cfg.ban", 60): raise Exception('dereceli açık oda kurulmadı')
        A.wait_for_timeout(800)
        ls = B.evaluate(f"async () => {{ const L = await PUB.list(); const r = L.find(x => x.code === '{A.evaluate('() => NET.code')}'); return [!!r && r.rk, localStorage.getItem('spk_pubrk')]; }}")
        B.click('#btnPlay'); B.check('#pubRk'); B.click('#btnPub')
        jn = until(B, "() => UI.screen==='scr-lobby' && NET.mode==='client' && NET.lobby.cfg.rk === 1 && !$('lbRkBar').classList.contains('hidden')", 80)
        inf = B.evaluate("() => $('pubInfo').textContent")
        if ls != [True, '1'] or not jn or 'Dereceli: 1' not in inf: fail(f'açık sunucu DERECELİ: liste {ls}, katıldı {jn}, bilgi {inf!r}')
        else: ok('açık sunucu DERECELİ: "Dereceli oda ara" ile dereceli açık oda kuruldu (listede rk: 1, kurallar sabit), ikinci oyuncu ona girdi')
        B.evaluate("() => { $('pubRk').checked = false; localStorage.setItem('spk_pubrk', '0'); }")
    except Exception as e: fail('açık sunucu DERECELİ: ' + str(e)[:300])
    report_errs(errs, 'açık sunucu dereceli')
    ctx.close()

    # ---------- 6c) BÖLGE + GECİKMEYE GÖRE EŞLEŞME: saat diliminden bölge (taklit saat dilimi), açık oda kaydında rg, ayardan elle bölge ·
    #      hızlı katılma: aynı bölgedeki odalar önce, en iyi 3'üne yoklama (yavaş oda 600 ms geç yanıtlar, hayalet oda hiç), en düşük gecikmeli
    #      odaya girer · yoklamalar host'a oyuncu eklemez · açık oda listesinde bölge + ms ----------
    errs = []
    cA = b.new_context(viewport={'width': 760, 'height': 460}, timezone_id='Europe/Istanbul'); cB = b.new_context(viewport={'width': 760, 'height': 460}, timezone_id='Europe/Istanbul')
    cN = b.new_context(viewport={'width': 760, 'height': 460}, timezone_id='America/New_York'); cJ = b.new_context(viewport={'width': 760, 'height': 460}, timezone_id='Europe/Istanbul', locale='tr-TR')
    cE = b.new_context(viewport={'width': 760, 'height': 460}, timezone_id='Asia/Tokyo', locale='ja-JP')
    try:
        bad = []
        A = page(cA, 'BÖLGE-A', errs, 'BolgeA'); B = page(cB, 'BÖLGE-B', errs, 'BolgeB'); N = page(cN, 'BÖLGE-N', errs, 'BolgeN'); J = page(cJ, 'BÖLGE-ARAYAN', errs, 'BolgeArayan'); E = page(cE, 'BÖLGE-AS', errs, 'BolgeAs')
        rg = [X.evaluate("() => rgDetect()") for X in (A, N, J, E)]
        tz = J.evaluate("""() => [['Europe/Istanbul', ''], ['Europe/Berlin', ''], ['Asia/Dubai', ''], ['America/New_York', ''], ['America/Sao_Paulo', ''], ['Asia/Tokyo', ''], ['Australia/Sydney', ''], ['Africa/Lagos', ''], ['Africa/Cairo', ''], ['', 'tr-TR'], ['', 'pt-BR'], ['UTC', 'en-GB']].map(([t, l]) => rgFromTz(t, l)).join(',')""")
        if rg != ['TR', 'NA', 'TR', 'AS'] or tz != 'TR,EU,ME,NA,SA,AS,OC,AF,ME,TR,SA,EU': bad.append(f'bölge tespiti {rg} {tz}')
        # ayardan elle bölge (AYARLAR → ÇOK OYUNCULU → BÖLGE), kaydedilir; Otomatik'e dönünce saat dilimi
        E.click('#btnSettings'); E.select_option('#stRegion', 'EU')
        ov = [E.evaluate("() => [rgMine(), localStorage.getItem('spk_region'), $('stRegion').options.length, $('stRegion').options[0].textContent.includes('Asya')]")]
        E.select_option('#stRegion', ''); ov.append(E.evaluate("() => [rgMine(), localStorage.getItem('spk_region')]")); E.evaluate("() => closeSettings()")
        if ov != [['EU', 'EU', 9, True], ['AS', None]]: bad.append(f'bölge ayarı {ov}')
        for X in (A, B, N):
            X.click('#btnPlay'); X.click('#btnHost')
            if not until(X, "() => UI.screen==='scr-lobby' && !!NET.code", 60): raise Exception('oda açılamadı')
            X.check('#lbPubChk')
        A.evaluate("() => { const o = hostRecv; window.hostRecv = (c, d) => d && d.t === 'probe' ? setTimeout(() => o(c, d), 600) : o(c, d); }") # A yavaş yanıtlar
        J.evaluate("() => PUB.req('PUT', 'pub/HAYLT', { n: 'Hayalet', p: 6, mx: 10, g: 0, m: 0, rk: 0, rg: 'TR', ts: { '.sv': 'timestamp' }, v: GAME_VER })") # host'u olmayan (kalabalık) TR odası
        names = {A.evaluate("() => NET.code"): 'A', B.evaluate("() => NET.code"): 'B', N.evaluate("() => NET.code"): 'N', 'HAYLT': 'Hayalet'}
        until(J, f"async () => {{ const L = await PUB.list(); return L.length >= 4 && L.every(r => r.rg); }}", 20)
        lr = J.evaluate("async () => (await PUB.list()).map(r => r.rg).sort().join(',')")
        J.evaluate("() => { window.__pl = []; const o = pubListRender; window.pubListRender = (L, c) => { window.__pl.push(L.map(r => [r.code, r.rg, r.ping])); o(L, c); }; }")
        # yoklama süresi testte 2,5 → 6 sn: yavaş makinede (5 tarayıcı, yazılım çizimi) A'nın bağlantısı geç açılınca 600 ms gecikmeli yanıtı
        # 2,5 sn'ye yetişmiyor, A "yanıtsız" sayılıyordu (rastgele hata); seçim mantığı aynı, hayalet oda yine hiç yanıt vermez
        J.evaluate("() => { const o = pubProbe; window.pubProbe = (c, ms, hs) => o(c, Math.max(ms, 6000), hs); }")
        J.click('#btnPlay'); J.click('#btnPub')
        jn = until(J, "() => UI.screen==='scr-lobby' && NET.mode==='client'", 80)
        pl = J.evaluate("() => window.__pl")
        who = names.get(J.evaluate("() => NET.joinCode"))
        first = [names.get(r[0]) for r in pl[0]] if pl else []
        probed = {names.get(r[0]): r[2] for r in pl[1]} if len(pl) > 1 else {}
        dom = J.evaluate("() => [document.querySelectorAll('#pubList .pubr').length, $('pubList').textContent.includes('TR'), $('pubList').textContent.includes('NA'), /\\d+ ms/.test($('pubList').textContent), $('pubInfo').textContent.includes('Bölgen: Türkiye')]")
        J.wait_for_timeout(2500)
        pc = [X.evaluate("() => [NET.lobby.players.length, Object.keys(NET.conns).length]") for X in (A, N)]
        if lr != 'NA,TR,TR,TR' or not jn or who != 'B' or first[-1:] != ['N'] or set(first[:3]) != {'A', 'B', 'Hayalet'} or not (probed.get('B') and probed.get('A') and probed['A'] > probed['B'] + 300) or probed.get('Hayalet') is not None \
           or dom != [4, True, True, True, True] or pc != [[1, 0], [1, 0]]:
            bad.append(f'eşleşme: liste {lr}, katıldı {jn} {who}, sıra {first}, yoklama {probed}, ekran {dom}, yoklanan host\'lar (oyuncu, bağlantı) {pc}')
        if bad: fail('BÖLGE / GECİKME eşleşmesi: ' + ' · '.join(bad))
        else: ok(f"BÖLGE / GECİKME eşleşmesi: saat diliminden TR / NA / AS, 12 saat dilimi + dil yedeği doğru, ayardan elle bölge · açık oda kaydında rg · aynı bölge önce (NA odası sona), yoklama: B {probed['B']} ms, yavaş A {probed['A']} ms, hayalet yanıtsız → en düşük gecikmeli B'ye girdi · yoklamalar host'a oyuncu eklemedi · listede bölge + ms")
    except Exception as e: fail('BÖLGE / GECİKME eşleşmesi: ' + str(e)[:300])
    report_errs(errs, 'bölge / gecikme eşleşmesi')
    for X in (cA, cB, cN, cJ, cE): X.close()

    # ---------- 6d) MAÇA GERİ DÖN arayüzü: İngilizcede yeni metinlerde Türkçe kalmaz · telefonda (844×390) menü bandı ve BAĞLANTI KOPTU ekranı sığar ----------
    errs = []
    ctx = b.new_context(viewport={'width': 844, 'height': 390}, has_touch=True, is_mobile=True)
    TRK = "(sel) => { const t = [...document.querySelectorAll(sel)].map(e => e.innerText + ' ' + (e.title || '')).join(' ').replace(/Türkiye/g, ''); return /[çğıöşüÇĞİÖŞÜ]/.test(t) ? t.slice(0, 160) : ''; }"
    FIT = "(sel) => { const r = document.querySelector(sel).getBoundingClientRect(); return r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1 && r.height > 20; }"
    try:
        bad = []
        T = page(ctx, 'GERİ-ARAYÜZ', errs, 'GeriArayuz'); T.goto(URL + '?touch=1'); T.wait_for_timeout(700)
        if T.is_visible('#accOv'): T.click('#accGuest'); T.wait_for_timeout(200)
        T.evaluate("() => { const now = Date.now(); localStorage.setItem('spk_rejoin', JSON.stringify({ v: 1, c: 'K7M2Q', h: 'x', m: 'mm', k: 'k'.repeat(16), id: 'p2', n: 'GeriArayuz', mo: 'dm', rk: '', t: now - 75000, e: now + 600000 })); rjMenu(); }")
        tr0 = T.evaluate("() => [!$('rjBan').classList.contains('hidden'), $('btnRejoin').textContent, $('rjInfo').textContent]")
        T.evaluate("() => setLang('en')"); T.wait_for_timeout(1300)
        b1 = T.evaluate("(t) => [$('btnRejoin').textContent, $('rjInfo').textContent, $('rjForget').textContent, TRK('#rjBan')]".replace('TRK', '(' + TRK + ')'), None)
        fbn = [T.evaluate(FIT, '#btnRejoin'), T.evaluate(FIT, '#btnPlay'), T.evaluate(FIT, '#btnSettings')]
        if SHOTS: T.screenshot(path=SHOTS + '/6a_menu_banner_tel_en.png')
        # BAĞLANTI KOPTU (maçta, sayaçlı) · MAÇA GERİ DÖNÜLÜYOR (menüden)
        T.evaluate("() => { RJ.auto = { t0: performance.now() - 20000, n: 3, nf: 0, busy: true, timer: 0 }; rjOvShow('auto'); }"); T.wait_for_timeout(300)
        o1 = T.evaluate("(trk) => [$('rjOvT').textContent, $('rjOvS').textContent, $('rjOvMenu').textContent, $('rjOvN').textContent.startsWith('The match is still running'), parseFloat($('rjOvF').style.width) < 80, trk('#rjOv')]".replace('trk(', '(' + TRK + ')('))
        fo = [T.evaluate(FIT, '#rjOv .panel'), T.evaluate(FIT, '#rjOvMenu')]
        if SHOTS: T.screenshot(path=SHOTS + '/6a_reconnect_tel_en.png')
        T.evaluate("() => { RJ.auto = null; rjOvShow('go'); rjOvStatus(tl('Bağlandı — maç yükleniyor…')); }"); T.wait_for_timeout(200)
        o2 = T.evaluate("() => [$('rjOvT').textContent, $('rjOvMenu').textContent, $('rjOvN').textContent, $('rjOvD').textContent, $('rjOv').classList.contains('ind')]")
        T.evaluate("() => rjOvHide()")
        # açık oda listesi + bilgi satırı · ayarlar → bölge · HUD uyarıları
        T.evaluate("() => { uiShow('scr-pub'); $('pubInfo').textContent = 'Açık oda: 3 · Dereceli: 0 · Oyuncu: 5 · Bölgen: ' + rgName('EU'); pubListRender([{ code: 'AAAAA', n: 'Ali', p: 3, mx: 10, rg: 'EU', ping: 42 }, { code: 'BBBBB', n: 'Ayşe', p: 1, mx: 10, rg: 'TR', ping: 160, rk: 1 }, { code: 'CCCCC', n: 'Bob', p: 2, mx: 10, rg: 'NA', ping: null }], 'AAAAA'); }")
        T.wait_for_timeout(300)
        pb = T.evaluate("(trk) => [$('pubInfo').textContent, document.querySelectorAll('#pubList .pubr').length, $('pubList').textContent.includes('42 ms'), trk('#scr-pub .panel > :not(#pubList)')]".replace('trk(', '(' + TRK + ')('))
        if SHOTS: T.screenshot(path=SHOTS + '/6a_publist_tel_en.png')
        T.evaluate("() => { uiShow('scr-menu'); openSettings(); $('stRegion').scrollIntoView({ block: 'center' }); }"); T.wait_for_timeout(300)
        st = T.evaluate("(trk) => [$('stRegion').options[0].textContent, $('stRegion').options[2].textContent, $('stRegion').closest('.setrow').innerText, trk('#stRegion, #stRegion + .note, #stRegion ~ span')]".replace('trk(', '(' + TRK + ')('))
        T.evaluate("() => closeSettings()")
        hu = T.evaluate("() => [tl('GeriX BAĞLANTISI KOPTU — BOT OYNUYOR'), tl('GeriX GERİ DÖNDÜ'), tl('GeriX maça geri döndü'), tl('PİNG'), tl('Oylamayla maçtan atıldın — bu maça geri dönemezsin.'), tl('Maça geri döndün!')]")
        T.evaluate("() => setLang('tr')")
        if tr0[:2] != [True, '⟲ MAÇA GERİ DÖN'] or not re.match(r'^Oda K7M2Q · DEATHMATCH · bağlantı 7\d sn önce koptu$', tr0[2]) or b1[0] != '⟲ REJOIN MATCH' or b1[2] != '✕ DISMISS' \
           or not re.match(r'^Room K7M2Q · DEATHMATCH · disconnected 7\d s ago$', b1[1]) or b1[3] or fbn != [True, True, True]:
            bad.append(f'menü bandı TR {tr0} / EN {b1} / telefonda sığıyor {fbn}')
        if o1[:4] != ['CONNECTION LOST', 'reconnecting… (3)', 'MAIN MENU', True] or not o1[4] or o1[5] or fo != [True, True]: bad.append(f'BAĞLANTI KOPTU ekranı EN {o1} / telefonda {fo}')
        if o2 != ['REJOINING MATCH', 'CANCEL', 'Room K7M2Q · DEATHMATCH', 'Connected — loading the match…', True]: bad.append(f'geri dönülüyor ekranı EN {o2}')
        if pb[0] != 'Public rooms: 3 · Ranked: 0 · Players: 5 · Your region: Europe' or pb[1] != 3 or not pb[2] or pb[3]: bad.append(f'açık oda listesi EN {pb}')
        if not st[0].startswith('Automatic · ') or st[1] != 'EU · Europe' or 'REGION' not in st[2] or st[3]: bad.append(f'bölge ayarı EN {st}')
        if hu != ['GeriX LOST CONNECTION — A BOT IS PLAYING', 'GeriX IS BACK', 'GeriX is back in the match', 'PING', 'You were kicked from the match by vote — you cannot return to it.', 'You are back in the match!']: bad.append(f'HUD / bildirim çevirileri {hu}')
        if bad: fail('MAÇA GERİ DÖN arayüzü: ' + ' · '.join(bad))
        else: ok('MAÇA GERİ DÖN arayüzü: İngilizcede menü bandı, BAĞLANTI KOPTU / geri dönülüyor ekranları, açık oda listesi, bölge ayarı ve HUD uyarılarında Türkçe kalmadı · telefonda (844×390) bant, OYNA ve ekran sığıyor')
    except Exception as e: fail('MAÇA GERİ DÖN arayüzü: ' + str(e)[:300])
    report_errs(errs, 'maça geri dön arayüzü')
    ctx.close()

    # ---------- 6e) HOST GÖÇÜ arayüzü: HOST AYRILDI (bye: yeni host'a bağlanılıyor, diğerleri bekleniyor) · BAĞLANTI KOPTU (yeni host deneniyor / sıradaki host sensin) · YENİ HOST SENSİN (bekleme,
    #      BEKLEMEDEN DEVAM) · masaüstü (1280×720) ve telefonda (844×390) sığar · İngilizcede yeni metinlerde Türkçe kalmaz · HUD / bildirim / yardım çevirileri ----------
    errs = []
    cdk = b.new_context(viewport={'width': 1280, 'height': 720}); ctl = b.new_context(viewport={'width': 844, 'height': 390}, has_touch=True, is_mobile=True)
    MGFAKE = """(k) => { const now = performance.now();
        if (k === 'host') { NET.mode = 'host'; for (const id of ['b1', 'b2']) { const p = S.pmap[id]; if (p) { p.isBot = false; p.ctrl = 'remote'; } } MG.wait = { b1: 1 }; MG.hold = now + 1e6; mgOvShow(); return; }
        MG.cl = { t0: now + 1e6, why: k === 'bye' ? 'bye' : 'lost', list: [['p2', 'x', 'Ayse']], i: 0, n: 2, cur: 'Ayse', oldName: 'Mehmet', match: true, pend: k === 'pend', wait: k === 'wait' ? 1 : 0, ok: 0, dead: {}, timer: 0, dial: null }; mgOvShow(); }"""
    MGOFF = "() => { mgStop(); MG.hold = 0; MG.wait = {}; NET.mode = 'off'; for (const id of ['b1', 'b2']) { const p = S.pmap[id]; if (p) { p.isBot = true; p.ctrl = 'bot'; } } mgOvHide(); }"
    OV = "() => [$('rjOvT').textContent, $('rjOvS').textContent, $('rjOvD').textContent, $('rjOvN').textContent, $('rjOvMenu').textContent, $('rjOv').classList.contains('mg'), UI.rjOpen]"
    try:
        bad = []
        for X, tag in ((cdk, 'pc'), (ctl, 'tel')):
            T = page(X, 'GÖÇ-ARAYÜZ-' + tag, errs, 'GocArayuz')
            if tag == 'tel': T.goto(URL + '?touch=1'); T.wait_for_timeout(700)
            if T.is_visible('#accOv'): T.click('#accGuest'); T.wait_for_timeout(200)
            T.evaluate("() => { NET.mode = 'off'; G.myId = 'h'; launchGame(buildRoster([{ id: 'h', name: 'GocArayuz', team: 0, agent: 'ignis', cos: SHOP.cos() }], { teamSize: 2, fill: true, mode: 'bomb' }), { teamSize: 2, fill: true, diff: 'normal', map: 0, mode: 'bomb' }); cineStop(false); S.phase = 'live'; S.phaseT = 90; }")
            T.wait_for_timeout(400)
            for lang in ('tr', 'en'):
                T.evaluate(f"() => setLang('{lang}')"); T.wait_for_timeout(300)
                for k in ('bye', 'lost', 'pend', 'wait', 'host'):
                    T.evaluate(MGFAKE, k); T.wait_for_timeout(350)
                    o = T.evaluate(OV)
                    fit = [T.evaluate(FIT, '#rjOv .panel'), T.evaluate(FIT, '#rjOvMenu')]
                    trk = T.evaluate("(trk) => trk('#rjOv')".replace('trk(', '(' + TRK + ')('))
                    if SHOTS and (k in ('bye', 'lost', 'host')) and ((tag == 'pc' and lang == 'tr') or (tag == 'tel' and lang == 'en')): T.screenshot(path=SHOTS + f'/6b_gocu_{k}_{tag}_{lang}.png')
                    want = {'tr': {'bye': ['HOST AYRILDI', 'yeni host: Ayse — bağlanılıyor… (2)', 'Mehmet oyundan ayrıldı', 'ANA MENÜ'], 'lost': ['BAĞLANTI KOPTU', 'yeniden bağlanılıyor… (2)', 'Host yanıt vermiyor — yeni host deneniyor: Ayse', 'ANA MENÜ'],
                                   'pend': ['BAĞLANTI KOPTU', 'yeniden bağlanılıyor… (2)', 'Host yanıt vermiyor — sıradaki host sensin', 'ANA MENÜ'], 'wait': ['HOST AYRILDI', 'Diğer oyuncular bekleniyor…', 'yeni host: Ayse', 'ANA MENÜ'],
                                   'host': ['YENİ HOST SENSİN', 'oyuncular yeniden bağlanıyor… (1/2)', '', 'BEKLEMEDEN DEVAM']},
                            'en': {'bye': ['HOST LEFT', 'new host: Ayse — connecting… (2)', 'Mehmet left the game', 'MAIN MENU'], 'lost': ['CONNECTION LOST', 'reconnecting… (2)', 'The host does not answer — trying the new host: Ayse', 'MAIN MENU'],
                                   'pend': ['CONNECTION LOST', 'reconnecting… (2)', 'The host does not answer — you are next in line to host', 'MAIN MENU'], 'wait': ['HOST LEFT', 'Waiting for the other players…', 'new host: Ayse', 'MAIN MENU'],
                                   'host': ['YOU ARE THE NEW HOST', 'players reconnecting… (1/2)', '', 'CONTINUE NOW']}}[lang][k]
                    if [o[0], o[1], o[2], o[4]] != want or not o[3] or o[5] != (k != 'lost' and k != 'pend') or not o[6] or fit != [True, True] or (lang == 'en' and trk): bad.append(f'{tag} {lang} {k}: {o} sığıyor {fit} türkçe {trk!r}')
                    T.evaluate(MGOFF); T.wait_for_timeout(150)
            if T.evaluate("() => [UI.rjOpen, MG.cl, MG.hold]") != [False, None, 0]: bad.append(f'{tag}: ekran kapanmadı')
            # HUD uyarısı (oyun içinde) + çeviriler
            T.evaluate("() => setLang('en')"); T.evaluate("() => { showMsg(null, 'Ayse YENİ HOST OLDU'); }"); T.wait_for_timeout(300)
            if SHOTS: T.screenshot(path=SHOTS + f'/6b_hud_uyari_{tag}_en.png')
            hu = T.evaluate("""() => [tl('Ayse YENİ HOST OLDU'), tl('Ayse yeni host oldu'), tl('Host ayrıldı — yeni host sensin. Oda kodu aynı: ABCDE'), tl('Yeni host sensin — maç devam ediyor'), tl('Host hâlâ bağlı — tekrar dene.'),
                tl("MODLAR DURDU — modlar yalnızca eski host'ta çalışıyordu"), tl('Lobi yeni host\\'la sürecek — oda kodu aynı.'), $('helpEN').textContent.includes('IF THE HOST LEAVES: NEW HOST'), $('helpTR').textContent.includes('HOST AYRILIRSA: YENİ HOST')]""")
            T.evaluate("() => setLang('tr')")
            if hu != ['Ayse IS THE NEW HOST', 'Ayse is the new host', 'The host left — you are the new host. Same room code: ABCDE', 'You are the new host — the match goes on', 'The host is still connected — try again.',
                      'MODS STOPPED — mods only ran on the old host', 'The lobby continues with the new host — same room code.', True, True]: bad.append(f'{tag} çeviriler / yardım {hu}')
            T.evaluate("() => uiBackToMenu()")
        if bad: fail('HOST GÖÇÜ arayüzü: ' + ' · '.join(bad))
        else: ok('HOST GÖÇÜ arayüzü: HOST AYRILDI (yeni host\'a bağlanılıyor / diğerleri bekleniyor), BAĞLANTI KOPTU (yeni host deneniyor / sıradaki host sensin) ve YENİ HOST SENSİN (BEKLEMEDEN DEVAM) masaüstünde ve telefonda sığıyor, İngilizcede Türkçe kalmadı · HUD uyarısı, bildirimler ve yardım (TR + EN) çevrili')
    except Exception as e: fail('HOST GÖÇÜ arayüzü: ' + str(e)[:300])
    report_errs(errs, 'host göçü arayüzü')
    cdk.close(); ctl.close()

    # ---------- 6f) inceleme düzeltmeleri (telefon 844×390, kol, İngilizce): skor tabloları (klasik, deathmatch, parkur; 10 oyuncu) üst düğme sırasının
    #      altından başlar ve ekrana sığar · maç sonu ANA MENÜ düğmesi hep görünür · duraklatma menüsünde TELSİZ / EMOTE (kolla ✕; takımsız modda EMOTE) ·
    #      PROFİL "DERECELİ ›" kolla seçilir · PROFİL kilit yazıları İngilizce ("öldürme" bozulmaz) + eksik çeviriler · aynı maç başka sekmede sürüyorsa
    #      MAÇA GERİ DÖN gizli, sekme kapanınca görünür · normal açık oda araması dereceli odaya girmez ----------
    errs = []
    ctx = b.new_context(viewport={'width': 844, 'height': 390}, has_touch=True, is_mobile=True)
    try:
        bad = []
        T = page(ctx, 'DÜZ-TEL', errs, 'Duzeltici', init=PADMOCK); T.goto(URL + '?touch=1'); T.wait_for_timeout(700)
        if T.is_visible('#accOv'): T.click('#accGuest'); T.wait_for_timeout(200)
        GO = "(m) => { if (G.running) uiEndGame(); NET.mode = 'off'; G.myId = 'h'; const c = { teamSize: 5, fill: true, diff: 'normal', map: 0, mode: m }; const ro = buildRoster([{ id: 'h', name: 'Duzeltici', team: 0, agent: 'ignis', cos: SHOP.cos() }], c); launchGame(m === 'dm' ? dmRoster(ro.filter(r => !r.bot), c) : ro, c); cineStop(false); S.phase = 'live'; S.phaseT = 90; for (const p of S.players) { p.ptl = 'kaptan'; p.plv = 37; } }"
        FIT = "() => { UI.board = true; UIS.sbBox = null; render(1/60); const k = hudScale(), b = UIS.sbBox || [-99, 0]; UI.board = false; return [S.players.length, Math.round(b[0] * k) >= 46, Math.round((b[0] + b[1]) * k) <= innerHeight]; }"
        fits = []
        for m in ('bomb', 'dm', 'pk'):
            T.evaluate(GO, m); T.wait_for_timeout(300)
            fits.append(T.evaluate(FIT))
            if SHOTS and m == 'bomb': T.evaluate("() => { UI.board = true; }"); T.wait_for_timeout(250); T.screenshot(path=SHOTS + '/7_skor_tel.png'); T.evaluate("() => { UI.board = false; }")
        if fits != [[10, True, True]] * 3: bad.append(f'skor tablosu 844×390\'a sığmıyor / üst düğmelerin altında değil (oyuncu, üst ≥ 46, alt ≤ 390) {fits}')
        # duraklatma menüsü: TELSİZ / EMOTE (deathmatch'te yalnızca EMOTE) → kutu açılır
        pm = []
        for m, lbl, tab in (('bomb', 'TELSİZ / EMOTE', 'r'), ('dm', 'EMOTE', 'e')):
            T.evaluate(GO, m); T.evaluate("() => togglePause(true)"); T.wait_for_timeout(200)
            pm.append(T.evaluate("() => [!$('btnPauseComm').classList.contains('hidden'), $('btnPauseComm').textContent.trim(), padList($('pause')).includes($('btnPauseComm'))]") + [lbl])
            T.click('#btnPauseComm'); T.wait_for_timeout(200)
            pm.append(T.evaluate("() => [UI.pauseOpen, UI.emoteOpen, CUI.tab, !$('emoteBox').classList.contains('hidden')]") + [tab])
            T.evaluate("() => commToggle(false)")
        if pm != [[True, 'TELSİZ / EMOTE', True, 'TELSİZ / EMOTE'], [False, True, 'r', True, 'r'], [True, 'EMOTE', True, 'EMOTE'], [False, True, 'e', True, 'e']]: bad.append(f'duraklatma menüsünde TELSİZ / EMOTE {pm}')
        # kol (touchpad'siz): OPTIONS → ↓ ↓ → ✕ = TELSİZ / EMOTE kutusu · Xbox düzeninde de MENU yazar
        T.evaluate(GO, 'bomb'); T.evaluate("() => { G.paused = false; }")
        T.evaluate(PCON); until(T, "() => PAD.idx === 0", 20); T.wait_for_timeout(200)
        ptap(T, 9); T.wait_for_timeout(200)
        pd = [T.evaluate("() => UI.pauseOpen")]
        for _ in range(4):
            if T.evaluate("() => PAD.foc && PAD.foc.id") == 'btnPauseComm': break
            ptap(T, 13)
        pd.append(T.evaluate("() => PAD.foc && PAD.foc.id")); ptap(T, 0); T.wait_for_timeout(200)
        pd.append(T.evaluate("() => [UI.pauseOpen, UI.emoteOpen, !!(PAD.foc && PAD.foc.closest('#emoteBox'))]"))
        pd.append(T.evaluate("() => [PAD_XB.emote, PAD_XB.radio]"))
        T.evaluate("() => { commToggle(false); __pad.connected = false; window.dispatchEvent(new Event('gamepaddisconnected')); }")
        if pd != [True, 'btnPauseComm', [False, True, True], ['MENU', 'MENU']]: bad.append(f'kolla duraklatma menüsünden TELSİZ / EMOTE {pd}')
        # maç sonu: içerik uzun, ANA MENÜ düğmesi ekranda (altta yapışık)
        T.evaluate("() => { S.score = [11, 4]; S.matchWinner = 0; S.phase = 'over'; S.phaseT = 0; }")
        en = until(T, "() => G.overShown && !$('end').classList.contains('hidden')", 40); T.wait_for_timeout(2500)
        eb = T.evaluate("() => { const r = $('btnEndMenu').getBoundingClientRect(), pn = $('end').firstElementChild; return [r.top >= 0, r.bottom <= innerHeight, r.height >= 30, pn.scrollHeight > pn.clientHeight, document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === $('btnEndMenu')]; }")
        if SHOTS: T.screenshot(path=SHOTS + '/7_mac_sonu_tel.png')
        if not en or eb != [True, True, True, True, True]: bad.append(f'maç sonu düğmesi telefonda görünmüyor {en} {eb}')
        T.evaluate("() => uiBackToMenu()")
        # PROFİL: DERECELİ › kolla seçilir · İngilizce kilit yazıları
        T.click('#btnProf'); T.wait_for_timeout(200)
        pr = [T.evaluate("() => padList($('scr-prof')).includes($('prRk'))")]
        T.evaluate("() => setLang('en')"); T.click('#prTabs button[data-tab=t]'); T.wait_for_timeout(300)
        lk = T.evaluate("() => [...document.querySelectorAll('#prGrid .pri.lk small')].map(e => e.textContent)")
        pr.append('🔒 50 kills with the Atmaca' in lk and '🔒 25 sword kills' in lk and not any(('died' in x or 'öldür' in x or 'Seviye' in x) for x in lk))
        if SHOTS: T.screenshot(path=SHOTS + '/7_profil_tel_en.png')
        tr_ = T.evaluate("""() => [tl('TAKIM ARKADAŞININ CANINI ALDIN!  ·  Ali öldü'), tl('Atmaca ile 50 öldürme'), tl('Herkes herkese karşı · ilk 30 öldürme kazanır'), tl('Tüfek · 40 hasar · 9.75/sn · 25 mermi'),
            tl('Keskin Nişancı · TEK ATAR · 0.6/sn · 5 mermi'), tl('🔒 ' + SWORD_TIERS[3].n.toUpperCase()), tl(' Bağlı oyuncu: 1. Arkadaşın farklı ağdan bağlanamıyorsa '), tl('Bağlantı ayarları'),
            tl("Oda bulunamadı. Kodu kontrol et; host'un oyunu açık ve lobide olmalı. (Host telefondaysa kodu paylaşırken oyunu arka planda bırakmasın.)"), tl('Dereceli maç sen yokken bitti')]""")
        T.evaluate("() => setLang('tr')")
        pr.append(tr_ == ['YOU HURT A TEAMMATE!  ·  Ali died', '50 kills with the Atmaca', 'Free for all · first to 30 kills wins', 'Rifle · 40 dmg · 9.75/s · 25 rounds',
                          'Sharpshooter · ONE-SHOT · 0.6/s · 5 rounds', '🔒 IRON SWORD', ' Connected players: 1. If a friend on another network cannot connect: ', 'Connection settings',
                          "Room not found. Check the code; the host's game must be open and in the lobby. (If the host is on a phone, they should keep the game open while sharing the code.)", 'The ranked match ended while you were away'])
        if pr != [True, True, True]: bad.append(f'PROFİL kol / İngilizce kilit yazıları / çeviriler {pr} {lk[:4]} {tr_}')
        T.evaluate("() => uiShow('scr-menu')")
        # başka sekme bu maçı oynuyor (kaydı son saniyelerde o tazeledi) → MAÇA GERİ DÖN gizli · o sekme kapanınca görünür
        T2 = page(ctx, 'DÜZ-SEKME2', errs, 'Duzeltici')
        T2.evaluate("() => { const now = Date.now(); localStorage.setItem('spk_rejoin', JSON.stringify({ v: 1, c: 'K7M2Q', h: 'x', m: 'mm', k: 'k'.repeat(16), id: 'p2', n: 'Duzeltici', mo: 'bomb', rk: '', t: now, e: now + 600000, tb: RK_TAB })); }")
        T.evaluate("() => rjMenu()"); tb = [T.evaluate("() => $('rjBan').classList.contains('hidden')")]
        T2.close(); T.wait_for_timeout(1300)
        tb.append(T.evaluate("() => !$('rjBan').classList.contains('hidden')"))
        T.evaluate("() => { const r = JSON.parse(localStorage.getItem('spk_rejoin')); r.tb = 'baskasekme'; r.t = Date.now() - 7000; localStorage.setItem('spk_rejoin', JSON.stringify(r)); rjMenu(); }")
        tb.append(T.evaluate("() => !$('rjBan').classList.contains('hidden')")) # 6 sn'den uzun tazelenmedi: o sekme artık oynamıyor
        T.evaluate("() => { localStorage.removeItem('spk_rejoin'); rjMenu(); }")
        if tb != [True, True, True]: bad.append(f'başka sekmede süren maç için bant (gizli, kapanınca görünür, bayatlayınca görünür) {tb}')
        # açık oda araması: normal arama dereceli odaya girmez, "Dereceli oda ara" yalnızca dereceliye
        qm = T.evaluate("""async () => { const o = PUB.list, out = [];
            PUB.list = async () => [{ code: 'RKAAA', n: 'Dereceli', p: 3, mx: 10, g: false, rk: true, rg: rgMine(), h: '' }, { code: 'NRBBB', n: 'Normal', p: 1, mx: 10, g: false, rk: false, rg: rgMine(), h: '' }];
            try { for (const rk of [false, true]) { PUB.rk = rk; let got = null; await PUB.quickJoin('Duzeltici', { status() { }, info() { }, list(c) { if (!got) got = c.map(r => r.code); PUB.cancelled = true; }, joined() { }, hosted() { }, fail() { } }); out.push(got); } }
            finally { PUB.list = o; PUB.rk = false; PUB.cancelled = false; PUB.searching = false; } return out; }""")
        if qm != [['NRBBB'], ['RKAAA']]: bad.append(f'açık oda araması: normal arama dereceli odaya girdi / dereceli arama {qm}')
        if bad: fail('inceleme düzeltmeleri (telefon / kol / İngilizce): ' + ' · '.join(bad))
        else: ok('inceleme düzeltmeleri: skor tabloları (klasik, deathmatch, parkur; 10 oyuncu) 844×390\'a sığdı, üst düğmelerin altında · duraklatma menüsünde TELSİZ / EMOTE (deathmatch\'te EMOTE), kolla OPTIONS → ↓ → ✕ · maç sonu ANA MENÜ telefonda görünür · PROFİL DERECELİ › kolla, İngilizce kilit yazıları ("öldürme" bozulmadı) ve eksik çeviriler · başka sekmede süren maç için MAÇA GERİ DÖN gizli, sekme kapanınca görünür · normal arama dereceli odaya girmedi')
    except Exception as e: fail('inceleme düzeltmeleri: ' + str(e)[:300])
    report_errs(errs, 'inceleme düzeltmeleri')
    ctx.close()

    # ---------- 7) admin paneli (OZN): gems ver/sil, yetkisiz yazma, oyun içi güçler ----------
    errs = []
    ca = b.new_context(viewport={'width': 960, 'height': 540}); cb = b.new_context(viewport={'width': 960, 'height': 540})
    try:
        A = page(ca, 'ADMİN', errs, 'OZN'); B = page(cb, 'HEDEF', errs, 'Hedef1')
        A.evaluate("async () => { await ACC.signUp('OZN', 'sifre123'); FR.onLogin(); SHOP.load(); }")
        B.evaluate("async () => { await ACC.signUp('Hedef1', 'sifre123'); FR.onLogin(); SHOP.load(); }")
        if not until(A, "() => !document.getElementById('btnAdmin').classList.contains('hidden')", 20): fail('admin: OZN hesabında ADMİN düğmesi görünmedi')
        B.wait_for_timeout(1300)
        if B.is_visible('#btnAdmin'): fail('admin: admin olmayan hesapta ADMİN düğmesi görünüyor')
        g0 = B.evaluate("() => SHOP.prof.gems")
        A.click('#btnAdmin'); A.fill('#admNick', 'hedef1'); A.fill('#admAmt', '1000'); A.click('#admGive')
        if not until(A, "() => document.getElementById('admGemMsg').textContent.startsWith('✓')", 20): fail('admin: gems gönderilemedi: ' + A.evaluate("() => document.getElementById('admGemMsg').textContent"))
        B.evaluate("() => SHOP.claimGifts()")
        if not until(B, f"() => SHOP.prof.gems === {g0} + 1000", 20): fail(f'admin: hedef oyuncuya 1000 gems işlenmedi ({g0} → ' + str(B.evaluate("() => SHOP.prof.gems")) + ')')
        A.fill('#admAmt', '300'); A.click('#admTake'); until(A, "() => document.getElementById('admGemMsg').textContent.startsWith('✓')", 20)
        B.evaluate("() => SHOP.claimGifts()")
        if not until(B, f"() => SHOP.prof.gems === {g0} + 700", 20): fail('admin: gems silme işlenmedi')
        if B.evaluate("async () => { try { await ACC.db('PUT', 'gk/' + admKey('OZN') + '/x', { g: 5 }); return 'yazdı'; } catch (e) { return 'red'; } }") != 'red': fail('admin: admin olmayan hesap başkasına gems yazabildi')
        else: ok('admin paneli: OZN gems verip silebiliyor, hedefe işleniyor, başkası yazamıyor')
        A.click('#admClose')
        # oyun içi güçler (tek oyunculu)
        A.evaluate("""() => { const A=['vex','ignis','mist','aegis','pulse'], B=['chrono','terra','vital','volt','phantom'], roster=[];
            A.forEach((a,j)=>roster.push({id:j?'x'+j:'h',name:j?a:'OZN',team:0,agent:a,bot:j>0})); B.forEach((a,j)=>roster.push({id:'y'+j,name:a,team:1,agent:a,bot:true}));
            NET.mode='off'; G.myId='h'; launchGame(roster, {teamSize:5, fill:true, diff:'kolay', map:0}); try { cineStop(false); } catch (e) {} S.phase='live'; S.phaseT=120; }""")
        r = A.evaluate("""() => { for (const c of ['hp','ar','am','spd','dmg','dmg','gun']) admGame(c); const me=S.pmap.h, e=S.pmap.y0;
            const sp0 = playerSpeed({ ...me, admSpd: 1 }, me.input), sp1 = playerSpeed(me, me.input);
            let d = 0; const oh = handleEvent; window.handleEvent = ev => { if (ev.k==='hit' && ev.t==='y0') d = ev.d; return oh(ev); };
            e.armor = 0; damage(e, 10, me, 'classic'); window.handleEvent = oh;
            const buy = buyItem(S.pmap.x1, 'admin'); render(1/60);
            return { hp: me.hp, ar: me.armor, res: me.ammo.classic.res, sp: Math.round(sp1 / sp0 * 10) / 10, d, pri: me.primary, slot: me.slot, buy }; }""")
        if r != {'hp': 200, 'ar': 50, 'res': 136, 'sp': 1.5, 'd': 50, 'pri': 'admin', 'slot': 1, 'buy': False}: fail(f'admin: oyun içi güçler beklenen gibi değil: {r}')
        else: ok('admin paneli: can, kalkan, mermi, hız, atak gücü ve admin silahı çalışıyor; admin silahı satın alınamıyor')
    except Exception as e: fail('admin paneli: ' + str(e)[:300])
    report_errs(errs, 'admin paneli')
    ca.close(); cb.close()

    # ---------- 7b) İLERLEME bulut birleştirme (Firebase taklidi): iki cihaz aynı hesap, biri çevrimdışı oynayıp aynı pass kademesini de almış →
    #      birleşince maçlar ve XP toplanır, ödüller iki kez sayılmaz, tekrar eşitleme bir şey değiştirmez, öbür cihaz da aynısını alır ----------
    errs = []
    ca = b.new_context(viewport={'width': 960, 'height': 540}); cb = b.new_context(viewport={'width': 960, 'height': 540})
    try:
        bad = []
        D1 = page(ca, 'BULUT-1', errs, 'Bulutcu'); D2 = page(cb, 'BULUT-2', errs, 'Bulutcu')
        MI = "(g) => progMatchEnd({ mo: 'gg', mp: 'X', r: 'l', place: 0, sc: '1–2', k: 0, d: 2, dm: 100, a: 0, hk: 0, hh: 0, sh: 0, hi: 0, pln: 0, df: 0, ace: 0, cl: 0, bs: 0, wb: 0, sw: 0, rw: 0, wk: {}, mvp: 0, pkr: 0, tm: 60, ot: 0, g: SHOP.award('lose', 0) })"
        T0 = "window.__progNow = new Date(2026, 11, 15, 12).getTime();"
        D1.evaluate("async () => { " + T0 + " await ACC.signUp('Bulutcu', 'sifre123'); FR.onLogin(); SHOP.load(); }")
        D1.evaluate("() => { const f = " + MI + "; f(); f(); const P = SHOP.prof.pg; P.bx = Math.max(P.bx, 1000); progClaimTier(1); SHOP.save(); }")
        if not until(D1, "async () => { const c = await ACC.db('GET', 'users/' + ACC.uid + '/prof'); return !!(c && c.pg && c.pg.bc && c.pg.bc.includes(1) && c.pg.h && c.pg.h.length === 2); }", 40): raise Exception('1. cihazın ilerlemesi buluta yazılmadı')
        d1 = D1.evaluate("() => [SHOP.prof.gems, SHOP.prof.pg.x, SHOP.prof.v]")
        # 2. cihaz: aynı hesap ama çevrimdışı (buluta yazmaz): bir maç + aynı kademe 1 + kademe 2 (sprey)
        D2.evaluate("async () => { " + T0 + " await ACC.signIn('Bulutcu', 'sifre123'); FR.acc = true; FR.uid = ACC.uid; FR.nick = ACC.nick; SHOP._ps = SHOP.pushSoon; SHOP.pushSoon = () => { }; SHOP.load(); }")
        d2 = D2.evaluate("() => { const f = " + MI + "; f(); const P = SHOP.prof.pg; P.bx = 2000; progClaimTier(1); progClaimTier(2); SHOP.save(); return [SHOP.prof.gems, P.x, SHOP.prof.v, profHas('s', 's1')]; }")
        m2 = D2.evaluate("async () => { SHOP.pushSoon = SHOP._ps; await ACC.sync('menu', ''); const Q = SHOP.prof, P = Q.pg; return [Q.gems, P.x, P.h.length, new Set(P.h.map(e => e.i)).size, P.bc.slice().sort((a, b) => a - b).join(','), profHas('s', 's1'), P.bx, P.t.m, P.t.l, (P.md.gg || {}).m]; }")
        m2b = D2.evaluate("async () => { await ACC.sync('menu', ''); await new Promise(r => setTimeout(r, 900)); await ACC.sync('menu', ''); const Q = SHOP.prof, P = Q.pg; return [Q.gems, P.x, P.h.length, P.bc.length]; }")
        m1 = D1.evaluate("async () => { await new Promise(r => setTimeout(r, 900)); await ACC.sync('menu', ''); const Q = SHOP.prof, P = Q.pg; return [Q.gems, P.x, P.h.length, P.bc.slice().sort((a, b) => a - b).join(','), profHas('s', 's1')]; }")
        # 150 başlangıç + 3 yenilgi × 30 + kademe 1 (50) bir kez = 290 · XP 3 × 80 (silah yarışı yenilgisi) · kademe 2 yalnızca 2. cihazda alınmıştı → sprey ikisinde de
        if d1[:2] != [260, 160] or d2[:2] != [230, 80] or not d2[3]: bad.append(f'başlangıç {d1} {d2}')
        if m2 != [290, 240, 3, 3, '1,2', True, 2000, 3, 3, 3]: bad.append(f'2. cihaz birleşme {m2}')
        if m2b != [290, 240, 3, 2]: bad.append(f'tekrar eşitleme bir şey değiştirmemeli {m2b}')
        if m1 != [290, 240, 3, '1,2', True]: bad.append(f'1. cihaz birleşen ilerlemeyi almadı {m1}')
        # Firebase trafiği: 15 sn'lik eşitleme profili (birkaç KB) yalnızca başka cihaz yazınca indirir (users/<uid>/pv damgası); arkadaş / gelen kutusu her seferinde
        LOG = "() => { FR.tick = () => { }; window.__dbl = []; if (!ACC._db0) { ACC._db0 = ACC.db; ACC.db = function (m, p, b, q) { window.__dbl.push(m + ' ' + String(p).split('/').slice(2).join('/')); return ACC._db0.call(this, m, p, b, q); }; } }"
        GETS = "async () => { window.__dbl.length = 0; await ACC.sync('menu', ''); const L = window.__dbl; return [L.filter(x => x === 'GET prof').length, L.includes('GET friends'), L.includes('GET inbox'), L.includes('GET pv')]; }"
        D1.evaluate(LOG); D2.evaluate(LOG); D1.wait_for_timeout(1500) # (1. cihazın bekleyen yazması bitsin)
        g1 = D1.evaluate(GETS) # son eşitlemeden beri kimse yazmadı: profil inmez
        D2.evaluate("() => { SHOP.prof.gems += 7; SHOP.bump(); }")
        pw = until(D2, "async () => { const c = await ACC._db0('GET', 'users/' + ACC.uid + '/pv'); return c === ACC.pv && String(c).indexOf(SHOP.prof.v + '.') === 0; }", 40)
        g2 = D1.evaluate(GETS) # 2. cihaz yazdı (damga değişti): profil iner, birleşir
        g3 = D1.evaluate("() => SHOP.prof.gems")
        if g1 != [0, True, True, True] or not pw or g2 != [1, True, True, True] or g3 != 297: bad.append(f'Firebase trafiği: değişmeyen profil indirildi / değişen inmedi {g1} {pw} {g2} {g3}')
        if bad: fail('İLERLEME bulut: ' + ' · '.join(bad))
        else: ok('İLERLEME bulut: iki cihazda oynanan maçlar ve XP birleşti (3 maç, 240 XP), iki cihazda alınan aynı pass kademesi bir kez sayıldı (290 gems), yalnızca bir cihazda alınan kademenin spreyi ikisinde de, tekrar eşitleme değiştirmedi · eşitleme profili yalnızca diğer cihaz yazınca indirdi (pv damgası)')
    except Exception as e: fail('İLERLEME bulut: ' + str(e)[:300])
    report_errs(errs, 'ilerleme bulut')
    ca.close(); cb.close()

    # ---------- 7c) DERECELİ sıralama (Firebase taklidi): iki arkadaş hesap birbirinin derecesini görür (users/<uid>/p/sm), DERECE / SEVİYE sırası;
    #      GENEL: lb kuralı yokken "yakında" ve hiç yazılmaz, kural eklenince (taklit) kendiliğinden açılır, herkes kendi kaydını yazar, liste görünür ----------
    errs = []
    ca = b.new_context(viewport={'width': 1100, 'height': 680}); cb = b.new_context(viewport={'width': 1100, 'height': 680})
    DUMP = lambda: json.loads(urllib.request.urlopen(f'http://127.0.0.1:{FBP}/dump').read())['db']
    try:
        bad = []
        A = page(ca, 'SIRA-A', errs, 'Siralama1'); B = page(cb, 'SIRA-B', errs, 'Siralama2')
        A.evaluate("async () => { await ACC.signUp('Siralama1', 'sifre123'); FR.onLogin(); SHOP.load(); }")
        B.evaluate("async () => { await ACC.signUp('Siralama2', 'sifre123'); FR.onLogin(); SHOP.load(); }")
        ua, ub = A.evaluate("() => ACC.uid"), B.evaluate("() => ACC.uid")
        A.evaluate("async ([u, r, q, w, l]) => { await ACC.friendAdd(u, 'Siralama2'); const R = rkData(); Object.assign(R, { r, q, w, l }); SHOP.bump(); await ACC.sync('menu', ''); }", [ub, 1250, 0, 3, 1])
        B.evaluate("async ([u, r, q, w, l]) => { await ACC.friendAdd(u, 'Siralama1'); const R = rkData(); Object.assign(R, { r, q, w, l }); SHOP.prof.pg.x = lvXpAt(12); SHOP.bump(); await ACC.sync('menu', ''); }", [ua, 980, 0, 1, 2])
        B.wait_for_timeout(300)
        if not until(A, f"async () => {{ const p = await ACC.db('GET', 'users/{ub}/p'); return !!(p && p.sm && p.sm.lv === 12); }}", 20): bad.append('arkadaş özeti (sm) yazılmadı')
        A.evaluate("async () => { await FR.doSync(); RK.v = 'fr'; RK.so = 'r'; RK.frT = Date.now(); progOpen('rk'); }")
        ROWS = "() => [...document.querySelectorAll('#rkLb .rkr:not(.rkhd)')].map(r => [r.querySelector('.rknm').textContent, r.querySelector('.rktn').textContent, !!r.querySelector('img.rkb'), r.classList.contains('me')])"
        fr1 = until(A, "() => document.querySelectorAll('#rkLb .rkr:not(.rkhd)').length === 2", 20)
        r1 = A.evaluate(ROWS)
        if SHOTS: A.screenshot(path=SHOTS + '/rk_friends_desktop.png')
        A.click('#pgBody [data-rks="lv"]'); A.wait_for_timeout(150); r2 = A.evaluate(ROWS)
        sm = A.evaluate("() => FR.list[0] && FR.list[0].sm")
        if not fr1 or r1 != [['Siralama1', 'Altın II', True, True], ['Siralama2', 'Gümüş I', True, False]] or [x[0] for x in r2] != ['Siralama2', 'Siralama1'] or not sm or sm['lv'] != 12 or sm['r'] != 980:
            bad.append(f'ARKADAŞLAR sıralaması {fr1} {r1} {r2} {sm}')
        # GENEL: kural yok → yakında, hiç yazılmadı
        A.click('#pgBody [data-rks="r"]'); A.click('#pgBody [data-rkv="gl"]')
        g1 = until(A, "() => LB.gs === 'off' && $('rkLb').textContent.includes('GENEL SIRALAMA YAKINDA')", 20)
        if SHOTS: A.screenshot(path=SHOTS + '/rk_global_soon_desktop.png')
        if not g1 or 'lb' in DUMP(): bad.append(f'GENEL: kural yokken "yakında" gösterilmeli ve yazılmamalı {g1} {A.evaluate("() => LB.gs")}')
        # kural eklendi (taklit): yeni oturumda okunur, kendi kaydı yazılır, liste görünür
        urllib.request.urlopen(f'http://127.0.0.1:{FBP}/lbmode?on=1').read()
        B.evaluate("async () => { LB.gs = null; await lbSession(); }")
        A.evaluate("async () => { LB.gs = null; await lbSession(); }")
        until(B, "() => !!(LB.list.length)", 20)
        A.evaluate("() => lbSession(true)")
        g2 = until(A, "() => LB.gs === 'on' && document.querySelectorAll('#rkLb .rkr:not(.rkhd)').length === 2", 20)
        r3 = A.evaluate(ROWS)
        db = DUMP().get('lb', {})
        if SHOTS: A.screenshot(path=SHOTS + '/rk_global_desktop.png'); A.set_viewport_size({'width': 844, 'height': 390}); A.wait_for_timeout(200); A.screenshot(path=SHOTS + '/rk_global_phone_size.png'); A.set_viewport_size({'width': 1100, 'height': 680})
        bad_w = A.evaluate(f"async () => {{ try {{ await ACC.db('PUT', 'lb/{ub}', {{ n: 'Siralama2', r: 4999, lv: 1, t: 21, u: {{ '.sv': 'timestamp' }} }}); return 'yazdı'; }} catch (e) {{ return 'red'; }} }}")
        if not g2 or [x[0] for x in r3] != ['Siralama1', 'Siralama2'] or sorted(db) != sorted([ua, ub]) or db[ua]['r'] != 1250 or db[ua]['n'] != 'Siralama1' or bad_w != 'red':
            bad.append(f'GENEL: kural eklenince liste {g2} {r3} {db} başkasının kaydına yazma {bad_w}')
        urllib.request.urlopen(f'http://127.0.0.1:{FBP}/lbmode?on=0').read()
        if bad: fail('DERECELİ sıralama: ' + ' · '.join(bad))
        else: ok('DERECELİ sıralama: iki arkadaş hesap birbirinin derecesini görüyor (Altın II / Gümüş I, rozet), SEVİYE sırası değişiyor · GENEL: kural yokken "yakında" ve hiç yazılmadı, kural eklenince kendiliğinden açıldı, iki kayıt yazıldı, puana göre liste, başkasının kaydına yazılamıyor')
    except Exception as e: fail('DERECELİ sıralama: ' + str(e)[:300])
    report_errs(errs, 'dereceli sıralama')
    ca.close(); cb.close()

    # ---------- 8) SERBEST mod: NPC, pill, bedava silah, JS modları; çok oyunculu eşitleme ----------
    errs = []
    ctx = b.new_context(viewport={'width': 960, 'height': 540})
    F = page(ctx, 'SERBEST', errs, 'Serbestci')
    try:
        F.click('#btnPlay'); F.click('#btnSP'); F.select_option('#spMode', 'fr'); F.click('#btnSpGo')
        F.click('#selGrid .agent >> nth=0'); F.click('#btnLock')
        if not until(F, "() => !!(G.running && S && S.cfg.mode==='fr')", 40): fail('SERBEST mod başlamadı')
        F.evaluate("() => { localStorage.setItem('spk_mods', JSON.stringify([{ name: 'Örnek', code: MOD_EXAMPLE, on: true }, { name: 'Döngü', code: \"nova.on('chat',(p,t)=>{ if(t==='!d') while(true){} });\", on: true }])); cineStop(false); G.paused = true; for (let i = 0; i < 60 * 30 && S.phase !== 'live'; i++) hostTick(SIM_DT); G.paused = false; }")
        F.wait_for_timeout(1500)
        r = F.evaluate("""() => { G.paused = true; const me = S.pmap.h, out = { n: S.players.length, live: S.phase };
            // NPC'ler doğrudan konuyor: önü açık bir yöne dön (bazı doğuş noktalarında 300 birim ilerisi duvarın içi, NPC orada sıkışıp kalıyordu)
            const open = d => { for (let i = 0; i < 24; i++) { const a = me.ang + i * TAU / 24; if (walkLine(me.x, me.y, me.x + Math.cos(a) * d, me.y + Math.sin(a) * d, PR)) { me.ang = me.input.ang = a; return; } } };
            open(300);
            frAct(me, { a: 'npc', k: 'grin' }); me.prot = 0; const n = S.npcs[0]; n.x = me.x + Math.cos(me.ang) * 300; n.y = me.y + Math.sin(me.ang) * 300; n.hitT = 0;
            let t = 0; for (; t < 240 && me.alive; t++) hostTick(SIM_DT); out.chaseKill = !me.alive;
            S.npcs.length = 0; for (let i = 0; i < 60 * 4; i++) hostTick(SIM_DT); out.respawn = me.alive;
            frAct(me, { a: 'pill', k: 'ghost' }); out.pillSpd = Math.round(playerSpeed(me, me.input)); frAct(me, { a: 'pill', k: '' });
            frAct(me, { a: 'frw', w: 'operator' }); frAct(me, { a: 'frw', w: 'admin' }); out.w = me.primary;
            open(150); frAct(me, { a: 'npc', k: 'cube' }); const c = S.npcs[0]; c.x = me.x + Math.cos(me.ang) * 150; c.y = me.y + Math.sin(me.ang) * 150;
            for (let k = 0; k < 20 && S.npcs.length; k++) traceBullet(me.x, me.y, me.ang, 3000, me.team, me, 'vandal', WEAPONS.vandal, null, 0, EYE);
            out.cubeDead = S.npcs.length === 0; out.mods = MODS.run.length; out.modK = Object.keys(S.npcK).filter(k => k.startsWith('m')).length;
            render(1/60); G.paused = false; return out; }""")
        F.evaluate("() => { S.pmap.h.prot = S.time + 999; S.pmap.h._chatT = 0; hostChat('h', '!yağmur'); }"); F.wait_for_timeout(900)
        r['rain'] = F.evaluate("() => S.npcs.filter(n => n.k.startsWith('m')).length")
        F.evaluate("() => { S.pmap.h._chatT = 0; hostChat('h', '!d'); }"); F.wait_for_timeout(500)
        r['alive'] = F.evaluate("() => { const t = performance.now(); G.paused = true; for (let i = 0; i < 30; i++) hostTick(SIM_DT); G.paused = false; return performance.now() - t < 3000; }")
        exp = {'n': 1, 'live': 'live', 'chaseKill': True, 'respawn': True, 'pillSpd': 400, 'w': 'operator', 'cubeDead': True, 'mods': 2, 'modK': 1, 'rain': 5, 'alive': True}
        if r != exp: fail(f'SERBEST: beklenen gibi değil: {r}')
        else: ok('SERBEST: tek başına, NPC kovalayıp öldürüyor, yeniden doğuş, pill, bedava silah (admin silahı yok), NPC vurulur, JS modları (sohbet komutu, sonsuz döngü oyunu dondurmuyor)')
        F.keyboard.press('KeyQ'); F.wait_for_timeout(200)
        if not F.is_visible('#frOv'): fail('SERBEST: Q ile spawn menüsü açılmadı')
        for tab in ['w', 'n', 'p', 'c', 'm']: F.click(f'#frTabs [data-tab="{tab}"]'); F.wait_for_timeout(80)
        F.keyboard.press('Escape'); F.wait_for_timeout(150)
        if F.is_visible('#frOv'): fail('SERBEST: spawn menüsü ESC ile kapanmadı')
    except Exception as e: fail('SERBEST: ' + str(e)[:300])
    report_errs(errs, 'serbest mod')
    ctx.close()
    errs = []
    ctx = b.new_context(viewport={'width': 560, 'height': 340})
    H = page(ctx, 'SERBEST-HOST', errs, 'SerbestHost'); C = page(ctx, 'SERBEST-İSTEMCİ', errs, 'SerbestMisafir')
    try:
        H.click('#btnPlay'); H.click('#btnHost')
        if not until(H, "() => UI.screen==='scr-lobby' && (document.getElementById('lbCode').textContent||'').replace(/-/g,'').length>=5", 60): fail('SERBEST: oda açılamadı')
        code = H.inner_text('#lbCode')
        C.click('#btnPlay'); C.click('#btnJoin'); C.fill('#inCode', code); C.click('#btnConnect')
        if not until(C, "() => UI.screen==='scr-lobby'", 80): fail('SERBEST: istemci odaya katılamadı')
        H.select_option('#lbMode', 'fr'); H.select_option('#lbSize', '1'); H.wait_for_timeout(600); H.click('#btnLobbyStart')
        until(C, "() => UI.screen==='scr-select'", 60)
        C.click('.agent[data-id="vex"]'); C.wait_for_timeout(200); C.click('#btnLock')
        H.click('.agent[data-id="mist"]'); H.wait_for_timeout(200); H.click('#btnLock')
        if not until(C, "() => !!(G.running && S && S.cfg && S.cfg.mode==='fr')", 80): fail('SERBEST: çok oyunculu maç istemcide başlamadı')
        H.evaluate("() => { cineStop(false); S.phase='live'; S.phaseT=1e9; }"); C.evaluate("() => { cineStop(false); if (UI.pauseOpen) togglePause(false); }")
        H.wait_for_timeout(600)
        img = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFklEQVR4nGP8z8DwnwEJMDEgAUYGBgAuIAEDHRwRxQAAAABJRU5ErkJggg=="
        C.evaluate("(img) => { frRequest({ a: 'npck', n: 'Misafir Botu', img, spd: 300, hp: 0 }); frRequest({ a: 'npc', k: npcIdOf(img) }); frRequest({ a: 'pill', k: 'grin' }); }", img)
        C.wait_for_timeout(900)
        hk = H.evaluate("() => [S.npcs.length, Object.keys(S.npcK).length, S.pmap[Object.keys(NET.conns)[0]] ? S.pmap[Object.keys(NET.conns)[0]].pill : '?']")
        H.evaluate("() => { frAct(S.pmap.h, { a: 'npc', k: 'eye' }); S.npcs.forEach(n => { n.hitT = S.time + 999; }); }"); H.wait_for_timeout(900)
        ck = C.evaluate("() => [S.npcs.length, Object.keys(S.npcK || {}).length, S.pmap[G.myId].pill, Math.round(playerSpeed(S.pmap[G.myId], S.pmap[G.myId].input))]")
        if hk != [1, 1, 'grin']: fail(f'SERBEST: istemcinin NPC/pill isteği host\'a işlenmedi: {hk}')
        elif ck != [2, 1, 'grin', 330]: fail(f'SERBEST: istemci NPC\'leri / pill\'i görmüyor: {ck}')
        else: ok('SERBEST çok oyunculu: istemci kendi resmiyle NPC çıkarıyor, pill oluyor; NPC\'ler ve pill herkese gidiyor')
    except Exception as e: fail('SERBEST çok oyunculu: ' + str(e)[:300])
    report_errs(errs, 'serbest çok oyunculu')
    ctx.close()

    # ---------- 8b) SERBEST içerik paylaşımı (GMod gibi): odaya girerken özel NPC resim + sesleri iner ----------
    errs = []
    ch = b.new_context(viewport={'width': 560, 'height': 340}); cc = b.new_context(viewport={'width': 560, 'height': 340})
    try:
        H = page(ch, 'İÇERİK-HOST', errs, 'IcerikHost'); C = page(cc, 'İÇERİK-İSTEMCİ', errs, 'IcerikMisafir')
        mk = """(a) => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); g.fillStyle = a.col; g.fillRect(0, 0, 32, 32);
            const o = { n: a.n, img: c.toDataURL('image/png'), spd: 300, hp: 0, dmg: 999, sz: 1.1 };
            if (a.snd) { const pcm = new Int16Array(12000 * 15); for (let i = 0; i < pcm.length; i++) pcm[i] = Math.round(8000 * Math.sin(i * 0.11)); o.snd = 'ima12k:' + bytesB64(adpcmEnc(pcm)); }
            localStorage.setItem('spk_npcs', JSON.stringify([o])); return kindIdOf(o); }"""
        ka = H.evaluate(mk, {'n': 'Host NPC', 'col': '#c33'}); kb = C.evaluate(mk, {'n': 'Misafir Sesli', 'col': '#3c3', 'snd': True})
        H.click('#btnPlay'); H.click('#btnHost')
        if not until(H, "() => UI.screen==='scr-lobby' && (document.getElementById('lbCode').textContent||'').replace(/-/g,'').length>=5", 60): fail('İÇERİK: oda açılamadı')
        code = H.inner_text('#lbCode')
        C.click('#btnPlay'); C.click('#btnJoin'); C.fill('#inCode', code); C.click('#btnConnect')
        if not until(C, "() => UI.screen==='scr-lobby'", 80): fail('İÇERİK: istemci odaya katılamadı')
        ok1 = until(H, f"() => !!(PAK.k['{ka}'] && PAK.k['{kb}'] && PAK.k['{kb}'].snd)", 40) and until(C, f"() => !!(PAK.k['{ka}'] && PAK.k['{kb}']) && !Object.keys(PAK.inb).length", 40)
        lb = C.inner_text('#lbPak')
        # yavaş bağlantı: içerik parçaları kanalı doldurup anlık görüntüyü (96 KB'da atlanır) / sesi (48 KB) bekletmemeli
        fill = H.evaluate(f"""() => {{ const dc = {{ bufferedAmount: 0 }}, c = {{ open: true, dataChannel: dc, send(m) {{ dc.bufferedAmount += JSON.stringify(m).length; }} }};
            pakSend(c, '{kb}'); const n = dc.bufferedAmount; c.open = false; clearTimeout(c._pumpT); return n; }}""")
        if fill >= 48 * 1024: fail(f'İÇERİK: yavaş bağlantıda içerik kanalı {fill // 1024} KB dolduruyor (oyun verisi bekler, istemci maç başında düşer)')
        H.select_option('#lbMode', 'fr'); H.select_option('#lbSize', '1'); H.wait_for_timeout(500); H.click('#btnLobbyStart')
        until(C, "() => UI.screen==='scr-select'", 60)
        C.click('.agent[data-id="vex"]'); C.wait_for_timeout(200); C.click('#btnLock')
        H.click('.agent[data-id="mist"]'); H.wait_for_timeout(200); H.click('#btnLock')
        if not until(C, "() => !!(G.running && S && S.cfg && S.cfg.mode==='fr')", 80): fail('İÇERİK: maç başlamadı')
        H.evaluate("() => { cineStop(false); S.phase='live'; S.phaseT=1e9; }"); C.evaluate("() => { cineStop(false); if (UI.pauseOpen) togglePause(false); }")
        H.wait_for_timeout(500)
        C.evaluate(f"() => {{ const it = frKinds().find(x => x.k === '{kb}'); frEnsure(it); frRequest({{ a: 'npc', k: '{kb}' }}); }}")
        H.evaluate(f"() => {{ frAct(S.pmap.h, {{ a: 'npc', k: '{ka}' }}); S.npcs.forEach(n => {{ n.hitT = S.time + 999; }}); }}")
        H.wait_for_timeout(1200)
        hs = H.evaluate("() => S.npcs.map(n => n.k).sort()")
        cs = C.evaluate(f"() => [S.npcs.length, !!(npcKind('{ka}') && npcKind('{ka}').img), !!(npcKind('{kb}') && npcKind('{kb}').snd), !!npcSndBuf('{kb}')]")
        if not ok1: fail('İÇERİK: lobide özel NPC\'ler iki yöne de inmedi')
        elif 'hazır' not in lb: fail(f'İÇERİK: lobide indirme durumu görünmüyor: {lb!r}')
        elif hs != sorted([ka, kb]) or cs != [2, True, True, True]: fail(f'İÇERİK: maçta özel NPC\'ler eksik: host {hs} istemci {cs}')
        else: ok('SERBEST içerik: odaya girerken host ve misafirin özel NPC resim + sesleri karşılıklı iniyor, maçta ikisi de görünüyor')
    except Exception as e: fail('İÇERİK: ' + str(e)[:300])
    report_errs(errs, 'içerik paylaşımı')
    ch.close(); cc.close()

    # ---------- 8) İKİ KATLI HARİTA (PLAZA): A üst katta, B alt katta, iki doğuşta merdivenler; kat geçişi, katlar arası görüş / mermi,
    #             tavan + basamak çizimi, katına göre mini harita · 2 tarayıcı: istemci merdivenden çıkar, host onu üst katta görür ----------
    errs = []
    ch = b.new_context(viewport={'width': 900, 'height': 520}); cc = b.new_context(viewport={'width': 900, 'height': 520})
    try:
        H = page(ch, 'KAT-HOST', errs, 'KatHost'); C = page(cc, 'KAT-İST', errs, 'KatKonuk')
        mi = H.evaluate("() => MAPS.findIndex(m => !!m.floors)")
        st = H.evaluate(f"""() => {{ loadMap({mi}); const dA = bfsFrom(T_ATK), dD = bfsFrom(T_DEF), k = p => p[1] * MW + p[0], A = MAPDATA.sites.A.center, B = MAPDATA.sites.B.center;
            const sp = MAPDATA.spawns.atk.concat(MAPDATA.spawns.def).map(p => flU(tc(...p).x));
            const midF = (p, x0) => Math.abs(p[0] - x0 - (FLR.wv - 1) / 2) <= 8 && Math.abs(p[1] - MH / 2) <= 10; // bölge katının ortasında (köşede değil)
            return [!!FLR, FLR ? FLR.towers.length : 0, flU(tc(...A).x), !flU(tc(...B).x), dA[k(A)] > 0 && dA[k(B)] > 0 && dD[k(A)] > 0 && dD[k(B)] > 0, sp.some(u => u) && sp.some(u => !u), !!CAMR && CAMR.cams.length >= 5, midF(A, 0), midF(B, FLR.ox)]; }}""")
        if st != [True, 4, True, True, True, True, True, True, True]: fail(f'İKİ KAT: harita yapısı (katlar, 4 merdiven, A üstte, B altta, iki site de iki doğuştan ulaşılır, iki katta doğuş, kamera odası, A / B katının ORTASINDA) bozuk {st}')
        # tek oyunculu: merdivenden yürüyerek üst kata çık, katlar arası görüş + mermi, çizim
        r = H.evaluate(f"""() => {{ const roster=[{{id:'h',name:'Ben',team:0,agent:'vex'}},{{id:'y0',name:'Bot',team:1,agent:'volt',bot:true}}];
            NET.mode='off'; G.myId='h'; launchGame(roster, {{teamSize:1, fill:false, diff:'normal', map:{mi}}}); CINE.on=false; G.paused=true; S.phase='live'; S.phaseT=120;
            const me = S.pmap.h, c = S.pmap.y0, tw = FLR.towers[0], out = {{}};
            c.ctrl = 'remote'; c.ai = null; c.x = 1e3; c.y = WH - 2 * TILE;
            me.x = (tw.xb - tw.dir + FLR.ox + 0.5) * TILE; me.y = (tw.rows[0] + 1) * TILE; me.jz = 0;
            let zmax = 0; for (let i = 0; i < 260 && !flU(me.x); i++) {{ movePlayer(me, SIM_DT, {{ mvx: tw.dir, mvy: 0, walk: false, jc: me.lastJc }}); zmax = Math.max(zmax, me.jz); }}
            out.up = [flU(me.x), Math.round(zmax), Math.round(me.jz)];
            for (let i = 0; i < 260 && flU(me.x); i++) movePlayer(me, SIM_DT, {{ mvx: -tw.dir, mvy: 0, walk: false, jc: me.lastJc }});
            out.down = [flU(me.x), Math.round(me.jz)];
            me.x = (tw.xb + FLR.ox + 0.5) * TILE; me.jz = flGround(me.x, me.y); c.x = (tw.xb + 8 * tw.dir + 0.5) * TILE; c.y = me.y; c.jz = 0; c.hp = 100; c.alive = true;
            const dx = c.x + flShift(me.x, c.x) - me.x, ang = Math.atan2(0, dx), pitch = Math.atan2(eyeOf(c) + flShiftZ(me.x, c.x) - 20 - eyeOf(me), Math.abs(dx));
            out.see = [visibleFPS(me, c), visibleFPS(c, me)];
            const res = traceBullet(me.x, me.y, ang, 3000, me.team, me, 'vandal', WEAPONS.vandal, null, pitch, eyeOf(me), false);
            out.shot = [res.hit, c.hp < 100, flU(res.x)];
            c.x = tc(...MAPDATA.sites.A.center).x; c.y = tc(...MAPDATA.sites.A.center).y; out.ceil = visibleFPS(me, c); // tavan / kat görüşü kesiyor
            for (const [x, y, z] of [[me.x, me.y, 0], [c.x, c.y, 0]]) {{ me.x = x; me.y = y; me.jz = z; LOOK.pitch = 0.3; render(1/60); }}
            UI.board = true; render(1/60); UI.board = false;
            out.mesh = [!!GLX.meshes.flceil, !!GLX.meshes.flstairs, GLX.gl.isContextLost()];
            const hidAt = (x, z) => tileAt(Math.floor(x / TILE), Math.floor(z / TILE)) === T_HID; // doğuş bariyeri merdiven boşluğunun kenarına çizilmez (inerken üstten geçiyordu)
            out.bar = [BARRIERS.length > 0, BARRIERS.filter(q => (q[1] === q[3] ? hidAt((q[0] + q[2]) / 2, q[1] - 1) || hidAt((q[0] + q[2]) / 2, q[1] + 1) : hidAt(q[0] - 1, (q[1] + q[3]) / 2) || hidAt(q[0] + 1, (q[1] + q[3]) / 2))).length]; return out; }}""")
        if r['up'][0] is not True or r['up'][1] < 150 or r['down'][0] is not False or r['down'][1] > 150: fail(f'İKİ KAT: merdivenden çıkış / iniş (kat geçişi, rampa yüksekliği) bozuk {r}')
        elif r['see'] != [True, True] or r['shot'] != [True, True, True] or r['ceil']: fail(f'İKİ KAT: merdivenden katlar arası görüş / mermi ya da tavanın görüşü kesmesi bozuk {r}')
        elif r['mesh'] != [True, True, False]: fail(f'İKİ KAT: tavan / merdiven çizimi {r}')
        elif r['bar'] != [True, 0]: fail(f'İKİ KAT: doğuş bariyeri üst kattaki merdiven boşluğunun kenarına çiziliyor (merdivenden inerken üstten geçer) {r}')
        # iki tarayıcı: istemci merdivenden yürüyerek üst kata çıkar; host onu üst katta görür
        H.goto(URL); H.wait_for_timeout(900)
        H.click('#btnPlay'); H.click('#btnHost')
        if not until(H, "() => UI.screen==='scr-lobby' && (document.getElementById('lbCode').textContent||'').replace(/-/g,'').length>=5", 60): raise Exception('oda açılamadı')
        code = H.inner_text('#lbCode')
        C.click('#btnPlay'); C.click('#btnJoin'); C.fill('#inCode', code); C.click('#btnConnect')
        if not until(C, "() => UI.screen==='scr-lobby'", 80): raise Exception('istemci katılamadı')
        H.select_option('#lbMap', str(mi)); H.select_option('#lbSize', '2'); H.wait_for_timeout(500)
        H.click('#btnLobbyStart'); until(H, "() => !!NET.sel", 40)
        H.evaluate("() => { const s = NET.sel; if (s && s.ph === 'ban') banFinish(); const t = NET.sel, free = AGENT_IDS.filter(a => !(t.bans || []).includes(a)); t.players.forEach((p, i) => { t.picks[p.id] = free[i]; t.locks[p.id] = true; }); selBroadcast(); }")
        if not until(C, "() => !!(G.running && S && FLR)", 80): raise Exception('iki katlı maç istemcide başlamadı')
        cid = C.evaluate("() => G.myId")
        H.evaluate("() => { cineStop(false); S.phase = 'live'; S.phaseT = 150; for (const p of S.players) if (p.isBot) { p.ctrl = 'remote'; p.ai = null; } }")
        C.evaluate("() => { cineStop(false); if (UI.pauseOpen) togglePause(false); const me = S.pmap[G.myId], tw = FLR.towers[0]; me.x = (tw.xb - tw.dir + FLR.ox + 0.5) * TILE; me.y = (tw.rows[0] + 1) * TILE; me.jz = 0; LOOK.yaw = tw.dir > 0 ? 0 : Math.PI; LOOK.pitch = 0; TOUCH.jy = -1; }")
        up = until(C, "() => flU(S.pmap[G.myId].x)", 40, 150)
        C.evaluate("() => { TOUCH.jy = 0; }")
        hs = until(H, f"() => flU(S.pmap['{cid}'].x) && Math.abs(S.pmap['{cid}'].jz) < 30", 20)
        for X in (H, C): X.evaluate("() => render(1/60)")
        if not up or not hs: fail(f'İKİ KAT (çok oyunculu): istemci merdivenden üst kata geçemedi {up} / host onu üst katta görmüyor {hs}')
        elif len(errs) == 0: ok(f"İKİ KAT (PLAZA): A üst katın, B alt katın ortasında, 4 merdiven, merdiven boşluğunda bariyer yok, iki katta doğuş · merdivenden çıkış (rampa {r['up'][1]}) ve iniş, kat geçişi · merdivenden katlar arası görüş + mermi, tavan görüşü keser · tavan / basamak çizimi, mini harita · 2 tarayıcıda istemci üst kata çıktı, host gördü")
    except Exception as e: fail('İKİ KAT: ' + str(e)[:300])
    report_errs(errs, 'iki katlı harita')
    ch.close(); cc.close()
    # ---------- 9) MAÇTA MÜZİK (YouTube, 08q): link ayrıştırma + ayarlar, sağ altta görünür 200×200 oynatıcı (mermi kutusuyla / dokunmatik düğmelerle
    #             çakışmaz), şarkı adı + sanatçı, menüde / sekme gizliyken durur, sonraki / hata → atla, telefonda düğmeler kayar,
    #             2 tarayıcı: istemci dinlerken host onun karakterinde kulaklık + notaları çizer (müzik yalnızca dinleyende) ----------
    errs = []
    YTF = ("window.YT={Player:function(id,o){var el=document.getElementById(id),f=document.createElement('div');f.id=id;f.style.cssText='width:200px;height:200px';el.replaceWith(f);"
           "this.o=o;this.vid=o.videoId;this.st=5;this.vol=100;this.calls=[];var me=this;window.__ytP=this;setTimeout(function(){o.events.onReady({target:me});},10);}};"
           "YT.Player.prototype={getPlayerState:function(){return this.st},playVideo:function(){this.st=1;this.calls.push('play');this.o.events.onStateChange({data:1})},"
           "pauseVideo:function(){this.st=2;this.calls.push('pause')},stopVideo:function(){this.st=0;this.calls.push('stop')},destroy:function(){this.calls.push('destroy')},loadVideoById:function(v){this.vid=v;this.st=1;this.calls.push('load:'+v)},cueVideoById:function(v){this.vid=v;this.st=5},"
           "getVideoData:function(){return {title:(this.vid==='ABCDEFGHIJK'?'Blinding Lights':'Duman - Bu Akşam (Official Video)'),author:(this.vid==='ABCDEFGHIJK'?'The Weeknd - Topic':'DumanVEVO'),video_id:this.vid}},setVolume:function(v){this.vol=v}};")
    YTS = "try{localStorage.setItem('spk_yt',JSON.stringify({on:1,l:['https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=5s','https://youtu.be/ABCDEFGHIJK?si=x',''],v:0.5,i:0}));}catch(e){}"
    yc = b.new_context(viewport={'width': 1280, 'height': 720})
    try:
        Y = page(yc, 'MÜZİK', errs, 'Muzikci', init=YTF)
        r = Y.evaluate("""() => [ytId('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10s'), ytId('https://youtu.be/dQw4w9WgXcQ?si=x'), ytId('https://youtube.com/shorts/abcdefghijk'),
            ytId('https://music.youtube.com/watch?v=ABCDEFGHIJK&list=1'), ytId('dQw4w9WgXcQ'), ytId('https://example.com/watch?v=dQw4w9WgXcQ'), ytId('merhaba'),
            ytMeta('Duman - Bu Akşam (Official Video)', 'DumanVEVO'), ytMeta('Blinding Lights', 'The Weeknd - Topic')]""")
        if r[:7] != ['dQw4w9WgXcQ', 'dQw4w9WgXcQ', 'abcdefghijk', 'ABCDEFGHIJK', 'dQw4w9WgXcQ', '', ''] or r[7] != {'t': 'Bu Akşam', 'a': 'Duman'} or r[8] != {'t': 'Blinding Lights', 'a': 'The Weeknd'}: fail(f'MÜZİK: YouTube linki / şarkı adı ayrıştırma bozuk {r}')
        # ana menünün sağ üstündeki ♪ düğmesi (yalnızca ana menüde) → müzik paneli; Ayarlar'da artık müzik yok
        nb = Y.evaluate("() => { const b = $('btnYt').getBoundingClientRect(); return [UI.screen, b.width > 0 && b.right > innerWidth - 120 && b.top < 120, !$('settings').querySelector('#ytOn')]; }")
        Y.click('#btnYt'); Y.fill('#ytL0', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'); Y.fill('#ytL1', 'https://youtu.be/ABCDEFGHIJK'); Y.fill('#ytL2', 'yanlış link'); Y.click('#ytOn')
        st = Y.evaluate("() => [YTM.on, ytIds(), $('ytL2').classList.contains('bad'), JSON.parse(localStorage.getItem('spk_yt')).on, !$('ytOv').classList.contains('hidden')]")
        # "hesap bağla" düğmesi yok (oyun YouTube hesabını göremez); yalnızca not: bu tarayıcıdaki YouTube girişi oynatıcıda kullanılır
        acc = Y.evaluate("() => [!$('ytAcc'), $('ytAccNote').textContent.includes('Chrome / Edge')]")
        Y.keyboard.press('Escape'); Y.wait_for_timeout(100)
        cls = Y.evaluate("() => [$('ytOv').classList.contains('hidden'), $('btnYt').classList.contains('on')]")
        Y.click('#btnPlay'); Y.wait_for_timeout(150); hid_ = Y.evaluate("() => $('btnYt').getBoundingClientRect().width === 0"); Y.evaluate("() => uiShow('scr-menu')")
        if nb != ['scr-menu', True, True] or st != [True, ['dQw4w9WgXcQ', 'ABCDEFGHIJK'], True, 1, True] or acc != [True, True] or cls != [True, True] or not hid_:
            fail(f'MÜZİK: ♪ paneli (ana menü sağ üst, link kutuları / kayıt / hesap notu, bağla düğmesi yok / kapanma / başka ekranda gizli) bozuk {nb} {st} {acc} {cls} {hid_}')
        Y.evaluate("() => { $('ytL2').value = ''; $('ytL2').oninput(); ytPanel(false); }")
        Y.evaluate("""() => { const roster=[{id:'h',name:'Ben',team:0,agent:'vex'},{id:'y0',name:'Bot',team:1,agent:'volt',bot:true}];
            NET.mode='off'; G.myId='h'; launchGame(roster, {teamSize:1, fill:false, diff:'normal', map:0}); CINE.on=false; G.paused=true; S.phase='live'; S.phaseT=120; if (UI.pauseOpen) togglePause(false); }""")
        play = until(Y, "() => !!window.__ytP && __ytP.st === 1 && S.pmap.h.mu === 1 && !$('ytBox').classList.contains('hidden') && $('ytT').textContent === 'Bu Akşam'", 40)
        g = Y.evaluate("""() => { const k = hudScale(), f = $('ytWrap').getBoundingClientRect(), c = $('ytCap').getBoundingClientRect();
            const o = S.pmap.y0; o.alive = true; o.mu = 1; o.x = S.pmap.h.x + Math.cos(LOOK.yaw) * 120; o.y = S.pmap.h.y + Math.sin(LOOK.yaw) * 120; S.time += 0.5; render(1/60);
            return { w: Math.round(f.width), h: Math.round(f.height), right: Math.round(innerWidth - f.right), clear: f.bottom <= innerHeight - 78 * k + 1, capAbove: c.bottom <= f.top + 1, art: $('ytA').textContent, vol: __ytP.vol }; }""")
        if not play or g['w'] != 200 or g['h'] != 200 or abs(g['right'] - 18) > 1 or not g['clear'] or not g['capAbove'] or g['art'] != 'Duman' or g['vol'] != 60: fail(f'MÜZİK: maçta oynatıcı / yer / şarkı adı / sanatçı / ses bozuk (çaldı: {play}) {g}')
        Y.keyboard.press('Digit9'); Y.wait_for_timeout(450)
        nx = Y.evaluate("() => [YTM.i, __ytP.vid, $('ytT').textContent, $('ytA').textContent]")
        Y.evaluate("() => togglePause(true)"); Y.wait_for_timeout(450)
        pz = Y.evaluate("() => [$('ytBox').classList.contains('hidden'), __ytP.st, S.pmap.h.mu, !$('pmMus').classList.contains('hidden')]")
        Y.click('#btnPauseMus'); off = Y.evaluate("() => YTM.on"); Y.click('#btnPauseMus')
        Y.evaluate("() => togglePause(false)"); until(Y, "() => __ytP.st === 1 && !$('ytBox').classList.contains('hidden')", 20)
        Y.evaluate("() => { Object.defineProperty(document, 'visibilityState', { get: () => 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }")
        hid = Y.evaluate("() => [$('ytBox').classList.contains('hidden'), __ytP.st]")
        Y.evaluate("() => { delete document.visibilityState; document.dispatchEvent(new Event('visibilitychange')); }")
        until(Y, "() => __ytP.st === 1", 20)
        Y.evaluate("() => __ytP.o.events.onError({ data: 150 })"); er = Y.evaluate("() => [YTM.i, __ytP.vid]")
        en = Y.evaluate("() => { setLang('en'); ytPanel(true); const t = [$('ytOn').closest('.setrow').querySelector('span').textContent, $('ytL0').placeholder, $('ytMsg').textContent, $('ytAccNote').textContent.includes('If you sign in to YouTube in this browser')]; ytPanel(false); setLang('tr'); return t; }")
        if nx != [1, 'ABCDEFGHIJK', 'Blinding Lights', 'The Weeknd']: fail(f'MÜZİK: sonraki şarkı (N) bozuk {nx}')
        elif pz != [True, 2, 0, True] or off is not False: fail(f'MÜZİK: menü açıkken oynatıcı gizlenip durmuyor / menüdeki MÜZİK düğmesi bozuk {pz} {off}')
        elif hid != [True, 2]: fail(f'MÜZİK: sekme gizliyken müzik durmuyor {hid}')
        elif er != [0, 'dQw4w9WgXcQ']: fail(f'MÜZİK: çalınamayan video atlanmıyor {er}')
        elif en[0] != 'IN-MATCH MUSIC' or 'song' not in en[1] or 'songs ready' not in en[2] or not en[3]: fail(f'MÜZİK: İngilizce metinler {en}')
        # MAÇ BİTİNCE oynatıcı kapanır (iframe kaldırılır), sonraki maçta yeniden kurulur
        until(Y, "() => __ytP.st === 1 && !$('ytBox').classList.contains('hidden')", 20)
        Y.evaluate("() => { window.__ytOld = __ytP; S.phase = 'over'; }"); Y.wait_for_timeout(500)
        ov_ = Y.evaluate("() => [YTM.player === null, $('ytBox').classList.contains('hidden'), __ytOld.calls.includes('destroy'), !!$('ytFrame') && $('ytFrame').tagName === 'DIV' && !$('ytFrame').children.length, S.pmap.h.mu | 0]")
        Y.evaluate("() => { S.phase = 'live'; }")
        rb_ = until(Y, "() => !!window.__ytP && __ytP !== __ytOld && __ytP.st === 1 && !$('ytBox').classList.contains('hidden')", 30)
        if ov_ != [True, True, True, True, 0] or not rb_: fail(f'MÜZİK: maç bitince oynatıcı kapanmıyor / sonraki maçta yeniden kurulmuyor {ov_} {rb_}')
        # telefon: oynatıcı sağ üstte, dokunmatik düğmeler üstüne binmiyor
        tc_ = b.new_context(viewport={'width': 844, 'height': 390}, has_touch=True, is_mobile=True)
        T = page(tc_, 'MÜZİK-TEL', errs, 'MuzikTel', init=YTF + YTS)
        T.evaluate("""() => { const roster=[{id:'h',name:'Ben',team:0,agent:'vex'},{id:'y0',name:'Bot',team:1,agent:'volt',bot:true}];
            NET.mode='off'; G.myId='h'; launchGame(roster, {teamSize:1, fill:false, diff:'normal', map:0}); CINE.on=false; G.paused=true; S.phase='live'; S.phaseT=120; if (UI.pauseOpen) togglePause(false); }""")
        tp = until(T, "() => !!window.__ytP && __ytP.st === 1 && !$('ytBox').classList.contains('hidden')", 40); T.wait_for_timeout(300)
        tl_ = T.evaluate("""() => { const f = $('ytWrap').getBoundingClientRect(), c = $('ytCap').getBoundingClientRect(), B = $('ytBox').getBoundingClientRect(), vis = e => getComputedStyle(e).display !== 'none' && !e.classList.contains('hidden') && e.getBoundingClientRect().width > 0;
            const L = Array.from(document.querySelectorAll('#touch .tb, #tjoy')).filter(vis);
            UIS.feed.unshift({ a: 'h', v: 'y0', w: 'vandal', hs: 1, t: 5 }); render(1/60);
            return { touch: IS_TOUCH, right: Math.round(innerWidth - f.right), top: Math.round(f.top), capBelow: c.top >= f.bottom - 1, n: L.length, shifted: L.filter(e => e.style.translate).length, feedOff: YTM.feedOff,
              over: L.filter(e => { const q = e.getBoundingClientRect(); return q.right > B.left && q.left < B.right && q.bottom > B.top && q.top < B.bottom; }).map(e => e.id),
              pair: L.filter((a, i) => L.some((b, j) => j > i && (() => { const p = a.getBoundingClientRect(), q = b.getBoundingClientRect(); return p.right > q.left + 2 && p.left < q.right - 2 && p.bottom > q.top + 2 && p.top < q.bottom - 2; })())).map(e => e.id) }; }""")
        if not tp or not tl_['touch'] or tl_['right'] > 12 or tl_['top'] > 12 or not tl_['capBelow'] or tl_['n'] < 5 or not tl_['shifted'] or tl_['over'] or tl_['pair'] or tl_['feedOff'] < 200: fail(f'MÜZİK (telefon): oynatıcı sağ üstte değil / dokunmatik düğmeler üstüne ya da birbirinin üstüne biniyor / öldürme akışı kaymıyor {tl_}')
        # maç içinde sonradan beliren düğme (keskin nişancı → NİŞAN) de oynatıcının soluna kayar
        T.evaluate("() => { const me = S.pmap[G.myId]; me.primary = 'operator'; me.slot = 1; updateTouchButtons(); }"); T.wait_for_timeout(600)
        sc_ = T.evaluate("""() => { const e = $('tbScope'), q = e.getBoundingClientRect(), B = $('ytBox').getBoundingClientRect();
            return [getComputedStyle(e).display !== 'none' && !e.classList.contains('hidden'), !!e.style.translate, q.right > B.left && q.left < B.right && q.bottom > B.top && q.top < B.bottom]; }""")
        if sc_ != [True, True, False]: fail(f'MÜZİK (telefon): sonradan beliren NİŞAN düğmesi oynatıcının üstüne biniyor {sc_}')
        tc_.close()
        # iki tarayıcı: istemci müzik dinler → host onun karakterinde kulaklık görür (müzik host'ta çalmaz)
        ctxH = b.new_context(viewport={'width': 900, 'height': 520}); ctxC = b.new_context(viewport={'width': 900, 'height': 520})
        H = page(ctxH, 'MÜZİK-HOST', errs, 'MuzHost', init=YTF); C = page(ctxC, 'MÜZİK-İST', errs, 'MuzKonuk', init=YTF + YTS)
        H.click('#btnPlay'); H.click('#btnHost')
        if not until(H, "() => UI.screen==='scr-lobby' && (document.getElementById('lbCode').textContent||'').replace(/-/g,'').length>=5", 60): raise Exception('oda açılamadı')
        code = H.inner_text('#lbCode')
        C.click('#btnPlay'); C.click('#btnJoin'); C.fill('#inCode', code); C.click('#btnConnect')
        if not until(C, "() => UI.screen==='scr-lobby'", 80): raise Exception('istemci katılamadı')
        H.select_option('#lbSize', '1'); H.wait_for_timeout(400)
        H.click('#btnLobbyStart'); until(H, "() => !!NET.sel", 40)
        H.evaluate("() => { const s = NET.sel; if (s && s.ph === 'ban') banFinish(); const t = NET.sel, free = AGENT_IDS.filter(a => !(t.bans || []).includes(a)); t.players.forEach((p, i) => { t.picks[p.id] = free[i]; t.locks[p.id] = true; }); selBroadcast(); }")
        if not until(C, "() => !!(G.running && S)", 80): raise Exception('maç istemcide başlamadı')
        cid = C.evaluate("() => G.myId")
        H.evaluate("() => { cineStop(false); S.phase = 'live'; S.phaseT = 150; }"); C.evaluate("() => { cineStop(false); if (UI.pauseOpen) togglePause(false); }")
        cm = until(C, "() => !!window.__ytP && __ytP.st === 1 && S.pmap[G.myId].mu === 1", 60)
        hm = until(H, f"() => !!S.pmap['{cid}'] && S.pmap['{cid}'].mu === 1", 40)
        hh = H.evaluate(f"() => {{ const me = S.pmap[G.myId], o = S.pmap['{cid}']; o.alive = true; o.x = me.x + Math.cos(LOOK.yaw) * 120; o.y = me.y + Math.sin(LOOK.yaw) * 120; render(1/60); return [!!window.__ytP, YTM.mu, me.mu | 0, $('ytBox').classList.contains('hidden')]; }}")
        H.evaluate("() => { const me = S.pmap[G.myId], c = CAMR.cams[1]; me.x = c.x + Math.cos(c.yaw) * 220; me.y = c.y + Math.sin(c.yaw) * 220; me.jz = 0; const a = Math.atan2(c.y - me.y, c.x - me.x), pt = Math.atan2(c.h - eyeOf(me), Math.hypot(c.x - me.x, c.y - me.y)); traceBullet(me.x, me.y, a, 3000, me.team, me, 'vandal', WEAPONS.vandal, null, pt, eyeOf(me), false); }")
        cbk = until(C, "() => camBroken(1) && !camBroken(0)", 40)
        if not cbk: fail(f"KAMERAYA ATEŞ (çok oyunculu): host'un vurduğu kamera istemcide kırık görünmüyor {C.evaluate('() => S.cb')}")
        if not cm or not hm or hh != [False, 0, 0, True]: fail(f'MÜZİK (çok oyunculu): istemcinin müziği host\'ta görünmüyor ya da host\'ta da çalıyor (istemci çaldı {cm}, host gördü {hm}, host durumu {hh})')
        elif len(errs) == 0: ok("MAÇTA MÜZİK (YouTube): link ayrıştırma + ana menü sağ üstte ♪ paneli (3 link, hesap notu — bağla düğmesi yok, yalnızca ana menüde), maç bitince oynatıcı kapanır, sağ altta görünür 200×200 oynatıcı (mermi kutusunun üstünde), şarkı adı + sanatçı, 9 sonraki, menüde / sekme gizliyken durur, çalınamayan video atlanır, İngilizce · telefonda sağ üstte, dokunmatik düğmeler ve öldürme akışı soluna kayıyor · 2 tarayıcıda istemci dinlerken host kulaklığı görüyor, müzik host'ta çalmıyor")
        ctxH.close(); ctxC.close()
    except Exception as e: fail('MÜZİK: ' + str(e)[:300])
    report_errs(errs, 'maçta müzik')
    yc.close()
    # ---------- 10) TUŞ DÜZENİ (rekabetçi FPS) · GÜNDÜZ / GECE (güneş + hafif parlama, gece kafa lambası) · BOMBALAR (el bombası, flaş, molotof) ----------
    errs = []
    nc = b.new_context(viewport={'width': 1100, 'height': 640})
    try:
        N = page(nc, 'GECE-BOMBA', errs, 'Bombaci')
        bad = []
        # 10a) varsayılan tuşlar: Valorant / CS2 düzeni (Ctrl yok: tarayıcıda Ctrl+W sekmeyi kapatır)
        kd = N.evaluate("() => ['walk','crouch','inspect','ping','voice','spray','chat','radio','emote','slot4','req','mus','musN','vyes','vno','tmo','vsur'].map(a => KB.b[a].c + '=' + kbLabel(a)).join(' ')")
        if kd != 'ShiftLeft=SOL SHIFT KeyC=C KeyY=Y KeyZ=Z KeyV=V KeyT=T Enter=ENTER Digit6=6 Digit7=7 Digit4=4 Digit5=5 Digit8=8 Digit9=9 F1=F1 F2=F2 F4=F4 F6=F6': bad.append(f'varsayılan tuşlar {kd}')
        NGO = """([mi, tod]) => { const roster=[{id:'h',name:'Ben',team:0,agent:'vex'},{id:'x1',name:'Dost',team:0,agent:'mist',bot:true},{id:'y0',name:'Rakip',team:1,agent:'volt',bot:true},{id:'y1',name:'Rakip2',team:1,agent:'pulse',bot:true}];
            NET.mode='off'; G.myId='h'; launchGame(roster, {teamSize:2, fill:false, diff:'normal', map:mi, tod}); cineStop(false); S.phase='live'; S.phaseT=200; G.paused=true; if (UI.pauseOpen) togglePause(false);
            for (const p of S.players) if (p.ai) { p.ctrl='remote'; p.ai=null; }
            let spot=null; for (let i=0;i<40000&&!spot;i++){ const x=rand(TILE*3,WW-TILE*3), y=rand(TILE*3,WH-TILE*3); if (circleHits(x,y,PR+4) || CAMMASK[Math.floor(y/TILE)*MW+Math.floor(x/TILE)]) continue; if (FLR && x < FLR.split) continue; let ok=true; for (let k=0;k<8&&ok;k++){ const a=k*Math.PI/4; if (!losClear(x,y,x+Math.cos(a)*560,y+Math.sin(a)*560)) ok=false; } if (ok) spot=[x,y]; }
            window.__sp = spot; const me=S.pmap.h; if (spot) setPos(me, spot[0], spot[1]); return [S.cfg.tod, nightOn(), !!spot]; }"""
        g0 = N.evaluate(NGO, [0, 1])
        N.keyboard.down('ShiftLeft'); N.wait_for_timeout(120); wk = N.evaluate("() => [S.pmap.h.input.walk, S.pmap.h.input.crouch]"); N.keyboard.up('ShiftLeft')
        N.keyboard.down('KeyC'); N.wait_for_timeout(120); cr = N.evaluate("() => [S.pmap.h.input.walk, S.pmap.h.input.crouch]"); N.keyboard.up('KeyC')
        N.keyboard.press('Enter'); N.wait_for_timeout(150); ch = N.evaluate("() => { const o = !!CHAT.open; chatClose(false); return o; }")
        if g0 != [1, False, True] or wk != [True, False] or cr != [False, True] or not ch: bad.append(f'tuşlar maçta: Shift yürü {wk}, C eğil {cr}, ENTER sohbet {ch} {g0}')
        # 6 telsiz / 7 emote: aynı tuş kapatır, öbürü sekme değiştirir; kutuda seçim 1–5, 8, 9, 0, -, = (6 ve 7 atlanır), yazılar kutuda
        N.evaluate("() => { UIS.chat.length = 0; S.pmap.h._rq = []; }")
        N.keyboard.press('Digit6'); N.wait_for_timeout(80); r6 = N.evaluate("() => [UI.emoteOpen, CUI.tab, [...$('cbR').querySelectorAll('button b')].map(b => b.textContent).join(' ')]")
        N.keyboard.press('Digit6'); N.wait_for_timeout(80); r66 = N.evaluate("() => UI.emoteOpen")
        N.keyboard.press('Digit6'); N.wait_for_timeout(60); N.keyboard.press('Digit7'); N.wait_for_timeout(80); r67 = N.evaluate("() => [UI.emoteOpen, CUI.tab, [...$('cbE').querySelectorAll('button b')].map(b => b.textContent).join(' ')]")
        N.keyboard.press('Digit7'); N.wait_for_timeout(80); r77 = N.evaluate("() => UI.emoteOpen")
        N.keyboard.press('Digit6'); N.wait_for_timeout(60); N.keyboard.press('Digit8'); N.wait_for_timeout(120); r68 = N.evaluate("() => [UI.emoteOpen, UIS.chat.length ? UIS.chat[UIS.chat.length - 1].m === RADIO[5].m : false]")
        if r6 != [True, 'r', '1 2 3 4 5 8 9 0 - ='] or r66 or r67 != [True, 'e', '1 2 3 4 5 8 9'] or r77 or r68 != [False, True]: bad.append(f'6 telsiz / 7 emote kutusu {r6} {r66} {r67} {r77} {r68}')
        # 10b) GÜNDÜZ: güneş (MERKEZ'e de), güneşe bakınca hafif parlama, sırtını dönünce / duvar arkasında yok
        SUNLOOK = """() => { const V = todCur(), d = V.sun.dir, l = Math.hypot(d[0], d[1], d[2]); LOOK.yaw = Math.atan2(d[2], d[0]); LOOK.pitch = Math.min(1.3, Math.atan2(d[1], Math.hypot(d[0], d[2]))); return [!!V.sun, !!GLX.meshes.sky, !!GLX.meshes.skyN]; }"""
        sd = N.evaluate(SUNLOOK); N.wait_for_timeout(700)
        gl1 = N.evaluate("() => [TOD.glare ? +TOD.glare.k.toFixed(2) : 0, +TOD.sunVis.toFixed(2), GLX.hl[3]]")
        N.evaluate("() => { LOOK.yaw += Math.PI; LOOK.pitch = 0; }"); N.wait_for_timeout(400)
        gl2 = N.evaluate("() => TOD.glare ? +TOD.glare.k.toFixed(2) : 0")
        wb = N.evaluate("""() => { const V = todCur(), d = V.sun.dir, hl = Math.hypot(d[0], d[2]), ux = d[0] / hl, uy = d[2] / hl, me = S.pmap.h; // güneş yönünde hemen önü duvar olan yer
            for (let i = 0; i < 6000; i++) { const x = rand(TILE * 2, WW - TILE * 2), y = rand(TILE * 2, WH - TILE * 2); if (circleHits(x, y, PR + 2) || (FLR && x < FLR.split)) continue;
              if (raycast(x, y, ux, uy, 60).hit && !RC.low) { setPos(me, x, y); return true; } } return false; }""")
        N.evaluate(SUNLOOK); N.wait_for_timeout(700)
        gl3 = N.evaluate("() => [TOD.glare ? +TOD.glare.k.toFixed(2) : 0, +TOD.sunVis.toFixed(2)]")
        if sd != [True, True, True] or gl1[0] < 0.3 or gl1[1] < 0.9 or gl1[2] != 0 or gl2 > 0.01 or not wb or gl3[1] > 0.1 or gl3[0] > 0.05: bad.append(f'gündüz güneş / parlama {sd} {gl1} {gl2} {wb} {gl3}')
        # ekran parlaklığı: gündüz / gece (gece daha karanlık, lambanın aydınlattığı orta kenarlardan parlak)
        LUM = """() => { const me = S.pmap.h; setPos(me, __sp[0], __sp[1]); LOOK.yaw = 0.3; LOOK.pitch = -0.32; render(1 / 60); const gl = GLX.gl, w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, px = new Uint8Array(4);
            const L = (fx, fy) => { gl.readPixels(Math.floor(w * fx), Math.floor(h * fy), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return 0.3 * px[0] + 0.59 * px[1] + 0.11 * px[2]; };
            let c = 0, e = 0; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { c += L(0.42 + i * 0.04, 0.22 + j * 0.035); e += L(0.03 + i * 0.03, 0.05 + j * 0.03); } // sol alt köşe (sağ altta silah var)
            return [Math.round(c / 25), Math.round(e / 25)]; }"""
        N.evaluate("() => { LOOK.pitch = -0.32; }"); N.wait_for_timeout(300); dayL = N.evaluate(LUM)
        # 10c) GECE: hafif karanlık + kafa lambası; diğer oyuncunun lambası çizilir; botlar uzağı geç görür
        g1 = N.evaluate(NGO, [0, 2]); N.wait_for_timeout(400)
        nl = N.evaluate("() => [nightOn(), GLX.hl[3] > 0.9, GLX.ad[0] < 0.45, GLX.ad[1] < 0.3, !TOD.glare]")
        nightL = N.evaluate(LUM)
        lmp = N.evaluate("""() => { const me = S.pmap.h, o = S.pmap.x1; o.alive = true; setPos(o, me.x + Math.cos(LOOK.yaw) * 220, me.y + Math.sin(LOOK.yaw) * 220); LOOK.pitch = 0;
            let n = 0; const f = todLamp; window.todLamp = function () { n++; return f.apply(this, arguments); }; render(1 / 60); window.todLamp = f; return n; }""")
        bs = N.evaluate("""() => { const p = S.pmap.y0, e = S.pmap.h; setPos(p, 1000, 1000); setPos(e, 2500, 1000); p.ang = Math.PI; e.ang = 0; e.lastShot = -9; const far = todBotSees(p, e, 1500);
            e.ang = Math.PI; const lampAtMe = todBotSees(p, e, 1500); e.ang = 0; const near = todBotSees(p, e, 600); e.lastShot = S.time; const shot = todBotSees(p, e, 1500); return [far, lampAtMe, near, shot]; }""")
        tr_ = N.evaluate("""() => { const ni = MAPS.findIndex(m => m.id === 'neon'); let n2 = 0; for (let i = 0; i < 400; i++) if (todRoll({ map: 0 }) === 2) n2++;
            return [todRoll({ map: ni }), todRoll({ map: 0, mode: 'pk' }), todRoll({ map: 0, mode: 'tr' }), todRoll({ map: 0, tod: 2 }), todRoll({ map: 0, tod: 1 }), n2 > 80 && n2 < 200]; }""")
        if g1 != [2, True, True] or nl != [True, True, True, True, True] or not (nightL[1] < dayL[1] * 0.7 and nightL[0] > nightL[1] * 1.25) or lmp < 1 or bs != [False, True, True, True] or tr_ != [2, 1, 1, 2, 1, True]:
            bad.append(f'gece: ışık {nl}, parlaklık gündüz {dayL} gece {nightL}, lamba {lmp}, bot görüşü {bs}, zaman seçimi {tr_} {g1}')
        # PLAZA alt kat (tavan): güneş görünmez · gece lamba alt katta da
        pz = N.evaluate("""() => { const mi = MAPS.findIndex(m => m.id === 'plaza'); const roster=[{id:'h',name:'Ben',team:0,agent:'vex'},{id:'y0',name:'Rakip',team:1,agent:'volt',bot:true}];
            NET.mode='off'; G.myId='h'; launchGame(roster, {teamSize:1, fill:false, diff:'normal', map:mi, tod:1}); cineStop(false); S.phase='live'; S.phaseT=200; G.paused=true; if (UI.pauseOpen) togglePause(false);
            const me = S.pmap.h; for (let i = 0; i < 4000; i++) { const x = rand(FLR.split + TILE * 3, WW - TILE * 3), y = rand(TILE * 3, WH - TILE * 3); if (!circleHits(x, y, PR + 2) && flCeilAt(x, y) < 1e8) { setPos(me, x, y); break; } }
            return flCeilAt(me.x, me.y) < 1e8; }""")
        N.evaluate(SUNLOOK); N.wait_for_timeout(600)
        pz2 = N.evaluate("() => [+TOD.sunVis.toFixed(2), TOD.glare ? TOD.glare.k : 0]")
        if not pz or pz2[0] > 0.05 or pz2[1] > 0.01: bad.append(f'PLAZA alt kat: tavan altında güneş parlıyor {pz} {pz2}')
        # 10d) BOMBALAR: mağaza, 4. yuva, fırlatma, el bombası / flaş / molotof etkileri, ölünce gider, botlar
        N.evaluate(NGO, [0, 1])
        by_ = N.evaluate("""() => { const me = S.pmap.h; S.phase = 'buy'; S.phaseT = 30; me.credits = 5000; for (const it of ['he', 'fl', 'fl', 'fl', 'mo']) requestBuy(it);
            toggleBuy(); const B = $('buyBody'), r = [me.gr.slice(), me.credits, !!B.querySelector('.item[data-it=he]') && !!B.querySelector('.item[data-it=fl]') && !!B.querySelector('.item[data-it=mo]'), B.textContent.includes('BOMBALAR'),
              B.querySelector('.item[data-it=fl]').classList.contains('owned')]; closeBuy(); S.phase = 'live'; S.phaseT = 200; return r; }""")
        N.wait_for_timeout(200)
        N.keyboard.press('Digit4'); N.wait_for_timeout(150); k4 = N.evaluate("() => [S.pmap.h.slot, curW(S.pmap.h), S.pmap.h.gk]")
        N.keyboard.press('Digit4'); N.wait_for_timeout(150); k4b = N.evaluate("() => S.pmap.h.gk")
        # fırlatma (sol tık): mermi 'nade', türü elde seçili olan; son bomba atılınca eline silahı alır
        th = N.evaluate("""() => { const me = S.pmap.h; me.gr = [0, 1, 0]; me.gk = 1; me.switchT = 0; me.fireCD = 0; S.proj.length = 0; LOOK.yaw = 0; LOOK.pitch = 0; MOUSE.fp = (MOUSE.fp + 1) | 0; return 1; }""")
        N.wait_for_timeout(120)
        th2 = N.evaluate("() => { for (let i = 0; i < 3; i++) hostTick(SIM_DT); const pr = S.proj.find(q => q.type === 'nade'); const me = S.pmap.h; return [!!pr, pr ? pr.data.k : -1, me.gr.slice(), me.slot !== 4]; }")
        # etkiler (doğrudan): el bombası düşmanı yaralar, duvar arkasına geçmez · flaş bakanı kör eder, arkası dönüğü az, duvar arkasını hiç · molotof yakar
        fx = N.evaluate("""() => { const me = S.pmap.h, e = S.pmap.y0, e2 = S.pmap.y1, f = S.pmap.x1, [x, y] = __sp; S.proj.length = 0; S.areas.length = 0;
            for (const p of S.players) { p.alive = true; p.hp = 100; p.armor = 0; p.st = {}; }
            setPos(me, x, y); setPos(e, x + 200, y); setPos(f, x - 150, y);
            for (let k = 0; k < 49; k++) { const a = Math.PI / 2 + (k % 2 ? 1 : -1) * Math.floor((k + 1) / 2) * 0.13, px = x + 260 + Math.cos(a) * 228, py = y + Math.sin(a) * 228; if (!circleHits(px, py, PR) && losClear(x + 260, y, px, py, true, 20, 40)) { setPos(e2, px, py); break; } } // patlamayı açıkça gören, 228 birim uzakta (tam çember: yalnızca güney yarısında aranınca duvar dibinde bazen yer bulunmuyordu)
            nadeHE(x + 260, y, me, me.team); const he = [Math.round(e.hp), Math.round(e2.hp), Math.round(me.hp) === 100 || me.hp < 100];
            // duvarın arkası: ince duvarın iki yanı
            let thin = null; for (let ty = 2; ty < MH - 2 && !thin; ty++) for (let tx = 2; tx < MW - 3 && !thin; tx++) { const i = ty * MW + tx; if (grid[i] === T_WALL && !solidT(tx - 1, ty) && !solidT(tx + 1, ty) && !solidT(tx - 2, ty) && !solidT(tx + 2, ty) && !CAMMASK[i - 1] && !CAMMASK[i + 1]) thin = [tx, ty]; }
            for (const p of S.players) { p.alive = true; p.hp = 100; p.st = {}; }
            const wx = thin[0] * TILE, wy = (thin[1] + 0.5) * TILE; setPos(e, wx + TILE + 40, wy); setPos(e2, 100, 100); setPos(f, 140, 140); setPos(me, 180, 180);
            nadeHE(wx - 40, wy, me, me.team); const wall = Math.round(e.hp);
            // flaş
            for (const p of S.players) { p.alive = true; p.hp = 100; p.st = {}; }
            setPos(me, x - 250, y); me.ang = 0; setPos(e, x + 250, y); e.ang = Math.PI; setPos(e2, x + 200, y + 100); e2.ang = 0.2; setPos(f, x - 150, y + 150); f.ang = 0; // 135°: açık olduğu NGO'da doğrulanan yön (eski yer -200, +80 bazen duvarın içine düşüyordu)
            nadeFlash(x, y); const fl = [+(e.st.blind || 0).toFixed(1), +(e2.st.blind || 0).toFixed(1), +(f.st.blind || 0).toFixed(1), +(me.st.blind || 0).toFixed(1)];
            for (const p of S.players) p.st = {}; setPos(e, wx + TILE + 40, wy); e.ang = Math.PI; nadeFlash(wx - 60, wy); const flw = +(e.st.blind || 0).toFixed(1);
            // molotof
            for (const p of S.players) { p.alive = true; p.hp = 100; p.st = {}; p.armor = 0; p.input = blankInput(); p.input.ang = p.ang; }
            setPos(me, x - 300, y); setPos(e, x + 30, y); setPos(e2, x + 400, y + 400); setPos(f, x - 30, y + 20);
            nadeFire(x, y, me); const ar = S.areas.find(a => a.type === 'molo'); for (let i = 0; i < 60; i++) hostTick(SIM_DT);
            const mo = [!!ar, Math.round(e.hp), Math.round(e2.hp), ffOn() ? f.hp < 100 : f.hp === 100, Math.round(me.hp)];
            for (let i = 0; i < 400; i++) hostTick(SIM_DT); const gone = !S.areas.some(a => a.type === 'molo');
            return { he, wall, fl, flw, mo, gone }; }""")
        dz = N.evaluate("""() => { const me = S.pmap.h, e = S.pmap.y0; me.alive = true; me.hp = 100; me.gr = [1, 1, 1]; killPlayer(me, e, 'vandal'); const a = me.gr.slice(); me.alive = true; me.gr = [1, 2, 1]; resetEconomy(me); return [a, me.gr.slice()]; }""")
        bt = N.evaluate("""() => { const b = S.pmap.y0, me = S.pmap.h, [x, y] = __sp; b.alive = true; b.hp = 100; b.ai = newAI(b); b.ctrl = 'bot'; b.gr = [0, 0, 1]; b.fireCD = 0; b.lastThrow = -9; S.proj.length = 0;
            setPos(b, x, y); const lk = { x: x + 500, y, t: S.time }; const o = Math.random; Math.random = () => 0.1; let used = false, bought = 0;
            try { used = nadeBotUse(b, b.ai, null, lk, null, 1e9, 'def', true); b.gr = [0, 0, 0]; b.credits = 6000; nadeBotBuy(b); bought = nadeCount(b); } finally { Math.random = o; }
            b.ctrl = 'remote'; b.ai = null; return [used, S.proj.some(q => q.type === 'nade' && q.owner === b.id && q.data.k === 2), bought > 0]; }""")
        en_ = N.evaluate("async () => { setLang('en'); S.phase = 'buy'; toggleBuy(); await new Promise(r => setTimeout(r, 80)); const t = $('buyBody').textContent; closeBuy(); setLang('tr'); S.phase = 'live'; return [t.includes('GRENADES'), t.includes('HE GRENADE'), t.includes('MOLOTOV'), t.includes('FLASHBANG')]; }")
        if by_ != [[1, 2, 1], 3900, True, True, True] or k4 != [4, 'nade', 0] or k4b != 1: bad.append(f'bomba: mağaza / 4. yuva {by_} {k4} {k4b}')
        if th2 != [True, 1, [0, 0, 0], True]: bad.append(f'bomba: sol tıkla fırlatma {th2}')
        if not (fx['he'][0] < 60 and 60 < fx['he'][1] < 100) or fx['wall'] != 100: bad.append(f"el bombası: hasar / duvar {fx['he']} {fx['wall']}")
        if not (fx['fl'][0] > 2.5 and fx['fl'][1] < 2.5 and fx['fl'][2] > 1 and fx['fl'][3] > 1) or fx['flw'] != 0: bad.append(f"flaş: kör etme {fx['fl']} duvar {fx['flw']}")
        if not (fx['mo'][0] and fx['mo'][1] < 75 and fx['mo'][2] == 100 and fx['mo'][3] and fx['mo'][4] == 100) or not fx['gone']: bad.append(f"molotof: {fx['mo']} söndü {fx['gone']}")
        if dz != [[0, 0, 0], [0, 0, 0]] or bt != [True, True, True] or en_ != [True, True, True, True]: bad.append(f'bomba: ölünce / ekonomi sıfırlanınca {dz}, botlar {bt}, İngilizce {en_}')
        if bad: fail('GECE / GÜNDÜZ · BOMBALAR · TUŞLAR: ' + ' · '.join(bad))
        else: ok(f"TUŞ DÜZENİ (Shift yürü, C eğil, ENTER sohbet, Z ping, V bas-konuş, T sprey, Y incele, 4 bombalar, 5 bomba iste, 6 telsiz, 7 emote, 8 müzik, 9 sonraki şarkı — aynı tuş kapatır, kutuda 1–5 8 9 0 - =, F1/F2 oy, F4 mola, F6 teslim) · GÜNDÜZ: güneş (MERKEZ'e de) + bakınca hafif parlama {gl1[0]}, sırtını dönünce / duvar arkasında / PLAZA tavanı altında yok · GECE: ışık azalır, ekran gündüz {dayL} → gece {nightL} (lamba ortayı aydınlatır), diğer oyuncunun lambası, botlar uzağı lamba / namlu ışığıyla görür, NEON hep gece, parkur / poligon gündüz · BOMBALAR: mağaza (adet sınırı), 4 ile ele al / tür değiştir, sol tıkla fırlat, el bombası {fx['he'][0]} can bıraktı (duvar arkası korunur), flaş bakanı {fx['fl'][0]} sn kör eder, molotof yakar ve söner, ölünce / ekonomi sıfırlanınca gider, botlar alır ve atar, İngilizce")
        # 10e) iki tarayıcı: zaman herkeste aynı · istemci bomba alır, 4 ile eline alır, fırlatır → host'ta ve istemcide mermi + molotof ateşi
        ctxH = b.new_context(viewport={'width': 900, 'height': 520}); ctxC = b.new_context(viewport={'width': 900, 'height': 520})
        H = page(ctxH, 'BOMBA-HOST', errs, 'BombaHost'); C = page(ctxC, 'BOMBA-İST', errs, 'BombaKonuk')
        H.click('#btnPlay'); H.click('#btnHost')
        if not until(H, "() => UI.screen==='scr-lobby' && (document.getElementById('lbCode').textContent||'').replace(/-/g,'').length>=5", 60): raise Exception('oda açılamadı')
        code = H.inner_text('#lbCode')
        C.click('#btnPlay'); C.click('#btnJoin'); C.fill('#inCode', code); C.click('#btnConnect')
        if not until(C, "() => UI.screen==='scr-lobby'", 80): raise Exception('istemci katılamadı')
        H.select_option('#lbSize', '1'); H.wait_for_timeout(400)
        H.click('#btnLobbyStart'); until(H, "() => !!NET.sel", 40)
        H.evaluate("() => { const s = NET.sel; if (s && s.ph === 'ban') banFinish(); const t = NET.sel, free = AGENT_IDS.filter(a => !(t.bans || []).includes(a)); t.players.forEach((p, i) => { t.picks[p.id] = free[i]; t.locks[p.id] = true; }); selBroadcast(); }")
        if not until(C, "() => !!(G.running && S)", 80): raise Exception('maç istemcide başlamadı')
        cid = C.evaluate("() => G.myId")
        tdy = [H.evaluate("() => [S.cfg.tod, nightOn()]"), C.evaluate("() => [S.cfg.tod, nightOn()]")]
        H.evaluate(f"() => {{ cineStop(false); S.phase = 'buy'; S.phaseT = 60; for (const p of S.players) if (p.ai) {{ p.ctrl = 'remote'; p.ai = null; }} S.pmap['{cid}'].credits = 5000; }}")
        C.evaluate("() => { cineStop(false); if (UI.pauseOpen) togglePause(false); }")
        until(C, "() => S.phase === 'buy' && S.pmap[G.myId].credits === 5000", 30)
        C.evaluate("() => requestBuy('mo')")
        cb_ = until(H, f"() => S.pmap['{cid}'].gr[2] === 1", 30) and until(C, "() => S.pmap[G.myId].gr[2] === 1", 30)
        H.evaluate("() => { S.phase = 'live'; S.phaseT = 150; }"); until(C, "() => S.phase === 'live'", 30)
        C.keyboard.press('Digit4')
        cs_ = until(H, f"() => S.pmap['{cid}'].slot === 4", 30) and until(C, "() => curW(S.pmap[G.myId]) === 'nade'", 30)
        C.wait_for_timeout(500); C.evaluate("() => { MOUSE.fp = (MOUSE.fp + 1) | 0; }")
        cp_ = until(C, "() => S.proj.some(q => q.type === 'nade' && q.k === 2)", 30)
        ca_ = until(H, f"() => S.areas.some(a => a.type === 'molo' && a.owner === '{cid}')", 40) and until(C, "() => S.areas.some(a => a.type === 'molo')", 40)
        cg_ = C.evaluate("() => [S.pmap[G.myId].gr.slice(), S.pmap[G.myId].slot !== 4]")
        if tdy[0] != tdy[1] or not cb_ or not cs_ or not cp_ or not ca_ or cg_ != [[0, 0, 0], True]:
            fail(f'BOMBA (çok oyunculu): zaman {tdy}, satın alma {cb_}, 4. yuva {cs_}, istemcide mermi {cp_}, molotof ateşi {ca_}, envanter {cg_}')
        else: ok(f'BOMBALAR + GÜNDÜZ / GECE (çok oyunculu): maçın zamanı herkeste aynı {tdy[0]}, istemci molotof aldı, 4 ile eline aldı, fırlattı → mermi istemcide görünür, ateş host\'ta ve istemcide')
        ctxH.close(); ctxC.close()
    except Exception as e: fail('GECE / BOMBALAR: ' + str(e)[:300])
    report_errs(errs, 'gece / bombalar')
    nc.close()

    # ---------- 11+) sonraki bölümler: tests/sections.py (oyuncu güvenliği, yeni silahlar, yeni modlar, eğitim, maç tekrarı, klan, turnuva, takas, 3B lobi odası) ----------
    for s in sections.SECTIONS.values(): s(b, SecT)
    b.close()
except OnlyDone: pass
finally:
    sig.kill(); fb.kill(); srv.shutdown()

print()
if FAILS:
    print(f'SONUÇ: {len(FAILS)} SORUN BULUNDU')
    for f in FAILS: print(' -', f)
    sys.exit(1)
print('SONUÇ: SORUN YOK')
