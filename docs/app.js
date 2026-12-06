/* The VibeBlox phone app. It reads and writes the private repository "vibeblox-telephone" of the user (one
   conversation issue per project, written by VibeBlox's GitHub App) with a token of the user limited to it, and asks
   the phone for notifications that VibeBlox, on the PC, triggers (Web Push). No server of ours: GitHub only. */
'use strict';

const API = 'https://api.github.com';
const WEB = 'https://github.com';
const POLL_HOME = 8000;
const POLL_CHAT = 5000;
const PHOTO_SIDE = 1600;
const $ = (s, r = document) => r.querySelector(s);

let cfg = null;
let threads = new Map();        // issue number -> {number, name, general, updated, last, unread}
const etags = {};
const cache = {};
let current = 0;                // open conversation (issue number), 0 = list
let pollTimer = 0;
let installPrompt = null;
let pendingPhoto = null;
const watching = new Map();     // comment id -> {until} : waiting for VibeBlox's reaction
const photoUrls = new Map();

/* ---------- Settings ---------- */

function read(key, fallback) {
  try { const v = JSON.parse(localStorage.getItem(key)); return v === null ? fallback : v; } catch (e) { return fallback; }
}
function write(key, value) { localStorage.setItem(key, JSON.stringify(value)); }

function safeBase(url, fallback) {
  if (!url) return fallback;
  try {
    const u = new URL(url);
    if (u.protocol === 'https:' || (u.protocol === 'http:' && ['127.0.0.1', 'localhost'].includes(u.hostname))) {
      return u.origin + u.pathname.replace(/\/+$/, '');
    }
  } catch (e) { /* refused below */ }
  return fallback;
}

/* The QR code opens this page with « #r=owner/repo&t=token&k=push key&v=version ». */
function pairing(text) {
  const at = String(text || '').indexOf('#');
  if (at < 0) return null;
  const p = new URLSearchParams(String(text).slice(at + 1));
  const repo = p.get('r') || '', token = p.get('t') || '', key = p.get('k') || '';
  if (!/^[A-Za-z0-9-]{1,39}\/[A-Za-z0-9._-]{1,100}$/.test(repo)) return null;
  if (!/^github_pat_[A-Za-z0-9_]{20,255}$/.test(token)) return null;
  if (!/^[A-Za-z0-9_-]{80,90}$/.test(key)) return null;
  return {repo, token, key, v: parseInt(p.get('v') || '0', 10) || 0,
    api: safeBase(p.get('a'), API), web: safeBase(p.get('w'), WEB)};
}

async function useConfig(next) {
  const old = cfg;
  cfg = Object.assign({}, old || {}, next);
  if (!cfg.device) cfg.device = randomId();
  if (!cfg.name) cfg.name = deviceName();
  write('vb-cfg', cfg);
  await VB.store.set('cfg', {repo: cfg.repo, token: cfg.token, api: cfg.api});
  if (old && old.repo !== cfg.repo) {
    threads = new Map();
    write('vb-read', {});
    write('vb-threads', []);
  }
}

function acceptPairing(text) {
  const found = pairing(text);
  if (!found) return false;
  if (cfg && cfg.repo === found.repo && cfg.token === found.token && cfg.key === found.key) return true;
  if (cfg && cfg.repo === found.repo && found.v && cfg.v && found.v < cfg.v) return true;   // an older QR code
  useConfig(found);
  return true;
}

function randomId() {
  const a = new Uint8Array(12);
  crypto.getRandomValues(a);
  return btoa(String.fromCharCode(...a)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function deviceName() {
  const ua = navigator.userAgent;
  if (/iPhone/.test(ua)) return 'iPhone';
  if (/iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'iPad';
  const m = ua.match(/Android[^;)]*;\s*([^;)]+?)(?:\sBuild|\))/);
  if (m && m[1] && !/^(K|wv)$/.test(m[1].trim())) return m[1].trim().slice(0, 40);
  if (/Android/.test(ua)) return 'Android';
  return 'Navigateur';
}

const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const ios = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

/* ---------- GitHub ---------- */

class Refused extends Error {}

async function gh(path, {method = 'GET', body = null, etag = null, raw = false} = {}) {
  const headers = {Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json',
    Authorization: 'Bearer ' + cfg.token, 'X-GitHub-Api-Version': '2022-11-28'};
  if (body) headers['Content-Type'] = 'application/json';
  if (etag) headers['If-None-Match'] = etag;
  let reply;
  try {
    reply = await fetch(cfg.api + path, {method, headers, body: body ? JSON.stringify(body) : null, cache: 'no-store'});
  } catch (e) {
    online(false);
    throw e;
  }
  online(true);
  if (reply.status === 304) return {status: 304, data: null, headers: reply.headers};
  if (reply.status === 401) {
    banner('auth', '<b>GitHub refuse le jeton de l’appli</b> (expiré ou supprimé). Dans VibeBlox › Paramètres › Téléphone, ' +
      'touche « Changer de jeton », puis scanne le nouveau QR code.', 'warn');
    throw new Refused('401');
  }
  if (!reply.ok) {
    const text = await reply.text().catch(() => '');
    throw new Error(`GitHub ${reply.status} ${text.slice(0, 120)}`);
  }
  const data = raw ? await reply.blob() : (reply.status === 204 ? null : await reply.json());
  return {status: reply.status, data, headers: reply.headers};
}

/* GET with its etag: an unchanged answer is free, and gives back what was read before. */
async function cached(path) {
  const r = await gh(path, {etag: etags[path]});
  if (r.status === 304) return cache[path];
  const tag = r.headers.get('ETag');
  if (tag) { etags[path] = tag; cache[path] = r.data; }
  return r.data;
}

function online(yes) {
  const net = $('#net');
  if (net) net.hidden = yes;
}

/* ---------- Conversations ---------- */

