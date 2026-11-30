// Topic mastery on the page: how far a player has got with each section of the J277 specification,
// and what to revise next. The working out is in mastery-core.js (shared with the server's reminder
// emails); lib/topics.js puts what each section has on the page as pageData().topics.
//
// Drawn on the home page ("Your topics", [data-mastery]) and the spec map (each section's chip,
// [data-mastery-chip]).
(() => {
"use strict";
const index = pageData()?.topics;
if (!index) return;

const { measureAll: measureTopics, pick } = window.MasteryCore;

// Every section, measured from this player's progress, with its next step.
function measureAll() {
  const p = Profile.get();
  return measureTopics(index, p, Account.readLessons(), {
    games: GAMES, starsFor,
    why: g => nextGoalText({ gameId: g.id, score: getBest(g.id), best: getBest(g.id), roundStars: starsFor(g.id, getBest(g.id)) }),
  });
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
