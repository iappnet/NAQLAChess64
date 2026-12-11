import {stripVTControlCharacters} from 'node:util';
// Only project-controlled messages and numeric summaries leave the child process.
// Do not persist or replay arbitrary CLI output, even on errors (keys, URLs, SQL,
// terminal escape sequences and credential variants cannot bypass an allowlist).
export function safeDatabaseOutput(raw){
 const lines=[];
 for(const line of String(raw??'').split(/\r?\n/)){
  const s=stripVTControlCharacters(line).trim();
  if(/^(Starting database|Initialising schema|Starting containers|Waiting for health checks|Stopping containers)\.\.\.$/.test(s)||/^(Started|Stopped) supabase local development setup\.$/.test(s)||/^Connecting to local database\.\.\.$/.test(s)||/^All tests successful\.$/.test(s)||/^Result: (PASS|FAIL)$/.test(s)){lines.push(s);continue;}
  const count=/^Files=(\d+), Tests=(\d+),/.exec(s);if(count){lines.push(`Files=${count[1]}, Tests=${count[2]}`);continue;}
  const migration=/^Applying migration (\d{14}_[a-zA-Z0-9_-]+\.sql)\.\.\.$/.exec(s);if(migration){lines.push(`Applying migration ${migration[1]}`);continue;}
  const failed=/^\s*Failed test(?:s)?:\s*([\d, -]+)$/.exec(s);if(failed){lines.push(`Failed tests: ${failed[1]}`);continue;}
  if(/rate exceeded|toomanyrequests/i.test(s))lines.push('Docker registry rate limit detected.');
  else if(/read-only file system|no space left on device/i.test(s))lines.push('Docker storage unavailable or full.');
  else if(/address already in use|port is already allocated/i.test(s))lines.push('Local port conflict detected.');
  else if(/cannot connect to the docker daemon|docker\.sock.*no such file/i.test(s))lines.push('Docker daemon unavailable.');
  else if(/\[inbucket\].*deprecated/i.test(s))lines.push('Deprecated Supabase configuration detected.');
 }
 return [...new Set(lines)].join('\n');
}
// Check actual runtime mappings rather than the requested/default bindings.
// Never interpret an empty or wildcard effective HostIp as loopback.
export function verifyPortBindings(containers,network,networkId,project){
 const fail=(reason,index,port)=>({pass:false,reason,...(index===undefined?{}:{container:index}),...(port?{port}:{})});
 if(!Array.isArray(containers)||!containers.length)return fail('NO_CONTAINERS');
 let db=false;let published=0;
 for(const [i,c] of containers.entries()){
  const index=i+1;
  if(!c?.State?.Running)return fail('CONTAINER_NOT_RUNNING',index);
  if(!c.HostConfig||c.HostConfig.NetworkMode==='host'||c.HostConfig.PublishAllPorts)return fail('UNSAFE_NETWORK_MODE',index);
  const networks=c.NetworkSettings?.Networks;
  if(!networks||Object.keys(networks).length!==1||!Object.entries(networks).some(([name,value])=>name===network&&(!networkId||value?.NetworkID===networkId)))return fail('NETWORK_MISMATCH',index);
  if(project&&c.Config?.Labels?.['com.supabase.cli.project']!==project&&c.Config?.Labels?.['com.docker.compose.project']!==project&&c.Name!==`/supabase_db_${project}`)return fail('PROJECT_MISMATCH',index);
  const ports=c.NetworkSettings?.Ports;
  if(!ports||typeof ports!=='object'||Array.isArray(ports))return fail('MISSING_EFFECTIVE_PORT_MAP',index);
  const requested=c.HostConfig.PortBindings??{};
  if(typeof requested!=='object'||Array.isArray(requested))return fail('INVALID_REQUESTED_PORT_MAP',index);
  for(const [port,bindings] of Object.entries(requested)){
   if(!/^\d+\/(tcp|udp|sctp)$/.test(port))return fail('INVALID_PORT',index);
   if(bindings===null||Array.isArray(bindings)&&bindings.length===0)continue;
   if(!Array.isArray(bindings)||!Array.isArray(ports[port])||!ports[port].length)return fail('MISSING_EFFECTIVE_BINDING',index,port);
  }
  for(const [port,bindings] of Object.entries(ports)){
   if(!/^\d+\/(tcp|udp|sctp)$/.test(port))return fail('INVALID_PORT',index);
   if(bindings===null||Array.isArray(bindings)&&bindings.length===0)continue;
   if(!Array.isArray(bindings))return fail('INVALID_EFFECTIVE_BINDING',index,port);
   for(const binding of bindings){
    if(!['127.0.0.1','::1'].includes(binding?.HostIp))return fail('NON_LOOPBACK_BINDING',index,port);
    if(typeof binding.HostPort!=='string'||!/^\d+$/.test(binding.HostPort)||Number(binding.HostPort)<1||Number(binding.HostPort)>65535)return fail('INVALID_HOST_PORT',index,port);
    published++;
    if(port==='5432/tcp'&&binding.HostPort==='54322'&&(!project||c.Name===`/supabase_db_${project}`))db=true;
   }
  }
 }
 return db?{pass:true,published,containers:containers.length}:fail('DATABASE_PORT_NOT_FOUND');
}
export function safePortBindings(containers,network){return verifyPortBindings(containers,network).pass;}
