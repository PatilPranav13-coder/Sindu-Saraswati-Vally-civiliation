'use strict';
function claimCard(c){return '<article class="glass card"><div class="tag">'+esc(c.kind)+'</div><h3>'+esc(c.statement)+'</h3><p>'+esc(c.author||'Author not recorded')+' · '+esc(c.publicationYear||'Date not recorded')+' · '+esc(citationLocator(c))+'</p><p><strong>Verification:</strong> '+esc(c.verification)+'</p><p><strong>Limit:</strong> '+esc(c.qualification||'Not recorded')+'</p>'+linkTo(c.sourceUrl,'Supporting publication')+studyLinks(c.sourceId)+'</article>'}
function claimSection(id){const rows=EVIDENCE.claims.filter(c=>c.recordId===id);return '<h3 class="subhead">Claim-level evidence</h3>'+(rows.length?'<div class="grid">'+rows.map(claimCard).join('')+'</div>':'<p>Record-level sources are available; claim-level audit is not yet complete.</p>')}
function ledgerPage(){return head('ledger')+'<div class="toolbar"><input id="ledgerQuery" placeholder="Search claims and sources" aria-label="Search claims"><select id="ledgerKind"><option value="">All claim types</option>'+options([...new Set(EVIDENCE.claims.map(c=>c.kind))].map(x=>[x,x]))+'</select><button id="ledgerExport">Export evidence</button></div><p id="ledgerCount" role="status"></p><div id="ledgerResults" class="grid"></div>'}
function ledgerInit(){const rows=()=>EVIDENCE.claims.filter(c=>(!$('#ledgerKind').value||c.kind===$('#ledgerKind').value)&&searchText(JSON.stringify(c)).includes(searchText($('#ledgerQuery').value)));const draw=()=>{$('#ledgerCount').textContent=rows().length+' claims';$('#ledgerResults').innerHTML=rows().map(claimCard).join('')};$('#ledgerQuery').oninput=draw;$('#ledgerKind').onchange=draw;$('#ledgerExport').onclick=()=>download('claims.json',JSON.stringify(rows(),null,2),'application/json');draw()}
function siteMetadata(id){const m=EVIDENCE.siteMetadata[id];return m?'<h3>Geographic context</h3>'+dataTable(['Field','Recorded information'],[['Country',m.country],['Region',m.administrativeRegion],['Type',m.settlementType],['Phases',m.phaseTags.join(', ')],['Environment',m.waterAndEnvironment],['Reported site area m²',m.reportedSiteAreaM2],['Excavated area m²',m.excavatedAreaM2],['Coordinate qualification',m.coordinateQualification]])+refs(m.coordinateSourceId):''}
function corpusRegistryPanel(){return '<section class="glass card"><h3>Separate corpus versions</h3>'+EVIDENCE.corpusRegistry.map(r=>'<article class="glass card"><h3>'+esc(r.title)+'</h3>'+dataTable(['Metric','Value'],[['Records',r.records],['Analyzable',r.analyzable],['Tokens',r.tokens],['Distinct codes',r.distinct],['Commit',r.commit],['SHA-256',r.sha256],['Status',r.status]])+'<p>'+esc(r.policy)+'</p><p>'+esc(r.rights)+'</p>'+linkTo(r.source,'Dataset source')+'</article>').join('')+'<div class="toolbar"><button id="auditCorpus">Inspect damaged and repeated sequences</button><button id="holdoutCorpus">Evaluate held-out models</button><button id="auditExport">Export analysis</button></div><div id="auditResult" role="status"></div></section>'}
function corpusAuditInit(){let report=null;const run=fn=>{try{const rows=currentCorpus();if(!rows?.length)throw Error('Load a corpus first');report={source:corpusOrigin,filters:corpusFilters(),result:fn(rows)};const r=report.result;$('#auditResult').innerHTML='<p>'+esc(r.note)+'</p>'+dataTable(['Metric','Value'],Object.entries(r).filter(([k,v])=>typeof v==='number').map(([k,v])=>[k,Number.isInteger(v)?v:v.toFixed(4)]))+(r.duplicates?dataTable(['Repeated sequence','Record IDs'],r.duplicates.slice(0,20).map(g=>[g.sequence,g.ids.slice(0,15).join(', ')]))+dataTable(['Direction','Count'],r.directions):'')}catch(e){report=null;$('#auditResult').textContent=e.message}};$('#auditCorpus').onclick=()=>run(diagnoseCorpus);$('#holdoutCorpus').onclick=()=>run(heldoutModel);$('#auditExport').onclick=()=>{if(report)download('corpus-audit.json',JSON.stringify(report,null,2),'application/json')}}
function weightPanel(){const m=EVIDENCE.metrology;return '<section class="glass card"><h3>Published weight measurements</h3><p>'+esc(m.qualification)+'</p>'+dataTable(['Context','Material','Mass (g)','Published class ratio'],m.individuals.map(r=>[r.context,r.material,r.mass_g,r.ratio]))+linkTo(m.individuals[0].source,'Kenoyer 2010, p. 115')+'<button id="realWeights">Load individual observations</button><h3>Published class means</h3>'+dataTable(['Series','Class','Ratio','Mean g','n'],m.classMeans.map(r=>[r.series,r.category,r.ratio,r.mass_g,r.n]))+'<div class="toolbar"><select id="holdoutSeries">'+options([...new Set(m.classMeans.map(r=>r.series))].map(x=>[x,x]),'Mackay Mohenjo-daro')+'</select><input id="candidateBases" aria-label="Candidate base masses" value="0.80,0.85,0.856,0.87,0.90"><button id="fitWeights">Fit training, evaluate held-out series</button></div><div id="fitWeightResults"></div></section>'}
function weightInit(){const m=EVIDENCE.metrology;$('#realWeights').onclick=()=>{$('#massInput').value='id,site,mass_g,source\n'+m.individuals.map(r=>[r.id,r.site,r.mass_g,r.source].join(',')).join('\n');$('#massBase').value='0.856';$('#massRun').click()};$('#fitWeights').onclick=()=>{try{const h=$('#holdoutSeries').value,r=weightHoldout(m.classMeans.filter(x=>x.series!==h),m.classMeans.filter(x=>x.series===h),$('#candidateBases').value.split(',').map(Number));$('#fitWeightResults').innerHTML='<p>Selected base '+r.base+' g; held-out error '+(100*r.holdoutError).toFixed(2)+'%.</p>'+dataTable(['ID','Observed','Predicted','Residual'],r.residuals.map(x=>[x.id,x.observed,x.predicted.toFixed(3),x.residual.toFixed(3)]))+'<p>'+esc(r.note)+'</p>'}catch(e){$('#fitWeightResults').textContent=e.message}}}
function harrisGraph(contexts){const rows=validateContexts(contexts),levels=[...new Set(rows.map(r=>r.level))].sort((a,b)=>b-a),w=Math.max(600,Math.max(...levels.map(n=>rows.filter(r=>r.level===n).length))*190),h=levels.length*90+20,pos=new Map();levels.forEach((n,i)=>{const g=rows.filter(r=>r.level===n);g.forEach((r,j)=>pos.set(r.id,{x:w*(j+1)/(g.length+1),y:40+i*90}))});return '<div class="table-scroll"><svg viewBox="0 0 '+w+' '+h+'" style="min-width:500px;width:100%" role="img" aria-label="Stratigraphic graph, latest above earliest">'+rows.flatMap(r=>r.above.map(id=>{const a=pos.get(r.id),b=pos.get(id);return '<path d="M'+a.x+' '+(a.y+20)+' V'+((a.y+b.y)/2)+' H'+b.x+' V'+(b.y-20)+'" fill="none" stroke="#8e7558" stroke-width="2"/>'})).join('')+rows.map(r=>{const p=pos.get(r.id);return '<g transform="translate('+p.x+' '+p.y+')"><rect x="-80" y="-20" width="160" height="40" rx="8" fill="#d4b38b" stroke="#654b36"/><text y="4" text-anchor="middle" font-size="12" fill="#302820">'+esc(r.locus?'Layer '+r.locus:r.id.slice(0,22))+'</text></g>'}).join('')+'</svg></div>'+dataTable(['Context','Description','Above','Source locator'],rows.map(r=>[r.id,r.label,r.above.join(', '),r.locator||r.source]))}
function farmanaPanel(){const s=EVIDENCE.stratigraphy;return '<section class="glass card"><h3>'+esc(s.title)+'</h3><p>'+esc(s.qualification)+'</p>'+linkTo(s.sourceUrl,s.locator)+harrisGraph(s.contexts)+'</section>'}
function chronologyPage(){return head('chronology')+'<div class="notice">Conventional phase intervals and modeled date boundaries are distinct kinds of evidence.</div><div class="grid">'+EVIDENCE.chronology.map(r=>card(r.label,r.olderBCE+'–'+r.youngerBCE+' BCE · '+r.type,'<p>'+esc(r.qualification)+'</p>'+refs(r.sourceId))).join('')+'</div><a href="data/evidence-ledger.json" download>Download dated records</a>'}
function studyLinks(ids) {
  return sourceIds(ids).filter(id=>EVIDENCE.studyUpdates.some(s=>s.sourceId===id))
    .map(id=>`<a class="study-link" href="#updates?paper=${esc(id)}">Explore findings · ${esc(id)}</a>`).join('');
}

