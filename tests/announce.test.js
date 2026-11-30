// Tests of "Email everyone": only the site's owner (ADMIN_EMAIL) can send, who it reaches, sending in
// batches through Resend, and unsubscribing.
"use strict";

const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { skip, useTestDatabase } = require("./helpers/database");
const { signUp, outbox } = require("./helpers/email");
const announcements = require("../lib/broadcast");

const realFetch = global.fetch;

test("only the teacher accounts in ADMIN_EMAIL are the site's owner", () => {
  const saved = process.env.ADMIN_EMAIL;
  process.env.ADMIN_EMAIL = " Owner@School.test , second@school.test";
  assert.equal(announcements.isAdmin({ role: "teacher", teacher: { email: "owner@school.test" } }), true);
  assert.equal(announcements.isAdmin({ role: "teacher", teacher: { email: "SECOND@school.test" } }), true);
  assert.equal(announcements.isAdmin({ role: "teacher", teacher: { email: "other@school.test" } }), false);
  assert.equal(announcements.isAdmin({ role: "student", student: { email: "owner@school.test" } }), false);
  assert.equal(announcements.isAdmin(null), false);
  delete process.env.ADMIN_EMAIL;
  assert.equal(announcements.isAdmin({ role: "teacher", teacher: { email: "owner@school.test" } }), false, "nobody when it's unset");
  if (saved !== undefined) process.env.ADMIN_EMAIL = saved;
});

test("the announcement email is escaped, personal and has an unsubscribe link", () => {
  const email = announcements.announcementEmail({
    subject: "News for {name}", body: "Hi {name},\n\nTry <b>exam practice</b> at https://csgame.test/exam.\nGood luck!\n\nCharlie",
    name: "Sam <K>", from: "Charlie S", unsubLink: "https://csgame.test/unsubscribe?k=abc",
  });
  assert.equal(email.subject, "News for Sam <K>");
  assert.match(email.html, /Hi Sam &lt;K&gt;,/);
  assert.match(email.html, /Try &lt;b&gt;exam practice&lt;\/b&gt; at <a href="https:\/\/csgame\.test\/exam" style="color:#0066cc">https:\/\/csgame\.test\/exam<\/a>\.<br>Good luck!/);
  assert.equal((email.html.match(/<p style="margin:0 0 14px">/g) || []).length, 3, "three paragraphs");
  assert.match(email.html, /<a href="https:\/\/csgame\.test\/unsubscribe\?k=abc"[^>]*>Unsubscribe from announcements<\/a>/);
  assert.match(email.html, /Charlie S, CSGame/);
  assert.match(email.text, /^Hi Sam <K>,/);
  assert.match(email.text, /Unsubscribe from announcements: https:\/\/csgame\.test\/unsubscribe\?k=abc/);
});

if (skip) {
  test("announcement tests", { skip }, () => {});
  return;
}

delete process.env.TEACHER_SIGNUP_CODE;
process.env.ADMIN_EMAIL = "owner@school.test";
const { server } = require("../server.js");
const db = require("../lib/db");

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

function client() {
  let cookie = "";
  return async (method, url, body, { form } = {}) => {
    const res = await realFetch(base + url, {
      method, redirect: "manual",
      headers: { ...(body ? { "Content-Type": form ? "application/x-www-form-urlencoded" : "application/json" } : {}), ...(cookie ? { Cookie: cookie } : {}) },
      body: body ? (form ? body : JSON.stringify(body)) : undefined,
    });
    const set = res.headers.get("set-cookie");
    if (set) cookie = set.split(";")[0];
    const type = res.headers.get("content-type") || "";
    return { status: res.status, data: type.includes("json") ? await res.json() : await res.text() };
  };
}
const owner = client(), teacher = client(), student = client();
const pageData = html => JSON.parse(html.match(/<script type="application\/json" id="page-data">([\s\S]*?)<\/script>/)[1]);
const post = body => owner("POST", "/api/admin/announcements", body);
const news = { audience: "all", subject: "New: exam practice", message: "Hi {name},\n\nThere's a new exam practice tab." };

