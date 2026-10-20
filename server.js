// CSGame server: serves the static site from public/ and provides the teacher and
// student API (accounts, classes, Python lessons, progress and class leaderboards).
// No runtime dependencies – run with `node server.js`.
"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { promisify } = require("node:util");

const scrypt = promisify(crypto.scrypt);

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_DIR = path.join(__dirname, "public");
const PYODIDE_DIR = path.join(__dirname, "node_modules", "pyodide");
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "data");
const DB_FILE = path.join(DATA_DIR, "db.json");
const SIGNUP_CODE = process.env.TEACHER_SIGNUP_CODE || "";
const SESSION_MS = 30 * 24 * 60 * 60 * 1000;
const MAX_BODY = 1024 * 1024;

// ---------------------------------------------------------------------------
// Storage: one JSON file, loaded at start and rewritten atomically on change.
// ---------------------------------------------------------------------------
const EMPTY_DB = { teachers: [], sessions: [], classes: [], students: [], lessons: [], progress: [] };
let db = loadDb();
let writing = Promise.resolve();

function loadDb() {
  try {
    const data = JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
    return { ...structuredClone(EMPTY_DB), ...data };
  } catch (err) {
    if (err.code !== "ENOENT") throw err;
    return structuredClone(EMPTY_DB);
  }
}

