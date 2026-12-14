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

test('semantic relevance can retrieve a passage without keyword overlap',()=>{
  const [a,b]=passages;
  const small=researchIndex([a,b]);
  assert.deepEqual(rankResearch(small,'Quaternion manifolds',[.09,.61]),[b]);
  assert.deepEqual(rankResearch(small,'Quaternion manifolds',[.09,.25]),[]);
});

test('changing room search preserves the uncertainty and cites the Great Bath plan',()=>{
  const [passage]=rankResearch(index,'Did the Great Bath have changing rooms?');
  assert.equal(passage.route,'object-great-bath');
  assert.match(passage.text,/did not establish.*changing rooms/);
  assert.match(passage.text,/mud-filled cells/);
  assert.ok(passage.sources.some(s=>s.url.endsWith('70897.pdf#page=62')));
});
