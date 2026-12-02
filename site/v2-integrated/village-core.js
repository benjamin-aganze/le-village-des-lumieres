'use strict';
/* Source: activities.js */
(function(root){'use strict';
const rows=[
 ['seal','Messages et découvertes','wishes','Mira','Le sceau des souhaits',true,'Orienter trois repères du cachet','seal','Cachet de Mira','Trois boutons de rotation et états textuels'],
 ['mail','Messages et découvertes','wishes','Mira','Le courrier égaré',false,'Associer trois lettres grâce à leurs indices','paper','Papier postal','Choisir une lettre puis une boîte au clavier'],
 ['ink','Messages et découvertes','wishes','Mira','L’encre invisible',false,'Éclairer six zones d’une lettre','secret','Formule secrète','Explorer les zones avec des boutons nommés'],
 ['mirrors','Lumière, formes et musique','snow','Éloi','Les miroirs d’hiver',true,'Orienter trois facettes et guider le rayon','crystal','Cristal d’Éloi','Rotation gauche/droite et indice textuel'],
 ['flake','Lumière, formes et musique','snow','Éloi','Le flocon parfait',false,'Construire six rayons symétriques selon un modèle','flake','Flocon personnel','Grille de dix-huit branches au clavier'],
 ['bells','Lumière, formes et musique','snow','Éloi','Les cloches du Nord',false,'Mémoriser puis reproduire une séquence visuelle et sonore facultative','melody','Mélodie du Nord','Notes et partition visuelles, sans exigence de tempo'],
 ['lantern','Objets et confection','gifts','Alba','La lanterne à assembler',true,'Orienter et ajuster trois parties de l’objet','lantern','Lanterne d’Alba','Sélection, rotation et placement par boutons'],
 ['wrap','Objets et confection','gifts','Alba','L’art d’emballer',false,'Plier dans le bon ordre, tendre le ruban et finir le paquet','ribbon','Ruban de velours','Étapes de pliage et réglage du ruban par boutons'],
 ['objects','Objets et confection','gifts','Alba','Les objets disparus',false,'Retrouver trois objets réellement situés dans le Chalet','ornament','Décoration du Chalet','Indices descriptifs et navigation clavier entre zones'],
 ['lantern-path','Place des Lumières','tree','Le Village','Le chemin des lanternes',false,'Choisir trois embranchements et retrouver le code lumineux du quartier','route','Itinéraire des lanternes','Plan schématique, embranchements nommés et choix clavier/tactiles'],
 ['constellation','Place des Lumières','tree','Éloi','La constellation d’hiver',false,'Relier cinq étoiles dans l’ordre qui compose votre figure','constellation','Constellation personnelle','Carte céleste SVG interactive, boutons nommés et indices progressifs'],
 ['collective','Place des Lumières','tree','Le Village','L’illumination collective',false,'Équilibrer trois relais qui alimentent quatre secteurs liés','collective-light','Accord de la Place','Relais natifs, niveaux des fenêtres et remise à zéro sans pénalité']
];
const consequences={'lantern-path':'Votre itinéraire garde un tracé propre à cette nuit; il devient le fil de la boule à neige.',constellation:'La constellation reliée est réutilisée telle quelle dans le cadeau céleste.',collective:'Votre réglage répartit réellement la lumière sur quatre secteurs de la Place.'};
const all=rows.map(([id,category,place,character,title,main,mechanic,reward,rewardLabel,accessible])=>Object.freeze({id,category,place,character,title,main,mechanic,reward,rewardLabel,accessible,replay:true,requires:place==='snow'?'wishes':place==='gifts'?'snow':null,progressKey:main?'chapters.'+place:'adventure.activities.'+id,success:main?'chapter-complete':'validated-'+id,narrative:consequences[id]||character+' garde une trace de votre geste.',visual:place,sound:id==='bells'?'north-bells':place}));
const get=id=>all.find(a=>a.id===id);
const mailTargets=v=>[[2,0,1],[1,2,0],[0,2,1]][v%3];
const flakePattern=v=>[[1,0,1],[1,1,0],[0,1,1]][v%3];
const bellSequence=v=>[[0,2,1,3],[1,3,0,2,1],[3,1,2,0]][v%3];
const lanternRoute=v=>[[1,2,0],[0,2,1],[2,1,0]][v%3];
const constellationSequence=v=>[[0,2,5,3,6],[1,4,2,7,5],[6,3,0,4,1]][v%3];
const relaySolution=v=>[[1,1,1],[2,0,1],[1,0,2]][v%3];
const relayTarget=v=>{const [a,b,c]=relaySolution(v);return [a,a+b,b+c,c];};
const bounded=(a,n,max)=>Array.from({length:n},(_,i)=>Number.isInteger(a?.[i])?Math.max(0,Math.min(max,a[i])):0);
function normalizeProgress(id,p={}){if(!p||typeof p!=='object'||Array.isArray(p))p={};const v=Number.isInteger(p.variant)?Math.max(0,p.variant)%3:0;const out={variant:v};
 if(id==='mail')out.assignments=Array.from({length:3},(_,i)=>Number.isInteger(p.assignments?.[i])&&p.assignments[i]>=0&&p.assignments[i]<3?p.assignments[i]:-1);
 if(id==='ink')out.revealed=Array.from({length:6},(_,i)=>p.revealed?.[i]===true);
 if(id==='flake')out.cells=bounded(p.cells,18,1);
 if(id==='bells')out.notes=Array.isArray(p.notes)?p.notes.filter(n=>Number.isInteger(n)&&n>=0&&n<4).slice(0,5):[];
 if(id==='wrap'){out.paper=['ivory','red','forest'].includes(p.paper)?p.paper:'ivory';out.folds=bounded(p.folds,4,3);out.foldCount=Number.isInteger(p.foldCount)?Math.max(0,Math.min(4,p.foldCount)):0;out.ribbon=['crimson','ivory','forest'].includes(p.ribbon)?p.ribbon:'crimson';out.ribbonAt=Number.isInteger(p.ribbonAt)?Math.max(0,Math.min(4,p.ribbonAt)):0;out.decorated=p.decorated===true;}
 if(id==='objects')out.found=Array.from({length:3},(_,i)=>p.found?.[i]===true);
 if(id==='lantern-path')out.path=Array.isArray(p.path)?p.path.filter(n=>Number.isInteger(n)&&n>=0&&n<3).slice(0,3):[];
 if(id==='constellation')out.stars=Array.isArray(p.stars)?p.stars.filter(n=>Number.isInteger(n)&&n>=0&&n<8).slice(0,5):[];
 if(id==='collective')out.relays=bounded(p.relays,3,2);
 return out;
}
function success(id,p){p=normalizeProgress(id,p);const equal=(a,b)=>a.length===b.length&&a.every((n,i)=>n===b[i]);
 if(id==='mail')return equal(p.assignments,mailTargets(p.variant));if(id==='ink')return p.revealed.every(Boolean);if(id==='flake')return p.cells.every((n,i)=>n===flakePattern(p.variant)[i%3]);if(id==='bells')return equal(p.notes,bellSequence(p.variant));if(id==='wrap')return p.foldCount===4&&equal(p.folds,[0,2,1,3])&&p.ribbonAt===2&&p.decorated;if(id==='objects')return p.found.every(Boolean);if(id==='lantern-path')return equal(p.path,lanternRoute(p.variant));if(id==='constellation')return equal(p.stars,constellationSequence(p.variant));if(id==='collective')return equal(p.relays,relaySolution(p.variant));return false;
}
const api=Object.freeze({all:Object.freeze(all),get,normalizeProgress,success,mailTargets,flakePattern,bellSequence,lanternRoute,constellationSequence,relaySolution,relayTarget});if(typeof module!=='undefined')module.exports=api;else root.VillageActivities=api;
})(globalThis);
;
/* Source: state.js */
(function(root){
'use strict';
const LEGACY_KEY='village-des-lumieres-v1', KEY='village-des-lumieres-v2';
const chapters=['wishes','snow','gifts','tree','santa','card'];
const registry=typeof module!=='undefined'?require('./activities.js'):root.VillageActivities;
function normalize(raw={}) {
 if (!raw || typeof raw !== "object" || Array.isArray(raw)) raw={};
 const s={schemaVersion:2,narrativeVersion:1,chapters:{},choices:{},finaleSeen:raw.finaleSeen===true,theme:['warm','aurora','golden'].includes(raw.theme)?raw.theme:'warm',audioPreference:{enabled:false,volume:.25}};
 for(const c of chapters)s.chapters[c]=(raw.schemaVersion===2?raw.chapters?.[c]:raw[c])===true;
 s.chapters.tree ||= s.finaleSeen;
 const choices=raw.schemaVersion===2?raw.choices||{}:raw;
 s.choices.wishText=typeof choices.wishText==='string'?choices.wishText.slice(0,160):'';
 s.choices.giftChoice=Number.isInteger(choices.giftChoice)&&choices.giftChoice>=0&&choices.giftChoice<3?choices.giftChoice:null;
 s.choices.dialogueTone=null;
 s.choices.intention=['comfort','wonder','sharing'].includes(choices.intention)?choices.intention:null;
 s.choices.winterMethod=['gentle','sparkling'].includes(choices.winterMethod)?choices.winterMethod:null;
 if(raw.audioPreference){s.audioPreference.enabled=raw.audioPreference.enabled===true;s.audioPreference.volume=Number.isFinite(raw.audioPreference.volume)?Math.max(0,Math.min(1,raw.audioPreference.volume)):.25;}
 s.recovery=normalizeRecovery(raw.recovery);if(!raw.recovery&&s.chapters.gifts){s.recovery.gift.kind=['star','globe','lantern'][s.choices.giftChoice]||'lantern';s.recovery.gift.fitted=[true,true,true];}
 s.adventure=normalizeAdventure(raw.adventure);
 return s;
}
function canEnter(chapter,s){
 if(!chapters.includes(chapter)||chapter==='card')return false;
 if(chapter==='santa')return s.chapters.tree===true;
 if(s.chapters[chapter])return true; // Preserve out-of-order V1 achievements.
 const index=chapters.indexOf(chapter);return chapters.slice(0,index).every(c=>s.chapters[c]);
}
function completeChapter(chapter,s,payload={}){
 if(!canEnter(chapter,s))return false;
 if(s.chapters[chapter])return true;
 if(chapter==='wishes'){if(typeof payload.wishText!=='string'||!payload.wishText.trim())return false;s.choices.wishText=payload.wishText.trim().slice(0,160);}
 if(chapter==='gifts'){if(!Number.isInteger(payload.giftChoice)||payload.giftChoice<0||payload.giftChoice>2)return false;s.choices.giftChoice=payload.giftChoice;}
 if(chapter==='wishes'&&['comfort','wonder','sharing'].includes(payload.intention))s.choices.intention=payload.intention;
 if(chapter==='snow'&&['gentle','sparkling'].includes(payload.winterMethod))s.choices.winterMethod=payload.winterMethod;
 s.chapters[chapter]=true;if(chapter==='tree')s.finaleSeen=true;return true;
}
// Revisits update controlled choices, never chapter rewards or prerequisites.
function choose(chapter,s,code) {
 if(!canEnter(chapter,s))return false;
 if(chapter==='wishes'&&['comfort','wonder','sharing'].includes(code))s.choices.intention=code;
 else if(chapter==='snow'&&['gentle','sparkling'].includes(code))s.choices.winterMethod=code;
 else if(chapter==='gifts'&&s.chapters.gifts&&Number.isInteger(code)&&code>=0&&code<3)s.choices.giftChoice=code;
 else return false;
 return true;
}
function setTheme(s,theme) {
 if(!['warm','aurora','golden'].includes(theme))return false;
 s.theme=theme;return true;
}
function getAvailableInteractions(s){return chapters.slice(0,4).map(chapter=>({chapter,available:canEnter(chapter,s),complete:s.chapters[chapter]}));}
// The next unfinished chapter is derived from the same progression guards.
function getHero(s) {
 const count=['wishes','snow','gifts'].filter(c=>s.chapters[c]).length;
 const next=s.chapters.tree?'tree':getAvailableInteractions(s).find(c=>c.available&&!c.complete)?.chapter||'tree';
 const entries=[
  ['Une lumière commence avec toi.', 'La Poste attend ton souhait. Il ouvrira le chemin vers les Flocons, puis les Cadeaux.'],
  ['Une première maison veille.', 'L’éclat des souhaits brille. Réveille maintenant l’Atelier des flocons.'],
  ['L’hiver retrouve son souffle.', 'Deux éclats brillent. Le Chalet des cadeaux peut maintenant ouvrir ses portes.'],
  ['Trois éclats. Un dernier geste.', 'Les maisons sont réveillées. Confie leurs trois éclats au Grand Sapin.']
 ];
 const sparse=!['wishes','snow','gifts'].slice(0,count).every(c=>s.chapters[c]);
 const sparseText={wishes:'Tes éclats brillent toujours. Rejoins la Poste pour poursuivre le fil des lumières.',snow:'Tes éclats brillent toujours. L’Atelier des flocons peut reprendre le fil de ton aventure.',gifts:'Tes éclats brillent toujours. Le Chalet des cadeaux t’attend.'};
 const [title,description]=s.chapters.tree?['Tu as rallumé le village.', 'La lumière relie à nouveau les trois maisons. Revois la finale ou garde une carte de cette nuit.']:sparse?['Tes lumières sont toujours là.',sparseText[next]]:entries[count];
 const labels={wishes:'Entrer à la Poste',snow:'Réveiller les Flocons',gifts:'Ouvrir les Cadeaux',tree:s.chapters.tree?'Revoir la finale et ma carte':'Illuminer le Grand Sapin'};
 return {title,description,next,label:labels[next]};
}
function loadState(storage){
 for(const key of [KEY,LEGACY_KEY]){try{const raw=JSON.parse(storage.getItem(key));if(raw&&typeof raw==='object'&&!Array.isArray(raw)&&(key!==KEY||raw.schemaVersion===2))return normalize(raw);}catch{}}
 return normalize();
}
function saveState(storage,s){try{storage.setItem(KEY,JSON.stringify(s));return true;}catch{return false;}}
function countdown(now=new Date()){
 const target=new Date(now.getFullYear()+1,0,1);let seconds=Math.max(0,Math.ceil((target-now)/1000));
 const days=Math.floor(seconds/86400);seconds%=86400;const hours=Math.floor(seconds/3600);seconds%=3600;
 return {year:target.getFullYear(),days,hours,minutes:Math.floor(seconds/60),seconds:seconds%60};
}

function normalizeRecovery(raw={}){
 const r=raw&&typeof raw==='object'?raw:{};
 const triple=(v,max)=>Array.from({length:3},(_,i)=>Number.isInteger(v?.[i])?Math.max(0,Math.min(max,v[i])):0);
 return {version:1,seal:triple(r.seal,5),facets:triple(r.facets,3),gift:{kind:['lantern','globe','star'].includes(r.gift?.kind)?r.gift.kind:'lantern',finish:['brass','silver','copper'].includes(r.gift?.finish)?r.gift.finish:'brass',ribbon:['crimson','ivory','forest'].includes(r.gift?.ribbon)?r.gift.ribbon:'crimson',fitted:Array.from({length:3},(_,i)=>r.gift?.fitted?.[i]===true),rotation:triple(r.gift?.rotation,3)}};
}
function craft(s,section,value){
 if(!['seal','facets','gift'].includes(section))return false;
 s.recovery=normalizeRecovery({...s.recovery,[section]:value});return true;
}
function setWish(s,text){if(typeof text!=='string'||!canEnter('wishes',s))return false;s.choices.wishText=text.slice(0,160);return true;}

function normalizeAdventure(raw={}){if(!raw||typeof raw!=='object')raw={};const activities={};for(const a of registry.all.filter(a=>!a.main)){const r=raw.activities?.[a.id]||{};activities[a.id]={complete:r.complete===true,awardedVariant:Number.isInteger(r.awardedVariant)?Math.max(0,r.awardedVariant)%3:0,wins:Number.isInteger(r.wins)?Math.max(0,Math.min(999,r.wins)):r.complete?1:0,progress:registry.normalizeProgress(a.id,r.progress)};}return {version:1,visited:['wishes','snow','gifts','tree','santa'].filter(k=>Array.isArray(raw.visited)&&raw.visited.includes(k)),activities};}
function activityAvailable(s,id){const a=registry.get(id);return !!a&&canEnter(a.place,s);}
function activityComplete(s,id){const a=registry.get(id);return !!a&&(a.main?s.chapters[a.place]===true:s.adventure.activities[id].complete);}
function updateActivity(s,id,p){const a=registry.get(id);if(!a||a.main||!activityAvailable(s,id))return false;s.adventure.activities[id].progress=registry.normalizeProgress(id,p);return true;}
function finishActivity(s,id){if(!activityAvailable(s,id))return false;const a=registry.get(id);if(a.main)return activityComplete(s,id);const r=s.adventure.activities[id];if(!registry.success(id,r.progress))return false;if(!r.complete)r.wins++;r.complete=true;r.awardedVariant=r.progress.variant;return true;}
function replayActivity(s,id){const a=registry.get(id);if(!a||a.main||!activityAvailable(s,id))return false;const r=s.adventure.activities[id];r.progress=registry.normalizeProgress(id,{variant:(r.progress.variant+1)%3});return true;}
function visit(s,place){if(!canEnter(place,s))return false;if(!s.adventure.visited.includes(place))s.adventure.visited.push(place);return true;}
function rewards(s){return registry.all.filter(a=>activityComplete(s,a.id)).map(a=>({id:a.reward,label:a.rewardLabel,activity:a.id}));}
const api={activityAvailable,activityComplete,updateActivity,finishActivity,replayActivity,visit,rewards,normalizeAdventure,craft,normalizeRecovery,setWish,KEY,LEGACY_KEY,normalize,migrateLegacyState:normalize,canEnter,completeChapter,choose,setTheme,getAvailableInteractions,getHero,loadState,saveState,countdown};
if(typeof module!=='undefined')module.exports=api;else root.VillageState=api;
})(globalThis);
;
/* Source: narrative.js */
(function(root) {
'use strict';
// Authored local dialogue; no request or generated conversation at runtime.
const intentions={
 comfort:{label:'Apporter du réconfort',reaction:'Mira : « Je glisse ton souhait dans une enveloppe chaude. Éloi saura en faire une neige accueillante. »',snow:'Mira m’a confié ton envie de réconfort. Nous allons déposer la neige sans couvrir les traces de ceux qui rentrent.',finale:'Tu as choisi le réconfort : les fenêtres resteront un repère pour les retours tardifs.'},
 wonder:{label:'Semer l’émerveillement',reaction:'Mira : « Une enveloppe pour les yeux curieux. À l’Atelier, Éloi lui donnera du relief. »',snow:'Mira m’a parlé de ton envie d’émerveillement. Cherchons des flocons qui donnent envie de lever les yeux.',finale:'Tu as choisi l’émerveillement : chaque fenêtre invite à regarder un peu plus loin.'},
 sharing:{label:'Faire circuler le partage',reaction:'Mira : « Je laisse l’enveloppe ouverte. Éloi pourra prolonger ton geste jusqu’au prochain chalet. »',snow:'Mira m’a transmis ton envie de partage. Réparons la machine pour que chaque maison reçoive sa part de neige.',finale:'Tu as choisi le partage : la lumière passe désormais d’une maison à l’autre.'}
};
const methods={
 gentle:{label:'Déposer une neige douce',reaction:'Éloi : « Je règle les rouages au ralenti. Cinq flocons suffiront pour border le chemin du Chalet. »',gifts:'Éloi a bordé le chemin d’une neige douce.',finale:'Avec Éloi, tu as réparé la machine en choisissant une neige douce.'},
 sparkling:{label:'Dessiner des flocons scintillants',reaction:'Éloi : « Je tourne les lentilles vers la place. Rapporte cinq flocons : leurs facettes guideront Alba. »',gifts:'Éloi a dessiné des flocons scintillants pour guider les pas.',finale:'Avec Éloi, tu as réparé la machine en choisissant des flocons scintillants.'}
};
const giftReactions=[
 'Alba : « L’étoile gardera une place pour les rêves encore fragiles. Porte son éclat au Sapin. »',
 'Alba : « Ce givre gardera la trace des rencontres. Le Sapin attend ta dernière lumière. »',
 'Alba : « Ce ruban doré marque un commencement. Confie maintenant tes trois éclats au Sapin. »'
];
function snowEntry(s){return intentions[s.choices.intention]?.snow||'La Poste a retrouvé sa lumière. Ton souhait a permis de remettre les rouages en route. Retrouvons maintenant cinq flocons.';}
function giftEntry(s){
 const intent={comfort:'Mira m’a dit que tu voulais réconforter.',wonder:'Mira m’a parlé de ta curiosité.',sharing:'Mira m’a confié ton envie de partager.'}[s.choices.intention]||'La Poste a gardé ton souhait.';
 return intent+' '+(methods[s.choices.winterMethod]?.gifts||'Éloi a réparé la machine à neige.')+' À mon tour de te confier une lumière.';
}
const themes={
 warm:{label:'Noël chaleureux',welcome:'Une fenêtre allumée, un chemin vers les autres.'},
 aurora:{label:'Aurore boréale',welcome:'Sous l’aurore, chaque geste laisse une trace.'},
 golden:{label:'Réveillon doré',welcome:'Une nuit pour préparer ce qui commence.'}
};
// Derived from stable codes, never stored as competing progression flags.
function finale(s) {
 const gift=s.choices.giftChoice;
 const endings=[
  {title:'Des rêves ont trouvé leur place.',accent:'#f4d79a',gift:'Tu as confié au Sapin le cadeau étoilé : une place reste ouverte aux rêves qui grandissent.'},
  {title:'Des rencontres éclairent la nuit.',accent:'#aee9ef',gift:'Tu as confié au Sapin le cadeau givré : les rencontres laissent une trace dans la lumière.'},
  {title:'Une année s’ouvre en lumière.',accent:'#ffbc73',gift:'Tu as confié au Sapin le cadeau doré : les trois maisons accueillent ensemble ce qui commence.'}
 ];
 const ending=endings[gift]||{title:'Le village retrouve ses lumières.',accent:'#f4d79a',gift:'Le Chalet a retrouvé sa lumière. Ton éclat rejoint ceux de la Poste et de l’Atelier.'};
 return {...ending,
  intention:intentions[s.choices.intention]?.finale||'À la Poste, tu as confié un souhait à la nuit. Mira en garde la lumière.',
  winter:methods[s.choices.winterMethod]?.finale||'À l’Atelier, tes cinq flocons ont rendu son souffle à la machine.',
  codes:{intention:s.choices.intention,winterMethod:s.choices.winterMethod,giftChoice:gift}
 };
}
function alternative(s,index=0){
 const endings=[
 'Mira garde le souhait, Éloi veille sur le chemin et Alba confie sa lumière à la place.',
 'De la Poste au Chalet, trois gestes ont donné un peu de chaleur à la nuit.',
 'Une enveloppe, cinq flocons, un cadeau : leurs lumières se répondent entre les maisons.'
 ];
 const f=finale(s);return endings[((index%3)+3)%3]+' '+f.intention+' '+f.winter+' '+f.gift;
}
function craftSummary(s){
 const g=s.recovery?.gift||{},intent=s.choices.intention||'comfort',sparkle=s.choices.winterMethod==='sparkling';
 const acts=s.adventure?.activities||{},details=[];if(acts['lantern-path']?.complete)details.push(['Le chemin des lanternes','la voie '+['des arcades','de la rivière','des fenêtres'][acts['lantern-path'].awardedVariant]]);if(acts.constellation?.complete)details.push(['La constellation d’hiver','la figure '+['du veilleur','de l’étoile polaire','du passage'][acts.constellation.awardedVariant]]);if(acts.collective?.complete)details.push(['L’illumination collective','la répartition '+['chaleureuse','argentée','partagée'][acts.collective.awardedVariant]]);
 return {name:{lantern:'Lanterne des fenêtres vivantes',globe:'Globe des retrouvailles',star:'Étoile des possibles'}[g.kind]||'Lanterne des vœux',material:{brass:'laiton doré',silver:'argent givré',copper:'cuivre rosé'}[g.finish]||'laiton doré',ribbon:{crimson:'velours rouge',ivory:'ruban ivoire',forest:'velours sapin'}[g.ribbon]||'velours rouge',accent:intent==='wonder'?'#d8d9ff':intent==='sharing'?'#f2c06c':'#e0ac80',message:{comfort:'Une lumière douce pour les soirs où l’on a besoin de se sentir chez soi.',wonder:'Une étoile pour les rêves qui n’ont pas encore trouvé leur chemin.',sharing:'Une lumière qui grandit chaque fois qu’elle passe de main en main.'}[intent],winter:sparkle?'Un faisceau cristallin traverse les facettes du cadeau.':'Un souffle de neige fine habite le cadeau.',intent,sparkle,discoveries:details.map(([name,detail])=>`${name} : ${detail}.`).join(' ')};
}
function santaWelcome(s){const r=root.VillageState?.rewards(s)||[],discoveries=craftSummary(s).discoveries;return [
 {title:'Ah, vous voilà.',text:s.chapters.wishes?'Mira a gardé votre souhait à l’abri. '+(intentions[s.choices.intention]?.label||'Votre geste a rendu sa lumière à la Poste.'):'Les lumières de votre ancienne aventure sont toujours ici. Installez-vous près du feu.'},
 {title:'Je reconnais votre chemin.',text:(s.chapters.snow?'Éloi m’a parlé de '+(methods[s.choices.winterMethod]?.label.toLowerCase()||'la lumière retrouvée')+'. ':'')+(s.chapters.gifts?'Alba m’a montré '+craftSummary(s).name.toLowerCase()+'. ':'')+(discoveries?discoveries+' ':'')+(r.length>3?'Et votre carnet contient d’autres trouvailles : nous pourrons les utiliser.':'Les matières de base suffisent déjà pour créer une merveille.')},
 {title:'Confectionnons quelque chose ensemble.',text:'À côté du feu, l’établi vous attend : une carte, une lettre, une lanterne, une boule à neige, un coffret-surprise, une constellation reliée ou un souvenir musical. Vous gardez vos mots, votre photo et le dernier geste. Revenez autant de fois que vous le souhaitez.'}
 ];}
function workshopReaction(step,draft,event='step'){
 const family={card:'carte',letter:'lettre',lantern:'lanterne',snowglobe:'boule à neige', 'surprise-box':'coffret-surprise',constellation:'constellation', 'musical-memory':'souvenir musical'}[draft.family]||'création';
 if(event==='remise')return 'Voilà votre '+family+'. Prenez-la : vous y avez laissé quelque chose de vous.';
 if(event==='personalization')return 'Prenez le temps de vos mots. Je garde la lumière pendant que vous écrivez.';
 if(event==='material')return draft.palette==='frost'?'Ce reflet de givre me rappelle la verrière d’Éloi. Posons-le doucement sur votre '+family+'.':'Le velours, le papier et le laiton aiment cette lumière. Regardez comme votre '+family+' prend sa place.';
 return ['Bienvenue dans mon atelier. La table est prête : choisissez ce que vos mains ont envie d’offrir.','Pour cette '+family+', approchez les matières de la lumière. Votre carnet apporte aussi ses trouvailles.','Une pensée, un prénom, une photo : gardez les mots qui vous ressemblent. Je reste ici, près de vous.','Un ruban se noue, un cachet se pose, une lumière s’allume. Essayons ce dernier détail ensemble.','Votre '+family+' est prête. Il reste un petit rituel : la préparer, l’ouvrir, puis décider comment l’offrir.'][step];
}
const api={workshopReaction,santaWelcome,craftSummary,alternative,finale,themes,intentions,methods,giftReactions,snowEntry,giftEntry};
if(typeof module!=='undefined')module.exports=api;else root.VillageStory=api;
})(globalThis);
;
/* Source: music-bed.js */
// One persistent media element keeps mobile playback permission across scene changes.
function createVillageMusicBed(context, output, score, onPlaybackChange) {
  const tracks = {
    village:'01_accueil_atelier_winter_wonderland.mp3',
    calm:'02_jeux_calme_de_noel.mp3',
    christmas:'03_celebration_noel_jingling_bells.mp3',
    newyear:'04_ambiance_mobile_et_nouvel_an_a_evaluer.mp3'
  };
  const player = new Audio();
  player.preload = 'none';
  player.loop = true;
  const gain = context.createGain();
  const meter = context.createAnalyser();
  meter.fftSize = 512;
  context.createMediaElementSource(player).connect(gain).connect(meter).connect(output);
  let active = false, desired = '', current = '', timer, revision = 0, seasonal = 'winter';
  let seasonSince=0, blocked=false;
  let renderedFile='', loadedSeason='';
  const excerpts={christmas:'04_veillee_35s.mp3',newyear:'03_reveillon_45s.mp3'};
  let alignOnEntry=true, entrySeeks=0;
  function synchronize(){
    if(!alignOnEntry || !active || !festive() || loadedSeason!==seasonal ||
       current!==desired || player.seeking || !player.seekable.length)return;
    const phase=(performance.now()-seasonSince)/1000;
    if(!Number.isFinite(player.duration)||phase>=player.duration-.15||
       phase>player.seekable.end(player.seekable.length-1))return;
    // Align once on entry or genuine buffer recovery. Leave uninterrupted audio to its own clock.
    alignOnEntry=false;
    if(Math.abs(player.currentTime-phase)>.09){
      try{player.currentTime=phase;entrySeeks++;}catch{alignOnEntry=true;}
    }
  }
  for(const signal of ['loadedmetadata','canplay','playing','progress'])player.addEventListener(signal,synchronize);
  const festive=()=>seasonal==='christmas'||seasonal==='newyear';
  function ramp(node, target, time) {
    const now = context.currentTime;
    node.gain.cancelScheduledValues(now);
    node.gain.setTargetAtTime(target, now, time);
  }
  function key() {
    if (seasonal in tracks && seasonal !== 'village') return seasonal;
    if (document.querySelector('#grand-atelier[open]')) return 'village';
    return document.querySelector('#adventure-dialog[open], #recovery-stage[open], #studio-dialog[open], #mission-dialog[open]') ? 'calm' : 'village';
  }
  function mix(playing) {
    ramp(score, festive()?0:(playing ? .09 : 1), .12);
    ramp(gain, playing ? .72 : 0, .12);
  }
  player.addEventListener('playing', () => { if(active && current===desired) mix(true);onPlaybackChange(); });
  // Quiet tails measured on the four supplied masters. Keep the short pickup.
  const quietTail = {village:0, calm:.65, christmas:1, newyear:.8};
  player.addEventListener('timeupdate', () => {
    if(active && !festive() && !player.paused && !player.seeking && quietTail[current] &&
       player.currentTime >= player.duration - quietTail[current]) player.currentTime = 0;
  });
  player.addEventListener('error',()=>mix(false));
  player.addEventListener('waiting',()=>{
    if(player.seeking)return;
    if(festive()&&player.readyState<2)alignOnEntry=true;
    if(player.readyState<3)mix(false);
  });
  function fadeMedia(seconds){
    const t=context.currentTime, level=gain.gain.value;
    gain.gain.cancelScheduledValues(t);gain.gain.setValueAtTime(level,t);
    gain.gain.linearRampToValueAtTime(0,t+seconds);
  }
  async function load(next, token) {
    if (!active || token !== revision) return;
    if (next !== current || (festive()&&loadedSeason!==seasonal) || (!festive()&&loadedSeason)) {
      player.pause();
      current = next;
      if(player.src.startsWith('blob:'))URL.revokeObjectURL(player.src);
      const file='v2-integrated/assets/music/'+(festive()?excerpts[next]:tracks[next]);
      player.loop=!festive();alignOnEntry=true;entrySeeks=0;blocked=false;
      if(festive()){
        // A complete local object URL is seekable even when the static host answers Range with HTTP 200.
        try{
          const response=await fetch(file);
          if(!response.ok)throw Error('Média indisponible');
          const bytes=await response.blob();
          if(!active || revision!==token)return;
          player.src=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}));loadedSeason=seasonal;
        }catch{if(token===revision){blocked=true;onPlaybackChange();}return;}
      }else{
        loadedSeason='';
        player.src=next==='procedural'?URL.createObjectURL(new Blob([VillageMemoryMusic.bytes(VillageMemoryMusic.score(0))],{type:'audio/wav'})):(window.VillagePublication?.source(file)||file);
      }
      renderedFile=file.split('/').pop();


      gain.gain.cancelScheduledValues(context.currentTime);
      gain.gain.setValueAtTime(0, context.currentTime);
    }
    if(blocked)alignOnEntry=true;
    synchronize();
    player.play().then(() => { if(active && token===revision) mix(true); })
      .catch(error => { if(token===revision){blocked=error.name==='NotAllowedError';mix(false);onPlaybackChange();} });
  }
  player.addEventListener('pause',onPlaybackChange);
  function select(force=false) {
    if(!active) return;
    const scene=key();
    const next=festive()?seasonal:(window.VillagePublication?.track(scene)||scene);
    if(!force && next===desired) return;
    desired=next;
    if(festive())ramp(score,0,.06);
    clearTimeout(timer);
    const token=++revision;
    if(current && current!==next && !player.paused) {
      fadeMedia(festive()?.075:.22);
      timer=setTimeout(()=>load(next,token),festive()?90:260);
    } else load(next,token);
  }
  document.addEventListener('village:publication',()=>{if(active&&!festive()){current='';select(true);}});
  new MutationObserver(()=>select()).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
  return {
    start(){
      if(active&&!player.paused&&!blocked)return;
      if(blocked)alignOnEntry=true;
      active=true;blocked=false;select(true);
    },
    stop(soft=false){
      active=false;const token=++revision;clearTimeout(timer);
      if(soft&&!player.paused&&context.state==='running'){
        fadeMedia(.045);timer=setTimeout(()=>{if(token===revision)player.pause();},55);
      }else player.pause();
      ramp(score,0,.06);
    },
    season(name,offset=0){if(name!==seasonal||offset)seasonSince=performance.now()-offset;seasonal=name;select();},
    blocked(){return blocked;},
    audible(){return active && current===desired && !player.paused && player.readyState>=2;},
    stats(){const samples=new Float32Array(meter.fftSize);meter.getFloatTimeDomainData(samples);return {track:current,file:renderedFile,entrySeeks,sampleRate:context.sampleRate,playing:!player.paused && player.readyState>=2,time:player.currentTime,level:Math.sqrt(samples.reduce((s,x)=>s+x*x,0)/samples.length)};}
  };
}
;
/* Source: audio.js */
'use strict';
// Original 64-beat score and procedural foley. No samples, microphones or remote audio.
function setupAudio(){
 const button=document.querySelector('#sound-toggle'),volume=document.querySelector('#music-volume');volume.value=state.audioPreference.volume;
 let master,output,analyser,compressor,stream,timer=null,beat=0,mode='winter',room='wishes',lastStart=0,fadeTimer=null,seed=731;const voices=new Set(),effects=[];
 const hz=n=>440*Math.pow(2,(n-69)/12),phrases=[
 [67,69,71,74,72,71,69,null,67,64,67,69,71,null,69,null],
 [74,76,74,71,72,74,71,null,69,67,66,69,67,null,null,null],
 [71,74,76,79,78,76,74,null,72,71,69,67,69,null,74,null],
 [72,71,69,67,64,67,69,null,71,69,67,66,67,null,null,null]];
 const harmony=[[55,59,62],[52,55,59],[48,52,55],[50,54,57],[55,59,62],[50,54,57],[57,60,64],[50,54,57],[52,55,59],[47,50,54],[48,52,55],[55,59,62],[57,60,64],[50,54,57],[55,59,62],[55,59,62]];
 let ambientBus, gestureScope, lastGesture=-Infinity, score, bed, wanted=false, revision=0, starting=false;
 let explicitlyMuted=false,festiveStarted=0;
 try{explicitlyMuted=localStorage.getItem('village-musique-sourdine')==='1';}catch{}
 const festive=()=>mode==='christmas'||mode==='newyear';
 const mayPlay=()=>wanted||(festive()&&!explicitlyMuted&&Number(volume.value)>0);
 function rememberMute(value){explicitlyMuted=value;try{if(value)localStorage.setItem('village-musique-sourdine','1');else localStorage.removeItem('village-musique-sourdine');}catch{}}
 function ambientLevel(){
   if(!ambientBus)return;
   const gain=ambientBus.gain,t=audioContext.currentTime;
   gain.cancelScheduledValues(t);gain.setValueAtTime(gain.value,t);gain.linearRampToValueAtTime(festive()?0:1,t+.09);
 }
 function pendingSound(){return festive()&&!explicitlyMuted&&Number(volume.value)>0&&(audioContext?.state!=='running'||!!bed?.blocked());}
 function unlockParty(e){
   if(!e.isTrusted||e.repeat||document.hidden||!pendingSound()||e.target.closest?.('#sound-toggle,#music-volume,#event-sound,#event-close'))return;
   if(performance.now()-lastGesture<220)return;
   lastGesture=performance.now();start();
 }
 function watchGestures(){
   gestureScope?.abort();gestureScope=null;
   if(!festive())return;
   gestureScope=new AbortController();lastGesture=-Infinity;
   for(const type of ['pointerup','click','touchend','keydown'])document.addEventListener(type,unlockParty,{capture:true,passive:true,signal:gestureScope.signal});
   document.querySelector('#gift-audio')?.pause();
 }
 function celebration(next,offset=0){
   if(!['winter','christmas','newyear'].includes(next))return;
   const previous=mode;if(previous===next)return;mode=next;ambientLevel();watchGestures();if(festive())festiveStarted=performance.now()-offset;
   if(next==='winter'&&!wanted){if(previous!=='winter')quiet(true);bed?.season(next);return;}
   bed?.season(next,offset);
   if(festive()&&mayPlay()&&!soundEnabled&&!document.hidden)start();
 }
 function paint(){const audible=soundEnabled&&(!festive()||!!bed?.audible());button.setAttribute('aria-pressed',String(audible));button.setAttribute('aria-label',audible?'Mettre la musique en pause':'Écouter la musique');}
 function voice(f,t,duration,gain=.05,type='wood',pan=0,bus=master){if(voices.size>100)return;const osc=audioContext.createOscillator(),amp=audioContext.createGain(),filter=audioContext.createBiquadFilter(),panner=audioContext.createStereoPanner?.()||audioContext.createGain();if(type==='wood')osc.setPeriodicWave(audioContext.createPeriodicWave(new Float32Array(8),new Float32Array([0,1,.15,.07,.025,.015,.005,.002])));else osc.type=type==='pad'?'triangle':'sine';osc.frequency.setValueAtTime(f,t);filter.type='lowpass';filter.frequency.value=type==='pad'?1100:type==='wood'?2100:6000;if(panner.pan)panner.pan.value=pan;amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(Math.max(.0002,gain),t+(type==='pad'?.75:.025));amp.gain.exponentialRampToValueAtTime(.0001,t+duration);osc.connect(filter).connect(amp).connect(panner).connect(bus);osc.start(t);osc.stop(t+duration+.03);voices.add(osc);osc.onended=()=>{voices.delete(osc);osc.disconnect();filter.disconnect();amp.disconnect();panner.disconnect();};}
 function noise(duration,gain,frequency,band='lowpass'){const size=Math.ceil(audioContext.sampleRate*duration),buffer=audioContext.createBuffer(1,size,audioContext.sampleRate),data=buffer.getChannelData(0);let prior=0;for(let i=0;i<size;i++){seed=seed*16807%2147483647;const n=seed/1073741824-1;prior=.7*prior+.3*n;data[i]=(band==='lowpass'?prior:n)*Math.pow(1-i/size,1.8);}const src=audioContext.createBufferSource(),filter=audioContext.createBiquadFilter(),amp=audioContext.createGain();src.buffer=buffer;filter.type=band;filter.frequency.value=frequency;filter.Q.value=.8;amp.gain.value=gain;src.connect(filter).connect(amp).connect(master);src.start();voices.add(src);src.onended=()=>{voices.delete(src);src.disconnect();filter.disconnect();amp.disconnect();};}
 function note(index){if(festive()||!soundEnabled||audioContext?.state!=='running')return;const f=[523.25,587.33,659.25,783.99][index];if(!f)return;const t=audioContext.currentTime;[[1,.10],[2.756,.022],[4.07,.009]].forEach(([r,g])=>voice(f*r,t,2.4/r,g,'bell',index/6-.25));}
 function effect(type='touch'){if(festive()||!soundEnabled||audioContext?.state!=='running')return;effects.push({type,room,at:performance.now()});if(effects.length>100)effects.shift();const t=audioContext.currentTime;if(type==='touch')type=room==='snow'?'crystal':room==='gifts'?'wood':'paper';if(type==='rotate')type=room==='snow'?'crystal':room==='gifts'?'wood':'seal';
 if(type==='paper'||type==='ribbon'||type==='wrap'){noise(type==='wrap'?.6:.25,type==='ribbon'?.035:.06,type==='ribbon'?1700:3200,'bandpass');if(type==='wrap')voice(150,t,.2,.025,'wood');}
 else if(type==='door'){noise(.7,.07,650);voice(90,t,.45,.08,'wood');voice(220,t+.08,.6,.015,'sine');}
 else if(type==='snowstep'){noise(.42,.11,1250,'bandpass');voice(70,t,.18,.025,'wood');}
 else if(type==='seal'||type==='wood'){voice(type==='seal'?115:185,t,.22,.11,'wood');voice(290,t+.02,.18,.025,'wood');noise(.15,.035,1400);}
 else if(type==='crystal'||type==='lantern'){voice(type==='crystal'?1174.66:880,t,1.3,.05,'bell');voice(type==='crystal'?2349.32:1760,t,1.1,.012,'bell');if(type==='lantern')noise(.3,.03,700);}
 else if(type==='fireplace'){noise(.8,.025,550);noise(.1,.017,2100,'bandpass');}
 else if(['complete','finale','remise'].includes(type)){const ns=type==='finale'?[67,71,74,79]:[67,71,74];ns.forEach((n,i)=>voice(hz(n),t+i*.19,2.8,.065,'wood',(i-1)*.2));}
 }
 function scoreVoice(f,t,d,g,type,pan){voice(f,t,d,g,type,pan,score);}
 function tick(){if(festive()||!soundEnabled||document.hidden||audioContext?.state!=='running')return;const t=audioContext.currentTime+.025,index=beat%64,phrase=phrases[Math.floor(index/16)],n=phrase[index%16],h=harmony[Math.floor(index/4)],cycle=Math.floor(beat/64),bright=room==='snow',cozy=['studio','santa','gifts'].includes(room);if(index%4===0){h.forEach((m,i)=>scoreVoice(hz(m-12),t,5.2,.019,'pad',(i-1)*.35));scoreVoice(hz(h[0]-12),t,2,.036,'wood',-.1);}if(n!==null){scoreVoice(hz(n),t,phrase[(index+1)%16]===null?2.5:1.7,.064,bright?'sine':'wood',-.15);if(index%4===0||bright)scoreVoice(hz(n+12),t+.055,2.6,.018,'bell',.32);}if(cycle%2&&index%8===4)scoreVoice(hz(h[1]+12),t+.12,2.4,.018,'sine',.3);if(cozy&&index%12===0)effect('fireplace');if(mode!=='winter'&&index%4===2)scoreVoice(hz(h[2]+24),t,2.4,.025,'bell',.4);beat++;}
 function stop(){clearInterval(timer);timer=null;for(const v of voices)try{v.stop();}catch{}voices.clear();}
 function fadeOut(suspend=false){clearInterval(timer);timer=null;clearTimeout(fadeTimer);if(!audioContext||!output)return;output.gain.cancelScheduledValues(audioContext.currentTime);output.gain.setTargetAtTime(0,audioContext.currentTime,.16);fadeTimer=setTimeout(async()=>{stop();if(suspend&&audioContext.state==='running')await audioContext.suspend();},800);}
 function setupGraph() {
   master=audioContext.createGain();compressor=audioContext.createDynamicsCompressor();compressor.threshold.value=-18;compressor.ratio.value=3;analyser=audioContext.createAnalyser();analyser.fftSize=1024;score=audioContext.createGain();score.connect(master);master.connect(compressor);const reverb=audioContext.createConvolver(),wet=audioContext.createGain(),length=Math.floor(audioContext.sampleRate*1.6),impulse=audioContext.createBuffer(2,length,audioContext.sampleRate);for(let channel=0;channel<2;channel++){const data=impulse.getChannelData(channel);for(let i=0;i<length;i++){seed=seed*16807%2147483647;data[i]=(seed/1073741824-1)*Math.pow(1-i/length,3)*.3;}}reverb.buffer=impulse;wet.gain.value=.19;master.connect(reverb).connect(wet).connect(compressor);output=audioContext.createGain();ambientBus=audioContext.createGain();ambientBus.gain.value=festive()?0:1;compressor.connect(ambientBus).connect(output).connect(analyser);analyser.connect(audioContext.destination);
   output.gain.value=0;bed=createVillageMusicBed(audioContext,output,score,paint);
   bed.season(mode,festive()?performance.now()-festiveStarted:0);
   audioContext.addEventListener('statechange',()=>{
     if(audioContext.state!=='running'){
       starting=false;soundEnabled=false;stop();bed.stop();paint();
     } else if(mayPlay() && !document.hidden && !starting && !soundEnabled) start();
   });
 }
 function quiet(suspend) {
   revision++;starting=false;soundEnabled=false;
   bed?.stop(true);fadeOut(suspend);paint();
 }
 async function start() {
   const token=++revision;starting=true;
   clearTimeout(fadeTimer);
   try {
     if(!audioContext || audioContext.state==='closed'){
       try { if(navigator.audioSession) navigator.audioSession.type='playback'; } catch {}
       audioContext=new(window.AudioContext||window.webkitAudioContext)();
       master=null;
     }
     const resumed=audioContext.resume();
     if(!master) setupGraph();
     bed.start();
     await resumed;
     if(token!==revision || !mayPlay() || document.hidden) return;
     if(audioContext.state!=='running') throw Error('audio interrupted');
     stop();soundEnabled=true;
     master.gain.setValueAtTime(2.6,audioContext.currentTime);
     output.gain.cancelScheduledValues(audioContext.currentTime);
     output.gain.setTargetAtTime(Number(volume.value),audioContext.currentTime,.08);
     lastStart=performance.now();tick();timer=setInterval(tick,620);paint();
   } catch {
     if(token!==revision)return;
     if(festive()){quiet(false);return;}
     wanted=false;quiet(false);showToast('Le son est en pause. Touchez Musique pour réessayer.');
   } finally { if(token===revision) starting=false; }
 }
 document.addEventListener('play',e=>{if(festive()&&e.target.id==='gift-audio')e.target.pause();},true);
 button.onclick=()=>{
   if(soundEnabled || starting){rememberMute(true);wanted=false;quiet(true);}
   else {
     rememberMute(false);wanted=true;
     if(Number(volume.value)===0){volume.value=.25;state.audioPreference.volume=.25;}
     start();
   }
   state.audioPreference.enabled=wanted;saveState();
 };
 volume.oninput=()=>{
   const value=Number(volume.value);state.audioPreference.volume=value;
   if(!value){rememberMute(true);wanted=false;state.audioPreference.enabled=false;quiet(true);}
   else if(output && soundEnabled){output.gain.cancelScheduledValues(audioContext.currentTime);output.gain.setTargetAtTime(value,audioContext.currentTime,.04);}
   saveState();
 };
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden) quiet(true);
   else if(mayPlay()) start();
 });
 const rms=()=>{if(!analyser)return 0;const data=new Float32Array(analyser.fftSize);analyser.getFloatTimeDomainData(data);return Math.sqrt(data.reduce((v,x)=>v+x*x,0)/data.length);};window.VillageAudio={enabled:()=>soundEnabled,setCelebration:celebration,offerCelebrationSound:pendingSound,enableCelebration(){if(pendingSound()&&!document.hidden)start();},setFestive(on){mode=on?'newyear':'winter';bed?.season(mode);},setRoom(next){const changed=room!==next;room=next;if(output&&soundEnabled&&!festive()){const t=audioContext.currentTime;output.gain.cancelScheduledValues(t);output.gain.setTargetAtTime(Number(volume.value)*.65,t,.15);output.gain.setTargetAtTime(Number(volume.value),t+.45,.3);if(changed&&next==='studio')effect('wood');}},note,effect,stats:()=>({enabled:soundEnabled,state:audioContext?.state||'not-created',volume:Number(volume.value),music:bed?.stats()||null,ambientGain:ambientBus?.gain.value??0,voices:voices.size,timer:timer!==null,rms:rms(),room,celebration:mode,lastStart,outputGain:output?.gain.value||0,fadeSeconds:.8,scoreBeat:beat,scoreBeats:64,scoreSeconds:39.68,foley:effects.slice(-20)}),stream:()=>{if(!analyser||!audioContext.createMediaStreamDestination)return;if(!stream){stream=audioContext.createMediaStreamDestination();analyser.connect(stream);}return stream.stream;}};paint();
}

