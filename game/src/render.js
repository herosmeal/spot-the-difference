// Rendering for Double Take: a clean, light, Apple-style interface around
// two picture panels. Everything is drawn on one 1280x720 canvas that the
// page scales to the window, so layout never depends on screen size.

import { STAGE } from './scenes.js';
import { drawScene } from './art.js';

export const VIEW = { width: 1280, height: 720 };
export const PANELS = [
  { x: 32, y: 118, w: STAGE.width, h: STAGE.height },
  { x: 656, y: 118, w: STAGE.width, h: STAGE.height },
];

const INK = '#1d1d1f';
const MUTED = '#6e6e73';
const ACCENT = '#0071e3';
const GREEN = '#30b158';
const AMBER = '#ff9f0a';
const RED = '#ff3b30';
const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", system-ui, sans-serif';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function card(ctx, x, y, w, h, r = 24) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.14)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 10;
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();
}

function text(ctx, str, x, y, size, weight = 600, color = INK, align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

/** Every clickable button on the current screen; main.js hit-tests these. */
export function buttonRects(state) {
  if (state.screen === 'title') {
    const buttons = [{ id: 'play', x: 490, y: 588, w: 300, h: 56, label: 'Play' }];
    for (let i = 0; i < 7; i += 1) {
      buttons.push({ id: `level-${i}`, x: 448 + i * 56, y: 668, w: 44, h: 36, label: String(i + 1) });
    }
    return buttons;
  }
  if (state.screen === 'play' || state.screen === 'paused') {
    return [
      { id: 'hint', x: 32, y: 640, w: 196, h: 48, label: 'Hint' },
      { id: 'pause', x: 1052, y: 640, w: 92, h: 48, label: 'Pause' },
      { id: 'mute', x: 1156, y: 640, w: 92, h: 48, label: state.muted ? 'Unmute' : 'Mute' },
    ];
  }
  if (state.screen === 'complete') {
    return [
      { id: 'next', x: 520, y: 540, w: 240, h: 54, label: state.levelIndex >= 6 ? 'Finish' : 'Next level' },
      { id: 'title', x: 790, y: 540, w: 150, h: 54, label: 'Levels' },
    ];
  }
  if (state.screen === 'gameover') {
    return [
      { id: 'retry', x: 500, y: 520, w: 220, h: 54, label: 'Try again' },
      { id: 'title', x: 745, y: 520, w: 150, h: 54, label: 'Levels' },
    ];
  }
  if (state.screen === 'win') {
    return [{ id: 'again', x: 520, y: 540, w: 240, h: 54, label: 'Play again' }];
  }
  return [];
}

function drawButton(ctx, button, state, primary = false) {
  const hovered = state.hoverId === button.id;
  const locked = button.id.startsWith('level-')
    && Number(button.id.slice(6)) > state.unlocked;
  ctx.save();
  if (primary) {
    ctx.shadowColor = 'rgba(0,113,227,0.4)';
    ctx.shadowBlur = hovered ? 22 : 14;
    ctx.shadowOffsetY = 6;
  }
  rr(ctx, button.x, button.y, button.w, button.h, button.h / 2);
  ctx.fillStyle = locked ? '#e8e8ed' : primary ? (hovered ? '#0077ed' : ACCENT) : (hovered ? '#e8e8ed' : '#f5f5f7');
  ctx.fill();
  ctx.restore();
  const label = button.id === 'hint' ? `Hint  ·  ${state.hintsLeft} left` : button.label;
  text(ctx, label, button.x + button.w / 2, button.y + button.h / 2 + 1,
    button.w < 60 ? 17 : 19, 600, locked ? '#aeaeb2' : primary ? '#ffffff' : INK, 'center');
}

function drawPanel(ctx, state, panelIndex, t) {
  const panel = PANELS[panelIndex];
  const shake = state.shake > 0 ? Math.sin(t * 70) * 5 * state.shake : 0;
  ctx.save();
  ctx.translate(shake, 0);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.18)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  rr(ctx, panel.x, panel.y, panel.w, panel.h, 20);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();
  ctx.save();
  rr(ctx, panel.x, panel.y, panel.w, panel.h, 20);
  ctx.clip();
  ctx.translate(panel.x, panel.y);
  drawScene(ctx, state.level, panelIndex === 0 ? 'left' : 'right', t);
  // Found rings, hint pulses and (on game over) revealed misses.
  for (const diff of state.level.diffs) {
    if (diff.found) {
      const pop = 1 + Math.max(0, 0.35 - (t - diff.foundAt)) * 0.9;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.arc(diff.x, diff.y, diff.r * 0.82 * pop, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = GREEN;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(diff.x, diff.y, diff.r * 0.82 * pop, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = GREEN;
      ctx.beginPath();
      ctx.arc(diff.x + diff.r * 0.58, diff.y - diff.r * 0.58, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(diff.x + diff.r * 0.58 - 6, diff.y - diff.r * 0.58);
      ctx.lineTo(diff.x + diff.r * 0.58 - 1.5, diff.y - diff.r * 0.58 + 5);
      ctx.lineTo(diff.x + diff.r * 0.58 + 7, diff.y - diff.r * 0.58 - 5);
      ctx.stroke();
    } else if (state.screen === 'gameover') {
      ctx.strokeStyle = AMBER;
      ctx.lineWidth = 4;
      ctx.setLineDash([9, 7]);
      ctx.beginPath();
      ctx.arc(diff.x, diff.y, diff.r * 0.82, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  if (state.hintDiff && t < state.hintUntil) {
    const diff = state.hintDiff;
    const pulse = 0.82 + Math.sin(t * 6) * 0.1;
    ctx.strokeStyle = AMBER;
    ctx.lineWidth = 5;
    ctx.setLineDash([11, 8]);
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, diff.r * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // Wrong-tap X marks.
  for (const mark of state.marks) {
    if (mark.panel !== panelIndex) continue;
    const age = t - mark.at;
    if (age > 0.7) continue;
    ctx.globalAlpha = 1 - age / 0.7;
    ctx.strokeStyle = RED;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    const r = 15;
    ctx.beginPath();
    ctx.moveTo(mark.x - r, mark.y - r);
    ctx.lineTo(mark.x + r, mark.y + r);
    ctx.moveTo(mark.x + r, mark.y - r);
    ctx.lineTo(mark.x - r, mark.y + r);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  // Particles from the latest find.
  for (const p of state.particles) {
    if (p.panel !== panelIndex) continue;
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  // Keyboard magnifier cursor.
  if (state.cursor.visible && state.cursor.panel === panelIndex && state.screen === 'play') {
    ctx.strokeStyle = ACCENT;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(state.cursor.x, state.cursor.y, 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(state.cursor.x - 36, state.cursor.y);
    ctx.lineTo(state.cursor.x - 14, state.cursor.y);
    ctx.moveTo(state.cursor.x + 14, state.cursor.y);
    ctx.lineTo(state.cursor.x + 36, state.cursor.y);
    ctx.moveTo(state.cursor.x, state.cursor.y - 36);
    ctx.lineTo(state.cursor.x, state.cursor.y - 14);
    ctx.moveTo(state.cursor.x, state.cursor.y + 14);
    ctx.lineTo(state.cursor.x, state.cursor.y + 36);
    ctx.stroke();
  }
  ctx.restore();
  rr(ctx, panel.x, panel.y, panel.w, panel.h, 20);
  ctx.strokeStyle = 'rgba(0,0,0,0.08)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

function drawHud(ctx, state) {
  card(ctx, 32, 24, 1216, 74, 22);
  text(ctx, `Level ${state.levelIndex + 1} · ${state.level.name}`, 60, 48, 23, 700);
  text(ctx, state.level.tagline, 60, 76, 15, 500, MUTED);

  const total = state.level.diffs.length;
  const found = state.level.diffs.filter((d) => d.found).length;
  const remaining = total - found;
  text(ctx, remaining === 0 ? 'All found!' : `${remaining} difference${remaining === 1 ? '' : 's'} to find`,
    640, 46, 24, 700, remaining === 0 ? GREEN : INK, 'center');
  // Progress dots.
  const dotGap = 30;
  const startX = 640 - ((total - 1) * dotGap) / 2;
  for (let i = 0; i < total; i += 1) {
    ctx.fillStyle = i < found ? GREEN : '#d2d2d7';
    ctx.beginPath();
    ctx.arc(startX + i * dotGap, 76, 8, 0, Math.PI * 2);
    ctx.fill();
    if (i < found) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(startX + i * dotGap - 3.6, 76);
      ctx.lineTo(startX + i * dotGap - 0.8, 79);
      ctx.lineTo(startX + i * dotGap + 4, 72.6);
      ctx.stroke();
    }
  }

  const seconds = Math.max(0, Math.ceil(state.timeLeft));
  const mm = String(Math.floor(seconds / 60));
  const ss = String(seconds % 60).padStart(2, '0');
  const urgent = state.timeLeft <= 15 && state.screen === 'play';
  text(ctx, `${mm}:${ss}`, 1008, 48, 28, 700, urgent ? RED : INK, 'center');
  rr(ctx, 936, 70, 144, 9, 5);
  ctx.fillStyle = '#e8e8ed';
  ctx.fill();
  const fraction = Math.max(0, Math.min(1, state.timeLeft / state.level.seconds));
  if (fraction > 0) {
    rr(ctx, 936, 70, Math.max(9, 144 * fraction), 9, 5);
    ctx.fillStyle = urgent ? RED : ACCENT;
    ctx.fill();
  }
  text(ctx, `Score ${state.score.toLocaleString('en-US')}`, 1218, 48, 21, 700, INK, 'right');
  text(ctx, state.streak >= 2 ? `Streak x${state.streak}` : ' ', 1218, 76, 15, 600, AMBER, 'right');
}

function drawFooter(ctx, state) {
  for (const button of buttonRects(state)) {
    if (['hint', 'pause', 'mute'].includes(button.id)) drawButton(ctx, button, state);
  }
  text(ctx, 'Click either picture where they differ  ·  Wrong tap: −5s  ·  H for a hint  ·  Arrow keys + Enter work too',
    640, 664, 16, 500, MUTED, 'center');
  if (state.message && state.messageUntil > state.now) {
    text(ctx, state.message, 640, 640, 17, 600, state.messageColor || MUTED, 'center');
  }
}

function drawTitle(ctx, state, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  grad.addColorStop(0, '#eef6ff');
  grad.addColorStop(1, '#f5f5f7');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  text(ctx, 'Double Take', 640, 74, 64, 800, INK, 'center');
  text(ctx, 'Two pictures. A handful of lies. Find every difference before the clock runs out.',
    640, 122, 20, 500, MUTED, 'center');

  // A live miniature of the first scene, two finds already ringed.
  const scale = 0.66;
  const w = STAGE.width * scale;
  const h = STAGE.height * scale;
  [0, 1].forEach((side) => {
    const x = 640 - w - 14 + side * (w + 28);
    const y = 152;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.16)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
    rr(ctx, x, y, w, h, 18);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.restore();
    ctx.save();
    rr(ctx, x, y, w, h, 18);
    ctx.clip();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    drawScene(ctx, state.level, side === 0 ? 'left' : 'right', t);
    state.level.diffs.slice(0, 2).forEach((diff) => {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(diff.x, diff.y, diff.r * 0.82, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = GREEN;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(diff.x, diff.y, diff.r * 0.82, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.restore();
  });

  text(ctx, `Best score ${state.best.toLocaleString('en-US')}   ·   7 scenes   ·   hints, streaks and a ticking clock`,
    640, 514, 17, 500, MUTED, 'center');
  text(ctx, 'Tap a difference on either picture to ring it on both. Wrong taps cost five seconds.',
    640, 544, 17, 500, MUTED, 'center');
  for (const button of buttonRects(state)) {
    drawButton(ctx, button, state, button.id === 'play');
  }
  text(ctx, 'Choose a level', 640, 656, 14, 600, MUTED, 'center');
}

function overlay(ctx) {
  ctx.fillStyle = 'rgba(29,29,31,0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

function drawStars(ctx, cx, y, earned) {
  for (let i = 0; i < 3; i += 1) {
    const x = cx + (i - 1) * 72;
    const r = i === 1 ? 30 : 24;
    ctx.fillStyle = i < earned ? '#ffb703' : '#d2d2d7';
    ctx.beginPath();
    for (let k = 0; k < 10; k += 1) {
      const a = -Math.PI / 2 + (k / 10) * Math.PI * 2;
      const rad = k % 2 === 0 ? r : r * 0.46;
      const px = x + Math.cos(a) * rad;
      const py = y + Math.sin(a) * rad;
      if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
}

function drawComplete(ctx, state) {
  overlay(ctx);
  card(ctx, 340, 108, 600, 500, 30);
  text(ctx, 'Level complete', 640, 162, 40, 800, INK, 'center');
  text(ctx, state.level.name, 640, 200, 19, 500, MUTED, 'center');
  drawStars(ctx, 640, 258, state.stars);
  const stats = [
    ['Time to spare', `${Math.ceil(state.timeLeft)}s`],
    ['Mistakes', String(state.mistakes)],
    ['Hints used', String(state.hintsUsed)],
    ['Level bonus', `+${state.levelBonus}`],
    ['Score', state.score.toLocaleString('en-US')],
  ];
  stats.forEach(([label, value], i) => {
    const y = 322 + i * 34;
    text(ctx, label, 452, y, 18, 500, MUTED, 'left');
    text(ctx, value, 828, y, 18, 700, INK, 'right');
  });
  for (const button of buttonRects(state)) drawButton(ctx, button, state, button.id === 'next');
}

function drawGameOver(ctx, state) {
  overlay(ctx);
  card(ctx, 360, 150, 560, 440, 30);
  text(ctx, "Time's up", 640, 214, 42, 800, INK, 'center');
  const found = state.level.diffs.filter((d) => d.found).length;
  text(ctx, `You found ${found} of ${state.level.diffs.length} in ${state.level.name}.`,
    640, 258, 19, 500, MUTED, 'center');
  text(ctx, 'The amber rings show what was hiding:', 640, 300, 17, 600, INK, 'center');
  const missed = state.level.diffs.filter((d) => !d.found);
  missed.slice(0, 5).forEach((diff, i) => {
    text(ctx, `•  ${diff.text}`, 640, 336 + i * 30, 17, 500, MUTED, 'center');
  });
  text(ctx, `Score ${state.score.toLocaleString('en-US')}`, 640, 492, 20, 700, INK, 'center');
  for (const button of buttonRects(state)) drawButton(ctx, button, state, button.id === 'retry');
}

function drawWin(ctx, state, t) {
  overlay(ctx);
  card(ctx, 340, 108, 600, 500, 30);
  // A simple gold trophy.
  const cx = 640;
  const bob = Math.sin(t * 2) * 4;
  ctx.fillStyle = '#ffb703';
  ctx.beginPath();
  ctx.moveTo(cx - 52, 168 + bob);
  ctx.lineTo(cx + 52, 168 + bob);
  ctx.quadraticCurveTo(cx + 48, 238 + bob, cx, 248 + bob);
  ctx.quadraticCurveTo(cx - 48, 238 + bob, cx - 52, 168 + bob);
  ctx.fill();
  ctx.strokeStyle = '#ffb703';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.arc(cx - 62, 196 + bob, 24, Math.PI * 0.4, Math.PI * 1.45);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx + 62, 196 + bob, 24, -Math.PI * 0.45, Math.PI * 0.6);
  ctx.stroke();
  ctx.fillStyle = '#fb8500';
  ctx.fillRect(cx - 10, 246 + bob, 20, 30);
  rr(ctx, cx - 44, 274 + bob, 88, 16, 6);
  ctx.fill();
  text(ctx, 'Sharp eyes!', 640, 338, 42, 800, INK, 'center');
  text(ctx, 'All seven scenes cleared. Nothing gets past you.', 640, 378, 19, 500, MUTED, 'center');
  text(ctx, `Final score  ${state.score.toLocaleString('en-US')}`, 640, 438, 28, 800, ACCENT, 'center');
  text(ctx, `Best  ${state.best.toLocaleString('en-US')}`, 640, 478, 18, 500, MUTED, 'center');
  for (const button of buttonRects(state)) drawButton(ctx, button, state, true);
}

function drawPaused(ctx, state) {
  overlay(ctx);
  card(ctx, 440, 252, 400, 216, 28);
  text(ctx, 'Paused', 640, 316, 38, 800, INK, 'center');
  text(ctx, 'The pictures are not going anywhere.', 640, 356, 17, 500, MUTED, 'center');
  text(ctx, 'Press P or click Pause to keep hunting.', 640, 404, 17, 600, ACCENT, 'center');
}

/** Paint the whole frame for the current state at animation time `t`. */
export function draw(ctx, state, t) {
  ctx.fillStyle = '#f5f5f7';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  if (state.screen === 'title') {
    drawTitle(ctx, state, t);
    return;
  }
  drawHud(ctx, state);
  drawPanel(ctx, state, 0, t);
  drawPanel(ctx, state, 1, t);
  drawFooter(ctx, state);
  if (state.screen === 'paused') drawPaused(ctx, state);
  if (state.screen === 'complete') drawComplete(ctx, state);
  if (state.screen === 'gameover') drawGameOver(ctx, state);
  if (state.screen === 'win') drawWin(ctx, state, t);
}
