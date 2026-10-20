// Tests of the EJS pages: rendering, navigation, asset stamps, redirects and access control.
"use strict";

const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "csgame-pages-"));
process.env.DATA_DIR = dataDir;
delete process.env.TEACHER_SIGNUP_CODE;

// A database from before accounts existed: one student who joined with a name and PIN.
const crypto = require("node:crypto");
const salt = crypto.randomBytes(16);
const pinHash = `scrypt$${salt.toString("hex")}$${crypto.scryptSync("2468", salt, 64).toString("hex")}`;
fs.writeFileSync(path.join(dataDir, "db.json"), JSON.stringify({
  teachers: [], sessions: [], lessons: [], progress: [],
  classes: [{ id: "old-class", teacherId: "nobody", name: "Old class", code: "OLDOLD", createdAt: 1 }],
  students: [{ id: "old-student", classId: "old-class", name: "Jo Bloggs", pinHash, xp: 40, level: 1, avatar: "🙂", createdAt: 1 }],
}));

const { server } = require("../server.js");
const { GAMES } = require("../public/js/catalog.js");
const { teacherCode } = require("../lib/teacher-code.js");

let base;
before(async () => {
  await new Promise(resolve => server.listen(0, resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => {
  server.close();
  fs.rmSync(dataDir, { recursive: true, force: true });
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
    return { status: res.status, headers: res.headers, body: type.includes("json") ? await res.json() : await res.text() };
  };
}

const anon = client();
const teacher = client();
const student = client();
const pageData = html => JSON.parse(html.match(/<script type="application\/json" id="page-data">([\s\S]*?)<\/script>/)[1]);

test("every public page renders with the Shift One shell", async () => {
  const pages = ["/", "/learn", "/learn/loops", "/playground", "/leaderboard", "/profile", "/spec", "/teacher", "/login", "/signup", ...GAMES.map(g => g.href)];
  for (const url of pages) {
    const r = await anon("GET", url);
    assert.equal(r.status, 200, url);
    assert.match(r.body, /<aside class="sidebar"/, `${url} has the sidebar`);
    assert.match(r.body, /\/css\/shift-one\.css\?v=[0-9a-f]{10}/, `${url} links Shift One with a stamp`);
    assert.match(r.body, /<footer class="legal-footer">/, `${url} has the footer`);
  }
});

test("the current page is marked in the navigation", async () => {
  const r = await anon("GET", "/invaders");
  assert.match(r.body, /<a class="nav-link" href="\/invaders" aria-current="page">/);
  assert.doesNotMatch(r.body, /href="\/quiz" aria-current/);
});

test("stamped assets are cached for a year, unstamped ones revalidate", async () => {
  const html = (await anon("GET", "/")).body;
  const stamped = html.match(/\/css\/shift-one\.css\?v=[0-9a-f]+/)[0];
  let r = await anon("GET", stamped);
  assert.equal(r.status, 200);
  assert.match(r.headers.get("cache-control"), /immutable/);
  r = await anon("GET", "/js/common.js");
  assert.equal(r.headers.get("cache-control"), "no-cache");
  assert.equal((await anon("GET", "/")).headers.get("cache-control"), "no-store");
  assert.equal((await anon("GET", "/")).headers.get("cross-origin-opener-policy"), "same-origin");
});

test("old .html addresses redirect to the new pages", async () => {
  const cases = { "/index.html": "/", "/quiz.html": "/quiz", "/lesson.html?t=loops": "/learn/loops", "/lesson.html?id=abc": "/lessons/abc", "/teacher-class.html?id=x": "/teacher/classes/x", "/teacher-lesson.html?id=y": "/teacher/lessons/y" };
  for (const [from, to] of Object.entries(cases)) {
    const r = await anon("GET", from);
    assert.equal(r.status, 301, from);
    assert.equal(r.headers.get("location"), to, from);
  }
});

test("unknown pages and lessons are 404s rendered with the shell", async () => {
  for (const url of ["/nope", "/learn/not-a-lesson"]) {
    const r = await anon("GET", url);
    assert.equal(r.status, 404);
    assert.match(r.body, /<aside class="sidebar"/);
  }
});

test("teacher pages need a teacher; class lessons need a student", async () => {
  assert.match((await anon("GET", "/teacher")).body, /id="auth-form"/);
  assert.equal((await anon("GET", "/teacher/classes/x")).headers.get("location"), "/teacher");
  assert.equal((await anon("GET", "/teacher/lessons/x")).headers.get("location"), "/teacher");
  assert.equal((await anon("GET", "/lessons/x")).headers.get("location"), "/login?next=%2Flessons%2Fx");
});

test("teacher dashboard, class and editor are rendered from the server, escaped", async () => {
  const reg = await teacher("POST", "/api/teacher/register", { name: "Ms <b>Bold</b>", email: "bold@school.test", password: "password123", signupCode: teacherCode().toLowerCase() });
  assert.equal(reg.status, 200);
  const cls = (await teacher("POST", "/api/classes", { name: "<script>alert(1)</script>" })).body;
  const lesson = (await teacher("POST", "/api/lessons/from-template", { slug: "loops" })).body;
  assert.equal(lesson.title, "Loops: iteration");
  await teacher("PUT", `/api/lessons/${lesson.id}`, { ...lesson, published: true, classIds: [cls.id] });

  let r = await teacher("GET", "/teacher");
  assert.equal(r.status, 200);
  assert.match(r.body, /class="greeting"/);
  assert.match(r.body, /Ms &lt;b&gt;Bold&lt;\/b&gt;/);
  assert.match(r.body, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.doesNotMatch(r.body, /<script>alert\(1\)<\/script>/);
  assert.match(r.body, new RegExp(cls.code));

  r = await teacher("GET", `/teacher/classes/${cls.id}`);
  assert.equal(r.status, 200);
  assert.match(r.body, /No students yet/);
  assert.equal(pageData(r.body).code, cls.code);

  r = await teacher("GET", `/teacher/lessons/${lesson.id}`);
  assert.equal(pageData(r.body).lesson.id, lesson.id);
  r = await teacher("GET", `/teacher/lessons/${lesson.id}/preview`);
  assert.ok(pageData(r.body).lesson.sections.some(s => s.solution), "preview includes solutions");

  // The dashboard shows the teacher code so they can invite colleagues.
  assert.match((await teacher("GET", "/teacher")).body, new RegExp(teacherCode()));

  // A student signs up with the class code and sees the lesson server-rendered, without solutions.
  await student("POST", "/api/account/register", { name: "Sam", username: "sam", password: "password123", classCode: cls.code });
  r = await student("GET", "/learn");
  assert.match(r.body, /Loops: iteration/);
  assert.match(r.body, new RegExp(`href="/lessons/${lesson.id}"`));
  r = await student("GET", `/lessons/${lesson.id}`);
  assert.equal(r.status, 200);
  const data = pageData(r.body);
  assert.equal(data.mode, "class");
  assert.ok(data.lesson.sections.every(s => s.solution === undefined && s.answer === undefined));
  assert.doesNotMatch(r.body, /<\/script><script>/);

  r = await student("GET", "/leaderboard");
  assert.match(r.body, /class="podium"/);
  assert.match(r.body, /Sam \(you\)/);

  // Another teacher can't see this class.
  const other = client();
  await other("POST", "/api/teacher/register", { name: "Other", email: "other@school.test", password: "password123", signupCode: teacherCode() });
  assert.equal((await other("GET", `/teacher/classes/${cls.id}`)).status, 404);
});

test("a teacher code is generated, saved, and always required", async () => {
  const code = teacherCode();
  assert.match(code, /^[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  const saved = JSON.parse(fs.readFileSync(path.join(dataDir, "db.json"), "utf8"));
  assert.equal(saved.settings.teacherCode, code);
  const c = client();
  let r = await c("POST", "/api/teacher/register", { name: "No Code", email: "nocode@school.test", password: "password123" });
  assert.equal(r.status, 403);
  r = await c("GET", "/teacher?mode=register");
  assert.match(r.body, /name="signupCode" required/);
  assert.doesNotMatch(r.body, new RegExp(code), "the code is never shown to people who aren't teachers");
  assert.doesNotMatch((await c("GET", "/signup")).body, new RegExp(code));
});

test("a signed-in student's saved progress is embedded for the browser; nobody else's is", async () => {
  const kim = client();
  await kim("POST", "/api/account/register", { name: "Kim", username: "kim", password: "password123" });
  await kim("PUT", "/api/account/progress", { profile: { v: 1, name: "Kim", xp: 777, badges: {}, games: {} }, lessons: { loops: { e1: { passed: true } } } });
  const html = (await kim("GET", "/quiz")).body;
  const account = JSON.parse(html.match(/<script type="application\/json" id="account-data">([\s\S]*?)<\/script>/)[1]);
  assert.equal(account.username, "kim");
  assert.equal(account.profile.xp, 777);
  assert.equal(account.lessons.loops.e1.passed, true);
  assert.match(html, /data-sign-out/);
  assert.doesNotMatch((await anon("GET", "/quiz")).body, /id="account-data"/);
  assert.match((await anon("GET", "/quiz")).body, /href="\/signup"/);
  // Already signed in: the login page sends you on.
  const r = await kim("GET", "/login?next=/learn");
  assert.equal(r.status, 302);
  assert.equal(r.headers.get("location"), "/learn");
  assert.equal((await kim("GET", "/login?next=//evil.example")).headers.get("location"), "/", "no redirects off the site");
});

test("students from before accounts existed can still log in", async () => {
  const jo = client();
  const r = await jo("POST", "/api/account/login", { login: "jobloggs", password: "2468" });
  assert.equal(r.status, 200, "username from their name, password = old PIN");
  const me = await jo("GET", "/api/me");
  assert.deepEqual(me.body.classes, [{ id: "old-class", name: "Old class" }]);
  assert.equal(me.body.user.xp, 40);
});