function setupCountdown(){
 const host=document.querySelector('.countdown'), caption=host.querySelector(':scope > span');
 const timer=host.querySelector('[role=timer]');
 const message=document.createElement('div');
 message.className='feast-message';
 message.innerHTML='<h2><span></span> <em></em></h2><p></p>';
 const sky=document.createElement('div');
 sky.className='feast-sky';sky.setAttribute('aria-hidden','true');
 // Paint once per size. Only three transparent planes move during the visit.
 const planes=Array.from({length:3},()=>sky.appendChild(document.createElement('canvas')));
 const paintPearls=()=>{
  const width=sky.clientWidth,height=sky.clientHeight;
  if(!width||!height)return;
  const scale=Math.min(window.devicePixelRatio||1,2);
  planes.forEach((canvas,depth)=>{
   canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);
   const ctx=canvas.getContext('2d');if(!ctx)return;
   ctx.scale(scale,scale);
   let seed=7381+depth*991;
   const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
   const count=Math.ceil(Math.sqrt(width*height)/[2.3,7,39][depth]);
   for(let i=0;i<count;i++){
    const u=random(),v=random(),x=u*width;
    const y=(i%3===0?v:.13+.68*u+.13*Math.sin(u*7)+(v-.5)*.7)*height;
    const strength=.48+.52*Math.abs(2*u-1);
    ctx.globalAlpha=depth===1 ? .78+.22*random() : strength*(.55+.45*random());
    if(depth===0){
     ctx.fillStyle=i%4?'#f3c98e':'#fff5d8';
     ctx.beginPath();ctx.arc(x,y,.45+random()*1.05,0,2*Math.PI);ctx.fill();continue;
    }
    const radius=depth===1?3+12*random():10+22*random();
    const glow=ctx.createRadialGradient(x,y,0,x,y,radius);
    glow.addColorStop(0,depth===1?'#fff9db':'#f5c48f57');
    glow.addColorStop(depth===1?.20:.72,depth===1?'#f9dca984':'#d5a06230');
    glow.addColorStop(1,'#d9a06300');ctx.fillStyle=glow;
    ctx.fillRect(x-radius,y-radius,2*radius,2*radius);
    if(depth===1){
     ctx.save();ctx.translate(x,y);ctx.rotate((random()-.5)*.35);
     ctx.fillStyle='#fff1c8';ctx.beginPath();
     for(let j=0;j<16;j++){
      const a=j*Math.PI/8,r=j%2?radius*.105:radius*(j%4?.39:1);
      const px=Math.cos(a)*r,py=Math.sin(a)*r;
      if(j===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
     }
     ctx.closePath();ctx.fill();ctx.restore();
    }
   }
  });
 };
 new ResizeObserver(paintPearls).observe(sky);
 host.append(sky,message);
 const digits=['jours','heures','minutes','secondes'].map(label=>{
  const unit=document.createElement('span'),value=document.createElement('b'),small=document.createElement('small');
  small.textContent=label;unit.append(value,small);timer.append(unit);return value;
 });
 let visible=false;
 const full=()=>{const mode=document.documentElement.dataset.effects||'auto';return mode==='full'||(mode==='auto'&&!matchMedia('(prefers-reduced-motion: reduce)').matches);};
 function render(){
  if(!window.RecoveryCalendar)return;
  const date=RecoveryCalendar.now(), state=RecoveryCalendar.bannerAt(date);
  const active=visible&&!document.hidden&&full()&&!document.documentElement.dataset.celebration&&document.documentElement.dataset.ambiencePaused!=='true';
  host.dataset.shimmer=active?'on':'off';
  const holiday=!state.target,changed=host.dataset.feast!==state.kind || host.dataset.feastYear!==String(state.year);
  if(changed){
   if(active && host.dataset.feast){
    const previous=message.hidden?[caption,timer]:[message];
    const box=host.getBoundingClientRect();
    previous.forEach(node=>{
     const rect=node.getBoundingClientRect(), ghost=document.createElement('div');
     ghost.className='feast-departure';
     ghost.setAttribute('aria-hidden','true');ghost.inert=true;
     ghost.textContent=node===timer?digits.map(n=>n.textContent).join('  ·  '):node.textContent;
     ghost.style.left=(rect.left-box.left)+'px';ghost.style.top=(rect.top-box.top)+'px';
     ghost.style.width=rect.width+'px';host.append(ghost);
     const fade=ghost.animate([{opacity:.48},{opacity:0}],{duration:200});
     fade.onfinish=fade.oncancel=()=>ghost.remove();
    });
   }
   host.dataset.feast=state.kind;host.dataset.feastYear=String(state.year);
   const christmas=state.kind.includes('christmas');
   const label=holiday?(christmas?'Joyeux Noël':'Bonne année'):(christmas?'Jusqu’à Noël':'Jusqu’au Nouvel An');
   host.setAttribute('aria-label',label+' '+state.year);
   caption.hidden=timer.hidden=holiday;message.hidden=!holiday;
   if(holiday){
    message.querySelector('span').textContent=label;message.querySelector('em').textContent=state.year;
    message.querySelector('p').textContent=christmas?'Que la lumière de cette nuit accompagne vos plus beaux souhaits.':'Une nouvelle année, mille lumières à partager.';
   }else{caption.firstChild.nodeValue=label+' · ';caption.lastElementChild.textContent=state.year;}
   if(active)(holiday?message:caption).animate?.([{opacity:.35,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:480});
  }
  if(!holiday){
   const secs=Math.max(0,Math.ceil((state.target-date)/1000));
   [Math.floor(secs/86400),Math.floor(secs/3600)%24,Math.floor(secs/60)%60,secs%60].forEach((v,i)=>{
    const text=String(v).padStart(2,'0');if(digits[i].textContent===text)return;
    digits[i].textContent=text;
    if(active)digits[i].animate?.([{opacity:.7,transform:'translateY(-2px)'},{opacity:1,transform:'none'}],{duration:240});
   });
  }
 }
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;render();}).observe(host);
 new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['data-effects','data-celebration','data-ambience-paused']});
 render();setInterval(()=>{if(!document.hidden)render();},1000);
 document.addEventListener('visibilitychange',render);window.addEventListener('pageshow',render);
}
;
/* Source: scene.js */
'use strict';
// One photographic source per framing. Light passes reuse that exact geometry.
window.VillageScene=(()=>{
 const frame=document.querySelector('#scene-frame'),svg=document.querySelector('#photo-village'),base=svg.querySelector('#photo-base'),incoming=svg.querySelector('#photo-incoming'),lights=svg.querySelector('#living-lights'),notice=document.querySelector('#scene-media-status');
 const mobile=matchMedia('(max-width:900px)'),reduced=matchMedia('(prefers-reduced-motion:reduce)'),cache=new Map();
 const names={wishes:'post',snow:'workshop',gifts:'chalet',santa:'santa',tree:'village'};
 let world=null,current='village',token=0,movement=null,W=1672,H=941,resolvePending=null;
 const evidence={transitions:[],media:[],active:false,readyMs:0,lighting:'aligned image masks, not a physically relit OFF master'};
 const anchors=()=>mobile.matches?{wishes:[.23,.53],snow:[.42,.50],gifts:[.90,.54],tree:[.64,.51]}:{wishes:[.265,.61],snow:[.47,.53],gifts:[.94,.54],tree:[.64,.55]};
 const asset=k=>`v2-integrated/assets/${k}-${mobile.matches?'mobile':'desktop'}.avif`;
 const calm=()=>document.hidden||(reduced.matches&&document.documentElement.dataset.effects!=='full')||['off','reduced'].includes(document.documentElement.dataset.effects)||document.documentElement.dataset.ambiencePaused==='true';
 const opening=document.querySelector('.scene-opening img');
 function preload(k,fullFrame=false){
  const native=k==='village'&&!fullFrame;
  const url=asset(k),key=native?(opening.currentSrc||opening.src):new URL(url,document.baseURI).href;
  if(!cache.has(key)){
   const image=native?opening:new Image();
   if(!native)image.src=url;
   cache.set(key,image.decode().then(()=>{evidence.media.push(key);return url;}).catch(error=>{cache.delete(key);throw error;}));
  }
  return cache.get(key);
 }
 function setBase(k,url){if(k==='village')base.removeAttribute('href');else base.setAttribute('href',url);}
 function project(key){const a=anchors()[key]||anchors().tree,s=Math.max(frame.clientWidth/W,frame.clientHeight/H);return [(frame.clientWidth-W*s)/2+a[0]*W*s,(frame.clientHeight-H*s)/2+a[1]*H*s];}
 function markers(){document.querySelectorAll('[data-scene-action]').forEach(b=>{const p=project(b.dataset.sceneAction);b.style.left=p[0]+'px';b.style.top=p[1]+'px';b.hidden=current!=='village';});}
 function masks(){
  W=mobile.matches?941:1672;H=mobile.matches?1672:941;svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  for(const i of [base,incoming]){i.setAttribute('width',W);i.setAttribute('height',H);}
  lights.replaceChildren();const ns='http://www.w3.org/2000/svg';
  for(const [key,[x,y]]of Object.entries(anchors())){
   const group=document.createElementNS(ns,'g'),mask=document.createElementNS(ns,'mask'),shape=document.createElementNS(ns,'ellipse'),image=document.createElementNS(ns,'image');
   mask.id='integrated-light-'+key;mask.setAttribute('maskUnits','userSpaceOnUse');mask.setAttribute('x',0);mask.setAttribute('y',0);mask.setAttribute('width',W);mask.setAttribute('height',H);
   shape.setAttribute('cx',x*W);shape.setAttribute('cy',(y-.12)*H);shape.setAttribute('rx',(key==='tree'?.14:.12)*W);shape.setAttribute('ry',(key==='tree'?.32:.17)*H);shape.setAttribute('fill','white');shape.setAttribute('filter','url(#light-soft)');mask.append(shape);
   image.setAttribute('width',W);image.setAttribute('height',H);image.setAttribute('mask',`url(#${mask.id})`);group.dataset.stage=key;group.append(mask,image);lights.append(group);
  }
 }
 function lighting(){
  let count=0;
  for(const group of lights.children){
   const done=Boolean(world?.chapters[group.dataset.stage]);
   if(done)count++;
   const visible=done&&current==='village';
   group.style.display=visible?'':'none';
   if(visible&&!group.lastElementChild.hasAttribute('href'))group.lastElementChild.setAttribute('href',asset('village'));
  }
  frame.dataset.lights=String(count);
 }
 async function show(k,duration=1800){
  const id=++token;movement?.cancel();resolvePending?.();resolvePending=null;const from=current;
  const url=await preload(k,k==='village'&&from!==k&&duration>0&&!calm());if(id!==token)return;
  if(!duration||calm()||from===k){setBase(k,url);incoming.setAttribute('opacity',0);current=k;lighting();markers();return;}
  incoming.setAttribute('href',url);incoming.setAttribute('opacity',1);lights.style.opacity='0';evidence.active=true;
  const record={from,to:k,started:performance.now(),duration,frames:0};evidence.transitions.push(record);
  movement=incoming.animate([{opacity:0,clipPath:'inset(0 100% 0 0)'},{opacity:1,clipPath:'inset(0 0 0 0)'}],{duration,easing:'cubic-bezier(.22,1,.36,1)',fill:'both'});
  await new Promise(resolve=>{resolvePending=resolve;movement.finished.then(resolve,resolve);});if(id!==token)return;
  setBase(k,url);current=k;incoming.setAttribute('opacity',0);movement.cancel();movement=null;resolvePending=null;lights.style.opacity='';lighting();markers();evidence.active=false;record.finished=performance.now();
 }
 async function focusPlace(place='overview',options={}){
  if(place!=='overview'&&!names[place])return;
  // Load the interior while the dedicated threshold is shown; no blurry zoom.
  if(options.close&&names[place])try{await preload(names[place]);}catch{notice.hidden=false;notice.textContent='Le décor ne se charge pas ; la mission reste disponible.';}
  const shot=options.close&&place==='wishes'?'approach':'village';
  try{await show(shot,options.instant?0:options.close?1900:1700);notice.hidden=true;}catch{notice.hidden=false;notice.textContent='Le décor est indisponible. Les commandes des lieux restent utilisables.';}
 }
 async function render(s){world=s;frame.dataset.mediaReady='false';try{await preload('village');lighting();frame.classList.add('cinema-ready');notice.hidden=true;}catch{notice.hidden=false;notice.textContent='Le décor ne se charge pas ; utilisez les commandes des lieux.';}frame.dataset.mediaReady='true';evidence.readyMs=performance.now();markers();}
 masks();new ResizeObserver(markers).observe(frame);mobile.addEventListener('change',()=>{masks();base.removeAttribute('href');current='village';if(world)render(world);});
 document.querySelectorAll('[data-camera]').forEach(b=>b.onclick=()=>focusPlace(b.dataset.camera));
 document.addEventListener('visibilitychange',()=>{if(document.hidden)focusPlace('overview',{instant:true});});
 return {render,focusPlace,project,evidence,get box(){return [0,0,W,H];}};
})();
;
/* Source: ../studio-model.js */
(function(root){
'use strict';
const KEY='village-des-lumieres-studio-v1';
const limits={recipient:80,salutation:80,message:600,signature:80,giftName:60,dedication:100};
function normalize(raw={}){if(!raw||typeof raw!=='object')raw={};const d={version:1};for(const [k,n] of Object.entries(limits))d[k]=typeof raw[k]==='string'?raw[k].slice(0,n):'';d.tone=['warm','poetic','joyful','funny'].includes(raw.tone)?raw.tone:'warm';d.style=['window','tree','river','newyear'].includes(raw.style)?raw.style:'window';d.collection=raw.collection==='newyear'?'newyear':'winter';d.gift=['lantern','globe','star'].includes(raw.gift)?raw.gift:'lantern';return d;}
function suggest(state,tone='warm',collection='winter',variant=0){
 const c=state.choices||{};
 const intent={comfort:'Que cette lumière te réchauffe, même dans les jours les plus froids.',wonder:'Que chaque fenêtre ouvre une place aux rêves et aux découvertes.',sharing:'Que cette lumière voyage de main en main et nous rapproche.'}[c.intention]||'Que cette lumière accompagne les personnes qui te sont chères.';
 const winter={gentle:'Une neige douce garde le chemin de nos retrouvailles.',sparkling:'Les flocons scintillants dessinent mille chemins possibles.'}[c.winterMethod]||'L’hiver nous invite à prendre soin des petits instants.';
 const gifts=['Une étoile veille sur tes rêves.','Une boule à neige garde nos rencontres.','Une lanterne éclaire les nouveaux départs.'];
 const theme={warm:'De nos fenêtres à la tienne, un peu de chaleur.',aurora:'Sous le ciel boréal, nos pensées se rejoignent.',golden:'Une lueur champagne pour les beaux commencements.'}[state.theme]||'';
 const ending={warm:'Je t’envoie toute ma tendresse.',poetic:'Que la nuit dépose un soleil au creux de tes mains.',joyful:'À nous les sourires, les fêtes et les belles surprises !',funny:'Même les chaussettes dépareillées méritent leur moment de gloire !'}[tone]||'';
 const v=((variant%3)+3)%3;
 const intros=['','Une pensée traverse la nuit pour te rejoindre.','À ta fenêtre, je dépose un peu de notre lumière.'];
 const closings={warm:['', 'Que les petits bonheurs trouvent le chemin de ta porte.','Je garde une place pour nos prochaines retrouvailles.'],poetic:['','Que les étoiles cousent un chemin entre nos maisons.','Un flocon emporte ma pensée jusqu’à toi.'],joyful:['','Que les rires illuminent nos prochaines aventures !','Des sourires et mille occasions de nous retrouver !'],funny:['','Que tes chaussettes retrouvent leur jumelle avant le printemps !','Plein de bonheur, même en chaussettes sur le parquet froid !']};
 return normalize({tone,collection,message:[collection==='newyear'?'Bonne année 2027 !':'',intros[v],intent,winter,gifts[c.giftChoice]||'Un cadeau de lumière pour toi.',theme,v?(closings[tone]||closings.warm)[v]:ending].filter(Boolean).join('\n\n'),salutation:['Pour toi,','À toi qui éclaires mes jours,','Une pensée pour toi,'][v],signature:['Avec toute ma lumière','Avec tendresse, sous les étoiles','À nos prochains instants ensemble'][v],gift:['star','globe','lantern'][c.giftChoice]||'lantern',giftName:['L’étoile des possibles','La boule des rencontres','La lanterne des départs'][c.giftChoice]||'Une lumière pour toi',dedication:'Un souvenir du Village des Lumières',style:collection==='newyear'?'newyear':({warm:'window',aurora:'river',golden:'tree'}[state.theme]||'window')});
}
function text(d){return [d.recipient&&'À '+d.recipient,d.salutation,d.message,d.signature,d.giftName,d.dedication].filter(Boolean).join('\n\n');}
function photoDimensions(b){
 if(b.length>=24&&b[0]===137&&b[1]===80&&b[2]===78&&b[3]===71){const v=new DataView(b.buffer,b.byteOffset,b.byteLength);return[v.getUint32(16),v.getUint32(20)];}
 if(b[0]===255&&b[1]===216){let i=2;while(i+9<b.length){if(b[i++]!==255)continue;const m=b[i++];if(m===0xd9||m===0xda)break;const size=b[i]*256+b[i+1];if(size<2)break;if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(m))return[b[i+5]*256+b[i+6],b[i+3]*256+b[i+4]];i+=size;}}
 if(b.length>=30&&String.fromCharCode(...b.slice(0,4))==='RIFF'&&String.fromCharCode(...b.slice(8,12))==='WEBP'){
 const kind=String.fromCharCode(...b.slice(12,16));if(kind==='VP8X')return[1+b[24]+b[25]*256+b[26]*65536,1+b[27]+b[28]*256+b[29]*65536];
 if(kind==='VP8L'&&b[20]===47)return[1+b[21]+((b[22]&63)<<8),1+(b[22]>>6)+(b[23]<<2)+((b[24]&15)<<10)];
 if(kind==='VP8 '&&b[23]===157&&b[24]===1&&b[25]===42)return[(b[26]+b[27]*256)&16383,(b[28]+b[29]*256)&16383];
 }
 throw Error('Choisis une véritable photo JPEG, PNG ou WebP.');
}
function validatePhoto(bytes){if(bytes.length>8*1024*1024)throw Error('La photo dépasse 8 Mo.');const [w,h]=photoDimensions(bytes);if(!w||!h||w>6000||h>6000||w*h>24000000)throw Error('Photo trop grande : 6000 px par côté et 24 mégapixels maximum.');return[w,h];}
const api={KEY,limits,normalize,suggest,text,validatePhoto};if(typeof module!=='undefined')module.exports=api;else root.StudioModel=api;
})(globalThis);
;
/* Source: ../creative-model.js */
(function(root){
'use strict';
// Shared, closed vocabulary. Free text and photos never enter the remote context.
const choices=Object.freeze({intention:['legacy','comfort','wonder','sharing'],winter:['legacy','gentle','sparkling'],alba:['legacy','star','globe','lantern'],theme:['warm','aurora','golden'],tone:['warm','poetic','joyful','funny'],gift:['lantern','globe','star'],style:['window','tree','river','newyear'],collection:['winter','newyear'],relationship:['general','mother','father','friend','family'],occasion:['winter','newyear','birthday','thanks']});
const pick=(key,value,fallback)=>choices[key].includes(value)?value:fallback;
function validate(c){
 if(!c||typeof c!=='object'||Array.isArray(c))throw Error('INVALID_CONTEXT');
 const keys=['version','progress',...Object.keys(choices)];
 if(Object.keys(c).length!==keys.length||Object.keys(c).some(k=>!keys.includes(k))||c.version!==1||!Number.isInteger(c.progress)||c.progress<0||c.progress>4)throw Error('INVALID_CONTEXT');
 for(const [key,values] of Object.entries(choices))if(!values.includes(c[key]))throw Error('INVALID_CONTEXT');
 return Object.freeze({...c});
}
function context(state={},draft={},preferences={}){
 const c=state.choices||{},request=String(preferences.request||'').slice(0,160).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const inferred=/\b(mere|maman)\b/.test(request)?'mother':/\b(pere|papa)\b/.test(request)?'father':/\b(amie?|ami[es]+)\b/.test(request)?'friend':/\bfamille\b/.test(request)?'family':'general';
 const occasion=/anniversaire/.test(request)?'birthday':/remerci|merci/.test(request)?'thanks':draft.collection==='newyear'?'newyear':'winter';
 return validate({version:1,progress:['wishes','snow','gifts','tree'].filter(k=>state.chapters?.[k]===true).length,intention:pick('intention',c.intention,'legacy'),winter:pick('winter',c.winterMethod,'legacy'),alba:['star','globe','lantern'][c.giftChoice]||'legacy',theme:pick('theme',state.theme,'warm'),tone:pick('tone',draft.tone,'warm'),gift:pick('gift',draft.gift,'lantern'),style:pick('style',draft.style,'window'),collection:pick('collection',draft.collection,'winter'),relationship:pick('relationship',preferences.relationship==='general'?inferred:preferences.relationship,inferred),occasion:pick('occasion',preferences.occasion==='auto'?occasion:preferences.occasion,occasion)});
}
function compose(raw,index=0){
 const c=validate(raw),n=((Math.trunc(index)||0)%36+36)%36,a=n%4,b=Math.floor(n/4)%3,d=Math.floor(n/12)%3;
 const opening={winter:['Une pensée de lumière traverse cette nuit d’hiver.','Depuis le village, une douce pensée vient à toi.','Voici un peu de chaleur à garder près de toi.','Une fenêtre reste allumée pour nos retrouvailles.'],newyear:['Bonne année 2027 ! Que nos chemins se retrouvent.','Bonne année 2027 ! Une nouvelle page s’éclaire.','Bonne année 2027 ! À nos petits et grands bonheurs.','Bonne année 2027 ! Gardons une place aux possibles.'],birthday:['Joyeux anniversaire ! Cette lumière est pour toi.','Pour ton anniversaire, une pensée toute particulière.','Une nouvelle bougie, mille occasions de sourire.','Aujourd’hui, le village garde une lumière pour ta fête.'],thanks:['Merci pour ces gestes qui changent les jours.','Une lumière pour te dire merci, simplement.','Ta présence rend les petites choses plus belles.','Pour tout ce que tu donnes, voici un peu de lumière.']}[c.occasion][a];
 const relation={general:'',mother:['Maman, ta tendresse éclaire tant de souvenirs.','Pour toi, maman, qui sais rendre les jours plus doux.','Maman, je garde au chaud nos moments partagés.'][b],father:['Papa, merci pour les chemins parcourus ensemble.','Pour toi, papa, et nos prochains moments partagés.','Papa, cette pensée garde la chaleur de nos souvenirs.'][b],friend:['Notre amitié réchauffe les jours les plus froids.','À nos conversations et aux aventures à venir.','Je garde une place pour nos prochaines retrouvailles.'][b],family:['Nos souvenirs de famille brillent dans cette lumière.','Que nos retrouvailles gardent leur chaleur familière.','Une pensée pour les liens qui nous rassemblent.'][b]}[c.relationship];
 const intention={legacy:'Une pensée rejoint les lumières du village.',comfort:['Mira garde une lumière de réconfort pour toi.','Avec Mira, chaque fenêtre devient un refuge.','Le souhait confié à Mira garde sa chaleur.'][b],wonder:['Mira laisse une fenêtre ouverte aux rêves.','Avec Mira, gardons notre regard curieux.','Le souhait de Mira invite à l’émerveillement.'][b],sharing:['Mira fait voyager la lumière de main en main.','Avec Mira, chaque pensée devient un geste de partage.','Le souhait confié à Mira rapproche nos maisons.'][b]}[c.intention];
 const winter={legacy:'Le chemin du village reste ouvert.',gentle:['Éloi borde le chemin d’une neige douce.','La neige douce d’Éloi garde nos pas au chaud.','Éloi dépose une neige légère sur nos souvenirs.'][d],sparkling:['Les flocons d’Éloi scintillent sur le chemin.','Éloi dessine des flocons qui invitent à lever les yeux.','Un scintillement d’Éloi accompagne cette pensée.'][d]}[c.winter];
 const alba={legacy:'Alba garde une place pour ton cadeau.',star:'Alba veille sur les rêves avec son étoile.',globe:'Alba garde la trace de nos rencontres dans le givre.',lantern:'Alba éclaire les nouveaux départs de sa lanterne.'}[c.alba];
 const endings={warm:['Avec toute ma tendresse.','Que cette lumière accompagne tes jours.','À nos prochains moments de douceur.'],poetic:['Que la nuit dépose un soleil au creux de tes mains.','Les étoiles cousent un chemin entre nos fenêtres.','Un flocon emporte ma pensée jusqu’à toi.'],joyful:['À nous les sourires et les belles surprises !','Que les beaux jours commencent par un sourire !','Des rires et des retrouvailles pour les jours à venir !'],funny:['Même les chaussettes dépareillées ont droit à leur étoile !','Que tes chaussettes retrouvent leur jumelle avant le printemps !','Plein de bonheur, même en chaussettes sur le parquet froid !']}[c.tone][d];
 const names={lantern:['La lanterne des présences','La lanterne du réconfort','La lanterne des retrouvailles'],globe:['La boule des souvenirs','La boule des rencontres','La boule des petits bonheurs'],star:['L’étoile des possibles','L’étoile des liens','L’étoile des beaux jours']};
 const plural=text=>c.relationship==='family'?text.replace(/\btoi\b/g,'vous').replace(/\btes\b/g,'vos').replace(/\bta\b/g,'votre').replace(/\bton\b/g,'votre').replace(/\bte\b/g,'vous').replace('qui éclaires','qui éclairez'):text;
 return {message:plural([opening,relation,intention,winter,alba,endings].filter(Boolean).join('\n\n')),salutation:plural(['Pour toi,','Une pensée pour toi,','À toi qui éclaires mes jours,','À ta fenêtre,'][a]),signature:['Avec toute ma lumière','Sous les étoiles, avec tendresse','À nos prochains instants ensemble'][d],giftName:names[c.gift][b],dedication:['Un souvenir à garder au chaud','Une lumière née de notre village','Un petit éclat pour les jours à venir'][d],gift:c.gift,style:c.style};
}
function instructions(raw,kind='card'){
 const c=validate(raw);if(!['card','gift','image','text'].includes(kind))throw Error('INVALID_KIND');
 const bible='A single credible Alpine winter village, cinematic photographic realism, weathered timber, wet stone, textured snow, warm tungsten windows against restrained midnight blue. No cartoon, no generic fantasy, no lettering, no names, no logos, no people. This is a card illustration, never a replacement for the interactive panorama.';
 const task={card:'Editorial greeting-card photographic plate, generous clean space for Canvas text overlay.',gift:'Intimate photographic still life of one symbolic gift; physically credible glass, metal or paper.',image:'Quiet cinematic village detail with natural depth of field.',text:'Write a short French greeting in plain text, no markup, no claims of completing a mission.'}[kind];
 return {system:kind==='text'?'You write authored French greetings for Mira, Éloi and Alba. Use only supplied categories. Do not ask questions or act as a chatbot.':bible,user:task+' Context: '+JSON.stringify(c)};
}
// No arbitrary SVG/HTML/URL is accepted as generated art.
function imageData(value){
 if(typeof value!=='string'||value.length>2800000||!/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(value))throw Error('INVALID_IMAGE');
 const [header,data]=value.split(','),bytes=Uint8Array.from(atob(data),x=>x.charCodeAt(0));
 if(bytes.length>2000000)throw Error('INVALID_IMAGE');
 let width=0,height=0;
 if(header.includes('png')&&bytes.length>=24&&bytes[0]===137&&bytes[1]===80&&bytes[2]===78&&bytes[3]===71){const v=new DataView(bytes.buffer);width=v.getUint32(16);height=v.getUint32(20);}
 else if(header.includes('jpeg')&&bytes[0]===255&&bytes[1]===216){let i=2;while(i+9<bytes.length){if(bytes[i++]!==255)continue;const marker=bytes[i++];if(marker===218||marker===217)break;const size=bytes[i]*256+bytes[i+1];if(size<2)break;if([192,193,194].includes(marker)){height=bytes[i+3]*256+bytes[i+4];width=bytes[i+5]*256+bytes[i+6];break;}i+=size;}}
 if(!width||!height||width>2048||height>2048||width*height>4194304)throw Error('INVALID_IMAGE');
 return {width,height,bytes};
}
const api=Object.freeze({choices,validate,context,compose,instructions,imageData});root.VillageCreativeModel=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
;
/* Source: ../creative-config.js */
// La copie locale fonctionne sans compte, autorisation externe ni service distant.
window.VillageCreativeRelease=Object.freeze({enabled:false});
;
/* Source: ../creative-brief.js */
// Only these anonymous categories cross the browser boundary.
(function(root){
'use strict';
const options={
 place:['studio','atelier','gallery','post'],role:['wish','gift','santa','memory','share'],
 family:['card','letter','lantern','snowglobe','surprise-box','constellation','musical-memory'],
 relation:['friend','family','child','partner','teacher','colleague'],tone:['warm','poetic','joyful','funny'],
 occasion:['winter','newyear','birthday','thanks'],length:['brief','normal','long'],
 motif:['winter','seal','paper','secret','crystal','flake','melody','lantern','ribbon','ornament','route','constellation','collective-light'],
 intention:['legacy','comfort','wonder','sharing'],winter:['legacy','gentle','sparkling'],
 alba:['legacy','star','globe','lantern'],theme:['warm','aurora','golden']
};
const layouts=['triptych','medallion','postcard'],ribbons=['crimson','ivory','forest'];
function validate(value){
 if(!value || typeof value!=='object'||Object.keys(value).length!==Object.keys(options).length+1 ||
 !Number.isInteger(value.progress)||value.progress<0||value.progress>4)throw Error('INVALID_BRIEF');
 for(const [key,allowed] of Object.entries(options))if(!allowed.includes(value[key]))throw Error('INVALID_BRIEF');
 return value;
}
function build(context,state,index){
 const raw={...context,motif:context.rewards?.[index%Math.max(context.rewards.length,1)]?.id,
 intention:state.choices?.intention,winter:state.choices?.winterMethod,alba:['star','globe','lantern'][state.choices?.giftChoice],theme:state.theme};
 const brief={progress:['wishes','snow','gifts','tree'].filter(k=>state.chapters?.[k]).length};
 for(const [k,values] of Object.entries(options))brief[k]=values.includes(raw[k])?raw[k]:values[0];
 return validate(brief);
}
function result(value){
 if(!value || Object.keys(value).sort().join(',')!=='layout,message,ribbon'||typeof value.message!=='string'||
 value.message.trim().length<4||value.message.length>600||/[<>\x00-\x08]/.test(value.message)||!layouts.includes(value.layout)||!ribbons.includes(value.ribbon))throw Error('INVALID_EDITION');
 return {message:value.message.trim(),layout:value.layout,ribbon:value.ribbon};
}
root.VillageBrief=Object.freeze({build,validate,result,layouts,ribbons});
})(globalThis);
;
/* Source: ../creative-engine.js */
(function(root){
'use strict';
const M=root.VillageCreativeModel;
const REMOTE_ENABLED=false; // Release lock: no endpoint, account, SDK or remote asset is configured.
function local(context,index,source='local',reason=''){
 return {version:1,source,reason,patch:M.compose(context,index),visual:{fixture:source==='simulation',style:context.style,variant:index%3},label:source==='simulation'?'Simulation sans réseau · photographie A.1 réutilisée':'Une proposition du village · visuel A.1'};
}
// Injectable transport for offline tests. The shipped application never enables it.
function remoteAdapter({enabled=false,fetcher=root.fetch,timeout=6000,endpoint='/api/creative',kind='card'}={}){
 return async(context,{consent=false,signal,challenge='',requestId=''}={})=>{
  if(kind==='edition')root.VillageBrief.validate(context);else M.validate(context);if(!enabled)throw Error('DISABLED');if(consent!==true)throw Error('CONSENT_REQUIRED');
  const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),Math.min(timeout,10000)),cancel=()=>abort.abort();signal?.addEventListener('abort',cancel,{once:true});
  try{if(signal?.aborted)throw Error('ABORTED');const response=await fetcher(endpoint,{method:'POST',credentials:'omit',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({version:1,kind,context,consent:true,challenge,requestId}),signal:abort.signal});
   if(!response.ok)throw Error('HTTP_'+response.status);
   const maxBytes=kind==='edition'?4096:2900000;
   const length=Number(response.headers.get('content-length')||0);if(length>maxBytes)throw Error('INVALID_RESPONSE');
   // Read a bounded stream even when Content-Length is absent or incorrect.
   const reader=response.body.getReader();let size=0,text='';const decode=new TextDecoder();
   while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>maxBytes){await reader.cancel();throw Error('INVALID_RESPONSE');}text+=decode.decode(value,{stream:true});}text+=decode.decode();
   const result=JSON.parse(text);
   if(kind==='edition'){
     if(result.version!==1||result.source!=='cloudflare'||Object.keys(result).sort().join(',')!=='edition,source,version')throw Error('INVALID_RESPONSE');
     return {edition:root.VillageBrief.result(result.edition)};
   }
   if(result.version!==1||result.source!=='cloudflare'||Object.keys(result).some(k=>!['version','source','image'].includes(k)))throw Error('INVALID_RESPONSE');M.imageData(result.image);return result;
  }finally{clearTimeout(timer);signal?.removeEventListener('abort',cancel);}
 };
}
function create({remote=remoteAdapter({enabled:REMOTE_ENABLED}),simulationDelay=180,readiness=()=>({enabled:REMOTE_ENABLED,quotaKnown:false}),deadline=1200}={}){
 let index=0;
 return {async prepare(context,{mode='auto',signal,consent=false,challenge='',requestId='',onPreview}={}){
  M.validate(context);const current=index++;if(signal?.aborted)throw Error('ABORTED');
  const base=local(context,current);
  if(mode==='auto'){let ready;try{ready=readiness();}catch{}mode=ready?.enabled===true&&ready?.quotaKnown===true&&consent===true?'cloudflare':'local';}
  if(mode==='local')return base;
  if(mode==='simulation'){await new Promise((resolve,reject)=>{const cancel=()=>{clearTimeout(timer);reject(Error('ABORTED'));};const timer=setTimeout(()=>{signal?.removeEventListener('abort',cancel);resolve();},simulationDelay);signal?.addEventListener('abort',cancel,{once:true});});return local(context,current,'simulation');}
  if(mode!=='cloudflare')throw Error('INVALID_MODE');
  if(onPreview)await onPreview(base);
  const controller=new AbortController(),cancel=()=>controller.abort();signal?.addEventListener('abort',cancel,{once:true});let timer;
  try{if(signal?.aborted)throw Error('ABORTED');
   const slow=new Promise((resolve,reject)=>{timer=setTimeout(()=>{controller.abort();reject(Error('TIMEOUT'));},Math.max(1,Math.min(deadline,10000)));});
   const cancelled=new Promise((resolve,reject)=>controller.signal.addEventListener('abort',()=>reject(Error('ABORTED')),{once:true}));
   const result=await Promise.race([remote(context,{consent,signal:controller.signal,challenge,requestId}),slow,cancelled]);
   return {...base,source:'cloudflare',image:result.image,label:'Image générée par IA · texte éditable'};
  }catch(error){if(signal?.aborted)throw Error('ABORTED');return {...base,reason:String(error.message||'UNAVAILABLE').slice(0,80)};}
  finally{clearTimeout(timer);signal?.removeEventListener('abort',cancel);}

 },remoteEnabled:()=>REMOTE_ENABLED};
}
// Future Gate B wiring. Defaults remain locked; no status request or CAPTCHA script
// is loaded until both release configuration and visitor consent permit it.
function browserSession({enabled=REMOTE_ENABLED,endpoint='',siteKey='',fallbackEngine=create(),fetcher=root.fetch,online=()=>root.navigator?.onLine!==false,challenge,deadline=8000,handshakeMs=90000}={}) {
 let remoteSpent=false,inFlight=false;
 let approvedURL=null;
 try{const u=new URL(endpoint,root.location?.origin);if(u.protocol==='https:'&&!u.username&&!u.password&&!u.search&&!u.hash&&u.pathname==='/api/creative'&&!u.hostname.startsWith('village-first-image-private.'))approvedURL=u;}catch{}
 const available=()=>enabled===true&&approvedURL!==null&&typeof siteKey==='string'&&siteKey.length>0&&online();
 const remoteEngine=create({remote:remoteAdapter({enabled:true,fetcher,endpoint:approvedURL?.href}),readiness:()=>({enabled:true,quotaKnown:true}),deadline});
 return {remoteAvailable:available,async prepare(context,options={}){
   if(!available()||options.consent!==true||remoteSpent||inFlight)return fallbackEngine.prepare(context,{...options,consent:false});
   inFlight=true;
   // Resolve and show exactly the local proposal before network/challenge work.
   let base;try{base=await fallbackEngine.prepare(context,{...options,mode:'local'});
   if(options.onPreview)await options.onPreview(base);}catch(error){inFlight=false;throw error;}
   const controller=new AbortController(),cancel=()=>controller.abort();options.signal?.addEventListener('abort',cancel,{once:true});
   const timer=setTimeout(()=>controller.abort(),Math.max(1,Math.min(handshakeMs,120000)));
   const guarded=promise=>new Promise((resolve,reject)=>{const abort=()=>reject(Error('UNAVAILABLE'));if(controller.signal.aborted)return abort();controller.signal.addEventListener('abort',abort,{once:true});Promise.resolve(promise).then(resolve,reject).finally(()=>controller.signal.removeEventListener('abort',abort));});
   try{
     if(options.signal?.aborted)throw Error('ABORTED');
     const statusURL=new URL(approvedURL);statusURL.pathname='/api/creative/status';
     const response=await guarded(fetcher(statusURL.href,{method:'GET',credentials:'omit',cache:'no-store',signal:controller.signal}));
     if(!response.ok)throw Error('UNAVAILABLE');
     const reader=response.body?.getReader();if(!reader)throw Error('UNAVAILABLE');let bytes=0,text='';const decoder=new TextDecoder();
     while(true){const part=await guarded(reader.read());if(part.done)break;bytes+=part.value.length;if(bytes>1024){reader.cancel().catch(()=>{});throw Error('UNAVAILABLE');}text+=decoder.decode(part.value,{stream:true});}
     const status=JSON.parse(text+decoder.decode());if(status.version!==1||status.available!==true)throw Error('UNAVAILABLE');
     const token=await guarded((challenge||turnstileChallenge)({siteKey,signal:controller.signal}));
     if(typeof token!=='string'||!token||token.length>2048||controller.signal.aborted)throw Error('CHALLENGE');
     const requestId=Array.from(root.crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
     remoteSpent=true;
     if(options.brief){
       const dispatch=remoteAdapter({enabled:true,fetcher,endpoint:approvedURL.href,timeout:deadline,kind:'edition'});
       const response=await guarded(dispatch(options.brief,{consent:true,challenge:token,requestId,signal:controller.signal}));
       return {...base,source:'cloudflare',edition:response.edition};
     }
     // One dispatched inference per browser session; no timeout retry.
     const result=await remoteEngine.prepare(context,{consent:true,challenge:token,requestId,signal:controller.signal,mode:'cloudflare'});
     // Keep the same immediate local proposal on every failure, including slow AI.
     return result.source==='cloudflare'?{...base,image:result.image,source:'cloudflare',label:result.label}:{...base,reason:'UNAVAILABLE'};
   }catch{if(options.signal?.aborted)throw Error('ABORTED');return {...base,reason:'UNAVAILABLE'};}
   finally{inFlight=false;clearTimeout(timer);options.signal?.removeEventListener('abort',cancel);}
 }};
}
let turnstileScript=null;
function turnstileChallenge({siteKey,signal}={}){
 if(!root.document||!siteKey||signal?.aborted)return Promise.reject(Error('CHALLENGE'));
 if(!turnstileScript)turnstileScript=new Promise((resolve,reject)=>{
  if(root.turnstile)return resolve();
  const script=root.document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;script.onload=resolve;script.onerror=()=>{turnstileScript=null;reject(Error('CHALLENGE'));};root.document.head.append(script);
 });
 return new Promise((resolve,reject)=>{
  let widget=null,host=null,finished=false;const timer=setTimeout(()=>finish(Error('CHALLENGE')),90000);
  const finish=(error,token)=>{if(finished)return;finished=true;clearTimeout(timer);signal?.removeEventListener('abort',cancel);if(widget!==null)root.turnstile?.remove(widget);host?.remove();error?reject(Error('CHALLENGE')):resolve(token);};
  const cancel=()=>finish(Error('CHALLENGE'));signal?.addEventListener('abort',cancel,{once:true});
  turnstileScript.then(()=>{if(finished)return;host=root.document.createElement('div');host.setAttribute('aria-label','Vérification de sécurité pour la création');(root.document.querySelector('dialog[open]:modal')||root.document.body).append(host);
   widget=root.turnstile.render(host,{sitekey:siteKey,action:'creative',retry:'never','refresh-expired':'never',callback:token=>finish(null,token),'error-callback':()=>finish(Error('CHALLENGE')),'expired-callback':()=>finish(Error('CHALLENGE'))});
  }).catch(()=>finish(Error('CHALLENGE')));
 });
}
let sharedSession;
function forVillage(){
 return sharedSession ||= browserSession({...root.VillageCreativeRelease,deadline:root.VillageCreativeRelease?.inferenceMs});
}
root.VillageCreative=Object.freeze({forVillage,create,remoteAdapter,browserSession,turnstileChallenge,remoteEnabled:()=>REMOTE_ENABLED});if(typeof module!=='undefined')module.exports=root.VillageCreative;
})(globalThis);
;
/* Source: ../creative-studio.js */
'use strict';
window.attachCreativeStudio=({getState,getDraft,getArt,apply,hasPersonal})=>{
 const M=VillageCreativeModel,engine=VillageCreative.create(),dialog=document.querySelector('#studio-dialog');
 const box=document.createElement('section');box.className='creative-workshop';box.setAttribute('aria-labelledby','creative-title');
 // Authored static controls. User input and returned text only use value/textContent.
 box.innerHTML=`<h3 id="creative-title">Une lumière pour quelqu’un</h3><p>Tes rencontres avec Mira, Éloi et Alba inspirent le cadeau. Une envie suffit; tu gardes le dernier mot.</p><label>Ton envie, facultative · reste sur cet appareil<input id="creative-request" maxlength="160" placeholder="Un cadeau pour ma mère"></label><details id="creative-options"><summary>Destinataire et occasion</summary><div class="creative-options"><label>Pour qui ?<select id="creative-relationship"><option value="general">Déduire de mon envie</option><option value="mother">Ma mère</option><option value="father">Mon père</option><option value="friend">Une personne amie</option><option value="family">Ma famille</option></select></label><label>Occasion<select id="creative-occasion"><option value="auto">Suivre mon envie et ma collection</option><option value="winter">Fêtes d’hiver</option><option value="newyear">Nouvel An 2027</option><option value="birthday">Anniversaire</option><option value="thanks">Remerciement</option></select></label></div><p>Le village prépare ta proposition automatiquement. Tes photos, noms, messages et envies libres restent sur cet appareil.</p></details><div class="studio-actions"><button id="creative-prepare">Préparer mon cadeau</button><button id="creative-another" hidden>Une autre proposition</button></div><p id="creative-status" role="status" aria-live="polite"></p><section id="creative-proposal" hidden aria-label="Proposition à personnaliser"><p id="creative-source"></p><canvas id="creative-canvas" width="600" height="360" role="img" aria-label="Proposition photographique; texte ci-dessous"></canvas><p id="creative-message"></p><p id="creative-gift"></p><button id="creative-apply" class="dialog-secondary">Personnaliser cette proposition</button><p>Cette proposition n’a pas remplacé ta carte. La personnaliser conserve ton destinataire et ta photo; le brouillon enregistré reste intact.</p></section>`;
 dialog.querySelector('.studio-layout').before(box);
 const session=VillageCreative.forVillage();
 const consentLabel=document.createElement('label');consentLabel.className='creative-consent';consentLabel.hidden=!session.remoteAvailable();const consent=document.createElement('input');consent.type='checkbox';consent.id='creative-ai-consent';consentLabel.append(consent,document.createTextNode('Enrichir cette proposition avec une image générée par IA. Seules des catégories de mon aventure, du cadeau, de l’occasion et du lien avec son destinataire sont transmises; mes photos, noms, messages et mon envie libre restent ici. Une vérification de sécurité externe sera chargée.'));box.querySelector('.studio-actions').before(consentLabel);
 const $=id=>box.querySelector('#creative-'+id);let candidate=null,serial=0,abort=null,busy=false;consent.addEventListener('change',()=>{if(!consent.checked)abort?.abort();});
 async function draw(result,ticket){const ctx=$('canvas').getContext('2d');if(!ctx)return;ctx.clearRect(0,0,600,360);ctx.fillStyle='#10243a';ctx.fillRect(0,0,600,360);let img=getArt(),temporary=null;
  if(result.image){const data=M.imageData(result.image);temporary=await createImageBitmap(new Blob([data.bytes]));img=temporary;}
  if(ticket!==serial||!dialog.open){temporary?.close?.();return;}
  if(img){const shift=result.visual.variant*35,crops={window:[80+shift,250,700,560],tree:[350+shift,0,1100,620],river:[250+shift,580,1200,260],newyear:[250+shift,0,1250,700]},[x,y,w,h]=crops[result.patch.style];if(temporary){const scale=Math.max(600/img.width,360/img.height);ctx.drawImage(img,(600-img.width*scale)/2,(360-img.height*scale)/2,img.width*scale,img.height*scale);}else {const cw=Math.min(w,img.width-x),ch=Math.min(h,img.height-y),sw=Math.min(cw,ch*600/360),sh=Math.min(ch,cw*360/600);ctx.drawImage(img,x+(cw-sw)/2,y+(ch-sh)/2,sw,sh,0,0,600,360);}}
  temporary?.close?.();ctx.fillStyle='#071322a0';ctx.fillRect(0,0,600,52);ctx.fillStyle='#ffe5b1';ctx.font='18px Georgia';ctx.fillText(result.patch.giftName,22,33);
 }
 async function prepare(){if(busy)return;busy=true;$('prepare').disabled=true;$('another').disabled=true;const ticket=++serial;abort?.abort();abort=new AbortController();let fallback=null;$('status').textContent='La lumière de ton aventure prend forme…';
  try{const context=M.context(getState(),getDraft(),{request:$('request').value,relationship:$('relationship').value,occasion:$('occasion').value});
   let result=await session.prepare(context,{consent:consent.checked,signal:abort.signal,onPreview:async preview=>{fallback=preview;if(ticket!==serial||!dialog.open)return;await draw(preview,ticket);if(ticket!==serial||!dialog.open)return;candidate=preview;$('source').textContent=preview.label;$('message').textContent=preview.patch.message;$('gift').textContent=preview.patch.giftName+' · '+preview.patch.dedication;$('proposal').hidden=false;$('another').hidden=false;$('status').textContent='Ta proposition est prête; tu peux déjà la personnaliser.';}});if(ticket!==serial||!dialog.open)return;
   try{await draw(result,ticket);}catch{if(ticket!==serial||!dialog.open)return;result=fallback||await engine.prepare(context,{mode:'local',signal:abort.signal});result.reason='INVALID_IMAGE';await draw(result,ticket);}
   if(ticket!==serial||!dialog.open)return;candidate=result;$('source').textContent=result.label;$('message').textContent=result.patch.message;$('gift').textContent=result.patch.giftName+' · '+result.patch.dedication;$('proposal').hidden=false;$('another').hidden=false;
   $('status').textContent=result.reason?'Ta proposition du village est prête. Ta carte reste conservée.':'Proposition prête. Ta carte et ton brouillon restent conservés.';
  }catch{if(ticket===serial)$('status').textContent='La proposition reste disponible en mode local. Ta carte est conservée.';}
  finally{busy=false;$('prepare').disabled=false;$('another').disabled=false;}
 }
 $('prepare').onclick=prepare;$('another').onclick=prepare;
 $('apply').onclick=async()=>{if(!candidate)return;if(hasPersonal()&&!confirm('Remplacer les textes et le style de la carte par cette proposition ? Ton destinataire, ta photo et ton brouillon enregistré restent conservés.'))return;
  ++serial;abort?.abort();try{await apply(candidate);$('status').textContent='Proposition appliquée à la carte en mémoire. Tout reste modifiable; télécharge le PNG pour la garder.';}catch{$('status').textContent='Cette image est illisible. Ta carte reste conservée; choisis une proposition locale.';}
 };
 dialog.addEventListener('close',()=>{++serial;abort?.abort();});
 return {prepare};
};
;
/* Source: creative-writing.js */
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
;
/* Source: printed-cards.js */
'use strict';
window.VillageEditions=(()=>{
 const layouts={triptych:'Triptyque des fenêtres',medallion:'Médaillon de la veillée',postcard:'Correspondance du réveillon'};
 const sizes={triptych:[1800,1200],medallion:[1100,1600],postcard:[1600,1050]};
 const bound=(n,min,max,home)=>Number.isFinite(Number(n))?Math.min(max,Math.max(min,Number(n))):home;
 function crop(raw){return {zoom:bound(raw?.zoom,1,3,1),x:bound(raw?.x,-1,1,0),y:bound(raw?.y,-1,1,0)}}
 function picture(c,img,x,y,w,h,edit){
  if(!img){c.fillStyle='#394239';c.fillRect(x,y,w,h);return}
  const k=Math.max(w/img.width,h/img.height)*edit.zoom,sw=w/k,sh=h/k;
  c.drawImage(img,(img.width-sw)*(1+edit.x)/2,(img.height-sh)*(1+edit.y)/2,sw,sh,x,y,w,h);
 }
 function rows(c,txt,w){
  const out=[];for(const para of String(txt||'').split('\n')){let line='';for(const char of para){if(line&&c.measureText(line+char).width>w){const gap=line.lastIndexOf(' ');if(gap>0){out.push(line.slice(0,gap));line=line.slice(gap+1)}else{out.push(line);line=''}}line+=char}out.push(line)}return out;
 }
 function block(c,value,x,y,w,h,size,font,color){
  if(!value)return;let lines,dy;
  do{c.font=font.replace('SIZE',size+'px');dy=size*1.32;lines=rows(c,value,w);if(lines.length*dy<=h)break;size--}while(size>=12);
  // Long runs of line breaks are valid personal input. Use the available height without discarding text.
  dy=Math.min(dy,h/lines.length);c.fillStyle=color;c.textBaseline='top';
  lines.forEach((v,i)=>c.fillText(v,x,y+dy*i,w));
 }
 async function render(canvas,d,image,secondary){
  await Promise.all(['600 40px "Plus Jakarta Sans"','400 32px Inter','italic 32px "Instrument Serif"'].map(f=>document.fonts.load(f)));
  const [w,h]=sizes[d.layout];canvas.width=w;canvas.height=h;const c=canvas.getContext('2d');
  const ink='#26382e',paper='#efe6d2',wine='#70333d',gold='#b69b70',tone=({ruby:wine,frost:'#42555c',warm:ink})[d.palette]||ink;
  const title='600 SIZE "Plus Jakarta Sans"',body='400 SIZE Inter',accent='italic SIZE "Instrument Serif"';
  const edit=crop(d.crop);c.fillStyle=paper;c.fillRect(0,0,w,h);
  const message=[d.message,d.extra].filter(Boolean).join('\n\n'),to=[d.salutation,d.recipient].filter(Boolean).join(' ');
  function line(x,y,x2,y2){c.strokeStyle=gold;c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()}
  if(d.layout==='triptych'){
   const x=62,y=62,fw=w-124,fh=530;
   picture(c,image,x,y,fw,fh,edit);
   c.fillStyle=paper;for(const part of [1,2])c.fillRect(x+fw*part/3-12,y,24,fh);
   block(c,d.title,62,655,665,260,76,title,tone);block(c,to,62,955,670,154,43,accent,wine);
   line(786,652,786,1110);block(c,message,855,645,870,335,38,body,ink);block(c,d.signature,855,1020,870,130,43,accent,wine);
  }else if(d.layout==='medallion'){
   c.fillStyle=tone;c.fillRect(28,28,w-56,720);c.save();c.beginPath();c.ellipse(550,380,290,315,0,0,Math.PI*2);c.clip();
   picture(c,image,260,65,580,630,edit);c.restore();c.strokeStyle=gold;c.lineWidth=3;c.beginPath();c.ellipse(550,380,304,328,0,0,Math.PI*2);c.stroke();
   block(c,to,86,795,930,120,37,accent,wine);block(c,d.title,86,921,930,170,62,title,tone);line(86,1099,1014,1099);
   block(c,message,86,1140,930,285,36,body,ink);block(c,d.signature,86,1465,930,100,38,accent,wine);
  }else{
   picture(c,image,35,35,670,980,edit);line(747,55,747,990);
   if(secondary)picture(c,secondary,1342,70,183,135,{zoom:1,x:0,y:0});line(790,226,1525,226);
   block(c,to,805,62,500,149,39,accent,wine);block(c,d.title,805,265,710,190,61,title,tone);
   block(c,message,805,500,710,360,34,body,ink);block(c,d.signature,805,878,710,130,38,accent,wine);
  }
  return {width:w,height:h};
 }
 return {layouts,crop,render};
})();
;
/* Source: studio.js */
'use strict';
window.VillageStudio=(()=>{
 const M={...StudioModel,normalize(raw={}){return {...StudioModel.normalize(raw),composition:Object.hasOwn(VillageEditions.layouts,raw.composition)?raw.composition:'classic',crop:VillageEditions.crop(raw.crop),shareNote:typeof raw.shareNote==='string'?raw.shareNote.slice(0,320):''}}},$=s=>document.querySelector(s);let draft=null,dirty=false,photo=null,art=null,artPromise=null,revision=0,photoSerial=0,origin=null,hasUserDraft=false,creativeArt=null,creativeVariant=0;
 const dialog=document.createElement('dialog');dialog.id='studio-dialog';dialog.className='story-dialog studio-dialog';dialog.setAttribute('aria-labelledby','studio-title');
 // Static authored markup only. Personal data is assigned through value/textContent/Canvas.
 dialog.innerHTML=`<button type="button" class="dialog-close" id="studio-close" aria-label="Fermer le studio">×</button><span class="dialog-eyebrow">UN SOUVENIR À OFFRIR</span><h2 id="studio-title" tabindex="-1">Le Studio des souhaits</h2><p>Compose une carte à partir de ton aventure. Tes photos et tes textes personnels restent sur cet appareil. La carte fonctionne aussi sans réseau.</p><div class="studio-actions"><button id="studio-edit-jump">Modifier les textes et la photo</button><button id="studio-preview-jump">Voir l’aperçu</button></div><div class="studio-layout"><section aria-label="Éditer ma carte"><div class="studio-fields"><label>Destinataire (facultatif)<input id="studio-recipient" maxlength="80" autocomplete="off"></label><label>Salutation<input id="studio-salutation" maxlength="80" autocomplete="off"></label><label>Collection<select id="studio-collection"><option value="winter">Les lumières de l’hiver</option><option value="newyear">Bonne année 2027</option></select></label><label>Ton<select id="studio-tone"><option value="warm">Chaleureux</option><option value="poetic">Poétique</option><option value="joyful">Joyeux</option><option value="funny">Drôle</option></select></label><label>Style photographique<select id="studio-style"><option value="window">Les fenêtres de l’hiver</option><option value="tree">La lumière du Sapin</option><option value="river">Les reflets de la nuit</option><option value="newyear">Le Grand Réveillon 2027</option></select></label><label class="wide">Ton message<textarea id="studio-message" maxlength="600" rows="7"></textarea><span id="studio-count" class="studio-count"></span></label><label>Signature<input id="studio-signature" maxlength="80" autocomplete="off"></label><label>Cadeau symbolique<select id="studio-gift"><option value="lantern">Lanterne des vœux</option><option value="globe">Boule à neige</option><option value="star">Lettre et étoile lumineuse</option></select></label><label>Nom du cadeau<input id="studio-giftName" maxlength="60" autocomplete="off"></label><label>Dédicace du cadeau<input id="studio-dedication" maxlength="100" autocomplete="off"></label></div><div class="studio-actions"><button id="studio-suggest">Nouvelle suggestion</button><button id="studio-greetings">Autre salutation et signature</button><button id="studio-reset">Recommencer ma carte</button></div><p>Le ton guide la prochaine suggestion. Tes mots restent libres. Maximum : 600 caractères pour le message, 80 par champ court, 60 pour le cadeau et 100 pour sa dédicace.</p><fieldset class="studio-photo"><legend>Une photo personnelle, si tu le souhaites</legend><label>Photo JPEG, PNG ou WebP · 8 Mo maximum<input type="file" id="studio-photo" accept="image/jpeg,image/png,image/webp"></label><p>6000 px par côté et 24 mégapixels maximum. Photo temporaire, jamais enregistrée avec le brouillon. L’export est redessiné sans métadonnées EXIF.</p><div id="studio-crop" hidden><label>Zoom<input id="studio-zoom" type="range" min="1" max="3" step="0.05" value="1"></label><label>Position horizontale<input id="studio-x" type="range" min="-1" max="1" step="0.05" value="0"></label><label>Position verticale<input id="studio-y" type="range" min="-1" max="1" step="0.05" value="0"></label><button id="studio-remove-photo" class="dialog-secondary">Retirer la photo</button></div></fieldset><div class="studio-actions"><button id="studio-save">Enregistrer le brouillon sur cet appareil</button><button id="studio-forget">Effacer le brouillon enregistré</button></div><p>Sans ce bouton, tes modifications restent seulement dans cette page et disparaissent au rechargement. Un brouillon enregistré contient tes textes, sans photo.</p></section><section class="studio-preview-wrap" aria-label="Aperçu et partage"><div class="studio-preview"><p id="studio-art-source" hidden>Fond généré par IA · textes et photo restent locaux.</p><canvas id="studio-canvas" width="1200" height="1800" role="img" aria-label="Aperçu de votre carte; transcription ci-dessous"></canvas></div><div class="studio-actions"><button id="studio-download" class="studio-primary">Télécharger le PNG</button><button id="studio-share">Partager</button><button id="studio-copy">Copier le message</button><a id="studio-mail" class="studio-mail" href="mailto:">Préparer un e-mail</a></div><p>L’e-mail est préparé dans ton application : joins le PNG téléchargé si tu souhaites l’envoyer. Le site ne joint ni n’envoie de fichier automatiquement. Pour un SMS, utilise le partage de ton appareil ou copie le message.</p><p id="studio-status" role="status" aria-live="polite"></p><details id="studio-transcript"><summary>Lire le message en grand ou le sélectionner</summary><div id="studio-copy-text" class="studio-copy" tabindex="0"></div></details></section></div>`;
 document.body.append(dialog);
 const composition=document.createElement('label');composition.textContent='Composition de la carte';
 const layout=document.createElement('select');layout.id='studio-composition';
 for(const [key,label] of Object.entries({classic:'Carte historique du Village',...VillageEditions.layouts}))layout.add(new Option(label,key));
 composition.append(layout);dialog.querySelector('.studio-fields').prepend(composition);
 const studioContext=()=>({recipient:draft.recipient,choices:getState().choices,rewards:VillageState.rewards(getState()),family:'card',role:'gift'});
 const helper=VillageWriting.mount(dialog.querySelector('.studio-fields').parentElement,$('#studio-message'),studioContext,{
   place:'studio',finishLabel:e=>'Composer la carte · '+VillageEditions.layouts[e.layout],
   finish:e=>{layout.value=e.layout;layout.dispatchEvent(new Event('input',{bubbles:true}));}
 });
 $('#studio-message').closest('.studio-fields').after(helper);
 const accompaniment=document.createElement('details');accompaniment.className='editorial-options';
 accompaniment.innerHTML='<summary>Message d’accompagnement</summary><label>Texte pour le partage ou l’e-mail<textarea maxlength="320" rows="3"></textarea></label>';
 dialog.querySelector('.studio-preview-wrap').append(accompaniment);
 const shareText=accompaniment.querySelector('textarea');shareText.oninput=()=>{draft.shareNote=shareText.value;dirty=true;render()};
 VillageWriting.mount(accompaniment,shareText,()=>({...studioContext(),role:'share'}),{length:'brief'});
 function outbound(){return [draft.shareNote,M.text(draft)].filter(Boolean).join('\n\n')}

 $('#studio-edit-jump').onclick=()=>$('#studio-recipient').focus();
 $('#studio-preview-jump').onclick=()=>$('#studio-canvas').scrollIntoView({block:'start',behavior:'instant'});
 function status(t){$('#studio-status').textContent=t;}
 function fields(){layout.value=draft.composition||'classic';shareText.value=draft.shareNote||'';helper.querySelector('[data-writing=tone]').value=draft.tone;helper.querySelector('[data-writing=occasion]').value=draft.collection==='newyear'?'newyear':'winter';for(const key of [...Object.keys(M.limits),'tone','style','gift','collection'])$('#studio-'+key).value=draft[key];}
 function read(){draft.composition=layout.value;for(const key of [...Object.keys(M.limits),'tone','style','gift','collection'])draft[key]=$('#studio-'+key).value;draft=M.normalize(draft);}
 function loadArt(){if(!artPromise)artPromise=new Promise(resolve=>{const script=document.createElement('script');script.src='assets/studio/studio-art.js';script.onload=()=>{const img=new Image();img.onload=()=>{art=img;resolve();};img.onerror=()=>resolve();img.src=window.StudioArt;};script.onerror=()=>resolve();document.head.append(script);});return artPromise;}
 function wrap(ctx,text,max){
  const lines=[];
  const graphemes=t=>typeof Intl.Segmenter==='function'?[...new Intl.Segmenter('fr',{granularity:'grapheme'}).segment(t)].map(x=>x.segment):Array.from(t);
  for(const paragraph of text.split('\n')){
   let line='';
   for(const word of paragraph.split(/\s+/).filter(Boolean)){
    const candidate=line?line+' '+word:word;
    if(ctx.measureText(candidate).width<=max){line=candidate;continue;}
    if(line){lines.push(line);line='';}
    for(const char of graphemes(word)){if(line&&ctx.measureText(line+char).width>max){lines.push(line);line='';}line+=char;}
   }
   lines.push(line);
  }
  return lines;
 }
 function textBlock(ctx,text,x,y,width,size,lineHeight){ctx.font=`${size}px Georgia, serif`;for(const line of wrap(ctx,text,width)){ctx.fillText(line,x,y);y+=lineHeight;}return y;}
 function cover(ctx,img,x,y,w,h,zoom=1,panX=0,panY=0){const scale=Math.max(w/img.width,h/img.height)*zoom,sw=w/scale,sh=h/scale;const sx=(img.width-sw)*(panX+1)/2,sy=(img.height-sh)*(panY+1)/2;ctx.drawImage(img,sx,sy,sw,sh,x,y,w,h);}
 function gift(ctx,type){if(window.RecoveryObjects&&window.getVillageStudioState?.().recovery){const design=window.getVillageStudioState().recovery.gift;RecoveryObjects.drawCanvas(ctx,{...design,kind:type},1000,Math.min(400,Number(ctx.canvas.dataset.imageHeight)-150),.65);return;}ctx.save();ctx.translate(1000,Math.min(475,Number(ctx.canvas.dataset.imageHeight)-140));ctx.shadowColor='#ffcf76';ctx.shadowBlur=22;ctx.strokeStyle='#e2be7e';ctx.lineWidth=5;
 if(type==='globe'){ctx.beginPath();ctx.arc(0,0,95,0,Math.PI*2);ctx.save();ctx.clip();if(art)ctx.drawImage(art,680,0,500,650,-95,-95,190,190);const glass=ctx.createRadialGradient(-35,-40,5,0,0,98);glass.addColorStop(0,'#ffffff70');glass.addColorStop(.6,'#aacbd514');glass.addColorStop(1,'#ffffff90');ctx.fillStyle=glass;ctx.fillRect(-95,-95,190,190);ctx.restore();ctx.stroke();ctx.fillStyle='#b7c6d4';ctx.fillRect(-65,88,130,18);}
 else if(type==='star'){ctx.fillStyle='#e3cfac';ctx.fillRect(-105,-60,210,140);ctx.shadowBlur=0;ctx.strokeStyle='#7f6951';ctx.beginPath();ctx.moveTo(-105,-60);ctx.lineTo(0,25);ctx.lineTo(105,-60);ctx.stroke();ctx.fillStyle='#ffe0a0';ctx.shadowBlur=25;ctx.shadowColor='#ffd381';ctx.font='110px Georgia';ctx.textAlign='center';ctx.fillText('✦',0,20);}
 else{const glow=ctx.createRadialGradient(0,0,8,0,0,85);glow.addColorStop(0,'#ffe3a4ee');glow.addColorStop(.5,'#e0a75a99');glow.addColorStop(1,'#301e1766');ctx.fillStyle=glow;ctx.fillRect(-57,-70,114,150);ctx.strokeRect(-57,-70,114,150);ctx.beginPath();ctx.moveTo(-75,-70);ctx.lineTo(0,-115);ctx.lineTo(75,-70);ctx.closePath();ctx.stroke();ctx.beginPath();ctx.arc(0,-122,20,Math.PI,0);ctx.stroke();ctx.fillStyle='#fff2cc';ctx.fillRect(-8,-20,16,65);ctx.fillStyle='#a88b62';ctx.fillRect(-70,80,140,12);}
 ctx.shadowBlur=0;ctx.strokeStyle='#fff1cf88';ctx.lineWidth=1.4;if(type==='lantern'){ctx.beginPath();ctx.moveTo(-46,-57);ctx.lineTo(-46,66);ctx.moveTo(-38,-57);ctx.lineTo(-38,5);ctx.stroke();ctx.fillStyle='#3d3429';for(const x of [-55,55])for(const y of [-66,76]){ctx.beginPath();ctx.arc(x,y,3,0,Math.PI*2);ctx.fill();}}else if(type==='globe'){ctx.beginPath();ctx.arc(-9,-8,72,3.5,4.9);ctx.stroke();ctx.fillStyle='#fff8e6bb';for(const [x,y] of [[-42,24],[31,45],[-18,-29],[50,-25],[-52,-48]])ctx.fillRect(x,y,2,2);}else{ctx.strokeStyle='#a78658';ctx.strokeRect(57,-47,32,39);ctx.beginPath();ctx.moveTo(-85,57);ctx.lineTo(18,57);ctx.moveTo(-85,65);ctx.lineTo(-10,65);ctx.stroke();}ctx.restore();}
 async function render(){const ticket=++revision;const examine=$('#studio-examiner');if(examine)examine.disabled=true;$('#studio-art-source').hidden=!creativeArt;$('#studio-count').textContent=draft.message.length+' / 600 caractères';$('#studio-copy-text').textContent=M.text(draft);$('#studio-mail').href='mailto:?subject='+encodeURIComponent('Une lumière pour toi')+'&body='+encodeURIComponent(outbound()+'\n\nPour joindre la carte : ajoute le PNG téléchargé.');await loadArt();if(ticket!==revision)return;const canvas=$('#studio-canvas');
 if(Object.hasOwn(VillageEditions.layouts,draft.composition)){
  const off=document.createElement('canvas'),village=await VillageGiftArt.image(({window:'post',tree:'village',river:'village',newyear:'workshop'})[draft.style]||'village'),post=draft.composition==='postcard'?await VillageGiftArt.image('post'):null;
  const data={layout:draft.composition,title:draft.giftName||'Une lumière pour toi',salutation:draft.salutation,recipient:draft.recipient,message:draft.message,signature:draft.signature,extra:draft.dedication,palette:draft.collection==='newyear'||draft.style==='river'?'frost':draft.style==='window'?'ruby':'warm',crop:currentCrop()};
  await VillageEditions.render(off,data,photo||creativeArt||village,post);if(ticket!==revision)return;
  canvas.width=off.width;canvas.height=off.height;canvas.getContext('2d').drawImage(off,0,0);canvas.dataset.ready='true';if(examine)examine.disabled=false;return;
 }
 canvas.width=1200;const ctx=canvas.getContext('2d');if(!ctx){status('Aperçu image indisponible : ton texte reste éditable et partageable.');canvas.dataset.ready='true';return;}const message=draft.message.replace(/\n{3,}/g,'\n\n');const photoHeight=photo?820:(draft.message.length>450?480:620);ctx.font='44px Georgia';const lineCount=wrap(ctx,message,1060).length;ctx.font='48px Georgia';const headingCount=wrap(ctx,[draft.salutation,draft.recipient].filter(Boolean).join(' '),1060).length;ctx.font='32px Georgia';const signatureLines=draft.signature.trim()?wrap(ctx,draft.signature,1060).length:0;const giftLines=draft.giftName.trim()?wrap(ctx,draft.giftName,1060).length:0;ctx.font='26px Georgia';const dedicationLines=draft.dedication.trim()?wrap(ctx,draft.dedication,1060).length:0;const footer=(signatureLines?45+signatureLines*38:0)+((giftLines||dedicationLines)?70+giftLines*38+(dedicationLines?26+dedicationLines*32:0):0);canvas.height=Math.max(draft.message.length>450?1800:1400,Math.ceil(photoHeight+132+headingCount*57+32+lineCount*56+footer+90));canvas.dataset.imageHeight=String(photoHeight);const palette={window:['#14283b','#f3e9d9','#755b35'],tree:['#222c2c','#f4eddc','#796034'],river:['#142e3c','#e8eff0','#365c6e'],newyear:['#1a2533','#f4e8d1','#6f5126']}[draft.style];ctx.fillStyle=palette[0];ctx.fillRect(0,0,1200,canvas.height);const imageH=photoHeight;
 if(creativeArt){cover(ctx,creativeArt,0,0,1200,imageH);}else if(art){const crops={window:[80,250,600,560],tree:[350,0,1100,620],river:[250,580,1200,260],newyear:[250,0,1250,700]},[x,y,w,h]=crops[draft.style];const shift=creativeVariant*35;const cx=x+shift;const cw=Math.min(w,art.width-cx),ch=Math.min(h,art.height-y),ratio=1200/imageH;const sw=Math.min(cw,ch*ratio),sh=Math.min(ch,cw/ratio);ctx.drawImage(art,cx+(cw-sw)/2,y+(ch-sh)/2,sw,sh,0,0,1200,imageH);}const shade=ctx.createLinearGradient(0,0,0,imageH);shade.addColorStop(0,'#061320a0');shade.addColorStop(.5,'#06132000');shade.addColorStop(1,'#061320a0');ctx.fillStyle=shade;ctx.fillRect(0,0,1200,imageH);ctx.fillStyle='#fff0d1';ctx.font='24px system-ui';ctx.fillText('LE VILLAGE DES LUMIÈRES',65,72);if(draft.collection==='newyear'){ctx.font='76px Georgia';ctx.fillStyle='#ffe6b2';ctx.fillText('Bonne année 2027',65,180);ctx.font='24px Georgia';ctx.fillText('Une lumière pour les jours à inventer',68,226);}gift(ctx,draft.gift);
 if(photo){ctx.save();ctx.beginPath();ctx.roundRect(65,imageH-470,420,420,12);ctx.clip();cover(ctx,photo,65,imageH-470,420,420,Number($('#studio-zoom').value),Number($('#studio-x').value),Number($('#studio-y').value));ctx.restore();ctx.strokeStyle='#f4e4c4';ctx.lineWidth=5;ctx.strokeRect(65,imageH-470,420,420);}
 ctx.fillStyle=palette[1];ctx.fillRect(0,imageH,1200,canvas.height-imageH);ctx.strokeStyle=palette[2];ctx.lineWidth=2;ctx.strokeRect(30,30,1140,canvas.height-60);ctx.fillStyle=palette[2];let y=imageH+70;ctx.font='24px system-ui';ctx.fillText('UN CADEAU DE LUMIÈRE',65,y);y+=62;
 const heading=[draft.salutation,draft.recipient].filter(Boolean).join(' ');y=textBlock(ctx,heading,65,y,1060,48,57)+32;
 const size=44;
 ctx.fillStyle='#172b37';y=textBlock(ctx,message,65,y,1060,size,size*1.27);ctx.fillStyle=palette[2];if(signatureLines)y=textBlock(ctx,draft.signature,65,y+45,1060,32,38);if(giftLines||dedicationLines){y+=70;if(giftLines)y=textBlock(ctx,draft.giftName,65,y,1060,32,38);if(dedicationLines)textBlock(ctx,draft.dedication,65,y+26,1060,26,32);}canvas.dataset.ready='true';if(examine)examine.disabled=false;}
 async function open(state,collection){if(!state.chapters.tree)return false;origin=document.activeElement;if(!draft){draft=M.suggest(state);try{const saved=JSON.parse(localStorage.getItem(M.KEY));if(saved?.version===1){draft=M.normalize(saved);hasUserDraft=true;}}catch{}if(collection==='newyear'&&!hasUserDraft)draft=M.suggest(state,'warm','newyear');fields();}if(collection==='newyear'){draft.collection='newyear';draft.style='newyear';fields();}dialog.showModal();window.WorkshopEditions?.studio(dialog,()=>draft);$('#studio-transcript').open=innerWidth<=680;$('#studio-title').focus();status(collection==='newyear'?'Collection 2027 · ton texte existant est conservé. Utilise Nouvelle suggestion pour en proposer un autre.':'Aperçu local · aucun envoi automatique.');await render();return true;}
 function close(){dialog.close();}
 dialog.addEventListener('close',()=>{if(!dialog.open&&(document.activeElement===document.body||dialog.contains(document.activeElement))&&origin?.isConnected)origin.focus({preventScroll:true});});$('#studio-close').addEventListener('click',close);
 dialog.querySelectorAll('.studio-fields input,.studio-fields select,.studio-fields textarea').forEach(el=>el.addEventListener('input',()=>{const previousGift=draft.gift,previousName=draft.giftName;read();if(el.id==='studio-tone')helper.querySelector('[data-writing=tone]').value=draft.tone;if(el.id==='studio-collection')helper.querySelector('[data-writing=occasion]').value=draft.collection==='newyear'?'newyear':'winter';hasUserDraft=true;if(el.id==='studio-collection'&&draft.collection==='newyear'){draft.style='newyear';$('#studio-style').value='newyear';}const names={star:'L’étoile des possibles',globe:'La boule des rencontres',lantern:'La lanterne des départs'};if(el.id==='studio-gift'&&previousName===names[previousGift]){draft.giftName=names[draft.gift];$('#studio-giftName').value=draft.giftName;}dirty=true;$('#studio-canvas').dataset.ready='false';render();}));
 let suggestionIndex=0,greetingIndex=0;
 $('#studio-greetings').onclick=()=>{if(!confirm('Remplacer uniquement la salutation et la signature ? Ton message reste conservé.'))return;let next;do{next=M.suggest(getState(),draft.tone,draft.collection,++greetingIndex);}while(next.salutation===draft.salutation);draft.salutation=next.salutation;draft.signature=next.signature;dirty=true;fields();render();status('Salutation et signature proposées localement.');};
 $('#studio-suggest').onclick=()=>{if((dirty||hasUserDraft)&&!confirm('Remplacer le message modifié par une nouvelle suggestion ?'))return;let next;do{next=M.suggest(getState(),draft.tone,draft.collection,++suggestionIndex);}while(next.message===draft.message);draft.message=window.VillagePublication?.text('copy-wish',next.message)||next.message;dirty=true;fields();render();status('Suggestion locale adaptée à ton aventure et au ton choisi.');};
 $('#studio-reset').onclick=()=>{if(!confirm('Recommencer cette carte et retirer sa photo ? Le brouillon enregistré reste conservé.'))return;draft=M.suggest(getState(),'warm',draft.collection);creativeArt?.close?.();creativeArt=null;creativeVariant=0;removePhoto();dirty=false;hasUserDraft=false;fields();render();};
 function getState(){return window.getVillageStudioState();}
 function currentCrop(){return {zoom:Number($('#studio-zoom').value),x:Number($('#studio-x').value),y:Number($('#studio-y').value)}}
 function removePhoto(){++photoSerial;photo?.close?.();photo=null;$('#studio-photo').value='';$('#studio-crop').hidden=true;for(const id of ['zoom','x','y'])$('#studio-'+id).value=id==='zoom'?'1':'0';}
 $('#studio-remove-photo').onclick=()=>{removePhoto();render();status('Photo retirée de la mémoire du studio.');};
 $('#studio-photo').onchange=async event=>{const ticket=++photoSerial,file=event.target.files[0];if(!file)return;try{if(file.size>8*1024*1024)throw Error('La photo dépasse 8 Mo.');const bytes=new Uint8Array(await file.arrayBuffer());M.validatePhoto(bytes);const image=await createImageBitmap(file);if(ticket!==photoSerial){image.close();return;}photo?.close?.();photo=image;$('#studio-crop').hidden=false;const framing=VillageEditions.crop(draft.crop);for(const id of ['zoom','x','y'])$('#studio-'+id).value=framing[id];dirty=true;await render();status('Photo ajoutée uniquement en mémoire. Elle ne sera pas enregistrée dans le brouillon.');}catch(error){status(error instanceof DOMException?'Cette photo est illisible. Choisis une autre image.':error.message||'Cette photo est illisible.');event.target.value='';}};
 for(const id of ['zoom','x','y'])$('#studio-'+id).oninput=()=>{draft.crop=currentCrop();dirty=true;render()};
 $('#studio-save').onclick=()=>{try{localStorage.setItem(M.KEY,JSON.stringify(M.normalize(draft)));status('Brouillon enregistré sur cet appareil, sans photo.');dirty=false;}catch{status('Stockage indisponible : ta carte reste en mémoire. Télécharge le PNG pour la garder.');}};
 $('#studio-forget').onclick=()=>{if(!confirm('Effacer le brouillon enregistré sur cet appareil ?'))return;try{localStorage.removeItem(M.KEY);status('Brouillon enregistré effacé; la carte ouverte reste en mémoire.');}catch{status('Stockage indisponible.');}};
 async function png(){await render();if(!$('#studio-canvas').getContext('2d'))throw Error('Canvas indisponible');return new Promise((resolve,reject)=>$('#studio-canvas').toBlob(b=>b?resolve(b):reject(Error('Export indisponible.')),'image/png'));}
 function save(blob){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='studio-des-lumieres.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 $('#studio-download').onclick=async()=>{try{save(await png());status('PNG prêt : '+$('#studio-canvas').width+' × '+$('#studio-canvas').height+' pixels.');}catch{status('Export indisponible. Tu peux copier ton message.');}};
 $('#studio-copy').onclick=async()=>{try{await navigator.clipboard.writeText(M.text(draft));status('Message copié.');}catch{const block=$('#studio-copy-text');block.parentElement.open=true;block.focus();const selection=getSelection(),range=document.createRange();range.selectNodeContents(block);selection.removeAllRanges();selection.addRange(range);status('Copie automatique indisponible : le texte est sélectionné pour une copie manuelle.');}};
 $('#studio-share').onclick=async()=>{if(!navigator.share){status('Partage indisponible ici : télécharge le PNG, prépare un e-mail ou copie le message.');return;}try{let file=null;try{file=new File([await png()],'studio-des-lumieres.png',{type:'image/png'});}catch{}const data={title:'Une lumière pour toi',text:outbound()};let canFiles=false;try{canFiles=!!file&&navigator.canShare?.({files:[file]})===true;}catch{canFiles=false;}if(canFiles)data.files=[file];await navigator.share(data);status('Retour du partage. Vérifie le résultat dans ton application.');}catch(error){status(error.name==='AbortError'?'Partage annulé. Ta carte reste disponible.':'Partage refusé ou indisponible. Télécharge le PNG ou copie le message.');}};
 attachCreativeStudio({getState,getDraft:()=>draft,getArt:()=>art,hasPersonal:()=>dirty||hasUserDraft,apply:async result=>{
  const before=JSON.stringify(draft);let nextArt=null;if(result.image){const data=VillageCreativeModel.imageData(result.image);nextArt=await createImageBitmap(new Blob([data.bytes]));}
  if(JSON.stringify(draft)!==before){nextArt?.close?.();throw Error('STALE_DRAFT');}
  const next=M.normalize({...draft,...result.patch});creativeArt?.close?.();creativeArt=nextArt;creativeVariant=result.visual.variant;draft=next;dirty=true;hasUserDraft=true;fields();await render();status('Création personnalisable en mémoire, sans enregistrement automatique.');
 }});
 return {open};
})();
;
/* Source: effects.js */
'use strict';
window.createVillageSnow=(getState,onFrame)=>{
 const host=document.querySelector('#scene-frame'),canvas=document.createElement('canvas');canvas.id='recovery-atmosphere';canvas.setAttribute('aria-hidden','true');host.append(canvas);const ctx=canvas.getContext('2d');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');let mode='auto',paused=false,event=null,eventStart=0,eventTime=0,raf=0,previous=0,frames=0,w=1,h=1,flight=null;
 const snow=Array.from({length:120},(_,i)=>({x:((i*73.37)%101)/101,y:((i*47.13)%103)/103,z:1+(i%3),phase:i*.73}));
 const stats={frames:0,snow:0,bursts:0,enabled:false,paused:false,reason:'initializing',event:null,frameMs:0};
 function enabled(){return !paused&&!document.hidden&&mode!=='off'&&!(mode==='auto'&&reduce.matches)&&!!ctx;}
 function resize(){const r=host.getBoundingClientRect();w=r.width;h=r.height;canvas.width=Math.round(w*Math.min(devicePixelRatio,1.5));canvas.height=Math.round(h*Math.min(devicePixelRatio,1.5));ctx?.setTransform(Math.min(devicePixelRatio,1.5),0,0,Math.min(devicePixelRatio,1.5),0,0);}
// Normalized sky coordinates, ignition times and shell families for the fixed score.
 const cues=[[2.5,0.18,0.27,0],[5.2,0.71,0.22,1],[8.4,0.43,0.19,2],[11.3,0.28,0.24,3],[14.1,0.74,0.16,0],[15.6,0.51,0.29,1],[18.3,0.19,0.23,2],[20.7,0.68,0.19,3],[22.5,0.41,0.12,0],[23.05,0.76,0.24,2],[25.1,0.26,0.18,1],[26.4,0.78,0.26,2],[28.2,0.56,0.13,3],[30.6,0.15,0.22,0],[32.2,0.68,0.24,1],[32.85,0.27,0.26,1],[33.7,0.38,0.14,2],[35.6,0.74,0.17,3],[36.9,0.26,0.21,1],[38.3,0.48,0.1,0],[38.8,0.22,0.2,3],[39.3,0.8,0.22,2],[40.2,0.19,0.26,3],[40.7,0.81,0.22,2],[41.2,0.56,0.14,1],[42.1,0.37,0.18,0],[42.62,0.67,0.16,0]];
 const clamp=x=>Math.max(0,Math.min(1,x));
 const ramp=(t,a,b)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u);};
 function glow(x,y,rx,ry,rgb,alpha){
   if(alpha<=.003)return;
   ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
   const g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba('+rgb+','+alpha+')');g.addColorStop(1,'rgba('+rgb+',0)');
   ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
 }
 const verses={
   christmas:['Joyeux Noël 2026','Que cette nuit vous enveloppe de lumière','Que l’amour réchauffe chaque foyer','Que la paix veille sur ceux que vous aimez','Que vos souhaits trouvent leur étoile','Le Village des Lumières vous souhaite un Noël doux et lumineux'],
   newyear:['Bonne Année 2027','Que l’aube nouvelle vous élève','Que vos rêves prennent leur lumière','Que la joie accompagne chacun de vos pas','Que l’espérance ouvre l’année à venir','Le Village des Lumières vous souhaite une année 2027 brillante et heureuse']
 };
 const starts={christmas:[8,12.3,16.7,21.1,25.6,30.1,35],newyear:[7,12.4,18.3,24.4,31,37.6,45]};
 const veil=document.createElement('div');
 veil.className='season-shade';veil.setAttribute('aria-hidden','true');
 Object.assign(veil.style,{position:'absolute',inset:'0',pointerEvents:'none',zIndex:'3',opacity:'0'});
 host.append(veil);
 const caption=document.createElement('div');
 caption.className='season-verse';caption.setAttribute('role','status');caption.setAttribute('aria-atomic','true');
 Object.assign(caption.style,{position:'absolute',left:'50%',top:'50%',width:'min(88%, 800px)',transform:'translate(-50%,-50%)',zIndex:'7',pointerEvents:'none',textAlign:'center',textWrap:'balance',fontFamily:'"Instrument Serif",Georgia,serif',fontWeight:'400',lineHeight:'1.06',color:'#ffe3ab',textShadow:'0 1px 2px #23180c, 0 2px 7px #302215, 0 0 18px rgba(248,187,96,.36)'});
 caption.hidden=true;host.append(caption);
 let wordsTimer=0,glyphs=[],lineTop=0,lineBottom=0,phraseStart=0,layoutWidth=0,layoutHeight=0;
 function locateLetters(){
   // DOM ranges follow the actual font and line breaks on each visitor's display.
   const rect=host.getBoundingClientRect(),box=caption.getBoundingClientRect(),range=document.createRange(),node=caption.firstChild;
   glyphs=[];if(!node)return;
   lineTop=box.top-rect.top;lineBottom=box.bottom-rect.top;
   for(let i=0;i<node.length;i++){
     if(node.data[i]===' ')continue;
     range.setStart(node,i);range.setEnd(node,i+1);
     const cell=range.getBoundingClientRect();
     glyphs.push([cell.left-rect.left+cell.width*.48,cell.top-rect.top+cell.height*(.3+(i%3)*.12)]);
   }
   layoutWidth=w;layoutHeight=h;
 }
 function updateVerse(){
   if(!verses[event]||paused)return;
   const t=(performance.now()-eventStart)/1000,marks=starts[event],end=marks[6];
   const still=reduce.matches||mode==='off'||mode==='reduced';
   veil.style.opacity=String((event==='christmas'?.48:.53)*(still?1:ramp(t,0,1.8)*(1-ramp(t,end-1,end))));
   const index=marks.findIndex((n,i)=>i<6&&t>=n&&t<marks[i+1]);
   caption.hidden=index<0;if(index<0){glyphs=[];return;}
   const line=verses[event][index],changed=caption.textContent!==line;
   if(changed){
     caption.style.fontSize=index===0?'clamp(36px,6vw,76px)':line.length>48?'clamp(26px,4.5vw,54px)':'clamp(29px,5.1vw,62px)';
     caption.textContent=line;phraseStart=marks[index];
   }
   if(changed||w!==layoutWidth||h!==layoutHeight)locateLetters();
   caption.style.opacity=String(still?1:ramp(t,marks[index],marks[index]+.86)*(1-ramp(t,marks[index+1]-.48,marks[index+1])));
 }
 function startVerses(){
   clearInterval(wordsTimer);caption.hidden=true;caption.textContent='';glyphs=[];veil.style.opacity='0';
   if(!verses[event])return;
   veil.style.background=event==='christmas'?'linear-gradient(125deg,#181825,#2e1d18)':'linear-gradient(135deg,#071527,#19172a)';
   updateVerse();wordsTimer=setInterval(updateVerse,80);
 }
 function pearl(x,y,r,alpha,star=false){
   if(alpha<=.01)return;
   ctx.save();ctx.globalAlpha*=alpha;ctx.fillStyle='#ffe5ae';
   ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();
   if(star){ctx.beginPath();ctx.moveTo(x,y-r*3.8);ctx.quadraticCurveTo(x+r*.26,y-r*.26,x+r*2.7,y);ctx.quadraticCurveTo(x+r*.26,y+r*.26,x,y+r*3.8);ctx.quadraticCurveTo(x-r*.26,y+r*.26,x-r*2.7,y);ctx.quadraticCurveTo(x-r*.26,y-r*.26,x,y-r*3.8);ctx.fill();}
   ctx.restore();
 }
 function lettering(t){
   if(!glyphs.length||caption.hidden)return;
   const age=t-phraseStart,christmas=event==='christmas',span=Math.min(w*.25,125);
   const sourceX=christmas?w*.385:w*.5,sourceY=christmas?h*.19:h*.48;
   for(let i=0;i<glyphs.length;i++){
     const [gx,gy]=glyphs[i],p=ramp(age,i*.006,i*.006+1.15);
     const angle=i*2.399,remaining=1-p;
     const x=gx*p+sourceX*remaining+Math.sin(angle+p*3)*remaining*span;
     const y=gy*p+sourceY*remaining-Math.sin(p*Math.PI)*h*(.08+.05*Math.cos(angle));
     pearl(x,y,1+(i%3)*.32,remaining*.9,i%9===0);
   }
   // Two fine constellations frame the verse without a plate behind it.
   const opacity=ramp(age,.4,1.2)*Number(caption.style.opacity);
   for(const sign of [-1,1]){
     const cy=sign<0?lineTop-9:lineBottom+10;
     for(let k=-6;k<=6;k++){
       const arc=Math.cos(k*Math.PI/13),x=w*.5+k*span/7,y=cy+sign*arc*3;
       const twinkle=.58+.22*Math.sin(t*1.4+k);
       pearl(x,y,k===0?1.4:1,opacity*arc*twinkle,k===0||Math.abs(k)===4);
     }
   }
 }
 function parcel(t){
   if(t<1||t>12)return;
   const approach=ramp(t,1,7),opening=ramp(t,6.4,8.3),fade=1-ramp(t,9,12);
   const size=(.012+.074*approach)*Math.min(w,h),x=w*(.49-.105*approach),y=h*(.28-.092*approach)-Math.sin(t*.8)*2;
   ctx.save();ctx.globalAlpha=fade*ramp(t,1,2);ctx.translate(x,y);ctx.rotate(-.10+.08*approach);ctx.scale(size,size);
   function facet(points,color){ctx.beginPath();points.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.closePath();ctx.fillStyle=color;ctx.fill();}
   glow(0,-.3,2.1,2,'255,205,124',.28+opening*.27);
   facet([[-.62,-.20],[.14,.02],[.14,.67],[-.62,.40]],'#97574a');facet([[.14,.02],[.68,-.28],[.68,.36],[.14,.67]],'#683d36');
   facet([[-.34,-.11],[-.22,-.08],[-.22,.55],[-.34,.51]],'#e8bd75');
   ctx.save();ctx.translate(-.16*opening,-.72*opening);ctx.rotate(-.26*opening);
   facet([[-.70,-.25],[-.11,-.54],[.72,-.30],[.14,.02]],'#bc8066');
   facet([[-.70,-.25],[.14,.02],[.14,.16],[-.70,-.12]],'#a95e4d');
   facet([[-.46,-.36],[-.31,-.44],[.53,-.20],[.38,-.12]],'#f4d390');
   ctx.strokeStyle='#ffe1a1';ctx.lineWidth=.045;
   for(const sign of [-1,1]){ctx.beginPath();ctx.moveTo(0,-.4);ctx.bezierCurveTo(sign*.65,-1.13,sign*.68,-.48,0,-.4);ctx.stroke();}
   ctx.restore();
   // Threads lift away from the open lid before the words appear.
   ctx.save();ctx.globalAlpha*=opening*.8;ctx.strokeStyle='#ffe4ae';ctx.lineWidth=.018;
   for(let strand=0;strand<5;strand++){
     const side=(strand-2)*.31,reach=opening*(1.7+Math.cos(strand)*.45);
     ctx.beginPath();ctx.moveTo(.04,-.1);ctx.bezierCurveTo(side*.1,-.65,side*1.5,-reach,side,-reach-.32);ctx.stroke();
     pearl(side,-reach-.32,.028,.9,true);
   }
   ctx.restore();
   for(let i=0;i<18;i++){const u=((i*.619+t*.24)%1);glow(Math.sin(i*2.4)*u*1.6,-.32-u*2,.065,.095,'255,229,170',opening*(1-u));}ctx.restore();
 }
 function skyClock(t){
   if(t>10)return;
   const cx=w*.5,cy=h*.5,r=Math.min(w,h)*.185,angle=q=>-Math.PI/2+q*Math.PI*2;
   const u=ramp(t,1.8,5.25),a=angle(u),endX=cx,endY=cy-r;
   const approach=ramp(t,.15,1.95),fade=ramp(t,0,.35)*(1-ramp(t,6.6,9.8));
   ctx.save();ctx.globalAlpha=fade;
   function cometPoint(p){return [w*.13+(endX-w*.13)*p,h*.18+(endY-h*.18)*p-Math.sin(Math.PI*p)*h*.12];}
   for(let i=0;i<39;i++){
     const step=i/38;
     if(t<2.1){
       const p=approach-step*.3;if(p<0)continue;
       const [x,y]=cometPoint(p);pearl(x,y,1.7-step,1-step,i===0);
     }else{
       const part=u-step*.27;if(part<0)continue;
       pearl(cx+r*Math.cos(angle(part)),cy+r*Math.sin(angle(part)),1.6-step,(1-step)*(1-ramp(t,5.4,6.5)),i===0);
     }
   }
   ctx.strokeStyle='rgba(249,213,141,.86)';ctx.lineWidth=1.05;
   ctx.beginPath();ctx.arc(cx,cy,r,-Math.PI/2,a);ctx.stroke();
   ctx.lineWidth=.6;ctx.strokeStyle='rgba(239,216,164,.55)';ctx.beginPath();ctx.arc(cx,cy,r*.90,-Math.PI/2,a);ctx.stroke();
   for(let i=0;i<60;i++){
     if(i/60>u)break;
     const b=angle(i/60),major=i%5===0;
     ctx.beginPath();ctx.moveTo(cx+Math.cos(b)*r*.96,cy+Math.sin(b)*r*.96);
     ctx.lineTo(cx+Math.cos(b)*r*(major?.84:.93),cy+Math.sin(b)*r*(major?.84:.93));ctx.stroke();
     if(major)pearl(cx+r*Math.cos(b),cy+r*Math.sin(b),1.9,.92,i%15===0);
   }
   if(t>4.15){
     ctx.globalAlpha*=ramp(t,4.15,5.4)*(1-ramp(t,6.4,7.4));
     ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='italic '+Math.round(r*.77)+'px "Instrument Serif",Georgia,serif';
     ctx.shadowColor='#321f13';ctx.shadowBlur=5;ctx.fillStyle='#f8db99';ctx.fillText('2027',cx,cy);
   }
   ctx.restore();
 }
 function vigil(t){
   parcel(t);
   const warm=ramp(t,0,7)*(1-ramp(t,32,35)),tree=ramp(t,7,16)*warm,finale=ramp(t,24,30)*warm;
   const point=window.VillageScene?.project('tree')||[w*.64,h*.55];
   const [x,y]=point;
   for(const [i,name] of ['wishes','snow','gifts'].entries()){
     const p=window.VillageScene?.project(name)||[[w*.26,h*.60],[w*.47,h*.53],[w*.94,h*.54]][i];
     const lit=warm*ramp(t,i*2,i*2+3);
     glow(p[0],p[1]-h*.055,w*.058,h*.105,'255,175,83',lit*.42);
     glow(p[0],p[1]+h*.12,w*.09,h*.026,'250,189,112',lit*.23);
   }
   glow(x,y-h*.16,w*.11,h*.34,'255,199,104',tree*(.2+finale*.17));
   for(let i=0;i<66;i++){const u=i/66, angle=i*2.4+t*.035;
     const sx=x+Math.cos(angle)*u*w*.072,sy=y-h*.47+u*h*.45;
     ctx.fillStyle='rgba(255,222,150,'+tree*(.53+.38*Math.sin(i+t*1.3))+')';ctx.beginPath();ctx.arc(sx,sy,.7+u*1.2,0,Math.PI*2);ctx.fill();}
   glow(x,y-h*.47,w*.027,h*.056,'255,232,178',tree*.82);
   for(let i=0;i<36;i++){const u=(i*.618+t*.046)%1;
     glow(x+Math.sin(i*7.2+u*2)*w*.145,y-u*h*.51,2.8,3.3,'255,215,145',finale*Math.sin(Math.PI*u)*.75);}
 }
 function reveillon(t){
   skyClock(t);
   const palette=['246,202,133','193,220,231','235,181,164','249,225,178'];
   cues.forEach(([at,nx,ny,form],k)=>{
     const age=t-at;if(age< -1.05||age>2.85)return;
     const x=w*(.21+nx*.68),y=h*(.035+ny*.66),scale=Math.min(w,h)*(.17+(k%3)*.032+(at>35?.075:0)),rgb=palette[form];
     if(age<0){const u=1+age/1.05;glow(x+Math.sin(u*3)*4,y+(1-u*u)*h*.36,2,6,'255,218,157',u*.85);return;}
     const flash=Math.exp(-age*5),fall=age*age*h*.024;
     glow(x,y,scale*.65,scale*.55,rgb,flash*.48);
     glow(x,h*.68,w*.19,h*.09,rgb,flash*.23);
     glow(x,h*.84,w*.25,h*.028,rgb,flash*.18);
     const count=innerWidth<650?44:78,spread=1-Math.exp(-age*1.68);
     for(let i=0;i<count;i++){
       const a=i*2.39996+k*.63,seed=(i*37%89)/89;
       let r=scale*(form===1?.92: .34+.69*seed)*spread;
       if(form===3)r*=.7+.3*Math.cos(5*a);
       const dx=Math.cos(a)*r,dy=Math.sin(a)*r*(form===1?.52:.93)+fall*(form===2?1.55:1);
       ctx.strokeStyle='rgba('+rgb+','+clamp((1-age/2.85)*(.45+.55*seed)*(form===2?.77+.23*Math.sin(i+t*22):1))+')';
       const tail=(form===2?.52:.32)*Math.exp(-age*.28);
       ctx.lineWidth=.85+seed*1.05;ctx.beginPath();ctx.moveTo(x+dx*(1-tail),y+(dy-fall)*(1-tail)+fall*.55);
       ctx.quadraticCurveTo(x+dx*(1-tail*.42),y+dy-fall*.46,x+dx,y+dy);ctx.stroke();
       if(seed>.5&&age<2.3){ctx.fillStyle='rgba(255,243,213,'+clamp((1-age/2.3)*(.5+seed*.45))+')';ctx.fillRect(x+dx-.7,y+dy-.7,1.6,1.6);}

     }stats.bursts=Math.max(stats.bursts,k+1);
   });
 }
 function draw(now){
  if(!enabled()){raf=0;onFrame(null);return;}const start=performance.now(),dt=previous?Math.min(.05,(now-previous)/1000):.016;previous=now;ctx.clearRect(0,0,w,h);frames++;stats.frames=frames;stats.enabled=true;
  const slow=mode==='reduced',count=slow?24:innerWidth<700?70:120;stats.snow=count;
  for(let i=0;i<count;i++){
   const f=snow[i],speed=f.z*.008;f.y=(f.y+dt*speed)%1;f.x=(f.x+dt*(.004+Math.sin(now/9000+f.phase)*.002)+1)%1;
   const r=f.z===3?1.6:.5+f.z*.3;ctx.globalAlpha=.2+f.z*.12;ctx.fillStyle='#e9f1f2';ctx.beginPath();ctx.ellipse(f.x*w+Math.sin(now/4500+f.phase)*f.z*6,f.y*h,r,r*1.2,.4,0,Math.PI*2);ctx.fill();
  }
  ctx.globalAlpha=1;const state=getState(),lit=['wishes','snow','gifts'].filter(k=>state.chapters[k]).length;
  if(lit){const reflection=ctx.createLinearGradient(0,h*.75,0,h);reflection.addColorStop(0,'#deb26e00');reflection.addColorStop(.7,'#deb26e11');reflection.addColorStop(1,'#deb26e00');ctx.fillStyle=reflection;ctx.fillRect(0,h*.75,w,h*.25);for(let i=0;i<12;i++){ctx.strokeStyle=`rgba(231,193,132,${.018+lit*.009})`;ctx.lineWidth=.5;const y=h*.84+i*4;ctx.beginPath();ctx.moveTo(w*.2+Math.sin(now/1700+i)*8,y);ctx.quadraticCurveTo(w*.55,y+Math.sin(now/1600+i)*2,w*.8,y);ctx.stroke();}}
  if(event){eventTime=event==='finale'?eventTime+dt:Math.max(0,(now-eventStart)/1000);stats.event=event;const time=eventTime;
   if(event==='finale'){
    const colors=['#e5ba81','#dae7e6','#a23145'],end=VillageScene.project('tree');
    for(let i=0;i<3;i++){const p=Math.max(0,Math.min(1,(time-i*.55)/2.8)),start=VillageScene.project(['wishes','snow','gifts'][i]),control=[(start[0]+end[0])/2,Math.min(start[1],end[1])-h*.18];const point=q=>[(1-q)**2*start[0]+2*(1-q)*q*control[0]+q*q*end[0],(1-q)**2*start[1]+2*(1-q)*q*control[1]+q*q*end[1]];
     ctx.strokeStyle=colors[i];ctx.shadowColor=colors[i];ctx.shadowBlur=12;ctx.lineWidth=1.5;ctx.beginPath();for(let n=0;n<=25;n++){const at=point(Math.max(0,p-.18)+n/25*Math.min(.18,p));n?ctx.lineTo(...at):ctx.moveTo(...at);}ctx.stroke();const at=point(p);ctx.fillStyle=colors[i];ctx.beginPath();ctx.arc(...at,3,0,Math.PI*2);ctx.fill();}ctx.shadowBlur=0;
   }else if(verses[event]){if(event==='christmas')vigil(time);else reveillon(time);if(mode!=='reduced')lettering(time);}
  }
  if(flight){flight.elapsed+=dt;const p=Math.min(1,flight.elapsed/1.6),end=VillageScene.project(flight.name),x=(1-p)*w*.5+p*end[0],y=(1-p)*h*.85+p*end[1]-Math.sin(p*Math.PI)*h*.25;ctx.shadowBlur=20;ctx.shadowColor='#f7d18c';ctx.fillStyle='#fff0b8';ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;if(p===1)flight=null;}
  stats.frameMs=performance.now()-start;raf=requestAnimationFrame(draw);onFrame(raf);
 }
 function refresh(){cancelAnimationFrame(raf);raf=0;previous=0;stats.enabled=enabled();stats.paused=paused;stats.reason=document.hidden?'hidden':paused?'paused':mode==='off'?'disabled':mode==='auto'&&reduce.matches?'system-reduced-motion':!ctx?'canvas-unavailable':'running';if(enabled())raf=requestAnimationFrame(draw);else{ctx?.clearRect(0,0,w,h);onFrame(null);}}
 new ResizeObserver(resize).observe(host);resize();document.addEventListener('visibilitychange',refresh);reduce.addEventListener('change',refresh);refresh();
 window.RecoveryFX={setMode(value){if(['auto','full','reduced','off'].includes(value))mode=value;refresh();},pause(value){paused=!!value;refresh();},sendLight(name){if(['wishes','snow','gifts'].includes(name))flight={name,elapsed:0};},setEvent(value,offset=0){if(!['christmas','newyear'].includes(value)&&window.RecoveryCalendar?.stats().current)return;event=value;eventStart=performance.now()-offset;eventTime=offset/1000;stats.event=value;stats.bursts=0;startVerses();refresh();},stats:()=>({...stats,mode,eventTime:Math.round(eventTime*100)/100,elapsed:performance.now()-eventStart}),stop(){cancelAnimationFrame(raf);paused=true;refresh();}};
 return {stats:()=>({...stats,profile:{enabled:enabled()},raf:!!raf}),stop:()=>RecoveryFX.stop()};
};
;
/* Source: ../script.js */
'use strict';

