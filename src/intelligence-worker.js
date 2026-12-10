import {env,pipeline} from 'https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2/dist/transformers.min.js';

env.allowLocalModels=false;
env.backends.onnx.wasm.numThreads=1;
env.backends.onnx.wasm.wasmPaths='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.14.0/dist/';

let extractor, vectors;
const embedding={pooling:'mean',normalize:true};
async function embeddings(text) {
  return (await extractor(text,embedding)).tolist();
}

self.onmessage=async({data})=>{
  try {
    if(data.type==='initialize') {
      extractor=await pipeline('feature-extraction','Xenova/all-MiniLM-L6-v2',{
        revision:'751bff37182d3f1213fa05d7196b954e230abad9',quantized:true
      });
      vectors=[];
      for(let i=0;i<data.passages.length;i+=8)vectors.push(...await embeddings(data.passages.slice(i,i+8)));
      self.postMessage({type:'ready'});
    } else if(data.type==='query' && vectors) {
      const [query]=await embeddings(data.question);
      const similarities=vectors.map(vector=>vector.reduce((sum,value,i)=>sum+value*query[i],0));
      self.postMessage({type:'results',revision:data.revision,similarities});
    }
  } catch {
    self.postMessage({type:'error'});
  }
};
