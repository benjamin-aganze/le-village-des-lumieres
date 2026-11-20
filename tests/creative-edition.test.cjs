const {test}=require('node:test');
const assert=require('node:assert/strict');
require('../src/creative-brief.js');
const B=globalThis.VillageBrief;
test('Le brief retient les catégories du parcours et écarte les mots, noms et photos privés',()=>{
 const brief=B.build({recipient:'PRIVE',message:'PRIVE',photo:'PRIVE',tone:'poetic',relation:'teacher',role:'share',rewards:[{id:'paper'}]}, {chapters:{wishes:true},choices:{intention:'sharing',wishText:'PRIVE'}},0);
 assert.deepEqual([brief.progress,brief.motif,brief.relation,brief.intention],[1,'paper','teacher','sharing']);
 assert(!JSON.stringify(brief).includes('PRIVE'));assert.throws(()=>B.validate({...brief,message:'privé'}));
 for(const value of [{},{message:'<b>bonjour</b>',layout:'triptych',ribbon:'ivory'},{message:'Bonjour',layout:'url',ribbon:'ivory'}])assert.throws(()=>B.result(value));
});
