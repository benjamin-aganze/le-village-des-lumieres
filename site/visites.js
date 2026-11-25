// Optional, origin-bound aggregate measurement. No visitor identifier leaves the browser.
(() => {
  'use strict';
  const local = location.hostname === 'localhost';
  const production = location.origin === 'https://le-village-des-lumieres.pages.dev';
  const village = production ? location.origin : local ? 'http://localhost:5862' : 'https://visites-preview.le-village-des-lumieres.pages.dev';
  const bureau = production ? 'https://bureau-village-staging.benjaminmasirika67.workers.dev' : local ? 'http://localhost:5861' : 'https://bureau-fetes-preview.benjaminmasirika67.workers.dev';
  if (location.origin !== village || self !== top) return;
  const keys = {excluded:'vdl-visites-exclu-v1', consent:'vdl-visites-accord-v1', state:'vdl-visites-compteurs-v1'};
  const read = key => localStorage.getItem(key);
  const denied = () => navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
  const allowed = () => !denied() && !read(keys.excluded) && read(keys.consent) === 'oui';
  const stateText = () => read(keys.excluded) ? 'Ce navigateur est exclu du Carnet. Aucun événement du Carnet ne sera transmis.' : 'Ce navigateur n’est pas exclu. La participation au Carnet reste volontaire.';
  async function configure() {
    const status = document.querySelector('#visit-status');
    const token = location.hash.slice(1);
    history.replaceState(null, '', location.pathname);
    try {
      if (token) {
        if (!/^[a-f0-9]{64}$/.test(token)) throw Error();
        const response = await fetch(bureau+'/visites/v1/appareil',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',body:token});
        if (!response.ok) throw Error();
        const {mode,receipt} = await response.json();
        if (mode === 'exclude') localStorage.setItem(keys.excluded,'1');
        else if (mode === 'include') localStorage.removeItem(keys.excluded);
        else throw Error();
        localStorage.removeItem(keys.state);
        if (receipt && mode === 'exclude' && read(keys.excluded) === '1') {
          const verified = await fetch(bureau+'/visites/v1/confirmer',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',body:receipt});
          if (!verified.ok) throw Error();
        }
      }
      status.textContent = stateText();
    } catch { status.textContent = 'État non confirmé. Vérifiez le stockage de ce navigateur ou demandez un nouveau lien au Bureau.'; }
  }
  if (location.pathname === '/visites-appareil' || location.pathname === '/visites-appareil.html') { void configure(); return; }
  const button = document.querySelector('#visit-choice');
  if (!button) return;
  const dayMs = 86400000;
  let lastPage, timer, queue = [];
  function permission() {
    try {return allowed();} catch {return false;}
  }
  function label() {
    try {
      button.hidden = false;
      button.disabled = !navigator.locks || denied() || !!read(keys.excluded);
      button.textContent = !navigator.locks ? 'Mesure indisponible dans ce navigateur' : denied() ? 'Mesure désactivée par le navigateur' : read(keys.excluded) ? 'Ce navigateur est exclu du Carnet' :
        permission() ? 'Retirer mon accord de mesure' : 'Participer au Carnet des Visites';
    } catch {button.hidden = true;}
  }
  function page() {
    if (document.querySelector('#studio-dialog[open]')) return 'studio';
    if (document.querySelector('#grand-atelier[open]')) return 'atelier';
    const dialog = document.querySelector('#adventure-dialog[open]');
    if (dialog) {
      if (dialog.querySelector('.journal')) return 'carnet';
      if (dialog.querySelector('#gallery-studio')) return 'galerie';
      if (dialog.hasAttribute('data-street-view')) return 'rues';
      return 'aventure';
    }
    if (document.querySelector('#recovery-stage[open],#mission-dialog[open]')) return 'atelier';
    return 'accueil';
  }
  let open = false;
  async function recordingOpen() {
    if (open) return true;
    const response = await fetch(bureau+'/visites/v1/disponibilite',{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'});
    open = response.ok && (await response.json()).active === true;
    return open;
  }
  async function flush() {
    clearTimeout(timer);
    const pages = queue.splice(0);
    if (!pages.length || !permission() || !navigator.locks) return;
    try {
      if (!await recordingOpen()) return;
      await navigator.locks.request(keys.state, () => {
        if (!permission()) return;
        const now = Date.now(), day = Math.floor(now/dayMs);
        let prior = JSON.parse(read(keys.state) || '{}');
        if (prior.day > day || day-prior.day > 30) prior = {};
        const batches = prior.day === day ? prior.batches : 0;
        if (batches >= 24) return;
        const visits = !prior.at || now-prior.at >= 1800000 ? 1 : 0;
        const gap = prior.day === day ? 0 : Number.isInteger(prior.day) ? Math.min(31,day-prior.day) : 31;
        localStorage.setItem(keys.state, JSON.stringify({day,at:now,batches:batches+1}));
        const body = JSON.stringify({day,visits,gap,screen:matchMedia('(max-width: 767px)').matches?'compact':'large',pages});
        void fetch(bureau+'/visites/v1/collecte',{method:'POST',body,credentials:'omit',referrerPolicy:'no-referrer',keepalive:true}).catch(()=>{});
      });
    } catch { /* Decline measurement when storage is unavailable. */ }
  }
  function observe() {
    if (document.hidden || !permission()) return;
    const next = page();
    if (next === lastPage) return;
    lastPage = next;
    if (queue.length < 8) queue.push(next);
    if (queue.length === 1) timer = setTimeout(flush, 1800);
  }
  function reset() {clearTimeout(timer); queue=[]; lastPage=undefined; label(); observe();}
  button.onclick = () => {
    try {
      if (permission()) {localStorage.removeItem(keys.consent);localStorage.removeItem(keys.state);}
      else if (!denied() && !read(keys.excluded)) localStorage.setItem(keys.consent,'oui');
      reset();
    } catch {button.hidden=true;}
  };
  addEventListener('storage',e=>{if ([null,keys.excluded,keys.consent].includes(e.key)) reset();});
  document.addEventListener('toggle',observe,true);
  document.addEventListener('click',()=>{if(permission()) setTimeout(observe,0);},true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden) void flush();else observe();});
  addEventListener('pagehide',flush);
  label(); observe();
})();
