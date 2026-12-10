'use strict';

function boxMesh(boxes) {
  const vertices=[], faces=[], colors=[], materials=[], waterFaces=[];
  for(const {x,y,z,w,d,h,c,pool,material,well} of boxes) {
    const offset=vertices.length;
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
  return {vertices,faces,colors,materials,waterFaces};
}

function brickWellMesh(x,y,z,inner,outer,height,shaft=false) {
  const bricks=20, courses=4;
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

function profileMesh(profile,{closed=false,steps=64,color}={}) {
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
  return {vertices,faces,colors:faces.map(()=>color),smooth:true};
}

function modelMesh(kind) {
  switch(kind) {
    case 'weight': return boxMesh([{x:-.5,y:-.5,z:0,w:1,d:1,h:1,c:'#827d73'}]);
    case 'seal': return boxMesh([
      {x:-.5,y:-.5,z:0,w:1,d:1,h:.22,c:'#caba98'},
      {x:-.18,y:-.1,z:.22,w:.36,d:.2,h:.22,c:'#caba98'}
    ]);
    case 'jar': return profileMesh([
      [0,0],[.32,0],[.36,.035],[.44,.12],[.5,.23],[.55,.36],[.58,.5],[.57,.62],
      [.52,.76],[.44,.87],[.34,.97],[.29,1.035],[.30,1.06],[.33,1.075],[.33,1.095],
      [.28,1.095],[.245,1.06],[.24,1.02],[.29,.93],[.39,.83],[.47,.72],[.52,.59],
      [.53,.5],[.50,.37],[.45,.24],[.39,.13],[.30,.06],[0,.06]
    ],{color:'#bc744f'});
    case 'bead': return profileMesh([
      [.12,0],[.16,.025],[.20,.075],[.25,.17],[.28,.32],[.29,.48],[.27,.64],
      [.23,.75],[.18,.83],[.12,.88],[.1,.88],[.1,0]
    ],{closed:true,color:'#a44e38'});
    default: return boxMesh(modelFor(kind));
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

function prepareMesh(mesh) {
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
  const vertices=mesh.vertices.map((v,index)=>used.has(index)?
    v.map((n,i)=>(n/extent-center[i])/span):[0,0,0]);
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
  return {...mesh,vertices,normals,floor,vertexLight,pools,materialSpace,shadowMap:buildMeshShadow(vertices,mesh.faces),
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

function makeMasonryShader(material,normal,mesh,axes,originX,originY,sx,sy) {
  const finish=masonryFinishes[material];
  const {scale,origin}=mesh.materialSpace;
  const footprint=scale/Math.min(sx,sy);
  if(footprint>=finish.course/2)return null;
  const fading=Math.min(1,(finish.course/2-footprint)/(finish.course/4));
  const [right,down,towardViewer]=axes;
  const coordinate=i=>{
    const x=right[i]*scale/sx, y=down[i]*scale/sy, z=towardViewer[i]*scale;
    const bias=origin[i]+(.5-originX)*x+(.5-originY)*y;
    return (px,py,depth)=>bias+px*x+py*y+depth*z;
  };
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
  const a=yaw*Math.PI/180, b=pitch*Math.PI/180;
  const ca=Math.cos(a), sa=Math.sin(a), cb=Math.cos(b), sb=Math.sin(b);
  const projectedHeight=mesh.radius*Math.abs(sb)+mesh.vertical*Math.abs(cb);
  const fit=mesh.doubleSided?Math.min(w,h):
    Math.min(w/Math.max(mesh.radius,.01),h/Math.max(projectedHeight,.01));
  const framing=motion ? .66 : .9;
  const scale=framing*zoom*fit;
  const right=[ca,-sa,0], down=[sa*sb,ca*sb,-cb], towardViewer=[sa*cb,ca*cb,sb];
  const axes=[right,down,towardViewer];
  const sx=scale*pixelsWide/w, sy=scale*pixelsHigh/h;
  const position=motion?.position??{x:0,z:0};
  const frameCenter=motion?.kind==='drop'?.16:0;
  const offset=[position.x,0,position.z-frameCenter];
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
    const texture=material?makeMasonryShader(material,normal,mesh,axes,originX,originY,sx,sy):null;
    drawMeshPolygon(image,depth,polygon,rgb,{ambient,key,sample,slopeX,slopeY,owners,pool,texture});
  });
  if(owners)paintWaterRipples(canvas,image,performance.now());
  ctx.putImageData(image,0,0);
  if(pitch>0) {
    const offset=[-position.z*studioLight[0]/studioLight[2],-position.z*studioLight[1]/studioLight[2],-position.z];
    const shadowPoints=mesh.floor.map(v=>project(v.map((coordinate,i)=>coordinate+offset[i])));
    drawGroundShadow(ctx,shadowPoints,mesh.faces,ratio,pitch,position.z);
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

function museum3dPage(){return head('museum3d')+'<div class="notice">Interactive three-dimensional geometry, not scans of archaeological objects. Teaching models illustrate form only. You can open a local OBJ mesh that you have rights to use; its provenance and accuracy remain your responsibility.</div><div class="split"><div class="glass card"><canvas class="canvas" id="meshCanvas" aria-label="Rotatable three-dimensional model" aria-describedby="meshHelp"></canvas><p class="canvas-note" id="meshHelp">Drag to rotate. Pinch or use the Zoom slider to change magnification.</p>'+waterControls('museumWater')+'<section class="mesh-physics" id="meshPhysics" aria-labelledby="meshPhysicsTitle"><h3 id="meshPhysicsTitle">Motion demos</h3><p class="canvas-note">A simplified demonstration of gravity, bounce, and friction.</p><div class="toolbar"><button id="meshDrop" type="button">Drop</button><button id="meshSlide" type="button">Slide</button><button id="meshMotionPause" type="button" hidden>Pause motion</button></div><p class="canvas-note" id="meshMotionStatus" role="status"></p></section><div class="model-controls"><label>Rotation<input type="range" id="meshYaw" min="0" max="360" step=".1" value="35"></label><label>Elevation<input type="range" id="meshPitch" min="-90" max="90" value="32"></label><label>Zoom<input type="range" id="meshZoom" min=".5" max="2" step=".05" value="1"></label></div><div class="toolbar">'+modelOrbitButton('meshOrbit')+'<button id="meshReset">Reset view</button><button id="meshExport">Export OBJ</button><button id="meshPNG">Save illustration</button></div></div><div class="glass card"><label>Model<select id="meshType">'+options([['weight','Cubical stone weight (concept)'],['seal','Stamp seal blank (concept)'],['jar','Ceramic vessel (concept)'],['bead','Drilled bead form (concept)'],...D.architecture.map(a=>[a[6],a[0]+' (schematic)']),['city-harappa','Harappa (conceptual city)'],['city-mohenjo','Mohenjo-daro (conceptual city)'],['city-dholavira','Dholavira (conceptual city)']])+'</select></label><p id="meshInfo"></p><div id="meshBathContext" hidden>'+greatBathContext()+'</div><label>Import local OBJ<input id="meshFile" type="file" accept=".obj,text/plain" aria-describedby="meshFormat"></label><p id="meshFormat" class="muted">Up to 5 MB. Preview and OBJ export use polygon geometry with Z as the vertical axis.</p><p id="meshStatus" role="status"></p><p>Explore real find histories and photographs before drawing conclusions from a model.</p><a class="button" href="#collection">Open museum collection</a></div></div>'}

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
  const resetMotion=()=>{
    motion=null;
    motionPause.hidden=true;
    motionStatus.textContent='';
  };
  const animate=time=>{
    frame=null;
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
    const playing=motion?.playing || waterIsMoving(canvas);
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
  const show=(data,name)=>{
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
    else show(modelMesh(select.value),select.selectedOptions[0].textContent);
  };
  $('#meshReset').onclick=()=>{
    resetMotion();
    clearWaterRipples(canvas);
    yaw.value=35;
    pitch.value=32;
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
  show(modelMesh(select.value),select.selectedOptions[0].textContent);
}
