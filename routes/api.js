// JSON API for teachers and students. Mounted at /api.
"use strict";

const crypto = require("node:crypto");
const express = require("express");
const db = require("../lib/db");
const { HttpError, hashSecret, verifySecret, rateLimit, str, text } = require("../lib/security");
const { startSession, endSession, endStudentSessions, requireTeacher, requireStudent, classesOf } = require("../lib/sessions");
const { TEACHER_COLUMNS, STUDENT_COLUMNS, teacherRow, studentRow, classRow, progressRow } = require("../lib/rows");
const m = require("../lib/model");
const { LESSON_TEMPLATES } = require("../public/js/lesson-templates.js");
const { AVATARS, GAMES } = require("../public/js/catalog.js");
const { mergeProfiles, mergeLessons } = require("../public/js/progress-merge.js");
const { isTeacherCode } = require("../lib/teacher-code");
const hw = require("../lib/homework");
const mail = require("../lib/mailer");
const emails = require("../lib/account-email");
const announcements = require("../lib/broadcast");
const status = require("../lib/status");
const bit = require("../lib/bit");
const router = express.Router();
// The visitor's address for rate limits: req.ip follows X-Forwarded-For from a trusted proxy (app.js).
const clientIp = req => req.ip || req.socket.remoteAddress || "unknown";

// Browsers send Origin on cross-site writes; refuse them. JSON is the only accepted body.
router.use((req, res, next) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    const origin = req.get("origin");
    if (origin) {
      let host;
      try { host = new URL(origin).host; } catch { host = null; }
      if (host !== req.get("host")) return next(new HttpError(403, "Cross-site request blocked."));
    }
    const hasBody = Number(req.get("content-length") || 0) > 0 || req.get("transfer-encoding");
    if (hasBody && !req.is("application/json")) return next(new HttpError(415, "Send JSON."));
  }
  next();
});
router.use(express.json({ limit: "1mb" }));
router.use((req, res, next) => {
  if (req.body === undefined || req.body === null) req.body = {};
  if (typeof req.body !== "object" || Array.isArray(req.body)) return next(new HttpError(400, "Invalid request body."));
  res.set("Cache-Control", "no-store");
  next();
});

// Wraps async handlers so thrown errors reach the error handler, and sends the result as JSON.
const handle = fn => (req, res, next) => Promise.resolve(fn(req, res)).then(data => res.json(data)).catch(next);

// What people type into the login forms. Every query takes these through a ? placeholder, so the
// database only ever treats them as values, never as SQL, and passwords never reach the database at
// all (they're checked against the stored hash). As a second line of defence, the username or email
// must look like one: a username only has letters, numbers, dots, dashes and underscores, and an
// email follows the same rule as sign-up, so input like  admin'--  or  ' OR '1'='1  is turned away
// before any query runs. Passwords are never changed or stripped (any character is allowed, so
// strong passwords keep working); they just have to be text, and not absurdly long.
const LOGIN_NAME_RE = /^[a-z0-9._-]{1,20}$/;
function loginName(value, { emailOnly = false } = {}) {
  const login = str(value, { min: 1, max: 254, field: emailOnly ? "Email" : "Username or email" }).toLowerCase();
  if (login.includes("@") ? emails.isEmail(login) : !emailOnly && LOGIN_NAME_RE.test(login)) return login;
  throw new HttpError(400, emailOnly ? "That doesn't look like an email address. Check it and try again."
    : "That isn't a username or an email address. Usernames only use letters, numbers, dots, dashes and underscores.");
}
function loginPassword(value) {
  if (value === undefined || value === null || value === "") throw new HttpError(400, "Enter your password.");
  if (typeof value !== "string") throw new HttpError(400, "Password must be text.");
  if (value.length > 200) throw new HttpError(400, "Password is too long.");
  return value;
}

router.get("/me", handle(req => {
  const u = req.user;
  if (!u) return { role: null };
  if (u.role === "teacher") return { role: "teacher", user: m.teacherView(u.teacher) };
  return { role: "student", user: m.studentView(u.student), classes: u.classes.map(c => ({ id: c.id, name: c.name })) };
}));

// Two people taking the same email or username at the same moment is a 409, not a crash.
const duplicateIs409 = message => err => { throw err.code === "ER_DUP_ENTRY" ? new HttpError(409, message) : err; };

router.post("/teacher/register", handle(async (req, res) => {
  rateLimit("register:" + clientIp(req), 10, 60 * 60 * 1000);
  const b = req.body;
  if (!isTeacherCode(b.signupCode)) throw new HttpError(403, "That teacher code isn't right. Ask a colleague who already has a teacher account, or whoever runs this site.");
  const name = str(b.name, { min: 1, max: 60, field: "Name" });
  const email = str(b.email, { min: 3, max: 120, field: "Email" }).toLowerCase();
  if (!emails.isEmail(email)) throw new HttpError(400, "Enter a valid email address.");
  if (typeof b.password !== "string" || b.password.length < 8) throw new HttpError(400, "Password must be at least 8 characters.");
  if (b.password.length > 200) throw new HttpError(400, "Password is too long.");
  const taken = "An account with that email already exists. Try logging in.";
  if (await db.one("SELECT 1 FROM teachers WHERE email = ?", [email]) || await db.one("SELECT 1 FROM students WHERE email = ?", [email])) throw new HttpError(409, taken);
  const teacher = { id: m.newId(), name, email, passwordHash: await hashSecret(b.password), createdAt: Date.now() };
  await db.query("INSERT INTO teachers (id, name, email, password_hash, created_at) VALUES (?, ?, ?, ?, ?)",
    [teacher.id, teacher.name, teacher.email, teacher.passwordHash, teacher.createdAt]).catch(duplicateIs409(taken));
  await startSession(req, res, "teacher", teacher.id);
  return { role: "teacher", user: m.teacherView(teacher) };
}));

