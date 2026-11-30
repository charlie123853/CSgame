// Cookie sessions for teachers and students, stored in the database.
"use strict";

const crypto = require("node:crypto");
const db = require("./db");
const { HttpError } = require("./security");
const { teacherRow, studentRow, classRow, TEACHER_COLUMNS, STUDENT_COLUMNS } = require("./rows");

const SESSION_MS = 30 * 24 * 60 * 60 * 1000;
const sha256 = s => crypto.createHash("sha256").update(s).digest("hex");

function parseCookies(req) {
  const out = {};
  for (const part of (req.headers.cookie || "").split(";")) {
    const i = part.indexOf("=");
    if (i > 0) {
      try { out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim()); } catch {}
    }
  }
  return out;
}

async function startSession(req, res, role, userId) {
  const token = crypto.randomBytes(32).toString("base64url");
  await db.query("INSERT INTO sessions (token_hash, role, user_id, expires) VALUES (?, ?, ?, ?)", [sha256(token), role, userId, Date.now() + SESSION_MS]);
  res.cookie("sid", token, { httpOnly: true, sameSite: "lax", path: "/", maxAge: SESSION_MS, secure: req.secure || req.get("x-forwarded-proto") === "https" });
}

async function endSession(req, res) {
  const token = parseCookies(req).sid;
  if (token) await db.query("DELETE FROM sessions WHERE token_hash = ?", [sha256(token)]);
  res.clearCookie("sid", { httpOnly: true, sameSite: "lax", path: "/" });
}

// Signs a student out everywhere (after a teacher resets their password).
const endStudentSessions = studentId => db.query("DELETE FROM sessions WHERE role = 'student' AND user_id = ?", [studentId]);

// The classes a student is in, oldest membership first.
async function classesOf(studentId) {
  const rows = await db.query(
    "SELECT c.* FROM classes c JOIN class_members m ON m.class_id = c.id WHERE m.student_id = ? ORDER BY m.joined_at, c.name", [studentId]);
  return rows.map(classRow);
}

// Middleware: sets req.user to { role: "teacher", teacher } or { role: "student", student, classes }.
// student.classIds lists the classes they're in.
async function loadUser(req, res, next) {
  try {
    req.user = null;
    const token = parseCookies(req).sid;
    const session = token && await db.one("SELECT role, user_id FROM sessions WHERE token_hash = ? AND expires > ?", [sha256(token), Date.now()]);
    if (session?.role === "teacher") {
      const row = await db.one(`SELECT ${TEACHER_COLUMNS} FROM teachers WHERE id = ?`, [session.user_id]);
      if (row) {
        const teacher = teacherRow(row);
        // When they were last here, for reminder emails (lib/reminders.js). Saved at most once a minute.
        if (Date.now() - teacher.lastSeen > 60_000) {
          teacher.lastSeen = Date.now();
          await db.query("UPDATE teachers SET last_seen = ? WHERE id = ?", [teacher.lastSeen, teacher.id]);
        }
        req.user = { role: "teacher", teacher };
      }
    } else if (session?.role === "student") {
      const row = await db.one(`SELECT ${STUDENT_COLUMNS}, profile, lessons FROM students WHERE id = ?`, [session.user_id]);
      if (row) {
        const student = studentRow(row);
        if (Date.now() - student.lastSeen > 60_000) {
          student.lastSeen = Date.now();
          await db.query("UPDATE students SET last_seen = ? WHERE id = ?", [student.lastSeen, student.id]);
        }
        const classes = await classesOf(student.id);
        student.classIds = classes.map(c => c.id);
        req.user = { role: "student", student, classes };
      }
    }
    res.locals.user = req.user;
    next();
  } catch (err) {
    next(err);
  }
}

function requireTeacher(req) {
  if (req.user?.role !== "teacher") throw new HttpError(401, "Please log in as a teacher.");
  return req.user.teacher;
}

function requireStudent(req) {
  if (req.user?.role !== "student") throw new HttpError(401, "Please log in first.");
  return req.user.student;
}

// Drop expired sessions every hour.
setInterval(() => {
  db.query("DELETE FROM sessions WHERE expires <= ?", [Date.now()]).catch(() => {});
}, 60 * 60 * 1000).unref();

module.exports = { startSession, endSession, endStudentSessions, loadUser, requireTeacher, requireStudent, classesOf };
