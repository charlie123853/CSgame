const $ = id => document.getElementById(id);

// Builds an HTML trace table from column names and rows of values.
function traceTable(cols, rows) {
  return `<table class="tt"><tr>${cols.map(c => `<th>${c}</th>`).join("")}</tr>` +
    rows.map(r => `<tr>${r.map(v => `<td>${v === undefined ? "" : escapeHtml(v)}</td>`).join("")}</tr>`).join("") + "</table>";
}

const WORDS = ["COMPUTER", "Science", "keyboard", "Network", "PROGRAM", "binary", "Monitor", "Algorithm", "Database", "router"];

// Each generator returns { tag, code, output, explain, ci? } – output lines joined by "\n".
const TEMPLATES = [
  function forSum() {
    const a = randInt(1, 3), b = randInt(4, 6), k = randInt(2, 4);
    let total = 0;
    const rows = [["", "0"]];
    for (let i = a; i <= b; i++) { total += i * k; rows.push([i, total]); }
    return {
      tag: "2.2 Count-controlled iteration",
      code: `total = 0\nfor i = ${a} to ${b}\n    total = total + i * ${k}\nnext i\nprint(total)`,
      output: String(total),
      explain: traceTable(["i", "total"], rows),
    };
  },
  function forStep() {
    const start = randInt(0, 3), step = randInt(2, 3), end = start + step * randInt(3, 4);
    const out = [];
    for (let i = start; i <= end; i += step) out.push(i);
    return {
      tag: "2.2 Count-controlled iteration (step)",
      code: `for x = ${start} to ${end} step ${step}\n    print(x)\nnext x`,
      output: out.join("\n"),
      explain: `x starts at ${start} and goes up by ${step} each time while it is ≤ ${end}.`,
    };
  },
  function whileHalve() {
    const n = pick([20, 40, 50, 64, 80, 100, 37, 99]);
    let x = n, count = 0;
    const rows = [[x, 0]];
    while (x > 1) { x = Math.floor(x / 2); count++; rows.push([x, count]); }
    return {
      tag: "2.2 Condition-controlled iteration, DIV",
      code: `x = ${n}\ncount = 0\nwhile x > 1\n    x = x DIV 2\n    count = count + 1\nendwhile\nprint(count)`,
      output: String(count),
      explain: traceTable(["x", "count"], rows) + "DIV gives the whole-number part of a division.",
    };
  },
  function doUntil() {
    const start = randInt(1, 5), inc = randInt(3, 6), limit = randInt(15, 25);
    let x = start;
    const rows = [[x]];
    do { x += inc; rows.push([x]); } while (!(x > limit));
    return {
      tag: "2.2 Condition-controlled iteration (do…until)",
      code: `x = ${start}\ndo\n    x = x + ${inc}\nuntil x > ${limit}\nprint(x)`,
      output: String(x),
      explain: traceTable(["x"], rows) + "A do…until loop checks its condition at the end, so it always runs at least once.",
    };
  },
  function modDiv() {
    const a = randInt(13, 60), b = randInt(3, 9);
    return {
      tag: "2.2 Arithmetic operators: MOD and DIV",
      code: `a = ${a}\nb = ${b}\nprint(a MOD b)\nprint(a DIV b)`,
      output: `${a % b}\n${Math.floor(a / b)}`,
      explain: `${a} = ${Math.floor(a / b)} × ${b} + ${a % b}, so MOD (remainder) is ${a % b} and DIV (quotient) is ${Math.floor(a / b)}.`,
    };
  },
  function arithmetic() {
    const a = randInt(2, 5), b = randInt(2, 3), c = randInt(2, 6);
    const r = a ** b + c * 2;
    return {
      tag: "2.2 Arithmetic operators and precedence",
      code: `x = ${a} ^ ${b} + ${c} * 2\nprint(x)`,
      output: String(r),
      explain: `Exponent first: ${a}^${b} = ${a ** b}; then multiplication: ${c} × 2 = ${c * 2}; then ${a ** b} + ${c * 2} = ${r}.`,
    };
  },
  function selection() {
    const score = randInt(20, 99);
    const grade = score >= 80 ? "Distinction" : score >= 60 ? "Merit" : score >= 40 ? "Pass" : "Fail";
    return {
      tag: "2.2 Selection (if / elseif / else)",
      code: `score = ${score}\nif score >= 80 then\n    print("Distinction")\nelseif score >= 60 then\n    print("Merit")\nelseif score >= 40 then\n    print("Pass")\nelse\n    print("Fail")\nendif`,
      output: grade,
      explain: `The conditions are checked in order; the first true one runs. ${score} gives "${grade}".`,
    };
  },
  function switchCase() {
    const day = pick(["Sat", "Sun", "Mon", "Fri", "Wed"]);
    const out = { Sat: "Weekend", Sun: "Weekend", Mon: "Back to school" }[day] || "School day";
    return {
      tag: "2.2 Selection (switch / case)",
      code: `day = "${day}"\nswitch day:\n    case "Sat":\n        print("Weekend")\n    case "Sun":\n        print("Weekend")\n    case "Mon":\n        print("Back to school")\n    default:\n        print("School day")\nendswitch`,
      output: out,
      explain: `day is "${day}", so ${out === "School day" ? "no case matches and the default runs" : `the case "${day}" runs`}.`,
    };
  },
  function strings() {
    const w = pick(WORDS);
    const s = randInt(0, 2), l = randInt(2, 4);
    return {
      tag: "2.2 String manipulation",
      code: `word = "${w}"\nprint(word.length)\nprint(word.substring(${s}, ${l}))\nprint(word.upper)`,
      output: `${w.length}\n${w.slice(s, s + l)}\n${w.toUpperCase()}`,
      explain: `.length counts characters (${w.length}). .substring(${s}, ${l}) starts at index ${s} (the first character is index 0) and takes ${l} characters. .upper converts to upper case.`,
    };
  },
  function leftRight() {
    const w = pick(WORDS);
    const l = randInt(2, 4), r = randInt(2, 3);
    return {
      tag: "2.2 String manipulation",
      code: `word = "${w}"\nx = word.left(${l})\ny = word.right(${r})\nprint(y + x)`,
      output: w.slice(-r) + w.slice(0, l),
      explain: `.left(${l}) = "${w.slice(0, l)}", .right(${r}) = "${w.slice(-r)}". + joins (concatenates) strings: "${w.slice(-r)}" + "${w.slice(0, l)}".`,
    };
  },
  function ascChr() {
    const letter = String.fromCharCode(randInt(65, 85));
    const shift = randInt(1, 4);
    return {
      tag: "2.2 String manipulation: ASC and CHR",
      code: `letter = "${letter}"\ncode = ASC(letter)\nprint(code)\nprint(CHR(code + ${shift}))`,
      output: `${letter.charCodeAt(0)}\n${String.fromCharCode(letter.charCodeAt(0) + shift)}`,
      explain: `ASC gives the ASCII code (A = 65). CHR converts a code back into a character: ${letter.charCodeAt(0)} + ${shift} = ${letter.charCodeAt(0) + shift}.`,
    };
  },
  function casting() {
    const a = randInt(1, 9), b = randInt(1, 9);
    return {
      tag: "2.2 Casting and concatenation",
      code: `a = ${a}\nb = ${b}\nprint(str(a) + str(b))\nprint(a + b)\nprint(int("${a}${b}") + 1)`,
      output: `${a}${b}\n${a + b}\n${Number(`${a}${b}`) + 1}`,
      explain: `str() turns numbers into strings, so + joins them ("${a}${b}"). Adding integers gives ${a + b}. int() turns the string "${a}${b}" into a number, so + 1 gives ${Number(`${a}${b}`) + 1}.`,
    };
  },
  function arraySum() {
    const nums = Array.from({ length: 5 }, () => randInt(1, 20));
    const limit = randInt(6, 14);
    let total = 0;
    const rows = [];
    nums.forEach((n, i) => { if (n > limit) total += n; rows.push([i, n, total]); });
    return {
      tag: "2.2 Arrays and iteration",
      code: `array nums = [${nums.join(", ")}]\ntotal = 0\nfor i = 0 to 4\n    if nums[i] > ${limit} then\n        total = total + nums[i]\n    endif\nnext i\nprint(total)`,
      output: String(total),
      explain: traceTable(["i", "nums[i]", "total"], rows) + `Only values greater than ${limit} are added.`,
    };
  },
  function arrayMax() {
    const nums = Array.from({ length: 6 }, () => randInt(1, 50));
    let best = nums[0], pos = 0;
    nums.forEach((n, i) => { if (n > best) { best = n; pos = i; } });
    return {
      tag: "2.2 Arrays and iteration",
      code: `array scores = [${nums.join(", ")}]\nbest = scores[0]\npos = 0\nfor i = 1 to 5\n    if scores[i] > best then\n        best = scores[i]\n        pos = i\n    endif\nnext i\nprint(pos)`,
      output: String(pos),
      explain: `The loop finds the largest value (${best}) and remembers its index. Arrays start at index 0, so the answer is ${pos}.`,
    };
  },
  function array2d() {
    const g = Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => randInt(1, 9)));
    const r = randInt(0, 2), c = randInt(0, 2);
    const rowSum = g[r].reduce((a, b) => a + b);
    return {
      tag: "2.2 2D arrays",
      code: `array grid[3,3]\n${g.map((row, i) => row.map((v, j) => `grid[${i},${j}] = ${v}`).join("\n")).join("\n")}\nprint(grid[${r},${c}])\ntotal = 0\nfor j = 0 to 2\n    total = total + grid[${r},j]\nnext j\nprint(total)`,
      output: `${g[r][c]}\n${rowSum}`,
      explain: `grid[${r},${c}] is ${g[r][c]}. The loop adds every item with first index ${r}: ${g[r].join(" + ")} = ${rowSum}.`,
    };
  },
  function functionCall() {
    const m = randInt(2, 3), c = randInt(1, 5), x = randInt(1, 4);
    const f = n => n * m + c;
    return {
      tag: "2.2 Sub programs: functions",
      code: `function calc(n)\n    return n * ${m} + ${c}\nendfunction\n\nprint(calc(${x}))\nprint(calc(calc(${x})))`,
      output: `${f(x)}\n${f(f(x))}`,
      explain: `calc(${x}) = ${x} × ${m} + ${c} = ${f(x)}. calc(calc(${x})) = calc(${f(x)}) = ${f(x)} × ${m} + ${c} = ${f(f(x))}.`,
    };
  },
  function procedure() {
    const name = pick(["Sam", "Alex", "Jo", "Priya", "Kai"]);
    const times = randInt(2, 3);
    return {
      tag: "2.2 Sub programs: procedures",
      code: `procedure greet(person, n)\n    for i = 1 to n\n        print("Hi " + person)\n    next i\nendprocedure\n\ngreet("${name}", ${times})`,
      output: Array(times).fill(`Hi ${name}`).join("\n"),
      explain: `The procedure is called with person = "${name}" and n = ${times}, so it prints ${times} times. Procedures do not return a value.`,
    };
  },
  function booleans() {
    const a = randInt(1, 10), b = randInt(1, 10);
    const op = pick(["AND", "OR"]);
    const p = a > 5, q = b < 4;
    const r = op === "AND" ? p && q : p || q;
    const neg = Math.random() < 0.4;
    const result = neg ? !r : r;
    const expr = `${neg ? "NOT (" : ""}a > 5 ${op} b < 4${neg ? ")" : ""}`;
    return {
      tag: "2.2 Boolean operators",
      code: `a = ${a}\nb = ${b}\nprint(${expr})`,
      output: result ? "True" : "False",
      ci: true,
      explain: `a > 5 is ${p}, b < 4 is ${q}. ${p} ${op} ${q} = ${r}${neg ? `, and NOT ${r} = ${!r}` : ""}.`,
    };
  },
  function nested() {
    const outer = randInt(2, 4), inner = randInt(2, 4);
    return {
      tag: "2.2 Nested iteration",
      code: `count = 0\nfor i = 1 to ${outer}\n    for j = 1 to ${inner}\n        count = count + 1\n    next j\nnext i\nprint(count)`,
      output: String(outer * inner),
      explain: `The inner loop runs ${inner} times for each of the ${outer} outer loops: ${outer} × ${inner} = ${outer * inner}.`,
    };
  },
  function validation() {
    const inputs = shuffle([randInt(-5, 0), randInt(101, 120), randInt(1, 100)]);
    const out = [];
    let i = 0;
    while (true) {
      const v = inputs[i++];
      if (v < 1 || v > 100) out.push("Invalid");
      else { out.push("Thank you"); break; }
    }
    return {
      tag: "2.3 Input validation",
      code: `// The user types ${inputs.join(", then ")}\nmark = int(input("Enter mark"))\nwhile mark < 1 OR mark > 100\n    print("Invalid")\n    mark = int(input("Enter mark"))\nendwhile\nprint("Thank you")`,
      output: out.join("\n"),
      explain: "The while loop keeps asking until the mark is in the range 1 to 100 (a range check). Inputs after the first valid one are never read.",
    };
  },
  // File handling, in OCR Exam Reference Language: open(), readLine(), writeLine(), endOfFile(), close().
  function fileRead() {
    const nums = Array.from({ length: randInt(3, 4) }, () => randInt(2, 20));
    const total = nums.reduce((a, b) => a + b, 0);
    return {
      tag: "2.2 File handling: reading a file",
      code: `// scores.txt has one number on each line: ${nums.join(", ")}
total = 0
myFile = open("scores.txt")
while NOT myFile.endOfFile()
    total = total + int(myFile.readLine())
endwhile
myFile.close()
print(total)`,
      output: String(total),
      explain: `readLine() reads the next line each time round the loop, until endOfFile() is true. int() casts each line from a string to a number: ${nums.join(" + ")} = ${total}.`,
    };
  },
  function fileCount() {
    const temps = Array.from({ length: 5 }, () => randInt(8, 30)), limit = pick([15, 18, 20]);
    const count = temps.filter(t => t > limit).length;
    return {
      tag: "2.2 File handling: reading a file",
      code: `// temps.txt has one temperature on each line: ${temps.join(", ")}
warm = 0
f = open("temps.txt")
while NOT f.endOfFile()
    t = int(f.readLine())
    if t > ${limit} then
        warm = warm + 1
    endif
endwhile
f.close()
print(warm)`,
      output: String(count),
      explain: `Each line is read in turn and counted if it's more than ${limit}: ${temps.filter(t => t > limit).join(", ") || "none of them"}, so ${count}.`,
    };
  },
  function fileWrite() {
    const [a, b] = shuffle(["Ava", "Ben", "Cal", "Dev", "Eli"]).slice(0, 2);
    return {
      tag: "2.2 File handling: writing a file",
      code: `newFile("names.txt")
myFile = open("names.txt")
myFile.writeLine("${a}")
myFile.writeLine("${b}")
myFile.close()
myFile = open("names.txt")
print(myFile.readLine())
myFile.close()`,
      output: a,
      explain: `newFile() creates the file and writeLine() adds each line to the end of it. Opened again, the first readLine() returns the first line: ${a}.`,
    };
  },
];

