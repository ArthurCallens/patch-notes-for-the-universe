// Every toy, drawn in code. Light comes from the top left.
const INK = '#10312f';
const TAU = Math.PI * 2;

const disc = (c, x, y, r, fill) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = fill; c.fill(); };
const shape = (c, d, fill) => { c.fillStyle = fill; c.fill(new Path2D(d)); };
const line = (c, d, width, stroke) => {
  c.lineWidth = width; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = stroke; c.stroke(new Path2D(d));
};

/** Watched toys stare back, wide-eyed and innocent. Unwatched toys smirk and peek towards you. */
function face(c, x, y, s, seen, peek, ink = INK) {
  for (const side of [-1, 1]) {
    disc(c, x + side * 6 * s, y, (seen ? 5 : 4) * s, '#fff');
    disc(c, x + (side * 6 + (seen ? 0 : peek * 1.8)) * s, y, 2.2 * s, INK);
  }
  c.beginPath();
  if (seen) c.arc(x, y + 9 * s, 1.8 * s, 0, TAU);
  else c.arc(x + peek * s, y + 6 * s, 4.5 * s, 0.25, Math.PI - 0.25);
  c.lineWidth = 1.8 * s; c.lineCap = 'round'; c.strokeStyle = ink; c.stroke();
}

function ball(c, b, peek, [base, shade, band]) {
  c.save(); c.translate(b.x, b.y); c.save(); c.rotate(b.rot ?? 0);
  disc(c, 0, 0, b.r, base);
  c.beginPath(); c.arc(0, 0, b.r, 0, TAU); c.clip();
  c.fillStyle = band; c.fillRect(-b.r, b.r * 0.42, b.r * 2, b.r * 0.3);
  c.restore();
  c.beginPath(); c.arc(0, 0, b.r, -0.5, 2.3); c.quadraticCurveTo(b.r * 0.7, b.r * 0.6, b.r * 0.88, -b.r * 0.48);
  c.fillStyle = shade; c.globalAlpha = 0.45; c.fill(); c.globalAlpha = 1;
  face(c, 0, -b.r * 0.15, b.r / 21, b.seen, peek);
  c.restore();
}

