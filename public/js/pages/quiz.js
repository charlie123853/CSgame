const $ = id => document.getElementById(id);
const QUESTION_TIME = 20;
let mode = "classic";

const boxes = () => [...document.querySelectorAll("#topic-list input")];
const setBoxes = test => boxes().forEach(b => b.checked = test(b.value));
$("all-01").onclick = () => setBoxes(v => v.startsWith("1."));
$("all-02").onclick = () => setBoxes(v => v.startsWith("2."));
$("all").onclick = () => setBoxes(() => true);
$("none").onclick = () => setBoxes(() => false);
$("mode").onclick = e => {
  const b = e.target.closest("button");
  if (!b) return;
  mode = b.dataset.mode;
  [...$("mode").children].forEach(x => x.setAttribute("aria-selected", String(x === b)));
  $("count").classList.toggle("hidden", mode === "sudden");
  $("mode-help").textContent = mode === "sudden"
    ? "Sudden death: keep answering until you get one wrong. 12 seconds each."
    : "Classic: a fixed number of questions, 20 seconds each.";
};
// Best shows in the setup card (once there is one) and as the last HUD stat.
function showBest() {
  const best = getBest("quiz");
  document.querySelectorAll(".js-best").forEach(el => { el.textContent = fmtNum(best); });
  $("setup-best").classList.toggle("hidden", !best);
}
showBest();

let deck, idx, score, streak, timeLeft, timerId, log, qTime;

// Power-ups: start with a 50:50, earn a random one every five in a row, hold up to three of each.
const POWERS = {
  fifty: { name: "50:50", icon: "circle-half", key: "f", desc: "Remove two wrong answers" },
  freeze: { name: "Freeze", icon: "pause", key: "t", desc: "Stop the clock for this question" },
  skip: { name: "Skip", icon: "skip", key: "s", desc: "Move on without losing your streak" },
};
const POWER_EVERY = 5, POWER_MAX = 3;
let powers = {}, powersUsed = 0, frozen = false;

$("start").onclick = start;
function showSetup() { $("results").classList.add("hidden"); $("setup").classList.remove("hidden"); showBest(); }
$("next").onclick = () => { idx++; idx < deck.length ? showQuestion() : finish(); };
document.addEventListener("keydown", e => {
  if ($("play").classList.contains("hidden")) return;
  const n = Number(e.key);
  const opts = [...$("options").children];
  const power = Object.entries(POWERS).find(([, p]) => p.key === e.key.toLowerCase());
  if (power && !e.ctrlKey && !e.metaKey && !e.altKey) { usePower(power[0]); return; }
  if (n >= 1 && n <= opts.length && !opts[n - 1].disabled) opts[n - 1].click();
  else if (e.key === "Enter" && !$("next").classList.contains("hidden")) { e.preventDefault(); $("next").click(); }
});

function start() {
  const chosen = boxes().filter(b => b.checked).map(b => b.value);
  if (!chosen.length) { toast("Pick at least one topic.", { kind: "error" }); return; }
  const pool = shuffle(QUESTIONS.filter(q => chosen.includes(q.t)));
  $("results").classList.add("hidden");
  deck = mode === "sudden" ? pool : pool.slice(0, Number($("count").value));
  qTime = mode === "sudden" ? 12 : QUESTION_TIME;
  idx = 0; score = 0; streak = 0; log = [];
  powers = { fifty: 1, freeze: 0, skip: 0 }; powersUsed = 0;
  $("setup").classList.add("hidden");
  $("play").classList.remove("hidden");
  showQuestion();
}

const multiplier = () => Math.min(1 + Math.floor(streak / 3) * 0.5, 4);

