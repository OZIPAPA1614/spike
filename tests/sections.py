"""NOVA testleri — 11. bölüm ve sonrası (tests/check.py çağırır; tek başına: python3 tests/check.py --only=11).
Her bölüm: def sN(b, T) — b: tarayıcı, T: ortak yardımcılar (page, until, fail, ok, report_errs…)."""
import json, urllib.request

PAD = """(() => { const btns = Array.from({ length: 18 }, () => ({ pressed: false, value: 0 }));
  window.__pad = { id: 'Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)', index: 0, connected: false, mapping: 'standard', axes: [0, 0, 0, 0], buttons: btns, timestamp: 0 };
  Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => [window.__pad.connected ? window.__pad : null, null, null, null] });
  window.__frames = n => new Promise(r => { const f = () => (n-- <= 0 ? r() : requestAnimationFrame(f)); f(); });
  window.__tap = async i => { const b = __pad.buttons[i]; b.pressed = true; b.value = 1; await __frames(3); b.pressed = false; b.value = 0; await __frames(3); }; })();"""
PCON = "() => { __pad.connected = true; window.dispatchEvent(new Event('gamepadconnected')); }"
TOUCH = {'viewport': {'width': 844, 'height': 390}, 'has_touch': True, 'is_mobile': True, 'device_scale_factor': 1}
TRCH = "[ÇĞİÖŞÜçğıöşü]"
def dump(T): return json.loads(urllib.request.urlopen(f'http://127.0.0.1:{T.FBP}/dump', timeout=10).read())['db']
def mock(T, q): urllib.request.urlopen(f'http://127.0.0.1:{T.FBP}/{q}', timeout=10).read()
def signup(pg, nick): pg.evaluate("async n => { await ACC.signUp(n, 'sifre123'); FR.onLogin(); SHOP.load(); $('inName').value = n; }", nick)
def room(T, H, *cs):  # H oda açar, cs katılır; dönen: kod
    H.click('#btnPlay'); H.click('#btnHost')
    if not T.until(H, "() => UI.screen==='scr-lobby' && (document.getElementById('lbCode').textContent||'').replace(/-/g,'').length>=5", 80): raise Exception('oda açılamadı')
    code = H.inner_text('#lbCode')
    for c in cs:
        c.click('#btnPlay'); c.click('#btnJoin'); c.fill('#inCode', code); c.click('#btnConnect')
        if not T.until(c, "() => UI.screen==='scr-lobby'", 100): raise Exception('istemci katılamadı')
    return code
def start(T, H, *cs):  # lobiden maça: ajanlar kendiliğinden, sinematik atlanır
    H.click('#btnLobbyStart'); T.until(H, "() => !!NET.sel || (G.running && !!S)", 60)
    H.evaluate("""() => { const s = NET.sel; if (!s) return; if (s.ph === 'ban') banFinish(); const t = NET.sel, free = AGENT_IDS.filter(a => !(t.bans || []).includes(a));
        t.players.forEach((p, i) => { t.picks[p.id] = free[i % free.length]; t.locks[p.id] = true; }); }""")
    for x in (H,) + cs:
        if not T.until(x, "() => !!(G.running && S)", 120): raise Exception('maç başlamadı')
        x.evaluate("() => { try { cineStop(false); } catch (e) { } }")

