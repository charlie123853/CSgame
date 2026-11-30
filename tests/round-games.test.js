// The round-of-challenges games (CPU Race, Defrag Dash, Tech Dilemmas, Flowchart Factory, Input
// Gatekeeper, Gate Builder, IDE Detective, Data Dash, and the network security games Phish Finder,
// Password Cracker, Malware Lab and Threat Hunter): every round they deal is answerable, and the logic each is
// built on (the race, the disk, the circuits, the brute-force maths…) gives the right answers.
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
  ["phish", "PhishFinder", "1.4"], ["cracker", "PasswordCracker", "1.4"], ["malware", "MalwareLab", "1.4"], ["hunter", "ThreatHunter", "1.4"],
  ["datadash", "DataDash", "2.2"],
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

test("network security has a game for every threat and every way of preventing one", () => {
  const security = catalog.GAMES.filter(g => g.spec === "1.4").map(g => g.id);
  for (const id of ["firewall", "hack", "phish", "cracker", "malware", "hunter"]) assert.ok(security.includes(id), id);
});

test("Phish Finder: every phishing message has enough warning signs, and something that isn't one", () => {
  const { SPOT, JUDGE, TRICKS, plan } = hooks.phish;
  for (const m of plain(SPOT)) {
    const flags = m.parts.filter(p => p.flag), others = m.parts.filter(p => !p.flag);
    assert.ok(flags.length >= 3, `${m.title} has ${flags.length} warning signs`);
    assert.ok(others.length >= 1, `${m.title} has a part that isn't a warning sign`);
    for (const p of flags) assert.ok(p.label && p.flag.length > 20, `${m.title}: "${p.text}" says why it's a warning sign`);
    for (const p of others) assert.ok(p.ok && p.ok.length > 10, `${m.title}: "${p.text}" says why it isn't one`);
  }
  assert.equal(JUDGE.filter(m => m.phish).length, JUDGE.filter(m => !m.phish).length, "as many genuine messages as phishing ones");
  for (let n = 0; n < 50; n++) {
    const round = plan();
    assert.equal(round.filter(c => c.kind === "spot").length, 4);
    assert.deepEqual(plain(round.filter(c => c.kind === "judge").map(c => c.answer).sort()), ["genuine", "genuine", "phish", "phish"]);
    assert.deepEqual(plain(round.filter(c => c.kind === "trick").map(c => c.answer).sort()), Object.keys(TRICKS).sort(), "one of each trick");
  }
});

test("Password Cracker: the brute-force maths, and common passwords fall at once", () => {
  const { isCommon, poolSize, combos, seconds, verdict, needLength, crack, YEAR, TARGETS } = hooks.cracker;
  for (const pw of ["password", "Password1!", "football2026", "Pa$$w0rd", "qwerty123", "Summer2026!", "aaaaaaaaaaaaaaaaaaaa", "abcdefghijklmnop", "123456"]) {
    assert.ok(isCommon(pw), `${pw} is weak`);
    assert.ok(seconds(pw) < 1, `${pw} is cracked at once`);
  }
  for (const pw of ["correcthorsebatterystaple", "kT9#pQ2", "purplecamelrocket", "vqmzhtrw"]) assert.ok(!isCommon(pw), `${pw} isn't common`);
  assert.equal(poolSize("abc"), 26);
  assert.equal(poolSize("aB3!"), 95);
  assert.equal(combos("abc"), 26 ** 3);
  assert.equal(needLength(95, 1000), 11);
  assert.equal(needLength(26, 1000), 15);
  const [thousand, million, lower] = TARGETS;
  assert.ok(verdict("k7#Qp2&xWm9v", thousand).ok, "12 mixed characters last 1,000 years");
  assert.ok(!verdict("k7#Qp2&x", thousand).ok, "8 don't");
  assert.ok(!verdict("k7#Qp2&xWm9", million).ok && verdict("k7#Qp2&xWm9vZ", million).ok);
  assert.ok(verdict("purplecamelrocketjungle", lower).ok, "four random words last 1,000 years");
  assert.ok(!verdict("Purplecamelrocketjungle", lower).ok, "but not with a capital, on a lowercase-only site");
  assert.ok(seconds("purplecamelrocketjungle") >= 1000 * YEAR);
  for (let n = 0; n < 200; n++) {
    const c = crack();
    const times = c.options.map(o => seconds(o[0])).sort((a, b) => b - a);
    assert.equal(seconds(c.answer), times[0]);
    assert.ok(times[0] >= 100 * times[1], `${c.answer} clearly lasts longest`);
    assert.ok(c.options.some(o => isCommon(o[0])), "one of them is a common password");
  }
});

