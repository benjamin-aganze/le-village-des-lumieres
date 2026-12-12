// Active edges in a validated acyclic balanced graph all contribute to a house.
export function canonical(d, active){
  const edges=d.edges.filter(e=>active.includes(e.id));
  const used=new Set(edges.flatMap(e=>[e.from,e.to]));
  const groups=new Map();
  for(const n of d.nodes.filter(n=>used.has(n.id))){
    const incoming=edges.filter(e=>e.to===n.id).map(e=>e.capacity).sort();
    const outgoing=edges.filter(e=>e.from===n.id).map(e=>e.capacity).sort();
    const color=n.type+':'+incoming.join('.')+'>'+outgoing.join('.');
    if(!groups.has(color))groups.set(color,[]);
    groups.get(color).push(n.id);
  }
  const colors=[...groups.keys()].sort(), index=new Map();
  let best=null;
  function visit(group, remaining, offset){
    if(group===colors.length){
      const key=edges.map(e=>index.get(e.from)+'>'+index.get(e.to)+'='+e.capacity).sort().join('/');
      if(best===null||key<best)best=key;
      return;
    }
    if(!remaining.length){visit(group+1,groups.get(colors[group+1])||[],offset);return;}
    for(const id of remaining){
      index.set(id,offset);
      visit(group,remaining.filter(other=>other!==id),offset+1);
    }
  }
  visit(0,groups.get(colors[0])||[],0);
  return colors.map(c=>c+'*'+groups.get(c).length).join('|')+'#'+best;
}
