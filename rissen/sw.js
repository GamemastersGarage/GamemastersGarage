/* Keeps a copy of the editor in the browser, so it opens without internet. The words are not in here: they are in the browser's own store.
   With internet the newest editor is always fetched first; the copy is used only when that fails or takes longer than six seconds. */
const NAME = 'rissen-editor', HOME = new URL('./', self.location).href, ICONS = HOME + 'quest-icons.json';
const good = r => r && r.ok && !r.redirected && r.type === 'basic';
async function fresh(url) { const r = await fetch(url, {cache:'no-cache'}); if (good(r)) await (await caches.open(NAME)).put(url, r.clone()); return r; }
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(Promise.all([fresh(HOME), fresh(ICONS).catch(() => {})])); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url), at = u.origin + u.pathname; if (q.method !== 'GET') return;
  const url = q.mode === 'navigate' && (at === HOME || at === HOME + 'index.html') ? HOME : at === ICONS ? ICONS : ''; if (!url) return;
  const net = fresh(url); e.waitUntil(net.catch(() => {}));
  e.respondWith((async () => {
    const kept = await (await caches.open(NAME)).match(url); if (!kept) return net;
    const r = await Promise.race([net.catch(() => null), new Promise(ok => setTimeout(() => ok(null), 6000))]); return r && r.ok ? r : kept;
  })());
});
