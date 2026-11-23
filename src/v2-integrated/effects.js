'use strict';
window.createVillageSnow=(getState,onFrame)=>{
 const host=document.querySelector('#scene-frame'),canvas=document.createElement('canvas');canvas.id='recovery-atmosphere';canvas.setAttribute('aria-hidden','true');host.append(canvas);const ctx=canvas.getContext('2d');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');let mode='auto',paused=false,event=null,eventStart=0,eventTime=0,raf=0,previous=0,frames=0,w=1,h=1,flight=null;
 const snow=Array.from({length:120},(_,i)=>({x:((i*73.37)%101)/101,y:((i*47.13)%103)/103,z:1+(i%3),phase:i*.73}));
 const stats={frames:0,snow:0,bursts:0,enabled:false,paused:false,reason:'initializing',event:null,frameMs:0};
 function enabled(){return !paused&&!document.hidden&&mode!=='off'&&!(mode==='auto'&&reduce.matches)&&!!ctx;}
 function resize(){const r=host.getBoundingClientRect();w=r.width;h=r.height;canvas.width=Math.round(w*Math.min(devicePixelRatio,1.5));canvas.height=Math.round(h*Math.min(devicePixelRatio,1.5));ctx?.setTransform(Math.min(devicePixelRatio,1.5),0,0,Math.min(devicePixelRatio,1.5),0,0);}
// Normalized sky coordinates, ignition times and shell families for the fixed score.
 const cues=[[2.5,0.18,0.27,0],[5.2,0.71,0.22,1],[8.4,0.43,0.19,2],[11.3,0.28,0.24,3],[14.1,0.74,0.16,0],[15.6,0.51,0.29,1],[18.3,0.19,0.23,2],[20.7,0.68,0.19,3],[22.5,0.41,0.12,0],[23.05,0.76,0.24,2],[25.1,0.26,0.18,1],[26.4,0.78,0.26,2],[28.2,0.56,0.13,3],[30.6,0.15,0.22,0],[32.2,0.68,0.24,1],[32.85,0.27,0.26,1],[33.7,0.38,0.14,2],[35.6,0.74,0.17,3],[36.9,0.26,0.21,1],[38.3,0.48,0.1,0],[38.8,0.22,0.2,3],[39.3,0.8,0.22,2],[40.2,0.19,0.26,3],[40.7,0.81,0.22,2],[41.2,0.56,0.14,1],[42.1,0.37,0.18,0],[42.62,0.67,0.16,0]];
 const clamp=x=>Math.max(0,Math.min(1,x));
 const ramp=(t,a,b)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u);};
 function glow(x,y,rx,ry,rgb,alpha){
   if(alpha<=.003)return;
   ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
   const g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba('+rgb+','+alpha+')');g.addColorStop(1,'rgba('+rgb+',0)');
   ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
 }
 const verses={
   christmas:['Joyeux Noël 2026','Que cette nuit vous enveloppe de lumière','Que l’amour réchauffe chaque foyer','Que la paix veille sur ceux que vous aimez','Que vos souhaits trouvent leur étoile','Le Village des Lumières vous souhaite un Noël doux et lumineux'],
   newyear:['Bonne Année 2027','Que l’aube nouvelle vous élève','Que vos rêves prennent leur lumière','Que la joie accompagne chacun de vos pas','Que l’espérance ouvre l’année à venir','Le Village des Lumières vous souhaite une année 2027 brillante et heureuse']
 };
 const starts={christmas:[8,12.3,16.7,21.1,25.6,30.1,35],newyear:[7,12.4,18.3,24.4,31,37.6,45]};
 const veil=document.createElement('div');
 veil.className='season-shade';veil.setAttribute('aria-hidden','true');
 Object.assign(veil.style,{position:'absolute',inset:'0',pointerEvents:'none',zIndex:'3',opacity:'0'});
 host.append(veil);
 const caption=document.createElement('div');
 caption.className='season-verse';caption.setAttribute('role','status');caption.setAttribute('aria-atomic','true');
 Object.assign(caption.style,{position:'absolute',left:'50%',top:'50%',width:'min(88%, 800px)',transform:'translate(-50%,-50%)',zIndex:'7',pointerEvents:'none',textAlign:'center',textWrap:'balance',fontFamily:'"Instrument Serif",Georgia,serif',fontWeight:'400',lineHeight:'1.06',color:'#ffe3ab',textShadow:'0 1px 2px #23180c, 0 2px 7px #302215, 0 0 18px rgba(248,187,96,.36)'});
 caption.hidden=true;host.append(caption);
 let wordsTimer=0,glyphs=[],lineTop=0,lineBottom=0,phraseStart=0,layoutWidth=0,layoutHeight=0;
 function locateLetters(){
   // DOM ranges follow the actual font and line breaks on each visitor's display.
   const rect=host.getBoundingClientRect(),box=caption.getBoundingClientRect(),range=document.createRange(),node=caption.firstChild;
   glyphs=[];if(!node)return;
   lineTop=box.top-rect.top;lineBottom=box.bottom-rect.top;
   for(let i=0;i<node.length;i++){
     if(node.data[i]===' ')continue;
     range.setStart(node,i);range.setEnd(node,i+1);
     const cell=range.getBoundingClientRect();
     glyphs.push([cell.left-rect.left+cell.width*.48,cell.top-rect.top+cell.height*(.3+(i%3)*.12)]);
   }
   layoutWidth=w;layoutHeight=h;
 }
 function updateVerse(){
   if(!verses[event]||paused)return;
   const t=(performance.now()-eventStart)/1000,marks=starts[event],end=marks[6];
   const still=reduce.matches||mode==='off'||mode==='reduced';
   veil.style.opacity=String((event==='christmas'?.48:.53)*(still?1:ramp(t,0,1.8)*(1-ramp(t,end-1,end))));
   const index=marks.findIndex((n,i)=>i<6&&t>=n&&t<marks[i+1]);
   caption.hidden=index<0;if(index<0){glyphs=[];return;}
   const line=verses[event][index],changed=caption.textContent!==line;
   if(changed){
     caption.style.fontSize=index===0?'clamp(36px,6vw,76px)':line.length>48?'clamp(26px,4.5vw,54px)':'clamp(29px,5.1vw,62px)';
     caption.textContent=line;phraseStart=marks[index];
   }
   if(changed||w!==layoutWidth||h!==layoutHeight)locateLetters();
   caption.style.opacity=String(still?1:ramp(t,marks[index],marks[index]+.86)*(1-ramp(t,marks[index+1]-.48,marks[index+1])));
 }
 function startVerses(){
   clearInterval(wordsTimer);caption.hidden=true;caption.textContent='';glyphs=[];veil.style.opacity='0';
   if(!verses[event])return;
   veil.style.background=event==='christmas'?'linear-gradient(125deg,#181825,#2e1d18)':'linear-gradient(135deg,#071527,#19172a)';
   updateVerse();wordsTimer=setInterval(updateVerse,80);
 }
 function pearl(x,y,r,alpha,star=false){
   if(alpha<=.01)return;
   ctx.save();ctx.globalAlpha*=alpha;ctx.fillStyle='#ffe5ae';
   ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();
   if(star){ctx.beginPath();ctx.moveTo(x,y-r*3.8);ctx.quadraticCurveTo(x+r*.26,y-r*.26,x+r*2.7,y);ctx.quadraticCurveTo(x+r*.26,y+r*.26,x,y+r*3.8);ctx.quadraticCurveTo(x-r*.26,y+r*.26,x-r*2.7,y);ctx.quadraticCurveTo(x-r*.26,y-r*.26,x,y-r*3.8);ctx.fill();}
   ctx.restore();
 }
 function lettering(t){
   if(!glyphs.length||caption.hidden)return;
   const age=t-phraseStart,christmas=event==='christmas',span=Math.min(w*.25,125);
   const sourceX=christmas?w*.385:w*.5,sourceY=christmas?h*.19:h*.48;
   for(let i=0;i<glyphs.length;i++){
     const [gx,gy]=glyphs[i],p=ramp(age,i*.006,i*.006+1.15);
     const angle=i*2.399,remaining=1-p;
     const x=gx*p+sourceX*remaining+Math.sin(angle+p*3)*remaining*span;
     const y=gy*p+sourceY*remaining-Math.sin(p*Math.PI)*h*(.08+.05*Math.cos(angle));
     pearl(x,y,1+(i%3)*.32,remaining*.9,i%9===0);
   }
   // Two fine constellations frame the verse without a plate behind it.
   const opacity=ramp(age,.4,1.2)*Number(caption.style.opacity);
   for(const sign of [-1,1]){
     const cy=sign<0?lineTop-9:lineBottom+10;
     for(let k=-6;k<=6;k++){
       const arc=Math.cos(k*Math.PI/13),x=w*.5+k*span/7,y=cy+sign*arc*3;
       const twinkle=.58+.22*Math.sin(t*1.4+k);
       pearl(x,y,k===0?1.4:1,opacity*arc*twinkle,k===0||Math.abs(k)===4);
     }
   }
 }
 function parcel(t){
   if(t<1||t>12)return;
   const approach=ramp(t,1,7),opening=ramp(t,6.4,8.3),fade=1-ramp(t,9,12);
   const size=(.012+.074*approach)*Math.min(w,h),x=w*(.49-.105*approach),y=h*(.28-.092*approach)-Math.sin(t*.8)*2;
   ctx.save();ctx.globalAlpha=fade*ramp(t,1,2);ctx.translate(x,y);ctx.rotate(-.10+.08*approach);ctx.scale(size,size);
   function facet(points,color){ctx.beginPath();points.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.closePath();ctx.fillStyle=color;ctx.fill();}
   glow(0,-.3,2.1,2,'255,205,124',.28+opening*.27);
   facet([[-.62,-.20],[.14,.02],[.14,.67],[-.62,.40]],'#97574a');facet([[.14,.02],[.68,-.28],[.68,.36],[.14,.67]],'#683d36');
   facet([[-.34,-.11],[-.22,-.08],[-.22,.55],[-.34,.51]],'#e8bd75');
   ctx.save();ctx.translate(-.16*opening,-.72*opening);ctx.rotate(-.26*opening);
   facet([[-.70,-.25],[-.11,-.54],[.72,-.30],[.14,.02]],'#bc8066');
   facet([[-.70,-.25],[.14,.02],[.14,.16],[-.70,-.12]],'#a95e4d');
   facet([[-.46,-.36],[-.31,-.44],[.53,-.20],[.38,-.12]],'#f4d390');
   ctx.strokeStyle='#ffe1a1';ctx.lineWidth=.045;
   for(const sign of [-1,1]){ctx.beginPath();ctx.moveTo(0,-.4);ctx.bezierCurveTo(sign*.65,-1.13,sign*.68,-.48,0,-.4);ctx.stroke();}
   ctx.restore();
   // Threads lift away from the open lid before the words appear.
   ctx.save();ctx.globalAlpha*=opening*.8;ctx.strokeStyle='#ffe4ae';ctx.lineWidth=.018;
   for(let strand=0;strand<5;strand++){
     const side=(strand-2)*.31,reach=opening*(1.7+Math.cos(strand)*.45);
     ctx.beginPath();ctx.moveTo(.04,-.1);ctx.bezierCurveTo(side*.1,-.65,side*1.5,-reach,side,-reach-.32);ctx.stroke();
     pearl(side,-reach-.32,.028,.9,true);
   }
   ctx.restore();
   for(let i=0;i<18;i++){const u=((i*.619+t*.24)%1);glow(Math.sin(i*2.4)*u*1.6,-.32-u*2,.065,.095,'255,229,170',opening*(1-u));}ctx.restore();
 }
 function skyClock(t){
   if(t>10)return;
   const cx=w*.5,cy=h*.5,r=Math.min(w,h)*.185,angle=q=>-Math.PI/2+q*Math.PI*2;
   const u=ramp(t,1.8,5.25),a=angle(u),endX=cx,endY=cy-r;
   const approach=ramp(t,.15,1.95),fade=ramp(t,0,.35)*(1-ramp(t,6.6,9.8));
   ctx.save();ctx.globalAlpha=fade;
   function cometPoint(p){return [w*.13+(endX-w*.13)*p,h*.18+(endY-h*.18)*p-Math.sin(Math.PI*p)*h*.12];}
   for(let i=0;i<39;i++){
     const step=i/38;
     if(t<2.1){
       const p=approach-step*.3;if(p<0)continue;
       const [x,y]=cometPoint(p);pearl(x,y,1.7-step,1-step,i===0);
     }else{
       const part=u-step*.27;if(part<0)continue;
       pearl(cx+r*Math.cos(angle(part)),cy+r*Math.sin(angle(part)),1.6-step,(1-step)*(1-ramp(t,5.4,6.5)),i===0);
     }
   }
   ctx.strokeStyle='rgba(249,213,141,.86)';ctx.lineWidth=1.05;
   ctx.beginPath();ctx.arc(cx,cy,r,-Math.PI/2,a);ctx.stroke();
   ctx.lineWidth=.6;ctx.strokeStyle='rgba(239,216,164,.55)';ctx.beginPath();ctx.arc(cx,cy,r*.90,-Math.PI/2,a);ctx.stroke();
   for(let i=0;i<60;i++){
     if(i/60>u)break;
     const b=angle(i/60),major=i%5===0;
     ctx.beginPath();ctx.moveTo(cx+Math.cos(b)*r*.96,cy+Math.sin(b)*r*.96);
     ctx.lineTo(cx+Math.cos(b)*r*(major?.84:.93),cy+Math.sin(b)*r*(major?.84:.93));ctx.stroke();
     if(major)pearl(cx+r*Math.cos(b),cy+r*Math.sin(b),1.9,.92,i%15===0);
   }
   if(t>4.15){
     ctx.globalAlpha*=ramp(t,4.15,5.4)*(1-ramp(t,6.4,7.4));
     ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='italic '+Math.round(r*.77)+'px "Instrument Serif",Georgia,serif';
     ctx.shadowColor='#321f13';ctx.shadowBlur=5;ctx.fillStyle='#f8db99';ctx.fillText('2027',cx,cy);
   }
   ctx.restore();
 }
 function vigil(t){
   parcel(t);
   const warm=ramp(t,0,7)*(1-ramp(t,32,35)),tree=ramp(t,7,16)*warm,finale=ramp(t,24,30)*warm;
   const point=window.VillageScene?.project('tree')||[w*.64,h*.55];
   const [x,y]=point;
   for(const [i,name] of ['wishes','snow','gifts'].entries()){
     const p=window.VillageScene?.project(name)||[[w*.26,h*.60],[w*.47,h*.53],[w*.94,h*.54]][i];
     const lit=warm*ramp(t,i*2,i*2+3);
     glow(p[0],p[1]-h*.055,w*.058,h*.105,'255,175,83',lit*.42);
     glow(p[0],p[1]+h*.12,w*.09,h*.026,'250,189,112',lit*.23);
   }
   glow(x,y-h*.16,w*.11,h*.34,'255,199,104',tree*(.2+finale*.17));
   for(let i=0;i<66;i++){const u=i/66, angle=i*2.4+t*.035;
     const sx=x+Math.cos(angle)*u*w*.072,sy=y-h*.47+u*h*.45;
     ctx.fillStyle='rgba(255,222,150,'+tree*(.53+.38*Math.sin(i+t*1.3))+')';ctx.beginPath();ctx.arc(sx,sy,.7+u*1.2,0,Math.PI*2);ctx.fill();}
   glow(x,y-h*.47,w*.027,h*.056,'255,232,178',tree*.82);
   for(let i=0;i<36;i++){const u=(i*.618+t*.046)%1;
     glow(x+Math.sin(i*7.2+u*2)*w*.145,y-u*h*.51,2.8,3.3,'255,215,145',finale*Math.sin(Math.PI*u)*.75);}
 }
 function reveillon(t){
   skyClock(t);
   const palette=['246,202,133','193,220,231','235,181,164','249,225,178'];
   cues.forEach(([at,nx,ny,form],k)=>{
     const age=t-at;if(age< -1.05||age>2.85)return;
     const x=w*(.21+nx*.68),y=h*(.035+ny*.66),scale=Math.min(w,h)*(.17+(k%3)*.032+(at>35?.075:0)),rgb=palette[form];
     if(age<0){const u=1+age/1.05;glow(x+Math.sin(u*3)*4,y+(1-u*u)*h*.36,2,6,'255,218,157',u*.85);return;}
     const flash=Math.exp(-age*5),fall=age*age*h*.024;
     glow(x,y,scale*.65,scale*.55,rgb,flash*.48);
     glow(x,h*.68,w*.19,h*.09,rgb,flash*.23);
     glow(x,h*.84,w*.25,h*.028,rgb,flash*.18);
     const count=innerWidth<650?44:78,spread=1-Math.exp(-age*1.68);
     for(let i=0;i<count;i++){
       const a=i*2.39996+k*.63,seed=(i*37%89)/89;
       let r=scale*(form===1?.92: .34+.69*seed)*spread;
       if(form===3)r*=.7+.3*Math.cos(5*a);
       const dx=Math.cos(a)*r,dy=Math.sin(a)*r*(form===1?.52:.93)+fall*(form===2?1.55:1);
       ctx.strokeStyle='rgba('+rgb+','+clamp((1-age/2.85)*(.45+.55*seed)*(form===2?.77+.23*Math.sin(i+t*22):1))+')';
       const tail=(form===2?.52:.32)*Math.exp(-age*.28);
       ctx.lineWidth=.85+seed*1.05;ctx.beginPath();ctx.moveTo(x+dx*(1-tail),y+(dy-fall)*(1-tail)+fall*.55);
       ctx.quadraticCurveTo(x+dx*(1-tail*.42),y+dy-fall*.46,x+dx,y+dy);ctx.stroke();
       if(seed>.5&&age<2.3){ctx.fillStyle='rgba(255,243,213,'+clamp((1-age/2.3)*(.5+seed*.45))+')';ctx.fillRect(x+dx-.7,y+dy-.7,1.6,1.6);}

     }stats.bursts=Math.max(stats.bursts,k+1);
   });
 }
 function draw(now){
  if(!enabled()){raf=0;onFrame(null);return;}const start=performance.now(),dt=previous?Math.min(.05,(now-previous)/1000):.016;previous=now;ctx.clearRect(0,0,w,h);frames++;stats.frames=frames;stats.enabled=true;
  const slow=mode==='reduced',count=slow?24:innerWidth<700?70:120;stats.snow=count;
  for(let i=0;i<count;i++){
   const f=snow[i],speed=f.z*.008;f.y=(f.y+dt*speed)%1;f.x=(f.x+dt*(.004+Math.sin(now/9000+f.phase)*.002)+1)%1;
   const r=f.z===3?1.6:.5+f.z*.3;ctx.globalAlpha=.2+f.z*.12;ctx.fillStyle='#e9f1f2';ctx.beginPath();ctx.ellipse(f.x*w+Math.sin(now/4500+f.phase)*f.z*6,f.y*h,r,r*1.2,.4,0,Math.PI*2);ctx.fill();
  }
  ctx.globalAlpha=1;const state=getState(),lit=['wishes','snow','gifts'].filter(k=>state.chapters[k]).length;
  if(lit){const reflection=ctx.createLinearGradient(0,h*.75,0,h);reflection.addColorStop(0,'#deb26e00');reflection.addColorStop(.7,'#deb26e11');reflection.addColorStop(1,'#deb26e00');ctx.fillStyle=reflection;ctx.fillRect(0,h*.75,w,h*.25);for(let i=0;i<12;i++){ctx.strokeStyle=`rgba(231,193,132,${.018+lit*.009})`;ctx.lineWidth=.5;const y=h*.84+i*4;ctx.beginPath();ctx.moveTo(w*.2+Math.sin(now/1700+i)*8,y);ctx.quadraticCurveTo(w*.55,y+Math.sin(now/1600+i)*2,w*.8,y);ctx.stroke();}}
  if(event){eventTime=event==='finale'?eventTime+dt:Math.max(0,(now-eventStart)/1000);stats.event=event;const time=eventTime;
   if(event==='finale'){
    const colors=['#e5ba81','#dae7e6','#a23145'],end=VillageScene.project('tree');
    for(let i=0;i<3;i++){const p=Math.max(0,Math.min(1,(time-i*.55)/2.8)),start=VillageScene.project(['wishes','snow','gifts'][i]),control=[(start[0]+end[0])/2,Math.min(start[1],end[1])-h*.18];const point=q=>[(1-q)**2*start[0]+2*(1-q)*q*control[0]+q*q*end[0],(1-q)**2*start[1]+2*(1-q)*q*control[1]+q*q*end[1]];
     ctx.strokeStyle=colors[i];ctx.shadowColor=colors[i];ctx.shadowBlur=12;ctx.lineWidth=1.5;ctx.beginPath();for(let n=0;n<=25;n++){const at=point(Math.max(0,p-.18)+n/25*Math.min(.18,p));n?ctx.lineTo(...at):ctx.moveTo(...at);}ctx.stroke();const at=point(p);ctx.fillStyle=colors[i];ctx.beginPath();ctx.arc(...at,3,0,Math.PI*2);ctx.fill();}ctx.shadowBlur=0;
   }else if(verses[event]){if(event==='christmas')vigil(time);else reveillon(time);if(mode!=='reduced')lettering(time);}
  }
  if(flight){flight.elapsed+=dt;const p=Math.min(1,flight.elapsed/1.6),end=VillageScene.project(flight.name),x=(1-p)*w*.5+p*end[0],y=(1-p)*h*.85+p*end[1]-Math.sin(p*Math.PI)*h*.25;ctx.shadowBlur=20;ctx.shadowColor='#f7d18c';ctx.fillStyle='#fff0b8';ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;if(p===1)flight=null;}
  stats.frameMs=performance.now()-start;raf=requestAnimationFrame(draw);onFrame(raf);
 }
 function refresh(){cancelAnimationFrame(raf);raf=0;previous=0;stats.enabled=enabled();stats.paused=paused;stats.reason=document.hidden?'hidden':paused?'paused':mode==='off'?'disabled':mode==='auto'&&reduce.matches?'system-reduced-motion':!ctx?'canvas-unavailable':'running';if(enabled())raf=requestAnimationFrame(draw);else{ctx?.clearRect(0,0,w,h);onFrame(null);}}
 new ResizeObserver(resize).observe(host);resize();document.addEventListener('visibilitychange',refresh);reduce.addEventListener('change',refresh);refresh();
 window.RecoveryFX={setMode(value){if(['auto','full','reduced','off'].includes(value))mode=value;refresh();},pause(value){paused=!!value;refresh();},sendLight(name){if(['wishes','snow','gifts'].includes(name))flight={name,elapsed:0};},setEvent(value,offset=0){if(!['christmas','newyear'].includes(value)&&window.RecoveryCalendar?.stats().current)return;event=value;eventStart=performance.now()-offset;eventTime=offset/1000;stats.event=value;stats.bursts=0;startVerses();refresh();},stats:()=>({...stats,mode,eventTime:Math.round(eventTime*100)/100,elapsed:performance.now()-eventStart}),stop(){cancelAnimationFrame(raf);paused=true;refresh();}};
 return {stats:()=>({...stats,profile:{enabled:enabled()},raf:!!raf}),stop:()=>RecoveryFX.stop()};
};
