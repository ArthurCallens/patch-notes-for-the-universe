import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorld, release, solveScene, stepWorld, STEP } from '../src/engine/world.js';
import { LAWS } from '../src/laws/index.js';
import { BODIES, EXPERIMENTS } from '../src/rooms/toy-room.js';
import { UNIVERSES } from '../src/universes/index.js';
import { formatTime, sameChoices, shareText } from '../src/ui/score.js';

const run = (world, seconds) => { for (let t = 0; t < seconds; t += STEP) stepWorld(world); };
const room = (law, observer) => createWorld({ bodies: BODIES, law: LAWS[law], observer });
const away = { x: -999, y: -999 };

test('a watched ball hangs in the air, then falls once you look away', () => {
  const world = room('shy-matter', { x: 62, y: 150 });
  release(world, 'ball');
  const { y } = world.byId('ball');
  run(world, 3);
  assert.equal(world.byId('ball').y, y);
  Object.assign(world.observer, away);
  run(world, 3);
  assert.ok(world.byId('ball').done);
});

test('looking back catches a ball mid-fall and it keeps its speed', () => {
  const world = room('shy-matter', away);
  release(world, 'ball');
  run(world, 0.4);
  const { y, vy } = world.byId('ball');
  Object.assign(world.observer, { x: 62, y });
  run(world, 1);
  assert.equal(world.byId('ball').y, y);
  assert.equal(world.byId('ball').vy, vy);
  assert.ok(vy > 100);
});

test('ordinary matter does not care who is looking', () => {
  const world = room('ordinary', { x: 62, y: 300, r: 999 });
  release(world, 'ball');
  run(world, 3);
  assert.ok(world.byId('ball').done);
});

test('with eyes closed every experiment runs to its end', () => {
  const world = room('shy-matter', { closed: true });
  for (const { id } of EXPERIMENTS) assert.ok(release(world, id), id);
  run(world, 6);
  for (const { id } of EXPERIMENTS) assert.ok(world.byId(id).done, id);
  assert.ok(world.byId('domino-6').done);
  assert.equal(world.bodies.filter((b) => b.kind === 'shard').length, 9);
});

test('an experiment can be used only once', () => {
  const world = room('shy-matter', away);
  assert.equal(release(world, 'vase'), true);
  assert.equal(release(world, 'vase'), false);
  assert.equal(release(world, 'clock'), false);
});

test('shy matter answers are the ones a careful player would give', () => {
  const answers = UNIVERSES[0].predictions.map((p) => solveScene(p, LAWS['shy-matter']));
  assert.deepEqual(answers, [['blue'], ['red', 'blue'], ['d1', 'd2', 'd3']]);
});

for (const universe of UNIVERSES) {
  test(`universe ${universe.number}: every prediction separates its law from ordinary physics`, () => {
    for (const p of universe.predictions) {
      const strange = solveScene(p, LAWS[universe.law]);
      assert.ok(!sameChoices(strange, solveScene(p, LAWS.ordinary)), p.prompt);
    }
  });
}

test('score text has no spoilers', () => {
  assert.equal(formatTime(75), '1:15');
  const text = shareText({ number: 1, used: 2, total: 5, results: [true, false, true], seconds: 48 });
  assert.match(text, /🟨🟨⬜⬜⬜/);
  assert.match(text, /🟩🟥🟩/);
  assert.doesNotMatch(text, /shy|look/i);
});
