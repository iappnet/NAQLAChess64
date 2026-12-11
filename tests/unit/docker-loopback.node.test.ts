import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createServer,request} from 'node:http';
import {mkdtempSync,rmSync,statSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {createServer as createNetServer,createConnection} from 'node:net';
import {enforceLoopback,startLoopbackTransport} from '../../scripts/docker-loopback.mjs';
const config=(ip:string)=>({HostConfig:{NetworkMode:'qa',PublishAllPorts:false,PortBindings:{'5432/tcp':[{HostIp:ip,HostPort:'54322'}]}}});
test('Docker create explicitly rewrites empty, IPv4 wildcard, IPv6 wildcard and public address',()=>{for(const ip of ['','0.0.0.0','::','192.168.1.12','127.0.0.1']){const c=config(ip);assert.equal(enforceLoopback(c),1);assert.equal(c.HostConfig.PortBindings['5432/tcp'][0].HostIp,'127.0.0.1');}});
test('Docker create rejects host networking, joined namespaces, privilege and automatic port publication',()=>{for(const extra of [{NetworkMode:'host'},{NetworkMode:'container:another'},{PublishAllPorts:true},{Privileged:true}]){const c=config('');Object.assign(c.HostConfig,extra);assert.throws(()=>enforceLoopback(c),/UNSAFE_CONTAINER_CONFIG/);}});
test('Docker create rejects malformed and ambiguous host ports without forwarding',()=>{for(const port of ['','0','65536','-1','abc']){const c=config('');c.HostConfig.PortBindings['5432/tcp'][0].HostPort=port;assert.throws(()=>enforceLoopback(c),/INVALID_HOST_PORT/);}assert.throws(()=>enforceLoopback({HostConfig:{PortBindings:{'5432/tcp':null}}}),/INVALID_PORT_BINDINGS/);});
test('Docker create accepts containers without published ports and normalizes alternate HostIP casing',()=>{assert.equal(enforceLoopback({HostConfig:{NetworkMode:'qa'}}),0);const c={HostConfig:{PortBindings:{'5432/tcp':[{HostIP:'::',HostPort:'54322'}]}}};assert.equal(enforceLoopback(c),1);assert.deepEqual(c.HostConfig.PortBindings['5432/tcp'][0],{HostIp:'127.0.0.1',HostPort:'54322'});});

test('private Unix transport forwards safe creation, rejects start override and never sends unsafe create to daemon',{skip:process.platform==='win32'},async()=>{
 const dir=mkdtempSync('/tmp/naq-proxy-test-');const sock=join(dir,'d.sock');let received=0;
 const server=createServer(async(req,res)=>{received++;const chunks:Buffer[]=[];for await(const c of req)chunks.push(c);const payload=JSON.parse(Buffer.concat(chunks).toString());assert.equal(payload.HostConfig.PortBindings['5432/tcp'][0].HostIp,'127.0.0.1');res.writeHead(201);res.end('{}');});
 await new Promise<void>((resolve,reject)=>{server.once('error',reject);server.listen(sock,resolve);});
 const transport=await startLoopbackTransport('unix://'+sock,'qa');const local=transport.env.DOCKER_HOST.slice(7);
 const post=(path:string,body:unknown)=>new Promise<number|undefined>((resolve,reject)=>{const data=JSON.stringify(body);const req=request({socketPath:local,path,method:'POST',headers:{'content-length':Buffer.byteLength(data)}},res=>{res.resume();res.on('end',()=>resolve(res.statusCode));});req.on('error',reject);req.end(data);});
 try{assert.equal(statSync(local).mode&0o777,0o600);const bad=config('');bad.HostConfig.NetworkMode='host';assert.equal(await post('/v1.45/containers/create?name=supabase_db_qa',bad),400);assert.equal(await post('/v1.45/containers/id/start',{PortBindings:{}}),400);assert.equal(received,0);assert.equal(await post('/v1.45/containers/create?name=supabase_db_qa',config('0.0.0.0')),201);assert.equal(received,1);assert.deepEqual(transport.state,{databaseCreates:1,rewrittenBindings:1});}
 finally{await transport.close();await new Promise<void>(resolve=>server.close(()=>resolve()));rmSync(dir,{recursive:true,force:true});}assert.equal(existsSync(local),false);
});

for(const endpoint of ['/v1.45/exec/fixture/start','/v1.45/containers/fixture/attach'])test('private Unix transport preserves complete Upgrade headers and raw body: '+endpoint,{skip:process.platform==='win32',timeout:5000},async()=>{
 const dir=mkdtempSync('/tmp/naq-upgrade-');const sock=join(dir,'d.sock');let received='';
 const server=createNetServer(s=>s.on('data',d=>{received+=d.toString();if(received.includes('\r\n\r\n')&&received.endsWith('{"Detach":false}'))s.write('HTTP/1.1 101 UPGRADED\r\nConnection: Upgrade\r\nUpgrade: tcp\r\n\r\nfixture-stream');}));
 await new Promise<void>((resolve,reject)=>{server.once('error',reject);server.listen(sock,resolve);});
 const transport=await startLoopbackTransport('unix://'+sock,'qa');
 try{await new Promise<void>((resolve,reject)=>{const c=createConnection(transport.env.DOCKER_HOST.slice(7));const timer=setTimeout(()=>{c.destroy();reject(new Error('upgrade deadline'));},2000);let response='';c.on('connect',()=>c.write(`POST ${endpoint} HTTP/1.1\r\nHost: docker\r\nConnection: Upgrade\r\nUpgrade: tcp\r\nContent-Length: 16\r\n\r\n{"Detach":false}`));c.on('data',d=>{response+=d.toString();if(response.includes('fixture-stream')){clearTimeout(timer);c.destroy();resolve();}});c.on('error',e=>{clearTimeout(timer);reject(e);});});assert.match(received,/\r\n\r\n\{"Detach":false\}$/);assert.equal(transport.diagnostics.upgrades,1);assert.equal(transport.diagnostics.lastOperation,endpoint.includes('/exec/')?'exec_start':'container_attach');}
 finally{await transport.close();await new Promise<void>(resolve=>server.close(()=>resolve()));rmSync(dir,{recursive:true,force:true});}
});

// Docker ContainerWait acknowledges registration with headers BEFORE the exit body.
// The client must receive those headers before it can send ContainerStart.
test('container wait acknowledgement arrives before start and exit body',{skip:process.platform==='win32',timeout:5000},async()=>{
 const dir=mkdtempSync('/tmp/naq-wait-');const sock=join(dir,'d.sock');
 let finishWait:(()=>void)|undefined;let started=false;
 const server=createServer((req,res)=>{
  req.resume();
  if(req.url==='/v1.45/containers/fixture/wait?condition=next-exit'){
   res.writeHead(200,{'Content-Type':'application/json'});res.flushHeaders();
   finishWait=()=>res.end('{"StatusCode":0}');
  }else if(req.url==='/v1.45/containers/fixture/start'){
   started=true;res.writeHead(204);res.end();finishWait?.();
  }else{res.writeHead(404);res.end();}
 });
 await new Promise<void>((resolve,reject)=>{server.once('error',reject);server.listen(sock,resolve);});
 const transport=await startLoopbackTransport('unix://'+sock,'qa');const local=transport.env.DOCKER_HOST.slice(7);
 try{
  const result=await new Promise<string>((resolve,reject)=>{
   const wait=request({socketPath:local,path:'/v1.45/containers/fixture/wait?condition=next-exit',method:'POST'},res=>{
    assert.equal(res.statusCode,200);assert.equal(started,false);
    let body='';res.setEncoding('utf8');res.on('data',chunk=>{body+=chunk;});res.on('end',()=>resolve(body));res.on('error',reject);
    const start=request({socketPath:local,path:'/v1.45/containers/fixture/start',method:'POST'},reply=>{reply.resume();if(reply.statusCode!==204)reject(new Error('start rejected'));});start.on('error',reject);start.end();
   });
   wait.setTimeout(1500,()=>wait.destroy(new Error('wait acknowledgement was buffered')));wait.on('error',reject);wait.end();
  });
  assert.equal(started,true);assert.deepEqual(JSON.parse(result),{StatusCode:0});
 }finally{finishWait?.();await transport.close();server.closeAllConnections();await new Promise<void>(resolve=>server.close(()=>resolve()));rmSync(dir,{recursive:true,force:true});}
});
