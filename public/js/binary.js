const $ = id => document.getElementById(id);
const ROUND_TIME = 90;

const bin8 = n => n.toString(2).padStart(8, "0");
const hex = n => n.toString(16).toUpperCase();
const clean = s => s.trim().replace(/[\s,]/g, "");
const fmt = n => n.toLocaleString("en-GB");

// Parses a binary answer; returns NaN unless it is made only of 0s and 1s.
const parseBin = s => /^[01]+$/.test(clean(s)) ? parseInt(clean(s), 2) : NaN;
const parseDen = s => /^\d+$/.test(clean(s)) ? Number(clean(s)) : NaN;
const parseHex = s => /^[0-9a-f]+$/i.test(clean(s)) ? parseInt(clean(s), 16) : NaN;

// Each generator returns { tag, prompt, input: "bits"|"text", overflow?, check(value, overflowTicked), answer, explain }.
const MODES = {
  "den2bin": {
    title: "Denary to binary",
    help: "Click the bits to make the denary number shown.",
    gen() {
      const n = randInt(1, 255);
      return {
        tag: "1.2 Converting denary to 8-bit binary",
        prompt: `Make <b>${n}</b> in 8-bit binary.`,
        input: "bits",
        check: v => v === n,
        answer: bin8(n),
        explain: placeValueExplain(n),
      };
    },
  },
  "bin2den": {
    title: "Binary to denary",
    help: "Type the denary value of the 8-bit binary number.",
    gen() {
      const n = randInt(1, 255);
      return {
        tag: "1.2 Converting binary to denary",
        prompt: `What is <code>${bin8(n)}</code> in denary?`,
        input: "text",
        check: v => parseDen(v) === n,
        answer: String(n),
        explain: placeValueExplain(n),
      };
    },
  },
  "hex": {
    title: "Hexadecimal",
    help: "Convert between hex and denary or hex and binary (up to 2 hex digits / 8 bits).",
    gen() {
      const n = randInt(1, 255);
      const kind = pick(["h2d", "d2h", "h2b", "b2h"]);
      const nibbles = `${bin8(n).slice(0, 4)} ${bin8(n).slice(4)} → ${hex(n >> 4)} ${hex(n & 15)}`;
      const sum = `${hex(n >> 4)} = ${n >> 4}, ${hex(n & 15)} = ${n & 15} → ${n >> 4} × 16 + ${n & 15} = ${n}`;
      switch (kind) {
        case "h2d": return { tag: "1.2 Hex to denary", prompt: `What is hex <code>${hex(n)}</code> in denary?`, input: "text", check: v => parseDen(v) === n, answer: String(n), explain: sum };
        case "d2h": return { tag: "1.2 Denary to hex", prompt: `What is <b>${n}</b> in hexadecimal?`, input: "text", check: v => parseHex(v) === n, answer: hex(n), explain: `${n} ÷ 16 = ${n >> 4} remainder ${n & 15} → ${hex(n >> 4)}${hex(n & 15)}` };
        case "h2b": return { tag: "1.2 Hex to binary", prompt: `Convert hex <code>${hex(n)}</code> to 8-bit binary.`, input: "bits", check: v => v === n, answer: bin8(n), explain: "Convert each hex digit to a nibble: " + nibbles };
        default: return { tag: "1.2 Binary to hex", prompt: `Convert <code>${bin8(n)}</code> to hexadecimal.`, input: "text", check: v => parseHex(v) === n, answer: hex(n), explain: "Split into nibbles: " + nibbles };
      }
    },
  },
  "add": {
    title: "Binary addition",
    help: "Add the 8-bit numbers. Type the 8-bit result and tick the box if an overflow occurred.",
    gen() {
      const count = Math.random() < 0.25 ? 3 : 2;
      const overflowWanted = Math.random() < 0.35;
      let nums;
      do {
        nums = Array.from({ length: count }, () => randInt(1, overflowWanted ? 255 : 150));
      } while ((nums.reduce((a, b) => a + b) > 255) !== overflowWanted || nums.reduce((a, b) => a + b) > 511);
      const total = nums.reduce((a, b) => a + b);
      const overflow = total > 255;
      const result = total & 255;
      return {
        tag: "1.2 Binary addition and overflow",
        prompt: `<pre class="code">  ${nums.map(bin8).join("\n+ ")}\n  ────────</pre>`,
        input: "text",
        overflow: true,
        check: (v, ticked) => clean(v).length <= 8 && parseBin(v) === result && ticked === overflow,
        answer: bin8(result) + (overflow ? " with overflow" : " (no overflow)"),
        explain: `${nums.join(" + ")} = ${total}.` + (overflow ? ` That needs 9 bits (${total.toString(2)}), so the 9th bit is lost: overflow!` : " This fits in 8 bits."),
      };
    },
  },
  "shift": {
    title: "Binary shifts",
    help: "Apply the shift to the 8-bit number. Bits shifted off the end are lost; type the 8-bit result.",
    gen() {
      const dir = pick(["left", "right"]);
      const places = randInt(1, 3);
      const n = dir === "left" ? randInt(1, 255 >> places) : randInt(8, 255);
      const result = dir === "left" ? (n << places) & 255 : n >> places;
      return {
        tag: "1.2 Binary shifts",
        prompt: `Apply a <b>${dir} shift of ${places}</b> to <code>${bin8(n)}</code>.`,
        input: "bits",
        check: v => v === result,
        answer: bin8(result),
        explain: dir === "left"
          ? `A left shift of ${places} multiplies by ${2 ** places}: ${n} × ${2 ** places} = ${result}.`
          : `A right shift of ${places} divides by ${2 ** places}: ${n} ÷ ${2 ** places} = ${result}${n % 2 ** places ? " (remainder lost)" : ""}.`,
      };
    },
  },
  "units": {
    title: "Units of data",
    help: "Convert between bits, nibbles, bytes, KB, MB, GB, TB and PB (1 KB = 1000 bytes).",
    gen() {
      const units = ["bytes", "KB", "MB", "GB", "TB", "PB"];
      const kind = randInt(0, 2);
      if (kind === 0) {
        const n = randInt(2, 12);
        const asNibbles = Math.random() < 0.4;
        return {
          tag: "1.2 Units: bits, nibbles and bytes",
          prompt: `How many ${asNibbles ? "nibbles" : "bits"} are in <b>${n} bytes</b>?`,
          input: "text", check: v => parseDen(v) === n * (asNibbles ? 2 : 8), answer: String(n * (asNibbles ? 2 : 8)),
          explain: asNibbles ? `1 byte = 2 nibbles, so ${n} × 2 = ${n * 2}.` : `1 byte = 8 bits, so ${n} × 8 = ${n * 8}.`,
        };
      }
      const i = randInt(0, units.length - 2);
      if (kind === 1) {
        const n = randInt(2, 9);
        return {
          tag: "1.2 Units of data storage",
          prompt: `How many <b>${units[i]}</b> are in ${n} ${units[i + 1]}?`,
          input: "text", check: v => parseDen(v) === n * 1000, answer: fmt(n * 1000),
          explain: `1 ${units[i + 1]} = 1000 ${units[i]}, so ${n} × 1000 = ${fmt(n * 1000)}.`,
        };
      }
      const n = randInt(2, 9) * 1000;
      return {
        tag: "1.2 Units of data storage",
        prompt: `How many <b>${units[i + 1]}</b> is ${fmt(n)} ${units[i]}?`,
        input: "text", check: v => parseDen(v) === n / 1000, answer: String(n / 1000),
        explain: `Divide by 1000: ${fmt(n)} ÷ 1000 = ${n / 1000}.`,
      };
    },
  },
  "filesize": {
    title: "File sizes",
    help: "Calculate image and sound file sizes. Read the unit carefully.",
    gen() {
      if (Math.random() < 0.5) {
        const w = pick([8, 10, 16, 20, 25, 32, 40, 50, 64, 100]);
        const h = pick([8, 10, 16, 20, 25, 32, 40, 50, 64, 100]);
        const depth = pick([1, 2, 4, 8, 16, 24]);
        const bits = w * h * depth;
        const inBytes = bits % 8 === 0 && Math.random() < 0.6;
        const ans = inBytes ? bits / 8 : bits;
        return {
          tag: "1.2 Images: calculating file size",
          prompt: `An image is <b>${w} × ${h}</b> pixels with a colour depth of <b>${depth} bit${depth > 1 ? "s" : ""}</b>. What is its file size in <b>${inBytes ? "bytes" : "bits"}</b>? (Ignore metadata.)`,
          input: "text", check: v => parseDen(v) === ans, answer: fmt(ans),
          explain: `${w} × ${h} × ${depth} = ${fmt(bits)} bits${inBytes ? ` ÷ 8 = ${fmt(ans)} bytes` : ""}.`,
        };
      }
      const rate = pick([100, 500, 1000, 2000, 8000, 10000]);
      const secs = randInt(2, 10);
      const depth = pick([4, 8, 16]);
      const bits = rate * secs * depth;
      const unit = pick(["bits", "bytes", "KB"]);
      const ans = unit === "bits" ? bits : unit === "bytes" ? bits / 8 : bits / 8000;
      return {
        tag: "1.2 Sound: calculating file size",
        prompt: `A sound is recorded at a sample rate of <b>${fmt(rate)} Hz</b>, bit depth of <b>${depth} bits</b> for <b>${secs} seconds</b>. What is the file size in <b>${unit}</b>?${unit === "KB" ? " (1 KB = 1000 bytes)" : ""}`,
        input: "text",
        check: v => Math.abs(Number(clean(v)) - ans) < 1e-9,
        answer: fmt(ans),
        explain: `${fmt(rate)} × ${secs} × ${depth} = ${fmt(bits)} bits` +
          (unit === "bits" ? "." : unit === "bytes" ? ` ÷ 8 = ${fmt(ans)} bytes.` : ` ÷ 8 = ${fmt(bits / 8)} bytes ÷ 1000 = ${fmt(ans)} KB.`),
      };
    },
  },
  "mixed": { title: "Mixed", help: "A random mix of every Binary Blaster question type." },
};

