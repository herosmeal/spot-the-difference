// Scene construction for Double Take: seven hand-composed, procedurally
// drawn pictures. Each builder places a cast of named objects on a fixed
// 592x500 stage; a seeded shuffle then chooses which objects carry a
// difference in the right-hand panel, and how that difference looks.
//
// A difference is stored on its object as `mut`:
//   { type: 'color'|'missing'|'added'|'size'|'flip'|'shift'|'detail', ... }
// The left panel draws the object as built; the right panel applies `mut`.
// Because both panels render from this one list, the difference list the
// game hit-tests against can never drift from what is on screen.

import { createRng, intRange, levelSeed, pick, range, shuffled } from './rng.js';

export const STAGE = { width: 592, height: 500 };

/** Level table: name, theme builder key, difference count, seconds allowed. */
export const LEVELS = [
  { theme: 'garden', name: 'Garden Morning', tagline: 'Petals, kites and one very smug cat.', diffs: 5, seconds: 105 },
  { theme: 'harbor', name: 'Harbor at Dusk', tagline: 'Boats bobbing under a tangerine sky.', diffs: 5, seconds: 100 },
  { theme: 'kitchen', name: 'Cozy Kitchen', tagline: 'Tea is on. Something is off.', diffs: 6, seconds: 100 },
  { theme: 'city', name: 'City Corner', tagline: 'Rush hour, but make it gentle.', diffs: 6, seconds: 95 },
  { theme: 'beach', name: 'Beach Day', tagline: 'Salt air and small betrayals.', diffs: 7, seconds: 95 },
  { theme: 'space', name: 'Deep Space', tagline: 'Houston, we have a discrepancy.', diffs: 7, seconds: 90 },
  { theme: 'forest', name: 'Pine Forest Camp', tagline: 'Moonlight, embers and quiet pines.', diffs: 8, seconds: 90 },
];

let nextId = 1;

/** Sky creatures always paint in front of buildings and trees. */
const SKY_KINDS = new Set(['bird', 'butterfly', 'balloon', 'kite']);

/** One drawable thing. `s` is its rough radius in stage pixels. */
function obj(kind, x, y, s, color, opts = {}) {
  return {
    id: nextId++,
    kind,
    x,
    y,
    s,
    c: color,
    c2: opts.c2 || null,
    v: opts.v || 0,
    flip: Boolean(opts.flip),
    layer: opts.layer ?? (SKY_KINDS.has(kind) ? 4 : 2),
    mutable: opts.mutable !== false,
    label: opts.label || kind,
    mut: null,
  };
}

/** Scatter `count` small non-mutable decorations inside a rectangle. */
function scatter(rng, list, kind, count, x0, x1, y0, y1, sMin, sMax, colors, layer = 1) {
  for (let i = 0; i < count; i += 1) {
    list.push(obj(kind, range(rng, x0, x1), range(rng, y0, y1), range(rng, sMin, sMax),
      pick(rng, colors), { mutable: false, layer, v: intRange(rng, 0, 3) }));
  }
}

