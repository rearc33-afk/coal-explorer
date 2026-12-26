import * as THREE from 'three';

const mat = (color, extra = {}) => new THREE.MeshLambertMaterial({ color, ...extra });
const glow = color => new THREE.MeshBasicMaterial({ color });
function part(group, geo, material, x, y, z) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z); group.add(m); return m;
}
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const ball = r => new THREE.SphereGeometry(r, 16, 12);
function limb(group, x, y, w, len, material) {
  const pivot = new THREE.Group(); pivot.position.set(x, y, 0); group.add(pivot);
  part(pivot, box(w, len, w), material, 0, -len / 2, 0);
  return pivot;
}
// every model faces -z

export function miner() {
  // an 1850s miner: felt hat with a candle, braces over a linen shirt, neckerchief and beard
  const g = new THREE.Group();
  const trousers = mat(0x3b3128), shirt = mat(0x8d8069), skin = mat(0xa97a5c), boots = mat(0x1d130d), felt = mat(0x33261b), leather = mat(0x24160c), beard = mat(0x2c1d12);
  const cyl = (a, b, h) => new THREE.CylinderGeometry(a, b, h, 10);
  const legs = [-0.16, 0.16].map(x => { const l = limb(g, x, 0.88, 0.23, 0.88, trousers); part(l, box(0.27, 0.3, 0.38), boots, 0, -0.73, -0.05); return l; });
  part(g, cyl(0.34, 0.27, 0.72), shirt, 0, 1.22, 0).scale.z = 0.68;
  part(g, box(0.56, 0.09, 0.4), leather, 0, 0.9, 0);
  for (const x of [-0.17, 0.17]) { part(g, box(0.06, 0.68, 0.03), leather, x, 1.23, -0.225); part(g, box(0.06, 0.68, 0.03), leather, x, 1.23, 0.225); }
  part(g, box(0.44, 0.42, 0.22), mat(0x52432e), 0, 1.26, 0.33);
  const arms = [-0.42, 0.42].map(x => { const a = limb(g, x, 1.52, 0.17, 0.52, shirt); part(a, box(0.12, 0.25, 0.12), skin, 0, -0.63, 0); return a; });
  part(g, cyl(0.13, 0.17, 0.1), mat(0x6e1d17), 0, 1.6, 0);
  part(g, ball(0.19), skin, 0, 1.77, 0);
  part(g, ball(0.14), beard, 0, 1.68, -0.08).scale.set(1, 1.15, 0.85);
  for (const x of [-0.07, 0.07]) part(g, ball(0.022), glow(0x0c0806), x, 1.8, -0.18);
  part(g, cyl(0.34, 0.34, 0.03), felt, 0, 1.89, 0);
  part(g, cyl(0.17, 0.2, 0.2), felt, 0, 1.99, 0);
  part(g, cyl(0.022, 0.022, 0.1), mat(0xe5dcc0), 0, 1.96, -0.23);
  part(g, ball(0.028), glow(0xffc260), 0, 2.04, -0.23).scale.y = 1.6;
  const pick = new THREE.Group(); arms[1].add(pick); pick.position.set(0, -0.72, -0.15);
  part(pick, box(0.055, 0.055, 0.72), mat(0x5a3d24), 0, 0, -0.15);
  part(pick, box(0.6, 0.06, 0.07), mat(0x60646a), 0, 0, -0.49);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  g.userData = { legs, arms };
  return g;
}

export function faceCanvas() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = '#d9d6cc'; x.fillRect(0, 0, 256, 256);
  x.strokeStyle = 'rgba(70,40,45,.35)';
  for (let i = 0; i < 40; i++) { x.beginPath(); let px = Math.random() * 256, py = Math.random() * 256; x.moveTo(px, py);
    for (let j = 0; j < 4; j++) x.lineTo(px += Math.random() * 30 - 15, py += Math.random() * 25); x.stroke(); }
  const hole = (cx, cy, rx, ry, rot) => { x.fillStyle = '#0a0506'; x.beginPath(); x.ellipse(cx, cy, rx, ry, rot, 0, 7); x.fill(); };
  hole(88, 78, 17, 27, 0.5); hole(172, 112, 25, 11, -0.3);            // eyes that do not line up
  x.fillStyle = '#e8e2c8'; x.fillRect(86, 76, 4, 4);
  x.save(); x.translate(142, 186); x.rotate(-0.42);                  // crooked, half open mouth
  hole(0, 0, 62, 25, 0);
  x.fillStyle = '#cfc6a2';
  for (let i = -52; i < 52; i += 13) { x.beginPath(); x.moveTo(i, -18); x.lineTo(i + 9, -18); x.lineTo(i + 4, -4 - Math.random() * 9); x.fill();
    if (i < 10) { x.beginPath(); x.moveTo(i + 6, 19); x.lineTo(i + 15, 19); x.lineTo(i + 10, 6 + Math.random() * 6); x.fill(); } }
  x.strokeStyle = '#5a1f24'; x.lineWidth = 4; x.beginPath(); x.moveTo(58, 2); x.lineTo(96, -24); x.stroke();
  x.restore();
  return c;
}
function followerFace() { const t = new THREE.CanvasTexture(faceCanvas()); t.colorSpace = THREE.SRGBColorSpace; return t; }

