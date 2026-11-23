const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../src/v2-integrated/calendar.js'),'utf8');
function fixture(initial){
  let instant=+initial,id=0,busy=false;
  const events=[],storage=new Map(),timeouts=new Map(),hooks={};
  class Clock extends Date{constructor(...args){super(...(args.length?args:[instant]));}static now(){return instant;}}
  const document={hidden:false,documentElement:{dataset:{}},querySelector:()=>busy?{}:null,
    addEventListener:(name,callback)=>{hooks[name]=callback;},dispatchEvent:e=>events.push(e)};
  const window={RecoveryFX:{stats:()=>({}),setEvent:()=>{}},VillageAudio:{setCelebration:()=>{}},addEventListener(){}};
  vm.runInNewContext(source,{Date:Clock,document,window,localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
    setTimeout:(cb,ms)=>{timeouts.set(++id,{cb,ms});return id;},clearTimeout:i=>timeouts.delete(i),
    setInterval:cb=>{hooks.tick=cb;return 1;},Event,CustomEvent});
  const api=window.RecoveryCalendar;api.start();
  return {api,document,events,storage,timeouts,hooks,setDate:d=>{instant=+d;},sensitive:v=>{busy=v;}};
}
for(const [name,day,length] of [['christmas',new Date(2026,11,25),35000],['newyear',new Date(2027,0,1),45000]]){
  test(name+' manuel, arrivée tardive, fermeture et priorité du jour officiel',()=>{
    const t=fixture(new Date(2026,10,22,12));const before=t.api.now().getTime();
    t.sensitive(true);assert.equal(t.api.playManual(name,'fixture',0),false);t.sensitive(false);
    assert.equal(t.api.playManual(name,'tard',15000),false);
    assert.equal(t.api.playManual(name,'unique',3000),true);
    assert.equal(t.api.playManual(name,'autre',0),false);
    assert.equal([...t.timeouts.values()][0].ms,length-3000);
    assert.equal(t.api.now().getTime(),before);assert.equal(t.storage.size,0);
    t.api.stopManual('autre');assert.equal(t.api.stats().manual,'unique');
    t.setDate(day);t.hooks.tick();
    assert.equal(t.api.stats().current,name);assert.equal(t.api.stats().manual,null);assert.equal(t.api.seen(name),true);
    t.api.stopManual('unique');assert.equal(t.api.stats().current,name);
    assert.equal([...t.timeouts.values()][0].ms,length);
    [...t.timeouts.values()][0].cb();assert.equal(t.api.stats().current,null);
    assert.equal(t.api.playManual(name,'refus',0),false);
    t.hooks.tick();assert.equal(t.api.stats().current,null);assert.ok(t.api.replay(name));
  });
}
