const test=require('node:test'),assert=require('node:assert/strict'),m=require('../src/v2-integrated/state.js'),story=require('../src/v2-integrated/narrative.js');
test('Sprint 01 V2 extends explicitly without changing existing progress, text, gift or audio',()=>{
 for(const chapters of [{},{wishes:true},{wishes:true,snow:true,gifts:true,tree:true},{gifts:true}]){
 const old={schemaVersion:2,chapters,choices:{wishText:'<Ancien & texte>',giftChoice:2},finaleSeen:!!chapters.tree,audioPreference:{enabled:true,volume:.4},theme:'winter'};
 const s=m.normalize(old);assert.equal(s.schemaVersion,2);assert.equal(s.narrativeVersion,1);for(const c of Object.keys(chapters))assert.equal(s.chapters[c],chapters[c]);
 assert.equal(s.choices.wishText,old.choices.wishText);assert.equal(s.choices.giftChoice,2);assert.deepEqual(s.audioPreference,old.audioPreference);assert.equal(s.choices.intention,null);assert.equal(s.choices.winterMethod,null);assert(story.snowEntry(s).includes('La Poste'));assert(story.giftEntry(s).includes('La Poste'));
 }
});
test('Controlled choices, replays and contextual consequences never award a chapter',()=>{
 const s=m.normalize();assert(!m.choose('snow',s,'gentle'));assert(!m.choose('wishes',s,'<b>'));assert(m.choose('wishes',s,'comfort'));assert(!s.chapters.wishes);
 assert(m.completeChapter('wishes',s,{wishText:'Paix',intention:'comfort'}));const first=story.snowEntry(s);assert(m.choose('wishes',s,'sharing'));assert.notEqual(story.snowEntry(s),first);
 assert(m.choose('snow',s,'sparkling'));assert(!s.chapters.snow);assert(!m.canEnter('gifts',s));assert(m.completeChapter('snow',s,{winterMethod:'sparkling'}));assert(story.giftEntry(s).includes('scintillants'));
 assert(m.completeChapter('gifts',s,{giftChoice:0}));const rewards=JSON.stringify(s.chapters);assert(m.choose('gifts',s,2));assert(m.completeChapter('gifts',s,{giftChoice:1}));assert.equal(s.choices.giftChoice,2);assert.equal(JSON.stringify(s.chapters),rewards);
 const invalid=m.normalize({schemaVersion:2,choices:{intention:'oops',winterMethod:'<script>'}});assert.equal(invalid.choices.intention,null);assert.equal(invalid.choices.winterMethod,null);
});
test('Hero matrix and sparse V1 saves use the next truly available chapter',()=>{
 const s=m.normalize();for(const c of ['wishes','snow','gifts','tree']){assert.equal(m.getHero(s).next,c);assert(m.completeChapter(c,s,{wishText:'Paix',giftChoice:0}));}
 assert(!/manque|éteint|retrouver/.test(m.getHero(s).description));assert.equal(m.getHero(m.normalize({gifts:true})).next,'wishes');assert.equal(m.getHero(m.normalize({snow:true,gifts:true})).next,'wishes');assert(m.getHero(m.normalize({snow:true,gifts:true})).description.includes('Poste'));
});

test('Themes persist, reject unknown codes and never affect guards or rewards',()=>{
 const s=m.normalize({schemaVersion:2,chapters:{wishes:true},choices:{wishText:'Paix'},audioPreference:{enabled:true,volume:.3}});
 const chapters=JSON.stringify(s.chapters),guards=m.getAvailableInteractions(s),choices=JSON.stringify(s.choices);
 for(const theme of ['warm','aurora','golden']){assert(m.setTheme(s,theme));assert.equal(m.normalize(s).theme,theme);assert.equal(JSON.stringify(s.chapters),chapters);assert.deepEqual(m.getAvailableInteractions(s),guards);assert.equal(JSON.stringify(s.choices),choices);assert.equal(s.audioPreference.enabled,true);}
 assert(!m.setTheme(s,'invalid'));assert.equal(m.normalize({theme:'winter'}).theme,'warm');assert.equal(m.normalize({theme:'invalid'}).theme,'warm');
});

test('Distinct narrative finales and deterministic neutral legacy fallback',()=>{
 const a=m.normalize({schemaVersion:2,chapters:{wishes:true,snow:true,gifts:true,tree:true},choices:{intention:'comfort',winterMethod:'gentle',giftChoice:0}});
 const b=m.normalize({schemaVersion:2,chapters:{wishes:true,snow:true,gifts:true,tree:true},choices:{intention:'sharing',winterMethod:'sparkling',giftChoice:2}});
 assert.notEqual(story.finale(a).title,story.finale(b).title);assert.notEqual(story.finale(a).accent,story.finale(b).accent);assert(story.finale(a).intention.includes('réconfort'));assert(story.finale(b).winter.includes('scintillants'));
 const before=JSON.stringify(a.chapters);assert(m.choose('wishes',a,'wonder'));assert(story.finale(a).intention.includes('émerveillement'));assert.equal(JSON.stringify(a.chapters),before);
 assert.deepEqual(story.finale(m.normalize()),story.finale(m.normalize()));assert.equal(story.finale(m.normalize()).codes.intention,null);
});
