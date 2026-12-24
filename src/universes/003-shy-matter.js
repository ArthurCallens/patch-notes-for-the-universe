const START = 4;
const ball = { id: 'ball', toy: 'rubberball', x: 0, y: START };
const marks = [
  { id: 'start', y: START, label: 'Still up here' },
  { id: 'upper', y: 3, label: 'A bit lower' },
  { id: 'lower', y: 1.4, label: 'Much lower' },
  { id: 'floor', y: 0.27, label: 'On the floor' },
];

export default {
  number: 3,
  law: 'shy-matter',
  look: 'night',
  canCloseEyes: true,
  bodies: [
    { id: 'bowling', toy: 'bowling', x: -1.4, y: 0.36 },
    { id: 'duck', toy: 'duck', x: -0.5, y: 0.29 },
    { id: 'teddy', toy: 'teddy', x: 0.45, y: 0.42 },
    { id: 'beachball', toy: 'beachball', x: 1.4, y: 0.42 },
  ],
  opening: [
    { toy: 'bowling', say: 'Something strange, once more.', todo: 'Lift the bowling ball up high and let go.' },
    { eyes: true, say: 'It just hangs there.', todo: 'Hold the button to close your eyes for a second.' },
  ],
  free: { say: 'It moved while you were not looking!', todo: 'Leave more toys in the air. What is the rule?' },
  predictions: [
    {
      say: 'The ball is let go. You keep your eyes open.', question: 'Where is the ball after three seconds?',
      bodies: [ball], watch: 'ball', blinks: [], marks, measure: 'endsAt', duration: 3, result: 'The ball is here: {answer}.',
    },
    {
      say: 'The ball is let go. You close your eyes once, very quickly.', question: 'Where is the ball afterwards?',
      bodies: [ball], watch: 'ball', blinks: [[1, 1.45]], marks, measure: 'endsAt', duration: 3, result: 'The ball is here: {answer}.',
    },
    {
      say: 'The ball is let go. You close your eyes quickly, twice.', question: 'Where is the ball afterwards?',
      bodies: [ball], watch: 'ball', blinks: [[0.8, 1.17], [2.2, 2.57]], marks, measure: 'endsAt', duration: 3.6, result: 'The ball is here: {answer}.',
    },
  ],
  reveal: {
    title: 'Matter is now shy',
    notes: ['Things only move while nobody is looking.', 'Look again and they freeze, even in mid-air.', 'Known issue: nobody has ever seen a ball bounce.'],
    realWorld: 'Your universe does a tiny version of this. Measure some quantum systems often enough and they barely change. Physicists call it the quantum Zeno effect, and it was seen in trapped ions in 1990.',
  },
};
