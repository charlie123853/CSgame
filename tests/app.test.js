// Tests of CSGame as an installable app: the manifest, the service worker and the pages it saves for
// offline use, the head tags, /app and /offline.
"use strict";

const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { skip, useTestDatabase } = require("./helpers/database");

if (skip) {
  test("app tests", { skip }, () => {});
  return;
}

delete process.env.IOS_APP_URL;
const { server } = require("../server.js");
const db = require("../lib/db");
const { GAMES } = require("../public/js/catalog.js");
const { signUp } = require("./helpers/email");

const PUBLIC = path.join(__dirname, "..", "public");
let base, dropDatabase;
before(async () => {
  dropDatabase = await useTestDatabase();
  await db.connect();
  await new Promise(resolve => server.listen(0, resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
  server.close();
  await db.close();
  await dropDatabase();
});

const get = (url, headers = {}) => fetch(base + url, { redirect: "manual", headers });

// Width and height of a PNG or JPEG, and whether a PNG has an alpha channel.
function imageInfo(file) {
  const b = fs.readFileSync(file);
  if (b.readUInt32BE(0) === 0x89504e47) return { width: b.readUInt32BE(16), height: b.readUInt32BE(20), alpha: b[25] === 6 || b[25] === 4 };
  for (let i = 2; i < b.length;) {
    const marker = b[i + 1], len = b.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xc3) return { height: b.readUInt16BE(i + 5), width: b.readUInt16BE(i + 7), alpha: false };
    i += 2 + len;
  }
  throw new Error(`not a PNG or JPEG: ${file}`);
}

test("the manifest is served as a manifest, and every icon and screenshot is the size it says", async () => {
  const res = await get("/manifest.webmanifest");
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type"), /^application\/manifest\+json/);
  const m = await res.json();
  assert.equal(m.short_name, "CSGame");
  assert.equal(m.display, "standalone");
  assert.equal(m.scope, "/");
  assert.ok(m.start_url.startsWith("/"), "starts inside the scope");
  assert.ok(m.icons.some(i => i.sizes === "192x192" && i.purpose === "any"), "a 192px icon");
  assert.ok(m.icons.some(i => i.sizes === "512x512" && i.purpose === "any"), "a 512px icon");
  assert.ok(m.icons.some(i => i.sizes === "512x512" && i.purpose === "maskable"), "a maskable icon");
  for (const img of [...m.icons, ...m.screenshots]) {
    const file = path.join(PUBLIC, img.src);
    assert.ok(fs.existsSync(file), `${img.src} exists`);
    if (img.sizes === "any") continue;
    const { width, height } = imageInfo(file);
    assert.equal(`${width}x${height}`, img.sizes, `${img.src} is ${img.sizes}`);
    assert.equal((await get(img.src)).status, 200, `${img.src} is served`);
  }
  assert.ok(m.screenshots.some(s => s.form_factor === "wide") && m.screenshots.some(s => s.form_factor === "narrow"));
  for (const s of m.shortcuts) assert.equal((await get(s.url.replace(/#.*/, ""))).status, 200, `shortcut ${s.url}`);
});

test("every page links the manifest and the service worker, and can run edge to edge", async () => {
  for (const url of ["/", "/learn", "/exam", "/login", GAMES[0].href]) {
    const html = await (await get(url)).text();
    assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">/, url);
    const manifest = html.match(/<link rel="manifest" href="\/manifest\.webmanifest\?v=([0-9a-f]{10})">/);
    assert.ok(manifest, `${url} links the manifest`);
    assert.match(html, /<meta name="apple-mobile-web-app-capable" content="yes">/);
    assert.match(html, /<meta name="apple-mobile-web-app-title" content="CSGame">/);
    const sw = html.match(/<script src="\/js\/pwa\.js\?v=[0-9a-f]{10}" data-sw="\/sw\.js\?v=([0-9a-f]{10})"><\/script>/);
    assert.ok(sw, `${url} loads pwa.js with the service worker's address`);
    assert.equal(sw[1], manifest[1], "one app version");
    assert.match(html, /<li class="hide-installed"><a href="\/app">Get the app<\/a><\/li>/);
    assert.match(html, /<button class="icon-btn hidden" type="button" data-install /);
  }
  const res = await get("/sw.js?v=0123456789");
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type"), /javascript/);
});

test("the offline list covers every game and the revision pages, and each is a guest's page", async () => {
  const res = await get("/app/offline-pages.json");
  assert.equal(res.status, 200);
  const { pages, assets } = await res.json();
  for (const p of ["/", "/offline", "/exam", "/papers", "/spec"]) assert.ok(pages.includes(p), p);
  for (const g of GAMES.filter(g => g.ready !== false)) assert.ok(pages.includes(g.href), g.href);
  assert.ok(!pages.some(p => /^\/(api|teacher|admin|learn|lessons|leaderboard)\b/.test(p)), "nothing personal or online-only");
  for (const a of assets) assert.equal((await get(a)).status, 200, a);

  // The worker fetches each page without cookies, so even with a student signed in there is no account
  // in what it saves; and every asset a saved page needs can be fetched.
  const seen = new Set();
  for (const p of pages) {
    const r = await get(p);
    assert.equal(r.status, 200, p);
    const html = await r.text();
    assert.match(html, /<body data-role="guest"/, `${p} is a guest's page`);
    assert.doesNotMatch(html, /id="account-data"/, `${p} has no account in it`);
    for (const [, a] of html.matchAll(/(?:href|src)="(\/[^"#]+\?v=[^"#]+)"/g)) seen.add(a.replace(/&amp;/g, "&"));
  }
  for (const a of seen) assert.equal((await get(a)).status, 200, a);
});

test("a signed-in student's pages still say who they are, so only the guest copy is ever saved", async () => {
  const s = (() => {
    let cookie = "";
    return async (method, url, body) => {
      const res = await fetch(base + url, { method, redirect: "manual", headers: { ...(body ? { "Content-Type": "application/json" } : {}), ...(cookie ? { Cookie: cookie } : {}) }, body: body ? JSON.stringify(body) : undefined });
      const set = res.headers.get("set-cookie");
      if (set) cookie = set.split(";")[0];
      const type = res.headers.get("content-type") || "";
      return { status: res.status, headers: res.headers, body: type.includes("json") ? await res.json() : await res.text() };
    };
  })();
  await signUp(s, { name: "Ada", username: "adaoffline", password: "password123" });
  const r = await s("GET", "/firewall");
  assert.match(r.body, /id="account-data"/);
  assert.equal(r.headers.get("cache-control"), "no-store", "pages are never stored by the browser's cache");
});

test("/app explains how to install CSGame on every kind of device", async () => {
  const r = await get("/app");
  assert.equal(r.status, 200);
  const html = await r.text();
  assert.match(html, /<h1[^>]*>Get the CSGame app<\/h1>/);
  assert.match(html, /data-install-state="unknown"/);
  assert.match(html, /<button type="button" class="btn btn--primary hidden" data-install>/);
  for (const d of ["ios", "android", "chromebook", "desktop", "mac"]) assert.match(html, new RegExp(`<details class="card app-step" data-device="${d}">`), d);
  assert.match(html, /Add to Home Screen/);
  assert.doesNotMatch(html, /apps\.apple\.com/, "no App Store link until IOS_APP_URL is set");
  assert.match(html, new RegExp(`All ${GAMES.filter(g => g.ready !== false).length} games`));
});

test("/offline lists every game, with a Try again button", async () => {
  const r = await get("/offline");
  assert.equal(r.status, 200);
  const html = await r.text();
  assert.match(html, /<h1[^>]*>You(?:'|&#39;)re offline<\/h1>/);
  assert.match(html, /data-offline-reload/);
  for (const g of GAMES.filter(g => g.ready !== false)) assert.match(html, new RegExp(`class="game-tile[^"]*" href="${g.href}"`), g.href);
});
