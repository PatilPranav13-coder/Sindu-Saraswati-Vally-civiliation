'use strict';
/* Pure data and routing helpers, shared by the static portal and Node regression tests. */
function safeHttps(value){return typeof value==='string'&&/^https:\/\/[a-z0-9.-]+(?::[0-9]+)?(?:[/?#][^\s<>"']*)?$/i.test(value)}

function slug(value){return String(value).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')}

function sourceIds(value){return String(value||'').split(',').map(x=>x.trim()).filter(Boolean)}

function artifactNote(d,a) {
  return d.artifactNotes?.[a[10]??a[0]];
}

function validateArtifactNote(d,e,a,path,fail) {
  const n=artifactNote(d,a);
  if(!n?.title?.trim()||!n.observation?.trim())return fail(path,'missing object notes');
  if(n.story&&!e.some(r=>r.id===n.story))fail(path,'unknown object history');
  if(n.additionalSource&&(!n.additionalSource.title||!safeHttps(n.additionalSource.url)))fail(path,'invalid object source');
  const p=n.photo;
  if(p&&(!/^assets\/finds\/[a-z0-9-]+\.jpg$/.test(p.path)||!p.author||!p.license||
      !safeHttps(p.sourceUrl)||!safeHttps(p.licenseUrl)))fail(path,'invalid object photograph or attribution');
  if(a[10]&&(p?.path!=='assets/finds/met-'+a[10]+'.jpg'||p.sourceUrl!==a[9]))fail(path,'museum image mismatch');
}

function validateArchive(d,e){const errors=[],warnings=[];const fail=(path,msg)=>errors.push(path+': '+msg);const warn=(path,msg)=>warnings.push(path+': '+msg);const required=(obj,keys,path)=>{for(const k of keys)if(typeof obj[k]!=='string'||!obj[k].trim())fail(path+'.'+k,'required non-empty text')};const refs=new Set();const unique=(id,set,path)=>{if(!id||set.has(id))fail(path,'missing or duplicate identifier '+id);set.add(id)};const checkRefs=(value,path)=>{const ids=sourceIds(value);if(!ids.length)fail(path,'missing references');ids.forEach(id=>{if(!refs.has(id))fail(path,'unknown source ID '+id)})};for(const k of ['refs','sites','media','artifacts','types','architecture','timeline','hypotheses'])if(!Array.isArray(d[k]))fail(k,'expected array');if(errors.length||!d.topics||typeof d.topics!=='object'||!Array.isArray(e))return {errors:[...errors,...(!d.topics?['topics: missing']:[]),...(!Array.isArray(e)?['encyclopedia: expected array']:[])],warnings};d.refs.forEach((r,i)=>{const p='refs['+i+']';if(!Array.isArray(r)||r.length!==5){fail(p,'expected five fields');return}unique(r[0],refs,p);if(!r[1]||!r[2]||!safeHttps(r[3]))fail(p,'title, category and HTTPS URL required');if(!r[4])warn(p,'publication date not recorded')});const sites=new Set();d.sites.forEach((s,i)=>{const p='sites['+i+']';if(s.length!==11)fail(p,'expected eleven fields');unique(slug(s[0]),sites,p);if(!Number.isFinite(s[2])||!Number.isFinite(s[3])||Math.abs(s[2])>90||Math.abs(s[3])>180)fail(p,'invalid coordinates');checkRefs(s[9],p);if(!s[10])warn(p,'no embedded site photograph')});d.media.forEach((m,i)=>{const p='media['+i+']';if(m.length!==9||!m[1]||!m[2]||!m[3]||!safeHttps(m[4]))fail(p,'image filename, creator and license required');checkRefs(m[8],p)});const objects=new Set();d.artifacts.forEach((a,i)=>{const p='artifacts['+i+']';validateArtifactNote(d,e,a,p,fail);unique(slug(a[0])+'-'+slug(a[8]),objects,p);if(a.length!==12||!a[0]||!a[3]||!a[4]||!a[7]||!safeHttps(a[9]))fail(p,'missing object metadata or collection URL');if(a[10]!=null&&(!Number.isInteger(a[10])||a[10]<=0))fail(p,'invalid Met object ID');if(a[11]!=null&&(!Number.isInteger(a[11])||!d.media[a[11]]))fail(p,'invalid media index')});for(const [k,index] of [['types',4],['architecture',5],['timeline',3],['hypotheses',3]])d[k].forEach((r,i)=>checkRefs(r[index],k+'['+i+']'));Object.entries(d.topics).forEach(([k,rows])=>rows.forEach((r,i)=>checkRefs(r[2],'topics.'+k+'['+i+']')));const encIds=new Set();e.forEach((r,i)=>{const p='encyclopedia['+i+']';unique(r.id,encIds,p);if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(r.id||''))fail(p,'invalid route ID');required(r,['name','category','site','date','discovery','location','material','dimensions','intro','question'],p);if(!Array.isArray(r.sections)||!r.sections.length)fail(p,'missing evidence sections');else r.sections.forEach((s,j)=>required(s,['title','text','status'],p+'.sections['+j+']'));if(!Array.isArray(r.sources)||!r.sources.length)fail(p,'missing sources');else r.sources.forEach((s,j)=>{if(!s.title||!safeHttps(s.url))fail(p+'.sources['+j+']','source title and HTTPS URL required')});if(!Array.isArray(r.photos))fail(p,'photos must be an array');else r.photos.forEach((s,j)=>required(s,['file','author','license','caption'],p+'.photos['+j+']'));if(!r.photos?.length&&!r.photoSource)warn(p,'no photograph or image source');if(r.photoSource&&(!r.photoSource.title||!safeHttps(r.photoSource.url)))fail(p,'invalid photo source');if(r.model&&!d.architecture.some(x=>x[6]===r.model))fail(p,'unknown model '+r.model)});return {errors,warnings}}

function normalizeArchive(d,e){const valid=validateArchive(d,e);if(valid.errors.length)throw Error(valid.errors.join('\n'));const siteRecords=d.sites.map(s=>({id:'site-'+slug(s[0]),name:s[0],location:s[1],coordinates:{latitude:s[2],longitude:s[3],precision:'approximate'},region:s[4],excavationHistory:s[5],layout:s[6],finds:s[7],researchQuestion:s[8],sourceIds:sourceIds(s[9]),imageFile:s[10]||null}));const findSites=name=>siteRecords.filter(s=>String(name).split(' / ').includes(s.name)).map(s=>s.id);return {schemaVersion:'1.0.0',preferredName:'Sindhu–Saraswati Valley Civilization of Bharat',sources:d.refs.map(r=>({id:r[0],title:r[1],category:r[2],url:r[3],publicationDate:r[4]||null})),sites:siteRecords,artifacts:d.artifacts.map(a=>({...artifactNote(d,a),id:'artifact-'+slug(a[0])+'-'+slug(a[8]),name:a[0],category:a[1],material:a[2],findspot:a[3],siteIds:findSites(a[3]),dateDescription:a[4],discovery:a[5],dimensions:a[6],interpretation:a[7],collection:a[8],sourceUrl:a[9],museumObjectId:a[10]??null,mediaId:a[11]==null?null:'media-'+slug(d.media[a[11]][0])})),media:d.media.map(m=>({id:'media-'+slug(m[0]),title:m[0],file:m[1],creator:m[2],license:m[3],licenseUrl:m[4],site:m[5],caption:m[6],dateDescription:m[7],sourceIds:sourceIds(m[8])})),objectTypes:d.types.map(t=>({id:'type-'+slug(t[0]),name:t[0],category:t[1],material:t[2],description:t[3],sourceIds:sourceIds(t[4])})),architecture:d.architecture.map(a=>({id:'architecture-'+a[6],name:a[0],category:a[1],site:a[2],siteIds:findSites(a[2]),description:a[3],researchQuestion:a[4],sourceIds:sourceIds(a[5]),model:a[6],modelStatus:'illustrative schematic'})),topics:Object.entries(d.topics).flatMap(([section,rows])=>rows.map(r=>({id:'topic-'+section+'-'+slug(r[0]),section,title:r[0],description:r[1],sourceIds:sourceIds(r[2])}))),timeline:d.timeline.map(t=>({id:'period-'+slug(t[0])+'-'+slug(t[1]),dateDescription:t[0],title:t[1],description:t[2],sourceIds:sourceIds(t[3])})),hypotheses:d.hypotheses.map(h=>({id:'hypothesis-'+slug(h[0]),title:h[0],hypothesis:h[1],test:h[2],sourceIds:sourceIds(h[3]),status:'proposed, unverified'})),encyclopedia:e.map(r=>({...r,siteIds:findSites(r.site),sourceVerification:'record-level references; individual claims not independently audited'}))}}

function searchText(value){return String(value??'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}

function buildSearchIndex(d,e,titles,ledger){const all=[];const add=(title,description,route,action,index,extra='')=>all.push({title,description,route,action,index,text:searchText([title,description,extra].join(' '))});Object.entries(titles).forEach(([id,t])=>add(t,'Section',id,null,null,id==='about'?'Sindhu Saraswati Valley Civilization of Bharat Indus Valley Civilization Harappan Civilization':''));d.sites.forEach((s,i)=>add(s[0],s[1],'sites','site',i,s.join(' ')));d.artifacts.forEach((a,i)=>{
    const n=artifactNote(d,a);
    add(n.title,a[3]+' · '+a[2],'artifacts','artifact',i,a.join(' ')+' '+n.observation);
  });e.forEach(r=>add(r.name,r.intro,'object-'+r.id,null,null,JSON.stringify(r)));
  const studies=new Map((ledger?.studyUpdates||[]).map(s=>[s.sourceId,s]));
  d.refs.forEach(r=>{
    const study=studies.get(r[0]);
    if(study) add(study.title,study.finding,'updates?paper='+study.sourceId,null,null,
      [r.join(' '),study.method,study.limits].join(' '));
    else add(r[1],r[2],'research',null,null,r.join(' '));
  });
  Object.entries(d.topics).forEach(([id,ts])=>ts.forEach(t=>add(t[0],t[1],id,null,null,t.join(' '))));d.architecture.forEach(a=>add(a[0],a[2],'architecture',null,null,a.join(' ')));d.media.forEach((m,i)=>add(m[0],m[6],'gallery','media',i,m.join(' ')));d.timeline.forEach(t=>add(t[1],t[0],'timeline',null,null,t.join(' ')));d.types.forEach(t=>add(t[0],t[3],'artifacts',null,null,t.join(' ')));d.hypotheses.forEach(h=>add(h[0],h[1],'tools',null,null,h.join(' ')));return all}

function findMatches(index,query){const q=searchText(query);if(!q)return [];const words=q.split(' ');return index.filter(r=>words.every(w=>r.text.includes(w))).sort((a,b)=>Number(searchText(b.title).includes(q))-Number(searchText(a.title).includes(q)))}

function resolveRoute(hash,titles,records){const path=String(hash||'').replace(/^#/,'')||'home';
  const id=/^(updates|museum3d|artifacts)\?/.test(path)?path.split('?')[0]:path;
  const objectRecord=id.startsWith('object-')?records.find(r=>'object-'+r.id===id):null;return {id:Object.prototype.hasOwnProperty.call(titles,id)||id==='search'||objectRecord?id:'home',objectRecord:objectRecord||null}}
if(typeof module!=='undefined')module.exports={safeHttps,slug,sourceIds,validateArchive,normalizeArchive,searchText,buildSearchIndex,findMatches,resolveRoute};
