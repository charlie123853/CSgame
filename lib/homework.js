// Homework, messages and class settings.
// Homework is one of: a set of exam questions, a target score in a game, or a lesson (the
// teacher's own, or a starter lesson). Whether a student has done it is worked out from the
// progress they already save (exam marks and game scores in their profile, lesson progress),
// so there's nothing extra for students to hand in.
"use strict";

const crypto = require("node:crypto");
const db = require("./db");
const { HttpError, str, text } = require("./security");
const { GAMES, STAR_TARGETS, SPEC_SECTIONS } = require("../public/js/catalog.js");
const { EXAM_QUESTIONS, examMarks } = require("../public/js/exam-questions.js");
const { LESSON_TEMPLATES } = require("../public/js/lesson-templates.js");

const DAY = 24 * 60 * 60 * 1000;
const KINDS = ["exam", "game", "lesson"];
// Homework can also set a full practice paper's questions (but random picks come from the bank).
const QUESTION = Object.fromEntries([...EXAM_QUESTIONS, ...require("../public/js/exam-papers.js").PAPER_QUESTIONS].map(q => [q.id, q]));
const tasksOf = sections => sections.filter(s => s.type === "exercise" || s.type === "question");
const num = v => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : 0);
const shuffle = list => { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Picks exam questions at random from the chosen sections and levels, ordered easiest first.
function pickQuestions({ sections = [], levels = [], count = 5 }) {
  const codes = (Array.isArray(sections) ? sections : []).filter(c => SPEC_SECTIONS[c]);
  const lv = (Array.isArray(levels) ? levels : []).map(Number).filter(l => [1, 2, 3].includes(l));
  const pool = EXAM_QUESTIONS.filter(q => (!codes.length || codes.includes(q.spec)) && (!lv.length || lv.includes(q.level)));
  if (!pool.length) throw new HttpError(400, "No questions match those topics and levels.");
  const n = Math.max(1, Math.min(20, Math.round(Number(count) || 5)));
  return shuffle(pool).slice(0, n).sort((a, b) => a.level - b.level || a.spec.localeCompare(b.spec)).map(q => q.id);
}

// Checks a new piece of homework. lessons: the teacher's own lessons (id, title, published).
function cleanAssignment(input, lessons) {
  const b = input && typeof input === "object" ? input : {};
  const kind = KINDS.includes(b.kind) ? b.kind : null;
  if (!kind) throw new HttpError(400, "Choose exam questions, a game or a lesson.");
  const d = b.details && typeof b.details === "object" ? b.details : {};
  let details, title;
  if (kind === "exam") {
    let ids = Array.isArray(d.questions) ? [...new Set(d.questions.map(String))] : null;
    if (ids) {
      if (!ids.length || ids.length > 30) throw new HttpError(400, "Choose between 1 and 30 questions.");
      if (ids.some(id => !QUESTION[id])) throw new HttpError(400, "One of those questions doesn't exist.");
    } else ids = pickQuestions(d);
    const codes = [...new Set(ids.map(id => QUESTION[id].spec))].sort();
    details = { questions: ids };
    title = `Exam practice: ${codes.length === 1 ? `${codes[0]} ${SPEC_SECTIONS[codes[0]]}` : `${ids.length} questions on ${codes.join(", ")}`}`;
  } else if (kind === "game") {
    const game = GAMES.find(g => g.id === d.game);
    if (!game) throw new HttpError(400, "Choose a game.");
    const target = Math.round(Number(d.target) || STAR_TARGETS[game.id]?.[1] || 1);
    if (!(target >= 1 && target <= 10_000_000)) throw new HttpError(400, "The target score must be a whole number from 1.");
    details = { game: game.id, target };
    title = `${game.name}: score ${target.toLocaleString("en-GB")}`;
  } else {
    const own = d.lesson ? lessons.find(l => l.id === d.lesson) : null;
    const starter = d.slug ? LESSON_TEMPLATES.find(t => t.slug === d.slug) : null;
    if (!own && !starter) throw new HttpError(400, "Choose a lesson.");
    details = own ? { lesson: own.id } : { slug: starter.slug };
    title = `Python: ${(own || starter).title}`;
  }
  let dueAt = null;
  if (b.dueAt !== undefined && b.dueAt !== null && b.dueAt !== "") {
    dueAt = Number(b.dueAt);
    if (!Number.isFinite(dueAt) || dueAt < Date.now() - DAY || dueAt > Date.now() + 400 * DAY) throw new HttpError(400, "Choose a due date in the next year.");
  }
  return {
    kind, details, dueAt,
    title: b.title && String(b.title).trim() ? str(b.title, { min: 1, max: 120, field: "Title" }) : title.slice(0, 120),
    notes: b.notes ? text(b.notes, 500, "Notes").trim() : "",
  };
}

// How far one student has got. ctx.lessonTasks: own lesson id → task ids; ctx.passed(studentId,
// lessonId) → tasks passed. student: { id, profile, lessons }.
function statusOf(a, student, ctx, now = Date.now()) {
  const profile = student.profile && typeof student.profile === "object" ? student.profile : {};
  let done = false, progress = 0, detail = "", score = null;
  if (a.kind === "exam") {
    const bests = profile.exam && typeof profile.exam === "object" ? profile.exam : {};
    const qs = a.details.questions.map(id => QUESTION[id]).filter(Boolean);
    const tried = qs.filter(q => Object.prototype.hasOwnProperty.call(bests, q.id));
    const earned = tried.reduce((t, q) => t + Math.min(examMarks(q), Math.round(num(bests[q.id]))), 0);
    const total = qs.reduce((t, q) => t + examMarks(q), 0);
    done = qs.length > 0 && tried.length === qs.length;
    progress = qs.length ? tried.length / qs.length : 0;
    score = tried.length ? Math.round((earned / total) * 100) : null;
    detail = tried.length ? `${earned} / ${total} marks · ${tried.length} of ${qs.length} questions` : `${qs.length} questions`;
  } else if (a.kind === "game") {
    const best = Math.round(num(profile.games?.[a.details.game]?.best));
    done = best >= a.details.target;
    progress = Math.min(1, best / a.details.target);
    score = best || null;
    detail = best ? `Best ${best.toLocaleString("en-GB")} of ${a.details.target.toLocaleString("en-GB")}` : `Target ${a.details.target.toLocaleString("en-GB")}`;
  } else if (a.details.lesson) {
    const tasks = ctx.lessonTasks?.get(a.details.lesson) || [];
    const passed = Math.min(tasks.length, ctx.passed ? ctx.passed(student.id, a.details.lesson) : 0);
    done = tasks.length > 0 && passed >= tasks.length;
    progress = tasks.length ? passed / tasks.length : 0;
    detail = `${passed} of ${tasks.length} tasks`;
  } else {
    const template = LESSON_TEMPLATES.find(t => t.slug === a.details.slug);
    const tasks = template ? tasksOf(template.sections) : [];
    const saved = student.lessons?.[a.details.slug] || {};
    const passed = tasks.filter(t => saved[t.id]?.passed).length;
    done = tasks.length > 0 && passed >= tasks.length;
    progress = tasks.length ? passed / tasks.length : 0;
    detail = `${passed} of ${tasks.length} tasks`;
  }
  const state = done ? "done" : a.dueAt && now > a.dueAt ? "overdue" : progress > 0 ? "started" : "todo";
  return { state, progress: Math.round(progress * 100), score, detail };
}

// Where a student goes to do it.
function hrefOf(a) {
  if (a.kind === "exam") return `/exam?set=${encodeURIComponent(a.id)}`;
  if (a.kind === "game") return GAMES.find(g => g.id === a.details.game)?.href || "/";
  return a.details.lesson ? `/lessons/${encodeURIComponent(a.details.lesson)}` : `/learn/${encodeURIComponent(a.details.slug)}`;
}

function dueText(dueAt, now = Date.now()) {
  if (!dueAt) return "No due date";
  const days = Math.round((startOfDay(dueAt) - startOfDay(now)) / DAY);
  const date = new Date(dueAt).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "Europe/London" });
  if (days < 0) return `Was due ${date}`;
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  return `Due ${date}`;
}
function startOfDay(ms) {
  const d = new Date(new Date(ms).toLocaleString("en-US", { timeZone: "Europe/London" }));
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

const assignmentRow = r => ({
  id: r.id, classId: r.class_id, teacherId: r.teacher_id, kind: r.kind, title: r.title,
  details: db.json(r.details) || {}, notes: r.notes || "", dueAt: r.due_at === null ? null : Number(r.due_at), createdAt: Number(r.created_at),
});

async function classAssignments(classId) {
  return (await db.query("SELECT * FROM assignments WHERE class_id = ? ORDER BY (due_at IS NULL), due_at, created_at", [classId])).map(assignmentRow);
}

async function createAssignment(teacher, cls, input) {
  const lessons = await db.query("SELECT id, title, published FROM lessons WHERE teacher_id = ?", [teacher.id]);
  const a = cleanAssignment(input, lessons);
  const { n } = await db.one("SELECT COUNT(*) AS n FROM assignments WHERE class_id = ?", [cls.id]);
  if (n >= 200) throw new HttpError(400, "This class has 200 pieces of homework. Delete some old ones first.");
  const row = { id: crypto.randomUUID(), classId: cls.id, teacherId: teacher.id, ...a, createdAt: Date.now() };
  await db.transaction(async tx => {
    await tx.query("INSERT INTO assignments (id, class_id, teacher_id, kind, title, details, notes, due_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [row.id, row.classId, row.teacherId, row.kind, row.title, JSON.stringify(row.details), row.notes, row.dueAt, row.createdAt]);
    // A lesson set as homework is set for the class and published, so students can open it.
    if (row.details.lesson) {
      await tx.query("INSERT IGNORE INTO lesson_classes (lesson_id, class_id) VALUES (?, ?)", [row.details.lesson, cls.id]);
      await tx.query("UPDATE lessons SET published = 1 WHERE id = ? AND teacher_id = ?", [row.details.lesson, teacher.id]);
    }
  });
  return row;
}

// Everything a class page needs: each piece of homework with every student's status.
async function classHomework(classId, students) {
  const assignments = await classAssignments(classId);
  const lessonIds = [...new Set(assignments.map(a => a.details.lesson).filter(Boolean))];
  const ctx = await lessonContext(lessonIds, students.map(s => s.id));
  return assignments.map(a => {
    const statuses = Object.fromEntries(students.map(s => [s.id, statusOf(a, s, ctx)]));
    const counts = { done: 0, started: 0, todo: 0, overdue: 0 };
    for (const st of Object.values(statuses)) counts[st.state]++;
    const scores = Object.values(statuses).map(s => s.score).filter(s => s !== null);
    return { ...a, href: hrefOf(a), due: dueText(a.dueAt), statuses, counts, average: a.kind === "exam" && scores.length ? Math.round(scores.reduce((t, s) => t + s, 0) / scores.length) : null };
  });
}

// A student's homework from all their classes, soonest first, with their own status.
async function studentHomework(student, classes) {
  if (!classes.length) return [];
  const rows = (await db.query("SELECT * FROM assignments WHERE class_id IN (?) ORDER BY (due_at IS NULL), due_at, created_at", [classes.map(c => c.id)])).map(assignmentRow);
  const ctx = await lessonContext([...new Set(rows.map(a => a.details.lesson).filter(Boolean))], [student.id]);
  const now = Date.now();
  return rows.map(a => {
    const cls = classes.find(c => c.id === a.classId);
    const status = statusOf(a, student, ctx, now);
    return { id: a.id, kind: a.kind, title: a.title, notes: a.notes, dueAt: a.dueAt, due: dueText(a.dueAt, now), className: cls?.name || "", href: hrefOf(a), details: a.details, ...status };
  });
}

async function lessonContext(lessonIds, studentIds) {
  const lessonTasks = new Map();
  if (!lessonIds.length || !studentIds.length) return { lessonTasks, passed: () => 0 };
  for (const r of await db.query("SELECT id, sections FROM lessons WHERE id IN (?)", [lessonIds])) {
    lessonTasks.set(r.id, tasksOf(db.json(r.sections) || []).map(s => s.id));
  }
  const counts = new Map();
  for (const r of await db.query("SELECT student_id, lesson_id, section_id FROM progress WHERE passed = 1 AND lesson_id IN (?) AND student_id IN (?)", [lessonIds, studentIds])) {
    if (!lessonTasks.get(r.lesson_id)?.includes(r.section_id)) continue;
    const key = `${r.student_id}:${r.lesson_id}`;
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return { lessonTasks, passed: (sid, lid) => counts.get(`${sid}:${lid}`) || 0 };
}

// Each student in a class with the progress homework is marked from.
async function classProgress(classId) {
  const rows = await db.query("SELECT students.id, profile, lessons FROM students JOIN class_members m ON m.student_id = students.id WHERE m.class_id = ?", [classId]);
  return rows.map(r => ({ id: r.id, profile: db.json(r.profile), lessons: db.json(r.lessons) }));
}

// --- Messages ----------------------------------------------------------------------------
const messageRow = r => ({ id: r.id, classId: r.class_id, studentId: r.student_id || null, body: r.body, createdAt: Number(r.created_at), teacherName: r.teacher_name || "", className: r.class_name || "" });

async function classMessages(classId) {
  return (await db.query("SELECT * FROM messages WHERE class_id = ? ORDER BY created_at DESC LIMIT 100", [classId])).map(messageRow);
}

async function postMessage(teacher, cls, { body, studentId }) {
  const clean = text(body, 1000, "Message").trim();
  if (!clean) throw new HttpError(400, "Write a message first.");
  let target = null;
  if (studentId) {
    const member = await db.one("SELECT student_id FROM class_members WHERE class_id = ? AND student_id = ?", [cls.id, String(studentId)]);
    if (!member) throw new HttpError(404, "Student not found.");
    target = member.student_id;
  }
  const row = { id: crypto.randomUUID(), classId: cls.id, studentId: target, body: clean, createdAt: Date.now() };
  await db.query("INSERT INTO messages (id, class_id, teacher_id, student_id, body, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    [row.id, cls.id, teacher.id, target, clean, row.createdAt]);
  return row;
}

// A student's messages: to their classes, or to them, newest first.
async function studentMessages(student, classes, { limit = 20, since = 0 } = {}) {
  if (!classes.length) return [];
  return (await db.query(
    `SELECT m.*, t.name AS teacher_name, c.name AS class_name FROM messages m JOIN teachers t ON t.id = m.teacher_id JOIN classes c ON c.id = m.class_id
     WHERE m.class_id IN (?) AND (m.student_id IS NULL OR m.student_id = ?) AND m.created_at >= ? ORDER BY m.created_at DESC LIMIT ?`,
    [classes.map(c => c.id), student.id, since, limit])).map(messageRow);
}

// --- Class settings ----------------------------------------------------------------------------
async function classSettings(classId) {
  const row = await db.one("SELECT leaderboard FROM class_settings WHERE class_id = ?", [classId]);
  return { leaderboard: row ? Boolean(row.leaderboard) : true };
}
async function saveClassSettings(classId, input) {
  const leaderboard = Boolean(input.leaderboard);
  await db.query("INSERT INTO class_settings (class_id, leaderboard) VALUES (?, ?) ON DUPLICATE KEY UPDATE leaderboard = VALUES(leaderboard)", [classId, leaderboard ? 1 : 0]);
  return { leaderboard };
}

module.exports = {
  cleanAssignment, pickQuestions, statusOf, hrefOf, dueText, classAssignments, createAssignment, classHomework, studentHomework, classProgress,
  classMessages, postMessage, studentMessages, classSettings, saveClassSettings, DAY,
};
