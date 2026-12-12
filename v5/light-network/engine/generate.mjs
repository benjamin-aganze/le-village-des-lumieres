import {integer,check,freeze,checkChallenge} from './model.mjs';
import {lessons,node,edge,plan} from './levels.mjs';
import {solve} from './solve.mjs';

export function random32(seed){
  let state=seed>>>0;
  return max=>{
    state=(Math.imul(1664525,state)+1013904223)>>>0;
    return Math.floor(state/4294967296*max);
  };
}
function candidate(seed,tier,rng,round){
  const count=tier===1?1+rng(2):tier===2?2:3;
  const loads=Array.from({length:count},()=>1+rng(tier+1));
  const supply=loads.reduce((a,b)=>a+b,0);
  const extraSource=tier===3;
  const nodes=[node('s0','source',extraSource?supply-loads.at(-1):supply)];
  if(extraSource)nodes.push(node('s1','source',loads.at(-1)));
  const links=[];
  function add(from,to,capacity,locked=false){
    if(!links.some(e=>e.from===from&&e.to===to))links.push(edge(from,to,capacity,locked));
  }
  for(let i=0;i<count;i++){
    const s=extraSource&&i===count-1?'s1':'s0',r='r'+i,h='h'+i;
    nodes.push(node(r,'relay',loads[i]+rng(2)),node(h,'home',loads[i]));
    add(s,r,loads[i]);add(r,h,loads[i]);
    // The first home can take a direct route. Other homes need their relay
    // unless the secondary connections allow a different distribution.
    if(i===0||rng(3)===0)add(s,h,loads[i],i>0&&tier===3);
  }
  if(tier>=2){
    const spare='r'+count;
    nodes.push(node(spare,'relay',1+rng(4)));
    const origin=rng(count),dest=rng(count);
    add('r'+origin,spare,loads[origin]);add(spare,'h'+dest,loads[dest]);
    for(let i=0;i<count;i++){
      const j=(i+1+rng(count-1))%count;
      if(rng(2)||i===0)add('r'+i,'h'+j,1+rng(4),tier===3&&i===0);
    }
  }else if(rng(2)){
    const spare='r'+count, branch=rng(count);
    nodes.push(node(spare,'relay',loads[branch]));
    add('r'+branch,spare,loads[branch]);add(spare,'h'+branch,loads[branch]);
  }
  // Shuffle the actual valves, keeping the physical identities of the places.
  for(let i=links.length-1;i>0;i--){const j=rng(i+1);[links[i],links[j]]=[links[j],links[i]];}
  return plan('open-'+tier+'-'+seed+'-'+round,tier,seed,nodes,links);
}
const backupPlan=(tier)=>{
  const base=tier===1?plan('lesson-1',1,0,[node('s0','source',1),node('r0','relay',1),node('h0','home',1)],
    [edge('s0','h0',1),edge('s0','r0',1),edge('r0','h0',1)]):lessons[tier-1];
  const result=solve(base);
  check(result.solutions.length===2,'Repli non qualifié.');
  return {base,solutions:result.solutions};
};
const backups=freeze([1,2,3].map(backupPlan));
export function generate(seed,tier,{budget=6000,attempts=3}={}){
  check(integer(seed,0,0xffffffff)&&integer(tier,1,3)&&integer(attempts,0,3)&&integer(budget,0,6000),'Paramètres de génération invalides.');
  const rng=random32((seed^Math.imul(tier,0x9e3779b9))>>>0),rejections=[];
  let visited=0;
  for(let i=0;i<attempts;i++){
    const challenge=candidate(seed,tier,rng,i),proof=solve(challenge,{budget});
    visited+=proof.visited;
    if(proof.solutions.length===2)return {challenge,solutions:proof.solutions,fallback:false,rejections,visited};
    rejections.push(proof.exhausted?'budget':'diversité insuffisante');
  }
  const {base,solutions}=backups[tier-1];
  const challenge=freeze(checkChallenge({...base,id:'open-'+tier+'-'+seed+'-f',seed,tier}));
  return {challenge,solutions,fallback:true,rejections,visited};
}
export function qualifiedProposal(d){
  const round=Number(d.id.split('-').at(-1));
  check(integer(round,0,2),'Proposition inconnue.');
  const rng=random32((d.seed^Math.imul(d.tier,0x9e3779b9))>>>0);
  let challenge;
  for(let i=0;i<=round;i++)challenge=candidate(d.seed,d.tier,rng,i);
  check(solve(challenge,{budget:6000}).solutions.length===2,'Défi non qualifié.');
  return challenge;
}
