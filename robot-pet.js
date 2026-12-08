(() => {
  'use strict';

  const app = document.getElementById('app');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const atlas = new Image();
  const animationSpeed = 1.1;
  const poses = {
    idle: { row: 0, timing: [220, 150, 180, 120, 150, 220] },
    wave: { row: 2, timing: [130, 155, 190, 270, 220, 145] },
    play: { row: 3, timing: [115, 145, 165, 265, 175, 145] },
    sleep: { row: 4, timing: [130, 180, 220, 300, 400, 420] },
    code: { row: 0, frames: [0, 1, 0, 1, 3, 0], timing: [190, 200, 230, 230, 260, 300] },
    wire: { row: 2, frames: [0, 1, 2, 2, 1, 0], timing: [170, 220, 280, 280, 240, 240] }
  };
  const scenes = ['code', 'play', 'wire', 'sleep', 'idle'];

  let station;
  let canvas;
  let context;
  let ready = false;
  let onScreen = false;
  let greeted = false;
  let timer;
  let sceneIndex = 0;
  let clicks = 0;

  function pixel(color, x, y, width, height) {
    context.fillStyle = color;
    context.fillRect(x, y, width, height);
  }

  function drawLaptop(frame) {
    pixel('#08241f', 80, 52, 27, 20);
    pixel('#87cdb0', 81, 52, 25, 2);
    pixel('#87cdb0', 80, 54, 2, 17);
    pixel('#87cdb0', 105, 54, 2, 17);
    for (let line = 0; line < Math.min(frame + 1, 4); line++) {
      pixel(line % 2 ? '#6dbaa0' : '#b0f5d6', 85, 57 + line * 3, [13, 8, 15, 6][line], 1);
    }
    pixel('#527c70', 75, 71, 34, 5);
    pixel('#a3cabd', 76, 71, 32, 1);
    pixel('#76d9b6', 96, 74, 2, 1);
  }

  function drawCircuit(frame) {
    pixel('#164537', 83, 64, 23, 15);
    pixel('#77b79d', 84, 64, 21, 1);
    pixel('#092622', 88, 68, 8, 7);
    for (let pin = 0; pin < 3; pin++) {
      pixel('#b8d9b5', 86, 68 + pin * 3, 2, 1);
      pixel('#b8d9b5', 96, 68 + pin * 3, 2, 1);
    }
    const tipX = [76, 77, 82, 91, 91, 91][frame];
    const tipY = [62, 55, 54, 62, 62, 62][frame];
    pixel('#edb677', tipX, tipY, 3, 2);
    pixel('#edb677', tipX, Math.min(tipY, 60), 1, Math.abs(60 - tipY) + 1);
    pixel('#edb677', tipX, 60, 102 - tipX, 1);
    pixel('#edb677', 102, 60, 1, 8);
    pixel(frame >= 3 ? '#a8ffd2' : '#35594b', 100, 69, 3, 3);
  }

  function draw(name, frame = 0) {
    const { row, frames } = poses[name];
    const source = frames?.[frame] ?? frame;
    canvas.dataset.pose = name;
    canvas.dataset.frame = frame;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(atlas, source * 96, row * 88, 96, 88, 8, 0, 96, 88);
    if (name === 'code') drawLaptop(frame);
    if (name === 'wire') drawCircuit(frame);
    if (name === 'play') {
      const y = [73, 62, 52, 59, 69, 74][frame];
      pixel('#75cfaa', 89, y, 7, 5);
      pixel('#aeefd4', 91, y - 1, 3, 2);
    }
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

  function rest(delay = 850) {
    draw('idle');
    if (reducedMotion.matches || !onScreen || document.hidden) return;
    timer = setTimeout(() => {
      const scene = scenes[sceneIndex];
      sceneIndex = (sceneIndex + 1) % scenes.length;
      play(scene, () => {
        if (scene === 'sleep') {
          timer = setTimeout(() => play('sleep', rest, 4, -1), 1150 / animationSpeed);
        } else {
          timer = setTimeout(rest, 450 / animationSpeed);
        }
      });
    }, delay);
  }

  function syncAnimation() {
    clearTimeout(timer);
    if (!ready || !station || !onScreen || document.hidden) return;
    if (!greeted && !reducedMotion.matches) {
      greeted = true;
      draw('idle');
      timer = setTimeout(() => play('wave', rest), 250);
    } else {
      rest();
    }
  }

  function interact() {
    if (!ready) return;
    clearTimeout(timer);
    greeted = true;
    const reaction = clicks++ % 2 === 0 ? 'wave' : 'play';
    if (reducedMotion.matches) {
      draw(reaction, 3);
      timer = setTimeout(rest, 1150);
    } else {
      play(reaction, rest);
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
    clearTimeout(timer);
    observer.disconnect();
    station = next;
    onScreen = false;
    sceneIndex = 0;
    if (!station) return;
    const button = station.querySelector('button');
    canvas = button.querySelector('canvas');
    context = canvas.getContext('2d');
    button.addEventListener('click', interact);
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
