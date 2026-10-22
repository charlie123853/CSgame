// Test Lab (J277 2.3 Producing robust programs): rounds of eight tasks mixing test data
// (normal, boundary, invalid, erroneous), finding syntax and logic errors, defensive design
// and testing. Every answer comes with a short explanation.
(() => {
"use strict";
const $ = id => document.getElementById(id);

const GAME_ID = "testlab";
const BADGE = "quality-control";
const TASKS_PER_ROUND = 8;
const MIX = { data: 3, error: 2, design: 2, testing: 1 };
const POINTS = 30, STREAK_STEP = 5, STREAK_MAX = 25;
const RECENT_KEY = "csgame-testlab-recent";

// --- Test data --------------------------------------------------------------------------
// OCR's definitions. Values just outside a range are invalid; some mark schemes also call them
// boundary data, so either answer is accepted for those (and the explanation says so).
const DATA_KINDS = [
  { id: "normal", name: "Normal", desc: "Typical valid data that should be accepted" },
  { id: "boundary", name: "Boundary", desc: "Valid data on the very edge of the range" },
  { id: "invalid", name: "Invalid", desc: "The right data type, but it breaks the rules" },
  { id: "erroneous", name: "Erroneous", desc: "The wrong data type" },
];
const RULES = [
  { id: "tickets", field: "Number of tickets", rule: "a whole number from 1 to 10", min: 1, max: 10,
    normal: ["5", "7", "3"], invalid: ["15", "-3", "50"], erroneous: ["ten", "3.5", "two"] },
  { id: "age", field: "Age of a secondary school student", rule: "a whole number from 11 to 18", min: 11, max: 18,
    normal: ["14", "16", "12"], invalid: ["25", "5", "99"], erroneous: ["fourteen", "15.5", "old"] },
  { id: "percent", field: "Test score as a percentage", rule: "a whole number from 0 to 100", min: 0, max: 100,
    normal: ["57", "82", "30"], invalid: ["150", "-20", "1000"], erroneous: ["A*", "sixty", "72.5"] },
  { id: "month", field: "Month number", rule: "a whole number from 1 to 12", min: 1, max: 12,
    normal: ["6", "9", "3"], invalid: ["20", "-1", "100"], erroneous: ["June", "6.5", "May"] },
  { id: "temp", field: "Heating temperature in °C", rule: "a whole number from 16 to 30", min: 16, max: 30,
    normal: ["21", "25", "18"], invalid: ["45", "5", "-10"], erroneous: ["hot", "22.5", "warm"] },
  { id: "players", field: "Players in a team", rule: "a whole number from 2 to 6", min: 2, max: 6,
    normal: ["4", "3", "5"], invalid: ["12", "-4", "20"], erroneous: ["four", "2.5", "lots"] },
];

function dataTask(rule) {
  const kinds = ["normal", "boundary", "invalid", "erroneous", "outside"];
  const kind = pick(kinds);
  let value, answers, why;
  const range = `${rule.min} to ${rule.max}`;
  if (kind === "normal") {
    value = pick(rule.normal); answers = ["normal"];
    why = `${value} is a typical value inside ${range}, so it should be accepted. That's normal data.`;
  } else if (kind === "boundary") {
    value = String(pick([rule.min, rule.max])); answers = ["boundary"];
    why = `${value} is valid, but it's on the very edge of ${range}. That's boundary data: it checks the program uses the right comparison (for example >= rather than >).`;
  } else if (kind === "invalid") {
    value = pick(rule.invalid); answers = ["invalid"];
    why = `${value} is a whole number, the right data type, but it's outside ${range}, so it should be rejected. That's invalid data.`;
  } else if (kind === "erroneous") {
    value = pick(rule.erroneous); answers = ["erroneous"];
    why = `"${value}" isn't a whole number at all: it's the wrong data type, so it should be rejected. That's erroneous data.`;
  } else {
    value = String(pick([rule.min - 1, rule.max + 1])); answers = ["invalid", "boundary"];
    why = `${value} is just outside ${range}, so it should be rejected: by OCR's definition it's invalid. Testers check it alongside the boundary values, and some mark schemes call it boundary data too, so either answer counts here.`;
  }
  return {
    type: "data", key: `data:${rule.id}:${value}`, label: "Test data",
    prompt: `Which kind of test data is <b>${escapeHtml(value)}</b>?`,
    context: `<div class="tl-rule"><span class="tl-rule__field">${escapeHtml(rule.field)}</span><span class="tl-rule__text">Accepted: ${escapeHtml(rule.rule)}</span><span class="tl-rule__value"><span class="sr-only">Value to test: </span>${escapeHtml(value)}</span></div>`,
    options: DATA_KINDS.map(k => ({ id: k.id, text: k.name, sub: k.desc })),
    answers, why,
  };
}

// --- Finding errors -----------------------------------------------------------------------
// A syntax error breaks the rules of the language, so the program won't run.
// A logic error lets the program run, but it does the wrong thing.
const ERRORS = [
  { id: "pass-mark", aim: "Print Pass for a mark of 50 or more, otherwise Fail.", line: 2, kind: "logic",
    code: ['mark = int(input("Mark: "))', "if mark > 50:", '    print("Pass")', "else:", '    print("Fail")'],
    why: "Line 2 uses > instead of >=, so a mark of exactly 50 prints Fail. The program runs, but gives the wrong result: a logic error.",
    decoys: [[2, "syntax"], [1, "syntax"], [5, "logic"]] },
  { id: "colon", aim: "Add up the numbers 0 to 4 and print the total.", line: 2, kind: "syntax",
    code: ["total = 0", "for i in range(5)", "    total = total + i", "print(total)"],
    why: "Line 2 is missing the colon at the end of the for statement. That breaks Python's rules, so the program won't run: a syntax error.",
    decoys: [[2, "logic"], [3, "logic"], [4, "syntax"]] },
  { id: "while", aim: "Print the numbers 1 to 9.", line: 2, kind: "syntax",
    code: ["count = 1", "whle count < 10:", "    print(count)", "    count = count + 1"],
    why: "Line 2 misspells the keyword while. Python can't understand it, so the program won't run: a syntax error.",
    decoys: [[2, "logic"], [4, "logic"], [1, "syntax"]] },
  { id: "average", aim: "Print the average of two numbers.", line: 3, kind: "logic",
    code: ['a = int(input("First: "))', 'b = int(input("Second: "))', "average = a + b / 2", "print(average)"],
    why: "Line 3 divides only b by 2, because division happens before addition. It needs brackets: (a + b) / 2. It runs, but the answer is wrong: a logic error.",
    decoys: [[3, "syntax"], [4, "logic"], [1, "logic"]] },
  { id: "one-to-ten", aim: "Print the numbers 1 to 10.", line: 1, kind: "logic",
    code: ["for i in range(1, 10):", "    print(i)"],
    why: "range(1, 10) stops before 10, so it prints 1 to 9. It should be range(1, 11). The program runs but gives the wrong output: a logic error.",
    decoys: [[1, "syntax"], [2, "logic"], [2, "syntax"]] },
  { id: "bracket", aim: "Greet the user by name.", line: 2, kind: "syntax",
    code: ['name = input("Name: ")', 'print("Hello, " + name'],
    why: "Line 2 is missing the closing bracket. Brackets must match, so the program won't run: a syntax error.",
    decoys: [[2, "logic"], [1, "syntax"], [1, "logic"]] },
  { id: "running-total", aim: "Add up the prices of three items.", line: 4, kind: "logic",
    code: ["total = 0", "for i in range(3):", '    price = float(input("Price: "))', "    total = price", "print(total)"],
    why: "Line 4 replaces the total with the latest price instead of adding to it: total = total + price. It runs, but prints only the last price: a logic error.",
    decoys: [[4, "syntax"], [1, "logic"], [5, "logic"]] },
  { id: "string", aim: "Store a name and print it.", line: 1, kind: "syntax",
    code: ['name = "Ada', "print(name)"],
    why: "Line 1 never closes the string with a second quote mark, so Python can't tell where it ends: a syntax error.",
    decoys: [[1, "logic"], [2, "syntax"], [2, "logic"]] },
  { id: "equals", aim: "Say Great! if the user types yes.", line: 2, kind: "syntax",
    code: ['answer = input("Ready? ")', 'if answer = "yes":', '    print("Great!")'],
    why: "Line 2 uses = (assignment) where it needs == (comparison). Python doesn't allow = in an if condition, so it won't run: a syntax error.",
    decoys: [[2, "logic"], [3, "syntax"], [1, "logic"]] },
  { id: "countdown", aim: "Count down from 10 to 1.", line: 4, kind: "logic",
    code: ["count = 10", "while count > 0:", "    print(count)", "    count = count + 1"],
    why: "Line 4 adds 1 instead of taking 1 away, so count never reaches 0 and the loop never ends. It runs, but wrongly: a logic error.",
    decoys: [[4, "syntax"], [2, "logic"], [2, "syntax"]] },
  { id: "indent", aim: "Print Adult for anyone aged 18 or over.", line: 3, kind: "syntax",
    code: ['age = int(input("Age: "))', "if age >= 18:", 'print("Adult")'],
    why: "Line 3 isn't indented, but Python needs the code inside an if to be indented. It won't run: a syntax error.",
    decoys: [[3, "logic"], [2, "logic"], [2, "syntax"]] },
  { id: "area", aim: "Print the area of a rectangle.", line: 3, kind: "logic",
    code: ['width = float(input("Width: "))', 'height = float(input("Height: "))', "area = width + height", "print(area)"],
    why: "Line 3 adds the sides instead of multiplying them: area = width * height. It runs, but the answer is wrong: a logic error.",
    decoys: [[3, "syntax"], [4, "logic"], [1, "syntax"]] },
  { id: "elseif", aim: "Print Distinction above 70, Pass from 40, otherwise Fail.", line: 4, kind: "syntax",
    code: ['mark = int(input("Mark: "))', "if mark > 70:", '    print("Distinction")', "else if mark >= 40:", '    print("Pass")', "else:", '    print("Fail")'],
    why: "Line 4 writes else if, but Python's keyword is elif. It won't run: a syntax error. (In ERL it would be elseif.)",
    decoys: [[4, "logic"], [2, "logic"], [6, "syntax"]] },
  { id: "erl-loop", aim: "In ERL: print 1 to 5.", line: 3, kind: "syntax", erl: true,
    code: ["for i = 1 to 5", "    print(i)", "endwhile"],
    why: "A for loop in OCR Exam Reference Language ends with next i, not endwhile. The structure doesn't match the language's rules: a syntax error.",
    decoys: [[3, "logic"], [1, "logic"], [1, "syntax"]] },
  { id: "erl-max", aim: "In ERL: print the larger of two numbers.", line: 3, kind: "logic", erl: true,
    code: ["a = int(input(\"First\"))", "b = int(input(\"Second\"))", "if a < b then", "    print(a)", "else", "    print(b)", "endif"],
    why: "Line 3 tests a < b and then prints a, the smaller number. It should be a > b. It runs, but prints the wrong number: a logic error.",
    decoys: [[3, "syntax"], [4, "syntax"], [7, "logic"]] },
];

function errorTask(e) {
  const optionFor = ([line, kind]) => ({ id: `${line}:${kind}`, text: `Line ${line}`, sub: kind === "syntax" ? "Syntax error" : "Logic error" });
  return {
    type: "error", key: `error:${e.id}`, label: e.erl ? "Find the error · ERL" : "Find the error · Python",
    prompt: "Which line has the error, and what kind of error is it?",
    context: `<p class="tl-aim"><b>It should:</b> ${escapeHtml(e.aim)}</p><pre class="code tl-code" aria-label="Program">${e.code.map((l, i) => `<span class="tl-line"><span class="tl-ln" aria-hidden="true">${i + 1}</span>${escapeHtml(l) || " "}</span>`).join("")}</pre>`,
    options: shuffle([[e.line, e.kind], ...e.decoys]).map(optionFor),
    answers: [`${e.line}:${e.kind}`], why: e.why, highlight: e.line,
  };
}

// --- Defensive design and testing ---------------------------------------------------------
const QUESTIONS = [
  // Validation checks
  { type: "design", id: "presence", q: "A sign-up form must not be sent with the name box left empty. Which check does this?", a: "Presence check", d: ["Range check", "Format check", "Type check"],
    why: "A presence check makes sure something has been entered." },
  { type: "design", id: "range", q: "A cinema app only accepts ages from 12 to 120. Which check does this?", a: "Range check", d: ["Length check", "Presence check", "Format check"],
    why: "A range check makes sure a value lies between a lower and an upper limit." },
  { type: "design", id: "format", q: "A postcode must follow a pattern like AB12 3CD. Which check does this?", a: "Format check", d: ["Length check", "Range check", "Presence check"],
    why: "A format (pattern) check makes sure the data is laid out in the expected way." },
  { type: "design", id: "length", q: "A username must be 5 to 15 characters long. Which check does this?", a: "Length check", d: ["Range check", "Format check", "Type check"],
    why: "A length check counts the characters. A range check is for the size of a number, not the length of text." },
  { type: "design", id: "type", q: "A quantity box must contain a whole number, not words. Which check does this?", a: "Type check", d: ["Presence check", "Length check", "Format check"],
    why: "A type check makes sure the data is the right data type, here an integer." },
  { type: "design", id: "email", q: "An email address must contain one @ with text before and after it. Which check does this?", a: "Format check", d: ["Presence check", "Range check", "Length check"],
    why: "Checking that data matches a pattern, such as text@text, is a format check." },
  { type: "design", id: "date", q: "A date of birth must be typed as DD/MM/YYYY. Which check does this?", a: "Format check", d: ["Type check", "Length check", "Presence check"],
    why: "The data must match a layout of digits and slashes: a format check." },
  // Anticipating misuse and authentication
  { type: "design", id: "auth", q: "How does a program make sure only the right person can open their account?", a: "Authentication, e.g. a username and password", d: ["Input validation", "Commenting the code", "Final testing"],
    why: "Authentication confirms who a user is, for example with a username and password, before letting them in." },
  { type: "design", id: "lockout", q: "Someone tries hundreds of passwords on one account. Which defence anticipates this misuse?", a: "Lock the account after a few failed attempts", d: ["Add more comments", "Use a range check on the username", "Indent the login code"],
    why: "Limiting failed attempts stops brute-force password guessing: it anticipates how the program might be misused." },
  { type: "design", id: "crash", q: "The program crashes when someone types letters where it expects a number. What should the programmer add?", a: "Input validation that rejects bad data", d: ["More comments", "A longer variable name", "Final testing only"],
    why: "Validating input before using it means unexpected data is rejected instead of crashing the program." },
  // Maintainability
  { type: "design", id: "comments", q: "Another programmer can't work out what a tricky block of code is for. What would help most?", a: "Comments explaining what it does", d: ["Shorter variable names", "Removing the indentation", "Putting it all on one line"],
    why: "Comments explain the purpose of code to other programmers, which makes it easier to maintain." },
  { type: "design", id: "names", q: "A program uses variables called x1, q and tmp2. How should it be improved?", a: "Use meaningful identifier names", d: ["Add a presence check", "Use more global variables", "Remove the comments"],
    why: "Names like total_price or student_count say what a variable holds, so the code is easier to read and maintain." },
  { type: "design", id: "subprograms", q: "The same ten lines of code are copied in four places. What is the better design?", a: "Put them in a sub program and call it", d: ["Copy them into a fifth place", "Add comments to each copy", "Use shorter variable names"],
    why: "A function or procedure is written once and called many times, so a fix only needs making in one place." },
  { type: "design", id: "indent", q: "It's hard to see which lines are inside the loop. What makes the structure clear?", a: "Consistent indentation", d: ["Longer comments", "Using capital letters", "Fewer variables"],
    why: "Indentation shows which lines belong inside loops and selections, which makes code easier to follow." },
  // Testing
  { type: "testing", id: "iterative", q: "Testing each part of a program as it is written, during development, is called…", a: "Iterative testing", d: ["Final testing", "Boundary testing", "Erroneous testing"],
    why: "Iterative testing happens during development: each module is tested, fixed and tested again." },
  { type: "testing", id: "final", q: "Testing the whole program at the end of development, before it's released, is called…", a: "Final (terminal) testing", d: ["Iterative testing", "Normal testing", "Syntax testing"],
    why: "Final, or terminal, testing checks the complete program works and meets its requirements." },
  { type: "testing", id: "purpose", q: "What is the main purpose of testing a program?", a: "To find errors and check it meets its requirements", d: ["To make the code shorter", "To add comments to the code", "To make the program run faster"],
    why: "Testing finds errors so they can be fixed, and shows the program does what it should." },
  { type: "testing", id: "plan", q: "Which of these belongs in a test plan?", a: "The test data and the expected outcome", d: ["The program's file size", "The programmer's password", "The number of comments"],
    why: "A test plan lists each test, the test data, its type and the expected outcome (then the actual outcome)." },
  { type: "testing", id: "syntax-stop", q: "Which kind of error stops a program from running at all?", a: "A syntax error", d: ["A logic error", "Normal data", "Boundary data"],
    why: "A syntax error breaks the rules of the language, so the program can't be translated and run." },
  { type: "testing", id: "logic-runs", q: "A program runs without crashing but gives the wrong answer. What kind of error is that?", a: "A logic error", d: ["A syntax error", "A presence error", "A boundary error"],
    why: "A logic error doesn't stop the program running; it makes it do the wrong thing." },
  { type: "testing", id: "erroneous", q: "Which test data checks that a program rejects data of the wrong type?", a: "Erroneous data", d: ["Normal data", "Boundary data", "Iterative data"],
    why: "Erroneous data is the wrong data type, such as text where a number is expected, and should be rejected." },
  { type: "testing", id: "boundary-why", q: "Why do testers use boundary data?", a: "To check the edges of the valid range are handled correctly", d: ["To check the program is fast", "To check data of the wrong type", "To check the comments are correct"],
    why: "Errors often happen at the limits (> instead of >=), so boundary data tests the values right at the edges." },
  { type: "testing", id: "retest", q: "Testing finds an error and the programmer fixes it. What should happen next?", a: "Test it again to check the fix works", d: ["Release the program straight away", "Delete the test plan", "Remove the validation"],
    why: "After a fix, the program is tested again to make sure the error has gone and nothing else broke." },
];

function questionTask(q) {
  return {
    type: q.type, key: `${q.type}:${q.id}`, label: q.type === "design" ? "Defensive design" : "Testing",
    prompt: escapeHtml(q.q), context: "",
    options: shuffle([q.a, ...q.d]).map(text => ({ id: text, text })),
    answers: [q.a], why: q.why,
  };
}

// --- Building a round -----------------------------------------------------------------------
const store = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* not remembered */ } },
};
let recent = store.get(RECENT_KEY, []);
if (!Array.isArray(recent)) recent = [];

