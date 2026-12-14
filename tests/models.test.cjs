'use strict';

const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');
const test=require('node:test');
const assert=require('node:assert/strict');

const scripts=vm.createContext({});
for(const file of ['review-engine.js','water3d.js','architecture.js','museum3d.js']) {
  vm.runInContext(readFileSync(join(__dirname,'../src',file),'utf8'),scripts,{filename:file});
}
const run=expression=>vm.runInContext(expression,scripts);

test('OBJ accepts comments, continuation lines and relative indices and exports the same geometry',()=>{
  const fixture=[
    'v 0 0 0 # origin '+String.fromCharCode(92),
    'v 1 0 0',
    'v 0 1 0',
    'f -3//1 -2//1 '+String.fromCharCode(92),
    ' -1//1 # triangle'
  ].join('\r\n');
  const mesh=run('parseOBJ('+JSON.stringify(fixture)+')');
  assert.deepEqual(Array.from(mesh.faces[0]),[0,1,2]);
  assert.match(run('encodeOBJ(parseOBJ('+JSON.stringify(fixture)+'),"Example")'),/\nf 1 2 3\n$/);
  assert.throws(()=>run('parseOBJ("v 0 0 0\\nf 0 2 3")'),/Invalid face index/);
  assert.throws(()=>run('parseOBJ("v 0 0 0\\nf 1 2 3")'),/Face references missing vertex/);
});

test('extreme OBJ coordinates and unused vertices do not break camera fitting',()=>{
  const preview=run('prepareMesh(parseOBJ("v -1e308 0 0\\nv 1e308 0 0\\nv 0 1e308 0\\nf 1 2 3"))');
  assert.ok(preview.vertices.flat().every(Number.isFinite));
  const triangle=run('prepareMesh(parseOBJ("v 0 0 0\\nv 1 0 0\\nv 0 1 0\\nv 1e308 0 0\\nf 1 2 3"))');
  assert.ok(triangle.vertices[1][0]-triangle.vertices[0][0]>.5);
});

test('ceramic vessel and bead exports use closed faces with consistent winding',()=>{
  for(const kind of ['jar','bead']) {
    const {faces}=run('modelMesh('+JSON.stringify(kind)+')');
    const edges=new Map();
    for(const face of faces) {
      assert.equal(new Set(face).size,face.length);
      for(let i=0;i<face.length;i++) {
        const a=face[i], b=face[(i+1)%face.length];
        const key=a<b?a+','+b:b+','+a;
        const edge=edges.get(key)||{count:0,direction:0};
        edge.count++;
        edge.direction+=a<b?1:-1;
        edges.set(key,edge);
      }
    }
    assert.ok([...edges.values()].every(edge=>edge.count===2 && edge.direction===0),kind);
  }
});

test('intersecting faces can swap depth within a row in either draw order',()=>{
  const rasterize=run('drawMeshPolygon');
  const flat=[[0,0,0],[4,0,0],[4,4,0],[0,4,0]];
  const slope=[[0,4,-1],[4,4,1],[4,0,1],[0,0,-1]];
  const layers=[
    {points:flat,color:[200,100,0]},
    {points:slope,color:[0,100,200]}
  ];
  for(const order of [layers,[...layers].reverse()]) {
    const image={width:4,height:4,data:new Uint8ClampedArray(64)};
    const depth=new Float32Array(16).fill(-Infinity);
    for(const {points,color} of order)rasterize(image,depth,points,color);
    assert.deepEqual(Array.from(image.data.slice(0,4)),[200,100,0,255]);
    assert.deepEqual(Array.from(image.data.slice(12,16)),[0,100,200,255]);
  }
});

test('concave faces leave openings clear in either winding direction',()=>{
  const rasterize=run('drawMeshPolygon');
  const outline=[[0,0,0],[8,0,0],[8,8,0],[6,8,0],[6,2,0],[2,2,0],[2,8,0],[0,8,0]];
  for(const points of [outline,[...outline].reverse()]) {
    const image={width:8,height:8,data:new Uint8ClampedArray(256)};
    const depth=new Float32Array(64).fill(-Infinity);
    rasterize(image,depth,points,[200,100,0]);
    const alpha=(x,y)=>image.data[(y*8+x)*4+3];
    assert.deepEqual([alpha(0,4),alpha(4,4),alpha(7,4),alpha(4,0)],[255,0,255,255]);
  }
});

