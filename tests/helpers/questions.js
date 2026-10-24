// Checks one exam question is well formed: used for the bank and for the full practice papers.
"use strict";

const assert = require("node:assert/strict");
const { SPEC_SECTIONS } = require("../../public/js/catalog.js");

function assertWellFormed(q) {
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

module.exports = { assertWellFormed };
