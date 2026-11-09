// IDE Detective (J277 2.5 Programming languages and IDEs): click the part of a mock IDE that does a
// job (run button, line numbers, breakpoint, variables, error list, console, syntax highlighting);
// name the IDE facility (editor, error diagnostics, run-time environment, translator); and predict
// what an interpreter and a compiler do with a program that has an error in it.
(() => {
"use strict";
const pickOne = list => list[Math.floor(Math.random() * list.length)];

// --- The mock IDE ------------------------------------------------------------------------------------
const CODE = [
  [["kw", "total"], ["", " = "], ["num", "0"]],
  [["kw", "for"], ["", " i "], ["kw", "in"], ["", " range("], ["num", "1"], ["", ", "], ["num", "4"], ["", "):"]],
  [["", "    total = total + i"]],
  [["fn", "print"], ["", "("], ["str", "\"Total:\""], ["", ", total)"]],
  [["fn", "print"], ["", "("], ["str", "\"Average:\""], ["", ", "], ["err", "totl"], ["", " / "], ["num", "3"], ["", ")"]],
];
CODE[0][0][0] = ""; // "total" is a name, not a keyword
const PARTS = {
  run: { prompt: "Click the button that runs the program inside the IDE.", why: "The Run button runs the program in the IDE's run-time environment, so you can test it without leaving the IDE." },
  lines: { prompt: "Click the line numbers, which help you find the line an error is on.", why: "Line numbers are an editor feature: error messages say which line to look at, and these help you find it." },
  breakpoint: { prompt: "Click the breakpoint: where the program will pause so you can check what's going on.", why: "A breakpoint (the red dot) pauses the program on that line, so you can check the variables and step through it." },
  watch: { prompt: "Click the panel showing the values of the variables while the program runs.", why: "The variables panel shows each variable's value as the program runs, which helps you track down logic errors." },
  errors: { prompt: "Click where the IDE's error diagnostics tell you what's wrong.", why: "Error diagnostics list each error and the line it's on, so you can find and fix it." },
  console: { prompt: "Click where the program's output appears when it runs.", why: "The console in the run-time environment shows the program's output, and lets you type its input." },
  code: { prompt: "Click the code the editor is colouring with syntax highlighting.", why: "Syntax highlighting colours keywords, strings and numbers, so typing mistakes stand out." },
};
function ideHTML() {
  const line = (tokens, i) => `<div class="ide__line${i === 4 ? " has-error" : ""}">${tokens.map(([cls, t]) => `<span class="${cls ? `ide-${cls}` : ""}">${escapeHtml(t)}</span>`).join("")}</div>`;
  return `<div class="ide" role="group" aria-label="An IDE window">
    <div class="ide__bar"><span class="ide__dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="ide__file">average.py</span>
      <button type="button" class="ide__run ide-part" data-part="run" aria-label="Run button">${icon("play", 13)} Run</button></div>
    <div class="ide__main">
      <div class="ide__gutter ide-part" data-part="lines" role="button" tabindex="0" aria-label="Line numbers">${CODE.map((_, i) => `<span>${i + 1}</span>`).join("")}</div>
      <button type="button" class="ide__bp ide-part" data-part="breakpoint" aria-label="Breakpoint on line 3"></button>
      <div class="ide__code ide-part" data-part="code" role="button" tabindex="0" aria-label="The code, with syntax highlighting">${CODE.map(line).join("")}</div>
      <div class="ide__watch ide-part" data-part="watch" role="button" tabindex="0" aria-label="Variables panel"><b>Variables</b><span>total = 3</span><span>i = 2</span></div>
    </div>
    <div class="ide__bottom">
      <div class="ide__console ide-part" data-part="console" role="button" tabindex="0" aria-label="Console"><b>Console</b><code>Total: 6</code></div>
      <div class="ide__errors ide-part" data-part="errors" role="button" tabindex="0" aria-label="Error list"><b>${icon("alert", 13)} Errors</b><code>Line 5: NameError: name 'totl' is not defined</code></div>
    </div></div>`;
}
function spot(part) {
  return {
    kind: "spot", prompt: PARTS[part].prompt, answer: part, why: PARTS[part].why, slow: 20, stageClass: "ide-stage",
    stageText: "A mock IDE: a toolbar with a Run button, line numbers, a breakpoint on line 3, the code, a variables panel, a console and an error list.",
    answerText: () => ({ run: "the Run button", lines: "the line numbers", breakpoint: "the breakpoint", watch: "the variables panel", errors: "the error list", console: "the console", code: "the highlighted code" })[part],
    mount(stage, api) {
      stage.innerHTML = ideHTML();
      stage.querySelectorAll(".ide-part").forEach(el => {
        const pick = () => api.submit(el.dataset.part, el);
        el.addEventListener("click", pick);
        el.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && el.tagName !== "BUTTON") { e.preventDefault(); pick(); } });
      });
    },
    reveal(stage, given) {
      stage.querySelector(`[data-part="${part}"]`)?.classList.add("is-answer");
      if (given !== part) stage.querySelector(`[data-part="${given}"]`)?.classList.add("is-wrong");
    },
  };
}

