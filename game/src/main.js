// Double Take — a spot-the-difference game.
// Two procedurally drawn pictures sit side by side; a handful of objects
// differ between them. Click either picture to ring a difference on both,
// beat the clock across seven scenes, and mind the wrong-tap penalty.
//
// URL parameters: ?seed=N fixes every scene's layout. ?shot=play|harbor|
// title|complete stages a deterministic frame for screenshots and sets
// window.__shotReady once it has painted.

import { LEVELS, STAGE, buildLevel } from './scenes.js';
import { PANELS, VIEW, buttonRects, draw } from './render.js';
import {
  isMuted, playFound, playGameOver, playHint, playLevelComplete, playTick, playWrong, setMuted,
} from './audio.js';

const params = new URLSearchParams(window.location.search);
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const BASE_SEED = Number.isInteger(seedParam) ? seedParam : 20261215;
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = VIEW.width * dpr;
  canvas.height = VIEW.height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
fitCanvas();
window.addEventListener('resize', fitCanvas);

function readStored(key, fallback) {
  try {
    const value = Number.parseInt(window.localStorage.getItem(key) ?? '', 10);
    return Number.isInteger(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

function store(key, value) {
  try {
    window.localStorage.setItem(key, String(value));
  } catch {
    // Private windows may refuse storage; progress then lasts this visit.
  }
}

const state = {
  screen: 'title',
  levelIndex: 0,
  level: buildLevel(0, BASE_SEED),
  score: 0,
  scoreAtLevelStart: 0,
  best: readStored('double-take.best', 0),
  unlocked: Math.min(LEVELS.length - 1, readStored('double-take.unlocked', 0)),
  timeLeft: LEVELS[0].seconds,
  hintsLeft: 3,
  hintsUsed: 0,
  mistakes: 0,
  streak: 0,
  stars: 0,
  levelBonus: 0,
  marks: [],
  particles: [],
  cursor: { panel: 0, x: STAGE.width / 2, y: STAGE.height / 2, visible: false },
  hoverId: null,
  muted: false,
  shake: 0,
  hintDiff: null,
  hintUntil: 0,
  message: '',
  messageColor: '#6e6e73',
  messageUntil: 0,
  now: 0,
  lastTickSecond: -1,
};

function announce(message) {
  status.textContent = message;
}

function say(message, color = '#6e6e73', seconds = 2.4) {
  state.message = message;
  state.messageColor = color;
  state.messageUntil = state.now + seconds;
}

function saveBest() {
  if (state.score > state.best) {
    state.best = state.score;
    store('double-take.best', state.best);
  }
}

function startLevel(index, keepScore) {
  state.levelIndex = index;
  state.level = buildLevel(index, BASE_SEED);
  if (!keepScore) state.score = 0;
  state.scoreAtLevelStart = state.score;
  state.timeLeft = state.level.seconds;
  state.hintsLeft = index < 2 ? 3 : 2;
  state.hintsUsed = 0;
  state.mistakes = 0;
  state.streak = 0;
  state.marks = [];
  state.particles = [];
  state.hintDiff = null;
  state.shake = 0;
  state.lastTickSecond = -1;
  state.cursor = { panel: 0, x: STAGE.width / 2, y: STAGE.height / 2, visible: false };
  state.screen = 'play';
  say(`${state.level.diffs.length} differences hide in ${state.level.name}. Good hunting!`, '#0071e3', 3);
  announce(`Level ${index + 1}, ${state.level.name}. ${state.level.diffs.length} differences to find.`);
}

function burst(diff) {
  const colors = ['#30b158', '#ffd60a', '#64d2ff', '#ff9f0a'];
  for (const panel of [0, 1]) {
    for (let i = 0; i < 16; i += 1) {
      const angle = (i / 16) * Math.PI * 2;
      const speed = 55 + (i % 5) * 22;
      state.particles.push({
        panel,
        x: diff.x,
        y: diff.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 34,
        life: 1,
        size: 3.4 + (i % 3),
        color: colors[i % colors.length],
      });
    }
  }
}

function completeLevel() {
  state.levelBonus = Math.ceil(state.timeLeft) * 10 + state.hintsLeft * 50;
  state.score += state.levelBonus;
  const slips = state.mistakes + state.hintsUsed;
  state.stars = slips === 0 ? 3 : slips <= 2 ? 2 : 1;
  state.unlocked = Math.max(state.unlocked, Math.min(LEVELS.length - 1, state.levelIndex + 1));
  store('double-take.unlocked', state.unlocked);
  saveBest();
  state.screen = 'complete';
  playLevelComplete();
  announce(`Level complete. Score ${state.score}.`);
}

function timeUp() {
  state.timeLeft = 0;
  state.screen = 'gameover';
  saveBest();
  playGameOver();
  announce("Time's up.");
}

/** A guess at stage coordinates (x, y) made on either panel. */
function guess(x, y, panel) {
  if (state.screen !== 'play') return;
  let nearest = null;
  let nearestDistance = Infinity;
  for (const diff of state.level.diffs) {
    if (diff.found) continue;
    const distance = Math.hypot(diff.x - x, diff.y - y);
    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearest = diff;
    }
  }
  if (nearest && nearestDistance <= nearest.r) {
    nearest.found = true;
    nearest.foundAt = state.now;
    state.streak += 1;
    const points = 100 + (state.streak - 1) * 25;
    state.score += points;
    burst(nearest);
    playFound(state.streak);
    const remaining = state.level.diffs.filter((d) => !d.found).length;
    say(`Found it — ${nearest.text}. +${points}${remaining ? ` · ${remaining} to go` : ''}`, '#30b158');
    announce(`Found: ${nearest.text}. ${remaining} remaining.`);
    if (remaining === 0) completeLevel();
  } else {
    state.mistakes += 1;
    state.streak = 0;
    state.timeLeft -= 5;
    state.shake = 1;
    state.marks.push({ panel, x, y, at: state.now });
    playWrong();
    say('No difference there — five seconds gone.', '#ff3b30');
    announce('Wrong spot. Five seconds deducted.');
    if (state.timeLeft <= 0) timeUp();
  }
}

function useHint() {
  if (state.screen !== 'play') return;
  const unfound = state.level.diffs.filter((d) => !d.found);
  if (unfound.length === 0) return;
  if (state.hintsLeft <= 0) {
    say('No hints left this level — trust your eyes.', '#ff9f0a');
    playTick();
    return;
  }
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 30);
  // Point at the unfound difference nearest the middle of the picture.
  state.hintDiff = unfound.slice().sort((a, b) =>
    Math.hypot(a.x - STAGE.width / 2, a.y - STAGE.height / 2)
    - Math.hypot(b.x - STAGE.width / 2, b.y - STAGE.height / 2))[0];
  state.hintUntil = state.now + 2.8;
  playHint();
  say(`Hint: keep an eye on ${state.hintDiff.label}. −30 points.`, '#ff9f0a', 2.8);
  announce(`Hint: look near ${state.hintDiff.label}.`);
}

function pressButton(id) {
  if (id === 'play') {
    playTick();
    startLevel(0, false);
  } else if (id.startsWith('level-')) {
    const index = Number(id.slice(6));
    if (index <= state.unlocked) {
      playTick();
      startLevel(index, false);
    }
  } else if (id === 'hint') {
    useHint();
  } else if (id === 'pause') {
    if (state.screen === 'play') state.screen = 'paused';
    else if (state.screen === 'paused') state.screen = 'play';
    playTick();
  } else if (id === 'mute') {
    state.muted = !state.muted;
    setMuted(state.muted);
    if (!state.muted) playTick();
  } else if (id === 'next') {
    playTick();
    if (state.levelIndex >= LEVELS.length - 1) {
      state.screen = 'win';
      saveBest();
    } else {
      startLevel(state.levelIndex + 1, true);
    }
  } else if (id === 'retry') {
    playTick();
    state.score = state.scoreAtLevelStart;
    startLevel(state.levelIndex, true);
  } else if (id === 'title' || id === 'again') {
    playTick();
    state.levelIndex = 0;
    state.level = buildLevel(0, BASE_SEED);
    state.screen = 'title';
  }
}

function toView(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (VIEW.width / rect.width),
    y: (event.clientY - rect.top) * (VIEW.height / rect.height),
  };
}

