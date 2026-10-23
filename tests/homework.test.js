// Homework: what a teacher can set, and how each student's progress is worked out.
"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const { cleanAssignment, pickQuestions, statusOf, hrefOf, dueText, DAY } = require("../lib/homework");
const { EXAM_QUESTIONS, examMarks } = require("../public/js/exam-questions.js");

const lessons = [{ id: "L1", title: "My loops lesson", published: 0 }];

test("exam homework picks questions from the chosen topics and levels, easiest first", () => {
  const ids = pickQuestions({ sections: ["1.2"], levels: [1, 2], count: 4 });
  assert.equal(ids.length, 4);
  const qs = ids.map(id => EXAM_QUESTIONS.find(q => q.id === id));
  assert.ok(qs.every(q => q.spec === "1.2" && q.level <= 2));
  assert.deepEqual(qs.map(q => q.level), qs.map(q => q.level).slice().sort());
  assert.equal(pickQuestions({ sections: ["9.9"], levels: [3], count: 2 }).length, 2, "unknown topics are ignored");
  assert.equal(pickQuestions({ count: 500 }).length, 20, "at most 20 questions");
  assert.ok(pickQuestions({ sections: ["2.4"], levels: [3], count: 5 }).every(id => EXAM_QUESTIONS.find(q => q.id === id).level === 3));
});

test("homework is checked: kinds, questions, games, lessons, dates and text", () => {
  const exam = cleanAssignment({ kind: "exam", details: { questions: ["1.1-fetch", "1.2-units"] }, dueAt: Date.now() + DAY }, lessons);
  assert.deepEqual(exam.details, { questions: ["1.1-fetch", "1.2-units"] });
  assert.match(exam.title, /^Exam practice: 2 questions on 1\.1, 1\.2/);
  const game = cleanAssignment({ kind: "game", details: { game: "invaders" } }, lessons);
  assert.deepEqual(game.details, { game: "invaders", target: 1500 }, "the target defaults to two stars");
  assert.equal(game.dueAt, null);
  assert.deepEqual(cleanAssignment({ kind: "lesson", details: { lesson: "L1" }, title: "Loops!" }, lessons).details, { lesson: "L1" });
  assert.equal(cleanAssignment({ kind: "lesson", details: { slug: "loops" } }, lessons).title, "Python: Loops: iteration");
  for (const bad of [
    { kind: "essay" }, { kind: "exam", details: { questions: ["made-up"] } }, { kind: "exam", details: { questions: [] } },
    { kind: "game", details: { game: "chess" } }, { kind: "game", details: { game: "quiz", target: -5 } },
    { kind: "lesson", details: { lesson: "someone-elses" } }, { kind: "lesson", details: { slug: "nope" } },
    { kind: "game", details: { game: "quiz" }, dueAt: Date.now() - 10 * DAY }, { kind: "game", details: { game: "quiz" }, notes: "x".repeat(501) },
  ]) assert.throws(() => cleanAssignment(bad, lessons), undefined, JSON.stringify(bad));
});

test("each student's status comes from the progress they already save", () => {
  const now = Date.now();
  const exam = { kind: "exam", details: { questions: ["1.1-fetch", "1.2-units"] }, dueAt: now + DAY };
  const fetchMarks = examMarks(EXAM_QUESTIONS.find(q => q.id === "1.1-fetch")), total = fetchMarks + examMarks(EXAM_QUESTIONS.find(q => q.id === "1.2-units"));
  assert.equal(statusOf(exam, { profile: {} }, {}).state, "todo");
  const half = statusOf(exam, { profile: { exam: { "1.1-fetch": 99 } } }, {});
  assert.equal(half.state, "started");
  assert.equal(half.progress, 50);
  assert.equal(half.score, Math.round((fetchMarks / total) * 100), "marks are capped at each question's maximum");
  assert.equal(statusOf(exam, { profile: { exam: { "1.1-fetch": 2, "1.2-units": 0 } } }, {}).state, "done", "a 0-mark try still counts as done");
  assert.equal(statusOf({ ...exam, dueAt: now - DAY }, { profile: {} }, {}, now).state, "overdue");

  const game = { kind: "game", details: { game: "invaders", target: 1500 } };
  assert.equal(statusOf(game, { profile: { games: { invaders: { best: 900 } } } }, {}).progress, 60);
  assert.equal(statusOf(game, { profile: { games: { invaders: { best: 1500 } } } }, {}).state, "done");

  const starter = { kind: "lesson", details: { slug: "hello-python" } };
  assert.equal(statusOf(starter, { lessons: { "hello-python": { e1: { passed: true } } } }, {}).detail, "1 of 4 tasks");
  assert.equal(statusOf(starter, { lessons: { "hello-python": { e1: { passed: true }, e2: { passed: true }, e3: { passed: true }, q1: { passed: true } } } }, {}).state, "done");

  const own = { kind: "lesson", details: { lesson: "L1" } };
  const ctx = { lessonTasks: new Map([["L1", ["a", "b"]]]), passed: () => 2 };
  assert.equal(statusOf(own, { id: "s1" }, ctx).state, "done");
});

test("homework links and due dates", () => {
  assert.equal(hrefOf({ id: "a b", kind: "exam", details: {} }), "/exam?set=a%20b");
  assert.equal(hrefOf({ kind: "game", details: { game: "sql" } }), "/sql");
  assert.equal(hrefOf({ kind: "lesson", details: { slug: "loops" } }), "/learn/loops");
  assert.equal(dueText(null), "No due date");
  assert.equal(dueText(Date.now() + 60_000 * 5), "Due today");
  assert.match(dueText(Date.now() - 3 * DAY), /^Was due /);
});
