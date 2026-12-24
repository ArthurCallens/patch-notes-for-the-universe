// A prediction: a short scene that plays by itself, and one question about it.
// The answer is measured from the simulation. Nobody writes it down.
import { createWorld, letGo, stepWorld } from './world.js';

const nearest = (marks, y) => marks.reduce((a, b) => (Math.abs(b.y - y) < Math.abs(a.y - y) ? b : a)).id;
const smallest = (ids, value) => {
  const ranked = ids.map((id) => [value(id), id]).filter(([v]) => v !== null).sort((a, b) => a[0] - b[0]);
  return ranked[0]?.[1] ?? null;
};

const MEASURES = {
  landsFirst: (scene, world) => smallest(scene.choices, (id) => world.byId(id).landedAt),
  landsLast: (scene, world) => smallest(scene.choices, (id) => { const t = world.byId(id).landedAt; return t === null ? null : -t; }),
  // Whose speed did the crash change most?
  knocked: (scene, world) => smallest(scene.choices, (id) => -world.byId(id).jolt),
  ceilingFirst: (scene, world) => smallest(scene.choices, (id) => world.byId(id).touchedCeilingAt),
  // Which mark is closest to where it ended up?
  endsAt: (scene, world) => nearest(scene.marks, world.byId(scene.watch).y),
  // Which mark is closest to the top of its first bounce? (The scene must end before the second.)
  bouncesTo: (scene, world) => nearest(scene.marks, world.byId(scene.watch).peak),
};

export function createScene(scene, { toys, law }) {
  const world = createWorld({ bodies: scene.bodies, toys, law });
  for (const b of world.bodies) b.hung = !b.vx && b.y > b.foot + 0.01; // hang it up, unless it rolls or stands
  return world;
}

/** Let everything go. */
export function startScene(world) {
  for (const b of world.bodies) if (b.hung) letGo(world, b.id);
}

export function stepScene(world, scene) {
  world.eyesClosed = (scene.blinks ?? []).some(([from, to]) => world.time >= from && world.time < to);
  stepWorld(world);
}

export function solveScene(scene, options) {
  const world = createScene(scene, options);
  startScene(world);
  while (world.time < scene.duration) stepScene(world, scene);
  return MEASURES[scene.measure](scene, world);
}

