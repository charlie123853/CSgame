// Lookups, public views of records and lesson validation, shared by the API and the pages.
"use strict";

const crypto = require("node:crypto");
const { db } = require("./store");
const { HttpError, str, text } = require("./security");

const newId = () => crypto.randomUUID();

const teacherView = t => ({ id: t.id, name: t.name, email: t.email });
const studentView = s => ({ id: s.id, username: s.username, name: s.name, avatar: s.avatar || "🙂", xp: s.xp || 0, level: s.level || 1 });
const inClass = (student, classId) => (student.classIds || []).includes(classId);
const sharesClass = (student, lesson) => lesson.classIds.some(c => inClass(student, c));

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

function assignedLesson(student, lessonId) {
  const lesson = db.lessons.find(l => l.id === lessonId && l.published && sharesClass(student, l));
  if (!lesson) throw new HttpError(404, "Lesson not found.");
  return lesson;
}

function studentLessons(student) {
  return db.lessons
    .filter(l => l.published && sharesClass(student, l))
    .sort((a, b) => a.createdAt - b.createdAt)
    .map(l => ({
      id: l.id, title: l.title, summary: l.summary, spec: l.spec, taskCount: exercisesOf(l).length, passed: passedCount(student.id, l),
      classIds: l.classIds.filter(c => inClass(student, c)),
    }));
}

function studentProgress(student, lesson) {
  const progress = {};
  for (const p of db.progress) {
    if (p.studentId === student.id && p.lessonId === lesson.id) progress[p.sectionId] = { passed: p.passed, code: p.code, choice: p.choice };
  }
  return progress;
}

function teacherClasses(teacher) {
  return db.classes.filter(c => c.teacherId === teacher.id).map(c => ({
    ...classView(c),
    studentCount: db.students.filter(s => inClass(s, c.id)).length,
    lessonCount: db.lessons.filter(l => l.classIds.includes(c.id)).length,
  }));
}

function teacherLessons(teacher) {
  return db.lessons.filter(l => l.teacherId === teacher.id).sort((a, b) => b.updatedAt - a.updatedAt).map(lessonSummary);
}

function classDetail(teacher, cls) {
  const lessons = db.lessons.filter(l => l.teacherId === teacher.id && l.classIds.includes(cls.id));
  const students = db.students.filter(s => inClass(s, cls.id)).map(s => ({
    ...studentView(s),
    lastSeen: s.lastSeen || s.createdAt,
    progress: Object.fromEntries(lessons.map(l => [l.id, passedCount(s.id, l)])),
  }));
  return {
    class: classView(cls),
    lessons: lessons.map(l => ({ id: l.id, title: l.title, published: l.published, taskCount: exercisesOf(l).length })),
    students,
  };
}

function leaderboard(classId) {
  const cls = db.classes.find(c => c.id === classId);
  return {
    class: { id: cls.id, name: cls.name },
    players: db.students.filter(s => inClass(s, classId)).map(studentView).sort((a, b) => b.xp - a.xp).slice(0, 100),
  };
}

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
  newId, teacherView, studentView, classView, inClass, levelOf, exercisesOf, lessonSummary, lessonForStudent, passedCount,
  ownClass, ownLesson, assignedLesson, studentLessons, studentProgress, teacherClasses, teacherLessons,
  classDetail, leaderboard, sanitizeLesson,
};
