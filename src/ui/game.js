// The flow of one universe: play with the toys, predict three scenes, read the patch note.
import { createScene, solveScene, startScene, stepScene } from '../engine/scene.js';
import { createWorld, drag, drainEvents, grab, letGo, STEP, stepWorld } from '../engine/world.js';
import { LAWS } from '../laws/index.js';
import { TOYS } from '../toys/catalog.js';
import { UNIVERSES } from '../universes/index.js';
import { play, playEvent, wakeSound } from '../view/sound.js';
import { createStage } from '../view/stage.js';
import { createHand } from './hand.js';
import { drawPicks } from './picks.js';
import { shareText } from './score.js';

const $ = (id) => document.getElementById(id);
const canvas = $('room');
const SAVE = 'patch-notes';
const saved = (() => { try { return JSON.parse(localStorage.getItem(SAVE)) ?? {}; } catch { return {}; } })();
const done = new Set(Array.isArray(saved.done) ? saved.done : []);

let stage, hand, state, holding = null;
const rules = () => ({ toys: TOYS, law: LAWS[state.universe.law] });
const scene = () => state.universe.predictions[state.round];
const step = () => state.universe.opening[state.step];

function say(main, detail = '') {
  $('say').replaceChildren(Object.assign(document.createElement('b'), { textContent: main }), detail);
}

function start(universe) {
  state = {
    universe, world: null,
    phase: 'explore', // explore | ask | run | verdict | end
    step: 0, waiting: null, drops: 0, results: [], round: 0, picked: null, answer: null, pause: 0, closedFor: 0,
  };
  holding = null;
  $('end').hidden = true;
  $('picks').replaceChildren();
  stage.setLook(universe.look);
  tidy();
  say(step().say, step().todo);
  drawControls();
}

function tidy() {
  holding = null;
  stage.clearToys();
  state.world = createWorld({ bodies: state.universe.bodies, ...rules() });
}

function drawControls() {
  const { phase, universe, round } = state, exploring = phase === 'explore';
  $('universes').replaceChildren(...UNIVERSES.map((u) => {
    const button = Object.assign(document.createElement('button'), { type: 'button', id: `universe-${u.number}`, className: done.has(u.number) ? 'done' : '' });
    button.setAttribute('aria-label', `Universe ${u.number}${done.has(u.number) ? ', solved' : ''}`);
    button.setAttribute('aria-current', String(u === universe));
    button.append(Object.assign(document.createElement('span'), { textContent: u.number }));
    button.addEventListener('click', () => start(u));
    return button;
  }));
  $('tidy').hidden = !exploring || Boolean(step());
  $('blink').hidden = !exploring || !universe.canCloseEyes;
  $('blink').classList.toggle('nudge', exploring && Boolean(step()?.eyes));
  $('go').textContent = {
    explore: 'I know the rule', ask: 'Let it happen', run: 'Watch…',
    verdict: round === universe.predictions.length - 1 ? 'Read the patch notes' : 'Next test',
  }[phase] ?? '';
  $('go').disabled = phase === 'run' || (exploring && Boolean(step())) || (phase === 'ask' && !state.picked);
}

// ---- Playing with toys ----

function nextStep() {
  state.waiting = null;
  state.step += 1;
  const now = step() ?? state.universe.free;
  say(now.say, now.todo);
  drawControls();
}

/** The guided opening moves on once the toy it points at has done its thing. */
function watchOpening(event) {
  if (state.phase !== 'explore' || !step()?.toy || event.id !== step().toy) return;
  const moves = rules().law.time({}, state.world) > 0;
  if (event.type === 'release' && state.world.byId(event.id).y > 1) state.waiting = moves ? 'land' : 0.9;
  // Also counts a toy that was dropped before the game asked for it.
  if (event.type === 'land' && event.speed > 1 && typeof state.waiting !== 'number' && state.world.byId(event.id).landings >= (step().landings ?? 1)) state.waiting = 0.5;
}

const point = (e) => {
  const at = stage.toRoom(e.clientX, e.clientY);
  return { x: at.x, y: at.y + (e.pointerType === 'touch' ? 0.25 : 0) }; // keep the toy visible above a finger
};

function pickUp(e) {
  wakeSound();
  if (state.phase !== 'explore' || holding) return;
  const at = stage.toRoom(e.clientX, e.clientY);
  const near = state.world.bodies
    .map((b) => ({ b, gap: Math.hypot(b.x - at.x, b.y - at.y) - b.r }))
    .sort((a, b) => a.gap - b.gap)[0];
  if (near.gap > 0.22) return;
  holding = { id: near.b.id, pointer: e.pointerId, from: near.b.y, top: near.b.y };
  canvas.setPointerCapture(e.pointerId);
  canvas.classList.add('holding');
  grab(state.world, holding.id);
  play('pick');
}

function move(e) {
  if (holding?.pointer !== e.pointerId) return;
  const { x, y } = point(e);
  drag(state.world, holding.id, x, y);
}

function drop(e) {
  if (holding?.pointer !== e.pointerId) return;
  const { id, from } = holding;
  holding = null;
  canvas.classList.remove('holding');
  letGo(state.world, id);
  if (Math.abs(state.world.byId(id).y - from) > 0.3) state.drops += 1;
}

canvas.addEventListener('pointerdown', pickUp);
canvas.addEventListener('pointermove', move);
for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, drop);

