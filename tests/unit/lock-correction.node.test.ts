import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=(path:string)=>readFileSync(new URL('../../'+path,import.meta.url),'utf8');
test('minimatch override and candidate lock retain the corrected version',()=>{
 const workspace=read('pnpm-workspace.yaml'); const lock=read('pnpm-lock.yaml');
 assert.match(workspace, /typescript-estree>minimatch@>=7\.0\.0 <11\.0\.12': '11\.0\.12'/);
 assert.match(lock, /typescript-estree>minimatch@>=7\.0\.0 <11\.0\.12': 11\.0\.12/);
 assert.doesNotMatch(lock, /minimatch(?:@|: )11\.0\.[6-9](?:\s|:)/);
 assert.match(lock,/minimatch@11\.0\.12:/);
 const evidence=JSON.parse(read('reports/lockfile-correction.json'));
 assert.ok(lock.includes(evidence.integrity_reused));
});
test('historical audit remains failed and separate from the current candidate',()=>{
 const report=JSON.parse(read('reports/baseline-v0.1.2/audit-report.json'));
 const verdict=JSON.parse(read('reports/baseline-v0.1.2/audit-verdict.json'));
 assert.equal(report.metadata.vulnerabilities.low,1);
 assert.equal(Object.values(report.advisories).length,1);
 assert.equal(verdict.pass,false);
 assert.equal(report.actions[0].target,'11.0.12');
});
