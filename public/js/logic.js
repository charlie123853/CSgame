const $ = id => document.getElementById(id);

// Expression trees: { v: "A" } | { op: "NOT", c } | { op: "AND"|"OR", l, r }
const V = v => ({ v });
const NOT = c => ({ op: "NOT", c });
const BIN = (op, l, r) => ({ op, l, r });
const randOp = () => pick(["AND", "OR"]);

function genExpr(level) {
  if (level === 1) return pick([BIN("AND", V("A"), V("B")), BIN("OR", V("A"), V("B")), NOT(V("A"))]);
  if (level === 2) {
    const r = randInt(0, 2);
    if (r === 0) return NOT(BIN(randOp(), V("A"), V("B")));
    if (r === 1) return Math.random() < 0.5 ? BIN(randOp(), NOT(V("A")), V("B")) : BIN(randOp(), V("A"), NOT(V("B")));
    return BIN(randOp(), NOT(V("A")), NOT(V("B")));
  }
  // Level 3: three inputs, two binary gates, up to one NOT.
  const leaves = [V("A"), V("B"), V("C")];
  const notAt = randInt(0, 5); // 0-2 negate an input, 3 negate the inner gate, 4 negate output, 5 none
  if (notAt <= 2) leaves[notAt] = NOT(leaves[notAt]);
  let inner, e;
  if (Math.random() < 0.5) {
    inner = BIN(randOp(), leaves[0], leaves[1]);
    if (notAt === 3) inner = NOT(inner);
    e = BIN(randOp(), inner, leaves[2]);
  } else {
    inner = BIN(randOp(), leaves[1], leaves[2]);
    if (notAt === 3) inner = NOT(inner);
    e = BIN(randOp(), leaves[0], inner);
  }
  return notAt === 4 ? NOT(e) : e;
}

const varsOf = e => e.v ? [e.v] : e.op === "NOT" ? varsOf(e.c) : [...new Set([...varsOf(e.l), ...varsOf(e.r)])].sort();

function evaluate(e, env) {
  if (e.v) return env[e.v];
  if (e.op === "NOT") return 1 - evaluate(e.c, env);
  const a = evaluate(e.l, env), b = evaluate(e.r, env);
  return e.op === "AND" ? a & b : a | b;
}

// All input combinations in standard truth-table order (000, 001, ...).
function rowsFor(vars) {
  return Array.from({ length: 2 ** vars.length }, (_, i) =>
    Object.fromEntries(vars.map((v, j) => [v, (i >> (vars.length - 1 - j)) & 1])));
}

const truthString = (e, vars) => rowsFor(vars).map(env => evaluate(e, env)).join("");

function format(e, top = true) {
  if (e.v) return e.v;
  if (e.op === "NOT") return "NOT " + (e.c.v ? e.c.v : "(" + format(e.c, true) + ")");
  const s = `${format(e.l, false)} ${e.op} ${format(e.r, false)}`;
  return top ? s : "(" + s + ")";
}

// ---------- Drawing ----------
const COL = 110, GATE_W = 60, SPACING = 56, MARGIN_X = 70, TOP = 30;

function depthOf(e) { return e.v ? -1 : 1 + Math.max(...(e.op === "NOT" ? [depthOf(e.c)] : [depthOf(e.l), depthOf(e.r)])); }

