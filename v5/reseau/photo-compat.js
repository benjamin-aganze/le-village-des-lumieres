(() => {
  const allowed = new Set([
    'workshop-thumb','chalet-thumb','santa-mobile','santa-desktop','atelier-vivant/portrait',
    'atelier-vivant/bench','atelier-vivant/room','post-mobile','post-desktop','workshop-mobile',
    'workshop-desktop','chalet-mobile','chalet-desktop','village-mobile','village-desktop',
    'village-ouverture-540','village-ouverture-810','approach-mobile','approach-desktop'
  ]);

  function source(raw) {
    if (!raw) return null;
    const url = new URL(raw, location.href);
    if (url.origin !== location.origin) return null;
    const id = /^\/v2-integrated\/assets\/(.+)\.avif$/.exec(url.pathname)?.[1];
    return allowed.has(id) ? '/v5/reseau/photos/' + id.replace('/', '-') + '.jpg' : null;
  }

  function replace(img) {
    const path = source(img.currentSrc || img.src);
    if (!path) return false;
    // Only the current failed selection and its picture sources are replaced.
    if (img.parentElement?.localName === 'picture') {
      for (const node of img.parentElement.querySelectorAll(':scope > source')) node.remove();
    }
    img.removeAttribute('srcset');
    img.src = path;
    return true;
  }

  window.VillagePhotoFallback = source;
  window.VillagePhotoDecode = async img => {
    try {
      await img.decode();
    } catch (error) {
      const fallbackInProgress = new URL(img.src, location.href).pathname.startsWith('/v5/reseau/photos/');
      if (!fallbackInProgress && !replace(img)) throw error;
      await img.decode();
    }
    return img.currentSrc || img.src;
  };

  document.addEventListener('error', event => {
    if (event.target instanceof HTMLImageElement) replace(event.target);
  }, true);
  for (const img of document.images) {
    if (img.complete && !img.naturalWidth && img.currentSrc) replace(img);
  }
})();
