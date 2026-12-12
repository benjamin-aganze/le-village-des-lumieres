import {gameLabel,shelf} from './carnet.mjs';
const hashPrism='#prisme-des-lumieres',hashBox='#art-des-presents';
const hashMail='#secret-des-correspondances';
const hashStreet='#echoppes-v5',hashGame='#reseau-des-lumieres';
const dialog=document.createElement('dialog');dialog.id='vdl-reseau';dialog.setAttribute('aria-labelledby','reseau-title');
document.body.append(dialog);
let generation=0,cleanup=()=>{},origin,pending=Promise.resolve();
function go(hash,source){if(['carnet','passage','mail','gallery','snow','gifts','wishes'].includes(source))history.replaceState({...history.state,reseauRetour:source},'',location.href);if(source==='echoppes')history.replaceState({...history.state,retourJeu:hash},'',location.href);history.pushState({reseau:true,source},'',hash);render();}
function back(){if(history.state?.reseau)history.back();else{history.replaceState(null,'',location.pathname+location.search+(location.hash!==hashStreet?hashStreet:''));render();}}
function entry(container,label,action){
 if(!container||container.querySelector('[data-v5-entry]'))return;
 const b=document.createElement('button');b.type='button';b.dataset.v5Entry='';b.className='text-button';b.textContent=label;
 b.onclick=()=>{origin=b;go(action,container.closest('#adventure-dialog')?(({book:'carnet',activity:'mail',gallery:'gallery',place:VillageAdventure.view.place}[VillageAdventure.view.kind]||'passage')):'village');};container.append(b);
}
const passage=document.createElement('nav');
passage.id='passage-v5';passage.setAttribute('aria-label','Rejoindre les Échoppes');
document.querySelector('#village').after(passage);
entry(passage,'Passage des Échoppes · Le Réseau des Lumières →',hashStreet);
passage.firstChild.className='primary-link';
const adventure=document.querySelector('#adventure-dialog');
function links(){
 const view=window.VillageAdventure?.view;
 const games={snow:['Approfondir les miroirs · Le Prisme des Lumières',hashPrism],wishes:['Enquêter sur les correspondances',hashMail],gifts:['Composer le coffret · L’Art des Présents',hashBox]};
 if(view?.kind==='place'&&games[view.place])entry(adventure.querySelector('.place-activities'),...games[view.place]);
 if(view?.street==='passage'&&view.kind==='street')entry(adventure?.querySelector('.street-actions'),'Le Réseau des Lumières',hashGame);
 if(view?.kind==='activity'&&view.id==='mail')entry(adventure.querySelector('#activity-controls'),'Enquêter sur les correspondances',hashMail);
 if(['gallery','book'].includes(view?.kind))shelf(adventure?.querySelector('.adventure-content'));
 if(view?.kind==='gallery')entry(adventure.querySelector('.adventure-content'),'Consulter mes empreintes du Réseau',hashGame);
 if(view?.kind==='book')entry(adventure?.querySelector('.adventure-content'),'Retrouver le Réseau des Lumières',hashGame);
}
if(adventure)new MutationObserver(links).observe(adventure,{childList:true,subtree:true});
dialog.addEventListener('cancel',e=>{e.preventDefault();back();});
window.addEventListener('popstate',()=>{if(last!==location.hash)render();});window.addEventListener('hashchange',()=>{if(last!==location.hash)render();});
let last=null,styles,ambientBefore;
async function render(){
 last=location.hash;const ticket=++generation;
 const closing=cleanup();cleanup=()=>{};pending=Promise.allSettled([pending,closing]).then(()=>undefined);await pending;
 if(ticket!==generation)return;
 const active=[hashStreet,hashGame,hashMail,hashPrism,hashBox].includes(last);document.documentElement.toggleAttribute('data-reseau-active',active);
 if(active && ambientBefore===undefined && window.RecoveryFX){ambientBefore=RecoveryFX.stats().paused===true;RecoveryFX.pause(true);}
 if(!active && ambientBefore!==undefined){RecoveryFX.pause(ambientBefore);ambientBefore=undefined;}
 if(!active){if(dialog.open)dialog.close();dialog.replaceChildren();const dest=history.state?.reseauRetour;
 if(dest&&!adventure?.open){
  if(dest==='mail')VillageAdventure.activity('mail');
  if(dest==='gallery')VillageAdventure.gallery();
  if(['snow','wishes','gifts'].includes(dest))VillageAdventure.visit(dest);
  if(dest==='carnet')VillageAdventure.book();
  if(dest==='passage'){VillageAdventure.square();adventure?.querySelector('[data-street="passage"]')?.click();}
  links();
 }
 const target=adventure?.open?adventure.querySelector('[data-v5-entry]'):origin?.isConnected?origin:document.querySelector('#passage-v5 button');
 if(last===''&&target&&(dest||origin))target.focus();return;}
 if(!styles)styles=new Promise(resolve=>{const l=document.createElement('link');l.rel='stylesheet';l.href='/v5/reseau/scene.css';l.onload=l.onerror=resolve;document.head.append(l);});
 await styles;if(ticket!==generation)return;
 dialog.scrollTop=0;
 if(last===hashStreet){
  dialog.innerHTML='<button data-retour>← Le Village</button><section class="halte">'+VillageStreets.picture('passage')+'<div><p>Sur le chemin de la Place</p><h1 id="reseau-title">Passage des Échoppes</h1><p>À l’établi, Éloi attend le signal de la première fenêtre.</p><button data-entrer>Prendre place à l’établi →</button><button data-mail>La tournée secrète de Mira</button><button data-prism>Le Prisme des Lumières</button><button data-box>L’Art des Présents</button></div></section>';
  for(const [id,game] of [['prism','prisme'],['box','coffret'],['mail','courrier']])dialog.querySelector('[data-'+id+']').textContent+=gameLabel(game);
  shelf(dialog.querySelector('.halte').parentElement);
  dialog.querySelector('[data-prism]').onclick=()=>go(hashPrism,'echoppes');dialog.querySelector('[data-box]').onclick=()=>go(hashBox,'echoppes');
  dialog.querySelector('[data-mail]').onclick=()=>go(hashMail,'echoppes');
  dialog.querySelector('[data-entrer]').onclick=()=>go(hashGame,'echoppes');dialog.querySelector('[data-retour]').onclick=back;
  if(!dialog.open)dialog.showModal();const selector=({[hashPrism]:'[data-prism]',[hashMail]:'[data-mail]',[hashBox]:'[data-box]'}[history.state?.retourJeu]||'[data-entrer]');dialog.querySelector(selector).focus();return;
 }
 if(last===hashPrism||last===hashBox){
  const {mountBench}=await import('./etablis.mjs');if(ticket!==generation)return;
  cleanup=mountBench(dialog,back,last===hashPrism?'prisme':'coffret');if(!dialog.open)dialog.showModal();dialog.querySelector('[data-back]').focus();return;
 }
 if(last===hashMail){
  const {mountMail}=await import('./correspondances.mjs');if(ticket!==generation)return;
  cleanup=mountMail(dialog,back);if(!dialog.open)dialog.showModal();dialog.querySelector('[data-back]').focus();return;
 }
 dialog.innerHTML='<h1 id="reseau-title">L’établi d’Éloi</h1><p>Ouverture du réseau…</p>';
 try{const {mount}=await import('./jeu.mjs');if(ticket!==generation)return;
 const dispose=await mount(dialog,back,()=>ticket===generation);if(ticket!==generation)await dispose();else{cleanup=dispose;if(!dialog.open)dialog.showModal();dialog.querySelector('[data-back]').focus();}
 }catch(e){if(ticket===generation){dialog.textContent=e.message;const b=document.createElement('button');b.textContent='Revenir';b.onclick=back;dialog.append(b);}}
}
render();
