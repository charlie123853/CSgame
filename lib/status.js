// The status page: once a minute, checks every service on the server and keeps 90 days of uptime.
//
// What it checks:
//   - CSGame itself: the website (its home page, over HTTP), the database, and Resend if email is set up.
//   - Every process PM2 runs on the server (`pm2 jlist`), unless STATUS_PM2=off.
//   - Anything in STATUS_CHECKS, e.g. STATUS_CHECKS="Main site=https://example.org, Nginx=systemd:nginx, Redis=tcp://127.0.0.1:6379".
//
// Each check's result is added to its day's totals (status_daily), a service going down opens an
// incident and coming back closes it (status_incidents), and a heartbeat in settings shows how long
// CSGame itself was off, so time it wasn't running counts as downtime for the website.
"use strict";

const os = require("node:os");
const fs = require("node:fs");
const net = require("node:net");
const { execFile } = require("node:child_process");
const db = require("./db");
const mail = require("./mailer");

const INTERVAL_MS = 60_000;
const TIMEOUT_MS = 10_000;
const HISTORY_DAYS = 90;
const INCIDENT_DAYS = 30;
// Longer than this between heartbeats and CSGame wasn't running: a `pm2 restart` takes a few seconds.
const GAP_MS = 3 * INTERVAL_MS;
const HEARTBEAT = "status_heartbeat";
const GROUPS = { app: "CSGame", pm2: "Server processes (PM2)", custom: "Other services" };

const dayOf = ms => new Date(ms).toISOString().slice(0, 10);
const off = name => /^(off|false|no|0)$/i.test((process.env[name] || "").trim());
const isPublic = () => !off("STATUS_PUBLIC");
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

// --- What to check ------------------------------------------------------------------------------
// STATUS_CHECKS: "Name=target" entries separated by commas or new lines. A target is an http(s)://
// address (up if it answers with a status below 400), tcp://host:port (up if it accepts a connection)
// or systemd:unit (up if `systemctl is-active` says active).
function parseChecks(text = process.env.STATUS_CHECKS || "") {
  const checks = [], errors = [];
  for (const entry of String(text).split(/[\n,]+/).map(s => s.trim()).filter(Boolean)) {
    const at = entry.indexOf("=");
    const name = at > 0 ? entry.slice(0, at).trim().slice(0, 60) : "", target = at > 0 ? entry.slice(at + 1).trim() : "";
    let kind = null;
    if (/^https?:\/\/[^\s]+$/i.test(target)) {
      try { new URL(target); kind = "http"; } catch {}
    } else if (/^tcp:\/\/[\w.\-[\]:]+:\d{1,5}$/i.test(target)) kind = "tcp";
    else if (/^systemd:[\w@.\-]+$/i.test(target)) kind = "systemd";
    if (!name || !kind) { errors.push(entry); continue; }
    checks.push({ id: `custom:${name}`, name, group: "custom", kind, target });
  }
  return { checks, errors };
}

function withTimeout(promise, ms = TIMEOUT_MS) {
  let timer;
  return Promise.race([promise, new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(`no answer in ${ms / 1000} seconds`)), ms); })])
    .finally(() => clearTimeout(timer));
}

async function checkHttp(url) {
  const res = await fetch(url, { redirect: "manual", headers: { "User-Agent": "CSGame status" }, signal: AbortSignal.timeout(TIMEOUT_MS) });
  await res.body?.cancel();
  if (res.status >= 400) throw new Error(`HTTP ${res.status}`);
  return `HTTP ${res.status}`;
}

function checkTcp(target) {
  const m = /^tcp:\/\/\[?([^\]]+?)\]?:(\d+)$/i.exec(target);
  return new Promise((resolve, reject) => {
    const socket = net.connect({ host: m[1], port: Number(m[2]) });
    socket.setTimeout(TIMEOUT_MS, () => socket.destroy(new Error(`no answer in ${TIMEOUT_MS / 1000} seconds`)));
    socket.once("connect", () => { socket.end(); resolve("Accepting connections"); });
    socket.once("error", err => reject(new Error(err.code === "ECONNREFUSED" ? "Connection refused" : err.message)));
  });
}

