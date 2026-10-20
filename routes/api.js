// JSON API for teachers and students. Mounted at /api.
"use strict";

const crypto = require("node:crypto");
const express = require("express");
const { db, save } = require("../lib/store");
const { HttpError, hashSecret, verifySecret, rateLimit, str, text } = require("../lib/security");
const { startSession, endSession, requireTeacher, requireStudent } = require("../lib/sessions");
const m = require("../lib/model");
const { LESSON_TEMPLATES } = require("../public/js/lesson-templates.js");

const SIGNUP_CODE = () => process.env.TEACHER_SIGNUP_CODE || "";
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
  if (!u) return { role: null, signupCodeRequired: Boolean(SIGNUP_CODE()) };
  if (u.role === "teacher") return { role: "teacher", user: m.teacherView(u.teacher) };
  return { role: "student", user: m.studentView(u.student), class: u.cls ? { id: u.cls.id, name: u.cls.name } : null };
}));

router.post("/teacher/register", handle(async (req, res) => {
  rateLimit("register:" + clientIp(req), 10, 60 * 60 * 1000);
  const b = req.body;
  if (SIGNUP_CODE() && b.signupCode !== SIGNUP_CODE()) throw new HttpError(403, "That teacher sign-up code is not right. Ask your school's admin for it.");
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
  const studentIds = new Set(db.students.filter(s => s.classId === cls.id).map(s => s.id));
  db.classes = db.classes.filter(c => c !== cls);
  db.students = db.students.filter(s => !studentIds.has(s.id));
  db.progress = db.progress.filter(p => !studentIds.has(p.studentId));
  db.sessions = db.sessions.filter(s => !(s.role === "student" && studentIds.has(s.userId)));
  for (const l of db.lessons) l.classIds = l.classIds.filter(c => c !== cls.id);
  await save();
  return { ok: true };
}));

function classStudent(req) {
  const cls = m.ownClass(requireTeacher(req), req.params.id);
  const student = db.students.find(s => s.id === req.params.sid && s.classId === cls.id);
  if (!student) throw new HttpError(404, "Student not found.");
  return student;
}

router.post("/classes/:id/students/:sid/pin", handle(async req => {
  const student = classStudent(req);
  const pin = String(req.body.pin ?? "");
  if (!/^\d{4}$/.test(pin)) throw new HttpError(400, "The PIN must be 4 digits.");
  student.pinHash = await hashSecret(pin);
  db.sessions = db.sessions.filter(s => !(s.role === "student" && s.userId === student.id));
  await save();
  return { ok: true };
}));

router.delete("/classes/:id/students/:sid", handle(async req => {
  const student = classStudent(req);
  db.students = db.students.filter(s => s !== student);
  db.progress = db.progress.filter(p => p.studentId !== student.id);
  db.sessions = db.sessions.filter(s => !(s.role === "student" && s.userId === student.id));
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
router.post("/student/join", handle(async (req, res) => {
  rateLimit("join-ip:" + clientIp(req), 40, 15 * 60 * 1000);
  const code = str(req.body.code, { min: 1, max: 12, field: "Class code" }).toUpperCase().replace(/\s/g, "");
  const name = str(req.body.name, { min: 1, max: 30, field: "Name" }).replace(/\s+/g, " ");
  const pin = String(req.body.pin ?? "");
  if (!/^\d{4}$/.test(pin)) throw new HttpError(400, "Your PIN must be 4 digits.");
  const cls = db.classes.find(c => c.code === code);
  if (!cls) throw new HttpError(404, "No class has that code. Check it with your teacher.");
  rateLimit(`join:${cls.id}:${name.toLowerCase()}`, 8, 15 * 60 * 1000);
  let student = db.students.find(s => s.classId === cls.id && s.name.toLowerCase() === name.toLowerCase());
  if (student) {
    if (!await verifySecret(pin, student.pinHash)) throw new HttpError(401, "That name is already in this class and the PIN doesn't match. If it's you, ask your teacher to reset your PIN.");
  } else {
    if (db.students.filter(s => s.classId === cls.id).length >= 200) throw new HttpError(400, "This class is full.");
    student = { id: m.newId(), classId: cls.id, name, pinHash: await hashSecret(pin), xp: 0, level: 1, avatar: "🙂", createdAt: Date.now(), lastSeen: Date.now() };
    db.students.push(student);
  }
  startSession(req, res, "student", student.id);
  await save();
  return { role: "student", user: m.studentView(student), class: { id: cls.id, name: cls.name } };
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

router.post("/student/profile", handle(async req => {
  const student = requireStudent(req);
  const xp = Number(req.body.xp), level = Number(req.body.level);
  if (Number.isFinite(xp)) student.xp = Math.max(0, Math.min(10_000_000, Math.round(xp)));
  if (Number.isFinite(level)) student.level = Math.max(1, Math.min(1000, Math.round(level)));
  if (typeof req.body.avatar === "string" && req.body.avatar.length <= 8) student.avatar = req.body.avatar;
  await save();
  return m.studentView(student);
}));

router.get("/leaderboard", handle(req => {
  if (req.user?.role === "student") return m.leaderboard(req.user.student.classId);
  if (req.user?.role === "teacher") return m.leaderboard(m.ownClass(req.user.teacher, String(req.query.classId || "")).id);
  throw new HttpError(401, "Join a class to see its leaderboard.");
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