function lastRead() { return read('vb-read', {}); }
function markRead(number, id) {
  const r = lastRead();
  if (!r[number] || r[number] < id) { r[number] = id; write('vb-read', r); }
}

async function loadThreads() {
  const issues = await cached(`/repos/${cfg.repo}/issues?state=open&sort=updated&direction=desc&per_page=100`) || [];
  const names = {};
  for (const issue of issues) {
    if (VB.isStats(issue)) { await takeStats(issue); continue; }
    const t = VB.thread(issue);
    if (!t || issue.pull_request) continue;
    const old = threads.get(issue.number) || {};
    threads.set(issue.number, Object.assign(old, {number: issue.number, name: t.name, general: t.general,
      icon: t.icon || '', updated: issue.updated_at}));
    names[issue.number] = t.name;
  }
  await VB.store.set('threads', names);
}

/* The game's icon (icons/… of the repository, put there by VibeBlox from the game's Roblox page), kept as a data
   address so that the list shows it without network too. */
const icons = read('vb-icons', {});
const iconsLoading = new Set();

function avatar(t, el) {
  el.className = 'avatar' + (t.general ? ' general' : '');
  el.style.background = '';
  el.replaceChildren();
  if (t.general) { el.textContent = '📱'; return el; }
  const url = t.icon && icons[t.icon];
  if (url) {
    const img = document.createElement('img');
    img.alt = '';
    img.src = url;
    el.classList.add('has-icon');
    el.append(img);
    return el;
  }
  el.textContent = (t.name.trim()[0] || '?').toUpperCase();
  el.style.background = color(t.name);
  if (t.icon) loadIcon(t.icon);
  return el;
}

async function loadIcon(path) {
  if (!/^icons\/[A-Za-z0-9._-]{1,120}$/.test(path) || icons[path] || iconsLoading.has(path) || !cfg) return;
  iconsLoading.add(path);
  try {
    const r = await gh(`/repos/${cfg.repo}/contents/${path}`, {raw: true});
    if (r.data.size > 300000) return;
    const url = await new Promise((ok, ko) => {
      const f = new FileReader();
      f.onload = () => ok(String(f.result));
      f.onerror = () => ko(f.error);
      f.readAsDataURL(r.data);
    });
    const ext = path.split('.').pop();
    if (!['png', 'jpg', 'webp', 'gif'].includes(ext) || !url.includes(';base64,')) return;
    icons[path] = `data:image/${ext === 'jpg' ? 'jpeg' : ext};base64,${url.split(';base64,')[1]}`;
    // Only the icons of the conversations that still exist are kept.
    const used = new Set([...threads.values()].map((t) => t.icon)
      .concat(statsData ? [...(statsData.games || []), ...(statsData.missing || [])].map((g) => g.icon) : []).filter(Boolean));
    for (const k of Object.keys(icons)) if (!used.has(k)) delete icons[k];
    try { write('vb-icons', icons); } catch (e) { /* full: shown this time only */ }
    if (current) renderChatHead(); else renderHome();
    renderStats(true);
  } catch (e) { /* letter until next time */ } finally { iconsLoading.delete(path); }
}

async function loadLatest() {
  const list = await cached(`/repos/${cfg.repo}/issues/comments?sort=created&direction=desc&per_page=100`) || [];
  const seen = lastRead();
  const counts = {};
  const last = {};
  for (const c of list) {
    const n = VB.issueOf(c);
    if (!threads.has(n) || VB.isMarker(c)) continue;
    if (!last[n]) last[n] = c;
    if (VB.isBot(c) && c.id > (seen[n] || 0)) counts[n] = (counts[n] || 0) + 1;
  }
  for (const [n, t] of threads) {
    t.last = last[n] || t.last || null;
    t.unread = n === current ? 0 : (counts[n] || 0);
  }
  if (list.length) {
    const top = Math.max(...list.filter(VB.isBot).map((c) => c.id), 0);
    const notified = (await VB.store.get('notified')) || 0;
    if (top > notified && document.visibilityState === 'visible') await VB.store.set('notified', top);
  }
}

function color(name) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.codePointAt(0)) % 360;
  return `hsl(${h} 62% 62%)`;
}

function when(iso, long) {
  const d = new Date(iso);
  if (isNaN(d)) return '';
  const now = new Date();
  const time = d.toLocaleTimeString('fr-FR', {hour: '2-digit', minute: '2-digit'});
  if (d.toDateString() === now.toDateString()) return time;
  const y = new Date(now); y.setDate(now.getDate() - 1);
  if (d.toDateString() === y.toDateString()) return long ? 'hier ' + time : 'hier';
  const date = d.toLocaleDateString('fr-FR', {day: 'numeric', month: 'short'});
  return long ? `${date} ${time}` : date;
}

function preview(c) {
  if (!c) return 'Pas encore de message';
  const m = VB.isBot(c) ? VB.meta(c.body) : null;
  const h = VB.head(m);
  const text = VB.plain(VB.body(c));
  if (!VB.isBot(c)) return 'Toi : ' + text;
  if (m && m.kind === 'form' && m.question) return `❓ ${m.agent || ''} : ${VB.plain(m.question)}`;
  return h ? `${h.icon} ${[h.who, h.what].filter(Boolean).join(' ')} · ${text}` : text;
}

