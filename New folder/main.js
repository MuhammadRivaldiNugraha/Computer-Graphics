import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { TransformControls } from 'three/addons/controls/TransformControls.js';

const ANGGOTA = [
  { nama: 'Muhammad Rivaldi Nugraha Wigandi', foto: 'assets/Valdi.jpeg' },
  { nama: 'Moch Ardi Hermawan', foto: 'assets/foto2.jpg' },
];

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 200);
const orbit = new OrbitControls(camera, renderer.domElement);
orbit.enableDamping = true;
orbit.maxDistance = 45;

function canvasTex(w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  return t;
}
const floorTex = canvasTex(256, 256, (g) => {
  g.fillStyle = '#777a7e'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2500; i++) {
    const v = 90 + Math.random() * 60;
    g.fillStyle = `rgb(${v},${v},${v})`;
    g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  g.strokeStyle = '#55585c'; g.lineWidth = 3; g.strokeRect(0, 0, 256, 256);
}, 7, 6);
const brickTex = canvasTex(256, 256, (g) => {
  g.fillStyle = '#c9c2b5'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 8; y++)
    for (let x = -1; x < 4; x++) {
      g.fillStyle = y % 3 ? '#a6533c' : '#b25e44';
      g.fillRect(x * 64 + (y % 2) * 32 + 2, y * 32 + 2, 60, 28);
    }
}, 5, 2);

const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...extra });
function add(parent, geo, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}
const box = (p, w, h, d, m, x, y, z) => add(p, new THREE.BoxGeometry(w, h, d), m, x, y, z);
const cyl = (p, rt, rb, h, m, x, y, z, seg = 24) => add(p, new THREE.CylinderGeometry(rt, rb, h, seg), m, x, y, z);

const floor = add(scene, new THREE.PlaneGeometry(18, 15), mat(0xffffff, { map: floorTex }));
floor.rotation.x = -Math.PI / 2;
const wallMat = mat(0xffffff, { map: brickTex });
add(scene, new THREE.PlaneGeometry(18, 6), wallMat, 0, 3, -7.5);
add(scene, new THREE.PlaneGeometry(15, 6), wallMat, -9, 3, 0).rotation.y = Math.PI / 2;
add(scene, new THREE.PlaneGeometry(15, 6), wallMat, 9, 3, 0).rotation.y = -Math.PI / 2;

const signTex = canvasTex(1024, 160, (g) => {
  g.fillStyle = '#1d2b45'; g.fillRect(0, 0, 1024, 160);
  g.fillStyle = '#ffc14d'; g.font = 'bold 84px sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('BENGKEL MOBIL', 512, 84);
});
add(scene, new THREE.PlaneGeometry(7, 1.1), mat(0xffffff, { map: signTex }), 0, 5.1, -7.45);

const loader = new THREE.TextureLoader();
ANGGOTA.forEach((a, i) => {
  const x = (i - 0.5) * 3.2;
  box(scene, 1.9, 2.3, 0.08, mat(0x3b2a1a), x, 3.2, -7.45);
  const m = mat(0xffffff);
  add(scene, new THREE.PlaneGeometry(1.7, 2.1), m, x, 3.2, -7.39);
  loader.load(a.foto, (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    const r = (t.image.width / t.image.height) / (1.7 / 2.1);
    if (r > 1) { t.repeat.x = 1 / r; t.offset.x = (1 - 1 / r) / 2; }
    else { t.repeat.y = r; t.offset.y = (1 - r) / 2; }
    m.map = t; m.needsUpdate = true;
  });
  const label = canvasTex(512, 160, (g) => {
    g.fillStyle = '#eee'; g.fillRect(0, 0, 512, 160);
    g.fillStyle = '#111'; g.font = 'bold 52px sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const words = a.nama.split(' ');
    const half = Math.ceil(words.length / 2);
    const lines = words.length > 2 ? [words.slice(0, half).join(' '), words.slice(half).join(' ')] : [a.nama];
    lines.forEach((t, n) => g.fillText(t, 256, 80 + (n - (lines.length - 1) / 2) * 66, 490));
  });
  add(scene, new THREE.PlaneGeometry(2.4, 0.75), mat(0xffffff, { map: label }), x, 1.58, -7.44);
});

