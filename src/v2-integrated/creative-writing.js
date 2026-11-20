'use strict';
window.VillageWriting=(()=>{
 const tones={warm:'Chaleureux',poetic:'Poétique',joyful:'Joyeux',funny:'Complice'};
 const occasions={winter:'Noël',newyear:'Nouvel An',birthday:'Anniversaire',thanks:'Remerciement'};
 const relations={friend:'Ami ou amie',family:'Famille',colleague:'Collègue',child:'Enfant',partner:'Partenaire',teacher:'Enseignant ou enseignante'};
 const beginnings={
  winter:['Que cette veillée vous apporte un peu de douceur.','À Noël, je garde une lumière à votre fenêtre.','De chez nous jusqu’à vous, voici un peu de Noël.'],
  newyear:['Que l’année qui vient vous réserve une belle surprise.','Pour les premiers jours de janvier, je vous souhaite du temps à vous.','Que ce nouveau calendrier se remplisse de belles rencontres.'],
  birthday:['Une bougie de plus et tant de chemins à découvrir.','Je vous souhaite un anniversaire entouré des vôtres.','Cette journée porte votre nom. Profitons-en pour la célébrer.'],
  thanks:['Merci pour ce geste qui a compté.','Votre attention m’accompagne encore.','Je voulais vous dire combien votre aide m’a touché.']
 };
 const closings={friend:'À nos prochaines retrouvailles.',family:'Je pense à notre prochaine tablée.',colleague:'Au plaisir de continuer ce chemin ensemble.',partner:'Je garde la plus belle lumière pour nous deux.',teacher:'Merci pour les horizons que vous nous ouvrez.',child:'Garde une place pour le prochain petit miracle.'};
 const tonesText={warm:'Je vous envoie toute mon affection.',poetic:'La neige recueille les pas, la lumière garde les voix.',joyful:'Que les rires franchissent toutes les portes !',funny:'Même les lutins ont laissé une part de biscuit de côté.'};
 const motifs={letter:'Mira a sorti son plus beau papier.',lantern:'Une petite flamme veille sur ce souhait.',snowglobe:'Le village tient au creux de la main.','surprise-box':'Un souhait attend sous le ruban.',constellation:'Les étoiles que nous avons reliées vous sont dédiées.','musical-memory':'Quelques notes prolongent notre promenade.',card:'Une fenêtre du Village accompagne ces mots.'};
 function propose(context,index){
  const {occasion,relation,tone,length,recipient,family,role,choices={},rewards=[]}=context;
  const line=beginnings[occasion]||beginnings.winter;
  const greeting=recipient?(relation==='colleague'?'Bonjour '+recipient+',':'Pour '+recipient+','):'';
  const moment=choices.intention==='sharing'?'Une lumière passe de main en main.':choices.winterMethod==='sparkling'?'Les fenêtres scintillent sur le chemin du retour.':'Le soir descend sur les toits enneigés.';
  const memory=rewards.length?'Je garde de cette visite un souvenir, « '+rewards[index%rewards.length].label+' ».':moment;
  let first=line[index%line.length],extra=motifs[family]||moment;
  if(role==='santa')extra=['À mon établi, j’ai pensé à vous.','Depuis le Village, je vous écris près du feu.'][index%2];
  if(role==='share')first=['Voici le souvenir que j’ai préparé pour vous.','Je vous confie cette petite création.','Ouvrez ce cadeau quand vous aurez un instant.'][index%3];
  if(role==='memory')extra=memory;
  const personal=closings[relation]||closings.friend, mood=tonesText[tone]||tonesText.warm;
  const body=length==='brief'?[first,personal]:length==='long'?[first,extra,mood,memory===extra?personal:memory,personal]:[first,extra,mood,personal];
  const result=[greeting,...new Set(body)].filter(Boolean).join(' ');
  return result.length<=context.limit?result:[greeting,first,mood,personal].filter(Boolean).reduce((v,s)=>(v+' '+s).trim().length<=context.limit?(v+' '+s).trim():v,'');
 }
 function select(label,options,key){const l=document.createElement('label');l.textContent=label;const el=document.createElement('select');el.dataset.writing=key;for(const [v,t] of Object.entries(options))el.add(new Option(t,v));l.append(el);return l}
 function mount(host,field,getContext,defaults={}){
  const panel=document.createElement('details');panel.className='writing-tools';
  panel.innerHTML='<summary></summary><div class="writing-choices"></div><button type="button" data-write="suggest">Proposer une formulation</button><div class="writing-preview" hidden><label>Proposition à personnaliser<textarea rows="3"></textarea></label><button type="button" data-write="apply">Utiliser ce texte</button></div><p class="writing-status" role="status"></p>';
  panel.querySelector('summary').textContent=defaults.label||'Trouver une idée';
  const controls=panel.querySelector('.writing-choices');
  controls.append(select('Occasion',occasions,'occasion'),select('Destinataire',relations,'relation'),select('Ton',tones,'tone'),select('Longueur',{brief:'Quelques mots',normal:'Un paragraphe',long:'Une lettre'},'length'));
  const inputs=Object.fromEntries([...controls.querySelectorAll('select')].map(n=>[n.dataset.writing,n]));
  inputs.length.value=defaults.length||'normal';inputs.tone.value=defaults.tone||'warm';inputs.occasion.value=defaults.occasion||'winter';
  const draft=panel.querySelector('textarea'),limit=field.maxLength>0?field.maxLength:600;
  draft.maxLength=limit;let index=0,original='';
  const status=panel.querySelector('.writing-status');status.textContent='Vos mots restent sur cet appareil.';
  const place=defaults.place||({ 'studio-dialog':'studio','grand-atelier':'atelier','adventure-dialog':'gallery' }[field.closest('dialog')?.id]||'post');
  const enrich=document.createElement('input');enrich.type='checkbox';
  const permission=document.createElement('label');permission.className='writing-permission';
  permission.append(enrich,document.createTextNode(' Autoriser une variante en ligne avec Cloudflare à partir des choix du Village. Les noms, photos et textes personnels restent ici.'));
  if(VillageCreative.forVillage().remoteAvailable()) controls.after(permission);
  let request=null,version=0,edition=null;
  const visual=document.createElement('button');visual.type='button';visual.hidden=true;visual.dataset.write='finish';
  panel.querySelector('.writing-preview').append(visual);
  function cancel(){
    version++;request?.abort();request=null;
  }
  function invalidate(){cancel();edition=null;visual.hidden=true;}
  enrich.onchange=()=>{if(!enrich.checked)cancel();};
  panel.addEventListener('toggle',()=>{if(!panel.open)cancel();});
  field.addEventListener('input',invalidate);draft.addEventListener('input',cancel);
  function finishChoice(value){
    edition=value;visual.hidden=!defaults.finish;
    visual.textContent=defaults.finishLabel?.(value)||'Utiliser cette finition';
  }
  visual.onclick=()=>{if(edition){cancel();defaults.finish?.(edition);}};

  const preview=panel.querySelector('.writing-preview');
  const warm=document.createElement('button');warm.type='button';warm.textContent='Réchauffer mes mots';
  preview.before(warm);
  warm.onclick=()=>{
   invalidate();
   original=field.value;
   if(!original.trim()){status.textContent='Écrivez quelques mots ou demandez une formulation.';return}
   const ending=inputs.relation.value==='colleague'?' Merci d’être là.':' Je pense à vous.';
   if((original+ending).length>limit){status.textContent='Votre texte occupe déjà la place disponible. Vous pouvez le raccourcir dans le champ.';return}
   draft.value=original+ending;preview.hidden=false;status.textContent='Vos mots sont conservés dans cette proposition.';
   const {brief,story}=briefForTurn(index++,{length:'brief',tone:'warm'});
   enrichProposal(brief,story,draft.value,text=>original.trimEnd()+' '+text);
  };
  controls.onchange=()=>{invalidate();preview.hidden=true};
  function briefForTurn(turn,overrides={}){
   const context={...getContext(),...Object.fromEntries(Object.entries(inputs).map(([k,n])=>[k,n.value])),...overrides,limit};
   const story=typeof state==='object'?state:{};
   return {context,story,brief:VillageBrief.build({...context,place},story,turn)};
  }
  panel.querySelector('[data-write=suggest]').onclick=()=>{
   invalidate();
   original=field.value;
   const turn=index++,{context,story,brief}=briefForTurn(turn);
   const first=propose(context,turn);draft.value=first;preview.hidden=false;
   const pick=(turn+brief.progress)%3;
   finishChoice({layout:VillageBrief.layouts[pick],ribbon:VillageBrief.ribbons[pick]});
   status.textContent='Relisez ou modifiez cette proposition.';
   enrichProposal(brief,story,first,text=>text);
  };
  function enrichProposal(brief,story,first,compose){
   if(!enrich.checked)return;
   const controller=new AbortController(),ticket=version;request=controller;
   const dialog=field.closest('dialog');
   dialog?.addEventListener('close',cancel,{once:true,signal:controller.signal});
   const categories=VillageCreativeModel.context(story,{tone:brief.tone},{occasion:brief.occasion});
   VillageCreative.forVillage().prepare(categories,{brief,consent:true,signal:controller.signal}).then(result=>{
     if(ticket!==version||!panel.isConnected||!panel.open||(dialog&&!dialog.open)||draft.value!==first||field.value!==original||!result.edition)return;
     const text=compose(result.edition.message);
     if(text.length<=limit)draft.value=text;
     finishChoice(result.edition);
   }).catch(()=>{}).finally(()=>{dialog?.removeEventListener('close',cancel);if(request===controller)request=null;});
  }
  panel.querySelector('[data-write=apply]').onclick=()=>{
   cancel();if(field.value!==original){preview.hidden=true;status.textContent='Votre texte a changé. Demandez une nouvelle proposition.';return}
   field.value=draft.value;field.dispatchEvent(new Event('input',{bubbles:true}));preview.hidden=true;status.textContent='Texte appliqué. Vous pouvez poursuivre l’écriture.';field.focus();
  };
  host.append(panel);return panel;
 }
 return {mount,propose};
})();
