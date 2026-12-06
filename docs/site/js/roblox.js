// Blocky "brick and stud" building kit for the VibeBlox 3D views.
// 1 world unit = 1 stud.
import * as THREE from 'three';

export const BRICK = {
  yellow: '#f5cd30', blue: '#0d69ac', green: '#4b974b', grey: '#a3a2a5', dark: '#636162', white: '#f2f3f3',
  black: '#27292c', red: '#c4281c', brown: '#7c5c46', wood: '#a0785a', sand: '#d7c59a', orange: '#da8541',
  lilac: '#a18bd6', teal: '#18a9a7', pink: '#b1569b', lime: '#a4bd47', sky: '#8fc6ee', cream: '#efe3c8',
  claude: '#d97757', codex: '#8c7ae6', skin: '#f5cd30'
};

function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

// One neutral stud tile. Materials tint it, so every colour shares the image.
let studImage = null;
function studCanvas() {
  if (studImage) return studImage;
  const c = canvas(64, 64), g = c.getContext('2d');
  g.fillStyle = '#ececec'; g.fillRect(0, 0, 64, 64);
  g.fillStyle = 'rgba(0,0,0,0.20)'; g.beginPath(); g.arc(34.5, 35.5, 19.5, 0, Math.PI * 2); g.fill();
  const grad = g.createLinearGradient(14, 12, 50, 52);
  grad.addColorStop(0, '#ffffff'); grad.addColorStop(1, '#cfcfcf');
  g.fillStyle = grad; g.beginPath(); g.arc(32, 32, 19, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#f3f3f3'; g.beginPath(); g.arc(32, 32, 14, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(0,0,0,0.05)'; g.lineWidth = 1; g.strokeRect(0.5, 0.5, 63, 63);
  studImage = c;
  return c;
}

const textures = new Map();
export function studTexture(rx, ry) {
  const key = rx.toFixed(2) + 'x' + ry.toFixed(2);
  if (textures.has(key)) return textures.get(key);
  const t = new THREE.CanvasTexture(studCanvas());
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  textures.set(key, t);
  return t;
}

const mats = new Map();
export function plastic(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (mats.has(key) && !opts.unique) return mats.get(key);
  const m = new THREE.MeshStandardMaterial({color, roughness: 0.62, metalness: 0.02, ...opts});
  delete m.unique;
  if (!opts.unique) mats.set(key, m);
  return m;
}

// A Roblox-like part. Studded faces get the stud tile repeated per stud.
export function part(w, h, d, color, {studs = 'top', cast = true, receive = true, opacity = 1, emissive} = {}) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const base = plastic(color, opacity < 1 ? {transparent: true, opacity} : emissive ? {emissive, emissiveIntensity: 0.6} : {});
  let material = base;
  if (studs) {
    const top = new THREE.MeshStandardMaterial({color, roughness: 0.6, metalness: 0.02, map: studTexture(w, d), bumpMap: studTexture(w, d), bumpScale: 0.6,
      transparent: opacity < 1, opacity});
    material = [base, base, top, studs === 'both' ? top : base, base, base];
  }
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = cast; mesh.receiveShadow = receive;
  return mesh;
}

export function cylinder(r, h, color, opts = {}) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 20), plastic(color, opts));
  mesh.castShadow = true; mesh.receiveShadow = true;
  return mesh;
}

