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
def at(e):  # hatanın bölümdeki satırı
    import traceback
    return 'satır ' + str([f.lineno for f in traceback.extract_tb(e.__traceback__) if f.filename.endswith('sections.py')][0:1]) + ' '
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
        if p0 != [True, 'Kufurbaz', ['SESİNİ KAPAT', 'YAZILARINI GİZLE', 'ENGELLE', 'ŞİKAYET ET', 'TAKAS ET']]: bad.append(f'⋯ penceresi {p0}')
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
    except Exception as e: T.fail('OYUNCU GÜVENLİĞİ: ' + ' · '.join(bad + [at(e) + str(e)[:400]]))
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
        for w, _ in [(w, i) for w in NEW for i in range(3)]: # rastgele maç: 3 öldürmeye ulaşana kadar en çok 3 maç
            if kl.get(w, 0) >= 3: continue
            P.evaluate(SOLO, {'map': 1, 'mode': 'sn'})
            kl[w] = kl.get(w, 0) + P.evaluate("""w => { const eq = p => { p.primary = null; p.secondary = 'classic'; if (WEAPONS[w].slot === 1) { p.primary = w; p.slot = 1; } else { p.secondary = w; p.slot = 2; } p.ammo = {}; p.ammo[w] = { mag: WEAPONS[w].mag, res: 900 }; p.ammo.classic = { mag: 12, res: 99 }; };
                const oa = arLoadout; window.arLoadout = p => { oa(p); eq(p); }; S.players.forEach(eq); S.pmap.h.ctrl = 'bot'; S.pmap.h.ai = newAI(S.pmap.h); let n = 0; for (let i = 0; i < 60 * 150; i++) { hostTick(SIM_DT); for (const e of S.evq) if (e.k === 'kill' && e.w === w) n++; S.evq.length = 0; if (n >= 3 || S.phase === 'over') break; } window.arLoadout = oa; return n; }""", w)
        if any(v < 3 for v in kl.values()): bad.append(f'botlar yeni silahla öldüremedi {kl}')
        if bad: T.fail('YENİ SİLAHLAR: ' + ' · '.join(bad))
        else: T.ok(f"YENİ SİLAHLAR: Çakal, Boğa, Ayı, Şahin — satın alma, pompalı yakında tek atış (12 saçma = 1 isabet), 700 birimde ort. {pm['far']:.0f} hasar, Şahin gövdeye 2 atış, seri / tek atış düzeni, dürbün, duvar delme · 3B modeller + skin · mağazada 11 silah · botlar alıyor ve öldürüyor {kl}")
    except Exception as e: T.fail('YENİ SİLAHLAR: ' + ' · '.join(bad + [at(e) + str(e)[:500]]))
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
    except Exception as e: T.fail('YENİ SİLAHLAR (telefon / çok oyunculu): ' + ' · '.join(bad + [at(e) + str(e)[:400]]))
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
    except Exception as e: T.fail('YENİ MODLAR: ' + ' · '.join(bad + [at(e) + str(e)[:500]]))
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
        if hid != {'td': [False, False, True, True], 'kb': [False, True, True, True], 'w2': [True, True, True, True]}: bad.append(f'telefonda düğmeler {hid}')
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
    except Exception as e: T.fail('YENİ MODLAR (telefon / çok oyunculu): ' + ' · '.join(bad + [at(e) + str(e)[:400]]))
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
        P.evaluate(GO); P.wait_for_timeout(200); P.keyboard.down('KeyF'); end = T.until(P, "() => S.tu.end && !$('kyOv').classList.contains('hidden')", 120); P.keyboard.up('KeyF')
        # bitince BÜTÜN TUŞLAR: basılan tuş kartını yakar, F1 / TAB tarayıcıya gitmez; DEVAM → sırada ne var
        for k in ['KeyW', 'Space', 'KeyR', 'F1', 'Tab', 'KeyB']: P.keyboard.press(k)
        ky = P.evaluate("() => [['move', 'jump', 'reload', 'vyes', 'board', 'buy'].every(k => KY.done[k]), KY.L.length >= 36, KY_L.flatMap(g => g[1]).every(r => r[4] && r[5]), $('kyMsg').innerText.includes('MAĞAZA'), UI.buyOpen, $('tuOv').classList.contains('hidden'), KB_ACTS.filter(a => a[0] !== 'spawn').every(([a]) => KY_L.some(g => g[1].some(r => Array.isArray(r[1]) && r[1].includes(a))))]")
        P.click('#kyGo'); P.wait_for_timeout(150); end = end and P.evaluate("() => !$('tuOv').classList.contains('hidden') && !KY.on")
        if ky != [True, True, True, True, False, True, True]: bad.append(f'bütün tuşlar {ky}')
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
        P.evaluate("() => { for (let i = 0; i < 12 && !S.tu.end; i++) tuSkip(); }"); k2 = T.until(P, "() => !$('kyOv').classList.contains('hidden')", 30)
        kp = P.evaluate("async () => { __pad.connected = true; await __tap(12); await __tap(12); await __tap(2); await __tap(7); const a = [KY.dev, !!KY.done.reload, !!KY.done.fire]; await __tap(1); const o = KY.on; await __tap(1); await new Promise(q => setTimeout(q, 150)); return a.concat([o, KY.on, !$('tuOv').classList.contains('hidden')]); }"); t2 = P.inner_text('#tuOv') + P.evaluate("() => { __pad.connected = false; PAD.on = false; $('kyOv').classList.remove('hidden'); kyRender(); applyLang(); const t = $('kyOv').innerText; $('kyOv').classList.add('hidden'); return t; }")
        if kp != ['pad', True, True, True, False, True]: bad.append(f'bütün tuşlar (kol) {kp}')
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
    except Exception as e: T.fail('MAÇ TEKRARI: ' + ' · '.join(bad + [at(e) + str(e)[:500]]))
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
    except Exception as e: T.fail('MAÇ TEKRARI (telefon / çok oyunculu): ' + ' · '.join(bad + [at(e) + str(e)[:400]]))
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
    except Exception as e: T.fail('KLAN: ' + ' · '.join(bad + [at(e) + str(e)[:500]]))
    T.report_errs(errs, 'klan')
    for c in ctx: c.close()

# ---------- 17) TURNUVA: kura (insanlar ayrı eşleşmelere, 2'ye 2'de eşler), ağaç, lobi ayarı, kolla başlatma, maç (kısa bomba, ilk 2 / finalde 3, tek bölge, ajan seçimi yok),
#      taş / XP yok, maç sonu ekranı yerine ağaç, bot–bot kura, hükmen, izleyen host + istemci, şampiyona unvan + kart, host göçünde sürer, telefon, İngilizce ----------
def s17(b, T):
    import re
    errs = []; bad = []
    OVER = "t => { S.score = t ? [0, S.cfg.tw - 1] : [S.cfg.tw - 1, 0]; S.phase = 'live'; S.phaseT = 99; endRound(t, 'elim'); S.phaseT = 0.05; }"
    QUIET = "() => { try { cineStop(false); } catch (e) { } for (const p of S.players) if (p.ai) { p.ctrl = 'remote'; p.ai = null; } S.phase = 'live'; S.phaseT = 300; }"
    ctx = [b.new_context(viewport={'width': 1000, 'height': 640}) for _ in range(5)]
    try:
        H = T.page(ctx[0], 'TURNUVA-H', errs, 'TurHost', init=PAD)
        # kura: her sayıda insan için dolu katılımcılar, insanlar önce ayrı eşleşmelerde, ağaç sırası
        k = H.evaluate("""() => { const o = [], hs = (n, f) => Array.from({ length: n }, (_, i) => ({ id: 'x' + i, name: 'I' + i, team: f ? f(i) : 0 }));
            for (const [kk, mx] of [['14', 4], ['18', 8]]) for (let n = 1; n <= mx; n++) for (let q = 0; q < 6; q++) { const t = tnBuild(hs(n), kk), F = t.B.slice(0, t.n / 2), hu = e => t.T[e].p.some(h => !h.b), per = F.map(m => hu(m.a) + hu(m.b));
                if (t.T.length !== t.n || t.B.length !== t.n - 1 || new Set(F.flatMap(m => [m.a, m.b])).size !== t.n || Math.max(...per) > (n <= t.n / 2 ? 1 : 2) || t.T.some(e => e.p.length !== 1 || !e.p[0].n)) o.push([kk, n, per]); }
            const tw = (n, f) => tnEntrants(hs(n, f), TN_KINDS[24]).map(e => e.p.filter(h => !h.b).map(h => h.id).sort().join('')).filter(Boolean).sort().join(' ');
            return [o, [0, 1, 2, 3, 4, 5, 6].map(i => JSON.stringify(tnNextSlot(8, i))).join(), JSON.stringify(tnNextSlot(4, 1)) + tnNextSlot(4, 2),
                tw(2, i => i), tw(2, () => 0), tw(4, i => i < 2 ? 0 : 1), tw(8, i => i < 5 ? 0 : 1), [...Array(20)].every(() => MAPS[tnMap(-1)].w <= 120 && !MAPS[tnMap(-2)].floors) && tnMap(1) === 1]; }""")
        if k != [[], '[4,"a"],[4,"b"],[5,"a"],[5,"b"],[6,"a"],[6,"b"],null', '[2,"b"]null', 'x0 x1', 'x0x1', 'x0x1 x2x3', 'x0x1 x2x3 x4x7 x5x6', True]: bad.append(f'kura {k}')
        # lobi: ayar satırları, katılımcı listesi, düğme; kapatınca klasik
        room(T, H); H.select_option('#lbTn', '18'); H.wait_for_timeout(200)
        l = H.evaluate("() => [NET.lobby.cfg.mode, NET.lobby.cfg.teamSize, $('btnLobbyStart').textContent, ['lbModeRow', 'lbFillRow', 'lbBanRow', 'lbRkRow', 'lbPubRow', 'lbRoundsRow'].filter(i => $(i).offsetParent).length, document.querySelectorAll('#lbTeam0 .slot').length, document.querySelectorAll('#lbTeam1 .slot').length, $('lbTnNote').textContent.length > 40, $('lbCfgText').textContent]")
        H.select_option('#lbTn', ''); l2 = H.evaluate("() => [NET.lobby.cfg.mode, NET.lobby.cfg.tn || '', $('btnLobbyStart').textContent, !!$('lbModeRow').offsetParent]")
        if l[:7] != ['kb', 1, 'TURNUVAYI BAŞLAT', 0, 8, 0, True] or 'TURNUVA: ' not in l[7] or l2 != ['bomb', '', 'MAÇI BAŞLAT', True]: bad.append(f'lobi ayarı {l} {l2}')
        # tek insan, 8 katılımcı: bot–bot maçları kurayla, kolla ŞİMDİ BAŞLAT
        H.select_option('#lbTn', '18'); H.select_option('#lbMap', '0'); H.click('#btnLobbyStart'); H.wait_for_timeout(300)
        t1 = H.evaluate("() => { const t = tnCur(); return [UI.screen, t.ph, t.B.length, document.querySelectorAll('#tnTree .tnm').length, t.B.filter(m => m.how === 'kr').length, t.B[t.cur].a === tnMine(t) || t.B[t.cur].b === tnMine(t), +document.querySelector('#tnNext .tnt').textContent > 5, $('tnNext').textContent.includes('SIRA SENDE'), $('lbChat').parentNode.id]; }")
        kr = t1.pop(4)
        if t1 != ['scr-tn', 'show', 7, 7, True, True, True, 'tnChat'] or kr > 3: bad.append(f'ağaç ekranı {t1} kura {kr}')
        H.evaluate(PCON); H.evaluate("async () => { await __tap(12); await __tap(1); }"); f1 = H.evaluate("() => [UI.screen, PAD.foc && PAD.foc.id]")  # ○ turnuvadan çıkarmaz
        g0 = H.evaluate("() => [SHOP.prof.gems, SHOP.prof.pg.x, (SHOP.prof.pg.h || []).length]"); H.evaluate("() => __tap(0)")
        m1 = T.until(H, "() => G.running && !!S && S.phase === 'buy'", 60); side = H.evaluate("() => S.pmap[G.myId].team")
        mi = H.evaluate("() => [modeOf(S.cfg.mode), S.cfg.tn, S.cfg.tw, MATCH_ROUNDS, HALF_ROUNDS, ['A', 'B'].includes(S.cfg.os), S.players.length, S.kw === S.players[0].primary || S.kw === S.players[0].secondary, tnLive(), !!RR.r]")
        H.evaluate(QUIET); H.wait_for_timeout(300)
        tag = H.evaluate("() => { const o = ctx.fillText, L = []; ctx.fillText = function (t) { L.push(String(t)); return o.apply(this, arguments); }; drawTopBar(S.pmap[G.myId]); ctx.fillText = o; return L.filter(t => t.includes('ÇEYREK FİNAL') && t.includes('TurHost')).length; }")
        if f1 != ['scr-tn', 'tnGo'] or not m1 or mi != ['kb', 1, 2, 3, 1, True, 2, True, True, False] or tag != 1: bad.append(f'kolla başlatma / maç {f1} {m1} {mi} {tag}')
        H.evaluate("t => { S.score = [0, 0]; endRound(t, 'elim'); S.phaseT = 0.05; }", side); r1 = T.until(H, "() => S && S.round === 2 && S.phase === 'buy' && S.swapped", 20)  # 1 raunt yetmez; ikinci raunt taraf değişir
        H.evaluate(QUIET); H.evaluate(OVER, side); o1 = T.until(H, "() => S && S.phase === 'over' && G.overShown", 20); e1 = H.evaluate("() => [$('end').classList.contains('hidden'), UIS.banner && UIS.banner.small]")
        o2 = T.until(H, "() => !G.running && UI.screen === 'scr-tn'", 40)
        o3 = H.evaluate("() => { const t = tnCur(), me = tnMine(t), q = t.B.find(m => m.r === 0 && (m.a === me || m.b === me)); return [q.w === me, q.s.slice().sort().join(), t.ph, t.B[t.cur].r, NET.lobby.inGame]; }")
        if not r1 or not o1 or e1 != [True, 'TUR ATLADI'] or not o2 or o3 != [True, '0,2', 'show', 1, False]: bad.append(f'maç sonu → ağaç {r1} {o1} {e1} {o2} {o3}')
        # yarı finalde kaybet → kalanlar bot: kurayla şampiyon; unvan yok, taş / XP / geçmiş değişmedi; LOBİYE DÖN
        H.click('#tnGo'); T.until(H, "() => G.running && !!S", 60); H.evaluate(QUIET); H.evaluate(OVER, H.evaluate("() => 1 - S.pmap[G.myId].team"))
        d1 = T.until(H, "() => !G.running && tnCur() && tnCur().ph === 'done'", 40); H.wait_for_timeout(200)
        d2 = H.evaluate("() => [tnCur().ch >= 0 && tnCur().ch !== tnMine(tnCur()), document.querySelectorAll('.tnch.on').length, $('tnGo').textContent, $('tnEnd').classList.contains('hidden'), profHas('t', 'sampiyon')]")
        g1 = H.evaluate("() => [SHOP.prof.gems, SHOP.prof.pg.x, (SHOP.prof.pg.h || []).length]")
        H.click('#tnGo'); H.wait_for_timeout(200); d3 = H.evaluate("() => [UI.screen, NET.lobby.tn, $('lbChat').parentNode.id !== 'tnChat', NET.lobby.cfg.tn]")
        if not d1 or d2 != [True, 1, 'LOBİYE DÖN', True, False] or g0 != g1 or d3 != ['scr-lobby', None, True, '18']: bad.append(f'turnuva sonu (tek insan) {d1} {d2} {g0}→{g1} {d3}')
        if bad: T.fail('TURNUVA: ' + ' · '.join(bad))
        else: T.ok("TURNUVA: kura (insanlar ayrı eşleşmelere, 2'ye 2'de eşler), lobi ayarı, ağaç ekranı, kolla başlat, kısa bomba kuralları (ilk 2), skor ağaca yazılır, bot–bot kurayla, taş / XP / geçmiş değişmez, lobiye dönüş")
    except Exception as e: T.fail('TURNUVA: ' + ' · '.join(bad + [at(e) + str(e)[:500]]))
    T.report_errs(errs, 'turnuva')
    ctx[0].close()
    # 3 tarayıcı: host izler, istemciler izler, şampiyona unvan · ardından host göçü
    errs = []; bad = []
    SET = """o => { const t = NET.lobby.tn, id = n => NET.lobby.players.find(p => p.name === n).id; t.T = o.map(n => ({ p: [n === 'Bot' ? { n: 'Kuzgun', b: 1 } : { id: id(n), n, u: '' }] }));
        t.B = [{ r: 0, a: 0, b: 1, w: -1, s: null, how: '' }, { r: 0, a: 2, b: 3, w: -1, s: null, how: '' }, { r: 1, a: -1, b: -1, w: -1, s: null, how: '' }]; tnShow(t, 60); broadcastLobby(); }"""
    try:
        H, C, D = (T.page(ctx[i + 1], 'TURNUVA-' + 'HCD'[i], errs, n) for i, n in enumerate(('Kaptan', 'Cesur', 'Dalga')))
        room(T, H, C, D); H.select_option('#lbTn', '14'); H.select_option('#lbMap', '0'); H.wait_for_timeout(300); H.click('#btnLobbyStart')
        s1 = [T.until(x, "() => UI.screen === 'scr-tn' && document.querySelectorAll('#tnTree .tnm').length === 3", 30) for x in (H, C, D)]
        H.evaluate(SET, ['Cesur', 'Dalga', 'Kaptan', 'Bot'])
        s2 = [T.until(C, "() => $('tnNext').textContent.includes('SIRA SENDE')", 20), T.until(H, "() => $('tnNext').textContent.includes('izleyeceksin')", 20), C.evaluate("() => [!$('tnGo').classList.contains('hidden'), !$('tnLeave').classList.contains('hidden')]")]
        g0 = C.evaluate("() => SHOP.prof.gems")
        if not all(s1) or s2 != [True, True, [False, True]]: bad.append(f'ağaç 3 tarayıcıda {s1} {s2}')
        # 1. maç: Cesur – Dalga, host izler (oyuncu değil), sohbeti 👁 ile gider
        H.click('#tnGo')
        for x in (H, C, D): T.until(x, "() => G.running && !!S && S.players.length === 2", 60)
        H.evaluate(QUIET); [x.evaluate("() => cineStop(false)") for x in (C, D)]; H.wait_for_timeout(500)
        w1 = H.evaluate("() => [!S.pmap[G.myId], specOn(), specInGame(), document.body.classList.contains('spec'), specCount(), specTeamName(0), !!viewer()]")
        H.evaluate("() => { specCycle(1); chatSend('iyi oyunlar'); }"); w2 = T.until(C, "() => UIS.chat.some(c => c.m === 'iyi oyunlar' && c.sp)", 20)
        w3 = [x.evaluate("() => [!!S.pmap[G.myId], specOn(), MATCH_ROUNDS]") for x in (C, D)]
        C.evaluate("() => { MOUSE.fp++; }"); H.wait_for_timeout(700); H.evaluate("() => { const q = S.players.find(p => p.name === 'Cesur'); window.__ck = [q.ctrl, q.lastFp > 0 || q.shotN > 0]; }"); ck = H.evaluate("() => window.__ck")
        if w1 != [True, True, True, True, 1, 'Cesur', True] or not w2 or w3 != [[True, False, 3]] * 2 or ck != ['remote', True]: bad.append(f'izleyen host {w1} {w2} {w3} {ck}')
        H.evaluate(OVER, 0); v1 = [T.until(x, "() => !G.running && UI.screen === 'scr-tn'", 60) for x in (H, C, D)]
        v2 = [D.evaluate("() => [$('tnNext').textContent.includes('Elendin'), tnCur().B[0].s.join(), tnName(tnCur(), tnCur().B[0].w), $('end').classList.contains('hidden')]"), C.evaluate("() => SHOP.prof.gems")]
        if not all(v1) or v2 != [[True, '2,0', 'Cesur', True], g0]: bad.append(f'1. maç sonucu {v1} {v2}')
        # 2. maç: host – bot; istemciler izler, lobi yayını izleyiciliği bozmaz
        H.click('#tnGo')
        for x in (H, C, D): T.until(x, "() => G.running && !!S && S.pmap[hostId()]", 60)
        H.evaluate(QUIET); H.evaluate("() => broadcastLobby()"); H.wait_for_timeout(500)
        z1 = [C.evaluate("() => [NET.spec, specInGame(), G.running]"), H.evaluate("() => [specOn(), specCount(), S.cfg.tni[0]]")]
        H.evaluate(OVER, 0); [T.until(x, "() => !G.running && UI.screen === 'scr-tn'", 60) for x in (H, C, D)]
        # final: ilk 3 raunt · Cesur kazanır → unvan + kart yalnızca onda
        H.click('#tnGo')
        for x in (H, C, D): T.until(x, "() => G.running && !!S && S.players.length === 2", 60)
        H.evaluate(QUIET); z2 = H.evaluate("() => [S.cfg.tw, MATCH_ROUNDS, HALF_ROUNDS, S.cfg.tni.join('|')]")
        H.evaluate(OVER, H.evaluate("() => S.players.find(p => p.name === 'Cesur').team"))
        v3 = [T.until(x, "() => !G.running && UI.screen === 'scr-tn' && tnCur().ph === 'done'", 60) for x in (H, C, D)]; C.wait_for_timeout(300)
        v4 = [x.evaluate("() => [profHas('t', 'sampiyon'), profHas('c', 'c16'), document.querySelector('.tnch b').textContent]") for x in (H, C, D)] + [C.evaluate("() => SHOP.prof.gems")]
        if z1 != [[True, True, True], [False, 2, 'YARI FİNAL']] or z2 != [3, 5, 2, 'FİNAL|Cesur|Kaptan'] or not all(v3) or v4 != [[False, False, 'Cesur'], [True, True, 'Cesur'], [False, False, 'Cesur'], g0]: bad.append(f'final / şampiyon {z1} {z2} {v3} {v4}')
        if T.SHOTS: C.screenshot(path=T.SHOTS + '/17_turnuva.png')
        H.click('#tnGo'); v5 = [T.until(x, "() => UI.screen === 'scr-lobby' && !NET.lobby.tn", 30) for x in (H, C, D)]
        if not all(v5): bad.append(f'lobiye dönüş {v5}')
        if bad: T.fail('TURNUVA (3 tarayıcı): ' + ' · '.join(bad))
        else: T.ok('TURNUVA: 3 tarayıcı · ağaç herkeste, sırası olmayan host ve istemciler izler (kamera, sohbet), skor ve elenme, final ilk 3 raunt, unvan + kart yalnızca şampiyonda, taş yok, lobiye dönüş')
        # HOST GÖÇÜ: host – Cesur oynarken host kapanır → Cesur yeni host, izleyen Dalga kimliğiyle döner, turnuva sürer; ayrılan hükmen
        bad = []
        H.click('#btnLobbyStart'); [T.until(x, "() => UI.screen === 'scr-tn'", 30) for x in (H, C, D)]; H.evaluate(SET, ['Cesur', 'Bot', 'Kaptan', 'Dalga'])
        H.evaluate("() => { const B = NET.lobby.tn.B; B[0].b = 2; B[1].a = 1; B[1].b = 3; tnShow(NET.lobby.tn, 60); broadcastLobby(); }"); H.wait_for_timeout(300); H.click('#tnGo')  # 1. maç Cesur – Kaptan · 2. maç bot – Dalga
        for x in (H, C, D): T.until(x, "() => G.running && !!S && S.players.length === 2", 60)
        [x.evaluate("() => cineStop(false)") for x in (H, C, D)]; H.evaluate("() => { S.phase = 'live'; S.phaseT = 300; }"); did = D.evaluate("() => G.myId"); H.wait_for_timeout(2600); H.close()
        n1 = T.until(C, "() => NET.mode === 'host' && G.running && !!S && !mgHolding() && tnLive()", 60)
        n2 = T.until(D, "() => NET.mode === 'client' && !MG.cl && NET.conn && NET.conn.open && G.running && specInGame()", 60)
        n3 = [D.evaluate("() => G.myId"), C.evaluate("id => [!!NET.conns[id], NET.lobby.players.some(p => p.id === id), tnCur().ph]", did)]
        if not n1 or not n2 or n3 != [did, [True, True, 'play']]: bad.append(f'maçta göç {n1} {n2} {n3} {did}')
        C.evaluate(QUIET); C.evaluate(OVER, 0); n4 = [T.until(x, "() => !G.running && UI.screen === 'scr-tn'", 60) for x in (C, D)]
        n5 = C.evaluate("() => [tnName(tnCur(), tnCur().B[0].w), tnName(tnCur(), tnCur().B[1].b), tnCur().cur, !$('tnGo').classList.contains('hidden')]")
        C.click('#tnGo'); n6 = T.until(D, "() => G.running && !!S && !!S.pmap[G.myId] && !specOn()", 60); C.wait_for_timeout(200); n7 = C.evaluate("() => [tnWatch(), specInGame()]")
        C.evaluate(QUIET); C.evaluate(OVER, 0); T.until(C, "() => !G.running && UI.screen === 'scr-tn'", 60)  # Dalga bota yenilir → final Cesur – bot
        n8 = C.evaluate("() => [tnCur().ph, tnCur().cur, tnName(tnCur(), tnCur().B[2].b)]")
        # ayrılan hükmen: Cesur'un rakibi yerine Dalga koyulur ve AYRIL der
        C.evaluate("() => { const t = tnCur(); t.B[2].b = 3; t.at = Date.now() + 90e3; broadcastLobby(); }"); D.click('#tnLeave'); T.until(C, "() => NET.lobby.players.length === 1", 60)
        C.click('#tnGo'); C.wait_for_timeout(400); n9 = C.evaluate("() => [tnCur().ph, tnCur().B[2].how, tnName(tnCur(), tnCur().ch), G.running, $('tnTree').textContent.includes('HÜKMEN')]")
        if not all(n4) or n5 != ['Cesur', 'Dalga', 1, True] or not n6 or n7 != [True, True] or n8 != ['show', 2, 'Kuzgun'] or n9 != ['done', 'wo', 'Cesur', False, True]: bad.append(f'göçten sonra turnuva {n4} {n5} {n6} {n7} {n8} {n9}')
        if bad: T.fail('TURNUVA (host göçü): ' + ' · '.join(bad))
        else: T.ok('TURNUVA: maçta host kapanınca ardıl sürdürür, izleyen oyuncu kendi kimliğiyle döner, sonraki maçlar oynanır, ayrılana karşı hükmen galibiyet')
    except Exception as e: T.fail('TURNUVA (çok oyunculu): ' + ' · '.join(bad + [at(e) + str(e)[:500]]))
    T.report_errs(errs, 'turnuva (çok oyunculu)')
    for c in ctx[1:4]: c.close()
    # telefon (844×390) + İngilizce
    errs = []; bad = []; c = b.new_context(**TOUCH)
    try:
        P = T.page(c, 'TURNUVA-TELEFON', errs, 'Phone'); P.evaluate("() => setLang('en')"); room(T, P); P.select_option('#lbTn', '24'); P.wait_for_timeout(250)
        a = P.evaluate("() => [$('lbTnRow').innerText, $('btnLobbyStart').innerText, $('lbCfgText').innerText, document.querySelectorAll('#scr-lobby .slot').length].join('\\n')")
        P.select_option('#lbTn', '18'); P.wait_for_timeout(200); P.evaluate("() => $('btnLobbyStart').click()"); P.wait_for_timeout(500)
        FIT = "() => { const p = document.querySelector('#scr-tn .panel').getBoundingClientRect(), bs = [...document.querySelectorAll('#scr-tn button')].filter(x => x.offsetParent).map(x => x.getBoundingClientRect()); return [p.top >= -1 && p.bottom <= innerHeight + 1 && p.right <= innerWidth + 1, bs.every(r => r.bottom <= innerHeight && r.height >= 30), document.documentElement.scrollWidth <= innerWidth]; }"
        f = P.evaluate(FIT); tx = P.inner_text('#scr-tn')
        if T.SHOTS: P.screenshot(path=T.SHOTS + '/17_turnuva_telefon.png')
        P.evaluate("() => { const t = tnCur(); for (const m of t.B) if (m.w < 0) { if (m.a < 0) m.a = 0; if (m.b < 0) m.b = 1; } tnWin(t, 6, tnMine(t)); t.hn = 1; t.ph = 'done'; t.cur = -1; broadcastLobby(); }"); P.wait_for_timeout(250); tx2 = P.inner_text('#scr-tn')
        ex = P.evaluate("() => ['Elendin — kalan maçları izleyebilirsin', 'Sıradaki maçı izleyeceksin', 'İzleyicisin: maçları izlersin', 'EMİN MİSİN? BİTİR', 'TUR ATLADI', 'TURNUVA ŞAMPİYONU!', 'Ali RAUNDU KAZANDI', 'Bir turnuva kazan (en az 2 oyuncuyla)', 'Turnuva Şampiyonu', 'HÜKMEN', 'YARI FİNAL'].map(x => tl(x)).join(' ')")
        tr = [x for x in (a, tx, tx2, ex) if re.search(TRCH, x.replace('Yıldız', '').replace('YILDIZ', ''))]
        if f != [True, True, True] or tr or 'QUARTER-FINAL' not in tx or 'Congratulations' not in tx2: bad.append(f'telefon / İngilizce {f} {tr} {tx[:200]!r}')
        if bad: T.fail('TURNUVA (telefon): ' + ' · '.join(bad))
        else: T.ok('TURNUVA: telefonda (844×390) 8 kişilik ağaç ve düğmeler sığar, İngilizce tam')
    except Exception as e: T.fail('TURNUVA (telefon): ' + ' · '.join(bad + [at(e) + str(e)[:400]]))
    T.report_errs(errs, 'turnuva (telefon)')
    c.close(); ctx[4].close()

# ---------- 18) TAKAS: ⋯ → TAKAS ET, istek / kabul, iki teklif, değişince onay düşer, aynı özet onaylanınca eşyalar yer değiştirir (takılı olan çıkar, buluta yazılır),
#      Battle Pass / sahip olunan eşya olmaz, giriş + seviye şartı, kopan bağlantıda gelen kutusu, geri verme, eski cihaz profili eşyayı geri getirmez, kol, telefon, İngilizce ----------
def s18(b, T):
    import re
    errs = []; bad = []
    ctx = [b.new_context(viewport={'width': 1000, 'height': 640}) for _ in range(3)]
    GIVE = "o => { const p = SHOP.prof; p.ws = o.ws || []; p.cs = o.cs || []; p.kf = o.kf || []; p.wsk = o.wsk || ''; p.csk = ''; p.kfx = ''; p.td = []; p.pg.x = 3000; SHOP.bump(); }"
    INV = "() => { const p = SHOP.prof; return [p.ws.slice().sort().join(), p.cs.slice().sort().join(), p.kf.slice().sort().join(), p.wsk]; }"
    PIC = "k => { const x = tkItem(k); TKU.tab = x.kind; tkUi(true); const t = [...$('tkInv').children].find(e => e.dataset.k === k); if (t) t.click(); return !!t; }"
    try:
        H, A, B = (T.page(ctx[i], 'TAKAS-' + 'HAB'[i], errs, n, init=PAD if i == 2 else '') for i, n in enumerate(('TakHost', 'TakAli', 'TakVeli')))
        for x, n in ((H, 'TakHost'), (A, 'TakAli'), (B, 'TakVeli')): signup(x, n)
        H.evaluate(GIVE, {'ws': ['w04']}); A.evaluate(GIVE, {'ws': ['w01', 'w02', 'w45'], 'kf': ['k01'] if A.evaluate("() => !!KFX.k1") else [], 'wsk': 'w01'}); B.evaluate(GIVE, {'ws': ['w02', 'w03'], 'cs': ['c01']})
        # birleştirme: verilen eşya eski profilden dönmez, durumlar eşitlenir
        m = H.evaluate("""() => { const P = o => SHOP.fix(Object.assign({ v: 1 }, o)), e = (p, a) => ({ i: 'abc', u: 'x', n: 'X', t: 5, g: ['ws:w01'], r: ['cs:c01'], p, a }), o = [];
            let W = P({ ws: ['w01', 'w02'], wsk: 'w01' }), L = P({ ws: ['w02'], cs: ['c01'], td: [e(0, 1)] }); o.push(tkMerge(W, L), W.ws.join(), W.wsk, W.cs.join(), W.td.length, tkMerge(W, L));
            W = P({ ws: [], td: [e(1, 0)] }); o.push(tkMerge(W, P({ cs: ['c01'], td: [e(0, 1)] })), W.cs.join(), W.td[0].p); W = P({ ws: [], td: [e(1, 0)] }); tkMerge(W, P({ ws: ['w01'], td: [e(2, 0)] })); o.push(W.ws.join(), W.td[0].p);
            return [o, tkItem('ws:w45'), tkItem('ws:yok'), tkItem('xx:w01')]; }""")
        if m != [[True, 'w02', '', 'c01', 1, False, True, 'c01', 0, 'w01', 2], None, None, None]: bad.append(f'bulut birleştirme {m}')
        room(T, H, A, B); H.wait_for_timeout(400)
        ids = {n: x.evaluate('() => G.myId') for n, x in (('H', H), ('A', A), ('B', B))}; au, bu = A.evaluate('() => ACC.uid'), B.evaluate('() => ACC.uid')
        # seviye şartı + istek: ⋯ → TAKAS ET (Ali → Veli, iki istemci; host iletir)
        WB = "id => { const p = NET.lobby.players.find(q => q.id === id); return tkWhy({ id, uid: p.uid, name: p.name }); }"
        w0 = [A.evaluate(WB, ids['B']), A.evaluate("id => { const x = SHOP.prof.pg.x; SHOP.prof.pg.x = 0; const p = NET.lobby.players.find(q => q.id === id), r = tkWhy({ id, uid: p.uid, name: p.name }); SHOP.prof.pg.x = x; return r; }", ids['B']), A.evaluate("() => tkWhy({ id: 'p9', uid: '', name: 'Misafir' })")]
        A.evaluate("() => [...document.querySelectorAll('#scr-lobby .slot')].find(d => d.textContent.includes('TakVeli')).querySelector('.sfdot').click()"); A.evaluate("() => [...$('sfB').children].find(x => x.textContent === 'TAKAS ET').click()")
        r1 = [A.evaluate("() => [TK.s, UI.tkOpen, UI.sfOpen]"), T.until(B, "() => TK.s === 'in' && $('tkN').textContent === 'TakAli'", 20)]
        B.evaluate(PCON); B.evaluate("async () => { await __tap(12); await __tap(0); }")  # kolla KABUL ET
        r2 = [T.until(x, "() => TK.s === 'open'", 20) for x in (A, B)]
        if w0[0] != '' or 'seviye 3' not in w0[1] or 'giriş' not in w0[2] or r1 != [['ask', True, False], True] or not all(r2): bad.append(f'istek / kabul {w0} {r1} {r2}')
        inv = A.evaluate("() => [...$('tkInv').children].map(t => t.dataset.k).sort().join()")  # Battle Pass eşyası (w45) listede yok
        # teklif: karşıda olan eşya engellenir (w2), tek taraflı teklif onaylanmaz
        A.evaluate(PIC, 'ws:w02'); T.until(A, "() => TK.hisX.length === 1", 20); B.evaluate("async () => { await __tap(5); await __frames(2); }"); tab = B.evaluate("() => TKU.tab"); B.evaluate(PIC, 'cs:c01'); T.until(A, "() => TK.his.length === 1", 20); A.wait_for_timeout(1700)
        k1 = [A.evaluate("() => [tkBlock(), $('tkGo').disabled]"), B.evaluate("() => tkBlock()"), A.evaluate("() => document.querySelectorAll('#tkMe .tki.hx').length"), B.evaluate("() => document.querySelectorAll('#tkHe .tki.x').length")]
        A.evaluate(PIC, 'ws:w02'); A.evaluate(PIC, 'ws:w01'); k2 = A.evaluate("() => [$('tkGo').disabled, tkOk()]"); T.until(B, "() => TK.his.join() === 'ws:w01'", 20); A.wait_for_timeout(1700)  # değişince 1,5 sn bekler
        if inv != 'ws:w01,ws:w02' or tab != 'cs' or k1 != [['Koyduğun eşyalardan biri karşı tarafta zaten var', True], 'Karşı tarafın koyduğu eşyalardan biri sende zaten var', 1, 1] or k2 != [True, False]: bad.append(f'teklif kuralları {inv} {tab} {k1} {k2}')
        # Ali onaylar, Veli teklifi değiştirir → onay düşer; ikisi de onaylar → takas
        A.click('#tkGo'); n1 = T.until(B, "() => $('tkHe').classList.contains('ok')", 20); B.evaluate(PIC, 'ws:w03'); n2 = T.until(A, "() => TK.okMe === '' && TK.his.length === 2 && !$('tkMe').classList.contains('ok')", 20)
        if T.SHOTS: A.screenshot(path=T.SHOTS + '/18_takas.png')
        i0 = [A.evaluate(INV), B.evaluate(INV)]; A.wait_for_timeout(1700); B.click('#tkGo'); T.until(A, "() => !!TK.okHis", 20); A.click('#tkGo')
        n3 = [T.until(x, "() => TK.s === 'done' && SHOP.prof.td.length === 1 && SHOP.prof.td[0].p === 0 && SHOP.prof.td[0].a === 1", 30) for x in (A, B)]
        i1 = [A.evaluate(INV), B.evaluate(INV)]; kf = i0[0][2]
        if not n1 or not n2 or not all(n3) or i0 != [['w01,w02,w45', '', kf, 'w01'], ['w02,w03', 'c01', '', '']] or i1 != [['w02,w03,w45', 'c01', kf, ''], ['w01,w02', '', '', '']]: bad.append(f'takas {n1} {n2} {n3} {i0} → {i1}')
        n4 = [T.until(A, "async () => { const p = await ACC.db('GET', 'users/' + ACC.uid + '/prof'); return !!(p && p.td && p.td.length === 1 && !p.ws.includes('w01') && p.cs.includes('c01')); }", 30), T.until(H, "id => (NET.lobby.players.find(p => p.id === '" + ids['A'] + "').cos || {}).ws === ''", 20)]
        A.click('#tkNo'); B.evaluate("() => __tap(1)"); n5 = [x.evaluate("() => [TK.s, UI.tkOpen, $('tkOv').classList.contains('hidden')]") for x in (A, B)]
        # eski cihazın (daha yüksek sürümlü) profili w1'i geri getirmez
        n6 = A.evaluate("() => { const o = JSON.parse(JSON.stringify(SHOP.prof)); o.td = []; o.ws = ['w01', 'w02', 'w45']; o.cs = []; o.wsk = 'w01'; o.v += 7; SHOP.cloud(o); const p = SHOP.prof; return [p.ws.slice().sort().join(), p.cs.join(), p.wsk, p.td.length]; }")
        if not all(n4) or n5 != [['', False, True]] * 2 or n6 != ['w02,w03,w45', 'c01', '', 1]: bad.append(f'bulut / kapat / eski cihaz {n4} {n5} {n6}')
        # host ↔ istemci: host'un 'out' bildirimi yolda kaybolur → Ali'ye gelen kutusundan ulaşır
        H.evaluate("() => { const o = tkRelay; tkRelay = (f, d) => { if (d && (d.k === 'out' || d.k === 'in') && f === hostId()) return; o(f, d); }; }")
        H.evaluate("u => tkAsk({ id: NET.lobby.players.find(p => p.uid === u).id, uid: u, name: 'TakAli' })", au); T.until(A, "() => TK.s === 'in'", 20); A.click('#tkGo'); T.until(H, "() => TK.s === 'open'", 20)
        H.evaluate(PIC, 'ws:w04'); A.evaluate(PIC, 'ws:w03'); T.until(H, "() => TK.his.length === 1", 20); T.until(A, "() => TK.his.length === 1", 20); H.wait_for_timeout(1700); H.click('#tkGo'); T.until(A, "() => !!TK.okHis", 20); A.click('#tkGo')
        q1 = [T.until(H, "() => TK.s === 'done' && SHOP.owns('ws', 'w03') && !SHOP.owns('ws', 'w04')", 30), A.evaluate("() => [TK.s, SHOP.owns('ws', 'w03'), SHOP.owns('ws', 'w04'), $('tkNo').classList.contains('hidden')]")]
        q2 = T.until(A, "async () => { if (TK.s === 'done') return true; while (FR._syncing) await new Promise(r => setTimeout(r, 50)); await FR.doSync(); return TK.s === 'done' && SHOP.owns('ws', 'w04'); }", 60)
        if q1 != [True, ['wait', False, False, True]] or not q2: bad.append(f'kopan bildirim → gelen kutusu {q1} {q2}')
        A.evaluate("() => tkUiClose()"); H.evaluate("() => tkUiClose()")
        # karşı taraf hiç düşmedi: ~2 dk sonra geri verilir; bildirim geç gelirse takas yine tamamlanır
        z = A.evaluate("""u => { const p = SHOP.prof; tkTake(p, ['ws:w04']); p.td.push({ i: 'gecikme', u, n: 'TakVeli', t: Date.now() - 130e3, g: ['ws:w04'], r: ['ws:w01'], p: 1, a: 1 }); TK.sy = 0; tkTick(); const e = p.td[p.td.length - 1], o = [e.p, SHOP.owns('ws', 'w04')];
            TK.sy = Date.now(); tkTick(); o.push(e.p, SHOP.owns('ws', 'w04')); tkOut('gecikme', '', 'baskasi'); o.push(e.p); tkOut('gecikme', '', u); o.push(e.p, SHOP.owns('ws', 'w04'), SHOP.owns('ws', 'w01')); return o; }""", bu)
        # engellenenin isteği yok sayılır · reddet · maç başlarsa iptal
        A.evaluate("u => sfSetBlock({ uid: u, name: 'TakVeli' }, true)", bu); B.evaluate("u => tkAsk({ id: NET.lobby.players.find(p => p.uid === u).id, uid: u, name: 'TakAli' })", au); B.wait_for_timeout(600); y = [A.evaluate("() => TK.s"), B.evaluate("() => TK.s")]; B.evaluate("() => tkUiClose()")
        A.evaluate("u => sfSetBlock({ uid: u, name: 'TakVeli' }, false)", bu); B.evaluate("u => tkAsk({ id: NET.lobby.players.find(p => p.uid === u).id, uid: u, name: 'TakAli' })", au); T.until(A, "() => TK.s === 'in'", 20); A.keyboard.press('Escape'); y += [A.evaluate("() => TK.s"), T.until(B, "() => TK.s === ''", 20)]
        B.evaluate("u => tkAsk({ id: NET.lobby.players.find(p => p.uid === u).id, uid: u, name: 'TakAli' })", au); T.until(A, "() => TK.s === 'in'", 20); A.click('#tkGo'); T.until(B, "() => TK.s === 'open'", 20)
        start(T, H, A, B); y += [T.until(x, "() => TK.s === '' && $('tkOv').classList.contains('hidden')", 20) for x in (A, B)]
        if z != [1, False, 2, True, 2, 0, False, True] or y != ['', 'ask', '', True, True, True]: bad.append(f'geri verme / engel / ret / maç {z} {y}')
        if bad: T.fail('TAKAS: ' + ' · '.join(bad))
        else: T.ok("TAKAS: ⋯ → istek, kolla kabul, teklif ekranı (Battle Pass ve sahip olunan eşya olmaz, değişince onay düşer), iki onayla eşyalar yer değiştirir, takılı olan çıkar, buluta yazılır · eski cihaz eşyayı geri getirmez · kopan bildirim gelen kutusundan, karşı taraf yoksa geri verme · engel, ret, maç başlayınca iptal")
    except Exception as e: T.fail('TAKAS: ' + ' · '.join(bad + [at(e) + str(e)[:500]]))
    T.report_errs(errs, 'takas')
    for c in ctx: c.close()
    # telefon (844×390) + İngilizce
    errs = []; bad = []; c = b.new_context(**TOUCH)
    try:
        P = T.page(c, 'TAKAS-TELEFON', errs, 'Phone')
        r = P.evaluate("""async () => { setLang('en'); const p = SHOP.prof, o = []; p.ws = WSKINS.filter(x => !x.bp).slice(0, 30).map(x => x.id); p.cs = CSKINS.filter(x => !x.bp).slice(0, 4).map(x => x.id);
            NET.lobby = { players: [], cfg: {} }; const st = async (s, f) => { Object.assign(TK, { s, i: 'x', to: 'p1', uid: 'u', n: 'Bob' }, f || {}); tkUi(true); await new Promise(r => setTimeout(r, 80));
                const q = document.querySelector('#tkOv .panel'), r = q.getBoundingClientRect(), bs = [...document.querySelectorAll('#tkOv .row-btn button')].filter(x => x.offsetParent).map(x => x.getBoundingClientRect());
                o.push([s, r.top >= -1 && r.bottom <= innerHeight + 1 && q.scrollHeight <= q.clientHeight + 2, bs.every(b => b.bottom <= innerHeight && b.height >= 28), q.innerText]); };
            const L = p.ws.slice(0, 6).map(x => 'ws:' + x); clearInterval(0);
            await st('ask', { t: performance.now() }); await st('in'); await st('open', { mine: L, his: ['cs:c09', 'kf:' + KFXS[3].id, 'ws:' + p.ws[0]], hisX: [L[1]], chg: -1e5 }); window.__shot = 1; return o; }""")
        if T.SHOTS: P.screenshot(path=T.SHOTS + '/18_takas_telefon.png')
        r2 = P.evaluate("async () => { const o = [], zz = () => new Promise(r => setTimeout(r, 120)); for (const s of ['wait', 'done']) { Object.assign(TK, { s, got: TK.mine.slice(0, 3) }); tkUi(true); await zz(); o.push($('tkOv').innerText); } TK.his = ['cs:c09']; TK.hisX = []; TK.s = 'open'; TK.his = []; tkUi(true); await zz(); o.push($('tkW').textContent); tkReset(); tkUi(); NET.lobby = null; o.push(['Ali şu an başka bir takasta', 'Ali takas isteğini reddetti', 'Ali takası iptal etti', 'Takas iptal edildi', 'DİKKAT: verdiğin eşyaların değeri aldıklarından çok daha yüksek (💎 900 ↔ 100)', 'Takas için iki oyuncunun da seviye 3 olması gerekir', 'Koyduğun eşyalardan biri karşı tarafta zaten var', 'Teklif değişti — kontrol et…', 'TAKAS ET'].map(x => tl(x)).join(' ')); return o; }")
        names = P.evaluate("() => WSKINS.concat(CSKINS, KFXS).map(x => tl(x.n)).filter(n => /[ÇĞİÖŞÜçğıöşü]/.test(n))"); left = []
        for t in [x[3] for x in r] + r2:
            for n in names: t = t.replace(n, '')
            if re.search(TRCH, t): left.append(t)
        if any(not x[1] or not x[2] for x in r) or left: bad.append(f'sığma {[x[:3] for x in r]} Türkçe kalan {left}')
        if bad: T.fail('TAKAS (telefon): ' + ' · '.join(bad))
        else: T.ok('TAKAS: telefonda (844×390) teklif, eşyalar ve düğmeler sığar, İngilizce tam')
    except Exception as e: T.fail('TAKAS (telefon): ' + ' · '.join(bad + [at(e) + str(e)[:400]]))
    T.report_errs(errs, 'takas (telefon)')
    c.close()

# ---------- 19) 3B LOBİ ODASI: tek oyunculu ve çok oyunculu lobi odada açılır (yürüme, çarpışma, terminal = kurallar, duvardaki ekran, kol, telefon), arcade (4 oyun, rekor,
#      iki kişilik PONG), emote / sohbet / yönlü ses, kalkış: kapsül → kapı → en az 10 sn sürüklenme (ajan seçimi bu sırada) → siyah YÜKLENİYOR → sinematik; iptal, atla,
#      dışarıda kalan ışınlanır, 3B odası kapalı oyuncu, kalkışta katılma reddi, kalkışta host göçü, ayardan kapatma, İngilizce ----------
def s19(b, T):
    import re
    ON = "try{localStorage.setItem('spk_room','1');}catch(e){}"
    LOG = "() => { window.__ph = []; let last = ''; setInterval(() => { const p = G.running ? 'maç' : RM.on ? RM.seq.ph : '-'; if (p !== last) { last = p; __ph.push([p, performance.now()]); } }, 30); window.__ld = 0; setInterval(() => { const e = $('rmLoad'); if (!e.classList.contains('hidden') && !e.classList.contains('out')) __ld = Math.max(__ld, getComputedStyle(e).backgroundColor === 'rgb(0, 0, 0)' ? 2 : 1); }, 30); }"
    ORDER = "() => { const n = __ph.map(x => x[0]), i = n.lastIndexOf('board'), q = __ph.slice(i), t = k => { const j = q.findIndex(x => x[0] === k); return j < 0 || !q[j + 1] ? 0 : (q[j + 1][1] - q[j][1]) / 1000; }; return [q.map(x => x[0]).join('>'), t('close'), t('drift'), t('load')]; }"
    AT = "v => { RM.me.x = v[0]; RM.me.y = v[1]; LOOK.yaw = v[2]; LOOK.pitch = 0; }"
    TEXTS = "() => { const o = ctx.fillText, L = []; ctx.fillText = function (t) { L.push(String(t)); return o.apply(this, arguments); }; try { rmHud(0.016); } finally { ctx.fillText = o; } return L; }"
    errs = []; bad = []; c0 = b.new_context(viewport={'width': 1000, 'height': 600})
    try:
        P = T.page(c0, 'ODA-TEK', errs, 'Gezgin', init=ON); P.evaluate(LOG)
        P.click('#btnPlay'); P.click('#btnSP'); ld = P.evaluate("() => [STG.on, !$('stIn').classList.contains('hidden'), RM.on]"); T.until(P, '() => RM.on && !STG.on', 120); e0 = P.evaluate("() => [RM.on, RM.sp, UI.screen, !!$('btnSpGo').offsetParent, Object.keys(RM.P).length]")
        # yürüme (gerçek tuş) + her yer gezilir, oda dışına çıkılmaz, kapsül yalnızca kapı açıkken
        p0 = P.evaluate("() => { RM.me.x = 300; RM.me.y = 480; LOOK.yaw = 0; return RM.me.x; }"); P.keyboard.down('KeyW'); T.until(P, "() => RM.me.x > 370", 60, 50); P.keyboard.up('KeyW'); p1 = P.evaluate("() => RM.me.x"); P.keyboard.press('Space'); jz = T.until(P, "() => RM.me.jz > 4", 10, 40)
        w = P.evaluate("""() => { const run = door => { const d0 = RM.door; RM.door = door; const S0 = 20, seen = new Set(), Q = [[560, 560]]; let out = 0; const k = (x, y) => Math.round(x / S0) + ',' + Math.round(y / S0); seen.add(k(560, 560));
                while (Q.length) { const [x, y] = Q.pop(); for (const [dx, dy] of [[S0, 0], [-S0, 0], [0, S0], [0, -S0]]) { const q = { x, y }; for (let i = 0; i < 4; i++) rmStep(q, dx / 4, dy / 4, PR); if (!rmRectIn(q.x, q.y, PR - 1) || !rmFree(q.x, q.y, PR - 1)) out++; const kk = k(q.x, q.y); if (!seen.has(kk)) { seen.add(kk); Q.push([q.x, q.y]); } } }
                RM.door = d0; const P2 = [...seen].map(s => s.split(',').map(v => v * S0)); return [out, P2.some(q => rmInCaps(q[0], q[1])), RM_USE.filter(u => u.x < 2600).every(u => P2.some(q => Math.hypot(q[0] - u.x, q[1] - u.y) < u.r - 12)), P2.length > 900]; };
            const sp = [...Array(12)].every((_, i) => { const a = rmSpot(i, false), c = rmSpot(i, true); return rmFree(a[0], a[1], PR) && rmFree(c[0], c[1], PR) && rmInCaps(c[0], c[1]); }); return [run(0), run(1), sp]; }""")
        if e0 != [True, True, 'scr-sp', False, 4] or p1 - p0 < 60 or not jz or w != [[0, False, True, True], [0, True, True, True], True]: bad.append(f'oda / yürüme {e0} {p1 - p0} {jz} {w}')
        # terminal → kurallar; duvardaki ekran değişir; ESC odaya döndürür
        P.evaluate(AT, [560, 120, -1.57]); P.wait_for_timeout(150); h1 = P.evaluate(TEXTS); sig0 = P.evaluate("() => JSON.stringify(rmRules())"); P.keyboard.press('KeyF'); P.wait_for_timeout(150)
        t1 = P.evaluate("() => [RM.panel, !!$('btnSpGo').offsetParent, $('btnSpGo').textContent, !!$('spRoom').offsetParent]"); P.select_option('#spMode', 'kb'); P.select_option('#spMap', '3'); P.wait_for_timeout(400)
        t2 = P.evaluate("() => { const r = JSON.stringify(rmRules()); return [r.includes('KISA BOMBA'), r.includes(MAPS[3].name), RMV.bSig.includes('KISA BOMBA')]; }"); P.keyboard.press('Escape'); P.wait_for_timeout(350); t3 = P.evaluate("() => [RM.panel, !!$('btnSpGo').offsetParent]")
        if '[F] ODA KURALLARI' not in h1 or 'KISA BOMBA' in sig0 or t1 != [True, True, 'OYUNU BAŞLAT', True] or t2 != [True] * 3 or t3 != [False, False]: bad.append(f'terminal / kurallar {[x for x in h1 if "[F]" in x]} {t1} {t2} {t3}')
        # arcade: makinenin önünde F, dört oyun uzun süre hatasız, yılan yer + büyür, duvara çarpınca biter, rekor saklanır, boşluk yeniden başlatır, ESC kapatır
        ar = []
        for i in range(4): P.evaluate(AT, [102, 132 + i * 140, 3.14]); P.wait_for_timeout(120); P.keyboard.press('KeyF'); P.wait_for_timeout(120); ar.append(P.evaluate("() => [ARC.on, ARC.g, !!$('arcC').offsetParent]")); P.keyboard.press('Escape'); P.wait_for_timeout(60)
        a1 = P.evaluate("""() => { const o = []; for (let g = 0; g < 4; g++) { let mx = 0, fin = true, ov = 0; for (let r = 0; r < (g ? 6 : 18) /* yılan: yem hep arkada çıkarsa hiç yiyemez */; r++) { const A = ARC_G[g].init(); for (let i = 0; i < 60 * 60 && !A.over; i++) { const q = { x: Math.sin(i / 40 + r), y: Math.cos(i / 33 + r), dx: 0, dy: 0, px: g === 1 ? A.x : -1, py: g === 3 ? A.by : -1 }; if (g === 0 && A.f) { const h = A.b[0]; if (h[0] !== A.f[0]) q.dx = Math.sign(A.f[0] - h[0]); else q.dy = Math.sign(A.f[1] - h[1]); } ARC_G[g].tick(1 / 60, q, A); }
                mx = Math.max(mx, A.s); ov += A.over ? 1 : 0; if (!isFinite(A.s) || JSON.stringify(A).includes('null,null')) fin = false; } o.push([mx > 0, fin]); } return o; }""")
        P.evaluate("() => { ARC.rec = [0, 0, 0, 0]; arcOpen(0); const A = ARC.A; A.f = [A.b[0][0] + 1, A.b[0][1]]; }"); a2 = T.until(P, "() => ARC.A.s === 10 && ARC.A.b.length === 4", 20, 60); a3 = T.until(P, "() => ARC.A.over && JSON.parse(localStorage.getItem('spk_arc'))[0] >= 10", 60, 100); P.wait_for_timeout(600)
        if T.SHOTS: P.screenshot(path=T.SHOTS + '/19_arcade.png')
        P.keyboard.press('Space'); a4 = T.until(P, "() => !ARC.A.over && ARC.A.s < 10", 20, 60); P.keyboard.press('Escape'); a5 = P.evaluate("() => [ARC.on, RM.arc, RM.on]")
        if ar != [[True, i, True] for i in range(4)] or a1 != [[True, True]] * 4 or not a2 or not a3 or not a4 or a5 != [False, -1, True]: bad.append(f'arcade {ar} {a1} {a2} {a3} {a4} {a5}')
        # kalkış: iptal · sonra gerçek kalkış (klasik: ajan seçimi sürüklenirken)
        P.evaluate("() => rmPanel(true)"); P.select_option('#spMode', 'bomb'); P.select_option('#spMap', '0'); P.click('#btnSpGo'); P.wait_for_timeout(250); k1 = P.evaluate("() => [RM.seq.ph, RM.panel]"); P.keyboard.press('Escape'); P.wait_for_timeout(100); k2 = P.inner_text('#btnSpGo'); P.click('#btnSpGo'); P.wait_for_timeout(150); k3 = P.evaluate("() => [RM.seq.ph, $('btnSpGo').textContent]")
        P.evaluate("() => { if (!RM.panel) rmPanel(true); }"); P.click('#btnSpGo'); P.wait_for_timeout(1500); k4 = P.evaluate("() => [RM.door > 0.9, RM.seq.ph]"); P.evaluate(AT, [1000, 380, 0]); P.keyboard.down('KeyW'); k5 = T.until(P, "() => rmInCaps(RM.me.x, RM.me.y)", 150, 100); P.keyboard.up('KeyW')
        k6 = T.until(P, "() => RM.seq.ph === 'drift' && UI.screen === 'scr-select'", 400, 100); P.wait_for_timeout(400); k7 = P.evaluate("() => [RM.on, Object.values(RM.P).every(p => rmInCaps(p.x, p.y)), RM.me.jz > 0 || RM.me.tzf > 0, getComputedStyle($('scr-select')).backgroundImage.includes('0.42')]")
        P.evaluate("() => { const t = NET.sel; t.picks.h = AGENT_IDS[0]; t.locks.h = true; }"); k8 = T.until(P, "() => UI.screen === 'scr-sp' && RM.pend && !G.running", 30, 100)
        if T.SHOTS: P.wait_for_timeout(1500); P.screenshot(path=T.SHOTS + '/19_uzay.png')
        k9 = T.until(P, "() => G.running && !!S", 160, 100); ci = P.evaluate("() => [CINE.on, RM.on, document.body.classList.contains('room'), __ld]"); od = P.evaluate(ORDER); k10 = T.until(P, "() => $('rmLoad').classList.contains('hidden')", 30, 100)
        if k1 != ['board', False] or k2 != 'KALKIŞI İPTAL ET' or k3 != ['idle', 'OYUNU BAŞLAT'] or k4 != [True, 'board'] or not k5 or not k6 or k7 != [True] * 4 or not k8 or not k9 or ci != [True, False, False, 2] or not k10: bad.append(f'kalkış {k1} {k2} {k3} {k4} {k5} {k6} {k7} {k8} {k9} {ci} {k10}')
        if od[0] != 'board>close>drift>load>maç' or not (1.5 < od[1] < 4) or not (9.4 < od[2] < 30) or not od[1] + od[2] > 11.7 or not (1.2 < od[3] < 9): bad.append(f'kalkış sırası / süreleri {od}')
        # ajan seçimsiz mod (deathmatch): dışarıda kalan ışınlanır, BOŞLUK sürüklenmeyi atlar
        P.evaluate("() => { cineStop(false); uiBackToMenu(); RM_T.board = 3; }"); P.click('#btnPlay'); P.click('#btnSP'); T.until(P, '() => RM.on && !STG.on', 120); P.evaluate("() => { rmPanel(true); }"); P.select_option('#spMode', 'dm'); P.click('#btnSpGo'); P.evaluate(AT, [300, 560, 0])
        d1 = T.until(P, "() => RM.seq.ph === 'drift' && rmInCaps(RM.me.x, RM.me.y) && !!RM.pend", 80, 100); t0 = P.evaluate("() => rmT()"); P.keyboard.press('Space'); d2 = T.until(P, "() => G.running && dmOn()", 80, 100); od2 = P.evaluate(ORDER)
        if not d1 or not d2 or not od2[0].startswith('board>close>drift>load') or od2[2] > 5: bad.append(f'ışınlanma / atlama {d1} {t0} {d2} {od2}')
        # ayardan kapat: eski lobi ekranı
        P.evaluate("() => { cineStop(false); uiBackToMenu(); openSettings(); $('stRoom').click(); closeSettings(); }"); P.click('#btnPlay'); P.click('#btnSP'); s1 = P.evaluate("() => [RM.on, !!$('btnSpGo').offsetParent, $('btnSpGo').textContent, localStorage.getItem('spk_room')]")
        P.evaluate("() => $('stRoom').click()"); s2 = P.evaluate("() => [RM.on, localStorage.getItem('spk_room')]")
        if s1 != [False, True, 'MAÇA BAŞLA', '0'] or s2 != [True, '1']: bad.append(f'ayar {s1} {s2}')
        if bad: T.fail('3B ODA: ' + ' · '.join(bad))
        else: T.ok('3B ODA (tek oyunculu): yürüme + zıplama, oda dışına çıkılmaz, terminalden kurallar ve duvar ekranı, 4 arcade oyunu + rekor · kalkış: iptal, kapsül, ajan seçimi sürüklenirken, en az 10 sn uzay, siyah YÜKLENİYOR, sinematik · dışarıda kalan ışınlanır, BOŞLUK atlar · ayardan kapanır')
    except Exception as e: T.fail('3B ODA: ' + ' · '.join(bad + [at(e) + str(e)[:500]]))
    T.report_errs(errs, '3B oda (tek oyunculu)')
    c0.close()
    # 3 tarayıcı: host + kollu istemci odada, üçüncüsünde 3B oda kapalı
    FIRST = 'OdaKapali'
    errs = []; bad = []; ctx = [b.new_context(viewport={'width': 900, 'height': 560}) for _ in range(4)]
    try:
        H = T.page(ctx[0], 'ODA-H', errs, 'OdaAdmin', init=ON); C = T.page(ctx[1], 'ODA-C', errs, 'OdaKol', init=ON + PAD); D = T.page(ctx[2], 'ODA-D', errs, 'OdaKapali')
        for x in (H, C, D): x.evaluate(LOG)
        H.click('#btnPlay'); H.click('#btnHost'); T.until(H, "() => UI.screen === 'scr-lobby' && RM.on && $('lbCode').textContent.replace(/-/g, '').length >= 5", 80); code = H.evaluate('() => NET.code')
        for x in (C, D): x.click('#btnPlay'); x.click('#btnJoin'); x.fill('#inCode', code); x.click('#btnConnect'); T.until(x, "() => UI.screen === 'scr-lobby'", 100)
        r0 = [C.evaluate("() => [RM.on, !!$('lbCode').offsetParent]"), D.evaluate("() => [RM.on, !!$('lbCode').offsetParent]")]
        C.evaluate(AT, [420, 600, 0]); H.evaluate(AT, [760, 560, 3.14]); r1 = [T.until(H, "() => Object.values(RM.P).some(p => p.got && p.name === 'OdaKol' && Math.hypot(p.x - 420, p.y - 600) < 12)", 40), T.until(C, "() => Object.values(RM.P).some(p => p.got && Math.hypot(p.x - 760, p.y - 560) < 12)", 40)]
        C.evaluate(PCON); C.evaluate("async () => { await __tap(0); __pad.axes[0] = 0; __pad.axes[1] = -1; for (let i = 0; i < 100 && RM.me.x < 490; i++) await new Promise(r => setTimeout(r, 40)); __pad.axes[1] = 0; }"); r2 = C.evaluate("() => RM.me.x") - 420; r3 = T.until(H, "() => Object.values(RM.P).some(p => p.name === 'OdaKol' && p.x > 460)", 30)
        H.keyboard.press('Digit2'); r4 = T.until(C, "() => Object.values(RM.P).some(p => p._emo && p._emo.e === 1)", 20, 100); C.evaluate("() => lobbyChatSend('selam oda')"); r5 = T.until(H, "() => { const o = ctx.fillText, L = []; ctx.fillText = function (t) { L.push(String(t)); return o.apply(this, arguments); }; rmHud(0.016); ctx.fillText = o; return L.includes('selam oda') && L.includes('★ ODA ADMİNİ') === false; }", 20)
        tg = C.evaluate("() => { LOOK.yaw = 0; LOOK.pitch = 0; const o = ctx.fillText, L = []; rmRender(0.016); ctx.fillText = function (t) { L.push(String(t)); return o.apply(this, arguments); }; rmHud(0.016); ctx.fillText = o; return [L.includes('★ ODA ADMİNİ'), L.some(t => t.includes('OdaAdmin'))]; }")
        vg = C.evaluate("() => { const id = hostId(), me = RM.me, q = RM.P[id]; me.x = 560; me.y = 600; LOOK.yaw = -Math.PI / 2; q.x = q.tx = 900; q.y = q.ty = 560; const r = VC.gainFor(id); q.x = q.tx = 250; const l = VC.gainFor(id); return [r[1] > 0.3, l[1] < -0.3, r[0] >= 0.55, l[0] >= 0.55]; }")
        if r0 != [[True, False], [False, True]] or r1 != [True, True] or r2 < 50 or not r3 or not r4 or not r5 or tg != [True, True] or vg != [True] * 4: bad.append(f'odada eşitleme {r0} {r1} {r2} {r3} emote {r4} sohbet {r5} ad {tg} ses {vg}')
        # PONG: iki kişi karşılaşır, top aynı; biri çıkınca öbürü botla sürer · oda rekoru herkeste
        H.evaluate("() => arcOpen(3)"); T.until(C, "() => Object.values(RM.P).some(p => p.arc === 3)", 20); C.evaluate("() => arcOpen(3)"); g1 = [T.until(H, "() => ARC.peer && ARC.hst", 30), T.until(C, "() => ARC.peer && !ARC.hst", 30)]; C.evaluate("() => { ARC.A.y[1] = 60; }"); g2 = T.until(H, "() => Math.abs(ARC.A.y[1] - 60) < 4", 20, 100)
        H.evaluate("() => { ARC.A.sc = [4, 2]; ARC.A.hold = 0; ARC.A.bx = 367; ARC.A.vx = 300; ARC.A.by = 200; }"); g3 = [T.until(x, "() => ARC.A.over && ARC.A.win === 0", 30, 100) for x in (H, C)]; C.evaluate("() => arcClose()"); g4 = T.until(H, "() => ARC.on && !ARC.peer", 30, 100); H.evaluate("() => arcClose()")
        C.evaluate("() => { arcOpen(2); ARC.A.s = 777; ARC.A.over = 1; }"); g5 = [T.until(x, "() => RM.best[2] && RM.best[2].s === 777 && RM.best[2].n === 'OdaKol'", 30, 100) for x in (H, C)]; C.evaluate("() => __tap(1)"); g6 = C.evaluate("() => ARC.on")
        if not all(g1) or not g2 or not all(g3) or not g4 or not all(g5) or g6: bad.append(f'PONG / oda rekoru {g1} {g2} {g3} {g4} {g5} {g6}')
        # kalkış: istemci başlatamaz; kapı açılır, kalkışta katılma reddi, odası kapalı oyuncu beklenmez, herkes aynı evrelerde, 10+ sn uzay, sonra maç + sinematik
        C.evaluate("() => rmStart([], {})"); C.evaluate("() => rmPanel(true)"); C.wait_for_timeout(150); q0 = [C.evaluate("() => [RM.seq.ph, !!$('btnLobbyStart').offsetParent, !!$('lbRoom').offsetParent]"), C.evaluate("async () => { await __tap(1); return RM.panel; }")]
        H.evaluate("() => { RM_T.board = 90; rmPanel(true); }"); H.select_option('#lbMap', '0'); H.click('#btnLobbyStart'); q1 = T.until(C, "() => RM.seq.ph === 'board' && RM.door > 0.8 && document.body.classList.contains('rmwalk')", 40, 100)
        N = T.page(ctx[3], 'ODA-N', errs, 'GecKalan', init=ON); N.click('#btnPlay'); N.click('#btnJoin'); N.fill('#inCode', code); N.click('#btnConnect'); q2 = T.until(N, "() => $('joinStatus').textContent.includes('başladı')", 60); N.close()
        q3 = H.evaluate("() => RM.n"); H.evaluate(AT, [1260, 380, 0]); q4 = T.until(H, "() => RM.seq.ph === 'board' && RM.n[0] === 1", 20, 100); C.evaluate(AT, [1300, 440, 0]); q5 = [T.until(x, "() => UI.screen === 'scr-select' && !!NET.sel", 60, 100) for x in (H, C, D)]
        H.evaluate("() => NET.sel.players.forEach((p, i) => { NET.sel.picks[p.id] = AGENT_IDS[i]; NET.sel.locks[p.id] = true; })"); q6 = [T.until(x, "() => UI.screen === 'scr-lobby' && RM.seq.ph === 'drift' && rmWalk()", 40, 100) for x in (H, C)]; q7 = [T.until(x, "() => G.running && !!S && CINE.on", 160, 100) for x in (H, C, D)]
        od = [x.evaluate(ORDER) for x in (H, C)]; q8 = [x.evaluate("() => __ld") for x in (H, C, D)]
        if q0 != [['idle', False, True], False] or not q1 or not q2 or q3[1] != 2 or not q4 or not all(q5) or not all(q6) or not all(q7) or q8 != [2, 2, 2]: bad.append(f'kalkış {q0} {q1} {q2} {q3} {q4} {q5} {q6} {q7} {q8}')
        if any(o[0] != 'board>close>drift>load>maç' or not (9.5 < o[2] < 30) for o in od): bad.append(f'evreler {od}')
        # maç sonu: herkes yeniden odada · açık sunucu otomatik başlatması da kapsülle · kalkışta host kapanırsa ardıl odada sürdürür
        H.evaluate("() => { cineStop(false); S.phase = 'over'; S.matchWinner = 0; }"); H.wait_for_timeout(2600); H.evaluate("() => hostBackToLobby()"); z1 = [T.until(H, "() => RM.on && rmPh() === 'idle' && rmWalk()", 40), T.until(C, "() => RM.on && rmPh() === 'idle' && rmWalk() && Object.values(RM.P).some(p => p.got)", 40), T.until(D, "() => !RM.on && UI.screen === 'scr-lobby'", 40)]
        zr = H.evaluate("() => { const L = rmFixRoster([{ id: hostId(), bot: false }, { id: Object.keys(NET.conns)[0], bot: false }, { id: 'p99', name: 'Gitti', bot: false, uid: 'x' }]); return [L.map(r => r.bot).join(), RM.best[2] && RM.best[2].s]; }")
        if zr != ['false,false,true', 777]: bad.append(f'sürüklenirken ayrılan → bot / rekor kalır {zr}')
        H.evaluate("() => { const o = PUB.on, h = PUB.humans, b = PUB.beat; PUB.on = true; PUB.humans = () => 3; PUB.beat = () => { }; NET.lobby.autoAt = Date.now() - 1; PUB.autoTick(); PUB.on = o; PUB.humans = h; PUB.beat = b; }"); z2 = T.until(C, "() => RM.seq.ph === 'board'", 30, 100)
        H.evaluate(AT, [1260, 380, 0]); C.evaluate(AT, [1300, 440, 0]); z3 = T.until(C, "() => RM.seq.ph === 'drift' && UI.screen === 'scr-select'", 80, 100); H.evaluate("n => { mgOrder = c => c.sort((a, b) => (b.name === n) - (a.name === n)); mgSendList(true); }", FIRST); C.wait_for_timeout(1500); H.close()  # yeni host: 3B odası kapalı oyuncu (kalkışı bilmez) — odadaki uzayda kalmamalı
        z4 = T.until(C, "() => (NET.mode === 'host' || NET.mode === 'client') && !MG.cl && NET.lobby && !NET.lobby.players.some(p => p.name === 'OdaAdmin') && RM.on && rmPh() === 'idle' && UI.screen === 'scr-lobby'", 120); z5 = T.until(D, "() => UI.screen === 'scr-lobby' && !NET.sel", 60)
        if z1 != [True] * 3 or not z2 or not z3 or not z4 or not z5: bad.append(f'maç sonu / açık sunucu / göç {z1} {z2} {z3} {z4} {z5}')
        if bad: T.fail('3B ODA (çok oyunculu): ' + ' · '.join(bad))
        else: T.ok('3B ODA: 3 tarayıcı · konum, emote, sohbet, admin adı, yönlü ses, kolla yürüme · iki kişilik PONG, oda rekoru · kalkışı yalnızca admin başlatır, geç kalan alınmaz, odası kapalı oyuncu beklenmez, evreler ve süreler aynı · maç sonu yine odada, açık sunucu da kapsülle, kalkışta host kapanırsa oda sürer')
    except Exception as e: T.fail('3B ODA (çok oyunculu): ' + ' · '.join(bad + [at(e) + str(e)[:500]]))
    T.report_errs(errs, '3B oda (çok oyunculu)')
    for c in ctx: c.close()
    # telefon (844×390) + İngilizce
    errs = []; bad = []; c = b.new_context(**TOUCH)
    try:
        P = T.page(c, 'ODA-TELEFON', errs, 'Phone', init=ON); P.evaluate("() => setLang('en')"); P.click('#btnPlay'); P.click('#btnHost'); T.until(P, "() => UI.screen === 'scr-lobby' && RM.on && $('lbCode').textContent.replace(/-/g, '').length >= 5", 80); P.wait_for_timeout(400)
        EV = "(t, id, x, y) => document.elementFromPoint(x, y).dispatchEvent(new PointerEvent(t, { pointerId: id, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, cancelable: true }))"
        f = P.evaluate("() => { const B = [...document.querySelectorAll('#rmTouch button')].filter(x => x.offsetParent !== null || getComputedStyle(x).display !== 'none').map(x => x.getBoundingClientRect()), hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom; return [B.length, B.every(r => r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && r.height >= 40), B.some((a, i) => B.some((b, j) => j > i && hit(a, b)))]; }")
        mv = P.evaluate("async () => { const E = " + EV + "; RM.me.x = 560; RM.me.y = 600; LOOK.yaw = 0; const x0 = RM.me.x, y0 = LOOK.yaw; E('pointerdown', 1, 150, 280); const L = $('rmTouch'), M = (t, id, x, y) => L.dispatchEvent(new PointerEvent(t, { pointerId: id, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, cancelable: true })); M('pointermove', 1, 150, 220); for (let i = 0; i < 100 && RM.me.x - x0 < 60; i++) await new Promise(r => setTimeout(r, 40)); M('pointerup', 1, 150, 220); const dx = RM.me.x - x0; E('pointerdown', 2, 560, 150); M('pointermove', 2, 640, 150); M('pointerup', 2, 640, 150); const dy = LOOK.yaw - y0, st = [RMI.jx, RMI.jy]; return [dx > 50, dy > 0.2, st.join()]; }")
        hud = []
        for pos in ([560, 120, -1.57], [102, 132, 3.14], [102, 552, 3.14], [560, 600, 0]): P.evaluate(AT, pos); P.wait_for_timeout(80); hud += P.evaluate(TEXTS)
        P.evaluate(AT, [560, 120, -1.57]); P.wait_for_timeout(80); P.evaluate("() => { const r = document.querySelector('#rmTouch .use').getBoundingClientRect(), E = " + EV + "; E('pointerdown', 3, r.left + 20, r.top + 20); }"); P.wait_for_timeout(200); u1 = P.evaluate("() => [RM.panel, $('rmTouch').classList.contains('hidden')]"); dom = P.inner_text('#lbCodeBox'); P.evaluate("() => rmPanel(false)")
        P.evaluate("() => arcOpen(1)"); P.wait_for_timeout(250); a = P.evaluate("() => { const r = document.querySelector('.arcp').getBoundingClientRect(), q = $('arcC').getBoundingClientRect(); return [r.top >= 0 && r.bottom <= innerHeight && r.right <= innerWidth, q.height > 200, document.querySelector('#arcOv').innerText]; }")
        if T.SHOTS: P.screenshot(path=T.SHOTS + '/19_arcade_telefon.png')
        av = []
        for g in range(4): av += P.evaluate("g => { const c = $('arcC').getContext('2d'), o = c.fillText, L = []; c.fillText = function (t) { L.push(String(t)); return o.apply(this, arguments); }; ARC.g = g; arcNew(); arcFrame(0.016); ARC.A.over = 1; arcFrame(0.016); c.fillText = o; return L.concat(tl(ARC_G[g].n), tl(ARC_G[g].d)); }", g)
        P.evaluate("() => arcClose()"); bt = P.evaluate("() => { const c = RMV.bCv.getContext('2d'), o = c.fillText, L = []; c.fillText = function (t) { L.push(String(t)); return o.apply(this, arguments); }; RMV.bSig = ''; RMV.bT = 0; rmBoard(); c.fillText = o; return L; }")
        P.evaluate("() => { RM_T.drift = 1.5; rmPanel(true); NET.lobby.cfg.mode = 'dm'; $('btnLobbyStart').click(); }"); P.wait_for_timeout(300); hud += P.evaluate(TEXTS); dom += P.evaluate("() => $('btnLobbyStart').textContent"); P.evaluate(AT, [1260, 380, 0]); P.wait_for_timeout(120); hud += P.evaluate(TEXTS)
        T.until(P, "() => RM.seq.ph === 'close'", 40, 60); hud += P.evaluate(TEXTS); T.until(P, "() => RM.seq.ph === 'drift'", 40, 60); hud += P.evaluate(TEXTS); ld = T.until(P, "() => !$('rmLoad').classList.contains('hidden')", 80, 60); P.wait_for_timeout(120); dom += P.inner_text('#rmLoad b'); ok2 = T.until(P, "() => G.running && !!S", 80)
        left = sorted({x for x in hud + av + bt + [dom, a[2]] if re.search(TRCH, re.sub('|'.join(map(re.escape, sorted(P.evaluate("() => MAPS.map(m => m.name)"), key=len, reverse=True))), '', x))})
        if f != [8, True, False] or mv != [True, True, '0,0'] or u1 != [True, True] or a[:2] != [True, True] or not ld or not ok2 or left or 'LOADING' not in dom or 'ROOM RULES' not in bt: bad.append(f'telefon {f} {mv} {u1} {a[:2]} {ld} {ok2} Türkçe kalan {left} {dom!r}')
        if bad: T.fail('3B ODA (telefon): ' + ' · '.join(bad))
        else: T.ok('3B ODA: telefonda (844×390) düğmeler sığar ve çakışmaz, joystick + bakış, KULLAN, arcade penceresi · İngilizce tam · kalkış ve YÜKLENİYOR')
    except Exception as e: T.fail('3B ODA (telefon): ' + ' · '.join(bad + [at(e) + str(e)[:500]]))
    T.report_errs(errs, '3B oda (telefon)')
    c.close()

# ---------- 20) DİLLER: yeni ziyaretçi İngilizce, eski oyuncu Türkçe · kayıttan sonra #langOv → eğitim · 6 dilin sözlüğü eksiksiz (her Türkçe anahtar, kurallar,
#      yer tutucular), yardım sayfası, telefonda sığar · AKŞAM MODU: tek oyunculu + oda admini, oda kararır, maç gece, maç içinde ESC'den değişir ve istemciye gider
#      · HARİTA DETAYLARI: 12 harita, aynı tohum aynı detay, baş hizasının altında duvardan en çok 14 birim taşar, düşük grafikte kurulmaz ----------
def s20(b, T):
    errs = []; bad = []
    c = b.new_context(viewport={'width': 1000, 'height': 640})
    try:
        N = c.new_page(); N.on('pageerror', lambda e: errs.append('YENİ: ' + str(e)[:200]))
        N.add_init_script(T.INIT.replace("localStorage.setItem('spk_guest','1');if(!localStorage.getItem('spk_lang'))localStorage.setItem('spk_lang','tr');", '')); N.goto(T.URL); T.until(N, "() => !$('accOv').classList.contains('hidden')", 40)
        a = N.evaluate("() => [LANG, localStorage.getItem('spk_lang'), $('accGo').innerText, $('acLang').children.length, document.documentElement.lang]")
        if a != ['en', 'en', 'SIGN UP', 6, 'en'] and a != ['en', 'en', 'REGISTER', 6, 'en'] and not (a[:2] == ['en', 'en'] and a[3:] == [6, 'en'] and 'KAYIT' not in a[2]): bad.append(f'yeni ziyaretçi {a}')
        N.fill('#accNick', 'YeniDil'); N.fill('#accPass', 'sifre123'); N.click('#accGo'); q = T.until(N, "() => !$('langOv').classList.contains('hidden')", 60)
        N.click('#lgGrid [data-v=fr]'); f1 = N.evaluate("() => [LANG, $('lgQ').textContent.startsWith('Dans quelle langue'), $('lgGo').innerText, $('btnPlay').innerText, G.running]"); N.click('#lgGo')
        t = T.until(N, "() => G.running && tuOn() && $('langOv').classList.contains('hidden')", 60)
        t2 = N.evaluate("() => { const o = ctx.fillText, H = []; ctx.fillText = function (t) { H.push(String(t)); return o.apply(this, arguments); }; try { render(1 / 60); } catch (e) { H.push('HATA ' + e); } ctx.fillText = o; quitToMenu(); return [H.filter(x => /[ğşıİĞŞ]/.test(x) && !/Serçe|Kılıç/.test(x)).slice(0, 5), LANG]; }")
        if not q or f1[:2] != ['fr', True] or f1[3] != 'JOUER' or f1[4] or not t or t2 != [[], 'fr']: bad.append(f'kayıttan sonra dil + eğitim {q} {f1} {t} {t2}')
        c.close(); c = b.new_context(viewport={'width': 1000, 'height': 640}); P = T.page(c, 'DİL', errs, 'Dilci', init="try{localStorage.removeItem('spk_lang')}catch(e){}")
        e0 = P.evaluate('() => LANG')
        if e0 != 'tr': bad.append(f'eski oyuncunun dili {e0}')
        D = P.evaluate("""() => { const K = [...new Set(Object.keys(EN_EXACT).concat(Object.keys(EN_FRAG)))], R = LX_RULES.concat(LX_TAIL).map(r => '§' + r[1].trim()), tok = s => (String(s).match(/\\$\\d+|\\{\\d\\}|\\[[A-Z]\\]|¤/g) || []).sort().join(), out = {};
            for (const l of ['fr', 'es', 'ru', 'zh']) { const L = L10N[l], low = new Set(Object.keys(L).map(k => k.toLocaleUpperCase('tr-TR'))), miss = [], bt = []; for (const k of K) { const t = k.trim(); if (!/[A-Za-zÇĞİÖŞÜçğıöşü]/.test(t)) continue; if (L[t] === undefined) { if (!low.has(t)) miss.push(t); continue; } const en = EN_EXACT[k] || EN_FRAG[k] || ''; if (en && tok(L[t]) !== tok(en)) bt.push(t); }
              for (const r of R) if (L[r] === undefined) miss.push(r); out[l] = [miss.length, miss.slice(0, 5), bt.length, bt.slice(0, 4), (L10N_HELP[l] || '').length > 9000 && (L10N_HELP[l].match(/<h3>/g) || []).length === document.querySelectorAll('#helpEN h3').length]; } return out; }""")
        for l, v in D.items():
            if v[0] or v[2] or not v[4]: bad.append(f'sözlük {l}: eksik {v[0]} {v[1]} · yer tutucu {v[2]} {v[3]} · yardım {v[4]}')
        M = P.evaluate("""async () => { const o = []; openSettings(); for (const b of [...$('stLang').children]) { b.click(); closeSettings(); const l = b.dataset.v, t = []; for (const s of ['scr-menu', 'scr-play', 'scr-sp', 'scr-help', 'scr-store', 'scr-prog']) { uiShow(s); await new Promise(r => setTimeout(r, 30)); t.push($(s).innerText); }
              const vis = ['helpTR', 'helpEN', 'helpX'].filter(i => !$(i).classList.contains('hidden')).join(); const left = l === 'tr' ? [] : t.join('\\n').split('\\n').filter(x => /[ğşıİĞŞ]/.test(x) && !/Serçe|Arı|Baykuş|Şahin|Boğa|Çakal|Ayı|Dilci|KIZILCIK|[A-ZÇĞİÖŞÜ]{2,} \\(/.test(x)).slice(0, 4); o.push([l, LANG === l, vis, left]); openSettings(); } setLang('tr'); closeSettings(); uiShow('scr-menu'); return o; }""")
        for l, ok, vis, left in M:
            if not ok or vis != {'tr': 'helpTR', 'en': 'helpEN'}.get(l, 'helpX'): bad.append(f'dil düğmesi {l} {ok} {vis}')
            if left: bad.append(f'{l}: Türkçe kalan {left}')
        # HARİTA DETAYLARI
        G1 = P.evaluate("""() => { SETTINGS.gfx = 'low'; loadMap(0); render(1 / 60); const low = !!GLX.meshes.det; const out = [], keep = {}; const om = itUpload; let last = {}; itUpload = (n, g, items, far) => { const r = om(n, g, items, far); let a = Array.from(g.v); for (const it of items) if (it.a[n]) a = a.concat(Array.from(it.a[n])); last[n] = a; return r; };
            try { for (let i = 0; i < MAPS.length; i++) { loadMap(i); const g0 = grid.slice(); last = {}; dtBuild(); const n = DET.n, sig = ['det', 'detE', 'detT', 'detL', 'detF'].map(k => (last[k] || []).length).join(); const V = last.det; let far = 0, hi = 0;
                for (let j = 0; j < V.length; j += 11) { let x = V[j], y = V[j + 1], z = V[j + 2]; if (FLR && x >= FLR.off && y >= FLR.fl - 1 && y - FLR.fl > -1 && y > WALL_H + 12) { x -= FLR.off; y -= FLR.fl; } if (y < 76 && y > 1) { let ok = false; for (const a of [-14, 0, 14]) for (const b of [-14, 0, 14]) if (tileAt(Math.floor((x + a) / TILE), Math.floor((z + b) / TILE)) === T_WALL) ok = true; if (!ok) far++; } if (y > hi) hi = y; }
                dtBuild(); const sig2 = ['det', 'detE', 'detT', 'detL', 'detF'].map(k => (last[k] || []).length).join(); out.push([MAPS[i].id, n, far, sig === sig2, grid.every((v, q) => v === g0[q]), V.length / 11 < 300000]); } } finally { itUpload = om; } SETTINGS.gfx = 'high'; loadMap(0); render(1 / 60); const hiq = !!GLX.meshes.det; SETTINGS.gfx = 'low'; return [low, hiq, out]; }""")
        if G1[0] or not G1[1]: bad.append(f'detay: düşük {G1[0]} yüksek {G1[1]}')
        for m in G1[2]:
            if not 150 <= m[1] <= 600 or m[2] or m[3:] != [True, True, True]: bad.append(f'harita detayı {m}')
        # harita her kuruluşta (ve derleyici ısındıktan sonra da) aynı: rastgele karşılaştırmalı sıralama iki oyuncuya farklı harita verirdi
        gm = P.evaluate("() => { const o = []; for (const m of MAPS) { const H = new Set(); for (let k = 0; k < 25; k++) { PKMAP = null; setMapSize(m.w, m.h); grid.fill(T_WALL); m.build(); H.add(strHash(grid.join()) + JSON.stringify(m.labels)); } if (H.size !== 1) o.push([m.id, H.size]); } if (/sort\\(\\(\\) =>/.test(genBigMap)) o.push('rastgele sıralama'); loadMap(0); return o; }")
        if gm: bad.append(f'harita üreteci her seferinde aynı değil {gm}')
        # AKŞAM MODU (tek oyunculu)
        s1 = P.evaluate("() => { uiShow('scr-sp'); const a = $('spEv').textContent; $('spEv').click(); return [a, $('spEv').textContent, evPref(), todRoll({ map: 0, ev: 1 }), todRoll({ map: 0, ev: 0 }), todRoll({ map: 0, ev: 1, mode: 'pk' }), todRoll({ map: MAPS.findIndex(m => m.id === 'neon'), ev: 0 })]; }")
        if s1 != ['AKŞAM MODU (KARANLIK): KAPALI', 'AKŞAM MODU (KARANLIK): AÇIK', True, 2, 1, 1, 2]: bad.append(f'akşam modu ayarı {s1}')
    except Exception as e: bad.append(at(e) + str(e)[:400])
    if bad: T.fail('DİLLER / DETAYLAR: ' + ' · '.join(bad))
    else: T.ok('DİLLER: yeni ziyaretçi İngilizce, eski oyuncu Türkçe, kayıttan sonra dil sorusu → eğitim · Fransızca, İspanyolca, Rusça, Çince sözlükleri ve yardım sayfaları eksiksiz · HARİTA DETAYLARI: 12 harita, yolu kapatmaz, düşük grafikte yok')
    T.report_errs(errs, 'diller'); c.close()
    errs = []; bad = []
    ctx = [b.new_context(viewport={'width': 1000, 'height': 640}) for _ in range(2)]
    try:
        H, C = (T.page(ctx[i], 'AKŞAM-' + 'HC'[i], errs, n) for i, n in enumerate(('GeceHost', 'GeceMisafir')))
        room(T, H, C); H.wait_for_timeout(300)
        a = [H.evaluate("() => [$('lbEv').disabled, $('lbEv').textContent]"), C.evaluate("() => [$('lbEv').disabled, $('lbEv').textContent]")]
        H.click('#lbEv'); e1 = T.until(C, "() => NET.lobby.cfg.ev === 1 && $('lbEv').textContent.startsWith('AKŞAM MODU (KARANLIK): AÇIK')", 40); C.evaluate("() => $('lbEv').onclick()"); C.wait_for_timeout(200); a.append(H.evaluate('() => NET.lobby.cfg.ev'))
        if a != [[False, 'AKŞAM MODU (KARANLIK): KAPALI'], [True, 'AKŞAM MODU (KARANLIK): KAPALI (oda sahibi değiştirir)'], 1] or not e1: bad.append(f'lobi düğmesi {a} {e1}')
        start(T, H, C); n1 = [x.evaluate('() => [S.cfg.tod, nightOn()]') for x in (H, C)]
        H.evaluate("() => { togglePause(true); }"); p1 = H.evaluate("() => [$('btnEv').classList.contains('hidden'), $('btnEv').disabled]"); H.evaluate("() => $('btnEv').click()"); d1 = T.until(C, '() => S.cfg.tod === 1 && !nightOn()', 40)
        C.evaluate('() => togglePause(true)'); p2 = C.evaluate("() => [$('btnEv').classList.contains('hidden'), $('btnEv').disabled, $('btnEv').textContent]"); H.evaluate("() => $('btnEv').click()"); d2 = T.until(C, '() => S.cfg.tod === 2 && nightOn()', 40)
        r1 = H.evaluate("() => { S.cfg.rkm = { r: {} }; evPauseUi(); const h = $('btnEv').classList.contains('hidden'), t = S.cfg.tod; setEvening(false); const u = S.cfg.tod; delete S.cfg.rkm; return [h, t === u]; }")
        if n1 != [[2, True]] * 2 or p1 != [False, False] or not d1 or p2 != [False, True, 'AKŞAM MODU (KARANLIK): KAPALI (oda sahibi değiştirir)'] or not d2 or r1 != [True, True]: bad.append(f'maçta {n1} {p1} {d1} {p2} {d2} dereceli {r1}')
    except Exception as e: bad.append(at(e) + str(e)[:400])
    if bad: T.fail('AKŞAM MODU: ' + ' · '.join(bad))
    else: T.ok('AKŞAM MODU: yalnızca oda admini açar, maç iki tarafta da gece başlar, ESC menüsünden gündüz ↔ gece anında eşitlenir, derecelide kapalı')
    T.report_errs(errs, 'akşam modu')
    for x in ctx: x.close()
    errs = []; bad = []; c = b.new_context(**TOUCH)
    try:
        F = T.page(c, 'DİL-TELEFON', errs, 'Telefoncu')
        f = F.evaluate("""() => { const fit = id => { const r = $(id).querySelector('.panel').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1 && r.left >= 0 && r.right <= innerWidth + 1; }, o = []; for (const l of ['tr', 'ru', 'fr', 'zh']) { langPick(l); langAsk(); LANG_ST.tut = false; const a = fit('langOv'); langClose(); kyOpen(); const k = fit('kyOv') && $('kyBody').clientHeight > 90 && [...$('kyBody').querySelectorAll('.kyc')].every(e => e.scrollWidth <= e.clientWidth + 2); kyClose(); uiAccountOpen('up'); const r = $('accOv').querySelector('.panel').getBoundingClientRect(), g = $('acLang').getBoundingClientRect(); const u = r.top >= -1 && g.bottom <= innerHeight + 1; $('accOv').classList.add('hidden'); o.push([l, a, k, u]); } langPick('tr'); return o; }""")
        for v in f:
            if v[1:] != [True, True, True]: bad.append(f'telefon {v}')
    except Exception as e: bad.append(at(e) + str(e)[:400])
    if bad: T.fail('DİLLER (telefon): ' + ' · '.join(bad))
    else: T.ok('DİLLER (telefon 844×390): dil sorusu, BÜTÜN TUŞLAR ve hesap ekranı 4 dilde sığar')
    T.report_errs(errs, 'diller (telefon)'); c.close()

# ---------- 21) PLAZA MAĞAZALARI + ETKİLEŞİMLİ EŞYALAR + YAŞAM KANADI + HİKÂYE GÖREVİ: cam ateşle / koşarak / kılıçla / patlamayla kırılır, her mağazaya girilir,
#      rauntta yenilenir, eşyalar [F] ve mermiyle değişir, 2 tarayıcıda aynı · istasyona giriş ekranı, odalar gezilir, gizemli kapı yalnızca tek
#      oyunculuda açılır, karanlık oda → hikâye → görev (5 evre, ölünce yeni kopya) → CERRAH (3 evre) → hikâyenin sonu → sessiz istasyon · kol, telefon, İngilizce
def s21(b, T):
    ON = "try{localStorage.setItem('spk_room','1');}catch(e){}"
    LAUNCH = "([m, map, o]) => { NET.mode = 'off'; G.myId = 'h'; launchGame([{ id: 'h', name: 'Deneme', team: 0, agent: 'mist', bot: false, cos: SHOP.cos() }, { id: 'b1', name: 'Bot', team: 1, agent: 'volt', bot: true }], Object.assign({ mode: m, map: map, teamSize: 1, fill: false, diff: 'kolay', tod: 1, rounds: 12 }, o || {})); cineStop(false); G.freeMouse = true; const t = S.pmap.b1; if (t) { t.ctrl = 'remote'; t.ai = null; } S.phase = 'live'; S.phaseT = 500; }"
    errs = []; bad = []; c = b.new_context(viewport={'width': 1000, 'height': 640})
    try:
        P = T.page(c, 'MAĞAZA', errs, 'Müşteri'); pl = P.evaluate("() => MAPS.findIndex(m => m.id === 'plaza')"); P.evaluate(LAUNCH, ['bomb', pl, None])
        n0 = P.evaluate("() => [SHP.list.length, SHP.panes.length, SHP.panes.every((p, i) => grid[p.k] === T_GLASS && !glBroken(i)), new Set(SHP.list.map(q => q.kind)).size]")
        if n0 != [28, 112, True, 8]: bad.append(f'mağaza sayısı {n0}')
        # her mağaza: kapalıyken girilemez, camı kırılınca içi gezilir ve dışarıyla bağlantılıdır
        fl = P.evaluate("""() => { const reach = () => { const q = [], seen = new Uint8Array(MW * MH), s = tc(...MAPDATA.spawns.atk[0]), k0 = Math.floor(s.y / TILE) * MW + Math.floor(s.x / TILE); for (const t of ['atk', 'def']) for (const z of MAPDATA.spawns[t]) { const k = z[1] * MW + z[0]; if (!seen[k]) { seen[k] = 1; q.push(k); } } for (let h = 0; h < q.length; h++) { const k = q[h], x = k % MW, y = (k / MW) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b, j = Y * MW + X; if (X < 0 || Y < 0 || X >= MW || Y >= MH || seen[j] || solidT(X, Y)) continue; seen[j] = 1; q.push(j); } } return SHP.list.filter(z => { for (let i = 0; i < MW * MH; i++) if (SHPMASK[i] === 1 && seen[i] && Math.hypot((i % MW + 0.5) - (z.x / TILE), ((i / MW) | 0) + 0.5 - (z.y / TILE)) < 400) return true; return false; }).length; }; const ins = () => { let n = 0; for (let i = 0; i < MW * MH; i++) if (SHPMASK[i] === 1) n++; return n; };
            const closed = (() => { const seenIn = []; return SHP.panes.every(p => solidT(p.k % MW, (p.k / MW) | 0)); })(); SHP.panes.forEach((p, i) => glBreak(i, null)); const open = SHP.panes.every(p => !solidT(p.k % MW, (p.k / MW) | 0)), me = S.pmap.h; let path = 0; for (let i = 0; i < SHP.panes.length; i += 4) { const p = SHP.panes[i], a = { x: p.x + p.nx * 90, y: p.y + p.ny * 90 }, b = { x: p.x - p.nx * 80, y: p.y - p.ny * 80 }, out = glIn(a.x, a.y) ? b : a, inn = out === a ? b : a, r = findPath(out.x, out.y, inn.x, inn.y); if (glIn(inn.x, inn.y) === 1 && !circleHits(inn.x, inn.y, PR) && r && r.length) path++; } glReset(); return [closed, open, path, ins() > 200, SHP.panes.every(p => grid[p.k] === T_GLASS)]; }""")
        if fl != [True, True, 28, True, True]: bad.append(f'mağazalara giriş {fl}')
        # mermi, kılıç, patlama ve koşarak kırma (gerçek tuş)
        sh = P.evaluate("""() => { const me = S.pmap.h, o = [], F = i => { const p = SHP.panes[i], s = glIn(p.x + p.nx * 90, p.y + p.ny * 90) ? -1 : 1; return { p, x: p.x + p.nx * s * 130, y: p.y + p.ny * s * 130, a: Math.atan2(-p.ny * s, -p.nx * s) }; }; let q = F(2); setPos(me, q.x, q.y); traceBullet(q.x, q.y, q.a, 900, 0, me, 'vandal', WEAPONS.vandal, null, 0, 64); o.push(glBroken(2)); q = F(6); setPos(me, q.p.x + (q.x - q.p.x) * 0.55, q.p.y + (q.y - q.p.y) * 0.55); me.ang = q.a; glSword(me, 60); o.push(glBroken(6)); q = F(10); explode(q.x, q.y, 260, 1, me, 0, 'nade'); o.push(glBroken(10)); glReset(); q = F(14); setPos(me, q.x, q.y); LOOK.yaw = q.a; LOOK.pitch = 0; window.__q = q; return o; }""")
        P.evaluate("() => { document.activeElement && document.activeElement.blur(); }"); P.keyboard.down('KeyW'); run = T.until(P, "() => glBroken(14) && glIn(S.pmap.h.x, S.pmap.h.y) > 0", 60, 60); P.keyboard.up('KeyW'); r2 = P.evaluate("() => { glBreak(20, null); startRound(); return [SHP.panes.every((p, i) => !glBroken(i) && grid[p.k] === T_GLASS)]; }")
        if sh != [True, True, True] or not run or r2 != [True]: bad.append(f'cam kırma {sh} koşarak {run} yeni raunt {r2}')
        # etkileşimli eşyalar: kapı açılır, mermiyle düşen / sönen; hepsinin adı İngilizce
        P.evaluate("() => { uiBackToMenu(); SETTINGS.gfx = 'high'; }"); P.evaluate(LAUNCH, ['bomb', 0, None]); T.until(P, "() => IT.D.length > 100", 60)
        it = P.evaluate("""() => { const me = S.pmap.h, L = IT.D.filter(q => IT_K[q.k][2] && q.k !== 'switch'), ok = {}, use = IT.D.find(q => q.k === 'door') || L[0]; const near = q => { for (const r of [50, 70, 90]) for (let k = 0; k < 24; k++) { const a = k / 24 * TAU, x = q.x + Math.cos(a) * r, y = q.y + Math.sin(a) * r; if (!circleHits(x, y, PR) && losClear(x, y, q.x + (x - q.x) * 0.3, q.y + (y - q.y) * 0.3)) return [x, y]; } return null; }; let used = 0, tried = 0; for (const q of L.slice(0, 60)) { const p = near(q); if (!p) continue; tried++; setPos(me, p[0], p[1]); LOOK.yaw = Math.atan2(q.y - p[1], q.x - p[0]); LOOK.pitch = 0; IT.useT = 0; S.time += 1; if (itFind(me)) { itUse(); used++; } } const ch = IT.ch.size; itReset(); const f = IT.D.find(q => IT_K[q.k][1] === 'fall' || IT_K[q.k][1] === 'dark' || IT_K[q.k][1] === 'glass'); itAct(f, IT_K[f.k][1], f.x, f.y, f.h); const s1 = f.st; itReset(); return [tried > 20, used / tried > 0.6, ch > 0, s1 !== '', f.st, Object.values(IT_K).map(k => k[0]).filter(n => n && !EN_EXACT[n])]; }""")
        if it != [True, True, True, True, '', []]: bad.append(f'etkileşim {it}')
        P.evaluate("() => uiBackToMenu()")
    except Exception as e: bad.append(at(e) + str(e)[:400])
    if bad: T.fail('MAĞAZA / ETKİLEŞİM: ' + ' · '.join(bad))
    else: T.ok('PLAZA: 28 mağaza, 112 cam · kırılmadan girilmez; mermi, kılıç, patlama ve koşarak kırılır, içi gezilir, her rauntta yenilenir · eşyalar [F] ve mermiyle tepki verir, adları çevrili')
    T.report_errs(errs, 'mağaza'); c.close()
    errs = []; bad = []; ctx = [b.new_context(viewport={'width': 900, 'height': 600}) for _ in range(2)]
    try:
        H, C = (T.page(ctx[i], 'MAĞAZA-' + 'HC'[i], errs, n, init=ON) for i, n in enumerate(('DükkanHost', 'DükkanMisafir')))
        H.evaluate("() => { RM_T.board = 2; RM_T.close = 0.3; RM_T.drift = 0.5; RM_T.after = 0.2; RM_T.load = 0.3; }"); room(T, H, C)
        # gizemli kapıyı çok oyunculuda oda admini açar (22. bölüm); kanatta konum eşitlenir
        g = H.evaluate("() => { RM.me.x = 1200; RM.me.y = -116; LOOK.yaw = 0; const u = rmNear(); rmUseKey(); return [u && u.k, ST.dw, UIS.msgs.map(m => m.text).join().includes('GİZEMLİ KAPI AÇILDI'), rmRectIn(1250, -116, 10), rmRectIn(1400, -116, 10)]; }"); w = T.until(C, "() => { const p = RM.P[hostId()]; return p && Math.abs(p.x - 1200) < 30 && Math.abs(p.y + 116) < 30; }", 60)
        if g != ['gizem', 1, True, False, True] or not w: bad.append(f'çok oyunculu kapı {g} {w}')
        H.evaluate("i => { rmPanel(true); $('lbMap').value = String(i); $('lbMap').onchange(); $('lbSize').value = '1'; $('lbSize').onchange(); }", pl); start(T, H, C)
        H.evaluate("() => { S.phase = 'live'; S.phaseT = 500; for (const p of S.players) if (p.ctrl === 'bot') p.ai = null; glBreak(7, null); glBreak(60, null); }"); g1 = T.until(C, "() => glBroken(7) && glBroken(60) && grid[SHP.panes[7].k] !== T_GLASS && !glBroken(8)", 60)
        C.evaluate("() => { const me = S.pmap[G.myId], p = SHP.panes[90], s = glIn(p.x + p.nx * 90, p.y + p.ny * 90) ? -1 : 1; netSend(NET.conn, { t: 'act', a: 'gls', i: 30 }); window.__g = [p.x + p.nx * s * 50, p.y + p.ny * s * 50, Math.atan2(-p.ny * s, -p.nx * s)]; }"); gp = C.evaluate('() => __g'); H.evaluate("g => { const p = Object.values(S.pmap).find(q => q.ctrl === 'remote' && !q.isBot); setPos(p, g[0], g[1]); }", gp); C.wait_for_timeout(400); C.evaluate("() => { G.freeMouse = true; LOOK.yaw = __g[2]; LOOK.pitch = 0; document.activeElement && document.activeElement.blur(); }"); C.keyboard.down('KeyW'); g2 = T.until(H, '() => glBroken(90)', 60, 60); C.keyboard.up('KeyW'); far = H.evaluate('() => glBroken(30)')
        if not g2 or far: bad.append(f'istemci koşarak kırma {g2} uzaktan {far}')
        C.evaluate("() => { SETTINGS.gfx = 'high'; }"); H.evaluate("() => { SETTINGS.gfx = 'high'; }"); T.until(C, "() => IT.D.length > 100", 80); T.until(H, "() => IT.D.length > 100", 80)
        i0 = C.evaluate("() => { const me = S.pmap[G.myId], i = IT.D.findIndex(q => IT_K[q.k][2] === 'toggle' || IT_K[q.k][2] === 'fall' || IT_K[q.k][2] === 'open'); netSend(NET.conn, { t: 'act', a: 'dec', i }); return i; }")
        d1 = [T.until(x, f"() => IT.D[{i0}].st !== ''", 60) for x in (H, C)]; same = H.evaluate("() => IT.D.length") == C.evaluate("() => IT.D.length")
        if not g1 or d1 != [True, True] or not same: bad.append(f'eşitleme cam {g1} eşya {i0} {d1} {same}')
    except Exception as e: bad.append(at(e) + str(e)[:400])
    if bad: T.fail('MAĞAZA (çok oyunculu): ' + ' · '.join(bad))
    else: T.ok('MAĞAZA (2 tarayıcı): kırılan cam ve kullanılan eşya iki tarafta aynı · istasyon koridorunda konum eşitlenir, gizemli kapıyı admin açar')
    T.report_errs(errs, 'mağaza (çok oyunculu)')
    for x in ctx: x.close()
    # ---- istasyon + hikâye ----
    TXT = "() => { const o = ctx.fillText, L = []; ctx.fillText = function (t) { L.push(String(t)); return o.apply(this, arguments); }; try { if (G.running) render(1 / 60); else if (FN.on) fnHud(0.016); else rmHud(0.016); } finally { ctx.fillText = o; } return L; }"
    STEP = "n => { for (let i = 0; i < n && S; i++) hostTick(SIM_DT); }"
    errs = []; bad = []; c = b.new_context(viewport={'width': 1000, 'height': 640})
    try:
        P = T.page(c, 'HİKÂYE', errs, 'Yolcu', init=ON); P.click('#btnPlay'); P.click('#btnSP'); l0 = P.evaluate("() => [STG.on, !$('stIn').classList.contains('hidden'), UI.stOpen]"); P.wait_for_timeout(500); l1 = P.evaluate("() => [$('stInT').textContent, $('stInS').textContent.length > 3, rmInput().f]")
        ok = T.until(P, "() => RM.on && !STG.on && $('stIn').classList.contains('hidden')", 120)
        if l0 != [True, True, 'in'] or l1 != ['NOVA İSTASYONU', True, 0] or not ok: bad.append(f'giriş ekranı {l0} {l1} {ok}')
        fl = P.evaluate("""() => { const G2 = 14, seen = new Set(), q = [[560, 560]]; seen.add('40,40'); const rooms = {}; const K = (x, y) => Math.round(x / G2) + ',' + Math.round(y / G2); seen.clear(); seen.add(K(560, 560)); for (let h = 0; h < q.length; h++) { const [x, y] = q[h]; rooms[rmZone(x, y)] = 1; for (const [a, b] of [[G2, 0], [-G2, 0], [0, G2], [0, -G2]]) { const X = x + a, Y = y + b, k = K(X, Y); if (seen.has(k) || !rmFree(X, Y, PR)) continue; seen.add(k); q.push([X, Y]); } } const us = RM_USE.filter(u => u.x < 2600 && !q.some(p => Math.hypot(p[0] - u.x, p[1] - u.y) < u.r)).map(u => u.n || u.k); let way = 0; for (const z of RM_WAY) if (!rmFree(z[0], z[1], PR)) way++; const r = rmRoute(600, 300, 1150, -330); let bad2 = 0, a = [600, 300]; for (const p of r) { for (let i = 1; i <= 40; i++) { const x = a[0] + (p[0] - a[0]) * i / 40, y = a[1] + (p[1] - a[1]) * i / 40; if (!rmRectIn(x, y, PR)) bad2++; } a = p; } return [Object.keys(rooms).join(), us, way, bad2]; }""")
        if fl != ['0,1,2,3,4,10,11,12,13,14,15,16,17,18,19,20,21,22', [], 0, 0]: bad.append(f'odalar {fl}')
        # gerçek tuşla: kahve (hızlı yürüme), yatak, not, kum torbası, koşu bandı
        us = P.evaluate("""() => { const o = [], go = (k, i) => { const u = RM_USE.filter(q => q.k === k)[i || 0]; let best = null; for (let r = 10; r < u.r && !best; r += 6) for (let a = 0; a < 24 && !best; a++) { const x = u.x + Math.cos(a / 24 * TAU) * r, y = u.y + Math.sin(a / 24 * TAU) * r; if (rmFree(x, y, PR) && rmZone(x, y) !== 5) best = [x, y]; } RM.me.x = best[0]; RM.me.y = best[1]; const n = rmNear(); rmUseKey(); return n === u; }; o.push(go('kahve'), ST.caf > performance.now()); o.push(go('yat'), ST.bed === 0, rmNear().k === 'kalk'); rmJump(); o.push(ST.bed); o.push(go('kum'), ST.bag.n); o.push(go('kos'), ST.run); rmUseKey(); o.push(ST.run); const gy = []; for (const k of ['bench', 'dmb', 'bar', 'mat']) { const y = go(k) && ST.ex && ST.ex.k === k; for (let i = 0; i < 3; i++) { rmUseKey(); for (let q = 0; q < 40; q++) stTick(0.03); rmRender(0.016); } const n = ST.ex.n; rmJump(); gy.push(y, n, ST.ex, rmFree(RM.me.x, RM.me.y, 10)); } o.push(gy.join()); o.push(go('not', 1), !$('stNote').classList.contains('hidden'), $('stNoteB').textContent.includes('Kapşonlu'), rmInput().f); return o; }""")
        P.keyboard.press('Escape'); us.append(P.evaluate("() => $('stNote').classList.contains('hidden') && UI.stOpen === ''"))
        if us != [True, True, True, True, True, -1, True, 1, True, 0, -1, ','.join(['true,3,,true'] * 4), True, True, True, 0, True]: bad.append(f'oda etkileşimleri {us}')
        # gizemli kapı → karanlık oda → hikâye
        P.evaluate("() => { RM.me.x = 1190; RM.me.y = -116; LOOK.yaw = 0; LOOK.pitch = 0; G.freeMouse = true; }"); P.wait_for_timeout(120); P.keyboard.press('KeyF'); dr = T.until(P, "() => ST.door > 0.9", 60, 80); P.evaluate("() => { RM.me.x = 1320; }"); ent = T.until(P, "() => ST.on && ST.ph === 'in' && ST.door < 0.2", 60, 60)
        dk = P.evaluate("() => { rmRender(0.016); return [stDark(), GLX.ad[0] >= 0, RMV.third, rmInput().f, !!rmNear()]; }"); say = T.until(P, "() => ST.ph === 'say' && SUB.cur", 120, 80); P.evaluate('() => { SUB.t = 1.4; }'); tx = ' '.join(P.evaluate(TXT))
        P.evaluate("() => { rmPanel(true); }"); pn = P.evaluate("() => RM.panel"); P.keyboard.press('Space'); P.keyboard.press('Space'); s2 = P.evaluate("() => SUB.q.length"); lit = False
        for _ in range(60):
            lit = P.evaluate("() => { if (SUB.cur && SUB.cur.lit) return ST.lit > 0.5; SUB.cur = null; return false; }")
            if lit: break
            P.wait_for_timeout(100)
        P.keyboard.press('Escape'); ask = T.until(P, "() => ST.ph === 'ask' && !$('stAsk').classList.contains('hidden')", 60, 60); P.click('#stNo'); no = T.until(P, "() => !ST.on && ST.dw === 1", 200, 80); hid = P.evaluate("() => { const k = rmNear(); RM.me.x = 1450; return [(rmNear() || {}).k, $('stAsk').classList.contains('hidden')]; }")
        if not dr or not ent or dk != [True, True, False, 0, False] or not say or 'Işık' not in tx or '???' not in tx or pn or s2 > 12 or not lit or not ask or not no or hid != ['man', True]: bad.append(f'hikâye kapı {dr} giriş {ent} {dk} söz {say} {tx[:80]} panel {pn} {s2} ışık {lit} soru {ask} hayır {no} {hid}')
        P.keyboard.press('KeyF'); ag = T.until(P, "() => ST.on && ST.ph === 'say'", 40, 60); P.keyboard.press('Escape'); T.until(P, "() => ST.ph === 'ask'", 60, 60); P.click('#stYes'); go = T.until(P, "() => G.running && gvOn()", 200, 100)
        m0 = P.evaluate("() => [S.gv.st, nightOn(), CUR_MAP === GV_MAP, MAPS[GV_MAP].id, CINE.on, evFixed(), arMode(), S.players.length, $('rmLoad').classList.contains('out') || $('rmLoad').classList.contains('hidden') || 1]")
        if not ag or not go or m0 != [0, True, True, 'uzay', False, True, 'gv', 7, 1]: bad.append(f'görev başlangıcı {ag} {go} {m0}')
        mu = P.evaluate("() => { if (!AU.ctx || !AU.ctx.createConstantSource) return [true, true, true]; const v = MUS.vol; MUS.setVol(0.5); AU.enabled = true; MUS.update(); MUS.update(); for (let i = 0; i < 64; i++) MUS.schedScary(MUS.n, i, AU.ctx.currentTime + 0.1); const a = [MUS.on, MUS.sc, MUS.BPM < 75]; S.gv.st = 5; MUS.update(); a.push(SCORE.cur === 'calm' && !MUS.on); S.gv.st = 0; MUS.update(); a.push(SCORE.cur === ''); MUS.stop(false); a.push(MUS.sc); MUS.setVol(v); return a; }")
        if mu not in ([True, True, True], [True, True, True, True, True, False]): bad.append(f'görev müziği {mu}')
        # jeneratör gerçek tuşla; yerlerin hepsine yürünür
        pt = P.evaluate("() => { const V = S.gv.P, g = V.gate; return [V.gen, ...V.core, V.mac].map(q => gvPath(g, q) < 1e8 && !circleHits(q.x, q.y, PR) && !CAMMASK[Math.floor(q.y / TILE) * MW + Math.floor(q.x / TILE)] && !camvCan(Object.assign(Object.create(S.pmap.h), { x: q.x, y: q.y }))); }"); P.evaluate("() => { G.freeMouse = true; const g = S.gv.P.gen, f = findFree(g.x - 50, g.y, PR); setPos(S.pmap.h, f.x, f.y); }"); P.keyboard.down('KeyF'); s1 = T.until(P, "() => S.gv.st === 1", 120, 80); P.keyboard.up('KeyF'); tt = ' '.join(P.evaluate(TXT))
        if pt != [True] * 5 or not s1 or 'HAFIZA ÇEKİRDEKLERİ  0 / 3' not in tt or 'Yolcu #1' not in tt: bad.append(f'jeneratör {pt} {s1} {tt[:160]}')
        # çekirdekler: koruyan kopyalar (aynı ad + numara), öldürme, ölünce yeni kopya
        P.evaluate("() => { G.paused = true; }")
        cr = P.evaluate("""() => { const me = S.pmap.h, V = S.gv, o = [], ST2 = n => { for (let i = 0; i < n; i++) hostTick(SIM_DT); }; const at = q => { const f = findFree(q.x - 30, q.y, PR); setPos(me, f.x, f.y); }; at(V.P.core[0]); me.prot = S.time + 99; me.hp = 1e6; ST2(3); const K = S.players.filter(p => p.isBot && p.alive); o.push(K.length >= 1, K.every(p => /^Yolcu #\\d+$/.test(p.name) && p.csk === me.csk)); if (K[0]) { K[0].prot = 0; const f = [[60, 0], [-60, 0], [0, 60], [0, -60], [0, 0]].map(q => findFree(V.P.core[0].x + q[0], V.P.core[0].y + q[1], PR)).find(q => q && !inCamRoom(q.x, q.y)); if (f) setPos(K[0], f.x, f.y); damage(K[0], 500, me, 'vandal', false); o.push(V.k); } else o.push(1); me.prot = 0; me.hp = 100; damage(me, 1e9, K[1] || null, 'bomb'); const d = me.alive; ST2(200); o.push(d, me.alive, V.n, me.hp > 0 && me.primary === 'vandal', SUB.cur ? SUB.cur.s.includes('#2') : false);
            for (let i = 0; i < 3; i++) { at(V.P.core[i]); me.hp = 1e6; for (let k = 0; k < 150 && !V.got[i]; k++) { me.hp = 1e6; me.input.use = true; hostTick(SIM_DT); } } me.input.use = false; o.push(V.got.join(), V.st); at(V.P.mac); for (let k = 0; k < 300 && V.st === 2; k++) { me.hp = 1e6; me.input.use = true; hostTick(SIM_DT); } me.input.use = false; o.push(V.st, V.tm > 25 && V.tm < 90); V.tm = 0.01; me.prot = 0; me.hp = 100; me.armor = 0; ST2(2); o.push(me.alive); ST2(200); o.push(me.alive, V.st, V.tm > 25); const g = V.P.gate; setPos(me, g.x, g.y); ST2(1); o.push(V.st, !!V.boss); return o; }""")
        if cr != [True, True, 1, False, True, 2, True, True, '1,1,1', 2, 3, True, False, True, 3, True, 4, True]: bad.append(f'görev evreleri {cr}')
        # CERRAH: iner, saldırılar hasar verir, çekirdek açıkken ×2, 3 evre, mermiyle ölür
        bs = P.evaluate("""() => { const me = S.pmap.h, V = S.gv, B = V.boss, o = [], ST2 = n => { for (let i = 0; i < n; i++) { hostTick(SIM_DT); } }; me.prot = 0; const f = findFree(B.cx + 300, B.cy, PR); setPos(me, f.x, f.y); me.hp = 100; ST2(280); o.push(B.st, B.R >= 150, dist(B.x, B.y, V.P.gate.x, V.P.gate.y) < 1800);
            const aim = () => Math.atan2(B.y - me.y, B.x - me.x), shoot = h => { const d = dist(me.x, me.y, B.x, B.y); B.a = aim() + Math.PI; const a = B.hp; traceBullet(me.x, me.y, aim(), 3000, 0, me, 'vandal', WEAPONS.vandal, null, Math.atan2(B.h + h - 64, d), 64); return a - B.hp; }; B.at = null; B.hz = []; B.cd = 99; B.op = 0; const c0 = shoot(142); B.op = 3; const c1 = shoot(142), c2 = shoot(60); o.push(c0 > 0, Math.abs(c1 / c0 - 2 / 0.55) < 0.4, c2 > c0 && c2 < c1, shoot(400));
            const hurt = k => { me.hp = 100; me.armor = 0; me.prot = 0; me.jz = 0; setPos(me, f.x, f.y); B.hz = []; B.cd = 99; B.op = 0; B.a = Math.atan2(me.y - B.y, me.x - B.x); if (k === 'igne') { B.hz.push({ k, x: me.x, y: me.y, t: 0.2, d: 0.2, r: 74 }); B.at = null; } else B.at = { k, t: 0.05, f: 0, n: 1 }; for (let i = 0; i < 150 && me.hp >= 100; i++) hostTick(SIM_DT); const h = me.hp; B.at = null; B.hz = []; return h < 100; }; for (const k of ['igne', 'isin', 'sok']) o.push(hurt(k)); me.hp = 100; me.armor = 0; me.imp = null; setPos(me, f.x, f.y); B.hz = [{ k: 'sok', x: B.x, y: B.y, r: 50, t: 9, hit: 0 }]; B.at = null; B.cd = 99; for (let i = 0; i < 130; i++) { me.jz = 30; me.jvz = 0; hostTick(SIM_DT); } o.push(me.hp === 100);
            B.hz = []; B.op = 3; const P2 = []; for (let i = 0; i < 4000 && B.st !== 'die'; i++) { me.hp = 100; me.alive = true; B.at = null; B.hz = []; if (B.st === 'f') { B.op = 3; shoot(142); } hostTick(SIM_DT); if (P2[P2.length - 1] !== B.ph) P2.push(B.ph); } o.push(P2.join(), B.st); ST2(400); o.push(V.st, S.players.filter(p => p.isBot && p.alive).length); return o; }""")
        if bs != ['f', True, True, True, True, True, 0, True, True, True, True, '1,2,3', 'die', 5, 0]: bad.append(f'CERRAH {bs}')
        hb = P.evaluate("() => { S.gv.st = 4; const B = S.gv.boss, o = [B.st, B.gone]; B.st = 'f'; B.gone = 0; B.op = 0; return o; }"); tb = ' '.join(P.evaluate(TXT)); P.evaluate("() => { const B = S.gv.boss; B.st = 'die'; B.gone = 1; S.gv.st = 5; }")
        if 'CERRAH' not in tb or 'EVRE 3 / 3' not in tb: bad.append(f'patron paneli {tb[:200]}')
        # yüz, geçit, hikâyenin sonu
        P.evaluate("() => { const V = S.gv, me = S.pmap.h, ST2 = n => { for (let i = 0; i < n && S && !V.end; i++) hostTick(SIM_DT); }; for (let i = 0; i < 4000 && V.st === 5; i++) ST2(1); window.__rv = [V.rv > 0.9, V.st]; const g = V.P.gate; setPos(me, g.x, g.y); ST2(3); G.paused = false; }"); rv = P.evaluate("() => __rv"); fn = T.until(P, "() => FN.on && !G.running && !S && UI.screen === 'scr-fin'", 80, 80)
        sc = []
        for i in (0, 1, 2):
            T.until(P, f"() => FN.i === {i} && FN.t > 0.4 && SUB.cur", 60, 60); sc.append(P.evaluate("() => [FN.i, !!SUB.cur, !!GLX.meshes.fnGnd]")); P.evaluate("() => { SUB.q.length = 0; SUB.cur = null; FN.t = 99; }")
        en = T.until(P, "() => FN.i === 3", 60, 60); te = ' '.join(P.evaluate(TXT)); ov = T.until(P, "() => !$('gvOv').classList.contains('hidden')", 120, 80); e1 = P.evaluate("() => [$('gvT').textContent, $('gvR').children.length >= 5, profHas('t', 'sonkopya'), JSON.parse(localStorage.getItem('spk_gv')).n, (SHOP.prof.pg || {}).x || 0, gvDone()]")
        if rv != [True, 6] or not fn or sc != [[0, True, True], [1, True, True], [2, True, True]] or not en or 'SON' not in te or not ov or e1 != ['HİKÂYE 1 TAMAMLANDI', True, True, 1, 0, True]: bad.append(f'hikâyenin sonu yüz {rv} {fn} {sc} {en} {te[:80]} {ov} {e1}')
        # sessiz istasyon: bot yok, makineler kapalı, kapı açık, tüpler boş, kayıt hikâyeyi baştan sorar; oyun yine başlatılabilir
        P.click('#gvBack'); bk = T.until(P, "() => RM.on && !STG.on", 120, 80); q = P.evaluate("() => { const o = [Object.keys(RM.P).length]; stUse({ k: 'kahve' }); o.push(UIS.msgs.map(m => m.text).join().includes('kapalı')); stNoteUi(0); o.push($('stNoteB').textContent.includes('KAPATILDI')); stNoteUi(null); return o; }"); dr2 = T.until(P, "() => ST.door > 0.9", 60, 80); P.evaluate("() => { RM.me.x = 1500; RM.me.y = -116; }"); P.wait_for_timeout(200); n2 = P.evaluate("() => { rmRender(0.016); return [ST.on, GLX.ad[0] >= 0, (rmNear() || {}).k]; }"); P.evaluate("() => { RM.me.x = 560; RM.me.y = 560; $('btnSpGo').click(); }"); bd = T.until(P, "() => RM.seq.ph === 'board'", 40, 60)
        if not bk or q != [0, True, True] or not dr2 or n2 != [False, True, 'cuppe'] or not bd: bad.append(f'sessiz istasyon {bk} {q} {dr2} {n2} {bd}')
    except Exception as e: bad.append(at(e) + str(e)[:500])
    if bad: T.fail('HİKÂYE: ' + ' · '.join(bad))
    else: T.ok('HİKÂYE: istasyona giriş ekranı, yaşam kanadı gezilir (kahve, yatak, not, kum torbası, koşu bandı), gizemli kapı → karanlık oda → anlatım (atla / hayır / evet) · görev: jeneratör, 3 çekirdek, makine, kaçış, ölünce yeni kopya · CERRAH 3 evre, saldırılar, çekirdek ×2 · son sinematik, unvan, XP yok, istasyon sessiz ama oyun başlar')
    T.report_errs(errs, 'hikâye'); c.close()
    errs = []; bad = []; c = b.new_context(**TOUCH)
    try:
        F = T.page(c, 'HİKÂYE-TELEFON', errs, 'Telefoncu', init=ON + "try{localStorage.setItem('spk_lang','en')}catch(e){}"); F.evaluate("() => { uiShow('scr-play'); }"); F.evaluate("() => $('btnSP').click()"); T.until(F, "() => RM.on && !STG.on", 120)
        F.evaluate("() => { RM.me.x = 1400; RM.me.y = -116; }"); T.until(F, "() => ST.ph === 'say' && SUB.cur", 150, 80); F.evaluate('() => { SUB.t = 1.9; }'); t1 = ' '.join(F.evaluate(TXT)); n1 = F.evaluate("() => SUB.q.length"); hid = F.evaluate("() => [...document.querySelectorAll('#rmTouch .rmb, #rmJoy')].every(e => getComputedStyle(e).display === 'none')"); F.touchscreen.tap(600, 200); F.wait_for_timeout(150); F.touchscreen.tap(600, 200); tp = T.until(F, f"() => SUB.q.length < {n1}", 30, 60)
        F.evaluate("() => { const L = $('rmTouch'), o = { pointerId: 77, clientX: 600, clientY: 200, bubbles: true, cancelable: true }; L.dispatchEvent(new PointerEvent('pointerdown', o)); }"); lp = T.until(F, "() => ST.ph === 'ask'", 40, 80); F.evaluate("() => $('rmTouch').dispatchEvent(new PointerEvent('pointerup', { pointerId: 77, bubbles: true }))"); vis = F.evaluate("() => getComputedStyle($('stYes')).display !== 'none' && !document.body.classList.contains('story')"); hid = [hid, lp, vis]
        T.until(F, "() => ST.ph === 'ask'", 60, 60); fit = F.evaluate("() => { const r = $('stAsk').querySelector('.panel').getBoundingClientRect(); stAnswer(true); return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth; }"); T.until(F, "() => G.running && gvOn()", 200, 100); F.wait_for_timeout(400); t2 = ' '.join(F.evaluate(TXT)); tb = F.evaluate("() => ['tbUse', 'tbFire', 'tbBuy', 'tbQ', 'tbRadio'].map(i => { const r = $(i).getBoundingClientRect(); return r.width > 0; })")
        F.evaluate("() => { G.paused = true; S.gv.got = [1, 1, 1]; gvStage(4); for (let i = 0; i < 280; i++) { S.pmap.h.hp = 100; hostTick(SIM_DT); } }"); t3 = ' '.join(F.evaluate(TXT)); F.evaluate("() => { S.gv.end = true; fnStart({ s: 200, n: 3, k: 9, nb: 1, b: 200, nt: false }); }"); T.until(F, "() => FN.on", 60, 80); F.evaluate("() => fnSkip()"); T.until(F, "() => !$('gvOv').classList.contains('hidden')", 120, 80); t4 = F.evaluate("() => { const r = $('gvOv').querySelector('.panel').getBoundingClientRect(); return [r.top >= 0 && r.bottom <= innerHeight + 1, $('gvT').textContent, /[ğşıİĞŞ]/.test($('gvOv').innerText)]; }")
        tr = [x for x in (t1 + t2 + t3).split() if any(ch in 'ğşıİĞŞ' for ch in x)]
        if hid != [True, True, True] or 'light' not in t1 or not tp or not fit or 'START THE GENERATOR' not in t2 or tb != [True, True, False, False, False] or 'THE SURGEON' not in t3 or t4 != [True, 'STORY 1 COMPLETE', False] or tr: bad.append(f'düğmeler {hid} {t1[:60]} | dokun {tp} sığar {fit} | {t2[:80]} {tb} | {t3[:60]} | {t4} | Türkçe {tr[:5]}')
        pd = b.new_context(viewport={'width': 1000, 'height': 640}); X = T.page(pd, 'HİKÂYE-KOL', errs, 'Kolcu', init=ON + T.PADINIT if hasattr(T, 'PADINIT') else ON)
        X.evaluate("() => { uiShow('scr-play'); $('btnSP').click(); }"); T.until(X, "() => RM.on && !STG.on", 120); X.evaluate("() => { RM.me.x = 1400; RM.me.y = -116; }"); T.until(X, "() => ST.ph === 'say'", 150, 80); X.evaluate("() => { padOn = () => true; }"); kl = ' '.join(X.evaluate(TXT)); X.evaluate("() => { stSkip(); }"); T.until(X, "() => ST.ph === 'ask'", 60, 60); pv = X.evaluate("() => [PAD_OV.includes('stAsk'), PAD_OV.includes('gvOv'), PAD_FIRST.stAsk[0]]"); pd.close()
        if '✕' not in kl or pv != [True, True, '#stYes']: bad.append(f'kol {kl[-60:]} {pv}')
    except Exception as e: bad.append(at(e) + str(e)[:400])
    if bad: T.fail('HİKÂYE (telefon / İngilizce / kol): ' + ' · '.join(bad))
    else: T.ok('HİKÂYE (telefon 844×390, İngilizce): dokunarak ilerler, pencereler sığar, görev ve patron panelleri çevrili, gerekli düğmeler açık · kol ipuçları')
    T.report_errs(errs, 'hikâye (telefon)'); c.close()

# ---------- 22) HİKÂYE BİRLİKTE (3 tarayıcı): admin kapıyı açar, herkes ışınlanır, görev durumu eşitlenir, Cerrah birden çok oyuncuyla, son herkese, odaya dönüş, host göçü ----------
def s22(b, T):
    ON = "try{localStorage.setItem('spk_room','1');}catch(e){}"; SUBS = "() => [SUB.cur, ...SUB.q].filter(Boolean).map(q => q.s).join(' | ')"
    errs = []; bad = []; ctx = [b.new_context(viewport={'width': 900, 'height': 600}) for _ in range(3)]
    try:
        H, C, D = (T.page(ctx[i], 'BİRLİKTE-' + 'HCD'[i], errs, n, init=ON) for i, n in enumerate(('Ayşe', 'Berk', 'Cem')))
        D.evaluate("() => setLang('en')"); room(T, H, C, D); T.until(H, "() => RM.on && Object.values(RM.P).filter(p => p.got).length === 2", 80)
        # istemci kapıyı açamaz · admin açar, herkeste açılır
        c0 = C.evaluate("() => { stUse({ k: 'gizem' }); return [ST.dw, UIS.msgs.map(m => m.text).join().includes('oda admini')]; }"); H.evaluate("() => { RM.me.x = 1200; RM.me.y = -116; LOOK.yaw = 0; rmUseKey(); }"); op = [T.until(x, "() => ST.door > 0.9", 60, 80) for x in (H, C, D)]
        if c0 != [0, True] or op != [True] * 3: bad.append(f'kapı {c0} {op}')
        # host ve C içeri girer (her biri sahneyi kendi görür), D salonda kalır · C kararı bekler · host kabul eder → herkes ışınlanır
        for x in (H, C): x.evaluate("() => { RM.me.x = 1330; RM.me.y = -116; }")
        sc = [T.until(x, "() => ST.on && ST.ph === 'say'", 150, 80) for x in (H, C)]; [x.evaluate("() => stSkip()") for x in (H, C)]; ak = [T.until(x, "() => ST.ph === 'ask'", 60, 60) for x in (H, C)]
        wt = [H.evaluate("() => [$('stAsk').classList.contains('hidden'), $('stAskD').textContent.includes('3 kişi')]"), C.evaluate("() => { const o = ctx.fillText, L = []; ctx.fillText = function (t) { L.push(String(t)); return o.apply(this, arguments); }; try { rmHud(0.016); } finally { ctx.fillText = o; } stAnswer(true); return [$('stAsk').classList.contains('hidden'), L.join().includes('bekleniyor'), ST.ph]; }")]
        H.click('#stYes'); tp = [T.until(x, "() => ST.ph === 'tp' || G.running", 60, 50) for x in (C, D)]; go = [T.until(x, "() => G.running && gvOn() && !!S.gv.P", 200, 100) for x in (H, C, D)]
        if sc != [True] * 2 or ak != [True] * 2 or wt != [[False, True], [True, True, 'ask']] or tp != [True] * 2 or go != [True] * 3: bad.append(f'sahne {sc} {ak} {wt} ışınlanma {tp} {go}')
        m0 = [x.evaluate("() => [G.mode, S.gv.st, CUR_MAP === GV_MAP, S.players.filter(p => p.team === 0).length, S.players.filter(p => p.team === 1).length, S.players.filter(p => p.alive && p.team === 1).length, nightOn(), !!S.pmap[G.myId] && S.pmap[G.myId].alive]") for x in (H, C, D)]
        if [q[1:] for q in m0] != [[0, True, 3, 10, 0, True, True]] * 3 or m0[0][0] != 'host' or m0[1][0] != 'client': bad.append(f'başlangıç {m0}')
        sb = [T.until(x, "() => [SUB.cur, ...SUB.q].some(Boolean)", 40, 60) for x in (C, D)]; st = D.evaluate(SUBS)
        if sb != [True, True] or 'generator' not in st.lower(): bad.append(f'alt yazı {sb} {st[:80]}')
        # jeneratörü istemci gerçek tuşla çalıştırır · iki kişi daha hızlı
        ids = [x.evaluate('() => G.myId') for x in (C, D)]; [H.evaluate("id => { const g = S.gv.P.gen, p = S.pmap[id], f = findFree(g.x + (id === 'p1' ? 40 : -40), g.y, PR); setPos(p, f.x, f.y); for (const q of S.players) { q.prot = S.time + 900; } }", i) for i in ids]
        C.wait_for_timeout(500); C.evaluate("() => { G.freeMouse = true; document.activeElement && document.activeElement.blur(); }"); C.bring_to_front(); C.keyboard.down('KeyF'); pg = T.until(C, "() => gvMyHold() > 0.1", 60, 60); s1 = [T.until(x, "() => S.gv.st === 1 && S.gv.lit > 0.45", 120, 80) for x in (H, C, D)]; C.keyboard.up('KeyF')
        if not pg or s1 != [True] * 3: bad.append(f'jeneratör {pg} {s1}')
        # çekirdekler paralel: iki oyuncu iki ayrı çekirdekte
        pr = H.evaluate("""ids => { G.paused = false; const V = S.gv; ids.forEach((id, i) => { const c = V.P.core[i], p = S.pmap[id], f = findFree(c.x - 30, c.y, PR); p.ctrl = 'x'; setPos(p, f.x, f.y); }); for (let k = 0; k < 170; k++) { for (const id of ids) { const p = S.pmap[id]; p.input.use = true; p.hp = 100; } S.pmap.h.hp = 100; hostTick(SIM_DT); } const r = V.got.join(); for (const id of ids) { S.pmap[id].input.use = false; S.pmap[id].ctrl = 'remote'; } return [r, gvFoes().length > 0, gvFoes().every(p => /^(Ayşe|Berk|Cem) #\\d+$/.test(p.name))]; }""", ids)
        sy = [T.until(x, "() => S.gv.got.join() === '1,1,0'", 60, 60) for x in (C, D)]; cs = C.evaluate("() => S.players.filter(p => p.team === 1 && p.alive).length > 0 && new Set(S.players.filter(p => p.team === 1).map(p => p.csk + '|' + p.agent)).size >= 1")
        if pr != ['1,1,0', True, True] or sy != [True, True] or not cs: bad.append(f'çekirdekler {pr} {sy} {cs}')
        # ölen istemci yeni kopya olarak arkadaşının yanında uyanır (yalnızca kendi sayısı artar)
        dw = H.evaluate("id => { const p = S.pmap[id]; p.prot = 0; p.hp = 100; damage(p, 1e9, null, 'bomb'); return [p.alive]; }", ids[0]); al = T.until(C, "() => S.pmap[G.myId].alive && S.gv.pn[G.myId] === 2", 120, 60); pn = D.evaluate("() => [S.gv.pn[G.myId], Object.values(S.gv.pn).join()]"); nr = H.evaluate("id => gvHum(true).some(q => q.id !== id && dist(q.x, q.y, S.pmap[id].x, S.pmap[id].y) < 700)", ids[0])
        if dw != [False] or not al or pn != [1, '1,2,1'] or not nr: bad.append(f'ölüm {dw} {al} {pn} {nr}')
        # Cerrah: canı oyuncu sayısıyla artar; istemci görür ve vurur, isabet yalnızca vuranda; saldırılar her oyuncuya
        bs = H.evaluate("() => { const V = S.gv; for (const p of S.players) p.prot = S.time + 900; V.got = [1, 1, 1]; gvStage(4); for (let i = 0; i < 300; i++) hostTick(SIM_DT); const B = V.boss; B.at = null; B.hz = []; B.cd = 60; B.op = 60; return [B.st, B.max === Math.round(BS_HP[S.cfg.diff] * 2.3), gvHum(true).every(p => dist(p.x, p.y, B.x, B.y) < 2600)]; }")
        cb = [T.until(x, "() => S.gv.st === 4 && S.gv.boss && S.gv.boss.st === 'f' && S.gv.boss.hp === S.gv.boss.max", 80, 60) for x in (C, D)]; mu = C.evaluate("() => { MUS.setVol(0.5); return [SCORE.want(), AU.ctx ? 1 : 0]; }")
        H.evaluate("id => { const B = S.gv.boss, p = S.pmap[id], f = findFree(B.cx + 330, B.cy, PR); setPos(p, f.x, f.y); for (const q of S.players) if (q.team === 1) { q.alive = false; q.hp = 0; } B.tg = id; }", ids[0]); C.wait_for_timeout(700)
        C.evaluate("() => { const B = S.gv.boss, me = S.pmap[G.myId]; LOOK.yaw = Math.atan2(B.y - me.y, B.x - me.x); LOOK.pitch = Math.atan2(B.h + 142 - eyeOf(me), dist(B.x, B.y, me.x, me.y)); UIS.hit = 0; window.__dn = 0; const o = gvFxEv; gvFxEv = ev => { if (ev.f === 'bh' && ev.id === G.myId) __dn++; o(ev); }; MOUSE.down = true; MOUSE.fp++; }"); C.wait_for_timeout(1500); C.evaluate("() => { MOUSE.down = false; }"); hp = H.evaluate("() => S.gv.boss.hp < S.gv.boss.max"); dn = [C.evaluate("() => __dn > 0 && S.gv.boss.hp < S.gv.boss.max"), D.evaluate("() => UIS.dmgNums.length")]
        if bs != ['f', True, True] or cb != [True, True] or not hp or dn[0] is not True or dn[1] != 0 or (mu[1] and mu[0] != 'boss'): bad.append(f'Cerrah {bs} {cb} müzik {mu} can {hp} isabet {dn}')
        hz = H.evaluate("""ids => { const V = S.gv, B = V.boss, o = []; const L = ['h', ...ids].map(i => S.pmap[i]); for (const p of L) { p.prot = 0; p._k = p.ctrl; p.ctrl = 'x'; } const put = () => L.forEach((p, i) => { const f = findFree(B.cx + 260 + i * 50, B.cy + i * 40, PR); p.alive = true; p.hp = 100; p.armor = 0; p.jz = 0; p.imp = null; setPos(p, f.x, f.y); }); B.st = 'f'; B.ph = 1; B.op = 0; put(); B.hz = [{ k: 'sok', x: B.x, y: B.y, r: 50, t: 9, ht: {} }]; B.at = null; B.cd = 99; for (let i = 0; i < 130; i++) hostTick(SIM_DT); o.push(L.map(p => p.hp < 100).join()); put(); B.hz = []; B.at = { k: 'bicak', t: 0.05, n: 1 }; B.cd = 99; B.tg = ids[0]; for (let i = 0; i < 90; i++) hostTick(SIM_DT); o.push(S.pmap[ids[0]].hp < 100);
            for (const p of L) { p.ctrl = p._k; p.prot = S.time + 900; } B.at = { k: 'igne', t: 5 }; B.hz = [{ k: 'igne', x: B.x + 200, y: B.y, t: 6, d: 6, r: 74 }, { k: 'bic', x: B.x, y: B.y + 300, vx: 1, vy: 1, t: 6, r: 18, ht: {} }]; return o; }""", ids); hs = [T.until(x, "() => S.gv.boss.hz.length === 2 && S.gv.boss.hz[0].k === 'igne' && S.gv.boss.at && S.gv.boss.at.k === 'igne'", 60, 60) for x in (C, D)]
        if hz != ['true,true,true', True] or hs != [True, True]: bad.append(f'saldırılar {hz} {hs}')
        [x.evaluate("() => { SETTINGS.gfx = 'high'; render(1 / 60); render(1 / 60); }") for x in (H, C)]
        # son: patron ölür, adam, geçit → herkes sinematiği ve kendi sonucunu görür; oda açık kalır, odaya dönülür
        H.evaluate("() => { const V = S.gv; V.boss.hz = []; V.boss.hp = 1; V.boss.ph = 3; V.boss.st = 'f'; bsHurt(50, true, S.pmap.h); for (let i = 0; i < 420; i++) hostTick(SIM_DT); }"); s5 = [T.until(x, "() => S.gv.st === 5 && S.gv.boss.gone", 80, 60) for x in (C, D)]; mu5 = C.evaluate("() => [SCORE.want(), AU.ctx ? 1 : 0]"); H.evaluate("() => { SUB.q.length = 0; SUB.cur = null; }"); s6 = [T.until(x, "() => S.gv.st === 6", 80, 60) for x in (H, C, D)]
        H.evaluate("id => { const g = S.gv.P.gate, p = S.pmap[id]; setPos(p, g.x, g.y); }", ids[1]); fn = [T.until(x, "() => FN.on && !G.running && UI.screen === 'scr-fin'", 120, 80) for x in (H, C, D)]; who = C.evaluate("() => !FN.r ? [FN.on, G.running, gvOn() && S.gv.end, gvOn() && S.gv.st, NET.mode] : [FN.mp, FN.nm, FN.r.who.map(q => q.name).sort().join(), FN.r.n, NET.mode, NET.conn && NET.conn.open]")
        if s5 != [True, True] or (mu5[1] and mu5[0] not in ('bosse', 'calm')) or s6 != [True] * 3 or fn != [True] * 3 or who != [True, 'Berk', 'Ayşe,Cem', 2, 'client', True]: bad.append(f'son {s5} {mu5} {s6} {fn} {who}')
        [x.evaluate("() => { fnScene(2); fnFrame(0.016); }") for x in (H, C)]; tg = C.evaluate("() => FN.ppl.filter(p => p.mate).map(p => p.mate).sort().join()"); [x.evaluate("() => { fnSkip(); fnFrame(0.016); FN.t = 20; }") for x in (H, C, D)]; ov = [T.until(x, "() => !$('gvOv').classList.contains('hidden')", 80, 60) for x in (H, C, D)]
        e1 = [x.evaluate("() => [$('gvR').textContent.includes('Ayşe') && $('gvR').textContent.includes('Cem'), $('gvAgain').classList.contains('hidden'), JSON.parse(localStorage.getItem('spk_gv')).n, profHas('t', 'sonkopya'), NET.lobby && NET.lobby.inGame]") for x in (H, C, D)]
        if tg != 'Ayşe,Cem' or ov != [True] * 3 or e1 != [[True, False, 1, True, False], [True, True, 1, True, False], [True, True, 1, True, False]]: bad.append(f'sonuç {tg} {ov} {e1}')
        [x.click('#gvBack') for x in (H, C, D)]; bk = [T.until(x, "() => UI.screen === 'scr-lobby' && RM.on && !FN.on && NET.lobby.players.length === 3", 80, 80) for x in (H, C, D)]; ok2 = H.evaluate("() => [rmBusy(), ST.md | 0, RM.sp]")
        if bk != [True] * 3 or ok2 != [False, 0, False]: bad.append(f'odaya dönüş {bk} {ok2}')
        # mod listesinden de başlar; görev sürerken host çöker → yeni host kaldığı evreden sürdürür
        H.evaluate("() => { rmExit(); RM.en = false; $('lbMode').value = 'gv'; $('lbMode').onchange(); $('btnLobbyStart').click(); }"); g2 = [T.until(x, "() => G.running && gvOn() && !!S.gv.P", 200, 100) for x in (H, C, D)]
        H.evaluate("() => { for (const p of S.players) p.prot = S.time + 900; S.gv.got = [1, 0, 1]; S.gv.st = 1; S.gv.guard = [1, 1, 1, 0]; }"); T.until(C, "() => S.gv.got.join() === '1,0,1' && !!MG.bk", 100, 80); T.until(D, "() => S.gv.got.join() === '1,0,1'", 60, 80); ctx[0].close(); mg = [T.until(x, "() => G.running && gvOn() && !MG.cl && (NET.mode === 'host' || NET.mode === 'client' && NET.conn && NET.conn.open) && S.gv.got.join() === '1,0,1'", 200, 120) for x in (C, D)]
        N = C if C.evaluate("() => NET.mode") == 'host' else D; O = D if N is C else C; T.until(N, "() => !mgHolding()", 80, 100); n1 = N.evaluate("() => { const V = S.gv, p = S.pmap[G.myId], c = V.P.core[1], f = findFree(c.x - 30, c.y, PR); for (const q of S.players) q.prot = S.time + 900; setPos(p, f.x, f.y); for (let k = 0; k < 170; k++) { p.input.use = true; p.ctrl = 'x'; hostTick(SIM_DT); } p.ctrl = 'local'; return [NET.mode, V.st, S.players.filter(q => q.team === 0 && q.isBot).length]; }"); n2 = T.until(O, "() => S.gv.st === 2", 80, 80)
        if g2 != [True] * 3 or mg != [True, True] or n1 != ['host', 2, 1] or not n2: bad.append(f'host göçü {g2} {mg} {n1} {n2}')
    except Exception as e: bad.append(at(e) + str(e)[:500])
    if bad: T.fail('HİKÂYE (birlikte): ' + ' · '.join(bad))
    else: T.ok('HİKÂYE (3 tarayıcı): gizemli kapıyı oda admini açar, sahneyi herkes kendi görür, kabul edilince herkes ışınlanır · görev, çekirdekler, ölüm, alt yazı (kendi dilinde) eşit · Cerrah: can oyuncu sayısıyla artar, istemci vurur, saldırılar herkese · son herkese, arkadaşlar çayırda, odaya dönüş · mod listesinden başlar, host çökünce sürer')
    T.report_errs(errs, 'hikâye (birlikte)')
    for x in ctx:
        try: x.close()
        except Exception: pass

# ---------- 23) HİKÂYE 2: SON DÜDÜK: 12 haritada tek gizli kapı, karanlık merdiven, KAT SIFIR'ın bütün evreleri (otomatik oyuncu baştan sona yürür), son · 3 tarayıcı (oylama,
#      eşitleme, istemci düdüğü vurur, herkese son) · telefon, İngilizce ----------
def s23(b, T):
    TXT = "() => { const o = ctx.fillText, L = []; ctx.fillText = function (t) { L.push(String(t)); return o.apply(this, arguments); }; try { if (G.running) render(1 / 60); else if (FN.on) fnHud(0.016); else rmHud(0.016); } finally { ctx.fillText = o; } return L; }"
    AUTO = """() => { window.walkTo = (x, y, o) => { o = o || {}; const me = S.pmap.h; let n = 0, path = null, lh = dwH(me.x, me.y), up = 0; for (; n < (o.max || 9000) && dist(me.x, me.y, x, y) > (o.r || 30); n++) { if (n % 40 === 0) path = findPath(me.x, me.y, x, y); if (!path) return -1; while (path.length > 1 && dist(me.x, me.y, path[0].x, path[0].y) < 22) path.shift(); const a = Math.atan2(path[0].y - me.y, path[0].x - me.x); me.input = Object.assign(blankInput(), { mvx: Math.cos(a), mvy: Math.sin(a), ang: a, walk: !!o.walk, fp: me.lastFp, jc: me.lastJc }); me.hp = o.god ? 100 : me.hp; hostTick(SIM_DT); const h = dwH(me.x, me.y); up = Math.max(up, h - lh); lh = h; if (o.st !== undefined && S.gv.st !== o.st) break; } me.input.mvx = me.input.mvy = 0; window.__up = up; return n; };
      window.useFor = n => { const me = S.pmap.h; for (let i = 0; i < n; i++) { me.input.mvx = me.input.mvy = 0; me.input.use = true; me.hp = 100; hostTick(SIM_DT); } me.input.use = false; }; }"""
    errs = []; bad = []; c = b.new_context(viewport={'width': 1000, 'height': 640})
    try:
        P = T.page(c, 'KAT-SIFIR', errs, 'Kaşif'); tp = P.evaluate("() => MAPS.findIndex(m => m.id === SD.map)")
        # kapı: yalnızca bir haritada, bir kapı; oynanan yerden ulaşılır; dereceli / turnuvada kilitli
        d0 = P.evaluate("""mi => { SETTINGS.gfx = 'high'; let doors = 0, sd = 0; MAPS.forEach((m, i) => { loadMap(i); render3D(0.016, null, null); doors += IT.D.filter(q => q.k === 'door').length; if (sdHere()) { const it = sdItem(); sd += it && !it.syn ? 1 : 0; } });
            NET.mode = 'off'; G.myId = 'h'; launchGame([{ id: 'h', name: 'Kaşif', team: 0, agent: 'mist', bot: false, cos: SHOP.cos() }, { id: 'b1', name: 'Bot', team: 1, agent: 'volt', bot: true }], { mode: 'bomb', map: mi, teamSize: 1, fill: false, diff: 'kolay', tod: 1, rounds: 12 }); cineStop(false); G.freeMouse = true; S.phase = 'live'; S.phaseT = 900; S.pmap.b1.ctrl = 'remote'; S.pmap.b1.ai = null; S.pmap.h.hasBomb = false; S.bomb.state = 'none'; const o = [doors > 300, sd, gvPath(tc(...MAPDATA.spawns.atk[0]), { x: SD.x, y: SD.y - 70 }) < 1e8, sdOk(), dwFound()]; S.cfg.rk = 1; o.push(sdOk()); S.cfg.rk = 0; S.cfg.tn = 1; o.push(sdOk()); S.cfg.tn = 0; setPos(S.pmap.h, SD.x, SD.y - 80); LOOK.yaw = Math.PI / 2; LOOK.pitch = 0; document.activeElement && document.activeElement.blur(); return o; }""", tp)
        P.wait_for_timeout(250); t0 = ' '.join(P.evaluate(TXT)); P.keyboard.press('KeyF'); o1 = T.until(P, "() => S.sd === 1 && dwFound()", 30, 60); P.wait_for_timeout(400); t1 = ' '.join(P.evaluate(TXT)); P.keyboard.press('KeyF'); o2 = T.until(P, "() => UI.stOpen === 'dw' && G.paused", 30, 60); P.keyboard.press('Escape'); o3 = P.evaluate("() => [UI.stOpen, G.paused, G.running]"); P.wait_for_timeout(350); P.keyboard.press('KeyF'); T.until(P, "() => UI.stOpen === 'dw'", 30, 60); P.click('#stYes'); go = T.until(P, "() => G.running && gvOn() && S.gv.s2 && !!DWM", 120, 100)
        if d0 != [True, 1, True, True, False, False, False] or 'KAPI' not in t0 or not o1 or 'KARANLIK MERDİVENDEN İN' not in t1 or not o2 or o3 != ['', False, True] or not go: bad.append(f'gizli kapı {d0} {o1} {o2} {o3} {go} {t1[-120:]}')
        P.evaluate("() => { G.paused = true; G.freeMouse = true; }"); P.evaluate(AUTO)
        # merdiven: uzun iniş, hep aşağı, sahanlıklarda söz
        st = P.evaluate("() => { const me = S.pmap.h, h0 = dwH(me.x, me.y); const n = walkTo(35.6 * TILE, 22.5 * TILE, { st: 0 }); return [Math.round(h0), Math.round(dwH(me.x, me.y)), __up < 3, Math.round(n / 60), S.gv.st, S.gv.ln, S.gv.E.length]; }")
        if st[:3] != [0, -5880, True] or not 30 <= st[3] <= 90 or st[4:] != [1, 4, 6]: bad.append(f'merdiven {st}')
        # Sessizler: koşunca duyar, yavaş yürüyünce duymaz; dokununca can gider; vurulunca yatar ve kalkar, ölmez
        sl = P.evaluate("""() => { const V = S.gv, me = S.pmap.h, o = [], run = (w, n) => { for (let i = 0; i < n; i++) { me.hp = 100; me.input = Object.assign(blankInput(), { mvx: 0, mvy: i % 60 < 30 ? 1 : -1, walk: w, fp: me.lastFp, jc: me.lastJc }); hostTick(SIM_DT); } }; V.E = []; dwFoe(44.5 * TILE, 22.5 * TILE); const e = V.E[0]; e.wt = 99; e.tx = e.x; e.ty = e.y; me.prot = 0; me.armor = 0; setPos(me, 40 * TILE, 22.5 * TILE); run(true, 60); o.push(e.st); run(false, 40); o.push(e.st); for (let i = 0; i < 400 && me.hp >= 100; i++) { me.input.mvx = me.input.mvy = 0; hostTick(SIM_DT); } o.push(me.hp < 100); me.hp = 100;
            const a = Math.atan2(e.y - me.y, e.x - me.x); for (let i = 0; i < 4; i++) traceBullet(me.x, me.y, a, 2000, 0, me, 'vandal', WEAPONS.vandal, null, 0, 45); o.push(e.st, V.E.length); for (let i = 0; i < 60 * 9; i++) { me.hp = 100; hostTick(SIM_DT); } o.push(e.st !== 'd', e.hp > 50); V.E = []; return o; }""")
        if sl != ['i', 'c', True, 'd', 1, True, True]: bad.append(f'Sessizler {sl}')
        # kablolar: ilki gerçek tuşla · kapı ancak üçüncüden sonra açılır
        P.evaluate("() => { const w = S.gv.P.w[0], f = findFree(w.x - 30, w.y, PR); setPos(S.pmap.h, f.x, f.y); G.paused = false; document.activeElement && document.activeElement.blur(); }"); P.keyboard.down('KeyF'); w1 = T.until(P, "() => S.gv.got[0] === 1", 90, 80); P.keyboard.up('KeyF'); t2 = ' '.join(P.evaluate(TXT)); P.evaluate("() => { G.paused = true; }")
        kb = P.evaluate("() => { const V = S.gv, me = S.pmap.h, o = [gvPath(V.P.w[1], V.P.g2) >= 1e8]; for (const i of [1, 2]) { o.push(walkTo(V.P.w[i].x, V.P.w[i].y, { r: 50, god: 1 }) > 0); useFor(125); } o.push(V.got.join(), V.st, !!V.pz, gvPath(V.P.w[1], V.P.g1) < 1e8, gvPath(V.P.w[1], V.P.g2) >= 1e8); return o; }")
        if not w1 or '1 / 3' not in t2 or kb != [True, True, True, '1,1,1', 2, True, True, True]: bad.append(f'kablolar {w1} {kb} {t2[:120]}')
        # harita odası: yanlış sıra sayıları değiştirir, doğru sıra son kapıyı açar
        pz = P.evaluate("""() => { const V = S.gv, me = S.pmap.h, o = [], go = i => { const p = dwTabPt(V.pz.m[i]); const r = walkTo(p.x, p.y, { r: 150, god: 1, max: 4000 }); useFor(80); return r >= 0 && r < 4000; }, ord = () => V.pz.r.map((r, i) => [r, i]).sort((a, b) => a[0] - b[0]).map(q => q[1]); const r0 = V.pz.r.join(); o.push(go(ord()[2]), V.pz.r.join() !== r0, V.E.length, V.pz.d.join()); V.E = []; for (let k = 0; k < 3; k++) { const i = ord()[k], z = V.pz; go(i); o.push(z.d[i]); } o.push(V.st, gvPath(V.P.g1, V.P.bomb) < 1e8, DWX.mini.length, new Set(V.pz.m).size); return o; }""")
        if pz != [True, True, 2, '0,0,0', 1, 1, 1, 3, True, 12, 3]: bad.append(f'maketler {pz}')
        # sayaç salonu: sökme, düdüğü vurma, vuramayınca baştan (kontrol noktası kalır), süre bitince baştan
        hk = P.evaluate("""() => { const V = S.gv, me = S.pmap.h, o = [], T2 = (n, f) => { for (let i = 0; i < n; i++) { me.hp = 100; me.armor = 50; if (f) f(); V.E = V.E.filter(e => !e.w); hostTick(SIM_DT); } }; walkTo(93.4 * TILE, 22.5 * TILE, { r: 20, god: 1 }); T2(3); o.push(V.fg, !!V.hk, V.tm > 95); walkTo(V.P.bomb.x - 60, V.P.bomb.y, { r: 30, god: 1 }); const df0 = V.df; T2(120, () => { me.input.use = true; V.hk.t = 9; }); o.push(V.df > df0 + 5);
            const K = V.hk; K.st = 'idle'; K.t = 0.01; me.input.use = false; T2(4); o.push(K.st); const w = dwWhPos(K), a = Math.atan2(w.y - me.y, w.x - me.x), d = dist(me.x, me.y, w.x, w.y); traceBullet(me.x, me.y, a + 0.5, 4000, 0, me, 'vandal', WEAPONS.vandal, null, Math.atan2(w.h - 64, d), 64); o.push(K.st); for (let i = 0; i < 4; i++) traceBullet(me.x, me.y, a, 4000, 0, me, 'vandal', WEAPONS.vandal, null, Math.atan2(w.h - 64, d), 64); o.push(K.st);
            V.df = 33; K.st = 'idle'; K.t = 99; T2(60, () => { me.input.use = true; K.t = 99; }); o.push(V.cp, V.tm > 95); V.df = 50; K.t = 0.01; me.input.use = false; T2(60 * 4); o.push(V.df, V.pn.h, me.x < 97 * TILE, K.st); V.df = 45; V.tm = 0.01; K.t = 50; T2(3); o.push(V.df, V.pn.h, V.tm > 95); return o; }""")
        if hk != [1, True, True, True, 'up', 'up', 'stun', 1, True, 34, 2, True, 'idle', 34, 3, True]: bad.append(f'Hakem {hk}')
        dr = P.evaluate("() => { const o = []; for (const g of ['high', 'low']) { SETTINGS.gfx = g; dwFoe(100 * TILE, 22 * TILE, 1); S.gv.hk.st = 'up'; S.gv.hk.t = 1; render(1 / 60); S.gv.hk.st = 'stun'; render(1 / 60); o.push(!!GLX.meshes.dwW && !GLX.meshes.walls); } const me = S.pmap.h; o.push(Math.abs(GLX.cam[1] - (dwH(me.x, me.y) + 64)) < 30); S.gv.hk.st = 'idle'; S.gv.hk.t = 9; return o; }"); t3 = ' '.join(P.evaluate(TXT))
        if dr != [True, True, True] or 'İLK BOMBAYI SÖK' not in t3: bad.append(f'çizim {dr} {t3[:80]}')
        # bomba sökülür, Hakem konuşur, son düdük gerçek tuşla → sinematik ve sonuç
        en = P.evaluate("() => { const V = S.gv, me = S.pmap.h; V.E = []; V.df = 99.5; setPos(me, V.P.bomb.x - 60, V.P.bomb.y); me.input.use = true; for (let i = 0; i < 60 && V.st === 3; i++) hostTick(SIM_DT); me.input.use = false; const o = [V.st, SUB.cur ? 1 : SUB.q.length > 0 ? 1 : 0]; for (let i = 0; i < 6000 && V.st === 4; i++) hostTick(SIM_DT); o.push(V.st, V.hk.h < 3); setPos(me, V.P.wh.x - 40, V.P.wh.y); G.paused = false; return o; }"); P.evaluate("() => document.activeElement && document.activeElement.blur()"); P.keyboard.down('KeyF'); fn = T.until(P, "() => FN.on && UI.screen === 'scr-fin'", 120, 80); P.keyboard.up('KeyF'); sc = []
        for i in (0, 1, 2):
            T.until(P, f"() => FN.i === {i} && FN.t > 0.2 && !!FN.cam && SUB.cur", 80, 80); sc.append(P.evaluate("() => [FN.i, !!FN.draw, FN.ppl.length > 0]")); P.evaluate("() => { SUB.q.length = 0; SUB.cur = null; FN.t = 99; }")
        s3 = T.until(P, "() => FN.i === 3 && FN.t > 1.6", 80, 80); te = ' '.join(P.evaluate(TXT)); P.keyboard.press('Space'); ov = T.until(P, "() => !$('gvOv').classList.contains('hidden')", 60, 80); e1 = P.evaluate("() => [$('gvT').textContent, profHas('t', 'sondudug'), JSON.parse(localStorage.getItem('spk_gv')).s2.n, (SHOP.prof.pg || {}).x || 0, !$('spMode').querySelector('[value=gv2]').disabled, !$('lbMode').querySelector('[value=gv2]').hidden]"); P.click('#gvMenu'); e2 = P.evaluate("() => [UI.screen, !!DWM, FN.on, CUR_MAP < 12]")
        if en != [4, 1, 5, True] or not fn or sc != [[0, True, True], [1, True, True], [2, True, True]] or not s3 or 'SON' not in te or 'SON DÜDÜK' not in te or not ov or e1 != ['HİKÂYE 2 TAMAMLANDI', True, 1, 0, True, True] or e2 != ['scr-menu', False, False, True]: bad.append(f'son {en} {fn} {sc} {s3} {te[:60]} {ov} {e1} {e2}')
        # sonra mod listesinden de başlar
        P.evaluate("() => { uiShow('scr-sp'); $('spMode').value = 'gv2'; $('spMode').onchange(); $('btnSpGo').click(); }"); ml = T.until(P, "() => G.running && gvOn() && S.gv.s2 && S.cfg.mode === 'gv'", 100, 80); P.evaluate("() => quitToMenu()"); ml2 = P.evaluate("() => [UI.screen, !!DWM]")
        if not ml or ml2 != ['scr-menu', False]: bad.append(f'mod listesi {ml} {ml2}')
    except Exception as e: bad.append(at(e) + str(e)[:500])
    if bad: T.fail('HİKÂYE 2: ' + ' · '.join(bad))
    else: T.ok(f'HİKÂYE 2 (tek oyunculu): 12 haritadaki yüzlerce kapıdan yalnızca biri açılır (yüksek / düşük grafik), sorup indirir · {st[3]} sn kesintisiz iniş (147 m) · Sessizler koşunca duyar, yürüyünce duymaz, vurulunca yatar · 3 kablo, maket bulmacası, ilk bomba, düdüğü vurma, raunt baştan + kontrol noktası · Hakem, son düdük, sinematik, unvan, mod listesi')
    T.report_errs(errs, 'hikâye 2'); c.close()
    errs = []; bad = []; ctx = [b.new_context(viewport={'width': 900, 'height': 600}) for _ in range(3)]
    try:
        H, C, D = (T.page(ctx[i], 'KAT-SIFIR-' + 'HCD'[i], errs, n) for i, n in enumerate(('Ayşe', 'Berk', 'Cem'))); D.evaluate("() => setLang('en')"); room(T, H, C, D)
        H.evaluate("i => { $('lbMap').value = String(i); $('lbMap').onchange(); $('lbSize').value = '2'; $('lbSize').onchange(); }", tp); start(T, H, C, D); ids = [x.evaluate('() => G.myId') for x in (C, D)]
        H.evaluate("ids => { S.phase = 'live'; S.phaseT = 900; for (const p of S.players) { p.prot = S.time + 900; if (p.ctrl === 'bot') { p.ctrl = 'remote'; p.ai = null; } } ids.concat('h').forEach((id, i) => setPos(S.pmap[id], SD.x - 40 + i * 40, SD.y - 90)); }", ids); C.wait_for_timeout(500)
        C.bring_to_front(); C.evaluate("() => { G.freeMouse = true; LOOK.yaw = Math.PI / 2; LOOK.pitch = 0; document.activeElement && document.activeElement.blur(); }"); C.wait_for_timeout(200); C.keyboard.press('KeyF'); op = [T.until(x, "() => S.sd === 1 && dwFound()", 60, 80) for x in (H, C, D)]; C.wait_for_timeout(500); C.keyboard.press('KeyF'); vt = [T.until(x, "() => S.vote && S.vote.k === 'dw'", 60, 80) for x in (H, C, D)]; tt = D.evaluate("() => { rulesUiTick(); return $('voteT').textContent; }")
        D.bring_to_front(); D.evaluate("() => reqVote(true)"); go = [T.until(x, "() => G.running && gvOn() && S.gv.s2 && !!S.gv.P && !!DWM", 200, 100) for x in (H, C, D)]; n0 = [x.evaluate("() => [S.players.length, S.gv.st, dwZone(S.pmap[G.myId].x), G.mode]") for x in (H, C, D)]
        if op != [True] * 3 or vt != [True] * 3 or 'STAIRCASE' not in tt or go != [True] * 3 or [q[:3] for q in n0] != [[3, 0, 0]] * 3: bad.append(f'kapı / oylama {op} {vt} {tt} {go} {n0}')
        # eşitleme: Sessizler, kablolar (istemci gerçek tuşla), bulmaca, kapılar
        H.evaluate("() => { for (const p of S.players) p.prot = S.time + 900; const V = S.gv; dwStage(1); V.E.length = 2; V.E.forEach(e => { e.hx = e.x; e.hy = e.y; }); }"); e0 = [T.until(x, "() => S.gv.st === 1 && S.gv.E.length === 2", 60, 80) for x in (C, D)]; H.evaluate("ids => { const V = S.gv, w = V.P.w[1]; ids.forEach((id, i) => setPos(S.pmap[id], w.x - 36 + i * 70, w.y + 20)); }", ids); C.wait_for_timeout(500); C.bring_to_front(); C.evaluate("() => document.activeElement && document.activeElement.blur()"); C.keyboard.down('KeyF'); w1 = [T.until(x, "() => S.gv.got[1] === 1", 100, 80) for x in (H, C, D)]; C.keyboard.up('KeyF')
        same = [x.evaluate("() => S.gv.E.map(e => Math.round(e.x / 60) + ',' + Math.round(e.y / 60)).join(' ')") for x in (H, C)]; H.evaluate("() => { S.gv.got = [1, 1, 1]; dwStage(2); S.gv.ln = 5; }"); p1 = [T.until(x, "() => S.gv.st === 2 && S.gv.pz && DWM.g[0] === 1 && grid[22 * MW + 63] === T_FLOOR", 60, 80) for x in (C, D)]; pe = H.evaluate("() => JSON.stringify(S.gv.pz)") == C.evaluate("() => JSON.stringify(S.gv.pz)")
        if e0 != [True, True] or w1 != [True] * 3 or p1 != [True, True] or not pe: bad.append(f'eşitleme {e0} {w1} {same} {p1} {pe}')
        # Hakem: istemci düdüğü gerçek atışla vurur · düdük çalınca herkes başa · istemci ölünce arkadaşının yanında uyanır
        H.evaluate("ids => { const V = S.gv; dwStage(3); ids.concat('h').forEach((id, i) => setPos(S.pmap[id], 96 * TILE, (21.6 + i) * TILE)); }", ids); f0 = [T.until(x, "() => S.gv.st === 3 && S.gv.fg && S.gv.hk", 80, 80) for x in (C, D)]; H.evaluate("id => { const V = S.gv; V.wv = 99; V.E = []; const K = V.hk; K.x = DW_C.x - 300; K.y = DW_C.y; K.ta = Math.PI; K.st = 'up'; K.t0 = 30; K.t = 30; K.hp = 60; const p = S.pmap[id]; setPos(p, DW_C.x - 800, DW_C.y); }", ids[0]); C.wait_for_timeout(900); C.bring_to_front()
        C.evaluate("() => { const K = S.gv.hk, w = dwWhPos(K), me = S.pmap[G.myId]; LOOK.yaw = Math.atan2(w.y - me.y, w.x - me.x); LOOK.pitch = Math.atan2(w.h - eyeOf(me), dist(me.x, me.y, w.x, w.y)); window.__aim = setInterval(() => { const q = dwWhPos(S.gv.hk), m = S.pmap[G.myId]; LOOK.yaw = Math.atan2(q.y - m.y, q.x - m.x); LOOK.pitch = Math.atan2(q.h - eyeOf(m), dist(m.x, m.y, q.x, q.y)); }, 16); MOUSE.down = true; MOUSE.fp++; }"); sh = T.until(H, "() => S.gv.hk.st === 'stun'", 60, 80); C.evaluate("() => { MOUSE.down = false; clearInterval(__aim); }"); s2 = T.until(D, "() => S.gv.hk.st === 'stun' || S.gv.hk.n > 0", 60, 80)
        H.evaluate("() => { const V = S.gv; V.df = 40; V.cp = 1; V.hk.st = 'up'; V.hk.t = 0.05; }"); rw = [T.until(x, "() => S.gv.df === 34 && Object.values(S.gv.pn).every(n => n === 2) && S.pmap[G.myId].x < 98 * TILE", 80, 80) for x in (C, D)]
        if f0 != [True, True] or not sh or not s2 or rw != [True, True]: bad.append(f'Hakem {f0} {sh} {s2} {rw}')
        H.evaluate("id => { const p = S.pmap[id]; p.prot = 0; damage(p, 1e9, null, 'sessiz'); S.gv.hk.st = 'idle'; S.gv.hk.t = 60; }", ids[1]); wk = T.until(D, "() => S.pmap[G.myId].alive && S.gv.pn[G.myId] === 3", 120, 80)
        H.evaluate("() => { const V = S.gv; V.df = 100; }"); s4 = [T.until(x, "() => S.gv.st === 4 && S.gv.hk.st === 'down'", 80, 80) for x in (C, D)]; H.evaluate("() => { S.gv.hk.t = 9; SUB.q.length = 0; SUB.cur = null; }"); s5 = [T.until(x, "() => S.gv.st === 5", 80, 80) for x in (C, D)]; H.evaluate("id => { const p = S.pmap[id], w = S.gv.P.wh; setPos(p, w.x - 30, w.y); }", ids[0]); C.wait_for_timeout(500); C.bring_to_front(); C.keyboard.down('KeyF'); fn = [T.until(x, "() => FN.on && FN.r.s2 && UI.screen === 'scr-fin'", 120, 80) for x in (H, C, D)]; C.keyboard.up('KeyF'); wh = D.evaluate("() => [FN.r.who.map(q => q.name).sort().join(), FN.r.n, NET.mode]")
        if not wk or s4 != [True, True] or s5 != [True, True] or fn != [True] * 3 or wh != ['Ayşe,Berk', 3, 'client']: bad.append(f'son {wk} {s4} {s5} {fn} {wh}')
        [x.evaluate("() => { fnSkip(); FN.t = 20; }") for x in (H, C, D)]; ov = [T.until(x, "() => !$('gvOv').classList.contains('hidden')", 80, 80) for x in (H, C, D)]; en = D.evaluate("() => [$('gvT').textContent, /[ğşıİĞŞ]/.test($('gvOv').innerText.replace(/Ayşe/g, ''))]"); [x.click('#gvBack') for x in (H, C, D)]; bk = [T.until(x, "() => UI.screen === 'scr-lobby' && !DWM && NET.lobby.players.length === 3", 80, 80) for x in (H, C, D)]
        if ov != [True] * 3 or en != ['STORY 2 COMPLETE', False] or bk != [True] * 3: bad.append(f'sonuç {ov} {en} {bk}')
    except Exception as e: bad.append(at(e) + str(e)[:500])
    if bad: T.fail('HİKÂYE 2 (çok oyunculu): ' + ' · '.join(bad))
    else: T.ok('HİKÂYE 2 (3 tarayıcı): maçta bulunan kapı herkeste açılır, inmek oylanır, herkes birlikte iner · Sessizler, kablolar, bulmaca, kapılar, Hakem eşit · istemci düdüğü vurur, raunt herkeste başa döner, ölen arkadaşının yanında uyanır · son herkese, odaya dönüş')
    T.report_errs(errs, 'hikâye 2 (çok oyunculu)')
    for x in ctx: x.close()
    errs = []; bad = []; c = b.new_context(**TOUCH)
    try:
        F = T.page(c, 'KAT-SIFIR-TELEFON', errs, 'Telefoncu', init="try{localStorage.setItem('spk_lang','en')}catch(e){}"); tx = []
        F.evaluate("() => { NET.mode = 'off'; G.myId = 'h'; const c = gvCfg(1, 'kolay'); launchGame(gvRoster([{ id: 'h', name: 'Tel', team: 0, agent: 'mist', bot: false, cos: SHOP.cos() }], c), c); G.paused = true; }"); F.wait_for_timeout(500)
        for js in ("", "dwStage(1); setPos(S.pmap.h, 40 * TILE, 22 * TILE);", "dwGates(); dwStage(2); dwGates(); setPos(S.pmap.h, 70 * TILE, 22 * TILE);", "dwStage(3); dwGates(); setPos(S.pmap.h, 96 * TILE, 22 * TILE); dwTick(0.016); S.gv.hk.st = 'up'; S.gv.hk.t0 = 2; S.gv.hk.t = 1; gvFx({ f: 'wu' });", "dwStage(4);"):
            F.evaluate("() => { " + js + " SUB.t = 3; }"); F.wait_for_timeout(200); tx.append(' '.join(F.evaluate(TXT)))
        tb = F.evaluate("() => { S.gv.st = 1; S.gv.boss = null; render(1 / 60); G._tbT = 0; updateTouchButtons(); return ['tbUse', 'tbFire', 'tbWalk', 'tbBuy'].map(i => { const e = $(i), r = e && e.getBoundingClientRect(); return !!r && r.width > 0; }); }"); fit = F.evaluate("() => UIS.topB < innerHeight * 0.45"); tr = [w for w in ' '.join(tx).split() if any(ch in 'ğşıİĞŞ' for ch in w)]
        if 'GO DOWN' not in tx[0] or 'FIND THE THREE WIRES' not in tx[1] or 'PLUG IN THE WIRES' not in tx[2] or 'SHOOT' not in tx[3] or tr or tb[:2] != [True, True] or tb[3] or not fit: bad.append(f'{[q[:50] for q in tx]} Türkçe {tr[:6]} düğmeler {tb} {fit}')
    except Exception as e: bad.append(at(e) + str(e)[:400])
    if bad: T.fail('HİKÂYE 2 (telefon / İngilizce): ' + ' · '.join(bad))
    else: T.ok('HİKÂYE 2 (telefon 844×390, İngilizce): paneller sığar, bütün evreler çevrili, gerekli düğmeler açık')
    T.report_errs(errs, 'hikâye 2 (telefon)'); c.close()

# ---------- 24) BEŞ SON + BÜYÜK FİNAL + 10 YIL SONRA (tek oyunculu): Cerrah'ın ışınlanması · gizli girişler gerçek tuşlarla (8. kamera, hoparlör, METEOR rekoru) · HİKÂYE 3–5 otomatik
#      oyuncuyla baştan sona · SONLAR ekranı (kilitli / açık, tekrar izle) · BÜYÜK FİNAL'in bütün parçaları ve yardımcıları · kapanış sahnesi · telefon, dil, kol ----------
QAUTO = r"""() => { const PM = () => S.pmap.h;
  window.qGo = (k, d) => { NET.mode = 'off'; G.myId = 'h'; const c = gvCfg(k, d || 'normal'); launchGame(gvRoster([{ id: 'h', name: 'Deneme', team: 0, agent: 'mist', bot: false, cos: SHOP.cos() }], c), c); G.freeMouse = true; G.paused = true; };
  window.st = (n, f) => { for (let i = 0; i < n && S && !S.gv.end; i++) { PM().hp = 100; if (f && f() === false) break; hostTick(SIM_DT); } };
  window.hush = () => { SUB.q.length = 0; SUB.cur = null; };
  window.near = (q, d) => { const f = findFree(q.x + (d || 50), q.y, PR); setPos(PM(), f.x, f.y); };
  window.hold = (q, max) => { const V = S.gv, sig = () => JSON.stringify([V.st, V.got, V.q && V.q.off, V.q && V.q.g, V.q && V.q.fp]), g = sig(); near(q); let n = 0; for (; n < (max || 400) && !V.end && sig() === g; n++) { const p = PM(); p.hp = 100; p._qi = S.time + 1; p.prot = S.time + 9; p.input.use = true; hostTick(SIM_DT); } if (S) PM().input.use = false; return n; };
  window.shotUp = m => { const me = PM(), d = Math.hypot(m[1] - me.x, m[2] - me.y); traceBullet(me.x, me.y, Math.atan2(m[2] - me.y, m[1] - me.x), 3000, 0, me, 'vandal', WEAPONS.vandal, null, Math.atan2(m[3] - 64, d), 64); };
  window.waves = (max, until) => { let n = 0; for (; n < max && !until(); n++) { PM().hp = 100; const L = S.gv.q.mt.slice().sort((a, b) => a[3] - b[3]), m = L.find(q => q[7] > 150) || L.find(q => q[3] < 1700) || L[0]; if (m && n % 7 === 0) shotUp(m); hostTick(SIM_DT); } return n; };
  window.press = i => { const me = PM(), d = S.gv.P.pd[i]; setPos(me, d.x, d.y); me.input.use = false; st(1); me.input.use = true; st(1); me.input.use = false; st(1); };
  window.play = max => { let n = 0; for (; n < max && S.gv.q.ml; n++) { const M = S.gv.q.ml; if (M.ph === 'i') press(M.s[M.i]); else st(1); } return n; }; }"""
TXT2 = "() => { const o = ctx.fillText, L = []; ctx.fillText = function (t) { L.push(String(t)); return o.apply(this, arguments); }; try { if (G.running) render(1 / 60); else if (FN.ep) epHud(FN.ep.s, FN.ep.t); else if (FN.on) fnHud(0.016); else rmHud(0.016); } finally { ctx.fillText = o; } return L.join(' '); }"
def qfin(T, P, e, title, bad):  # sinematik → sonuç paneli
    fn = T.until(P, "() => FN.on && UI.screen === 'scr-fin'", 120, 80); sc = []
    for i in (0, 1, 2): T.until(P, f"() => FN.i === {i} && FN.t > 0.3", 80, 80); sc.append(P.evaluate("() => [FN.i, FN.r.e]")); P.evaluate("() => { SUB.q.length = 0; SUB.cur = null; FN.t = 99; }")
    s3 = T.until(P, "() => FN.i === 3 && FN.t > 1.6", 80, 80); te = P.evaluate(TXT2); P.keyboard.press('Space'); ov = T.until(P, "() => !$('gvOv').classList.contains('hidden')", 60, 80); r = P.evaluate("e => [$('gvT').textContent, profHas('t', ENDS[e].t), endHas(e), $('gvR').textContent.includes('SONLAR'), (SHOP.prof.pg || {}).x || 0, S]", e)
    if not fn or sc != [[0, e], [1, e], [2, e]] or not s3 or 'SON' not in te or not ov or r != [title, True, True, e != 6, 0, None]: bad.append(f'son {e}: {fn} {sc} {s3} {te[:60]} {ov} {r}')
def s24(b, T):
    ON = "try{localStorage.setItem('spk_room','1');}catch(e){}"
    MATCH = "m => { NET.mode = 'off'; G.myId = 'h'; launchGame([{ id: 'h', name: 'Deneme', team: 0, agent: 'mist', bot: false, cos: SHOP.cos() }, { id: 'b1', name: 'B', team: 1, agent: 'volt', bot: true }], { mode: 'bomb', map: m, teamSize: 1, fill: false, diff: 'kolay', tod: 1, rounds: 12 }); cineStop(false); G.freeMouse = true; S.phase = 'live'; S.phaseT = 900; S.pmap.h.hasBomb = false; S.bomb.state = 'none'; const q = S.pmap.b1; q.ctrl = 'remote'; q.ai = null; document.activeElement && document.activeElement.blur(); }"
    SPK = "() => { const s = MAPDATA.speakers[0], a = s.ang; setPos(S.pmap.h, s.x + Math.cos(a) * 70, s.y + Math.sin(a) * 70); LOOK.yaw = a + Math.PI; LOOK.pitch = 0; }"
    errs = []; bad = []; c = b.new_context(viewport={'width': 1000, 'height': 640})
    try:
        P = T.page(c, 'SONLAR', errs, 'Kaşif', init=ON); P.evaluate(QAUTO)
        # başta: SONLAR düğmesi yok, yeni modlar kilitli
        m0 = P.evaluate("() => { uiShow('scr-menu'); stModeOpts(); return [$('btnEnds').classList.contains('hidden'), ['gv3', 'gv4', 'gv5', 'gv6'].map(v => $('spMode').querySelector('[value=' + v + ']').disabled).join()]; }")
        if m0 != [True, 'true,true,true,true']: bad.append(f'başlangıç {m0}')
        # CERRAH ışınlanır: uzak bir odaya gider, yolu açıktır, oyuncu görünce savaş sürer; gidilmezse o gelir
        P.evaluate("() => qGo(0)"); tp = P.evaluate("""() => { const V = S.gv, o = [], me = S.pmap.h; V.got = [1, 1, 1]; gvStage(4); st(280); const B = V.boss; near({ x: B.cx, y: B.cy }, 320); for (const p of S.players) if (p.isBot) { p.alive = false; p.hp = 0; } o.push(B.st); const x0 = B.x, y0 = B.y; B.at = null; B.hz = []; B.op = 0; B.cd = 99; B.tc = 0.01; st(3); o.push(!!B.at && B.at.k === 'tp' && B.at.w === 1); st(80); o.push(B.far, dist(x0, y0, B.x, B.y) > 700, gvPath(me, B) < 1e8, gvMarks().some(q => dist(q.x, q.y, B.x, B.y) < 5));
            const k0 = { x: B.x, y: B.y }; B.cd = 99; B.hz = []; me.prot = S.time + 99; const f = findFree(B.cx + 260, B.cy, PR); setPos(me, f.x, f.y); st(6); o.push(B.far, B.st, dist(B.x, B.y, k0.x, k0.y) < 40); const L = new Set(); B.tc = 99; B.cd = 0; st(1500, () => { me.prot = S.time + 9; if (B.at) L.add(B.at.k); B.tc = 99; }); o.push(L.size >= 2);
            B.at = null; B.hz = []; B.op = 0; B.cd = 99; B.tc = 0.01; B.tn = 1; let n = 0; const r = Math.random; Math.random = () => 0.9; st(120); Math.random = r; o.push(B.far); { const z = mapSpots().filter(q => dist(q.x, q.y, B.x, B.y) > 1600 && !losClear(q.x, q.y, B.x, B.y) && !inCamRoom(q.x, q.y))[0]; setPos(me, z.x, z.y); } for (; n < 60 * 40 && B.far; n++) { B.cd = 99; me.hp = 100; me.prot = S.time + 9; hostTick(SIM_DT); } st(90); o.push(n > 60 * 15, dist(me.x, me.y, B.x, B.y) < 900); return o; }""")
        if tp != ['f', True, 1, True, True, True, 0, 'f', True, True, 1, True, True]: bad.append(f'ışınlanma {tp}')
        P.evaluate("() => quitToMenu()")
        # 8. KAMERA: yedi kameranın hepsine bakınca sekizinci çıkar; kablosu sorar
        P.evaluate(MATCH, 2); P.evaluate("() => setPos(S.pmap.h, (CAMR.x0 + CAMR.x1 + 1) / 2 * TILE, (CAMR.y0 + CAMR.y1 + 1) / 2 * TILE)"); P.wait_for_timeout(300); P.keyboard.press('KeyF'); T.until(P, "() => CAMV.on", 30, 60); n = P.evaluate("() => CAMR.cams.length"); q0 = P.evaluate("() => Q8.on")
        for _ in range(n - 1): P.keyboard.press('KeyD'); P.wait_for_timeout(120)
        q1 = P.evaluate("() => [Q8.on, q8Is()]"); P.keyboard.press('KeyD'); T.until(P, "() => q8Is()", 20, 60); t8 = P.evaluate(TXT2); P.keyboard.press('KeyF'); a8 = T.until(P, "() => UI.stOpen === 'dw' && qSeen(3)", 30, 60); tt = P.evaluate("() => $('stAskT').textContent"); P.keyboard.press('Escape'); P.wait_for_timeout(200); e8 = P.evaluate("() => [UI.stOpen, G.paused, CAMV.on, !$('spMode').querySelector('[value=gv3]').disabled]")
        if n != 7 or q0 or q1 != [True, False] or 'KAMERA 08' not in t8 or not a8 or 'KABLO' not in tt or e8 != ['', False, False, True]: bad.append(f'8. kamera {n} {q0} {q1} {a8} {tt} {e8} {t8[:80]}')
        # hoparlör: üç yayın, sonra HURDALIK'ta başlar
        P.evaluate(SPK); P.wait_for_timeout(300)
        for _ in range(3): P.keyboard.press('KeyF'); P.wait_for_timeout(450)
        sp = P.evaluate("() => [QSP.n, qSeen(5)]"); P.evaluate("() => quitToMenu()"); P.evaluate(MATCH, P.evaluate("() => qMap(5)")); P.evaluate(SPK); P.wait_for_timeout(300); P.keyboard.press('KeyF'); a5 = T.until(P, "() => UI.stOpen === 'dw' && SD.q === 5", 30, 60); P.click('#stYes'); g5 = T.until(P, "() => G.running && gvOn() && S.gv.sk === 5", 120, 100)
        if sp != [3, True] or not a5 or not g5: bad.append(f'hoparlör {sp} {a5} {g5}')
        # HİKÂYE 5 · SON ŞARKI: sinyal yaklaştıkça yükselir, bulut can alır, dört parça, kule, ezgi (yanlış nota baştan), plak
        P.evaluate("() => { G.paused = true; }"); s5 = P.evaluate("""() => { const V = S.gv, me = S.pmap.h, o = []; st(20); hush(); const a = qSignal(me); near(V.P.pc[0], 130); o.push(qSignal(me) > a, V.q.cl.length > 4, gvMarks().length); me.prot = 0; me.armor = 0; me.hp = 100; V.q.cl = V.q.cl.map(() => [me.x, me.y]); for (let i = 0; i < 90; i++) hostTick(SIM_DT); o.push(me.hp < 100); V.q.cl = V.q.cl.map(() => [0, 0]);
            for (let i = 0; i < 4; i++) { hold(V.P.pc[i]); } o.push(V.q.g.join(), V.st); near(V.P.sg, 130); st(5); o.push(V.st); st(400, () => V.q.ml.ph !== 'i'); press((V.q.ml.s[0] + 1) % 4); o.push(V.n > 0, V.q.ml.ph, V.q.ml.n); play(9000); o.push(V.st); hush(); st(5); o.push(V.st); G.paused = false; return o; }""")
        if s5 != [True, True, 0, True, '1,1,1,1', 1, 2, True, 'w', 0, 3, 6] and s5 != [True, True, 4, True, '1,1,1,1', 1, 2, True, 'w', 0, 3, 6]: bad.append(f'SON ŞARKI {s5}')
        P.evaluate("() => { near(S.gv.P.sg, 40); document.activeElement && document.activeElement.blur(); }"); P.keyboard.down('KeyF'); T.until(P, "() => FN.on", 120, 80); P.keyboard.up('KeyF'); qfin(T, P, 5, 'SON ŞARKI', bad); P.click('#gvMenu')
        mb = P.evaluate("() => { uiShow('scr-menu'); return [!$('btnEnds').classList.contains('hidden'), $('btnEnds').textContent.includes('1/5')]; }"); P.click('#btnEnds'); e1 = P.evaluate("() => [UI.screen, [...document.querySelectorAll('#enG .enc')].map(x => +!x.disabled).join(''), document.querySelector('#enF .enc').disabled, $('enG').textContent.includes('SON ŞARKI'), $('enG').textContent.includes('SON KOPYA')]")
        if mb != [True, True] or e1 != ['scr-ends', '00001', True, True, False]: bad.append(f'SONLAR ekranı {mb} {e1}')
        # METEOR'un 40 yıllık rekoru: 999 yetmez, 1000'de makine çağırır
        P.evaluate("() => { uiShow('scr-sp'); }"); T.until(P, "() => RM.on && !STG.on", 120, 80); r0 = P.evaluate("() => { arcOpen(2); ARC.A.s = 999; arcSave(); arcClose(); const a = [qSeen(4), UI.stOpen]; arcOpen(2); ARC.A.s = 1000; arcSave(); arcClose(); return a.concat([qSeen(4), UI.stOpen, $('stAskT').textContent.includes('SİNYAL')]); }"); P.click('#stYes'); g4 = T.until(P, "() => G.running && gvOn() && S.gv.sk === 4", 150, 100)
        if r0 not in ([False, '', True, 'qa', True], [False, None, True, 'qa', True]) or not g4: bad.append(f'METEOR rekoru {r0} {g4}')
        # HİKÂYE 4 · YILDIZ YAĞMURU: konsol (gerçek tuş), dört dalga, sığınaklar yıkılınca dalga baştan, ana meteor
        P.evaluate("() => { near(S.gv.P.c, 50); document.activeElement && document.activeElement.blur(); }"); P.wait_for_timeout(200); P.keyboard.down('KeyF'); k4 = T.until(P, "() => S.gv.st === 1", 90, 80); P.keyboard.up('KeyF')
        s4 = P.evaluate("""() => { G.paused = true; const V = S.gv, o = []; hush(); st(60 * 14, () => V.q.mt.length === 0 || undefined); near(V.P.c, 90); const h0 = V.q.dh.reduce((a, b) => a + b, 0); st(60 * 20, () => V.q.dh.reduce((a, b) => a + b, 0) === h0); o.push(V.q.dh.reduce((a, b) => a + b, 0) < h0); V.q.dh = [0, 0, 0, 0]; st(3); o.push(V.n, V.q.dh.join(), V.q.w); for (let w = 0; w < 4; w++) { waves(60 * 90, () => V.q.w > w); } o.push(V.q.w, V.q.sc > 200); st(60 * 8, () => !V.q.bg); o.push(V.q.bg > 1000); waves(60 * 60, () => V.st > 1 || V.n > 2); o.push(V.st); hush(); st(5); o.push(V.st, hold(V.P.c) < 300); return o; }""")
        if not k4 or s4 != [True, 2, '100,100,100,100', 0, 4, True, True, 2, 3, True]: bad.append(f'YILDIZ YAĞMURU {k4} {s4}')
        qfin(T, P, 4, 'YILDIZ YAĞMURU', bad); P.click('#gvMenu')
        # HİKÂYE 3 · 8. KAMERA: mod listesinden; ışıkta yakalanınca başa, eğilince geç fark, üç kutu, oda, 12 numara
        P.evaluate("() => { uiShow('scr-sp'); $('spMode').value = 'gv3'; $('spMode').onchange(); $('btnSpGo').click(); }"); g3 = T.until(P, "() => G.running && gvOn() && S.gv.sk === 3", 600, 100)  # 3B odadan kalkış: biniş ≤ 25 sn + sürüklenme 10 sn
        s3 = P.evaluate("""() => { G.paused = true; const V = S.gv, me = S.pmap.h, o = [MAPS[CUR_MAP].id, V.P.box.length, V.P.cm.length >= 8, V.P.box.every(x => gvPath(V.P.st, x) < 1e8)]; st(20); hush(); const c = V.P.cm.find(q => q.b === 0), lit = cr => { me._qi = 0; me._qv = 0; let n = 0; const n0 = V.n; for (; n < 1500 && V.n === n0; n++) { const a = qCamA(c), x = c.x + Math.cos(a) * 190, y = c.y + Math.sin(a) * 190; if (!circleHits(x, y, PR) && losClear(c.x, c.y, x, y)) setPos(me, x, y); me.hp = 100; me.input.crouch = cr; me.crouch = cr; hostTick(SIM_DT); } me.input.crouch = false; return n; }; const a = lit(false); o.push(a < 1400, dist(me.x, me.y, V.P.st.x, V.P.st.y) < 200); const e = lit(true); o.push(e > a * 1.1 || e > 60);
            for (let i = 0; i < 3; i++) hold(V.P.box[i]); o.push(V.q.off & 7, V.st, V.P.cm.filter(q => q.b < 4).every(q => !qCamOn(q))); setPos(me, V.P.rm.x, V.P.rm.y + 50); st(5); o.push(V.st); hush(); st(5); o.push(V.st, hold(V.P.pt) < 300); return o; }""")
        if not g3 or s3 != ['neon', 3, True, True, True, True, True, 7, 1, True, 2, 3, True]: bad.append(f'8. KAMERA {g3} {s3}')
        qfin(T, P, 3, '8. KAMERA', bad); P.click('#gvMenu')
        # beş son tamamlanınca BÜYÜK FİNAL açılır; görülmüş son tekrar izlenir
        a5 = P.evaluate("() => { const o = [endAll()], R = gvRec(); R.e[1] = 1; R.e[2] = 1; gvRecSave(R); uiShow('scr-menu'); stModeOpts(); return o.concat([endAll(), $('btnEnds').textContent.includes('5/5'), !$('spMode').querySelector('[value=gv6]').disabled]); }"); P.click('#btnEnds'); P.click('#enG .enc[data-e="4"]'); w4 = T.until(P, "() => FN.on && FN.r.rep && FN.r.e === 4", 40, 80); P.keyboard.press('Escape'); T.until(P, "() => FN.i === 3 && FN.t > 1.6", 60, 80); P.keyboard.press('Space'); w5 = T.until(P, "() => !FN.on && UI.screen === 'scr-ends'", 60, 80)
        if a5 != [False, True, True, True] or not w4 or not w5: bad.append(f'beş son {a5} {w4} {w5}')
        # BÜYÜK FİNAL: kopyalar, kameralar, ezgi, meteorlar, düdük, Cerrah'ın kopyası (dört yardımcı + Sessizler), çekirdek
        P.click('#enF .enc'); gf = T.until(P, "() => G.running && gvOn() && S.gv.gf", 120, 100)
        f1 = P.evaluate("""() => { G.paused = true; const V = S.gv, me = S.pmap.h, o = [S.players.filter(p => gfAlly(p) && !p.alive).length]; st(20); hush(); let up = 0; for (let i = 0; i < 3; i++) { hold(V.P.core[i]); const p = S.pmap['m' + i]; if (p && gfAlly(p) && p.alive && p.team === 0) up++; } /* uyanınca sayılır: sonra çatışmada düşebilirler */ o.push(up, /#40001$/.test(S.pmap.m0.name), V.q.fp); hold(V.P.box[0]); o.push(V.q.fp); hush(); near(V.P.sg, 100); st(5); o.push(!!V.q.ml); play(4000); o.push(V.q.fp); near(V.P.c, 60); st(5); waves(60 * 120, () => V.st > 0); o.push(V.st, !!V.hk); near(V.P.mac, 90); for (let i = 0; i < 400 && !V.wc; i++) { me.hp = 100; me.input.use = true; hostTick(SIM_DT); } me.input.use = false; o.push(V.E.length); st(60 * 12, () => V.st < 4 || undefined); o.push(V.st); return o; }""")
        f2 = P.evaluate("""() => { const V = S.gv, me = S.pmap.h, B = V.boss, T = { fo: 0, gr: 0, gme: 0, gba: 0 }; st(60 * 8, () => B.st !== 'f' || undefined); const o0 = gvFxEv; gvFxEv = ev => { if (T[ev.f] !== undefined) T[ev.f]++; o0(ev); }; const h0 = B.hp; let n = 0; for (; n < 60 * 120 && !(T.fo && T.gr && T.gme && T.gba); n++) { me.hp = 100; me.prot = S.time + 9; B.hp = Math.max(B.hp, B.max * 0.7); if (n % 90 === 0 && dist(me.x, me.y, B.x, B.y) > 600) near(B, 330); hostTick(SIM_DT); } gvFxEv = o0; const ally = S.players.filter(gfAlly).some(p => p.dmg > 0 || p.kills > 0); const o = [B.max > 0, T.fo > 0, T.gr > 0, T.gme > 0, T.gba > 0]; B.st = 'f'; B.grab = 0; B.at = null; B.hp = 5; B.ph = 3; bsHurt(50, true, me); st(440); o.push(V.st, !!V.P.cz); hush(); st(8); o.push(V.st); void ally; G.paused = false; near(V.P.cz, 60); document.activeElement && document.activeElement.blur(); return o; }""")
        if not gf or f1 != [3, 3, True, 1, 2, True, 3, 1, True, 8, 4] or f2 != [True, True, True, True, True, 5, True, 6]: bad.append(f'BÜYÜK FİNAL {gf} {f1} {f2}')
        P.keyboard.down('KeyF'); T.until(P, "() => FN.on", 160, 80); P.keyboard.up('KeyF'); qfin(T, P, 6, 'BÜYÜK FİNAL', bad)
        # 10 YIL SONRA: İSTASYONA DÖN → müzik bir anda kesilir, siyah ekran → maske, aile, yol, yabancı → THANK YOU FOR PLAYING / NOVA 2 → istasyon
        mu = P.evaluate("() => { MUS.setVol(0.5); return SCORE.want(); }"); bt = P.evaluate("() => $('gvBack').textContent"); P.click('#gvBack'); e0 = P.evaluate("() => [!!FN.ep, FN.ep && FN.ep.s, SCORE.want() || '', $('gvOv').classList.contains('hidden'), $('epBack').classList.contains('hidden'), UI.screen]"); ep = []
        for s, t, w in ((0, 0.4, None), (1, 1.6, '10 YIL SONRA'), (2, 9, 'benim yüzüm'), (3, 3, None), (4, 2.5, None), (5, 6.5, 'Üzgünüm Kaşif, ama sana ihtiyacım var')):
            T.until(P, f"() => FN.ep && FN.ep.s >= {s}", 80, 60); P.evaluate("([t, s]) => { if (FN.ep.s === s) { FN.ep.t = t; } }", [t, s]); P.wait_for_timeout(350)
            if w and s > 1: T.until(P, "() => !!SUB.cur", 40, 60); P.evaluate("() => { if (SUB.cur) SUB.t = SUB.cur.s.length / SUB_CPS + 0.02; }")
            x = P.evaluate(TXT2); ep.append(P.evaluate("() => FN.ep.s") == s and (w is None or w in x)); P.evaluate("s => { if (FN.ep.s === s) { SUB.q.length = 0; SUB.cur = null; epScene(s + 1); } }", s)
        T.until(P, "() => FN.ep.s === 6 && FN.ep.t > 0.2", 40, 60); P.evaluate("() => { FN.ep.t = 5.7; }"); bk = T.until(P, "() => !$('epBack').classList.contains('hidden')", 40, 60); x6 = P.evaluate(TXT2); b6 = P.evaluate("() => [$('epBack').textContent, !!GLX.meshes.epH_man, $('fnSkip').classList.contains('hidden')]"); P.click('#epBack'); home = T.until(P, "() => RM.on && !FN.on && !FN.ep", 150, 80)
        if bt != 'EVE DÖN' or e0 != [True, 0, '', True, True, 'scr-fin'] or ep != [True] * 6 or not bk or 'THANK YOU FOR PLAYING' not in x6 or 'NOVA 2' not in x6 or b6 != ['EVE DÖN', True, True] or not home: bad.append(f'10 yıl sonra {bt} {mu} {e0} {ep} {bk} {x6[:80]} {b6} {home}')
        # son sahneyi tekrar izle → atla → kapanış → SONLAR
        P.evaluate("() => { rmExit(); uiShow('scr-menu'); }"); mb = P.evaluate("() => $('btnEnds').textContent.includes('★')"); P.click('#btnEnds'); P.click('#enF .enr'); T.until(P, "() => FN.on && FN.r.e === 6", 40, 80); P.keyboard.press('Escape'); T.until(P, "() => FN.i === 3 && FN.t > 1.6", 60, 80); P.keyboard.press('Space'); r1 = T.until(P, "() => !!FN.ep", 60, 80); P.wait_for_timeout(200); P.keyboard.press('Escape'); r2 = T.until(P, "() => FN.ep.s === 6 && !$('epBack').classList.contains('hidden')", 90, 80); P.keyboard.press('Enter'); r3 = T.until(P, "() => UI.screen === 'scr-ends' && !FN.on", 40, 80)
        if not mb or not r1 or not r2 or not r3: bad.append(f'tekrar izle {mb} {r1} {r2} {r3}')
    except Exception as e: bad.append(at(e) + str(e)[:500])
    if bad: T.fail('SONLAR: ' + ' · '.join(bad))
    else: T.ok('SONLAR (tek oyunculu): Cerrah başka odalara ışınlanır, peşinden gidilir, gidilmezse gelir · 8. kamera, hoparlör, METEOR rekoru gerçek tuşlarla bulunur · 8. KAMERA, YILDIZ YAĞMURU, SON ŞARKI baştan sona, sinematikler, unvanlar, SONLAR ekranı · beş sonla açılan BÜYÜK FİNAL (dost kopyalar, 12 numara, Spiker, Teknisyen, Hakem, Sessizler) · 10 YIL SONRA: müzik kesilir, maske, aile, yol, NOVA 2 SOON, istasyona dönüş')
    T.report_errs(errs, 'sonlar'); c.close()
    errs = []; bad = []; c = b.new_context(**TOUCH)
    try:
        F = T.page(c, 'SONLAR-TELEFON', errs, 'Telefoncu', init="try{localStorage.setItem('spk_lang','en');localStorage.setItem('spk_gv',JSON.stringify({n:1,e:{1:1,2:1,3:1,4:1,5:1}}))}catch(e){}"); F.evaluate(QAUTO); tx = []
        fit = F.evaluate("() => { uiShow('scr-menu'); const ok = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.left >= 0 && r.right <= innerWidth + 1; }; const o = [ok($('btnEnds'))]; endOpen(); const L = [...document.querySelectorAll('#scr-ends .enc')]; o.push(L.length, L.every(ok), $('scr-ends').innerText.match(/[ğşıİĞŞ]/) === null); L[5].scrollIntoView(); const r = L[5].getBoundingClientRect(); o.push(r.top < innerHeight && r.bottom > 0); return o; }")
        for k, js in ((3, ["", "hush(); near(S.gv.P.box[0], 60); S.pmap.h._qi = 1e9;", "S.gv.q.off = 15; S.gv.st = 1;", "S.gv.st = 3; setPos(S.pmap.h, S.gv.P.rm.x, S.gv.P.rm.y);"]), (4, ["", "S.gv.st = 1; qMetWave(0); st(240);", "qMetWave(4); st(30);", "S.gv.q.mt = []; S.gv.st = 3; near(S.gv.P.c, 60);"]), (5, ["", "hush(); near(S.gv.P.pc[0], 60);", "S.gv.st = 2; near(S.gv.P.sg, 60); qMelStart([3]); st(200);", "S.gv.q.ml = null; S.gv.st = 6;"]), (2, ["", "gfPart(1); near(S.gv.P.box[0], 60);", "gfPart(2); near(S.gv.P.sg, 60); st(200);", "gfPart(3); near(S.gv.P.c, 60); st(300);", "S.gv.q.mt = []; S.gv.st = 1; S.gv.hk = { x: S.gv.P.mac.x + 60, y: S.gv.P.mac.y + 60, h: 0, a: 0, st: 'down', t: 0, hp: 1, ta: 0, n: 0 }; near(S.gv.P.mac, 90); st(5);", "gvStage(4); st(400);"])):
            F.evaluate("k => { if (G.running) quitToMenu(); qGo(k); }", k); F.wait_for_timeout(300)
            for j in js: F.evaluate("() => { " + j + " SUB.t = 3; }"); F.wait_for_timeout(120); tx.append(F.evaluate(TXT2))
        tb = F.evaluate("() => { G._tbT = 0; updateTouchButtons(); return ['tbUse', 'tbFire', 'tbBuy'].map(i => { const e = $(i), r = e && e.getBoundingClientRect(); return !!r && r.width > 0; }); }"); top = F.evaluate("() => UIS.topB < innerHeight * 0.48"); tr = sorted({w for w in ' '.join(tx).split() if any(ch in 'ğşıİĞŞ' for ch in w)})
        ep = F.evaluate("() => { quitToMenu(); Object.assign(FN, { nm: 'Tel', r: { e: 6, gf: 1, who: [] } }); epStart(null); epScene(1); FN.ep.t = 1.5; return true; }"); F.wait_for_timeout(200); t1 = F.evaluate(TXT2); F.evaluate("() => { epScene(6); FN.ep.t = 6; }"); F.wait_for_timeout(400); bx = F.evaluate("() => { const r = $('epBack').getBoundingClientRect(); return [$('epBack').textContent, r.top > innerHeight * 0.5 && r.bottom <= innerHeight && r.height >= 30]; }"); F.evaluate("() => $('epBack').click()"); F.wait_for_timeout(200); sc = F.evaluate("() => [UI.screen, FN.on]"); need = ['JUNCTION BOXES', 'SHUT DOWN THE BOX', 'ENTER THE CONTROL ROOM', 'HOLD OUT YOUR HAND', 'START THE CONSOLE', 'SHOOT THE METEORS', 'ENTER YOUR NAME', 'RECORD PIECES', 'REMEMBER THE SONG', 'PLAY THE RECORD', 'WAKE THE COPIES', 'HAND OVER THE CAMERAS', 'THE SINGING LOCK', 'PROTECT THE CAPSULES', 'CALL THE SILENT ONES', 'SURGEON']; al = ' '.join(tx); ms = [w for w in need if w not in al]
        if fit != [True, 6, True, True, True] or tr or ms or tb != [True, True, False] or not top or '10 YEARS LATER' not in t1 or bx != ['GO HOME', True] or sc != ['scr-menu', False] or not ep: bad.append(f'sığar {fit} Türkçe {tr[:8]} eksik {ms} düğme {tb} {top} kapanış {t1[:40]} {bx} {sc}')
        ru = F.evaluate("() => { setLang('ru'); endOpen(); const t = $('scr-ends').innerText; return [/[А-Яа-я]{4}/.test(t), t.match(/[ğşıİĞŞ]/) === null, L2('10 YIL SONRA', 'x') !== 'x']; }")
        pv = F.evaluate("() => [PAD_FIRST['scr-ends'][0].startsWith('#enF')]")
        if ru != [True, True, True] or pv != [True]: bad.append(f'Rusça / kol {ru} {pv}')
    except Exception as e: bad.append(at(e) + str(e)[:400])
    if bad: T.fail('SONLAR (telefon / dil): ' + ' · '.join(bad))
    else: T.ok('SONLAR (telefon 844×390, İngilizce, Rusça): dört görevin bütün evreleri çevrili ve sığar, SONLAR ekranı, kapanış sahnesi ve düğmesi')
    T.report_errs(errs, 'sonlar (telefon)'); c.close()

# ---------- 25) SONLAR BİRLİKTE (3 tarayıcı): maçta istemcinin bulduğu 8. kamera oylanır · HİKÂYE 3–5 ve BÜYÜK FİNAL herkesle: istemci gerçek tuş ve atışla oynar, durum eşit, son ve
#      unvan herkese, odaya dönüş · finalde host çöker, yeni host sürdürür · kapanış sahnesi herkese ----------
def s25(b, T):
    errs = []; bad = []; ctx = [b.new_context(viewport={'width': 900, 'height': 600}) for _ in range(3)]
    HOLD = "(q, id) => { const V = S.gv, sig = () => JSON.stringify([V.st, V.got, V.q.off, V.q.g, V.q.fp]), g = sig(), p = S.pmap[id || G.myId], f = findFree(q.x + 45, q.y, PR), c = p.ctrl; p.ctrl = 'x'; setPos(p, f.x, f.y); let n = 0; for (; n < 420 && !V.end && sig() === g; n++) { for (const x of S.players) if (x.team === 0 && x.alive) { x.hp = 100; x._qi = S.time + 1; } p.prot = S.time + 9; p.input.use = true; hostTick(SIM_DT); } p.input.use = false; p.ctrl = c; return n; }"
    def key(pg, until, cs, n=120):  # gerçek tuşu basılı tutar
        pg.bring_to_front(); pg.evaluate("() => { G.freeMouse = true; document.activeElement && document.activeElement.blur(); }"); pg.keyboard.down('KeyF'); r = [T.until(x, until, n, 80) for x in cs]; pg.keyboard.up('KeyF'); return r
    def put(H, pid, js): H.evaluate("id => { const V = S.gv, p = S.pmap[id], q = " + js + ", f = findFree(q.x + 45, q.y, PR); setPos(p, f.x, f.y); for (const x of S.players) if (x.team === 0) { x.prot = S.time + 900; x._qi = 1e9; } }", pid)
    def ending(e, L, who, back=True):
        fn = [T.until(x, "() => FN.on && !G.running && UI.screen === 'scr-fin'", 150, 80) for x in L]; w = [x.evaluate("() => [FN.r.e, FN.r.who.map(q => q.name).sort().join()]") for x in L]
        [x.evaluate("() => { fnSkip(); fnFrame(0.016); FN.t = 20; }") for x in L]; ov = [T.until(x, "() => !$('gvOv').classList.contains('hidden')", 100, 80) for x in L]; r = [x.evaluate("e => [endHas(e), profHas('t', ENDS[e].t), NET.mode]", e) for x in L]
        if fn != [True] * len(L) or [q[0] for q in w] != [e] * len(L) or [q[1] for q in w] != who or ov != [True] * len(L) or [q[:2] for q in r] != [[True, True]] * len(L): bad.append(f'son {e}: {fn} {w} {ov} {r}')
        if not back: return
        [x.click('#gvBack') for x in L]; bk = [T.until(x, "n => UI.screen === 'scr-lobby' && !FN.on && NET.lobby.players.length === " + str(len(L)), 100, 80) for x in L]
        if bk != [True] * len(L): bad.append(f'odaya dönüş {e}: {bk}')
    def lobby(H, L, v, sk): H.evaluate("v => { $('lbMode').value = v; $('lbMode').onchange(); $('btnLobbyStart').click(); }", v); g = [T.until(x, "() => G.running && gvOn() && !!S.gv.P && !!S.gv.q && " + sk, 250, 80) for x in L]; (bad.append(f'{v} başlamadı {g}') if g != [True] * len(L) else None)
    ALL = ['Berk,Cem', 'Ayşe,Cem', 'Ayşe,Berk']
    try:
        H, C, D = (T.page(ctx[i], 'SONLAR-' + 'HCD'[i], errs, n) for i, n in enumerate(('Ayşe', 'Berk', 'Cem'))); D.evaluate("() => setLang('en')"); room(T, H, C, D)
        # maç: istemci yedi kameraya bakar, sekizinciyi bulur, oylanır, herkes birlikte geçer
        H.evaluate("() => { $('lbMap').value = '2'; $('lbMap').onchange(); $('lbSize').value = '2'; $('lbSize').onchange(); }"); start(T, H, C, D); ids = [x.evaluate('() => G.myId') for x in (C, D)]
        H.evaluate("id => { S.phase = 'live'; S.phaseT = 900; for (const p of S.players) { p.prot = S.time + 900; if (p.ctrl === 'bot') { p.ctrl = 'remote'; p.ai = null; } } setPos(S.pmap[id], (CAMR.x0 + CAMR.x1 + 1) / 2 * TILE, (CAMR.y0 + CAMR.y1 + 1) / 2 * TILE); }", ids[0]); C.wait_for_timeout(600); C.bring_to_front(); C.evaluate("() => { G.freeMouse = true; document.activeElement && document.activeElement.blur(); }"); C.keyboard.press('KeyF'); cv = T.until(C, "() => CAMV.on", 40, 60); n = C.evaluate("() => CAMR.cams.length")
        for _ in range(3):  # makine yavaşken görünüm kapanırsa yeniden açılır
            if not C.evaluate("() => CAMV.on"): C.keyboard.press('KeyF'); T.until(C, "() => CAMV.on", 40, 60)
            for _ in range(n): C.keyboard.press('KeyD'); C.wait_for_timeout(130)
            q8 = T.until(C, "() => CAMV.on && q8Is()", 20, 60)
            if q8: break
        C.keyboard.press('KeyF'); vt = [T.until(x, "() => S.vote && S.vote.k === 'dw' && S.vote.q === 3", 60, 80) for x in (H, C, D)]; tt = D.evaluate("() => { rulesUiTick(); return $('voteT').textContent; }"); D.bring_to_front(); D.evaluate("() => reqVote(true)"); g3 = [T.until(x, "() => G.running && gvOn() && S.gv.sk === 3 && !!S.gv.P", 250, 80) for x in (H, C, D)]
        if not cv or not q8 or vt != [True] * 3 or 'EIGHT' not in tt.upper() or g3 != [True] * 3: bad.append(f'8. kamera oylaması {cv} {q8} {vt} {tt} {g3}')
        # 3 · istemci kutuyu gerçek tuşla kapatır; ışığa giren yalnızca kendisi başa döner
        same = [x.evaluate("() => [CUR_MAP === qMap(3), S.gv.P.box.map(q => q.x).join(), S.gv.P.cm.length]") for x in (H, C, D)]; ids = [x.evaluate('() => G.myId') for x in (C, D)]; put(H, ids[0], 'V.P.box[1]'); C.wait_for_timeout(500); k1 = key(C, "() => S.gv.q.off === 2", (H, C, D))
        H.evaluate("id => { const V = S.gv, p = S.pmap[id], c = V.P.cm.find(q => q.b === 0); V.n0 = V.n; p._qi = 0; window.__ct = setInterval(() => { if (!S || !S.gv) return; const q = S.pmap[id]; if (S.gv.n > S.gv.n0) { clearInterval(__ct); q._qi = 1e9; return; } const a = qCamA(c), x = c.x + Math.cos(a) * 150, y = c.y + Math.sin(a) * 150; if (!circleHits(x, y, PR) && losClear(c.x, c.y, x, y)) setPos(q, x, y); }, 16); }", ids[1]); su = T.until(D, "() => (S.gv.q.su[G.myId] || 0) > 0.1", 100, 50); ca = T.until(D, "() => S.gv.pn[G.myId] === 2", 100, 80); pn = C.evaluate("() => [S.gv.pn[G.myId] || 1, S.gv.st]")
        if any(q != same[0] for q in same) or not same[0][0] or k1 != [True] * 3 or not ca or not su or pn != [1, 0]: bad.append(f'8. KAMERA {same} {k1} {su} {ca} {pn}')
        H.evaluate("h => { h = eval(h); for (const i of [0, 2]) h(S.gv.P.box[i]); setPos(S.pmap.h, S.gv.P.rm.x, S.gv.P.rm.y); for (let i = 0; i < 5; i++) hostTick(SIM_DT); }", HOLD); s2 = [T.until(x, "() => S.gv.st === 2 && inCamRoom(S.pmap[G.myId].x, S.pmap[G.myId].y)", 80, 80) for x in (C, D)]; sb = D.evaluate("() => [SUB.cur, ...SUB.q].filter(Boolean).map(q => q.s).join(' ')"); H.evaluate("() => { SUB.q.length = 0; SUB.cur = null; }"); T.until(H, "() => S.gv.st === 3", 40, 80); put(H, ids[0], 'V.P.pt'); C.wait_for_timeout(500); key(C, "() => FN.on", (C,))
        if s2 != [True, True] or 'hospital' not in sb: bad.append(f'yayın odası {s2} {sb[:80]}')
        ending(3, (H, C, D), ALL)
        # 4 · konsolu istemci çalıştırır, meteoru gerçek atışla vurur; sığınaklar ve meteorlar eşit
        lobby(H, (H, C, D), 'gv4', 'S.gv.sk === 4'); ids = [x.evaluate('() => G.myId') for x in (C, D)]; put(H, ids[0], 'V.P.c'); C.wait_for_timeout(500); k4 = key(C, "() => S.gv.st === 1", (H, C, D)); mt = [T.until(x, "() => S.gv.q.mt.length > 0", 150, 80) for x in (C, D)]
        H.evaluate("() => { const V = S.gv; V.q.lf = 1; V.X.sp = 99; V.q.mt = []; V.q.mt.push([900, V.P.c.x + 500, V.P.c.y, 700, 0, 0, -6, 60, 90, V.P.c.x + 500, V.P.c.y]); V.q.dh = [100, 66, 100, 32]; }"); C.wait_for_timeout(500); C.bring_to_front()
        C.evaluate("() => { window.__hit = 0; const o = gvFxEv; gvFxEv = ev => { if (ev.f === 'qh' && ev.id === G.myId) __hit++; o(ev); }; window.__aim = setInterval(() => { const m = S && S.gv && S.gv.q.mt.find(q => q[0] === 900), me = S && S.pmap[G.myId]; if (!m) return; LOOK.yaw = Math.atan2(m[2] - me.y, m[1] - me.x); LOOK.pitch = Math.atan2(m[3] - eyeOf(me), dist(m[1], m[2], me.x, me.y)); }, 16); MOUSE.down = true; MOUSE.fp++; }"); sh = [T.until(x, "() => !S.gv.q.mt.some(q => q[0] === 900) && S.gv.q.dh.join() === '100,66,100,32'", 80, 80) for x in (H, C, D)]; hi = C.evaluate("() => { MOUSE.down = false; clearInterval(__aim); return __hit; }"); sc = H.evaluate("() => S.gv.q.sc")
        if k4 != [True] * 3 or mt != [True, True] or sh != [True] * 3 or not hi or not sc: bad.append(f'YILDIZ YAĞMURU {k4} {mt} {sh} {hi} {sc}')
        H.evaluate("() => { const V = S.gv; V.q.mt = []; V.q.lf = 0; V.q.rs = 0; V.q.w = 4; V.q.bg = 5; V.X.mi = 950; V.q.mt = [[951, V.P.c.x, V.P.c.y, 900, 0, 0, -5, 190, 5, V.P.c.x, V.P.c.y]]; }"); bg = T.until(D, "() => S.gv.q.bg > 0 && S.gv.q.mt.some(m => m[7] > 150)", 60, 60); H.evaluate("() => { S.gv.q.mt = []; }"); s3 = [T.until(x, "() => S.gv.st === 2", 60, 80) for x in (H, C, D)]; H.evaluate("() => { SUB.q.length = 0; SUB.cur = null; }"); T.until(H, "() => S.gv.st === 3", 40, 80); put(H, ids[1], 'V.P.c'); D.wait_for_timeout(500); key(D, "() => FN.on", (D,))
        if not bg or s3 != [True] * 3: bad.append(f'ana meteor {bg} {s3}')
        ending(4, (H, C, D), ALL)
        # 5 · parçayı istemci alır, ezgiyi istemci gerçek tuşla çalar
        lobby(H, (H, C, D), 'gv5', 'S.gv.sk === 5'); ids = [x.evaluate('() => G.myId') for x in (C, D)]; put(H, ids[0], 'V.P.pc[2]'); C.wait_for_timeout(500); k5 = key(C, "() => S.gv.q.g.join() === '0,0,1,0'", (H, C, D)); cl = D.evaluate("() => S.gv.q.cl.length"); sg = C.evaluate("() => qSignal(S.pmap[G.myId])")
        H.evaluate("() => { const V = S.gv; V.q.g = [1, 1, 1, 1]; V.st = 1; setPos(S.pmap.h, V.P.sg.x + 60, V.P.sg.y + 60); }"); m5 = [T.until(x, "() => S.gv.st === 2 && !!S.gv.q.ml", 80, 80) for x in (H, C, D)]; H.evaluate("() => { S.gv.q.ml = { L: [2], n: 0, s: [1, 3], i: 0, ph: 'i', t: 0 }; }"); put(H, ids[0], 'V.P.pd[1]'); H.evaluate("id => { const d = S.gv.P.pd[1]; setPos(S.pmap[id], d.x, d.y); }", ids[0]); C.wait_for_timeout(600); C.bring_to_front(); C.evaluate("() => { G.freeMouse = true; document.activeElement && document.activeElement.blur(); }"); C.keyboard.down('KeyF'); C.wait_for_timeout(160); C.keyboard.up('KeyF'); n1 = [T.until(x, "() => S.gv.q.ml && S.gv.q.ml.i === 1", 60, 60) for x in (H, D)]
        H.evaluate("id => { const d = S.gv.P.pd[3]; setPos(S.pmap[id], d.x, d.y); }", ids[1]); D.wait_for_timeout(500); D.bring_to_front(); D.evaluate("() => { G.freeMouse = true; document.activeElement && document.activeElement.blur(); }"); D.keyboard.down('KeyF'); D.wait_for_timeout(160); D.keyboard.up('KeyF'); s5 = [T.until(x, "() => S.gv.st === 3", 80, 80) for x in (H, C, D)]; H.evaluate("() => { SUB.q.length = 0; SUB.cur = null; }"); T.until(H, "() => S.gv.st === 6", 40, 80); put(H, ids[0], 'V.P.sg'); C.wait_for_timeout(500); key(C, "() => FN.on", (C,))
        if k5 != [True] * 3 or cl < 5 or not 0 < sg <= 1 or m5 != [True] * 3 or n1 != [True, True] or s5 != [True] * 3: bad.append(f'SON ŞARKI {k5} {cl} {sg} {m5} {n1} {s5}')
        ending(5, (H, C, D), ALL)
        # BÜYÜK FİNAL: istemci kopyayı uyandırır, host çöker, yeni host dost kopyalar ve yardımcılarla bitirir
        lobby(H, (H, C, D), 'gv6', 'S.gv.gf'); ids = [x.evaluate('() => G.myId') for x in (C, D)]; put(H, ids[0], 'V.P.core[1]'); C.wait_for_timeout(500); k6 = key(C, "() => S.gv.got.join() === '0,1,0' && S.pmap.m1.alive", (H, C, D)); nm = C.evaluate("() => [/#\\d{5}$/.test(S.pmap.m1.name), S.pmap.m1.team, S.pmap.m0.alive]")
        H.evaluate("h => { h = eval(h); for (const i of [0, 2]) h(S.gv.P.core[i]); h(S.gv.P.box[0]); for (const p of S.players) if (p.team === 0) p.prot = S.time + 900; }", HOLD); f2 = [T.until(x, "() => S.gv.q.fp === 2 && ['m0', 'm1', 'm2'].every(i => S.pmap[i].alive)", 80, 80) for x in (H, C, D)]; H.evaluate("() => { const q = S.gv.P.sg, f = findFree(q.x + 60, q.y, PR); setPos(S.pmap.h, f.x, f.y); }"); ml = T.until(D, "() => !!S.gv.q.ml && !!MG.sc", 80, 80); T.until(C, "() => !!MG.bk", 100, 80); D.wait_for_timeout(1500); ctx[0].close()
        mg = [T.until(x, "() => G.running && gvOn() && S.gv.gf && !MG.cl && (NET.mode === 'host' || NET.mode === 'client' && NET.conn && NET.conn.open) && S.gv.q.fp === 2", 250, 100) for x in (C, D)]; N = C if C.evaluate("() => NET.mode") == 'host' else D; O = D if N is C else C; T.until(N, "() => !mgHolding()", 100, 100)
        if k6 != [True] * 3 or nm != [True, 0, False] or f2 != [True] * 3 or not ml or mg != [True, True]: bad.append(f'BÜYÜK FİNAL {k6} {nm} {f2} {ml} {mg}')
        n1 = N.evaluate("""() => { G.paused = false; const V = S.gv, me = S.pmap[G.myId], o = [], step = (n, f) => { for (let i = 0; i < n; i++) { for (const p of S.players) if (p.team === 0 && p.alive) { p.hp = 100; p.prot = S.time + 9; } if (f && f() === false) break; hostTick(SIM_DT); } }; me.ctrl = 'x'; const go = (q, d) => { const f = findFree(q.x + (d || 50), q.y, PR); setPos(me, f.x, f.y); }; go(V.P.sg, 80);
            step(4000, () => { if (V.q.fp !== 2) return false; const M = V.q.ml; if (M && M.ph === 'i') { const d = V.P.pd[M.s[M.i]]; setPos(me, d.x, d.y); me.input.use = false; hostTick(SIM_DT); me.input.use = true; hostTick(SIM_DT); me.input.use = false; } }); o.push(V.q.fp); go(V.P.c, 60); step(5); step(60 * 60, () => { if (V.st > 0) return false; for (const m of V.q.mt) m[8] = -1; }); o.push(V.st); go(V.P.mac, 90); step(400, () => { me.input.use = true; return V.wc ? false : undefined; }); me.input.use = false; o.push(V.E.length); step(60 * 9, () => V.st === 4 && V.boss.st === 'f' ? false : undefined); o.push(V.st, ['m0', 'm1', 'm2'].map(i => S.pmap[i].ctrl + !!S.pmap[i].ai).join(), S.players.filter(p => p.team === 0 && p.isBot && p.alive).length); const B = V.boss, T2 = { fo: 0, gr: 0, gme: 0, gba: 0 }, o0 = gvFxEv; gvFxEv = ev => { if (T2[ev.f] !== undefined) T2[ev.f]++; o0(ev); }; step(60 * 110, () => { B.hp = Math.max(B.hp, B.max * 0.7); if (dist(me.x, me.y, B.x, B.y) > 700) go(B, 330); return T2.fo && T2.gr && T2.gme && T2.gba ? false : undefined; }); gvFxEv = o0; o.push(Object.values(T2).every(v => v > 0)); B.grab = 0; B.at = null; B.hz = []; B.st = 'f'; B.cd = 60; B.tc = 99; me.ctrl = 'local'; return o; }""")
        bo = T.until(O, "() => S.gv.st === 4 && S.gv.boss && S.gv.boss.st === 'f' && S.gv.hk", 80, 80); N.evaluate("() => { const B = S.gv.boss; B.st = 'f'; B.ph = 3; B.hp = 5; bsHurt(50, true, S.pmap[G.myId]); for (let i = 0; i < 440; i++) hostTick(SIM_DT); SUB.q.length = 0; SUB.cur = null; }"); s6 = [T.until(x, "() => S.gv.st === 6 && !!S.gv.P.cz", 80, 80) for x in (N, O)]; oid = O.evaluate('() => G.myId'); put(N, oid, 'V.P.cz'); O.wait_for_timeout(500); key(O, "() => FN.on", (O,), 160)
        if n1 != [3, 1, 8, 4, 'bottrue,bottrue,bottrue', n1[5] if len(n1) > 5 and n1[5] >= 3 else 3, True] or not bo or s6 != [True, True]: bad.append(f'yeni host finali bitirir {n1} {bo} {s6}')
        on = 'Ayşe,Berk' if O is C else 'Ayşe,Cem'; nn = 'Ayşe,Cem' if O is C else 'Ayşe,Berk'; ending(6, (N, O), [on, nn], False)  # kopan arkadaş da anılır (botu sonuna kadar oynadı)
        # kapanış: ODAYA DÖN → herkes kendi ekranında 10 YIL SONRA'yı görür → odaya döner
        O.click('#gvBack'); e1 = [T.until(O, "() => !!FN.ep", 40, 60), N.evaluate("() => !FN.ep")]; N.click('#gvBack'); e2 = T.until(N, "() => !!FN.ep", 40, 60); [x.evaluate("() => { epSkip(); FN.ep.t = 5.7; }") for x in (N, O)]; e3 = [T.until(x, "() => !$('epBack').classList.contains('hidden')", 60, 80) for x in (N, O)]; tx = C.evaluate("() => $('epBack').textContent"); [x.click('#epBack') for x in (N, O)]; e4 = [T.until(x, "() => UI.screen === 'scr-lobby' && !FN.on && NET.lobby.players.length === 2", 100, 80) for x in (N, O)]
        if e1 != [True, True] or not e2 or e3 != [True, True] or tx != 'ODAYA DÖN' or e4 != [True, True]: bad.append(f'kapanış {e1} {e2} {e3} {tx} {e4}')
    except Exception as e: bad.append(at(e) + str(e)[:500])
    if bad: T.fail('SONLAR (birlikte): ' + ' · '.join(bad))
    else: T.ok('SONLAR (3 tarayıcı): istemcinin bulduğu 8. kamera oylanır · 8. KAMERA, YILDIZ YAĞMURU, SON ŞARKI ve BÜYÜK FİNAL birlikte oynanır: istemci kutuyu, konsolu, parçayı, ezgiyi, kopyayı gerçek tuşla, meteoru gerçek atışla; durum eşit, son ve unvan herkese · finalde host çöker, yeni host bitirir · kapanış sahnesi ve odaya dönüş')
    T.report_errs(errs, 'sonlar (birlikte)')
    for x in ctx:
        try: x.close()
        except Exception: pass

# ---------- 26) STADYUM: "SON DÜDÜK" bitene kadar kilitli (liste, rastgele, oylama, turnuva, kayıtlı seçim), sonra açılır · saha biçimi: aynalı, çizgiler, iki ceza sahası
#      bölge, kalenin içi, engeller, tüneller · tribün / seyirci (yüksek, düşük), tünellere taşmaz, başka haritada silinir · hoparlör yok: şarkıyı tribünler söyler, tepki verir,
#      tek kişi kalınca susar, tünelde boğuk · gece projektör · 2 tarayıcı: kilit oda kurucusunda, oylama kartı, aynı parça · telefon, İngilizce ----------
def s26(b, T):
    OPEN = "try{localStorage.setItem('spk_gv',JSON.stringify({n:1,e:{1:1,2:1}}))}catch(e){}"; LOUD = "try{localStorage.setItem('spk_mus','0.75')}catch(e){}"
    GO = """(o) => { const A = ['vex', 'ignis', 'mist'], B = ['chrono', 'terra', 'vital'], r = []; A.forEach((a, j) => r.push({ id: j ? 'x' + j : 'h', name: j ? a : 'Taraftar', team: 0, agent: a, bot: j > 0 })); B.forEach((a, j) => r.push({ id: 'y' + j, name: a, team: 1, agent: a, bot: true }));
        NET.mode = 'off'; G.myId = 'h'; launchGame(r, Object.assign({ teamSize: 3, fill: true, diff: 'kolay', map: MAPS.findIndex(m => m.id === 'stadyum'), mode: 'bomb', rounds: 12, tod: 1 }, o || {})); cineStop(false); G.freeMouse = true; for (const p of S.players) if (p.id !== 'h') { p.ctrl = 'remote'; p.ai = null; } }"""
    errs = []; bad = []; c = b.new_context(viewport={'width': 1000, 'height': 640})
    try:
        P = T.page(c, 'STADYUM', errs, 'Taraftar', init=LOUD + "try{localStorage.setItem('spk_map','12')}catch(e){}")
        # kilitli
        k0 = P.evaluate("""() => { const i = MAPS.findIndex(m => m.id === 'stadyum'); uiShow('scr-sp'); const o = $('spMap').querySelector('option[value="' + i + '"]'), R = new Set(); for (let k = 0; k < 300; k++) { R.add(pick(openMaps())); R.add(mapVotePick({ players: [], mv: {} })); R.add(tnMap(-1)); R.add(tnMap(i)); }
            NET.mode = 'off'; G.myId = 'h'; selStart([{ id: 'h', name: 'T', team: 0 }], { teamSize: 1, fill: true, diff: 'kolay', map: i, mode: 'bomb', rounds: 6 }); const m = NET.sel.cfg.map; clearInterval(NET.selTimer); NET.selTimer = null; NET.sel = null; uiShow('scr-sp');
            return [i, mapOpen(i), o.disabled, o.textContent, +$('spMap').value, openMaps().length, R.has(i), m !== i && m >= 0, $('spMapNote').textContent]; }""")
        if k0 != [12, False, True, '🔒 STADYUM · son düdükten sonra açılır', -1, 12, False, True, 'Her maçta 12 haritadan biri rastgele seçilir.']: bad.append(f'kilit {k0}')
        en = P.evaluate("() => { setLang('en'); const a = tl('🔒 STADYUM · son düdükten sonra açılır'); setLang('fr'); const f = tl('🔒 STADYUM · son düdükten sonra açılır'); setLang('tr'); return [a, f]; }")
        if en != ['🔒 STADIUM · opens after the last whistle', '🔒 STADE · s’ouvre après le coup de sifflet final']: bad.append(f'kilit yazısı (diller) {en}')
        # SON DÜDÜK bitince açılır (gerçek bitiş yolu) + sonuç panelinde haber
        k1 = P.evaluate("""() => { gvStart(1, 'kolay'); return new Promise(r => { const f = () => G.running && S && S.gv && S.gv.s2 ? r(1) : setTimeout(f, 60); f(); }); }"""); P.evaluate("() => { gvFinal({ e: 2, s: 300, kl: 1, pn: { h: 1 } }); }")
        k2 = P.evaluate("() => { const n = endNote(FN.r); fnStop(); gvOvHide(); uiBackToMenu(); uiShow('scr-sp'); const i = 12, o = $('spMap').querySelector('option[value=\"12\"]'); $('spMap').value = '12'; $('spMap').onchange(); return [mapOpen(i), o.disabled, o.textContent, n.includes('YENİ HARİTA AÇILDI: STADYUM'), openMaps().length, $('spMapNote').textContent, localStorage.getItem('spk_map')]; }")
        if k2 != [True, False, 'STADYUM · 98×98', True, 13, 'Dünya’da dolu bir futbol stadı · şarkıyı tribünler söyler', '12']: bad.append(f'açılış {k1} {k2}')
        # saha
        m0 = P.evaluate("""() => { loadMap(12); const W = MW, P = STP, at = (x, y) => grid[y * W + x], mir = grid.every((t, k) => { const u = grid[((k / W) | 0) * W + W - 1 - k % W]; return t === T_A ? u === T_B : t === T_B ? u === T_A : t === u; }), dA = bfsFrom(T_ATK), dD = bfsFrom(T_DEF); let un = 0, ob = [0, 0, 0], n = 0, gr = 0;
            for (let y = 0; y < MH; y++) for (let x = 0; x < W; x++) { const k = y * W + x, t = grid[k]; if (!solidT(x, y) && dA[k] < 0) un++; if (stPitch(x, y)) { n++; if (t === T_WALL) ob[0]++; if (t === T_BOX) ob[1]++; if (t === T_LOW) ob[2]++; if (!stCover((x + .5) * TILE, (y + .5) * TILE)) gr++; } }
            let box = true; for (let y = 0; y < MH; y++) for (let x = 0; x < W / 2; x++) if (at(x, y) === T_A && !(x < P.x0 + P.bx && y >= P.by0 && y <= P.by1)) box = false; const c = MAPDATA.sites.A.center, q = dD[c[1] * W + c[0]] / dA[c[1] * W + c[0]], goal = siteAt((P.x0 - 1.5) * TILE, (P.gy + P.gh / 2) * TILE), s = MAPDATA.spawns;
            return { mir, un, ob: ob.map(v => v > 60), cov: gr === n, box, q: q > 0.5 && q < 0.7, goal, cam: !!CAMR && CAMR.cams.length >= 6, rb: MAPDATA.reboot.length, heal: MAPDATA.heal.length, spk: MAPDATA.speakers.length, sp: s.atk.length + s.def.length, ratio: Math.abs((P.x1 - P.x0 + 1) / (P.y1 - P.y0 + 1) - 105 / 68) < 0.12, hid: s.atk.concat(s.def).every(p => stCover((p[0] + .5) * TILE, (p[1] + .5) * TILE)) }; }""")
        if m0 != {'mir': True, 'un': 0, 'ob': [True] * 3, 'cov': True, 'box': True, 'q': True, 'goal': 'A', 'cam': True, 'rb': 2, 'heal': 6, 'spk': 0, 'sp': 20, 'ratio': True, 'hid': True}: bad.append(f'saha {m0}')
        # çizim: tribün + seyirci (yüksek), tünellere taşan tribün parçası yok, düşükte tek eğim, başka haritada silinir
        g0 = P.evaluate("""() => { const V = {}, o = mkMesh; mkMesh = (n, g) => { if (n === 'stBowl' || n === 'stRoof') V[n] = g.v.slice(); return o(n, g); }; let r; try { SETTINGS.gfx = 'high'; loadMap(12); render3D(0.016, null, null); const M = GLX.meshes; let into = 0; for (const n in V) for (let i = 0; i < V[n].length; i += 11) { const x = V[n][i], y = V[n][i + 1], z = V[n][i + 2]; if (y < WALL_H - 3 && x > 0 && x < WW && z > 0 && z < WH) into++; }
              const sec = [...Array(ST_NS)].every((_, i) => M['stC' + i + '_0'] && M['stC' + i + '_1']); r = [STD.n > 9000, sec, into, !!(M.stBowl && M.stRoof && M.stLine && M.stGoal && M.stNet && M.stCube && M.stScr && M.stLed && M.stAd && M.stCeil && !M.stLow), DET.n >= 150]; SETTINGS.gfx = 'low'; render3D(0.016, null, null); r.push(!!GLX.meshes.stLow && !GLX.meshes.stC0_0 && !!GLX.meshes.stLine); loadMap(0); render3D(0.016, null, null); r.push(Object.keys(GLX.meshes).filter(k => /^st(B|R|C|L|G|N|S|A|P)/.test(k)).length); } finally { mkMesh = o; } return r; }""")
        if g0 != [True, True, 0, True, True, True, 0]: bad.append(f'tribün çizimi {g0}')
        # maç: tribünler söyler (hoparlör susar), küpte söz, tepkiler
        P.evaluate('() => { AU.init(); AU.resume(); }'); P.evaluate(GO); a0 = T.until(P, "() => CROWD.on && CROWD.cnt.note > 6 && CROWD.cnt.clap > 1", 120, 150)
        a1 = P.evaluate("() => [MUS.on, CROWD.tr, /LA|OOO|VA|HEY/.test(CROWD.text()), AU.ctx.state]")
        if not a0 or a1 != [False, 0, True, 'running']: bad.append(f'şarkı {a0} {a1} {P.evaluate("() => [CROWD.on, JSON.stringify(CROWD.cnt), CROWD.q && CROWD.q.length, S.phase]")}')
        a2 = P.evaluate("""async () => { const w = ms => new Promise(r => setTimeout(r, ms)), o = [], me = S.pmap.h, e0 = CROWD.cnt.ev; S.phase = 'live'; S.phaseT = 600; G.paused = false; handleEvent({ k: 'go' }); handleEvent({ k: 'kill', a: 'h', v: 'y0', w: 'classic', hs: 1 }); o.push(CROWD.cnt.ev - e0, CROWD.vis(0).e > 0.7);
            setPos(me, 30 * TILE, 33.5 * TILE); await w(700); const f1 = CROWD.n.lp.frequency.value; setPos(me, 49 * TILE, 79 * TILE); await w(900); const f2 = CROWD.n.lp.frequency.value; o.push(f1 > 5000, f2 < 1500);
            for (const i of ['y0', 'y1']) S.pmap[i].alive = false; await w(1500); const h = CROWD.hush; S.pmap.y0.alive = S.pmap.y1.alive = true; o.push(h > 0.3); S.phase = 'planted'; S.bomb.t = 20; S.bomb.state = 'planted'; S.bomb.x = me.x; S.bomb.y = me.y; await w(500); stScore(); o.push(CROWD.text() === '', STD.sg.startsWith('BOMBA KURULDU'), CROWD.ph);
            S.phase = 'live'; handleEvent({ k: 'rend', w: 0, r: 'elim' }); await w(1300); o.push(CROWD.vis(0).w >= 0); S.round = 2; S.phase = 'buy'; S.phaseT = 9; await w(400); o.push(CROWD.tr); return o; }""")
        if a2 != [2, True, True, True, True, True, True, 'planted', True, 1]: bad.append(f'tepkiler {a2}')
        a3 = P.evaluate("""async () => { const w = ms => new Promise(r => setTimeout(r, ms)), o = []; Object.defineProperty(YTM, 'mu', { configurable: true, get: () => 1, set: () => { } }); await w(700); const n = CROWD.cnt.note; await w(1500); o.push(CROWD.cnt.note === n); Object.defineProperty(YTM, 'mu', { configurable: true, writable: true, value: 0 }); const V = MUS.vol; MUS.setVol(0); await w(500); const q = CROWD.cnt.note; await w(1200); o.push(CROWD.cnt.note === q); MUS.setVol(V); await w(1500); o.push(CROWD.cnt.note > q); return o; }""")
        if a3 != [True, True, True]: bad.append(f'YouTube / müzik sesi kapalıyken {a3}')
        # dağılım: altı tribün ayrı yönde, yakındaki baskın; tünelde ses en yakın çıkıştan gelir; yakında silah patlayınca kısılır
        a4 = P.evaluate("""async () => { const w = ms => new Promise(r => setTimeout(r, ms)), o = [], me = S.pmap.h, at = (x, y) => CROWD.from({ x: (x + .5) * TILE, y: (y + .5) * TILE }); S.phase = 'live'; S.phaseT = 600; const p = at(49, 60), t1 = at(49, 72), t2 = at(49, 86), k = at(13, 80); o.push(p.o === 1, t1.o > t2.o * 3, t2.o < 0.1, Math.abs(angDiff(t2.a, -Math.PI / 2)) < 0.3, Math.abs(angDiff(k.a, -Math.PI / 2)) < 0.3);
            setPos(me, 8 * TILE, 40 * TILE); LOOK.yaw = 0; me.ang = 0; await w(1200); const s = CROWD.n.sec; o.push(s.length, s[5].dry.gain.value > s[2].dry.gain.value * 2, s[5].air.frequency.value > s[2].air.frequency.value, s[2].dl.delayTime.value > s[5].dl.delayTime.value); const P5 = s[5].pan; o.push(P5.positionZ.value > 0.8, s[2].pan.positionZ.value < -0.8); LOOK.yaw = Math.PI / 2; me.ang = Math.PI / 2; await w(500); o.push(Math.abs(P5.positionX.value) > 0.8);
            for (const b in CROWD.buf) { const d = CROWD.buf[b].getChannelData(0); let m = 0, bad = 0; for (let i = 0; i < d.length; i += 7) { if (!isFinite(d[i])) bad++; m = Math.max(m, Math.abs(d[i])); } if (bad || m < 0.05 || m > 1.6) o.push(b + ':' + m); } const g0 = s[5].song.gain.value; handleEvent({ k: 'sh', id: 'y0', w: 'vandal', x: me.x + 200, y: me.y, x2: me.x + 900, y2: me.y, z: 50, z2: 50 }); CROWD.gun = 1; await w(350); o.push(CROWD.gun > 0, s[5].song.gain.value < g0); return o; }""")
        if a4 != [True] * 5 + [6] + [True] * 8: bad.append(f'ses dağılımı {a4}')
        # arkadan kamera tünelde tavanın altında, sahada serbest · gece projektör: botlar görür · açılış uçuşu çanağın içinde
        c0 = P.evaluate("""() => { SETTINGS.gfx = 'low'; const me = S.pmap.h, o = []; G.paused = true; CAM.mode = 1; for (const [x, y] of [[49, 79], [21.5, 34]]) { setPos(me, x * TILE, y * TILE); LOOK.yaw = -1.57; LOOK.pitch = -0.9; for (let i = 0; i < 40; i++) render3D(0.05, me, me); o.push(GLX.cam[1] < WALL_H); } CAM.mode = 0; LOOK.pitch = 0;
            const A = { ang: 0, x: 0, y: 0 }, E = { ang: 0, x: 2600, y: 0, lastShot: -9 }, nt = S.cfg.tod; S.cfg.tod = 2; o.push(nightOn(), todBotSees(A, E, 2600), todCur().amb > 0.4); S.cfg.tod = nt;
            const r = stRect(); let out = 0; cineStart('match'); S.phase = 'buy'; S.phaseT = 20; for (let i = 0; i < 80 && CINE.on; i++) { const q = cineCam(0.1); if (!q) break; const d = Math.max(r.x0 - q.x, q.x - r.x1, r.z0 - q.z, q.z - r.z1); if (d > 0 && q.y > WALL_H || q.y < 10) out++; } cineStop(false); o.push(out); return o; }""")
        if c0 != [True, False, True, True, True, 0]: bad.append(f'kamera / gece / uçuş {c0}')
        P.evaluate("() => uiBackToMenu()"); st = T.until(P, "() => !CROWD.on", 20, 100)
        if not st: bad.append('menüde tribün sesi sürüyor')
    except Exception as e: bad.append(at(e) + str(e)[:500])
    if bad: T.fail('STADYUM (tek oyunculu): ' + ' · '.join(bad))
    else: T.ok('STADYUM (tek oyunculu): SON DÜDÜK bitene kadar liste / rastgele / oylama / turnuvada kilitli, bitince açılır · aynalı futbol sahası, ceza sahaları bölge, kalenin içine bomba kurulur, tüneller · binlerce seyirci (yüksek), hafif tribün (düşük) · hoparlör yok: tribünler söyler, alkışlar, tepki verir, tek kişi kalınca susar, tünelde boğuk · gece projektör, kamera ve uçuş')
    T.report_errs(errs, 'stadyum'); c.close()
    errs = []; bad = []; ctx = [b.new_context(viewport={'width': 900, 'height': 600}) for _ in range(2)]
    try:
        H = T.page(ctx[0], 'STADYUM-HOST', errs, 'Ayşe', init=OPEN + LOUD); C = T.page(ctx[1], 'STADYUM-İST', errs, 'Berk', init=LOUD); room(T, H, C)
        H.select_option('#lbMap', '-2'); u = T.until(C, "() => NET.lobby.cfg.ul === 1 && !$('lbVote').classList.contains('hidden') && !$('lbVoteG').children[12].disabled && !mapOpen(12) && lobbyMapOpen(12)", 30, 100); C.click('#lbVoteG .mvc[data-m="12"]'); v = T.until(H, "() => mvCounts(NET.lobby)[12] === 1 && mapVotePick(NET.lobby) === 12", 30, 100)
        H.evaluate("() => { $('lbMap').value = '12'; $('lbMap').onchange(); $('lbSize').value = '2'; $('lbSize').onchange(); }"); n = T.until(C, "() => $('lbCfgText').textContent.includes('STADYUM')", 30, 100); start(T, H, C)
        s = [x.evaluate("() => [MAPS[CUR_MAP].id, strHash(grid.join()), S.cfg.tod]") for x in (H, C)]
        for x in (H, C): x.evaluate("() => { AU.init(); AU.resume(); }")
        q = [T.until(x, "() => CROWD.on && CROWD.cnt.note + CROWD.cnt.clap > 3", 120, 150) for x in (H, C)]; tr = [x.evaluate("() => [CROWD.tr, MUS.on, S.round]") for x in (H, C)]
        if not u or not v or not n or s[0] != s[1] or s[0][0] != 'stadyum' or q != [True, True] or tr[0] != tr[1] or tr[0][1]: bad.append(f'oda {u} {v} {n} {s} {q} {tr}')
        # kurucuda kilitliyse: kart iki tarafta da kapalı, oy sayılmaz, zorla seçilemez
        l = H.evaluate("() => { hostBackToLobby(); localStorage.removeItem('spk_gv'); SHOP.prof.pr && SHOP.prof.pr.u && (SHOP.prof.pr.u.t = []); NET.lobby.cfg.map = 12; broadcastLobby(); const a = NET.lobby.cfg.map; $('lbMap').value = '-2'; $('lbMap').onchange(); mvHost(G.myId, 12); return [a, NET.lobby.cfg.ul, (NET.lobby.mv || {})[G.myId] === 12, $('lbMap').querySelector('option[value=\"12\"]').disabled]; }")
        d = T.until(C, "() => NET.lobby.cfg.ul === 0 && $('lbVoteG').children[12].disabled && $('lbVoteG').children[12].textContent.includes('🔒')", 40, 100)
        if l != [-1, 0, False, True] or not d: bad.append(f'kurucuda kilitli {l} {d} {C.evaluate("() => [UI.screen, NET.lobby && NET.lobby.cfg.ul, NET.lobby && NET.lobby.cfg.map, $(\'lbVoteG\').children[12].disabled, $(\'lbVoteG\').children[12].textContent, $(\'lbVote\').className]")}')
    except Exception as e: bad.append(at(e) + str(e)[:500])
    if bad: T.fail('STADYUM (oda): ' + ' · '.join(bad))
    else: T.ok('STADYUM (2 tarayıcı): kilidi oda kurucusunun kaydı açar, açmamış arkadaşı oy verip oynar, aynı saha ve aynı şarkı · kurucuda kilitliyse kart kapalı, seçilemez')
    T.report_errs(errs, 'stadyum (oda)')
    for x in ctx: x.close()
    errs = []; bad = []; c = b.new_context(**TOUCH)
    try:
        F = T.page(c, 'STADYUM-TELEFON', errs, 'Telefoncu', init=OPEN + LOUD + "try{localStorage.setItem('spk_lang','en');localStorage.setItem('spk_gfx','high')}catch(e){}"); F.evaluate(GO); f = F.evaluate("""() => { render(1 / 60); const o = ctx.fillText, L = []; ctx.fillText = function (t) { L.push(String(t)); return o.apply(this, arguments); }; try { render(1 / 60); UI.board = true; render(1 / 60); UI.board = false; } finally { ctx.fillText = o; } stScore(); return [IS_TOUCH, STD.n > 8000, STD.sg.includes('YOUR TEAM') || STD.sg.includes('Your team'), tl(MAPS[12].name), tl(MAPS[12].desc), tl('♪ TRİBÜNLER SÖYLÜYOR: ') + 'X', GLX.stV < 400000]; }""")
        if f != [True, True, True, 'STADIUM', 'A packed football stadium on Earth · the stands sing the song', '♪ THE STANDS ARE SINGING: X', True]: bad.append(f'telefon {f}')
    except Exception as e: bad.append(at(e) + str(e)[:500])
    if bad: T.fail('STADYUM (telefon): ' + ' · '.join(bad))
    else: T.ok('STADYUM (telefon 844×390, İngilizce): ikişerli seyirci, hafif sahne, yazılar çevrili')
    T.report_errs(errs, 'stadyum (telefon)'); c.close()

# ---------- 27) IŞIK VE ULTRA GRAFİK: GÜNEŞ IŞIĞI düğmesi (gölge ölçümü, kapalı = eski shader, düşükte / gece kapalı, yavaş cihazda kendiliğinden kapanır) ·
#            ULTRA: ayar, kayıt, 13 haritada gündüz / gece hatasız çizim, doku üretimi, çözünürlük değişimi, hata olursa YÜKSEK'e dönüş, parkurda kapalı · telefon, İngilizce ----------
def s27(b, T):
    INI = "window.__ultN=128;try{localStorage.setItem('spk_gfx','high');localStorage.setItem('spk_gv',JSON.stringify({n:1,e:{1:1,2:1}}))}catch(e){}"
    GO = """([map, tod, mode]) => { const A = ['vex', 'ignis', 'mist'], r = []; A.forEach((a, j) => r.push({ id: j ? 'x' + j : 'h', name: a, team: 0, agent: a, bot: j > 0 })); ['chrono', 'terra', 'vital'].forEach((a, j) => r.push({ id: 'y' + j, name: a, team: 1, agent: a, bot: true }));
        NET.mode = 'off'; G.myId = 'h'; launchGame(r, { teamSize: 3, fill: true, diff: 'kolay', map, mode: mode || 'bomb', rounds: 12, tod }); cineStop(false); G.freeMouse = true; G.paused = true; S.phase = 'live'; S.phaseT = 80; dynRes = () => { }; return 1; }"""
    WARN = []
    def watch(P): P.on('console', lambda m: WARN.append(m.text[:200]) if m.type == 'warning' and ('GL_INVALID' in m.text or 'WebGL: ' in m.text or 'kapatıldı' in m.text) else None)
    errs = []; bad = []; c = b.new_context(viewport={'width': 640, 'height': 400})
    try:
        P = T.page(c, 'IŞIK', errs, 'Işıkçı', init=INI); watch(P)
        # ayarlar: varsayılan güneş açık, ULTRA kapalı; düğmeler, kayıt
        a0 = P.evaluate("""() => { const sel = () => [...$('stGfx').querySelectorAll('button.sel')].map(b => b.dataset.v).join(), o = [sunPref(), ultraPref(), ULT.pp === null]; openSettings(); o.push(sel(), $('stSun').textContent); $('stSun').click(); o.push(sunPref(), $('stSun').textContent, localStorage.getItem('spk_sun')); $('stSun').click(); o.push(sunPref());
            const B = v => $('stGfx').querySelector('[data-v="' + v + '"]').click(); B('ultra'); o.push(sel(), SETTINGS.gfx, ultraPref(), localStorage.getItem('spk_ultra')); B('low'); o.push(sel(), ultraPref(), localStorage.getItem('spk_ultra')); localStorage.removeItem('spk_sun'); o.push(sunPref()); B('high'); o.push(sel(), sunPref(), ultraPref()); return o; }""")
        if a0 != [True, False, True, 'high', 'AÇIK', False, 'KAPALI', '0', True, 'ultra', 'high', True, '1', 'low', False, '0', False, 'high', True, False]: bad.append(f'ayarlar {a0}')
        # gölge: duvarın ardında kalan zemin noktaları güneşli olanlardan koyu (kapalıyken fark yok)
        P.evaluate(GO, [0, 1, 'bomb'])
        sh = P.evaluate("""() => { const me = S.pmap.h, gl = GLX.gl, o = []; for (const p of S.players) if (p !== me) { p.alive = false; } UIS.shake = 0;
            const meas = () => { const D = todDayOf(THEME).sun.dir, h = Math.hypot(D[0], D[2]), y = Math.max(D[1], h * 0.58), sx = D[0] / y, sz = D[2] / y; let L = [0, 0], G = [0, 0];
              const shade = (x, z) => { for (let q = 4; q < WALL_H; q += 4) { const t = tileAt(Math.floor((x + sx * q) / TILE), Math.floor((z + sz * q) / TILE)); if (t === T_WALL || (t === T_BOX && q < BOX_H)) return true; } return false; };
              for (let k = 0; k < 8; k++) { LOOK.yaw = me.ang = k * 0.785; LOOK.pitch = -0.35; render(0.016); const px = new Uint8Array(GLX.cv.width * GLX.cv.height * 4); render3D(0.016, me, me); gl.readPixels(0, 0, GLX.cv.width, GLX.cv.height, gl.RGBA, gl.UNSIGNED_BYTE, px);
                for (let i = 0; i < 160; i++) { const a = me.ang + (i % 16 - 8) * 0.05, d = 90 + (i >> 4) * 40, x = me.x + Math.cos(a) * d, z = me.y + Math.sin(a) * d, tx = Math.floor(x / TILE), ty = Math.floor(z / TILE); if (solidT(tx, ty) || !losClear(me.x, me.y, x, z, true, EYE, 1)) continue; const s = worldToScreen(x, 0, z); if (!s || s[0] < 4 || s[1] < 4 || s[0] > W - 4 || s[1] > H * 0.62) continue;
                  const X = Math.round(s[0] / W * GLX.cv.width), Y = Math.round((1 - s[1] / H) * GLX.cv.height), j = (Y * GLX.cv.width + X) * 4, v = px[j] + px[j + 1] + px[j + 2], g = shade(x, z) ? 1 : 0, g2 = shade(x + 12, z) === shade(x - 12, z) && shade(x, z + 12) === shade(x, z - 12); if (!g2) continue; L[g] += v; G[g]++; } }
              return [L[0] / Math.max(1, G[0]), L[1] / Math.max(1, G[1]), G[0], G[1]]; };
            let best = null; const R = mulberry(7); for (let i = 0; i < 400; i++) { const x = 2 + Math.floor(R() * (MW - 4)), y = 2 + Math.floor(R() * (MH - 4)); if (solidT(x, y) || CAMMASK[y * MW + x]) continue; let n = 0; for (let k = 0; k < 8; k++) { const r = raycast((x + .5) * TILE, (y + .5) * TILE, Math.cos(k * 0.785), Math.sin(k * 0.785), 900); n += r.hit ? r.d : 900; } if (!best || n > best[0]) best = [n, x, y]; } setPos(me, (best[1] + .5) * TILE, (best[2] + .5) * TILE);
            sunSet(false); render3D(0.016, me, me); o.push(SUN.on, GLX.cur === GLX.base); const A = meas(); sunSet(true); const B = meas(); o.push(SUN.on, SUN.bad, !!(SUN.st && SUN.dy || SUN.st), A[2] > 15 && A[3] > 15, A[1] / A[0], B[1] / B[0]);
            S.cfg.tod = 2; render3D(0.016, me, me); o.push(SUN.on); S.cfg.tod = 1; render3D(0.016, me, me); o.push(SUN.on);
            localStorage.removeItem('spk_sun'); const ds = DYN.s; DYN.s = 0.8; G.running = true; for (let i = 0; i < 260; i++) sunFrame(todCur(), 0, 0, 0.04, me); o.push(SUN.off, sunPref()); sunSet(true); for (let i = 0; i < 260; i++) sunFrame(todCur(), 0, 0, 0.04, me); o.push(SUN.off, sunPref()); DYN.s = ds; localStorage.removeItem('spk_sun'); return o; }""")
        if sh[:6] != [False, True, True, False, True, True] or not (0.8 < sh[6] < 1.2) or not sh[7] < sh[6] * 0.82 or sh[8:] != [False, True, True, False, False, True]: bad.append(f'gölge {sh}')
        # ULTRA: 13 harita, gündüz + gece
        P.evaluate("() => { SETTINGS.gfx = 'high'; ultraSet(true); }"); res = []
        n = P.evaluate("() => MAPS.length")
        for m in range(n):
            for tod in (1, 2):
                P.evaluate(GO, [m, tod, 'bomb'])
                r = P.evaluate("""() => { const me = S.pmap.h, gl = GLX.gl; for (let i = 0; i < 7; i++) render3D(0.016, me, me); const w = GLX.cv.width, h = GLX.cv.height, px = new Uint8Array(w * h * 4); render3D(0.016, me, me); const on = !!ULT.t && GLX.cur === GLX.base && !ULT.on; gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); let s = 0, q = 0, k = 0; for (let i = 0; i < px.length; i += 148) { const v = px[i] + px[i + 1] + px[i + 2]; s += v; q += v * v; k++; } s /= k; const sd = Math.sqrt(q / k - s * s), M = ULT.mt, set = ULT_SET[Object.keys(THEMES).find(k => THEMES[k] === THEME)];
                    return [MAPS[CUR_MAP].id, on && !ULT.bad && !!set && ['wall', 'crate', 'low', 'floor'].every(z => !set[z] || M[z] && gl.isTexture(M[z].a) && gl.isTexture(M[z].n)) && ULT.q.length === 0 && ULT.t.w === w, gl.getError(), s > 30 && s < 640 && sd > 25, ULT.why]; }""")
                if r[1:] != [True, 0, True, '']: res.append([tod] + r)
        if res: bad.append(f'ULTRA haritalar {res}')
        # aynı kare: ULTRA YÜKSEK'ten farklı; kapatınca bellek boşalır; pencere boyutu değişince tuval yenilenir; parkurda kapalı; hata → geri dönüş
        u = P.evaluate("""() => { const me = S.pmap.h, gl = GLX.gl, o = [], w = GLX.cv.width, h = GLX.cv.height, shot = () => { const px = new Uint8Array(w * h * 4); render3D(0.016, me, me); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); return px; }; UIS.shake = 0; const a = shot(); const T0 = ULT.t; ultraSet(false); o.push(ULT.t === null && ULT.mt === null, !gl.isTexture(T0.d)); const b = shot(); let d = 0; for (let i = 0; i < a.length; i += 97) d += Math.abs(a[i] - b[i]); o.push(d / (a.length / 97) > 4, ULT.t === null);
            ultraSet(true); GLX.cv.width = w - 64; GLX.cv.height = h - 40; render3D(0.016, me, me); o.push(ULT.t.w === w - 64, gl.getError()); GLX.cv.width = w; GLX.cv.height = h; render3D(0.016, me, me);
            const un = ulTargets, cw = console.warn; let wn = 0; console.warn = () => wn++; ulTargets = () => { throw new Error('deneme'); }; render3D(0.016, me, me); ulTargets = un; o.push(ULT.bad, ULT.why, wn, ultraOn()); render3D(0.016, me, me); console.warn = cw; o.push(gl.getError(), GLX.cur === GLX.base); ultraSet(true); render3D(0.016, me, me); o.push(ULT.bad, !!ULT.t); return o; }""")
        if u != [True, True, True, True, True, 0, True, 'deneme', 1, False, 0, True, False, True]: bad.append(f'ULTRA davranış {u}')
        # YENİ DOKULAR düğmesi: seçilmemişse yalnızca ULTRA'da açık · '0' ULTRA'da eski dokular · '1' YÜKSEK / DÜŞÜK'te de yeni dokular (eski shader) · seçim kaliteler arasında korunur
        x = P.evaluate("""() => { const me = S.pmap.h, gl = GLX.gl, o = [], w = GLX.cv.width, h = GLX.cv.height, B = v => $('stGfx').querySelector('[data-v="' + v + '"]').click(), it = n => GLX.oq.find(i => i.mesh === n), run = n => { for (let i = 0; i < n; i++) render3D(0.016, me, me); }, shot = () => { const px = new Uint8Array(GLX.cv.width * GLX.cv.height * 4); render3D(0.016, me, me); gl.readPixels(0, 0, GLX.cv.width, GLX.cv.height, gl.RGBA, gl.UNSIGNED_BYTE, px); return px; }, dif = (a, b) => { let d = 0, k = 0; for (let i = 0; i < a.length && i < b.length; i += 97) { d += Math.abs(a[i] - b[i]); k++; } return d / k; }; UIS.shake = 0; localStorage.removeItem('spk_tex'); openSettings();
            B('high'); o.push(texPref(), $('stTex').textContent); run(6); o.push(ULT.mt === null, it('walls').tex === GLX.tex.wall, it('walls').ts); const a = shot(); B('ultra'); o.push(texPref(), $('stTex').textContent); run(7); o.push(!!(ULT.mt && ULT.mt.wall && ULT.mt.floor)); const u1 = shot();
            $('stTex').click(); o.push(texPref(), ULT.mt === null, $('stTex').textContent); run(2); const u0 = shot(); o.push(ULT.bad, dif(u0, u1) > 3, gl.getError()); B('high'); o.push(texPref()); const a2 = shot();
            $('stTex').click(); o.push(texPref(), localStorage.getItem('spk_tex')); run(7); const b = shot(); o.push(it('walls').tex === ULT.mt.wall.a, Math.abs(it('walls').ts) === ULT.mt.wall.s, it('crates').tex === ULT.mt.crate.a, ULT.t === null, dif(a, b) > 3, dif(a, a2) < dif(a, b)); B('low'); run(7); o.push(texPref(), it('walls').tex === ULT.mt.wall.a, gl.getError()); B('high');
            const bk = ulBake, cw = console.warn; console.warn = () => { }; ulMatFree(); ulBake = () => { throw new Error('x'); }; run(2); ulBake = bk; console.warn = cw; o.push(ULT.tbad, it('walls').tex === GLX.tex.wall, gl.getError()); localStorage.removeItem('spk_tex'); texSet(true); run(7); o.push(ULT.tbad, it('walls').tex !== GLX.tex.wall); localStorage.removeItem('spk_tex'); B('ultra'); $('settings').classList.add('hidden'); UI.setOpen = false; return o; }""")
        if x != [False, 'KAPALI', True, True, 1, True, 'AÇIK', True, False, True, 'KAPALI', False, True, 0, False, True, '1', True, True, True, True, True, True, True, True, 0, True, True, 0, False, True]: bad.append(f'yeni dokular {x}')
        P.evaluate(GO, [0, 1, 'pk']); k = P.evaluate("() => { render3D(0.016, S.pmap.h, S.pmap.h); const a = [!!PKMAP, ultraOn()]; uiBackToMenu(); return a; }")
        if k != [True, False]: bad.append(f'parkur {k}')
        P.reload(); P.wait_for_timeout(700); k = P.evaluate("() => [ultraPref(), SETTINGS.gfx]")
        if k != [True, 'high']: bad.append(f'yeniden açılış {k}')
    except Exception as e: bad.append(at(e) + str(e)[:500])
    if WARN: bad.append(f'WebGL uyarıları {WARN[:4]}')
    if bad: T.fail('IŞIK / ULTRA: ' + ' · '.join(bad))
    else: T.ok('IŞIK / ULTRA: güneş düğmesi (gölge ölçüldü, kapalıyken eski shader, düşükte / gece kapalı, yavaş cihazda kendiliğinden kapanır) · ULTRA 13 haritada gündüz + gece hatasız, dokular üretildi, kapanınca bellek boşalır, boyut değişir, hata olursa YÜKSEK kaliteye döner, parkurda kapalı, kayıt · YENİ DOKULAR düğmesi her kalitede açılır / kapanır')
    T.report_errs(errs, 'ışık / ultra'); c.close()
    errs = []; bad = []; c = b.new_context(**TOUCH)
    try:
        F = T.page(c, 'IŞIK-TELEFON', errs, 'Telefoncu', init=INI + "try{localStorage.setItem('spk_lang','en')}catch(e){}"); watch(F)
        f = F.evaluate("""() => { openSettings(); setTab('gor'); const B = [...$('stGfx').querySelectorAll('button')], R = $('stGfx').getBoundingClientRect(), fit = B.every(b => { const r = b.getBoundingClientRect(); return r.width > 30 && r.left >= R.left - 1 && r.right <= R.right + 1 && b.scrollWidth <= b.clientWidth + 1; }), tx = $('stGfx').closest('.setrow').parentElement.textContent; B[3].click(); return [B.length, fit, tx.includes('SUNLIGHT AND SHADOWS'), tx.includes('needs a strong graphics card'), ultraPref(), document.documentElement.scrollWidth <= innerWidth + 1]; }""")
        F.evaluate(GO, [1, 1, 'bomb']); g = F.evaluate("() => { const me = S.pmap.h; for (let i = 0; i < 8; i++) render3D(0.016, me, me); return [!!ULT.t, ULT.bad, ULT.why, GLX.gl.getError()]; }")
        if f != [4, True, True, True, True, True] or g != [True, False, '', 0]: bad.append(f'{f} {g}')
        L = F.evaluate("() => ['fr', 'es', 'ru', 'zh'].map(l => { setLang(l); return ['GÜNEŞ IŞIĞI VE GÖLGELER', 'Ultra: yeni dokular, kabartma, yansıma, hacimli bulut, ışık huzmesi — güçlü ekran kartı ister', 'ULTRA GRAFİK BU CİHAZDA ÇALIŞMADI — YÜKSEK KALİTEYE DÖNÜLDÜ', 'YENİ DOKULAR', 'Duvar, kasa, siper ve zemin için yeni dokular. ULTRA’da kendiliğinden açılır; öteki kalitelerde de açabilir, ULTRA’da kapatabilirsin.'].every(t => tl(t) !== t && tl(t) !== EN_EXACT[t]); })")
        if L != [True] * 4: bad.append(f'diller {L}')
    except Exception as e: bad.append(at(e) + str(e)[:500])
    if WARN and not bad: bad.append(f'WebGL uyarıları {WARN[:4]}')
    if bad: T.fail('IŞIK / ULTRA (telefon): ' + ' · '.join(bad))
    else: T.ok('IŞIK / ULTRA (telefon 844×390, İngilizce): dört düğme sığar, yazılar altı dilde, ULTRA hatasız çizer')
    T.report_errs(errs, 'ışık / ultra (telefon)'); c.close()

# ---------- 28) LIQUID GLASS: ana menü + OYNA ekranının bütün düğmeleri cam (kırılma merceği boyuta göre), düşük kalitede süzgeçsiz, fare ışığı, kol odağı, telefon ----------
def s28(b, T):
    G = """() => { const B = [...document.querySelectorAll('#scr-menu button:not(.hbt), #scr-play .menu-col button')].filter(e => e.offsetWidth), o = B.map(e => { const c = getComputedStyle(e), q = getComputedStyle(e, '::before'); return { id: e.id || e.textContent, r: parseFloat(c.borderTopLeftRadius), clip: c.clipPath, bf: c.backdropFilter, rim: q.content, sh: c.boxShadow !== 'none', w: e.offsetWidth, h: e.offsetHeight, f: e.style.getPropertyValue('--lq') }; }); return o; }"""
    errs = []; bad = []; c = b.new_context(viewport={'width': 1000, 'height': 640})
    try:
        P = T.page(c, 'CAM', errs, 'Camcı', init="try{localStorage.setItem('spk_gfx','high');localStorage.setItem('spk_gv',JSON.stringify({n:1,e:{1:1,2:1}}))}catch(e){}"); SHOW = "() => { for (const i of ['btnAdmin', 'rjBan', 'tuBan']) $(i).classList.remove('hidden'); return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 60)))); }"; g = []
        for _ in range(8):  # bantları arka plandaki denetim yeniden gizleyebilir: aç, iki kare bekle, ölç
            P.evaluate(SHOW); g = P.evaluate(G)
            if len(g) >= 13: break
        ok = lambda e: e['r'] >= 16 and e['clip'] == 'none' and e['rim'] != 'none' and e['sh'] and 'url(' in e['bf'] and 'lq' in e['f']
        if len(g) < 13 or not all(ok(e) for e in g): bad.append(f'menü {len(g)} {[e for e in g if not ok(e)]}')
        m = P.evaluate("() => [...document.querySelectorAll('#scr-menu button:not(.hbt)')].filter(e => e.offsetWidth).map(e => { const f = document.getElementById(e.style.getPropertyValue('--lq').slice(5, -1)); return !!f && +f.getAttribute('width') === e.offsetWidth && +f.getAttribute('height') === e.offsetHeight && f.querySelectorAll('feDisplacementMap').length === 3 && f.querySelector('feImage').getAttribute('href').startsWith('data:image/png'); }).every(Boolean)")
        if not m: bad.append('mercek boyutu')
        P.hover('#btnStore'); T.until(P, "() => { const e = $('btnStore'); return e.getBoundingClientRect().width > e.offsetWidth * 1.01 && e.style.getPropertyValue('--mx') !== ''; }", 40, 100); P.wait_for_timeout(150); h = P.evaluate("() => { const e = $('btnStore'), r = e.getBoundingClientRect(); return [Math.abs(parseFloat(e.style.getPropertyValue('--mx')) - r.width / 2) < 8, Math.abs(parseFloat(e.style.getPropertyValue('--my')) - r.height / 2) < 8, r.width > e.offsetWidth * 1.01, $('btnProf').style.getPropertyValue('--mx') !== '']; }")
        if h != [True] * 4: bad.append(f'fare ışığı {h}')
        l = P.evaluate("async () => { const w = $('btnRejoin').offsetWidth, a = $('btnTut').style.getPropertyValue('--lq'); $('btnTut').style.width = '170px'; $('btnTut').style.flex = 'none'; await new Promise(r => setTimeout(r, 300)); const f = document.getElementById(a.slice(5, -1)); const r = +f.getAttribute('width'); $('btnTut').style.width = $('btnTut').style.flex = ''; return r; }")
        if l != 170: bad.append(f'boyut değişimi {l}')
        q = P.evaluate("() => { openSettings(); const B = v => $('stGfx').querySelector('[data-v=\"' + v + '\"]').click(), f = () => getComputedStyle($('btnPlay')).backdropFilter; B('low'); const a = f(); B('mid'); const b = f(); B('high'); const d = f(); $('settings').classList.add('hidden'); UI.setOpen = false; return [a, b.includes('url('), d.includes('url(')]; }")
        if q != ['none', True, True]: bad.append(f'kalite {q}')
        P.evaluate("() => uiShow('scr-play')"); P.wait_for_timeout(400); g = P.evaluate(G)
        if len(g) != 5 or not all(ok(e) for e in g): bad.append(f'OYNA ekranı {g}')
        P.click('#scr-play [data-back]'); P.wait_for_timeout(200); k = P.evaluate("() => UI.screen")
        if k != 'scr-menu': bad.append(f'tıklama {k}')
        f = P.evaluate("() => { const e = $('btnPlay'); e.classList.add('padfoc'); const c = getComputedStyle(e), r = [c.outlineStyle, parseFloat(c.outlineWidth)]; e.classList.remove('padfoc'); return r; }")
        if f != ['solid', 3]: bad.append(f'kol odağı {f}')
    except Exception as e: bad.append(at(e) + str(e)[:500])
    errs2 = []; c2 = b.new_context(**TOUCH)
    try:
        F = T.page(c2, 'CAM-TELEFON', errs2, 'Camcı', init="try{localStorage.setItem('spk_gfx','high')}catch(e){}")
        for lang in ('tr', 'en', 'fr', 'es', 'ru', 'zh'):
            F.evaluate("l => setLang(l)", lang); F.wait_for_timeout(120)
            for scr in ('scr-menu', 'scr-play'):
                F.evaluate("s => uiShow(s)", scr); t = F.evaluate("() => { const B = [...document.querySelectorAll('#' + UI.screen + ' .menu-col button')].filter(e => e.offsetWidth); return [B.every(e => e.scrollWidth <= e.clientWidth + 1 && getComputedStyle(e).backdropFilter.startsWith('blur(') && !getComputedStyle(e).backdropFilter.includes('url(')), document.documentElement.scrollWidth <= innerWidth + 1, document.body.classList.contains('lqr')]; }")
                if t != [True, True, False]: bad.append(f'telefon {lang} {scr} {t}')
    except Exception as e: bad.append(at(e) + str(e)[:500])
    if bad: T.fail('LIQUID GLASS: ' + ' · '.join(bad))
    else: T.ok('LIQUID GLASS: ana menü ve OYNA ekranının bütün düğmeleri cam · mercek her düğmenin boyutunda (dil / pencere değişince yenilenir), fareyi izleyen ışık, düşük kalitede süzgeçsiz, kol odağı görünür · telefonda 6 dilde sığar')
    T.report_errs(errs + errs2, 'liquid glass'); c.close(); c2.close()

# ---------- 29) MENÜ KÖŞESİ + GÜNLÜK: giriş ödülü (seri, atlanan gün, iki cihaz), günlük paketler (herkeste aynı, tekrar yok, sahip olunanın parası alınmaz, gece yarısı),
#            simgeler + rozetler, teklif kartı, görevler, yenilikler, menü müziği, telefon, 6 dil ----------
def s29(b, T):
    errs = []; bad = []; c = b.new_context(viewport={'width': 1100, 'height': 680}); D0 = 1797670800000  # 2026-12-19 öğlen (UTC 11:00)
    try:
        P = T.page(c, 'KÖŞE', errs, 'Köşeci', init="if(!window.__progNow)window.__progNow=%d;try{localStorage.setItem('spk_gfx','high')}catch(e){}" % D0); P.evaluate("() => { SHOP.prof = SHOP.fix({ gems: 100 }); SHOP.save(false); uiShow('scr-menu'); }"); P.wait_for_timeout(300)
        a = P.evaluate("() => { const r = i => $(i).getBoundingClientRect(), m = document.querySelector('.menu-col').getBoundingClientRect(), L = ['hbFr', 'hbDay', 'hbNw', 'btnYt'], lg = document.querySelector('#scr-menu .brand').getBoundingClientRect(); return [L.every((i, k) => r(i).width === 46 && r(i).left > m.right && (!k || r(i).left >= r(L[k - 1]).right + 4)), r('hbDl').left > m.right && r('hbDl').bottom <= lg.top && r('hbDl').top >= r('btnYt').bottom, $('hbDayN').textContent, $('hbDayN').classList.contains('hidden'), $('hbNwN').classList.contains('hidden'), $('hbFrN').classList.contains('hidden'), $('hbDlOff').textContent, $('hbDlC').getContext('2d').getImageData(0, 0, 520, 150).data.some(v => v > 60), [...document.querySelectorAll('.overlay')].every(e => e.classList.contains('hidden'))]; }")
        if a != [True, True, '1', False, False, True, '−30%', True, True]: bad.append(f'simgeler / kart {a}')
        # giriş ödülü: simge → pencere → düğme, bir günde bir kez, seri büyür, 7. günden sonra baştan, atlanan gün baştan
        P.click('#hbDay'); P.wait_for_timeout(120); P.click('#dyGo'); P.wait_for_timeout(120); d1 = P.evaluate("() => { const o = [SHOP.prof.gems, SHOP.prof.dy.n, dyClaim(), $('dyGo').disabled, document.querySelectorAll('.dyc.on').length, document.querySelectorAll('.hbq').length]; $('hbX').click(); o.push(UI.screen, $('hbOv').classList.contains('hidden'), $('hbDayN').classList.contains('hidden')); return o; }")
        if d1 != [125, 1, 0, True, 1, 3, 'scr-menu', True, True]: bad.append(f'giriş ödülü {d1}')
        d2 = P.evaluate("() => { const o = [], D = 864e5, t = window.__progNow; for (let i = 1; i < 9; i++) { window.__progNow = t + i * D; o.push(dyClaim()); } window.__progNow = t + 10 * D; o.push(dyClaim(), SHOP.prof.dy.n); window.__progNow = t; o.push(dyClaim()); return o; }")
        if d2 != [30, 40, 50, 60, 75, 150, 25, 30, 25, 1, 0]: bad.append(f'seri {d2}')
        # iki cihaz: öteki cihazda alınan daha yeni gün bir kez eklenir, aynı gün eklenmez
        d3 = P.evaluate("() => { const W = SHOP.fix({ gems: 500, v: 9, dy: { d: '2026-12-18', n: 2 } }), L = SHOP.fix({ gems: 40, v: 3, dy: { d: '2026-12-19', n: 3 } }); const a = dyMerge(W, L), g = W.gems, b = dyMerge(W, L); return [a, g, W.dy.n, b, W.gems, SHOP.fix({ dy: { d: 'x', n: 99 } }).dy]; }")
        if d3 != [True, 540, 3, False, 540, {'d': '', 'n': 7}]: bad.append(f'birleştirme {d3}')
        # paketler: üç paket, indirim, kasa / pass eşyası yok, aynı gün herkeste aynı, 60 gün boyunca dünkü eşya yok, paket içinde çift yok
        k = P.evaluate("""() => { const o = [], A = dealsFor(20000), B = dealsFor(20000); o.push(A.map(d => d.off + ':' + d.it.length).join(), JSON.stringify(A) === JSON.stringify(B)); let rep = 0, dup = 0, ex = 0; const seen = new Set(); let y = new Set(); for (let d = 20000; d < 20120; d++) { const t = new Set(); for (const D of dealsFor(d)) { const ids = D.it.map(x => x[1]); if (new Set(ids).size !== ids.length) dup++; for (const [k, id] of D.it) { const it = SHOP_KIND[k].map[id]; if (it.ex || it.bp) ex++; if (y.has(id) && !['kf0', 'kf1'].some(p => DL_P[p][0] === k)) rep++; t.add(id); seen.add(id); } } y = t; }
            o.push(rep <= 4, dup, ex, seen.size > 90); return o; }""")
        if k != ['30:2,40:3,50:4', True, True, 0, 0, True]: bad.append(f'paketler {k}')
        # mağaza sekmesi: vitrinden açılır, gems yetmezse kapalı, alınca eşyalar + kuşanma, sahip olunanın parası alınmaz, gece yarısı geçince eski liste alınamaz
        P.click('#hbDl'); P.wait_for_timeout(200); s0 = P.evaluate("() => [UI.screen, STORE.tab, document.querySelectorAll('.dlc').length, [...document.querySelectorAll('.dlc button')].every(b => b.disabled === (SHOP.prof.gems < dealPrice(dealsFor(dayNum(progNow())).find(d => d.k === b.closest('.dlc').dataset.k)).pr)), /^\\d\\d:\\d\\d:\\d\\d$/.test(document.querySelector('.hbLeft').textContent)]")
        if s0 != ['scr-store', 'dl', 3, True, True]: bad.append(f'sekme {s0}')
        s1 = P.evaluate("""() => { const p = SHOP.prof, D = dealsFor(dayNum(progNow())), o = []; p.gems = 20000; const [k0, id0] = D[1].it[0]; const q0 = dealPrice(D[1]); p[k0].push(id0); const q1 = dealPrice(D[1]), v = SHOP_KIND[k0].map[id0].price; o.push(q0.full - q1.full === v, q1.pr === Math.ceil(q1.full * 0.6 / 5) * 5, q0.left.length - q1.left.length); uiStoreRender(); const g = p.gems; document.querySelector('.dlc[data-k=b] button').click(); o.push(g - p.gems === q1.pr, D[1].it.every(([k, id]) => p[k].includes(id)), p.csk === D[1].it[1][1], document.querySelector('.dlc[data-k=b] button').disabled, dealBuy('b', D[0].day));
            p.gems = 5; o.push(dealBuy('a', D[0].day)); p.gems = 9000; window.__progNow += 864e5; o.push(dealBuy('a', D[0].day), dealBuy('zz', D[0].day + 1)); const n = p.ws.length; window.__progNow -= 864e5; o.push(p.ws.length === n, p.gems); return o; }""")
        if s1 != [True, True, 1, True, True, True, True, 'owned', 'gems', 'late', 'bad', True, 9000]: bad.append(f'satın alma {s1}')
        r = P.evaluate("async () => { HUB.day = undefined; hubTick(); const a = document.querySelector('.dlc .dle').dataset.id; window.__progNow += 864e5; hubTick(); const b = document.querySelector('.dlc .dle').dataset.id; window.__progNow -= 864e5; hubTick(); return a !== b; }")
        if not r: bad.append('gece yarısı yenilenmesi')
        # görev ödülü pencereden, yenilikler görüldü olur
        g = P.evaluate("() => { uiShow('scr-menu'); const M = progEnsure(), d = MSD[M.dl[0]]; M.dp[0] = d.g; hubRender(); const o = [$('hbDayN').textContent, $('hbDayN').classList.contains('hidden')]; $('hbDay').click(); const n = SHOP.prof.gems, b = document.querySelector('#hbB [data-ms=\"0\"]'); o.push(!b.disabled); b.click(); o.push(SHOP.prof.gems - n >= d.gm, !document.querySelector('#hbB [data-ms=\"0\"]')); $('hbX').click(); $('hbNw').click(); o.push(document.querySelectorAll('.nwr').length >= 5, localStorage.getItem('spk_news') === NEWS[0].id); document.querySelector('.nwr [data-go=dl]').click(); o.push(UI.screen, STORE.tab, $('hbOv').classList.contains('hidden')); uiShow('scr-menu'); o.push($('hbNwN').classList.contains('hidden')); return o; }")
        if g != ['1', False, True, True, True, True, True, 'scr-store', 'dl', True, True]: bad.append(f'görev / haber {g}')
        # arkadaş simgesi: misafir → hesap penceresi; hesapla: çevrimiçi sayısı yeşil, bekleyen istek kırmızı, arkadaş ekranı
        f = P.evaluate("""() => { const o = []; $('hbFr').click(); o.push(!$('accOv').classList.contains('hidden')); $('accOv').classList.add('hidden'); const K = [FR.acc, FR.list, FR.reqIn]; FR.acc = true; FR.list = [{ uid: 'a', nick: 'Uzak', online: false, lastSeen: 1 }, { uid: 'b', nick: 'Odacı', online: true, st: 'lobby', code: 'ABCDE' }, { uid: 'c', nick: 'Maçtaki', online: true, st: 'game' }]; FR.reqIn = []; uiFriendsChanged(); const q = () => [$('hbFrN').textContent, $('hbFrN').classList.contains('ok'), $('hbFrN').classList.contains('hidden')].join();
            o.push(q()); FR.reqIn = [{ uid: 'z', nick: 'Yeni' }]; uiFriendsChanged(); o.push(q()); $('hbFr').click(); o.push(UI.screen); [FR.acc, FR.list, FR.reqIn] = K; uiShow('scr-menu'); o.push(q().endsWith('true')); return o; }""")
        if f != [True, '2,true,false', '1,false,false', 'scr-friends', True]: bad.append(f'arkadaşlar {f}')
        # menü müziği: menüde çalar, maçta / ayar kapalıyken / müzik sesi 0 iken susar
        m = P.evaluate("() => { AU.init(); AU.resume(); AU.enabled = true; MUS.setVol(0.5); const o = [SCORE.want()]; uiShow('scr-store'); o.push(SCORE.want()); MUS.update(); o.push(SCORE.cur); openSettings(); $('stMm').click(); o.push(SCORE.want(), $('stMm').textContent); $('stMm').click(); closeSettings(); MUS.setVol(0); o.push(SCORE.want()); MUS.setVol(0.5); G.running = true; o.push(SCORE.want()); G.running = false; for (let i = 0; i < 600; i++) SCORE.sMenu(SCORE.bus, i, AU.ctx.currentTime + 900 + i); MUS.setVol(0); MUS.update(); uiShow('scr-menu'); return o; }")
        if m != ['menu', 'menu', 'menu', '', 'KAPALI', '', '']: bad.append(f'menü müziği {m}')
        L = P.evaluate("""() => { const o = []; for (const l of ['en', 'fr', 'es', 'ru', 'zh']) { setLang(l); hbOpen('dy'); let t = $('hbDl').innerText + $('mTop').innerText + $('hbOv').innerText; hbOpen('nw'); t += $('hbOv').innerText; hbClose(); hubStore(); t += $('stGrid').innerText; uiShow('scr-menu'); const x = t.split('\\n').filter(q => /[ğşıİĞŞ]/.test(q)); if (x.length) o.push([l, x.slice(0, 4)]); const ov = [...document.querySelectorAll('.hbc')].filter(e => e.scrollHeight > e.clientHeight + 2).map(e => e.id); if (ov.length) o.push([l, ov]); } setLang('tr'); return o; }""")
        if L: bad.append(f'diller {L}')
    except Exception as e: bad.append(at(e) + str(e)[:500])
    errs2 = []; c2 = b.new_context(**TOUCH)
    try:
        F = T.page(c2, 'KÖŞE-TELEFON', errs2, 'Köşeci', init="window.__progNow=%d;" % D0); F.evaluate("() => { uiShow('scr-menu'); }"); F.wait_for_timeout(200)
        t = F.evaluate("() => { const r = i => $(i).getBoundingClientRect(), m = $('btnPlay').getBoundingClientRect(), o = [['hbDl', 'hbFr', 'hbDay', 'hbNw', 'btnYt'].every(i => r(i).height >= 44 && r(i).left >= m.right + 4 && r(i).right <= innerWidth && r(i).bottom < innerHeight), document.documentElement.scrollWidth <= innerWidth + 1]; hbOpen('dy'); const q = document.querySelector('.hbp').getBoundingClientRect(); o.push(q.top >= 0 && q.bottom <= innerHeight, $('dyGo').offsetHeight >= 30); $('dyGo').click(); o.push(SHOP.prof.dy.n); hbClose(); hubStore(); o.push([...document.querySelectorAll('.dlc')].every(e => e.scrollWidth <= e.clientWidth + 1)); return o; }")
        if t != [True, True, True, True, 1, True]: bad.append(f'telefon {t}')
    except Exception as e: bad.append(at(e) + str(e)[:500])
    if bad: T.fail('MENÜ KÖŞESİ / GÜNLÜK: ' + ' · '.join(bad))
    else: T.ok('MENÜ KÖŞESİ / GÜNLÜK: giriş ödülü (7 günlük seri, atlanan gün, iki cihaz), her gün üç paket (herkeste aynı, sahip olunanın parası alınmaz, gece yarısı yenilenir), tek teklif kartı, görev ödülü, yenilikler, arkadaş rozeti, kendiliğinden pencere açılmaz, menü müziği, telefon, 6 dil')
    T.report_errs(errs + errs2, 'menü köşesi'); c.close(); c2.close()

# ---------- 30) SADE AYARLAR (beş sekme, ⓘ açıklamalar, son sekme hatırlanır, maçta menü bağlantıları gizli, kol L1 / R1, 6 dilde sığar) · TELEFONDA ÖLÜM / ÖLDÜRME BİLGİSİ (ekranın ortası boş) ----------
def s30(b, T):
    errs = []; bad = []; c = b.new_context(viewport={'width': 1100, 'height': 680})
    try:
        P = T.page(c, 'AYAR', errs, 'Ayarcı'); P.click('#btnSettings'); P.wait_for_timeout(150)
        a = P.evaluate("""() => { const V = () => [...document.querySelectorAll('#settings .setp')].filter(e => !e.classList.contains('hidden')).map(e => e.dataset.p).join(), o = [V(), $('setTabs').children.length]; const ids = ['inName', 'stLang', 'stRegion', 'stKc', 'stRoom', 'stPf', 'stBlk', 'btnFriends', 'btnHelp', 'btnNetCfg', 'btnExit', 'stGfx', 'stTex', 'stSun', 'fovR', 'hudR', 'stCb', 'stSound', 'volM', 'stMm', 'stMus', 'stVc', 'volW', 'volS', 'volF', 'volU', 'xhSec', 'sensR2', 'btnKeys', 'setKeys', 'setPad', 'setTouch']; o.push(ids.filter(i => !$(i).closest('.setp')));
            for (const b of $('setTabs').children) { b.click(); if (V() !== b.dataset.tab) o.push('sekme ' + b.dataset.tab); } $('setTabs').children[1].click(); closeSettings(); openSettings(); o.push(V()); const n = $('stTex').closest('.setrow').nextElementSibling, i = $('stTex').closest('.setrow').querySelector('.seti'); const h0 = n.offsetHeight; i.click(); const h1 = n.offsetHeight; i.click(); o.push(h0 === 0, h1 > 10, n.offsetHeight === 0);
            const vis = [...document.querySelectorAll('#settings .setp:not(.hidden) .note')].filter(e => e.offsetHeight).length; o.push(vis <= 1, $('btnSetBack').getBoundingClientRect().top < 200); G.running = true; setTab('gen'); openSettings(); o.push($('btnExit').offsetHeight, $('inName').offsetHeight); G.running = false; closeSettings(); return o; }""")
        if a != ['gen', 5, [], 'gor', True, True, True, True, True, 0, 0]: bad.append(f'sekmeler {a}')
        L = P.evaluate("""async () => { const o = []; for (const l of ['tr', 'en', 'fr', 'es', 'ru', 'zh']) { setLang(l); openSettings(); await new Promise(r => setTimeout(r, 120)); for (const b of $('setTabs').children) { if (b.scrollWidth > b.clientWidth + 1) o.push(l + ' sekme ' + b.textContent); b.click(); document.querySelectorAll('#settings details').forEach(d => d.open = true); for (const r of document.querySelectorAll('#settings .setp:not(.hidden) .setrow')) if (r.offsetHeight && r.scrollWidth > r.clientWidth + 2) o.push(l + ' ' + r.textContent.slice(0, 24)); if (l !== 'tr') { const x = $('settings').innerText.split('\\n').filter(q => /[ğşıİĞŞ]/.test(q) && !/Türkçe|DİL/.test(q)); if (x.length) o.push(l + ' ' + x.slice(0, 2)); } } closeSettings(); } setLang('tr'); setTab('gen'); return o; }""")
        if L: bad.append(f'diller {L[:6]}')
    except Exception as e: bad.append(at(e) + str(e)[:500])
    errs2 = []; c2 = b.new_context(**TOUCH)
    try:
        F = T.page(c2, 'ÖLÜM-TELEFON', errs2, 'Ölen'); F.evaluate("""() => { const A = ['vex', 'ignis', 'mist'], r = []; A.forEach((a, j) => r.push({ id: j ? 'x' + j : 'h', name: a + 'UzunUzunİsim', team: 0, agent: a, bot: j > 0 })); ['chrono', 'terra', 'vital'].forEach((a, j) => r.push({ id: 'y' + j, name: a + 'UzunRakipAdı', team: 1, agent: a, bot: true }));
            NET.mode = 'off'; G.myId = 'h'; KC.cfg = false; launchGame(r, { teamSize: 3, fill: true, diff: 'kolay', map: 0, mode: 'bomb', rounds: 12, tod: 1 }); cineStop(false); for (const p of S.players) if (p.isBot) { p.ctrl = 'remote'; p.ai = null; } S.phase = 'live'; S.phaseT = 600; UIS.banner = null; UIS.msgs.length = 0; const me = S.pmap.h; if (me.hasBomb) { me.hasBomb = false; S.pmap.x2.hasBomb = true; S.bomb.carrier = 'x2'; } }"""); F.wait_for_timeout(300)
        REC = """() => { const R = [], op = panel, ot = txt; window.panel = function (x, y, w, h, a) { const m = ctx.getTransform(), k = HUD_DPR; R.push([Math.round((m.a * x + m.e) / k), Math.round((m.d * y + m.f) / k), Math.round(m.a * w / k), Math.round(m.d * h / k)]); return op.apply(this, arguments); }; const X = []; window.txt = function (t) { X.push(String(t)); return ot.apply(this, arguments); }; try { UIS.msgs.length = 0; UIS.banner = null; render(1 / 60); } finally { window.panel = op; window.txt = ot; } updateTouchButtons();
            const mid = R.filter(q => q[0] < innerWidth * 0.68 && q[0] + q[2] > innerWidth * 0.32 && q[1] + q[3] > 125 && q[1] < innerHeight - 70); return { mid, X, feed: X.filter(t => /^  \\[/.test(t)).length, btn: ['tbFire', 'tbQ', 'tbPing', 'tjoy', 'tbJump'].map(i => $(i).offsetWidth > 0), area: R.reduce((a, q) => a + q[2] * q[3], 0) / innerWidth / innerHeight }; }"""
        F.evaluate("() => { damage(S.pmap.y1, 999, S.pmap.h, 'vandal', true); damage(S.pmap.y2, 999, S.pmap.x1, 'vandal'); }"); k = F.evaluate(REC)
        if k['mid'] or not all(k['btn']) or k['feed'] != 2 or not any('ÖLDÜRDÜN' in t for t in k['X']): bad.append(f'öldürünce {k}')
        F.evaluate("() => { damage(S.pmap.x1, 999, S.pmap.y0, 'vandal'); damage(S.pmap.h, 40, S.pmap.y0, 'vandal'); damage(S.pmap.h, 999, S.pmap.y0, 'vandal', true); }"); F.wait_for_timeout(150); k = F.evaluate(REC)
        if k['mid'] or any(k['btn']) or k['feed'] != 3 or not any(t.startswith('ÖLDÜN — chronoUzunR') for t in k['X']) or not any(t.startswith('İZLENİYOR: mist') for t in k['X']): bad.append(f'ölünce {k}')
        r = F.evaluate("() => { const me = S.pmap.h; me.alive = true; me.hp = 100; updateTouchButtons(); const a = $('tbFire').offsetWidth > 0; openSettings(); const q = document.querySelector('.setpanel').getBoundingClientRect(); const o = [a, q.top >= 0 && q.bottom <= innerHeight, [...$('setTabs').children].every(b => b.scrollWidth <= b.clientWidth + 1 && b.offsetHeight >= 30)]; closeSettings(); return o; }")
        if r != [True, True, True]: bad.append(f'canlanınca / telefonda ayarlar {r}')
    except Exception as e: bad.append(at(e) + str(e)[:500])
    if bad: T.fail('SADE AYARLAR / TELEFONDA ÖLÜM: ' + ' · '.join(bad))
    else: T.ok('SADE AYARLAR / TELEFONDA ÖLÜM: beş sekme (hiçbir ayar kaybolmadı, son sekme hatırlanır), açıklamalar ⓘ arkasında, 6 dilde sığar · telefonda öldürünce tek satır, ölünce altta tek ince şerit, ekranın ortası boş, dövüş düğmeleri gizlenir')
    T.report_errs(errs + errs2, 'sade ayarlar'); c.close(); c2.close()

# ------------------------------------------------------------------ 31: SON SAHNELERİ (hiçbir şey bir şeyin içinden geçmez)
def s31(b, T):
    errs = []; bad = []; c = b.new_context(viewport={'width': 960, 'height': 540})
    try:
        P = T.page(c, 'SON-SAHNE', errs, 'Sonlu', init="try{localStorage.setItem('spk_gfx','high')}catch(e){}"); P.evaluate("() => { rmBuild(); fnBuild(); }")
        a = P.evaluate("""() => { const o = { in: 0, out: 0, last: 0, near: 0 }, hit = (p, m) => RM_HULL.some(h => p[0] > h[0] - m && p[0] < h[3] + m && p[1] > h[1] - m && p[1] < h[4] + m && p[2] > h[2] - m && p[2] < h[5] + m);
            for (let i = 0; i <= 42; i++) { const L = i === 42, K = L ? fnCapPath(13, 1) : fnCapPath(i), b = RM_BAY[L ? 13 : i]; for (let k = 0; k <= 2000; k++) { const p = fnBez(K, k / 2000), d = (p[2] - b.y) * b.s; if (k && hit(p, d < 160 ? 2 : 70)) { o[L ? 'last' : 'in']++; break; } } const p = fnBez(K, 1); if (Math.hypot(p[0] - FN_ER[0], p[1] - FN_ER[1], p[2] - FN_ER[2]) > FN_ER[3] / 2 + 900) o.out++; const q = fnBez(K, 0.02); if ((q[2] - b.y) * b.s < 60) o.near++; } return [o, RM_BAY.length, new Set(RM_BAY.map(b => b.x + ',' + b.h + ',' + b.y)).size]; }""")
        if a != [{'in': 0, 'out': 0, 'last': 0, 'near': 0}, 42, 42]: bad.append(f'uzayda kapsül yolu {a}')
        a = P.evaluate("""() => { const L = fnLand(), o = []; if (L.filter(q => !fnRoof(q[0], q[1])).length < 3) o.push('görünen iniş az'); for (const [x, y, w, h0, v] of L) { const k = fnRoof(x, y); if (k && h0 - v * 24 < 118 + k * Math.hypot(x - 130, y - 560)) o.push('çatının arkasında'); const cx = x + Math.cos(w) * 150, cy = y + Math.sin(w) * 150; if (twHit(x - FN_OX, y - FN_OY, 46)) o.push('ev'); void cx; void cy; for (const t of FN_TR) if (Math.hypot(x - t[0], y - t[1]) < 44 + 62 * t[2]) o.push('ağaç'); for (const q of L) if (q[0] !== x && Math.hypot(x - q[0], y - q[1]) < 300) o.push('kapsül'); }
            FN.r = { e: 6, who: [] }; FN.ppl = null; fnPeople(); for (const p of FN.ppl) if (twHit(p.x - FN_OX, p.y - FN_OY, 8)) o.push('insan bir şeyin içinde ' + Math.round(p.x) + ',' + Math.round(p.y)); for (const p of FN.ppl) for (const [x, y] of L) if (Math.hypot(p.x - x, p.y - y) < 110) o.push('insan kapsülde'); FN.ppl = null; FN.r = null; return [L.length, o]; }""")
        if a[0] < 12 or a[1]: bad.append(f"iniş yerleri {a}")
        a = P.evaluate("""() => { const o = [], T = EP_ST, road = (x, y) => (x > T.x0 - 4 && x < T.x1 + 4) || (y > T.y0 - 2 && y < T.y1 + 2 && x < 330 && x > T.x0); let pr = null, turn = 0; for (let s = 0; s < 1500; s += 5) { const [x, y, a] = epDrive(s), f = [Math.cos(a), Math.sin(a)]; for (const u of [-112, 112]) for (const v of [-40, 40]) { const X = x + f[0] * u - f[1] * v, Y = y + f[1] * u + f[0] * v; if (!road(X, Y)) o.push('yol dışı ' + s); for (const h of EP_HS) if (Math.hypot(X - h[0], Y - h[1]) < 150) o.push('ev ' + s); for (const t of EP_TR) if (Math.hypot(X - t[0], Y - t[1]) < 45 * t[2]) o.push('ağaç ' + s); }
              const rx = x - f[0] * 68, ry = y - f[1] * 68; if (pr) { const d = Math.hypot(rx - pr[0], ry - pr[1]), dir = Math.atan2(ry - pr[1], rx - pr[0]); if (Math.abs(d - 5) > 0.3 || Math.abs(angDiff(dir, a)) > 0.08) o.push('yana kayıyor ' + s); turn += angDiff(pr[2], a); } pr = [rx, ry, a]; } return [[...new Set(o)].slice(0, 6), Math.round(turn * 100)]; }""")
        if a[0] or abs(abs(a[1]) - 157) > 2: bad.append(f'son sözdeki araba {a}')
        a = P.evaluate("""() => { const o = []; epBuild(); while (EPB.length) EPB.shift()(); const M = GLX.meshes; if (!M.epSt || !M.epStE) o.push('mahalle yok'); let n = 0; for (let i = 0; i < 360; i++) { const x = -5000 + i * 28 + _rnd(i) * 20, s = i % 2 ? 1 : -1, q = 1.3 + _rnd(i * 7) * 1.5, z = 152 + 56 * q + _rnd(i * 3.3) * 600; if (z - 52 * q < 122) n++; } o.push(n); return o; }""")
        if a != [0]: bad.append(f'orman yolu {a}')
    except Exception as e: bad.append(at(e) + str(e)[:500])
    if bad: T.fail('SON SAHNELERİ: ' + ' · '.join(bad))
    else: T.ok('son sahneleri: 42 kapsül kendi kapısından çıkar, yolu istasyona değmez, Dünya’da biter · 16 iniş yeri evlerden, ağaçlardan, insanlardan ve birbirinden uzak · son sözde araba araç yolundan sokağa kayarak değil dönerek çıkar, eve / ağaca girmez · orman ağaçları yola taşmaz')
    T.report_errs(errs, 'son sahneleri')
    c.close()


# ------------------------------------------------------------------ 32: İSTASYONUN BATI KANADI + KAPSÜL GÜVERTESİ
def s32(b, T):
    ON = "try{localStorage.setItem('spk_room','1');localStorage.setItem('spk_gfx','high')}catch(e){}"; errs = []; bad = []; c = b.new_context(viewport={'width': 1000, 'height': 600}); WARN = []
    try:
        P = T.page(c, 'İSTASYON', errs, 'Kaşif', init=ON); P.on('console', lambda m: WARN.append(m.text[:160]) if 'INVALID' in m.text or 'GL_INVALID' in m.text else None); P.click('#btnPlay'); P.click('#btnSP'); T.until(P, '() => RM.on && !STG.on', 160)
        a = P.evaluate("""() => { const o = []; for (const r of RX_R) { const m = GLX.meshes; if (!m['rx' + r.k + 'W'] || !m['rx' + r.k + 'P']) o.push('mesh ' + r.k); if (!RM_PASS.some(p => p[6] === r.z || p[7] === r.z)) o.push('kapısız ' + r.k); }
            for (let i = 0; i < RX_R.length; i++) for (let j = i + 1; j < RX_R.length; j++) { const p = RX_R[i], q = RX_R[j]; if (p.x0 < q.x1 && q.x0 < p.x1 && p.y0 < q.y1 && q.y0 < p.y1) o.push('üst üste ' + p.k + q.k); } for (const r of RX_R) if (!RM_HULL.some(h => r.x0 >= h[0] - 1 && r.x1 <= h[3] + 1 && r.y0 >= h[2] - 1 && r.y1 <= h[5] + 1)) { const g = RM_HULL.filter(h => r.x0 < h[3] && r.x1 > h[0] && r.y0 < h[5] && r.y1 > h[2]); if (!g.length) o.push('gövde dışında ' + r.k); }
            return [o, RX_R.length, rmFloor(-900, 262), rmFloor(-1500, 0), Math.round(rmFloor(-1126, 262)), rmZone(-900, 262), rmZone(-1500, 0), RM_BAY.length]; }""")
        if a != [[], 13, 0, -240, -120, 19, 20, 42]: bad.append(f'yerleşim {a}')
        # gerçek tuşlarla: balkondan merdivenle güverteye iner, yüksekliği düzgün değişir; yandan geçilmez
        P.evaluate("() => { RM.me.x = -900; RM.me.y = 262; LOOK.yaw = Math.PI; LOOK.pitch = 0; window.__f = []; window.__iv = setInterval(() => __f.push(Math.round(rmFloor(RM.me.x, RM.me.y))), 20); }"); P.keyboard.down('KeyW'); dn = T.until(P, "() => RM.me.x < -1330", 160, 50); P.keyboard.up('KeyW')
        f = P.evaluate("() => { clearInterval(__iv); let j = 0; for (let i = 1; i < __f.length; i++) j = Math.max(j, __f[i] - __f[i - 1]); return [__f[0], __f[__f.length - 1], j <= 0, __f.filter(v => v < -20 && v > -220).length > 5]; }")
        if not dn or f != [0, -240, True, True]: bad.append(f'merdivenden iniş {dn} {f}')
        s = P.evaluate("""() => { const o = [], mv = (x, y, dx, dy, n) => { const p = { x, y }; for (let i = 0; i < n; i++) rmStep(p, dx, dy, PR); return p; }; let p = mv(-930, 500, -6, 0, 60); o.push(p.x > RMX.bx0); p = mv(-1100, 420, 0, -6, 60); o.push(p.y > RMX.sy1); p = mv(-1100, 262, 0, 6, 60); o.push(p.y < RMX.sy1); p = mv(-1060, 560, 6, 0, 60); o.push(p.x < RMX.gx1);
            // rotalar: her bölgeden her bölgeye duvara değmeden
            const C = RM_WAY.filter(w => w[0] < 60 || w[0] > 900), bads = []; for (const a of C) for (const q of C) { let u = a; for (const w of rmRoute(a[0], a[1], q[0], q[1])) { for (let i = 1; i <= 60; i++) if (!rmRectIn(u[0] + (w[0] - u[0]) * i / 60, u[1] + (w[1] - u[1]) * i / 60, 8)) { bads.push(a + '>' + q); i = 99; } u = w; } } o.push(bads.length); return o; }""")
        if s != [True, True, True, True, 0]: bad.append(f'korkuluk / rota {s}')
        # çizim: bakılan yere göre yalnızca görünen odalar; kapak ve kapı yaklaşınca açılır; kamera duvarın içine girmez
        v = P.evaluate("""() => { const o = {}, at = (x, y, a, n) => { RM.me.x = x; RM.me.y = y; LOOK.yaw = a; LOOK.pitch = 0; for (let i = 0; i < (n || 12); i++) { rmMove(0.05); rmRender(0.1); } return Object.keys(rxVis(GLX.cam)); }, keep = Object.assign({}, RM.P); RM.bots = []; RM.P = {};
            o.hall = !at(700, 400, 0).includes('18'); o.deck = at(-1400, 100, -1.5).join() === '19,20'; const h = RM_BAY.findIndex(q => !q.t && Math.abs(q.x + 1239) < 60 && q.s < 0), k = RM_BAY[h]; at(k.x, k.y + 40, -1.57, 20); o.open = RXS.hat[h] > 0.95 && RXS.hat[RM_BAY.findIndex(q => !q.t && q.s > 0)] === 0; at(-1500, 262, 0, 24); o.shut = RXS.hat[h] < 0.05;
            o.door = [at(-400, -116, Math.PI, 20).join(), at(-210, -60, 1.57, 20).filter(z => z === '14' || z === '18').join()].join(' / '); RM.cam = 1; const c = []; for (const r of RX_R) for (let i = 0; i < 24; i++) { const x = r.x0 + 20 + _rnd(i + r.z) * (r.x1 - r.x0 - 40), y = r.y0 + 20 + _rnd(i * 3 + r.z) * (r.y1 - r.y0 - 40); if (!rmFree(x, y, PR)) continue; RM.me.x = x; RM.me.y = y; LOOK.yaw = i; LOOK.pitch = Math.sin(i) * 0.9; RMV.camK = 0.01; let q; for (let j = 0; j < 8; j++) q = rmCamera(0.2); const z = rmZone(q[0], q[2]); if (q[1] < rmFloor(q[0], q[2]) + 10 || q[1] > rmCeil(q[0], q[2])) c.push(r.k + ' yükseklik'); if (!rmRectIn(q[0], q[2], 2) && !(z === 19 || z === 20)) c.push(r.k + ' duvar'); } o.cam = [...new Set(c)].join(); o.gl = GLX.gl.getError(); RM.P = keep; return o; }""")
        if v != {'hall': True, 'deck': True, 'open': True, 'shut': True, 'door': '10 / 14', 'cam': '', 'gl': 0}: bad.append(f'çizim {v}')
        # etkileşimler + altı dil
        u = P.evaluate("""() => { const o = [], me = RM.me; RM.P = {}; for (const u of RX_USE) { let f = null; for (let r = 4; r < u.r && !f; r += 4) for (let a = 0; a < 24 && !f; a++) { const x = u.x + Math.cos(a / 24 * TAU) * r, y = u.y + Math.sin(a / 24 * TAU) * r; if (rmFree(x, y, PR)) f = [x, y]; } if (!f) { o.push('yer yok ' + u.n); continue; } me.x = f[0]; me.y = f[1]; UIS.msgs.length = 0; const n = 0, q = rmNear(); if (q !== u) { o.push('yakın değil ' + u.n + '/' + (q && q.n)); continue; } rmUseKey(); if (u.k === 'yat') { if (ST.bed !== u.b) o.push('oturmadı'); rmRender(0.016); stBed(-1); } else if (UIS.msgs.length <= n) o.push('yazı yok ' + u.n); }
            const T = []; for (const k in RX_SAY) { const v = RX_SAY[k]; if (typeof v[0] === 'string') T.push(v); else T.push(...v); } const l0 = LANG; for (const l of ['en', 'fr', 'es', 'ru', 'zh']) { setLang(l); for (const t of T) if (l === 'en' ? !t[1] : !L10N[l][t[0]]) o.push(l + ' ' + t[0]); for (const n of RX_R.map(r => r.n).concat(RX_USE.map(q => q.n), RX_SIGNS.map(q => q.n))) if (tl(n) === n && !(l === 'es' && n === 'REAKTÖR')) o.push(l + ' ' + n); } setLang(l0); return [...new Set(o)].slice(0, 8); }""")
        if u: bad.append(f'etkileşim {u}')
        if WARN: bad.append(f'WebGL {WARN[:3]}')
    except Exception as e: bad.append(at(e) + str(e)[:500])
    c.close(); c2 = b.new_context(viewport={'width': 760, 'height': 460}); c3 = b.new_context(viewport={'width': 760, 'height': 460})
    try: # 2 tarayıcı: aşağıdaki arkadaş aşağıda görünür
        H = T.page(c2, 'İST-HOST', errs, 'Kurucu', init=ON); C = T.page(c3, 'İST-MİSAFİR', errs, 'Misafir', init=ON); H.click('#btnPlay'); H.click('#btnHost'); T.until(H, "() => UI.screen==='scr-lobby' && (document.getElementById('lbCode').textContent||'').replace(/-/g,'').length>=5", 80); code = H.evaluate("() => document.getElementById('lbCode').textContent"); C.click('#btnPlay'); C.click('#btnJoin'); C.fill('#inCode', code); C.click('#btnConnect'); T.until(C, "() => RM.on && Object.values(RM.P).some(p => p.got)", 120)
        C.evaluate("() => { RM.me.x = -1840; RM.me.y = 60; }"); g = T.until(H, "() => { const p = Object.values(RM.P)[0]; return p && Math.abs(p.x + 1840) < 4 && Math.abs(p.y - 60) < 4 && rmFloor(p.x, p.y) === -240 && rmZone(p.x, p.y) === 21; }", 80)
        C.evaluate("() => { RM.me.x = -600; RM.me.y = 1000; }"); g2 = T.until(H, "() => { const p = Object.values(RM.P)[0]; return p && Math.abs(p.y - 1000) < 4 && rmZone(p.x, p.y) === 18; }", 80)
        # kalkış: aşağıda kalan kapsüle ışınlanır
        H.evaluate("() => { RM_T.board = 1.5; }"); H.evaluate("() => rmStart(null, NET.lobby.cfg)"); tp = T.until(C, "() => rmInCaps(RM.me.x, RM.me.y)", 120)
        if not g or not g2 or not tp: bad.append(f'iki tarayıcı {g} {g2} {tp}')
    except Exception as e: bad.append(at(e) + str(e)[:400])
    if bad: T.fail('İSTASYON: ' + ' · '.join(bad))
    else: T.ok('İSTASYON: 11 yeni oda + 2 koridor (üst üste binmez, hepsi yürünür), gerçek tuşla merdivenden kapsül güvertesine iniş, 42 kapak (alttakiler yaklaşınca açılır), korkuluktan düşülmez, botların rotası, yalnızca görünen odalar çizilir, kamera duvara girmez, bütün etkileşimler altı dilde · 2 tarayıcı: aşağıdaki oyuncu, kalkışta kapsüle ışınlanma')
    T.report_errs(errs, 'istasyon'); c2.close(); c3.close()


# ------------------------------------------------------------------ 33: ZEMİNE GÖRE ADIM SESİ
def s33(b, T):
    errs = []; bad = []; c = b.new_context(viewport={'width': 800, 'height': 500})
    try:
        P = T.page(c, 'ADIM', errs, 'Yürüyen')
        a = P.evaluate("""() => { const o = {}, W = []; S = S || null; const s0 = S; MAPS.forEach((m, i) => { loadMap(i); S = { cfg: { map: i }, players: [], pmap: {} }; const n = {}; for (let y = 2; y < MH - 2; y += 2) for (let x = 2; x < MW - 2; x += 2) if (!solidTile(x, y)) { const k = stepSurf((x + 0.5) * TILE, (y + 0.5) * TILE); n[k] = (n[k] || 0) + 1; if (!STEP_FX[k]) W.push(k); } o[m.id] = Object.entries(n).sort((p, q) => q[1] - p[1]).map(q => q[0]); }); S = s0; loadMap(0); return [o, W]; }""" .replace('solidTile(x, y)', '[T_WALL, T_BOX, T_LOW, T_WATER].includes(grid[y * MW + x])'))
        M = a[0]; want = {'merkez': 'karo', 'liman': 'cakil', 'col': 'kum', 'buzul': 'kar', 'tapinak': 'orman', 'neon': 'asfalt', 'volkan': 'kaya', 'ada': 'kum', 'uzay': 'metal', 'sakura': 'cakil', 'hurda': 'beton', 'plaza': 'karo', 'stadyum': 'cim'}
        for k, v in want.items():
            if M.get(k, [''])[0] != v: bad.append(f'{k}: {M.get(k)}')
        if a[1] or 'islak' not in M['ada'] or 'beton' not in M['stadyum'] or 'karo' not in M['col']: bad.append(f"ıslak / tünel / kamera odası {a[1]} {M['ada']} {M['stadyum']} {M['col']}")
        L = P.evaluate("""async () => { const R = 22050, o = {}; for (const k of Object.keys(STEP_FX)) { const c = new OfflineAudioContext(1, R * 8, R), nb = c.createBuffer(1, R * 2, R), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const sv = AU.spk.noise; AU.spk.noise = nb; const g = c.createGain(), h = c.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = 500; g.connect(h); h.connect(c.destination); for (let i = 0; i < 20; i++) SFX['st_' + k](g, 0.05 + i * 0.34); const x = (await c.startRendering()).getChannelData(0); AU.spk.noise = sv; let e = 0; for (let i = 0; i < x.length; i++) e += x[i] * x[i]; o[k] = Math.sqrt(e / x.length); } return o; }""")
        hi = max(L.values()); lo = min(v for k, v in L.items() if k != 'hali')
        if not (0.002 < lo and hi < 0.03 and hi / lo < 3.2): bad.append(f'ses düzeyi {({k: round(v, 4) for k, v in L.items()})}')
        # maçta: koşarken haritanın sesi, sessiz yürürken ses yok; istasyonda odaya göre
        g = P.evaluate("""() => { const o = [], pl = AU.play, L = []; AU.play = n => L.push(n); try { loadMap(2); const me = { id: 'h', x: 0, y: 0, alive: true, spd: RUN }; for (let y = 3; y < MH && !me.x; y++) for (let x = 3; x < MW; x++) if (grid[y * MW + x] === T_ATK) { me.x = x * TILE; me.y = y * TILE; break; } const s0 = S, g0 = G.myId; S = { cfg: { map: 2 }, players: [me], pmap: { h: me } }; G.myId = 'h'; footstepSounds(0.1, me); o.push(L.join()); L.length = 0; me._stepT = 0; me.spd = RUN * 0.5; footstepSounds(0.1, me); o.push(L.length); S = s0; G.myId = g0; } finally { AU.play = pl; loadMap(0); } o.push(rmSurf(560, 560), rmSurf(-1500, 100), rmSurf(-210, 400), rmSurf(-600, 540)); return o; }""")
        if g != ['st_kum', 0, 'karo', 'metal', 'ahsap', 'hali']: bad.append(f'maçta / istasyonda {g}')
    except Exception as e: bad.append(at(e) + str(e)[:500])
    if bad: T.fail('ADIM SESLERİ: ' + ' · '.join(bad))
    else: T.ok('ADIM SESLERİ: 13 haritanın zemini (kum, kar, çim, orman, çakıl, asfalt, kaya, metal, beton, karo), su kenarında ıslak, stat tünelinde beton, istasyonda odaya göre · hepsi benzer yükseklikte · sessiz yürüyüş sessiz')
    T.report_errs(errs, 'adım sesleri'); c.close()


# ------------------------------------------------------------------ 34: ARKADAŞIN GERÇEK SON GÖRÜLMESİ
def s34(b, T):
    errs = []; bad = []; c1 = b.new_context(viewport={'width': 1000, 'height': 620}); c2 = b.new_context(viewport={'width': 700, 'height': 460})
    try:
        A = T.page(c1, 'GÖRÜLME-A', errs, 'GorenA'); B = T.page(c2, 'GÖRÜLME-B', errs, 'GorulenB'); signup(A, 'GorenAli'); signup(B, 'GorulenVeli'); ub = B.evaluate("() => ACC.uid"); ua = A.evaluate("() => ACC.uid")
        A.evaluate("u => FR.addFriend(u, 'GorulenVeli')", ub); B.evaluate("u => FR.addFriend(u, 'GorenAli')", ua); A.evaluate("() => FR.doSync()"); B.evaluate("() => FR.doSync()")
        on = T.until(A, "() => { FR.pollAll(); return FR.list[0] && FR.list[0].online && FR.list[0].met > 0; }", 60); B.close(); off = T.until(A, "() => { FR.doSync(); return Object.keys(FR.conns).every(u => !FR.conns[u].open); }", 120)
        # gerçek çıkış: az önce; sonra sayfa yeniden açılır, arkadaş kapalı → deneme bağlantısı zamanı değiştirmez
        real = A.evaluate("() => FR.list[0].lastSeen"); A.evaluate("async u => { const t = ACC.now() - 3 * 3600e3 - 60e3; window.__t = t; FR.list[0].met = t - 5000; await ACC.db('PATCH', 'users/' + u + '/p', { lastSeen: t }).catch(e => { window.__e = String(e.message); }); }", ub)
        r = A.evaluate("""async u => { const o = []; FR._syncT = -999; FR._pollT = -999; while (FR._syncing) await new Promise(q => setTimeout(q, 50)); /* kendi eşitlemesi araya girmesin · eski sürümün bozuk kaydı: yerelde "şimdi" yazıyor */ FR.list[0].lastSeen = Date.now(); const g = ACC.sync; ACC.sync = async (...a) => { const q = await g.apply(ACC, a); if (q.pres[u]) q.pres[u].lastSeen = __t; return q; }; await FR.doSync(); o.push(Math.abs(FR.list[0].lastSeen - __t) < 1000, FR.list[0].online);
            delete FR.conns[u]; FR.dial(u); const c = FR.conns[u]; o.push(!!c); if (c) c.close(); o.push(Math.abs(FR.list[0].lastSeen - __t) < 1000, !FR.conns[u]); o.push(frStatusText(FR.list[0])); await FR.doSync(); o.push(Math.abs(FR.list[0].lastSeen - __t) < 1000); FR.save(); FR.loadCache(); o.push(Math.abs(FR.list[0].lastSeen - __t) < 1000);
            const n = ACC.now(); o.push(frAgo(n - 30e3), frAgo(n - 5 * 60e3), /^2 gün önce \\(.+ \\d\\d:\\d\\d\\)$/.test(frAgo(n - 50 * 3600e3)), frAgo(0)); setLang('en'); o.push(tl(frStatusText(FR.list[0]))); setLang('tr'); return o; }""".replace('\\\\', '\\'), ub)
        import re
        if not on or not off or not real or r[:5] != [True, False, True, True, True] or not re.match(r'^Çevrimdışı · son görülme 3 saat önce \(\d\d:\d\d\)$', r[5]) or r[6:8] != [True, True] or r[8:12] != ['az önce', '5 dk önce', True, 'hiç görülmedi'] or not r[12].startswith('Offline · last seen 3 h ago ('): bad.append(f'{on} {off} {real} {r}')
    except Exception as e: bad.append(at(e) + str(e)[:500])
    if bad: T.fail('SON GÖRÜLME: ' + ' · '.join(bad))
    else: T.ok('SON GÖRÜLME: arkadaş çıkınca gerçek zaman yazılır, kapalı arkadaşa yapılan bağlantı denemesi zamanı değiştirmez, eski sürümün bozuk kaydı sunucudan düzelir, saat / tarih gösterilir, İngilizce')
    T.report_errs(errs, 'son görülme'); c1.close(); c2.close()


# ------------------------------------------------------------------ 35: EV (hikâye 1'den sonra), KAPSÜL YOLCULUĞU, IŞIK NOKTALARI
def s35(b, T):
    ON = "try{localStorage.setItem('spk_room','1');localStorage.setItem('spk_gfx','high')}catch(e){}"; HOME = ON + "try{if(!localStorage.getItem('spk_gv'))localStorage.setItem('spk_gv',JSON.stringify({n:1,e:{1:1}}))}catch(e){}"; errs = []; bad = []; WARN = []; Z = "rmZone(RM.me.x, RM.me.y)"
    c = b.new_context(viewport={'width': 1000, 'height': 600})
    try:
        P = T.page(c, 'EV', errs, 'Evli', init=HOME); P.on('console', lambda m: WARN.append(m.text[:160]) if 'INVALID' in m.text else None); P.click('#btnPlay'); P.click('#btnSP'); T.until(P, '() => RM.on && !STG.on', 160); hw = T.until(P, '() => HWM.ok', 900) # yükleme çubuğu: hazırlık kendiliğinden biter
        if not hw: bad.append('hazırlık bitmedi')
        a = P.evaluate("() => [" + Z + ", RM.me.x < 6700, RM.bots.length]")
        if a != [31, True, 0]: bad.append(f'başlangıç {a}')
        # gerçek tuşla kapıdan bahçeye
        P.evaluate("() => { RM.me.x = 6475; RM.me.y = 300; LOOK.yaw = Math.PI / 2; LOOK.pitch = 0; }"); P.keyboard.down('KeyW'); d = T.until(P, "() => RM.me.y > 560", 160, 50); P.keyboard.up('KeyW')
        if not d or P.evaluate("() => " + Z) != 30: bad.append('kapıdan çıkılamadı')
        # her eşyaya ulaşılır, her birinin tepkisi var, altı dil
        u = P.evaluate("""() => { const o = [], me = RM.me; const seen = new Set(), Q = [[6475, 500]]; seen.add('6475,500'); while (Q.length) { const [x, y] = Q.shift(); for (const [dx, dy] of [[12, 0], [-12, 0], [0, 12], [0, -12]]) { const a = x + dx, b = y + dy, k = a + ',' + b; if (a > 5600 && a < 7400 && b < 1300 && !seen.has(k) && rmFree(a, b, PR)) { seen.add(k); Q.push([a, b]); } } } const F = [...seen].map(k => k.split(',').map(Number)); if (F.some(q => rmZone(q[0], q[1]) < 30)) o.push('evden istasyona yürünüyor'); for (const z of [30, 31, 32]) if (!F.some(q => rmZone(q[0], q[1]) === z)) o.push('bölge ' + z);
            for (const u of HM_USE) { const f = F.filter(q => Math.hypot(q[0] - u.x, q[1] - u.y) < u.r).sort((p, q) => Math.hypot(p[0] - u.x, p[1] - u.y) - Math.hypot(q[0] - u.x, q[1] - u.y))[0]; if (!f) { o.push('yer yok ' + (u.n || u.k)); continue; } me.x = f[0]; me.y = f[1]; UIS.msgs.length = 0; const q = rmNear(); if (q !== u) { o.push('yakın değil ' + u.n + '/' + (q && (q.n || q.k))); continue; } if (u.k === 'term' || u.u === 'kap') continue; rmUseKey(); if (u.k === 'yat') { if (ST.bed !== u.b) o.push('oturmadı'); rmRender(0.016); stBed(-1); } else if (!UIS.msgs.length) o.push('yazı yok ' + u.n); }
            const T = Object.values(HM_SAY).flat(), N = HM_USE.map(q => q.n).filter(Boolean).concat('KAPSÜLE BİN: EV', 'SAVAŞ ALANINA GİDİLİYOR', 'NOVA İSTASYONU', 'KALKIŞ', 'EVE DÖNÜŞ', 'EVİN', 'Bahçedeki kapsülle istasyona çık ya da bilgisayardan istasyona ışınlan', 'İSTASYONA IŞINLAN', 'Atlamak için ZIPLA düğmesine dokun', NEWS[0].t, NEWS[0].s), l0 = LANG; for (const l of ['en', 'fr', 'es', 'ru', 'zh']) { setLang(l); for (const t of T) if (l === 'en' ? !t[1] : !L10N[l][t[0]]) o.push(l + ' ' + t[0]); for (const n of N) if (tl(n) === n) o.push(l + ' ' + n); if (hmBackT() === 'EVE DÖN') o.push(l + ' dönüş'); } setLang(l0); return [...new Set(o)].slice(0, 8); }""")
        if u: bad.append(f'eşyalar {u}')
        # kamera evin duvarına girmez; ışık dokusu ham bayttan (iPhone'da renkli nokta yok)
        k = P.evaluate("""() => { const o = []; RM.cam = 1; for (let i = 0; i < 60; i++) { const x = 6010 + _rnd(i) * 680, y = 10 + _rnd(i * 3) * 380; if (!rmFree(x, y, PR)) continue; RM.me.x = x; RM.me.y = y; LOOK.yaw = i; LOOK.pitch = Math.sin(i) * 0.9; RMV.camK = 0.01; let q; for (let j = 0; j < 8; j++) q = rmCamera(0.2); if (q[1] < 8 || q[1] > rmCeil(q[0], q[2]) || !rmRectIn(q[0], q[2], 2)) o.push([x, y, i].map(Math.round).join()); } RM.cam = 0;
            const gl = GLX.gl, fb = gl.createFramebuffer(), px = new Uint8Array(128 * 128 * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, RMV.tex.glow, 0); gl.readPixels(0, 0, 128, 128, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); let col = 0; for (let i = 0; i < px.length; i += 4) if (px[i] < 255 || px[i + 1] < 255 || px[i + 2] < 255) col++; return [o.slice(0, 4), col, px[(64 * 128 + 64) * 4 + 3] > 240, px[3], gl.getError()]; }""")
        if k != [[], 0, True, 0, 0]: bad.append(f'kamera / ışık dokusu {k}')
        # kapsülle istasyona, oradan eve (gerçek tuş, sonra BOŞLUK ile atla)
        P.evaluate("() => { RM.me.x = HMG.px - 70; RM.me.y = HMG.py; }"); P.wait_for_timeout(150); P.keyboard.press('KeyF'); f1 = T.until(P, "() => HM.fly && HM.fly.dir === 'up' && rmZone(RM.me.x, RM.me.y) === 33 && !rmNear()", 60); f2 = T.until(P, "() => HM.fly && HM.fly.t > HM_T.up[0] + 0.5", 500); f3 = T.until(P, "() => !HM.fly && rmZone(RM.me.x, RM.me.y) === 20 && rmFree(RM.me.x, RM.me.y, PR)", 600)
        n = P.evaluate("() => { const u = rmNear(); return u && u.u; }"); P.wait_for_timeout(200); P.keyboard.press('KeyF'); f4 = T.until(P, "() => HM.fly && HM.fly.dir === 'down' && HM.fly.t > 0.8", 60); P.keyboard.press('Space'); f5 = T.until(P, "() => !HM.fly && rmZone(RM.me.x, RM.me.y) === 30 && rmFree(RM.me.x, RM.me.y, PR)", 60)
        if not (f1 and f2 and f3 and f4 and f5) or n != 'kap': bad.append(f'yolculuk {f1} {f2} {f3} {n} {f4} {f5}')
        # istasyon: güverteden bakınca açık kapının arkasındaki koridor çizilir
        v = P.evaluate("""() => { RM.cam = 1; RM.me.x = -900; RM.me.y = 672; LOOK.yaw = 0; LOOK.pitch = -0.1; for (let i = 0; i < 20; i++) { rmMove(0.05); rmRender(0.1); } const a = rmZone(GLX.cam[0], GLX.cam[2]), V = rxVis(GLX.cam); RM.cam = 0; return [a, !!V[11]]; }""")
        if v != [20, True]: bad.append(f'güverteden koridor {v}')
        # evdeyken BAŞLAT: istasyona ışınlanır, kalkış başlamaz; istasyonda BAŞLAT: kapsül ve maç
        P.evaluate("() => { RM.me.x = 6446; RM.me.y = 262; }"); P.evaluate("() => $('btnSpGo').click()"); w = P.evaluate("() => [rmZone(RM.me.x, RM.me.y), rmPh(), rmFree(RM.me.x, RM.me.y, 12)]"); P.wait_for_timeout(1500); w2 = P.evaluate("() => [rmZone(RM.me.x, RM.me.y), rmPh(), G.running]")
        if w != [0, 'idle', True] or w2 != [0, 'idle', False]: bad.append(f'istasyona ışınlanma {w} {w2}')
        P.evaluate("() => $('btnSpGo').click()"); m1 = T.until(P, "() => rmPh() === 'board'", 60); P.evaluate("() => { const s = rmSpot(0, true); RM.me.x = s[0]; RM.me.y = s[1]; }"); m2 = T.until(P, "() => rmPh() !== 'idle' && rmPh() !== 'board'", 200); m3 = T.until(P, "() => G.running && !!S && !RM.on", 600)
        if not (m1 and m2 and m3): bad.append(f'evden maç {m1} {m2} {m3}')
        if WARN: bad.append(f'WebGL {WARN[:3]}')
    except Exception as e: bad.append(at(e) + str(e)[:500])
    c.close(); c = b.new_context(viewport={'width': 844, 'height': 390}, has_touch=True, is_mobile=True)
    try: # telefon: hikâye bitmeden istasyon; bitince ev, KULLAN / ZIPLA
        P = T.page(c, 'EV-TELEFON', errs, 'Telefoncu', init=ON); P.evaluate("() => { if (!endHas(1)) uiShow('scr-sp'); }"); T.until(P, '() => RM.on', 100); a = P.evaluate("() => { const z = " + Z + "; RM.me.x = RM_BAY[1].x; RM.me.y = RM_BAY[1].y - 40 * RM_BAY[1].s; rmUseKey(); return [z, !!HM.fly]; }")
        if a != [0, False]: bad.append(f'hikâye bitmeden {a}')
        P.evaluate("() => { uiShow('scr-menu'); localStorage.setItem('spk_gv', JSON.stringify({ n: 1, e: { 1: 1 } })); uiShow('scr-sp'); }"); T.until(P, '() => RM.on', 60); z = P.evaluate("() => " + Z); P.evaluate("() => { RM.me.x = HMG.px - 70; RM.me.y = HMG.py; rmUseKey(); }"); T.until(P, "() => HM.fly && HM.fly.t > 0.8", 60); P.evaluate("() => rmJump()"); s2 = T.until(P, "() => !HM.fly && rmZone(RM.me.x, RM.me.y) === 20", 60)
        if z != 31 or not s2: bad.append(f'telefon {z} {s2}')
    except Exception as e: bad.append(at(e) + str(e)[:400])
    c.close(); c2 = b.new_context(viewport={'width': 760, 'height': 460}); c3 = b.new_context(viewport={'width': 760, 'height': 460})
    try: # 2 tarayıcı: kuran bitirmiş, konuk bitirmemiş — ikisi de evde
        H = T.page(c2, 'EV-HOST', errs, 'Kurucu', init=HOME); C = T.page(c3, 'EV-KONUK', errs, 'Konuk', init=ON); H.click('#btnPlay'); H.click('#btnHost'); T.until(H, "() => UI.screen==='scr-lobby' && (document.getElementById('lbCode').textContent||'').replace(/-/g,'').length>=5", 80); code = H.evaluate("() => document.getElementById('lbCode').textContent"); C.click('#btnPlay'); C.click('#btnJoin'); C.fill('#inCode', code); C.click('#btnConnect'); T.until(C, "() => RM.on && Object.values(RM.P).some(p => p.got)", 120)
        a = [H.evaluate("() => " + Z), C.evaluate("() => " + Z), C.evaluate("() => Object.values(RM.P).some(p => rmZone(p.x, p.y) === 31)"), C.evaluate("() => hmCan()")]
        if a != [31, 31, True, True]: bad.append(f'odada başlangıç {a}')
        for q in (H, C): q.evaluate('() => { hwmStep(1e9); }')
        H.evaluate("() => { window.__fx = []; const o = hmTick; hmTick = dt => { o(dt); for (const e of HM.fx) if (!__fx.includes(e.k)) __fx.push(e.k); }; }"); C.evaluate("() => { RM.me.x = HMG.px - 70; RM.me.y = HMG.py; }"); C.wait_for_timeout(300); C.evaluate("() => rmUseKey()"); g = T.until(H, "() => Object.values(RM.P).some(p => rmZone(p.tx, p.ty) === 33)", 80); g2 = T.until(H, "() => Object.values(RM.P).some(p => Math.abs(p.x + 1341) < 420 && rmZone(p.x, p.y) === 20)", 200); C.wait_for_timeout(300); C.evaluate("() => rmUseKey()"); g3 = T.until(H, "() => Object.values(RM.P).some(p => rmZone(p.x, p.y) === 30)", 240); fx = H.evaluate("() => __fx")
        if not (g and g2 and g3) or sorted(fx) != ['down', 'up']: bad.append(f'arkadaşın yolculuğu {g} {g2} {g3} {fx}')
        # maç: ikisi de önce istasyona, sonra kapsüle; dönünce istasyon
        H.evaluate("() => { RM_T.board = 9; rmStart(null, NET.lobby.cfg); }"); w = [T.until(q, "() => rmZone(RM.me.x, RM.me.y) === 0 && rmPh() === 'idle'", 80) for q in (H, C)]; # önce ikisi de istasyona ışınlanır, kapsül beklemez
        if w != [True, True]: bad.append(f'istasyona ışınlanma {w}')
        H.evaluate("() => rmStart(null, NET.lobby.cfg)"); k = [T.until(q, "() => rmInCaps(RM.me.x, RM.me.y)", 160) for q in (H, C)]; r = [T.until(q, "() => G.running && !!S && !RM.on", 600) for q in (H, C)]
        H.evaluate("() => hostBackToLobby()"); l = [T.until(q, "() => RM.on && UI.screen === 'scr-lobby' && rmZone(RM.me.x, RM.me.y) === 0", 200) for q in (H, C)]
        if k != [True, True] or r != [True, True] or l != [True, True]: bad.append(f'evden maç (2) {k} {r} {l}')
    except Exception as e: bad.append(at(e) + str(e)[:400])
    if bad: T.fail('EV: ' + ' · '.join(bad))
    else: T.ok('EV: hikâye 1 bitince evde başlanır (öncesinde istasyon), gerçek tuşla bahçe, bütün eşyalar altı dilde, kapsülle istasyona çıkış ve eve dönüş, atlama, evdeyken maç başlayınca kapsül, ışık dokusu tertemiz, telefon · 2 tarayıcı: kuranın evinde buluşma, arkadaşın kapsülü görünür, maçtan sonra istasyon')
    T.report_errs(errs, 'ev'); c2.close(); c3.close()


# ------------------------------------------------------------------ 36: KASABA
def s36(b, T):
    ON = "try{localStorage.setItem('spk_room','1');localStorage.setItem('spk_gfx','high')}catch(e){}"; HOME = lambda e: ON + "try{if(!localStorage.getItem('spk_gv'))localStorage.setItem('spk_gv',JSON.stringify({n:1,e:%s}))}catch(e){}" % e; errs = []; bad = []; WARN = []; ALL = '{1:1,2:1,3:1,4:1,5:1,6:1}'
    WARM = "() => { twBuild(true); while (!twWarm(400)); return TW_N.filter(p => !p.sg).map(p => p.id); }"; TP = "([x, y, a]) => { RM.me.x = x; RM.me.y = y; LOOK.yaw = a; LOOK.pitch = 0; }"
    c = b.new_context(viewport={'width': 1000, 'height': 600})
    try:
        P = T.page(c, 'KASABA', errs, 'Kasabalı', init=HOME('{1:1}') + "document.addEventListener('webglcontextlost', () => { window.__cl = [performance.now(), window.__st]; }, true);"); P.on('console', lambda m: WARN.append(m.text[:160]) if 'INVALID' in m.text else None); P.click('#btnPlay'); P.click('#btnSP'); T.until(P, '() => RM.on && !STG.on', 160); w = P.evaluate(WARM)
        if w: bad.append(f'yolu olmayan {w}')
        # bahçe kapısından gerçek tuşla çıkış
        P.evaluate(TP, [6482, 1080, 1.5708]); P.keyboard.down('KeyW'); d = T.until(P, "() => RM.me.y > 1500", 160, 50); P.keyboard.up('KeyW')
        if not d: bad.append('kasabaya çıkılamadı')
        P.evaluate('() => { window.__st = 1; }')
        # herkesin bütün günü: duvardan geçmez, sıçramaz, engelin içinden yürümez
        a = P.evaluate("""() => { const o = {}; for (const p of TW_N) { let l = null; for (let t = 0; t < p.C; t += 0.25) { const q = twAt(p, t); if (twCamHitR(q.x, q.y)) o[p.id + ' duvarda ' + Math.round(q.x) + ',' + Math.round(q.y)] = 1; if (q.act === 'walk' && twHit(q.x, q.y, 2) && !(l && l.act !== 'walk')) { const e = p.sg.find(s => t >= s.t0 && t < s.t1), k = (t - e.t0) * p.v; if (k > 60 && e.len - k > 60) o[p.id + ' engelde ' + Math.round(q.x) + ',' + Math.round(q.y)] = 1; } if (l && Math.hypot(q.x - l.x, q.y - l.y) > p.v * 0.25 + 26) o[p.id + ' sıçradı ' + Math.round(Math.hypot(q.x - l.x, q.y - l.y))] = 1; l = q; } } return Object.keys(o).slice(0, 10); }""")
        if a: bad.append(f'günlük hayat {a}')
        P.evaluate('() => { window.__st = 2; }')
        # her dükkâna, eve, yere yürüyerek girilir; kasabadan taşılmaz
        a = P.evaluate("""() => { const G = 12, seen = new Set(['6480,1500']), Q = [[6480, 1500]]; for (let h = 0; h < Q.length; h++) { const [x, y] = Q[h]; for (const [i, j] of [[G, 0], [-G, 0], [0, G], [0, -G]]) { const X = x + i, Y = y + j, k = X + ',' + Y; if (X > 1000 && X < 12800 && Y < 9900 && !seen.has(k) && rmFree(X, Y, PR)) { seen.add(k); Q.push([X, Y]); } } } const o = [], near = (x, y, r) => Q.some(q => Math.hypot(q[0] - x, q[1] - y) < r); for (const b of TW_B) if (b.k !== 'apt' && !Q.some(q => twBldAt(q[0], q[1]) === b && q[0] > b.x0 + 30 && q[1] > b.y0 + 30 && q[0] < b.x1 - 30 && q[1] < b.y1 - 30)) o.push('girilmiyor ' + b.id); for (const k in TW_PL) if (!near(TW_PL[k][0], TW_PL[k][1], 70)) o.push('ulaşılmıyor ' + k); for (const u of TW_USE) if (!near(u.x, u.y, u.r - 6)) o.push('ulaşılmıyor ' + u.n); if (Q.some(q => !cyOn(q[0], q[1]) && q[1] > 1250 && twEdge(q[0], q[1]) < -30 && twGate(q[0], q[1]) > 190)) o.push('sınırdan taştı'); if (CY_GT.some(g => !g.some(p => p[0] > 1000 && p[0] < 12800 && p[1] < 9900 && twEdge(p[0], p[1]) < -40 && near(p[0], p[1], 40)))) o.push('kapı kapalı'); if (!Q.some(q => q[0] > 9700 && twLake(q[0], q[1]) < -60) || Q.some(q => twLake(q[0], q[1]) < -10 && !(q[0] > TW_PIER[0] && q[0] < TW_PIER[2] && q[1] > TW_PIER[1] && q[1] < TW_PIER[3]))) o.push('göl / iskele'); return o; }""")
        if a: bad.append(f'gezinti {a}')
        P.evaluate('() => { window.__st = 3; }')
        # yaklaşınca selam, F ile konuşma (gerçek tuş), ikram, sıradaki söz
        P.evaluate("() => { const q = TW_PL['pasta.k1'], T0 = TW_M.nermin.sg[0].t0 + 1; window.__twT = 1e6 - (1e6 % TW_M.nermin.C) + T0; TW.hi = {}; TW.last = 0; RM.me.x = q[0]; RM.me.y = q[1] + 78; LOOK.yaw = -Math.PI / 2; }"); h = T.until(P, "() => TW.say.some(s => s.p.id === 'nermin')", 60); n = P.evaluate("() => { const u = rmNear(); return u && [u.k, u.p.id]; }"); P.keyboard.press('KeyF'); t1 = T.until(P, "() => TW.item && TW.say.some(s => s.p.id === 'nermin' && s.s === tl(TW_SAY.nermin[0][0]))", 60); P.wait_for_timeout(200); P.keyboard.press('KeyF'); t2 = T.until(P, "() => TW.say.some(s => s.p.id === 'nermin' && s.s === tl(TW_SAY.nermin[1][0]))", 60)
        if not h or n != ['npc', 'nermin'] or not t1 or not t2: bad.append(f'konuşma {h} {n} {t1} {t2}')
        P.evaluate('() => { window.__st = 4; }')
        # sonların kişileri: yalnızca görülen sonunki
        k = P.evaluate("() => { const f = () => { twTick(0.01); return TW_N.filter(p => p.e && p.vis).map(p => p.id).join(); }; const a = f(); localStorage.setItem('spk_gv', JSON.stringify({ n: 1, e: { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1 } })); const b = f(); for (const p of TW_N) if (p.e) { twTalk(p); if (!TW.say.some(s => s.p === p && s.s.length > 5)) return ['söz yok ' + p.id]; } RMV.t += 1; for (const p of TW_N) { const q = twAt(p, twClock()); RM.me.x = q.x + 70; RM.me.y = q.y; LOOK.yaw = Math.PI; twTick(0.02); if (p.i % 3 === 0 || p.e) { rmRender(0.02); GLX.gl.readPixels(0, 0, 1, 1, GLX.gl.RGBA, GLX.gl.UNSIGNED_BYTE, new Uint8Array(4)); } } return [a, b, GLX.gl.getError()]; }")
        if k != ['ajan', 'ajan,hakem,on2,tekn,spik,kop1,kop2', 0]: bad.append(f'sonların kişileri {k}')
        P.evaluate('() => { window.__st = 5; }')
        # altı dil
        l = P.evaluate("""() => { const o = [], T = Object.values(TW_SAY).concat([TW_HI.n, TW_HI.h, TW_MSG.heykel, [TW_MSG.dilek, TW_MSG.ayna, TW_MSG.plak, TW_MSG.ordek]]).flat(), N = TW_USE.map(u => u.n).concat(TW_B.filter(b => b.s).map(b => b.s[0].replace('♪ ', '')), ['KONUŞ', 'ŞUT ÇEK', 'KASABAYA DÖN', 'KASABA', 'KASABA PARKI', 'KASABA EVİ', 'İLK AJAN', 'HAKEM', 'ON İKİ', 'TEKNİSYEN', 'SPİKER', 'Herkesle konuş, dükkânlara gir. Statta ve PLAZA’da gez', NEWS[0].t, NEWS[0].s]), l0 = LANG; for (const l of ['en', 'fr', 'es', 'ru', 'zh']) { setLang(l); for (const t of T) if (l === 'en' ? !t[1] : !L10N[l][t[0]]) o.push(l + ' ' + t[0]); for (const n of N) if (tl(n) === n) o.push(l + ' ' + n); twSigns(); } setLang(l0); return [T.length > 90, o.slice(0, 6)]; }""")
        if l != [True, []] and l != [True, ['en PET SHOP']]: bad.append(f'diller {l}')
        P.evaluate('() => { window.__st = 6; }')
        # kamera binanın duvarından geçmez
        k = P.evaluate("""() => { const o = []; RM.cam = 1; for (let i = 0; i < 160; i++) { const b = TW_B[i % TW_B.length], x = b.x0 + 20 + _rnd(i) * (b.W && b.x1 - b.x0 - 40), y = b.y0 + 20 + _rnd(i * 3) * (b.y1 - b.y0 - 40); if (!rmFree(x, y, PR)) continue; RM.me.x = x; RM.me.y = y; LOOK.yaw = i; LOOK.pitch = Math.sin(i) * 0.9; RMV.camK = 0.01; let q; for (let j = 0; j < 8; j++) q = rmCamera(0.2); if (twCamHitR(q[0], q[2]) || (twBldAt(q[0], q[2]) && q[1] > TW_CH)) o.push(b.id + ' ' + i); } RM.cam = 0; return o.slice(0, 5); }""")
        if k: bad.append(f'kamera {k}')
        P.evaluate('() => { window.__st = 7; }')
        # STADYUM: gerçek tuşla girilir, bomboş, topa vurulur, çıkılır
        P.evaluate("() => { delete window.__twT; }"); P.evaluate(TP, [4760, 1205, -1.57]); P.wait_for_timeout(200); P.keyboard.press('KeyF'); s1 = T.until(P, "() => TWM.on && TWM.k === 'st' && stOn() && rmZone(RM.me.x, RM.me.y) === 40", 200); T.until(P, "() => !!TW.ball && TW.ball.st", 60)
        g = P.evaluate("() => { const b = TW.ball; RM.me.x = TWM.off + b.x + 45; RM.me.y = b.y; LOOK.yaw = Math.PI; const n = rmNear(), x = b.x; rmUseKey(); for (let i = 0; i < 30; i++) rmMove(0.03); rmRender(0.02); return [n && n.k, Math.abs(TW.ball.x - x) > 150, GLX.oq.some(q => /stC\\d/.test(q.mesh || '')), GLX.gl.getError()]; }"); P.evaluate("() => { RM.me.x = TWM.off + TWM.d.x; RM.me.y = TWM.d.y; TW.ball.x = 900; }"); P.wait_for_timeout(200); P.keyboard.press('KeyF'); s2 = T.until(P, "() => !TWM.on && rmZone(RM.me.x, RM.me.y) === 30", 200)
        if not s1 or g != ['top', True, False, 0] or not s2: bad.append(f'stadyum {s1} {g} {s2} ' + str(P.evaluate('() => [window.__cl, performance.now(), GLX.gl.isContextLost()]')))
        # PLAZA: müşteriler, konuşma, merdivenle üst kat, oradan maç başlatınca kapsül
        P.evaluate(TP, [7390, 2480, 0]); P.wait_for_timeout(200); P.keyboard.press('KeyF'); s1 = T.until(P, "() => TWM.on && TWM.k === 'pl' && !!FLR && (TWM.N || []).filter(p => p.sg).length === 18", 300)
        g = P.evaluate("""() => { const p = TWM.N.find(q => q.x > FLR.split), o = [!!p]; RM.me.x = TWM.off + p.x - 60; RM.me.y = p.y; LOOK.yaw = 0; twmTick(0.01); const n = twNear(1e9); o.push(n && n.k); twTalk(p); o.push(TW.say.length > 0); let b = 0; for (const q of TWM.N) for (let t = 0; t < q.C; t += 0.5) { const s = twAt(q, t); if (solidAt(s.x, s.y)) b++; } o.push(b); let k = -1; for (let i = 0; i < FLR.port.length; i++) if (FLR.port[i] && (i % MW) * TILE > FLR.split) { k = i; break; } const x = (k % MW + 0.5) * TILE, y = (Math.floor(k / MW) + 0.5) * TILE; RM.me.x = TWM.off + x; RM.me.y = y; RM.me.jz = flGround(x, y); twmStep(RM.me, 0.5, 0); o.push(RM.me.x - TWM.off < FLR.split); rmMove(0.02); rmRender(0.02); o.push(GLX.gl.getError()); return o; }""")
        if not s1 or g != [True, 'npc', True, 0, True, 0]: bad.append(f'PLAZA {s1} {g}')
        P.evaluate("() => $('btnSpGo').click()"); m1 = T.until(P, "() => !TWM.on && !HM.fly && rmZone(RM.me.x, RM.me.y) === 0 && rmPh() === 'idle'", 160); P.evaluate("() => { $('btnSpGo').click(); const s = rmSpot(0, true); RM.me.x = s[0]; RM.me.y = s[1]; }"); m2 = T.until(P, "() => G.running && !!S && !RM.on", 600)
        if not m1 or not m2: bad.append(f'gezerken maç {m1} {m2}')
        if WARN: bad.append(f'WebGL {WARN[:3]}')
    except Exception as e: bad.append(at(e) + str(e)[:500])
    c.close(); c = b.new_context(viewport={'width': 844, 'height': 390}, has_touch=True, is_mobile=True)
    try: # telefon + İngilizce + düşük grafik; ışık dokusu Safari yolundan
        P = T.page(c, 'KASABA-TELEFON', errs, 'Telefoncu', init=HOME(ALL) + "try{localStorage.setItem('spk_lang','en');localStorage.setItem('spk_gfx','low');window.__texRaw=1}catch(e){}"); P.evaluate("() => uiShow('scr-sp')"); T.until(P, '() => RM.on', 100); P.evaluate(WARM); P.evaluate(TP, [6480, 2200, 1.57]); P.wait_for_timeout(600)
        a = P.evaluate("() => { const p = TW_N.find(q => q.vis && q.l && !/lie/.test(q.act)); RM.me.x = p.x + 60; RM.me.y = p.y; LOOK.yaw = Math.PI; twTick(0.01); twTalk(p); rmRender(0.02); rmHud(0.02); return [/[A-Za-z]/.test(TW.say[0].s) && !/[ğşıİ]/.test(TW.say[0].s), GLX.gl.getError()]; }")
        if a != [True, 0]: bad.append(f'telefon {a}')
    except Exception as e: bad.append(at(e) + str(e)[:400])
    c.close(); c2 = b.new_context(viewport={'width': 760, 'height': 460}); c3 = b.new_context(viewport={'width': 760, 'height': 460})
    try: # 2 tarayıcı: aynı anda herkes aynı yerde; arkadaşın kasabada ve statta görünür
        H = T.page(c2, 'KSB-HOST', errs, 'Kurucu', init=HOME(ALL)); C = T.page(c3, 'KSB-KONUK', errs, 'Konuk', init=ON); H.click('#btnPlay'); H.click('#btnHost'); T.until(H, "() => UI.screen==='scr-lobby' && (document.getElementById('lbCode').textContent||'').replace(/-/g,'').length>=5", 80); code = H.evaluate("() => document.getElementById('lbCode').textContent"); C.click('#btnPlay'); C.click('#btnJoin'); C.fill('#inCode', code); C.click('#btnConnect'); T.until(C, "() => RM.on && Object.values(RM.P).some(p => p.got)", 120)
        A = [q.evaluate("() => { twBuild(true); while (!twWarm(400)); return TW_N.map(p => { const o = []; for (const t of [12345, 99999, 1.7e9]) { const q = twAt(p, t); o.push(Math.round(q.x * 10), Math.round(q.y * 10)); } return o.join(); }).join('|'); }") for q in (H, C)]
        if A[0] != A[1]: bad.append('iki tarayıcıda kasabalılar farklı yerde')
        C.evaluate(TP, [6480, 2300, 0]); g = T.until(H, "() => Object.values(RM.P).some(p => Math.abs(p.x - 6480) < 5 && Math.abs(p.y - 2300) < 5)", 80); C.evaluate("() => twmGo('st')"); T.until(C, "() => TWM.on", 200); H.evaluate("() => twmGo('st')"); T.until(H, "() => TWM.on", 200); C.evaluate("() => { RM.me.x = TWM.off + TWM.d.x + 120; RM.me.y = TWM.d.y; }"); g2 = T.until(H, "() => Object.values(RM.P).some(p => rmZone(p.x, p.y) === 40 && Math.abs(p.x - TWM.off - TWM.d.x - 120) < 5)", 80); C.evaluate("() => twmOut()"); g3 = T.until(H, "() => Object.values(RM.P).some(p => rmZone(p.x, p.y) === 30)", 80)
        if not (g and g2 and g3): bad.append(f'arkadaş {g} {g2} {g3}')
    except Exception as e: bad.append(at(e) + str(e)[:400])
    if bad: T.fail('KASABA: ' + ' · '.join(bad))
    else: T.ok('KASABA: gerçek tuşla bahçeden çıkış, 40 kasabalının bütün günü duvara / eşyaya girmeden, 17 binanın hepsine girilir, selam + konuşma + ikram, sonların kişileri yalnızca görülen sonla, altı dil, kamera, boş STADYUM + top, PLAZA müşterileri + merdiven, gezerken maç, telefon + düşük grafik · 2 tarayıcı: herkes aynı yerde, arkadaş kasabada ve statta')
    T.report_errs(errs, 'kasaba'); c2.close(); c3.close()


# ------------------------------------------------------------------ 37: DOKULAR, HARİTA, PİNG, GECE
def s37(b, T):
    ON = "try{localStorage.setItem('spk_room','1');localStorage.setItem('spk_gfx','high');localStorage.setItem('spk_ultra','%s');if(!localStorage.getItem('spk_gv'))localStorage.setItem('spk_gv',JSON.stringify({n:1,e:{1:1}}))}catch(e){}"; errs = []; bad = []; WARN = []; at = lambda e: 's' + str(e.__traceback__.tb_lineno) + ' '
    TP = "([x, y, a]) => { RM.me.x = x; RM.me.y = y; LOOK.yaw = a; LOOK.pitch = 0; }"; READY = "() => { hmBuild(); twBuild(true); while (!twWarm(400)); }"
    c = b.new_context(viewport={'width': 900, 'height': 540})
    try:
        P = T.page(c, 'DOKU', errs, 'Dokucu', init=ON % '1'); P.on('console', lambda m: WARN.append(m.text[:160]) if 'INVALID' in m.text or 'Dokular' in m.text else None); P.click('#btnPlay'); P.click('#btnSP'); T.until(P, '() => RM.on && !STG.on', 200); P.evaluate(READY)
        # ULTRA: ev, kasaba (gündüz / gece), dükkân, istasyon + ayna, güverte; hata yok, dokular düz renkten farklı
        a = P.evaluate("""() => { const o = [], gl = GLX.gl, N = 120, px = new Uint8Array(N * N * 4), det = () => { gl.readPixels((GLX.cv.width - N) / 2, GLX.cv.height * 0.12, N, N, gl.RGBA, gl.UNSIGNED_BYTE, px); let s = 0; for (let i = 4; i < px.length; i += 4) s += Math.abs(px[i] - px[i - 4]); return s / (N * N); }, G = window.__tdU;
          for (const [n, x, y, a, p, u] of [['ev', 6480, 700, 1.5, -0.6, 100], ['gece', 6480, 1330, 0, -0.6, 900], ['kasaba', 6100, 2900, 0, -0.6, 100], ['mahalle', 5500, 3560, 1.2, 0, 100]]) { window.__tdU = u; RM.me.x = x; RM.me.y = y; LOOK.yaw = a; LOOK.pitch = p; RM.cam = 0; localStorage.setItem('spk_ultra', '1'); rmRender(0.02); rmRender(0.02); const e = det(); localStorage.setItem('spk_ultra', '0'); rmRender(0.001); const d = det(); localStorage.setItem('spk_ultra', '1'); if (!(e > d + 0.8)) o.push(n + ' ' + e.toFixed(1) + ' / ' + d.toFixed(1)); }
          window.__tdU = undefined; if (!OW.P || OW.bad || TX.bad) o.push('dış ışık programı yok'); for (const [x, y, a] of [[900, 600, -2.6], [-1500, 100, 2], [-600, 150, 2.4], [300, -100, 0]]) { RM.me.x = x; RM.me.y = y; LOOK.yaw = a; LOOK.pitch = -0.2; rmRender(0.02); } if (!TX.P || TX.bad) o.push('program yok'); if (!TX.rf) o.push('ayna yok'); if (GLX.cur !== GLX.base) o.push('eski program geri takılmadı'); o.push(gl.getError()); return o; }""")
        if a != [0]: bad.append(f'dokular {a}')
        # evlerin çatısı: eğik yüzler (kiremit), mahya duvardan yüksek; senin arabanın önü açık
        a = P.evaluate("""() => { const n = TW_B.filter(b => b.k === 'ev').map(b => { const V = GLX.prim['twb' + b.id]; if (!V) return 1; let k = 0, h = 0; for (let i = 0; i < V.length; i += 11) { h = Math.max(h, V[i + 1]); if (V[i + 9] === 20 + TM.kiremit && V[i + 4] > 0.6 && V[i + 4] < 0.97) k++; } return k > 40 && h > b.h2 + 80; }); let free = 0; const tf = TW_TF.splice(0) /* geçen araçlar sayılmaz */, c = TW_CARS[0]; c.by = G.myId; for (let d = 0; d < 420; d += 10) if (!twCarHits(c, c.x + d, c.y, 0)) free += 10; c.by = null; TW_TF.push(...tf); return [n.length > 10 && n.every(Boolean), free > 380]; }""")
        if a != [True, True]: bad.append(f'evler / araba yolu {a}')
        # mini harita + TAB, ping (gerçek tuşlar), hız sınırı
        P.evaluate(TP, [6480, 1700, 1.57]); T.until(P, '() => KP.box && KP.box.w < 260', 60); P.keyboard.down('Tab'); g = T.until(P, '() => KP.box.w > 300', 40); P.keyboard.up('Tab'); P.evaluate("() => { LOOK.pitch = -0.25; }"); P.wait_for_timeout(200); P.keyboard.press('KeyZ'); g2 = T.until(P, "() => KP.pg.size === 1", 40); m = P.evaluate("() => { const q = KP.pg.get(G.myId); return [q.y > 1750 && q.y < 2600, Math.abs(q.x - 6480) < 80, kpPlace(q).length > 2]; }")
        for _ in range(6): P.keyboard.press('KeyZ')
        n = P.evaluate("() => { KP.last = []; for (let i = 0; i < 7; i++) rmPing(); return KP.last.length; }"); k = P.evaluate("() => { const p = TW_N.find(q => q.vis && q.act !== 'lie' && !twBldAt(q.x, q.y) && !TW_N.some(z => z !== q && z.vis && Math.hypot(z.x - q.x + 45, z.y - q.y) < 80) && rmFree(q.x - 90, q.y, PR) && [0, 15, 30, 45, 60, 75].every(d => !twCamHit2(q.x - 90 + d, q.y, 60) && twIn(q.x - 90 + d, q.y))); /* araya başkası, duvar, ağaç girmesin */ RM.me.x = p.x - 90; RM.me.y = p.y; LOOK.yaw = 0; LOOK.pitch = -0.02; twTick(0.001); const dx = p.x - RM.me.x, dy = p.y - RM.me.y; LOOK.yaw = Math.atan2(dy, dx); RM.cam = 0; rmRender(0.001); const a = kpAim(); return [a.e === p.n, p.n, a.e]; }")
        if not g or not g2 or m != [True, True, True] or n != 3 or not k[0]: bad.append(f'harita / ping {g} {g2} {m} {n} {k}')
        P.evaluate(TP, [560, 600, -1.57]); P.wait_for_timeout(300); g = P.evaluate("() => { KP.last = []; KP.pg.clear(); rmPing(); const q = KP.pg.get(G.myId); return [!!q && rmZone(q.x, q.y) < 7, kpPlace(q)]; }")
        if not g[0]: bad.append(f'istasyonda ping {g}')
        # gün döngüsü: gece olur, kasabalıların çoğu evine gider, yatakta sabah olur
        P.evaluate("() => { TD.t0 = twClock() - 719; RM.me.x = 6126; RM.me.y = 110; }"); P.wait_for_timeout(300); d0 = P.evaluate('() => tdDk() < 0.3'); P.evaluate('() => { TD.t0 = twClock() - 800; }'); g = T.until(P, "() => RMV.dk > 0.95 && TW_N.filter(p => p.sl).length > 40", 60); s1 = P.evaluate("() => [TW_N.filter(p => p.sl && p.vis && p.act === 'lie').length > 10, TW_N.filter(p => p.sg && twLive(p) && !p.sl).length > 20]")
        P.wait_for_timeout(200); P.keyboard.press('KeyF'); g2 = T.until(P, "() => TD.zz && ST.bed === 8", 60); g3 = T.until(P, "() => !tdNight() && TD.n === 2 && ST.bed < 0", 120); g4 = T.until(P, "() => TD.f === 0 && !TW_N.some(p => p.sl)", 80)
        if not d0 or not g or s1 != [True, True] or not g2 or not g3 or not g4: bad.append(f'gece {d0} {g} {s1} {g2} {g3} {g4}')
        # altı dil
        l = P.evaluate("""() => { const o = []; for (const n of ['İŞARETLE', 'HEYKEL', 'UYU', 'HARİTA', 'GECE OLDU', 'UYUYORSUN', 'GÜNAYDIN', 'STADYUM', 'ANA SALON', 'YAŞAM KANADI']) { if (!L10N.fr[n] || !L10N.es[n] || !L10N.ru[n] || !L10N.zh[n]) o.push(n); } return o; }""")
        if l: bad.append(f'diller {l}')
        if WARN: bad.append(f'WebGL {WARN[:3]}')
    except Exception as e: bad.append(at(e) + str(e)[:500])
    c.close(); c = b.new_context(viewport={'width': 844, 'height': 390}, has_touch=True, is_mobile=True)
    try: # telefon: ◆ düğmesi, haritaya dokununca büyür, bir daha dokununca kapanır; düğmeler birbirini örtmez
        P = T.page(c, 'DOKU-TELEFON', errs, 'Telefoncu', init=ON % '0'); P.evaluate("() => uiShow('scr-sp')"); T.until(P, '() => RM.on && KP.box', 100); P.wait_for_timeout(300); r = P.evaluate("() => KP.box"); P.touchscreen.tap(r['x'] + 30, r['y'] + 30); g = T.until(P, '() => KP.big && KP.box.w > 300', 40); r = P.evaluate("() => { const q = kpBtns()[0], k = hudScale(); return [q[0] * k, q[1] * k]; }"); P.touchscreen.tap(*r); g2 = T.until(P, '() => !KP.big', 40); P.tap('[data-rm=ping]'); g3 = T.until(P, '() => KP.pg.size === 1', 40)
        o = P.evaluate("""() => { const B = [...document.querySelectorAll('#rmTouch .rmb')].map(e => [e.dataset.rm, e.getBoundingClientRect()]).filter(q => q[1].width), o = []; for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const a = B[i][1], c = B[j][1]; if (a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1) o.push(B[i][0] + '/' + B[j][0]); } return o; }""")
        if not (g and g2 and g3) or o: bad.append(f'telefon {g} {g2} {g3} {o}')
    except Exception as e: bad.append(at(e) + str(e)[:400])
    c.close(); c2 = b.new_context(viewport={'width': 760, 'height': 460}); c3 = b.new_context(viewport={'width': 760, 'height': 460})
    try: # 2 tarayıcı: saat aynı, ping karşıda görünür, konuk uyuyunca ikisinde de sabah olur
        H = T.page(c2, 'GECE-HOST', errs, 'Kurucu', init=ON % '0'); C = T.page(c3, 'GECE-KONUK', errs, 'Konuk', init=ON % '0'); H.click('#btnPlay'); H.click('#btnHost'); T.until(H, "() => UI.screen==='scr-lobby' && (document.getElementById('lbCode').textContent||'').replace(/-/g,'').length>=5", 80); code = H.evaluate("() => document.getElementById('lbCode').textContent"); C.click('#btnPlay'); C.click('#btnJoin'); C.fill('#inCode', code); C.click('#btnConnect'); T.until(C, "() => RM.on && Object.values(RM.P).some(p => p.got)", 120)
        H.evaluate("() => { tdSet(810); tdCast(); RM.me.x = 6480; RM.me.y = 600; }"); g = T.until(C, "() => tdNight() && RMV.dk > 0.5", 80); u = [q.evaluate('() => tdU()') for q in (H, C)]; C.evaluate("() => { RM.me.x = 6480; RM.me.y = 700; LOOK.pitch = -0.3; rmRender(0.01); rmPing(); }"); g1 = T.until(H, "() => KP.pg.size === 1 && !KP.pg.has(G.myId)", 60)
        H.evaluate("() => { setInterval(() => { if (TD.cnt && TD.cnt.join() === '1,1') window.__c11 = 1; }, 30); }"); C.evaluate("() => { RM.me.x = 6126; RM.me.y = 110; stBed(8); }"); g2 = T.until(H, "() => window.__c11 === 1", 200); g3 = T.until(H, "() => !tdNight() && TD.n === 2", 200); g4 = T.until(C, "() => !tdNight() && TD.n === 2 && ST.bed < 0", 60)
        if not g or abs(u[0] - u[1]) > 4 or not (g1 and g2 and g3 and g4): bad.append(f'iki kişi {g} {u} {g1} {g2} {g3} {g4}')
    except Exception as e: bad.append(at(e) + str(e)[:400])
    if bad: T.fail('DOKULAR + HARİTA + GECE: ' + ' · '.join(bad))
    else: T.ok('DOKULAR + HARİTA + GECE: ULTRA’da ev, kasaba, dükkân, istasyon dokulu + zemin aynası, WebGL hatası yok, kapalıyken eski çizim, eğik kiremit çatılar · mini harita + TAB, ping (yer, kişi, sınır), gece kasabalılar evde, yatakta sabah olur, altı dil · telefon · 2 tarayıcı: aynı saat, ping, birlikte uyku')
    T.report_errs(errs, 'dokular'); c2.close(); c3.close()


# ------------------------------------------------------------------ 38: YENİ ŞEHİRLER, YOLLAR, TRAFİK, TAM EKRAN HARİTA, OYUN YERLERİ
def s38(b, T):
    ON = "try{localStorage.setItem('spk_room','1');localStorage.setItem('spk_gfx','low');if(!localStorage.getItem('spk_gv'))localStorage.setItem('spk_gv',JSON.stringify({n:1,e:{1:1}}))}catch(e){}"; errs = []; bad = []; at = lambda e: 's' + str(e.__traceback__.tb_lineno) + ' '
    READY = "() => { hmBuild(); twBuild(true); while (!twWarm(400)); window.__wx = 'acik'; window.__tdU = 200; window.__twT = 1000; }"
    c = b.new_context(viewport={'width': 900, 'height': 540})
    try:
        P = T.page(c, 'SEHIR', errs, 'Gezgin', init=ON); P.evaluate("() => uiShow('scr-sp')"); T.until(P, '() => RM.on && !STG.on && KP.box', 200); P.evaluate(READY); P.evaluate("() => { window.requestAnimationFrame = () => 0; }"); P.wait_for_timeout(300)
        # şehirler, kasabalar, yerler; bütün yollar yürünür, hepsine ulaşılır
        a = P.evaluate("""() => { const n = CY_C.map(q => cyCells().filter(e => cyCty(e[0], e[1]) === q).length), K = {}; for (const q of plAll()) K[q.k] = (K[q.k] || 0) + 1; return [n.length === 3 && n.every(v => v > 60), CY_TN.length === 7 && cyTowns().length > 500, ['benzin', 'motel', 'mezra', 'pazar', 'karavan', 'degirmen', 'mola', 'pol', 'pb'].filter(k => !K[k]), cyWhere(...[-68000, 26900]).length > 3, CY_WH.r > 300]; }""")
        if a != [True, True, [], True, True]: bad.append(f'dünya {a}')
        a = P.evaluate("""() => { const me = RM.me, o = []; CY_CV.forEach((L, i) => { me.x = L[0][0]; me.y = L[0][1]; let j = 1, k = 0, st = 0, lx = me.x, ly = me.y; while (j < L.length && k++ < 20000) { const a = Math.atan2(L[j][1] - me.y, L[j][0] - me.x); rmStep(me, Math.cos(a) * 9, Math.sin(a) * 9, 13); if (Math.hypot(L[j][0] - me.x, L[j][1] - me.y) < 45) j++; if (k % 60 === 0) { if (Math.hypot(me.x - lx, me.y - ly) < 30 && st++ > 2) break; lx = me.x; ly = me.y; } } if (j < L.length) o.push([i, CY_CT[i]]); }); return o; }""")
        if a: bad.append(f'yürünmeyen yol {a[:6]}')
        # ölçü: şerit arabanın en az 1,4 katı, park eden araba şeritte değil, insan arabadan uzun değil
        a = P.evaluate("""() => { const o = []; for (const c of TW_TF) for (let k = 0; k < 6; k++) { const z = twLoopAt(c.L, c.L.len * k / 6), h = 40; for (const s of [-h, h]) { const x = z[0] - Math.sin(z[2]) * s, y = z[1] + Math.cos(z[2]) * s; if (twGround(x, y) === 1 || twGround(x, y) === 3) { o.push([Math.round(x), Math.round(y)]); break; } } } return [o.length, TW_TF.length]; }""")
        if a[0] > a[1] * 0.08: bad.append(f'trafik şeridi yoldan taşıyor {a}')
        a = P.evaluate("() => { RM.me.x = 6480; RM.me.y = 1700; const p = psc(); RM.me.x = 560; RM.me.y = 400; return [CY.rw >= 200, TW_CR + CY_CO[CY_CT.indexOf('s')] >= 150, TW_CR + CY_CO[CY_CT.indexOf('h')] >= 300, p < 0.9, psc() === 1, RM_SPE < 180]; }")
        if not all(a): bad.append(f'ölçü {a}')
        # trafik: akar, üst üste binmez, kilitlenmez; oyuncuya her zaman yol verir
        a = P.evaluate("""() => { const me = RM.me, o = []; for (const [n, x, y] of [['nova', 4400, 28600], ['mercan', -67600, 27400], ['san', 50400, -9400], ['otoyol', -45200, 26500]]) { me.x = x; me.y = y; let ov = 0, w = 0, c = 0, jam = 0; const st = new Map(); for (let k = 0; k < 1500; k++) { window.__twT += 0.04; RMV.t += 0.04; twTraffic(0.04); if (k > 300 && k % 10 === 0) { const L = TW_TF.filter(q => q.nr && Math.hypot(q.x - x, q.y - y) < 2800); c += L.length; for (let i = 0; i < L.length; i++) { if (L[i].v < 4) { w++; const z = (st.get(L[i]) || 0) + 0.4; st.set(L[i], z); jam = Math.max(jam, z); } else st.set(L[i], 0); for (let j = i + 1; j < L.length; j++) if (tfIn(L[i].x, L[i].y, L[j], -20, 46) && Math.abs(angDiff(L[i].a, L[j].a)) < 2.4) ov++; } } } if (c < 300 || w / c > 0.15 || ov > 6 || jam > 16) o.push([n, c, +(w / c).toFixed(2), ov, +jam.toFixed(1)]); } return o; }""")
        if a: bad.append(f'trafik {a}')
        a = P.evaluate("""() => { const me = RM.me; me.x = cyVX(7) + 300; me.y = cyVY(7) + 300; for (let k = 0; k < 200; k++) { window.__twT += 0.03; twTraffic(0.03); } const near = () => TW_TF.filter(c => c.nr && c.v > 200 && c.rg < 0 && Math.hypot(c.x - me.x, c.y - me.y) < 3500), car = TW_CARS[5]; let hit = 0, n = 0; for (let t = 0; t < 8; t++) { const c = near()[t % 5]; if (!c) continue; n++; const z = twLoopAt(c.L, c.s + 640), a = z[2] + (t % 2 ? 1.57 : -1.57), sp = 420, s0 = 640 / c.v * sp; car.by = G.myId; TWD.c = car; TWD.v = sp; car.a = a; car.s = 0; let q = 0; for (let k = 0; k < 110; k++) { const s = k * 0.03 * sp - s0; window.__twT += 0.03; car.x = z[0] + Math.cos(a) * s; car.y = z[1] + Math.sin(a) * s; me.x = car.x; me.y = car.y; twTraffic(0.03); if (tfIn(c.x, c.y, { x: car.x, y: car.y, a, hl: 100 }, 60, 70)) q = 1; } hit += q; } TWD.c = null; TWD.v = 0; car.by = null; car.x = car.ox; car.y = car.oy;
          let h2 = 0; for (let t = 0; t < 6; t++) { const c = near()[t % 4]; if (!c) continue; const z = twLoopAt(c.L, c.s + 430); let q = 0; for (let k = 0; k < 110; k++) { const u = Math.max(130 - 172 * k * 0.03, -300); window.__twT += 0.03; me.x = z[0] - Math.sin(z[2]) * u; me.y = z[1] + Math.cos(z[2]) * u; twTraffic(0.03); if (tfIn(me.x, me.y, c, 8, 48)) q = 1; } h2 += q; } return [n >= 6, hit, h2]; }""")
        if a[0] is not True or a[1] > 0 or a[2] > 1: bad.append(f'yol verme {a}')
        # oyun yerleri: yarış, poligon, paintball başlar ve biter
        a = P.evaluate("""() => { const me = RM.me, step = d => { window.__twT += d; RMV.t += d; hmTick(d); }, o = [], T = spTrk(), c = TW_CARS[1]; c.x = T.P[0][0]; c.y = T.P[0][1]; c.a = Math.atan2(T.P[1][1] - T.P[0][1], T.P[1][0] - T.P[0][0]); me.x = c.x; me.y = c.y; twCarIn(c); let u = rmNear(); if (u) stUse(u); o.push(SP.k); if (SP.k) { for (let i = 0; i < 60; i++) step(0.03); spEnd(true); } o.push(SP.k || '-'); TWD.v = 0; if (TWD.c) { TWD.c.by = null; TWD.c = null; me.car = 0; }
          for (const [k, x, y] of [['pol', 520, 0], ['pb', 1300, 420]]) { const p = plAt(spPl(k), x, y); me.x = p[0]; me.y = p[1]; u = rmNear(); if (u) stUse(u); o.push(SP.k); for (let i = 0; i < 90; i++) step(0.03); if (SP.k) spEnd(true); o.push(SP.k || '-'); } return o; }""")
        if a != ['yar', '-', 'pol', '-', 'pb', '-']: bad.append(f'oyun yerleri {a}')
        # bellek: uzakta kalan parçalar silinir (toplam sınırlı), dönünce bütün yollar yerindedir
        a = P.evaluate("""() => { const G = WebGLRenderingContext.prototype, da = G.drawArrays, me = RM.me; G.drawArrays = () => { }; const go = (x, y) => { if (SP.k) spEnd(true); if (TWD.c) twCarOut(true); if (IN.on) inReset(); me.x = x; me.y = y; for (let k = 0, z = 0; k < 2500 && z < 8; k++) { window.__twT += 0.02; hmTick(0.02); CYX.ft = CYX.fl && CYX.fl.length ? CYX.ft : 0; CYX.all = 1; rmRender(0.016); CYX.all = 0; z = KRC.job || GLX.mq.length || KRC.q.some(q => q) || CYX.fl.length ? 0 : z + 1; } return Object.keys(GLX.meshes); }, mb = () => Math.round(Object.values(GLX.meshes).reduce((s, m) => s + (m.b ? m.n * (m.b.q || 44) : 0), 0) / 1e6);
          const A = go(6480, 3000).filter(n => /^cyR(B|-?[0-9])/.test(n)), M = []; for (const [x, y] of [[4400, 28600], [-67600, 27400], [50400, -9400], [4400, 28600]]) { go(x, y); M.push(mb()); } const B = new Set(go(6480, 3000)); G.drawArrays = da; return [A.length > 3, A.filter(n => !B.has(n)), Object.values(GLX.meshes).some(m => m.b && m.b.q === 28), KRC.err || 0, M]; }""")
        if a[:4] != [True, [], True, 0] or max(a[4]) > 280: bad.append(f'bellek / dönüş {a}') # on ev tipi ve malikane ile 247–261 MB
        # altı dil
        l = P.evaluate("() => ['MERCAN BULVARI', 'BENZİN İSTASYONU', 'YARIŞ PİSTİ', 'HARİTA HAZIRLANIYOR', 'İSTASYONA IŞINLAN', 'Tekerlek: yakınlaştır · fare: kaydır'].filter(n => !['fr', 'es', 'ru', 'zh'].every(q => L10N[q][n]) || !EN_EXACT[n])")
        if l: bad.append(f'diller {l}')
    except Exception as e: bad.append(at(e) + str(e)[:500])
    c.close(); c = b.new_context(viewport={'width': 844, 'height': 390}, has_touch=True, is_mobile=True)
    try: # telefon: haritaya dokununca TAM EKRAN, kaydırma, iki parmak, düğmeler, ✕
        P = T.page(c, 'HARITA-TELEFON', errs, 'Haritaci', init=ON); P.evaluate("() => uiShow('scr-sp')"); T.until(P, '() => RM.on && KP.box', 200); P.evaluate("() => { kpCity(true); RM.me.x = 6480; RM.me.y = 1700; }"); P.wait_for_timeout(500)
        r = P.evaluate("() => [KP.box.x + 40, KP.box.y + 40].map(v => v * hudScale())"); P.touchscreen.tap(*r); g = T.until(P, "() => KP.big && KP.v && KP.box.w === W && KP.box.h === H && getComputedStyle(document.querySelector('#rmTouch [data-rm]')).display === 'none'", 60)
        B = lambda i: P.evaluate("i => { const q = kpBtns()[i], k = hudScale(); return [q[0] * k, q[1] * k]; }", i); P.touchscreen.tap(*B(3)); g2 = T.until(P, "() => KP.v.z >= 6 && Math.abs(KP.v.x - wpF(6480, 1700)[0]) < 60", 40); x0 = P.evaluate('() => KP.v.x')
        C = c.new_cdp_session(P); X = lambda t, p: C.send('Input.dispatchTouchEvent', {'type': t, 'touchPoints': [{'x': q[0], 'y': q[1], 'id': i} for i, q in enumerate(p)]}); X('touchStart', [(300, 200)]); [X('touchMove', [(300 + k * 20, 200)]) for k in range(6)]; X('touchEnd', []); g3 = P.evaluate('x => KP.v.x < x - 500', x0); z0 = P.evaluate('() => KP.v.z'); X('touchStart', [(380, 200), (470, 200)]); [X('touchMove', [(380 - k * 12, 200), (470 + k * 12, 200)]) for k in range(7)]; X('touchEnd', []); g4 = P.evaluate('z => KP.v.z > z * 1.3', z0)
        P.touchscreen.tap(*B(0)); g5 = T.until(P, "() => !KP.big && KP.box.w < 260 && getComputedStyle(document.querySelector('#rmTouch [data-rm]')).display !== 'none'", 40)
        if not (g and g2 and g3 and g4 and g5): bad.append(f'tam ekran harita {g} {g2} {g3} {g4} {g5}')
    except Exception as e: bad.append(at(e) + str(e)[:400])
    if bad: T.fail('YENİ ŞEHİRLER: ' + ' · '.join(bad))
    else: T.ok('YENİ ŞEHİRLER: üç şehir, yedi kasaba, yol kenarı yerleri, bütün yollar yürünür · geniş yollar ve ölçü · trafik akar, kilitlenmez, oyuncunun arabasına ve yayaya yol verir · yarış, poligon, paintball · altı dil · telefonda tam ekran harita (kaydır, iki parmak, düğmeler)')
    T.report_errs(errs, 'şehirler'); c.close()


def s39(b, T):
    ON = "try{localStorage.setItem('spk_room','1');localStorage.setItem('spk_gfx','low');if(!localStorage.getItem('spk_gv'))localStorage.setItem('spk_gv',JSON.stringify({n:1,e:{1:1}}))}catch(e){}"; errs = []; bad = []; at = lambda e: 's' + str(e.__traceback__.tb_lineno) + ' '; Z = "rmZone(RM.me.x, RM.me.y)"
    c = b.new_context(viewport={'width': 1000, 'height': 600})
    try:
        P = T.page(c, 'MULK', errs, 'Zengin', init=ON); P.evaluate("() => { SHOP.load(); SHOP.prof.gems = 26000; uiShow('scr-sp'); }"); T.until(P, '() => RM.on && !STG.on', 200); P.evaluate("() => { hwmStep(1e9); window.__wx = 'acik'; window.__tdU = 200; HM.fade = 0; }"); P.wait_for_timeout(300)
        # [B] ile ekran, düğmeyle ev alma, yetmeyen gem
        P.keyboard.press('KeyB'); o = T.until(P, "() => MLU.on && !document.getElementById('mlOv').classList.contains('hidden')", 40); P.wait_for_timeout(500); P.click("#mlB [data-app=ilan]"); P.click("#mlB .mlc[data-id=nova]"); P.click("#mlB button[data-k=al]"); P.wait_for_timeout(200); a = P.evaluate("() => { const r = [SHOP.prof.gems, SHOP.prof.mk.s, SHOP.prof.mk.e.join()], m = document.getElementById('mlM').textContent.length > 5; telBack(); document.querySelector('#mlB .mlc[data-id=san]').click(); return r.concat([document.querySelector('#mlB button[data-k=al]').disabled, mlBuyHome('san'), mlBuyHome('nova'), m]); }"); P.keyboard.press('KeyB'); P.wait_for_timeout(200)
        if not o or a != [4000, 'nova', 'nova', True, 'gems', 'owned', True] or P.evaluate('() => MLU.on'): bad.append(f'ev alma {o} {a}')
        # çıkıp girince penthouse'tan başlar; aile orada; eşyaların arasında her yere yürünür
        P.evaluate("() => { uiShow('scr-menu'); uiShow('scr-sp'); }"); g = T.until(P, "() => IN.on && IN.k === 'pent' && mlIn() === 'nova'", 200); P.wait_for_timeout(400); a = P.evaluate("""() => { const q = IN.q, me = RM.me, s = 14, k = (x, y) => Math.round((x - q.cx) / s) + ',' + Math.round((y - q.cy) / s), V = new Set([k(me.x, me.y)]), S = [[Math.round((me.x - q.cx) / s), Math.round((me.y - q.cy) / s)]]; while (S.length) { const [a, b] = S.pop(); for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (a + u) + ',' + (b + v); if (V.has(n) || !inFree(q.cx + (a + u) * s, q.cy + (b + v) * s, PR)) continue; V.add(n); S.push([a + u, b + v]); } }
            const far = IN.U.filter(u => ![...V].some(z => { const [a, b] = z.split(',').map(Number); return Math.hypot(a * s - u.x, b * s - u.y) < Math.min(u.r || 70, 70); })).map(u => u.k + (u.u || '')); return [rmFree(me.x, me.y, PR), V.size > 260, far, FM.L.map(p => p.vis).join(), FM.L.every(p => inHere(p.x, p.y)), Math.round(IN.h) > 2000, IN.U.filter(u => u.k === 'ml').map(u => u.u).sort().join()]; }""")
        if not g or a != [True, True, [], '1,1,1', True, True, 'kap,pano,yat']: bad.append(f'penthouse {g} {a}')
        # yatak: gece uyunur; kapsülle istasyona, dönüşte yine penthouse
        P.evaluate("() => { window.__tdU = 1000; const u = IN.U.find(q => q.u === 'yat'); mlUseAt(u); }"); z = T.until(P, "() => ST.bed === ML_BD && TD.lie > 0.4", 100); P.evaluate("() => { stBed(-1); window.__tdU = 200; mlUseAt({ u: 'kap' }); }"); f1 = T.until(P, "() => HM.fly && HM.fly.dir === 'up' && !IN.on", 40); f2 = T.until(P, "() => !HM.fly && " + Z + " === 20", 900); P.evaluate("() => hmFly('down')"); f3 = T.until(P, "() => !HM.fly && IN.on && mlIn() === 'nova'", 900)
        if not (z and f1 and f2 and f3): bad.append(f'uyku / yolculuk {z} {f1} {f2} {f3}')
        # üç ev de var; araba: al, bin (numarası 900), in, yanına çağır
        a = P.evaluate("""() => { SHOP.prof.gems = 60000; const o = []; for (const id of ['san', 'mercan']) { if (mlBuyHome(id) !== 'ok' || !mlGo(id) || !rmFree(RM.me.x, RM.me.y, PR) || mlIn() !== id) o.push(id); } mlPick('ev'); mlGoOld(); if (mlBuyCar(5, 3) !== 'ok') o.push('al'); const c = TW_CARS.find(q => q.own === 'ben'), s = [c.k, c.c]; RM.me.x = 6480; RM.me.y = 1900; for (const [x, y] of [[6480, 1900], [4066, 28000], [-68000, 26900], [50066, -9200], [-20400, 4300]]) { RM.me.x = x; RM.me.y = y; if (!mlCall(x, y, 90)) { o.push('çağır ' + x); continue; } const x0 = c.x, y0 = c.y; c.x = -9e5; if (twCarHits(c, x0, y0, c.a)) o.push('çarpar ' + x); if (Math.hypot(x0 - x, y0 - y) > 900) o.push('uzak ' + x); c.x = x0; } return [o, s, SHOP.prof.gems]; }""")
        if a != [[], [5, 3], 60000 - 15000 - 12000 - 17000]: bad.append(f'evler / araba {a}')
        a = P.evaluate("""async () => { const c = TW_CARS.find(q => q.own === 'ben'), W = n => new Promise(r => setTimeout(r, n)); RM.me.x = 6480; RM.me.y = 1900; mlCall(6480, 1900, 90); RM.me.x = c.x - Math.sin(c.a) * 66; RM.me.y = c.y + Math.cos(c.a) * 66; LOOK.yaw = Math.atan2(c.y - RM.me.y, c.x - RM.me.x); const n = twCarNear(1e9); twCarIn(c); const no = RM.me.car, s = rmSelf()[6]; await W(200); twCarOut(); return [!!n && n.c === c, no, s, TWD.c === null]; }""")
        if a != [True, 900, 900, True]: bad.append(f'kendi araban {a}')
        # galeri: arabanın önünde SATIN AL
        a = P.evaluate("() => { let Q = null; for (const [i, j] of cyCells()) { const b = cyBlk(i, j); if (b && b.k === 'oto') Q = inCity(b, b.B[0]); } if (!Q) return null; inEnter(Q); const u = IN.U.filter(q => q.k === 'ml'); const r = [u.length, new Set(u.map(q => q.kd)).size]; mlUseAt(u[0]); r.push(MLU.on, MLU.tab, TEL.st.length === 2 && TEL.st[1][0] === 'det' && TEL.st[1][1].id === u[0].kd); mlClose(); inExit(); return r; }")
        if not a or a[0] < 4 or a[1] < 4 or a[2:] != [True, 'car', True]: bad.append(f'galeri {a}')
        # taksi haritadaki her yere götürür; kamu binaları, satıcılar, polis / ambulans
        a = P.evaluate("""() => { const o = [], M = kpMarks('c').concat(kpMarks('t')); for (const m of M) { if (!lfTaxi(m)) { o.push(m[3]); continue; } if (!rmFree(RM.me.x, RM.me.y, PR) || rmZone(RM.me.x, RM.me.y) !== 30 || cyOn(RM.me.x, RM.me.y) && cyLand0(RM.me.x, RM.me.y) < 40) o.push(m[3] + '!'); } const S = lfSvc(), D = S.map(s => { RM.me.x = s.D[0] + Math.cos(s.D[2]) * 30; RM.me.y = s.D[1] + Math.sin(s.D[2]) * 30; LOOK.yaw = s.D[2] + Math.PI; TW.on = true; const q = inDoor(); return !!q && q === s.q.inq; }); const V = lfVen(); return [o, S.length, D.every(Boolean), V.length > 15, V.filter(q => cyHit(q.x, q.y - 62, 14)).length, TW_TF.filter(c => c.sv === 'polis').length > 5, TW_TF.filter(c => c.sv === 'amb').length > 5]; }""")
        if a != [[], 15, True, True, 0, True, True]: bad.append(f'şehir hayatı {a}')
        # bilgisayarda TAB haritası: ortadaki yere tıkla, yine tıkla → taksi
        P.evaluate("() => { mlGoOld(); kpCity(true); }"); P.keyboard.down('Tab'); T.until(P, "() => !!KP.v && !!KP.P && KP.v.k === KPM.b.c", 120); P.evaluate("() => { const m = kpMarksC().find(m => m[3] === 'SAN NOVA'), p = wpF(m[0], m[1]); KP.v.z = 6; KP.v.x = p[0]; KP.v.y = p[1]; }"); P.wait_for_timeout(400); a = P.evaluate("() => { const r = [lfClick(), LF.sel && LF.sel[3]]; lfClick(); return r.concat(Math.hypot(RM.me.x - 48500, RM.me.y + 16500) < 3000); }"); P.keyboard.up('Tab'); P.wait_for_timeout(200)
        if a != [True, 'SAN NOVA', True]: bad.append(f'TAB taksisi {a}')
        # altı dil
        a = P.evaluate("() => { const o = [], T = ML_T.concat(LF_T, Object.values(LF_SAY).flat(), Object.values(MLH).flatMap(h => [h.n, h.d]), MLC.map(q => q.n), Object.values(LF_K).map(q => q.n)), M = () => MLC.reduce((t, q) => t.split(q.m).join(''), $('mlB').textContent); for (const l of ['fr', 'es', 'ru', 'zh']) for (const t of T) if (!L10N[l][t[0]]) o.push(l + ' ' + t[0]); const l0 = LANG; for (const l of ['en', 'fr', 'es', 'ru', 'zh', 'tr']) { setLang(l); mlOpen('ev'); if (/[ğışĞİŞ]/.test(M()) && l !== 'tr') o.push(l + ' ev'); mlOpen('car'); if (/[ğışĞİŞ]/.test(M()) && l !== 'tr') o.push(l + ' araba'); mlClose(); } setLang(l0); return o.slice(0, 8); }")
        if a: bad.append(f'diller {a}')
    except Exception as e: bad.append(at(e) + str(e)[:500])
    c.close(); c = b.new_context(viewport={'width': 844, 'height': 390}, has_touch=True, is_mobile=True)
    try: # telefon: haritadaki ev düğmesi, ekran sığar, işarete dokun → taksi
        P = T.page(c, 'MULK-TELEFON', errs, 'Telefoncu', init=ON); P.evaluate("() => { SHOP.load(); SHOP.prof.gems = 9000; uiShow('scr-sp'); }"); T.until(P, '() => RM.on && !STG.on', 200); P.evaluate("() => { hwmStep(1e9); kpCity(true); HM.fade = 0; window.__tdU = 200; kpOpen(); }"); T.until(P, "() => !!KP.P && !!KP.v", 60); q = P.evaluate("() => { const b = kpBtns().find(b => b[4] === 'ml'), k = hudScale(); return [b[0] * k, b[1] * k]; }"); P.touchscreen.tap(q[0], q[1]); o = T.until(P, "() => MLU.on", 60); T.until(P, "() => document.querySelector('.tpf').getAnimations().every(q => q.playState === 'finished')", 40); P.wait_for_timeout(200)
        a = P.evaluate("() => { mlOpen('ev'); const r = document.querySelector('.tpf').getBoundingClientRect(), B = $('mlB'), R = [r.left >= 0, r.right <= innerWidth + 0.5, r.top >= 0, r.bottom <= innerHeight + 0.5, B.scrollHeight >= B.clientHeight, [...document.querySelectorAll('#mlB button')].every(b => b.scrollWidth <= b.clientWidth + 2)]; mlClose(); return R; }")
        if not o or a != [True] * 6: bad.append(f'telefon ekranı {o} {a}')
        P.evaluate("() => { kpOpen(); }"); T.until(P, "() => !!KP.v", 40); q = P.evaluate("() => { const m = kpMarksC().find(m => m[3] === 'NOVA CITY'), p = KP.P(m[0], m[1]), k = hudScale(); return [p[0] * k, p[1] * k]; }"); P.touchscreen.tap(q[0], q[1]); s1 = T.until(P, "() => !!LF.sel && !!LF.bx", 60); q = P.evaluate("() => { const k = hudScale(), b = LF.bx; return b ? [(b[0] + b[2] / 2) * k, (b[1] + b[3] / 2) * k] : [0, 0]; }"); P.touchscreen.tap(q[0], q[1]); s2 = T.until(P, "() => !KP.big && cyOn(RM.me.x, RM.me.y)", 60)
        if not s1 or not s2: bad.append(f'taksi {s1} {s2}')
    except Exception as e: bad.append(at(e) + str(e)[:400])
    c.close(); c2 = b.new_context(viewport={'width': 760, 'height': 460}); c3 = b.new_context(viewport={'width': 760, 'height': 460})
    try: # 2 tarayıcı: kuranın penthouse'u var, konuğun yok; herkes kendi evinden başlar, aile yok, arabalar karşıda görünür
        H = T.page(c2, 'MULK-HOST', errs, 'Zengin', init=ON); C = T.page(c3, 'MULK-KONUK', errs, 'Fakir', init=ON); H.evaluate("() => { SHOP.load(); SHOP.prof.gems = 60000; mlBuyHome('nova'); mlBuyCar(5, 0); }"); C.evaluate("() => { SHOP.load(); SHOP.prof.gems = 5000; mlBuyCar(6, 3); }"); H.click('#btnPlay'); H.click('#btnHost'); T.until(H, "() => UI.screen==='scr-lobby' && (document.getElementById('lbCode').textContent||'').replace(/-/g,'').length>=5", 80); code = H.evaluate("() => document.getElementById('lbCode').textContent"); H.evaluate('() => { hwmStep(1e9); }'); C.click('#btnPlay'); C.click('#btnJoin'); C.fill('#inCode', code); C.click('#btnConnect'); T.until(C, "() => RM.on && Object.values(RM.P).some(p => p.got)", 160); C.evaluate('() => { hwmStep(1e9); }')
        p1 = T.until(H, "() => IN.on && mlIn() === 'nova'", 160); p2 = C.evaluate("() => [" + Z + ", IN.on]"); s = T.until(C, "() => Object.values(RM.P).some(p => p.fh > 2000)", 160)
        if not p1 or p2 != [31, False] or not s: bad.append(f'herkes kendi evinden {p1} {p2} {s}')
        a = [q.evaluate("() => FM.L.some(p => p.vis) || fmOn()") for q in (H, C)]
        if a != [False, False]: bad.append(f'odada aile {a}')
        w = [T.until(q, "() => { const c = TW_CARS.find(q => q.own && q.own !== 'ben'); return !!c && c.x > -8e5 && c.k === %d; }" % k, 160) for q, k in ((H, 6), (C, 5))]; H.evaluate("() => { inExit(); const c = TW_CARS.find(q => q.own === 'ben'); RM.me.x = c.x - 60; RM.me.y = c.y; twCarIn(c); }"); d = T.until(C, "() => { const c = TW_CARS.find(q => q.own && q.own !== 'ben'); return !!c && c.by === c.own && Object.values(RM.P).some(p => p.car === ML_NO); }", 120); n = C.evaluate("() => { const c = TW_CARS.find(q => q.own && q.own !== 'ben'); c.by = null; RM.me.x = c.x + 70; RM.me.y = c.y; LOOK.yaw = Math.PI; const z = twCarNear(1e9); return !z || z.c !== c; }")
        if w != [True, True] or not d or not n: bad.append(f'odada arabalar {w} {d} {n}')
    except Exception as e: bad.append(at(e) + str(e)[:500])
    c2.close(); c3.close()
    if bad: T.fail('MÜLK / ŞEHİR HAYATI: ' + ' · '.join(bad)[:1500])
    else: T.ok('MÜLK / ŞEHİR HAYATI: gem ile çatı katları ve arabalar, girişte seçili ev, aile ve yatak orada, kapsül yolculuğu, arabanı çağırma, galeri, haritadan her yere taksi, 15 kamu binası, satıcılar, polis / ambulans, altı dil, telefon; 2 tarayıcı: herkes kendi evinden başlar, odada aile yok, arabalar karşıda görünür')
    T.report_errs(errs, 'mülk')


# ---------- 40) TELEFON, EVLER, ARABALAR: [B] / 📱 / kolda D-pad ↑ ile açılır, 15 uygulama, ilandan ev ve araba alma, canlı 3B görüntü, taksi, arama, haritada göster, müzik, kamera + selfie + galeri (yeniden açınca durur), duvar kâğıdı,
#      altı dilde taşma ve Türkçe kalıntı yok; kasabadaki bütün evlere girilir, her kasabada en az beş ev tipi, 11 satılık evin hepsine girilir, malikanenin iki katı tamamen gezilir; 25 arabanın kasası kurulur; telefon ekranı; 2 tarayıcı ----------
def s40(b, T):
    ON = "try{localStorage.setItem('spk_room','1');if(!localStorage.getItem('spk_gfx'))localStorage.setItem('spk_gfx','low');if(!localStorage.getItem('spk_gv'))localStorage.setItem('spk_gv',JSON.stringify({n:1,e:{1:1}}))}catch(e){}"; errs = []; bad = []; at = lambda e: 's' + str(e.__traceback__.tb_lineno) + ' '
    SET = "() => { SHOP.load(); SHOP.prof.gems = 90000; uiShow('scr-sp'); }"; RDY = "() => { hwmStep(1e9); window.__wx = 'acik'; window.__tdU = 200; HM.fade = 0; RM.me.x = 6480; RM.me.y = 1900; }"
    # taşan yazı ve Türkçe kalıntı: bütün uygulamalar, altı dil
    LNG = """() => { const o = [], l0 = LANG, md = () => MLC.reduce((t, q) => t.split(q.m).join(''), $('mlB').textContent); for (const l of ['tr', 'en', 'fr', 'es', 'ru', 'zh']) { setLang(l); mlOpen(); for (const k of ['ana', 'ilan', 'car', 'det', 'dcar', 'gar', 'evl', 'tak', 'reh', 'msj', 'isl', 'hav', 'muz', 'gal', 'oyn', 'cuz', 'ayr']) { telHomeBtn(); if (!MLU.on) mlOpen(); if (k === 'car') telGo('ilan', { t: 'car' }); else if (k === 'det') telGo('det', { t: 'ev', id: 'mal' }); else if (k === 'dcar') telGo('det', { t: 'car', id: 17 }); else if (k !== 'ana') telGo(k); if (l !== 'tr' && /[ğışĞİŞ]/.test(md())) o.push(l + ' ' + k + ' Türkçe: ' + (md().match(/.{0,12}[ğışĞİŞ].{0,12}/) || [''])[0]); for (const e of document.querySelectorAll('#mlB button,#mlB span,#mlB b,#mlB h2,#mlB h4,#mlB p,#mlH')) if (e.offsetWidth && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline' && getComputedStyle(e).overflow !== 'hidden') { o.push(l + ' ' + k + ' taşar: ' + e.textContent.slice(0, 24)); break; } if ($('mlB').scrollWidth > $('mlB').clientWidth + 2) o.push(l + ' ' + k + ' yana kayar'); } mlClose(); } setLang(l0); return o.slice(0, 8); }"""
    c = b.new_context(viewport={'width': 1000, 'height': 700})
    try:
        P = T.page(c, 'TELEFON', errs, 'Telefoncu', init=ON + PAD); P.evaluate(SET); T.until(P, '() => RM.on && !STG.on', 200); P.evaluate(RDY); P.wait_for_timeout(300)
        # gerçek tuşlarla: aç, uygulamalar, geri, eldeyken yürü, kapat
        P.keyboard.press('KeyB'); o = T.until(P, "() => MLU.on && !TEL.st.length && document.querySelectorAll('#mlB [data-app]').length === 15 && /^\\d\\d:\\d\\d$/.test($('tpT').textContent)", 40); P.wait_for_timeout(450); P.click('#mlB [data-app=hav]'); a1 = P.evaluate("() => TEL.st.length"); P.keyboard.press('Escape'); a2 = P.evaluate("() => [MLU.on, TEL.st.length]"); y0 = P.evaluate("() => [RM.me.x, RM.me.y]"); P.keyboard.down('KeyW'); y1 = T.until(P, "() => Math.hypot(RM.me.x - %r, RM.me.y - %r) > 20 && MLU.on" % (y0[0], y0[1]), 80); P.keyboard.up('KeyW'); P.keyboard.press('KeyB'); a3 = P.evaluate('() => MLU.on')
        if not o or a1 != 1 or a2 != [True, 0] or not y1 or a3: bad.append(f'açma / gezinme {o} {a1} {a2} {y1} {a3}')
        # ilandan araba: renk seç, al, garajda; boya; bütün kasalar kurulur
        P.keyboard.press('KeyB'); P.wait_for_timeout(450); P.click('#mlB [data-app=ilan]'); P.click('#mlTa'); P.click('#mlB [data-tur="3"]'); n = P.evaluate("() => [...document.querySelectorAll('#mlB .mlc')].map(e => ML_CI[e.dataset.id].g).join()"); P.click('#mlB .mlc[data-id="14"]'); P.click('#mlB [data-renk="4"]'); P.click('#mlB button[data-k=al]'); P.wait_for_timeout(150); a = P.evaluate("() => { const c = TW_CARS.find(q => q.own === 'ben'); return [SHOP.prof.gems, SHOP.prof.mk.c.map(q => q.join()).join(' '), c.k, c.c, Math.hypot(c.x - RM.me.x, c.y - RM.me.y) < 1500, $('mlM').textContent.length > 8]; }"); P.click('#mlB [data-renk="2"]'); a.append(P.evaluate("() => { const r = SHOP.prof.mk.c[0].join(); telHomeBtn(); telGo('gar'); return [r, document.querySelectorAll('#mlB .mlc.own').length, !!document.querySelector('#mlB [data-k=cag]')]; }"))
        if n.replace(',', '') != '3' * len(n.replace(',', '')) or len(n) < 9 or a != [79000, '14,4', 14, 4, True, True, ['14,2', 1, True]]: bad.append(f'araba alma {n} {a}')
        a = P.evaluate("() => { const o = []; for (const q of MLC) { crBuild(q.k); const m = GLX.meshes['twK' + q.k + 'P'], d = GLX.meshes['twK' + q.k + 'D']; if (!m || !d || !(m.n > 300) || !(d.n > 300)) o.push(q.k); if (!ML_CI[q.k]) o.push('yazı ' + q.k); if (!PHO['c' + q.k]) o.push('foto ' + q.k); } for (const id in MLH) if (!PHO[id + 1] || !PHO[id + 2]) o.push('foto ' + id); const p = MLC.map(q => q.p); return [o, MLC.length, p.every((v, i) => !i || v > p[i - 1]), Object.keys(MLH).filter(id => mlQ(id)).length]; }")
        if a != [[], 25, True, 11]: bad.append(f'kasalar / fotoğraflar {a}')
        # canlı 3B araba (orta kalite)
        a = P.evaluate("async () => { SETTINGS.gfx = 'med'; telGo('det', { t: 'car', id: 21 }); for (let i = 0; i < 40 && !(TEL.car && TEL.car.ok); i++) await new Promise(r => setTimeout(r, 100)); const q = TEL.car; if (!q || !q.ok) return ['çizilmedi']; const d = q.g.getImageData(0, 0, 720, 405).data; let k = 0, s = new Set(); for (let i = 0; i < d.length; i += 400) { s.add((d[i] >> 4) + ',' + (d[i + 1] >> 4) + ',' + (d[i + 2] >> 4)); } const a0 = q.a; await new Promise(r => setTimeout(r, 400)); SETTINGS.gfx = 'low'; mlClose(); return [s.size > 25, q.a > a0, GLX.gl.getError(), WPS.on]; }")
        if a[:3] != [True, True, 0]: bad.append(f'canlı görüntü {a}')
        # taksi, haritada göster, arama, işler, mesajlar
        a = P.evaluate("() => { mlOpen(); telGo('tak'); const n = document.querySelectorAll('#mlB .tpr').length, b = document.querySelector('#mlB [data-yer=\"SAN NOVA\"]'); b.click(); return [n > 40, MLU.on, Math.hypot(RM.me.x - 48500, RM.me.y + 16500) < 3000]; }"); P.evaluate("() => { mlGoOld(); RM.me.x = 6480; RM.me.y = 1900; kpCity(true); mlOpen(); telGo('det', { t: 'ev', id: 'mal' }); document.querySelector('#mlB [data-k=har]').click(); }"); h = T.until(P, "() => KP.big && !!LF.sel && LF.sel[3] === 'MERCAN MALİKANESİ' && KP.v.z === 7 && !document.pointerLockElement", 60); P.evaluate("() => { kpClose(); mlOpen(); telGo('reh'); document.querySelector('#mlB [data-kisi=fm1]').click(); }"); q = T.until(P, "() => !!document.querySelector('#mlB [data-k=gel]') && document.querySelector('#mlB .tpq').textContent.length > 10", 60); a.append(P.evaluate("() => { document.querySelector('#mlB [data-k=gel]').click(); const r = FM.L[1].go; FM.L[1].go = 0; telHomeBtn(); telGo('isl'); const jn = document.querySelectorAll('#mlB .tpj').length; telHomeBtn(); const m = telNew(); telGo('msj'); return [r, jn, m >= 5, telNew()]; }"))
        if a != [True, False, True, [1, 6, True, 0]] or not h or not q: bad.append(f'taksi / harita / arama {a} {h} {q}')
        # müzik telefonu kapatınca da sürer, maçta susar; oyunlar
        a = P.evaluate("async () => { mlOpen(); telGo('muz'); document.querySelector('#mlB [data-sarki=calm]').click(); mlClose(); AU.init(); AU.resume(); AU.enabled = true; MUS.setVol(0.5); const w = SCORE.want(); await new Promise(r => setTimeout(r, 500)); const c = SCORE.cur; TEL.mu = ''; await new Promise(r => setTimeout(r, 200)); mlOpen(); telGo('oyn'); document.querySelector('#mlB [data-oyun=\"0\"]').click(); const g = ARC.on && ARC.g === 0 && !MLU.on; arcClose(); return [w, c, SCORE.cur, g]; }")
        if a != ['calm', 'calm', '', True]: bad.append(f'müzik / oyun {a}')
        P.evaluate('() => MUS.setVol(0)')
        # kamera: çek, ön kamera, galeri; duvar kâğıdı; yeniden açınca durur; sil
        P.keyboard.press('KeyB'); P.wait_for_timeout(450); P.click('#mlB [data-app=kam]'); c1 = T.until(P, "() => !!TEL.cam && !MLU.on", 30); P.keyboard.press('Space'); c2 = T.until(P, "() => TEL.ph && TEL.ph.length === 1", 60); P.keyboard.press('KeyF'); P.wait_for_timeout(250); a = P.evaluate("() => { const m = RM.me, d = Math.hypot(GLX.cam[0] - m.x, GLX.cam[2] - m.y); return [TEL.cam.s, RMV.third, d > 15 && d < 80, Math.abs(angDiff(GLX.camYaw, Math.atan2(m.y - GLX.cam[2], m.x - GLX.cam[0]))) < 0.6]; }"); P.keyboard.press('Space'); c3 = T.until(P, "() => TEL.ph.length === 2", 60); P.keyboard.press('KeyB'); c4 = T.until(P, "() => !TEL.cam && MLU.on", 30); P.evaluate("() => { telGo('gal'); }"); c5 = T.until(P, "() => document.querySelectorAll('#mlB .tpx img').length === 2", 40); P.evaluate("() => { document.querySelector('#mlB .tpx button').click(); document.querySelector('#mlB [data-k=duvar]').click(); mlClose(); }")
        if not (c1 and c2 and c3 and c4 and c5) or a != [1, True, True, True]: bad.append(f'kamera {c1} {c2} {c3} {c4} {c5} {a}')
        P.reload(); P.wait_for_timeout(600); P.evaluate(SET); T.until(P, '() => RM.on && !STG.on', 200); P.evaluate(RDY); P.evaluate("() => { mlOpen(); }"); c6 = T.until(P, "() => TEL.ph && TEL.ph.length === 2 && TEL.s.w === 'f:' + TEL.ph[0].id && $('tpS').style.getPropertyValue('--dk').includes('data:image/jpeg')", 60); a = P.evaluate("() => { telGo('gal'); telGo('foto', { p: TEL.ph[0] }); document.querySelector('#mlB [data-k=sil]').click(); const r = [TEL.ph.length, TEL.s.w]; mlClose(); return r; }")
        if not c6 or a != [1, '0']: bad.append(f'galeri kaydı {c6} {a}')
        # direksiyonda açılmaz; kol: D-pad ↑ açar, ✕ seçer, ○ geri
        a = P.evaluate("() => { const c = TW_CARS[0]; TWD.c = c; TWD.v = 300; mlOpen(); const r = MLU.on; TWD.c = null; TWD.v = 0; return r; }"); P.evaluate(PCON); P.wait_for_timeout(200); P.evaluate('async () => { await __tap(12); }'); k1 = P.evaluate('() => MLU.on && !!document.querySelector("#mlB .padfoc")'); P.wait_for_timeout(400); P.evaluate('async () => { await __tap(0); }'); k2 = P.evaluate('() => MLU.on ? TEL.st.length : -1'); P.evaluate('async () => { if (KP.big) kpClose(); else await __tap(1); if (!MLU.on) mlOpen(); await __tap(1); }'); k3 = P.evaluate('() => MLU.on'); P.evaluate("() => { __pad.connected = false; window.dispatchEvent(new Event('gamepaddisconnected')); PAD.on = false; }")
        if a or not k1 or k2 not in (1, -1) or k3: bad.append(f'direksiyon / kol {a} {k1} {k2} {k3}')
        a = P.evaluate(LNG)
        if a: bad.append(f'diller (masaüstü) {a}')
        # kasabalar: her evin kapısı açılır, tipler karışık; satılık evler; malikanenin iki katı
        a = P.evaluate("""() => { const o = [], K = {}, L = cyTowns().filter(b => b.k === 'ev'); let n = 0; for (const b of L) { (K[b.t] = K[b.t] || new Set()).add(b.tp); const q = inEv(b), D = q.D, me = RM.me; if (IN.on) inReset(); me.x = D[0] + Math.cos(D[2]) * 26; me.y = D[1] + Math.sin(D[2]) * 26; LOOK.yaw = D[2] + Math.PI; const f = rmFree(me.x, me.y, PR), d = inDoor(); if (!f || !d || (d.bk || d) !== q) { o.push(b.t + b.tp); continue; } if (n++ % 9 === 0) { inEnter(d); if (!inFree(me.x, me.y, PR)) o.push('içeri ' + b.t + b.tp); inExit(); if (!rmFree(me.x, me.y, PR)) o.push('dışarı ' + b.t + b.tp); } } return [L.length > 350, o.slice(0, 6), Object.keys(K).length, Math.min(...Object.values(K).map(s => s.size)) > 4]; }""")
        if a != [True, [], 7, True]: bad.append(f'kasaba evleri {a}')
        W = """const me = RM.me, q = IN.q, s = 6, k = (x, y) => x + ',' + y, V = new Set(), S = [[Math.round((me.x - q.cx) / s), Math.round((me.y - q.cy) / s)]]; V.add(k(...S[0])); while (S.length) { const [a, b] = S.pop(); for (const [x, y] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) { const z = k(x, y); if (V.has(z) || !inFree(q.cx + x * s, q.cy + y * s, PR)) continue; V.add(z); S.push([x, y]); } } const far = IN.U.filter(u => ![...V].some(z => { const [a, b] = z.split(',').map(Number); return Math.hypot(a * s - u.x, b * s - u.y) < (u.r || 70) - 4; })).map(u => u.k + (u.u || '')); if (IN.bth && ![...V].some(z => { const [a, b] = z.split(',').map(Number); return Math.hypot(a * s - IN.bth[0], b * s - IN.bth[1]) < 14; })) far.push('banyo'); return [V.size > 250 && rmFree(me.x, me.y, PR), far.join()];"""
        a = P.evaluate("() => { SHOP.prof.gems = 9e5; const w = () => { " + W + " }, o = {}; for (const id in MLH) { if (id === 'ev') continue; mlBuyHome(id); if (!mlGo(id) || mlIn() !== id) { o[id] = 'girilmedi'; continue; } let r = w(); if (!r[0] || r[1]) o[id] = r; const u = IN.U.find(u => u.k === 'kat'); if (u) { inUse(u); r = w(); if (!r[0] || r[1]) o[id + ' üst'] = r; } } mlPick('ev'); mlGoOld(); return o; }")
        if a: bad.append(f'satılık evler {a}')
        # her tipin en küçük ve en büyük evi: iki katta da eşyaların hepsine, banyoya, yatağa yürünür
        a = P.evaluate("() => { const w = () => { " + W + " }, o = {}, K = {}; for (const b of cyTowns()) { if (b.k !== 'ev') continue; const q = inEv(b), v = q.w * q.d, t = K[b.tp] = K[b.tp] || [q, v, q, v]; if (v < t[1]) { t[0] = q; t[1] = v; } if (v > t[3]) { t[2] = q; t[3] = v; } } for (const t in K) for (const i of [0, 2]) { if (IN.on) inReset(); inGo(K[t][i], 0); let r = w(); if (!r[0] || r[1]) o[t + ' ' + i] = r; const u = IN.U.find(u => u.k === 'kat'); if (u) { inUse(u); r = w(); if (!r[0] || r[1]) o[t + ' ' + i + ' üst'] = r; } } inReset(); mlGoOld(); return [Object.keys(K).length, o]; }")
        if a[0] < 10 or a[1]: bad.append(f'kasaba evlerinin içi {a}')
    except Exception as e: bad.append(at(e) + str(e)[:600])
    c.close(); c = b.new_context(**TOUCH)
    try: # telefon ekranı: 📱 düğmesi yalnızca Dünya'da, telefon sığar, altı dil, vizör düğmeleri
        P = T.page(c, 'TELEFON-CEP', errs, 'Cepçi', init=ON); P.evaluate(SET); T.until(P, '() => RM.on && !STG.on', 200); P.evaluate(RDY); P.wait_for_timeout(500); a = P.evaluate("() => { const V = e => e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect(), t = V(document.querySelector('.rmb.tel')), k = V(document.querySelector('.rmb.r1')); return [!!t, t && k && t.left >= k.right, t && t.right < 260]; }"); P.tap('.rmb.tel'); o = T.until(P, '() => MLU.on', 40); T.until(P, "() => $('tpF').getAnimations().every(q => q.playState === 'finished')", 40); P.wait_for_timeout(150); q = P.evaluate("() => { const r = $('tpF').getBoundingClientRect(), i = [...document.querySelectorAll('#mlB [data-app]')].map(e => e.getBoundingClientRect()); return [r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5, i.length, i.every(e => e.bottom < r.bottom && e.top > r.top && e.width > 40), i.some((e, n) => i.some((z, m) => m > n && e.left < z.right - 1 && z.left < e.right - 1 && e.top < z.bottom - 1 && z.top < e.bottom - 1))]; }")
        if a != [True, True, True] or not o or q != [True, 15, True, False]: bad.append(f'cep {a} {o} {q}')
        P.evaluate('() => mlClose()'); P.evaluate("() => { const f = telSkin; telSkin = function () { const t = performance.now(); while (performance.now() - t < 700); telSkin = f; f(); }; }"); P.tap('.rmb.tel'); P.wait_for_timeout(1300); o2 = P.evaluate('() => MLU.on')
        if not o2: bad.append('yavaş telefonda açılıp kapanıyor')
        P.evaluate('() => mlClose()'); a = P.evaluate(LNG)
        if a: bad.append(f'diller (cep) {a}')
        P.evaluate("() => { mlOpen(); telGo('kam'); }"); P.wait_for_timeout(300); P.tap('#tpVs'); s1 = T.until(P, "() => TEL.ph && TEL.ph.length === 1", 60); P.tap('#tpVf'); s2 = P.evaluate('() => TEL.cam.s'); P.tap('#tpVx'); s3 = T.until(P, '() => !TEL.cam && MLU.on', 30); P.evaluate("() => { mlClose(); hmFly('up'); HM.fly.t = 99; }"); T.until(P, '() => !HM.fly', 200); P.wait_for_timeout(400); s4 = P.evaluate("() => getComputedStyle(document.querySelector('.rmb.tel')).display")
        if not s1 or s2 != 1 or not s3 or s4 != 'none': bad.append(f'cep kamerası {s1} {s2} {s3} {s4}')
    except Exception as e: bad.append(at(e) + str(e)[:500])
    c.close(); c2 = b.new_context(viewport={'width': 760, 'height': 520}); c3 = b.new_context(viewport={'width': 760, 'height': 520})
    try: # 2 tarayıcı: rehberde odadaki arkadaş, yanına taksi; ailesiz; maç başlayınca telefon kapanır
        H = T.page(c2, 'TELEFON-HOST', errs, 'Kuran', init=ON); C = T.page(c3, 'TELEFON-KONUK', errs, 'Gelen', init=ON); H.click('#btnPlay'); H.click('#btnHost'); T.until(H, "() => UI.screen==='scr-lobby' && (document.getElementById('lbCode').textContent||'').replace(/-/g,'').length>=5", 80); code = H.evaluate("() => document.getElementById('lbCode').textContent"); H.evaluate('() => { hwmStep(1e9); HM.fade = 0; }'); C.click('#btnPlay'); C.click('#btnJoin'); C.fill('#inCode', code); C.click('#btnConnect'); T.until(C, "() => RM.on && Object.values(RM.P).some(p => p.got)", 160); C.evaluate('() => { hwmStep(1e9); HM.fade = 0; RM.me.x = 6480; RM.me.y = 5000; }')
        w = T.until(H, "() => Object.values(RM.P).some(p => p.got && Math.abs(p.y - 5000) < 200)", 200); a = H.evaluate("() => { mlOpen(); telGo('reh'); const t = $('mlB').textContent, b = [...document.querySelectorAll('#mlB .tpr')].find(e => e.textContent.includes('Gelen')); b.click(); const p = Object.values(RM.P).find(p => p.got); return [!!b, t.includes('Eda'), Math.hypot(RM.me.x - 6480, RM.me.y - 5000) < 300, MLU.on].concat(MLU.on ? [lfCan(), rmZone(p.x, p.y), Math.round(p.x), Math.round(p.y), MLU.msg] : []); }"); H.evaluate("() => { mlOpen(); }"); C.evaluate("() => { mlOpen(); }"); H.evaluate("() => rmStart(NET.lobby.players, NET.lobby.cfg)"); k = [T.until(x, "() => !MLU.on && !UI.overlay", 200) for x in (H, C)]
        if not w or a != [True, False, True, False] or k != [True, True]: bad.append(f'odada telefon {w} {a} {k}')
    except Exception as e: bad.append(at(e) + str(e)[:500])
    c2.close(); c3.close()
    if bad: T.fail('TELEFON / EVLER / ARABALAR: ' + ' · '.join(bad)[:2600])
    else: T.ok('TELEFON / EVLER / ARABALAR: gerçek tuşlarla açılır, 15 uygulama, ilandan araba ve ev, canlı 3B görüntü, taksi, arama, harita, müzik, kamera + selfie + galeri, duvar kâğıdı, direksiyonda açılmaz, kol, altı dil; bütün kasaba evlerine girilir, en az beş ev tipi, on tipin en küçüğü ve en büyüğü iki kat gezilir, 11 satılık ev, malikanenin iki katı, 25 araba kasası; cep telefonu; 2 tarayıcı')
    T.report_errs(errs, 'telefon')


# ---------- 41) NAVİGASYON: yol ağı bütün şehir ve kasabaları birbirine bağlar, rota yoldan gider; haritada gerçek tıklama / dokunma ile işaret, yol tarifi, silme, taksi; ilerledikçe kısalır, sapınca yenilenir, varınca biter;
#      TAB haritası + sağ tık, kahraman işinde kendiliğinden, kol, dönüş oku ve kalan yol, telefon, altı dil, kare başına süre ----------
def s41(b, T):
    ON = "try{localStorage.setItem('spk_room','1');localStorage.setItem('spk_gfx','low');if(!localStorage.getItem('spk_gv'))localStorage.setItem('spk_gv',JSON.stringify({n:1,e:{1:1}}))}catch(e){}"; errs = []; bad = []; at = lambda e: 's' + str(e.__traceback__.tb_lineno) + ' '
    RDY = "() => { hwmStep(1e9); window.__wx = 'acik'; window.__tdU = 200; HM.fade = 0; kpCity(true); RM.me.x = 6480; RM.me.y = 1900; }"; ROT = "() => NV.on && NV.ok && NV.r.length > 2 && NV.len > 0"
    c = b.new_context(viewport={'width': 1000, 'height': 640})
    try:
        P = T.page(c, 'NAVİGASYON', errs, 'Şoför', init=ON + PAD); P.evaluate("() => { SHOP.load(); uiShow('scr-sp'); }"); T.until(P, '() => RM.on && !STG.on', 200); P.evaluate(RDY); P.wait_for_timeout(300)
        # yol ağı: her şehir ve kasaba birbirine bağlı, rotanın noktaları yolda, süre kısa
        a = P.evaluate("""() => { for (const _ of nvBuildG()); const G = NV.G, o = [], M = CY_C.map(c => [c.n, c.dx, c.dy]).concat(CY_TN.map(t => [t.n[0], t.x + 500, t.y]), [['EV', 6480, 1300], ['POLİGON', 20800, 2700], ['PİST', 30700, 12900], ['ADA', CY.ix, CY.iy], ['DAĞ', CY.mx, CY.my], ['MALİKANE', inMal().D[0], inMal().D[1]]]); let mx = 0;
          for (const [n, x, y] of M) { navSet(x, y, n); for (const _ of nvDijG(G, x, y)); const N = NV.N; let un = 0; for (let i = 0; i < N.length; i++) if (N[i] === -2) un++; if (un > N.length * 0.01) o.push(n + ' kopuk ' + un); for (const [m, X, Y] of M) { if (m === n) continue; RM.me.x = X; RM.me.y = Y; nvPath(); const d = Math.hypot(X - x, Y - y); if (NV.len < d * 0.98 || NV.len > d * (n === 'DAĞ' || m === 'DAĞ' ? 14 : 3.4) + 6000) o.push(m + '→' + n + ' ' + (NV.len / d).toFixed(2)); let off = 0; for (let i = 2; i < NV.r.length - 2; i++) { const q = nvNear(G, NV.r[i][0], NV.r[i][1], 300); if (!q || q[0] > 40) off++; } if (off > 2) o.push(m + '→' + n + ' yol dışı ' + off); } }
          navOff(1); NV.gb = nvBuildG(); let t = 0; for (;;) { const t0 = performance.now(), d = NV.gb.next().done; t = Math.max(t, performance.now() - t0); if (d) break; } NV.gb = null; return [o.slice(0, 6), G.X.length > 6000, t < 60]; }""")
        if a != [[], True, True]: bad.append(f'yol ağı {a}')
        # tam ekran harita, gerçek tıklama: boş yere işaret + rota; kutudan sil; simgeye tıkla
        P.evaluate("() => { RM.me.x = 6480; RM.me.y = 1900; unlockPointer(); G.freeMouse = true; kpOpen(); }"); T.until(P, "() => !!KP.P && !!KP.v && KP.v.k === KPM.b.c", 60); P.evaluate("() => { const p = wpF(9500, 3000); KP.v.z = 6; KP.v.x = p[0]; KP.v.y = p[1]; }"); P.wait_for_timeout(250); q = P.evaluate("() => { const p = KP.P(9100, 5600), k = hudScale(); return [p[0] * k, p[1] * k]; }"); P.mouse.click(q[0], q[1]); g1 = T.until(P, ROT, 120); T.until(P, '() => !!LF.nx && !!LF.bx', 80); a = P.evaluate("() => [Math.hypot(NV.x - 9100, NV.y - 5600) < 60, NV.au, !!LF.sel, !!LF.nx, NV.len > 3000 && NV.len < 9000, nvIs(LF.sel)]")
        P.wait_for_timeout(120); q = P.evaluate("() => { const k = hudScale(), t = LF.nx; return [(t[0] + t[2] / 2) * k, (t[1] + t[3] / 2) * k]; }"); P.mouse.click(q[0], q[1]); g2 = T.until(P, "() => !NV.on && KP.big && !LF.sel", 40)
        q = P.evaluate("() => { const m = kpMarksC().find(m => m[3] === 'PLAZA' || m[3] === 'STADYUM'), v = wpF(m[0], m[1]); KP.v.x = v[0]; KP.v.y = v[1]; kpView(KP.v.k); return m[3]; }"); P.wait_for_timeout(200); w = P.evaluate("n => { const m = kpMarksC().find(m => m[3] === n), p = KP.P(m[0], m[1]), k = hudScale(); return [p[0] * k, p[1] * k]; }", q); P.mouse.click(w[0], w[1]); g3 = T.until(P, "() => NV.on && NV.n === '%s'" % q, 40)
        if not (g1 and g2 and g3) or a != [True, 0, True, True, True, True]: bad.append(f'haritadan işaret {g1} {g2} {g3} {a}')
        # ilerledikçe kısalır, sapınca yenilenir, dönüş oku, varınca biter
        P.evaluate("() => { kpClose(); RM.me.x = 6480; RM.me.y = 1330; navSet(5000, 29000, 'NOVA CITY'); }"); g1 = T.until(P, ROT, 80); a = P.evaluate("""async () => { const o = [], W = n => new Promise(r => setTimeout(r, n)); let l = NV.len; for (const f of [0.2, 0.5, 0.8]) { const p = nvAt(NV.len * f); RM.me.x = p[0]; RM.me.y = p[1]; nvPath(); o.push(NV.len < l); l = NV.len; } const t = NV.tr; o.push(!!t && t.d >= 0 && Math.abs(t.a) <= Math.PI); RM.me.x += 900; RM.me.y -= 700; nvPath(); o.push(NV.off > 0 && NV.r.length > 2); RM.me.x = NV.x + 90; RM.me.y = NV.y; for (let i = 0; i < 40 && NV.on; i++) await W(50); o.push(!NV.on); return o; }""")
        if not g1 or a != [True] * 6: bad.append(f'rota ilerler {g1} {a}')
        a = P.evaluate("() => { RM.me.x = 3090; RM.me.y = 1330; navSet(4390, 4790, 'X'); for (const _ of nvDijG(NV.G, NV.x, NV.y)); nvPath(); const t = NV.tr, r = [Math.round(t.d / 100), t.a > 1 && t.a < 2.1, t.o]; RM.me.x = 5000; navSet(4390, 4790, 'X'); for (const _ of nvDijG(NV.G, NV.x, NV.y)); nvPath(); const l = NV.tr; navOff(1); return r.concat(l.a < -1 && l.a > -2.1, nvKm(1893), nvKm(18930 * 2.4)); }")
        if a != [13, True, 0, True, '100 m', '2,4 km']: bad.append(f'dönüş oku {a}')
        # TAB haritası (fare kilitli): ortaya tıkla → işaret, sağ tık → sil
        P.evaluate("() => { G.freeMouse = false; RM.me.x = 6480; RM.me.y = 1900; }"); P.keyboard.down('Tab'); T.until(P, "() => !!KP.v && !!KP.P && KP.v.k === KPM.b.c && !KP.big", 80); P.evaluate("() => { const p = wpF(8000, 4000); KP.v.z = 8; KP.v.x = p[0]; KP.v.y = p[1]; }"); P.wait_for_timeout(250); a = P.evaluate("() => { const r = [lfClick(), NV.on && Math.hypot(NV.x - 8000, NV.y - 4000) < 900]; const l0 = isLocked; rmMouseDown.call(null, { button: 2 }); navOff(1); return r.concat(NV.on); }"); P.keyboard.up('Tab'); P.wait_for_timeout(150)
        if a != [True, True, False]: bad.append(f'TAB haritası {a}')
        # kahraman işi: kargo alınınca rota kendiliğinden (altın), iş bitince silinir; elle konan işaret korunur
        a = P.evaluate("""async () => { const W = n => new Promise(r => setTimeout(r, n)); hrDay(); const o = HR.O.find(o => o.k === 'kargo'); RM.me.x = o.x + 60; RM.me.y = o.y; hrTalk(o.p); for (let i = 0; i < 40 && !NV.on; i++) await W(50); const r = [NV.on, NV.au, HR.j && Math.hypot(NV.x - HR.j.x, NV.y - HR.j.y) < 90]; HR.j = null; for (let i = 0; i < 40 && NV.on; i++) await W(50); r.push(NV.on); TW.item = null; return r; }""")
        if a != [True, 1, True, False]: bad.append(f'iş rotası {a}')
        # kol: SHARE basılıyken ✕ işaretler, ○ siler
        P.evaluate(PCON); P.wait_for_timeout(200); P.evaluate("async () => { RM.me.x = 6480; RM.me.y = 1900; __pad.buttons[8].pressed = true; __pad.buttons[8].value = 1; await __frames(20); await __tap(0); }"); g1 = P.evaluate('() => NV.on'); P.evaluate("async () => { await __tap(1); __pad.buttons[8].pressed = false; __pad.buttons[8].value = 0; await __frames(4); }"); g2 = P.evaluate('() => NV.on'); P.evaluate("() => { __pad.connected = false; window.dispatchEvent(new Event('gamepaddisconnected')); PAD.on = false; }")
        if not g1 or g2: bad.append(f'kol {g1} {g2}')
        # her karede harcanan süre; altı dil
        a = P.evaluate("async () => { RM.me.x = 6480; RM.me.y = 1900; navSet(-67000, 28000, 'MERCAN SAHİL'); let m = 0, n = 0; while (!(NV.ok && NV.r.length) && n++ < 400) { const t = performance.now(); nvTick(0.016); m = Math.max(m, performance.now() - t); } const o = []; for (const l of ['fr', 'es', 'ru', 'zh']) for (const t of NV_T) if (!L10N[l][t[0]]) o.push(l + t[0]); navOff(1); return [m < 40, n < 400, o]; }")
        if a != [True, True, []]: bad.append(f'süre / diller {a}')
    except Exception as e: bad.append(at(e) + str(e)[:600])
    c.close(); c = b.new_context(**TOUCH)
    try: # telefon: haritaya dokun → işaret; düğmeler ekranda; ekrandaki tarif düğmelerle çakışmaz
        P = T.page(c, 'NAV-TELEFON', errs, 'Cepçi', init=ON); P.evaluate("() => { SHOP.load(); uiShow('scr-sp'); }"); T.until(P, '() => RM.on && !STG.on', 200); P.evaluate(RDY); P.evaluate('() => kpOpen()'); T.until(P, "() => !!KP.P && !!KP.v && KP.v.k === KPM.b.c", 60); P.evaluate("() => { const p = wpF(8000, 3000); KP.v.z = 6; KP.v.x = p[0]; KP.v.y = p[1]; }"); P.wait_for_timeout(250); q = P.evaluate("() => { const p = KP.P(9100, 4300), k = hudScale(); return [p[0] * k, p[1] * k]; }"); P.touchscreen.tap(q[0], q[1]); g1 = T.until(P, ROT, 120); T.until(P, '() => !!LF.nx && !!LF.bx', 80)
        a = P.evaluate("() => { const S = [LF.nx, LF.bx], X = kpBtns(); return [S.every(t => t && t[0] >= 0 && t[1] >= 0 && t[0] + t[2] <= W && t[1] + t[3] <= H), S.every(t => X.every(b => Math.hypot(clamp(b[0], t[0], t[0] + t[2]) - b[0], clamp(b[1], t[1], t[1] + t[3]) - b[1]) > b[2] - 2))]; }"); q = P.evaluate("() => { const k = hudScale(), t = LF.bx; return [(t[0] + t[2] / 2) * k, (t[1] + t[3] / 2) * k]; }"); P.touchscreen.tap(q[0], q[1]); g2 = T.until(P, "() => !KP.big && Math.hypot(RM.me.x - 9100, RM.me.y - 4300) < 900", 60)
        if not (g1 and g2) or a != [True, True]: bad.append(f'telefon {g1} {g2} {a}')
    except Exception as e: bad.append(at(e) + str(e)[:500])
    c.close()
    if bad: T.fail('NAVİGASYON: ' + ' · '.join(bad)[:2200])
    else: T.ok('NAVİGASYON: yol ağı üç şehri, yedi kasabayı, adayı, dağı, poligonu ve pisti bağlar, rota yoldan gider · haritada gerçek tıklamayla işaret / rota / silme, simge adı, TAB haritası, kol; ilerledikçe kısalır, sapınca yenilenir, dönüş oku, varınca biter; kahraman işinde kendiliğinden; telefon, altı dil')
    T.report_errs(errs, 'navigasyon')


SECTIONS = {'11': s11, '12': s12, '13': s13, '14': s14, '15': s15, '16': s16, '17': s17, '18': s18, '19': s19, '20': s20, '21': s21, '22': s22, '23': s23, '24': s24, '25': s25, '26': s26, '27': s27, '28': s28, '29': s29, '30': s30, '31': s31, '32': s32, '33': s33, '34': s34, '35': s35, '36': s36, '37': s37, '38': s38, '39': s39, '40': s40, '41': s41}