const objects = [];
function object(name, x, z, ry = 0) {
  const g = new THREE.Group();
  g.name = name;
  g.position.set(x, 0, z);
  g.rotation.y = ry;
  scene.add(g);
  objects.push(g);
  return g;
}
const black = mat(0x151515, { roughness: 0.9 });
const metal = mat(0xb8bec6, { metalness: 0.7, roughness: 0.35 });
const red = mat(0xc0392b, { metalness: 0.3, roughness: 0.35 });
const yellow = mat(0xe6a817);
const blue = mat(0x2760a8);

function tire(parent, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  add(g, new THREE.TorusGeometry(0.34, 0.16, 14, 28), black);
  cyl(g, 0.2, 0.2, 0.22, metal).rotation.x = Math.PI / 2;
  for (let i = 0; i < 3; i++) box(g, 0.34, 0.05, 0.26, black).rotation.z = (i * Math.PI) / 3;
  return g;
}

const lift = object('Lift Hidrolik', -2.5, -0.5);
const platform = new THREE.Group();
lift.add(platform);
for (const x of [-1.55, 1.55]) {
  box(lift, 0.3, 3, 0.4, blue, x, 1.5, 0);
  box(lift, 0.8, 0.08, 1, metal, x, 0.04, 0);
}
for (const x of [-0.95, 0.95]) box(platform, 1.1, 0.12, 0.3, yellow, x, 0.14, 0);
for (const x of [-0.5, 0.5]) box(platform, 0.25, 0.14, 2.4, yellow, x, 0.15, 0);

const car = object('Mobil', -2.5, -0.5);
const carBody = new THREE.Group();
car.add(carBody);
box(carBody, 2, 0.6, 3.9, red, 0, 0.72, 0);
box(carBody, 1.8, 0.65, 1.9, red, 0, 1.34, -0.35);
const glass = mat(0x8fd3ff, { metalness: 0.5, roughness: 0.1 });
box(carBody, 1.82, 0.42, 1.6, glass, 0, 1.38, -0.35);
box(carBody, 1.6, 0.42, 1.92, glass, 0, 1.38, -0.35);
box(carBody, 1.7, 0.12, 0.05, black, 0, 0.6, 1.97);
const headMat = mat(0xfff6c0, { emissive: 0xfff2a0, emissiveIntensity: 0 });
for (const x of [-0.7, 0.7]) {
  box(carBody, 0.35, 0.18, 0.06, headMat, x, 0.8, 1.96);
  box(carBody, 0.35, 0.16, 0.06, mat(0x7a0000), x, 0.82, -1.96);
}
for (const x of [-1, 1])
  for (const z of [-1.3, 1.3]) tire(carBody, x, 0.5, z).rotation.y = Math.PI / 2;
const hood = new THREE.Group();
hood.position.set(0, 1.03, 0.65);
carBody.add(hood);
box(hood, 1.85, 0.08, 1.25, red, 0, 0.03, 0.65);
box(carBody, 1.2, 0.08, 0.8, metal, 0, 1.03, 1.3);

const cabinet = object('Lemari Alat', 6.8, -6.6);
box(cabinet, 2.2, 1.9, 0.9, red, 0, 1.05, 0);
for (const x of [-0.9, 0.9]) cyl(cabinet, 0.1, 0.1, 0.12, black, x, 0.06, 0);
const drawers = [0.45, 0.95, 1.45].map((y) => {
  const d = new THREE.Group();
  d.position.set(0, y, 0.47);
  cabinet.add(d);
  box(d, 2, 0.42, 0.06, mat(0xa62f23), 0, 0, 0);
  box(d, 0.9, 0.06, 0.07, metal, 0, 0.08, 0.05);
  return d;
});