export function follower() {
  const g = new THREE.Group();
  const suit = mat(0x0b0a0c), pale = mat(0xa9a598);
  const cyl = (a, b, h) => new THREE.CylinderGeometry(a, b, h, 9);
  const joint = (parent, x, y, top, bottom, len, material) => { const pivot = new THREE.Group(); pivot.position.set(x, y, 0); parent.add(pivot); part(pivot, cyl(top, bottom, len), material, 0, -len / 2, 0); return pivot; };
  const legs = [-0.13, 0.13].map(x => joint(g, x, 1.5, 0.09, 0.045, 1.5, suit));
  part(g, cyl(0.27, 0.14, 1.05), suit, 0, 1.98, 0).scale.z = 0.55;
  part(g, box(0.06, 0.6, 0.02), mat(0x35060a), 0, 2.12, -0.15);
  part(g, cyl(0.05, 0.07, 0.28), pale, 0, 2.6, 0);
  const arms = [-0.31, 0.31].map(x => {
    const a = joint(g, x, 2.43, 0.065, 0.04, 0.95, suit);
    const lower = joint(a, 0, -0.93, 0.042, 0.028, 0.95, suit);
    for (let i = -2; i <= 2; i++) { const f = joint(lower, i * 0.028, -0.95, 0.014, 0.003, 0.34 - Math.abs(i) * 0.04, pale); f.rotation.z = i * 0.13; f.rotation.x = -0.25; }
    a.rotation.z = Math.sign(x) * 0.05;
    return a;
  });
  const head = new THREE.Group(); head.position.set(0, 2.9, -0.02); head.rotation.z = 0.33; g.add(head);
  part(head, ball(0.27), pale, 0, 0, 0).scale.set(0.88, 1.3, 0.9);
  const face = part(head, new THREE.CircleGeometry(0.242, 28), new THREE.MeshLambertMaterial({ map: followerFace(), emissive: 0x1c1a18 }), 0, -0.01, -0.262);
  face.rotation.y = Math.PI; face.scale.set(0.95, 1.25, 1);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  g.userData = { legs, arms, head };
  return g;
}

export function spider() {
  const g = new THREE.Group();
  const body = mat(0x140f0d), dark = mat(0x2b1812), hair = mat(0x3a2a22);
  part(g, ball(0.55), body, 0, 0.75, 0.5).scale.set(1, 0.85, 1.3);
  for (let i = 0; i < 90; i++) { // bristles
    const v = new THREE.Vector3().randomDirection(); if (v.y < -0.2) continue;
    const h = part(g, new THREE.ConeGeometry(0.012, 0.16, 3), hair, v.x * 0.57, 0.75 + v.y * 0.49, 0.5 + v.z * 0.73);
    h.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v);
  }
  part(g, ball(0.34), dark, 0, 0.66, -0.3);
  for (const [x, y, r] of [[-0.14, 0.8, 0.055], [0.14, 0.8, 0.055], [-0.05, 0.87, 0.035], [0.05, 0.87, 0.035], [-0.23, 0.74, 0.03], [0.23, 0.74, 0.03]]) part(g, ball(r), glow(0xff1a10), x, y, -0.59);
  for (const x of [-0.11, 0.11]) { const fang = part(g, new THREE.ConeGeometry(0.045, 0.28, 6), mat(0xcfc0a0), x, 0.45, -0.57); fang.rotation.set(Math.PI + 0.35, 0, x); }
  const bone = (parent, a, b, r, material) => {
    const d = b.clone().sub(a);
    const m2 = part(parent, new THREE.CylinderGeometry(r * 0.6, r, d.length(), 6), material, 0, 0, 0);
    m2.position.copy(a).addScaledVector(d, 0.5); m2.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const legs = [];
  for (const side of [-1, 1]) for (let i = 0; i < 4; i++) {
    const hip = new THREE.Group(); hip.position.set(side * 0.22, 0.66, -0.3 + i * 0.2); g.add(hip);
    hip.rotation.y = side * (0.65 - i * 0.43);
    const knee = V(side * 0.72, 0.55, 0), ankle = V(side * 1.05, -0.05, 0), foot = V(side * 1.25, -0.66, 0);
    bone(hip, V(0, 0, 0), knee, 0.075, body); bone(hip, knee, ankle, 0.055, dark); bone(hip, ankle, foot, 0.035, body);
    part(hip, ball(0.07), dark, knee.x, knee.y, 0);
    legs.push(hip);
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  g.userData = { legs, spider: true };
  return g;
}
