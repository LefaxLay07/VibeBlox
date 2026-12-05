/* The « Statistiques » screen of the VibeBlox phone app: every game together (like Tous mes jeux on the PC) and each
   game on its own (like Mon jeu), from the statistics issue that VibeBlox keeps up to date (VB.stats in common.js).
   Uses app.js: cfg, cached, show, avatar, color, toast, read, write. */
'use strict';

const POLL_STATS = 10000;
const SPAN_NAMES = {'1': '24 h', '7': '7 jours', '30': '30 jours'};
const SPAN_BEFORE = {'1': 'la veille', '7': 'la semaine d’avant', '30': 'le mois d’avant'};

let statsIssue = 0;             // number of the statistics issue (found in the list of issues)
let statsData = read('vb-stats', null);
let statsSpan = read('vb-stats-span', '7');
let statsGame = null;           // id of the game shown on its own, null = every game
let statsTimer = 0;
let statsOpen = false;
let statsTap = null;            // the bar of a chart the finger is on: {chart, index}
let statsLoading = false;
let statsKey = '';
let statsBody = '';             // the description last read, not unpacked twice

/* The statistics issue, from the list of issues (app.js loadThreads) or read on its own. */
async function takeStats(issue) {
  statsIssue = issue.number;
  if (!issue.body || issue.body === statsBody) return;
  const data = await VB.stats(issue).catch(() => null);
  if (!data || data.v !== 1) return;
  statsBody = issue.body;
  statsData = data;
  try { write('vb-stats', data); } catch (e) { /* full: kept for this visit */ }
  renderStatsEntry();
  renderStats();
}

/* ---------- Small helpers ---------- */

function h(tag, attrs, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) if (c != null && c !== false) el.append(c instanceof Node ? c : String(c));
  return el;
}

function svg(tag, attrs, ...children) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs || {})) if (v != null) el.setAttribute(k, v);
  for (const c of children.flat()) if (c != null) el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return el;
}

function num(n) {
  if (n == null || Number.isNaN(n)) return '—';
  const a = Math.abs(n);
  if (a >= 1e6) return (n / 1e6).toLocaleString('fr-FR', {maximumFractionDigits: 1}) + ' M';
  if (a >= 1e4) return (n / 1e3).toLocaleString('fr-FR', {maximumFractionDigits: 1}) + ' k';
  return Math.round(n).toLocaleString('fr-FR');
}

function pct(n) { return n == null ? '—' : String(Math.round(n * 10) / 10).replace('.', ',') + ' %'; }

function lasting(s) {
  s = Math.round(s || 0);
  if (s < 60) return s + ' s';
  const m = Math.round(s / 60);
  if (m < 60) return m + ' min';
  return Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0');
}

function ago(t) {
  if (!t) return 'jamais';
  const s = Math.max(0, Date.now() / 1000 - t);
  if (s < 60) return 'à l’instant';
  if (s < 3600) return `il y a ${Math.round(s / 60)} min`;
  if (s < 86400) return `il y a ${Math.round(s / 3600)} h`;
  const d = Math.round(s / 86400);
  return `il y a ${d} jour${d > 1 ? 's' : ''}`;
}

function clock(t) {
  return new Date(t * 1000).toLocaleTimeString('fr-FR', {hour: '2-digit', minute: '2-digit'});
}

function dayLabel(t, bucket) {
  const d = new Date(t * 1000);
  return bucket < 86400 ? String(d.getHours()).padStart(2, '0') + ' h'
    : d.toLocaleDateString('fr-FR', {weekday: 'short', day: 'numeric'});
}

function quote(s) { return '« ' + String(s) + ' »'; }

/* Change against the period before: green up, red down; for a number where less is better, the colours turn. */
function delta(v, lessIsBetter) {
  if (v == null) return null;
  const up = v > 0;
  const good = lessIsBetter ? !up : up;
  return h('span', {class: 'delta ' + (Math.abs(v) < 0.5 ? 'flat' : good ? 'up' : 'down')},
    (up ? '▲ ' : v < 0 ? '▼ ' : '') + String(Math.abs(Math.round(v))) + ' %');
}

function tile(label, value, note, d) {
  return h('div', {class: 'tile'}, h('span', {class: 'label'}, label), h('b', {}, value),
    h('span', {class: 'note'}, d || null, note ? h('span', {}, note) : null));
}

function card(title, ...body) {
  return h('section', {class: 'card'}, title ? h('h2', {}, title) : null, ...body);
}

function gameOf(id) { return statsData && (statsData.games || []).find((g) => g.id === id); }

