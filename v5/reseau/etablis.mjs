import {openCreative} from './studio-final.mjs';
import {noteGame} from './carnet.mjs';
import {box,pair,packing,optics,trace,opticHint} from './instruments.mjs';
import {instrumentLight,pauseControl} from './ambiance.mjs';
const visits=new Map();
const names=['velours','satin','lin','brocart'];
const colors=['#8e3444','#346651','#806433','#456484'];
export function mountBench(host,back,kind){
  const prism=kind==='prisme',memo=visits.get(kind)??{round:0};visits.set(kind,memo);
  const title=prism?'Le Prisme des Lumières':'L’Art des Présents';
  host.innerHTML='<button data-back>← Revenir</button><header class="entete"><div class="chroma" aria-hidden="true"></div><div class="titre"><small></small><h1 id="reseau-title"></h1><p></p></div></header><section class="console"><h2 tabindex="-1"></h2><div class="instrument-grid"></div><div class="outils"><button data-turn></button><button data-undo>Annuler</button><button data-hint>Indice</button><button data-next>Configuration suivante</button><button data-editer>Composer une édition</button><button data-pattern>Exporter le tissage PNG</button></div><p role="status"></p><small>Reprise dans cet onglet jusqu’au rechargement.</small></section>';
  const q=s=>host.querySelector(s),grid=q('.instrument-grid');
  const scene=document.createElement('img');scene.src='/v2-integrated/assets/'+(prism?'workshop-thumb':'chalet-thumb')+'.avif';
  scene.alt=prism?'La verrière de l’atelier':'La table et le foyer du Chalet';q('.entete').append(scene);
  grid.dataset.instrument=kind;
  q('h1').textContent=title;q('small').textContent=prism?'Atelier d’Éloi':'Chalet d’Alba';
  q('.titre p').textContent=prism?'Tournez les miroirs pour guider le rayon depuis le bord gauche jusqu’au cristal. Chaque face réfléchit le faisceau à angle droit.':'Tapissez le coffret de rubans longs de deux cases. Recouvrez tout le bois libre en laissant les ferrures dégagées.';
  const dispose=instrumentLight(q('.chroma'),prism?'givre':'noel');
  let plan;const status=s=>q('[role=status]').textContent=s;
  function setPlan(){
    plan=prism?optics(memo.round):box(memo.round);
    memo.settings??=prism?plan.mirrors.map(()=>0):[];memo.history??=[];memo.vertical??=false;
    q('h2').textContent='Configuration '+(memo.round%3+1)+' sur 3'+(memo.round>=3?' · revisitée':'');
    grid.style.setProperty('--cols',plan.width);grid.replaceChildren();
    for(let i=0;i<plan.width*plan.height;i++){
      const control=prism?plan.mirrors.includes(i):!plan.blocked.includes(i);
      const el=document.createElement(control?'button':'span');if(control)el.onclick=()=>play(i);
      grid.append(el);
    }
    paint();
  }
  function paint(){
    const result=prism?trace(plan,memo.settings):null;
    const won=prism?result.win:memo.settings.length*2+plan.blocked.length===plan.width*plan.height;
    Array.from(grid.querySelectorAll(':scope > :is(button,span)')).forEach((el,i)=>{
      const mirror=prism?plan.mirrors.indexOf(i):-1,material=prism?-1:memo.settings.findIndex(p=>p.includes(i));
      const lit=prism&&result.path.includes(i);
      if(el.dataset.lit!==String(Boolean(lit)))el.dataset.lit=String(Boolean(lit));if(!prism)el.style.backgroundColor=material>=0?colors[material%4]:'';
      const glyph=prism?(mirror>=0?(memo.settings[mirror]?'╲':'╱'):i===plan.target?'◇':lit?'•':'·'):(plan.blocked.includes(i)?'◆':material>=0?String(material+1):'+');
      if(el.textContent!==glyph)el.textContent=glyph;
      el.setAttribute('aria-label','Case '+(i+1)+' · '+(prism?(mirror>=0?'miroir '+el.textContent:i===plan.target?'cristal':'verre')+(lit?' éclairé':''):material>=0?'ruban '+names[material%4]:plan.blocked.includes(i)?'ferrure':'bois libre'));
      if(el.tagName==='BUTTON')el.disabled=won;
    });
    if(prism){
      const ns='http://www.w3.org/2000/svg',svg=grid.querySelector('svg')||document.createElementNS(ns,'svg'),line=svg.firstElementChild||document.createElementNS(ns,'polyline');
      svg.setAttribute('viewBox','0 0 '+plan.width+' '+plan.height);svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');
      const points=['0,0.5',...result.path.map(i=>(i%plan.width+0.5)+','+(Math.floor(i/plan.width)+0.5))];
      if(result.exit)points.push(result.exit.join(','));
      line.setAttribute('points',points.join(' '));line.setAttribute('fill','none');line.setAttribute('stroke','#b8f6ff');line.setAttribute('stroke-width','.055');if(!svg.isConnected){svg.append(line);grid.append(svg);}
    }
    q('[data-turn]').hidden=prism;q('[data-turn]').disabled=won;q('[data-turn]').textContent='Sens du ruban · '+(memo.vertical?'vertical':'horizontal');
    q('[data-undo]').disabled=!memo.history.length;q('[data-next]').hidden=!won;q('[data-pattern]').hidden=prism||!won;q('[data-editer]').hidden=!won;
    if(won)status(prism?'Le cristal reçoit le faisceau. Éloi referme le boîtier de verre.':'Chaque ruban a sa place. Le motif du coffret est prêt à offrir.');
    noteGame(kind,memo.round,won);return won;
  }
  function play(cell){
    let next;
    if(prism){next=[...memo.settings];const i=plan.mirrors.indexOf(cell);next[i]=1-next[i];}
    else{
      const piece=pair(plan,cell,memo.vertical);
      if(!piece||piece.some(c=>memo.settings.flat().includes(c))){status('Ce ruban chevauche le bord, une ferrure ou une pièce déjà posée.');return;}
      next=[...memo.settings,piece];
    }
    memo.history.push(memo.settings);if(memo.history.length>64)memo.history.shift();memo.settings=next;status(prism?'Le faisceau suit la nouvelle orientation.':'Ruban posé.');
    const win=paint();if(prism&&!win){const beam=trace(plan,memo.settings);status(beam.exit?'Le rayon quitte le coffret après la case '+(beam.path.at(-1)+1)+'. Le cristal reste éteint.':'Le rayon revient sur lui-même. Orientez une face du circuit.');}
    if(window.VillageAudio?.enabled())VillageAudio.effect(win?'crystal':prism?'seal':'wood');
    if(win)q('[data-next]').focus();
  }
  q('[data-turn]').onclick=()=>{memo.vertical=!memo.vertical;paint();};
  q('[data-undo]').onclick=()=>{memo.settings=memo.history.pop();status('Dernier geste annulé.');paint();};
  q('[data-hint]').onclick=()=>{
    if(q('[data-next]').hidden===false){status(prism?'Le cristal reçoit déjà le rayon.':'Tous les rubans sont en place.');return;}
    if(prism){const i=opticHint(plan,memo.settings);status('Suivez le rayon vers le miroir de la case '+(plan.mirrors[i]+1)+'. Tournez cette face.');}
    else{const path=packing(plan,memo.settings);status(path?'Un ruban peut relier les cases '+(path[0][0]+1)+' et '+(path[0][1]+1)+'.':'Ces rubans isolent une case. Annulez le dernier placement pour rouvrir le passage.');}
  };
  q('[data-editer]').onclick=()=>{
    const xy=i=>[(i%plan.width+.5)/plan.width,(Math.floor(i/plan.width)+.5)/plan.height];
    const path=prism?trace(plan,memo.settings).path:[],pairs=prism?path.slice(1).map((n,i)=>[path[i],n]):memo.settings;
    const lines=pairs.map(([a,b])=>[...xy(a),...xy(b),prism?1:5]);
    openCreative({kind,version:1,origin:JSON.stringify([memo.round,memo.settings]),lines,caption:prism?'Le chemin du cristal':'Le tissage d’Alba'});
  };
  q('[data-pattern]').onclick=()=>{
    const canvas=document.createElement('canvas');canvas.width=plan.width*120;canvas.height=plan.height*120;const ctx=canvas.getContext('2d');ctx.fillStyle='#332329';ctx.fillRect(0,0,canvas.width,canvas.height);
    memo.settings.forEach(([a,b],i)=>{const x=a%plan.width*120,y=Math.floor(a/plan.width)*120,w=b-a===1?240:120,h=b-a===1?120:240;ctx.fillStyle=colors[i%4];ctx.fillRect(x+4,y+4,w-8,h-8);ctx.strokeStyle='#ead29d';ctx.strokeRect(x+12,y+12,w-24,h-24);});
    const link=document.createElement('a');link.download='coffret-'+(memo.round+1)+'.png';link.href=canvas.toDataURL();link.click();
  };
  q('[data-next]').onclick=()=>{memo.round++;delete memo.settings;memo.history=[];status('');setPlan();q('h2').focus();};
  q('[data-back]').onclick=back;setPlan();pauseControl(host,memo,'.console',paused=>q('.chroma').dataset.gamePaused=String(paused));return dispose;
}
