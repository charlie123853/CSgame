const $ = id => document.getElementById(id);

const PROGRAMS = [
  { name: "1 · Add two numbers", ram: ["LOAD 6", "ADD 7", "STORE 8", "HALT", "", "", 15, 27, 0], question: 8 },
  { name: "2 · Subtract", ram: ["LOAD 6", "SUB 7", "STORE 8", "HALT", "", "", 50, 18, 0], question: 8 },
  { name: "3 · Add up three numbers", ram: ["LOAD 7", "ADD 8", "ADD 9", "STORE 10", "HALT", "", "", 4, 9, 12, 0], question: 10 },
];

const OPS = [
  { id: "pc_mar", name: "Copy PC → MAR", desc: "Send the next instruction's address", from: "pc", to: "mar" },
  { id: "pc_inc", name: "Increment PC", desc: "PC + 1, ready for the next cycle", to: "pc" },
  { id: "read", name: "Read RAM[MAR] → MDR", desc: "Fetch what's stored at that address", to: "mdr" },
  { id: "decode", name: "Decode MDR in the CU", desc: "Work out the opcode and operand", from: "mdr", to: "cu" },
  { id: "opr_mar", name: "Copy operand → MAR", desc: "Address part of the instruction", from: "cu", to: "mar" },
  { id: "mdr_acc", name: "Copy MDR → ACC", desc: "LOAD a value into the accumulator", from: "mdr", to: "acc" },
  { id: "add", name: "ALU: ACC + MDR → ACC", desc: "ADD", from: "mdr", to: "acc", alu: true },
  { id: "sub", name: "ALU: ACC − MDR → ACC", desc: "SUB", from: "mdr", to: "acc", alu: true },
  { id: "acc_mdr", name: "Copy ACC → MDR", desc: "Get a result ready to store", from: "acc", to: "mdr" },
  { id: "write", name: "Write MDR → RAM[MAR]", desc: "STORE the value in memory", from: "mdr" },
  { id: "halt", name: "Halt", desc: "Stop the program", to: "cu" },
];

const WHY = {
  pc_mar: "Each cycle starts by copying the address in the PC into the MAR.",
  pc_inc: "The PC is incremented so it points to the next instruction.",
  read: "The contents of the address in the MAR are copied into the MDR.",
  decode: "The instruction now in the MDR is decoded by the Control Unit.",
  opr_mar: "The instruction's operand (an address) goes into the MAR so that location can be used.",
  mdr_acc: "LOAD copies the value fetched into the MDR into the accumulator.",
  add: "ADD: the ALU adds the MDR to the ACC and stores the result in the ACC.",
  sub: "SUB: the ALU subtracts the MDR from the ACC and stores the result in the ACC.",
  acc_mdr: "STORE first copies the ACC into the MDR…",
  write: "…then the MDR is written to the RAM address held in the MAR.",
  halt: "HALT stops the fetch–execute cycle.",
};

// The steps for one cycle: each inner array is a group whose steps may happen in any order.
function stepsFor(instr) {
  const fetch = [["pc_mar"], ["pc_inc", "read"], ["decode"]];
  const op = String(instr).split(" ")[0];
  const execute = {
    LOAD: [["opr_mar"], ["read"], ["mdr_acc"]],
    ADD: [["opr_mar"], ["read"], ["add"]],
    SUB: [["opr_mar"], ["read"], ["sub"]],
    STORE: [["opr_mar", "acc_mdr"], ["write"]],
    HALT: [["halt"]],
  }[op];
  return [...fetch.map(g => ({ stage: g[0] === "decode" ? "decode" : "fetch", steps: g })), ...execute.map(g => ({ stage: "execute", steps: g }))];
}

let prog, ram, reg, groups, groupIndex, remaining, score, mistakes, cycle, cycleMistakes, halted, totalScore = 0, programIndex = 0, hintUsed;
$("best").textContent = fmtNum(getBest("cpu"));
$("program").innerHTML = PROGRAMS.map((p, i) => `<option value="${i}">${p.name}</option>`).join("");
$("program").onchange = () => load(Number($("program").value));
$("ops").innerHTML = OPS.map(o => `<button type="button" class="op${o.id === "halt" ? " op--halt" : ""}" data-op="${o.id}">${o.name}<small>${o.desc}</small></button>`).join("");
$("ops").onclick = e => { const b = e.target.closest(".op"); if (b) choose(b.dataset.op); };
$("hint").onclick = () => {
  if (halted) return;
  hintUsed = true;
  document.querySelectorAll(".op").forEach(b => b.classList.toggle("pulse", remaining.includes(b.dataset.op)));
};

