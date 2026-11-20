'use strict';

// The activity IDs belong to the saved game. Street names are presentation only.
window.VillageStreets = (() => {
  const media = 'v2-integrated/assets/streets/';
  const locations = {
    place: {
      title: 'La Place des Lumières', bank: 'Au pied du grand sapin',
      alt: 'La Place enneigée, le grand sapin et le pont qui franchit le ruisseau.',
      intro: 'Trois chemins s’ouvrent entre les maisons. Lequel suivrez-vous ce soir ?'
    },
    ruelle: {
      title: 'Ruelle des Lanternes', bank: 'Du côté de la Poste', game: 'lantern-path',
      alt: 'Des lanternes suspendues éclairent une ruelle enneigée entre les vitrines.',
      intro: 'Une enfilade de fanaux s’allume entre les maisons. Retrouvez les trois balises qui dessineront le chemin de votre boule à neige.'
    },
    pont: {
      title: 'Pont des Souhaits', bank: 'Sur la rive sud', game: 'constellation',
      alt: 'Les parapets enneigés encadrent la vue sur les fenêtres et le sapin de la Place.',
      intro: 'Depuis les parapets, Éloi vous invite à lire le ciel. Reliez cinq étoiles pour emporter leur dessin à l’atelier.'
    },
    passage: {
      title: 'Passage des Échoppes', bank: 'Sous les enseignes', game: 'collective',
      alt: 'Entre les échoppes de bois, les guirlandes suivent le passage jusqu’aux maisons.',
      intro: 'Les vitrines attendent le signal de la Place. Accordez les trois relais pour que les quatre quartiers s’éclairent ensemble.'
    }
  };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let still = false;
  const withoutMotion = () => still || reduced.matches || document.documentElement.dataset.effects === 'off'
    || document.documentElement.dataset.effects === 'reduced';
  const locationFor = game => Object.keys(locations).find(key => locations[key].game === game);
  function picture(key) {
    return `<picture class="street-photo"><source media="(max-width:680px)" srcset="${media}${key}-mobile.webp"><img src="${media}${key}-wide.webp" width="1600" height="900" alt="${locations[key].alt}"></picture>`;
  }
  function movement() {
    return '<label class="street-motion"><input type="checkbox" id="street-still"> Sans mouvement</label>';
  }
  function bindMovement(host, onChange) {
    const field = host.querySelector('#street-still');
    if (!field) return () => {};
    function sync() {
      field.checked = withoutMotion();
      field.disabled = reduced.matches || ['off', 'reduced'].includes(document.documentElement.dataset.effects);
      host.dataset.still = String(field.checked);
      if (field.checked) onChange?.();
    }
    field.onchange = () => { still = field.checked; sync(); };
    reduced.addEventListener('change', sync);
    sync();
    return () => reduced.removeEventListener('change', sync);
  }
  function landing(key, complete) {
    if (key === 'place') {
      return `<p>${locations.place.intro}</p><nav class="street-index" aria-label="Les rues de la Place">${Object.entries(locations).filter(([,s]) => s.game).map(([id,s]) =>
        `<button data-street="${id}"><span>${s.title}</span><small>${VillageActivities.get(s.game).title}</small><b aria-hidden="true">↗</b></button>`).join('')}</nav>${movement()}`;
    }
    const street = locations[key], game = VillageActivities.get(street.game);
    return `<p>${street.intro}</p><div class="street-actions"><button class="street-primary" data-activity="${game.id}">${game.title} <span aria-hidden="true">→</span></button>
      ${key === 'pont' ? '<button data-cross="pont">Retraverser le pont</button>' : ''}</div>
      ${complete ? '<p class="street-earned">Découverte inscrite au Carnet</p>' : ''}${key === 'pont' ? movement() : ''}`;
  }
  return {locations, media, locationFor, picture, landing, movement, bindMovement, withoutMotion};
})();