// Le Village des Lumières — JavaScript sans bibliothèque ni serveur.
// Un petit état est enregistré localement pour conserver la progression.
const model = VillageState;
const giftMessages = [
  'Que les plus petits instants deviennent tes plus beaux souvenirs.',
  'Que cette saison t’apporte de belles rencontres et des éclats de rire.',
  'Que ton année soit remplie de rêves audacieux et de douceur.'
];
const giftNames = ['Le cadeau étoilé', 'Le cadeau givré', 'Le cadeau doré'];
let state = loadState();
let soundEnabled = false;
let audioContext = null;
let toastTimer = null;
let snowAnimation = null;

const $ = (selector) => document.querySelector(selector);
const scene = $('#scene-frame');
const missionDialog = $('#mission-dialog');
const missionContent = $('#mission-content');
const helpDialog = $('#help-dialog');

function loadState() {
  try { return model.loadState(localStorage); } catch { return model.normalize(); }
}
function saveState() {
  try { if (!model.saveState(localStorage, state)) showToast('Sauvegarde indisponible : garde cet onglet ouvert.'); }
  catch { showToast('Sauvegarde indisponible : garde cet onglet ouvert.'); }
}
function guardChapter(chapter) {
  if (model.canEnter(chapter, state)) return true;
  const hint = chapter === 'snow' ? 'L’éclat des souhaits doit d’abord briller. Visite la Poste à gauche.' : chapter === 'gifts' ? 'La machine à neige doit d’abord être réparée. Visite la Poste, puis l’Atelier des flocons.' : 'Réunis les éclats de la Poste, des Flocons puis des Cadeaux pour réveiller le sapin.';
  openDialog(`${dialogHead('✧', 'UN PEU DE PATIENCE', 'La magie se <em>prépare.</em>', hint)}<button class="dialog-primary" id="mission-return">Retourner au village</button>`);
  wireReturnButton(); return false;
}
function completedCount() { return ['wishes', 'snow', 'gifts'].filter((key) => state.chapters[key]).length; }
function allCompleted() { return completedCount() === 3; }
function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[char]));
}
window.getVillageStudioState = () => state;
function updateView() {
  document.querySelector('#finale-tools').hidden = !state.chapters.tree;
  VillageScene.render(state);
  const count = completedCount();
  const hero = model.getHero(state);
  document.documentElement.dataset.theme = state.theme;
  $('#theme-select').value = state.theme;
  $('#theme-welcome').textContent = VillageStory.themes[state.theme].welcome;
  $('#hero-title').textContent = hero.title;
  $('#hero-description').textContent = hero.description;
  $('#hero-action').textContent = hero.label + (document.querySelector('#recovery-stage') ? '' : ' ↗');
  $('#hero-action').dataset.next = hero.next;
  $('#progress-number').textContent = String(count).padStart(2, '0');
  $('#progress-bar').setAttribute('aria-valuenow', String(count));
  $('#progress-fill').style.width = `${count / 3 * 100}%`;
  $('#progress-caption').textContent = count === 3 ? 'Tous les éclats sont réunis !' : count === 0 ? "Les trois éclats t'attendent." : `${count} éclat${count > 1 ? 's' : ''} retrouvé${count > 1 ? 's' : ''}. Continue !`;
  for (const key of ['wishes', 'snow', 'gifts']) {
    scene.classList.toggle(`solved-${key}`, state.chapters[key]);
    $(`[data-star="${key}"]`).classList.toggle('on', state.chapters[key]);
  }
  scene.classList.toggle('world-complete', state.chapters.tree);
  scene.dataset.lights = count;
  scene.style.setProperty('--finale-accent', VillageStory.finale(state).accent);
  scene.dataset.gift = state.choices.giftChoice ?? 'neutral';
  for (const item of model.getAvailableInteractions(state)) {
    document.querySelectorAll(`[data-chapter="${item.chapter}"]`).forEach(el => {el.title = item.available ? 'Entrer ou revoir' : 'Découvrir comment ouvrir ce lieu';el.classList.toggle('next-chapter', item.chapter === hero.next);});
  }
  $('#village-heading').textContent = state.chapters.tree ? 'LE VILLAGE DES LUMIÈRES' : 'LE VILLAGE S’ÉVEILLE · ' + count + ' / 3';
  document.dispatchEvent(new Event('village:view'));
  $('#world-tree').setAttribute('aria-label', allCompleted() ? 'Ouvrir la surprise finale du grand sapin' : 'Voir le grand sapin, encore endormi');
}
function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2800);
}
function playNotes(frequencies = [523.25]) {
  if (!soundEnabled) return;
  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
    frequencies.forEach((frequency, index) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const start = audioContext.currentTime + index * .11;
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(.0001, start);
      gain.gain.exponentialRampToValueAtTime(Math.max(.0001, .08 * state.audioPreference.volume), start + .02);
      gain.gain.exponentialRampToValueAtTime(.0001, start + .45);
      oscillator.connect(gain).connect(audioContext.destination);
      oscillator.start(start);
      oscillator.stop(start + .48);
    });
  } catch { /* audio facultatif */ }
}
let dialogOrigin = null;
let storyVariation=0;
function openDialog(html) {
  if (!missionDialog.open) dialogOrigin = document.activeElement;
  missionContent.innerHTML = html;
  if(missionContent.querySelector('.finale-story')){
    const box=document.createElement('section');box.className='story-variation';
    const button=document.createElement('button');button.type='button';button.textContent='Une autre conclusion';
    const text=document.createElement('p');text.setAttribute('role','status');
    button.onclick=()=>{text.textContent=VillageStory.alternative(state,storyVariation++);};
    box.append(button,text);missionContent.append(box);
  }
  if (!missionDialog.open) missionDialog.showModal();
  missionDialog.scrollTop = 0;
  const heading = $('#mission-title');
  if (heading) { heading.tabIndex = -1; heading.focus({preventScroll:true}); }
}
missionDialog.addEventListener('close', () => {
  // A queued close event must not steal a focus already moved to another place.
  if (!missionDialog.open && (document.activeElement === document.body || missionDialog.contains(document.activeElement)) && dialogOrigin?.isConnected) dialogOrigin.focus({preventScroll:true});
});
function closeMission() { if (missionDialog.open) missionDialog.close(); }
function success(key, payload = state.choices) {
  const wasDone = state.chapters[key];
  if (!model.completeChapter(key, state, payload)) return;
  saveState();
  updateView();
  if (!wasDone) {
    playNotes([523, 659, 784]);
    showToast(allCompleted() ? 'Trois éclats réunis ! Va voir le grand sapin ✨' : 'Un éclat de lumière retrouvé ! ✦');
  }
}
function successHeader() { return '<div class="mission-success"><span>✦</span> ÉCLAT DE LUMIÈRE RETROUVÉ</div>'; }
function dialogHead(icon, eyebrow, heading, description) {
  return `<span class="dialog-icon" aria-hidden="true">${icon}</span><span class="dialog-eyebrow">${eyebrow}</span><h2 id="mission-title">${heading}</h2><p>${description}</p>`;
}
function buttonGoText() { return document.querySelector('#recovery-stage') ? 'Retourner au village' : 'Retourner au village ↗'; }
function closeButtonHTML() { return `<button class="dialog-primary" id="mission-return">${buttonGoText()}</button>`; }
function wireReturnButton() {
  $('#mission-return')?.addEventListener('click', () => {
    closeMission();

  });
}

