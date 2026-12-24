import ordinary from './ordinary.js';

// Things only move while your eyes are closed.
// They keep their speed, so a fall carries on where it stopped.
export default { ...ordinary, id: 'shy-matter', time: (body, world) => (world.eyesClosed ? 1 : 0) };
