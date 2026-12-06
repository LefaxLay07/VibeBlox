// The VibeBlox HQ on the home page: the app's blocky avatars (roblox.js) in a dusk open space.
// Type a mission: the chef stands up, walks to the right agents, they think, wait for Studio, work,
// report back, and the chef writes the synthesis, like in the app.
import * as THREE from 'three';
import {part, cylinder, avatar, plastic, roundedBox, signTexture} from './roblox.js';

const host = document.querySelector('[data-qg]');
const tagsBox = document.querySelector('.tags');
const feedBox = document.querySelector('.feed');
const form = document.querySelector('#mission');
const input = form && form.querySelector('input');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

let renderer;
try {
  renderer = new THREE.WebGLRenderer({antialias: true, powerPreference: 'high-performance'});
} catch (e) {
  host.classList.add('fallback');
  throw e;
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.22;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
host.append(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#171310');
scene.fog = new THREE.Fog('#171310', 70, 150);
const camera = new THREE.PerspectiveCamera(36, 1, 0.5, 400);

// ---------- Light: dusk through the windows, warm sun, cool fill ----------
scene.add(new THREE.HemisphereLight('#ffe6d2', '#2b241f', 1.15));
const sun = new THREE.DirectionalLight('#ffcf9e', 2.6);
sun.position.set(26, 42, 22);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, {left: -40, right: 40, top: 30, bottom: -30, near: 5, far: 120});
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
scene.add(sun);
const fill = new THREE.DirectionalLight('#9db8ff', 0.55);
fill.position.set(-30, 18, 10);
scene.add(fill);

// ---------- Floor ----------
const base = part(130, 1, 100, '#36322d');
base.position.y = -0.5; scene.add(base);
const carpet = part(56, 0.3, 34, '#5c5047');
carpet.position.set(0, 0.15, -2); scene.add(carpet);
const aisle = part(56, 0.32, 3.4, '#6d5f52', {studs: 'top'});
aisle.position.set(0, 0.16, 5.6); scene.add(aisle);

// ---------- Back wall with dusk windows ----------
const wall = part(70, 18, 1.2, '#2a2420', {studs: false});
wall.position.set(0, 9, -19); scene.add(wall);
function duskTexture() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 256;
  const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#2b2350'); gr.addColorStop(0.45, '#a55a7a'); gr.addColorStop(0.75, '#f39a62'); gr.addColorStop(1, '#ffd29a');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
  for (let i = 0; i < 26; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.4 + Math.random() * 0.5) + ')'; g.fillRect(Math.random() * 64, Math.random() * 80, 1, 1); }
  g.fillStyle = '#1d1a24';  // far city blocks
  for (let x = 0; x < 64; x += 6) { const h = 14 + Math.random() * 30; g.fillRect(x, 256 - h, 5, h); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const dusk = new THREE.MeshBasicMaterial({map: duskTexture(), toneMapped: false});
for (let i = -3; i <= 3; i++) {
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(8, 11), dusk);
  pane.position.set(i * 9.6, 9.5, -18.35); scene.add(pane);
  const mull = part(0.6, 11.4, 0.4, '#151210', {studs: false});
  mull.position.set(i * 9.6 + 4.8, 9.5, -18.2); scene.add(mull);
}
const sill = part(70, 0.6, 1.4, '#3a322c', {studs: false});
sill.position.set(0, 3.7, -18.1); scene.add(sill);

// ---------- Floating logo cube ----------
function logoFace() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#ff7d1a'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#141010'; g.lineWidth = 30; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(70, 90); g.lineTo(130, 140); g.lineTo(80, 196); g.stroke();
  g.fillStyle = '#141010'; g.fillRect(150, 150, 48, 38);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const logo = new THREE.Mesh(roundedBox(5, 5, 5, 0.75, 4), [
  new THREE.MeshStandardMaterial({map: logoFace(), roughness: 0.5, emissive: '#ff6a10', emissiveIntensity: 0.15}),
  plastic('#c8541a', {roughness: 0.5}), plastic('#f7a46e', {roughness: 0.5}), plastic('#8a3a12'),
  plastic('#d9621f', {roughness: 0.5}), plastic('#c8541a')]);
