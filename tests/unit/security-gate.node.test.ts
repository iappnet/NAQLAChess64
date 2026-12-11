import {test} from 'node:test';
import assert from 'node:assert/strict';
import {evaluateAudit} from '../../scripts/audit-policy.mjs';
const clean={advisories:{},metadata:{vulnerabilities:{info:0,low:0,moderate:0,high:0,critical:0},totalDependencies:10}};
test('audit permits valid nonempty clean graph',()=>assert.equal(evaluateAudit(clean).pass,true));
test('audit rejects low and higher severity findings',()=>{for(const severity of ['low','moderate','high','critical'])assert.equal(evaluateAudit({...clean,metadata:{...clean.metadata,vulnerabilities:{...clean.metadata.vulnerabilities,[severity]:1}}}).pass,false);});
test('audit rejects missing, empty, invalid or inconsistent report',()=>{for(const r of [null,{}, {error:'network'}, {...clean,advisories:{id:{severity:'high'}}},{...clean,metadata:{...clean.metadata,totalDependencies:0}},{...clean,metadata:{...clean.metadata,vulnerabilities:{}}}])assert.equal(evaluateAudit(r).pass,false);});

test('original audit baseline has 84 distinct advisories and 98 reported instances',async()=>{
 const {readFileSync}=await import('node:fs');
 const original=JSON.parse(readFileSync(new URL('../../reports/baseline-v0.1.0/audit-report.json',import.meta.url),'utf8'));
 assert.equal(Object.keys(original.advisories).length,84);
 assert.equal(original.actions.flatMap((a:{resolves:unknown[]})=>a.resolves).length,98);
 assert.equal(evaluateAudit(original).pass,false);
});
