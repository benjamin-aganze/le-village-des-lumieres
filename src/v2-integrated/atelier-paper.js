'use strict';
// Paper sizes are pixels at a common print scale. Crops refer to the existing room master.
window.WorkshopPaper = (() => {
  const editions = {
    signet: {name:'Signet de la bibliothèque', width:460, height:1220, crop:[.46,.14,.13,.49], ink:'#293d32', paper:'#f0e6ce'},
    exlibris: {name:'Ex-libris de Noël', width:800, height:940, crop:[.10,.07,.25,.50], ink:'#5c2931', paper:'#f4ead4'},
    etiquette: {name:'Étiquette de paquet', width:920, height:520, crop:[.02,.56,.22,.40], ink:'#493324', paper:'#eee0c4'}
  };
  let master;
  async function photograph() {
    if (!master) {
      const image = new Image();
      image.src = 'v2-integrated/assets/atelier-vivant/room.avif';
      master = image.decode().then(()=>image).catch(()=>{master=null; return null});
    }
    return master;
  }
  function fit(ctx, value, x, y, width, size, family) {
    const text=String(value || '').trim();
    ctx.font=size+'px '+family;
    const words=text.split(/\s+/u), lines=[''];
    for(const word of words){
      const i=lines.length-1, combined=lines[i] ? lines[i]+' '+word : word;
      if(lines[i] && ctx.measureText(combined).width>width) lines.push(word);
      else lines[i]=combined;
    }
    // The model permits 80 characters including long unbroken names.
    if(lines.length>2 && size>19) return fit(ctx,text,x,y,width,size-3,family);
    lines.forEach((line,i)=>ctx.fillText(line,x,y+i*size*1.1,width));
  }
  async function draw(kind, data) {
    const spec=editions[kind], canvas=document.createElement('canvas');
    canvas.width=spec.width;canvas.height=spec.height;
    const ctx=canvas.getContext('2d'), photo=await photograph();
    if(!ctx)throw Error('Le dessin de la papeterie est indisponible.');
    await document.fonts.ready;
    const w=canvas.width,h=canvas.height,m=kind==='signet'?32:46;
    ctx.fillStyle=spec.paper;ctx.fillRect(0,0,w,h);
    ctx.strokeStyle=spec.ink;ctx.lineWidth=2;ctx.strokeRect(14,14,w-28,h-28);
    ctx.fillStyle=spec.ink;ctx.font='18px Inter, sans-serif';
    ctx.fillText('LE VILLAGE DES LUMIÈRES',m,m+20);
    const px=m, py=m+44, pw=kind==='etiquette'?w*.32:w-2*m, ph=kind==='etiquette'?h-py-m:kind==='signet'?h*.51:h*.40;
    if(photo){
      const [left,top,width,height]=spec.crop;
      const sw=width*photo.naturalWidth, sh=height*photo.naturalHeight;
      const scale=Math.max(pw/sw,ph/sh), cw=pw/scale,ch=ph/scale;
      ctx.drawImage(photo,left*photo.naturalWidth+(sw-cw)/2,top*photo.naturalHeight+(sh-ch)/2,cw,ch,px,py,pw,ph);
    }else{ctx.strokeRect(px,py,pw,ph)}
    const x=kind==='etiquette'?px+pw+m:m, y=kind==='etiquette'?py+44:py+ph+m+16, width=w-m-x;
    ctx.fillStyle=spec.ink;ctx.font='20px Inter, sans-serif';
    ctx.fillText({signet:'À la page de',exlibris:'De la bibliothèque de',etiquette:'À offrir à'}[kind],x,y,width);
    fit(ctx,data.recipient||'Une âme de passage',x,y+68,width,54,'"Instrument Serif", Georgia, serif');
    ctx.fillRect(x,kind==='etiquette'?h*.61:h*.79,Math.min(92,width),2);
    fit(ctx,data.signature||'Le Père Noël',x,h*(kind==='signet'?.86:.85),width,28,'"Instrument Serif", Georgia, serif');
    return canvas;
  }
  return {editions,draw};
})();
