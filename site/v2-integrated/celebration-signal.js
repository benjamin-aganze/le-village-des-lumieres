// A sleeping connection announces changes. Only a fresh HTTPS snapshot can start a show.
(() => {
  const tag=document.currentScript, channel=tag.dataset.channel, endpoint=tag.dataset.signal;
  if(!['preview','production'].includes(channel)||!endpoint)return;
  const url=new URL(endpoint);
  if(url.protocol!=='https:'||url.pathname!=='/publications/v1/celebrations/'+channel)return;
  const key='village-fete-v1-'+channel;
  let socket, retry, attempts=0, epoch=0, request=0, pending=null, timer, lastRevision=-1, active=null;
  const types={christmas:['christmas',35000],new_year:['newyear',45000]};
  const visible=()=>!document.hidden&&navigator.onLine;
  function clearPending(){clearTimeout(timer);pending=null;}
  function stop(){clearPending();if(active)window.RecoveryCalendar?.stopManual(active);active=null;}
  function join(){
    const p=pending;if(!p||!visible())return;
    const age=p.offset+performance.now()-p.received;
    if(age>=15000){clearPending();return;}
    const cal=window.RecoveryCalendar;
    if(cal?.playManual && window.RecoveryFX && window.VillageAudio){
      try{
        if(sessionStorage.getItem(key)===p.id){clearPending();return;}
        // Fail closed when storage is refused. Never change the visitor's game save.
        sessionStorage.setItem(key,p.id);
        if(cal.playManual(p.name,p.id,age)){active=p.id;clearPending();return;}
        sessionStorage.removeItem(key);
      }catch{clearPending();return;}
    }
    timer=setTimeout(join,300);
  }
  async function read(generation){
    const seq=++request;clearPending();
    const sent=performance.now();
    try{
      const r=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(4000)});
      if(!r.ok)throw Error();
      const s=await r.json(),now=performance.now();
      if(generation!==epoch||seq!==request||!visible())return;
      if(s.schema!==1||s.channel!==channel||!Number.isSafeInteger(s.revision)||s.revision<lastRevision||!Number.isSafeInteger(s.serverTime))throw Error();
      lastRevision=s.revision;
      if(s.status!=='active'){stop();return;}
      const e=s.event, type=Object.hasOwn(types,e?.type)?types[e.type]:null;
      if(!type||!/^[0-9a-f-]{36}$/.test(e.id)||!Number.isSafeInteger(e.startsAt)||e.expiresAt-e.startsAt!==type[1]||s.serverTime<e.startsAt)throw Error();
      if(active===e.id)return;
      stop();
      const offset=s.serverTime-e.startsAt+(now-sent);
      if(offset>=15000)return;
      pending={id:e.id,name:type[0],offset,received:now};join();
    }catch{if(generation===epoch&&seq===request)stop();}
  }
  function close(){epoch++;request++;clearTimeout(retry);if(socket){socket.onclose=null;socket.close();socket=null;}stop();}
  function later(){if(!visible()||attempts>=4)return;const wait=2000*2**attempts++;retry=setTimeout(open,wait+Math.random()*1000);}
  function open(){
    if(!visible()||socket)return;
    clearTimeout(retry);const generation=++epoch, openedAt=performance.now();
    try{socket=new WebSocket(url.href.replace(/^https:/,'wss:'));}catch{later();return;}
    socket.onmessage=e=>{if(generation===epoch&&e.data==='changed'){if(performance.now()-openedAt>60000)attempts=0;read(generation);}};
    socket.onclose=()=>{if(generation===epoch){socket=null;stop();++epoch;later();}};
  }
  document.addEventListener('visibilitychange',()=>visible()?open():close());
  window.addEventListener('offline',close);window.addEventListener('online',open);
  window.addEventListener('pagehide',close);window.addEventListener('pageshow',open);open();
})();
