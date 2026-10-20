// JSON API for teachers and students. Mounted at /api.
"use strict";

const crypto = require("node:crypto");
const express = require("express");
const { db, save } = require("../lib/store");
const { HttpError, hashSecret, verifySecret, rateLimit, str, text } = require("../lib/security");
const { startSession, endSession, requireTeacher, requireStudent } = require("../lib/sessions");
const m = require("../lib/model");
const { LESSON_TEMPLATES } = require("../public/js/lesson-templates.js");
const { mergeProfiles, mergeLessons } = require("../public/js/progress-merge.js");
const { isTeacherCode } = require("../lib/teacher-code");
const router = express.Router();
const clientIp = req => req.socket.remoteAddress || "unknown";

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

router.get("/me", handle(req => {
  const u = req.user;
  if (!u) return { role: null };
  if (u.role === "teacher") return { role: "teacher", user: m.teacherView(u.teacher) };
  return { role: "student", user: m.studentView(u.student), classes: u.classes.map(c => ({ id: c.id, name: c.name })) };
}));

router.post("/teacher/register", handle(async (req, res) => {
  rateLimit("register:" + clientIp(req), 10, 60 * 60 * 1000);
  const b = req.body;
  if (!isTeacherCode(b.signupCode)) throw new HttpError(403, "That teacher code isn't right. Ask a colleague who already has a teacher account, or whoever runs this site.");
  const name = str(b.name, { min: 1, max: 60, field: "Name" });
  const email = str(b.email, { min: 3, max: 120, field: "Email" }).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, "Enter a valid email address.");
  if (typeof b.password !== "string" || b.password.length < 8) throw new HttpError(400, "Password must be at least 8 characters.");
  if (b.password.length > 200) throw new HttpError(400, "Password is too long.");
  if (db.teachers.some(t => t.email === email)) throw new HttpError(409, "An account with that email already exists. Try logging in.");
  const teacher = { id: m.newId(), name, email, passwordHash: await hashSecret(b.password), createdAt: Date.now() };
  db.teachers.push(teacher);
  startSession(req, res, "teacher", teacher.id);
  await save();
  return { role: "teacher", user: m.teacherView(teacher) };
}));

router.post("/teacher/login", handle(async (req, res) => {
  const email = str(req.body.email, { max: 120, field: "Email" }).toLowerCase();
  rateLimit("login-ip:" + clientIp(req), 30, 15 * 60 * 1000);
  rateLimit("login:" + email, 10, 15 * 60 * 1000);
  const teacher = db.teachers.find(t => t.email === email);
  const ok = teacher && typeof req.body.password === "string" && await verifySecret(req.body.password, teacher.passwordHash);
  if (!ok) throw new HttpError(401, "Incorrect email or password.");
  startSession(req, res, "teacher", teacher.id);
  await save();
  return { role: "teacher", user: m.teacherView(teacher) };
}));

// --- Accounts (students and other players) ------------------------------------
const USERNAME_RE = /^[a-z0-9][a-z0-9._-]{2,19}$/;

function checkPassword(password) {
  if (typeof password !== "string" || password.length < 8) throw new HttpError(400, "Password must be at least 8 characters.");
  if (password.length > 200) throw new HttpError(400, "Password is too long.");
  return password;
}

function findClassByCode(code) {
  const clean = str(code, { min: 1, max: 12, field: "Class code" }).toUpperCase().replace(/\s/g, "");
  const cls = db.classes.find(c => c.code === clean);
  if (!cls) throw new HttpError(404, "No class has that code. Check it with your teacher.");
  return cls;
}

function joinClass(student, cls) {
  if (m.inClass(student, cls.id)) return false;
  if (db.students.filter(s => m.inClass(s, cls.id)).length >= 200) throw new HttpError(400, "This class is full.");
  student.classIds = [...(student.classIds || []), cls.id];
  return true;
}