function garden(rng) {
  const o = [];
  o.push(obj('sun', 496, 78, 40, '#ffb703', { label: 'the sun' }));
  o.push(obj('cloud', 118, 70, 34, '#ffffff', { label: 'a cloud' }));
  o.push(obj('cloud', 318, 52, 26, '#ffffff', { label: 'a small cloud' }));
  o.push(obj('bird', 226, 104, 17, '#4361ee', { label: 'a blue bird' }));
  o.push(obj('bird', 408, 128, 14, '#ef476f', { flip: true, label: 'a pink bird' }));
  o.push(obj('kite', 452, 168, 30, '#ff6b6b', { c2: '#ffd166', label: 'the kite' }));
  o.push(obj('house', 150, 300, 96, '#fff3e2', { c2: '#e76f51', layer: 2, label: 'the cottage' }));
  o.push(obj('tree', 420, 292, 78, '#2a9d8f', { c2: '#8a5a3b', label: 'the big tree' }));
  o.push(obj('tree', 528, 330, 52, '#43aa8b', { c2: '#8a5a3b', label: 'the small tree' }));
  o.push(obj('bush', 292, 386, 34, '#40916c', { label: 'a bush' }));
  o.push(obj('bush', 64, 404, 28, '#52b788', { label: 'a round bush' }));
  o.push(obj('bench', 330, 438, 40, '#b08968', { label: 'the bench' }));
  o.push(obj('cat', 486, 442, 30, '#f4a261', { label: 'the cat' }));
  o.push(obj('butterfly', 252, 212, 18, '#9b5de5', { c2: '#f15bb5', label: 'a butterfly' }));
  o.push(obj('butterfly', 96, 196, 15, '#00bbf9', { c2: '#fee440', label: 'a blue butterfly' }));
  const petals = ['#ef476f', '#ffd166', '#ff8fab', '#ffffff', '#c77dff'];
  for (let i = 0; i < 9; i += 1) {
    o.push(obj('flower', 44 + i * 62 + range(rng, -12, 12), 452 + range(rng, -14, 26),
      range(rng, 13, 19), petals[i % petals.length], { label: 'a flower', layer: 3 }));
  }
  scatter(rng, o, 'tuft', 26, 16, 576, 392, 488, 7, 13, ['#57a773', '#40916c', '#74c69d'], 1);
  scatter(rng, o, 'sparkle', 8, 30, 562, 30, 180, 4, 7, ['#ffffff'], 1);
  return o;
}

function harbor(rng) {
  const o = [];
  o.push(obj('sun', 104, 150, 44, '#ff8c42', { label: 'the setting sun' }));
  o.push(obj('cloud', 300, 66, 32, '#ffe5d9', { label: 'a dusk cloud' }));
  o.push(obj('cloud', 486, 104, 26, '#ffd7ba', { label: 'a pink cloud' }));
  o.push(obj('bird', 206, 88, 16, '#ffffff', { label: 'a gull' }));
  o.push(obj('bird', 386, 140, 14, '#ffffff', { flip: true, label: 'a gull' }));
  o.push(obj('lighthouse', 508, 268, 84, '#f1fa8c', { c2: '#e63946', label: 'the lighthouse' }));
  o.push(obj('boat', 150, 336, 62, '#e63946', { c2: '#ffffff', label: 'the red boat' }));
  o.push(obj('boat', 348, 372, 50, '#457b9d', { c2: '#f1faee', flip: true, label: 'the blue boat' }));
  o.push(obj('buoy', 258, 430, 22, '#ffb703', { label: 'a buoy' }));
  o.push(obj('buoy', 452, 452, 18, '#ef476f', { label: 'a pink buoy' }));
  o.push(obj('fish', 96, 446, 24, '#48cae4', { label: 'a leaping fish' }));
  o.push(obj('fish', 540, 404, 20, '#90e0ef', { flip: true, label: 'a small fish' }));
  o.push(obj('lamp', 44, 300, 40, '#ffd166', { label: 'the dock lamp' }));
  o.push(obj('crate', 84, 262, 30, '#bc8a5f', { label: 'a crate' }));
  o.push(obj('crate', 140, 276, 24, '#a47148', { label: 'a small crate' }));
  o.push(obj('flag', 300, 232, 26, '#06d6a0', { label: 'the harbour flag' }));
  scatter(rng, o, 'wave', 22, 20, 572, 316, 486, 12, 22, ['#ffffff', '#caf0f8'], 1);
  scatter(rng, o, 'sparkle', 10, 30, 562, 24, 160, 4, 7, ['#ffe5d9'], 1);
  return o;
}

