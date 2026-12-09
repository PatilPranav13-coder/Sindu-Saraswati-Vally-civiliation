'use strict';
function architecture(){return head('architecture')+'<p class="toolbar"><a class="button primary" href="#object-great-bath">Explore the Great Bath water system</a><a class="button" href="#encyclopedia">Full monument histories</a></p>'+'<div class="split"><div class="glass card"><canvas id="model" class="canvas" aria-label="Interactive schematic 3D model"></canvas><div class="toolbar"><label for="rotation">Rotate model</label><input id="rotation" type="range" min="0" max="360" value="35"><button id="resetModel">Reset view</button></div>'+waterControls('architectureWater')+basinEngineeringControls('architectureEngineering')+'<p class="canvas-note">Drag horizontally or use the slider. Original illustrative geometry; not a measured excavation model.</p></div><div class="glass card" id="architectureDetail"></div></div><div class="grid subhead">'+D.architecture.map((a,i)=>card(a[0],a[3],'<div class="tag">'+esc(a[1])+'</div>'+btn('Inspect in 3D','architecture',i)+refs(a[5]))).join('')+'</div><h2 class="subhead">City layout studies</h2><div class="grid">'+[['Harappa','Mounds, workshops and residential blocks','city-harappa'],['Mohenjo-daro','Great Bath, streets, houses and wells','city-mohenjo'],['Dholavira','Walled enclosures and reservoirs','city-dholavira']].map((x,i)=>card(x[0],x[1],btn('View conceptual city model','city',i))).join('')+'</div>'}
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
  const basinId=arr.length;
  const part=(kind,...dimensions)=>{
    box(arr,...dimensions);
    if(finish)Object.assign(arr.at(-1),{basinId,basinPart:kind});
  };
  box(arr,x,y,0,w,d,floor,sand);
  box(arr,x+rim,y+rim,floor,w-2*rim,d-2*rim,.1,finish?'#5f9293':water);
  if(finish)Object.assign(arr.at(-1),{pool:true,basinId,rimHeight:h});

  const perimeter=[
    [x,y,w,rim],[x,y+d-rim,w,rim],
    [x,y+rim,rim,d-2*rim],[x+w-rim,y+rim,rim,d-2*rim]
  ];
  const coping=finish ? .12 : 0;
  for(const [index,[left,front,width,depth]] of perimeter.entries()) {
    const wall=index===1?'cutaway':'wall';
    part(wall,left,front,floor,width,depth,h-coping,wallColor,wallMaterial);
    if(coping)part(wall,left,front,floor+h-coping,width,depth,coping,stepColor,'paver');
  }
  const count=isBath?7:5;
  const tread=Math.min(isBath ? .43 : .35,(w-2*rim)/(2*count));
  const front=y+d*(finish ? .27 : .25);
  const stairWidth=d*(finish ? .46 : .5);
  for(let i=0;i<count;i++) {
    const height=h*(1-i/count);
    part('step',x+rim+i*tread,front,floor,tread,stairWidth,height,stepColor,wallMaterial);
    if(oppositeStairs)part('step',x+w-rim-(i+1)*tread,front,floor,tread,stairWidth,height,stepColor,wallMaterial);
  }
}

