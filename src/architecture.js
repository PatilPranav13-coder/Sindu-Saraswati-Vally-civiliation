'use strict';
function architecture(){return head('architecture')+'<p class="toolbar"><a class="button primary" href="#object-great-bath">Explore the Great Bath water system</a><a class="button" href="#encyclopedia">Full monument histories</a><a class="button" href="#house-interiors">Explore excavated house interiors</a></p>'+'<div class="split"><div class="glass card"><canvas id="model" class="canvas" aria-label="Interactive schematic 3D model"></canvas><div class="toolbar"><label for="rotation">Rotate model</label><input id="rotation" type="range" min="0" max="360" step=".1" value="35">'+modelCameraExtras('architecture')+'<button id="resetModel">Reset view</button></div>'+waterControls('architectureWater')+'<p class="canvas-note">Drag horizontally or use the slider. Original illustrative geometry; not a measured excavation model.</p></div><div class="glass card" id="architectureDetail"></div></div><div class="grid subhead">'+D.architecture.map((a,i)=>card(a[0],a[3],'<div class="tag">'+esc(a[1])+'</div>'+btn('Inspect in 3D','architecture',i)+refs(a[5]))).join('')+'</div><h2 class="subhead">City layout studies</h2><div class="grid">'+[['Harappa','Mounds, workshops and residential blocks','city-harappa'],['Mohenjo-daro','Great Bath, streets, houses and wells','city-mohenjo'],['Dholavira','Walled enclosures and reservoirs','city-dholavira']].map((x,i)=>card(x[0],x[1],btn('View conceptual city model','city',i))).join('')+'</div>'}
const brick='#a97855',stone='#b1a18a',water='#709b9b',sand='#cabb9e',dark='#8f634c';
function box(arr,x,y,z,w,d,h,c=brick,material) {
  arr.push({x,y,z,w,d,h,c,material});
}
function house(arr,x=0,y=0,w=12,d=10,rooms=4,withWater=false) {
  const wall=.28, height=2.7, floor=.25;
  const layout=layoutRooms(w,d,rooms);
  box(arr,x,y,0,w,d,floor,sand);
  const entry=(w-1.2)/2;
  box(arr,x,y,floor,entry,wall,height);
  box(arr,x+w-entry,y,floor,entry,wall,height);
  box(arr,x,y+d-wall,floor,w,wall,height);
  box(arr,x,y+wall,floor,wall,d-2*wall,height);
  box(arr,x+w-wall,y+wall,floor,wall,d-2*wall,height);
  const partitions=new Set();
  for(const room of layout.rooms) {
    const left=room.x===0;
    const innerX=left?room.w-wall:room.x;
    const door=Math.min(.9,room.d/3);
    const segment=(room.d-door)/2-wall/2;
    box(arr,x+innerX,y+room.y+wall/2,floor,wall,segment,height);
    box(arr,x+innerX,y+room.y+room.d/2+door/2,floor,wall,segment,height);
    for(const edge of [room.y,room.y+room.d]) {
      const key=(left?'left:':'right:')+edge.toFixed(6);
      if(partitions.has(key))continue;
      partitions.add(key);
      box(arr,x+room.x+(left?wall:0),y+edge-wall/2,floor,room.w-wall,wall,height);
    }
  }
  if(withWater) {
    const b=houseWaterFeature(w,d);
    box(arr,x+b.x,y+b.y,floor,b.w,b.d,.18,water);
  }
}
function houseWaterFeature(w,d) {
  const width=w/9, depth=d*22/210;
  return {x:(w-width)/2,y:d*110/210,w:width,d:depth};
}
function basin(arr,x=0,y=0,w=10,d=6,h=2,{oppositeStairs=false,finish}={}) {
  const rim=.5, floor=.3;
  const isBath=finish==='bath';
  const wallMaterial=isBath?'brick':finish?'stone':undefined;
  const wallColor=isBath?'#a26b4e':finish?'#a49370':brick;
  const stepColor=isBath?'#bd8865':finish?'#b7a582':stone;
  box(arr,x,y,0,w,d,floor,sand);
  box(arr,x+rim,y+rim,floor,w-2*rim,d-2*rim,.1,finish?'#398d90':water);
  if(finish) {
    const surface=arr.at(-1);
    surface.pool=true;
    surface.clearance=h-.16;
    surface.h=surface.clearance*.42;
  }

  const perimeter=[
    [x,y,w,rim],[x,y+d-rim,w,rim],
    [x,y+rim,rim,d-2*rim],[x+w-rim,y+rim,rim,d-2*rim]
  ];
  const coping=finish ? .12 : 0;
  for(const [left,front,width,depth] of perimeter) {
    box(arr,left,front,floor,width,depth,h-coping,wallColor,wallMaterial);
    if(coping)box(arr,left,front,floor+h-coping,width,depth,coping,stepColor,'paver');
  }
  const count=isBath?7:5;
  const tread=Math.min(isBath ? .43 : .35,(w-2*rim)/(2*count));
  const front=y+d*(finish ? .27 : .25);
  const stairWidth=d*(finish ? .46 : .5);
  for(let i=0;i<count;i++) {
    const height=h*(1-i/count);
    box(arr,x+rim+i*tread,front,floor,tread,stairWidth,height,stepColor,wallMaterial);
    if(oppositeStairs)box(arr,x+w-rim-(i+1)*tread,front,floor,tread,stairWidth,height,stepColor,wallMaterial);
  }
}

