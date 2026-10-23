// Exam papers: pick questions from the bank (or have them picked), then print the paper and its
// mark scheme, or set the questions as homework for a class.
const { classes = [], sections = {}, levels = {} } = pageData();
const $ = id => document.getElementById(id);
const LABELS = "abcdefghij";
const byId = Object.fromEntries(EXAM_QUESTIONS.map(q => [q.id, q]));
const selected = new Set();
const minutesFor = marks => Math.round(marks * 90 / 80);
// "1 hour 30 minutes", as on a real cover.
const duration = min => [Math.floor(min / 60), min % 60].map((n, i) => n ? `${n} ${i ? "minute" : "hour"}${n === 1 ? "" : "s"}` : "").filter(Boolean).join(" ") || "0 minutes";

// The J277 component a paper is, from where its questions come from: Paper 1 (1.x), Paper 2 (2.x) or both.
const COMPONENTS = {
  1: { code: "J277/01", name: "Computer systems" },
  2: { code: "J277/02", name: "Computational thinking, algorithms and programming" },
};
function componentOf(qs) {
  const papers = [...new Set(qs.map(q => q.spec.charAt(0)))];
  if (papers.length === 1 && COMPONENTS[papers[0]]) return COMPONENTS[papers[0]];
  return { code: "J277/01 and J277/02", name: "Computer systems, and computational thinking, algorithms and programming" };
}
const plainText = html => { const d = document.createElement("div"); d.innerHTML = html; return d.textContent; };

const chosen = name => [...document.querySelectorAll(`[name=${name}]:checked`)].map(x => x.value);
const matches = () => {
  const codes = chosen("section"), lv = chosen("level").map(Number);
  return EXAM_QUESTIONS.filter(q => codes.includes(q.spec) && lv.includes(q.level));
};
// Papers run from Core to Challenge, then by section, like a real paper.
const ordered = list => list.slice().sort((a, b) => a.level - b.level || a.spec.localeCompare(b.spec));
const selectedQuestions = () => ordered([...selected].map(id => byId[id]).filter(Boolean));

function drawBank() {
  const list = ordered(matches());
  $("bank-sub").textContent = `${list.length} question${list.length === 1 ? "" : "s"} match your topics and levels. Tick the ones you want.`;
  $("bank").innerHTML = list.length ? list.map(q => {
    const first = plainText(q.context || q.parts[0].q);
    return `<li class="pq${selected.has(q.id) ? " is-selected" : ""}">
      <label class="pq__pick"><input type="checkbox" data-pick="${q.id}"${selected.has(q.id) ? " checked" : ""} aria-label="Use question ${q.id}"></label>
      <div class="pq__main">
        <div class="pq__head"><span class="spec-tag" title="${escapeHtml(sections[q.spec])}">${q.spec}</span>
          <span class="xlevel" data-level="${q.level}"><span class="xlevel__bars" aria-hidden="true"><i></i><i></i><i></i></span>${levels[q.level]}</span>
          <span class="pq__marks">${examMarks(q)} marks · ${q.parts.length} part${q.parts.length === 1 ? "" : "s"}</span></div>
        <p class="pq__text">${escapeHtml(first.length > 170 ? first.slice(0, 168) + "…" : first)}</p>
        <details class="pq__more"><summary>Preview</summary><ol class="pq__parts">${q.parts.map((p, i) => `<li><b>(${LABELS[i]})</b> ${p.q} <span class="muted">[${p.marks}]</span></li>`).join("")}</ol></details>
      </div></li>`;
  }).join("") : '<li class="empty empty--card card"><div class="empty__title">No questions match</div><div class="empty__body">Tick at least one topic and one level.</div></li>';
  $("bank").querySelectorAll("[data-pick]").forEach(box => box.onchange = () => {
    if (box.checked) selected.add(box.dataset.pick); else selected.delete(box.dataset.pick);
    box.closest(".pq").classList.toggle("is-selected", box.checked);
    drawSummary();
  });
}

function drawSummary() {
  const qs = selectedQuestions(), marks = qs.reduce((t, q) => t + examMarks(q), 0);
  $("sel-count").textContent = `${qs.length} question${qs.length === 1 ? "" : "s"} · ${marks} marks`;
  $("sel-meta").textContent = qs.length ? `${componentOf(qs).code} · About ${minutesFor(marks)} minutes · ${[...new Set(qs.map(q => q.spec))].sort().join(", ")}` : "Tick questions, or pick some for you";
  ["print-paper", "print-scheme", "set-homework"].forEach(id => { $(id).disabled = !qs.length; });
}

