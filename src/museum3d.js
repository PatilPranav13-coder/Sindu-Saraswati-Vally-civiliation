'use strict';

function boxMesh(boxes) {
  const vertices=[], faces=[], colors=[], materials=[], waterFaces=[];
  for(const {x,y,z,w,d,h,c,pool,material,well,pot} of boxes) {
    const offset=vertices.length;
    if(pot) {
      const [cx,cy,base,size]=pot;
      const vessel=profileMesh([[0,0],[.26,0],[.44,.24],[.47,.49],[.38,.68],[.20,.79],[.22,.85],
        [.16,.85],[.15,.77],[.32,.64],[.41,.46],[.38,.26],[.22,.07],[0,.07]],{steps:16});
      for(const [u,v,z] of vessel.vertices)vertices.push([cx+u*size,cy+v*size,base+z*size]);
      vessel.faces.forEach((face,i)=>{
        faces.push(face.map(id=>id+offset));
        colors.push(i<96?i>=64&&i<80?'#693c2b':'#bb5835':'#733f2c');
        materials.push(undefined);
      });
      continue;
    }
    if(well) {
      const ring=brickWellMesh(...well);
      vertices.push(...ring.vertices);
      ring.faces.forEach((face,i)=>{
        faces.push(face.map(id=>offset+id));
        colors.push(ring.colors[i]);
        materials.push(undefined);
      });
      continue;
    }
    vertices.push(
      [x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z],
      [x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]
    );
    for(const face of [[0,3,2,1],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]]) {
      faces.push(face.map(i=>offset+i));
      colors.push(c);
      materials.push(material);
    }
    if(pool)waterFaces.push(faces.length-1);
  }
  return {vertices,faces,colors,materials,waterFaces,labels:boxes.flatMap(box=>box.labels||[])};
}

function brickWellMesh(x,y,z,inner,outer,height,shaft=false,courses=4) {
  const bricks=20;
  const arc=2*Math.PI/bricks, rise=height/courses;
  const gap=.025;
  const mortar=profileMesh([
    [outer-gap,0],[outer-gap,height-.014],[inner+gap,height-.014],[inner+gap,0]
  ],{steps:bricks*2,closed:true,color:'#765943'});
  const vertices=mortar.vertices.map(([u,v,w])=>[x+u,y+v,z+w]);
  const {faces,colors}=mortar;
  if(shaft) {
    // Show the shadowed shaft below the cutaway brickwork.
    const opening=Array.from({length:bricks},(_,i)=>vertices.push([
      x+(inner+gap)*Math.cos(i*arc),y+(inner+gap)*Math.sin(i*arc),z+.008
    ])-1);
    faces.push(opening);
    colors.push('#44382e');
  }
  const shades=['#a77b5a','#a2795d','#9a7157','#b28867'];
  for(let row=0;row<courses;row++)for(let i=0;i<bricks;i++) {
    const start=(i+row/2)*arc+.009, end=start+arc-.018;
    const offset=vertices.length, bottom=z+row*rise;
    for(const level of [bottom,bottom+rise-.009]) {
      for(const [radius,angle] of [[inner,start],[outer,start],[outer,end],[inner,end]]) {
        vertices.push([x+radius*Math.cos(angle),y+radius*Math.sin(angle),level]);
      }
    }
    for(const face of [[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]]) {
      faces.push(face.map(index=>offset+index));
      colors.push(shades[(i*i+3*i+row*5+(i%3))%shades.length]);
    }
  }
  return {vertices,faces,colors};
}

function profileMesh(profile,{closed=false,steps=64,color,finish,paintThrough}={}) {
  const vertices=[], faces=[];
  const rings=profile.map(([radius,z])=>{
    const count=radius===0?1:steps;
    return Array.from({length:count},(_,i)=>{
      const angle=2*Math.PI*i/steps;
      return vertices.push([radius*Math.cos(angle),radius*Math.sin(angle),z])-1;
    });
  });
  for(let j=0;j<(closed?rings.length:rings.length-1);j++) {
    const a=rings[j], b=rings[(j+1)%rings.length];
    for(let i=0;i<steps;i++) {
      const k=(i+1)%steps;
      if(a.length===1)faces.push([a[0],b[k],b[i]]);
      else if(b.length===1)faces.push([a[i],a[k],b[0]]);
      else faces.push([a[i],a[k],b[k],b[i]]);
    }
  }
  return {vertices,faces,colors:faces.map(()=>color),materials:finish?faces.map((_,i)=>paintThrough!=null&&i>=paintThrough*steps?'terracotta':finish):undefined,smooth:true};
}

// A hollow cylinder tiled in the unrolled (angle, height) plane. Each
// rectangular patch has twelve edges around one pierced opening. Adjacent
// patches share vertex IDs, including the seam where the angle wraps.
function piercedVessel() {
  const vertices=[],faces=[],colors=[],materials=[],ids=new Map();
  const columns=14, rows=7, step=2*Math.PI/columns, rise=.143;
  const foot=.105, shoulder=foot+rows*rise, outer=.428, inner=.385;
  function vertex(angle,z,radius) {
    const point=[radius*Math.cos(angle),radius*Math.sin(angle),z];
    const key=point.map(x=>Math.round(x*1e7)).join(',');
    if(!ids.has(key))ids.set(key,vertices.push(point)-1);
    return ids.get(key);
  }
  function face(indices,color) {
    faces.push(indices);colors.push(color);materials.push('terracotta');
  }
  const boundary=[[0,0],[1,0],[2,0],[3,0],[3,1],[3,2],[3,3],[2,3],[1,3],[0,3],[0,2],[0,1]];
  for(let j=0;j<rows;j++)for(let i=0;i<columns;i++) {
    const patch=r=>boundary.map(([u,v])=>vertex((i+u/3)*step,foot+(j+v/3)*rise,r));
    const hole=r=>boundary.map((_,k)=>{
      const a=k*Math.PI/6-3*Math.PI/4;
      return vertex((i+.5)*step+.090*Math.cos(a),foot+(j+.5)*rise+.039*Math.sin(a),r);
    });
    const front=patch(outer),back=patch(inner),lip=hole(outer),bore=hole(inner);
    for(let k=0;k<12;k++) {
      const n=(k+1)%12;
      face([front[k],front[n],lip[n],lip[k]],'#cd784d');
      face([back[n],back[k],bore[k],bore[n]],'#955137');
      face([lip[k],lip[n],bore[n],bore[k]],'#84402b');
    }
  }
  // Close the base and roll the rim back into the inner wall.
  function turn(profile) {
    for(let i=0;i<columns*3;i++) {
      const ring=(j,k)=>vertex(k*step/3,profile[j][1],profile[j][0]);
      for(let j=0;j<profile.length-1;j++) {
        const quad=[ring(j,i),ring(j,i+1),ring(j+1,i+1),ring(j+1,i)];
        face([...new Set(quad)],'#bf7048');
      }
    }
  }
  turn([[0,0],[.365,0],[.402,.032],[outer,foot]]);
  turn([[inner,foot],[.35,.071],[0,.071]]);
  turn([[outer,shoulder],[.423,shoulder+.052],[.455,shoulder+.066],[.463,shoulder+.105],
    [.452,shoulder+.122],[.395,shoulder+.122],[.38,shoulder+.10],[inner,shoulder]]);
  return {vertices,faces,colors,materials};
}

