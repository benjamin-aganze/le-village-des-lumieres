// Session-only additions. The historic journals retain their own commit rules.
const progress=new Map(),souvenirs=new Map();
export function noteGame(game,round,finished){
  const prior=progress.get(game)||{completed:new Set()};
  if(finished)prior.completed.add(round);
  Object.assign(prior,{round,finished});progress.set(game,prior);
}
export function gameLabel(game){
  const v=progress.get(game);
  if(!v)return '';
  return v.finished?' · réussie ('+v.completed.size+')':' · reprendre la configuration '+(v.round+1);
}
export function keep(print,canvas,title){
  const image=canvas.toDataURL('image/png');
  for(const old of souvenirs.values())if(old.attemptId===print.attemptId && old.image===image)return 'Ce souvenir est déjà dans votre galerie.';
  if(souvenirs.size>=20)return 'La galerie de cet onglet contient vingt créations. Téléchargez ce nouveau PNG pour le conserver.';
  souvenirs.set(souvenirs.size,{attemptId:print.attemptId,image,title:title||'Les fenêtres veillent',units:print.result.units});
  return 'Souvenir disponible dans la Galerie et le Passage jusqu’au rechargement.';
}
export function shelf(container){
  if(!container||!souvenirs.size)return;
  const prior=container.querySelector('[data-souvenirs]');
  if(prior?.dataset.souvenirs===String(souvenirs.size))return;
  prior?.remove();
  const box=document.createElement('section');box.dataset.souvenirs=String(souvenirs.size);
  const h=document.createElement('h3');h.textContent='Souvenirs composés dans cet onglet';box.append(h);
  for(const item of souvenirs.values()){
    const figure=document.createElement('figure'),image=document.createElement('img'),caption=document.createElement('figcaption'),link=document.createElement('a');
    image.src=item.image;image.alt=item.title;image.width=280;image.style.maxWidth='100%';
    caption.textContent=item.title+' · '+item.units+' unités distribuées';link.href=item.image;link.download='souvenir.png';link.textContent='Télécharger ce souvenir';
    figure.append(image,caption,link);box.append(figure);
  }
  container.append(box);
}
