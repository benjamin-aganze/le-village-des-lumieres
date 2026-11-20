'use strict';
window.RecoveryCalendar=(()=>{
 const targets={christmas:new Date(2026,11,25),newyear:new Date(2027,0,1)};
 const keys={christmas:'village-des-lumieres-christmas-2026',newyear:'village-des-lumieres-reveillon-2027'};
 let testTime=null,current=null,timer,showTimer,started=false;const seenMemory=new Set();
 const now=()=>testTime===null?new Date():new Date(testTime);
 function sameDay(a,b){return a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate();}
 function seen(name){if(seenMemory.has(name))return true;try{return JSON.parse(localStorage.getItem(keys[name]))?.seen===true;}catch{return false;}}
 function mark(name){seenMemory.add(name);try{localStorage.setItem(keys[name],JSON.stringify({version:1,seen:true,reachedAt:now().toISOString()}));}catch{}}
 function eligible(name,date=now()){return date>=targets[name];}
 function play(name,replay=false){
  if(!eligible(name)||(!replay&&!sameDay(now(),targets[name])))return false;
  clearTimeout(showTimer);current=name;mark(name);window.RecoveryFX?.setEvent(name);window.VillageAudio?.setCelebration(name==='newyear'?'newyear':'christmas');
  document.documentElement.dataset.celebration=name;document.dispatchEvent(new CustomEvent('recovery:celebration',{detail:{name,replay}}));
  showTimer=setTimeout(stop,name==='christmas'?18000:20000);return true;
 }
 function stop(){clearTimeout(showTimer);current=null;window.RecoveryFX?.setEvent(null);window.VillageAudio?.setCelebration('winter');delete document.documentElement.dataset.celebration;document.dispatchEvent(new Event('recovery:calendar'));}
 function tick(){const date=now();if(current&&!eligible(current,date))stop();for(const name of Object.keys(targets))if(sameDay(date,targets[name])&&!seen(name)&&!document.hidden)play(name);document.dispatchEvent(new Event('recovery:calendar'));}
 function start(){if(started)return;started=true;tick();timer=setInterval(tick,500);document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick();});window.addEventListener('pageshow',tick);}
 const api={now,targets,eligible,seen,start,stop,replay:name=>eligible(name)&&seen(name)&&play(name,true),stats:()=>({now:now().toISOString(),current,christmasEligible:eligible('christmas'),newyearEligible:eligible('newyear')})};
 return api;
})();