# ---------- 11) OYUNCU GÜVENLİĞİ: küfür filtresi (TR + EN, gizlenmiş yazımlar, yanlış alarm yok), yeni adda küfür reddi · sessize al, yazılarını gizle,
#      ENGELLE (spk_block + bulut, istekler yok sayılır, arkadaşlıktan çıkar), ŞİKAYET (kural yokken kuyruk, hız sınırı, rep kaydı), admin listesi,
#      lobide ⋯, maçta OYUNCULAR, kol, telefon, İngilizce ----------
def s11(b, T):
    errs = []; bad = []
    ctx = [b.new_context(viewport={'width': 1000, 'height': 640}) for _ in range(4)]
    try:
        A = T.page(ctx[0], 'GÜVENLİK-A', errs, 'Guvenli', init=PAD)
        f = A.evaluate("""() => { const hit = ['amk', 'S1KT1R git', 's i k t i r', 'o.r.o.s.p.u', 'OROSPUUU', 'a$$hole', 'fuuuck', 'PİÇ kurusu', 'ananısikeyim'], ok = ['eksiktir', 'klasik mod', 'sık sık', 'götür bombayı', 'sıkıldım', 'kafasına sıktım', 'sıçradı', 'Niger', 'as i know', 'şikayet et', 'cocktail', 'boks'];
            return { miss: hit.filter(w => !sfCensor(w).includes('***')), wrong: ok.filter(w => sfCensor(w) !== w), one: sfCensor('sen tam bir orospu çocuğusun ya'),
              nick: [FR.validNick('S1kt1r_git', true), FR.validNick('amk35', true), FR.validNick('S1kt1r_git'), FR.validNick('Kuzgun_06', true), FR.validNick('Eksik1', true)] }; }""")
        if f['miss'] or f['wrong'] or f['one'] != 'sen tam bir *** çocuğusun ya' or f['nick'] != [False, False, True, True, True]: bad.append(f'küfür filtresi {f}')
        A.evaluate("() => uiAccountOpen('up')"); A.fill('#accNick', 'Siktir_git'); A.fill('#accPass', 'sifre123'); A.click('#accGo'); A.wait_for_timeout(300)
        if 'uygun değil' not in A.inner_text('#accErr') or A.evaluate("() => !!FR.acc"): bad.append('küfürlü adla kayıt reddedilmedi')
        A.evaluate("() => $('accOv').classList.add('hidden')")
        B = T.page(ctx[1], 'GÜVENLİK-B', errs, 'Kufurbaz')
        signup(A, 'Guvenli'); signup(B, 'Kufurbaz')
        bu = B.evaluate("() => ACC.uid")
        A.evaluate("bu => { FR.list.push({ uid: bu, nick: 'Kufurbaz', since: 1, online: false }); return ACC.friendAdd(bu, 'Kufurbaz'); }", bu)
        room(T, A, B)
        # sohbet: küfür *** olur, ayar kapanınca olduğu gibi
        B.fill('#lbChatIn', 'selam siktir git'); B.click('#lbChatSend')
        c1 = T.until(A, "() => $('lbChatLog').textContent.includes('selam *** git')", 30)
        A.evaluate("() => { openSettings(); $('stPf').click(); }"); c2 = A.evaluate("() => [localStorage.getItem('spk_pf'), $('stPf').textContent, $('lbChatLog').textContent.includes('siktir')]")
        A.evaluate("() => { $('stPf').click(); closeSettings(); }"); c3 = A.evaluate("() => [localStorage.getItem('spk_pf'), $('lbChatLog').textContent.includes('siktir')]")
        if not c1 or c2 != ['0', 'KAPALI', True] or c3 != ['1', False]: bad.append(f'sohbette filtre {c1} {c2} {c3}')
        # ⋯ penceresi: sessize al + yazılarını gizle
        if A.locator('#scr-lobby .slot .sfdot').count() != 1: bad.append('lobide ⋯ yalnızca diğer oyuncuda olmalı')
        A.click('#scr-lobby .slot .sfdot')
        p0 = A.evaluate("() => [UI.sfOpen, $('sfT').textContent, [...$('sfB').querySelectorAll('button')].map(b => b.textContent)]")
        if p0 != [True, 'Kufurbaz', ['SESİNİ KAPAT', 'YAZILARINI GİZLE', 'ENGELLE', 'ŞİKAYET ET']]: bad.append(f'⋯ penceresi {p0}')
        bid = A.evaluate("() => NET.lobby.players.find(p => p.name === 'Kufurbaz').id")
        VP = "id => { AU.init(); VC.removeRemote(id); VC.play(id, new Uint8Array(480).fill(90)); const r = [!!VC.in[id], VC.gainFor(id)[0] > 0]; VC.removeRemote(id); return r; }"
        v0 = A.evaluate(VP, bid); A.click('#sfB button >> nth=0'); v1 = A.evaluate(VP, bid)
        A.click('#sfB button >> nth=1'); A.keyboard.press('Escape'); A.wait_for_timeout(100)
        i1 = A.evaluate("() => [UI.sfOpen, document.querySelector('#scr-lobby .sfdot').textContent, $('lbChatLog').textContent.includes('selam')]")
        B.wait_for_timeout(600); B.fill('#lbChatIn', 'gizli mesaj'); B.click('#lbChatSend'); B.wait_for_timeout(900)
        h1 = A.evaluate("() => $('lbChatLog').textContent.includes('gizli mesaj')")
        if v0 != [True, True] or v1 != [False, False] or i1 != [False, '🔇', False] or h1: bad.append(f'sessize al / gizle {v0} {v1} {i1} {h1}')
        # şikayet: kural yokken kuyrukta bekler; aynı oyuncu maç başına bir; kural gelince yazılır (son sohbet satırlarıyla)
        mock(T, 'repmode?on=0')
        A.click('#scr-lobby .slot .sfdot'); A.click('#sfB button >> nth=3'); rs = A.evaluate("() => [...$('sfB').querySelectorAll('button')].map(b => b.textContent)")
        A.click('#sfB button >> nth=1'); q1 = T.until(A, "() => SF.rep.q.length === 1 && !SF.busy && [...document.querySelectorAll('.toast')].some(t => t.textContent.includes('kaydedildi'))", 30)
        q2 = A.evaluate("() => [sfReport(SFU.w, 'hile'), JSON.parse(localStorage.getItem('spk_rep')).q.length]")
        lim = A.evaluate("() => { const h = SF.rep.h; SF.rep.h = [1, 2, 3, 4, 5].map(() => Date.now()); const r = sfReport({ uid: 'baska', name: 'Baska' }, 'hile'); SF.rep.h = h; return r; }")
        mock(T, 'repmode?on=1'); q3 = A.evaluate("() => sfFlush()"); rep = list((dump(T).get('rep') or {}).values()); au = A.evaluate("() => ACC.uid")
        if rs != ['HİLE', 'KÜFÜR / HAKARET', 'OYUNU BOZMA', 'UYGUNSUZ AD'] or not q1 or q2 != ['dup', 1] or lim != 'lim' or q3 != 0 or len(rep) != 1: bad.append(f'şikayet {rs} {q1} {q2} {lim} {q3} {len(rep)}')
        elif rep[0]['by'] != au or rep[0]['u'] != bu or rep[0]['n'] != 'Kufurbaz' or rep[0]['r'] != 'kufur' or 'selam siktir git' not in rep[0]['c'] or not isinstance(rep[0]['t'], int): bad.append(f'şikayet kaydı {rep[0]}')
        sec = B.evaluate("""async u => { const t = async (m, p, v) => { try { await ACC.db(m, p, v); return 1; } catch (e) { return 0; } }, R = { by: ACC.uid, u: 'x', n: 'x', r: 'hile', m: '', c: '', t: { '.sv': 'timestamp' } };
            return [await t('GET', 'rep'), await t('PUT', 'rep/t1', Object.assign({}, R, { by: u })), await t('PUT', 'rep/t2', Object.assign({}, R, { r: 'xx' })), await t('PUT', 'rep/t3', R), await t('PUT', 'rep/t3', R), await t('DELETE', 'rep/t3')]; }""", au)
        if sec != [0, 0, 0, 1, 0, 0]: bad.append(f'rep kuralı (okuma / başkası adına / sebep / yeni / üstüne yazma / silme) {sec}')
        # ENGELLE: kalıcı + bulut, arkadaşlıktan çıkar, isteği yok sayılır
        A.keyboard.press('Escape'); A.click('#scr-lobby .slot .sfdot'); A.click('#sfB button >> nth=2'); A.click('#sfX')
        e1 = A.evaluate("bu => [JSON.parse(localStorage.getItem('spk_block')).filter(e => !e.x).map(e => e.u), FR.isFriend(bu), document.querySelector('#scr-lobby .sfdot').textContent]", bu)
        B.evaluate("() => { FR.list = []; FR.request(NET.lobby.players[0].uid, 'Guvenli'); }")
        T.until(A, "async () => !!(await ACC.db('GET', 'users/' + ACC.uid + '/inbox/" + bu + "'))", 30)
        e2 = A.evaluate("async bu => { await FR.doSync(); FR.onData({ _uid: bu, _nick: 'Kufurbaz', send() { } }, { t: 'freq' }); return [FR.reqIn.length, FR.pops.length]; }", bu) + [T.until(A, "async () => (await ACC.db('GET', 'users/' + ACC.uid + '/inbox/" + bu + "')) === null", 20)]
        cl = T.until(A, "async () => { const p = await ACC.db('GET', 'users/' + ACC.uid + '/prof'); return !!(p && p.bl && p.bl.some(e => e.u === '" + bu + "' && !e.x)); }", 40)
        if e1 != [[bu], False, '⛔'] or e2 != [0, 0, True] or not cl: bad.append(f'engelle {e1} {e2} bulut {cl}')
        # ikinci cihaz (aynı hesap): engel listesi buluttan gelir; orada kaldırılınca ilk cihazda da kalkar
        D = T.page(ctx[2], 'GÜVENLİK-2', errs, 'Guvenli')
        D.evaluate("async () => { await ACC.signIn('Guvenli', 'sifre123'); FR.onLogin(); SHOP.load(); }")
        d1 = T.until(D, "() => sfUidBlocked('" + bu + "')", 40)
        D.evaluate("() => { openSettings(); $('stBlk').click(); }"); dl = D.evaluate("() => [$('sfT').textContent, $('sfB').querySelectorAll('.sfrow').length]")
        D.click('#sfB .sfrow button'); D.wait_for_timeout(1500); dc = D.evaluate("() => [sfUidBlocked('" + bu + "'), $('stBlk').textContent, $('sfB').querySelectorAll('.sfrow').length]")
        D.evaluate("() => ACC.logout()")
        a2 = A.evaluate("async bu => { ACC.pvT = 0; await ACC.sync('lobby', ''); return sfUidBlocked(bu); }", bu)
        if not d1 or dl != ['ENGELLENEN OYUNCULAR', 1] or dc != [False, 'LİSTE (0)', 0] or a2: bad.append(f'engel bulut birleştirme {d1} {dl} {dc} {a2}')
        # maçta: uid kadroda, OYUNCULAR bölümü, kolla aç → engelle, sohbet + telsiz gizli
        A.select_option('#lbSize', '1'); A.evaluate("() => { SF.m = {}; }"); A.wait_for_timeout(300)
        start(T, A, B)
        A.evaluate("() => { S.phase = 'live'; S.phaseT = 120; for (const p of S.players) if (p.ai) { p.ctrl = 'remote'; p.ai = null; } }"); B.evaluate("() => { if (UI.pauseOpen) togglePause(false); }")
        B.evaluate("() => chatSend('naber amk')"); g1 = T.until(A, "() => UIS.chat.some(c => c.m === 'naber amk')", 30)
        hud = A.evaluate("() => { const o = ctx.fillText, L = []; ctx.fillText = function (t) { L.push(String(t)); return o.apply(this, arguments); }; CHAT.open = true; drawChat(0, S.pmap[G.myId]); CHAT.open = false; ctx.fillText = o; return L; }")
        if not g1 or 'naber ***' not in hud: bad.append(f'maç içi sohbet filtresi {g1} {hud}')
        A.evaluate("() => togglePause(true)"); A.wait_for_timeout(150)
        pm = A.evaluate("id => [S.pmap[id].uid, !$('pmPl').classList.contains('hidden'), $('pmPlL').textContent]", bid)
        A.evaluate(PCON); A.evaluate("async () => { await __tap(12); padSetFoc($('pmPlL').children[0]); await __tap(0); }") # ilk basış kolu uyandırır
        k1 = A.evaluate("() => [UI.sfOpen, PAD.root && PAD.root.id, PAD.foc && PAD.foc.textContent]")
        A.evaluate("async () => { padSetFoc($('sfB').children[2]); await __tap(0); }"); k2 = A.evaluate("bu => sfUidBlocked(bu)", bu)
        A.evaluate("() => __tap(1)"); k3 = A.evaluate("() => [UI.sfOpen, UI.pauseOpen, UI.overlay, $('pmPlL').textContent, UIS.chat.length]")
        B.wait_for_timeout(700); B.evaluate("() => { chatSend('gorunmez'); }"); B.wait_for_timeout(900)
        k4 = A.evaluate("id => { handleEvent({ k: 'chat', id, n: 'Kufurbaz', tm: 1, m: 'A bölgesi', r: 1 }); return [UIS.chat.some(c => c.m === 'gorunmez'), UIS.chat.some(c => c.r), (SF.log['u:' + S.pmap[id].uid] || []).includes('gorunmez')]; }", bid)
        if pm[0] != bu or not pm[1] or 'Kufurbaz' not in pm[2]: bad.append(f'OYUNCULAR bölümü {pm}')
        if k1 != [True, 'sfOv', 'SESİNİ KAPAT'] or not k2 or k3[:3] != [False, True, True] or '⛔' not in k3[3] or k3[4] != 0: bad.append(f'kolla engelleme {k1} {k2} {k3}')
        if k4 != [False, False, True]: bad.append(f'engellenenin yazısı / telsizi {k4}')
        # admin (OZN) listesi: görür, siler
        O = T.page(ctx[3], 'GÜVENLİK-OZN', errs, 'OZN')
        O.evaluate("async () => { try { await ACC.signUp('OZN', 'sifre123'); } catch (e) { await ACC.signIn('OZN', 'sifre123'); } FR.onLogin(); SHOP.load(); admVis(); admOpen(); }")
        O.click('#admRepGo'); o1 = T.until(O, "() => document.querySelectorAll('#admRepL .ar').length === 2", 30)
        o2 = O.evaluate("() => { const r = [...document.querySelectorAll('#admRepL .ar')].find(x => x.querySelector('b').textContent === 'Kufurbaz'); return r ? [r.textContent.includes('KÜFÜR'), r.textContent.includes('Guvenli'), r.querySelector('pre').textContent.includes('selam')] : null; }")
        O.evaluate("() => [...document.querySelectorAll('#admRepL .ar button')].forEach(b => b.click())"); o3 = T.until(O, "() => !document.querySelector('#admRepL .ar')", 30)
        mock(T, 'repmode?on=0'); O.click('#admRepGo'); o4 = T.until(O, "() => $('admRepMsg').textContent.includes('İzin yok')", 20)
        if not o1 or o2 != [True, True, True] or not o3 or dump(T).get('rep') or not o4: bad.append(f'admin şikayet listesi {o1} {o2} {o3} {o4}')
        if bad: T.fail('OYUNCU GÜVENLİĞİ: ' + ' · '.join(bad))
        else: T.ok("OYUNCU GÜVENLİĞİ: küfür filtresi (TR + EN, gizlenmiş yazım, yanlış alarm yok; ayardan kapanır), küfürlü yeni ad reddi · ⋯ / OYUNCULAR: sesini kapat, yazılarını gizle, engelle (bulut + ikinci cihaz, arkadaşlıktan çıkar, istekleri yok sayılır), şikayet (kural yokken kuyruk, maç başına 1, saatte 5, son satırlar) · kol · admin listesi + silme · rep kuralı")
    except Exception as e: T.fail('OYUNCU GÜVENLİĞİ: ' + ' · '.join(bad + [str(e)[:400]]))
    T.report_errs(errs, 'oyuncu güvenliği')
    for c in ctx: c.close()
    # telefon (844×390) + İngilizce: pencere sığar, Türkçe kalmaz
    errs = []; bad = []
    c = b.new_context(**TOUCH)
    try:
        P = T.page(c, 'GÜVENLİK-TELEFON', errs, 'Telefoncu')
        r = P.evaluate("""async () => { setLang('en'); const w = { id: 'p1', uid: 'abc', name: 'Rakip' }, o = [];
            const chk = k => { const r = document.querySelector('#sfOv .panel').getBoundingClientRect(), bs = [...document.querySelectorAll('#sfOv button')].filter(x => x.offsetParent); o.push([k, r.top >= 0 && r.bottom <= innerHeight, bs.every(x => x.getBoundingClientRect().height >= 32), document.querySelector('#sfOv').innerText.replace('Rakip', '')]); };
            sfOpen(w); await new Promise(r => setTimeout(r, 60)); chk('p'); [...$('sfB').children][3].click(); await new Promise(r => setTimeout(r, 60)); chk('r'); sfBack(); sfClose();
            sfSetBlock(w, true); openSettings(); $('stBlk').click(); await new Promise(r => setTimeout(r, 60)); chk('l'); const st = $('stBlk').textContent; sfClose(); closeSettings(); sfSetBlock(w, false);
            return [o, st, document.documentElement.scrollWidth <= innerWidth]; }""")
        import re
        for k, fit, big, txt in r[0]:
            if not fit or not big: bad.append(f'telefonda pencere ({k}) sığmıyor / düğme küçük {fit} {big}')
            if re.search(TRCH, txt): bad.append(f'İngilizcede Türkçe ({k}): {txt!r}')
        if r[1] != 'LIST (1)' or not r[2]: bad.append(f'ayar düğmesi {r[1]} taşma {r[2]}')
        if T.SHOTS: P.evaluate("() => { setLang('tr'); sfOpen({ id: 'p1', uid: 'abc', name: 'Rakip' }); }"); P.wait_for_timeout(150); P.screenshot(path=T.SHOTS + '/11_telefon.png')
        if bad: T.fail('OYUNCU GÜVENLİĞİ (telefon / İngilizce): ' + ' · '.join(bad))
        else: T.ok('OYUNCU GÜVENLİĞİ (telefon 844×390 + İngilizce): pencere, sebepler ve engel listesi sığar, Türkçe kalmadı')
    except Exception as e: T.fail('OYUNCU GÜVENLİĞİ (telefon): ' + str(e)[:300])
    T.report_errs(errs, 'oyuncu güvenliği (telefon)')
    c.close()

LANE = """window.__lane = L => { for (const s of mapSpots()) for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) { // boş düz koridor: [x, y, açı]
  const q = Array.isArray(s) ? { x: s[0], y: s[1] } : s; let ok = true; for (let d = 0; d <= L + 40 && ok; d += 20) if (circleHits(q.x + Math.cos(a) * d, q.y + Math.sin(a) * d, PR + 6)) ok = false;
  if (ok && losClear(q.x, q.y, q.x + Math.cos(a) * L, q.y + Math.sin(a) * L) && !(CAMR && (camRoomIn2(q) || camRoomIn2({ x: q.x + Math.cos(a) * L, y: q.y + Math.sin(a) * L })))) return [q.x, q.y, a]; } return null; };
  window.camRoomIn2 = p => { try { return camNoPvp(p); } catch (e) { return false; } };"""
