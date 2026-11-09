// Flowchart Factory (J277 2.1 Algorithms: computational thinking and designing algorithms): abstraction,
// decomposition and algorithmic thinking; the flowchart symbols; following a flowchart from an input
// to its output; and finding the error in an algorithm. The flowcharts are drawn here, and every
// output is worked out by running the same steps the chart shows.
(() => {
"use strict";
const pickOne = list => list[Math.floor(Math.random() * list.length)];
const randBetween = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const esc = s => escapeHtml(String(s));

// --- Computational thinking ------------------------------------------------------------------------
const THINKING = [
  ["abstraction", "A tube map leaves out the real distances and street names, and shows only the stations and lines"],
  ["abstraction", "A weather app shows a sun and 21°C, not every reading from the weather station"],
  ["abstraction", "A racing game models how fast each car goes, but not what colour its seats are"],
  ["decomposition", "Building a game by splitting it into the menu, the levels, the scoring and the sound"],
  ["decomposition", "Planning a school trip by breaking it down into transport, tickets, food and permission letters"],
  ["decomposition", "A structure diagram that splits 'Run the quiz' into 'Ask a question', 'Check the answer' and 'Update the score'"],
  ["algorithmic", "Writing out the exact steps, in order, to sort a pile of exam papers alphabetically"],
  ["algorithmic", "Working out the sequence of steps a robot must follow to make a cup of tea"],
];
const THINK_NAMES = { abstraction: "Abstraction", decomposition: "Decomposition", algorithmic: "Algorithmic thinking" };
const THINK_WHY = {
  abstraction: "Abstraction means removing the details that don't matter, so you can focus on the ones that do.",
  decomposition: "Decomposition means breaking a big problem down into smaller problems that are easier to solve.",
  algorithmic: "Algorithmic thinking means working out the steps, in the right order, to solve a problem.",
};
const thinking = ([answer, text]) => ({ kind: "think", prompt: "Which part of computational thinking is this?", fact: text, answer,
  options: Object.entries(THINK_NAMES), why: THINK_WHY[answer] });

// --- Symbols ------------------------------------------------------------------------------------------
const SYMBOLS = {
  terminal: { name: "Start or stop (terminal)", draw: (x, y, w = 110, h = 40) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${h / 2}"/>` },
  io: { name: "Input or output", draw: (x, y, w = 120, h = 40) => `<path d="M${x - w / 2 + 14} ${y - h / 2}H${x + w / 2}L${x + w / 2 - 14} ${y + h / 2}H${x - w / 2}Z"/>` },
  process: { name: "Process", draw: (x, y, w = 120, h = 40) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="3"/>` },
  decision: { name: "Decision", draw: (x, y, w = 130, h = 62) => `<path d="M${x} ${y - h / 2}L${x + w / 2} ${y}L${x} ${y + h / 2}L${x - w / 2} ${y}Z"/>` },
  sub: { name: "Sub program", draw: (x, y, w = 120, h = 40) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="3"/><path d="M${x - w / 2 + 10} ${y - h / 2}v${h}M${x + w / 2 - 10} ${y - h / 2}v${h}"/>` },
};
const symbolSvg = (kind, label = "") => `<svg class="fc-symbol" viewBox="0 0 150 76" aria-hidden="true"><g class="fc-shape">${SYMBOLS[kind].draw(75, 38)}</g>${label ? `<text x="75" y="43" class="fc-text">${esc(label)}</text>` : ""}</svg>`;
const USES = [
  ["decision", "Is the password correct?"], ["io", "INPUT name"], ["io", "OUTPUT \"Game over\""], ["process", "score = score + 10"],
  ["terminal", "The very first step of the algorithm"], ["sub", "Call the procedure drawBoard()"], ["decision", "Is lives = 0?"], ["process", "total = price × quantity"],
];
const SYMBOL_WHY = {
  terminal: "A rounded terminal shape marks the start or the end of a flowchart.",
  io: "A parallelogram is for input (data coming in) or output (data going out).",
  process: "A rectangle is a process: a calculation or an assignment.",
  decision: "A diamond is a decision: a yes/no question, with a path out for each answer.",
  sub: "A rectangle with double sides calls a sub program (a procedure or function) defined elsewhere.",
};
function symbol() {
  if (Math.random() < 0.5) {
    const kind = pickOne(Object.keys(SYMBOLS));
    return { kind: "symbol", prompt: "What is this flowchart symbol used for?", stage: `<div class="fc-big">${symbolSvg(kind)}</div>`, stageText: "A flowchart symbol",
      answer: kind, options: shuffle([kind, ...shuffle(Object.keys(SYMBOLS).filter(k => k !== kind)).slice(0, 3)]).map(k => [k, SYMBOLS[k].name]),
      why: SYMBOL_WHY[kind], answerText: () => SYMBOLS[kind].name };
  }
  const [kind, step] = pickOne(USES);
  const others = shuffle(Object.keys(SYMBOLS).filter(k => k !== kind)).slice(0, 3);
  return { kind: "symbol", prompt: `Which symbol would you use for this step?`, fact: step, answer: kind, optionsHTML: true,
    options: shuffle([kind, ...others]).map(k => [k, `${symbolSvg(k)}<span class="sr-only">${SYMBOLS[k].name}</span>`]),
    why: SYMBOL_WHY[kind], answerText: () => SYMBOLS[kind].name };
}

// --- Following a flowchart ------------------------------------------------------------------------------------
// A chart: nodes { id, kind, x, y, text } and edges [from, to, label?, via?] (via: extra points for a loop back).
const SIZE = { terminal: [110, 40], io: [120, 40], process: [120, 40], decision: [130, 62], sub: [120, 40] };
function chartSvg({ nodes, edges, h = 420 }) {
  const at = id => nodes.find(n => n.id === id);
  const lines = edges.map(([from, to, label, via]) => {
    const a = at(from), b = at(to);
    const pts = via ? [[a.x, a.y], ...via, [b.x, b.y]] : a.x === b.x || a.y === b.y ? [[a.x, a.y], [b.x, b.y]] : [[a.x, a.y], [b.x, a.y], [b.x, b.y]];
    // Stop the arrow at the edge of the shape it points to, not its centre (where the shape would hide it).
    const [w, ht] = [b.w ?? SIZE[b.kind][0], b.h ?? SIZE[b.kind][1]], [px, py] = pts[pts.length - 2];
    pts[pts.length - 1] = px === b.x ? [b.x, b.y + (py < b.y ? -ht / 2 : ht / 2)] : [b.x + (px < b.x ? -w / 2 : w / 2), b.y];
    return `<polyline points="${pts.map(p => p.join(",")).join(" ")}" class="fc-line" marker-end="url(#fc-arrow)"/>${label ? `<text x="${(pts[0][0] + pts[1][0]) / 2 + (pts[0][0] === pts[1][0] ? 12 : 0)}" y="${(pts[0][1] + pts[1][1]) / 2 - 6}" class="fc-yesno">${label}</text>` : ""}`;
  }).join("");
  const shapes = nodes.map(n => `<g class="fc-shape">${SYMBOLS[n.kind].draw(n.x, n.y, n.w, n.h)}</g>${String(n.text).split("\n").map((t, i, all) => `<text x="${n.x}" y="${n.y + 5 + (i - (all.length - 1) / 2) * 16}" class="fc-text">${esc(t)}</text>`).join("")}`).join("");
  return `<svg class="fc-chart" viewBox="0 0 520 ${h}" role="img" aria-label="A flowchart"><defs><marker id="fc-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="fc-head"/></marker></defs>
    <g class="fc-lines">${lines}</g>${shapes}</svg>`;
}
// Nodes are drawn over the lines, so each line runs centre to centre and the shapes hide the ends.
const FLOWS = {
  // Selection: one input, one question, two outputs.
  choose() {
    const s = pickOne([
      { v: "age", q: "age >= 18", yes: "Adult", no: "Child", lo: 10, hi: 25 },
      { v: "temp", q: "temp > 20", yes: "Hot", no: "Cold", lo: 12, hi: 28 },
      { v: "score", q: "score >= 40", yes: "Pass", no: "Try again", lo: 25, hi: 55 },
    ]);
    const limit = Number(s.q.match(/\d+/)[0]);
    const x = pickOne([limit, limit - 1, limit + 1, randBetween(s.lo, s.hi)]);
    const yes = s.q.includes(">=") ? x >= limit : x > limit;
    const chart = { nodes: [
      { id: "s", kind: "terminal", x: 260, y: 30, text: "Start" }, { id: "i", kind: "io", x: 260, y: 100, text: `INPUT ${s.v}` },
      { id: "d", kind: "decision", x: 260, y: 185, text: `${s.q} ?`, w: 150 }, { id: "y", kind: "io", x: 420, y: 275, text: `OUTPUT "${s.yes}"`, w: 150 },
      { id: "n", kind: "io", x: 100, y: 275, text: `OUTPUT "${s.no}"`, w: 160 }, { id: "e", kind: "terminal", x: 260, y: 370, text: "Stop" },
    ], edges: [["s", "i"], ["i", "d"], ["d", "y", "Yes", [[335, 185], [420, 185]]], ["d", "n", "No", [[185, 185], [100, 185]]], ["y", "e", null, [[420, 370]]], ["n", "e", null, [[100, 370]]]] };
    return { input: `${s.v} = ${x}`, output: yes ? s.yes : s.no, options: [s.yes, s.no], chart,
      why: `${x} ${s.q.replace(s.v, "").trim()} is ${yes ? "true" : "false"}, so it follows the ${yes ? "Yes" : "No"} path and outputs "${yes ? s.yes : s.no}".` };
  },
  // A loop: add up 1 + 2 + … until n passes the limit.
  loop() {
    const limit = randBetween(3, 6);
    let total = 0;
    for (let n = 1; n <= limit; n++) total += n;
    const chart = { h: 430, nodes: [
      { id: "s", kind: "terminal", x: 200, y: 30, text: "Start" }, { id: "p", kind: "process", x: 200, y: 100, text: "total = 0\nn = 1", h: 50 },
      { id: "d", kind: "decision", x: 200, y: 195, text: `n > ${limit} ?`, w: 140 }, { id: "b", kind: "process", x: 200, y: 300, text: "total = total + n\nn = n + 1", w: 170, h: 50 },
      { id: "o", kind: "io", x: 410, y: 195, text: "OUTPUT total", w: 140 }, { id: "e", kind: "terminal", x: 410, y: 300, text: "Stop" },
    ], edges: [["s", "p"], ["p", "d"], ["d", "b", "No"], ["b", "d", null, [[200, 360], [60, 360], [60, 150], [200, 150]]], ["d", "o", "Yes"], ["o", "e"]] };
    return { input: "(no input)", output: String(total), options: [total, total - limit, total + limit + 1, limit].map(String), chart,
      why: `It adds n while n is no more than ${limit}: ${Array.from({ length: limit }, (_, i) => i + 1).join(" + ")} = ${total}.` };
  },
  // A process, then a decision.
  calc() {
    const k = pickOne([2, 3]), limit = pickOne([10, 15, 20]), x = randBetween(3, 9);
    const y = x * k, big = y > limit, out = big ? y - limit : y;
    const chart = { nodes: [
      { id: "s", kind: "terminal", x: 260, y: 30, text: "Start" }, { id: "i", kind: "io", x: 260, y: 95, text: "INPUT x" },
      { id: "p", kind: "process", x: 260, y: 160, text: `x = x * ${k}` }, { id: "d", kind: "decision", x: 260, y: 240, text: `x > ${limit} ?`, w: 140 },
      { id: "y", kind: "io", x: 420, y: 325, text: `OUTPUT x - ${limit}`, w: 160 }, { id: "n", kind: "io", x: 100, y: 325, text: "OUTPUT x", w: 130 },
      { id: "e", kind: "terminal", x: 260, y: 400, text: "Stop" },
    ], h: 430, edges: [["s", "i"], ["i", "p"], ["p", "d"], ["d", "y", "Yes", [[330, 240], [420, 240]]], ["d", "n", "No", [[190, 240], [100, 240]]], ["y", "e", null, [[420, 400]]], ["n", "e", null, [[100, 400]]]] };
    return { input: `x = ${x}`, output: String(out), options: [out, y, y - limit, x].map(String), chart,
      why: `x becomes ${x} × ${k} = ${y}. ${y} > ${limit} is ${big ? "true" : "false"}, so it outputs ${big ? `${y} − ${limit} = ${out}` : y}.` };
  },
};
function trace(name) {
  const f = FLOWS[name]();
  const options = [...new Set(f.options)].slice(0, 4);
  return { kind: "trace", prompt: f.input === "(no input)" ? "What does this flowchart output?" : `What does this flowchart output when ${f.input}?`,
    stage: chartSvg(f.chart), stageClass: "fc-stage", stageText: "A flowchart", answer: f.output,
    options: shuffle(options).map(o => [o, o]), why: f.why, logText: `Flowchart (${name}), ${f.input}` };
}

// --- Find the error ---------------------------------------------------------------------------------------------
const BUGS = [
  { aim: "This should output the average of three numbers.", code: ["a = input(\"First\")", "b = input(\"Second\")", "c = input(\"Third\")", "average = a + b + c / 3", "print(average)"],
    line: 4, why: "Division happens before addition, so only c is divided by 3. It should be (a + b + c) / 3." },
  { aim: "This should print the numbers 1 to 10.", code: ["for i = 1 to 9", "    print(i)", "next i"],
    line: 1, why: "The loop stops at 9, so 10 is never printed. It should be for i = 1 to 10." },
  { aim: "A mark of 50 or more should pass.", code: ["mark = int(input(\"Mark?\"))", "if mark > 50 then", "    print(\"Pass\")", "else", "    print(\"Fail\")", "endif"],
    line: 2, why: "A mark of exactly 50 fails, because > leaves it out. It should be mark >= 50." },
  { aim: "This should count down from 10 to 1, then stop.", code: ["x = 10", "while x > 0", "    print(x)", "    x = x + 1", "endwhile"],
    line: 4, why: "x goes up instead of down, so x > 0 is always true and the loop never ends. It should be x = x - 1." },
  { aim: "This should add up five numbers the user enters.", code: ["for i = 1 to 5", "    total = 0", "    total = total + int(input(\"Number?\"))", "next i", "print(total)"],
    line: 2, why: "total is set back to 0 every time round the loop, so only the last number is kept. It belongs before the loop." },
  { aim: "This should output the larger of two numbers.", code: ["a = int(input(\"First\"))", "b = int(input(\"Second\"))", "if a > b then", "    print(b)", "else", "    print(a)", "endif"],
    line: 4, why: "When a is bigger it prints b, the smaller one. The two outputs are the wrong way round: line 4 should be print(a)." },
];
function bug(item) {
  const lines = item.code.map((l, i) => `<span class="fc-ln">${i + 1}</span>${esc(l)}`).join("\n");
  const choices = shuffle(item.code.map((_, i) => i + 1).filter(n => n !== item.line)).slice(0, 3).concat(item.line).sort((a, b) => a - b);
  return { kind: "fix", prompt: `${item.aim} Which line has the error?`, stage: `<pre class="fc-code">${lines}</pre>`, stageClass: "fc-code-stage",
    stageText: item.code.map((l, i) => `Line ${i + 1}: ${l}`).join(". "), answer: String(item.line),
    options: choices.map(n => [String(n), `Line ${n}`]), why: item.why, logText: item.aim };
}

function plan() {
  const think = shuffle(THINKING), bugs = shuffle(BUGS);
  const kinds = shuffle(Object.keys(THINK_NAMES)).map(k => think.find(t => t[0] === k));
  const flows = shuffle(["choose", "loop", "calc"]);
  return [thinking(kinds[0]), symbol(), trace(flows[0]), bug(bugs[0]), thinking(kinds[1]), symbol(),
    trace(flows[1]), bug(bugs[1]), thinking(kinds[2]), symbol(), trace(flows[2]), bug(bugs[2])];
}

const round = playRound({
  gameId: "flowchart", badge: "flow-master", perfectTitle: "Flow master",
  kinds: { think: "Computational thinking", symbol: "Symbols", trace: "Follow the flowchart", fix: "Find the error" },
  plan,
});
// For automated tests.
window.FlowchartFactory = { FLOWS, BUGS, THINKING, SYMBOLS, plan, round };
})();
