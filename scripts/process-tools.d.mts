import type {SpawnSyncReturns} from 'node:child_process';
export function pnpm(args:string[],capture?:boolean):SpawnSyncReturns<string>;
export function requireSuccess(result:SpawnSyncReturns<string>,label:string):void;
export type CaptureOptions={timeoutMs:number;onLine:(line:string)=>void;heartbeatMs?:number;onHeartbeat?:(seconds:number)=>void;shell?:boolean};
export type CaptureResult={status:number|null;error:boolean;reason?:string};
export function runCaptured(command:string,args:string[],env:NodeJS.ProcessEnv,options:CaptureOptions):Promise<CaptureResult>;
export function pnpmCaptured(args:string[],env:NodeJS.ProcessEnv,options:CaptureOptions):Promise<CaptureResult>;