const findTeacher = async email => {
  const row = await db.one(`SELECT ${TEACHER_COLUMNS} FROM teachers WHERE email = ?`, [email]);
  return row && teacherRow(row);
};

router.post("/teacher/login", handle(async (req, res) => {
  rateLimit("login-ip:" + clientIp(req), 30, 15 * 60 * 1000);
  const email = loginName(req.body.email, { emailOnly: true });
  const password = loginPassword(req.body.password);
  rateLimit("login:" + email, 10, 15 * 60 * 1000);
  const teacher = await findTeacher(email);
  const ok = teacher && await verifySecret(password, teacher.passwordHash);
  if (!ok) throw new HttpError(401, "Incorrect email or password.");
  await startSession(req, res, "teacher", teacher.id);
  return { role: "teacher", user: m.teacherView(teacher) };
}));

// --- Accounts (students and other players) ------------------------------------
const USERNAME_RE = /^[a-z0-9][a-z0-9._-]{2,19}$/;
const CLASS_SIZE = 200;

function checkPassword(password) {
  if (typeof password !== "string" || password.length < 8) throw new HttpError(400, "Password must be at least 8 characters.");
  if (password.length > 200) throw new HttpError(400, "Password is too long.");
  return password;
}

async function findClassByCode(code) {
  const clean = str(code, { min: 1, max: 12, field: "Class code" }).toUpperCase().replace(/\s/g, "");
  const row = await db.one("SELECT * FROM classes WHERE code = ?", [clean]);
  if (!row) throw new HttpError(404, "No class has that code. Check it with your teacher.");
  return classRow(row);
}

async function checkRoom(cls) {
  const { n } = await db.one("SELECT COUNT(*) AS n FROM class_members WHERE class_id = ?", [cls.id]);
  if (n >= CLASS_SIZE) throw new HttpError(400, "This class is full.");
}

// Returns false if they were already in the class.
async function joinClass(student, cls) {
  if (m.inClass(student, cls.id)) return false;
  await checkRoom(cls);
  const result = await db.query("INSERT IGNORE INTO class_members (class_id, student_id, joined_at) VALUES (?, ?, ?)", [cls.id, student.id, Date.now()]);
  return result.affectedRows > 0;
}

// Students sign up with an email address and confirm it from a link we email them (with Resend).
// They can't log in until they have; the link signs them in.
router.post("/account/register", handle(async req => {
  rateLimit("account-register:" + clientIp(req), 20, 60 * 60 * 1000);
  const b = req.body;
  const name = str(b.name, { min: 1, max: 30, field: "Name" }).replace(/\s+/g, " ");
  const username = str(b.username, { min: 3, max: 20, field: "Username" }).toLowerCase();
  if (!USERNAME_RE.test(username)) throw new HttpError(400, "Usernames are 3–20 letters or numbers (you can also use . _ and -), starting with a letter or number.");
  const email = emails.cleanEmail(b.email);
  checkPassword(b.password);
  // Sign-ups nobody confirmed within a week give their username and email back.
  await db.query("DELETE FROM students WHERE email_verified = 0 AND created_at < ?", [Date.now() - UNCONFIRMED_MS]);
  const taken = "That username is taken – try adding a number.";
  if (await db.one("SELECT 1 FROM students WHERE username = ?", [username])) throw new HttpError(409, taken);
  await checkNewEmail(email);
  const cls = b.classCode ? await findClassByCode(b.classCode) : null;
  if (cls) await checkRoom(cls);
  const now = Date.now();
  const student = { id: m.newId(), username, name, email };
  await db.transaction(async tx => {
    await tx.query("INSERT INTO students (id, username, name, password_hash, xp, level, avatar, created_at, last_seen, email, email_verified) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)",
      [student.id, username, name, await hashSecret(b.password), 0, 1, "🙂", now, now, email]);
    if (cls) await tx.query("INSERT INTO class_members (class_id, student_id, joined_at) VALUES (?, ?, ?)", [cls.id, student.id, now]);
  }).catch(err => duplicateIs409(/email/i.test(err.sqlMessage || "") ? "An account already uses that email address." : taken)(err));
  try {
    await sendVerification(req, student);
  } catch (err) {
    // If the email can't be sent, don't leave an account nobody can confirm: they can try again.
    await db.query("DELETE FROM students WHERE id = ?", [student.id]);
    throw err;
  }
  return { pending: true, email: emails.maskEmail(email), username };
}));

const UNCONFIRMED_MS = 7 * 24 * 60 * 60 * 1000;

