// Trace Table (J277 2.1): be the computer. Each table shows a short OCR Exam Reference Language
// program and an empty trace table. The player fills it in row by row, then checks it.
//
// The convention, the same for every program (and explained on the page):
//   - one row for each line that changes a column of the table (a variable or an array item)
//     or outputs something, in the order the lines run;
//   - only what changed is written on that row; a blank cell means "no change";
//   - a for line gives its loop variable the next value, so it gets a row; lines that only test
//     a condition (if, elseif, while, until) don't.
// Copying an unchanged value down is accepted too, as many teachers allow it.
//
// Every expected table comes from running the program on screen through the small ERL
// interpreter below, so the code shown and the answers can never disagree.
(() => {
"use strict";
const $ = id => document.getElementById(id);

const TABLES_PER_RUN = 3;
const MAX_ROWS = 16;
const POINTS_FIRST = 10;   // a changed cell right at the first check
const POINTS_SECOND = 5;   // put right at the second check
const HINT_COST = 5;       // per row hinted
const PERFECT_BONUS = 50;  // every cell right at the first check, without Show answer

// ---------------------------------------------------------------------------
// A small interpreter for the part of OCR Exam Reference Language the programs use:
// assignment, print, input, if/elseif/else, for…next (with step), while…endwhile,
// do…until, arrays, + - * / ^ MOD DIV, comparisons, AND OR NOT, str int ASC CHR,
// .length .upper .lower .substring .left .right
// ---------------------------------------------------------------------------
const ERL_KEYWORDS = new Set(["if", "then", "elseif", "else", "endif", "for", "to", "step", "next", "while", "endwhile",
  "do", "until", "array", "AND", "OR", "NOT", "MOD", "DIV", "switch", "case", "default", "endswitch", "function",
  "endfunction", "procedure", "endprocedure", "return", "const", "global"]);
const ERL_BUILTINS = new Set(["print", "input", "str", "int", "float", "ASC", "CHR", "length", "upper", "lower", "substring", "left", "right"]);
const WORD_OPS = new Set(["AND", "OR", "NOT", "MOD", "DIV"]);

class ErlError extends Error {}
function need(ok, message) { if (!ok) throw new ErlError(message); }

function tokenize(src) {
  const out = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (c === " " || c === "\t") { i++; continue; }
    if (c === '"') {
      const j = src.indexOf('"', i + 1);
      need(j > i, `A string isn't closed in: ${src}`);
      out.push({ t: "str", v: src.slice(i + 1, j) });
      i = j + 1;
      continue;
    }
    let m;
    if ((m = /^\d+(?:\.\d+)?/.exec(src.slice(i)))) { out.push({ t: "num", v: Number(m[0]) }); i += m[0].length; continue; }
    if ((m = /^[A-Za-z_]\w*/.exec(src.slice(i)))) { out.push({ t: WORD_OPS.has(m[0]) ? "op" : "id", v: m[0] }); i += m[0].length; continue; }
    const two = src.slice(i, i + 2);
    if (["==", "!=", "<=", ">="].includes(two)) { out.push({ t: "op", v: two }); i += 2; continue; }
    need("+-*/^<>()[],.".includes(c), `Unexpected "${c}" in: ${src}`);
    out.push({ t: "op", v: c });
    i++;
  }
  return out;
}

// Expressions, lowest precedence first: OR, AND, NOT, comparisons, + -, * / MOD DIV, unary -, ^.
function parseExpr(src) {
  const toks = tokenize(src);
  let p = 0;
  const isOp = v => toks[p]?.t === "op" && toks[p].v === v;
  const eat = v => { need(isOp(v), `Expected "${v}" in: ${src}`); p++; };
  const list = close => {
    const items = [];
    if (!isOp(close)) for (;;) { items.push(or()); if (!isOp(",")) break; p++; }
    eat(close);
    return items;
  };
  function or() { let l = and(); while (isOp("OR")) { p++; l = { k: "bin", op: "OR", l, r: and() }; } return l; }
  function and() { let l = not(); while (isOp("AND")) { p++; l = { k: "bin", op: "AND", l, r: not() }; } return l; }
  function not() { if (isOp("NOT")) { p++; return { k: "un", op: "NOT", e: not() }; } return cmp(); }
  function cmp() {
    let l = add();
    while (["==", "!=", "<", "<=", ">", ">="].some(isOp)) { const op = toks[p++].v; l = { k: "bin", op, l, r: add() }; }
    return l;
  }
  function add() { let l = mul(); while (isOp("+") || isOp("-")) { const op = toks[p++].v; l = { k: "bin", op, l, r: mul() }; } return l; }
  function mul() {
    let l = unary();
    while (["*", "/", "MOD", "DIV"].some(isOp)) { const op = toks[p++].v; l = { k: "bin", op, l, r: unary() }; }
    return l;
  }
  function unary() { if (isOp("-")) { p++; return { k: "un", op: "-", e: unary() }; } return power(); }
  function power() { const base = postfix(); if (isOp("^")) { p++; return { k: "bin", op: "^", l: base, r: unary() }; } return base; }
  function postfix() {
    let e = primary();
    for (;;) {
      if (isOp("[")) { p++; const i = or(); eat("]"); e = { k: "index", e, i }; }
      else if (isOp(".")) {
        p++;
        const name = toks[p++];
        need(name?.t === "id", `Expected a name after "." in: ${src}`);
        if (isOp("(")) { p++; e = { k: "method", e, name: name.v, args: list(")") }; }
        else e = { k: "prop", e, name: name.v };
      } else return e;
    }
  }
  function primary() {
    const t = toks[p++];
    need(t, `Unexpected end of: ${src}`);
    if (t.t === "num") return { k: "num", v: t.v };
    if (t.t === "str") return { k: "str", v: t.v };
    if (t.t === "op" && t.v === "(") { const e = or(); eat(")"); return { k: "group", e }; }
    if (t.t === "op" && t.v === "[") return { k: "list", items: list("]") };
    if (t.t === "id") {
      need(!ERL_KEYWORDS.has(t.v), `Unexpected keyword "${t.v}" in: ${src}`);
      if (isOp("(")) { p++; return { k: "call", name: t.v, args: list(")") }; }
      return { k: "var", name: t.v };
    }
    throw new ErlError(`Unexpected "${t.v}" in: ${src}`);
  }
  const tree = or();
  need(p === toks.length, `Unexpected "${toks[p]?.v}" in: ${src}`);
  return tree;
}

// Statements, one per line. Blocks are closed by endif, next <var>, endwhile and until.
function parseProgram(code) {
  const lines = code.split("\n");
  let i = 0;
  const firstWord = text => text.split(/[\s(]/)[0];
  function block(enders) {
    const body = [];
    while (i < lines.length) {
      const text = lines[i].trim();
      if (!text) { i++; continue; }
      if (enders.includes(firstWord(text))) return body;
      body.push(statement());
    }
    need(!enders.length, `Missing ${enders.join(" or ")}`);
    return body;
  }
  function statement() {
    const line = i + 1;
    const text = lines[i].trim();
    let m;
    if ((m = /^if (.+) then$/.exec(text))) {
      i++;
      const branches = [{ line, condText: m[1], cond: parseExpr(m[1]), body: block(["elseif", "else", "endif"]) }];
      let elseBody = null, elseLine = 0;
      for (;;) {
        const t = lines[i].trim();
        if ((m = /^elseif (.+) then$/.exec(t))) {
          const l = ++i;
          branches.push({ line: l, condText: m[1], cond: parseExpr(m[1]), body: block(["elseif", "else", "endif"]) });
        } else if (t === "else") {
          need(!elseBody, `Line ${i + 1}: a second else`);
          elseLine = ++i;
          elseBody = block(["endif"]);
        } else if (t === "endif") { i++; break; }
        else throw new ErlError(`Line ${i + 1}: expected elseif, else or endif`);
      }
      return { k: "if", line, branches, elseBody, elseLine };
    }
    if ((m = /^for (\w+) = (.+) to (.+?)(?: step (.+))?$/.exec(text))) {
      i++;
      const body = block(["next"]);
      need(lines[i].trim() === `next ${m[1]}`, `Line ${i + 1}: expected next ${m[1]}`);
      i++;
      return { k: "for", line, v: m[1], fromText: m[2], toText: m[3], stepText: m[4] || "",
        from: parseExpr(m[2]), to: parseExpr(m[3]), step: m[4] ? parseExpr(m[4]) : null, body };
    }
    if ((m = /^while (.+)$/.exec(text))) {
      i++;
      const body = block(["endwhile"]);
      need(lines[i].trim() === "endwhile", `Line ${i + 1}: expected endwhile`);
      i++;
      return { k: "while", line, condText: m[1], cond: parseExpr(m[1]), body };
    }
    if (text === "do") {
      i++;
      const body = block(["until"]);
      const um = /^until (.+)$/.exec(lines[i].trim());
      need(um, `Line ${i + 1}: expected until`);
      const untilLine = ++i;
      return { k: "do", line, untilLine, condText: um[1], cond: parseExpr(um[1]), body };
    }
    if ((m = /^array (\w+)\[(.+)\]$/.exec(text))) { i++; return { k: "arrsize", line, name: m[1], size: parseExpr(m[2]) }; }
    if ((m = /^array (\w+) = (\[.*\])$/.exec(text))) { i++; return { k: "arrlit", line, name: m[1], list: parseExpr(m[2]) }; }
    if ((m = /^print\((.*)\)$/.exec(text))) { i++; return { k: "print", line, text: m[1], e: parseExpr(m[1]) }; }
    if ((m = /^(\w+)(?:\[(.+)\])? = (.+)$/.exec(text))) {
      need(!ERL_KEYWORDS.has(m[1]), `Line ${line}: can't assign to ${m[1]}`);
      i++;
      return { k: "assign", line, name: m[1], indexText: m[2] || "", index: m[2] ? parseExpr(m[2]) : null, text: m[3], e: parseExpr(m[3]) };
    }
    throw new ErlError(`Line ${line}: can't read "${text}"`);
  }
  return { lines, body: block([]) };
}

// How a value is written in the table, and in code.
const isNum = v => typeof v === "number";
const tidy = v => Number(v.toFixed(10));
function show(v) {
  if (isNum(v)) return String(Number.isInteger(v) ? v : Number(v.toFixed(6)));
  if (v === "") return '""';
  return String(v);
}
function literal(v) {
  if (typeof v === "string") return `"${v}"`;
  if (Array.isArray(v)) return `[${v.map(literal).join(", ")}]`;
  if (typeof v === "boolean") return v ? "true" : "false";
  return show(v);
}

// Runs a program and records its trace. `cols` are the table's columns (variables, array items
// like "nums[2]", and "Output"); `inputs` are what the user types, in order.
// Returns { lines, rows, events }:
//   rows   – one per line that changed a column or output: { line, changes: { col: value }, state, how }
//   events – rows and the condition checks between them, in order, for the walkthrough.
function run(code, { cols, inputs = [] }) {
  const prog = parseProgram(code);
  const env = Object.create(null);
  const colSet = new Set(cols);
  const rows = [], events = [];
  let steps = 0, inputPos = 0;
  const tick = () => need(++steps <= 3000, "The program ran for too long");

  const truth = v => { need(typeof v === "boolean", "A condition must be true or false"); return v; };
  const ev = n => evs(n)[0];

  function leaf(n) {
    switch (n.k) {
      case "var":
        need(n.name in env, `${n.name} is used before it has a value`);
        return env[n.name];
      case "index": {
        const a = ev(n.e), i = ev(n.i);
        need(Array.isArray(a), "Only arrays can be indexed");
        need(Number.isInteger(i) && i >= 0 && i < a.length, `Index ${i} is out of range`);
        need(a[i] !== null, `Item ${i} has no value yet`);
        return a[i];
      }
      case "prop": {
        const s = ev(n.e);
        need(typeof s === "string", `.${n.name} needs a string`);
        if (n.name === "length") return s.length;
        if (n.name === "upper") return s.toUpperCase();
        if (n.name === "lower") return s.toLowerCase();
        break;
      }
      case "method": {
        const s = ev(n.e), a = n.args.map(ev);
        need(typeof s === "string" && a.every(Number.isInteger), `.${n.name} needs a string and whole numbers`);
        if (n.name === "substring") {
          need(a.length === 2 && a[0] >= 0 && a[1] >= 0 && a[0] + a[1] <= s.length, `substring(${a.join(", ")}) is out of range`);
          return s.slice(a[0], a[0] + a[1]);
        }
        if (n.name === "left" || n.name === "right") {
          need(a.length === 1 && a[0] >= 0 && a[0] <= s.length, `.${n.name}(${a[0]}) is out of range`);
          return n.name === "left" ? s.slice(0, a[0]) : s.slice(s.length - a[0]);
        }
        break;
      }
      case "call": {
        if (n.name === "input") {
          need(inputPos < inputs.length, "The program asked for more inputs than it was given");
          return String(inputs[inputPos++]);
        }
        const a = n.args.map(ev);
        need(a.length === 1, `${n.name}() takes one value`);
        const x = a[0];
        if (n.name === "str") return isNum(x) ? show(x) : String(x);
        if (n.name === "int") {
          const v = isNum(x) ? Math.trunc(x) : Number(String(x).trim());
          need(Number.isInteger(v), `int() can't convert ${literal(x)}`);
          return v;
        }
        if (n.name === "ASC") { need(typeof x === "string" && x.length === 1, "ASC() needs one character"); return x.charCodeAt(0); }
        if (n.name === "CHR") { need(Number.isInteger(x), "CHR() needs a whole number"); return String.fromCharCode(x); }
        break;
      }
    }
    throw new ErlError(`Can't work out ${n.name || n.k}`);
  }

  function binop(op, l, r) {
    switch (op) {
      case "+":
        if (typeof l === "string" && typeof r === "string") return l + r;
        need(isNum(l) && isNum(r), "+ needs two numbers or two strings");
        return tidy(l + r);
      case "-": case "*": case "/": case "^": case "MOD": case "DIV":
        need(isNum(l) && isNum(r), `${op} needs two numbers`);
        if (op === "-") return tidy(l - r);
        if (op === "*") return tidy(l * r);
        if (op === "^") return tidy(l ** r);
        need(r !== 0, "Division by zero");
        if (op === "/") return tidy(l / r);
        need(Number.isInteger(l) && Number.isInteger(r), `${op} needs whole numbers`);
        return op === "DIV" ? Math.floor(l / r) : l - r * Math.floor(l / r);
      case "==": return l === r;
      case "!=": return l !== r;
      case "<": case "<=": case ">": case ">=":
        need(typeof l === typeof r && (isNum(l) || typeof l === "string"), `${op} needs two numbers or two strings`);
        return op === "<" ? l < r : op === "<=" ? l <= r : op === ">" ? l > r : l >= r;
      case "AND": return truth(l) && truth(r);
      case "OR": return truth(l) || truth(r);
    }
    throw new ErlError(`Unknown operator ${op}`);
  }

  // Evaluates an expression, returning [value, the expression with the values put in].
  function evs(n) {
    switch (n.k) {
      case "num": return [n.v, show(n.v)];
      case "str": return [n.v, literal(n.v)];
      case "group": { const [v, s] = evs(n.e); return [v, `(${s})`]; }
      case "list": { const v = n.items.map(ev); return [v, literal(v)]; }
      case "un": {
        const [v, s] = evs(n.e);
        if (n.op === "NOT") return [!truth(v), `NOT ${s}`];
        need(isNum(v), "- needs a number");
        return [-v, `-${s}`];
      }
      case "bin": {
        const [l, ls] = evs(n.l), [r, rs] = evs(n.r);
        return [binop(n.op, l, r), `${ls} ${n.op} ${rs}`];
      }
      default: { const v = leaf(n); return [v, literal(v)]; }
    }
  }

  function colValue(col) {
    const m = /^(\w+)\[(\d+)\]$/.exec(col);
    const v = m ? (Array.isArray(env[m[1]]) ? env[m[1]][Number(m[2])] : undefined) : env[col];
    return v === null ? undefined : v;
  }
  function record(line, changes, how) {
    if (!Object.keys(changes).length) return;
    const state = {};
    for (const c of cols) if (c !== "Output") state[c] = colValue(c);
    const row = { line, changes, state, how };
    rows.push(row);
    events.push({ kind: "row", row, index: rows.length - 1 });
    need(rows.length <= 60, "Too many rows");
  }
  const only = (col, v) => (colSet.has(col) ? { [col]: v } : {});

  function exec(body) { for (const s of body) stmt(s); }
  function stmt(s) {
    tick();
    switch (s.k) {
      case "assign": {
        const [v, shown] = evs(s.e);
        if (s.index) {
          const arr = env[s.name], i = ev(s.index);
          need(Array.isArray(arr), `${s.name} isn't an array`);
          need(Number.isInteger(i) && i >= 0 && i < arr.length, `Index ${i} is out of range`);
          arr[i] = v;
          const target = `${s.name}[${i}]`;
          record(s.line, only(target, v), { kind: "assign", stmt: s, target, shown, value: v });
        } else {
          env[s.name] = v;
          record(s.line, only(s.name, v), { kind: "assign", stmt: s, target: s.name, shown, value: v });
        }
        break;
      }
      case "arrsize": {
        const n = ev(s.size);
        need(Number.isInteger(n) && n > 0 && n <= 50, "Bad array size");
        env[s.name] = Array(n).fill(null);
        break;
      }
      case "arrlit": {
        const a = ev(s.list);
        env[s.name] = a.slice();
        const changes = {};
        a.forEach((v, k) => { if (colSet.has(`${s.name}[${k}]`)) changes[`${s.name}[${k}]`] = v; });
        record(s.line, changes, { kind: "array", stmt: s, value: a });
        break;
      }
      case "print": {
        const [v, shown] = evs(s.e);
        need(!Array.isArray(v) && typeof v !== "boolean", "print() needs a number or a string here");
        record(s.line, { Output: v }, { kind: "print", stmt: s, shown, value: v });
        break;
      }
      case "if": {
        for (const b of s.branches) {
          const [c, shown] = evs(b.cond);
          truth(c);
          events.push({ kind: "if", line: b.line, text: b.condText, shown, value: c });
          if (c) { exec(b.body); return; }
        }
        if (s.elseBody) { events.push({ kind: "else", line: s.elseLine }); exec(s.elseBody); }
        break;
      }
      case "for": {
        const from = ev(s.from), to = ev(s.to), step = s.step ? ev(s.step) : 1;
        need([from, to, step].every(Number.isInteger) && step !== 0, "for needs whole numbers and a step that isn't 0");
        let v = from, passes = 0;
        while (step > 0 ? v <= to : v >= to) {
          tick();
          env[s.v] = v;
          record(s.line, only(s.v, v), { kind: "for", stmt: s, value: v, first: passes === 0, step });
          exec(s.body);
          v += step;
          passes++;
        }
        events.push({ kind: "forEnd", line: s.line, v: s.v, next: v, to, step, passes });
        break;
      }
      case "while": {
        for (;;) {
          tick();
          const [c, shown] = evs(s.cond);
          truth(c);
          events.push({ kind: "while", line: s.line, text: s.condText, shown, value: c });
          if (!c) break;
          exec(s.body);
        }
        break;
      }
      case "do": {
        for (;;) {
          tick();
          exec(s.body);
          const [c, shown] = evs(s.cond);
          truth(c);
          events.push({ kind: "until", line: s.untilLine, text: s.condText, shown, value: c, top: s.line });
          if (c) break;
        }
        break;
      }
    }
  }

  exec(prog.body);
  need(inputPos === inputs.length, "Not every input was used");
  return { lines: prog.lines, rows, events };
}

// ---------------------------------------------------------------------------
// The programs. Each one makes fresh values every time it's played; the table comes from run().
//   cols  – the table's columns, left to right ("Output" is always added at the end)
//   params() – random values for this table; code(p) – the ERL; inputs(p) – what the user types
//   note  – anything the player is told before they start; idea – the key point, shown after checking
// ---------------------------------------------------------------------------
// Template tag that strips the common indentation, so programs can be written in place.
function erl(strings, ...values) {
  const raw = strings.reduce((s, part, i) => s + part + (i < values.length ? values[i] : ""), "");
  const lines = raw.replace(/^\n/, "").replace(/\n\s*$/, "").split("\n");
  const indent = Math.min(...lines.filter(l => l.trim()).map(l => l.match(/^ */)[0].length));
  return lines.map(l => l.slice(indent)).join("\n");
}
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const sample = (arr, n) => shuffle(arr).slice(0, n);

const LEVELS = [
  { id: "climb", name: "Mixed: easy to hard", desc: "A sequence or selection program, then a loop, then strings, arrays or nested loops." },
  { id: "1", name: "Sequence and arithmetic", desc: "Assignment, MOD, DIV, ^ and the order of operations." },
  { id: "2", name: "Selection", desc: "if, elseif and else, with AND and OR." },
  { id: "3", name: "For loops", desc: "Count-controlled loops, including step." },
  { id: "4", name: "While and do…until", desc: "Condition-controlled loops and input validation." },
  { id: "5", name: "String handling", desc: ".length, .substring, .left, .right, .upper and ASCII." },
  { id: "6", name: "Arrays", desc: "Indexes from 0, totals, searching and a bubble sort pass." },
  { id: "7", name: "Nested loops", desc: "A loop inside a loop." },
];
const LEVEL_SHORT = { 1: "Sequence", 2: "Selection", 3: "For loops", 4: "While and do…until", 5: "Strings", 6: "Arrays", 7: "Nested loops" };

const PROGRAMS = [
  // --- 1 Sequence and arithmetic ------------------------------------------------
  {
    id: "swap", level: 1, title: "Swap two variables", cols: ["a", "b", "temp"],
    params: () => { const [A, B] = sample(range(2, 20), 2); return { A, B }; },
    code: p => erl`
      a = ${p.A}
      b = ${p.B}
      temp = a
      a = b
      b = temp
      print(a)
      print(b)`,
    idea: "temp keeps a copy of a's value, so it isn't lost when line 4 overwrites a. Without temp, both variables would end up holding the same value.",
  },
  {
    id: "digits", level: 1, title: "Split a number into digits", cols: ["n", "tens", "units", "total"],
    params: () => ({ N: randInt(2, 9) * 10 + randInt(1, 9) }),
    code: p => erl`
      n = ${p.N}
      tens = n DIV 10
      units = n MOD 10
      total = tens + units
      print(total)`,
    idea: "DIV gives the whole-number part of a division, so n DIV 10 is the tens digit. MOD gives the remainder, so n MOD 10 is the units digit.",
  },
  {
    id: "clock", level: 1, title: "Seconds to minutes", cols: ["seconds", "minutes"],
    params: () => ({ S: randInt(2, 9) * 60 + randInt(10, 59) }),
    code: p => erl`
      seconds = ${p.S}
      minutes = seconds DIV 60
      seconds = seconds MOD 60
      print(str(minutes) + ":" + str(seconds))`,
    idea: "seconds DIV 60 counts the whole minutes and seconds MOD 60 is what's left over. Line 3 overwrites seconds, so seconds gets a second row. str() turns the numbers into strings so + can join them.",
  },
  {
    id: "precedence", level: 1, title: "Order of operations", cols: ["a", "b", "c", "d"],
    params: () => ({ A: randInt(2, 9), B: randInt(2, 9) }),
    code: p => erl`
      a = ${p.A}
      b = ${p.B}
      c = a + b * 2
      d = (a + b) * 2
      print(d - c)`,
    idea: "Multiplication is done before addition, so a + b * 2 works out b * 2 first. Brackets are worked out before anything else, so (a + b) * 2 adds first, then multiplies.",
  },
  {
    id: "powers", level: 1, title: "Powers and remainders", cols: ["x", "y", "z"],
    params: () => ({ X: randInt(3, 8) }),
    code: p => erl`
      x = ${p.X}
      y = x ^ 2
      z = y - x * 3
      x = z MOD 7
      print(x + y)`,
    idea: "^ means 'to the power of', and * is done before -. Line 4 gives x a new value, so line 5 uses the new x, not the one it started with.",
  },
  {
    id: "halves", level: 1, title: "Two kinds of division", cols: ["a", "b", "total", "mean", "half"],
    params: () => ({ A: randInt(3, 20), B: randInt(3, 20) }),
    code: p => erl`
      a = ${p.A}
      b = ${p.B}
      total = a + b
      mean = total / 2
      half = total DIV 2
      print(mean - half)`,
    idea: "/ is ordinary division, so it keeps the .5 when total is odd. DIV is whole-number division and drops the remainder, so mean - half is 0.5 for an odd total and 0 for an even one.",
  },

  // --- 2 Selection ---------------------------------------------------------------
  {
    id: "grade", level: 2, title: "Grade boundaries", cols: ["mark", "grade"],
    params: () => ({ M: Math.random() < 0.45 ? pick([29, 30, 49, 50, 69, 70]) : randInt(12, 96) }),
    code: p => erl`
      mark = ${p.M}
      if mark >= 70 then
          grade = "A"
      elseif mark >= 50 then
          grade = "B"
      elseif mark >= 30 then
          grade = "C"
      else
          grade = "U"
      endif
      print("Grade " + grade)`,
    idea: "The conditions are checked from the top, and only the first one that is true runs its branch. >= includes the boundary, so a mark of exactly 50 gets a B.",
  },
  {
    id: "bigger", level: 2, title: "Bigger and smaller", cols: ["a", "b", "big", "small"],
    params: () => { const [A, B] = sample(range(1, 40), 2); return { A, B }; },
    inputs: p => [p.A, p.B],
    code: () => erl`
      a = int(input("Enter a number"))
      b = int(input("Enter another number"))
      if a > b then
          big = a
          small = b
      else
          big = b
          small = a
      endif
      print(big - small)`,
    idea: "input() returns a string, so int() converts it to a whole number. Exactly one branch runs: when a > b is false, the else branch runs instead.",
  },
  {
    id: "ticket", level: 2, title: "Ticket price", cols: ["age", "day", "price"],
    params: () => ({ A: pick([8, 12, 15, 16, 30, 45, 64, 65, 72]), D: pick(["Mon", "Tue", "Tue", "Sat"]) }),
    code: p => erl`
      age = ${p.A}
      day = "${p.D}"
      price = 8
      if age < 16 OR age >= 65 then
          price = price - 3
      endif
      if day == "Tue" then
          price = price DIV 2
      endif
      print(price)`,
    idea: "These are two separate if statements, so both conditions are checked. OR is true when at least one side is true. DIV 2 halves the price and drops any remainder.",
  },
  {
    id: "weather", level: 2, title: "Weekend plans", cols: ["temp", "weather", "plan"],
    params: () => ({ T: pick([12, 17, 20, 21, 24, 28]), W: pick(["sun", "rain", "cloud"]) }),
    code: p => erl`
      temp = ${p.T}
      weather = "${p.W}"
      if temp > 20 AND weather == "sun" then
          plan = "beach"
      elseif temp > 20 OR weather == "sun" then
          plan = "park"
      else
          plan = "cinema"
      endif
      print(plan)`,
    idea: p => `AND is only true when both sides are true; OR is true when at least one side is. The elseif is only checked when the first condition is false.${p.T === 20 ? " Note that 20 > 20 is false." : ""}`,
  },
  {
    id: "oddeven", level: 2, title: "Odd or even", cols: ["n", "kind"],
    params: () => ({ N: randInt(5, 40) }),
    code: p => erl`
      n = ${p.N}
      if n MOD 2 == 0 then
          n = n DIV 2
          kind = "even"
      else
          n = n * 3 + 1
          kind = "odd"
      endif
      print(kind + " " + str(n))`,
    idea: "n MOD 2 is the remainder after dividing by 2: 0 for an even number and 1 for an odd one. The output uses the new value of n.",
  },

  // --- 3 For loops ---------------------------------------------------------------
  {
    id: "sum", level: 3, title: "Running total", cols: ["i", "total"],
    params: () => ({ N: randInt(4, 5) }),
    code: p => erl`
      total = 0
      for i = 1 to ${p.N}
          total = total + i
      next i
      print(total)`,
    idea: p => `The loop runs once for each value of i from 1 to ${p.N}, including ${p.N}. total keeps its value between passes, so it builds up a running total.`,
  },
  {
    id: "times", level: 3, title: "Times table", cols: ["n", "i"],
    params: () => ({ N: randInt(3, 9) }),
    code: p => erl`
      n = ${p.N}
      for i = 1 to 4
          print(i * n)
      next i`,
    idea: "The loop body runs 4 times. i gets its next value at the start of each pass, then the print line uses it.",
  },
  {
    id: "step", level: 3, title: "Counting in steps", cols: ["x", "total"],
    params: () => { const K = randInt(2, 3), S = randInt(1, 3); return { K, S, E: S + K * randInt(2, 3) + randInt(0, K - 1) }; },
    code: p => erl`
      total = 0
      for x = ${p.S} to ${p.E} step ${p.K}
          total = total + x
      next x
      print(total)`,
    idea: p => `step ${p.K} makes x go up by ${p.K} each pass. The loop stops when the next value would be more than ${p.E}, so the last value of x is ${p.S + p.K * Math.floor((p.E - p.S) / p.K)}.`,
  },
  {
    id: "factorial", level: 3, title: "Factorial", cols: ["n", "i", "f"],
    params: () => ({ N: randInt(4, 5) }),
    code: p => erl`
      n = ${p.N}
      f = 1
      for i = 2 to n
          f = f * i
      next i
      print(f)`,
    idea: "f starts at 1, not 0, because it is multiplied (anything times 0 is 0). The loop starts at 2, so it runs n - 1 times and f ends up as 1 × 2 × … × n.",
  },
  {
    id: "countdown", level: 3, title: "Counting down", cols: ["i", "total"],
    params: () => ({ N: randInt(5, 9) }),
    code: p => erl`
      total = 0
      for i = ${p.N} to 1 step -2
          total = total + i
      next i
      print(total)`,
    idea: p => `A negative step makes the loop count down: i goes ${p.N}, ${p.N - 2}, ${p.N - 4} and so on. The loop stops when the next value would be less than 1.`,
  },

  // --- 4 While and do…until ------------------------------------------------------
  {
    id: "halve", level: 4, title: "Keep halving", cols: ["n", "count"],
    params: () => ({ N: randInt(10, 40) }),
    code: p => erl`
      n = ${p.N}
      count = 0
      while n > 1
          n = n DIV 2
          count = count + 1
      endwhile
      print(count)`,
    idea: "A while loop checks its condition before every pass, so it stops as soon as n > 1 is false. count records how many times n was halved.",
  },
  {
    id: "digitsum", level: 4, title: "Add up the digits", cols: ["n", "total"],
    params: () => ({ N: randInt(102, 989) }),
    code: p => erl`
      n = ${p.N}
      total = 0
      while n > 0
          total = total + (n MOD 10)
          n = n DIV 10
      endwhile
      print(total)`,
    idea: "n MOD 10 is the last digit of n, and n DIV 10 removes that digit. The loop repeats until there are no digits left (n is 0), so total ends up as the sum of the digits.",
  },
  {
    id: "collatz", level: 4, title: "Collatz sequence", cols: ["n", "steps"],
    params: () => ({ N: pick([4, 5, 8, 10, 16, 32]) }),
    code: p => erl`
      n = ${p.N}
      steps = 0
      while n != 1
          if n MOD 2 == 0 then
              n = n DIV 2
          else
              n = n * 3 + 1
          endif
          steps = steps + 1
      endwhile
      print(steps)`,
    idea: "Each pass halves n if it's even, or works out n * 3 + 1 if it's odd. != means 'not equal to', so the loop keeps going until n is exactly 1.",
  },
  {
    id: "guess", level: 4, title: "Guess the number", cols: ["secret", "guess", "tries"],
    params: () => { const S = randInt(1, 20); return { S, wrong: sample(range(1, 20).filter(x => x !== S), randInt(1, 3)) }; },
    inputs: p => [...p.wrong, p.S],
    code: p => erl`
      secret = ${p.S}
      tries = 0
      do
          guess = int(input("Guess the number"))
          tries = tries + 1
      until guess == secret
      print("Got it in " + str(tries))`,
    idea: "A do…until loop checks its condition at the end, so the body always runs at least once. It repeats until the guess matches secret.",
  },
  {
    id: "dountil", level: 4, title: "Total up to a target", cols: ["count", "total"],
    params: () => ({ L: randInt(7, 15) }),
    code: p => erl`
      total = 0
      count = 0
      do
          count = count + 1
          total = total + count
      until total >= ${p.L}
      print(count)`,
    idea: p => `The condition is checked at the end of each pass. The loop stops after the first pass where total >= ${p.L} is true; >= means 'greater than or equal to'.`,
  },
  {
    id: "validate", level: 4, title: "Input validation", cols: ["age"],
    params: () => ({ bad: sample([-5, -1, 130, 150, 200, -20, 121], randInt(1, 2)), good: randInt(5, 90) }),
    inputs: p => [...p.bad, p.good],
    code: () => erl`
      age = int(input("Enter your age"))
      while age < 0 OR age > 120
          print("Invalid")
          age = int(input("Enter your age"))
      endwhile
      print("Thank you")`,
    idea: "This is input validation. age < 0 OR age > 120 is true when the age is too low or too high, so the loop keeps asking until an age from 0 to 120 is entered. If the first age had been valid, the loop body would never run.",
  },

  // --- 5 String handling ---------------------------------------------------------
  {
    id: "slicing", level: 5, title: "Left and right", cols: ["size", "start", "finish", "code"],
    params: () => ({ W: pick(["computer", "keyboard", "network", "monitor", "program", "printer", "storage", "website", "malware", "browser", "desktop", "scanner"]) }),
    code: p => erl`
      word = "${p.W}"
      size = word.length
      start = word.left(3)
      finish = word.right(2)
      code = start.upper + finish
      print(code)`,
    idea: ".length counts the characters. .left(3) takes the first 3 characters and .right(2) the last 2. .upper converts to capital letters, and + joins (concatenates) the two strings.",
  },
  {
    id: "substring", level: 5, title: "Pieces of a string", cols: ["first", "middle", "last"],
    params: () => ({ W: pick(["Python", "binary", "Router", "laptop", "packet", "Server", "memory", "cursor", "Switch", "denary", "hacker", "Coding"]) }),
    code: p => erl`
      word = "${p.W}"
      first = word.substring(0, 1)
      middle = word.substring(2, 3)
      last = word.substring(word.length - 1, 1)
      print(first + middle + last)`,
    idea: "substring(start, length) takes length characters, beginning at position start. Positions count from 0, so substring(2, 3) begins at the third character, and word.length - 1 is the position of the last character.",
  },
  {
    id: "countletter", level: 5, title: "Count a letter", cols: ["i", "letter", "count"],
    params: () => { const [W, L] = pick([["level", "e"], ["array", "r"], ["error", "r"], ["queue", "e"], ["radar", "a"], ["loops", "o"], ["tree", "e"], ["data", "a"], ["boot", "o"], ["disk", "e"], ["kilo", "o"], ["bytes", "t"]]); return { W, L }; },
    code: p => erl`
      word = "${p.W}"
      count = 0
      for i = 0 to word.length - 1
          letter = word.substring(i, 1)
          if letter == "${p.L}" then
              count = count + 1
          endif
      next i
      print(count)`,
    idea: p => `The loop visits every position from 0 to word.length - 1 (that's ${p.W.length - 1}). substring(i, 1) is the single character at position i, and count only goes up when it is "${p.L}".`,
  },
  {
    id: "reverse", level: 5, title: "Reverse a word", cols: ["i", "backwards"],
    params: () => ({ W: pick(["byte", "code", "data", "loop", "bit", "disk", "file", "node", "port", "RAM", "CPU", "wifi"]) }),
    code: p => erl`
      word = "${p.W}"
      backwards = ""
      for i = word.length - 1 to 0 step -1
          backwards = backwards + word.substring(i, 1)
      next i
      print(backwards)`,
    idea: 'backwards starts as an empty string (""). The loop counts down from the last position to 0, adding one character each pass, so the word is built up in reverse.',
  },
  {
    id: "caesar", level: 5, title: "Shift a letter", cols: ["code", "shifted"],
    params: () => ({ L: String.fromCharCode(randInt(65, 84)), K: randInt(1, 5) }),
    note: 'ASC("A") is 65, and the capital letters A to Z have the codes 65 to 90, in order.',
    code: p => erl`
      letter = "${p.L}"
      code = ASC(letter)
      code = code + ${p.K}
      shifted = CHR(code)
      print(letter + shifted)`,
    idea: p => `ASC gives a character's ASCII code and CHR does the reverse. The letters are in order, so adding ${p.K} to the code moves ${p.K} letter${p.K === 1 ? "" : "s"} along the alphabet.`,
  },
  {
    id: "username", level: 5, title: "Make a username", cols: ["initials", "username"],
    params: () => { const [F, S] = pick([["Ada", "Lovelace"], ["Alan", "Turing"], ["Grace", "Hopper"], ["Katherine", "Johnson"], ["Charles", "Babbage"], ["Margaret", "Hamilton"], ["Dennis", "Ritchie"], ["Linus", "Torvalds"], ["Hedy", "Lamarr"], ["Tim", "Berners"]]); return { F, S }; },
    code: p => erl`
      first = "${p.F}"
      last = "${p.S}"
      initials = first.left(1) + last.left(1)
      username = last.lower + str(first.length)
      print(initials + " " + username)`,
    idea: "+ joins strings together. .lower converts to lower-case letters and .length counts the characters; str() turns that number into a string so it can be joined on.",
  },

  // --- 6 Arrays -------------------------------------------------------------------
  {
    id: "arraytotal", level: 6, title: "Total an array", cols: ["i", "total"],
    params: () => ({ L: Array.from({ length: 4 }, () => randInt(1, 20)) }),
    code: p => erl`
      array nums = [${p.L.join(", ")}]
      total = 0
      for i = 0 to 3
          total = total + nums[i]
      next i
      print(total)`,
    idea: "Arrays start at index 0, so a 4-item array uses indexes 0 to 3. nums[i] is the item at index i, so each pass adds the next item to total.",
  },
  {
    id: "highest", level: 6, title: "Find the highest", cols: ["i", "highest"],
    params: () => ({ L: sample(range(10, 99), 5) }),
    code: p => erl`
      array scores = [${p.L.join(", ")}]
      highest = scores[0]
      for i = 1 to 4
          if scores[i] > highest then
              highest = scores[i]
          endif
      next i
      print(highest)`,
    idea: "highest starts as the first item (index 0), so the loop can begin at index 1. highest only changes when a bigger value is found.",
  },
  {
    id: "search", level: 6, title: "Linear search", cols: ["target", "i", "pos"],
    params: () => {
      const names = sample(["Ali", "Ben", "Cara", "Dev", "Eve", "Finn", "Gina", "Hal", "Isla", "Jay"], 6);
      const L = names.slice(0, 5);
      return { L, T: Math.random() < 0.8 ? pick(L) : names[5] };
    },
    code: p => erl`
      array names = [${p.L.map(n => `"${n}"`).join(", ")}]
      target = "${p.T}"
      pos = -1
      i = 0
      while i < 5 AND pos == -1
          if names[i] == target then
              pos = i
          endif
          i = i + 1
      endwhile
      print(pos)`,
    idea: p => (p.L.includes(p.T)
      ? "A linear search checks each item in turn from index 0. When the target is found, pos stores its index, and the loop stops because pos == -1 is now false. i still goes up by 1 on that last pass."
      : "A linear search checks each item in turn from index 0. The target isn't in the array, so pos stays at -1 and the loop only stops when i reaches 5."),
  },
  {
    id: "fill", level: 6, title: "Fill an array", cols: ["i", "values[0]", "values[1]", "values[2]", "values[3]"],
    params: () => ({ K: randInt(1, 6), M: randInt(2, 3) }),
    code: p => erl`
      array values[4]
      for i = 0 to 3
          values[i] = i * ${p.M} + ${p.K}
      next i
      print(values[1] + values[3])`,
    idea: "array values[4] creates 4 empty slots with indexes 0 to 3. Each pass stores a value in the slot at index i, so a different column changes each time.",
  },
  {
    id: "bubble", level: 6, title: "One pass of a bubble sort", cols: ["i", "temp", "nums[0]", "nums[1]", "nums[2]", "nums[3]"],
    params: () => ({ L: sample(range(1, 20), 4) }),
    accept: res => res.rows.some(r => "temp" in r.changes),
    code: p => erl`
      array nums = [${p.L.join(", ")}]
      for i = 0 to 2
          if nums[i] > nums[i + 1] then
              temp = nums[i]
              nums[i] = nums[i + 1]
              nums[i + 1] = temp
          endif
      next i
      print(nums[3])`,
    idea: "This is one pass of a bubble sort: each pair of neighbours is compared and swapped if they're in the wrong order, with temp holding a value during the swap. After one pass, the largest value has moved to the end.",
  },

  // --- 7 Nested loops ---------------------------------------------------------------
  {
    id: "grid", level: 7, title: "Rows and columns", cols: ["row", "col"],
    params: () => { const [R, C] = pick([[2, 3], [3, 2]]); return { R, C, op: pick(["*", "+"]) }; },
    code: p => erl`
      for row = 1 to ${p.R}
          for col = 1 to ${p.C}
              print(row ${p.op} col)
          next col
      next row`,
    idea: p => `The inner loop runs all the way through for every pass of the outer loop, so col goes from 1 to ${p.C} again each time row changes. That makes ${p.R} × ${p.C} = ${p.R * p.C} outputs.`,
  },
  {
    id: "triangle", level: 7, title: "Build a triangle", cols: ["i", "line"],
    params: () => ({ N: pick([2, 3, 3]), ch: pick(["*", "#"]) }),
    note: "j isn't in this table, so the line that only changes j doesn't get a row.",
    code: p => erl`
      for i = 1 to ${p.N}
          line = ""
          for j = 1 to i
              line = line + "${p.ch}"
          next j
          print(line)
      next i`,
    idea: 'The inner loop\'s end value is i, so it runs once on the first pass, twice on the second, and so on. line is reset to an empty string ("") at the start of every pass of the outer loop.',
  },
  {
    id: "nestedtotal", level: 7, title: "Nested total", cols: ["i", "j", "total"],
    params: () => ({ C: randInt(2, 3) }),
    code: p => erl`
      total = 0
      for i = 1 to 2
          for j = 1 to ${p.C}
              total = total + i * j
          next j
      next i
      print(total)`,
    idea: "The inner loop starts again at j = 1 every time i changes. * is worked out before +, so each pass adds i × j to total.",
  },
  {
    id: "pairs", level: 7, title: "Count the pairs", cols: ["a", "b", "count"],
    params: () => ({ T: randInt(2, 5) }),
    code: p => erl`
      count = 0
      for a = 1 to 2
          for b = 1 to 3
              if a + b == ${p.T} then
                  count = count + 1
              endif
          next b
      next a
      print(count)`,
    idea: "Every combination of a and b is tested: the inner loop runs fully for each value of a, so the if is checked 2 × 3 = 6 times. count only goes up when the condition is true.",
  },
];

// Makes one playable table from a program: fresh values, then the trace from running it.
function generate(prog) {
  let lastError = null;
  for (let attempt = 0; attempt < 40; attempt++) {
    const p = prog.params ? prog.params() : {};
    const code = prog.code(p);
    const inputs = prog.inputs ? prog.inputs(p) : [];
    const cols = [...prog.cols, "Output"];
    try {
      const res = run(code, { cols, inputs });
      if (res.rows.length < 2 || res.rows.length > MAX_ROWS) continue;
      if (prog.accept && !prog.accept(res, p)) continue;
      return {
        prog, p, code, inputs, cols, ...res,
        idea: typeof prog.idea === "function" ? prog.idea(p, res) : prog.idea,
        note: prog.note || "",
      };
    } catch (e) { lastError = e; }
  }
  throw lastError || new ErlError(`Couldn't make a table for ${prog.id}`);
}

// ---------------------------------------------------------------------------
// Marking
// ---------------------------------------------------------------------------
// Tidies what the player typed: trims, squashes spaces, and drops quotes round a string.
function norm(text) {
  let s = String(text).trim().replace(/\s+/g, " ");
  const m = /^(["'“‘])(.*)(["'”’])$/.exec(s);
  if (m && s.length >= 2) s = m[2];
  return s;
}
function matches(text, expected) {
  const s = norm(text);
  if (isNum(expected)) return s !== "" && Number.isFinite(Number(s)) && Math.abs(Number(s) - expected) < 1e-9;
  return s === String(expected);
}
const changed = (row, col) => Object.prototype.hasOwnProperty.call(row.changes, col);
// A changed cell must hold the new value. Any other cell may be blank, or repeat the current value.
function cellOk(text, row, col) {
  if (changed(row, col)) return matches(text, row.changes[col]);
  if (norm(text) === "") return true;
  const carry = col === "Output" ? undefined : row.state[col];
  return carry !== undefined && matches(text, carry);
}

// ---------------------------------------------------------------------------
// Explanations: hints before checking, and the line-by-line walkthrough after
// ---------------------------------------------------------------------------
const tc = s => `<code class="tc">${escapeHtml(s)}</code>`;
const NOTES = {
  MOD: "MOD gives the remainder after whole-number division (17 MOD 5 is 2).",
  DIV: "DIV gives the whole-number part of a division (17 DIV 5 is 3).",
  "/": "/ is ordinary division, so the answer can have a decimal part.",
  "^": "^ means 'to the power of' (2 ^ 3 is 8).",
  precedence: "*, /, MOD and DIV are worked out before + and -, unless there are brackets.",
  join: "+ between two strings joins them together (concatenation).",
  length: ".length counts the characters in a string.",
  upper: ".upper converts a string to capital letters.",
  lower: ".lower converts a string to lower-case letters.",
  substring: ".substring(start, n) takes n characters, beginning at position start. The first character is at position 0.",
  left: ".left(n) takes the first n characters.",
  right: ".right(n) takes the last n characters.",
  str: "str() converts a number into a string.",
  int: "int() converts a string into a whole number.",
  input: "input() reads the next value the user enters, from the list above the code.",
  ASC: "ASC() gives the ASCII code of a character.",
  CHR: "CHR() gives the character with that ASCII code.",
  index: "name[i] is the item at index i. Indexes start at 0.",
};
function featureNotes(tree, value) {
  const found = new Set();
  let addSub = false, mulDiv = false;
  (function walk(n) {
    if (!n || typeof n !== "object") return;
    if (n.k === "bin") {
      if (["MOD", "DIV", "/", "^"].includes(n.op)) found.add(n.op);
      if (n.op === "+" || n.op === "-") addSub = true;
      if (["*", "/", "MOD", "DIV"].includes(n.op)) mulDiv = true;
    }
    if (n.k === "prop" || n.k === "method" || n.k === "call") found.add(n.name);
    if (n.k === "index") found.add("index");
    for (const key of ["l", "r", "e", "i"]) walk(n[key]);
    (n.args || []).forEach(walk);
    (n.items || []).forEach(walk);
  })(tree);
  if (addSub && mulDiv) found.add("precedence");
  if (typeof value === "string" && addSub) found.add("join");
  return [...found].map(k => NOTES[k]).filter(Boolean);
}

function hintFor(t, r) {
  const row = t.rows[r], how = row.how, s = how.stmt;
  const code = t.lines[row.line - 1].trim();
  let what = "", notes = [];
  if (how.kind === "assign") {
    what = s.index
      ? `It stores a value in the array ${tc(s.name)}. Work out the index first: that tells you which column changes.`
      : `It works out the right-hand side using the current values, then stores the answer in ${tc(s.name)}.`;
    notes = featureNotes(s.e, how.value);
  } else if (how.kind === "for") {
    what = `It's the loop header: ${tc(s.v)} takes its next value, counting from ${tc(s.fromText)} to ${tc(s.toText)}${s.stepText ? ` in steps of ${tc(s.stepText)}` : ""}.`;
  } else if (how.kind === "array") {
    what = "It sets up the array: write each starting value in its column.";
  } else if (how.kind === "print") {
    what = "It outputs a value: write it in the Output column.";
    notes = featureNotes(s.e, how.value);
  }
  return `<b>Row ${r + 1} comes from line ${row.line}:</b> ${tc(code)}. ${what}${notes.length ? ` ${notes.join(" ")}` : ""}`;
}

function rowStory(t, row) {
  const how = row.how, s = how.stmt;
  if (how.kind === "assign") {
    const usesInput = /\binput\(/.test(s.text);
    const calc = how.shown !== literal(how.value) ? `${escapeHtml(how.shown)} = ${escapeHtml(literal(how.value))}, so ` : "";
    return `${usesInput ? "The user enters the next input. " : ""}${calc}<b>${escapeHtml(how.target)}</b> becomes <b>${escapeHtml(show(how.value))}</b>.`;
  }
  if (how.kind === "for") {
    return how.first
      ? `The loop starts: <b>${escapeHtml(s.v)}</b> is set to <b>${how.value}</b>.`
      : `Next pass: <b>${escapeHtml(s.v)}</b> goes ${how.step > 0 ? "up" : "down"} to <b>${how.value}</b>.`;
  }
  if (how.kind === "array") {
    const items = Object.entries(row.changes).map(([c, v]) => `${escapeHtml(c)} = ${escapeHtml(show(v))}`);
    return `The array is set up: ${items.join(", ")}.`;
  }
  const calc = how.shown !== literal(how.value) ? `${escapeHtml(how.shown)} = ${escapeHtml(literal(how.value))}, so it ` : "It ";
  return `${calc}outputs <b>${escapeHtml(show(how.value))}</b>.`;
}

function eventStory(e) {
  const tf = v => (v ? "true" : "false");
  const test = () => `${tc(e.text)}: ${escapeHtml(e.shown)} is ${tf(e.value)}`;
  switch (e.kind) {
    case "if": return `Line ${e.line} checks ${test()}, so ${e.value ? "its branch runs" : "that branch is skipped"}.`;
    case "else": return `Line ${e.line}: no condition was true, so the else branch runs.`;
    case "while": return `Line ${e.line} checks ${test()}, so ${e.value ? "the loop body runs" : "the loop ends"}.`;
    case "until": return `Line ${e.line} checks ${test()}, so ${e.value ? "the loop stops" : `it goes back to line ${e.top + 1}`}.`;
    case "forEnd": return e.passes
      ? `Line ${e.line}: the next value of ${tc(e.v)} would be ${e.next}, which is ${e.step > 0 ? "more" : "less"} than ${e.to}, so the loop ends.`
      : `Line ${e.line}: the start value is already past ${e.to}, so the loop doesn't run.`;
  }
  return "";
}

function walkthroughHTML(t) {
  const items = [];
  let pending = [];
  for (const e of t.events) {
    if (e.kind !== "row") { pending.push(e); continue; }
    const row = e.row;
    items.push(`<li class="walk__step" data-row="${e.index}" data-line="${row.line}">
      ${pending.length ? `<ul class="walk__checks">${pending.map(x => `<li>${eventStory(x)}</li>`).join("")}</ul>` : ""}
      <div class="walk__head"><span class="walk__row">Row ${e.index + 1}</span><span class="walk__line">Line ${row.line}</span>${tc(t.lines[row.line - 1].trim())}</div>
      <div class="walk__calc">${rowStory(t, row)}</div>
    </li>`);
    pending = [];
  }
  if (pending.length) items.push(`<li class="walk__step walk__step--end"><ul class="walk__checks">${pending.map(x => `<li>${eventStory(x)}</li>`).join("")}</ul><div class="walk__calc">The program ends.</div></li>`);
  return items.join("");
}

// ---------------------------------------------------------------------------
// Drawing code and tables
// ---------------------------------------------------------------------------
function highlight(line) {
  return line.replace(/("[^"]*")|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)|([^"\w]+)/g, (m, s, n, w, other) => {
    if (s) return `<span class="tk-s">${escapeHtml(s)}</span>`;
    if (n) return `<span class="tk-n">${n}</span>`;
    if (w) return ERL_KEYWORDS.has(w) ? `<span class="tk-k">${w}</span>` : ERL_BUILTINS.has(w) ? `<span class="tk-b">${w}</span>` : w;
    return escapeHtml(other);
  });
}
function codeHTML(lines) {
  const width = String(lines.length).length;
  return `<span class="tc-lines">${lines.map((l, i) => `<span class="tc-line" data-line="${i + 1}"><span class="tc-ln" aria-hidden="true">${String(i + 1).padStart(width)}</span>${highlight(l) || " "}</span>`).join("")}</span>`;
}
const colHead = c => (c === "Output" ? "Output" : `<code>${escapeHtml(c)}</code>`);

// A filled-in table, for the worked example on the start screen.
function filledTableHTML(t) {
  return `<table class="tt-grid tt-grid--mini"><thead><tr><th scope="col" class="tt-n">Line</th>${t.cols.map(c => `<th scope="col"${c === "Output" ? ' class="tt-out"' : ""}>${colHead(c)}</th>`).join("")}</tr></thead>
    <tbody>${t.rows.map(row => `<tr><th scope="row" class="tt-n">${row.line}</th>${t.cols.map(c => `<td>${changed(row, c) ? `<span class="tt-val">${escapeHtml(show(row.changes[c]))}</span>` : ""}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
}

// ---------------------------------------------------------------------------
// The game
// ---------------------------------------------------------------------------
const LEVEL_KEY = "csgame-trace-level";
const RECENT_KEY = "csgame-trace-recent";
const store = {
  get(key, fallback) { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode: not remembered */ } },
};
let recent = store.get(RECENT_KEY, []);
if (!Array.isArray(recent)) recent = [];

let runState = null;   // the current run of tables
let t = null;          // the current table
let streak = 0;        // perfect tables in a row (for the badge)
let lastRow = 0;       // the row the player was last in, for hints
const finePointer = matchMedia("(pointer: fine)").matches;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

$("best").textContent = fmtNum(getBest("trace"));

// Start screen: the levels and the worked example.
const savedLevel = store.get(LEVEL_KEY, "climb");
const chosenLevel = LEVELS.some(l => l.id === savedLevel) ? savedLevel : "climb";
$("levels").innerHTML = LEVELS.map(l => {
  const count = l.id === "climb" ? PROGRAMS.length : PROGRAMS.filter(p => String(p.level) === l.id).length;
  return `<label class="level">
    <input type="radio" name="level" value="${l.id}"${l.id === chosenLevel ? " checked" : ""}>
    <span class="icon-tile icon-tile--sm${l.id === "climb" ? "" : " icon-tile--num"} level__tile" data-topic="p2" aria-hidden="true">${l.id === "climb" ? icon("bars", 15) : l.id}</span>
    <span class="level__text"><span class="level__name">${escapeHtml(l.name)}</span><span class="level__desc">${escapeHtml(l.desc)}</span></span>
    <span class="level__count">${count} programs</span>
    <span class="level__radio" aria-hidden="true"></span>
  </label>`;
}).join("");
$("levels").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); startRun(); } });
$("levels").addEventListener("change", () => store.set(LEVEL_KEY, selectedLevel()));
const selectedLevel = () => document.querySelector('input[name="level"]:checked')?.value || "climb";

(function drawExample() {
  const code = "x = 3\ny = x * 2\nx = x + y\nprint(x)";
  const ex = { cols: ["x", "y", "Output"], ...run(code, { cols: ["x", "y", "Output"] }) };
  $("example").innerHTML = `<pre class="code trace-pre trace-pre--mini" aria-label="Example program">${codeHTML(ex.lines)}</pre>
    <div class="tt-scroll tt-scroll--mini">${filledTableHTML(ex)}</div>`;
})();

function pickPrograms(level) {
  const groups = level === "climb" ? [[1, 2], [3, 4], [5, 6, 7]] : Array(TABLES_PER_RUN).fill([Number(level)]);
  const chosen = [];
  for (const levels of groups) {
    const pool = PROGRAMS.filter(p => levels.includes(p.level) && !chosen.includes(p));
    // Prefer the programs played longest ago (or never).
    const age = p => (recent.includes(p.id) ? recent.indexOf(p.id) : 1e9);
    const ranked = pool.slice().sort((a, b) => age(b) - age(a));
    const top = ranked.slice(0, Math.max(2, Math.ceil(ranked.length / 2)));
    chosen.push(pick(top));
  }
  return chosen;
}
function remember(id) {
  recent = [id, ...recent.filter(x => x !== id)].slice(0, 30);
  store.set(RECENT_KEY, recent);
}

function setShown(id, on) { $(id).classList.toggle("hidden", !on); }
function showSetup() {
  runState = null; t = null;
  setShown("setup", true); setShown("play", false); setShown("results", false); setShown("bar", false);
  $("table-num").textContent = "–";
  $("score").textContent = "0";
  $("start").focus({ preventScroll: true });
}

function startRun() {
  const level = selectedLevel();
  store.set(LEVEL_KEY, level);
  runState = { level, programs: pickPrograms(level), index: -1, score: 0, perfects: 0, right1: 0, cells: 0, recap: [], finished: false };
  Arcade.combo = 0;
  $("level-name").textContent = LEVELS.find(l => l.id === level).name;
  setShown("setup", false); setShown("results", false); setShown("play", true); setShown("bar", true);
  nextTable();
}

function nextTable() {
  if (!runState) return;
  if (runState.finished) { showResults(); return; }
  runState.index++;
  const prog = runState.programs[runState.index];
  remember(prog.id);
  t = { ...generate(prog), state: "fill", hinted: new Set(), revealed: false, cells: [], points: 0, firstWrong: 0 };
  lastRow = 0;
  drawTable();
  updateHud();
  const top = document.querySelector(".page-head");
  if (runState.index > 0) (top || $("hud")).scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  if (finePointer) t.cells[0]?.[0]?.input.focus({ preventScroll: true });
}

function drawTable() {
  $("prog-level").textContent = `${LEVEL_SHORT[t.prog.level]}`;
  $("prog-title").textContent = t.prog.title;
  const given = [];
  if (t.inputs.length) given.push(`<div class="trace-given__row"><span class="trace-given__label">Inputs, in order</span><span class="chip-row">${t.inputs.map(v => `<span class="trace-chip">${escapeHtml(v)}</span>`).join("")}</span></div>`);
  if (t.note) given.push(`<div class="trace-given__row trace-given__note">${icon("info", 15)}<span>${escapeHtml(t.note)}</span></div>`);
  $("prog-given").innerHTML = given.join("");
  $("prog-given").classList.toggle("hidden", !given.length);
  $("code").innerHTML = codeHTML(t.lines);
  $("code").setAttribute("aria-label", `Program: ${t.prog.title}, ${t.lines.length} lines`);
  $("row-count").textContent = `${t.rows.length} rows`;

  const head = `<tr><th scope="col" class="tt-n"><span aria-hidden="true">#</span><span class="sr-only">Row</span></th>${t.cols.map(c => `<th scope="col"${c === "Output" ? ' class="tt-out"' : ""}>${colHead(c)}</th>`).join("")}</tr>`;
  const body = t.rows.map((row, r) => `<tr data-row="${r}"><th scope="row" class="tt-n"><span class="tt-num">${r + 1}</span></th>${t.cols.map((c, ci) => `<td><input class="tt-input" type="text" data-r="${r}" data-c="${ci}" aria-label="Row ${r + 1}, ${c}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="${r === t.rows.length - 1 && ci === t.cols.length - 1 ? "done" : "next"}"></td>`).join("")}</tr>`).join("");
  $("table-wrap").innerHTML = `<table class="tt-grid" aria-describedby="trace-rule"><thead>${head}</thead><tbody>${body}</tbody></table>`;
  t.cells = t.rows.map((row, r) => t.cols.map((col, ci) => {
    const input = $("table-wrap").querySelector(`input[data-r="${r}"][data-c="${ci}"]`);
    return { r, ci, col, row, input, td: input.parentElement, status: "open", typed: "" };
  }));

  hideFeedback($("feedback"));
  hideFeedback($("hint-box"));
  $("walk").innerHTML = "";
  setShown("walk-wrap", false);
  $("walk-wrap").open = false;
  setShown("next-wrap", false);
  setShown("actions", true);
  $("check").disabled = false;
  $("hint").disabled = false;
  $("reveal").disabled = false;
  $("attempt").textContent = "First check";
}

const allCells = () => t.cells.flat();
const editable = () => allCells().filter(c => c.status === "open" || c.status === "wrong");

function check() {
  if (!t || t.state === "done") return;
  const cells = editable();
  if (t.state === "fill" && !cells.some(c => c.input.value.trim())) {
    showFeedback($("feedback"), "warn", "Fill in the table first. Start with row 1: which line runs first, and what does it change?");
    t.cells[0][0].input.focus();
    return;
  }
  let wrong = 0;
  for (const c of cells) {
    c.typed = c.input.value;
    if (cellOk(c.typed, c.row, c.col)) c.status = t.state === "fill" ? "right1" : "right2";
    else { c.status = "wrong"; wrong++; }
  }
  if (t.state === "fill") {
    t.firstWrong = wrong;
    if (!wrong) { finishTable(); return; }
    t.state = "retry";
    paintRetry();
    Arcade.miss($("work"));
    const scored = allCells().filter(c => changed(c.row, c.col));
    const right = scored.filter(c => c.status === "right1").length;
    const extra = allCells().filter(c => c.status === "wrong" && !changed(c.row, c.col)).length;
    showFeedback($("feedback"), false, `<b>${right} of ${scored.length} values right.</b> Fix the red cells and check again, or show the answer.${extra ? ` ${extra === 1 ? "One red cell should" : `${extra} red cells should`} be blank: nothing changes there on that row.` : ""}`);
    $("attempt").textContent = "Second check";
    editable()[0]?.input.focus();
  } else {
    finishTable();
  }
}

// After a first check with mistakes: lock the right cells, mark the wrong ones.
function paintRetry() {
  for (const c of allCells()) {
    c.td.classList.remove("tt-right", "tt-wrong", "tt-edited");
    if (c.status === "wrong") { c.td.classList.add("tt-wrong"); c.input.setAttribute("aria-invalid", "true"); }
    else {
      c.input.readOnly = true;
      c.input.tabIndex = -1;
      if (c.input.value.trim()) c.td.classList.add("tt-right");
    }
  }
}

function revealAnswer() {
  if (!t || t.state === "done") return;
  t.revealed = true;
  // Anything already right keeps its points, as if checked; the rest is filled in.
  for (const c of editable()) {
    c.typed = c.input.value;
    c.status = !cellOk(c.typed, c.row, c.col) ? "wrong" : t.state === "fill" ? "right1" : "right2";
  }
  finishTable();
}

function finishTable() {
  const wasPerfect = t.state === "fill" && !t.revealed && t.firstWrong === 0;
  t.state = "done";
  const scored = allCells().filter(c => changed(c.row, c.col));
  const right1 = scored.filter(c => c.status === "right1").length;
  const right2 = scored.filter(c => c.status === "right2").length;
  const revealed = allCells().filter(c => c.status === "wrong").length;
  const hintCost = t.hinted.size * HINT_COST;
  const base = right1 * POINTS_FIRST + right2 * POINTS_SECOND;
  t.points = Math.max(0, base - hintCost) + (wasPerfect ? PERFECT_BONUS : 0);

  runState.score += t.points;
  runState.right1 += right1;
  runState.cells += scored.length;
  if (wasPerfect) { runState.perfects++; streak++; } else streak = 0;
  if (streak >= 3) Arcade.unlock("trace-ace");
  Arcade.stat("traceTables");
  runState.recap.push({ title: t.prog.title, level: t.prog.level, points: t.points, perfect: wasPerfect });

  paintDone();
  updateHud();

  const hintText = hintCost ? ` Hints cost ${hintCost}.` : "";
  let html;
  if (wasPerfect) {
    html = `<b>Perfect table: +${t.points}.</b> Every value right first time, including the ${PERFECT_BONUS}-point bonus.${hintText}`;
    Arcade.hit(6, $("check"));
  } else if (t.revealed) {
    html = `<b>Here's the completed table: +${t.points}.</b> You keep the points for values you'd already got right.${hintText}`;
    Sfx.play("click");
  } else if (!revealed) {
    html = `<b>All fixed: +${t.points}.</b> ${right1} right first time and ${right2} put right on the second check.${hintText}`;
    Sfx.play("correct");
  } else {
    html = `<b>${revealed} still wrong: +${t.points}.</b> The right values are now shown in the red cells, with your answer crossed out.${hintText}`;
    Sfx.play("wrong");
  }
  showFeedback($("feedback"), wasPerfect || (!t.revealed && !revealed) ? "good" : t.revealed ? "info" : "bad",
    `${html}<span class="trace-idea"><b>Key idea:</b> ${escapeHtml(t.idea)}</span>`);
  hideFeedback($("hint-box"));

  $("walk").innerHTML = walkthroughHTML(t);
  setShown("walk-wrap", true);
  setShown("actions", false);

  const last = runState.index === runState.programs.length - 1;
  if (last) endRun();
  $("next").innerHTML = last ? `See results ${icon("arrow", 16)}` : `Next table ${icon("arrow", 16)}`;
  setShown("next-wrap", true);
  $("next").focus({ preventScroll: true });
  $("next-wrap").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
}

// The final table: every cell becomes plain text, with the right value where it was missed.
function paintDone() {
  for (const c of allCells()) {
    const expectedChange = changed(c.row, c.col);
    const typed = norm(c.typed || c.input.value);
    const ok = c.status === "right1" || c.status === "right2";
    c.td.className = "";
    let html = "";
    if (ok) {
      if (typed) { html = `<span class="tt-val">${escapeHtml(typed)}</span>`; c.td.classList.add(expectedChange ? "tt-right" : "tt-carry"); }
      else if (expectedChange) { html = `<span class="tt-val">${escapeHtml(show(c.row.changes[c.col]))}</span>`; c.td.classList.add("tt-right"); }
    } else if (expectedChange) {
      html = `<span class="tt-val">${escapeHtml(show(c.row.changes[c.col]))}</span>${typed ? `<s class="tt-was"><span class="sr-only">You wrote </span>${escapeHtml(typed)}</s>` : `<span class="sr-only"> (left blank)</span>`}`;
      c.td.classList.add("tt-revealed");
    } else {
      html = `<s class="tt-was"><span class="sr-only">You wrote </span>${escapeHtml(typed)}</s><span class="sr-only"> (should be blank)</span>`;
      c.td.classList.add("tt-revealed", "tt-revealed--blank");
    }
    c.td.innerHTML = html;
  }
  // Each row now says which line it came from.
  $("table-wrap").querySelectorAll("tbody tr").forEach((tr, r) => {
    tr.dataset.line = t.rows[r].line;
    tr.querySelector(".tt-n").innerHTML = `<span class="tt-num">${r + 1}</span><span class="tt-line">line ${t.rows[r].line}</span>`;
  });
  $("table-wrap").classList.add("is-done");
}

function endRun() {
  runState.finished = true;
  const { record } = Arcade.finish("trace", runState.score, { xp: 10 + runState.perfects * 5 });
  runState.record = record;
  $("best").textContent = fmtNum(getBest("trace"));
}

function showResults() {
  const r = runState;
  setShown("play", false);
  const pct = r.cells ? Math.round((r.right1 / r.cells) * 100) : 0;
  const el = renderResults($("results"), {
    title: r.perfects === TABLES_PER_RUN ? "Flawless run" : "Run complete",
    summary: `You traced <b>${TABLES_PER_RUN} tables</b> and got <b>${r.right1} of ${r.cells}</b> values right first time.`,
    stats: [["Score", fmtNum(r.score), r.record ? "New best" : ""], ["First-time accuracy", `${pct}%`], ["Perfect tables", `${r.perfects} of ${TABLES_PER_RUN}`]],
    actions: [
      { label: "Play again", primary: true, icon: "reset", onClick: startRun },
      { label: "Change level", icon: "list", onClick: showSetup },
      { label: "All games", href: "/#games" },
    ],
  });
  el.insertAdjacentHTML("beforeend", `<ol class="trace-recap" aria-label="Tables in this run">${r.recap.map((x, i) => `
    <li class="trace-recap__item"><span class="trace-recap__n">${i + 1}</span><span class="trace-recap__text"><span class="trace-recap__title">${escapeHtml(x.title)}</span><span class="trace-recap__level">${escapeHtml(LEVEL_SHORT[x.level])}${x.perfect ? " · Perfect" : ""}</span></span><span class="trace-recap__pts">+${fmtNum(x.points)}</span></li>`).join("")}</ol>`);
  setShown("bar", false);
  $("results").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
}

function hint() {
  if (!t || t.state === "done") return;
  let r = lastRow;
  if (t.state === "retry" && !t.cells[r].some(c => c.status === "wrong")) r = editable()[0]?.r ?? 0;
  const fresh = !t.hinted.has(r);
  t.hinted.add(r);
  showFeedback($("hint-box"), "info", `${hintFor(t, r)}${fresh ? ` <span class="trace-cost">−${HINT_COST} points</span>` : ""}`);
  Sfx.play("click");
}

function updateHud() {
  $("table-num").textContent = runState ? `${Math.max(1, runState.index + 1)} of ${TABLES_PER_RUN}` : "–";
  $("score").textContent = fmtNum(runState ? runState.score : 0);
  $("streak").textContent = streak;
}

// --- Moving around the grid ---------------------------------------------------------
function focusCell(r, ci) {
  const c = t?.cells[r]?.[ci];
  if (c && c.input.isConnected) { c.input.focus(); c.input.select(); return true; }
  return false;
}
function nextEditable(from, dir = 1) {
  const list = allCells().filter(c => !c.input.readOnly);
  const i = list.indexOf(from);
  return list[i + dir] || null;
}
$("table-wrap").addEventListener("keydown", e => {
  const input = e.target.closest(".tt-input");
  if (!input || !t || t.state === "done") return;
  const r = Number(input.dataset.r), ci = Number(input.dataset.c);
  const cell = t.cells[r][ci];
  if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) return;   // the document's shortcut checks the table
  if (e.key === "Enter") {
    e.preventDefault();
    const next = nextEditable(cell, e.shiftKey ? -1 : 1);
    if (next) { next.input.focus(); next.input.select(); } else if (!e.shiftKey) $("check").focus();
    return;
  }
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    focusCell(r + (e.key === "ArrowDown" ? 1 : -1), ci);
    return;
  }
  const atStart = input.selectionStart === 0 && input.selectionEnd === 0;
  const atEnd = input.selectionStart === input.value.length && input.selectionEnd === input.value.length;
  if (e.key === "ArrowLeft" && atStart && ci > 0) { e.preventDefault(); focusCell(r, ci - 1); }
  else if (e.key === "ArrowRight" && atEnd && ci < t.cols.length - 1) { e.preventDefault(); focusCell(r, ci + 1); }
});
$("table-wrap").addEventListener("focusin", e => {
  const input = e.target.closest(".tt-input");
  if (input) lastRow = Number(input.dataset.r);
});
$("table-wrap").addEventListener("input", e => {
  const td = e.target.closest("td");
  if (td?.classList.contains("tt-wrong")) { td.classList.replace("tt-wrong", "tt-edited"); e.target.removeAttribute("aria-invalid"); }
});

// After a table is done, pointing at a row (or a walkthrough step) lights up its line of code.
function lightLine(line, row) {
  document.querySelectorAll(".tc-line.is-lit, .tt-grid tr.is-lit").forEach(el => el.classList.remove("is-lit"));
  if (!line) return;
  document.querySelector(`#code .tc-line[data-line="${line}"]`)?.classList.add("is-lit");
  if (row != null) $("table-wrap").querySelector(`tbody tr[data-row="${row}"]`)?.classList.add("is-lit");
}
for (const id of ["table-wrap", "walk"]) {
  const box = $(id);
  const handler = e => {
    if (!t || t.state !== "done") return;
    const el = e.target.closest("[data-line]");
    if (el && box.contains(el)) lightLine(el.dataset.line, el.dataset.row ?? null);
  };
  box.addEventListener("mouseover", handler);
  box.addEventListener("click", handler);
  box.addEventListener("mouseleave", () => lightLine(null));
}

// --- Buttons and shortcuts --------------------------------------------------------------
$("start").onclick = startRun;
$("check").onclick = check;
$("hint").onclick = hint;
$("reveal").onclick = revealAnswer;
$("next").onclick = nextTable;
$("change").onclick = async () => {
  const midRun = runState && !runState.finished && (runState.index > 0 || allCells().some(c => c.input.value.trim()));
  if (midRun && !(await confirmDialog("Leave this run?", "Your score for this run won't be saved.", "Leave run"))) return;
  showSetup();
};
document.addEventListener("keydown", e => {
  if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && t && t.state !== "done" && !$("play").classList.contains("hidden")) { e.preventDefault(); check(); }
});

// For automated tests: the current table's answers. (Reading this file gives them away too.)
window.TraceTable = {
  PROGRAMS, LEVELS, run, generate, show,
  current: () => t && { id: t.prog.id, cols: t.cols, state: t.state, rows: t.rows.map(r => ({ line: r.line, changes: Object.fromEntries(Object.entries(r.changes).map(([k, v]) => [k, show(v)])) })) },
};

showSetup();
})();
