// Private, per-run Docker API transport for the trusted Supabase CLI.
// Explicitly bind published ports BEFORE container creation; no daemon-wide changes.
import {createServer,request} from 'node:http';
import {createConnection} from 'node:net';
import {mkdtempSync,chmodSync,rmSync} from 'node:fs';
import {join} from 'node:path';

const object=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
export function enforceLoopback(config){
 if(!object(config)||!object(config.HostConfig))throw new Error('INVALID_CONTAINER_CONFIG');
 const host=config.HostConfig;
 if(host.NetworkMode==='host'||String(host.NetworkMode??'').startsWith('container:')||host.PublishAllPorts||host.Privileged)throw new Error('UNSAFE_CONTAINER_CONFIG');
 const ports=host.PortBindings??{};
 if(!object(ports))throw new Error('INVALID_PORT_MAP');
 let count=0;
 for(const [port,bindings] of Object.entries(ports)){
  if(!/^\d+\/(tcp|udp|sctp)$/.test(port)||!Array.isArray(bindings)||!bindings.length)throw new Error('INVALID_PORT_BINDINGS');
  for(const binding of bindings){
   if(!object(binding)||typeof binding.HostPort!=='string'||!/^\d+$/.test(binding.HostPort)||Number(binding.HostPort)<1||Number(binding.HostPort)>65535)throw new Error('INVALID_HOST_PORT');
   // Normalize alternative key spelling; do not forward duplicate JSON aliases.
   for(const key of Object.keys(binding))if(key.toLowerCase()==='hostip'&&key!=='HostIp')delete binding[key];
   binding.HostIp='127.0.0.1';count++;
  }
 }
 return count;
}
const pathOf=url=>new URL(url,'http://docker.local').pathname.replace(/^\/v\d+(?:\.\d+)?(?=\/)/,'');
const cleanHeaders=headers=>Object.fromEntries(Object.entries(headers).filter(([key])=>!['connection','keep-alive','transfer-encoding','upgrade','proxy-connection','te','trailer'].includes(key.toLowerCase())));
async function bodyOf(req){const chunks=[];let size=0;for await(const chunk of req){size+=chunk.length;if(size>8*1024*1024)throw new Error('REQUEST_TOO_LARGE');chunks.push(chunk);}return Buffer.concat(chunks);}
function deny(res,status=400){if(!res.headersSent)res.writeHead(status,{'Content-Type':'application/json'});res.end('{"message":"NAQLA QA Docker transport rejected request"}');}

