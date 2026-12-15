// All of Double Take's artwork: every object in every scene is drawn here
// with plain canvas shapes — no images, no fonts, no network. Both panels
// call the same code; the right panel passes side='right' so each object's
// stored difference (`mut`) is applied exactly once, in exactly one place.

import { STAGE } from './scenes.js';

function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, color, rot = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
}

function rr(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function tri(ctx, x1, y1, x2, y2, x3, y3, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, width, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function gradient(ctx, top, bottom, y0 = 0, y1 = STAGE.height) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, y0, STAGE.width, y1 - y0);
}

/** The backdrop behind the objects: sky, sea, wall, street, sand or space. */
export function drawBackground(ctx, theme) {
  const W = STAGE.width;
  const H = STAGE.height;
  if (theme === 'garden') {
    gradient(ctx, '#aee7ff', '#e8fbff', 0, 360);
    gradient(ctx, '#8fd694', '#57a773', 340, H);
    ellipse(ctx, 90, 392, 240, 62, '#7bc47f');
    ellipse(ctx, 520, 386, 230, 58, '#74c69d');
    // Picket fence along the back of the lawn.
    ctx.fillStyle = '#ffffff';
    for (let x = 6; x < W; x += 34) {
      ctx.beginPath();
      ctx.moveTo(x, 392);
      ctx.lineTo(x + 8, 378);
      ctx.lineTo(x + 16, 392);
      ctx.lineTo(x + 16, 420);
      ctx.lineTo(x, 420);
      ctx.fill();
    }
    rr(ctx, 0, 396, W, 6, 3, '#f1faee');
  } else if (theme === 'harbor') {
    gradient(ctx, '#5e548e', '#ff9e6d', 0, 320);
    gradient(ctx, '#277da1', '#145374', 308, H);
    ellipse(ctx, 104, 316, 120, 12, 'rgba(255,183,3,0.35)');
    // Rocky point under the lighthouse and a wooden dock on the left.
    ellipse(ctx, 512, 372, 104, 40, '#6d6875');
    ellipse(ctx, 548, 356, 70, 30, '#837d8a');
    rr(ctx, 0, 300, 196, 14, 4, '#8a5a3b');
    for (let x = 14; x < 190; x += 42) rr(ctx, x, 312, 10, 44, 3, '#6f4527');
  } else if (theme === 'kitchen') {
    gradient(ctx, '#fdf0d5', '#fae3b8', 0, 380);
    gradient(ctx, '#c08552', '#9c6644', 380, H);
    for (let x = 0; x < W; x += 74) line(ctx, x, 382, x - 30, H, 3, 'rgba(0,0,0,0.12)');
    // Counter the kettle and mugs sit on.
    rr(ctx, 96, 384, 400, 16, 6, '#7f5539');
    rr(ctx, 110, 400, 372, 58, 6, '#a47148');
    rr(ctx, 130, 412, 90, 34, 5, '#8a5a3b');
    rr(ctx, 244, 412, 90, 34, 5, '#8a5a3b');
    rr(ctx, 358, 412, 90, 34, 5, '#8a5a3b');
  } else if (theme === 'city') {
    gradient(ctx, '#bde0fe', '#eaf6ff', 0, 400);
    gradient(ctx, '#6c757d', '#495057', 400, H);
    rr(ctx, 0, 398, W, 26, 0, '#adb5bd');
    ellipse(ctx, 520, 402, 150, 30, '#8ecae6');
  } else if (theme === 'beach') {
    gradient(ctx, '#8ecae6', '#caf0f8', 0, 250);
    gradient(ctx, '#48cae4', '#0096c7', 238, 348);
    gradient(ctx, '#ffe5b4', '#f4d58d', 340, H);
    ellipse(ctx, 296, 348, 340, 22, '#fff3d6');
  } else if (theme === 'space') {
    gradient(ctx, '#0b1026', '#1d3557', 0, H);
    ellipse(ctx, 150, 120, 210, 90, 'rgba(155,93,229,0.20)');
    ellipse(ctx, 470, 400, 230, 110, 'rgba(0,187,249,0.16)');
    ellipse(ctx, 420, 90, 160, 70, 'rgba(241,91,181,0.14)');
  } else if (theme === 'forest') {
    gradient(ctx, '#14213d', '#274156', 0, 380);
    gradient(ctx, '#1b4332', '#081c15', 360, H);
    ellipse(ctx, 120, 404, 260, 56, '#2d6a4f');
    ellipse(ctx, 500, 398, 240, 52, '#24513c');
  }
}

