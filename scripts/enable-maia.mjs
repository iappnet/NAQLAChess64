// SPDX-License-Identifier: AGPL-3.0-or-later
// Explicit, one-time dependency lock extension; never changes the lock during ordinary setup.
import {readFileSync,writeFileSync,rmSync} from 'node:fs';
import {pnpm,requireSuccess} from './process-tools.mjs';
if(!process.argv.includes('--confirm-maia'))throw Error('Use --confirm-maia to resolve and pin the two Maia runtime dependencies.');
const run=args=>requireSuccess(pnpm(args),args.join(' '));
run(['run','preflight']);
const manifest=readFileSync('package.json');const lock=readFileSync('pnpm-lock.yaml');const pkg=JSON.parse(manifest.toString());
try{
 const names=['maia3-js','onnxruntime-web'];const specs=names.map(name=>{const existing=pkg.dependencies?.[name];if(existing){if(!/^\d+\.\d+\.\d+$/.test(existing))throw Error('Exact Maia runtime version required');return `${name}@${existing}`;}const result=pnpm(['view',name,'version','--json'],true);requireSuccess(result,`registry metadata for ${name}`);const version=JSON.parse(result.stdout);if(typeof version!=='string'||!/^\d+\.\d+\.\d+$/.test(version))throw Error('Could not resolve a stable exact Maia runtime version');return `${name}@${version}`;});
 console.log('Resolved exact Maia dependencies:',specs.join(', '));
 if(names.some(name=>!pkg.dependencies?.[name]))run(['add','-w','--save-exact','--lockfile-only','--ignore-scripts',...specs]);
 const updated=JSON.parse(readFileSync('package.json','utf8'));for(const [name,version] of Object.entries(pkg.dependencies??{}))if(updated.dependencies[name]!==version)throw Error('Existing direct dependency was changed');
 run(['install','--lockfile-only','--frozen-lockfile','--ignore-scripts']);run(['run','audit:strict']);run(['install','--frozen-lockfile']);run(['run','build']);run(['run','audit:strict']);run(['run','sbom']);console.log('Maia runtime pinned and assets prepared. Run pnpm run test:maia for actual browser inference.');
}catch(error){writeFileSync('package.json',manifest);writeFileSync('pnpm-lock.yaml',lock);rmSync('apps/web/public/engines/maia3-5m',{recursive:true,force:true});rmSync('apps/web/dist/engines/maia3-5m',{recursive:true,force:true});throw error;}
