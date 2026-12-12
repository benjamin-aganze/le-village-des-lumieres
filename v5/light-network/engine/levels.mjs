import {freeze,checkChallenge} from './model.mjs';
export const node=(id,type,capacity)=>({id,type,capacity,on:true});
export const edge=(from,to,capacity,locked=false)=>({from,to,capacity,locked});
export function plan(id,tier,seed,nodes,links,initial=[]){
  return freeze(checkChallenge({version:1,generator:1,id,tier,seed,nodes,
    edges:links.map((e,i)=>({...e,id:'e'+i})),initial}));
}
const source=(i,c)=>node('s'+i,'source',c),relay=(i,c)=>node('r'+i,'relay',c),home=(i,c)=>node('h'+i,'home',c);
export const lessons=freeze([
  plan('lesson-1',1,0,[source(0,1),home(0,1)],[edge('s0','h0',1)]),
  plan('lesson-2',2,0,[source(0,2),relay(0,1),home(0,1),home(1,1)],[
    edge('s0','r0',1),edge('r0','h0',1),edge('r0','h1',1),edge('s0','h0',1),edge('s0','h1',1)
  ],['e0','e1']),
  plan('lesson-3',3,0,[source(0,2),source(1,1),relay(0,2),relay(1,1),home(0,2),home(1,1)],[
    edge('s0','h0',2,true),edge('s0','r0',2),edge('r0','h0',2),edge('s1','h1',1),
    edge('s1','r1',1),edge('r1','h1',1),edge('r0','r1',1),edge('r1','h0',1)
  ],['e1'])
]);