function renderHome() {
  const list = $('#threads');
  const items = [...threads.values()].sort((a, b) => (a.general - b.general) ||
    String((b.last && b.last.created_at) || b.updated).localeCompare(String((a.last && a.last.created_at) || a.updated)));
  list.replaceChildren(...items.map((t) => {
    const li = document.createElement('li');
    if (t.unread) li.className = 'unread';
    const av = avatar(t, document.createElement('div'));
    const info = document.createElement('div');
    info.className = 'info';
    const top = document.createElement('div');
    top.className = 'top';
    const name = document.createElement('span');
    name.className = 'name';
    name.textContent = t.name;
    const time = document.createElement('span');
    time.className = 'time';
    time.textContent = when((t.last && t.last.created_at) || t.updated);
    top.append(name, time);
    if (t.unread) {
      const n = document.createElement('span');
      n.className = 'count';
      n.textContent = t.unread;
      top.append(n);
    }
    const p = document.createElement('div');
    p.className = 'preview';
    p.textContent = preview(t.last);
    info.append(top, p);
    li.append(av, info);
    li.onclick = () => openThread(t.number);
    return li;
  }));
  $('#empty').hidden = items.length > 0;
  renderStatsEntry();
  // Kept for a start without network (the list shows what was last seen).
  write('vb-threads', items.map((t) => ({number: t.number, name: t.name, general: t.general, icon: t.icon || '', updated: t.updated,
    last: t.last ? {id: t.last.id, body: t.last.body, created_at: t.last.created_at, user: t.last.user,
      performed_via_github_app: t.last.performed_via_github_app} : null, unread: t.unread || 0})));
  const total = items.reduce((s, t) => s + (t.unread || 0), 0);
  if (navigator.setAppBadge) (total ? navigator.setAppBadge(total) : navigator.clearAppBadge()).catch(() => {});
}

/* ---------- One conversation ---------- */

function linkPages(header) {
  const out = {};
  for (const part of String(header || '').split(',')) {
    const m = part.match(/<([^>]+)>;\s*rel="(\w+)"/);
    if (m) out[m[2]] = m[1];
  }
  return out;
}

async function loadThread(number) {
  const t = threads.get(number);
  if (!t) return;
  if (!t.comments) {
    const first = await gh(`/repos/${cfg.repo}/issues/${number}/comments?per_page=100`);
    let comments = first.data || [];
    const pages = linkPages(first.headers.get('Link'));
    if (pages.last) {
      const lastPage = parseInt(new URL(pages.last).searchParams.get('page'), 10);
      const wanted = [lastPage - 1, lastPage].filter((p) => p > 1);
      for (const p of wanted) {
        const r = await gh(`/repos/${cfg.repo}/issues/${number}/comments?per_page=100&page=${p}`);
        comments = comments.concat(r.data || []);
      }
    }
    t.comments = dedupe(comments);
    return;
  }
  const newest = t.comments.length ? t.comments[t.comments.length - 1].updated_at : '1970-01-01T00:00:00Z';
  const fresh = await cached(`/repos/${cfg.repo}/issues/${number}/comments?since=${encodeURIComponent(newest)}&per_page=100`) || [];
  t.comments = dedupe(t.comments.concat(fresh));
}

function dedupe(list) {
  const byId = new Map();
  for (const c of list) if (c && c.id) byId.set(c.id, c);
  return [...byId.values()].sort((a, b) => a.id - b.id);
}

function pendingAsk(t) {
  const list = (t.comments || []).filter((c) => !VB.isMarker(c));
  for (let i = list.length - 1; i >= 0; i--) {
    const c = list[i];
    if (!VB.isBot(c)) return null;
    const m = VB.meta(c.body);
    if (m && ['question', 'form', 'stuck', 'failed', 'review', 'game_error', 'game_drop', 'goal', 'weekly'].includes(m.kind)) return {c, m};
    if (m && m.kind) return null;
  }
  return null;
}

function answeredAfter(t, c) {
  return (t.comments || []).find((x) => x.id > c.id && !VB.isBot(x) && !VB.isMarker(x));
}

function renderChatHead() {
  const t = threads.get(current);
  if (!t) return;
  avatar(t, $('#chat-icon'));
  $('#chat-name').textContent = t.name;
  $('#chat-sub').textContent = t.general ? 'Tous les projets · réponses ici' : 'Le chef et son équipe';
}

function nearBottom(box) {
  return box.scrollHeight - box.scrollTop - box.clientHeight < 120;
}

let unseenBelow = 0;
let shownCount = 0;

function renderChat(stick) {
  const t = threads.get(current);
  if (!t) return;
  const box = $('#messages');
  const wasNear = nearBottom(box);
  const keep = box.scrollTop;
  renderChatHead();
  const nodes = [];
  let day = '';
  let prev = null;
  const list = t.comments || [];
  for (const c of list) {
    const d = new Date(c.created_at).toDateString();
    if (d !== day) {
      day = d;
      prev = null;
      const s = document.createElement('div');
      s.className = 'day';
      s.textContent = new Date(c.created_at).toLocaleDateString('fr-FR', {weekday: 'long', day: 'numeric', month: 'long'});
      nodes.push(s);
    }
    nodes.push(message(t, c, prev));
    prev = c;
  }
  for (const p of pendingSends.filter((p) => p.issue === current)) nodes.push(sendingBubble(p));
  box.replaceChildren(...nodes);
  loadPhotos(box);
  const added = Math.max(0, list.length - shownCount);
  if (stick || wasNear) {
    box.scrollTop = box.scrollHeight;
    unseenBelow = 0;
  } else {
    box.scrollTop = keep;
    if (shownCount) unseenBelow += added;
  }
  shownCount = list.length;
  drawToBottom();
  const ask = pendingAsk(t);
  $('#text').placeholder = !ask ? (t.general ? 'Une tâche pour le chef du projet en cours…' : 'Une nouvelle tâche pour le chef…')
    : ask.m.kind === 'failed' ? 'Écris « renvoyer », ou un nouveau message…'
      : ask.m.kind.startsWith('game') || ask.m.kind === 'review' ? '« chef », ou ce qu’il doit faire…'
        : `Ta réponse à ${ask.m.agent || 'l’agent'}…`;
  const quick = $('#quick');
  quick.replaceChildren();
  const chips = t.general ? [['📋 Projets', '/projets'], ['❔ Aide', '/aide']]
    : [['👥 Qui travaille ?', '/etat'], ['🖥 Écran du chef', '/ecran'], ['❔ Aide', '/aide']];
  for (const [label, text] of chips) {
    const b = document.createElement('button');
    b.textContent = label;
    b.onclick = () => send(text);
    quick.append(b);
  }
}

