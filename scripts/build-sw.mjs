import {build} from 'esbuild';
import {readdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
const root='apps/web/dist';
await build({entryPoints:['apps/web/src/fcm-sw.ts'],bundle:true,minify:true,format:'iife',platform:'browser',target:'es2022',outfile:join(root,'fcm-bundle.js')});
async function walk(dir,prefix=''){const result=[];for(const e of await readdir(dir,{withFileTypes:true})){if(e.isDirectory())result.push(...await walk(join(dir,e.name),prefix+e.name+'/'));else result.push(prefix+e.name);}return result;}
const files=(await walk(root)).filter(x=>!['sw.js','fcm-bundle.js','_headers'].includes(x)&&!x.endsWith('.map')).sort();
const h=createHash('sha256');for(const f of files){h.update(f);h.update(await readFile(join(root,f)));}
const runtime=await readFile('scripts/sw-runtime.js','utf8');h.update(runtime);
const optional=files.filter(f=>f.startsWith('engines/maia3-5m/'));const core=files.filter(f=>!optional.includes(f));
const config=`const CACHE='naqlachess64-shell-${h.digest('hex').slice(0,16)}';\nconst PRECACHE=${JSON.stringify(core.map(x=>x==='index.html'?'/':'/'+x))};\nconst OPTIONAL_ASSETS=${JSON.stringify(optional.map(x=>'/'+x))};\n`;
await writeFile(join(root,'sw.js'),config+runtime);
console.log(`PWA: ${core.length} files precached; ${optional.length} optional Maia assets cached on demand.`);