function greatBathModel(boxes) {
  // Approximate 12 by 7 metre tank interior, with a stairway at each short end.
  basin(boxes,0,0,13,8,2.4,{oppositeStairs:true,finish:'bath'});
  box(boxes,-1.7,-1.7,-.3,16.4,11.4,.3,'#a08065','stone');
  const terrace='#c39d7a';
  box(boxes,-1.7,-1.7,0,16.4,1.7,.24,terrace,'paver');
  box(boxes,-1.7,8,0,16.4,1.7,.24,terrace,'paver');
  box(boxes,-1.7,0,0,1.7,8,.24,terrace,'paver');
  box(boxes,13,0,0,1.7,8,.24,terrace,'paver');
}
function modelFor(type,config){const a=[];switch(type){case 'house':house(a,0,0,config?.w??12,config?.d??10,config?.rooms??4,config?.water);break;case 'bath':greatBathModel(a);break;case 'drain':box(a,0,0,0,12,8,.3,sand);box(a,0,0,.3,12,2,2.8);box(a,0,6,.3,12,2,2.8);box(a,0,3,.3,12,1,.35,water);for(let i=0;i<10;i++)box(a,i*1.2,3,.75,1,1,.2,stone);break;case 'reservoir':basin(a,0,0,13,7,2.8,{finish:'reservoir'});basin(a,15,1,7,5,1.8,{finish:'reservoir'});box(a,12,2,0,4,1,.3,water);break;case 'well':box(a,0,0,0,7,7,.25,sand);for(let i=0;i<20;i++){let t=i*Math.PI/10;box(a,3+Math.cos(t)*2,3+Math.sin(t)*2,.25,.65,.65,2.4)}box(a,2,2,.27,2.4,2.4,.1,water);break;case 'gate':box(a,0,0,0,13,8,.3,sand);box(a,0,0,.3,4,2,3.6,stone);box(a,8,0,.3,5,2,3.6,stone);box(a,3,0,3.2,6,2,1,stone);box(a,0,0,.3,1,8,3,stone);box(a,12,0,.3,1,8,3,stone);break;case 'storage':box(a,0,0,0,12,8,.65,stone);for(let i=0;i<3;i++)for(let j=0;j<2;j++)box(a,.5+i*4,.5+j*4,.65,3,3,1.1);break;case 'dock':basin(a,0,0,18,8,1.5);break;case 'brick':for(let k=0;k<4;k++)for(let i=0;i<3;i++)for(let j=0;j<2;j++)box(a,i*2.04+(k%2)*.5,j*1.04,k*.52,2,1,.5,k%2?dark:brick);break;default:box(a,0,0,0,32,26,.2,sand);if(type==='city-dholavira'){box(a,0,0,0,32,1,2,stone);box(a,0,25,0,32,1,2,stone);box(a,0,1,0,1,24,2,stone);box(a,31,1,0,1,24,2,stone);basin(a,20,2,9,7,1.8);basin(a,20,15,9,7,1.8);house(a,3,3,13,10);house(a,3,15,13,8)}else{for(let i=0;i<2;i++)for(let j=0;j<2;j++)house(a,2+i*16,2+j*13,12,10);if(type==='city-mohenjo')basin(a,14.25,9,3.5,6,1,{oppositeStairs:true});else box(a,14.25,7,0,3.5,12,.8,stone)}
for(const building of a.slice(1))building.z+=.2;
}
return a}
const architectureMeshes=new WeakMap();
function renderModel(canvas,boxes,angle) {
  const key=JSON.stringify(boxes);
  let cached=architectureMeshes.get(canvas);
  if(cached?.key!==key) {
    cached={key,boxes};
    architectureMeshes.set(canvas,cached);
  }
  const displayed=basinStudyBoxes(canvas,cached.boxes,key);
  if(cached.displayed!==displayed) {
    cached.displayed=displayed;
    cached.mesh=prepareMesh(boxMesh(displayed));
  }
  meshDraw(canvas,cached.mesh,angle,28,1);
}
let modelIndex=0,modelType='house';
function modelInfo(i){const a=D.architecture[i];$('#architectureDetail').innerHTML='<div class="tag">Schematic reconstruction</div><h3>'+esc(a[0])+'</h3><p>'+esc(a[2])+'</p><p>'+esc(a[3])+'</p><div class="reflection">'+esc(a[4])+'</div>'+refs(a[5])}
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
function bindCanvas(canvas,slider,draw,waterControl,engineeringControl) {
  bindBasinEngineering(canvas,engineeringControl,draw);
  const interaction=waterControl?bindWaterView(canvas,waterControl,draw):null;
  bindModelPointer(canvas,dx=>{
    slider.value=rotationAfterDrag(+slider.value,dx*.7);
    draw();
  },null,interaction?.tap);
  slider.oninput=draw;
  const observer=new ResizeObserver(draw);
  observer.observe(canvas);
  return ()=>{
    observer.disconnect();
    interaction?.cleanup();
  };
}
function studio(){return head('studio')+'<div class="notice">This first version uses an on-device rule-based design engine, not a trained generative AI. Results are modern conceptual sketches, not structural drawings or exact Harappan reconstructions.</div><div class="split"><div class="glass card"><h3>Describe your house</h3><form id="designForm"><div class="formgrid"><label>Plot width (m)<input id="plotW" type="number" min="8" max="40" value="14" required></label><label>Plot depth (m)<input id="plotD" type="number" min="8" max="40" value="18" required></label><label>Household rooms<select id="rooms"><option>4</option><option>5</option><option>6</option></select></label><label>Climate<select id="climate"><option>Hot and dry</option><option>Humid</option><option>Temperate</option></select></label><label>Water feature<select id="water"><option value="yes">Courtyard basin</option><option value="no">No basin</option></select></label><label>Inspiration<select id="inspiration"><option>Mohenjo-daro</option><option>Harappa</option><option>Dholavira</option></select></label></div><label>Design priorities<textarea id="brief" rows="3" placeholder="e.g. privacy, workshop, shade, family gathering"></textarea></label><button class="primary" type="submit">Generate concept</button></form><div id="designNotes" class="subhead"></div></div><div class="glass card"><canvas class="canvas" id="houseModel" aria-label="Custom schematic house model"></canvas><label>Rotate<input id="houseRotation" type="range" min="0" max="360" value="35"></label><div class="toolbar"><button id="exportDesign">Download concept</button></div><div id="floorPlan"></div></div></div>'}
function planSvg(c){const l=layoutRooms(c.w,c.d,c.rooms),sx=270/c.w,sy=210/c.d,b=houseWaterFeature(c.w,c.d);return '<div class="eyebrow">'+c.rooms+' room concept</div><svg viewBox="0 0 300 240" style="width:100%;max-height:280px" role="img" aria-label="'+c.rooms+' room courtyard concept"><rect x="15" y="15" width="270" height="210" fill="#e5d2b1" stroke="#654b36"/>'+l.rooms.map(r=>'<rect x="'+(15+r.x*sx)+'" y="'+(15+r.y*sy)+'" width="'+r.w*sx+'" height="'+r.d*sy+'" fill="#c9a47f" stroke="#654b36"/><text data-room-label="'+r.id+'" x="'+(15+(r.x+r.w/2)*sx)+'" y="'+(15+(r.y+r.d/2)*sy)+'" text-anchor="middle" font-size="11" fill="#302820">Room '+r.id+'</text>').join('')+'<text x="150" y="113" text-anchor="middle" font-size="12">Courtyard</text>'+(c.water?'<rect x="'+(15+b.x*sx)+'" y="'+(15+b.y*sy)+'" width="'+b.w*sx+'" height="'+b.d*sy+'" fill="#709b9b"/>':'')+'</svg>'}
function generateDesign(){const w=+$('#plotW').value,d=+$('#plotD').value,rooms=+$('#rooms').value,climate=$('#climate').value,waterFeature=$('#water').value==='yes',inspiration=$('#inspiration').value,brief=$('#brief').value.trim();if(!Number.isFinite(w)||!Number.isFinite(d)||w<8||d<8||w>40||d>40)return;let notes=['Use a central open courtyard to organize rooms and admit light.','Create a privacy buffer at the street entrance.','Plan maintainable drainage and contemporary water treatment.',climate==='Hot and dry'?'Prioritize shade, thermal mass and safe ventilation.':climate==='Humid'?'Prioritize cross-ventilation, moisture-resistant construction and rain drainage.':'Balance solar access with controlled ventilation.',inspiration==='Dholavira'?'Use stone-inspired finishes and conceptual rainwater harvesting.':'Use modular brick-inspired finishes.'];if(waterFeature)notes.push('Include a shallow decorative basin with modern safety and maintenance provisions.');if(/workshop|craft/i.test(brief))notes.push('Reserve an adaptable craft room near the entrance.');if(/privacy/i.test(brief))notes.push('Screen direct views into living rooms from the entry.');if(/garden|plant/i.test(brief))notes.push('Include courtyard planting appropriate to the climate.');studioDesign={w,d,rooms,climate,water:waterFeature,inspiration,brief,notes};$('#designNotes').innerHTML='<h3>Your concept</h3><p>'+w*d+' m² plot · '+rooms+' conceptual rooms</p><ul>'+notes.map(n=>'<li>'+esc(n)+'</li>').join('')+'</ul><p class="muted">Room count is a program target, not a dimensioned floor plan. Consult a licensed architect and local building codes.</p>';$('#floorPlan').innerHTML=planSvg(studioDesign);renderModel($('#houseModel'),modelFor('house',studioDesign),+$('#houseRotation').value)}