canvas.addEventListener('pointermove', (event) => {
  const point = toView(event);
  const button = buttonRects(state).find((b) =>
    point.x >= b.x && point.x <= b.x + b.w && point.y >= b.y && point.y <= b.y + b.h);
  state.hoverId = button ? button.id : null;
  canvas.style.cursor = button ? 'pointer' : state.screen === 'play' ? 'crosshair' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  const point = toView(event);
  const button = buttonRects(state).find((b) =>
    point.x >= b.x && point.x <= b.x + b.w && point.y >= b.y && point.y <= b.y + b.h);
  if (button && !(state.screen === 'paused' && button.id !== 'pause' && button.id !== 'mute')) {
    pressButton(button.id);
    return;
  }
  if (state.screen !== 'play') return;
  for (let i = 0; i < PANELS.length; i += 1) {
    const panel = PANELS[i];
    if (point.x >= panel.x && point.x <= panel.x + panel.w
      && point.y >= panel.y && point.y <= panel.y + panel.h) {
      state.cursor.visible = false;
      guess(point.x - panel.x, point.y - panel.y, i);
      return;
    }
  }
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
  if (key === 'm') {
    pressButton('mute');
    return;
  }
  if (key === 'p' || key === 'escape') {
    if (state.screen === 'play' || state.screen === 'paused') pressButton('pause');
    return;
  }
  if (state.screen === 'title' && (key === 'enter' || key === ' ')) {
    pressButton('play');
    return;
  }
  if (state.screen === 'complete' && (key === 'enter' || key === ' ')) {
    pressButton('next');
    return;
  }
  if (state.screen === 'gameover' && (key === 'enter' || key === ' ')) {
    pressButton('retry');
    return;
  }
  if (state.screen !== 'play') return;
  if (key === 'h') {
    useHint();
    return;
  }
  const step = event.shiftKey ? 42 : 16;
  const cursor = state.cursor;
  if (key.startsWith('arrow')) {
    cursor.visible = true;
    if (key === 'arrowleft') cursor.x -= step;
    if (key === 'arrowright') cursor.x += step;
    if (key === 'arrowup') cursor.y -= step;
    if (key === 'arrowdown') cursor.y += step;
    // Crossing the gap hops the magnifier to the other picture.
    if (cursor.x < 0 && cursor.panel === 1) { cursor.panel = 0; cursor.x = STAGE.width - 8; }
    if (cursor.x > STAGE.width && cursor.panel === 0) { cursor.panel = 1; cursor.x = 8; }
    cursor.x = Math.max(6, Math.min(STAGE.width - 6, cursor.x));
    cursor.y = Math.max(6, Math.min(STAGE.height - 6, cursor.y));
  } else if (key === 'enter' || key === ' ') {
    cursor.visible = true;
    guess(cursor.x, cursor.y, cursor.panel);
  }
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden && state.screen === 'play') state.screen = 'paused';
});

