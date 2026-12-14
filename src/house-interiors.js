'use strict';

const interiorObjectKinds={
  floorjar:{color:'#ac7155',profile:[[0,.008],[.43,.008],[.45,.07],[.40,.13],[.33,.17],[.34,.21],[.27,.21],[.26,.16],[.32,.095],[.30,.03],[0,.022]]},
  pit:{color:'#7b5c4a',profile:[[0,.007],[.51,.007],[.58,.065],[.5,.065],[.43,.021],[0,.021]]},
  jar:{color:'#ab654a',profile:[[0,0],[.27,0],[.46,.18],[.5,.44],[.38,.65],[.22,.78],[.26,.84],[.17,.84],[.17,.74],[.31,.61],[.41,.38],[.3,.12],[0,.08]]},
  bowl:{color:'#bb8157',profile:[[0,0],[.24,0],[.36,.11],[.51,.33],[.46,.33],[.32,.15],[.22,.06],[0,.06]]},
  hearth:{color:'#814f3c',profile:[[0,0],[.56,0],[.56,.22],[.41,.22],[.41,.04],[0,.04]]},
  'column-hearth':{color:'#875a43',profile:[[0,0],[.56,0],[.56,.19],[.43,.19],[.42,.035],[.13,.035],[.11,.18],[0,.18]]},
  mortar:{color:'#908779',profile:[[0,0],[.39,0],[.49,.11],[.5,.31],[.27,.31],[.24,.13],[0,.13]]}
};

const interiorObjectMeshes=new Map();

function addInteriorObject(mesh,object) {
  const {kind,x,y,scale=1,depth=1}=object;
  if(!interiorObjectMeshes.has(kind)) {
    const profile=interiorObjectKinds[kind];
    let model;
    if(profile)model=profileMesh(profile.profile,{steps:28,color:profile.color});
    else {
      const boxes=[];
      if(kind==='well') {
        boxes.push({well:[0,0,0,.50,.70,.54,true]});
      } else if(kind==='jar-socket') {
        boxes.push({well:[0,0,0,.36,.5,.08,true]});
      } else if(kind==='brick-hearth' || kind==='rectangular-hearth') {
        box(boxes,-.48,-.40,0,.96,.80,.045,'#61483a');
        box(boxes,-.48,-.4,.045,.96,.15,.18,'#a46f50','small-brick');
        for(const x of [-.48,.33])box(boxes,x,-.25,.045,.15,.65,.18,'#a46f50','small-brick');
        if(kind==='rectangular-hearth')box(boxes,-.33,.26,.045,.66,.14,.12,'#a46f50','small-brick');
      } else if(kind==='drain') {
        box(boxes,-.54,-.17,0,1.08,.34,.06,'#665045');
        for(const y of [-.21,.14])box(boxes,-.54,y,0,1.08,.07,.14,'#aa7859','small-brick');
      } else if(kind==='platform' || kind==='paved-platform') {
        const paved=kind==='paved-platform';
        box(boxes,-.6,-.43,0,1.2,.86,.12,'#9e7456',paved?'small-brick':undefined);
        box(boxes,-.57,-.4,.12,1.14,.8,.04,'#c19873',paved?'small-brick':undefined);
      } else if(kind==='stairs') {
        for(let i=0;i<5;i++)box(boxes,-.65+i*.26,-.4,0,.26,.8,.12*(i+1),'#ab8062');
      } else if(kind==='weight') {
        box(boxes,-.24,-.24,0,.34,.34,.34,'#746f64');
        box(boxes,.18,-.09,0,.2,.2,.2,'#918878');
      } else if(kind==='chute') {
        box(boxes,-.56,-.08,0,1.12,.16,.09,'#58453b');
        box(boxes,.35,-.26,0,.32,.51,.21,'#92765e');
      } else if(kind==='stone') {
        box(boxes,-.29,-.18,0,.58,.36,.16,'#81786a');
        box(boxes,-.25,-.14,.16,.5,.28,.035,'#998e7d');
      } else if(kind==='cubby') {
        box(boxes,-.51,-.31,0,.09,.62,.52,'#a98165');
        box(boxes,.42,-.31,0,.09,.62,.52,'#a98165');
        for(const z of [0,.25,.49])box(boxes,-.42,-.31,z,.84,.62,.035,'#b48e71');
      } else if(kind==='jewellery') {
        for(const [x,y,c] of [[-.22,.1,'#ad6943'],[0,.18,'#b88e44'],[.22,.1,'#ad6943'],
          [-.3,-.08,'#b88e44'],[-.13,-.19,'#ad6943'],[.12,-.19,'#b88e44'],[.28,-.08,'#ad6943']]) {
          box(boxes,x,y,0,.09,.09,.06,c);
        }
      } else if(kind==='bin') {
        box(boxes,-.43,-.37,0,.86,.74,.045,'#8d7057');
        for(const edge of [-.37,.29])box(boxes,-.43,edge,.045,.86,.08,.33,'#ab8062','small-brick');
        for(const edge of [-.43,.35])box(boxes,edge,-.29,.045,.08,.58,.33,'#ab8062','small-brick');
      } else if(kind==='curved-bin') {
        for(let i=0;i<=8;i++) {
          const angle=Math.PI*i/8;
          box(boxes,.48*Math.cos(angle)-.07,.48*Math.sin(angle)-.07,0,.14,.14,.25,'#ab8062');
        }
      } else {
        throw new Error('Unknown interior object '+kind);
      }
      model=boxMesh(boxes);
    }
    interiorObjectMeshes.set(kind,model);
  }
  const model=interiorObjectMeshes.get(kind);
  const offset=mesh.vertices.length;
  for(const [u,v,z] of model.vertices)mesh.vertices.push([x+u*scale,y+v*scale*depth,.15+z*scale]);
  model.faces.forEach((face,i)=>{
    mesh.faces.push(face.map(id=>offset+id));
    mesh.colors.push(model.colors[i]);
    mesh.materials.push(model.materials?.[i]);
  });
}

