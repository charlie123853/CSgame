// End-to-end tests of the HTTP API against a server on a random port with a temp database.
"use strict";

const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "csgame-test-"));
process.env.DATA_DIR = dataDir;
process.env.TEACHER_SIGNUP_CODE = "letmein";
const { server } = require("../server.js");

let base;
before(async () => {
  await new Promise(resolve => server.listen(0, resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => {
  server.close();
  fs.rmSync(dataDir, { recursive: true, force: true });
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

test("teacher registration requires the sign-up code and a valid password", async () => {
  let r = await teacher("POST", "/api/teacher/register", { name: "Ms Ada", email: "ada@school.test", password: "password123" });
  assert.equal(r.status, 403);
  r = await teacher("POST", "/api/teacher/register", { name: "Ms Ada", email: "ada@school.test", password: "short", signupCode: "letmein" });
  assert.equal(r.status, 400);
  r = await teacher("POST", "/api/teacher/register", { name: "Ms Ada", email: "Ada@School.test", password: "password123", signupCode: "letmein" });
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

test("students join with a class code and PIN", async () => {
  let r = await student("POST", "/api/student/join", { code: "NOPE00", name: "Sam", pin: "1234" });
  assert.equal(r.status, 404);
  r = await student("POST", "/api/student/join", { code: classInfo.code.toLowerCase(), name: "Sam", pin: "12" });
  assert.equal(r.status, 400);
  r = await student("POST", "/api/student/join", { code: classInfo.code.toLowerCase(), name: " Sam ", pin: "1234" });
  assert.equal(r.status, 200);
  assert.equal(r.data.user.name, "Sam");
  assert.equal(r.data.class.name, "11X/Cs1");

  const impostor = client();
  r = await impostor("POST", "/api/student/join", { code: classInfo.code, name: "sam", pin: "9999" });
  assert.equal(r.status, 401);
  r = await impostor("POST", "/api/student/join", { code: classInfo.code, name: "SAM", pin: "1234" });
  assert.equal(r.status, 200, "same name and PIN logs back in");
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

test("XP syncs to the class leaderboard", async () => {
  let r = await student("POST", "/api/student/profile", { xp: 1234.4, level: 4, avatar: "🦊" });
  assert.equal(r.data.xp, 1234);
  r = await student("GET", "/api/leaderboard");
  assert.equal(r.data.players[0].name, "Sam");
  assert.equal(r.data.players[0].avatar, "🦊");
  r = await teacher("GET", `/api/leaderboard?classId=${classInfo.id}`);
  assert.equal(r.data.players.length, 1);
  r = await otherTeacher("GET", `/api/leaderboard?classId=${classInfo.id}`);
  assert.equal(r.status, 404);
});

test("resetting a PIN signs the student out; deleting a class removes its students", async () => {
  let r = await teacher("GET", `/api/classes/${classInfo.id}`);
  const samId = r.data.students[0].id;
  r = await teacher("POST", `/api/classes/${classInfo.id}/students/${samId}/pin`, { pin: "4321" });
  assert.equal(r.status, 200);
  r = await student("GET", "/api/me");
  assert.equal(r.data.role, null);
  r = await student("POST", "/api/student/join", { code: classInfo.code, name: "Sam", pin: "4321" });
  assert.equal(r.status, 200);

  r = await teacher("DELETE", `/api/classes/${classInfo.id}`);
  assert.equal(r.status, 200);
  r = await student("GET", "/api/me");
  assert.equal(r.data.role, null);
  r = await teacher("GET", `/api/lessons/${lesson.id}`);
  assert.deepEqual(r.data.classIds, []);
});

test("cross-site writes and non-JSON bodies are rejected", async () => {
  let res = await fetch(base + "/api/classes", { method: "POST", headers: { Origin: "https://evil.example", "Content-Type": "application/json" }, body: "{}" });
  assert.equal(res.status, 403);
  res = await fetch(base + "/api/teacher/login", { method: "POST", headers: { "Content-Type": "text/plain" }, body: "email=a" });
  assert.equal(res.status, 415);
});

test("data is persisted to disk", async () => {
  await new Promise(r => setTimeout(r, 100));
  const saved = JSON.parse(fs.readFileSync(path.join(dataDir, "db.json"), "utf8"));
  assert.equal(saved.teachers.length, 2);
  assert.ok(saved.teachers.every(t => t.passwordHash.startsWith("scrypt$")));
  assert.ok(!JSON.stringify(saved).includes("password123"));
});
