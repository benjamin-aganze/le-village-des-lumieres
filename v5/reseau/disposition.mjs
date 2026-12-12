// Reserve a whole nameplate below each piece. Positions use board coordinates.
export function disposition(nodes,compact){
 const groups=['source','relay','home'].map(type=>nodes.filter(n=>n.type===type));
 const places=new Map(),pitch=104;
 if(compact){
  let y=33;
  for(const group of groups){
   group.forEach((n,i)=>places.set(n.id,[group.length===1?148:78+(i%2)*140,y+Math.floor(i/2)*pitch]));
   y+=Math.ceil(group.length/2)*pitch+26;
  }
  return {places,width:296,height:y};
 }
 const rows=Math.max(...groups.map(g=>g.length)),height=rows*pitch+36;
 groups.forEach((group,c)=>group.forEach((n,i)=>places.set(n.id,[80+184*c,31+(rows-group.length)*pitch/2+i*pitch])));
 return {places,width:528,height};
}
export function pathFor(e,layout,compact){
 const port=(id)=>{
  const [x,y]=layout.places.get(id);
  // Caméra et pièces témoins de 74 unités, ports normalisés des maîtres A.2.
  if(id==='s0')return [x+74*(.72988-.5),y+74*(.79537-.5)];
  if(id==='h0')return [x+74*(.07116-.5),y+74*(.70101-.5)];
  return [x,y];
 };
 const [x,y]=port(e.from),[u,v]=port(e.to);
 const lane=Number(e.id.slice(1));
 if(compact){
  const inset=6+Math.floor(lane/2)*3;
  const side=lane%2?layout.width-inset:inset;
  const port=(lane-7.5)*1.4;
  return 'M'+x+' '+y+' l'+(side<x?-4:4)+' '+port+' H'+side+' V'+(v+port)+' H'+(u+(side<u?-4:4))+' L'+u+' '+v;
 }
 if(x===u||u-x>200){
  const top=5+(lane%5)*3;
  return 'M'+x+' '+y+' Q'+(x+50)+' '+y+' '+(x+50)+' '+top+' H'+(u-52)+' Q'+(u-52)+' '+v+' '+u+' '+v;
 }
 return 'M'+x+' '+y+' C'+(x+76)+' '+y+' '+(u-76)+' '+v+' '+u+' '+v;
}
