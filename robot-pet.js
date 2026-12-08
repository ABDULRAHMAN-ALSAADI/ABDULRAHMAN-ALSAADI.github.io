(() => {
  'use strict';

  const pet = document.getElementById('robotPet');
  const interact = pet.querySelector('.robotPetInteract');
  const dismiss = pet.querySelector('.robotPetDismiss');
  const canvas = pet.querySelector('canvas');
  const context = canvas.getContext('2d');
  const lightbox = document.getElementById('lb');
  const app = document.getElementById('app');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const atlas = new Image();
  const poses = {
    idle: { row: 0, timing: [140, 95, 95, 80, 90, 110] },
    walk: { row: 1, timing: [65, 65, 65, 65, 65, 65, 65, 65] },
    wave: { row: 2, timing: [75, 95, 120, 140, 135, 110] },
    happy: { row: 3, timing: [70, 95, 110, 180, 115, 90] },
    sleep: { row: 4, timing: [110, 125, 160, 230, 300, 520] }
  };

  let ready = false;
  let hidden = false;
  let position;
  let timer;
  let movement;
  let destination;
  let placementFrame;
  let pointing;
  const visited = new WeakSet();
  let routeIndex = 0;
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

  function viewport() {
    const width = document.documentElement.clientWidth;
    return {
      left: 8,
      right: Math.max(8, width - pet.offsetWidth - 8),
      top: Math.min(106, Math.round(innerHeight * .19)),
      bottom: Math.max(8, innerHeight - pet.offsetHeight - 10)
    };
  }

  function setPosition(x, y) {
    position = { x, y };
    pet.style.left = x + 'px';
    pet.style.top = y + 'px';
  }

  function stopWalking() {
    if (!movement) return;
    const box = pet.getBoundingClientRect();
    movement.cancel();
    movement = undefined;
    destination = undefined;
    setPosition(box.left, box.top);
    updateHitTargets();
  }

  function stopPointing() {
    pointing = undefined;
    delete pet.dataset.pointing;
  }

  function play(name, next, frame = 0) {
    draw(name, frame);
    const timing = poses[name].timing;
    timer = setTimeout(
      () => frame + 1 < timing.length ? play(name, next, frame + 1) : next(),
      timing[frame]
    );
  }

  function settle(delay = 1000 + Math.random() * 650) {
    draw('idle');
    if (!reducedMotion.matches) timer = setTimeout(choose, delay);
  }

  // Sample the two small hit targets so underlying links stay clickable during travel and scrolling.
  function updateHitTargets() {
    const selector = 'a, button, input, select, textarea, summary, [role="button"], .card:has(.projectCardLink)';
    for (const button of [interact, dismiss]) {
      const rect = button.getBoundingClientRect();
      const points = [[.5, .5], [.15, .15], [.85, .15], [.15, .85], [.85, .85]];
      const occupied = points.some(([x, y]) =>
        document.elementsFromPoint(rect.left + rect.width * x, rect.top + rect.height * y).some(el =>
          !pet.contains(el) && el.closest(selector)
        )
      );
      button.classList.toggle('robotPetPassThrough', occupied);
    }
  }

  function projectToVisit() {
    const viewportHeight = innerHeight;
    const cards = [...app.querySelectorAll('#featured .card:has(.projectCardLink), .grid .card:has(.projectCardLink)')];
    const visible = cards.filter(card => {
      const box = card.getBoundingClientRect();
      return box.bottom > viewportHeight * .36 && box.top < viewportHeight * .65;
    });
    return visible.find(card => !visited.has(card) && card.querySelector('[href$="/scara-robotic-arm"]')) ||
      visible.find(card => !visited.has(card));
  }

  function projectStop(card, area) {
    const box = card.getBoundingClientRect();
    const center = box.left + box.width / 2;
    const above = box.top - pet.offsetHeight - 12;
    const below = box.bottom + 12;
    if (box.left >= pet.offsetWidth + 20 || box.right + pet.offsetWidth + 20 <= area.right + pet.offsetWidth) {
      const x = box.left >= pet.offsetWidth + 20 ? box.left - pet.offsetWidth - 12 : box.right + 12;
      return { x, y: Math.min(area.bottom, Math.max(area.top, box.top + 26)) };
    }
    const x = Math.max(area.left, Math.min(area.right, center - pet.offsetWidth / 2));
    return { x, y: Math.min(area.bottom, Math.max(area.top, above >= area.top ? above : below)) };
  }

  function pointAt(card) {
    if (!card.isConnected) {
      settle();
      return;
    }
    const box = card.getBoundingClientRect();
    if (box.bottom < 0 || box.top > innerHeight) {
      settle();
      return;
    }
    pointing = card;
    visited.add(card);
    const x = position.x + interact.offsetWidth / 2;
    const y = position.y + pet.offsetHeight / 2;
    const dx = box.left + box.width / 2 - x;
    const dy = box.top + box.height / 2 - y;
    pet.dataset.facing = dx >= 0 ? 'right' : 'left';
    pet.style.setProperty('--point-angle', Math.atan2(dy, dx) + 'rad');
    pet.dataset.pointing = 'true';
    play('wave', () => {
      timer = setTimeout(() => {
        stopPointing();
        settle(500);
      }, 550);
    });
  }

  function choose() {
    if (performance.now() - lastActivity > 65000) {
      play('sleep', () => draw('sleep', 5));
      return;
    }

    const area = viewport();
    const project = projectToVisit();
    if (project) {
      const spot = projectStop(project, area);
      walk(spot, () => pointAt(project));
      return;
    }
    const route = [
      { x: area.right, y: area.top },
      { x: area.left, y: area.top },
      { x: area.left, y: area.bottom },
      { x: area.right, y: area.bottom }
    ];
    const next = route[routeIndex++ % route.length];
    if (Math.hypot(next.x - position.x, next.y - position.y) < 20) {
      play('idle', () => settle(450));
    } else {
      walk(next, () => settle());
    }
  }

  function walk(next, arrive) {
    const dx = next.x - position.x;
    const dy = next.y - position.y;
    const distance = Math.hypot(dx, dy);
    if (distance < 8) {
      arrive();
      return;
    }
    if (Math.abs(dx) > 8) pet.dataset.facing = dx > 0 ? 'right' : 'left';
    destination = next;
    const animation = pet.animate(
      [{ transform: 'translate(0, 0)' }, { transform: 'translate(' + dx + 'px,' + dy + 'px)' }],
      { duration: Math.max(330, Math.min(2300, distance * 3)), fill: 'forwards' }
    );
    movement = animation;
    animation.onfinish = () => {
      if (movement !== animation) return;
      clearTimeout(timer);
      setPosition(next.x, next.y);
      animation.cancel();
      movement = undefined;
      destination = undefined;
      updateHitTargets();
      arrive();
    };
    const stride = () => {
      updateHitTargets();
      play('walk', stride);
    };
    stride();
  }

  function place() {
    placementFrame = 0;
    const visible = ready && !hidden && !document.hidden && !lightbox.classList.contains('on');
    const wasVisible = !pet.inert;
    pet.inert = !visible;
    pet.classList.toggle('visible', visible);
    if (!visible) {
      clearTimeout(timer);
      stopWalking();
      stopPointing();
      return;
    }

    const area = viewport();
    if (!position) {
      const rtl = document.documentElement.dir === 'rtl';
      setPosition(rtl ? area.left : area.right, area.top);
      routeIndex = rtl ? 2 : 1;
    }
    if ([position, destination].some(point => point && (point.x > area.right || point.y > area.bottom))) {
      stopWalking();
      setPosition(Math.min(position.x, area.right), Math.min(position.y, area.bottom));
      if (wasVisible && pose === 'walk') {
        clearTimeout(timer);
        settle();
      }
    }
    updateHitTargets();
    if (!wasVisible) settle(650);
  }

  function queuePlacement() {
    if (!placementFrame) placementFrame = requestAnimationFrame(place);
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
    stopWalking();
    stopPointing();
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
    if (pointing) stopPointing();
    queuePlacement();
  }, { passive: true });
  window.addEventListener('resize', queuePlacement, { passive: true });
  document.addEventListener('pointerdown', noteActivity, { passive: true });
  document.addEventListener('visibilitychange', place);
  reducedMotion.addEventListener('change', () => {
    clearTimeout(timer);
    stopWalking();
    stopPointing();
    if (!pet.inert) settle();
  });
  new MutationObserver(updateControls).observe(app, { childList: true });
  new MutationObserver(queuePlacement).observe(lightbox, { attributes: true, attributeFilter: ['class'] });
  atlas.onload = () => {
    ready = true;
    updateControls();
  };
  atlas.src = 'assets/media/robot-pet.webp';
})();
