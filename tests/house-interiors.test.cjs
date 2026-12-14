'use strict';

const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');
const test=require('node:test');
const assert=require('node:assert/strict');

const scripts=vm.createContext({});
for(const name of ['architecture','museum3d','farmana-houses','harappa-modern-houses','mohenjo-houses',
  'early-excavation-houses','house-evidence','house-interiors']) {
  vm.runInContext(readFileSync(join(__dirname,'../src',name+'.js'),'utf8'),scripts,{filename:name+'.js'});
}
const run=expression=>vm.runInContext(expression,scripts);

test('every house has source locators and every modeled object belongs to a documented room',()=>{
  const houses=run('HOUSE_INTERIORS'), sources=run('HOUSE_SOURCES');
  assert.equal(new Set(houses.map(r=>r.id)).size,houses.length);
  assert.ok(houses.length>=20);
  assert.equal(new Set(houses.map(r=>r.site)).size,4);
  for(const house of houses) {
    assert.ok(house.planNote && house.sources.length && house.rooms.length>1,house.id);
    assert.ok(house.sources.every(ref=>sources[ref.id]?.url.startsWith('https://') && ref.locator),house.id);
    assert.equal(new Set(house.rooms.map(r=>r.id)).size,house.rooms.length);
    assert.ok(house.rooms.some(room=>room.objects.length),house.id);
    for(const room of house.rooms) {
      assert.ok(room.evidence && room.use && room.locator,house.id+'/'+room.id);
      assert.ok(!room.source || house.sources.some(ref=>ref.id===room.source));
      const [x,y,w,d]=room.bounds;
      assert.ok(w>0 && d>0);
      for(const object of room.objects) {
        assert.ok(object.label && object.x>=x && object.x<=x+w && object.y>=y && object.y<=y+d,
          house.id+'/'+room.id+' '+object.label);
      }
    }
  }
});

test('all models render finite meshes and can hide illustrative objects',()=>{
  const meshes=run('HOUSE_INTERIORS.map(house=>[interiorMesh(house,house.rooms[0].id,true),interiorMesh(house,house.rooms[0].id,false)])');
  let hidden=0;
  for(const [all,documented] of meshes) {
    assert.ok(all.vertices.flat().every(Number.isFinite));
    assert.ok(all.faces.every(face=>face.every(i=>Number.isInteger(i) && i>=0 && i<all.vertices.length)));
    assert.equal(all.colors.length,all.faces.length);
    hidden+=all.faces.length-documented.faces.length;
  }
  assert.ok(hidden>0);
});

test('House XIII preserves the raised window, adjoining passage and conflicting room numbers',()=>{
  const house=run("MOHENJO_HOUSES.find(h=>h.id==='mohenjo-vs-a-2-xiii')");
  const room=id=>house.rooms.find(r=>r.id===id);
  const court=room('r57'), west=room('r59'), entry=room('r58');
  const [window]=house.windows;
  assert.ok(west.bounds[0]+west.bounds[2]<=window.x);
  assert.ok(court.bounds[0]>=window.x+window.w);
  assert.ok(entry.bounds[1]+entry.bounds[3]<court.bounds[1]);
  assert.match(west.evidence,/Room 58/);
  assert.match(court.use,/Room 59/);
  assert.ok(house.visualReferences.some(r=>r.url.endsWith('48270.pdf#page=11')));
  assert.ok(house.visualReferences.some(r=>r.id===house.detail.reference && r.url.endsWith('48270.pdf#page=88')));

  const fixed=run("interiorMesh")(house,court.id,false);
  const wallFaces=fixed.faces.filter(face=>face.every(i=>Math.abs(fixed.vertices[i][0]-window.x-window.w)<1e-8));
  const covers=(y,z)=>wallFaces.some(face=>{
    const points=face.map(i=>fixed.vertices[i]);
    return points.some(p=>p[1]<y) && points.some(p=>p[1]>y) &&
      points.some(p=>p[2]<z) && points.some(p=>p[2]>z);
  });
  const middle=window.y+window.offset+window.span/2;
  assert.ok(covers(middle,.3)); // Sill
  assert.ok(!covers(middle,1));
  assert.ok(covers(middle,2));
  assert.ok(!covers(window.y+window.d+.5,.3)); // Passage
  const close=run('prepareMesh')(fixed,house.detail);
  assert.ok(close.focus.width>0 && close.focus.center.every(Number.isFinite));
  assert.equal(close.vertices.length,fixed.vertices.length);
});

test('Court 57 keeps the pair of brick-lined hollows when jars are hidden',()=>{
  const court=run("MOHENJO_HOUSES.find(h=>h.id==='mohenjo-vs-a-2-xiii').rooms.find(r=>r.id==='r57')");
  const sockets=court.objects.filter(o=>o.kind==='jar-socket' && !o.illustrative);
  const jars=court.objects.filter(o=>o.kind==='jar' && o.illustrative);
  assert.equal(sockets.length,2);
  assert.equal(jars.length,2);
  for(const {x,y} of sockets)assert.ok(jars.some(j=>j.x===x && j.y===y));
  const excerpt={rooms:[court],walls:[]};
  const fixed=run('interiorMesh')(excerpt,court.id,false);
  assert.ok(fixed.vertices.length>8);
  assert.ok(run('interiorMesh')(excerpt,court.id,true).vertices.length>fixed.vertices.length);
});
