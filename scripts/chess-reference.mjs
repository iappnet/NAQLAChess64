// JSON lines bridge for a separate python-chess oracle. No network or cloud access.
import {createInterface} from 'node:readline';
import {position,legalMoves,externalUci,fenOf} from '../packages/shared-contracts/src/chess/game.ts';
const lines=createInterface({input:process.stdin,crlfDelay:Infinity});
for await(const line of lines){try{const x=JSON.parse(line),p=position(x.fen,x.variant);const moves=legalMoves(p).map(m=>externalUci(p,m,x.variant)).sort();process.stdout.write(JSON.stringify({moves,fen:fenOf(p),check:p.isCheck(),mate:p.isCheckmate(),stalemate:p.isStalemate()})+'\n');}catch(e){process.stdout.write(JSON.stringify({error:e instanceof Error?e.message:'INVALID_POSITION'})+'\n');}}
