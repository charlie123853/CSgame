// Flashcards: the key terms in glossary.js, reviewed with spaced repetition (the Leitner system).
// Shared by the browser (flashcards.js: the /flashcards page, and the cards due on the home page) and
// the server (lib/reminders.js: "12 key terms are ready to review").
//
// Each card sits in a box from 1 to 5. Knowing it moves it up a box, and it comes back later the
// higher it goes: 1, 3, 7, 14 and then 30 days. Not knowing it sends it back to box 1, to come back
// tomorrow. A card is "learned" once it reaches box 4. Saved in the player's profile as
//   cards: { "1.1:alu": [box, "YYYY-MM-DD" when it's due, when it was last reviewed (ms)] }
(function () {
"use strict";
const GAPS = [1, 3, 7, 14, 30];      // days until a card in box 1, 2, 3, 4 or 5 is due again
const LEARNED_BOX = 4;

const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const cardId = (spec, term) => `${spec}:${slug(term)}`;
function addDays(day, n) {
  const t = new Date(`${day}T00:00:00Z`);
  t.setUTCDate(t.getUTCDate() + n);
  return t.toISOString().slice(0, 10);
}
const valid = c => Array.isArray(c) && Number.isInteger(c[0]) && c[0] >= 1 && c[0] <= 5 && /^\d{4}-\d{2}-\d{2}$/.test(String(c[1]));

// Every card: { id, spec, term, def }, from glossary.js's GLOSSARY.
function allCards(glossary) {
  return Object.entries(glossary).flatMap(([spec, terms]) => terms.map(([term, def]) => ({ id: cardId(spec, term), spec, term, def })));
}

// A card's state after an answer: [box, due, reviewedAt]. A new card known first time starts in box 2.
function review(card, knew, today, at = Date.now()) {
  const box = knew ? Math.min(5, (valid(card) ? card[0] : 1) + 1) : 1;
  return [box, addDays(today, GAPS[box - 1]), at];
}

const isDue = (card, today) => valid(card) && card[1] <= today;
const isLearned = card => valid(card) && card[0] >= LEARNED_BOX;

// How many saved cards are due on `today`. (Cards never studied aren't due: they're new.)
function dueCount(cards, today) {
  if (!cards || typeof cards !== "object") return 0;
  return Object.values(cards).filter(c => isDue(c, today)).length;
}

// Two copies of the cards (say, from two devices): for each card, the latest review wins.
function mergeCards(a, b) {
  const out = {};
  for (const src of [a, b]) {
    if (!src || typeof src !== "object") continue;
    for (const [id, c] of Object.entries(src)) {
      if (!valid(c)) continue;
      const have = out[id];
      if (!have || (Number(c[2]) || 0) > (Number(have[2]) || 0) || ((Number(c[2]) || 0) === (Number(have[2]) || 0) && c[0] > have[0])) out[id] = c;
    }
  }
  return out;
}

const FlashcardsCore = { GAPS, LEARNED_BOX, cardId, addDays, allCards, review, isDue, isLearned, dueCount, mergeCards };
if (typeof module !== "undefined") module.exports = FlashcardsCore;
else window.FlashcardsCore = FlashcardsCore;
})();
