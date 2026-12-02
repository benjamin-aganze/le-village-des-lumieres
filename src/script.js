'use strict';

// Le Village des Lumières — JavaScript sans bibliothèque ni serveur.
// Un petit état est enregistré localement pour conserver la progression.
const model = VillageState;
const giftMessages = [
  'Que les plus petits instants deviennent tes plus beaux souvenirs.',
  'Que cette saison t’apporte de belles rencontres et des éclats de rire.',
  'Que ton année soit remplie de rêves audacieux et de douceur.'
];
const giftNames = ['Le cadeau étoilé', 'Le cadeau givré', 'Le cadeau doré'];
let state = loadState();
let soundEnabled = false;
let audioContext = null;
let toastTimer = null;
let snowAnimation = null;

const $ = (selector) => document.querySelector(selector);
const scene = $('#scene-frame');
const missionDialog = $('#mission-dialog');
const missionContent = $('#mission-content');
const helpDialog = $('#help-dialog');

function loadState() {
  try { return model.loadState(localStorage); } catch { return model.normalize(); }
}
function saveState() {
  try { if (!model.saveState(localStorage, state)) showToast('Sauvegarde indisponible : garde cet onglet ouvert.'); }
  catch { showToast('Sauvegarde indisponible : garde cet onglet ouvert.'); }
}
function guardChapter(chapter) {
  if (model.canEnter(chapter, state)) return true;
  const hint = chapter === 'snow' ? 'L’éclat des souhaits doit d’abord briller. Visite la Poste à gauche.' : chapter === 'gifts' ? 'La machine à neige doit d’abord être réparée. Visite la Poste, puis l’Atelier des flocons.' : 'Réunis les éclats de la Poste, des Flocons puis des Cadeaux pour réveiller le sapin.';
  openDialog(`${dialogHead('✧', 'UN PEU DE PATIENCE', 'La magie se <em>prépare.</em>', hint)}<button class="dialog-primary" id="mission-return">Retourner au village</button>`);
  wireReturnButton(); return false;
}
function completedCount() { return ['wishes', 'snow', 'gifts'].filter((key) => state.chapters[key]).length; }
function allCompleted() { return completedCount() === 3; }
function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[char]));
}
window.getVillageStudioState = () => state;
function updateView() {
  document.querySelector('#finale-tools').hidden = !state.chapters.tree;
  VillageScene.render(state);
  const count = completedCount();
  const hero = model.getHero(state);
  document.documentElement.dataset.theme = state.theme;
  $('#theme-select').value = state.theme;
  $('#theme-welcome').textContent = VillageStory.themes[state.theme].welcome;
  if (!document.querySelector('[data-editorial-home]')) {
    $('#hero-title').textContent = hero.title;
    $('#hero-description').textContent = hero.description;
    $('#hero-action').textContent = hero.label + (document.querySelector('#recovery-stage') ? '' : ' ↗');
  }
  $('#hero-action').dataset.next = hero.next;
  $('#progress-number').textContent = String(count).padStart(2, '0');
  $('#progress-bar').setAttribute('aria-valuenow', String(count));
  $('#progress-fill').style.width = `${count / 3 * 100}%`;
  $('#progress-caption').textContent = count === 3 ? 'Tous les éclats sont réunis !' : count === 0 ? "Les trois éclats t'attendent." : `${count} éclat${count > 1 ? 's' : ''} retrouvé${count > 1 ? 's' : ''}. Continue !`;
  for (const key of ['wishes', 'snow', 'gifts']) {
    scene.classList.toggle(`solved-${key}`, state.chapters[key]);
    $(`[data-star="${key}"]`).classList.toggle('on', state.chapters[key]);
  }
  scene.classList.toggle('world-complete', state.chapters.tree);
  scene.dataset.lights = count;
  scene.style.setProperty('--finale-accent', VillageStory.finale(state).accent);
  scene.dataset.gift = state.choices.giftChoice ?? 'neutral';
  for (const item of model.getAvailableInteractions(state)) {
    document.querySelectorAll(`[data-chapter="${item.chapter}"]`).forEach(el => {el.title = item.available ? 'Entrer ou revoir' : 'Découvrir comment ouvrir ce lieu';el.classList.toggle('next-chapter', item.chapter === hero.next);});
  }
  $('#village-heading').textContent = state.chapters.tree ? 'LE VILLAGE DES LUMIÈRES' : 'LE VILLAGE S’ÉVEILLE · ' + count + ' / 3';
  document.dispatchEvent(new Event('village:view'));
  $('#world-tree').setAttribute('aria-label', allCompleted() ? 'Ouvrir la surprise finale du grand sapin' : 'Voir le grand sapin, encore endormi');
}
function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2800);
}
function playNotes(frequencies = [523.25]) {
  if (!soundEnabled) return;
  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
    frequencies.forEach((frequency, index) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const start = audioContext.currentTime + index * .11;
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(.0001, start);
      gain.gain.exponentialRampToValueAtTime(Math.max(.0001, .08 * state.audioPreference.volume), start + .02);
      gain.gain.exponentialRampToValueAtTime(.0001, start + .45);
      oscillator.connect(gain).connect(audioContext.destination);
      oscillator.start(start);
      oscillator.stop(start + .48);
    });
  } catch { /* audio facultatif */ }
}
let dialogOrigin = null;
let storyVariation=0;
function openDialog(html) {
  if (!missionDialog.open) dialogOrigin = document.activeElement;
  missionContent.innerHTML = html;
  if(missionContent.querySelector('.finale-story')){
    const box=document.createElement('section');box.className='story-variation';
    const button=document.createElement('button');button.type='button';button.textContent='Une autre conclusion';
    const text=document.createElement('p');text.setAttribute('role','status');
    button.onclick=()=>{text.textContent=VillageStory.alternative(state,storyVariation++);};
    box.append(button,text);missionContent.append(box);
  }
  if (!missionDialog.open) missionDialog.showModal();
  missionDialog.scrollTop = 0;
  const heading = $('#mission-title');
  if (heading) { heading.tabIndex = -1; heading.focus({preventScroll:true}); }
}
missionDialog.addEventListener('close', () => {
  // A queued close event must not steal a focus already moved to another place.
  if (!missionDialog.open && (document.activeElement === document.body || missionDialog.contains(document.activeElement)) && dialogOrigin?.isConnected) dialogOrigin.focus({preventScroll:true});
});
function closeMission() { if (missionDialog.open) missionDialog.close(); }
function success(key, payload = state.choices) {
  const wasDone = state.chapters[key];
  if (!model.completeChapter(key, state, payload)) return;
  saveState();
  updateView();
  if (!wasDone) {
    playNotes([523, 659, 784]);
    showToast(allCompleted() ? 'Trois éclats réunis ! Va voir le grand sapin ✨' : 'Un éclat de lumière retrouvé ! ✦');
  }
}
function successHeader() { return '<div class="mission-success"><span>✦</span> ÉCLAT DE LUMIÈRE RETROUVÉ</div>'; }
function dialogHead(icon, eyebrow, heading, description) {
  return `<span class="dialog-icon" aria-hidden="true">${icon}</span><span class="dialog-eyebrow">${eyebrow}</span><h2 id="mission-title">${heading}</h2><p>${description}</p>`;
}
function buttonGoText() { return document.querySelector('#recovery-stage') ? 'Retourner au village' : 'Retourner au village ↗'; }
function closeButtonHTML() { return `<button class="dialog-primary" id="mission-return">${buttonGoText()}</button>`; }
function wireReturnButton() {
  $('#mission-return')?.addEventListener('click', () => {
    closeMission();

  });
}