logo.castShadow = true;
scene.add(logo);
const halo = new THREE.PointLight('#ff8a3d', 60, 30, 2);
scene.add(halo);

// ---------- Screens with scrolling code ----------
function codeCanvas(accent) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#100f0e'; g.fillRect(0, 0, 256, 512);
  const cols = [accent, '#eee9e1', '#aca49a', '#72d9df', '#a1c99b'];
  for (let y = 10; y < 512; y += 16) {
    let x = 12 + (Math.floor(Math.random() * 4)) * 14;
    const n = 1 + Math.floor(Math.random() * 4);
    for (let k = 0; k < n && x < 236; k++) {
      const w = 14 + Math.random() * 60;
      g.fillStyle = cols[Math.floor(Math.random() * cols.length)]; g.globalAlpha = 0.85;
      g.fillRect(x, y, Math.min(w, 244 - x), 6); x += w + 8;
    }
  }
  return c;
}
const codeImages = ['#f09b73', '#bdafe3', '#a1c99b'].map(codeCanvas);
function screenMaterial(i) {
  const t = new THREE.CanvasTexture(codeImages[i % codeImages.length]);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 0.5);
  t.offset.y = Math.random();
  return new THREE.MeshBasicMaterial({map: t, toneMapped: false});
}

// ---------- Poles, desks, agents ----------
const POLES = [
  {name: 'GAMEPLAY', sub: 'Scripts et logique', color: '#0d69ac', x: -15},
  {name: 'GRAPHISME', sub: 'Interfaces et images', color: '#8c7ae6', x: 0},
  {name: 'MODÉLISATION', sub: 'Blender et animations', color: '#4b974b', x: 15}];
const SEAT = 3.05, PATH_Z = 5.6;

function chair(x, z, facing) {
  const g = new THREE.Group();
  const seat = part(2.1, 0.4, 2.1, '#27292c', {studs: false}); seat.position.y = 1.3; g.add(seat);
  const back = part(2.1, 2.4, 0.35, '#27292c', {studs: false}); back.position.set(0, 2.7, -1.05); g.add(back);
  const leg = cylinder(0.16, 1.1, '#636162'); leg.position.y = 0.55; g.add(leg);
  const foot = cylinder(0.9, 0.15, '#636162'); foot.position.y = 0.1; g.add(foot);
  g.position.set(x, 0, z); g.rotation.y = facing; scene.add(g);
}

function plant(x, z) {
  const pot = cylinder(0.8, 1.4, '#a0785a'); pot.position.set(x, 0.7, z); scene.add(pot);
  for (let k = 0; k < 5; k++) {
    const leaf = part(0.9, 0.9 + Math.random(), 0.9, k % 2 ? '#4b974b' : '#5fae4f', {studs: false});
    leaf.position.set(x + (Math.random() - 0.5) * 1.2, 1.9 + Math.random() * 1.4, z + (Math.random() - 0.5) * 1.2);
    leaf.rotation.y = Math.random() * 3; scene.add(leaf);
  }
}

POLES.forEach((p, i) => {
  const desk = part(3.4, 0.3, 6.6, '#a0785a', {studs: 'top'});
  desk.position.set(p.x, 2.6, 0); scene.add(desk);
  for (const dx of [-1.4, 1.4]) for (const dz of [-3, 3]) {
    const leg = part(0.3, 2.45, 0.3, '#636162', {studs: false}); leg.position.set(p.x + dx, 1.22, dz); scene.add(leg);
  }
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(8, 2), new THREE.MeshBasicMaterial({
    map: signTexture([p.name, p.sub], {bg: '#1c1916', fg: '#eee9e1', accent: p.color}), side: THREE.DoubleSide, toneMapped: false}));
  sign.position.set(p.x, 10.4, 0); scene.add(sign);
  for (const s of [-1, 1]) {
    const wire = cylinder(0.04, 4.6, '#636162'); wire.position.set(p.x + s * 3.2, 13.7, 0); scene.add(wire);
  }
  plant(p.x + (i === 2 ? 5 : -5), -5.5);
});
plant(25, 4); plant(-25, 4);

