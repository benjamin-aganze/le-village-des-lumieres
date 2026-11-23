// One persistent media element keeps mobile playback permission across scene changes.
function createVillageMusicBed(context, output, score, onPlaybackChange) {
  const tracks = {
    village:'01_accueil_atelier_winter_wonderland.mp3',
    calm:'02_jeux_calme_de_noel.mp3',
    christmas:'03_celebration_noel_jingling_bells.mp3',
    newyear:'04_ambiance_mobile_et_nouvel_an_a_evaluer.mp3'
  };
  const player = new Audio();
  player.preload = 'none';
  player.loop = true;
  const gain = context.createGain();
  const meter = context.createAnalyser();
  meter.fftSize = 512;
  context.createMediaElementSource(player).connect(gain).connect(meter).connect(output);
  let active = false, desired = '', current = '', timer, revision = 0, seasonal = 'winter';
  let seasonSince=0, blocked=false;
  let renderedFile='', loadedSeason='';
  const excerpts={christmas:'04_veillee_35s.mp3',newyear:'03_reveillon_45s.mp3'};
  let alignOnEntry=true, entrySeeks=0;
  function synchronize(){
    if(!alignOnEntry || !active || !festive() || loadedSeason!==seasonal ||
       current!==desired || player.seeking || !player.seekable.length)return;
    const phase=(performance.now()-seasonSince)/1000;
    if(!Number.isFinite(player.duration)||phase>=player.duration-.15||
       phase>player.seekable.end(player.seekable.length-1))return;
    // Align once on entry or genuine buffer recovery. Leave uninterrupted audio to its own clock.
    alignOnEntry=false;
    if(Math.abs(player.currentTime-phase)>.09){
      try{player.currentTime=phase;entrySeeks++;}catch{alignOnEntry=true;}
    }
  }
  for(const signal of ['loadedmetadata','canplay','playing','progress'])player.addEventListener(signal,synchronize);
  const festive=()=>seasonal==='christmas'||seasonal==='newyear';
  function ramp(node, target, time) {
    const now = context.currentTime;
    node.gain.cancelScheduledValues(now);
    node.gain.setTargetAtTime(target, now, time);
  }
  function key() {
    if (seasonal in tracks && seasonal !== 'village') return seasonal;
    if (document.querySelector('#grand-atelier[open]')) return 'village';
    return document.querySelector('#adventure-dialog[open], #recovery-stage[open], #studio-dialog[open], #mission-dialog[open]') ? 'calm' : 'village';
  }
  function mix(playing) {
    ramp(score, festive()?0:(playing ? .09 : 1), .12);
    ramp(gain, playing ? .72 : 0, .12);
  }
  player.addEventListener('playing', () => { if(active && current===desired) mix(true);onPlaybackChange(); });
  // Quiet tails measured on the four supplied masters. Keep the short pickup.
  const quietTail = {village:0, calm:.65, christmas:1, newyear:.8};
  player.addEventListener('timeupdate', () => {
    if(active && !festive() && !player.paused && !player.seeking && quietTail[current] &&
       player.currentTime >= player.duration - quietTail[current]) player.currentTime = 0;
  });
  player.addEventListener('error',()=>mix(false));
  player.addEventListener('waiting',()=>{
    if(player.seeking)return;
    if(festive()&&player.readyState<2)alignOnEntry=true;
    if(player.readyState<3)mix(false);
  });
  function fadeMedia(seconds){
    const t=context.currentTime, level=gain.gain.value;
    gain.gain.cancelScheduledValues(t);gain.gain.setValueAtTime(level,t);
    gain.gain.linearRampToValueAtTime(0,t+seconds);
  }
  async function load(next, token) {
    if (!active || token !== revision) return;
    if (next !== current || (festive()&&loadedSeason!==seasonal) || (!festive()&&loadedSeason)) {
      player.pause();
      current = next;
      if(player.src.startsWith('blob:'))URL.revokeObjectURL(player.src);
      const file='v2-integrated/assets/music/'+(festive()?excerpts[next]:tracks[next]);
      player.loop=!festive();alignOnEntry=true;entrySeeks=0;blocked=false;
      if(festive()){
        // A complete local object URL is seekable even when the static host answers Range with HTTP 200.
        try{
          const response=await fetch(file);
          if(!response.ok)throw Error('Média indisponible');
          const bytes=await response.blob();
          if(!active || revision!==token)return;
          player.src=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}));loadedSeason=seasonal;
        }catch{if(token===revision){blocked=true;onPlaybackChange();}return;}
      }else{
        loadedSeason='';
        player.src=next==='procedural'?URL.createObjectURL(new Blob([VillageMemoryMusic.bytes(VillageMemoryMusic.score(0))],{type:'audio/wav'})):(window.VillagePublication?.source(file)||file);
      }
      renderedFile=file.split('/').pop();


      gain.gain.cancelScheduledValues(context.currentTime);
      gain.gain.setValueAtTime(0, context.currentTime);
    }
    if(blocked)alignOnEntry=true;
    synchronize();
    player.play().then(() => { if(active && token===revision) mix(true); })
      .catch(error => { if(token===revision){blocked=error.name==='NotAllowedError';mix(false);onPlaybackChange();} });
  }
  player.addEventListener('pause',onPlaybackChange);
  function select(force=false) {
    if(!active) return;
    const scene=key();
    const next=festive()?seasonal:(window.VillagePublication?.track(scene)||scene);
    if(!force && next===desired) return;
    desired=next;
    if(festive())ramp(score,0,.06);
    clearTimeout(timer);
    const token=++revision;
    if(current && current!==next && !player.paused) {
      fadeMedia(festive()?.075:.22);
      timer=setTimeout(()=>load(next,token),festive()?90:260);
    } else load(next,token);
  }
  document.addEventListener('village:publication',()=>{if(active&&!festive()){current='';select(true);}});
  new MutationObserver(()=>select()).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
  return {
    start(){
      if(active&&!player.paused&&!blocked)return;
      if(blocked)alignOnEntry=true;
      active=true;blocked=false;select(true);
    },
    stop(soft=false){
      active=false;const token=++revision;clearTimeout(timer);
      if(soft&&!player.paused&&context.state==='running'){
        fadeMedia(.045);timer=setTimeout(()=>{if(token===revision)player.pause();},55);
      }else player.pause();
      ramp(score,0,.06);
    },
    season(name,offset=0){if(name!==seasonal||offset)seasonSince=performance.now()-offset;seasonal=name;select();},
    blocked(){return blocked;},
    audible(){return active && current===desired && !player.paused && player.readyState>=2;},
    stats(){const samples=new Float32Array(meter.fftSize);meter.getFloatTimeDomainData(samples);return {track:current,file:renderedFile,entrySeeks,sampleRate:context.sampleRate,playing:!player.paused && player.readyState>=2,time:player.currentTime,level:Math.sqrt(samples.reduce((s,x)=>s+x*x,0)/samples.length)};}
  };
}
