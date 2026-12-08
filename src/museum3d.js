'use strict';

function boxMesh(boxes) {
  const vertices=[], faces=[], colors=[];
  for(const {x,y,z,w,d,h,c} of boxes) {
    const offset=vertices.length;
    vertices.push(
      [x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z],
      [x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]
    );
    for(const face of [[0,3,2,1],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]]) {
      faces.push(face.map(i=>offset+i));
      colors.push(c);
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
  return {vertices,faces,colors:faces.map(()=>color)};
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
  return {...mesh,vertices,radius:Math.hypot(x,y)/span,vertical:z/span};
}

function meshDraw(canvas,mesh,yaw,pitch,zoom) {
  const {width,height}=canvas.getBoundingClientRect();
  const ratio=Math.min(window.devicePixelRatio||1,2);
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
  const scale=.9*zoom*fit;
  const points=mesh.vertices.map(([x,y,z])=>{
    const u=x*ca-y*sa, v=x*sa+y*ca;
    return [u,v*sb-z*cb,v*cb+z*sb];
  });
  const polygons=[];
  mesh.faces.forEach((face,index)=>{
    let nx=0, ny=0, nz=0;
    const p=face.map(i=>points[i]), [ox,oy,oz]=p[0];
    for(let i=0;i<p.length;i++) {
      const [x,y,z]=p[i], [nextX,nextY,nextZ]=p[(i+1)%p.length];
      nx+=(y-oy)*(nextZ-oz)-(z-oz)*(nextY-oy);
      ny+=(z-oz)*(nextX-ox)-(x-ox)*(nextZ-oz);
      nz+=(x-ox)*(nextY-oy)-(y-oy)*(nextX-ox);
    }
    if(Math.abs(nz)<1e-15 || (nz<0 && !mesh.doubleSided))return;
    const light=Math.sign(nz)*(-.4*nx-.48*ny+.78*nz)/Math.hypot(nx,ny,nz);
    polygons.push({p,light:Math.max(0,light),color:mesh.colors?.[index]});
  });
  drawSolidMesh(ctx,polygons,scale*pixelsWide/w,scale*pixelsHigh/h);
}

function drawSolidMesh(ctx,polygons,sx,sy) {
  const {width,height}=ctx.canvas;
  const image=ctx.createImageData(width,height);
  const depth=new Float32Array(width*height).fill(-Infinity);
  for(const {p,light,color} of polygons) {
    const projected=p.map(([x,y,z])=>[width/2+x*sx,height/2+y*sy,z]);
    const shade=.36*(1-light), hex=Number.parseInt((color||'#d4b793').slice(1),16);
    const rgb=[hex>>16,(hex>>8)&255,hex&255].map((channel,i)=>
      Math.round(channel*(1-shade)+[32,24,18][i]*shade));
    drawMeshPolygon(image,depth,projected,rgb);
  }
  ctx.putImageData(image,0,0);
}

function drawMeshPolygon({width,height,data},depth,points,[r,g,b]) {
  const edges=[];
  let bottom=0;
  for(let i=0;i<points.length;i++) {
    const a=points[i], b=points[(i+1)%points.length];
    const winding=a[1]<b[1]?1:-1;
    const [[x0,y0,z0],[x1,y1,z1]]=winding>0?[a,b]:[b,a];
    const start=Math.max(0,Math.ceil(y0-.5));
    const end=Math.min(height,Math.ceil(y1-.5));
    if(start>=end)continue;
    const dx=(x1-x0)/(y1-y0), dz=(z1-z0)/(y1-y0);
    edges.push({start,end,winding,x0,y0,z0,dx,dz,x:0,z:0});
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
      const row=y*width;
      for(let x=start;x<end;x++) {
        const index=row+x, z=Math.fround(left.z+(x+.5-left.x)*dz);
        if(z<=depth[index])continue;
        depth[index]=z;
        const offset=index*4;
        data[offset]=r;
        data[offset+1]=g;
        data[offset+2]=b;
        data[offset+3]=255;
      }
    }
  }
}

