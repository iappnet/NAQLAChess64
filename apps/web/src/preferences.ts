import {create} from 'zustand';
import {DEFAULT_PREFS,normalizePreferences} from '../../../packages/shared-contracts/src/index.ts';
import type {Preferences} from '../../../packages/shared-contracts/src/index.ts';
import {storePreferences,readStoredPreferences} from './local-db.ts';
const key='naqlachess64.preferences.v1';
export function loadPreferences():Preferences{try{return normalizePreferences(JSON.parse(localStorage.getItem(key)||'null'));}catch{return {...DEFAULT_PREFS};}}
let write=Promise.resolve();
function persist(prefs:Preferences){write=write.catch(()=>{}).then(()=>storePreferences(prefs)).catch(()=>{});}
export const usePreferences=create<{prefs:Preferences;update:(p:Partial<Preferences>)=>void}>((set)=>({prefs:loadPreferences(),update:(patch)=>set(({prefs})=>{const next=normalizePreferences({...prefs,...patch});try{localStorage.setItem(key,JSON.stringify(next));}catch{ /* In-memory preference remains usable. */ }persist(next);return {prefs:next};})}));

export async function restorePreferences(){try{if(!localStorage.getItem(key)){const saved=await readStoredPreferences();if(saved&&!localStorage.getItem(key))usePreferences.getState().update(saved);}}catch{/* Browser storage may be disabled. */}}
