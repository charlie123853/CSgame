// Gate Builder (J277 2.4 Boolean logic): build AND, OR and NOT circuits to match an expression, with a
// truth table that updates as you change each gate. Also: the expression for a circuit, one row of a
// truth table, and naming a gate from its truth table. Circuits have up to three inputs, as in J277.
(() => {
"use strict";
const pickOne = list => list[Math.floor(Math.random() * list.length)];

// --- Expressions --------------------------------------------------------------------------------------
// { v: "A" } | { op: "AND" | "OR", l, r } | { op: "NOT", c }, and in templates { slot: i, l, r } (AND or OR)
// and { uslot: i, c } (NOT, or WIRE for no gate).
function evaluate(t, env, ops) {
  if (t.v) return env[t.v];
  if (t.slot !== undefined) { const a = evaluate(t.l, env, ops), b = evaluate(t.r, env, ops); return ops[t.slot] === "AND" ? a & b : a | b; }
  if (t.uslot !== undefined) { const a = evaluate(t.c, env, ops); return ops[t.uslot] === "NOT" ? 1 - a : a; }
  if (t.op === "NOT") return 1 - evaluate(t.c, env, ops);
  const a = evaluate(t.l, env, ops), b = evaluate(t.r, env, ops);
  return t.op === "AND" ? a & b : a | b;
}
function text(t, ops, top = true) {
  if (t.v) return t.v;
  // NOT inside a bigger expression gets brackets, so (NOT A) OR B can't be misread as NOT (A OR B).
  const not = c => (top ? `NOT ${text(c, ops, false)}` : `(NOT ${text(c, ops, false)})`);
  if (t.uslot !== undefined) return ops[t.uslot] === "NOT" ? not(t.c) : text(t.c, ops, top);
  if (t.op === "NOT") return not(t.c);
  const op = t.slot !== undefined ? ops[t.slot] : t.op;
  const inner = `${text(t.l, ops, false)} ${op} ${text(t.r, ops, false)}`;
  return top ? inner : `(${inner})`;
}
const inputsOf = t => [...new Set(JSON.stringify(t).match(/"v":"[A-C]"/g).map(m => m.slice(5, 6)))].sort();
const rows = vars => Array.from({ length: 1 << vars.length }, (_, i) => Object.fromEntries(vars.map((v, k) => [v, (i >> (vars.length - 1 - k)) & 1])));
const table = (t, ops) => rows(inputsOf(t)).map(env => evaluate(t, env, ops)).join("");

// --- Templates, with where each part is drawn --------------------------------------------------------
// slots: the kind of each slot ("b" for AND/OR, "u" for NOT or no gate). pos: where each slot sits.
const A = { v: "A" }, B = { v: "B" }, C = { v: "C" };
const TEMPLATES = {
  one: { tree: { slot: 0, l: A, r: B }, slots: ["b"], h: 200, inputs: { A: 70, B: 130 }, pos: [[200, 100]], out: [260, 100] },
  notAfter: { tree: { uslot: 1, c: { slot: 0, l: A, r: B } }, slots: ["b", "u"], h: 200, inputs: { A: 70, B: 130 }, pos: [[160, 100], [280, 100]], out: [340, 100] },
  notFirst: { tree: { slot: 1, l: { uslot: 0, c: A }, r: B }, slots: ["u", "b"], h: 200, inputs: { A: 70, B: 130 }, pos: [[110, 70], [260, 100]], out: [320, 100] },
  three: { tree: { slot: 1, l: { slot: 0, l: A, r: B }, r: C }, slots: ["b", "b"], h: 240, inputs: { A: 60, B: 120, C: 190 }, pos: [[150, 90], [300, 140]], out: [360, 140] },
  threeNot: { tree: { slot: 2, l: { slot: 0, l: A, r: B }, r: { uslot: 1, c: C } }, slots: ["b", "u", "b"], h: 240, inputs: { A: 60, B: 120, C: 190 }, pos: [[150, 90], [150, 190], [300, 140]], out: [360, 140] },
};
const choicesFor = kind => (kind === "b" ? ["AND", "OR"] : ["NOT", "WIRE"]);
const randomOps = tpl => tpl.slots.map(k => pickOne(choicesFor(k)));
const allOps = tpl => tpl.slots.reduce((acc, k) => acc.flatMap(ops => choicesFor(k).map(o => [...ops, o])), [[]]);

// Gate shapes, as in Logic Lab: a gate drawn at x..x+60, its output at (x + 60, y).
function gateShape(op, x, y) {
  if (op === "AND") return `<path class="gb-gate" d="M${x},${y - 20} H${x + 30} A20,20 0 0 1 ${x + 30},${y + 20} H${x} Z"/>`;
  if (op === "OR") return `<path class="gb-gate" d="M${x},${y - 20} Q${x + 15},${y} ${x},${y + 20} Q${x + 42},${y + 20} ${x + 60},${y} Q${x + 42},${y - 20} ${x},${y - 20} Z"/>`;
  if (op === "NOT") return `<path class="gb-gate" d="M${x + 4},${y - 16} L${x + 46},${y} L${x + 4},${y + 16} Z"/><circle class="gb-gate" cx="${x + 51}" cy="${y}" r="5"/>`;
  return `<rect class="gb-empty" x="${x + 4}" y="${y - 16}" width="52" height="32" rx="8"/><path class="gb-wire" d="M${x},${y} H${x + 60}"/>`;
}
// Draws a template's circuit. interactive: the slots are buttons that change gate.
function circuit(tpl, ops, { interactive = false } = {}) {
  const wires = [], parts = [];
  const route = ([sx, sy], [tx, ty]) => { const mid = Math.round((sx + tx) / 2); wires.push(`<path class="gb-wire" d="M${sx},${sy} H${mid} V${ty} H${tx}"/>`); };
  // Returns the point where t's signal comes out, drawing as it goes.
  const draw = t => {
    if (t.v) return [60, tpl.inputs[t.v]];
    const i = t.slot !== undefined ? t.slot : t.uslot, [x, y] = tpl.pos[i];
    if (t.slot !== undefined) { route(draw(t.l), [x, y - 10]); route(draw(t.r), [x, y + 10]); }
    else route(draw(t.c), [x, y]);
    const op = ops[i], label = op === "WIRE" ? "no gate" : op;
    parts.push(interactive
      ? `<g class="gb-slot" role="button" tabindex="0" data-slot="${i}" aria-label="Gate ${i + 1}: ${label}. Press to change it.">${gateShape(op, x, y)}<text class="gb-op" x="${x + 26}" y="${y + 4}">${label}</text></g>`
      : `<g>${gateShape(op, x, y)}<text class="gb-op" x="${x + 26}" y="${y + 4}">${label}</text></g>`);
    return [x + 60, y];
  };
  const end = draw(tpl.tree);
  route(end, tpl.out);
  const labels = Object.entries(tpl.inputs).map(([v, y]) => `<text class="gb-in" x="30" y="${y + 6}">${v}</text><path class="gb-wire" d="M44,${y} H60"/>`).join("");
  return `<svg class="gb-svg" viewBox="0 0 400 ${tpl.h}" role="img" aria-label="A logic circuit: Q = ${text(tpl.tree, ops)}">${wires.join("")}${labels}${parts.join("")}
    <circle class="gb-lamp" cx="${tpl.out[0] + 12}" cy="${tpl.out[1]}" r="9"/><text class="gb-in" x="${tpl.out[0] + 30}" y="${tpl.out[1] + 6}">Q</text></svg>`;
}
function truthTable(tpl, ops, highlight = null) {
  const vars = inputsOf(tpl.tree);
  return `<table class="gb-table"><thead><tr>${vars.map(v => `<th>${v}</th>`).join("")}<th>Q</th></tr></thead><tbody>${rows(vars).map((env, i) => {
    const q = evaluate(tpl.tree, env, ops);
    return `<tr${highlight === i ? ' class="is-row"' : ""}>${vars.map(v => `<td>${env[v]}</td>`).join("")}<td class="gb-q${q ? " is-on" : ""}">${q}</td></tr>`;
  }).join("")}</tbody></table>`;
}

// --- Challenges ----------------------------------------------------------------------------------------
function build(name) {
  const tpl = TEMPLATES[name];
  const start = tpl.slots.map(k => (k === "b" ? "AND" : "WIRE"));
  let target;
  do target = randomOps(tpl); while (table(tpl.tree, target) === table(tpl.tree, start));
  const goal = text(tpl.tree, target);
  const c = {
    kind: "build", prompt: `Build this circuit: Q = ${goal}`, answer: target.join(","), slow: 45, stageClass: "gb-stage", logText: `Build Q = ${goal}`,
    stageText: "A circuit with gates you can change. Press a gate to switch it between AND and OR, or NOT and no gate.",
    why: `Q = ${goal}: ${tpl.slots.length === 1 ? "one gate" : "each gate"} set to match the expression, so its truth table is ${table(tpl.tree, target).split("").join(", ")}.`,
    check: given => table(tpl.tree, String(given).split(",")) === table(tpl.tree, target),
    answerText: () => `Q = ${goal}`,
    mount(stage, api) {
      const ops = start.slice();
      const draw = focus => {
        stage.innerHTML = `<div class="gb-build">${circuit(tpl, ops, { interactive: !c.done })}${truthTable(tpl, ops)}</div><p class="gb-now">Your circuit: <b>Q = ${escapeHtml(text(tpl.tree, ops))}</b></p>`;
        stage.querySelectorAll("[data-slot]").forEach(g => {
          const flip = () => { const i = Number(g.dataset.slot), list = choicesFor(tpl.slots[i]); ops[i] = list[(list.indexOf(ops[i]) + 1) % list.length]; Sfx.play("click"); draw(i); };
          g.addEventListener("click", flip);
          g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); } });
        });
        if (focus !== undefined) stage.querySelector(`[data-slot="${focus}"]`)?.focus();
      };
      draw();
      api.answers.className = "rd-answers rd-answers--row";
      api.answers.innerHTML = `<span class="rd-note">Press a gate to change it</span><button type="button" class="btn btn--primary" data-round-action id="check">Check ${icon("check", 15)}</button>`;
      api.answers.querySelector("#check").onclick = () => api.submit(ops.join(","), stage.querySelector(".gb-svg"));
      c.redraw = () => draw();
    },
    reveal(stage, given, ok) {
      c.done = true;
      if (!ok) stage.insertAdjacentHTML("beforeend", `<div class="gb-answer"><span>The circuit it needed:</span>${circuit(tpl, target)}${truthTable(tpl, target)}</div>`);
      stage.querySelectorAll("[data-slot]").forEach(g => { g.removeAttribute("role"); g.removeAttribute("tabindex"); });
    },
  };
  return c;
}
// Three wrong expressions from the same circuit with other gates, each with a different truth table.
function expressionOptions(tpl, ops) {
  const right = text(tpl.tree, ops), seen = new Set([table(tpl.tree, ops)]), wrong = [];
  for (const o of shuffle(allOps(tpl))) {
    const t = table(tpl.tree, o);
    if (!seen.has(t) && wrong.length < 3) { seen.add(t); wrong.push(text(tpl.tree, o)); }
  }
  return shuffle([right, ...wrong]).map(e => [e, `Q = ${e}`]);
}
function expression(name) {
  const tpl = TEMPLATES[name], ops = randomOps(tpl);
  return { kind: "expr", prompt: "Which expression matches this circuit?", stage: circuit(tpl, ops), stageClass: "gb-stage", stageText: `A logic circuit`,
    answer: text(tpl.tree, ops), options: expressionOptions(tpl, ops), codeOptions: true, columns: 2, logText: `Circuit for Q = ${text(tpl.tree, ops)}`,
    why: `Follow the signals from the inputs to Q: the circuit gives Q = ${text(tpl.tree, ops)}.` };
}
function row(name) {
  const tpl = TEMPLATES[name], ops = randomOps(tpl), vars = inputsOf(tpl.tree);
  const all = rows(vars), i = Math.floor(Math.random() * all.length), env = all[i], q = evaluate(tpl.tree, env, ops);
  const inputs = vars.map(v => `${v} = ${env[v]}`).join(", ");
  return { kind: "row", prompt: `Q = ${text(tpl.tree, ops)}. What is Q when ${inputs}?`, answer: String(q), options: [["0", "0 (false)"], ["1", "1 (true)"]],
    // The truth table, with the asked-for row's Q hidden.
    stage: truthTable(tpl, ops, i).replace(/(<tr class="is-row">(?:<td>[01]<\/td>)+)<td class="gb-q[^"]*">[01]<\/td>/, '$1<td class="gb-q is-ask">?</td>'),
    stageClass: "gb-stage", stageText: `Truth table for Q = ${text(tpl.tree, ops)}, with the row ${inputs} to fill in.`,
    why: `With ${inputs}: Q = ${text(tpl.tree, ops)} works out as ${q}.` };
}
function gate() {
  const op = pickOne(["AND", "OR", "NOT"]);
  const tpl = op === "NOT" ? { tree: { op: "NOT", c: A } } : { tree: { op, l: A, r: B } };
  const why = { AND: "AND outputs 1 only when both inputs are 1.", OR: "OR outputs 1 when at least one input is 1.", NOT: "NOT has one input and outputs the opposite of it." }[op];
  return { kind: "gate", prompt: "Which gate has this truth table?", stage: truthTable(tpl, []), stageClass: "gb-stage", stageText: "A truth table",
    answer: op, options: [["AND", "AND"], ["OR", "OR"], ["NOT", "NOT"]], why };
}

function plan() {
  const mid = shuffle(["notAfter", "notFirst"]);
  return [gate(), build("one"), row(pickOne(["one", "notAfter", "notFirst"])), build(mid[0]), expression(pickOne(["notAfter", "three"])), build("three"),
    gate(), expression(pickOne(["notFirst", "threeNot"])), build(mid[1]), row(pickOne(["three", "threeNot"])), expression("threeNot"), build("threeNot")];
}

const round = playRound({
  gameId: "gates", badge: "circuit-maker", perfectTitle: "Circuit maker",
  kinds: { build: "Build it", expr: "Expressions", row: "Truth tables", gate: "Name the gate" },
  plan,
});
// For automated tests.
window.GateBuilder = { evaluate, text, table, TEMPLATES, allOps, build, expression, row, plan, round };
})();