// An email address for a new student account: not used by anyone else, on a domain that takes email.
async function checkNewEmail(email, studentId = "") {
  const taken = "An account already uses that email address. Log in, or reset your password if you've forgotten it.";
  if (await db.one("SELECT 1 FROM students WHERE email = ? AND id <> ?", [email, studentId]) || await db.one("SELECT 1 FROM teachers WHERE email = ?", [email])) throw new HttpError(409, taken);
  if (!await emails.domainAcceptsMail(email)) throw new HttpError(400, `Email can't be delivered to ${email.split("@")[1]}. Check the address for typos.`);
}

async function sendVerification(req, student) {
  const token = await emails.issueToken({ purpose: "verify", role: "student", userId: student.id, email: student.email });
  try {
    await mail.send({ to: student.email, ...emails.verifyEmail({ name: student.name, link: `${emails.siteUrl(req)}/verify-email?token=${token}` }) });
  } catch (err) {
    if (err instanceof mail.MailError) throw new HttpError(502, err.message);
    throw err;
  }
}

// A new verification link, for a student who has their username (or email) and password. They can
// also correct the address first if they mistyped it (only while it's unconfirmed).
router.post("/account/resend-verification", handle(async req => {
  rateLimit("resend-ip:" + clientIp(req), 20, 60 * 60 * 1000);
  const login = loginName(req.body.login);
  const password = loginPassword(req.body.password);
  rateLimit("resend:" + login, 6, 15 * 60 * 1000);
  const row = await db.one(`SELECT ${STUDENT_COLUMNS} FROM students WHERE ${login.includes("@") ? "email" : "username"} = ?`, [login]);
  const student = row && studentRow(row);
  if (!student || !await verifySecret(password, student.passwordHash)) throw new HttpError(401, "Incorrect username or password.");
  if (student.emailVerified) return { ok: true, verified: true };
  if (req.body.email !== undefined && req.body.email !== "") {
    const email = emails.cleanEmail(req.body.email);
    if (email !== student.email) {
      await checkNewEmail(email, student.id);
      await db.query("UPDATE students SET email = ? WHERE id = ?", [email, student.id])
        .catch(duplicateIs409("An account already uses that email address."));
      student.email = email;
    }
  }
  await sendVerification(req, student);
  return { ok: true, email: emails.maskEmail(student.email) };
}));

// The button on the page a verification link opens. Confirms the address and signs the student in.
// (Opening the link only shows the button, so an email scanner that follows links can't use it up.)
router.post("/account/verify-email", handle(async (req, res) => {
  rateLimit("verify-ip:" + clientIp(req), 30, 60 * 60 * 1000);
  const token = await emails.findToken(String(req.body.token || ""), "verify");
  const row = token?.role === "student" ? await db.one(`SELECT ${STUDENT_COLUMNS} FROM students WHERE id = ?`, [token.userId]) : null;
  const student = row && studentRow(row);
  if (!student || student.email !== token.email) throw new HttpError(400, "That link has expired. Log in with your username and password and we'll send you a new one.");
  if (token.usedAt || student.emailVerified || !await emails.claimToken(token.hash)) return { already: true };
  await db.query("UPDATE students SET email_verified = 1, last_seen = ? WHERE id = ?", [Date.now(), student.id]);
  await startSession(req, res, "student", student.id);
  return { role: "student", user: m.studentView(student), classes: (await classesOf(student.id)).map(c => ({ id: c.id, name: c.name })) };
}));

// Forgotten passwords: a reset link by email, for teachers and for students with a confirmed email.
// The reply is the same whether or not the address has an account, so it can't be used to find out.
router.post("/account/forgot-password", handle(async req => {
  const email = emails.cleanEmail(req.body.email);
  rateLimit("forgot-ip:" + clientIp(req), 10, 60 * 60 * 1000);
  rateLimit("forgot:" + email, 3, 60 * 60 * 1000);
  const teacher = await db.one("SELECT id, name, email FROM teachers WHERE email = ?", [email]);
  const student = teacher ? null : await db.one("SELECT id, name, email FROM students WHERE email = ? AND email_verified = 1", [email]);
  const account = teacher || student;
  if (account) {
    const token = await emails.issueToken({ purpose: "reset", role: teacher ? "teacher" : "student", userId: account.id, email });
    try {
      await mail.send({ to: email, ...emails.resetEmail({ name: account.name, link: `${emails.siteUrl(req)}/reset-password?token=${token}` }) });
    } catch (err) {
      if (err instanceof mail.MailError) throw new HttpError(502, err.message);
      throw err;
    }
  }
  return { ok: true };
}));

router.post("/account/reset-password", handle(async (req, res) => {
  rateLimit("reset-ip:" + clientIp(req), 20, 60 * 60 * 1000);
  const token = await emails.findToken(String(req.body.token || ""), "reset");
  const used = "That reset link has expired or has already been used. Ask for a new one.";
  if (!token || token.usedAt) throw new HttpError(400, used);
  const hash = await hashSecret(checkPassword(req.body.password));
  if (!await emails.claimToken(token.hash)) throw new HttpError(400, used);
  const table = token.role === "teacher" ? "teachers" : "students";
  const { affectedRows } = await db.query(`UPDATE ${table} SET password_hash = ? WHERE id = ?`, [hash, token.userId]);
  if (!affectedRows) throw new HttpError(400, "That account no longer exists.");
  // Anyone signed in with the old password is signed out.
  await db.query("DELETE FROM sessions WHERE role = ? AND user_id = ?", [token.role, token.userId]);
  await startSession(req, res, token.role, token.userId);
  return { role: token.role };
}));