function gameAvatar(g, size) {
  const t = {name: g.name || g.folder || '?', icon: g.icon || '', general: false};
  const el = avatar(t, document.createElement('div'));
  if (size) el.classList.add(size);
  if (!t.icon) el.style.background = g.color || color(t.name);
  return el;
}

/* ---------- Events of the live feed, in sentences ---------- */

function describe(e) {
  const d = e.d && typeof e.d === 'object' ? e.d : {};
  switch (e.n) {
    case 'join': {
      const bits = [d.compte != null ? `compte de ${num(d.compte)} j` : null, d.premium ? 'Premium' : null,
        d.ami ? 'a suivi un ami' : null, d.version != null ? 'v' + d.version : null].filter(Boolean);
      return ['🟢', 'arrive' + (bits.length ? ' · ' + bits.join(' · ') : '')];
    }
    case 'leave': return ['🔴', 'part' + (d.duree != null ? ' après ' + lasting(d.duree) : '')];
    case 'spawn': return ['🧍', 'apparaît'];
    case 'death': return ['💀', 'meurt'];
    case 'step': return ['🪜', `étape ${d.index ?? '?'}${d.label ? ' ' + quote(d.label) : ''}`];
    case 'purchase': return ['💰', `achète ${d.name ? quote(d.name) : 'un article'}` + (d.robux != null ? ` · ${num(d.robux)} R$` : '')];
    case 'ab': return ['🧪', `voit la version ${quote(d.variant)} du test ${quote(d.test)}`];
    case 'feedback': return ['💬', 'donne son avis' + (d.rating ? ' ' + '★'.repeat(Math.max(0, Math.min(5, d.rating))) : '')];
    case '_error': return ['⚠️', 'Erreur : ' + (d.msg || '?')];
    case '_server': return ['🖥️', `Serveur : ${num(d.players || 0)} joueur(s)` + (d.fps != null ? ` · ${d.fps} FPS` : '')];
  }
  const rest = Object.entries(d).map(([k, v]) => `${k} ${v}`).join(' · ');
  return ['✨', String(e.n || '?').replace(/_/g, ' ') + (rest ? ' · ' + rest : '')];
}

/* ---------- Charts ---------- */

/* Signal of the servers, only for a project open on the PC (a closed one is read every 5 minutes): « signal faible »
   keeps the last count of a server late by more than 45 s, « signal perdu » comes after three beats missed. */
function signalText(g, now) {
  if (!g.open) return '';
  if (now.weak) return ' · ◐ signal faible';
  if (now.lost && !now.servers) return ' · ○ signal perdu';
  return '';
}

