(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches || document.hidden || location.hash) return;
  try {
    const key = 'village-reveil-session-v1';
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, '1');
  } catch { return; }

  const veil = document.createElement('div');
  veil.className = 'reveil-voile';
  veil.setAttribute('aria-hidden', 'true');
  const stand = document.createElement('div');
  stand.className = 'reveil-lampe';
  const lamp = new Image(256, 256);
  lamp.alt = '';
  lamp.fetchPriority = 'low';
  let finished = false;
  let deadline;
  function finish() {
    finished = true;
    clearTimeout(deadline);
    veil.remove();
    for (const event of ['keydown','pointerdown','wheel','pagehide']) window.removeEventListener(event, finish, true);
    document.removeEventListener('visibilitychange', finish);
    reduced.removeEventListener('change', finish);
  }
  for (const event of ['keydown','pointerdown','wheel','pagehide']) window.addEventListener(event, finish, {capture:true,passive:true});
  reduced.addEventListener('change', finish);
  document.addEventListener('visibilitychange', finish);
  deadline = setTimeout(finish, 950);
  lamp.onload = () => {
    if (finished) return;
    clearTimeout(deadline);
    const glow = lamp.cloneNode();
    glow.className = 'reveil-verre';
    stand.append(lamp, glow);
    veil.append(stand);
    document.body.append(veil);
    deadline = setTimeout(finish, 2050);
  };
  lamp.onerror = finish;
  lamp.src = 'v2-integrated/assets/marque/lanterne.webp';
})();