// Dialogue panels use controlled local codes; wish text is inserted with textContent.
function choiceFields(name, legend, options, selected) {
  return `<fieldset class="story-choices"><legend>${legend}</legend>${Object.entries(options).map(([code,item])=>`<label><input type="radio" name="${name}" value="${code}" ${selected===code?'checked':''}>${item.label}</label>`).join('')}</fieldset>`;
}
function character(name, role) { return `<div class="character-name">${name}<small>${role}</small></div>`; }
function bindChoice(name, chapter, options, fallback) {
  missionContent.querySelectorAll(`[name="${name}"]`).forEach(input => input.addEventListener('change', () => {
    if (!model.choose(chapter, state, input.value)) return;
    saveState(); updateView();
    $('#choice-reaction').textContent = options[input.value]?.reaction || fallback;
  }));
}
function openWishes() {
  playNotes([440]);
  const done=state.chapters.wishes;
  const reaction=VillageStory.intentions[state.choices.intention]?.reaction || 'Mira : « Quel élan veux-tu confier à ton souhait ? Tu peux aussi garder le chemin que tu as déjà tracé. »';
  openDialog(`${done?successHeader():''}${character('Mira','Postière des étoiles')}${dialogHead('✉', 'LA POSTE AUX SOUHAITS', done?'Ton souhait veille <em>encore.</em>':'À qui confier <em>la nuit ?</em>', 'Mira range les dernières enveloppes. « Un souhait ne répare pas tout. Mais il peut indiquer par où commencer. »')}
    ${done?'<div class="completion-note" id="saved-wish"></div>':''}
    <form id="wish-form">${choiceFields('intention','Quel élan veux-tu transmettre ?',VillageStory.intentions,state.choices.intention)}
    <p id="choice-reaction" class="character-reply" role="status">${reaction}</p>
    ${done?'':'<label for="wish-input" class="dialog-label">Ton souhait</label><textarea id="wish-input" class="dialog-input" maxlength="160" rows="3" placeholder="J’aimerais que…" required></textarea><div class="dialog-error" id="wish-error" role="status"></div><button class="dialog-primary" type="submit">Confier mon souhait à Mira ✦</button>'}</form>
    ${done?'<p class="dialog-hint">Tu peux changer cet élan sans perdre ton éclat. Éloi t’attend à l’Atelier des flocons.</p>'+closeButtonHTML():'<p class="dialog-hint">Ton souhait reste dans ce navigateur. Son éclat ouvrira l’Atelier des flocons.</p>'}`);
  bindChoice('intention','wishes',VillageStory.intentions,reaction);
  if(done){$('#saved-wish').textContent=state.choices.wishText?`« ${state.choices.wishText} »`:'La Poste garde la lumière de ton passage.';wireReturnButton();return;}
  $('#wish-form').addEventListener('submit', event => {
    event.preventDefault();const value=$('#wish-input').value.trim();
    if(!value){$('#wish-error').textContent='Écris quelques mots avant de confier ton souhait.';$('#wish-input').focus();return;}
    success('wishes',{wishText:value,intention:state.choices.intention});openWishes();
  });
}
function openSnow(replay=false) {
  if(!guardChapter('snow'))return;
  playNotes([587]);
  const done=state.chapters.snow&&!replay;
  const reaction=VillageStory.methods[state.choices.winterMethod]?.reaction || 'Éloi : « Une neige douce ou des facettes brillantes ? Les deux rouages peuvent porter la même lumière. »';
  const positions=[[8,13],[42,14],[76,9],[18,56],[57,43],[79,64],[35,76],[62,77]];
  openDialog(`${done?successHeader():''}${character('Éloi','Artisan de l’hiver')}${dialogHead('❄','L’ATELIER DES FLOCONS',done?'La machine a repris <em>son souffle.</em>':'Cinq flocons pour <em>repartir.</em>',VillageStory.snowEntry(state))}
    ${choiceFields('winterMethod','Comment guider la neige ?',VillageStory.methods,state.choices.winterMethod)}<p id="choice-reaction" class="character-reply" role="status">${reaction}</p>
    ${done?'<p>Le chemin du Chalet est dégagé. Alba, la gardienne des cadeaux, attend ton passage.</p><button class="dialog-secondary" id="replay-snow">Rejouer les cinq flocons</button>'+closeButtonHTML():`<div class="flake-counter" id="flake-counter" aria-live="polite">0 / 5 flocons attrapés</div><div class="catch-stage" id="catch-stage" aria-label="Terrain de jeu des flocons">${positions.map(([left,top],i)=>`<button class="flake" type="button" style="left:${left}%;top:${top}%;" aria-label="Attraper le flocon ${i+1}">❄</button>`).join('')}</div><p class="dialog-hint">Cinq flocons réparent réellement la machine et ouvrent le Chalet. Utilise Tab puis Entrée au clavier.</p>`}`);
  bindChoice('winterMethod','snow',VillageStory.methods,reaction);
  if(done){$('#replay-snow').addEventListener('click',()=>openSnow(true));wireReturnButton();return;}
  let count=0;
  missionContent.querySelectorAll('.flake').forEach(flake=>flake.addEventListener('click',()=>{
    if(flake.disabled||count>=5)return;
    flake.classList.add('caught');flake.disabled=true;count++;
    $('#flake-counter').textContent=`${count} / 5 flocons attrapés`;playNotes([610+count*70]);
    if(count===5){success('snow',{winterMethod:state.choices.winterMethod});openSnow();}
    else missionContent.querySelector('.flake:not(.caught)')?.focus();
  }));
}
function openGifts() {
  if(!guardChapter('gifts'))return;
  playNotes([392]);const done=state.chapters.gifts;
  openDialog(`${done?successHeader():''}${character('Alba','Gardienne des cadeaux')}${dialogHead('✧','LE CHALET DES CADEAUX','Ce qu’on choisit <em>de transmettre.</em>',VillageStory.giftEntry(state))}
    <p>Alba déroule trois rubans. « Aucun paquet n’est plus grand qu’un autre. Lequel portera ton dernier éclat ? »</p>
    <div class="gift-options">${['✦','❄','◇'].map((icon,i)=>`<button class="gift-option" data-gift="${i}" type="button" aria-label="Ouvrir ${giftNames[i]}" aria-pressed="${state.choices.giftChoice===i}"><span aria-hidden="true">${icon}</span>${['Étoilé','Givré','Doré'][i]}</button>`).join('')}</div>
    ${done?`<p class="character-reply">${VillageStory.giftReactions[state.choices.giftChoice??0]}</p><div class="completion-note">${escapeHtml(giftMessages[state.choices.giftChoice??0])}</div><p class="dialog-hint">Changer de cadeau ajuste la finale, sans gagner d’éclat supplémentaire.</p>${closeButtonHTML()}`:'<p class="dialog-hint">Ton choix réveille le Chalet et donne sa nuance à la lumière du Sapin.</p>'}`);
  missionContent.querySelectorAll('[data-gift]').forEach(button=>button.addEventListener('click',()=>{
    const code=Number(button.dataset.gift);
    if(done){if(model.choose('gifts',state,code)){saveState();updateView();}}
    else success('gifts',{giftChoice:code});
    openGifts();
  }));
  if(done)wireReturnButton();
}

