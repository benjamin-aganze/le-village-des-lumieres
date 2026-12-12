'use strict';
/* Source: gift-model.js */
(function(root){'use strict';
const KEY='village-des-lumieres-atelier-v1',layouts=['cinema','editorial','velvet','double','panorama','souvenir','triptych','medallion','postcard'],families=['card','letter','lantern','snowglobe','surprise-box','constellation','musical-memory'];
const pick=(v,values,fallback)=>values.includes(v)?v:fallback,txt=(v,n)=>typeof v==='string'?v.slice(0,n):'';
function normalize(raw={}){if(!raw||typeof raw!=='object')raw={};return {
 version:1,salutation:txt(raw.salutation,80),shareNote:txt(raw.shareNote,320),crop:{zoom:Number.isFinite(raw.crop?.zoom)?Math.max(1,Math.min(3,raw.crop.zoom)):1,x:Number.isFinite(raw.crop?.x)?Math.max(-1,Math.min(1,raw.crop.x)):0,y:Number.isFinite(raw.crop?.y)?Math.max(-1,Math.min(1,raw.crop.y)):0},flakeVariant:Number.isInteger(raw.flakeVariant)?Math.max(0,raw.flakeVariant)%3:0,
 sealMarks:Array.from({length:3},(_,i)=>Number.isInteger(raw.sealMarks?.[i])?Math.max(0,Math.min(5,raw.sealMarks[i])):i*2),
 family:pick(raw.family,families,'card'),layout:pick(raw.layout,layouts,'cinema'),recipient:txt(raw.recipient,80),
 message:typeof raw.message==='string'?txt(raw.message,600):'Que cette lumière vous accompagne pendant les fêtes.',signature:typeof raw.signature==='string'?txt(raw.signature,80):'Avec toute ma lumière',title:typeof raw.title==='string'?txt(raw.title,80):'Un cadeau de lumière',wish:txt(raw.wish,160),
 paper:pick(raw.paper,['ivory','velvet','forest','postal'],'ivory'),palette:pick(raw.palette,['warm','ruby','frost'],'warm'),font:pick(raw.font,['serif','sans'],'serif'),ribbon:pick(raw.ribbon,['crimson','ivory','forest','woven'],'crimson'),structure:pick(raw.structure,['classic','arched','square'],'classic'),
 effect:pick(raw.effect,['candle','breathe','crystal','snow','still'],'candle'),decor:pick(raw.decor,['none','seal','flake','ornament'],'none'),melody:raw.melody===true,lit:raw.lit===true,wrapped:raw.wrapped===true,presentation:pick(raw.presentation,['envelope','box','cloth'],'box'),photoExpected:raw.photoExpected===true,
 snowfall:raw.snowfall===true,contents:pick(raw.contents,['star','wish','warmth'],'star'),composition:pick(raw.composition,['arc','crown','river'],'arc'),routeVariant:Number.isInteger(raw.routeVariant)?Math.max(0,raw.routeVariant)%3:0,musicVolume:Number.isFinite(raw.musicVolume)?Math.max(0,Math.min(1,raw.musicVolume)):.65,
 constellationPoints:Array.isArray(raw.constellationPoints)?raw.constellationPoints.filter(n=>Number.isInteger(n)&&n>=0&&n<8).slice(0,5):[0,2,5,3,6],dedication:txt(raw.dedication,160),musicVariant:Number.isInteger(raw.musicVariant)?Math.max(0,raw.musicVariant)%3:0,
 musicNotes:Array.isArray(raw.musicNotes)?raw.musicNotes.filter(n=>Number.isInteger(n)&&n>=48&&n<=84).slice(0,12):[]
 };}
function collection(raw){if(!raw||raw.version!==1||!Array.isArray(raw.items))return {version:1,items:[]};const used=new Set();return {version:1,items:raw.items.filter(x=>x&&typeof x.id==='string'&&!used.has(x.id)&&(used.add(x.id),true)).slice(0,20).map(x=>({id:txt(x.id,80),date:txt(x.date,32),config:normalize(x.config)}))};}
function load(storage){try{const text=storage.getItem(KEY);if(!text)return {supported:true,...collection(null)};const raw=JSON.parse(text);if(raw?.version!==1||!Array.isArray(raw.items)||raw.items.length>20||raw.items.some(x=>!x||typeof x.id!=='string'||!x.config||typeof x.config!=='object'))return {supported:false,version:1,items:[],reason:'Collection inconnue ou illisible : original conservé.'};return {supported:true,...collection(raw)};}catch{return {supported:false,version:1,items:[],reason:'Collection illisible ou stockage indisponible : original conservé.'};}}
function save(storage,item){try{const old=load(storage);if(!old.supported)return {ok:false,reason:old.reason};const index=old.items.findIndex(x=>x.id===item.id);if(index<0&&old.items.length>=20)return {ok:false,reason:'Vingt créations conservées. Exportez-les avant d’en ajouter ; aucune n’a été supprimée.'};const value={id:txt(item.id,80),date:txt(item.date,32),config:normalize(item.config)};if(index<0)old.items.push(value);else old.items[index]=value;storage.setItem(KEY,JSON.stringify({version:1,items:old.items}));return {ok:true,items:old.items};}catch{return {ok:false,reason:'Stockage indisponible ou saturé : création conservée en session, export PNG disponible.'};}}
const api={KEY,layouts,families,normalize,collection,load,save};if(typeof module!=='undefined')module.exports=api;else root.VillageGiftModel=api;
})(globalThis);
;
/* Source: gift-renderer.js */
'use strict';
window.VillageGiftRenderer=(()=>{
 const cache=new Map(),colors={warm:['#13201e','#fde4a5','#fffbef'],ruby:['#711a31','#e8c47d','#fff7e7'],frost:['#142a3a','#b9dbe5','#f4faf8']};
 async function image(name){if(!cache.has(name))cache.set(name,(async()=>{const i=new Image();i.src=`v2-integrated/assets/${name}-desktop.avif`;try{await i.decode();return i;}catch{
  const retry=window.VillagePhotoFallback?.(i.src);if(!retry)return null;
  i.src=retry;try{await i.decode();return i;}catch{return null;}
 }})());return cache.get(name);}
 function cover(c,im,x,y,w,h){if(!im){c.fillStyle='#172629';c.fillRect(x,y,w,h);return;}const s=Math.max(w/im.width,h/im.height),sw=w/s,sh=h/s;c.drawImage(im,(im.width-sw)/2,(im.height-sh)/2,sw,sh,x,y,w,h);}
 function lines(c,text,width){const result=[];for(const para of String(text).split('\n')){let line='';for(const char of para){if(c.measureText(line+char).width>width&&line){const split=line.lastIndexOf(' ');if(split>0&&char!==' '){result.push(line.slice(0,split));line=line.slice(split+1)+char;}else{result.push(line);line=char;}}else line+=char;}result.push(line);}return result;}
 function block(c,text,x,y,width,size=34,color='#152127',max=900,font='Georgia'){let rows;do{c.font=`${size}px ${font}`;rows=lines(c,text,width);if(y+(rows.length-1)*size*1.35<=max)break;size-=1;}while(size>=12);if(size<12)throw Error('Ce texte dépasse la place disponible. Réduisez les sauts de ligne ou choisissez une autre composition ; aucun mot n’a été supprimé.');c.fillStyle=color;for(const line of rows){c.fillText(line,x,y);y+=size*1.35;}return y;}
 function flake(c,x,y,r,color,variant=0){c.save();c.translate(x,y);c.strokeStyle=color;c.lineWidth=3;for(let i=0;i<6;i++){c.rotate(Math.PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,-r);for(const [j,f] of [.3,.5,.72].entries()){if(![[1,0,1],[1,1,0],[0,1,1]][variant][j])continue;c.moveTo(0,-r*f);c.lineTo(-r*.19,-r*(f+.15));c.moveTo(0,-r*f);c.lineTo(r*.19,-r*(f+.15));}c.stroke();}c.restore();}
 function decor(c,d,x,y){if(d.decor==='flake')flake(c,x,y,65,'#d8c99d',d.flakeVariant);if(d.decor==='seal'){c.fillStyle='#952a43';c.beginPath();c.arc(x,y,52,0,Math.PI*2);c.fill();c.strokeStyle='#e7c58a';c.lineWidth=2;c.beginPath();c.arc(x,y,42,0,Math.PI*2);c.stroke();c.fillStyle='#f7deb1';c.font='36px Georgia';c.textAlign='center';c.fillText('✦',x,y+12);c.textAlign='left';c.fillStyle='#ffe2a9';for(const [i,n] of (d.sealMarks||[0,2,4]).entries()){const a=n*Math.PI/3;c.beginPath();c.arc(x+Math.cos(a)*(22+i*7),y+Math.sin(a)*(22+i*7),3,0,Math.PI*2);c.fill();}}if(d.decor==='ornament'){c.fillStyle='#c89b54';c.beginPath();c.arc(x,y,40,0,Math.PI*2);c.fill();c.fillStyle='#952a43';c.fillRect(x-6,y-70,12,32);}}
 function ribbon(c,d,w,h){c.fillStyle={crimson:'#952a43',ivory:'#f4e4c0',forest:'#235449',woven:'#9c2744'}[d.ribbon];c.fillRect(w*.09,h-100,w*.82,26);c.fillRect(w-100,h-165,26,130);if(d.ribbon==='woven'){c.strokeStyle='#e2be88';c.lineWidth=2;for(let i=0;i<w*.82;i+=12){c.beginPath();c.moveTo(w*.09+i,h-99);c.lineTo(w*.09+i+8,h-75);c.stroke();}}if(d.presentation==='envelope'){c.strokeStyle='#d9bd89';c.lineWidth=3;c.beginPath();c.moveTo(0,h-250);c.lineTo(w/2,h-130);c.lineTo(w,h-250);c.stroke();}if(d.presentation==='cloth'){c.strokeStyle='#c6a77588';c.lineWidth=5;for(let i=0;i<5;i++){c.beginPath();c.moveTo(25+i*12,20);c.bezierCurveTo(100,h*.3,20,h*.7,25+i*12,h-20);c.stroke();}}}
 async function render(canvas,config,photo=null){if(window.VillageGiftArt)return VillageGiftArt.render(canvas,config,photo);const d=VillageGiftModel.normalize(config),[night,gold,paper]=colors[d.palette],font=d.font==='sans'?'Arial':'Georgia';let w=1200,h=1500;if(d.family==='card'&&d.layout==='panorama'){w=1800;h=1000;}if(d.family==='card'&&d.layout==='double'){w=1800;h=1200;}canvas.width=w;canvas.height=h;const c=canvas.getContext('2d');if(!c)throw Error('Canvas indisponible');await document.fonts.ready;const village=await image('village'),chalet=await image('chalet');c.fillStyle=paper;c.fillRect(0,0,w,h);
 if(d.family==='card'){
  if(d.layout==='cinema'){cover(c,photo||village,0,0,w,h);const g=c.createLinearGradient(0,400,0,h);g.addColorStop(0,'#07111600');g.addColorStop(.45,'#071116dd');g.addColorStop(1,'#071116');c.fillStyle=g;c.fillRect(0,0,w,h);block(c,d.title,80,800,1040,66,paper,1000,font);block(c,d.message,80,940,1040,32,paper,1350,font);}
  if(d.layout==='editorial'){c.fillStyle='#f8f1dd';c.fillRect(0,0,w,h);c.fillStyle=gold;c.fillRect(75,100,100,5);block(c,d.title,75,240,650,72,night,600,font);cover(c,photo||village,820,0,380,h);block(c,d.message,75,700,660,32,night,1300,font);}
  if(d.layout==='velvet'){c.fillStyle='#731c32';c.fillRect(0,0,w,h);c.strokeStyle=gold;c.lineWidth=3;c.strokeRect(45,45,w-90,h-90);c.save();c.beginPath();c.ellipse(600,400,330,270,0,0,Math.PI*2);c.clip();cover(c,photo||chalet,270,130,660,540);c.restore();block(c,d.title,100,800,1000,64,gold,1000,font);block(c,d.message,100,970,1000,32,paper,1320,font);}
  if(d.layout==='double'){cover(c,photo||village,0,0,870,h);c.fillStyle='#f8f1dd';c.fillRect(900,0,900,h);c.fillStyle='#b9a883';c.fillRect(895,0,6,h);block(c,d.title,70,920,740,56,paper,1080,font);block(c,d.recipient?'Pour '+d.recipient:'Pour vous',980,160,730,42,night,250,font);block(c,d.message,980,310,720,32,night,1050,font);}
  if(d.layout==='panorama'){cover(c,photo||village,0,0,w,h);const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#08121bed');g.addColorStop(.7,'#08121b00');c.fillStyle=g;c.fillRect(0,0,w,h);block(c,d.title,70,180,900,68,gold,400,font);block(c,d.message,70,390,850,32,paper,870,font);}
  if(d.layout==='souvenir'){c.fillStyle=night;c.fillRect(0,0,w,h);const post=await image('post'),work=await image('workshop');cover(c,photo||village,60,70,1080,480);cover(c,post,60,590,520,310);cover(c,work,620,590,520,310);block(c,d.title,70,1010,1060,56,gold,1150,font);block(c,d.message,70,1120,1060,28,paper,1380,font);}
 }
 if(d.family==='letter'){c.fillStyle=d.paper==='velvet'?'#f2dfd0':d.paper==='forest'?'#e4e9da':'#fcf5e3';c.fillRect(0,0,w,h);c.strokeStyle=d.paper==='velvet'?'#952a43':'#ad8c54';c.lineWidth=4;c.strokeRect(55,55,w-110,h-110);if(d.paper==='postal'){c.strokeStyle='#8d3046';c.lineWidth=12;c.setLineDash([28,18]);c.strokeRect(62,62,w-124,h-124);c.setLineDash([]);}c.font='22px Arial';c.fillStyle='#766141';c.fillText('LE VILLAGE DES LUMIÈRES · LETTRE DE NOTRE PÈRE NOËL FICTIF',85,130);block(c,d.title,85,260,1030,62,night,420,font);block(c,d.recipient?'Cher·e '+d.recipient+',':'Une pensée pour vous,',85,450,1030,36,night,550,font);block(c,d.message,85,560,1030,32,night,1180,font);block(c,'Le Père Noël du Village · '+d.signature,85,1280,850,28,night,1360,font);decor(c,{...d,decor:'seal'},1030,1320);}
 if(d.family==='lantern'){
 cover(c,photo||chalet,0,0,w,h);c.fillStyle='#07100ecf';c.fillRect(0,0,w,h);
 const glow=c.createRadialGradient(600,620,5,600,620,470);glow.addColorStop(0,d.lit?'#ffdf9eaa':'#a7b7c51a');glow.addColorStop(1,'#ffdc8b00');c.fillStyle=glow;c.fillRect(50,80,1100,1100);
 // Original brass-and-glass lantern from the approved Chalet; geometric mask, no new scene.
 const x=d.structure==='square'?330:390,y=240,lw=d.structure==='square'?540:420,lh=d.structure==='arched'?820:730;
 if(chalet){c.save();c.beginPath();[[252,418],[277,416],[292,427],[294,448],[286,455],[295,466],[301,477],[333,490],[341,511],[351,518],[350,529],[343,531],[344,677],[352,687],[352,701],[304,711],[208,718],[178,708],[180,696],[189,688],[190,534],[185,530],[185,521],[200,512],[205,501],[230,491],[237,482],[238,468],[250,461],[247,450],[242,438],[242,426]].forEach(([a,b],i)=>i?c.lineTo(x+(a-170)/190*lw,y+(b-410)/315*lh):c.moveTo(x+(a-170)/190*lw,y+(b-410)/315*lh));c.closePath();c.clip();c.filter=d.palette==='frost'?'saturate(.2) brightness(1.15)':d.palette==='ruby'?'sepia(.25) saturate(1.3)':'none';c.drawImage(chalet,170,410,190,315,x,y,lw,lh);c.filter='none';if(!d.lit){c.drawImage(chalet,258,570,16,40,x+(271-170)/190*lw,y+(570-410)/315*lh,16/190*lw,40/315*lh);c.globalCompositeOperation='multiply';c.fillStyle='#364351bb';c.fillRect(x,y,lw,lh);}c.restore();}
 c.fillStyle={crimson:'#952a43',ivory:'#f4e4c0',forest:'#235449',woven:'#9c2744'}[d.ribbon];c.fillRect(x+lw*.7,y+lh*.1,18,150);c.beginPath();c.ellipse(x+lw*.73,y+lh*.14,43,15,-.4,0,Math.PI*2);c.fill();
 if(d.decor==='flake')flake(c,600,630,60,'#e3ecdf',d.flakeVariant);if(d.effect==='crystal'&&d.lit){c.strokeStyle='#d8e8ff77';c.lineWidth=3;for(let i=0;i<8;i++){const a=i*Math.PI/4;c.beginPath();c.moveTo(600+Math.cos(a)*180,620+Math.sin(a)*180);c.lineTo(600+Math.cos(a)*380,620+Math.sin(a)*380);c.stroke();}}
 block(c,d.title,90,1150,1020,60,paper,1230,font);block(c,d.wish||d.message,90,1260,1020,32,paper,1410,font);
 }
 if(d.family!=='letter'){c.fillStyle=d.layout==='editorial'?'#24302d':paper;c.font='22px Arial';if(d.recipient)block(c,'Pour '+d.recipient,75,65,w-150,22,c.fillStyle,110,'Arial');c.fillStyle=d.family==='card'&&['editorial','double'].includes(d.layout)?night:gold;c.font=`24px ${font}`;block(c,d.signature,75,h-35,w-150,24,c.fillStyle,h-25,font);decor(c,d,w-125,Math.min(h-165,1300));}if(d.wrapped)ribbon(c,d,w,h);return {width:w,height:h};
 }
 return {render,image,flake};
})();
;
/* Source: gift-art.js */
'use strict';
// Progressive art layer: same normalized parameters and Canvas/PNG contract, no persistence.
window.VillageGiftArt=(()=>{
 const base=VillageGiftRenderer,cache=new Map();let grain;
 async function image(name){if(!name.startsWith('@'))return base.image(name);if(!cache.has(name))cache.set(name,(async()=>{const i=new Image();i.src='v2-integrated/assets/atelier-vivant/'+name.slice(1);try{await i.decode();return i;}catch{return null;}})());return cache.get(name);}
 function cover(c,im,x,y,w,h){if(!im){c.fillStyle='#263438';c.fillRect(x,y,w,h);return;}const k=Math.max(w/im.width,h/im.height),sw=w/k,sh=h/k;c.drawImage(im,(im.width-sw)/2,(im.height-sh)/2,sw,sh,x,y,w,h);}
 function lines(c,text,width){const out=[];for(const para of String(text).split('\n')){let line='';for(const char of para){if(c.measureText(line+char).width>width&&line){const split=line.lastIndexOf(' ');if(split>0&&char!==' '){out.push(line.slice(0,split));line=line.slice(split+1)+char;}else{out.push(line);line=char;}}else line+=char;}out.push(line);}return out;}
 function text(c,value,x,y,width,size,color,max,font='Georgia'){if(!value)return y;let rows;do{c.font=`${size}px ${font}`;rows=lines(c,value,width);if(y+(rows.length-1)*size*1.4<=max)break;size--;}while(size>=12);if(size<12)throw Error('Ces mots ne tiennent pas dans cette composition. Réduisez les sauts de ligne ou choisissez une autre carte ; aucun mot n’a été supprimé.');c.fillStyle=color;for(const row of rows){c.fillText(row,x,y);y+=size*1.4;}return y;}
 function foil(c,x,y,w){const g=c.createLinearGradient(x,y,x+w,y+60);['#846032','#cba56b','#f5e2b5','#b58d52','#ead3a0','#92703d'].forEach((v,i)=>g.addColorStop(i/5,v));return g;}
 function paper(c,w,h,color='#f5edda'){c.fillStyle=color;c.fillRect(0,0,w,h);if(!grain){grain=document.createElement('canvas');grain.width=grain.height=128;const g=grain.getContext('2d'),im=g.createImageData(128,128);let seed=412;for(let i=0;i<im.data.length;i+=4){seed=seed*16807%2147483647;const v=seed%2?255:71;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=seed%28;}g.putImageData(im,0,0);}c.save();c.globalAlpha=.26;c.fillStyle=c.createPattern(grain,'repeat');c.fillRect(0,0,w,h);c.restore();}
 function wax(c,d,x,y,r=52){c.save();c.translate(x,y);c.shadowColor='#32100d88';c.shadowBlur=9;c.shadowOffsetY=5;const g=c.createRadialGradient(-r*.3,-r*.4,2,0,0,r);g.addColorStop(0,'#ba5265');g.addColorStop(.45,'#8b2942');g.addColorStop(1,'#591b31');c.fillStyle=g;c.beginPath();for(let i=0;i<=80;i++){const a=i*Math.PI/40,rr=r*(1+.035*Math.sin(i*.43)+.017*Math.cos(i*.81));c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr*.94);}c.closePath();c.fill();c.shadowBlur=0;c.shadowOffsetY=0;c.strokeStyle='#d58a8b88';c.lineWidth=1.5;c.beginPath();c.ellipse(0,0,r*.75,r*.7,0,0,Math.PI*2);c.stroke();c.fillStyle='#efc797';c.font=`${r*.55}px Georgia`;c.textAlign='center';c.fillText('V',0,r*.18);for(const [i,n] of (d.sealMarks||[0,2,4]).entries()){const a=n*Math.PI/3;c.beginPath();c.arc(Math.cos(a)*(r*.45+i*3),Math.sin(a)*(r*.4+i*3),2,0,Math.PI*2);c.fill();}c.restore();}
 function decor(c,d,x,y,k=1){if(d.decor==='seal')wax(c,d,x,y,45*k);if(d.decor==='flake')base.flake(c,x,y,52*k,'#b9a575',d.flakeVariant);if(d.decor==='ornament'){c.save();c.strokeStyle=foil(c,x-30,y-40,70);c.lineWidth=2;c.beginPath();c.moveTo(x,y-75*k);c.lineTo(x,y-35*k);c.stroke();const g=c.createRadialGradient(x-12,y-12,2,x,y,32*k);g.addColorStop(0,'#f5e4bd');g.addColorStop(.4,'#b58a46');g.addColorStop(1,'#76562c');c.fillStyle=g;c.beginPath();c.arc(x,y,31*k,0,Math.PI*2);c.fill();c.restore();}}
 function ribbon(c,d,x,y,k=1){const a={crimson:['#50172b','#a95165','#6c2037'],ivory:['#a38b65','#f6ebce','#c6b08c'],forest:['#173d30','#57816b','#224a3b'],woven:['#54172e','#b76277','#6f2542']}[d.ribbon];c.save();c.translate(x,y);c.scale(k,k);const g=c.createLinearGradient(-90,-35,90,40);a.forEach((v,i)=>g.addColorStop(i/2,v));c.fillStyle=g;c.shadowColor='#23100e55';c.shadowBlur=8;c.shadowOffsetY=5;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-20,-50,-96,-63,-75,-5);c.bezierCurveTo(-67,21,-24,20,0,0);c.bezierCurveTo(20,-50,96,-63,75,-5);c.bezierCurveTo(67,21,24,20,0,0);c.moveTo(-13,4);c.bezierCurveTo(-23,34,-43,54,-48,93);c.lineTo(-23,82);c.lineTo(-8,98);c.lineTo(10,10);c.moveTo(10,7);c.lineTo(32,81);c.lineTo(48,66);c.lineTo(69,77);c.bezierCurveTo(58,40,38,20,10,7);c.fill();c.shadowBlur=0;c.fillStyle=a[0];c.beginPath();c.ellipse(0,0,15,18,-.25,0,Math.PI*2);c.fill();if(d.ribbon==='woven'){c.strokeStyle='#d49d9a';c.lineWidth=1;for(let i=0;i<5;i++){c.beginPath();c.moveTo(-70,-9+i*3);c.lineTo(-14,6+i*2);c.stroke();}}c.restore();}
 function rule(c,x,y,w){c.fillStyle=foil(c,x,y,w);c.fillRect(x,y,w,2);}
 function label(c,value,x,y,color='#a08050',size=17){c.font=`${size}px Arial`;c.fillStyle=color;c.fillText(value,x,y);}
 function sig(c,d,x,y,w,color,font){text(c,d.signature,x,y,w,27,color,y+40,font);}
 function edging(c,d,w,h){if(!d.wrapped)return;c.save();if(d.presentation==='envelope'){c.strokeStyle='#a88c5a55';c.lineWidth=1.5;c.beginPath();c.moveTo(36,h-72);c.lineTo(w/2,h-25);c.lineTo(w-36,h-72);c.stroke();}if(d.presentation==='cloth'){c.fillStyle=d.ribbon==='forest'?'#284738':'#64243a';c.beginPath();c.moveTo(0,h-105);c.quadraticCurveTo(35,h-55,120,h);c.lineTo(0,h);c.fill();}ribbon(c,d,w-105,85,.65);c.restore();}
 async function lantern(c,d,photo,w,h,font,night,gold,ivory){const room=await image('@bench.avif'),lamp=await image('@lantern.webp');paper(c,w,h,night);c.save();c.globalAlpha=.2;cover(c,photo||room,0,0,w,h);c.restore();const shade=c.createLinearGradient(0,0,0,h);shade.addColorStop(0,'#0b141a22');shade.addColorStop(.7,'#0b141a66');shade.addColorStop(1,'#0b141a');c.fillStyle=shade;c.fillRect(0,0,w,h);label(c,'UNE LUMIÈRE À GARDER',80,75,gold,16);const lw=d.structure==='square'?760:d.structure==='arched'?650:705,lh=d.structure==='square'?1010:1057,x=(w-lw)/2,y=100,wx=x+lw*.535,wy=y+lh*.572;
 if(d.lit){const glow=c.createRadialGradient(wx,wy,0,wx,wy,320);glow.addColorStop(0,'#ffda7a66');glow.addColorStop(1,'#ffda7a00');c.fillStyle=glow;c.fillRect(x-80,y+200,lw+160,850);}if(lamp){c.save();c.filter=d.palette==='frost'?'saturate(.25) brightness(1.08)':d.palette==='ruby'?'sepia(.12) saturate(.8)':'none';c.drawImage(lamp,x,y,lw,lh);c.restore();c.save();c.beginPath();[[.16,.138],[.43,.14],[.495,.17],[.475,.23],[.425,.31],[.395,.40],[.315,.517],[.20,.49],[.165,.43],[.14,.45],[.10,.43],[.16,.31],[.19,.26],[.15,.24],[.13,.187]].forEach(([a,b],i)=>i?c.lineTo(x+a*lw,y+b*lh):c.moveTo(x+a*lw,y+b*lh));c.closePath();c.clip();c.filter=d.ribbon==='forest'?'hue-rotate(115deg) saturate(.5)':d.ribbon==='ivory'?'grayscale(1) sepia(.4) brightness(2.5)':d.ribbon==='woven'?'contrast(1.15) saturate(.8)':'none';c.drawImage(lamp,x,y,lw,lh);c.restore();}
 if(d.lit){c.save();const flame=c.createLinearGradient(wx,wy-48,wx,wy);flame.addColorStop(0,'#fff8d800');flame.addColorStop(.25,'#fff6c9');flame.addColorStop(.75,'#fff3a8');flame.addColorStop(1,'#e9b456aa');c.fillStyle=flame;c.shadowColor='#ffd976';c.shadowBlur=9;c.beginPath();c.moveTo(wx,wy-48);c.bezierCurveTo(wx-2,wy-32,wx-12,wy-15,wx-5,wy-5);c.bezierCurveTo(wx+10,wy+1,wx+12,wy-20,wx,wy-48);c.fill();c.restore();}if(d.decor==='flake')base.flake(c,wx,wy+100,45,'#e5e3ce99',d.flakeVariant);else decor(c,d,x+lw*.76,y+lh*.69,.6);if(d.effect==='crystal'&&d.lit){c.save();c.globalAlpha=.25;for(let i=0;i<5;i++){const g=c.createLinearGradient(wx-100,wy+80+i*20,wx+150,wy+160+i*20);g.addColorStop(0,'#a2b9d500');g.addColorStop(.5,'#e7e8c0');g.addColorStop(1,'#dfbeb500');c.fillStyle=g;c.fillRect(wx-100,wy+80+i*20,250,3);}c.restore();}rule(c,90,1165,1020);text(c,d.title,90,1230,1020,55,ivory,1320,font);text(c,d.wish||d.message,90,1330,1020,29,ivory,1410,font);sig(c,d,90,1440,1020,gold,font);if(d.recipient)text(c,'Pour '+d.recipient,80,115,1000,23,ivory,155,font);}
 function star(c,x,y,r,color){c.save();c.translate(x,y);c.fillStyle=color;c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.43:r;c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);}c.closePath();c.fill();c.restore();}
 function framed(c,d,w,h,night,gold){c.fillStyle=night;c.fillRect(0,0,w,h);c.strokeStyle=foil(c,55,55,w-110);c.lineWidth=2;c.strokeRect(55,55,w-110,h-110);label(c,'SOUVENIR DU VILLAGE · HIVER 2026',90,112,gold,17);}
 function engraveRoute(c,variant,cx) {
   const route=VillageActivities.lanternRoute(variant);
   const lanterns=route.map((turn,i)=>[cx+(i-1)*145,956+(turn-1)*30]);
   c.save();
   c.strokeStyle='#f2dbab';c.fillStyle='#f2dbab';c.lineWidth=3;
   c.beginPath();
   for(const [i,[x,y]] of lanterns.entries()) {
     if(i===0)c.moveTo(x,y);else c.lineTo(x,y);
   }
   c.stroke();
   for(const [x,y] of lanterns){c.beginPath();c.arc(x,y,7,0,Math.PI*2);c.fill();}
   c.restore();
 }
 function snowglobe(c,d,village,photo,w,h,night,gold,ivory,font){framed(c,d,w,h,night,gold);const cx=w/2,cy=535,r=365;c.save();c.shadowColor='#0008';c.shadowBlur=28;c.shadowOffsetY=18;c.beginPath();c.arc(cx,cy,r,0,Math.PI*2);c.fillStyle='#b8d7df';c.fill();c.restore();c.save();c.beginPath();c.arc(cx,cy,r-10,0,Math.PI*2);c.clip();cover(c,photo||village,cx-r+10,cy-r+10,(r-10)*2,(r-10)*2);const tint=c.createLinearGradient(0,cy-r,0,cy+r);tint.addColorStop(0,d.palette==='ruby'?'#a22e4140':'#f5f0dd26');tint.addColorStop(1,'#0d263b8a');c.fillStyle=tint;c.fillRect(cx-r,cy-r,r*2,r*2);if(d.snowfall){let seed=(d.musicVariant+1)*173;for(let i=0;i<44;i++){seed=(seed*16807)%2147483647;const x=cx-r+20+(seed/2147483647)*(r*2-40);seed=(seed*16807)%2147483647;const y=cy-r+20+(seed/2147483647)*(r*2-40);c.fillStyle=i%5?'#fff8e8cc':'#f4d58e';c.beginPath();c.arc(x,y,2+(i%3),0,Math.PI*2);c.fill();}}const shine=c.createRadialGradient(cx-r*.45,cy-r*.5,5,cx-r*.25,cy-r*.25,r);shine.addColorStop(0,'#fffdf3a0');shine.addColorStop(.38,'#fff8ea18');shine.addColorStop(1,'#f7ffff00');c.fillStyle=shine;c.fillRect(cx-r,cy-r,r*2,r*2);c.restore();c.strokeStyle='#e8dfc7';c.lineWidth=8;c.beginPath();c.arc(cx,cy,r-3,0,Math.PI*2);c.stroke();c.strokeStyle='#ffffff77';c.lineWidth=3;c.beginPath();c.ellipse(cx-r*.28,cy-r*.3,r*.13,r*.33,-.35,0,Math.PI*2);c.stroke();const plinth=c.createLinearGradient(0,850,0,1070);
 const material=d.palette==='ruby'?['#a25b5f','#3d1528']:d.palette==='frost'?['#9aafb6','#213946']:['#a98359','#472c20'];
 plinth.addColorStop(0,material[0]);plinth.addColorStop(.22,material[1]);plinth.addColorStop(.44,material[0]);plinth.addColorStop(1,material[1]);
 c.save();c.shadowColor='#000b';c.shadowBlur=24;c.shadowOffsetY=18;c.fillStyle=plinth;
 c.beginPath();c.roundRect(cx-250,850,500,220,24);c.fill();c.restore();
 c.strokeStyle=foil(c,cx-250,850,500);c.lineWidth=3;c.stroke();
 c.fillStyle='#ffebbb44';c.beginPath();c.ellipse(cx,865,230,13,0,0,Math.PI*2);c.fill();c.fillStyle=gold;c.fillRect(cx-205,872,410,5);c.fillRect(cx-205,1040,410,5);engraveRoute(c,d.routeVariant,cx);if(d.recipient)text(c,'Pour '+d.recipient,90,149,1020,22,ivory,159,font);text(c,d.title,90,1175,1020,58,ivory,1260,font);text(c,d.message,90,1280,1020,30,ivory,1330,font);sig(c,d,90,1385,1020,gold,font);}
 function surpriseBox(c,d,w,h,night,gold,ivory,font){framed(c,d,w,h,night,gold);const cx=w/2;c.save();const glow=c.createRadialGradient(cx,650,5,cx,650,440);glow.addColorStop(0,d.wrapped?'#f8d99199':'#f8d99138');glow.addColorStop(1,'#f8d99100');c.fillStyle=glow;c.fillRect(80,180,1040,850);c.restore();const tones=d.palette==='ruby'?['#94506a','#491724']:d.palette==='frost'?['#88a4ae','#2a4656']:['#9b7451','#4a291e'];
 const lacquer=c.createLinearGradient(245,710,970,1025);lacquer.addColorStop(0,tones[0]);lacquer.addColorStop(.55,tones[1]);lacquer.addColorStop(1,tones[0]);
 c.save();c.shadowColor='#090407cc';c.shadowBlur=36;c.shadowOffsetY=22;c.fillStyle=lacquer;
 c.beginPath();c.roundRect(255,680,690,360,[5,5,20,20]);c.fill();c.restore();
 c.strokeStyle='#fff3b35c';c.lineWidth=2;c.strokeRect(275,701,650,319);
 c.fillStyle=tones[1];c.beginPath();c.moveTo(255,680);c.lineTo(320,620);c.lineTo(884,620);c.lineTo(945,680);c.closePath();c.fill();c.fillStyle=foil(c,255,680,690);c.fillRect(255,680,690,14);c.fillStyle=d.ribbon==='ivory'?'#ead9bb':d.ribbon==='forest'?'#245747':'#a12e47';c.fillRect(572,685,56,355);c.fillRect(255,838,690,42);c.save();c.translate(cx,d.wrapped?510:680);if(d.wrapped)c.rotate(-.16);c.fillStyle=d.palette==='ruby'?'#9c324a':d.palette==='frost'?'#839eaa':'#9b6b3c';c.beginPath();c.moveTo(-365,0);c.lineTo(-300,-120);c.lineTo(300,-120);c.lineTo(365,0);c.closePath();c.fill();c.strokeStyle=gold;c.lineWidth=5;c.stroke();if(!d.wrapped){c.fillStyle=d.ribbon==='ivory'?'#ead9bb':d.ribbon==='forest'?'#245747':'#a12e47';c.fillRect(-28,-120,56,120);}c.restore();if(d.wrapped){c.save();c.shadowColor='#ffdf8c';c.shadowBlur=26;if(d.contents==='star')star(c,cx,495,80,'#f4d48d');else{c.fillStyle='#f6e7ca';c.beginPath();c.arc(cx,490,68,0,Math.PI*2);c.fill();c.fillStyle=night;c.font='26px Georgia';c.textAlign='center';c.fillText(d.contents==='wish'?'UN SOUHAIT':'UN PEU DE CHALEUR',cx,500);}c.restore();}else{c.save();ribbon(c,d,cx,790,.9);c.restore();}text(c,d.title,90,1165,1020,58,ivory,1260,font);text(c,d.recipient?'Pour '+d.recipient+' · '+d.message:d.message,90,1280,1020,28,ivory,1330,font);sig(c,d,90,1385,1020,gold,font);}
 function constellationGift(c,d,w,h,night,gold,ivory,font){framed(c,d,w,h,night,gold);if(d.recipient)text(c,'Pour '+d.recipient,90,149,1020,22,ivory,200,font);const source=[[12,23],[36,16],[58,29],[82,20],[22,63],[48,52],[73,68],[88,48]],ids=d.constellationPoints.length?d.constellationPoints:[0,2,5,3,6],mapped=source.map(([x,y])=>[w*.12+x/100*w*.76,h*.12+y/100*h*.53]);c.save();c.strokeStyle=d.palette==='frost'?'#bee5f2':'#e9c77d';c.lineWidth=4;c.shadowColor='#e9c77d';c.shadowBlur=12;c.beginPath();ids.forEach((id,i)=>{let [x,y]=mapped[id];if(d.composition==='crown')y-=60;if(d.composition==='river'&&ids.length>1)y+=Math.sin(i*Math.PI/(ids.length-1))*70;i?c.lineTo(x,y):c.moveTo(x,y);});c.stroke();ids.forEach((id,i)=>{let [x,y]=mapped[id];if(d.composition==='crown')y-=60;if(d.composition==='river'&&ids.length>1)y+=Math.sin(i*Math.PI/(ids.length-1))*70;star(c,x,y,20+i%2*4,i===0?'#fff7d9':gold);});c.restore();label(c,'LE CIEL QUE VOUS AVEZ RELIÉ',100,1000,gold,18);text(c,d.title,90,1120,1020,56,ivory,1200,font);text(c,d.dedication||d.message,90,1250,1020,30,ivory,1330,font);sig(c,d,90,1385,1020,gold,font);}
 function musicGift(c,d,w,h,night,gold,ivory,font){paper(c,w,h,d.palette==='ruby'?'#f3e3d5':'#f4efdf');c.fillStyle=night;c.fillRect(65,65,w-130,h-130);c.strokeStyle=foil(c,90,90,w-180);c.lineWidth=2;c.strokeRect(90,90,w-180,h-180);label(c,'SOUVENIR MUSICAL · PARTITION ORIGINALE LOCALE',130,155,gold,16);text(c,d.title,130,300,940,66,ivory,455,font);text(c,d.message,130,465,940,32,ivory,650,font);const staffTop=770,spacing=48;c.strokeStyle='#d9c89c88';c.lineWidth=2;for(let i=0;i<5;i++){c.beginPath();c.moveTo(130,staffTop+i*spacing);c.lineTo(1070,staffTop+i*spacing);c.stroke();}const notes=d.musicNotes.length?d.musicNotes:(window.VillageMemoryMusic?.score(d.musicVariant)||[60,64,67,72,69,67,64,62]);c.fillStyle=gold;c.strokeStyle=gold;notes.forEach((m,i)=>{const x=185+i*112,y=staffTop+190-((m-60)%15)*10;c.beginPath();c.ellipse(x,y,18,12,-.3,0,Math.PI*2);c.fill();c.lineWidth=4;c.beginPath();c.moveTo(x+16,y);c.lineTo(x+16,y-90);c.stroke();if(i%3===0){c.beginPath();c.ellipse(x,staffTop+spacing*5+18,10,5,0,0,Math.PI*2);c.fill();}});label(c,['DOUX','ÉTINCELANT','PARTAGÉ'][d.musicVariant],130,1080,gold,16);if(d.recipient)text(c,'Pour '+d.recipient,130,1220,940,28,ivory,1280,font);sig(c,d,130,1340,940,gold,font);}
 async function render(canvas,config,photo=null){const d=VillageGiftModel.normalize(config),[night,gold,ivory]=({warm:['#22312d','#b69256','#f7f0df'],ruby:['#592334','#c5a16b','#fbefda'],frost:['#253c4b','#94adb7','#f3f4eb']})[d.palette],font=d.font==='sans'?'Arial':'Georgia';let w=1200,h=1500;if(d.family==='card'&&d.layout==='panorama'){w=1800;h=1000;}if(d.family==='card'&&d.layout==='double'){w=1800;h=1200;}canvas.width=w;canvas.height=h;const c=canvas.getContext('2d');if(!c)throw Error('Canvas indisponible');await document.fonts.ready;const village=await image('village');if(d.family==='card'&&Object.hasOwn(VillageEditions.layouts,d.layout))return VillageEditions.render(canvas,d,photo||village,d.layout==='postcard'?await image('post'):null);paper(c,w,h,ivory);if(d.family==='snowglobe'){snowglobe(c,d,village,photo,w,h,night,gold,ivory,font);return {width:w,height:h};}if(d.family==='surprise-box'){surpriseBox(c,d,w,h,night,gold,ivory,font);return {width:w,height:h};}if(d.family==='constellation'){constellationGift(c,d,w,h,night,gold,ivory,font);return {width:w,height:h};}if(d.family==='musical-memory'){musicGift(c,d,w,h,night,gold,ivory,font);return {width:w,height:h};}if(d.family==='lantern'){await lantern(c,d,photo,w,h,font,night,gold,ivory);return {width:w,height:h};}
 if(d.family==='letter'){paper(c,w,h,d.paper==='velvet'?'#f4e5ce':d.paper==='forest'?'#e8eadb':'#f8f1df');c.strokeStyle=foil(c,45,45,w-90);c.lineWidth=2;c.strokeRect(46,46,w-92,h-92);if(d.paper==='postal'){c.strokeStyle='#8d3b4d';c.lineWidth=9;c.setLineDash([18,22]);c.strokeRect(58,58,w-116,h-116);c.setLineDash([]);}label(c,'DE L’ATELIER DU PÈRE NOËL',95,140,gold,18);rule(c,95,180,1010);text(c,d.title,95,295,1010,69,night,420,font);text(c,d.recipient?'Cher·e '+d.recipient+',':'Une pensée pour vous,',95,455,1010,35,night,535,font);const end=text(c,d.message,95,570,1010,36,night,1125,font);if(end<790){rule(c,95,end+35,88);}c.save();c.globalAlpha=.12;c.fillStyle='#bca780';c.fillRect(65,752,1070,2);c.fillRect(65,1070,1070,2);c.restore();sig(c,d,95,Math.min(1250,Math.max(765,end+95)),880,night,font);label(c,'Le Père Noël du Village',95,1365,gold,20);wax(c,d,1040,1300,62);if(photo){c.save();c.beginPath();c.arc(1005,240,65,0,Math.PI*2);c.clip();cover(c,photo,940,175,130,130);c.restore();}edging(c,d,w,h);return {width:w,height:h};}
 if(d.layout==='cinema'){cover(c,photo||village,0,0,w,990);const g=c.createLinearGradient(0,480,0,1010);g.addColorStop(0,'#0d171d00');g.addColorStop(1,night);c.fillStyle=g;c.fillRect(0,480,w,530);c.fillStyle=night;c.fillRect(0,990,w,510);label(c,'LE VILLAGE DES LUMIÈRES',75,80,'#ffedc7',17);text(c,d.title,75,820,1050,83,ivory,990,font);rule(c,75,1020,1050);text(c,d.message,75,1090,1050,34,ivory,1330,font);sig(c,d,75,1410,940,gold,font);decor(c,d,1070,1390,.75);}
 if(d.layout==='editorial'){paper(c,w,h,'#f7efdc');cover(c,photo||village,690,70,445,1320);label(c,'CORRESPONDANCES D’HIVER',70,115,gold,15);rule(c,70,150,540);text(c,d.title,70,310,540,77,night,570,font);text(c,d.message,70,750,540,35,night,1170,font);sig(c,d,70,1360,520,night,font);decor(c,d,560,1270,.7);label(c,'LE VILLAGE DES LUMIÈRES · 2026',70,1435,gold,14);}
 if(d.layout==='velvet'){paper(c,w,h,'#642336');c.strokeStyle=foil(c,40,40,w-80);c.lineWidth=2;c.strokeRect(42,42,w-84,h-84);c.save();c.beginPath();c.roundRect(100,100,1000,650,[460,460,12,12]);c.clip();cover(c,photo||village,100,100,1000,650);c.restore();rule(c,100,800,1000);text(c,d.title,100,910,1000,75,'#f8e7c6',1050,font);text(c,d.message,100,1110,1000,34,'#f9ead3',1310,font);sig(c,d,100,1410,840,'#e9ca90',font);decor(c,d,1060,1390,.7);}
 if(d.layout==='double'){paper(c,w,h,'#f6edda');cover(c,photo||village,55,55,815,1090);const g=c.createLinearGradient(0,770,0,1150);g.addColorStop(0,'#0e171d00');g.addColorStop(1,'#0e171ddd');c.fillStyle=g;c.fillRect(55,770,815,375);text(c,d.title,100,930,720,67,ivory,1080,font);c.fillStyle='#8e755c22';c.fillRect(894,30,3,h-60);label(c,'UNE LETTRE DANS LA CARTE',970,120,gold,15);rule(c,970,155,740);text(c,d.recipient?'Pour '+d.recipient:'Pour vous',970,260,730,32,night,355,font);text(c,d.message,970,430,730,38,night,900,font);sig(c,d,970,1050,700,night,font);decor(c,d,1640,1000,.8);}
 if(d.layout==='panorama'){cover(c,photo||village,0,0,w,h);const g=c.createLinearGradient(0,0,1180,0);g.addColorStop(0,'#0b1924f5');g.addColorStop(.62,'#0b1924dd');g.addColorStop(1,'#0b192400');c.fillStyle=g;c.fillRect(0,0,w,h);label(c,'LA NUIT DES FENÊTRES VIVANTES',80,100,'#e6c79d',17);text(c,d.title,80,245,880,83,ivory,430,font);rule(c,80,490,800);text(c,d.message,80,565,800,33,ivory,810,font);sig(c,d,80,925,950,'#e6c79d',font);decor(c,d,1630,835,.85);}
 if(d.layout==='souvenir'){paper(c,w,h,'#eae1cc');const post=await image('post'),work=await image('workshop');c.save();c.shadowColor='#3a2b1b44';c.shadowBlur=18;c.shadowOffsetY=8;c.fillStyle='#fff8e8';c.fillRect(55,150,1090,545);c.restore();cover(c,photo||village,80,175,1040,450);label(c,'01 · UNE NUIT QUI RESTE',80,100,night,17);cover(c,post,80,740,340,200);cover(c,work,450,740,340,200);label(c,'MIRA',80,970,gold,13);label(c,'ÉLOI',450,970,gold,13);decor(c,d,990,830,1.05);text(c,d.title,90,1070,1020,59,night,1170,font);text(c,d.message,80,1220,1040,31,night,1370,font);sig(c,d,90,1455,1020,night,font);}
 if(d.recipient&&d.layout!=='double'){const y={cinema:125,editorial:650,velvet:80,panorama:150,souvenir:1000}[d.layout];text(c,'Pour '+d.recipient,75,y,d.layout==='editorial'?540:w-200,21,['editorial','souvenir'].includes(d.layout)?night:ivory,y+40,font);}edging(c,d,w,h);return {width:w,height:h};
 }
 return {render,image,paper,wax,ribbon,text,foil};
})();
;
/* Source: memory-music.js */
(function(root){'use strict';
const scoreSets=[
 [60,64,67,72,69,67,64,62],
 [62,65,69,74,72,69,65,64],
 [55,60,64,71,69,64,60,59]
];
function score(variant=0){return scoreSets[((variant%3)+3)%3].slice();}
function bytes(notes,options={}){
 const rate=Number.isInteger(options.sampleRate)?Math.max(8000,Math.min(48000,options.sampleRate)):22050,step=.66,noteDuration=.52,channels=2,frames=Math.ceil(notes.length*step*rate),dataSize=frames*channels*2,out=new ArrayBuffer(44+dataSize),view=new DataView(out);
 const put=(offset,text)=>{for(let i=0;i<text.length;i++)view.setUint8(offset+i,text.charCodeAt(i));};put(0,'RIFF');view.setUint32(4,36+dataSize,true);put(8,'WAVE');put(12,'fmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,channels,true);view.setUint32(24,rate,true);view.setUint32(28,rate*channels*2,true);view.setUint16(32,channels*2,true);view.setUint16(34,16,true);put(36,'data');view.setUint32(40,dataSize,true);
 const hz=m=>440*Math.pow(2,(m-69)/12);
 for(let frame=0;frame<frames;frame++){const t=frame/rate,index=Math.floor(t/step),local=t-index*step,note=notes[index],active=Number.isInteger(note)&&local<noteDuration;let sample=0;if(active){const attack=Math.min(1,local/.045),release=Math.min(1,(noteDuration-local)/.15),env=attack*release,phase=2*Math.PI*hz(note)*local,bed=2*Math.PI*hz(note-12)*local;sample=(Math.sin(phase)+.25*Math.sin(phase*2)+.08*Math.sin(phase*3))*.17*env+Math.sin(bed)*.025*env;sample*=1+0.025*Math.sin(2*Math.PI*4*local);}
  const pan=Math.sin((index+.5)/Math.max(1,notes.length)*Math.PI)*.12,l=Math.max(-.95,Math.min(.95,sample*(1-pan))),r=Math.max(-.95,Math.min(.95,sample*(1+pan))),offset=44+frame*4;view.setInt16(offset,Math.round(l*32767),true);view.setInt16(offset+2,Math.round(r*32767),true);
 }
 return new Uint8Array(out);
}
const api={score,bytes};if(typeof module!=='undefined')module.exports=api;else root.VillageMemoryMusic=api;
})(globalThis);
;
/* Source: grand-atelier.js */
'use strict';
window.GrandAtelier=(()=>{
 const M=VillageGiftModel,R=VillageGiftRenderer,dialog=document.createElement('dialog');dialog.id='grand-atelier';dialog.className='atelier-dialog';dialog.setAttribute('aria-labelledby','atelier-title');document.body.append(dialog);
 function seed(){const route=state.adventure.activities['lantern-path'],constellation=state.adventure.activities.constellation,intention={comfort:0,wonder:1,sharing:2}[state.choices.intention]||0,musicVariant=(intention+(state.choices.winterMethod==='sparkling'?1:0)+(constellation.complete?constellation.awardedVariant:route.awardedVariant))%3,points=VillageActivities.constellationSequence(constellation.complete?constellation.awardedVariant:route.awardedVariant);return M.normalize({wish:state.choices.wishText,dedication:state.choices.wishText,ribbon:state.recovery.gift.ribbon,palette:state.choices.winterMethod==='sparkling'?'frost':'warm',sealMarks:state.recovery.seal,flakeVariant:state.adventure.activities.flake.awardedVariant,constellationPoints:points,routeVariant:route.awardedVariant,musicVariant,musicNotes:VillageMemoryMusic.score(musicVariant),contents:intention===1?'star':intention===2?'warmth':'wish'});}
 let photoTicket=0,seeded=false,draft=M.normalize(),step=0,photo=null,id=null,origin=null,revision=0,savedSession=[],cleanup=()=>{};
 const priorEdits=[],nextEdits=[];let lastField=null;
 function remember(field){if(field!==lastField){priorEdits.push(structuredClone(draft));if(priorEdits.length>24)priorEdits.shift();}nextEdits.length=0;lastField=field;}
 function clearEdits(){priorEdits.length=nextEdits.length=0;lastField=null;}
 function restoreEdit(from,to){if(!from.length)return;to.push(structuredClone(draft));const expected=draft.photoExpected;draft=from.pop();draft.photoExpected=expected;show();}
 const labels=['Choisir','Matières','Vos mots','Finitions','Offrir'],layouts={cinema:'Photographie cinéma',editorial:'Ivoire et or',velvet:'Noël velours',double:'Carte double ouverte',panorama:'Panorama du Village',souvenir:'Souvenir de l’aventure',...VillageEditions.layouts};
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const q=s=>dialog.querySelector(s),rewards=()=>new Set(VillageState.rewards(state).map(r=>r.id));
 function status(s){q('#atelier-status').textContent=s;}
 function collection(){try{return M.load(localStorage);}catch{return {supported:false,items:[],reason:'Stockage indisponible'};}}
 async function paint(){const n=++revision;q('#atelier-canvas')?.setAttribute('aria-busy','true');q('#atelier-inspect')?.setAttribute('disabled','');try{const off=document.createElement('canvas');await R.render(off,draft,photo);if(n!==revision||!dialog.open)return;const c=q('#atelier-canvas');c.width=off.width;c.height=off.height;c.getContext('2d').drawImage(off,0,0);q('.atelier-preview').dataset.presentation=draft.presentation;q('.atelier-preview').dataset.family=draft.family;q('.atelier-preview').dataset.snowfall=String(draft.family==='snowglobe'&&draft.snowfall);q('.atelier-preview').dataset.effect=draft.family==='lantern'&&draft.lit?draft.effect:'none';if(['snowglobe','surprise-box'].includes(draft.family)){const stage=q('.bench-stage');try{await import('./atelier-objects.js');if(n!==revision||!dialog.open)return;await WorkshopObjects.update(stage,c,draft);}catch{/* The printed proof remains available. */}if(n!==revision||!dialog.open)return;}q('#atelier-inspect')?.removeAttribute('disabled');q('#atelier-canvas').setAttribute('aria-busy','false');q('#atelier-summary').textContent=[draft.title,draft.recipient&&'Pour '+draft.recipient,draft.family==='lantern'?(draft.wish||draft.message):draft.family==='constellation'?(draft.dedication||draft.message):draft.message,draft.signature].filter(Boolean).join('\n');}catch(e){if(n===revision)status(e.message);}}
 function select(name,label,values){return `<label>${label}<select data-gift-field="${name}">${values.map(([value,text])=>`<option value="${value}"${draft[name]===value?' selected':''}>${text}</option>`).join('')}</select></label>`;}
 function text(name,label,max,area=false){return `<label>${label}${area?`<textarea data-gift-field="${name}" maxlength="${max}" rows="5"></textarea>`:`<input data-gift-field="${name}" maxlength="${max}">`}</label>`;}
 function show(){lastField=null;photoTicket++;cleanup();cleanup=()=>{};dialog.innerHTML=`<header class="atelier-toolbar"><button id="atelier-home">← La place</button><span>LE GRAND ATELIER · AUPRÈS DU FEU</span><button id="atelier-close" aria-label="Fermer l’atelier">×</button></header><div class="atelier-workbench"><picture class="atelier-room"><source media="(max-width:900px)" srcset="v2-integrated/assets/atelier-vivant/portrait.avif"><img src="v2-integrated/assets/atelier-vivant/${step===0?'room':'bench'}.avif" alt="Le Père Noël derrière l’établi de sa pièce de confection"></picture><section class="atelier-preview" aria-label="Votre création sur l’établi"><canvas id="atelier-canvas" role="img" aria-label="Aperçu de la création ; transcription textuelle disponible"></canvas><details><summary>Lire le contenu de la création</summary><p id="atelier-summary"></p></details></section><aside class="atelier-companion">${window.WorkshopScene?'':`<img src="v2-integrated/assets/santa-mobile.avif" alt="Le Père Noël du Village, votre compagnon de confection">`}<p id="atelier-guidance"></p></aside><section class="atelier-controls"><span class="mission-eyebrow">CONFECTIONNER À VOTRE FAÇON</span><h1 id="atelier-title" tabindex="-1">${labels[step]} une lumière.</h1><nav aria-label="Étapes de confection">${labels.map((s,i)=>`<button data-step="${i}"${i===step?' aria-current="step"':''}>${i+1} · ${s}</button>`).join('')}</nav><div id="atelier-options"></div><p id="atelier-status" role="status"></p><div class="atelier-actions"><button id="atelier-undo" aria-label="Annuler la dernière édition">Annuler</button><button id="atelier-redo" aria-label="Rétablir la dernière édition">Rétablir</button><button id="atelier-prev" ${step===0?'disabled':''}>Retour</button><button id="atelier-next">${step===4?'Revenir à l’établi':'Poursuivre →'}</button></div><details><summary>Mes créations et le Studio des souhaits</summary><p>Les sauvegardes sont volontaires et conservent les paramètres et textes, sans photo. Une photo reste dans cette session et dans votre PNG téléchargé.</p><button id="atelier-save">Conserver cette création sur cet appareil</button><button id="atelier-new">Confectionner un autre cadeau</button><div id="atelier-saved"></div><button id="atelier-gallery">Voir la galerie des souvenirs</button><button id="atelier-legacy">Écrire une carte au Studio des souhaits</button></details></section></div>`;
 const guidance=['Une carte, une lettre ou une lanterne : les trois peuvent être confectionnées avec les matières de base.','Votre carnet apporte des matières supplémentaires. Choisissez celles qui racontent votre geste.','Vos mots restent les vôtres. Rien n’est envoyé à un fournisseur.','Un ruban, un cachet, une lumière : les petits détails changent le cadeau.','Il est prêt à être offert. Le téléchargement et le partage restent vos choix.'];q('#atelier-guidance').textContent=guidance[step];
 const box=q('#atelier-options'),got=rewards();
 if(step===0){box.innerHTML='<div class="gift-families">'+[['card','Cartes et cartes-photo','Neuf compositions, vos textes et votre photo'],['letter','Lettre scellée','Papier, mots, signature narrative et cachet'],['lantern','Lanterne des souhaits','Structure, verre, ruban et lumière'],['snowglobe','Boule à neige','Le Village dans une sphère de verre; neige au choix'],['surprise-box','Coffret-surprise','Contenu, destinataire, message et ouverture'],['constellation','Constellation personnelle','La figure reliée pendant le jeu, recolorée et dédiée'],['musical-memory','Souvenir musical','Une mélodie locale originale, écoutable et exportable en WAV']].map(([v,t,s])=>`<button data-family="${v}" aria-pressed="${draft.family===v}"${v==='constellation'&&!state.adventure.activities.constellation.complete?' disabled':''}><strong>${t}</strong><span>${v==='constellation'&&!state.adventure.activities.constellation.complete?'Reliez d’abord les étoiles au Pont des Souhaits.':s}</span></button>`).join('')+'</div>';box.querySelectorAll('[data-family]').forEach(b=>b.onclick=()=>{clearEdits();draft.family=b.dataset.family;draft.wrapped=false;if(draft.family==='constellation')draft.constellationPoints=VillageActivities.constellationSequence(state.adventure.activities.constellation.awardedVariant).slice();show();});}
 if(step===1){if(draft.family==='card')box.innerHTML=select('layout','Composition',Object.entries(layouts));if(draft.family==='letter')box.innerHTML=select('paper','Papier',[['ivory','Ivoire texturé'],['velvet','Bordure velours rouge'],['forest','Papier sauge'],...(got.has('paper')?[['postal','Papier postal de Mira']]:[])]);if(draft.family==='lantern')box.innerHTML=select('structure','Structure',[['classic','Laiton classique'],['arched','Silhouette haute'],['square','Verrière large']]);if(draft.family==='surprise-box')box.innerHTML=select('contents','Surprise à révéler',[['star','Une étoile des possibles'],['wish','Un souhait plié'],['warmth','Une lumière à partager']]);if(draft.family==='constellation')box.innerHTML=select('composition','Composition céleste',[['arc','Arc des fenêtres'],['crown','Couronne d’hiver'],['river','Rivière d’étoiles']]);if(draft.family==='musical-memory'){box.innerHTML=select('musicVariant','Couleur musicale',[[0,'Douce'],[1,'Étincelante'],[2,'Partagée']]);box.innerHTML+='<p class="music-score-label">Les notes suivent votre intention, votre choix d’hiver et la constellation trouvée.</p>';}if(draft.family==='snowglobe')box.innerHTML=`<button id="globe-snow" aria-pressed="${draft.snowfall}">${draft.snowfall?'Mettre la neige au repos':'Faire tomber la neige'}</button>`;box.innerHTML+=select('palette','Nuance',[['warm','Ambre et ivoire'],['ruby','Rouge velours'],['frost','Givre et argent']]);if(q('#globe-snow'))q('#globe-snow').onclick=()=>{draft.snowfall=!draft.snowfall;show();};}
 if(step===2){const field=draft.family==='lantern'?'wish':draft.family==='constellation'?'dedication':'message',fieldLabel=draft.family==='lantern'?'Le souhait à glisser dans la lanterne':draft.family==='constellation'?'Dédicace de la constellation':'Votre message',limit=field==='wish'||field==='dedication'?160:600;box.innerHTML=text('recipient','Destinataire, facultatif',80)+text('title','Titre',80)+(draft.family==='card'&&Object.hasOwn(VillageEditions.layouts,draft.layout)?text('salutation','Salutation',80):'')+text(field,fieldLabel,limit,true)+(draft.family==='constellation'?'<p>Cette dédicace accompagne la constellation réellement reliée pendant le jeu.</p>':'')+text('signature','Signature',80)+(['card','letter','lantern','snowglobe'].includes(draft.family)?`<label class="atelier-photo">Photo personnelle locale, facultative<input id="atelier-photo" type="file" accept="image/png,image/jpeg,image/webp"></label><button id="atelier-photo-remove">Retirer la photo de cette création</button>`:'')+(got.has('secret')?'<button id="atelier-secret">Ajouter la formule découverte à mes mots</button>':'');if(q('#atelier-photo'))q('#atelier-photo').onchange=async e=>{const ticket=++photoTicket,f=e.target.files?.[0];e.target.value="";if(!f)return;try{if(f.size>8*1024*1024)throw Error("Maximum de 8 Mo.");const bytes=new Uint8Array(await f.arrayBuffer());StudioModel.validatePhoto(bytes);const next=await createImageBitmap(f);if(ticket!==photoTicket||!dialog.open){next.close();return;}photo?.close?.();photo=next;draft.photoExpected=true;paint();status('Photo locale en mémoire ; elle ne sera pas enregistrée dans la collection.');}catch(e){if(ticket===photoTicket&&dialog.open)status(e.message);}};if(q('#atelier-photo-remove'))q('#atelier-photo-remove').onclick=()=>{photoTicket++;photo?.close?.();photo=null;draft.photoExpected=false;paint();};if(q('#atelier-secret'))q('#atelier-secret').onclick=()=>{const phrase=['Que les fenêtres gardent une place pour nos retrouvailles cet hiver.','Une lumière traverse la neige et retrouve les mains qui la partagent.','Sous le papier veille un souhait pour les jours à inventer ensemble.'][state.adventure.activities.ink.awardedVariant];if((draft[field]+'\n'+phrase).length>limit){status('La formule dépasserait la limite. Vos mots sont conservés.');return;}draft[field]+='\n'+phrase;show();};}
 if(step===3){box.innerHTML=select('ribbon','Ruban',[['crimson','Velours rouge'],['ivory','Ivoire'],['forest','Sapin'],...(got.has('ribbon')?[['woven','Velours gaufré d’Alba']]:[])])+select('font','Typographie',[['serif','Éditoriale'],['sans','Contemporaine']])+select('decor','Décoration',[['none','Sans décoration'],...(got.has('seal')?[['seal','Cachet personnel de Mira']]:[]),...(got.has('flake')?[['flake','Flocon gagné chez Éloi']]:[]),...(got.has('ornament')?[['ornament','Objet retrouvé chez Alba']]:[])])+select('presentation','Présentation',[['box','Coffret'],['envelope','Enveloppe'],['cloth','Étoffe']]);if(draft.family==='lantern')box.innerHTML+=select('effect','Lumière',[['candle','Flamme calme'],['breathe','Respiration douce'],...(got.has('crystal')?[['crystal','Reflets du cristal']]:[])])+`<button id="atelier-light" aria-pressed="${draft.lit}">${draft.lit?'Éteindre':'Allumer'} la lanterne</button>`;if(draft.family==='snowglobe')box.innerHTML+='<p>La neige choisie dans les matières s’anime dans l’aperçu; le PNG en conserve une image fixe.</p>';if(draft.family==='musical-memory')box.innerHTML+='<section class="music-memory-controls"><p>Partition originale synthétisée sur cet appareil. Aucun son ne démarre avant votre action.</p><audio id="gift-audio" controls preload="none" aria-label="Écouter le souvenir musical"></audio><button id="gift-play">Écouter la mélodie</button><label>Volume<input id="gift-volume" type="range" min="0" max="1" step="0.05" value="0.65"></label><button id="gift-wav">Télécharger la mélodie WAV</button><p id="gift-audio-status" role="status">Lecture arrêtée.</p></section>';if(q('#atelier-light'))q('#atelier-light').onclick=()=>{draft.lit=!draft.lit;show();};if(draft.family==='musical-memory'){const notes=draft.musicNotes.length?draft.musicNotes:VillageMemoryMusic.score(draft.musicVariant),wav=VillageMemoryMusic.bytes(notes),url=URL.createObjectURL(new Blob([wav],{type:'audio/wav'})),audio=q('#gift-audio');audio.src=url;audio.volume=draft.musicVolume; q('#gift-volume').value=String(draft.musicVolume);const playButton=q('#gift-play');audio.onplay=()=>{q('#gift-audio-status').textContent='Lecture en cours.';playButton.textContent='Mettre en pause';};audio.onpause=()=>{q('#gift-audio-status').textContent='Lecture en pause.';playButton.textContent='Réécouter la mélodie';};playButton.onclick=async()=>{if(audio.paused){try{await audio.play();}catch{q('#gift-audio-status').textContent='Lecture bloquée par le navigateur; utilisez les commandes audio ou téléchargez le WAV.';}}else audio.pause();};q('#gift-volume').oninput=e=>{draft.musicVolume=Number(e.target.value);audio.volume=draft.musicVolume;};q('#gift-wav').onclick=()=>downloadWav(wav);cleanup=()=>{audio.pause();URL.revokeObjectURL(url);};}if(got.has('melody')){box.insertAdjacentHTML('beforeend','<button id="atelier-melody">Choisir la mélodie du Nord pour la remise</button>');q('#atelier-melody').onclick=()=>{draft.melody=!draft.melody;status(draft.melody?'Mélodie du Nord choisie ; elle reste silencieuse si le son est désactivé.':'Mélodie retirée.');};}}
 if(step===4){box.innerHTML=`<p>Le cadeau reste modifiable. La lettre est une création narrative du Père Noël fictif du Village.</p><button id="atelier-wrap">${draft.family==='surprise-box'?(draft.wrapped?'Refermer le coffret':'Ouvrir le coffret-surprise'):'Préparer mon souvenir'}</button><div class="atelier-delivery" ${draft.wrapped?'':'hidden'}><button id="atelier-download">Télécharger le PNG</button>${draft.family==='musical-memory'?'<button id="atelier-wav-delivery">Télécharger la mélodie WAV</button>':''}<button id="atelier-share">Partager explicitement</button><button id="atelier-print">Version imprimable PNG</button></div>`;q('#atelier-wrap').onclick=async event=>{const trigger=event.currentTarget;trigger.disabled=true;draft.wrapped=!draft.wrapped;if(draft.family==='lantern')draft.lit=true;await paint();if(!dialog.open||!trigger.isConnected)return;trigger.disabled=false;q('.atelier-preview').classList.remove('gift-reveal');void q('.atelier-preview').offsetWidth;q('.atelier-preview').classList.add('gift-reveal');q('.atelier-delivery').hidden=!draft.wrapped;if(draft.melody&&draft.wrapped)[0,2,1,3].forEach((n,i)=>setTimeout(()=>VillageAudio.note?.(n),i*300));else if(draft.wrapped)VillageAudio.effect('complete');status(draft.family==='surprise-box'?(draft.wrapped?'Le coffret s’ouvre et révèle votre choix.':'Le coffret est refermé; son contenu reste conservé.'):'Le souvenir est prêt. Choisissez votre export.');};q('#atelier-download').onclick=download;q('#atelier-print').onclick=download;q('#atelier-share').onclick=share;if(q('#atelier-wav-delivery'))q('#atelier-wav-delivery').onclick=()=>downloadWav();}
 box.querySelectorAll('[data-gift-field]').forEach(input=>{input.value=draft[input.dataset.giftField];input.onblur=()=>lastField=null;input.oninput=()=>{const key=input.dataset.giftField;remember(input);q('#atelier-undo').disabled=false;q('#atelier-redo').disabled=true;draft[key]=typeof draft[key]==='number'?Number(input.value):input.value;if(key==='musicVariant')draft.musicNotes=VillageMemoryMusic.score(draft.musicVariant);draft=M.normalize(draft);draft.wrapped=false;paint();};});
 q('#atelier-prev').onclick=()=>{step=Math.max(0,step-1);draft.wrapped=false;show();};q('#atelier-next').onclick=()=>{step=step===4?0:step+1;show();};q('nav').querySelectorAll('button').forEach(b=>b.onclick=()=>{step=Number(b.dataset.step);show();});
 q('#atelier-undo').disabled=!priorEdits.length;q('#atelier-redo').disabled=!nextEdits.length;
 q('#atelier-undo').onclick=()=>restoreEdit(priorEdits,nextEdits);q('#atelier-redo').onclick=()=>restoreEdit(nextEdits,priorEdits);
 q('#atelier-close').onclick=close;q('#atelier-home').onclick=close;q('#atelier-new').onclick=()=>{clearEdits();photo?.close?.();photo=null;draft=seed();id=null;step=0;show();};q('#atelier-save').onclick=save;q('#atelier-gallery').onclick=()=>{close();VillageAdventure.gallery()};q('#atelier-legacy').onclick=()=>{close();VillageAudio.setRoom('studio');VillageStudio.open(state);};const stored=collection();q('#atelier-saved').innerHTML=stored.items.map(item=>`<button data-saved="${esc(item.id)}">${esc(item.config.title)} · ${esc(item.config.family)}</button>`).join('')||'<p>Aucune création conservée sur cet appareil.</p>';q('#atelier-saved').querySelectorAll('[data-saved]').forEach(b=>b.onclick=()=>openSaved(b.dataset.saved));if(!stored.supported)status(stored.reason);finishTools(box);window.WorkshopScene?.dress(dialog,{step,draft});paint();q('#atelier-title').focus({preventScroll:true});}
 function finishTools(box){
  const context=()=>({family:draft.family,recipient:draft.recipient,choices:state.choices,rewards:VillageState.rewards(state),role:draft.family==='letter'?'santa':['constellation','musical-memory'].includes(draft.family)?'memory':'gift'});
  if(step===2){
   const field=box.querySelector('textarea');VillageWriting.mount(box,field,context,{place:variantOrigin,label:draft.family==='letter'?'Une idée de lettre du Père Noël':'Trouver les mots du cadeau',
    finishLabel:e=>draft.family==='card'?'Composer la carte · '+VillageEditions.layouts[e.layout]:'Choisir le ruban · '+({ivory:'ivoire',forest:'sapin',crimson:'velours rouge'}[e.ribbon]),
    finish:e=>{if(draft.family==='card')draft.layout=e.layout;draft.ribbon=e.ribbon;show();}
   });
   if(draft.family==='card'&&Object.hasOwn(VillageEditions.layouts,draft.layout)){
    const panel=document.createElement('details');panel.className='editorial-options';panel.innerHTML='<summary>Cadrer la photographie</summary><div class="crop-controls"></div>';box.append(panel);
    for(const [name,label] of [['zoom','Grossissement'],['x','Position horizontale'],['y','Position verticale']]){
     const l=document.createElement('label'),input=document.createElement('input');l.textContent=label;input.type='range';input.min=name==='zoom'?1:-1;input.max=name==='zoom'?3:1;input.step=.05;input.value=draft.crop[name];input.dataset.crop=name;
     input.oninput=()=>{draft.crop[name]=Number(input.value);draft.wrapped=false;paint()};l.append(input);panel.lastChild.append(l);
    }
   }
  }
  if(step===3){
   const button=document.createElement('button');button.textContent='Proposer un accord de finitions';button.type='button';
   button.onclick=()=>{const select=box.querySelector('[data-gift-field=ribbon]'),choice=rewards().has('ribbon')?'woven':state.choices.winterMethod==='sparkling'?'ivory':'forest';
    button.textContent='Appliquer le ruban · '+select.querySelector('option[value="'+choice+'"]').textContent;
    button.onclick=()=>{select.value=choice;select.dispatchEvent(new Event('input',{bubbles:true}));status('Ruban appliqué. Les finitions restent modifiables.');button.disabled=true};
   };box.append(button);
  }
  if(step===4){
   const panel=document.createElement('details');panel.className='editorial-options';panel.innerHTML='<summary>Message d’accompagnement</summary><label>Joindre ces mots au partage<textarea maxlength="320" rows="2"></textarea></label>';
   const field=panel.querySelector('textarea');field.value=draft.shareNote;field.oninput=()=>{draft.shareNote=field.value};box.append(panel);VillageWriting.mount(panel,field,()=>({...context(),role:'share'}),{length:'brief'});
  }
 }
 async function blob(){const c=document.createElement('canvas');await R.render(c,draft,photo);return new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('Export indisponible')),'image/png'));}
 function downloadWav(data=null){try{const bytes=data||VillageMemoryMusic.bytes(draft.musicNotes.length?draft.musicNotes:VillageMemoryMusic.score(draft.musicVariant)),url=URL.createObjectURL(new Blob([bytes],{type:'audio/wav'})),a=document.createElement('a');a.href=url;a.download=`village-souvenir-musical-${draft.musicVariant+1}.wav`;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);status('Fichier WAV original créé localement; il ne contient aucune voix ni donnée envoyée.');}catch(e){status('Export WAV indisponible dans ce navigateur. Vous pouvez conserver et exporter la partition visuelle.');}}
 async function download(){try{const b=await blob(),url=URL.createObjectURL(b),a=document.createElement('a');a.href=url;a.download=`village-${draft.family}-${draft.family==='card'?draft.layout:'souhait'}.png`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status('PNG prêt. Il contient exactement le rendu statique de l’aperçu.');}catch(e){status(e.message);}}
 async function share(){if(!navigator.share){status('Partage natif indisponible : téléchargez votre PNG. Aucun envoi automatique.');return;}try{const file=new File([await blob()],'cadeau-du-village.png',{type:'image/png'}),data={title:draft.title,text:draft.shareNote||draft.message};if(navigator.canShare?.({files:[file]}))data.files=[file];await navigator.share(data);status('Retour de l’application de partage ; aucune livraison n’est confirmée par le site.');}catch(e){status(e.name==='AbortError'?'Partage annulé. La création est conservée.':'Partage indisponible. Téléchargement toujours possible.');}}
 function save(){id||=globalThis.crypto?.randomUUID?.()||String(Date.now())+'-'+Math.random().toString(16).slice(2);const item={id,date:new Date().toISOString(),config:{...draft,photoExpected:!!photo||draft.photoExpected}};let result;try{result=M.save(localStorage,item);}catch{result={ok:false,reason:'Stockage indisponible : création en session et PNG toujours disponibles.'};}if(result.ok){savedSession=result.items;const expanded=q('.atelier-controls>details').open;show();q('.atelier-controls>details').open=expanded;status('Paramètres et textes conservés volontairement, sans photo.');}else status(result.reason);}
 let variantOrigin='atelier';
 function openSaved(key,target=2,variant=false){const item=collection().items.find(x=>x.id===key);if(!item)return;clearEdits();variantOrigin=variant?'gallery':'atelier';id=variant?null:item.id;draft=M.normalize(item.config);if(variant)draft.wrapped=false;photo?.close?.();photo=null;step=target;show();if(draft.photoExpected)status('Les paramètres sont revenus ; choisissez de nouveau la photo locale pour reproduire cette partie du cadeau.');}
 function open(trigger=document.activeElement,saved=null){if(!state.chapters.tree)return false;origin=trigger;variantOrigin='atelier';if(!seeded){draft=seed();seeded=true;}VillageAudio.setRoom('studio');const present=()=>{if(!dialog.open)dialog.showModal();if(saved)openSaved(saved.id,saved.step,saved.variant);else show()};if(dialog.open)present();else if(window.WorkshopScene)WorkshopScene.arrive(present);else present();return true;}
 function close(){photoTicket++;revision++;cleanup();cleanup=()=>{};dialog.close();VillageAudio.setRoom('village');if(origin?.isConnected)origin.focus({preventScroll:true});else document.querySelector('#hero-action').focus({preventScroll:true});}
 dialog.addEventListener('cancel',e=>{e.preventDefault();close();});return {open,close,openSaved,items:()=>collection().items,get draft(){return {...draft};}};
})();
;
/* Source: atelier-paper.js */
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
;
/* Source: atelier-editions.js */
'use strict';
window.WorkshopEditions = (() => {
  const material='v2-integrated/assets/atelier-vivant/';
  function style() {
    if(document.querySelector('#atelier-editions-style'))return;
    const link=document.createElement('link');
    link.id='atelier-editions-style';link.rel='stylesheet';link.href='v2-integrated/atelier-editions.css';
    document.head.append(link);
  }
  function stage(picture,canvas){
    const scene=document.createElement('div'), surface=document.createElement('div');
    scene.className='bench-stage';surface.className='bench-print';
    scene.append(picture,surface);surface.append(canvas);
    return scene;
  }
  const nouns={card:'La carte',letter:'La lettre scellée',lantern:'La lanterne',snowglobe:'La boule à neige','surprise-box':'Le coffret',constellation:'La carte du ciel','musical-memory':'La partition'};
  function workshop(dialog,draft){
    style();
    const preview=dialog.querySelector('.atelier-preview'), canvas=preview.querySelector('canvas');
    const picture=dialog.querySelector('.atelier-room');
    picture.querySelector('source').media='(max-width: 640px)';
    const scene=stage(picture,canvas), below=document.createElement('div'), words=dialog.querySelector('.atelier-companion');
    if(['lantern','snowglobe','surprise-box'].includes(draft.family)){
      const ticket=document.createElement('span');ticket.className='bench-ticket';
      ticket.setAttribute('aria-hidden','true');ticket.textContent=nouns[draft.family];
      scene.querySelector('.bench-print').append(ticket);
    }
    const actions=document.createElement('div');
    below.className='bench-caption';actions.className='bench-gestures';
    actions.append(preview.querySelector('.inspect-object'),preview.querySelector('details'));
    below.append(words,actions);preview.prepend(scene,below);
    const tools=preview.querySelector('.bench-tools');
    if(tools.children.length&&tools.querySelector('.material-swatch'))dialog.querySelector('#atelier-options').after(tools);
    else if(tools.children.length){
      const shortcuts=document.createElement('details');shortcuts.className='bench-shortcuts';
      shortcuts.innerHTML='<summary>Choisir une matière directement</summary>';
      dialog.querySelector('#atelier-options').append(shortcuts);shortcuts.append(tools);
    }
    else tools.remove();
    if(draft.family==='lantern'){
      const lamp=document.createElement('img');lamp.src=material+'lantern.webp';lamp.className='bench-lantern';lamp.alt='';
      lamp.onload=()=>scene.classList.add('has-lantern');
      scene.append(lamp);
    }
    dialog.querySelector('#atelier-inspect').textContent='Examiner · '+nouns[draft.family];
  }
  function studio(dialog,getDraft){
    style();
    if(dialog.querySelector('.bench-stage'))return;
    const preview=dialog.querySelector('.studio-preview'), canvas=preview.querySelector('canvas');
    const picture=document.createElement('picture');
    picture.innerHTML='<source media="(max-width:640px)" srcset="'+material+'portrait.avif"><img src="'+material+'bench.avif" alt="Le Père Noël près de la table de papeterie">';
    const scene=stage(picture,canvas);
    preview.prepend(scene);
    const layout=dialog.querySelector('.studio-layout'), editor=layout.querySelector('section[aria-label="Éditer ma carte"]');
    layout.prepend(preview.closest('.studio-preview-wrap'));
    const creative=dialog.querySelector('.creative-workshop');
    if(creative)editor.append(creative);
    const button=document.createElement('button');button.id='studio-examiner';button.textContent='Examiner la carte et sa papeterie';
    button.onclick=()=>openProof(button,canvas,dialog.querySelector('#studio-copy-text').textContent,getDraft());
    preview.after(button);
    const p=dialog.querySelector('#studio-preview-jump');
    p.onclick=()=>{button.scrollIntoView({block:'center'});button.focus({preventScroll:true})};
    if(creative){
      const suggest=document.createElement('button');suggest.textContent='Trouver une idée';
      suggest.onclick=()=>creative.querySelector('#creative-request').focus();
      p.after(suggest);
    }
  }
  let proof, origin, personal, selected, generation=0, sheet;
  function createProof(){
    proof=document.querySelector('#gift-inspect');
    proof.innerHTML='<header><button id="proof-close">← Retour</button><h2>La table de lecture</h2></header><nav aria-label="Présentation de la création"><button id="proof-object" data-view="object">Création</button><button id="proof-reading" data-view="reading">Lire les mots</button><button id="proof-stationery" data-view="stationery">Petite papeterie</button></nav><div class="proof-content"><canvas class="proof-original" role="img" aria-label="Création telle qu’elle sera exportée"></canvas><article class="proof-letter" hidden><h3>Les mots du cadeau</h3><p></p></article><section class="proof-paper" hidden><div><label for="paper-kind">Pièce à glisser dans le cadeau</label><select id="paper-kind"></select><button id="paper-download" disabled>Télécharger cette pièce en PNG</button><p role="status" id="paper-feedback"></p></div><figure></figure></section></div>';
    for(const [id,paper] of Object.entries(WorkshopPaper.editions))proof.querySelector('select').add(new Option(paper.name,id));
    proof.querySelector('#proof-close').onclick=()=>proof.close();
    proof.addEventListener('close',()=>{if(proof.open)return;generation++;sheet=null;personal=null;proof.querySelector('.proof-letter p').textContent='';proof.querySelector('figure').replaceChildren();proof.querySelector('.proof-original').width=1;if(origin?.isConnected)origin.focus({preventScroll:true});origin=null});
    proof.querySelector('nav').addEventListener('click',e=>{if(e.target.dataset.view)view(e.target.dataset.view)});
    proof.querySelector('select').onchange=renderPaper;
    proof.querySelector('#paper-download').onclick=downloadPaper;
  }
  function view(name){
    selected=name;generation++;
    for(const button of proof.querySelectorAll('[data-view]'))button.setAttribute('aria-pressed',String(button.dataset.view===name));
    proof.querySelector('.proof-original').hidden=name!=='object';
    proof.querySelector('.proof-letter').hidden=name!=='reading';
    proof.querySelector('.proof-paper').hidden=name!=='stationery';
    if(name==='stationery')renderPaper();
  }
  async function renderPaper(){
    const ticket=++generation, kind=proof.querySelector('select').value;
    const button=proof.querySelector('#paper-download'), feedback=proof.querySelector('#paper-feedback');
    sheet=null;button.disabled=true;feedback.textContent='';proof.querySelector('figure').replaceChildren();
    try{
      const canvas=await WorkshopPaper.draw(kind,personal);
      if(ticket!==generation||!proof.open)return;
      canvas.setAttribute('role','img');canvas.setAttribute('aria-label',[WorkshopPaper.editions[kind].name,personal.recipient,personal.signature].filter(Boolean).join(' · '));
      proof.querySelector('figure').replaceChildren(canvas);sheet=canvas;button.disabled=false;
    }catch{if(ticket===generation)feedback.textContent='Cette pièce est indisponible. Vous pouvez revenir à votre création.'}
  }
  function downloadPaper(){
    if(!sheet||selected!=='stationery')return;
    const kind=proof.querySelector('select').value,ticket=generation;
    sheet.toBlob(blob=>{
      if(ticket!==generation||!proof.open)return;
      const feedback=proof.querySelector('#paper-feedback');
      if(!blob){feedback.textContent='Le PNG est indisponible dans ce navigateur.';return}
      const url=URL.createObjectURL(blob), anchor=document.createElement('a');
      anchor.href=url;anchor.download='village-'+kind+'.png';anchor.click();
      setTimeout(()=>URL.revokeObjectURL(url),3000);
      feedback.textContent='Votre pièce de papeterie est prête.';
    },'image/png');
  }
  function openProof(trigger,canvas,summary,draft){
    if(!proof)createProof();
    origin=trigger;personal={recipient:draft.recipient,signature:draft.signature};
    const copy=proof.querySelector('.proof-original');copy.width=canvas.width;copy.height=canvas.height;
    copy.getContext('2d').drawImage(canvas,0,0);
    proof.querySelector('.proof-letter p').textContent=summary;
    proof.querySelector('select').value='signet';view('object');proof.showModal();
    proof.querySelector('#proof-close').focus({preventScroll:true});
  }
  return {style,workshop,studio,openProof};
})();
;
/* Source: workshop-vivant.js */
'use strict';
// Prepared photographic plans, natural occlusion; no reconstructed 3D geometry.
window.WorkshopScene=(()=>{
 const base='v2-integrated/assets/atelier-vivant/',travel=document.createElement('dialog');travel.id='workshop-passage';travel.setAttribute('aria-label','Passage vers l’atelier');document.body.append(travel);
 const inspect=document.createElement('dialog');inspect.id='gift-inspect';inspect.setAttribute('aria-label','Examiner votre création');inspect.innerHTML='<button aria-label="Fermer l’aperçu">← Revenir à l’établi</button><canvas role="img" aria-label="Votre création en grand"></canvas>';document.body.append(inspect);
 document.querySelector('#studio-dialog')?.addEventListener('close',()=>{if(!document.querySelector('#grand-atelier')?.open&&!document.querySelector('#adventure-dialog')?.open)VillageAudio.setRoom('village');});
 let navigation=0,pending=null,animations=[],lastRoom=null,lastReaction='',phase='idle';const evidence={travels:[],reactions:[],inspections:0};
 const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches||['off','reduced'].includes(document.documentElement.dataset.effects);
 function finish(){if(!pending)return;const done=pending;pending=null;navigation++;animations.forEach(a=>a.cancel());animations=[];travel.close();phase='ready';done();}
 function arrive(done){WorkshopEditions.style();if(pending)return;const ticket=++navigation;pending=done;if(calm())return finish();phase='approach';const start=performance.now();evidence.travels.push({start,kind:'timber-occlusion',duration:2500});travel.innerHTML=`<div class="passage-shot old"><picture><source media="(max-width:900px)" srcset="v2-integrated/assets/santa-mobile.avif"><img src="v2-integrated/assets/santa-desktop.avif" alt="Le Père Noël vous invite à le suivre près de l’établi"></picture><span class="passage-light" aria-hidden="true"></span></div><div class="passage-shot next"><picture><source media="(max-width:900px)" srcset="${base}portrait.avif"><img src="${base}room.avif" alt="La lumière chaude du nouvel atelier"></picture></div><div class="timber-occlusion" aria-hidden="true"></div><p>« Venez. J’ai gardé une place pour vous. »</p><div class="passage-actions"><button id="passage-back">← Retour à la Maison</button><button id="passage-skip">Passer l’approche</button></div>`;travel.showModal();travel.querySelector('#passage-skip').onclick=finish;travel.querySelector('#passage-back').onclick=()=>{pending=null;navigation++;animations.forEach(a=>a.cancel());travel.close();phase='idle';VillageAdventure.meetSanta();};travel.querySelector('#passage-skip').focus({preventScroll:true});VillageAudio.effect('door');
 const old=travel.querySelector('.old'),next=travel.querySelector('.next'),beam=travel.querySelector('.timber-occlusion');animations.push(travel.querySelector('.passage-light').animate([{opacity:0},{opacity:1}],{duration:900,fill:'forwards',easing:'cubic-bezier(.22,1,.36,1)'}));animations.push(old.animate([{transform:'scale(1)'},{transform:'scale(1.035) translateX(-1%)'}],{duration:1150,fill:'forwards',easing:'cubic-bezier(.22,1,.36,1)'}));
 const cover=beam.animate([{transform:'translateX(110%)'},{transform:'translateX(0%)'}],{duration:1050,fill:'forwards',easing:'cubic-bezier(.22,1,.36,1)'});animations.push(cover);
 cover.finished.then(async()=>{
  if(!pending||ticket!==navigation)return;phase='covered';
  await Promise.all([new Promise(r=>setTimeout(r,300)),Promise.race([next.querySelector('img').decode().catch(()=>{}),new Promise(r=>setTimeout(r,1500))])]);
  if(!pending||ticket!==navigation)return;phase='occluded';const record=evidence.travels.at(-1);record.coverAtSwitch=beam.getBoundingClientRect().toJSON();record.switched=performance.now();old.style.visibility='hidden';next.style.visibility='visible';VillageAudio.effect('snowstep');animations.push(next.animate([{transform:'scale(1.025)'},{transform:'scale(1)'}],{duration:1500,fill:'forwards',easing:'cubic-bezier(.22,1,.36,1)'}));
  const reveal=beam.animate([{transform:'translateX(0%)'},{transform:'translateX(-110%)'}],{duration:1150,fill:'forwards',easing:'cubic-bezier(.22,1,.36,1)'});animations.push(reveal);reveal.finished.then(()=>{if(!pending||ticket!==navigation)return;record.completed=performance.now();finish();}).catch(()=>{});
 }).catch(()=>{});

 }
 travel.addEventListener('cancel',e=>{e.preventDefault();finish();});
 function react(dialog,step,draft,event='step'){const text=VillageStory.workshopReaction(step,draft,event);const p=dialog.querySelector('#atelier-guidance');if(p)p.textContent=text;if(text!==lastReaction){lastReaction=text;evidence.reactions.push({step,family:draft.family,event,text});dialog.querySelector('.atelier-companion')?.setAttribute('data-reaction',event);}}
 function inspectGift(dialog){WorkshopEditions.openProof(dialog.querySelector('#atelier-inspect'),dialog.querySelector('#atelier-canvas'),dialog.querySelector('#atelier-summary').textContent,GrandAtelier.draft);evidence.inspections++;}
 function dress(dialog,{step,draft}){dialog.classList.add('atelier-vivant');dialog.dataset.workshopStep=step;dialog.dataset.workshopFamily=draft.family;lastRoom=step===0?'room':'bench';
 dialog.querySelector('.atelier-companion img')?.remove();const heading=dialog.querySelector('#atelier-title');heading.textContent=['Une attention à offrir.','La matière donne le ton.','Vos mots, votre lumière.','Le geste qui vous ressemble.','Un cadeau attend vos mains.'][step];react(dialog,step,draft);
 const toolbar=dialog.querySelector('.atelier-toolbar');const back=document.createElement('button');back.id='atelier-house';back.textContent='La Maison du Père Noël';back.onclick=()=>{GrandAtelier.close();VillageAdventure.meetSanta();};toolbar.insertBefore(back,toolbar.children[1]);
 const preview=dialog.querySelector('.atelier-preview'),button=document.createElement('button');button.id='atelier-inspect';button.disabled=true;button.className='inspect-object';button.textContent='Examiner la création';button.onclick=()=>inspectGift(dialog);preview.append(button);
 const tools=document.createElement('div');tools.className='bench-tools';tools.setAttribute('aria-label','Gestes de confection');
 if(step===0){for(const [family,label] of [['card','La papeterie'],['letter','Les enveloppes'],['lantern','Les lanternes']]){const b=document.createElement('button');b.dataset.benchFamily=family;b.textContent=label;b.onclick=()=>{dialog.querySelector(`[data-family="${family}"]`)?.click();dialog.querySelector('[data-step="1"]')?.click();VillageAudio.effect('paper');};tools.append(b);}}
 if(step===1||step===3){const field=step===1?'palette':'ribbon',select=dialog.querySelector(`[data-gift-field="${field}"]`);if(select)for(const option of select.options){const b=document.createElement('button');b.className='material-swatch';b.dataset.material=option.value;b.setAttribute('aria-label',option.textContent);b.setAttribute('aria-pressed',String(select.value===option.value));b.title=option.textContent;b.onclick=()=>{select.value=option.value;select.dispatchEvent(new Event('input',{bubbles:true}));tools.querySelectorAll('button').forEach(n=>n.setAttribute('aria-pressed',String(n===b)));react(dialog,step,GrandAtelier.draft,'material');VillageAudio.effect('ribbon');};tools.append(b);}}
 preview.append(tools);WorkshopEditions.workshop(dialog,draft);dialog.querySelectorAll('[data-gift-field]').forEach(el=>el.addEventListener('input',()=>{react(dialog,step,GrandAtelier.draft,step===2?'personalization':'material');}));dialog.querySelector('#atelier-light')?.addEventListener('click',()=>VillageAudio.effect('lantern'));dialog.querySelector('#atelier-wrap')?.addEventListener('click',()=>{react(dialog,step,GrandAtelier.draft,'remise');VillageAudio.effect(draft.family==='letter'?'seal':'wrap');setTimeout(()=>{if(dialog.open)VillageAudio.effect('remise');},900);});
 }
 return {arrive,dress,react,finish,evidence,get phase(){return phase;},get room(){return lastRoom;}};
})();
;
/* Source: streets.js */
'use strict';

