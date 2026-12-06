import json, tempfile, threading, unittest, urllib.request, urllib.error
from pathlib import Path
from server import ResearchServer, db_connect, add_user

class TestAPI(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory(); root=Path(self.tmp.name); (root/'data').mkdir(); (root/'data/archive.json').write_text('{"encyclopedia":[{"id":"great-bath"}]}'); (root/'index.html').write_text('Portal')
        self.db=root/'private.db'; self.s=ResearchServer(('127.0.0.1',0),self.db,'http://127.0.0.1',root=root); self.url='http://127.0.0.1:'+str(self.s.server_port); self.s.origin=self.url
        with db_connect(self.db) as con:add_user(con,'reviewer','reviewer-password',True)
        self.t=threading.Thread(target=self.s.serve_forever,daemon=True);self.t.start()
    def tearDown(self):
        self.s.shutdown();self.s.server_close();self.t.join();self.tmp.cleanup()
    def req(self,path,method='GET',body=None,cookie='',headers=None):
        h={'X-Research-Client':'1','Origin':self.url,'Cookie':cookie};h.update(headers or {}); data=None
        if body is not None:data=json.dumps(body).encode();h['Content-Type']='application/json'
        r=urllib.request.Request(self.url+'/api/collab/'+path,data=data,headers=h,method=method)
        try:res=urllib.request.urlopen(r,timeout=10)
        except urllib.error.HTTPError as e:res=e
        with res:return res.status,json.loads(res.read()),res.headers.get('Set-Cookie','').split(';')[0]
    def signup(self,name):
        s,j,c=self.req('register','POST',{'username':name,'password':'strong-password-123'});self.assertEqual(s,200);self.assertTrue(c);return c
    def test_access_review_and_csrf(self):
        self.assertEqual(self.req('notes')[0],401);a=self.signup('alice');b=self.signup('bob');admin=self.req('login','POST',{'username':'reviewer','password':'reviewer-password'})[2]
        self.assertEqual(self.req('session',cookie=a)[1]['user']['username'],'alice')
        note={'title':'Private','body':'Observation','record':'great-bath','shared':False};nid=self.req('notes','POST',note,a)[1]['id'];self.assertEqual(self.req('notes',cookie=b)[1]['notes'],[]);self.assertEqual(self.req('notes/'+str(nid),'DELETE',cookie=b)[0],404)
        self.assertEqual(self.req('notes/'+str(nid),'PATCH',{**note,'shared':True},a)[0],200);self.assertEqual(len(self.req('notes',cookie=b)[1]['notes']),1)
        self.assertEqual(self.req('notes','POST',note,a,{'Origin':'https://evil.example'})[0],403);self.assertEqual(self.req('notes','POST',{**note,'record':'unknown'},a)[0],400)
        sub=self.req('submissions','POST',{'record':'great-bath','body':'Check report','source':'https://example.org/paper'},a)[1]['id'];self.assertEqual(self.req('submissions',cookie=b)[1]['submissions'],[])
        self.assertEqual(self.req('submissions/'+str(sub),'PATCH',{'status':'approved','review_note':'Checked'},b)[0],403);self.assertEqual(self.req('submissions/'+str(sub),'PATCH',{'status':'approved','review_note':'Checked'},admin)[0],200);self.assertEqual(self.req('submissions',cookie=b)[1]['submissions'][0]['status'],'approved')
        self.assertEqual(self.req('logout','POST',{},a)[0],200);self.assertIsNone(self.req('session',cookie=a)[1]['user'])
        self.assertEqual(self.req('notes','POST',note,b,{'X-Research-Client':''})[0],403)
        self.assertEqual(self.req('notes/'+str(nid),'DELETE',cookie=b)[0],404)
        with self.assertRaises(urllib.error.HTTPError) as e:
            urllib.request.urlopen(self.url+'/private.db')
        self.assertEqual(e.exception.code,404)
    def test_invalid_auth(self):
        self.assertEqual(self.req('register','POST',{'username':'a','password':'short'})[0],400)
        self.assertEqual(self.req('login','POST',{'username':'missing','password':'strong-password'})[0],401)
        self.signup('test');self.assertEqual(self.req('register','POST',{'username':'test','password':'strong-password'})[0],409)
        self.assertEqual(self.req('login','POST',{'username':'test','password':'incorrect-password'})[0],401)

if __name__=='__main__':unittest.main()