// A rectified excerpt of Marshall, pl. XXII. X runs south to north, Y west to east.
// All cut heights and the spacing of the foundation walls are illustrative.
function greatBathModel(boxes,view='court') {
  const basinDepth=2.4, court=.3+basinDepth, terrace='#c39d7a';
  const paved=(x,y,w,d,color=terrace)=>{
    box(boxes,x,y,0,w,d,court-.16,'#977254','brick');
    box(boxes,x,y,court-.16,w,d,.16,color,'paver');
    return boxes.at(-1);
  };
  if(view!=='foundations')greatBathEastRange(boxes,court,paved,view==='east');
  if(view==='east')return;

  basin(boxes,0,0,13,8,basinDepth,{oppositeStairs:true,finish:'bath'});
  for(const x of [3.51,9.04])box(boxes,x,2.16,.3,.45,3.68,.20,'#bd8865','brick');
  paved(-1.7,-1.7,16.4,1.7);
  for(const x of [-1.7,13])paved(x,0,1.7,8);

  // Vol. I, pp. 135–136. The four east cross-walls support the paving.
  // Only the cutaway removes the paving and lowers the fill to expose them.
  const cut=view==='foundations', top=court-.16;
  const supports=[-1.7,1.34,4.55,7.76,10.97,14.25];
  for(const [i,x] of supports.entries()) {
    box(boxes,x,8,0,.45,1.7,top,'#985939','brick');
    if(i>0) {
      const left=supports[i-1]+.45;
      box(boxes,left,8,0,x-left,1.7,cut?top-.48:top,'#b29c76','mud-brick');
    }
  }
  if(cut)return;
  box(boxes,-1.7,8,top,16.4,1.7,.16,terrace,'paver');

  // Truncated south range with Passage 3 between its paired paved chambers.
  paved(-5.4,-1.7,3.7,11.4);
  paved(-8.6,-1.7,3.2,16.7);
  for(const y of [1.7,11.6]) {
    box(boxes,-8.6,y,court,1.2,.28,.68,brick,'brick');
    box(boxes,-6.4,y,court,1,.28,.68,brick,'brick');
  }
  for(const [y,length] of [[-1.7,4.8],[4.3,5.4],[10.9,4.1]]) {
    box(boxes,-8.6,y,court,.30,length,.68,brick,'brick');
  }
  for(const y of [-1.7,14.72])box(boxes,-8.3,y,court,2.9,.28,.68,brick,'brick');
  for(const y of [-1.42,11.88])box(boxes,-5.68,y,court,.28,2.84,.68,brick,'brick');
  for(const x of [-.9,1.65,4.2,6.75,9.3,11.85,14.35])for(const y of [-1.55,9.17]) {
    box(boxes,x,y,court,.34,.38,.48,'#ae805e','brick');
  }
}

