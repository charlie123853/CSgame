// Tests of student email sign-up (confirmed from a link sent with Resend) and password resets by email.
"use strict";

const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { skip, useTestDatabase } = require("./helpers/database");
const { signUp, linkToken, outbox } = require("./helpers/email");
const mail = require("../lib/mailer");
const emails = require("../lib/account-email");

// --- Without a database ----------------------------------------------------------------------
const realFetch = global.fetch;

// Swaps global fetch for one that records requests to Resend's API and answers like it.
async function withResend(reply, fn) {
  const requests = [];
  process.env.RESEND_API_KEY = "re_test_123";
  process.env.EMAIL_FROM = "CSGame <noreply@school.test>";
  global.fetch = async (url, options) => {
    if (!String(url).startsWith("https://api.resend.com/")) return realFetch(url, options);
    requests.push({ url: String(url), method: options.method, headers: new Headers(options.headers), body: JSON.parse(options.body) });
    const { status = 200, body } = reply;
    return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
  };
  const realError = console.error;
  console.error = () => {};
  try {
    await fn(requests);
  } finally {
    global.fetch = realFetch;
    console.error = realError;
    delete process.env.RESEND_API_KEY;
    delete process.env.EMAIL_FROM;
  }
}

test("emails are sent with Resend's API when RESEND_API_KEY is set", async () => {
  await withResend({ body: { id: "email_123" } }, async requests => {
    const result = await mail.send({ to: "sam@example.com", ...emails.verifyEmail({ name: "Sam", link: "https://csgame.test/verify-email?token=abc" }) });
    assert.deepEqual(result, { id: "email_123" });
    assert.equal(requests.length, 1);
    const [req] = requests;
    assert.equal(req.url, "https://api.resend.com/emails");
    assert.equal(req.method, "POST");
    assert.equal(req.headers.get("authorization"), "Bearer re_test_123");
    assert.equal(req.body.from, "CSGame <noreply@school.test>");
    assert.deepEqual(req.body.to, ["sam@example.com"]);
    assert.equal(req.body.subject, "Confirm your email for CSGame");
    assert.match(req.body.html, /href="https:\/\/csgame\.test\/verify-email\?token=abc"/);
    assert.match(req.body.text, /https:\/\/csgame\.test\/verify-email\?token=abc/);
  });
});

