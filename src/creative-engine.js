(function(root){
'use strict';
const M=root.VillageCreativeModel;
const REMOTE_ENABLED=false; // Release lock: no endpoint, account, SDK or remote asset is configured.
function local(context,index,source='local',reason=''){
 return {version:1,source,reason,patch:M.compose(context,index),visual:{fixture:source==='simulation',style:context.style,variant:index%3},label:source==='simulation'?'Simulation sans réseau · photographie A.1 réutilisée':'Une proposition du village · visuel A.1'};
}
// Injectable transport for offline tests. The shipped application never enables it.
function remoteAdapter({enabled=false,fetcher=root.fetch,timeout=6000,endpoint='/api/creative',kind='card'}={}){
 return async(context,{consent=false,signal,challenge='',requestId=''}={})=>{
  if(kind==='edition')root.VillageBrief.validate(context);else M.validate(context);if(!enabled)throw Error('DISABLED');if(consent!==true)throw Error('CONSENT_REQUIRED');
  const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),Math.min(timeout,10000)),cancel=()=>abort.abort();signal?.addEventListener('abort',cancel,{once:true});
  try{if(signal?.aborted)throw Error('ABORTED');const response=await fetcher(endpoint,{method:'POST',credentials:'omit',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({version:1,kind,context,consent:true,challenge,requestId}),signal:abort.signal});
   if(!response.ok)throw Error('HTTP_'+response.status);
   const maxBytes=kind==='edition'?4096:2900000;
   const length=Number(response.headers.get('content-length')||0);if(length>maxBytes)throw Error('INVALID_RESPONSE');
   // Read a bounded stream even when Content-Length is absent or incorrect.
   const reader=response.body.getReader();let size=0,text='';const decode=new TextDecoder();
   while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>maxBytes){await reader.cancel();throw Error('INVALID_RESPONSE');}text+=decode.decode(value,{stream:true});}text+=decode.decode();
   const result=JSON.parse(text);
   if(kind==='edition'){
     if(result.version!==1||result.source!=='cloudflare'||Object.keys(result).sort().join(',')!=='edition,source,version')throw Error('INVALID_RESPONSE');
     return {edition:root.VillageBrief.result(result.edition)};
   }
   if(result.version!==1||result.source!=='cloudflare'||Object.keys(result).some(k=>!['version','source','image'].includes(k)))throw Error('INVALID_RESPONSE');M.imageData(result.image);return result;
  }finally{clearTimeout(timer);signal?.removeEventListener('abort',cancel);}
 };
}
function create({remote=remoteAdapter({enabled:REMOTE_ENABLED}),simulationDelay=180,readiness=()=>({enabled:REMOTE_ENABLED,quotaKnown:false}),deadline=1200}={}){
 let index=0;
 return {async prepare(context,{mode='auto',signal,consent=false,challenge='',requestId='',onPreview}={}){
  M.validate(context);const current=index++;if(signal?.aborted)throw Error('ABORTED');
  const base=local(context,current);
  if(mode==='auto'){let ready;try{ready=readiness();}catch{}mode=ready?.enabled===true&&ready?.quotaKnown===true&&consent===true?'cloudflare':'local';}
  if(mode==='local')return base;
  if(mode==='simulation'){await new Promise((resolve,reject)=>{const cancel=()=>{clearTimeout(timer);reject(Error('ABORTED'));};const timer=setTimeout(()=>{signal?.removeEventListener('abort',cancel);resolve();},simulationDelay);signal?.addEventListener('abort',cancel,{once:true});});return local(context,current,'simulation');}
  if(mode!=='cloudflare')throw Error('INVALID_MODE');
  if(onPreview)await onPreview(base);
  const controller=new AbortController(),cancel=()=>controller.abort();signal?.addEventListener('abort',cancel,{once:true});let timer;
  try{if(signal?.aborted)throw Error('ABORTED');
   const slow=new Promise((resolve,reject)=>{timer=setTimeout(()=>{controller.abort();reject(Error('TIMEOUT'));},Math.max(1,Math.min(deadline,10000)));});
   const cancelled=new Promise((resolve,reject)=>controller.signal.addEventListener('abort',()=>reject(Error('ABORTED')),{once:true}));
   const result=await Promise.race([remote(context,{consent,signal:controller.signal,challenge,requestId}),slow,cancelled]);
   return {...base,source:'cloudflare',image:result.image,label:'Image générée par IA · texte éditable'};
  }catch(error){if(signal?.aborted)throw Error('ABORTED');return {...base,reason:String(error.message||'UNAVAILABLE').slice(0,80)};}
  finally{clearTimeout(timer);signal?.removeEventListener('abort',cancel);}

 },remoteEnabled:()=>REMOTE_ENABLED};
}
// Future Gate B wiring. Defaults remain locked; no status request or CAPTCHA script
// is loaded until both release configuration and visitor consent permit it.
function browserSession({enabled=REMOTE_ENABLED,endpoint='',siteKey='',fallbackEngine=create(),fetcher=root.fetch,online=()=>root.navigator?.onLine!==false,challenge,deadline=8000,handshakeMs=90000}={}) {
 let remoteSpent=false,inFlight=false;
 let approvedURL=null;
 try{const u=new URL(endpoint,root.location?.origin);if(u.protocol==='https:'&&!u.username&&!u.password&&!u.search&&!u.hash&&u.pathname==='/api/creative'&&!u.hostname.startsWith('village-first-image-private.'))approvedURL=u;}catch{}
 const available=()=>enabled===true&&approvedURL!==null&&typeof siteKey==='string'&&siteKey.length>0&&online();
 const remoteEngine=create({remote:remoteAdapter({enabled:true,fetcher,endpoint:approvedURL?.href}),readiness:()=>({enabled:true,quotaKnown:true}),deadline});
 return {remoteAvailable:available,async prepare(context,options={}){
   if(!available()||options.consent!==true||remoteSpent||inFlight)return fallbackEngine.prepare(context,{...options,consent:false});
   inFlight=true;
   // Resolve and show exactly the local proposal before network/challenge work.
   let base;try{base=await fallbackEngine.prepare(context,{...options,mode:'local'});
   if(options.onPreview)await options.onPreview(base);}catch(error){inFlight=false;throw error;}
   const controller=new AbortController(),cancel=()=>controller.abort();options.signal?.addEventListener('abort',cancel,{once:true});
   const timer=setTimeout(()=>controller.abort(),Math.max(1,Math.min(handshakeMs,120000)));
   const guarded=promise=>new Promise((resolve,reject)=>{const abort=()=>reject(Error('UNAVAILABLE'));if(controller.signal.aborted)return abort();controller.signal.addEventListener('abort',abort,{once:true});Promise.resolve(promise).then(resolve,reject).finally(()=>controller.signal.removeEventListener('abort',abort));});
   try{
     if(options.signal?.aborted)throw Error('ABORTED');
     const statusURL=new URL(approvedURL);statusURL.pathname='/api/creative/status';
     const response=await guarded(fetcher(statusURL.href,{method:'GET',credentials:'omit',cache:'no-store',signal:controller.signal}));
     if(!response.ok)throw Error('UNAVAILABLE');
     const reader=response.body?.getReader();if(!reader)throw Error('UNAVAILABLE');let bytes=0,text='';const decoder=new TextDecoder();
     while(true){const part=await guarded(reader.read());if(part.done)break;bytes+=part.value.length;if(bytes>1024){reader.cancel().catch(()=>{});throw Error('UNAVAILABLE');}text+=decoder.decode(part.value,{stream:true});}
     const status=JSON.parse(text+decoder.decode());if(status.version!==1||status.available!==true)throw Error('UNAVAILABLE');
     const token=await guarded((challenge||turnstileChallenge)({siteKey,signal:controller.signal}));
     if(typeof token!=='string'||!token||token.length>2048||controller.signal.aborted)throw Error('CHALLENGE');
     const requestId=Array.from(root.crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
     remoteSpent=true;
     if(options.brief){
       const dispatch=remoteAdapter({enabled:true,fetcher,endpoint:approvedURL.href,timeout:deadline,kind:'edition'});
       const response=await guarded(dispatch(options.brief,{consent:true,challenge:token,requestId,signal:controller.signal}));
       return {...base,source:'cloudflare',edition:response.edition};
     }
     // One dispatched inference per browser session; no timeout retry.
     const result=await remoteEngine.prepare(context,{consent:true,challenge:token,requestId,signal:controller.signal,mode:'cloudflare'});
     // Keep the same immediate local proposal on every failure, including slow AI.
     return result.source==='cloudflare'?{...base,image:result.image,source:'cloudflare',label:result.label}:{...base,reason:'UNAVAILABLE'};
   }catch{if(options.signal?.aborted)throw Error('ABORTED');return {...base,reason:'UNAVAILABLE'};}
   finally{inFlight=false;clearTimeout(timer);options.signal?.removeEventListener('abort',cancel);}
 }};
}
let turnstileScript=null;
function turnstileChallenge({siteKey,signal}={}){
 if(!root.document||!siteKey||signal?.aborted)return Promise.reject(Error('CHALLENGE'));
 if(!turnstileScript)turnstileScript=new Promise((resolve,reject)=>{
  if(root.turnstile)return resolve();
  const script=root.document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;script.onload=resolve;script.onerror=()=>{turnstileScript=null;reject(Error('CHALLENGE'));};root.document.head.append(script);
 });
 return new Promise((resolve,reject)=>{
  let widget=null,host=null,finished=false;const timer=setTimeout(()=>finish(Error('CHALLENGE')),90000);
  const finish=(error,token)=>{if(finished)return;finished=true;clearTimeout(timer);signal?.removeEventListener('abort',cancel);if(widget!==null)root.turnstile?.remove(widget);host?.remove();error?reject(Error('CHALLENGE')):resolve(token);};
  const cancel=()=>finish(Error('CHALLENGE'));signal?.addEventListener('abort',cancel,{once:true});
  turnstileScript.then(()=>{if(finished)return;host=root.document.createElement('div');host.setAttribute('aria-label','Vérification de sécurité pour la création');(root.document.querySelector('dialog[open]:modal')||root.document.body).append(host);
   widget=root.turnstile.render(host,{sitekey:siteKey,action:'creative',retry:'never','refresh-expired':'never',callback:token=>finish(null,token),'error-callback':()=>finish(Error('CHALLENGE')),'expired-callback':()=>finish(Error('CHALLENGE'))});
  }).catch(()=>finish(Error('CHALLENGE')));
 });
}
let sharedSession;
function forVillage(){
 return sharedSession ||= browserSession({...root.VillageCreativeRelease,deadline:root.VillageCreativeRelease?.inferenceMs});
}
root.VillageCreative=Object.freeze({forVillage,create,remoteAdapter,browserSession,turnstileChallenge,remoteEnabled:()=>REMOTE_ENABLED});if(typeof module!=='undefined')module.exports=root.VillageCreative;
})(globalThis);
