// The doll's house the toys live in: walls, floor, window, shelf, rug and lamp.
import * as THREE from '../../vendor/three/three.module.min.js';
import { ROOM } from '../engine/world.js';

export const BACK = -1.5, FRONT = 0.95;
const W = ROOM.width, H = ROOM.height, DEPTH = FRONT - BACK, MID = (FRONT + BACK) / 2;

function painted(width, height, draw, repeat) {
  const canvas = Object.assign(document.createElement('canvas'), { width, height });
  draw(canvas.getContext('2d'), width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  if (repeat) { texture.wrapS = texture.wrapT = THREE.RepeatWrapping; texture.repeat.set(...repeat); }
  return texture;
}

const star = (c, x, y, r, points = 5) => {
  c.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = (i * Math.PI) / points - Math.PI / 2, d = i % 2 ? r * 0.48 : r;
    c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
  }
  c.closePath(); c.fill();
};

const wallpaper = (look, across) => painted(256, 256, (c) => {
  c.fillStyle = look.wall; c.fillRect(0, 0, 256, 256);
  c.fillStyle = look.motif; c.fillRect(0, 0, 128, 256);
  c.fillStyle = look.trim; c.globalAlpha = 0.4;
  star(c, 64, 64, 15); star(c, 192, 192, 15);
}, [across, 5]);

const planks = (look) => painted(1024, 512, (c, w, h) => {
  const base = new THREE.Color(look.floor), rows = 6;
  for (let r = 0; r < rows; r++) {
    for (let k = -1; k < 3; k++) {
      const x = k * 400 + ((r * 230) % 400), y = (r * h) / rows, shade = 0.86 + (((r * 7 + k * 5) % 6) + 6) % 6 * 0.045;
      c.fillStyle = `#${base.clone().multiplyScalar(shade).getHexString()}`; c.fillRect(x, y, 400, h / rows);
      c.strokeStyle = 'rgba(70,25,5,.16)'; c.lineWidth = 2;
      for (let g = 0; g < 6; g++) {
        const gy = y + 8 + g * 13; c.beginPath(); c.moveTo(x, gy);
        c.bezierCurveTo(x + 130, gy + 9 * Math.sin(g + r), x + 260, gy - 9 * Math.cos(g * 2 + k), x + 400, gy); c.stroke();
      }
      c.fillStyle = 'rgba(50,16,4,.55)'; c.fillRect(x, y, 400, 3); c.fillRect(x, y, 3, h / rows);
    }
  }
});

const view = (look) => painted(256, 320, (c, w, h) => {
  const sky = c.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, look.sky[0]); sky.addColorStop(1, look.sky[1]);
  c.fillStyle = sky; c.fillRect(0, 0, w, h);
  c.fillStyle = '#fff';
  if (look.night) {
    for (let i = 0; i < 26; i++) star(c, (i * 83) % w, (i * 47) % 210, 2 + (i % 3) * 1.5, 4);
    c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(178, 84, 34, 0, 7); c.fill();
    c.fillStyle = look.sky[0]; c.beginPath(); c.arc(162, 76, 30, 0, 7); c.fill();
  } else {
    for (const [x, y, s] of [[70, 90, 1], [180, 150, 0.8]]) for (const [dx, dy, r] of [[-28, 6, 17], [0, -5, 25], [28, 6, 18], [0, 10, 18]]) { c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, 7); c.fill(); }
  }
  c.fillStyle = look.night ? '#1d3b5c' : '#5fae4e'; c.beginPath(); c.ellipse(60, 330, 170, 76, 0, 0, 7); c.fill();
  c.fillStyle = look.night ? '#163049' : '#4a9a42'; c.beginPath(); c.ellipse(230, 335, 130, 62, 0, 0, 7); c.fill();
});

const rug = (look) => painted(512, 512, (c) => {
  for (let i = 0; i < 6; i++) { c.fillStyle = look.rug[i % 2]; c.beginPath(); c.arc(256, 256, 256 - i * 43, 0, 7); c.fill(); }
  c.strokeStyle = 'rgba(0,0,0,.07)'; c.lineWidth = 3;
  for (let r = 8; r < 256; r += 9) { c.beginPath(); c.arc(256, 256, r, 0, 7); c.stroke(); }
});

const drawing = () => painted(256, 200, (c) => {
  c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 256, 200);
  c.lineCap = c.lineJoin = 'round'; c.lineWidth = 7;
  c.strokeStyle = '#ffb200'; c.fillStyle = '#ffd23c'; c.beginPath(); c.arc(206, 46, 20, 0, 7); c.fill(); c.stroke();
  c.strokeStyle = '#e8432e'; c.strokeRect(62, 96, 78, 66); c.beginPath(); c.moveTo(52, 98); c.lineTo(101, 50); c.lineTo(150, 98); c.stroke();
  c.strokeStyle = '#2f7fc4'; c.strokeRect(90, 124, 22, 38);
  c.strokeStyle = '#4a9a42'; c.beginPath(); c.moveTo(16, 168); c.quadraticCurveTo(120, 156, 240, 168); c.stroke();
});