function showQuestion() {
  const q = deck[idx];
  $("qnum").textContent = mode === "sudden" ? idx + 1 : `${idx + 1}/${deck.length}`;
  $("score").textContent = fmtNum(score);
  $("mult").textContent = "×" + multiplier();
  $("bar").style.width = mode === "sudden" ? "100%" : (idx / deck.length * 100) + "%";
  $("qtag").textContent = q.t;
  $("qtag").title = `OCR J277 ${q.t} ${TOPICS[q.t]}`;
  $("qtopic").textContent = TOPICS[q.t];
  $("qtext").textContent = q.q;
  hideFeedback($("feedback"));
  $("next").classList.add("hidden");
  $("options").innerHTML = "";
  shuffle(q.o.map((text, i) => ({ text, correct: i === 0 }))).forEach((opt, i) => {
    const b = document.createElement("button");
    b.className = "option";
    b.innerHTML = `<span class="kbd">${i + 1}</span>${escapeHtml(opt.text)}`;
    b.dataset.correct = opt.correct;
    b.onclick = () => answer(b);
    $("options").append(b);
  });
  timeLeft = qTime;
  frozen = false;
  renderTimer();
  renderPowers();
  clearInterval(timerId);
  timerId = setInterval(() => {
    if (frozen) return;
    timeLeft--;
    renderTimer();
    if (timeLeft <= 3 && timeLeft > 0) Sfx.play("tick");
    if (timeLeft <= 0) answer(null);
  }, 1000);
}

function renderTimer() {
  $("timer").textContent = timeLeft;
  $("timer-ring").style.setProperty("--p", (timeLeft / qTime * 100) + "%");
  $("timer-ring").classList.toggle("low", timeLeft <= 5 && !frozen);
  $("timer-ring").classList.toggle("frozen", frozen);
}

const answered = () => [...$("options").children].some(b => b.disabled && !b.classList.contains("is-removed"));

function renderPowers() {
  const live = !answered();
  const options = [...$("options").children].filter(b => !b.classList.contains("is-removed"));
  $("powers").innerHTML = Object.entries(POWERS).map(([id, p]) => {
    const n = powers[id] || 0;
    const usable = live && n > 0 && !(id === "fifty" && options.length < 4) && !(id === "freeze" && frozen);
    return `<button type="button" class="power" data-power="${id}"${usable ? "" : " disabled"} title="${p.desc} (key ${p.key.toUpperCase()})">
      ${icon(p.icon, 15)}<span class="power__name">${p.name}</span><span class="power__count">${n}</span></button>`;
  }).join("") + `<span class="powers__hint">Earn one every ${POWER_EVERY} in a row</span>`;
  $("powers").querySelectorAll("[data-power]").forEach(b => { b.onclick = () => usePower(b.dataset.power); });
}

function usePower(id) {
  if (!powers[id] || answered()) return;
  if (id === "fifty") {
    const wrong = [...$("options").children].filter(b => b.dataset.correct !== "true" && !b.classList.contains("is-removed"));
    if (wrong.length < 2 || [...$("options").children].length - 2 < 2) return;
    shuffle(wrong).slice(0, 2).forEach(b => { b.classList.add("is-removed"); b.disabled = true; });
  } else if (id === "freeze") {
    if (frozen) return;
    frozen = true;
    renderTimer();
  } else if (id === "skip") {
    clearInterval(timerId);
    log.push({ q: deck[idx], ok: false, skipped: true });
    powers.skip--; powersUsed++;
    Sfx.play("click");
    idx++;
    if (mode === "sudden") deck.length > idx ? showQuestion() : finish();
    else idx < deck.length ? showQuestion() : finish();
    return;
  }
  powers[id]--; powersUsed++;
  Sfx.play("click");
  renderPowers();
}

function earnPower() {
  const open = Object.keys(POWERS).filter(id => (powers[id] || 0) < POWER_MAX);
  if (!open.length) return;
  const id = pick(open);
  powers[id] = (powers[id] || 0) + 1;
  toast(`Power-up earned: <b>${POWERS[id].name}</b>. ${POWERS[id].desc}.`, { icon: POWERS[id].icon, kind: "reward" });
}

