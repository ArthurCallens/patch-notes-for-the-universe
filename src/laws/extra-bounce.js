import ordinary from './ordinary.js';

// Every bounce goes higher than the one before.
export default { ...ordinary, id: 'extra-bounce', bounce: (body, speed) => speed * 1.35 };
