'use strict';

const museumGlyphs={
  cube:'M12 2 2.8 7.2v9.6L12 22l9.2-5.2V7.2L12 2Zm0 10 9-5m-9 5L3 7m9 5v10',
  map:'m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3V5Zm7-3v17m6-14v17',
  arrow:'M3 12h17m-7-7 7 7-7 7',
  pin:'M19 10c0 5.2-7 12-7 12S5 15.2 5 10a7 7 0 0 1 14 0Zm-4.5 0a2.5 2.5 0 1 0-5 0 2.5 2.5 0 1 0 5 0Z',
  arch:'M3 21V11a9 9 0 1 1 18 0v10H3Zm6 0V11a3 3 0 1 1 6 0v10M3 11h6m6 0h6m-9-9v6M5.5 5 10 9m8.5-4L14 9',
  pot:'M8 3h8l-1 4c0 2 5 4 5 8 0 3-2 5-4 6H8c-2-1-4-3-4-6 0-4 5-6 5-8L8 3Zm1 4h6M5 12h14M4 16h16',
  sun:'M4 16h16M7 20h10M7 16a5 5 0 0 1 10 0M12 3v4M4 6l3 3m10 0 3-3M2 12h2m16 0h2',
  pause:'M8 5v14M16 5v14',
  play:'M6 4v16l13-8Z'
};
function glyph(name) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${museumGlyphs[name]}"/></svg>`;
}

function nav() {
  closeDirectory();
  const groups=pages;
  $('#nav').innerHTML=groups.map(([group,items])=>`<section data-group="${group}">
    <h2>${group}</h2>${items.map(([id,label])=>`<a href="#${id}" ${id===rendered?'aria-current="page"':''}>${esc(label)}</a>`).join('')}</section>`).join('');
  for(const a of document.querySelectorAll('.primary-nav a')) {
    if(a.hash==='#'+rendered)a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
  document.body.classList.toggle('entrance',rendered==='home');
}

let directoryOpener=null;
function closeDirectory() {
  $('#nav').hidden=true;
  directoryOpener?.setAttribute('aria-expanded','false');
  directoryOpener=null;
}

function bindDirectory() {
  for(const [theme,title,stops] of guideStops)SEARCH_INDEX.push({
    title,description:'Field guides · '+theme,route:'guides',
    text:searchText([title,theme,...stops.flat()].join(' '))
  });
  const directory=$('#nav');
  document.addEventListener('click',event=>{
    const trigger=event.target.closest('[data-panel]');
    if(!trigger||trigger===directoryOpener){closeDirectory();return;}
    closeDirectory();
    directoryOpener=trigger;
    const panel=trigger.dataset.panel;
    trigger.setAttribute('aria-expanded','true');
    directory.hidden=false;
    directory.dataset.panel=panel;
    directory.scrollTop=0;
    if(!event.detail)directory.querySelector(panel==='Research'?'[data-group="Research"] a':'a').focus();
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&directoryOpener){
      directoryOpener.focus();
      closeDirectory();
    }
  });
  document.addEventListener('focusin',event=>{
    if(directoryOpener&&!directory.contains(event.target)&&!directoryOpener.contains(event.target))closeDirectory();
  });
}