// One login form for everyone: a teacher's email address, or a student's username or email.
router.post("/account/login", handle(async (req, res) => {
  rateLimit("login-ip:" + clientIp(req), 30, 15 * 60 * 1000);
  const login = loginName(req.body.login);
  const password = loginPassword(req.body.password);
  rateLimit("login:" + login, 10, 15 * 60 * 1000);
  const teacher = login.includes("@") ? await findTeacher(login) : null;
  if (teacher) {
    if (!await verifySecret(password, teacher.passwordHash)) throw new HttpError(401, "Incorrect email or password.");
    await startSession(req, res, "teacher", teacher.id);
    return { role: "teacher", user: m.teacherView(teacher) };
  }
  const row = await db.one(`SELECT ${STUDENT_COLUMNS} FROM students WHERE ${login.includes("@") ? "email" : "username"} = ?`, [login]);
  const student = row && studentRow(row);
  if (!student || !await verifySecret(password, student.passwordHash)) throw new HttpError(401, `Incorrect ${login.includes("@") ? "email" : "username"} or password. Forgotten it? Reset it by email, or ask your teacher.`);
  if (!student.emailVerified) {
    throw new HttpError(403, `Confirm your email first: we sent a link to ${emails.maskEmail(student.email)}. Check your spam folder too.`, { code: "unverified", email: emails.maskEmail(student.email) });
  }
  await startSession(req, res, "student", student.id);
  await db.query("UPDATE students SET last_seen = ? WHERE id = ?", [Date.now(), student.id]);
  return { role: "student", user: m.studentView(student) };
}));

router.post("/account/password", handle(async req => {
  const isTeacher = req.user?.role === "teacher";
  const account = isTeacher ? requireTeacher(req) : requireStudent(req);
  rateLimit("password:" + account.id, 10, 15 * 60 * 1000);
  if (!await verifySecret(String(req.body.current ?? ""), account.passwordHash)) throw new HttpError(401, "Your current password isn't right.");
  const hash = await hashSecret(checkPassword(req.body.password));
  await db.query(`UPDATE ${isTeacher ? "teachers" : "students"} SET password_hash = ? WHERE id = ?`, [hash, account.id]);
  return { ok: true };
}));

// Each player's XP, badges, scores and starter-lesson progress. Merged, so nothing is lost when
// someone plays on two computers; { reset: true } replaces it instead (for "Reset all progress").
const MAX_BLOB = 200 * 1024;
router.get("/account/progress", handle(req => {
  const student = requireStudent(req);
  return { profile: student.profile || null, lessons: student.lessons || null };
}));

router.put("/account/progress", handle(async req => {
  const student = requireStudent(req);
  const { profile, lessons, reset } = req.body;
  for (const [label, value] of [["Profile", profile], ["Lesson progress", lessons]]) {
    if (value !== undefined && value !== null && (typeof value !== "object" || Array.isArray(value))) throw new HttpError(400, `${label} must be an object.`);
    if (value && JSON.stringify(value).length > MAX_BLOB) throw new HttpError(413, `${label} is too big.`);
  }
  // Locking the row means two devices saving at once are merged one after the other.
  return db.transaction(async tx => {
    const row = await tx.one("SELECT name, xp, level, avatar, profile, lessons FROM students WHERE id = ? FOR UPDATE", [student.id]);
    const s = { name: row.name, xp: row.xp, level: row.level, avatar: row.avatar, profile: db.json(row.profile), lessons: db.json(row.lessons) };
    if (profile) {
      const { owner, ...clean } = profile;
      s.profile = reset ? clean : mergeProfiles(s.profile, clean);
      s.xp = Math.max(0, Math.min(10_000_000, Math.round(Number(s.profile.xp) || 0)));
      s.level = m.levelOf(s.xp);
      if (AVATARS.includes(s.profile.avatar)) s.avatar = s.profile.avatar;
      if (typeof s.profile.name === "string" && s.profile.name.trim() && !s.profile.name.startsWith("Player ")) {
        s.name = s.profile.name.trim().replace(/\s+/g, " ").slice(0, 30);
      }
    }
    if (lessons) s.lessons = reset ? lessons : mergeLessons(s.lessons, lessons);
    await tx.query("UPDATE students SET name = ?, xp = ?, level = ?, avatar = ?, profile = ?, lessons = ? WHERE id = ?",
      [s.name, s.xp, s.level, s.avatar, s.profile ? JSON.stringify(s.profile) : null, s.lessons ? JSON.stringify(s.lessons) : null, student.id]);
    return { profile: s.profile || null, lessons: s.lessons || null };
  });
}));

router.post("/logout", handle(async (req, res) => {
  await endSession(req, res);
  return { ok: true };
}));

// --- Classes -----------------------------------------------------------------
router.get("/classes", handle(req => m.teacherClasses(requireTeacher(req))));

