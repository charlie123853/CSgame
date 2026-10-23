// Students' scores for teachers: worked out from the progress a student's browser saves, so
// every number is checked.
"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const { studentReport, classExamSummary, SECTION_TOTALS } = require("../lib/reports");
const { EXAM_QUESTIONS, examMarks } = require("../public/js/exam-questions.js");

const fetch = EXAM_QUESTIONS.find(q => q.id === "1.1-fetch");
const units = EXAM_QUESTIONS.find(q => q.id === "1.2-units");

test("a student's exam score counts the questions they tried, capped at each question's marks", () => {
  const r = studentReport({ exam: { "1.1-fetch": 4, "1.2-units": 99, "made-up": 50, "2.4-gates": 0 }, stats: { "exam-mock-best": 82 } });
  const max = examMarks(fetch) + examMarks(units) + examMarks(EXAM_QUESTIONS.find(q => q.id === "2.4-gates"));
  assert.equal(r.exam.questions, 3, "the unknown question is ignored; a 0-mark try still counts");
  assert.equal(r.exam.earned, 4 + examMarks(units), "99 marks is capped at the question's maximum");
  assert.equal(r.exam.attempted, max);
  assert.equal(r.exam.pct, Math.round(((4 + examMarks(units)) / max) * 100));
  assert.equal(r.exam.sections["1.1"].questions, 1);
  assert.equal(r.exam.sections["1.1"].pct, Math.round((4 / examMarks(fetch)) * 100));
  assert.equal(r.exam.sections["2.4"].pct, 0);
  assert.equal(r.exam.sections["1.5"].pct, null, "untried sections have no score");
  assert.equal(r.exam.levels[1].questions, 3);
  assert.equal(r.exam.mockBest, 82);
  assert.equal(Object.keys(r.exam.sections).length, Object.keys(SECTION_TOTALS).length);
});

test("game scores give stars; nonsense and missing values become zero", () => {
  const r = studentReport({ games: { invaders: { best: 1600, plays: 3 }, quiz: { best: "lots", plays: -2 }, nope: { best: 5 } }, badges: { a: 1, b: 2 }, bestCombo: 12 });
  assert.deepEqual(r.games.invaders, { best: 1600, plays: 3, stars: 2 });
  assert.deepEqual(r.games.quiz, { best: 0, plays: 0, stars: 0 });
  assert.equal(r.games.nope, undefined);
  assert.equal(r.played, 1);
  assert.equal(r.stars, 2);
  assert.equal(r.badges, 2);
  assert.equal(r.bestCombo, 12);
  for (const empty of [null, "junk", { exam: "x", games: 5, stats: null }]) {
    const e = studentReport(empty);
    assert.equal(e.exam.questions, 0);
    assert.equal(e.exam.pct, null);
    assert.equal(e.stars, 0);
  }
});

test("the class summary averages each section over the students who tried it, weakest first", () => {
  const a = studentReport({ exam: { "1.1-fetch": examMarks(fetch), "1.2-units": 0 } });
  const b = studentReport({ exam: { "1.1-fetch": 0 } });
  const c = studentReport({});
  const s = classExamSummary([a, b, c]);
  assert.equal(s.students, 2);
  assert.equal(s.sections["1.1"].students, 2);
  assert.equal(s.sections["1.1"].pct, 50);
  assert.equal(s.sections["1.2"].pct, 0);
  assert.equal(s.sections["2.1"].pct, null);
  assert.deepEqual(s.weakest, ["1.2", "1.1"]);
});
