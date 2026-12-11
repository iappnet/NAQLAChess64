import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { pnpm } from './process-tools.mjs';
import { evaluateAudit } from './audit-policy.mjs';
if (!existsSync('pnpm-lock.yaml')) throw new Error('Missing current pnpm-lock.yaml. Run pnpm run project:setup first. Do not use the historical lock in reports.');
mkdirSync('artifacts',{recursive:true});
const result=pnpm(['audit','--json','--audit-level','low'],true);
writeFileSync('artifacts/audit-report.json',result.stdout??'');
writeFileSync('artifacts/audit-stderr.log',result.stderr??'');
let report;try{report=JSON.parse(result.stdout??'');}catch{throw new Error('Audit service failed or returned invalid JSON. Inspect artifacts/audit-stderr.log.');}
const verdict=evaluateAudit(report);
writeFileSync('artifacts/audit-verdict.json',JSON.stringify({...verdict,exitCode:result.status},null,2)+'\n');
if (result.error || result.status!==0 || !verdict.pass) throw new Error('Security gate FAILED: '+verdict.reason+'; see artifacts/audit-report.json');
console.log('Security gate PASS: '+verdict.reason);
