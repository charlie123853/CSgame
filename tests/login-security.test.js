// SQL injection can't get through the login forms: every query takes what people type through a ?
// placeholder, the username or email must look like one before any query runs, and the database
// driver never turns a value into SQL. Real logins, including ones with quotes in them, still work.
"use strict";

const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { skip, useTestDatabase } = require("./helpers/database");
const { signUp } = require("./helpers/email");

if (skip) {
  test("login security tests", { skip }, () => {});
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
    return { status: res.status, data: await res.json() };
  };
}

// A password full of the characters SQL injection uses: passwords are never stripped or changed.
const QUOTEY = `pa'ss" OR 1=1;-- x`;
const INJECTIONS = [`' OR '1'='1`, `admin'--`, `sam_k' #`, `sam_k'; DROP TABLE students;--`, `" OR ""="`, `x' OR 1=1 -- @example.com`, `sam_k' OR 'a'='a`];

test("set up a teacher and a student", async () => {
  let r = await client()("POST", "/api/teacher/register", { name: "Ada", email: "ada@school.test", password: "password123", signupCode: "letmein" });
  assert.equal(r.status, 200);
  r = await signUp(client(), { name: "Sam", username: "sam_k", password: QUOTEY });
  assert.equal(r.status, 200);
  r = await signUp(client(), { name: "Niamh", username: "niamh_ob", email: "niamh.o'brien@example.com", password: "password123" });
  assert.equal(r.status, 200, "an apostrophe is allowed in an email address");
});

test("injection in the username or email box is turned away before any query runs", async () => {
  for (const login of INJECTIONS) {
    const browser = client();
    const r = await browser("POST", "/api/account/login", { login, password: QUOTEY });
    assert.equal(r.status, 400, login);
    assert.match(r.data.error, /isn't a username or an email address/, login);
    assert.equal((await browser("GET", "/api/me")).data.role, null, `${login} signs nobody in`);
  }
  for (const login of [{ username: "sam_k" }, ["sam_k"], 1, true]) {
    const r = await client()("POST", "/api/account/login", { login, password: QUOTEY });
    assert.equal(r.status, 400, JSON.stringify(login));
  }
  const r = await client()("POST", "/api/account/resend-verification", { login: `' OR '1'='1`, password: "x" });
  assert.equal(r.status, 400, "the resend form too");
});

test("teacher login only takes an email address", async () => {
  for (const email of [`ada@school.test' --`, `' OR 1=1 --`, `ada@school.test' OR '1'='1`]) {
    const r = await client()("POST", "/api/teacher/login", { email, password: "password123" });
    assert.equal(r.status, 400, email);
  }
  const r = await client()("POST", "/api/teacher/login", { email: { email: "ada@school.test" }, password: "password123" });
  assert.equal(r.status, 400);
});

test("injection in the password box just fails, and a password must be text", async () => {
  let r = await client()("POST", "/api/account/login", { login: "sam_k", password: `' OR '1'='1` });
  assert.equal(r.status, 401);
  r = await client()("POST", "/api/account/login", { login: "sam_k", password: { password_hash: 1 } });
  assert.equal(r.status, 400);
  r = await client()("POST", "/api/account/login", { login: "sam_k", password: "x".repeat(201) });
  assert.equal(r.status, 400, "absurdly long passwords are refused before hashing");
});

test("real logins still work, quotes and all, and nothing was dropped", async () => {
  let r = await client()("POST", "/api/account/login", { login: "Sam_K", password: QUOTEY });
  assert.equal(r.status, 200);
  assert.equal(r.data.user.username, "sam_k");
  r = await client()("POST", "/api/account/login", { login: "niamh.o'brien@example.com", password: "password123" });
  assert.equal(r.status, 200);
  assert.equal(r.data.user.username, "niamh_ob");
  r = await client()("POST", "/api/teacher/login", { email: "ADA@school.test", password: "password123" });
  assert.equal(r.status, 200);
  r = await client()("POST", "/api/account/login", { login: "ada@school.test", password: "password123" });
  assert.equal(r.data.role, "teacher");
  assert.equal((await db.one("SELECT COUNT(*) AS n FROM students")).n, 2);
});

test("the database driver never turns a value into SQL", async () => {
  const row = await db.one("SELECT ? AS v", [{ username: "sam_k" }]);
  assert.equal(row.v, "[object Object]", "an object is sent as text, not expanded into column = value");
  await assert.rejects(db.query("SELECT 1; SELECT 2"), "one statement per query");
});

test("behind a proxy, login limits count per visitor, not one count for everybody", async () => {
  // nginx on the same server passes each visitor's address on in X-Forwarded-For.
  const from = ip => async login => (await fetch(base + "/api/account/login", {
    method: "POST", headers: { "Content-Type": "application/json", "X-Forwarded-For": ip },
    body: JSON.stringify({ login, password: "wrong-password" }),
  })).status;
  const busy = from("203.0.113.7"), other = from("198.51.100.9");
  let last;
  for (let i = 0; i < 31; i++) last = await busy(`nobody_${i}`);
  assert.equal(last, 429, "the 31st try in a row from one address is turned away");
  assert.equal(await other("nobody_else"), 401, "someone else behind the same proxy can still try");
});
