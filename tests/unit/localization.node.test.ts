import {test} from 'node:test';
import assert from 'node:assert/strict';
import {en,ar} from '../../packages/localization/src/messages.ts';
import {readFileSync} from 'node:fs';
test('Arabic and English dictionaries have identical keys and no empty values',()=>{
 assert.deepEqual(Object.keys(ar).sort(),Object.keys(en).sort());
 for(const dict of [ar,en])for(const value of Object.values(dict))assert.ok(value.trim().length>0);
});
test('all 12 new diagnostics keys have Arabic translations',()=>{
 const keys=['supabaseConnection','firebaseValidation','registrationStatus','permissionStatus','shellStatus','notTested','registered','validFormat','invalidFormat','permission_granted','permission_denied','permission_default'] as const;
 for(const key of keys){assert.notEqual(ar[key],en[key]);assert.ok([...ar[key]].some(ch=>ch.codePointAt(0)!>=0x600&&ch.codePointAt(0)!<=0x6ff));}
});
test('offline e2e waits for resolved boolean rather than async waitForFunction',()=>{
 const spec=readFileSync(new URL('../e2e/foundation.spec.ts',import.meta.url),'utf8');
 assert.doesNotMatch(spec,/waitForFunction\(async/);
 assert.match(spec,/expect\.poll\(\(\)=>page\.evaluate\(checkShellReady\)/);
 assert.match(spec,/fromServiceWorker\(\)/);
});
