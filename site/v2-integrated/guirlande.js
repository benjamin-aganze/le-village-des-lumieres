// The photograph remains illuminated when animation is paused.
(() => {
  const garland = document.querySelector('.village-guirlande');
  if (!garland || !window.IntersectionObserver) return;
  const image = garland.querySelector('img');
  let revision = 0;
  async function waitForPhoto() {
    const current = ++revision;
    garland.removeAttribute('data-photo-ready');
    if (!image.complete || !image.naturalWidth) return;
    try { await image.decode(); } catch { return; }
    if (current === revision && image.complete && image.naturalWidth) {
      garland.setAttribute('data-photo-ready', '');
    }
  }
  image.addEventListener('load', waitForPhoto);
  image.addEventListener('error', waitForPhoto);
  matchMedia('(max-width:600px)').addEventListener('change', waitForPhoto);
  waitForPhoto();
  let onScreen = false;
  function sync() { garland.toggleAttribute('data-visible', onScreen && !document.hidden); }
  new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; sync(); }).observe(garland);
  document.addEventListener('visibilitychange', sync);
})();