export function roundRect(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

// Box with rounded edges. Extra grid rows near each edge are pushed onto
// spheres around the inner box, so edges and corners stay smooth.
const roundedCache = new Map();
export function roundedBox(w, h, d, r = 0.1, steps = 3) {
  const key = [w, h, d, r, steps].join('/');
  if (roundedCache.has(key)) return roundedCache.get(key);
  const n = steps * 2 + 1;
  const geo = new THREE.BoxGeometry(w, h, d, n, n, n);
  const pos = geo.attributes.position, nor = geo.attributes.normal;
  const half = [w / 2, h / 2, d / 2];
  const remap = (v, hh) => {
    const i = Math.round((v + hh) / (2 * hh) * n);
    if (i <= steps) return -hh + r * (1 - Math.cos(i / steps * Math.PI / 2));
    if (i >= n - steps) return hh - r * (1 - Math.cos((n - i) / steps * Math.PI / 2));
    return v;
  };
  const v = new THREE.Vector3(), inner = new THREE.Vector3(), dir = new THREE.Vector3();
  for (let k = 0; k < pos.count; k++) {
    v.set(remap(pos.getX(k), half[0]), remap(pos.getY(k), half[1]), remap(pos.getZ(k), half[2]));
    inner.set(THREE.MathUtils.clamp(v.x, -half[0] + r, half[0] - r), THREE.MathUtils.clamp(v.y, -half[1] + r, half[1] - r),
      THREE.MathUtils.clamp(v.z, -half[2] + r, half[2] - r));
    dir.copy(v).sub(inner);
    if (dir.lengthSq() > 1e-9) { dir.normalize(); v.copy(inner).addScaledVector(dir, r); nor.setXYZ(k, dir.x, dir.y, dir.z); }
    pos.setXYZ(k, v.x, v.y, v.z);
  }
  geo.computeBoundingSphere();
  roundedCache.set(key, geo);
  return geo;
}

// Classic Roblox head: a cylinder with rounded rims.
let headGeo = null;
function headGeometry() {
  if (headGeo) return headGeo;
  const R = 0.62, H = 1.22, c = 0.3, pts = [new THREE.Vector2(0, -H / 2)];
  for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + i / 8 * Math.PI / 2; pts.push(new THREE.Vector2(R - c + Math.cos(a) * c, -H / 2 + c + Math.sin(a) * c)); }
  for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI / 2; pts.push(new THREE.Vector2(R - c + Math.cos(a) * c, H / 2 - c + Math.sin(a) * c)); }
  pts.push(new THREE.Vector2(0, H / 2));
  headGeo = new THREE.LatheGeometry(pts, 40);
  return headGeo;
}

// Default smiling face, wrapped around the front of the head.
let faceTex = null;
function faceTexture() {
  if (faceTex) return faceTex;
  const c = canvas(256, 128), g = c.getContext('2d');
  g.fillStyle = '#141414';
  g.beginPath(); g.ellipse(106, 50, 8, 14, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(150, 50, 8, 14, 0, 0, Math.PI * 2); g.fill();
  g.lineWidth = 7; g.lineCap = 'round'; g.strokeStyle = '#141414';
  g.beginPath(); g.moveTo(96, 80); g.quadraticCurveTo(128, 112, 162, 76); g.stroke();
  faceTex = new THREE.CanvasTexture(c); faceTex.colorSpace = THREE.SRGBColorSpace; faceTex.anisotropy = 4;
  return faceTex;
}

function badgeTexture(symbol, color) {
  const c = canvas(128, 128), g = c.getContext('2d');
  g.fillStyle = 'rgba(255,255,255,0.92)'; roundRect(g, 26, 30, 76, 68, 14); g.fill();
  g.fillStyle = color; g.font = 'bold 46px Consolas, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(symbol, 64, 66);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// The classic head with its face, centred on the origin and looking towards +Z.
export function headMesh(skin = '#f5cd30') {
  const g = new THREE.Group();
  const skull = new THREE.Mesh(headGeometry(), smooth(skin)); skull.castShadow = true; skull.receiveShadow = true;
  const face = new THREE.Mesh(new THREE.CylinderGeometry(0.627, 0.627, 0.62, 24, 1, true, -0.95, 1.9),
    new THREE.MeshStandardMaterial({map: faceTexture(), transparent: true, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2}));
  face.position.y = -0.03;
  g.add(skull, face);
  return g;
}

export const SKINS = ['#c7c7c7', '#f5cd30', '#eac4a3', '#d7a77f', '#b07b56', '#7c5236', '#4e3424'];
export const HATS = {none: 'Aucun', cap: 'Casquette', beanie: 'Bonnet', headphones: 'Casque audio', glasses: 'Lunettes', hair: 'Cheveux', crown: 'Couronne'};

export function shadeHex(hex, k) {
  const c = new THREE.Color(hex);
  return '#' + (k < 0 ? c.lerp(new THREE.Color('#000'), -k) : c.lerp(new THREE.Color('#fff'), k)).getHexString();
}

function smooth(color) {
  return plastic(color, {roughness: 0.45});
}

function accessory(head, kind, color) {
  const g = new THREE.Group();
  const m = smooth(color), dark = smooth('#222428');
  const mesh = (geo, mat, x, y, z) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  if (kind === 'cap') {
    mesh(new THREE.SphereGeometry(0.66, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), m, 0, 0.3, 0).scale.y = 0.72;
    mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.06, 24, 1, false, -Math.PI / 2, Math.PI), m, 0, 0.32, 0.38).scale.z = 1.35;
  } else if (kind === 'beanie') {
    mesh(new THREE.SphereGeometry(0.67, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), m, 0, 0.26, 0);
    mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.24, 28), smooth(shadeHex(color, -0.18)), 0, 0.3, 0);
    mesh(new THREE.SphereGeometry(0.17, 12, 8), smooth('#f2f3f3'), 0, 0.96, 0);
  } else if (kind === 'headphones') {
    // The band goes over the top from one ear to the other (in the X-Y plane), clear of the rounded rim of the
    // head (corners reach 0.75 from the centre), and ends on the outer face of each ear cup.
    mesh(new THREE.TorusGeometry(0.82, 0.065, 10, 32, Math.PI), dark, 0, 0, 0);
    for (const s of [-1, 1]) {
      mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.2, 24), m, s * 0.72, 0, 0).rotation.z = Math.PI / 2;
      mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 20), dark, s * 0.84, 0, 0).rotation.z = Math.PI / 2;
    }
  } else if (kind === 'glasses') {
    for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(0.14, 0.035, 6, 18), dark, s * 0.23, 0.0, 0.64).scale.x = 1.15;
    mesh(new THREE.BoxGeometry(0.18, 0.04, 0.04), dark, 0, 0.03, 0.65);
  } else if (kind === 'hair') {
    mesh(new THREE.SphereGeometry(0.69, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), m, 0, 0.12, -0.04).scale.set(1, 0.85, 1.05);
    mesh(roundedBox(1.32, 0.55, 0.32, 0.12), m, 0, -0.05, -0.5);
  } else if (kind === 'crown') {
    const gold = plastic('#f5cd30', {roughness: 0.3, metalness: 0.4, side: THREE.DoubleSide});
    mesh(new THREE.CylinderGeometry(0.48, 0.44, 0.32, 5, 1, true), gold, 0, 0.72, 0);
    for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; mesh(new THREE.ConeGeometry(0.1, 0.24, 6), gold, Math.sin(a) * 0.46, 0.98, Math.cos(a) * 0.46); }
  }
  head.add(g);
  return g;
}