test('directional shadow falls on a receiver without darkening unoccluded pixels',()=>{
  const prepare=run('prepareMesh');
  const sampleShadow=run('sampleMeshShadow');
  const vertices=[
    [-1,-1,0],[1,-1,0],[1,1,0],[-1,1,0],
    [-.3,-.3,.55],[.3,-.3,.55],[.3,.3,.55],[-.3,.3,.55]
  ];
  const mesh=prepare({vertices,faces:[[0,1,2,3],[4,5,6,7]]});
  const sample=sampleShadow(mesh.shadowMap,[[1,0,0],[0,1,0],[0,0,1]],50,50,100,100);
  const z=mesh.vertices[0][2];
  const worldToPixel=(coordinate,axis)=>49.5+(mesh.vertices[0][axis]+
    (mesh.vertices[2][axis]-mesh.vertices[0][axis])*(coordinate+1)/2)*100;
  const slope=run("meshShadowSlope([0,0,1],studioLight[2])");
  const value=(x,y)=>sample(worldToPixel(x,0),worldToPixel(y,1),z,...slope);
  assert.equal(value(.47,-.48),0);
  assert.equal(value(.75,.55),1);
});

test('two touch contacts zoom without rotating and the remaining contact resumes dragging',()=>{
  const bind=run('bindModelPointer');
  const canvas={setPointerCapture(){}}, drags=[], pinches=[];
  bind(canvas,(x,y)=>drags.push([x,y]),factor=>pinches.push(factor));
  const touch=(pointerId,clientX)=>({pointerId,clientX,clientY:0,button:0,pointerType:'touch'});
  canvas.onpointerdown(touch(1,0));
  canvas.onpointerdown(touch(2,10));
  canvas.onpointermove(touch(2,20));
  canvas.onpointercancel(touch(2,20));
  canvas.onpointermove(touch(1,3));
  assert.deepEqual(pinches,[2]);
  assert.deepEqual(drags,[[3,0]]);
});

test('gravity drops the model to the floor and successive bounces lose height',()=>{
  const sample=run('sampleArtifactMotion');
  const material=run('artifactMotion.bead');
  const contact=Math.sqrt(.76/2.3);
  const rebound=2.3*contact*material.rebound;
  assert.ok(sample('drop',0,material).z>sample('drop',contact/2,material).z);
  assert.ok(Math.abs(sample('drop',contact,material).z)<1e-10);
  const first=sample('drop',contact+rebound/2.3,material).z;
  const next=sample('drop',contact+(2+material.rebound)*rebound/2.3,material).z;
  assert.ok(first>next && next>0);
  assert.equal(sample('drop',4,material).z,0);
  assert.equal(sample('drop',4,material).done,true);
});

test('friction reduces slide speed and holds the model at its resting position',()=>{
  const sample=run('sampleArtifactMotion');
  const material=run('artifactMotion.weight');
  const positions=[0,.25,.5,.75,1,2].map(time=>sample('slide',time,material));
  assert.ok(positions.every(p=>p.z===0));
  assert.ok(positions[1].x-positions[0].x>positions[3].x-positions[2].x);
  assert.equal(positions[4].x,positions[5].x);
  assert.equal(positions[5].done,true);
});

test('only Great Bath and reservoir basin tops are interactive water faces',()=>{
  const bath=run("prepareMesh(modelMesh('bath'))");
  const reservoir=run("prepareMesh(modelMesh('reservoir'))");
  assert.equal(bath.pools.length,1);
  assert.equal(reservoir.pools.length,2);
  assert.ok(reservoir.pools[0].right<reservoir.pools[1].left);
  assert.ok(bath.pools[0].left<bath.pools[0].right);
  assert.equal(run("prepareMesh(modelMesh('dock')).pools.length"),0);
});

