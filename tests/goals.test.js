// The weekly goal and league, and topic mastery: the parts shared by the browser and the server.
"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const { weekKey, mergeProfiles } = require("../public/js/progress-merge.js");
const { TOPIC_INDEX, SEARCH_INDEX, specCodes } = require("../lib/topics.js");
const { GAMES, SPEC_SECTIONS } = require("../public/js/catalog.js");
const { EXAM_QUESTIONS, examMarks } = require("../public/js/exam-questions.js");
const { LESSON_TEMPLATES } = require("../public/js/lesson-templates.js");

test("weeks are ISO weeks, starting on Monday", () => {
  assert.equal(weekKey("2026-11-16"), "2026-W47");   // a Monday
  assert.equal(weekKey("2026-11-22"), "2026-W47");   // the Sunday after
  assert.equal(weekKey("2026-11-15"), "2026-W46");   // the Sunday before
  assert.equal(weekKey("2027-01-01"), "2026-W53");   // 2026 has 53 weeks
  assert.equal(weekKey("2027-01-04"), "2027-W01");
  assert.equal(weekKey("2025-12-29"), "2026-W01");   // a year's first week can start in December
});

test("this week's XP from two devices is merged; a newer week replaces an older one", () => {
  const a = { week: { id: "2026-W47", xp: 120, done: false, days: ["2026-11-16"] } };
  const b = { week: { id: "2026-W47", xp: 90, done: true, days: ["2026-11-18"] } };
  assert.deepEqual(mergeProfiles(a, b).week, { id: "2026-W47", xp: 120, done: true, days: ["2026-11-16", "2026-11-18"] });
  assert.equal(mergeProfiles({ week: { id: "2026-W48", xp: 5 } }, { week: { id: "2026-W47", xp: 900 } }).week.xp, 5);
  assert.equal(mergeProfiles({ week: { id: "2026-W47", xp: 5 } }, { week: { id: "2026-W48", xp: 7 } }).week.id, "2026-W48");
  assert.equal(mergeProfiles({ xp: 1 }, { xp: 2 }).week, undefined, "no week until one is played");
  // Settings: the goal and the exam date follow the newer copy, like the name and avatar.
  const merged = mergeProfiles({ goal: 500, examDate: "2027-05-14" }, { goal: 1000, examDate: "2027-05-20" });
  assert.equal(merged.goal, 1000);
  assert.equal(merged.examDate, "2027-05-20");
});

test("every section of the spec has its questions, games and lesson tasks in the topic index", () => {
  assert.deepEqual(TOPIC_INDEX.map(t => t.code), Object.keys(SPEC_SECTIONS));
  const marks = TOPIC_INDEX.reduce((n, t) => n + t.exam.reduce((m, [, x]) => m + x, 0), 0);
  assert.equal(marks, EXAM_QUESTIONS.reduce((n, q) => n + examMarks(q), 0), "every exam mark belongs to one section");
  const games = TOPIC_INDEX.flatMap(t => t.games);
  assert.deepEqual(games.slice().sort(), GAMES.filter(g => g.ready !== false && g.spec !== "All").map(g => g.id).sort(), "every single-section game, once");
  for (const t of TOPIC_INDEX) {
    assert.ok(t.exam.length > 0 && t.games.length > 0, `${t.code} has something to do`);
    for (const [slug, title, ids] of t.lessons) {
      const lesson = LESSON_TEMPLATES.find(l => l.slug === slug);
      assert.equal(lesson.title, title);
      for (const id of ids) assert.ok(lesson.sections.some(s => s.id === id), `${slug} has task ${id}`);
    }
  }
  assert.deepEqual(specCodes("2.1–2.3"), ["2.1", "2.2", "2.3"]);
  assert.deepEqual(specCodes("1.2 / 2.2"), ["1.2", "2.2"]);
  assert.ok(SEARCH_INDEX.terms.length > 100);
});
