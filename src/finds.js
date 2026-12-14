'use strict';

// Portable finds and object studies. Monuments stay in the encyclopedia.
// The Dancing Girl has both an accession card and a history. Show it once.
const objectStudies={
  'priest-king':'Figures','dancing-girl':'Figures','other-dancer':'Figures',
  pashupati:'Seals','female-terracotta':'Figures','unicorn-hr743':'Seals',
  'unicorn-harappa':'Seals','second-unicorn':'Seals','dholavira-signboard':'Inscriptions',
  'bead-hoard':'Adornment','bead-pot':'Pottery',weights:'Tools & weights',
  'toy-carts':'Toys & games','bird-whistle':'Toys & games','perforated-jar':'Pottery',
  'terracotta-tools':'Pottery','lothal-sealings':'Seals','ernestite-drills':'Tools & weights'
};
const findCategories=['Pottery','Toys & games','Figures','Seals','Adornment','Tools & weights','Vessels','Inscriptions','Regional comparison'];

function materialGroup(material) {
  for(const [pattern,label] of [
    [/terracotta|fired clay|earthenware/i,'Terracotta'],[/ceramic/i,'Ceramic'],
    [/steatite|soapstone/i,'Steatite'],[/bronze|copper/i,'Bronze & copper'],
    [/limestone|stone|marble|chert|quartzite|alabaster|serpentine|silicate/i,'Other stone'],
    [/faience/i,'Faience'],[/carnelian/i,'Carnelian'],[/ivory/i,'Ivory'],[/shell/i,'Shell']
  ])if(pattern.test(material))return label;
  return 'Other or unconfirmed';
}
function reportedSites(site) {
  if(site.startsWith('Damb Sadaat'))return ['Damb Sadaat'];
  if(/unrecorded|precise (site|findspot)|exact findspot|specialist workshops/.test(site))return ['Site unconfirmed'];
  return site.split(' / ').map(s=>s.replace(' and other settlements',''));
}
function buildFinds(archive) {
  const pictures=archive.encyclopedia.filter(r=>objectStudies[r.id]).map(r=>{
    const p=r.photos[0];
    return {
      id:r.id,title:r.name,category:objectStudies[r.id],site:r.site,material:r.material,
      photo:p&&{path:'assets/photos/'+localPhotographs.get(p.file),author:p.author,license:p.license,sourceUrl:commons(p.file)},
      study:true,photoSource:r.id==='lothal-sealings'?null:r.photoSource?.url,details:[r.intro,r.location,r.discovery,r.dimensions,r.date,...r.sections.map(s=>s.text)].join(' ')
    };
  });
  const catalogue=archive.artifacts.flatMap((r,index)=>r.story?[]:[{
    id:r.id,title:r.title,category:({Sculpture:'Figures',Measurement:'Tools & weights'})[r.category]||r.category,
    site:r.findspot,material:r.material,photo:r.photo,index,
    details:[r.name,r.dateDescription,r.observation,r.interpretation,r.discovery,r.collection,r.museumObjectId].join(' ')
  }]);
  const featured=['storage-jar','wheeled-animals','dancing-girl','elephant-seal','die','red-torso','beads','painted-pot',
    'pashupati','monkeys','bird','met-324704','female-terracotta','shell','dog','pitcher','weights'];
  return pictures.concat(catalogue).map(r=>{
    const i=featured.indexOf(r.photo?.path.split('/').pop().split('.')[0]);
    const order=i>=0?i:r.photo?(r.photo.path.includes('/met-')?60:40):80;
    const sites=reportedSites(r.site);
    const materials=r.material.split(/ and |, /).map(materialGroup);
    const aliases=({'Figures':'statue statues sculpture figurine figurines','Toys & games':'toy toys play',
      Pottery:'pot pots pottery',Adornment:'jewellery jewelry ornaments',Seals:'seal seals'})[r.category]||'';
    const text=searchText([r.title,r.site,r.material,r.category,r.details,aliases,r.id==='priest-king'?'prist king':''].join(' '));
    return {...r,sites,materials,order,text};
  }).sort((a,b)=>a.order-b.order);
}
const finds=buildFinds(ARCHIVE);
function matchingFinds({query='',category='',material='',site='',photo=false}={}) {
  // Keep catalogue numbers together. Otherwise 57.99.7 also matches 57.99.17.
  const terms=searchText(query.replace(/\b\d+(?:[.,]\d+)+\b/g,'')).split(' ');
  const numbers=(query.match(/\b\d+(?:[.,]\d+)+\b/g)||[]).map(searchText);
  return finds.filter(r=>(!category||category===r.category)&&(!photo||r.photo)&&
    (!site||r.sites.includes(site))&&(!material||r.materials.includes(material))&&
    terms.every(t=>r.text.includes(t))&&numbers.every(n=>(' '+r.text+' ').includes(' '+n+' ')));
}
function findLink(url,label) {
  return `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(label)} ↗</a>`;
}
function findCredit(p) {
  return `<small class="find-credit">${findLink(p.sourceUrl,p.author)} · ${p.licenseUrl?findLink(p.licenseUrl,p.license):esc(p.license)}</small>`;
}
function artifactPic(r) {
  const p=r.photo;
  if(p)return `<figure class="find-photo"><a target="_blank" rel="noopener" href="${esc(p.sourceUrl)}"><img loading="lazy" src="${esc(p.path)}" alt="${esc(r.title)}"></a>
    <figcaption>${findCredit(p)} · ${findLink(p.sourceUrl,'View original')}</figcaption></figure>`;
  if(r.mediaId)return image(ARCHIVE.media.find(m=>m.id===r.mediaId)?.file,r.title);
  return '<p class="muted">No photograph has been matched to this individual weight. See the published measurements below.</p>';
}
function findCard(r) {
  const opening=r.study?`<a href="#object-${esc(r.id)}"`:`<button type="button" data-action="artifact" data-index="${r.index}"`;
  const visual=r.photo?`<img src="${esc(r.photo.path)}" alt="" loading="lazy" decoding="async">`:
    `<span class="find-note">${r.study?'Object history':'Measurement record'}</span>`;
  const label=r.sites[0]==='Site unconfirmed'?r.site.split(/[;,]/)[0]:r.sites.join(' / ');
  return `<article class="find-card">
    ${opening} class="find-open"><span class="find-frame">${visual}</span>
      <span class="find-type">${esc(r.category)}</span><strong>${esc(r.title)}</strong>
      <span class="find-site">${esc(label)}</span>
    ${r.study?'</a>':'</button>'}
    ${r.photo?findCredit(r.photo):r.photoSource?`<small class="find-credit">${findLink(r.photoSource,'Photograph at source')}</small>`:''}</article>`;
}
function artifactRecord(r) {
  const fields=[['Reported findspot',r.findspot],['Period',r.dateDescription],['Material',r.material],
    ['Dimensions',r.dimensions],['Discovery & context',r.discovery],['Collection',r.collection]];
  const source=r.sourceLabel||(r.museumObjectId?'The Met · collection record':r.story?'Photograph on Commons':'Kenoyer · published measurements, p. 115');
  return `<article class="find-record">
    <div class="eyebrow">${esc(r.category)} · ${esc(r.collection)}</div>
    <h2>${esc(r.title)}</h2><p>${esc(r.interpretation)}</p>
    ${artifactPic(r)}
    <h3>Look closely</h3><p>${esc(r.observation)}</p>
    <dl>${fields.map(([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
    <div class="find-sources"><h3>Sources</h3>${findLink(r.sourceUrl,source)}
    ${r.additionalSource?findLink(r.additionalSource.url,r.additionalSource.title):''}
    ${r.story?`<a href="#object-${r.story}">Read the full history →</a>`:''}</div>
    </article>`;
}
function artifactDetail(i) {
  const r=ARCHIVE.artifacts[i];
  if(!r)return;
  openDetail(artifactRecord(r)+`<a class="button" href="#artifacts?find=${r.id}">Open full page →</a>`);
  $('#detail').scrollTop=0;
  $('#detailContent').querySelectorAll('a[href^="#"]').forEach(a=>a.onclick=()=>$('#detail').close());
}
function requestedFind() {
  const id=new URLSearchParams(location.hash.split('?')[1]).get('find');
  return ARCHIVE.artifacts.find(r=>r.id===id);
}
function artifacts() {
  const record=requestedFind();
  if(record)return `<div class="find-page"><a href="#artifacts">← Artifact archive</a>${artifactRecord(record)}</div>`;
  const p=finds.find(r=>r.id==='priest-king').photo;
  const options=values=>[...new Set(values)].sort().map(v=>`<option>${esc(v)}</option>`).join('');
  return `<section class="finds">
    <div class="find-feature">
      <div class="find-intro"><div class="eyebrow">Artifact archive <span> / </span> Mohenjo-daro</div>
        <h2>The Priest-King</h2>
        <p>Who wore the patterned shawl? Excavators found this small stone figure in a passage below floor level. Its name is a modern guess. No inscription identifies the man.</p>
        <a class="button" href="#object-priest-king">Read the excavation story ${glyph('arrow')}</a>
      </div>
      <figure><img src="${p.path}" alt="A carved bearded man with a circular headband ornament and a shawl patterned with trefoils">
        <figcaption>${findCredit(p)}</figcaption></figure>
    </div>
    <div class="find-heading"><h2>Explore the collection</h2><span id="findCount" role="status"></span></div>
    <form id="findFilters" role="search" aria-label="Find an artifact">
      <div class="find-controls">
        <input type="search" id="artifactQuery" placeholder="Search pots, toys, accession numbers…" aria-label="Search artifacts">
        <select id="artifactSite" aria-label="Findspot"><option value="">All sites</option>${options(finds.flatMap(r=>r.sites))}</select>
        <select id="material" aria-label="Material"><option value="">All materials</option>${options(finds.flatMap(r=>r.materials))}</select>
        <label><input id="hasPhoto" type="checkbox"> With photos</label>
        <button type="reset">Reset</button>
      </div>
      <div class="find-tabs" role="group" aria-label="Object type">
        ${['',...findCategories].map(v=>`<button type="button" data-find-type="${esc(v)}" aria-pressed="${!v}">${esc(v||'All finds')}</button>`).join('')}
      </div>
    </form>
    <div id="artifactList" class="find-grid"></div>
    <p class="find-method">This selection includes single finds, museum groups and object studies. Dates and places follow the cited records or photo captions. A display location can differ from the place of discovery.</p>
    <details class="find-types"><summary>Object types and their uses</summary><p>These summaries describe classes of finds. See the records above for individual objects and photographed groups.</p>
    <div class="grid">${D.types.map(t=>card(t[0],t[3],'<div class="tag">'+esc(t[1])+' · '+esc(t[2])+'</div>'+refs(t[4]))).join('')}</div></details>
    <a href="#encyclopedia">Explore the object and monument encyclopedia →</a>
    </section>`;
}
function initArtifacts() {
  const form=$('#findFilters');
  if(!form)return;
  const types=[...form.querySelectorAll('[data-find-type]')];
  function show(category=form.querySelector('[aria-pressed=true]').dataset.findType) {
    types.forEach(b=>b.setAttribute('aria-pressed',b.dataset.findType===category));
    const list=matchingFinds({query:$('#artifactQuery').value,site:$('#artifactSite').value,material:$('#material').value,
      photo:$('#hasPhoto').checked,category});
    $('#findCount').textContent=`${list.length} ${list.length===1?'record':'records'} · ${list.filter(r=>r.photo).length} with photos`;
    $('#artifactList').innerHTML=list.map(findCard).join('')||'<p class="empty">No matching objects. Reset the filters or try a different spelling.</p>';
  }
  form.onsubmit=e=>e.preventDefault();
  form.oninput=()=>show();
  form.querySelector('[type=reset]').onclick=e=>{e.preventDefault();form.reset();show('')};
  types.forEach(b=>b.onclick=()=>show(b.dataset.findType));
  show();
}
