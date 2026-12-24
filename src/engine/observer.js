// The observer is wherever attention is pointed: a circle in the room, or shut eyes.

export const createObserver = ({ x = 0, y = 0, r = 58, closed = false } = {}) => ({ x, y, r, closed });

/** True when a noticeable part of the body is inside the circle of attention. */
export function sees(observer, bounds) {
  if (observer.closed) return false;
  return Math.hypot(bounds.x - observer.x, bounds.y - observer.y) < observer.r + bounds.r * 0.6;
}

/** Where a scripted eye points at time t. Path entries: { at, x, y }, sorted by `at`. */
export function gazeAt(path, t) {
  let current = path[0];
  for (const stop of path) if (stop.at <= t) current = stop;
  return current;
}
