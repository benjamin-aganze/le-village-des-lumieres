import {instrumentLight} from './ambiance.mjs';
import {openCreative} from './studio-final.mjs';
function link(parent,label,action){
 if(!parent||parent.querySelector('[data-editions-village]'))return;
 const b=document.createElement('button');b.type='button';b.dataset.editionsVillage='';b.textContent=label;b.onclick=action;parent.append(b);
}
function mountLinks(){
 const studio=document.querySelector('#studio-title')?.closest('dialog');
 link(studio?.querySelector('.studio-actions'),'Composer une édition au Studio des Lumières',()=>openCreative(null,{recipient:document.querySelector('#studio-recipient').value,message:document.querySelector('#studio-message').value,signature:document.querySelector('#studio-signature').value}));
 const gift=document.querySelector('#grand-atelier');
 link(gift?.querySelector('.atelier-actions'),'Éditer le tirage de ce cadeau',()=>{const d=GrandAtelier.draft;openCreative(null,{title:d.title,message:d.message,recipient:d.recipient,signature:d.signature});});
 const view=window.VillageAdventure?.view;if(['book','gallery'].includes(view?.kind))link(document.querySelector('#adventure-dialog .adventure-content'),'Reprendre mes éditions',()=>openCreative());
 const entry=document.querySelector('#passage-v5')||document.querySelector('#village');
 if(entry&&!document.querySelector('#editions-accueil')){const nav=document.createElement('nav');nav.id='editions-accueil';nav.setAttribute('aria-label','Créations du Village');entry.after(nav);link(nav,'Studio des Lumières',()=>openCreative());}
}
for(const id of ['grand-atelier','adventure-dialog']){const el=document.getElementById(id);if(el)new MutationObserver(mountLinks).observe(el,{subtree:true,childList:true});}
mountLinks();

// Tracés et principe d’animation du gabarit Sparkle Generate fourni pour les deux accès.
const homeSparkles=`<svg class="vdl-cta-sparkles" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
 <path d="M14.187 8.096L15 5.25L15.813 8.096C16.0231 8.83114 16.4171 9.50062 16.9577 10.0413C17.4984 10.5819 18.1679 10.9759 18.903 11.186L21.75 12L18.904 12.813C18.1689 13.0231 17.4994 13.4171 16.9587 13.9577C16.4181 14.4984 16.0241 15.1679 15.814 15.903L15 18.75L14.187 15.904C13.9769 15.1689 13.5829 14.4994 13.0423 13.9587C12.5016 13.4181 11.8321 13.0241 11.097 12.814L8.25 12L11.096 11.187C11.8311 10.9769 12.5006 10.5829 13.0413 10.0423C13.5819 9.50162 13.9759 8.83214 14.186 8.097L14.187 8.096Z" fill="currentColor" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" />
 <path d="M6 14.25L5.741 15.285C5.59267 15.8785 5.28579 16.4206 4.85319 16.8532C4.42059 17.2858 3.87853 17.5927 3.285 17.741L2.25 18L3.285 18.259C3.87853 18.4073 4.42059 18.7142 4.85319 19.1468C5.28579 19.5794 5.59267 20.1215 5.741 20.715L6 21.75L6.259 20.715C6.40725 20.1216 6.71398 19.5796 7.14639 19.147C7.5788 18.7144 8.12065 18.4075 8.714 18.259L9.75 18L8.714 17.741C8.12065 17.5925 7.5788 17.2856 7.14639 16.853C6.71398 16.4204 6.40725 15.8784 6.259 15.285L6 14.25Z" fill="currentColor" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" />
 <path d="M6.5 4L6.303 4.5915C6.24777 4.75718 6.15472 4.90774 6.03123 5.03123C5.90774 5.15472 5.75718 5.24777 5.5915 5.303L5 5.5L5.5915 5.697C5.75718 5.75223 5.90774 5.84528 6.03123 5.96877C6.15472 6.09226 6.24777 6.24282 6.303 6.4085L6.5 7L6.697 6.4085C6.75223 6.24282 6.84528 6.09226 6.96877 5.96877C7.09226 5.84528 7.24282 5.75223 7.4085 5.697L8 5.5L7.4085 5.303C7.24282 5.24777 7.09226 5.15472 6.96877 5.03123C6.84528 4.90774 6.75223 4.75718 6.697 4.5915L6.5 4Z" fill="currentColor" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" />
 </svg>`;