function greatBathEastRange(boxes,court,paved,closeUp) {
  const wall=(x,y,w,d,h=.85,color=brick)=>box(boxes,x,y,court,w,d,h,color,'brick');
  const infill='#82583f';
  // Passage 12 and four chambers. The dark patches mark blocked doors.
  const passage=paved(-5.4,9.7,17.5,1.5,'#d5b58c');
  // Put each number on the passage beside its chamber so it never covers the well.
  if(closeUp)passage.labels=[-3,1.55,6.05,10.1].map((x,i)=>({point:[x,10.45,court],text:String(13+i)}));
  paved(-5.4,11.2,17.5,3.8);
  for(const x of [-5.4,-.9,3.7,8.1,11.8])wall(x,11.2,.30,3.51);
  wall(-5.4,14.71,13.8,.29);
  wall(-4.1,11.2,3.2,.28,.42); // Damaged west wall of 13
  wall(-.6,11.2,1,.28,.85,infill);
  wall(.4,11.2,3.3,.28);
  wall(5,11.2,3.1,.28);

  // Chamber 15. A gap through the partition and a brick-capped, disused chute.
  wall(4,13.03,1,.24,.68);
  wall(6.2,13.03,1.9,.24,.68);
  wall(5.1,14.04,1.78,.67,.32);
  box(boxes,5.1,14.04,court+.32,1.78,.67,.08,'#d8ad83','paver');

  // Chamber 16. Narrow street access, blocked passage door, two low openings.
  wall(8.4,14.71,.18,.29);
  wall(9.3,14.71,2.8,.29);
  wall(8.4,11.2,.72,.28,.85,infill);
  for(const [x,w] of [[9.12,.51],[10.01,.81],[11.2,.6]])wall(x,11.2,w,.28);
  for(const x of [9.63,10.82])box(boxes,x,11.2,court+.2,.38,.28,.65,brick,'brick');
  // Both concentric rings fit within the room, clear of the passage wall.
  boxes.push({well:[10.10,13.09,court,1.39,1.54,.16]});
  boxes.push({well:[10.10,13.09,court,.94,1.12,.58,true]});
}

function greatBathContext() {
  return `<section><h4>East chambers and well</h4>
    <p>The model combines surviving features from different phases. Passage 12 runs between the tank court and Chambers 13–16. The doorway to 13 barely survived. The excavators found the doorway to 14 blocked. In 15 a partition divided the room, and builders later filled a water chute to form a recess or bench. Whether anyone used these chambers to change clothes remains unknown.</p>
    <p>Chamber 16 held a wedge-brick well and a separate outer ring. Its passage door was blocked. The excavators found two openings low in the wall but could trace neither to the tank. How the tank was filled remains uncertain.</p>
    <p><a href="https://ignca.gov.in/Asi_data/70897.pdf#page=62" target="_blank" rel="noopener">Ardeleanu-Jansen et al., p. 62, Plate 6</a> ·
    <a href="https://ignca.gov.in/Asi_data/70897.pdf#page=63" target="_blank" rel="noopener">Access and section, Plates 8–9</a> ·
    <a href="https://archive.org/details/in.ernet.dli.2015.722/page/n177/mode/1up" target="_blank" rel="noopener">Marshall, vol. I, pp. 135–136</a> ·
    <a href="https://archive.org/details/in.ernet.dli.2015.722/page/n180/mode/1up" target="_blank" rel="noopener">Chambers, pp. 138–139</a> ·
    <a href="https://archive.org/details/in.ernet.dli.2015.722/page/n184/mode/1up" target="_blank" rel="noopener">Well and filling, p. 142</a> ·
    <a href="https://ignca.gov.in/Asi_data/48270.pdf#page=27" target="_blank" rel="noopener">Plan, Plate XXII</a> ·
    <a href="https://ignca.gov.in/Asi_data/48270.pdf#page=32" target="_blank" rel="noopener">Well, Plate XXV(b)</a></p></section>`;
}

const bathViews={
  court:['Paved court','The paved walk covers the mud-filled foundation cells beside the tank. Look for the east chambers along the side with the circular well.'],
  foundations:['Buried foundations','Cutaway along the east side. Four cross-walls and mud-filled cells supported the walk. This view removes the paving and lowers the fill to expose the masonry.'],
  east:['East chambers','Numbers along Passage 12 mark each chamber. Dark brick marks blocked doors in 14 and 16. Look for the partition in 15 and the two rings of the well in 16.']
};