const run = (file, args) => new Promise((resolve, reject) => {
  execFile(file, args, { timeout: TIMEOUT_MS, maxBuffer: 32 * 1024 * 1024, windowsHide: true }, (err, stdout, stderr) => {
    if (!err || String(stdout).trim()) return resolve(String(stdout));
    // The command's own first line of explanation, not Node's "Command failed: …" with everything after it.
    const said = String(stderr).split("\n").map(l => l.trim()).find(Boolean);
    reject(Object.assign(new Error(said || err.message.split("\n")[0]), { code: err.code }));
  });
});

async function checkSystemd(unit) {
  const state = (await run("systemctl", ["is-active", unit]).catch(err => {
    if (err.code === "ENOENT" || /not been booted with systemd|Failed to connect to bus/i.test(err.message)) throw new Error("systemd isn't running on this server");
    throw err;
  })).trim();
  if (state !== "active") throw new Error(state ? `systemd says ${state}` : "Not running");
  return "Active";
}

// PM2's process list. Each entry also holds the process's whole environment (passwords included),
// so only the fields below are ever kept. Instances of one app (cluster mode) are counted together.
function parsePm2(stdout) {
  // The list is one line of JSON, sometimes after PM2's own messages ("[PM2] Spawning PM2 daemon…").
  const line = stdout.split("\n").map(l => l.trim()).reverse().find(l => l.startsWith("[{") || l === "[]");
  if (!line) throw new Error("PM2 didn't list its processes");
  const list = JSON.parse(line);
  const apps = new Map();
  for (const p of Array.isArray(list) ? list : []) {
    const name = String(p?.name ?? "").slice(0, 60);
    if (!name) continue;
    const env = p.pm2_env || {}, monit = p.monit || {};
    const app = apps.get(name) || { name, statuses: [], restarts: 0, memory: 0, cpu: 0, startedAt: 0, instances: 0 };
    app.statuses.push(String(env.status || "unknown"));
    app.restarts += Number(env.restart_time) || 0;
    app.memory += Number(monit.memory) || 0;
    app.cpu += Number(monit.cpu) || 0;
    app.startedAt = Math.max(app.startedAt, Number(env.pm_uptime) || 0);
    app.instances++;
    apps.set(name, app);
  }
  return [...apps.values()].map(({ statuses, ...a }) => ({
    ...a, online: statuses.every(s => s === "online"),
    status: statuses.every(s => s === statuses[0]) ? statuses[0] : statuses.join(", "),
  }));
}

let pm2Error = null;
async function pm2Processes() {
  if (off("STATUS_PM2")) return null;
  try {
    const list = parsePm2(await run(process.env.PM2_BIN || "pm2", ["jlist"]));
    pm2Error = null;
    return list;
  } catch (err) {
    pm2Error = err.code === "ENOENT" ? "PM2 isn't installed, or isn't on the PATH CSGame runs with." : `Couldn't list PM2's processes: ${err.message}`;
    return null;
  }
}

