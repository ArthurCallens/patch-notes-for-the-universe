const ball = (x, y, id = 'ball') => ({ id, toy: 'rubberball', x, y });

export default {
  number: 2,
  law: 'extra-bounce',
  look: 'mint',
  bodies: [
    { id: 'rubberball', toy: 'rubberball', x: -1.4, y: 0.27 },
    { id: 'brick', toy: 'brick', x: -0.5, y: 0.17 },
    { id: 'teddy', toy: 'teddy', x: 0.45, y: 0.42 },
    { id: 'bowling', toy: 'bowling', x: 1.4, y: 0.36 },
  ],
  opening: [
    { toy: 'rubberball', landings: 3, say: 'A new day, a new broken law.', todo: 'Lift the ball a little and let go. Then watch.' },
    { toy: 'brick', landings: 2, say: 'Uh-oh. It is not calming down.', todo: 'Now drop the brick.' },
  ],
  free: { say: 'This room was tidy a minute ago.', todo: 'Play with everything. What is the rule?' },
  predictions: [
    {
      say: 'The ball is let go from the middle line.', question: 'How high is its first bounce?',
      bodies: [ball(0, 2)], watch: 'ball',
      measure: 'bouncesTo', marks: [{ id: 'lower', y: 1.05, label: 'Lower' }, { id: 'same', y: 2, label: 'The same' }, { id: 'higher', y: 3.1, label: 'Higher' }],
      duration: 1.5, result: 'It bounced: {answer}.',
    },
    {
      say: 'Now the same with a brick.', question: 'How high is its first bounce?',
      bodies: [{ id: 'brick', toy: 'brick', x: 0, y: 2 }], watch: 'brick',
      measure: 'bouncesTo', marks: [{ id: 'floor', y: 0.25, label: 'It stays down' }, { id: 'lower', y: 1.1, label: 'Lower' }, { id: 'higher', y: 3.1, label: 'Higher' }],
      duration: 1.5, result: 'It bounced: {answer}.',
    },
    {
      say: 'Two balls start at different heights.', question: 'Which one hits the ceiling first?',
      bodies: [ball(-0.9, 1, 'low'), ball(0.9, 2.4, 'high')],
      names: { low: 'the low ball', high: 'the high ball' },
      measure: 'ceilingFirst', choices: ['low', 'high'], duration: 7, result: '{answer} hit the ceiling first.',
    },
  ],
  reveal: {
    title: 'Bouncing gives you extra',
    notes: ['Every bounce goes higher than the last one.', 'This includes bricks.', 'Known issue: please do not jump on the bed.'],
    realWorld: 'In your universe a bounce always loses a little energy, as heat and sound. Energy is never made from nothing. That is why no ball bounces higher than where you dropped it, and why nobody can build a machine that runs forever.',
  },
};
