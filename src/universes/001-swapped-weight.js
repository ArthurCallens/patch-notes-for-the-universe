export default {
  number: 1,
  law: 'swapped-weight',
  look: 'day',
  bodies: [
    { id: 'feather', toy: 'feather', x: -1.35, y: 0.12 },
    { id: 'duck', toy: 'duck', x: -0.55, y: 0.29 },
    { id: 'anvil', toy: 'anvil', x: 0.4, y: 0.3 },
    { id: 'beachball', toy: 'beachball', x: 1.4, y: 0.42 },
  ],
  // The guided opening. Each step points at one toy and waits until it has been dropped.
  opening: [
    { toy: 'feather', say: 'One law of physics broke last night.', todo: 'Lift the feather up high and let go.' },
    { toy: 'anvil', say: 'That was a feather?!', todo: 'Now lift the anvil and let go.' },
  ],
  free: { say: 'Reality is definitely broken.', todo: 'Play with everything. What is the rule?' },
  predictions: [
    {
      say: 'The feather and the anvil are let go together.', question: 'Which one lands first?',
      bodies: [{ id: 'feather', toy: 'feather', x: -0.9, y: 3.6 }, { id: 'anvil', toy: 'anvil', x: 0.9, y: 3.6 }],
      measure: 'landsFirst', choices: ['feather', 'anvil'], duration: 4, result: '{answer} landed first.',
    },
    {
      say: 'The beach ball rolls into the bowling ball.', question: 'Which one gets knocked away?',
      bodies: [{ id: 'beachball', toy: 'beachball', x: -1.4, y: 0.42, vx: 3.4 }, { id: 'bowling', toy: 'bowling', x: 0.35, y: 0.36 }],
      measure: 'knocked', choices: ['beachball', 'bowling'], duration: 1.6, result: '{answer} got knocked away.',
    },
    {
      say: 'All three are let go together.', question: 'Which one lands last?',
      bodies: [{ id: 'duck', toy: 'duck', x: -1.25, y: 3.6 }, { id: 'bowling', toy: 'bowling', x: 0, y: 3.6 }, { id: 'feather', toy: 'feather', x: 1.25, y: 3.6 }],
      measure: 'landsLast', choices: ['duck', 'bowling', 'feather'], duration: 5, result: '{answer} landed last.',
    },
  ],
  reveal: {
    title: 'Heavy and light swapped places',
    notes: ['Feathers now fall like anvils.', 'Anvils now fall like feathers.', 'Known issue: pillow fights are banned.'],
    realWorld: 'In your universe a feather falls slowly only because air holds it back. On the Moon there is no air. In 1971 an astronaut dropped a hammer and a feather there, and they landed together.',
  },
};
