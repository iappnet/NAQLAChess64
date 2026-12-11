import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,writeFileSync,rmSync,mkdirSync,readdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync,spawn} from 'node:child_process';
import {createServer} from 'node:http';
import {fileURLToPath} from 'node:url';
const script=fileURLToPath(new URL('../../scripts/local-devops.mjs',import.meta.url));
function fixture(){const cwd=mkdtempSync(join(tmpdir(),'naqlachess64-gate-test-'));writeFileSync(join(cwd,'package.json'),JSON.stringify({version:'0.1.11'}));writeFileSync(join(cwd,'pnpm-lock.yaml'),'fixture');const cli=join(cwd,'pnpm.cjs');writeFileSync(cli,`const fs=require('node:fs');const args=process.argv.slice(2);fs.appendFileSync('calls.jsonl',JSON.stringify(args)+'\\n');if(args.includes('audit:strict'))process.exit(1);`);return {cwd,cli};}
test('Local DevOps deploy requires explicit confirmation before invoking any command',()=>{const {cwd,cli}=fixture();try{const r=spawnSync(process.execPath,[script,'deploy'],{cwd,env:{...process.env,npm_execpath:cli},encoding:'utf8'});assert.equal(r.status,1);assert.match(r.stderr,/Explicit --confirm-staging/);assert.throws(()=>readFileSync(join(cwd,'calls.jsonl')));assert.equal(JSON.parse(readFileSync(join(cwd,'artifacts/local-devops-deploy.json'),'utf8')).outcome,'FAIL');}finally{rmSync(cwd,{recursive:true,force:true});}});
test('Local DevOps deploy stops before install and deploy if strict audit fails',()=>{const {cwd,cli}=fixture();try{const r=spawnSync(process.execPath,[script,'deploy','--confirm-staging'],{cwd,env:{...process.env,npm_execpath:cli},encoding:'utf8'});assert.equal(r.status,1);const calls=readFileSync(join(cwd,'calls.jsonl'),'utf8').trim().split('\n').map(x=>JSON.parse(x));assert.deepEqual(calls,[['run','preflight'],['install','--lockfile-only','--frozen-lockfile','--ignore-scripts'],['run','audit:strict']]);const report=JSON.parse(readFileSync(join(cwd,'artifacts/local-devops-deploy.json'),'utf8'));assert.equal(report.outcome,'FAIL');assert.equal(report.steps.at(-1).status,'FAIL');}finally{rmSync(cwd,{recursive:true,force:true});}});

