import {checkChallenge,checkSelection} from './model.mjs';

export function evaluate(d, active) {
  checkChallenge(d);
  try { checkSelection(d,active); } catch(error) {return {win:false,issues:[{code:'invalid',detail:error.message}],nodes:[],edges:[]};}
  const selected=new Set(active), rows=new Map(), outgoing=new Map(), parents=new Map();
  for(const n of d.nodes){
    rows.set(n.id,{id:n.id,type:n.type,capacity:n.on?n.capacity:0,requested:0,received:0,sent:0,reachable:n.type==='source'&&n.on});
    outgoing.set(n.id,[]); parents.set(n.id,0);
  }
  const edges=d.edges.map(e=>({...e,active:selected.has(e.id),flow:0,remaining:e.capacity}));
  for(const e of edges.filter(e=>e.active)){
    outgoing.get(e.from).push(e); rows.get(e.from).requested+=e.capacity;
    parents.set(e.to,parents.get(e.to)+1);
  }
  const live=[...rows.values()].filter(n=>n.reachable);
  for(const n of live)for(const e of outgoing.get(n.id)){
    const target=rows.get(e.to);
    if(!target.reachable){target.reachable=true;live.push(target);}
  }
  const issues=[], queue=[...rows.keys()].filter(id=>parents.get(id)===0);
  for(const id of queue){
    const n=rows.get(id);
    const over=n.type!=='home' && (n.requested>n.capacity || n.received>n.capacity);
    if(over)issues.push({code:n.type==='source'?'source-over':'relay-over',id});
    if(n.type==='relay' && n.received!==n.requested)issues.push({code:n.received<n.requested?'relay-short':'relay-surplus',id});
    const supply=n.type==='source'?n.capacity:n.received;
    for(const e of outgoing.get(id)){
      if(!over && supply>=n.requested){
        e.flow=e.capacity;e.remaining=0;n.sent+=e.flow;rows.get(e.to).received+=e.flow;
      }
      parents.set(e.to,parents.get(e.to)-1);if(parents.get(e.to)===0)queue.push(e.to);
    }
  }
  if(queue.length!==rows.size)issues.push({code:'cycle'});
  for(const n of rows.values()){
    n.remaining=Math.max(0,n.capacity-(n.type==='home'?n.received:n.sent));
    if(n.type==='home' && n.received!==n.capacity)issues.push({code:!n.reachable?'disconnected':n.received<n.capacity?'under':'over',id:n.id});
  }
  return {win:issues.length===0,issues,nodes:[...rows.values()],edges};
}
