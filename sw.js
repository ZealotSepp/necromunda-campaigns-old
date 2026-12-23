// Keeps a copy of the site on the phone. Online it always asks for the newest version first,
// so edits show up as usual; offline, or after 5 slow seconds, it uses the copy.
const VERSION = 202612231410;                       // goes up with every release, which makes phones replace their copy
const CACHE = 'necromunda-' + VERSION;
const FILES = ['./', 'index.html', 'site.json', 'rules.json', 'data.json', 'banner.png', 'manifest.json', 'icon-192.png', 'icon-180.png'];
const FONTS = "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:ital,wght@0,400;0,600;0,700;1,400&family=VT323&display=swap";

// Fonts are a bonus: if they can't be fetched, the app still installs.
async function saveFonts(cache) {
  const css = await fetch(FONTS);
  if (!css.ok) return;
  const files = [...(await css.clone().text()).matchAll(/url\(([^)]+)\)/g)].map(m => m[1].replace(/["']/g, ''));
  await cache.put(FONTS, css);
  await Promise.all(files.map(f => cache.add(f)));
}

self.addEventListener('install', e => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await cache.addAll(FILES.map(f => new Request(f, { cache: 'reload' })));
  await Promise.all(['maps.json', 'history.json'].map(f => cache.add(new Request(f, { cache: 'reload' })).catch(() => {}))); // nice to have
  await saveFonts(cache).catch(() => {});
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('necromunda-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  if (url.origin === location.origin) e.respondWith(newestFirst(e, req));
  else if (req.url === FONTS || url.hostname === 'fonts.gstatic.com') e.respondWith(savedFirst(req));
  // Everything else, Munda Manager included, goes straight to the network
});

async function newestFirst(e, req) {
  const cache = await caches.open(CACHE);
  // no-cache: always check with GitHub, never trust the browser's own 10-minute copy
  const net = fetch(req.url, { cache: 'no-cache' }).then(async res => { if (res.ok) await cache.put(req, res.clone()); return res; });
  e.waitUntil(net.catch(() => {}));
  const slow = new Promise(done => setTimeout(done, 5000));
  const res = await Promise.race([net.catch(() => null), slow]);
  if (res) return res;
  return (await cache.match(req, { ignoreSearch: true, ignoreVary: true })) || (req.mode === 'navigate' && await cache.match('./')) || net;
}

async function savedFirst(req) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(req, { ignoreVary: true });
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok || res.type === 'opaque') await cache.put(req, res.clone());
  return res;
}
