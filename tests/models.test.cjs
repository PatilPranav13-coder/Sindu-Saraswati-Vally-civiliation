'use strict';

const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');
const test=require('node:test');
const assert=require('node:assert/strict');

const scripts=vm.createContext({});
for(const file of ['review-engine.js','architecture.js','museum3d.js']) {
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
