(() => {
  'use strict';

  const pet = document.getElementById('robotPet');
  const interact = pet.querySelector('.robotPetInteract');
  const dismiss = pet.querySelector('.robotPetDismiss');
  const canvas = pet.querySelector('canvas');
  const context = canvas.getContext('2d');
  const lightbox = document.getElementById('lb');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const atlas = new Image();
  const setting = 'portfolio-robot-hidden';
  const poses = {
    idle: { row: 0, timing: [160, 135, 145, 115, 120, 170] },
    walk: { row: 1, timing: [95, 95, 95, 95, 95, 95, 95, 95] },
    wave: { row: 2, timing: [100, 140, 160, 230, 180, 150] },
    happy: { row: 3, timing: [90, 135, 145, 285, 150, 135] },
    sleep: { row: 4, timing: [130, 180, 220, 330, 440, 650] }
  };

  let hidden = false;
  try {
    hidden = localStorage.getItem(setting) === '1';
  } catch {}
  let ready = false;
  let position = null;
  let rest = 0;
  let timer = 0;
  let nextPlacement = 0;
  let movement;
  let destination;
  let pose = 'idle';
  let clicked = 0;
  let lastActivity = performance.now();

  function draw(name, frame = 0) {
    pose = name;
    canvas.dataset.pose = name;
    canvas.dataset.frame = frame;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(atlas, frame * 96, poses[name].row * 88, 96, 88, 0, 0, 96, 88);
  }

  function setPosition(x) {
    position = x;
    pet.style.left = x + 'px';
  }

  function clearMovement() {
    if (!movement) return;
    setPosition(pet.getBoundingClientRect().left);
    movement.cancel();
    movement = undefined;
    destination = undefined;
  }

  function play(name, next, frame = 0) {
    draw(name, frame);
    const timing = poses[name].timing;
    timer = setTimeout(
      () => frame + 1 < timing.length ? play(name, next, frame + 1) : next(),
      timing[frame]
    );
  }

  function settle() {
    draw('idle');
    if (!reducedMotion.matches) timer = setTimeout(choose, 4500 + Math.random() * 4800);
  }

  function protectedRects(bounds) {
    const nearPet = box => box.bottom > bounds.top - 6 && box.top < bounds.bottom + 6;
    const controls = document.querySelectorAll(
      '#app a, #app button, #app input, #app summary, #app .card:has(.projectCardLink), #toTop'
    );
    const boxes = [...controls].flatMap(element => {
      const rects = [...element.getClientRects()].filter(nearPet);
      return rects.length && getComputedStyle(element).visibility === 'visible' ? rects : [];
    });
    const range = document.createRange();
    for (const element of document.querySelectorAll('#app h1, #app h2, #app h3, #app p, #app .footerIdentity')) {
      if (!nearPet(element.getBoundingClientRect())) continue;
      range.selectNodeContents(element);
      boxes.push(...[...range.getClientRects()].filter(nearPet));
    }
    return boxes;
  }

  function clearLane(from, to, bounds, controls) {
    const left = Math.min(from, to);
    const right = Math.max(from, to) + bounds.width;
    return !controls.some(box =>
      box.width && box.height && box.right > left - 6 && box.left < right + 6 &&
      box.bottom > bounds.top - 6 && box.top < bounds.bottom + 6
    );
  }

  function choose() {
    if (performance.now() - lastActivity > 46000) {
      play('sleep', () => {
        draw('sleep', 5);
      });
      return;
    }

    const bounds = pet.getBoundingClientRect();
    const edge = Math.max(10, document.documentElement.clientWidth - bounds.width - 10);
    const nearLeftEdge = rest < edge / 2;
    const offset = Math.min(64, Math.max(16, edge / 4));
    const outward = nearLeftEdge ? -offset : offset;
    const next = Math.min(edge, Math.max(10, rest + (Math.abs(position - rest) < 5 ? -outward : 0)));
    if (Math.random() < .57 && Math.abs(position - next) > 8 &&
        clearLane(position, next, bounds, protectedRects(bounds))) {
      walk(next);
    } else {
      play(Math.random() < .72 ? 'idle' : 'wave', settle);
    }
  }

  function walk(next) {
    const distance = next - position;
    pet.dataset.facing = distance > 0 ? 'right' : 'left';
    destination = next;
    movement = pet.animate(
      [{ transform: 'translateX(0)' }, { transform: 'translateX(' + distance + 'px)' }],
      { duration: 760, fill: 'forwards' }
    );
    const walkAnimation = movement;
    walkAnimation.onfinish = () => {
      if (movement !== walkAnimation) return;
      setPosition(next);
      walkAnimation.cancel();
      movement = undefined;
      destination = undefined;
    };
    play('walk', settle);
  }

  function place() {
    nextPlacement = 0;
    const suspended = hidden || !ready || document.hidden || lightbox.classList.contains('on');
    const bounds = pet.getBoundingClientRect();
    const edge = document.documentElement.clientWidth - bounds.width - 10;
    const controls = suspended ? [] : protectedRects(bounds);
    const here = bounds.left;
    const fits = x => x >= 10 && x <= edge && clearLane(x, x, bounds, controls);
    let spot = null;

    if (!suspended) {
      if (position !== null && fits(here)) {
        spot = here;
      } else {
        const options = document.documentElement.dir === 'rtl' ? [edge, 10] : [10, edge];
        spot = options.find(fits) ?? null;
      }
    }
    const wasVisible = !pet.inert;
    const canStay = spot !== null && position !== null && spot === here;
    if (!canStay || (movement && !clearLane(here, destination, bounds, controls))) {
      clearMovement();
      if (!canStay) position = null;
      if (spot !== null) {
        rest = spot;
        setPosition(spot);
      }
      if (wasVisible) {
        clearTimeout(timer);
        if (spot !== null) settle();
      }
    }
    pet.inert = spot === null;
    pet.classList.toggle('visible', spot !== null);
    if (spot !== null && !wasVisible) settle();
  }

  function queuePlacement() {
    if (!nextPlacement) nextPlacement = requestAnimationFrame(place);
  }

  function updateControls() {
    const arabic = document.documentElement.lang === 'ar';
    interact.setAttribute('aria-label', arabic ? 'العب مع الروبوت' : 'Play with the robot');
    dismiss.setAttribute('aria-label', arabic ? 'أخفِ الروبوت' : 'Hide robot');
    dismiss.title = dismiss.getAttribute('aria-label');
    const restore = document.querySelector('[data-show-robot]');
    if (restore) restore.hidden = !hidden || !ready;
    queuePlacement();
  }

  function setHidden(value) {
    hidden = value;
    try {
      localStorage.setItem(setting, value ? '1' : '0');
    } catch {}
    updateControls();
    if (!value) {
      place();
      if (!pet.inert) interact.focus({ preventScroll: true });
    }
  }

  function noteActivity() {
    lastActivity = performance.now();
    if (pose === 'sleep' && !pet.inert) {
      clearTimeout(timer);
      settle();
    }
  }

  interact.addEventListener('click', () => {
    noteActivity();
    clearTimeout(timer);
    clearMovement();
    const reaction = clicked++ % 2 === 0 ? 'wave' : 'happy';
    if (reducedMotion.matches) {
      draw(reaction, 3);
      timer = setTimeout(settle, 1100);
    } else {
      play(reaction, settle);
    }
  });
  dismiss.addEventListener('click', () => setHidden(true));
  document.addEventListener('click', event => {
    if (event.target.closest('[data-show-robot]')) setHidden(false);
  });
  window.addEventListener('scroll', () => {
    noteActivity();
    queuePlacement();
  }, { passive: true });
  window.addEventListener('resize', queuePlacement, { passive: true });
  document.addEventListener('pointerdown', noteActivity, { passive: true });
  document.addEventListener('visibilitychange', place);
  reducedMotion.addEventListener('change', () => {
    clearTimeout(timer);
    clearMovement();
    if (!pet.inert) settle();
  });
  new MutationObserver(updateControls).observe(document.getElementById('app'), { childList: true });
  new MutationObserver(queuePlacement).observe(lightbox, { attributes: true, attributeFilter: ['class'] });
  atlas.onload = () => {
    ready = true;
    updateControls();
  };
  atlas.src = 'assets/media/robot-pet.webp';
})();