// "Find the bug" items for spec 2.3: line numbers are 1-based.
const BUGS = [
  { code: `num = int(input("Enter a number"))\nif num MOD 2 = 0 then\n    print("Even")\nelse\n    print("Odd")\nendif`, line: 2, type: "syntax", explain: "= is used for assignment. A comparison must use == (num MOD 2 == 0)." },
  { code: `name = input("Name: ")\nif name == "Admin" then\n    print("Welcome")\nelse\n    print("Access denied")\nendiff`, line: 6, type: "syntax", explain: "endiff is misspelt – it should be endif. Breaking the rules of the language is a syntax error." },
  { code: `// Average of three numbers\na = 10\nb = 20\nc = 30\navg = a + b + c / 3\nprint(avg)`, line: 5, type: "logic", explain: "Division happens before addition, so this calculates a + b + (c / 3). It should be (a + b + c) / 3. The program runs but gives the wrong answer – a logic error." },
  { code: `// Print the numbers 1 to 10\ncount = 1\nwhile count < 10\n    print(count)\n    count = count + 1\nendwhile`, line: 3, type: "logic", explain: "count < 10 stops at 9. It should be count <= 10. The program runs but gives the wrong output – a logic error." },
  { code: `age = int(input("Age: "))\nif age >= 18 then\n    print("Adult")\nelse\n    print("Child"\nendif`, line: 5, type: "syntax", explain: "The closing bracket is missing from print(\"Child\" – a syntax error." },
  { code: `// Find the largest number\nnums = [4, 9, 2, 7]\nbiggest = nums[0]\nfor i = 1 to 3\n    if nums[i] < biggest then\n        biggest = nums[i]\n    endif\nnext i\nprint(biggest)`, line: 5, type: "logic", explain: "The comparison should be > not <. As written it finds the smallest number – a logic error." },
  { code: `for i = 1 to 3\n    print("Hello")\nnext j`, line: 3, type: "syntax", explain: "The loop variable is i, so the loop must end with next i." },
  { code: `// Ask until the password is correct\npassword = ""\nwhile password == "letmein"\n    password = input("Password: ")\nendwhile\nprint("Logged in")`, line: 3, type: "logic", explain: "The condition should be != (not equal). As written the loop never runs because password starts as \"\", so it logs in without a password!" },
  { code: `function double(n)\n    return n * 2\nendfunction\n\nx = double(5\nprint(x)`, line: 5, type: "syntax", explain: "The function call is missing its closing bracket – a syntax error." },
  { code: `// Count down from 5 to 1\nfor i = 5 to 1 step 1\n    print(i)\nnext i`, line: 2, type: "logic", explain: "To count down the step should be -1. With step 1 the loop never runs – a logic error." },
  { code: `// Discount of 10% for orders over £50\nprice = float(input("Price: "))\nif price > 50 then\n    price = price * 0.1\nendif\nprint(price)`, line: 4, type: "logic", explain: "Multiplying by 0.1 gives 10% of the price, not a 10% discount. It should be price * 0.9." },
  { code: `scores = [12, 15, 9]\ntotal = 0\nfor i = 0 to 2\n    total = total + scores[i]\nnext i\nprint total`, line: 6, type: "syntax", explain: "print needs brackets: print(total)." },
];

