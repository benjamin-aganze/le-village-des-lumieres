'use strict';
// Original 64-beat score and procedural foley. No samples, microphones or remote audio.
function setupAudio(){
 const button=document.querySelector('#sound-toggle'),volume=document.querySelector('#music-volume');volume.value=state.audioPreference.volume;
 let master,output,analyser,compressor,stream,timer=null,beat=0,mode='winter',room='wishes',lastStart=0,fadeTimer=null,seed=731;const voices=new Set(),effects=[];
 const hz=n=>440*Math.pow(2,(n-69)/12),phrases=[
 [67,69,71,74,72,71,69,null,67,64,67,69,71,null,69,null],
 [74,76,74,71,72,74,71,null,69,67,66,69,67,null,null,null],
 [71,74,76,79,78,76,74,null,72,71,69,67,69,null,74,null],
 [72,71,69,67,64,67,69,null,71,69,67,66,67,null,null,null]];
 const harmony=[[55,59,62],[52,55,59],[48,52,55],[50,54,57],[55,59,62],[50,54,57],[57,60,64],[50,54,57],[52,55,59],[47,50,54],[48,52,55],[55,59,62],[57,60,64],[50,54,57],[55,59,62],[55,59,62]];
 let ambientBus, gestureScope, lastGesture=-Infinity, score, bed, wanted=false, revision=0, starting=false;
 let explicitlyMuted=false,festiveStarted=0;
 try{explicitlyMuted=localStorage.getItem('village-musique-sourdine')==='1';}catch{}
 const festive=()=>mode==='christmas'||mode==='newyear';
 const mayPlay=()=>wanted||(festive()&&!explicitlyMuted&&Number(volume.value)>0);
 function rememberMute(value){explicitlyMuted=value;try{if(value)localStorage.setItem('village-musique-sourdine','1');else localStorage.removeItem('village-musique-sourdine');}catch{}}
 function ambientLevel(){
   if(!ambientBus)return;
   const gain=ambientBus.gain,t=audioContext.currentTime;
   gain.cancelScheduledValues(t);gain.setValueAtTime(gain.value,t);gain.linearRampToValueAtTime(festive()?0:1,t+.09);
 }
 function pendingSound(){return festive()&&!explicitlyMuted&&Number(volume.value)>0&&(audioContext?.state!=='running'||!!bed?.blocked());}
 function unlockParty(e){
   if(!e.isTrusted||e.repeat||document.hidden||!pendingSound()||e.target.closest?.('#sound-toggle,#music-volume,#event-sound,#event-close'))return;
   if(performance.now()-lastGesture<220)return;
   lastGesture=performance.now();start();
 }
 function watchGestures(){
   gestureScope?.abort();gestureScope=null;
   if(!festive())return;
   gestureScope=new AbortController();lastGesture=-Infinity;
   for(const type of ['pointerup','click','touchend','keydown'])document.addEventListener(type,unlockParty,{capture:true,passive:true,signal:gestureScope.signal});
   document.querySelector('#gift-audio')?.pause();
 }
 function celebration(next,offset=0){
   if(!['winter','christmas','newyear'].includes(next))return;
   const previous=mode;if(previous===next)return;mode=next;ambientLevel();watchGestures();if(festive())festiveStarted=performance.now()-offset;
   if(next==='winter'&&!wanted){if(previous!=='winter')quiet(true);bed?.season(next);return;}
   bed?.season(next,offset);
   if(festive()&&mayPlay()&&!soundEnabled&&!document.hidden)start();
 }
 function paint(){const audible=soundEnabled&&(!festive()||!!bed?.audible());button.setAttribute('aria-pressed',String(audible));button.setAttribute('aria-label',audible?'Mettre la musique en pause':'Écouter la musique');}
 function voice(f,t,duration,gain=.05,type='wood',pan=0,bus=master){if(voices.size>100)return;const osc=audioContext.createOscillator(),amp=audioContext.createGain(),filter=audioContext.createBiquadFilter(),panner=audioContext.createStereoPanner?.()||audioContext.createGain();if(type==='wood')osc.setPeriodicWave(audioContext.createPeriodicWave(new Float32Array(8),new Float32Array([0,1,.15,.07,.025,.015,.005,.002])));else osc.type=type==='pad'?'triangle':'sine';osc.frequency.setValueAtTime(f,t);filter.type='lowpass';filter.frequency.value=type==='pad'?1100:type==='wood'?2100:6000;if(panner.pan)panner.pan.value=pan;amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(Math.max(.0002,gain),t+(type==='pad'?.75:.025));amp.gain.exponentialRampToValueAtTime(.0001,t+duration);osc.connect(filter).connect(amp).connect(panner).connect(bus);osc.start(t);osc.stop(t+duration+.03);voices.add(osc);osc.onended=()=>{voices.delete(osc);osc.disconnect();filter.disconnect();amp.disconnect();panner.disconnect();};}
 function noise(duration,gain,frequency,band='lowpass'){const size=Math.ceil(audioContext.sampleRate*duration),buffer=audioContext.createBuffer(1,size,audioContext.sampleRate),data=buffer.getChannelData(0);let prior=0;for(let i=0;i<size;i++){seed=seed*16807%2147483647;const n=seed/1073741824-1;prior=.7*prior+.3*n;data[i]=(band==='lowpass'?prior:n)*Math.pow(1-i/size,1.8);}const src=audioContext.createBufferSource(),filter=audioContext.createBiquadFilter(),amp=audioContext.createGain();src.buffer=buffer;filter.type=band;filter.frequency.value=frequency;filter.Q.value=.8;amp.gain.value=gain;src.connect(filter).connect(amp).connect(master);src.start();voices.add(src);src.onended=()=>{voices.delete(src);src.disconnect();filter.disconnect();amp.disconnect();};}
 function note(index){if(festive()||!soundEnabled||audioContext?.state!=='running')return;const f=[523.25,587.33,659.25,783.99][index];if(!f)return;const t=audioContext.currentTime;[[1,.10],[2.756,.022],[4.07,.009]].forEach(([r,g])=>voice(f*r,t,2.4/r,g,'bell',index/6-.25));}
 function effect(type='touch'){if(festive()||!soundEnabled||audioContext?.state!=='running')return;effects.push({type,room,at:performance.now()});if(effects.length>100)effects.shift();const t=audioContext.currentTime;if(type==='touch')type=room==='snow'?'crystal':room==='gifts'?'wood':'paper';if(type==='rotate')type=room==='snow'?'crystal':room==='gifts'?'wood':'seal';
 if(type==='paper'||type==='ribbon'||type==='wrap'){noise(type==='wrap'?.6:.25,type==='ribbon'?.035:.06,type==='ribbon'?1700:3200,'bandpass');if(type==='wrap')voice(150,t,.2,.025,'wood');}
 else if(type==='door'){noise(.7,.07,650);voice(90,t,.45,.08,'wood');voice(220,t+.08,.6,.015,'sine');}
 else if(type==='snowstep'){noise(.42,.11,1250,'bandpass');voice(70,t,.18,.025,'wood');}
 else if(type==='seal'||type==='wood'){voice(type==='seal'?115:185,t,.22,.11,'wood');voice(290,t+.02,.18,.025,'wood');noise(.15,.035,1400);}
 else if(type==='crystal'||type==='lantern'){voice(type==='crystal'?1174.66:880,t,1.3,.05,'bell');voice(type==='crystal'?2349.32:1760,t,1.1,.012,'bell');if(type==='lantern')noise(.3,.03,700);}
 else if(type==='fireplace'){noise(.8,.025,550);noise(.1,.017,2100,'bandpass');}
 else if(['complete','finale','remise'].includes(type)){const ns=type==='finale'?[67,71,74,79]:[67,71,74];ns.forEach((n,i)=>voice(hz(n),t+i*.19,2.8,.065,'wood',(i-1)*.2));}
 }
 function scoreVoice(f,t,d,g,type,pan){voice(f,t,d,g,type,pan,score);}
 function tick(){if(festive()||!soundEnabled||document.hidden||audioContext?.state!=='running')return;const t=audioContext.currentTime+.025,index=beat%64,phrase=phrases[Math.floor(index/16)],n=phrase[index%16],h=harmony[Math.floor(index/4)],cycle=Math.floor(beat/64),bright=room==='snow',cozy=['studio','santa','gifts'].includes(room);if(index%4===0){h.forEach((m,i)=>scoreVoice(hz(m-12),t,5.2,.019,'pad',(i-1)*.35));scoreVoice(hz(h[0]-12),t,2,.036,'wood',-.1);}if(n!==null){scoreVoice(hz(n),t,phrase[(index+1)%16]===null?2.5:1.7,.064,bright?'sine':'wood',-.15);if(index%4===0||bright)scoreVoice(hz(n+12),t+.055,2.6,.018,'bell',.32);}if(cycle%2&&index%8===4)scoreVoice(hz(h[1]+12),t+.12,2.4,.018,'sine',.3);if(cozy&&index%12===0)effect('fireplace');if(mode!=='winter'&&index%4===2)scoreVoice(hz(h[2]+24),t,2.4,.025,'bell',.4);beat++;}
 function stop(){clearInterval(timer);timer=null;for(const v of voices)try{v.stop();}catch{}voices.clear();}
 function fadeOut(suspend=false){clearInterval(timer);timer=null;clearTimeout(fadeTimer);if(!audioContext||!output)return;output.gain.cancelScheduledValues(audioContext.currentTime);output.gain.setTargetAtTime(0,audioContext.currentTime,.16);fadeTimer=setTimeout(async()=>{stop();if(suspend&&audioContext.state==='running')await audioContext.suspend();},800);}
 function setupGraph() {
   master=audioContext.createGain();compressor=audioContext.createDynamicsCompressor();compressor.threshold.value=-18;compressor.ratio.value=3;analyser=audioContext.createAnalyser();analyser.fftSize=1024;score=audioContext.createGain();score.connect(master);master.connect(compressor);const reverb=audioContext.createConvolver(),wet=audioContext.createGain(),length=Math.floor(audioContext.sampleRate*1.6),impulse=audioContext.createBuffer(2,length,audioContext.sampleRate);for(let channel=0;channel<2;channel++){const data=impulse.getChannelData(channel);for(let i=0;i<length;i++){seed=seed*16807%2147483647;data[i]=(seed/1073741824-1)*Math.pow(1-i/length,3)*.3;}}reverb.buffer=impulse;wet.gain.value=.19;master.connect(reverb).connect(wet).connect(compressor);output=audioContext.createGain();ambientBus=audioContext.createGain();ambientBus.gain.value=festive()?0:1;compressor.connect(ambientBus).connect(output).connect(analyser);analyser.connect(audioContext.destination);
   output.gain.value=0;bed=createVillageMusicBed(audioContext,output,score,paint);
   bed.season(mode,festive()?performance.now()-festiveStarted:0);
   audioContext.addEventListener('statechange',()=>{
     if(audioContext.state!=='running'){
       starting=false;soundEnabled=false;stop();bed.stop();paint();
     } else if(mayPlay() && !document.hidden && !starting && !soundEnabled) start();
   });
 }
 function quiet(suspend) {
   revision++;starting=false;soundEnabled=false;
   bed?.stop(true);fadeOut(suspend);paint();
 }
 async function start() {
   const token=++revision;starting=true;
   clearTimeout(fadeTimer);
   try {
     if(!audioContext || audioContext.state==='closed'){
       try { if(navigator.audioSession) navigator.audioSession.type='playback'; } catch {}
       audioContext=new(window.AudioContext||window.webkitAudioContext)();
       master=null;
     }
     const resumed=audioContext.resume();
     if(!master) setupGraph();
     bed.start();
     await resumed;
     if(token!==revision || !mayPlay() || document.hidden) return;
     if(audioContext.state!=='running') throw Error('audio interrupted');
     stop();soundEnabled=true;
     master.gain.setValueAtTime(2.6,audioContext.currentTime);
     output.gain.cancelScheduledValues(audioContext.currentTime);
     output.gain.setTargetAtTime(Number(volume.value),audioContext.currentTime,.08);
     lastStart=performance.now();tick();timer=setInterval(tick,620);paint();
   } catch {
     if(token!==revision)return;
     if(festive()){quiet(false);return;}
     wanted=false;quiet(false);showToast('Le son est en pause. Touchez Musique pour réessayer.');
   } finally { if(token===revision) starting=false; }
 }
 document.addEventListener('play',e=>{if(festive()&&e.target.id==='gift-audio')e.target.pause();},true);
 button.onclick=()=>{
   if(soundEnabled || starting){rememberMute(true);wanted=false;quiet(true);}
   else {
     rememberMute(false);wanted=true;
     if(Number(volume.value)===0){volume.value=.25;state.audioPreference.volume=.25;}
     start();
   }
   state.audioPreference.enabled=wanted;saveState();
 };
 volume.oninput=()=>{
   const value=Number(volume.value);state.audioPreference.volume=value;
   if(!value){rememberMute(true);wanted=false;state.audioPreference.enabled=false;quiet(true);}
   else if(output && soundEnabled){output.gain.cancelScheduledValues(audioContext.currentTime);output.gain.setTargetAtTime(value,audioContext.currentTime,.04);}
   saveState();
 };
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden) quiet(true);
   else if(mayPlay()) start();
 });
 const rms=()=>{if(!analyser)return 0;const data=new Float32Array(analyser.fftSize);analyser.getFloatTimeDomainData(data);return Math.sqrt(data.reduce((v,x)=>v+x*x,0)/data.length);};window.VillageAudio={enabled:()=>soundEnabled,setCelebration:celebration,offerCelebrationSound:pendingSound,enableCelebration(){if(pendingSound()&&!document.hidden)start();},setFestive(on){mode=on?'newyear':'winter';bed?.season(mode);},setRoom(next){const changed=room!==next;room=next;if(output&&soundEnabled&&!festive()){const t=audioContext.currentTime;output.gain.cancelScheduledValues(t);output.gain.setTargetAtTime(Number(volume.value)*.65,t,.15);output.gain.setTargetAtTime(Number(volume.value),t+.45,.3);if(changed&&next==='studio')effect('wood');}},note,effect,stats:()=>({enabled:soundEnabled,state:audioContext?.state||'not-created',volume:Number(volume.value),music:bed?.stats()||null,ambientGain:ambientBus?.gain.value??0,voices:voices.size,timer:timer!==null,rms:rms(),room,celebration:mode,lastStart,outputGain:output?.gain.value||0,fadeSeconds:.8,scoreBeat:beat,scoreBeats:64,scoreSeconds:39.68,foley:effects.slice(-20)}),stream:()=>{if(!analyser||!audioContext.createMediaStreamDestination)return;if(!stream){stream=audioContext.createMediaStreamDestination();analyser.connect(stream);}return stream.stream;}};paint();
}

