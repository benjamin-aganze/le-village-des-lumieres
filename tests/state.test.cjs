const test=require('node:test'),assert=require('node:assert/strict'),m=require('../src/v2-integrated/state.js');
const store=data=>({getItem:k=>data[k]||null,setItem:(k,v)=>data[k]=v});
test('V1 migration: empty, partial, complete, unusual order; legacy untouched',()=>{
 for(const old of [{},{wishes:true,wishText:'Paix'},{wishes:true,snow:true,gifts:true,giftChoice:2,finaleSeen:true},{gifts:true,giftChoice:0}]){
 const data={[m.LEGACY_KEY]:JSON.stringify(old)},s=m.loadState(store(data));
 for(const c of ['wishes','snow','gifts'])assert.equal(s.chapters[c],old[c]===true);
 assert.equal(s.choices.wishText,old.wishText||'');assert.equal(s.finaleSeen,old.finaleSeen===true);
 assert(m.saveState(store(data),s));assert.equal(data[m.LEGACY_KEY],JSON.stringify(old));assert.deepEqual(m.loadState(store(data)),s);
 }
});
test('corrupt/unavailable storage and invalid data',()=>{
 assert.deepEqual(m.loadState(store({[m.KEY]:'{broken',[m.LEGACY_KEY]:'null'})),m.normalize());
 assert(m.loadState(store({[m.KEY]:'broken',[m.LEGACY_KEY]:'{"snow":true}'})).chapters.snow);
 const blocked={getItem(){throw Error()},setItem(){throw Error()}};assert.deepEqual(m.loadState(blocked),m.normalize());assert.equal(m.saveState(blocked,m.normalize()),false);
 assert.equal(m.normalize({giftChoice:99}).choices.giftChoice,null);
});
test('validated sequential and idempotent transitions; Santa follows the tree; card slot unchanged',()=>{
 const s=m.normalize();assert(!m.canEnter('santa',s));assert(!m.completeChapter('santa',s));assert(!m.canEnter('santa',m.normalize({schemaVersion:2,chapters:{santa:true}})));assert(!m.completeChapter('snow',s));assert(!m.completeChapter('gifts',s,{giftChoice:0}));assert(!m.completeChapter('wishes',s));
 assert(m.completeChapter('wishes',s,{wishText:' Paix '}));assert(m.completeChapter('wishes',s,{wishText:'changed'}));assert.equal(s.choices.wishText,'Paix');
 assert(m.completeChapter('snow',s));assert(!m.completeChapter('tree',s));assert(m.completeChapter('gifts',s,{giftChoice:1}));assert(m.completeChapter('tree',s));assert(s.finaleSeen);assert(m.canEnter('santa',s));assert(m.completeChapter('santa',s));assert(m.completeChapter('santa',s));assert(!m.canEnter('card',s));
 assert(m.getAvailableInteractions(s).every(x=>x.available));
});
test('countdown: date boundaries, year rollover, leap year and clock changes',()=>{
 assert.deepEqual(m.countdown(new Date(2026,11,31,23,59,59)),{year:2027,days:0,hours:0,minutes:0,seconds:1});
 assert.deepEqual(m.countdown(new Date(2027,0,1)),{year:2028,days:365,hours:0,minutes:0,seconds:0});
 assert.equal(m.countdown(new Date(2028,0,1)).days,366);
 assert.equal(m.countdown(new Date(2026,11,30,23,59,59)).days,1);
 assert.equal(m.countdown(new Date(2026,11,31)).days,1);
 assert.equal(m.countdown(new Date(2025,11,31,23,59,59)).year,2026);
});