function interiorMesh(record,selected,includeIllustrative) {
  const boxes=[];
  for(const room of record.rooms) {
    const [x,y,w,d]=room.bounds;
    const floor=room.id===selected?'#c78855':room.outside?'#c9ae88':'#e2c9a5';
    box(boxes,x,y,0,w,d,.15,floor,room.paving);
  }
  for(const [x,y,w,d] of record.walls)box(boxes,x,y,.15,w,d,.7,'#ad8263','mud-brick');
  // Continuous surfaces keep the passage and thresholds under the room highlights.
  for(const [x,y,w,d] of record.surfaces||[])box(boxes,x,y,0,w,d,.14,'#ccb18a');
  // These wall segments run along Y. Keep the sill solid, leaving a real
  // opening through the masonry, and leave any adjoining passage clear.
  for(const {x,y,w,d,offset,span,sill,head,height} of record.windows||[]) {
    const segment=(start,length,z,h)=>box(boxes,x,y+start,.15+z,w,length,h,'#ab7451','brick');
    segment(0,offset,0,height);
    segment(offset+span,d-offset-span,0,height);
    segment(offset,span,0,sill);
    segment(offset,span,head,height-head);
  }
  const model=boxMesh(boxes);
  record.walls.forEach(([x,y,w,d,angle],index)=>{
    if(!angle)return;
    const rad=angle*Math.PI/180, c=Math.cos(rad), s=Math.sin(rad);
    const cx=x+w/2, cy=y+d/2, offset=(record.rooms.length+index)*8;
    for(let i=offset;i<offset+8;i++) {
      const [vx,vy,z]=model.vertices[i], dx=vx-cx, dy=vy-cy;
      model.vertices[i]=[cx+dx*c-dy*s,cy+dx*s+dy*c,z];
    }
  });
  for(const room of record.rooms)for(const object of room.objects) {
    if(includeIllustrative || !object.illustrative)addInteriorObject(model,object);
  }
  return model;
}

