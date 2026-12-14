import json
import tempfile
import threading
import unittest
from pathlib import Path
from unittest.mock import patch
from urllib.error import HTTPError
from urllib.request import Request, urlopen

from intelligence import DraftFailure, validate_draft, public_passages
from server import ResearchServer


class IntelligenceTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        db=Path(self.tmp.name)/'test.sqlite'
        self.server=ResearchServer(('127.0.0.1',0),db,'http://127.0.0.1')
        self.server.language_model='test-model'
        self.base='http://127.0.0.1:'+str(self.server.server_port)
        self.server.origin=self.base
        self.thread=threading.Thread(target=self.server.serve_forever)
        self.thread.start()

    def tearDown(self):
        self.server.shutdown()
        self.server.server_close()
        self.thread.join()
        self.tmp.cleanup()

    def req(self,path,data=None,cookie=''):
        request=Request(self.base+path,data=json.dumps(data).encode() if data is not None else None,
            headers={'Content-Type':'application/json','X-Research-Client':'1','Origin':self.base,'Cookie':cookie})
        try:
            response=urlopen(request,timeout=4)
        except HTTPError as error:
            response=error
        with response:
            return response.status,json.load(response),response.headers.get('Set-Cookie','').split(';')[0]

    def test_signed_in_draft_receives_canonical_archive_evidence(self):
        payload={'question':'Where did water leave the Great Bath?','passageIds':['object:great-bath:4']}
        self.assertEqual(self.req('/api/intelligence')[1],{'available':True,'signedIn':False})
        self.assertEqual(self.req('/api/intelligence',payload)[0],401)
        _,_,cookie=self.req('/api/collab/register',{'username':'researcher','password':'research-test-password'})
        self.assertEqual(self.req('/api/intelligence',cookie=cookie)[1],{'available':True,'signedIn':True})
        with patch('server.draft_answer',return_value=[{'text':'An outlet carried water away.','citations':[1]}]) as draft:
            bad=dict(payload,passageIds=['claim:invented'])
            self.assertEqual(self.req('/api/intelligence',bad,cookie)[0],400)
            draft.assert_not_called()
            status,data,_=self.req('/api/intelligence',dict(payload,passages=['spoof']),cookie)
            self.assertEqual(status,200)
            self.assertEqual(data['paragraphs'][0]['citations'],[1])
            model,question,passages=draft.call_args.args
            self.assertEqual(model,'test-model')
            self.assertEqual(question,payload['question'])
            self.assertIn('southwest corner',passages[0]['text'])
            self.assertEqual(passages[0]['kind'],'Evidence')

    def test_find_passages_use_canonical_catalogue(self):
        root=Path(__file__).resolve().parents[1]
        passages=public_passages(root)
        for r in json.loads((root/'data'/'archive.json').read_text())['artifacts']:
            passage=passages['artifact:'+r['id']]
            self.assertEqual(passage['title'],r['title'])
            self.assertIn(r['observation'],passage['text'])
            self.assertIn(r['findspot'],passage['text'])

    def test_model_citations_are_validated(self):
        self.assertEqual(validate_draft('{"paragraphs":[]}',1),[])
        good='{"paragraphs":[{"text":"A cited point.","citations":[1,1,2]}]}'
        self.assertEqual(validate_draft(good,3)[0]['citations'],[1,2])
        for citations in ([2],[True],[],['1']):
            with self.assertRaises(DraftFailure):
                validate_draft(json.dumps({'paragraphs':[{'text':'Unsupported','citations':citations}]}),1)