function answer(btn) {
  clearInterval(timerId);
  const q = deck[idx];
  [...$("options").children].forEach(b => {
    b.disabled = true;
    if (b.dataset.correct === "true") b.classList.add("correct");
  });
  const ok = btn && btn.dataset.correct === "true";
  if (ok) {
    streak++;
    const mult = multiplier();
    const gained = Math.round((100 + timeLeft * 5) * mult);
    score += gained;
    Arcade.hit(8 + Math.min(streak, 10), btn);
    if (streak % POWER_EVERY === 0) earnPower();
    showFeedback($("feedback"), true, `<b>Correct: +${gained}</b>${mult > 1 ? ` (×${mult} multiplier)` : ""}<br>${escapeHtml(q.e)}`);
  } else {
    streak = 0;
    Arcade.miss();
    if (btn) btn.classList.add("wrong");
    showFeedback($("feedback"), false, `${btn ? "Not quite." : "Time's up."} The answer is <b>${escapeHtml(q.o[0])}</b>.<br>${escapeHtml(q.e)}`);
  }
  log.push({ q, ok });
  renderPowers();
  $("score").textContent = fmtNum(score);
  $("mult").textContent = "×" + multiplier();
  const over = (mode === "sudden" && !ok) || idx + 1 >= deck.length;
  if (mode === "sudden" && !ok) deck = deck.slice(0, idx + 1);
  $("next").classList.remove("hidden");
  $("next").innerHTML = `${over ? "See results" : "Next question"} ${icon("arrow", 16)}`;
  $("next").focus();
}

function finish() {
  $("play").classList.add("hidden");
  $("results").classList.remove("hidden");
  const right = log.filter(l => l.ok).length;
  const attempted = log.filter(l => !l.skipped).length || 1;
  const pct = Math.round(right / attempted * 100);
  const { record } = Arcade.finish("quiz", score, { xp: 20 });
  if (mode === "classic" && log.length >= 10 && right === log.length) Arcade.unlock("perfect-quiz");
  const skipped = log.length - log.filter(l => !l.skipped).length;
  showBest();
  const bestStreak = Math.max(0, ...streaks());
  renderResults($("results-summary"), {
    title: pct >= 80 ? "Outstanding" : pct >= 50 ? "Nice work" : "Keep practising",
    summary: mode === "sudden"
      ? `Sudden death: you survived <b>${right} question${right === 1 ? "" : "s"}</b>.`
      : `You got <b>${right} of ${log.length}</b> right${skipped ? ` and skipped ${skipped}` : ""}.${powersUsed ? ` You used ${powersUsed} power-up${powersUsed === 1 ? "" : "s"}.` : ""}`,
    stats: [
      ["Score", fmtNum(score), record ? "New best" : `Best ${fmtNum(getBest("quiz"))}`],
      ["Accuracy", pct + "%", `${right} of ${attempted} answered`],
      ["Best streak", String(bestStreak), "in a row"],
    ],
    actions: [
      { label: "Play again", primary: true, icon: "reset", onClick: start },
      { label: "Change topics", onClick: showSetup },
    ],
  });
  if (pct >= 80) confetti();
  const byTopic = {};
  log.forEach(({ q, ok }) => {
    byTopic[q.t] ??= [0, 0];
    byTopic[q.t][1]++;
    if (ok) byTopic[q.t][0]++;
  });
  $("breakdown").innerHTML = "<thead><tr><th>Spec</th><th>Topic</th><th>Correct</th></tr></thead><tbody>" +
    Object.keys(byTopic).sort().map(t => {
      const [r, n] = byTopic[t];
      const [cls, mark] = r / n >= 0.7 ? ["badge--success", "check"] : r / n >= 0.4 ? ["badge--warning", "circle-half"] : ["badge--danger", "alert"];
      return `<tr><td><span class="spec-tag">${t}</span></td><td>${TOPICS[t]}</td><td><span class="badge ${cls}">${icon(mark, 14)} ${r} of ${n}</span></td></tr>`;
    }).join("") + "</tbody>";
  const wrong = log.filter(l => !l.ok);
  $("review-card").classList.toggle("hidden", !wrong.length);
  $("review").innerHTML = wrong.map(({ q }) =>
    `<div class="item"><div class="item__main"><div class="item__title"><span class="spec-tag">${q.t}</span> ${escapeHtml(q.q)}</div>
     <div class="review__answer">${icon("check", 16)}<b>${escapeHtml(q.o[0])}</b></div><div class="item__meta">${escapeHtml(q.e)}</div></div></div>`).join("");
}

function streaks() {
  const out = [0];
  let run = 0;
  for (const l of log) { if (l.skipped) continue; run = l.ok ? run + 1 : 0; out.push(run); }
  return out;
}
