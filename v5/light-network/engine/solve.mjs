import {checkChallenge,checkSelection,integer,check} from './model.mjs';
import {validate} from './validate.mjs';
import {canonical} from './canonical.mjs';

export function solve(d,{limit=2,budget=20000,prefer=[]}={}){
  checkChallenge(d);checkSelection(d,prefer);
  check(integer(limit,1,32)&&integer(budget,0,32768),'Budget de recherche invalide.');
  const available=d.edges.filter(e=>!e.locked);
  const ids=new Map(d.nodes.map((n,i)=>[n.id,i]));
  const variables=available.map(e=>({...e,a:ids.get(e.from),b:ids.get(e.to)}));
  const input=d.nodes.map(()=>0), output=input.slice(), leftIn=input.slice(), leftOut=input.slice();
  for(const e of variables){leftIn[e.b]+=e.capacity;leftOut[e.a]+=e.capacity;}
  const selected=[],solutions=[],keys=new Set();
  let visited=0,exhausted=false;
  function possible(){
    return d.nodes.every((n,i)=>{
      if(n.type==='source')return output[i]<=(n.on?n.capacity:0);
      if(n.type==='home')return input[i]<=n.capacity && input[i]+leftIn[i]>=n.capacity;
      return Math.max(input[i],output[i])<=n.capacity &&
        input[i]<=output[i]+leftOut[i] && output[i]<=input[i]+leftIn[i];
    });
  }
  function search(i){
    if(exhausted||solutions.length===limit)return;
    if(visited===budget){exhausted=true;return;}
    visited++;
    if(!possible())return;
    if(i===variables.length){
      const verdict=validate(d,selected);
      if(!verdict.ok)return;
      const key=canonical(d,selected);
      if(!keys.has(key)){keys.add(key);solutions.push({active:[...selected].sort(),key});}
      return;
    }
    const e=variables[i];
    leftIn[e.b]-=e.capacity;leftOut[e.a]-=e.capacity;
    const first=prefer.includes(e.id);
    for(const enabled of [first,!first]){
      if(enabled){selected.push(e.id);input[e.b]+=e.capacity;output[e.a]+=e.capacity;}
      search(i+1);
      if(enabled){selected.pop();input[e.b]-=e.capacity;output[e.a]-=e.capacity;}
    }
    leftIn[e.b]+=e.capacity;leftOut[e.a]+=e.capacity;
  }
  search(0);
  return {solutions,visited,exhausted,complete:!exhausted&&solutions.length<limit};
}