router.post("/account/register", handle(async (req, res) => {
  rateLimit("account-register:" + clientIp(req), 20, 60 * 60 * 1000);
  const b = req.body;
  const name = str(b.name, { min: 1, max: 30, field: "Name" }).replace(/\s+/g, " ");
  const username = str(b.username, { min: 3, max: 20, field: "Username" }).toLowerCase();
  if (!USERNAME_RE.test(username)) throw new HttpError(400, "Usernames are 3–20 letters or numbers (you can also use . _ and -), starting with a letter or number.");
  checkPassword(b.password);
  if (db.students.some(s => s.username === username)) throw new HttpError(409, "That username is taken – try adding a number.");
  const cls = b.classCode ? findClassByCode(b.classCode) : null;
  const student = { id: m.newId(), username, name, passwordHash: await hashSecret(b.password), classIds: [], xp: 0, level: 1, avatar: "🙂", createdAt: Date.now(), lastSeen: Date.now() };
  if (cls) joinClass(student, cls);
  db.students.push(student);
  startSession(req, res, "student", student.id);
  await save();
  return { role: "student", user: m.studentView(student), classes: cls ? [{ id: cls.id, name: cls.name }] : [] };
}));

// One login form for everyone: an email address is a teacher, anything else a username.
router.post("/account/login", handle(async (req, res) => {
  const login = str(req.body.login, { min: 1, max: 120, field: "Username or email" }).toLowerCase();
  rateLimit("login-ip:" + clientIp(req), 30, 15 * 60 * 1000);
  rateLimit("login:" + login, 10, 15 * 60 * 1000);
  const password = typeof req.body.password === "string" ? req.body.password : "";
  if (login.includes("@")) {
    const teacher = db.teachers.find(t => t.email === login);
    if (!teacher || !await verifySecret(password, teacher.passwordHash)) throw new HttpError(401, "Incorrect email or password.");
    startSession(req, res, "teacher", teacher.id);
    await save();
    return { role: "teacher", user: m.teacherView(teacher) };
  }
  const student = db.students.find(s => s.username === login);
  if (!student || !await verifySecret(password, student.passwordHash)) throw new HttpError(401, "Incorrect username or password. If you've forgotten your password, your teacher can reset it.");
  startSession(req, res, "student", student.id);
  student.lastSeen = Date.now();
  await save();
  return { role: "student", user: m.studentView(student) };
}));

router.post("/account/password", handle(async req => {
  const isTeacher = req.user?.role === "teacher";
  const account = isTeacher ? requireTeacher(req) : requireStudent(req);
  rateLimit("password:" + account.id, 10, 15 * 60 * 1000);
  if (!await verifySecret(String(req.body.current ?? ""), account.passwordHash)) throw new HttpError(401, "Your current password isn't right.");
  account.passwordHash = await hashSecret(checkPassword(req.body.password));
  await save();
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
  if (profile) {
    const { owner, ...clean } = profile;
    student.profile = reset ? clean : mergeProfiles(student.profile, clean);
    student.xp = Math.max(0, Math.min(10_000_000, Math.round(Number(student.profile.xp) || 0)));
    student.level = m.levelOf(student.xp);
    if (typeof student.profile.avatar === "string" && student.profile.avatar.length <= 8) student.avatar = student.profile.avatar;
    if (typeof student.profile.name === "string" && student.profile.name.trim() && !student.profile.name.startsWith("Player ")) {
      student.name = student.profile.name.trim().replace(/\s+/g, " ").slice(0, 30);
    }
  }
  if (lessons) student.lessons = reset ? lessons : mergeLessons(student.lessons, lessons);
  await save();
  return { profile: student.profile || null, lessons: student.lessons || null };
}));

router.post("/logout", handle(async (req, res) => {
  endSession(req, res);
  await save();
  return { ok: true };
}));

// --- Classes -----------------------------------------------------------------
router.get("/classes", handle(req => m.teacherClasses(requireTeacher(req))));

