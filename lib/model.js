// Lookups, public views of records and lesson validation, shared by the API and the pages.
"use strict";

const crypto = require("node:crypto");
const db = require("./db");
const { HttpError, str, text } = require("./security");
const { STUDENT_COLUMNS, studentRow, classRow, lessonRow } = require("./rows");
const { studentReport } = require("./reports");
const { weekKey } = require("../public/js/progress-merge.js");

const newId = () => crypto.randomUUID();

const teacherView = t => ({ id: t.id, name: t.name, email: t.email });
const studentView = s => ({ id: s.id, username: s.username, name: s.name, avatar: s.avatar || "🙂", xp: s.xp || 0, level: s.level || 1 });
const inClass = (student, classId) => (student.classIds || []).includes(classId);

// The same level curve as the browser (catalog/common.js): level L needs 50 × L × (L − 1) XP.
function levelOf(xp) {
  let level = 1;
  while (xp >= 50 * (level + 1) * level) level++;
  return level;
}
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
    teacher: l.teacherName || "",
    sections: l.sections.map(s => {
      if (s.type === "exercise") { const { solution, ...rest } = s; return rest; }
      if (s.type === "question") { const { answer, explanation, ...rest } = s; return rest; }
      return s;
    }),
  };
}

// Lesson rows with the classes each one is set for.
async function withClassIds(rows) {
  if (!rows.length) return [];
  const links = await db.query("SELECT lesson_id, class_id FROM lesson_classes WHERE lesson_id IN (?)", [rows.map(r => r.id)]);
  const byLesson = new Map(rows.map(r => [r.id, []]));
  for (const link of links) byLesson.get(link.lesson_id).push(link.class_id);
  return rows.map(r => lessonRow(r, byLesson.get(r.id)));
}

