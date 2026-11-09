// Topology Lab: who's cut off is worked out from the diagram, and every round it deals is answerable.
"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const catalog = require("../public/js/catalog.js");

// Runs the game's script with just enough of a page around it to reach its logic.
function loadGame() {
  const el = () => ({ classList: { toggle() {}, add() {}, remove() {} }, style: {}, dataset: {}, querySelectorAll: () => [], addEventListener() {}, focus() {} });
  const window = {};
  const context = vm.createContext({
    window, ...catalog, console, Math, Set, Map, Object, Array, String, Number, performance: { now: () => 0 },
    document: { getElementById: el, addEventListener() {}, querySelector: () => null },
    matchMedia: () => ({ matches: true }), requestAnimationFrame() {}, cancelAnimationFrame() {},
    shuffle: a => a.slice().sort(() => Math.random() - 0.5), fmtNum: String, getBest: () => 0, escapeHtml: s => s,
  });
  vm.runInContext(fs.readFileSync(require.resolve("../public/js/topology.js"), "utf8"), context);
  return window.TopologyLab;
}
// The game runs in its own context, so its arrays are copied into this one before comparing.
const plain = x => JSON.parse(JSON.stringify(x));
const raw = loadGame();
const T = { ...raw, cutOff: (net, broken) => plain(raw.cutOff(net, broken)), plan: () => raw.plan(), FACTS: plain(raw.FACTS) };

test("a star: one cut cable cuts off one device, a broken switch cuts off everyone, a crashed PC no one else", () => {
  const net = T.star(6);
  const pcs = plain(net.nodes.filter(n => n.kind !== "switch" && n.kind !== "server").map(n => n.id));
  assert.deepEqual(T.cutOff(net, { link: ["sw", pcs[2]] }), [pcs[2]]);
  assert.deepEqual(T.cutOff(net, { node: "sw" }).sort(), pcs.sort());
  assert.deepEqual(T.cutOff(net, { node: pcs[0] }), []);
  assert.equal(T.splits(net, "sw"), true, "the switch is the single point of failure");
  assert.ok(pcs.every(id => !T.splits(net, id)));
});

test("a full mesh has n(n−1)/2 cables, survives any one cut and has no single point of failure", () => {
  for (const n of [4, 5, 6]) {
    const net = T.fullMesh(n);
    assert.equal(net.links.length, (n * (n - 1)) / 2);
    for (const link of net.links) assert.deepEqual(T.cutOff(net, { link }), []);
    assert.ok(net.nodes.every(x => !T.splits(net, x.id)));
  }
});

test("a partial mesh: a PC on a single link is cut off when that link (or the device it hangs from) goes", () => {
  for (let i = 0; i < 200; i++) {
    const net = T.partialMesh({ leaf: true });
    assert.deepEqual(T.cutOff(net, {}), [], "everything's connected to start with");
    assert.deepEqual(T.cutOff(net, { link: [net.leaf.id, net.leaf.via] }), [net.leaf.id]);
    if (net.leaf.via !== "d0") assert.ok(T.cutOff(net, { node: net.leaf.via }).includes(net.leaf.id));
  }
});

test("every round is 12 answerable challenges covering all five kinds", () => {
  for (let i = 0; i < 500; i++) {
    const round = T.plan();
    assert.equal(round.length, 12);
    assert.deepEqual([...new Set(round.map(c => c.kind))].sort(), ["break", "count", "fact", "name", "spof"]);
    const facts = round.filter(c => c.kind === "fact").map(c => c.fact);
    assert.equal(new Set(facts).size, facts.length, "no fact twice in a round");
    for (const c of round) {
      assert.ok(c.prompt && c.why, "every challenge explains its answer");
      if (c.mode === "choice") {
        assert.ok(c.options.some(([v]) => v === String(c.answer)), `${c.prompt}: the answer is an option`);
        assert.equal(new Set(c.options.map(([v]) => v)).size, c.options.length, "no repeated options");
      }
      if (c.mode === "pick") assert.deepEqual([...c.answer].sort(), T.cutOff(c.net, c.broken).sort());
      if (c.mode === "spof") assert.ok(c.answer === "none" || T.splits(c.net, c.answer));
      if (c.net) assert.equal(new Set(c.net.nodes.map(n => n.label)).size, c.net.nodes.length, "every device has its own label");
    }
  }
});

test("Topology Lab is in the catalogue with star targets, a badge and a daily target", () => {
  const g = catalog.GAMES.find(x => x.id === "topology");
  assert.equal(g.spec, "1.3");
  assert.ok(catalog.ICONS[g.svg]);
  assert.equal(catalog.starTargets("topology").length, 3);
  assert.ok(catalog.BADGES.some(b => b.id === "network-architect"));
  assert.ok(g.daily.target <= catalog.starTargets("topology")[1]);
  for (const [answer, text] of T.FACTS) assert.ok(["star", "mesh"].includes(answer) && text.length > 20);
});
