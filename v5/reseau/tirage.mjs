import {formats,palettes} from './document.mjs';
const layouts=new WeakMap();
function wrap(ctx,text,width){
 const lines=[];let line='';
 for(const token of text.split(/(\n|\s+)/)){
  if(token.includes('\n')){lines.push(line.trimEnd());line='';continue;}
  if(ctx.measureText(line+token).width<=width){line+=token;continue;}
  if(line.trim())lines.push(line.trimEnd());line='';
  for(const ch of token.trimStart()){if(ctx.measureText(line+ch).width>width){lines.push(line);line='';}line+=ch;}
 }
 lines.push(line.trimEnd());return lines;
}
export function render(canvas,doc,photo,pixels=600){
 const [w,h]=formats[doc.format],ratio=pixels/Math.max(w,h);const width=Math.round(w*ratio),height=Math.round(h*ratio);
 if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
 const ctx=canvas.getContext('2d');ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);ctx.textAlign='left';ctx.lineCap='butt';
 const [paper,ink,metal]=palettes[doc.palette],pad=w*.075;
 ctx.fillStyle=paper;ctx.fillRect(0,0,w,h);ctx.strokeStyle=metal;ctx.lineWidth=3;ctx.strokeRect(pad*.42,pad*.42,w-pad*.84,h-pad*.84);
 ctx.lineWidth=1;ctx.strokeRect(pad*.52,pad*.52,w-pad*1.04,h-pad*1.04);
 const split=doc.format==='paysage',left=pad,right=split?w*.45:w-pad,cx=(left+right)/2,top=h*.12,band=h*(split?.50:.30);
 const artWidth=right-left;
 if(split){ctx.strokeStyle=metal;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(w*.49,pad);ctx.lineTo(w*.49,h-pad);ctx.stroke();}
 if(photo&&doc.photo){const dw=right-left,dh=band,k=Math.max(dw/photo.width,dh/photo.height)*doc.zoom,sw=dw/k,sh=dh/k;ctx.drawImage(photo,(photo.width-sw)*(1+doc.pan)/2,(photo.height-sh)/2,sw,sh,left,top,dw,dh);}
 if(doc.motif){const area=photo&&doc.photo?h*.155:band;const y=photo&&doc.photo?top+band+h*.015:top;
  const x=cx+artWidth*doc.offset,span=artWidth*.64;ctx.strokeStyle=metal;ctx.lineCap='round';
  for(const [a,b,c,d,weight] of doc.motif.lines){ctx.lineWidth=(3+weight*2)*doc.engraving;ctx.beginPath();ctx.moveTo(x+(a-.5)*span,y+b*area);const ex=x+(c-.5)*span,ey=y+d*area;ctx.lineTo(ex,ey);ctx.stroke();
    if(doc.motif.kind==='reseau'){for(const [px,py] of [[x+(a-.5)*span,y+b*area],[ex,ey]]){ctx.fillStyle=paper;ctx.beginPath();ctx.arc(px,py,9,0,Math.PI*2);ctx.fill();ctx.stroke();}}}
 }else if(!photo||!doc.photo){ctx.strokeStyle=metal;ctx.lineWidth=3;for(let i=0;i<8;i++){ctx.save();ctx.translate(cx,top+band/2);ctx.rotate(i*Math.PI/4);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-band*.36);ctx.lineTo(-14,-band*.27);ctx.moveTo(0,-band*.21);ctx.lineTo(18,-band*.28);ctx.stroke();ctx.restore();}}
 const textLeft=split?w*.54:left,textRight=w-pad;
 const yStart=split?h*.21:photo&&doc.photo&&doc.motif?h*.62:h*.48;
 ctx.textAlign='left';ctx.fillStyle=metal;ctx.font='22px Georgia';
 ctx.fillText(({hiver:'NOËL AU VILLAGE',annee:'LE PREMIER JANVIER',lettre:'POSTE DE MIRA',village:'LES ÉDITIONS DU VILLAGE'})[doc.edition],textLeft,yStart-h*.028);
 ctx.fillStyle=ink;ctx.textAlign=doc.align;const x=doc.align==='left'?textLeft:doc.align==='right'?textRight:(textLeft+textRight)/2;
 const sections=[[doc.recipient,28],[doc.title,62],[doc.message,34],[doc.signature,28]];
 const key=JSON.stringify([sections,doc.scale,w,h,yStart]);
 let factor=doc.scale,blocks=layouts.get(canvas)?.key===key?layouts.get(canvas).blocks:null;
 if(!blocks){do{blocks=sections.filter(([t])=>t).map(([t,n])=>{const size=n*factor;ctx.font=size+'px Georgia';return {size,lines:wrap(ctx,t,textRight-textLeft)};});
 if(blocks.reduce((a,b)=>a+(b.lines.length*1.23+.5)*b.size,0)<=h*(.94-yStart/h))break;factor*=.94;
 }while(factor>.14);layouts.set(canvas,{key,blocks});}
 let y=yStart;for(const {size,lines} of blocks){ctx.font=size+'px Georgia';for(const line of lines){y+=size*1.23;ctx.fillText(line,x,y);}y+=size*.5;}
 canvas.setAttribute('aria-label',[doc.title,doc.recipient,doc.message,doc.signature,doc.motif?.caption].filter(Boolean).join(' · '));
}
