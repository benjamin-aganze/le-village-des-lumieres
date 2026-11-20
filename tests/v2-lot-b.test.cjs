const test=require('node:test'),assert=require('node:assert/strict');
const activities=require('../src/v2-integrated/activities.js');
const state=require('../src/v2-integrated/state.js');
const gifts=require('../src/v2-integrated/gift-model.js');
const story=require('../src/v2-integrated/narrative.js');
const music=require('../src/v2-integrated/memory-music.js');

test('Lot B adds three distinct optional games and keeps the nine established games',()=>{
 const ids=activities.all.map(a=>a.id);
 for(const id of ['seal','mail','ink','mirrors','flake','bells','lantern','wrap','objects'])assert(ids.includes(id));
 for(const id of ['lantern-path','constellation','collective'])assert(ids.includes(id));
 assert.equal(ids.length,12);
 assert.deepEqual(activities.lanternRoute(0),[1,2,0]);
 assert.deepEqual(activities.constellationSequence(1),[1,4,2,7,5]);
 assert.deepEqual(activities.relayTarget(2),[1,1,2,2]);
});

test('New progress validates wins, persists, replays, and leaves chapter guards independent',()=>{
 const s=state.normalize({schemaVersion:2,chapters:{wishes:true,snow:true,gifts:true,tree:true},adventure:{version:1,activities:{mail:{complete:true,wins:2,awardedVariant:2,progress:{variant:2,assignments:[0,2,1]}}}}});
 assert.equal(s.adventure.activities.mail.complete,true);assert.equal(s.adventure.activities['lantern-path'].complete,false);assert.deepEqual(s.adventure.activities['lantern-path'].progress.path,[]);
 for(const [id,progress] of [['lantern-path',{variant:1,path:activities.lanternRoute(1)}],['constellation',{variant:2,stars:activities.constellationSequence(2)}],['collective',{variant:1,relays:activities.relaySolution(1)}]]){
  assert(state.activityAvailable(s,id));assert(state.updateActivity(s,id,progress));assert(state.finishActivity(s,id));assert(state.activityComplete(s,id));assert.equal(s.adventure.activities[id].wins,1);
 }
 assert.equal(state.activityComplete(s,'mail'),true);assert.equal(s.chapters.wishes,true);assert.equal(s.chapters.tree,true);
 const after=state.normalize(s);for(const id of ['lantern-path','constellation','collective'])assert.deepEqual(after.adventure.activities[id],s.adventure.activities[id]);
 assert(state.replayActivity(s,'constellation'));assert.equal(s.adventure.activities.constellation.complete,true);assert.equal(s.adventure.activities.constellation.progress.variant,0);
 assert.equal(state.finishActivity(s,'constellation'),false);
});

test('Old gift records normalize without a schema bump and all seven families persist under the 20-item cap',()=>{
 const old=gifts.normalize({family:'card',layout:'cinema',title:'Ancien',message:'Texte'});
 assert.equal(old.version,1);assert.equal(old.family,'card');assert.equal(old.message,'Texte');assert.deepEqual(old.constellationPoints,[0,2,5,3,6]);
 const data={};const storage={getItem:k=>data[k]||null,setItem:(k,v)=>{data[k]=v;}};
 for(const [i,family] of gifts.families.entries())assert.equal(gifts.save(storage,{id:'gift-'+i,date:'2026-11-18',config:{family,constellationPoints:[1,4,2,7,5],dedication:'Sous les étoiles',musicVariant:2,musicNotes:music.score(2)}}).ok,true);
 const loaded=gifts.load(storage);assert.equal(loaded.supported,true);assert.equal(loaded.items.length,7);assert.equal(loaded.items.find(x=>x.config.family==='constellation').config.constellationPoints.length,5);assert.equal(loaded.items.find(x=>x.config.family==='musical-memory').config.musicNotes.length,8);
 for(let i=7;i<20;i++)assert.equal(gifts.save(storage,{id:'gift-'+i,date:'2026-11-18',config:{family:'surprise-box'}}).ok,true);
 assert.equal(gifts.save(storage,{id:'gift-21',date:'2026-11-18',config:{family:'snowglobe'}}).ok,false);assert.equal(gifts.load(storage).items.length,20);
});

test('Original music creates distinct, valid local PCM WAV files without services',()=>{
 const a=music.bytes(music.score(0)),b=music.bytes(music.score(1));
 assert.equal(Buffer.from(a.subarray(0,4)).toString(),'RIFF');assert.equal(Buffer.from(a.subarray(8,12)).toString(),'WAVE');assert.equal(Buffer.from(a.subarray(36,40)).toString(),'data');
 assert.equal(new DataView(a.buffer,a.byteOffset,a.byteLength).getUint16(22,true),2);assert(a.byteLength>200000&&a.byteLength<800000);assert.notDeepEqual(Buffer.from(a),Buffer.from(b));
 let signal=false;for(let i=44;i<a.length;i+=2){if(a[i]||a[i+1]){signal=true;break;}}assert(signal);
});

test('Final narrative includes earned Lot B discoveries only when completed',()=>{
 const blank=state.normalize(),done=state.normalize({schemaVersion:2,chapters:{wishes:true,snow:true,gifts:true,tree:true},adventure:{activities:{'lantern-path':{complete:true,awardedVariant:1},constellation:{complete:true,awardedVariant:2},collective:{complete:true,awardedVariant:0}}}});
 assert.equal(story.craftSummary(blank).discoveries,'');assert(story.craftSummary(done).discoveries.includes('répartition chaleureuse'));assert(story.santaWelcome(done)[1].text.includes('constellation d’hiver'));
});