const bench = object('Meja Kerja', -6.5, -6.4);
const wood = mat(0x8b5a2b);
box(bench, 3.2, 0.15, 1.3, wood, 0, 1.1, 0);
for (const x of [-1.45, 1.45])
  for (const z of [-0.5, 0.5]) box(bench, 0.12, 1.05, 0.12, black, x, 0.52, z);
box(bench, 0.45, 0.25, 0.3, blue, -1.1, 1.3, 0.2);
cyl(bench, 0.03, 0.03, 0.7, metal, -1.1, 1.38, 0.3).rotation.z = Math.PI / 2;
for (let i = 0; i < 3; i++) {
  const z = -0.3 + i * 0.3;
  box(bench, 0.8, 0.04, 0.08, metal, 0.4, 1.2, z);
  add(bench, new THREE.TorusGeometry(0.09, 0.035, 8, 16), metal, 0.85, 1.21, z).rotation.x = Math.PI / 2;
}

const tires = object('Tumpukan Ban', -7.5, -1.5);
const stack = [0, 1, 2, 3].map((i) => {
  const t = tire(tires, 0, 0.17 + i * 0.32, 0);
  t.rotation.x = Math.PI / 2;
  return t;
});

const drums = object('Drum Oli', 7.6, -1.8);
[[0, 0, blue], [-0.2, 1.1, mat(0x2f7d4a)]].forEach(([x, z, m]) => {
  cyl(drums, 0.48, 0.48, 1.3, m, x, 0.65, z);
  for (const y of [0.3, 1]) add(drums, new THREE.TorusGeometry(0.49, 0.035, 8, 32), metal, x, y, z).rotation.x = Math.PI / 2;
});

const comp = object('Kompresor', 6.8, 2.5, -Math.PI / 2);
const compBody = new THREE.Group();
comp.add(compBody);
cyl(compBody, 0.45, 0.45, 1.7, yellow, 0, 0.65, 0).rotation.z = Math.PI / 2;
box(compBody, 0.7, 0.45, 0.55, black, 0, 1.3, 0);
const fan = new THREE.Group();
fan.position.set(0, 1.35, 0.32);
compBody.add(fan);
add(fan, new THREE.TorusGeometry(0.25, 0.04, 8, 24), metal);
box(fan, 0.48, 0.06, 0.04, metal, 0, 0, 0);
box(fan, 0.06, 0.48, 0.04, metal, 0, 0, 0);
for (const x of [-0.65, 0.65]) box(compBody, 0.15, 0.3, 0.6, black, x, 0.15, 0);

const lamp = object('Lampu Kerja', 2.2, 1.8);
cyl(lamp, 0.4, 0.45, 0.1, black, 0, 0.05, 0);
cyl(lamp, 0.05, 0.05, 2.2, metal, 0, 1.15, 0);
const head = new THREE.Group();
head.position.set(0, 2.3, 0);
lamp.add(head);
box(head, 0.6, 0.4, 0.25, yellow, 0, 0, 0);
const bulbMat = mat(0xffffff, { emissive: 0xfff0c0, emissiveIntensity: 0 });
box(head, 0.5, 0.3, 0.02, bulbMat, -0.0, 0, -0.14);
const spot = new THREE.SpotLight(0xfff0c0, 0, 14, 0.6, 0.4, 1);
spot.target.position.set(0, -1.4, -4);
head.add(spot, spot.target);
head.rotation.y = 0.9;

const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
const sun = new THREE.DirectionalLight(0xffffff, 2);
sun.position.set(6, 12, 8);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13 });
scene.add(hemi, sun);