test("Resend's errors become a message for the student and a fix for the site's owner", async () => {
  const cases = [
    [{ status: 403, body: { statusCode: 403, name: "validation_error", message: "You can only send testing emails to your own email address (owner@example.com). To send emails to other recipients, please verify a domain at resend.com/domains, and change the `from` address to an email using this domain." } },
      /couldn't send the email/, /verify a domain at resend\.com\/domains and set EMAIL_FROM/],
    [{ status: 401, body: { statusCode: 401, name: "invalid_api_Key", message: "API key is invalid" } }, /couldn't send/, /RESEND_API_KEY/],
    [{ status: 403, body: { statusCode: 403, name: "validation_error", message: "The school.test domain is not verified. Please, add and verify your domain on https://resend.com/domains" } }, /couldn't send/, /isn't verified/],
    [{ status: 422, body: { statusCode: 422, name: "validation_error", message: "Invalid `to` field. The email address needs to follow the `email@example.com` or `Name <email@example.com>` format." } }, /doesn't look right/, /Invalid `to` field/],
    [{ status: 429, body: { statusCode: 429, name: "rate_limit_exceeded", message: "Too many requests" } }, /couldn't send/, /limit/],
  ];
  for (const [reply, studentMessage, ownerDetail] of cases) {
    await withResend(reply, async () => {
      await assert.rejects(mail.send({ to: "sam@example.com", subject: "Hi", html: "<p>Hi</p>", text: "Hi" }), err => {
        assert.ok(err instanceof mail.MailError);
        assert.match(err.message, studentMessage);
        assert.match(err.detail, ownerDetail);
        return true;
      });
    });
  }
});

test("if Resend can't be reached, or answers with something odd, the email fails cleanly", async () => {
  const message = { to: "sam@example.com", subject: "Hi", html: "<p>Hi</p>", text: "Hi" };
  await withResend({ body: {} }, async () => {
    global.fetch = async () => { throw new TypeError("fetch failed"); };
    await assert.rejects(mail.send(message), err => err instanceof mail.MailError && /try again/.test(err.message) && /Couldn't reach Resend/.test(err.detail));
    global.fetch = async () => new Response("<html>Bad gateway</html>", { status: 502, statusText: "Bad Gateway" });
    await assert.rejects(mail.send(message), err => err instanceof mail.MailError && /Bad gateway/.test(err.detail));
  });
});

test("without RESEND_API_KEY, emails are kept and logged instead of sent", async () => {
  const before = outbox.length;
  const result = await mail.send({ to: "kai@example.com", subject: "Test", html: "<p>x</p>", text: "x" });
  assert.deepEqual(result, { id: null, logged: true });
  assert.equal(outbox.length, before + 1);
  assert.equal(outbox.at(-1).to, "kai@example.com");
  assert.match(mail.describe(), /RESEND_API_KEY isn't set/);
});

test("email addresses are checked and tidied", async () => {
  assert.equal(emails.cleanEmail("  Sam.K@Example.COM "), "sam.k@example.com");
  for (const bad of ["", "sam", "sam@", "@example.com", "sam@example", "sam k@example.com", "sam@exa_mple.com", `${"a".repeat(250)}@example.com`]) {
    assert.throws(() => emails.cleanEmail(bad), { status: 400 }, bad);
  }
  assert.equal(emails.maskEmail("sam@example.com"), "s••@example.com");
  assert.equal(emails.maskEmail("a@example.com"), "a••@example.com");
});

test("a domain must be able to receive email", async () => {
  delete process.env.EMAIL_DNS_CHECK;
  const fail = code => () => Promise.reject(Object.assign(new Error(code), { code }));
  const ok = value => () => Promise.resolve(value);
  try {
    emails.setResolver({ resolveMx: ok([{ exchange: "mx.example.com", priority: 10 }]), resolve4: fail("ENODATA") });
    assert.equal(await emails.domainAcceptsMail("sam@example.com"), true);
    emails.setResolver({ resolveMx: fail("ENOTFOUND"), resolve4: fail("ENOTFOUND") });
    assert.equal(await emails.domainAcceptsMail("sam@gmial.con"), false, "no such domain");
    emails.setResolver({ resolveMx: ok([{ exchange: ".", priority: 0 }]), resolve4: ok(["1.2.3.4"]) });
    assert.equal(await emails.domainAcceptsMail("sam@nomail.test"), false, "a null MX takes no email");
    emails.setResolver({ resolveMx: fail("ENODATA"), resolve4: ok(["1.2.3.4"]) });
    assert.equal(await emails.domainAcceptsMail("sam@small.test"), true, "an address record will do");
    emails.setResolver({ resolveMx: fail("ENODATA"), resolve4: fail("ENODATA") });
    assert.equal(await emails.domainAcceptsMail("sam@empty.test"), false);
    emails.setResolver({ resolveMx: fail("ESERVFAIL"), resolve4: fail("ESERVFAIL") });
    assert.equal(await emails.domainAcceptsMail("sam@flaky.test"), true, "DNS trouble isn't the student's fault");
  } finally {
    emails.setResolver(null);
    process.env.EMAIL_DNS_CHECK = "off";
  }
});

// --- With a database -------------------------------------------------------------------------
if (skip) {
  test("email sign-up tests", { skip }, () => {});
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
    const res = await realFetch(base + url, {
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
const sam = { name: "Sam", username: "sam", email: "Sam@Example.com", password: "password123" };

test("students need an email address to sign up, and confirm it before they can log in", async () => {
  const browser = client();
  let r = await browser("POST", "/api/account/register", { ...sam, email: undefined });
  assert.equal(r.status, 400);
  assert.match(r.data.error, /email/);
  r = await browser("POST", "/api/account/register", { ...sam, email: "sam@example" });
  assert.equal(r.status, 400);

  const sent = outbox.length;
  r = await browser("POST", "/api/account/register", sam);
  assert.equal(r.status, 200);
  assert.deepEqual(r.data, { pending: true, email: "s••@example.com", username: "sam" });
  assert.equal(outbox.length, sent + 1, "one email sent");
  const message = outbox.at(-1);
  assert.equal(message.to, "sam@example.com");
  assert.equal(message.subject, "Confirm your email for CSGame");
  assert.match(message.html, /Hi Sam, confirm your email/);
  assert.match(message.text, new RegExp(`${base}/verify-email\\?token=[\\w-]{43}`));
  assert.equal((await browser("GET", "/api/me")).data.role, null, "not signed in yet");

  // The address and username are taken now.
  r = await client()("POST", "/api/account/register", { ...sam, username: "sam2", email: "SAM@example.com" });
  assert.equal(r.status, 409);
  assert.match(r.data.error, /already uses that email/);
  r = await client()("POST", "/api/account/register", { ...sam, email: "other@example.com" });
  assert.equal(r.status, 409);

  // Logging in before confirming says so, by username or by email.
  for (const login of ["sam", "sam@example.com"]) {
    r = await client()("POST", "/api/account/login", { login, password: "password123" });
    assert.equal(r.status, 403, login);
    assert.equal(r.data.code, "unverified");
    assert.equal(r.data.email, "s••@example.com");
    assert.match(r.data.error, /Confirm your email first/);
  }
  r = await client()("POST", "/api/account/login", { login: "sam", password: "wrong-password" });
  assert.equal(r.status, 401, "a wrong password doesn't reveal anything");

  // The link opens a page with a button; opening it alone doesn't confirm anything.
  const token = linkToken("sam@example.com");
  const phone = client();
  r = await phone("GET", `/verify-email?token=${token}`);
  assert.equal(r.status, 200);
  assert.match(r.data, /Confirm your email/);
  assert.match(r.data, /s••@example\.com/);
  assert.match(r.data, new RegExp(`id="verify-form"[^>]*data-token="${token}"`));
  r = await client()("POST", "/api/account/login", { login: "sam", password: "password123" });
  assert.equal(r.status, 403, "still unconfirmed");

  r = await phone("POST", "/api/account/verify-email", { token });
  assert.equal(r.status, 200);
  assert.equal(r.data.role, "student");
  assert.equal(r.data.user.username, "sam");
  assert.equal((await phone("GET", "/api/me")).data.user.username, "sam", "the link signs them in");

  // The link only works once.
  r = await client()("POST", "/api/account/verify-email", { token });
  assert.deepEqual(r.data, { already: true });
  r = await client()("GET", `/verify-email?token=${token}`);
  assert.match(r.data, /Your email is confirmed/);
  r = await client()("GET", "/verify-email?token=not-a-real-token-at-all-000000");
  assert.match(r.data, /This link doesn't work any more/);
  r = await client()("POST", "/api/account/verify-email", { token: "not-a-real-token-at-all-000000" });
  assert.equal(r.status, 400);

  // Now they can log in with their username or email, and their profile shows the address.
  for (const login of ["sam", "SAM@example.com"]) {
    const laptop = client();
    r = await laptop("POST", "/api/account/login", { login, password: "password123" });
    assert.equal(r.status, 200, login);
    assert.equal(r.data.role, "student");
    if (login === "sam") assert.match((await laptop("GET", "/profile")).data, /@sam<\/b> · sam@example\.com/);
  }
});

test("a student can get a new link, or fix a mistyped address, before confirming", async () => {
  const browser = client();
  let r = await browser("POST", "/api/account/register", { name: "Kai", username: "kai", email: "kai@exmaple.com", password: "password123" });
  assert.equal(r.status, 200);
  const first = linkToken("kai@exmaple.com");

  r = await browser("POST", "/api/account/resend-verification", { login: "kai", password: "wrong-password" });
  assert.equal(r.status, 401);
  r = await browser("POST", "/api/account/resend-verification", { login: "kai", password: "password123" });
  assert.deepEqual(r.data, { ok: true, email: "k••@exmaple.com" });
  const second = linkToken("kai@exmaple.com");
  assert.notEqual(first, second);
  r = await client()("POST", "/api/account/verify-email", { token: first });
  assert.equal(r.status, 400, "only the newest link works");

  // The address can't be one somebody else uses.
  r = await browser("POST", "/api/account/resend-verification", { login: "kai", password: "password123", email: "sam@example.com" });
  assert.equal(r.status, 409);
  r = await browser("POST", "/api/account/resend-verification", { login: "kai", password: "password123", email: "kai@example.com" });
  assert.deepEqual(r.data, { ok: true, email: "k••@example.com" });
  r = await client()("POST", "/api/account/verify-email", { token: second });
  assert.equal(r.status, 400, "a link to the old address stops working");
  r = await browser("POST", "/api/account/verify-email", { token: linkToken("kai@example.com") });
  assert.equal(r.data.role, "student");

  // Once confirmed, the address can't be changed this way.
  r = await client()("POST", "/api/account/resend-verification", { login: "kai", password: "password123", email: "kai2@example.com" });
  assert.deepEqual(r.data, { ok: true, verified: true });
  assert.equal((await db.one("SELECT email FROM students WHERE username = 'kai'")).email, "kai@example.com");
});

test("sign-ups nobody confirms within a week give their username and email back", async () => {
  let r = await client()("POST", "/api/account/register", { name: "Lou", username: "lou", email: "lou@example.com", password: "password123" });
  assert.equal(r.status, 200);
  await db.query("UPDATE students SET created_at = ? WHERE username = 'lou'", [Date.now() - 8 * 24 * 60 * 60 * 1000]);
  r = await signUp(client(), { name: "Lou B", username: "lou", email: "lou@example.com", password: "password123" });
  assert.equal(r.status, 200);
  assert.equal(r.data.user.name, "Lou B");
});

test("if the email can't be sent, no account is left behind", async () => {
  await withResend({ status: 403, body: { statusCode: 403, name: "validation_error", message: "You can only send testing emails to your own email address (owner@example.com)." } }, async () => {
    const r = await client()("POST", "/api/account/register", { name: "Ola", username: "ola", email: "ola@example.com", password: "password123" });
    assert.equal(r.status, 502);
    assert.match(r.data.error, /couldn't send the email/);
  });
  assert.equal(await db.one("SELECT 1 FROM students WHERE username = 'ola'"), null);
  assert.equal((await signUp(client(), { name: "Ola", username: "ola", email: "ola@example.com", password: "password123" })).status, 200, "they can try again");
});

test("forgotten passwords are reset by email, for students and teachers", async () => {
  const teacher = client();
  await teacher("POST", "/api/teacher/register", { name: "Ms Ada", email: "ada@school.test", password: "password123" });
  // Teachers' and students' addresses can't overlap.
  let r = await client()("POST", "/api/account/register", { name: "Ada", username: "ada", email: "ada@school.test", password: "password123" });
  assert.equal(r.status, 409);
  r = await client()("POST", "/api/teacher/register", { name: "Sam", email: "sam@example.com", password: "password123" });
  assert.equal(r.status, 409);

  // The reply never says whether an account exists.
  const sent = outbox.length;
  r = await client()("POST", "/api/account/forgot-password", { email: "nobody@example.com" });
  assert.deepEqual(r.data, { ok: true });
  assert.equal(outbox.length, sent, "nothing sent to an unknown address");
  r = await client()("POST", "/api/account/forgot-password", { email: "nope" });
  assert.equal(r.status, 400);

  // An unconfirmed address gets no reset link.
  await client()("POST", "/api/account/register", { name: "Mo", username: "mo", email: "mo@example.com", password: "password123" });
  const before = outbox.length;
  r = await client()("POST", "/api/account/forgot-password", { email: "mo@example.com" });
  assert.deepEqual(r.data, { ok: true });
  assert.equal(outbox.length, before);

  // A student: Sam, signed in on a laptop, forgets their password.
  const laptop = client();
  await laptop("POST", "/api/account/login", { login: "sam", password: "password123" });
  r = await client()("POST", "/api/account/forgot-password", { email: "SAM@example.com" });
  assert.deepEqual(r.data, { ok: true });
  assert.equal(outbox.at(-1).subject, "Reset your CSGame password");
  const token = linkToken("sam@example.com", "reset-password");
  assert.ok(token);
  r = await client()("GET", `/reset-password?token=${token}`);
  assert.match(r.data, /Choose a new password/);
  assert.match(r.data, /value="sam@example\.com" autocomplete="username"/);

  const phone = client();
  r = await phone("POST", "/api/account/reset-password", { token, password: "short" });
  assert.equal(r.status, 400);
  r = await phone("POST", "/api/account/reset-password", { token, password: "new-password-1" });
  assert.deepEqual(r.data, { role: "student" });
  assert.equal((await phone("GET", "/api/me")).data.user.username, "sam", "signed in with the new password");
  assert.equal((await laptop("GET", "/api/me")).data.role, null, "signed out everywhere else");
  r = await client()("POST", "/api/account/reset-password", { token, password: "new-password-2" });
  assert.equal(r.status, 400, "the link only works once");
  assert.match((await client()("GET", `/reset-password?token=${token}`)).data, /This link doesn't work any more/);
  assert.equal((await client()("POST", "/api/account/login", { login: "sam", password: "password123" })).status, 401);
  assert.equal((await client()("POST", "/api/account/login", { login: "sam", password: "new-password-1" })).status, 200);

  // A teacher.
  await client()("POST", "/api/account/forgot-password", { email: "ada@school.test" });
  r = await client()("POST", "/api/account/reset-password", { token: linkToken("ada@school.test", "reset-password"), password: "teacher-pass-2" });
  assert.deepEqual(r.data, { role: "teacher" });
  r = await client()("POST", "/api/account/login", { login: "ada@school.test", password: "teacher-pass-2" });
  assert.equal(r.data.role, "teacher");
});

test("students a teacher makes, and accounts from before emails, still log in", async () => {
  await db.query("INSERT INTO students (id, username, name, password_hash, xp, level, avatar, created_at, last_seen) VALUES ('old1', 'oldie', 'Old', ?, 0, 1, '🙂', 0, 0)",
    [(await db.one("SELECT password_hash FROM students WHERE username = 'kai'")).password_hash]);
  const r = await client()("POST", "/api/account/login", { login: "oldie", password: "password123" });
  assert.equal(r.status, 200);
  assert.equal(r.data.role, "student");
});

test("the email pages render", async () => {
  for (const url of ["/forgot-password", "/reset-password", "/verify-email"]) {
    const r = await client()("GET", url);
    assert.equal(r.status, 200, url);
    assert.match(r.data, /<aside class="sidebar"/, url);
  }
  const signup = (await client()("GET", "/signup")).data;
  assert.match(signup, /name="email" type="email" required/);
  assert.match(signup, /id="signup-sent"/);
  const login = (await client()("GET", "/login")).data;
  assert.match(login, /Username or email/);
  assert.match(login, /href="\/forgot-password"/);
});