// Blocky R15 avatar (the default Roblox body). Origin at the feet, facing +Z.
// Joints: armL/armR (shoulders), elbowL/elbowR, legL/legR (hips), kneeL/kneeR.
export function avatar({skin = '#c7c7c7', shirt = '#c7c7c7', pants = '#c7c7c7', shoes = null, hat = 'none', hatColor = '#27292c',
                        symbol, symbolColor = '#333', torso, legs} = {}) {
  shirt = torso || shirt; pants = legs || pants;
  // Older callers passed a hat colour as `hat`.
  if (typeof hat === 'string' && hat.startsWith('#')) { hatColor = hat; hat = 'cap'; }
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  const meshes = [], mats = {shirt: [], pants: [], skin: []};
  const seg = (parent, w, h, d, kind, color, y, r = 0.1) => {
    const mesh = new THREE.Mesh(roundedBox(w, h - 0.04, d, r), smooth(color));
    mesh.castShadow = true; mesh.receiveShadow = true;
    mesh.position.y = y; parent.add(mesh); meshes.push(mesh);
    if (kind) mats[kind].push(mesh);
    return mesh;
  };
  const joint = (parent, x, y, z = 0) => { const p = new THREE.Group(); p.position.set(x, y, z); parent.add(p); return p; };
  // Torso: lower torso (belt line) and upper torso.
  seg(body, 2, 0.42, 1, 'pants', pants, 2.21, 0.09);
  const chest = seg(body, 2, 1.6, 1, 'shirt', shirt, 3.2, 0.12);
  if (symbol) {
    const decal = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), new THREE.MeshStandardMaterial({map: badgeTexture(symbol, symbolColor), transparent: true, roughness: 0.6}));
    decal.position.set(0, 0.1, 0.505); chest.add(decal);
  }
  // Head with its face.
  const head = joint(body, 0, 4.0);
  const skull = new THREE.Mesh(headGeometry(), smooth(skin)); skull.position.y = 0.63; skull.castShadow = true;
  head.add(skull); meshes.push(skull); mats.skin.push(skull);
  const face = new THREE.Mesh(new THREE.CylinderGeometry(0.627, 0.627, 0.62, 24, 1, true, -0.95, 1.9),
    new THREE.MeshStandardMaterial({map: faceTexture(), transparent: true, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2}));
  face.position.y = 0.6; head.add(face);
  const headTop = joint(head, 0, 0.63);
  if (hat && hat !== 'none') accessory(headTop, hat, hatColor);
  // Arms: shoulder, upper arm, elbow, lower arm, hand.
  const arm = side => {
    const shoulder = joint(body, side * 1.5, 3.6);
    seg(shoulder, 1, 1.0, 1, 'shirt', shirt, -0.1);
    const elbow = joint(shoulder, 0, -0.6);
    seg(elbow, 1, 0.7, 1, 'skin', skin, -0.35);
    const wrist = joint(elbow, 0, -0.7);
    seg(wrist, 1, 0.3, 1, 'skin', skin, -0.15, 0.08);
    return {shoulder, elbow, wrist};
  };
  // Legs: hip, upper leg, knee, lower leg, foot.
  const leg = side => {
    const hip = joint(body, side * 0.5, 2.0);
    seg(hip, 1, 0.9, 1, 'pants', pants, -0.45);
    const knee = joint(hip, 0, -0.9);
    seg(knee, 1, 0.8, 1, 'pants', pants, -0.4);
    seg(knee, 1, 0.3, 1, null, shoes || shadeHex(pants, 0.55), -0.95, 0.08);
    return {hip, knee};
  };
  const L = arm(-1), R = arm(1), LL = leg(-1), LR = leg(1);
  // A cup the avatar holds on coffee breaks.
  const cup = new THREE.Group();
  const mug = cylinder(0.26, 0.5, '#f8f8f8'); cup.add(mug);
  const coffee = cylinder(0.22, 0.04, '#5b3a1e'); coffee.position.y = 0.24; cup.add(coffee);
  cup.position.set(0, -0.25, 0.62); cup.visible = false; R.wrist.add(cup);
  const recolor = (kind, color) => { for (const m of mats[kind]) m.material = smooth(color); };
  return {root, body, head, armL: L.shoulder, armR: R.shoulder, elbowL: L.elbow, elbowR: R.elbow,
          legL: LL.hip, legR: LR.hip, kneeL: LL.knee, kneeR: LR.knee, cup, meshes, recolor};
}