// Dialogue panels use controlled local codes; wish text is inserted with textContent.
function choiceFields(name, legend, options, selected) {
  return `<fieldset class="story-choices"><legend>${legend}</legend>${Object.entries(options).map(([code,item])=>`<label><input type="radio" name="${name}" value="${code}" ${selected===code?'checked':''}>${item.label}</label>`).join('')}</fieldset>`;
}
function character(name, role) { return `<div class="character-name">${name}<small>${role}</small></div>`; }
function bindChoice(name, chapter, options, fallback) {
  missionContent.querySelectorAll(`[name="${name}"]`).forEach(input => input.addEventListener('change', () => {
    if (!model.choose(chapter, state, input.value)) return;
    saveState(); updateView();
    $('#choice-reaction').textContent = options[input.value]?.reaction || fallback;
  }));
}
function openWishes() {
  playNotes([440]);
  const done=state.chapters.wishes;
  const reaction=VillageStory.intentions[state.choices.intention]?.reaction || 'Mira : « Quel élan veux-tu confier à ton souhait ? Tu peux aussi garder le chemin que tu as déjà tracé. »';
  openDialog(`${done?successHeader():''}${character('Mira','Postière des étoiles')}${dialogHead('✉', 'LA POSTE AUX SOUHAITS', done?'Ton souhait veille <em>encore.</em>':'À qui confier <em>la nuit ?</em>', 'Mira range les dernières enveloppes. « Un souhait ne répare pas tout. Mais il peut indiquer par où commencer. »')}
    ${done?'<div class="completion-note" id="saved-wish"></div>':''}
    <form id="wish-form">${choiceFields('intention','Quel élan veux-tu transmettre ?',VillageStory.intentions,state.choices.intention)}
    <p id="choice-reaction" class="character-reply" role="status">${reaction}</p>
    ${done?'':'<label for="wish-input" class="dialog-label">Ton souhait</label><textarea id="wish-input" class="dialog-input" maxlength="160" rows="3" placeholder="J’aimerais que…" required></textarea><div class="dialog-error" id="wish-error" role="status"></div><button class="dialog-primary" type="submit">Confier mon souhait à Mira ✦</button>'}</form>
    ${done?'<p class="dialog-hint">Tu peux changer cet élan sans perdre ton éclat. Éloi t’attend à l’Atelier des flocons.</p>'+closeButtonHTML():'<p class="dialog-hint">Ton souhait reste dans ce navigateur. Son éclat ouvrira l’Atelier des flocons.</p>'}`);
  bindChoice('intention','wishes',VillageStory.intentions,reaction);
  if(done){$('#saved-wish').textContent=state.choices.wishText?`« ${state.choices.wishText} »`:'La Poste garde la lumière de ton passage.';wireReturnButton();return;}
  $('#wish-form').addEventListener('submit', event => {
    event.preventDefault();const value=$('#wish-input').value.trim();
    if(!value){$('#wish-error').textContent='Écris quelques mots avant de confier ton souhait.';$('#wish-input').focus();return;}
    success('wishes',{wishText:value,intention:state.choices.intention});openWishes();
  });
}
function openSnow(replay=false) {
  if(!guardChapter('snow'))return;
  playNotes([587]);
  const done=state.chapters.snow&&!replay;
  const reaction=VillageStory.methods[state.choices.winterMethod]?.reaction || 'Éloi : « Une neige douce ou des facettes brillantes ? Les deux rouages peuvent porter la même lumière. »';
  const positions=[[8,13],[42,14],[76,9],[18,56],[57,43],[79,64],[35,76],[62,77]];
  openDialog(`${done?successHeader():''}${character('Éloi','Artisan de l’hiver')}${dialogHead('❄','L’ATELIER DES FLOCONS',done?'La machine a repris <em>son souffle.</em>':'Cinq flocons pour <em>repartir.</em>',VillageStory.snowEntry(state))}
    ${choiceFields('winterMethod','Comment guider la neige ?',VillageStory.methods,state.choices.winterMethod)}<p id="choice-reaction" class="character-reply" role="status">${reaction}</p>
    ${done?'<p>Le chemin du Chalet est dégagé. Alba, la gardienne des cadeaux, attend ton passage.</p><button class="dialog-secondary" id="replay-snow">Rejouer les cinq flocons</button>'+closeButtonHTML():`<div class="flake-counter" id="flake-counter" aria-live="polite">0 / 5 flocons attrapés</div><div class="catch-stage" id="catch-stage" aria-label="Terrain de jeu des flocons">${positions.map(([left,top],i)=>`<button class="flake" type="button" style="left:${left}%;top:${top}%;" aria-label="Attraper le flocon ${i+1}">❄</button>`).join('')}</div><p class="dialog-hint">Cinq flocons réparent réellement la machine et ouvrent le Chalet. Utilise Tab puis Entrée au clavier.</p>`}`);
  bindChoice('winterMethod','snow',VillageStory.methods,reaction);
  if(done){$('#replay-snow').addEventListener('click',()=>openSnow(true));wireReturnButton();return;}
  let count=0;
  missionContent.querySelectorAll('.flake').forEach(flake=>flake.addEventListener('click',()=>{
    if(flake.disabled||count>=5)return;
    flake.classList.add('caught');flake.disabled=true;count++;
    $('#flake-counter').textContent=`${count} / 5 flocons attrapés`;playNotes([610+count*70]);
    if(count===5){success('snow',{winterMethod:state.choices.winterMethod});openSnow();}
    else missionContent.querySelector('.flake:not(.caught)')?.focus();
  }));
}
function openGifts() {
  if(!guardChapter('gifts'))return;
  playNotes([392]);const done=state.chapters.gifts;
  openDialog(`${done?successHeader():''}${character('Alba','Gardienne des cadeaux')}${dialogHead('✧','LE CHALET DES CADEAUX','Ce qu’on choisit <em>de transmettre.</em>',VillageStory.giftEntry(state))}
    <p>Alba déroule trois rubans. « Aucun paquet n’est plus grand qu’un autre. Lequel portera ton dernier éclat ? »</p>
    <div class="gift-options">${['✦','❄','◇'].map((icon,i)=>`<button class="gift-option" data-gift="${i}" type="button" aria-label="Ouvrir ${giftNames[i]}" aria-pressed="${state.choices.giftChoice===i}"><span aria-hidden="true">${icon}</span>${['Étoilé','Givré','Doré'][i]}</button>`).join('')}</div>
    ${done?`<p class="character-reply">${VillageStory.giftReactions[state.choices.giftChoice??0]}</p><div class="completion-note">${escapeHtml(giftMessages[state.choices.giftChoice??0])}</div><p class="dialog-hint">Changer de cadeau ajuste la finale, sans gagner d’éclat supplémentaire.</p>${closeButtonHTML()}`:'<p class="dialog-hint">Ton choix réveille le Chalet et donne sa nuance à la lumière du Sapin.</p>'}`);
  missionContent.querySelectorAll('[data-gift]').forEach(button=>button.addEventListener('click',()=>{
    const code=Number(button.dataset.gift);
    if(done){if(model.choose('gifts',state,code)){saveState();updateView();}}
    else success('gifts',{giftChoice:code});
    openGifts();
  }));
  if(done)wireReturnButton();
}