function home() {
  const exhibits=[
    ['sites','arch','Ancient cities','Walk the streets of Harappa, Mohenjo-daro and Dholavira.'],
    ['artifacts','pot','Artifacts & seals','See photographs of painted pots, wheeled toys and carved figures.'],
    ['house-interiors','cube','Inside the houses','Compare excavated floor plans and step into each room in 3D.'],
    ['culture','sun','Daily life','Read the traces of cooking, craft and play left in household objects.']
  ];
  const studies=['BHANDO','DAIRY','RGR7'].map(id=>EVIDENCE.studyUpdates.find(s=>s.sourceId===id));
  return `<section class="panorama" aria-label="Indus Valley introduction">
    <div class="city-sky" aria-hidden="true">${[0,1,2,3,4].map(()=>'<i></i>').join('')}</div>
    <div class="museum-wrap">
      <div class="period">Mature Harappan period <span></span> c. 2600–1900 BCE</div>
      <h1>Indus Valley<br>Civilization</h1>
      <p>Explore the cities, craftsmanship and daily life of ancient South Asia through excavated objects and interactive 3D models.</p>
      <div class="intro-actions">
        <a class="museum-cta" href="#museum3d">${glyph('cube')} Explore in 3D</a>
        <a class="museum-cta pale" href="#gis">${glyph('map')} Open atlas</a>
      </div>
    </div>
    <div class="art-credit">${glyph('pin')} Mohenjo-daro <span>·</span> Artist’s view
      <button id="pauseSky" aria-label="Pause bird animation">${glyph('pause')}</button>
    </div>
  </section>
  <section class="museum-wrap highlights">
    <div class="section-row"><h2>Explore the museum</h2><button class="text-link" data-panel="All" aria-controls="nav" aria-expanded="false">All sections ${glyph('arrow')}</button></div>
    <div class="exhibit-tiles">${exhibits.map(([route,icon,name,text],i)=>`
      <a class="exhibit-link" href="#${route}">
        <div class="exhibit-art panel-${i}" aria-hidden="true"><span>${glyph(icon)}</span></div>
        <h3>${name} ${glyph('arrow')}</h3><p>${text}</p>
      </a>`).join('')}</div>
    <p class="credit-line">These illustrations imagine the ancient city and its objects. Catalogue records link to the archaeological sources.</p>
  </section>
  <section class="field-strip"><div class="museum-wrap">
    <div><div class="period">Field guide <span></span> Mohenjo-daro</div>
    <h2>Where did the water go?</h2>
    <p>Follow water from a brick-lined well to a household washing floor, then look beneath a street. The excavated channels tell us more about where water went than how people filled the Great Bath.</p>
    <a class="museum-cta" href="#guides">Follow the evidence ${glyph('arrow')}</a></div>
    <div class="guide-preview"><canvas id="homeModel" class="canvas" aria-label="Great Bath reconstruction. Drag to rotate or tap the water."></canvas>
      <div class="preview-controls"><span>Great Bath · Schematic 3D view</span>${modelOrbitButton('previewOrbit')}</div>
      <input type="hidden" id="previewYaw" value="35"><input type="hidden" id="previewZoom" value="1">
    </div>
  </div></section>
  <section class="museum-wrap paper-picks">
    <div class="section-row"><h2>Research highlights</h2><a class="text-link" href="#updates" aria-label="Explore research findings">All studies ${glyph('arrow')}</a></div>
    <div class="paper-row">${studies.map(s=>`<a href="#updates?paper=${s.sourceId}">
      <div class="eyebrow">${esc(s.theme)} · ${esc(s.date)}</div><h3>${esc(s.title)}</h3><p>${esc(s.finding)}</p>
      <strong>${esc(EVIDENCE.sourceMetadata[s.sourceId].author)} ${glyph('arrow')}</strong></a>`).join('')}</div>
    <div class="archive-counts">${[[D.sites.length,'Sites','sites'],[ENC.length,'Museum records','encyclopedia'],[D.refs.length,'References','research'],[EVIDENCE.claims.length,'Cited claims','ledger']].map(([n,label,route])=>`<a href="#${route}"><b>${n}</b> ${label}</a>`).join('')}</div>
  </section>`;
}

function initEntrance() {
  const pause=$('#pauseSky');
  pause.onclick=()=>{
    const paused=$('.city-sky').classList.toggle('paused');
    pause.innerHTML=glyph(paused?'play':'pause');
    pause.setAttribute('aria-label',(paused?'Play':'Pause')+' bird animation');
  };
  const canvas=$('#homeModel');
  let dispose=null;
  // Defer the software renderer until the field guide is in sight.
  const watch=new IntersectionObserver(([entry])=>{
    if(entry.isIntersecting&&!dispose){
      const yaw=$('#previewYaw'), mesh=prepareMesh(modelMesh('bath'));
      const draw=()=>meshDraw(canvas,mesh,+yaw.value,41,+$('#previewZoom').value);
      dispose=bindCanvas(canvas,yaw,draw,document.createElement('div'),'preview');
      draw();
    }
  });
  watch.observe(canvas);
  cleanup=()=>{watch.disconnect();dispose?.();};
}

