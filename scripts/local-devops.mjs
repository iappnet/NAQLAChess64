// Local-first P2 quality gate. Never resets or seeds the linked remote database.
import {spawnSync} from 'node:child_process';
import {cpSync,mkdtempSync,readFileSync,writeFileSync,mkdirSync,rmSync,existsSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {randomBytes,createHash} from 'node:crypto';
import {pnpm,pnpmCaptured,requireSuccess} from './process-tools.mjs';
import {safeDatabaseOutput,verifyPortBindings} from './db-output.mjs';
import {startLoopbackTransport} from './docker-loopback.mjs';
const mode=process.argv[2];
const pkg=JSON.parse(readFileSync('package.json','utf8'));
const records=[];
function step(name,args){console.log('\n> '+name+': pnpm '+args.join(' '));const r=pnpm(args);records.push({name,status:r.status===0&&!r.error?'PASS':'FAIL'});requireSuccess(r,name);}
function tool(command,args){return spawnSync(command,args,{stdio:'inherit',encoding:'utf8'});}
async function db(){
 const engine=spawnSync('docker',['info','--format','{{.ServerVersion}}'],{encoding:'utf8',timeout:15000,maxBuffer:1024*1024});
 records.push({name:'Docker engine',status:engine.status===0&&!engine.error?'PASS':'FAIL'});
 if(engine.error||engine.status!==0)throw new Error('Docker engine unavailable; start Docker Desktop and check docker info');
 console.log('Docker engine ready.');
 const capture=(args)=>spawnSync('docker',args,{encoding:'utf8',maxBuffer:16*1024*1024,timeout:30000});
 const docker=(name,args)=>{const r=capture(args);records.push({name,status:r.status===0&&!r.error?'PASS':'FAIL'});if(r.error||r.status!==0)throw new Error(`${name} failed (exit ${r.status??'unknown'})`);return r.stdout.trim();};
 // Reject a remote daemon: loopback must refer to this local host.
 const endpoint=process.env.DOCKER_HOST||docker('Docker context',['context','inspect','--format','{{.Endpoints.docker.Host}}']);
 if(!endpoint.startsWith('unix:///')||process.env.DOCKER_CONTEXT&&process.env.DOCKER_HOST)throw new Error('Local Docker socket required; remote or ambiguous Docker context rejected');
 const work=mkdtempSync(join(tmpdir(),'naqlachess64-qa-'));const dir=join(work,'supabase');mkdirSync(dir);
 for(const f of ['config.toml','migrations','tests','seed.sql'])cpSync(join('supabase',f),join(dir,f),{recursive:true});
 const id='naqlachess64qa'+randomBytes(8).toString('hex');const network=id+'-loopback';
 const conf=join(dir,'config.toml');writeFileSync(conf,readFileSync(conf,'utf8').replace(/^project_id\s*=.*$/m,`project_id = "${id}"`));
 let transport;
 const local=async(name,args)=>{
  console.log('\n> '+name);
  const lines=new Set();
  const onLine=line=>{const safe=safeDatabaseOutput(line);if(safe&&!lines.has(safe)){lines.add(safe);console.log(safe);}};
  const timeoutMs=args[0]==='stop'?120000:args[0]==='test'?300000:600000;
  const onHeartbeat=seconds=>{const d=transport.diagnostics;console.log(`QA progress: ${seconds}s; Docker operation=${d.lastOperation}; requests=${d.requests}; responses=${d.completed}; upgrades=${d.upgrades}`);};
  const r=await pnpmCaptured(['exec','supabase',...args,'--network-id',network,'--workdir',work],transport.env,{timeoutMs,onLine,onHeartbeat});
  const safe=[...lines].join('\n');
  const completed=r.status===0&&!r.error&&!r.reason;
  const testRun=args[0]==='test'&&args[1]==='db';
  const count=/^Files=([1-9]\d*), Tests=([1-9]\d*)$/m.exec(safe);
  const evidence=!testRun||Boolean(count&&/^Result: PASS$/m.test(safe));
  records.push({name,status:completed&&evidence?'PASS':'FAIL',...(testRun&&count?{files:Number(count[1]),tests:Number(count[2])}:{}),...(!completed?{reason:r.reason??'CLI_FAILED',docker:{...transport.diagnostics}}:{})});
  if(!completed)throw new Error(`${name} failed (exit ${r.status??'unknown'}): ${r.reason??'CLI_FAILED'}; last Docker operation=${transport.diagnostics.lastOperation}; raw CLI output withheld to protect credentials`);
  if(!evidence)throw new Error(`${name} failed: missing positive pgTAP result`);
 };
 let networkCreated=false;let attempted=false;let failure;let cleanupFailure;
 try{
  docker('create loopback QA network',['network','create','--driver','bridge','--opt','com.docker.network.bridge.host_binding_ipv4=127.0.0.1',network]);networkCreated=true;
  const getNetwork=()=>JSON.parse(docker('inspect QA network',['network','inspect',network]))[0];
  const initial=getNetwork();
  if(initial?.Name!==network||initial.Driver!=='bridge'||initial.Options?.['com.docker.network.bridge.host_binding_ipv4']!=='127.0.0.1'||! /^[a-f0-9]{64}$/.test(initial.Id)||Object.keys(initial.Containers??{}).length)throw new Error('QA network is not a new loopback-bound bridge');
  // Only PostgreSQL is required for pgTAP. Avoid exposing Studio, API, mail, etc.
  transport=await startLoopbackTransport(endpoint,id);
  console.log('QA project:',id,'workdir:',work);
  attempted=true;await local('isolated local DB start',['db','start']);
  if(transport.state.databaseCreates!==1||transport.state.rewrittenBindings!==1)throw new Error('QA Docker transport did not witness exactly one guarded database creation');
  records.push({name:'explicit loopback at container creation',status:'PASS',bindings:transport.state.rewrittenBindings});
  console.log('QA Docker transport: database published explicitly on 127.0.0.1.');
  const active=getNetwork();
  if(active?.Id!==initial.Id||active.Options?.['com.docker.network.bridge.host_binding_ipv4']!=='127.0.0.1')throw new Error('QA network changed during startup');
  const memberIds=Object.keys(active.Containers??{});
  const labelledIds=docker('list QA containers',['ps','--filter','label=com.supabase.cli.project='+id,'--format','{{.ID}}']).split(/\s+/).filter(Boolean);
  const namedIds=docker('find QA database',['ps','--filter','name=^/supabase_db_'+id+'$','--format','{{.ID}}']).split(/\s+/).filter(Boolean);
  const allIds=[...memberIds,...labelledIds,...namedIds];
  if(!memberIds.length||!namedIds.length||allIds.some(x=>! /^[a-f0-9]{12,64}$/.test(x)))throw new Error('QA port binding verification failed: NO_VERIFIABLE_DB_OR_NETWORK_MEMBERS');
  const ids=[...new Set(allIds)].filter(x=>!allIds.some(y=>y.length>x.length&&y.startsWith(x)));
  const containers=JSON.parse(docker('inspect QA port bindings',['inspect',...ids]));
  if(!Array.isArray(containers)||containers.length!==ids.length)throw new Error('QA port binding verification failed: INCOMPLETE_INSPECTION');
  const verdict=verifyPortBindings(containers,network,initial.Id,id);
  records.push({name:'QA loopback port verification',status:verdict.pass?'PASS':'FAIL',...verdict});
  if(!verdict.pass)throw new Error('QA port binding verification failed: '+verdict.reason+(verdict.container?' (container #'+verdict.container+')':'')+(verdict.port?' '+verdict.port:'')+'; refusing database tests');
  console.log(`QA network: verified published ports are loopback-only (${verdict.containers} containers, ${verdict.published} bindings).`);
  // Explicitly use the same temporary workdir and network for pgTAP.
  await local('RLS/pgTAP local DB',['test','db','--local']);
 }catch(e){failure=e;}
 // Stop only the uniquely identified temporary project, even after partial start.
 try{
  if(attempted)await local('isolated local DB stop',['stop','--no-backup']);
  if(networkCreated){const networks=docker('list QA network for cleanup',['network','ls','--filter','name='+network,'--format','{{.Name}}']).split(/\r?\n/);if(networks.includes(network))docker('remove QA network',['network','rm',network]);}
  rmSync(work,{recursive:true,force:true});
 }catch(e){cleanupFailure=e;console.error('Cleanup failed; retain isolated workdir:',work,'network:',network);}
 if(transport){try{await transport.close();}catch{cleanupFailure??=new Error('QA Docker transport cleanup failed');}}
 if(failure&&cleanupFailure)throw new AggregateError([failure,cleanupFailure],`${failure.message}; cleanup also failed: ${cleanupFailure.message}`);
 if(failure)throw failure;
 if(cleanupFailure)throw cleanupFailure;
}
async function test(){step('portable tests',['run','test:portable']);step('typecheck',['run','typecheck']);step('lint',['run','lint']);step('Vitest',['run','test']);step('browser & Worker runtime',['run','test:e2e']);await db();}
async function verify(){step('preflight',['run','preflight']);if(!existsSync('pnpm-lock.yaml'))throw new Error('Reviewed lockfile required');step('frozen lock validation',['install','--lockfile-only','--frozen-lockfile','--ignore-scripts']);step('strict audit before install',['run','audit:strict']);step('frozen dependency install',['install','--frozen-lockfile']);await test();step('strict audit after tests',['run','audit:strict']);step('SBOM',['run','sbom']);}
async function deploy(){if(!process.argv.includes('--confirm-staging'))throw new Error('Explicit --confirm-staging is required. No cloud change made.');await verify();step('P2 Maia runtime required',['run','engine:require-maia']);step('staging Worker deploy',['exec','wrangler','deploy','--env','staging']);console.log('Deploy complete. Configure cloud bindings and run project:smoke on the actual HTTPS URL. Remote DB migration is separate and explicit.');}
async function release(){const status=spawnSync('git',['status','--porcelain'],{encoding:'utf8'});requireSuccess(status,'git status');if(status.stdout.trim())throw new Error('Commit reviewed source first; release uses a clean Git HEAD.');const tracked=spawnSync('git',['ls-files','-z'],{encoding:'utf8'});requireSuccess(tracked,'git ls-files');if(tracked.stdout.split('\0').some(f=>/(^|\/)(?:\.env(?:\..*)?|\.dev\.vars.*|\.wrangler|node_modules|dist|artifacts|playwright-report|test-results)(?:\/|$)/.test(f)&&!/(^|\/)(?:\.env|\.dev\.vars)\.example$/.test(f)))throw new Error('Remove tracked credentials or generated artifacts before release');await verify();step('P2 Maia runtime required',['run','engine:require-maia']);const out=resolve('artifacts',`NAQLAChess64-P2-v${pkg.version}-source.zip`);requireSuccess(tool('git',['archive','--format=zip','--prefix=NAQLAChess64/','-o',out,'HEAD']),'source archive');writeFileSync(out+'.sha256',createHash('sha256').update(readFileSync(out)).digest('hex')+'  '+out.split(/[\\/]/).at(-1)+'\n');console.log('Release archive:',out,'(QA evidence in artifacts/ separately; no cloud acceptance implied)');}
mkdirSync('artifacts',{recursive:true});let outcome='FAIL';
try{if(mode==='verify')await verify();else if(mode==='test')await test();else if(mode==='db')await db();else if(mode==='deploy')await deploy();else if(mode==='release')await release();else throw new Error('Unknown Local DevOps mode');outcome='PASS';}
catch(e){console.error(e instanceof Error?e.message:'Local DevOps failed');process.exitCode=1;}
finally{writeFileSync('artifacts/local-devops-'+(mode||'unknown')+'.json',JSON.stringify({version:pkg.version,mode,outcome,timestamp:new Date().toISOString(),runtime:process.version,platform:process.platform,steps:records,cloudAcceptance:'NOT_CERTIFIED_BY_THIS_SCRIPT'},null,2)+'\n');}