export function buildRoom(look) {
  const room = new THREE.Group();
  const matte = (options) => new THREE.MeshStandardMaterial({ roughness: 0.9, ...options });
  const put = (geometry, material, x, y, z, { cast = true, rx = 0, ry = 0, rz = 0 } = {}) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z); mesh.rotation.set(rx, ry, rz);
    mesh.castShadow = cast; mesh.receiveShadow = true;
    room.add(mesh);
    return mesh;
  };
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const trim = matte({ color: look.trim, roughness: 0.5 });

  put(new THREE.PlaneGeometry(W, H), matte({ map: wallpaper(look, 4) }), 0, H / 2, BACK, { cast: false });
  for (const side of [-1, 1]) {
    put(new THREE.PlaneGeometry(DEPTH, H), matte({ map: wallpaper(look, 2.5) }), (side * W) / 2, H / 2, MID, { cast: false, ry: (-side * Math.PI) / 2 });
    put(box(0.05, 0.24, DEPTH), trim, side * (W / 2 - 0.025), 0.12, MID, { cast: false });
    put(box(0.14, H + 0.28, 0.16), trim, side * (W / 2 + 0.07), H / 2, FRONT, { cast: false });
  }
  put(new THREE.PlaneGeometry(W, DEPTH), matte({ map: planks(look), roughness: 0.55 }), 0, 0, MID, { cast: false, rx: -Math.PI / 2 });
  put(new THREE.PlaneGeometry(W, DEPTH), trim, 0, H, MID, { cast: false, rx: Math.PI / 2 });
  put(box(W, 0.24, 0.05), trim, 0, 0.12, BACK + 0.025, { cast: false });
  put(box(W, 0.12, 0.1), trim, 0, H - 0.06, BACK + 0.05, { cast: false });
  for (const y of [-0.07, H + 0.07]) put(box(W + 0.28, 0.14, 0.16), trim, 0, y, FRONT, { cast: false });
  put(new THREE.CircleGeometry(1.02, 64), matte({ map: rug(look), roughness: 1 }), 0, 0.012, -0.28, { cast: false, rx: -Math.PI / 2 });

  // Window
  const wx = -0.85, wy = 3.1;
  put(new THREE.PlaneGeometry(1.2, 1.5), new THREE.MeshBasicMaterial({ map: view(look), toneMapped: false }), wx, wy, BACK + 0.02, { cast: false });
  for (const [x, y, w, h] of [[0, 0.78, 1.36, 0.09], [0, -0.78, 1.36, 0.09], [-0.64, 0, 0.09, 1.6], [0.64, 0, 0.09, 1.6], [0, 0, 0.05, 1.5], [0, 0.1, 1.2, 0.05]]) put(box(w, h, 0.09), trim, wx + x, wy + y, BACK + 0.05);
  put(box(1.6, 0.06, 0.24), trim, wx, wy - 0.85, BACK + 0.12);

  // Child's drawing, shelf with books, and a plant
  put(box(0.78, 0.62, 0.05), matte({ color: '#7a4526' }), 1.05, 3.72, BACK + 0.03, { rz: -0.05 });
  put(new THREE.PlaneGeometry(0.66, 0.5), matte({ map: drawing() }), 1.05, 3.72, BACK + 0.06, { cast: false, rz: -0.05 });
  put(box(1.35, 0.07, 0.34), matte({ color: '#8c5230', roughness: 0.6 }), 1.05, 2.45, BACK + 0.18);
  const books = [['#e8432e', 0.44, 0.1], ['#2f7fc4', 0.5, 0.08], ['#fff1d6', 0.38, 0.11], ['#1d8f86', 0.47, 0.09], ['#ff9f2e', 0.42, 0.08]];
  let bx = 0.52;
  for (const [color, h, w] of books) { put(box(w, h, 0.24), matte({ color, roughness: 0.6 }), bx + w / 2, 2.485 + h / 2, BACK + 0.18); bx += w + 0.012; }
  put(new THREE.CylinderGeometry(0.13, 0.09, 0.2, 28), matte({ color: '#d9683c' }), 1.45, 2.59, BACK + 0.2);
  const leaf = matte({ color: look.night ? '#3f8a5a' : '#3f9e4d', roughness: 0.6 }), leafShape = new THREE.SphereGeometry(0.12, 16, 12);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, mesh = put(leafShape, leaf, 1.45 + Math.cos(a) * 0.11, 2.8 + (i % 3) * 0.07, BACK + 0.22 + Math.sin(a) * 0.08, { rz: -Math.cos(a) * 0.9 });
    mesh.scale.set(0.42, 1.25, 0.25);
  }

  // Hanging lamp, which swings when something heavy lands
  const lamp = new THREE.Group();
  lamp.position.set(0.25, H, -0.75);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.6), matte({ color: '#3a2a22' })); cord.position.y = -0.3;
  const profile = [[0.05, 0], [0.12, -0.04], [0.3, -0.24], [0.33, -0.3]].map((p) => new THREE.Vector2(...p));
  const shade = new THREE.Mesh(new THREE.LatheGeometry(profile, 40), new THREE.MeshPhysicalMaterial({ color: look.lamp, roughness: 0.3, clearcoat: 0.6, side: THREE.DoubleSide }));
  shade.position.y = -0.58;
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 16), new THREE.MeshBasicMaterial({ color: look.night ? '#fff2c9' : '#fffaf0' })); bulb.position.y = -0.84;
  const glow = new THREE.PointLight('#ffd9a0', look.night ? 9 : 2.2, 7, 1.7); glow.position.y = -0.98;
  lamp.add(cord, shade, bulb, glow);
  room.add(lamp);
  return { room, lamp };
}
