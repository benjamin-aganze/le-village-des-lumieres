// Origin-bound aggregate measurement. The release requires a remembered, explicit choice.
(() => {
  'use strict';
  const local = location.origin === 'http://localhost:5862';
  const trial = new URLSearchParams(location.search).get('recette');
  const production = location.origin === 'https://le-village-des-lumieres.pages.dev';
  const release = document.currentScript?.dataset.model === 'v12' && (production || local);
  const minimal = release || (local && trial === 'vues-v12');
  if ((!release && !local && location.origin !== 'https://visites-preview.le-village-des-lumieres.pages.dev') ||
      self !== top || (!minimal && trial !== 'vues-v11')) return;
  const endpoint = (production ? 'https://bureau-village-staging.benjaminmasirika67.workers.dev' : local ? 'http://localhost:5861' : 'https://bureau-fetes-preview.benjaminmasirika67.workers.dev')+(minimal ? '/visites/v12/vues' : '/visites/v11/participation');
  const button = document.querySelector('#visit-choice');
  if (!button) return;
  const consent = release ? 'vdl-visites-accord-v12' : 'vdl-visites-accord-v11';
  const decline = document.getElementById('visit-decline');
  const excluded = 'vdl-visites-exclu-v1', refused = 'vdl-visites-refus';
  let counts = new Map(), lastPage, pending = 0, timer, sent = 0, stopped = false;
  let documentConsent = false;
  let verifiedWritable = false;
  function state() {
    if (navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' || window.doNotTrack === '1') return 'signal';
    try {
      if (localStorage.getItem(excluded)) return 'owner';
      if (localStorage.getItem(refused)) return 'refused';
      if (minimal && !release) return documentConsent ? 'active' : 'pending';
      if (localStorage.getItem(consent) !== 'oui') return 'pending';
      if (!verifiedWritable) {
        localStorage.setItem(consent,'oui');
        verifiedWritable = true;
      }
      return 'active';
    } catch { return 'unavailable'; }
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

  function clear() {clearTimeout(timer);pending=0;counts.clear();}
  function flush() {
    if (!pending) return;
    const views = Object.fromEntries([...counts].sort(([a],[b])=>a.localeCompare(b)));
    clear();
    if (stopped || state()!=='active' || sent>=24) return;
    sent++;
    void fetch(endpoint,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,
      body:JSON.stringify({views})}).catch(()=>{});
  }
  function observe() {
    if (document.hidden || stopped || state()!=='active' || sent>=24) return;
    const next=page();
    if (next===lastPage) return;
    lastPage=next;counts.set(next,(counts.get(next)||0)+1);
    if (++pending===1) timer=setTimeout(flush,1800);
    if (pending===8) flush();
  }
  function label() {
    const s=state();button.hidden=false;
    button.disabled=stopped || !['active','refused','pending'].includes(s);
    if (minimal && !release && s==='refused' && !stopped) {
      button.disabled=true;
      button.textContent='Refus enregistré pour ce navigateur';
      if (decline) decline.hidden=true;
      return;
    }
    if (decline) decline.hidden = stopped || s !== 'pending';
    button.textContent=stopped?'Mesure suspendue dans cet onglet':({
      pending:release?'Je suis adulte et j’accepte la mesure':'Autoriser les statistiques de visite',active:'Désactiver les statistiques de visite',refused:release?'Je suis adulte et je réactive la mesure':'Réactiver les statistiques de visite',
      owner:'Ce navigateur est exclu du Carnet',signal:'Mesure désactivée par le navigateur',
      unavailable:'Mesure désactivée : stockage indisponible'
    })[s];
  }
  function choose(accept) {
    const s=state();if(!['active','refused','pending'].includes(s) || minimal && !release && s==='refused') return;
    try {
      if (accept) {
        if (minimal && !release) {
          // Check access without creating an analytics key or modifying a refusal.
          localStorage.removeItem('vdl-visites-test-stockage');
        } else {
          localStorage.setItem(consent,'oui');
          localStorage.removeItem(refused);
        }
        documentConsent = true;
      } else {
        documentConsent = false;
        localStorage.setItem(refused,'1');
        localStorage.removeItem(consent);
        localStorage.removeItem('vdl-visites-accord-v1');
        if(release)localStorage.removeItem('vdl-visites-accord-v11');
      }
    } catch {stopped=true;}
    clear();lastPage=undefined;label();observe();
  }
  if(release)document.querySelector('#visit-settings')?.addEventListener('click',()=>{
    const notice=document.querySelector('#visit-notice');
    notice.open=true;
    notice.querySelector('summary').focus();
  });
  button.onclick=()=>choose(state()!=='active');
  if (decline) decline.onclick=()=>choose(false);
  addEventListener('storage',e=>{if([null,excluded,refused,consent].includes(e.key)){
    if (minimal && (e.key===null || e.newValue && [excluded,refused].includes(e.key))) documentConsent=false;
    clear();lastPage=undefined;label();observe();}});
  document.addEventListener('toggle',observe,true);
  document.addEventListener('click',()=>setTimeout(observe,0),true);
  document.addEventListener('visibilitychange',()=>document.hidden?flush():observe());
  addEventListener('pagehide',()=>{flush();documentConsent=false;});
  if (minimal) addEventListener('pageshow',label);
  label();observe();
})();
