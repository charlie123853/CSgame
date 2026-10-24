// Students' scores for their teachers: exam practice marks and game scores, worked out from the
// progress each student's browser saves to their account (students.profile). That copy comes
// from the student's browser, so every number is checked: marks are capped at each question's
// maximum, and unknown questions or games are ignored.
"use strict";

const { GAMES, SPEC_SECTIONS, starsFor, STAR_TOTAL } = require("../public/js/catalog.js");
const { EXAM_QUESTIONS, examMarks } = require("../public/js/exam-questions.js");
const { PAPER_QUESTIONS } = require("../public/js/exam-papers.js");
// The bank and the full practice papers' questions: marks from either count towards a topic.
const QUESTIONS = [...EXAM_QUESTIONS, ...PAPER_QUESTIONS];

const LEVEL_NAMES = { 1: "Core", 2: "Higher", 3: "Challenge" };
const num = v => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : 0);
const pct = (got, max) => (max ? Math.round((got / max) * 100) : null);

// Totals for every section of the specification, and for each level.
const SECTION_TOTALS = Object.fromEntries(Object.keys(SPEC_SECTIONS).map(code => {
  const qs = QUESTIONS.filter(q => q.spec === code);
  return [code, { questions: qs.length, marks: qs.reduce((t, q) => t + examMarks(q), 0) }];
}));
const EXAM_TOTAL = { questions: QUESTIONS.length, marks: QUESTIONS.reduce((t, q) => t + examMarks(q), 0) };

// One student's scores. For each section: the marks they earned on the questions they tried, out
// of those questions' marks (how well they did), and how many questions they've tried.
function studentReport(profile) {
  const p = profile && typeof profile === "object" ? profile : {};
  const bests = p.exam && typeof p.exam === "object" ? p.exam : {};
  const blank = () => ({ earned: 0, attempted: 0, questions: 0 });
  const sections = Object.fromEntries(Object.keys(SPEC_SECTIONS).map(code => [code, blank()]));
  const levels = { 1: blank(), 2: blank(), 3: blank() };
  const total = blank();
  for (const q of QUESTIONS) {
    if (!Object.prototype.hasOwnProperty.call(bests, q.id)) continue;
    const max = examMarks(q), got = Math.min(max, Math.round(num(bests[q.id])));
    for (const bucket of [sections[q.spec], levels[q.level], total]) {
      bucket.earned += got; bucket.attempted += max; bucket.questions++;
    }
  }
  const withPct = b => ({ ...b, pct: pct(b.earned, b.attempted) });

  const games = {};
  let stars = 0, played = 0;
  for (const g of GAMES) {
    const entry = p.games?.[g.id] || {};
    const best = Math.round(num(entry.best)), plays = Math.round(num(entry.plays));
    const s = starsFor(g.id, best);
    games[g.id] = { best, plays, stars: s };
    stars += s;
    if (plays || best) played++;
  }

  return {
    exam: {
      ...withPct(total),
      sections: Object.fromEntries(Object.entries(sections).map(([k, b]) => [k, withPct(b)])),
      levels: Object.fromEntries(Object.entries(levels).map(([k, b]) => [k, withPct(b)])),
      mockBest: Math.min(100, Math.round(num(p.stats?.["exam-mock-best"]))) || null,
    },
    games, stars, played,
    badges: p.badges && typeof p.badges === "object" ? Object.keys(p.badges).length : 0,
    bestCombo: Math.round(num(p.bestCombo)),
  };
}

// The class as a whole: the average score in each section among the students who tried it,
// weakest first, so a teacher can see which topics to revisit.
function classExamSummary(reports) {
  const out = {};
  for (const code of Object.keys(SPEC_SECTIONS)) {
    const tried = reports.map(r => r.exam.sections[code]).filter(s => s.questions);
    out[code] = {
      students: tried.length,
      pct: tried.length ? Math.round(tried.reduce((t, s) => t + s.pct, 0) / tried.length) : null,
    };
  }
  const active = reports.filter(r => r.exam.questions);
  return {
    sections: out,
    students: active.length,
    average: active.length ? Math.round(active.reduce((t, r) => t + r.exam.pct, 0) / active.length) : null,
    weakest: Object.entries(out).filter(([, s]) => s.students && s.pct !== null).sort((a, b) => a[1].pct - b[1].pct).slice(0, 3).map(([code]) => code),
  };
}

module.exports = { studentReport, classExamSummary, SECTION_TOTALS, EXAM_TOTAL, LEVEL_NAMES, STAR_TOTAL };
