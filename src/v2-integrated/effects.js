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
   christmas:['Joyeux Noël 2026','Que la lumière, la paix et la tendresse','habitent votre maison ce soir','et remplissent vos cœurs d’amour','Le Village des Lumières vous souhaite','une veillée merveilleuse'],
   newyear:['Adieu 2026','Bienvenue 2027','Que cette nouvelle année vous apporte','joie, santé, amour et espérance','Que vos rêves trouvent leur lumière','Bonne année 2027']
 };
 const starts={christmas:[8,12.3,16.7,21.1,25.6,30.1,35],newyear:[4,10,16.6,23.2,30.4,37.6,45]};
 const caption=document.createElement('div');caption.className='season-verse';caption.setAttribute('role','status');caption.setAttribute('aria-atomic','true');caption.hidden=true;host.append(caption);
 Object.assign(caption.style,{position:'absolute',left:'0',bottom:'0',zIndex:'7',boxSizing:'border-box',maxWidth:'100%',width:'max-content',padding:'12px clamp(14px,3vw,38px) 14px',paddingRight:'clamp(26px,5vw,65px)',fontFamily:'Georgia,serif',fontSize:'clamp(17px,2.1vw,30px)',fontWeight:'400',lineHeight:'1.22',textAlign:'left',color:'#fff4d9',textShadow:'0 1px 4px #13100d',background:'linear-gradient(90deg,rgba(16,22,23,.94),rgba(24,29,28,.88) 84%,transparent)',pointerEvents:'none'});
 let wordsTimer=0;
 function updateVerse(){
   const lines=verses[event];if(!lines||paused)return;
   const t=(performance.now()-eventStart)/1000,marks=starts[event];
   const i=marks.findIndex((n,index)=>index<6&&t>=n&&t<marks[index+1]);
   caption.hidden=i<0;if(i<0)return;
   if(caption.textContent!==lines[i])caption.textContent=lines[i];
   const strength=Math.min(ramp(t,marks[i],marks[i]+.5),1-ramp(t,marks[i+1]-.55,marks[i+1]));
   const quiet=reduce.matches||mode==='off'||mode==='reduced';
   caption.style.opacity=String(quiet?1:strength);caption.style.transform=quiet?'none':'translateY('+((1-strength)*4)+'px)';
 }
 function startVerses(){
   clearInterval(wordsTimer);caption.hidden=true;caption.textContent='';
   if(verses[event]){updateVerse();wordsTimer=setInterval(updateVerse,90);}
 }
 function parcel(t){
   if(t<1||t>12)return;
   const approach=ramp(t,1,7),opening=ramp(t,6.4,8.3),fade=1-ramp(t,9,12);
   const size=(.01+.056*approach)*Math.min(w,h),x=w*(.49-.105*approach),y=h*(.28-.092*approach)-Math.sin(t*.8)*2;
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
   ctx.restore();for(let i=0;i<18;i++){const u=((i*.619+t*.24)%1);glow(Math.sin(i*2.4)*u*1.6,-.32-u*2,.065,.095,'255,229,170',opening*(1-u));}ctx.restore();
 }
 function skyClock(t){
   if(t>14)return;
   const u=ramp(t,.3,5.7),fade=ramp(t,.2,1.5)*(1-ramp(t,9,14));
   const cx=w*.53,cy=h*.19,r=Math.min(w,h)*.10;
   ctx.save();ctx.globalAlpha=fade;
   for(let i=0;i<12;i++){if(i/12>u)break;const a=i*Math.PI/6-Math.PI/2,px=cx+Math.cos(a)*r,py=cy+Math.sin(a)*r;
     glow(px,py,3.4,3.4,'219,234,249',.9);ctx.fillStyle='#f8efd4';ctx.fillRect(px-.7,py-.7,1.4,1.4);}
   const a=u*2*Math.PI-Math.PI/2;ctx.beginPath();ctx.arc(cx,cy,r,Math.max(-Math.PI/2,a-1.7),a);ctx.strokeStyle='rgba(232,211,166,.6)';ctx.lineWidth=1;ctx.stroke();
   glow(cx+r*Math.cos(a),cy+r*Math.sin(a),7,7,'255,227,176',.9);
   if(u>.97){ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx,cy-r*.77);ctx.strokeStyle='#e5d9b4';ctx.stroke();}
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
   }else if(event==='christmas')vigil(time);else if(event==='newyear')reveillon(time);
  }
  if(flight){flight.elapsed+=dt;const p=Math.min(1,flight.elapsed/1.6),end=VillageScene.project(flight.name),x=(1-p)*w*.5+p*end[0],y=(1-p)*h*.85+p*end[1]-Math.sin(p*Math.PI)*h*.25;ctx.shadowBlur=20;ctx.shadowColor='#f7d18c';ctx.fillStyle='#fff0b8';ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;if(p===1)flight=null;}
  stats.frameMs=performance.now()-start;raf=requestAnimationFrame(draw);onFrame(raf);
 }
 function refresh(){cancelAnimationFrame(raf);raf=0;previous=0;stats.enabled=enabled();stats.paused=paused;stats.reason=document.hidden?'hidden':paused?'paused':mode==='off'?'disabled':mode==='auto'&&reduce.matches?'system-reduced-motion':!ctx?'canvas-unavailable':'running';if(enabled())raf=requestAnimationFrame(draw);else{ctx?.clearRect(0,0,w,h);onFrame(null);}}
 new ResizeObserver(resize).observe(host);resize();document.addEventListener('visibilitychange',refresh);reduce.addEventListener('change',refresh);refresh();
 window.RecoveryFX={setMode(value){if(['auto','full','reduced','off'].includes(value))mode=value;refresh();},pause(value){paused=!!value;refresh();},sendLight(name){if(['wishes','snow','gifts'].includes(name))flight={name,elapsed:0};},setEvent(value,offset=0){if(!['christmas','newyear'].includes(value)&&window.RecoveryCalendar?.stats().current)return;event=value;eventStart=performance.now()-offset;eventTime=offset/1000;stats.event=value;stats.bursts=0;startVerses();refresh();},stats:()=>({...stats,mode,eventTime:Math.round(eventTime*100)/100,elapsed:performance.now()-eventStart}),stop(){cancelAnimationFrame(raf);paused=true;refresh();}};
 return {stats:()=>({...stats,profile:{enabled:enabled()},raf:!!raf}),stop:()=>RecoveryFX.stop()};
};