/* Bars of players per hour or per day; touching a bar says its value. Versions put online are dashed lines. */
function chart(id, series, releases, unit) {
  const values = (series && series.players) || [];
  if (!values.length || !values.some((v) => v)) return h('p', {class: 'quiet'}, 'Pas encore de joueurs sur cette période.');
  const n = values.length, max = Math.max(...values, 1), W = n * 10, H = 100;
  const bars = values.map((v, i) => svg('rect', {x: i * 10 + 1.5, y: H - Math.max(v ? 2 : 0, v / max * H), width: 7,
    height: Math.max(v ? 2 : 0, v / max * H), rx: 2, class: statsTap && statsTap.chart === id && statsTap.index === i ? 'on' : ''}));
  // A version put online: a dashed line in the drawing, its name in the page (text in a stretched drawing is stretched).
  const placed = (releases || []).map((r) => ({r, i: Math.floor((r.t - series.start) / series.bucket)})).filter((x) => x.i >= 0 && x.i < n);
  const marks = placed.map(({i}) => svg('line', {class: 'release', x1: i * 10 + 5, x2: i * 10 + 5, y1: 0, y2: H}));
  const box = svg('svg', {viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'none', class: 'bars'}, ...bars, ...marks);
  const labels = placed.map(({r, i}) => {
    const tag = h('span', {class: 'release-tag'}, 'v' + r.v);
    tag.style.left = ((i * 10 + 5) / W * 100) + '%';
    return tag;
  });
  const pick = (ev) => {
    const r = box.getBoundingClientRect();
    const x = ((ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left) / r.width;
    const i = Math.max(0, Math.min(n - 1, Math.floor(x * n)));
    statsTap = {chart: id, index: i};
    renderStats();
  };
  box.addEventListener('click', pick);
  box.addEventListener('touchmove', (ev) => { pick(ev); }, {passive: true});
  const tapped = statsTap && statsTap.chart === id ? statsTap.index : -1;
  const said = tapped >= 0
    ? `${dayLabel(series.start + tapped * series.bucket, series.bucket)} : ${num(values[tapped])} ${unit}`
    : `max ${num(max)} ${unit} · touche une barre`;
  return h('div', {class: 'chart'}, h('div', {class: 'plot'}, box, ...labels),
    h('div', {class: 'axis'}, h('span', {}, dayLabel(series.start, series.bucket)), h('span', {class: 'said'}, said),
      h('span', {}, dayLabel(series.start + (n - 1) * series.bucket, series.bucket))));
}

/* ---------- Every game ---------- */

function overviewScreen() {
  const d = statsData;
  const span = statsSpan;
  const t = (d.totals || {})[span] || {};
  const out = [];
  const online = (d.now || {}).online || 0;
  out.push(h('div', {class: 'hero' + (online ? ' live' : '')}, h('span', {class: 'pulse'}),
    h('div', {}, h('b', {}, num(online)), h('span', {}, online === 1 ? ' joueur en jeu maintenant' : ' joueurs en jeu maintenant')),
    h('span', {class: 'servers'}, `${num((d.now || {}).servers || 0)} serveur(s)`)));
  const dl = t.deltas || {};
  out.push(h('div', {class: 'tiles'},
    tile('Joueurs', num(t.players), SPAN_NAMES[span], delta(dl.players)),
    tile('Visites', num(t.visits), null, delta(dl.visits)),
    tile('Nouveaux', num(t.new), t.players ? pct(100 * t.new / t.players) + ' des joueurs' : null),
    tile('Session moyenne', lasting(t.avg), null, delta(dl.avg)),
    tile('Robux', num(t.robux), `≈ ${num(t.net)} pour toi`, delta(dl.robux)),
    tile('Note', t.rating != null ? String(t.rating).replace('.', ',') + ' ★' : '—', `${num(t.reviews)} avis`),
    t.errors ? tile('Erreurs', num(t.errors), 'sur les serveurs en ligne') : null));
  out.push(card('Joueurs · tous les jeux', chart('all', t.series, null, 'joueurs')));
  const alerts = ((d.alerts || {})[span] || []);
  if (alerts.length) {
    out.push(card('Ce qui ne marche pas', ...alerts.slice(0, 6).map((a) => {
      const g = gameOf(a.game);
      return h('div', {class: 'alert ' + (a.severity || ''), onclick: g ? () => openGame(g.id) : null},
        h('span', {class: 'icon'}, a.icon || '⚠️'),
        h('div', {}, h('b', {}, a.title), h('span', {class: 'game'}, g ? g.name : ''), a.detail ? h('p', {}, a.detail) : null));
    })));
  }
  const games = [...(d.games || [])].sort((a, b) => (b.now.online - a.now.online) ||
    (((b.spans[span] || {}).players || 0) - ((a.spans[span] || {}).players || 0)));
  out.push(card('Tes jeux', h('ul', {class: 'games'}, ...games.map((g) => {
    const s = g.spans[span] || {};
    return h('li', {onclick: () => openGame(g.id)}, gameAvatar(g),
      h('div', {class: 'info'}, h('b', {}, g.name),
        h('span', {class: g.now.online ? 'online' : 'quiet'}, g.now.online ? `● ${num(g.now.online)} en jeu` : 'Dernier joueur ' + ago(g.last))),
      h('div', {class: 'figures'}, h('b', {}, num(s.players)), h('span', {}, 'joueurs'), delta((s.deltas || {}).players)));
  }))));
  const reviews = d.reviews || [];
  if (reviews.length) out.push(card('Derniers avis', ...reviews.slice(0, 6).map(reviewRow)));
  if ((d.missing || []).length) {
    out.push(card('Jeux sans statistiques', h('p', {class: 'quiet'}, (d.missing || []).map((m) => m.name).join(', ') +
      '. Installe le module dans Mon jeu › Réglages sur le PC.')));
  }
  return out;
}

function reviewRow(r) {
  const g = gameOf(r.game);
  const stars = r.rating ? '★'.repeat(r.rating) + '☆'.repeat(5 - r.rating) : '';
  return h('div', {class: 'review' + (r.rating && r.rating <= 2 ? ' bad' : '')},
    h('div', {class: 'top'}, h('span', {class: 'stars'}, stars), h('span', {class: 'who'},
      [r.player, g && !statsGame ? g.name : null, r.version != null ? 'v' + r.version : null].filter(Boolean).join(' · ')),
      h('span', {class: 'when'}, ago(r.t))),
    r.text ? h('p', {}, r.text) : null);
}

/* ---------- One game ---------- */

function gameScreen(g) {
  const span = statsSpan;
  const s = g.spans[span];
  const out = [];
  const now = g.now || {};
  out.push(h('div', {class: 'hero' + (now.online ? ' live' : '')}, h('span', {class: 'pulse'}),
    h('div', {}, h('b', {}, num(now.online || 0)), h('span', {}, ' en jeu maintenant')),
    h('span', {class: 'servers'}, `${num(now.servers || 0)} serveur(s) · ${num(now.hour || 0)} sur l’heure` + signalText(g, now))));
  if (!s) {
    out.push(card(null, h('p', {class: 'quiet'}, 'Pas de chiffres pour cette période (trop de jeux à envoyer : choisis 24 h ou 7 jours).')));
    return out;
  }
  const dl = s.deltas || {};
  out.push(h('div', {class: 'tiles'},
    tile('Joueurs', num(s.players), SPAN_NAMES[span], delta(dl.players)),
    tile('Visites', num(s.visits), null, delta(dl.visits)),
    tile('Nouveaux', num(s.new), `${num(s.returning)} revenus`),
    tile('Session moyenne', lasting(s.avg), `${String(s.hours).replace('.', ',')} h en tout`, delta(dl.avg)),
    tile('Partis en < 1 min', pct(s.bounce), 'nouveaux joueurs'),
    tile('Revenus J1 · J7', `${pct(s.d1)} · ${pct(s.d7)}`, 'le lendemain, la semaine'),
    tile('Robux', num(s.robux), `≈ ${num(s.net)} pour toi · ${num(s.payers)} payeur(s)`, delta(dl.robux)),
    tile('Note', s.rating != null ? String(s.rating).replace('.', ',') + ' ★' : '—', `${num(s.reviews)} avis`),
    tile('FPS serveurs', s.fps != null ? String(s.fps).replace('.', ',') : '—', s.live ? `${s.live} en ligne` : null),
    tile('Erreurs', num(s.errors || (s.top_errors || []).reduce((sum, e) => sum + (e.count || 0), 0)), 'scripts des serveurs')));
  out.push(card('Joueurs', chart('players-' + g.id, s.series, s.releases, 'joueurs')));
  if ((s.series.robux || []).some((v) => v)) {
    out.push(card('Robux', chart('robux-' + g.id, {start: s.series.start, bucket: s.series.bucket, players: s.series.robux}, null, 'Robux')));
  }
  const feed = now.feed || [];
  out.push(card('En direct', feed.length ? h('ul', {class: 'feed'}, ...feed.map((e) => {
    const [icon, text] = describe(e);
    const who = e.p || (e.u > 0 ? '#' + e.u : e.u < 0 ? 'Joueur test (Studio)' : '');
    return h('li', {}, h('span', {class: 't'}, clock(e.t)), h('span', {class: 'i'}, icon),
      h('span', {class: 'd'}, who ? h('b', {}, who + ' ') : null, text));
  })) : h('p', {class: 'quiet'}, 'Rien dans la dernière heure.')));
  const alerts = ((statsData.alerts || {})[span] || []).filter((a) => a.game === g.id);
  if (alerts.length || (s.top_errors || []).length) {
    out.push(card('Ce qui ne marche pas', ...alerts.map((a) => h('div', {class: 'alert ' + (a.severity || '')},
      h('span', {class: 'icon'}, a.icon || '⚠️'), h('div', {}, h('b', {}, a.title), a.detail ? h('p', {}, a.detail) : null))),
    ...(s.top_errors || []).map((e) => h('div', {class: 'alert'}, h('span', {class: 'icon'}, '🐞'),
      h('div', {}, h('b', {}, e.msg), h('p', {}, `${e.script} · ${num(e.count)} serveur(s)`))))));
  }
  if ((s.items || []).length) {
    out.push(card('Ce qui se vend', h('ul', {class: 'items'}, ...s.items.map((i) => h('li', {},
      h('span', {class: 'i'}, i.kind === 'pass' ? '🎟' : '🛒'), h('span', {class: 'name'}, i.name),
      h('span', {class: 'n'}, `${num(i.count)} × · ${num(i.robux)} R$`))))));
  }
  const reviews = (statsData.reviews || []).filter((r) => r.game === g.id);
  if (reviews.length) out.push(card('Avis des joueurs', ...reviews.slice(0, 8).map(reviewRow)));
  return out;
}

/* ---------- Screen ---------- */

function renderStats() {
  if (!statsOpen) return;
  const body = $('#stats-body');
  const g = statsGame ? gameOf(statsGame) : null;
  if (statsGame && !g) statsGame = null;
  $('#stats-title').textContent = g ? g.name : 'Statistiques';
  const icon = $('#stats-icon');
  icon.hidden = !g;
  if (g) icon.replaceWith(Object.assign(gameAvatar(g), {id: 'stats-icon'}));
  $('#stats-sub').textContent = statsData ? `Mis à jour ${ago(statsData.at)}` + (statsLoading ? ' · …' : '') : (statsLoading ? 'Lecture…' : '');
  for (const b of document.querySelectorAll('#periods button')) b.classList.toggle('on', b.dataset.span === statsSpan);
  // Drawn again only when something shown changed (a reading with nothing new keeps the page as it is).
  const key = JSON.stringify([statsData ? statsData.at : 0, statsData ? statsData.period_at : 0, statsSpan, statsGame, statsTap,
    !statsData && statsLoading]);
  if (key === statsKey && body.childElementCount) return;
  statsKey = key;
  const keep = body.scrollTop;
  if (!statsData) {
    body.replaceChildren(h('div', {class: 'empty'}, h('p', {}, statsLoading ? 'Lecture des statistiques…' :
      'Pas encore de statistiques. Sur ton PC, VibeBlox doit être ouvert, avec l’appli reliée (Paramètres › Téléphone) et ' +
      '« Statistiques de tes jeux dans l’appli » activé. Les chiffres arrivent en moins d’une minute.')));
    return;
  }
  body.replaceChildren(...(g ? gameScreen(g) : overviewScreen()),
    h('p', {class: 'foot'}, `Comparé avec ${SPAN_BEFORE[statsSpan]}. Les tests dans Studio sont exclus quand le projet le demande (Mon jeu › Réglages).`));
  body.scrollTop = keep;
}

function renderStatsEntry() {
  const box = $('#stats-entry');
  if (!box) return;
  const d = statsData;
  const online = d ? (d.now || {}).online || 0 : 0;
  const week = d ? ((d.totals || {})['7'] || {}) : null;
  box.hidden = !d && !statsIssue;
  box.replaceChildren(h('span', {class: 'icon'}, '📊'),
    h('div', {class: 'info'}, h('b', {}, 'Statistiques de tes jeux'),
      h('span', {class: online ? 'online' : ''}, d ? (online ? `● ${num(online)} en jeu maintenant · ` : '') +
        `${num(week.players)} joueurs cette semaine` : 'Touche pour les voir')),
    h('span', {class: 'chev'}, '›'));
}

async function loadStats() {
  if (!cfg) return;
  statsLoading = true;
  renderStats();
  try {
    if (!statsIssue) await loadThreads();
    if (statsIssue) {
      const issue = await cached(`/repos/${cfg.repo}/issues/${statsIssue}`);
      if (issue) await takeStats(issue);
    }
  } catch (e) {
    if (!(e instanceof Refused) && navigator.onLine !== false) console.warn(e);
  } finally {
    statsLoading = false;
    renderStats();
    renderStatsEntry();
  }
}

function scheduleStats() {
  clearTimeout(statsTimer);
  if (!statsOpen || document.visibilityState !== 'visible') return;
  statsTimer = setTimeout(async () => { await loadStats(); scheduleStats(); }, POLL_STATS);
}

function openStats(game = null) {
  statsOpen = true;
  statsGame = game;
  statsTap = null;
  show('stats');
  $('#stats-body').scrollTop = 0;
  renderStats();
  loadStats().then(scheduleStats);
}

function openGame(id) {
  statsGame = id;
  statsTap = null;
  $('#stats-body').scrollTop = 0;
  renderStats();
}

function closeStats() {
  if (statsGame) { statsGame = null; statsTap = null; $('#stats-body').scrollTop = 0; renderStats(); return; }
  statsOpen = false;
  clearTimeout(statsTimer);
  back();
}

document.addEventListener('DOMContentLoaded', () => {
  $('#stats-back').onclick = closeStats;
  $('#stats-refresh').onclick = () => loadStats();
  $('#stats-entry').onclick = () => openStats();
  for (const b of document.querySelectorAll('#periods button')) {
    b.onclick = () => { statsSpan = b.dataset.span; write('vb-stats-span', statsSpan); statsTap = null; renderStats(); };
  }
  document.addEventListener('visibilitychange', () => {
    if (!statsOpen) return;
    if (document.visibilityState === 'visible') loadStats().then(scheduleStats);
    else clearTimeout(statsTimer);
  });
  // « Mis à jour il y a … » moves on between two readings.
  setInterval(() => { if (statsOpen && statsData) $('#stats-sub').textContent = `Mis à jour ${ago(statsData.at)}`; }, 15000);
  renderStatsEntry();
});
