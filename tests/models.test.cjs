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

test('depth testing preserves nearer surfaces regardless of draw order',()=>{
  const rasterize=run('drawMeshTriangle');
  const layers=[
    {depth:.5,color:[0,100,200]},
    {depth:0,color:[200,100,0]}
  ];
  for(const order of [layers,[...layers].reverse()]) {
    const image={width:4,height:4,data:new Uint8ClampedArray(64)};
    const depth=new Float32Array(16).fill(-Infinity);
    for(const layer of order) {
      const z=layer.depth;
      rasterize(image,depth,[0,0,z],[4,0,z],[0,4,z],layer.color);
    }
    assert.deepEqual(Array.from(image.data.slice(0,4)),[0,100,200,255]);
  }
});