router.post("/classes", handle(async req => {
  const teacher = requireTeacher(req);
  const name = str(req.body.name, { min: 1, max: 60, field: "Class name" });
  const { n } = await db.one("SELECT COUNT(*) AS n FROM classes WHERE teacher_id = ?", [teacher.id]);
  if (n >= 50) throw new HttpError(400, "You can have at most 50 classes.");
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const cls = { id: m.newId(), teacherId: teacher.id, name, code: "", createdAt: Date.now() };
  // Codes are unique; on the rare clash, pick another.
  for (let attempt = 1; ; attempt++) {
    cls.code = Array.from({ length: 6 }, () => alphabet[crypto.randomInt(alphabet.length)]).join("");
    try {
      await db.query("INSERT INTO classes (id, teacher_id, name, code, created_at) VALUES (?, ?, ?, ?, ?)", [cls.id, cls.teacherId, cls.name, cls.code, cls.createdAt]);
      break;
    } catch (err) {
      if (err.code !== "ER_DUP_ENTRY" || attempt >= 5) throw err;
    }
  }
  return { ...m.classView(cls), studentCount: 0, lessonCount: 0 };
}));

router.get("/classes/:id", handle(async req => {
  const teacher = requireTeacher(req);
  return m.classDetail(teacher, await m.ownClass(teacher, req.params.id));
}));

router.patch("/classes/:id", handle(async req => {
  const cls = await m.ownClass(requireTeacher(req), req.params.id);
  cls.name = str(req.body.name, { min: 1, max: 60, field: "Class name" });
  await db.query("UPDATE classes SET name = ? WHERE id = ?", [cls.name, cls.id]);
  return m.classView(cls);
}));

// Students keep their accounts and progress and lessons are kept; the database removes the
// memberships and lesson assignments along with the class.
router.delete("/classes/:id", handle(async req => {
  const cls = await m.ownClass(requireTeacher(req), req.params.id);
  await db.query("DELETE FROM classes WHERE id = ?", [cls.id]);
  return { ok: true };
}));

async function classStudent(req) {
  const cls = await m.ownClass(requireTeacher(req), req.params.id);
  const row = await db.one(`SELECT ${STUDENT_COLUMNS} FROM students JOIN class_members m ON m.student_id = students.id WHERE students.id = ? AND m.class_id = ?`,
    [req.params.sid, cls.id]);
  if (!row) throw new HttpError(404, "Student not found.");
  return studentRow(row);
}

// A teacher can set a new password for a student in their class who has forgotten theirs.
router.post("/classes/:id/students/:sid/password", handle(async req => {
  const student = await classStudent(req);
  const hash = await hashSecret(checkPassword(req.body.password));
  await db.query("UPDATE students SET password_hash = ? WHERE id = ?", [hash, student.id]);
  await endStudentSessions(student.id);
  return { ok: true };
}));

// Removes a student from the class. Their account and progress stay.
router.delete("/classes/:id/students/:sid", handle(async req => {
  const student = await classStudent(req);
  await db.query("DELETE FROM class_members WHERE class_id = ? AND student_id = ?", [req.params.id, student.id]);
  return { ok: true };
}));

router.get("/classes/:id/students/:sid/lessons/:lid", handle(async req => {
  const student = await classStudent(req);
  const lesson = await m.ownLesson(req.user.teacher, req.params.lid);
  const rows = await db.query("SELECT * FROM progress WHERE student_id = ? AND lesson_id = ?", [student.id, lesson.id]);
  return {
    student: m.studentView(student),
    lesson: { id: lesson.id, title: lesson.title, sections: m.exercisesOf(lesson) },
    progress: rows.map(progressRow),
  };
}));

// --- Homework, messages and class settings (teacher) --------------------------------
router.post("/classes/:id/assignments", handle(async req => {
  const teacher = requireTeacher(req);
  const cls = await m.ownClass(teacher, req.params.id);
  const a = await hw.createAssignment(teacher, cls, req.body);
  return { ...a, href: hw.hrefOf(a), due: hw.dueText(a.dueAt) };
}));

router.delete("/classes/:id/assignments/:aid", handle(async req => {
  const cls = await m.ownClass(requireTeacher(req), req.params.id);
  const { affectedRows } = await db.query("DELETE FROM assignments WHERE id = ? AND class_id = ?", [req.params.aid, cls.id]);
  if (!affectedRows) throw new HttpError(404, "Homework not found.");
  return { ok: true };
}));

router.post("/classes/:id/messages", handle(async req => {
  const teacher = requireTeacher(req);
  rateLimit("message:" + teacher.id, 60, 60 * 60 * 1000);
  return hw.postMessage(teacher, await m.ownClass(teacher, req.params.id), req.body);
}));

router.delete("/classes/:id/messages/:mid", handle(async req => {
  const cls = await m.ownClass(requireTeacher(req), req.params.id);
  const { affectedRows } = await db.query("DELETE FROM messages WHERE id = ? AND class_id = ?", [req.params.mid, cls.id]);
  if (!affectedRows) throw new HttpError(404, "Message not found.");
  return { ok: true };
}));

router.patch("/classes/:id/settings", handle(async req => {
  const cls = await m.ownClass(requireTeacher(req), req.params.id);
  return hw.saveClassSettings(cls.id, req.body);
}));

