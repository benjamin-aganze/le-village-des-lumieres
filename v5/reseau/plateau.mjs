import {disposition,pathFor} from './disposition.mjs';
import {nodeName} from './session.mjs';
export function status(n){
 if(n.type==='home')return n.received===0?'Éteinte':n.received===n.capacity?'Alimentée':n.received<n.capacity?'Partielle':'Excédent';
 return n.requested>n.capacity||n.received>n.capacity?'Surcharge':n.requested===n.capacity||n.received===n.capacity?'Saturé':'Disponible';
}
const materialRoot='/v5/material-factory/renders/web/';
function sprite(name,cls,size){
 return '<image class="'+cls+'" href="'+materialRoot+name+'.webp" x="'+(-size/2)+'" y="'+(-size/2)+'" width="'+size+'" height="'+size+'" pointer-events="none"/>';
}
function glazing(n){
 const ratio=n.received/n.capacity;
 return ratio>=1?'emission':'vitrage-'+(ratio<=.25?'25':ratio<=.5?'50':'75');
}
export function board(a,compact=false,witnesses=true){
 const layout=disposition(a.result.nodes,compact),positions=layout.places;
 const pipes=a.result.edges.map(e=>{
  const d=pathFor(e,layout,compact);
  return '<g data-pipe="'+e.id+'" class="pipe '+(e.locked?'locked':e.flow?'live':e.active?'open':'')+'"><path class="hit" d="'+d+'"/><path class="tube" d="'+d+'"/>'+'<path class="stream" d="'+d+'"/>'+'</g>';
 }).join('');
 const places=a.result.nodes.map(n=>{
  const [x,y]=positions.get(n.id);const home=n.type==='home',lit=home?n.received===n.capacity:n.sent>0;
  const shape=home?'<path d="M-19 -2 0 -20 19 -2v17h-38z"/><path class="window" d="M-7 0h5v6h-5zm10 0h5v6H3z"/>':n.type==='source'?'<circle r="18"/><path d="m0 -12 -7 15h7l-1 9 10-17H2z"/>':'<path d="m0 -18 18 18-18 18-18-18z"/><circle r="5"/>';
  let piece=shape;
  if(witnesses&&n.type==='relay')piece=shape+sprite('raccord-beauty','instrument',45);
  if(nodeName(n.id)==='Chalet')piece='<path d="M-22 1 0 -20 22 1l-4 3v12h-36V4z"/><path class="window" d="M-12 3h7v6h-7zm16 0h7v6H4z"/>';
  if(nodeName(n.id)==='Atelier')piece='<path d="M-20 -5 10 -16v9h9v23h-39z"/><path class="window" d="M-13 0h5v8h-5zm8 0h5v8h-5zm8 0h5v8H3z"/>';
  if(witnesses&&nodeName(n.id)==='Moulin')piece=sprite('moulin-beauty','maquette',74);
  if(witnesses&&nodeName(n.id)==='Poste')piece=sprite('poste-beauty','maquette',74)+sprite('poste-'+glazing(n),'vitrage',74);
  if(!witnesses&&nodeName(n.id)==='Moulin'){
   piece='<path d="M-14 17-10-8 0-20 10-8 14 17z"/><path class="aile" d="M-22-13 22 7M-12 19 12-25"/><circle cx="0" cy="-3" r="3"/>';
  }
  if(piece.includes('class="maquette"'))piece='<g class="secours">'+shape+'</g>'+piece;
  return '<g data-station="'+n.id+'" class="station '+(lit?'lit':'')+'" transform="translate('+x+' '+y+')" data-received="'+n.received+'">'+piece+'<text y="40">'+nodeName(n.id)+'</text><text y="58">'+(home?n.received:n.sent)+' / '+n.capacity+'</text></g>';
 }).join('');
 return '<svg viewBox="0 0 '+layout.width+' '+layout.height+'" aria-hidden="true" focusable="false">'+pipes+places+'</svg>';
}
export const edgeLabel=e=>nodeName(e.from)+' → '+nodeName(e.to);
export const edgeState=e=>e.locked?'Condamné':!e.active?'Fermé':e.flow?'Ouvert · en circulation':'Ouvert · sans débit';

const projections=new WeakMap();

export function updateBoard(container,result,selected=''){
 const board=container.firstElementChild;
 let view=projections.get(board);
 if(!view){
  view={
   pipes:new Map(Array.from(board.querySelectorAll('[data-pipe]'),el=>[el.dataset.pipe,el])),
   places:new Map(Array.from(board.querySelectorAll('[data-station]'),el=>[el.dataset.station,el])),
   result:null,selected:''
  };
  projections.set(board,view);
 }
 const prior=view.result;
 for(const [index,e] of result.edges.entries()){
  const old=prior?.edges[index];
  if(old?.flow===e.flow&&old?.active===e.active)continue;
  const pipe=view.pipes.get(e.id);
  pipe.classList.toggle('live',e.flow>0);
  pipe.classList.toggle('open',e.active&&!e.flow);
 }
 if(selected!==view.selected){
  view.pipes.get(view.selected)?.classList.remove('selected');
  view.pipes.get(selected)?.classList.add('selected');
  view.selected=selected;
 }
 for(const [index,n] of result.nodes.entries()){
  const old=prior?.nodes[index];
  if(old?.received===n.received&&old?.sent===n.sent)continue;
  const place=view.places.get(n.id),home=n.type==='home';
  place.classList.toggle('lit',home?n.received===n.capacity:n.sent>0);
  if(place.dataset.received!==String(n.received)){
   place.dataset.received=String(n.received);
   const glass=place.querySelector('.vitrage');
   if(glass&&n.received>0){const path=materialRoot+'poste-'+glazing(n)+'.webp';if(glass.getAttribute('href')!==path)glass.setAttribute('href',path);}
  }
  const value=(home?n.received:n.sent)+' / '+n.capacity;
  if(place.lastElementChild.textContent!==value)place.lastElementChild.textContent=value;
 }
 view.result=result;
}
