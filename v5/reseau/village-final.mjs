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

function protectHomeButtonInk(button, direction){
 if(!button)return;
 const ink=document.createElement('span');
 ink.className='vdl-cta-ink';
 ink.textContent=button.textContent.trimEnd();
 const arrow=document.createElement('span');
 arrow.className='vdl-cta-direction';
 arrow.setAttribute('aria-hidden','true');
 arrow.textContent=direction;
 ink.append(arrow);
 button.replaceChildren(ink);
}
protectHomeButtonInk(document.querySelector('#passage-v5 > button'), '→');
protectHomeButtonInk(document.querySelector('#editions-accueil > button'), '↗');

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
