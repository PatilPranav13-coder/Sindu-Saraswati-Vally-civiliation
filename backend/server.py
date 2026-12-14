"""Optional same-origin collaboration server for the Sindhu-Saraswati portal.
Run behind an HTTPS reverse proxy for public use. No third-party packages.
"""
import argparse
import getpass
import hashlib
import hmac
import json
import mimetypes
import os
import re
import secrets
import sqlite3
import threading
import time
from contextlib import contextmanager
from http.cookies import SimpleCookie
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

from intelligence import DraftFailure, draft_answer, public_passages

ROOT = Path(__file__).resolve().parent.parent
MAX_BODY = 64 * 1024
SESSION_AGE = 7 * 24 * 3600
USERNAME = re.compile(r"[a-zA-Z0-9_-]{3,40}\Z")
SCHEMA = """
PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, username TEXT NOT NULL UNIQUE COLLATE NOCASE, salt TEXT NOT NULL, password_hash TEXT NOT NULL, admin INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS notes(id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), title TEXT NOT NULL, body TEXT NOT NULL, record TEXT NOT NULL, shared INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL, updated INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS submissions(id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), record TEXT NOT NULL, body TEXT NOT NULL, source TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')), review_note TEXT NOT NULL DEFAULT '', reviewer_id INTEGER REFERENCES users(id), created INTEGER NOT NULL, reviewed INTEGER);
CREATE INDEX IF NOT EXISTS session_expiry ON sessions(expires);
CREATE INDEX IF NOT EXISTS note_owner ON notes(user_id);
CREATE INDEX IF NOT EXISTS submission_owner ON submissions(user_id);
"""

class ApiError(Exception):
    def __init__(self, status, message):
        self.status, self.message = status, message


def password_hash(password, salt):
    return hashlib.scrypt(password.encode('utf-8'), salt=bytes.fromhex(salt), n=2**14, r=8, p=1, dklen=32).hex()


def digest(token):
    return hashlib.sha256(token.encode('ascii')).hexdigest()


@contextmanager
def db_connect(db):
    con = sqlite3.connect(db, timeout=10)
    con.row_factory = sqlite3.Row
    try:
        con.execute('PRAGMA foreign_keys=ON')
        with con:
            yield con
    finally:
        con.close()


def init_db(db):
    Path(db).parent.mkdir(parents=True, exist_ok=True)
    with db_connect(db) as con:
        con.execute('PRAGMA journal_mode=WAL')
        con.executescript(SCHEMA)
    try:
        os.chmod(db, 0o600)
    except OSError:
        pass


def credentials(body):
    username, password = body.get('username'), body.get('password')
    if not isinstance(username, str) or not USERNAME.fullmatch(username):
        raise ApiError(400, 'Username must be 3-40 letters, numbers, underscores or hyphens.')
    if not isinstance(password, str) or not 12 <= len(password) <= 128:
        raise ApiError(400, 'Password must be 12-128 characters.')
    return username, password


def add_user(con, username, password, admin=False):
    salt = secrets.token_hex(16)
    try:
        cur = con.execute('INSERT INTO users(username,salt,password_hash,admin) VALUES(?,?,?,?)', (username, salt, password_hash(password, salt), int(admin)))
    except sqlite3.IntegrityError:
        raise ApiError(409, 'Username unavailable.')
    return cur.lastrowid


def field(body, key, limit, required=True):
    value = body.get(key, '')
    if not isinstance(value, str) or len(value) > limit or (required and not value.strip()):
        raise ApiError(400, 'Invalid ' + key)
    return value.strip()


def source_url(value):
    try:
        p = urlsplit(value)
        return p.scheme == 'https' and bool(p.hostname) and not p.username and not p.password and not any(c.isspace() or c in '<>"\'' for c in value)
    except ValueError:
        return False