function drawCircuit(e, showLabels, inputValues) {
  const maxDepth = depthOf(e);
  let leafIndex = 0;
  const wires = [], gates = [], labels = [];

  // Lays out a node; returns the coordinates of its output point.
  function layout(node, depth) {
    if (node.v) {
      const y = TOP + leafIndex++ * SPACING;
      const val = inputValues ? ` = ${inputValues[node.v]}` : "";
      labels.push(`<text x="8" y="${y + 5}" class="lbl">${node.v}${val}</text>`);
      return { x: inputValues ? 52 : 28, y, leaf: true };
    }
    const x = MARGIN_X + 20 + (maxDepth - depth) * COL;
    const kids = node.op === "NOT" ? [layout(node.c, depth + 1)] : [layout(node.l, depth + 1), layout(node.r, depth + 1)];
    const y = kids.reduce((s, k) => s + k.y, 0) / kids.length;
    const pins = node.op === "NOT" ? [y] : [y - 10, y + 10];
    kids.forEach((k, i) => {
      const pinX = node.op === "OR" ? x + 6 : x;
      const midX = x - 18 - i * 8;
      wires.push(`M${k.x},${k.y} H${midX} V${pins[i]} H${pinX}`);
    });
    gates.push(gateShape(node.op, x, y));
    if (showLabels) labels.push(`<text x="${x + 18}" y="${y + 36}" class="glbl">${node.op}</text>`);
    return { x: x + GATE_W, y };
  }

  const out = layout(e, 0);
  const width = out.x + 70;
  const height = TOP * 2 + (leafIndex - 1) * SPACING + 10;
  wires.push(`M${out.x},${out.y} H${out.x + 30}`);
  labels.push(`<text x="${out.x + 36}" y="${out.y + 5}" class="lbl">Q</text>`);
  const svg = $("circuit");
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.setAttribute("width", width);
  svg.setAttribute("height", height);
  svg.innerHTML = `<style>
      .wire{fill:none;stroke:var(--label-3);stroke-width:2}
      .gate{fill:var(--bg-elevated-2);stroke:var(--accent);stroke-width:2.5}
      .lbl{fill:var(--label);font:600 16px var(--font)}
      .glbl{fill:var(--label-3);font:500 11px var(--font)}
    </style>
    ${wires.map(d => `<path class="wire" d="${d}"/>`).join("")}
    ${gates.join("")}${labels.join("")}`;
}

function gateShape(op, x, y) {
  if (op === "AND") return `<path class="gate" d="M${x},${y - 20} H${x + 30} A20,20 0 0 1 ${x + 30},${y + 20} H${x} Z"/>`;
  if (op === "OR") return `<path class="gate" d="M${x},${y - 20} Q${x + 15},${y} ${x},${y + 20} Q${x + 42},${y + 20} ${x + 60},${y} Q${x + 42},${y - 20} ${x},${y - 20} Z"/>`;
  return `<path class="gate" d="M${x},${y - 16} L${x + 44},${y} L${x},${y + 16} Z"/><circle class="gate" cx="${x + 50}" cy="${y}" r="5"/><path class="wire" d="M${x + 55},${y} H${x + 60}"/>`;
}

// ---------- Game ----------
let mode = "table", expr, vars, solved, score = 0, streak = 0, extra;
const MODE_NAMES = { table: "Truth table", expr: "Match the expression", output: "Predict the output" };
$("best").textContent = fmtNum(getBest("logic"));

$("modes").onclick = ev => {
  const btn = ev.target.closest("button");
  if (!btn) return;
  mode = btn.dataset.mode;
  [...$("modes").children].forEach(b => b.setAttribute("aria-selected", String(b === btn)));
  newRound();
};
$("level").onchange = newRound;
$("labels").onchange = () => drawCircuit(expr, $("labels").checked, extra?.env);
$("next").onclick = newRound;
$("check").onclick = check;

function newRound() {
  const level = Number($("level").value);
  expr = genExpr(level);
  vars = varsOf(expr);
  solved = false;
  extra = null;
  hideFeedback($("feedback"));
  $("check").classList.remove("hidden");
  // Before an answer, a new circuit is the secondary choice (skip); afterwards it's the way on.
  $("next").className = "btn btn--secondary";
  $("next").textContent = "New circuit";
  $("tag").textContent = `${MODE_NAMES[mode]} · Level ${level}`;

  if (mode === "table") {
    $("prompt").textContent = "Click the Q cells to complete the truth table for this circuit.";
    drawCircuit(expr, $("labels").checked);
    const rows = rowsFor(vars);
    $("work").innerHTML = `<table class="tt"><tr>${vars.map(v => `<th>${v}</th>`).join("")}<th>Q</th></tr>` +
      rows.map((env, i) => `<tr>${vars.map(v => `<td>${env[v]}</td>`).join("")}<td class="toggle" data-row="${i}">?</td></tr>`).join("") +
      "</table>";
    $("work").querySelectorAll(".toggle").forEach(td => td.onclick = () => {
      if (solved) return;
      td.textContent = td.textContent === "1" ? "0" : "1";
    });
  } else if (mode === "expr") {
    $("prompt").textContent = "Which Boolean expression matches this logic circuit?";
    drawCircuit(expr, $("labels").checked);
    // Compare over all three inputs so expressions using different inputs can be told apart.
    const ALL = ["A", "B", "C"];
    const options = [expr];
    const seen = new Set([truthString(expr, ALL)]);
    const candidates = level === 1
      ? shuffle([BIN("AND", V("A"), V("B")), BIN("OR", V("A"), V("B")), NOT(V("A")), NOT(V("B"))])
      : Array.from({ length: 500 }, () => genExpr(level)).filter(d => varsOf(d).join() === vars.join());
    for (const d of candidates) {
      const t = truthString(d, ALL);
      if (options.length < 4 && !seen.has(t)) { seen.add(t); options.push(d); }
    }
    $("work").innerHTML = shuffle(options).map(o =>
      `<button type="button" class="option option--mono" data-correct="${o === expr}">Q = ${format(o)}</button>`).join("");
    $("check").classList.add("hidden");
    $("work").querySelectorAll(".option").forEach(b => b.onclick = () => answerExpr(b));
  } else {
    const env = Object.fromEntries(vars.map(v => [v, randInt(0, 1)]));
    extra = { env };
    $("prompt").textContent = "With these inputs, what is the output Q?";
    drawCircuit(expr, $("labels").checked, env);
    $("work").innerHTML = `<div class="logic-choices">
      <button type="button" class="option option--inline option--mono" data-v="0">Q = 0</button>
      <button type="button" class="option option--inline option--mono" data-v="1">Q = 1</button></div>`;
    $("check").classList.add("hidden");
    $("work").querySelectorAll(".option").forEach(b => b.onclick = () => answerOutput(b));
  }
}