document.querySelectorAll("[name=section], [name=level]").forEach(box => box.onchange = drawBank);
document.querySelectorAll("[data-preset]").forEach(b => b.onclick = () => {
  document.querySelectorAll("[name=section]").forEach(box => { box.checked = b.dataset.preset === "all" || box.value.startsWith(b.dataset.preset); });
  drawBank();
});
$("clear-selection").onclick = () => { selected.clear(); drawBank(); drawSummary(); };

// Picks about the target marks: roughly 40% Core, 40% Higher and 20% Challenge, spread across the topics.
$("auto").onclick = () => {
  const pool = matches(), target = Number($("target").value);
  if (!pool.length) { toast("Tick at least one topic and one level first.", { kind: "error" }); return; }
  selected.clear();
  let marks = 0;
  const share = { 1: 0.4, 2: 0.4, 3: 0.2 };
  const fits = q => !selected.has(q.id) && marks + examMarks(q) <= target + 3;
  const fresh = q => ![...selected].some(id => byId[id].spec === q.spec);
  for (const lv of [3, 1, 2]) {
    let got = 0;
    for (const q of shuffle(pool.filter(x => x.level === lv)).sort((a, b) => fresh(b) - fresh(a))) {
      if (got >= target * share[lv] - 2) break;
      if (fits(q)) { selected.add(q.id); marks += examMarks(q); got += examMarks(q); }
    }
  }
  for (const q of shuffle(pool.slice()).sort((a, b) => fresh(b) - fresh(a))) {
    if (marks >= target - 3) break;
    if (fits(q)) { selected.add(q.id); marks += examMarks(q); }
  }
  drawBank(); drawSummary();
  toast(`Picked ${selected.size} questions worth ${marks} marks`, { icon: "check" });
};

// --- Printing -------------------------------------------------------------------------------------
const title = () => $("paper-title").value.trim() || "Computer Science practice paper";
const tableHTML = t => `<table><thead><tr>${t.head.map(h => `<th>${h}</th>`).join("")}</tr></thead><tbody>${t.rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
const lines = n => `<div class="ps-lines">${"<div></div>".repeat(n)}</div>`;

function answerSpace(p) {
  if (p.type === "mc" || p.type === "multi") {
    return `<div class="ps-note">${p.type === "mc" ? "Tick (✓) one box." : `Tick (✓) ${p.answers.length} boxes.`}</div>
      <ul class="ps-options">${p.options.map(o => `<li><span class="ps-box"></span>${o}</li>`).join("")}</ul>`;
  }
  if (p.type === "exact" || p.type === "number") return `<span class="ps-answer-line">&nbsp;</span>${p.unit ? ` ${p.unit}` : ""}${p.working ? lines(3) : ""}`;
  return lines(p.code ? p.marks * 2 + 3 : Math.max(2, p.marks * 2));
}

// The CSGame mark, drawn here (not the logo file) so it prints the same in dark mode.
const MARK = `<svg class="pc-logo__mark" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="ps-mark" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8b5cf6"/><stop offset="1" stop-color="#5b21b6"/></linearGradient></defs><rect width="64" height="64" rx="15" fill="url(#ps-mark)"/><polygon points="15,17 15,45 39,31" fill="#fff" stroke="#fff" stroke-width="6" stroke-linejoin="round"/><rect x="41" y="43" width="12" height="6" rx="2" fill="#34d399"/></svg>`;
const CALCULATOR = `<svg class="pc-calc" viewBox="0 0 64 80" aria-label="No calculators"><rect x="10" y="6" width="44" height="68" rx="5" fill="none" stroke="#000" stroke-width="3"/><rect x="16" y="12" width="32" height="13" fill="none" stroke="#000" stroke-width="2"/>${
  [0, 1, 2, 3].map(r => [0, 1, 2].map(c => `<rect x="${16 + c * 12}" y="${31 + r * 10}" width="8" height="6" fill="#000"/>`).join("")).join("")
}<path d="M4 4 60 76M60 4 4 76" stroke="#000" stroke-width="5" stroke-linecap="round"/></svg>`;
const boxes = n => `<span class="pc-digits">${"<span></span>".repeat(n)}</span>`;

