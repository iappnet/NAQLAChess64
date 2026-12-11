// SPDX-License-Identifier: AGPL-3.0-or-later
import {Maia3} from 'maia3-js/web';
import {env} from 'onnxruntime-web';
import {MODEL_SHA256,MAX_ASSET} from './maia-assets.mjs';
// All assets are same-origin and prepared at build time; no runtime CDN or inference server.
const base=new URL('./',self.location.href);
env.wasm.numThreads=1;env.wasm.proxy=false;env.wasm.wasmPaths=base.href;
let started=false;
self.onmessage=async({data})=>{if(started)return;started=true;let maia;try{
 const response=await fetch(new URL('model.onnx',base),{redirect:'error'});if(!response.ok)throw Error('MODEL_UNAVAILABLE');const modelBytes=await response.arrayBuffer();if(!modelBytes.byteLength||modelBytes.byteLength>MAX_ASSET)throw Error('MODEL_SIZE');const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',modelBytes)),x=>x.toString(16).padStart(2,'0')).join('');if(digest!==MODEL_SHA256)throw Error('MODEL_HASH');
 maia=new Maia3({variant:'5m',modelBytes,executionProviders:['wasm'],temperature:0,topK:1});await maia.load();const result=await maia.predict({...data,temperature:0,topK:1});if(typeof result.bestMove!=='string'||!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(result.bestMove))throw Error('NO_LEGAL_MOVE');self.postMessage({type:'move',uci:result.bestMove});
 }catch{self.postMessage({type:'error'});}finally{try{await maia?.close();}catch{/* worker is terminated by controller */}}};
