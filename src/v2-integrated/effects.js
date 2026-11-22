'use strict';
window.createVillageSnow=(getState,onFrame)=>{
 const host=document.querySelector('#scene-frame'),canvas=document.createElement('canvas');canvas.id='recovery-atmosphere';canvas.setAttribute('aria-hidden','true');host.append(canvas);const ctx=canvas.getContext('2d');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');let mode='auto',paused=false,event=null,eventStart=0,eventTime=0,raf=0,previous=0,frames=0,w=1,h=1,flight=null;
 const snow=Array.from({length:120},(_,i)=>({x:((i*73.37)%101)/101,y:((i*47.13)%103)/103,z:1+(i%3),phase:i*.73}));
 const stats={frames:0,snow:0,bursts:0,enabled:false,paused:false,reason:'initializing',event:null,frameMs:0};
 function enabled(){return !paused&&!document.hidden&&mode!=='off'&&!(mode==='auto'&&reduce.matches)&&!!ctx;}
 function resize(){const r=host.getBoundingClientRect();w=r.width;h=r.height;canvas.width=Math.round(w*Math.min(devicePixelRatio,1.5));canvas.height=Math.round(h*Math.min(devicePixelRatio,1.5));ctx?.setTransform(Math.min(devicePixelRatio,1.5),0,0,Math.min(devicePixelRatio,1.5),0,0);}
 function draw(now){
  if(!enabled()){raf=0;onFrame(null);return;}const start=performance.now(),dt=previous?Math.min(.05,(now-previous)/1000):.016;previous=now;ctx.clearRect(0,0,w,h);frames++;stats.frames=frames;stats.enabled=true;
  const slow=mode==='reduced',count=slow?24:innerWidth<700?70:120;stats.snow=count;
  for(let i=0;i<count;i++){
   const f=snow[i],speed=f.z*.008;f.y=(f.y+dt*speed)%1;f.x=(f.x+dt*(.004+Math.sin(now/9000+f.phase)*.002)+1)%1;
   const r=f.z===3?1.6:.5+f.z*.3;ctx.globalAlpha=.2+f.z*.12;ctx.fillStyle='#e9f1f2';ctx.beginPath();ctx.ellipse(f.x*w+Math.sin(now/4500+f.phase)*f.z*6,f.y*h,r,r*1.2,.4,0,Math.PI*2);ctx.fill();
  }
  ctx.globalAlpha=1;const state=getState(),lit=['wishes','snow','gifts'].filter(k=>state.chapters[k]).length;
  if(lit){const reflection=ctx.createLinearGradient(0,h*.75,0,h);reflection.addColorStop(0,'#deb26e00');reflection.addColorStop(.7,'#deb26e11');reflection.addColorStop(1,'#deb26e00');ctx.fillStyle=reflection;ctx.fillRect(0,h*.75,w,h*.25);for(let i=0;i<12;i++){ctx.strokeStyle=`rgba(231,193,132,${.018+lit*.009})`;ctx.lineWidth=.5;const y=h*.84+i*4;ctx.beginPath();ctx.moveTo(w*.2+Math.sin(now/1700+i)*8,y);ctx.quadraticCurveTo(w*.55,y+Math.sin(now/1600+i)*2,w*.8,y);ctx.stroke();}}
  if(event){eventTime+=dt;stats.event=event;const time=eventTime;
   if(event==='finale'){
    const colors=['#e5ba81','#dae7e6','#a23145'],end=VillageScene.project('tree');
    for(let i=0;i<3;i++){const p=Math.max(0,Math.min(1,(time-i*.55)/2.8)),start=VillageScene.project(['wishes','snow','gifts'][i]),control=[(start[0]+end[0])/2,Math.min(start[1],end[1])-h*.18];const point=q=>[(1-q)**2*start[0]+2*(1-q)*q*control[0]+q*q*end[0],(1-q)**2*start[1]+2*(1-q)*q*control[1]+q*q*end[1]];
     ctx.strokeStyle=colors[i];ctx.shadowColor=colors[i];ctx.shadowBlur=12;ctx.lineWidth=1.5;ctx.beginPath();for(let n=0;n<=25;n++){const at=point(Math.max(0,p-.18)+n/25*Math.min(.18,p));n?ctx.lineTo(...at):ctx.moveTo(...at);}ctx.stroke();const at=point(p);ctx.fillStyle=colors[i];ctx.beginPath();ctx.arc(...at,3,0,Math.PI*2);ctx.fill();}ctx.shadowBlur=0;
   }else{
    const n=Math.floor(time/1.2);stats.bursts=Math.max(stats.bursts,n+1);for(let burst=Math.max(0,n-2);burst<=n;burst++){
     const age=time-burst*1.2;if(age<0||age>2.6)continue;const cx=w*(.18+(burst*37%65)/100),cy=h*(.2+(burst*17%23)/100),radius=Math.min(w,h)*.18*age;
     const colors=event==='christmas'?['#e0c08b','#b53e51','#f5e6bc']:['#e8c584','#f0e4d1','#b8d7d7'];ctx.globalAlpha=Math.max(0,1-age/2.6);
     for(let i=0;i<42;i++){const a=i*Math.PI*2/42+burst;ctx.strokeStyle=colors[burst%3];ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*radius*.78,cy+Math.sin(a)*radius*.78+age*age*18);ctx.lineTo(cx+Math.cos(a)*radius,cy+Math.sin(a)*radius+age*age*18);ctx.stroke();}
    }ctx.globalAlpha=1;
   }
  }
  if(flight){flight.elapsed+=dt;const p=Math.min(1,flight.elapsed/1.6),end=VillageScene.project(flight.name),x=(1-p)*w*.5+p*end[0],y=(1-p)*h*.85+p*end[1]-Math.sin(p*Math.PI)*h*.25;ctx.shadowBlur=20;ctx.shadowColor='#f7d18c';ctx.fillStyle='#fff0b8';ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;if(p===1)flight=null;}
  stats.frameMs=performance.now()-start;raf=requestAnimationFrame(draw);onFrame(raf);
 }
 function refresh(){cancelAnimationFrame(raf);raf=0;previous=0;stats.enabled=enabled();stats.paused=paused;stats.reason=document.hidden?'hidden':paused?'paused':mode==='off'?'disabled':mode==='auto'&&reduce.matches?'system-reduced-motion':!ctx?'canvas-unavailable':'running';if(enabled())raf=requestAnimationFrame(draw);else{ctx?.clearRect(0,0,w,h);onFrame(null);}}
 new ResizeObserver(resize).observe(host);resize();document.addEventListener('visibilitychange',refresh);reduce.addEventListener('change',refresh);refresh();
 window.RecoveryFX={setMode(value){if(['auto','full','reduced','off'].includes(value))mode=value;refresh();},pause(value){paused=!!value;refresh();},sendLight(name){if(['wishes','snow','gifts'].includes(name))flight={name,elapsed:0};},setEvent(value,offset=0){if(!['christmas','newyear'].includes(value)&&window.RecoveryCalendar?.stats().current)return;event=value;eventStart=performance.now()-offset;eventTime=offset/1000;stats.event=value;stats.bursts=0;refresh();},stats:()=>({...stats,mode,eventTime:Math.round(eventTime*100)/100,elapsed:performance.now()-eventStart}),stop(){cancelAnimationFrame(raf);paused=true;refresh();}};
 return {stats:()=>({...stats,profile:{enabled:enabled()},raf:!!raf}),stop:()=>RecoveryFX.stop()};
};
