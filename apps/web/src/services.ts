import {createClient} from '@supabase/supabase-js';
import type {PublicConfig,Identity,Profile} from '../../../packages/shared-contracts/src/index.ts';
export async function api<T>(path:string,init:RequestInit={}):Promise<T>{const response=await fetch('/api/'+path,{...init,cache:'no-store',signal:AbortSignal.timeout(12000)});if(!response.ok){let code='NETWORK_ERROR',requestId='';try{const r=await response.json();code=r.error?.code||code;requestId=r.error?.requestId||'';}catch{/* No JSON response. */}throw new Error(code+(requestId?' · '+requestId:''));}return response.json() as Promise<T>;}
export const getConfig=()=>api<PublicConfig>('config');
export const makeClient=(config:PublicConfig)=>config.supabase?createClient(config.supabase.url,config.supabase.publishableKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:'pkce',storageKey:'naqlachess64.auth.v1'}}):null;
export const getIdentity=(token:string)=>api<Identity>('me',{headers:{Authorization:'Bearer '+token}});
export const updateProfile=(token:string,patch:Partial<Omit<Profile,'id'>>)=>api<Identity>('me',{method:'PATCH',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(patch)});
export function safeError(error:unknown){if(error instanceof Error){const code=error.message.match(/^[A-Z_]+(?: · [a-f0-9-]+)?$/);if(code)return code[0];}return '';}