function openFinale() {
  if (!guardChapter('tree')) return;
  model.completeChapter('tree', state); saveState(); updateView();
  playNotes([523,659,784,1046]);
  const ending=VillageStory.finale(state);
  openDialog(`<span class="dialog-eyebrow">LA GRANDE ILLUMINATION</span><div class="finale-stars" aria-hidden="true">✦ ✧ ✦</div><h2 id="mission-title">${ending.title}</h2><section class="finale-story" aria-label="Le chemin de tes lumières"><p>${ending.intention}</p><p>${ending.winter}</p><p>${ending.gift}</p></section><p class="santa-next">Au-delà de la place, l’atelier du Père Noël reprend vie. Le Père Noël t’attend près de sa lanterne. Retrouve-le avant de composer ton souvenir.</p>
    <button class="dialog-secondary studio-entry" id="finale-santa">Rencontrer le Père Noël</button><button class="dialog-primary studio-entry" id="finale-studio">Composer une carte dans le Studio des Lumières</button><div class="greeting-card" id="greeting-card"><small>LE VILLAGE DES LUMIÈRES · 2026</small><p id="greeting-preview">Que cette saison t'apporte de la douceur, de la joie et mille petites lumières.</p><span>✦ Avec toute ma lumière ✦</span></div>
    <label class="dialog-label" for="greeting-text">Personnalise ton message</label><textarea id="greeting-text" class="dialog-input" rows="2" maxlength="180">Que cette saison t'apporte de la douceur, de la joie et mille petites lumières.</textarea>
    <div class="dialog-actions"><button class="dialog-primary" id="copy-greeting">Copier ma carte ✉</button><button class="dialog-secondary" id="download-card">Enregistrer en image ↓</button></div><p class="dialog-hint">Partage ton message, ou conserve cette petite lumière pour toi.</p>`);
  $('#finale-santa').addEventListener('click', () => openSanta());
  $('#finale-studio').addEventListener('click', () => VillageStudio.open(state));
  missionDialog.style.setProperty('--finale-accent', ending.accent);
  $('#greeting-text').addEventListener('input', event => {
    $('#greeting-preview').textContent = event.target.value.trim() || 'Un peu de lumière pour toi.';
  });
  $('#copy-greeting').addEventListener('click', async () => {
    const message = $('#greeting-text').value.trim() || 'Un peu de lumière pour toi.';
    const text = `✦ Le Village des Lumières ✦\n\n${message}\n\nAvec toute ma lumière ✨`;
    try { await navigator.clipboard.writeText(text); showToast('Ta carte est copiée ! ✉'); }
    catch {
      const input = $('#greeting-text'); input.focus(); input.select();
      showToast('Sélectionne le texte pour le copier.');
    }
  });
  $('#download-card').addEventListener('click', () => downloadGreetingCard($('#greeting-text').value.trim() || 'Un peu de lumière pour toi.'));
}
// Authored, silent dialogue: no video, remote voice or personal-data transmission.
function openSanta(page=0) {
  if (!model.canEnter('santa',state)) { guardChapter('tree'); return; }
  const ending=VillageStory.finale(state);
  const scenes=[
    ['Une lumière pour chaque fenêtre.', 'Entre, la porte est ouverte. Mira, Éloi et Alba m’ont raconté comment le village a retrouvé sa lumière. Ce soir, chacun de tes gestes compte.'],
    ['Je reconnais tes trois éclats.', ending.intention+' '+ending.winter+' '+ending.gift],
    ['La Lanterne des vœux est à toi.', 'Cette lanterne ne s’éteint pas quand on la partage. Confie-lui tes propres mots : une carte, un souvenir, ou simplement une pensée pour quelqu’un. Tu peux tout modifier et garder ta création sur cet appareil.']
  ];
  const [title,text]=scenes[page];
  openDialog(`${dialogHead('✦','À L’ATELIER DU PÈRE NOËL',title,escapeHtml(text))}<p class="dialog-hint">Une rencontre en trois instants · ${page+1} / 3 · lecture libre, sans son</p><div class="dialog-actions">${page<2?'<button class="dialog-primary" id="santa-next">'+(page===0?'Écouter son message':'Recevoir la Lanterne des vœux')+'</button>':'<button class="dialog-primary" id="santa-create">Composer mon souvenir</button>'}<button class="dialog-secondary" id="santa-return">Revenir au village</button></div>`);
  $('#santa-return').onclick=closeMission;
  if(page<2) $('#santa-next').onclick=()=>openSanta(page+1);
  else $('#santa-create').onclick=()=>{model.completeChapter('santa',state);saveState();updateView();VillageStudio.open(state);};
}
function wrapCanvasText(ctx, text, maxWidth) {
  const words = text.split(/\s+/);
  const lines = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? current + ' ' + word : word;
    if (ctx.measureText(candidate).width > maxWidth && current) { lines.push(current); current = word; }
    else current = candidate;
  }
  if (current) lines.push(current);
  return lines;
}
function downloadGreetingCard(message) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200; canvas.height = 800;
  const context = canvas.getContext('2d');
  if (!context) { showToast('La création de la carte n’est pas disponible.'); return; }
  const bg = context.createLinearGradient(0,0,1200,800);
  bg.addColorStop(0,'#243d59'); bg.addColorStop(1,'#0e1e37');
  context.fillStyle = bg; context.fillRect(0,0,1200,800);
  context.strokeStyle = '#c6a86e'; context.lineWidth = 3; context.strokeRect(42,42,1116,716);
  context.strokeStyle = '#d5bf8880'; context.lineWidth = 1; context.strokeRect(59,59,1082,682);
  // Étoiles décoratives, dessinées localement : aucun téléchargement externe.
  const points = [[116,127],[1080,121],[152,656],[1046,672],[950,195],[275,175]];
  context.fillStyle = '#ffdfa0';
  for (const [x,y] of points) {
    context.beginPath(); context.moveTo(x,y-10);context.lineTo(x+3,y-3);context.lineTo(x+10,y);context.lineTo(x+3,y+3);context.lineTo(x,y+10);context.lineTo(x-3,y+3);context.lineTo(x-10,y);context.lineTo(x-3,y-3);context.closePath();context.fill();
  }
  context.textAlign='center'; context.fillStyle='#f4d693';context.font='bold 24px Arial, sans-serif';context.fillText('LE VILLAGE DES LUMIÈRES · 2026',600,185);
  context.font='65px Georgia, serif';context.fillText('✦',600,300);
  let fontSize = 49;
  let lines = [];
  while (fontSize >= 27) {
    context.font = `${fontSize}px Georgia, serif`;
    lines = wrapCanvasText(context,message,940);
    if (lines.length * fontSize * 1.35 <= 260) break;
    fontSize -= 2;
  }
  context.fillStyle='#fff1d4';
  let y = 416 - (lines.length-1)*fontSize*.62;
  for (const line of lines) { context.fillText(line,600,y); y+=fontSize*1.35; }
  context.fillStyle='#bccbdd';context.font='26px Georgia, serif';context.fillText('✦ Avec toute ma lumière ✦',600,670);
  const link = document.createElement('a');
  link.download='ma-carte-village-des-lumieres.png'; link.href=canvas.toDataURL('image/png'); link.click();
  showToast('Ta carte a été enregistrée en image !');
}
function bindSVGButton(selector, handler) {
  const element = $(selector);
  element.addEventListener('click', handler);
  element.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); handler(); }
  });
}
function resetGame() {
  if (!window.confirm('Recommencer toute l’aventure ? Tes éclats et ton souhait seront effacés de ce navigateur.')) return;
  state = model.normalize({theme:state.theme,audioPreference:state.audioPreference}); saveState(); updateView(); showToast('Le village est prêt pour une nouvelle aventure !');
}

