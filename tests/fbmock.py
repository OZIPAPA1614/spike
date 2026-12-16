# Firebase Auth + Realtime Database REST taklidi (yalnızca test): CORS, kurallar (sahibi yazar, inbox/<gönderen>,
# gk/<kod>: yalnızca admin ve n<kod>@ e-postalı hesap), sunucu zamanı
# lb/<uid>: genel dereceli sıralama — gerçek veritabanında kural HENÜZ YOK (izin yok); test /lbmode?on=1 ile kuralı eklenmiş gibi açar
import json, sys, time, random, string, re
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs
USERS = {}; TOK = {}; REF = {}; DB = {}; EM = {}
ADMIN = 'nn55g4@spike-oyun.app'  # OZN
LB = {'on': False}
CLN = {'on': False}  # cl/<ETİKET>: klanlar — kural yayınlanana kadar kapalı; test /clmode?on=1 ile açar
REP = {'on': False}  # rep/<kimlik>: oyuncu şikayetleri — kural yayınlanana kadar kapalı; test /repmode?on=1 ile açar (tools/firebase_rules.json ile aynı)
def rid(n): return ''.join(random.choice(string.ascii_letters + string.digits) for _ in range(n))
def sv(v):
    if isinstance(v, dict):
        if v.get('.sv') == 'timestamp': return int(time.time() * 1000)
        return {k: sv(x) for k, x in v.items()}
    return v
def get(path):
    n = DB
    for k in path:
        if not isinstance(n, dict) or k not in n: return None
        n = n[k]
    return n
def put(path, val):
    if not path: return
    n = DB
    for k in path[:-1]: n = n.setdefault(k, {}) if isinstance(n.get(k), dict) else n.__setitem__(k, {}) or n[k]
    if val is None: n.pop(path[-1], None)
    else: n[path[-1]] = val