test('nearer geometry covers water and prevents picking that pixel',()=>{
  const rasterize=run('drawMeshPolygon');
  const makePoint=run('waterPoint');
  const width=6,height=6;
  const depth=new Float32Array(width*height).fill(-Infinity);
  const owners=new Uint8Array(width*height);
  const data=new Uint8ClampedArray(width*height*4);
  const image={width,height,data};
  const plane=z=>[[0,0,z],[4,0,z],[4,4,z],[0,4,z]];
  const wall=[[0,0,1],[2,0,1],[2,4,1],[0,4,1]];
  rasterize(image,depth,wall,[90,70,50],{owners,pool:0});
  rasterize(image,depth,plane(0),[40,100,130],{owners,pool:2});
  const surface={width,height,depth,owners,modelX:x=>x,modelY:(x,y)=>y};
  assert.equal(makePoint(surface,0,2),null);
  assert.equal(makePoint(surface,5,2),null);
  assert.equal(makePoint(surface,3,2).pool,2);
});

test('a wave travels outwards and has lower amplitude after damping',()=>{
  const sources=run('waterWaveSources'), slope=run('waterWaveSlope');
  const pool={left:-.5,front:-.5,right:.5,back:.5};
  assert.equal(slope(sources({x:0,y:0},pool,.1),.2,0),0);
  assert.ok(Math.abs(slope(sources({x:0,y:0},pool,.5),.285,0))>.05);
  assert.ok(sources({x:0,y:0},pool,1.5)[0].strength<sources({x:0,y:0},pool,.5)[0].strength);
});

test('Great Bath has a 12 by 7 metre schematic interior and mirrored staircase geometry',()=>{
  const boxes=run("modelFor('bath')");
  const pool=boxes.find(box=>box.pool);
  const stairs=boxes.filter(box=>box.material==='brick' && box.w===.43);
  assert.deepEqual([pool.w,pool.d],[12,7]);
  assert.equal(stairs.length,14);
  for(let i=0;i<stairs.length;i+=2) {
    const [left,right]=stairs.slice(i,i+2);
    assert.ok(Math.abs(left.x+right.x+left.w-13)<1e-10);
    assert.equal(left.h,right.h);
  }
  assert.ok(stairs[0].h>stairs.at(-1).h);
});

test('masonry joints alternate by course and use a fixed color per block',()=>{
  const tone=run('masonryTone'), brick=run('masonryFinishes.brick');
  assert.ok(tone(0,.1,brick,.01)>tone(.23,.1,brick,.01));
  assert.ok(tone(.23,.3,brick,.01)>tone(0,.3,brick,.01));
  assert.equal(tone(.16,.1,brick,.01),tone(.17,.11,brick,.01));
});

test('east foundation cells sit below the walk and appear in the cutaway',()=>{
  const court=run("modelFor('bath')"), cut=run("modelFor('bath',{view:'foundations'})");
  const paving=court.find(b=>b.y===8 && b.material==='paver' && b.d>1);
  assert.ok(paving);
  assert.ok(!cut.some(b=>b.y===8 && b.material==='paver' && b.d>1));
  const beneath=boxes=>boxes.filter(b=>b.y===paving.y && b.d===paving.d && b.z===0);
  const cells=beneath(cut).sort((a,b)=>a.x-b.x);
  assert.equal(cells.length,11); // Two ends, four intermediate walls, five fills.
  assert.ok(beneath(court).every(b=>Math.abs(b.h-paving.z)<1e-9));
  let x=paving.x;
  for(const [i,b] of cells.entries()) {
    assert.ok(Math.abs(b.x-x)<1e-9);
    assert.ok(i%2?b.h<paving.z:b.material==='brick' && b.h===paving.z);
    x+=b.w;
  }
  assert.ok(Math.abs(x-paving.x-paving.w)<1e-9);
  assert.equal(cut.filter(b=>b.pool).length,1);
  assert.ok(!cut.some(b=>b.well));
});