SOLO = """cfg => { const A=['vex','ignis','mist','aegis','pulse'], B=['chrono','terra','vital','volt','phantom'], R=[], n = cfg.teamSize || 5;
  A.slice(0, n).forEach((a, j) => R.push({ id: j ? 'x' + j : 'h', name: j ? a : 'Deneme', team: 0, agent: a, bot: j > 0 })); B.slice(0, n).forEach((a, j) => R.push({ id: 'y' + j, name: a, team: 1, agent: a, bot: true }));
  NET.mode = 'off'; G.myId = 'h'; launchGame(R, Object.assign({ teamSize: 5, fill: true, diff: 'normal', map: 0, tod: 1 }, cfg)); try { cineStop(false); } catch (e) { } uiShow(null); }"""
FREEZE = "() => { for (const p of S.players) if (p.ai) { p.ctrl = 'remote'; p.ai = null; } S.phase = 'live'; S.phaseT = 999; }"

# ---------- 12) YENİ SİLAHLAR: Çakal (makineli tabanca), Boğa (pompalı), Ayı (ağır makineli), Şahin (yarı otomatik nişancı) — satın alma, saçma hasarı
#      (yakında tek atış, uzakta zayıf, tek isabet sayılır), duvar delme, dürbün, botlar alır ve öldürür, silah yarışı sırası, modeller + skin,
#      mağaza (bilgisayar / telefon / İngilizce), 2 tarayıcıda istemcinin pompalısı ----------
def s12(b, T):
    errs = []; bad = []
    c = b.new_context(viewport={'width': 1000, 'height': 640})
    NEW = ['mpist', 'pump', 'lmg', 'dmr']
    try:
        P = T.page(c, 'SİLAH', errs, 'Silahci', init=LANE)
        P.evaluate(SOLO, {}); P.evaluate(FREEZE)
        by = P.evaluate("""NEW => { S.phase = 'buy'; const me = S.pmap.h, o = []; for (const w of NEW) { me.credits = 5000; me.roundBuys = {}; const r = buyItem(me, w); o.push(r && me.credits === 5000 - WEAPONS[w].price && curW(me) === w || (WEAPONS[w].slot === 2 && me.secondary === w)); me.primary = null; me.secondary = 'classic'; }
            S.phase = 'live'; return [o, NEW.every(w => WEAPON_ORDER.includes(w) && GG_ORDER.includes(w) && SFX[WEAPONS[w].snd] && SND_CAT[w] === 'w' && KC_WI[w]), GG_ORDER[GG_ORDER.length - 1]]; }""", NEW)
        if by != [[True] * 4, True, 'sword']: bad.append(f'satın alma / listeler {by}')
        # pompalı: 90 birimde 100 can + 50 zırhı tek atışta indirir, 700'de zayıf; tek atış + tek isabet; olayda 11 ek saçma; alttan / duvardan geçmez
        pm = P.evaluate("""() => { const me = S.pmap.h, e = S.pmap.y0, o = {}, EV = []; const oh = handleEvent; window.handleEvent = ev => { EV.push(ev); return oh(ev); };
            for (const q of S.players) if (q !== me && q !== e) { q.alive = false; } S.matchHold = 1;
            const fire = (w, d, n) => { const L = __lane(d); if (!L) return null; me.primary = w; me.slot = 1; me.ammo[w] = { mag: 99, res: 99 }; setPos(me, L[0], L[1]); setPos(e, L[0] + Math.cos(L[2]) * d, L[1] + Math.sin(L[2]) * d); me.ang = L[2]; me.input.ang = L[2]; me.netMv = 0; me.spd = 0; me.bloom = 0; me.jz = 0;
              e.alive = true; e.hp = 100; e.armor = 50; e.st = {}; e.prot = 0; me.pitch = Math.atan2(42 - eyeOf(me), d); let left = [];
              for (let i = 0; i < n; i++) { if (w === 'dmr') me.scoped = true; me.shotN = 0; me.bloom = 0; fireWeapon(me, w, WEAPONS[w]); left.push(e.alive ? Math.round(e.hp + e.armor) : 0); if (!e.alive) break; } return left; };
            const s0 = me.ms.sh, h0 = me.ms.hi, n0 = me.ms.hn; o.near = fire('pump', 90, 1); o.st = [me.ms.sh - s0, me.ms.hi - h0, me.ms.hn - n0]; o.wk = me.ms.wk.pump | 0;
            const sh = EV.find(v => v.k === 'sh' && v.w === 'pump'); o.pl = sh && sh.pl ? sh.pl.length : 0; o.hits = EV.filter(v => v.k === 'hit').length;
            S.phase = 'live'; let far = 0; for (let i = 0; i < 8; i++) { const r = fire('pump', 700, 1); if (!r) { far = -1; break; } far += 150 - r[0]; } o.far = far / 8;
            S.phase = 'live'; o.dmr = fire('dmr', 600, 3); o.scope = WEAPONS.dmr.scope; S.phase = 'live'; window.handleEvent = oh; o.pen = [!!WEAPONS.pump.pen, WEAPONS.lmg.pen > WEAPONS.vandal.pen, !!WEAPONS.dmr.pen]; o.pel = PEL; return o; }""")
        if pm['near'] != [0] or pm['st'] != [1, 1, 1] or pm['wk'] != 1 or pm['pl'] != 33 or pm['hits'] != 1: bad.append(f'pompalı yakın {pm}')
        if not 0 <= pm['far'] < 45: bad.append(f"pompalı uzak ort. {pm['far']}")
        if pm['dmr'] != [72, 0] or pm['pen'] != [False, True, True] or pm['pel'] is not None: bad.append(f"Şahin / delme {pm['dmr']} {pm['pen']}")
        # tetik: Çakal ve Ayı basılı tutunca seri, Boğa ve Şahin her basışta bir; Şahin sağ tıkla dürbün
        tr = P.evaluate("""NEW => { const me = S.pmap.h, o = {}; S.phase = 'live'; S.matchHold = 1; for (const w of NEW) { me.alive = true; me.primary = null; me.secondary = 'classic'; if (WEAPONS[w].slot === 1) { me.primary = w; me.slot = 1; } else { me.secondary = w; me.slot = 2; }
              me.ammo[w] = { mag: WEAPONS[w].mag, res: 10 }; me.fireCD = 0; me.switchT = 0; me.reloadT = 0; me.input = blankInput(); me.input.fp = me.lastFp + 1; me.input.fire = true; me.input.alt = w === 'dmr'; let sc = 0;
              for (let i = 0; i < 60; i++) { me.ctrl = 'remote'; updateCombat(me, 1 / 60); if (me.scoped) sc++; } me.ctrl = 'local'; o[w] = [WEAPONS[w].mag - me.ammo[w].mag, sc > 30]; } return o; }""", NEW)
        if not (9 <= tr['mpist'][0] <= 13 and 10 <= tr['lmg'][0] <= 14 and tr['pump'][0] == 1 and tr['dmr'] == [1, True]): bad.append(f'atış düzeni {tr}')
        # modeller: 3B model var, skinli / skinsiz elde ve 3. şahısta çizilir; mağaza bütün silahları gösterir
        md = P.evaluate("""NEW => { const me = S.pmap.h, o = []; me.alive = true; me.hp = 100; for (const w of NEW) for (const sk of ['', 'w05']) { me.wsk = sk; me.primary = null; me.secondary = 'classic'; if (WEAPONS[w].slot === 1) { me.primary = w; me.slot = 1; } else { me.secondary = w; me.slot = 2; } me.ammo[w] = { mag: 1, res: 1 };
              CAM.on = false; render(1 / 60); const M = MDL.guns[w]; o.push(!!M && M.parts.length === 3 && M.parts.every(p => GLX.meshes[p.mesh]) && M.box[1] > 12 && mdlGun(w) === M); } me.wsk = ''; me.primary = null; me.slot = 2;
            S.phase = 'buy'; S.phaseT = 60; toggleBuy(); const n = [...$('buyBody').querySelectorAll('.item')].filter(x => WEAPONS[x.dataset.it]).length, tx = $('buyBody').textContent; closeBuy(); return [o.every(Boolean), n, tx.includes('12 × 16 hasar')]; }""", NEW)
        if md != [True, 11, True]: bad.append(f'model / mağaza {md}')
        # botlar: parası yetince yeni silahları da alır; yeni silahlı botlar (sırayla) rakip öldürür
        bb = P.evaluate("""NEW => { const q = S.pmap.x1, got = {}; for (let i = 0; i < 500; i++) { S.phase = 'buy'; S.round = 2; q.alive = true; q.ctrl = 'bot'; q.ai = newAI(q); q.ai.buyT = 0; q.primary = null; q.secondary = 'classic'; q.armor = 0; q.roundBuys = {}; q.credits = [700, 2300, 4600, 6500][i % 4]; botBuy(q, 1); got[q.primary || q.secondary] = 1; } return NEW.filter(w => !got[w]); }""", NEW)
        if bb: bad.append(f'botlar hiç almadı: {bb}')
        kl = {}
        for w in NEW:
            P.evaluate(SOLO, {'map': 1, 'mode': 'sn'})
            kl[w] = P.evaluate("""w => { const eq = p => { p.primary = null; p.secondary = 'classic'; if (WEAPONS[w].slot === 1) { p.primary = w; p.slot = 1; } else { p.secondary = w; p.slot = 2; } p.ammo = {}; p.ammo[w] = { mag: WEAPONS[w].mag, res: 900 }; p.ammo.classic = { mag: 12, res: 99 }; };
                const oa = arLoadout; window.arLoadout = p => { oa(p); eq(p); }; S.players.forEach(eq); S.pmap.h.ctrl = 'bot'; S.pmap.h.ai = newAI(S.pmap.h); let n = 0; for (let i = 0; i < 60 * 150; i++) { hostTick(SIM_DT); for (const e of S.evq) if (e.k === 'kill' && e.w === w) n++; S.evq.length = 0; if (n >= 3 || S.phase === 'over') break; } window.arLoadout = oa; return n; }""", w)
        if any(v < 3 for v in kl.values()): bad.append(f'botlar yeni silahla öldüremedi {kl}')
        if bad: T.fail('YENİ SİLAHLAR: ' + ' · '.join(bad))
        else: T.ok(f"YENİ SİLAHLAR: Çakal, Boğa, Ayı, Şahin — satın alma, pompalı yakında tek atış (12 saçma = 1 isabet), 700 birimde ort. {pm['far']:.0f} hasar, Şahin gövdeye 2 atış, seri / tek atış düzeni, dürbün, duvar delme · 3B modeller + skin · mağazada 11 silah · botlar alıyor ve öldürüyor {kl}")
    except Exception as e: T.fail('YENİ SİLAHLAR: ' + ' · '.join(bad + [str(e)[:500]]))
    T.report_errs(errs, 'yeni silahlar')
    c.close()
    # telefon + İngilizce mağaza · 2 tarayıcı: istemci pompalı alır, host'u vurur
    errs = []; bad = []
    cp = b.new_context(**TOUCH); c1 = b.new_context(viewport={'width': 900, 'height': 520}); c2 = b.new_context(viewport={'width': 900, 'height': 520})
    try:
        import re
        F = T.page(cp, 'SİLAH-TELEFON', errs, 'Telefoncu'); F.evaluate(SOLO, {})
        ph = F.evaluate("""async () => { setLang('en'); S.phase = 'buy'; S.phaseT = 60; S.pmap.h.credits = 9000; toggleBuy(); await new Promise(r => setTimeout(r, 120)); const L = [...$('buyBody').querySelectorAll('.item')].filter(x => WEAPONS[x.dataset.it]), w = $('buy').querySelector('.panel');
            const r = [L.every(x => { const q = x.getBoundingClientRect(); return q.left >= 0 && q.right <= innerWidth && q.height >= 40; }), w.scrollWidth <= w.clientWidth + 1, L.map(x => x.querySelector('.is').textContent).join(' | ')]; L.find(x => x.dataset.it === 'pump').click(); await new Promise(r => setTimeout(r, 60)); r.push(S.pmap.h.primary); closeBuy(); setLang('tr'); return r; }""")
        if not ph[0] or not ph[1] or re.search(TRCH, ph[2]) or 'Shotgun · 12 × 16 dmg' not in ph[2] or ph[3] != 'pump': bad.append(f'telefon / İngilizce mağaza {ph}')
        H = T.page(c1, 'SİLAH-HOST', errs, 'SilahHost', init=LANE); C = T.page(c2, 'SİLAH-İST', errs, 'SilahKonuk')
        room(T, H, C); H.select_option('#lbSize', '1'); H.wait_for_timeout(300); start(T, H, C)
        cid = C.evaluate("() => G.myId")
        H.evaluate("cid => { for (const p of S.players) if (p.ai) { p.ctrl = 'remote'; p.ai = null; } S.phase = 'buy'; S.phaseT = 60; S.pmap[cid].credits = 5000; }", cid)
        C.evaluate("() => { if (UI.pauseOpen) togglePause(false); }"); T.until(C, "() => S.phase === 'buy' && S.pmap[G.myId].credits === 5000", 30)
        C.evaluate("() => requestBuy('pump')"); g1 = T.until(C, "() => S.pmap[G.myId].primary === 'pump' && curW(S.pmap[G.myId]) === 'pump'", 30)
        ln = H.evaluate("""cid => { const L = __lane(120), h = S.pmap[G.myId], c = S.pmap[cid]; h.hp = 100; h.armor = 0; setPos(c, L[0], L[1]); setPos(h, L[0] + Math.cos(L[2]) * 120, L[1] + Math.sin(L[2]) * 120); S.phase = 'live'; S.phaseT = 150; return L[2]; }""", cid)
        T.until(C, "() => S.phase === 'live'", 30); C.evaluate("() => { window.__fx = 0; const o = addFx; window.addFx = f => { if (f.type === 'tracer') __fx++; return o(f); }; }")
        C.evaluate("a => { LOOK.yaw = a; LOOK.pitch = Math.atan2(42 - 64, 120); }", ln); C.wait_for_timeout(900); C.evaluate("() => { MOUSE.fp = (MOUSE.fp + 1) | 0; }")
        g2 = T.until(H, "() => !S.pmap[G.myId].alive || S.pmap[G.myId].hp < 60", 30); g3 = T.until(C, "() => __fx >= 12", 20); g4 = C.evaluate("() => S.pmap[G.myId].ammo.pump.mag")
        if not g1 or not g2 or not g3 or g4 != 5: bad.append(f'istemcide pompalı: aldı {g1}, host vuruldu {g2}, 12 iz {g3} {C.evaluate("() => __fx")}, şarjör {g4}')
        if bad: T.fail('YENİ SİLAHLAR (telefon / çok oyunculu): ' + ' · '.join(bad))
        else: T.ok('YENİ SİLAHLAR: telefonda mağaza sığar, İngilizce · istemci pompalıyı aldı, host\'u vurdu, 12 saçma izi istemcide')
    except Exception as e: T.fail('YENİ SİLAHLAR (telefon / çok oyunculu): ' + ' · '.join(bad + [str(e)[:400]]))
    T.report_errs(errs, 'yeni silahlar (telefon / çok oyunculu)')
    for x in (cp, c1, c2): x.close()