// Creates accounts for a list of students and puts them in the class. The passwords are shown to
// the teacher once, to print on login cards; students can change them on their profile page.
const PASSWORD_WORDS = ["tiger", "river", "pixel", "rocket", "maple", "comet", "lemon", "otter", "cloud", "piano", "cactus", "falcon", "mango", "nova", "pebble", "quartz", "violet", "sunny", "panda", "orbit"];
router.post("/classes/:id/students/bulk", handle(async req => {
  const teacher = requireTeacher(req);
  const cls = await m.ownClass(teacher, req.params.id);
  rateLimit("bulk-students:" + teacher.id, 10, 60 * 60 * 1000);
  const names = (Array.isArray(req.body.names) ? req.body.names : []).map(n => String(n).replace(/\s+/g, " ").trim()).filter(Boolean);
  if (!names.length) throw new HttpError(400, "Add at least one name, one per line.");
  if (names.length > 60) throw new HttpError(400, "Add up to 60 students at a time.");
  for (const n of names) if (n.length > 30) throw new HttpError(400, `"${n.slice(0, 30)}…" is longer than 30 characters.`);
  const { n: members } = await db.one("SELECT COUNT(*) AS n FROM class_members WHERE class_id = ?", [cls.id]);
  if (members + names.length > CLASS_SIZE) throw new HttpError(400, `A class can have up to ${CLASS_SIZE} students.`);
  const created = [];
  for (const name of names) {
    // amaraok42: first name and the start of the surname, then a number.
    const parts = name.toLowerCase().normalize("NFKD").replace(/[^a-z\s]/g, "").split(/\s+/).filter(Boolean);
    const stem = ((parts[0] || "student").slice(0, 10) + (parts[1] || "").slice(0, 2)).replace(/^[^a-z0-9]+/, "") || "student";
    let username = null;
    for (let attempt = 0; attempt < 20 && !username; attempt++) {
      const candidate = `${stem}${crypto.randomInt(attempt < 10 ? 10 : 100, attempt < 10 ? 100 : 1000)}`.slice(0, 20);
      if (USERNAME_RE.test(candidate) && !(await db.one("SELECT 1 FROM students WHERE username = ?", [candidate]))) username = candidate;
    }
    if (!username) throw new HttpError(500, `Couldn't find a free username for ${name}.`);
    const password = `${PASSWORD_WORDS[crypto.randomInt(PASSWORD_WORDS.length)]}-${PASSWORD_WORDS[crypto.randomInt(PASSWORD_WORDS.length)]}-${crypto.randomInt(10, 100)}`;
    const now = Date.now(), id = m.newId();
    await db.transaction(async tx => {
      await tx.query("INSERT INTO students (id, username, name, password_hash, xp, level, avatar, created_at, last_seen) VALUES (?, ?, ?, ?, 0, 1, ?, ?, ?)",
        [id, username, name, await hashSecret(password), "🙂", now, now]);
      await tx.query("INSERT INTO class_members (class_id, student_id, joined_at) VALUES (?, ?, ?)", [cls.id, id, now]);
    });
    created.push({ id, name, username, password });
  }
  return { class: { id: cls.id, name: cls.name, code: cls.code }, students: created };
}));

// --- Lessons (teacher) -------------------------------------------------------
router.get("/lessons", handle(req => m.teacherLessons(requireTeacher(req))));

async function createLesson(teacher, input) {
  const { n } = await db.one("SELECT COUNT(*) AS n FROM lessons WHERE teacher_id = ?", [teacher.id]);
  if (n >= 300) throw new HttpError(400, "You can have at most 300 lessons.");
  const lesson = { id: m.newId(), teacherId: teacher.id, ...await m.sanitizeLesson(input, teacher), createdAt: Date.now(), updatedAt: Date.now() };
  return m.writeLesson(lesson, { isNew: true });
}

router.post("/lessons", handle(async req => createLesson(requireTeacher(req), req.body)));

// Copies one of the starter lessons into the teacher's account.
router.post("/lessons/from-template", handle(async req => {
  const teacher = requireTeacher(req);
  const template = LESSON_TEMPLATES.find(t => t.slug === req.body.slug);
  if (!template) throw new HttpError(404, "Template not found.");
  return createLesson(teacher, { ...structuredClone(template), published: false, classIds: [] });
}));

router.get("/lessons/:id", handle(req => m.ownLesson(requireTeacher(req), req.params.id)));

router.put("/lessons/:id", handle(async req => {
  const teacher = requireTeacher(req);
  const lesson = await m.ownLesson(teacher, req.params.id);
  Object.assign(lesson, await m.sanitizeLesson(req.body, teacher), { updatedAt: Date.now() });
  return m.writeLesson(lesson, { isNew: false });
}));

// The database removes the lesson's progress and class assignments with it.
router.delete("/lessons/:id", handle(async req => {
  const lesson = await m.ownLesson(requireTeacher(req), req.params.id);
  await db.query("DELETE FROM lessons WHERE id = ?", [lesson.id]);
  return { ok: true };
}));

// --- Students ----------------------------------------------------------------
router.post("/student/join", handle(async req => {
  const student = requireStudent(req);
  rateLimit("join:" + student.id, 20, 15 * 60 * 1000);
  const cls = await findClassByCode(req.body.code);
  const joined = await joinClass(student, cls);
  return { joined, class: { id: cls.id, name: cls.name } };
}));

router.post("/student/leave", handle(async req => {
  const student = requireStudent(req);
  await db.query("DELETE FROM class_members WHERE class_id = ? AND student_id = ?", [String(req.body.classId ?? ""), student.id]);
  return { ok: true };
}));