test('the east range keeps the well clear of walls and separate from interactive water',()=>{
  const boxes=run("modelFor('bath',{view:'east'})");
  const rings=boxes.filter(b=>b.well).map(b=>b.well);
  assert.equal(rings.length,2);
  const [[cx,cy,z,inner,outer],shaft]=rings;
  assert.deepEqual(Array.from(shaft.slice(0,3)),[cx,cy,z]);
  assert.ok(shaft[6] && shaft[4]<inner);
  for(const wall of boxes.filter(b=>b.z>=z)) {
    const distance=Math.hypot(Math.max(wall.x-cx,0,cx-wall.x-wall.w),Math.max(wall.y-cy,0,cy-wall.y-wall.d));
    assert.ok(distance>outer);
  }
  const mesh=run("prepareMesh(modelMesh('bath',{view:'east'}))");
  assert.deepEqual(Array.from(mesh.labels,l=>l.text),['13','14','15','16']);
  assert.ok(mesh.labels.every(l=>l.point.every(Number.isFinite)));
  assert.equal(mesh.pools.length,0);
  const context=run('greatBathContext()');
  assert.match(context,/70897\.pdf#page=62/);
  assert.match(context,/p\. 142/);
  assert.doesNotMatch(context,/Possible changing room/);
});

test('the jar has 98 actual passages through one continuous, manifold shell',()=>{
  const {vertices,faces}=run('piercedVessel()');
  const edges=new Map();
  for(const face of faces) {
    assert.equal(new Set(face).size,face.length);
    for(const [index,start] of face.entries()) {
      const end=face[(index+1)%face.length],key=[Math.min(start,end),Math.max(start,end)].join('-');
      const pair=edges.get(key)||[];
      pair.push(Math.sign(start-end));
      edges.set(key,pair);
    }
  }
  assert.ok([...edges.values()].every(pair=>pair.length===2 && pair[0]===-pair[1]));
  // Euler characteristic of a closed, connected, orientable mesh with 98 handles.
  assert.equal(vertices.length-edges.size+faces.length,2-2*98);
  assert.equal(run("parseOBJ(encodeOBJ(piercedVessel(),'Vessel')).faces.length"),faces.length);
});

test('all gallery models have finite geometry and nondegenerate faces',()=>{
  for(const key of ['house','well','drain','brick','bath','reservoir','dock','gate','storage',
    'city-harappa','city-dholavira','city-mohenjo','weight','jar','seal','perforated','bead']) {
    const model=run('prepareMesh(modelMesh('+JSON.stringify(key)+'))');
    assert.ok(model.vertices.flat().every(Number.isFinite),key);
    assert.ok(model.normals.every(n=>Math.hypot(...n)>.99),key);
  }
});

test('drain covers lift clear, slide and return to street level without moving the bed',()=>{
  const closed=run("modelFor('drain',{opened:0})");
  const opening=run("modelFor('drain',{opened:.125})");
  const open=run("modelFor('drain',{opened:1})");
  const slabs=arr=>arr.filter(b=>b.d===1.18);
  assert.equal(slabs(closed).length,12);
  assert.ok(slabs(opening)[0].z>slabs(closed)[0].z);
  assert.equal(slabs(opening)[11].z,slabs(closed)[11].z);
  assert.ok(slabs(open).every(b=>b.y>4.1 && Math.abs(b.z-1.06)<1e-6));
  const bed=arr=>arr.filter(b=>b.material==='edge-brick');
  assert.deepEqual(bed(closed),bed(open));
  assert.ok(bed(open).every((b,i,blocks)=>!i||b.h<blocks[i-1].h));
});

test('water height stays within the coping and does not change staircase geometry',()=>{
  for(const kind of ['bath','reservoir']){
    const parts=level=>run('modelFor('+JSON.stringify(kind)+',{level:'+level+'})');
    const low=parts(.05),high=parts(1);
    assert.deepEqual(low.filter(b=>!b.pool),high.filter(b=>!b.pool));
    for(const [i,b] of high.entries())if(b.pool){
      assert.ok(low[i].h>0 && b.h>low[i].h && b.h<=b.clearance);
    }
  }
  assert.equal(run("modelFor('bath',{view:'east',level:.5}).some(b=>b.pool)"),false);
});

test('teaching house includes movable objects without adding them to design-studio plans',()=>{
  const house=run("modelFor('house')");
  assert.equal(house.filter(b=>b.well).length,1);
  assert.equal(house.filter(b=>b.pot).length,6);
  assert.ok(!run("modelFor('house',{w:12,d:10,rooms:4,water:true})").some(b=>b.pot||b.well));
});
