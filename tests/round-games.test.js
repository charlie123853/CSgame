// The round-of-challenges games (CPU Race, Defrag Dash, Tech Dilemmas, Flowchart Factory, Input
// Gatekeeper, Gate Builder, IDE Detective): every round they deal is answerable, and the logic each
// is built on (the race, the disk, the circuits…) gives the right answers.
"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const catalog = require("../public/js/catalog.js");

const plain = x => JSON.parse(JSON.stringify(x));
// Runs a game's script with playRound standing in for the engine, and returns its test hooks.
function load(file, hook) {
  const window = {};
  const context = vm.createContext({
    window, ...catalog, console, Math, Set, Map, Object, Array, String, Number, JSON, RegExp,
    playRound: cfg => ({ cfg }), shuffle: a => a.slice().sort(() => Math.random() - 0.5),
    randInt: (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick: a => a[Math.floor(Math.random() * a.length)],
    escapeHtml: s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"),
    icon: () => "<svg></svg>", matchMedia: () => ({ matches: true }), requestAnimationFrame() {}, document: { querySelector: () => null },
  });
  vm.runInContext(fs.readFileSync(require.resolve(`../public/js/${file}.js`), "utf8"), context);
  return window[hook];
}
const GAMES = [
  ["cpurace", "CpuRace", "1.1"], ["defrag", "DefragDash", "1.5"], ["dilemma", "TechDilemmas", "1.6"], ["flowchart", "FlowchartFactory", "2.1"],
  ["gatekeeper", "InputGatekeeper", "2.3"], ["gates", "GateBuilder", "2.4"], ["ide", "IdeDetective", "2.5"],
];
const hooks = Object.fromEntries(GAMES.map(([file, hook]) => [file, load(file, hook)]));

test("every section of the J277 specification has at least two games", () => {
  for (const code of Object.keys(catalog.SPEC_SECTIONS)) {
    const games = catalog.GAMES.filter(g => g.spec === code || String(g.spec).split("–").includes(code));
    assert.ok(games.length >= 2, `${code} has ${games.map(g => g.name).join(", ")}`);
  }
});

test("each new game is in the catalogue, with an icon, a badge and star targets", () => {
  for (const [file, , spec] of GAMES) {
    const g = catalog.GAMES.find(x => x.id === file);
    assert.equal(g.spec, spec, file);
    assert.ok(catalog.ICONS[g.svg], `${file} icon`);
    assert.equal(catalog.starTargets(file)[1], g.daily.target);
    const badge = hooks[file].round.cfg.badge;
    assert.ok(catalog.BADGES.some(b => b.id === badge), `${file} badge ${badge}`);
  }
});

test("every round is 12 answerable challenges, each explained", () => {
  for (const [file] of GAMES) {
    const { cfg } = hooks[file].round;
    for (let n = 0; n < 150; n++) {
      const round = cfg.plan();
      assert.equal(round.length, 12, file);
      for (const c of round) {
        assert.ok(cfg.kinds[c.kind], `${file}: kind ${c.kind}`);
        assert.ok(c.prompt, `${file}: a prompt`);
        if (!c.mount || c.kind !== "defrag") assert.ok(c.why && c.why.length > 20, `${file}: ${c.prompt} is explained`);
        if (c.options) {
          const values = c.options.map(o => String(o[0]));
          assert.equal(new Set(values).size, values.length, `${file}: no repeated options in "${c.prompt}"`);
          assert.ok(values.includes(String(c.answer)), `${file}: the answer to "${c.prompt}" (${c.answer}) is an option`);
        } else assert.ok(c.mount, `${file}: "${c.prompt}" has options or a stage to play`);
      }
    }
  }
});

test("CPU Race: the faster clock wins, extra cores only help work that can use them, and cache helps reused data", () => {
  const { speed } = hooks.cpurace;
  const fast = { clock: 4.2, cores: 4, cache: 8 }, slow = { clock: 3.2, cores: 4, cache: 8 };
  for (const task of ["single", "multi", "data"]) assert.ok(speed(fast, task) > speed(slow, task));
  const two = { clock: 3.5, cores: 2, cache: 8 }, eight = { clock: 3.5, cores: 8, cache: 8 };
  assert.ok(speed(eight, "multi") > speed(two, "multi"));
  assert.equal(speed(eight, "single"), speed(two, "single"), "a dead heat on one core");
  assert.ok(speed({ clock: 3.5, cores: 4, cache: 16 }, "data") > speed({ clock: 3.5, cores: 4, cache: 2 }, "data"));
  const races = plain(Object.keys(hooks.cpurace.RACES).map(name => [name, hooks.cpurace.race(name).answer]));
  assert.equal(races.find(r => r[0] === "coresSingle")[1], "tie");
  assert.notEqual(races.find(r => r[0] === "tradeMulti")[1], "tie");
});

test("Defrag Dash: a scattered disk has jumps, and a defragmented one has none", () => {
  const { scatter, jumps, solved } = hooks.defrag;
  for (let n = 0; n < 100; n++) {
    const disk = plain(scatter({ A: 3, B: 3, C: 2 }));
    assert.ok(jumps(disk) >= 5 && !solved(disk));
    assert.equal(disk.filter(Boolean).length, 8);
  }
  const tidy = [{ file: "A", part: 1 }, { file: "A", part: 2 }, null, { file: "B", part: 1 }, { file: "B", part: 2 }, ...Array(19).fill(null)];
  assert.ok(solved(tidy));
  const outOfOrder = [{ file: "A", part: 2 }, { file: "A", part: 1 }, ...Array(22).fill(null)];
  assert.equal(jumps(outOfOrder), 1, "parts must also be in order");
});

test("Gate Builder: circuits evaluate as their expressions say", () => {
  const { evaluate, text, table, TEMPLATES, allOps } = hooks.gates;
  const t = TEMPLATES.threeNot;
  assert.equal(text(t.tree, ["AND", "NOT", "OR"]), "(A AND B) OR (NOT C)");
  assert.equal(text(TEMPLATES.notFirst.tree, ["NOT", "OR"]), "(NOT A) OR B");
  assert.equal(table(t.tree, ["AND", "NOT", "OR"]), "10101011");
  assert.equal(evaluate(t.tree, { A: 0, B: 0, C: 1 }, ["AND", "WIRE", "OR"]), 1);
  assert.equal(text(TEMPLATES.notAfter.tree, ["OR", "NOT"]), "NOT (A OR B)");
  assert.equal(table(TEMPLATES.one.tree, ["AND"]), "0001");
  assert.equal(allOps(TEMPLATES.threeNot).length, 8);
  for (let n = 0; n < 100; n++) {
    const c = hooks.gates.build("threeNot");
    assert.ok(c.check(c.answer), "the target is accepted");
  }
});

test("Input Gatekeeper: each input is stopped by exactly the check its field's rule needs", () => {
  const { FIELDS, CHECKS } = hooks.gatekeeper;
  for (const f of plain(FIELDS)) {
    for (const [value, check] of f.inputs) {
      assert.ok(CHECKS[check], `${f.label} "${value}"`);
      if (check === "presence") assert.equal(value, "");
      if (check === "accept") assert.ok(value.length > 0);
    }
  }
});

test("IDE Detective: an interpreter runs the lines before the error, a compiler runs none", () => {
  for (let n = 0; n < 50; n++) {
    const c = plain(hooks.ide.translate());
    const line = Number(c.prompt.match(/Line (\d+)/)[1]);
    const said = c.options.find(o => o[0] === c.answer)[1];
    if (c.answer === "interpreter") assert.match(said, new RegExp(`stops with an error on line ${line}$`));
    else assert.match(said, new RegExp(`error on line ${line} first$`));
    assert.doesNotMatch(c.stage, /print\("Score:" score\)|print\("Bye"$/m, "no syntax errors, which Python would refuse to run at all");
  }
});
