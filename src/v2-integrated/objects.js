'use strict';
window.RecoveryObjects=(()=>{
 const metal={brass:['#f7dda2','#7c542d','#d1a56c'],silver:['#f5fcff','#526d7e','#b8d0dd'],copper:['#f6c4a3','#804c3f','#cc8770']};
 let serial=0;
 const ribbons={crimson:'#8e2438',ivory:'#e7d9b7',forest:'#254b41'};
 function svg(g={},parts=[true,true,true],id='gift'){
  id=id+'-'+(++serial);
  const kind=g.kind||'lantern',m=metal[g.finish]||metal.brass,r=ribbons[g.ribbon]||ribbons.crimson;
  const defs=`<defs><linearGradient id="${id}m"><stop stop-color="${m[1]}"/><stop offset=".24" stop-color="${m[0]}"/><stop offset=".38" stop-color="${m[2]}"/><stop offset=".8" stop-color="${m[1]}"/><stop offset="1" stop-color="${m[0]}"/></linearGradient><linearGradient id="${id}g" x2="1" y2="1"><stop stop-color="#b9d8df" stop-opacity=".5"/><stop offset=".4" stop-color="#152738" stop-opacity=".2"/><stop offset="1" stop-color="#f1cd97" stop-opacity=".4"/></linearGradient><radialGradient id="${id}l"><stop stop-color="#ffe9aa" stop-opacity=".8"/><stop offset="1" stop-color="#e8ab62" stop-opacity="0"/></radialGradient><filter id="${id}s"><feGaussianBlur stdDeviation="10"/></filter></defs>`;
  let body='';
  if(kind==='lantern'){
   body=`<ellipse cx="300" cy="493" rx="130" ry="20" fill="#000" opacity=".6" filter="url(#${id}s)"/><ellipse cx="300" cy="490" rx="155" ry="25" fill="url(#${id}l)"/>`;
   if(parts[0])body+=`<path d="M202 456 300 483 400 454 400 474 300 507 202 475Z" fill="url(#${id}m)"/><path d="M203 447 300 472 399 446 387 461 300 488 214 463Z" fill="url(#${id}m)"/>`;
   if(parts[1])body+=`<path d="M210 245 300 224 392 245 388 450 300 477 213 450Z" fill="url(#${id}g)" stroke="${m[2]}" stroke-width="7"/><path d="m300 228 0 245M210 246 300 275 390 245" fill="none" stroke="url(#${id}m)" stroke-width="5"/><ellipse cx="300" cy="388" rx="80" ry="90" fill="url(#${id}l)"/><path d="M271 374q27-9 56 0v70q-28 12-56-1Z" fill="#e7d3aa"/><ellipse cx="299" cy="375" rx="28" ry="7" fill="#f9e8bc"/><path class="object-flame" d="M299 373q-29-21 2-57 25 37-2 57" fill="#ffdb84"/><path d="M232 261v163M242 272v77" stroke="#e3f5fc" stroke-opacity=".42" stroke-width="3"/>`;
   if(parts[2])body+=`<path d="M201 245 299 155 402 246 300 273Z" fill="url(#${id}m)"/><path d="M243 208 300 175 355 208 300 220Z" fill="#23313b"/><path d="M270 174v-36a30 30 0 0 1 60 0v37" fill="none" stroke="url(#${id}m)" stroke-width="8"/><path d="M296 193q-70-62-72-15t72 15q70-62 72-15t-72 15" fill="${r}" stroke="#f6d6bc" stroke-opacity=".2" stroke-width="2"/><path d="m296 190-25 93 28-18 13 22 5-95" fill="${r}"/>`;
  }else if(kind==='globe'){
   if(parts[0])body+=`<ellipse cx="300" cy="471" rx="112" ry="28" fill="url(#${id}m)"/><path d="M189 444h222v28q-110 35-222 0Z" fill="url(#${id}m)"/>`;
   if(parts[1])body+=`<circle cx="300" cy="309" r="143" fill="url(#${id}g)" stroke="${m[0]}" stroke-opacity=".7" stroke-width="4"/><path d="m207 361 58-83 38 39 35-72 62 119Z" fill="#bacbd0"/><path d="m233 324 32-46 23 27-21-7-9 13Z" fill="#eef0e9"/><ellipse cx="300" cy="406" rx="104" ry="19" fill="#dddcca"/><path d="M204 261q12-59 67-72" stroke="#fff" stroke-opacity=".65" stroke-width="6" fill="none"/>${Array.from({length:18},(_,i)=>`<circle cx="${195+(i*47)%215}" cy="${218+(i*31)%177}" r="${i%3+1}" fill="#eeeade"/>`).join('')}`;
   if(parts[2])body+=`<path d="M295 443q-62-40-65-8t65 8q62-40 65-8t-65 8" fill="${r}"/><path d="m291 442-17 55 23-10 18 11 0-57" fill="${r}"/>`;
  }else{
   if(parts[0])body+=`<path d="m185 437 115-45 115 45-115 53Z" fill="url(#${id}m)"/><path d="M185 437v22l115 53 115-53v-22l-115 53Z" fill="${m[1]}"/>`;
   if(parts[1])body+=`<path d="m300 160 34 84 94 8-72 60 22 93-78-50-78 50 22-93-72-60 94-8Z" fill="url(#${id}m)" stroke="${m[0]}" stroke-width="3"/><path d="m300 160 0 130 128-38-128 38 78 115-78-115-78 115 78-115-128-38 128 38Z" fill="none" stroke="${m[1]}" stroke-width="3"/><circle cx="300" cy="290" r="15" fill="#fbe2ad"/>`;
   if(parts[2])body+=`<path d="m295 354-18 91 25-17 22 15-7-90" fill="${r}"/><path d="M300 350q-65-43-67-12t67 12q65-43 67-12t-67 12" fill="${r}"/>`;
  }
  return `<svg viewBox="0 0 600 560" role="img" aria-label="${{lantern:'Lanterne',globe:'Globe à neige',star:'Étoile'}[kind]} en ${g.finish||'brass'}, ruban ${g.ribbon||'crimson'}">${defs}${body}</svg>`;
 }
 function drawCanvas(ctx,g,x,y,scale=1){
  const m=metal[g.finish]||metal.brass,r=ribbons[g.ribbon]||ribbons.crimson;ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  const grad=ctx.createLinearGradient(-110,0,110,0);m.forEach((c,i)=>grad.addColorStop(i/2,c));ctx.strokeStyle=grad;ctx.fillStyle=grad;ctx.lineWidth=7;
  if(g.kind==='globe'){ctx.beginPath();ctx.arc(0,-10,112,0,Math.PI*2);ctx.fillStyle='#b2d6df44';ctx.fill();ctx.stroke();ctx.fillStyle=grad;ctx.fillRect(-95,100,190,30);ctx.fillStyle='#eef5f0';for(let i=0;i<20;i++){ctx.beginPath();ctx.arc(-75+(i*41)%150,-80+(i*31)%160,2+i%2,0,Math.PI*2);ctx.fill();}}
  else if(g.kind==='star'){ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?50:125;ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);}ctx.closePath();ctx.fill();ctx.stroke();}
  else{const glow=ctx.createRadialGradient(0,30,2,0,0,140);glow.addColorStop(0,'#ffe5a6cc');glow.addColorStop(1,'#dfb87200');ctx.fillStyle=glow;ctx.fillRect(-135,-140,270,300);ctx.fillStyle='#d3e7e433';ctx.fillRect(-80,-60,160,190);ctx.strokeRect(-80,-60,160,190);ctx.beginPath();ctx.moveTo(-100,-60);ctx.lineTo(0,-145);ctx.lineTo(100,-60);ctx.closePath();ctx.fillStyle=grad;ctx.fill();ctx.beginPath();ctx.arc(0,-155,28,Math.PI,0);ctx.stroke();ctx.fillRect(-100,128,200,18);ctx.fillStyle='#f6dfaa';ctx.fillRect(-15,20,30,85);ctx.beginPath();ctx.ellipse(0,7,12,26,0,0,Math.PI*2);ctx.fill();}
  ctx.fillStyle=r;ctx.beginPath();ctx.moveTo(0,-60);ctx.bezierCurveTo(-100,-135,-100,-35,0,-60);ctx.bezierCurveTo(100,-135,100,-35,0,-60);ctx.fill();ctx.fillRect(-12,-65,24,95);ctx.restore();
 }
 return {svg,drawCanvas,metal,ribbons};
})();
