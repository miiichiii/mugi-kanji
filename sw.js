'use strict';

// Bump this suffix for each public release.  The complete shell is installed
// as one cache generation so an active game never starts with a partial shell.
const CACHE = 'mugi-kanji-pages-v5';
const ROOT = new URL('./', self.registration.scope);
const FILES = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './art.js',
  './bank.js',
  './strokes.js',
  './free-judge.js',
  './strokes-license.txt',
  './mugi.png',
  './mugi-win.png',
  './icon-1024.png',
  './manifest.webmanifest',
  './register.js',
  './sw.js'
];
const ALLOWED_PATHS = new Set(FILES.map(file => new URL(file, ROOT).pathname));

function logicalRequest(request) {
  if (request.method !== 'GET' || request.headers.has('range')) return null;
  const url = new URL(request.url);
  if (url.origin !== ROOT.origin || !ALLOWED_PATHS.has(url.pathname)) return null;

  // Query launches (for example, the home-screen URL with a launch query)
  // use the same cache entry while the browser keeps the original URL.
  return new Request(new URL(url.pathname, ROOT), {
    method: 'GET',
    credentials: 'same-origin',
    redirect: 'error'
  });
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // addAll is intentionally atomic: a missing required file rejects install
    // instead of silently activating an incomplete application shell.
    await cache.addAll(FILES.map(file => new Request(new URL(file, ROOT), {
      cache: 'no-store',
      credentials: 'same-origin',
      redirect: 'error'
    })));
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('mugi-kanji-pages-') && key !== CACHE) {
        await caches.delete(key);
      }
    }
    await self.clients.claim();
  })());
});

async function cacheFirst(request, logical) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(logical);
  if (cached) return cached;

  try {
    const response = await fetch(request, {
      cache: 'no-store',
      credentials: 'same-origin',
      redirect: 'error'
    });
    if (response.ok) await cache.put(logical, response.clone());
    return response;
  } catch (_) {
    return (await cache.match(logical)) || Response.error();
  }
}

self.addEventListener('fetch', event => {
  const logical = logicalRequest(event.request);
  if (logical) event.respondWith(cacheFirst(event.request, logical));
});