function placeValueExplain(n) {
  const parts = [128, 64, 32, 16, 8, 4, 2, 1].filter(v => n & v);
  return `${bin8(n)} → ${parts.join(" + ")} = ${n}`;
}

let mode = "den2bin", current, score, streak, timeLeft, timerId, timed, correctCount, answeredCount;

// Eight question types: a select, not a segmented control that would have to wrap.
$("mode-select").innerHTML = Object.entries(MODES).map(([k, m]) => `<option value="${k}">${m.title}</option>`).join("");
$("mode-select").onchange = () => {
  if (!$("play").classList.contains("hidden")) stopRound(false);
  selectMode($("mode-select").value);
};

// Best shows on the intro card (once there is one) and as the last HUD stat.
function showBest() {
  const best = getBest("binary");
  document.querySelectorAll(".js-best").forEach(el => { el.textContent = fmtNum(best); });
  $("intro-best").classList.toggle("hidden", !best);
}

function selectMode(m) {
  mode = m;
  $("mode-select").value = m;
  $("mode-title").textContent = MODES[m].title;
  $("mode-help").textContent = MODES[m].help;
  $("intro").classList.remove("hidden");
  $("results").classList.add("hidden");
  showBest();
}
selectMode(mode);

$("start").onclick = () => startRound(true);
$("practice").onclick = () => startRound(false);
$("stop").onclick = () => stopRound(true, true);
$("skip").onclick = () => {
  if ($("feedback").classList.contains("show")) return;
  streak = 0;
  answeredCount++;
  Arcade.miss();
  reveal(false, "Skipped.");
};

