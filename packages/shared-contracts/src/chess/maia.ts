// SPDX-License-Identifier: AGPL-3.0-or-later
import {isUci} from './computer.ts';
import type {Variant} from '../index.ts';
export const MAIA_URL='/engines/maia3-5m/worker.js';
export const MAIA_RATINGS=[1100,1300,1500,1700,1900,2100] as const;
export type MaiaRequest={variant:Variant;fen:string;priorFens:string[];level:number};
export type MaiaInput={fen:string;priorFens:string[];selfElo:number;oppoElo:number};
export interface MaiaPort{postMessage(data:MaiaInput):void;terminate():void;onmessage:((event:{data:unknown})=>void)|null;onerror:((event:unknown)=>void)|null;}
const validFen=(fen:unknown):fen is string=>typeof fen==='string'&&fen.length<=200&&/^[A-Za-z0-9/ -]+$/.test(fen)&&fen.split(' ').length===6;
export function maiaInput(r:MaiaRequest):MaiaInput{if(r.variant!=='standard'||!Number.isInteger(r.level)||r.level<0||r.level>=MAIA_RATINGS.length||!validFen(r.fen)||!Array.isArray(r.priorFens)||r.priorFens.length>8||!r.priorFens.every(validFen))throw Error('INVALID_MAIA_REQUEST');return {fen:r.fen,priorFens:[...r.priorFens],selfElo:MAIA_RATINGS[r.level],oppoElo:MAIA_RATINGS[r.level]};}
/** Real inference happens in the separate ONNX worker, never in a fallback engine. */
export function searchMaia(port:MaiaPort,request:MaiaRequest,signal:AbortSignal,timeout=60000):Promise<string>{return new Promise((resolve,reject)=>{let ended=false;const finish=(error?:Error,move?:string)=>{if(ended)return;ended=true;clearTimeout(timer);signal.removeEventListener('abort',abort);port.onmessage=null;port.onerror=null;port.terminate();if(error)reject(error);else resolve(move!);};const abort=()=>finish(Error('ENGINE_CANCELLED'));const timer=setTimeout(()=>finish(Error('MAIA_TIMEOUT')),timeout);try{const input=maiaInput(request);if(signal.aborted){abort();return;}signal.addEventListener('abort',abort,{once:true});port.onerror=()=>finish(Error('MAIA_LOAD_FAILED'));port.onmessage=({data})=>{if(!data||typeof data!=='object'){finish(Error('INVALID_MAIA_RESPONSE'));return;}const d=data as {type?:string;uci?:unknown};if(d.type!=='move'||typeof d.uci!=='string'||!isUci(d.uci)){finish(Error('INVALID_MAIA_RESPONSE'));return;}finish(undefined,d.uci);};port.postMessage(input);}catch{finish(Error('MAIA_REQUEST_FAILED'));}});}
