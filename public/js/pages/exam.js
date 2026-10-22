// Exam practice: OCR-style questions, marked automatically where the answer is exact and
// self-marked against the mark scheme where it isn't. Each question's best mark is kept in
// the profile (profile.exam[id]), so progress follows a signed-in student between devices.
const $ = id => document.getElementById(id);
const XP_PER_MARK = 4;
const MOCK_BADGE_PCT = 80;
const LABELS = "abcdefghij";
const byId = Object.fromEntries(EXAM_QUESTIONS.map(q => [q.id, q]));
const sections = code => EXAM_QUESTIONS.filter(q => q.spec === code);

let session = null, timerId = 0;
let mockLength = 30;

// --- Progress ------------------------------------------------------------------------------
const bests = () => Profile.get().exam || {};
const bestFor = q => Math.min(examMarks(q), Number(bests()[q.id]) || 0);
function saveBest(q, got) {
  const p = Profile.get();
  p.exam = p.exam || {};
  if (got > (Number(p.exam[q.id]) || 0)) { p.exam[q.id] = got; Profile.save(); }
}

function drawProgress() {
  let got = 0, max = 0;
  document.querySelectorAll("[data-section]").forEach(el => {
    const qs = sections(el.dataset.section);
    const g = qs.reduce((t, q) => t + bestFor(q), 0), m = qs.reduce((t, q) => t + examMarks(q), 0);
    got += g; max += m;
    el.querySelector("[data-section-marks]").textContent = `${g} / ${m} marks`;
    el.querySelector("[data-section-bar]").style.width = `${m ? Math.round((g / m) * 100) : 0}%`;
    el.classList.toggle("is-complete", g === m && m > 0);
  });
  $("overall").textContent = `${fmtNum(got)} of ${fmtNum(max)} marks earned`;
  const best = Profile.get().stats?.["exam-mock-best"];
  $("mock-best").textContent = best ? `Your best mini mock: ${best}%` : "";
}

// --- Choosing what to practise --------------------------------------------------------------------
document.querySelectorAll("[data-section]").forEach(el => { el.onclick = () => startTopic([el.dataset.section]); });
document.querySelectorAll("[data-preset]").forEach(el => {
  el.onclick = () => startTopic(Object.keys(SPEC_SECTIONS).filter(c => el.dataset.preset === "all" || c.startsWith(el.dataset.preset)));
});
document.querySelectorAll("[data-mock]").forEach(el => { el.onclick = () => startMock(el.dataset.mock); });
$("mode").onclick = e => {
  const b = e.target.closest("[data-mode]");
  if (!b) return;
  [...$("mode").children].forEach(x => x.setAttribute("aria-selected", String(x === b)));
  $("topic-panel").classList.toggle("hidden", b.dataset.mode !== "topic");
  $("mock-panel").classList.toggle("hidden", b.dataset.mode !== "mock");
};
$("mock-length").onclick = e => {
  const b = e.target.closest("[data-length]");
  if (!b) return;
  mockLength = Number(b.dataset.length);
  [...$("mock-length").children].forEach(x => x.setAttribute("aria-pressed", String(x === b)));
  document.querySelectorAll("[data-mock-time]").forEach(el => { el.textContent = `About ${mockLength} marks · ${minutesFor(mockLength)} minutes`; });
};
// OCR papers give 90 minutes for 80 marks.
const minutesFor = marks => Math.round(marks * 90 / 80);

// Questions not yet answered come first, then the ones with the lowest best mark.
function order(qs) {
  return shuffle(qs.slice()).sort((a, b) => bestFor(a) / examMarks(a) - bestFor(b) / examMarks(b));
}

function startTopic(codes) {
  const qs = order(EXAM_QUESTIONS.filter(q => codes.includes(q.spec)));
  const label = codes.length === 1 ? `${codes[0]} ${SPEC_SECTIONS[codes[0]]}` : codes.length === Object.keys(SPEC_SECTIONS).length ? "All topics" : codes[0].startsWith("1") ? "Paper 1 topics" : "Paper 2 topics";
  begin({ mode: "topic", label, questions: qs });
}

