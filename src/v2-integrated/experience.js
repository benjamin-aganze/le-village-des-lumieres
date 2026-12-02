'use strict';
(() => {
 const $=s=>document.querySelector(s),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const legacy={wishes:openWishes,snow:openSnow,gifts:openGifts,tree:openFinale,santa:openSanta};
 const frame=$('#scene-frame');
 $('.hero .eyebrow').textContent='UNE NUIT À RALLUMER · ÉDITION 2026';

 const roomNames={wishes:'post',snow:'workshop',gifts:'chalet',santa:'santa',tree:'village'};
 function roomPicture(key,cls='room-photo') {const name=roomNames[key]||'village';return `<picture class="${cls}"><source media="(max-width:900px)" srcset="v2-integrated/assets/${name}-mobile.avif"><img src="v2-integrated/assets/${name}-desktop.avif" width="1672" height="941" alt="${{wishes:'Le comptoir de Mira, dans la Poste du village',snow:'L’établi sous la verrière de l’Atelier',gifts:'La table de cadeaux du Chalet',santa:'Le Père Noël auprès de la cheminée du Chalet',tree:'La place et le Grand Sapin'}[key]}" decoding="async"></picture>`;}
 const names={wishes:'La Poste',snow:'L’Atelier',gifts:'Les Cadeaux',tree:'Le Sapin'};
 const placeMarks={
  wishes:'M3 6h18v12H3z M3 6l9 7 9-7',
  snow:'M12 2v20 M3.3 7l17.4 10 M3.3 17L20.7 7 M9 4l3 3 3-3 M9 20l3-3 3 3',
  gifts:'M3 9h18v4H3z M5 13v8h14v-8 M12 9v12 M12 9C2 9 7 0 12 9c5-9 10 0 0 0',
  tree:'M12 2l-5 7h3l-5 6h4l-4 4h14l-4-4h4l-5-6h3z M12 19v3'
 };
 document.querySelectorAll('[data-chapter]').forEach(b=>{
  const key=b.dataset.chapter;
  b.innerHTML=`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${placeMarks[key]}"/></svg><span>${names[key]}</span>`;
 });
 document.querySelectorAll('[data-scene-action]').forEach((b,i)=>b.textContent=i<3?'0'+(i+1):'✦');
 const tools=document.createElement('section');tools.className='recovery-settings';tools.setAttribute('aria-label','Ambiance et accessibilité');
 tools.innerHTML='<details><summary>Régler l’ambiance</summary><div class="setting-row" id="setting-row"></div></details><details class="classic"><summary>Retrouver les jeux classiques</summary><p>Les jeux d’origine restent disponibles en complément. Ta progression est conservée.</p><div id="classic-actions"></div></details><p class="credits">Photographies synthétiques originales du projet · <a href="v2-integrated/credits.html">Crédits et droits</a></p>';
 $('.village-section').after(tools);$('#setting-row').append($('.world-controls'),$('.camera-disclosure'),$('.volume-label'));
 const fxLabel=document.createElement('label');fxLabel.innerHTML='Mouvements <select id="fx-mode"><option value="auto">Suivre mon appareil</option><option value="full">Mouvements complets</option><option value="reduced">Réduire les effets</option><option value="off">Sans animation</option></select>';$('#setting-row').append(fxLabel);
 const pauseAmbience=document.createElement('button');pauseAmbience.id='ambience-pause';pauseAmbience.className='recovery-secondary';pauseAmbience.textContent='Mettre l’ambiance en pause';pauseAmbience.onclick=()=>{const paused=!RecoveryFX.stats().paused;RecoveryFX.pause(paused);document.documentElement.dataset.ambiencePaused=String(paused);pauseAmbience.textContent=paused?'Reprendre l’ambiance':'Mettre l’ambiance en pause';};$('#setting-row').append(pauseAmbience);
 const motionNote=document.createElement('p');motionNote.id='motion-note';motionNote.textContent=reduced.matches?'Votre appareil demande des mouvements réduits. La scène reste jouable ; vous pouvez choisir les mouvements complets.':'Les mouvements suivent votre appareil. Ils restent facultatifs.';$('#setting-row').append(motionNote);
 $('#fx-mode').onchange=e=>{RecoveryFX.setMode(e.target.value);document.documentElement.dataset.effects=e.target.value;if(!motion()){$('.hero-copy').getAnimations().forEach(a=>a.cancel());if(window.gsap){transition?.progress(1);gsap.globalTimeline.getChildren().forEach(t=>{t.progress(1);t.kill();});gsap.set(curtain,{visibility:'hidden'});}motionInstalled=false;}else startMotion();};
 for(const key of ['wishes','snow','gifts','tree']){const b=document.createElement('button');b.textContent=key==='tree'?'Finale et carte classique PNG':names[key];b.type='button';b.onclick=()=>legacy[key](key==='snow');$('#classic-actions').append(b);}
 const manifesto=document.createElement('section');manifesto.className='chapter-index';manifesto.innerHTML='<div class="index-heading"><span>LE CHEMIN DES LUMIÈRES</span><h2>Trois maisons.<br><em>Un cadeau à offrir.</em></h2><p>Poussez la porte de la Poste. Mira garde toujours une enveloppe pour les mots qui cherchent leur chemin.</p></div><div class="chapter-cards"></div>';
 if('IntersectionObserver' in window){
  manifesto.dataset.awaitPhotos='true';
  const observer=new IntersectionObserver(entries=>{
   if(entries.some(entry=>entry.isIntersecting)){delete manifesto.dataset.awaitPhotos;observer.disconnect();}
  },{rootMargin:'64px'});
  observer.observe(manifesto.querySelector('.chapter-cards'));
 }
 tools.before(manifesto);
 const destinationCards = [
  ['wishes', 'Poste de Mira', 'Le chemin du souhait'],
  ['snow', 'Atelier des flocons', 'Accorder l’hiver'],
  ['gifts', 'Chalet des cadeaux', 'Assembler ce que l’on transmet']
 ];
 destinationCards.forEach(([key, title, description], index) => {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'chapter-card';
  card.dataset.recoveryChapter = key;
  card.innerHTML = `<span class="card-art" aria-hidden="true"></span>
   <span class="chapter-no">Chapitre 0${index + 1}</span>
   <span class="card-title">${title}</span>
   <span class="card-description">${description}</span>
   <span class="card-arrow"></span>`;
  card.onclick = () => open(key, card);
  $('.chapter-cards').append(card);
 });
 const curtain=document.createElement('div');curtain.className='recovery-curtain';curtain.setAttribute('aria-hidden','true');curtain.innerHTML='<span></span><span></span>';document.body.append(curtain);
 const skipTravel=document.createElement('button');skipTravel.id='travel-skip';skipTravel.textContent='Passer l’approche';skipTravel.hidden=true;document.body.append(skipTravel);
 const dialog=document.createElement('dialog');dialog.id='recovery-stage';dialog.className='recovery-stage';dialog.setAttribute('aria-labelledby','stage-title');
 dialog.innerHTML='<div class="stage-toolbar"><a href="#" id="stage-back">← La place du village</a><span id="stage-chapter">01 / 03</span><button id="stage-skip" hidden>Passer la révélation</button><button id="stage-close" aria-label="Fermer la scène">×</button></div><div id="stage-content"></div>';document.body.append(dialog);
 const eventPanel=document.createElement('section');eventPanel.className='event-panel';eventPanel.hidden=true;eventPanel.innerHTML='<span class="event-date"></span><h2 id="event-title"></h2><p id="event-copy" role="status"></p><div class="event-actions"><button id="event-close" hidden>Fermer la fête</button><button id="event-sound" hidden>Activer le son de la fête</button><button id="event-pause">Mettre les effets en pause</button><button id="event-off">Sans animation</button><button id="replay-christmas" hidden>Revoir Noël</button><button id="replay-newyear" hidden>Revoir le Réveillon</button></div>';$('.village-section').after(eventPanel);
 const closeShow=$('#event-close'),soundShow=$('#event-sound');
 frame.append(soundShow);
 Object.assign(soundShow.style,{position:'absolute',right:'12px',top:'12px',zIndex:'8',minHeight:'44px',padding:'8px 14px',border:'1px solid #bba67c',borderRadius:'6px',background:'#202925',color:'#fff5dc',fontSize:'14px'});
 closeShow.onclick=()=>RecoveryCalendar.stop();soundShow.onclick=()=>VillageAudio.enableCelebration();
 function showControls(){const active=!!RecoveryCalendar.stats().current;closeShow.hidden=!active;soundShow.hidden=!active||!VillageAudio.offerCelebrationSound();}
 document.addEventListener('recovery:celebration',showControls);document.addEventListener('recovery:calendar',showControls);
 $('#event-pause').onclick=()=>{const paused=!RecoveryFX.stats().paused;RecoveryFX.pause(paused);document.documentElement.dataset.ambiencePaused=String(paused);$('#event-pause').textContent=paused?'Reprendre les effets':'Mettre les effets en pause';};$('#event-off').onclick=()=>{RecoveryFX.setMode('off');document.documentElement.dataset.effects='off';$('#fx-mode').value='off';};
 for(const key of ['christmas','newyear'])$('#replay-'+key).onclick=()=>RecoveryCalendar.replay(key);
 document.addEventListener('recovery:celebration',e=>{eventPanel.hidden=false;$('#event-title').textContent=e.detail.name==='christmas'?'Joyeux Noël.':'Bienvenue, 2027.';$('#event-copy').textContent=VillageStory.craftSummary(state).message;});
 document.addEventListener('recovery:calendar',()=>{let reached=false;for(const key of ['christmas','newyear']){const available=RecoveryCalendar.eligible(key)&&RecoveryCalendar.seen(key);$('#replay-'+key).hidden=!available;reached||=available;}eventPanel.hidden=!RecoveryCalendar.stats().current&&!reached;});
 let active=null,origin=null,transition=null,transitionResolve=null,finaleTimer=0,dragPart=null,selectedPart=0,hints=0,motionInstalled=false,navigationId=0;
 const metrics={transitions:[],games:{wishes:0,snow:0,gifts:0},routes:[],finales:0};
 function animateTitle(){
  const title=$('#hero-title'),complete=state.chapters.tree;document.documentElement.dataset.recoveryComplete=String(complete);title.innerHTML=complete?'<span><b>Cette nuit</b></span><span><em>vous ressemble.</em></span>':'<span><b>La nuit des</b></span><span><em>Lumières.</em></span>';
  $('#hero-description').textContent=complete?'Un souhait, une lumière, un cadeau. Retrouvez ce que vous avez créé.':'Dessinez un souhait. Accordez l’hiver. Offrez une lumière qui ne ressemble qu’à vous.';
  $('#hero-action').textContent=complete?'Retrouver ma lumière':'Commencer la traversée';
 }
 function refresh(){animateTitle();document.documentElement.dataset.intention=state.choices.intention||'comfort';document.querySelectorAll('[data-recovery-chapter]').forEach(card => {
  const key = card.dataset.recoveryChapter;
  const done = state.chapters[key];
  card.classList.toggle('chapter-done', done);
  const action = card.querySelector('.card-arrow');
  if (action) action.textContent = done ? 'Revisiter' : VillageState.canEnter(key, state) ? 'Entrer' : 'Voir le prérequis';
 });}
 document.addEventListener('village:view',refresh);refresh();
 function motion(){return (!reduced.matches||$('#fx-mode').value==='full')&&!['reduced','off'].includes($('#fx-mode').value)&&document.documentElement.dataset.ambiencePaused!=='true';}
 let stageEngine;
 function prepareStageMotion(){
  if(!motion()||window.gsap)return;
  if(!stageEngine)stageEngine=new Promise(resolve=>{
   const script=document.createElement('script');
   script.src='v2-integrated/vendor/gsap.min.js';
   script.onload=resolve;
   script.onerror=()=>{script.remove();stageEngine=null;resolve();};
   document.head.append(script);
  });
  return stageEngine;
 }
 async function revealScene(callback){
  if(motion()&&!window.gsap)await prepareStageMotion();
  if(!window.gsap||!motion()){callback();return;}
  transition?.kill();transitionResolve?.();const start=performance.now(),record={kind:'curtain-split',started:start,duration:600};metrics.transitions.push(record);
  await new Promise(resolve=>{transitionResolve=resolve;transition=gsap.timeline({onComplete:()=>{transitionResolve=null;resolve();}});transition.set(curtain,{visibility:'visible'}).fromTo(curtain.children,{scaleY:0},{scaleY:1,duration:.27,stagger:.03,ease:'power3.inOut'}).call(callback).to(curtain.children,{scaleY:0,duration:.27,stagger:.03,ease:'power3.inOut',transformOrigin:'top'},'>').set(curtain,{visibility:'hidden'});});record.completed=performance.now();
 }
 async function open(key,trigger=document.activeElement){
  if(key==='tree')return finale(trigger);
  if(!VillageState.canEnter(key,state)){locked(key,trigger);return;}
  prepareStageMotion();const request=++navigationId;origin=trigger;active=key;hints=0;VillageAudio.setRoom(key);skipTravel.hidden=!motion();skipTravel.onclick=()=>VillageScene.focusPlace(key,{close:true,instant:true});await VillageScene.focusPlace(key,{close:true});if(request!==navigationId)return;skipTravel.hidden=true;await revealScene(()=>{if(request!==navigationId)return;renderStage(key);if(!dialog.open)dialog.showModal();$('#stage-title').focus({preventScroll:true});});
  metrics.games[key]++;
 }
 function close(){
  navigationId++;const completed=active;clearTimeout(finaleTimer);transition?.kill();transitionResolve?.();transitionResolve=null;window.gsap?.set(curtain,{visibility:'hidden'});dialog.close();active=null;RecoveryFX.setEvent(null);if(state.chapters[completed])RecoveryFX.sendLight(completed);VillageAudio.setRoom('wishes');$('#stage-skip').hidden=true;VillageScene.focusPlace(innerWidth<=900?'wishes':'overview');if(origin?.isConnected)origin.focus({preventScroll:true});else $('#hero-action').focus({preventScroll:true});
 }
 $('#stage-close').onclick=close;$('#stage-back').onclick=e=>{e.preventDefault();close();};dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
 function scaffold(key,no,title,description,art){
  $('#stage-chapter').textContent=`${no} / 03 · ${names[key]||'L’atelier du Père Noël'}`;
  $('#stage-content').innerHTML=`<div class="mission-composition ${key}"><div class="room-frame"><div class="object-stage"><div class="stage-grain"></div><div class="stage-object" id="interactive-art">${art}</div><span class="object-caption">${{wishes:'SCEAU INTERACTIF · REPRÉSENTATION SIMPLIFIÉE',snow:'OPTIQUE INTERACTIVE · REPRÉSENTATION SIMPLIFIÉE',gifts:'VOTRE OBJET INTERACTIF · PIÈCE PAR PIÈCE'}[key]||''}</span></div></div><section class="mission-copy"><span class="mission-eyebrow">${{wishes:'MIRA · LA POSTIÈRE',snow:'ÉLOI · L’ARTISAN',gifts:'ALBA · LA GARDIENNE'}[key]||''}</span><h1 id="stage-title" tabindex="-1">${title}</h1><p class="mission-description">${description}</p><div id="mission-controls"></div><p id="puzzle-status" class="puzzle-status" role="status"></p><div id="mission-outcome"></div></section></div>`;
  if(window.gsap&&motion())gsap.fromTo(dialog.querySelectorAll('.mission-copy>*'),{y:30,opacity:0},{y:0,opacity:1,stagger:.09,duration:.75,ease:'power3.out'});
 }
 function choices(name,values,selected,handler){
  const group=document.createElement('div');group.className='choice-row';group.setAttribute('role','group');group.setAttribute('aria-label',name);
  for(const [value,label] of values){const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.choice=value;b.setAttribute('aria-pressed',String(selected===value));b.onclick=()=>{handler(value);group.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));};group.append(b);}return group;
 }
 function persist(){saveState();updateView();}
 function locked(key,trigger){origin=trigger;active='locked';$('#stage-chapter').textContent=names[key];$('#stage-content').innerHTML='<section class="locked-composition"><span>CHAQUE FENÊTRE A SON HISTOIRE</span><h1 id="stage-title" tabindex="-1">Une lumière<br><em>ouvre la suivante.</em></h1><p>'+escapeHtml(model.getHero(state).description)+'</p><button class="recovery-primary" id="locked-next">Rejoindre le prochain lieu</button></section>';dialog.showModal();$('#stage-title').focus();$('#locked-next').onclick=()=>{dialog.close();open(model.getHero(state).next,origin);};}
 function status(text){$('#puzzle-status').textContent=text;}
 function replaceArt(markup){
  const host=$('#interactive-art'),old=[...host.querySelectorAll('[data-ring] circle:last-child')].map(n=>({cx:n.getAttribute('cx'),cy:n.getAttribute('cy')})),oldMirrors=[...host.querySelectorAll('path[data-mirror]')].map(n=>n.getAttribute('transform'));
  host.innerHTML=markup;
  if(window.gsap&&motion()){
   host.querySelectorAll('[data-ring] circle:last-child').forEach((n,i)=>{if(old[i])gsap.from(n,{attr:old[i],duration:.4,ease:'power2.out'});});
   host.querySelectorAll('path[data-mirror]').forEach((n,i)=>{if(oldMirrors[i])gsap.from(n,{attr:{transform:oldMirrors[i]},duration:.4,ease:'power2.out'});});
  }
 }
 function outcome(key){
  window.VillageAdventure?.chapterWon(key);
  VillageAudio.effect('complete');const f=VillageStory.craftSummary(state);$('#mission-outcome').innerHTML=`<div class="mission-result"><span class="result-line"></span><p>${escapeHtml(key==='wishes'?'La fenêtre de Mira s’éclaire. Votre intention guidera le faisceau de l’Atelier.':key==='snow'?f.winter+' Les matières du cadeau en garderont la trace.':f.name+' · '+f.material+' · '+f.ribbon)}</p><button class="recovery-primary" id="next-chapter">${key==='wishes'?'Entrer à l’Atelier':key==='snow'?'Retrouver Alba':'Porter mes éclats au Sapin'}</button><button class="recovery-text" id="return-world">Voir la lumière sur la place</button></div>`;
  $('#next-chapter').onclick=()=>{RecoveryFX.sendLight(key);dialog.close();active=null;open(key==='wishes'?'snow':key==='snow'?'gifts':'tree',origin);};$('#return-world').onclick=close;
  if(window.gsap&&motion())gsap.fromTo($('.mission-result'),{y:20,opacity:0},{y:0,opacity:1,duration:.8});
 }
 function sealTarget(){return {comfort:[1,3,5],wonder:[2,4,0],sharing:[4,1,3]}[state.choices.intention||'comfort'];}
 function sealSVG(values,completed){
  const coords=values.map((n,i)=>{const a=(n*60-90)*Math.PI/180,r=72+i*52;return [300+Math.cos(a)*r,280+Math.sin(a)*r];});
  return `<svg viewBox="0 0 600 560" aria-label="Trois repères mobiles autour d’un sceau" role="img"><defs><radialGradient id="seal-metal"><stop stop-color="#8f6c3d"/><stop offset="1" stop-color="#30271f"/></radialGradient><filter id="seal-shadow"><feDropShadow dx="0" dy="12" stdDeviation="14" flood-opacity=".65"/></filter></defs><circle cx="300" cy="280" r="217" fill="url(#seal-metal)" filter="url(#seal-shadow)"/><circle cx="300" cy="280" r="208" fill="#1a2023" stroke="#b39564" stroke-width="3"/>${[72,124,176].map((r,i)=>`<g data-ring="${i}" class="seal-ring"><circle cx="300" cy="280" r="${r}" fill="none" stroke="#9b8159" stroke-width="${i===2?3:1.4}"/>${Array.from({length:12},(_,j)=>{const a=j*Math.PI/6;return `<path d="M${300+Math.cos(a)*(r-7)} ${280+Math.sin(a)*(r-7)}L${300+Math.cos(a)*(r+7)} ${280+Math.sin(a)*(r+7)}" stroke="#bfa27c" opacity=".45"/>`;}).join('')}<circle cx="${coords[i][0]}" cy="${coords[i][1]}" r="12" fill="${completed?'#ffdea3':'#982e42'}" stroke="#e9c588" stroke-width="3"/></g>`).join('')}<path class="seal-line" d="M${coords.map(x=>x.join(' ')).join(' L')} Z" fill="${completed?'#e6b66a22':'none'}" stroke="${completed?'#ffe1a2':'#a83f51'}" stroke-width="2"/><circle cx="300" cy="280" r="33" fill="#8d273d" stroke="#d1a774" stroke-width="3"/><path d="m300 258 5 16 17 6-17 5-5 17-5-17-17-5 17-6Z" fill="#ead5a9"/></svg>`.replaceAll('seal-metal','seal-metal-'+(sealSVG.serial=(sealSVG.serial||0)+1)).replaceAll('seal-shadow','seal-shadow-'+sealSVG.serial);
 }
 function renderStage(key){if(key==='wishes')renderWish();if(key==='snow')renderWinter();if(key==='gifts')renderGift();}
 function renderWish(){
  if(!state.choices.intention)VillageState.choose('wishes',state,'comfort');
  scaffold('wishes','01','Les mots trouvent<br><em>leur chemin.</em>','Mira vous confie trois anneaux. Orientez leurs repères sur le sceau correspondant à votre intention, puis laissez votre souhait traverser la fenêtre. Les commandes accompagnent les repères posés sur la lettre.',sealSVG(state.recovery.seal,false));
  const controls=$('#mission-controls');controls.append(choices('Votre intention',[['comfort','Réconforter'],['wonder','Émerveiller'],['sharing','Partager']],state.choices.intention,value=>{VillageState.choose('wishes',state,value);persist();paint();}));
  const instruction=document.createElement('p');instruction.className='puzzle-instruction';instruction.id='seal-target';controls.append(instruction);
  const rotators=document.createElement('div');rotators.className='rotator-row';rotators.innerHTML=[0,1,2].map(i=>`<div><span>Anneau ${i+1}</span><button data-seal-turn="${i}" data-step="-1" aria-label="Anneau ${i+1} : tourner à gauche">↶</button><output id="seal-value-${i}"></output><button data-seal-turn="${i}" data-step="1" aria-label="Anneau ${i+1} : tourner à droite">↷</button></div>`).join('');controls.append(rotators);
  const label=document.createElement('label');label.className='wish-label';label.textContent='Votre souhait · privé et modifiable';const input=document.createElement('textarea');input.id='recovery-wish';input.maxLength=160;input.rows=2;input.value=state.choices.wishText;input.placeholder='J’aimerais que…';label.append(input);controls.append(label);VillageWriting.mount(controls,input,()=>({choices:state.choices,family:'letter',role:'wish'}),{length:'brief',label:'Une idée pour mon souhait'});
  const seal=document.createElement('button');seal.className='recovery-primary';seal.id='seal-commit';seal.textContent='Sceller et confier mon souhait';controls.append(seal);
  function paint(){const target=sealTarget(),solved=state.recovery.seal.every((x,i)=>x===target[i]);replaceArt(sealSVG(state.recovery.seal,solved));$('#seal-target').textContent=`Repères à rejoindre : ${target.map(n=>(n+1)+'e étoile').join(' · ')}. Touchez les repères de la lettre ou utilisez les commandes de rotation.`;state.recovery.seal.forEach((n,i)=>$('#seal-value-'+i).textContent=(n+1)+'/6');seal.disabled=!solved||!input.value.trim();status(solved?'Le sceau est aligné. Votre souhait peut rejoindre Mira.':'Chaque anneau porte six repères. Le trait lumineux répond à vos gestes.');}
  controls.querySelectorAll('[data-seal-turn]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.sealTurn),v=state.recovery.seal.slice();v[i]=(v[i]+Number(b.dataset.step)+6)%6;VillageState.craft(state,'seal',v);VillageAudio.effect('rotate');persist();paint();});
  $('#interactive-art').onpointerdown=e=>{const ring=e.target.closest('[data-ring]');if(!ring)return;const i=Number(ring.dataset.ring),art=$('#interactive-art'),r=art.getBoundingClientRect();art.setPointerCapture(e.pointerId);art.onpointerup=up=>{const a=Math.atan2(up.clientY-(r.y+r.height/2),up.clientX-(r.x+r.width/2)),v=state.recovery.seal.slice();v[i]=((Math.round((a*180/Math.PI+90)/60)%6)+6)%6;VillageState.craft(state,'seal',v);persist();paint();art.onpointerup=null;};};
  input.oninput=()=>{VillageState.setWish(state,input.value);saveState();paint();};seal.onclick=()=>{if(seal.disabled)return;VillageState.completeChapter('wishes',state,{wishText:input.value,intention:state.choices.intention});persist();if(window.gsap&&motion())gsap.fromTo('.seal-line',{strokeDasharray:1000,strokeDashoffset:1000},{strokeDashoffset:0,duration:1.2});outcome('wishes');};paint();
 }
 function winterPoints(){return state.choices.intention==='wonder'?[[55,180],[190,180],[190,360],[490,360],[490,160]]:[[55,300],[190,300],[190,150],[490,150],[490,340]];}
 function facetSVG(angles){
  const points=winterPoints(),[emitter,...nodes]=points,lines=[emitter,points[1]],required=state.choices.intention==='wonder'?[1,1,3]:[3,3,1];let prefix=0;
  for(let i=0;i<3;i++){if(angles[i]===required[i]){lines.push(points[i+2]);prefix++;}else{const from=points[i],at=points[i+1],dx=Math.sign(at[0]-from[0]),dy=Math.sign(at[1]-from[1]),a=angles[i]*Math.PI/4,ux=Math.cos(a),uy=Math.sin(a),dot=ux*dx+uy*dy;lines.push([at[0]+(2*dot*ux-dx)*380,at[1]+(2*dot*uy-dy)*380]);break;}}
  return {solved:prefix===3,prefix,required,svg:`<svg viewBox="0 0 600 560" role="img" aria-label="Faisceau réfléchi par trois facettes orientables"><defs><pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="#d5bd8a" stroke-opacity=".09"/></pattern><linearGradient id="facet"><stop stop-color="#e8e9df"/><stop offset=".5" stop-color="#738991"/><stop offset=".6" stop-color="#f6f5e8"/><stop offset="1" stop-color="#577079"/></linearGradient></defs><rect x="20" y="50" width="560" height="460" rx="20" fill="#10212a" stroke="#a58a5d" stroke-width="2"/><rect x="20" y="50" width="560" height="460" rx="20" fill="url(#grid)"/>${points.slice(1,4).map(([x,y],i)=>`<g transform="translate(${x} ${y})"><circle r="40" fill="#152c36" stroke="#9c8051"/><path data-mirror="${i}" d="M-37 0H37" stroke="#b8c8cc" stroke-width="12" transform="rotate(${angles[i]*45})"/><circle r="7" fill="#c49d66"/><text x="-5" y="65" fill="#f2dfb6" font-size="18">${i+1}</text></g>`).join('')}<circle cx="${emitter[0]}" cy="${emitter[1]}" r="13" fill="#f1ce8a"/><circle cx="${nodes[3][0]}" cy="${nodes[3][1]}" r="29" fill="${prefix===3?'#e7cd91':'#132e3b'}" stroke="#bba171"/><path class="beam-glow" d="M${lines.map(x=>x.join(' ')).join(' L')}" fill="none" stroke="${state.choices.winterMethod==='sparkling'?'#cae6ec':'#f8d796'}" stroke-width="7" opacity=".16"/><path d="M${lines.map(x=>x.join(' ')).join(' L')}" fill="none" stroke="${state.choices.winterMethod==='sparkling'?'#cae6ec':'#f8d796'}" stroke-width="2"/></svg>`};
 }
 function renderWinter(){
  if(!state.choices.winterMethod)VillageState.choose('snow',state,state.choices.intention==='wonder'?'sparkling':'gentle');
  const intent=VillageStory.intentions[state.choices.intention]?.label||'votre souhait';scaffold('snow','02','Accordez<br><em>le souffle de l’hiver.</em>',`Votre intention — ${escapeHtml(intent)} — a déplacé le chemin de lumière. Orientez les trois miroirs pour atteindre le cœur de la machine.`,facetSVG(state.recovery.facets).svg);
  const controls=$('#mission-controls');controls.append(choices('La neige que vous créez',[['gentle','Une neige douce'],['sparkling','Des facettes cristallines']],state.choices.winterMethod,value=>{VillageState.choose('snow',state,value);persist();paint();}));
  const rotators=document.createElement('div');rotators.className='rotator-row';rotators.innerHTML=[0,1,2].map(i=>`<div><span>Facette ${i+1}</span><button data-facet="${i}" data-step="-1" aria-label="Facette ${i+1} : pivoter à gauche">↶</button><output id="facet-value-${i}"></output><button data-facet="${i}" data-step="1" aria-label="Facette ${i+1} : pivoter à droite">↷</button></div>`).join('');controls.append(rotators);
  const hint=document.createElement('button');hint.className='recovery-text';hint.id='facet-hint';hint.textContent='Éloi, un indice ?';controls.append(hint);
  const commit=document.createElement('button');commit.className='recovery-primary';commit.id='facet-commit';commit.textContent='Rendre son souffle à l’hiver';controls.append(commit);
  function paint(){const beam=facetSVG(state.recovery.facets);replaceArt(beam.svg);state.recovery.facets.forEach((v,i)=>$('#facet-value-'+i).textContent=v*45+'°');commit.disabled=!beam.solved;status(beam.solved?'Le faisceau atteint le cœur. La machine peut se réveiller.':`${beam.prefix} facette${beam.prefix>1?'s':''} traversée${beam.prefix>1?'s':''}. Regardez où part le faisceau, puis corrigez le miroir suivant.`);}
  controls.querySelectorAll('[data-facet]').forEach(b=>b.onclick=()=>{const v=state.recovery.facets.slice(),i=Number(b.dataset.facet);v[i]=(v[i]+Number(b.dataset.step)+4)%4;VillageState.craft(state,'facets',v);VillageAudio.effect('rotate');persist();paint();});
  hint.onclick=()=>{hints++;const beam=facetSVG(state.recovery.facets),i=Math.min(2,hints-1);status(`Éloi : « Facette ${i+1} : essaye ${beam.required[i]*45}°. Le trajet dépend du souhait de Mira. »`);};
  commit.onclick=()=>{if(commit.disabled)return;VillageState.completeChapter('snow',state,{winterMethod:state.choices.winterMethod});if(!state.chapters.gifts){const g={...state.recovery.gift,finish:state.choices.winterMethod==='sparkling'?'silver':'brass'};VillageState.craft(state,'gift',g);}persist();outcome('snow');};paint();
 }
 function renderGift(){
  const g=state.recovery.gift;scaffold('gifts','03','Donnez une forme<br><em>à votre lumière.</em>',VillageStory.craftSummary(state).winter+' Choisissez vos matières, puis ajustez et placez les trois pièces. Chaque détail se retrouvera dans votre cadeau et le Studio.',RecoveryObjects.svg(g,g.fitted));
  const controls=$('#mission-controls');controls.append(choices('La forme du cadeau',[['lantern','Lanterne'],['globe','Globe'],['star','Étoile']],g.kind,value=>{VillageState.craft(state,'gift',{...state.recovery.gift,kind:value,fitted:[false,false,false]});persist();paint();}));
  controls.append(choices('La matière',[['brass','Laiton'],['silver','Argent'],['copper','Cuivre']],g.finish,value=>{VillageState.craft(state,'gift',{...state.recovery.gift,finish:value});persist();paint();}));
  controls.append(choices('Le ruban',[['crimson','Velours rouge'],['ivory','Ivoire'],['forest','Vert sapin']],g.ribbon,value=>{VillageState.craft(state,'gift',{...state.recovery.gift,ribbon:value});persist();paint();}));
  const parts=document.createElement('div');parts.className='assembly-parts';parts.innerHTML=[0,1,2].map(i=>`<button draggable="true" data-part="${i}" class="assembly-part"><span class="part-icon">${['▱','◇','⌒'][i]}</span><span id="part-label-${i}"></span><small id="part-angle-${i}"></small></button>`).join('');controls.append(parts);
  const action=document.createElement('div');action.className='assembly-actions';action.innerHTML='<button id="part-rotate" class="recovery-secondary">Pivoter la pièce sélectionnée ↻</button><button id="part-place" class="recovery-secondary">Ajuster la pièce dans l’objet</button>';controls.append(action);
  const commit=document.createElement('button');commit.className='recovery-primary';commit.id='gift-commit';commit.textContent='Confier mon cadeau à Alba';controls.append(commit);
  const targets=()=>[0,state.choices.winterMethod==='sparkling'?1:0,2];
  function fit(i){const design=state.recovery.gift;if(design.rotation[i]!==targets()[i]){status(`La pièce ${i+1} doit être orientée à ${targets()[i]*90}°. Tournez-la avant de l’ajuster.`);VillageAudio.effect('rotate');return;}const fitted=design.fitted.slice();fitted[i]=true;VillageState.craft(state,'gift',{...design,fitted});persist();paint();VillageAudio.effect('touch');}
  function paint(){const design=state.recovery.gift;$('#interactive-art').innerHTML=RecoveryObjects.svg(design,design.fitted,'assembled');const labels=design.kind==='lantern'?['Le socle','Le verre','L’anse et le ruban']:design.kind==='globe'?['Le socle','La sphère','Le ruban']:['Le pied','L’étoile','Le ruban'];
   controls.querySelectorAll('[data-part]').forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===selectedPart));b.classList.toggle('fitted',design.fitted[i]);$('#part-label-'+i).textContent=labels[i];$('#part-angle-'+i).textContent=design.fitted[i]?'Ajustée':design.rotation[i]*90+'°';});commit.disabled=!design.fitted.every(Boolean);status(commit.disabled?'Sélectionnez une pièce. Orientez-la, puis glissez-la sur l’objet ou utilisez « Ajuster ».':'Trois pièces, un cadeau. Ses matières et son ruban sont les vôtres.');}
  parts.querySelectorAll('button').forEach((b,i)=>{b.onclick=()=>{selectedPart=i;paint();};b.ondragstart=e=>{dragPart=i;selectedPart=i;e.dataTransfer.setData('text/plain',String(i));};});
  $('#interactive-art').ondragover=e=>e.preventDefault();$('#interactive-art').ondrop=e=>{e.preventDefault();if(dragPart!==null){fit(dragPart);dragPart=null;}};
  $('#part-rotate').onclick=()=>{const design=state.recovery.gift,rotation=design.rotation.slice();rotation[selectedPart]=(rotation[selectedPart]+1)%4;VillageState.craft(state,'gift',{...design,rotation});persist();paint();};$('#part-place').onclick=()=>fit(selectedPart);
  commit.onclick=()=>{if(commit.disabled)return;const kind=state.recovery.gift.kind,choice={star:0,globe:1,lantern:2}[kind];if(state.chapters.gifts)VillageState.choose('gifts',state,choice);else VillageState.completeChapter('gifts',state,{giftChoice:choice});persist();outcome('gifts');};paint();
 }
 async function finale(trigger=document.activeElement){
  if(!VillageState.canEnter('tree',state)){locked('tree',trigger);return;}
  origin=trigger;active='tree';frame.classList.add('finale-sequence');VillageState.completeChapter('tree',state);persist();metrics.finales++;const f=VillageStory.craftSummary(state);metrics.routes.push({intention:state.choices.intention,winter:state.choices.winterMethod,gift:{...state.recovery.gift}});
  if(motion()){
   prepareStageMotion();RecoveryFX.setEvent('finale');VillageAudio.effect('finale');skipTravel.textContent='Passer l’illumination';skipTravel.hidden=false;
   await Promise.all([VillageScene.focusPlace('tree'),new Promise(resolve=>{finaleTimer=setTimeout(resolve,4500);skipTravel.onclick=()=>{clearTimeout(finaleTimer);VillageScene.focusPlace('tree',{instant:true});resolve();};})]);skipTravel.hidden=true;skipTravel.textContent='Passer l’approche';
  }
  frame.classList.remove('finale-sequence');
  await revealScene(()=>{dialog.showModal();$('#stage-chapter').textContent='LA GRANDE ILLUMINATION';$('#stage-content').innerHTML=`<section class="finale-composition">${roomPicture('tree')}<figure class="finale-object">${RecoveryObjects.svg(state.recovery.gift,[true,true,true],'final')}<figcaption>${escapeHtml(f.name)}</figcaption></figure><div class="finale-copy"><span>VOTRE NUIT · VOTRE LUMIÈRE</span><h1 id="stage-title" tabindex="-1">${state.choices.intention==='wonder'?'Les possibles<br><em>s’illuminent.</em>':state.choices.intention==='sharing'?'La lumière<br><em>se partage.</em>':'Une fenêtre.<br><em>Un peu de chaleur.</em>'}</h1><p>${escapeHtml(f.message)}</p><p class="finale-detail">${escapeHtml(f.name+' · '+f.material+' · '+f.ribbon)}</p>${f.discoveries?'<p class="finale-discoveries">'+escapeHtml(f.discoveries)+'</p>':''}<div id="finale-actions" hidden><button class="recovery-primary" id="santa-meeting">Quelqu’un vous attend</button><button class="recovery-text" id="finale-studio-new">Écrire au Studio des souhaits</button></div></div></section>`;$('#stage-title').focus({preventScroll:true});});
  RecoveryFX.setEvent('finale');VillageAudio.effect('finale');$('#stage-skip').hidden=false;
  const finish=()=>{clearTimeout(finaleTimer);$('#finale-actions').hidden=false;$('#stage-skip').hidden=true;RecoveryFX.setEvent(null);};$('#stage-skip').onclick=finish;
  if(window.gsap&&motion())gsap.fromTo('.finale-object',{opacity:0,scale:.85,rotationY:-18},{opacity:1,scale:1,rotationY:0,duration:1.5,ease:'power2.inOut'});
  finaleTimer=setTimeout(finish,motion()?1500:0);$('#santa-meeting').onclick=santa;$('#finale-studio-new').onclick=()=>openStudio();
 }
 function santa(){
  if(window.VillageAdventure)return VillageAdventure.meetSanta(document.activeElement);
  if(!state.chapters.tree)return;active='santa';VillageAudio.setRoom('santa');const f=VillageStory.craftSummary(state);$('#stage-chapter').textContent='L’ATELIER DU PÈRE NOËL';$('#stage-content').innerHTML=`<section class="santa-composition"><figure class="santa-portrait">${roomPicture('santa','santa-master')}<figcaption>Auprès du feu · le Chalet des cadeaux</figcaption></figure><div class="santa-copy"><span>UNE LUMIÈRE POUR CHAQUE FENÊTRE</span><h1 id="stage-title" tabindex="-1">Je reconnais<br><em>votre lumière.</em></h1><p>Mira m’a confié votre intention. Éloi en a fait ${state.choices.winterMethod==='sparkling'?'un cristal de neige':'un souffle de neige douce'}. Et Alba lui a donné cette forme : ${escapeHtml(f.name.toLowerCase())}.</p><blockquote>${escapeHtml(f.message)}</blockquote><p>Le plus beau de ce cadeau, c’est le geste que vous y avez laissé. Vos mots, votre lumière.</p><button class="recovery-primary" id="santa-studio">Composer mon souvenir</button></div></section>`;$('#stage-title').focus({preventScroll:true});$('#santa-studio').onclick=()=>{VillageState.completeChapter('santa',state);persist();openStudio();};if(window.gsap&&motion())gsap.fromTo('.santa-portrait',{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)',duration:1.8,ease:'power3.inOut'});
 }
 function openStudio(){dialog.close();active=null;RecoveryFX.setEvent(null);VillageAudio.setRoom('studio');VillageStudio.open(state);}
 $('#studio-dialog').addEventListener('close',()=>{if(!dialog.open&&document.activeElement===document.body&&origin?.isConnected)origin.focus({preventScroll:true});});
 document.addEventListener('keydown',e=>{const trigger=e.target.closest('#house-wishes,#house-snow,#house-gifts,#world-tree');if(!trigger||!['Enter',' '].includes(e.key))return;e.preventDefault();e.stopImmediatePropagation();open({'house-wishes':'wishes','house-snow':'snow','house-gifts':'gifts','world-tree':'tree'}[trigger.id],trigger);},true);
 // Keep every entry path on the new presentation. The classic replays above call originals explicitly.
 document.addEventListener('keydown',e=>{const trigger=e.target.closest('#house-wishes,#house-snow,#house-gifts,#world-tree');if(!trigger||!['Enter',' '].includes(e.key))return;e.preventDefault();e.stopImmediatePropagation();open({'house-wishes':'wishes','house-snow':'snow','house-gifts':'gifts','world-tree':'tree'}[trigger.id],trigger);},true);
 document.addEventListener('click',e=>{if(window.VillageAdventure?.routeClick(e))return;const trigger=e.target.closest('[data-chapter],[data-scene-action],#hero-action,#meet-santa,#show-tree,#house-wishes,#house-snow,#house-gifts,#world-tree');if(!trigger)return;const key=trigger.dataset.chapter||trigger.dataset.sceneAction||trigger.dataset.next||({'house-wishes':'wishes','house-snow':'snow','house-gifts':'gifts'}[trigger.id])||(trigger.id==='meet-santa'?'santa':'tree');e.preventDefault();e.stopImmediatePropagation();if(key==='santa'){if(!state.chapters.tree){locked('tree',trigger);return;}origin=trigger;dialog.showModal();santa();}else open(key,trigger);},true);
 function startMotion(){if(!motion()||motionInstalled)return;motionInstalled=true;
  $('.hero-copy').animate?.([{opacity:.8},{opacity:1}],{duration:360,easing:'ease-out'});
 }
 startMotion();reduced.addEventListener('change',()=>$('#fx-mode').onchange({target:$('#fx-mode')}));
 RecoveryCalendar.start();VillageScene.focusPlace('overview',{instant:true});
 const badge=document.createElement('output');badge.id='audio-live-status';badge.setAttribute('aria-live','polite');$('#setting-row').append(badge);setInterval(()=>{const a=VillageAudio.stats();badge.textContent=a.enabled?(a.volume===0?'Volume à zéro':'Musique activée'):'Son désactivé';},800);
 window.RecoveryExperience={open,close,finale,santa,metrics,get active(){return active;},sealTarget,winterPoints,facetSVG};
})();
