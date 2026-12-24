import ordinary from './ordinary.js';

// Heavy things act light, and light things act heavy.
export default { ...ordinary, id: 'swapped-weight', weight: (body) => 1 - body.weight };
