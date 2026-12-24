import test from 'node:test';
import assert from 'node:assert/strict';
import { createScene, solveScene, startScene, stepScene } from '../src/engine/scene.js';
import { createWorld, drag, drainEvents, grab, letGo, ROOM, STEP, stepWorld } from '../src/engine/world.js';
import { LAWS } from '../src/laws/index.js';
import { TOYS } from '../src/toys/catalog.js';
import { shareText } from '../src/ui/score.js';
import { UNIVERSES } from '../src/universes/index.js';

const run = (world, seconds) => { for (let t = 0; t < seconds; t += STEP) stepWorld(world); };
const solve = (scene, law) => solveScene(scene, { toys: TOYS, law: LAWS[law] });

/** Lift one toy to a height, let go, and give back the world. */
function dropped(law, toy, height = 3.5) {
  const world = createWorld({ bodies: [{ id: toy, toy, x: 0, y: TOYS[toy].foot }], toys: TOYS, law: LAWS[law] });
  grab(world, toy);
  drag(world, toy, 0, height);
  run(world, 1);
  letGo(world, toy);
  world.time = 0;
  return world;
}
function fallTime(law, toy) {
  const world = dropped(law, toy);
  run(world, 6);
  return world.byId(toy).landedAt;
}

test('ordinary: an anvil falls much faster than a feather', () => {
  assert.ok(fallTime('ordinary', 'anvil') < 1);
  assert.ok(fallTime('ordinary', 'feather') > 1.8);
});

test('swapped weight: the feather crashes and the anvil floats', () => {
  assert.ok(fallTime('swapped-weight', 'feather') < 1);
  assert.ok(fallTime('swapped-weight', 'anvil') > 1.8);
});

test('extra bounce: even a brick bounces higher every time, and never escapes', () => {
  const world = dropped('extra-bounce', 'brick', 1);
  const peaks = [];
  while (peaks.length < 3) {
    const { peak, landings } = world.byId('brick');
    stepWorld(world);
    if (world.byId('brick').landings > landings) peaks.push(peak);
  }
  assert.ok(peaks[0] < peaks[1] && peaks[1] < peaks[2], peaks.join());
  run(world, 30);
  assert.ok(world.byId('brick').y <= ROOM.height && world.byId('brick').y >= 0);
});

test('shy matter: hangs while you look, falls while you do not, and freezes again', () => {
  const world = dropped('shy-matter', 'bowling');
  const start = world.byId('bowling').y;
  run(world, 2);
  assert.equal(world.byId('bowling').y, start);
  world.eyesClosed = true;
  run(world, 0.3);
  world.eyesClosed = false;
  const middle = world.byId('bowling').y;
  assert.ok(middle < start && middle > 1);
  run(world, 2);
  assert.equal(world.byId('bowling').y, middle);
});

test('toys left alone stay put, under every law', () => {
  for (const universe of UNIVERSES) {
    const world = createWorld({ bodies: universe.bodies, toys: TOYS, law: LAWS[universe.law] });
    world.eyesClosed = true;
    run(world, 3);
    for (const b of universe.bodies) assert.ok(Math.abs(world.byId(b.id).x - b.x) < 0.05, `${universe.law}: ${b.id}`);
    assert.equal(drainEvents(world).length, 0, universe.law);
  }
});

test('the answers are the ones a careful player would give', () => {
  assert.deepEqual(UNIVERSES.map((u) => u.predictions.map((p) => solve(p, u.law))), [
    ['feather', 'bowling', 'bowling'],
    ['higher', 'higher', 'high'],
    ['start', 'upper', 'lower'],
  ]);
});

for (const universe of UNIVERSES) {
  test(`universe ${universe.number}: common sense alone never scores`, () => {
    for (const p of universe.predictions) assert.notEqual(solve(p, universe.law), solve(p, 'ordinary'), p.say);
  });
}

test('playing a scene gives the same end as solving it', () => {
  const scene = UNIVERSES[2].predictions[1];
  const world = createScene(scene, { toys: TOYS, law: LAWS['shy-matter'] });
  startScene(world);
  while (world.time < scene.duration) stepScene(world, scene);
  assert.equal(solve(scene, 'shy-matter'), 'upper');
  assert.ok(Math.abs(world.byId('ball').y - 3) < 0.3);
});

test('score text has no spoilers', () => {
  const text = shareText({ number: 1, drops: 1, results: [true, false, true] });
  assert.match(text, /🟩🟥🟩 after 1 experiment$/);
  assert.doesNotMatch(text, /weight|heavy|light/i);
});
