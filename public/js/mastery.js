// Topic mastery: how far a player has got with each section of the J277 specification, and what to
// revise next. Worked out from their saved progress (exam marks, game stars, Python tasks) against
// what each section has (lib/topics.js puts that on the page as pageData().topics).
//
// A section's mastery is a weighted share of what there is: exam marks count for half, game stars for
// about a third, and Python lesson tasks for the rest. Sections with no lessons share it between the
// other two.
//
// Drawn on the home page ("Your topics", [data-mastery]) and the spec map (each section's chip,
// [data-mastery-chip]).
(() => {
"use strict";
const index = pageData()?.topics;
if (!index) return;

const LEVELS = [[90, "Mastered"], [75, "Strong"], [50, "Good"], [25, "Learning"], [1, "Started"], [0, "Not started"]];
const WEIGHTS = { exam: 0.5, stars: 0.35, tasks: 0.15 };
const share = x => (x.total ? x.got / x.total : 0);

function measure(t, p, lessons) {
  const answered = t.exam.filter(([id]) => id in (p.exam || {}));
  const exam = { got: t.exam.reduce((n, [id, marks]) => n + Math.min(marks, Number(p.exam?.[id]) || 0), 0), total: t.exam.reduce((n, [, marks]) => n + marks, 0) };
  const stars = { got: t.games.reduce((n, id) => n + starsFor(id, getBest(id)), 0), total: t.games.length * 3 };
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

// The one thing to do next for a section: whichever part is furthest behind.
function nextStep(m, p, lessons) {
  const options = [];
  const games = m.games.map(id => GAMES.find(g => g.id === id)).filter(Boolean);
  if (games.length) {
    const unplayed = games.find(g => !p.games?.[g.id]?.plays);
    const weakest = games.slice().sort((a, b) => starsFor(a.id, getBest(a.id)) - starsFor(b.id, getBest(b.id)))[0];
    const g = unplayed || weakest;
    if (starsFor(g.id, getBest(g.id)) < 3) {
      options.push({ left: share(m.stars), kind: "game", href: g.href, svg: g.svg, topic: g.topic,
        text: unplayed ? `Play ${g.name}` : `Win another star in ${g.name}`, why: unplayed ? g.blurb : nextGoalText({ gameId: g.id, score: getBest(g.id), best: getBest(g.id), roundStars: starsFor(g.id, getBest(g.id)) }) });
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

function measureAll() {
  const p = Profile.get(), lessons = Account.readLessons();
  return index.map(t => {
    const m = measure(t, p, lessons);
    return { ...m, next: nextStep(m, p, lessons) };
  });
}

// The section to revise next: the least mastered one that has something left to do (the first in
// spec order breaks a tie), favouring a section already started over a new one when it's close.
function pick(list) {
  const open = list.filter(m => m.next && m.pct < 90);
  if (!open.length) return null;
  return open.slice().sort((a, b) => (a.pct - (a.started ? 8 : 0)) - (b.pct - (b.started ? 8 : 0)))[0];
}

// A ring that fills with mastery. Its colour follows the level (fit/brand CSS: .ring[data-level]).
function ring(pct, size = 46) {
  const r = 18, c = 2 * Math.PI * r, off = c * (1 - Math.max(0, Math.min(100, pct)) / 100);
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 44 44" aria-hidden="true">
    <circle class="ring__track" cx="22" cy="22" r="${r}" />
    <circle class="ring__fill" cx="22" cy="22" r="${r}" stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${off.toFixed(2)}" transform="rotate(-90 22 22)" />
  </svg><span class="ring__pct">${pct}<small>%</small></span>`;
}
const levelKey = m => m.level.toLowerCase().replace(/\s+/g, "-");
const breakdown = m => [
  m.exam.total ? `Exam questions: ${m.exam.got} of ${m.exam.total} marks` : "",
  m.stars.total ? `Game stars: ${m.stars.got} of ${m.stars.total}` : "",
  m.tasks.total ? `Python tasks: ${m.tasks.got} of ${m.tasks.total}` : "",
].filter(Boolean).join(" · ");

// --- The home page: "Your topics" -----------------------------------------------------------------
function drawHome(box) {
  const list = measureAll();
  const anyStarted = list.some(m => m.started);
  // A visitor who hasn't done anything yet sees the landing page without it; a student always sees it.
  if (!anyStarted && document.body.dataset.role !== "student") return;
  box.hidden = false;
  const focus = pick(list);
  const nextBox = box.querySelector("[data-mastery-next]");
  if (focus && nextBox) {
    const s = focus.next;
    nextBox.innerHTML = `<div class="card__eyebrow">${icon("target", 14)} Revise this next</div>
      <div class="mastery-next__topic"><div class="mastery-ring" data-level="${levelKey(focus)}">${ring(focus.pct, 64)}</div>
        <div><h3 class="mastery-next__title"><span class="spec-tag">${focus.code}</span> ${escapeHtml(focus.name)}</h3>
        <p class="mastery-next__level">${focus.started ? `${escapeHtml(focus.level)}: ${escapeHtml(breakdown(focus))}` : "Not started yet. A good place to begin."}</p></div></div>
      <a class="mastery-next__step" href="${s.href}"><span class="icon-tile icon-tile--sm"${s.topic ? ` data-topic="${s.topic}"` : ""} aria-hidden="true">${icon(s.svg, 16)}</span>
        <span class="mastery-next__text"><b>${escapeHtml(s.text)}</b><span>${escapeHtml(s.why || "")}</span></span>${icon("arrow", 16)}</a>`;
  } else if (nextBox) {
    nextBox.innerHTML = `<div class="card__eyebrow">${icon("award", 14)} Every topic mastered</div><p class="mastery-next__level">Outstanding. Keep it fresh with Quiz Blitz and a practice paper.</p>
      <a class="btn btn--primary" href="/papers">${icon("file-text", 16)} Practice papers</a>`;
  }
  const grid = box.querySelector("[data-mastery-grid]");
  if (grid) {
    grid.innerHTML = ["1", "2"].map(paper => `<div class="mastery-paper"><h3 class="mastery-paper__title">Paper ${paper}</h3><ul class="mastery-list">${list.filter(m => m.code[0] === paper).map(m => `
      <li><a class="mastery-tile${m === focus ? " is-next" : ""}" href="${m.next ? m.next.href : `/spec#spec-${m.code}`}" title="${escapeHtml(`${m.name}. ${m.level}. ${breakdown(m)}`)}">
        <span class="mastery-ring" data-level="${levelKey(m)}">${ring(m.pct, 46)}</span>
        <span class="mastery-tile__text"><span class="mastery-tile__code">${m.code}</span><span class="mastery-tile__name">${escapeHtml(m.name)}</span><span class="mastery-tile__level">${escapeHtml(m.level)}</span></span>
      </a></li>`).join("")}</ul></div>`).join("");
  }
  const summary = box.querySelector("[data-mastery-summary]");
  if (summary) {
    const avg = Math.round(list.reduce((n, m) => n + m.pct, 0) / list.length);
    summary.textContent = `${avg}% of the specification mastered · ${list.filter(m => m.pct >= 90).length} of ${list.length} topics mastered`;
  }
}

// --- The spec map: a ring on every section ------------------------------------------------------
function drawChips() {
  const byCode = Object.fromEntries(measureAll().map(m => [m.code, m]));
  document.querySelectorAll("[data-mastery-chip]").forEach(el => {
    const m = byCode[el.dataset.masteryChip];
    if (!m) return;
    el.innerHTML = `<span class="mastery-ring mastery-ring--chip" data-level="${levelKey(m)}">${ring(m.pct, 30)}</span>`;
    el.title = `${m.level}. ${breakdown(m)}`;
  });
}

document.querySelectorAll("[data-mastery]").forEach(drawHome);
drawChips();
window.Mastery = { measureAll, pick, ring };
})();
