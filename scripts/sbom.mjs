import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const pkg=JSON.parse(readFileSync('package.json','utf8'));
const tree=JSON.parse(execFileSync(process.platform==='win32'?'pnpm.cmd':'pnpm',['list','--depth','Infinity','--json'],{encoding:'utf8',maxBuffer:32*1024*1024,shell:process.platform==='win32'}));
const components=new Map();
function collect(deps={}){for(const [name,obj] of Object.entries(deps)){if(!obj||typeof obj!=='object')continue;const n=obj.name||name;const version=obj.version;if(version&&!version.startsWith('link:')){const purl='pkg:npm/'+n.split('/').map(encodeURIComponent).join('/')+'@'+encodeURIComponent(version);components.set(purl,{type:'library',name:n,version,purl,'bom-ref':purl});}collect(obj.dependencies);collect(obj.optionalDependencies);}}
for(const root of tree){collect(root.dependencies);collect(root.devDependencies);collect(root.optionalDependencies);}
const licenses=JSON.parse(execFileSync(process.platform==='win32'?'pnpm.cmd':'pnpm',['licenses','list','--json'],{encoding:'utf8',maxBuffer:32*1024*1024,shell:process.platform==='win32'}));
mkdirSync('artifacts',{recursive:true});writeFileSync('artifacts/dependency-licenses.json',JSON.stringify(licenses,null,2));writeFileSync('artifacts/SBOM.json',JSON.stringify({bomFormat:'CycloneDX',specVersion:'1.5',version:1,metadata:{timestamp:new Date().toISOString(),component:{type:'application',name:pkg.name,version:pkg.version,licenses:[{license:{id:pkg.license}}]}},components:[...components.values()].sort((a,b)=>a.purl.localeCompare(b.purl))},null,2));console.log('SBOM components:',components.size);
