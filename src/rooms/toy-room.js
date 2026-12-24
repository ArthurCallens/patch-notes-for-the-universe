// The room the player explores. It holds no hint of any law, so every universe can reuse it.
// Units: the room is 400 wide and 540 high.

export const ROOM = { width: 400, height: 540, floor: 505, ceiling: 14 };

export const FURNITURE = {
  shelves: [{ x: 18, y: 150, w: 172 }, { x: 18, y: 385, w: 190 }],
  ramp: { from: { x: 384, y: 226 }, to: { x: 226, y: 296 } },
};

const dominoes = Array.from({ length: 6 }, (_, i) => ({
  id: `domino-${i + 1}`, kind: 'domino', x: 42 + i * 24, y: 385, h: 42, w: 9, r: 14,
  next: i < 5 ? `domino-${i + 2}` : null,
}));

export const BODIES = [
  { id: 'clock', kind: 'pendulum', look: 'clock', x: 262, y: 84, r: 34 },
  ...dominoes,
  { id: 'duck', kind: 'roller', look: 'duck', x: 368, y: 211, r: 19, from: { x: 368, y: 211 }, to: { x: 246, y: 265 } },
  { id: 'mouse', kind: 'walker', look: 'mouse', x: 215, y: 494, r: 15, speed: 46, min: 200, max: 300 },
  { id: 'balloon', kind: 'floater', look: 'balloon', x: 346, y: 392, r: 27, ceiling: ROOM.ceiling, knot: { x: 346, y: 490 } },
  { id: 'ball', kind: 'drop', look: 'ball', x: 62, y: 128, r: 21, nudge: 40, floor: ROOM.floor, spin: 1.5 },
  { id: 'vase', kind: 'drop', look: 'vase', x: 144, y: 122, r: 27, nudge: 48, floor: ROOM.floor, fragile: true },
];

// One experiment per toy: five in total.
export const EXPERIMENTS = [
  { id: 'ball', label: 'Push', did: 'You pushed the ball off the shelf.' },
  { id: 'vase', label: 'Push', did: 'You pushed the vase off the shelf. Brave.' },
  { id: 'domino-1', label: 'Tip', did: 'You tipped the first domino.' },
  { id: 'duck', label: 'Let go', did: 'You let go of the duck at the top of the slide.' },
  { id: 'balloon', label: 'Cut', did: 'You cut the balloon string.' },
];
