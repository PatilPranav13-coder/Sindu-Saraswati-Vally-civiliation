'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const {researchPassages,researchIndex,rankResearch}=require('../src/intelligence.js');
const passages=researchPassages(require('../data/archive.json'),require('../data/evidence-ledger.json'));
const index=researchIndex(passages);

test('research retrieval returns cited archive evidence and handles an empty or unknown question',()=>{
  assert.equal(new Set(passages.map(p=>p.id)).size,passages.length);
  const bath=rankResearch(index,'How did water leave the Great Bath?');
  assert.equal(bath[0].route,'object-great-bath');
  assert.match(bath[0].text,/outlet/i);
  assert.ok(bath[0].sources.some(s=>s.url.startsWith('https://')));
  assert.deepEqual(rankResearch(index,'Could you tell me about it?'),[]);
  assert.deepEqual(rankResearch(index,'Quaternion manifolds'),[]);
});

for(const question of [
  'Do excavations establish that Great Bath Chamber 15 was a changing room?',
  'What evidence did excavators record about the partition and converted water chute in Chamber 15?'
]) {
  test('Chamber 15 retrieves the qualified excavation evidence first: '+question,()=>{
    const [result]=rankResearch(index,question);
    assert.equal(result?.id,'claim:bath-chamber-15');
    assert.equal(result.route,'object-great-bath');
    assert.match(result.text,/partition.*chute/i);
    assert.match(result.limit,/no excavated fixture establishes changing/i);
    assert.match(result.locator,/138–139/);
    assert.equal(result.sources[0].url,'https://archive.org/details/in.ernet.dli.2015.722');
  });
}

test('semantic relevance can retrieve a passage without keyword overlap',()=>{
  const [a,b]=passages;
  const small=researchIndex([a,b]);
  assert.deepEqual(rankResearch(small,'Quaternion manifolds',[.09,.61]),[b]);
  assert.deepEqual(rankResearch(small,'Quaternion manifolds',[.09,.25]),[]);
});
