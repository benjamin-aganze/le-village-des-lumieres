import {openCreative} from './studio-final.mjs';
import {noteGame} from './carnet.mjs';
import {instrumentLight,pauseControl} from './ambiance.mjs';

const names=['Mira','Éloi','Alba','Le veilleur'];
const seals=['la comète','la clef','la cloche','le sapin'];
const voices=['Au dos du bordereau de Mira','Dans le carnet taché de cire','Sous le rabat marqué de givre'];
const fragments=['« Je garde la première étincelle pour votre fenêtre. »','« Le moulin a tourné toute la nuit pour nous. »','« J’ai retrouvé le ruban au fond de la boîte. »','« Une lampe brûle encore là-haut. »'];
const endings=['Mira glisse le billet sous la balance. La première tournée peut partir.',
  'Éloi ouvre la verrière. Le billet lui donne enfin l’heure du premier feu.',
  'Alba dénoue le ruban. Dans la doublure se trouve le souhait que personne ne réclamait.',
  'Le veilleur monte au beffroi. Pour la première fois, quelqu’un a pensé à sa fenêtre.'];
const memory={round:0,picks:[],solved:false};
export function dossier(round){
  const n=round===0?3:4;
  // Factoradic unranking enumerates each delivery order exactly once per cycle.
  const pool=Array.from({length:n},(_,i)=>i),order=[];let index=round;
  while(pool.length){const slot=index%pool.length;index=Math.floor(index/pool.length);order.push(pool.splice(slot,1)[0]);}
  const constraints=order.slice(1).map((to,i)=>({from:order[i],to,gap:1}));
  if(n===4){constraints[1]={from:order[0],to:order[2],gap:2};constraints.reverse();}
  return {n,constraints};
}
export function assess(picks,plan){
  if(picks.length!==plan.n || picks.some(v=>!Number.isInteger(v)||v<0||v>=plan.n))return 'Attribuez chaque pli avant de sceller la tournée.';
  if(new Set(picks).size!==plan.n)return 'Chaque destinataire attend un seul pli. Deux enveloppes portent le même nom.';
  for(const c of plan.constraints){
    if(picks.indexOf(c.to)-picks.indexOf(c.from)!==c.gap)return clue(c);
  }
  return '';
}
const clue=c=>c.gap===1?names[c.to]+' reçoit son pli juste après '+names[c.from]+'.':'Un seul arrêt sépare '+names[c.from]+' de '+names[c.to]+', dans cet ordre.';
export function mountMail(host,back){
  host.innerHTML='<button data-back>← Revenir</button><header class="entete"><div class="chroma" aria-hidden="true"></div><div class="titre"><small>Poste de Mira</small><h1 id="reseau-title">Le Secret des Correspondances</h1><p>Le gel a effacé les adresses. Les cachets gardent l’ordre de la tournée. Croisez les témoignages pour rendre chaque pli à son destinataire.</p></div><img alt="La Poste de Mira"></header><section class="console"><h2 tabindex="-1"></h2><ol data-notes></ol><div data-orders></div><div class="outils"><button data-check>Sceller la tournée</button><button data-hint>Relire un indice</button><button data-editer>Éditer la lettre retrouvée</button><button data-round>Ouvrir le dossier suivant</button></div><p role="status"></p><small>La tournée reste sur cette page jusqu’au rechargement.</small></section>';
  host.querySelector('.entete img').src=document.documentElement.dataset.materials==='public'?'/v5/reseau/photos/post-desktop.jpg':'/v5/design-system/media/mira.webp';
  const q=s=>host.querySelector(s),dispose=instrumentLight(q('.chroma'),'laiton');
  let plan;
  const status=s=>q('[role=status]').textContent=s;
  function render(){
    noteGame("courrier",memory.round,memory.solved);plan=dossier(memory.round);q('h2').textContent='Dossier '+(memory.round+1)+' · '+plan.n+' plis';
    q('[data-notes]').replaceChildren(...plan.constraints.map((c,i)=>{const li=document.createElement('li');li.textContent=voices[i]+' — '+clue(c);return li;}));
    q('[data-orders]').replaceChildren(...Array.from({length:plan.n},(_,i)=>{
      const label=document.createElement('label');label.textContent='Arrêt '+(i+1)+' · cachet de '+seals[i]+' ';
      const excerpt=document.createElement('p');excerpt.textContent=fragments[(i+memory.round)%fragments.length];label.append(excerpt);
      const menu=document.createElement('select');menu.add(new Option('Choisir',''));names.slice(0,plan.n).forEach((name,k)=>menu.add(new Option(name,k)));
      menu.value=memory.picks[i]??'';menu.disabled=memory.solved;
      menu.onchange=()=>{memory.picks[i]=menu.value===''?-1:Number(menu.value);status('Attribution modifiée.');if(window.VillageAudio?.enabled())VillageAudio.effect('wood');};label.append(menu);return label;
    }));
    q('[data-editer]').hidden=!memory.solved;q('[data-round]').hidden=!memory.solved;q('[data-check]').disabled=q('[data-hint]').disabled=memory.solved;
    status(memory.solved?endings[memory.picks.at(-1)]:'');
  }
  q('[data-back]').onclick=back;
  q('[data-hint]').onclick=()=>{const c=plan.constraints.find(c=>!memory.picks.includes(c.from)||!memory.picks.includes(c.to)||memory.picks.indexOf(c.to)-memory.picks.indexOf(c.from)!==c.gap);status(c?'Consultez ensemble les plis de '+names[c.from]+' et '+names[c.to]+'. '+clue(c):'Les témoignages concordent. Vérifiez la tournée.');};
  q('[data-check]').onclick=()=>{const error=assess(Array.from(memory.picks),plan);if(error){status(error);return;}memory.solved=true;render();if(window.VillageAudio?.enabled())VillageAudio.effect('seal');q('[data-round]').focus();};
  q('[data-editer]').onclick=()=>{const picks=memory.picks,n=picks.length;openCreative({kind:'courrier',version:1,origin:JSON.stringify([memory.round,picks]),caption:'Le secret des correspondances',lines:picks.map((to,i)=>[.1,(i+.5)/n,.9,(to+.5)/n,1])},{edition:'lettre',palette:'laiton',recipient:names[picks.at(-1)],message:endings[picks.at(-1)]});};
  q('[data-round]').onclick=()=>{memory.round++;memory.picks=[];memory.solved=false;render();q('h2').focus();};
  render();pauseControl(host,memory,'.console',paused=>q('.chroma').dataset.gamePaused=String(paused));return dispose;
}
