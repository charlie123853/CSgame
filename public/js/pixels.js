const $ = id => document.getElementById(id);

// 1-bit images: "1" = coloured pixel, "0" = blank.
const MONO = [
  { name: "a heart", rows: ["01100110", "11111111", "11111111", "11111111", "01111110", "00111100", "00011000", "00000000"] },
  { name: "a smiley face", rows: ["00111100", "01000010", "10100101", "10000001", "10100101", "10011001", "01000010", "00111100"] },
  { name: "a space invader", rows: ["00100100", "01111110", "11011011", "11111111", "10111101", "10100101", "00100100", "01000010"] },
  { name: "a house", rows: ["00011000", "00111100", "01111110", "11111111", "01000010", "01011010", "01011010", "01111110"] },
  { name: "a sword", rows: ["00000011", "00000111", "00001110", "11011100", "01111000", "00110000", "01011000", "10001000"] },
  { name: "a ghost", rows: ["00111100", "01111110", "11011011", "11111111", "11111111", "11111111", "11011011", "10010010"] },
  { name: "a tree", rows: ["00011000", "00111100", "01111110", "00111100", "01111110", "11111111", "00011000", "00011000"] },
  { name: "an arrow", rows: ["00011000", "00111100", "01111110", "11111111", "00011000", "00011000", "00011000", "00011000"] },
  { name: "a key", rows: ["01110000", "10001000", "10001000", "01111111", "00000101", "00000101", "00000000", "00000000"] },
];
// 2-bit images: digits are palette indices 0–3.
const PALETTE = [
  { bits: "00", colour: "#0b0b0f", name: "black" },
  { bits: "01", colour: "#f8fafc", name: "white" },
  { bits: "10", colour: "#ef4444", name: "red" },
  { bits: "11", colour: "#22c55e", name: "green" },
];
const COLOUR = [
  { name: "a mushroom", rows: ["00222200", "02211220", "22211222", "22222222", "02122120", "00111100", "00111100", "00000000"] },
  { name: "an apple", rows: ["00000300", "00003300", "02222220", "22212222", "22122222", "22222222", "02222220", "00222200"] },
  { name: "a flower", rows: ["00200200", "02222220", "22211222", "02211220", "00222200", "00030000", "03033030", "00333300"] },
  { name: "a creeper", rows: ["33333333", "30033003", "30033003", "33300333", "33000033", "33000033", "33033033", "33333333"] },
  { name: "a ladybird", rows: ["00011000", "00100100", "02211220", "21122112", "22211222", "21122112", "02211220", "00222200"] },
];
const MONO_ON = () => cssVar("--accent-fill");

const ROUNDS = 8;
let plan, round, score, current, grid, paintIndex = 1, attempts, phase, painting = false, decoded = 0;
$("best").textContent = fmtNum(getBest("pixels"));

function newGame() {
  round = 0; score = 0; decoded = 0;
  const monos = shuffle(MONO), colours = shuffle(COLOUR);
  // Alternate decode/encode, moving from 1-bit to 2-bit images.
  plan = [
    { kind: "decode", depth: 1, img: monos[0] }, { kind: "encode", depth: 1, img: monos[1] },
    { kind: "decode", depth: 1, img: monos[2] }, { kind: "decode", depth: 2, img: colours[0] },
    { kind: "encode", depth: 1, img: monos[3] }, { kind: "decode", depth: 2, img: colours[1] },
    { kind: "encode", depth: 2, img: colours[2] }, { kind: "decode", depth: 2, img: colours[3] },
  ];
  $("results").classList.add("hidden");
  $("game").classList.remove("hidden");
  nextRound();
}

function nextRound() {
  if (round >= ROUNDS) return endGame();
  current = plan[round];
  round++;
  attempts = 0;
  phase = current.kind;
  const size = 8;
  grid = Array.from({ length: size }, () => Array(size).fill(0));
  $("round").textContent = `${round}/${ROUNDS}`;
  $("depth").textContent = current.depth === 1 ? "1 bit" : "2 bits";
  $("score").textContent = fmtNum(score);
  hideFeedback($("feedback"));
  $("filesize").classList.add("hidden");
  $("actions").classList.remove("hidden");
  $("next-row").classList.add("hidden");
  $("clear").classList.toggle("hidden", current.kind !== "decode");
  paintIndex = 1;

  if (current.kind === "decode") {
    $("tag").textContent = "Decoding a bitmap image";
    $("prompt").innerHTML = current.depth === 1
      ? "Paint the pixels to decode this 8 × 8 image. <b>1</b> = coloured, <b>0</b> = blank."
      : "Decode this 8 × 8 image. Every <b>2 bits</b> is one pixel – pick a colour from the palette, then paint.";
    $("encode").classList.add("hidden");
    renderRows(current.img.rows, current.depth, -1);
  } else {
    current.row = randInt(0, 7);
    grid = current.img.rows.map(r => [...r].map(Number));
    $("tag").textContent = "Encoding a bitmap image";
    $("prompt").innerHTML = `Here's ${current.img.name}. Encode the highlighted row as binary (${current.depth === 1 ? "8 bits" : "16 bits – 2 per pixel"}).`;
    $("encode").classList.remove("hidden");
    $("encode-label").textContent = `Row ${current.row + 1} in binary`;
    $("encode-input").value = "";
    $("encode-input").placeholder = current.depth === 1 ? "e.g. 01100110" : "e.g. 00 10 10 01 …";
    $("rows").innerHTML = `<p class="rows__title">Key</p>` + legendHtml(current.depth);
  }
  renderPalette();
  renderGrid();
  if (current.kind === "encode") setTimeout(() => $("encode-input").focus(), 50);
}