class ResearchServer(ThreadingHTTPServer):
    daemon_threads = True
    def __init__(self, address, db, origin, root=ROOT, registration=True):
        self.db = str(db)
        self.origin = origin.rstrip('/')
        self.secure = self.origin.startswith('https://')
        self.root = Path(root).resolve()
        self.registration = registration
        self.language_model = os.environ.get('SS_OLLAMA_MODEL', '').strip()
        self.draft_slots = threading.BoundedSemaphore(1)
        self.attempts = {}
        self.attempt_lock = threading.Lock()
        self.auth_slots = threading.BoundedSemaphore(4)
        init_db(self.db)
        super().__init__(address, Handler)

    def rate_limit(self, key, limit=20):
        now = time.monotonic()
        with self.attempt_lock:
            self.attempts = {k: [t for t in v if now-t < 300] for k,v in self.attempts.items() if any(now-t < 300 for t in v)}
            hits = self.attempts.setdefault(key, [])
            if len(hits) >= limit or len(self.attempts) > 10000:
                raise ApiError(429, 'Too many requests. Try later.')
            hits.append(now)


class Handler(BaseHTTPRequestHandler):
    server_version = 'ResearchPortal/1.0'
    def setup(self):
        super().setup()
        self.connection.settimeout(20)

    def headers_common(self, model_worker=False):
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('Referrer-Policy', 'strict-origin-when-cross-origin')
        self.send_header('X-Frame-Options', 'DENY')
        if model_worker:
            self.send_header('Content-Security-Policy',
                "default-src 'none'; script-src https://cdn.jsdelivr.net 'wasm-unsafe-eval'; "
                "connect-src https://cdn.jsdelivr.net https://huggingface.co https://*.huggingface.co https://*.hf.co; worker-src 'none'")
        else:
            self.send_header('Content-Security-Policy', "default-src 'self'; script-src 'self' https://unpkg.com; style-src 'self' 'unsafe-inline' https://unpkg.com https://fonts.googleapis.com; img-src 'self' https: data: blob:; connect-src 'self' https://raw.githubusercontent.com https://collectionapi.metmuseum.org; font-src 'self' https://fonts.gstatic.com; worker-src 'self' https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2/dist/transformers.min.js; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'")
        if self.server.secure:
            self.send_header('Strict-Transport-Security', 'max-age=31536000')

    def json_response(self, status, obj, cookie=None):
        payload = json.dumps(obj, ensure_ascii=False).encode('utf-8')
        self.send_response(status)
        self.headers_common()
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Length', str(len(payload)))
        if cookie is not None:
            value, age = cookie
            self.send_header('Set-Cookie', f'ss_session={value}; Path=/; HttpOnly; SameSite=Strict; Max-Age={age}' + ('; Secure' if self.server.secure else ''))
        self.end_headers()
        if self.command != 'HEAD':
            self.wfile.write(payload)

    def body(self):
        if self.headers.get('X-Research-Client') != '1':
            raise ApiError(403, 'Missing same-origin request header.')
        origin = self.headers.get('Origin')
        if origin and origin != self.server.origin:
            raise ApiError(403, 'Cross-origin request rejected.')
        if self.headers.get('Sec-Fetch-Site') == 'cross-site':
            raise ApiError(403, 'Cross-site request rejected.')
        if self.headers.get('Transfer-Encoding'):
            raise ApiError(400, 'Transfer encoding is not supported.')
        try:
            n = int(self.headers.get('Content-Length', '0'))
        except ValueError:
            raise ApiError(400, 'Invalid length.')
        if n < 0 or n > MAX_BODY:
            raise ApiError(413, 'Request too large.')
        if not n and self.command == 'DELETE':
            return {}
        if self.headers.get_content_type() != 'application/json':
            raise ApiError(415, 'JSON required.')
        try:
            data = json.loads(self.rfile.read(n))
        except (ValueError, UnicodeDecodeError):
            raise ApiError(400, 'Invalid JSON.')
        if not isinstance(data, dict):
            raise ApiError(400, 'JSON object required.')
        return data

    def session_token(self):
        try:
            c = SimpleCookie(self.headers.get('Cookie', ''))
            token = c['ss_session'].value if 'ss_session' in c else ''
            return token if re.fullmatch(r'[A-Za-z0-9_-]{43}', token) else ''
        except Exception:
            return ''

    def user(self, con):
        token = self.session_token()
        if not token:
            return None
        return con.execute('SELECT u.id,u.username,u.admin FROM users u JOIN sessions s ON s.user_id=u.id WHERE s.token=? AND s.expires>?', (digest(token), int(time.time()))).fetchone()

    def new_session(self, con, uid):
        now = int(time.time())
        con.execute('DELETE FROM sessions WHERE expires<=?', (now,))
        old = self.session_token()
        if old:
            con.execute('DELETE FROM sessions WHERE token=?', (digest(old),))
        token = secrets.token_urlsafe(32)
        con.execute('INSERT INTO sessions(token,user_id,expires) VALUES(?,?,?)', (digest(token), uid, now+SESSION_AGE))
        return token, SESSION_AGE

    def record(self, body, required=False):
        record = field(body, 'record', 100, required)
        if record and not re.fullmatch(r'[a-z0-9-]+', record):
            raise ApiError(400, 'Invalid record identifier.')
        if record:
            with (self.server.root/'data'/'archive.json').open(encoding='utf-8') as f:
                ar = json.load(f)
            if record not in {r['id'] for r in ar['encyclopedia']}:
                raise ApiError(400, 'Unknown archaeological record.')
        return record

    def note_values(self, body):
        shared = body.get('shared', False)
        if not isinstance(shared, bool):
            raise ApiError(400, 'Invalid visibility.')
        return field(body,'title',150), field(body,'body',10000), self.record(body), int(shared)

    def dispatch_api(self, route):
        method = self.command
        body = self.body() if method in ('POST','PATCH','DELETE') else {}
        with db_connect(self.server.db) as con:
            user = self.user(con)
            if route == 'session' and method == 'GET':
                return 200, {'user': {'username':user['username'],'admin':bool(user['admin'])} if user else None}, None
            if route in ('register','login') and method == 'POST':
                self.server.rate_limit(self.client_address[0])
                username,password = credentials(body)
                if not self.server.auth_slots.acquire(blocking=False):
                    raise ApiError(429, 'Authentication is busy. Try again.')
                try:
                    if route == 'register':
                        if not self.server.registration:
                            raise ApiError(403, 'Registration is disabled.')
                        uid = add_user(con,username,password)
                    else:
                        row = con.execute('SELECT * FROM users WHERE username=?', (username,)).fetchone()
                        salt = row['salt'] if row else '0'*32
                        expected = row['password_hash'] if row else '0'*64
                        if not hmac.compare_digest(password_hash(password,salt),expected) or row is None:
                            raise ApiError(401, 'Invalid username or password.')
                        uid = row['id']
                    cookie = self.new_session(con,uid)
                finally:
                    self.server.auth_slots.release()
                return 200, {'ok':True}, cookie
            if route == 'logout' and method == 'POST':
                token=self.session_token()
                if token:
                    con.execute('DELETE FROM sessions WHERE token=?',(digest(token),))
                return 200, {'ok':True}, ('',0)
            if user is None:
                raise ApiError(401, 'Sign in to continue.')
            uid = user['id']
            if route == 'notes' and method == 'GET':
                rows=con.execute('SELECT n.id,n.title,n.body,n.record,n.shared,n.created,n.updated,u.username,(n.user_id=?) AS owner FROM notes n JOIN users u ON n.user_id=u.id WHERE n.user_id=? OR n.shared=1 ORDER BY n.updated DESC LIMIT 500',(uid,uid)).fetchall()
                return 200, {'notes':[dict(r) for r in rows]},None
            if route == 'notes' and method == 'POST':
                if con.execute('SELECT COUNT(*) FROM notes WHERE user_id=?',(uid,)).fetchone()[0]>=500:
                    raise ApiError(409,'Notebook quota reached.')
                values=self.note_values(body)
                now=int(time.time())
                n=con.execute('INSERT INTO notes(user_id,title,body,record,shared,created,updated) VALUES(?,?,?,?,?,?,?)',(uid,*values,now,now)).lastrowid
                return 201, {'id':n}, None
            m=re.fullmatch(r'notes/([1-9][0-9]{0,14})',route)
            if m and method in ('PATCH','DELETE'):
                nid=int(m[1])
                if not con.execute('SELECT 1 FROM notes WHERE id=? AND user_id=?',(nid,uid)).fetchone():
                    raise ApiError(404,'Note not found.')
                if method=='DELETE':
                    con.execute('DELETE FROM notes WHERE id=? AND user_id=?',(nid,uid))
                else:
                    con.execute('UPDATE notes SET title=?,body=?,record=?,shared=?,updated=? WHERE id=? AND user_id=?',(*self.note_values(body),int(time.time()),nid,uid))
                return 200, {'ok':True},None
            if route=='submissions' and method=='GET':
                rows=con.execute('SELECT s.id,s.record,s.body,s.source,s.status,s.review_note,s.created,s.reviewed,u.username FROM submissions s JOIN users u ON s.user_id=u.id WHERE s.user_id=? OR s.status=\'approved\' OR ?=1 ORDER BY s.created DESC LIMIT 500',(uid,user['admin'])).fetchall()
                return 200, {'submissions':[dict(r) for r in rows]},None
            if route=='submissions' and method=='POST':
                if con.execute('SELECT COUNT(*) FROM submissions WHERE user_id=?',(uid,)).fetchone()[0]>=100:
                    raise ApiError(409,'Submission quota reached.')
                record=self.record(body,True); evidence=field(body,'body',10000); source=field(body,'source',2000)
                if not source_url(source):
                    raise ApiError(400,'Provide an HTTPS source URL.')
                nid=con.execute('INSERT INTO submissions(user_id,record,body,source,created) VALUES(?,?,?,?,?)',(uid,record,evidence,source,int(time.time()))).lastrowid
                return 201, {'id':nid,'status':'pending'},None
            m=re.fullmatch(r'submissions/([1-9][0-9]{0,14})',route)
            if m and method=='PATCH':
                if not user['admin']:
                    raise ApiError(403,'Reviewer permission required.')
                status=body.get('status'); rationale=field(body,'review_note',4000)
                if status not in ('approved','rejected'):
                    raise ApiError(400,'Invalid review status.')
                cur=con.execute('UPDATE submissions SET status=?,review_note=?,reviewer_id=?,reviewed=? WHERE id=? AND status=\'pending\' AND user_id<>?',(status,rationale,uid,int(time.time()),int(m[1]),uid))
                if not cur.rowcount:
                    raise ApiError(409,'Submission unavailable, already reviewed, or your own.')
                return 200, {'ok':True},None
            raise ApiError(404,'Unknown endpoint.')

    def static(self, path):
        if self.command not in ('GET','HEAD'):
            raise ApiError(405,'Method not allowed.')
        p=path.lstrip('/') or 'index.html'
        allowed=p in {'index.html','app.js','data.js','encyclopedia-data.js','corpus.js','research-paper.md','research-paper.pdf'} or p.startswith(('src/','assets/','data/','api/v1/'))
        if not allowed or any(x in ('..','.','') or x.startswith('.') for x in p.split('/')):
            raise ApiError(404,'Not found.')
        file=(self.server.root/p).resolve()
        if not file.is_relative_to(self.server.root) or not file.is_file():
            raise ApiError(404,'Not found.')
        if file.suffix.lower() not in {'.html','.js','.css','.json','.geojson','.csv','.pdf','.md','.png','.jpg','.jpeg','.webp','.svg','.obj','.glb','.gltf','.woff','.woff2'}:
            raise ApiError(404,'Not found.')
        self.send_response(200);self.headers_common(model_worker=p=='src/intelligence-worker.js')
        mime=mimetypes.guess_type(str(file))[0] or 'application/octet-stream'
        if file.suffix=='.geojson':mime='application/geo+json'
        self.send_header('Content-Type',mime)
        self.send_header('Content-Length',str(file.stat().st_size))
        self.send_header('Cache-Control','no-cache')
        self.end_headers()
        if self.command=='GET':
            with file.open('rb') as f:
                while chunk:=f.read(65536):self.wfile.write(chunk)

    def dispatch_intelligence(self):
        if self.command not in ('GET','POST'):
            raise ApiError(405,'Method not allowed.')
        body = self.body() if self.command == 'POST' else None
        with db_connect(self.server.db) as con:
            user=self.user(con)
        if body is None:
            return {'available':bool(self.server.language_model),'signedIn':bool(user)}
        if not self.server.language_model:
            raise ApiError(503,'The local language model is disabled.')
        if user is None:
            raise ApiError(401,'Sign in to draft an answer.')
        question=field(body,'question',500)
        ids=body.get('passageIds')
        if (not isinstance(ids,list) or not 1<=len(ids)<=5
                or any(not isinstance(id,str) or not 1<=len(id)<=120 for id in ids)
                or len(set(ids))!=len(ids)):
            raise ApiError(400,'Select one to five distinct archive passages.')
        if not self.server.draft_slots.acquire(blocking=False):
            raise ApiError(429,'The model is busy. Try again shortly.')
        try:
            self.server.rate_limit(('draft',user['id']),limit=8)
            evidence=public_passages(self.server.root)
            if any(id not in evidence for id in ids):
                raise ApiError(400,'Unknown archive passage.')
            return {'paragraphs':draft_answer(self.server.language_model,question,[evidence[id] for id in ids])}
        except DraftFailure as error:
            raise ApiError(502,str(error)) from error
        finally:
            self.server.draft_slots.release()

    def handle_request(self):
        try:
            path=unquote(urlsplit(self.path).path)
            if path.startswith('/api/collab/'):
                status,data,cookie=self.dispatch_api(path[len('/api/collab/'):])
                self.json_response(status,data,cookie)
            elif path=='/api/intelligence':
                self.json_response(200,self.dispatch_intelligence())
            else:self.static(path)
        except ApiError as e:self.json_response(e.status,{'error':e.message})
        except (BrokenPipeError, ConnectionResetError, TimeoutError):pass
        except Exception:
            self.log_error('Internal request error')
            self.json_response(500,{'error':'Internal server error.'})

    do_GET=do_HEAD=do_POST=do_PATCH=do_DELETE=handle_request


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--host',default='127.0.0.1')
    parser.add_argument('--port',type=int,default=8000)
    parser.add_argument('--db',default=os.environ.get('SS_DB','private-data/research.sqlite3'))
    parser.add_argument('--origin',default=os.environ.get('SS_ORIGIN'))
    parser.add_argument('--closed-registration',action='store_true')
    parser.add_argument('--create-admin')
    args=parser.parse_args()
    if args.create_admin:
        init_db(args.db)
        password=getpass.getpass('Reviewer password (12+ characters): ')
        if password!=getpass.getpass('Confirm password: '):raise SystemExit('Passwords differ.')
        name,pw=credentials({'username':args.create_admin,'password':password})
        with db_connect(args.db) as con:add_user(con,name,pw,True)
        print('Reviewer created.');return
    origin=args.origin or f'http://127.0.0.1:{args.port}'
    u=urlsplit(origin)
    if u.scheme not in ('http','https') or not u.hostname or u.path not in ('','/') or u.query or u.fragment or u.username or u.password:
        raise SystemExit('Origin must be an HTTP(S) origin without a path.')
    if u.scheme=='http' and u.hostname not in ('127.0.0.1','localhost','::1'):
        raise SystemExit('Public collaboration requires HTTPS.')
    server=ResearchServer((args.host,args.port),args.db,origin,registration=not args.closed_registration)
    print('Research server at '+origin,flush=True)
    try:server.serve_forever()
    except KeyboardInterrupt:pass
    finally:server.server_close()

if __name__=='__main__':main()
