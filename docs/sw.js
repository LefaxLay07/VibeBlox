/* Service worker of the VibeBlox phone app: starts the app without network, and turns VibeBlox's push (sent from the
   PC, without data) into notifications by reading the newest messages of the private repository with the token. */
importScripts('common.js');

const CACHE = 'vibeblox-app-2';
const SHELL = ['./', 'index.html', 'app.css', 'app.js', 'stats.js', 'common.js', 'manifest.webmanifest', 'icon-192.png',
  'icon-512.png', 'badge-96.png', 'apple-touch-icon.png', 'favicon-64.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});

/* The app's own files: network first (a new version is used at once), the copy when offline. */
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const reply = await fetch(event.request, {cache: 'no-cache'});
      if (reply.ok && reply.type === 'basic') cache.put(event.request, reply.clone());
      return reply;
    } catch (e) {
      const kept = await cache.match(event.request, {ignoreSearch: true});
      return kept || (event.request.mode === 'navigate' ? cache.match('index.html') : Response.error());
    }
  })());
});

async function newest(cfg) {
  const url = `${cfg.api}/repos/${cfg.repo}/issues/comments?sort=created&direction=desc&per_page=20`;
  const reply = await fetch(url, {cache: 'no-store', headers: {
    Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + cfg.token, 'X-GitHub-Api-Version': '2022-11-28'}});
  if (!reply.ok) throw new Error('GitHub ' + reply.status);
  return reply.json();
}

async function names(cfg) {
  return (await VB.store.get('threads')) || {};
}

async function notifyNewest() {
  const cfg = await VB.store.get('cfg');
  let shown = 0;
  if (cfg && cfg.token) {
    try {
      const last = (await VB.store.get('notified')) || 0;
      const list = (await newest(cfg)).filter((c) => VB.isBot(c) && c.id > last).reverse().slice(-3);
      const projects = await names(cfg);
      for (const c of list) {
        const n = VB.notification(c, projects[VB.issueOf(c)]);
        await self.registration.showNotification(n.title, {body: n.body, tag: 'c' + n.id, icon: 'icon-192.png',
          badge: 'badge-96.png', data: {issue: n.issue}, timestamp: Date.parse(c.created_at) || Date.now()});
        shown++;
      }
      if (list.length) await VB.store.set('notified', Math.max(last, ...list.map((c) => c.id)));
      const badge = ((await VB.store.get('badge')) || 0) + list.length;
      await VB.store.set('badge', badge);
      if (self.navigator.setAppBadge && badge) self.navigator.setAppBadge(badge).catch(() => {});
    } catch (e) {
      /* below: a notification is always shown for a push (iPhone requires it) */
    }
  }
  if (!shown) {
    await self.registration.showNotification('VibeBlox', {body: cfg ? 'Nouveau message de ton équipe.' :
      'Ouvre l’appli pour la relier à VibeBlox.', tag: 'vibeblox', icon: 'icon-192.png', badge: 'badge-96.png', data: {}});
  }
}

self.addEventListener('push', (event) => event.waitUntil(notifyNewest()));

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const issue = event.notification.data && event.notification.data.issue;
  const target = new URL(issue ? `./?t=${issue}` : './', self.registration.scope).href;
  event.waitUntil((async () => {
    const open = await self.clients.matchAll({type: 'window', includeUncontrolled: true});
    for (const client of open) {
      if (new URL(client.url).origin === self.location.origin) {
        client.postMessage({open: issue || 0});
        return client.focus();
      }
    }
    return self.clients.openWindow(target);
  })());
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.badge === 0) {
    VB.store.set('badge', 0);
    if (self.navigator.clearAppBadge) self.navigator.clearAppBadge().catch(() => {});
  }
});
