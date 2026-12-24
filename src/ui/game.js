// The flow of one day: explore the room, predict three scenes, read the patch note.
import { boundsOf } from '../engine/kinds.js';
import { createScene, createWorld, drainEvents, release, solveScene, startScene, stepScene, stepWorld, STEP } from '../engine/world.js';
import { LAWS } from '../laws/index.js';
import { BODIES, EXPERIMENTS, FURNITURE, ROOM } from '../rooms/toy-room.js';
import { UNIVERSES } from '../universes/index.js';
import { createRenderer } from '../view/renderer.js';
import { play, wakeSound } from '../view/sound.js';
import { formatTime, sameChoices, shareText } from './score.js';

const $ = (id) => document.getElementById(id);
const universe = UNIVERSES.at(-1);
const law = LAWS[universe.law];
const canvas = $('room');
const renderer = createRenderer(canvas);

let state;

function start() {
  state = {
    phase: 'explore', // explore | ask | run | verdict | end
    world: createWorld({ bodies: BODIES, law, observer: { x: 262, y: 100, r: 58 } }),
    target: { x: 262, y: 100 },
    used: [], results: [], picked: [], round: 0, startedAt: null, seconds: 0,
    step: 'tap', // guided opening: tap, look, then free
  };
  renderer.clearWords();
  $('end').hidden = true;
  say(...universe.opening.tap);
  drawControls();
}

function say(main, detail = '') {
  $('say').replaceChildren(main + ' ');
  if (detail) $('say').append(Object.assign(document.createElement('span'), { textContent: detail }));
}

function drawControls() {
  const left = EXPERIMENTS.length - state.used.length;
  const guided = state.phase === 'explore' && state.step !== 'free';
  $('actions').classList.toggle('waiting', guided); // keeps its space, so the room does not jump
  $('tries').hidden = state.phase !== 'explore' || guided;
  $('tries').setAttribute('aria-label', `${left} experiments left`);
  $('tries').innerHTML = EXPERIMENTS.map((_, i) => `<i${i >= left ? ' class="used"' : ''}></i>`).join('');
  $('blink').hidden = state.phase !== 'explore';
  const last = state.round === universe.predictions.length - 1;
  $('go').textContent = {
    explore: 'I know the rule', ask: 'Let it happen', run: 'Watching…',
    verdict: last ? 'Read the patch notes' : 'Next prediction',
  }[state.phase] ?? '';
  $('go').disabled = state.phase === 'run' || (state.phase === 'explore' && state.used.length < 2);
}

const scene = () => universe.predictions[state.round];

function ask() {
  state.phase = 'ask';
  state.picked = [];
  state.world = createScene(scene(), law);
  renderer.clearWords();
  say(scene().prompt, scene().question);
  drawControls();
}

function finishScene() {
  const answer = solveScene(scene(), law);
  const right = sameChoices(state.picked, answer);
  state.answer = answer;
  state.results.push(right);
  state.phase = 'verdict';
  play(right ? 'right' : 'wrong');
  say(right ? 'Exactly right.' : 'Reality disagrees.', right ? 'You are getting the hang of this universe.' : 'The red crosses show what you missed or got wrong.');
  drawControls();
}

function reveal() {
  state.phase = 'end';
  const { title, notes, realWorld } = universe.reveal;
  const score = state.results.filter(Boolean).length;
  $('version').textContent = `Universe update ${universe.number}`;
  $('law').textContent = title;
  $('notes').replaceChildren(...notes.map((n) => Object.assign(document.createElement('li'), { textContent: n })));
  $('result').textContent = `You predicted ${score} of ${state.results.length} after ${state.used.length} ${state.used.length === 1 ? 'experiment' : 'experiments'}, in ${formatTime(state.seconds)}.`;
  $('score').textContent = shareText({
    number: universe.number, used: state.used.length, total: EXPERIMENTS.length, results: state.results, seconds: state.seconds,
  });
  $('real').textContent = realWorld;
  $('share').textContent = 'Copy my score';
  $('end').hidden = false;
  $('end').scrollTop = 0;
  $('law').focus();
}

function next() {
  wakeSound();
  if (state.phase === 'explore') {
    // The clock measures how long it took to feel sure, not how long the predictions take.
    state.seconds = (performance.now() - state.startedAt) / 1000;
    ask();
  } else if (state.phase === 'ask') {
    state.phase = 'run';
    startScene(state.world, scene());
    say('The eye is watching…');
    drawControls();
  } else if (state.phase === 'verdict') {
    if (++state.round < universe.predictions.length) ask();
    else reveal();
  }
}

// ---- Touching the room ----

function nearest(ids, point, reach) {
  let best = null, distance = reach;
  for (const id of ids) {
    const b = boundsOf(state.world.byId(id)), d = Math.hypot(b.x - point.x, b.y - point.y);
    if (d < distance) { best = id; distance = d; }
  }
  return best;
}

function tap(point) {
  if (state.phase === 'explore') {
    // Any domino stands for the whole row.
    const row = state.world.bodies.filter((b) => b.kind === 'domino').map((b) => b.id);
    const hit = nearest([...EXPERIMENTS.map((e) => e.id), ...row], point, 44);
    const experiment = EXPERIMENTS.find((e) => e.id === (row.includes(hit) ? row[0] : hit));
    if (!experiment || state.used.includes(experiment.id)) return;
    if (state.step === 'look' || (state.step === 'tap' && experiment.id !== universe.opening.toy)) return;
    // You have to look at a toy to touch it.
    release(state.world, experiment.id);
    const { x, y } = boundsOf(state.world.byId(experiment.id));
    state.target = { x, y };
    Object.assign(state.world.observer, state.target);
    state.used.push(experiment.id);
    if (state.step === 'tap') {
      state.step = 'look';
      say(...universe.opening.look);
    } else say(experiment.did, state.used.length > 2 ? universe.ready : '');
    drawControls();
  } else if (state.phase === 'ask') {
    const hit = nearest(scene().choices, point, 60);
    if (!hit) return;
    state.picked = state.picked.includes(hit) ? state.picked.filter((id) => id !== hit) : [...state.picked, hit];
  }
}