// Coffee corner
const counter = part(6, 2.6, 2.4, '#efe3c8'); counter.position.set(-24, 1.3, -10); scene.add(counter);
const machine = part(1.6, 2.2, 1.4, '#27292c', {studs: false}); machine.position.set(-25, 3.7, -10); scene.add(machine);
const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.25, 0.1), new THREE.MeshBasicMaterial({color: '#a1c99b', toneMapped: false}));
lamp.position.set(-25, 4.2, -9.29); scene.add(lamp);

const AGENTS = [
  {name: 'Gabin', role: 'Gameplay', pole: 0, side: -1, shirt: '#0d69ac', pants: '#27292c', skin: '#eac4a3', hat: 'headphones', hatColor: '#d97757', job: 'Modifie le script serveur', did: 'logique serveur et sauvegarde des données'},
  {name: 'Nathan', role: 'Testeur', pole: 0, side: 1, shirt: '#18a9a7', pants: '#636162', skin: '#b07b56', hat: 'cap', hatColor: '#c4281c', job: 'Joue un test dans Studio', studio: true, did: 'test Play complet, filmé (0 problème)'},
  {name: 'Hugo', role: 'Graphiste UI', pole: 1, side: -1, shirt: '#8c7ae6', pants: '#27292c', skin: '#f5cd30', hat: 'beanie', hatColor: '#f09b73', job: 'Construit l’interface dans le labo', did: 'interface vérifiée sur PC et téléphone'},
  {name: 'Chloé', role: 'Images', pole: 1, side: 1, shirt: '#b1569b', pants: '#0d69ac', skin: '#d7a77f', hat: 'hair', hatColor: '#4e3424', job: 'Génère les images avec Codex', did: 'icône et miniatures dans le style du jeu'},
  {name: 'Léa', role: 'Modeleuse 3D', pole: 2, side: -1, shirt: '#4b974b', pants: '#7c5c46', skin: '#eac4a3', hat: 'glasses', hatColor: '#222', job: 'Construit le modèle dans Blender', did: 'modèle 3D texturé, importé dans Studio'},
  {name: 'Sacha', role: 'Animations', pole: 2, side: 1, shirt: '#da8541', pants: '#27292c', skin: '#7c5236', hat: 'none', job: 'Anime le modèle', studio: true, did: 'animation en boucle, vérifiée en jeu'}];

function makeTag(a, chef) {
  const el = document.createElement('div');
  el.className = 'tag' + (chef ? ' chef' : '');
  el.innerHTML = `<span class="ph idle"></span>${a.name} <small>· ${a.role}</small><span class="say"></span>`;
  tagsBox.append(el);
  return el;
}

function seatAgent(a, i) {
  const p = POLES[a.pole];
  a.x = p.x + a.side * SEAT; a.z = 0;
  a.body = avatar({skin: a.skin, shirt: a.shirt, pants: a.pants, hat: a.hat, hatColor: a.hatColor || '#27292c'});
  a.body.root.position.set(a.x, 0, a.z);
  a.facing = a.side < 0 ? Math.PI / 2 : -Math.PI / 2;
  a.body.root.rotation.y = a.facing;
  scene.add(a.body.root);
  chair(a.x, a.z, a.facing);
  // Monitor on the shared desk, screen towards the agent.
  const mx = p.x - a.side * 0.45;
  const mon = part(0.22, 1.55, 2.5, '#1b1a19', {studs: false}); mon.position.set(mx, 3.95, 0); scene.add(mon);
  const stand = part(0.2, 0.6, 0.3, '#636162', {studs: false}); stand.position.set(mx, 3.0, 0); scene.add(stand);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.35), screenMaterial(i));
  scr.position.set(mx + a.side * 0.12, 3.95, 0);
  scr.rotation.y = a.side < 0 ? -Math.PI / 2 : Math.PI / 2;
  scene.add(scr); a.screen = scr.material.map;
  const glow = new THREE.PointLight(i % 2 ? '#bdafe3' : '#f09b73', 3, 5, 2); glow.position.set(mx + a.side * 0.8, 3.9, 0); scene.add(glow);
  const kb = part(0.7, 0.12, 1.6, '#e8e8e8', {studs: false}); kb.position.set(p.x + a.side * 0.95, 2.82, 0); scene.add(kb);
  a.phase = 'idle'; a.pose = 'sit'; a.t0 = Math.random() * 10;
  a.tag = makeTag(a);
}
AGENTS.forEach(seatAgent);

