// Tests of the EJS pages: rendering, navigation, asset stamps, redirects and access control.
"use strict";

const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { skip, useTestDatabase } = require("./helpers/database");
const { signUp } = require("./helpers/email");

if (skip) {
  test("page tests", { skip }, () => {});
  return;
}

delete process.env.TEACHER_SIGNUP_CODE;
const { server } = require("../server.js");
const db = require("../lib/db");
const { GAMES } = require("../public/js/catalog.js");
const { weekKey } = require("../public/js/progress-merge.js");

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
    return { status: res.status, headers: res.headers, body: type.includes("json") ? await res.json() : await res.text() };
  };
}

const anon = client();
const teacher = client();
const student = client();
const pageData = html => JSON.parse(html.match(/<script type="application\/json" id="page-data">([\s\S]*?)<\/script>/)[1]);

test("every public page renders with the Shift One shell", async () => {
  const pages = ["/", "/exam", "/papers", "/learn", "/learn/loops", "/playground", "/leaderboard", "/profile", "/spec", "/teacher", "/login", "/signup", ...GAMES.map(g => g.href)];
  for (const url of pages) {
    const r = await anon("GET", url);
    assert.equal(r.status, 200, url);
    assert.match(r.body, /<aside class="sidebar"/, `${url} has the sidebar`);
    assert.match(r.body, /\/css\/shift-one\.css\?v=[0-9a-f]{10}/, `${url} links Shift One with a stamp`);
    assert.match(r.body, /games\.css\?v=[0-9a-f]{10}">\s*<link rel="stylesheet" href="\/css\/apple\.css\?v=[0-9a-f]{10}"/, `${url} links the Apple layer after games.css`);
    assert.match(r.body, /<footer class="legal-footer">/, `${url} has the footer`);
    assert.match(r.body, /glass\.css\?v=[0-9a-f]{10}">\s*<link rel="stylesheet" href="\/css\/fit\.css\?v=[0-9a-f]{10}">\s*<\/head>/, `${url} links fit.css last`);
    assert.match(r.body, /<script src="\/js\/polish\.js\?v=[0-9a-f]{10}"><\/script>/, `${url} loads polish.js`);
    assert.match(r.body, /<a class="nav-link" href="\/exam"[^>]*>.*Exam practice/, `${url} links to exam practice`);
    assert.match(r.body, /<a href="https:\/\/charlielabs\.uk"[^>]*>Designed and coded by Charlie S<\/a>/, `${url} credits Charlie S`);
  }
});

test("practice papers can be sat online, and an unknown paper opens plain exam practice", async () => {
  const list = await anon("GET", "/papers");
  assert.match(list.body, /href="\/exam\?paper=j277-01-a"/);
  assert.match(list.body, /data-print="scheme"/);
  assert.match(list.body, /ocr\.org\.uk\/qualifications\/gcse\/computer-science-j277/, "links to OCR's own past papers");
  assert.doesNotMatch(list.body, /data-homework/, "only teachers can set a paper as homework");
  const r = await anon("GET", "/exam?paper=j277-02-a");
  const { paper } = pageData(r.body);
  assert.equal(paper.code, "J277/02");
  assert.equal(paper.marks, 80);
  assert.equal(paper.minutes, 90);
  assert.deepEqual(paper.sections.map(s => s.title), ["Section A", "Section B"]);
  assert.ok(paper.questions.every(id => id.startsWith("p02a-")));
  assert.match(r.body, /<a[^>]+aria-current="page"[^>]*href="\/papers"|href="\/papers"[^>]*aria-current="page"/, "Practice papers is lit in the sidebar");
  const plain = await anon("GET", "/exam?paper=nope");
  assert.equal(plain.status, 200);
  assert.doesNotMatch(plain.body, /id="page-data"/);
});

test("Bit and the game covers are on the pages, and the footer links every part of the site", async () => {
  const home = (await anon("GET", "/")).body;
  assert.equal((home.match(/class="game-tile__cover"/g) || []).length, GAMES.length, "every game tile has cover art");
  assert.match(home, /data-hero-bit><button type="button" class="mascot-btn" data-mascot/);
  for (const href of ["/#games", "/exam", "/papers", "/learn", "/playground", "/spec", "/leaderboard", "/teacher"]) {
    assert.match(home.slice(home.indexOf('<footer class="legal-footer">')), new RegExp(`href="${href.replace("#", "\\#")}"`), `the footer links ${href}`);
  }
  assert.match((await anon("GET", "/no-such-page")).body, /mascot--confused/, "a lost Bit on the 404 page");
  assert.match((await anon("GET", "/login")).body, /mascot-btn auth__bit/);
});

test("the landing page says how many teachers use CSGame: the real number of teacher accounts", async () => {
  const { n } = await db.one("SELECT COUNT(*) AS n FROM teachers");
  const home = (await anon("GET", "/")).body;
  if (Number(n)) assert.match(home, new RegExp(`Trusted by <b>${Number(n).toLocaleString("en-GB")}</b> teachers?<`));
  else assert.doesNotMatch(home, /Trusted by/, "nothing to boast about yet");
  await db.query("INSERT INTO teachers (id, name, email, password_hash, created_at) VALUES ('count-test', 'Mr Count', 'count@school.test', 'x', 0)");
  assert.match((await anon("GET", "/")).body, new RegExp(`Trusted by <b>${(Number(n) + 1).toLocaleString("en-GB")}</b> teachers?<`), "one more account, one more teacher");
  await db.query("DELETE FROM teachers WHERE id = 'count-test'");
});

test("every game page loads the arcade layer (Bit's cheers, sparkles, on fire)", async () => {
  for (const g of GAMES) assert.match((await anon("GET", g.href)).body, /<script src="\/js\/fun\.js\?v=[0-9a-f]{10}"><\/script>/, g.href);
});

test("every section of the site opens on a banner in its own colour, with real numbers where it has them", async () => {
  const { LESSON_TEMPLATES } = require("../public/js/lesson-templates.js");
  for (const [path, tone] of [["/learn", "lessons"], ["/exam", "exam"], ["/papers", "papers"], ["/leaderboard", "leaderboard"], ["/spec", "spec"], ["/changelog", "news"], ["/status", "status"], ["/playground", "code"]]) {
    assert.match((await anon("GET", path)).body, new RegExp(`<header class="page-head hero-banner" data-tone="${tone}">`), path);
  }
  assert.match((await anon("GET", "/learn")).body, new RegExp(`<li class="hero-fact"><b>${LESSON_TEMPLATES.length}</b> <span>lessons</span></li>`));
  assert.match((await anon("GET", "/spec")).body, new RegExp(`<li class="hero-fact"><b>${GAMES.length}</b> <span>games to practise with</span></li>`));
});

test("every game opens on a hero banner in its own cover art, and round games keep their results above the log", async () => {
  for (const g of GAMES) {
    const body = (await anon("GET", g.href)).body;
    assert.match(body, new RegExp(`<header class="page-head hero-banner game-hero" data-topic="${g.topic}" data-cat="${g.cat}"`), g.href);
    assert.match(body, /<span class="hero-banner__ghost">/, g.href);
    if (body.includes('id="log-wrap"')) assert.ok(body.indexOf('id="results"') < body.indexOf('id="log-wrap"'), `${g.href}: results come before the log`);
  }
  assert.doesNotMatch((await anon("GET", "/learn")).body, /game-hero/, "only game pages have a game's banner");
});

test("what's new: every page knows the latest update, and /changelog lists them all", async () => {
  const { CHANGELOG } = require("../public/js/changelog.js");
  const home = (await anon("GET", "/")).body;
  assert.match(home, new RegExp(`<body [^>]*data-update="${CHANGELOG[0].id}"`));
  assert.match(home, /<a href="\/changelog">What's new<\/a>/, "linked in the footer");
  const page = await anon("GET", "/changelog");
  assert.equal(page.status, 200);
  for (const e of CHANGELOG) assert.match(page.body, new RegExp(`id="update-${e.id}"`));
  assert.match(page.body, /changelog__latest/);
  assert.match(page.body, /For teachers/, "teacher-only changes are labelled");
});

test("the logo, favicon and link-preview image are served", async () => {
  const html = (await anon("GET", "/")).body;
  assert.match(html, /<a class="brand" href="\/"/);
  const og = new URL(html.match(/<meta property="og:image" content="([^"]+)"/)[1]);
  assert.equal(og.origin, base, "the preview image has an absolute address");
  for (const url of ["/favicon.ico", "/img/logo.svg", "/img/logo-mark.svg", "/img/apple-touch-icon.png", og.pathname + og.search]) {
    assert.equal((await anon("GET", url)).status, 200, url);
  }
});

test("the leaderboard can rank a class by one game's best scores", async () => {
  const r = await anon("GET", "/leaderboard?game=quiz");
  assert.equal(r.status, 200);
  const t = await anon("GET", "/");
  assert.match(t.body, /data-tile-stars="quiz"/, "game tiles have room for stars");
  assert.match(t.body, /data-quests/, "the home page shows today's quests");
  assert.match(t.body, /\/js\/engage\.js\?v=/);
});

test("search, the phone tab bar, the weekly card, first steps and topic rings are on the page", async () => {
  // Search: a button in the sidebar and the phone header, and an index of lessons, sections and terms.
  let r = await anon("GET", "/exam");
  assert.match(r.body, /class="search-trigger" data-search-open/);
  assert.match(r.body, /class="icon-btn sidebar__search" type="button" aria-label="Search" data-search-open/);
  assert.match(r.body, /<script src="\/js\/search\.js\?v=[0-9a-f]{10}"><\/script>/);
  const index = await fetch(`${base}/search.json?v=1`);
  assert.match(index.headers.get("cache-control"), /immutable/);
  const data = await index.json();
  assert.equal(data.sections.length, 11);
  assert.ok(data.lessons.some(l => l.slug === "loops"));
  assert.ok(data.terms.some(t => t.term === "Firewall" && t.spec === "1.4"));

  // The tab bar: five links, with the current one marked (Games, on a game's page).
  r = await anon("GET", "/invaders");
  const tabs = r.body.match(/<nav class="tabbar"[\s\S]*?<\/nav>/)[0];
  assert.equal(tabs.match(/class="tabbar__link"/g).length, 5);
  assert.match(tabs, /href="\/#games" aria-current="page"/);

  // Home: the weekly card, first steps and "Your topics", with what each section has.
  r = await anon("GET", "/");
  for (const hook of ["data-start", "data-week", "data-mastery"]) assert.match(r.body, new RegExp(`${hook}[ >]`), hook);
  const topics = pageData(r.body).topics;
  assert.equal(topics.length, 11);
  assert.ok(topics.every(t => t.exam.length && t.games.length), "every section has exam questions and games");
  assert.match(r.body, /\/js\/mastery\.js\?v=/);

  // The spec map: a ring and an exam-questions link for every section, and an anchor to land on.
  r = await anon("GET", "/spec");
  assert.equal(r.body.match(/data-mastery-chip="/g).length, 11);
  assert.match(r.body, /id="spec-1\.4"/);
  assert.match(r.body, /href="\/exam\?topic=1\.4"/);
  // Every game is under its own section, and every starter lesson under each section it covers.
  const { LESSON_TEMPLATES } = require("../public/js/lesson-templates.js");
  const sectionOf = code => r.body.slice(r.body.indexOf(`id="spec-${code}"`), r.body.indexOf("</details>", r.body.indexOf(`id="spec-${code}"`)));
  for (const g of GAMES.filter(g => g.ready !== false && g.spec !== "All")) assert.ok(sectionOf(g.spec).includes(`href="${g.href}"`), `${g.id} is under ${g.spec}`);
  const { specCodes } = require("../lib/topics");
  for (const l of LESSON_TEMPLATES) for (const code of specCodes(l.spec)) assert.ok(sectionOf(code).includes(`href="/learn/${l.slug}"`), `${l.slug} is under ${code}`);
});

test("the current page is marked in the navigation", async () => {
  // Games are reached through one "Games" link, which is marked on every game page.
  let r = await anon("GET", "/invaders");
  assert.match(r.body, /<a class="nav-link" href="\/#games" aria-current="page">/);
  assert.doesNotMatch(r.body, /href="\/" aria-current/);
  r = await anon("GET", "/learn");
  assert.match(r.body, /<a class="nav-link" href="\/learn" aria-current="page">/);
  assert.doesNotMatch(r.body, /href="\/#games" aria-current/);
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

test("the flashcards page: every topic, and a topic picked from the address", async () => {
  let r = await anon("GET", "/flashcards");
  assert.equal(r.status, 200);
  assert.match(r.body, /<h1[^>]*>Flashcards<\/h1>/);
  assert.equal((r.body.match(/<option value="\d\.\d"/g) || []).length, 11);
  assert.match(r.body, /\/js\/glossary\.js\?v=.*\/js\/flashcards-core\.js\?v=.*\/js\/flashcards\.js\?v=/s);
  assert.equal(pageData(r.body).topic, "");
  r = await anon("GET", "/flashcards?topic=1.4");
  assert.equal(pageData(r.body).topic, "1.4");
  assert.match(r.body, /<option value="1\.4" selected>/);
  assert.equal(pageData((await anon("GET", "/flashcards?topic=<script>")).body).topic, "", "only a real section");
  // Each section of the spec map links to its own cards.
  assert.match((await anon("GET", "/spec")).body, /href="\/flashcards\?topic=2\.4"/);
});

test("a mistyped address is the visitor's mistake (400), not a server error", async () => {
  for (const url of ["/learn/%E0%A4%A", "/lessons/%"]) {
    const r = await anon("GET", url);
    assert.equal(r.status, 400, url);
    assert.match(r.body, /That web address isn(&#39;|')t quite right/);
    assert.match(r.body, /<aside class="sidebar"/);
  }
  // The API's own addresses, and a bad JSON body, are the same.
  let r = await anon("GET", "/api/lessons/%E0%A4%A");
  assert.equal(r.status, 400);
  assert.equal(r.body.error, "That address isn't valid.");
  r = await fetch(`${base}/api/account/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{not json" });
  assert.equal(r.status, 400);
});

test("teacher pages need a teacher; class lessons need a student", async () => {
  assert.match((await anon("GET", "/teacher")).body, /id="auth-form"/);
  assert.equal((await anon("GET", "/teacher/classes/x")).headers.get("location"), "/teacher");
  assert.equal((await anon("GET", "/teacher/lessons/x")).headers.get("location"), "/teacher");
  assert.equal((await anon("GET", "/lessons/x")).headers.get("location"), "/login?next=%2Flessons%2Fx");
});

test("teacher dashboard, class and editor are rendered from the server, escaped", async () => {
  const reg = await teacher("POST", "/api/teacher/register", { name: "Ms <b>Bold</b>", email: "bold@school.test", password: "password123" });
  assert.equal(reg.status, 200);
  const cls = (await teacher("POST", "/api/classes", { name: "<script>alert(1)</script>" })).body;
  const lesson = (await teacher("POST", "/api/lessons/from-template", { slug: "loops" })).body;
  assert.equal(lesson.title, "Loops: iteration");
  await teacher("PUT", `/api/lessons/${lesson.id}`, { ...lesson, published: true, classIds: [cls.id] });

  let r = await teacher("GET", "/teacher");
  assert.equal(r.status, 200);
  assert.match(r.body, /class="greeting hero-banner" data-tone="teacher"/);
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

  assert.doesNotMatch((await teacher("GET", "/teacher")).body, /Invite a colleague/, "no teacher code to share");

  // A student signs up with the class code and sees the lesson server-rendered, without solutions.
  await signUp(student, { name: "Sam", username: "sam", password: "password123", classCode: cls.code });
  r = await student("GET", "/learn");
  assert.match(r.body, /Loops: iteration/);
  assert.match(r.body, new RegExp(`href="/lessons/${lesson.id}"`));
  r = await student("GET", `/lessons/${lesson.id}`);
  assert.equal(r.status, 200);
  const data = pageData(r.body);
  assert.equal(data.mode, "class");
  assert.ok(data.lesson.sections.every(s => s.solution === undefined && s.answer === undefined));
  assert.doesNotMatch(r.body, /<\/script><script>/);

  r = await student("GET", "/leaderboard?board=all");
  assert.match(r.body, /class="podium"/);
  assert.match(r.body, /Sam \(you\)/);

  // This week's league is the default board: only XP earned this week counts.
  r = await student("GET", "/leaderboard");
  assert.match(r.body, /<option value="week" selected>XP this week<\/option>/);
  assert.match(r.body, /has earned XP this week yet/);
  // The teacher's view of the same empty board talks to a teacher, not a player.
  r = await teacher("GET", "/leaderboard");
  assert.match(r.body, /The board fills up as your students play/);
  assert.doesNotMatch(r.body, /take the lead|top your class|>Play a game</);
  const week = weekKey(new Date().toLocaleDateString("en-CA", { timeZone: "Europe/London" }));
  await student("PUT", "/api/account/progress", { profile: { v: 1, name: "Sam", xp: 90, week: { id: week, xp: 75, days: [] } } });
  r = await student("GET", "/leaderboard");
  assert.match(r.body, /Sam \(you\)/);
  assert.match(r.body, /75 XP/);
  assert.match(r.body, /XP this week · A new week starts/);
  r = await student("GET", "/api/class-week");
  assert.equal(r.body.class.id, cls.id);
  assert.equal(r.body.week, week);
  assert.deepEqual(r.body.players.map(x => [x.name, x.xp, x.me]), [["Sam", 75, true]]);
  // Level on XP, level on the board: two players with 75 XP both show in 1st place.
  const ann = client();
  await signUp(ann, { name: "Ann", username: "ann", password: "password123", classCode: cls.code });
  await ann("PUT", "/api/account/progress", { profile: { v: 1, name: "Ann", xp: 75, week: { id: week, xp: 75, days: [] } } });
  r = await student("GET", "/leaderboard");
  assert.deepEqual([...r.body.matchAll(/<div class="podium__block">(\d+)<\/div>/g)].map(m => m[1]), ["1", "1"]);

  // The teacher sees the student's exam practice and game scores, escaped, and nobody else's.
  await student("PUT", "/api/account/progress", { profile: { v: 1, name: "Sam", xp: 120, badges: { "first-steps": 1 },
    games: { invaders: { best: 1600, plays: 2 } }, exam: { "1.1-fetch": 6, "1.2-units": 1, "<img src=x>": 3 }, stats: { "exam-mock-best": 64 } } });
  r = await teacher("GET", `/teacher/classes/${cls.id}`);
  assert.match(r.body, /Exam practice scores/);
  assert.match(r.body, /Topics to revisit/);
  assert.match(r.body, /data-report="/);
  assert.doesNotMatch(r.body, /<img src=x>/);
  const sam = pageData(r.body).students.find(s => s.username === "sam");
  assert.equal(sam.report.exam.questions, 2);
  assert.equal(sam.report.exam.sections["1.1"].pct, 100);
  assert.equal(sam.report.exam.mockBest, 64);
  assert.equal(sam.report.games.invaders.stars, 2);
  assert.equal(sam.report.badges, 1);

  // Another teacher can't see this class.
  const other = client();
  await other("POST", "/api/teacher/register", { name: "Other", email: "other@school.test", password: "password123" });
  assert.equal((await other("GET", `/teacher/classes/${cls.id}`)).status, 404);
});

test("teachers don't need a code by default", async () => {
  const c = client();
  assert.doesNotMatch((await c("GET", "/teacher?mode=register")).body, /name="signupCode"/);
  const r = await c("POST", "/api/teacher/register", { name: "No Code", email: "nocode@school.test", password: "password123" });
  assert.equal(r.status, 200);
  assert.equal(r.body.role, "teacher");
});

test("a signed-in student's saved progress is embedded for the browser; nobody else's is", async () => {
  const kim = client();
  await signUp(kim, { name: "Kim", username: "kim", password: "password123" });
  await kim("PUT", "/api/account/progress", { profile: { v: 1, name: "Kim", xp: 777, badges: {}, games: {} }, lessons: { loops: { e1: { passed: true } } } });
  const html = (await kim("GET", "/quiz")).body;
  const account = JSON.parse(html.match(/<script type="application\/json" id="account-data">([\s\S]*?)<\/script>/)[1]);
  assert.equal(account.username, "kim");
  assert.equal(account.profile.xp, 777);
  assert.equal(account.lessons.loops.e1.passed, true);
  // Every page carries it, the profile page included (its own summary mustn't take its place).
  for (const url of ["/", "/profile", "/learn", "/exam", "/leaderboard"]) {
    const page = (await kim("GET", url)).body;
    const data = JSON.parse(page.match(/<script type="application\/json" id="account-data">([\s\S]*?)<\/script>/)[1]);
    assert.equal(data.profile?.xp, 777, `${url} carries the saved progress`);
  }
  assert.match(html, /data-sign-out/);
  assert.doesNotMatch((await anon("GET", "/quiz")).body, /id="account-data"/);
  assert.match((await anon("GET", "/quiz")).body, /href="\/signup"/);
  // Already signed in: the login page sends you on.
  const r = await kim("GET", "/login?next=/learn");
  assert.equal(r.status, 302);
  assert.equal(r.headers.get("location"), "/learn");
  assert.equal((await kim("GET", "/login?next=//evil.example")).headers.get("location"), "/", "no redirects off the site");
});

test("the sidebar knows who is signed in", async () => {
  const nav = html => html.match(/<nav class="sidebar__nav"[\s\S]*?<\/nav>/)[0];

  // A guest: Sign up in the header, a menu button for phones, and the teacher link at the bottom.
  let html = (await anon("GET", "/learn")).body;
  assert.match(html, /<button class="icon-btn nav-toggle" type="button" aria-controls="sidebar-menu" aria-expanded="false"/);
  assert.match(html, /id="sidebar-menu"/);
  assert.match(html, /class="btn btn--primary btn--sm sidebar__signup" href="\/signup"/);
  assert.match(nav(html), /href="\/teacher"/);

  // A teacher: their name and "Teacher", no game identity or XP, and their classes first.
  const t = client();
  await t("POST", "/api/teacher/register", { name: "Ms Lovelace", email: "lovelace@school.test", password: "password123" });
  html = (await t("GET", "/learn")).body;
  assert.match(html, /<span class="identity__name">Ms Lovelace<\/span><span class="identity__meta">Teacher<\/span>/);
  assert.match(html, /<span class="avatar-initials" aria-hidden="true">ML<\/span>/);
  assert.doesNotMatch(html, /data-identity-name|data-xpbar|data-daily-promo|data-streak/);
  assert.match(html, /<body data-role="teacher"/);
  const links = [...nav(html).matchAll(/<a class="nav-link" href="([^"]+)"/g)].map(m => m[1]);
  assert.equal(links[0], "/teacher", "My classes & lessons comes first");
  assert.match(nav(html), /My classes &amp; lessons/);

  // A student: their name and level from the account, and no teacher dashboard in the menu.
  const s = client();
  await signUp(s, { name: "Priya", username: "priya", password: "password123" });
  await s("PUT", "/api/account/progress", { profile: { v: 1, name: "Priya", xp: 320, badges: {}, games: {} } });
  html = (await s("GET", "/learn")).body;
  assert.match(html, /<span class="identity__name" data-identity-name>Priya<\/span><span class="identity__meta" data-identity-meta>Level 3 · Bit Flipper<\/span>/);
  assert.doesNotMatch(nav(html), /href="\/teacher"/);
  assert.match(html, /<body data-role="student"/);
});