function interiorSources(records) {
  const unique=new Set(records.flatMap(record=>record.sources.map(ref=>ref.id)));
  return [...unique].map(id=>{
    const source=HOUSE_SOURCES[id];
    return '<li><a href="'+esc(source.url)+'" target="_blank" rel="noopener">'+
      esc(source.author+' ('+source.year+'). '+source.title)+'</a></li>';
  }).join('');
}

function housePublicationSection() {
  return '<section class="glass card subhead" id="house-sources"><h3>Sources for Harappan house interiors</h3><ul>'+
    interiorSources(HOUSE_INTERIORS)+'</ul><p><a href="#house-interiors">See the modeled houses and room-level citations</a></p></section>';
}

function houseInteriorsPage() {
  const sites=new Set(HOUSE_INTERIORS.map(record=>record.site));
  const groups=[...sites].map(site=>'<optgroup label="'+esc(site)+'">'+
    options(HOUSE_INTERIORS.filter(r=>r.site===site).map(r=>[r.id,r.title]))+'</optgroup>').join('');
  return head('house-interiors')+
    '<p class="muted">'+HOUSE_INTERIORS.length+' houses and domestic contexts across '+sites.size+' sites</p>'+
    '<div class="split interior-view"><div class="glass card">'+
    '<label>Excavated house<select id="interiorHouse">'+
    groups+'</select></label>'+
    '<canvas class="canvas" id="interiorCanvas" aria-label="Roofless schematic of selected house" aria-describedby="interiorCaption"></canvas>'+
    '<p class="canvas-note" id="interiorCaption"></p><button type="button" id="interiorDetail" hidden></button>'+
    '<div class="model-controls"><label>Rotation<input type="range" min="0" max="360" step=".1" value="35" id="interiorYaw"></label>'+
    '<label>Elevation<input type="range" min="20" max="90" value="47" id="interiorPitch"></label>'+
    '<label>Zoom<input type="range" min=".5" max="2" step=".05" value="1" id="interiorZoom"></label></div>'+modelOrbitButton('interiorOrbit')+
    '<label class="interior-toggle"><input type="checkbox" id="interiorProps" checked> Show illustrative objects</label></div>'+
    '<div class="glass card"><h3 id="interiorTitle"></h3><p class="muted" id="interiorPlan"></p>'+
    '<div id="interiorRooms" class="interior-rooms" aria-label="Rooms and features" role="group"></div>'+
    '<div id="interiorEvidence"></div></div></div>'+
    '<section class="glass card subhead"><h3>Research sources</h3><div id="interiorSources"></div></section>';
}