// The chef: laptop desk at the back, facing the room.
const CHEF = {name: 'Margaux', role: 'Cheffe', skin: '#f5cd30', shirt: '#d97757', pants: '#27292c', hat: 'crown', x: 0, z: -11};
{
  CHEF.body = avatar({skin: CHEF.skin, shirt: CHEF.shirt, pants: CHEF.pants, hat: CHEF.hat});
  CHEF.body.root.position.set(CHEF.x, 0, CHEF.z);
  CHEF.facing = 0; scene.add(CHEF.body.root);
  chair(CHEF.x, CHEF.z, 0);
  const desk = part(7, 0.3, 3, '#7c5c46'); desk.position.set(0, 2.6, -8.6); scene.add(desk);
  for (const dx of [-3.2, 3.2]) { const l = part(0.4, 2.45, 2.6, '#5d4635', {studs: false}); l.position.set(dx, 1.22, -8.6); scene.add(l); }
  const lap = part(1.8, 0.1, 1.2, '#c7c7c7', {studs: false}); lap.position.set(0, 2.8, -8.2); scene.add(lap);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.2, 0.08), plastic('#c7c7c7')); lid.position.set(0, 3.35, -7.6); lid.rotation.x = 0.35; scene.add(lid);
  const ls = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.0), screenMaterial(0)); ls.position.set(0, 3.33, -7.66); ls.rotation.set(0.35, Math.PI, 0); scene.add(ls);
  CHEF.screen = ls.material.map;
  const board = new THREE.Mesh(new THREE.PlaneGeometry(10, 4.4), new THREE.MeshBasicMaterial({
    map: signTexture(['SPRINT DE LA SEMAINE', 'Boutique d’œufs · v14 · Discord'], {w: 1024, h: 420, bg: '#f2f3f3', fg: '#27292c', accent: '#f09b73'}), toneMapped: false}));
  board.position.set(0, 7.6, -17.55); board.material.color.set('#e7e3dc'); scene.add(board);
  CHEF.home = {x: CHEF.x, z: CHEF.z};
  CHEF.phase = 'idle'; CHEF.pose = 'sit'; CHEF.t0 = 0;
  CHEF.tag = makeTag(CHEF, true);
}
const ALL = [...AGENTS, CHEF];

// ---------- Poses ----------
function pose(a, dt, t) {
  const b = a.body, k = t + a.t0;
  if (a.pose === 'walk') {
    const s = Math.sin(k * 9);
    b.legL.rotation.x = s * 0.7; b.legR.rotation.x = -s * 0.7;
    b.kneeL.rotation.x = Math.max(0, -s) * 0.7; b.kneeR.rotation.x = Math.max(0, s) * 0.7;
    b.armL.rotation.x = -s * 0.6; b.armR.rotation.x = s * 0.6;
    b.elbowL.rotation.x = -0.3; b.elbowR.rotation.x = -0.3;
    b.body.position.y = Math.abs(Math.cos(k * 9)) * 0.18;
    b.head.rotation.y = 0;
  } else if (a.pose === 'stand') {
    for (const j of [b.legL, b.legR, b.kneeL, b.kneeR]) j.rotation.x = 0;
    b.armL.rotation.x = 0.05; b.armR.rotation.x = -0.9 + Math.sin(k * 6) * 0.25; b.elbowR.rotation.x = -0.9; b.elbowL.rotation.x = 0;
    b.body.position.y = 0;
  } else {
    b.legL.rotation.x = b.legR.rotation.x = -Math.PI / 2;
    b.kneeL.rotation.x = b.kneeR.rotation.x = Math.PI / 2;
    const busy = a.phase === 'working', think = a.phase === 'thinking' || a.phase === 'paused';
    const tap = busy ? 0.09 : think ? 0.03 : 0;
    b.armL.rotation.x = -0.95 + Math.sin(k * 22) * tap; b.armR.rotation.x = -0.95 + Math.sin(k * 22 + 1.7) * tap;
    b.elbowL.rotation.x = b.elbowR.rotation.x = -0.65;
    b.body.position.y = busy ? Math.abs(Math.sin(k * 11)) * 0.03 : 0;
    b.head.rotation.y = a.phase === 'idle' ? Math.sin(k * 0.6) * 0.35 : think ? Math.sin(k * 1.3) * 0.12 : 0;
    b.head.rotation.x = think ? -0.12 : 0;
  }
  if (a.screen && (a.phase === 'working' || a.phase === 'thinking')) a.screen.offset.y -= dt * (a.phase === 'working' ? 0.12 : 0.03);
}