// The same views work in Architecture, the object record and the OBJ viewer.
function bindBathViews(canvas,yaw,zoom,redraw,pitch) {
  const panel=document.createElement('div');
  panel.hidden=true;
  panel.className='bath-views';
  panel.innerHTML='<label>Great Bath view <select>'+options(Object.entries(bathViews).map(([key,[title]])=>[key,title]))+
    '</select></label><p class="canvas-note" role="status"></p>';
  canvas.after(panel);
  const select=panel.querySelector('select'), note=panel.querySelector('p');
  const describe=()=>{note.textContent=bathViews[select.value][1];};
  select.onchange=()=>{
    describe();
    yaw.value=select.value==='court'?35:select.value==='east'?180:0;
    zoom.value=1;
    if(pitch)pitch.value=select.value==='court'?32:55;
    modelCameras.get(canvas).touch();
    redraw();
  };
  return type=>{
    const hide=type!=='bath';
    if(panel.hidden!==hide) {
      panel.hidden=hide;
      select.value='court';
      describe();
    }
    return select.value;
  };
}

function bindMonument(canvas,slider,getType,waterControl,cameraId) {
  const viewFor=bindBathViews(canvas,slider,$('#'+cameraId+'Zoom'),draw);
  function draw() {
    const type=getType(), view=viewFor(type);
    const pitch=type==='bath' && view!=='court'?55:39;
    renderModel(canvas,modelFor(type,{view}),+slider.value,pitch);
  }
  const dispose=bindCanvas(canvas,slider,draw,waterControl,cameraId);
  draw();
  return dispose;
}
// The ordinary house is a composite teaching plan. Keep excavated and
// design-studio records independent of these hypothetical furnishings.
function courtyardModel(arr) {
  house(arr);
  for(const b of arr) {
    if(b.c===brick){b.material='brick';b.h=1.6;}
    else b.material='paver';
  }
  const z=.25;
  // An internal water point and a raised washing surface with an outlet.
  arr.push({well:[4.85,6.95,z,.56,.83,.81,true]});
  box(arr,6.3,6.16,z,2.02,1.84,.18,'#c58b62','edge-brick');
  for(const x of [6.3,8.16])box(arr,x,6.16,.43,.16,1.84,.10,brick,'brick');
  for(const x of [7.21,7.57])box(arr,x,4.7,z,.12,1.46,.14,brick,'brick');
  box(arr,7.33,4.7,z,.24,1.46,.035,'#896a54');
  // Storage stands, fired pots, an open hearth and grinding equipment.
  box(arr,.4,2,z,1.90,1.1,.24,brick,'brick');
  for(const [x,y,base,scale] of [[.90,2.58,.49,.78],[1.79,2.6,.49,.71],[1.1,3.96,z,.84],
    [10.8,6.07,z,.72],[9.67,7.4,z,.52],[5.8,6.12,z,.4]])arr.push({pot:[x,y,base,scale]});
  box(arr,9.78,6.24,z,.97,.9,.12,'#624638');
  for(const x of [9.64,10.64])box(arr,x,6.15,z,.16,1.1,.34,dark,'small-brick');
  box(arr,9.8,7.09,z,.84,.16,.34,dark,'small-brick');
  box(arr,.74,6.38,z,1.36,.77,.15,'#897868','stone');
  box(arr,1.29,6.48,.4,.32,.57,.13,'#ad9d83');
  for(let i=0;i<8;i++)box(arr,10.49,1.87+i*.34,z,1,.34,.21*(i+1),'#b8805a','brick');
  // Low walls allow inspection. The floor above this stair has been omitted.
  box(arr,10.27,1.87,z,.22,2.72,1.68,brick,'brick');
}

function wellModel(arr) {
  box(arr,0,0,0,7,6,.38,'#d1a77c','paver');
  arr.push({well:[3.24,3.24,.38,1.04,1.49,1.35,true,8]});
  box(arr,0,0,.38,7,.32,1.25,brick,'brick');
  box(arr,0,.32,.38,.32,5.68,1.25,brick,'brick');
  for(const [x,y,s] of [[5.52,1.19,.95],[4.53,1,.54],[1.22,4.38,.75]])arr.push({pot:[x,y,.38,s]});
  box(arr,5.18,2.61,.38,1.36,1.86,.21,'#b9825b','edge-brick');
  for(const x of [5.6,6.0])box(arr,x,4.47,.38,.16,1.53,.12,dark,'small-brick');
}

