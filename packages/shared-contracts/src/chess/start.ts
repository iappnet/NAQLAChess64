// SPDX-License-Identifier: AGPL-3.0-or-later
export const STANDARD_FEN='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
/** Scharnagl numbering, 518 is the orthodox arrangement. */
export function chess960Backrank(index:number):string {
 if(!Number.isInteger(index)||index<0||index>959)throw new Error('INVALID_960_INDEX');
 let n=index;const row=Array<string>(8).fill('');
 row[(n%4)*2+1]='B';n=Math.floor(n/4);row[(n%4)*2]='B';n=Math.floor(n/4);
 const empty=()=>row.flatMap((p,i)=>p?[]:[i]);row[empty()[n%6]]='Q';n=Math.floor(n/6);
 const slots=empty();const pairs:number[][]=[];for(let a=0;a<5;a++)for(let b=a+1;b<5;b++)pairs.push([a,b]);
 for(const k of pairs[n])row[slots[k]]='N';empty().forEach((i,j)=>row[i]='RKR'[j]);return row.join('');
}
export function chess960Fen(index:number):string{const row=chess960Backrank(index);const rights=[...row].flatMap((p,i)=>p==='R'?['abcdefgh'[i]]:[]).reverse().join('');return `${row.toLowerCase()}/pppppppp/8/8/8/8/PPPPPPPP/${row} w ${rights.toUpperCase()+rights} - 0 1`;}
export function random960():number{const a=new Uint16Array(1);do{crypto.getRandomValues(a);}while(a[0]>=65280);return a[0]%960;}

/** Accept both Arabic-Indic and Western digits in the local setup. */
export function parsePositionIndex(value:string):number{const normalized=value.trim().replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)-(c>='۰'?0x6f0:0x660)));if(!/^\d+$/.test(normalized))throw Error('INVALID_960_INDEX');const n=Number(normalized);chess960Backrank(n);return n;}
