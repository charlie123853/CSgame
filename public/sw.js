// The service worker that makes CSGame an app: it keeps a copy of the games, exam practice and
// the spec on the device, so they open with no connection.
//
// pwa.js registers it as /sw.js?v=<version>, a new version with every change to the site, so each
// deploy installs a fresh copy and deletes the old one.
//
// What's kept are *guest* copies of the pages, fetched without cookies, so nobody's account is
// ever stored. A page someone opens online always comes from the server; the copy is only used
// when the network fails, and carries data-offline-copy on <body> so common.js knows it isn't a
// sign-out (their progress is kept, and syncs when they're back online).
"use strict";

const VERSION = new URL(self.location.href).searchParams.get("v") || "dev";
const CACHE = `csgame-${VERSION}`;
const OFFLINE = "/offline";
// The parts of the site that only work online: the API, and Pyodide (Python is a large download).
const NEVER = /^\/(api|pyodide)\//;

// Every stamped asset (…?v=…) a page uses: its scripts, style sheets and images.
const assetsIn = html => [...html.matchAll(/(?:href|src)="(\/[^"#]+\?v=[^"#]+)"/g)].map(m => m[1].replace(/&amp;/g, "&"));

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const list = await fetch("/app/offline-pages.json", { credentials: "omit", cache: "no-store" }).then(r => r.json());
    const assets = new Set(list.assets || []);
    // The offline page has to work; any other page that fails is just left out.
    const keep = async (path, required) => {
      try {
        const res = await fetch(path, { credentials: "omit", cache: "no-store" });
        if (!res.ok || res.redirected) throw new Error(`${path}: ${res.status}`);
        for (const a of assetsIn(await res.clone().text())) assets.add(a);
        await cache.put(path, res);
      } catch (err) {
        if (required) throw err;
      }
    };
    await keep(OFFLINE, true);
    await Promise.all(list.pages.filter(p => p !== OFFLINE).map(p => keep(p, false)));
    await Promise.all([...assets].map(a => cache.add(new Request(a, { credentials: "omit" })).catch(() => {})));
    // Take over straight away rather than waiting for every tab to close: each page is a fresh
    // load, so nothing open is relying on the old copy.
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) if (name.startsWith("csgame-") && name !== CACHE) await caches.delete(name);
    // Navigation preload starts fetching a page while this worker wakes up, so being an app
    // never makes a page slower.
    if (self.registration.navigationPreload) await self.registration.navigationPreload.enable();
    await self.clients.claim();
  })());
});

// The saved copy of a page, marked as an offline copy, with the same headers it was saved with
// (so Python's input() still works: it needs the cross-origin isolation headers).
async function offlineCopy(path) {
  const cache = await caches.open(CACHE);
  const saved = await cache.match(path, { ignoreSearch: true }) || await cache.match(OFFLINE);
  if (!saved) return Response.error();
  const html = (await saved.text()).replace("<body ", "<body data-offline-copy ");
  const headers = new Headers(saved.headers);
  headers.delete("content-length");
  headers.delete("etag");
  return new Response(html, { status: 200, headers });
}

async function page(event) {
  try {
    const res = await event.preloadResponse || await fetch(event.request);
    // While the server is down or restarting (502, 503, 504), the saved copy beats an error page.
    if (res.status >= 502 && res.status <= 504) {
      const path = new URL(event.request.url).pathname;
      if (await caches.match(path, { ignoreSearch: true, cacheName: CACHE })) return offlineCopy(path);
    }
    return res;
  } catch {
    return offlineCopy(new URL(event.request.url).pathname);
  }
}

// Stamped files never change, so the saved copy is used first. Anything else (an icon, the
// manifest) comes from the network when it can.
async function asset(request, stamped) {
  const cache = await caches.open(CACHE);
  if (stamped) {
    const saved = await cache.match(request);
    if (saved) return saved;
  }
  try {
    const res = await fetch(request);
    // Only whole files are kept (not a 206 part of one, for audio).
    if (stamped && res.status === 200 && res.type === "basic") cache.put(request, res.clone()).catch(() => {});
    return res;
  } catch (err) {
    const saved = await cache.match(request, { ignoreSearch: !stamped });
    if (saved) return saved;
    throw err;
  }
}

self.addEventListener("fetch", event => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || NEVER.test(url.pathname) || url.pathname === "/sw.js") return;
  if (request.mode === "navigate") return event.respondWith(page(event));
  event.respondWith(asset(request, url.searchParams.has("v")));
});