function dressedStone(height,color) {
  const vertices=[], faces=[];
  for(const [r,z] of [[.474,0],[.5,.026],[.5,height-.026],[.474,height]]) {
    const t=r-.036;
    for(const [x,y] of [[-t,-r],[t,-r],[r,-t],[r,t],[t,r],[-t,r],[-r,t],[-r,-t]])vertices.push([x,y,z]);
  }
  faces.push([7,6,5,4,3,2,1,0]);
  for(let k=0;k<24;k++){
    const next=k%8===7?k-7:k+1;
    faces.push([k,next,next+8,k+8]);
  }
  faces.push([24,25,26,27,28,29,30,31]);
  return {vertices,faces,colors:faces.map(()=>color),materials:faces.map(()=>'chert')};
}

function sealBlank() {
  const mesh=dressedStone(.19,'#d5bd90');
  // The horizontal bore goes all the way through the raised boss.
  const boss=profileMesh([[.068,-.115],[.153,-.115],[.19,-.085],[.19,.085],[.153,.115],[.068,.115]],
    {closed:true,steps:32,color:'#ccb98e'});
  const offset=mesh.vertices.length;
  for(const [x,y,z] of boss.vertices)mesh.vertices.push([x,-z,.305+y]);
  for(const face of boss.faces){
    mesh.faces.push(face.map(i=>i+offset));
    mesh.colors.push('#d6bc8e');
    mesh.materials.push('chert');
  }
  return mesh;
}

function modelMesh(kind,config) {
  switch(kind) {
    case 'weight':return dressedStone(1,'#858073');
    case 'seal':return sealBlank();
    case 'perforated':return piercedVessel();
    case 'jar': return profileMesh([
      [0,0],[.32,0],[.36,.035],[.44,.12],[.5,.23],[.55,.36],[.58,.5],[.57,.62],
      [.52,.76],[.44,.87],[.34,.97],[.29,1.035],[.30,1.06],[.33,1.075],[.33,1.095],
      [.28,1.095],[.245,1.06],[.24,1.02],[.29,.93],[.39,.83],[.47,.72],[.52,.59],
      [.53,.5],[.50,.37],[.45,.24],[.39,.13],[.30,.06],[0,.06]
    ],{color:'#cb7249',finish:'painted',paintThrough:14});
    case 'bead': return profileMesh([
      [.12,0],[.16,.025],[.20,.075],[.25,.17],[.28,.32],[.29,.48],[.27,.64],
      [.23,.75],[.18,.83],[.12,.88],[.1,.88],[.1,0]
    ],{closed:true,color:'#b25234',finish:'carnelian'});
    default: return boxMesh(modelFor(kind,config));
  }
}

