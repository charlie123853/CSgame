// The Express app: EJS pages, the JSON API, static assets and Pyodide.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const express = require("express");
const { loadUser } = require("./lib/sessions");
const { HttpError } = require("./lib/security");
const { isAdmin } = require("./lib/broadcast");
const status = require("./lib/status");
const bit = require("./lib/bit");
const catalog = require("./public/js/catalog.js");
const { CHANGELOG } = require("./public/js/changelog.js");

const PUBLIC_DIR = path.join(__dirname, "public");
const PYODIDE_DIR = path.join(__dirname, "node_modules", "pyodide");

// A short hash of every file in a folder, so asset URLs change whenever their bytes do.
function stamp(dir) {
  const hash = crypto.createHash("sha256");
  (function walk(d) {
    for (const entry of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const p = path.join(d, entry.name);
      if (entry.isDirectory()) walk(p);
      else hash.update(entry.name).update(fs.readFileSync(p));
    }
  })(dir);
  return hash.digest("hex").slice(0, 10);
}

const app = express();
app.disable("x-powered-by");
// Behind a reverse proxy (nginx on the same server) every request reaches Node from the proxy, so
// req.ip comes from the X-Forwarded-For header it adds. Without this, everyone would share one address
// and one set of rate limits. The header is believed only from this server itself, so nobody can
// make up their own. TRUST_PROXY takes any Express "trust proxy" value: a number of proxies ("2"
// behind Cloudflare and nginx), or addresses ("uniquelocal" for a proxy elsewhere on a private
// network, as with Docker); "false" ignores the header.
const trustProxy = process.env.TRUST_PROXY ?? "loopback";
app.set("trust proxy", /^\d+$/.test(trustProxy) ? Number(trustProxy) : trustProxy === "false" ? false : trustProxy === "true" ? true : trustProxy);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Templates are compiled once, here, so they always match the code that is running. Without this, a
// `git pull` on a live server mixes new templates with the old app.js until the server is restarted.
// Set NODE_ENV=development to have template edits show up without a restart.
if (process.env.NODE_ENV !== "development") {
  const ejs = require("ejs");
  app.set("view cache", true);
  (function compileAll(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) compileAll(file);
      else if (entry.name.endsWith(".ejs")) ejs.cache.set(file, ejs.compile(fs.readFileSync(file, "utf8"), { filename: file, cache: true }));
    }
  })(app.get("views"));
}

// Shift One links its stylesheet with a stamp taken from the file's bytes.
app.locals.styleVersion = stamp(path.join(PUBLIC_DIR, "css"));
app.locals.assetVersion = stamp(path.join(PUBLIC_DIR, "js"));
app.locals.imageVersion = stamp(path.join(PUBLIC_DIR, "img"));
// The installed app's version (public/sw.js): it changes with anything the app keeps for offline
// use, so every deploy updates the copy on people's devices.
app.locals.appVersion = crypto.createHash("sha256")
  .update([app.locals.styleVersion, app.locals.assetVersion, app.locals.imageVersion, stamp(app.get("views")), fs.readFileSync(path.join(PUBLIC_DIR, "sw.js"), "utf8")].join())
  .digest("hex").slice(0, 10);
// The iPhone and iPad app's App Store page (ios-app/README.md), once it's published: /app links to it.
app.locals.iosAppUrl = /^https:\/\/apps\.apple\.com\//.test(process.env.IOS_APP_URL || "") ? process.env.IOS_APP_URL : "";
app.locals.icon = catalog.icon;
app.locals.mascot = catalog.mascot;
app.locals.coverHue = catalog.coverHue;
// The newest update in changelog.js: a browser that hasn't seen it shows "What's new" once.
app.locals.latestUpdate = CHANGELOG[0]?.id || "";
app.locals.nav = catalog.NAV;
app.locals.navFor = catalog.navFor;
app.locals.games = catalog.GAMES;
// What there is to master in each spec section (lib/topics.js), for the topic rings (mastery.js).
app.locals.topicIndex = require("./lib/topics").TOPIC_INDEX;
// Catalogue helpers for views: games in spec order, a game's topic tint ("p1", "p2", "mix"),
// its spec-tag text and tooltip, its page eyebrow, and today's daily-challenge game (UK date).
app.locals.gamesBySpec = catalog.GAMES_BY_SPEC;
app.locals.topicOf = catalog.topicOf;
app.locals.specLabel = catalog.specLabel;
app.locals.specTitle = catalog.specTitle;
app.locals.gameEyebrow = catalog.gameEyebrow;
app.locals.specSections = catalog.SPEC_SECTIONS;
app.locals.papers = catalog.PAPERS;
app.locals.ranks = catalog.RANKS;
app.locals.starTotal = catalog.STAR_TOTAL;
app.locals.dailyGame = () => catalog.dailyGameFor(new Date().toLocaleDateString("en-CA", { timeZone: "Europe/London" }));
app.locals.fmtNum = n => Number(n).toLocaleString("en-GB");
app.locals.timeAgo = ms => {
  const s = Math.round((Date.now() - ms) / 1000);
  if (s < 60) return "just now";
  const m = Math.round(s / 60); if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60); if (h < 24) return `${h} hr ago`;
  const d = Math.round(h / 24); if (d < 30) return `${d} day${d === 1 ? "" : "s"} ago`;
  return new Date(ms).toLocaleDateString("en-GB");
};
// JSON that is safe to place inside <script type="application/json">.
app.locals.json = value => JSON.stringify(value ?? null)
  .replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026")
  .replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");