const ceiling = [-4.5, 4.5].map((x) => {
  const l = new THREE.PointLight(0xffd9a0, 0, 18, 1);
  l.position.set(x, 4.6, -1);
  const m = mat(0x888888, { emissive: 0xffd9a0, emissiveIntensity: 0 });
  add(scene, new THREE.BoxGeometry(1.6, 0.1, 0.35), m, x, 4.75, -1).castShadow = false;
  cyl(scene, 0.02, 0.02, 1.2, black, x, 5.4, -1, 6);
  scene.add(l);
  return { l, m };
});

let night = false;
let lampOn = false;
function updateLight() {
  const k = +document.getElementById('intensity').value;
  const color = document.getElementById('color').value;
  scene.background = new THREE.Color(night ? 0x050914 : 0x9fc9ee);
  hemi.intensity = (night ? 0.15 : 1.2) * k;
  sun.intensity = (night ? 0.2 : 2) * k;
  sun.color.set(night ? 0x7f9cff : 0xffffff).multiply(new THREE.Color(color));
  hemi.color.set(color);
  for (const c of ceiling) {
    c.l.color.set(0xffd9a0).multiply(new THREE.Color(color));
    c.l.intensity = (night ? 8 : 0) * k;
    c.m.emissiveIntensity = night ? Math.min(k, 1) : 0;
  }
  spot.color.set(0xfff0c0).multiply(new THREE.Color(color));
  spot.intensity = lampOn ? 30 * k : 0;
  bulbMat.emissiveIntensity = lampOn ? 1 : 0;
}

const state = { lift: false, hood: false, drawer: false, spin: false, comp: false };
function act(obj) {
  if (obj === lift) state.lift = !state.lift;
  else if (obj === car) {
    state.hood = !state.hood;
    headMat.emissiveIntensity = state.hood ? 1.5 : 0;
  } else if (obj === cabinet) state.drawer = !state.drawer;
  else if (obj === tires) state.spin = !state.spin;
  else if (obj === comp) state.comp = !state.comp;
  else if (obj === lamp) { lampOn = !lampOn; updateLight(); }
  else if (obj === bench) obj.children[0].material.color.offsetHSL(0.12, 0, 0);
  else if (obj === drums) obj.children[0].material.color.offsetHSL(0.2, 0, 0);
}

const gizmo = new TransformControls(camera, renderer.domElement);
gizmo.setSize(0.8);
scene.add(gizmo);
gizmo.addEventListener('dragging-changed', (e) => (orbit.enabled = !e.value));

const home = objects.map((o) => ({ p: o.position.clone(), r: o.rotation.clone(), s: o.scale.clone() }));
let selected = null;
const pick = document.getElementById('pick');
pick.add(new Option('— klik benda —', ''));
objects.forEach((o, i) => pick.add(new Option(o.name, i)));

function select(obj) {
  selected = obj;
  pick.value = obj ? objects.indexOf(obj) : '';
  obj ? gizmo.attach(obj) : gizmo.detach();
}
pick.onchange = () => select(pick.value === '' ? null : objects[pick.value]);

document.querySelectorAll('[data-mode]').forEach((b) => {
  b.onclick = () => {
    gizmo.setMode(b.dataset.mode);
    document.querySelectorAll('[data-mode]').forEach((x) => x.classList.toggle('on', x === b));
  };
});
document.querySelectorAll('[data-t]').forEach((b) => {
  b.onclick = () => {
    if (!selected) return;
    const t = b.dataset.t;
    const d = t.endsWith('+') ? 1 : -1;
    if (t[0] === 'p') selected.position[t[1]] += d * 0.25;
    else if (t[0] === 'r') selected.rotation.y += d * Math.PI / 12;
    else selected.scale.multiplyScalar(d > 0 ? 1.1 : 1 / 1.1);
  };
});
document.getElementById('action').onclick = () => selected && act(selected);
document.getElementById('reset').onclick = () => {
  objects.forEach((o, i) => {
    o.position.copy(home[i].p);
    o.rotation.copy(home[i].r);
    o.scale.copy(home[i].s);
  });
};

