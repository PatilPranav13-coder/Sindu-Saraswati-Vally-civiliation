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
