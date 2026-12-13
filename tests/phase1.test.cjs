'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const model=require('../src/data-model.js'),corpus=require('../corpus.js');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const ctx=vm.createContext({window:{}});
for(const f of ['data.js','encyclopedia-data.js'])vm.runInContext(read(f),ctx,{filename:f});
const d=JSON.parse(JSON.stringify(ctx.window.IVC)),e=JSON.parse(JSON.stringify(ctx.window.IVC_ENC));
test('archive references, coordinates, records and photo metadata validate',()=>{const r=model.validateArchive(d,e);assert.deepEqual(r.errors,[]);assert.ok(e.length>=29);assert.ok(d.sites.length>=29)});
test('structured export has not drifted from canonical data',()=>assert.deepEqual(model.normalizeArchive(d,e),JSON.parse(read('data/archive.json'))));
test('research assessments resolve to checked claims in the canonical ledger and its browser export',()=>{
  const ledger=JSON.parse(read('data/evidence-ledger.json'));
  const context=vm.createContext({window:{}});
  vm.runInContext(read('src/review-data.js'),context);
  assert.deepEqual(JSON.parse(JSON.stringify(context.window.SS_EVIDENCE)),ledger);
  const claims=new Map(ledger.claims.map(claim=>[claim.id,claim]));
  const sources=new Set(d.refs.map(ref=>ref[0]));
  assert.equal(claims.size,ledger.claims.length);
  for(const review of ledger.researchAssessments) {
    assert.ok(review.conclusion && review.openQuestion && review.claimIds.length>1,review.id);
    for(const id of review.claimIds) {
      const claim=claims.get(id);
      assert.ok(claim && sources.has(claim.sourceId) && model.safeHttps(claim.sourceUrl),id);
      assert.ok(claim.verification && claim.qualification && (claim.page || claim.section),id);
    }
  }
});
test('unknown references, invalid coordinates and unsafe URLs fail validation',()=>{const bad=structuredClone(d);bad.sites[0][9]='UNKNOWN';bad.sites[0][2]=200;bad.refs[0][3]='javascript:alert(1)';assert.ok(model.validateArchive(bad,e).errors.length>=3)});
test('preferred terminology, original academic terminology and artifact lookup work',()=>{const ix=model.buildSearchIndex(d,e,{home:'Home',about:'Sindhu–Saraswati Civilization'});for(const q of ['Sindhu Saraswati Valley','Indus Valley'])assert.ok(model.findMatches(ix,q).some(r=>r.route==='about'));assert.ok(model.findMatches(ix,'Priest-King').some(r=>r.route==='object-priest-king'));assert.ok(model.findMatches(ix,'Great Bath').some(r=>r.route==='object-great-bath'));assert.deepEqual(model.findMatches(ix,''),[])});
test('route resolution rejects inherited keys and preserves object routes',()=>{assert.equal(model.resolveRoute('#constructor',{home:'Home'},e).id,'home');assert.equal(model.resolveRoute('#object-dancing-girl',{},e).objectRecord.id,'dancing-girl')});
const fixture='id,cisi,site,type,dir.,text\n1,A,X,SEAL,R/L,+740-032-000-031/740-031+\n2,B,Y,POT,L/R,+740-031+\n3,C,Y,POT,L/R,+000+';
test('CSV quotes, malformed quotes and missing headers',()=>{assert.deepEqual(corpus.parseCSV('a,b\n"x,y","a""b"\n'),[['a','b'],['x,y','a"b']]);assert.throws(()=>corpus.parseCSV('"bad'));assert.throws(()=>corpus.parseCorpus(''));assert.throws(()=>corpus.parseCorpus('id,site\n1,X'))});
test('corpus counts known codes, preserves damage gaps and line boundaries',()=>{const a=corpus.aggregate(corpus.parseCorpus(fixture));assert.equal(a.records,3);assert.equal(a.analyzable,2);assert.equal(a.tokens,7);assert.equal(a.unknown,2);assert.equal(a.edges,3);assert.equal(a.distinct,3)});
test('untrusted site and object-class names do not pollute prototypes',()=>{const a=corpus.aggregate([{site:'__proto__',type:'constructor',segments:[['740']]}]);assert.deepEqual(a.sites,[['__proto__',1]]);assert.deepEqual(a.types,[['constructor',1]])});
test('conditional permutation results are deterministic and invalid parameters rejected',()=>{const rows=corpus.parseCorpus(fixture),p=corpus.permutation(rows,'740 031',100,42);assert.equal(p.observed,2);assert.deepEqual(p,corpus.permutation(rows,'740 031',100,42));assert.ok(p.p>=1/101&&p.p<=1);assert.throws(()=>corpus.permutation(rows,'740',NaN,42));assert.throws(()=>corpus.permutation(rows,'000'))});
test('all browser scripts compile, stylesheet exists and original paper PDF is present',()=>{const html=read('index.html');for(const m of html.matchAll(/<script src="([^"]+)"><\/script>/g))new vm.Script(read(m[1]),{filename:m[1]});assert.ok(fs.existsSync(path.join(root,'src/styles.css')));assert.equal(fs.readFileSync(path.join(root,'research-paper.pdf')).subarray(0,8).toString(),'%PDF-1.4');assert.ok(read('research-paper.md').includes('The Indus Civilization as an Archaeological Information System'))});
test('browser module initialization and representative HTML rendering (DOM stub, not a real browser)',()=>{const nodes=new Map();const node=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',value:'',classList:{remove(){},toggle(){return false}},setAttribute(){},addEventListener(){},focus(){},isConnected:true});return nodes.get(id)};const document={querySelector:node,documentElement:{dataset:{}},addEventListener(){}};const w={scrollTo(){},addEventListener(){}};const c=vm.createContext({window:w,document,location:{hash:'#home'},localStorage:{getItem(){return null},setItem(){}},console,innerHeight:800});for(const m of read('index.html').matchAll(/<script src="([^"]+)"><\/script>/g))vm.runInContext(read(m[1]),c,{filename:m[1]});assert.match(node('#app').innerHTML,/Sindhu–Saraswati/);assert.match(vm.runInContext("encRecord(ENC.find(r=>r.id==='great-bath'))",c),/bathWater/);assert.match(vm.runInContext('deepResearch()',c),/research-paper\.pdf/);assert.match(vm.runInContext("search('priest king')",c),/object-priest-king/);assert.match(vm.runInContext('architecture()',c),/id="model"/);assert.match(vm.runInContext('corpusPage()',c),/Load 5,679 source records/)});