function freshFirst(items, keyOf) {
  const age = x => { const i = recent.indexOf(keyOf(x)); return i === -1 ? 1e9 : i; };
  const sorted = shuffle(items).sort((a, b) => age(b) - age(a));
  return sorted;
}

function buildRound() {
  const tasks = [];
  const rules = shuffle(RULES);
  for (let i = 0; i < MIX.data; i++) tasks.push(dataTask(rules[i % rules.length]));
  tasks.push(...freshFirst(ERRORS, e => `error:${e.id}`).slice(0, MIX.error).map(errorTask));
  tasks.push(...freshFirst(QUESTIONS.filter(q => q.type === "design"), q => `design:${q.id}`).slice(0, MIX.design).map(questionTask));
  tasks.push(...freshFirst(QUESTIONS.filter(q => q.type === "testing"), q => `testing:${q.id}`).slice(0, MIX.testing).map(questionTask));
  recent = [...tasks.map(t => t.key), ...recent.filter(k => !tasks.some(t => t.key === k))].slice(0, 40);
  store.set(RECENT_KEY, recent);
  return shuffle(tasks);
}

// --- Playing ------------------------------------------------------------------------------
let s = null;   // the current round

function show(id, on) { $(id).classList.toggle("hidden", !on); }

function startRound() {
  s = { tasks: buildRound(), index: -1, score: 0, streak: 0, right: 0, mistakes: [], answered: false, finished: false };
  Arcade.combo = 0;
  show("intro", false); show("results", false); show("play", true); show("quit", true);
  nextTask();
}

