/* The « Statistiques » screen of the VibeBlox phone app: every game together (like Tous mes jeux on the PC) and each
   game on its own (like Mon jeu), from the statistics issue that VibeBlox keeps up to date (VB.stats in common.js).
   Two pages: « En direct » (players now, servers, the hour minute by minute, what happens) and « Toutes les stats »
   (every section of Mon jeu over 24 h, 7 or 30 days).
   Uses app.js: cfg, cached, show, avatar, color, toast, read, write. */
'use strict';

const POLL_STATS = 10000;
const SPAN_NAMES = {'1': '24 h', '7': '7 jours', '30': '30 jours'};
const SPAN_BEFORE = {'1': 'la veille', '7': 'la semaine d’avant', '30': 'le mois d’avant'};

let statsIssue = 0;             // number of the statistics issue (found in the list of issues)
let statsData = read('vb-stats', null);
let statsSpan = read('vb-stats-span', '7');
let statsView = read('vb-stats-view', 'live');   // 'live' (En direct) or 'all' (Toutes les stats)
let statsGame = null;           // id of the game shown on its own, null = every game
let statsTimer = 0;
let statsOpen = false;
let statsTap = null;            // the bar of a chart the finger is on: {chart, index}
let statsLoading = false;
let statsKey = '';
let statsBody = '';             // the description last read, not unpacked twice
let statsTouch = false;         // a finger is on the page
let statsScrolled = 0;          // when the page last moved (a fling goes on after the finger leaves)
let statsLater = 0;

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
  renderStats(true);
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
  if (bucket < 3600) return clock(t);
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
  // Minutes since arriving (the first session) or times of day.
  const at = (i) => series.minutes ? (i >= n - 1 ? i + '+ min' : i + ' min') : series.hours ? i + ' h'
    : dayLabel(series.start + i * series.bucket, series.bucket);
  const said = tapped >= 0 ? `${at(tapped)} : ${num(values[tapped])} ${unit}` : `max ${num(max)} ${unit} · touche une barre`;
  return h('div', {class: 'chart'}, h('div', {class: 'plot'}, box, ...labels),
    h('div', {class: 'axis'}, h('span', {}, at(0)), h('span', {class: 'said'}, said), h('span', {}, at(n - 1))));
}

/* ---------- Pieces shared by the screens ---------- */

/* Players in the game now: Roblox's own count when the game has a universe (exact), else the servers' heartbeats. */
function heroNow(online, servers, note, source) {
  return h('div', {class: 'hero' + (online ? ' live' : '')}, h('span', {class: 'pulse'}),
    h('div', {}, h('b', {}, num(online)), h('span', {}, online === 1 ? ' joueur en jeu maintenant' : ' joueurs en jeu maintenant'),
      source ? h('small', {class: 'source'}, source) : null),
    h('span', {class: 'servers'}, servers, note ? h('br') : null, note || null));
}

function sourceText(now) {
  return now.source === 'roblox' ? 'compté par Roblox' : 'd’après les serveurs du jeu';
}

/* Horizontal bars: [{label, value, note}], the longest bar for the biggest value. */
function barList(rows, unit) {
  if (!rows.length) return h('p', {class: 'quiet'}, 'Rien sur cette période.');
  const max = Math.max(...rows.map((r) => r.value || 0), 1);
  return h('ul', {class: 'hbars'}, ...rows.map((r) => {
    const fill = h('span', {class: 'fill'});
    fill.style.width = Math.max(2, (r.value || 0) / max * 100) + '%';
    return h('li', {}, h('div', {class: 'row'}, h('span', {class: 'name'}, r.label),
      h('span', {class: 'n'}, r.text != null ? r.text : num(r.value) + (unit ? ' ' + unit : ''))),
    h('div', {class: 'track'}, fill), r.note ? h('span', {class: 'sub'}, r.note) : null);
  }));
}

