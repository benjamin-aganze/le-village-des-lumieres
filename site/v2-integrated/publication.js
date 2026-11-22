/* Public read-only configuration. All DOM content is written as text. */
'use strict';
(() => {
  const channel=document.currentScript.dataset.channel;
  const origin='https://bureau-village-staging.benjaminmasirika67.workers.dev';
  const storage='village-publication-v1-'+channel;
  const base='/v2-integrated/';
  let config={}, catalog, media=new Map();
  const plain=value=>value!==null && typeof value==='object' && !Array.isArray(value);
  function source(file) {
    if(typeof file!=='string')return file;
    const url=new URL(file,document.baseURI);
    return url.origin===location.origin && media.has(url.pathname)?media.get(url.pathname):file;
  }
  window.VillagePublication=Object.freeze({
    text:(id,fallback)=>config[id]?.text||fallback,
    track:scene=>config['music-'+scene]?.assignment||scene,
    source
  });
  async function valid(doc) {
    if(!plain(doc)||doc.schema!==1||doc.runtime!=='village-2026-11'||!Number.isSafeInteger(doc.version)||doc.version<0||!plain(doc.config))return false;
    for(const [id,patch] of Object.entries(doc.config)){
      if(!Object.hasOwn(catalog.fields,id)||!plain(patch))return false;
      for(const [key,value] of Object.entries(patch)){
        if(!catalog.fields[id].includes(key))return false;
        if(key==='text' && (typeof value!=='string'||!value.trim()||value.length>(id==='copy-title'?80:360)||/[<>\x00-\x08\x0b-\x1f\x7f]/.test(value)||/(?:javascript|data|https?):\s*/i.test(value)))return false;
        if(['enabled','visible','featured'].includes(key)&&typeof value!=='boolean')return false;
        if(['start','end'].includes(key)&&!(value===''||typeof value==='string'&&/^\d{4}-\d\d-\d\d$/.test(value)&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString().startsWith(value)))return false;
        if(key==='assignment'&&!['village','calm','christmas','newyear','procedural'].includes(value))return false;
        if(key==='replacement'&&(!Object.hasOwn(catalog.files,value)||catalog.files[value].kind!==catalog.slots[id]?.kind))return false;
      }
      if(Boolean(patch.start)!==Boolean(patch.end)||patch.start>patch.end)return false;
    }
    const checksum=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(doc.config)));
    return Array.from(new Uint8Array(checksum),v=>v.toString(16).padStart(2,'0')).join('')===doc.checksum;
  }
  const set=(node,text)=>{if(node&&text&&node.textContent!==text)node.textContent=text;};
  function render(){
    if(config['copy-title']?.text)document.title=config['copy-title'].text;
    for(const [selector,id] of [['.brand-title','title'],['#hero-title','title'],['.site-header .season-tag','sub'],['#theme-welcome','desc'],['#hero-description','desc'],['#gallery-studio','cta']])set(document.querySelector(selector),config['copy-'+id]?.text);
    if(config['copy-legal']?.text){let el=document.querySelector('#village-edition-notice');if(!el){el=document.createElement('p');el.id='village-edition-notice';document.querySelector('main')?.after(el);}set(el,config['copy-legal'].text);}
    const place=window.VillageAdventure?.view?.place;
    set(document.querySelector('.place-intro'),config['copy-'+({wishes:'mira',snow:'eloi',gifts:'alba'}[place])]?.text);
    if(document.querySelector('.santa-dialogue #santa-dialogue-skip:not([hidden])'))set(document.querySelector('.santa-dialogue p'),config['copy-santa']?.text);
    const day=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
    for(const b of document.querySelectorAll('[data-activity],[data-family],[data-bench-family],[data-scene-action]')){
      const id=b.dataset.activity?'game-'+b.dataset.activity:b.dataset.sceneAction?'place-'+b.dataset.sceneAction:'gift-'+(b.dataset.family||b.dataset.benchFamily);
      const c=config[id];if(!c)continue;
      const row=b.closest('.place-activities article')||b;
      if(c.visible===false||c.enabled===false||c.start&&day<c.start||c.end&&day>c.end){row.hidden=true;b.disabled=true;}
      if(c.featured)row.style.outline='2px solid #bd9251';
      const title=row.querySelector('h2,strong')||b.querySelector('span');
      if(title)set(title,c.text);else if(c.text)b.setAttribute('aria-label',c.text);
    }
    if(media.size)for(const el of document.querySelectorAll('img,video,audio,source,link[as=image]')){
      for(const attr of ['src','poster','srcset','imagesrcset','href']){
        const raw=el.getAttribute(attr);if(!raw||/^(blob:|data:)/i.test(raw))continue;
        let prior=originals.get(el);if(!prior){prior={};originals.set(el,prior);}
        if(prior[attr]?.last===raw)continue;
        const next=attr.endsWith('srcset')?raw.split(',').map(part=>{const [url,...size]=part.trim().split(/\s+/);return [source(url),...size].join(' ');}).join(', '):source(raw);
        prior[attr]={last:next};if(next!==raw)el.setAttribute(attr,next);
      }
    }
  }
  const originals=new WeakMap();
  let queued=false;
  function schedule(){if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;render();});}}
  async function start(){
    if(!['preview','production'].includes(channel))return;
    const ruleResponse=await fetch(base+'publication-catalogue.json',{credentials:'omit'});
    if(!ruleResponse.ok)return;
    catalog=await ruleResponse.json();
    let found;
    try{
      const r=await fetch(origin+'/publications/v1/'+channel+'.json',{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-cache',signal:AbortSignal.timeout(2500)});
      if(!r.ok)throw Error();
      const value=await r.text();if(value.length>96000)throw Error();
      const doc=JSON.parse(value);if(!await valid(doc))throw Error();
      found=doc;try{localStorage.setItem(storage,value);}catch{}
    }catch{
      try{const raw=localStorage.getItem(storage);if(raw&&raw.length<=96000){const doc=JSON.parse(raw);if(await valid(doc))found=doc;}}catch{}
    }
    if(!found)return;
    config=found.config;document.documentElement.dataset.publicationVersion=String(found.version);
    if(!Object.keys(config).length)return;
    for(const [id,p] of Object.entries(config))if(p.replacement){
      const slot=catalog.slots[id],target=catalog.files[p.replacement];
      media.set('/'+slot.path,'/'+target.path);
      document.documentElement.style.setProperty('--media-'+id.slice(6),'url("/'+target.path+'")');
    }
    render();new MutationObserver(schedule).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['src','poster','srcset','imagesrcset','href']});
    document.dispatchEvent(new Event('village:publication'));
  }
  start().catch(()=>{});
})();