function save() {
  const snapshot = JSON.stringify(db);
  writing = writing.then(async () => {
    await fs.promises.mkdir(DATA_DIR, { recursive: true });
    const tmp = DB_FILE + ".tmp";
    await fs.promises.writeFile(tmp, snapshot);
    await fs.promises.rename(tmp, DB_FILE);
  }).catch(err => console.error("Failed to save database:", err));
  return writing;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

const now = () => Date.now();
const id = () => crypto.randomUUID();
const sha256 = s => crypto.createHash("sha256").update(s).digest("hex");

async function hashSecret(secret) {
  const salt = crypto.randomBytes(16);
  const hash = await scrypt(secret, salt, 64);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

async function verifySecret(secret, stored) {
  const [, saltHex, hashHex] = String(stored).split("$");
  if (!saltHex || !hashHex) return false;
  const hash = await scrypt(secret, Buffer.from(saltHex, "hex"), 64);
  return crypto.timingSafeEqual(hash, Buffer.from(hashHex, "hex"));
}

// Fixed-window rate limiter keyed by an arbitrary string.
const attempts = new Map();
function rateLimit(key, max, windowMs) {
  const t = now();
  const entry = attempts.get(key);
  if (!entry || entry.reset < t) {
    attempts.set(key, { count: 1, reset: t + windowMs });
    return;
  }
  if (++entry.count > max) throw new HttpError(429, "Too many attempts. Please wait a few minutes and try again.");
}

function str(value, { min = 0, max = 200, field = "Value" } = {}) {
  if (value === undefined || value === null) value = "";
  if (typeof value !== "string") throw new HttpError(400, `${field} must be text.`);
  const v = value.trim();
  if (v.length < min) throw new HttpError(400, min === 1 ? `${field} is required.` : `${field} must be at least ${min} characters.`);
  if (v.length > max) throw new HttpError(400, `${field} must be at most ${max} characters.`);
  return v;
}

// Like str() but keeps leading/trailing whitespace (code and expected output).
function text(value, max, field) {
  if (value === undefined || value === null) return "";
  if (typeof value !== "string") throw new HttpError(400, `${field} must be text.`);
  if (value.length > max) throw new HttpError(400, `${field} is too long.`);
  return value.replace(/\r\n/g, "\n");
}

function makeClassCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  for (;;) {
    let code = "";
    for (let i = 0; i < 6; i++) code += alphabet[crypto.randomInt(alphabet.length)];
    if (!db.classes.some(c => c.code === code)) return code;
  }
}

function clientIp(req) {
  return req.socket.remoteAddress || "unknown";
}

// ---------------------------------------------------------------------------
// Sessions
// ---------------------------------------------------------------------------
function parseCookies(req) {
  const out = {};
  for (const part of (req.headers.cookie || "").split(";")) {
    const i = part.indexOf("=");
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

function isHttps(req) {
  return req.socket.encrypted || req.headers["x-forwarded-proto"] === "https";
}

function startSession(req, res, role, userId) {
  const token = crypto.randomBytes(32).toString("base64url");
  db.sessions.push({ tokenHash: sha256(token), role, userId, expires: now() + SESSION_MS });
  const secure = isHttps(req) ? "; Secure" : "";
  res.setHeader("Set-Cookie", `sid=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_MS / 1000}${secure}`);
}

function endSession(req, res) {
  const token = parseCookies(req).sid;
  if (token) {
    const h = sha256(token);
    db.sessions = db.sessions.filter(s => s.tokenHash !== h);
  }
  res.setHeader("Set-Cookie", "sid=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0");
}

function currentUser(req) {
  const token = parseCookies(req).sid;
  if (!token) return null;
  const h = sha256(token);
  const session = db.sessions.find(s => s.tokenHash === h && s.expires > now());
  if (!session) return null;
  if (session.role === "teacher") {
    const teacher = db.teachers.find(t => t.id === session.userId);
    return teacher ? { role: "teacher", teacher } : null;
  }
  const student = db.students.find(s => s.id === session.userId);
  if (!student) return null;
  if (now() - (student.lastSeen || 0) > 60_000) { student.lastSeen = now(); save(); }
  return { role: "student", student, cls: db.classes.find(c => c.id === student.classId) };
}

function requireTeacher(ctx) {
  if (ctx.user?.role !== "teacher") throw new HttpError(401, "Please log in as a teacher.");
  return ctx.user.teacher;
}

function requireStudent(ctx) {
  if (ctx.user?.role !== "student") throw new HttpError(401, "Please join your class first.");
  return ctx.user.student;
}

function ownClass(teacher, classId) {
  const cls = db.classes.find(c => c.id === classId && c.teacherId === teacher.id);
  if (!cls) throw new HttpError(404, "Class not found.");
  return cls;
}

function ownLesson(teacher, lessonId) {
  const lesson = db.lessons.find(l => l.id === lessonId && l.teacherId === teacher.id);
  if (!lesson) throw new HttpError(404, "Lesson not found.");
  return lesson;
}

// ---------------------------------------------------------------------------
// Public views of records
// ---------------------------------------------------------------------------
const teacherView = t => ({ id: t.id, name: t.name, email: t.email });
const studentView = s => ({ id: s.id, name: s.name, avatar: s.avatar || "🙂", xp: s.xp || 0, level: s.level || 1 });
const classView = c => ({ id: c.id, name: c.name, code: c.code, createdAt: c.createdAt });

const exercisesOf = lesson => lesson.sections.filter(s => s.type === "exercise" || s.type === "question");

function lessonSummary(l) {
  return {
    id: l.id, title: l.title, summary: l.summary, spec: l.spec, published: l.published,
    classIds: l.classIds, updatedAt: l.updatedAt, createdAt: l.createdAt,
    sectionCount: l.sections.length, taskCount: exercisesOf(l).length,
  };
}

// Students never receive model solutions or the index of the right answer.
function lessonForStudent(l) {
  return {
    id: l.id, title: l.title, summary: l.summary, spec: l.spec,
    teacher: db.teachers.find(t => t.id === l.teacherId)?.name || "",
    sections: l.sections.map(s => {
      if (s.type === "exercise") { const { solution, ...rest } = s; return rest; }
      if (s.type === "question") { const { answer, explanation, ...rest } = s; return rest; }
      return s;
    }),
  };
}

function passedCount(studentId, lesson) {
  const taskIds = new Set(exercisesOf(lesson).map(s => s.id));
  return db.progress.filter(p => p.studentId === studentId && p.lessonId === lesson.id && p.passed && taskIds.has(p.sectionId)).length;
}

// ---------------------------------------------------------------------------
// Lesson validation
// ---------------------------------------------------------------------------
const SECTION_TYPES = ["text", "example", "exercise", "question"];

function sanitizeLesson(input, teacher) {
  if (!input || typeof input !== "object") throw new HttpError(400, "Lesson data is missing.");
  const sections = Array.isArray(input.sections) ? input.sections : [];
  if (sections.length > 80) throw new HttpError(400, "A lesson can have at most 80 sections.");
  const seen = new Set();
  const teacherClassIds = new Set(db.classes.filter(c => c.teacherId === teacher.id).map(c => c.id));
  return {
    title: str(input.title, { min: 1, max: 120, field: "Title" }),
    summary: str(input.summary, { max: 500, field: "Summary" }),
    spec: str(input.spec, { max: 12, field: "Spec reference" }),
    published: Boolean(input.published),
    classIds: (Array.isArray(input.classIds) ? input.classIds : []).filter(cid => teacherClassIds.has(cid)),
    sections: sections.map((s, i) => {
      if (!s || !SECTION_TYPES.includes(s.type)) throw new HttpError(400, `Section ${i + 1} has an unknown type.`);
      let sid = typeof s.id === "string" && /^[\w-]{1,40}$/.test(s.id) ? s.id : id().slice(0, 8);
      while (seen.has(sid)) sid = id().slice(0, 8);
      seen.add(sid);
      const where = `Section ${i + 1}`;
      switch (s.type) {
        case "text":
          return { id: sid, type: "text", body: text(s.body, 20000, `${where} text`) };
        case "example":
          return { id: sid, type: "example", title: str(s.title, { max: 120, field: `${where} title` }), code: text(s.code, 20000, `${where} code`) };
        case "exercise": {
          const tests = Array.isArray(s.tests) ? s.tests : [];
          if (tests.length > 20) throw new HttpError(400, `${where}: at most 20 tests.`);
          return {
            id: sid, type: "exercise",
            title: str(s.title, { max: 120, field: `${where} title` }),
            prompt: text(s.prompt, 5000, `${where} task`),
            starter: text(s.starter, 20000, `${where} starter code`),
            solution: text(s.solution, 20000, `${where} solution`),
            hint: text(s.hint, 2000, `${where} hint`),
            tests: tests.map((t, j) => ({
              input: text(t?.input, 2000, `${where} test ${j + 1} input`),
              expected: text(t?.expected, 5000, `${where} test ${j + 1} expected output`),
            })),
          };
        }
        case "question": {
          const options = (Array.isArray(s.options) ? s.options : []).map((o, j) => str(o, { min: 1, max: 300, field: `${where} option ${j + 1}` }));
          if (options.length < 2 || options.length > 6) throw new HttpError(400, `${where}: a question needs 2 to 6 options.`);
          const answer = Number(s.answer);
          if (!Number.isInteger(answer) || answer < 0 || answer >= options.length) throw new HttpError(400, `${where}: choose which option is correct.`);
          return {
            id: sid, type: "question",
            question: str(s.question, { min: 1, max: 1000, field: `${where} question` }),
            options, answer,
            explanation: str(s.explanation, { max: 1000, field: `${where} explanation` }),
          };
        }
      }
    }),
  };
}

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------
const routes = [];
const route = (method, pattern, handler) => {
  const keys = [];
  const re = new RegExp("^" + pattern.replace(/:(\w+)/g, (_, k) => { keys.push(k); return "([^/]+)"; }) + "$");
  routes.push({ method, re, keys, handler });
};

route("GET", "/api/me", ctx => {
  const u = ctx.user;
  if (!u) return { role: null, signupCodeRequired: Boolean(SIGNUP_CODE) };
  if (u.role === "teacher") return { role: "teacher", user: teacherView(u.teacher) };
  return { role: "student", user: studentView(u.student), class: u.cls ? { id: u.cls.id, name: u.cls.name } : null };
});

route("POST", "/api/teacher/register", async (ctx, req, res) => {
  rateLimit("register:" + clientIp(req), 10, 60 * 60 * 1000);
  const b = ctx.body;
  if (SIGNUP_CODE && b.signupCode !== SIGNUP_CODE) throw new HttpError(403, "That teacher sign-up code is not right. Ask your school's admin for it.");
  const name = str(b.name, { min: 1, max: 60, field: "Name" });
  const email = str(b.email, { min: 3, max: 120, field: "Email" }).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, "Enter a valid email address.");
  if (typeof b.password !== "string" || b.password.length < 8) throw new HttpError(400, "Password must be at least 8 characters.");
  if (b.password.length > 200) throw new HttpError(400, "Password is too long.");
  if (db.teachers.some(t => t.email === email)) throw new HttpError(409, "An account with that email already exists. Try logging in.");
  const teacher = { id: id(), name, email, passwordHash: await hashSecret(b.password), createdAt: now() };
  db.teachers.push(teacher);
  startSession(req, res, "teacher", teacher.id);
  await save();
  return { role: "teacher", user: teacherView(teacher) };
});

route("POST", "/api/teacher/login", async (ctx, req, res) => {
  const email = str(ctx.body.email, { max: 120, field: "Email" }).toLowerCase();
  rateLimit("login-ip:" + clientIp(req), 30, 15 * 60 * 1000);
  rateLimit("login:" + email, 10, 15 * 60 * 1000);
  const teacher = db.teachers.find(t => t.email === email);
  const ok = teacher && typeof ctx.body.password === "string" && await verifySecret(ctx.body.password, teacher.passwordHash);
  if (!ok) throw new HttpError(401, "Incorrect email or password.");
  startSession(req, res, "teacher", teacher.id);
  await save();
  return { role: "teacher", user: teacherView(teacher) };
});

route("POST", "/api/logout", async (ctx, req, res) => {
  endSession(req, res);
  await save();
  return { ok: true };
});

// --- Classes -----------------------------------------------------------------
route("GET", "/api/classes", ctx => {
  const teacher = requireTeacher(ctx);
  return db.classes.filter(c => c.teacherId === teacher.id).map(c => ({
    ...classView(c),
    studentCount: db.students.filter(s => s.classId === c.id).length,
    lessonCount: db.lessons.filter(l => l.classIds.includes(c.id)).length,
  }));
});

route("POST", "/api/classes", async ctx => {
  const teacher = requireTeacher(ctx);
  if (db.classes.filter(c => c.teacherId === teacher.id).length >= 50) throw new HttpError(400, "You can have at most 50 classes.");
  const cls = { id: id(), teacherId: teacher.id, name: str(ctx.body.name, { min: 1, max: 60, field: "Class name" }), code: makeClassCode(), createdAt: now() };
  db.classes.push(cls);
  await save();
  return { ...classView(cls), studentCount: 0, lessonCount: 0 };
});

route("GET", "/api/classes/:id", ctx => {
  const teacher = requireTeacher(ctx);
  const cls = ownClass(teacher, ctx.params.id);
  const lessons = db.lessons.filter(l => l.teacherId === teacher.id && l.classIds.includes(cls.id));
  const students = db.students.filter(s => s.classId === cls.id).map(s => ({
    ...studentView(s),
    lastSeen: s.lastSeen || s.createdAt,
    progress: Object.fromEntries(lessons.map(l => [l.id, passedCount(s.id, l)])),
  }));
  return {
    class: classView(cls),
    lessons: lessons.map(l => ({ id: l.id, title: l.title, published: l.published, taskCount: exercisesOf(l).length })),
    students,
  };
});

route("PATCH", "/api/classes/:id", async ctx => {
  const cls = ownClass(requireTeacher(ctx), ctx.params.id);
  cls.name = str(ctx.body.name, { min: 1, max: 60, field: "Class name" });
  await save();
  return classView(cls);
});

route("DELETE", "/api/classes/:id", async ctx => {
  const cls = ownClass(requireTeacher(ctx), ctx.params.id);
  const studentIds = new Set(db.students.filter(s => s.classId === cls.id).map(s => s.id));
  db.classes = db.classes.filter(c => c !== cls);
  db.students = db.students.filter(s => !studentIds.has(s.id));
  db.progress = db.progress.filter(p => !studentIds.has(p.studentId));
  db.sessions = db.sessions.filter(s => !(s.role === "student" && studentIds.has(s.userId)));
  for (const l of db.lessons) l.classIds = l.classIds.filter(c => c !== cls.id);
  await save();
  return { ok: true };
});

function classStudent(ctx) {
  const cls = ownClass(requireTeacher(ctx), ctx.params.id);
  const student = db.students.find(s => s.id === ctx.params.sid && s.classId === cls.id);
  if (!student) throw new HttpError(404, "Student not found.");
  return student;
}

route("POST", "/api/classes/:id/students/:sid/pin", async ctx => {
  const student = classStudent(ctx);
  const pin = String(ctx.body.pin ?? "");
  if (!/^\d{4}$/.test(pin)) throw new HttpError(400, "The PIN must be 4 digits.");
  student.pinHash = await hashSecret(pin);
  db.sessions = db.sessions.filter(s => !(s.role === "student" && s.userId === student.id));
  await save();
  return { ok: true };
});

route("DELETE", "/api/classes/:id/students/:sid", async ctx => {
  const student = classStudent(ctx);
  db.students = db.students.filter(s => s !== student);
  db.progress = db.progress.filter(p => p.studentId !== student.id);
  db.sessions = db.sessions.filter(s => !(s.role === "student" && s.userId === student.id));
  await save();
  return { ok: true };
});

route("GET", "/api/classes/:id/students/:sid/lessons/:lid", ctx => {
  const student = classStudent(ctx);
  const lesson = ownLesson(ctx.user.teacher, ctx.params.lid);
  return {
    student: studentView(student),
    lesson: { id: lesson.id, title: lesson.title, sections: exercisesOf(lesson) },
    progress: db.progress.filter(p => p.studentId === student.id && p.lessonId === lesson.id),
  };
});

// --- Lessons (teacher) -------------------------------------------------------
route("GET", "/api/lessons", ctx => {
  const teacher = requireTeacher(ctx);
  return db.lessons.filter(l => l.teacherId === teacher.id).sort((a, b) => b.updatedAt - a.updatedAt).map(lessonSummary);
});

route("POST", "/api/lessons", async ctx => {
  const teacher = requireTeacher(ctx);
  if (db.lessons.filter(l => l.teacherId === teacher.id).length >= 300) throw new HttpError(400, "You can have at most 300 lessons.");
  const lesson = { id: id(), teacherId: teacher.id, ...sanitizeLesson(ctx.body, teacher), createdAt: now(), updatedAt: now() };
  db.lessons.push(lesson);
  await save();
  return lesson;
});

route("GET", "/api/lessons/:id", ctx => ownLesson(requireTeacher(ctx), ctx.params.id));

route("PUT", "/api/lessons/:id", async ctx => {
  const teacher = requireTeacher(ctx);
  const lesson = ownLesson(teacher, ctx.params.id);
  Object.assign(lesson, sanitizeLesson(ctx.body, teacher), { updatedAt: now() });
  await save();
  return lesson;
});

route("DELETE", "/api/lessons/:id", async ctx => {
  const lesson = ownLesson(requireTeacher(ctx), ctx.params.id);
  db.lessons = db.lessons.filter(l => l !== lesson);
  db.progress = db.progress.filter(p => p.lessonId !== lesson.id);
  await save();
  return { ok: true };
});

// --- Students ----------------------------------------------------------------
route("POST", "/api/student/join", async (ctx, req, res) => {
  rateLimit("join-ip:" + clientIp(req), 40, 15 * 60 * 1000);
  const code = str(ctx.body.code, { min: 1, max: 12, field: "Class code" }).toUpperCase().replace(/\s/g, "");
  const name = str(ctx.body.name, { min: 1, max: 30, field: "Name" }).replace(/\s+/g, " ");
  const pin = String(ctx.body.pin ?? "");
  if (!/^\d{4}$/.test(pin)) throw new HttpError(400, "Your PIN must be 4 digits.");
  const cls = db.classes.find(c => c.code === code);
  if (!cls) throw new HttpError(404, "No class has that code. Check it with your teacher.");
  rateLimit(`join:${cls.id}:${name.toLowerCase()}`, 8, 15 * 60 * 1000);
  let student = db.students.find(s => s.classId === cls.id && s.name.toLowerCase() === name.toLowerCase());
  if (student) {
    if (!await verifySecret(pin, student.pinHash)) throw new HttpError(401, "That name is already in this class and the PIN doesn't match. If it's you, ask your teacher to reset your PIN.");
  } else {
    if (db.students.filter(s => s.classId === cls.id).length >= 200) throw new HttpError(400, "This class is full.");
    student = { id: id(), classId: cls.id, name, pinHash: await hashSecret(pin), xp: 0, level: 1, avatar: "🙂", createdAt: now(), lastSeen: now() };
    db.students.push(student);
  }
  startSession(req, res, "student", student.id);
  await save();
  return { role: "student", user: studentView(student), class: { id: cls.id, name: cls.name } };
});

function assignedLesson(student, lessonId) {
  const lesson = db.lessons.find(l => l.id === lessonId && l.published && l.classIds.includes(student.classId));
  if (!lesson) throw new HttpError(404, "Lesson not found.");
  return lesson;
}

route("GET", "/api/student/lessons", ctx => {
  const student = requireStudent(ctx);
  return db.lessons
    .filter(l => l.published && l.classIds.includes(student.classId))
    .sort((a, b) => a.createdAt - b.createdAt)
    .map(l => ({
      id: l.id, title: l.title, summary: l.summary, spec: l.spec,
      taskCount: exercisesOf(l).length, passed: passedCount(student.id, l),
    }));
});

route("GET", "/api/student/lessons/:id", ctx => {
  const student = requireStudent(ctx);
  const lesson = assignedLesson(student, ctx.params.id);
  const progress = {};
  for (const p of db.progress) {
    if (p.studentId === student.id && p.lessonId === lesson.id) progress[p.sectionId] = { passed: p.passed, code: p.code, choice: p.choice };
  }
  return { lesson: lessonForStudent(lesson), progress };
});

route("POST", "/api/student/progress", async ctx => {
  const student = requireStudent(ctx);
  const lesson = assignedLesson(student, String(ctx.body.lessonId || ""));
  const section = lesson.sections.find(s => s.id === ctx.body.sectionId);
  if (!section || (section.type !== "exercise" && section.type !== "question")) throw new HttpError(404, "Task not found.");

  let passed;
  const entry = { code: undefined, choice: undefined };
  if (section.type === "question") {
    entry.choice = Number(ctx.body.choice);
    passed = entry.choice === section.answer;
  } else {
    // Tests run in the student's browser; the server records the result.
    entry.code = text(ctx.body.code, 20000, "Code");
    passed = Boolean(ctx.body.passed);
  }

  let record = db.progress.find(p => p.studentId === student.id && p.lessonId === lesson.id && p.sectionId === section.id);
  if (!record) {
    record = { studentId: student.id, lessonId: lesson.id, sectionId: section.id, passed: false, attempts: 0 };
    db.progress.push(record);
  }
  record.attempts++;
  record.updatedAt = now();
  // Once a task is passed, a later failing attempt doesn't replace the passing work.
  if (passed || !record.passed) {
    record.passed = passed;
    if (entry.code !== undefined) record.code = entry.code;
    if (entry.choice !== undefined) record.choice = entry.choice;
  }
  const firstPass = passed && !record.passedAt;
  if (firstPass) record.passedAt = now();
  await save();
  const result = { passed: record.passed, firstPass };
  if (section.type === "question") {
    result.answer = section.answer;
    result.explanation = section.explanation;
  }
  return result;
});

route("POST", "/api/student/profile", async ctx => {
  const student = requireStudent(ctx);
  const xp = Number(ctx.body.xp), level = Number(ctx.body.level);
  if (Number.isFinite(xp)) student.xp = Math.max(0, Math.min(10_000_000, Math.round(xp)));
  if (Number.isFinite(level)) student.level = Math.max(1, Math.min(1000, Math.round(level)));
  if (typeof ctx.body.avatar === "string" && ctx.body.avatar.length <= 8) student.avatar = ctx.body.avatar;
  await save();
  return studentView(student);
});

route("GET", "/api/leaderboard", ctx => {
  let classId;
  if (ctx.user?.role === "student") classId = ctx.user.student.classId;
  else if (ctx.user?.role === "teacher") classId = ownClass(ctx.user.teacher, String(ctx.query.get("classId") || "")).id;
  else throw new HttpError(401, "Join a class to see its leaderboard.");
  const cls = db.classes.find(c => c.id === classId);
  return {
    class: { id: cls.id, name: cls.name },
    players: db.students.filter(s => s.classId === classId).map(studentView).sort((a, b) => b.xp - a.xp).slice(0, 100),
  };
});

// ---------------------------------------------------------------------------
// HTTP plumbing
// ---------------------------------------------------------------------------
const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png",
  ".ico": "image/x-icon", ".wasm": "application/wasm", ".zip": "application/zip", ".map": "application/json",
  ".txt": "text/plain; charset=utf-8", ".webmanifest": "application/manifest+json",
};

function setCommonHeaders(res) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "same-origin");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  // Cross-origin isolation lets the Python runner pause for input() in a worker.
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
  res.setHeader("Cross-Origin-Embedder-Policy", "credentialless");
}

