'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');
const {validateArchive,resolveRoute}=require('../src/data-model.js');
const {researchPassages}=require('../src/intelligence.js');
const read=f=>readFileSync(join(__dirname,'..',f),'utf8');
const ctx=vm.createContext({window:{},document:{querySelector:()=>null},location:{hash:'#artifacts'},URLSearchParams});
const run=s=>vm.runInContext(s,ctx);
for(const [,file] of read('index.html').matchAll(/<script src="([^"]+)"><\/script>/g)){
  if(file!=='app.js')vm.runInContext(read(file),ctx,{filename:file});
}
const archive=run('ARCHIVE'),finds=run('finds');

test('the artifact archive and photo gallery cover the same credited local images',()=>{
  assert.ok(finds.length>=89);
  assert.equal(new Set(finds.map(r=>r.id)).size,finds.length);
  assert.equal(finds.filter(r=>r.id==='dancing-girl').length,1);
  assert.equal(finds.filter(r=>r.photoSource&&!r.photo).length,12);
  const docs=read('docs/finds.md'),gallery=run('gallery()');
  const photos=finds.filter(r=>r.photo);
  assert.ok(photos.length>=74);
  assert.equal(new Set(photos.map(r=>r.photo.path)).size,photos.length);
  for(const {photo:p} of photos){
    assert.equal(readFileSync(join(__dirname,'..',p.path)).readUInt16BE(0),0xffd8);
    assert.ok(gallery.includes(p.path),p.path);
    if(p.path.startsWith('assets/finds/')){
      const row=docs.split('\n').find(line=>line.includes(p.path));
      for(const k of ['author','license','licenseUrl','sourceUrl'])assert.ok(row?.includes(p[k]),p.path+' '+k);
    }
  }
  assert.doesNotMatch(gallery,/data-met=/);
});

test('site and material filters combine, and accession number components stay in order',()=>{
  assert.ok(run('findCategories.every(category=>matchingFinds({category}).length>0)'));
  assert.equal(run("matchingFinds({query:'57.99.7'}).length"),1);
  assert.equal(run("matchingFinds({query:'57.99.7'})[0].photo.path"),'assets/finds/met-324709.jpg');
  assert.equal(run("matchingFinds({category:'Toys & games',query:'wheel',site:'Ropar (Rupnagar), Punjab',photo:true})[0].title"),'Animals on wheels');
  assert.equal(run("matchingFinds({category:'Figures',site:'Mohenjo-daro',material:'Steatite',query:'priest king'})[0].id"),'priest-king');
  assert.ok(run("matchingFinds({query:'bird whistle'}).some(r=>r.photoSource&&!r.photo)"));
  assert.equal(run("matchingFinds({query:'Mound AB',category:'Tools & weights',photo:true}).length"),0);
});

test('every object page resolves from the research index and preserves its findspot and source',()=>{
  const passages=researchPassages(archive,run('EVIDENCE'));
  for(const r of archive.artifacts){
    const p=passages.find(v=>v.id==='artifact:'+r.id);
    assert.ok(p?.text.includes(r.observation),r.name);
    assert.equal(p.sources[0].url,r.sourceUrl);
    ctx.location.hash='#'+p.route;
    assert.equal(resolveRoute(ctx.location.hash,run('titles'),run('ENC')).id,'artifacts');
    assert.equal(run('requestedFind().id'),r.id);
    assert.ok(run('artifacts()').includes(run('esc(requestedFind().findspot)')));
  }
  ctx.location.hash='#artifacts?find=absent';
  assert.match(run('artifacts()'),/id="findFilters"/);
  ctx.location.hash='#artifacts';
  const pk=archive.encyclopedia.find(r=>r.id==='priest-king');
  assert.match(pk.discovery,/Chamber 1, Block 2, Section B/);
  assert.ok(pk.sources.some(s=>s.url.includes('2015.722/page/n398')));
});

test('the archive rejects mismatched, uncredited and unsafe images',()=>{
  const source=structuredClone(run('D'));
  const photo=source.artifactNotes['324709'].photo;
  photo.path='assets/finds/met-324710.jpg';
  photo.license='';
  photo.sourceUrl='http://example.org/no';
  const errors=validateArchive(source,run('ENC')).errors.join(' ');
  assert.match(errors,/museum image mismatch/);
  assert.match(errors,/invalid object photograph/);
});