# ---------- 13) YENİ MODLAR: TAKIM DEATHMATCH (takım puanı, sınır, dost ateşi yok), 2'YE 2 (2v2, 12 raunt, tek bölge; fazla oyuncu izleyici), KISA BOMBA
#      (ilk 4 raunt, herkese aynı silah, mağaza yok, 3. rauntten sonra taraf) — botlarla, arayüzden, kol, telefon, İngilizce, 2 tarayıcıda, açık oda ----------
def s13(b, T):
    import re
    errs = []; bad = []
    c = b.new_context(viewport={'width': 1000, 'height': 640})
    try:
        P = T.page(c, 'MOD', errs, 'Modcu', init=PAD)
        BOT = """() => { const me = S.pmap.h; me.ctrl = 'bot'; me.isBot = false; me.ai = newAI(me); }"""
        # TAKIM DEATHMATCH
        P.evaluate(SOLO, {'mode': 'td', 'map': 1}); P.evaluate(BOT)
        td = P.evaluate("""() => { const A0 = S.arena.kl, w0 = S.players.every(p => p.primary === 'vandal' && p.armor === 50); S.arena.kl = 12; let k = [0, 0], tk = 0; const hist = [];
            for (let i = 0; i < 60 * 480; i++) { const lv = S.phase === 'live'; hostTick(SIM_DT); for (const e of S.evq) if (lv && e.k === 'kill') { const a = S.pmap[e.a], v = S.pmap[e.v]; if (a && v && a.team !== v.team) k[a.team]++; else if (a && a !== v) tk++; } S.evq.length = 0; if (S.phase === 'over') break; }
            render(1 / 60); return { A0, w0, ph: S.phase, sc: S.score.slice(), k, tk, win: S.matchWinner, mx: Math.max(...S.score), xp: progXpCalc({ mo: 'td', r: 'w', k: 10, hk: 2, a: 1 }).xp }; }""")
        if td['A0'] != 60 or not td['w0'] or td['ph'] != 'over' or td['mx'] != 12 or td['win'] != (0 if td['sc'][0] > td['sc'][1] else 1) or td['tk'] or td['k'] != td['sc'] or td['xp'] <= 180: bad.append(f'takım deathmatch {td}')
        # KISA BOMBA: tam maç
        kb = P.evaluate("([solo, bot]) => { " + """eval('(' + solo + ')')({ mode: 'kb', map: 0 }); eval('(' + bot + ')')(); const R = [], o = {}; let last = 0; o.buy = buyItem(S.pmap.h, 'vandal'); o.mr = [MATCH_ROUNDS, HALF_ROUNDS]; o.bt = S.phaseT;
            for (let i = 0; i < 60 * 900; i++) { if (S.round !== last && S.phase === 'buy') { last = S.round; const w = S.players.map(p => p.primary || p.secondary); R.push([S.kw, w.every(x => x === S.kw), S.players.every(p => p.armor === 50 && p.ch.q === AGENTS[p.agent].q.max && curW(p) === S.kw), S.swapped]); } hostTick(SIM_DT); S.evq.length = 0; if (S.phase === 'over') break; }
            o.R = R; o.ph = S.phase; o.sc = S.score.slice(); o.win = S.matchWinner; return o; }""", [SOLO, BOT])
        R = kb['R']
        if kb['buy'] or kb['mr'] != [7, 3] or kb['ph'] != 'over' or max(kb['sc']) != 4 or kb['sc'][kb['win']] != 4 or len(R) != sum(kb['sc']) or not all(r[1] and r[2] for r in R) or any(R[i][0] == R[i + 1][0] for i in range(len(R) - 1)) or [r[3] for r in R] != [i >= 3 for i in range(len(R))]: bad.append(f'kısa bomba {kb}')
        # 2'YE 2: tek bölge; botlar yalnızca oraya kurar
        w2 = P.evaluate("([solo, bot, n]) => { " + """eval('(' + solo + ')')({ mode: 'w2', map: 2, teamSize: 2 }); eval('(' + bot + ')')(); const os = S.cfg.os, cl = os === 'A' ? 'B' : 'A', cen = s => { const c = tc(...MAPDATA.sites[s].center); return siteAt(c.x, c.y); }, pl = []; let pk = 0;
            const try1 = s => { const p = S.players.find(q => q.hasBomb) || S.players.find(q => sideOf(q.team) === 'atk'); for (const q of S.players) { q.ctrl = 'remote'; } p.alive = true; const c = tc(...MAPDATA.sites[s].plant[0]); S.phase = 'live'; S.phaseT = 90; for (const q of S.players) if (q !== p) q.prot = S.time + 99; p.hasBomb = true; S.bomb.state = 'carried'; S.bomb.carrier = p.id; setPos(p, c.x, c.y); p.input = blankInput(); p.input.use = true; for (let i = 0; i < 60 * (PLANT_TIME + 1) && S.bomb.state !== 'planted'; i++) hostTick(SIM_DT); const r = S.bomb.state === 'planted' ? S.bomb.site : ''; return r; };
            const dir = [try1(cl), try1(os)]; eval('(' + solo + ')')({ mode: 'w2', map: 2, teamSize: 2, os }); eval('(' + bot + ')')();
            const at = [cen(os), cen(cl)]; for (let i = 0; i < 60 * 1500 && S.phase !== 'over' && S.round <= n; i++) { hostTick(SIM_DT); for (const e of S.evq) if (e.k === 'plant') pl.push(e.site); if (S.plan && S.plan.site !== os) pk++; S.evq.length = 0; }
            render(1 / 60); return { os, dir, at, pl, pk, mr: MATCH_ROUNDS, n: S.players.length, r: S.round, ph: S.phase, sc: S.score.slice() }; }""", [SOLO, BOT, 6 if T.QUICK else 20])
        if w2['at'] != [w2['os'], None] or w2['mr'] != 12 or w2['n'] != 4 or w2['pk'] or w2['dir'] != ['', w2['os']] or any(s != w2['os'] for s in w2['pl']) or (not T.QUICK and w2['ph'] != 'over'): bad.append(f"2'ye 2 {w2}")
        # fazla insan: 5 oyuncu → 2 + 2, biri izleyici (host hep oynar); oda sınırı 4
        ft = P.evaluate("""() => { uiEndGame(); NET.mode = 'host'; G.myId = 'h'; NET.code = 'TEST1'; NET.conns = {}; const out = []; const C = id => (NET.conns[id] = { open: true, _pid: id, send(m) { if (m && m.t === 'lnote') out.push(id); }, close() { } });
            NET.lobby = { players: ['p1', 'p2', 'p3', 'p4', 'h'].map((id, i) => ({ id, name: id, team: i < 4 ? 0 : 0, bot: false })), specs: [], cfg: { mode: 'w2', teamSize: 5, fill: true, diff: 'normal', map: 0 }, inGame: false }; for (const id of ['p1', 'p2', 'p3', 'p4']) C(id);
            const mx = lobbyMax(), r = w2Fit(NET.lobby.players.slice(), NET.lobby.cfg), t = [0, 1].map(k => r.filter(p => p.team === k).length), o = [mx, t, r.some(p => p.id === 'h'), NET.lobby.specs.length, out.length, NET.lobby.cfg.teamSize]; NET.mode = 'off'; NET.lobby = null; NET.conns = {}; NET.code = null; return o; }""")
        if ft != [4, [2, 2], True, 1, 1, 2]: bad.append(f"2'ye 2 fazla oyuncu {ft}")
        # arayüz: menüden seç → başlar; kolla seçim; maç sonu + istatistik modu; İngilizce
        P.evaluate("() => { uiShow('scr-menu'); }"); P.click('#btnPlay'); P.click('#btnSP'); ui = {}
        for m in ('td', 'w2', 'kb'):
            P.select_option('#spMode', m); ui[m] = P.evaluate("() => [$('spSub').textContent.length > 40, $('spSize').parentNode.style.display, $('spRoundsRow').style.display, $('btnSpGo').textContent]")
        if ui['td'] != [True, '', 'none', 'MAÇA BAŞLA'] or ui['w2'] != [True, 'none', 'none', 'AJAN SEÇİMİ'] or ui['kb'] != [True, '', 'none', 'AJAN SEÇİMİ']: bad.append(f'tek oyunculu ekranı {ui}')
        P.evaluate(PCON); k = P.evaluate("async () => { $('spMode').value = 'bomb'; await __tap(12); padSetFoc($('spMode')); await __tap(0); return [$('spMode').value, localStorage.getItem('spk_mode')]; }")
        if k != ['w2', 'w2']: bad.append(f'kolla mod seçimi {k}')
        P.evaluate("() => { __pad.connected = false; $('spMode').value = 'td'; $('spMode').dispatchEvent(new Event('change')); }"); P.click('#btnSpGo')
        if not T.until(P, "() => G.running && S && tdOn() && S.players.length === 10", 40): bad.append('menüden takım deathmatch başlamadı')
        P.evaluate("() => { cineStop(false); toggleBuy(); }")
        en = P.evaluate("""async () => { setLang('en'); const o = ctx.fillText, L = []; ctx.fillText = function (t) { L.push(String(t)); return o.apply(this, arguments); }; UIS.banner = null; S.phase = 'live'; S.phaseT = 300; handleEvent({ k: 'round', n: 1 }); render(1 / 60); cineStop(false); render(1 / 60); handleEvent({ k: 'round', n: 2 }); CINE.on = false; render(1 / 60); ctx.fillText = o;
            S.arena.kl = 3; S.pmap.h.kills = 3; S.arena.sc = [3, 1]; arFinish(0, '3 ÖLDÜRMEYE ULAŞTI'); S.phase = 'over'; return L.filter(x => /[ÇĞİÖŞÜçğıöşü]/.test(x)).filter(x => !S.players.some(p => x.includes(p.name)) && !AGENT_IDS.some(a => x.includes(AGENTS[a].name)) && !/Serçe/.test(x)); }""")
        e1 = T.until(P, "() => !$('end').classList.contains('hidden')", 30); P.wait_for_timeout(300)
        e2 = P.evaluate("() => { const t = $('endTitle').textContent + ' ' + $('endScore').textContent + ' ' + $('endXp').textContent, h = SHOP.prof.pg.h[0]; return [t, h && h.mo, h && h.sc, SHOP.prof.pg.md.td && SHOP.prof.pg.md.td.m]; }")
        if en: bad.append(f'İngilizcede Türkçe kalan HUD yazıları {en[:6]}')
        if not e1 or 'VICTORY' not in e2[0] or e2[1:] != ['td', '3–1', 1]: bad.append(f'takım deathmatch maç sonu / istatistik {e1} {e2}')
        if T.SHOTS: P.screenshot(path=T.SHOTS + '/13_td_son.png')
        sc_ = P.evaluate("() => { uiBackToMenu(); setLang('tr'); uiShow('scr-prog'); const b = [...document.querySelectorAll('#pgTabs button')].find(x => /İSTATİSTİK/.test(x.textContent)); b.click(); const t = $('pgBody').textContent; return ['TAKIM DEATHMATCH', \"2'YE 2\", 'KISA BOMBA'].every(x => t.includes(x)); }")
        if not sc_: bad.append('istatistikte yeni modlar yok')
        if bad: T.fail('YENİ MODLAR: ' + ' · '.join(bad))
        else: T.ok(f"YENİ MODLAR: TAKIM DEATHMATCH (puan = takımın öldürmesi, sınır 60 / kısa testte 12, dost ateşi yok) · KISA BOMBA {kb['sc'][0]}–{kb['sc'][1]} (her raunt herkese aynı silah: {', '.join(r[0] for r in R)}; mağaza yok; 3. rauntten sonra taraf) · 2'YE 2 (yalnızca {w2['os']} bölgesi, {len(w2['pl'])} kurulum, fazla oyuncu izleyici) · menü, kol, maç sonu, istatistik, İngilizce")
    except Exception as e: T.fail('YENİ MODLAR: ' + ' · '.join(bad + [str(e)[:500]]))
    T.report_errs(errs, 'yeni modlar')
    c.close()
    # telefon düğmeleri · 2 tarayıcı: takım deathmatch (ajan seçimi yok, puan eşitlenir), kısa bomba (aynı silah istemcide), 2'ye 2 (kapalı bölge) · açık oda kaydı
    errs = []; bad = []
    cp = b.new_context(**TOUCH); c1 = b.new_context(viewport={'width': 900, 'height': 520}); c2 = b.new_context(viewport={'width': 900, 'height': 520})
    try:
        F = T.page(cp, 'MOD-TELEFON', errs, 'Telefoncu'); hid = {}
        for m in ('td', 'kb', 'w2'):
            F.evaluate(SOLO, {'mode': m, 'teamSize': 2}); F.wait_for_timeout(150)
            hid[m] = F.evaluate("() => { tbApplyMode(); const v = id => !$(id).classList.contains('mh'); render(1 / 60); return [v('tbBuy'), v('tbQ'), v('tbUse'), v('tbFire')]; }")
        if T.SHOTS: F.evaluate("() => { S.phase = 'live'; }"); F.wait_for_timeout(400); F.screenshot(path=T.SHOTS + '/13_w2_telefon.png')
        if hid != {'td': [False, False, False, True], 'kb': [False, True, True, True], 'w2': [True, True, True, True]}: bad.append(f'telefonda düğmeler {hid}')
        fit = F.evaluate("() => { uiBackToMenu(); uiShow('scr-sp'); $('spMode').value = 'w2'; $('spMode').onchange(); return document.documentElement.scrollWidth <= innerWidth; }")
        if not fit: bad.append('telefonda tek oyunculu ekranı taşıyor')
        H = T.page(c1, 'MOD-HOST', errs, 'ModHost'); C = T.page(c2, 'MOD-İST', errs, 'ModKonuk')
        room(T, H, C); H.select_option('#lbMode', 'td'); H.select_option('#lbSize', '2'); H.wait_for_timeout(400)
        l1 = C.evaluate("() => [$('lbCfgText').textContent.startsWith('Mod: TAKIM DEATHMATCH'), $('lbMode').value, $('lbBanRow').style.display, $('lbRoundsRow').style.display]")
        H.click('#btnLobbyStart')
        g1 = T.until(C, "() => G.running && S && tdOn() && S.arena && S.arena.kl === 24", 80) and T.until(H, "() => G.running && !!S", 20); cid = C.evaluate("() => G.myId")
        H.evaluate("cid => { cineStop(false); for (const p of S.players) if (p.ai) { p.ctrl = 'remote'; p.ai = null; } S.phase = 'live'; S.phaseT = 300; const c = S.pmap[cid], v = S.players.find(p => p.team !== c.team); killPlayer(v, c, 'vandal', false); }", cid)
        g2 = T.until(C, "() => { const me = S.pmap[G.myId]; return S.arena.sc[me.team] === 1 && me.kills === 1; }", 40)
        if l1 != [True, 'td', 'none', 'none'] or not g1 or not g2: bad.append(f'takım deathmatch (2 tarayıcı) {l1} {g1} {g2}')
        # lobiye dön → kısa bomba
        H.evaluate("() => { S.arena.kl = 1; S.arena.sc = [1, 0]; arFinish(0, ''); S.phaseT = 0.1; }"); T.until(H, "() => !$('end').classList.contains('hidden')", 60)
        H.evaluate("() => hostBackToLobby()"); T.until(C, "() => UI.screen === 'scr-lobby'", 60)
        H.select_option('#lbMode', 'kb'); H.wait_for_timeout(300); start(T, H, C)
        g3 = T.until(C, "() => { const me = S.pmap[G.myId]; return kbOn() && MATCH_ROUNDS === 7 && me && me.armor === 50 && S.players.every(p => (p.primary || p.secondary) === (me.primary || me.secondary)); }", 40); w = [H.evaluate("() => S.kw"), C.evaluate("() => curW(S.pmap[G.myId])")]
        C.evaluate("() => requestBuy('operator')"); C.wait_for_timeout(500); g4 = C.evaluate("() => curW(S.pmap[G.myId])")
        if not g3 or w[0] != w[1] or g4 != w[0]: bad.append(f'kısa bomba (2 tarayıcı) {g3} {w} {g4}')
        # 2'ye 2 + açık oda kaydı (mx 4, mod)
        H.evaluate("() => { S.matchWinner = 0; S.phase = 'end'; S.phaseT = 0.1; }"); T.until(H, "() => !$('end').classList.contains('hidden')", 60); H.evaluate("() => hostBackToLobby()"); T.until(C, "() => UI.screen === 'scr-lobby'", 60)
        H.select_option('#lbMode', 'w2'); H.wait_for_timeout(200); H.evaluate("() => { PUB.start(); PUB.beat(); }"); H.wait_for_timeout(500)
        code = H.evaluate("() => NET.code"); pr = (dump(T).get('pub') or {}).get(code) or {}; H.evaluate("() => PUB.stop()"); H.wait_for_timeout(300)
        start(T, H, C); g5 = [H.evaluate("() => [S.cfg.os, S.players.length, MATCH_ROUNDS]"), C.evaluate("() => [S.cfg.os, S.players.length, MATCH_ROUNDS]")]
        if pr.get('mx') != 4 or pr.get('mo') != 'w2' or g5[0] != g5[1] or g5[0][0] not in ('A', 'B') or g5[0][1:] != [4, 12]: bad.append(f"2'ye 2 (2 tarayıcı) açık oda {pr} {g5}")
        if bad: T.fail('YENİ MODLAR (telefon / çok oyunculu): ' + ' · '.join(bad))
        else: T.ok("YENİ MODLAR: telefonda yalnızca gerekli düğmeler · 2 tarayıcı: takım deathmatch puanı eşit, kısa bombada aynı silah ve mağaza kapalı, 2'ye 2'de aynı bölge · açık oda kaydında 4 kişi + mod")
    except Exception as e: T.fail('YENİ MODLAR (telefon / çok oyunculu): ' + ' · '.join(bad + [str(e)[:400]]))
    T.report_errs(errs, 'yeni modlar (telefon / çok oyunculu)')
    for x in (cp, c1, c2): x.close()