function load(i) {
  programIndex = i;
  prog = PROGRAMS[i];
  ram = prog.ram.slice();
  reg = { pc: 0, mar: "", mdr: "", acc: 0, cu: "", alu: "" };
  score = 0; mistakes = 0; cycle = 1; cycleMistakes = 0; halted = false; hintUsed = false;
  $("log").innerHTML = "";
  $("trace-count").textContent = "";
  hideFeedback($("feedback"));
  $("prompt").textContent = "What should the CPU do next?";
  $("ops").classList.remove("hidden");
  $("hint").classList.remove("hidden");
  $("bonus").classList.add("hidden");
  $("cpu-actions").classList.add("hidden");
  startCycle();
  render();
}

function startCycle() {
  groups = stepsFor(ram[reg.pc]);
  groupIndex = 0;
  remaining = groups[0].steps.slice();
}

function choose(opId) {
  if (halted) return;
  document.querySelectorAll(".op").forEach(b => b.classList.remove("pulse"));
  if (!remaining.includes(opId)) {
    mistakes++;
    cycleMistakes++;
    score = Math.max(0, score - 5);
    Arcade.miss();
    const expected = remaining.map(id => `<b>${OPS.find(o => o.id === id).name}</b>`).join(" or ");
    showFeedback($("feedback"), false, `Not yet. Next comes ${expected}. ${WHY[remaining[0]]}`);
    render();
    return;
  }
  apply(opId);
  score += 10;
  Arcade.hit(2);
  hideFeedback($("feedback"));
  remaining = remaining.filter(x => x !== opId);
  if (!remaining.length) {
    groupIndex++;
    if (halted) return finishProgram();
    if (groupIndex >= groups.length) { cycle++; startCycle(); }
    else remaining = groups[groupIndex].steps.slice();
  }
  render();
}

function apply(opId) {
  const op = OPS.find(o => o.id === opId);
  const before = { ...reg };
  const operand = () => Number(String(reg.cu).split(" ")[1]);
  let line;
  switch (opId) {
    case "pc_mar": reg.mar = reg.pc; line = `MAR ← PC (${reg.pc})`; break;
    case "pc_inc": reg.pc++; line = `PC ← PC + 1 (${reg.pc})`; break;
    case "read": reg.mdr = ram[reg.mar]; line = `MDR ← RAM[${reg.mar}] (${reg.mdr})`; flashRam(reg.mar); break;
    case "decode": reg.cu = reg.mdr; line = `CU decodes "${reg.mdr}"`; break;
    case "opr_mar": reg.mar = operand(); line = `MAR ← operand (${reg.mar})`; break;
    case "mdr_acc": reg.acc = reg.mdr; line = `ACC ← MDR (${reg.acc})`; break;
    case "add": reg.alu = `${reg.acc} + ${reg.mdr}`; reg.acc = Number(reg.acc) + Number(reg.mdr); line = `ACC ← ${reg.alu} = ${reg.acc}`; break;
    case "sub": reg.alu = `${reg.acc} − ${reg.mdr}`; reg.acc = Number(reg.acc) - Number(reg.mdr); line = `ACC ← ${reg.alu} = ${reg.acc}`; break;
    case "acc_mdr": reg.mdr = reg.acc; line = `MDR ← ACC (${reg.mdr})`; break;
    case "write": ram[reg.mar] = reg.mdr; line = `RAM[${reg.mar}] ← MDR (${reg.mdr})`; flashRam(reg.mar); break;
    case "halt": halted = true; line = "HALT"; break;
  }
  $("log").insertAdjacentHTML("beforeend", `<div>${String(cycle).padStart(2)} · ${escapeHtml(line)}</div>`);
  $("log").scrollTop = $("log").scrollHeight;
  const steps = $("log").children.length;
  $("trace-count").textContent = `${steps} step${steps === 1 ? "" : "s"}`;
  for (const id of ["pc", "mar", "mdr", "acc", "cu", "alu"]) $("r-" + id).classList.remove("flash", "src");
  if (op.from) $("r-" + op.from).classList.add("src");
  for (const id of ["pc", "mar", "mdr", "acc", "cu", "alu"]) if (before[id] !== reg[id] || op.to === id) $("r-" + id).classList.add("flash");
  if (op.alu) $("r-alu").classList.add("flash");
}

