// The photograph remains illuminated when animation is paused.
(() => {
  const garland = document.querySelector('.village-guirlande');
  if (!garland || !window.IntersectionObserver) return;
  let onScreen = false;
  function sync() { garland.toggleAttribute('data-visible', onScreen && !document.hidden); }
  new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; sync(); }).observe(garland);
  document.addEventListener('visibilitychange', sync);
})();
