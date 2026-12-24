// Every toy, modelled in code. Each function returns a group centred on the toy's body.
import * as THREE from '../../vendor/three/three.module.min.js';

const V = (x, y) => new THREE.Vector2(x, y);
const plastic = (color, more = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.25, ...more });
const matte = (color, more = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...more });

function add(parent, geometry, material, [x, y, z] = [0, 0, 0], [sx, sy, sz] = [1, 1, 1], [rx, ry, rz] = [0, 0, 0]) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z); mesh.scale.set(sx, sy, sz); mesh.rotation.set(rx, ry, rz);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
const sphere = (r, detail = 40) => new THREE.SphereGeometry(r, detail, Math.round(detail * 0.7));

/** A pair of eyes that can look around and blink. They stay upright when the toy rolls. */
function eyes(group, y, z, size, gap = 1.15) {
  const face = new THREE.Group();
  face.position.set(0, y, z);
  const white = plastic('#ffffff', { roughness: 0.15 }), black = plastic('#15110f', { roughness: 0.1, clearcoat: 1 });
  const shine = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const pupils = [-1, 1].map((side) => {
    const eye = new THREE.Group();
    eye.position.x = side * size * gap;
    const ball = add(eye, sphere(size, 28), white); ball.castShadow = false;
    const pupil = new THREE.Group();
    add(pupil, sphere(size * 0.56, 20), black, [0, 0, size * 0.62]).castShadow = false;
    add(pupil, sphere(size * 0.17, 10), shine, [-size * 0.2, size * 0.24, size * 1.12]).castShadow = false;
    eye.add(pupil);
    face.add(eye);
    return pupil;
  });
  group.add(face);
  group.userData.face = face;
  group.userData.pupils = pupils;
}

function stripes(colors, size = 512) {
  const canvas = Object.assign(document.createElement('canvas'), { width: size, height: 64 }), c = canvas.getContext('2d');
  colors.forEach((color, i) => { c.fillStyle = color; c.fillRect((i * size) / colors.length, 0, size / colors.length + 1, 64); });
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/** Soft fur: a noisy bump map. */
function fur() {
  const canvas = Object.assign(document.createElement('canvas'), { width: 128, height: 128 }), c = canvas.getContext('2d');
  c.fillStyle = '#808080'; c.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 2600; i++) {
    const v = (i * 97) % 255;
    c.strokeStyle = `rgba(${v},${v},${v},.5)`;
    const x = (i * 61.7) % 128, y = (i * 37.3) % 128;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + ((i % 5) - 2), y + 4); c.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 2);
  return texture;
}