# ---------- 14) ETKİLEŞİMLİ EĞİTİM: ilk girişte öneri bandı (oynamış oyuncuya yok, ✕ kalıcı), 9 adım gerçek tuşlarla baştan sona, raunt / XP / gems yok,
#      bitiş ekranı, kolla başlatma + BU ADIMI ATLA, telefon yazıları ve sığma, İngilizce ----------
def s14(b, T):
    import re
    errs = []; bad = []
    c = b.new_context(viewport={'width': 1000, 'height': 640})
    try:
        P = T.page(c, 'EĞİTİM', errs, 'Yeni')
        m0 = P.evaluate("() => { const v = !$('tuBan').classList.contains('hidden'); SHOP.prof.played = 3; uiShow('scr-menu'); const w = !$('tuBan').classList.contains('hidden'); SHOP.prof.played = 0; uiShow('scr-menu'); return [v, w, !$('tuBan').classList.contains('hidden')]; }")
        g0 = P.evaluate("() => [SHOP.prof.gems, SHOP.prof.pg ? SHOP.prof.pg.x : 0]")
        P.click('#tuGo')
        if not T.until(P, "() => G.running && tuOn() && S.tu.i === 0", 40): raise Exception('eğitim başlamadı')
        at = lambda i, n=60: T.until(P, f"() => S && S.tu && S.tu.i === {i} && S.tu.ok <= 0", n)
        seen = []
        GO = "() => { const m = S.tu.T.mk, me = S.pmap.h, f = findFree(m.x, m.y, PR); setPos(me, f.x, f.y); }"
        P.evaluate(GO); P.wait_for_timeout(500); P.evaluate(GO); seen.append(at(1))
        for _ in range(2): P.keyboard.press('Space'); P.wait_for_timeout(1100)
        seen.append(at(2)); P.keyboard.down('KeyC'); P.wait_for_timeout(2200); P.keyboard.up('KeyC'); seen.append(at(3))
        for _ in range(40):
            if P.evaluate("() => S.tu.i !== 3 || S.tu.ok > 0"): break
            P.evaluate("() => { const me = S.pmap.h, e = S.players.filter(p => p.tud && p.alive).sort((a, b) => dist(a.x, a.y, me.x, me.y) - dist(b.x, b.y, me.x, me.y))[0]; if (!e) return; const a = Math.atan2(e.y - me.y, e.x - me.x), d = dist(e.x, e.y, me.x, me.y); setPos(me, me.x, me.y); LOOK.yaw = a; LOOK.pitch = Math.atan2(62 - eyeOf(me), d); me.bloom = 0; MOUSE.fp = (MOUSE.fp + 1) | 0; }"); P.wait_for_timeout(260)
        seen.append(at(4)); ry = P.evaluate("() => S.pmap.h.ammo.classic.mag"); P.keyboard.press('KeyR'); seen.append(at(5))
        P.keyboard.press('KeyB'); P.wait_for_timeout(250); P.click('#buyBody .item[data-it=vandal]'); seen.append(at(6)); cl = P.evaluate("() => [UI.buyOpen, S.phase, S.pmap.h.primary]")
        P.evaluate("() => { LOOK.pitch = -0.2; }"); P.keyboard.press('KeyQ'); seen.append(at(7)); sm = P.evaluate("() => S.pmap.h.hasBomb")
        P.evaluate(GO); P.wait_for_timeout(200); P.keyboard.down('KeyF'); seen.append(at(8, 80)); P.keyboard.up('KeyF'); P.wait_for_timeout(200)
        P.evaluate(GO); P.wait_for_timeout(200); P.keyboard.down('KeyF'); end = T.until(P, "() => S.tu.end && !$('tuOv').classList.contains('hidden')", 120); P.keyboard.up('KeyF')
        fin = P.evaluate("() => [localStorage.getItem('spk_tut'), S.score.join(), S.phase !== 'over', S.bomb.state]"); P.click('#tuGoMenu'); P.wait_for_timeout(200)
        m1 = P.evaluate("() => [UI.screen, G.running, $('tuBan').classList.contains('hidden'), SHOP.prof.gems, SHOP.prof.pg ? SHOP.prof.pg.x : 0]")
        if m0 != [True, False, True]: bad.append(f'öneri bandı {m0}')
        if not all(seen) or ry != 2 or cl != [False, 'live', 'vandal'] or not sm: bad.append(f'adımlar {seen} şarjör {ry} mağaza {cl} bomba {sm}')
        if not end or fin != ['done', '0,0', True, 'defused'] or m1 != ['scr-menu', False, True] + g0: bad.append(f'bitiş {end} {fin} {m1} {g0}')
        # ✕ kalıcı; kolla başlat + duraklatma menüsünden adım atla; metinler kol tuşlarıyla; İngilizce
        c.close(); c = b.new_context(viewport={'width': 1000, 'height': 640}); P = T.page(c, 'EĞİTİM-KOL', errs, 'Yeni2', init=PAD)
        P.click('#tuNo'); x1 = P.evaluate("() => { uiShow('scr-menu'); return [$('tuBan').classList.contains('hidden'), localStorage.getItem('spk_tut')]; }")
        P.evaluate(PCON); P.evaluate("async () => { await __tap(12); padSetFoc($('btnTut')); await __tap(0); }"); T.until(P, "() => G.running && tuOn()", 40)
        k1 = P.evaluate("async () => { const d = [tuStep().d()[0], TU_STEPS[3].d()[0]]; await __tap(9); padSetFoc($('btnTuSkip')); const v = !$('btnTuSkip').classList.contains('hidden'); await __tap(0); return [d, v, S.tu.i, UI.pauseOpen]; }")
        en = P.evaluate("() => { setLang('en'); __pad.connected = false; PAD.on = false; const L = TU_STEPS.map(s => s.n[1] + ' ' + s.d()[1]); const o = ctx.fillText, H = []; ctx.fillText = function (t) { H.push(String(t)); return o.apply(this, arguments); }; render(1 / 60); ctx.fillText = o; return L.concat(H).filter(x => /[ĞİŞğış]/.test(x) && !/^(SİS|KÜRESİ|ZEHİR|SİSİ|KABUS|ALANI)$/.test(x)); }")
        P.evaluate("() => { for (let i = 0; i < 12 && !S.tu.end; i++) tuSkip(); }"); k2 = T.until(P, "() => !$('tuOv').classList.contains('hidden')", 30); t2 = P.inner_text('#tuOv')
        P.evaluate("() => { PAD.on = false; }"); P.click('#tuGoTr'); P.wait_for_timeout(200); k3 = P.evaluate("() => [UI.screen, $('spMode').value]")
        if x1 != [True, 'skip'] or 'SOL ÇUBUK' not in k1[0][0] or 'R2' not in k1[0][1] or k1[1:] != [True, 1, False]: bad.append(f'✕ / kol {x1} {k1}')
        if en or re.search(TRCH, t2): bad.append(f'İngilizcede Türkçe {en[:4]} {t2!r}')
        if not k2 or k3 != ['scr-sp', 'tr']: bad.append(f'adım atlama / bitişten poligona {k2} {k3}')
    except Exception as e: bad.append(str(e)[:400])
    if bad: T.fail('EĞİTİM: ' + ' · '.join(bad))
    else: T.ok("EĞİTİM: ilk girişte öneri bandı (oynamış oyuncuya yok, ✕ kalıcı), 9 adım gerçek tuşlarla bitti (hareket, zıplama, eğilme, 3 hedef, şarjör, mağaza, yetenek, bomba kur, imha), raunt / XP / gems değişmedi, bitiş ekranı · kol, BU ADIMI ATLA, İngilizce")
    T.report_errs(errs, 'eğitim'); c.close()
    errs = []; bad = []
    c = b.new_context(**TOUCH)
    try:
        F = T.page(c, 'EĞİTİM-TELEFON', errs, 'Telefoncu')
        f = F.evaluate("""async () => { const r = id => $(id).getBoundingClientRect(), o = []; o.push(['btnPlay', 'btnStore', 'btnProg', 'btnTut', 'btnSettings', 'tuGo'].every(i => r(i).top >= 0 && r(i).bottom <= innerHeight && r(i).height >= 30));
            tuStart(); await new Promise(q => setTimeout(q, 400)); const out = []; for (let i = 0; i < TU_STEPS.length; i++) { tuGo(i); UIS.topB = 0; render(1 / 60); out.push(UIS.topB); } o.push(Math.max(...out) < 230, TU_STEPS[0].d()[0].includes('joystick'), TU_STEPS[3].d()[0].includes('ATEŞ')); tbApplyMode(); const v = i => !$(i).classList.contains('mh'); o.push([v('tbUse'), v('tbQ'), v('tbBuy'), v('tbReq'), v('tbRadio')]); return o; }""")
        if f != [True, True, True, True, [True, True, True, False, False]]: bad.append(f'telefon {f}')
        if bad: T.fail('EĞİTİM (telefon): ' + ' · '.join(bad))
        else: T.ok('EĞİTİM (telefon 844×390): menü + öneri bandı sığar, adım paneli sığar, dokunmatik anlatım ve düğmeler')
    except Exception as e: T.fail('EĞİTİM (telefon): ' + str(e)[:300])
    T.report_errs(errs, 'eğitim (telefon)'); c.close()

