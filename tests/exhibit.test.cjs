'use strict';
const {readFileSync,existsSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');
const test=require('node:test');
const assert=require('node:assert/strict');
const {resolveRoute}=require('../src/data-model.js');
const path=file=>join(__dirname,'..',file);
const read=file=>readFileSync(path(file),'utf8');
const ctx=vm.createContext({window:{},document:{querySelector:()=>null},location:{hash:'#home'},URLSearchParams});
const run=expression=>vm.runInContext(expression,ctx);
for(const [,file] of read('index.html').matchAll(/<script src="([^"]+)"><\/script>/g)) {
  if(file!=='app.js')vm.runInContext(read(file),ctx,{filename:file});
}

test('all guide stops resolve to a gallery option, catalogue record and source',()=>{
  const html=run('fieldGuides()');
  const routes=run('titles'),records=run('ENC');
  assert.equal(run('guideStops.flatMap(g=>g[2]).length'),8);
  for(const [,hash] of html.matchAll(/href="(#[^"]+)"/g)){
    assert.notEqual(resolveRoute(hash,routes,records).id,'home',hash);
  }
  for(const [id,kind] of run('guideStops.flatMap(g=>g[2])')){
    ctx.location.hash='#museum3d?model='+kind;
    assert.match(run('museum3dPage()'),new RegExp('value="'+kind+'" selected'));
    const record=records.find(r=>r.id===id);
    assert.ok(record.sources.length&&record.sources[0].url.startsWith('https://'),id);
  }
  for(const hash of ['#museum3d','#museum3d?model=imported','#museum3d?model=__proto__']) {
    ctx.location.hash=hash;
    assert.match(run('museum3dPage()'),/value="bath" selected/);
  }
});

test('local photos cover the catalogue and media register with attributions',()=>{
  const photos=run('localPhotographs'),docs=read('docs/assets.md');
  const objects=run('ENC.flatMap(r=>r.photos)');
  for(const [file,author,license] of [...objects.map(p=>[p.file,p.author,p.license]),...run('D.media.map(m=>m.slice(1,4))')]) {
    const name=photos.get(file);
    assert.ok(name,file);
    const image=readFileSync(path('assets/photos/'+name));
    assert.equal(image.readUInt16BE(0),0xffd8);
    const row=docs.split('\n').find(line=>line.includes('['+file+']'));
    assert.ok(row?.includes(author)&&row.includes(license)&&row.includes(name),file);
  }
});

test('the museum entrance has bundled artwork, fonts and working destinations',()=>{
  const html=run('home()');
  for(const [,href] of html.matchAll(/href="(#[^"]+)"/g)){
    assert.notEqual(resolveRoute(href,run('titles'),run('ENC')).id,'home',href);
  }
  for(const [,asset] of read('src/exhibit.css').matchAll(/url\(\.\.\/([^)]*)\)/g)){
    assert.ok(existsSync(path(asset)),asset);
  }
  assert.doesNotMatch(read('src/styles.css'),/fonts\.googleapis/);
  assert.match(html,/Artist’s view/);
});
