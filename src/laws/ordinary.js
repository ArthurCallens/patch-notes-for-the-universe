// The universe you know. Every other law starts from this and changes one answer.
export default {
  id: 'ordinary',
  /** How heavy does it act? 0 is a feather, 1 is an anvil. */
  weight: (body) => body.weight,
  /** It hits the floor at `speed`. How fast does it come back up? */
  bounce: (body, speed) => speed * body.bounciness,
  /** How fast does time run for it? 0 is frozen, 1 is normal. */
  time: () => 1,
};