// Sends through a pretend Resend API that records each request and answers with reply(request).
async function withResend(reply, fn) {
  const requests = [];
  process.env.RESEND_API_KEY = "re_test_123";
  global.fetch = async (url, options) => {
    if (!String(url).startsWith("https://api.resend.com/")) return realFetch(url, options);
    const request = { url: String(url), headers: new Headers(options.headers), body: JSON.parse(options.body) };
    requests.push(request);
    const { status = 200, body, headers = {}, delay = 0 } = reply(request, requests.length);
    if (delay) await new Promise(resolve => setTimeout(resolve, delay));
    return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...headers } });
  };
  const realError = console.error;
  console.error = () => {};
  try {
    await fn(requests);
  } finally {
    global.fetch = realFetch;
    console.error = realError;
    delete process.env.RESEND_API_KEY;
  }
}
const accepted = request => ({ body: { data: request.body.map((_, i) => ({ id: `email_${i}` })) } });

test("set up: the owner, another teacher, and students with and without confirmed emails", async () => {
  assert.equal((await owner("POST", "/api/teacher/register", { name: "Charlie S", email: "owner@school.test", password: "password123" })).status, 200);
  assert.equal((await teacher("POST", "/api/teacher/register", { name: "Ms Ada", email: "ada@school.test", password: "password123" })).status, 200);
  for (const name of ["Amy", "Ben", "Cal"]) assert.equal((await signUp(name === "Amy" ? student : client(), { name, username: name.toLowerCase(), password: "password123" })).status, 200);
  // Never confirmed, and made by a teacher (no email): neither can be emailed.
  await client()("POST", "/api/account/register", { name: "Dee", username: "dee", email: "dee@example.com", password: "password123" });
  await db.query("INSERT INTO students (id, username, name, password_hash, xp, level, avatar, created_at, last_seen) VALUES ('made1', 'eve', 'Eve', 'x', 0, 1, '🙂', 0, 0)");
});