function sendJson(res, status, body) {
  const data = JSON.stringify(body);
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(data);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", chunk => {
      size += chunk.length;
      if (size > MAX_BODY) { reject(new HttpError(413, "That's too much data to save in one go.")); req.destroy(); return; }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

async function handleApi(req, res, url) {
  const match = routes.find(r => r.method === req.method && r.re.test(url.pathname));
  if (!match) {
    const exists = routes.some(r => r.re.test(url.pathname));
    throw new HttpError(exists ? 405 : 404, exists ? "Method not allowed." : "Not found.");
  }
  if (req.method !== "GET") {
    // Block cross-site requests: browsers send Origin on POST/PUT/PATCH/DELETE.
    const origin = req.headers.origin;
    if (origin && new URL(origin).host !== req.headers.host) throw new HttpError(403, "Cross-site request blocked.");
  }
  let body = {};
  if (req.method === "POST" || req.method === "PUT" || req.method === "PATCH") {
    const raw = await readBody(req);
    if (raw) {
      if (!String(req.headers["content-type"] || "").startsWith("application/json")) throw new HttpError(415, "Send JSON.");
      try { body = JSON.parse(raw); } catch { throw new HttpError(400, "Invalid JSON."); }
      if (!body || typeof body !== "object" || Array.isArray(body)) throw new HttpError(400, "Invalid request body.");
    }
  }
  const [, ...values] = url.pathname.match(match.re);
  const params = Object.fromEntries(match.keys.map((k, i) => [k, decodeURIComponent(values[i])]));
  const ctx = { params, body, query: url.searchParams, user: currentUser(req) };
  const result = await match.handler(ctx, req, res);
  sendJson(res, 200, result);
}

function serveFile(req, res, filePath, cacheControl) {
  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
      res.end('<!doctype html><meta charset="utf-8"><title>Not found</title><p>Page not found. <a href="/">Go home</a></p>');
      return;
    }
    const etag = `W/"${stat.size.toString(16)}-${stat.mtimeMs.toString(16)}"`;
    if (req.headers["if-none-match"] === etag) { res.writeHead(304, { ETag: etag }); res.end(); return; }
    res.writeHead(200, {
      "Content-Type": TYPES[path.extname(filePath).toLowerCase()] || "application/octet-stream",
      "Content-Length": stat.size,
      "Cache-Control": cacheControl,
      ETag: etag,
    });
    if (req.method === "HEAD") { res.end(); return; }
    fs.createReadStream(filePath).pipe(res);
  });
}