# ---------- 15) MAÇ TEKRARI: kayıt = gerçek (aynı anda konum, can, skor, bomba, duman), oynat / duraklat / hız / git, oyuncu takibi + serbest kamera,
#      maç sonu ekranına dönüş, geçmişten (sayfa yenilenince) açma, son 3 maç, gems / XP değişmez, kol, telefon, İngilizce · 2 tarayıcı: tekrar sırasında
#      host'un yayını sürer, host lobiye dönünce istemcinin tekrarı kapanır ----------
def s15(b, T):
    errs = []; bad = []
    SIM = """([n, each]) => { const me = S.pmap.h; me.ctrl = 'bot'; me.ai = newAI(me); const TR = []; let nx = each; for (let i = 0; i < 60 * n && S.phase !== 'over'; i++) { hostTick(SIM_DT); S.evq.length = 0;
        if (S.time >= nx && RR.r && Math.abs(RR.r.last - S.time) < 1e-6) { nx = S.time + each; TR.push({ t: S.time, pl: S.players.map(p => [p.id, p.x, p.y, p.alive, Math.ceil(p.hp), p.primary, p.kills, p.deaths]), sc: S.score.slice(), ph: S.phase, rd: S.round, bo: S.bomb.state, ar: S.areas.map(a => a.id).sort().join() }); } } me.ctrl = 'local'; me.ai = null; window.__tr = TR; return [S.phase, S.time, TR.length]; }"""
    END = "() => { const a = 1 - 0; S.matchWinner = S.score[0] >= S.score[1] ? 0 : 1; S.phase = 'over'; S.phaseT = 0; handleEvent({ k: 'over', w: S.matchWinner }); }"
    CMP = """() => { let n = 0, pe = 0, st = 0, w = 0, A = 0; for (const q of __tr) { rpSeek(q.t); n++; if (q.ar) A++; for (const [id, x, y, al, hp, pr, k, d] of q.pl) { const p = S.pmap[id]; if (al && (Math.abs(p.x - x) > 3 || Math.abs(p.y - y) > 3)) pe++; if (p.alive !== al || (al && p.hp !== Math.min(127, hp)) || p.primary !== pr || p.kills !== k || p.deaths !== d) st++; }
        if (S.score.join() !== q.sc.join() || S.phase !== q.ph || S.round !== q.rd || S.bomb.state !== q.bo || S.areas.map(a => a.id).sort().join() !== q.ar) w++; } return [n, pe, st, w, A]; }"""
    c = b.new_context(viewport={'width': 1000, 'height': 640})
    try:
        P = T.page(c, 'TEKRAR', errs, 'Tekrarci', init=PAD)
        P.evaluate(SOLO, {'mode': 'kb', 'map': 4}); r0 = P.evaluate(SIM, [110 if T.QUICK else 230, 3.1]); P.evaluate(END)
        e0 = T.until(P, "() => RR.last && !$('end').classList.contains('hidden') && !$('btnEndRp').classList.contains('hidden')", 120)
        if not e0: raise Exception(f'kayıt bitmedi {r0}')
        g0 = P.evaluate("() => [SHOP.prof.gems, SHOP.prof.pg.x, SHOP.prof.pg.h.length, RR.last.id === SHOP.prof.pg.h[0].i]"); P.evaluate("() => { window.__live = S; }")
        P.click('#btnEndRp'); P.wait_for_timeout(700)
        s1 = P.evaluate("() => [RP.on, RP.play, RP.t > 0, specInGame(), G.spec, $('end').classList.contains('hidden'), S !== __live, !$('rpBar').classList.contains('hidden'), $('rpMk').children.length > 0]")
        if s1 != [True, True, True, True, 'h', True, True, True, True]: bad.append(f'tekrar açıldı {s1}')
        cm = P.evaluate(CMP)
        if cm[0] < 20 or cm[1] or cm[2] or cm[3] or not cm[4]: bad.append(f'kayıt ≠ gerçek (kare, konum, oyuncu, dünya, dumanlı kare) {cm}')
        # oynatma: hız, duraklat, git, olaylar (atış izleri + öldürme akışı), sonda durur
        pl = P.evaluate("""async () => { const W = ms => new Promise(r => setTimeout(r, ms)), o = {}; rpSeek(20); RP.play = true; rpRate(4); const t0 = RP.t, n0 = performance.now(); await W(1500); o.sp = (RP.t - t0) / ((performance.now() - n0) / 1000); rpToggle(); const a = RP.t; await W(300); o.pa = RP.t === a; rpRate(1);
            const K = RP.R.E.find(e => e[1].k === 'kill')[0] / 1000; rpSeek(K - 0.3); RP.play = true; rpAdvance(0.1); rpAdvance(0.1); let tr = 0; const of = addFx; window.addFx = f => { if (f.type === 'tracer') tr++; return of(f); }; for (let i = 0; i < 40; i++) rpAdvance(0.1); window.addFx = of; o.fe = UIS.feed.length > 0; o.tr = tr > 0;
            rpSeek(RP.R.dur - 0.2); RP.play = true; rpAdvance(0.5); o.end = [RP.play, Math.abs(RP.t - RP.R.dur) < 1e-6]; const L = __tr[__tr.length - 1]; o.fin = S.players.reduce((s, p) => s + p.kills, 0) >= L.pl.reduce((s, p) => s + p[6], 0); return o; }""")
        if not 2.2 < pl['sp'] < 4.6 or not pl['pa'] or not pl['fe'] or not pl['tr'] or pl['end'] != [False, True] or not pl['fin']: bad.append(f'oynatma {pl}')
        # klavye: BOŞLUK, ←, ↑, E, F; ESC maç sonu ekranına döner (canlı S aynı)
        P.evaluate("() => { rpSeek(40); RP.play = false; rpRate(1); SPEC.free = false; G.spec = 'h'; }")
        P.keyboard.press('Space'); k1 = P.evaluate("() => RP.play"); P.keyboard.press('Space'); t1 = P.evaluate("() => RP.t"); P.keyboard.press('ArrowLeft'); t2 = P.evaluate("() => RP.t"); P.keyboard.press('ArrowUp'); P.keyboard.press('KeyE'); P.keyboard.press('KeyF')
        k2 = P.evaluate("() => [RP.rate, G.spec !== 'h', SPEC.free]"); P.evaluate("() => render(1 / 60)")
        if T.SHOTS: P.screenshot(path=T.SHOTS + '/15_serbest.png')
        P.keyboard.press('Escape'); P.wait_for_timeout(200)
        if P.evaluate("() => RP.on"): P.keyboard.press('Escape'); P.wait_for_timeout(200)
        k3 = P.evaluate("() => [RP.on, S === __live, G.myId, G.mode, !$('end').classList.contains('hidden'), $('rpBar').classList.contains('hidden')]")
        if not k1 or abs(t1 - t2 - 5) > 0.2 or k2 != [2, True, True] or k3 != [False, True, 'h', 'sp', True, True]: bad.append(f'klavye / dönüş {k1} {t1} {t2} {k2} {k3}')
        # kol: ✕ duraklat, R2 +10, OPTIONS çık
        P.evaluate(PCON); P.click('#btnEndRp'); P.wait_for_timeout(200)
        kp = P.evaluate("async () => { await __tap(3); if (SPEC.free) await __tap(3); rpSeek(10); RP.play = true; await __tap(0); const a = RP.play, t = RP.t; await __tap(7); const d = RP.t - t, g = G.spec; await __tap(5); const n = G.spec !== g; await __tap(9); return [a, Math.round(d), n, RP.on]; }"); P.evaluate("() => { __pad.connected = false; PAD.on = false; }")
        if kp != [False, 10, True, False]: bad.append(f'kol {kp}')
        P.click('#btnEndMenu'); P.wait_for_timeout(200)
        # 3 kısa maç daha → en yeni 3 tekrar kalır; sayfa yenilenince geçmişten açılır
        for i in range(3):
            P.evaluate(SOLO, {'mode': 'td', 'map': i}); P.evaluate(SIM, [8, 3]); P.evaluate(END); T.until(P, f"() => RR.last && SHOP.prof.pg.h.length === {i + 2} && RR.last.id === SHOP.prof.pg.h[0].i && RP.idx.has(RR.last.id)", 120); P.click('#btnEndMenu')
        ix = P.evaluate("() => [RP.idx.size, SHOP.prof.pg.h.map(e => rpHas(e.i) ? 1 : 0).join('')]")
        P.reload(); P.wait_for_timeout(900); T.until(P, "() => RP.idx.size === 3", 20)
        P.click('#btnProg'); P.evaluate("() => { [...document.querySelectorAll('#pgTabs button')].find(x => /İSTAT/.test(x.textContent)).click(); document.querySelector('[data-h=\"1\"]').click(); }"); P.click('#pgBody [data-rp]')
        h1 = T.until(P, "() => RP.on && RP.t > 0.2 && !RP.live", 40); P.keyboard.press('Escape'); P.wait_for_timeout(150); h2 = P.evaluate("() => [RP.on, UI.screen, G.running, S === null, SHOP.prof.pg.h.length]")
        if ix != [3, '1110'] or not h1 or h2 != [False, 'scr-prog', False, True, 4]: bad.append(f'saklama / geçmişten açma {ix} {h1} {h2}')
        g1 = P.evaluate("() => [SHOP.prof.pg.h[3].x === " + str(g0[1]) + ", SHOP.prof.pg.h.length]")
        if not g0[3]: bad.append('kayıt kimliği geçmişle aynı değil')
        if bad: T.fail('MAÇ TEKRARI: ' + ' · '.join(bad))
        else: T.ok(f"MAÇ TEKRARI: kayıt gerçekle aynı ({cm[0]} anda konum ±3, can, silah, skor, evre, bomba, dumanlar), 4× / duraklat / git, atış izleri + öldürme akışı, klavye, kol, oyuncu takibi + serbest kamera, çıkınca maç sonu ekranı · son 3 maç IndexedDB'de, sayfa yenilenince geçmişten açılır")
    except Exception as e: T.fail('MAÇ TEKRARI: ' + ' · '.join(bad + [str(e)[:500]]))
    T.report_errs(errs, 'maç tekrarı'); c.close()
    errs = []; bad = []
    cp = b.new_context(**TOUCH); c1 = b.new_context(viewport={'width': 900, 'height': 520}); c2 = b.new_context(viewport={'width': 900, 'height': 520})
    try:
        F = T.page(cp, 'TEKRAR-TELEFON', errs, 'Telefoncu'); F.evaluate(SOLO, {'mode': 'kb', 'map': 0}); F.evaluate(SIM, [25, 3]); F.evaluate(END); T.until(F, "() => !!RR.last && !$('btnEndRp').classList.contains('hidden')", 120)
        f0 = F.evaluate("() => { const r = $('btnEndMenu').getBoundingClientRect(), q = $('btnEndRp').getBoundingClientRect(); return [r.bottom <= innerHeight, q.bottom <= innerHeight, q.height >= 30]; }")
        F.evaluate("() => rpStart(RR.last)"); F.wait_for_timeout(500)
        f1 = F.evaluate("() => { const B = $('rpBar').getBoundingClientRect(), bs = [...$('rpBar').querySelectorAll('button')].filter(x => x.offsetParent), v = i => !$(i).classList.contains('mh'); const j = $('tjoy') ? $('tjoy').getBoundingClientRect() : { right: 0 }; return [B.bottom <= innerHeight && B.left > 0 && B.right < innerWidth, bs.every(x => { const r = x.getBoundingClientRect(); return r.right <= B.right && r.height >= 28; }), v('tbSpNext'), v('tbPause'), v('tbFire'), j.right <= B.left]; }")
        en = F.evaluate("() => { setLang('en'); const o = ctx.fillText, L = []; ctx.fillText = function (t) { L.push(String(t)); return o.apply(this, arguments); }; rpSeek(12); render(1 / 60); SPEC.free = true; render(1 / 60); ctx.fillText = o; return L.filter(x => /[ğışĞİŞ]/.test(x)).filter(x => !AGENT_IDS.some(a => x.includes(AGENTS[a].name)) && !Object.values(WEAPONS).some(w => x.includes(w.name))); }")
        if T.SHOTS: F.evaluate("() => { setLang('tr'); SPEC.free = false; }"); F.wait_for_timeout(300); F.screenshot(path=T.SHOTS + '/15_telefon.png')
        if f0 != [True, True, True] or f1 != [True, True, True, False, False, True] or en: bad.append(f'telefon / İngilizce {f0} {f1} {en[:4]}')
        H = T.page(c1, 'TEKRAR-HOST', errs, 'TekrarHost'); C = T.page(c2, 'TEKRAR-İST', errs, 'TekrarKonuk')
        room(T, H, C); H.select_option('#lbMode', 'td'); H.select_option('#lbSize', '2'); H.wait_for_timeout(300); H.click('#btnLobbyStart'); T.until(C, "() => G.running && S && S.phase === 'live'", 120)
        H.wait_for_timeout(5000); H.evaluate("() => { S.arena.kl = 1; S.arena.sc = [1, 0]; arFinish(0, ''); S.phaseT = 0.1; }")
        o1 = all(T.until(x, "() => !!RR.last && !$('btnEndRp').classList.contains('hidden')", 120) for x in (H, C))
        cr = C.evaluate("() => [RR.last.n > 20, RR.last.ro.length]"); C.evaluate("() => rpStart(RR.last)"); H.evaluate("() => rpStart(RR.last)"); H.wait_for_timeout(3000 if T.QUICK else 12000) # host 12 sn tekrar izler: istemci kopmaz
        o2 = C.evaluate("() => [RP.on, G.running, NET.mode, performance.now() - NET.lastSnap < 1500, RP.live.S.phase]"); o3 = H.evaluate("() => [RP.on, Object.keys(NET.conns).length, RP.live.S.phase]")
        H.evaluate("() => rpStop()"); H.evaluate("() => hostBackToLobby()"); o4 = T.until(C, "() => UI.screen === 'scr-lobby' && !RP.on && $('rpBar').classList.contains('hidden') && !G.running", 60)
        if not o1 or cr != [True, 4] or o2 != [True, True, 'client', True, 'over'] or o3 != [True, 1, 'over'] or not o4: bad.append(f'2 tarayıcı {o1} {cr} {o2} {o3} {o4}')
        if bad: T.fail('MAÇ TEKRARI (telefon / çok oyunculu): ' + ' · '.join(bad))
        else: T.ok('MAÇ TEKRARI: telefonda çubuk sığar (joystick ile çakışmaz), İngilizce · istemci kendi kaydını izler, host tekrar izlerken yayın sürer (istemci kopmadı), host lobiye dönünce tekrar kapanır')
    except Exception as e: T.fail('MAÇ TEKRARI (telefon / çok oyunculu): ' + ' · '.join(bad + [str(e)[:400]]))
    T.report_errs(errs, 'maç tekrarı (telefon / çok oyunculu)')
    for x in (cp, c1, c2): x.close()

