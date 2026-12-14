'use strict';

const researchStopWords=new Set(('a an and are as at be been but by can could did do does for from had has have how i in is it me of on or s should that the their they this to was were what when where which who why will with would you about explain tell known evidence research archaeological').split(' '));

function researchTerms(text) {
  return (String(text).normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().match(/[a-z0-9]+/g)||[])
    .filter(term=>term.length>1 && !researchStopWords.has(term))
    .map(term=>term.length>4 && /[^s]s$/.test(term)?term.slice(0,-1):term);
}

function researchPassages(archive,ledger) {
  const sites=new Map(archive.sites.map(x=>[x.id,x.name]));
  const objects=new Map(archive.encyclopedia.map(x=>[x.id,x]));
  const records=new Map(archive.sources.map(x=>[x.id,x]));
  const studies=new Map((ledger.studyUpdates||[]).flatMap(s=>s.claimIds.map(id=>[id,s])));
  return [
    ...ledger.claims.map(c=>{
      const object=objects.get(c.recordId), study=studies.get(c.id);
      return {
        id:'claim:'+c.id, title:study?.title||object?.name||sites.get(c.recordId)||c.author||'Evidence ledger',
        text:c.statement, kind:c.kind, limit:c.qualification,
        locator:[c.page&&'p. '+c.page,c.figure&&'fig. '+c.figure,c.table&&'table '+c.table,c.section].filter(Boolean).join(' · '),
        sources:[{url:c.sourceUrl,title:records.get(c.sourceId)?.title||c.author||'Supporting source'}],
        route:study?'updates?paper='+study.sourceId:object?'object-'+object.id:'ledger'
      };
    }),
    ...(archive.artifacts||[]).map(r=>({
      id:'artifact:'+r.id,title:r.title||r.name,text:[r.findspot,r.material,r.dateDescription,r.interpretation,r.observation,r.collection].join(' '),
      kind:r.sourceLabel||'Object catalogue',limit:'Findspots, dates and interpretations have different degrees of certainty. Check the individual record.',
      sources:[{title:r.sourceLabel||r.collection,url:r.sourceUrl},...(r.additionalSource?[r.additionalSource]:[])],
      route:'artifacts?find='+r.id
    })),
    ...archive.encyclopedia.flatMap(r=>r.sections.map((s,i)=>({
      id:'object:'+r.id+':'+i, title:r.name+' · '+s.title, text:s.text, kind:s.status,
      limit:'The listed references cover the catalogue record as a whole.',
      sources:r.sources, route:'object-'+r.id
    }))),
    ...archive.sites.map(s=>({
      id:'site:'+s.id,title:s.name+' · '+s.location, text:[s.excavationHistory,s.layout,s.finds].filter(Boolean).join(' '),
      kind:'Site catalogue summary', limit:'The listed references cover the site record as a whole.',
      sources:s.sourceIds.map(id=>records.get(id)).filter(Boolean), route:'sites'
    }))
  ].filter(p=>p.text && p.sources.some(source=>/^https:\/\//.test(source.url)));
}

function researchIndex(passages) {
  const frequencies=new Map();
  const entries=passages.map(p=>{
    const title=new Set(researchTerms(p.title));
    const text=new Set(researchTerms(p.text));
    for(const term of new Set([...title,...text]))frequencies.set(term,1+(frequencies.get(term)||0));
    return {passage:p,title,text};
  });
  return {entries,frequencies};
}

function rankResearch(index,question,similarities) {
  const terms=new Set(researchTerms(question));
  if(!terms.size)return [];
  const {entries,frequencies}=index;
  return entries.map(({passage,title,text},i)=>{
    let lexical=0;
    for(const term of terms) {
      const idf=Math.log(1+entries.length/(frequencies.get(term)||1));
      lexical+=idf*((title.has(term)?1.65:0)+(text.has(term)?1:0));
    }
    const semantic=similarities?.[i]??0;
    return {passage,eligible:lexical>0 || semantic>=.42,
      score:(lexical/(lexical+8))*.55+Math.max(0,semantic)*.45};
  }).filter(r=>r.eligible).sort((a,b)=>b.score-a.score).slice(0,5).map(r=>r.passage);
}

if(typeof module!=='undefined')module.exports={researchPassages,researchIndex,rankResearch};

function intelligencePage() {
  return head('intelligence')+
    '<form id="researchQuestionForm" class="glass card"><label for="researchQuestion">Ask about the archive</label>'+
    '<textarea id="researchQuestion" rows="3" maxlength="500" required placeholder="How did water leave the Great Bath?"></textarea>'+
    '<div class="toolbar"><button class="primary">Find evidence</button><button id="researchSemantic" type="button" aria-pressed="false">Enable neural search</button>'+
    '<button id="researchDraft" type="button" hidden disabled>Draft a cited answer</button></div>'+
    '<p id="researchModelStatus" role="status">Keyword search is ready. Neural search downloads a MiniLM Transformer and runs it in your browser.</p>'+
    '<p id="researchGenerationStatus" class="muted"></p></form>'+
    '<section id="researchAnswer" class="glass card subhead" aria-live="polite" hidden></section>'+
    '<h3 class="subhead">Retrieved evidence</h3><p id="researchResultStatus" role="status">Search to see excerpts and source links.</p>'+
    '<div id="researchResults" class="list"></div>';
}

function initIntelligence() {
  const form=$('#researchQuestionForm'), input=$('#researchQuestion');
  const semanticButton=$('#researchSemantic'), draft=$('#researchDraft'), answer=$('#researchAnswer');
  const modelStatus=$('#researchModelStatus'), genStatus=$('#researchGenerationStatus');
  const resultStatus=$('#researchResultStatus'), results=$('#researchResults');
  const controller=new AbortController(), {signal}=controller;
  const corpus=researchPassages(ARCHIVE,EVIDENCE), index=researchIndex(corpus);
  let worker, ready=false, question='', retrieved=[], revision=0, canGenerate=false, running=false;

  const updateDraft=()=>{draft.disabled=!canGenerate||!retrieved.length||running||question!==input.value.trim();};
  const renderResults=(matches,mode)=>{
    retrieved=matches;
    resultStatus.textContent=matches.length?matches.length+' results · '+mode:'No matching evidence in this archive. Try a site, object or more specific term.';
    results.innerHTML=matches.map((p,i)=>'<article class="glass card" id="research-source-'+(i+1)+'"><span class="tag">['+(i+1)+'] '+esc(p.kind)+'</span>'+
      '<h3>'+esc(p.title)+'</h3><p>'+esc(p.text)+'</p>'+
      (p.limit?'<p class="muted">'+esc(p.limit)+'</p>':'')+(p.locator?'<p>'+esc(p.locator)+'</p>':'')+
      '<ul>'+p.sources.filter(s=>safeHttps(s.url)).map(s=>'<li>'+linkTo(s.url,s.title)+'</li>').join('')+'</ul>'+
      '<a href="#'+esc(p.route)+'">Open archive record</a></article>').join('');
    updateDraft();
  };
  const search=()=>{
    revision++;
    question=input.value.trim();
    answer.hidden=true;
    renderResults(rankResearch(index,question),'keyword search');
    if(ready && question)worker.postMessage({type:'query',question,revision});
  };

  form.onsubmit=e=>{e.preventDefault();search();};
  input.oninput=updateDraft;
  semanticButton.onclick=()=>{
    if(worker)return;
    semanticButton.disabled=true;
    modelStatus.textContent='Loading and indexing the MiniLM Transformer. Keyword search is available while it loads.';
    const fail=()=>{
      worker?.terminate();
      worker=null;
      ready=false;
      semanticButton.disabled=false;
      semanticButton.textContent='Enable neural search';
      semanticButton.setAttribute('aria-pressed','false');
      modelStatus.textContent='Neural search could not load. Keyword search is available.';
      if(question)renderResults(rankResearch(index,question),'keyword search');
    };
    try {
      worker=new Worker('src/intelligence-worker.js',{type:'module'});
      worker.onerror=fail;
      worker.onmessage=({data})=>{
        if(data.type==='error'){fail();return;}
        if(data.type==='ready'){
          ready=true;
          semanticButton.setAttribute('aria-pressed','true');
          semanticButton.textContent='Neural search enabled';
          modelStatus.textContent='MiniLM Transformer ready. Questions are embedded locally in this browser.';
          if(question)worker.postMessage({type:'query',question,revision});
        }
        if(data.type==='results' && data.revision===revision) {
          renderResults(rankResearch(index,question,data.similarities),'neural and keyword search');
        }
      };
      worker.postMessage({type:'initialize',passages:corpus.map(p=>p.title+'. '+p.text)});
    } catch {fail();}
  };

  fetch('api/intelligence',{signal}).then(r=>r.ok?r.json():null).then(info=>{
    if(signal.aborted)return;
    canGenerate=info?.available===true && info?.signedIn===true;
    draft.hidden=!canGenerate;
    genStatus.innerHTML=canGenerate?'Drafting sends your question and selected archive evidence to the server’s local language model.':
      info?.available?'To draft an answer, <a href="#workspace">sign in to the research workspace</a>.':'Cited answer drafting is available on servers with a local language model configured.';
    updateDraft();
  }).catch(()=>{});

  draft.onclick=async()=>{
    if(draft.disabled)return;
    running=true;
    updateDraft();
    const version=revision, sources=[...retrieved];
    answer.hidden=false;
    answer.textContent='Drafting from the retrieved evidence…';
    try {
      const response=await fetch('api/intelligence',{signal,method:'POST',
        headers:{'Content-Type':'application/json','X-Research-Client':'1'},
        body:JSON.stringify({question,passageIds:sources.map(p=>p.id)})});
      const data=await response.json();
      if(!response.ok)throw Error(data.error||'The model is unavailable.');
      if(signal.aborted||version!==revision)return;
      if(!data.paragraphs.length){answer.textContent='The selected evidence does not support an answer.';return;}
      if(sources.some((p,i)=>p.id!==retrieved[i]?.id))renderResults(sources,'sources used for the draft');
      answer.innerHTML='<h3>Draft answer</h3><p class="muted">Generated from the retrieved excerpts. Follow the citations to verify each statement.</p>'+
        data.paragraphs.map(row=>'<p>'+esc(row.text)+' '+row.citations.map(n=>
          '<button type="button" class="research-citation" data-citation="'+Number(n)+'" aria-label="View source '+Number(n)+'">['+Number(n)+']</button>').join(' ')+'</p>').join('');
      answer.querySelectorAll('[data-citation]').forEach(button=>button.onclick=()=>{
        document.getElementById('research-source-'+button.dataset.citation)?.scrollIntoView({block:'center'});
      });
    } catch(error) {
      if(!signal.aborted && version===revision)answer.textContent=error.message||'The model is unavailable.';
    } finally {running=false;updateDraft();}
  };
  cleanup=()=>{controller.abort();worker?.terminate();};
}
