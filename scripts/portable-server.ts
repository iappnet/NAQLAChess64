import {createServer} from 'node:http';
import {handle} from '../apps/api/src/index.ts';
import type {Env} from '../apps/api/src/index.ts';
const server=createServer(async(req,res)=>{try{const body=[];for await(const chunk of req)body.push(chunk);const method=req.method||'GET';const request=new Request(`http://127.0.0.1:${(server.address() as {port:number}).port}${req.url}`,{method,headers:Object.entries(req.headers).flatMap(([k,v])=>v===undefined?[]:[[k,Array.isArray(v)?v.join(', '):v]]),...(!['GET','HEAD'].includes(method)?{body:Buffer.concat(body)}:{})});const result=await handle(request,{APP_ENV:'portable',...process.env} as Env);res.writeHead(result.status,Object.fromEntries(result.headers));res.end(Buffer.from(await result.arrayBuffer()));}catch{res.writeHead(500);res.end('error');}});
server.listen(Number(process.env.PORT||0),'127.0.0.1',()=>{console.log((server.address() as {port:number}).port);});
