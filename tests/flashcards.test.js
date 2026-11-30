// Flashcards: the scheduling (flashcards-core.js) shared by the page and the reminder emails, and
// progress from two devices merging without losing a review.
"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const F = require("../public/js/flashcards-core.js");
const { GLOSSARY } = require("../public/js/glossary.js");
const { mergeProfiles } = require("../public/js/progress-merge.js");
const catalog = require("../public/js/catalog.js");

test("every key term is a card, with an id of its own", () => {
  const cards = F.allCards(GLOSSARY);
  assert.equal(cards.length, Object.values(GLOSSARY).flat().length);
  assert.equal(new Set(cards.map(c => c.id)).size, cards.length);
  assert.deepEqual(cards[0], { id: "1.1:alu", spec: "1.1", term: "ALU", def: GLOSSARY["1.1"][0][1] });
});

test("knowing a card sends it further away each time; not knowing it brings it back tomorrow", () => {
  let card = F.review(undefined, true, "2026-11-30", 1);
  assert.deepEqual(card, [2, "2026-12-03", 1], "a new card known first time skips box 1");
  card = F.review(card, true, "2026-12-03", 2);
  assert.deepEqual(card.slice(0, 2), [3, "2026-12-10"]);
  card = F.review(card, true, "2026-12-10", 3);
  assert.deepEqual(card.slice(0, 2), [4, "2026-12-24"]);
  assert.ok(F.isLearned(card), "box 4 counts as learned");
  card = F.review(card, true, "2026-12-24", 4);
  assert.deepEqual(card.slice(0, 2), [5, "2027-01-23"], "30 days, across the new year");
  assert.deepEqual(F.review(card, true, "2027-01-23", 5).slice(0, 2), [5, "2027-02-22"], "box 5 is the top");
  assert.deepEqual(F.review(card, false, "2027-01-23", 6).slice(0, 2), [1, "2027-01-24"], "forgotten: back to box 1");
  assert.deepEqual(F.review(undefined, false, "2026-11-30", 7).slice(0, 2), [1, "2026-12-01"]);
});

test("cards due today are counted; new and broken ones aren't", () => {
  const cards = { a: [1, "2026-11-29", 1], b: [2, "2026-11-30", 1], c: [3, "2026-12-01", 1], d: "junk", e: [9, "2026-11-01", 1] };
  assert.equal(F.dueCount(cards, "2026-11-30"), 2);
  assert.equal(F.dueCount(undefined, "2026-11-30"), 0);
});

test("two devices' cards merge: the latest review of each card wins", () => {
  const phone = { cards: { a: [3, "2026-12-10", 200], b: [1, "2026-12-01", 100] } };
  const laptop = { cards: { a: [1, "2026-12-01", 300], c: [2, "2026-12-03", 50] } };
  assert.deepEqual(mergeProfiles(phone, laptop).cards, { a: [1, "2026-12-01", 300], b: [1, "2026-12-01", 100], c: [2, "2026-12-03", 50] });
  assert.deepEqual(F.mergeCards(phone.cards, laptop.cards), mergeProfiles(phone, laptop).cards, "the same rule in both places");
  assert.equal(mergeProfiles({ xp: 1 }, { xp: 2 }).cards, undefined, "no cards until there are some");
});

test("Flashcards is in the menu, with badges and a daily quest", () => {
  for (const role of [null, "student", "teacher"]) {
    assert.ok(catalog.navFor(role).some(g => g.links.some(l => l.href === "/flashcards")), `${role || "guest"} menu`);
  }
  assert.ok(catalog.ICONS.cards);
  for (const id of ["cards-25", "cards-all"]) assert.ok(catalog.BADGES.some(b => b.id === id), id);
});