function initHouseInteriors() {
  const canvas=$('#interiorCanvas'), select=$('#interiorHouse'), props=$('#interiorProps');
  const yaw=$('#interiorYaw'), pitch=$('#interiorPitch'), zoom=$('#interiorZoom');
  const rooms=$('#interiorRooms'), evidence=$('#interiorEvidence');
  const detailButton=$('#interiorDetail'), caption=$('#interiorCaption');
  let record, room, mesh, detail=null, previousView;
  const setDetail=next=>{
    if(next) {
      previousView=[yaw.value,pitch.value,zoom.value];
      yaw.value=next.yaw;
      pitch.value=next.pitch;
      zoom.value=1;
    } else if(detail) {
      [yaw.value,pitch.value,zoom.value]=previousView;
    }
    detail=next;
    detailButton.hidden=!record.detail;
    detailButton.textContent=detail?'Show whole house':record.detail?.label||'';
    caption.textContent=detail?.caption||'Drag to rotate. Select a room to highlight it.';
    if(detail) {
      const photo=record.visualReferences.find(r=>r.id===detail.reference);
      caption.insertAdjacentHTML('beforeend',' <a href="'+esc(photo.url)+'" target="_blank" rel="noopener">'+esc(photo.title)+'</a>');
    }
  };
  const draw=()=>meshDraw(canvas,mesh,+yaw.value,+pitch.value,+zoom.value);
  const camera=bindIdleCamera(canvas,{yaw,pitch,zoom,orbit:$('#interiorOrbit'),draw});
  const redraw=()=>{
    camera.touch();
    mesh=prepareMesh(interiorMesh(record,room.id,props.checked),detail);
    draw();
  };
  const showRoom=selected=>{
    if(detail && detail.room!==selected.id)setDetail(null);
    room=selected;
    for(const button of rooms.querySelectorAll('button')) {
      button.setAttribute('aria-pressed',String(button.dataset.room===room.id));
    }
    const objects=room.objects.map(object=>{
      const label=object.illustrative?'Illustrative placement':'Documented installation';
      const hidden=object.illustrative && !props.checked?' (hidden in model)':'';
      return '<li><strong>'+esc(label)+hidden+'</strong> · '+esc(object.label)+'</li>';
    });
    const reference=HOUSE_SOURCES[room.source||record.sources[0].id];
    evidence.innerHTML='<h4>'+esc(room.label)+'</h4>'+
      '<p><strong>Excavation evidence</strong> · '+esc(room.evidence)+'</p>'+
      '<p><strong>Possible use</strong> · '+esc(room.use)+'</p>'+
      (objects.length?'<ul>'+objects.join('')+'</ul>':'')+
      '<p class="muted"><a href="'+esc(reference.url)+'" target="_blank" rel="noopener">'+
      esc(room.locator)+'</a></p>';
    redraw();
  };
  const selectHouse=()=>{
    record=HOUSE_INTERIORS.find(r=>r.id===select.value)||HOUSE_INTERIORS[0];
    setDetail(null);
    $('#interiorTitle').textContent=record.title;
    $('#interiorPlan').textContent=record.planNote;
    rooms.replaceChildren(...record.rooms.map(r=>{
      const button=document.createElement('button');
      button.type='button';
      button.dataset.room=r.id;
      button.textContent=r.label;
      button.onclick=()=>showRoom(r);
      return button;
    }));
    $('#interiorSources').innerHTML='<ul>'+record.sources.map(ref=>{
      const s=HOUSE_SOURCES[ref.id];
      return '<li><a href="'+esc(s.url)+'" target="_blank" rel="noopener">'+
        esc(s.author+' ('+s.year+'). '+s.title)+'</a><br><span class="muted">'+esc(ref.locator)+'</span></li>';
    }).join('')+'</ul>'+(record.visualReferences?.length?'<h4>Plans and photographs</h4><ul>'+
      record.visualReferences.map(reference=>'<li><a href="'+esc(reference.url)+'" target="_blank" rel="noopener">'+
        esc(reference.title)+'</a> · '+esc(reference.note)+'</li>').join('')+'</ul>':'');
    showRoom(record.rooms.find(r=>r.objects.length)||record.rooms[0]);
  };
  detailButton.onclick=()=>{
    setDetail(detail?null:record.detail);
    showRoom(detail?record.rooms.find(r=>r.id===detail.room):room);
  };
  select.onchange=selectHouse;
  props.onchange=()=>showRoom(room);
  bindModelPointer(canvas,(dx,dy)=>{
    yaw.value=rotationAfterDrag(+yaw.value,dx);
    pitch.value=Math.max(+pitch.min,Math.min(+pitch.max,+pitch.value+dy*.4));
    draw();
  },camera.pinch);
  selectHouse();
  const resize=new ResizeObserver(draw);
  resize.observe(canvas);
  cleanup=()=>{resize.disconnect();camera.cleanup();};
}