function openFinale() {
  if (!guardChapter('tree')) return;
  model.completeChapter('tree', state); saveState(); updateView();
  playNotes([523,659,784,1046]);
  const ending=VillageStory.finale(state);
  openDialog(`<span class="dialog-eyebrow">LA GRANDE ILLUMINATION</span><div class="finale-stars" aria-hidden="true">✦ ✧ ✦</div><h2 id="mission-title">${ending.title}</h2><section class="finale-story" aria-label="Le chemin de tes lumières"><p>${ending.intention}</p><p>${ending.winter}</p><p>${ending.gift}</p></section><p class="santa-next">Au-delà de la place, l’atelier du Père Noël reprend vie. Le Père Noël t’attend près de sa lanterne. Retrouve-le avant de composer ton souvenir.</p>
    <button class="dialog-secondary studio-entry" id="finale-santa">Rencontrer le Père Noël</button><button class="dialog-primary studio-entry" id="finale-studio">Composer une carte dans le Studio des Lumières</button><div class="greeting-card" id="greeting-card"><small>LE VILLAGE DES LUMIÈRES · 2026</small><p id="greeting-preview">Que cette saison t'apporte de la douceur, de la joie et mille petites lumières.</p><span>✦ Avec toute ma lumière ✦</span></div>
    <label class="dialog-label" for="greeting-text">Personnalise ton message</label><textarea id="greeting-text" class="dialog-input" rows="2" maxlength="180">Que cette saison t'apporte de la douceur, de la joie et mille petites lumières.</textarea>
    <div class="dialog-actions"><button class="dialog-primary" id="copy-greeting">Copier ma carte ✉</button><button class="dialog-secondary" id="download-card">Enregistrer en image ↓</button></div><p class="dialog-hint">Partage ton message, ou conserve cette petite lumière pour toi.</p>`);
  $('#finale-santa').addEventListener('click', () => openSanta());
  $('#finale-studio').addEventListener('click', () => VillageStudio.open(state));
  missionDialog.style.setProperty('--finale-accent', ending.accent);
  $('#greeting-text').addEventListener('input', event => {
    $('#greeting-preview').textContent = event.target.value.trim() || 'Un peu de lumière pour toi.';
  });
  $('#copy-greeting').addEventListener('click', async () => {
    const message = $('#greeting-text').value.trim() || 'Un peu de lumière pour toi.';
    const text = `✦ Le Village des Lumières ✦\n\n${message}\n\nAvec toute ma lumière ✨`;
    try { await navigator.clipboard.writeText(text); showToast('Ta carte est copiée ! ✉'); }
    catch {
      const input = $('#greeting-text'); input.focus(); input.select();
      showToast('Sélectionne le texte pour le copier.');
    }
  });
  $('#download-card').addEventListener('click', () => downloadGreetingCard($('#greeting-text').value.trim() || 'Un peu de lumière pour toi.'));
}
// Authored, silent dialogue: no video, remote voice or personal-data transmission.
function openSanta(page=0) {
  if (!model.canEnter('santa',state)) { guardChapter('tree'); return; }
  const ending=VillageStory.finale(state);
  const scenes=[
    ['Une lumière pour chaque fenêtre.', 'Entre, la porte est ouverte. Mira, Éloi et Alba m’ont raconté comment le village a retrouvé sa lumière. Ce soir, chacun de tes gestes compte.'],
    ['Je reconnais tes trois éclats.', ending.intention+' '+ending.winter+' '+ending.gift],
    ['La Lanterne des vœux est à toi.', 'Cette lanterne ne s’éteint pas quand on la partage. Confie-lui tes propres mots : une carte, un souvenir, ou simplement une pensée pour quelqu’un. Tu peux tout modifier et garder ta création sur cet appareil.']
  ];
  const [title,text]=scenes[page];
  openDialog(`${dialogHead('✦','À L’ATELIER DU PÈRE NOËL',title,escapeHtml(text))}<p class="dialog-hint">Une rencontre en trois instants · ${page+1} / 3 · lecture libre, sans son</p><div class="dialog-actions">${page<2?'<button class="dialog-primary" id="santa-next">'+(page===0?'Écouter son message':'Recevoir la Lanterne des vœux')+'</button>':'<button class="dialog-primary" id="santa-create">Composer mon souvenir</button>'}<button class="dialog-secondary" id="santa-return">Revenir au village</button></div>`);
  $('#santa-return').onclick=closeMission;
  if(page<2) $('#santa-next').onclick=()=>openSanta(page+1);
  else $('#santa-create').onclick=()=>{model.completeChapter('santa',state);saveState();updateView();VillageStudio.open(state);};
}
function wrapCanvasText(ctx, text, maxWidth) {
  const words = text.split(/\s+/);
  const lines = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? current + ' ' + word : word;
    if (ctx.measureText(candidate).width > maxWidth && current) { lines.push(current); current = word; }
    else current = candidate;
  }
  if (current) lines.push(current);
  return lines;
}
function downloadGreetingCard(message) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200; canvas.height = 800;
  const context = canvas.getContext('2d');
  if (!context) { showToast('La création de la carte n’est pas disponible.'); return; }
  const bg = context.createLinearGradient(0,0,1200,800);
  bg.addColorStop(0,'#243d59'); bg.addColorStop(1,'#0e1e37');
  context.fillStyle = bg; context.fillRect(0,0,1200,800);
  context.strokeStyle = '#c6a86e'; context.lineWidth = 3; context.strokeRect(42,42,1116,716);
  context.strokeStyle = '#d5bf8880'; context.lineWidth = 1; context.strokeRect(59,59,1082,682);
  // Étoiles décoratives, dessinées localement : aucun téléchargement externe.
  const points = [[116,127],[1080,121],[152,656],[1046,672],[950,195],[275,175]];
  context.fillStyle = '#ffdfa0';
  for (const [x,y] of points) {
    context.beginPath(); context.moveTo(x,y-10);context.lineTo(x+3,y-3);context.lineTo(x+10,y);context.lineTo(x+3,y+3);context.lineTo(x,y+10);context.lineTo(x-3,y+3);context.lineTo(x-10,y);context.lineTo(x-3,y-3);context.closePath();context.fill();
  }
  context.textAlign='center'; context.fillStyle='#f4d693';context.font='bold 24px Arial, sans-serif';context.fillText('LE VILLAGE DES LUMIÈRES · 2026',600,185);
  context.font='65px Georgia, serif';context.fillText('✦',600,300);
  let fontSize = 49;
  let lines = [];
  while (fontSize >= 27) {
    context.font = `${fontSize}px Georgia, serif`;
    lines = wrapCanvasText(context,message,940);
    if (lines.length * fontSize * 1.35 <= 260) break;
    fontSize -= 2;
  }
  context.fillStyle='#fff1d4';
  let y = 416 - (lines.length-1)*fontSize*.62;
  for (const line of lines) { context.fillText(line,600,y); y+=fontSize*1.35; }
  context.fillStyle='#bccbdd';context.font='26px Georgia, serif';context.fillText('✦ Avec toute ma lumière ✦',600,670);
  const link = document.createElement('a');
  link.download='ma-carte-village-des-lumieres.png'; link.href=canvas.toDataURL('image/png'); link.click();
  showToast('Ta carte a été enregistrée en image !');
}
function bindSVGButton(selector, handler) {
  const element = $(selector);
  element.addEventListener('click', handler);
  element.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); handler(); }
  });
}
function resetGame() {
  if (!window.confirm('Recommencer toute l’aventure ? Tes éclats et ton souhait seront effacés de ce navigateur.')) return;
  state = model.normalize({theme:state.theme,audioPreference:state.audioPreference}); saveState(); updateView(); showToast('Le village est prêt pour une nouvelle aventure !');
}

