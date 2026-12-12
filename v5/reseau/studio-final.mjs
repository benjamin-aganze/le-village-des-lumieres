import {createDocument,validate,history,editions,formats} from './document.mjs';
import {render} from './tirage.mjs';
import {portfolio} from './portefeuille.mjs';
import {instrumentLight} from './ambiance.mjs';

let active=null,session=null;
const images=new Map();
const titles={hiver:'Carte de Noël',annee:'Vœux de Nouvel An',lettre:'Correspondance',village:'Souvenir du Village'};
function start(doc,revision=0){return {edits:history(doc),revision,saved:revision?JSON.stringify(doc):'',token:0};}
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);}
function discard(){return !session||session.saved===JSON.stringify(session.edits.value)||confirm('Quitter ce document pour ouvrir une autre création ? Exportez votre projet pour le retrouver.');}
export async function openCreative(motif=null,initial=null){
 if(active)return;
 if((motif||initial)&&!discard())return;
 if(!session||motif||initial){const doc=createDocument(motif?'village':'hiver');if(motif){doc.motif=structuredClone(motif);doc.title=motif.caption;}if(initial)Object.assign(doc,initial);session=start(validate(doc));}
 const origin=document.activeElement,dialog=document.createElement('dialog');active=dialog;dialog.id='vdl-creative';dialog.setAttribute('aria-labelledby','creative-title');
 dialog.innerHTML='<header><div class="creative-light" aria-hidden="true"></div><div><small>ATELIER DES ÉDITIONS</small><h1 id="creative-title">Studio des Lumières</h1></div><button data-close>Revenir</button></header><div class="creative-grid"><figure><canvas role="img"></canvas><figcaption></figcaption></figure><section><nav aria-label="Outils de création"><button data-panel="mots">Vos mots</button><button data-panel="papier">Composition</button><button data-panel="projets">Portefeuille</button></nav><div data-fields="mots"><label>Destinataire<input name="recipient" maxlength="80"></label><label>Titre<input name="title" maxlength="80"></label><label>Message<textarea rows="4" name="message" maxlength="600"></textarea></label><label>Signature<input name="signature" maxlength="80"></label></div><div data-fields="papier" hidden><label>Édition<select data-edition></select></label><label>Format<select name="format"><option value="portrait">Portrait</option><option value="paysage">Paysage</option><option value="carre">Carré</option></select></label><label>Papier<select name="palette"><option value="noel">Noël chaleureux</option><option value="nuit">Nuit céleste</option><option value="givre">Givre boréal</option><option value="laiton">Laiton impérial</option></select></label><label>Alignement<select name="align"><option value="left">Gauche</option><option value="center">Centré</option><option value="right">Droite</option></select></label><label>Corps du texte<input name="scale" type="range" min=".8" max="1.2" step=".05"></label><div data-gravure><label>Épaisseur de gravure<input name="engraving" type="range" min=".5" max="2" step=".1"></label><label>Position du motif<input name="offset" type="range" min="-.2" max=".2" step=".02"></label></div><label>Photographie temporaire<input data-photo type="file" accept="image/jpeg,image/png,image/webp"></label><label>Zoom photo<input name="zoom" type="range" min="1" max="3" step=".05"></label><label>Cadrage horizontal<input name="pan" type="range" min="-1" max="1" step=".05"></label><button data-remove>Retirer la photo</button></div><div data-fields="projets" hidden><p>Les projets conservés vivent dans ce navigateur. Le fichier projet permet de les rééditer. Après rechargement, choisissez de nouveau votre photographie.</p><button data-new>Nouvelle édition</button><p data-photo-notice hidden>Le projet conserve vos réglages de cadrage. Après rechargement, sélectionnez de nouveau la photographie.</p><button data-save>Conserver le projet</button><button data-json>Exporter le projet éditable</button><label>Importer une copie<input data-import type="file" accept=".json"></label><div data-list></div></div><footer><button data-undo>Annuler</button><button data-redo>Rétablir</button><button data-png>Exporter le PNG</button></footer><p data-state></p><p role="status"></p></section></div>';
 const rail=dialog.querySelector('nav'),grid=dialog.querySelector('.creative-grid');
 grid.prepend(rail);dialog.querySelector('header').insertBefore(dialog.querySelector('[data-png]'),dialog.querySelector('[data-close]'));
 const paper=dialog.querySelector('[data-fields=papier]'),photoPanel=document.createElement('div');photoPanel.dataset.fields='photo';photoPanel.hidden=true;
 for(const el of [...paper.querySelectorAll('[data-photo],[name=zoom],[name=pan],[data-remove]')])photoPanel.append(el.closest('label')||el);
 paper.after(photoPanel);
 const photoTool=document.createElement('button');photoTool.dataset.panel='photo';photoTool.textContent='Photographie';rail.children[1].after(photoTool);
 const fx=window.RecoveryFX,wasPaused=fx?.stats().paused===true;fx?.pause(true);
 document.documentElement.setAttribute('data-creative-active','');document.body.append(dialog);dialog.showModal();const q=s=>dialog.querySelector(s),status=s=>q('[role=status]').textContent=s;
 const light=instrumentLight(q('.creative-light'),'noel');let frame=0,closed=false,db=null,busy=false,baseline=null,request=0,decoding=false;
 const doc=()=>session.edits.value;
 function paint(){frame=0;if(closed)return;const used=new Set(session.edits.photoKeys());for(const [key,c] of images)if(!used.has(key)){c.width=c.height=1;images.delete(key);}const d=doc();render(q('canvas'),d,images.get(d.photo));q('figcaption').textContent=formats[d.format].join(' × ')+' px · '+titles[d.edition];q('[data-state]').textContent=session.saved===JSON.stringify(d)?'Version conservée sur cet appareil.':'Modifications en mémoire.';if(d.photo&&!images.has(d.photo))q('[data-state]').textContent+=' Photographie à rechoisir.';q('[data-undo]').disabled=!session.edits.canUndo;q('[data-redo]').disabled=!session.edits.canRedo;q('[data-remove]').disabled=!d.photo&&!decoding;q('[data-photo-notice]').hidden=!d.photo;q('[data-gravure]').hidden=!d.motif;}
 function update(){if(!frame)frame=requestAnimationFrame(paint);}
 function sync(){baseline=null;for(const field of dialog.querySelectorAll('[name]'))field.value=doc()[field.name];q('[data-edition]').value=doc().edition;update();}
 function close(fromHistory=false){if(busy){status('Enregistrement en cours.');return;}closed=true;request++;cancelAnimationFrame(frame);light();db?.close();dialog.close();dialog.remove();document.documentElement.removeAttribute('data-creative-active');fx?.pause(wasPaused);active=null;if(origin?.isConnected)origin.focus();window.removeEventListener('popstate',back);if(!fromHistory&&historyAPI.state?.editionV5)historyAPI.back();}
 const historyAPI=window.history;historyAPI.pushState({...historyAPI.state,editionV5:true},'',location.href);
 function back(){if(busy){historyAPI.pushState({...historyAPI.state,editionV5:true},'',location.href);return;}close(true);}
 window.addEventListener('popstate',back);
 dialog.oncancel=e=>{e.preventDefault();close();};q('[data-close]').onclick=()=>close();
 function panel(key){for(const el of dialog.querySelectorAll('[data-fields]'))el.hidden=el.dataset.fields!==key;for(const b of dialog.querySelectorAll('[data-panel]'))b.setAttribute('aria-pressed',String(b.dataset.panel===key));}
 for(const b of dialog.querySelectorAll('[data-panel]'))b.onclick=()=>panel(b.dataset.panel);
 for(const field of dialog.querySelectorAll('[name]')){
  field.oninput=()=>{const next={...doc(),[field.name]:field.type==='range'?Number(field.value):field.value};session.edits.set(next,baseline===field);baseline=field;update();};
  field.onblur=()=>baseline=null;
 }
 for(const [key,label] of Object.entries(titles))q('[data-edition]').add(new Option(label,key));
 q('[data-edition]').onchange=e=>{const key=e.target.value,old=doc(),[title,message,palette]=editions[key];session.edits.set({...old,edition:key,palette,title:old.title===editions[old.edition][0]?title:old.title,message:old.message===editions[old.edition][1]?message:old.message});sync();};
 for(const action of ['undo','redo'])q('[data-'+action+']').onclick=()=>{request++;decoding=false;session.edits[action]();sync();};
 q('[data-new]').onclick=()=>{if(busy||!discard())return;request++;decoding=false;session=start(createDocument());sync();panel('mots');status('Nouvelle édition en mémoire.');};
 q('[data-photo]').onchange=async e=>{const ticket=++request,file=e.target.files[0];e.target.value='';if(!file)return;decoding=true;update();try{if(images.size>=8)throw Error('Huit photographies sont encore utilisées par l’historique. Ouvrez un autre projet pour libérer les images.');if(file.size>8*1024*1024)throw Error('Maximum de 8 Mo.');StudioModel.validatePhoto(new Uint8Array(await file.arrayBuffer()));const bitmap=await createImageBitmap(file);try{
  if(ticket!==request||closed)return;const scale=Math.min(1,1200/Math.max(bitmap.width,bitmap.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(bitmap.width*scale));c.height=Math.max(1,Math.round(bitmap.height*scale));c.getContext('2d').drawImage(bitmap,0,0,c.width,c.height);
  const key=crypto.randomUUID();images.set(key,c);session.edits.set({...doc(),photo:key});sync();status('Photo locale prête.');
 }finally{bitmap.close();}}catch(err){if(ticket===request&&!closed)status(err.message);}finally{if(ticket===request&&!closed){decoding=false;update();}}};
 q('[data-remove]').onclick=()=>{request++;decoding=false;session.edits.set({...doc(),photo:null});sync();};
 q('[data-png]').onclick=async()=>{const snapshot=doc(),c=document.createElement('canvas');status('Préparation du tirage…');await new Promise(ok=>requestAnimationFrame(ok));render(c,snapshot,images.get(snapshot.photo),Math.max(...formats[snapshot.format]));c.toBlob(blob=>{if(closed)return;if(blob){download(blob,'village-'+snapshot.id+'.png');status('Tirage PNG prêt.');}else status('Export indisponible.');});};
 q('[data-json]').onclick=()=>download(new Blob([JSON.stringify(doc(),null,2)],{type:'application/json'}),'edition-'+doc().id+'.json');
 q('[data-import]').onchange=async e=>{const file=e.target.files[0];e.target.value='';if(!file||busy)return;const ticket=++request;try{if(file.size>96000)throw Error('Projet trop volumineux.');const value=validate(JSON.parse(await file.text()));if(closed||ticket!==request||!discard())return;value.id=crypto.randomUUID();session=start(value);sync();status('Copie importée en mémoire.');}catch(err){if(!closed)status(err.message);}};
 async function list(){if(!db)return;const rows=await db.list();if(closed)return;const box=q('[data-list]');box.replaceChildren();
  for(const row of rows){const line=document.createElement('p'),open=document.createElement('button'),del=document.createElement('button');open.textContent=row.doc.title||'Édition sans titre';del.textContent='Supprimer';del.setAttribute('aria-label','Supprimer '+open.textContent);
   open.onclick=()=>{if(busy||!discard())return;request++;decoding=false;session=start(validate(row.doc),row.revision);sync();panel('mots');};
   del.onclick=async()=>{if(busy||!confirm('Supprimer de cet appareil « '+open.textContent+' » ?'))return;busy=true;try{await db.remove(row.doc,row.revision);if(doc().id===row.id){session.revision=0;session.saved='';update();}await list();status('Projet supprimé.');}catch(err){status(err.message);}finally{busy=false;}};line.append(open,del);box.append(line);}
 }
 q('[data-save]').disabled=true;q('[data-save]').onclick=async()=>{if(busy||!db)return;busy=true;const snapshot=doc();try{session.revision=await db.save(snapshot,session.revision);session.saved=JSON.stringify(snapshot);await list();update();status('Version conservée.');}catch(err){status(err.message);}finally{busy=false;}};
 sync();panel('mots');q('[data-close]').focus();try{const conn=await portfolio();if(closed){conn.close();return;}db=conn;await list();if(!closed)q('[data-save]').disabled=false;}catch{if(!closed)status('Stockage indisponible. Exportez le fichier projet pour reprendre votre édition.');}
}