class H(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def cors(self):
        self.send_header('Access-Control-Allow-Origin', '*'); self.send_header('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS'); self.send_header('Access-Control-Allow-Headers', 'Content-Type')
    def out(self, code, obj):
        b = json.dumps(obj).encode(); self.send_response(code); self.cors(); self.send_header('Content-Type', 'application/json'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
    def do_OPTIONS(self): self.send_response(204); self.cors(); self.end_headers()
    def body(self):
        n = int(self.headers.get('Content-Length') or 0); return self.rfile.read(n).decode() if n else ''
    def err(self, m): self.out(400, {'error': {'code': 400, 'message': m}})
    def do_POST(self):
        u = urlparse(self.path); b = self.body()
        if u.path.endswith('accounts:signUp'):
            j = json.loads(b); e = j['email'].lower(); p = j['password']
            if len(p) < 6: return self.err('WEAK_PASSWORD : Password should be at least 6 characters')
            if e in USERS: return self.err('EMAIL_EXISTS')
            uid = rid(28); USERS[e] = (uid, p); EM[uid] = e; t = 'tk' + rid(20); r = 'rf' + rid(20); TOK[t] = uid; REF[r] = uid
            return self.out(200, {'localId': uid, 'idToken': t, 'refreshToken': r, 'expiresIn': '3600', 'email': e})
        if u.path.endswith('accounts:signInWithPassword'):
            j = json.loads(b); e = j['email'].lower()
            if e not in USERS or USERS[e][1] != j['password']: return self.err('INVALID_LOGIN_CREDENTIALS')
            uid = USERS[e][0]; t = 'tk' + rid(20); r = 'rf' + rid(20); TOK[t] = uid; REF[r] = uid
            return self.out(200, {'localId': uid, 'idToken': t, 'refreshToken': r, 'expiresIn': '3600'})
        if u.path.endswith('/token'):
            q = parse_qs(b); r = q.get('refresh_token', [''])[0]
            if r not in REF: return self.err('INVALID_REFRESH_TOKEN')
            uid = REF[r]; t = 'tk' + rid(20); TOK[t] = uid
            return self.out(200, {'id_token': t, 'refresh_token': r, 'user_id': uid, 'expires_in': '3600'})
        self.out(404, {})
    def dbreq(self, method):
        u = urlparse(self.path); q = parse_qs(u.query); auth = TOK.get(q.get('auth', [''])[0])
        path = [p for p in u.path[len('/db/'):-len('.json')].split('/') if p] if u.path.startswith('/db/') else None
        if path is None: return self.out(404, {})
        if path and path[0] in ('pub', 'clk'):  # gerçek kurallarla aynı: açık oda listesi herkese açık
            if method == 'GET':
                return self.out(200, get(path)) if path[0] == 'pub' else self.out(401, {'error': 'Permission denied'})
            if path[0] == 'pub' and len(path) != 2: return self.out(401, {'error': 'Permission denied'})
            b = self.body(); v = json.loads(b) if b else None
            if method == 'DELETE': put(path, None); return self.out(200, None)
            if path[0] == 'pub' and not (isinstance(v, dict) and all(k in v for k in ('n', 'p', 'ts')) and v['ts'] == {'.sv': 'timestamp'} and len(path[1]) <= 8): return self.out(401, {'error': 'Permission denied'})
            if path[0] == 'clk' and v != {'.sv': 'timestamp'}: return self.out(401, {'error': 'Permission denied'})
            put(path, sv(v)); return self.out(200, sv(v))
        if not auth: return self.out(401, {'error': 'Permission denied'})
        if path and path[0] == 'lb':  # scratchpad/firebase_lb_rule.json ile aynı: herkes okur (puana göre), herkes yalnızca kendi kaydını yazar
            if not LB['on']: return self.out(401, {'error': 'Permission denied'})
            if method == 'GET':
                d = get(path) if len(path) > 1 else dict(get(['lb']) or {})
                if len(path) == 1 and q.get('orderBy', [''])[0] == '"r"':
                    items = sorted(d.items(), key=lambda kv: kv[1].get('r', 0))
                    n = int(q.get('limitToLast', ['0'])[0] or 0)
                    if n: items = items[-n:]
                    d = dict(items)
                return self.out(200, d)
            if len(path) != 2 or path[1] != auth: return self.out(401, {'error': 'Permission denied'})
            b = self.body(); v = json.loads(b) if b else None
            if method == 'DELETE': put(path, None); return self.out(200, None)
            if method != 'PUT' or not isinstance(v, dict) or set(v) != {'n', 'r', 'lv', 't', 'u'} or not isinstance(v['n'], str) or not 1 <= len(v['n']) <= 16 \
               or not isinstance(v['r'], (int, float)) or not 0 <= v['r'] <= 5000 or not isinstance(v['lv'], (int, float)) or not isinstance(v['t'], (int, float)) or not 0 <= v['t'] <= 21 \
               or v['u'] != {'.sv': 'timestamp'} or v['n'] != (get(['users', auth, 'p', 'nick']) or ''):
                return self.out(401, {'error': 'Permission denied'})
            put(path, sv(v)); return self.out(200, sv(v))
        if path and path[0] == 'cl':  # klanlar (tools/firebase_rules.json ile aynı)
            no = lambda: self.out(401, {'error': 'Permission denied'})
            if not CLN['on'] or len(path) < 2 or not re.match(r'^[A-Z0-9]{2,5}$', path[1]): return no()
            if method == 'GET': return self.out(200, get(path))
            b = self.body(); v = json.loads(b) if b and method != 'DELETE' else None; C = get(path[:2]) or {}; own = C.get('o') == auth; nk = lambda u: get(['users', u, 'p', 'nick']); mem = auth in (C.get('m') or {})
            if method not in ('PUT', 'DELETE'): return no()
            if len(path) == 2:
                if v is None: ok_ = bool(C) and own
                else: ok_ = not C and isinstance(v, dict) and set(v) == {'n', 'o', 'm'} and v['o'] == auth and isinstance(v['n'], str) and 3 <= len(v['n']) <= 20 and v['m'] == {auth: nk(auth)}
            elif len(path) == 4 and path[2] in ('m', 'q', 'i') and C:
                k, u = path[2], path[3]
                if k == 'm': ok_ = (v is None and u != C.get('o') and (u == auth or own)) or (v is not None and v == nk(u) and ((u == auth and u in (C.get('i') or {})) or (own and u in (C.get('q') or {}))))
                elif k == 'q': ok_ = (u == auth or own) and (v is None or (v == nk(u)))
                else: ok_ = (v is None and (u == auth or mem)) or (v is not None and mem and v == nk(auth))
            else: ok_ = False
            if not ok_: return no()
            put(path, v); return self.out(200, v)
        if path and path[0] == 'rep':  # yalnızca OZN okur / siler · herkes yalnızca YENİ kayıt ekler (by = kendisi)
            if not REP['on']: return self.out(401, {'error': 'Permission denied'})
            adm = EM.get(auth, '') == ADMIN
            if method == 'GET':
                if not adm: return self.out(401, {'error': 'Permission denied'})
                d = get(path)
                if len(path) == 1 and isinstance(d, dict) and q.get('limitToLast'): d = dict(sorted(d.items())[-int(q['limitToLast'][0]):])
                return self.out(200, d)
            if len(path) != 2: return self.out(401, {'error': 'Permission denied'})
            if method == 'DELETE':
                if not adm: return self.out(401, {'error': 'Permission denied'})
                put(path, None); return self.out(200, None)
            b = self.body(); v = json.loads(b) if b else None
            S = lambda k, a, z: isinstance(v.get(k), str) and a <= len(v[k]) <= z
            if method != 'PUT' or get(path) is not None or not isinstance(v, dict) or set(v) != {'by', 'u', 'n', 'r', 'm', 'c', 't'} or v['by'] != auth or not S('u', 0, 40) or not S('n', 1, 16) \
               or v['r'] not in ('hile', 'kufur', 'bozma', 'ad') or not S('m', 0, 40) or not S('c', 0, 1000) or v['t'] != {'.sv': 'timestamp'}:
                return self.out(401, {'error': 'Permission denied'})
            put(path, sv(v)); return self.out(200, sv(v))
        if path and path[0] == 'gk':  # admin hediyeleri: gerçek kurallarla aynı
            em = EM.get(auth, '')
            if len(path) < 2 or not (em == 'n' + path[1] + '@spike-oyun.app' or em == ADMIN): return self.out(401, {'error': 'Permission denied'})
            if method == 'GET': return self.out(200, get(path))
            b = self.body(); v = json.loads(b) if b else None
            if method == 'DELETE': put(path, None); return self.out(200, None)
            if method == 'PUT': put(path, sv(v)); return self.out(200, sv(v))
            return self.out(401, {'error': 'Permission denied'})
        if method == 'GET': return self.out(200, get(path))
        ok = len(path) >= 2 and path[0] == 'users' and (path[1] == auth or (len(path) >= 4 and path[2] == 'inbox' and path[3] == auth))
        if not ok: return self.out(401, {'error': 'Permission denied'})
        b = self.body(); v = json.loads(b) if b else None
        if method == 'PUT': put(path, sv(v)); return self.out(200, sv(v))
        if method == 'PATCH':
            for k, x in (v or {}).items(): put(path + [k], sv(x))
            return self.out(200, v)
        if method == 'DELETE': put(path, None); return self.out(200, None)
    def do_GET(self):
        if self.path.startswith('/dump'): return self.out(200, {'users': len(USERS), 'db': DB})
        if self.path.startswith('/lbmode'): LB['on'] = 'on=1' in self.path; return self.out(200, LB)
        if self.path.startswith('/clmode'): CLN['on'] = 'on=1' in self.path; return self.out(200, CLN)
        if self.path.startswith('/repmode'): REP['on'] = 'on=1' in self.path; return self.out(200, REP)
        self.dbreq('GET')
    def do_PUT(self): self.dbreq('PUT')
    def do_PATCH(self): self.dbreq('PATCH')
    def do_DELETE(self): self.dbreq('DELETE')
ThreadingHTTPServer(('127.0.0.1', int(sys.argv[1])), H).serve_forever()