// A mock takes one question from as many sections as it can, until it has about the right number of marks.
function startMock(paper) {
  const pool = EXAM_QUESTIONS.filter(q => q.spec.startsWith(paper));
  const picked = [];
  let marks = 0;
  for (let round = 0; round < 3 && marks < mockLength - 4; round++) {
    for (const code of shuffle([...new Set(pool.map(q => q.spec))])) {
      const options = shuffle(pool.filter(q => q.spec === code && !picked.includes(q)));
      const q = options.find(x => marks + examMarks(x) <= mockLength + 3);
      if (q && marks < mockLength - 4) { picked.push(q); marks += examMarks(q); }
    }
  }
  picked.sort((a, b) => a.spec.localeCompare(b.spec));
  begin({ mode: "mock", label: `Paper ${paper} mini mock`, questions: picked, minutes: minutesFor(marks) });
}

function begin({ mode, label, questions, minutes = 0 }) {
  session = { mode, label, questions, index: 0, results: {}, started: Date.now(), deadline: minutes ? Date.now() + minutes * 60000 : 0, timeUp: false };
  $("home").classList.add("hidden");
  $("results").classList.add("hidden");
  $("play").classList.remove("hidden");
  $("bar-label").textContent = label;
  $("timer").classList.toggle("hidden", !minutes);
  clearInterval(timerId);
  if (minutes) { tick(); timerId = setInterval(tick, 1000); }
  showQuestion();
  window.scrollTo({ top: 0 });
}

function tick() {
  const left = Math.max(0, Math.round((session.deadline - Date.now()) / 1000));
  $("timer-text").textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
  $("timer").classList.toggle("is-low", left <= 120);
  if (!left && !session.timeUp) {
    session.timeUp = true;
    clearInterval(timerId);
    toast("Time's up. Finish marking your answers to see your result.", { icon: "clock", kind: "info", ms: 5000 });
  }
}

