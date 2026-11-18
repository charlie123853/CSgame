// What there is to master in each section of the J277 specification: its exam questions (and their
// marks), its games, and the Python lesson tasks that cover it. The browser works out how far a player
// has got with each (public/js/mastery.js) from their saved progress; this is the part that needs the
// server's copies of the questions and lessons. Built once, when the server starts.
"use strict";

const { GAMES, SPEC_SECTIONS } = require("../public/js/catalog.js");
const { EXAM_QUESTIONS, examMarks } = require("../public/js/exam-questions.js");
const { LESSON_TEMPLATES } = require("../public/js/lesson-templates.js");
const { GLOSSARY } = require("../public/js/glossary.js");

// The spec codes something covers: "2.2", "1.2 / 2.2" or "2.1–2.3".
function specCodes(spec) {
  return String(spec || "").split("/").flatMap(part => {
    const [from, to] = part.trim().split(/\s*[–-]\s*/);
    if (!to) return from ? [from] : [];
    const [paper, first] = from.split(".").map(Number), last = Number(to.split(".").pop());
    return Array.from({ length: Math.max(0, last - first) + 1 }, (_, i) => `${paper}.${first + i}`);
  });
}

const isTask = s => s.type === "exercise" || s.type === "question";

// [{ code, name, exam: [[questionId, marks]], games: [gameId], lessons: [[slug, title, [taskId]]] }]
const TOPIC_INDEX = Object.entries(SPEC_SECTIONS).map(([code, name]) => ({
  code, name,
  exam: EXAM_QUESTIONS.filter(q => q.spec === code).map(q => [q.id, examMarks(q)]),
  games: GAMES.filter(g => g.spec === code && g.ready !== false).map(g => g.id),
  lessons: LESSON_TEMPLATES.filter(l => specCodes(l.spec).includes(code)).map(l => [l.slug, l.title, l.sections.filter(isTask).map(s => s.id)]),
}));

// What search (public/js/search.js) looks through, besides the games and pages every page already has.
const SEARCH_INDEX = {
  sections: Object.entries(SPEC_SECTIONS).map(([code, name]) => ({ code, name })),
  lessons: LESSON_TEMPLATES.map(l => ({ slug: l.slug, title: l.title, summary: l.summary, spec: l.spec })),
  terms: Object.entries(GLOSSARY).flatMap(([spec, terms]) => terms.map(([term, def]) => ({ term, def, spec }))),
};

module.exports = { TOPIC_INDEX, SEARCH_INDEX, specCodes };