function table(heads, rows) {
  return h('div', {class: 'scroll-x'}, h('table', {class: 'grid'}, h('thead', {}, h('tr', {}, ...heads.map((x) => h('th', {}, x)))),
    h('tbody', {}, ...rows.map((r) => h('tr', {}, ...r.map((c) => h('td', {}, c == null ? '—' : c)))))));
}

function stars(list) {
  const total = (list || []).reduce((a, b) => a + (b || 0), 0);
  if (!total) return null;
  return barList([5, 4, 3, 2, 1].map((n) => ({label: '★'.repeat(n), value: list[n - 1] || 0})), 'avis');
}

function decimal(v) { return v == null ? '—' : String(v).replace('.', ','); }

/* ---------- Who plays (devices, countries, languages, hours) and the goals of Mon jeu ---------- */
const DEVICES = {telephone: '📱 Téléphone', tablette: '📱 Tablette', pc: '💻 PC', console: '🎮 Console', vr: '🥽 Casque VR', '?': 'Inconnu'};
let regionNames = null, languageNames = null;
try { regionNames = new Intl.DisplayNames(['fr'], {type: 'region'}); languageNames = new Intl.DisplayNames(['fr'], {type: 'language'}); }
catch (e) { /* old browser: codes as they are */ }
function country(code) {
  if (!code || code === '?') return 'Inconnu';
  if (code === 'Autres') return 'Autres';
  const flag = /^[A-Z]{2}$/.test(code) ? String.fromCodePoint(...[...code].map((c) => 0x1F1E6 + c.charCodeAt(0) - 65)) + ' ' : '';
  let name = code;
  try { name = regionNames ? regionNames.of(code) : code; } catch (e) { /* unknown code */ }
  return flag + name;
}
function language(code) {
  if (!code || code === '?') return 'Inconnue';
  if (code === 'Autres') return 'Autres';
  try { return languageNames ? languageNames.of(code.replace('_', '-')) : code; } catch (e) { return code; }
}
function hourText(hour) { return hour == null ? '—' : hour + ' h'; }

function whoPlays(g, a) {
  if (!a || !((a.devices || []).length || (a.countries || []).length || (a.profile || []).some((v) => v))) return null;
  const row = (label) => (r) => ({label: label(r.key), value: r.players,
    text: `${num(r.players)} · ${pct(r.share)}`, note: `partis < 1 min : ${pct(r.bounce)}${r.d1 != null ? ' · J1 ' + pct(r.d1) : ''}`});
  const parts = [];
  if (a.peak) {
    parts.push(h('div', {class: 'tiles'}, tile('Heure de pointe', hourText(a.peak.hour), `${decimal(a.peak.players)} joueurs en moyenne`),
      tile('Heure creuse', a.low ? hourText(a.low.hour) : '—', 'heure du PC')));
  }
  if ((a.devices || []).length) parts.push(h('div', {}, h('h3', {}, 'Appareils'), barList(a.devices.map(row((k) => DEVICES[k] || k)))));
  if ((a.countries || []).length) parts.push(h('div', {}, h('h3', {}, 'Pays'), barList(a.countries.map(row(country)))));
  if ((a.languages || []).length) {
    parts.push(h('div', {}, h('h3', {}, 'Langues'), barList(a.languages.map((r) => ({label: language(r.key), value: r.players,
      text: `${num(r.players)} · ${pct(r.share)}`})))));
  }
  const profile = (a.profile || []).map((v) => v || 0);
  if (profile.some((v) => v)) {
    parts.push(h('div', {class: 'sub-chart'}, h('h3', {}, 'Joueurs présents selon l’heure (heure du PC)'),
      chart('hours-' + g.id, {start: 0, bucket: 3600, players: profile, hours: true}, null, 'joueurs en moyenne')));
  }
  if (a.covered != null && a.covered < 100) {
    parts.push(h('p', {class: 'hint'}, `Appareil connu pour ${pct(a.covered)} des visites : réinstalle le module dans Mon jeu sur le PC puis republie le jeu pour les autres.`));
  }
  return card('Les joueurs', ...parts);
}