app.use((req, res, next) => {
  res.set({
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "same-origin",
    "X-Frame-Options": "SAMEORIGIN",
    // Cross-origin isolation lets the Python runner pause for input() in a worker.
    "Cross-Origin-Opener-Policy": "same-origin",
    "Cross-Origin-Embedder-Policy": "credentialless",
  });
  next();
});

// Stamped asset URLs (?v=…) never change, so they can be cached for a year.
const staticOptions = {
  index: false,
  cacheControl: false,
  setHeaders: res => { if (!res.getHeader("Cache-Control")) res.setHeader("Cache-Control", "no-cache"); },
};
app.use((req, res, next) => {
  if (req.query.v && (req.method === "GET" || req.method === "HEAD")) res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
  next();
});
app.use("/pyodide", express.static(PYODIDE_DIR, { ...staticOptions, setHeaders: res => res.setHeader("Cache-Control", "public, max-age=604800") }));
app.use(express.static(PUBLIC_DIR, staticOptions));

// Static files are served above without touching the database; everything below knows who is signed in.
app.use(loadUser);
// The site's own address, for links that must be absolute (the link-preview image).
app.use((req, res, next) => {
  res.locals.origin = `${req.get("x-forwarded-proto") === "https" ? "https" : req.protocol}://${req.get("host")}`;
  // The site's owner (ADMIN_EMAIL) gets "Email everyone" in the menu.
  res.locals.isAdmin = isAdmin(req.user);
  res.locals.showStatus = status.isPublic() || res.locals.isAdmin;
  // Whether Claude answers this person's questions to Bit, the assistant (or Bit's built-in answers).
  res.locals.bitAI = bit.mode(req.user).ai;
  next();
});
// A signed-in student's saved progress goes into every page (see views/partials/bottom.ejs),
// so the browser can reconcile it before any page script runs.
app.use((req, res, next) => {
  const s = req.user?.role === "student" ? req.user.student : null;
  res.locals.account = s ? { id: s.id, username: s.username, name: s.name, avatar: s.avatar || null, profile: s.profile || null, lessons: s.lessons || null } : null;
  next();
});
app.use("/api", require("./routes/api"));
app.use(require("./routes/pages"));

app.use((req, res) => res.status(404).render("error", { title: "Page not found – CSGame", status: 404, message: "The link may be out of date or mistyped." }));

app.use((err, req, res, next) => {
  // Express marks some errors as the request's fault, like an address with broken %-encoding
  // ("/learn/%E0%A4%A"). Those are a 400, not a server failure, and aren't worth logging.
  const clientStatus = !(err instanceof HttpError) && Number.isInteger(err.status) && err.status >= 400 && err.status < 500 ? err.status : 0;
  if (!(err instanceof HttpError) && !clientStatus) console.error(err);
  const status = err instanceof HttpError ? err.status : clientStatus || 500;
  const message = err instanceof HttpError ? err.message
    : clientStatus === 400 ? "That web address isn't quite right. Check it for mistakes, or start again from the home page."
    : clientStatus ? "That request couldn't be handled." : "Something went wrong on the server.";
  if (req.path.startsWith("/api/")) return res.status(status).set("Cache-Control", "no-store").json({ error: message });
  const title = status === 404 ? "Not found – CSGame" : status < 500 ? "That link doesn't work – CSGame" : "Something went wrong – CSGame";
  res.status(status).render("error", { title, status, message });
});

module.exports = app;