const ray = new THREE.Raycaster();
const canvas = renderer.domElement;
function hit(e) {
  ray.setFromCamera(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1), camera);
  let o = ray.intersectObjects(objects, true)[0]?.object;
  while (o && !objects.includes(o)) o = o.parent;
  return o || null;
}
let down = [0, 0];
canvas.addEventListener('pointerdown', (e) => (down = [e.clientX, e.clientY]));
canvas.addEventListener('pointerup', (e) => {
  if (Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5 || gizmo.axis) return;
  select(hit(e));
});
canvas.addEventListener('dblclick', (e) => { const o = hit(e); if (o) act(o); });

function view(px, py, pz, ty = 1) {
  const f = Math.max(1, 1.3 / camera.aspect);
  orbit.target.set(0, ty, 0);
  camera.position.set(px * f, ty + (py - ty) * f, pz * f);
  orbit.update();
}
document.getElementById('vFront').onclick = () => view(0, 3, 21, 3);
document.getElementById('vTop').onclick = () => view(0, 23, 0.01, 0);
document.getElementById('vFree').onclick = () => view(10, 10, 15);
document.getElementById('dayNight').onclick = (e) => {
  night = !night;
  e.target.textContent = night ? 'Mode Siang' : 'Mode Malam';
  updateLight();
};
document.getElementById('toggle').onclick = () => document.getElementById('panel').classList.toggle('hide');
document.getElementById('intensity').oninput = updateLight;
document.getElementById('color').oninput = updateLight;
document.getElementById('shading').onchange = (e) => {
  scene.traverse((o) => {
    if (!o.isMesh || !o.material.isMeshStandardMaterial) return;
    o.material.flatShading = e.target.value === 'flat';
    o.material.wireframe = e.target.value === 'wire';
    o.material.needsUpdate = true;
  });
};
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

const keys = new Set();
addEventListener('keydown', (e) => {
  if (!['KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code) || e.ctrlKey || e.metaKey) return;
  e.preventDefault();
  keys.add(e.code);
});
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('blur', () => keys.clear());

const forward = new THREE.Vector3();
const side = new THREE.Vector3();
const step = new THREE.Vector3();
function walk(dt) {
  const f = keys.has('KeyW') - keys.has('KeyS');
  const r = keys.has('KeyD') - keys.has('KeyA');
  if (!f && !r) return;
  camera.getWorldDirection(forward).setY(0).normalize();
  side.crossVectors(forward, camera.up).normalize();
  step.set(0, 0, 0).addScaledVector(forward, f).addScaledVector(side, r).setLength(6 * dt);
  const t = orbit.target;
  step.x = THREE.MathUtils.clamp(t.x + step.x, -8.5, 8.5) - t.x;
  step.z = THREE.MathUtils.clamp(t.z + step.z, -7, 7) - t.z;
  t.add(step);
  camera.position.add(step);
}

const clock = new THREE.Clock();
let liftY = 0;
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05);
  walk(dt);
  const ease = (v, to) => v + (to - v) * Math.min(1, dt * 4);
  liftY = ease(liftY, state.lift ? 1.5 : 0);
  platform.position.y = liftY;
  const onLift = Math.hypot(car.position.x - lift.position.x, car.position.z - lift.position.z) < 0.8;
  carBody.position.y = ease(carBody.position.y, onLift ? (liftY * lift.scale.y) / car.scale.y : 0);
  hood.rotation.x = ease(hood.rotation.x, state.hood ? -1 : 0);
  drawers.forEach((d, i) => (d.position.z = ease(d.position.z, state.drawer ? 0.75 + i * 0.05 : 0.47)));
  if (state.spin) stack[3].rotation.z += dt * 4;
  if (state.comp) fan.rotation.z += dt * 15;
  compBody.position.x = state.comp ? Math.sin(clock.elapsedTime * 60) * 0.012 : 0;
  orbit.update();
  renderer.render(scene, camera);
});

if (innerWidth <= 600) document.getElementById('panel').classList.add('hide');
view(10, 10, 15);
updateLight();