function studyChart({caption,rows,maximum,unit}) {
  return `<figure class="study-chart"><figcaption>${esc(caption)}</figcaption>
    ${rows.map(([label,value])=>`<div><span>${esc(label)}</span>
      <span class="study-track" aria-hidden="true"><span style="width:${100*value/maximum}%"></span></span>
      <strong>${esc(value)}${esc(unit)}</strong></div>`).join('')}
    </figure>`;
}

function studyCard(study, single) {
  const {sourceId,title,theme,date,method,finding,limits,chart,claimIds}=study;
  const source=EVIDENCE.sourceMetadata[sourceId];
  const claims=EVIDENCE.claims.filter(c=>claimIds.includes(c.id));
  const related=EVIDENCE.studyUpdates.find(s=>s.sourceId===study.related);
  const url='#updates?paper='+esc(sourceId);
  return `<article class="glass card study">
    <div class="eyebrow">${esc(theme)} · ${esc(date)}</div>
    <h3>${single?esc(title):`<a href="${url}">${esc(title)}</a>`}</h3>
    <p>${esc(finding)}</p>
    ${chart?studyChart(chart):''}
    <p class="study-limit"><strong>What remains uncertain</strong> ${esc(limits)}</p>
    <details${single?' open':''}>
      <summary>Method and evidence (${claims.length})</summary>
      <p>${esc(method)}</p>
      <ol>${claims.map(c=>`<li><strong>${esc(c.kind)}</strong> · ${esc(citationLocator(c))}
        <p>${esc(c.statement)}</p><p class="muted">${esc(c.qualification)}</p><small>${esc(c.verification)}</small></li>`).join('')}</ol>
      <p>${esc(source.title)}</p>
    </details>
    <footer>
      <p>${esc(source.author)} · ${esc(source.journal||source.classification)}</p>
      <div class="flex">${linkTo(source.fullText||source.url,source.fullText?'Read full paper':'Open source')}
        ${source.fullText?linkTo(source.url,'DOI'):''}
        ${single?'':`<a href="${url}">Study details</a>`}
      </div>
      ${related?`<p>Compare with <a href="#updates?paper=${esc(related.sourceId)}">${esc(related.title)}</a></p>`:''}
    </footer>
  </article>`;
}

