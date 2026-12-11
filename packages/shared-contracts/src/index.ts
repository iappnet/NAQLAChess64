// SPDX-License-Identifier: AGPL-3.0-or-later
export const VERSION = '0.1.11';
export const PHASE = 'P0';
export const VARIANTS = ['standard', 'chess960'] as const;
export type Variant = typeof VARIANTS[number];
export const LOCALES = ['ar','en'] as const;
export type Locale = typeof LOCALES[number];
export const THEMES = ['system','light','dark'] as const;
export type Theme = typeof THEMES[number];
export type Preferences = {locale:Locale; theme:Theme; board:'royal'|'classic'|'walnut'; motion:boolean};
export const DEFAULT_PREFS:Preferences = {locale:'ar',theme:'system',board:'royal',motion:true};
export type FirebaseConfig = {apiKey:string; projectId:string; messagingSenderId:string; appId:string; authDomain?:string; vapidKey:string};
export type PublicConfig = {environment:string; version:string; supabase:{url:string;publishableKey:string}|null; firebase:FirebaseConfig|null; googleEnabled:boolean; anonymousEnabled:boolean; sourceUrl:string|null};
export type Profile = {id:string;display_name:string;locale:Locale;theme:Theme};
export type Identity = {id:string;email:string|null;anonymous:boolean;profile:Profile|null};
export function isVariant(v:unknown):v is Variant { return VARIANTS.includes(v as Variant); }
export function normalizePreferences(v:unknown):Preferences {
 const x = (v && typeof v==='object'?v:{}) as Partial<Preferences>;
 return {locale:LOCALES.includes(x.locale as Locale)?x.locale!:DEFAULT_PREFS.locale,theme:THEMES.includes(x.theme as Theme)?x.theme!:DEFAULT_PREFS.theme,board: ['royal','classic','walnut'].includes(x.board??'')?x.board!:DEFAULT_PREFS.board,motion:typeof x.motion==='boolean'?x.motion:true};
}
export function hasForbiddenDisplayNameCharacter(value:string):boolean {
 return Array.from(value).some(char=>{const cp=char.codePointAt(0)!;return cp<=0x1f||cp===0x7f||(cp>=0x202a&&cp<=0x202e)||(cp>=0x2066&&cp<=0x2069);});
}
export function parseProfilePatch(input:unknown):Partial<Omit<Profile,'id'>>|null {
 if (!input || typeof input!=='object'||Array.isArray(input)) return null;
 const o=input as Record<string,unknown>, keys=Object.keys(o);
 if (!keys.length||keys.some(k=>!['display_name','locale','theme'].includes(k))) return null;
 const result:Partial<Omit<Profile,'id'>>={};
 if ('display_name' in o) {if(typeof o.display_name!=='string'||o.display_name.trim().length<1||Array.from(o.display_name.trim()).length>60||hasForbiddenDisplayNameCharacter(o.display_name))return null; result.display_name=o.display_name.trim();}
 if ('locale' in o){if(!LOCALES.includes(o.locale as Locale))return null;result.locale=o.locale as Locale;}
 if ('theme' in o){if(!THEMES.includes(o.theme as Theme))return null;result.theme=o.theme as Theme;}
 return result;
}

export type Diagnostics = {supabaseAuth:'available'|'unavailable'|'notConfigured';firebaseConfig:'validFormat'|'invalidFormat'|'notConfigured'};
export function validFirebaseConfig(c:FirebaseConfig):boolean{
 if(!/^AIza[A-Za-z0-9_-]{35}$/.test(c.apiKey)||! /^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(c.projectId)||! /^\d+$/.test(c.messagingSenderId)||!new RegExp('^1:'+c.messagingSenderId+':web:[a-fA-F0-9]+$').test(c.appId))return false;
 if(c.authDomain&&!/^[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/.test(c.authDomain))return false;
 try{if(!/^[A-Za-z0-9_-]{87}$/.test(c.vapidKey))return false;const decoded=atob(c.vapidKey.replace(/-/g,'+').replace(/_/g,'/')+'=');return decoded.length===65&&decoded.charCodeAt(0)===4;}catch{return false;}
}
