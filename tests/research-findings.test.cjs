'use strict';
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');
const test=require('node:test');
const assert=require('node:assert/strict');
const {resolveRoute,findMatches,safeHttps}=require('../src/data-model.js');
const {researchPassages,researchIndex,rankResearch}=require('../src/intelligence.js');
const archive=require('../data/archive.json');
const ledger=require('../data/evidence-ledger.json');
const ids=['BHANDO','DAIRY','LIPIDS','RICE','KHIRSARA','FUELS','POTTERS','KUNAL','ANIMALS','CHOLO','SYNCH','RGR7'];
const studies=new Map(ledger.studyUpdates.map(s=>[s.sourceId,s]));
const ctx=vm.createContext({window:{},document:{querySelector:()=>null},location:{},URLSearchParams});
const run=expression=>vm.runInContext(expression,ctx);
for(const file of ['data','encyclopedia-data','src/data-model','src/review-data','src/review-engine',
  'src/core','src/advanced','src/archive','src/review-ui']){
  vm.runInContext(readFileSync(join(__dirname,'..',file+'.js'),'utf8'),ctx,{filename:file});
}
function render(hash){
  ctx.location.hash=hash;
  assert.equal(resolveRoute(hash,run('titles'),[]).id,'updates');
  return run('updatesPage()');
}

test('each added paper has a unique DOI, accessible citation metadata and two traceable findings',()=>{
  assert.deepEqual(JSON.parse(JSON.stringify(ctx.window.SS_EVIDENCE)),ledger);
  assert.equal(studies.size,ledger.studyUpdates.length);
  assert.equal(new Set(ledger.claims.map(c=>c.id)).size,ledger.claims.length);
  const records=[...archive.sites,...archive.topics,...archive.encyclopedia];
  for(const id of ids){
    const study=studies.get(id),source=ledger.sourceMetadata[id];
    assert.match(source.url,/^https:\/\/doi\.org\/10\.\d{4,9}\//);
    assert.ok(safeHttps(source.fullText)&&source.journal&&source.author);
    assert.deepEqual(archive.sources.filter(r=>r.url===source.url).map(r=>r.id),[id]);
    assert.equal(study.date,String(source.year));
    assert.ok(study.method&&study.finding&&study.limits&&study.theme);
    assert.ok(!study.related||studies.has(study.related));
    assert.equal(new Set(study.claimIds).size,2);
    const topic=archive.topics.find(r=>r.sourceIds.includes(id));
    assert.ok(run('topics("'+topic.section+'")').includes('#updates?paper='+id));
    for(const cid of study.claimIds){
      const claim=ledger.claims.find(c=>c.id===cid);
      assert.equal(claim.sourceId,id);
      assert.equal(claim.sourceUrl,source.fullText);
      assert.equal(claim.publicationYear,source.year);
      assert.ok(claim.section&&claim.qualification&&claim.verification);
      const record=records.find(r=>r.id===claim.recordId);
      assert.ok(record.sourceIds?.includes(id)||record.sources?.some(s=>s.url===source.fullText),cid);
    }
  }
});

test('study pages support filters, direct links and the four previous updates',()=>{
  const all=render('#updates');
  for(const id of [...ids,'GINI','MUT','DRO','PIB']){
    assert.ok(all.includes('#updates?paper='+id));
    const html=render('#updates?paper='+id);
    assert.equal(html.match(/<article /g).length,1);
    assert.match(html,/<details open>/);
    assert.ok(html.includes(run('esc('+JSON.stringify(studies.get(id).limits)+')')));
    assert.ok(html.includes('href="#updates"'));
  }
  const food=render('#updates?theme=food-and-farming');
  assert.match(food,/Bhando Qubo/);
  assert.doesNotMatch(food,/Cholistan/);
  assert.equal(render('#updates?paper=__proto__'),all);
  assert.equal(render('#updates?theme=%3Cscript%3E'),all);
  assert.match(render('#updates?paper=DAIRY'),/href="#updates\?paper=LIPIDS"/);
});

test('charts preserve sample units and separate the two Rakhigarhi campaigns',()=>{
  const crop=studies.get('KHIRSARA').chart,burial=studies.get('RGR7').chart;
  assert.deepEqual(crop.rows.map(r=>r[1]),[14,68,85]);
  assert.equal(crop.unit,'%');
  assert.deepEqual(burial.rows.map(r=>r[1]),[41,5,6,1]);
  assert.equal(burial.rows.reduce((n,r)=>n+r[1],0),burial.maximum);
  assert.equal(burial.maximum,53);
  const html=render('#updates?paper=RGR7');
  assert.match(html,/Cemetery contexts, 2013–16/);
  assert.match(html,/href="#updates\?paper=PIB"/);
  assert.doesNotMatch(render('#updates?paper=PIB'),/<figure/);
  assert.match(render('#updates?paper=KHIRSARA'),/>68%<\/strong>/);
});

test('both searches lead to the cited studies',()=>{
  const index=researchIndex(researchPassages(archive,ledger));
  for(const [query,id] of [['Bhando Qubo pearl millet','BHANDO'],['Rakhigarhi cemetery','RGR7'],
    ['Kotada Bhadli','DAIRY'],['Cholistan','CHOLO'],['Khirsara','KHIRSARA']]){
    const route='updates?paper='+id;
    assert.ok(findMatches(run('SEARCH_INDEX'),query).some(x=>x.route===route),query);
    const result=rankResearch(index,query).find(r=>r.route===route);
    assert.equal(result?.sources[0].url,ledger.sourceMetadata[id].fullText,query);
    assert.ok(result.locator&&result.limit);
  }
});
