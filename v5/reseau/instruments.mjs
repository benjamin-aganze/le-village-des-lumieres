// Coordinates start in the upper left. A ray enters the first row from the west.
const benches=[
  {width:4,height:3,mirrors:[1,9],target:11},
  {width:5,height:4,mirrors:[3,13,11,16],target:19},
  {width:5,height:5,mirrors:[2,12,14,24,20],target:15}
];
export function optics(round){return benches[round%benches.length];}
export function trace(plan,settings){
  let x=-1,y=0,dx=1,dy=0;const path=[],seen=new Set();
  while(true){
    x+=dx;y+=dy;
    if(x<0||y<0||x>=plan.width||y>=plan.height)return {path,win:false,exit:[x+.5-dx*.5,y+.5-dy*.5]};
    const cell=y*plan.width+x,key=[cell,dx,dy].join(',');
    if(seen.has(key))return {path,win:false};
    seen.add(key);path.push(cell);
    if(cell===plan.target)return {path,win:true};
    const i=plan.mirrors.indexOf(cell);
    if(i>=0)[dx,dy]=settings[i]?[dy,dx]:[-dy,-dx];
  }
}
export function opticHint(plan,settings){
  let best=null;
  for(let mask=0;mask<2**plan.mirrors.length;mask++){
    const candidate=plan.mirrors.map((_,i)=>(mask>>i)&1);
    if(!trace(plan,candidate).win)continue;
    const changes=candidate.map((v,i)=>v!==settings[i]?i:-1).filter(i=>i>=0);
    if(best===null||changes.length<best.length)best=changes;
  }
  return best?.[0];
}

export function box(round){
  return round%3===0?{width:3,height:2,blocked:[]}:round%3===1?{width:4,height:3,blocked:[0,11]}:{width:4,height:4,blocked:[1,2,13,14]};
}
export function pair(plan,cell,vertical){
  const next=cell+(vertical?plan.width:1);
  if(cell<0||cell>=plan.width*plan.height||next>=plan.width*plan.height||(!vertical&&next%plan.width===0)||[cell,next].some(c=>plan.blocked.includes(c)))return null;
  return [cell,next];
}
export function packing(plan,placed){
  const occupied=new Set([...plan.blocked,...placed.flat()]);
  const open=Array.from({length:plan.width*plan.height},(_,i)=>i).find(i=>!occupied.has(i));
  if(open===undefined)return [];
  for(const vertical of [false,true]){
    const piece=pair(plan,open,vertical);
    if(!piece||piece.some(c=>occupied.has(c)))continue;
    const rest=packing(plan,[...placed,piece]);if(rest)return [piece,...rest];
  }
  return null;
}