function goalsCard(g) {
  const list = g.goals || [];
  if (!list.length) return null;
  return card('Objectifs', h('ul', {class: 'goals'}, ...list.map((o) => {
    const fill = h('span', {class: 'fill'});
    fill.style.width = Math.max(2, Math.min(100, o.progress || 0)) + '%';
    return h('li', {class: o.met ? 'met' : ''},
      h('div', {class: 'row'}, h('span', {class: 'name'}, (o.met ? '✅ ' : '🎯 ') + o.text),
        h('span', {class: 'n'}, o.progress == null ? '—' : Math.round(o.progress) + ' %')),
      h('div', {class: 'track'}, fill),
      h('span', {class: 'sub'}, o.detail ? o.detail[0].toUpperCase() + o.detail.slice(1) : `Maintenant : ${o.shown} · objectif : ${o.target}${o.period ? ' · ' + o.period : ''}`));
  })));
}

function ccuCard(g, s) {
  const c = s.ccu;
  if (!c || !(c.peak || []).some((v) => v)) return null;
  return card('Joueurs en même temps (CCU)', chart('ccu-' + g.id, {start: c.start, bucket: c.bucket, players: c.peak}, s.releases, 'au plus'),
    h('p', {class: 'hint'}, `Pic : ${num(s.ccu_peak)}${s.ccu_peak_at ? ' (' + dayLabel(s.ccu_peak_at, 86400) + ' à ' + clock(s.ccu_peak_at) + ')' : ''} · moyenne : ${decimal(s.ccu_avg)}. Compté d’après les sessions du jeu.`));
}

function bestHours(best) {
  if (!best) return null;
  const lines = [`Pointe vers ${hourText(best.peak_hour)} (${decimal(best.peak_players)} joueurs en moyenne, tous les jeux).`,
    `Publie une mise à jour vers ${hourText(best.publish_hour)}, juste avant.`,
    best.day_name ? `Jour le plus chargé : ${best.day_name}.` : null,
    best.quiet_day_name ? `Le plus calme pour redémarrer les serveurs : ${best.quiet_day_name} vers ${hourText(best.low_hour)}.` : null];
  return card('Meilleures heures pour publier', ...lines.filter(Boolean).map((l) => h('p', {}, l)));
}

/* Players minute by minute over the last hour (from the servers' heartbeats). */
function minuteChart(id, now) {
  const curve = now.curve || [];
  if (!curve.some((v) => v)) return h('p', {class: 'quiet'}, 'Pas de serveur entendu dans la dernière heure.');
  return chart(id, {start: now.start, bucket: now.bucket || 60, players: curve}, null, 'joueurs');
}

/* New lines of a live feed light up once (the feed is read again every 10 s). */
const feedSeen = new Set();
let feedPrimed = false;

function feedList(items, withGame) {
  if (!items.length) return h('p', {class: 'quiet'}, 'Rien dans la dernière heure.');
  const fresh = [];
  const list = h('ul', {class: 'feed live'}, ...items.map(({e, g}) => {
    const key = `${g ? g.id : ''}|${e.t}|${e.n}|${e.u}`;
    const isNew = feedPrimed && !feedSeen.has(key);
    fresh.push(key);
    const [icon, text] = describe(e);
    const who = e.p || (e.u > 0 ? '#' + e.u : e.u < 0 ? 'Joueur test (Studio)' : '');
    return h('li', {class: isNew ? 'new' : null}, h('span', {class: 't'}, clock(e.t)), h('span', {class: 'i'}, icon),
      h('span', {class: 'd'}, withGame && g ? h('span', {class: 'game'}, g.name + ' · ') : null, who ? h('b', {}, who + ' ') : null, text));
  }));
  for (const k of fresh) feedSeen.add(k);
  feedPrimed = true;
  return list;
}

function alertsFor(span, game) {
  return ((statsData.alerts || {})[span] || []).filter((a) => !game || a.game === game.id);
}

