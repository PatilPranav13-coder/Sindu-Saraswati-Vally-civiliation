importScripts('research-engine.js');
self.onmessage=e=>{try{const {rows,targets,iterations,seed,mode,aliases}=e.data;const results=targets.map((t,i)=>experiment(rows,t,iterations,seed+i,mode,aliases,p=>self.postMessage({progress:(i+p)/targets.length})));self.postMessage({results:adjustP(results)})}catch(e){self.postMessage({error:e.message})}};
