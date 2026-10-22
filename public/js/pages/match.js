const $ = id => document.getElementById(id);
// A run is five rounds, and each board has one more pair than the last.
const ROUNDS = [4, 5, 6, 7, 8];
const PAR_PER_PAIR = 4; // seconds

$("topic").innerHTML = `<option value="all">All topics</option>
  <option value="1">Paper 1 · Computer systems</option>
  <option value="2">Paper 2 · Algorithms and programming</option>` +
  Object.entries(TOPICS).map(([c, n]) => `<option value="${c}">${c} ${n}</option>`).join("");

let selected = null, matched, mistakes, seconds, timerId, total = 0, round = 0, pairCount, par, used, log;
$("best").textContent = fmtNum(getBest("match"));

function pool() {
  const t = $("topic").value;
  const codes = Object.keys(GLOSSARY).filter(c => t === "all" || c === t || c.startsWith(t + "."));
  return codes.flatMap(c => GLOSSARY[c].map(([term, def]) => ({ term, def, code: c })));
}

function startRun() {
  total = 0; round = 0; used = new Set(); log = [];
  $("total").textContent = 0;
  $("results").classList.add("hidden");
  $("board").classList.remove("hidden");
  nextRound();
}

function nextRound() {
  round++;
  const all = pool();
  let fresh = all.filter(it => !used.has(it.term));
  if (fresh.length < Math.min(ROUNDS[round - 1], all.length)) { used.clear(); fresh = all; }
  const items = shuffle(fresh).slice(0, ROUNDS[round - 1]);
  items.forEach(it => used.add(it.term));
  pairCount = items.length;
  par = pairCount * PAR_PER_PAIR;
  matched = 0; mistakes = 0; seconds = 0; selected = null;
  $("round").textContent = `${round}/${ROUNDS.length}`;
  $("par").textContent = par;
  $("mistakes").textContent = 0;
  $("mistakes-stat").classList.remove("hud__stat--danger");
  $("time").textContent = 0;
  $("time-stat").classList.remove("hud__stat--danger");
  hideFeedback($("feedback"));
  $("match-actions").classList.add("hidden");
  $("round-banner").innerHTML = `<span class="match-banner__title">Round ${round} of ${ROUNDS.length}</span>
    <span class="match-banner__meta">${pairCount} pairs · par ${par} s</span>
    <span class="match-banner__dots" aria-hidden="true">${ROUNDS.map((_, i) => `<span class="${i < round - 1 ? "is-done" : i === round - 1 ? "is-now" : ""}"></span>`).join("")}</span>`;
  clearInterval(timerId);
  timerId = setInterval(() => {
    $("time").textContent = ++seconds;
    $("time-stat").classList.toggle("hud__stat--danger", seconds > par);
  }, 1000);
  const deal = i => `style="animation-delay:${i * 35}ms"`;
  $("terms").innerHTML = shuffle(items).map((it, i) =>
    `<button type="button" class="deal" ${deal(i)} data-key="${escapeHtml(it.term)}" data-kind="term"><span class="match-term__name">${escapeHtml(it.term)}</span><span class="spec-tag">${it.code}</span></button>`).join("");
  $("defs").innerHTML = shuffle(items).map((it, i) =>
    `<button type="button" class="deal" ${deal(i + 2)} data-key="${escapeHtml(it.term)}" data-kind="def">${escapeHtml(it.def)}</button>`).join("");
  document.querySelectorAll(".match-cols button").forEach(b => {
    b.onclick = () => click(b);
    // Drop the deal-in animation once it has played, so the shake for a mistake can run.
    b.addEventListener("animationend", () => b.classList.remove("deal"), { once: true });
  });
}

