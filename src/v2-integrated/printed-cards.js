'use strict';
window.VillageEditions=(()=>{
 const layouts={triptych:'Triptyque des fenêtres',medallion:'Médaillon de la veillée',postcard:'Correspondance du réveillon'};
 const sizes={triptych:[1800,1200],medallion:[1100,1600],postcard:[1600,1050]};
 const bound=(n,min,max,home)=>Number.isFinite(Number(n))?Math.min(max,Math.max(min,Number(n))):home;
 function crop(raw){return {zoom:bound(raw?.zoom,1,3,1),x:bound(raw?.x,-1,1,0),y:bound(raw?.y,-1,1,0)}}
 function picture(c,img,x,y,w,h,edit){
  if(!img){c.fillStyle='#394239';c.fillRect(x,y,w,h);return}
  const k=Math.max(w/img.width,h/img.height)*edit.zoom,sw=w/k,sh=h/k;
  c.drawImage(img,(img.width-sw)*(1+edit.x)/2,(img.height-sh)*(1+edit.y)/2,sw,sh,x,y,w,h);
 }
 function rows(c,txt,w){
  const out=[];for(const para of String(txt||'').split('\n')){let line='';for(const char of para){if(line&&c.measureText(line+char).width>w){const gap=line.lastIndexOf(' ');if(gap>0){out.push(line.slice(0,gap));line=line.slice(gap+1)}else{out.push(line);line=''}}line+=char}out.push(line)}return out;
 }
 function block(c,value,x,y,w,h,size,font,color){
  if(!value)return;let lines,dy;
  do{c.font=font.replace('SIZE',size+'px');dy=size*1.32;lines=rows(c,value,w);if(lines.length*dy<=h)break;size--}while(size>=12);
  // Long runs of line breaks are valid personal input. Use the available height without discarding text.
  dy=Math.min(dy,h/lines.length);c.fillStyle=color;c.textBaseline='top';
  lines.forEach((v,i)=>c.fillText(v,x,y+dy*i,w));
 }
 async function render(canvas,d,image,secondary){
  await Promise.all(['600 40px "Plus Jakarta Sans"','400 32px Inter','italic 32px "Instrument Serif"'].map(f=>document.fonts.load(f)));
  const [w,h]=sizes[d.layout];canvas.width=w;canvas.height=h;const c=canvas.getContext('2d');
  const ink='#26382e',paper='#efe6d2',wine='#70333d',gold='#b69b70',tone=({ruby:wine,frost:'#42555c',warm:ink})[d.palette]||ink;
  const title='600 SIZE "Plus Jakarta Sans"',body='400 SIZE Inter',accent='italic SIZE "Instrument Serif"';
  const edit=crop(d.crop);c.fillStyle=paper;c.fillRect(0,0,w,h);
  const message=[d.message,d.extra].filter(Boolean).join('\n\n'),to=[d.salutation,d.recipient].filter(Boolean).join(' ');
  function line(x,y,x2,y2){c.strokeStyle=gold;c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()}
  if(d.layout==='triptych'){
   const x=62,y=62,fw=w-124,fh=530;
   picture(c,image,x,y,fw,fh,edit);
   c.fillStyle=paper;for(const part of [1,2])c.fillRect(x+fw*part/3-12,y,24,fh);
   block(c,d.title,62,655,665,260,76,title,tone);block(c,to,62,955,670,154,43,accent,wine);
   line(786,652,786,1110);block(c,message,855,645,870,335,38,body,ink);block(c,d.signature,855,1020,870,130,43,accent,wine);
  }else if(d.layout==='medallion'){
   c.fillStyle=tone;c.fillRect(28,28,w-56,720);c.save();c.beginPath();c.ellipse(550,380,290,315,0,0,Math.PI*2);c.clip();
   picture(c,image,260,65,580,630,edit);c.restore();c.strokeStyle=gold;c.lineWidth=3;c.beginPath();c.ellipse(550,380,304,328,0,0,Math.PI*2);c.stroke();
   block(c,to,86,795,930,120,37,accent,wine);block(c,d.title,86,921,930,170,62,title,tone);line(86,1099,1014,1099);
   block(c,message,86,1140,930,285,36,body,ink);block(c,d.signature,86,1465,930,100,38,accent,wine);
  }else{
   picture(c,image,35,35,670,980,edit);line(747,55,747,990);
   if(secondary)picture(c,secondary,1342,70,183,135,{zoom:1,x:0,y:0});line(790,226,1525,226);
   block(c,to,805,62,500,149,39,accent,wine);block(c,d.title,805,265,710,190,61,title,tone);
   block(c,message,805,500,710,360,34,body,ink);block(c,d.signature,805,878,710,130,38,accent,wine);
  }
  return {width:w,height:h};
 }
 return {layouts,crop,render};
})();