function startRound(isTimed) {
  timed = isTimed; score = 0; streak = 0; correctCount = 0; answeredCount = 0;
  $("intro").classList.add("hidden");
  $("results").classList.add("hidden");
  $("play").classList.remove("hidden");
  $("stop").classList.remove("hidden");
  showBest();
  $("timer-box").classList.toggle("hidden", !timed);
  clearInterval(timerId);
  if (timed) {
    timeLeft = ROUND_TIME;
    $("timer").textContent = timeLeft;
    timerId = setInterval(() => {
      timeLeft--;
      $("timer").textContent = timeLeft;
      if (timeLeft <= 0) stopRound(true);
    }, 1000);
  }
  nextQuestion();
}

// `early` is true when the player pressed End round. Ending a round before answering anything
// isn't a finished game: it goes back to the intro without results or XP.
function stopRound(showResults, early = false) {
  clearInterval(timerId);
  $("play").classList.add("hidden");
  $("stop").classList.add("hidden");
  if (!showResults) return;
  if (!timed || (early && !answeredCount)) { selectMode(mode); return; }
  const { record } = Arcade.finish("binary", score, { xp: 15 });
  if (score >= 300) Arcade.unlock("binary-boss");
  showBest();
  const plural = answeredCount === 1 ? "" : "s";
  renderResults($("results"), {
    title: early ? "Round ended" : "Time's up",
    summary: answeredCount
      ? `You answered <b>${correctCount} of ${answeredCount}</b> question${plural} correctly${early ? "" : " in 90 seconds"}.`
      : "The clock ran out before you answered a question.",
    stats: [
      ["Score", fmtNum(score), record ? "New best" : ""],
      ["Accuracy", answeredCount ? `${Math.round(correctCount / answeredCount * 100)}%` : "–", `${correctCount} of ${answeredCount} correct`],
      ["Best", fmtNum(getBest("binary"))],
    ],
    actions: [
      { label: "Play again", primary: true, icon: "reset", onClick: () => startRound(true) },
      { label: "All games", href: "/#games" },
    ],
  });
}