// One round of checks. Returns each service's result: { id, name, group, ok, detail, latency }.
async function checkAll({ port }) {
  const timed = async (check, fn) => {
    const started = Date.now();
    let ok = false, detail;
    for (let attempt = 0; attempt < 2 && !ok; attempt++) {
      if (attempt) await sleep(2000); // one retry, so a single dropped packet isn't an outage
      try { detail = await withTimeout(fn()); ok = true; } catch (err) { detail = err.message || String(err); }
    }
    return { id: check.id, name: check.name, group: check.group, ok, detail: String(detail || "").slice(0, 250), latency: ok ? Date.now() - started : null };
  };
  const checks = [
    timed({ id: "app:website", name: "Website", group: "app" }, () => checkHttp(`http://127.0.0.1:${port}/`)),
    timed({ id: "app:database", name: "Database", group: "app" }, async () => { await db.query("SELECT 1"); return "Answering queries"; }),
  ];
  // Only whether Resend can be reached: sending a test email every minute would use up the quota.
  if (mail.configured()) checks.push(timed({ id: "app:email", name: "Email (Resend)", group: "app" }, () => checkHttp("https://api.resend.com/").catch(err => {
    if (/^HTTP 4\d\d$/.test(err.message)) return "Reachable";
    throw err;
  })));
  for (const c of parseChecks().checks) {
    checks.push(timed(c, () => c.kind === "http" ? checkHttp(c.target) : c.kind === "tcp" ? checkTcp(c.target) : checkSystemd(c.target.slice(8))));
  }
  const [results, pm2] = await Promise.all([Promise.all(checks), pm2Processes()]);
  for (const p of pm2 || []) {
    results.push({ id: `pm2:${p.name}`, name: p.name, group: "pm2", ok: p.online, detail: p.online ? "Online" : `PM2 says ${p.status}`, latency: null, pm2: p });
  }
  return { results, pm2Listed: Boolean(pm2) };
}

// --- Recording ----------------------------------------------------------------------------------
let latest = null;      // the last round: { at, results }
let open = null;        // service id → open incident id, loaded from the database on the first round
let lastRecorded = 0;   // when a round was last saved

async function loadOpen() {
  open = new Map((await db.query("SELECT id, service_id FROM status_incidents WHERE ended_at IS NULL")).map(r => [r.service_id, Number(r.id)]));
}

async function closeIncident(serviceId, now) {
  await db.query("UPDATE status_incidents SET ended_at = ? WHERE id = ?", [now, open.get(serviceId)]);
  open.delete(serviceId);
}

// Time a service was down without being checked: one failed check a minute, and an incident.
async function recordDowntime(id, name, from, to, detail) {
  const perDay = new Map();
  for (let t = Math.max(from + INTERVAL_MS, to - HISTORY_DAYS * 86_400_000); t < to; ) {
    const until = Math.min(Date.parse(`${dayOf(t)}T00:00:00Z`) + 86_400_000, to);
    perDay.set(dayOf(t), Math.max(1, Math.round((until - t) / INTERVAL_MS)));
    t = until;
  }
  if (perDay.size) {
    await db.query(
      `INSERT INTO status_daily (service_id, day, name, grp, checks, up, latency_ms) VALUES ?
       ON DUPLICATE KEY UPDATE checks = checks + VALUES(checks)`,
      [[...perDay].map(([day, n]) => [id, day, name, "app", n, 0, 0])],
    );
  }
  await db.query("INSERT INTO status_incidents (service_id, name, started_at, ended_at, detail) VALUES (?, ?, ?, ?, ?)", [id, name, from, to, detail]);
}

