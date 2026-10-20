// The one-off import of data/db.json (from before CSGame used MySQL) into a throwaway database.
"use strict";

const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { skip, useTestDatabase } = require("./helpers/database");

if (skip) {
  test("import tests", { skip }, () => {});
  return;
}

const hash = secret => {
  const salt = crypto.randomBytes(16);
  return `scrypt$${salt.toString("hex")}$${crypto.scryptSync(secret, salt, 64).toString("hex")}`;
};
const sha256 = s => crypto.createHash("sha256").update(s).digest("hex");

// Everything an old db.json could hold: PIN students (two with the same name), an account, a class whose
// teacher is gone, progress for a deleted lesson, a live session and the generated teacher code.
const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "csgame-import-"));
process.env.DATA_DIR = dataDir;
delete process.env.TEACHER_SIGNUP_CODE;
fs.writeFileSync(path.join(dataDir, "db.json"), JSON.stringify({
  settings: { teacherCode: "KEEP-M3E2" },
  teachers: [{ id: "t1", name: "Ms Old", email: "old@school.test", passwordHash: hash("oldpassword"), createdAt: 1 }],
  classes: [
    { id: "c1", teacherId: "t1", name: "Old class", code: "OLDOLD", createdAt: 1 },
    { id: "c2", teacherId: "nobody", name: "Orphan", code: "ORPHAN", createdAt: 1 },
  ],
  students: [
    { id: "s1", classId: "c1", name: "Jo Bloggs", pinHash: hash("2468"), xp: 40, level: 1, avatar: "🙂", createdAt: 1 },
    { id: "s2", classId: "c1", name: "Jo Bloggs", pinHash: hash("1357"), xp: 5, level: 1, avatar: "🙂", createdAt: 2 },
    { id: "s3", username: "ava", name: "Ava", passwordHash: hash("avapassword"), classIds: ["c1", "c2"], xp: 100, level: 2, avatar: "🦊",
      profile: { v: 1, name: "Ava", xp: 100, badges: { first: 5 }, games: {} }, lessons: { loops: { e1: { passed: true } } }, createdAt: 3 },
  ],
  lessons: [{
    id: "l1", teacherId: "t1", title: "Old lesson", summary: "", spec: "2.2", published: true, classIds: ["c1", "c2"], createdAt: 1, updatedAt: 2,
    sections: [{ id: "e1", type: "exercise", title: "Print", prompt: "Print 1", starter: "", solution: "print(1)", hint: "", tests: [{ input: "", expected: "1" }] }],
  }],
  progress: [
    { studentId: "s1", lessonId: "l1", sectionId: "e1", passed: true, attempts: 2, code: "print(1)", updatedAt: 3, passedAt: 3 },
    { studentId: "s1", lessonId: "deleted", sectionId: "e1", passed: true, attempts: 1, updatedAt: 3 },
  ],
  sessions: [
    { tokenHash: sha256("old-token"), role: "teacher", userId: "t1", expires: Date.now() + 86_400_000 },
    { tokenHash: sha256("expired"), role: "teacher", userId: "t1", expires: 1 },
  ],
}));

const { server } = require("../server.js");
const db = require("../lib/db");
const { teacherCode } = require("../lib/teacher-code.js");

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
  fs.rmSync(dataDir, { recursive: true, force: true });
});

async function call(method, url, body, cookie = "") {
  const res = await fetch(base + url, {
    method, redirect: "manual",
    headers: { ...(body ? { "Content-Type": "application/json" } : {}), ...(cookie ? { Cookie: cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const type = res.headers.get("content-type") || "";
  return { status: res.status, cookie: (res.headers.get("set-cookie") || "").split(";")[0], body: type.includes("json") ? await res.json() : await res.text() };
}

async function login(name, password) {
  const r = await call("POST", "/api/account/login", { login: name, password });
  assert.equal(r.status, 200, `${name} can log in`);
  return r.cookie;
}

test("PIN students log in with a username from their name and their PIN", async () => {
  let me = (await call("GET", "/api/me", null, await login("jobloggs", "2468"))).body;
  assert.equal(me.user.xp, 40);
  assert.deepEqual(me.classes, [{ id: "c1", name: "Old class" }]);
  me = (await call("GET", "/api/me", null, await login("jobloggs2", "1357"))).body;
  assert.equal(me.user.name, "Jo Bloggs", "the second Jo gets a numbered username");
});

test("accounts keep their password, classes and saved progress", async () => {
  const ava = await login("ava", "avapassword");
  const me = (await call("GET", "/api/me", null, ava)).body;
  assert.deepEqual(me.classes, [{ id: "c1", name: "Old class" }], "the class whose teacher is gone was skipped");
  const progress = (await call("GET", "/api/account/progress", null, ava)).body;
  assert.equal(progress.profile.xp, 100);
  assert.equal(progress.lessons.loops.e1.passed, true);
});

test("teachers, lessons, progress, live sessions and the teacher code come across", async () => {
  const cookie = `sid=old-token`;
  assert.equal((await call("GET", "/api/me", null, cookie)).body.role, "teacher", "still logged in");
  assert.equal((await call("GET", "/api/me", null, "sid=expired")).body.role, null);
  const detail = (await call("GET", "/api/classes/c1", null, cookie)).body;
  assert.equal(detail.students.length, 3);
  assert.equal(detail.students.find(s => s.id === "s1").progress.l1, 1);
  assert.deepEqual((await call("GET", "/api/lessons/l1", null, cookie)).body.classIds, ["c1"]);
  assert.equal(teacherCode(), "KEEP-M3E2");
  await login("old@school.test", "oldpassword");
});

test("the import only happens once", async () => {
  await db.close();
  await db.connect();
  assert.equal((await db.query("SELECT id FROM students")).length, 3);
  assert.match((await db.one("SELECT value FROM settings WHERE name = 'importedJson'")).value, /db\.json/);
  assert.ok(fs.existsSync(path.join(dataDir, "db.json")), "the file is kept as a backup");
});