const SPRITES = {
  ball: (c, b, p) => ball(c, b, p, ['#ee4b35', '#a8231d', '#ffe9c4']),
  'ball-blue': (c, b, p) => ball(c, b, p, ['#4aa8e8', '#1c5f9c', '#ffe9c4']),
  'ball-yellow': (c, b, p) => ball(c, b, p, ['#ffcf33', '#c98a12', '#ffffff']),
  vase(c, b, p) {
    if (b.broken) return;
    c.save(); c.translate(b.x, b.y); c.rotate(b.rot ?? 0);
    const body = 'M-9-27H9L7-16C24-8 23 20 9 27H-9C-23 20-24-8-7-16Z';
    shape(c, body, '#f4f7fb');
    shape(c, 'M9-27L7-16C24-8 23 20 9 27H1C16 14 14-8 3-15L4-27Z', '#b9cfe6');
    line(c, 'M-17 13Q-9 6 0 13T17 13M-8-21H8', 3, '#2f6fc0');
    face(c, -1, -3, 0.95, b.seen, p);
    c.restore();
  },
  duck(c, b, p) {
    const slope = Math.atan2(b.to.y - b.from.y, b.to.x - b.from.x) + Math.PI;
    c.save(); c.translate(b.x, b.y); c.rotate(slope);
    shape(c, 'M-17-2C-20 12-8 13 4 13C20 13 24 1 21-9C15-3 9-4 4-5Z', '#ffcf33');
    shape(c, 'M-15 5C-12 13-6 13 4 13C20 13 24 1 21-9C20 5 8 9-15 5Z', '#e39d14');
    disc(c, -9, -10, 11, '#ffcf33');
    shape(c, 'M-18-11L-28-6L-17-3Z', '#ee6a2d');
    disc(c, -12, -12, b.seen ? 4.5 : 3.6, '#fff');
    disc(c, -12 + (b.seen ? 0 : p * 1.5), -12, 2, INK);
    for (const x of [-9, 11]) { disc(c, x, 14, 6, '#c1362b'); disc(c, x, 14, 2, '#ffe9c4'); }
    c.restore();
  },
  balloon(c, b, p) {
    const sway = Math.sin(b.phase ?? 0) * 3, x = b.x + sway, y = b.y;
    if (b.released) line(c, `M${x} ${y + 32}q-6 14 2 26t-2 22`, 1.6, '#ffe9c4');
    else line(c, `M${x} ${y + 32}Q${x - 6} ${y + 60} ${b.knot.x} ${b.knot.y}`, 1.6, '#ffe9c4');
    c.save(); c.translate(x, y);
    shape(c, 'M0-29C32-29 30 12 0 30C-30 12-32-29 0-29Z', '#ff8fb0');
    shape(c, 'M12-26C32-16 26 14 0 30C14 12 20-8 12-26Z', '#d95583');
    shape(c, 'M-5 35L0 28L5 35Z', '#d95583');
    line(c, 'M-16-12Q-14-20-7-23', 3, '#ffd3e0');
    face(c, 0, -3, 1.05, b.seen, p);
    c.restore();
  },
  mouse(c, b, p) {
    const bob = Math.abs(Math.sin(b.phase ?? 0)) * 2;
    c.save(); c.translate(b.x, b.y - bob); c.scale(b.dir ?? 1, 1);
    line(c, 'M-15 7Q-27 6-25-6', 2.5, '#e58b9d');
    shape(c, 'M-16 10C-18-14 12-14 20 8Q20 11 16 11H-14Z', '#b8b2c8');
    shape(c, 'M-16 10C-4 8 10 9 19 5Q20 11 16 11H-14Z', '#8a83a0');
    disc(c, -2, -9, 6, '#e58b9d'); disc(c, 20, 7, 2.5, '#e58b9d');
    disc(c, 9, -1, b.seen ? 3.6 : 3, '#fff'); disc(c, b.seen ? 9 : 9 + p * (b.dir ?? 1), -1, 1.7, INK);
    line(c, 'M-10-6L-14-15M-18-15H-10', 2.5, '#ffcf33');
    c.restore();
  },
  clock(c, b, p) {
    const a = Math.sin(b.phase ?? 0) * 0.42;
    c.save(); c.translate(b.x, b.y);
    c.save(); c.translate(0, 14); c.rotate(a);
    line(c, 'M0 0V48', 3, '#ffe9c4'); disc(c, 0, 52, 10, '#ffcf33'); disc(c, 2, 54, 7, '#e39d14');
    c.restore();
    shape(c, 'M-32-22L0-52L32-22Z', '#7a2f22');
    shape(c, 'M-26-24H26V22H-26Z', '#b5503a'); shape(c, 'M14-24H26V22H14Z', '#8d3a2a');
    disc(c, 0, -2, 20, '#fff7e8');
    face(c, 0, -5, 1, b.seen, p);
    c.restore();
  },
};

function domino(c, b) {
  c.save(); c.translate(b.x + b.w / 2, b.y); c.rotate(b.angle ?? 0); c.translate(-b.w, -b.h);
  c.fillStyle = '#fff3d6'; c.fillRect(0, 0, b.w, b.h);
  c.fillStyle = '#d8b98a'; c.fillRect(b.w * 0.68, 0, b.w * 0.32, b.h);
  c.fillStyle = INK; c.fillRect(0, b.h / 2 - 0.8, b.w, 1.6);
  for (const y of [0.25, 0.75]) disc(c, b.w * 0.36, b.h * y, b.w * 0.17, INK);
  c.restore();
}

function shard(c, b) {
  c.save(); c.translate(b.x, b.y); c.rotate(b.rot);
  shape(c, ['M-8-5L7-7L4 8Z', 'M-6-8L8-2L-2 8Z', 'M-9 0L2-8L8 5Z'][b.shape], b.shape === 1 ? '#5a8fd0' : '#f4f7fb');
  c.restore();
}

/** Draw one body. `gaze` is the x position toys peek towards. */
export function drawBody(c, b, gazeX) {
  if (b.kind === 'domino') return domino(c, b);
  if (b.kind === 'shard') return shard(c, b);
  SPRITES[b.look](c, b, Math.max(-1, Math.min(1, (gazeX - b.x) / 60)));
}

export function drawBell(c, { x, y }) {
  c.save(); c.translate(x, y);
  shape(c, 'M-11 8C-7 4-10-12 0-12S7 4 11 8Z', '#ffcf33');
  shape(c, 'M3-11C9-8 7 4 11 8H3C6 2 6-6 3-11Z', '#e39d14');
  disc(c, 0, 10, 3, '#7a2f22');
  c.restore();
}
