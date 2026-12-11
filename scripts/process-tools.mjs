import { spawnSync, spawn } from 'node:child_process';
import { basename } from 'node:path';
function pnpmCommand(args) {
  const cli = process.env.npm_execpath;
  const viaNode = cli && /^(?:pnpm|pnpm\.cjs|pnpm\.js)$/.test(basename(cli));
  const command = viaNode ? process.execPath : process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm';
  return {command,args:viaNode ? [cli, ...args] : args,shell:!viaNode && process.platform === 'win32'};
}
export function pnpm(args, capture = false) {
  const invocation=pnpmCommand(args);
  return spawnSync(invocation.command, invocation.args, {
    stdio: capture ? 'pipe' : 'inherit', encoding:'utf8', maxBuffer:64*1024*1024,
    shell: invocation.shell
  });
}
export function requireSuccess(result, label) {
  if (result.error || result.status !== 0) throw new Error(`${label} failed (exit ${result.status ?? 'unknown'}): ${result.error?.message ?? ''}`);
}

// Complete lines only; never print, retain, or return the child's raw output.
// Discard overlong lines in their entirety, including the final fragment.
function consumeLines(stream,onLine){
 let pending='',discard=false;
 stream.setEncoding('utf8');
 stream.on('data',chunk=>{
  for(const [i,part] of chunk.split('\n').entries()){
   if(i>0){if(!discard)onLine(pending);pending='';discard=false;}
   if(!discard){if(pending.length+part.length>16384){discard=true;pending='';}else pending+=part;}
  }
 });
 stream.on('end',()=>{if(!discard&&pending)onLine(pending);pending='';});
}
// Async, bounded child execution, leaving the Unix Docker transport responsive.
// On POSIX the CLI is a separate process group so stopping pnpm also stops its children.
export function runCaptured(command,args,env,{timeoutMs,onLine,heartbeatMs=15000,onHeartbeat=()=>{},shell=false}){
 return new Promise(resolve=>{
  const posix=process.platform!=='win32';
  const child=spawn(command,args,{env,stdio:['ignore','pipe','pipe'],detached:posix,shell});
  const began=Date.now();let error=false;let reason;
  const terminate=why=>{
   if(reason)return;reason=why;
   try{if(posix&&child.pid)process.kill(-child.pid,'SIGKILL');else child.kill('SIGKILL');}catch{ /* Already exited; close will settle. */ }
  };
  const interrupt=()=>terminate('INTERRUPTED');
  const deadline=setTimeout(()=>terminate('TIMEOUT'),timeoutMs);
  const heartbeat=setInterval(()=>onHeartbeat(Math.floor((Date.now()-began)/1000)),heartbeatMs);
  process.on('SIGINT',interrupt);process.on('SIGTERM',interrupt);
  consumeLines(child.stdout,onLine);consumeLines(child.stderr,onLine);
  child.once('error',()=>{error=true;});
  child.once('close',(status,signal)=>{
   clearTimeout(deadline);clearInterval(heartbeat);
   process.removeListener('SIGINT',interrupt);process.removeListener('SIGTERM',interrupt);
   resolve({status,error,reason:reason??(signal?'CHILD_SIGNAL':undefined)});
  });
 });
}
export function pnpmCaptured(args,env,options){
 const invocation=pnpmCommand(args);
 return runCaptured(invocation.command,invocation.args,env,{...options,shell:invocation.shell});
}