// ---------- Walking ----------
function walk(a, dt) {
  if (!a.path || !a.path.length) return;
  const p = a.path[0], r = a.body.root.position;
  const dx = p.x - r.x, dz = p.z - r.z, d = Math.hypot(dx, dz), step = 7.5 * dt;
  const want = Math.atan2(dx, dz);
  let diff = want - a.body.root.rotation.y; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
  a.body.root.rotation.y += diff * Math.min(1, dt * 12);
  if (d <= step) { r.x = p.x; r.z = p.z; a.path.shift(); if (!a.path.length) { a.pose = a.arrivePose || 'stand'; a.done && a.done(); } }
  else { r.x += dx / d * step; r.z += dz / d * step; }
}
function goTo(a, points, arrivePose = 'stand') {
  return new Promise(res => { a.pose = 'walk'; a.path = points.slice(); a.arrivePose = arrivePose; a.done = res; });
}
function routeTo(from, to) {
  // Leave the desk area by the gap between pods, then follow the aisle.
  const gap = to.x < 0 ? -7.5 : 7.5;
  const pts = [];
  if (from.z < -2) pts.push({x: from.x, z: -5.5}, {x: gap, z: -5.5});
  pts.push({x: gap, z: PATH_Z}, to);
  return pts;
}
function backHome(from) {
  const gap = from.x < 0 ? -7.5 : 7.5;
  return [{x: gap, z: PATH_Z}, {x: gap, z: -5.5}, {x: 0, z: -5.5}, {x: CHEF.home.x, z: CHEF.home.z}];
}

// ---------- States, speech, feed ----------
const sleep = ms => new Promise(r => setTimeout(r, ms));
function setPhase(a, ph) { a.phase = ph; a.tag.querySelector('.ph').className = 'ph ' + ph; }
function say(a, text, ms = 2600) {
  const s = a.tag.querySelector('.say');
  s.textContent = text; a.tag.classList.add('speaking');
  clearTimeout(a.sayTimer); a.sayTimer = setTimeout(() => a.tag.classList.remove('speaking'), ms);
}
const esc = s => s.replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
function note(html, kind = '', ph = '') {
  if (!feedBox) return;
  const n = document.createElement('div');
  n.className = 'note ' + kind;
  n.innerHTML = (ph ? `<span class="ph ${ph}"></span>` : '') + `<div>${html}</div>`;
  feedBox.append(n);
  const all = [...feedBox.children];
  if (all.length > 4) { const old = all[0]; old.classList.add('out'); setTimeout(() => old.remove(), 500); }
}

// ---------- Missions ----------
const RULES = [
  [/mod[eè]le|3d|blender|[ée]p[ée]e|arme|œuf|oeuf|objet|d[ée]cor|coffre|statue|v[ée]hicule|pet\b|animal/i, ['Léa']],
  [/anim|danse|ouvre|ouverture|attaque|emote/i, ['Sacha']],
  [/interface|\bui\b|bouton|boutique|menu|hud|[ée]cran|inventaire|shop/i, ['Hugo']],
  [/ic[oô]ne|image|miniature|logo|affiche|banni[eè]re/i, ['Chloé']],
  [/script|code|bug|donn[ée]es|sauvegarde|serveur|robux|achat|logique|boutique|syst[eè]me|qu[eê]te|niveau|classement/i, ['Gabin']],
  [/test|teste|v[ée]rifie|t[ée]l[ée]phone|mobile|lag|plantage/i, ['Nathan']]];