const OBJ_SIZE_LIMIT=5_000_000;
function parseOBJ(text) {
  if(text.length>OBJ_SIZE_LIMIT)throw Error('OBJ limit: 5 MB');
  const vertices=[], faces=[];
  for(const line of text.replace(/#[^\r\n]*/g,'').replace(/\\[ \t]*(?:\r\n|\r|\n)/g,' ').split(/\r\n|\r|\n/)) {
    const record=line.trim();
    if(!record)continue;
    const [type,...fields]=record.split(/\s+/);
    if(type==='v') {
      const vertex=fields.slice(0,3).map(Number);
      if(vertex.length!==3 || !vertex.every(Number.isFinite))throw Error('Invalid vertex');
      if(vertices.length>=60_000)throw Error('Vertex limit: 60,000');
      vertices.push(vertex);
    } else if(type==='f') {
      if(faces.length>=60_000)throw Error('Face limit: 60,000');
      const indices=fields.map(field=>{
        if(!/^[+-]?\d+(?:\/[+-]?\d+|\/\/[+-]?\d+|\/[+-]?\d+\/[+-]?\d+)?$/.test(field)) {
          throw Error('Invalid face index');
        }
        const index=Number(field.split('/')[0]);
        if(!Number.isSafeInteger(index) || index===0)throw Error('Invalid face index');
        if(index<0 && vertices.length+index<0)throw Error('Face references missing vertex');
        return index>0?index-1:vertices.length+index;
      });
      if(indices.length<3 || new Set(indices).size!==indices.length)throw Error('Invalid face vertices');
      faces.push(indices);
    }
  }
  if(!vertices.length || !faces.length)throw Error('OBJ has no geometry');
  if(faces.some(face=>face.some(i=>i>=vertices.length)))throw Error('Face references missing vertex');
  return {vertices,faces,doubleSided:true};
}

function encodeOBJ(mesh,label) {
  const name=String(label).replace(/[\r\n]/g,' ').replace(/\\$/,'');
  return '# '+name+'\n'+mesh.vertices.map(v=>'v '+v.join(' ')).join('\n')+'\n'+
    mesh.faces.map(f=>'f '+f.map(i=>i+1).join(' ')).join('\n')+'\n';
}

function prepareMesh(mesh,detail) {
  const lo=[Infinity,Infinity,Infinity], hi=[-Infinity,-Infinity,-Infinity];
  const used=new Set();
  for(const face of mesh.faces)for(const index of face)used.add(index);
  for(const index of used) {
    const v=mesh.vertices[index];
    for(let i=0;i<3;i++) {
      lo[i]=Math.min(lo[i],v[i]);
      hi[i]=Math.max(hi[i],v[i]);
    }
  }
  // Rescale first so large finite coordinates cannot overflow when computing the bounds.
  const extent=Math.max(...lo.map(Math.abs),...hi.map(Math.abs))||1;
  const low=lo.map(value=>value/extent), high=hi.map(value=>value/extent);
  const center=low.map((value,i)=>(value+high[i])/2);
  const [x,y,z]=low.map((value,i)=>high[i]-value);
  const span=Math.hypot(x,y,z)||1;
  const normalize=v=>v.map((n,i)=>(n/extent-center[i])/span);
  const vertices=mesh.vertices.map((v,index)=>used.has(index)?normalize(v):[0,0,0]);
  const labels=mesh.labels?.map(({point,text})=>({point:normalize(point),text}));
  const focus=detail?{center:normalize(detail.center),width:detail.width/extent/span}:null;
  const normals=mesh.faces.map(face=>meshFaceNormal(face.map(i=>vertices[i])));
  const ground=(low[2]-center[2])/span;
  const floor=vertices.map(([vx,vy,vz])=>{
    const distance=(vz-ground)/studioLight[2];
    return [vx-distance*studioLight[0],vy-distance*studioLight[1],ground];
  });
  let vertexLight=null;
  if(mesh.smooth) {
    const sums=vertices.map(()=>[0,0,0]);
    mesh.faces.forEach((face,index)=>{
      for(const id of face)for(let axis=0;axis<3;axis++)sums[id][axis]+=normals[index][axis];
    });
    vertexLight=sums.map(n=>Math.max(0,dotMesh(unitMesh(n),studioLight)));
  }
  const pools=mesh.waterFaces?.map(index=>{
    const [low,,high]=mesh.faces[index].map(id=>vertices[id]);
    return {left:low[0],front:low[1],right:high[0],back:high[1]};
  });
  const materialSpace=mesh.materials?.some(Boolean)?{scale:span*extent,origin:center.map(value=>value*extent)}:null;
  return {...mesh,vertices,normals,floor,vertexLight,pools,materialSpace,labels,focus,shadowMap:buildMeshShadow(vertices,mesh.faces),
    radius:Math.hypot(x,y)/span,vertical:z/span};
}

function dotMesh([ax,ay,az],[bx,by,bz]) {
  return ax*bx+ay*by+az*bz;
}

function unitMesh([x,y,z]) {
  const length=Math.hypot(x,y,z)||1;
  return [x/length,y/length,z/length];
}

function meshFaceNormal(points) {
  let nx=0, ny=0, nz=0;
  const [ox,oy,oz]=points[0];
  for(let i=0;i<points.length;i++) {
    const [x,y,z]=points[i], [nextX,nextY,nextZ]=points[(i+1)%points.length];
    nx+=(y-oy)*(nextZ-oz)-(z-oz)*(nextY-oy);
    ny+=(z-oz)*(nextX-ox)-(x-ox)*(nextZ-oz);
    nz+=(x-ox)*(nextY-oy)-(y-oy)*(nextX-ox);
  }
  return unitMesh([nx,ny,nz]);
}

const studioLight=unitMesh([-.48,.48,.82]);
const shadowHorizontal=unitMesh([-studioLight[1],studioLight[0],0]);
const shadowVertical=[
  -studioLight[2]*shadowHorizontal[1],
  studioLight[2]*shadowHorizontal[0],
  studioLight[0]*shadowHorizontal[1]-studioLight[1]*shadowHorizontal[0]
];
const shadowSize=256, shadowScale=244;

function buildMeshShadow(vertices,faces) {
  const points=vertices.map(v=>[
    shadowSize/2+dotMesh(v,shadowHorizontal)*shadowScale,
    shadowSize/2+dotMesh(v,shadowVertical)*shadowScale,
    dotMesh(v,studioLight)
  ]);
  const shadow=new Float32Array(shadowSize*shadowSize).fill(-Infinity);
  const buffer={width:shadowSize,height:shadowSize};
  for(const face of faces)drawMeshPolygon(buffer,shadow,face.map(i=>points[i]));
  return shadow;
}

function meshShadowSlope(normal,lightFacing) {
  if(Math.abs(lightFacing)<=.06)return [0,0];
  const scale=lightFacing*shadowScale;
  return [-dotMesh(normal,shadowHorizontal)/scale,-dotMesh(normal,shadowVertical)/scale];
}

function sampleMeshShadow(map,axes,originX,originY,sx,sy) {
  const transform=axis=>axes.map(relative=>dotMesh(relative,axis));
  const u=transform(shadowHorizontal), v=transform(shadowVertical), light=transform(studioLight);
  return (x,y,z,slopeX,slopeY)=>{
    const vx=(x+.5-originX)/sx, vy=(y+.5-originY)/sy;
    const px=shadowSize/2-.5+(u[0]*vx+u[1]*vy+u[2]*z)*shadowScale;
    const py=shadowSize/2-.5+(v[0]*vx+v[1]*vy+v[2]*z)*shadowScale;
    const ix=Math.floor(px), iy=Math.floor(py);
    if(ix<0 || iy<0 || ix+1>=shadowSize || iy+1>=shadowSize)return 1;
    const fx=px-ix, fy=py-iy;
    // Compare each texel with the receiving face at that texel's center.
    // This avoids dark speckling on flat faces viewed at a grazing angle.
    const ref=light[0]*vx+light[1]*vy+light[2]*z+.0025-fx*slopeX-fy*slopeY;
    const offset=iy*shadowSize+ix;
    const top=(map[offset]<=ref?1-fx:0)+(map[offset+1]<=ref+slopeX?fx:0);
    const bottom=(map[offset+shadowSize]<=ref+slopeY?1-fx:0)+
      (map[offset+shadowSize+1]<=ref+slopeY+slopeX?fx:0);
    return top*(1-fy)+bottom*fy;
  };
}

const artifactMotion={
  weight:{rebound:.32,friction:.9},
  seal:{rebound:.22,friction:1.05},
  jar:{rebound:.16,friction:1.2},
  perforated:{rebound:.12,friction:1.2},
  bead:{rebound:.46,friction:.75}
};

function sampleArtifactMotion(kind,time,material) {
  if(kind==='slide') {
    const push=.9, stop=push/material.friction;
    const movingTime=Math.min(time,stop);
    return {x:-.3+push*movingTime-.5*material.friction*movingTime**2,z:0,done:time>=stop};
  }

  const height=.38, gravity=2.3;
  const fall=Math.sqrt(2*height/gravity);
  if(time<fall)return {x:0,z:height-.5*gravity*time**2,done:false};
  time-=fall;
  let speed=gravity*fall*material.rebound;
  // Each collision drops the rebound speed. Very small hops settle on contact.
  while(speed>.10) {
    const flight=2*speed/gravity;
    if(time<flight)return {x:0,z:time*(speed-.5*gravity*time),done:false};
    time-=flight;
    speed*=material.rebound;
  }
  return {x:0,z:0,done:true};
}

const masonryFinishes={
  brick:{width:.46,course:.20,mortar:.018},
  'mud-brick':{width:.38,course:.15,mortar:.01},
  'small-brick':{width:.23,course:.085,mortar:.008},
  stone:{width:.68,course:.28,mortar:.025},
  'edge-brick':{width:.56,course:.16,mortar:.014},
  paver:{width:.72,course:.47,mortar:.024}
};

function masonryTone(u,v,finish,footprint) {
  const row=Math.floor(v/finish.course);
  const staggered=u+(row%2)*finish.width*.5;
  const column=Math.floor(staggered/finish.width);
  const along=staggered-column*finish.width, up=v-row*finish.course;
  const seam=Math.min(along,finish.width-along,up,finish.course-up);
  const joint=Math.max(0,Math.min(1,.5+(finish.mortar-seam)/footprint));
  // Integer hashing keeps the color of each block fixed as the camera moves.
  const hash=Math.imul(column,73856093)^Math.imul(row,19349663);
  const variation=((hash^(hash>>>13))&15)/15-.5;
  return 1+variation*.17+joint*.19;
}

// Coordinates are reconstructed on the surface, so markings follow the
// object through rotation, zoom and OBJ-viewer motion demonstrations.
function specimenShader(material,coordinate) {
  const u=coordinate(0),v=coordinate(1),h=coordinate(2);
  return (x,y,z)=>{
    const a=u(x,y,z),b=v(x,y,z),c=h(x,y,z);
    const hash=Math.imul(Math.floor(a*290),73856093)^Math.imul(Math.floor(b*290),19349663)^Math.imul(Math.floor(c*290),83492791);
    const grain=((hash^(hash>>>11))&63)/63-.5;
    if(material==='chert') {
      const vein=Math.sin(17*a+8*b+9*c+1.2*Math.sin(10*b+6*c));
      return 1+grain*.13+vein*.044+Math.max(0,vein-.89)*.43;
    }
    if(material==='carnelian')return 1+grain*.049+.056*Math.sin(54*c+6*b+2*Math.cos(10*a));
    let tone=1+grain*.072+Math.sin(230*c)*.012;
    if(material==='painted'&&c>.51&&c<.95) {
      const theta=Math.atan2(a,b);
      const motif=Math.abs(Math.sin(theta*8));
      if(Math.abs(c-.56)<.018||Math.abs(c-.896)<.023||
        Math.abs(c-.61)<.007||Math.abs(c-.846)<.008||
        Math.abs(c-.73-.081*(motif*2-1))<.013||
        Math.abs(c-.73+.081*(motif*2-1))<.013)tone*=.35;
    }
    return tone;
  };
}

function makeMasonryShader(material,normal,mesh,axes,originX,originY,sx,sy) {
  const finish=masonryFinishes[material];
  const {scale,origin}=mesh.materialSpace;
  const footprint=scale/Math.min(sx,sy);
  if(finish&&footprint>=finish.course/2)return null;
  const [right,down,towardViewer]=axes;
  const coordinate=i=>{
    const x=right[i]*scale/sx, y=down[i]*scale/sy, z=towardViewer[i]*scale;
    const bias=origin[i]+(.5-originX)*x+(.5-originY)*y;
    return (px,py,depth)=>bias+px*x+py*y+depth*z;
  };
  if(!finish)return specimenShader(material,coordinate);
  const fading=Math.min(1,(finish.course/2-footprint)/(finish.course/4));
  const u=coordinate(Math.abs(normal[0])>.5?1:0);
  const v=coordinate(Math.abs(normal[2])>.5?1:2);
  // Fade detail on very oblique faces to avoid shimmering in the turntable.
  const visibility=fading*Math.min(1,Math.abs(dotMesh(normal,towardViewer))*3);
  return (x,y,z)=>1+visibility*(masonryTone(u(x,y,z),v(x,y,z),finish,footprint)-1);
}

function meshDraw(canvas,mesh,yaw,pitch,zoom,motion) {
  const {width,height}=canvas.getBoundingClientRect();
  const ratio=Math.min(Math.max(window.devicePixelRatio||1,1.25),2);
  const w=Math.max(1,width), h=Math.max(1,height);
  const pixelsWide=Math.max(1,Math.round(w*ratio)), pixelsHigh=Math.max(1,Math.round(h*ratio));
  if(canvas.width!==pixelsWide)canvas.width=pixelsWide;
  if(canvas.height!==pixelsHigh)canvas.height=pixelsHigh;
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const view=waterViews.get(canvas);
  const pose=[yaw,pitch,zoom,pixelsWide,pixelsHigh].join('/');
  if(!motion && view?.mesh===mesh && view.surface?.pose===pose && view.ripples.length) {
    drawWaterFrame(canvas,ctx,view);
    return;
  }
  const a=yaw*Math.PI/180, b=pitch*Math.PI/180;
  const ca=Math.cos(a), sa=Math.sin(a), cb=Math.cos(b), sb=Math.sin(b);
  const projectedHeight=mesh.radius*Math.abs(sb)+mesh.vertical*Math.abs(cb);
  const fit=mesh.doubleSided?Math.min(w,h):
    Math.min(w/Math.max(mesh.radius,.01),h/Math.max(projectedHeight,.01));
  const framing=motion ? .66 : .9;
  // A close-up changes only the camera. Shadows and material coordinates
  // stay in the same normalized space as the full model.
  const scale=zoom*(mesh.focus?Math.min(w,h*1.55)/mesh.focus.width:framing*fit);
  const right=[ca,-sa,0], down=[sa*sb,ca*sb,-cb], towardViewer=[sa*cb,ca*cb,sb];
  const axes=[right,down,towardViewer];
  const sx=scale*pixelsWide/w, sy=scale*pixelsHigh/h;
  const position=motion?.position??{x:0,z:0};
  const frameCenter=motion?.kind==='drop'?.16:0;
  const offset=mesh.focus?mesh.focus.center.map(n=>-n):[position.x,0,position.z-frameCenter];
  const originX=pixelsWide/2+dotMesh(offset,right)*sx;
  const originY=pixelsHigh/2+dotMesh(offset,down)*sy;
  const project=v=>[originX+dotMesh(v,right)*sx,originY+dotMesh(v,down)*sy,dotMesh(v,towardViewer)];
  const points=mesh.vertices.map(project);
  // The object only translates, so its self-shadow map stays in model coordinates.
  const sample=sampleMeshShadow(mesh.shadowMap,axes,originX,originY,sx,sy);
  const image=ctx.createImageData(pixelsWide,pixelsHigh);
  const depth=new Float32Array(pixelsWide*pixelsHigh).fill(-Infinity);
  const owners=beginWaterFrame(canvas,mesh,depth,axes,originX,originY,sx,sy);
  mesh.faces.forEach((face,index)=>{
    const normal=mesh.normals[index], facing=dotMesh(normal,towardViewer);
    if(Math.abs(facing)<1e-12 || (facing<0 && !mesh.doubleSided))return;
    const lightFacing=dotMesh(normal,studioLight);
    const key=Math.max(0,Math.sign(facing)*lightFacing);
    const [slopeX,slopeY]=meshShadowSlope(normal,lightFacing);
    const ambient=mesh.vertexLight ? .59 : .53+.10*Math.abs(facing);
    const hex=Number.parseInt((mesh.colors?.[index]||'#d4b793').slice(1),16);
    const rgb=[hex>>16,(hex>>8)&255,hex&255];
    const polygon=face.map(i=>mesh.vertexLight?[...points[i],mesh.vertexLight[i]]:points[i]);
    const pool=owners?mesh.waterFaces.indexOf(index)+1:0;
    const material=mesh.materials?.[index];
    const texture=pool?basinLight(waterViews.get(canvas).surface,mesh.pools[pool-1]):material?makeMasonryShader(material,normal,mesh,axes,originX,originY,sx,sy):null;
    drawMeshPolygon(image,depth,polygon,rgb,{ambient,key,sample,slopeX,slopeY,owners,pool,texture});
  });
  if(owners&&view.button)view.button.disabled=!owners.some(Boolean);
  ctx.putImageData(image,0,0);
  if(pitch>0) {
    const offset=[-position.z*studioLight[0]/studioLight[2],-position.z*studioLight[1]/studioLight[2],-position.z];
    const shadowPoints=mesh.floor.map(v=>project(v.map((coordinate,i)=>coordinate+offset[i])));
    drawGroundShadow(ctx,shadowPoints,mesh.faces,ratio,pitch,position.z);
  }
  if(mesh.labels?.length && pitch>0) {
    ctx.save();
    ctx.font='bold '+12*ratio+'px sans-serif';
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    const drawn=[];
    for(const {point,text} of mesh.labels) {
      const [x,y,z]=project(point);
      if(x<0 || y<0 || x>=pixelsWide || y>=pixelsHigh)continue;
      if(depth[Math.floor(y)*pixelsWide+Math.floor(x)]>z+2/sx)continue;
      if(drawn.some(([u,v])=>Math.hypot(u-x,v-y)<25*ratio))continue;
      drawn.push([x,y]);
      ctx.fillStyle='#392d24';
      ctx.beginPath();
      ctx.arc(x,y,11*ratio,0,Math.PI*2);
      ctx.fill();
      ctx.fillStyle='#fff5e6';
      ctx.fillText(text,x,y+ratio);
    }
    ctx.restore();
  }
  if(owners) {
    view.surface.pose=pose;
    if(view.ripples.length)drawWaterFrame(canvas,ctx,view);
  }
}

function drawGroundShadow(ctx,points,faces,ratio,pitch,lift) {
  const outline=new Path2D();
  for(const face of faces) {
    const [ox,oy]=points[face[0]];
    const area=face.reduce((total,id,i)=>{
      const [x,y]=points[id], [nx,ny]=points[face[(i+1)%face.length]];
      return total+(x-ox)*(ny-oy)-(y-oy)*(nx-ox);
    },0);
    if(Math.abs(area)<.01)continue;
    // Use the same winding so projected faces form a single silhouette.
    const direction=Math.sign(area);
    outline.moveTo(ox,oy);
    for(let i=1;i<face.length;i++) {
      const [x,y]=points[face[(face.length+i*direction)%face.length]];
      outline.lineTo(x,y);
    }
    outline.closePath();
  }
  ctx.save();
  ctx.globalCompositeOperation='destination-over';
  ctx.globalAlpha=.20*Math.min(1,pitch/12);
  ctx.fillStyle='#372b23';
  ctx.filter='blur('+((5+8*lift)*ratio)+'px)';
  ctx.fill(outline);
  ctx.restore();
}

function drawMeshPolygon({width,height,data},depth,points,[r,g,b]=[],lighting) {
  const {ambient=1,key=0,sample,slopeX=0,slopeY=0,owners,pool,texture}=lighting||{};
  const edges=[];
  let bottom=0;
  for(let i=0;i<points.length;i++) {
    const a=points[i], b=points[(i+1)%points.length];
    const winding=a[1]<b[1]?1:-1;
    const [[x0,y0,z0,l0=key],[x1,y1,z1,l1=key]]=winding>0?[a,b]:[b,a];
    const start=Math.max(0,Math.ceil(y0-.5));
    const end=Math.min(height,Math.ceil(y1-.5));
    if(start>=end)continue;
    const dx=(x1-x0)/(y1-y0), dz=(z1-z0)/(y1-y0);
    edges.push({start,end,winding,x0,y0,z0,l0,dx,dz,dl:(l1-l0)/(y1-y0),x:0,z:0,light:0});
    bottom=Math.max(bottom,end);
  }
  if(!edges.length)return;
  edges.sort((a,b)=>a.start-b.start);
  const active=[];
  let next=0;
  for(let y=edges[0].start;y<bottom;y++) {
    let count=0;
    for(const edge of active)if(y<edge.end)active[count++]=edge;
    active.length=count;
    while(next<edges.length && edges[next].start===y)active.push(edges[next++]);
    for(const edge of active) {
      const dy=y+.5-edge.y0;
      edge.x=edge.x0+dy*edge.dx;
      edge.z=edge.z0+dy*edge.dz;
      edge.light=edge.l0+dy*edge.dl;
    }
    active.sort((a,b)=>a.x-b.x);
    // A concave polygon can cover several runs on one row. Each run gets
    // its own depth interpolation between the two polygon boundaries.
    let winding=0, left=null;
    for(const edge of active) {
      if(winding===0)left=edge;
      winding+=edge.winding;
      if(winding!==0 || edge.x<=left.x)continue;
      const start=Math.max(0,Math.ceil(left.x-.5));
      const end=Math.min(width,Math.ceil(edge.x-.5));
      const dz=(edge.z-left.z)/(edge.x-left.x);
      const dl=(edge.light-left.light)/(edge.x-left.x);
      const row=y*width;
      for(let x=start;x<end;x++) {
        const index=row+x, z=Math.fround(left.z+(x+.5-left.x)*dz);
        if(z<=depth[index])continue;
        depth[index]=z;
        if(owners)owners[index]=pool;
        if(!data)continue;
        const direct=left.light+(x+.5-left.x)*dl;
        const lit=direct>0 && sample ? direct*(.14+.86*sample(x,y,z,slopeX,slopeY)) : direct;
        const amount=(ambient+.42*lit)*(texture?texture(x,y,z):1);
        const offset=index*4;
        data[offset]=r*amount+10*lit;
        data[offset+1]=g*amount+6*lit;
        data[offset+2]=b*amount+3*lit;
        data[offset+3]=255;
      }
    }
  }
}

const modelNotes={
  bath:['Great Bath','Look for the opposing stairs and the low ledges at their feet. The cutaway reveals how the paving was supported. The water height is illustrative.','great-bath'],
  house:['Courtyard house','Trace a route from the open court past the well to the washing floor. Pots, a hearth and a stair suggest possible activities in this composite house. For excavated examples, compare the house interiors.','courtyard-house'],
  well:['Brick-lined well','Look down into the shaft. Wedge-shaped bricks fit a circular course. Each new course bridges joints below it. The pots illustrate one way to carry water.','brick-well'],
  drain:['Under a street','Lift the covers to see a smaller branch meet the main channel. Follow the stepped bed downhill. This illustrative section exaggerates the fall so it is easier to see.','street-drains'],
  reservoir:['Reservoir complex','Steps provided access as water levels fell. Compare the depth of the two basins. Their sizes and relative positions in this diagram are schematic.','dholavira-reservoir'],
  gate:['Fortified enclosure','Compare the width of the entrance with the masonry on either side. A narrow route could control access. The lintel and stairs are conjectural.','dholavira-gate'],
  storage:['Raised platforms','Gaps between the parallel supports help explain proposals about ventilation. The model leaves the upper structure open because the contents and purpose remain disputed.','great-hall'],
  dock:['Lothal basin','A large brick-lined basin survives at Lothal. Its relationship to ancient channels matters when testing proposals for how boats could have reached it.','lothal-basin'],
  brick:['Brick module','Compare the long and short edges. This stack uses a 1 to 2 to 4 ratio of thickness, width and length. Builders could combine two short edges along one long edge.','brick-module'],
  weight:['Cubical stone weight','Notice the cut corners and flat faces. A useful comparison is mass, which cannot be read from this model’s size on screen.','weights'],
  jar:['Painted ceramic vessel','Tilt the mouth towards you to see the turned lip and hollow interior. The dark bands and geometric decoration are illustrative. Compare village potters’ use of hand building and wheel finishing.','perforated-jar'],
  perforated:['Perforated vessel','Look through the pierced walls. The model has 98 openings to illustrate construction. Their number is a design choice. Chemical tests provide an independent way to investigate how such pots were used.','perforated-jar'],
  bead:['Drilled bead','Rotate to see both ends of the bore. The path meets in the middle of the model. Real drill holes can preserve traces of how craftspeople worked the stone.','bead-hoard'],
  seal:['Stamp seal blank','Turn the seal to the side to find the perforation in the raised boss. The stamping face is deliberately blank. Compare excavated imagery in the catalogue.','unicorn-hr743']
};
function galleryNotes(kind) {
  if(kind==='imported')return '<h3>Local OBJ</h3><p>This geometry came from your file. Its scale, source and date have not been verified.</p>';
  if(!Object.hasOwn(modelNotes,kind))return '<h3>City layout study</h3><p>The model groups characteristic structures to show their relationships. Street lengths, buildings and enclosure positions are illustrative.</p><a href="#sites">Explore site records</a>';
  const [title,description,record]=modelNotes[kind];
  const other={
    house:['house-interiors','Compare excavated plans'],weight:['metrology','Compare measured weights'],
    jar:['updates?paper=POTTERS','Study pottery production'],perforated:['updates?paper=LIPIDS','Explore the residue tests']
  }[kind];
  return `<h3>${title}</h3><p>${description}</p>
    <div class="flex"><a href="#object-${record}">Catalogue record</a>
    ${other?`<a href="#${other[0]}">${other[1]}</a>`:'<a href="#guides">Field guides</a>'}</div>`;
}

function museum3dPage() {
  const models=[...D.architecture.map(a=>[a[6],a[0]]),
    ['perforated','Perforated vessel'],['jar','Painted ceramic vessel'],['weight','Cubical stone weight'],
    ['seal','Stamp seal blank'],['bead','Drilled bead'],['city-harappa','Harappa city study'],
    ['city-mohenjo','Mohenjo-daro city study'],['city-dholavira','Dholavira city study']];
  const requested=new URLSearchParams(location.hash.split('?')[1]).get('model');
  const current=models.some(([key])=>key===requested)?requested:'bath';
  return `<div class="gallery-heading"><div><div class="eyebrow">Interactive reconstructions</div>
    <h2>3D Museum</h2></div>
    <label>Choose a model <select id="meshType">${options(models,current)}</select></label></div>
    <div class="split gallery-layout">
      <div class="glass card gallery-stage">
        <canvas class="canvas" id="meshCanvas" aria-label="Rotatable three-dimensional model" aria-describedby="meshHelp"></canvas>
        <section id="drainDemo" hidden>
          <div class="flex"><button type="button" id="liftCovers">Lift covers</button>
            <label>Drain exposed <input type="range" id="openDrain" min="0" max="100" value="0"></label></div>
          <p class="canvas-note">A cutaway demonstration. The covers move aside to show the channel below.</p>
        </section>
        ${waterControls('museumWater')}
        <label id="waterLevelControl" hidden>Illustrative water level
          <input id="meshLevel" type="range" min="5" max="100" value="42" step="1">
          <output for="meshLevel">42%</output>
        </label>
        <p class="canvas-note" id="meshHelp">Drag to rotate. Pinch to zoom. The view returns to normal zoom after three seconds.</p>
        <div class="model-controls">
          <label>Rotation<input type="range" id="meshYaw" min="0" max="360" step=".1" value="35"></label>
          <label>Elevation<input type="range" id="meshPitch" min="-90" max="90" value="38"></label>
          <label>Zoom<input type="range" id="meshZoom" min=".5" max="2" step=".05" value="1"></label>
        </div>
        <div class="toolbar">${modelOrbitButton('meshOrbit')}<button id="meshReset">Reset view</button>
          <button id="meshExport">Export OBJ</button><button id="meshPNG">Save illustration</button></div>
      </div>
      <div class="glass card gallery-label">
        <div class="eyebrow">What to look for</div><div id="modelNotes" aria-live="polite"></div>
        <section class="mesh-physics" id="meshPhysics" aria-labelledby="meshPhysicsTitle">
          <h3 id="meshPhysicsTitle">Motion demos</h3>
          <p class="canvas-note">A simplified demonstration of gravity, bounce and friction.</p>
          <div class="toolbar"><button id="meshDrop" type="button">Drop</button>
            <button id="meshSlide" type="button">Slide</button><button id="meshMotionPause" type="button" hidden>Pause motion</button></div>
          <p class="canvas-note" id="meshMotionStatus" role="status"></p>
        </section>
        <div class="model-meta"><p>These teaching models use illustrative geometry. They are not scans.</p>
          <p id="meshInfo"></p>
          <label>Import local OBJ<input id="meshFile" type="file" accept=".obj,text/plain" aria-describedby="meshFormat"></label>
          <p id="meshFormat" class="muted">Up to 5 MB. Use files you have permission to open. Z is the vertical axis. OBJ saves geometry only.</p>
          <p id="meshStatus" role="status"></p>
          <a href="#collection">Open museum collection</a></div>
      </div>
    </div>
    <div id="meshBathContext" class="glass card subhead" hidden>${greatBathContext()}</div>`;
}

function museum3dInit() {
  const canvas=$('#meshCanvas'), yaw=$('#meshYaw'), pitch=$('#meshPitch'), zoom=$('#meshZoom');
  const select=$('#meshType'), file=$('#meshFile'), status=$('#meshStatus'), info=$('#meshInfo');
  const orbit=$('#meshOrbit'), physics=$('#meshPhysics'), bathContext=$('#meshBathContext');
  const motionPause=$('#meshMotionPause'), motionStatus=$('#meshMotionStatus');
  let mesh, preview, label, imported, request=0;
  let frame=null, previousTime=null, motion=null;
  const draw=()=>meshDraw(canvas,preview,+yaw.value,+pitch.value,+zoom.value,motion);
  const schedule=()=>{
    if(frame===null)frame=requestAnimationFrame(animate);
  };
  const water=bindWaterView(canvas,$('#museumWater'),draw,schedule);
  const camera=bindIdleCamera(canvas,{yaw,pitch,zoom,orbit,draw:schedule});
  const level=$('#meshLevel'), levelControl=$('#waterLevelControl');
  const drain=$('#drainDemo'), lift=$('#liftCovers'), exposed=$('#openDrain');
  let lifting=null, liftTarget=1;
  function updateCovers(progress) {
    exposed.value=Math.round(progress*100);
    lift.textContent=lifting?'Pause motion':progress>=1?'Replace covers':'Lift covers';
    mesh=modelMesh('drain',{opened:progress});
    preview=prepareMesh(mesh);
  }
  function stopLift() {
    lifting=null;
    lift.textContent=+exposed.value===100||liftTarget===0&&+exposed.value>0?'Replace covers':'Lift covers';
  }
  exposed.oninput=()=>{
    liftTarget=1;
    stopLift();
    camera.touch();
    updateCovers(+exposed.value/100);
    draw();
  };
  lift.onclick=()=>{
    camera.touch();
    if(lifting){stopLift();return;}
    const start=+exposed.value/100, end=start===1?0:start===0?1:liftTarget;
    liftTarget=end;
    if(matchMedia('(prefers-reduced-motion: reduce)').matches) {
      updateCovers(end);
      draw();
      return;
    }
    lifting={start,end,at:performance.now()};
    schedule();
  };
  const resetMotion=()=>{
    stopLift();
    motion=null;
    motionPause.hidden=true;
    motionStatus.textContent='';
  };
  const animate=time=>{
    frame=null;
    if(lifting) {
      const {start,end,at}=lifting;
      const t=Math.min(1,Math.max(0,(time-at)/(2350*Math.abs(end-start))));
      if(t===1)lifting=null;
      updateCovers(start+(end-start)*t);
    }
    const elapsed=previousTime===null?0:Math.min(time-previousTime,50);
    if(motion?.playing) {
      motion.time+=elapsed/1000;
      motion.position=sampleArtifactMotion(motion.kind,motion.time,motion.material);
      if(motion.position.done) {
        motion.playing=false;
        motionPause.textContent='Replay motion';
        motionStatus.textContent='Model at rest.';
      }
    }
    draw();
    const playing=lifting || motion?.playing || waterIsMoving(canvas);
    previousTime=playing?time:null;
    if(playing)schedule();
  };
  const startMotion=kind=>{
    const material=artifactMotion[select.value];
    if(!material)return;
    camera.touch();
    motion={kind,material,time:0,position:sampleArtifactMotion(kind,0,material),playing:true};
    motionPause.hidden=false;
    motionPause.textContent='Pause motion';
    motionStatus.textContent=kind==='drop'?'Dropped under gravity.':'Sliding with friction.';
    draw();
    schedule();
  };
  $('#meshDrop').onclick=()=>startMotion('drop');
  $('#meshSlide').onclick=()=>startMotion('slide');
  motionPause.onclick=()=>{
    if(!motion)return;
    camera.touch();
    if(motion.position.done) {
      startMotion(motion.kind);
      return;
    }
    motion.playing=!motion.playing;
    motionPause.textContent=motion.playing?'Pause motion':'Resume motion';
    motionStatus.textContent=motion.playing?'Motion resumed.':'Motion paused.';
    if(motion.playing)schedule();
  };
  const viewFor=bindBathViews(canvas,yaw,zoom,()=>select.onchange(),pitch);
  const show=(data,name)=>{
    viewFor(select.value);
    levelControl.hidden=!data.waterFaces?.length;
    drain.hidden=select.value!=='drain';
    exposed.value=0;
    $('#modelNotes').innerHTML=galleryNotes(select.value);
    resetMotion();
    physics.hidden=!Object.hasOwn(artifactMotion,select.value);
    bathContext.hidden=select.value!=='bath';
    mesh=data;
    preview=prepareMesh(data);
    label=name;
    info.textContent=label+' · '+mesh.vertices.length+' vertices · '+mesh.faces.length+' faces';
    draw();
  };
  select.onchange=()=>{
    camera.touch();
    request++;
    status.textContent='';
    if(select.value==='imported')show(imported.mesh,imported.label);
    else {
      const view=viewFor(select.value);
      const name=select.selectedOptions[0].textContent;
      show(modelMesh(select.value,{view,opened:0,level:+level.value/100}),select.value==='bath'?name+' · '+bathViews[view][0]:name);
    }
  };
  level.oninput=()=>{
    levelControl.querySelector('output').value=level.value+'%';
    camera.touch();
    mesh=modelMesh(select.value,{view:viewFor(select.value),level:+level.value/100});
    preview=prepareMesh(mesh);
    draw();
  };
  $('#meshReset').onclick=()=>{
    resetMotion();
    clearWaterRipples(canvas);
    yaw.value=35;
    pitch.value=38;
    if(!drain.hidden)updateCovers(0);
    if(!levelControl.hidden){level.value=42;level.oninput();}
    zoom.value=1;
    camera.touch();
    draw();
  };
  file.onchange=async()=>{
    const selected=file.files[0];
    if(!selected)return;
    camera.touch();
    const token=++request;
    file.value='';
    try {
      if(selected.size>OBJ_SIZE_LIMIT)throw Error('Maximum 5 MB');
      status.textContent='Reading local OBJ…';
      const content=await selected.text();
      if(token!==request)return;
      imported={
        mesh:parseOBJ(content),
        label:'User-imported OBJ (provenance unverified): '+selected.name
      };
      let option=select.querySelector('[value="imported"]');
      if(!option) {
        option=new Option('Imported OBJ','imported');
        select.add(option);
      }
      option.textContent='Imported OBJ: '+selected.name;
      select.value='imported';
      show(imported.mesh,imported.label);
      status.textContent='Local file loaded; no upload performed.';
    } catch(error) {
      if(token===request)status.textContent=error.message;
    }
  };
  $('#meshExport').onclick=()=>download('archaeological-model.obj',encodeOBJ(mesh,label));
  $('#meshPNG').onclick=()=>{
    draw();
    const link=document.createElement('a');
    link.href=canvas.toDataURL('image/png');
    link.download='schematic-model.png';
    link.click();
  };
  bindModelPointer(canvas,(dx,dy)=>{
    yaw.value=rotationAfterDrag(+yaw.value,dx);
    pitch.value=Math.max(-90,Math.min(90,+pitch.value+dy*.4));
    schedule();
  },camera.pinch,water.tap);
  const resize=new ResizeObserver(draw);
  resize.observe(canvas);
  cleanup=()=>{
    camera.cleanup();
    if(frame!==null)cancelAnimationFrame(frame);
    request++;
    water.cleanup();
    resize.disconnect();
  };
  select.onchange();
}
