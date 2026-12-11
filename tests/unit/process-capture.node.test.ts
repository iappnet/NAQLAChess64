import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runCaptured} from '../../scripts/process-tools.mjs';
import {safeDatabaseOutput} from '../../scripts/db-output.mjs';

test('safe progress is delivered before process exit; split lines and secrets are not printed',async()=>{
 const safe:string[]=[];let beats=0;let finished=false;
 const job=runCaptured(process.execPath,['-e',`process.stdout.write('Starting data');setTimeout(()=>{process.stdout.write('base...\\n');console.error('sb_secret_fixture_never_print');console.log('x'.repeat(20000)+'Result: PASS');},30);setTimeout(()=>console.log('Files=1, Tests=13, 0 wallclock secs\\nResult: PASS'),300);`],process.env,{timeoutMs:5000,heartbeatMs:25,onHeartbeat:()=>{beats++;},onLine:line=>{const s=safeDatabaseOutput(line);if(s){if(s==='Starting database...')assert.equal(finished,false);safe.push(s);}}});
 const r=await job;finished=true;assert.equal(r.status,0);assert.equal(r.reason,undefined);assert.ok(beats>0);assert.deepEqual(safe,['Starting database...','Files=1, Tests=13','Result: PASS']);
});
test('hung CLI is stopped at deadline without exposing output or reporting success',async()=>{
 const lines:string[]=[];const r=await runCaptured(process.execPath,['-e',`console.log('sb_secret_fixture_never_print');setInterval(()=>{},1000)`],process.env,{timeoutMs:350,onLine:line=>{const s=safeDatabaseOutput(line);if(s)lines.push(s);}});assert.equal(r.reason,'TIMEOUT');assert.notEqual(r.status,0);assert.deepEqual(lines,[]);
});
