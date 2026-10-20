// Cookie sessions for teachers and students, stored in the database.
"use strict";

const crypto = require("node:crypto");
const { db, save } = require("./store");
const { HttpError } = require("./security");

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

function startSession(req, res, role, userId) {
  const token = crypto.randomBytes(32).toString("base64url");
  db.sessions.push({ tokenHash: sha256(token), role, userId, expires: Date.now() + SESSION_MS });
  res.cookie("sid", token, { httpOnly: true, sameSite: "lax", path: "/", maxAge: SESSION_MS, secure: req.secure || req.get("x-forwarded-proto") === "https" });
}

function endSession(req, res) {
  const token = parseCookies(req).sid;
  if (token) {
    const h = sha256(token);
    db.sessions = db.sessions.filter(s => s.tokenHash !== h);
  }
  res.clearCookie("sid", { httpOnly: true, sameSite: "lax", path: "/" });
}

// Middleware: sets req.user to { role: "teacher", teacher } or { role: "student", student, classes }.
function loadUser(req, res, next) {
  req.user = null;
  const token = parseCookies(req).sid;
  if (token) {
    const h = sha256(token);
    const session = db.sessions.find(s => s.tokenHash === h && s.expires > Date.now());
    if (session?.role === "teacher") {
      const teacher = db.teachers.find(t => t.id === session.userId);
      if (teacher) req.user = { role: "teacher", teacher };
    } else if (session?.role === "student") {
      const student = db.students.find(s => s.id === session.userId);
      if (student) {
        if (Date.now() - (student.lastSeen || 0) > 60_000) { student.lastSeen = Date.now(); save(); }
        req.user = { role: "student", student, classes: db.classes.filter(c => (student.classIds || []).includes(c.id)) };
      }
    }
  }
  res.locals.user = req.user;
  next();
}

function requireTeacher(req) {
  if (req.user?.role !== "teacher") throw new HttpError(401, "Please log in as a teacher.");
  return req.user.teacher;
}

function requireStudent(req) {
  if (req.user?.role !== "student") throw new HttpError(401, "Please join your class first.");
  return req.user.student;
}

// Drop expired sessions every hour.
setInterval(() => {
  const before = db.sessions.length;
  db.sessions = db.sessions.filter(s => s.expires > Date.now());
  if (db.sessions.length !== before) save();
}, 60 * 60 * 1000).unref();

module.exports = { startSession, endSession, loadUser, requireTeacher, requireStudent };
