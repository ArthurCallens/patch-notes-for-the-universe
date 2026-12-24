import { boundsOf } from '../engine/kinds.js';
import { ROOM } from '../rooms/toy-room.js';
import { drawBell, drawBody } from './sprites.js';

const FONT = 'Fredoka, "Trebuchet MS", sans-serif';
const WORDS = { thud: 'THUD', smash: 'SMASH', bonk: 'BONK', ding: 'DING', clack: 'clack', tick: 'tick' };

export function createRenderer(canvas) {
  const c = canvas.getContext('2d');
  let scale = 1, ox = 0, oy = 0, w = 0, h = 0, words = [], lids = 0, clock = 0;
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio);
    scale = Math.min(w / ROOM.width, h / ROOM.height);
    ox = (w - ROOM.width * scale) / 2; oy = (h - ROOM.height * scale) / 2;
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  const text = (value, x, y, px, fill, align = 'center') => {
    c.font = `600 ${px}px ${FONT}`; c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = fill;
    c.fillText(value, x, y);
  };
  const label = (value, x, y, fill, ink) => {
    const px = Math.max(14, 13 / scale);
    c.font = `600 ${px}px ${FONT}`;
    const half = c.measureText(value).width / 2 + 8;
    x = Math.max(half + 2, Math.min(ROOM.width - half - 2, x));
    c.fillStyle = fill; c.beginPath(); c.roundRect(x - half, y - px * 0.8, half * 2, px * 1.6, px * 0.8); c.fill();
    text(value, x, y + 1, px, ink);
  };

  function backdrop(left, right, top, bottom) {
    c.fillStyle = '#17827b'; c.fillRect(left, top, right - left, bottom - top);
    c.fillStyle = '#1b8f86';
    for (let x = Math.floor(left / 50) * 50; x < right; x += 50) c.fillRect(x, top, 25, ROOM.floor - 22 - top);
    c.fillStyle = '#ffe3b0'; c.fillRect(left, 471, right - left, 12);
    c.fillStyle = '#d9a86c'; c.fillRect(left, 483, right - left, 3);
    c.fillStyle = '#e9785a'; c.fillRect(left, 486, right - left, bottom - 486);
    c.fillStyle = '#d5644a';
    for (let y = 500; y < bottom; y += 18) c.fillRect(left, y, right - left, 2);
  }

  function shelf({ x, y, w: width }) {
    c.fillStyle = 'rgba(6,50,50,.35)'; c.fillRect(x + 6, y + 10, width, 16);
    c.fillStyle = '#7a2f22'; for (const bx of [x + 20, x + width - 28]) c.fillRect(bx, y + 8, 8, 16);
    c.fillStyle = '#b5503a'; c.fillRect(x, y, width, 10);
    c.fillStyle = '#d9785b'; c.fillRect(x, y, width, 3);
  }

  function ramp({ from, to }) {
    c.lineCap = 'round'; c.lineWidth = 9; c.strokeStyle = '#7a2f22';
    c.beginPath(); c.moveTo(from.x, from.y); c.lineTo(to.x, to.y); c.stroke();
    c.lineWidth = 4; c.strokeStyle = '#ffcf33'; c.beginPath(); c.moveTo(from.x, from.y - 3); c.lineTo(to.x, to.y - 3); c.stroke();
    drawBell(c, { x: to.x - 12, y: to.y - 22 });
  }

  /** A finger that shows what to do: tapping one spot, or dragging from one spot to another. */
  function finger({ from, to }) {
    const t = still.matches ? 0.75 : (clock / (to ? 1.9 : 1.1)) % 1;
    let { x, y } = from, press = Math.sin(t * Math.PI);
    if (to) {
      const s = Math.min(1, Math.max(0, (t - 0.15) / 0.6)), ease = s * s * (3 - 2 * s);
      c.setLineDash([3, 10]); c.lineCap = 'round'; c.lineWidth = 4; c.strokeStyle = '#ffcf33';
      c.beginPath(); c.moveTo(from.x, from.y); c.lineTo(to.x, to.y); c.stroke(); c.setLineDash([]);
      x += (to.x - from.x) * ease; y += (to.y - from.y) * ease; press = 1;
    } else {
      c.lineWidth = 3; c.strokeStyle = `rgba(255,207,51,${1 - t})`;
      c.beginPath(); c.arc(x, y, 26 + t * 24, 0, 7); c.stroke();
    }
    c.save(); c.translate(x + 4, y + 8 + (1 - press) * 12); c.rotate(-0.3);
    const hand = new Path2D('M-7 2C-7-6 7-6 7 2V20L20 24C27 26 27 32 26 38L22 56H-6L-18 38C-20 32-13 28-7 34Z');
    c.fillStyle = '#fff7e8'; c.fill(hand); c.lineWidth = 3; c.lineJoin = 'round'; c.strokeStyle = '#10312f'; c.stroke(hand);
    c.restore();
  }

  const string = (b) => {
    if (!b.hung || b.released) return;
    c.lineWidth = 2; c.strokeStyle = '#ffe9c4'; c.beginPath(); c.moveTo(b.x, -400); c.lineTo(b.x, b.y - b.r); c.stroke();
  };

  const shadow = (b) => {
    if (b.kind !== 'drop' || b.broken || !b.released) return;
    const near = Math.max(0.25, 1 - (b.floor - b.y) / 420);
    c.fillStyle = `rgba(80,20,15,${0.35 * near})`;
    c.beginPath(); c.ellipse(b.x, b.floor + 2, b.r * (0.6 + near * 0.5), 5, 0, 0, 7); c.fill();
  };

  return {
    toRoom: (px, py) => ({ x: (px - ox) / scale, y: (py - oy) / scale }),
    say(event) {
      const last = words.at(-1);
      if (WORDS[event.type] && !(event.type === 'tick' && last?.type === 'tick' && last.age < 0.2)) words.push({ ...event, age: 0 });
    },
    clearWords() { words = []; },

    /** view: { furniture, labels, pointer, gazeMarks, marks, picked, showGaze } */
    draw(world, view, dt) {
      const { observer: eye } = world;
      clock += dt;
      const left = -ox / scale, right = (w - ox) / scale, top = -oy / scale, bottom = (h - oy) / scale;
      c.save(); c.translate(ox, oy); c.scale(scale, scale);

      backdrop(left, right, top, bottom);
      view.furniture.shelves.forEach(shelf);
      if (view.furniture.ramp) ramp(view.furniture.ramp);
      world.bodies.forEach(shadow);
      world.bodies.forEach(string);
      for (const b of world.bodies) drawBody(c, b, eye.x);

      const dark = c.createRadialGradient(eye.x, eye.y, eye.r * 0.9, eye.x, eye.y, eye.r * 1.12);
      dark.addColorStop(0, 'rgba(3,26,34,0)'); dark.addColorStop(1, 'rgba(3,26,34,.5)');
      c.fillStyle = view.showGaze ? dark : 'rgba(3,26,34,.25)';
      c.fillRect(left, top, right - left, bottom - top);
      if (view.showGaze) {
        c.lineWidth = 3; c.strokeStyle = '#fff7e8'; c.beginPath(); c.arc(eye.x, eye.y, eye.r, 0, 7); c.stroke();
      }

      for (const g of view.gazeMarks ?? []) {
        c.setLineDash([7, 7]); c.lineWidth = 3; c.strokeStyle = '#fff7e8';
        c.beginPath(); c.arc(g.x, g.y, eye.r, 0, 7); c.stroke(); c.setLineDash([]);
        label(g.text, g.x, g.y + eye.r + 14, '#fff7e8', '#10312f');
      }
      for (const l of view.labels ?? []) label(l.text, l.x, l.y, '#ffcf33', '#10312f');

      if (view.pointer) finger(view.pointer);

      // Eyelids meet in the middle.
      lids += ((eye.closed ? 1 : 0) - lids) * Math.min(1, dt * 18);
      if (lids > 0.01) {
        const reach = ((bottom - top) / 2 + 40) * lids, bulge = 40 * (1 - lids);
        c.fillStyle = '#031a22';
        for (const [edge, dir] of [[top, 1], [bottom, -1]]) {
          c.beginPath(); c.moveTo(left, edge); c.lineTo(left, edge + dir * reach);
          c.quadraticCurveTo((left + right) / 2, edge + dir * (reach - bulge * 2), right, edge + dir * reach);
          c.lineTo(right, edge); c.fill();
        }
      }

      for (const m of view.marks ?? []) {
        const { x, y, r } = boundsOf(world.byId(m.id));
        const my = m.above ? m.above : y - r - 18;
        if (m.verdict === undefined) {
          c.lineWidth = 4; c.strokeStyle = m.on ? '#ffcf33' : 'rgba(255,247,232,.55)';
          c.fillStyle = m.on ? '#ffcf33' : 'rgba(3,26,34,.4)';
          c.beginPath(); c.arc(x, my, 12, 0, 7); c.fill(); c.stroke();
          if (m.on) text('✓', x, my + 1, 17, '#10312f');
        } else {
          c.fillStyle = m.verdict ? '#fff7e8' : '#e8432e'; c.beginPath(); c.arc(x, my, 13, 0, 7); c.fill();
          text(m.verdict ? '✓' : '✗', x, my + 1, 18, m.verdict ? '#10312f' : '#fff');
        }
      }

      words = words.filter((word) => (word.age += dt) < 1.1);
      for (const word of words) {
        const small = word.type === 'tick' || word.type === 'clack';
        if (word.type === 'tick' && !eye.closed) continue;
        c.globalAlpha = Math.min(1, (1.1 - word.age) * 2.5);
        const x = Math.max(50, Math.min(ROOM.width - 50, word.x));
        const y = Math.max(40, word.y - 34 - word.age * 22);
        c.save(); c.translate(x, y); c.rotate(-0.09);
        c.font = `600 ${small ? 17 : 34}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.lineWidth = small ? 4 : 7; c.lineJoin = 'round'; c.strokeStyle = '#10312f'; c.strokeText(WORDS[word.type], 0, 0);
        c.fillStyle = small ? '#fff7e8' : '#ffcf33'; c.fillText(WORDS[word.type], 0, 0);
        c.restore(); c.globalAlpha = 1;
      }
      c.restore();
    },
  };
}
