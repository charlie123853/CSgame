// Stars and quest progress: the parts shared by the browser and the server.
"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const { GAMES, STAR_TARGETS, STAR_TOTAL, starsFor } = require("../public/js/catalog.js");
const { mergeProfiles } = require("../public/js/progress-merge.js");

test("every game has three rising star targets, the middle one its daily target", () => {
  for (const g of GAMES) {
    const t = STAR_TARGETS[g.id];
    assert.ok(t && t.length === 3, `${g.id} has three targets`);
    assert.ok(t[0] < t[1] && t[1] < t[2], `${g.id} targets rise`);
    if (g.daily.target > 1) assert.equal(t[1], g.daily.target, `${g.id}: two stars is the daily target`);
  }
  assert.equal(STAR_TOTAL, GAMES.length * 3);
});

test("stars come from the score", () => {
  assert.equal(starsFor("invaders", 0), 0);
  assert.equal(starsFor("invaders", 599), 0);
  assert.equal(starsFor("invaders", 600), 1);
  assert.equal(starsFor("invaders", 1500), 2);
  assert.equal(starsFor("invaders", 99999), 3);
  assert.equal(starsFor("not-a-game", 1000), 0);
});

test("quest progress from two devices on the same day is merged, never lost", () => {
  const a = { v: 1, xp: 10, quests: { date: "2026-10-22", progress: { xp: 120, rounds: 1 }, done: ["star"], played: ["quiz"], bonus: false } };
  const b = { v: 1, xp: 20, quests: { date: "2026-10-22", progress: { xp: 80, rounds: 3 }, done: ["record"], played: ["logic", "quiz"], bonus: false } };
  const m = mergeProfiles(a, b);
  assert.deepEqual(m.quests.progress, { xp: 120, rounds: 3 });
  assert.deepEqual(m.quests.done.sort(), ["record", "star"]);
  assert.deepEqual(m.quests.played.sort(), ["logic", "quiz"]);
});

test("a newer day's quests replace an older day's", () => {
  const old = { v: 1, quests: { date: "2026-10-21", progress: { xp: 300 }, done: ["xp"], played: [], bonus: true } };
  const today = { v: 1, quests: { date: "2026-10-22", progress: { rounds: 1 }, done: [], played: ["quiz"], bonus: false } };
  assert.equal(mergeProfiles(old, today).quests.date, "2026-10-22");
  assert.equal(mergeProfiles(today, old).quests.date, "2026-10-22");
  assert.equal(mergeProfiles(today, old).quests.bonus, false);
});