// Exercise the actual orchestration script with fake Docker and CLI processes.
// No network, Docker daemon, or cloud database is used by these regression tests.
function dbFixture(failures:string[],unsafe=false,emptyResult=false,bypass=false){
 const cwd=mkdtempSync(join(tmpdir(),'naqlachess64-db-test-'));
 const cli=join(cwd,'pnpm.cjs');
 const bin=join(cwd,'bin');
 const temp=join(cwd,'tmp');
 const socketDir=mkdtempSync('/tmp/naq-fixture-');const socket=join(socketDir,'d.sock');
 mkdirSync(bin);mkdirSync(temp);mkdirSync(join(cwd,'supabase'));
 for(const d of ['migrations','tests'])mkdirSync(join(cwd,'supabase',d));
 writeFileSync(join(cwd,'supabase/config.toml'),'project_id = "fixture"\n');
 writeFileSync(join(cwd,'supabase/seed.sql'),'');
 writeFileSync(join(cwd,'package.json'),JSON.stringify({version:'0.1.11'}));
 writeFileSync(join(bin,'docker'),`#!/bin/sh
exec "${process.execPath}" "${join(cwd,'docker-fixture.cjs')}" "$@"
`,{mode:0o755});
 writeFileSync(join(cwd,'docker-fixture.cjs'),`const fs=require('node:fs');const a=process.argv.slice(2);const [cmd,sub]=a;const state='network.txt';
 if(cmd==='context')console.log('unix://'+process.env.NAQLA_FIXTURE_SOCKET);
 else if(cmd==='network'&&sub==='create'){fs.writeFileSync(state,a.at(-1));console.log(a.at(-1));}
 else if(cmd==='network'&&sub==='inspect'){const name=fs.readFileSync(state,'utf8');console.log(JSON.stringify([{Name:name,Id:'a'.repeat(64),Driver:'bridge',Options:{'com.docker.network.bridge.host_binding_ipv4':'127.0.0.1'},Containers:fs.existsSync('started')?{['0123456789ab'+'0'.repeat(52)]:{}}:{}}]));}
 else if(cmd==='network'&&sub==='ls')console.log(fs.readFileSync(state,'utf8'));
 else if(cmd==='network'&&sub==='rm')fs.unlinkSync(state);
 else if(cmd==='ps')console.log('0123456789ab');
 else if(cmd==='inspect'){const name=fs.readFileSync(state,'utf8');const id=name.replace(/-loopback$/,'');console.log(JSON.stringify([{Name:'/supabase_db_'+id,State:{Running:true},HostConfig:{NetworkMode:'bridge',PortBindings:{'5432/tcp':[{HostIp:'127.0.0.1',HostPort:'54322'}]}},Config:{Labels:{'com.supabase.cli.project':id}},NetworkSettings:{Networks:{[name]:{NetworkID:'a'.repeat(64)}},Ports:{'5432/tcp':[{HostIp:process.env.NAQLA_UNSAFE==='true'?'0.0.0.0':'127.0.0.1',HostPort:'54322'}],'8080/tcp':null}}}]));}`);
 writeFileSync(cli,`const fs=require('node:fs');const args=process.argv.slice(2);fs.appendFileSync('calls.jsonl',JSON.stringify(args)+'\\n');console.log('Secret sb_secret_fixture_never_print');console.error('postgresql://test:fixture_password@localhost:54322/db');const action=args[2]==='db'&&args[3]==='start'?'start':args[2];if(JSON.parse(process.env.NAQLA_FIXTURE_FAILURES).includes(action))process.exit(1);if(action==='start'){if(process.env.NAQLA_BYPASS==='true'){fs.writeFileSync('started','yes');return;}const name=fs.readFileSync('network.txt','utf8').replace(/-loopback$/,'');const data=JSON.stringify({HostConfig:{NetworkMode:name+'-loopback',PortBindings:{'5432/tcp':[{HostIp:'0.0.0.0',HostPort:'54322'}]}}});const req=require('node:http').request({socketPath:process.env.DOCKER_HOST.slice(7),path:'/v1.45/containers/create?name=supabase_db_'+name,method:'POST',headers:{'content-length':Buffer.byteLength(data)}},res=>{res.resume();res.on('end',()=>{if(res.statusCode!==201)process.exitCode=1;else fs.writeFileSync('started','yes');});});req.on('error',()=>{process.exitCode=1;});req.end(data);}if(action==='test'&&process.env.NAQLA_EMPTY!=='true')console.log('Files=1, Tests=13, 0 wallclock secs\\nResult: PASS');if(action==='stop'&&fs.existsSync('started'))fs.unlinkSync('started');`);
 const run=async()=>{
  const server=createServer(async(req,res)=>{const chunks:Buffer[]=[];for await(const chunk of req)chunks.push(chunk);const body=JSON.parse(Buffer.concat(chunks).toString());writeFileSync(join(cwd,'forwarded.json'),JSON.stringify(body));res.writeHead(body.HostConfig.PortBindings['5432/tcp'][0].HostIp==='127.0.0.1'?201:400);res.end('{}');});
  await new Promise<void>((resolve,reject)=>{server.once('error',reject);server.listen(socket,resolve);});
  try{return await new Promise<{status:number|null,stdout:string,stderr:string}>((resolve,reject)=>{const child=spawn(process.execPath,[script,'db'],{cwd,env:{...process.env,npm_execpath:cli,PATH:bin+':'+process.env.PATH,TMPDIR:temp,NAQLA_FIXTURE_FAILURES:JSON.stringify(failures),NAQLA_UNSAFE:String(unsafe),NAQLA_EMPTY:String(emptyResult),NAQLA_BYPASS:String(bypass),NAQLA_FIXTURE_SOCKET:socket,DOCKER_HOST:'',DOCKER_CONTEXT:''}});let stdout='',stderr='';child.stdout.on('data',d=>stdout+=d);child.stderr.on('data',d=>stderr+=d);child.on('error',reject);child.on('close',status=>resolve({status,stdout,stderr}));});}
  finally{await new Promise<void>(resolve=>server.close(()=>resolve()));rmSync(socketDir,{recursive:true,force:true});}
 };
 const inspect=()=>({calls:readFileSync(join(cwd,'calls.jsonl'),'utf8').trim().split('\n').map(x=>JSON.parse(x) as string[]),report:JSON.parse(readFileSync(join(cwd,'artifacts/local-devops-db.json'),'utf8')),remaining:readdirSync(temp)});
 return {cwd,run,inspect};
}
for(const scenario of [
 {name:'success cleans isolated directory',failures:[],exit:0,calls:['start','test','stop'],remaining:0,errors:[]},
 {name:'failed pgTAP still stops DB and preserves primary error',failures:['test'],exit:1,calls:['start','test','stop'],remaining:0,errors:['RLS/pgTAP local DB failed']},
 {name:'failed cleanup remains a failed gate',failures:['stop'],exit:1,calls:['start','test','stop'],remaining:1,errors:['isolated local DB stop failed']},
 {name:'combined failure reports both errors without masking pgTAP',failures:['test','stop'],exit:1,calls:['start','test','stop'],remaining:1,errors:['RLS/pgTAP local DB failed','cleanup also failed: isolated local DB stop failed']},
 {name:'failed start cleans partial project and never runs pgTAP',failures:['start'],exit:1,calls:['start','stop'],remaining:0,errors:['isolated local DB start failed']},
])test('Local DevOps DB: '+scenario.name,{skip:process.platform==='win32'?'POSIX Docker CLI fixture':false},async()=>{
 const f=dbFixture(scenario.failures);try{const r=await f.run();assert.equal(r.status,scenario.exit,r.stderr);assert.doesNotMatch(r.stdout+r.stderr,/fixture_never_print|fixture_password/);const {calls,report,remaining}=f.inspect();assert.deepEqual(calls.map(x=>x[2]==='db'&&x[3]==='start'?'start':x[2]),scenario.calls);assert.equal(remaining.length,scenario.remaining);assert.equal(report.outcome,scenario.exit===0?'PASS':'FAIL');if(scenario.exit===0){assert.equal(JSON.parse(readFileSync(join(f.cwd,'forwarded.json'),'utf8')).HostConfig.PortBindings['5432/tcp'][0].HostIp,'127.0.0.1');assert.ok(report.steps.some((x:{name:string,status:string})=>x.name==='explicit loopback at container creation'&&x.status==='PASS'));}for(const message of scenario.errors)assert.ok(r.stderr.includes(message),r.stderr);for(const call of calls){assert.ok(call.includes('--workdir'));assert.ok(call.includes('--network-id'));}}finally{rmSync(f.cwd,{recursive:true,force:true});}
});

