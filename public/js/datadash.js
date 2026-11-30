// Data Dash (J277 2.2 Programming fundamentals): data types, operators, casting, string handling,
// arrays and loops, written in OCR Exam Reference Language. A round of 12 challenges (round.js):
// pick the data type, or work out what a line of code gives before the speed bonus runs out.
// The numbers and words change every round, so it's worked out rather than remembered.
(() => {
"use strict";

const code = text => `<pre class="dd-code"><code>${escapeHtml(text)}</code></pre>`;
const quoted = s => `"${s}"`;
const ordinal = n => `${n}${["th", "st", "nd", "rd"][(n % 100 - 20) % 10] || ["th", "st", "nd", "rd"][n % 100] || "th"}`;
// Four different answers, the right one among them, in a random order. Extra wrong answers are made
// up (nearby numbers, unless the game says otherwise) only if the ones given repeat.
const nearby = answer => i => (Number.isFinite(Number(answer)) ? String(Number(answer) + i + 1) : null);
function choices(answer, wrong, filler = nearby(answer)) {
  const out = [String(answer)];
  for (const w of wrong.map(String)) if (out.length < 4 && !out.includes(w)) out.push(w);
  for (let i = 0; out.length < 4 && i < 50; i++) { const f = filler(i); if (f !== null && !out.includes(f)) out.push(f); }
  return shuffle(out).map(v => [v, v]);
}

// --- Data types -------------------------------------------------------------------------------------
const TYPES = [["integer", "Integer"], ["real", "Real"], ["boolean", "Boolean"], ["character", "Character"], ["string", "String"]];
const TYPE_NAME = Object.fromEntries(TYPES);
// [what it stores, its type, why]
const TYPE_ITEMS = [
  ["The number of students in a class", "integer", "You count students in whole numbers, so it's an integer."],
  ["How many lives a player has left", "integer", "Lives are counted in whole numbers, so it's an integer."],
  ["The year someone was born, such as 2010", "integer", "A year is a whole number you might do maths with: an integer."],
  ["The number of goals scored in a match", "integer", "Goals only come in whole numbers, so it's an integer."],
  ["The price of a cinema ticket, such as 7.50", "real", "Money has a decimal part, so it's stored as a real number."],
  ["Someone's height in metres, such as 1.62", "real", "It has a decimal part, so it's a real number."],
  ["The average of five test scores", "real", "An average can come out with a decimal part, so it's real."],
  ["A temperature such as 21.5 °C", "real", "It has a decimal part, so it's a real number."],
  ["Whether a game is over", "boolean", "It can only be true or false, so it's a Boolean."],
  ["Whether a user is logged in", "boolean", "There are only two values, True or False: a Boolean."],
  ["Whether a light is switched on", "boolean", "On or off is True or False, so it's a Boolean."],
  ["Whether an answer was right", "boolean", "Right or wrong is True or False, so it's a Boolean."],
  ["A single grade letter, such as B", "character", "One letter on its own is a character."],
  ["The answer Y or N to \"Play again?\"", "character", "A single letter on its own is a character."],
  ["A symbol on a keyboard, such as @", "character", "One symbol on its own is a character."],
  ["The first letter of someone's name", "character", "One letter on its own is a character."],
  ["A phone number, such as 07700 900461", "string", "It starts with 0, has a space and is never used in sums, so it's stored as a string."],
  ["A postcode, such as LS1 4AP", "string", "Letters, digits and a space together make a string."],
  ["A player's username", "string", "A username is a sequence of characters, so it's a string."],
  ["An email address", "string", "Letters, digits and symbols together make a string."],
  ["A house number such as 221B", "string", "It has a letter in it, so it can't be a number: it's a string."],
  ["Someone's full name", "string", "A name is a sequence of characters, so it's a string."],
];
// [a value written in code, its type, why]
const TYPE_VALUES = [
  ['"42"', "string", "Anything in quotation marks is a string, even if it's all digits."],
  ["42", "integer", "A whole number with no decimal point is an integer."],
  ["-17", "integer", "Negative whole numbers are integers too."],
  ["3.0", "real", "It has a decimal point, so it's real, even though it's a whole number."],
  ["0.25", "real", "A number with a decimal part is a real number."],
  ["True", "boolean", "True and False are the two Boolean values."],
  ["False", "boolean", "True and False are the two Boolean values."],
  ['"False"', "string", "In quotation marks it's text, so it's a string, not a Boolean."],
  ['"3.14"', "string", "The quotation marks make it a string, not a real number."],
];
const typeOptions = TYPES.map(([id, name]) => [id, name]);

function typeChallenge() {
  if (Math.random() < 0.35) {
    const [value, type, why] = pick(TYPE_VALUES);
    return { kind: "types", prompt: "What data type is this value?", stage: code(value), stageText: value, logText: value,
      options: typeOptions, answer: type, why, columns: 5 };
  }
  const [what, type, why] = pick(TYPE_ITEMS);
  return { kind: "types", prompt: "Which data type is best for storing this?", stage: `<p class="dd-thing">${escapeHtml(what)}</p>`, stageText: what, logText: what,
    options: typeOptions, answer: type, why, columns: 5 };
}

// --- Operators --------------------------------------------------------------------------------------
const OPERATORS = {
  mod() {
    let a, b;
    do { a = randInt(11, 39); b = randInt(3, 9); } while (a % b === 0 || Math.floor(a / b) === a % b);
    const q = Math.floor(a / b), r = a % b;
    return { text: `x = ${a} MOD ${b}`, answer: r, wrong: [q, r + 1, b - r, Math.max(0, r - 1)],
      why: `MOD gives the remainder: ${b} goes into ${a} ${q} times (${q * b}), leaving ${r}.` };
  },
  div() {
    let a, b;
    do { a = randInt(11, 39); b = randInt(3, 9); } while (a % b === 0 || Math.floor(a / b) === a % b);
    const q = Math.floor(a / b), r = a % b;
    return { text: `x = ${a} DIV ${b}`, answer: q, wrong: [r, q + 1, String(Math.round((a / b) * 10) / 10)],
      why: `DIV gives the whole number of times ${b} goes into ${a}: ${q} (${q} × ${b} = ${q * b}), and the remainder is dropped.` };
  },
  power() {
    const base = randInt(2, 5), exp = randInt(2, base === 5 ? 3 : 4);
    const answer = base ** exp;
    return { text: `x = ${base} ^ ${exp}`, answer, wrong: [base * exp, exp ** base, base ** (exp - 1), base + exp],
      why: `^ means "to the power of": ${Array(exp).fill(base).join(" × ")} = ${answer}.` };
  },
  divide() {
    const b = pick([2, 4]);
    let a;
    do { a = randInt(5, 30); } while (a % b === 0);
    const answer = a / b, q = Math.floor(a / b);
    return { text: `x = ${a} / ${b}`, answer: String(answer), wrong: [q, a % b, Math.round(answer) === q ? q + 1 : Math.round(answer)],
      why: `/ is ordinary division, so the answer keeps its decimal part: ${a} ÷ ${b} = ${answer}. (${a} DIV ${b} would give ${q}.)` };
  },
  order() {
    const a = randInt(2, 9), b = randInt(2, 6), c = randInt(2, 6);
    const answer = a + b * c;
    return { text: `x = ${a} + ${b} * ${c}`, answer, wrong: [(a + b) * c, a * b + c, a + b + c],
      why: `Multiplication comes before addition (BIDMAS): ${b} × ${c} = ${b * c}, then ${a} + ${b * c} = ${answer}.` };
  },
};

// True or false: comparisons and Boolean operators.
const LOGIC = [
  () => {
    const x = randInt(1, 20), lo = randInt(2, 9), hi = randInt(11, 18);
    const left = x > lo, right = x < hi, answer = left && right;
    return { text: `x = ${x}\nresult = (x > ${lo}) AND (x < ${hi})`, answer,
      why: `${x} > ${lo} is ${left ? "True" : "False"} and ${x} < ${hi} is ${right ? "True" : "False"}. AND is only True when both are True.` };
  },
  () => {
    const x = randInt(1, 20), lo = randInt(3, 8), hi = randInt(12, 17);
    const left = x < lo, right = x > hi, answer = left || right;
    return { text: `x = ${x}\nresult = (x < ${lo}) OR (x > ${hi})`, answer,
      why: `${x} < ${lo} is ${left ? "True" : "False"} and ${x} > ${hi} is ${right ? "True" : "False"}. OR is True when either one is True.` };
  },
  () => {
    const x = randInt(1, 9), y = pick([x, x + 1, x - 1]);
    const answer = !(x === y);
    return { text: `x = ${x}\nresult = NOT (x == ${y})`, answer,
      why: `x == ${y} is ${x === y ? "True" : "False"}, and NOT turns it round, giving ${answer ? "True" : "False"}.` };
  },
  () => {
    const x = randInt(10, 40);
    const answer = x % 2 === 0;
    return { text: `x = ${x}\nresult = x MOD 2 == 0`, answer,
      why: `${x} MOD 2 is ${x % 2}, so the comparison is ${answer ? "True" : "False"}: a number is even when it leaves no remainder after dividing by 2.` };
  },
  () => {
    const [a, b] = pick([["cat", "Cat"], ["Yes", "yes"], ["Paris", "Paris"], ["exit", "Exit"]]);
    const answer = a === b;
    return { text: `result = "${a}" == "${b}"`, answer,
      why: answer ? "The two strings are exactly the same, so they're equal." : "Comparing strings is case-sensitive: a capital letter is a different character, so they aren't equal." };
  },
];

function operatorChallenge() {
  if (Math.random() < 0.3) {
    const c = pick(LOGIC)();
    const value = c.answer ? "True" : "False";
    return { kind: "operators", prompt: "What is stored in result?", stage: code(c.text), stageText: c.text, logText: c.text.replace(/\n/g, "; "),
      options: [["True", "True"], ["False", "False"]], answer: value, why: c.why, columns: 2, codeOptions: true };
  }
  const c = OPERATORS[pick(Object.keys(OPERATORS))]();
  return { kind: "operators", prompt: "What is stored in x?", stage: code(c.text), stageText: c.text, logText: c.text,
    options: choices(c.answer, c.wrong), answer: String(c.answer), why: c.why, codeOptions: true };
}

// --- Casting ----------------------------------------------------------------------------------------
const CASTS = [
  () => {
    const a = randInt(2, 9), b = randInt(1, 9);
    return { text: `x = str(${a}) + str(${b})`, answer: quoted(`${a}${b}`), wrong: [String(a + b), quoted(a + b), `${a}${b}`],
      why: `str() turns each number into a string, and + joins strings together, so you get "${a}${b}", not ${a + b}.` };
  },
  () => {
    const a = randInt(2, 9), b = randInt(1, 9);
    return { text: `x = int("${a}") + ${b}`, answer: String(a + b), wrong: [quoted(`${a}${b}`), `${a}${b}`, quoted(a + b)],
      why: `int("${a}") turns the string into the integer ${a}, so + adds: ${a} + ${b} = ${a + b}.` };
  },
  () => {
    const a = randInt(2, 9), b = randInt(1, 9);
    return { text: `x = "${a}" + "${b}"`, answer: quoted(`${a}${b}`), wrong: [String(a + b), quoted(a + b), `${a}${b}`],
      why: `"${a}" and "${b}" are strings, so + joins them into "${a}${b}" rather than adding them.` };
  },
  () => {
    const a = randInt(1, 9), b = pick([1, 2, 3]);
    return { text: `x = float("${a}.5") + ${b}`, answer: `${a + b}.5`, wrong: [quoted(`${a}.5${b}`), String(a + b), `${a}.5${b}`],
      why: `float("${a}.5") turns the string into the real number ${a}.5, so + adds: ${a}.5 + ${b} = ${a + b}.5.` };
  },
  () => {
    const a = randInt(3, 9), b = randInt(2, 4);
    return { text: `x = str(${a} * ${b})`, answer: quoted(a * b), wrong: [String(a * b), quoted(`${a}${b}`), quoted(`${a} * ${b}`)],
      why: `The sum is worked out first (${a} × ${b} = ${a * b}), then str() makes it the string "${a * b}".` };
  },
];
// What type a variable ends up as.
const CAST_TYPES = [
  ['age = input("How old are you? ")', "string", "input() always gives a string, even when someone types digits. Cast it with int() to do maths with it."],
  ['age = int(input("How old are you? "))', "integer", "int() casts what was typed from a string to an integer."],
  ['price = float(input("Price: "))', "real", "float() casts what was typed from a string to a real number."],
  ["total = str(19)", "string", "str() casts the integer 19 to the string \"19\"."],
  ['score = int("250")', "integer", "int() casts the string \"250\" to the integer 250."],
];

function castChallenge() {
  if (Math.random() < 0.35) {
    const [text, type, why] = pick(CAST_TYPES);
    const name = text.split(" ")[0];
    return { kind: "casting", prompt: `What data type is ${name} after this line?`, stage: code(text), stageText: text, logText: text,
      options: typeOptions, answer: type, why, columns: 5 };
  }
  const c = pick(CASTS)();
  return { kind: "casting", prompt: "What is stored in x?", stage: code(c.text), stageText: c.text, logText: c.text,
    options: choices(c.answer, c.wrong, i => quoted(i)), answer: c.answer, why: c.why, codeOptions: true };
}

// --- String handling ------------------------------------------------------------------------------
const WORDS = ["Keyboard", "Computer", "Database", "Variable", "Software", "Hardware", "Download", "Password", "Function", "Printer", "Network", "Monitor", "Compiler", "Iteration"];
const STRINGS = {
  length(w) {
    const n = w.length;
    return { line: "x = word.length", answer: String(n), wrong: [n - 1, n + 1, n - 2],
      why: `.length counts every character: "${w}" has ${n}.`, filler: i => String(n + 2 + i) };
  },
  substring(w) {
    const start = randInt(1, 3), len = randInt(2, Math.min(4, w.length - start - 1));
    const answer = w.substr(start, len);
    return { line: `x = word.substring(${start}, ${len})`, answer: quoted(answer),
      wrong: [w.substr(start - 1, len), w.substr(start + 1, len), w.substr(start, len + 1), w.substr(start - 1, len + 1)].map(quoted),
      why: `Positions start at 0, so position ${start} is the ${ordinal(start + 1)} letter, "${w[start]}". Take ${len} characters from there: "${answer}".` };
  },
  left(w) {
    const n = randInt(2, 4), answer = w.slice(0, n);
    return { line: `x = word.left(${n})`, answer: quoted(answer), wrong: [w.slice(-n), w.slice(0, n + 1), w.slice(0, n - 1)].map(quoted),
      why: `.left(${n}) gives the first ${n} characters of "${w}": "${answer}".` };
  },
  right(w) {
    const n = randInt(2, 4), answer = w.slice(-n);
    return { line: `x = word.right(${n})`, answer: quoted(answer), wrong: [w.slice(0, n), w.slice(-(n + 1)), w.slice(-(n - 1))].map(quoted),
      why: `.right(${n}) gives the last ${n} characters of "${w}": "${answer}".` };
  },
  upper(w) {
    return { line: "x = word.upper", answer: quoted(w.toUpperCase()), wrong: [w.toLowerCase(), w, w.slice(0, 1).toLowerCase() + w.slice(1).toUpperCase()].map(quoted),
      why: `.upper gives the string with every letter in capitals: "${w.toUpperCase()}".` };
  },
};
// ASCII codes: A is 65 and a is 97, and the letters follow in order.
function asciiChallenge() {
  const letter = String.fromCharCode(randInt(65, 75));
  if (Math.random() < 0.5) {
    const n = letter.charCodeAt(0);
    return { text: `x = ASC("${letter}")`, answer: String(n), wrong: [n + 1, n - 1, n + 32],
      why: `ASC gives a character's ASCII code. A is 65, so ${letter} (the ${ordinal(n - 64)} letter) is ${n}.` };
  }
  const n = letter.toLowerCase().charCodeAt(0), ch = letter.toLowerCase();
  return { text: `x = CHR(${n})`, answer: quoted(ch), wrong: [quoted(letter), quoted(String.fromCharCode(n + 1)), quoted(String.fromCharCode(n > 97 ? n - 1 : n + 2))],
    why: `CHR gives the character with that ASCII code. a is 97, so ${n} is "${ch}" (lower case: capitals start at 65).` };
}

function stringChallenge() {
  if (Math.random() < 0.25) {
    const c = asciiChallenge();
    return { kind: "strings", prompt: "What is stored in x?", stage: code(c.text), stageText: c.text, logText: c.text,
      options: choices(c.answer, c.wrong, i => quoted(String.fromCharCode(100 + i))), answer: c.answer, why: c.why, codeOptions: true };
  }
  const w = pick(WORDS), f = STRINGS[pick(Object.keys(STRINGS))](w);
  const text = `word = "${w}"\n${f.line}`;
  return { kind: "strings", prompt: "What is stored in x?", stage: code(text), stageText: text, logText: `${f.line} (word = "${w}")`,
    options: choices(f.answer, f.wrong, f.filler || (i => quoted(w.slice(i, i + 3)))), answer: f.answer, why: f.why, codeOptions: true };
}

// --- Arrays, loops and random numbers -------------------------------------------------------------
const ARRAYS = [
  () => {
    const values = shuffle([3, 4, 7, 9, 12, 15, 18, 21, 25]).slice(0, 5);
    const i = randInt(1, 3);
    return { text: `scores = [${values.join(", ")}]\nx = scores[${i}]`, prompt: "What is stored in x?", answer: String(values[i]),
      wrong: [values[i - 1], values[i + 1], values[0] === values[i] ? values[4] : values[0]],
      why: `Arrays count from 0, so scores[${i}] is the ${ordinal(i + 1)} item: ${values[i]}.` };
  },
  () => {
    const [from, to] = pick([[0, 4], [1, 5], [0, 9], [1, 3], [2, 7]]);
    const n = to - from + 1;
    return { text: `for i = ${from} to ${to}\n    print(i)\nnext i`, prompt: "How many numbers does this print?", answer: String(n), wrong: [n - 1, n + 1, to],
      why: `A for loop includes both ends: ${from} to ${to} is ${Array.from({ length: n }, (_, k) => from + k).join(", ")}, so ${n} numbers.` };
  },
  () => {
    const [from, to, step] = pick([[2, 10, 2], [0, 20, 5], [1, 9, 2], [3, 15, 3]]);
    const list = []; for (let v = from; v <= to; v += step) list.push(v);
    return { text: `for i = ${from} to ${to} step ${step}\n    print(i)\nnext i`, prompt: "How many numbers does this print?", answer: String(list.length),
      wrong: [list.length - 1, list.length + 1, Math.floor((to - from) / step)], why: `It counts up in ${step}s and includes ${to}: ${list.join(", ")}. That's ${list.length} numbers.` };
  },
  () => {
    const [lo, hi] = pick([[1, 6], [1, 10], [0, 9], [5, 8]]);
    const answer = `Any whole number from ${lo} to ${hi}`;
    return { text: `x = random(${lo}, ${hi})`, prompt: "What could be stored in x?", answer,
      wrong: [`Any whole number from ${lo} to ${hi - 1}`, `Any whole number from ${lo + 1} to ${hi}`, `Any number from ${lo} to ${hi}, decimals too`],
      why: `random(${lo}, ${hi}) picks a random integer between ${lo} and ${hi}, and both ${lo} and ${hi} can come up.`, wide: true };
  },
];

function arrayChallenge() {
  const c = pick(ARRAYS)();
  return { kind: "arrays", prompt: c.prompt, stage: code(c.text), stageText: c.text, logText: c.text.replace(/\n\s*/g, "; "),
    options: choices(c.answer, c.wrong), answer: c.answer, why: c.why, codeOptions: !c.wide, columns: c.wide ? 2 : undefined };
}

// --- A round ------------------------------------------------------------------------------------------
function plan() {
  const mix = [typeChallenge, typeChallenge, typeChallenge, operatorChallenge, operatorChallenge, operatorChallenge,
    castChallenge, castChallenge, stringChallenge, stringChallenge, arrayChallenge, arrayChallenge];
  // Never the same question twice in a round.
  const seen = new Set(), round = [];
  for (const make of shuffle(mix)) {
    let c;
    for (let tries = 0; tries < 20; tries++) { c = make(); if (!seen.has(c.kind + c.stageText)) break; }
    seen.add(c.kind + c.stageText);
    round.push(c);
  }
  return round;
}

const round = playRound({
  gameId: "datadash", badge: "type-safe", perfectTitle: "Not a single bug",
  kinds: { types: "Data types", operators: "Operators", casting: "Casting", strings: "String handling", arrays: "Arrays and loops" },
  plan,
});
// For automated tests.
window.DataDash = { TYPE_ITEMS, TYPE_VALUES, OPERATORS, LOGIC, CASTS, STRINGS, ARRAYS, asciiChallenge, plan, round, TYPE_NAME };
})();