// The front page, laid out like an OCR GCSE paper's.
function coverHTML(qs, marks) {
  const component = componentOf(qs);
  return `<section class="ps-cover">
    <div class="pc-logo">${MARK}<span class="pc-logo__word">CSGame</span></div>
    <div class="pc-course">GCSE (9–1) Computer Science</div>
    <div class="pc-component"><b>${component.code}</b> ${component.name}</div>
    <div class="pc-title">${escapeHtml(title())}</div>
    <div class="pc-time">Time allowed: ${duration(Math.max(5, Math.round(minutesFor(marks) / 5) * 5))}</div>
    <div class="pc-tools">
      <div class="pc-tools__box"><b>Do not use:</b><ul><li>a calculator</li></ul></div>
      ${CALCULATOR}
    </div>
    <div class="pc-candidate">
      <div class="pc-row"><span class="pc-label">First name</span><span></span></div>
      <div class="pc-row"><span class="pc-label">Last name</span><span></span></div>
      <div class="pc-row pc-row--numbers"><span class="pc-label">Centre number</span>${boxes(5)}<span class="pc-label">Candidate number</span>${boxes(4)}</div>
    </div>
    <div class="pc-section"><h2>INSTRUCTIONS</h2><ul>
      <li>Use black ink.</li>
      <li>Write your answer to each question in the space provided. If you need extra space use the lined page at the end of this booklet. The question numbers must be clearly shown.</li>
      <li>Answer <b>all</b> the questions.</li></ul></div>
    <div class="pc-section"><h2>INFORMATION</h2><ul>
      <li>The total mark for this paper is <b>${marks}</b>.</li>
      <li>The marks for each question are shown in brackets <b>[ ]</b>.</li>
      <li>This paper has <b>${qs.length}</b> question${qs.length === 1 ? "" : "s"}.</li></ul></div>
    <div class="pc-section"><h2>ADVICE</h2><ul>
      <li>Read each question carefully before you start your answer.</li></ul></div>
    <div class="pc-foot"><span>CSGame practice paper in the style of OCR GCSE (9–1) Computer Science J277. Not an OCR paper.</span><b>Turn over</b></div>
  </section>`;
}

function paperHTML() {
  const qs = selectedQuestions(), marks = qs.reduce((t, q) => t + examMarks(q), 0);
  return `<div class="ps-paper">
    ${coverHTML(qs, marks)}
    ${qs.map((q, n) => `<div class="ps-q">
      <div class="ps-q__num">${n + 1}</div>
      ${q.context ? `<p class="ps-q__context">${q.context}</p>` : ""}
      ${q.table ? tableHTML(q.table) : ""}
      ${q.code ? `<pre>${escapeHtml(q.code)}</pre>` : ""}
      ${q.parts.map((p, i) => `<div class="ps-part"><span class="ps-part__label">(${LABELS[i]})</span><div>${p.q}</div><span class="ps-part__marks">[${p.marks}]</span>
        <div class="ps-part__body">${answerSpace(p)}</div></div>`).join("")}
    </div>`).join("")}
    <div class="ps-total">END OF QUESTION PAPER</div>
    <section class="ps-extra">
      <h2>ADDITIONAL ANSWER SPACE</h2>
      <p>If additional space is required, you should use the following lined page. The question numbers must be clearly shown in the margin.</p>
      <div class="ps-extra__lines">${"<div></div>".repeat(30)}</div>
    </section>
  </div>`;
}