function targetsFor(text) {
  const names = [];
  for (const [re, who] of RULES) if (re.test(text)) for (const n of who) if (!names.includes(n)) names.push(n);
  if (!names.length) names.push('Gabin');
  if (names.length === 1 && names[0] !== 'Nathan') names.push('Nathan');  // the chef always asks for a test
  return names.slice(0, 3).map(n => AGENTS.find(a => a.name === n));
}

let busy = false, auto = !still, lastUser = 0;
async function mission(text, fromUser) {
  if (busy) return;
  busy = true;
  if (fromUser) { auto = false; lastUser = Date.now(); }
  form.classList.add('sending');
  const who = targetsFor(text);
  const short = text.length > 70 ? text.slice(0, 68) + '…' : text;
  note(`<b>Toi</b> → Margaux : « ${esc(short)} »`, '', 'thinking');
  setPhase(CHEF, 'thinking');
  say(CHEF, 'Bien reçu ! Je découpe ta demande.');
  await sleep(1500);
  note(`Margaux crée la fiche de l’objet et confie <b>${who.length} parties</b> : ${who.map(a => a.name).join(', ')}`, '', 'working');
  setPhase(CHEF, 'working');
  CHEF.pose = 'stand';
  await sleep(300);
  const jobs = [];
  let studioBusy = null;
  for (const a of who) {
    await goTo(CHEF, routeTo(CHEF.body.root.position, {x: a.x + a.side * -0.2, z: 2.6}));
    CHEF.body.root.rotation.y = Math.atan2(a.x - CHEF.body.root.position.x, a.z - CHEF.body.root.position.z);
    say(CHEF, `${a.name}, une tâche pour toi !`, 2000);
    await sleep(700);
    say(a, 'Je m’y mets !', 1800);
    setPhase(a, 'thinking');
    jobs.push((async () => {
      await sleep(1600);
      if (a.studio && studioBusy) {
        setPhase(a, 'paused');
        note(`<b>${a.name}</b> attend son tour dans Studio (${studioBusy} l’utilise)`, '', 'paused');
        await sleep(2600);
      }
      if (a.studio) studioBusy = a.name;
      setPhase(a, 'working');
      note(`<b>${a.name}</b> · ${a.job}`, '', 'working');
      await sleep(3800 + Math.random() * 2200);
      if (studioBusy === a.name) studioBusy = null;
      setPhase(a, 'idle');
      say(a, 'Fini ! Compte rendu envoyé.', 2200);
      note(`✓ <b>${a.name}</b> a terminé · compte rendu envoyé à Margaux`, 'done');
      return a;
    })());
    await sleep(400);
  }
  await goTo(CHEF, backHome(CHEF.body.root.position), 'sit');
  CHEF.body.root.rotation.y = 0;
  setPhase(CHEF, 'idle');
  const done = await Promise.all(jobs);
  setPhase(CHEF, 'thinking');
  await sleep(1400);
  setPhase(CHEF, 'idle');
  say(CHEF, 'Synthèse prête, regarde ta notification !', 3200);
  note(`<b>Synthèse · ce qui a été fait</b><br>${done.map(a => '• ' + a.did.charAt(0).toUpperCase() + a.did.slice(1)).join('<br>')}`, 'sum', 'working');
  setTimeout(() => { const last = feedBox && feedBox.lastElementChild; if (last) last.querySelector('.ph') && (last.querySelector('.ph').className = 'ph idle'); }, 3000);
  form.classList.remove('sending');
  busy = false;
}

// Demo missions typed by themselves until the visitor takes over.
const DEMO = ['Ajoute une boutique d’œufs avec 3 raretés', 'Crée une épée de feu pour le donjon',
  'Fais l’icône du jeu et 3 miniatures', 'Ajoute une animation d’ouverture au coffre', 'Teste le tutoriel sur téléphone'];