router.post("/classes", handle(async req => {
  const teacher = requireTeacher(req);
  if (db.classes.filter(c => c.teacherId === teacher.id).length >= 50) throw new HttpError(400, "You can have at most 50 classes.");
  const codes = new Set(db.classes.map(c => c.code));
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code;
  do code = Array.from({ length: 6 }, () => alphabet[crypto.randomInt(alphabet.length)]).join("");
  while (codes.has(code));
  const cls = { id: m.newId(), teacherId: teacher.id, name: str(req.body.name, { min: 1, max: 60, field: "Class name" }), code, createdAt: Date.now() };
  db.classes.push(cls);
  await save();
  return { ...m.classView(cls), studentCount: 0, lessonCount: 0 };
}));

router.get("/classes/:id", handle(req => {
  const teacher = requireTeacher(req);
  return m.classDetail(teacher, m.ownClass(teacher, req.params.id));
}));

router.patch("/classes/:id", handle(async req => {
  const cls = m.ownClass(requireTeacher(req), req.params.id);
  cls.name = str(req.body.name, { min: 1, max: 60, field: "Class name" });
  await save();
  return m.classView(cls);
}));

router.delete("/classes/:id", handle(async req => {
  const cls = m.ownClass(requireTeacher(req), req.params.id);
  db.classes = db.classes.filter(c => c !== cls);
  // Students keep their accounts and progress; they just leave the class.
  for (const s of db.students) s.classIds = (s.classIds || []).filter(c => c !== cls.id);
  for (const l of db.lessons) l.classIds = l.classIds.filter(c => c !== cls.id);
  await save();
  return { ok: true };
}));

function classStudent(req) {
  const cls = m.ownClass(requireTeacher(req), req.params.id);
  const student = db.students.find(s => s.id === req.params.sid && m.inClass(s, cls.id));
  if (!student) throw new HttpError(404, "Student not found.");
  return student;
}

// A teacher can set a new password for a student in their class who has forgotten theirs.
router.post("/classes/:id/students/:sid/password", handle(async req => {
  const student = classStudent(req);
  student.passwordHash = await hashSecret(checkPassword(req.body.password));
  db.sessions = db.sessions.filter(s => !(s.role === "student" && s.userId === student.id));
  await save();
  return { ok: true };
}));

// Removes a student from the class. Their account and progress stay.
router.delete("/classes/:id/students/:sid", handle(async req => {
  const student = classStudent(req);
  student.classIds = student.classIds.filter(c => c !== req.params.id);
  await save();
  return { ok: true };
}));

router.get("/classes/:id/students/:sid/lessons/:lid", handle(req => {
  const student = classStudent(req);
  const lesson = m.ownLesson(req.user.teacher, req.params.lid);
  return {
    student: m.studentView(student),
    lesson: { id: lesson.id, title: lesson.title, sections: m.exercisesOf(lesson) },
    progress: db.progress.filter(p => p.studentId === student.id && p.lessonId === lesson.id),
  };
}));

// --- Lessons (teacher) -------------------------------------------------------
router.get("/lessons", handle(req => m.teacherLessons(requireTeacher(req))));

router.post("/lessons", handle(async req => {
  const teacher = requireTeacher(req);
  if (db.lessons.filter(l => l.teacherId === teacher.id).length >= 300) throw new HttpError(400, "You can have at most 300 lessons.");
  const lesson = { id: m.newId(), teacherId: teacher.id, ...m.sanitizeLesson(req.body, teacher), createdAt: Date.now(), updatedAt: Date.now() };
  db.lessons.push(lesson);
  await save();
  return lesson;
}));

// Copies one of the starter lessons into the teacher's account.
router.post("/lessons/from-template", handle(async req => {
  const teacher = requireTeacher(req);
  const template = LESSON_TEMPLATES.find(t => t.slug === req.body.slug);
  if (!template) throw new HttpError(404, "Template not found.");
  const lesson = { id: m.newId(), teacherId: teacher.id, ...m.sanitizeLesson({ ...structuredClone(template), published: false, classIds: [] }, teacher), createdAt: Date.now(), updatedAt: Date.now() };
  db.lessons.push(lesson);
  await save();
  return lesson;
}));

router.get("/lessons/:id", handle(req => m.ownLesson(requireTeacher(req), req.params.id)));