// A stepped longitudinal fall, a side connection, and removable stone
// covers. The model is a construction diagram, not a hydraulic survey.
function streetSection(arr,opened=.62) {
  box(arr,0,0,0,12,7,.25,'#af8963','mud-brick');
  for(const [x,w] of [[0,2.3],[3.1,8.9]])box(arr,x,0,.25,w,3,.81,'#ca9c74','paver');
  box(arr,0,4.1,.25,12,2.9,.81,'#ca9c74','paver');
  for(const [x,w] of [[0,1.22],[2.02,2.28],[5.35,6.65]])box(arr,x,6.38,1.06,w,.52,1.56,brick,'brick');
  for(const [x,w] of [[0,2.3],[3.1,8.9]])box(arr,x,.18,1.06,w,.38,1.28,brick,'brick');
  box(arr,2.3,0,.25,.8,3.2,.32,'#655042','brick');
  for(const x of [2.3,2.92])box(arr,x,0,.57,.18,3.2,.49,brick,'brick');
  box(arr,2.48,0,.57,.44,3.28,.04,'#487c7a');
  for(const [x,w] of [[0,2.3],[3.1,8.9]])box(arr,x,3,.25,w,.24,.81,brick,'brick');
  box(arr,0,3.86,.25,12,.24,.81,brick,'brick');
  for(let i=0;i<12;i++) {
    const bed=.30-i*.018;
    box(arr,i,3.24,.25,1,.62,bed,'#754d37','edge-brick');
    box(arr,i,3.24,.25+bed,1,.62,.055,'#477e7d');
    // Stagger the lifts and keep the same outer bounds at every step.
    const t=Math.min(1,Math.max(0,opened*4-i*3/11));
    const slide=Math.min(1,Math.max(0,(t-.18)/.64));
    const lift=Math.sin(Math.PI*t)*.57;
    box(arr,i+.02,2.96+1.74*slide,1.06+lift,.95,1.18,.14,i%3?'#b9a486':'#a99476');
  }
}