// Adds a round of results to today's totals and opens or closes incidents. pm2Listed: whether PM2's
// list was read this round, so a PM2 app that's gone (deleted) can have its incident closed.
async function record(results, { now = Date.now(), pm2Listed = false } = {}) {
  latest = { at: now, results }; // shown on the page even if the database can't take it
  if (!open) await loadOpen();
  // Rounds that couldn't be saved while CSGame was running mean the database was down.
  if (lastRecorded && now - lastRecorded > GAP_MS) {
    await recordDowntime("app:database", "Database", lastRecorded, now, "The database couldn't be reached, so no checks could be saved.");
  }
  const day = dayOf(now);
  if (results.length) {
    await db.query(
      `INSERT INTO status_daily (service_id, day, name, grp, checks, up, latency_ms) VALUES ?
       ON DUPLICATE KEY UPDATE checks = checks + 1, up = up + VALUES(up), latency_ms = latency_ms + VALUES(latency_ms), name = VALUES(name), grp = VALUES(grp)`,
      [results.map(r => [r.id, day, r.name, r.group, 1, r.ok ? 1 : 0, r.ok ? Math.round(r.latency || 0) : 0])],
    );
  }
  const seen = new Set(results.map(r => r.id));
  for (const r of results) {
    if (!r.ok && !open.has(r.id)) {
      const res = await db.query("INSERT INTO status_incidents (service_id, name, started_at, detail) VALUES (?, ?, ?, ?)", [r.id, r.name, now, r.detail.slice(0, 250)]);
      open.set(r.id, Number(res.insertId));
    } else if (r.ok && open.has(r.id)) await closeIncident(r.id, now);
  }
  for (const id of [...open.keys()]) {
    if (!seen.has(id) && (id.startsWith("custom:") || (id.startsWith("pm2:") && pm2Listed))) await closeIncident(id, now);
  }
  await db.query("INSERT INTO settings (name, value) VALUES (?, ?) ON DUPLICATE KEY UPDATE value = VALUES(value)", [HEARTBEAT, String(now)]);
  lastRecorded = now;
}

// At start-up: if the last heartbeat is old, CSGame wasn't running in between, so the website was
// down for that time. It's added as failed checks (one a minute) and an incident.
async function recordGap(now = Date.now()) {
  const row = await db.one("SELECT value FROM settings WHERE name = ?", [HEARTBEAT]);
  const last = Number(row?.value) || 0;
  if (!last || now - last <= GAP_MS) return null;
  await recordDowntime("app:website", "Website", last, now, "CSGame wasn't running: the app was stopped or the server was down.");
  return { from: last, to: now };
}

let lastCleanup = 0;
async function cleanup(now) {
  if (now - lastCleanup < 3_600_000) return;
  lastCleanup = now;
  await db.query("DELETE FROM status_daily WHERE day < ?", [dayOf(now - HISTORY_DAYS * 86_400_000)]);
  await db.query("DELETE FROM status_incidents WHERE ended_at IS NOT NULL AND ended_at < ?", [now - HISTORY_DAYS * 86_400_000]);
}

// Runs the checks now, then once a minute. In PM2's cluster mode only the first instance does.
let timer = null;
function start({ port }) {
  if (timer || (process.env.NODE_APP_INSTANCE && process.env.NODE_APP_INSTANCE !== "0")) return;
  let running = false, lastError = "";
  const tick = async () => {
    if (running) return;
    running = true;
    try {
      const { results, pm2Listed } = await checkAll({ port });
      const now = Date.now();
      await record(results, { now, pm2Listed });
      await cleanup(now);
      lastError = "";
    } catch (err) {
      // Once per problem, not every minute while the database is down.
      if (err.message !== lastError) console.error("Status checks: couldn't save this round:", err.message);
      lastError = err.message;
    } finally {
      running = false;
    }
  };
  recordGap().catch(err => console.error("Status checks:", err.message)).finally(tick);
  timer = setInterval(tick, INTERVAL_MS);
  timer.unref();
}
function stop() { clearInterval(timer); timer = null; }

// --- The page -----------------------------------------------------------------------------------
const pct = (up, checks) => (checks ? Math.round((up / checks) * 10000) / 100 : null);