const homeParticle=`<svg class="vdl-cta-particle" aria-hidden="true" focusable="false" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
 <path d="M6.937 3.846L7.75 1L8.563 3.846C8.77313 4.58114 9.1671 5.25062 9.70774 5.79126C10.2484 6.3319 10.9179 6.72587 11.653 6.936L14.5 7.75L11.654 8.563C10.9189 8.77313 10.2494 9.1671 9.70874 9.70774C9.1681 10.2484 8.77413 10.9179 8.564 11.653L7.75 14.5L6.937 11.654C6.72687 10.9189 6.3329 10.2494 5.79226 9.70874C5.25162 9.1681 4.58214 8.77413 3.847 8.564L1 7.75L3.846 6.937C4.58114 6.72687 5.25062 6.3329 5.79126 5.79226C6.3319 5.25162 6.72587 4.58214 6.936 3.847L6.937 3.846Z" fill="currentColor" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" />
 </svg>`;

function randomBetween(min,max){
 return Math.floor(Math.random()*(max-min+1))+min;
}

const homeMotion=matchMedia('(prefers-reduced-motion: no-preference) and (forced-colors: none)');
const homeFlashFallback=850;
let homeActivation=null;
function dressHomeButton(button){
 if(!button)return;
 const label=button.textContent;
 button.innerHTML=`
  <span class="vdl-cta-spark" aria-hidden="true"></span>
  <span class="vdl-cta-backdrop" aria-hidden="true"></span>
  ${homeSparkles}
  <span class="vdl-cta-ink"></span>`;
 button.querySelector('.vdl-cta-ink').textContent=label;
 const atmosphere=document.createElement('span');
 atmosphere.className='vdl-cta-atmosphere';
 atmosphere.setAttribute('aria-hidden','true');
 atmosphere.innerHTML=`<span class="vdl-cta-particle-pen">${homeParticle.repeat(12)}</span>`;
 button.after(atmosphere);
 for(const particle of atmosphere.querySelectorAll('.vdl-cta-particle')){
  particle.style.setProperty('--x',randomBetween(20,80));
  particle.style.setProperty('--y',randomBetween(20,80));
  particle.style.setProperty('--duration',randomBetween(6,20)+'s');
  particle.style.setProperty('--delay',-randomBetween(1,10)+'s');
  particle.style.setProperty('--alpha',randomBetween(40,90)/100);
  particle.style.setProperty('--origin-x',randomBetween(300,800)*(Math.random()<.5?-1:1)+'%');
  particle.style.setProperty('--origin-y',randomBetween(300,800)*(Math.random()<.5?-1:1)+'%');
  particle.style.setProperty('--size',randomBetween(40,90)/100);
 }

 const activate=button.onclick;
 button.onclick=(event)=>{
  if(homeActivation)return;
  const root=document.documentElement;
  if(!homeMotion.matches || ['off','reduced'].includes(root.dataset.effects) || root.dataset.ambiencePaused==='true'){
   activate.call(button,event);
   return;
  }
  const origin=location.href;
  const finish=()=>{
   clearTimeout(homeActivation);
   homeActivation=null;
   atmosphere.removeEventListener('animationend',finishAfterFlare);
   button.removeAttribute('data-cta-flash');
   if(button.isConnected && location.href===origin && !document.querySelector('dialog[open]')){
    button.focus({preventScroll:true});
    activate.call(button,event);
   }
  };
  const finishAfterFlare=(motion)=>{
   if(motion.target===atmosphere && motion.animationName==='vdl-cta-flare')finish();
  };
  atmosphere.addEventListener('animationend',finishAfterFlare);
  button.dataset.ctaFlash='';
  homeActivation=setTimeout(finish,homeFlashFallback);
 };
}
dressHomeButton(document.querySelector('#passage-v5 > button'));
dressHomeButton(document.querySelector('#editions-accueil > button'));

const fields=new Map();
function dress(){
 const live=new Map();
 const labels=[['#hero-title','nuit'],['#adventure-dialog[open] #adventure-title',({wishes:'laiton',snow:'givre',gifts:'noel'}[window.VillageAdventure?.view?.place]||'nuit')],['#grand-atelier[open] #atelier-title','noel'],['dialog[open] #studio-title','laiton'],['#recovery-stage[open] h2','givre']];
 for(const [selector,palette] of labels){const el=document.querySelector(selector);if(el)live.set(el,palette);}
 for(const [el,f] of fields)if(live.get(el)!==f.palette||f.layer.parentElement!==el){f.stop();f.layer.remove();el.classList.remove('village-encre');fields.delete(el);}
 for(const [el,palette] of live)if(!fields.has(el)){const layer=document.createElement('span');layer.className='village-champ';layer.setAttribute('aria-hidden','true');el.classList.add('village-encre');el.prepend(layer);fields.set(el,{palette,layer,stop:instrumentLight(layer,palette)});}
}
const surfaces=new Set([document.querySelector('#adventure-dialog'),document.querySelector('#grand-atelier'),document.querySelector('#studio-title')?.closest('dialog'),document.querySelector('#recovery-stage')]);
for(const el of surfaces)if(el)new MutationObserver(dress).observe(el,{attributes:true,attributeFilter:['open'],subtree:true,childList:true});
document.addEventListener('village:publication',dress);
dress();