function drawToBottom() {
  const b = $('#to-bottom');
  if (!b) return;
  const box = $('#messages');
  b.hidden = nearBottom(box);
  if (b.hidden) unseenBelow = 0;
  const n = b.querySelector('.count');
  n.textContent = unseenBelow;
  n.hidden = !unseenBelow;
  $('#chat').style.setProperty('--composer-h', $('.composer').offsetHeight + 'px');
}

function message(t, c, prev) {
  const div = document.createElement('div');
  if (VB.isMarker(c)) {
    div.className = 'system';
    const off = String(c.body).includes(VB.PUSH_OFF);
    div.textContent = (off ? '🔕 Notifications coupées' : '🔔 Notifications activées') + ' · ' + when(c.created_at, true);
    return div;
  }
  const bot = VB.isBot(c);
  const m = bot ? VB.meta(c.body) : null;
  const h = VB.head(m);
  div.className = 'msg ' + (bot ? 'bot' : 'me') + (m && m.summary ? ' summary' : '') +
    (m && ['question', 'form', 'stuck', 'failed'].includes(m.kind) ? ' ask' : '');
  // Two messages in a row from the same side, close in time, read as one group.
  if (prev && !VB.isMarker(prev) && VB.isBot(prev) === bot && new Date(c.created_at) - new Date(prev.created_at) < 300000) {
    div.classList.add('follow');
  }
  if (h) {
    const head = document.createElement('div');
    head.className = 'head';
    if (h.who) {
      const dot = document.createElement('span');
      dot.className = 'dot';
      dot.textContent = (h.who.trim()[0] || '?').toUpperCase();
      dot.style.background = color(h.who);
      head.append(dot);
    }
    head.append(h.icon + ' ');
    if (h.who) {
      const b = document.createElement('b');
      b.textContent = h.who;
      head.append(b);
      if (h.chef) {
        const chef = document.createElement('span');
        chef.className = 'chef';
        chef.textContent = 'chef';
        head.append(chef);
      }
      head.append(' ');
    }
    head.append(h.what);
    // In « Général », each answer says which project it comes from.
    if (t.general && m && m.project) {
      const where = document.createElement('span');
      where.className = 'where';
      where.textContent = m.project;
      head.append(where);
    }
    div.append(head);
  }
  const text = document.createElement('div');
  text.className = 'md';
  text.innerHTML = markdown(VB.body(c));
  if (bot && VB.body(c).length > 80) {
    // A long answer: copied whole (its text, and the formatted version), without selecting it with the finger.
    const copy = document.createElement('button');
    copy.className = 'copy msg-copy';
    copy.textContent = '⧉ Copier';
    copy.onclick = (e) => { e.stopPropagation(); copyOut(VB.body(c).trim(), formatted(text), copy); };
    div.append(copy);
  }
  div.append(text);
  if (m && m.kind === 'form' && Array.isArray(m.choices) && m.choices.length) div.append(choices(t, c, m));
  else if (m && m.reply && !answeredAfter(t, c)) {
    const b = document.createElement('button');
    b.className = 'reply-btn';
    b.textContent = m.reply === 'chef' ? '🧑‍✈️ Confier au chef' : m.reply === 'renvoyer' ? '↻ Renvoyer le message' : m.reply;
    b.onclick = () => send(m.reply);
    div.append(b);
  }
  const foot = document.createElement('div');
  foot.className = 'foot';
  foot.textContent = when(c.created_at, true);
  if (!bot) {
    const state = reaction(c);
    if (state) { foot.textContent += ' · ' + state.text; if (state.cls) foot.classList.add(state.cls); }
  }
  div.append(foot);
  return div;
}

function reaction(c) {
  const r = c.reactions || {};
  if (r.confused) return {text: '⚠ VibeBlox n’a pas pu le transmettre', cls: 'bad'};
  if (r.rocket) return {text: '✓ Transmis', cls: 'ok'};
  if (r.eyes) return {text: '✓ Lu', cls: 'ok'};
  const watch = watching.get(c.id);
  if (watch && Date.now() > watch.until) return {text: 'En attente de ton PC (VibeBlox est-il ouvert ?)', cls: ''};
  if (watch) return {text: 'Envoyé…', cls: ''};
  return null;
}

function choices(t, c, m) {
  const box = document.createElement('div');
  box.className = 'choices';
  const answer = answeredAfter(t, c);
  const picked = new Set();
  if (answer) {
    const text = VB.clean(answer);
    for (const part of text.split(/[,;\s]+/)) {
      const i = parseInt(part, 10);
      if (i >= 1 && i <= m.choices.length) picked.add(i);
    }
  }
  m.choices.forEach((label, i) => {
    const b = document.createElement('button');
    b.textContent = `${i + 1}. ${label}`;
    const note = Array.isArray(m.notes) ? m.notes[i] : '';
    if (note) {
      const small = document.createElement('small');
      small.textContent = note;
      b.append(small);
    }
    if (answer) {
      b.disabled = true;
      if (picked.has(i + 1)) b.classList.add('picked');
    } else if (m.multi) {
      b.onclick = () => { b.classList.toggle('on'); };
    } else {
      b.onclick = () => send(String(i + 1));
    }
    box.append(b);
  });
  if (m.multi && !answer) {
    const go = document.createElement('button');
    go.className = 'send-choices';
    go.textContent = 'Envoyer mes choix';
    go.onclick = () => {
      const on = [...box.querySelectorAll('button.on')].map((b) => parseInt(b.textContent, 10));
      if (!on.length) return toast('Choisis au moins une réponse.');
      send(on.join(', '));
    };
    box.append(go);
  }
  if (!answer) {
    const hint = document.createElement('div');
    hint.className = 'foot';
    hint.textContent = 'Ou écris ta propre réponse en bas.';
    box.append(hint);
  }
  return box;
}

