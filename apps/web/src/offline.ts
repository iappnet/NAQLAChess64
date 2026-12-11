// Ask the controlling service worker to verify every asset in its own release cache.
// No network request, no false positive from an older release's cache.
export async function checkShellReady():Promise<boolean>{
 if(!('serviceWorker' in navigator)||!('caches' in window))return false;
 const worker=navigator.serviceWorker.controller;
 if(!worker||worker.state!=='activated'||new URL(worker.scriptURL).pathname!=='/sw.js')return false;
 return new Promise<boolean>(resolve=>{
  const channel=new MessageChannel();
  const finish=(ready:boolean)=>{clearTimeout(timeout);channel.port1.close();resolve(ready&&navigator.serviceWorker.controller===worker);};
  const timeout=setTimeout(()=>finish(false),1500);
  channel.port1.onmessage=e=>finish(e.data?.ready===true);
  channel.port1.onmessageerror=()=>finish(false);
  try{worker.postMessage({type:'NAQLA_SHELL_STATUS'},[channel.port2]);}catch{finish(false);}
 });
}
