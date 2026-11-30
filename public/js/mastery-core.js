// Topic mastery, shared by the browser and the server: how far a player has got with each section of
// the J277 specification, worked out from their saved progress (exam marks, game stars, Python tasks)
// against what each section has (lib/topics.js), and the one section to revise next.
//   - The browser (mastery.js) draws it: "Your topics" on the home page, and the spec map's rings.
//   - The server (lib/reminders.js) puts the same "revise this next" in a reminder email.
//
// A section's mastery is a weighted share of what there is: exam marks count for half, game stars for
// about a third, and Python lesson tasks for the rest. Sections with no lessons share it between the
// other two.
(function () {
"use strict";
const LEVELS = [[90, "Mastered"], [75, "Strong"], [50, "Good"], [25, "Learning"], [1, "Started"], [0, "Not started"]];
const WEIGHTS = { exam: 0.5, stars: 0.35, tasks: 0.15 };
const share = x => (x.total ? x.got / x.total : 0);
const bestOf = (p, id) => Number(p.games?.[id]?.best) || 0;

// t: one section of the topic index. p: the player's profile. lessons: their saved lesson progress.
// starsFor(gameId, score): catalog.js.
function measure(t, p, lessons, starsFor) {
  const answered = t.exam.filter(([id]) => id in (p.exam || {}));
  const exam = { got: t.exam.reduce((n, [id, marks]) => n + Math.min(marks, Number(p.exam?.[id]) || 0), 0), total: t.exam.reduce((n, [, marks]) => n + marks, 0) };
  const stars = { got: t.games.reduce((n, id) => n + starsFor(id, bestOf(p, id)), 0), total: t.games.length * 3 };
  const tasks = {
    got: t.lessons.reduce((n, [slug, , ids]) => n + ids.filter(id => lessons[slug]?.[id]?.passed).length, 0),
    total: t.lessons.reduce((n, [, , ids]) => n + ids.length, 0),
  };
  const parts = [[exam, WEIGHTS.exam], [stars, WEIGHTS.stars], [tasks, WEIGHTS.tasks]].filter(([x]) => x.total);
  const weight = parts.reduce((n, [, w]) => n + w, 0);
  const pct = weight ? Math.round((parts.reduce((n, [x, w]) => n + share(x) * w, 0) / weight) * 100) : 0;
  const played = t.games.filter(id => p.games?.[id]?.plays).length;
  const started = answered.length > 0 || played > 0 || tasks.got > 0;
  return {
    ...t, exam, stars, tasks, pct, answered: answered.length, played, questions: t.exam.length, started,
    // A little done can round to 0%; that's still "Started".
    level: started && pct < 1 ? "Started" : LEVELS.find(([min]) => pct >= min)[1],
  };
}

// The one thing to do next for a section: whichever part is furthest behind. games: the catalogue.
// why(game): what winning its next star takes (the browser has the words for that; without it, the
// game's blurb).
function nextStep(m, p, lessons, { games, starsFor, why }) {
  const options = [];
  const own = m.games.map(id => games.find(g => g.id === id)).filter(Boolean);
  if (own.length) {
    const stars = g => starsFor(g.id, bestOf(p, g.id));
    const unplayed = own.find(g => !p.games?.[g.id]?.plays);
    const g = unplayed || own.slice().sort((a, b) => stars(a) - stars(b))[0];
    if (stars(g) < 3) {
      options.push({ left: share(m.stars), kind: "game", gameId: g.id, href: g.href, svg: g.svg, topic: g.topic,
        text: unplayed ? `Play ${g.name}` : `Win another star in ${g.name}`, why: unplayed || !why ? g.blurb : why(g) });
    }
  }
  if (m.exam.total && m.exam.got < m.exam.total) {
    options.push({ left: share(m.exam), kind: "exam", href: `/exam?topic=${encodeURIComponent(m.code)}`, svg: "clipboard",
      text: `Exam questions on ${m.name}`, why: m.answered ? `${m.exam.got} of ${m.exam.total} marks so far. Have another go.` : `${m.questions} questions, ${m.exam.total} marks, marked against the mark scheme.` });
  }
  const lesson = m.lessons.find(([slug, , ids]) => ids.some(id => !lessons[slug]?.[id]?.passed));
  if (lesson) {
    options.push({ left: share(m.tasks), kind: "lesson", href: `/learn/${lesson[0]}`, svg: "terminal",
      text: `Python: ${lesson[1]}`, why: "Write the code yourself. Every task is checked as you go." });
  }
  return options.sort((a, b) => a.left - b.left)[0] || null;
}

// Every section, measured, with its next step.
function measureAll(index, p, lessons, deps) {
  const profile = p && typeof p === "object" ? p : {}, saved = lessons && typeof lessons === "object" ? lessons : {};
  return index.map(t => {
    const m = measure(t, profile, saved, deps.starsFor);
    return { ...m, next: nextStep(m, profile, saved, deps) };
  });
}

// The section to revise next: the least mastered one that has something left to do (the first in
// spec order breaks a tie), favouring a section already started over a new one when it's close.
function pick(list) {
  const open = list.filter(m => m.next && m.pct < 90);
  if (!open.length) return null;
  return open.slice().sort((a, b) => (a.pct - (a.started ? 8 : 0)) - (b.pct - (b.started ? 8 : 0)))[0];
}

const MasteryCore = { LEVELS, WEIGHTS, measure, nextStep, measureAll, pick };
if (typeof module !== "undefined") module.exports = MasteryCore;
else window.MasteryCore = MasteryCore;
})();