function nextQuestion() {
  const genMode = mode === "mixed" ? pick(Object.keys(MODES).filter(k => k !== "mixed")) : mode;
  current = MODES[genMode].gen();
  // "1.2 Binary shifts": the spec code is already in its tag, so show the topic beside it.
  $("qtag").textContent = current.tag.replace(/^\d\.\d\s+/, "");
  $("prompt").innerHTML = current.prompt;
  $("score").textContent = fmtNum(score);
  $("correct").textContent = correctCount;
  hideFeedback($("feedback"));
  $("answer").value = "";
  $("overflow").checked = false;
  $("overflow-wrap").classList.toggle("hidden", !current.overflow);
  const useBits = current.input === "bits";
  $("bits").classList.toggle("hidden", !useBits);
  $("answer").classList.toggle("hidden", useBits);
  if (useBits) renderBits(); else $("answer").focus();
}

function renderBits() {
  $("bits").innerHTML = [128, 64, 32, 16, 8, 4, 2, 1].map(pv =>
    `<div class="bit" data-pv="${pv}"><div class="pv">${pv}</div><div class="v">0</div></div>`).join("") +
    `<div class="bits__value">= <b id="bitval">0</b></div>`;
  $("bits").querySelectorAll(".bit").forEach(el => el.onclick = () => {
    el.classList.toggle("on");
    el.querySelector(".v").textContent = el.classList.contains("on") ? "1" : "0";
    $("bitval").textContent = bitsValue();
  });
}

function bitsValue() {
  return [...$("bits").querySelectorAll(".bit.on")].reduce((s, el) => s + Number(el.dataset.pv), 0);
}

$("answer-form").onsubmit = e => {
  e.preventDefault();
  if (!current || $("feedback").classList.contains("show")) return;
  const value = current.input === "bits" ? bitsValue() : $("answer").value;
  if (current.input === "text" && !clean(value)) return;
  const ok = current.check(value, $("overflow").checked);
  answeredCount++;
  if (ok) {
    streak++;
    correctCount++;
    score += 10 + Math.min(streak - 1, 10) * 2;
    Arcade.hit(4);
  } else {
    streak = 0;
    Arcade.miss();
  }
  reveal(ok, ok ? "Correct." : "Not quite.");
};

function reveal(ok, heading) {
  $("score").textContent = fmtNum(score);
  $("correct").textContent = correctCount;
  showFeedback($("feedback"), ok, `${heading} Answer: <b>${escapeHtml(current.answer)}</b><br>${escapeHtml(current.explain)}`);
  const delay = ok ? 900 : 2600;
  const q = current;
  setTimeout(() => {
    if (current === q && !$("play").classList.contains("hidden")) nextQuestion();
  }, delay);
}