let mode = "output", current, score = 0, streak = 0, answered;
$("best").textContent = fmtNum(getBest("tracer"));

// "2.2 String manipulation" → the spec code in its tag, the topic beside it.
function setTag(tag) {
  const [code, ...rest] = tag.split(" ");
  $("tag-code").textContent = code;
  $("tag-code").title = `OCR J277 ${code} ${SPEC_SECTIONS[code] || ""}`.trim();
  $("tag").textContent = rest.join(" ");
}

$("modes").onclick = e => {
  const btn = e.target.closest("button");
  if (!btn) return;
  mode = btn.dataset.mode;
  [...$("modes").children].forEach(b => b.setAttribute("aria-selected", String(b === btn)));
  next();
};
$("next").onclick = next;
$("reveal").onclick = () => { if (!answered) finishOutput(false, true); };
$("answer-form").onsubmit = e => {
  e.preventDefault();
  if (answered || !$("answer").value.trim()) return;
  const norm = s => s.split("\n").map(l => l.trim().replace(/^"(.*)"$/, "$1")).filter(Boolean).join("\n");
  let given = norm($("answer").value), expected = norm(current.output);
  if (current.ci) { given = given.toLowerCase(); expected = expected.toLowerCase(); }
  finishOutput(given === expected, false);
};

