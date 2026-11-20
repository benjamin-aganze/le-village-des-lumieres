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
