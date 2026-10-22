// Compile Clash (J277 2.5 Programming languages and IDEs): sort fact cards into the right bin
// before the timer runs out. Three rounds: translators, high- vs low-level languages, IDE features.
(() => {
"use strict";
const $ = id => document.getElementById(id);

const GAME_ID = "translators";
const BADGE = { id: "polyglot", streak: 20 };
const CARDS_PER_ROUND = 8;
const LIVES = 3;
const TIME_START = 10, TIME_STEP = 0.25, TIME_MIN = 5;   // seconds per card
const POINTS = 10, SPEED_MAX = 10, STREAK_BONUS = 5;

// Only facts with one clear answer in the J277 specification are used.
const ROUNDS = [
  {
    id: "translators", title: "Compiler, interpreter or assembler?",
    bins: [{ id: "compiler", name: "Compiler" }, { id: "interpreter", name: "Interpreter" }, { id: "assembler", name: "Assembler" }],
    cards: [
      ["compiler", "Translates the whole program into machine code in one go", "A compiler translates all of the source code before any of it runs."],
      ["compiler", "Produces an executable file that runs without the translator", "Once compiled, the executable runs on its own: users don't need the compiler."],
      ["compiler", "Reports errors after it has tried to translate the whole program", "A compiler lists the errors once it has been through all the code."],
      ["compiler", "The translated program usually runs quickly", "The work of translating is done in advance, so the executable runs fast."],
      ["compiler", "Users of the finished program don't get the source code", "Only the executable is shared, so the source code stays private."],
      ["compiler", "Once translated, it can be run again and again without translating it again", "The executable can be run any number of times without the compiler."],
      ["interpreter", "Translates and runs the program one line at a time", "An interpreter translates a line, runs it, then moves to the next."],
      ["interpreter", "Stops as soon as it reaches an error and shows where it is", "Stopping at the first error makes interpreters handy for finding bugs."],
      ["interpreter", "Handy while writing and debugging a program", "You can run code straight away and see exactly where it fails."],
      ["interpreter", "Needed every time the program runs", "No executable is made, so the interpreter must translate it on every run."],
      ["interpreter", "Usually runs more slowly, because each line is translated as it runs", "Translating while running takes time, so interpreted code is slower."],
      ["interpreter", "Doesn't produce an executable file", "An interpreter runs the code directly; nothing is saved as an executable."],
      ["assembler", "Translates assembly language into machine code", "An assembler is the translator for assembly language, a low-level language."],
      ["assembler", "Turns mnemonics like LDA and ADD into binary instructions", "Assembly mnemonics are translated into machine code by an assembler."],
      ["assembler", "Translates a low-level language, not a high-level one", "Compilers and interpreters translate high-level code; an assembler translates assembly."],
      ["assembler", "Each instruction usually becomes one machine code instruction", "Assembly language maps closely, usually one-to-one, onto machine code."],
    ],
  },
  {
    id: "levels", title: "High-level or low-level?",
    bins: [{ id: "high", name: "High-level" }, { id: "low", name: "Low-level" }],
    cards: [
      ["high", "Uses English-like keywords such as print and while", "High-level languages are designed to be read and written by people."],
      ["high", "Portable: the same code can be used on different types of processor", "High-level code is translated for each processor, so it isn't tied to one."],
      ["high", "Easier to read, write and debug", "Being close to English makes high-level code quicker to write and fix."],
      ["high", "One statement becomes many machine code instructions", "A single high-level line, like a loop, translates into many instructions."],
      ["high", "Python and Java are examples", "Python and Java are high-level languages."],
      ["high", "Must be translated by a compiler or an interpreter", "High-level code has to be translated before the processor can run it."],
      ["high", "You don't need to know how the processor works to use it", "High-level languages hide the details of the hardware."],
      ["low", "Machine code and assembly language", "Machine code and assembly are the two kinds of low-level language."],
      ["low", "Written for one particular type of processor", "Low-level code uses that processor's own instructions, so it isn't portable."],
      ["low", "Gives direct control of the hardware and memory", "Low-level code can work with specific memory addresses and registers."],
      ["low", "Code can be very efficient: fast and small", "Written carefully, low-level code uses little memory and runs quickly."],
      ["low", "Hard to read and write, and easy to make mistakes in", "Low-level code is far from English, so it's slow to write and debug."],
      ["low", "Machine code runs with no translation at all", "Machine code is already binary instructions the processor understands."],
      ["low", "Uses mnemonics such as LDA, STA and ADD", "Mnemonics are short codes used in assembly language, a low-level language."],
    ],
  },
  {
    id: "ide", title: "Which IDE feature is it?",
    bins: [{ id: "editor", name: "Editor" }, { id: "errors", name: "Error diagnostics" }, { id: "runtime", name: "Run-time environment" }, { id: "translator", name: "Translator" }],
    cards: [
      ["editor", "Syntax highlighting colours keywords, strings and comments", "Colouring the code is a feature of the editor where you type it."],
      ["editor", "Auto-indent lines code up inside loops and if statements", "The editor indents code for you as you type."],
      ["editor", "Auto-complete suggests names as you type", "Suggesting variable and function names is an editor feature."],
      ["editor", "Line numbers down the side of the code", "The editor shows line numbers so you can find your way around."],
      ["editor", "Highlights the matching bracket", "Bracket matching in the editor helps you spot missing brackets."],
      ["errors", "Underlines a syntax error with a message", "Spotting errors and explaining them is error diagnostics."],
      ["errors", "Shows the line number where the program went wrong", "Error diagnostics point you to the line with the problem."],
      ["errors", "Explains what went wrong in an error message", "Error messages are part of the IDE's error diagnostics."],
      ["runtime", "Lets you run the program and see its output inside the IDE", "The run-time environment runs your program so you can test it."],
      ["runtime", "Lets you type input while the program is running", "The run-time environment handles input and output as the program runs."],
      ["runtime", "Lets you test the program without leaving the IDE", "Running and testing inside the IDE is the run-time environment."],
      ["translator", "A built-in compiler or interpreter", "IDEs include a translator so the code can be turned into machine code."],
      ["translator", "Turns your source code into something the computer can run", "That's the job of the IDE's translator: a compiler or interpreter."],
    ],
  },
];
const ALL_CARDS = ROUNDS.reduce((n, r) => n + r.cards.length, 0);

// --- State --------------------------------------------------------------------------
let s = null;
let timer = null;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

function show(id, on) { $(id).classList.toggle("hidden", !on); }

function start() {
  s = {
    rounds: ROUNDS.map(r => ({ ...r, deck: shuffle(r.cards).slice(0, CARDS_PER_ROUND) })),
    round: 0, index: -1, score: 0, lives: LIVES, streak: 0, bestStreak: 0, right: 0, wrong: 0,
    byRound: ROUNDS.map(() => ({ right: 0, total: 0 })), card: null, dealt: 0, over: false, paused: false,
  };
  Arcade.combo = 0;
  $("log").innerHTML = "";
  show("intro", false); show("results", false); show("play", true); show("quit", true); show("log-wrap", true);
  beginRound();
}

function beginRound() {
  const r = s.rounds[s.round];
  s.index = -1;
  $("round-title").textContent = r.title;
  $("round-num").textContent = `Round ${s.round + 1} of ${ROUNDS.length}`;
  $("bins").className = `cc-bins cc-bins--${r.bins.length}`;
  $("bins").innerHTML = r.bins.map((b, i) => `<button type="button" class="cc-bin" data-bin="${b.id}">
    <span class="kbd cc-bin__key" aria-hidden="true">${i + 1}</span><span class="cc-bin__name">${escapeHtml(b.name)}</span></button>`).join("");
  $("bins").querySelectorAll(".cc-bin").forEach(btn => { btn.onclick = () => choose(btn.dataset.bin); });
  nextCard();
}

function nextCard() {
  if (!s || s.over) return;
  const r = s.rounds[s.round];
  s.index++;
  if (s.index >= r.deck.length) {
    if (s.round + 1 < s.rounds.length) { s.round++; return beginRound(); }
    return finish();
  }
  const [bin, text, why] = r.deck[s.index];
  s.card = { bin, text, why, round: s.round, limit: Math.max(TIME_MIN, TIME_START - s.dealt * TIME_STEP), started: performance.now(), done: false };
  s.dealt++;
  $("card-text").textContent = text;
  $("card").classList.remove("is-right", "is-wrong");
  if (!reduceMotion) { $("card").classList.remove("cc-deal"); void $("card").offsetWidth; $("card").classList.add("cc-deal"); }
  $("bins").querySelectorAll(".cc-bin").forEach(b => { b.disabled = false; b.classList.remove("is-right", "is-wrong"); });
  renderHud();
  tick();
}

function tick() {
  cancelAnimationFrame(timer);
  const c = s?.card;
  if (!c || c.done || s.over) return;
  if (s.paused) { timer = requestAnimationFrame(tick); return; }
  const left = c.limit - (performance.now() - c.started) / 1000;
  $("timer").style.width = `${Math.max(0, left / c.limit) * 100}%`;
  $("timer").classList.toggle("is-low", left < 2.5);
  if (left <= 0) return choose(null);
  timer = requestAnimationFrame(tick);
}

function choose(binId) {
  const c = s?.card;
  if (!c || c.done || s.over) return;
  c.done = true;
  cancelAnimationFrame(timer);
  const ok = binId === c.bin;
  const r = s.rounds[c.round];
  const stats = s.byRound[c.round];
  stats.total++;
  const rightBtn = $("bins").querySelector(`.cc-bin[data-bin="${c.bin}"]`);
  $("bins").querySelectorAll(".cc-bin").forEach(b => { b.disabled = true; });
  rightBtn.classList.add("is-right");
  let gained = 0;
  if (ok) {
    s.right++; stats.right++; s.streak++; s.bestStreak = Math.max(s.bestStreak, s.streak);
    const left = Math.max(0, c.limit - (performance.now() - c.started) / 1000);
    gained = POINTS + Math.round((left / c.limit) * SPEED_MAX) + (s.streak >= 5 ? STREAK_BONUS : 0);
    s.score += gained;
    $("card").classList.add("is-right");
    Arcade.hit(3, rightBtn);
    if (s.streak === BADGE.streak) Arcade.unlock(BADGE.id);
  } else {
    s.wrong++; s.streak = 0; s.lives--;
    $("card").classList.add("is-wrong");
    if (binId) $("bins").querySelector(`.cc-bin[data-bin="${binId}"]`)?.classList.add("is-wrong");
    Arcade.miss($("card"));
  }
  const binName = r.bins.find(b => b.id === c.bin).name;
  $("log").insertAdjacentHTML("afterbegin", `<li class="cc-log__item ${ok ? "is-right" : "is-wrong"}">
    <span class="cc-log__mark" aria-hidden="true">${icon(ok ? "check" : "x", 14)}</span>
    <span class="cc-log__text"><span class="cc-log__card">${escapeHtml(c.text)}</span>
    <span class="cc-log__why"><b>${escapeHtml(binName)}${ok ? ` · +${gained}` : binId ? "" : " · out of time"}.</b> ${escapeHtml(c.why)}</span></span></li>`);
  renderHud();
  if (s.lives <= 0) { setTimeout(finish, 700); return; }
  setTimeout(nextCard, ok ? 450 : 1100);
}

function renderHud() {
  $("score").textContent = fmtNum(s ? s.score : 0);
  $("streak").textContent = s ? s.streak : 0;
  $("lives").innerHTML = Array.from({ length: LIVES }, (_, i) => `<span class="cc-life${s && i < s.lives ? "" : " is-lost"}" aria-hidden="true">${icon("heart", 15)}</span>`).join("") +
    `<span class="sr-only">${s ? s.lives : LIVES} lives left</span>`;
  const r = s && s.rounds[s.round];
  $("card-num").textContent = r ? `Card ${Math.min(s.index + 1, r.deck.length)} of ${r.deck.length}` : "";
}

function finish() {
  if (!s || s.over) return;
  s.over = true;
  cancelAnimationFrame(timer);
  const { record } = Arcade.finish(GAME_ID, s.score, { xp: 10 + s.right });
  $("best").textContent = fmtNum(getBest(GAME_ID));
  show("play", false); show("quit", false);
  const total = s.right + s.wrong;
  const pct = total ? Math.round((s.right / total) * 100) : 0;
  renderResults($("results-main"), {
    title: s.lives > 0 ? "All rounds cleared" : "Out of lives",
    summary: `You sorted <b>${s.right} of ${total}</b> cards correctly (${pct}%).`,
    stats: [["Score", fmtNum(s.score), record ? "New best" : ""], ["Best streak", String(s.bestStreak)], ["Accuracy", `${pct}%`]],
    actions: [{ label: "Play again", primary: true, icon: "reset", onClick: start }, { label: "All games", href: "/#games" }],
  });
  $("breakdown").innerHTML = ROUNDS.map((r, i) => {
    const b = s.byRound[i];
    return `<li class="cc-break__item"><span class="cc-break__name">${escapeHtml(r.title)}</span>
      <span class="cc-break__score">${b.total ? `${b.right} of ${b.total}` : "Not reached"}</span></li>`;
  }).join("");
  show("results", true);
}

async function quit() {
  if (s && !s.over) {
    s.paused = true;
    const leave = await confirmDialog("End this game?", "Your score won't be saved.", "End game");
    if (!leave) { if (s.card && !s.card.done) s.card.started = performance.now() - (s.pausedAt || 0); s.paused = false; tick(); return; }
  }
  cancelAnimationFrame(timer);
  s = null;
  show("play", false); show("results", false); show("quit", false); show("log-wrap", false); show("intro", true);
  $("round-num").textContent = `Three rounds · ${ALL_CARDS} facts`;
  renderHud();
  $("start").focus({ preventScroll: true });
}

// The card timer doesn't run while the "End this game?" dialog is open.
const pause = () => { if (s && s.card && !s.card.done) s.pausedAt = (performance.now() - s.card.started); };

renderHud();
$("start").onclick = start;
$("quit").onclick = () => { pause(); quit(); };
$("best").textContent = fmtNum(getBest(GAME_ID));
$("round-num").textContent = `Three rounds · ${ALL_CARDS} facts`;
$("goal").innerHTML = `Daily challenge target: <b>${fmtNum(GAMES.find(g => g.id === GAME_ID).daily.target)}</b> in one game.`;
document.addEventListener("keydown", e => {
  if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || document.querySelector(".modal")) return;
  if (!s || s.over) {
    if (e.key === "Enter" && !$("intro").classList.contains("hidden") && e.target === document.body) { e.preventDefault(); start(); }
    return;
  }
  const n = Number(e.key);
  if (n >= 1 && n <= 4 && s.card && !s.card.done) {
    const b = $("bins").querySelectorAll(".cc-bin")[n - 1];
    if (b) { e.preventDefault(); choose(b.dataset.bin); }
  }
});
document.addEventListener("visibilitychange", () => {
  // Leaving the tab pauses the timer, so a card isn't lost while you're away.
  if (!s || s.over || !s.card || s.card.done) return;
  if (document.hidden) { s.pausedAt = performance.now() - s.card.started; s.paused = true; }
  else if (s.paused) { s.card.started = performance.now() - (s.pausedAt || 0); s.paused = false; tick(); }
});

// For automated tests.
window.CompileClash = { ROUNDS, current: () => s && s.card && { bin: s.card.bin, text: s.card.text, done: s.card.done }, state: () => s && { lives: s.lives, score: s.score, round: s.round, over: s.over } };
})();