router.get("/student/lessons", handle(req => m.studentLessons(requireStudent(req))));

router.get("/student/lessons/:id", handle(async req => {
  const student = requireStudent(req);
  const lesson = await m.assignedLesson(student, req.params.id);
  return { lesson: m.lessonForStudent(lesson), progress: await m.studentProgress(student, lesson) };
}));

router.post("/student/progress", handle(async req => {
  const student = requireStudent(req);
  const lesson = await m.assignedLesson(student, String(req.body.lessonId || ""));
  const section = lesson.sections.find(s => s.id === req.body.sectionId);
  if (!section || (section.type !== "exercise" && section.type !== "question")) throw new HttpError(404, "Task not found.");

  let passed;
  const entry = { code: undefined, choice: undefined };
  if (section.type === "question") {
    const choice = Number(req.body.choice);
    entry.choice = Number.isInteger(choice) && choice >= 0 && choice < 100 ? choice : null;
    passed = entry.choice === section.answer;
  } else {
    // Tests run in the student's browser; the server records the result.
    entry.code = text(req.body.code, 20000, "Code");
    passed = Boolean(req.body.passed);
  }

  const key = [student.id, lesson.id, section.id];
  const now = Date.now();
  await db.query("INSERT IGNORE INTO progress (student_id, lesson_id, section_id, updated_at) VALUES (?, ?, ?, ?)", [...key, now]);
  const record = await db.transaction(async tx => {
    const r = progressRow(await tx.one("SELECT * FROM progress WHERE student_id = ? AND lesson_id = ? AND section_id = ? FOR UPDATE", key));
    r.attempts++;
    r.updatedAt = now;
    // Once a task is passed, a later failing attempt doesn't replace the passing work.
    if (passed || !r.passed) {
      r.passed = passed;
      if (entry.code !== undefined) r.code = entry.code;
      if (entry.choice !== undefined) r.choice = entry.choice;
    }
    r.firstPass = passed && !r.passedAt;
    if (r.firstPass) r.passedAt = now;
    await tx.query("UPDATE progress SET passed = ?, attempts = ?, code = ?, choice = ?, passed_at = ?, updated_at = ? WHERE student_id = ? AND lesson_id = ? AND section_id = ?",
      [r.passed ? 1 : 0, r.attempts, r.code ?? null, r.choice ?? null, r.passedAt ?? null, r.updatedAt, ...key]);
    return r;
  });
  const result = { passed: record.passed, firstPass: record.firstPass };
  if (section.type === "question") {
    result.answer = section.answer;
    result.explanation = section.explanation;
  }
  return result;
}));

// Where a student's classmates are in one game (for "#2 of 14 in 10X/Cs1" at the end of a round).
router.get("/class-scores", handle(async req => {
  const student = requireStudent(req);
  const gameId = String(req.query.game || "");
  if (!GAMES.some(g => g.id === gameId)) throw new HttpError(404, "Unknown game.");
  const classId = student.classIds.includes(String(req.query.classId || "")) ? String(req.query.classId) : student.classIds[0];
  if (!classId) return { class: null, players: [] };
  if (!(await hw.classSettings(classId)).leaderboard) return { class: null, players: [] };
  const cls = req.user.classes.find(c => c.id === classId);
  const players = (await m.gameScores(classId, gameId)).map(p => ({ name: p.name, avatar: p.avatar, best: p.best, me: p.id === student.id }));
  return { class: { id: cls.id, name: cls.name }, players };
}));

// This week's league for the student's class (the "This week" card on the home page): everyone's XP
// this week, highest first. Empty when they're in no class or the teacher has turned leaderboards off.
router.get("/class-week", handle(async req => {
  const student = requireStudent(req);
  const classId = student.classIds.includes(String(req.query.classId || "")) ? String(req.query.classId) : student.classIds[0];
  if (!classId || !(await hw.classSettings(classId)).leaderboard) return { class: null, players: [] };
  const cls = req.user.classes.find(c => c.id === classId);
  const players = (await m.weekScores(classId)).map(p => ({ name: p.name, avatar: p.avatar, xp: p.weekXp, me: p.id === student.id }));
  return { class: { id: cls.id, name: cls.name }, week: m.thisWeek(), players };
}));

router.get("/leaderboard", handle(async req => {
  const classId = String(req.query.classId || "");
  if (req.user?.role === "student") {
    const ids = req.user.student.classIds;
    if (!ids.length) throw new HttpError(404, "Join a class to see its leaderboard.");
    const chosen = ids.includes(classId) ? classId : ids[0];
    if (!(await hw.classSettings(chosen)).leaderboard) throw new HttpError(403, "Your teacher has turned off the leaderboard for this class.");
    return m.leaderboard(chosen);
  }
  if (req.user?.role === "teacher") return m.leaderboard((await m.ownClass(req.user.teacher, classId)).id);
  throw new HttpError(401, "Log in and join a class to see its leaderboard.");
}));

// --- Emailing everyone (the site's owner only: ADMIN_EMAIL, see lib/broadcast.js) -----------------
// To anyone else these don't exist.
function requireAdmin(req) {
  if (!announcements.isAdmin(req.user)) throw new HttpError(404, "Not found.");
  return req.user.teacher;
}