function shut(closed) {
  if (!state || state.phase !== 'explore' || !state.universe.canCloseEyes) return;
  if (!closed && state.world.eyesClosed && step()?.eyes && state.closedFor > 0.25) state.waiting = 0.3;
  if (closed !== state.world.eyesClosed) state.closedFor = 0;
  state.world.eyesClosed = closed;
}
const blink = $('blink');
blink.addEventListener('pointerdown', (e) => { wakeSound(); blink.setPointerCapture(e.pointerId); shut(true); });
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur', 'keyup']) blink.addEventListener(type, () => shut(false));
blink.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); wakeSound(); shut(true); } });
blink.addEventListener('contextmenu', (e) => e.preventDefault());
addEventListener('blur', () => shut(false));

// ---- Predictions ----

function ask() {
  Object.assign(state, { phase: 'ask', picked: null, answer: null });
  stage.clearToys();
  state.world = createScene(scene(), rules());
  say(`Test ${state.round + 1} of ${state.universe.predictions.length}. ${scene().say}`, scene().question);
  showPicks();
  drawControls();
}

const showPicks = () => drawPicks($('picks'), {
  scene: scene(), world: state.world, stage, picked: state.picked, answer: state.answer,
  onPick(id) { wakeSound(); play('pick'); state.picked = id; showPicks(); drawControls(); $(`pick-${id}`).focus({ preventScroll: true }); },
});

const nameOf = (id) => (scene().marks?.find((m) => m.id === id)?.label.toLowerCase()) ?? scene().names?.[id] ?? TOYS[state.world.byId(id).toy].name;

function finishScene() {
  state.answer = solveScene(scene(), rules());
  const right = state.picked === state.answer;
  state.results.push(right);
  state.phase = 'verdict';
  state.world.eyesClosed = false;
  play(right ? 'right' : 'wrong');
  const text = scene().result.replace('{answer}', nameOf(state.answer));
  say(right ? 'Yes, you called it!' : 'Not in this universe.', text[0].toUpperCase() + text.slice(1));
  showPicks();
  drawControls();
}

function reveal() {
  const { universe } = state, { title, notes, realWorld } = universe.reveal;
  state.phase = 'end';
  done.add(universe.number);
  try { localStorage.setItem(SAVE, JSON.stringify({ done: [...done] })); } catch { /* private window */ }
  $('version').textContent = `Universe ${universe.number}, patch notes`;
  $('law').textContent = title;
  $('notes').replaceChildren(...notes.map((n) => Object.assign(document.createElement('li'), { textContent: n })));
  $('real').textContent = realWorld;
  $('score').textContent = shareText({ number: universe.number, drops: state.drops, results: state.results });
  $('share').textContent = 'Copy my score';
  $('next').textContent = universe === UNIVERSES.at(-1) ? 'Back to universe 1' : 'Next universe';
  $('end').hidden = false;
  $('end').scrollTop = 0;
  $('law').focus();
  drawControls();
}

$('go').addEventListener('click', () => {
  wakeSound();
  if (state.phase === 'explore') { holding = null; ask(); }
  else if (state.phase === 'ask') {
    Object.assign(state, { phase: 'run', pause: 0.5 });
    $('picks').replaceChildren();
    drawControls();
  } else if (state.phase === 'verdict') {
    state.round += 1;
    if (state.round < state.universe.predictions.length) ask(); else reveal();
  }
});
$('tidy').addEventListener('click', tidy);
$('next').addEventListener('click', () => start(UNIVERSES[(UNIVERSES.indexOf(state.universe) + 1) % UNIVERSES.length]));
$('share').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText($('score').textContent);
    $('share').textContent = 'Copied';
  } catch {
    getSelection().selectAllChildren($('score'));
    $('share').textContent = 'Selected, now copy it';
  }
});
new ResizeObserver(() => { if (state?.phase === 'ask' || state?.phase === 'verdict') showPicks(); }).observe(canvas);

// ---- Every frame ----

/** With your eyes closed you still hear things. */
function shout(event) {
  if (!state.world.eyesClosed || !['land', 'knock'].includes(event.type) || event.speed < 2) return;
  const at = stage.toScreen(event.x, event.y + 0.5), word = document.createElement('b');
  word.textContent = event.weight > 0.6 ? 'THUD' : 'pof';
  Object.assign(word.style, { left: `${Math.max(70, Math.min(canvas.clientWidth - 70, at.x))}px`, top: `${at.y}px` });
  word.addEventListener('animationend', () => word.remove());
  $('words').append(word);
}

function advance(dt) {
  if (state.phase === 'explore') {
    stepWorld(state.world, dt);
    state.closedFor += dt;
    if (typeof state.waiting === 'number' && (state.waiting -= dt) <= 0) nextStep();
  } else if (state.phase === 'run') {
    if (state.pause > 0) {
      state.pause -= dt;
      if (state.pause <= 0) startScene(state.world);
      return;
    }
    stepScene(state.world, scene());
    if (state.world.time >= scene().duration) finishScene();
  }
}

let before = performance.now(), spare = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, Math.max(0, (now - before) / 1000));
  before = now;
  if (state.phase === 'end') return;
  for (spare += dt; spare >= STEP; spare -= STEP) advance(STEP);
  for (const event of drainEvents(state.world)) {
    stage.react(event);
    playEvent(event);
    shout(event);
    watchOpening(event);
  }
  $('lids').classList.toggle('shut', state.world.eyesClosed);
  const guide = state.phase === 'explore' && !holding && state.waiting === null && step()?.toy;
  hand.draw(guide ? state.world.byId(step().toy) : null, dt);
  stage.draw(state.world, dt, holding && state.world.byId(holding.id));
}

try {
  stage = createStage(canvas);
  hand = createHand($('hand'), stage);
  start(UNIVERSES.find((u) => !done.has(u.number)) ?? UNIVERSES[0]);
  $('loading').remove();
  requestAnimationFrame(frame);
} catch (error) {
  console.error(error);
  $('loading').textContent = 'This game needs 3D graphics, and this browser has them turned off.';
}