// --- One question ------------------------------------------------------------------------------
function showQuestion() {
  const q = session.questions[session.index];
  session.results[q.id] ??= { parts: q.parts.map(() => ({ done: false, got: 0 })) };
  const total = session.questions.length;
  $("bar-count").textContent = `Question ${session.index + 1} of ${total}`;
  drawTally();
  const table = q.table ? `<div class="table-wrap xq__table"><table class="table"><thead><tr>${q.table.head.map(h => `<th>${h}</th>`).join("")}</tr></thead>
    <tbody>${q.table.rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : "";
  $("question").innerHTML = `
    <div class="xq__head">
      <h2 class="xq__title">Question ${session.index + 1}</h2>
      <span class="spec-tag" title="OCR J277 ${q.spec} ${escapeHtml(SPEC_SECTIONS[q.spec])}">${q.spec}</span>
      <span class="xq__topic">${escapeHtml(SPEC_SECTIONS[q.spec])}</span>
      <span class="spacer"></span><span class="xq__total" id="q-total">${examMarks(q)} marks</span>
    </div>
    ${q.context ? `<p class="xq__context">${q.context}</p>` : ""}${table}
    ${q.code ? `<pre class="code xq__code">${escapeHtml(q.code)}</pre>` : ""}
    <ol class="xq__parts">${q.parts.map((p, i) => partHTML(p, i)).join("")}</ol>`;
  q.parts.forEach((p, i) => wirePart(q, p, i));
  $("next").classList.add("hidden");
  $("question").querySelector("input, textarea, .option")?.focus({ preventScroll: true });
}

function partHTML(p, i) {
  const head = `<div class="xpart__head"><span class="xpart__label">(${LABELS[i]})</span><div class="xpart__q">${p.q}</div>
    <span class="xpart__marks" data-marks>[${p.marks} mark${p.marks === 1 ? "" : "s"}]</span></div>`;
  let body = "";
  if (p.type === "mc" || p.type === "multi") {
    body = `<div class="xpart__options" role="group">${p.options.map((o, j) =>
      `<button type="button" class="option xpart__option" data-option="${j}" aria-pressed="false"><span class="xpart__box" aria-hidden="true"></span><span>${o}</span></button>`).join("")}</div>
      <div class="xpart__actions"><button type="button" class="btn btn--primary btn--sm" data-check disabled>Check answer</button>
      ${p.type === "multi" ? `<span class="muted t-footnote">Tick ${p.answers.length}</span>` : ""}</div>`;
  } else if (p.type === "exact" || p.type === "number") {
    body = `<div class="xpart__answer"><input class="input${p.mono ? " input--mono" : ""}" data-input autocomplete="off" spellcheck="false" placeholder="${escapeHtml(p.placeholder || "Your answer")}" aria-label="Answer to part (${LABELS[i]})">
      ${p.unit ? `<span class="xpart__unit">${p.unit}</span>` : ""}
      <button type="button" class="btn btn--primary btn--sm" data-check>Check answer</button></div>`;
  } else {
    body = `<textarea class="textarea${p.code ? " input--mono" : ""}" data-input rows="${p.code ? 6 : Math.min(7, 2 + p.marks)}" spellcheck="${!p.code}" placeholder="${p.code ? "Write your code here (OCR Exam Reference Language or Python)" : "Write your answer"}" aria-label="Answer to part (${LABELS[i]})"></textarea>
      <div class="xpart__actions"><button type="button" class="btn btn--primary btn--sm" data-check>Mark my answer</button><span class="muted t-footnote">Then compare it with the mark scheme</span></div>`;
  }
  return `<li class="xpart" data-part="${i}" data-type="${p.type}">${head}${body}<div class="xpart__scheme hidden" data-scheme></div><div class="feedback" data-feedback aria-live="polite"></div></li>`;
}

function wirePart(q, p, i) {
  const el = $("question").querySelector(`[data-part="${i}"]`);
  const check = el.querySelector("[data-check]");
  const input = el.querySelector("[data-input]");
  if (p.type === "mc" || p.type === "multi") {
    const opts = [...el.querySelectorAll("[data-option]")];
    opts.forEach(b => b.onclick = () => {
      if (p.type === "mc") opts.forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      else b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true"));
      const n = opts.filter(x => x.getAttribute("aria-pressed") === "true").length;
      check.disabled = p.type === "mc" ? n !== 1 : n !== p.answers.length;
      Sfx.play("click");
    });
  }
  if (input && input.tagName === "INPUT") input.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); check.click(); } });
  check.onclick = () => {
    if (p.type === "written") return showScheme(q, p, i, el);
    if ((p.type === "exact" || p.type === "number") && !input.value.trim()) { input.focus(); return; }
    const got = autoMark(p, el);
    if (p.type === "number" && got < p.marks && p.working?.length) return showWorking(q, p, i, el);
    finishPart(q, p, i, el, got);
  };
}

// --- Marking ----------------------------------------------------------------------------------------
const norm = s => String(s).toUpperCase().replace(/\s+/g, "").replace(/\.$/, "");
const numbersIn = s => (String(s).match(/-?\d+(\.\d+)?/g) || []).join(",");

function autoMark(p, el) {
  if (p.type === "mc" || p.type === "multi") {
    const chosen = [...el.querySelectorAll("[data-option]")].filter(b => b.getAttribute("aria-pressed") === "true").map(b => Number(b.dataset.option));
    el.querySelectorAll("[data-option]").forEach(b => {
      const j = Number(b.dataset.option), right = p.type === "mc" ? j === p.answer : p.answers.includes(j);
      if (right) b.classList.add("correct");
      else if (chosen.includes(j)) b.classList.add("wrong");
    });
    if (p.type === "mc") return chosen[0] === p.answer ? p.marks : 0;
    return Math.min(p.marks, chosen.filter(j => p.answers.includes(j)).length);
  }
  const value = el.querySelector("[data-input]").value;
  if (p.type === "number") {
    const x = parseFloat(value.replace(/,/g, "").replace(/\s/g, ""));
    const tol = p.tol ?? 0.001;
    return [p.answer, ...(p.alt || [])].some(a => Math.abs(x - a) <= tol) ? p.marks : 0;
  }
  if (p.norm === "list") return p.answers.some(a => numbersIn(a) === numbersIn(value)) ? p.marks : 0;
  if (p.norm === "rows") {
    const want = p.answers[0], have = value.replace(/[^01]/g, "");
    const right = [...want].filter((c, k) => have[k] === c).length;
    return have.length === want.length ? Math.floor((right * p.marks) / want.length) : 0;
  }
  return p.answers.some(a => norm(a) === norm(value)) ? p.marks : 0;
}

// A wrong final answer can still earn method marks for working the student wrote down.
function showWorking(q, p, i, el) {
  lock(el);
  const box = el.querySelector("[data-scheme]");
  box.classList.remove("hidden");
  box.innerHTML = `<div class="xscheme__title">${icon("info", 15)} That isn't the final answer. Which steps of the method did you get right?</div>
    ${checklist(p.working.map(t => [t, []]), "")}
    <div class="xpart__actions"><button type="button" class="btn btn--primary btn--sm" data-save>Save marks</button><span class="muted t-footnote" data-claim>0 / ${p.marks - 1} method marks</span></div>`;
  wireChecklist(box, p.marks - 1, got => finishPart(q, p, i, el, got));
}

function showScheme(q, p, i, el) {
  const answer = el.querySelector("[data-input]").value;
  lock(el);
  const box = el.querySelector("[data-scheme]");
  box.classList.remove("hidden");
  const rule = p.points.length > p.marks ? `1 mark for each point, up to ${p.marks}` : `1 mark for each point`;
  box.innerHTML = `<div class="xscheme__title">${icon("clipboard", 15)} Mark scheme <span class="muted">· ${rule}</span></div>
    <p class="xscheme__hint">Tick each point your answer makes. Points marked <span class="xscheme__seen-chip">${icon("eye", 12)} mentioned</span> use words from your answer, but only tick them if you really made the point.</p>
    ${checklist(p.points, answer)}
    ${p.model ? `<div class="xscheme__model"><div class="xscheme__label">A model answer</div><pre class="code">${escapeHtml(p.model)}</pre></div>` : ""}
    ${p.tip ? `<p class="xscheme__tip">${icon("lightbulb", 14)} <span>${p.tip}</span></p>` : ""}
    <div class="xpart__actions"><button type="button" class="btn btn--primary btn--sm" data-save>Save marks</button><span class="muted t-footnote" data-claim>0 / ${p.marks} marks</span></div>`;
  wireChecklist(box, p.marks, got => finishPart(q, p, i, el, got));
}

function mentions(answer, keywords) {
  const a = answer.toLowerCase();
  return keywords.some(k => {
    const kw = k.toLowerCase();
    if (!/^[a-z0-9]/.test(kw)) return a.includes(kw);
    return new RegExp("(?:^|[^a-z0-9])" + kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).test(a);
  });
}

function checklist(points, answer) {
  return `<ul class="xscheme__points">${points.map(([text, keys], k) => {
    const seen = answer && keys.length && mentions(answer, keys);
    return `<li><label class="xscheme__point${seen ? " is-seen" : ""}"><input type="checkbox" data-point="${k}"><span>${text}</span>${seen ? `<span class="xscheme__seen-chip">${icon("eye", 12)} mentioned</span>` : ""}</label></li>`;
  }).join("")}</ul>`;
}

function wireChecklist(box, max, done) {
  const boxes = [...box.querySelectorAll("[data-point]")];
  const claimed = () => Math.min(max, boxes.filter(b => b.checked).length);
  const claimText = box.querySelector("[data-claim]");
  const unit = claimText.textContent.replace(/^[\d\s/]+/, "");
  boxes.forEach(b => b.onchange = () => { claimText.textContent = `${claimed()} / ${max} ${unit}`; });
  box.querySelector("[data-save]").onclick = () => { boxes.forEach(b => b.disabled = true); box.querySelector("[data-save]").remove(); done(claimed()); };
}

function lock(el) {
  el.querySelectorAll("[data-option], [data-input]").forEach(x => { x.disabled = true; });
  el.querySelector("[data-check]")?.remove();
  el.querySelectorAll(":scope > .xpart__actions").forEach(x => x.remove());
}

function finishPart(q, p, i, el, got) {
  lock(el);
  const r = session.results[q.id];
  r.parts[i] = { done: true, got };
  el.classList.add("is-done");
  el.querySelector("[data-marks]").innerHTML = `<b class="${got === p.marks ? "is-full" : got ? "is-part" : "is-zero"}">${got}</b> / ${p.marks}`;
  if (p.type !== "written" && !(p.type === "number" && p.working?.length && got < p.marks)) {
    const kind = got === p.marks ? true : got ? "warn" : false;
    const answer = p.type === "mc" ? p.options[p.answer] : p.type === "multi" ? p.answers.map(j => p.options[j]).join("; ") : p.type === "number" ? `${fmtNum(p.answer)}${p.unit ? " " + p.unit : ""}` : p.answers[0];
    showFeedback(el.querySelector("[data-feedback]"), kind,
      `<b>${got === p.marks ? "Correct" : got ? "Partly right" : "Not quite"}: ${got} / ${p.marks}.</b> ${got === p.marks ? "" : `The answer is <b>${answer}</b>. `}${p.why || ""}`);
  } else if (p.type === "number") {
    showFeedback(el.querySelector("[data-feedback]"), got ? "warn" : false, `<b>${got} / ${p.marks}.</b> The answer is <b>${fmtNum(p.answer)}${p.unit ? " " + p.unit : ""}</b>. ${p.why || ""}`);
  }
  if (got) {
    Sfx.play(got === p.marks ? "correct" : "click");
    Arcade.xp(got * XP_PER_MARK, el.querySelector("[data-marks]"));
    Arcade._emit("exam", { marks: got });
  } else Sfx.play("wrong");
  const sum = r.parts.reduce((t, x) => t + x.got, 0);
  saveBest(q, sum);
  drawTally();
  if (r.parts.every(x => x.done)) questionDone(q, sum);
}

function questionDone(q, sum) {
  const max = examMarks(q);
  $("q-total").innerHTML = `<b>${sum}</b> / ${max} marks`;
  if (sum === max && max >= 4) Arcade.unlock("full-marks");
  const last = session.index === session.questions.length - 1;
  $("next").innerHTML = last ? `See your results ${icon("arrow", 16)}` : `Next question ${icon("arrow", 16)}`;
  $("next").classList.remove("hidden");
  $("next").focus({ preventScroll: true });
}

// Marks so far: in a mock every question counts in full; in practice only what's been answered.
function tally() {
  let got = 0, max = 0;
  for (const q of session.questions) {
    const r = session.results[q.id];
    if (!r && session.mode === "topic") continue;
    q.parts.forEach((p, i) => {
      const x = r?.parts[i];
      if (x?.done || session.mode === "mock") { max += p.marks; got += x?.got || 0; }
    });
  }
  return { got, max };
}
function drawTally() {
  const { got, max } = tally();
  $("bar-marks").textContent = `${got} / ${max} marks`;
}

$("next").onclick = () => {
  if (session.index < session.questions.length - 1) { session.index++; showQuestion(); window.scrollTo({ top: 0, behavior: "smooth" }); }
  else showResults();
};
$("skip").onclick = () => {
  if (session.index < session.questions.length - 1) { session.index++; showQuestion(); window.scrollTo({ top: 0, behavior: "smooth" }); }
  else showResults();
};
$("end").onclick = () => showResults();

// --- Results ----------------------------------------------------------------------------------------
function gamesFor(code) {
  return GAMES.filter(g => {
    const [a, b = a] = String(g.spec).split("–");
    return /^\d/.test(a) && code >= a && code <= b && a[0] === code[0];
  });
}

function showResults() {
  clearInterval(timerId);
  const { got, max } = tally();
  const pct = max ? Math.round((got / max) * 100) : 0;
  const answered = session.questions.filter(q => session.results[q.id]?.parts.some(x => x.done)).length;
  const minutes = Math.max(1, Math.round((Date.now() - session.started) / 60000));
  if (session.mode === "mock" && max) {
    const p = Profile.get();
    p.stats["exam-mock-best"] = Math.max(p.stats["exam-mock-best"] || 0, pct);
    Profile.save();
    if (pct >= MOCK_BADGE_PCT) Arcade.unlock("mock-ace");
    if (pct >= MOCK_BADGE_PCT) confetti();
  }
  // Marks by section, weakest first.
  const by = {};
  for (const q of session.questions) {
    const r = session.results[q.id];
    q.parts.forEach((p, i) => {
      const x = r?.parts[i];
      if (!x?.done && session.mode !== "mock") return;
      by[q.spec] ??= { got: 0, max: 0 };
      by[q.spec].max += p.marks; by[q.spec].got += x?.got || 0;
    });
  }
  const rows = Object.entries(by).sort((a, b) => a[1].got / a[1].max - b[1].got / b[1].max);

  $("play").classList.add("hidden");
  const panel = renderResults($("results"), {
    title: !max ? "No answers yet" : pct >= 80 ? "Excellent work" : pct >= 50 ? "Good progress" : "Keep practising",
    summary: max ? `You scored <b>${got} out of ${max} marks</b> on ${answered} question${answered === 1 ? "" : "s"} of ${escapeHtml(session.label)}.` : "Answer a question to see how you're doing.",
    stats: [["Marks", `${got} / ${max}`], ["Score", `${pct}%`], ["Time", `${minutes} min`]],
    actions: [
      { label: "Practise again", primary: true, icon: "reset", onClick: () => (session.mode === "mock" ? startMock(session.label.match(/Paper (\d)/)[1]) : startTopic([...new Set(session.questions.map(q => q.spec))])) },
      { label: "Choose another topic", onClick: goHome },
    ],
  });
  if (rows.length) {
    panel.insertAdjacentHTML("beforeend", `<div class="xresults">
      <h3 class="xresults__title">Marks by topic</h3>
      <ul class="xresults__rows">${rows.map(([code, s]) => {
        const p = Math.round((s.got / s.max) * 100);
        const games = p < 70 ? gamesFor(code).slice(0, 2) : [];
        return `<li class="xresults__row"><span class="spec-tag">${code}</span><span class="xresults__name">${escapeHtml(SPEC_SECTIONS[code])}</span>
          <div class="progress progress--sm xresults__bar"><div style="width:${p}%"></div></div><b class="xresults__marks">${s.got} / ${s.max}</b>
          ${games.length ? `<span class="xresults__revise">Revise with ${games.map(g => `<a class="link" href="${g.href}">${escapeHtml(g.name)}</a>`).join(" or ")}</span>` : ""}</li>`;
      }).join("")}</ul></div>`);
  }
  drawProgress();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function goHome() {
  clearInterval(timerId);
  session = null;
  $("play").classList.add("hidden");
  $("results").classList.add("hidden");
  $("home").classList.remove("hidden");
  drawProgress();
}

drawProgress();