// Routes combine excavated observations with comparative teaching models.
const guideStops=[
  ['Water in a city','Where did the water go?',[
    ['brick-well','well','A ring under pressure','A long, thin brick laid across a curve leaves a gap at one end. Look down the shaft and find how tapering the sides lets the bricks meet. Offsetting the joints in the next course avoids a continuous vertical seam. The circular wall lined a shaft that reached groundwater. The depth of that water would have varied.'],
    ['courtyard-house','house','A wet floor is a clue','Look for a raised patch of paving next to a channel. The two together make a stronger case for washing than a paved surface alone. In a courtyard house, water could leave a room through an outlet at the foot of a wall. Floor fittings survive more readily than buckets, screens and doors.'],
    ['street-drains','drain','A street above a drain','A covered channel let people cross without stepping into wastewater. In the model, lifting a cover exposes the sides and bed. The short side branch shows how a household outlet might join a street drain. Move the covers to see how a builder could reach the channel for cleaning.'],
    ['great-bath','bath','A well without a known route','Switch to East chambers. Chamber 16 has a well and two low openings. The excavators could not trace either opening all the way to the tank. Now reveal the buried foundations. Those cross-walls supported paving. A plan showing their outlines can make them look like room partitions.']
  ]],
  ['Objects in use','What can a pot tell us?',[
    ['perforated-jar','perforated','Follow a hole through the clay','Turn the vessel until you can see the far wall through the perforations. A potter had to pierce the clay before firing. The holes make drainage possible, yet a possible use is only a starting point. The number, spacing and size of the openings here are illustrative.'],
    ['perforated-jar','jar','Compare form and residue','Fats can soak into a vessel wall. At Kotada Bhadli at least five of the 21 samples selected for isotope analysis showed a dairy signal under a conservative test. A separate study of perforated pottery in northwest India found little support for a mainly dairy role. These studies sampled different pots in different places.','DAIRY'],
    ['bead-hoard','bead','A different kind of hole','Rotate the bead to look along its axis. A straight bore through a long piece of hard stone poses a different problem from piercing damp clay. A hoard at Mohenjo-daro brought 42 elongated carnelian beads together with 72 spherical bronze beads. The single bead here illustrates the drill path.'],
    ['weights','weight','What survives a transaction?','A balance can compare goods against stone weights even when buyer and seller speak different languages. Compare the mass classes in the metrology collection. Many small weights follow a doubling sequence. Their consistency tells us that users shared conventions, while the authority behind those conventions remains unknown.']
  ]]
];
function fieldGuides() {
  return head('guides')+guideStops.map(([theme,title,stops])=>`<section class="guide-chapter">
    <div class="eyebrow">${theme}</div><h2>${title}</h2>
    <div class="guide-stops">${stops.map(([id,model,name,text,paper],i)=>{
      const record=ENC.find(r=>r.id===id);
      return `<article><div class="eyebrow">0${i+1} &nbsp; / &nbsp; ${esc(record.name)}</div>
        <h3>${name}</h3><p>${text}</p>
        <div class="flex"><a href="#museum3d?model=${model}">Inspect in 3D</a><a href="#object-${id}">Object record</a>
        ${paper?'<a href="#updates?paper='+paper+'">Residue studies</a>':''}
        ${id==='weights'?'<a href="#metrology">Mass data</a>':''}
        ${linkTo(record.sources[0].url,'Source')}</div></article>`;
    }).join('')}</div></section>`).join('');
}

// Thumbnails are computed from the same mesh as the viewer. A diagram of a
// type is kept separate from any attributed photo of an individual find.
function catalogueVisual(record) {
  const kind=record.model||({'perforated-jar':'perforated','bead-hoard':'bead',weights:'weight'})[record.id];
  if(kind)return `<a class="catalogue-visual" href="#museum3d?model=${esc(kind)}">
    <canvas aria-hidden="true" data-preview="${esc(kind)}"></canvas>
    <span>${glyph('cube')} ${esc(modelNotes[kind][0])} · 3D study</span></a>`;
  if(record.photos.length)return encPhoto(record.photos[0],record.name);
  return `<div class="catalogue-facts"><div class="eyebrow">Material</div>${esc(record.material)}
    <div class="eyebrow">Period</div>${esc(record.date)}</div>`;
}

let thumbnailObserver;
function observeThumbnails() {
  thumbnailObserver?.disconnect();
  const canvases=document.querySelectorAll('canvas[data-preview]');
  if(!canvases.length)return;
  thumbnailObserver=new IntersectionObserver((entries,observer)=>{
    for(const {target,isIntersecting} of entries) {
      if(!isIntersecting||!target.isConnected)continue;
      observer.unobserve(target);
      const kind=target.dataset.preview;
      const water=bindWaterView(target,null,()=>{});
      meshDraw(target,prepareMesh(modelMesh(kind)),35,kind==='perforated'?20:39,1);
      water.cleanup();
    }
  });
  for(const canvas of canvases)thumbnailObserver.observe(canvas);
}