/* ---------- Markdown (what VibeBlox and the agents write) ---------- */

function escape(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function inline(s) {
  const codes = [];
  s = s.replace(/`([^`]+)`/g, (_, x) => { codes.push(x); return `\u0000${codes.length - 1}\u0000`; });
  s = escape(s);
  s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, url) => image(url, alt));
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, text, url) => /^https?:\/\//.test(url)
    ? `<a href="${url}" target="_blank" rel="noopener noreferrer">${text}</a>` : text);
  s = s.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|[^\w*])\*([^*\n]+)\*/g, '$1<i>$2</i>')
    .replace(/(^|\W)_([^_\n]+)_(?=\W|$)/g, '$1<i>$2</i>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${escape(codes[+i])}</code>`);
}

function repoPhoto(url) {
  const prefix = `${cfg.web}/${cfg.repo}/blob/HEAD/`;
  if (!url.startsWith(prefix)) return null;
  const path = url.slice(prefix.length).split('?')[0];
  return /^photos\/[A-Za-z0-9._-]{1,120}$/.test(path) ? path : null;
}

function image(url, alt) {
  const raw = url.replace(/&amp;/g, '&');
  const photo = repoPhoto(raw);
  if (photo) return `<img data-photo="${escape(photo)}" alt="${alt || 'photo'}">`;
  return /^https?:\/\//.test(raw) ? `<a href="${url}" target="_blank" rel="noopener noreferrer">🖼 ${alt || 'image'}</a>` : '';
}

const IMAGE_LINE = /^\s*!\[([^\]]*)\]\(([^)\s]+)\)\s*$/;

function markdown(text) {
  const out = [];
  const lines = String(text || '').replace(/\r/g, '').split('\n');
  let list = null;
  let para = [];
  const flush = () => {
    // Several images one under the other (those of a synthesis): a grid of thumbnails with their name.
    if (para.length > 1 && para.every((l) => IMAGE_LINE.test(l))) {
      out.push('<div class="gallery">' + para.map((l) => {
        const [, alt, url] = l.match(IMAGE_LINE);
        return `<figure>${image(escape(url), escape(alt))}<figcaption>${escape(alt)}</figcaption></figure>`;
      }).join('') + '</div>');
    } else if (para.length) out.push(`<p>${para.map(inline).join('<br>')}</p>`);
    para = [];
  };
  const close = () => { if (list) { out.push(`</${list}>`); list = null; } };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^```/.test(line)) {
      flush(); close();
      const code = [];
      for (i++; i < lines.length && !/^```/.test(lines[i]); i++) code.push(lines[i]);
      out.push(`<div class="codebox"><button type="button" class="copy">⧉ Copier</button><pre><code>${escape(code.join('\n'))}</code></pre></div>`);
      continue;
    }
    const heading = line.match(/^#{1,6}\s+(.*)/);
    const bullet = line.match(/^\s*[-*•]\s+(.*)/);
    const numbered = line.match(/^\s*\d+[.)]\s+(.*)/);
    if (heading) { flush(); close(); out.push(`<h3>${inline(heading[1])}</h3>`); continue; }
    if (bullet || numbered) {
      flush();
      const kind = bullet ? 'ul' : 'ol';
      if (list !== kind) { close(); out.push(`<${kind}>`); list = kind; }
      out.push(`<li>${inline((bullet || numbered)[1])}</li>`);
      continue;
    }
    if (!line.trim()) { flush(); close(); continue; }
    close();
    para.push(line.replace(/^>\s?/, ''));
  }
  flush(); close();
  return out.join('');
}

async function loadPhotos(root) {
  for (const img of root.querySelectorAll('img[data-photo]')) {
    const path = img.dataset.photo;
    img.onclick = () => { if (img.src) { $('#viewer img').src = img.src; $('#viewer').hidden = false; } };
    if (photoUrls.has(path)) { img.src = photoUrls.get(path); continue; }
    try {
      const r = await gh(`/repos/${cfg.repo}/contents/${path}`, {raw: true});
      const url = URL.createObjectURL(r.data);
      photoUrls.set(path, url);
      img.src = url;
    } catch (e) { img.alt = 'photo indisponible'; }
  }
}

/* ---------- Copy ---------- */

async function copyOut(plain, html, button) {
  let ok = false;
  try {
    if (html && window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) {
      await navigator.clipboard.write([new ClipboardItem({'text/plain': new Blob([plain], {type: 'text/plain'}),
        'text/html': new Blob([html], {type: 'text/html'})})]);
    } else {
      await navigator.clipboard.writeText(plain);
    }
    ok = true;
  } catch (e) {
    try { await navigator.clipboard.writeText(plain); ok = true; } catch (err) { ok = false; }
  }
  if (!ok) { toast('Copie impossible sur ce téléphone.'); return; }
  if (navigator.vibrate) navigator.vibrate(15);
  button.textContent = '✓ Copié';
  button.classList.add('done');
  setTimeout(() => { button.textContent = '⧉ Copier'; button.classList.remove('done'); }, 1800);
}

/* The formatted copy: the message as shown, without its buttons and pictures. */
function formatted(node) {
  const clone = node.cloneNode(true);
  for (const n of clone.querySelectorAll('button, img, .gallery')) n.remove();
  for (const n of clone.querySelectorAll('.codebox')) n.replaceWith(...n.childNodes);
  return '<meta charset="utf-8">' + clone.innerHTML;
}

/* ---------- Writing ---------- */

const pendingSends = [];