function alertRows(alerts, withGame) {
  return alerts.map((a) => {
    const g = gameOf(a.game);
    return h('div', {class: 'alert ' + (a.severity || ''), onclick: withGame && g ? () => openGame(g.id) : null},
      h('span', {class: 'icon'}, a.icon || '⚠️'),
      h('div', {}, h('b', {}, a.title), withGame && g ? h('span', {class: 'game'}, g.name) : null, a.detail ? h('p', {}, a.detail) : null));
  });
}

/* ---------- Every game ---------- */

function overviewLive() {
  const d = statsData;
  const games = [...(d.games || [])].sort((a, b) => ((b.now || {}).online || 0) - ((a.now || {}).online || 0));
  const out = [];
  const online = (d.now || {}).online || 0;
  const roblox = games.some((g) => (g.now || {}).source === 'roblox');
  out.push(heroNow(online, `${num((d.now || {}).servers || 0)} serveur(s)`, null, roblox ? 'compté par Roblox' : null));
  out.push(card('En jeu maintenant', h('ul', {class: 'games'}, ...games.map((g) => {
    const now = g.now || {};
    return h('li', {onclick: () => openGame(g.id)}, gameAvatar(g),
      h('div', {class: 'info'}, h('b', {}, g.name),
        h('span', {class: now.online ? 'online' : 'quiet'}, now.online ? `● ${num(now.online)} en jeu · ${num(now.servers)} serveur(s)`
          : 'Dernier joueur ' + ago(g.last))),
      h('div', {class: 'figures'}, h('b', {}, num(now.hour || 0)), h('span', {}, 'sur l’heure')),
      h('span', {class: 'chev'}, '›'));
  }))));
  const feed = games.flatMap((g) => ((g.now || {}).feed || []).map((e) => ({e, g}))).sort((a, b) => b.e.t - a.e.t).slice(0, 30);
  out.push(card('Ce qui se passe', feedList(feed, true)));
  return out;
}

function overviewAll() {
  const d = statsData;
  const span = statsSpan;
  const t = (d.totals || {})[span] || {};
  const out = [];
  const dl = t.deltas || {};
  out.push(h('div', {class: 'tiles'},
    tile('Joueurs', num(t.players), SPAN_NAMES[span], delta(dl.players)),
    tile('Visites', num(t.visits), null, delta(dl.visits)),
    tile('Nouveaux', num(t.new), t.players ? pct(100 * t.new / t.players) + ' des joueurs' : null),
    tile('Session moyenne', lasting(t.avg), null, delta(dl.avg)),
    tile('Temps de jeu', decimal(t.hours) + ' h', 'tous les jeux'),
    tile('Robux', num(t.robux), `≈ ${num(t.net)} pour toi · ${num(t.payers)} payeur(s)`, delta(dl.robux)),
    tile('Note', t.rating != null ? decimal(t.rating) + ' ★' : '—', `${num(t.reviews)} avis`),
    tile('Erreurs', num(t.errors), 'sur les serveurs en ligne')));
  out.push(card('Joueurs · tous les jeux', chart('all', t.series, null, 'joueurs')));
  const best = bestHours(t.best);
  if (best) out.push(best);
  const alerts = alertsFor(span);
  if (alerts.length) out.push(card('Ce qui ne marche pas', ...alertRows(alerts.slice(0, 8), true)));
  const games = [...(d.games || [])].sort((a, b) => (((b.spans[span] || {}).players || 0) - ((a.spans[span] || {}).players || 0)));
  out.push(card('Tes jeux', table(['Jeu', 'Joueurs', 'Session', 'Partis < 1 min', 'J1', 'Robux', 'Note'], games.map((g) => {
    const s = g.spans[span] || {};
    const name = h('a', {class: 'link', onclick: () => openGame(g.id)}, g.name);
    return [name, num(s.players), lasting(s.avg), pct(s.bounce), pct(s.d1), num(s.robux), s.rating != null ? decimal(s.rating) + ' ★' : '—'];
  }))));
  const reviews = d.reviews || [];
  if (reviews.length) out.push(card('Derniers avis', ...reviews.slice(0, 10).map(reviewRow)));
  if ((d.missing || []).length) {
    out.push(card('Jeux sans statistiques', h('p', {class: 'quiet'}, (d.missing || []).map((m) => m.name).join(', ') +
      '. Installe le module dans Mon jeu › Réglages sur le PC.')));
  }
  return out;
}

