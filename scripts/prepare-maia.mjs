// SPDX-License-Identifier: AGPL-3.0-or-later
import {readFileSync,writeFileSync,mkdirSync,copyFileSync,existsSync,rmSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {MODEL_URL,MODEL_SHA256,MAX_ASSET} from './maia-assets.mjs';
const pkg=JSON.parse(readFileSync('package.json','utf8'));
const dst='apps/web/public/engines/maia3-5m';
const versions=['maia3-js','onnxruntime-web'].map(name=>pkg.dependencies?.[name]);
// No mock or substitute engine is published if the optional real runtime is not enabled.
rmSync(dst,{recursive:true,force:true});
if(versions.every(x=>!x)){console.log('Maia-3 not enabled. Stockfish remains available.');process.exit(0);}
if(versions.some(x=>typeof x!=='string'||!/^\d+\.\d+\.\d+$/.test(x)))throw Error('Maia requires exact runtime versions; run engine:enable-maia first.');
for(const [i,name] of ['maia3-js','onnxruntime-web'].entries()){const installed=JSON.parse(readFileSync(join('node_modules',name,'package.json'),'utf8'));if(installed.name!==name||installed.version!==versions[i])throw Error('Maia runtime differs from the reviewed package manifest');}
const hash=b=>createHash('sha256').update(b).digest('hex');const cache='artifacts/maia3-5m.onnx';mkdirSync('artifacts',{recursive:true});
if(!existsSync(cache)||hash(readFileSync(cache))!==MODEL_SHA256){const response=await fetch(MODEL_URL,{signal:AbortSignal.timeout(180000)});if(!response.ok||!response.body)throw Error('Maia model download failed');const chunks=[];let bytes=0;for await(const chunk of response.body){bytes+=chunk.length;if(bytes>MAX_ASSET)throw Error('Maia model exceeds asset size');chunks.push(chunk);}const model=Buffer.concat(chunks);if(hash(model)!==MODEL_SHA256)throw Error('Maia model checksum mismatch');writeFileSync(cache,model);}
mkdirSync(dst,{recursive:true});
try{
 copyFileSync(cache,join(dst,'model.onnx'));
 const ort='node_modules/onnxruntime-web/dist';const runtime=readdirSync(ort).filter(n=>/^ort-wasm-simd-threaded\.(?:mjs|wasm)$/.test(n));if(!runtime.some(n=>n.endsWith('.wasm'))||!runtime.some(n=>n.endsWith('.mjs')))throw Error('Unsupported ONNX WASM layout');for(const name of runtime)copyFileSync(join(ort,name),join(dst,name));
 const {build}=await import('esbuild');await build({entryPoints:['scripts/maia-worker.mjs'],bundle:true,format:'esm',platform:'browser',target:'es2022',outfile:join(dst,'worker.js'),minify:true,plugins:[{name:'cpu-only-ort',setup(builder){builder.onResolve({filter:/^onnxruntime-web$/},args=>builder.resolve('onnxruntime-web/wasm',{resolveDir:args.resolveDir,kind:args.kind,importer:args.importer}));}}]});
 const files=readdirSync(dst).map(name=>{const b=readFileSync(join(dst,name));if(!b.length||b.length>MAX_ASSET)throw Error('Unsupported Maia asset size');if(name.endsWith('.wasm')&&b.subarray(0,4).toString('hex')!=='0061736d')throw Error('Invalid ONNX WASM');return {name,bytes:b.length,sha256:hash(b)};});
 writeFileSync(join(dst,'provenance.json'),JSON.stringify({engine:'Maia-3 5M',variant:'standard',source:'https://github.com/CSSLab/maia3',model:MODEL_URL,modelSHA256:MODEL_SHA256,packages:{'maia3-js':versions[0],'onnxruntime-web':versions[1]},files},null,2)+'\n');console.log('Maia-3 browser assets prepared and hashed; real browser acceptance required.');
}catch(error){rmSync(dst,{recursive:true,force:true});throw error;}