export async function startLoopbackTransport(endpoint,project){
 if(process.platform==='win32'||!endpoint.startsWith('unix:///'))throw new Error('Hardened QA requires a local Unix Docker socket (macOS/Linux)');
 const upstream=endpoint.slice('unix://'.length);
 // macOS Unix socket path length is limited; a private 0700 directory under /tmp avoids long TMPDIR paths.
 const dir=mkdtempSync('/tmp/naq-docker-');const socketPath=join(dir,'d.sock');
 const state={databaseCreates:0,rewrittenBindings:0};
 // Fixed category names only: never expose request URLs, identifiers, headers or bodies.
 const diagnostics={lastOperation:'none',requests:0,completed:0,upgrades:0,lastStatus:0};
 const observe=(method,path)=>{
  diagnostics.requests++;
  diagnostics.lastOperation=path==='/_ping'?'ping':path==='/version'?'version':path==='/info'?'info':path==='/images/create'?'image_pull':path.startsWith('/images/')?'image_query':path==='/containers/create'?'container_create':/^\/containers\/[^/]+\/start$/.test(path)?'container_start':/^\/containers\/[^/]+\/exec$/.test(path)?'exec_create':/^\/exec\/[^/]+\/start$/.test(path)?'exec_start':/^\/containers\/[^/]+\/attach$/.test(path)?'container_attach':/^\/containers\/[^/]+\/wait$/.test(path)?'container_wait':/^\/containers\/[^/]+\/logs$/.test(path)?'container_logs':path.startsWith('/containers/')?'container_query':path.startsWith('/networks')?'network':method==='GET'?'other_query':'other_operation';
 };
 const connections=new Set();
 const track=socket=>{connections.add(socket);socket.once('close',()=>connections.delete(socket));};
 const server=createServer(async(req,res)=>{
  try{
   const path=pathOf(req.url);observe(req.method,path);let data;let guardedDatabaseBindingCount;
   const headers=cleanHeaders(req.headers);
   if(req.method==='POST'&&path==='/containers/create'){
    data=await bodyOf(req);const config=JSON.parse(data.toString('utf8'));
    const bindingCount=enforceLoopback(config);
    if(new URL(req.url,'http://docker.local').searchParams.get('name')===`supabase_db_${project}`){
     if(!config.HostConfig.PortBindings?.['5432/tcp']?.some(b=>b.HostPort==='54322')||bindingCount!==1)throw new Error('UNEXPECTED_DATABASE_MAPPING');
     guardedDatabaseBindingCount=bindingCount;
    }
    data=Buffer.from(JSON.stringify(config));headers['content-length']=String(data.length);
   }else if(req.method==='POST'&&/^\/containers\/[^/]+\/start$/.test(path)){
    // Old API versions allowed a HostConfig body at start. Do not permit an override.
    data=await bodyOf(req);if(data.length&&data.toString('utf8').trim()!=='{}')throw new Error('START_OVERRIDE_REJECTED');
    headers['content-length']=String(data.length);
   }
   const out=request({socketPath:upstream,method:req.method,path:req.url,headers,agent:false},incoming=>{
    diagnostics.completed++;diagnostics.lastStatus=incoming.statusCode??0;
    if(guardedDatabaseBindingCount!==undefined&&incoming.statusCode===201){state.databaseCreates++;state.rewrittenBindings+=guardedDatabaseBindingCount;}
    // Docker ContainerWait must acknowledge registration before the client starts the container.
    // Flush headers immediately even if the upstream body will arrive much later.
    res.writeHead(incoming.statusCode??502,cleanHeaders(incoming.headers));res.flushHeaders();incoming.pipe(res);
    incoming.on('error',()=>res.destroy());
   });
   out.on('error',()=>{if(res.headersSent)res.destroy();else deny(res,502);});
   res.on('close',()=>{if(!res.writableEnded)out.destroy();});
   if(data!==undefined)out.end(data);else req.pipe(out);
  }catch{deny(res);}
 });
 server.on('connection',track);
 // Docker attach/exec streams may hijack HTTP. Tunnel only these endpoints, not create/start.
 server.on('upgrade',(req,client,head)=>{
  let path;try{path=pathOf(req.url);}catch{client.destroy();return;}
  if(req.method!=='POST'||!/^\/(?:containers\/[^/]+\/attach|exec\/[^/]+\/start)$/.test(path)){client.destroy();return;}
  observe(req.method,path);diagnostics.upgrades++;
  const dest=createConnection(upstream);track(dest);dest.on('error',()=>client.destroy());client.on('error',()=>dest.destroy());
  dest.on('connect',()=>{dest.write(`${req.method} ${req.url} HTTP/${req.httpVersion}\r\n${req.rawHeaders.reduce((s,v,i)=>s+v+(i%2?'\r\n':': '),'')}\r\n`);if(head.length)dest.write(head);client.pipe(dest);dest.pipe(client);});
  client.on('close',()=>dest.destroy());dest.on('close',()=>client.destroy());
 });
 try{await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(socketPath,resolve);});chmodSync(socketPath,0o600);}
 catch(e){server.close();rmSync(dir,{recursive:true,force:true});throw e;}
 // No raw Docker request/response bodies are logged or persisted by this transport.
 const env={...process.env,DOCKER_HOST:`unix://${socketPath}`,SUPABASE_SERVICES_HOSTNAME:'127.0.0.1'};
 for(const key of ['DOCKER_CONTEXT','DOCKER_TLS','DOCKER_TLS_VERIFY','DOCKER_CERT_PATH'])delete env[key];
 return {env,state,diagnostics,async close(){for(const socket of connections)socket.destroy();await new Promise(resolve=>server.close(resolve));rmSync(dir,{recursive:true,force:true});}};
}