function reviewRow(r) {
  const g = gameOf(r.game);
  const marks = r.rating ? '★'.repeat(r.rating) + '☆'.repeat(5 - r.rating) : '';
  return h('div', {class: 'review' + (r.rating && r.rating <= 2 ? ' bad' : '')},
    h('div', {class: 'top'}, h('span', {class: 'stars'}, marks), h('span', {class: 'who'},
      [r.player, g && !statsGame ? g.name : null, r.version != null ? 'v' + r.version : null].filter(Boolean).join(' · ')),
      h('span', {class: 'when'}, ago(r.t))),
    r.text ? h('p', {}, r.text) : null);
}

/* ---------- One game ---------- */

function gameLive(g) {
  const now = g.now || {};
  const out = [];
  const late = !g.open && now.ref && Date.now() / 1000 - now.ref > 90
    ? `serveurs relus ${ago(now.ref)} (projet fermé sur le PC)` : null;
  out.push(heroNow(now.online || 0, `${num(now.servers || 0)} serveur(s) · ${num(now.hour || 0)} sur l’heure` + signalText(g, now),
    late, sourceText(now)));
  if (now.source === 'roblox' && now.ours != null && Math.abs((now.ours || 0) - (now.online || 0)) >= 2) {
    out.push(h('p', {class: 'hint'}, `Les serveurs du jeu en annoncent ${num(now.ours)} : certains n’envoient pas encore leur signal ` +
      '(ancienne version publiée) ou arrivent en retard. Le nombre du haut est celui de Roblox.'));
  }
  out.push(card('Joueurs · la dernière heure', minuteChart('minutes-' + g.id, now)));
  const list = now.list || [];
  if (list.length) {
    out.push(card('Serveurs', table(['Joueurs', 'FPS', 'Mémoire', 'Version', 'Signal'], list.map((s) => [
      num(s.players), s.fps != null ? decimal(s.fps) : '—', s.mem != null ? num(s.mem) + ' Mo' : '—', s.v != null ? 'v' + s.v : '—',
      s.state === 'weak' ? `◐ ${s.age} s` : `● ${s.age} s`]))));
  }
  if ((now.events || []).length) {
    out.push(card('Ce que font les joueurs · la dernière heure', barList(now.events.map((e) => ({label: String(e.name).replace(/_/g, ' '),
      value: e.count})), 'fois')));
  }
  out.push(card('En direct', feedList((now.feed || []).map((e) => ({e, g})), false)));
  return out;
}