// --- Bit, the assistant -----------------------------------------------------------------------------
// Streams the answer as lines of JSON (see lib/bit.js answer()), so it appears as it's written.
router.post("/bit", async (req, res, next) => {
  try {
    const who = req.user ? `${req.user.role}:${req.user.role === "teacher" ? req.user.teacher.id : req.user.student.id}` : null;
    rateLimit("bit-ip:" + clientIp(req), 60, 10 * 60 * 1000);
    if (who) rateLimit("bit:" + who, 40, 60 * 60 * 1000);
    bit.cleanMessages(req.body.messages); // a bad request gets a plain 400 before anything streams
  } catch (err) {
    return next(err.status && !(err instanceof HttpError) ? new HttpError(err.status, err.message) : err);
  }
  res.status(200).set({ "Content-Type": "application/x-ndjson; charset=utf-8", "X-Accel-Buffering": "no" });
  res.flushHeaders();
  const ac = new AbortController();
  res.on("close", () => { if (!res.writableEnded) ac.abort(); });
  const send = ev => { if (!res.writableEnded) res.write(JSON.stringify(ev) + "\n"); };
  try {
    await bit.answer({ messages: req.body.messages, user: req.user || null, path: typeof req.body.path === "string" ? req.body.path.slice(0, 200) : "/" }, send, { signal: ac.signal });
  } catch (err) {
    console.error(err);
    send({ t: "error", message: "Bit couldn't answer just now. Try again in a moment." });
  }
  res.end();
});

// --- Status ---------------------------------------------------------------------------------------
// For outside monitors (UptimeRobot and the like): 200 while CSGame and its database are working, 503 if not.
router.get("/health", async (req, res) => {
  try {
    await db.query("SELECT 1");
    res.json({ status: "ok" });
  } catch {
    res.status(503).json({ status: "error", error: "The database can't be reached." });
  }
});

router.get("/status", handle(async req => {
  const admin = announcements.isAdmin(req.user);
  if (!status.isPublic() && !admin) throw new HttpError(404, "Not found.");
  return status.summary({ admin });
}));

router.get("/admin/announcements", handle(async req => {
  requireAdmin(req);
  return { announcements: await announcements.list(), summary: await announcements.summary() };
}));

// { audience: "all" | "students" | "teachers", subject, message, test? }. With test, it goes to you only.
router.post("/admin/announcements", handle(async req => {
  const teacher = requireAdmin(req);
  if (req.body.test) {
    rateLimit("announce-test:" + teacher.id, 20, 60 * 60 * 1000);
    return { test: true, ...await announcements.sendTest(teacher, req.body, emails.siteUrl(req)) };
  }
  rateLimit("announce:" + teacher.id, 20, 60 * 60 * 1000);
  return { announcement: await announcements.start(teacher, req.body, emails.siteUrl(req)) };
}));

// The site's owner: email themselves what a student's reminder looks like (lib/reminders.js).
router.post("/admin/reminders/sample", handle(async req => {
  const teacher = requireAdmin(req);
  rateLimit("reminder-sample:" + teacher.id, 10, 60 * 60 * 1000);
  try {
    return await require("../lib/reminders").sendSample(teacher, emails.siteUrl(req));
  } catch (err) {
    if (err instanceof mail.MailError) throw new HttpError(502, err.detail || err.message);
    throw err;
  }
}));

// The buttons on the page an unsubscribe link opens. { key, subscribe: false | true, list?: "announcements" | "reminders" }
router.post("/unsubscribe", handle(async req => {
  rateLimit("unsubscribe-ip:" + clientIp(req), 30, 60 * 60 * 1000);
  const subscribe = req.body.subscribe === true;
  const list = req.body.list === undefined ? "announcements" : req.body.list;
  if (!announcements.LISTS.includes(list)) throw new HttpError(400, "Unknown kind of email.");
  if (!await announcements.setOptedOut(req.body.key, !subscribe, list)) throw new HttpError(404, "That unsubscribe link isn't right. Use the one in your newest email.");
  return { subscribed: subscribe, list };
}));

// A student's choices on their profile: { reminders?: boolean, announcements?: boolean }.
router.put("/account/email-prefs", handle(async req => {
  const student = requireStudent(req);
  if (!student.email || !student.emailVerified) throw new HttpError(400, "Add and confirm an email address first.");
  const { reminders, announcements: news } = req.body;
  for (const v of [reminders, news]) if (v !== undefined && typeof v !== "boolean") throw new HttpError(400, "Choose on or off.");
  return announcements.setPrefs("student", student, { reminders, announcements: news });
}));

router.use((req, res, next) => next(new HttpError(404, "Not found.")));

// Every API error is JSON.
router.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") err = new HttpError(400, "Invalid JSON.");
  if (err.type === "entity.too.large") err = new HttpError(413, "That's too much data to save in one go.");
  // Other errors Express puts down to the request, like a broken %-escape in the address.
  if (!(err instanceof HttpError) && Number.isInteger(err.status) && err.status >= 400 && err.status < 500) {
    err = new HttpError(err.status, err.status === 400 ? "That address isn't valid." : "That request couldn't be handled.");
  }
  if (!(err instanceof HttpError)) {
    console.error(err);
    err = new HttpError(500, "Something went wrong on the server.");
  }
  res.status(err.status).set("Cache-Control", "no-store").json({ ...(err.extra || {}), error: err.message });
});

module.exports = router;
