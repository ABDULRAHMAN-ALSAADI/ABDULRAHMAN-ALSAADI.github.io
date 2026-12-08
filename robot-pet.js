(() => {
  'use strict';

  const app = document.getElementById('app');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const atlas = new Image();
  const animationSpeed = 1.2;
  const poses = {
    idle: { row: 0, timing: [220, 150, 180, 120, 150, 220] },
    walk: { row: 1, timing: [170, 170, 170, 170, 170, 170, 170, 170] },
    wave: { row: 2, timing: [130, 155, 190, 270, 220, 145] },
    happy: { row: 3, timing: [115, 145, 165, 265, 175, 145] },
    sleep: { row: 4, timing: [130, 180, 220, 300, 400, 420] }
  };
  const stops = ['email', 'sleep', 'play', 'blink', 'home'];
  const home = { x: 0, y: 0 };

  let station;
  let button;
  let email;
  let canvas;
  let context;
  let ready = false;
  let onScreen = false;
  let greeted = false;
  let timer;
  let movement;
  let hop;
  let position = home;
  let stopIndex = 0;
  let clicks = 0;

  function draw(name, frame = 0) {
    canvas.dataset.pose = name;
    canvas.dataset.frame = frame;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(atlas, frame * 96, poses[name].row * 88, 96, 88, 0, 0, 96, 88);
  }

  function play(name, done, frame = 0, direction = 1) {
    draw(name, frame);
    const timing = poses[name].timing;
    const next = frame + direction;
    timer = setTimeout(
      () => next >= 0 && next < timing.length ? play(name, done, next, direction) : done(),
      timing[frame] / animationSpeed
    );
  }

  const translation = ({ x, y }) => 'translate(' + x + 'px, ' + y + 'px)';

  function setPosition(next) {
    position = next;
    button.style.transform = translation(next);
  }

  function stopAnimation() {
    clearTimeout(timer);
    hop?.cancel();
    hop = undefined;
    if (station) delete station.dataset.pointing;
    if (!movement) return;
    const transform = new DOMMatrixReadOnly(getComputedStyle(button).transform);
    movement.cancel();
    movement = undefined;
    setPosition({ x: transform.m41, y: transform.m42 });
  }

  function getStops() {
    const stage = station.getBoundingClientRect();
    const hero = station.closest('.hireHero').getBoundingClientRect();
    const contact = email.getBoundingClientRect();
    const center = stage.left + stage.width / 2;
    const span = Math.max(0, Math.min((hero.width - button.offsetWidth) / 2 - 12, hero.width * .25));
    const emailOffset = contact.left + contact.width / 2 - center;
    const direction = emailOffset >= 0 ? 1 : -1;
    const underEmail = direction * Math.min(span * .72, Math.max(span * .18, Math.abs(emailOffset)));
    return {
      email: { x: underEmail, y: Math.min(0, Math.max(-145, contact.bottom + 18 - stage.top)) },
      sleep: { x: -direction * span * .52, y: 0 },
      play: { x: direction * span, y: 0 },
      blink: { x: -direction * span, y: 0 },
      home
    };
  }

  function walk(target, done) {
    const points = [position];
    // Travel along the lower hero first, then approach Email me from underneath.
    if (Math.abs(position.x - target.x) >= 4) points.push({ x: position.x, y: 0 }, { x: target.x, y: 0 });
    points.push(target);
    let distance = 0;
    const keyframes = [{ transform: translation(points[0]), offset: 0 }];
    for (let i = 1; i < points.length; i++) {
      distance += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
      keyframes.push({ transform: translation(points[i]), offset: distance });
    }
    if (distance < 4) {
      setPosition(target);
      done();
      return;
    }
    if (Math.abs(position.x - target.x) >= 4) canvas.style.scale = target.x < position.x ? '-1 1' : '1';
    for (const keyframe of keyframes) keyframe.offset /= distance;
    const animation = button.animate(keyframes, {
      duration: Math.max(670, distance * 6.6) / animationSpeed, fill: 'forwards'
    });
    movement = animation;
    animation.onfinish = () => {
      if (animation !== movement) return;
      clearTimeout(timer);
      setPosition(target);
      animation.cancel();
      movement = undefined;
      done();
    };
    const stride = () => play('walk', stride);
    stride();
  }

  function pointTowardEmail() {
    const box = button.getBoundingClientRect();
    const target = email.getBoundingClientRect();
    const x = target.left + target.width / 2 - (box.left + box.width / 2);
    const y = target.top + target.height / 2 - (box.top + box.height * .42);
    station.style.setProperty('--robot-point-angle', Math.atan2(y, x) + 'rad');
    station.dataset.pointing = 'true';
  }

  function jump() {
    hop = canvas.animate([
      { transform: 'translateY(0)', easing: 'ease-out' },
      { transform: 'translateY(-17px)', offset: .46, easing: 'ease-in' },
      { transform: 'translateY(0)' }
    ], { duration: 850 / animationSpeed });
  }

  function waitForNext(delay = 520) {
    draw('idle');
    if (!reducedMotion.matches && onScreen && !document.hidden) timer = setTimeout(visitNext, delay);
  }

  function actAt(stop) {
    station.dataset.stop = stop;
    if (stop === 'email') {
      pointTowardEmail();
      play('wave', () => {
        timer = setTimeout(() => {
          delete station.dataset.pointing;
          waitForNext(250);
        }, 460);
      });
    } else if (stop === 'sleep') {
      play('sleep', () => {
        timer = setTimeout(() => play('sleep', waitForNext, 4, -1), 850);
      });
    } else if (stop === 'play') {
      jump();
      play('happy', waitForNext);
    } else if (stop === 'blink') {
      play('idle', waitForNext);
    } else {
      waitForNext(750);
    }
  }

  function visitNext() {
    const stop = stops[stopIndex];
    walk(getStops()[stop], () => {
      stopIndex = (stopIndex + 1) % stops.length;
      actAt(stop);
    });
  }

  function syncAnimation() {
    if (!ready || !station) return;
    stopAnimation();
    if (!onScreen || document.hidden) return;
    if (reducedMotion.matches) {
      setPosition(home);
      draw('idle');
    } else if (!greeted) {
      greeted = true;
      draw('idle');
      timer = setTimeout(() => play('wave', () => waitForNext(380)), 220);
    } else {
      waitForNext();
    }
  }

  function interact() {
    if (!ready) return;
    stopAnimation();
    greeted = true;
    const reaction = clicks++ % 2 === 0 ? 'wave' : 'happy';
    if (reducedMotion.matches) {
      draw(reaction, 3);
      timer = setTimeout(waitForNext, 1150);
    } else {
      if (reaction === 'happy') jump();
      play(reaction, waitForNext);
    }
  }

  const observer = new IntersectionObserver(([entry]) => {
    if (entry.target !== station) return;
    const visible = entry.intersectionRatio >= .3;
    if (visible === onScreen) return;
    onScreen = visible;
    syncAnimation();
  }, { threshold: .3 });

  function mount() {
    const next = app.querySelector('.robotStation');
    if (next === station) return;
    stopAnimation();
    observer.disconnect();
    station = next;
    onScreen = false;
    position = home;
    stopIndex = 0;
    if (!station) return;
    button = station.querySelector('button');
    email = station.closest('.hireHero').querySelector('.heroEmail');
    canvas = button.querySelector('canvas');
    context = canvas.getContext('2d');
    button.addEventListener('click', interact);
    if (ready) draw('idle');
    observer.observe(station);
  }

  new MutationObserver(mount).observe(app, { childList: true });
  document.addEventListener('visibilitychange', syncAnimation);
  window.addEventListener('resize', () => {
    if (!station || !ready) return;
    stopAnimation();
    setPosition(home);
    syncAnimation();
  }, { passive: true });
  reducedMotion.addEventListener('change', syncAnimation);
  atlas.onload = () => {
    ready = true;
    if (station) draw('idle');
    syncAnimation();
  };
  atlas.src = 'assets/media/robot-pet.webp';
  mount();
})();