function nextTask() {
  if (!s) return;
  s.index++;
  if (s.index >= s.tasks.length) return finishRound();
  s.answered = false;
  const t = s.tasks[s.index];
  $("task-label").textContent = t.label;
  $("task-prompt").innerHTML = t.prompt;
  $("task-context").innerHTML = t.context;
  $("task-context").classList.toggle("hidden", !t.context);
  $("options").className = `tl-options${t.type === "data" ? " tl-options--grid" : ""}`;
  $("options").innerHTML = t.options.map((o, i) => `<button type="button" class="tl-option" data-id="${escapeHtml(o.id)}">
      <span class="kbd tl-option__key" aria-hidden="true">${i + 1}</span>
      <span class="tl-option__text"><span class="tl-option__main">${escapeHtml(o.text)}</span>${o.sub ? `<span class="tl-option__sub">${escapeHtml(o.sub)}</span>` : ""}</span>
    </button>`).join("");
  $("options").querySelectorAll(".tl-option").forEach(b => { b.onclick = () => answer(b.dataset.id); });
  hideFeedback($("explain"));
  show("next-row", false);
  renderHud();
  $("task-prompt").focus({ preventScroll: true });
}

function answer(id) {
  if (!s || s.answered) return;
  s.answered = true;
  const t = s.tasks[s.index];
  const ok = t.answers.includes(id);
  const picked = $("options").querySelector(`.tl-option[data-id="${CSS.escape(id)}"]`);
  $("options").querySelectorAll(".tl-option").forEach(b => {
    b.disabled = true;
    if (t.answers.includes(b.dataset.id)) b.classList.add("is-right");
  });
  if (ok) {
    s.streak++; s.right++;
    const bonus = Math.min((s.streak - 1) * STREAK_STEP, STREAK_MAX);
    s.score += POINTS + bonus;
    Arcade.hit(4, picked);
    showFeedback($("explain"), "good", `<b>Correct${bonus ? ` · +${POINTS + bonus}` : ` · +${POINTS}`}.</b> ${escapeHtml(t.why)}`);
  } else {
    s.streak = 0;
    picked.classList.add("is-wrong");
    s.mistakes.push(t);
    Arcade.miss($("options"));
    showFeedback($("explain"), "bad", `<b>Not quite.</b> ${escapeHtml(t.why)}`);
  }
  if (t.highlight) $("task-context").querySelectorAll(".tl-line")[t.highlight - 1]?.classList.add("is-lit");
  renderHud();
  $("next").textContent = s.index === s.tasks.length - 1 ? "See results" : "Next task";
  show("next-row", true);
  $("next").focus({ preventScroll: true });
}