const DRAW = {
  sun(ctx, o, t) {
    const s = o.s;
    ctx.save();
    ctx.translate(o.x, o.y);
    ctx.rotate(t * 0.05);
    ctx.strokeStyle = 'rgba(255,183,3,0.55)';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * s * 1.12, Math.sin(a) * s * 1.12);
      ctx.lineTo(Math.cos(a) * s * 1.38, Math.sin(a) * s * 1.38);
      ctx.stroke();
    }
    ctx.restore();
    circle(ctx, o.x, o.y, s, o.c);
    circle(ctx, o.x - s * 0.3, o.y - s * 0.12, s * 0.09, '#7f5539');
    circle(ctx, o.x + s * 0.3, o.y - s * 0.12, s * 0.09, '#7f5539');
    ctx.strokeStyle = '#7f5539';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(o.x, o.y + s * 0.08, s * 0.42, 0.25, Math.PI - 0.25);
    ctx.stroke();
  },
  moon(ctx, o) {
    circle(ctx, o.x, o.y, o.s, o.c);
    circle(ctx, o.x - o.s * 0.3, o.y - o.s * 0.2, o.s * 0.18, 'rgba(0,0,0,0.10)');
    circle(ctx, o.x + o.s * 0.25, o.y + o.s * 0.3, o.s * 0.14, 'rgba(0,0,0,0.10)');
    circle(ctx, o.x + o.s * 0.42, o.y - o.s * 0.35, o.s * 0.11, 'rgba(0,0,0,0.08)');
  },
  cloud(ctx, o, t) {
    const drift = Math.sin(t * 0.4 + o.id) * 4;
    const x = o.x + drift;
    const s = o.s;
    ellipse(ctx, x, o.y + s * 0.18, s * 1.25, s * 0.52, o.c);
    circle(ctx, x - s * 0.55, o.y, s * 0.58, o.c);
    circle(ctx, x + s * 0.1, o.y - s * 0.32, s * 0.72, o.c);
    circle(ctx, x + s * 0.68, o.y + s * 0.02, s * 0.52, o.c);
  },
  bird(ctx, o, t) {
    const flap = Math.sin(t * 6 + o.id * 2) * o.s * 0.35;
    ellipse(ctx, o.x, o.y, o.s, o.s * 0.62, o.c);
    circle(ctx, o.x + o.s * 0.85, o.y - o.s * 0.35, o.s * 0.48, o.c);
    tri(ctx, o.x + o.s * 1.25, o.y - o.s * 0.4, o.x + o.s * 1.7, o.y - o.s * 0.22, o.x + o.s * 1.22, o.y - o.s * 0.1, '#fb8500');
    ellipse(ctx, o.x - o.s * 0.15, o.y - o.s * 0.25 - flap * 0.4, o.s * 0.72, o.s * 0.3, o.c, -0.5);
    tri(ctx, o.x - o.s * 0.9, o.y, o.x - o.s * 1.55, o.y - o.s * 0.42, o.x - o.s * 1.45, o.y + o.s * 0.28, o.c);
    circle(ctx, o.x + o.s * 0.95, o.y - o.s * 0.45, o.s * 0.1, '#14213d');
  },
  butterfly(ctx, o, t) {
    const flap = 0.55 + Math.abs(Math.sin(t * 7 + o.id)) * 0.45;
    ellipse(ctx, o.x - o.s * 0.62 * flap, o.y - o.s * 0.3, o.s * 0.68 * flap, o.s * 0.52, o.c, -0.5);
    ellipse(ctx, o.x + o.s * 0.62 * flap, o.y - o.s * 0.3, o.s * 0.68 * flap, o.s * 0.52, o.c, 0.5);
    ellipse(ctx, o.x - o.s * 0.52 * flap, o.y + o.s * 0.42, o.s * 0.52 * flap, o.s * 0.4, o.c2 || o.c, 0.5);
    ellipse(ctx, o.x + o.s * 0.52 * flap, o.y + o.s * 0.42, o.s * 0.52 * flap, o.s * 0.4, o.c2 || o.c, -0.5);
    ellipse(ctx, o.x, o.y, o.s * 0.16, o.s * 0.72, '#343a40');
    line(ctx, o.x, o.y - o.s * 0.6, o.x - o.s * 0.45, o.y - o.s * 1.05, 2.5, '#343a40');
    line(ctx, o.x, o.y - o.s * 0.6, o.x + o.s * 0.45, o.y - o.s * 1.05, 2.5, '#343a40');
  },
  kite(ctx, o, t) {
    const sway = Math.sin(t * 1.6 + o.id) * 6;
    const x = o.x + sway;
    tri(ctx, x, o.y - o.s * 1.25, x + o.s * 0.85, o.y, x, o.y + o.s * 1.05, o.c);
    tri(ctx, x, o.y - o.s * 1.25, x - o.s * 0.85, o.y, x, o.y + o.s * 1.05, o.c2 || '#ffd166');
    ctx.strokeStyle = 'rgba(52,58,64,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, o.y + o.s * 1.05);
    ctx.quadraticCurveTo(x - 18, o.y + o.s * 1.9, x - 44, o.y + o.s * 2.6);
    ctx.stroke();
    for (let i = 1; i <= 3; i += 1) {
      const bx = x - i * 13;
      const by = o.y + o.s * 1.05 + i * o.s * 0.5;
      tri(ctx, bx, by, bx - 10, by + 7, bx + 2, by + 13, i % 2 ? '#06d6a0' : '#ef476f');
    }
  },
  house(ctx, o) {
    const s = o.s;
    rr(ctx, o.x - s * 0.82, o.y - s * 0.25, s * 1.64, s * 1.25, 8, o.c);
    tri(ctx, o.x - s * 1.02, o.y - s * 0.22, o.x, o.y - s * 1.12, o.x + s * 1.02, o.y - s * 0.22, o.c2 || '#e76f51');
    rr(ctx, o.x + s * 0.42, o.y - s * 1.02, s * 0.3, s * 0.55, 4, '#b08968');
    const doorColor = o.v % 2 === 0 ? '#2a9d8f' : '#4361ee';
    rr(ctx, o.x - s * 0.2, o.y + s * 0.28, s * 0.4, s * 0.72, 14, doorColor);
    circle(ctx, o.x + s * 0.1, o.y + s * 0.64, 4, '#ffd166');
    const windows = o.v % 2 === 0 ? [-0.55, 0.55] : [-0.58, 0, 0.58];
    for (const wx of windows) {
      if (Math.abs(wx) < 0.1) continue;
      rr(ctx, o.x + wx * s - s * 0.17, o.y + s * 0.08, s * 0.34, s * 0.34, 5, '#caf0f8');
      line(ctx, o.x + wx * s, o.y + s * 0.08, o.x + wx * s, o.y + s * 0.42, 3, '#ffffff');
    }
    circle(ctx, o.x, o.y - s * 0.52, s * 0.16, '#caf0f8');
  },
  tree(ctx, o) {
    const s = o.s;
    rr(ctx, o.x - s * 0.11, o.y + s * 0.25, s * 0.22, s * 0.85, 7, o.c2 || '#8a5a3b');
    circle(ctx, o.x, o.y - s * 0.42, s * 0.72, o.c);
    circle(ctx, o.x - s * 0.55, o.y + s * 0.05, s * 0.5, o.c);
    circle(ctx, o.x + s * 0.55, o.y + s * 0.05, s * 0.5, o.c);
    circle(ctx, o.x - s * 0.3, o.y - s * 0.5, s * 0.1, '#ef476f');
    circle(ctx, o.x + s * 0.38, o.y - s * 0.2, s * 0.1, '#ef476f');
    circle(ctx, o.x + s * 0.05, o.y + s * 0.12, s * 0.1, '#ffd166');
  },
  pine(ctx, o) {
    const s = o.s;
    rr(ctx, o.x - s * 0.09, o.y + s * 0.62, s * 0.18, s * 0.42, 5, o.c2 || '#5f4127');
    tri(ctx, o.x - s * 0.72, o.y + s * 0.72, o.x, o.y - s * 0.15, o.x + s * 0.72, o.y + s * 0.72, o.c);
    tri(ctx, o.x - s * 0.58, o.y + s * 0.3, o.x, o.y - s * 0.55, o.x + s * 0.58, o.y + s * 0.3, o.c);
    tri(ctx, o.x - s * 0.42, o.y - s * 0.08, o.x, o.y - s * 0.95, o.x + s * 0.42, o.y - s * 0.08, o.c);
  },
  bush(ctx, o) {
    circle(ctx, o.x - o.s * 0.55, o.y + o.s * 0.18, o.s * 0.55, o.c);
    circle(ctx, o.x, o.y - o.s * 0.18, o.s * 0.68, o.c);
    circle(ctx, o.x + o.s * 0.55, o.y + o.s * 0.18, o.s * 0.55, o.c);
    circle(ctx, o.x - o.s * 0.25, o.y - o.s * 0.3, o.s * 0.12, '#ff8fab');
    circle(ctx, o.x + o.s * 0.35, o.y, o.s * 0.12, '#ffd166');
  },
  flower(ctx, o) {
    line(ctx, o.x, o.y + o.s * 0.4, o.x, o.y + o.s * 1.5, 4, '#40916c');
    ellipse(ctx, o.x + o.s * 0.34, o.y + o.s * 1.05, o.s * 0.36, o.s * 0.17, '#52b788', -0.6);
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      circle(ctx, o.x + Math.cos(a) * o.s * 0.58, o.y + Math.sin(a) * o.s * 0.58, o.s * 0.46, o.c);
    }
    circle(ctx, o.x, o.y, o.s * 0.42, '#ffb703');
  },
  bench(ctx, o) {
    rr(ctx, o.x - o.s, o.y - o.s * 0.55, o.s * 2, o.s * 0.24, 6, o.c);
    rr(ctx, o.x - o.s, o.y - o.s * 0.12, o.s * 2, o.s * 0.24, 6, o.c);
    rr(ctx, o.x - o.s * 1.05, o.y + o.s * 0.32, o.s * 2.1, o.s * 0.26, 6, o.c);
    rr(ctx, o.x - o.s * 0.88, o.y + o.s * 0.55, o.s * 0.18, o.s * 0.55, 4, '#6f4527');
    rr(ctx, o.x + o.s * 0.7, o.y + o.s * 0.55, o.s * 0.18, o.s * 0.55, 4, '#6f4527');
  },
  cat(ctx, o, t) {
    const s = o.s;
    const tail = Math.sin(t * 2.4 + o.id) * 0.25;
    ctx.strokeStyle = o.c;
    ctx.lineWidth = s * 0.22;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(o.x - s * 0.75, o.y + s * 0.55);
    ctx.quadraticCurveTo(o.x - s * 1.35, o.y + s * 0.2, o.x - s * (1.2 + tail), o.y - s * 0.55);
    ctx.stroke();
    ellipse(ctx, o.x, o.y + s * 0.42, s * 0.85, s * 0.58, o.c);
    circle(ctx, o.x + s * 0.62, o.y - s * 0.28, s * 0.52, o.c);
    tri(ctx, o.x + s * 0.28, o.y - s * 0.62, o.x + s * 0.36, o.y - s * 1.05, o.x + s * 0.62, o.y - s * 0.68, o.c);
    tri(ctx, o.x + s * 0.72, o.y - s * 0.7, o.x + s * 0.98, o.y - s * 1.02, o.x + s * 1.02, o.y - s * 0.55, o.c);
    circle(ctx, o.x + s * 0.48, o.y - s * 0.34, s * 0.07, '#14213d');
    circle(ctx, o.x + s * 0.8, o.y - s * 0.34, s * 0.07, '#14213d');
    tri(ctx, o.x + s * 0.6, o.y - s * 0.18, o.x + s * 0.72, o.y - s * 0.18, o.x + s * 0.66, o.y - s * 0.08, '#ef476f');
    ellipse(ctx, o.x + s * 0.55, o.y + s * 0.92, s * 0.3, s * 0.14, o.c);
    ellipse(ctx, o.x - s * 0.35, o.y + s * 0.92, s * 0.3, s * 0.14, o.c);
  },
  lighthouse(ctx, o, t) {
    const s = o.s;
    const beam = 0.16 + Math.abs(Math.sin(t * 0.7)) * 0.2;
    ctx.fillStyle = `rgba(255,240,170,${beam})`;
    ctx.beginPath();
    ctx.moveTo(o.x, o.y - s * 0.92);
    ctx.lineTo(o.x - s * 2.5, o.y - s * 1.35);
    ctx.lineTo(o.x - s * 2.5, o.y - s * 0.45);
    ctx.closePath();
    ctx.fill();
    const stripes = o.v % 2 === 0 ? 3 : 4;
    for (let i = 0; i < stripes; i += 1) {
      const y0 = o.y + s * 0.95 - (i + 1) * (s * 1.7 / stripes);
      const w0 = s * (0.52 - i * 0.05);
      ctx.fillStyle = i % 2 === 0 ? (o.c2 || '#e63946') : '#ffffff';
      ctx.beginPath();
      ctx.moveTo(o.x - w0, y0 + s * 1.7 / stripes);
      ctx.lineTo(o.x - w0 * 0.88, y0);
      ctx.lineTo(o.x + w0 * 0.88, y0);
      ctx.lineTo(o.x + w0, y0 + s * 1.7 / stripes);
      ctx.fill();
    }
    rr(ctx, o.x - s * 0.42, o.y - s * 1.18, s * 0.84, s * 0.45, 6, '#264653');
    circle(ctx, o.x, o.y - s * 0.95, s * 0.2, o.c);
    tri(ctx, o.x - s * 0.52, o.y - s * 1.16, o.x, o.y - s * 1.55, o.x + s * 0.52, o.y - s * 1.16, '#264653');
    rr(ctx, o.x - s * 0.16, o.y + s * 0.45, s * 0.32, s * 0.5, 10, '#264653');
  },
  boat(ctx, o, t) {
    const bob = Math.sin(t * 1.8 + o.id * 1.7) * 4;
    const y = o.y + bob;
    const s = o.s;
    line(ctx, o.x, y - s * 1.45, o.x, y + s * 0.25, 5, '#8a5a3b');
    tri(ctx, o.x + 4, y - s * 1.42, o.x + 4, y - s * 0.1, o.x + s * 0.78, y - s * 0.1, o.c2 || '#ffffff');
    tri(ctx, o.x - 4, y - s * 1.2, o.x - 4, y - s * 0.1, o.x - s * 0.62, y - s * 0.1, o.c2 || '#ffffff');
    tri(ctx, o.x, y - s * 1.45, o.x + s * 0.42, y - s * 1.3, o.x, y - s * 1.12, '#e63946');
    ctx.fillStyle = o.c;
    ctx.beginPath();
    ctx.moveTo(o.x - s * 1.05, y + s * 0.18);
    ctx.lineTo(o.x + s * 1.05, y + s * 0.18);
    ctx.lineTo(o.x + s * 0.72, y + s * 0.72);
    ctx.lineTo(o.x - s * 0.72, y + s * 0.72);
    ctx.closePath();
    ctx.fill();
    circle(ctx, o.x - s * 0.35, y + s * 0.42, s * 0.11, '#ffffff');
    circle(ctx, o.x + s * 0.35, y + s * 0.42, s * 0.11, '#ffffff');
  },
  buoy(ctx, o, t) {
    const bob = Math.sin(t * 2.2 + o.id) * 3;
    const y = o.y + bob;
    tri(ctx, o.x - o.s * 0.8, y + o.s * 0.7, o.x, y - o.s * 0.9, o.x + o.s * 0.8, y + o.s * 0.7, o.c);
    rr(ctx, o.x - o.s * 0.52, y + o.s * 0.05, o.s * 1.04, o.s * 0.3, 5, '#ffffff');
    circle(ctx, o.x, y - o.s * 0.95, o.s * 0.22, o.c);
  },
  fish(ctx, o, t) {
    const leap = Math.abs(Math.sin(t * 1.4 + o.id)) * 8;
    const y = o.y - leap;
    ellipse(ctx, o.x, y, o.s, o.s * 0.55, o.c, -0.25);
    tri(ctx, o.x - o.s * 0.85, y + o.s * 0.1, o.x - o.s * 1.5, y - o.s * 0.55, o.x - o.s * 1.45, y + o.s * 0.6, o.c);
    circle(ctx, o.x + o.s * 0.55, y - o.s * 0.18, o.s * 0.11, '#14213d');
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(o.x + o.s * 0.15, y, o.s * 0.45, -1.1, 1.1);
    ctx.stroke();
  },
  lamp(ctx, o) {
    if (o.v === 1) {
      // Pendant lamp hanging from the ceiling.
      line(ctx, o.x, o.y - o.s * 2.4, o.x, o.y - o.s * 0.5, 4, '#6d6875');
      tri(ctx, o.x - o.s * 0.95, o.y + o.s * 0.35, o.x, o.y - o.s * 0.65, o.x + o.s * 0.95, o.y + o.s * 0.35, o.c);
      circle(ctx, o.x, o.y + o.s * 0.42, o.s * 0.3, '#fff3b0');
      return;
    }
    if (o.v === 2) {
      // Camping lantern.
      rr(ctx, o.x - o.s * 0.55, o.y - o.s * 0.7, o.s * 1.1, o.s * 1.5, 12, '#264653');
      rr(ctx, o.x - o.s * 0.38, o.y - o.s * 0.45, o.s * 0.76, o.s * 1.0, 9, o.c);
      ctx.strokeStyle = '#264653';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(o.x, o.y - o.s * 0.72, o.s * 0.42, Math.PI, 0);
      ctx.stroke();
      return;
    }
    line(ctx, o.x, o.y + o.s * 1.35, o.x, o.y - o.s * 0.7, 7, '#264653');
    circle(ctx, o.x, o.y - o.s * 0.92, o.s * 0.42, o.c);
    circle(ctx, o.x, o.y - o.s * 0.92, o.s * 0.62, 'rgba(255,209,102,0.25)');
    rr(ctx, o.x - o.s * 0.35, o.y + o.s * 1.3, o.s * 0.7, o.s * 0.22, 5, '#264653');
  },
  crate(ctx, o) {
    rr(ctx, o.x - o.s, o.y - o.s * 0.8, o.s * 2, o.s * 1.6, 6, o.c);
    line(ctx, o.x - o.s, o.y - o.s * 0.8, o.x + o.s, o.y + o.s * 0.8, 5, 'rgba(0,0,0,0.18)');
    line(ctx, o.x + o.s, o.y - o.s * 0.8, o.x - o.s, o.y + o.s * 0.8, 5, 'rgba(0,0,0,0.18)');
    rr(ctx, o.x - o.s, o.y - o.s * 0.8, o.s * 2, o.s * 0.3, 6, 'rgba(255,255,255,0.18)');
  },
  flag(ctx, o, t) {
    line(ctx, o.x - o.s * 0.7, o.y + o.s * 1.5, o.x - o.s * 0.7, o.y - o.s * 1.1, 5, '#6d6875');
    const wave = Math.sin(t * 5 + o.id) * 4;
    ctx.fillStyle = o.c;
    ctx.beginPath();
    ctx.moveTo(o.x - o.s * 0.7, o.y - o.s * 1.1);
    ctx.quadraticCurveTo(o.x + o.s * 0.3, o.y - o.s * 1.25 + wave, o.x + o.s * 1.15, o.y - o.s * 0.85 + wave);
    ctx.quadraticCurveTo(o.x + o.s * 0.3, o.y - o.s * 0.55, o.x - o.s * 0.7, o.y - o.s * 0.45);
    ctx.fill();
  },
  picture(ctx, o) {
    rr(ctx, o.x - o.s, o.y - o.s * 0.78, o.s * 2, o.s * 1.56, 8, '#8a5a3b');
    rr(ctx, o.x - o.s * 0.86, o.y - o.s * 0.64, o.s * 1.72, o.s * 1.28, 5, o.c);
    if (o.v % 2 === 0) {
      circle(ctx, o.x + o.s * 0.42, o.y - o.s * 0.3, o.s * 0.24, '#ffb703');
      tri(ctx, o.x - o.s * 0.86, o.y + o.s * 0.64, o.x - o.s * 0.2, o.y - o.s * 0.18, o.x + o.s * 0.3, o.y + o.s * 0.64, '#40916c');
      tri(ctx, o.x - o.s * 0.1, o.y + o.s * 0.64, o.x + o.s * 0.45, o.y - o.s * 0.02, o.x + o.s * 0.86, o.y + o.s * 0.64, '#2d6a4f');
    } else {
      circle(ctx, o.x, o.y - o.s * 0.05, o.s * 0.42, o.c2 || '#e63946');
      ellipse(ctx, o.x - o.s * 0.42, o.y + o.s * 0.28, o.s * 0.3, o.s * 0.18, '#40916c', -0.6);
      line(ctx, o.x, o.y + o.s * 0.3, o.x, o.y + o.s * 0.64, 5, '#40916c');
    }
  },
  clock(ctx, o) {
    circle(ctx, o.x, o.y, o.s, o.c2 || '#264653');
    circle(ctx, o.x, o.y, o.s * 0.86, o.c);
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2;
      circle(ctx, o.x + Math.cos(a) * o.s * 0.68, o.y + Math.sin(a) * o.s * 0.68, i % 3 === 0 ? 4 : 2.2, '#adb5bd');
    }
    const hour = ((o.v * 2.7) % 12) / 12 * Math.PI * 2 - Math.PI / 2;
    const minute = ((o.v * 23) % 60) / 60 * Math.PI * 2 - Math.PI / 2;
    line(ctx, o.x, o.y, o.x + Math.cos(hour) * o.s * 0.42, o.y + Math.sin(hour) * o.s * 0.42, 6, '#264653');
    line(ctx, o.x, o.y, o.x + Math.cos(minute) * o.s * 0.64, o.y + Math.sin(minute) * o.s * 0.64, 4, '#e63946');
    circle(ctx, o.x, o.y, 5, '#264653');
  },
  window(ctx, o) {
    rr(ctx, o.x - o.s * 0.85, o.y - o.s, o.s * 1.7, o.s * 2, 10, '#ffffff');
    rr(ctx, o.x - o.s * 0.72, o.y - o.s * 0.87, o.s * 1.44, o.s * 1.74, 7, o.c);
    const sunX = o.v % 2 === 0 ? o.x + o.s * 0.38 : o.x - o.s * 0.38;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(o.x - o.s * 0.72, o.y - o.s * 0.87, o.s * 1.44, o.s * 1.74, 7);
    ctx.clip();
    circle(ctx, sunX, o.y - o.s * 0.45, o.s * 0.26, o.c2 || '#ffb703');
    ellipse(ctx, o.x - o.s * 0.25, o.y + o.s * 0.62, o.s * 0.72, o.s * 0.3, '#74c69d');
    ellipse(ctx, o.x + o.s * 0.42, o.y + o.s * 0.7, o.s * 0.55, o.s * 0.26, '#40916c');
    ctx.restore();
    line(ctx, o.x, o.y - o.s * 0.87, o.x, o.y + o.s * 0.87, 6, '#ffffff');
    line(ctx, o.x - o.s * 0.72, o.y, o.x + o.s * 0.72, o.y, 6, '#ffffff');
    rr(ctx, o.x - o.s * 0.95, o.y + o.s * 0.98, o.s * 1.9, o.s * 0.16, 5, '#e9ecef');
  },
  shelf(ctx, o) {
    // The board sits right under the jars that stand on it.
    rr(ctx, o.x - o.s, o.y - o.s * 0.16, o.s * 2, o.s * 0.2, 5, o.c);
    tri(ctx, o.x - o.s * 0.8, o.y + o.s * 0.04, o.x - o.s * 0.8, o.y + o.s * 0.5, o.x - o.s * 0.45, o.y + o.s * 0.04, '#8a5a3b');
    tri(ctx, o.x + o.s * 0.8, o.y + o.s * 0.04, o.x + o.s * 0.8, o.y + o.s * 0.5, o.x + o.s * 0.45, o.y + o.s * 0.04, '#8a5a3b');
  },
  jar(ctx, o) {
    rr(ctx, o.x - o.s * 0.72, o.y - o.s * 0.55, o.s * 1.44, o.s * 1.5, 12, 'rgba(255,255,255,0.55)');
    rr(ctx, o.x - o.s * 0.6, o.y - o.s * 0.1, o.s * 1.2, o.s * 0.95, 10, o.c);
    rr(ctx, o.x - o.s * 0.78, o.y - o.s * 0.92, o.s * 1.56, o.s * 0.42, 8, '#e63946');
    circle(ctx, o.x - o.s * 0.2, o.y + o.s * 0.3, o.s * 0.16, 'rgba(255,255,255,0.5)');
  },
  plant(ctx, o) {
    tri(ctx, o.x - o.s * 0.62, o.y + o.s * 0.35, o.x + o.s * 0.62, o.y + o.s * 0.35, o.x + o.s * 0.45, o.y + o.s * 1.05, o.c2 || '#e76f51');
    tri(ctx, o.x - o.s * 0.62, o.y + o.s * 0.35, o.x - o.s * 0.45, o.y + o.s * 1.05, o.x + o.s * 0.45, o.y + o.s * 1.05, o.c2 || '#e76f51');
    rr(ctx, o.x - o.s * 0.7, o.y + o.s * 0.18, o.s * 1.4, o.s * 0.3, 6, o.c2 || '#e76f51');
    for (let i = -2; i <= 2; i += 1) {
      ellipse(ctx, o.x + i * o.s * 0.34, o.y - o.s * (0.35 + (2 - Math.abs(i)) * 0.22),
        o.s * 0.2, o.s * 0.52, o.c, i * 0.38);
    }
  },
  kettle(ctx, o, t) {
    const steam = Math.sin(t * 3 + o.id) * 3;
    ctx.strokeStyle = 'rgba(173,181,189,0.85)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(o.x + o.s * 0.72, o.y - o.s * 0.72);
    ctx.quadraticCurveTo(o.x + o.s * 0.95 + steam, o.y - o.s * 1.15, o.x + o.s * 0.75, o.y - o.s * 1.5);
    ctx.stroke();
    ellipse(ctx, o.x, o.y + o.s * 0.18, o.s * 0.88, o.s * 0.78, o.c);
    tri(ctx, o.x + o.s * 0.68, o.y - o.s * 0.28, o.x + o.s * 1.28, o.y - o.s * 0.85, o.x + o.s * 0.92, o.y + o.s * 0.18, o.c);
    ctx.strokeStyle = '#343a40';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(o.x - o.s * 0.15, o.y - o.s * 0.42, o.s * 0.58, Math.PI * 0.95, Math.PI * 2.05);
    ctx.stroke();
    circle(ctx, o.x, o.y - o.s * 0.62, o.s * 0.16, '#343a40');
    rr(ctx, o.x - o.s * 0.72, o.y + o.s * 0.82, o.s * 1.44, o.s * 0.2, 6, 'rgba(0,0,0,0.18)');
  },
  mug(ctx, o) {
    rr(ctx, o.x - o.s * 0.72, o.y - o.s * 0.72, o.s * 1.35, o.s * 1.5, 12, o.c);
    ctx.strokeStyle = o.c;
    ctx.lineWidth = o.s * 0.24;
    ctx.beginPath();
    ctx.arc(o.x + o.s * 0.78, o.y, o.s * 0.44, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
    ellipse(ctx, o.x - o.s * 0.05, o.y - o.s * 0.7, o.s * 0.58, o.s * 0.16, '#6f4527');
    circle(ctx, o.x - o.s * 0.05, o.y + o.s * 0.12, o.s * 0.3, 'rgba(255,255,255,0.85)');
  },
  bowl(ctx, o) {
    circle(ctx, o.x - o.s * 0.48, o.y - o.s * 0.42, o.s * 0.36, '#e63946');
    circle(ctx, o.x + o.s * 0.05, o.y - o.s * 0.58, o.s * 0.38, '#fb8500');
    circle(ctx, o.x + o.s * 0.55, o.y - o.s * 0.4, o.s * 0.34, '#ffd60a');
    ellipse(ctx, o.x + o.s * 0.08, o.y - o.s * 0.95, o.s * 0.22, o.s * 0.11, '#40916c', -0.5);
    ctx.fillStyle = o.c;
    ctx.beginPath();
    ctx.arc(o.x, o.y - o.s * 0.28, o.s, 0.12, Math.PI - 0.12);
    ctx.closePath();
    ctx.fill();
    rr(ctx, o.x - o.s * 0.42, o.y + o.s * 0.62, o.s * 0.84, o.s * 0.18, 5, o.c);
  },
  chair(ctx, o) {
    // A side-view chair: tall backrest on the left, seat, two legs.
    rr(ctx, o.x - o.s * 0.78, o.y - o.s * 1.1, o.s * 0.3, o.s * 1.55, 10, o.c);
    rr(ctx, o.x - o.s * 0.62, o.y - o.s * 0.92, o.s * 0.62, o.s * 0.2, 8, o.c);
    rr(ctx, o.x - o.s * 0.62, o.y - o.s * 0.48, o.s * 0.62, o.s * 0.2, 8, o.c);
    rr(ctx, o.x - o.s * 0.85, o.y + o.s * 0.3, o.s * 1.75, o.s * 0.28, 9, o.c);
    rr(ctx, o.x - o.s * 0.72, o.y + o.s * 0.56, o.s * 0.22, o.s * 0.66, 6, 'rgba(0,0,0,0.25)');
    rr(ctx, o.x + o.s * 0.62, o.y + o.s * 0.56, o.s * 0.22, o.s * 0.66, 6, 'rgba(0,0,0,0.25)');
  },
  cake(ctx, o) {
    rr(ctx, o.x - o.s, o.y + o.s * 0.55, o.s * 2, o.s * 0.18, 8, '#adb5bd');
    rr(ctx, o.x - o.s * 0.88, o.y - o.s * 0.05, o.s * 1.76, o.s * 0.66, 10, o.c);
    rr(ctx, o.x - o.s * 0.66, o.y - o.s * 0.62, o.s * 1.32, o.s * 0.6, 10, o.c2 || '#ffffff');
    for (let i = -2; i <= 2; i += 1) circle(ctx, o.x + i * o.s * 0.42, o.y - o.s * 0.68, o.s * 0.15, '#e63946');
    line(ctx, o.x, o.y - o.s * 0.72, o.x, o.y - o.s * 1.18, 5, '#ffd166');
    ellipse(ctx, o.x, o.y - o.s * 1.32, o.s * 0.13, o.s * 0.24, '#fb8500');
  },
  building(ctx, o) {
    const s = o.s;
    const w = s * 1.25;
    const h = s * 2.35;
    rr(ctx, o.x - w / 2, o.y - h / 2, w, h, 8, o.c);
    rr(ctx, o.x - w / 2, o.y - h / 2, w, s * 0.24, 8, 'rgba(0,0,0,0.16)');
    const cols = 3;
    const rows = 5;
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const lit = (r * 7 + c * 3 + o.v * 5) % 4 !== 0;
        rr(ctx, o.x - w / 2 + 14 + c * (w - 28) / cols, o.y - h / 2 + s * 0.42 + r * (h - s * 0.85) / rows,
          (w - 44) / cols, s * 0.3, 4, lit ? '#fff8e1' : '#5e8ca8');
      }
    }
    rr(ctx, o.x - s * 0.16, o.y + h / 2 - s * 0.44, s * 0.32, s * 0.44, 8, '#264653');
  },
  car(ctx, o) {
    const s = o.s;
    rr(ctx, o.x - s * 1.05, o.y - s * 0.18, s * 2.1, s * 0.62, 16, o.c);
    ctx.fillStyle = o.c;
    ctx.beginPath();
    ctx.moveTo(o.x - s * 0.68, o.y - s * 0.16);
    ctx.quadraticCurveTo(o.x - s * 0.45, o.y - s * 0.82, o.x - s * 0.05, o.y - s * 0.84);
    ctx.lineTo(o.x + s * 0.42, o.y - s * 0.84);
    ctx.quadraticCurveTo(o.x + s * 0.78, o.y - s * 0.8, o.x + s * 0.9, o.y - s * 0.16);
    ctx.closePath();
    ctx.fill();
    rr(ctx, o.x - s * 0.5, o.y - s * 0.74, s * 0.52, s * 0.46, 8, '#caf0f8');
    rr(ctx, o.x + s * 0.12, o.y - s * 0.74, s * 0.5, s * 0.46, 8, '#caf0f8');
    circle(ctx, o.x + s * 0.98, o.y + s * 0.08, s * 0.13, '#fff3b0');
    for (const wx of [-0.62, 0.62]) {
      circle(ctx, o.x + wx * s, o.y + s * 0.44, s * 0.27, '#212529');
      circle(ctx, o.x + wx * s, o.y + s * 0.44, s * 0.13, '#e9ecef');
    }
  },
  traffic(ctx, o) {
    line(ctx, o.x, o.y + o.s * 1.5, o.x, o.y + o.s * 0.55, 8, '#495057');
    rr(ctx, o.x - o.s * 0.42, o.y - o.s * 1.25, o.s * 0.84, o.s * 1.95, 14, o.c);
    const lights = ['#e63946', '#ffd60a', '#06d6a0'];
    lights.forEach((color, i) => {
      const on = o.v % 3 === i;
      circle(ctx, o.x, o.y - o.s * 0.86 + i * o.s * 0.62, o.s * 0.24, on ? color : 'rgba(255,255,255,0.18)');
      if (on) circle(ctx, o.x, o.y - o.s * 0.86 + i * o.s * 0.62, o.s * 0.36, `${color}33`);
    });
  },
  balloon(ctx, o, t) {
    const sway = Math.sin(t * 1.8 + o.id) * 4;
    ellipse(ctx, o.x + sway, o.y - o.s * 0.35, o.s * 0.78, o.s * 0.95, o.c);
    ellipse(ctx, o.x + sway - o.s * 0.28, o.y - o.s * 0.68, o.s * 0.2, o.s * 0.34, 'rgba(255,255,255,0.55)', -0.4);
    tri(ctx, o.x + sway - 6, o.y + o.s * 0.58, o.x + sway + 6, o.y + o.s * 0.58, o.x + sway, o.y + o.s * 0.78, o.c);
    ctx.strokeStyle = 'rgba(52,58,64,0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(o.x + sway, o.y + o.s * 0.78);
    ctx.quadraticCurveTo(o.x + sway - 12, o.y + o.s * 1.5, o.x + sway + 4, o.y + o.s * 2.15);
    ctx.stroke();
  },
  sign(ctx, o) {
    line(ctx, o.x, o.y + o.s * 1.35, o.x, o.y - o.s * 0.4, 7, '#6d6875');
    rr(ctx, o.x - o.s * 1.05, o.y - o.s * 1.05, o.s * 2.1, o.s * 0.85, 10, o.c);
    rr(ctx, o.x - o.s * 1.05, o.y - o.s * 1.05, o.s * 2.1, o.s * 0.85, 10, 'rgba(0,0,0,0)');
    ctx.strokeStyle = o.c2 || '#e63946';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(o.x - o.s * 1.05, o.y - o.s * 1.05, o.s * 2.1, o.s * 0.85, 10);
    ctx.stroke();
    circle(ctx, o.x - o.s * 0.55, o.y - o.s * 0.62, o.s * 0.2, o.c2 || '#e63946');
    rr(ctx, o.x - o.s * 0.15, o.y - o.s * 0.78, o.s * 0.85, o.s * 0.16, 6, '#495057');
    rr(ctx, o.x - o.s * 0.15, o.y - o.s * 0.48, o.s * 0.6, o.s * 0.16, 6, '#adb5bd');
  },
  palm(ctx, o, t) {
    const s = o.s;
    ctx.strokeStyle = o.c2 || '#8a5a3b';
    ctx.lineWidth = s * 0.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(o.x + s * 0.35, o.y + s * 1.25);
    ctx.quadraticCurveTo(o.x + s * 0.2, o.y + s * 0.2, o.x - s * 0.25, o.y - s * 0.72);
    ctx.stroke();
    const sway = Math.sin(t * 1.3 + o.id) * 0.04;
    for (let i = 0; i < 6; i += 1) {
      const a = -Math.PI * 0.92 + i * 0.36 + sway;
      ctx.strokeStyle = o.c;
      ctx.lineWidth = s * 0.13;
      ctx.beginPath();
      ctx.moveTo(o.x - s * 0.25, o.y - s * 0.72);
      ctx.quadraticCurveTo(
        o.x - s * 0.25 + Math.cos(a) * s * 0.75, o.y - s * 0.72 + Math.sin(a) * s * 0.75 - s * 0.18,
        o.x - s * 0.25 + Math.cos(a) * s * 1.25, o.y - s * 0.72 + Math.sin(a) * s * 1.25 + s * 0.32);
      ctx.stroke();
    }
    circle(ctx, o.x - s * 0.38, o.y - s * 0.55, s * 0.15, '#6f4527');
    circle(ctx, o.x - s * 0.08, o.y - s * 0.5, s * 0.15, '#6f4527');
  },
  umbrella(ctx, o) {
    const s = o.s;
    line(ctx, o.x, o.y + s * 1.15, o.x, o.y - s * 0.72, 6, '#8a5a3b');
    const stripes = o.v % 2 === 0 ? 6 : 4;
    for (let i = 0; i < stripes; i += 1) {
      const a0 = Math.PI + (i / stripes) * Math.PI;
      const a1 = Math.PI + ((i + 1) / stripes) * Math.PI;
      ctx.fillStyle = i % 2 === 0 ? o.c : (o.c2 || '#ffffff');
      ctx.beginPath();
      ctx.moveTo(o.x, o.y - s * 0.72);
      ctx.arc(o.x, o.y - s * 0.72, s * 1.18, a0, a1);
      ctx.closePath();
      ctx.fill();
    }
    line(ctx, o.x, o.y - s * 0.72, o.x, o.y - s * 1.02, 5, '#8a5a3b');
    circle(ctx, o.x, o.y - s * 1.05, 5, o.c);
  },
  castle(ctx, o) {
    const s = o.s;
    rr(ctx, o.x - s * 0.95, o.y - s * 0.1, s * 1.9, s * 0.95, 8, o.c);
    rr(ctx, o.x - s * 1.05, o.y - s * 0.85, s * 0.52, s * 1.7, 8, o.c);
    rr(ctx, o.x + s * 0.53, o.y - s * 0.85, s * 0.52, s * 1.7, 8, o.c);
    rr(ctx, o.x - s * 0.3, o.y - s * 1.15, s * 0.6, s * 1.25, 8, o.c);
    for (const bx of [-0.92, -0.68, 0.66, 0.9]) rr(ctx, o.x + bx * s, o.y - s * 1.02, s * 0.2, s * 0.24, 3, o.c);
    line(ctx, o.x, o.y - s * 1.15, o.x, o.y - s * 1.62, 4, '#8a5a3b');
    tri(ctx, o.x, o.y - s * 1.62, o.x + s * 0.52, o.y - s * 1.45, o.x, o.y - s * 1.28, o.c2 || '#e63946');
    ctx.fillStyle = '#8a5a3b';
    ctx.beginPath();
    ctx.arc(o.x, o.y + s * 0.85, s * 0.3, Math.PI, 0);
    ctx.fill();
    circle(ctx, o.x - s * 0.79, o.y - s * 0.35, s * 0.12, '#8a5a3b');
    circle(ctx, o.x + s * 0.79, o.y - s * 0.35, s * 0.12, '#8a5a3b');
  },
  crab(ctx, o, t) {
    const s = o.s;
    const snap = Math.sin(t * 4 + o.id) * 0.12;
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i += 1) {
        line(ctx, o.x + side * s * 0.7, o.y + s * 0.25 + i * s * 0.12,
          o.x + side * s * (1.25 + i * 0.1), o.y + s * (0.62 + i * 0.18), 5, o.c);
      }
      circle(ctx, o.x + side * s * 1.05, o.y - s * (0.62 + snap * side), s * 0.34, o.c);
      tri(ctx, o.x + side * s * 1.05, o.y - s * (0.62 + snap * side),
        o.x + side * s * 1.5, o.y - s * (0.95 + snap * side),
        o.x + side * s * 1.28, o.y - s * (0.4 + snap * side), o.c);
    }
    ellipse(ctx, o.x, o.y, s * 0.92, s * 0.62, o.c);
    line(ctx, o.x - s * 0.22, o.y - s * 0.5, o.x - s * 0.3, o.y - s * 0.85, 4, o.c);
    line(ctx, o.x + s * 0.22, o.y - s * 0.5, o.x + s * 0.3, o.y - s * 0.85, 4, o.c);
    circle(ctx, o.x - s * 0.3, o.y - s * 0.9, s * 0.13, '#ffffff');
    circle(ctx, o.x + s * 0.3, o.y - s * 0.9, s * 0.13, '#ffffff');
    circle(ctx, o.x - s * 0.3, o.y - s * 0.9, s * 0.06, '#14213d');
    circle(ctx, o.x + s * 0.3, o.y - s * 0.9, s * 0.06, '#14213d');
  },
  ball(ctx, o) {
    circle(ctx, o.x, o.y, o.s, o.c2 || '#ffffff');
    ctx.save();
    ctx.beginPath();
    ctx.arc(o.x, o.y, o.s, 0, Math.PI * 2);
    ctx.clip();
    for (let i = 0; i < 3; i += 1) {
      ctx.fillStyle = [o.c, '#ef476f', '#ffd166'][i];
      ctx.beginPath();
      ctx.moveTo(o.x, o.y);
      ctx.arc(o.x, o.y, o.s * 1.05, i * 2.1, i * 2.1 + 1.05);
      ctx.fill();
    }
    ctx.restore();
    circle(ctx, o.x, o.y, o.s * 0.18, '#ffffff');
  },
  shell(ctx, o) {
    ctx.fillStyle = o.c;
    ctx.beginPath();
    ctx.arc(o.x, o.y + o.s * 0.35, o.s, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    for (let i = -2; i <= 2; i += 1) {
      line(ctx, o.x, o.y + o.s * 0.35, o.x + i * o.s * 0.42, o.y - o.s * 0.55 + Math.abs(i) * o.s * 0.16, 3, 'rgba(255,255,255,0.75)');
    }
    ellipse(ctx, o.x, o.y + o.s * 0.42, o.s * 0.42, o.s * 0.2, '#ffffff');
  },
  starfish(ctx, o) {
    ctx.fillStyle = o.c;
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const r = i % 2 === 0 ? o.s : o.s * 0.48;
      const px = o.x + Math.cos(a) * r;
      const py = o.y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    circle(ctx, o.x, o.y, o.s * 0.14, '#fff3b0');
    circle(ctx, o.x - o.s * 0.42, o.y + o.s * 0.3, o.s * 0.09, '#fff3b0');
    circle(ctx, o.x + o.s * 0.42, o.y + o.s * 0.3, o.s * 0.09, '#fff3b0');
  },
  planet(ctx, o) {
    const s = o.s;
    if (o.v % 3 === 1) {
      ctx.strokeStyle = o.c2 || '#e76f51';
      ctx.lineWidth = s * 0.18;
      ctx.beginPath();
      ctx.ellipse(o.x, o.y + s * 0.12, s * 1.55, s * 0.42, -0.18, 0, Math.PI * 2);
      ctx.stroke();
    }
    circle(ctx, o.x, o.y, s, o.c);
    ctx.save();
    ctx.beginPath();
    ctx.arc(o.x, o.y, s, 0, Math.PI * 2);
    ctx.clip();
    const bands = o.v % 3 === 2 ? 4 : 2;
    for (let i = 0; i < bands; i += 1) {
      ellipse(ctx, o.x, o.y - s * 0.55 + i * s * (1.1 / Math.max(1, bands - 1 || 1)), s * 1.05, s * 0.17, o.c2 || 'rgba(0,0,0,0.15)');
    }
    ellipse(ctx, o.x - s * 0.42, o.y - s * 0.42, s * 0.34, s * 0.2, 'rgba(255,255,255,0.45)', -0.6);
    ctx.restore();
    if (o.v % 3 === 1) {
      ctx.strokeStyle = o.c2 || '#e76f51';
      ctx.lineWidth = s * 0.18;
      ctx.beginPath();
      ctx.ellipse(o.x, o.y + s * 0.12, s * 1.55, s * 0.42, -0.18, 0.15, Math.PI - 0.15);
      ctx.stroke();
    }
  },
  rocket(ctx, o, t) {
    const s = o.s;
    const bob = Math.sin(t * 1.6 + o.id) * 5;
    const y = o.y + bob;
    const flame = 0.85 + Math.sin(t * 11) * 0.18;
    tri(ctx, o.x - s * 0.3, y + s * 0.82, o.x + s * 0.3, y + s * 0.82, o.x, y + s * (1.55 * flame), '#fb8500');
    tri(ctx, o.x - s * 0.17, y + s * 0.82, o.x + s * 0.17, y + s * 0.82, o.x, y + s * (1.25 * flame), '#ffd60a');
    tri(ctx, o.x - s * 0.38, y + s * 0.25, o.x - s * 0.85, y + s * 0.95, o.x - s * 0.3, y + s * 0.9, o.c);
    tri(ctx, o.x + s * 0.38, y + s * 0.25, o.x + s * 0.85, y + s * 0.95, o.x + s * 0.3, y + s * 0.9, o.c);
    ctx.fillStyle = o.c2 || '#ffffff';
    ctx.beginPath();
    ctx.moveTo(o.x - s * 0.42, y + s * 0.88);
    ctx.quadraticCurveTo(o.x - s * 0.46, y - s * 0.45, o.x, y - s * 1.28);
    ctx.quadraticCurveTo(o.x + s * 0.46, y - s * 0.45, o.x + s * 0.42, y + s * 0.88);
    ctx.closePath();
    ctx.fill();
    tri(ctx, o.x - s * 0.3, y - s * 0.72, o.x, y - s * 1.28, o.x + s * 0.3, y - s * 0.72, o.c);
    circle(ctx, o.x, y - s * 0.18, s * 0.27, '#4361ee');
    circle(ctx, o.x, y - s * 0.18, s * 0.2, '#90e0ef');
    rr(ctx, o.x - s * 0.42, y + s * 0.52, s * 0.84, s * 0.18, 6, o.c);
  },
  satellite(ctx, o, t) {
    const s = o.s;
    ctx.save();
    ctx.translate(o.x, o.y + Math.sin(t * 1.2 + o.id) * 4);
    ctx.rotate(-0.35);
    rr(ctx, -s * 1.55, -s * 0.34, s * 1.05, s * 0.68, 6, o.c2 || '#4361ee');
    rr(ctx, s * 0.5, -s * 0.34, s * 1.05, s * 0.68, 6, o.c2 || '#4361ee');
    for (const px of [-1.3, -0.95, 0.75, 1.1]) line(ctx, px * s, -s * 0.34, px * s, s * 0.34, 3, 'rgba(255,255,255,0.5)');
    rr(ctx, -s * 0.45, -s * 0.55, s * 0.9, s * 1.1, 12, o.c);
    circle(ctx, 0, -s * 0.12, s * 0.2, '#ffd166');
    line(ctx, 0, s * 0.55, s * 0.4, s * 1.05, 5, o.c);
    circle(ctx, s * 0.46, s * 1.12, s * 0.14, '#e63946');
    ctx.restore();
  },
  astronaut(ctx, o, t) {
    const s = o.s;
    const bob = Math.sin(t * 1.4 + o.id) * 5;
    const y = o.y + bob;
    line(ctx, o.x - s * 0.42, y + s * 0.05, o.x - s * 0.95, y - s * 0.45, s * 0.3, o.c);
    line(ctx, o.x + s * 0.42, y + s * 0.05, o.x + s * 0.92, y + s * 0.42, s * 0.3, o.c);
    line(ctx, o.x - s * 0.25, y + s * 0.72, o.x - s * 0.55, y + s * 1.28, s * 0.32, o.c);
    line(ctx, o.x + s * 0.25, y + s * 0.72, o.x + s * 0.62, y + s * 1.18, s * 0.32, o.c);
    rr(ctx, o.x - s * 0.52, y - s * 0.18, s * 1.04, s * 1.0, 20, o.c);
    rr(ctx, o.x - s * 0.34, y + s * 0.08, s * 0.68, s * 0.42, 10, '#e9ecef');
    circle(ctx, o.x - s * 0.16, y + s * 0.28, s * 0.09, '#e63946');
    circle(ctx, o.x + s * 0.14, y + s * 0.28, s * 0.09, '#06d6a0');
    circle(ctx, o.x, y - s * 0.72, s * 0.58, o.c);
    ellipse(ctx, o.x, y - s * 0.72, s * 0.42, s * 0.36, '#14213d');
    ellipse(ctx, o.x - s * 0.16, y - s * 0.86, s * 0.16, s * 0.09, 'rgba(255,255,255,0.75)', -0.5);
    rr(ctx, o.x - s * 0.52, y - s * 0.18, s * 1.04, s * 0.18, 8, o.c2 || '#e63946');
  },
  comet(ctx, o, t) {
    const s = o.s;
    const grad = ctx.createLinearGradient(o.x, o.y, o.x - s * 2.6, o.y + s * 1.1);
    grad.addColorStop(0, 'rgba(202,240,248,0.95)');
    grad.addColorStop(1, 'rgba(202,240,248,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(o.x, o.y - s * 0.42);
    ctx.lineTo(o.x - s * 2.7, o.y + s * 0.75 + Math.sin(t * 3) * 3);
    ctx.lineTo(o.x - s * 0.15, o.y + s * 0.5);
    ctx.closePath();
    ctx.fill();
    circle(ctx, o.x, o.y, s * 0.52, o.c);
    circle(ctx, o.x - s * 0.14, o.y - s * 0.12, s * 0.13, 'rgba(255,255,255,0.9)');
  },
  ufo(ctx, o, t) {
    const s = o.s;
    const bob = Math.sin(t * 2 + o.id) * 4;
    const y = o.y + bob;
    ctx.fillStyle = 'rgba(255,240,170,0.28)';
    ctx.beginPath();
    ctx.moveTo(o.x - s * 0.4, y + s * 0.42);
    ctx.lineTo(o.x + s * 0.4, y + s * 0.42);
    ctx.lineTo(o.x + s * 0.85, y + s * 1.5);
    ctx.lineTo(o.x - s * 0.85, y + s * 1.5);
    ctx.closePath();
    ctx.fill();
    ellipse(ctx, o.x, y - s * 0.32, s * 0.52, s * 0.42, '#caf0f8');
    circle(ctx, o.x, y - s * 0.38, s * 0.2, '#06d6a0');
    circle(ctx, o.x - s * 0.07, y - s * 0.42, s * 0.05, '#14213d');
    circle(ctx, o.x + s * 0.07, y - s * 0.42, s * 0.05, '#14213d');
    ellipse(ctx, o.x, y + s * 0.18, s * 1.15, s * 0.42, o.c);
    for (let i = -2; i <= 2; i += 1) {
      const glow = (Math.floor(t * 3) + i + 5) % 2 === 0;
      circle(ctx, o.x + i * s * 0.42, y + s * 0.3, s * 0.11, glow ? (o.c2 || '#ffd166') : '#ffffff');
    }
  },
  star(ctx, o, t) {
    const pulse = 1 + Math.sin(t * 3 + o.id * 2) * 0.08;
    ctx.fillStyle = o.c;
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const r = (i % 2 === 0 ? o.s : o.s * 0.46) * pulse;
      const px = o.x + Math.cos(a) * r;
      const py = o.y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  },
  tent(ctx, o) {
    const s = o.s;
    tri(ctx, o.x - s * 1.15, o.y + s * 0.85, o.x, o.y - s * 0.95, o.x + s * 1.15, o.y + s * 0.85, o.c);
    tri(ctx, o.x, o.y - s * 0.95, o.x + s * 1.15, o.y + s * 0.85, o.x + s * 0.28, o.y + s * 0.85, 'rgba(0,0,0,0.14)');
    if (o.v % 2 === 0) {
      tri(ctx, o.x - s * 0.42, o.y + s * 0.85, o.x, o.y - s * 0.28, o.x + s * 0.42, o.y + s * 0.85, '#5f4127');
      tri(ctx, o.x, o.y - s * 0.28, o.x + s * 0.42, o.y + s * 0.85, o.x + s * 0.05, o.y + s * 0.85, o.c2 || '#ffb703');
    } else {
      tri(ctx, o.x - s * 0.42, o.y + s * 0.85, o.x, o.y - s * 0.28, o.x + s * 0.42, o.y + s * 0.85, o.c2 || '#ffb703');
      line(ctx, o.x, o.y - s * 0.28, o.x, o.y + s * 0.85, 4, '#5f4127');
    }
    line(ctx, o.x, o.y - s * 0.95, o.x, o.y - s * 1.3, 4, '#8a5a3b');
    tri(ctx, o.x, o.y - s * 1.3, o.x + s * 0.42, o.y - s * 1.18, o.x, o.y - s * 1.04, '#e63946');
  },
  fire(ctx, o, t) {
    const s = o.s;
    line(ctx, o.x - s * 0.85, o.y + s * 0.72, o.x + s * 0.85, o.y + s * 0.42, s * 0.26, '#6f4527');
    line(ctx, o.x - s * 0.85, o.y + s * 0.42, o.x + s * 0.85, o.y + s * 0.72, s * 0.26, '#8a5a3b');
    const flicker = 1 + Math.sin(t * 9 + o.id) * 0.09;
    ellipse(ctx, o.x, o.y - s * 0.08, s * 0.55, s * 0.88 * flicker, o.c);
    ellipse(ctx, o.x, o.y + s * 0.14, s * 0.36, s * 0.6 * flicker, o.c2 || '#ffd60a');
    ellipse(ctx, o.x, o.y + s * 0.34, s * 0.18, s * 0.34, '#fff3b0');
    circle(ctx, o.x - s * 0.7, o.y + s * 0.82, s * 0.18, '#6d6875');
    circle(ctx, o.x + s * 0.72, o.y + s * 0.82, s * 0.2, '#837d8a');
    circle(ctx, o.x, o.y + s * 0.9, s * 0.18, '#6d6875');
  },
  owl(ctx, o, t) {
    const s = o.s;
    line(ctx, o.x - s * 1.5, o.y + s * 0.95, o.x + s * 1.5, o.y + s * 0.8, s * 0.22, '#5f4127');
    ellipse(ctx, o.x, o.y, s * 0.78, s * 0.95, o.c);
    ellipse(ctx, o.x, o.y + s * 0.34, s * 0.48, s * 0.55, '#e8dcc8');
    tri(ctx, o.x - s * 0.62, o.y - s * 0.68, o.x - s * 0.42, o.y - s * 1.15, o.x - s * 0.14, o.y - s * 0.78, o.c);
    tri(ctx, o.x + s * 0.62, o.y - s * 0.68, o.x + s * 0.42, o.y - s * 1.15, o.x + s * 0.14, o.y - s * 0.78, o.c);
    const blink = Math.sin(t * 0.9 + o.id) > 0.97 ? 0.12 : 1;
    circle(ctx, o.x - s * 0.3, o.y - s * 0.34, s * 0.27, '#ffffff');
    circle(ctx, o.x + s * 0.3, o.y - s * 0.34, s * 0.27, '#ffffff');
    ellipse(ctx, o.x - s * 0.3, o.y - s * 0.34, s * 0.13, s * 0.13 * blink, '#14213d');
    ellipse(ctx, o.x + s * 0.3, o.y - s * 0.34, s * 0.13, s * 0.13 * blink, '#14213d');
    tri(ctx, o.x - s * 0.12, o.y - s * 0.08, o.x + s * 0.12, o.y - s * 0.08, o.x, o.y + s * 0.12, '#fb8500');
    ellipse(ctx, o.x - s * 0.78, o.y + s * 0.18, s * 0.24, s * 0.58, 'rgba(0,0,0,0.18)', 0.35);
    ellipse(ctx, o.x + s * 0.78, o.y + s * 0.18, s * 0.24, s * 0.58, 'rgba(0,0,0,0.18)', -0.35);
  },
  fox(ctx, o, t) {
    const s = o.s;
    const wag = Math.sin(t * 3 + o.id) * 0.15;
    ctx.save();
    ctx.translate(o.x - s * 0.8, o.y + s * 0.35);
    ctx.rotate(wag);
    ellipse(ctx, -s * 0.5, 0, s * 0.72, s * 0.34, o.c, -0.45);
    ellipse(ctx, -s * 1.02, -s * 0.34, s * 0.3, s * 0.2, '#ffffff', -0.45);
    ctx.restore();
    ellipse(ctx, o.x, o.y + s * 0.32, s * 0.92, s * 0.56, o.c);
    ellipse(ctx, o.x + s * 0.3, o.y + s * 0.52, s * 0.55, s * 0.34, '#ffffff');
    circle(ctx, o.x + s * 0.85, o.y - s * 0.3, s * 0.5, o.c);
    tri(ctx, o.x + s * 0.5, o.y - s * 0.62, o.x + s * 0.56, o.y - s * 1.12, o.x + s * 0.86, o.y - s * 0.7, o.c);
    tri(ctx, o.x + s * 0.92, o.y - s * 0.72, o.x + s * 1.18, o.y - s * 1.08, o.x + s * 1.24, o.y - s * 0.56, o.c);
    tri(ctx, o.x + s * 1.05, o.y - s * 0.42, o.x + s * 1.62, o.y - s * 0.12, o.x + s * 1.02, o.y + s * 0.02, '#ffffff');
    circle(ctx, o.x + s * 1.56, o.y - s * 0.14, s * 0.1, '#14213d');
    circle(ctx, o.x + s * 0.92, o.y - s * 0.42, s * 0.07, '#14213d');
    for (const lx of [-0.55, 0.55]) {
      line(ctx, o.x + lx * s, o.y + s * 0.72, o.x + lx * s, o.y + s * 1.12, s * 0.2, o.c);
      ellipse(ctx, o.x + lx * s + s * 0.08, o.y + s * 1.14, s * 0.17, s * 0.09, '#343a40');
    }
  },
  mushroom(ctx, o) {
    rr(ctx, o.x - o.s * 0.32, o.y - o.s * 0.05, o.s * 0.64, o.s * 0.85, 10, '#f1faee');
    ctx.fillStyle = o.c;
    ctx.beginPath();
    ctx.arc(o.x, o.y, o.s, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    circle(ctx, o.x - o.s * 0.42, o.y - o.s * 0.42, o.s * 0.16, '#ffffff');
    circle(ctx, o.x + o.s * 0.3, o.y - o.s * 0.62, o.s * 0.13, '#ffffff');
    circle(ctx, o.x + o.s * 0.58, o.y - o.s * 0.22, o.s * 0.11, '#ffffff');
  },
  // --- small decorations (never carry a difference) ---
  tuft(ctx, o) {
    for (let i = -1; i <= 1; i += 1) {
      line(ctx, o.x + i * o.s * 0.4, o.y + o.s, o.x + i * o.s * 0.75, o.y - o.s * 0.7, 3.5, o.c);
    }
  },
  sparkle(ctx, o, t) {
    const twinkle = 0.55 + Math.abs(Math.sin(t * 2.2 + o.id * 1.3)) * 0.45;
    ctx.globalAlpha = twinkle;
    tri(ctx, o.x, o.y - o.s * 1.6, o.x + o.s * 0.42, o.y, o.x, o.y + o.s * 1.6, o.c);
    tri(ctx, o.x, o.y - o.s * 1.6, o.x - o.s * 0.42, o.y, o.x, o.y + o.s * 1.6, o.c);
    tri(ctx, o.x - o.s * 1.6, o.y, o.x, o.y - o.s * 0.42, o.x + o.s * 1.6, o.y, o.c);
    tri(ctx, o.x - o.s * 1.6, o.y, o.x, o.y + o.s * 0.42, o.x + o.s * 1.6, o.y, o.c);
    ctx.globalAlpha = 1;
  },
  wave(ctx, o, t) {
    const drift = Math.sin(t * 1.5 + o.id) * 3;
    ctx.strokeStyle = o.c;
    ctx.globalAlpha = 0.75;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(o.x + drift - o.s * 0.5, o.y, o.s * 0.5, Math.PI * 1.05, Math.PI * 1.95);
    ctx.arc(o.x + drift + o.s * 0.5, o.y, o.s * 0.5, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    ctx.globalAlpha = 1;
  },
  tile(ctx, o) {
    rr(ctx, o.x - o.s, o.y - o.s * 0.6, o.s * 2, o.s * 1.2, 4, 'rgba(255,255,255,0.4)');
  },
  dash(ctx, o) {
    rr(ctx, o.x - o.s * 1.6, o.y - 4, o.s * 3.2, 8, 4, 'rgba(255,255,255,0.85)');
  },
};

/**
 * Draw one object. On the right panel its difference is applied first:
 * missing objects vanish, added objects appear only there, and colour,
 * size, flip, shift and detail changes alter the copy that is drawn.
 */
export function drawObject(ctx, object, side, t) {
  const mut = object.mut;
  if (mut && side === 'left' && mut.type === 'added') return;
  if (mut && side === 'right' && mut.type === 'missing') return;
  const view = { ...object };
  if (mut && side === 'right') {
    if (mut.c) view.c = mut.c;
    if (mut.s) view.s = mut.s;
    if (mut.flip !== undefined) view.flip = mut.flip;
    if (mut.v !== undefined) view.v = mut.v;
    if (mut.dx) view.x += mut.dx;
    if (mut.dy) view.y += mut.dy;
  }
  const draw = DRAW[view.kind];
  if (!draw) return;
  if (view.flip) {
    ctx.save();
    ctx.translate(view.x * 2, 0);
    ctx.scale(-1, 1);
    draw(ctx, view, t);
    ctx.restore();
  } else {
    draw(ctx, view, t);
  }
}

/** Draw a whole panel's picture (background + objects back to front). */
export function drawScene(ctx, level, side, t) {
  drawBackground(ctx, level.theme);
  const ordered = level.objects.slice().sort((a, b) => a.layer - b.layer || a.y - b.y);
  for (const object of ordered) drawObject(ctx, object, side, t);
}
