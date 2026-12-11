// Firebase uses its own narrow scope so it never replaces the PWA shell worker.
import {initializeApp} from 'firebase/app';
import {getMessaging,onBackgroundMessage} from 'firebase/messaging/sw';
interface SW {location:Location;registration:ServiceWorkerRegistration;addEventListener:(name:string,fn:(e:{waitUntil:(p:Promise<unknown>)=>void})=>void)=>void;skipWaiting:()=>Promise<void>}
const sw=globalThis as unknown as SW;
// Runtime config is public, but worker event handlers must be registered synchronously.
// The build emits a separate bundle; the API serves the final config-injected worker script.
declare const NAQLA_FIREBASE_CONFIG: {apiKey:string;projectId:string;messagingSenderId:string;appId:string;authDomain?:string};
const app=initializeApp(NAQLA_FIREBASE_CONFIG);
const messaging=getMessaging(app);
onBackgroundMessage(messaging,async payload=>{if(payload.notification)return;await sw.registration.showNotification(payload.data?.title||'NAQLAChess64',{body:payload.data?.body||'',icon:'/icon-192.png'});});
sw.addEventListener('install',event=>event.waitUntil(sw.skipWaiting()));
