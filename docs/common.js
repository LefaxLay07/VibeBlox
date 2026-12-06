/* Shared by the page (app.js) and the service worker (sw.js): the settings kept in IndexedDB, and how a message of the
   private repository is read (who wrote it, what VibeBlox put in its hidden "<!-- vb {...} -->" part). */
(function (g) {
  'use strict';
  const ICONS = {done: '✅', question: '❓', form: '❓', waiting: '⏳', stuck: '⚠️', failed: '❌', review: '⭐',
    game_error: '🐞', game_drop: '📉', goal: '🎯', weekly: '📅', discord: '📣', test: '🔔'};
  const META = '<!-- vb ';
  const PUSH_ON = '<!-- vibeblox-push ';
  const PUSH_OFF = '<!-- vibeblox-push-off ';

  const store = {
    db: null,
    open() {
      if (this.db) return Promise.resolve(this.db);
      return new Promise((ok, ko) => {
        const r = indexedDB.open('vibeblox', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('kv');
        r.onsuccess = () => { this.db = r.result; ok(r.result); };
        r.onerror = () => ko(r.error);
      });
    },
    async get(key) {
      const db = await this.open();
      return new Promise((ok, ko) => {
        const q = db.transaction('kv').objectStore('kv').get(key);
        q.onsuccess = () => ok(q.result);
        q.onerror = () => ko(q.error);
      });
    },
    async set(key, value) {
      const db = await this.open();
      return new Promise((ok, ko) => {
        const t = db.transaction('kv', 'readwrite');
        t.objectStore('kv').put(value, key);
        t.oncomplete = () => ok();
        t.onerror = () => ko(t.error);
      });
    },
    async del(key) {
      const db = await this.open();
      return new Promise((ok) => {
        const t = db.transaction('kv', 'readwrite');
        t.objectStore('kv').delete(key);
        t.oncomplete = () => ok();
        t.onerror = () => ok();
      });
    }
  };

  function meta(body) {
    body = String(body || '');
    const i = body.lastIndexOf(META);
    if (i < 0) return null;
    const j = body.indexOf('-->', i);
    try {
      const m = JSON.parse(body.slice(i + META.length, j < 0 ? undefined : j));
      return m && typeof m === 'object' ? m : null;
    } catch (e) {
      return null;
    }
  }

  function isBot(c) {
    return !!(c && (c.performed_via_github_app || (c.user && c.user.type === 'Bot')));
  }

  function isMarker(c) {
    const b = String((c && c.body) || '');
    return b.includes(PUSH_ON) || b.includes(PUSH_OFF);
  }

  /* The text to show: without hidden parts, without the GitHub-only footer (<sub>), without the mention. */
  function clean(c) {
    let t = String((c && c.body) || '').replace(/<!--[\s\S]*?-->/g, '').replace(/<sub>[\s\S]*?<\/sub>/g, '').trim();
    if (isBot(c)) t = t.replace(/^@[A-Za-z0-9-]+\s*/, '');
    return t.trim();
  }

  /* A notification of VibeBlox starts with a line (who, what) that the app draws from its meta instead. */
  function body(c) {
    const text = clean(c);
    const m = isBot(c) ? meta(c.body) : null;
    if (!m || !m.kind) return text;
    if (m.kind === 'form' && m.question && Array.isArray(m.choices) && m.choices.length) return String(m.question);
    const cut = text.indexOf('\n\n');
    if (cut < 0) return m.kind === 'test' ? text.replace(/^🔔\s*\*\*[^*]*\*\*\s*:?\s*/, '') : text;
    const first = text.slice(0, cut);
    return first.length < 260 ? text.slice(cut + 2).trim() : text;
  }

  function head(m) {
    if (!m || !m.kind) return null;
    const icon = ICONS[m.kind] || '🔔';
    if (m.kind === 'test') return {icon, who: '', what: m.title || 'Test de VibeBlox'};
    if (m.summary) return {icon, who: m.agent || '', chef: !!m.chef, what: m.title || 'Synthèse : ce qui a été fait'};
    return {icon, who: m.agent || '', chef: !!m.chef, what: m.title || ''};
  }

  /* A project's conversation: its game's name and icon (icons/… of the repository) come from the issue's description,
     written by VibeBlox from the game's Roblox page. */
  function thread(issue) {
    const t = String((issue && issue.title) || '');
    const m = t.match(/^💬 (.+) · VibeBlox$/u);
    if (m) {
      const info = meta(issue.body) || {};
      const icon = /^icons\/[A-Za-z0-9._-]{1,120}$/.test(String(info.icon || '')) ? info.icon : '';
      const game = String(info.game || '').trim().slice(0, 60);
      return {name: game || m[1], folder: m[1], icon, general: false};
    }
    if (t === '📱 VibeBlox') return {name: 'Général', general: true};
    return null;
  }

  /* The statistics of every game: one issue whose description VibeBlox keeps up to date, the numbers packed in a hidden
     part (<!-- vbstats base64 of gzip of JSON -->). */
  const STATS_TITLE = '📊 Statistiques · VibeBlox';
  const STATS_MARK = '<!-- vbstats ';

  function isStats(issue) {
    return String((issue && issue.title) || '') === STATS_TITLE;
  }

  async function stats(issue) {
    const b = String((issue && issue.body) || '');
    const i = b.lastIndexOf(STATS_MARK);
    if (i < 0) return null;
    const j = b.indexOf(' -->', i);
    const packed = b.slice(i + STATS_MARK.length, j < 0 ? undefined : j).trim();
    if (!/^[A-Za-z0-9+/=]+$/.test(packed)) return null;
    const bin = atob(packed);
    const bytes = new Uint8Array(bin.length);
    for (let k = 0; k < bin.length; k++) bytes[k] = bin.charCodeAt(k);
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    const data = JSON.parse(await new Response(stream).text());
    return data && typeof data === 'object' ? data : null;
  }

  function issueOf(c) {
    const n = parseInt(String((c && c.issue_url) || '').replace(/\/+$/, '').split('/').pop(), 10);
    return Number.isFinite(n) ? n : 0;
  }

  /* Markdown without its marks, for a notification or a preview line. */
  function plain(text) {
    return String(text || '')
      .replace(/```[\s\S]*?```/g, ' [code] ')
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '📷')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/(^|\n)\s*[-*•]\s+/g, '$1• ')
      .replace(/[*_`#>]+/g, '')
      .replace(/⁠/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function notification(c, project) {
    const m = meta(c.body) || {};
    const h = head(m);
    let title = !h ? '💬 VibeBlox'
      : m.summary ? `${h.icon} ${h.who || 'Le chef'} : ${m.title === 'Bilan de la semaine' ? 'bilan de la semaine' : 'ce qui a été fait'}`
        : [h.icon, h.who, h.what].filter(Boolean).join(' ');
    if (m.kind === 'form' && m.question) title = `❓ ${m.agent || 'L’agent'} te pose une question`;
    const where = m.project || project;
    if (where && where !== 'Général') title += ` · ${where}`;
    let text;
    if (m.kind === 'form' && m.question) {
      text = plain(m.question) + (Array.isArray(m.choices) && m.choices.length
        ? '\n' + m.choices.map((x, i) => `${i + 1}. ${x}`).join(' · ') : '');
    } else {
      text = plain(body(c));
    }
    if (text.length > 220) text = text.slice(0, 217) + '…';
    return {title, body: text || 'Nouveau message', issue: issueOf(c), id: c.id};
  }

  g.VB = {ICONS, META, PUSH_ON, PUSH_OFF, STATS_TITLE, store, meta, isBot, isMarker, clean, body, head, thread, isStats, stats, issueOf,
    plain, notification};
})(typeof self !== 'undefined' ? self : this);
