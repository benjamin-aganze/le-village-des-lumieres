// One persistent media element keeps mobile playback permission across scene changes.
function createVillageMusicBed(context, output, score) {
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
    ramp(score, playing ? .09 : 1, .12);
    ramp(gain, playing ? .72 : 0, .12);
  }
  player.addEventListener('playing', () => { if(active && current===desired) mix(true); });
  // Quiet tails measured on the four supplied masters. Keep the short pickup.
  const quietTail = {village:0, calm:.65, christmas:1, newyear:.8};
  player.addEventListener('timeupdate', () => {
    if(active && !player.paused && !player.seeking && quietTail[current] &&
       player.currentTime >= player.duration - quietTail[current]) player.currentTime = 0;
  });
  for(const event of ['error','waiting','stalled']) player.addEventListener(event, () => mix(false));
  function load(next, token) {
    if (!active || token !== revision) return;
    if (next !== current) {
      player.pause();
      current = next;
      if(player.src.startsWith('blob:'))URL.revokeObjectURL(player.src);
      const file='v2-integrated/assets/music/'+tracks[next];
      player.src=next==='procedural'?URL.createObjectURL(new Blob([VillageMemoryMusic.bytes(VillageMemoryMusic.score(0))],{type:'audio/wav'})):(window.VillagePublication?.source(file)||file);
      gain.gain.cancelScheduledValues(context.currentTime);
      gain.gain.setValueAtTime(0, context.currentTime);
    }
    player.play().then(() => { if(active && token===revision) mix(true); })
      .catch(() => { if(token===revision) mix(false); });
  }
  function select(force=false) {
    if(!active) return;
    const scene=key();
    const next=window.VillagePublication?.track(scene)||scene;
    if(!force && next===desired) return;
    desired=next;
    clearTimeout(timer);
    const token=++revision;
    if(current && current!==next && !player.paused) {
      ramp(gain,0,.06);
      timer=setTimeout(()=>load(next,token),260);
    } else load(next,token);
  }
  document.addEventListener('village:publication',()=>{if(active){current='';select(true);}});
  new MutationObserver(()=>select()).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
  return {
    start(){active=true;select(true);},
    stop(){active=false;revision++;clearTimeout(timer);player.pause();mix(false);},
    season(name){seasonal=name;select();},
    stats(){const samples=new Float32Array(meter.fftSize);meter.getFloatTimeDomainData(samples);return {track:current,playing:!player.paused && player.readyState>=2,time:player.currentTime,level:Math.sqrt(samples.reduce((s,x)=>s+x*x,0)/samples.length)};}
  };
}