function legendHtml(depth) {
  const items = depth === 1 ? [{ bits: "1", colour: MONO_ON(), name: "coloured" }, { bits: "0", colour: cssVar("--bg-inset"), name: "blank" }] : PALETTE;
  return items.map(p => `<div><span class="legend-chip" style="background:${p.colour}"></span><b>${p.bits}</b> = ${p.name}</div>`).join("");
}

function renderRows(rows, depth, highlight) {
  $("rows").innerHTML = rows.map((r, i) => {
    const bin = depth === 1 ? r : [...r].map(d => PALETTE[d].bits).join(" ");
    return `<div class="${i === highlight ? "hl" : ""}"><span class="rn">${i + 1}</span>${bin}</div>`;
  }).join("");
}

function renderPalette() {
  if (current.kind !== "decode") { $("palette").innerHTML = ""; return; }
  if (current.depth === 1) { $("palette").innerHTML = `<span class="palette__hint">Click a pixel to switch it on or off. Drag to paint.</span>`; return; }
  const items = current.depth === 1
    ? [{ i: 1, bits: "1", colour: MONO_ON() }, { i: 0, bits: "0", colour: cssVar("--bg-inset") }]
    : PALETTE.map((p, i) => ({ i, ...p }));
  $("palette").innerHTML = items.map(p =>
    `<button type="button" class="swatch-btn" data-i="${p.i}" aria-pressed="${p.i === paintIndex}"><span class="chip" style="background:${p.colour}"></span>${p.bits}</button>`).join("");
}

$("palette").onclick = e => {
  const b = e.target.closest(".swatch-btn");
  if (!b) return;
  paintIndex = Number(b.dataset.i);
  Sfx.play("click");
  renderPalette();
};

function colourOf(v) {
  if (current.depth === 1) return v ? MONO_ON() : cssVar("--bg-inset");
  return PALETTE[v].colour;
}

function renderGrid(wrong = []) {
  const locked = current.kind !== "decode" || phase !== "decode";
  $("grid").classList.toggle("locked", locked);
  $("grid").innerHTML = grid.map((row, r) => row.map((v, c) => {
    const isWrong = wrong.some(([wr, wc]) => wr === r && wc === c);
    const hl = current.kind === "encode" && r === current.row ? " hl" : "";
    return `<div class="px${isWrong ? " wrong" : ""}${hl}" data-r="${r}" data-c="${c}" style="background:${colourOf(v)}"></div>`;
  }).join("")).join("");
}

function paintAt(target) {
  const cell = target.closest?.(".px");
  if (!cell || $("grid").classList.contains("locked")) return;
  const r = Number(cell.dataset.r), c = Number(cell.dataset.c);
  // In 1-bit mode a plain click toggles, which is quicker than switching swatches.
  const value = current.depth === 1 && !painting.dragging ? (grid[r][c] ? 0 : 1) : paintIndex;
  if (painting.value === undefined) painting.value = value;
  if (grid[r][c] === painting.value) return;
  grid[r][c] = painting.value;
  cell.style.background = colourOf(painting.value);
  cell.classList.remove("wrong");
}

$("grid").addEventListener("pointerdown", e => {
  painting = { dragging: false, value: undefined };
  paintAt(e.target);
  painting.dragging = true;
});
$("grid").addEventListener("pointermove", e => {
  if (!painting) return;
  paintAt(document.elementFromPoint(e.clientX, e.clientY) || e.target);
});
window.addEventListener("pointerup", () => { painting = false; });

$("clear").onclick = () => { grid = grid.map(row => row.map(() => 0)); renderGrid(); };
$("check").onclick = check;
$("encode").onsubmit = e => { e.preventDefault(); check(); };