// Neige légère : canvas local, réduit ou arrêté selon les préférences d'accessibilité.
function startSnow() { if(!window.VillageSnow)window.VillageSnow=createVillageSnow(()=>state,id=>{snowAnimation=id;}); }

$('#theme-select').addEventListener('change', event => { if(model.setTheme(state,event.target.value)){ saveState(); updateView(); } });
function enterSceneChapter(chapter) { VillageScene.focusPlace(chapter); ({wishes:openWishes,snow:openSnow,gifts:openGifts,tree:openFinale}[chapter])(); }
$('#hero-action').addEventListener('click', () => enterSceneChapter(model.getHero(state).next));
document.querySelectorAll('[data-chapter]').forEach(button => button.addEventListener('click', ({currentTarget}) => enterSceneChapter(currentTarget.dataset.chapter)));
bindSVGButton('#house-wishes',openWishes);
bindSVGButton('#house-snow',()=>openSnow());
bindSVGButton('#house-gifts',openGifts);
bindSVGButton('#world-tree',openFinale);
$('#mission-close').addEventListener('click',closeMission);
$('#help-button').addEventListener('click',()=>helpDialog.showModal());
$('#help-close').addEventListener('click',()=>helpDialog.close());
$('#help-go').addEventListener('click',()=>{helpDialog.close();$('#village').scrollIntoView({behavior:'smooth'});});
$('#reset-button').addEventListener('click',resetGame);
// Migration is persisted under a new key; the V1 source remains intact.
try { const stored=JSON.parse(localStorage.getItem(model.KEY)); if (!stored || (stored.schemaVersion===2 && stored.narrativeVersion!==1)) model.saveState(localStorage, state); } catch { /* corrupt or session-only storage: retain the source until a real action */ }
setupAudio();
updateView();
startSnow();
setupCountdown();


