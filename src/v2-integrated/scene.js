'use strict';
// One photographic source per framing. Light passes reuse that exact geometry.
window.VillageScene=(()=>{
 const frame=document.querySelector('#scene-frame'),svg=document.querySelector('#photo-village'),base=svg.querySelector('#photo-base'),incoming=svg.querySelector('#photo-incoming'),lights=svg.querySelector('#living-lights'),notice=document.querySelector('#scene-media-status');
 const mobile=matchMedia('(max-width:900px)'),reduced=matchMedia('(prefers-reduced-motion:reduce)'),cache=new Map();
 const names={wishes:'post',snow:'workshop',gifts:'chalet',santa:'santa',tree:'village'};
 let world=null,current='village',token=0,movement=null,W=1672,H=941,resolvePending=null;
 const evidence={transitions:[],media:[],active:false,readyMs:0,lighting:'aligned image masks, not a physically relit OFF master'};
 const anchors=()=>mobile.matches?{wishes:[.23,.53],snow:[.42,.50],gifts:[.90,.54],tree:[.64,.51]}:{wishes:[.265,.61],snow:[.47,.53],gifts:[.94,.54],tree:[.64,.55]};
 const asset=k=>`v2-integrated/assets/${k}-${mobile.matches?'mobile':'desktop'}.avif`;
 const calm=()=>document.hidden||(reduced.matches&&document.documentElement.dataset.effects!=='full')||['off','reduced'].includes(document.documentElement.dataset.effects)||document.documentElement.dataset.ambiencePaused==='true';
 const opening=document.querySelector('.scene-opening img');
 function preload(k,fullFrame=false){
  const native=k==='village'&&!fullFrame;
  const url=asset(k),key=native?(opening.currentSrc||opening.src):new URL(url,document.baseURI).href;
  if(!cache.has(key)){
   const image=native?opening:new Image();
   if(!native)image.src=url;
   const decode=window.VillagePhotoDecode ? window.VillagePhotoDecode(image) : image.decode().then(()=>image.currentSrc||image.src);
   cache.set(key,decode.then(source=>{evidence.media.push(source);return source;}).catch(error=>{cache.delete(key);throw error;}));
  }
  return cache.get(key);
 }
 function setBase(k,url){if(k==='village')base.removeAttribute('href');else base.setAttribute('href',url);}
 function project(key){const a=anchors()[key]||anchors().tree,s=Math.max(frame.clientWidth/W,frame.clientHeight/H);return [(frame.clientWidth-W*s)/2+a[0]*W*s,(frame.clientHeight-H*s)/2+a[1]*H*s];}
 function markers(){document.querySelectorAll('[data-scene-action]').forEach(b=>{const p=project(b.dataset.sceneAction);b.style.left=p[0]+'px';b.style.top=p[1]+'px';b.hidden=current!=='village';});}
 function masks(){
  W=mobile.matches?941:1672;H=mobile.matches?1672:941;svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  for(const i of [base,incoming]){i.setAttribute('width',W);i.setAttribute('height',H);}
  lights.replaceChildren();const ns='http://www.w3.org/2000/svg';
  for(const [key,[x,y]]of Object.entries(anchors())){
   const group=document.createElementNS(ns,'g'),mask=document.createElementNS(ns,'mask'),shape=document.createElementNS(ns,'ellipse'),image=document.createElementNS(ns,'image');
   mask.id='integrated-light-'+key;mask.setAttribute('maskUnits','userSpaceOnUse');mask.setAttribute('x',0);mask.setAttribute('y',0);mask.setAttribute('width',W);mask.setAttribute('height',H);
   shape.setAttribute('cx',x*W);shape.setAttribute('cy',(y-.12)*H);shape.setAttribute('rx',(key==='tree'?.14:.12)*W);shape.setAttribute('ry',(key==='tree'?.32:.17)*H);shape.setAttribute('fill','white');shape.setAttribute('filter','url(#light-soft)');mask.append(shape);
   image.setAttribute('width',W);image.setAttribute('height',H);image.setAttribute('mask',`url(#${mask.id})`);group.dataset.stage=key;group.append(mask,image);lights.append(group);
  }
 }
 function lighting(){
  let count=0;
  for(const group of lights.children){
   const done=Boolean(world?.chapters[group.dataset.stage]);
   if(done)count++;
   const visible=done&&current==='village';
   group.style.display=visible?'':'none';
   if(visible&&!group.lastElementChild.hasAttribute('href'))group.lastElementChild.setAttribute('href',asset('village'));
  }
  frame.dataset.lights=String(count);
 }
 async function show(k,duration=1800){
  const id=++token;movement?.cancel();resolvePending?.();resolvePending=null;const from=current;
  const url=await preload(k,k==='village'&&from!==k&&duration>0&&!calm());if(id!==token)return;
  if(!duration||calm()||from===k){setBase(k,url);incoming.setAttribute('opacity',0);current=k;lighting();markers();return;}
  incoming.setAttribute('href',url);incoming.setAttribute('opacity',1);lights.style.opacity='0';evidence.active=true;
  const record={from,to:k,started:performance.now(),duration,frames:0};evidence.transitions.push(record);
  movement=incoming.animate([{opacity:0,clipPath:'inset(0 100% 0 0)'},{opacity:1,clipPath:'inset(0 0 0 0)'}],{duration,easing:'cubic-bezier(.22,1,.36,1)',fill:'both'});
  await new Promise(resolve=>{resolvePending=resolve;movement.finished.then(resolve,resolve);});if(id!==token)return;
  setBase(k,url);current=k;incoming.setAttribute('opacity',0);movement.cancel();movement=null;resolvePending=null;lights.style.opacity='';lighting();markers();evidence.active=false;record.finished=performance.now();
 }
 async function focusPlace(place='overview',options={}){
  if(place!=='overview'&&!names[place])return;
  // Load the interior while the dedicated threshold is shown; no blurry zoom.
  if(options.close&&names[place])try{await preload(names[place]);}catch{notice.hidden=false;notice.textContent='Le décor ne se charge pas ; la mission reste disponible.';}
  const shot=options.close&&place==='wishes'?'approach':'village';
  try{await show(shot,options.instant?0:options.close?1900:1700);notice.hidden=true;}catch{notice.hidden=false;notice.textContent='Le décor est indisponible. Les commandes des lieux restent utilisables.';}
 }
 async function render(s){world=s;frame.dataset.mediaReady='false';try{await preload('village');lighting();frame.classList.add('cinema-ready');notice.hidden=true;}catch{notice.hidden=false;notice.textContent='Le décor ne se charge pas ; utilisez les commandes des lieux.';}frame.dataset.mediaReady='true';evidence.readyMs=performance.now();markers();}
 masks();new ResizeObserver(markers).observe(frame);mobile.addEventListener('change',()=>{masks();base.removeAttribute('href');current='village';if(world)render(world);});
 document.querySelectorAll('[data-camera]').forEach(b=>b.onclick=()=>focusPlace(b.dataset.camera));
 document.addEventListener('visibilitychange',()=>{if(document.hidden)focusPlace('overview',{instant:true});});
 return {render,focusPlace,project,evidence,get box(){return [0,0,W,H];}};
})();
