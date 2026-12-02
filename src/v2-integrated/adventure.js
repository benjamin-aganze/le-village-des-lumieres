'use strict';
window.VillageAdventure=(()=>{
 const A=VillageActivities,S=VillageState,dialog=document.createElement('dialog');dialog.id='adventure-dialog';dialog.className='adventure-dialog';dialog.setAttribute('aria-labelledby','adventure-title');document.body.append(dialog);
 let origin=null,dispose=()=>{},view=null,selection=0;const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const q=s=>dialog.querySelector(s),places={wishes:['La Poste de Mira','post'],snow:['L’Atelier d’Éloi','workshop'],gifts:['Le Chalet d’Alba','chalet']};
 const persist=()=>{saveState();refresh();};
 function leave(){dispose();dispose=()=>{};dialog.close();VillageAudio.setRoom('village');if(origin?.isConnected)origin.focus({preventScroll:true});else document.querySelector('#hero-action').focus({preventScroll:true});}
 function shell(title,content,room=null,street=null) {
   dispose();
   dispose=()=>{};
   if(document.querySelector('#recovery-stage')?.open) RecoveryExperience.close();
   dialog.toggleAttribute('data-street-view',Boolean(street));
   delete dialog.dataset.still;
   let photo='',caption='';
   if(street) {
     dialog.dataset.still=String(VillageStreets.withoutMotion());
     const here=VillageStreets.locations[street];
     const screen=view.kind==='crossing'
       ? '<div class="street-screen"></div><progress max="1" aria-label="Progression de la traversée"></progress>' : '';
     photo=`<div class="street-frame">${VillageStreets.picture(street)}${screen}</div>`;
     caption=`<p class="street-bank">${view.kind==='activity'?here.title:here.bank}</p>`;
   } else if(room) {
     photo=`<picture class="adventure-room"><source media="(max-width:900px)" srcset="v2-integrated/assets/${room}-mobile.avif"><img src="v2-integrated/assets/${room}-desktop.avif" alt="Le décor photographique du lieu visité"></picture>`;
   }
   const returnToSquare=street && street!=='place';
   dialog.innerHTML=`<header class="adventure-toolbar">
     <button id="adventure-home">${returnToSquare?'← La Place':'← Le village'}</button>
     <button id="adventure-square"${state.chapters.tree&&!street?'':' hidden'}>Explorer les rues</button>
     <button id="adventure-book">Carnet des Lumières</button><button id="adventure-close" aria-label="Fermer">×</button>
   </header><div class="adventure-body${room?' has-room':''}">${photo}<section class="adventure-content">
     ${caption}<h1 id="adventure-title" tabindex="-1">${esc(title)}</h1>${content}</section></div>`;
   q('#adventure-home').onclick=returnToSquare?square:leave;
   q('#adventure-square').onclick=square;
   q('#adventure-close').onclick=leave;
   q('#adventure-book').onclick=book;
   if(!dialog.open) dialog.showModal();
   dialog.scrollTop=0;
   q('#adventure-title').focus({preventScroll:true});
 }
 function locked(place){view={kind:'locked',place};shell('Une porte attend sa lumière.',`<p>${place==='snow'?'Mira doit d’abord confier son souhait à Éloi.':place==='gifts'?'Le chemin vers Alba attend la lumière d’Éloi.':'Le Sapin attend les trois lumières des maisons.'}</p><button id="locked-quest" class="recovery-primary">Reprendre le fil de l’aventure</button>`,'village');q('#locked-quest').onclick=()=>quest(model.getHero(state).next);}
 function visit(place,trigger=document.activeElement){origin=trigger;if(place==='tree'){if(!S.canEnter('tree',state))return locked(place);leave();return RecoveryExperience.open('tree',trigger);}if(!places[place])return;if(!S.canEnter(place,state))return locked(place);S.visit(state,place);persist();view={kind:'place',place};const acts=A.all.filter(a=>a.place===place);shell(places[place][0],`<p class="place-intro">${{wishes:'Mira garde les mots qui traversent la nuit. Une quête et deux découvertes vous attendent au comptoir.',snow:'Éloi écoute la lumière dans les prismes. Accordez l’hiver, construisez un flocon ou retrouvez les notes du Nord.',gifts:'Alba a préparé les matières sur la table. Assemblez votre lumière, pliez un paquet ou observez les objets du Chalet.'}[place]}</p><div class="place-activities">${acts.map(a=>`<article><span>${a.main?'LE FIL DE L’HISTOIRE':'DÉCOUVERTE FACULTATIVE'}${S.activityComplete(state,a.id)?' · ACCOMPLIE':''}</span><h2>${esc(a.title)}</h2><p>${esc(a.mechanic)}</p><button data-activity="${a.id}">${S.activityComplete(state,a.id)?'Revisiter':state.adventure.activities[a.id]?.progress?'Commencer ou reprendre':'Commencer'} →</button></article>`).join('')}</div>` ,places[place][1]);q('.place-activities').querySelectorAll('[data-activity]').forEach(b=>b.onclick=()=>activity(b.dataset.activity));VillageAudio.setRoom(place);}
 function square() {
   if (!S.canEnter('tree',state)) return locked('tree');
   showStreet('place');
 }
 function showStreet(key, failure = false, retryFrom = null) {
   const street = VillageStreets.locations[key];
   view = {kind: key === 'place' ? 'square' : 'street', street:key};
   const content = VillageStreets.landing(key, street.game && S.activityComplete(state, street.game));
   shell(street.title, content + (failure ? '<p role="status">Le film est indisponible. Vous êtes arrivé à la halte photographique.</p><button id="bridge-retry">Réessayer la traversée filmée</button>' : ''), null, key);
   if(key==='place'){
     const links=document.createElement('details');links.className='editorial-options';
     links.innerHTML='<summary>Créer ou retrouver un souvenir</summary><button data-square-workshop>Fabriquer au Grand Atelier</button><button data-square-studio>Écrire au Studio des souhaits</button><button data-square-gallery>Galerie des souvenirs</button>';
     q('.adventure-content').append(links);
     links.querySelector('[data-square-workshop]').onclick=()=>workshop(origin);
     links.querySelector('[data-square-studio]').onclick=()=>studio(origin);
     links.querySelector('[data-square-gallery]').onclick=gallery;
   }
   dispose = VillageStreets.bindMovement(dialog);
   dialog.querySelectorAll('[data-street]').forEach(button => {
     button.onclick = () => button.dataset.street === 'pont' ? cross('place') : showStreet(button.dataset.street);
   });
   const game = q('[data-activity]');
   if (game) game.onclick = () => activity(game.dataset.activity);
   if (q('[data-cross]')) q('[data-cross]').onclick = () => cross('pont');
   if (failure) q('#bridge-retry').onclick = () => cross(retryFrom);
   VillageAudio.setRoom('village');
 }
 function cross(from) {
   if (VillageStreets.withoutMotion()) return showStreet(from === 'place' ? 'pont' : 'place');
   view = {kind:'crossing'};
   shell('Traversée du pont', '<div class="street-actions"><button class="street-primary" id="bridge-skip">Passer le film</button><button id="bridge-turn">Faire demi-tour</button></div>' + VillageStreets.movement(), null, from);
   dispose = VillageBridge(dialog, from, showStreet);
 }
 function quest(place,trigger=document.activeElement){if(!S.canEnter(place,state))return locked(place);if(dialog.open)leave();if(place!=='tree'){S.visit(state,place);persist();}return RecoveryExperience.open(place,trigger);}
 function book(){
  view={kind:'book'};
  const next=model.getHero(state),rewards=S.rewards(state),items=GrandAtelier.items();
  const visited=Object.keys(places).filter(place=>state.adventure.visited.includes(place)||state.chapters[place]);
  const rooms=Object.keys(places).map(place=>{
   const name=esc(places[place][0]),suffix=S.canEnter(place,state)?'':' · encore fermée';
   return `<button data-place="${place}">${name}${suffix}</button>`;
  }).join('');
  const activityGroups=[...new Set(A.all.map(a=>a.place))].map(place=>{
   const entries=A.all.filter(a=>a.place===place).map(a=>{
    const status=S.activityComplete(state,a.id)?'Accomplie':S.activityAvailable(state,a.id)?'Disponible':'À découvrir plus tard';
    return `<li><button data-activity="${esc(a.id)}"><span>${esc(a.title)}</span><small>${status}</small></button></li>`;
   }).join('');
   const heading=places[place]?.[0]||'La Place des Lumières';
   return `<div class="journal-place"><h3>${esc(heading)}</h3><ul>${entries}</ul></div>`;
  }).join('');
  const materials=rewards.length
   ? `<details><summary>${rewards.length===1?'Voir la matière':'Voir les '+rewards.length+' matières'}</summary><ul class="journal-materials">${rewards.map(r=>`<li class="journal-reward"><strong>${esc(r.label)}</strong><small>${esc(A.get(r.activity).character)} · utilisable à l’établi</small></li>`).join('')}</ul></details>`
   : '<p>Les personnages vous confieront ici la trace de vos gestes.</p>';
  const count=items.length===0?'Aucune création conservée':items.length===1?'1 création conservée':`${items.length} créations conservées`;
  shell('Le Carnet des Lumières',`
   <header class="journal-intro">
    <span class="journal-kicker">Le fil de votre nuit</span>
    <p><strong>${state.chapters.tree?'Le Village vous garde une place.':esc(next.title)}</strong>
     ${state.chapters.tree?'La Maison du Père Noël et le Grand Atelier vous sont ouverts.':esc(next.description)}</p>
    <div class="journal-actions"><button id="journal-next">${state.chapters.tree?'Rejoindre le Grand Atelier':'Reprendre mon aventure'}</button>${state.chapters.tree?'<button id="journal-square">Explorer les rues de la Place</button>':''}</div>
   </header>
   <div class="journal">
    <section><h2>Les lieux rencontrés</h2><p>${visited.length?visited.map(p=>esc(places[p][0])).join(' · '):'La place est votre première page.'}</p><div class="journal-links">${rooms}</div></section>
    <section><h2>Vos matières et souvenirs</h2>${rewards.length?`<p>${rewards.length} ${rewards.length===1?'matière confiée':'matières confiées'} par les habitants, à retrouver à l’établi.</p>`:''}${materials}</section>
    <section><h2>Vos créations</h2><p>${count} sur cet appareil.</p><div class="journal-links"><button id="journal-gallery">Galerie des souvenirs</button><button id="journal-legacy">Écrire au Studio des souhaits</button></div></section>
    <section class="journal-discoveries"><h2>Gestes et découvertes</h2><div class="journal-places">${activityGroups}</div></section>
   </div>`,'post');
  q('#journal-next').onclick=()=>state.chapters.tree?workshop():quest(next.next);
  if(q('#journal-square'))q('#journal-square').onclick=square;
  q('#journal-legacy').onclick=()=>studio(origin);q('#journal-gallery').onclick=gallery;
  q('.journal').querySelectorAll('[data-place]').forEach(b=>b.onclick=()=>visit(b.dataset.place));
  q('.journal').querySelectorAll('[data-activity]').forEach(b=>b.onclick=()=>activity(b.dataset.activity));
 }
 function activity(id){const a=A.get(id);if(!a)return;if(!S.activityAvailable(state,id))return locked(a.place);if(a.main)return quest(a.place);S.visit(state,a.place);persist();view={kind:'activity',id};const record=state.adventure.activities[id],p=record.progress;if(id==='constellation'&&record.wins===0&&!p.stars.length&&state.adventure.activities['lantern-path'].complete)p.variant=state.adventure.activities['lantern-path'].awardedVariant;if(id==='collective'&&record.wins===0&&p.relays.every(n=>n===0)){const previous=state.adventure.activities.constellation.complete?state.adventure.activities.constellation.awardedVariant:state.adventure.activities['lantern-path'].awardedVariant;p.variant=previous%3;}S.updateActivity(state,id,p);shell(a.title,`<p>${esc(a.mechanic)}.${a.place==='tree'?'':' '+esc(a.accessible)+'.'}</p><div id="activity-stage"></div><div id="activity-controls"></div><p id="activity-status" role="status"></p><div class="activity-actions"><button id="activity-commit" disabled>Confier cette découverte</button><button id="activity-replay">Nouvelle variante</button><button id="activity-room">${a.place==='tree'?VillageStreets.locations[VillageStreets.locationFor(id)].title:'Retour à la maison'}</button></div><div id="activity-result"></div>`,a.place==='tree'?null:places[a.place][1],VillageStreets.locationFor(id));const setStatus=s=>q('#activity-status').textContent=s;
 const update=()=>{S.updateActivity(state,id,p);persist();q('#activity-commit').disabled=!A.success(id,p);};
 const finish=()=>{update();if(!S.finishActivity(state,id)){setStatus('Il reste un détail à retrouver. Votre progression est conservée.');return;}persist();VillageAudio.effect('complete');q('#activity-result').innerHTML=`<section class="activity-reward"><span>UNE MATIÈRE VOUS EST CONFIÉE</span><h2>${esc(a.rewardLabel)}</h2><p>${esc(a.narrative)} Cette trouvaille est enregistrée dans votre carnet et sert réellement à la confection.</p><button id="reward-book">Ouvrir le carnet</button>${state.chapters.tree?'<button id="reward-workshop">L’utiliser au Grand Atelier</button>':''}</section>`;q('#reward-book').onclick=book;if(q('#reward-workshop'))q('#reward-workshop').onclick=workshop;setStatus('Découverte accomplie. Elle reste rejouable sans doubler les récompenses.');};q('#activity-commit').onclick=finish;q('#activity-replay').onclick=()=>{S.replayActivity(state,id);persist();activity(id);};q('#activity-room').onclick=()=>a.place==='tree'?showStreet(VillageStreets.locationFor(id)):visit(a.place);
 const stage=q('#activity-stage'),controls=q('#activity-controls');
 if(id==='lantern-path'){
  const names=['Ruelle des fenêtres','Pont de pierre','Passage des arcades'],signs=['rubis','or','givre'],target=A.lanternRoute(p.variant),legends=[['or','givre','rubis'],['rubis','givre','or'],['givre','or','rubis']][p.variant];let hint=0;
  stage.innerHTML=`<section class="route-board" aria-label="Plan schématique des embranchements"><svg viewBox="0 0 720 190" role="img" aria-label="Trois carrefours lumineux reliés par votre itinéraire"><path class="route-map-base" d="M60 95H660M180 30V160M360 30V160M540 30V160"/><path class="route-map-trail" d="M60 95${p.path.map((n,i)=>` L${180+i*180} ${[48,95,142][n]}`).join('')}"/><circle cx="60" cy="95" r="18" class="route-start"/>${[0,1,2].map(i=>`<g transform="translate(${180+i*180},0)"><circle cx="0" cy="48" r="13" class="route-node ${p.path[i]===0?'visited':''}"/><circle cx="0" cy="95" r="13" class="route-node ${p.path[i]===1?'visited':''}"/><circle cx="0" cy="142" r="13" class="route-node ${p.path[i]===2?'visited':''}"/><text x="0" y="185" text-anchor="middle">${i+1}</text></g>`).join('')}</svg><p><strong>Balises de la nuit</strong> · ${legends.map((s,i)=>`<span class="route-sign sign-${s}">${i+1} · ${s}</span>`).join(' ')}</p><output id="route-progress"></output></section>`;
  controls.innerHTML='<p>Traversez les trois carrefours en suivant les balises dans l’ordre. Une mauvaise rue ramène au dernier repère sûr; rien du reste de votre aventure ne change.</p><div class="route-choices">'+names.map((n,i)=>`<button data-route="${i}"><span class="route-sign sign-${signs[i]}" aria-hidden="true">✦</span>${n} · ${signs[i]}</button>`).join('')+'</div><button id="route-hint">Demander un indice</button>';
  function draw(){stage.querySelector('.route-map-trail').setAttribute('d',`M60 95${p.path.map((n,i)=>` L${180+i*180} ${[48,95,142][n]}`).join('')}`);q('#route-progress').textContent=`Carrefour ${Math.min(3,p.path.length+1)} sur 3 · ${p.path.length} balise${p.path.length===1?'':'s'} retrouvée${p.path.length===1?'':'s'}.`;update();}
  controls.querySelectorAll('[data-route]').forEach(b=>b.onclick=()=>{const choice=Number(b.dataset.route),next=p.path.length;if(choice!==target[next]){p.path=[];draw();setStatus('Cette branche se termine dans la neige. Revenez au premier carrefour : votre indice reste visible.');return;}p.path.push(choice);VillageAudio.effect('touch');draw();setStatus(p.path.length===3?'Les trois lanternes se répondent. L’itinéraire rejoint la Place.':'La balise est retrouvée. Le prochain carrefour s’ouvre.');});q('#route-hint').onclick=()=>{const i=Math.min(hint++,2);setStatus(`Indice ${i+1}/3 : au carrefour ${i+1}, suivez la balise ${signs[target[i]]}.`);};draw();
 }
 if(id==='constellation'){
  const points=[[12,23],[36,16],[58,29],[82,20],[22,63],[48,52],[73,68],[88,48]],target=A.constellationSequence(p.variant);let hint=0;
  stage.innerHTML=`<div class="constellation-board" role="group" aria-label="Carte de huit étoiles; sélectionnez les cinq dans l’ordre demandé"><svg viewBox="0 0 400 260" aria-hidden="true"><path id="constellation-line" d=""/>${points.map(([x,y],i)=>`<circle cx="${x*4}" cy="${y*2.6}" r="2"/>`).join('')}</svg>${points.map(([x,y],i)=>`<button data-star="${i}" style="left:${x}%;top:${y}%" aria-label="Étoile repère ${i+1}" aria-pressed="${p.stars.includes(i)}">${p.stars.includes(i)?p.stars.indexOf(i)+1:'✦'}</button>`).join('')}</div><p id="constellation-caption">${p.stars.length?`Votre figure : ${p.stars.map(n=>n+1).join(' → ')}`:'La carte attend votre premier trait.'}</p>`;
  controls.innerHTML='<p>Reliez cinq étoiles sans lever le fil. Un repère erroné ne détruit pas le tracé : l’indice révèle progressivement la prochaine étoile.</p><button id="constellation-hint">Révéler le prochain repère</button><button id="constellation-reset">Effacer le tracé</button><output id="constellation-count"></output>';
  function draw(){const path=p.stars.map((n,i)=>`${i?'L':'M'} ${points[n][0]*4} ${points[n][1]*2.6}`).join(' ');q('#constellation-line').setAttribute('d',path);stage.querySelectorAll('[data-star]').forEach((b,i)=>{b.setAttribute('aria-pressed',String(p.stars.includes(i)));b.textContent=p.stars.includes(i)?String(p.stars.indexOf(i)+1):'✦';});q('#constellation-caption').textContent=p.stars.length?`Votre figure : ${p.stars.map(n=>n+1).join(' → ')}`:'La carte attend votre premier trait.';q('#constellation-count').textContent=`${p.stars.length} / 5 étoiles reliées`;update();}
  stage.querySelectorAll('[data-star]').forEach(b=>b.onclick=()=>{const star=Number(b.dataset.star);if(p.stars.includes(star)){setStatus('Cette étoile est déjà reliée. Choisissez la prochaine lumière.');return;}if(star!==target[p.stars.length]){setStatus('Le fil ne trouve pas encore la suite. Gardez les étoiles déjà reliées ou demandez un indice.');return;}p.stars.push(star);VillageAudio.effect('touch');draw();setStatus(p.stars.length===5?'La constellation est complète; sa forme pourra être gravée dans un souvenir.':'Le trait reste en place. La prochaine étoile attend.');});q('#constellation-hint').onclick=()=>{const i=Math.min(hint++,4);setStatus(`Repère ${i+1}/5 : reliez l’étoile ${target[i]+1}, ${['au nord-ouest','près du premier versant','au centre de la carte','dans le ciel oriental','au bord du Village','au-dessus de la Place','près du dernier fanal','à l’est des toits'][target[i]]}.`);};q('#constellation-reset').onclick=()=>{p.stars=[];draw();setStatus('Le fil est libéré. Vous pouvez recommencer sans perdre votre réussite précédente.');};draw();
 }
 if(id==='collective'){
  const solution=A.relaySolution(p.variant),target=A.relayTarget(p.variant),labels=['La Poste','L’Atelier','Le Chalet','Le Sapin'],relayLabels=['Relais du nord · Poste + Atelier','Relais du centre · Atelier + Chalet','Relais du sud · Chalet + Sapin'];let hint=0;
  stage.innerHTML=`<div class="collective-board"><div class="sector-lights">${labels.map((label,i)=>`<article data-sector="${i}"><span class="sector-lamps" aria-hidden="true">${Array.from({length:4},(_,j)=>`<i></i>`).join('')}</span><strong>${label}</strong><output data-sector-value="${i}"></output><small>Cible : ${target[i]} halos</small></article>`).join('')}</div><div class="relay-controls">${relayLabels.map((label,i)=>`<button data-relay="${i}" aria-label="${label}"><span>${label}</span><output data-relay-value="${i}"></output><small>Augmenter le relais</small></button>`).join('')}</div></div>`;
  controls.innerHTML='<p>Chaque relais nourrit deux secteurs voisins. Réglez les trois valeurs de 0 à 2 pour atteindre simultanément les quatre cibles; vous pouvez baisser une valeur en continuant son cycle.</p><button id="collective-hint">Obtenir un indice de répartition</button><button id="collective-reset">Éteindre les relais</button>';
  function draw(){const [a,b,c]=p.relays,sectors=[a,a+b,b+c,c];stage.querySelectorAll('[data-sector]').forEach((box,i)=>{box.dataset.level=String(sectors[i]);box.querySelector('[data-sector-value]').textContent=`${sectors[i]} / ${target[i]} halos`;box.querySelectorAll('.sector-lamps i').forEach((lamp,j)=>lamp.classList.toggle('lit',j<sectors[i]));});stage.querySelectorAll('[data-relay]').forEach((button,i)=>{button.querySelector('[data-relay-value]').textContent=`${p.relays[i]} / 2`;button.setAttribute('aria-pressed',String(p.relays[i]===solution[i]));});update();}
  stage.querySelectorAll('[data-relay]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.relay);p.relays[i]=(p.relays[i]+1)%3;VillageAudio.effect('touch');draw();setStatus(A.success(id,p)?'Les quatre secteurs reçoivent exactement leur part de lumière.':'Le courant circule; observez les quatre niveaux puis ajustez les relais.');});q('#collective-hint').onclick=()=>{const i=Math.min(hint++,2),need=solution[i];setStatus(`Indice ${i+1}/3 : le ${['relais du nord','relais du centre','relais du sud'][i]} doit être réglé sur ${need} sur 2.`);};q('#collective-reset').onclick=()=>{p.relays=[0,0,0];draw();setStatus('Les relais sont revenus à zéro. Recommencez quand vous le souhaitez.');};draw();
 }
 if(id==='mail'){
  const recipients=['Mira · la Poste','Éloi · la verrière','Alba · le Chalet'],clues=[['Je classe les enveloppes sous le regard de la lampe du comptoir.','Mes timbres gardent le départ de chaque lettre.','Ma balance pèse les mots avant leur voyage.'],['Je tourne les prismes quand la neige frappe les vitres.','Mes miroirs ramènent les couleurs de l’hiver.','Mes outils attendent sous la grande verrière.'],['Je noue le velours près du feu et des paquets.','Ma table porte des ciseaux et des rubans.','J’assemble les cadeaux à côté du fauteuil.']],targets=A.mailTargets(p.variant);selection=0;
  stage.innerHTML='<div class="mail-table"><div class="letters">'+targets.map((r,i)=>`<button class="paper-letter" draggable="true" data-letter="${i}"><span>Lettre ${i+1}</span><p>${clues[r][p.variant]}</p><small class="letter-destination"></small></button>`).join('')+'</div><div class="mailboxes">'+recipients.map((name,i)=>`<button data-mailbox="${i}">${name}</button>`).join('')+'</div></div>';
  function paint(){stage.querySelectorAll('[data-letter]').forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===selection));b.querySelector('small').textContent=p.assignments[i]<0?'À acheminer':'Déposée chez '+recipients[p.assignments[i]];});update();}
  function deliver(to){p.assignments[selection]=to;if(to!==targets[selection])setStatus('Cette personne ne reconnaît pas ces outils. Relisez l’indice de la lettre '+(selection+1)+'.');else {setStatus('La lettre trouve son destinataire.');VillageAudio.effect('touch');}paint();}
  stage.querySelectorAll('[data-letter]').forEach((b,i)=>{b.onclick=()=>{selection=i;paint();};b.ondragstart=e=>{selection=i;e.dataTransfer.setData('text/plain',String(i));};});stage.querySelectorAll('[data-mailbox]').forEach(b=>{b.onclick=()=>deliver(Number(b.dataset.mailbox));b.ondragover=e=>e.preventDefault();b.ondrop=e=>{e.preventDefault();deliver(Number(b.dataset.mailbox));};});paint();
 }
 if(id==='ink'){
  const words=[['Que les','fenêtres gardent','une place','pour nos','retrouvailles','cet hiver.'],['Une lumière','traverse la','neige et','retrouve les','mains qui','la partagent.'],['Sous le','papier veille','un souhait','pour les','jours à','inventer ensemble.']][p.variant];stage.innerHTML='<div class="ink-letter" tabindex="0" aria-label="Lettre à explorer avec la lumière"><div class="ink-words">'+words.map((s,i)=>`<span data-ink="${i}">${s}</span>`).join('')+'</div><div class="ink-lamp" aria-hidden="true"></div></div>';controls.innerHTML='<details><summary>Explorer sans geste précis</summary><div class="ink-zones">'+['haut gauche','haut centre','haut droite','bas gauche','bas centre','bas droite'].map((s,i)=>`<button data-zone="${i}">Éclairer la zone ${s}</button>`).join('')+'</div></details>';
  function reveal(i){if(i<0||i>5)return;p.revealed[i]=true;stage.querySelectorAll('[data-ink]').forEach((n,j)=>n.classList.toggle('revealed',p.revealed[j]));update();setStatus(p.revealed.every(Boolean)?'La formule entière vous est confiée. Vous pourrez l’ajouter volontairement à vos mots.':p.revealed.filter(Boolean).length+' zones éclairées sur six.');}
  const letter=stage.querySelector('.ink-letter');function sweep(e){const r=letter.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;letter.style.setProperty('--beam-x',x*100+'%');letter.style.setProperty('--beam-y',y*100+'%');reveal(Math.min(2,Math.max(0,Math.floor(x*3)))+(y>.5?3:0));}letter.onpointermove=e=>{if(e.pointerType==='mouse'||e.buttons)sweep(e);};letter.onpointerdown=sweep;controls.querySelectorAll('[data-zone]').forEach(b=>b.onclick=()=>reveal(Number(b.dataset.zone)));stage.querySelectorAll('[data-ink]').forEach((n,i)=>n.classList.toggle('revealed',p.revealed[i]));update();
 }
 if(id==='flake'){
  stage.innerHTML='<div class="flake-table"><canvas id="flake-canvas" width="700" height="620" role="img" aria-label="Six rayons à compléter, la grille fournit la même interaction au clavier"></canvas></div>';controls.innerHTML='<p id="flake-model"></p><div class="flake-grid" role="group" aria-label="Branches du flocon">'+Array.from({length:18},(_,i)=>`<button data-cell="${i}" aria-label="Rayon ${Math.floor(i/3)+1}, branche ${i%3+1}"></button>`).join('')+'</div><button id="flake-hint">Éloi, un indice de symétrie</button>';
  const canvas=q('#flake-canvas'),c=canvas.getContext('2d'),pattern=A.flakePattern(p.variant);q('#flake-model').textContent='Modèle de chaque rayon : '+pattern.map((n,i)=>'branche '+(i+1)+(n?' présente':' absente')).join(' · ');
  function draw(){c.clearRect(0,0,700,620);const frost=c.createRadialGradient(350,300,10,350,310,300);frost.addColorStop(0,'#e6f4f81f');frost.addColorStop(1,'#81b9c300');c.fillStyle=frost;c.fillRect(0,0,700,620);c.beginPath();c.arc(350,310,258,0,Math.PI*2);c.fillStyle='#bddce42a';c.fill();c.strokeStyle='#e0f5fa55';c.lineWidth=3;c.stroke();c.shadowColor='#43687655';c.shadowBlur=2;c.save();c.translate(350,310);for(let ray=0;ray<6;ray++){c.save();c.rotate(ray*Math.PI/3);c.strokeStyle='#c1dfe5aa';c.lineWidth=5;c.beginPath();c.moveTo(0,0);c.lineTo(0,-240);c.stroke();for(let branch=0;branch<3;branch++){const active=p.cells[ray*3+branch],d=75+branch*60;c.strokeStyle=active?'#91bcc9bb':'#b4ccd72b';c.lineWidth=active?9:3;c.beginPath();c.moveTo(0,-d);c.lineTo(-45,-d-36);c.moveTo(0,-d);c.lineTo(45,-d-36);c.stroke();if(active){c.strokeStyle='#ecfcffbb';c.lineWidth=2;c.stroke();}}c.restore();}c.restore();controls.querySelectorAll('[data-cell]').forEach((b,i)=>{b.setAttribute('aria-pressed',String(!!p.cells[i]));b.textContent=(Math.floor(i/3)+1)+'.'+(i%3+1)+(p.cells[i]?' ✓':' +');});update();}
  function toggle(i){p.cells[i]=1-p.cells[i];draw();VillageAudio.effect('touch');if(!A.success(id,p))setStatus('Comparez chaque rayon au même modèle ; les absences comptent aussi.');else setStatus('Les six rayons répondent au modèle : le flocon est symétrique.');}
  canvas.onpointerdown=e=>{const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*700/r.width-350,y=(e.clientY-r.top)*620/r.height-310,angle=(Math.atan2(x,-y)+Math.PI*2)%(Math.PI*2),ray=Math.round(angle/(Math.PI/3))%6,branch=Math.max(0,Math.min(2,Math.round((Math.hypot(x,y)-75)/60)));toggle(ray*3+branch);};controls.querySelectorAll('[data-cell]').forEach(b=>b.onclick=()=>toggle(Number(b.dataset.cell)));q('#flake-hint').onclick=()=>{const i=p.cells.findIndex((n,i)=>n!==pattern[i%3]);setStatus(i<0?'Les six rayons sont accordés.':'Éloi : observez le rayon '+(Math.floor(i/3)+1)+', branche '+(i%3+1)+'. Elle doit être '+(pattern[i%3]?'présente.':'absente.'));};draw();
 }
 if(id==='bells'){
  const notes=['Do','Ré','Mi','Sol'],sequence=A.bellSequence(p.variant);let play=0;stage.innerHTML='<div class="bell-rack">'+notes.map((n,i)=>`<button data-note="${i}" aria-label="Cloche ${n}"><span>${n}</span></button>`).join('')+'</div>';controls.innerHTML='<button id="bells-listen">Écouter et regarder la séquence</button><button id="bells-clear">Recommencer ma réponse</button><details><summary>Partition visuelle et alternative sans son</summary><p>'+sequence.map(n=>notes[n]).join(' → ')+'</p><p>Reproduisez l’ordre ; aucune vitesse n’est imposée.</p></details><output id="bells-answer"></output>';
  function paint(){q('#bells-answer').textContent='Votre phrase : '+p.notes.map(n=>notes[n]).join(' · ');update();}function hit(n){VillageAudio.note?.(n);p.notes.push(n);if(p.notes.length>sequence.length||p.notes.some((v,i)=>v!==sequence[i])){p.notes=[];setStatus('La phrase s’est égarée. Écoutez ou lisez la partition, puis reprenez sans pénalité.');}else setStatus(p.notes.length===sequence.length?'La mélodie du Nord est retrouvée.':'La phrase continue…');paint();}
  stage.querySelectorAll('[data-note]').forEach(b=>b.onclick=()=>hit(Number(b.dataset.note)));q('#bells-clear').onclick=()=>{p.notes=[];paint();};q('#bells-listen').onclick=async()=>{const token=++play;for(let i=0;i<sequence.length;i++){if(token!==play||!dialog.open)return;const n=sequence[i],b=stage.querySelector(`[data-note="${n}"]`);b.classList.add('ringing');setStatus('Note '+(i+1)+' : '+notes[n]);VillageAudio.note?.(n);await new Promise(r=>setTimeout(r,550));b.classList.remove('ringing');await new Promise(r=>setTimeout(r,150));}setStatus('À vous. Le son reste facultatif.');};dispose=()=>{play++;};paint();
 }
 if(id==='wrap'){
  stage.innerHTML='<div class="wrapping-table"><div id="parcel"><div class="parcel-core"></div>'+['gauche','droite','bas','haut'].map((s,i)=>`<button class="paper-flap flap-${i}" data-fold="${i}" aria-label="Plier le côté ${s}">${s}</button>`).join('')+'<div class="parcel-ribbon"></div><div class="parcel-decor">✦</div></div></div>';controls.innerHTML='<label>Papier<select id="wrap-paper"><option value="ivory">Ivoire</option><option value="red">Rouge</option><option value="forest">Sapin</option></select></label><p>Alba : gauche, bas, droite, haut. Les côtés se recouvrent dans cet ordre.</p><label>Ruban<select id="wrap-ribbon"><option value="crimson">Velours rouge</option><option value="ivory">Ivoire</option><option value="forest">Sapin</option></select></label><div class="ribbon-position"><button id="ribbon-left">Ruban à gauche</button><output id="ribbon-position"></output><button id="ribbon-right">Ruban à droite</button></div><button id="wrap-decoration">Poser la décoration finale</button>';
  function paint(){const parcel=q('#parcel');parcel.dataset.paper=p.paper;parcel.style.setProperty('--ribbon-at',(20+p.ribbonAt*15)+'%');parcel.style.setProperty('--ribbon-color',{crimson:'#952a43',ivory:'#f4e8cb',forest:'#275a48'}[p.ribbon]);stage.querySelectorAll('[data-fold]').forEach((b,i)=>b.classList.toggle('folded',p.folds.slice(0,p.foldCount).includes(i)));parcel.classList.toggle('decorated',p.decorated);q('#ribbon-position').textContent=p.ribbonAt===2?'Au centre':'Position '+(p.ribbonAt+1)+' sur 5';q('#wrap-paper').value=p.paper;q('#wrap-ribbon').value=p.ribbon;update();}
  stage.querySelectorAll('[data-fold]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.fold);if(p.foldCount===4){setStatus('Le paquet est plié. Ajustez son ruban puis décorez-le.');return;}if(i!==[0,2,1,3][p.foldCount]){setStatus('Ce pli doit passer après le suivant. Alba garde l’ordre : gauche, bas, droite, haut.');return;}p.folds[p.foldCount++]=i;VillageAudio.effect('touch');paint();});q('#wrap-paper').onchange=e=>{p.paper=e.target.value;paint();};q('#wrap-ribbon').onchange=e=>{p.ribbon=e.target.value;paint();};q('#ribbon-left').onclick=()=>{p.ribbonAt=Math.max(0,p.ribbonAt-1);paint();};q('#ribbon-right').onclick=()=>{p.ribbonAt=Math.min(4,p.ribbonAt+1);paint();};q('#wrap-decoration').onclick=()=>{if(p.foldCount<4||p.ribbonAt!==2){setStatus('Terminez les quatre plis et placez le ruban au centre avant la décoration.');return;}p.decorated=true;paint();setStatus('Un paquet plié, noué et décoré. Le ruban gaufré vous attend à l’établi.');};paint();
 }
 if(id==='objects'){
  const things=[['lanterne',.16,.61,'Près du bord gauche de l’établi, un objet garde une flamme.'],['ciseaux',.4,.72,'Au milieu de la table, deux anneaux servent à couper les rubans.'],['fauteuil',.75,.55,'À droite, près du feu, on peut s’asseoir sous un plaid.']];stage.innerHTML='<div class="search-viewport"><div class="search-plane"><img src="v2-integrated/assets/chalet-desktop.avif" alt="Le Chalet entier : lanterne à gauche sur la table, ciseaux au centre, fauteuil près du feu à droite">'+things.map(([name,x,y],i)=>`<button class="search-hotspot" data-find="${i}" style="left:${x*100}%;top:${y*100}%" aria-label="Examiner la zone ${i+1} du Chalet"></button>`).join('')+'</div></div>';controls.innerHTML='<p>Trouvez une lanterne, les ciseaux et le fauteuil. Touchez les objets dans la photographie.</p><div id="objects-found"></div><button id="objects-hint">Un indice d’Alba</button><details><summary>Explorer par descriptions, sans recherche visuelle</summary>'+things.map((t,i)=>`<label>${t[3]}<select data-find-answer="${i}"><option value="">Choisir l’objet</option>${['lanterne','ciseaux','fauteuil','livre'].map(n=>`<option>${n}</option>`).join('')}</select></label>`).join('')+'</details>';
  function paint(){stage.querySelectorAll('[data-find]').forEach((b,i)=>{b.classList.toggle('found',p.found[i]);b.textContent=p.found[i]?'✓':'';});q('#objects-found').textContent='Retrouvés : '+things.filter((t,i)=>p.found[i]).map(t=>t[0]).join(', ');update();}
  function find(i){p.found[i]=true;VillageAudio.effect('touch');paint();setStatus('Alba : vous avez retrouvé '+things[i][0]+'.');}stage.querySelectorAll('[data-find]').forEach(b=>b.onclick=e=>{e.stopPropagation();find(Number(b.dataset.find));});stage.querySelector('.search-plane').onclick=()=>setStatus('Ce n’est pas encore l’objet recherché. Observez la table et le coin du feu.');controls.querySelectorAll('[data-find-answer]').forEach(s=>s.onchange=()=>{const i=Number(s.dataset.findAnswer);if(s.value===things[i][0])find(i);else setStatus('Cet objet ne correspond pas à la description. Relisez l’indice sans pénalité.');});q('#objects-hint').onclick=()=>setStatus(things.find((t,i)=>!p.found[i])?.[3]||'Les trois objets ont retrouvé leur place dans votre carnet.');paint();
 }
 update();VillageAudio.setRoom(a.place==='tree'?'village':a.place);
 }
 let greetedSanta = false;
 function meetSanta(trigger=document.activeElement){
  origin=trigger;
  if(!state.chapters.tree)return locked('tree');
  const key='vdl-rencontre-noel-session';
  try { greetedSanta ||= sessionStorage.getItem(key)==='1'; } catch {}
  if(greetedSanta){
   shell('Près du feu', '<div class="santa-dialogue"><p>Le Père Noël vous a gardé une place à l’établi.</p><button id="santa-return-bench">Retrouver mon établi</button></div>', 'santa');
   q('#santa-return-bench').onclick=arrive;
   VillageAudio.setRoom('santa');
   return;
  }
  greetedSanta=true;
  try { sessionStorage.setItem(key,'1'); } catch {}
  let page=0;const show=()=>{const story=VillageStory.santaWelcome(state),s=story[page];shell(s.title,`<div class="santa-dialogue"><p>${esc(s.text)}</p><button id="santa-dialogue-next">${page===story.length-1?'Entrer au Grand Atelier':'Près du feu, la suite →'}</button><button id="santa-dialogue-skip">Passer l’accueil et rejoindre l’établi</button><p class="dialogue-page">${page+1} / ${story.length}</p></div>`,'santa');q('#santa-dialogue-next').onclick=()=>{if(page<story.length-1){page++;show();}else arrive();};q('#santa-dialogue-skip').hidden=page===story.length-1;q('#santa-dialogue-skip').onclick=arrive;};function arrive(){S.completeChapter('santa',state);S.visit(state,'santa');persist();workshop();}show();VillageAudio.setRoom('santa');}
 function workshop(trigger=origin||document.activeElement){if(!state.chapters.tree)return locked('tree');if(dialog.open)leave();if(document.querySelector('#recovery-stage')?.open)RecoveryExperience.close();GrandAtelier.open(trigger);}
 function studio(trigger){
  if(!state.chapters.tree)return locked('tree');
  if(dialog.open)leave();
  if(document.querySelector('#recovery-stage')?.open)RecoveryExperience.close();
  if(trigger?.isConnected)trigger.focus({preventScroll:true});
  VillageAudio.setRoom('studio');VillageStudio.open(state);
 }
 function gallery(){
  view={kind:'gallery'};const items=GrandAtelier.items(),rewards=S.rewards(state);
  shell('Galerie des souvenirs','<div class="souvenir-gallery"><section><h2>Créations conservées</h2><div class="gallery-items"></div></section><section><h2>Matières et récompenses</h2><ul class="gallery-rewards"></ul></section><button id="gallery-studio">Retrouver ma carte au Studio</button></div>');
  const list=q('.gallery-items');
  const labels={card:'Carte',letter:'Lettre',lantern:'Lanterne',snowglobe:'Boule à neige','surprise-box':'Coffret',constellation:'Carte du ciel','musical-memory':'Partition'};
  // Only render proofs when they enter the gallery viewport. Keep a single full-size buffer.
  const pending=new Map(),buffer=document.createElement('canvas');let rendering=Promise.resolve(),active=true;
  function paintPreview(button){
   const item=pending.get(button);if(!item)return;pending.delete(button);
   rendering=rendering.then(async()=>{
    if(!active)return;await VillageGiftRenderer.render(buffer,item.config,null);if(!active)return;
    const thumb=button.querySelector('canvas');thumb.width=184;thumb.height=Math.round(184*buffer.height/buffer.width);
    thumb.getContext('2d').drawImage(buffer,0,0,thumb.width,thumb.height);thumb.hidden=false;
   }).catch(()=>{}); // The saved creation is accessible through its title even if an image is unavailable.
  }
  const observer=window.IntersectionObserver?new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){observer.unobserve(e.target);paintPreview(e.target)}},{root:dialog}):null;
  dispose=()=>{active=false;observer?.disconnect();pending.clear()};
  for(const item of items){
   const button=document.createElement('button');button.dataset.creation=item.id;
   button.innerHTML='<canvas hidden aria-hidden="true"></canvas><span class="gallery-entry"><small></small><strong></strong><span></span></span>';
   button.querySelector('small').textContent=labels[item.config.family];
   button.querySelector('strong').textContent=item.config.title||'Création sans titre';
   button.querySelector('.gallery-entry>span').textContent=(item.config.wrapped?'Prête à offrir':'Reprendre à l’établi')+(item.config.photoExpected?' · photo à rechoisir':'');
   button.onclick=()=>{leave();GrandAtelier.open(origin,{id:item.id,step:item.config.wrapped?4:2})};list.append(button);
   const variant=document.createElement('button');variant.type='button';variant.textContent='Préparer une variante';variant.setAttribute('aria-label','Préparer une variante de '+(item.config.title||'ce cadeau'));
   variant.onclick=()=>{leave();GrandAtelier.open(origin,{id:item.id,step:2,variant:true})};list.append(variant);
   pending.set(button,item);if(observer)observer.observe(button);else paintPreview(button);
  }
  if(!items.length)list.textContent='Les cadeaux que vous conservez à l’établi apparaîtront ici.';
  const ul=q('.gallery-rewards');for(const reward of rewards){const li=document.createElement('li');li.textContent=reward.label;ul.append(li)}
  if(!rewards.length){const li=document.createElement('li');li.textContent='Les premières matières vous attendent dans les maisons.';ul.append(li)}
  q('#gallery-studio').onclick=()=>studio(origin);
 }
 function routeClick(e){const b=e.target.closest('[data-chapter],[data-scene-action],[data-recovery-chapter],#hero-action,#meet-santa,#show-tree,#santa-meeting,#santa-studio,#finale-studio-new,#open-studio');if(!b)return false;e.preventDefault();e.stopImmediatePropagation();origin=b;if(['open-studio','santa-studio','finale-studio-new'].includes(b.id))studio(b.closest('dialog')?document.querySelector('#open-studio'):b);else if(['meet-santa','santa-meeting'].includes(b.id))meetSanta(b);else if(b.id==='hero-action')state.chapters.tree?workshop():quest(model.getHero(state).next,b);else if(b.id==='show-tree')quest('tree',b);else visit(b.dataset.chapter||b.dataset.sceneAction||b.dataset.recoveryChapter,b);return true;}
 function refresh(){document.querySelector('#explore-streets').hidden=!S.canEnter('tree',state);const started=Object.values(state.chapters).some(Boolean)||state.adventure.visited.length>0;document.querySelector('#hero-action').textContent=state.chapters.tree?'Revenir au Grand Atelier':started?'Reprendre mon aventure':'Commencer l’aventure';document.querySelector('#hero-description').textContent=state.chapters.tree?'Les fenêtres brillent de nouveau. Près du feu, vos lettres et vos lanternes attendent les mains qui les recevront.':'Une lettre chez Mira, un éclat de givre chez Éloi, un ruban chez Alba. De maison en maison, votre cadeau prend forme.';document.querySelector('#scene-frame')?.classList.toggle('collective-lit',state.adventure.activities.collective.complete);}
 function chapterWon(key){setTimeout(()=>{const host=document.querySelector('#mission-outcome');if(!host||!state.chapters[key]||host.querySelector('.chapter-reward'))return;const a=A.all.find(a=>a.main&&a.place===key),div=document.createElement('div');div.className='chapter-reward';div.textContent=a.rewardLabel+' · conservé dans le Carnet des Lumières. ';const b=document.createElement('button');b.textContent='Découvrir les autres activités de cette maison';b.onclick=()=>visit(key);div.append(b);host.append(div);},0);}
 const bookButton=document.querySelector('#open-journal')||document.createElement('button');bookButton.id='open-journal';bookButton.className='text-button';bookButton.textContent='Carnet';bookButton.onclick=()=>{origin=bookButton;book();};document.querySelector('.header-actions').append(bookButton);
 document.querySelector('#open-souvenirs').onclick=e=>{origin=e.currentTarget;gallery()};
 const streetButton=document.querySelector('#explore-streets');streetButton.onclick=()=>{origin=streetButton;square();};
 document.addEventListener('click',routeClick,true);document.addEventListener('village:view',refresh);dialog.addEventListener('cancel',e=>{e.preventDefault();leave();});refresh();return {visit,activity,book,gallery,meetSanta,workshop,quest,square,routeClick,chapterWon,refresh,get view(){return view;}};
})();