// The activity IDs belong to the saved game. Street names are presentation only.
window.VillageStreets = (() => {
  const media = 'v2-integrated/assets/streets/';
  const locations = {
    place: {
      title: 'La Place des Lumières', bank: 'Au pied du grand sapin',
      alt: 'La Place enneigée, le grand sapin et le pont qui franchit le ruisseau.',
      intro: 'Trois chemins s’ouvrent entre les maisons. Lequel suivrez-vous ce soir ?'
    },
    ruelle: {
      title: 'Ruelle des Lanternes', bank: 'Du côté de la Poste', game: 'lantern-path',
      alt: 'Des lanternes suspendues éclairent une ruelle enneigée entre les vitrines.',
      intro: 'Une enfilade de fanaux s’allume entre les maisons. Retrouvez les trois balises qui dessineront le chemin de votre boule à neige.'
    },
    pont: {
      title: 'Pont des Souhaits', bank: 'Sur la rive sud', game: 'constellation',
      alt: 'Les parapets enneigés encadrent la vue sur les fenêtres et le sapin de la Place.',
      intro: 'Depuis les parapets, Éloi vous invite à lire le ciel. Reliez cinq étoiles pour emporter leur dessin à l’atelier.'
    },
    passage: {
      title: 'Passage des Échoppes', bank: 'Sous les enseignes', game: 'collective',
      alt: 'Entre les échoppes de bois, les guirlandes suivent le passage jusqu’aux maisons.',
      intro: 'Les vitrines attendent le signal de la Place. Accordez les trois relais pour que les quatre quartiers s’éclairent ensemble.'
    }
  };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let still = false;
  const withoutMotion = () => still || reduced.matches || document.documentElement.dataset.effects === 'off'
    || document.documentElement.dataset.effects === 'reduced';
  const locationFor = game => Object.keys(locations).find(key => locations[key].game === game);
  function picture(key) {
    return `<picture class="street-photo"><source media="(max-width:680px)" srcset="${media}${key}-mobile.webp"><img src="${media}${key}-wide.webp" width="1600" height="900" alt="${locations[key].alt}"></picture>`;
  }
  function movement() {
    return '<label class="street-motion"><input type="checkbox" id="street-still"> Sans mouvement</label>';
  }
  function bindMovement(host, onChange) {
    const field = host.querySelector('#street-still');
    if (!field) return () => {};
    function sync() {
      field.checked = withoutMotion();
      field.disabled = reduced.matches || ['off', 'reduced'].includes(document.documentElement.dataset.effects);
      host.dataset.still = String(field.checked);
      if (field.checked) onChange?.();
    }
    field.onchange = () => { still = field.checked; sync(); };
    reduced.addEventListener('change', sync);
    sync();
    return () => reduced.removeEventListener('change', sync);
  }
  function landing(key, complete) {
    if (key === 'place') {
      return `<p>${locations.place.intro}</p><nav class="street-index" aria-label="Les rues de la Place">${Object.entries(locations).filter(([,s]) => s.game).map(([id,s]) =>
        `<button data-street="${id}"><span>${s.title}</span><small>${VillageActivities.get(s.game).title}</small><b aria-hidden="true"></b></button>`).join('')}</nav>${movement()}`;
    }
    const street = locations[key], game = VillageActivities.get(street.game);
    return `<p>${street.intro}</p><div class="street-actions"><button class="street-primary" data-activity="${game.id}">${game.title} <span aria-hidden="true">→</span></button>
      ${key === 'pont' ? '<button data-cross="pont">Retraverser le pont</button>' : ''}</div>
      ${complete ? '<p class="street-earned">Découverte inscrite au Carnet</p>' : ''}${key === 'pont' ? movement() : ''}`;
  }
  return {locations, media, locationFor, picture, landing, movement, bindMovement, withoutMotion};
})();
;
/* Source: bridge.js */
'use strict';