function kitchen(rng) {
  const o = [];
  o.push(obj('picture', 104, 118, 52, '#a8dadc', { c2: '#e63946', label: 'the wall picture' }));
  o.push(obj('clock', 300, 104, 40, '#ffffff', { c2: '#264653', label: 'the wall clock', v: 2 }));
  o.push(obj('window', 478, 128, 62, '#caf0f8', { c2: '#ffb703', label: 'the window' }));
  o.push(obj('lamp', 196, 84, 30, '#ffd166', { v: 1, label: 'a pendant lamp' }));
  o.push(obj('lamp', 398, 84, 30, '#ffafcc', { v: 1, label: 'a pink pendant lamp' }));
  o.push(obj('shelf', 150, 238, 74, '#b08968', { label: 'the shelf', mutable: false }));
  o.push(obj('jar', 104, 204, 24, '#ef476f', { label: 'a jam jar' }));
  o.push(obj('jar', 152, 198, 28, '#ffd166', { label: 'a honey jar' }));
  o.push(obj('jar', 202, 206, 22, '#06d6a0', { label: 'a pickle jar' }));
  o.push(obj('plant', 500, 262, 36, '#40916c', { c2: '#e76f51', label: 'the potted plant' }));
  o.push(obj('kettle', 330, 344, 40, '#e63946', { label: 'the kettle' }));
  o.push(obj('mug', 430, 362, 26, '#4361ee', { label: 'a blue mug' }));
  o.push(obj('mug', 238, 366, 24, '#ff8fab', { flip: true, label: 'a pink mug' }));
  o.push(obj('bowl', 140, 368, 38, '#f4a261', { label: 'the fruit bowl' }));
  o.push(obj('cat', 516, 440, 34, '#6d6875', { label: 'the kitchen cat' }));
  o.push(obj('chair', 84, 438, 42, '#2a9d8f', { label: 'a chair' }));
  o.push(obj('chair', 300, 446, 42, '#e9c46a', { flip: true, label: 'a yellow chair' }));
  o.push(obj('cake', 408, 448, 34, '#ffafcc', { c2: '#ffffff', label: 'the cake' }));
  scatter(rng, o, 'tile', 18, 24, 568, 292, 330, 8, 12, ['#ffffff'], 0);
  return o;
}

function city(rng) {
  const o = [];
  o.push(obj('sun', 78, 72, 36, '#ffd60a', { label: 'the sun' }));
  o.push(obj('cloud', 252, 62, 30, '#ffffff', { label: 'a cloud' }));
  o.push(obj('cloud', 478, 92, 26, '#ffffff', { label: 'a small cloud' }));
  o.push(obj('building', 96, 268, 92, '#8ecae6', { v: 3, label: 'the blue tower' }));
  o.push(obj('building', 250, 238, 110, '#ffb703', { v: 4, label: 'the tall tower' }));
  o.push(obj('building', 404, 278, 84, '#fb8500', { v: 2, label: 'the orange block' }));
  o.push(obj('building', 524, 300, 66, '#90e0ef', { v: 3, label: 'the small block' }));
  o.push(obj('car', 150, 436, 54, '#e63946', { label: 'the red car' }));
  o.push(obj('car', 392, 448, 50, '#4361ee', { flip: true, label: 'the blue car' }));
  o.push(obj('traffic', 520, 404, 40, '#264653', { v: 0, label: 'the traffic light' }));
  o.push(obj('lamp', 300, 400, 42, '#ffd166', { label: 'a street lamp' }));
  o.push(obj('tree', 52, 404, 44, '#40916c', { c2: '#8a5a3b', label: 'a street tree' }));
  o.push(obj('balloon', 340, 150, 28, '#ef476f', { label: 'a balloon' }));
  o.push(obj('balloon', 448, 178, 23, '#06d6a0', { label: 'a green balloon' }));
  o.push(obj('bird', 168, 128, 15, '#264653', { label: 'a pigeon' }));
  o.push(obj('sign', 214, 382, 30, '#ffffff', { c2: '#e63946', label: 'the street sign' }));
  scatter(rng, o, 'dash', 9, 30, 562, 486, 486, 14, 14, ['#ffffff'], 1);
  return o;
}

