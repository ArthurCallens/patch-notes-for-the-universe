// Things only move while you aren't looking.
// Being watched stops a body's own clock, so it keeps its speed and carries on later.
export default {
  id: 'shy-matter',
  name: 'Shy matter',
  localTime: (body) => (body.seen ? 0 : 1),
};