// Playback and reverse-frame mapping adapted from the accepted B.1 travelling.
window.VillageBridge = function (host, from, arrive) {
  const screen = host.querySelector('.street-screen');
  const progress = host.querySelector('progress');
  const title = host.querySelector('#adventure-title');
  const bank = host.querySelector('.street-bank');
  const skip = host.querySelector('#bridge-skip');
  const turn = host.querySelector('#bridge-turn');
  const narrow = matchMedia('(max-width:680px)');
  const frameInterval = 1 / 18;
  let journey = null;

  function dispose(video) {
    video.pause();
    video.removeAttribute('src');
    video.load();
    video.remove();
  }

  function clearTrip(keepLastFrame = false) {
    if (journey) {
      journey.events.abort();
      window.clearInterval(journey.watchdog);
      if (journey.frameCallback != null) journey.video.cancelVideoFrameCallback(journey.frameCallback);
      journey = null;
    }
    for (const video of [...screen.children]) {
      if (keepLastFrame && video.classList.contains('present')) {
        video.pause();
        video.removeAttribute('id');
      } else {
        dispose(video);
      }
    }
  }

  function endTrip(trip, failure = false) {
    if (journey !== trip) return;
    arrive(trip.to, failure, trip.from);
  }

  function mediaFraction(trip) {
    if (!Number.isFinite(trip.video.duration) || !trip.revealed) return trip.startFraction;
    const time = trip.lastFrameTime ?? trip.video.currentTime;
    const lastFrame = Math.max(frameInterval, trip.video.duration - frameInterval);
    return Math.min(1, Math.max(0, time / lastFrame));
  }

  function describeFrame(trip, time) {
    const outwardTime = trip.to === 'pont' ? time : Math.max(0, trip.video.duration - frameInterval - time);
    const phase = outwardTime < 32 * frameInterval ? 'place' : outwardTime < 85 * frameInterval ? 'deck' : 'bank';
    if (trip.phase !== phase) {
      trip.phase = phase;
      bank.textContent = { place: 'Près de la Place', deck: 'Sur le tablier', bank: 'Rive sud' }[phase];
    }
    progress.value = mediaFraction(trip);
  }

  function showFrame(trip, time) {
    if (journey !== trip || !trip.positioned || trip.video.seeking) return;
    if (!trip.revealed) {
      trip.revealed = true;
      trip.video.classList.add('present');
      for (const old of [...screen.children]) {
        if (old !== trip.video) dispose(old);
      }
    }
    trip.lastFrameTime = time;
    describeFrame(trip, time);
  }

  function play(trip) {
    if (journey !== trip || !trip.positioned || document.hidden) return;
    trip.video.play().catch(error => {
      if (journey === trip && !document.hidden && error.name !== 'AbortError') endTrip(trip, true);
    });
  }

  function beginTrip(from, to, startFraction = 0) {
    const turning = Boolean(journey);
    const keepFocus = turning && document.activeElement === turn;
    clearTrip(turning);
    const direction = to === 'pont' ? 'aller' : 'retour';
    host.dataset.crossing = direction;
    bank.textContent = 'En chemin';
    title.textContent = direction === 'aller' ? 'Vers le pont' : 'Vers la Place';
    progress.value = startFraction;
    progress.hidden = false;
    if (!keepFocus) skip.focus({ preventScroll: true });

    const video = document.createElement('video');
    video.id = 'journey';
    video.preload = 'auto';
    video.playsInline = true;
    video.muted = true;
    video.defaultMuted = true;
    video.disablePictureInPicture = true;
    screen.append(video);
    const events = new AbortController();
    const trip = {
      from, to, video, events, startFraction, positioned: startFraction === 0, revealed: false,
      lastAlive: performance.now(), sampledTime: -1, phase: null, frameCallback: null,
      destinationPhoto: new Image(),
    };
    journey = trip;
    const on = (type, fn) => video.addEventListener(type, fn, { signal: events.signal });
    on('error', () => endTrip(trip, true));
    on('ended', () => endTrip(trip));
    on('loadedmetadata', () => {
      if (journey !== trip) return;
      if (!Number.isFinite(video.duration) || video.duration <= 0) return endTrip(trip, true);
      if (startFraction > 0) {
        video.currentTime = startFraction * Math.max(0, video.duration - frameInterval);
      } else {
        play(trip);
      }
    });
    on('seeked', () => {
      trip.positioned = true;
      play(trip);
    });
    if ('requestVideoFrameCallback' in video) {
      const frame = (_now, metadata) => {
        if (journey !== trip) return;
        showFrame(trip, metadata.mediaTime);
        trip.frameCallback = video.requestVideoFrameCallback(frame);
      };
      trip.frameCallback = video.requestVideoFrameCallback(frame);
    } else {
      on('playing', () => showFrame(trip, video.currentTime));
      on('timeupdate', () => showFrame(trip, video.currentTime));
    }
    trip.watchdog = window.setInterval(() => {
      if (document.hidden) return;
      if (Math.abs(video.currentTime - trip.sampledTime) > .012) {
        trip.sampledTime = video.currentTime;
        trip.lastAlive = performance.now();
      } else if (performance.now() - trip.lastAlive > (trip.revealed ? 4500 : 6500)) {
        endTrip(trip, true);
      }
    }, 400);
    const size = narrow.matches ? 'mobile' : 'wide';
    video.src = VillageStreets.media + direction + '-' + size + '.mp4';
    trip.destinationPhoto.src = VillageStreets.media + to + '-' + size + '.webp';
    play(trip);
  }

  skip.onclick = () => { if (journey) endTrip(journey); };
  turn.onclick = () => {
    if (journey) beginTrip(journey.to, journey.from, 1 - mediaFraction(journey));
  };
  const cancel = event => {
    if (!journey) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    arrive(journey.from);
  };
  function visibility() {
    if (!journey) return;
    journey.lastAlive = performance.now();
    if (document.hidden) journey.video.pause();
    else play(journey);
  }
  host.addEventListener('cancel', cancel, true);
  document.addEventListener('visibilitychange', visibility);
  beginTrip(from, from === 'place' ? 'pont' : 'place');
  const unbind = VillageStreets.bindMovement(host, () => { if (journey) endTrip(journey); });
  return () => {
    unbind();
    clearTrip();
    delete host.dataset.crossing;
    host.removeEventListener('cancel', cancel, true);
    document.removeEventListener('visibilitychange', visibility);
  };
};
;
/* Source: adventure.js */
'use strict';
window.VillageAdventure=(()=>{
 const A=VillageActivities,S=VillageState,dialog=document.createElement('dialog');dialog.id='adventure-dialog';dialog.className='adventure-dialog';dialog.setAttribute('aria-labelledby','adventure-title');document.body.append(dialog);
 let origin=null,dispose=()=>{},view=null,selection=0;const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const q=s=>dialog.querySelector(s),places={wishes:['La Poste de Mira','post'],snow:['L’Atelier d’Éloi','workshop'],gifts:['Le Chalet d’Alba','chalet']};
 const persist=()=>{saveState();refresh();};
 function leave(){dispose();dispose=()=>{};dialog.close();VillageAudio.setRoom('village');if(origin?.isConnected)origin.focus({preventScroll:true});else document.querySelector('#hero-action').focus({preventScroll:true});}
 function shell(title,content,room=null,street=null) {
   dispose();
   dispose=()=>{};
   if(document.querySelector('#recovery-stage')?.open) RecoveryExperience.close();
   dialog.toggleAttribute('data-street-view',Boolean(street));
   delete dialog.dataset.still;
   let photo='',caption='';
   if(street) {
     dialog.dataset.still=String(VillageStreets.withoutMotion());
     const here=VillageStreets.locations[street];
     const screen=view.kind==='crossing'
       ? '<div class="street-screen"></div><progress max="1" aria-label="Progression de la traversée"></progress>' : '';
     photo=`<div class="street-frame">${VillageStreets.picture(street)}${screen}</div>`;
     caption=`<p class="street-bank">${view.kind==='activity'?here.title:here.bank}</p>`;
   } else if(room) {
     photo=`<picture class="adventure-room"><source media="(max-width:900px)" srcset="v2-integrated/assets/${room}-mobile.avif"><img src="v2-integrated/assets/${room}-desktop.avif" alt="Le décor photographique du lieu visité"></picture>`;
   }
   const returnToSquare=street && street!=='place';
   dialog.innerHTML=`<header class="adventure-toolbar">
     <button id="adventure-home">${returnToSquare?'← La Place':'← Le village'}</button>
     <button id="adventure-square"${state.chapters.tree&&!street?'':' hidden'}>Explorer les rues</button>
     <button id="adventure-book">Carnet des Lumières</button><button id="adventure-close" aria-label="Fermer">×</button>
   </header><div class="adventure-body${room?' has-room':''}">${photo}<section class="adventure-content">
     ${caption}<h1 id="adventure-title" tabindex="-1">${esc(title)}</h1>${content}</section></div>`;
   q('#adventure-home').onclick=returnToSquare?square:leave;
   q('#adventure-square').onclick=square;
   q('#adventure-close').onclick=leave;
   q('#adventure-book').onclick=book;
   if(!dialog.open) dialog.showModal();
   dialog.scrollTop=0;
   q('#adventure-title').focus({preventScroll:true});
 }
 function locked(place){view={kind:'locked',place};shell('Une porte attend sa lumière.',`<p>${place==='snow'?'Mira doit d’abord confier son souhait à Éloi.':place==='gifts'?'Le chemin vers Alba attend la lumière d’Éloi.':'Le Sapin attend les trois lumières des maisons.'}</p><button id="locked-quest" class="recovery-primary">Reprendre le fil de l’aventure</button>`,'village');q('#locked-quest').onclick=()=>quest(model.getHero(state).next);}
 function visit(place,trigger=document.activeElement){origin=trigger;if(place==='tree'){if(!S.canEnter('tree',state))return locked(place);leave();return RecoveryExperience.open('tree',trigger);}if(!places[place])return;if(!S.canEnter(place,state))return locked(place);S.visit(state,place);persist();view={kind:'place',place};const acts=A.all.filter(a=>a.place===place);shell(places[place][0],`<p class="place-intro">${{wishes:'Mira garde les mots qui traversent la nuit. Une quête et deux découvertes vous attendent au comptoir.',snow:'Éloi écoute la lumière dans les prismes. Accordez l’hiver, construisez un flocon ou retrouvez les notes du Nord.',gifts:'Alba a préparé les matières sur la table. Assemblez votre lumière, pliez un paquet ou observez les objets du Chalet.'}[place]}</p><div class="place-activities">${acts.map(a=>`<article><span>${a.main?'LE FIL DE L’HISTOIRE':'DÉCOUVERTE FACULTATIVE'}${S.activityComplete(state,a.id)?' · ACCOMPLIE':''}</span><h2>${esc(a.title)}</h2><p>${esc(a.mechanic)}</p><button data-activity="${a.id}">${S.activityComplete(state,a.id)?'Revisiter':state.adventure.activities[a.id]?.progress?'Commencer ou reprendre':'Commencer'} →</button></article>`).join('')}</div>` ,places[place][1]);q('.place-activities').querySelectorAll('[data-activity]').forEach(b=>b.onclick=()=>activity(b.dataset.activity));VillageAudio.setRoom(place);}
 function square() {
   if (!S.canEnter('tree',state)) return locked('tree');
   showStreet('place');
 }
 function showStreet(key, failure = false, retryFrom = null) {
   const street = VillageStreets.locations[key];
   view = {kind: key === 'place' ? 'square' : 'street', street:key};
   const content = VillageStreets.landing(key, street.game && S.activityComplete(state, street.game));
   shell(street.title, content + (failure ? '<p role="status">Le film est indisponible. Vous êtes arrivé à la halte photographique.</p><button id="bridge-retry">Réessayer la traversée filmée</button>' : ''), null, key);
   if(key==='place'){
     const links=document.createElement('details');links.className='editorial-options';
     links.innerHTML='<summary>Créer ou retrouver un souvenir</summary><button data-square-workshop>Fabriquer au Grand Atelier</button><button data-square-studio>Écrire au Studio des souhaits</button><button data-square-gallery>Galerie des souvenirs</button>';
     q('.adventure-content').append(links);
     links.querySelector('[data-square-workshop]').onclick=()=>workshop(origin);
     links.querySelector('[data-square-studio]').onclick=()=>studio(origin);
     links.querySelector('[data-square-gallery]').onclick=gallery;
   }
   dispose = VillageStreets.bindMovement(dialog);
   dialog.querySelectorAll('[data-street]').forEach(button => {
     button.onclick = () => button.dataset.street === 'pont' ? cross('place') : showStreet(button.dataset.street);
   });
   const game = q('[data-activity]');
   if (game) game.onclick = () => activity(game.dataset.activity);
   if (q('[data-cross]')) q('[data-cross]').onclick = () => cross('pont');
   if (failure) q('#bridge-retry').onclick = () => cross(retryFrom);
   VillageAudio.setRoom('village');
 }
 function cross(from) {
   if (VillageStreets.withoutMotion()) return showStreet(from === 'place' ? 'pont' : 'place');
   view = {kind:'crossing'};
   shell('Traversée du pont', '<div class="street-actions"><button class="street-primary" id="bridge-skip">Passer le film</button><button id="bridge-turn">Faire demi-tour</button></div>' + VillageStreets.movement(), null, from);
   dispose = VillageBridge(dialog, from, showStreet);
 }
 function quest(place,trigger=document.activeElement){if(!S.canEnter(place,state))return locked(place);if(dialog.open)leave();if(place!=='tree'){S.visit(state,place);persist();}return RecoveryExperience.open(place,trigger);}
 function book(){
  view={kind:'book'};
  const next=model.getHero(state),rewards=S.rewards(state),items=GrandAtelier.items();
  const visited=Object.keys(places).filter(place=>state.adventure.visited.includes(place)||state.chapters[place]);
  const rooms=Object.keys(places).map(place=>{
   const name=esc(places[place][0]),suffix=S.canEnter(place,state)?'':' · encore fermée';
   return `<button data-place="${place}">${name}${suffix}</button>`;
  }).join('');
  const activityGroups=[...new Set(A.all.map(a=>a.place))].map(place=>{
   const entries=A.all.filter(a=>a.place===place).map(a=>{
    const status=S.activityComplete(state,a.id)?'Accomplie':S.activityAvailable(state,a.id)?'Disponible':'À découvrir plus tard';
    return `<li><button data-activity="${esc(a.id)}"><span>${esc(a.title)}</span><small>${status}</small></button></li>`;
   }).join('');
   const heading=places[place]?.[0]||'La Place des Lumières';
   return `<div class="journal-place"><h3>${esc(heading)}</h3><ul>${entries}</ul></div>`;
  }).join('');
  const materials=rewards.length
   ? `<details><summary>${rewards.length===1?'Voir la matière':'Voir les '+rewards.length+' matières'}</summary><ul class="journal-materials">${rewards.map(r=>`<li class="journal-reward"><strong>${esc(r.label)}</strong><small>${esc(A.get(r.activity).character)} · utilisable à l’établi</small></li>`).join('')}</ul></details>`
   : '<p>Les personnages vous confieront ici la trace de vos gestes.</p>';
  const count=items.length===0?'Aucune création conservée':items.length===1?'1 création conservée':`${items.length} créations conservées`;
  shell('Le Carnet des Lumières',`
   <header class="journal-intro">
    <span class="journal-kicker">Le fil de votre nuit</span>
    <p><strong>${state.chapters.tree?'Le Village vous garde une place.':esc(next.title)}</strong>
     ${state.chapters.tree?'La Maison du Père Noël et le Grand Atelier vous sont ouverts.':esc(next.description)}</p>
    <div class="journal-actions"><button id="journal-next">${state.chapters.tree?'Rejoindre le Grand Atelier':'Reprendre mon aventure'}</button>${state.chapters.tree?'<button id="journal-square">Explorer les rues de la Place</button>':''}</div>
   </header>
   <div class="journal">
    <section><h2>Les lieux rencontrés</h2><p>${visited.length?visited.map(p=>esc(places[p][0])).join(' · '):'La place est votre première page.'}</p><div class="journal-links">${rooms}</div></section>
    <section><h2>Vos matières et souvenirs</h2>${rewards.length?`<p>${rewards.length} ${rewards.length===1?'matière confiée':'matières confiées'} par les habitants, à retrouver à l’établi.</p>`:''}${materials}</section>
    <section><h2>Vos créations</h2><p>${count} sur cet appareil.</p><div class="journal-links"><button id="journal-gallery">Galerie des souvenirs</button><button id="journal-legacy">Écrire au Studio des souhaits</button></div></section>
    <section class="journal-discoveries"><h2>Gestes et découvertes</h2><div class="journal-places">${activityGroups}</div></section>
   </div>`,'post');
  q('#journal-next').onclick=()=>state.chapters.tree?workshop():quest(next.next);
  if(q('#journal-square'))q('#journal-square').onclick=square;
  q('#journal-legacy').onclick=()=>studio(origin);q('#journal-gallery').onclick=gallery;
  q('.journal').querySelectorAll('[data-place]').forEach(b=>b.onclick=()=>visit(b.dataset.place));
  q('.journal').querySelectorAll('[data-activity]').forEach(b=>b.onclick=()=>activity(b.dataset.activity));
 }
 function activity(id){const a=A.get(id);if(!a)return;if(!S.activityAvailable(state,id))return locked(a.place);if(a.main)return quest(a.place);S.visit(state,a.place);persist();view={kind:'activity',id};const record=state.adventure.activities[id],p=record.progress;if(id==='constellation'&&record.wins===0&&!p.stars.length&&state.adventure.activities['lantern-path'].complete)p.variant=state.adventure.activities['lantern-path'].awardedVariant;if(id==='collective'&&record.wins===0&&p.relays.every(n=>n===0)){const previous=state.adventure.activities.constellation.complete?state.adventure.activities.constellation.awardedVariant:state.adventure.activities['lantern-path'].awardedVariant;p.variant=previous%3;}S.updateActivity(state,id,p);shell(a.title,`<p>${esc(a.mechanic)}.${a.place==='tree'?'':' '+esc(a.accessible)+'.'}</p><div id="activity-stage"></div><div id="activity-controls"></div><p id="activity-status" role="status"></p><div class="activity-actions"><button id="activity-commit" disabled>Confier cette découverte</button><button id="activity-replay">Nouvelle variante</button><button id="activity-room">${a.place==='tree'?VillageStreets.locations[VillageStreets.locationFor(id)].title:'Retour à la maison'}</button></div><div id="activity-result"></div>`,a.place==='tree'?null:places[a.place][1],VillageStreets.locationFor(id));const setStatus=s=>q('#activity-status').textContent=s;
 const update=()=>{S.updateActivity(state,id,p);persist();q('#activity-commit').disabled=!A.success(id,p);};
 const finish=()=>{update();if(!S.finishActivity(state,id)){setStatus('Il reste un détail à retrouver. Votre progression est conservée.');return;}persist();VillageAudio.effect('complete');q('#activity-result').innerHTML=`<section class="activity-reward"><span>UNE MATIÈRE VOUS EST CONFIÉE</span><h2>${esc(a.rewardLabel)}</h2><p>${esc(a.narrative)} Cette trouvaille est enregistrée dans votre carnet et sert réellement à la confection.</p><button id="reward-book">Ouvrir le carnet</button>${state.chapters.tree?'<button id="reward-workshop">L’utiliser au Grand Atelier</button>':''}</section>`;q('#reward-book').onclick=book;if(q('#reward-workshop'))q('#reward-workshop').onclick=workshop;setStatus('Découverte accomplie. Elle reste rejouable sans doubler les récompenses.');};q('#activity-commit').onclick=finish;q('#activity-replay').onclick=()=>{S.replayActivity(state,id);persist();activity(id);};q('#activity-room').onclick=()=>a.place==='tree'?showStreet(VillageStreets.locationFor(id)):visit(a.place);
 const stage=q('#activity-stage'),controls=q('#activity-controls');
 if(id==='lantern-path'){
  const names=['Ruelle des fenêtres','Pont de pierre','Passage des arcades'],signs=['rubis','or','givre'],target=A.lanternRoute(p.variant),legends=[['or','givre','rubis'],['rubis','givre','or'],['givre','or','rubis']][p.variant];let hint=0;
  stage.innerHTML=`<section class="route-board" aria-label="Plan schématique des embranchements"><svg viewBox="0 0 720 190" role="img" aria-label="Trois carrefours lumineux reliés par votre itinéraire"><path class="route-map-base" d="M60 95H660M180 30V160M360 30V160M540 30V160"/><path class="route-map-trail" d="M60 95${p.path.map((n,i)=>` L${180+i*180} ${[48,95,142][n]}`).join('')}"/><circle cx="60" cy="95" r="18" class="route-start"/>${[0,1,2].map(i=>`<g transform="translate(${180+i*180},0)"><circle cx="0" cy="48" r="13" class="route-node ${p.path[i]===0?'visited':''}"/><circle cx="0" cy="95" r="13" class="route-node ${p.path[i]===1?'visited':''}"/><circle cx="0" cy="142" r="13" class="route-node ${p.path[i]===2?'visited':''}"/><text x="0" y="185" text-anchor="middle">${i+1}</text></g>`).join('')}</svg><p><strong>Balises de la nuit</strong> · ${legends.map((s,i)=>`<span class="route-sign sign-${s}">${i+1} · ${s}</span>`).join(' ')}</p><output id="route-progress"></output></section>`;
  controls.innerHTML='<p>Traversez les trois carrefours en suivant les balises dans l’ordre. Une mauvaise rue ramène au dernier repère sûr; rien du reste de votre aventure ne change.</p><div class="route-choices">'+names.map((n,i)=>`<button data-route="${i}"><span class="route-sign sign-${signs[i]}" aria-hidden="true">✦</span>${n} · ${signs[i]}</button>`).join('')+'</div><button id="route-hint">Demander un indice</button>';
  function draw(){stage.querySelector('.route-map-trail').setAttribute('d',`M60 95${p.path.map((n,i)=>` L${180+i*180} ${[48,95,142][n]}`).join('')}`);q('#route-progress').textContent=`Carrefour ${Math.min(3,p.path.length+1)} sur 3 · ${p.path.length} balise${p.path.length===1?'':'s'} retrouvée${p.path.length===1?'':'s'}.`;update();}
  controls.querySelectorAll('[data-route]').forEach(b=>b.onclick=()=>{const choice=Number(b.dataset.route),next=p.path.length;if(choice!==target[next]){p.path=[];draw();setStatus('Cette branche se termine dans la neige. Revenez au premier carrefour : votre indice reste visible.');return;}p.path.push(choice);VillageAudio.effect('touch');draw();setStatus(p.path.length===3?'Les trois lanternes se répondent. L’itinéraire rejoint la Place.':'La balise est retrouvée. Le prochain carrefour s’ouvre.');});q('#route-hint').onclick=()=>{const i=Math.min(hint++,2);setStatus(`Indice ${i+1}/3 : au carrefour ${i+1}, suivez la balise ${signs[target[i]]}.`);};draw();
 }
 if(id==='constellation'){
  const points=[[12,23],[36,16],[58,29],[82,20],[22,63],[48,52],[73,68],[88,48]],target=A.constellationSequence(p.variant);let hint=0;
  stage.innerHTML=`<div class="constellation-board" role="group" aria-label="Carte de huit étoiles; sélectionnez les cinq dans l’ordre demandé"><svg viewBox="0 0 400 260" aria-hidden="true"><path id="constellation-line" d=""/>${points.map(([x,y],i)=>`<circle cx="${x*4}" cy="${y*2.6}" r="2"/>`).join('')}</svg>${points.map(([x,y],i)=>`<button data-star="${i}" style="left:${x}%;top:${y}%" aria-label="Étoile repère ${i+1}" aria-pressed="${p.stars.includes(i)}">${p.stars.includes(i)?p.stars.indexOf(i)+1:'✦'}</button>`).join('')}</div><p id="constellation-caption">${p.stars.length?`Votre figure : ${p.stars.map(n=>n+1).join(' → ')}`:'La carte attend votre premier trait.'}</p>`;
  controls.innerHTML='<p>Reliez cinq étoiles sans lever le fil. Un repère erroné ne détruit pas le tracé : l’indice révèle progressivement la prochaine étoile.</p><button id="constellation-hint">Révéler le prochain repère</button><button id="constellation-reset">Effacer le tracé</button><output id="constellation-count"></output>';
  function draw(){const path=p.stars.map((n,i)=>`${i?'L':'M'} ${points[n][0]*4} ${points[n][1]*2.6}`).join(' ');q('#constellation-line').setAttribute('d',path);stage.querySelectorAll('[data-star]').forEach((b,i)=>{b.setAttribute('aria-pressed',String(p.stars.includes(i)));b.textContent=p.stars.includes(i)?String(p.stars.indexOf(i)+1):'✦';});q('#constellation-caption').textContent=p.stars.length?`Votre figure : ${p.stars.map(n=>n+1).join(' → ')}`:'La carte attend votre premier trait.';q('#constellation-count').textContent=`${p.stars.length} / 5 étoiles reliées`;update();}
  stage.querySelectorAll('[data-star]').forEach(b=>b.onclick=()=>{const star=Number(b.dataset.star);if(p.stars.includes(star)){setStatus('Cette étoile est déjà reliée. Choisissez la prochaine lumière.');return;}if(star!==target[p.stars.length]){setStatus('Le fil ne trouve pas encore la suite. Gardez les étoiles déjà reliées ou demandez un indice.');return;}p.stars.push(star);VillageAudio.effect('touch');draw();setStatus(p.stars.length===5?'La constellation est complète; sa forme pourra être gravée dans un souvenir.':'Le trait reste en place. La prochaine étoile attend.');});q('#constellation-hint').onclick=()=>{const i=Math.min(hint++,4);setStatus(`Repère ${i+1}/5 : reliez l’étoile ${target[i]+1}, ${['au nord-ouest','près du premier versant','au centre de la carte','dans le ciel oriental','au bord du Village','au-dessus de la Place','près du dernier fanal','à l’est des toits'][target[i]]}.`);};q('#constellation-reset').onclick=()=>{p.stars=[];draw();setStatus('Le fil est libéré. Vous pouvez recommencer sans perdre votre réussite précédente.');};draw();
 }
 if(id==='collective'){
  const solution=A.relaySolution(p.variant),target=A.relayTarget(p.variant),labels=['La Poste','L’Atelier','Le Chalet','Le Sapin'],relayLabels=['Relais du nord · Poste + Atelier','Relais du centre · Atelier + Chalet','Relais du sud · Chalet + Sapin'];let hint=0;
  stage.innerHTML=`<div class="collective-board"><div class="sector-lights">${labels.map((label,i)=>`<article data-sector="${i}"><span class="sector-lamps" aria-hidden="true">${Array.from({length:4},(_,j)=>`<i></i>`).join('')}</span><strong>${label}</strong><output data-sector-value="${i}"></output><small>Cible : ${target[i]} halos</small></article>`).join('')}</div><div class="relay-controls">${relayLabels.map((label,i)=>`<button data-relay="${i}" aria-label="${label}"><span>${label}</span><output data-relay-value="${i}"></output><small>Augmenter le relais</small></button>`).join('')}</div></div>`;
  controls.innerHTML='<p>Chaque relais nourrit deux secteurs voisins. Réglez les trois valeurs de 0 à 2 pour atteindre simultanément les quatre cibles; vous pouvez baisser une valeur en continuant son cycle.</p><button id="collective-hint">Obtenir un indice de répartition</button><button id="collective-reset">Éteindre les relais</button>';
  function draw(){const [a,b,c]=p.relays,sectors=[a,a+b,b+c,c];stage.querySelectorAll('[data-sector]').forEach((box,i)=>{box.dataset.level=String(sectors[i]);box.querySelector('[data-sector-value]').textContent=`${sectors[i]} / ${target[i]} halos`;box.querySelectorAll('.sector-lamps i').forEach((lamp,j)=>lamp.classList.toggle('lit',j<sectors[i]));});stage.querySelectorAll('[data-relay]').forEach((button,i)=>{button.querySelector('[data-relay-value]').textContent=`${p.relays[i]} / 2`;button.setAttribute('aria-pressed',String(p.relays[i]===solution[i]));});update();}
  stage.querySelectorAll('[data-relay]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.relay);p.relays[i]=(p.relays[i]+1)%3;VillageAudio.effect('touch');draw();setStatus(A.success(id,p)?'Les quatre secteurs reçoivent exactement leur part de lumière.':'Le courant circule; observez les quatre niveaux puis ajustez les relais.');});q('#collective-hint').onclick=()=>{const i=Math.min(hint++,2),need=solution[i];setStatus(`Indice ${i+1}/3 : le ${['relais du nord','relais du centre','relais du sud'][i]} doit être réglé sur ${need} sur 2.`);};q('#collective-reset').onclick=()=>{p.relays=[0,0,0];draw();setStatus('Les relais sont revenus à zéro. Recommencez quand vous le souhaitez.');};draw();
 }
 if(id==='mail'){
  const recipients=['Mira · la Poste','Éloi · la verrière','Alba · le Chalet'],clues=[['Je classe les enveloppes sous le regard de la lampe du comptoir.','Mes timbres gardent le départ de chaque lettre.','Ma balance pèse les mots avant leur voyage.'],['Je tourne les prismes quand la neige frappe les vitres.','Mes miroirs ramènent les couleurs de l’hiver.','Mes outils attendent sous la grande verrière.'],['Je noue le velours près du feu et des paquets.','Ma table porte des ciseaux et des rubans.','J’assemble les cadeaux à côté du fauteuil.']],targets=A.mailTargets(p.variant);selection=0;
  stage.innerHTML='<div class="mail-table"><div class="letters">'+targets.map((r,i)=>`<button class="paper-letter" draggable="true" data-letter="${i}"><span>Lettre ${i+1}</span><p>${clues[r][p.variant]}</p><small class="letter-destination"></small></button>`).join('')+'</div><div class="mailboxes">'+recipients.map((name,i)=>`<button data-mailbox="${i}">${name}</button>`).join('')+'</div></div>';
  function paint(){stage.querySelectorAll('[data-letter]').forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===selection));b.querySelector('small').textContent=p.assignments[i]<0?'À acheminer':'Déposée chez '+recipients[p.assignments[i]];});update();}
  function deliver(to){p.assignments[selection]=to;if(to!==targets[selection])setStatus('Cette personne ne reconnaît pas ces outils. Relisez l’indice de la lettre '+(selection+1)+'.');else {setStatus('La lettre trouve son destinataire.');VillageAudio.effect('touch');}paint();}
  stage.querySelectorAll('[data-letter]').forEach((b,i)=>{b.onclick=()=>{selection=i;paint();};b.ondragstart=e=>{selection=i;e.dataTransfer.setData('text/plain',String(i));};});stage.querySelectorAll('[data-mailbox]').forEach(b=>{b.onclick=()=>deliver(Number(b.dataset.mailbox));b.ondragover=e=>e.preventDefault();b.ondrop=e=>{e.preventDefault();deliver(Number(b.dataset.mailbox));};});paint();
 }
 if(id==='ink'){
  const words=[['Que les','fenêtres gardent','une place','pour nos','retrouvailles','cet hiver.'],['Une lumière','traverse la','neige et','retrouve les','mains qui','la partagent.'],['Sous le','papier veille','un souhait','pour les','jours à','inventer ensemble.']][p.variant];stage.innerHTML='<div class="ink-letter" tabindex="0" aria-label="Lettre à explorer avec la lumière"><div class="ink-words">'+words.map((s,i)=>`<span data-ink="${i}">${s}</span>`).join('')+'</div><div class="ink-lamp" aria-hidden="true"></div></div>';controls.innerHTML='<details><summary>Explorer sans geste précis</summary><div class="ink-zones">'+['haut gauche','haut centre','haut droite','bas gauche','bas centre','bas droite'].map((s,i)=>`<button data-zone="${i}">Éclairer la zone ${s}</button>`).join('')+'</div></details>';
  function reveal(i){if(i<0||i>5)return;p.revealed[i]=true;stage.querySelectorAll('[data-ink]').forEach((n,j)=>n.classList.toggle('revealed',p.revealed[j]));update();setStatus(p.revealed.every(Boolean)?'La formule entière vous est confiée. Vous pourrez l’ajouter volontairement à vos mots.':p.revealed.filter(Boolean).length+' zones éclairées sur six.');}
  const letter=stage.querySelector('.ink-letter');function sweep(e){const r=letter.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;letter.style.setProperty('--beam-x',x*100+'%');letter.style.setProperty('--beam-y',y*100+'%');reveal(Math.min(2,Math.max(0,Math.floor(x*3)))+(y>.5?3:0));}letter.onpointermove=e=>{if(e.pointerType==='mouse'||e.buttons)sweep(e);};letter.onpointerdown=sweep;controls.querySelectorAll('[data-zone]').forEach(b=>b.onclick=()=>reveal(Number(b.dataset.zone)));stage.querySelectorAll('[data-ink]').forEach((n,i)=>n.classList.toggle('revealed',p.revealed[i]));update();
 }
 if(id==='flake'){
  stage.innerHTML='<div class="flake-table"><canvas id="flake-canvas" width="700" height="620" role="img" aria-label="Six rayons à compléter, la grille fournit la même interaction au clavier"></canvas></div>';controls.innerHTML='<p id="flake-model"></p><div class="flake-grid" role="group" aria-label="Branches du flocon">'+Array.from({length:18},(_,i)=>`<button data-cell="${i}" aria-label="Rayon ${Math.floor(i/3)+1}, branche ${i%3+1}"></button>`).join('')+'</div><button id="flake-hint">Éloi, un indice de symétrie</button>';
  const canvas=q('#flake-canvas'),c=canvas.getContext('2d'),pattern=A.flakePattern(p.variant);q('#flake-model').textContent='Modèle de chaque rayon : '+pattern.map((n,i)=>'branche '+(i+1)+(n?' présente':' absente')).join(' · ');
  function draw(){c.clearRect(0,0,700,620);const frost=c.createRadialGradient(350,300,10,350,310,300);frost.addColorStop(0,'#e6f4f81f');frost.addColorStop(1,'#81b9c300');c.fillStyle=frost;c.fillRect(0,0,700,620);c.beginPath();c.arc(350,310,258,0,Math.PI*2);c.fillStyle='#bddce42a';c.fill();c.strokeStyle='#e0f5fa55';c.lineWidth=3;c.stroke();c.shadowColor='#43687655';c.shadowBlur=2;c.save();c.translate(350,310);for(let ray=0;ray<6;ray++){c.save();c.rotate(ray*Math.PI/3);c.strokeStyle='#c1dfe5aa';c.lineWidth=5;c.beginPath();c.moveTo(0,0);c.lineTo(0,-240);c.stroke();for(let branch=0;branch<3;branch++){const active=p.cells[ray*3+branch],d=75+branch*60;c.strokeStyle=active?'#91bcc9bb':'#b4ccd72b';c.lineWidth=active?9:3;c.beginPath();c.moveTo(0,-d);c.lineTo(-45,-d-36);c.moveTo(0,-d);c.lineTo(45,-d-36);c.stroke();if(active){c.strokeStyle='#ecfcffbb';c.lineWidth=2;c.stroke();}}c.restore();}c.restore();controls.querySelectorAll('[data-cell]').forEach((b,i)=>{b.setAttribute('aria-pressed',String(!!p.cells[i]));b.textContent=(Math.floor(i/3)+1)+'.'+(i%3+1)+(p.cells[i]?' ✓':' +');});update();}
  function toggle(i){p.cells[i]=1-p.cells[i];draw();VillageAudio.effect('touch');if(!A.success(id,p))setStatus('Comparez chaque rayon au même modèle ; les absences comptent aussi.');else setStatus('Les six rayons répondent au modèle : le flocon est symétrique.');}
  canvas.onpointerdown=e=>{const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*700/r.width-350,y=(e.clientY-r.top)*620/r.height-310,angle=(Math.atan2(x,-y)+Math.PI*2)%(Math.PI*2),ray=Math.round(angle/(Math.PI/3))%6,branch=Math.max(0,Math.min(2,Math.round((Math.hypot(x,y)-75)/60)));toggle(ray*3+branch);};controls.querySelectorAll('[data-cell]').forEach(b=>b.onclick=()=>toggle(Number(b.dataset.cell)));q('#flake-hint').onclick=()=>{const i=p.cells.findIndex((n,i)=>n!==pattern[i%3]);setStatus(i<0?'Les six rayons sont accordés.':'Éloi : observez le rayon '+(Math.floor(i/3)+1)+', branche '+(i%3+1)+'. Elle doit être '+(pattern[i%3]?'présente.':'absente.'));};draw();
 }
 if(id==='bells'){
  const notes=['Do','Ré','Mi','Sol'],sequence=A.bellSequence(p.variant);let play=0;stage.innerHTML='<div class="bell-rack">'+notes.map((n,i)=>`<button data-note="${i}" aria-label="Cloche ${n}"><span>${n}</span></button>`).join('')+'</div>';controls.innerHTML='<button id="bells-listen">Écouter et regarder la séquence</button><button id="bells-clear">Recommencer ma réponse</button><details><summary>Partition visuelle et alternative sans son</summary><p>'+sequence.map(n=>notes[n]).join(' → ')+'</p><p>Reproduisez l’ordre ; aucune vitesse n’est imposée.</p></details><output id="bells-answer"></output>';
  function paint(){q('#bells-answer').textContent='Votre phrase : '+p.notes.map(n=>notes[n]).join(' · ');update();}function hit(n){VillageAudio.note?.(n);p.notes.push(n);if(p.notes.length>sequence.length||p.notes.some((v,i)=>v!==sequence[i])){p.notes=[];setStatus('La phrase s’est égarée. Écoutez ou lisez la partition, puis reprenez sans pénalité.');}else setStatus(p.notes.length===sequence.length?'La mélodie du Nord est retrouvée.':'La phrase continue…');paint();}
  stage.querySelectorAll('[data-note]').forEach(b=>b.onclick=()=>hit(Number(b.dataset.note)));q('#bells-clear').onclick=()=>{p.notes=[];paint();};q('#bells-listen').onclick=async()=>{const token=++play;for(let i=0;i<sequence.length;i++){if(token!==play||!dialog.open)return;const n=sequence[i],b=stage.querySelector(`[data-note="${n}"]`);b.classList.add('ringing');setStatus('Note '+(i+1)+' : '+notes[n]);VillageAudio.note?.(n);await new Promise(r=>setTimeout(r,550));b.classList.remove('ringing');await new Promise(r=>setTimeout(r,150));}setStatus('À vous. Le son reste facultatif.');};dispose=()=>{play++;};paint();
 }
 if(id==='wrap'){
  stage.innerHTML='<div class="wrapping-table"><div id="parcel"><div class="parcel-core"></div>'+['gauche','droite','bas','haut'].map((s,i)=>`<button class="paper-flap flap-${i}" data-fold="${i}" aria-label="Plier le côté ${s}">${s}</button>`).join('')+'<div class="parcel-ribbon"></div><div class="parcel-decor">✦</div></div></div>';controls.innerHTML='<label>Papier<select id="wrap-paper"><option value="ivory">Ivoire</option><option value="red">Rouge</option><option value="forest">Sapin</option></select></label><p>Alba : gauche, bas, droite, haut. Les côtés se recouvrent dans cet ordre.</p><label>Ruban<select id="wrap-ribbon"><option value="crimson">Velours rouge</option><option value="ivory">Ivoire</option><option value="forest">Sapin</option></select></label><div class="ribbon-position"><button id="ribbon-left">Ruban à gauche</button><output id="ribbon-position"></output><button id="ribbon-right">Ruban à droite</button></div><button id="wrap-decoration">Poser la décoration finale</button>';
  function paint(){const parcel=q('#parcel');parcel.dataset.paper=p.paper;parcel.style.setProperty('--ribbon-at',(20+p.ribbonAt*15)+'%');parcel.style.setProperty('--ribbon-color',{crimson:'#952a43',ivory:'#f4e8cb',forest:'#275a48'}[p.ribbon]);stage.querySelectorAll('[data-fold]').forEach((b,i)=>b.classList.toggle('folded',p.folds.slice(0,p.foldCount).includes(i)));parcel.classList.toggle('decorated',p.decorated);q('#ribbon-position').textContent=p.ribbonAt===2?'Au centre':'Position '+(p.ribbonAt+1)+' sur 5';q('#wrap-paper').value=p.paper;q('#wrap-ribbon').value=p.ribbon;update();}
  stage.querySelectorAll('[data-fold]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.fold);if(p.foldCount===4){setStatus('Le paquet est plié. Ajustez son ruban puis décorez-le.');return;}if(i!==[0,2,1,3][p.foldCount]){setStatus('Ce pli doit passer après le suivant. Alba garde l’ordre : gauche, bas, droite, haut.');return;}p.folds[p.foldCount++]=i;VillageAudio.effect('touch');paint();});q('#wrap-paper').onchange=e=>{p.paper=e.target.value;paint();};q('#wrap-ribbon').onchange=e=>{p.ribbon=e.target.value;paint();};q('#ribbon-left').onclick=()=>{p.ribbonAt=Math.max(0,p.ribbonAt-1);paint();};q('#ribbon-right').onclick=()=>{p.ribbonAt=Math.min(4,p.ribbonAt+1);paint();};q('#wrap-decoration').onclick=()=>{if(p.foldCount<4||p.ribbonAt!==2){setStatus('Terminez les quatre plis et placez le ruban au centre avant la décoration.');return;}p.decorated=true;paint();setStatus('Un paquet plié, noué et décoré. Le ruban gaufré vous attend à l’établi.');};paint();
 }
 if(id==='objects'){
  const things=[['lanterne',.16,.61,'Près du bord gauche de l’établi, un objet garde une flamme.'],['ciseaux',.4,.72,'Au milieu de la table, deux anneaux servent à couper les rubans.'],['fauteuil',.75,.55,'À droite, près du feu, on peut s’asseoir sous un plaid.']];stage.innerHTML='<div class="search-viewport"><div class="search-plane"><img src="v2-integrated/assets/chalet-desktop.avif" alt="Le Chalet entier : lanterne à gauche sur la table, ciseaux au centre, fauteuil près du feu à droite">'+things.map(([name,x,y],i)=>`<button class="search-hotspot" data-find="${i}" style="left:${x*100}%;top:${y*100}%" aria-label="Examiner la zone ${i+1} du Chalet"></button>`).join('')+'</div></div>';controls.innerHTML='<p>Trouvez une lanterne, les ciseaux et le fauteuil. Touchez les objets dans la photographie.</p><div id="objects-found"></div><button id="objects-hint">Un indice d’Alba</button><details><summary>Explorer par descriptions, sans recherche visuelle</summary>'+things.map((t,i)=>`<label>${t[3]}<select data-find-answer="${i}"><option value="">Choisir l’objet</option>${['lanterne','ciseaux','fauteuil','livre'].map(n=>`<option>${n}</option>`).join('')}</select></label>`).join('')+'</details>';
  function paint(){stage.querySelectorAll('[data-find]').forEach((b,i)=>{b.classList.toggle('found',p.found[i]);b.textContent=p.found[i]?'✓':'';});q('#objects-found').textContent='Retrouvés : '+things.filter((t,i)=>p.found[i]).map(t=>t[0]).join(', ');update();}
  function find(i){p.found[i]=true;VillageAudio.effect('touch');paint();setStatus('Alba : vous avez retrouvé '+things[i][0]+'.');}stage.querySelectorAll('[data-find]').forEach(b=>b.onclick=e=>{e.stopPropagation();find(Number(b.dataset.find));});stage.querySelector('.search-plane').onclick=()=>setStatus('Ce n’est pas encore l’objet recherché. Observez la table et le coin du feu.');controls.querySelectorAll('[data-find-answer]').forEach(s=>s.onchange=()=>{const i=Number(s.dataset.findAnswer);if(s.value===things[i][0])find(i);else setStatus('Cet objet ne correspond pas à la description. Relisez l’indice sans pénalité.');});q('#objects-hint').onclick=()=>setStatus(things.find((t,i)=>!p.found[i])?.[3]||'Les trois objets ont retrouvé leur place dans votre carnet.');paint();
 }
 update();VillageAudio.setRoom(a.place==='tree'?'village':a.place);
 }
 let greetedSanta = false;
 function meetSanta(trigger=document.activeElement){
  origin=trigger;
  if(!state.chapters.tree)return locked('tree');
  const key='vdl-rencontre-noel-session';
  try { greetedSanta ||= sessionStorage.getItem(key)==='1'; } catch {}
  if(greetedSanta)return arrive();
  greetedSanta=true;
  try { sessionStorage.setItem(key,'1'); } catch {}
  let page=0;const show=()=>{const story=VillageStory.santaWelcome(state),s=story[page];shell(s.title,`<div class="santa-dialogue"><p>${esc(s.text)}</p><button id="santa-dialogue-next">${page===story.length-1?'Entrer au Grand Atelier':'Près du feu, la suite →'}</button><button id="santa-dialogue-skip">Passer l’accueil et rejoindre l’établi</button><p class="dialogue-page">${page+1} / ${story.length}</p></div>`,'santa');q('#santa-dialogue-next').onclick=()=>{if(page<story.length-1){page++;show();}else arrive();};q('#santa-dialogue-skip').hidden=page===story.length-1;q('#santa-dialogue-skip').onclick=arrive;};function arrive(){S.completeChapter('santa',state);S.visit(state,'santa');persist();workshop();}show();VillageAudio.setRoom('santa');}
 function workshop(trigger=origin||document.activeElement){if(!state.chapters.tree)return locked('tree');if(dialog.open)leave();if(document.querySelector('#recovery-stage')?.open)RecoveryExperience.close();GrandAtelier.open(trigger);}
 function studio(trigger){
  if(!state.chapters.tree)return locked('tree');
  if(dialog.open)leave();
  if(document.querySelector('#recovery-stage')?.open)RecoveryExperience.close();
  if(trigger?.isConnected)trigger.focus({preventScroll:true});
  VillageAudio.setRoom('studio');VillageStudio.open(state);
 }
 function gallery(){
  view={kind:'gallery'};const items=GrandAtelier.items(),rewards=S.rewards(state);
  shell('Galerie des souvenirs','<div class="souvenir-gallery"><section><h2>Créations conservées</h2><div class="gallery-items"></div></section><section><h2>Matières et récompenses</h2><ul class="gallery-rewards"></ul></section><button id="gallery-studio">Retrouver ma carte au Studio</button></div>');
  const list=q('.gallery-items');
  const labels={card:'Carte',letter:'Lettre',lantern:'Lanterne',snowglobe:'Boule à neige','surprise-box':'Coffret',constellation:'Carte du ciel','musical-memory':'Partition'};
  // Only render proofs when they enter the gallery viewport. Keep a single full-size buffer.
  const pending=new Map(),buffer=document.createElement('canvas');let rendering=Promise.resolve(),active=true;
  function paintPreview(button){
   const item=pending.get(button);if(!item)return;pending.delete(button);
   rendering=rendering.then(async()=>{
    if(!active)return;await VillageGiftRenderer.render(buffer,item.config,null);if(!active)return;
    const thumb=button.querySelector('canvas');thumb.width=184;thumb.height=Math.round(184*buffer.height/buffer.width);
    thumb.getContext('2d').drawImage(buffer,0,0,thumb.width,thumb.height);thumb.hidden=false;
   }).catch(()=>{}); // The saved creation is accessible through its title even if an image is unavailable.
  }
  const observer=window.IntersectionObserver?new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){observer.unobserve(e.target);paintPreview(e.target)}},{root:dialog}):null;
  dispose=()=>{active=false;observer?.disconnect();pending.clear()};
  for(const item of items){
   const button=document.createElement('button');button.dataset.creation=item.id;
   button.innerHTML='<canvas hidden aria-hidden="true"></canvas><span class="gallery-entry"><small></small><strong></strong><span></span></span>';
   button.querySelector('small').textContent=labels[item.config.family];
   button.querySelector('strong').textContent=item.config.title||'Création sans titre';
   button.querySelector('.gallery-entry>span').textContent=(item.config.wrapped?'Prête à offrir':'Reprendre à l’établi')+(item.config.photoExpected?' · photo à rechoisir':'');
   button.onclick=()=>{leave();GrandAtelier.open(origin,{id:item.id,step:item.config.wrapped?4:2})};list.append(button);
   const variant=document.createElement('button');variant.type='button';variant.textContent='Préparer une variante';variant.setAttribute('aria-label','Préparer une variante de '+(item.config.title||'ce cadeau'));
   variant.onclick=()=>{leave();GrandAtelier.open(origin,{id:item.id,step:2,variant:true})};list.append(variant);
   pending.set(button,item);if(observer)observer.observe(button);else paintPreview(button);
  }
  if(!items.length)list.textContent='Les cadeaux que vous conservez à l’établi apparaîtront ici.';
  const ul=q('.gallery-rewards');for(const reward of rewards){const li=document.createElement('li');li.textContent=reward.label;ul.append(li)}
  if(!rewards.length){const li=document.createElement('li');li.textContent='Les premières matières vous attendent dans les maisons.';ul.append(li)}
  q('#gallery-studio').onclick=()=>studio(origin);
 }
 function routeClick(e){const b=e.target.closest('[data-chapter],[data-scene-action],[data-recovery-chapter],#hero-action,#meet-santa,#show-tree,#santa-meeting,#santa-studio,#finale-studio-new,#open-studio');if(!b)return false;e.preventDefault();e.stopImmediatePropagation();origin=b;if(['open-studio','santa-studio','finale-studio-new'].includes(b.id))studio(b.closest('dialog')?document.querySelector('#open-studio'):b);else if(['meet-santa','santa-meeting'].includes(b.id))meetSanta(b);else if(b.id==='hero-action')state.chapters.tree?workshop():quest(model.getHero(state).next,b);else if(b.id==='show-tree')quest('tree',b);else visit(b.dataset.chapter||b.dataset.sceneAction||b.dataset.recoveryChapter,b);return true;}
 function refresh(){document.querySelector('#explore-streets').hidden=!S.canEnter('tree',state);const started=Object.values(state.chapters).some(Boolean)||state.adventure.visited.length>0;document.querySelector('#hero-action').textContent=state.chapters.tree?'Revenir au Grand Atelier':started?'Reprendre mon aventure':'Commencer l’aventure';document.querySelector('#hero-description').textContent=state.chapters.tree?'Les fenêtres brillent de nouveau. Près du feu, vos lettres et vos lanternes attendent les mains qui les recevront.':'Une lettre chez Mira, un éclat de givre chez Éloi, un ruban chez Alba. De maison en maison, votre cadeau prend forme.';document.querySelector('#scene-frame')?.classList.toggle('collective-lit',state.adventure.activities.collective.complete);}
 function chapterWon(key){setTimeout(()=>{const host=document.querySelector('#mission-outcome');if(!host||!state.chapters[key]||host.querySelector('.chapter-reward'))return;const a=A.all.find(a=>a.main&&a.place===key),div=document.createElement('div');div.className='chapter-reward';div.textContent=a.rewardLabel+' · conservé dans le Carnet des Lumières. ';const b=document.createElement('button');b.textContent='Découvrir les autres activités de cette maison';b.onclick=()=>visit(key);div.append(b);host.append(div);},0);}
 const bookButton=document.querySelector('#open-journal')||document.createElement('button');bookButton.id='open-journal';bookButton.className='text-button';bookButton.textContent='Carnet';bookButton.onclick=()=>{origin=bookButton;book();};document.querySelector('.header-actions').append(bookButton);
 document.querySelector('#open-souvenirs').onclick=e=>{origin=e.currentTarget;gallery()};
 const streetButton=document.querySelector('#explore-streets');streetButton.onclick=()=>{origin=streetButton;square();};
 document.addEventListener('click',routeClick,true);document.addEventListener('village:view',refresh);dialog.addEventListener('cancel',e=>{e.preventDefault();leave();});refresh();return {visit,activity,book,gallery,meetSanta,workshop,quest,square,routeClick,chapterWon,refresh,get view(){return view;}};
})();
;
/* Source: photo-objects.js */
'use strict';
// A photographic workbench, not a reconstructed three-dimensional room.
window.AdventurePhotoObjects=(()=>{
 let mounted=null;
 const names={wishes:'post',snow:'workshop',gifts:'chalet'};
 function mount(key){const host=document.querySelector('.mission-composition .room-frame');if(!host||host.querySelector('.photo-workbench'))return;mounted=key;const node=document.createElement('div');node.className='photo-workbench';node.innerHTML=`<img src="v2-integrated/assets/${names[key]}-desktop.avif" alt="Établi photographique complet, sans recadrage des objets interactifs"><canvas class="photo-beam" width="1672" height="941" aria-hidden="true"></canvas><div class="photo-window-light"></div><div class="photo-anchors"></div><p class="photo-honesty">SUR L’ÉTABLI · TOUCHEZ LES REPÈRES</p>`;if(key==='gifts'){const first=document.querySelector('#mission-controls .choice-row');if(first){const old=document.createElement('details');old.className='legacy-gift-forms';old.innerHTML='<summary>Retrouver les formes classiques</summary><p>Le globe et l’étoile gardent leur représentation schématique historique.</p>';old.open=state.recovery.gift.kind!=='lantern';first.before(old);old.append(first);}const lamp=document.createElement('div');lamp.className='photo-physical-lamp';lamp.innerHTML=[0,1,2].map(i=>'<div class="photo-piece"><img src="v2-integrated/assets/atelier-vivant/lantern.webp" alt=""></div>').join('')+'<div class="local-wick"></div>';node.append(lamp);}host.append(node);host.scrollLeft=Math.max(0,node.offsetWidth*(key==='wishes'?.71:key==='snow'?.57:.16)-host.clientWidth/2);
 const anchors=key==='snow'?[[.374,.584,'Prisme 1'],[.602,.495,'Miroir 2'],[.700,.555,'Prisme 3']]:key==='gifts'?[[.153,.745,'Socle'],[.158,.615,'Verre'],[.158,.455,'Anse']]:[[.64,.78,'Repère 1'],[.71,.80,'Repère 2'],[.78,.78,'Repère 3']];
 anchors.forEach(([x,y,label],i)=>{const b=document.createElement('button');b.className='photo-handle';b.style.left=x*100+'%';b.style.top=y*100+'%';b.setAttribute('aria-label',label+(key==='gifts'?' : sélectionner la partie':' : tourner'));b.innerHTML=`${i+1}<span>${label}</span>`;b.onclick=()=>{const selector=key==='snow'?`[data-facet="${i}"][data-step="1"]`:key==='wishes'?`[data-seal-turn="${i}"][data-step="1"]`:`[data-part="${i}"]`;document.querySelector('#mission-controls '+selector)?.click();};node.querySelector('.photo-anchors').append(b);});
 node.ondragover=e=>e.preventDefault();node.ondrop=e=>{e.preventDefault();if(key==='gifts')document.querySelector('#part-place')?.click();};paint();
 }
 function paint(){const node=document.querySelector('.photo-workbench');if(!node||!mounted)return;const c=node.querySelector('canvas').getContext('2d');c.clearRect(0,0,1672,941);const s=state.recovery,key=mounted,buttons=node.querySelectorAll('.photo-handle');let pts=[];
 if(key==='snow'){const required=state.choices.intention==='wonder'?[1,1,3]:[3,3,1],anchors=[[140,650],[625,550],[1007,466],[1170,522],[1360,450]];pts=[anchors[0],anchors[1]];let prefix=0;for(let i=0;i<3;i++){buttons[i].innerHTML=`${s.facets[i]*45}°<span>${['Prisme 1','Miroir 2','Prisme 3'][i]}</span>`;buttons[i].classList.toggle('done',s.facets[i]===required[i]);if(prefix===i){if(s.facets[i]===required[i]){prefix++;pts.push(anchors[i+2]);}else{const at=anchors[i+1],angle=(s.facets[i]-required[i])*Math.PI/2;pts.push([at[0]+Math.cos(angle)*300,at[1]+Math.sin(angle)*300]);}}}node.classList.toggle('completed',prefix===3);}
 if(key==='wishes'){c.save();c.strokeStyle='#dbb67e99';c.lineWidth=2;for(let i=0;i<3;i++){c.beginPath();c.ellipse(1185,745,30+i*18,12+i*7,0,0,Math.PI*2);c.stroke();}c.restore();const base=[1185,745];pts=s.seal.map((v,i)=>{const a=(v*60-90)*Math.PI/180,r=24+i*18;buttons[i].innerHTML=`${v+1}<span>Repère ${i+1}</span>`;return [base[0]+Math.cos(a)*r,base[1]+Math.sin(a)*r];});pts.push(pts[0]);node.classList.toggle('completed',state.chapters.wishes);}
 if(key==='gifts'){node.closest('.mission-composition').classList.toggle('legacy-form',s.gift.kind!=='lantern');const lamp=node.querySelector('.photo-physical-lamp'),targets=[0,state.choices.winterMethod==='sparkling'?1:0,2];if(lamp&&s.gift.kind!=='lantern'){lamp.innerHTML=RecoveryObjects.svg(s.gift,s.gift.fitted,'legacy-photo');lamp.classList.add('classic-object');}else if(lamp&&!lamp.querySelector('.photo-piece')){lamp.classList.remove('classic-object');lamp.innerHTML=[0,1,2].map(i=>'<div class="photo-piece"><img src="v2-integrated/assets/atelier-vivant/lantern.webp" alt=""></div>').join('')+'<div class="local-wick"></div>';}if(lamp){lamp.classList.toggle('complete',s.gift.fitted.every(Boolean));lamp.style.filter=(s.gift.finish==='silver'?'grayscale(.8) ':s.gift.finish==='copper'?'sepia(.3) hue-rotate(340deg) ':'')+'drop-shadow(6px 10px 5px #25120866)';lamp.querySelectorAll('.photo-piece').forEach((piece,i)=>{piece.style.opacity=s.gift.fitted[i]?'1':'.45';piece.style.transform=s.gift.fitted[i]?'none':'translateY('+(-10-i*8)+'px) rotate('+((s.gift.rotation[i]-targets[i])*90)+'deg)';});}buttons.forEach((b,i)=>{b.classList.toggle('done',s.gift.fitted[i]);b.innerHTML=`${s.gift.fitted[i]?'✓':s.gift.rotation[i]*90+'°'}<span>${['Socle','Verre','Anse'][i]}</span>`;});if(s.gift.fitted.every(Boolean)){const glow=c.createRadialGradient(264,574,5,264,574,150);glow.addColorStop(0,'#ffcb7777');glow.addColorStop(1,'#ffcb7700');c.fillStyle=glow;c.fillRect(90,410,360,350);}node.classList.toggle('completed',s.gift.fitted.every(Boolean));}
 if(key==='snow'){for(const [i,at] of [[625,550],[1007,466],[1170,522]].entries()){c.save();c.translate(at[0],at[1]);c.rotate(s.facets[i]*Math.PI/4);c.beginPath();c.ellipse(0,0,i===1?47:30,i===1?42:40,0,0,Math.PI*2);c.clip();const sheen=c.createLinearGradient(-50,0,50,0);sheen.addColorStop(0,'#dcf2ff00');sheen.addColorStop(.45,'#dcf2ff00');sheen.addColorStop(.52,'#fff5cd88');sheen.addColorStop(.58,'#d2edff00');sheen.addColorStop(1,'#d2edff00');c.fillStyle=sheen;c.fillRect(-60,-60,120,120);c.restore();}}if(pts.length){c.lineJoin='round';c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=state.choices.winterMethod==='sparkling'?'#c7efff':'#ffe3a7';c.lineWidth=3;c.shadowColor=c.strokeStyle;c.shadowBlur=14;c.stroke();c.shadowBlur=0;}
 }
 const observer=new MutationObserver(records=>{if(records.every(r=>r.target.closest?.('.photo-workbench')))return;const el=document.querySelector('.mission-composition');if(!el){mounted=null;return;}const key=['wishes','snow','gifts'].find(k=>el.classList.contains(k));if(key){mount(key);paint();}});observer.observe(document.querySelector('#stage-content'),{childList:true,subtree:true});
 return {paint};
})();
;
/* Source: activity-materials.js */
'use strict';
// Art-only decoration. Read the canonical state; send gestures to existing native controls.
window.ActivityMaterials=(()=>{
 const dialog=document.querySelector('#adventure-dialog'),base='v2-integrated/assets/atelier-vivant/';let pending=false;const effects={paper:0,bells:0,finds:0};
 function refresh(){pending=false;if(!dialog.open)return;const view=VillageAdventure.view;if(view?.kind!=='activity'){dialog.removeAttribute('data-material-scene');return;}const id=view.id;dialog.dataset.materialScene=id;const stage=dialog.querySelector('#activity-stage');if(!stage)return;const p=state.adventure.activities[id]?.progress;if(!p)return;
 if(id==='mail')stage.querySelectorAll('[data-letter]').forEach((b,i)=>{b.dataset.delivered=String(p.assignments[i]>=0);if(!b.dataset.physical){b.dataset.physical='true';b.addEventListener('dragstart',()=>VillageAudio.effect('paper'));}});
 if(id==='bells')stage.querySelectorAll('[data-note]').forEach((b,i)=>{if(b.dataset.physical)return;b.dataset.physical='true';const im=document.createElement('img');im.src=base+'bell-'+i+'.webp';im.alt='';im.draggable=false;b.prepend(im);b.addEventListener('click',()=>{effects.bells++;if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&document.documentElement.dataset.effects!=='off')b.animate([{transform:'rotate(0)'},{transform:'rotate(3deg)',offset:.28},{transform:'rotate(-2deg)',offset:.6},{transform:'rotate(0)'}],{duration:600,easing:'cubic-bezier(.22,1,.36,1)'});});});
 if(id==='objects')stage.querySelectorAll('[data-find]').forEach((b,i)=>{if(p.found[i]&&!b.dataset.highlighted){b.dataset.highlighted='true';effects.finds++;if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&document.documentElement.dataset.effects!=='off')b.animate([{boxShadow:'0 0 0 0 #ffe7a1aa'},{boxShadow:'0 0 0 16px #ffe7a100'}],{duration:1100});}});
 if(id==='wrap'){const parcel=stage.querySelector('#parcel');if(parcel&&!parcel.dataset.physical){parcel.dataset.physical='true';stage.querySelectorAll('[data-fold]').forEach(b=>b.addEventListener('click',()=>VillageAudio.effect('paper')));dialog.querySelector('#wrap-paper')?.addEventListener('change',()=>VillageAudio.effect('paper'));dialog.querySelector('#wrap-ribbon')?.addEventListener('change',()=>VillageAudio.effect('ribbon'));dialog.querySelector('#wrap-decoration')?.addEventListener('click',()=>VillageAudio.effect('wrap'));}}
 }
 const observer=new MutationObserver(records=>{if(records.every(r=>r.target.closest?.('.activity-material-layer')))return;if(!pending){pending=true;queueMicrotask(refresh);}});observer.observe(dialog,{subtree:true,childList:true});dialog.addEventListener('close',()=>dialog.removeAttribute('data-material-scene'));
 return {refresh,effects};
})();
