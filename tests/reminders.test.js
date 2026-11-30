// Tests of reminder emails (lib/reminders.js): who gets one and when, what it says, never sending the
// same one twice (not even from two copies of the server), the daily limit, and turning them off.
"use strict";

const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { skip, useTestDatabase } = require("./helpers/database");
const { signUp, outbox } = require("./helpers/email");
const reminders = require("../lib/reminders");

const DAY = 864e5;
const SITE = "https://csgame.test";

// --- The emails themselves ------------------------------------------------------------------------
const facts = {
  first: "Sam", away: 9, xp: 1240, badges: 6, cards: 12, examDays: 150,
  homework: [{ title: "CPU & <data> units", className: "11X", due: "Due Fri 5 Dec", dueAt: Date.now() + 3 * DAY, href: "/exam?set=abc", overdue: false }],
  focus: { code: "1.4", name: "Network security", level: "Learning", pct: 32, started: true, next: { text: "Play Phish Finder", why: "Spot the signs.", href: "/phish" } },
};

test("a student's reminder leads with their homework, and every link goes to the site", () => {
  const email = reminders.studentEmail(facts, { stage: 1, site: SITE, unsubLink: `${SITE}/unsubscribe?k=key&from=reminders` });
  assert.equal(email.subject, "Sam, homework due Fri 5 Dec: CPU & <data> units");
  assert.match(email.html, /Hi Sam/);
  assert.match(email.html, /It&#39;s been 9 days since you were last on CSGame/);
  assert.match(email.html, /CPU &amp; &lt;data&gt; units/, "escaped");
  assert.match(email.html, /href="https:\/\/csgame\.test\/exam\?set=abc"[^>]*>Do your homework<\/a>/, "the button goes to the homework");
  assert.match(email.html, /1\.4 Network security/);
  assert.match(email.html, /href="https:\/\/csgame\.test\/phish"/);
  assert.match(email.html, /12 key terms are ready to review/);
  assert.match(email.html, /150 days to go/);
  assert.match(email.html, /1,240 XP and 6 badges/);
  assert.match(email.html, /href="https:\/\/csgame\.test\/unsubscribe\?k=key&amp;from=reminders"[^>]*>Turn off reminders<\/a>/);
  assert.doesNotMatch(email.html, /href="\//, "no link is relative");
  assert.match(email.text, /^Hi Sam,/);
  assert.match(email.text, /Turn off reminders: https:\/\/csgame\.test\/unsubscribe\?k=key&from=reminders/);
});

test("without homework, it's the exam, then a friendly nudge; the second one is worded differently", () => {
  const none = { ...facts, homework: [] };
  assert.equal(reminders.studentEmail({ ...none, examDays: 40 }, { stage: 1, site: SITE, unsubLink: "u" }).subject, "Sam, 40 days until your Computer Science exam");
  assert.equal(reminders.studentEmail({ ...none, examDays: null }, { stage: 1, site: SITE, unsubLink: "u" }).subject, "Sam, fancy a quick round of CSGame?");
  assert.equal(reminders.studentEmail({ ...none, examDays: null }, { stage: 2, site: SITE, unsubLink: "u" }).subject, "Sam, your revision is right where you left it");
  const plain = reminders.studentEmail({ ...none, focus: null, cards: 0, examDays: null, xp: 0 }, { stage: 1, site: SITE, unsubLink: "u" });
  assert.match(plain.html, />Open CSGame<\/a>/);
  assert.match(plain.html, /Ten minutes today keeps your revision fresh/);
  assert.doesNotMatch(plain.html, /key terms|days to go|XP/);
  // The button plays the game when the topic's next step is a game.
  assert.match(reminders.studentEmail(none, { stage: 1, site: SITE, unsubLink: "u" }).html, /href="https:\/\/csgame\.test\/phish"[^>]*>Play Phish Finder<\/a>/);
});

test("a teacher's reminder sums up each class", () => {
  const one = reminders.teacherEmail({ name: "Ms Lovelace", away: 15, classes: [{ name: "11X", href: "/teacher/classes/c1", total: 28, active: 12, homework: { title: "CPU", due: "Due Fri 5 Dec", done: 9, total: 28 } }] }, { site: SITE, unsubLink: "u" });
  assert.equal(one.subject, "11X: 12 of 28 students played this week");
  assert.match(one.html, /12 of 28 students played in the last 7 days/);
  assert.match(one.html, /Homework: CPU \(Due Fri 5 Dec\): 9 of 28 done/);
  assert.match(one.html, /href="https:\/\/csgame\.test\/teacher"[^>]*>Open your dashboard/);
  const two = reminders.teacherEmail({ name: "Ms Lovelace", away: 15, classes: [{ name: "11X", href: "/a", total: 2, active: 1, homework: null }, { name: "10Y", href: "/b", total: 3, active: 3, homework: null }] }, { site: SITE, unsubLink: "u" });
  assert.equal(two.subject, "Your classes this week: 4 students played");
});

if (skip) {
  test("reminder tests", { skip }, () => {});
  return;
}

// --- Who gets one, and when ------------------------------------------------------------------------
delete process.env.TEACHER_SIGNUP_CODE;
process.env.PUBLIC_URL = SITE;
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

const T = Date.now();
const teacher = client();
const people = {};          // username → { call, id, email }
let cls;
// Everyone counts as here just now (a last visit in the future stays put: visits don't move it back),
// with no reminders sent; then each test says who's been away and for how long.
async function reset({ keepReminders = false } = {}) {
  await db.query("UPDATE students SET last_seen = ?", [T + 365 * DAY]);
  await db.query("UPDATE teachers SET last_seen = ?", [T + 365 * DAY]);
  if (!keepReminders) await db.query("DELETE FROM reminders");
}
const away = (username, days) => db.query("UPDATE students SET last_seen = ? WHERE id = ?", [T - days * DAY, people[username].id]);
const sentTo = (email, since) => outbox.filter(m => m.to === email && m.at >= since);
const HOMEWORK = "Binary Invaders: score 1,500";

test("set up a class: a teacher, students with confirmed emails, and homework", async () => {
  assert.equal((await teacher("POST", "/api/teacher/register", { name: "Ms Lovelace", email: "lovelace@school.test", password: "password123" })).status, 200);
  cls = (await teacher("POST", "/api/classes", { name: "11X" })).data;
  for (const username of ["ana", "ben", "cal", "dev", "eve", "fay"]) {
    const call = client();
    const r = await signUp(call, { name: `${username[0].toUpperCase()}${username.slice(1)} Smith`, username, password: "password123", classCode: cls.code });
    assert.equal(r.status, 200, username);
    people[username] = { call, id: r.data.user.id, email: `${username}@example.com` };
  }
  const hw = await teacher("POST", `/api/classes/${cls.id}/assignments`, { kind: "game", details: { game: "invaders", target: 1500 }, dueAt: T + 3 * DAY });
  assert.equal(hw.status, 200, JSON.stringify(hw.data));
  // A student a teacher made has no email address, so is never emailed.
  assert.equal((await teacher("POST", `/api/classes/${cls.id}/students/bulk`, { names: ["No Email"] })).status, 200);
  assert.equal((await people.dev.call("PUT", "/api/account/email-prefs", { reminders: false })).status, 200);
});

test("a week away gets one reminder; a few days away, two months away or turning them off gets none", async () => {
  await reset();
  await away("ana", 8);
  await away("ben", 3);
  await away("cal", 70);
  await away("dev", 8);
  await db.query("UPDATE students SET last_seen = ? WHERE email IS NULL", [T - 8 * DAY]);
  const since = Date.now();
  assert.deepEqual(await reminders.run({ now: T }), { sent: 1, students: 1, teachers: 0 });
  const [email] = sentTo(people.ana.email, since);
  assert.ok(email, "Ana is reminded");
  const due = new Date(T + 3 * DAY).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "Europe/London" });
  assert.equal(email.subject, `Ana, homework due ${due}: ${HOMEWORK}`);
  assert.match(email.html, /It&#39;s been 8 days/);
  assert.match(email.html, /href="https:\/\/csgame\.test\/invaders"[^>]*>Do your homework<\/a>/);
  assert.match(email.headers["List-Unsubscribe"], /^<https:\/\/csgame\.test\/unsubscribe\?k=[\w-]{43}&from=reminders>$/);
  assert.equal(email.headers["List-Unsubscribe-Post"], "List-Unsubscribe=One-Click");
  for (const u of ["ben", "cal", "dev"]) assert.equal(sentTo(people[u].email, since).length, 0, u);

  // Nothing more for the same time away, however often it runs.
  assert.equal((await reminders.run({ now: T + 60_000 })).sent, 0);
});

test("a second reminder at three weeks, then nothing until they come back", async () => {
  await reset({ keepReminders: true });
  await away("ana", 8);
  let since = Date.now();
  assert.equal((await reminders.run({ now: T + 6 * DAY })).sent, 0, "not before 21 days away");
  assert.equal((await reminders.run({ now: T + 14 * DAY })).sent, 1);
  const [email] = sentTo(people.ana.email, since);
  assert.match(email.html, /It&#39;s been 3 weeks/);
  assert.doesNotMatch(email.html, /Homework/, "homework more than a week overdue is left out");
  assert.equal((await reminders.run({ now: T + 40 * DAY })).sent, 0, "two at most");

  // Ana comes back, then goes quiet again: a new time away, so a new first reminder after a week.
  await db.query("UPDATE students SET last_seen = ? WHERE id = ?", [T + 41 * DAY, people.ana.id]);
  assert.equal((await reminders.run({ now: T + 45 * DAY })).sent, 0);
  since = Date.now();
  assert.equal((await reminders.run({ now: T + 49 * DAY })).sent, 1);
  assert.match(sentTo(people.ana.email, since)[0].html, /It&#39;s been 8 days/);
});

test("two copies of the server running at once never send the same reminder", async () => {
  await reset();
  for (const u of ["eve", "fay"]) await away(u, 9);
  const since = Date.now();
  const [a, b] = await Promise.all([reminders.run({ now: T }), reminders.run({ now: T })]);
  assert.equal(a.sent + b.sent, 2);
  for (const u of ["eve", "fay"]) assert.equal(sentTo(people[u].email, since).length, 1, u);
});

test("no more than REMINDER_EMAILS_PER_DAY a day", async () => {
  await reset();
  for (const u of ["ana", "ben", "eve"]) await away(u, 8);
  process.env.REMINDER_EMAILS_PER_DAY = "2";
  try {
    assert.equal((await reminders.run({ now: T })).sent, 2);
    assert.equal((await reminders.run({ now: T + 60_000 })).sent, 0, "today's limit is used up");
    assert.equal((await reminders.run({ now: T + DAY })).sent, 1, "the last one goes tomorrow");
  } finally {
    delete process.env.REMINDER_EMAILS_PER_DAY;
  }
});

test("an email that can't be sent is tried again later, not lost", async () => {
  await reset();
  await away("ben", 8);
  const realFetch = global.fetch;
  process.env.RESEND_API_KEY = "re_test";
  global.fetch = async () => new Response(JSON.stringify({ name: "application_error", message: "Down" }), { status: 500 });
  try {
    await assert.rejects(reminders.run({ now: T }));
  } finally {
    global.fetch = realFetch;
    delete process.env.RESEND_API_KEY;
  }
  assert.equal((await db.query("SELECT * FROM reminders")).length, 0, "the claim was given back");
  assert.equal((await reminders.run({ now: T })).sent, 1);
});

test("a teacher away for two weeks gets a summary of their class", async () => {
  await reset();
  await db.query("UPDATE students SET last_seen = ? WHERE email IS NOT NULL", [T - 2 * DAY]);
  await db.query("UPDATE students SET last_seen = ? WHERE email IS NULL", [T - 8 * DAY]);
  // (Joining counts as a visit too, so the account is a month old.)
  await db.query("UPDATE teachers SET last_seen = ?, created_at = ?", [T - 15 * DAY, T - 30 * DAY]);
  const since = Date.now();
  assert.deepEqual(await reminders.run({ now: T }), { sent: 1, students: 0, teachers: 1 });
  const [email] = sentTo("lovelace@school.test", since);
  assert.equal(email.subject, "11X: 6 of 7 students played this week");
  assert.match(email.html, new RegExp(`Homework: ${HOMEWORK}`));
  assert.match(email.html, new RegExp(`href="https://csgame\\.test/teacher/classes/${cls.id}"`));
  // Visiting counts as being back.
  await teacher("GET", "/teacher");
  const { last_seen: seen } = await db.one("SELECT last_seen FROM teachers");
  assert.ok(Number(seen) > T - DAY, "the visit was recorded");
});

test("the link in a reminder turns reminders off, and only reminders", async () => {
  const [email] = outbox.filter(m => m.to === people.ana.email).slice(-1);
  const key = email.headers["List-Unsubscribe"].match(/k=([\w-]{43})/)[1];
  let r = await client()("GET", `/unsubscribe?k=${key}&from=reminders`);
  assert.match(r.data, /Turn off reminder emails\?/);
  // A mail app's own Unsubscribe button.
  r = await fetch(`${base}/unsubscribe?k=${key}&from=reminders`, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "List-Unsubscribe=One-Click" });
  assert.equal(r.status, 200);
  assert.equal(await r.text(), "Unsubscribed from CSGame reminders.");
  r = await client()("GET", `/unsubscribe?k=${key}&from=reminders`);
  assert.match(r.data, /You won(&#39;|')t get reminders/);
  const prefs = await db.one("SELECT opted_out, reminders FROM email_prefs WHERE unsub_key = ?", [key]);
  assert.deepEqual([Number(prefs.opted_out), Number(prefs.reminders)], [0, 0], "announcements are still on");
  // Turning them back on from the page's button.
  r = await client()("POST", "/api/unsubscribe", { key, subscribe: true, list: "reminders" });
  assert.deepEqual(r.data, { subscribed: true, list: "reminders" });
  assert.equal((await client()("POST", "/api/unsubscribe", { key, subscribe: false, list: "spam" })).status, 400);
});

test("a student chooses their emails on their profile", async () => {
  let r = await people.eve.call("GET", "/profile");
  assert.match(r.data, /id="email-prefs"/);
  assert.match(r.data, /<input type="checkbox" name="reminders" checked>/);
  r = await people.eve.call("PUT", "/api/account/email-prefs", { reminders: false, announcements: false });
  assert.deepEqual(r.data, { announcements: false, reminders: false });
  r = await people.eve.call("GET", "/profile");
  assert.match(r.data, /<input type="checkbox" name="reminders">/);
  assert.equal((await people.eve.call("PUT", "/api/account/email-prefs", { reminders: "yes" })).status, 400);
  assert.equal((await client()("PUT", "/api/account/email-prefs", { reminders: true })).status, 401);
});

test("nothing goes without PUBLIC_URL, or with REMINDER_EMAILS=off, and the server says why", async () => {
  delete process.env.PUBLIC_URL;
  try {
    assert.equal((await reminders.run({ now: T + 30 * DAY })).skipped, "PUBLIC_URL isn't set");
    assert.match(reminders.describe(), /PUBLIC_URL isn't set/);
  } finally {
    process.env.PUBLIC_URL = SITE;
  }
  process.env.REMINDER_EMAILS = "off";
  try {
    assert.match(reminders.describe(), /REMINDER_EMAILS is off/);
  } finally {
    delete process.env.REMINDER_EMAILS;
  }
});
