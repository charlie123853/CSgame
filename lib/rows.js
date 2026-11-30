// Turns database rows (snake_case columns) into the objects the rest of the app uses.
"use strict";

const { json } = require("./db");

const TEACHER_COLUMNS = "id, name, email, password_hash, created_at, last_seen";
// Everything except the profile and lessons blobs, which are only loaded for the student themselves.
const STUDENT_COLUMNS = "id, username, name, password_hash, xp, level, avatar, created_at, last_seen, email, email_verified";

const teacherRow = r => ({ id: r.id, name: r.name, email: r.email, passwordHash: r.password_hash, createdAt: r.created_at, lastSeen: Number(r.last_seen) || 0 });

const studentRow = r => ({
  id: r.id, username: r.username, name: r.name, passwordHash: r.password_hash,
  xp: r.xp, level: r.level, avatar: r.avatar, createdAt: r.created_at, lastSeen: r.last_seen,
  email: r.email ?? null, emailVerified: r.email_verified === undefined ? true : Boolean(r.email_verified),
  ...("profile" in r ? { profile: json(r.profile), lessons: json(r.lessons) } : {}),
});

const classRow = r => ({ id: r.id, teacherId: r.teacher_id, name: r.name, code: r.code, createdAt: r.created_at });

const lessonRow = (r, classIds = []) => ({
  id: r.id, teacherId: r.teacher_id, title: r.title, summary: r.summary, spec: r.spec, published: Boolean(r.published),
  classIds, sections: json(r.sections) || [], createdAt: r.created_at, updatedAt: r.updated_at,
});

const progressRow = r => ({
  studentId: r.student_id, lessonId: r.lesson_id, sectionId: r.section_id, passed: Boolean(r.passed), attempts: r.attempts,
  code: r.code ?? undefined, choice: r.choice ?? undefined, passedAt: r.passed_at ?? undefined, updatedAt: r.updated_at,
});

module.exports = { TEACHER_COLUMNS, STUDENT_COLUMNS, teacherRow, studentRow, classRow, lessonRow, progressRow };
