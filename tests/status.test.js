// Tests of the status page: what it checks, how uptime and incidents are recorded, and who can see what.
"use strict";

const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const net = require("node:net");
const { skip, useTestDatabase } = require("./helpers/database");
const status = require("../lib/status");

test("STATUS_CHECKS takes web addresses, TCP ports and systemd units, and reports anything else", () => {
  const { checks, errors } = status.parseChecks(" Main site = https://example.org/health ,Nginx=systemd:nginx\nRedis=tcp://127.0.0.1:6379, junk, Bad=ftp://x, =https://a.b, Odd=systemd:rm -rf");
  assert.deepEqual(checks.map(c => [c.id, c.kind, c.target]), [
    ["custom:Main site", "http", "https://example.org/health"],
    ["custom:Nginx", "systemd", "systemd:nginx"],
    ["custom:Redis", "tcp", "tcp://127.0.0.1:6379"],
  ]);
  assert.deepEqual(errors, ["junk", "Bad=ftp://x", "=https://a.b", "Odd=systemd:rm -rf"]);
  assert.deepEqual(status.parseChecks("").checks, []);
});

test("PM2's list keeps only names and numbers (never the processes' environments), one row per app", () => {
  const list = [
    { name: "CsGame", pm2_env: { status: "online", restart_time: 2, pm_uptime: 1000, DB_PASSWORD: "hunter2", env: { SECRET: "x" } }, monit: { memory: 50e6, cpu: 3 } },
    { name: "CsGame", pm2_env: { status: "online", restart_time: 1, pm_uptime: 2000 }, monit: { memory: 40e6, cpu: 2 } },
    { name: "worker", pm2_env: { status: "stopped", restart_time: 0 }, monit: {} },
  ];
  const apps = status.parsePm2(`[PM2] Spawning PM2 daemon\n${JSON.stringify(list)}`);
  assert.doesNotMatch(JSON.stringify(apps), /hunter2|SECRET/);
  assert.deepEqual(apps, [
    { name: "CsGame", restarts: 3, memory: 90e6, cpu: 5, startedAt: 2000, instances: 2, online: true, status: "online" },
    { name: "worker", restarts: 0, memory: 0, cpu: 0, startedAt: 0, instances: 1, online: false, status: "stopped" },
  ]);
  assert.throws(() => status.parsePm2("command not found"));
});

if (skip) {
  test("status tests", { skip }, () => {});
  return;
}

delete process.env.TEACHER_SIGNUP_CODE;
process.env.ADMIN_EMAIL = "owner@school.test";
const { server } = require("../server.js");
const db = require("../lib/db");

let base, port, dropDatabase;
before(async () => {
  dropDatabase = await useTestDatabase();
  await db.connect();
  await new Promise(resolve => server.listen(0, resolve));
  port = server.address().port;
  base = `http://127.0.0.1:${port}`;
});
after(async () => {
  server.close();
  await db.close();
  await dropDatabase();
});