let demoIndex = 0;
async function typeDemo() {
  const text = DEMO[demoIndex++ % DEMO.length];
  input.value = '';
  for (const ch of text) { if (!auto) return; input.value += ch; await sleep(38 + Math.random() * 40); }
  await sleep(500);
  if (!auto) return;
  input.value = '';
  mission(text, false);
}
if (form) {
  form.addEventListener('submit', e => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text || busy) return;
    input.value = '';
    mission(text, true);
  });
  input.addEventListener('focus', () => { auto = false; lastUser = Date.now(); });
  input.addEventListener('input', () => { auto = false; lastUser = Date.now(); });
  document.querySelectorAll('.ideas [data-m]').forEach(b => b.addEventListener('click', () => {
    auto = false;
    if (busy) { input.value = b.dataset.m; return; }
    mission(b.dataset.m, true);
  }));
}
// Ambient life: someone is always doing something.
setInterval(() => {
  if (busy) return;
  const a = AGENTS[Math.floor(Math.random() * AGENTS.length)];
  if (a.phase === 'idle' && Math.random() < 0.5) { setPhase(a, 'thinking'); setTimeout(() => !busy && setPhase(a, 'idle'), 2500); }
}, 3500);

// ---------- Camera, resize, render loop ----------
const target = new THREE.Vector3(1, 3.2, -3);
const mouse = {x: 0, y: 0, sx: 0, sy: 0};
addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1; }, {passive: true});
let W = 1, H = 1, narrow = false;
function resize() {
  W = host.clientWidth; H = host.clientHeight;
  narrow = W < 900;
  renderer.setSize(W, H, false);
  camera.aspect = W / H;
  camera.fov = narrow ? 52 : 36;
  // Push the office to the right of the copy on a wide screen, up on a phone.
  target.set(narrow ? 0 : 1, narrow ? 4.5 : 3.2, narrow ? -9 : -3);
  if (narrow) camera.clearViewOffset();
  else camera.setViewOffset(W, H, -W * 0.13, H * 0.03, W, H);
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(host);
resize();

const v = new THREE.Vector3();
function placeTags() {
  for (const a of ALL) {
    v.copy(a.body.root.position); v.y += (a.pose === 'sit' ? 6.3 : 6.6) + a.body.body.position.y;
    v.project(camera);
    const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H;
    const hidden = v.z > 1 || x < -60 || x > W + 60 || y < (narrow ? 70 : 40) || y > H - 20;
    a.tag.style.opacity = hidden ? 0 : 1;
    a.tag.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`;
  }
}

let visible = true, last = performance.now(), t = 0, idleSince = performance.now();
new IntersectionObserver(es => { visible = es[0].isIntersecting; }, {threshold: 0}).observe(host);
function frame(now) {
  requestAnimationFrame(frame);
  if (!visible || document.hidden) { last = now; return; }
  const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
  mouse.sx += (mouse.x - mouse.sx) * Math.min(1, dt * 3); mouse.sy += (mouse.y - mouse.sy) * Math.min(1, dt * 3);
  const az = (still ? 0.22 : 0.22 + Math.sin(t * 0.07) * 0.22) + mouse.sx * 0.12;
  const el = 0.44 + mouse.sy * 0.05, dist = narrow ? 56 : 62;
  camera.position.set(target.x + Math.sin(az) * Math.cos(el) * dist, target.y + Math.sin(el) * dist, target.z + Math.cos(az) * Math.cos(el) * dist);
  camera.lookAt(target);
  logo.position.set(25, 14 + Math.sin(t * 1.2) * 0.8, -15);
  logo.rotation.set(0.12, Math.PI / 4 + Math.sin(t * 0.5) * 0.35, 0);
  halo.position.set(23, 11, -11);
  for (const a of ALL) { walk(a, dt); pose(a, dt, t); }
  placeTags();
  renderer.render(scene, camera);
}
requestAnimationFrame(frame);

// Demo loop: a mission types itself every few seconds while the visitor only watches.
(async function demoLoop() {
  await sleep(2200);
  for (;;) {
    if (!auto && !still && Date.now() - lastUser > 25000 && document.activeElement !== input) auto = true;
    if (auto && !busy && visible && !document.hidden) await typeDemo();
    while (busy) await sleep(500);
    await sleep(4500);
  }
})();