function sendingBubble(p) {
  const div = document.createElement('div');
  div.className = 'msg me';
  const text = document.createElement('div');
  text.className = 'md';
  text.innerHTML = markdown(p.text) + (p.preview ? `<img src="${p.preview}" alt="photo">` : '');
  const foot = document.createElement('div');
  foot.className = 'foot' + (p.error ? ' bad' : '');
  foot.textContent = p.error ? '⚠ ' + p.error : 'Envoi…';
  div.append(text, foot);
  if (p.error) {
    const again = document.createElement('button');
    again.textContent = 'Réessayer';
    again.onclick = () => { pendingSends.splice(pendingSends.indexOf(p), 1); send(p.text, p.photo); };
    div.append(again);
  }
  return div;
}

async function send(text, photo = null) {
  text = String(text || '').trim();
  if (!text && !photo) return;
  const issue = current;
  const p = {issue, text, photo, preview: photo ? photo.preview : null};
  pendingSends.push(p);
  renderChat(true);
  try {
    let body = text;
    if (photo) {
      const name = `photos/${new Date().toISOString().replace(/[:.]/g, '-')}-${randomId().slice(0, 6)}.jpg`;
      await gh(`/repos/${cfg.repo}/contents/${name}`, {method: 'PUT',
        body: {message: 'Photo envoyée depuis l’appli VibeBlox', content: photo.base64}});
      body += `${body ? '\n\n' : ''}![photo](${cfg.web}/${cfg.repo}/blob/HEAD/${name}?raw=true)`;
    }
    const r = await gh(`/repos/${cfg.repo}/issues/${issue}/comments`, {method: 'POST', body: {body}});
    pendingSends.splice(pendingSends.indexOf(p), 1);
    const t = threads.get(issue);
    if (t) {
      t.comments = dedupe((t.comments || []).concat([r.data]));
      t.last = r.data;
    }
    markRead(issue, r.data.id);
    watching.set(r.data.id, {until: Date.now() + 60000, issue});
    watchReaction(r.data.id);
  } catch (e) {
    p.error = e instanceof Refused ? 'jeton refusé' : (navigator.onLine === false ? 'pas de connexion' : 'échec de l’envoi');
  }
  if (current === issue) renderChat(true);
}

async function watchReaction(id) {
  const w = watching.get(id);
  if (!w) return;
  try {
    const r = await gh(`/repos/${cfg.repo}/issues/comments/${id}`);
    const t = threads.get(w.issue);
    if (t && t.comments) t.comments = dedupe(t.comments.concat([r.data]));
    const rs = r.data.reactions || {};
    if (rs.rocket || rs.confused || rs.eyes) {
      watching.delete(id);
      if (current === w.issue) renderChat();
      return;
    }
  } catch (e) { /* next try */ }
  if (current === w.issue) renderChat();
  if (Date.now() < w.until + 240000) setTimeout(() => watchReaction(id), Date.now() < w.until ? 3000 : 15000);
}

async function shrink(file) {
  const bitmap = await createImageBitmap(file, {imageOrientation: 'from-image'}).catch(() => null);
  let source = bitmap;
  let w, h;
  if (!bitmap) {
    const img = new Image();
    img.src = URL.createObjectURL(file);
    await img.decode();
    source = img; w = img.naturalWidth; h = img.naturalHeight;
  } else { w = bitmap.width; h = bitmap.height; }
  const k = Math.min(1, PHOTO_SIDE / Math.max(w, h));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(w * k);
  canvas.height = Math.round(h * k);
  canvas.getContext('2d').drawImage(source, 0, 0, canvas.width, canvas.height);
  const url = canvas.toDataURL('image/jpeg', 0.85);
  return {preview: url, base64: url.split(',')[1]};
}

/* ---------- Notifications (Web Push from VibeBlox on the PC) ---------- */

function keyBytes(b64) {
  const s = atob(b64.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - b64.length % 4) % 4));
  return Uint8Array.from(s, (ch) => ch.charCodeAt(0));
}

function generalIssue() {
  const all = [...threads.values()];
  const general = all.find((t) => t.general) || all[0];
  return general ? general.number : 0;
}

/* The service worker's registration, or null (never waits forever: `ready` never ends without a service worker). */
async function registration() {
  if (!('serviceWorker' in navigator)) return null;
  return Promise.race([navigator.serviceWorker.ready, new Promise((ok) => setTimeout(() => ok(null), 4000))]);
}

async function subscription() {
  if (!('PushManager' in window)) return null;
  const reg = await registration();
  return reg ? reg.pushManager.getSubscription() : null;
}

function pushSupported() {
  return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
}

async function enableNotifications() {
  if (!pushSupported()) {
    toast(ios() && !standalone() ? 'Ajoute d’abord l’appli à l’écran d’accueil, puis ouvre-la depuis là.'
      : 'Ce navigateur ne sait pas recevoir de notifications.');
    return;
  }
  const allowed = await Notification.requestPermission();
  if (allowed !== 'granted') {
    toast('Notifications refusées : autorise-les dans les réglages du téléphone pour VibeBlox.');
    return;
  }
  const reg = await registration();
  if (!reg) { toast('L’appli n’a pas fini de s’installer : recharge la page, puis réessaie.'); return; }
  let sub = await reg.pushManager.getSubscription();
  const key = keyBytes(cfg.key);
  if (sub && sub.options && sub.options.applicationServerKey) {
    const old = new Uint8Array(sub.options.applicationServerKey);
    if (old.length !== key.length || old.some((v, i) => v !== key[i])) { await sub.unsubscribe(); sub = null; }
  }
  if (!sub) sub = await reg.pushManager.subscribe({userVisibleOnly: true, applicationServerKey: key});
  const issue = generalIssue();
  if (!issue) { toast('Ouvre VibeBlox sur ton PC une fois, puis réessaie.'); return; }
  const data = JSON.stringify({id: cfg.device, endpoint: sub.endpoint, name: cfg.name}).replace(/>/g, '\\u003e');
  await gh(`/repos/${cfg.repo}/issues/${issue}/comments`, {method: 'POST',
    body: {body: `🔔 Notifications activées sur ce téléphone (${cfg.name}).\n\n${VB.PUSH_ON}${data} -->`}});
  const top = Math.max(0, ...[...threads.values()].map((t) => (t.last && VB.isBot(t.last)) ? t.last.id : 0));
  await VB.store.set('notified', Math.max(top, (await VB.store.get('notified')) || 0));
  write('vb-push', {endpoint: sub.endpoint, at: Date.now()});
  toast('Notifications activées. VibeBlox te préviendra.');
  refreshBanners();
  renderSettings();
}