// How many of each lesson's current tasks a student has passed, from (student_id, lesson_id, section_id) rows.
function passedCounter(rows, lessons) {
  const tasks = new Map(lessons.map(l => [l.id, new Set(exercisesOf(l).map(s => s.id))]));
  const counts = new Map();
  for (const r of rows) {
    if (!tasks.get(r.lesson_id)?.has(r.section_id)) continue;
    const key = `${r.student_id}:${r.lesson_id}`;
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return (studentId, lessonId) => counts.get(`${studentId}:${lessonId}`) || 0;
}

async function ownClass(teacher, classId) {
  const row = await db.one("SELECT * FROM classes WHERE id = ? AND teacher_id = ?", [classId, teacher.id]);
  if (!row) throw new HttpError(404, "Class not found.");
  return classRow(row);
}

async function ownLesson(teacher, lessonId) {
  const [lesson] = await withClassIds(await db.query("SELECT * FROM lessons WHERE id = ? AND teacher_id = ?", [lessonId, teacher.id]));
  if (!lesson) throw new HttpError(404, "Lesson not found.");
  return lesson;
}

const IN_STUDENTS_CLASSES = "SELECT lc.lesson_id FROM lesson_classes lc JOIN class_members cm ON cm.class_id = lc.class_id WHERE cm.student_id = ?";

// A published lesson set for one of the student's classes.
async function assignedLesson(student, lessonId) {
  const row = await db.one(
    `SELECT l.*, t.name AS teacher_name FROM lessons l JOIN teachers t ON t.id = l.teacher_id
     WHERE l.id = ? AND l.published = 1 AND l.id IN (${IN_STUDENTS_CLASSES})`, [lessonId, student.id]);
  if (!row) throw new HttpError(404, "Lesson not found.");
  return { ...lessonRow(row), teacherName: row.teacher_name };
}

async function studentLessons(student) {
  const lessons = await withClassIds(await db.query(
    `SELECT * FROM lessons WHERE published = 1 AND id IN (${IN_STUDENTS_CLASSES}) ORDER BY created_at, id`, [student.id]));
  if (!lessons.length) return [];
  const passed = passedCounter(await db.query(
    "SELECT student_id, lesson_id, section_id FROM progress WHERE student_id = ? AND passed = 1 AND lesson_id IN (?)", [student.id, lessons.map(l => l.id)]), lessons);
  return lessons.map(l => ({
    id: l.id, title: l.title, summary: l.summary, spec: l.spec, taskCount: exercisesOf(l).length, passed: passed(student.id, l.id),
    classIds: l.classIds.filter(c => inClass(student, c)),
  }));
}

async function studentProgress(student, lesson) {
  const rows = await db.query("SELECT section_id, passed, code, choice FROM progress WHERE student_id = ? AND lesson_id = ?", [student.id, lesson.id]);
  return Object.fromEntries(rows.map(r => [r.section_id, { passed: Boolean(r.passed), code: r.code ?? undefined, choice: r.choice ?? undefined }]));
}

async function teacherClasses(teacher) {
  const rows = await db.query(
    `SELECT c.*, (SELECT COUNT(*) FROM class_members m WHERE m.class_id = c.id) AS student_count,
       (SELECT COUNT(*) FROM lesson_classes lc WHERE lc.class_id = c.id) AS lesson_count
     FROM classes c WHERE c.teacher_id = ? ORDER BY c.created_at, c.id`, [teacher.id]);
  return rows.map(r => ({ ...classView(classRow(r)), studentCount: r.student_count, lessonCount: r.lesson_count }));
}

async function teacherLessons(teacher) {
  const lessons = await withClassIds(await db.query("SELECT * FROM lessons WHERE teacher_id = ? ORDER BY updated_at DESC, id", [teacher.id]));
  return lessons.map(lessonSummary);
}

async function classDetail(teacher, cls) {
  const lessons = (await db.query(
    "SELECT l.* FROM lessons l JOIN lesson_classes lc ON lc.lesson_id = l.id WHERE lc.class_id = ? AND l.teacher_id = ? ORDER BY l.created_at, l.id",
    [cls.id, teacher.id])).map(r => lessonRow(r));
  const rows = await db.query(`SELECT ${STUDENT_COLUMNS}, profile FROM students JOIN class_members m ON m.student_id = students.id WHERE m.class_id = ?`, [cls.id]);
  const passed = lessons.length ? passedCounter(await db.query(
    `SELECT p.student_id, p.lesson_id, p.section_id FROM progress p JOIN class_members m ON m.student_id = p.student_id
     WHERE m.class_id = ? AND p.passed = 1 AND p.lesson_id IN (?)`, [cls.id, lessons.map(l => l.id)]), lessons) : () => 0;
  return {
    class: classView(cls),
    lessons: lessons.map(l => ({ id: l.id, title: l.title, published: l.published, taskCount: exercisesOf(l).length })),
    students: rows.map(r => ({ s: studentRow(r), profile: db.json(r.profile) })).map(({ s, profile }) => ({
      ...studentView(s),
      lastSeen: s.lastSeen || s.createdAt,
      progress: Object.fromEntries(lessons.map(l => [l.id, passed(s.id, l.id)])),
      // Exam practice marks and game scores, from the progress their browser saves.
      report: studentReport(profile),
    })),
  };
}

// Each student's best score in one game, read from the progress their browser saves to their account.
async function gameScores(classId, gameId) {
  const rows = await db.query(
    "SELECT students.id, name, avatar, xp, level, profile FROM students JOIN class_members m ON m.student_id = students.id WHERE m.class_id = ?", [classId]);
  return rows.map(r => {
    const best = Number(db.json(r.profile)?.games?.[gameId]?.best);
    return { id: r.id, name: r.name, avatar: r.avatar || "🙂", xp: r.xp, level: r.level, best: Number.isFinite(best) && best > 0 ? Math.round(best) : 0 };
  }).sort((a, b) => b.best - a.best || a.name.localeCompare(b.name));
}

// This week's XP for everyone in a class (the weekly league), highest first. A student's week comes
// from their saved progress (profile.week); a week other than this one counts as nothing yet.
const thisWeek = () => weekKey(new Date().toLocaleDateString("en-CA", { timeZone: "Europe/London" }));
async function weekScores(classId) {
  const week = thisWeek();
  const rows = await db.query(
    "SELECT students.id, name, avatar, xp, level, profile FROM students JOIN class_members m ON m.student_id = students.id WHERE m.class_id = ?", [classId]);
  return rows.map(r => {
    const w = db.json(r.profile)?.week;
    const xp = w && w.id === week ? Math.max(0, Math.round(Number(w.xp) || 0)) : 0;
    return { id: r.id, name: r.name, avatar: r.avatar || "🙂", level: r.level, totalXp: r.xp, weekXp: xp };
  }).sort((a, b) => b.weekXp - a.weekXp || a.name.localeCompare(b.name));
}

// A class leaderboard: by XP this week (by: "week"), by all-time XP, or by best score in one game.
async function leaderboard(classId, gameId = null, { by = "all" } = {}) {
  const cls = await db.one("SELECT id, name FROM classes WHERE id = ?", [classId]);
  if (by === "week" && !gameId) {
    const players = (await weekScores(classId)).filter(p => p.weekXp > 0).slice(0, 100);
    return { class: { id: cls.id, name: cls.name }, week: thisWeek(), players };
  }
  if (gameId) {
    const players = (await gameScores(classId, gameId)).filter(p => p.best > 0).slice(0, 100);
    return { class: { id: cls.id, name: cls.name }, game: gameId, players };
  }
  const rows = await db.query(
    `SELECT ${STUDENT_COLUMNS} FROM students JOIN class_members m ON m.student_id = students.id WHERE m.class_id = ? ORDER BY xp DESC, name LIMIT 100`, [classId]);
  return { class: { id: cls.id, name: cls.name }, players: rows.map(studentRow).map(studentView) };
}

// Saves a lesson and the classes it's set for.
async function writeLesson(lesson, { isNew }) {
  const fields = [lesson.title, lesson.summary, lesson.spec, lesson.published ? 1 : 0, JSON.stringify(lesson.sections), lesson.updatedAt];
  await db.transaction(async tx => {
    if (isNew) {
      await tx.query("INSERT INTO lessons (title, summary, spec, published, sections, updated_at, id, teacher_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [...fields, lesson.id, lesson.teacherId, lesson.createdAt]);
    } else {
      await tx.query("UPDATE lessons SET title = ?, summary = ?, spec = ?, published = ?, sections = ?, updated_at = ? WHERE id = ?", [...fields, lesson.id]);
      await tx.query("DELETE FROM lesson_classes WHERE lesson_id = ?", [lesson.id]);
    }
    if (lesson.classIds.length) await tx.query("INSERT INTO lesson_classes (lesson_id, class_id) VALUES ?", [lesson.classIds.map(c => [lesson.id, c])]);
  });
  return lesson;
}

const SECTION_TYPES = ["text", "example", "exercise", "question"];

async function sanitizeLesson(input, teacher) {
  if (!input || typeof input !== "object") throw new HttpError(400, "Lesson data is missing.");
  const sections = Array.isArray(input.sections) ? input.sections : [];
  if (sections.length > 80) throw new HttpError(400, "A lesson can have at most 80 sections.");
  const seen = new Set();
  const teacherClassIds = new Set((await db.query("SELECT id FROM classes WHERE teacher_id = ?", [teacher.id])).map(r => r.id));
  return {
    title: str(input.title, { min: 1, max: 120, field: "Title" }),
    summary: str(input.summary, { max: 500, field: "Summary" }),
    spec: str(input.spec, { max: 12, field: "Spec reference" }),
    published: Boolean(input.published),
    classIds: [...new Set(Array.isArray(input.classIds) ? input.classIds : [])].filter(cid => teacherClassIds.has(cid)),
    sections: sections.map((s, i) => {
      if (!s || !SECTION_TYPES.includes(s.type)) throw new HttpError(400, `Section ${i + 1} has an unknown type.`);
      let sid = typeof s.id === "string" && /^[\w-]{1,40}$/.test(s.id) ? s.id : newId().slice(0, 8);
      while (seen.has(sid)) sid = newId().slice(0, 8);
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

module.exports = {
  newId, teacherView, studentView, classView, inClass, levelOf, exercisesOf, lessonSummary, lessonForStudent,
  ownClass, ownLesson, assignedLesson, studentLessons, studentProgress, teacherClasses, teacherLessons,
  classDetail, leaderboard, gameScores, weekScores, thisWeek, sanitizeLesson, writeLesson,
};
