const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const code=fs.readFileSync(path.join(__dirname,'../site/v2-integrated/celebration-signal.js'),'utf8');
const id='c81cc26f-1ca0-4309-a7fd-8f820d3b34be';
function visitor(age=0,storage=new Map()){
 const sockets=[],timers=new Map(),events=[],calls=[],closed=[],hooks={};let tick=0,next=0;
 const current={schema:1,revision:1,channel:'preview',serverTime:100000+age,status:'active',event:{id,type:'christmas',startsAt:100000,expiresAt:135000}};
 const document={hidden:false,currentScript:{dataset:{channel:'preview',signal:'https://example.test/publications/v1/celebrations/preview'}},addEventListener:(k,f)=>hooks[k]=f};
 class Socket{constructor(){sockets.push(this);}close(){}};
 const pending=()=>new Promise(ok=>setImmediate(ok));
 vm.runInNewContext(code,{window:{addEventListener:(k,f)=>hooks[k]=f,RecoveryCalendar:{playManual:(...args)=>(events.push(args),true),stopManual:v=>closed.push(v)},VillageAudio:{},RecoveryFX:{}},document,sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},navigator:{onLine:true},fetch:async()=>{calls.push(tick);return {ok:true,json:async()=>current}},performance:{now:()=>tick},URL,AbortSignal,WebSocket:Socket,setTimeout:(f,ms)=>{timers.set(++next,{f,ms});return next;},clearTimeout:i=>timers.delete(i)});
 return {events,closed,calls,current,sockets,document,hooks,timers,async changed(){sockets.at(-1).onmessage({data:'changed'});await pending();},pass(ms){tick+=ms;}};
}
test('Le signal consulte une fois, ignore doublons et rechargement et coupe la fête annulée',async()=>{
 const storage=new Map(),p=visitor(2200,storage);await p.changed();assert.equal(p.events.length,1);assert.equal(p.events[0][2],2200);
 assert.equal(p.timers.size,0);await p.changed();assert.equal(p.events.length,1);
 const same=visitor(2300,storage);await same.changed();assert.equal(same.events.length,0);
 p.current.revision=2;p.current.status='cancelled';await p.changed();assert.deepEqual(p.closed,[id]);
});
test('Un nouveau visiteur tardif, expiré, hors canal ou sans stockage poursuit la visite',async()=>{
 for(const age of [15000,34999,35000,35500]){const p=visitor(age);await p.changed();assert.equal(p.events.length,0);}
 for(const change of [{status:'ended'},{status:'cancelled'},{channel:'production'}]){const p=visitor();Object.assign(p.current,change);await p.changed();assert.equal(p.events.length,0);}
 const p=visitor(100,{get(){throw Error('Stockage refusé')}});await p.changed();assert.equal(p.events.length,0);
});
test('En panne persistante, quatre reprises maximum et aucune boucle de sondage',()=>{
 const p=visitor();for(let n=0;n<4;n++){p.sockets.at(-1).onclose();const [key,timer]=[...p.timers].at(-1);assert.ok(timer.ms>=2000*2**n&&timer.ms<2000*2**n+1000);p.timers.delete(key);timer.f();}
 p.sockets.at(-1).onclose();assert.equal(p.timers.size,0);assert.equal(p.sockets.length,5);assert.equal(p.calls.length,0);
});
