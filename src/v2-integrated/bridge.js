'use strict';

// Playback and reverse-frame mapping adapted from the accepted B.1 travelling.
window.VillageBridge = function (host, from, arrive) {
  const screen = host.querySelector('.street-screen');
  const progress = host.querySelector('progress');
  const title = host.querySelector('#adventure-title');
  const bank = host.querySelector('.street-bank');
  const skip = host.querySelector('#bridge-skip');
  const turn = host.querySelector('#bridge-turn');
  const narrow = matchMedia('(max-width:680px)');
  const frameInterval = 1 / 18;
  let journey = null;

  function dispose(video) {
    video.pause();
    video.removeAttribute('src');
    video.load();
    video.remove();
  }

  function clearTrip(keepLastFrame = false) {
    if (journey) {
      journey.events.abort();
      window.clearInterval(journey.watchdog);
      if (journey.frameCallback != null) journey.video.cancelVideoFrameCallback(journey.frameCallback);
      journey = null;
    }
    for (const video of [...screen.children]) {
      if (keepLastFrame && video.classList.contains('present')) {
        video.pause();
        video.removeAttribute('id');
      } else {
        dispose(video);
      }
    }
  }

  function endTrip(trip, failure = false) {
    if (journey !== trip) return;
    arrive(trip.to, failure, trip.from);
  }

  function mediaFraction(trip) {
    if (!Number.isFinite(trip.video.duration) || !trip.revealed) return trip.startFraction;
    const time = trip.lastFrameTime ?? trip.video.currentTime;
    const lastFrame = Math.max(frameInterval, trip.video.duration - frameInterval);
    return Math.min(1, Math.max(0, time / lastFrame));
  }

  function describeFrame(trip, time) {
    const outwardTime = trip.to === 'pont' ? time : Math.max(0, trip.video.duration - frameInterval - time);
    const phase = outwardTime < 32 * frameInterval ? 'place' : outwardTime < 85 * frameInterval ? 'deck' : 'bank';
    if (trip.phase !== phase) {
      trip.phase = phase;
      bank.textContent = { place: 'Près de la Place', deck: 'Sur le tablier', bank: 'Rive sud' }[phase];
    }
    progress.value = mediaFraction(trip);
  }

  function showFrame(trip, time) {
    if (journey !== trip || !trip.positioned || trip.video.seeking) return;
    if (!trip.revealed) {
      trip.revealed = true;
      trip.video.classList.add('present');
      for (const old of [...screen.children]) {
        if (old !== trip.video) dispose(old);
      }
    }
    trip.lastFrameTime = time;
    describeFrame(trip, time);
  }

  function play(trip) {
    if (journey !== trip || !trip.positioned || document.hidden) return;
    trip.video.play().catch(error => {
      if (journey === trip && !document.hidden && error.name !== 'AbortError') endTrip(trip, true);
    });
  }

  function beginTrip(from, to, startFraction = 0) {
    const turning = Boolean(journey);
    const keepFocus = turning && document.activeElement === turn;
    clearTrip(turning);
    const direction = to === 'pont' ? 'aller' : 'retour';
    host.dataset.crossing = direction;
    bank.textContent = 'En chemin';
    title.textContent = direction === 'aller' ? 'Vers le pont' : 'Vers la Place';
    progress.value = startFraction;
    progress.hidden = false;
    if (!keepFocus) skip.focus({ preventScroll: true });

    const video = document.createElement('video');
    video.id = 'journey';
    video.preload = 'auto';
    video.playsInline = true;
    video.muted = true;
    video.defaultMuted = true;
    video.disablePictureInPicture = true;
    screen.append(video);
    const events = new AbortController();
    const trip = {
      from, to, video, events, startFraction, positioned: startFraction === 0, revealed: false,
      lastAlive: performance.now(), sampledTime: -1, phase: null, frameCallback: null,
      destinationPhoto: new Image(),
    };
    journey = trip;
    const on = (type, fn) => video.addEventListener(type, fn, { signal: events.signal });
    on('error', () => endTrip(trip, true));
    on('ended', () => endTrip(trip));
    on('loadedmetadata', () => {
      if (journey !== trip) return;
      if (!Number.isFinite(video.duration) || video.duration <= 0) return endTrip(trip, true);
      if (startFraction > 0) {
        video.currentTime = startFraction * Math.max(0, video.duration - frameInterval);
      } else {
        play(trip);
      }
    });
    on('seeked', () => {
      trip.positioned = true;
      play(trip);
    });
    if ('requestVideoFrameCallback' in video) {
      const frame = (_now, metadata) => {
        if (journey !== trip) return;
        showFrame(trip, metadata.mediaTime);
        trip.frameCallback = video.requestVideoFrameCallback(frame);
      };
      trip.frameCallback = video.requestVideoFrameCallback(frame);
    } else {
      on('playing', () => showFrame(trip, video.currentTime));
      on('timeupdate', () => showFrame(trip, video.currentTime));
    }
    trip.watchdog = window.setInterval(() => {
      if (document.hidden) return;
      if (Math.abs(video.currentTime - trip.sampledTime) > .012) {
        trip.sampledTime = video.currentTime;
        trip.lastAlive = performance.now();
      } else if (performance.now() - trip.lastAlive > (trip.revealed ? 4500 : 6500)) {
        endTrip(trip, true);
      }
    }, 400);
    const size = narrow.matches ? 'mobile' : 'wide';
    video.src = VillageStreets.media + direction + '-' + size + '.mp4';
    trip.destinationPhoto.src = VillageStreets.media + to + '-' + size + '.webp';
    play(trip);
  }

  skip.onclick = () => { if (journey) endTrip(journey); };
  turn.onclick = () => {
    if (journey) beginTrip(journey.to, journey.from, 1 - mediaFraction(journey));
  };
  const cancel = event => {
    if (!journey) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    arrive(journey.from);
  };
  function visibility() {
    if (!journey) return;
    journey.lastAlive = performance.now();
    if (document.hidden) journey.video.pause();
    else play(journey);
  }
  host.addEventListener('cancel', cancel, true);
  document.addEventListener('visibilitychange', visibility);
  beginTrip(from, from === 'place' ? 'pont' : 'place');
  const unbind = VillageStreets.bindMovement(host, () => { if (journey) endTrip(journey); });
  return () => {
    unbind();
    clearTrip();
    delete host.dataset.crossing;
    host.removeEventListener('cancel', cancel, true);
    document.removeEventListener('visibilitychange', visibility);
  };
};
