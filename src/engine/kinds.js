// How each kind of body moves under ordinary physics. Kinds know nothing about laws:
// a law changes the time a body is given, and the kind spends that time.
//
// Each kind has:
//   release(body)            what your hand does to it (one experiment)
//   step(body, dt, world)    ordinary motion for dt seconds
//   bounds(body)             circle used for looking and tapping
// `body.done` becomes true once the interesting thing has happened.

const GRAVITY = 900;
const CONTACT = 0.62; // angle at which a domino touches its neighbour
const circle = (b) => ({ x: b.x, y: b.y, r: b.r });

function shatter(b, world) {
  b.broken = true;
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (1.08 + 0.84 * (i / 8));
    const speed = 190 + 45 * ((i * 7) % 5);
    world.bodies.push({
      id: `${b.id}-shard-${i}`, kind: 'shard', x: b.x + (i - 4) * 4, y: b.y, r: 6,
      vx: Math.cos(a) * speed, vy: Math.sin(a) * speed * 1.5, rot: i, floor: b.floor + 8, shape: i % 3,
    });
  }
}

const drop = {
  bounds: circle,
  release(b) {
    b.released = true;
    b.y += b.nudge ?? 0;
    b.rot = b.nudge ? 0.22 : 0;
  },
  step(b, dt, world) {
    if (!b.released || b.resting || b.broken) return;
    b.vy = (b.vy ?? 0) + GRAVITY * dt;
    b.y += b.vy * dt;
    b.rot += (b.spin ?? 0.6) * dt;
    if (b.y < b.floor - b.r) return;
    b.y = b.floor - b.r;
    if (!b.done) world.emit(b.fragile ? 'smash' : 'thud', b);
    b.done = true;
    if (b.fragile) return shatter(b, world);
    b.vy *= -(b.bounce ?? 0.45);
    if (Math.abs(b.vy) < 45) { b.vy = 0; b.resting = true; }
  },
};

const shard = {
  bounds: circle,
  step(b, dt) {
    if (b.resting) return;
    b.vy += GRAVITY * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.rot += 6 * dt;
    if (b.y > b.floor - 4) { b.y = b.floor - 4; b.resting = true; }
  },
};

const floater = {
  bounds: circle,
  release(b) { b.released = true; },
  step(b, dt, world) {
    b.phase = (b.phase ?? 0) + dt * 1.8;
    if (!b.released || b.done) return;
    b.vy = Math.max(-190, (b.vy ?? 0) - 160 * dt);
    b.y += b.vy * dt;
    if (b.y <= b.ceiling + b.r) { b.y = b.ceiling + b.r; b.done = true; world.emit('bonk', b); }
  },
};

const roller = {
  bounds: circle,
  release(b) { b.released = true; },
  step(b, dt, world) {
    if (!b.released || b.done) return;
    const dx = b.to.x - b.from.x, dy = b.to.y - b.from.y, length = Math.hypot(dx, dy);
    b.v = (b.v ?? 0) + GRAVITY * 0.35 * (dy / length) * dt;
    b.s = Math.min(length, (b.s ?? 0) + b.v * dt);
    b.x = b.from.x + (dx * b.s) / length;
    b.y = b.from.y + (dy * b.s) / length;
    if (b.s >= length) { b.done = true; world.emit('ding', b); }
  },
};

const domino = {
  bounds: (b) => ({
    x: b.x + (Math.sin(b.angle ?? 0) * b.h) / 2,
    y: b.y - (Math.cos(b.angle ?? 0) * b.h) / 2,
    r: b.r,
  }),
  release(b) { b.released = true; b.angle = 0.14; },
  step(b, dt, world) {
    if (!b.released) return;
    const next = world.byId(b.next);
    // A leaning domino rests on its neighbour, so it can only go as far as that one allows.
    const limit = next ? CONTACT + (next.angle ?? 0) * 0.35 : Math.PI / 2;
    if (b.angle >= limit) return;
    b.v = (b.v ?? 0.6) + 14 * Math.sin(b.angle) * dt;
    b.angle = Math.min(limit, b.angle + b.v * dt);
    if (b.angle >= CONTACT && !b.done) {
      b.done = true;
      world.emit('clack', b);
      if (next && !next.released) { next.released = true; next.angle = 0.02; }
    }
  },
};

const pendulum = {
  bounds: circle,
  step(b, dt, world) {
    const before = Math.sign(Math.cos(b.phase ?? 0));
    b.phase = (b.phase ?? 0) + dt * 3.4;
    if (Math.sign(Math.cos(b.phase)) !== before) world.emit('tick', b);
  },
};

const walker = {
  bounds: circle,
  step(b, dt) {
    b.dir ??= 1;
    b.x += b.dir * b.speed * dt;
    b.phase = (b.phase ?? 0) + dt * 12;
    if (b.x > b.max) { b.x = b.max; b.dir = -1; }
    if (b.x < b.min) { b.x = b.min; b.dir = 1; }
  },
};

export const KINDS = { drop, shard, floater, roller, domino, pendulum, walker };
export const boundsOf = (b) => KINDS[b.kind].bounds(b);
