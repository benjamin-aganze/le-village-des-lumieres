import {mountChromatic,profiles} from '../design-system/chromatic.mjs';

// One owner for each instrument's light, media query and visibility subscriptions.
export function instrumentLight(surface,palette){
  const light=mountChromatic(surface,{layers:1,profile:'leger'});
  const controller=new AbortController(),{signal}=controller;
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  function sync(){
    const mode=document.documentElement.dataset.effects;
    const still=surface.dataset.gamePaused==='true'||document.hidden||document.documentElement.dataset.ambiencePaused==='true'||['reduced','off'].includes(mode)||(mode!=='full'&&media.matches);
    light.configure({...profiles.immersive,palette,motion:still?'static':'normal'});
  }
  const observer=new MutationObserver(sync);
  observer.observe(surface,{attributes:true,attributeFilter:['data-game-paused']});
  observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-effects','data-ambience-paused']});
  media.addEventListener('change',sync,{signal});document.addEventListener('visibilitychange',sync,{signal});sync();
  return ()=>{controller.abort();observer.disconnect();light.destroy();};
}

export function pauseControl(host, game, controls, onPause){
  const button=document.createElement('button');button.type='button';
  const zone=host.querySelector(controls);zone.before(button);
  function sync(){
    zone.inert=Boolean(game.paused);
    button.textContent=game.paused?'Reprendre la partie':'Mettre en pause';
    button.setAttribute('aria-pressed',String(Boolean(game.paused)));
    onPause(Boolean(game.paused));
  }
  button.onclick=()=>{game.paused=!game.paused;sync();};sync();
}