let flashAt = -1;
function flashRam(addr) { flashAt = addr; setTimeout(() => { flashAt = -1; renderRam(); }, 600); }

function render() {
  $("v-pc").textContent = reg.pc;
  $("v-mar").textContent = reg.mar;
  $("v-mdr").textContent = reg.mdr;
  $("v-acc").textContent = reg.acc;
  $("v-cu").textContent = reg.cu ? (String(reg.cu).includes(" ") ? `${String(reg.cu).split(" ")[0]} · operand ${String(reg.cu).split(" ")[1]}` : reg.cu) : "";
  $("v-alu").textContent = reg.alu;
  $("score").textContent = fmtNum(totalScore + score);
  $("mistakes").textContent = mistakes;
  $("mistakes-stat").classList.toggle("hud__stat--danger", mistakes > 0);
  $("cycle").textContent = cycle;
  const stage = halted ? "" : groups[groupIndex]?.stage;
  document.querySelectorAll("[data-stage]").forEach(s => s.classList.toggle("on", s.dataset.stage === stage));
  renderRam();
}

function renderRam() {
  $("ram").innerHTML = ram.map((v, a) => `<tr class="${a === reg.pc && !halted ? "at" : ""}${a === flashAt ? " flash" : ""}"><td>${a}</td><td>${v === "" ? "<span class='muted'>—</span>" : escapeHtml(v)}</td></tr>`).join("");
}

function finishProgram() {
  render();
  const addr = prog.question;
  const correct = ram[addr];
  const options = shuffle([...new Set([correct, prog.ram[addr], reg.acc + 1, Number(prog.ram[prog.question - 1]) || 7, correct - 10])].filter(v => v !== "")).slice(0, 4);
  if (!options.includes(correct)) options[0] = correct;
  $("prompt").textContent = "Program halted";
  $("ops").classList.add("hidden");
  $("hint").classList.add("hidden");
  hideFeedback($("feedback"));
  $("bonus").classList.remove("hidden");
  $("bonus").innerHTML = `<div class="bonus__q">Bonus question: what value is now stored at address ${addr}?</div>
    <div class="hstack">${shuffle(options).map(o => `<button type="button" class="option option--inline" data-v="${o}">${o}</button>`).join("")}</div>`;
  $("bonus").querySelectorAll(".option").forEach(b => b.onclick = () => {
    const ok = String(b.dataset.v) === String(correct);
    $("bonus").querySelectorAll(".option").forEach(x => { x.disabled = true; if (String(x.dataset.v) === String(correct)) x.classList.add("correct"); });
    if (ok) { score += 50; Arcade.hit(10, b); } else { b.classList.add("wrong"); Arcade.miss(b); }
    score += 50;
    if (mistakes === 0 && !hintUsed) Arcade.unlock("cpu-whisperer");
    totalScore += score;
    const { record } = Arcade.finish("cpu", totalScore, { xp: 25 });
    if (!record) Sfx.play("win");
    $("best").textContent = fmtNum(getBest("cpu"));
    render();
    const nextIdx = programIndex + 1 < PROGRAMS.length ? programIndex + 1 : null;
    showFeedback($("feedback"), ok, `${ok ? "Correct." : "Not quite."} Address ${addr} now holds <b>${correct}</b>. ` +
      `Program complete with ${mistakes} mistake${mistakes === 1 ? "" : "s"}: <b>${score}</b> points for this program, <b>${totalScore}</b> in total.`);
    $("cpu-actions").classList.remove("hidden");
    $("next-prog").innerHTML = nextIdx !== null ? `Next program ${icon("arrow", 16)}` : `${icon("reset", 16)} Play again`;
    $("next-prog").focus();
    $("next-prog").onclick = () => {
      if (nextIdx === null) totalScore = 0;
      $("program").value = nextIdx ?? 0;
      load(nextIdx ?? 0);
    };
  });
}

load(0);
