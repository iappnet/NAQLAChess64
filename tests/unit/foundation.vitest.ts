import {describe,it,expect} from 'vitest';
import {VARIANTS,normalizePreferences,parseProfilePatch} from '../../packages/shared-contracts/src/index.ts';
import {handle} from '../../apps/api/src/index.ts';
describe('Foundation contract',()=>{it('limits variants',()=>expect(VARIANTS).toEqual(['standard','chess960']));it('sanitizes preferences',()=>expect(normalizePreferences({locale:'en',theme:'dark'})).toMatchObject({locale:'en',theme:'dark'}));it('rejects elevated profile fields',()=>expect(parseProfilePatch({role:'admin'})).toBeNull());it('rejects anonymous profile access',async()=>expect((await handle(new Request('https://example.test/api/me'),{})).status).toBe(401));});