function client() {
  let cookie = "";
  return async (method, url, body) => {
    const res = await fetch(base + url, {
      method, redirect: "manual",
      headers: { ...(body ? { "Content-Type": "application/json" } : {}), ...(cookie ? { Cookie: cookie } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    const set = res.headers.get("set-cookie");
    if (set) cookie = set.split(";")[0];
    const type = res.headers.get("content-type") || "";
    return { status: res.status, data: type.includes("json") ? await res.json() : await res.text() };
  };
}
const anon = client(), owner = client(), teacher = client();
const pageData = html => JSON.parse(html.match(/<script type="application\/json" id="page-data">([\s\S]*?)<\/script>/)[1]);
const service = (summary, id) => summary.groups.flatMap(g => g.services).find(s => s.id === id);
const result = (id, name, group, ok, detail = ok ? "Fine" : "Broken") => ({ id, name, group, ok, detail, latency: ok ? 20 : null });

test("the real checks: the website and database, plus TCP and web checks from STATUS_CHECKS", async () => {
  // A port nothing listens on: open one, note its number, close it.
  const closed = await new Promise(resolve => { const s = net.createServer().listen(0, () => { const p = s.address().port; s.close(() => resolve(p)); }); });
  process.env.STATUS_CHECKS = `Self=tcp://127.0.0.1:${port}, Nothing=tcp://127.0.0.1:${closed}, Missing page=${base}/no-such-page`;
  process.env.STATUS_PM2 = "off";
  try {
    const { results } = await status.checkAll({ port });
    const by = Object.fromEntries(results.map(r => [r.id, r]));
    assert.equal(by["app:website"].ok, true, by["app:website"].detail);
    assert.equal(by["app:database"].ok, true);
    assert.equal(by["custom:Self"].ok, true);
    assert.deepEqual([by["custom:Nothing"].ok, by["custom:Nothing"].detail], [false, "Connection refused"]);
    assert.deepEqual([by["custom:Missing page"].ok, by["custom:Missing page"].detail], [false, "HTTP 404"]);
    assert.ok(!results.some(r => r.group === "pm2"), "STATUS_PM2=off");
  } finally {
    delete process.env.STATUS_CHECKS;
    delete process.env.STATUS_PM2;
  }
});

test("each round adds to the day's uptime; a service going down opens an incident and coming back closes it", async () => {
  status._reset();
  const now = Date.now();
  const round = workerUp => [result("app:website", "Website", "app", true), result("pm2:worker", "worker", "pm2", workerUp, workerUp ? "Online" : "PM2 says errored")];
  await status.record(round(true), { now: now - 120_000, pm2Listed: true });
  await status.record(round(false), { now: now - 60_000, pm2Listed: true });
  let s = await status.summary({ now });
  assert.equal(s.overall, "down");
  assert.equal(s.down, 1);
  assert.deepEqual(s.groups.map(g => g.name), ["CSGame", "Server processes (PM2)"]);
  assert.equal(service(s, "pm2:worker").ok, false);
  assert.equal(service(s, "pm2:worker").uptime, 50);
  assert.equal(s.incidents.length, 1);
  assert.deepEqual([s.incidents[0].service, s.incidents[0].endedAt, s.incidents[0].detail], ["worker", null, "PM2 says errored"]);

  await status.record(round(true), { now, pm2Listed: true });
  s = await status.summary({ now });
  assert.equal(s.overall, "up");
  const w = service(s, "pm2:worker");
  assert.equal(w.uptime, 66.67);
  assert.equal(w.bars.length, 90);
  assert.deepEqual(w.bars.at(-1), { day: new Date(now).toISOString().slice(0, 10), pct: 66.67, down: 1 });
  assert.equal(w.bars[0].pct, null, "no data 89 days ago");
  assert.equal(service(s, "app:website").average, 20);
  assert.equal(s.incidents[0].endedAt, now, "closed when it came back");

  // A PM2 app that's deleted while down has its incident closed.
  await status.record(round(false), { now: now + 1000, pm2Listed: true });
  await status.record([result("app:website", "Website", "app", true)], { now: now + 2000, pm2Listed: true });
  assert.equal((await db.one("SELECT COUNT(*) AS n FROM status_incidents WHERE ended_at IS NULL")).n, 0);
});

test("time CSGame wasn't running counts as website downtime; unsaved rounds count as database downtime", async () => {
  status._reset();
  const now = Date.now();
  await db.query("UPDATE settings SET value = ? WHERE name = 'status_heartbeat'", [String(now - 2 * 3600_000)]);
  const before = await db.one("SELECT COALESCE(SUM(checks), 0) AS checks, COALESCE(SUM(up), 0) AS up FROM status_daily WHERE service_id = 'app:website'");
  const gap = await status.recordGap(now);
  assert.deepEqual(gap, { from: now - 2 * 3600_000, to: now });
  const afterGap = await db.one("SELECT SUM(checks) AS checks, SUM(up) AS up FROM status_daily WHERE service_id = 'app:website'");
  assert.equal(Number(afterGap.checks) - Number(before.checks), 119, "one failed check a minute");
  assert.equal(Number(afterGap.up), Number(before.up));
  const incident = await db.one("SELECT * FROM status_incidents WHERE service_id = 'app:website' ORDER BY id DESC LIMIT 1");
  assert.equal(Number(incident.ended_at), now);
  assert.match(incident.detail, /wasn't running/);

  await status.record([result("app:website", "Website", "app", true)], { now });
  assert.equal(await status.recordGap(now + 60_000), null, "a restart a minute later isn't an outage");
  await status.record([result("app:website", "Website", "app", true)], { now: now + 10 * 60_000 });
  const db1 = await db.one("SELECT * FROM status_incidents WHERE service_id = 'app:database' ORDER BY id DESC LIMIT 1");
  assert.deepEqual([Number(db1.started_at), Number(db1.ended_at)], [now, now + 10 * 60_000]);
});

test("anyone can see the status page; only the site's owner sees the server's details", async () => {
  assert.equal((await owner("POST", "/api/teacher/register", { name: "Charlie S", email: "owner@school.test", password: "password123" })).status, 200);
  assert.equal((await teacher("POST", "/api/teacher/register", { name: "Ms Ada", email: "ada@school.test", password: "password123" })).status, 200);

  const page = await anon("GET", "/status");
  assert.equal(page.status, 200);
  const data = pageData(page.data);
  assert.ok(data.groups.length && !data.server);
  assert.match(page.data, /<a href="\/status">Status<\/a>/, "linked in the footer");
  assert.doesNotMatch(page.data, /id="server"/);
  assert.equal((await anon("GET", "/api/status")).data.server, undefined);
  assert.equal((await teacher("GET", "/api/status")).data.server, undefined);

  const mine = await owner("GET", "/api/status");
  assert.equal(typeof mine.data.server.memory.total, "number");
  assert.ok(Array.isArray(mine.data.server.pm2));
  assert.match((await owner("GET", "/status")).data, /id="server"/);
  assert.match((await owner("GET", "/teacher")).data, /href="\/status"[^>]*>.*Server status/, "in the owner's menu");

  assert.deepEqual((await anon("GET", "/api/health")).data, { status: "ok" });
});

test("STATUS_PUBLIC=off hides the page from everyone but the site's owner", async () => {
  process.env.STATUS_PUBLIC = "off";
  try {
    assert.equal((await anon("GET", "/status")).status, 404);
    assert.equal((await teacher("GET", "/api/status")).status, 404);
    assert.doesNotMatch((await anon("GET", "/")).data, /href="\/status"/);
    assert.equal((await owner("GET", "/status")).status, 200);
    assert.equal((await anon("GET", "/api/health")).status, 200, "the health check stays public for outside monitors");
  } finally {
    delete process.env.STATUS_PUBLIC;
  }
});