function beach(rng) {
  const o = [];
  o.push(obj('sun', 510, 76, 42, '#ffb703', { label: 'the sun' }));
  o.push(obj('cloud', 140, 70, 32, '#ffffff', { label: 'a cloud' }));
  o.push(obj('cloud', 330, 52, 24, '#ffffff', { label: 'a small cloud' }));
  o.push(obj('bird', 240, 116, 16, '#ffffff', { label: 'a gull' }));
  o.push(obj('boat', 118, 252, 48, '#e63946', { c2: '#ffffff', label: 'the sailboat' }));
  o.push(obj('palm', 516, 300, 78, '#2a9d8f', { c2: '#8a5a3b', label: 'the palm tree' }));
  o.push(obj('umbrella', 196, 372, 66, '#ef476f', { c2: '#ffffff', label: 'the beach umbrella' }));
  o.push(obj('umbrella', 420, 396, 52, '#ffd166', { c2: '#4361ee', label: 'the striped umbrella' }));
  o.push(obj('castle', 322, 452, 44, '#e9c46a', { c2: '#e63946', label: 'the sandcastle' }));
  o.push(obj('crab', 96, 458, 30, '#e76f51', { label: 'a crab' }));
  o.push(obj('crab', 512, 462, 24, '#f4a261', { flip: true, label: 'a small crab' }));
  o.push(obj('ball', 262, 462, 26, '#4361ee', { c2: '#ffffff', label: 'the beach ball' }));
  o.push(obj('shell', 160, 482, 17, '#ffafcc', { label: 'a shell' }));
  o.push(obj('shell', 448, 482, 15, '#ffc8dd', { label: 'a pink shell' }));
  o.push(obj('starfish', 368, 404, 20, '#fb8500', { label: 'a starfish' }));
  o.push(obj('fish', 300, 292, 22, '#48cae4', { label: 'a jumping fish' }));
  scatter(rng, o, 'wave', 16, 20, 572, 238, 330, 12, 20, ['#ffffff', '#caf0f8'], 1);
  scatter(rng, o, 'sparkle', 12, 24, 568, 360, 488, 4, 7, ['#ffffff'], 1);
  return o;
}

function space(rng) {
  const o = [];
  o.push(obj('planet', 128, 132, 62, '#f4a261', { c2: '#e76f51', v: 1, label: 'the ringed planet' }));
  o.push(obj('planet', 478, 104, 44, '#90e0ef', { c2: '#4361ee', v: 0, label: 'the blue planet' }));
  o.push(obj('moon', 330, 84, 34, '#e9ecef', { label: 'the moon' }));
  o.push(obj('rocket', 300, 292, 72, '#e63946', { c2: '#ffffff', label: 'the rocket' }));
  o.push(obj('satellite', 104, 300, 44, '#adb5bd', { c2: '#4361ee', label: 'the satellite' }));
  o.push(obj('astronaut', 470, 318, 48, '#ffffff', { c2: '#e63946', label: 'the astronaut' }));
  o.push(obj('comet', 196, 190, 30, '#caf0f8', { label: 'a comet' }));
  o.push(obj('ufo', 430, 212, 46, '#06d6a0', { c2: '#ffd166', label: 'the little UFO' }));
  o.push(obj('planet', 110, 448, 40, '#c77dff', { c2: '#7b2cbf', v: 0, label: 'the purple planet' }));
  o.push(obj('planet', 516, 452, 34, '#ffd166', { c2: '#fb8500', v: 2, label: 'the golden planet' }));
  o.push(obj('star', 238, 428, 22, '#fee440', { label: 'a bright star' }));
  o.push(obj('star', 386, 452, 18, '#ffffff', { label: 'a star' }));
  o.push(obj('star', 52, 196, 16, '#fee440', { label: 'a small star' }));
  scatter(rng, o, 'sparkle', 42, 14, 578, 14, 486, 3, 7, ['#ffffff', '#caf0f8', '#fee440'], 0);
  return o;
}