function updatesPage() {
  const params=new URLSearchParams(location.hash.split('?')[1]);
  const studies=EVIDENCE.studyUpdates;
  const paper=studies.find(s=>s.sourceId===params.get('paper'));
  if(paper) return head('updates')+`<div class="study-filters">
    <a href="#updates">All studies</a><a href="#updates?theme=${slug(paper.theme)}">${esc(paper.theme)}</a>
    </div><div class="study-grid">${studyCard(paper,true)}</div>`;
  const themes=[...new Set(studies.map(s=>s.theme))];
  const selected=themes.find(t=>slug(t)===params.get('theme'));
  const rows=studies.filter(s=>!selected||s.theme===selected);
  return head('updates')+`<p class="study-intro">How do we know what people ate, made or traded? Follow each finding back to the researchers’ methods and sources.</p>
    <div class="study-filters" role="group" aria-label="Filter research by topic">
      ${['',...themes].map(theme=>{
        const count=studies.filter(s=>!theme||s.theme===theme).length;
        const active=theme===(selected||'');
        return `<a href="#updates${theme?'?theme='+slug(theme):''}"${active?' aria-current="page"':''}>${esc(theme||'All studies')} · ${count}</a>`;
      }).join('')}
    </div>
    <div class="study-grid">${rows.map(s=>studyCard(s,false)).join('')}</div>`;
}
function urbanEvidence(){return '<section class="glass card"><h3>Published quantitative evidence</h3>'+dataTable(['Feature','Metric','Value','Qualification','Claim ID'],EVIDENCE.urbanMeasurements.map(r=>[r.feature,r.metric,r.value+' '+r.unit,r.qualification,r.claimId]))+'<a href="#ledger">Trace supporting claims</a></section>'}
function provenancePanel(r){return '<h3 class="subhead">Provenance journey</h3><div class="grid">'+card('Discovery',r.discovery)+card('Findspot and date',r.site+' · '+r.date)+card('Current location',r.location,'<p>Intervening transfers and conservation history are not fully documented.</p>')+'</div>'+RDATA.excavations.filter(x=>x.recordId===r.id).map(x=>card('Recorded context',x.contextDescription,linkTo(x.source.url,x.source.title))).join('')}
function modelSourcesPanel(){return '<section class="glass card"><h3>External 3D documentation</h3>'+EVIDENCE.modelSources.map(r=>card(r.title,r.provenance,'<p>'+esc(r.rights)+'</p>'+linkTo(r.source,'View original'))).join('')+'</section>'}
function revisionsPage(){const r=EVIDENCE.revision;return head('versions')+'<div class="glass card"><p>Baseline: '+esc(r.baseline)+'</p>'+dataTable(['Dataset','Previous','Current'],[['Sites',r.previousCounts.sites,ARCHIVE.sites.length],['Catalogue records',r.previousCounts.artifacts,ARCHIVE.artifacts.length],['References',r.previousCounts.sources,ARCHIVE.sources.length],['Claims',r.previousCounts.claims,EVIDENCE.claims.length]])+'<p>'+esc(r.notes.join(' '))+'</p>'+linkTo('https://github.com/PatilPranav13-coder/Sindu-Saraswati-Vally-civiliation/commits/main/','Git revision history')+'</div>'}
function materialsPage(){return head('materials')+'<div class="notice">Catalogue descriptions, not new material analyses or unique-object counts.</div>'+dataTable(['Record','Material','Type','Findspot'],COLLECTION.map(r=>[r.name,r.material,r.kind,r.site]))}