# ---------- 16) KLAN: kural yokken "yakında" · kur (etiket temizliği, alınmış etiket, küfür), istek → kabul, davet (arkadaş / lobi ⋯) → katıl, at, ayrıl, dağıt ·
#      rep / cl kuralları (başkası adına yazma reddi) · etiket lobide, skor tablosunda, öldürme akışında, arkadaş listesinde, PROFİL kartında · kol, telefon, İngilizce ----------
def s16(b, T):
    import re
    errs = []; bad = []
    rl = json.load(open(T.ROOT + '/tools/firebase_rules.json', encoding='utf-8'))['rules']
    if set(rl) != {'lb', 'rep', 'cl'} or not all(k in rl['cl']['$tag'] for k in ('.read', '.write', '.validate', 'm', 'q', 'i', 'n', 'o')): bad.append('tools/firebase_rules.json eksik')
    ctx = [b.new_context(viewport={'width': 1000, 'height': 640}) for _ in range(3)]
    try:
        mock(T, 'clmode?on=0')
        A = T.page(ctx[0], 'KLAN-A', errs, 'KlanKur', init=PAD); B = T.page(ctx[1], 'KLAN-B', errs, 'KlanUye'); D = T.page(ctx[2], 'KLAN-C', errs, 'KlanYab')
        SYNC = "async () => { while (FR._syncing) await new Promise(r => setTimeout(r, 50)); await FR.doSync(); }"
        OPEN = "() => { profOpen(); $('prTabs').querySelector('[data-tab=k]').click(); }"
        A.evaluate(OPEN); n0 = A.inner_text('#prGrid')
        for x, n in ((A, 'KlanKur'), (B, 'KlanUye'), (D, 'KlanYab')): signup(x, n)
        A.evaluate(OPEN); n1 = T.until(A, "() => CL.gs === 'off' && $('prGrid').textContent.includes('YAKINDA')", 20)
        if 'giriş yap' not in n0 or not n1: bad.append(f'giriş / yakında {n0!r} {n1}')
        mock(T, 'clmode?on=1'); A.evaluate("() => { CL.gs = null; profRender(); }"); T.until(A, "() => !!$('clTag')", 20)
        # kur: küfür ve kısa etiket reddi, Türkçe harf → A–Z
        r0 = A.evaluate("async () => [await clCreate('a', 'Deneme'), await clCreate('AMK', 'Deneme'), await clCreate('OK1', 'x')]")
        A.fill('#clTag', 'şah1'); A.fill('#clName', 'Şahinler'); A.click('#prGrid [data-cl=new]'); c1 = T.until(A, "() => CL.tag === 'SAH1' && CL.d && $('prGrid').textContent.includes('Şahinler') && $('prGrid').textContent.includes('👑 KlanKur')", 30)
        db = dump(T); ids = {n: x.evaluate('() => ACC.uid') for n, x in (('A', A), ('B', B), ('C', D))}; cl = (db.get('cl') or {}).get('SAH1')
        if any(x == 'ok' for x in r0) or not c1 or cl != {'n': 'Şahinler', 'o': ids['A'], 'm': {ids['A']: 'KlanKur'}} or db['users'][ids['A']]['p'].get('cl') != 'SAH1': bad.append(f'klan kurma {r0} {c1} {cl}')
        # kurallar: davetsiz giremez, başkası adına istek / atma / üstüne yazma yok
        sec = D.evaluate("""async a => { const t = async (m, p, v) => { try { await ACC.db(m, p, v); return 1; } catch (e) { return 0; } }, me = ACC.uid;
            return [await t('PUT', 'cl/SAH1/m/' + me, 'KlanYab'), await t('PUT', 'cl/SAH1', { n: 'Çalıntı', o: me, m: { [me]: 'KlanYab' } }), await t('DELETE', 'cl/SAH1/m/' + a), await t('DELETE', 'cl/SAH1'), await t('PUT', 'cl/SAH1/q/' + a, 'KlanKur'), await t('PUT', 'cl/SAH1/q/' + me, 'BaskaAd'), await t('PUT', 'cl/SAH1/i/' + me, 'KlanYab'), await t('PUT', 'cl/YENI1', { n: 'Yeni', o: a, m: { [a]: 'KlanKur' } }), await clCreate('SAH1', 'Baska')]; }""", ids['A'])
        if sec != [0] * 8 + ['[SAH1] etiketi alınmış']: bad.append(f'cl kuralları {sec}')
        # istek → kurucu kabul eder → üye olur (gelen kutusu)
        B.evaluate(OPEN); T.until(B, "() => !!$('clJ')", 20); B.fill('#clJ', 'sah1'); B.click('#prGrid [data-cl=ask]'); q1 = T.until(B, "() => CL.req === 'SAH1' && $('prGrid').textContent.includes('istek gönderildi')", 30)
        A.evaluate("() => { CL.t = 0; return clLoad(); }"); q2 = T.until(A, "() => !!document.querySelector('#prGrid [data-cl=qy]')", 20)
        A.evaluate(PCON); A.evaluate("async () => { await __tap(12); padSetFoc(document.querySelector('#prGrid [data-cl=qy]')); await __tap(0); __pad.connected = false; PAD.on = false; }")
        q3 = T.until(A, "() => CL.d && Object.keys(CL.d.m).length === 2", 30); B.evaluate(SYNC); q4 = T.until(B, "() => CL.tag === 'SAH1' && CL.d && !CL.req", 40)
        if not (q1 and q2 and q3 and q4): bad.append(f'katılma isteği {q1} {q2} {q3} {q4} ' + str(B.evaluate("() => [CL.tag, CL.req, CL.gs, !!CL.d, CL.busy, !!CL.p, FR._syncing, CL.setT]")) + str((dump(T).get('cl') or {}).get('SAH1')) + str(dump(T)['users'][ids['B']].get('inbox')))
        # lobi: etiketler + ⋯ ile davet → katıl → maçta skor tablosu / öldürme akışı
        A.evaluate("() => uiShow('scr-menu')"); B.evaluate("() => uiShow('scr-menu')"); D.evaluate("() => uiShow('scr-menu')")
        room(T, A, B, D); lb = D.evaluate("() => [...document.querySelectorAll('#scr-lobby .slot')].map(x => x.textContent).filter(t => t.includes('[SAH1]')).length")
        A.evaluate("() => [...document.querySelectorAll('#scr-lobby .slot')].find(x => x.textContent.includes('KlanYab')).querySelector('.sfdot').click()"); A.click('#sfB .wide'); i1 = T.until(A, "() => [...document.querySelectorAll('.toast')].some(t => t.textContent.includes('davet edildi'))", 20); A.click('#sfX')
        D.evaluate(SYNC); i2 = T.until(D, "() => !!CL.inv.SAH1", 40); i3 = D.evaluate("() => clJoinInv('SAH1')"); i4 = T.until(A, "() => [...document.querySelectorAll('#scr-lobby .slot')].filter(x => x.textContent.includes('[SAH1]')).length === 3", 40)
        if lb != 2 or not i1 or not i2 or i3 != 'ok' or not i4: bad.append(f'lobide etiket / davet {lb} {i1} {i2} {i3} {i4}')
        A.select_option('#lbSize', '2'); A.wait_for_timeout(300); start(T, A, B, D)
        hud = B.evaluate("() => { const o = ctx.fillText, L = []; const me = S.pmap[G.myId], v = S.players.find(p => p !== me); UIS.feed.unshift({ a: me.id, v: v.id, w: 'vandal', t: 6 }); UI.board = true; ctx.fillText = function (t) { L.push(String(t)); return o.apply(this, arguments); }; CINE.on = false; render(1 / 60); UI.board = false; ctx.fillText = o; return [L.filter(t => t.startsWith('[SAH1] Klan')).length >= 4, me.ct]; }")
        if hud != [True, 'SAH1']: bad.append(f'maçta etiket {hud}')
        for x in (D, B, A): x.evaluate("() => quitToMenu()"); x.wait_for_timeout(300)
        # arkadaş listesi · üye atma (iki basış) → atılanın etiketi silinir · ayrılma · dağıtma
        A.evaluate("async u => { await ACC.friendAdd(u, 'KlanUye'); while (FR._syncing) await new Promise(r => setTimeout(r, 50)); await FR.doSync(); }", ids['B']); fl = A.evaluate("() => { uiShow('scr-friends'); uiRenderFriends(); return $('frList').textContent.includes('[SAH1] KlanUye'); }")
        A.evaluate("() => { CL.t = 0; return clLoad(); }"); A.evaluate(OPEN); T.until(A, "() => !!document.querySelector('#prGrid [data-cl=kk]')", 20)
        KK = f"() => document.querySelector('#prGrid [data-cl=kk][data-u=\"{ids['C']}\"]').click()"
        A.evaluate(KK); A.wait_for_timeout(200); k0 = A.evaluate("() => Object.keys(CL.d.m).length"); A.evaluate(KK); k1 = T.until(A, "() => Object.keys(CL.d.m).length === 2", 30)
        D.evaluate("() => { CL.t = 0; return clLoad(); }"); k2 = T.until(D, "() => CL.tag === ''", 30); B.evaluate("() => clLeave()"); k3 = T.until(B, "() => CL.tag === ''", 20)
        A.evaluate("() => { CL.t = 0; return clLoad(); }"); A.evaluate("() => clLeave()"); k4 = T.until(A, "() => CL.tag === ''", 20); db = dump(T)
        if not fl or k0 != 3 or not k1 or not k2 or not k3 or not k4 or db.get('cl') or any(db['users'][u]['p'].get('cl') for u in ids.values()): bad.append(f'arkadaş listesi {fl} atma {k0} {k1} {k2} ayrılma {k3} dağıtma {k4} {db.get("cl")}')
        # İngilizce + telefon (sekme sığar, Türkçe yok)
        A.evaluate("async () => { await clCreate('TEL', 'Telefon'); CL.d.q = { x1: 'Istekli' }; setLang('en'); }"); A.set_viewport_size({'width': 844, 'height': 390}); A.evaluate(OPEN); A.wait_for_timeout(900) # (düğme boyutu geçişi bitsin)
        en = A.evaluate("() => { const g = $('prGrid'), p = document.querySelector('#scr-prof .panel').getBoundingClientRect(); return [g.innerText, g.scrollWidth <= g.clientWidth + 1, [...document.querySelectorAll('#scr-prof [data-back]')].every(x => x.getBoundingClientRect().bottom <= innerHeight) || [[...document.querySelectorAll('#scr-prof [data-back]')].map(x => x.getBoundingClientRect().bottom), innerHeight, g.getBoundingClientRect().height, $('scr-prof').className, [...document.querySelector('#scr-prof .panel').children].map(x => [x.id || x.className || x.tagName, Math.round(x.getBoundingClientRect().top), Math.round(x.getBoundingClientRect().bottom)].join(':'))], p.right <= innerWidth]; }")
        if T.SHOTS: A.evaluate("() => setLang('tr')"); A.wait_for_timeout(150); A.screenshot(path=T.SHOTS + '/16_klan_telefon.png')
        A.evaluate("() => { setLang('en'); CL.tag = ''; CL.d = null; CL.inv = { ABC: { nick: 'Bob', from: 'x' } }; CL.req = ''; profRender(); }"); A.wait_for_timeout(100); en2 = A.inner_text('#prGrid')
        if re.search(TRCH, en[0] + en2) or en[1:] != [True, True, True]: bad.append(f'İngilizce / telefon {en} {en2!r}')
        mock(T, 'clmode?on=0')
        if bad: T.fail('KLAN: ' + ' · '.join(bad))
        else: T.ok("KLAN: kural yokken yakında, kur (etiket A–Z 0–9, alınmış / küfürlü ad reddi), istek → kabul (kol), lobide ⋯ davet → katıl, etiket lobide / skor tablosunda / öldürme akışında / arkadaş listesinde, at (iki basış) → etiketi silinir, ayrıl, dağıt · cl kuralları · telefon + İngilizce")
    except Exception as e: T.fail('KLAN: ' + ' · '.join(bad + [str(e)[:500]]))
    T.report_errs(errs, 'klan')
    for c in ctx: c.close()

SECTIONS = {'11': s11, '12': s12, '13': s13, '14': s14, '15': s15, '16': s16}