$("answer").onkeydown = e => {
  if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) $("answer-form").requestSubmit();
};

function award(ok, points) {
  answered = true;
  // Once answered, Check (and Show answer) give way to Next program.
  document.querySelector(".tracer-board").classList.add("is-answered");
  if (ok) {
    streak++;
    score += points + Math.min(streak - 1, 5) * 3;
    Arcade.hit(10);
    Arcade.progress("tracer", score);
  } else {
    streak = 0;
    Arcade.miss();
  }
  $("score").textContent = fmtNum(score);
  $("streak").textContent = streak;
  $("best").textContent = fmtNum(getBest("tracer"));
  $("next").classList.remove("hidden");
  $("next").focus({ preventScroll: true });
}

function numbered(code) {
  return code.split("\n").map((l, i) => `<span class="code-line" data-line="${i + 1}"><span class="ln">${String(i + 1).padStart(2)}</span>  ${escapeHtml(l)}</span>`).join("");
}

$("code").onclick = e => {
  const line = e.target.closest(".code-line");
  if (mode !== "bug" || answered || !line) return;
  $("bug-line").value = line.dataset.line;
  highlightLine();
};

function highlightLine() {
  document.querySelectorAll(".code-line").forEach(l => l.classList.toggle("sel", mode === "bug" && l.dataset.line === $("bug-line").value));
}
$("bug-line").onchange = highlightLine;