function check() {
  if (phase === "decode") {
    const target = current.img.rows.map(r => [...r].map(Number));
    const wrong = [];
    target.forEach((row, r) => row.forEach((v, c) => { if (grid[r][c] !== v) wrong.push([r, c]); }));
    attempts++;
    if (!wrong.length) {
      const points = Math.max(40, 120 - (attempts - 1) * 25) * current.depth;
      score += points;
      decoded++;
      if (Arcade.stat("pixels-decoded") >= 5) Arcade.unlock("pixel-artist");
      Arcade.hit(10);
      Sfx.play("win");
      showFeedback($("feedback"), true, `It's <b>${current.img.name}</b>! <b>+${points}</b> points.`);
      phase = "filesize";
      renderGrid();
      askFileSize();
    } else {
      Arcade.miss();
      score = Math.max(0, score - 10);
      showFeedback($("feedback"), false, `${wrong.length} pixel${wrong.length === 1 ? " is" : "s are"} wrong. They're outlined in red: check those rows again.`);
      renderGrid(wrong);
    }
  } else if (phase === "encode") {
    const answer = $("encode-input").value.replace(/\s/g, "");
    if (!answer) return;
    const row = current.img.rows[current.row];
    const expected = current.depth === 1 ? row : [...row].map(d => PALETTE[d].bits).join("");
    const pretty = current.depth === 1 ? expected : expected.match(/../g).join(" ");
    if (answer === expected) {
      score += 60 * current.depth;
      Arcade.hit(8);
      showFeedback($("feedback"), true, `Correct: <code class="inline">${pretty}</code>. <b>+${60 * current.depth}</b> points.`);
    } else {
      Arcade.miss();
      showFeedback($("feedback"), false, `Not quite. Row ${current.row + 1} is <code class="inline">${pretty}</code>.`);
    }
    renderRows(current.img.rows, current.depth, current.row);
    phase = "filesize";
    askFileSize();
  }
  $("score").textContent = fmtNum(score);
}

function askFileSize() {
  $("actions").classList.add("hidden");
  $("encode").classList.add("hidden");
  const bits = 8 * 8 * current.depth;
  const inBytes = Math.random() < 0.5;
  const correct = inBytes ? bits / 8 : bits;
  const unit = inBytes ? "bytes" : "bits";
  const options = [...new Set([correct, inBytes ? bits : bits / 8, 64, bits * 2, inBytes ? 16 : 256].filter(n => n > 0))].slice(0, 4);
  while (options.length < 4) options.push(options[options.length - 1] * 2);
  $("filesize").classList.remove("hidden");
  $("filesize").innerHTML = `<div class="filesize__q"><span class="card__eyebrow">Bonus question</span>This image is 8 × 8 pixels with a colour depth of ${current.depth} bit${current.depth > 1 ? "s" : ""}. What is its file size in ${unit}?</div>
    <div class="filesize__options">${shuffle(options).map(o => `<button type="button" class="option option--inline" data-v="${o}">${o} ${unit}</button>`).join("")}</div>`;
  $("filesize").querySelectorAll(".option").forEach(b => b.onclick = () => {
    const ok = Number(b.dataset.v) === correct;
    $("filesize").querySelectorAll(".option").forEach(x => { x.disabled = true; if (Number(x.dataset.v) === correct) x.classList.add("correct"); });
    if (ok) { score += 40; Arcade.hit(5, b); } else { b.classList.add("wrong"); Arcade.miss(b); }
    $("score").textContent = fmtNum(score);
    $("filesize").insertAdjacentHTML("beforeend", `<p class="filesize__working">8 × 8 × ${current.depth} = ${bits} bits${inBytes ? ` ÷ 8 = ${bits / 8} bytes` : ""}.</p>`);
    $("next-row").classList.remove("hidden");
    $("next").innerHTML = `${round < ROUNDS ? "Next image" : "See results"} ${icon("arrow", 16)}`;
    $("next").onclick = () => nextRound();
    $("next").focus();
  });
}

function endGame() {
  $("game").classList.add("hidden");
  const { record } = Arcade.finish("pixels", score, { xp: 30 });
  $("best").textContent = fmtNum(getBest("pixels"));
  const decodeRounds = plan.filter(r => r.kind === "decode").length;
  renderResults($("results"), {
    title: "Gallery complete",
    summary: `You scored <b>${fmtNum(score)}</b> and decoded <b>${decoded} of ${decodeRounds}</b> images.`,
    stats: [["Score", fmtNum(score), record ? "New best" : ""], ["Decoded", `${decoded} of ${decodeRounds}`], ["Best", fmtNum(getBest("pixels"))]],
    actions: [{ label: "Play again", primary: true, icon: "reset", onClick: newGame }, { label: "All games", href: "/#games" }],
  });
}
document.addEventListener("themechange", () => { renderPalette(); renderGrid(); });
newGame();