function gameAll(g) {
  const span = statsSpan;
  const s = g.spans[span];
  const out = [];
  if (!s) {
    out.push(card(null, h('p', {class: 'quiet'}, 'Pas de chiffres pour cette période.')));
    return out;
  }
  const more = s.more || {};
  const dl = s.deltas || {};
  out.push(h('div', {class: 'tiles'},
    tile('Joueurs', num(s.players), SPAN_NAMES[span], delta(dl.players)),
    tile('Visites', num(s.visits), null, delta(dl.visits)),
    tile('Nouveaux', num(s.new), `${num(s.returning)} revenus`),
    tile('Session moyenne', lasting(s.avg), `${decimal(s.hours)} h en tout`, delta(dl.avg)),
    tile('En même temps', num(s.ccu_peak), `pic · moyenne ${decimal(s.ccu_avg)}`, delta(dl.ccu_peak)),
    tile('Partis en < 1 min', pct(s.bounce), 'nouveaux joueurs'),
    tile('Revenus J1 · J7', `${pct(s.d1)} · ${pct(s.d7)}`, 'le lendemain, la semaine'),
    tile('Robux', num(s.robux), `≈ ${num(s.net)} pour toi · ${num(s.payers)} payeur(s)`, delta(dl.robux)),
    tile('Note', s.rating != null ? decimal(s.rating) + ' ★' : '—', `${num(s.reviews)} avis`),
    tile('FPS serveurs', s.fps != null ? decimal(s.fps) : '—', s.live ? `${s.live} en ligne` : null),
    tile('Erreurs', num(s.errors || (s.top_errors || []).reduce((sum, e) => sum + (e.count || 0), 0)), 'scripts des serveurs')));
  const goals = goalsCard(g);
  if (goals) out.push(goals);
  out.push(card('Joueurs', chart('players-' + g.id, s.series, s.releases, 'joueurs')));
  const ccu = ccuCard(g, s);
  if (ccu) out.push(ccu);
  if ((s.series.robux || []).some((v) => v)) {
    out.push(card('Robux', chart('robux-' + g.id, {start: s.series.start, bucket: s.series.bucket, players: s.series.robux}, null, 'Robux')));
  }
  const alerts = alertsFor(span, g);
  if (alerts.length || (s.top_errors || []).length) {
    out.push(card('Ce qui ne marche pas', ...alertRows(alerts, false),
      ...(s.top_errors || []).map((e) => h('div', {class: 'alert'}, h('span', {class: 'icon'}, '🐞'),
        h('div', {}, h('b', {}, e.msg), h('p', {}, `${e.script} · ${num(e.count)} serveur(s)`))))));
  }
  if ((more.journey || []).length) {
    out.push(card('Le parcours des joueurs', barList(more.journey.map((j) => ({label: j.label, value: j.count,
      text: `${num(j.count)} · ${pct(j.rate)}`})))));
  }
  const first = more.first;
  if (first) {
    const leave = first.leave_minute || [];
    out.push(card('La première fois',
      h('div', {class: 'tiles'}, tile('Nouveaux joueurs', num(first.players)), tile('Première session', lasting(first.median), 'médiane'),
        tile('Partis en < 1 min', pct(first.bounce), 'nouveaux'), tile('Déjà venus, partis < 1 min', pct(first.bounce_returning))),
      leave.some((v) => v) ? h('div', {class: 'sub-chart'}, h('h3', {}, 'Minute du départ (première session)'),
        chart('leave-' + g.id, {start: 0, bucket: 60, players: leave, minutes: true}, null, 'joueurs')) : null,
      (first.last_actions || []).length ? h('div', {}, h('h3', {}, 'Dernière action avant de partir'),
        barList(first.last_actions.map((a) => ({label: a.label, value: a.count, text: `${num(a.count)} · ${pct(a.share)}`})))) : null,
      ...(first.funnels || []).map((f) => h('div', {}, h('h3', {}, 'Étapes · ' + f.name),
        barList(f.steps.map((st) => ({label: st.label, value: st.users, text: `${num(st.users)} · ${pct(st.rate)}`})))))));
  }
  const who = whoPlays(g, more.audience);
  if (who) out.push(who);
  const ret = more.retention;
  if (ret) {
    out.push(card('Le retour',
      h('div', {class: 'tiles three'}, tile('J1', pct(ret.d1), 'le lendemain'), tile('J7', pct(ret.d7), 'une semaine après'),
        tile('J30', pct(ret.d30), 'un mois après')),
      (ret.cohorts || []).length ? table(['Premier jour', 'Joueurs', 'J1', 'J7', 'J30'],
        ret.cohorts.map((c) => [c.day, num(c.players), pct(c.d1), pct(c.d7), pct(c.d30)])) : null));
  }
  const loop = more.loop;
  if (loop) {
    out.push(card('La boucle',
      h('div', {class: 'tiles'}, tile('Sessions par joueur', decimal(loop.sessions), 'sur la période'),
        tile('Morts par session', decimal(loop.deaths), 'en moyenne')),
      (loop.actions || []).length ? h('div', {}, h('h3', {}, 'Actions des joueurs'),
        barList(loop.actions.map((a) => ({label: String(a.name).replace(/_/g, ' '), value: a.count,
          text: `${num(a.count)} · ${decimal(a.per_session)} / session`})))) : null,
      (loop.next || []).length ? h('div', {}, h('h3', {}, 'Ce qui suit quoi'),
        h('ul', {class: 'items'}, ...loop.next.map((n) => h('li', {}, h('span', {class: 'name'}, `${n.from} → ${n.to}`),
          h('span', {class: 'n'}, num(n.count) + ' fois'))))) : null));
  }
  const money = more.money;
  if (money) {
    const premium = money.premium || {};
    out.push(card('L’argent',
      h('div', {class: 'tiles'}, tile('Robux dépensés', num(money.robux), `≈ ${num(money.net)} pour toi`),
        tile('Payeurs', num(money.payers), `${pct(money.conversion)} des joueurs`),
        tile('Par payeur', num(money.arppu) + ' R$', `${decimal(money.per_player)} R$ par joueur`),
        tile('Premier achat', money.first_buy_minutes != null ? lasting(money.first_buy_minutes * 60) : '—', 'après la première arrivée'),
        tile('Temps Premium', pct(premium.share_time), `${decimal(premium.hours)} h · ${num(premium.players)} joueur(s)`),
        tile('Achats', num(money.purchases), 'passes et produits')),
      (money.items || []).length ? h('div', {}, h('h3', {}, 'Ce qui se vend'),
        h('ul', {class: 'items'}, ...money.items.map((i) => h('li', {}, h('span', {class: 'i'}, i.kind === 'pass' ? '🎟' : '🛒'),
          h('span', {class: 'name'}, i.name), h('span', {class: 'n'}, `${num(i.count)} × ${num(i.price)} R$ · ${num(i.robux)} R$`))))) : null,
      (money.recent || []).length ? h('div', {}, h('h3', {}, 'Derniers achats'),
        h('ul', {class: 'items'}, ...money.recent.map((r) => h('li', {}, h('span', {class: 't'}, ago(r.t)),
          h('span', {class: 'name'}, `${r.p ? r.p + ' · ' : ''}${r.name}`), h('span', {class: 'n'}, num(r.robux) + ' R$'))))) : null,
      h('p', {class: 'hint'}, 'Prix payés par les joueurs (Roblox garde 30 %). Les gains Premium (Premium Payouts) ne sont pas lisibles par le jeu : seul le temps des joueurs Premium est compté.')));
  }
  const m = more.machine;
  if (m) {
    out.push(card('La machine',
      h('div', {class: 'tiles'}, tile('FPS moyen', decimal(m.fps), m.fps_min != null ? 'au plus bas : ' + decimal(m.fps_min) : null),
        tile('Mémoire', m.mem != null ? num(m.mem) + ' Mo' : '—', m.mem_max != null ? 'au plus : ' + num(m.mem_max) + ' Mo' : null),
        tile('Erreurs', num(m.errors), 'scripts des serveurs')),
      ...(m.top_errors || []).map((e) => h('div', {class: 'alert'}, h('span', {class: 'icon'}, '🐞'),
        h('div', {}, h('b', {}, e.msg), h('p', {}, `${e.script} · ${num(e.count)} fois`))))));
  }
  if ((more.versions || []).length) {
    out.push(card('Les mises à jour', table(['Version', 'Joueurs', 'Session', 'Partis < 1 min', 'Revenus', 'R$ / joueur', 'Erreurs'],
      more.versions.map((v) => [v.version === '?' ? 'inconnue' : 'v' + v.version, num(v.players), lasting(v.avg), pct(v.bounce),
        pct(v.came_back), decimal(v.robux_per_player), num(v.errors)]))));
  }
  const reviews = (statsData.reviews || []).filter((r) => r.game === g.id);
  const dist = stars(more.stars || s.stars);
  if (reviews.length || dist) out.push(card('Avis des joueurs', dist, ...reviews.slice(0, 8).map(reviewRow)));
  return out;
}