// Every service with its current state, 90 days of daily uptime and recent incidents.
async function summary({ admin = false, now = Date.now() } = {}) {
  const first = dayOf(now - (HISTORY_DAYS - 1) * 86_400_000);
  // Without the database there's no history, but the latest round (kept in memory) still shows.
  let days = [], incidents = [], historyMissing = false;
  try {
    [days, incidents] = await Promise.all([
      db.query("SELECT service_id, day, name, grp, checks, up, latency_ms FROM status_daily WHERE day >= ? ORDER BY day", [first]),
      db.query("SELECT service_id, name, started_at, ended_at, detail FROM status_incidents WHERE ended_at IS NULL OR ended_at >= ? ORDER BY started_at DESC LIMIT 25",
        [now - INCIDENT_DAYS * 86_400_000]),
    ]);
  } catch {
    historyMissing = true;
  }
  // The services: this round's, or (before the first round after a restart) those checked today.
  const services = latest?.results.length ? latest.results
    : days.filter(d => d.day === dayOf(now)).map(d => ({ id: d.service_id, name: d.name, group: d.grp, ok: null, detail: "" }));
  const keys = Array.from({ length: HISTORY_DAYS }, (_, i) => dayOf(Date.parse(`${first}T00:00:00Z`) + i * 86_400_000));
  const byService = new Map();
  for (const d of days) {
    if (!byService.has(d.service_id)) byService.set(d.service_id, new Map());
    byService.get(d.service_id).set(d.day, d);
  }
  const list = services.map(s => {
    const history = byService.get(s.id) || new Map();
    let checks = 0, up = 0;
    const bars = keys.map(day => {
      const d = history.get(day);
      if (!d) return { day, pct: null };
      checks += Number(d.checks); up += Number(d.up);
      return { day, pct: pct(Number(d.up), Number(d.checks)), down: Number(d.checks) - Number(d.up) };
    });
    const t = history.get(dayOf(now));
    return {
      id: s.id, name: s.name, group: s.group, ok: s.ok, detail: s.detail,
      latency: s.latency ?? null, average: t && Number(t.up) ? Math.round(Number(t.latency_ms) / Number(t.up)) : null,
      uptime: pct(up, checks), bars,
    };
  });
  const groups = Object.entries(GROUPS).map(([id, name]) => ({ id, name, services: list.filter(s => s.group === id) })).filter(g => g.services.length);
  const down = list.filter(s => s.ok === false).length;
  const result = {
    checkedAt: latest?.at || null, interval: INTERVAL_MS / 1000, days: HISTORY_DAYS,
    overall: !latest ? "unknown" : down ? "down" : "up", down, total: list.length,
    groups, historyMissing,
    incidents: incidents.map(i => ({ service: i.name, startedAt: Number(i.started_at), endedAt: i.ended_at === null ? null : Number(i.ended_at), detail: i.detail })),
  };
  if (admin) result.server = server();
  return result;
}

// For the site's owner only: how the server itself is doing, and each PM2 process.
function server() {
  let disk = null;
  try {
    const s = fs.statfsSync("/");
    disk = { total: s.blocks * s.bsize, free: s.bavail * s.bsize };
  } catch {}
  return {
    hostname: os.hostname(), platform: `${os.type()} ${os.release()}`, node: process.version,
    uptime: Math.round(os.uptime()), appUptime: Math.round(process.uptime()),
    load: os.loadavg().map(n => Math.round(n * 100) / 100), cpus: os.cpus().length,
    memory: { total: os.totalmem(), free: os.freemem() }, disk,
    pm2: (latest?.results || []).filter(r => r.pm2).map(r => r.pm2),
    pm2Error, invalidChecks: parseChecks().errors,
    bit: require("./bit").stats(),
  };
}

// What the server prints at start-up.
function describe() {
  const { checks, errors } = parseChecks();
  return [
    `Status page: checking the website, database${mail.configured() ? ", email" : ""}${off("STATUS_PM2") ? "" : ", PM2's processes"}${checks.length ? ` and ${checks.length} more from STATUS_CHECKS` : ""} every minute, at /status${isPublic() ? "" : " (only for ADMIN_EMAIL: STATUS_PUBLIC=off)"}.`,
    ...errors.map(e => `Status page: ignoring "${e}" in STATUS_CHECKS. Use Name=https://…, Name=tcp://host:port or Name=systemd:unit.`),
  ].join("\n");
}

module.exports = { start, stop, checkAll, record, recordGap, summary, parseChecks, parsePm2, isPublic, describe, INTERVAL_MS, _reset: () => { latest = null; open = null; lastRecorded = 0; } };
