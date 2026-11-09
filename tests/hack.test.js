// Hack Attack: every level can be won within its budget (but not by buying everything), and the
// threats, defences and warning signs are well formed.
"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const catalog = require("../public/js/catalog.js");

function loadGame() {
  const el = () => ({ classList: { toggle() {}, add() {}, remove() {} }, style: {}, dataset: {}, querySelectorAll: () => [], addEventListener() {}, focus() {} });
  const window = {};
  const context = vm.createContext({
    window, ...catalog, console, Math, Set, Map, Object, Array, String, Number,
    document: { getElementById: el, addEventListener() {}, querySelector: () => null, querySelectorAll: () => [] },
    matchMedia: () => ({ matches: true }), setTimeout,
    shuffle: a => a.slice().sort(() => Math.random() - 0.5), fmtNum: String, getBest: () => 0, escapeHtml: s => s,
  });
  vm.runInContext(fs.readFileSync(require.resolve("../public/js/hack.js"), "utf8"), context);
  return window.HackAttack;
}
// The game runs in its own context, so its data is copied into this one before comparing.
const plain = x => JSON.parse(JSON.stringify(x));
const H = loadGame();
const THREATS = plain(H.THREATS), DEFENCES = plain(H.DEFENCES), CLUES = plain(H.CLUES), ORGS = plain(H.ORGS);
const cost = ids => ids.reduce((t, id) => t + DEFENCES.find(d => d.id === id).cost, 0);

test("the six J277 threats each have warning signs, and every sign names defences that exist", () => {
  assert.deepEqual(THREATS.map(t => t.id), ["malware", "social", "brute", "dos", "intercept", "sqli"]);
  for (const t of THREATS) assert.ok(CLUES.filter(c => c.threat === t.id).length >= 2, `${t.id} has at least two signs`);
  for (const c of CLUES) {
    assert.ok(c.stops.length && c.stops.every(id => DEFENCES.some(d => d.id === id)), c.text);
    assert.ok(c.why.length > 40 && c.text.length > 30);
  }
  for (const id of ["antimalware", "firewall", "access", "passwords", "encryption", "physical", "pentest"]) {
    assert.ok(DEFENCES.some(d => d.id === id), `J277 prevention ${id} is in the shop`);
  }
  for (const d of DEFENCES) assert.ok(catalog.ICONS[d.svg], `${d.id} has an icon`);
});

test("the cheapest cover really is the cheapest set of defences that blocks every sign", () => {
  const signs = [CLUES.find(c => c.threat === "dos"), CLUES.find(c => c.threat === "brute"), CLUES.find(c => c.stops.includes("physical") && c.stops.includes("encryption"))];
  const cover = plain(H.cheapestCover(signs));
  assert.deepEqual(cover.ids.sort(), ["encryption", "firewall", "passwords"]);
  assert.equal(cover.cost, 4 + 1 + 3);
});

test("every level can be won within its budget, but not by buying everything", () => {
  const all = cost(DEFENCES.map(d => d.id));
  for (let i = 0; i < 300; i++) {
    ORGS.forEach((org, n) => {
      const L = plain(H.makeLevel(H.ORGS[n]));
      assert.equal(L.clues.length, org.clues);
      assert.equal(new Set(L.clues.map(c => c.threat)).size, L.clues.length, "each sign is a different threat");
      assert.equal(L.budget, L.cheapest.cost + org.spare);
      assert.ok(L.budget < all, "a real choice to make");
      const bought = new Set(L.cheapest.ids);
      assert.ok(L.clues.every(c => H.blockedBy(c, bought)), "the cheapest set blocks every attack");
    });
  }
});

test("Hack Attack is in the catalogue with star targets, a badge and a daily target", () => {
  const g = catalog.GAMES.find(x => x.id === "hack");
  assert.equal(g.spec, "1.4");
  assert.ok(catalog.ICONS[g.svg]);
  assert.equal(catalog.starTargets("hack")[1], g.daily.target);
  assert.ok(catalog.BADGES.some(b => b.id === "ciso"));
});