function award(ok, points) {
  solved = true;
  if (ok) {
    streak++;
    score += points + (streak - 1) * 5;
    Arcade.hit(4 + 2 * Number($("level").value));
    Arcade.progress("logic", score);
    if (streak === 10) Arcade.unlock("logic-lord");
  } else {
    streak = 0;
    Arcade.miss();
  }
  $("score").textContent = fmtNum(score);
  $("streak").textContent = streak;
  $("best").textContent = fmtNum(getBest("logic"));
  $("check").classList.add("hidden");
  $("next").className = "btn btn--primary";
  $("next").innerHTML = `Next circuit ${icon("arrow", 16)}`;
  $("next").focus({ preventScroll: true });
}

function check() {
  if (solved) return;
  const cells = [...$("work").querySelectorAll(".toggle")];
  if (cells.some(c => c.textContent === "?")) {
    showFeedback($("feedback"), "warn", "Fill in every Q cell first. Click a cell to switch it between 0 and 1.");
    return;
  }
  const rows = rowsFor(vars);
  let right = 0;
  cells.forEach((c, i) => {
    const expected = evaluate(expr, rows[i]);
    const ok = Number(c.textContent) === expected;
    if (ok) right++;
    c.classList.add(ok ? "right" : "wrongc");
    // A wrong cell keeps the player's answer, struck through, beside the right one.
    if (!ok) c.innerHTML = `<s class="tt-was">${c.textContent}</s> ${expected}`;
  });
  const ok = right === cells.length;
  award(ok, 10 * Number($("level").value) + 10);
  showFeedback($("feedback"), ok, ok
    ? `Every row is correct. Q = <b>${format(expr)}</b>`
    : `${right} of ${cells.length} rows correct. The circuit is Q = <b>${format(expr)}</b>. Corrections are shown in red.`);
}

function answerExpr(btn) {
  if (solved) return;
  const ok = btn.dataset.correct === "true";
  $("work").querySelectorAll(".option").forEach(b => {
    b.disabled = true;
    if (b.dataset.correct === "true") b.classList.add("correct");
  });
  if (!ok) btn.classList.add("wrong");
  award(ok, 10 * Number($("level").value));
  showFeedback($("feedback"), ok, ok ? `Correct. The circuit is Q = <b>${format(expr)}</b>.` : `Not quite. The circuit is Q = <b>${format(expr)}</b>. Trace from the inputs on the left to Q on the right.`);
}

function answerOutput(btn) {
  if (solved) return;
  const expected = evaluate(expr, extra.env);
  const ok = Number(btn.dataset.v) === expected;
  $("work").querySelectorAll(".option").forEach(b => {
    b.disabled = true;
    if (Number(b.dataset.v) === expected) b.classList.add("correct");
  });
  if (!ok) btn.classList.add("wrong");
  award(ok, 5 * Number($("level").value));
  showFeedback($("feedback"), ok, `${ok ? "Correct." : "Not quite."} Q = ${format(expr)} = <b>${expected}</b> when ${vars.map(v => `${v} = ${extra.env[v]}`).join(", ")}.`);
}

newRound();