/** Stage a deterministic frame for a screenshot, then flag it ready. */
function stageShot(name) {
  const frozen = 2.4;
  state.now = frozen;
  if (name === 'title') {
    state.screen = 'title';
    state.best = 1240;
    state.unlocked = 3;
  } else if (name === 'harbor') {
    startLevel(1, false);
    state.score = 780;
    state.streak = 3;
    state.timeLeft = 58;
    state.hintsLeft = 2;
    state.level.diffs.slice(0, 3).forEach((diff) => {
      diff.found = true;
      diff.foundAt = frozen - 2;
    });
    say('Three ringed — two differences still hiding in the dusk.', '#30b158', 99);
  } else if (name === 'complete') {
    startLevel(2, false);
    state.score = 1890;
    state.timeLeft = 31;
    state.mistakes = 0;
    state.hintsUsed = 0;
    state.hintsLeft = 2;
    state.levelBonus = 410;
    state.stars = 3;
    state.level.diffs.forEach((diff) => {
      diff.found = true;
      diff.foundAt = frozen - 2;
    });
    state.screen = 'complete';
    state.message = '';
  } else {
    // Default 'play': the garden, two differences ringed, three still hiding.
    startLevel(0, false);
    state.score = 260;
    state.streak = 2;
    state.timeLeft = 74;
    state.level.diffs.slice(0, 2).forEach((diff) => {
      diff.found = true;
      diff.foundAt = frozen - 2;
    });
    say('Found it — two ringed, three still hiding.', '#30b158', 99);
  }
  let painted = 0;
  function paint() {
    draw(ctx, state, frozen);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let last = performance.now();
  function frame(nowMs) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (nowMs - last) / 1000);
    last = nowMs;
    state.now += dt;
    if (state.screen === 'play') {
      state.timeLeft -= dt;
      const whole = Math.ceil(state.timeLeft);
      if (whole <= 10 && whole > 0 && whole !== state.lastTickSecond) {
        state.lastTickSecond = whole;
        playTick();
      }
      if (state.timeLeft <= 0) timeUp();
    }
    state.shake = Math.max(0, state.shake - dt * 2.6);
    state.marks = state.marks.filter((mark) => state.now - mark.at < 0.8);
    for (const p of state.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 190 * dt;
      p.life -= dt * 1.5;
    }
    state.particles = state.particles.filter((p) => p.life > 0);
    draw(ctx, state, state.now);
  }
  announce('Double Take. Press Enter or click Play to start.');
  requestAnimationFrame(frame);
}

if (shot) {
  stageShot(shot);
} else {
  // ?level=N deep-links straight into a scene (1-based), for sharing.
  const levelParam = Number.parseInt(params.get('level') ?? '', 10);
  if (Number.isInteger(levelParam) && levelParam >= 1 && levelParam <= LEVELS.length) {
    startLevel(levelParam - 1, false);
  }
  runGame();
}
