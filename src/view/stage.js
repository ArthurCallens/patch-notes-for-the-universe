// Draws a world. It reads bodies and events, and never changes them.
import * as THREE from '../../vendor/three/three.module.min.js';
import { ROOM } from '../engine/world.js';
import { LOOKS } from './looks.js';
import { buildRoom, FRONT } from './room.js';
import { makeToy } from './toy-models.js';

const FOV = 26;

function disposeAll(root) {
  root.traverse((o) => {
    o.geometry?.dispose();
    o.shadow?.map?.dispose();
    for (const m of [o.material].flat()) if (m) { m.map?.dispose(); m.bumpMap?.dispose(); m.dispose(); }
  });
}

/** A soft studio around the room, so shiny toys have something to reflect. */
function reflections(renderer) {
  const scene = new THREE.Scene(), generator = new THREE.PMREMGenerator(renderer);
  scene.background = new THREE.Color('#8f8a86');
  const panel = (color, strength, w, h, x, y, z) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(strength), side: THREE.DoubleSide }));
    mesh.position.set(x, y, z); mesh.lookAt(0, 0, 0); scene.add(mesh);
  };
  panel('#fff4e0', 7, 4, 4, -5, 5, 4); panel('#dcecff', 2.5, 3, 6, 6, 1, 3); panel('#7a4a30', 0.8, 14, 14, 0, -6, 0);
  const { texture } = generator.fromScene(scene, 0.03);
  disposeAll(scene); generator.dispose();
  return texture;
}

const crackTexture = () => {
  const canvas = Object.assign(document.createElement('canvas'), { width: 256, height: 256 }), c = canvas.getContext('2d');
  c.strokeStyle = '#2a0f04'; c.lineCap = 'round';
  for (let i = 0; i < 11; i++) {
    let a = i * 0.571 + 0.3 * Math.sin(i * 5), x = 128, y = 128;
    const steps = 3 + (i % 3);
    for (let s = 0; s < steps; s++) {
      c.lineWidth = 7 - s * 1.5; c.beginPath(); c.moveTo(x, y);
      a += 0.6 * Math.sin(i * 3 + s * 7); x += Math.cos(a) * 25; y += Math.sin(a) * 25;
      c.lineTo(x, y); c.stroke();
    }
  }
  return new THREE.CanvasTexture(canvas);
};