async function disableNotifications(quiet) {
  const sub = await subscription().catch(() => null);
  if (sub) await sub.unsubscribe().catch(() => {});
  const issue = generalIssue();
  if (issue && cfg) {
    const data = JSON.stringify({id: cfg.device}).replace(/>/g, '\\u003e');
    await gh(`/repos/${cfg.repo}/issues/${issue}/comments`, {method: 'POST',
      body: {body: `🔕 Notifications coupées sur ce téléphone (${cfg.name}).\n\n${VB.PUSH_OFF}${data} -->`}}).catch(() => {});
  }
  localStorage.removeItem('vb-push');
  if (!quiet) { toast('Notifications coupées.'); refreshBanners(); renderSettings(); }
}

/* ---------- Screens ---------- */

function show(id) {
  for (const v of document.querySelectorAll('.view')) v.hidden = v.id !== id;
}

const banners = {};
function banner(key, html, kind = '', action = null) {
  banners[key] = {html, kind, action};
  drawBanners();
}
function dropBanner(key) { delete banners[key]; drawBanners(); }
function drawBanners() {
  const box = $('#banners');
  if (!box) return;
  box.replaceChildren(...Object.entries(banners).map(([, b]) => {
    const div = document.createElement('div');
    div.className = 'banner ' + b.kind;
    const p = document.createElement('p');
    p.innerHTML = b.html;
    div.append(p);
    if (b.action) {
      const btn = document.createElement('button');
      btn.className = 'primary';
      btn.textContent = b.action[0];
      btn.onclick = b.action[1];
      div.append(btn);
    }
    return div;
  }));
}

async function refreshBanners() {
  dropBanner('install');
  dropBanner('notify');
  if (ios() && !standalone()) {
    banner('install', '<b>Ajoute VibeBlox à ton écran d’accueil</b> pour recevoir les notifications : bouton Partager ' +
      '<span aria-hidden="true">⎋</span> puis « Sur l’écran d’accueil ». Ouvre ensuite l’appli depuis son icône.');
    return;
  }
  if (installPrompt && !standalone()) {
    banner('install', '<b>Installe l’appli</b> pour l’ouvrir comme les autres.', '', ['Installer', async () => {
      installPrompt.prompt();
      await installPrompt.userChoice.catch(() => null);
      installPrompt = null;
      dropBanner('install');
    }]);
  }
  if (!pushSupported()) return;
  if (Notification.permission === 'denied') {
    banner('notify', '<b>Notifications bloquées</b> pour VibeBlox : autorise-les dans les réglages du téléphone ' +
      '(Notifications › VibeBlox), puis rouvre l’appli.', 'warn');
    return;
  }
  const sub = await subscription().catch(() => null);
  if (!sub || Notification.permission !== 'granted' || !read('vb-push', null)) {
    banner('notify', '<b>Active les notifications</b> pour savoir quand le chef a fini ou te pose une question.', '',
      ['Activer', () => enableNotifications().catch((e) => toast('Échec : ' + e.message))]);
  }
}

async function renderSettings() {
  if (!cfg) return;
  $('#device-name').textContent = cfg.name;
  $('#repo-name').textContent = cfg.repo;
  const on = pushSupported() && Notification.permission === 'granted' && !!(await subscription().catch(() => null)) && !!read('vb-push', null);
  $('#notif-state').textContent = on ? 'Activées sur ce téléphone.' : (pushSupported() ? 'Coupées.' :
    (ios() && !standalone() ? 'Ajoute d’abord l’appli à l’écran d’accueil.' : 'Pas possibles dans ce navigateur.'));
  const b = $('#notif-toggle');
  b.textContent = on ? 'Couper' : 'Activer';
  b.disabled = !pushSupported();
  b.onclick = () => (on ? disableNotifications() : enableNotifications()).catch((e) => toast('Échec : ' + e.message));
}

let toastTimer = 0;
function toast(text) {
  const t = $('#toast');
  t.textContent = text;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 3500);
}

async function openThread(number) {
  if (current !== number) { shownCount = 0; unseenBelow = 0; }
  current = number;
  show('chat');
  history.replaceState(null, '', location.pathname + (standalone() ? '' : location.hash));
  const t = threads.get(number);
  if (t) t.unread = 0;
  renderChat(true);
  try {
    await loadThread(number);
  } catch (e) { if (!(e instanceof Refused)) toast('Impossible de charger la conversation.'); }
  if (current !== number) return;
  renderChat(true);
  const last = t && t.comments && t.comments.length ? t.comments[t.comments.length - 1].id : 0;
  if (last) markRead(number, last);
  closeNotifications(number);
  schedule();
}

async function closeNotifications(number) {
  const reg = await registration().catch(() => null);
  if (!reg || !reg.getNotifications) return;
  for (const n of await reg.getNotifications()) if (!number || (n.data && n.data.issue === number)) n.close();
  if (navigator.serviceWorker.controller) navigator.serviceWorker.controller.postMessage({badge: 0});
}

function back() {
  current = 0;
  show('home');
  renderHome();
  refresh();
}

async function refresh() {
  if (!cfg) return;
  try {
    await loadThreads();
    await loadLatest();
    if (current) {
      await loadThread(current);
      const t = threads.get(current);
      const last = t && t.comments && t.comments.length ? t.comments[t.comments.length - 1].id : 0;
      if (last && document.visibilityState === 'visible') markRead(current, last);
      renderChat();
    } else {
      renderHome();
    }
  } catch (e) {
    if (!(e instanceof Refused) && navigator.onLine !== false) console.warn(e);
  }
}

