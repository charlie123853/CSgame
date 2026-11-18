// Teacher tools against a real database: homework, messages, the leaderboard switch, adding
// students in bulk and the exam paper builder. Each teacher can only touch their own classes.
"use strict";

const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { skip, useTestDatabase } = require("./helpers/database");
const { signUp } = require("./helpers/email");

if (skip) {
  test("teacher tools", { skip }, () => {});
  return;
}

delete process.env.TEACHER_SIGNUP_CODE;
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
    return { status: res.status, headers: res.headers, body: type.includes("json") ? await res.json() : await res.text() };
  };
}
const pageData = html => JSON.parse(html.match(/<script type="application\/json" id="page-data">([\s\S]*?)<\/script>/)[1]);

const teacher = client(), other = client(), amy = client(), ben = client();
let cls, otherCls;

test("setup: two teachers, a class each, two students", async () => {
  await teacher("POST", "/api/teacher/register", { name: "Ms Lovelace", email: "ada@school.test", password: "password123" });
  await other("POST", "/api/teacher/register", { name: "Mr Turing", email: "alan@school.test", password: "password123" });
  cls = (await teacher("POST", "/api/classes", { name: "10X" })).body;
  otherCls = (await other("POST", "/api/classes", { name: "11Y" })).body;
  assert.equal((await signUp(amy, { name: "Amy", username: "amy", password: "password123", classCode: cls.code })).status, 200);
  assert.equal((await signUp(ben, { name: "Ben", username: "ben", password: "password123", classCode: cls.code })).status, 200);
});

test("teachers set homework; students see it and it ticks itself off", async () => {
  let r = await teacher("POST", `/api/classes/${cls.id}/assignments`, { kind: "exam", details: { questions: ["1.1-fetch", "1.2-units"] }, dueAt: Date.now() + 86400000, notes: "Aim for 70%" });
  assert.equal(r.status, 200);
  const exam = r.body;
  assert.match(exam.href, /^\/exam\?set=/);
  r = await teacher("POST", `/api/classes/${cls.id}/assignments`, { kind: "game", details: { game: "invaders", target: 1000 } });
  assert.equal(r.status, 200);
  const lesson = (await teacher("POST", "/api/lessons/from-template", { slug: "loops" })).body;
  r = await teacher("POST", `/api/classes/${cls.id}/assignments`, { kind: "lesson", details: { lesson: lesson.id } });
  assert.equal(r.status, 200);
  assert.equal((await teacher("GET", `/api/lessons/${lesson.id}`)).body.published, true, "setting a lesson as homework publishes it");
  assert.deepEqual((await teacher("GET", `/api/lessons/${lesson.id}`)).body.classIds, [cls.id]);
  assert.equal((await teacher("POST", `/api/classes/${cls.id}/assignments`, { kind: "game", details: { game: "chess" } })).status, 400);
  assert.equal((await teacher("POST", `/api/classes/${cls.id}/assignments`, { kind: "exam", details: { questions: ["nope"] } })).status, 400);
  // Not someone else's class, and not as a student.
  assert.equal((await other("POST", `/api/classes/${cls.id}/assignments`, { kind: "game", details: { game: "quiz" } })).status, 404);
  assert.equal((await amy("POST", `/api/classes/${cls.id}/assignments`, { kind: "game", details: { game: "quiz" } })).status, 401);

  r = await amy("GET", "/homework");
  assert.equal(r.status, 200);
  assert.match(r.body, /Exam practice: 2 questions/);
  assert.match(r.body, /Binary Invaders: score 1,000/);
  assert.match(r.body, /Aim for 70%/);
  assert.match((await amy("GET", "/")).body, /class="home-section home-homework"/);
  // The exam homework opens with its questions; a student outside the class gets plain exam practice.
  r = await amy("GET", exam.href);
  assert.deepEqual(pageData(r.body).set.questions, ["1.1-fetch", "1.2-units"]);
  const outsider = client();
  await signUp(outsider, { name: "Zed", username: "zed", password: "password123", classCode: otherCls.code });
  assert.doesNotMatch((await outsider("GET", exam.href)).body, /id="page-data"/);
  assert.doesNotMatch((await outsider("GET", "/homework")).body, /Binary Invaders: score/);

  // Amy does the exam questions and beats the game target.
  await amy("PUT", "/api/account/progress", { profile: { v: 1, exam: { "1.1-fetch": 6, "1.2-units": 2 }, games: { invaders: { best: 1200, plays: 1 } } } });
  r = await teacher("GET", `/teacher/classes/${cls.id}`);
  const hw = pageData(r.body).homework;
  const amyId = pageData(r.body).students.find(s => s.username === "amy").id, benId = pageData(r.body).students.find(s => s.username === "ben").id;
  assert.equal(hw.find(a => a.kind === "exam").statuses[amyId].state, "done");
  assert.equal(hw.find(a => a.kind === "game").statuses[amyId].state, "done");
  assert.equal(hw.find(a => a.kind === "game").statuses[benId].state, "todo");
  assert.match(hw.find(a => a.kind === "lesson").statuses[amyId].detail, /^0 of [1-9]\d* tasks$/);
  assert.match(r.body, /1 done/);
  assert.match((await amy("GET", "/homework")).body, /data-state="done"/);

  // Deleting.
  assert.equal((await other("DELETE", `/api/classes/${cls.id}/assignments/${exam.id}`)).status, 404);
  assert.equal((await teacher("DELETE", `/api/classes/${cls.id}/assignments/${exam.id}`)).status, 200);
  assert.doesNotMatch((await amy("GET", "/homework")).body, /Exam practice: 2 questions/);
});