export function createStage(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60);
  const scene = new THREE.Scene();
  scene.environment = reflections(renderer);
  scene.environmentIntensity = 0.55;
  const sun = new THREE.DirectionalLight('#fff', 3);
  sun.position.set(-2.6, 7.2, 6.4); sun.target.position.set(0, 1.6, -0.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, { left: -3.4, right: 3.4, top: 3.9, bottom: -3.4, near: 1, far: 16 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 5;
  const sky = new THREE.HemisphereLight('#ffffff', '#a86a45', 1);
  scene.add(sun, sun.target, sky);

  const string = new THREE.MeshStandardMaterial({ color: '#fff4dc', roughness: 1 });
  const stringShape = new THREE.CylinderGeometry(0.011, 0.011, 1, 8);
  const cracks = crackTexture();
  const puffShape = new THREE.SphereGeometry(1, 14, 10);
  let home = null, lamp = null, toys = new Map(), effects = [], lookName = '', shake = 0, swing = 0, swingSpeed = 0, clock = 0, base = new THREE.Vector3();

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const tan = Math.tan((FOV * Math.PI) / 360);
    const distance = Math.max((ROOM.height / 2 + 0.16) / tan, (ROOM.width / 2 + 0.12) / (tan * camera.aspect));
    base.set(0, ROOM.height / 2, FRONT + distance);
    camera.position.copy(base);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), point = new THREE.Vector3();

  function setLook(name) {
    if (name === lookName) return;
    lookName = name;
    const look = LOOKS[name];
    if (home) { scene.remove(home); disposeAll(home); }
    ({ room: home, lamp } = buildRoom(look));
    scene.add(home);
    scene.background = new THREE.Color(look.outside);
    sun.color.set(look.light); sun.intensity = look.power;
    sky.intensity = look.fill;
  }

  function clearToys() {
    for (const { group } of toys.values()) { scene.remove(group); disposeAll(group); }
    for (const e of effects) { scene.remove(e.mesh); e.mesh.material.dispose(); }
    toys = new Map(); effects = [];
  }

  function puff(x, y, weight, speed) {
    const count = Math.round(4 + weight * 12);
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(puffShape, new THREE.MeshStandardMaterial({ color: '#fff3df', transparent: true, roughness: 1 }));
      const side = i % 2 ? 1 : -1, reach = (0.5 + ((i * 37) % 10) / 9) * Math.min(1.4, speed / 5) * (0.35 + weight);
      mesh.position.set(x + side * 0.15, y + 0.05, 0.1 + ((i * 13) % 7) * 0.05);
      scene.add(mesh);
      effects.push({ mesh, age: 0, life: 0.65, vx: side * reach * 2.3, vy: 0.35 + ((i * 7) % 5) * 0.12, size: 0.05 + weight * 0.09 });
    }
  }

  function crack(x) {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.1), new THREE.MeshBasicMaterial({ map: cracks, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    mesh.position.set(x, 0.018, 0.05); mesh.rotation.x = -Math.PI / 2;
    scene.add(mesh);
    effects.push({ mesh, age: 0, life: 9, flat: true });
  }

  return {
    clearToys, setLook,
    /** Client pixels to a spot in the room. */
    toRoom(clientX, clientY) {
      const box = canvas.getBoundingClientRect();
      ray.setFromCamera({ x: ((clientX - box.left) / box.width) * 2 - 1, y: 1 - ((clientY - box.top) / box.height) * 2 }, camera);
      ray.ray.intersectPlane(plane, point);
      return { x: point.x, y: point.y };
    },
    /** A spot in the room to pixels inside the canvas. */
    toScreen(x, y) {
      point.set(x, y, 0).project(camera);
      return { x: ((point.x + 1) / 2) * canvas.clientWidth, y: ((1 - point.y) / 2) * canvas.clientHeight };
    },
    react(event) {
      if (event.type !== 'land' && event.type !== 'ceiling') return;
      const force = event.weight * Math.min(1, event.speed / 7), toy = toys.get(event.id);
      if (toy) { toy.squash = Math.min(0.42, 0.1 + event.speed * 0.045) * (event.type === 'land' ? 1 : 0.6); toy.squashSpeed = 0; }
      if (event.speed > 1) puff(event.x, event.y, event.weight, event.speed);
      if (force > 0.35) { shake = Math.max(shake, force * 0.16); swingSpeed += force * 1.8 * (event.x > 0 ? 1 : -1); }
      if (event.type === 'land' && force > 0.75 && event.speed > 6 && !event.bounced) crack(event.x);
    },

    /** glance: a spot the toys look at, or null. */
    draw(world, dt, glance = null) {
      clock += dt;
      const frozen = world.law.time({}, world) === 0;
      for (const b of world.bodies) {
        let toy = toys.get(b.id);
        if (!toy) {
          toy = { group: makeToy(b.toy), squash: 0, squashSpeed: 0, line: new THREE.Mesh(stringShape, string), blink: 1 + ((b.x * 7919) % 3 + 3) % 3 };
          toys.set(b.id, toy);
          scene.add(toy.group);
        }
        const { group } = toy, { face, pupils, turning } = group.userData;
        group.position.set(b.x, b.y, b.held ? 0.12 : 0);
        if (turning) turning.rotation.z = b.angle; else group.rotation.z = b.angle;

        // Rubbery squash and stretch
        toy.squashSpeed += (-toy.squash * 420 - toy.squashSpeed * 17) * dt;
        toy.squash += toy.squashSpeed * dt;
        const stretch = b.held || b.hung || frozen ? 0 : Math.min(0.14, Math.abs(b.vy) * 0.012);
        const tall = 1 - toy.squash + stretch;
        group.scale.set(1 / Math.sqrt(tall), tall, 1 / Math.sqrt(tall));
        group.position.y -= b.foot * toy.squash;

        // Eyes: follow the finger, widen when held or falling, blink now and then
        const scared = b.held || b.hung || Math.abs(b.vy) > 1.5;
        const tx = glance ? THREE.MathUtils.clamp((glance.x - b.x) * 0.5, -0.6, 0.6) : Math.sin(clock * 0.5 + b.x * 3) * 0.35;
        const ty = scared ? 0.4 : glance ? THREE.MathUtils.clamp((b.y - glance.y) * 0.4, -0.5, 0.5) : 0;
        for (const p of pupils) { p.rotation.y += (tx - p.rotation.y) * 0.15; p.rotation.x += (ty - p.rotation.x) * 0.15; }
        toy.blink -= dt;
        if (toy.blink < -0.12) toy.blink = 2 + Math.abs(Math.sin(clock * 9)) * 3;
        const size = scared ? 1.22 : 1;
        face.scale.set(size, toy.blink < 0 && !scared ? 0.12 : size, size);

        // Hung from a string before a prediction starts
        if (b.hung && !toy.line.parent) scene.add(toy.line);
        if (!b.hung && toy.line.parent) scene.remove(toy.line);
        if (b.hung) {
          const from = b.y + b.r * 0.6;
          toy.line.position.set(b.x, (ROOM.height + from) / 2, -0.02);
          toy.line.scale.y = ROOM.height - from;
        }
      }

      effects = effects.filter((e) => {
        e.age += dt;
        const t = e.age / e.life;
        if (t >= 1) { scene.remove(e.mesh); e.mesh.material.dispose(); if (e.flat) e.mesh.geometry.dispose(); return false; }
        if (e.flat) e.mesh.material.opacity = Math.min(1, (1 - t) * 3) * 0.75;
        else {
          e.mesh.position.x += e.vx * dt * (1 - t) ** 2; e.mesh.position.y += e.vy * dt * (1 - t);
          e.mesh.scale.setScalar(e.size * (0.5 + t * 1.3)); e.mesh.material.opacity = 0.85 * (1 - t);
        }
        return true;
      });

      swingSpeed += (-swing * 14 - swingSpeed * 0.7) * dt;
      swing += swingSpeed * dt;
      lamp.rotation.z = still.matches ? 0 : swing * 0.35 + Math.sin(clock * 0.9) * 0.012;
      shake *= Math.exp(-dt * 9);
      camera.position.copy(base);
      if (!still.matches) { camera.position.x += Math.sin(clock * 71) * shake; camera.position.y += Math.sin(clock * 93) * shake; }
      renderer.render(scene, camera);
    },
  };
}
