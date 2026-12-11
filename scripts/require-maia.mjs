import {existsSync} from 'node:fs';
if(!existsSync('apps/web/dist/engines/maia3-5m/provenance.json'))throw Error('Real Maia assets required; run pnpm run engine:enable-maia --confirm-maia');