/* ---------- Screen ---------- */

// `auto`: drawn again because new figures came, not because of a tap. Then it waits for the finger and the fling
// to stop, as redrawing under a moving page makes it jump.
function renderStats(auto = false) {
  if (!statsOpen) return;
  clearTimeout(statsLater);
  const body = $('#stats-body');
  const g = statsGame ? gameOf(statsGame) : null;
  if (statsGame && !g) statsGame = null;
  $('#stats-title').textContent = g ? g.name : 'Statistiques';
  const icon = $('#stats-icon');
  icon.hidden = !g;
  if (g) icon.replaceWith(Object.assign(gameAvatar(g), {id: 'stats-icon'}));
  $('#stats-sub').textContent = statsData ? `Mis à jour ${ago(statsData.at)}` + (statsLoading ? ' · …' : '') : (statsLoading ? 'Lecture…' : '');
  for (const b of document.querySelectorAll('#periods button')) b.classList.toggle('on', b.dataset.span === statsSpan);
  for (const b of document.querySelectorAll('#views button')) b.classList.toggle('on', b.dataset.view === statsView);
  $('#periods').hidden = statsView === 'live';
  // Drawn again only when something shown changed (a reading with nothing new keeps the page as it is).
  const key = JSON.stringify([statsData ? statsData.at : 0, statsData ? statsData.period_at : 0, statsSpan, statsView, statsGame,
    statsTap, !statsData && statsLoading]);
  if (key === statsKey && body.childElementCount) return;
  if (auto && (statsTouch || Date.now() - statsScrolled < 400)) { statsLater = setTimeout(() => renderStats(true), 450); return; }
  statsKey = key;
  const keep = body.scrollTop;
  const sideways = [...body.querySelectorAll('.scroll-x')].map((n) => n.scrollLeft);
  if (!statsData) {
    body.replaceChildren(h('div', {class: 'empty'}, h('p', {}, statsLoading ? 'Lecture des statistiques…' :
      'Pas encore de statistiques. Sur ton PC, VibeBlox doit être ouvert, avec l’appli reliée (Paramètres › Téléphone) et ' +
      '« Statistiques de tes jeux dans l’appli » activé. Les chiffres arrivent en moins d’une minute.')));
    return;
  }
  const live = statsView === 'live';
  body.replaceChildren(...(g ? (live ? gameLive(g) : gameAll(g)) : (live ? overviewLive() : overviewAll())),
    h('p', {class: 'foot'}, live
      ? 'Joueurs en jeu : le nombre de Roblox quand le jeu est publié. Le reste vient des serveurs du jeu, relus par VibeBlox sur le PC.'
      : `Comparé avec ${SPAN_BEFORE[statsSpan]}. Les tests dans Studio sont exclus quand le projet le demande (Mon jeu › Réglages).`));
  body.scrollTop = keep;
  [...body.querySelectorAll('.scroll-x')].forEach((n, i) => { if (sideways[i]) n.scrollLeft = sideways[i]; });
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
    renderStats(true);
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
  const body = $('#stats-body');
  body.addEventListener('touchstart', () => { statsTouch = true; }, {passive: true});
  for (const end of ['touchend', 'touchcancel']) body.addEventListener(end, () => { statsTouch = false; statsScrolled = Date.now(); }, {passive: true});
  body.addEventListener('scroll', () => { statsScrolled = Date.now(); }, {passive: true, capture: true});
  $('#stats-entry').onclick = () => openStats();
  for (const b of document.querySelectorAll('#periods button')) {
    b.onclick = () => { statsSpan = b.dataset.span; write('vb-stats-span', statsSpan); statsTap = null; renderStats(); };
  }
  for (const b of document.querySelectorAll('#views button')) {
    b.onclick = () => {
      statsView = b.dataset.view;
      write('vb-stats-view', statsView);
      statsTap = null;
      $('#stats-body').scrollTop = 0;
      renderStats();
    };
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