function renderHud() {
  $("task-num").textContent = s ? `${Math.min(s.index + 1, TASKS_PER_ROUND)} of ${TASKS_PER_ROUND}` : "–";
  $("score").textContent = fmtNum(s ? s.score : 0);
  $("streak").textContent = s ? s.streak : 0;
  $("progress").style.width = s ? `${((s.index + (s.answered ? 1 : 0)) / TASKS_PER_ROUND) * 100}%` : "0%";
}

function finishRound() {
  s.finished = true;
  const { record } = Arcade.finish(GAME_ID, s.score, { xp: 10 + s.right * 2 });
  if (!s.mistakes.length) Arcade.unlock(BADGE);
  $("best").textContent = fmtNum(getBest(GAME_ID));
  show("play", false); show("quit", false);
  const el = renderResults($("results-main"), {
    title: s.mistakes.length ? "Round complete" : "Flawless: no mistakes",
    summary: `You got <b>${s.right} of ${TASKS_PER_ROUND}</b> right.${s.mistakes.length ? " Review the ones you missed below." : " Every test passed."}`,
    stats: [["Score", fmtNum(s.score), record ? "New best" : ""], ["Correct", `${s.right} of ${TASKS_PER_ROUND}`], ["Best streak", String(bestStreak())]],
    actions: [{ label: "Play again", primary: true, icon: "reset", onClick: startRound }, { label: "All games", href: "/#games" }],
  });
  $("review").innerHTML = s.mistakes.length ? s.mistakes.map(t => `<li class="tl-review__item"><span class="tl-review__label">${escapeHtml(t.label)}</span>
      <span class="tl-review__q">${t.prompt}</span><span class="tl-review__why">${escapeHtml(t.why)}</span></li>`).join("") : "";
  show("review-wrap", s.mistakes.length > 0);
  show("results", true);
  el?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" });
}

