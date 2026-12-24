import { KINDS, boundsOf } from './kinds.js';
import { createObserver, gazeAt, sees } from './observer.js';

export const STEP = 1 / 120;

/** A room full of bodies governed by one law. Same input always gives the same result. */
export function createWorld({ bodies, law, observer }) {
  const world = {
    law,
    observer: createObserver(observer),
    bodies: structuredClone(bodies),
    time: 0,
    events: [],
    byId: (id) => world.bodies.find((b) => b.id === id),
    emit: (type, b) => {
      const { x, y } = boundsOf(b);
      world.events.push({ type, id: b.id, x, y, seen: sees(world.observer, boundsOf(b)) });
    },
  };
  refreshSeen(world);
  return world;
}

const refreshSeen = (world) => {
  for (const b of world.bodies) b.seen = sees(world.observer, boundsOf(b));
};

export function stepWorld(world, dt = STEP) {
  refreshSeen(world);
  // Copy: a smashing vase adds shards while we loop.
  for (const b of [...world.bodies]) {
    const local = dt * world.law.localTime(b, world);
    if (local > 0) KINDS[b.kind].step(b, local, world);
  }
  world.time += dt;
}

export function release(world, id) {
  const b = world.byId(id);
  if (!b || b.released || !KINDS[b.kind].release) return false;
  KINDS[b.kind].release(b);
  return true;
}

/** Take this step's events, leaving the queue empty. */
export const drainEvents = (world) => world.events.splice(0);

/** Set up a prediction scene: everything named in `release` is let go at time zero. */
export function createScene(scene, law) {
  const world = createWorld({ bodies: scene.bodies, law, observer: { ...scene.gaze[0], r: scene.gazeRadius } });
  return world;
}

export function startScene(world, scene) {
  for (const id of scene.release) release(world, id);
}

export function stepScene(world, scene) {
  const { x, y } = gazeAt(scene.gaze, world.time);
  Object.assign(world.observer, { x, y });
  stepWorld(world);
}

/** Run a scene to the end and report which choices "happened". The law decides, never the author. */
export function solveScene(scene, law) {
  const world = createScene(scene, law);
  startScene(world, scene);
  while (world.time < scene.duration) stepScene(world, scene);
  return scene.choices.filter((id) => world.byId(id).done);
}