function schemeHTML() {
  const qs = selectedQuestions();
  const part = (p, label) => {
    let body;
    if (p.type === "mc") body = `<b>${p.options[p.answer]}</b>`;
    else if (p.type === "multi") body = `<b>${p.answers.map(j => p.options[j]).join("; ")}</b> <span class="ps-ms__note">1 mark for each correct box. No marks if more boxes are ticked than asked.</span>`;
    else if (p.type === "exact") body = `<b>${p.answers.map(escapeHtml).join(" or ")}</b>${p.norm === "rows" ? ' <span class="ps-ms__note">Marks shared across the rows.</span>' : ""}`;
    else if (p.type === "number") {
      body = `<b>${fmtNum(p.answer)}${p.unit ? " " + p.unit : ""}</b>${p.alt?.length ? ` (accept ${p.alt.map(fmtNum).join(" or ")}, using 1024)` : ""}
        ${p.working?.length ? `<ul>${p.working.map(w => `<li>${w} (1 mark)</li>`).join("")}<li>Correct final answer (1 mark)</li></ul>` : ""}`;
    } else {
      body = `<span class="ps-ms__note">${p.points.length > p.marks ? `1 mark for each point, up to ${p.marks}.` : "1 mark for each point."}</span>
        <ul>${p.points.map(([t]) => `<li>${t}</li>`).join("")}</ul>
        ${p.bands ? `<div class="ps-ms__note">Marked by level: ${p.bands.map(([b, d]) => `<b>${b}</b>: ${d}`).join(" ")}</div>` : ""}
        ${p.model ? `<pre>${escapeHtml(p.model)}</pre>` : ""}`;
    }
    return `<div class="ps-ms__part"><b>(${label})</b> [${p.marks}] ${body}${p.why ? `<div class="ps-ms__note">${p.why}</div>` : ""}</div>`;
  };
  const component = componentOf(qs);
  return `<div class="ps-paper"><h1>Mark scheme: ${escapeHtml(title())}</h1>
    <p class="ps-sub">GCSE (9–1) Computer Science · <b>${component.code}</b> ${component.name}</p>
    <p class="ps-sub">Total: ${qs.reduce((t, q) => t + examMarks(q), 0)} marks. Accept answers that make the same point in different words.</p>
    ${qs.map((q, n) => `<div class="ps-q"><div class="ps-q__num">${n + 1} <span class="ps-ms__note">(${q.spec} ${escapeHtml(sections[q.spec])} · ${levels[q.level]})</span></div>
      ${q.parts.map((p, i) => part(p, LABELS[i])).join("")}</div>`).join("")}
  </div>`;
}

// The print title is also the name a saved PDF gets, e.g. "J277-02 Computer Science practice paper".
const fileTitle = () => `${componentOf(selectedQuestions()).code.replace(/\//g, "-").replace(" and J277-", " and ")} ${title()}`;
$("print-paper").onclick = () => printSheet(paperHTML(), fileTitle());
$("print-scheme").onclick = () => printSheet(schemeHTML(), `${fileTitle()} – mark scheme`);

// --- Setting the paper as homework ---------------------------------------------------------------
$("set-homework").onclick = async () => {
  const qs = selectedQuestions();
  if (!classes.length) { toast("Create a class first, from your dashboard.", { kind: "error" }); return; }
  if (qs.length > 30) { toast("Homework can have up to 30 questions. Untick a few.", { kind: "error" }); return; }
  const week = new Date(Date.now() + 7 * 864e5).toLocaleDateString("en-CA");
  const made = await openModal({
    title: "Set as homework",
    sub: `${qs.length} questions · ${qs.reduce((t, q) => t + examMarks(q), 0)} marks. Students answer them online in exam practice, and you see their marks.`,
    body: `<label class="field"><span class="field__label">Class</span><select class="select" name="cls">${classes.map(c => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join("")}</select></label>
      <label class="field"><span class="field__label">Due date</span><input class="input" type="date" name="due" value="${week}" min="${new Date().toLocaleDateString("en-CA")}"></label>
      <label class="field"><span class="field__label">Title</span><input class="input" name="hwtitle" maxlength="120" value="${escapeHtml(title())}"></label>`,
    actions: [{ label: "Cancel", value: null }, { label: "Set homework", primary: true, onClick: f =>
      Api.call("POST", `/api/classes/${encodeURIComponent(f.cls.value)}/assignments`, {
        kind: "exam", details: { questions: qs.map(q => q.id) }, title: f.hwtitle.value,
        dueAt: f.due.value ? new Date(`${f.due.value}T23:59:00`).getTime() : null,
      }).then(a => ({ ...a, className: f.cls.selectedOptions[0].textContent })) }],
  });
  if (made) toast(`Set for ${escapeHtml(made.className)}: <b>${escapeHtml(made.title)}</b>`, { icon: "calendar-check", ms: 5000 });
};

drawBank();
drawSummary();