function next() {
  answered = false;
  document.querySelector(".tracer-board").classList.remove("is-answered");
  $("code").classList.toggle("pickable", mode === "bug");
  hideFeedback($("feedback"));
  $("next").classList.add("hidden");
  if (mode === "output") {
    current = pick(TEMPLATES)();
    setTag(current.tag);
    $("prompt").textContent = "What does this program output?";
    $("code").innerHTML = numbered(current.code);
    $("answer-form").classList.remove("hidden");
    $("bug-ui").classList.add("hidden");
    $("answer").value = "";
    $("answer").focus();
  } else {
    current = pick(BUGS);
    setTag("2.3 Identifying syntax and logic errors");
    $("prompt").textContent = "This program has one error. Which line is it on, and what type of error is it?";
    $("code").innerHTML = numbered(current.code);
    $("answer-form").classList.add("hidden");
    $("bug-ui").classList.remove("hidden");
    const lines = current.code.split("\n").length;
    // No line is chosen (or highlighted) until the player picks one.
    $("bug-line").innerHTML = `<option value="" selected disabled>Choose a line</option>` +
      Array.from({ length: lines }, (_, i) => `<option value="${i + 1}">Line ${i + 1}</option>`).join("");
    highlightLine();
  }
}

function finishOutput(ok, revealed) {
  award(ok, 20);
  const expectedHtml = `<pre class="code">${escapeHtml(current.output)}</pre>`;
  showFeedback($("feedback"), revealed ? "info" : ok, (ok ? "Correct." : revealed ? "The output is:" : "Not quite. The output is:") +
    (ok ? "" : expectedHtml) + `<p class="feedback__more">${current.explain}</p>`);
}

$("bug-check").onclick = () => {
  if (answered) return;
  if (!$("bug-line").value) {
    showFeedback($("feedback"), "warn", "Choose the line with the error first: click it in the program or pick it from the list.");
    return;
  }
  const line = Number($("bug-line").value);
  const type = $("bug-type").value;
  const ok = line === current.line && type === current.type;
  award(ok, 20);
  if (ok && Arcade.stat("bugs-found") >= 10) Arcade.unlock("bug-hunter");
  if (!ok && line === current.line) {
    score += 5;
    $("score").textContent = score;
    Arcade.progress("tracer", score);
  }
  showFeedback($("feedback"), ok ? true : line === current.line ? "warn" : false, `${ok ? "Correct." : line === current.line ? "Right line, wrong type of error." : "Not quite."} ` +
    `The error is on <b>line ${current.line}</b> and it is a <b>${current.type} error</b>.<br>${escapeHtml(current.explain)}`);
};

next();