test("messages reach the whole class, or only the student they're for", async () => {
  const students = pageData((await teacher("GET", `/teacher/classes/${cls.id}`)).body).students;
  const amyId = students.find(s => s.username === "amy").id;
  assert.equal((await teacher("POST", `/api/classes/${cls.id}/messages`, { body: "Test on <b>Friday</b>!" })).status, 200);
  assert.equal((await teacher("POST", `/api/classes/${cls.id}/messages`, { body: "Well done, Amy.", studentId: amyId })).status, 200);
  assert.equal((await teacher("POST", `/api/classes/${cls.id}/messages`, { body: "   " })).status, 400);
  assert.equal((await teacher("POST", `/api/classes/${cls.id}/messages`, { body: "Hi", studentId: "not-in-class" })).status, 404);
  assert.equal((await other("POST", `/api/classes/${cls.id}/messages`, { body: "Hi" })).status, 404);
  const amyHome = (await amy("GET", "/")).body, benHome = (await ben("GET", "/")).body;
  assert.match(amyHome, /Test on &lt;b&gt;Friday&lt;\/b&gt;!/, "escaped");
  assert.match(amyHome, /Well done, Amy\./);
  assert.match(benHome, /Test on &lt;b&gt;Friday/);
  assert.doesNotMatch(benHome, /Well done, Amy/, "a personal message is only for that student");
  assert.match((await amy("GET", "/homework")).body, /To you/);
});

test("teachers can hide the class leaderboard from students", async () => {
  assert.equal((await amy("GET", "/api/leaderboard")).status, 200);
  assert.equal((await other("PATCH", `/api/classes/${cls.id}/settings`, { leaderboard: false })).status, 404);
  assert.deepEqual((await teacher("PATCH", `/api/classes/${cls.id}/settings`, { leaderboard: false })).body, { leaderboard: false });
  assert.equal((await amy("GET", "/api/leaderboard")).status, 403);
  assert.deepEqual((await amy("GET", "/api/class-scores?game=invaders")).body, { class: null, players: [] });
  assert.match((await amy("GET", "/leaderboard")).body, /The leaderboard is turned off/);
  assert.deepEqual((await amy("GET", "/api/class-week")).body, { class: null, players: [] }, "nor this week's league");
  assert.match((await teacher("GET", `/leaderboard?class=${cls.id}&board=all`)).body, /class="podium"/, "teachers still see it");
  await teacher("PATCH", `/api/classes/${cls.id}/settings`, { leaderboard: true });
  assert.equal((await amy("GET", "/api/leaderboard")).status, 200);
});

test("teachers create student accounts in bulk; the new students can log in", async () => {
  let r = await teacher("POST", `/api/classes/${cls.id}/students/bulk`, { names: ["Chloé Singh", "", "  Dev   Patel ", "O'Brien"] });
  assert.equal(r.status, 200);
  assert.equal(r.body.students.length, 3);
  const [chloe, dev, ob] = r.body.students;
  assert.equal(dev.name, "Dev Patel");
  assert.match(chloe.username, /^chloesi\d{2,3}$/);
  assert.match(ob.username, /^obrien\d{2,3}$/);
  assert.match(dev.password, /^[a-z]+-[a-z]+-\d\d$/);
  const c = client();
  r = await c("POST", "/api/account/login", { login: dev.username, username: dev.username, password: dev.password });
  assert.equal(r.status, 200);
  assert.match((await c("GET", "/homework")).body, /10X/);
  assert.equal((await teacher("POST", `/api/classes/${cls.id}/students/bulk`, { names: [] })).status, 400);
  assert.equal((await teacher("POST", `/api/classes/${cls.id}/students/bulk`, { names: Array.from({ length: 61 }, (_, i) => `S ${i}`) })).status, 400);
  assert.equal((await teacher("POST", `/api/classes/${cls.id}/students/bulk`, { names: ["x".repeat(31)] })).status, 400);
  assert.equal((await other("POST", `/api/classes/${cls.id}/students/bulk`, { names: ["Eve"] })).status, 404);
});

test("the exam paper builder is for teachers", async () => {
  const r = await teacher("GET", "/teacher/papers");
  assert.equal(r.status, 200);
  assert.match(r.body, /Build a paper/);
  assert.deepEqual(pageData(r.body).classes.map(c => c.name), ["10X"]);
  assert.match(r.body, /href="\/teacher\/papers" aria-current="page"/);
  assert.equal((await amy("GET", "/teacher/papers")).status, 302);
  assert.match((await amy("GET", "/")).body, /href="\/homework"/, "students have a Homework link");
});