function museum3dPage(){return head('museum3d')+'<div class="notice">Interactive three-dimensional geometry, not scans of archaeological objects. Teaching models illustrate form only. You can open a local OBJ mesh that you have rights to use; its provenance and accuracy remain your responsibility.</div><div class="split"><div class="glass card"><canvas class="canvas" id="meshCanvas" aria-label="Rotatable three-dimensional model" aria-describedby="meshHelp"></canvas><p class="canvas-note" id="meshHelp">Drag to rotate, or use the controls below.</p><div class="model-controls"><label>Rotation<input type="range" id="meshYaw" min="0" max="360" value="35"></label><label>Elevation<input type="range" id="meshPitch" min="-90" max="90" value="32"></label><label>Zoom<input type="range" id="meshZoom" min=".5" max="2" step=".05" value="1"></label></div><div class="toolbar"><button id="meshOrbit" type="button" aria-pressed="false">Auto-rotate</button><button id="meshReset">Reset view</button><button id="meshExport">Export OBJ</button><button id="meshPNG">Save illustration</button></div></div><div class="glass card"><label>Model<select id="meshType">'+options([['weight','Cubical stone weight (concept)'],['seal','Stamp seal blank (concept)'],['jar','Ceramic vessel (concept)'],['bead','Drilled bead form (concept)'],...D.architecture.map(a=>[a[6],a[0]+' (schematic)']),['city-harappa','Harappa (conceptual city)'],['city-mohenjo','Mohenjo-daro (conceptual city)'],['city-dholavira','Dholavira (conceptual city)']])+'</select></label><p id="meshInfo"></p><label>Import local OBJ<input id="meshFile" type="file" accept=".obj,text/plain" aria-describedby="meshFormat"></label><p id="meshFormat" class="muted">Up to 5 MB. Preview and OBJ export use polygon geometry with Z as the vertical axis.</p><p id="meshStatus" role="status"></p><p>Explore real find histories and photographs before drawing conclusions from a model.</p><a class="button" href="#collection">Open museum collection</a></div></div>'}

function museum3dInit() {
  const canvas=$('#meshCanvas'), yaw=$('#meshYaw'), pitch=$('#meshPitch'), zoom=$('#meshZoom');
  const select=$('#meshType'), file=$('#meshFile'), status=$('#meshStatus'), info=$('#meshInfo');
  const orbit=$('#meshOrbit');
  let mesh, preview, label, imported, request=0;
  let orbitFrame=null, previousTime=null, orbitYaw=0;
  const draw=()=>meshDraw(canvas,preview,orbitFrame===null?+yaw.value:orbitYaw,+pitch.value,+zoom.value);
  const pauseOrbit=()=>{
    if(orbitFrame===null)return;
    cancelAnimationFrame(orbitFrame);
    orbitFrame=null;
    previousTime=null;
    orbit.setAttribute('aria-pressed','false');
  };
  const animate=time=>{
    if(previousTime!==null)orbitYaw=rotationAfterDrag(orbitYaw,Math.min(time-previousTime,50)*.028);
    previousTime=time;
    yaw.value=Math.round(orbitYaw)%360;
    draw();
    orbitFrame=requestAnimationFrame(animate);
  };
  orbit.onclick=()=>{
    if(orbitFrame!==null) {
      pauseOrbit();
      return;
    }
    orbitYaw=+yaw.value;
    orbit.setAttribute('aria-pressed','true');
    orbitFrame=requestAnimationFrame(animate);
  };
  const show=(data,name)=>{
    mesh=data;
    preview=prepareMesh(data);
    label=name;
    info.textContent=label+' · '+mesh.vertices.length+' vertices · '+mesh.faces.length+' faces';
    draw();
  };
  select.onchange=()=>{
    pauseOrbit();
    request++;
    status.textContent='';
    if(select.value==='imported')show(imported.mesh,imported.label);
    else show(modelMesh(select.value),select.selectedOptions[0].textContent);
  };
  for(const slider of [yaw,pitch,zoom])slider.oninput=()=>{
    pauseOrbit();
    draw();
  };
  $('#meshReset').onclick=()=>{
    pauseOrbit();
    yaw.value=35;
    pitch.value=32;
    zoom.value=1;
    draw();
  };
  file.onchange=async()=>{
    const selected=file.files[0];
    if(!selected)return;
    pauseOrbit();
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
    const link=document.createElement('a');
    link.href=canvas.toDataURL('image/png');
    link.download='schematic-model.png';
    link.click();
  };
  bindModelPointer(canvas,(dx,dy)=>{
    pauseOrbit();
    yaw.value=rotationAfterDrag(+yaw.value,dx);
    pitch.value=Math.max(-90,Math.min(90,+pitch.value+dy*.4));
    draw();
  });
  const resize=new ResizeObserver(draw);
  resize.observe(canvas);
  cleanup=()=>{
    pauseOrbit();
    request++;
    resize.disconnect();
  };
  show(modelMesh(select.value),select.selectedOptions[0].textContent);
}