const look = (point) => {
  state.startedAt ??= performance.now();
  state.target = {
    x: Math.max(0, Math.min(ROOM.width, point.x)),
    y: Math.max(0, Math.min(ROOM.height, point.y)),
  };
};

const pointOf = (e) => {
  const box = canvas.getBoundingClientRect();
  return renderer.toRoom(e.clientX - box.left, e.clientY - box.top);
};

let down = null;
canvas.addEventListener('pointerdown', (e) => {
  wakeSound();
  canvas.setPointerCapture(e.pointerId);
  down = { x: e.clientX, y: e.clientY };
  look(pointOf(e));
});
canvas.addEventListener('pointermove', (e) => {
  if (down || e.pointerType === 'mouse') look(pointOf(e));
});
canvas.addEventListener('pointerup', (e) => {
  if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 12) tap(pointOf(e));
  down = null;
});
canvas.addEventListener('pointercancel', () => { down = null; });

const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
canvas.addEventListener('keydown', (e) => {
  wakeSound();
  if (arrows[e.key]) {
    e.preventDefault();
    look({ x: state.target.x + arrows[e.key][0] * 22, y: state.target.y + arrows[e.key][1] * 22 });
  } else if (e.key === 'Enter') tap(state.target);
  else if (e.key === ' ') { e.preventDefault(); shut(true); }
});
canvas.addEventListener('keyup', (e) => { if (e.key === ' ') shut(false); });

function shut(closed) {
  if (state.phase !== 'explore' || state.step !== 'free') return;
  state.startedAt ??= performance.now();
  state.world.observer.closed = closed;
}
const blink = $('blink');
blink.addEventListener('pointerdown', (e) => { wakeSound(); blink.setPointerCapture(e.pointerId); shut(true); });
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) blink.addEventListener(type, () => shut(false));
blink.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); wakeSound(); shut(true); } });
blink.addEventListener('keyup', () => shut(false));
blink.addEventListener('contextmenu', (e) => e.preventDefault());
addEventListener('blur', () => shut(false));

$('go').addEventListener('click', next);
$('again').addEventListener('click', start);
$('share').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText($('score').textContent);
    $('share').textContent = 'Copied';
  } catch {
    getSelection().selectAllChildren($('score'));
    $('share').textContent = 'Selected, now copy it';
  }
});

// ---- Every frame ----

function narrate(events) {
  for (const event of events) {
    play(event.type);
    renderer.say(event);
    if (state.phase !== 'explore' || !['thud', 'smash', 'ding', 'bonk'].includes(event.type)) continue;
    if (state.step === 'look') {
      state.step = 'free';
      say(...universe.opening.free);
      drawControls();
    } else {
      say(state.world.observer.closed ? universe.hints.closed : universe.hints.unseen, state.used.length > 1 ? universe.ready : '');
    }
  }
}

function sceneView() {
  const s = scene(), asking = state.phase === 'ask';
  const row = s.choices.every((id) => state.world.byId(id).kind === 'domino');
  return {
    furniture: { shelves: s.shelf ? [s.shelf] : [] },
    showGaze: !asking,
    gazeMarks: asking ? s.gaze.map((g, i) => ({ ...g, text: s.gaze.length > 1 ? `${i + 1}. ${g.note}` : 'The eye' })) : [],
    marks: state.phase === 'run' ? [] : s.choices.map((id) => {
      const on = state.picked.includes(id);
      return {
        id, on, above: row ? 290 : asking ? 62 : undefined,
        verdict: asking ? undefined : on === state.answer.includes(id),
      };
    }).filter((m) => asking || m.on || !m.verdict), // a tick on something you rightly left alone would confuse
  };
}

function exploreView() {
  const { step } = state, { toy, drag } = universe.opening;
  const offered = step === 'free' ? EXPERIMENTS : step === 'tap' ? EXPERIMENTS.filter((e) => e.id === toy) : [];
  const labels = offered.filter((e) => !state.used.includes(e.id)).map((e) => {
    const { x, y, r } = boundsOf(state.world.byId(e.id));
    return { text: step === 'tap' ? 'Tap me' : e.label, x, y: y - r - 16 };
  });
  const pointer = step === 'tap' ? { from: boundsOf(state.world.byId(toy)) } : step === 'look' ? drag : null;
  return { furniture: FURNITURE, pointer, labels: state.world.observer.closed ? [] : labels, showGaze: true };
}

let before = performance.now(), spare = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - before) / 1000);
  before = now;
  if (state.phase !== 'end') {
    spare += dt;
    while (spare >= STEP) {
      spare -= STEP;
      if (state.phase === 'explore') {
        const eye = state.world.observer;
        eye.x += (state.target.x - eye.x) * 0.16;
        eye.y += (state.target.y - eye.y) * 0.16;
        stepWorld(state.world);
      } else if (state.phase === 'run') {
        stepScene(state.world, scene());
        if (state.world.time >= scene().duration) finishScene();
      }
    }
    narrate(drainEvents(state.world));
    renderer.draw(state.world, state.phase === 'explore' ? exploreView() : sceneView(), dt);
  }
  requestAnimationFrame(frame);
}

start();
requestAnimationFrame(frame);