test("Malware Lab: infected files hold a signature, clean ones don't, and the worm spreads where it can", () => {
  const { scan, spread } = hooks.malware;
  for (let n = 0; n < 200; n++) {
    const c = plain(scan());
    const infected = c.files.map((f, i) => (c.db.some(([, sig]) => f.bytes.join(" ").includes(sig)) ? i : null)).filter(i => i !== null);
    assert.equal(infected.join(","), c.answer);
    assert.ok(infected.length >= 1 && infected.length <= 3);
  }
  for (let n = 0; n < 200; n++) {
    const firewall = n % 2 === 0;
    const c = plain(spread(firewall));
    const reach = c.pcs.filter(p => !p.safe && p.id !== c.zero.id && (p.net === c.zero.net || !firewall)).map(p => p.id);
    assert.equal(reach.join(","), c.answer);
    assert.ok(reach.length >= 2);
    assert.ok(c.pcs.some(p => p.net !== c.zero.net && !p.safe), "the other network has something the firewall can protect");
  }
});

test("Threat Hunter: the cipher, the logs and the capture", () => {
  const { caesar, decrypt, makeLog, ATTACKS, sniff, name } = hooks.hunter;
  assert.equal(caesar("ABC", 3), "DEF");
  assert.equal(caesar("XYZ", 3), "ABC");
  assert.equal(caesar(caesar("SECRET", 5), -5), "SECRET");
  for (let n = 0; n < 100; n++) {
    const c = decrypt();
    const k = Number(c.prompt.match(/shifting every letter (\d) places/)[1]);
    const cipher = c.logText.match(/^Decrypt ([A-Z]+)/)[1];
    assert.equal(caesar(cipher, -k), c.answer);
  }
  for (const type of Object.keys(ATTACKS)) {
    for (let n = 0; n < 30; n++) {
      const lines = plain(makeLog(type));
      assert.ok(lines.filter(l => l.attack).length >= 2 && lines.filter(l => !l.attack).length === 5, type);
      assert.ok(lines.every((l, i) => i === 0 || lines[i - 1].time <= l.time), "in time order");
      assert.equal(name(type).answer, type);
    }
  }
  for (let n = 0; n < 50; n++) {
    const packets = plain(sniff().packets);
    assert.equal(packets.filter(p => p.leak).length, 1);
    assert.equal(packets.find(p => p.leak).proto, "HTTP", "only unencrypted traffic gives anything away");
  }
});

test("Data Dash: every answer is what the code really gives", () => {
  const d = hooks.datadash;
  // Each generator, many times over: the answer matches a plain JavaScript reading of the same code.
  for (let n = 0; n < 300; n++) {
    for (const [name, make] of Object.entries(d.OPERATORS)) {
      const c = make();
      const [, a, op, b] = c.text.match(/^x = (\d+) (MOD|DIV|\^|\/|\+) (\d+)/) || [];
      if (name === "order") { const [, x, y, z] = c.text.match(/(\d+) \+ (\d+) \* (\d+)/).map(Number); assert.equal(Number(c.answer), x + y * z); continue; }
      const A = Number(a), B = Number(b);
      const want = { MOD: A % B, DIV: Math.floor(A / B), "^": A ** B, "/": A / B }[op];
      assert.equal(Number(c.answer), want, c.text);
    }
    for (const make of d.LOGIC) {
      const c = make();
      const x = Number((c.text.match(/^x = (\d+)/) || [])[1]);
      const line = c.text.split("\n").pop().replace(/^result = /, "");
      const js = line.replace(/\bAND\b/g, "&&").replace(/\bOR\b/g, "||").replace(/\bNOT\b/g, "!").replace(/\bMOD\b/g, "%").replace(/==/g, "===");
      assert.equal(Boolean(new Function("x", `return ${js}`)(x)), c.answer, c.text);
    }
    const word = "Keyboard";
    assert.equal(d.STRINGS.length(word).answer, "8");
    const sub = d.STRINGS.substring(word);
    const [, start, len] = sub.line.match(/substring\((\d+), (\d+)\)/).map(Number);
    assert.equal(sub.answer, `"${word.substr(start, len)}"`);
    const ascii = d.asciiChallenge();
    if (ascii.text.startsWith("x = ASC")) assert.equal(Number(ascii.answer), ascii.text.match(/"(.)"/)[1].charCodeAt(0));
    else assert.equal(ascii.answer, `"${String.fromCharCode(Number(ascii.text.match(/\d+/)[0]))}"`);
  }
  assert.equal(d.STRINGS.left("Computer").why.includes('"Com'), true);
  // The five J277 data types, and every item's answer is one of them.
  for (const [, type] of [...d.TYPE_ITEMS, ...d.TYPE_VALUES]) assert.ok(["integer", "real", "boolean", "character", "string"].includes(type));
});
