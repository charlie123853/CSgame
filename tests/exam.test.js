// Exam practice: the question bank is well formed, and best marks merge between devices.
"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const { SPEC_SECTIONS, BADGES } = require("../public/js/catalog.js");
const { EXAM_QUESTIONS, COMMAND_WORDS, examMarks } = require("../public/js/exam-questions.js");
const { mergeProfiles } = require("../public/js/progress-merge.js");
const { assertWellFormed } = require("./helpers/questions");

test("every exam question is well formed and can be answered for full marks", () => {
  const ids = new Set();
  for (const q of EXAM_QUESTIONS) {
    assert.ok(!ids.has(q.id), `${q.id} is unique`);
    ids.add(q.id);
    assertWellFormed(q);
  }
});

test("every section of the specification has exam questions, with marks for both papers", () => {
  for (const code of Object.keys(SPEC_SECTIONS)) {
    const qs = EXAM_QUESTIONS.filter(q => q.spec === code);
    assert.ok(qs.length >= 4, `${code} has at least four questions`);
    for (const level of [1, 2, 3]) assert.ok(qs.some(q => q.level === level), `${code} has a level ${level} question`);
    assert.ok(qs.reduce((t, q) => t + examMarks(q), 0) >= 13, `${code} has at least 13 marks`);
  }
  for (const paper of ["1", "2"]) {
    const marks = EXAM_QUESTIONS.filter(q => q.spec.startsWith(paper)).reduce((t, q) => t + examMarks(q), 0);
    assert.ok(marks >= 150, `Paper ${paper} has enough marks for varied mocks`);
  }
  assert.ok(COMMAND_WORDS.length >= 5);
  for (const id of ["full-marks", "mock-ace", "challenger"]) assert.ok(BADGES.some(b => b.id === id), `${id} badge exists`);
});

test("best exam marks from two devices are merged, keeping the higher mark", () => {
  const a = { v: 1, exam: { "1.1-fetch": 4, "1.2-units": 2 } };
  const b = { v: 1, exam: { "1.1-fetch": 2, "2.4-gates": 5 } };
  assert.deepEqual(mergeProfiles(a, b).exam, { "1.1-fetch": 4, "1.2-units": 2, "2.4-gates": 5 });
  assert.deepEqual(mergeProfiles({ v: 1 }, b).exam, b.exam);
});