function forest(rng) {
  const o = [];
  o.push(obj('moon', 502, 80, 38, '#f1faee', { label: 'the moon' }));
  o.push(obj('cloud', 150, 66, 30, '#3a506b', { label: 'a night cloud' }));
  o.push(obj('owl', 96, 196, 30, '#b08968', { label: 'the owl' }));
  o.push(obj('pine', 70, 320, 92, '#1b4332', { c2: '#5f4127', label: 'a tall pine' }));
  o.push(obj('pine', 196, 296, 76, '#2d6a4f', { c2: '#5f4127', label: 'a pine' }));
  o.push(obj('pine', 452, 300, 84, '#1b4332', { c2: '#5f4127', label: 'a tall pine' }));
  o.push(obj('pine', 544, 340, 64, '#40916c', { c2: '#5f4127', label: 'a small pine' }));
  o.push(obj('tent', 316, 400, 74, '#fb8500', { c2: '#ffb703', label: 'the tent' }));
  o.push(obj('fire', 160, 444, 40, '#ff8500', { c2: '#ffd60a', label: 'the campfire' }));
  o.push(obj('fox', 470, 452, 34, '#e76f51', { label: 'the fox' }));
  o.push(obj('mushroom', 262, 466, 24, '#e63946', { label: 'a toadstool' }));
  o.push(obj('mushroom', 392, 476, 18, '#ff8fab', { label: 'a small toadstool' }));
  o.push(obj('lamp', 84, 452, 30, '#ffd166', { v: 2, label: 'the lantern' }));
  o.push(obj('bird', 300, 120, 15, '#caf0f8', { label: 'a night bird' }));
  o.push(obj('butterfly', 398, 190, 16, '#fee440', { c2: '#fb8500', label: 'a firefly moth' }));
  scatter(rng, o, 'sparkle', 34, 14, 578, 14, 220, 3, 6, ['#ffffff', '#fee440'], 0);
  scatter(rng, o, 'tuft', 20, 16, 576, 420, 490, 7, 12, ['#2d6a4f', '#40916c'], 1);
  return o;
}

const BUILDERS = { garden, harbor, kitchen, city, beach, space, forest };

/** Alternate colours a 'color' difference can swap in, by original colour. */
const COLOR_SWAPS = {
  '#ffb703': '#4361ee', '#ffffff': '#ffd166', '#4361ee': '#ef476f', '#ef476f': '#06d6a0',
  '#ff6b6b': '#4361ee', '#2a9d8f': '#e76f51', '#43aa8b': '#9b5de5', '#40916c': '#ef476f',
  '#52b788': '#ffd166', '#b08968': '#4361ee', '#f4a261': '#6d6875', '#9b5de5': '#00bbf9',
  '#00bbf9': '#ef476f', '#ff8c42': '#4361ee', '#ffe5d9': '#90e0ef', '#ffd7ba': '#a8dadc',
  '#f1fa8c': '#ffffff', '#e63946': '#2a9d8f', '#457b9d': '#e76f51', '#48cae4': '#ef476f',
  '#90e0ef': '#ffd166', '#ffd166': '#4361ee', '#bc8a5f': '#457b9d', '#a47148': '#06d6a0',
  '#06d6a0': '#ef476f', '#a8dadc': '#ffafcc', '#caf0f8': '#ffd166', '#ffafcc': '#90e0ef',
  '#2a9d8f ': '#e76f51', '#e9c46a': '#4361ee', '#6d6875': '#f4a261', '#8ecae6': '#ffafcc',
  '#fb8500': '#4361ee', '#264653': '#e63946', '#ffd60a': '#9b5de5', '#e9ecef': '#ffd166',
  '#adb5bd': '#ffd166', '#c77dff': '#06d6a0', '#fee440': '#ef476f', '#1b4332': '#4361ee',
  '#2d6a4f': '#9b5de5', '#f1faee': '#ffd166', '#3a506b': '#90e0ef', '#ff8500': '#4361ee',
  '#ff8fab': '#06d6a0', '#e76f51': '#2a9d8f', '#ffc8dd': '#4361ee', '#fff3e2': '#a8dadc',
};

