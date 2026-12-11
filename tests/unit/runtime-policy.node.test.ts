import {test} from 'node:test';
import assert from 'node:assert/strict';
import {isSupportedNode} from '../../scripts/runtime-policy.mjs';
import {readFileSync} from 'node:fs';
test('runtime policy rejects previous Node and pre-security-patch Node 24',()=>{
 for(const version of ['v20.20.2','v22.24.0','v24.11.0','v24.12.0','v24.23.9','v25.0.0','v24.24.0-rc.1','not-a-version']) assert.equal(isSupportedNode(version),false,version);
});
test('runtime policy accepts approved Node 24 series',()=>{
 for(const version of ['v24.24.0','24.24.1','v24.25.0']) assert.equal(isSupportedNode(version),true,version);
});
test('runtime and setup configuration are synchronized',()=>{
 const read=(path:string)=>readFileSync(new URL('../../'+path,import.meta.url),'utf8');
 const pkg=JSON.parse(read('package.json'));
 assert.equal(pkg.engines.node,'>=24.24.0 <25');
 assert.equal(pkg.packageManager,'pnpm@10.11.0');
 assert.equal(pkg.scripts['project:setup'],'node scripts/setup.mjs');
 assert.equal(read('.nvmrc').trim(),'24.24.0');
 assert.equal(read('.node-version').trim(),'24.24.0');
 assert.match(read('.npmrc'),/^engine-strict=true$/m);
 assert.match(read('.npmrc'),/^strict-peer-dependencies=true$/m);
 for(const file of ['ci.yml','deploy.yml','bootstrap-lock.yml']){
  const workflow=read('.github/workflows/'+file);
  assert.match(workflow,/node-version-file: '\.node-version'/);
  assert.match(workflow,/npm install --global pnpm@10\.11\.0/);
  assert.doesNotMatch(workflow,/22\.24\.0/);
 }
});