function modelFor(type,config) {
  const a=[];
  switch(type) {
    case 'house':
      if(config?.w)house(a,0,0,config.w,config.d,config.rooms,config.water);
      else courtyardModel(a);
      break;
    case 'bath':greatBathModel(a,config?.view);break;
    case 'drain':streetSection(a,config?.opened);break;
    case 'reservoir':
      basin(a,0,0,13,7,2.8,{finish:'reservoir'});
      basin(a,15,1,7,5,1.8,{finish:'reservoir'});
      box(a,13,2,0,2,1,.3,water);
      for(const y of [1.68,3])box(a,13,y,0,2,.32,.72,stone,'stone');
      break;
    case 'well':wellModel(a);break;
    case 'gate':
      box(a,0,0,0,13,8,.3,sand,'paver');
      for(const x of [0,8.5]) {
        box(a,x,0,.3,4.5,2,3.6,stone,'stone');
        box(a,x,0,3.9,4.5,2,.2,'#c8b699','paver');
      }
      box(a,3.6,0,4.1,5.8,2,.55,stone,'stone');
      for(const x of [0,12])box(a,x,2,.3,1,6,3,stone,'stone');
      for(let i=0;i<4;i++)box(a,4.5,1.7+i*.46,.3,4,.46,.18*(4-i),stone,'stone');
      break;
    case 'storage':
      box(a,0,0,0,12,8,.65,stone,'stone');
      for(let i=0;i<3;i++)for(let j=0;j<2;j++)for(let k=0;k<4;k++)
        box(a,.5+i*4+.8*k,.5+j*4,.65,.59,3,1.1,brick,'brick');
      break;
    case 'dock':
      basin(a,0,0,18,8,1.5);
      for(const b of a)if(b.c===brick)b.material='brick';
      break;
    case 'brick':
      for(let k=0;k<4;k++)for(let i=0;i<3;i++)for(let j=0;j<2;j++)
        box(a,i*2.04+(k%2)*.5,j*1.04,k*.52,2,1,.5,k%2?dark:brick);
      break;
    default:
      box(a,0,0,0,32,26,.2,sand);
      if(type==='city-dholavira') {
        for(const y of [0,25])box(a,0,y,0,32,1,2,stone,'stone');
        for(const x of [0,31])box(a,x,1,0,1,24,2,stone,'stone');
        for(const y of [2,15])basin(a,20,y,9,7,1.8);
        house(a,3,3,13,10);house(a,3,15,13,8);
      } else {
        for(let i=0;i<2;i++)for(let j=0;j<2;j++)house(a,2+i*16,2+j*13,12,10);
        if(type==='city-mohenjo')basin(a,14.25,9,3.5,6,1,{oppositeStairs:true});
        else box(a,14.25,7,0,3.5,12,.8,stone,'stone');
      }
      for(const building of a.slice(1)) {
        building.z+=.2;
        if(building.c===brick)building.material='brick';
      }
  }
  if(Number.isFinite(config?.level)) {
    const level=Math.min(1,Math.max(.05,config.level));
    for(const part of a)if(part.pool)part.h=part.clearance*level;
  }
  return a;
}
const architectureMeshes=new WeakMap();
function renderModel(canvas,boxes,angle,pitch=28) {
  const key=JSON.stringify(boxes);
  let cached=architectureMeshes.get(canvas);
  if(cached?.key!==key) {
    cached={key,mesh:prepareMesh(boxMesh(boxes))};
    architectureMeshes.set(canvas,cached);
  }
  meshDraw(canvas,cached.mesh,angle,pitch,+(modelCameras.get(canvas)?.zoom.value??1));
}
let modelIndex=0,modelType='house';
function modelInfo(i){const a=D.architecture[i];$('#architectureDetail').innerHTML='<div class="tag">Schematic reconstruction</div><h3>'+esc(a[0])+'</h3><p>'+esc(a[2])+'</p><p>'+esc(a[3])+'</p><div class="reflection">'+esc(a[4])+'</div>'+refs(a[5])+(a[6]==='bath'?greatBathContext():'')}
function rotationAfterDrag(value,delta) {
  return ((value+delta)%360+360)%360;
}
function bindModelPointer(canvas,onDrag,onPinch,onTap) {
  const contacts=new Map();
  const gap=()=>{
    const [a,b]=contacts.values();
    return Math.hypot(a.x-b.x,a.y-b.y);
  };
  canvas.onpointerdown=e=>{
    if(e.button!==0 || contacts.size===2)return;
    for(const contact of contacts.values())contact.tap=false;
    if(contacts.size===1 && (!onPinch || e.pointerType!=='touch' ||
      contacts.values().next().value.type!=='touch'))return;
    contacts.set(e.pointerId,{x:e.clientX,y:e.clientY,type:e.pointerType,tap:Boolean(onTap)});
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    const contact=contacts.get(e.pointerId);
    if(!contact)return;
    const before=contacts.size===2?gap():null;
    const dx=e.clientX-contact.x, dy=e.clientY-contact.y;
    if(contact.tap && Math.hypot(dx,dy)<5)return;
    contact.tap=false;
    contact.x=e.clientX;
    contact.y=e.clientY;
    if(before===null)onDrag(dx,dy);
    else if(before>0)onPinch(gap()/before);
  };
  canvas.onpointerup=e=>{
    const contact=contacts.get(e.pointerId);
    contacts.delete(e.pointerId);
    if(contact?.tap && Math.hypot(e.clientX-contact.x,e.clientY-contact.y)<5)onTap(e);
  };
  canvas.onpointercancel=canvas.onlostpointercapture=e=>contacts.delete(e.pointerId);
}
function bindCanvas(canvas,slider,draw,waterControl,cameraId) {
  const camera=bindIdleCamera(canvas,{yaw:slider,zoom:$('#'+cameraId+'Zoom'),orbit:$('#'+cameraId+'Orbit'),draw});
  const interaction=waterControl?bindWaterView(canvas,waterControl,draw):null;
  bindModelPointer(canvas,dx=>{
    slider.value=rotationAfterDrag(+slider.value,dx*.7);
    draw();
  },camera.pinch,interaction?.tap);
  const observer=new ResizeObserver(draw);
  observer.observe(canvas);
  return ()=>{
    observer.disconnect();
    interaction?.cleanup();
    camera.cleanup();
  };
}
function studio(){return head('studio')+'<div class="notice">This first version uses an on-device rule-based design engine, not a trained generative AI. Results are modern conceptual sketches, not structural drawings or exact Harappan reconstructions.</div><div class="split"><div class="glass card"><h3>Describe your house</h3><form id="designForm"><div class="formgrid"><label>Plot width (m)<input id="plotW" type="number" min="8" max="40" value="14" required></label><label>Plot depth (m)<input id="plotD" type="number" min="8" max="40" value="18" required></label><label>Household rooms<select id="rooms"><option>4</option><option>5</option><option>6</option></select></label><label>Climate<select id="climate"><option>Hot and dry</option><option>Humid</option><option>Temperate</option></select></label><label>Water feature<select id="water"><option value="yes">Courtyard basin</option><option value="no">No basin</option></select></label><label>Inspiration<select id="inspiration"><option>Mohenjo-daro</option><option>Harappa</option><option>Dholavira</option></select></label></div><label>Design priorities<textarea id="brief" rows="3" placeholder="e.g. privacy, workshop, shade, family gathering"></textarea></label><button class="primary" type="submit">Generate concept</button></form><div id="designNotes" class="subhead"></div></div><div class="glass card"><canvas class="canvas" id="houseModel" aria-label="Custom schematic house model"></canvas><label>Rotate<input id="houseRotation" type="range" min="0" max="360" step=".1" value="35"></label><div class="toolbar">'+modelCameraExtras('studio')+'<button id="exportDesign">Download concept</button></div><div id="floorPlan"></div></div></div>'}
function planSvg(c){const l=layoutRooms(c.w,c.d,c.rooms),sx=270/c.w,sy=210/c.d,b=houseWaterFeature(c.w,c.d);return '<div class="eyebrow">'+c.rooms+' room concept</div><svg viewBox="0 0 300 240" style="width:100%;max-height:280px" role="img" aria-label="'+c.rooms+' room courtyard concept"><rect x="15" y="15" width="270" height="210" fill="#e5d2b1" stroke="#654b36"/>'+l.rooms.map(r=>'<rect x="'+(15+r.x*sx)+'" y="'+(15+r.y*sy)+'" width="'+r.w*sx+'" height="'+r.d*sy+'" fill="#c9a47f" stroke="#654b36"/><text data-room-label="'+r.id+'" x="'+(15+(r.x+r.w/2)*sx)+'" y="'+(15+(r.y+r.d/2)*sy)+'" text-anchor="middle" font-size="11" fill="#302820">Room '+r.id+'</text>').join('')+'<text x="150" y="113" text-anchor="middle" font-size="12">Courtyard</text>'+(c.water?'<rect x="'+(15+b.x*sx)+'" y="'+(15+b.y*sy)+'" width="'+b.w*sx+'" height="'+b.d*sy+'" fill="#709b9b"/>':'')+'</svg>'}
function generateDesign(){const w=+$('#plotW').value,d=+$('#plotD').value,rooms=+$('#rooms').value,climate=$('#climate').value,waterFeature=$('#water').value==='yes',inspiration=$('#inspiration').value,brief=$('#brief').value.trim();if(!Number.isFinite(w)||!Number.isFinite(d)||w<8||d<8||w>40||d>40)return;let notes=['Use a central open courtyard to organize rooms and admit light.','Create a privacy buffer at the street entrance.','Plan maintainable drainage and contemporary water treatment.',climate==='Hot and dry'?'Prioritize shade, thermal mass and safe ventilation.':climate==='Humid'?'Prioritize cross-ventilation, moisture-resistant construction and rain drainage.':'Balance solar access with controlled ventilation.',inspiration==='Dholavira'?'Use stone-inspired finishes and conceptual rainwater harvesting.':'Use modular brick-inspired finishes.'];if(waterFeature)notes.push('Include a shallow decorative basin with modern safety and maintenance provisions.');if(/workshop|craft/i.test(brief))notes.push('Reserve an adaptable craft room near the entrance.');if(/privacy/i.test(brief))notes.push('Screen direct views into living rooms from the entry.');if(/garden|plant/i.test(brief))notes.push('Include courtyard planting appropriate to the climate.');studioDesign={w,d,rooms,climate,water:waterFeature,inspiration,brief,notes};$('#designNotes').innerHTML='<h3>Your concept</h3><p>'+w*d+' m² plot · '+rooms+' conceptual rooms</p><ul>'+notes.map(n=>'<li>'+esc(n)+'</li>').join('')+'</ul><p class="muted">Room count is a program target, not a dimensioned floor plan. Consult a licensed architect and local building codes.</p>';$('#floorPlan').innerHTML=planSvg(studioDesign);modelCameras.get($('#houseModel'))?.touch();renderModel($('#houseModel'),modelFor('house',studioDesign),+$('#houseRotation').value)}