const MODELS = {
  feather(g) {
    const outline = new THREE.Shape();
    outline.moveTo(-0.44, 0);
    outline.bezierCurveTo(-0.3, 0.17, 0.2, 0.23, 0.5, 0.05);
    outline.bezierCurveTo(0.42, -0.04, 0.3, -0.04, 0.24, -0.1);
    outline.lineTo(0.18, -0.06); outline.lineTo(0.06, -0.15); outline.lineTo(0, -0.09);
    outline.bezierCurveTo(-0.15, -0.15, -0.34, -0.12, -0.44, 0);
    const vane = new THREE.ExtrudeGeometry(outline, { depth: 0.02, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.018, bevelSegments: 3, curveSegments: 24 });
    const body = new THREE.Group();
    add(body, vane, matte('#ff6b9a', { roughness: 0.6 }), [0, 0, -0.03]);
    const quill = new THREE.CatmullRomCurve3([[-0.62, -0.07, 0.02], [-0.4, 0, 0.03], [0, 0.045, 0.035], [0.44, 0.045, 0.02]].map((p) => new THREE.Vector3(...p)));
    add(body, new THREE.TubeGeometry(quill, 30, 0.014, 8), matte('#fff2dd'));
    const barb = matte('#ffa3c1');
    for (let i = 0; i < 9; i++) {
      add(body, new THREE.CapsuleGeometry(0.006, 0.1, 2, 6), barb, [-0.28 + i * 0.075, 0.075 + 0.02 * Math.sin(i / 2.5), 0.02], [1, 1, 1], [0, 0, -0.75]);
      add(body, new THREE.CapsuleGeometry(0.006, 0.07, 2, 6), barb, [-0.28 + i * 0.06, -0.045, 0.02], [1, 1, 1], [0, 0, 0.75]);
    }
    body.rotation.x = -0.25;
    g.add(body);
    eyes(g, 0.09, 0.1, 0.068);
  },

  beachball(g) {
    const turning = new THREE.Group();
    const skin = plastic('#ffffff', { map: stripes(['#ff5a47', '#fff6e6', '#ffc52e', '#fff6e6', '#2f9fe0', '#fff6e6']), roughness: 0.2, clearcoat: 1 });
    add(turning, sphere(0.42, 56), skin, [0, 0, 0], [1, 1, 1], [0.5, 0, 0.25]);
    g.add(turning);
    g.userData.turning = turning;
    eyes(g, 0.08, 0.37, 0.085);
  },

  duck(g) {
    const yellow = plastic('#ffc71f'), beak = plastic('#ff7a1f');
    add(g, sphere(0.3), yellow, [0.02, -0.08, 0], [1.08, 0.72, 0.86]);
    add(g, sphere(0.12), yellow, [0.31, 0.03, 0], [1.1, 0.75, 0.9], [0, 0, 0.7]);
    add(g, sphere(0.2), yellow, [-0.1, 0.2, 0.04]);
    for (const z of [-1, 1]) add(g, sphere(0.14), yellow, [0.09, -0.04, z * 0.22], [1.2, 0.7, 0.4], [0, 0, 0.3]);
    add(g, sphere(0.09), beak, [-0.16, 0.14, 0.23], [1.25, 0.42, 0.9]);
    add(g, sphere(0.08), beak, [-0.16, 0.115, 0.21], [1.05, 0.35, 0.85]);
    eyes(g, 0.26, 0.2, 0.055, 1.25);
    g.userData.face.position.x = -0.13;
  },

  teddy(g) {
    const bump = fur(), brown = matte('#b5713d', { bumpMap: bump, bumpScale: 2.5, roughness: 1 }), cream = matte('#f0cf9f', { bumpMap: bump, bumpScale: 2, roughness: 1 });
    add(g, sphere(0.27), brown, [0, -0.13, 0], [1, 1.02, 0.9]);
    add(g, sphere(0.19), cream, [0, -0.14, 0.115], [0.95, 1, 0.75]);
    add(g, sphere(0.23), brown, [0, 0.24, 0.02], [1.08, 0.96, 0.95]);
    for (const s of [-1, 1]) {
      add(g, sphere(0.085), brown, [s * 0.18, 0.42, 0]);
      add(g, sphere(0.055), cream, [s * 0.18, 0.42, 0.05]);
      add(g, sphere(0.1), brown, [s * 0.28, -0.02, 0.08], [0.85, 1.45, 0.9], [0, 0, s * 0.7]);
      add(g, sphere(0.12), brown, [s * 0.18, -0.31, 0.14], [0.95, 0.9, 1.3]);
      add(g, sphere(0.065), cream, [s * 0.18, -0.31, 0.27], [1, 1, 0.45]);
    }
    add(g, sphere(0.095), cream, [0, 0.18, 0.2], [1.2, 0.9, 0.8]);
    add(g, sphere(0.034), plastic('#3a1d12'), [0, 0.215, 0.275], [1.4, 1, 1]);
    eyes(g, 0.29, 0.21, 0.046, 1.9);
  },

  rubberball(g) {
    const turning = new THREE.Group();
    add(turning, sphere(0.27, 48), plastic('#f0432f', { roughness: 0.25 }));
    add(turning, new THREE.TorusGeometry(0.262, 0.022, 14, 60), plastic('#ffd23c'), [0, 0, 0], [1, 1, 1], [Math.PI / 2, 0.35, 0]);
    g.add(turning);
    g.userData.turning = turning;
    eyes(g, 0.09, 0.225, 0.066);
  },

  brick(g) {
    const shape = new THREE.Shape(), w = 0.31, h = 0.145;
    shape.moveTo(-w, -h); shape.lineTo(w, -h); shape.lineTo(w, h); shape.lineTo(-w, h); shape.closePath();
    const block = new THREE.ExtrudeGeometry(shape, { depth: 0.28, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 3 });
    add(g, block, matte('#c4502f', { bumpMap: fur(), bumpScale: 1.2 }), [0, 0, -0.14]);
    for (const x of [-0.17, 0, 0.17]) add(g, new THREE.CylinderGeometry(0.052, 0.052, 0.02, 24), matte('#7f2c18'), [x, 0.165, 0]);
    eyes(g, 0.03, 0.17, 0.06);
  },

  bowling(g) {
    const turning = new THREE.Group();
    add(turning, sphere(0.36, 56), plastic('#3b2a8c', { roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05 }));
    const hole = matte('#0b0720');
    for (const [x, y] of [[-0.07, 0.3], [0.07, 0.3], [0, 0.2]]) {
      const at = new THREE.Vector3(x, y, 0.16).normalize().multiplyScalar(0.352);
      add(turning, sphere(0.038, 16), hole, at.toArray(), [1, 1, 1]).castShadow = false;
    }
    g.add(turning);
    g.userData.turning = turning;
    eyes(g, 0.0, 0.325, 0.078);
  },

  anvil(g) {
    const outline = new THREE.Shape([
      V(-0.3, -0.28), V(0.3, -0.28), V(0.3, -0.2), V(0.15, -0.12), V(0.13, 0.02), V(0.24, 0.08), V(0.36, 0.1), V(0.36, 0.26),
      V(-0.28, 0.26), V(-0.56, 0.2), V(-0.44, 0.1), V(-0.22, 0.05), V(-0.13, 0), V(-0.15, -0.12), V(-0.3, -0.2),
    ]);
    const iron = new THREE.MeshStandardMaterial({ color: '#59616e', metalness: 0.75, roughness: 0.38 });
    add(g, new THREE.ExtrudeGeometry(outline, { depth: 0.26, bevelEnabled: true, bevelSize: 0.022, bevelThickness: 0.03, bevelSegments: 4 }), iron, [0.04, 0, -0.13]);
    eyes(g, 0.15, 0.17, 0.07);
  },
};

export function makeToy(name) {
  const group = new THREE.Group();
  MODELS[name](group);
  return group;
}