// Resolves a URL path inside a directory, refusing anything that escapes it.
function safeJoin(dir, urlPath) {
  const p = path.normalize(path.join(dir, decodeURIComponent(urlPath)));
  return p === dir || p.startsWith(dir + path.sep) ? p : null;
}

function handleStatic(req, res, url) {
  if (req.method !== "GET" && req.method !== "HEAD") { res.writeHead(405); res.end(); return; }
  let pathname = url.pathname;
  if (pathname.startsWith("/pyodide/")) {
    const file = safeJoin(PYODIDE_DIR, pathname.slice("/pyodide/".length));
    if (!file) { res.writeHead(400); res.end(); return; }
    return serveFile(req, res, file, "public, max-age=604800");
  }
  if (pathname.endsWith("/")) pathname += "index.html";
  const file = safeJoin(PUBLIC_DIR, pathname);
  if (!file) { res.writeHead(400); res.end(); return; }
  serveFile(req, res, file, "no-cache");
}

const server = http.createServer(async (req, res) => {
  setCommonHeaders(res);
  let url;
  try {
    url = new URL(req.url, "http://localhost");
  } catch {
    res.writeHead(400); res.end(); return;
  }
  if (!url.pathname.startsWith("/api/")) {
    try { handleStatic(req, res, url); } catch { res.writeHead(400); res.end(); }
    return;
  }
  try {
    await handleApi(req, res, url);
  } catch (err) {
    if (err instanceof HttpError) sendJson(res, err.status, { error: err.message });
    else { console.error(err); sendJson(res, 500, { error: "Something went wrong on the server." }); }
  }
});

// Drop expired sessions and stale rate-limit entries every hour.
setInterval(() => {
  const t = now();
  const before = db.sessions.length;
  db.sessions = db.sessions.filter(s => s.expires > t);
  if (db.sessions.length !== before) save();
  for (const [k, v] of attempts) if (v.reset < t) attempts.delete(k);
}, 60 * 60 * 1000).unref();

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`CSGame running at http://localhost:${PORT}`);
    console.log(fs.existsSync(path.join(PYODIDE_DIR, "pyodide.js"))
      ? "Python: serving Pyodide locally from node_modules."
      : "Python: Pyodide not installed locally (run `npm install`); browsers will load it from the jsDelivr CDN.");
    if (!SIGNUP_CODE) console.log("Teacher sign-up is open to anyone. Set TEACHER_SIGNUP_CODE to require a code.");
  });
}

module.exports = { server };