function schedule() {
  clearTimeout(pollTimer);
  if (document.visibilityState !== 'visible' || !cfg) return;
  pollTimer = setTimeout(async () => { await refresh(); schedule(); }, current ? POLL_CHAT : POLL_HOME);
}

async function start() {
  cfg = read('vb-cfg', null);
  for (const t of read('vb-threads', [])) if (t && t.number && !threads.has(t.number)) threads.set(t.number, t);
  if (location.hash.length > 1 && acceptPairing(location.href)) {
    cfg = read('vb-cfg', cfg);
    // In the installed app the address is cleaned; in the browser it is kept, so that « Add to Home Screen » keeps it.
    if (standalone()) history.replaceState(null, '', location.pathname + location.search);
  }
  if (!cfg || !cfg.token) {
    show('pair');
    return;
  }
  await VB.store.set('cfg', {repo: cfg.repo, token: cfg.token, api: cfg.api});
  show('home');
  renderHome();
  refreshBanners();
  await refresh();
  const wanted = parseInt(new URLSearchParams(location.search).get('t') || '0', 10);
  if (wanted && threads.has(wanted)) openThread(wanted);
  schedule();
}

/* ---------- Wiring ---------- */

document.addEventListener('DOMContentLoaded', () => {
  $('#pair-go').onclick = () => {
    if (acceptPairing($('#pair-link').value.trim())) { cfg = read('vb-cfg', null); start(); }
    else { const e = $('#pair-error'); e.textContent = 'Ce lien n’est pas celui de VibeBlox › Paramètres › Téléphone.'; e.hidden = false; }
  };
  $('#back').onclick = back;
  $('#refresh').onclick = () => { const t = threads.get(current); if (t) t.comments = null; openThread(current); };
  $('#open-settings').onclick = () => { renderSettings(); $('#sheet').hidden = false; };
  $('#close-settings').onclick = () => { $('#sheet').hidden = true; };
  $('#sheet').onclick = (e) => { if (e.target.id === 'sheet') $('#sheet').hidden = true; };
  $('#viewer').onclick = () => { $('#viewer').hidden = true; };
  $('#copy-access').onclick = async () => {
    const link = `${location.origin}${location.pathname}#r=${cfg.repo}&t=${cfg.token}&k=${cfg.key}&v=${cfg.v || 0}` +
      (cfg.api !== API ? `&a=${encodeURIComponent(cfg.api)}` : '') + (cfg.web !== WEB ? `&w=${encodeURIComponent(cfg.web)}` : '');
    try { await navigator.clipboard.writeText(link); toast('Accès copié.'); } catch (e) { toast('Copie impossible.'); }
  };
  $('#unpair').onclick = async () => {
    if (!confirm('Délier ce téléphone ? Il faudra rescanner le QR code pour s’en servir de nouveau.')) return;
    await disableNotifications(true).catch(() => {});
    localStorage.clear();
    await VB.store.del('cfg');
    await VB.store.del('notified');
    location.replace(location.pathname);
  };
  // The app fills exactly what is visible, keyboard open or not (iPhone: the visual viewport shrinks, not the page).
  const fit = () => {
    const h = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    document.documentElement.style.setProperty('--app-h', Math.round(h) + 'px');
    if (window.visualViewport && window.scrollY) window.scrollTo(0, 0);
    if (current) drawToBottom();
  };
  if (window.visualViewport) { visualViewport.addEventListener('resize', fit); visualViewport.addEventListener('scroll', fit); }
  window.addEventListener('resize', fit);
  fit();
  const box = $('#messages');
  box.addEventListener('click', (e) => {
    const b = e.target.closest('.codebox > .copy');
    if (b) copyOut(b.parentElement.querySelector('pre').textContent, null, b);
  });
  box.addEventListener('scroll', () => { if (nearBottom(box)) unseenBelow = 0; drawToBottom(); }, {passive: true});
  $('#to-bottom').onclick = () => { box.scrollTo({top: box.scrollHeight, behavior: 'smooth'}); unseenBelow = 0; };
  const text = $('#text');
  const ready = () => { $('#send').disabled = !text.value.trim() && !pendingPhoto; };
  text.addEventListener('input', () => {
    text.style.height = 'auto';
    text.style.height = Math.min(140, text.scrollHeight) + 'px';
    ready();
    drawToBottom();
  });
  ready();
  const go = () => {
    const value = text.value;
    const photo = pendingPhoto;
    if (!value.trim() && !photo) return;
    text.value = '';
    text.style.height = 'auto';
    pendingPhoto = null;
    $('#photo-preview').hidden = true;
    ready();
    send(value, photo);
  };
  $('#send').onclick = go;
  text.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); go(); } });
  $('#photo').onchange = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      pendingPhoto = await shrink(file);
    } catch (err) { toast('Photo illisible.'); return; }
    const box = $('#photo-preview');
    const img = document.createElement('img');
    img.src = pendingPhoto.preview;
    const drop = document.createElement('button');
    drop.textContent = 'Retirer';
    drop.onclick = () => { pendingPhoto = null; box.hidden = true; ready(); };
    box.replaceChildren(img, 'Photo jointe au message', drop);
    box.hidden = false;
    ready();
  };
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') { refresh().then(schedule); if (current) closeNotifications(current); }
    else clearTimeout(pollTimer);
  });
  window.addEventListener('online', () => { online(true); refresh(); });
  window.addEventListener('offline', () => online(false));
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installPrompt = e; refreshBanners(); });
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js', {updateViaCache: 'none'}).catch(() => {});
    navigator.serviceWorker.addEventListener('message', (e) => {
      if (e.data && e.data.open !== undefined) { if (e.data.open && threads.has(e.data.open)) openThread(e.data.open); else back(); }
    });
  }
  start();
});