// Neige légère : canvas local, réduit ou arrêté selon les préférences d'accessibilité.
function startSnow() { if(!window.VillageSnow)window.VillageSnow=createVillageSnow(()=>state,id=>{snowAnimation=id;}); }

$('#theme-select').addEventListener('change', event => { if(model.setTheme(state,event.target.value)){ saveState(); updateView(); } });
function enterSceneChapter(chapter) { VillageScene.focusPlace(chapter); ({wishes:openWishes,snow:openSnow,gifts:openGifts,tree:openFinale}[chapter])(); }
$('#hero-action').addEventListener('click', () => enterSceneChapter(model.getHero(state).next));
document.querySelectorAll('[data-chapter]').forEach(button => button.addEventListener('click', ({currentTarget}) => enterSceneChapter(currentTarget.dataset.chapter)));
bindSVGButton('#house-wishes',openWishes);
bindSVGButton('#house-snow',()=>openSnow());
bindSVGButton('#house-gifts',openGifts);
bindSVGButton('#world-tree',openFinale);
$('#mission-close').addEventListener('click',closeMission);
$('#help-button').addEventListener('click',()=>helpDialog.showModal());
$('#help-close').addEventListener('click',()=>helpDialog.close());
$('#help-go').addEventListener('click',()=>{helpDialog.close();$('#village').scrollIntoView({behavior:'smooth'});});
$('#reset-button').addEventListener('click',resetGame);
// Migration is persisted under a new key; the V1 source remains intact.
try { const stored=JSON.parse(localStorage.getItem(model.KEY)); if (!stored || (stored.schemaVersion===2 && stored.narrativeVersion!==1)) model.saveState(localStorage, state); } catch { /* corrupt or session-only storage: retain the source until a real action */ }
setupAudio();
updateView();
startSnow();
setupCountdown();


document.querySelectorAll('[data-scene-action]').forEach(button => button.addEventListener('click', () => enterSceneChapter(button.dataset.sceneAction)));

$('#meet-santa').addEventListener('click', () => openSanta());
$('#open-studio').addEventListener('click', () => VillageStudio.open(state));
$('#show-tree').addEventListener('click', () => { VillageScene.focusPlace('tree'); $('#scene-frame').scrollIntoView({behavior:'instant',block:'center'}); });