function bestStreak() {
  // Longest run of right answers this round.
  let best = 0, run = 0;
  for (const t of s.tasks.slice(0, s.index)) { if (s.mistakes.includes(t)) run = 0; else best = Math.max(best, ++run); }
  return best;
}

async function quit() {
  if (s && !s.finished && s.index >= 0 && !(await confirmDialog("End this round?", "Your score for this round won't be saved.", "End round"))) return;
  s = null;
  show("play", false); show("results", false); show("quit", false); show("intro", true);
  renderHud();
  $("start").focus({ preventScroll: true });
}

$("start").onclick = startRound;
$("next").onclick = nextTask;
$("quit").onclick = quit;
$("best").textContent = fmtNum(getBest(GAME_ID));
$("goal").innerHTML = `Today's daily challenge target: <b>${fmtNum(GAMES.find(g => g.id === GAME_ID).daily.target)}</b> in one round.`;
document.addEventListener("keydown", e => {
  if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || document.querySelector(".modal")) return;
  if (!s || s.finished) { if (e.key === "Enter" && !$("intro").classList.contains("hidden") && e.target === document.body) { e.preventDefault(); startRound(); } return; }
  if (!s.answered && /^[1-4]$/.test(e.key)) {
    const b = $("options").querySelectorAll(".tl-option")[Number(e.key) - 1];
    if (b) { e.preventDefault(); answer(b.dataset.id); }
  } else if (s.answered && e.key === "Enter" && e.target.tagName !== "BUTTON") { e.preventDefault(); nextTask(); }
});

// For automated tests.
window.TestLab = { RULES, ERRORS, QUESTIONS, current: () => s && s.tasks[s.index] };
})();
