export const profiles={
 editorial:{travel:12,vertical:9,tilt:20,scale:.09,pulsation:.15,duration:14,pulse:17},
 immersive:{travel:21,vertical:15,tilt:32,scale:.17,pulsation:.25,duration:12,pulse:15},
 celebration:{travel:27,vertical:21,tilt:42,scale:.22,pulsation:.32,duration:9,pulse:13}
};
const palettes=['givre','laiton','noel','nuit'];
export {palettes};
// La scène possède uniquement ses deux champs et ses abonnements de visibilité.
export function mountChromatic(surface,initial={}){
 const field=document.createElement('div'),ink=document.createElement('div');
 field.className='vdl-light';field.setAttribute('aria-hidden','true');ink.className='vdl-field';field.append(ink);surface.prepend(field);
 const controller=new AbortController(),signal=controller.signal;
 const preference=matchMedia('(prefers-reduced-motion:reduce)');
 const options={palette:'givre',intensity:.85,orientation:0,extent:1.08,position:[50,50],travel:5,tilt:5,pulse:7,duration:12,phase:-2,shadow:.54,reflection:1,diffusion:1,profile:'normal',layers:2,motion:'normal',...profiles.immersive,...initial};
 let visible=true,pageActive=true,transition;
 function sync(){
  const still=!visible||!pageActive||document.hidden||preference.matches||options.motion!=='normal';
  surface.dataset.still=String(still);if(still)transition?.cancel();
 }
 function configure(next={}){
  const prior=surface.dataset.palette;
  Object.assign(options,next);
  if(!palettes.includes(options.palette))throw Error('Palette inconnue');
  surface.dataset.palette=options.palette;
  field.dataset.layers=String(options.profile==='leger'?1:options.layers);
  const css=surface.style;
  for(const [name,value] of Object.entries({'--diffusion':Math.max(.75,Math.min(2,options.diffusion))*100+'%','--reflection':Math.max(0,Math.min(1,options.reflection)),'--vertical':options.vertical+'%','--scale-change':options.scale,'--pulse-depth':options.pulsation,'--strength':options.intensity,'--axis':options.orientation+'deg','--spread':options.extent,'--cx':options.position[0]+'%','--cy':options.position[1]+'%','--travel':options.travel+'%','--tilt':options.tilt+'deg','--pulse-time':options.pulse+'s','--drift-time':options.duration+'s','--phase':options.phase+'s','--shadow-gain':options.shadow}))css.setProperty(name,value);
  sync();
  if(prior&&prior!==options.palette&&surface.dataset.still==='false'){
   transition?.cancel();field.querySelectorAll('[data-palette]').forEach(n=>n.remove());
   const old=ink.cloneNode(false);old.dataset.palette=prior;field.append(old);
   transition=old.animate([{opacity:1},{opacity:0}],{duration:440,easing:'ease-out'});
   transition.onfinish=transition.oncancel=()=>old.remove();
  }
 }
 const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});
 observer.observe(surface);preference.addEventListener('change',sync,{signal});document.addEventListener('visibilitychange',sync,{signal});
 window.addEventListener('pagehide',()=>{pageActive=false;sync();},{signal});window.addEventListener('pageshow',()=>{pageActive=true;sync();},{signal});
 configure();
 return {configure,destroy(){controller.abort();observer.disconnect();transition?.cancel();field.remove();delete surface.dataset.still;}};
}
