/* One decoration per native activation, including keyboard and touch clicks. */
(() => {
 const calm = matchMedia('(prefers-reduced-motion: reduce)');
 const compact = matchMedia('(max-width: 700px)');
 const sensitive = '#visit-notice,#visit-settings,[href*="visites-appareil"],#reset-button,[id*="consent"],[id*="privacy"],[id*="reset"],[id*="delete"],[id*="erase"],[id*="confirm"],[id*="remote"],[id*="share"],[id*="download"],[role="alertdialog"]';
 const important = '#hero-action,#activity-commit,#seal-commit,#facet-commit,#gift-commit,#atelier-wrap,#atelier-open,#atelier-inspect,#show-tree,#santa-meeting,#santa-dialogue-next,#santa-return-bench';
 const key='vdl-perles-clic';
 let enabled=true,layer;
 try{enabled=localStorage.getItem(key)!=='off';}catch{}
 const panel=document.querySelector('#setting-row');
 const option=document.createElement('label');
 option.className='pearl-option';option.innerHTML='<input type="checkbox" id="click-pearls" aria-describedby="pearl-help"><span>Animations au clic<small id="pearl-help">Faire apparaître des perles dorées lors des interactions.</small></span>';
 panel.querySelector('#fx-mode').closest('label').after(option);
 const toggle=option.querySelector('input');toggle.checked=enabled;
 function clear(){if(layer){layer.replaceChildren();layer.remove();}}
 toggle.onchange=()=>{enabled=toggle.checked;if(!enabled)clear();try{localStorage.setItem(key,enabled?'on':'off');}catch{}};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
 new MutationObserver(clear).observe(document.documentElement,{attributes:true,attributeFilter:['data-effects','data-ambience-paused']});
 window.addEventListener('click', event => {
  const control = event.target.closest?.('button,a[href],summary,[role="button"],[data-scene-action]');
  if (!enabled || control?.closest('.pearl-option') || !control || control.matches(':disabled,[aria-disabled="true"]') || control.closest(sensitive)) return;
  const rect = control.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const x = event.detail ? event.clientX : rect.left + rect.width / 2;
  const y = event.detail ? event.clientY : rect.top + rect.height / 2;
  const mode=document.documentElement.dataset.effects||'auto';
  if(mode==='off'||document.documentElement.dataset.ambiencePaused==='true')return;
  const still=mode==='reduced'||(mode==='auto'&&calm.matches);
  const major = control.matches(important);
  requestAnimationFrame(() => {
   if (!enabled || document.hidden) return;
   if (!layer) {
    layer = document.createElement('div');
    layer.className = 'village-pearls';
    layer.setAttribute('aria-hidden','true');
    layer.inert = true;
    if ('showPopover' in layer) layer.popover = 'manual';
   }
   const dialogs = document.querySelectorAll('dialog[open]');
   const host = dialogs[dialogs.length - 1] || document.body;
   if (layer.parentElement !== host) host.append(layer);
   if (layer.showPopover && !layer.matches(':popover-open')) layer.showPopover();
   const modest=compact.matches || navigator.hardwareConcurrency<=4;
   const max=modest?28:46;
   const count = still ? 1 : (modest ? 17 : 30) + (major ? 9 : 0);
   while (layer.childElementCount + count > max) layer.firstElementChild.remove();
   for (let i=0; i<count; i++) {
    const pearl = document.createElement('i');
    const angle = Math.random()*Math.PI*2;
    const radius = still ? 0 : 3+Math.random()*12;
    const size = still ? 5 : 3+Math.random()*(major?5.5:4);
    pearl.style.cssText = `left:${x+Math.cos(angle)*radius}px;top:${y+Math.sin(angle)*radius}px;width:${size}px;height:${size}px`;
    if(!still){
     if(i%7===0){pearl.className='bokeh';pearl.style.width=pearl.style.height=(size*3)+'px';}
     else if(i%3===0)pearl.className='facet';
     else if(i%4===0)pearl.className='tailed';
    }
    layer.append(pearl);
    const clean = () => {pearl.remove();if(!layer.childElementCount)layer.remove();};
    if(still || !pearl.animate){setTimeout(clean,150);continue;}
    const vx=(Math.random()-.5)*(major?142:94), vy=-(18+Math.random()*52), fall=70+Math.random()*65;
    const frames=[0,.18,.38,.62,.83,1].map(t=>({
     offset:t,transform:`translate(${vx*t}px,${vy*t+fall*t*t}px) scale(${1-.45*t})`,
     opacity:t<.62?1:(1-t)/.38
    }));
    const animation=pearl.animate(frames,{duration:760+Math.random()*400,fill:'forwards'});
    animation.onfinish=clean;animation.oncancel=clean;
   }
  });
 },true);
})();
