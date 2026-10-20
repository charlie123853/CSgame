// One-off import of data/db.json (where CSGame kept everything before it used MySQL) into the database.
// Runs when the server connects, only if the file exists, it hasn't been imported before and the database
// has no accounts yet. The file itself is left alone as a backup.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const db = require("./db");

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "..", "data");
const FILE = path.join(DATA_DIR, "db.json");

// Students used to join one class with a name and a 4-digit PIN. They became accounts with a username
// and password, and can be in several classes. Old records become accounts whose password is their old
// PIN, so nobody is locked out.
function upgradePinStudents(students) {
  const taken = new Set(students.filter(s => s.username).map(s => s.username.toLowerCase()));
  let changed = 0;
  for (const s of students) {
    if (s.username) continue;
    const base = (s.name || "student").toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 16).padEnd(3, "0");
    let username = base;
    for (let n = 2; taken.has(username); n++) username = base + n;
    taken.add(username);
    s.username = username;
    s.passwordHash = s.pinHash;
    s.classIds = s.classId ? [s.classId] : [];
    changed++;
  }
  return changed;
}

async function insertAll(tx, table, columns, rows) {
  for (let i = 0; i < rows.length; i += 200) {
    await tx.query(`INSERT INTO ${table} (${columns.join(", ")}) VALUES ?`, [rows.slice(i, i + 200)]);
  }
  return rows.length;
}

async function importJsonFile() {
  if (!fs.existsSync(FILE)) return;
  if (await db.one("SELECT 1 FROM settings WHERE name = 'importedJson'")) return;
  const { n } = await db.one("SELECT (SELECT COUNT(*) FROM teachers) + (SELECT COUNT(*) FROM students) AS n");
  if (n > 0) {
    await db.query("INSERT IGNORE INTO settings (name, value) VALUES ('importedJson', ?)", [`skipped ${new Date().toISOString()}: the database already had accounts`]);
    console.log(`Found ${FILE}, but the database already has accounts, so it wasn't imported.`);
    return;
  }

  const data = JSON.parse(fs.readFileSync(FILE, "utf8"));
  const list = key => (Array.isArray(data[key]) ? data[key] : []);
  const teachers = list("teachers"), students = list("students");
  const upgraded = upgradePinStudents(students);
  const now = Date.now();

  // Old files can point at records that no longer exist; those rows are skipped.
  const teacherIds = new Set(teachers.map(t => t.id));
  const classes = list("classes").filter(c => teacherIds.has(c.teacherId));
  const classIds = new Set(classes.map(c => c.id));
  const studentIds = new Set(students.map(s => s.id));
  const lessons = list("lessons").filter(l => teacherIds.has(l.teacherId));
  const lessonIds = new Set(lessons.map(l => l.id));
  const userIds = { teacher: teacherIds, student: studentIds };

  const counts = await db.transaction(async tx => {
    // Claiming the marker first means a second server starting at the same moment waits, then skips.
    await tx.query("INSERT INTO settings (name, value) VALUES ('importedJson', ?)", [`${FILE} at ${new Date(now).toISOString()}`]);
    if (data.settings?.teacherCode) await tx.query("INSERT IGNORE INTO settings (name, value) VALUES ('teacherCode', ?)", [String(data.settings.teacherCode)]);
    return {
      teachers: await insertAll(tx, "teachers", ["id", "name", "email", "password_hash", "created_at"],
        teachers.map(t => [t.id, String(t.name).slice(0, 60), String(t.email).toLowerCase(), t.passwordHash, t.createdAt || now])),
      classes: await insertAll(tx, "classes", ["id", "teacher_id", "name", "code", "created_at"],
        classes.map(c => [c.id, c.teacherId, String(c.name).slice(0, 60), c.code, c.createdAt || now])),
      students: await insertAll(tx, "students", ["id", "username", "name", "password_hash", "xp", "level", "avatar", "profile", "lessons", "created_at", "last_seen"],
        students.map(s => [s.id, s.username, String(s.name || s.username).slice(0, 60), s.passwordHash, Math.round(s.xp || 0), s.level || 1, String(s.avatar || "🙂").slice(0, 16),
          s.profile ? JSON.stringify(s.profile) : null, s.lessons ? JSON.stringify(s.lessons) : null, s.createdAt || now, s.lastSeen || s.createdAt || now])),
      memberships: await insertAll(tx, "class_members", ["class_id", "student_id", "joined_at"],
        students.flatMap(s => [...new Set(s.classIds || [])].filter(c => classIds.has(c)).map(c => [c, s.id, s.createdAt || now]))),
      lessons: await insertAll(tx, "lessons", ["id", "teacher_id", "title", "summary", "spec", "published", "sections", "created_at", "updated_at"],
        lessons.map(l => [l.id, l.teacherId, l.title, l.summary || "", l.spec || "", l.published ? 1 : 0, JSON.stringify(l.sections || []), l.createdAt || now, l.updatedAt || now])),
      assignments: await insertAll(tx, "lesson_classes", ["lesson_id", "class_id"],
        lessons.flatMap(l => [...new Set(l.classIds || [])].filter(c => classIds.has(c)).map(c => [l.id, c]))),
      progress: await insertAll(tx, "progress", ["student_id", "lesson_id", "section_id", "passed", "attempts", "code", "choice", "passed_at", "updated_at"],
        list("progress").filter(p => studentIds.has(p.studentId) && lessonIds.has(p.lessonId))
          .map(p => [p.studentId, p.lessonId, p.sectionId, p.passed ? 1 : 0, p.attempts || 0, p.code ?? null, p.choice ?? null, p.passedAt ?? null, p.updatedAt || now])),
      sessions: await insertAll(tx, "sessions", ["token_hash", "role", "user_id", "expires"],
        list("sessions").filter(s => s.expires > now && userIds[s.role]?.has(s.userId)).map(s => [s.tokenHash, s.role, s.userId, s.expires])),
    };
  });

  console.log(`Imported ${FILE} into the database: ${counts.teachers} teachers, ${counts.students} students, ${counts.classes} classes, ` +
    `${counts.lessons} lessons. The file is kept as a backup.`);
  if (upgraded) console.log(`${upgraded} student${upgraded === 1 ? "" : "s"} who joined with a PIN now log in with a username made from their name, and their PIN as the password.`);
}

module.exports = { importJsonFile, upgradePinStudents };