export function textSprite(text, {size = 0.9, color = '#fff', stroke = 'rgba(0,0,0,0.75)', font = '700 52px "Segoe UI", sans-serif', bg = null, fg = null, pad = 18} = {}) {
  const probe = canvas(8, 8).getContext('2d'); probe.font = font;
  const w = Math.ceil(probe.measureText(text).width) + pad * 2 + 8, h = 84;
  const c = canvas(w, h), g = c.getContext('2d');
  g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (bg) {
    g.fillStyle = bg; roundRect(g, 4, 6, w - 8, h - 16, 22); g.fill();
    g.fillStyle = bg; g.beginPath(); g.moveTo(w / 2 - 10, h - 11); g.lineTo(w / 2 + 10, h - 11); g.lineTo(w / 2, h - 1); g.fill();
    g.fillStyle = fg || '#222'; g.fillText(text, w / 2, h / 2 - 4);
  } else {
    g.lineWidth = 9; g.strokeStyle = stroke; g.lineJoin = 'round'; g.strokeText(text, w / 2, h / 2);
    g.fillStyle = color; g.fillText(text, w / 2, h / 2);
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({map: tex, depthWrite: false, transparent: true}));
  sprite.scale.set(size * w / h, size, 1);
  sprite.renderOrder = 10;
  return sprite;
}

// A flat sign with text, used for pole boards.
export function signTexture(lines, {w = 512, h = 128, bg = '#222', fg = '#fff', accent = null} = {}) {
  const c = canvas(w, h), g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  if (accent) { g.fillStyle = accent; g.fillRect(0, h - 12, w, 12); }
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  const [title, sub] = Array.isArray(lines) ? lines : [lines];
  g.font = '800 ' + Math.round(h * (sub ? 0.36 : 0.46)) + 'px "Segoe UI", sans-serif';
  g.fillText(title, w / 2, sub ? h * 0.38 : h * 0.47, w - 24);
  if (sub) { g.globalAlpha = 0.8; g.font = '600 ' + Math.round(h * 0.2) + 'px "Segoe UI", sans-serif'; g.fillText(sub, w / 2, h * 0.74, w - 24); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

export function skyTexture() {
  const c = canvas(4, 256), g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#5aa6e6'); grad.addColorStop(0.55, '#a9d6f5'); grad.addColorStop(1, '#e8f4fc');
  g.fillStyle = grad; g.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
