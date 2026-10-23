// End-to-end tests of the HTTP API against a server on a random port with a throwaway database.
"use strict";

const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { skip, useTestDatabase } = require("./helpers/database");
const { signUp } = require("./helpers/email");

if (skip) {
  test("API tests", { skip }, () => {});
  return;
}

process.env.TEACHER_SIGNUP_CODE = "letmein";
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

// A tiny cookie-keeping client, one per simulated browser.
function client() {
  let cookie = "";
  return async function call(method, url, body) {
    const res = await fetch(base + url, {
      method,
      headers: { ...(body ? { "Content-Type": "application/json" } : {}), ...(cookie ? { Cookie: cookie } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    const set = res.headers.get("set-cookie");
    if (set) cookie = set.split(";")[0];
    const data = res.headers.get("content-type")?.includes("json") ? await res.json() : await res.text();
    return { status: res.status, data };
  };
}

const teacher = client();
const otherTeacher = client();
const student = client();
const lessonInput = {
  title: "Loops",
  summary: "for and while",
  spec: "2.2",
  published: true,
  sections: [
    { type: "text", body: "# Loops\nRepeat code." },
    { type: "exercise", id: "ex1", title: "Count", prompt: "Print 1 to 3", starter: "", solution: "for i in range(1, 4):\n    print(i)", tests: [{ input: "", expected: "1\n2\n3" }] },
    { type: "question", id: "q1", question: "Which loop is count-controlled?", options: ["for", "while"], answer: 0, explanation: "for loops run a set number of times" },
  ],
};
let classInfo, lesson;

test("static files and security headers are served", async () => {
  const res = await fetch(base + "/");
  assert.equal(res.status, 200);
  assert.match(await res.text(), /<html/i);
  assert.equal(res.headers.get("x-content-type-options"), "nosniff");
  assert.equal(res.headers.get("cross-origin-opener-policy"), "same-origin");
  const traversal = await fetch(base + "/..%2fserver.js");
  assert.notEqual(traversal.status, 200);
});

test("with TEACHER_SIGNUP_CODE set, teacher registration needs that code and a valid password", async () => {
  let r = await teacher("POST", "/api/teacher/register", { name: "Ms Ada", email: "ada@school.test", password: "password123" });
  assert.equal(r.status, 403);
  r = await teacher("POST", "/api/teacher/register", { name: "Ms Ada", email: "ada@school.test", password: "password123", signupCode: "wrong" });
  assert.equal(r.status, 403);
  r = await teacher("POST", "/api/teacher/register", { name: "Ms Ada", email: "ada@school.test", password: "short", signupCode: "letmein" });
  assert.equal(r.status, 400);
  r = await teacher("POST", "/api/teacher/register", { name: "Ms Ada", email: "Ada@School.test", password: "password123", signupCode: " LETMEIN " });
  assert.equal(r.status, 200);
  assert.equal(r.data.user.email, "ada@school.test");
  r = await teacher("GET", "/api/me");
  assert.equal(r.data.role, "teacher");
  r = await otherTeacher("POST", "/api/teacher/register", { name: "Dup", email: "ada@school.test", password: "password123", signupCode: "letmein" });
  assert.equal(r.status, 409);
  r = await otherTeacher("POST", "/api/teacher/register", { name: "Mr Babbage", email: "cb@school.test", password: "password123", signupCode: "letmein" });
  assert.equal(r.status, 200);
});

test("teacher login and logout", async () => {
  const c = client();
  let r = await c("POST", "/api/teacher/login", { email: "ada@school.test", password: "wrong-password" });
  assert.equal(r.status, 401);
  r = await c("POST", "/api/teacher/login", { email: "ada@school.test", password: "password123" });
  assert.equal(r.status, 200);
  r = await c("POST", "/api/logout");
  assert.equal(r.status, 200);
  r = await c("GET", "/api/me");
  assert.equal(r.data.role, null);
});

test("teachers create classes and lessons, isolated from other teachers", async () => {
  let r = await teacher("POST", "/api/classes", { name: "11X/Cs1" });
  assert.equal(r.status, 200);
  classInfo = r.data;
  assert.match(classInfo.code, /^[A-Z2-9]{6}$/);

  r = await teacher("POST", "/api/lessons", { ...lessonInput, classIds: [classInfo.id, "not-mine"] });
  assert.equal(r.status, 200);
  lesson = r.data;
  assert.deepEqual(lesson.classIds, [classInfo.id]);
  assert.equal(lesson.sections.length, 3);

  r = await teacher("POST", "/api/lessons", { title: "", sections: [] });
  assert.equal(r.status, 400);
  r = await teacher("POST", "/api/lessons", { title: "Bad", sections: [{ type: "question", question: "?", options: ["a"], answer: 0 }] });
  assert.equal(r.status, 400);

  r = await otherTeacher("GET", `/api/lessons/${lesson.id}`);
  assert.equal(r.status, 404);
  r = await otherTeacher("GET", `/api/classes/${classInfo.id}`);
  assert.equal(r.status, 404);
  r = await student("GET", "/api/lessons");
  assert.equal(r.status, 401);
});

test("anyone can create a student account and use it", async () => {
  let r = await student("POST", "/api/account/register", { name: "Sam", username: "x", email: "sam@example.com", password: "password123" });
  assert.equal(r.status, 400, "username too short");
  r = await student("POST", "/api/account/register", { name: "Sam", username: "sam_k", email: "sam@example.com", password: "short" });
  assert.equal(r.status, 400, "password too short");
  r = await student("POST", "/api/account/register", { name: "Sam", username: "sam_k", email: "sam@example.com", password: "password123", classCode: "NOPE00" });
  assert.equal(r.status, 404, "unknown class code");
  r = await signUp(student, { name: " Sam ", username: "Sam_K", password: "password123", classCode: classInfo.code.toLowerCase() });
  assert.equal(r.status, 200);
  assert.equal(r.data.user.username, "sam_k");
  assert.equal(r.data.user.name, "Sam");
  assert.deepEqual(r.data.classes.map(c => c.name), ["11X/Cs1"]);

  r = await client()("POST", "/api/account/register", { name: "Other Sam", username: "SAM_K", email: "other@example.com", password: "password123" });
  assert.equal(r.status, 409, "usernames are unique, ignoring case");

  // Log in from another device.
  const laptop = client();
  r = await laptop("POST", "/api/account/login", { login: "sam_k", password: "wrong-password" });
  assert.equal(r.status, 401);
  r = await laptop("POST", "/api/account/login", { login: "Sam_K", password: "password123" });
  assert.equal(r.status, 200);
  assert.equal(r.data.role, "student");
  r = await laptop("GET", "/api/me");
  assert.equal(r.data.user.username, "sam_k");
  assert.deepEqual(r.data.classes.map(c => c.name), ["11X/Cs1"]);

  // Teachers log in through the same form with their email.
  r = await client()("POST", "/api/account/login", { login: "ADA@school.test", password: "password123" });
  assert.equal(r.data.role, "teacher");
});

test("signed-in students join and leave classes by code", async () => {
  const kai = client();
  let r = await kai("POST", "/api/student/join", { code: classInfo.code });
  assert.equal(r.status, 401, "must be signed in");
  await signUp(kai, { name: "Kai", username: "kai", password: "password123" });
  r = await kai("POST", "/api/student/join", { code: "ZZZZZZ" });
  assert.equal(r.status, 404);
  r = await kai("POST", "/api/student/join", { code: classInfo.code });
  assert.deepEqual(r.data, { joined: true, class: { id: classInfo.id, name: "11X/Cs1" } });
  r = await kai("POST", "/api/student/join", { code: classInfo.code });
  assert.equal(r.data.joined, false, "already a member");
  r = await kai("POST", "/api/student/leave", { classId: classInfo.id });
  assert.equal(r.status, 200);
  r = await kai("GET", "/api/me");
  assert.deepEqual(r.data.classes, []);
});

test("students see published lessons without solutions and record progress", async () => {
  let r = await student("GET", "/api/student/lessons");
  assert.equal(r.status, 200);
  assert.equal(r.data.length, 1);
  assert.equal(r.data[0].taskCount, 2);

  r = await student("GET", `/api/student/lessons/${lesson.id}`);
  assert.equal(r.status, 200);
  const ex = r.data.lesson.sections.find(s => s.id === "ex1");
  const q = r.data.lesson.sections.find(s => s.id === "q1");
  assert.equal(ex.solution, undefined);
  assert.equal(q.answer, undefined);

  r = await student("POST", "/api/student/progress", { lessonId: lesson.id, sectionId: "ex1", code: "print(1)", passed: false });
  assert.deepEqual(r.data, { passed: false, firstPass: false });
  r = await student("POST", "/api/student/progress", { lessonId: lesson.id, sectionId: "ex1", code: "for i in range(1,4): print(i)", passed: true });
  assert.deepEqual(r.data, { passed: true, firstPass: true });
  r = await student("POST", "/api/student/progress", { lessonId: lesson.id, sectionId: "ex1", code: "oops", passed: false });
  assert.equal(r.data.passed, true, "a later failure keeps the pass");
  r = await student("POST", "/api/student/progress", { lessonId: lesson.id, sectionId: "q1", choice: 0 });
  assert.equal(r.data.passed, true);
  assert.equal(r.data.answer, 0);

  r = await student("GET", "/api/student/lessons");
  assert.equal(r.data[0].passed, 2);
});

test("unpublished lessons are hidden from students", async () => {
  let r = await teacher("PUT", `/api/lessons/${lesson.id}`, { ...lessonInput, published: false, classIds: [classInfo.id] });
  assert.equal(r.status, 200);
  r = await student("GET", `/api/student/lessons/${lesson.id}`);
  assert.equal(r.status, 404);
  await teacher("PUT", `/api/lessons/${lesson.id}`, { ...lessonInput, classIds: [classInfo.id] });
});

test("teachers see class progress and student code", async () => {
  let r = await teacher("GET", `/api/classes/${classInfo.id}`);
  assert.equal(r.status, 200);
  assert.equal(r.data.students.length, 1);
  const sam = r.data.students[0];
  assert.equal(sam.progress[lesson.id], 2);

  r = await teacher("GET", `/api/classes/${classInfo.id}/students/${sam.id}/lessons/${lesson.id}`);
  assert.equal(r.status, 200);
  const ex = r.data.progress.find(p => p.sectionId === "ex1");
  assert.match(ex.code, /range/);
  assert.equal(ex.attempts, 3);
});

test("progress is saved to the account and merged, never lost", async () => {
  let r = await student("GET", "/api/account/progress");
  assert.deepEqual(r.data, { profile: null, lessons: null });

  // Device A saves some progress.
  r = await student("PUT", "/api/account/progress", {
    profile: { v: 1, name: "Sam K", avatar: "🦊", xp: 500, badges: { "first-steps": 100 }, games: { quiz: { best: 900, plays: 2 } }, streak: { count: 2, last: "2026-10-19" }, daily: { date: "2026-10-19", done: true }, stats: {}, owner: "ignored" },
    lessons: { loops: { e1: { passed: true, code: "for i in range(3): print(i)" } } },
  });
  assert.equal(r.status, 200);
  assert.equal(r.data.profile.owner, undefined, "the browser-only owner field isn't stored");

  // Device B, with older progress of its own, syncs: nothing from A is lost.
  r = await student("PUT", "/api/account/progress", {
    profile: { v: 1, name: "Sam K", avatar: "🐼", xp: 120, badges: { "combo-10": 200 }, games: { quiz: { best: 300, plays: 5 }, logic: { best: 50, plays: 1 } }, streak: { count: 1, last: "2026-10-20" }, daily: { date: "2026-10-20", done: false }, stats: {} },
    lessons: { loops: { e1: { passed: false, code: "oops" }, e2: { passed: true, code: "x" } } },
  });
  const p = r.data.profile;
  assert.equal(p.xp, 500);
  assert.deepEqual(Object.keys(p.badges).sort(), ["combo-10", "first-steps"]);
  assert.deepEqual(p.games.quiz, { best: 900, plays: 5 });
  assert.deepEqual(p.games.logic, { best: 50, plays: 1 });
  assert.equal(p.streak.last, "2026-10-20");
  assert.equal(p.avatar, "🐼", "the latest avatar wins");
  assert.equal(r.data.lessons.loops.e1.passed, true, "a pass is never undone");
  assert.equal(r.data.lessons.loops.e2.passed, true);

  // XP, avatar and name feed the class leaderboard.
  r = await student("GET", "/api/leaderboard");
  assert.equal(r.data.players[0].name, "Sam K");
  assert.equal(r.data.players[0].xp, 500);
  assert.equal(r.data.players[0].level, 3, "500 XP is level 3 (level 4 starts at 600)");
  assert.equal(r.data.players[0].avatar, "🐼");
  r = await teacher("GET", `/api/leaderboard?classId=${classInfo.id}`);
  assert.equal(r.data.players.length, 1);
  r = await otherTeacher("GET", `/api/leaderboard?classId=${classInfo.id}`);
  assert.equal(r.status, 404);

  // Each game's best scores, for "#2 in your class" and the per-game boards.
  r = await student("GET", "/api/class-scores?game=quiz");
  assert.equal(r.data.class.id, classInfo.id);
  assert.deepEqual(r.data.players.map(x => [x.best, x.me]), [[900, true]]);
  assert.equal((await student("GET", "/api/class-scores?game=nope")).status, 404);
  assert.equal((await client()("GET", "/api/class-scores?game=quiz")).status, 401);

  // "Reset all progress" replaces instead of merging.
  r = await student("PUT", "/api/account/progress", { profile: { v: 1, name: "Sam K", avatar: "🐼", xp: 0, badges: {}, games: {} }, lessons: {}, reset: true });
  assert.equal(r.data.profile.xp, 0);
  r = await student("GET", "/api/leaderboard");
  assert.equal(r.data.players[0].xp, 0);

  r = await student("PUT", "/api/account/progress", { profile: "nope" });
  assert.equal(r.status, 400);
  r = await client()("GET", "/api/account/progress");
  assert.equal(r.status, 401);
});

test("students change their password; teachers can reset it", async () => {
  let r = await student("POST", "/api/account/password", { current: "wrong-password", password: "newpassword1" });
  assert.equal(r.status, 401);
  r = await student("POST", "/api/account/password", { current: "password123", password: "newpassword1" });
  assert.equal(r.status, 200);
  r = await client()("POST", "/api/account/login", { login: "sam_k", password: "newpassword1" });
  assert.equal(r.status, 200);

  r = await teacher("GET", `/api/classes/${classInfo.id}`);
  const sam = r.data.students.find(s => s.username === "sam_k");
  r = await otherTeacher("POST", `/api/classes/${classInfo.id}/students/${sam.id}/password`, { password: "teacherset1" });
  assert.equal(r.status, 404, "only their own class");
  r = await teacher("POST", `/api/classes/${classInfo.id}/students/${sam.id}/password`, { password: "short" });
  assert.equal(r.status, 400);
  r = await teacher("POST", `/api/classes/${classInfo.id}/students/${sam.id}/password`, { password: "teacherset1" });
  assert.equal(r.status, 200);
  r = await student("GET", "/api/me");
  assert.equal(r.data.role, null, "resetting signs them out everywhere");
  r = await student("POST", "/api/account/login", { login: "sam_k", password: "teacherset1" });
  assert.equal(r.status, 200);
});

test("removing a student or deleting a class keeps their account", async () => {
  let r = await teacher("GET", `/api/classes/${classInfo.id}`);
  const sam = r.data.students.find(s => s.username === "sam_k");
  r = await teacher("DELETE", `/api/classes/${classInfo.id}/students/${sam.id}`);
  assert.equal(r.status, 200);
  r = await student("GET", "/api/me");
  assert.equal(r.data.role, "student");
  assert.deepEqual(r.data.classes, []);
  r = await student("GET", `/api/student/lessons/${lesson.id}`);
  assert.equal(r.status, 404, "no longer sees the class's lessons");

  await student("POST", "/api/student/join", { code: classInfo.code });
  r = await teacher("DELETE", `/api/classes/${classInfo.id}`);
  assert.equal(r.status, 200);
  r = await student("GET", "/api/me");
  assert.equal(r.data.role, "student", "still signed in");
  assert.deepEqual(r.data.classes, []);
  r = await teacher("GET", `/api/lessons/${lesson.id}`);
  assert.deepEqual(r.data.classIds, []);
});

test("cross-site writes and non-JSON bodies are rejected", async () => {
  let res = await fetch(base + "/api/classes", { method: "POST", headers: { Origin: "https://evil.example", "Content-Type": "application/json" }, body: "{}" });
  assert.equal(res.status, 403);
  res = await fetch(base + "/api/teacher/login", { method: "POST", headers: { "Content-Type": "text/plain" }, body: "email=a" });
  assert.equal(res.status, 415);
});

test("data is stored in the database, with passwords hashed", async () => {
  const teachers = await db.query("SELECT * FROM teachers");
  assert.equal(teachers.length, 2);
  const students = await db.query("SELECT * FROM students");
  assert.ok(students.length > 0);
  assert.ok([...teachers, ...students].every(r => r.password_hash.startsWith("scrypt$")));
  const dump = JSON.stringify([teachers, students, await db.query("SELECT * FROM sessions")]);
  assert.ok(!dump.includes("password123"));
});
