// Bit the mascot and the game covers: drawn the same on the server and in the browser.
"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const { mascotSVG, mascot, coverHue, GAMES, BADGES, ICONS } = require("../public/js/catalog.js");

test("Bit has five moods, and every drawing has its own gradient ids", () => {
  const ids = new Set();
  for (const mood of ["happy", "wave", "cheer", "think", "confused"]) {
    const svg = mascotSVG({ mood, size: 80 });
    assert.match(svg, new RegExp(`class="mascot mascot--${mood}"`));
    assert.match(svg, /width="80" height="87"/);
    assert.match(svg, /class="mascot__face"/);
    for (const [, id] of svg.matchAll(/id="([^"]+)"/g)) {
      assert.ok(!ids.has(id), `${id} is used once`);
      ids.add(id);
    }
  }
  assert.match(mascotSVG({ mood: "cheer" }), /mascot__arm--up[\s\S]*mascot__arm--up/, "both arms up");
  assert.match(mascotSVG({ mood: "nonsense" }), /mascot__mouth/, "an unknown mood draws the happy face");
});

test("Bit is a button that says what pressing it does", () => {
  const html = mascot({ mood: "wave", wrap: "auth__bit" });
  assert.match(html, /^<button type="button" class="mascot-btn auth__bit" data-mascot aria-label="[^"]*joke[^"]*">/);
  assert.match(html, /aria-hidden="true"/, "the drawing itself is hidden from screen readers");
});

test("each game's cover colour is nudged the same small amount every time", () => {
  for (const g of GAMES) {
    assert.ok([-14, -7, 0, 7, 14].includes(coverHue(g)));
    assert.equal(coverHue(g), coverHue({ id: g.id }));
  }
  assert.ok(new Set(GAMES.map(coverHue)).size >= 3, "neighbouring tiles vary");
});

test("the Joker badge is there to find, with a real icon", () => {
  const joker = BADGES.find(b => b.id === "joker");
  assert.ok(joker && ICONS[joker.svg]);
  assert.equal(new Set(BADGES.map(b => b.id)).size, BADGES.length, "badge ids are unique");
});
