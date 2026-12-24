// A small toy-box simulation, seen from the front. Metres and seconds, y points up.
// The world asks its law four questions (see src/laws/ordinary.js) and does the rest itself.
// Same input always gives the same result.

export const STEP = 1 / 120;
export const ROOM = { width: 4, height: 5 };

const GRAVITY = 9.8;
const TOP_SPEED = 14;
const REST_SPEED = 0.3;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/** How strongly air slows something down: a feather a lot, an anvil hardly at all. */
export const airDrag = (weight) => 0.03 + 6.5 * (1 - weight) ** 3;
const massOf = (weight) => 0.02 + weight ** 2;

/**
 * bodies: [{ id, toy, x, y, ...overrides }]   toys: the catalogue in src/toys/catalog.js
 */
export function createWorld({ bodies, toys, law }) {
  const world = {
    law, time: 0, eyesClosed: false, events: [],
    bodies: bodies.map((b) => ({
      vx: 0, vy: 0, angle: 0, spin: 0, held: null, hung: false, landings: 0, peak: b.y, touchedCeilingAt: null, landedAt: null,
      ...toys[b.toy], ...b, startY: b.y, jolt: 0,
    })),
    byId: (id) => world.bodies.find((b) => b.id === id),
  };
  return world;
}

/** Take the queued events, leaving the queue empty. */
export const drainEvents = (world) => world.events.splice(0);

export function grab(world, id) {
  const b = world.byId(id);
  b.held = { x: b.x, y: b.y };
  b.landings = 0;
  b.landedAt = null;
}

export function drag(world, id, x, y) {
  const b = world.byId(id), half = ROOM.width / 2;
  b.held = { x: clamp(x, -half + b.r, half - b.r), y: clamp(y, b.foot, ROOM.height - b.r) };
}

export function letGo(world, id) {
  const b = world.byId(id);
  b.held = null;
  b.hung = false;
  b.peak = b.startY = b.y;
  world.events.push({ type: 'release', id });
}

function land(b, world) {
  const impact = -b.vy, up = world.law.bounce(b, impact);
  b.y = b.foot;
  b.vy = up < REST_SPEED ? 0 : Math.min(TOP_SPEED, up);
  if (impact < REST_SPEED) return;
  b.landings += 1;
  b.landedAt ??= world.time;
  b.peak = b.y;
  world.events.push({ type: 'land', id: b.id, x: b.x, y: 0, speed: impact, weight: world.law.weight(b), bounced: b.vy > 1 });
}

function moveFree(b, dt, world) {
  const drag = airDrag(world.law.weight(b)), half = ROOM.width / 2;
  const flutter = b.y > b.foot + 0.02 ? Math.min(1, drag / 3) : 0;
  b.clock = (b.clock ?? 0) + dt;
  b.vy -= GRAVITY * dt;
  b.vx += Math.cos(b.clock * 3.2) * flutter * 5 * dt; // light things sway on their way down
  const slow = Math.exp(-drag * dt);
  b.vx *= slow;
  b.vy *= slow;
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  b.peak = Math.max(b.peak, b.y);

  if (b.y <= b.foot && b.vy < 0) land(b, world);
  if (b.y > ROOM.height - b.r) {
    b.y = ROOM.height - b.r;
    if (b.vy > REST_SPEED) { b.touchedCeilingAt ??= world.time; world.events.push({ type: 'ceiling', id: b.id, x: b.x, y: ROOM.height, speed: b.vy, weight: world.law.weight(b) }); }
    b.vy = -Math.abs(b.vy) * 0.5;
  }
  if (Math.abs(b.x) > half - b.r) { b.x = Math.sign(b.x) * (half - b.r); b.vx *= -0.6; }

  const grounded = b.y <= b.foot + 0.001;
  if (grounded) b.vx *= Math.exp(-(b.rolls ? 0.5 : 6) * dt);
  if (b.rolls) {
    if (grounded) b.spin = -b.vx / b.r;
    b.angle += b.spin * dt;
  } else {
    const lean = grounded ? 0 : flutter * Math.sin(b.clock * 3.2) * 0.5 - b.vx * 0.06;
    b.angle += (lean - b.angle) * Math.min(1, dt * 12);
  }
}

function collide(a, b, world) {
  const dx = b.x - a.x, dy = b.y - a.y, gap = Math.hypot(dx, dy) || 0.001, overlap = a.r + b.r - gap;
  if (overlap <= 0) return;
  const nx = dx / gap, ny = dy / gap;
  const push = (o) => (o.held || o.hung ? 0 : 1 / massOf(world.law.weight(o)));
  const ia = push(a), ib = push(b), total = ia + ib;
  if (!total) return;
  a.x -= (nx * overlap * ia) / total; a.y = Math.max(a.foot, a.y - (ny * overlap * ia) / total);
  b.x += (nx * overlap * ib) / total; b.y = Math.max(b.foot, b.y + (ny * overlap * ib) / total);
  const closing = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
  if (closing >= 0) return;
  const hit = (-1.45 * closing) / total;
  a.vx -= hit * ia * nx; a.vy -= hit * ia * ny;
  b.vx += hit * ib * nx; b.vy += hit * ib * ny;
  a.jolt = Math.max(a.jolt, hit * ia);
  b.jolt = Math.max(b.jolt, hit * ib);
  for (const o of [a, b]) {
    const speed = Math.hypot(o.vx, o.vy);
    if (speed > TOP_SPEED) { o.vx *= TOP_SPEED / speed; o.vy *= TOP_SPEED / speed; }
  }
  if (closing < -0.8) world.events.push({ type: 'knock', id: a.id, other: b.id, x: a.x + nx * a.r, y: a.y + ny * a.r, speed: -closing, weight: 0.5 });
}

export function stepWorld(world, dt = STEP) {
  const running = new Set();
  for (const b of world.bodies) {
    if (b.held) { // your hand is stronger than any law
      const follow = 1 - Math.exp(-dt * 22), x = b.x, y = b.y;
      b.x += (b.held.x - b.x) * follow;
      b.y += (b.held.y - b.y) * follow;
      b.vx = clamp((b.x - x) / dt, -7, 7);
      b.vy = clamp((b.y - y) / dt, -7, 7);
      b.angle *= Math.exp(-dt * 8);
      running.add(b);
      continue;
    }
    if (b.hung) { running.add(b); continue; }
    const local = dt * world.law.time(b, world);
    if (local > 0) { moveFree(b, local, world); running.add(b); }
  }
  world.bodies.forEach((a, i) => {
    for (const b of world.bodies.slice(i + 1)) if (running.has(a) && running.has(b)) collide(a, b, world);
  });
  world.time += dt;
}
