// Isolated test fixture, never included in production routing. No real user data.
import {createServer} from 'node:http';
const uid='11111111-1111-4111-8111-111111111111', other='22222222-2222-4222-8222-222222222222';
const rows=new Map([[uid,{id:uid,display_name:'Test A',locale:'ar',theme:'system'}],[other,{id:other,display_name:'Test B',locale:'en',theme:'light'}]]);
createServer(async(req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1:8790');
 const send=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data));};
 if(url.pathname==='/ready')return send(200,{fixture:true});
 if(req.headers.apikey!=='sb_publishable_qa_fixture')return send(401,{});
 if(url.pathname==='/auth/v1/settings')return send(200,{external:{email:true}});
 if(req.headers.authorization==='Bearer redirect_fixture_token'){res.writeHead(302,{Location:'http://127.0.0.1:8790/never'});return res.end();}
 const id=req.headers.authorization==='Bearer test_fixture_token_a'?uid:req.headers.authorization==='Bearer test_fixture_token_b'?other:null;
 if(!id)return send(401,{});
 if(url.pathname==='/auth/v1/user')return send(200,{id,email:'fixture@example.invalid',is_anonymous:false});
 if(url.pathname!=='/rest/v1/profiles')return send(404,{});
 if(url.searchParams.get('id')!=='eq.'+id)return send(200,[]);
 if(req.method==='PATCH'){let body='';for await(const c of req)body+=c;try{rows.set(id,{...rows.get(id),...JSON.parse(body)});}catch{return send(400,{});}}
 return send(200,[rows.get(id)]);
}).listen(8790,'127.0.0.1');
