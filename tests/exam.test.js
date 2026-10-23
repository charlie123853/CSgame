// Exam practice: the question bank is well formed, and best marks merge between devices.
"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const { SPEC_SECTIONS, BADGES } = require("../public/js/catalog.js");
const { EXAM_QUESTIONS, COMMAND_WORDS, examMarks } = require("../public/js/exam-questions.js");
const { mergeProfiles } = require("../public/js/progress-merge.js");

test("every exam question is well formed and can be answered for full marks", () => {
  const ids = new Set();
  for (const q of EXAM_QUESTIONS) {
    assert.ok(!ids.has(q.id), `${q.id} is unique`);
    ids.add(q.id);
    assert.ok(SPEC_SECTIONS[q.spec], `${q.id} has a real spec section`);
    assert.ok([1, 2, 3].includes(q.level), `${q.id} has a level (1–3)`);
    assert.ok(q.parts.length >= 1 && q.parts.length <= 10, `${q.id} has parts`);
    assert.doesNotMatch(JSON.stringify(q), /<script|javascript:/i, `${q.id} has no script`);
    for (const [i, p] of q.parts.entries()) {
      const where = `${q.id} part ${i + 1}`;
      assert.ok(Number.isInteger(p.marks) && p.marks >= 1 && p.marks <= 8, `${where} has 1–8 marks`);
      assert.ok(p.q && p.q.length > 10, `${where} has a question`);
      if (p.type === "mc") {
        assert.ok(Number.isInteger(p.answer) && p.answer >= 0 && p.answer < p.options.length, `${where} answer is an option`);
        assert.equal(p.marks, 1, `${where}: one mark for one answer`);
      } else if (p.type === "multi") {
        assert.ok(p.answers.length >= 2 && p.answers.every(j => j >= 0 && j < p.options.length), `${where} answers are options`);
        assert.equal(new Set(p.answers).size, p.answers.length, `${where} answers differ`);
        assert.equal(p.marks, p.answers.length, `${where}: a mark per box`);
      } else if (p.type === "exact") {
        assert.ok(p.answers.length >= 1 && p.answers.every(a => typeof a === "string" && a), `${where} has answers`);
        if (p.norm === "rows") assert.match(p.answers[0], /^[01]+$/, `${where} truth table answer is bits`);
      } else if (p.type === "number") {
        assert.ok(Number.isFinite(p.answer), `${where} has a numeric answer`);
        if (p.working) assert.ok(p.working.length <= p.marks - 1, `${where}: method marks leave one for the answer`);
      } else if (p.type === "written") {
        assert.ok(p.points.length >= p.marks, `${where} has enough mark points for full marks`);
        for (const [text, keys] of p.points) assert.ok(typeof text === "string" && Array.isArray(keys), `${where} points are [text, keywords]`);
        if (p.marks >= 6 && !p.code) assert.ok(p.bands && p.bands.length === 3, `${where}: an extended written answer has level descriptors`);
      } else assert.fail(`${where} has an unknown type ${p.type}`);
    }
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
