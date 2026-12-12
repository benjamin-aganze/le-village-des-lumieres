import {checkChallenge,checkSelection} from './model.mjs';

// Independent certificate: direct integer sums and a DFS, without the simulator or search.
export function validate(d, active) {
  try{checkChallenge(d);checkSelection(d,active);}catch(error){return {ok:false,reason:error.message};}
  const chosen=d.edges.filter(e=>active.includes(e.id));
  const checked=new Set(), stack=new Set();
  function cyclic(id){
    if(stack.has(id))return true;
    if(checked.has(id))return false;
    stack.add(id);
    for(const e of chosen)if(e.from===id && cyclic(e.to))return true;
    stack.delete(id);checked.add(id);return false;
  }
  if(d.nodes.some(n=>cyclic(n.id)))return {ok:false,reason:'cycle'};
  for(const n of d.nodes){
    let input=0,output=0;
    for(const e of chosen){if(e.to===n.id)input+=e.capacity;if(e.from===n.id)output+=e.capacity;}
    if(n.type==='source' && output>(n.on?n.capacity:0))return {ok:false,reason:'source-over',id:n.id};
    if(n.type==='relay' && (input>n.capacity || output>n.capacity || input!==output))return {ok:false,reason:'relay-balance',id:n.id};
    if(n.type==='home' && input!==n.capacity)return {ok:false,reason:'demand',id:n.id};
  }
  return {ok:true,units:d.nodes.filter(n=>n.type==='home').reduce((a,n)=>a+n.capacity,0)};
}
