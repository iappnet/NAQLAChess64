import { existsSync } from 'node:fs';
import { pnpm, requireSuccess } from './process-tools.mjs';
const run=(args)=>{console.log('\n> pnpm '+args.join(' '));requireSuccess(pnpm(args),args[0]);};
run(['run','preflight']);
if (!existsSync('pnpm-lock.yaml')) run(['install','--lockfile-only','--no-frozen-lockfile','--ignore-scripts']);
// Existing lock must match the manifest/overrides; never silently replace it.
run(['install','--lockfile-only','--frozen-lockfile','--ignore-scripts']);
run(['run','audit:strict']);
run(['install','--frozen-lockfile']);
run(['exec','supabase','--version']);
run(['run','test:portable']);
run(['run','verify']);
run(['run','audit:strict']);
run(['run','sbom']);
console.log('Local setup passed. Browser, database and cloud acceptance remain separate.');
