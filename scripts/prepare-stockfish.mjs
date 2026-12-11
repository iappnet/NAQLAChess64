// SPDX-License-Identifier: AGPL-3.0-or-later
import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
const src='node_modules/stockfish',dst='apps/web/public/engines/stockfish-18.0.8';
const pkg=JSON.parse(readFileSync(join(src,'package.json'),'utf8'));
if(pkg.name!=='stockfish'||pkg.version!=='18.0.8')throw Error('Expected pinned stockfish@18.0.8');
const paths=[['bin/stockfish-18-lite-single.js','stockfish-18-lite-single.js'],['bin/stockfish-18-lite-single.wasm','stockfish-18-lite-single.wasm'],['Copying.txt','COPYING.txt']];
const files=[];mkdirSync(dst,{recursive:true});
for(const [from,to] of paths){const b=readFileSync(join(src,from));if(!b.length||b.length>25*1024*1024)throw Error('Unexpected engine asset size');if(to.endsWith('.wasm')&&(b.length<1000000||b.subarray(0,4).toString('hex')!=='0061736d'))throw Error('Invalid WASM');copyFileSync(join(src,from),join(dst,to));files.push({name:to,bytes:b.length,sha256:createHash('sha256').update(b).digest('hex')});}
writeFileSync(join(dst,'provenance.json'),JSON.stringify({package:'stockfish',version:pkg.version,license:'GPL-3.0',source:'https://github.com/nmrugg/stockfish.js',files},null,2)+'\n');
console.log('Stockfish 18 Lite single-thread assets prepared and hashed.');
