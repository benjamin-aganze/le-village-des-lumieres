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