test('Local DevOps DB: unsafe published ports block pgTAP and clean project',{skip:process.platform==='win32'},async()=>{const f=dbFixture([],true);try{const r=await f.run();assert.equal(r.status,1);assert.match(r.stderr,/port binding verification failed/);assert.deepEqual(f.inspect().calls.map(x=>x[2]==='db'&&x[3]==='start'?'start':x[2]),['start','stop']);assert.equal(f.inspect().remaining.length,0);}finally{rmSync(f.cwd,{recursive:true,force:true});}});

test('Local DevOps DB: empty pgTAP result cannot pass the gate',{skip:process.platform==='win32'},async()=>{const f=dbFixture([],false,true);try{const r=await f.run();assert.equal(r.status,1);assert.match(r.stderr,/missing positive pgTAP result/);assert.equal(f.inspect().report.outcome,'FAIL');assert.equal(f.inspect().remaining.length,0);}finally{rmSync(f.cwd,{recursive:true,force:true});}});

test('Local DevOps DB: CLI bypass of guarded creation cannot pass',{skip:process.platform==='win32'},async()=>{const f=dbFixture([],false,false,true);try{const r=await f.run();assert.equal(r.status,1);assert.match(r.stderr,/did not witness exactly one guarded database creation/);assert.deepEqual(f.inspect().calls.map(x=>x[2]==='db'&&x[3]==='start'?'start':x[2]),['start','stop']);}finally{rmSync(f.cwd,{recursive:true,force:true});}});
