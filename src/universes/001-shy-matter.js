// Universe 1. A universe = a law + words + three predictions.
// Answers are not written here: the engine works them out by running the law.

const ball = (id, x, look) => ({ id, kind: 'drop', look, x, y: 110, r: 24, floor: 505, bounce: 0.4, hung: true });

const dominoes = Array.from({ length: 6 }, (_, i) => ({
  id: `d${i + 1}`, kind: 'domino', x: 78 + i * 42, y: 385, h: 74, w: 13, r: 8, next: i < 5 ? `d${i + 2}` : null,
}));

export default {
  number: 1,
  law: 'shy-matter',
  // The guided opening: one toy, one thing to do at a time. Each line is [what happens, what to do].
  opening: {
    toy: 'vase',
    drag: { from: { x: 144, y: 172 }, to: { x: 270, y: 330 } },
    tap: ['One law of physics broke last night. Find out which.', 'Start here: tap the vase.'],
    look: ['You pushed the vase off the shelf, and it just hangs there?', 'Drag the circle of light away from it.'],
    free: ['Wait, what? Something is very wrong here.', 'Tap the other toys and work out the rule.'],
  },
  ready: 'Know the rule? Press the red button.',
  hints: {
    // Said when something finishes, depending on whether the player saw it.
    unseen: 'Something happened. Did you see it move?',
    closed: 'You heard that, but you did not see it.',
  },
  predictions: [
    {
      prompt: 'Both strings are cut at once. The eye stares at the red ball the whole time.',
      question: 'Tap the balls you think will hit the floor.',
      bodies: [ball('red', 120, 'ball'), ball('blue', 285, 'ball-blue')],
      release: ['red', 'blue'], choices: ['red', 'blue'],
      gaze: [{ at: 0, x: 120, y: 120 }], gazeRadius: 58, duration: 2.6,
    },
    {
      prompt: 'All strings are cut at once. The eye glances at the red ball, then stares just below the yellow one.',
      question: 'Tap the balls you think will hit the floor.',
      bodies: [ball('red', 75, 'ball'), ball('blue', 200, 'ball-blue'), ball('yellow', 325, 'ball-yellow')],
      release: ['red', 'blue', 'yellow'], choices: ['red', 'blue', 'yellow'],
      gaze: [{ at: 0, x: 75, y: 120, note: 'glance' }, { at: 0.35, x: 325, y: 190, note: 'stare' }],
      gazeRadius: 54, duration: 3,
    },
    {
      prompt: 'The first domino is tipped. The eye stares at the fourth.',
      question: 'Tap the dominoes you think will fall.',
      bodies: dominoes, shelf: { x: 50, y: 385, w: 300 },
      release: ['d1'], choices: dominoes.map((d) => d.id),
      gaze: [{ at: 0, x: 212, y: 346 }], gazeRadius: 23, duration: 3.4,
    },
  ],
  reveal: {
    title: 'Matter is now shy',
    notes: [
      'Objects move only while nobody is looking.',
      'Watched objects keep their speed and carry on once you turn away.',
      'Known issue: nobody has ever seen a ball bounce.',
    ],
    realWorld:
      'Your own universe does a tiny version of this. Measure some quantum systems often enough and they barely change. Physicists call it the quantum Zeno effect, and it was seen in trapped ions in 1990.',
  },
};
