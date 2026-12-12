import {preview, choice, edit} from './empreinte.mjs';
import {mountChromatic,profiles} from '../design-system/chromatic.mjs';
import {Session,fresh,lessons,openPlan,guidance,issue,nodeName} from './session.mjs';
import {board,updateBoard,edgeLabel,edgeState,status} from './plateau.mjs';
import {connect} from './storage.mjs';
const titles=['La première fenêtre','Deux maisons à veiller','Le détour des fondeurs'];
const briefs=['Ouvrez le conduit du Moulin pour éclairer la Poste.','La Poste veille déjà. Éclairez le Chalet sans dépasser la capacité du Beffroi.','Le passage direct est condamné. Faites parvenir deux unités à la Poste et une au Chalet.'];
let recovery=null,conflictCopy=null;
export async function mount(host,back,current){
 let db,revision=0,session,message='',locked=false,pending=Promise.resolve(),alive=true,degree=0,selected='',onscreen=true;
 try{if(recovery)throw Error();db=await connect();const row=await db.load();revision=row.revision;session=new Session(row.data);}
 catch{db?.close();db=null;session=new Session(recovery);message='Reprise sur disque indisponible. Votre partie reste en mémoire. Exportez-la avant de quitter le Village.';}
 if(!current()){db?.close();return ()=>{};}
 const witnesses=document.documentElement.dataset.materials!=='public';
 const abort=new AbortController(),opts={signal:abort.signal},q=s=>host.querySelector(s);
 host.innerHTML='<button data-back>← Revenir</button><header class="entete"><div class="chroma" aria-hidden="true"></div><div class="titre"><small>Passage des Échoppes · Atelier d’Éloi</small><h1 id="reseau-title">Le Réseau <em>des Lumières</em></h1><p id="brief"></p></div><img loading="eager" sizes="(max-width:680px) 100vw, 500px" alt="Le bois, les cuivres et la verrière de l’atelier"></header><section class="etabli"><div class="plan"><header><h2 id="lesson"></h2><strong id="supply"></strong></header><div id="carte"></div><figure id="detail-mira" hidden><div><img id="maitre-mira" width="512" height="512" alt="Poste de Mira, baie à six carreaux et porte cintrée"><img id="verre-mira" hidden alt=""></div><figcaption>Poste de Mira · lecture du vitrage</figcaption></figure><p id="inspection"></p><label>Inspecter un lieu <select id="lieu"></select></label><button data-do="link">Relier deux lieux</button></div><section class="vannes"><h2>Vannes de distribution</h2><label id="filtre-vannes">Afficher <select><option value="all">Toutes les vannes</option><option value="station">Les vannes du lieu inspecté</option></select></label><div id="edges"></div></section></section><section class="console"><p id="echo" role="status"></p><p id="cause"></p><div class="outils"><button data-do="finish">Valider le réseau</button><button data-do="undo">Annuler</button><button data-do="redo">Rétablir</button><button data-do="hint">Indice</button><button data-do="pause"></button></div></section><section id="recu" hidden><h2 tabindex="-1">Les fenêtres veillent.</h2><p></p><button data-do="compose">Composer mon souvenir</button><button data-do="next">Continuer le parcours</button></section><details id="choices"><summary>Leçons et défis libres</summary><label>Plan <select id="level"><option value="1">La première fenêtre</option><option value="2">Deux maisons à veiller</option><option value="3">Le détour des fondeurs</option><option value="open">Défi libre</option></select></label><div id="open-settings"><label>Difficulté <select id="tier"><option value="1">Initiation</option><option value="2" selected>Partage</option><option value="3">Équilibres</option></select></label><label>Graine <input id="seed" type="number" min="0" max="4294967295" step="1" value="2026"></label><button data-do="draw">Tirer une nouvelle graine</button></div><button data-do="new">Commencer ce défi</button><button data-do="replay">Rejouer le même défi</button></details><details id="carnet"><summary>Empreintes et sauvegarde</summary><div id="prints"></div><section id="comparaison" hidden><h3>Comparer deux solutions du même plan</h3><label>Première empreinte <select id="trace-a"></select></label><label>Seconde empreinte <select id="trace-b"></select></label><p id="ecart" role="status"></p><div id="diptyque"></div></section><section id="creation" hidden></section><button data-do="export">Exporter la tentative (un fichier)</button><button data-do="rescue" hidden>Exporter la tentative en conflit</button><label>Importer une tentative <input id="import" type="file" accept=".json,application/json"></label><fieldset><legend>Son de la Table</legend><button data-do="audio">Son du Village</button><label><input id="bruitages" type="checkbox" checked> Bruitages mécaniques</label><label><input id="carillon" type="checkbox" checked> Carillon des fenêtres</label></fieldset><p>Annuler revient au dernier point de reprise. Le moteur en crée un tous les 256 événements.</p></details><p role="status" id="saving"></p>';
 function setText(el,value){if(el.textContent!==value)el.textContent=value;}
 const photo=q('.entete img');
 if(witnesses)photo.srcset='/v5/design-lab/images/verriere-640.webp 640w, /v5/design-lab/images/verriere-1200.webp 1200w';
 photo.src=witnesses?'/v5/design-lab/images/verriere-1200.webp':'/v5/reseau/photos/workshop-desktop.jpg';
 const narrow=matchMedia('(max-width:680px)');
 const a=()=>session.current;
 narrow.addEventListener('change',()=>{q('#carte').innerHTML=board(a(),narrow.matches,witnesses);paint();},opts);
 let writeTicket=0;
 const say=s=>{if(alive)setText(q('#saving'),s);};
 const feedback=s=>setText(q('#echo'),s);
 function save(){
  const ticket=++writeTicket,data=session.pack();
  if(!db){recovery=data;say(message);return;}
  say('Enregistrement en cours…');
  pending=pending.then(async()=>{
   if(locked)return;
   if(!db){recovery=data;return;}
   try{const row=await db.save(revision,data);revision=row.revision;if(ticket===writeTicket)say('Partie enregistrée sur cet appareil.');}
   catch(e){locked=e.code==='CONFLICT';if(locked)conflictCopy=session.current.serialize();if(!locked){db.close();db=null;recovery=data;}message=e.code==='CONFLICT'?'Une autre fenêtre a enregistré une version plus récente. Exportez votre tentative puis rouvrez l’établi.':'Écriture impossible. Jeu en mémoire. Exportez la tentative avant de quitter.';say(message);if(alive)paint();}
  });
 }
 let departure=null;
 function chooseDestination(){
  const id=q('#lieu').value;
  if(departure===null){
   departure=id;q('[data-do=link]').textContent='Choisir l’arrivée';
   feedback('Depuis '+nodeName(id)+', sélectionnez le lieu d’arrivée, puis confirmez.');return;
  }
  const from=departure;
  departure=null;q('[data-do=link]').textContent='Relier deux lieux';
  const links=a().result.edges.filter(e=>e.from===from&&e.to===id&&!e.locked);
  if(links.length===1){q('button[data-edge="'+links[0].id+'"]').click();return;}
  if(links.length>1){feedback('Plusieurs vannes relient ces lieux. Choisissez le calibre dans la distribution.');q('button[data-edge="'+links[0].id+'"]').focus();return;}
  feedback('Aucune vanne disponible de '+nodeName(from)+' vers '+nodeName(id)+'.');
 }
 function filterValves(){
  const place=q('#lieu').value,local=q('#filtre-vannes select').value==='station';
  for(const edge of a().result.edges){const b=q('button[data-edge="'+edge.id+'"]');if(b)b.hidden=local&&edge.from!==place&&edge.to!==place;}
 }
 q('#filtre-vannes select').onchange=filterValves;
 function inspect(){const n=a().result.nodes.find(x=>x.id===q('#lieu').value);const mira=n&&nodeName(n.id)==='Poste',glass=q('#verre-mira');
  q('#detail-mira').hidden=!mira;
  if(mira&&!q('#maitre-mira').hasAttribute('src'))q('#maitre-mira').src=witnesses?'/v5/design-system/media/mira.webp':'/v5/reseau/photos/post-desktop.jpg';
  glass.hidden=!witnesses||!mira||n.received===0;
  if(!glass.hidden){
   const path='/v5/design-system/media/mira-'+Math.min(100,Math.ceil(4*n.received/n.capacity)*25)+'.webp';
   if(glass.getAttribute('src')!==path)glass.src=path;
  }
  if(n)setText(q('#inspection'),nodeName(n.id)+' · '+status(n)+' · reçu '+n.received+' · envoyé '+n.sent+' · capacité '+n.capacity);}
 function paint(rebuild=false){
  const t=a(),r=t.result,d=t.challenge,lesson=d.id.startsWith('lesson-'),running=t.phase==='running'&&!locked;
  if(rebuild)q('#brief').textContent=lesson?briefs[d.tier-1]:'Choisissez comment répartir la lumière entre les maisons. Plusieurs trajets sont possibles.';
  if(rebuild)q('#lesson').textContent=lesson?titles[d.tier-1]:'Réseau libre · '+d.seed;
  const homes=r.nodes.filter(n=>n.type==='home');setText(q('#supply'),homes.filter(n=>n.received===n.capacity).length+' / '+homes.length+' maisons');
  if(rebuild)q('#carte').innerHTML=board(t,narrow.matches,witnesses);else updateBoard(q('#carte'),r,selected);
  if(rebuild){departure=null;q('[data-do=link]').textContent='Relier deux lieux';degree=0;selected='';q('#lieu').replaceChildren(...r.nodes.map(n=>new Option(nodeName(n.id),n.id)));q('#edges').replaceChildren(...r.edges.map(e=>{const b=document.createElement('button');b.dataset.edge=e.id;return b;}));q('#level').value=lesson?d.tier:'open';if(!lesson){q('#seed').value=d.seed;q('#tier').value=d.tier;}q('#open-settings').hidden=lesson;}
  inspect();if(rebuild)filterValves();q('[data-do=rescue]').hidden=!conflictCopy;
  for(const [i,b] of [...q('#edges').children].entries()){const e=r.edges[i];const label=edgeLabel(e)+' · '+edgeState(e)+' · '+e.flow+'/'+e.capacity;if(b.textContent!==label)b.textContent=label;const disabled=!running||e.locked;if(b.disabled!==disabled)b.disabled=disabled;
   if(b.getAttribute('aria-pressed')!==String(e.active))b.setAttribute('aria-pressed',String(e.active));
   if(b.dataset.selected!==String(e.id===selected))b.dataset.selected=String(e.id===selected);}
  setText(q('#cause'),r.issues.map(issue).join(' ')||(t.phase==='finished'?'Réseau certifié.':'Toutes les maisons reçoivent leur part.'));
  for(const [id,disabled] of Object.entries({link:!running,undo:!running||!t.canUndo,redo:!running||!t.canRedo,hint:!running,finish:!running,pause:locked||t.phase==='finished',replay:locked,new:locked,next:locked}))q('[data-do="'+id+'"]').disabled=disabled;
  setText(q('[data-do=pause]'),t.phase==='paused'?'Reprendre':'Pause');q('#import').disabled=locked;
  host.dataset.phase=t.phase;q('#recu').hidden=t.phase!=='finished';if(t.receipt)q('#recu p').textContent=t.receipt.units+' unités distribuées · '+t.receipt.drawing.edges.length+' conduits · empreinte certifiée.';
  q('[data-do=next]').hidden=!lesson||d.tier===3;
  if(rebuild||t.phase==='finished'){const prints=session.prints();q('#prints').replaceChildren(...prints.map((m,i)=>{const el=document.createElement('details'),s=document.createElement('summary'),p=document.createElement('p');s.textContent='Empreinte '+(i+1)+' · '+m.challengeId;p.textContent=m.drawing.edges.map(e=>edgeLabel(e)+' ('+e.units+')').join(' · ')+' · Tentative '+m.attemptId;el.append(s,p,choice(host,m));el.ontoggle=()=>{if(el.open && !el.querySelector('canvas'))p.before(preview(m));};return el;}));
  compareMenu(prints);}
  motion();
 }
 let comparison=[];
 function compareMenu(prints){
  comparison=prints.filter(p=>prints.some(q=>q.challengeId===p.challengeId&&q.attemptId!==p.attemptId));
  q('#comparaison').hidden=!comparison.length;
  if(!comparison.length)return;
  const menu=q('#trace-a');
  menu.replaceChildren(...comparison.map(p=>new Option(p.challengeId+' · tentative '+(prints.indexOf(p)+1),p.attemptId)));
  menu.value=comparison.at(-1).attemptId;
  menu.onchange=comparePartners;
  comparePartners();
 }
 function comparePartners(){
  const first=comparison.find(p=>p.attemptId===q('#trace-a').value);
  const peers=comparison.filter(p=>p.challengeId===first.challengeId&&p!==first);
  const menu=q('#trace-b');
  menu.replaceChildren(...peers.map(p=>new Option('Tentative '+(comparison.indexOf(p)+1)+' · '+p.attemptId.slice(0,8),p.attemptId)));
  function describe(){
   const second=peers.find(p=>p.attemptId===menu.value);
   const diptych=q('#diptyque');diptych.replaceChildren();
   for(const [index,print] of [first,second].entries()){
    const figure=document.createElement('figure'),caption=document.createElement('figcaption');
    caption.textContent='Solution '+(index+1)+' · pointillés pour les liaisons différentes';
    figure.append(preview(print,{},index===0?second:first),caption,choice(host,print));diptych.append(figure);
   }
   const firstFlows=new Map(first.drawing.edges.map(e=>[e.id,e.units]));
   const secondFlows=new Map(second.drawing.edges.map(e=>[e.id,e.units]));
   const segments=new Map([...first.drawing.edges,...second.drawing.edges].map(e=>[e.id,e]));
   const lines=Array.from(segments.values(),e=>edgeLabel(e)+' (calibre '+e.units+') : '+(firstFlows.get(e.id)||0)+' / '+(secondFlows.get(e.id)||0));
   q('#ecart').textContent='Unités livrées, première puis seconde empreinte. '+lines.join(' · ');
  }
  menu.onchange=describe;describe();
 }
 const surface=q('.chroma');
 const light=mountChromatic(surface,{layers:1,profile:'leger'});
 let lightingKey='';
 const mq=matchMedia('(prefers-reduced-motion: reduce)');
 function motion(){const mode=document.documentElement.dataset.effects;host.dataset.still=String(!onscreen||document.hidden||a().phase==='paused'||document.documentElement.dataset.ambiencePaused==='true'||['off','reduced'].includes(mode)||(mode!=='full'&&mq.matches));const palette=a().phase==='finished'?'noel':a().challenge.id.startsWith('lesson-')?['givre','laiton','nuit'][a().challenge.tier-1]:'nuit';
 const key=palette+host.dataset.still;
 if(key!==lightingKey){lightingKey=key;light.configure({...profiles[a().phase==='finished'?'celebration':'immersive'],palette,motion:host.dataset.still==='true'?'static':'normal'});}}
 const prefs=new MutationObserver(motion);prefs.observe(document.documentElement,{attributes:true,attributeFilter:['data-effects','data-ambience-paused']});
 const observer=new IntersectionObserver(([v])=>{onscreen=v.isIntersecting;motion();});observer.observe(host);
 const surfaces=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries)target.toggleAttribute('data-outside-view',!isIntersecting);
 },{root:host});
 surfaces.observe(q('#carte'));surfaces.observe(surface);
 mq.addEventListener('change',motion,opts);document.addEventListener('visibilitychange',motion,opts);
 function sound(kind){const channel=['lantern','crystal'].includes(kind)?'#carillon':'#bruitages';
  if(!onscreen||document.hidden||a().phase==='paused'||!q(channel).checked)return;
  try{if(window.VillageAudio?.enabled())VillageAudio.effect(kind);}catch{/* Le geste moteur reste acquis si la sortie audio disparaît. */}}
 const replaceOK=()=>a().phase==='finished'||a().revision<=1||confirm('Commencer une autre tentative ? Exportez d’abord celle-ci si vous souhaitez la retrouver.');
 function change(next){session.replace(next);paint(true);feedback('Nouvelle tentative.');save();q('#choices').open=false;}
 host.addEventListener('click',e=>{
  const el=e.target.closest('button,[data-pipe],[data-station]');if(!el)return;
  try{
   if(el.hasAttribute('data-back'))return back();
   if(el.dataset.station){q('#lieu').value=el.dataset.station;inspect();filterValves();return;}
   const id=el.dataset.do,t=a();
   if(id==='audio'){document.querySelector('#sound-toggle')?.click();feedback('Réglage audio transmis au Village.');return;}
   if(id==='export'||id==='rescue'){const raw=id==='rescue'?conflictCopy:t.serialize();const url=URL.createObjectURL(new Blob([raw],{type:'application/json'}));const l=document.createElement('a');l.href=url;l.download='reseau-'+JSON.parse(raw).id+'.json';l.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return;}
   if(id==='compose'){q('#carnet').open=true;edit(host,session.prints().find(p=>p.attemptId===t.id));return;}
   if(locked)return;
   if(id==='link'){chooseDestination();return;}
   if(id==='draw'){q('#seed').value=crypto.getRandomValues(new Uint32Array(1))[0];feedback('Graine prête. Commencez le défi pour quitter cette tentative.');return;}
   if(id==='new'||id==='next'||id==='replay'){
    if(!replaceOK())return;const level=q('#level').value;
    if(id==='new'&&level==='open'&&(!q('#seed').checkValidity()||!q('#seed').value))throw Error('Choisissez une graine entière entre 0 et 4 294 967 295.');
    const plan=id==='next'?lessons[t.challenge.tier]:id==='replay'?t.challenge:level==='open'?openPlan(Number(q('#seed').value),Number(q('#tier').value)):lessons[Number(level)-1];
    change(fresh(plan));return;
   }
   if(id==='hint'){feedback(guidance(t,Math.min(++degree,3)));return;}
   if(id==='finish'){if(!t.result.win){feedback(issue(t.result.issues[0]));sound('wood');return;}session.finish();sound('crystal');feedback('Le réseau est stable. Votre tracé est certifié.');}
   else if(['pause','undo','redo'].includes(id)){t.act({type:id==='pause'&&t.phase==='paused'?'resume':id});feedback(t.phase==='paused'?'Partie en pause.':id==='undo'?'Dernier geste annulé.':'État du réseau actualisé.');}
   else if(el.dataset.edge||el.dataset.pipe){const edge=t.result.edges.find(x=>x.id===(el.dataset.edge||el.dataset.pipe));if(edge.locked||t.phase!=='running')return;const before=t.result.nodes;selected=edge.id;t.act({type:'switch',edge:edge.id,on:!edge.active});const after=t.result.edges.find(x=>x.id===edge.id);const changes=t.result.nodes.flatMap((node,i)=>node.received===before[i].received?[]:[nodeName(node.id)+' reçoit '+node.received+' / '+node.capacity]);
    feedback(edgeLabel(after)+' · '+edgeState(after)+' · débit '+after.flow+'. '+changes.join(' · '));sound(after.flow?'lantern':after.active?'seal':'wood');}
   else return;
   degree=0;paint();save();
   if(id==='finish')q('#recu h2').focus({preventScroll:false});
  }catch(err){
   if(err.code==='LEDGER_FULL'){
    q('#carnet').open=true;
    feedback('Registre plein : les 64 victoires restent consultables. Cette tentative reste jouable. Exportez-la individuellement.');
    q('[data-do=export]').focus();
   }else feedback(err.message);
  }
 },opts);
 host.addEventListener('error',e=>{
  const station=e.target.closest?.('[data-station]');
  if(station&&e.target.classList.contains('maquette'))station.classList.add('manquant');
 },{...opts,capture:true});
 q('#level').onchange=()=>{q('#open-settings').hidden=q('#level').value!=='open';};q('#lieu').onchange=()=>{inspect();filterValves();};
 q('#import').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{if(f.size>48000)throw Error('Fichier trop volumineux.');const initial=a().serialize(),raw=await f.text();if(!alive||locked||initial!==a().serialize()||!replaceOK())return;session.import(raw);paint(true);save();feedback('Tentative vérifiée et restaurée.');}catch(err){if(alive)feedback(err.message);}};
 paint(true);feedback(a().phase==='paused'?'Reprenez votre tentative.':a().revision>1?'Votre tentative est restaurée.':'Éloi vous confie les vannes.');say(message);q('[data-back]').focus();
 return async()=>{alive=false;abort.abort();observer.disconnect();surfaces.disconnect();prefs.disconnect();light.destroy();await pending;db?.close();a().dispose();};
}
