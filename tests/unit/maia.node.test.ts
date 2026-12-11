import test from 'node:test';
import assert from 'node:assert/strict';
import {maiaInput,searchMaia,MAIA_RATINGS} from '../../packages/shared-contracts/src/chess/maia.ts';
import type {MaiaPort,MaiaRequest,MaiaInput} from '../../packages/shared-contracts/src/chess/maia.ts';
import {STANDARD_FEN} from '../../packages/shared-contracts/src/chess/start.ts';
const request:MaiaRequest={variant:'standard',fen:STANDARD_FEN,priorFens:[],level:2};
function mock(){let sent:MaiaInput|undefined,terminated=0;const port:MaiaPort={postMessage:x=>{sent=x;},terminate:()=>{terminated++;},onmessage:null,onerror:null};return {port,sent:()=>sent,ended:()=>terminated};}
test('Maia accepts standard only, six target ratings and bounded history',()=>{assert.equal(MAIA_RATINGS.length,6);assert.equal(maiaInput(request).selfElo,1500);assert.equal(maiaInput({...request,level:5}).selfElo,2100);for(const invalid of [{...request,variant:'chess960' as const},{...request,level:6},{...request,priorFens:Array(9).fill(STANDARD_FEN)},{...request,fen:STANDARD_FEN+'\n'}])assert.throws(()=>maiaInput(invalid));});
test('Maia response contract forwards FEN and Elo, accepts only UCI moves',async()=>{const m=mock(),r=searchMaia(m.port,request,new AbortController().signal);assert.deepEqual(m.sent(),maiaInput(request));m.port.onmessage?.({data:{type:'move',uci:'e2e4'}});assert.equal(await r,'e2e4');assert.equal(m.ended(),1);});
test('Maia fails closed rather than substituting a move',async()=>{const m=mock(),r=searchMaia(m.port,request,new AbortController().signal);m.port.onmessage?.({data:{type:'error'}});await assert.rejects(r,/INVALID_MAIA_RESPONSE/);assert.equal(m.ended(),1);});
test('Maia cancellation ignores late response and terminates worker',async()=>{const m=mock(),a=new AbortController(),r=searchMaia(m.port,request,a.signal);const late=m.port.onmessage;a.abort();late?.({data:{type:'move',uci:'e2e4'}});await assert.rejects(r,/ENGINE_CANCELLED/);assert.equal(m.ended(),1);});
test('Maia worker timeout is bounded',async()=>{const m=mock();await assert.rejects(searchMaia(m.port,request,new AbortController().signal,10),/MAIA_TIMEOUT/);assert.equal(m.ended(),1);});
