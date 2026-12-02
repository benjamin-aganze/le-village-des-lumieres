'use strict';
window.RecoveryCalendar=(()=>{
 const targets={christmas:new Date(2026,11,25),newyear:new Date(2027,0,1)};
 const keys={christmas:'village-des-lumieres-christmas-2026',newyear:'village-des-lumieres-reveillon-2027'};
 let testTime=null,manual=null,current=null,timer,showTimer,started=false;const seenMemory=new Set();
 const now=()=>testTime===null?new Date():new Date(testTime);
 function sameDay(a,b){return a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate();}
 function seen(name){if(seenMemory.has(name))return true;try{return JSON.parse(localStorage.getItem(keys[name]))?.seen===true;}catch{return false;}}
 function mark(name){seenMemory.add(name);try{localStorage.setItem(keys[name],JSON.stringify({version:1,seen:true,reachedAt:now().toISOString()}));}catch{}}
 function eligible(name,date=now()){return date>=targets[name];}
 function perform(name,replay,manualId=null,offset=0){
  clearTimeout(showTimer);current=name;manual=manualId;
  if(!manual)mark(name);
  window.RecoveryFX?.setEvent(name,offset);window.VillageAudio?.setCelebration(name,offset);
  document.documentElement.dataset.celebration=name;
  document.dispatchEvent(new CustomEvent('recovery:celebration',{detail:{name,replay,manual:!!manual}}));
  showTimer=setTimeout(stop,(name==='christmas'?35000:45000)-offset);
  return true;
 }
 function play(name,replay=false){
  if(!eligible(name)||(!replay&&!sameDay(now(),targets[name])))return false;
  if(current&&!manual)return false;
  return perform(name,replay);
 }
 function playManual(name,id,offset){
  if(!Object.hasOwn(targets,name)||current||document.hidden||Object.values(targets).some(day=>sameDay(now(),day)))return false;
  if(window.RecoveryFX?.stats().event==='finale'||document.querySelector('dialog[open], [aria-modal="true"]:not([hidden])')||
     document.activeElement?.matches('input:not([type=button]),textarea,select,[contenteditable="true"]'))return false;
  if(!Number.isFinite(offset)||offset<0||offset>=15000)return false;
  return perform(name,false,id,offset);
 }
 function stop(){clearTimeout(showTimer);current=null;manual=null;window.RecoveryFX?.setEvent(null);window.VillageAudio?.setCelebration('winter');delete document.documentElement.dataset.celebration;document.dispatchEvent(new Event('recovery:calendar'));}
 function tick(){const date=now();if(current&&!manual&&!eligible(current,date))stop();for(const name of Object.keys(targets))if(sameDay(date,targets[name])&&!seen(name)&&!document.hidden)play(name);document.dispatchEvent(new Event('recovery:calendar'));}
 function start(){if(started)return;started=true;tick();timer=setInterval(tick,500);document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick();});window.addEventListener('pageshow',tick);}
 // Only the editorial banner uses Toronto. The shows keep their existing local clock.
 const winterHour=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',hour:'2-digit',hourCycle:'h23'});
 let boundaries;
 function bannerAt(date=now()){
  const year=date.getUTCFullYear(),time=date.getTime();
  if(!boundaries || boundaries.year!==year){
   // All endpoints are in December or January. Resolve noon's local offset for each date.
   const midnight=(y,m,d)=>{const noon=Date.UTC(y,m,d,12);return noon-Number(winterHour.format(noon))*3600000;};
   boundaries={year,january:midnight(year,0,1),christmas:midnight(year,11,25),next:midnight(year+1,0,1)};
  }
  const {january,christmas,next}=boundaries,day=86400000;
  if(time<january)return {kind:'to-newyear',year,target:january};
  if(year===2027 && time<january+day)return {kind:'newyear',year};
  if(time<christmas)return {kind:'to-christmas',year,target:christmas};
  if(year===2026 && time<christmas+day)return {kind:'christmas',year};
  return {kind:'to-newyear',year:year+1,target:next};
 }
 const api={now,bannerAt,targets,eligible,seen,start,stop,playManual,stopManual:id=>{if(id&&manual===id)stop();},replay:name=>eligible(name)&&seen(name)&&play(name,true),stats:()=>({now:now().toISOString(),current,manual,christmasEligible:eligible('christmas'),newyearEligible:eligible('newyear')})};
 return api;
})();
