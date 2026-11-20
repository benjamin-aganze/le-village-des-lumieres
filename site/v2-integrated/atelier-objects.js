'use strict';
// Tabletop studies. The globe samples the current artwork so a local photo follows its author.
window.WorkshopObjects = (() => {
  const room=()=>VillageGiftArt.image('@room.avif');
  const brass=()=>VillageGiftArt.image('@lantern.webp');
  const side=320;
  function globe(ctx,print,roomPhoto,lamp){
    const radius=103, cx=160, cy=116;
    const sample=document.createElement('canvas');sample.width=sample.height=210;
    const s=sample.getContext('2d',{willReadFrequently:true});
    s.drawImage(print,600-342,535-342,684,684,0,0,210,210);
    const source=s.getImageData(0,0,210,210).data;
    const pixels=ctx.createImageData(radius*2,radius*2);
    for(let y=0;y<radius*2;y++)for(let x=0;x<radius*2;x++){
      const u=(x+.5-radius)/radius,v=(y+.5-radius)/radius,r=u*u+v*v;
      if(r>=1)continue;
      const z=Math.sqrt(1-r),k=.68+.31*(1-z),sx=Math.round((1+u*k)*104),sy=Math.round((1+v*k)*104);
      const a=4*(sy*210+sx),b=4*(y*radius*2+x);
      const edge=Math.pow(1-z,3),shade=.9+.12*z-.11*v;
      for(let i=0;i<3;i++)pixels.data[b+i]=source[a+i]*shade*(1-edge)+[230,212,173][i]*edge;
      pixels.data[b+3]=Math.min(255,(1-Math.sqrt(r))*radius*255);
    }
    ctx.putImageData(pixels,cx-radius,cy-radius);
    ctx.save();ctx.beginPath();ctx.ellipse(119,73,26,12,-.65,0,Math.PI*2);ctx.clip();
    ctx.globalAlpha=.56;ctx.drawImage(roomPhoto,roomPhoto.width*.12,roomPhoto.height*.03,roomPhoto.width*.23,roomPhoto.height*.27,90,46,62,54);ctx.restore();
    // Cropping only the bottom mouldings preserves their patina and warm directional light.
    ctx.save();ctx.beginPath();ctx.moveTo(99,201);ctx.bezierCurveTo(115,213,205,213,221,201);
    ctx.lineTo(229,230);ctx.bezierCurveTo(215,245,106,245,91,230);ctx.closePath();ctx.clip();
    ctx.drawImage(lamp,lamp.width*.19,lamp.height*.88,lamp.width*.64,lamp.height*.105,89,198,143,47);ctx.restore();
  }
  // A photograph of the printed wrapping, brushed ribbon and bare oak is mapped to each face.
  const wrap=[.337,.565,.016,.055], silk=[.284,.608,.014,.037], oak=[.48,.70,.10,.08];
  function face(c,image,src,a,b,d,tone=0,tint){
    c.save();c.transform(b[0]-a[0],b[1]-a[1],d[0]-a[0],d[1]-a[1],a[0],a[1]);
    c.drawImage(image,src[0]*image.width,src[1]*image.height,src[2]*image.width,src[3]*image.height,0,0,1,1);
    if(tint){c.globalCompositeOperation='color';c.fillStyle=tint;c.fillRect(0,0,1,1);c.globalCompositeOperation='source-over'}
    if(tone){c.fillStyle='rgba(31,17,10,'+tone+')';c.fillRect(0,0,1,1)}c.restore();
  }
  function parcel(c,photo,draft){
    const ribbon={forest:'#354b39',ivory:'#c2b89d',woven:'#882840'}[draft.ribbon];
    const paper={ruby:'#95535b',frost:'#8c9693'}[draft.palette];
    face(c,photo,wrap,[49,126],[183,150],[49,217],.07,paper);
    face(c,photo,wrap,[183,150],[264,118],[183,241],.30,paper);
    face(c,photo,silk,[104,136],[125,140],[104,227],.08,ribbon);
    face(c,photo,oak,[49,126],[183,150],[130,95],.32);
    if(draft.wrapped){
      c.fillStyle='#f1dfb6';c.beginPath();c.moveTo(91,130);c.lineTo(135,102);c.lineTo(201,114);c.lineTo(155,141);c.fill();
    }
    c.save();if(draft.wrapped){c.translate(21,-46);c.rotate(.09)}
    face(c,photo,wrap,[43,116],[183,141],[43,134],.11,paper);
    face(c,photo,wrap,[183,141],[268,107],[183,159],.31,paper);
    face(c,photo,wrap,[43,116],[183,141],[128,82],0,paper);
    face(c,photo,silk,[100,126],[122,130],[185,92],0,ribbon);
    face(c,photo,silk,[100,126],[122,130],[100,144],.09,ribbon);
    face(c,photo,silk,[77,103],[217,128],[91,97],0,ribbon);
    c.restore();
  }
  async function update(stage,print,draft){
    if(!stage||!['snowglobe','surprise-box'].includes(draft.family))return;
    const ticket=Symbol();stage.paintTicket=ticket;
    const snapshot={...draft};
    const [photo,lamp]=await Promise.all([room(),draft.family==='snowglobe'?brass():null]);
    if(!stage.isConnected||stage.paintTicket!==ticket||!photo||(!lamp&&snapshot.family==='snowglobe'))return;
    const canvas=document.createElement('canvas');canvas.width=side;canvas.height=255;
    canvas.className='bench-volume';canvas.setAttribute('aria-hidden','true');
    const ctx=canvas.getContext('2d');if(!ctx)return;
    if(snapshot.family==='snowglobe')globe(ctx,print,photo,lamp);else parcel(ctx,photo,snapshot);
    stage.querySelector('.bench-volume')?.remove();stage.append(canvas);stage.classList.add('has-volume');
  }
  return {update};
})();
