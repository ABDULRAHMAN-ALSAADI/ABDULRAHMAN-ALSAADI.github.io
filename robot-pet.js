(() => {
  'use strict';

  const app = document.getElementById('app');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const atlas = new Image();
  const animationSpeed = 1.5;
  const poses = {
    idle: { row: 0, timing: [220, 150, 180, 120, 150, 220] },
    walk: { row: 1, timing: [170, 170, 170, 170, 170, 170, 170, 170] },
    wave: { row: 2, timing: [130, 155, 190, 270, 220, 145] },
    happy: { row: 3, timing: [115, 145, 165, 265, 175, 145] }
  };

  let station;
  let canvas;
  let context;
  let ready = false;
  let onScreen = false;
  let greeted = false;
  let timer;
  let walking;
  let offset = 0;
  let idleCount = 0;
  let clicks = 0;

  function draw(name, frame = 0) {
    canvas.dataset.pose = name;
    canvas.dataset.frame = frame;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(atlas, frame * 96, poses[name].row * 88, 96, 88, 0, 0, 96, 88);
  }

  function play(name, done, frame = 0) {
    draw(name, frame);
    const timing = poses[name].timing;
    timer = setTimeout(
      () => frame + 1 < timing.length ? play(name, done, frame + 1) : done(),
      timing[frame] / animationSpeed
    );
  }

  function stop() {
    clearTimeout(timer);
    if (!walking) return;
    const transform = getComputedStyle(canvas).transform;
    offset = transform === 'none' ? 0 : new DOMMatrixReadOnly(transform).m41;
    walking.cancel();
    walking = undefined;
    canvas.style.transform = 'translateX(' + offset + 'px)';
  }

  function stroll() {
    const next = offset === 0 ? 22 : -Math.sign(offset) * 22;
    canvas.style.scale = next < offset ? '-1 1' : '1';
    const animation = canvas.animate(
      [{ transform: 'translateX(' + offset + 'px)' }, { transform: 'translateX(' + next + 'px)' }],
      { duration: 1360 / animationSpeed, easing: 'ease-in-out', fill: 'forwards' }
    );
    walking = animation;
    play('walk', () => {
      offset = next;
      canvas.style.transform = 'translateX(' + offset + 'px)';
      walking.cancel();
      walking = undefined;
      settle();
    });
  }

  function settle() {
    draw('idle');
    if (reducedMotion.matches || !onScreen || document.hidden) return;
    timer = setTimeout(() => {
      if (idleCount++ % 3 === 1) stroll();
      else play('idle', settle);
    }, 3800);
  }

  function syncAnimation() {
    if (!ready || !station) return;
    stop();
    if (!onScreen || document.hidden) return;
    if (!greeted && !reducedMotion.matches) {
      greeted = true;
      draw('idle');
      timer = setTimeout(() => play('wave', settle), 330);
    } else {
      settle();
    }
  }

  function interact() {
    if (!ready) return;
    stop();
    greeted = true;
    const reaction = clicks++ % 2 === 0 ? 'wave' : 'happy';
    if (reducedMotion.matches) {
      draw(reaction, 3);
      timer = setTimeout(settle, 1150);
    } else {
      play(reaction, settle);
    }
  }

  const observer = new IntersectionObserver(([entry]) => {
    if (entry.target !== station) return;
    onScreen = entry.isIntersecting;
    syncAnimation();
  }, { threshold: .3 });

  function mount() {
    const next = app.querySelector('.robotStation');
    if (next === station) return;
    stop();
    observer.disconnect();
    station = next;
    onScreen = false;
    offset = 0;
    if (!station) return;
    canvas = station.querySelector('canvas');
    context = canvas.getContext('2d');
    station.querySelector('button').addEventListener('click', interact);
    if (ready) draw('idle');
    observer.observe(station);
  }

  new MutationObserver(mount).observe(app, { childList: true });
  document.addEventListener('visibilitychange', syncAnimation);
  reducedMotion.addEventListener('change', syncAnimation);
  atlas.onload = () => {
    ready = true;
    if (station) draw('idle');
    syncAnimation();
  };
  atlas.src = 'assets/media/robot-pet.webp';
  mount();
})();