router.put("/lessons/:id", handle(async req => {
  const teacher = requireTeacher(req);
  const lesson = m.ownLesson(teacher, req.params.id);
  Object.assign(lesson, m.sanitizeLesson(req.body, teacher), { updatedAt: Date.now() });
  await save();
  return lesson;
}));

router.delete("/lessons/:id", handle(async req => {
  const lesson = m.ownLesson(requireTeacher(req), req.params.id);
  db.lessons = db.lessons.filter(l => l !== lesson);
  db.progress = db.progress.filter(p => p.lessonId !== lesson.id);
  await save();
  return { ok: true };
}));

// --- Students ----------------------------------------------------------------
router.post("/student/join", handle(async req => {
  const student = requireStudent(req);
  rateLimit("join:" + student.id, 20, 15 * 60 * 1000);
  const cls = findClassByCode(req.body.code);
  const joined = joinClass(student, cls);
  await save();
  return { joined, class: { id: cls.id, name: cls.name } };
}));

router.post("/student/leave", handle(async req => {
  const student = requireStudent(req);
  student.classIds = (student.classIds || []).filter(c => c !== req.body.classId);
  await save();
  return { ok: true };
}));

router.get("/student/lessons", handle(req => m.studentLessons(requireStudent(req))));

router.get("/student/lessons/:id", handle(req => {
  const student = requireStudent(req);
  const lesson = m.assignedLesson(student, req.params.id);
  return { lesson: m.lessonForStudent(lesson), progress: m.studentProgress(student, lesson) };
}));

router.post("/student/progress", handle(async req => {
  const student = requireStudent(req);
  const lesson = m.assignedLesson(student, String(req.body.lessonId || ""));
  const section = lesson.sections.find(s => s.id === req.body.sectionId);
  if (!section || (section.type !== "exercise" && section.type !== "question")) throw new HttpError(404, "Task not found.");

  let passed;
  const entry = { code: undefined, choice: undefined };
  if (section.type === "question") {
    entry.choice = Number(req.body.choice);
    passed = entry.choice === section.answer;
  } else {
    // Tests run in the student's browser; the server records the result.
    entry.code = text(req.body.code, 20000, "Code");
    passed = Boolean(req.body.passed);
  }

  let record = db.progress.find(p => p.studentId === student.id && p.lessonId === lesson.id && p.sectionId === section.id);
  if (!record) {
    record = { studentId: student.id, lessonId: lesson.id, sectionId: section.id, passed: false, attempts: 0 };
    db.progress.push(record);
  }
  record.attempts++;
  record.updatedAt = Date.now();
  // Once a task is passed, a later failing attempt doesn't replace the passing work.
  if (passed || !record.passed) {
    record.passed = passed;
    if (entry.code !== undefined) record.code = entry.code;
    if (entry.choice !== undefined) record.choice = entry.choice;
  }
  const firstPass = passed && !record.passedAt;
  if (firstPass) record.passedAt = Date.now();
  await save();
  const result = { passed: record.passed, firstPass };
  if (section.type === "question") {
    result.answer = section.answer;
    result.explanation = section.explanation;
  }
  return result;
}));

router.get("/leaderboard", handle(req => {
  const classId = String(req.query.classId || "");
  if (req.user?.role === "student") {
    const ids = req.user.student.classIds || [];
    if (!ids.length) throw new HttpError(404, "Join a class to see its leaderboard.");
    return m.leaderboard(ids.includes(classId) ? classId : ids[0]);
  }
  if (req.user?.role === "teacher") return m.leaderboard(m.ownClass(req.user.teacher, classId).id);
  throw new HttpError(401, "Log in and join a class to see its leaderboard.");
}));

router.use((req, res, next) => next(new HttpError(404, "Not found.")));

// Every API error is JSON.
router.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") err = new HttpError(400, "Invalid JSON.");
  if (err.type === "entity.too.large") err = new HttpError(413, "That's too much data to save in one go.");
  if (!(err instanceof HttpError)) {
    console.error(err);
    err = new HttpError(500, "Something went wrong on the server.");
  }
  res.status(err.status).set("Cache-Control", "no-store").json({ error: err.message });
});

module.exports = router;
