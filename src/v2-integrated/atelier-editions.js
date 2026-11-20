'use strict';
window.WorkshopEditions = (() => {
  const material='v2-integrated/assets/atelier-vivant/';
  function style() {
    if(document.querySelector('#atelier-editions-style'))return;
    const link=document.createElement('link');
    link.id='atelier-editions-style';link.rel='stylesheet';link.href='v2-integrated/atelier-editions.css';
    document.head.append(link);
  }
  function stage(picture,canvas){
    const scene=document.createElement('div'), surface=document.createElement('div');
    scene.className='bench-stage';surface.className='bench-print';
    scene.append(picture,surface);surface.append(canvas);
    return scene;
  }
  const nouns={card:'La carte',letter:'La lettre scellée',lantern:'La lanterne',snowglobe:'La boule à neige','surprise-box':'Le coffret',constellation:'La carte du ciel','musical-memory':'La partition'};
  function workshop(dialog,draft){
    style();
    const preview=dialog.querySelector('.atelier-preview'), canvas=preview.querySelector('canvas');
    const picture=dialog.querySelector('.atelier-room');
    picture.querySelector('source').media='(max-width: 640px)';
    const scene=stage(picture,canvas), below=document.createElement('div'), words=dialog.querySelector('.atelier-companion');
    if(['lantern','snowglobe','surprise-box'].includes(draft.family)){
      const ticket=document.createElement('span');ticket.className='bench-ticket';
      ticket.setAttribute('aria-hidden','true');ticket.textContent=nouns[draft.family];
      scene.querySelector('.bench-print').append(ticket);
    }
    const actions=document.createElement('div');
    below.className='bench-caption';actions.className='bench-gestures';
    actions.append(preview.querySelector('.inspect-object'),preview.querySelector('details'));
    below.append(words,actions);preview.prepend(scene,below);
    const tools=preview.querySelector('.bench-tools');
    if(tools.children.length&&tools.querySelector('.material-swatch'))dialog.querySelector('#atelier-options').after(tools);
    else if(tools.children.length){
      const shortcuts=document.createElement('details');shortcuts.className='bench-shortcuts';
      shortcuts.innerHTML='<summary>Choisir une matière directement</summary>';
      dialog.querySelector('#atelier-options').append(shortcuts);shortcuts.append(tools);
    }
    else tools.remove();
    if(draft.family==='lantern'){
      const lamp=document.createElement('img');lamp.src=material+'lantern.webp';lamp.className='bench-lantern';lamp.alt='';
      lamp.onload=()=>scene.classList.add('has-lantern');
      scene.append(lamp);
    }
    dialog.querySelector('#atelier-inspect').textContent='Examiner · '+nouns[draft.family];
  }
  function studio(dialog,getDraft){
    style();
    if(dialog.querySelector('.bench-stage'))return;
    const preview=dialog.querySelector('.studio-preview'), canvas=preview.querySelector('canvas');
    const picture=document.createElement('picture');
    picture.innerHTML='<source media="(max-width:640px)" srcset="'+material+'portrait.avif"><img src="'+material+'bench.avif" alt="Le Père Noël près de la table de papeterie">';
    const scene=stage(picture,canvas);
    preview.prepend(scene);
    const layout=dialog.querySelector('.studio-layout'), editor=layout.querySelector('section[aria-label="Éditer ma carte"]');
    layout.prepend(preview.closest('.studio-preview-wrap'));
    const creative=dialog.querySelector('.creative-workshop');
    if(creative)editor.append(creative);
    const button=document.createElement('button');button.id='studio-examiner';button.textContent='Examiner la carte et sa papeterie';
    button.onclick=()=>openProof(button,canvas,dialog.querySelector('#studio-copy-text').textContent,getDraft());
    preview.after(button);
    const p=dialog.querySelector('#studio-preview-jump');
    p.onclick=()=>{button.scrollIntoView({block:'center'});button.focus({preventScroll:true})};
    if(creative){
      const suggest=document.createElement('button');suggest.textContent='Trouver une idée';
      suggest.onclick=()=>creative.querySelector('#creative-request').focus();
      p.after(suggest);
    }
  }
  let proof, origin, personal, selected, generation=0, sheet;
  function createProof(){
    proof=document.querySelector('#gift-inspect');
    proof.innerHTML='<header><button id="proof-close">← Retour</button><h2>La table de lecture</h2></header><nav aria-label="Présentation de la création"><button id="proof-object" data-view="object">Création</button><button id="proof-reading" data-view="reading">Lire les mots</button><button id="proof-stationery" data-view="stationery">Petite papeterie</button></nav><div class="proof-content"><canvas class="proof-original" role="img" aria-label="Création telle qu’elle sera exportée"></canvas><article class="proof-letter" hidden><h3>Les mots du cadeau</h3><p></p></article><section class="proof-paper" hidden><div><label for="paper-kind">Pièce à glisser dans le cadeau</label><select id="paper-kind"></select><button id="paper-download" disabled>Télécharger cette pièce en PNG</button><p role="status" id="paper-feedback"></p></div><figure></figure></section></div>';
    for(const [id,paper] of Object.entries(WorkshopPaper.editions))proof.querySelector('select').add(new Option(paper.name,id));
    proof.querySelector('#proof-close').onclick=()=>proof.close();
    proof.addEventListener('close',()=>{if(proof.open)return;generation++;sheet=null;personal=null;proof.querySelector('.proof-letter p').textContent='';proof.querySelector('figure').replaceChildren();proof.querySelector('.proof-original').width=1;if(origin?.isConnected)origin.focus({preventScroll:true});origin=null});
    proof.querySelector('nav').addEventListener('click',e=>{if(e.target.dataset.view)view(e.target.dataset.view)});
    proof.querySelector('select').onchange=renderPaper;
    proof.querySelector('#paper-download').onclick=downloadPaper;
  }
  function view(name){
    selected=name;generation++;
    for(const button of proof.querySelectorAll('[data-view]'))button.setAttribute('aria-pressed',String(button.dataset.view===name));
    proof.querySelector('.proof-original').hidden=name!=='object';
    proof.querySelector('.proof-letter').hidden=name!=='reading';
    proof.querySelector('.proof-paper').hidden=name!=='stationery';
    if(name==='stationery')renderPaper();
  }
  async function renderPaper(){
    const ticket=++generation, kind=proof.querySelector('select').value;
    const button=proof.querySelector('#paper-download'), feedback=proof.querySelector('#paper-feedback');
    sheet=null;button.disabled=true;feedback.textContent='';proof.querySelector('figure').replaceChildren();
    try{
      const canvas=await WorkshopPaper.draw(kind,personal);
      if(ticket!==generation||!proof.open)return;
      canvas.setAttribute('role','img');canvas.setAttribute('aria-label',[WorkshopPaper.editions[kind].name,personal.recipient,personal.signature].filter(Boolean).join(' · '));
      proof.querySelector('figure').replaceChildren(canvas);sheet=canvas;button.disabled=false;
    }catch{if(ticket===generation)feedback.textContent='Cette pièce est indisponible. Vous pouvez revenir à votre création.'}
  }
  function downloadPaper(){
    if(!sheet||selected!=='stationery')return;
    const kind=proof.querySelector('select').value,ticket=generation;
    sheet.toBlob(blob=>{
      if(ticket!==generation||!proof.open)return;
      const feedback=proof.querySelector('#paper-feedback');
      if(!blob){feedback.textContent='Le PNG est indisponible dans ce navigateur.';return}
      const url=URL.createObjectURL(blob), anchor=document.createElement('a');
      anchor.href=url;anchor.download='village-'+kind+'.png';anchor.click();
      setTimeout(()=>URL.revokeObjectURL(url),3000);
      feedback.textContent='Votre pièce de papeterie est prête.';
    },'image/png');
  }
  function openProof(trigger,canvas,summary,draft){
    if(!proof)createProof();
    origin=trigger;personal={recipient:draft.recipient,signature:draft.signature};
    const copy=proof.querySelector('.proof-original');copy.width=canvas.width;copy.height=canvas.height;
    copy.getContext('2d').drawImage(canvas,0,0);
    proof.querySelector('.proof-letter p').textContent=summary;
    proof.querySelector('select').value='signet';view('object');proof.showModal();
    proof.querySelector('#proof-close').focus({preventScroll:true});
  }
  return {style,workshop,studio,openProof};
})();