/** Which difference types make sense for each object kind. */
function allowedTypes(object) {
  const types = ['color', 'missing', 'size'];
  if (['bird', 'boat', 'car', 'cat', 'fish', 'crab', 'fox', 'mug', 'chair', 'astronaut', 'comet'].includes(object.kind)) {
    types.push('flip');
  }
  if (['building', 'house', 'clock', 'traffic', 'planet', 'window', 'picture', 'lighthouse', 'tent', 'umbrella'].includes(object.kind)) {
    types.push('detail');
  }
  if (object.s <= 52) types.push('shift');
  return types;
}

/** Human-readable description of a difference, for hints and the end screen. */
function describe(object, type) {
  const name = object.label;
  switch (type) {
    case 'color': return `${name} changed colour`;
    case 'missing': return `${name} vanished`;
    case 'added': return `${name} appeared from nowhere`;
    case 'size': return `${name} changed size`;
    case 'flip': return `${name} turned around`;
    case 'shift': return `${name} moved`;
    case 'detail': return `${name} has a different detail`;
    default: return name;
  }
}

/**
 * Build one level: the object list plus its difference list.
 * Differences are spread at least ~105 stage pixels apart where possible so
 * no two rings overlap, and types rotate for variety.
 */
export function buildLevel(levelIndex, baseSeed) {
  const meta = LEVELS[levelIndex % LEVELS.length];
  const rng = createRng(levelSeed(baseSeed, levelIndex));
  nextId = 1;
  const objects = BUILDERS[meta.theme](rng);

  const candidates = shuffled(rng, objects.filter((o) => o.mutable));
  const chosen = [];
  for (const candidate of candidates) {
    if (chosen.length >= meta.diffs) break;
    const clear = chosen.every((other) => Math.hypot(other.x - candidate.x, other.y - candidate.y) > 104);
    if (clear) chosen.push(candidate);
  }
  // Relax the spacing rule if a crowded scene could not fill the quota.
  for (const candidate of candidates) {
    if (chosen.length >= meta.diffs) break;
    if (!chosen.includes(candidate)) chosen.push(candidate);
  }

  const typeDeck = shuffled(rng, ['color', 'missing', 'size', 'detail', 'flip', 'shift', 'added', 'color']);
  const diffs = chosen.map((object, index) => {
    let type = typeDeck[index % typeDeck.length];
    const allowed = allowedTypes(object);
    if (type === 'added') {
      // An "added" difference: present only on the right. Works for anything
      // small enough not to swallow its neighbours.
      if (object.s > 56) type = 'missing';
    } else if (!allowed.includes(type)) {
      type = pick(rng, allowed);
    }
    // Favour the subtler tricks when an object supports them: a flipped
    // boat or a tower with different windows is more fun than a recolour.
    if (type !== 'added' && type !== 'missing') {
      if (allowed.includes('flip') && rng() < 0.45) type = 'flip';
      else if (allowed.includes('detail') && rng() < 0.5) type = 'detail';
    }
    const mut = { type };
    let cx = object.x;
    let cy = object.y;
    if (type === 'color') mut.c = COLOR_SWAPS[object.c] || '#ef476f';
    if (type === 'size') mut.s = object.s * (rng() < 0.5 ? 1.38 : 0.62);
    if (type === 'flip') mut.flip = !object.flip;
    if (type === 'detail') mut.v = object.v + 1;
    if (type === 'shift') {
      // Near an edge, shift inward so the object never leaves the picture.
      const direction = object.x < 90 ? 1 : object.x > STAGE.width - 90 ? -1 : (rng() < 0.5 ? -1 : 1);
      mut.dx = direction * range(rng, 30, 44);
      mut.dy = range(rng, -16, 16);
      cx += mut.dx / 2;
      cy += mut.dy / 2;
    }
    object.mut = mut;
    return {
      id: object.id,
      x: cx,
      y: cy,
      r: Math.max(40, object.s + 16),
      type,
      label: object.label,
      text: describe(object, type),
      found: false,
    };
  });

  return {
    index: levelIndex,
    theme: meta.theme,
    name: meta.name,
    tagline: meta.tagline,
    seconds: meta.seconds,
    objects,
    diffs,
  };
}
