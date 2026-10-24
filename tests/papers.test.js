// Full practice papers: each one is shaped like an OCR J277 paper, and its questions are well formed.
"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const { EXAM_QUESTIONS, examMarks, partLabel } = require("../public/js/exam-questions.js");
const { PRACTICE_PAPERS, PAPER_QUESTIONS } = require("../public/js/exam-papers.js");
const { studentReport } = require("../lib/reports");
const { cleanAssignment } = require("../lib/homework");
const { assertWellFormed } = require("./helpers/questions");

const marks = qs => qs.reduce((t, q) => t + examMarks(q), 0);

test("every practice paper is 80 marks in 90 minutes, from its own component", () => {
  assert.ok(PRACTICE_PAPERS.length >= 2);
  for (const p of PRACTICE_PAPERS) {
    assert.equal(marks(p.questions), 80, `${p.id} totals 80 marks`);
    assert.equal(p.minutes, 90, `${p.id} lasts 1 hour 30 minutes`);
    const component = p.code.slice(-1);
    assert.ok(p.questions.every(q => q.spec.startsWith(component + ".")), `${p.id} only has ${p.code} topics`);
  }
  for (const code of ["J277/01", "J277/02"]) assert.ok(PRACTICE_PAPERS.some(p => p.code === code), `there's a ${code} paper`);
});

test("Paper 2 has Section A (50 marks) and Section B (30 marks) where students write code", () => {
  for (const p of PRACTICE_PAPERS.filter(x => x.sections)) {
    const [a, b] = p.sections;
    assert.equal(a.start, 0);
    assert.equal(marks(p.questions.slice(0, b.start)), 50, `${p.id} Section A`);
    assert.equal(marks(p.questions.slice(b.start)), 30, `${p.id} Section B`);
    assert.ok(p.questions.slice(b.start).some(q => q.parts.some(x => x.code)), `${p.id} Section B asks for code`);
  }
});

test("paper questions are well formed, labelled, and kept apart from the question bank", () => {
  const bank = new Set(EXAM_QUESTIONS.map(q => q.id)), ids = new Set();
  for (const q of PAPER_QUESTIONS) {
    assert.ok(!bank.has(q.id) && !ids.has(q.id), `${q.id} is unique`);
    ids.add(q.id);
    assertWellFormed(q);
    const labels = q.parts.map((x, i) => partLabel(x, i).text);
    assert.equal(new Set(labels).size, labels.length, `${q.id} has no repeated part labels`);
    for (const [i, x] of q.parts.entries()) {
      if (x.label) assert.match(x.label, /^[a-z](\([ivx]+\))?$/, `${q.id} part ${i + 1} label`);
      if (x.stem) assert.ok(partLabel(x, i).sub, `${q.id} part ${i + 1}: a stem introduces sub-parts`);
    }
  }
  for (const p of PRACTICE_PAPERS) {
    const starred = p.questions.filter(q => q.star);
    // Paper 1 always ends with an extended-response question, marked with an asterisk; Paper 2 may have none.
    assert.ok(p.code === "J277/01" ? starred.length === 1 : starred.length <= 1, `${p.id} has one extended-response (*) question`);
    for (const q of starred) assert.ok(q.parts.some(x => x.bands?.length === 3 && x.marks >= 6), `${q.id}* is marked by levels`);
  }
});

test("labels: a part's own label, or the next letter", () => {
  assert.deepEqual(partLabel({}, 2), { letter: "c", sub: "", text: "(c)" });
  assert.deepEqual(partLabel({ label: "b(ii)" }, 3), { letter: "b", sub: "ii", text: "(b)(ii)" });
});

test("marks on a paper count in teacher reports and can be set as homework", () => {
  const q = PAPER_QUESTIONS[0];
  const r = studentReport({ exam: { [q.id]: 3 } });
  assert.equal(r.exam.questions, 1);
  assert.equal(r.exam.sections[q.spec].earned, 3);
  const paper = PRACTICE_PAPERS[0];
  const a = cleanAssignment({ kind: "exam", details: { questions: paper.questions.map(x => x.id) } }, []);
  assert.deepEqual(a.details.questions, paper.questions.map(x => x.id), "the paper's questions, in order");
});