document.querySelectorAll('[data-scene-action]').forEach(button => button.addEventListener('click', () => enterSceneChapter(button.dataset.sceneAction)));

$('#meet-santa').addEventListener('click', () => openSanta());
$('#open-studio').addEventListener('click', () => VillageStudio.open(state));
$('#show-tree').addEventListener('click', () => { VillageScene.focusPlace('tree'); $('#scene-frame').scrollIntoView({behavior:'instant',block:'center'}); });
;
/* Source: objects.js */
'use strict';
window.RecoveryObjects=(()=>{
 const metal={brass:['#f7dda2','#7c542d','#d1a56c'],silver:['#f5fcff','#526d7e','#b8d0dd'],copper:['#f6c4a3','#804c3f','#cc8770']};
 let serial=0;
 const ribbons={crimson:'#8e2438',ivory:'#e7d9b7',forest:'#254b41'};
 function svg(g={},parts=[true,true,true],id='gift'){
  id=id+'-'+(++serial);
  const kind=g.kind||'lantern',m=metal[g.finish]||metal.brass,r=ribbons[g.ribbon]||ribbons.crimson;
  const defs=`<defs><linearGradient id="${id}m"><stop stop-color="${m[1]}"/><stop offset=".24" stop-color="${m[0]}"/><stop offset=".38" stop-color="${m[2]}"/><stop offset=".8" stop-color="${m[1]}"/><stop offset="1" stop-color="${m[0]}"/></linearGradient><linearGradient id="${id}g" x2="1" y2="1"><stop stop-color="#b9d8df" stop-opacity=".5"/><stop offset=".4" stop-color="#152738" stop-opacity=".2"/><stop offset="1" stop-color="#f1cd97" stop-opacity=".4"/></linearGradient><radialGradient id="${id}l"><stop stop-color="#ffe9aa" stop-opacity=".8"/><stop offset="1" stop-color="#e8ab62" stop-opacity="0"/></radialGradient><filter id="${id}s"><feGaussianBlur stdDeviation="10"/></filter></defs>`;
  let body='';
  if(kind==='lantern'){
   body=`<ellipse cx="300" cy="493" rx="130" ry="20" fill="#000" opacity=".6" filter="url(#${id}s)"/><ellipse cx="300" cy="490" rx="155" ry="25" fill="url(#${id}l)"/>`;
   if(parts[0])body+=`<path d="M202 456 300 483 400 454 400 474 300 507 202 475Z" fill="url(#${id}m)"/><path d="M203 447 300 472 399 446 387 461 300 488 214 463Z" fill="url(#${id}m)"/>`;
   if(parts[1])body+=`<path d="M210 245 300 224 392 245 388 450 300 477 213 450Z" fill="url(#${id}g)" stroke="${m[2]}" stroke-width="7"/><path d="m300 228 0 245M210 246 300 275 390 245" fill="none" stroke="url(#${id}m)" stroke-width="5"/><ellipse cx="300" cy="388" rx="80" ry="90" fill="url(#${id}l)"/><path d="M271 374q27-9 56 0v70q-28 12-56-1Z" fill="#e7d3aa"/><ellipse cx="299" cy="375" rx="28" ry="7" fill="#f9e8bc"/><path class="object-flame" d="M299 373q-29-21 2-57 25 37-2 57" fill="#ffdb84"/><path d="M232 261v163M242 272v77" stroke="#e3f5fc" stroke-opacity=".42" stroke-width="3"/>`;
   if(parts[2])body+=`<path d="M201 245 299 155 402 246 300 273Z" fill="url(#${id}m)"/><path d="M243 208 300 175 355 208 300 220Z" fill="#23313b"/><path d="M270 174v-36a30 30 0 0 1 60 0v37" fill="none" stroke="url(#${id}m)" stroke-width="8"/><path d="M296 193q-70-62-72-15t72 15q70-62 72-15t-72 15" fill="${r}" stroke="#f6d6bc" stroke-opacity=".2" stroke-width="2"/><path d="m296 190-25 93 28-18 13 22 5-95" fill="${r}"/>`;
  }else if(kind==='globe'){
   if(parts[0])body+=`<ellipse cx="300" cy="471" rx="112" ry="28" fill="url(#${id}m)"/><path d="M189 444h222v28q-110 35-222 0Z" fill="url(#${id}m)"/>`;
   if(parts[1])body+=`<circle cx="300" cy="309" r="143" fill="url(#${id}g)" stroke="${m[0]}" stroke-opacity=".7" stroke-width="4"/><path d="m207 361 58-83 38 39 35-72 62 119Z" fill="#bacbd0"/><path d="m233 324 32-46 23 27-21-7-9 13Z" fill="#eef0e9"/><ellipse cx="300" cy="406" rx="104" ry="19" fill="#dddcca"/><path d="M204 261q12-59 67-72" stroke="#fff" stroke-opacity=".65" stroke-width="6" fill="none"/>${Array.from({length:18},(_,i)=>`<circle cx="${195+(i*47)%215}" cy="${218+(i*31)%177}" r="${i%3+1}" fill="#eeeade"/>`).join('')}`;
   if(parts[2])body+=`<path d="M295 443q-62-40-65-8t65 8q62-40 65-8t-65 8" fill="${r}"/><path d="m291 442-17 55 23-10 18 11 0-57" fill="${r}"/>`;
  }else{
   if(parts[0])body+=`<path d="m185 437 115-45 115 45-115 53Z" fill="url(#${id}m)"/><path d="M185 437v22l115 53 115-53v-22l-115 53Z" fill="${m[1]}"/>`;
   if(parts[1])body+=`<path d="m300 160 34 84 94 8-72 60 22 93-78-50-78 50 22-93-72-60 94-8Z" fill="url(#${id}m)" stroke="${m[0]}" stroke-width="3"/><path d="m300 160 0 130 128-38-128 38 78 115-78-115-78 115 78-115-128-38 128 38Z" fill="none" stroke="${m[1]}" stroke-width="3"/><circle cx="300" cy="290" r="15" fill="#fbe2ad"/>`;
   if(parts[2])body+=`<path d="m295 354-18 91 25-17 22 15-7-90" fill="${r}"/><path d="M300 350q-65-43-67-12t67 12q65-43 67-12t-67 12" fill="${r}"/>`;
  }
  return `<svg viewBox="0 0 600 560" role="img" aria-label="${{lantern:'Lanterne',globe:'Globe à neige',star:'Étoile'}[kind]} en ${g.finish||'brass'}, ruban ${g.ribbon||'crimson'}">${defs}${body}</svg>`;
 }
 function drawCanvas(ctx,g,x,y,scale=1){
  const m=metal[g.finish]||metal.brass,r=ribbons[g.ribbon]||ribbons.crimson;ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  const grad=ctx.createLinearGradient(-110,0,110,0);m.forEach((c,i)=>grad.addColorStop(i/2,c));ctx.strokeStyle=grad;ctx.fillStyle=grad;ctx.lineWidth=7;
  if(g.kind==='globe'){ctx.beginPath();ctx.arc(0,-10,112,0,Math.PI*2);ctx.fillStyle='#b2d6df44';ctx.fill();ctx.stroke();ctx.fillStyle=grad;ctx.fillRect(-95,100,190,30);ctx.fillStyle='#eef5f0';for(let i=0;i<20;i++){ctx.beginPath();ctx.arc(-75+(i*41)%150,-80+(i*31)%160,2+i%2,0,Math.PI*2);ctx.fill();}}
  else if(g.kind==='star'){ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?50:125;ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);}ctx.closePath();ctx.fill();ctx.stroke();}
  else{const glow=ctx.createRadialGradient(0,30,2,0,0,140);glow.addColorStop(0,'#ffe5a6cc');glow.addColorStop(1,'#dfb87200');ctx.fillStyle=glow;ctx.fillRect(-135,-140,270,300);ctx.fillStyle='#d3e7e433';ctx.fillRect(-80,-60,160,190);ctx.strokeRect(-80,-60,160,190);ctx.beginPath();ctx.moveTo(-100,-60);ctx.lineTo(0,-145);ctx.lineTo(100,-60);ctx.closePath();ctx.fillStyle=grad;ctx.fill();ctx.beginPath();ctx.arc(0,-155,28,Math.PI,0);ctx.stroke();ctx.fillRect(-100,128,200,18);ctx.fillStyle='#f6dfaa';ctx.fillRect(-15,20,30,85);ctx.beginPath();ctx.ellipse(0,7,12,26,0,0,Math.PI*2);ctx.fill();}
  ctx.fillStyle=r;ctx.beginPath();ctx.moveTo(0,-60);ctx.bezierCurveTo(-100,-135,-100,-35,0,-60);ctx.bezierCurveTo(100,-135,100,-35,0,-60);ctx.fill();ctx.fillRect(-12,-65,24,95);ctx.restore();
 }
 return {svg,drawCanvas,metal,ribbons};
})();
;
/* Source: calendar.js */
'use strict';
window.RecoveryCalendar=(()=>{
 const targets={christmas:new Date(2026,11,25),newyear:new Date(2027,0,1)};
 const keys={christmas:'village-des-lumieres-christmas-2026',newyear:'village-des-lumieres-reveillon-2027'};
 let testTime=null,manual=null,current=null,timer,showTimer,started=false;const seenMemory=new Set();
 const now=()=>testTime===null?new Date():new Date(testTime);
 function sameDay(a,b){return a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate();}
 function seen(name){if(seenMemory.has(name))return true;try{return JSON.parse(localStorage.getItem(keys[name]))?.seen===true;}catch{return false;}}
 function mark(name){seenMemory.add(name);try{localStorage.setItem(keys[name],JSON.stringify({version:1,seen:true,reachedAt:now().toISOString()}));}catch{}}
 function eligible(name,date=now()){return date>=targets[name];}
 function perform(name,replay,manualId=null,offset=0){
  clearTimeout(showTimer);current=name;manual=manualId;
  if(!manual)mark(name);
  window.RecoveryFX?.setEvent(name,offset);window.VillageAudio?.setCelebration(name,offset);
  document.documentElement.dataset.celebration=name;
  document.dispatchEvent(new CustomEvent('recovery:celebration',{detail:{name,replay,manual:!!manual}}));
  showTimer=setTimeout(stop,(name==='christmas'?35000:45000)-offset);
  return true;
 }
 function play(name,replay=false){
  if(!eligible(name)||(!replay&&!sameDay(now(),targets[name])))return false;
  if(current&&!manual)return false;
  return perform(name,replay);
 }
 function playManual(name,id,offset){
  if(!Object.hasOwn(targets,name)||current||document.hidden||Object.values(targets).some(day=>sameDay(now(),day)))return false;
  if(window.RecoveryFX?.stats().event==='finale'||document.querySelector('dialog[open], [aria-modal="true"]:not([hidden])')||
     document.activeElement?.matches('input:not([type=button]),textarea,select,[contenteditable="true"]'))return false;
  if(!Number.isFinite(offset)||offset<0||offset>=15000)return false;
  return perform(name,false,id,offset);
 }
 function stop(){clearTimeout(showTimer);current=null;manual=null;window.RecoveryFX?.setEvent(null);window.VillageAudio?.setCelebration('winter');delete document.documentElement.dataset.celebration;document.dispatchEvent(new Event('recovery:calendar'));}
 function tick(){const date=now();if(current&&!manual&&!eligible(current,date))stop();for(const name of Object.keys(targets))if(sameDay(date,targets[name])&&!seen(name)&&!document.hidden)play(name);document.dispatchEvent(new Event('recovery:calendar'));}
 function start(){if(started)return;started=true;tick();timer=setInterval(tick,500);document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick();});window.addEventListener('pageshow',tick);}
 // Only the editorial banner uses Toronto. The shows keep their existing local clock.
 const winterHour=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',hour:'2-digit',hourCycle:'h23'});
 let boundaries;
 function bannerAt(date=now()){
  const year=date.getUTCFullYear(),time=date.getTime();
  if(!boundaries || boundaries.year!==year){
   // All endpoints are in December or January. Resolve noon's local offset for each date.
   const midnight=(y,m,d)=>{const noon=Date.UTC(y,m,d,12);return noon-Number(winterHour.format(noon))*3600000;};
   boundaries={year,january:midnight(year,0,1),christmas:midnight(year,11,25),next:midnight(year+1,0,1)};
  }
  const {january,christmas,next}=boundaries,day=86400000;
  if(time<january)return {kind:'to-newyear',year,target:january};
  if(year===2027 && time<january+day)return {kind:'newyear',year};
  if(time<christmas)return {kind:'to-christmas',year,target:christmas};
  if(year===2026 && time<christmas+day)return {kind:'christmas',year};
  return {kind:'to-newyear',year:year+1,target:next};
 }
 const api={now,bannerAt,targets,eligible,seen,start,stop,playManual,stopManual:id=>{if(id&&manual===id)stop();},replay:name=>eligible(name)&&seen(name)&&play(name,true),stats:()=>({now:now().toISOString(),current,manual,christmasEligible:eligible('christmas'),newyearEligible:eligible('newyear')})};
 return api;
})();
;
/* Source: experience.js */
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