// --- Which facility? ---------------------------------------------------------------------------------------
const TOOLS = [
  ["editor", "Keywords like if and while appear in a different colour"],
  ["editor", "It suggests the rest of a variable's name as you type it"],
  ["editor", "Code inside a loop is indented for you automatically"],
  ["errors", "Line 12 is underlined in red, with the message 'missing bracket'"],
  ["errors", "A list of every error in the program, each with the line it's on"],
  ["runtime", "You press Run, and the program runs inside the IDE so you can test it"],
  ["runtime", "The program's output appears in a console inside the IDE, where you can type its input"],
  ["translator", "Turns your Python into machine code the processor can run"],
  ["translator", "Compiles the whole program into an executable file"],
];
const TOOL_NAMES = { editor: "Editor", errors: "Error diagnostics", runtime: "Run-time environment", translator: "Translator" };
const TOOL_WHY = {
  editor: "The editor is where you write code, with features like syntax highlighting, auto-complete, auto-indent and line numbers.",
  errors: "Error diagnostics find errors and tell you what and where they are.",
  runtime: "The run-time environment lets you run and test the program inside the IDE, and see its output.",
  translator: "The IDE's translator (a compiler or interpreter) turns your code into machine code the processor can run.",
};
const tool = ([answer, text]) => ({ kind: "tool", prompt: "Which IDE facility is this?", fact: text, answer, options: Object.entries(TOOL_NAMES), why: TOOL_WHY[answer] });

// --- Compiler or interpreter? ----------------------------------------------------------------------------------
const PROGRAM = ['print("Ready")', 'name = "Sam"', 'print("Hello", name)', 'score = 10', 'print("Score:", score)', 'print("Bye")'];
// Each error is a misspelt name, found when that line runs: an interpreter (Python's included) runs the
// lines before it, while a compiler finds it before anything runs.
const BROKEN = { 'print("Hello", name)': 'prnt("Hello", name)', 'print("Score:", score)': 'print("Score:", scor)', 'print("Bye")': 'prnt("Bye")' };
const OUTPUTS = { 'print("Ready")': "Ready", 'print("Hello", name)': "Hello Sam", 'print("Score:", score)': "Score: 10", 'print("Bye")': "Bye" };
function translate() {
  const which = pickOne(["interpreter", "compiler"]);
  const bad = pickOne([2, 4, 5]);
  const code = PROGRAM.map((l, i) => (i === bad ? BROKEN[l] : l));
  const before = PROGRAM.slice(0, bad).map(l => OUTPUTS[l]).filter(Boolean);
  const options = [
    ["interpreter", `It prints ${before.map(b => `"${b}"`).join(" and ")}, then stops with an error on line ${bad + 1}`],
    ["compiler", `Nothing runs: it reports the error on line ${bad + 1} first`],
    ["skip", `It skips line ${bad + 1} and runs every other line`],
    ["end", "It runs every line, then lists the error at the end"],
  ];
  return {
    kind: "translate", prompt: `Line ${bad + 1} has an error in it. What happens when this is run through ${which === "interpreter" ? "an interpreter" : "a compiler"}?`,
    stage: `<pre class="ide-listing">${code.map((l, i) => `<span class="fc-ln">${i + 1}</span>${escapeHtml(l)}`).join("\n")}</pre>`, stageClass: "ide-code-stage",
    stageText: code.map((l, i) => `Line ${i + 1}: ${l}`).join(". "), answer: which, options: shuffle(options), columns: 2, logText: `${which}, error on line ${bad + 1}`,
    why: which === "interpreter"
      ? `An interpreter translates and runs one line at a time, so the lines before the error run, then it stops at line ${bad + 1}.`
      : "A compiler translates the whole program before any of it runs, so it finds the error first and nothing runs.",
  };
}
const CHOOSE = [
  ["interpreter", "You're writing a program and want to test each change straight away, seeing exactly where it goes wrong", "An interpreter runs code straight away and stops at the first error, showing where it is: handy while writing and testing."],
  ["compiler", "You want to sell a finished game without giving away the source code", "A compiler produces an executable, so you can share the program without the source code."],
  ["compiler", "The finished program needs to run as fast as possible, again and again", "Compiled code is translated once, in advance, so the executable runs quickly every time."],
];
const choose = ([answer, text, why]) => ({ kind: "translate", prompt: "Compiler or interpreter?", fact: text, answer, why,
  options: [["compiler", "Compiler"], ["interpreter", "Interpreter"]] });

function plan() {
  const parts = shuffle(Object.keys(PARTS)), tools = shuffle(TOOLS);
  const toolPick = shuffle(Object.keys(TOOL_NAMES)).map(k => tools.find(t => t[0] === k));
  return [spot(parts[0]), tool(toolPick[0]), translate(), spot(parts[1]), tool(toolPick[1]), choose(pickOne(CHOOSE)),
    spot(parts[2]), tool(toolPick[2]), translate(), spot(parts[3]), tool(toolPick[3]), translate()];
}

const round = playRound({
  gameId: "ide", badge: "debugger", perfectTitle: "A born debugger",
  kinds: { spot: "Spot it", tool: "IDE facilities", translate: "Compiler or interpreter?" },
  plan,
});
// For automated tests.
window.IdeDetective = { PARTS, TOOLS, PROGRAM, BROKEN, translate, plan, round };
})();