function setupCountdown(){
 const host=document.querySelector('.countdown'), caption=host.querySelector(':scope > span');
 const timer=host.querySelector('[role=timer]');
 const message=document.createElement('div');
 message.className='feast-message';
 message.innerHTML='<h2><span></span> <em></em></h2><p></p>';
 const sky=document.createElement('div');
 sky.className='feast-sky';sky.setAttribute('aria-hidden','true');
 // Paint once per size. Only three transparent planes move during the visit.
 const planes=Array.from({length:3},()=>sky.appendChild(document.createElement('canvas')));
 // The fine dust travels independently. Stars and halos keep their optical planes.
 let drops=[],rainContext,rainWidth=0,rainHeight=0,frameId=null,lastFrame=0,rainTime=0;
 function drawRain(){
  if(!rainContext)return;
  rainContext.clearRect(0,0,rainWidth,rainHeight);
  for(const drop of drops){
   const phase=(drop.phase+rainTime*drop.speed/rainHeight)%1;
   const y=phase*rainHeight;
   const x=drop.x+Math.sin(phase*4+drop.angle)*drop.drift;
   const edge=Math.min(1,phase*12,(1-phase)*10);
   rainContext.globalAlpha=drop.light*edge*(.8+.2*Math.sin(rainTime*1.8+drop.angle));
   rainContext.fillStyle=drop.color;rainContext.beginPath();
   rainContext.arc(x,y,drop.radius,0,Math.PI*2);rainContext.fill();
  }
 }
 function advance(timestamp){
  if(lastFrame)rainTime+=Math.min(timestamp-lastFrame,80)/1000;
  lastFrame=timestamp;drawRain();frameId=requestAnimationFrame(advance);
 }
 function setRain(active){
  if(active && frameId===null)frameId=requestAnimationFrame(advance);
  if(!active && frameId!==null){cancelAnimationFrame(frameId);frameId=null;lastFrame=0;}
 }
 const paintPearls=()=>{
  const width=sky.clientWidth,height=sky.clientHeight;
  if(!width||!height)return;
  const scale=Math.min(window.devicePixelRatio||1,2);
  drops=[];rainWidth=width;rainHeight=height;
  planes.forEach((canvas,depth)=>{
   canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);
   const ctx=canvas.getContext('2d');if(!ctx)return;
   ctx.scale(scale,scale);
   let seed=7381+depth*991;
   const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
   const count=Math.ceil(Math.sqrt(width*height)/[2.3,7,39][depth]);
   for(let i=0;i<count;i++){
    const u=random(),v=random(),x=u*width;
    const y=(i%3===0?v:.13+.68*u+.13*Math.sin(u*7)+(v-.5)*.7)*height;
    const strength=.48+.52*Math.abs(2*u-1);
    ctx.globalAlpha=depth===1 ? .78+.22*random() : strength*(.55+.45*random());
    if(depth===0){
     rainContext=ctx;
     drops.push({x,phase:(y/height+1)%1,angle:random()*Math.PI*2,drift:2+random()*8,
      speed:7+random()*18,radius:.45+random()*1.05,light:ctx.globalAlpha,color:i%4?'#f3c98e':'#fff5d8'});
     continue;
    }
    const radius=depth===1?3+12*random():10+22*random();
    const glow=ctx.createRadialGradient(x,y,0,x,y,radius);
    glow.addColorStop(0,depth===1?'#fff9db':'#f5c48f57');
    glow.addColorStop(depth===1?.20:.72,depth===1?'#f9dca984':'#d5a06230');
    glow.addColorStop(1,'#d9a06300');ctx.fillStyle=glow;
    ctx.fillRect(x-radius,y-radius,2*radius,2*radius);
    if(depth===1){
     ctx.save();ctx.translate(x,y);ctx.rotate((random()-.5)*.35);
     ctx.fillStyle='#fff1c8';ctx.beginPath();
     for(let j=0;j<16;j++){
      const a=j*Math.PI/8,r=j%2?radius*.105:radius*(j%4?.39:1);
      const px=Math.cos(a)*r,py=Math.sin(a)*r;
      if(j===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
     }
     ctx.closePath();ctx.fill();ctx.restore();
    }
   }
  });
  drawRain();
 };
 new ResizeObserver(paintPearls).observe(sky);
 host.append(sky,message);
 const digits=['jours','heures','minutes','secondes'].map(label=>{
  const unit=document.createElement('span'),value=document.createElement('b'),small=document.createElement('small');
  small.textContent=label;unit.append(value,small);timer.append(unit);return value;
 });
 let visible=false;
 const full=()=>{const mode=document.documentElement.dataset.effects||'auto';return mode==='full'||(mode==='auto'&&!matchMedia('(prefers-reduced-motion: reduce)').matches);};
 function render(){
  if(!window.RecoveryCalendar)return;
  const date=RecoveryCalendar.now(), state=RecoveryCalendar.bannerAt(date);
  const active=visible&&!document.hidden&&full()&&!document.documentElement.dataset.celebration&&document.documentElement.dataset.ambiencePaused!=='true';
  host.dataset.shimmer=active?'on':'off';setRain(active);
  const holiday=!state.target,changed=host.dataset.feast!==state.kind || host.dataset.feastYear!==String(state.year);
  if(changed){
   if(active && host.dataset.feast){
    const previous=message.hidden?[caption,timer]:[message];
    const box=host.getBoundingClientRect();
    previous.forEach(node=>{
     const rect=node.getBoundingClientRect(), ghost=document.createElement('div');
     ghost.className='feast-departure';
     ghost.setAttribute('aria-hidden','true');ghost.inert=true;
     ghost.textContent=node===timer?digits.map(n=>n.textContent).join('  ·  '):node.textContent;
     ghost.style.left=(rect.left-box.left)+'px';ghost.style.top=(rect.top-box.top)+'px';
     ghost.style.width=rect.width+'px';host.append(ghost);
     const fade=ghost.animate([{opacity:.48},{opacity:0}],{duration:200});
     fade.onfinish=fade.oncancel=()=>ghost.remove();
    });
   }
   host.dataset.feast=state.kind;host.dataset.feastYear=String(state.year);
   const christmas=state.kind.includes('christmas');
   const label=holiday?(christmas?'Joyeux Noël':'Bonne année'):(christmas?'Jusqu’à Noël':'Jusqu’au Nouvel An');
   host.setAttribute('aria-label',label+' '+state.year);
   caption.hidden=timer.hidden=holiday;message.hidden=!holiday;
   if(holiday){
    message.querySelector('span').textContent=label;message.querySelector('em').textContent=state.year;
    message.querySelector('p').textContent=christmas?'Que la lumière de cette nuit accompagne vos plus beaux souhaits.':'Une nouvelle année, mille lumières à partager.';
   }else{caption.firstChild.nodeValue=label+' · ';caption.lastElementChild.textContent=state.year;}
   if(active)(holiday?message:caption).animate?.([{opacity:.35,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:480});
  }
  if(!holiday){
   const secs=Math.max(0,Math.ceil((state.target-date)/1000));
   [Math.floor(secs/86400),Math.floor(secs/3600)%24,Math.floor(secs/60)%60,secs%60].forEach((v,i)=>{
    const text=String(v).padStart(2,'0');if(digits[i].textContent===text)return;
    digits[i].textContent=text;
    if(active)digits[i].animate?.([{opacity:.7,transform:'translateY(-2px)'},{opacity:1,transform:'none'}],{duration:240});
   });
  }
 }
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;render();}).observe(host);
 new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['data-effects','data-celebration','data-ambience-paused']});
 render();setInterval(()=>{if(!document.hidden)render();},1000);
 document.addEventListener('visibilitychange',render);window.addEventListener('pageshow',render);
}
