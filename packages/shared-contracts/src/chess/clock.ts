// SPDX-License-Identifier: AGPL-3.0-or-later
export type Color='white'|'black';
export type Clock={white:number;black:number;increment:number;enabled:boolean;running:Color|null;anchor:number};
export function newClock(minutes:number,incrementSeconds:number):Clock{if(!Number.isFinite(minutes)||minutes<0||minutes>180||!Number.isFinite(incrementSeconds)||incrementSeconds<0||incrementSeconds>120)throw Error('INVALID_CLOCK');return {white:minutes*60000,black:minutes*60000,increment:incrementSeconds*1000,enabled:minutes>0,running:null,anchor:0};}
export function settle(c:Clock,now:number):Clock{if(!c.enabled||!c.running)return c;return {...c,[c.running]:Math.max(0,c[c.running]-Math.max(0,now-c.anchor)),anchor:Math.max(now,c.anchor)};}
export function pause(c:Clock,now:number):Clock{return {...settle(c,now),running:null,anchor:0};}
export function resume(c:Clock,turn:Color,now:number):Clock{return c.enabled&&!c.running?{...c,running:turn,anchor:now}:c;}
export function afterMove(c:Clock,turn:Color,now:number):Clock{const s=settle(c,now);if(!s.enabled)return s;if(s[turn]<=0)throw Error('FLAG_FALL');return {...s,[turn]:s[turn]+s.increment,running:turn==='white'?'black':'white',anchor:now};}

/** Local UI defaults; rule-only callers may still explicitly create untimed games. */
export const DEFAULT_LOCAL_TIME_CONTROL=Object.freeze({minutes:5,increment:0});
export const clockSettings=(initial:Clock)=>({minutes:initial.enabled?initial.white/60000:0,increment:initial.increment/1000});
export function formatClock(ms:number):string{const sec=Math.ceil(Math.max(0,ms)/1000);return `${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}`;}

/** Parse editable UI text without treating blank/invalid input as zero. */
export function normalizeDigits(value:string):string{return value.trim().replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)-(c>='۰'?0x6f0:0x660))).replace(/٫/g,'.');}
export function parseTimeControl(minutes:string,increment:string):{minutes:number;increment:number}{const m=normalizeDigits(minutes),i=normalizeDigits(increment);if(!/^\d+(?:\.\d+)?$/.test(m)||!/^\d+$/.test(i))throw Error('INVALID_CLOCK');const result={minutes:Number(m),increment:Number(i)};newClock(result.minutes,result.increment);if(result.minutes===0&&result.increment!==0)throw Error('UNTIMED_INCREMENT');return result;}