test("nobody but the owner can see the page or send", async () => {
  for (const [who, call] of [["a guest", client()], ["another teacher", teacher], ["a student", student]]) {
    assert.equal((await call("GET", "/admin/email")).status, 404, who);
    assert.equal((await call("GET", "/api/admin/announcements")).status, 404, who);
    assert.equal((await call("POST", "/api/admin/announcements", news)).status, 404, who);
    assert.equal((await call("POST", "/api/admin/announcements", { ...news, test: true })).status, 404, who);
  }
  assert.doesNotMatch((await teacher("GET", "/teacher")).data, /Email everyone/, "not in another teacher's menu");
  const html = (await owner("GET", "/teacher")).data;
  assert.match(html, /<a class="nav-link" href="\/admin\/email"><svg[^>]*>.*<\/svg><span>Email everyone<\/span><\/a>/);

  const r = await owner("GET", "/admin/email");
  assert.equal(r.status, 200);
  assert.match(r.data, /<h1[^>]*>Email everyone<\/h1>/);
  assert.match(r.data, /RESEND_API_KEY isn't set/);
  assert.deepEqual(pageData(r.data).summary, { students: 3, teachers: 2, noEmail: 2, optedOut: 0 });
});

test("announcements are checked before they're sent", async () => {
  assert.equal((await post({ ...news, subject: " " })).status, 400);
  assert.equal((await post({ ...news, message: "" })).status, 400);
  assert.equal((await post({ ...news, audience: "parents" })).status, 400);
  assert.equal((await post({ ...news, audience: "constructor" })).status, 400);
  assert.equal((await post({ ...news, subject: "x".repeat(151) })).status, 400);
});

test("a test goes to the owner only", async () => {
  const before = outbox.length;
  const r = await post({ ...news, test: true });
  assert.deepEqual(r.data, { test: true, email: "owner@school.test" });
  assert.equal(outbox.length, before + 1);
  const m = outbox.at(-1);
  assert.equal(m.to, "owner@school.test");
  assert.equal(m.subject, "[Test] New: exam practice");
  assert.match(m.text, /^Hi Charlie S,/);
  assert.equal((await post({})).status, 400);
});

test("an announcement goes to each person separately, and the page shows it was sent", async () => {
  const before = outbox.length;
  let r = await post(news);
  assert.equal(r.status, 200);
  assert.equal(r.data.announcement.status, "sending");
  assert.equal(r.data.announcement.recipients, 5);
  await announcements.idle();
  const sent = outbox.slice(before);
  assert.deepEqual(sent.map(m => m.to).sort(), ["ada@school.test", "amy@example.com", "ben@example.com", "cal@example.com", "owner@school.test"]);
  const amy = sent.find(m => m.to === "amy@example.com");
  assert.equal(amy.subject, "New: exam practice");
  assert.match(amy.text, /^Hi Amy,/);
  assert.equal(amy.replyTo, "owner@school.test", "replies go to the owner");
  assert.match(amy.headers["List-Unsubscribe"], new RegExp(`^<${base}/unsubscribe\\?k=[\\w-]{43}>$`));
  assert.equal(amy.headers["List-Unsubscribe-Post"], "List-Unsubscribe=One-Click");

  r = await owner("GET", "/api/admin/announcements");
  assert.equal(r.data.announcements[0].status, "sent");
  assert.equal(r.data.announcements[0].sent, 5);
  assert.equal(r.data.announcements[0].from, "Charlie S");

  const count = async audience => {
    const n = outbox.length;
    await post({ ...news, audience });
    await announcements.idle();
    return outbox.slice(n).map(m => m.to).sort();
  };
  assert.deepEqual(await count("students"), ["amy@example.com", "ben@example.com", "cal@example.com"]);
  assert.deepEqual(await count("teachers"), ["ada@school.test", "owner@school.test"]);
});

test("people can unsubscribe from announcements, and subscribe again", async () => {
  const amy = [...outbox].reverse().find(m => m.to === "amy@example.com");
  const key = amy.headers["List-Unsubscribe"].match(/k=([\w-]+)/)[1];

  // Opening the link only asks.
  let r = await client()("GET", `/unsubscribe?k=${key}`);
  assert.match(r.data, /Unsubscribe from announcements\?/);
  assert.match(r.data, /a••@example\.com/);
  assert.doesNotMatch(r.data, /id="account-data"/, "the visitor isn't signed in as Amy");
  assert.deepEqual((await owner("GET", "/api/admin/announcements")).data.summary.optedOut, 0);

  r = await client()("POST", "/api/unsubscribe", { key });
  assert.deepEqual(r.data, { subscribed: false, list: "announcements" });
  assert.match((await client()("GET", `/unsubscribe?k=${key}`)).data, /You won't get announcements/);
  assert.equal((await owner("GET", "/api/admin/announcements")).data.summary.students, 2);
  const before = outbox.length;
  await post(news);
  await announcements.idle();
  assert.ok(!outbox.slice(before).some(m => m.to === "amy@example.com"), "Amy isn't emailed");
  assert.equal(outbox.length - before, 4);

  r = await client()("POST", "/api/unsubscribe", { key, subscribe: true });
  assert.deepEqual(r.data, { subscribed: true, list: "announcements" });
  assert.equal((await owner("GET", "/api/admin/announcements")).data.summary.students, 3);

  // A mail app's one-click Unsubscribe button.
  r = await client()("POST", `/unsubscribe?k=${key}`, "List-Unsubscribe=One-Click", { form: true });
  assert.equal(r.status, 200);
  assert.match(r.data, /Unsubscribed/);
  assert.equal((await owner("GET", "/api/admin/announcements")).data.summary.optedOut, 1);
  await client()("POST", "/api/unsubscribe", { key, subscribe: true });

  assert.match((await client()("GET", "/unsubscribe?k=nope")).data, /This link isn't right/);
  assert.equal((await client()("POST", "/api/unsubscribe", { key: "x".repeat(43) })).status, 404);
});

test("with Resend, announcements go in batches of up to 100", async () => {
  // 150 more students, so 153 can be emailed: two batches.
  const rows = Array.from({ length: 150 }, (_, i) => [`bulk${i}`, `bulk${i}`, `Pupil ${i}`, "x", 0, 1, "🙂", 0, 0, `pupil${i}@example.com`, 1]);
  await db.query("INSERT INTO students (id, username, name, password_hash, xp, level, avatar, created_at, last_seen, email, email_verified) VALUES ?", [rows]);
  await withResend(accepted, async requests => {
    const r = await post({ ...news, audience: "students" });
    assert.equal(r.status, 200, JSON.stringify(r.data));
    assert.equal(r.data.announcement.recipients, 153);
    await announcements.idle();
    assert.equal(requests.length, 2);
    assert.deepEqual(requests.map(q => q.body.length), [100, 53]);
    const [first] = requests;
    assert.equal(first.url, "https://api.resend.com/emails/batch");
    assert.equal(first.headers.get("authorization"), "Bearer re_test_123");
    assert.match(first.headers.get("idempotency-key"), /^announcement-[\w-]+-0$/);
    assert.equal(requests[1].headers.get("idempotency-key"), first.headers.get("idempotency-key").replace(/-0$/, "-100"));
    const email = requests.flatMap(q => q.body).find(e => e.to[0] === "amy@example.com");
    assert.deepEqual(email.to, ["amy@example.com"], "one person per email");
    assert.equal(email.from, "CSGame <onboarding@resend.dev>");
    assert.equal(email.reply_to, "owner@school.test");
    assert.match(email.headers["List-Unsubscribe"], /\/unsubscribe\?k=/);
    assert.match(email.text, /^Hi Amy,/);
    const all = requests.flatMap(q => q.body.map(e => e.to[0]));
    assert.equal(new Set(all).size, 153, "nobody twice");
  });
  const latest = (await owner("GET", "/api/admin/announcements")).data.announcements[0];
  assert.equal(latest.status, "sent");
  assert.equal(latest.sent, 153);
});

test("if Resend asks to slow down, the batch is tried again", async () => {
  await withResend((request, n) => n === 1 ? { status: 429, body: { statusCode: 429, name: "rate_limit_exceeded", message: "Too many requests" }, headers: { "retry-after": "1" } } : accepted(request), async requests => {
    await post({ ...news, audience: "teachers" });
    await announcements.idle();
    assert.equal(requests.length, 2);
    assert.equal(requests[0].headers.get("idempotency-key"), requests[1].headers.get("idempotency-key"), "the same key, so it can't go twice");
  });
  assert.equal((await owner("GET", "/api/admin/announcements")).data.announcements[0].status, "sent");
});

test("if Resend refuses, the announcement stops and says why", async () => {
  await withResend(() => ({ status: 403, body: { statusCode: 403, name: "validation_error", message: "You can only send testing emails to your own email address (owner@school.test)." } }), async () => {
    await post({ ...news, audience: "students" });
    await announcements.idle();
    const r = await post({ ...news, test: true });
    assert.equal(r.status, 502);
    assert.match(r.data.error, /verify a domain/);
  });
  const latest = (await owner("GET", "/api/admin/announcements")).data.announcements[0];
  assert.equal(latest.status, "stopped");
  assert.equal(latest.sent, 0);
  assert.match(latest.error, /verify a domain at resend\.com\/domains/);
});

test("only one announcement is sent at a time", async () => {
  await withResend(request => ({ ...accepted(request), delay: 300 }), async () => {
    assert.equal((await post({ ...news, audience: "teachers" })).status, 200);
    const r = await post({ ...news, audience: "teachers" });
    assert.equal(r.status, 409);
    await announcements.idle();
  });
  assert.equal((await post({ ...news, audience: "teachers" })).status, 200, "free again once it's done");
  await announcements.idle();
});

test("the startup log says who can email everyone, and warns if their account doesn't exist yet", async () => {
  assert.equal(await announcements.describe(), "Email everyone: owner@school.test can email every student and teacher (from /admin/email).");
  process.env.ADMIN_EMAIL = "owner@school.test, nobody@school.test";
  assert.match(await announcements.describe(), /WARNING: no teacher account uses nobody@school\.test yet/);
  delete process.env.ADMIN_EMAIL;
  assert.match(await announcements.describe(), /nobody can/);
  process.env.ADMIN_EMAIL = "owner@school.test";
});

test("a send cut off by a restart shows as stopped", async () => {
  const now = Date.now();
  // Another server might still be sending one that's moving; one with no progress for minutes was cut off.
  await db.query("INSERT INTO broadcasts (id, teacher_id, audience, subject, body, recipients, sent, status, created_at, updated_at) VALUES ('live', 'x', 'all', 'Live', 'Live', 10, 4, 'sending', ?, ?)", [now + 2000, now]);
  await db.query("INSERT INTO broadcasts (id, teacher_id, audience, subject, body, recipients, sent, status, created_at, updated_at) VALUES ('cut', 'x', 'all', 'Old', 'Old', 10, 4, 'sending', ?, ?)", [now + 1000, now - 5 * 60 * 1000]);
  const [live] = (await owner("GET", "/api/admin/announcements")).data.announcements;
  assert.equal(live.id, "live");
  assert.equal(live.status, "sending");
  await db.query("DELETE FROM broadcasts WHERE id = 'live'");
  const latest = (await owner("GET", "/api/admin/announcements")).data.announcements[0];
  assert.equal(latest.id, "cut");
  assert.equal(latest.status, "stopped");
  assert.match(latest.error, /restarted/);
  assert.equal((await db.one("SELECT status FROM broadcasts WHERE id = 'cut'")).status, "stopped");
});
