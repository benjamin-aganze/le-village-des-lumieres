const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const code=fs.readFileSync(require.resolve('../site/visites.js'),'utf8');
const village='https://le-village-des-lumieres.pages.dev';
const bureau='https://bureau-village-staging.benjaminmasirika67.workers.dev';
function browser({consent=true,excluded=false,active=true}={}){
  const calls=[],timers=[],data=new Map(),button={},elements={'#visit-choice':button};
  if(consent)data.set('vdl-visites-accord-v1','oui');
  if(excluded)data.set('vdl-visites-exclu-v1','1');
  const ctx={location:new URL(village),self:1,top:1,
    localStorage:{getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)},
    navigator:{locks:{request:(_,action)=>action()}},document:{querySelector:k=>elements[k],addEventListener(){}},
    addEventListener(){},clearTimeout(){},setTimeout:f=>timers.push(f),matchMedia:()=>({matches:false}),
    fetch:async(url,opts)=>{calls.push({url,opts});return {ok:true,json:async()=>({active})};}};
  vm.runInNewContext(code,ctx);return {calls,drain:async()=>{for(const f of timers)await f();}};
}
test('Production : silence avant accord et sur navigateur exclu',async()=>{
  for(const opts of [{consent:false},{excluded:true}]){const b=browser(opts);await b.drain();assert.deepEqual(b.calls,[]);}
});
test('Production : le premier lot attend l’ouverture et cible le Bureau personnel',async()=>{
  for(const active of [false,true]){
    const b=browser({active});await b.drain();assert.deepEqual(b.calls.map(c=>c.url),[bureau+'/visites/v1/disponibilite',...(active?[bureau+'/visites/v1/collecte']:[])]);
    assert.ok(b.calls.every(c=>c.opts.credentials==='omit'));
  }
});