function click(b) {
  if (b.classList.contains("matched")) return;
  if (!selected || selected.dataset.kind === b.dataset.kind) {
    if (selected) selected.classList.remove("sel");
    selected = b;
    b.classList.add("sel");
    Sfx.play("click");
    return;
  }
  if (selected.dataset.key === b.dataset.key) {
    [selected, b].forEach(x => { x.classList.remove("sel"); x.classList.add("matched"); });
    Arcade.hit(3, b);
    selected = null;
    if (++matched === pairCount) clearRound();
  } else {
    mistakes++;
    $("mistakes").textContent = mistakes;
    $("mistakes-stat").classList.add("hud__stat--danger");
    const pair = [selected, b];
    pair.forEach(x => { x.classList.remove("sel"); x.classList.add("shake"); });
    setTimeout(() => pair.forEach(x => x.classList.remove("shake")), 400);
    Arcade.miss();
    selected = null;
  }
}

// Points: 40 a pair, 5 for every second under par, 50 for a clean board, minus 20 a mistake.
function clearRound() {
  clearInterval(timerId);
  const speed = Math.max(0, par - seconds) * 5, clean = mistakes ? 0 : 50;
  const points = Math.max(20, pairCount * 40 + speed + clean - mistakes * 20);
  total += points;
  log.push({ round, pairs: pairCount, seconds, mistakes, points });
  $("total").textContent = fmtNum(total);
  if (seconds < 20 && mistakes === 0 && pairCount >= 6) Arcade.unlock("speed-demon");
  const extras = [speed && `+${speed} under par`, clean && "+50 clean board"].filter(Boolean).join(", ");
  if (round < ROUNDS.length) {
    Sfx.play("correct");
    showFeedback($("feedback"), true, `Round ${round} cleared in <b>${seconds} s</b> with ${mistakes} mistake${mistakes === 1 ? "" : "s"}: <b>+${points}</b>${extras ? ` (${extras})` : ""}. Next up: <b>${ROUNDS[round]} pairs</b>.`);
    $("match-actions").classList.remove("hidden");
    $("next-round").focus({ preventScroll: true });
  } else finishRun();
}

function finishRun() {
  const { record } = Arcade.finish("match", total, { xp: 40 });
  if (!record) Sfx.play("win");
  $("best").textContent = fmtNum(getBest("match"));
  $("board").classList.add("hidden");
  const time = log.reduce((t, r) => t + r.seconds, 0), slips = log.reduce((t, r) => t + r.mistakes, 0);
  const pairs = log.reduce((t, r) => t + r.pairs, 0), clean = log.filter(r => !r.mistakes).length;
  const panel = renderResults($("results"), {
    title: clean === log.length ? "Flawless run" : slips <= 3 ? "Great matching" : "Run complete",
    summary: `You matched <b>${pairs} pairs</b> in ${time} seconds, with ${clean} clean board${clean === 1 ? "" : "s"} out of ${log.length}.`,
    stats: [
      ["Score", fmtNum(total), record ? "New best" : `Best ${fmtNum(getBest("match"))}`],
      ["Accuracy", `${Math.round((pairs / (pairs + slips)) * 100)}%`, `${slips} mistake${slips === 1 ? "" : "s"}`],
      ["Time", `${time} s`, `par ${ROUNDS.reduce((t, n) => t + n * PAR_PER_PAIR, 0)} s`],
    ],
    actions: [
      { label: "Play again", primary: true, icon: "reset", onClick: startRun },
      { label: "Change topic", onClick: () => { $("topic").focus(); $("topic").scrollIntoView({ block: "center", behavior: "smooth" }); } },
    ],
  });
  panel.insertAdjacentHTML("beforeend", `<ol class="match-rounds" aria-label="Score by round">${log.map(r =>
    `<li><span>Round ${r.round} · ${r.pairs} pairs</span><span class="muted">${r.seconds} s · ${r.mistakes} mistake${r.mistakes === 1 ? "" : "s"}</span><b>+${fmtNum(r.points)}</b></li>`).join("")}</ol>`);
}

$("start").onclick = startRun;
$("next-round").onclick = nextRound;
$("topic").onchange = startRun;
startRun();
