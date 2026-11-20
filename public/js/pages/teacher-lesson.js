// The lesson editor. The server renders the lesson and the teacher's classes into the page.
const root = document.getElementById("editor-root");
const { lesson: initialLesson, classes, topics: TOPICS } = pageData();
const lessonId = initialLesson.id;
let lesson = initialLesson, dirty = false;
const TYPE_LABELS = { text: "📝 Text", example: "▶ Example", exercise: "🧩 Exercise", question: "❓ Quick check" };

function markDirty() {
  dirty = true;
  const s = document.getElementById("save-state");
  if (s) { s.className = "badge badge--warning"; s.textContent = "● Unsaved changes"; }
}
window.addEventListener("beforeunload", e => { if (dirty) { e.preventDefault(); e.returnValue = ""; } });
document.addEventListener("keydown", e => { if ((e.ctrlKey || e.metaKey) && e.key === "s") { e.preventDefault(); save(); } });

function init() {
  render();
}

function render() {
  root.innerHTML = `
    <div class="card">
      <div class="card__title mb-2">Lesson details</div>
      <div class="vstack">
        <label class="field"><span class="field__label">Title</span><input class="input" id="f-title" maxlength="120"></label>
        <label class="field"><span class="field__label">Summary</span><input class="input" id="f-summary" maxlength="500" placeholder="One line about what students will learn"></label>
        <label class="field"><span class="field__label">Specification section</span>
          <select class="select" id="f-spec"><option value="">None</option>${Object.entries(TOPICS).map(([c, n]) => `<option value="${c}">${c} ${n}</option>`).join("")}</select></label>
        <div class="field"><span class="field__label">Set for these classes</span>
          ${classes.length ? `<div class="class-checks">${classes.map(c => `<label><input type="checkbox" value="${c.id}" ${lesson.classIds.includes(c.id) ? "checked" : ""}> ${escapeHtml(c.name)}</label>`).join("")}</div>`
            : `<span class="field__hint">You don't have any classes yet. <a href="/teacher" style="text-decoration:underline">Create one</a> to set this lesson.</span>`}</div>
        <label class="switch"><input type="checkbox" id="f-published" ${lesson.published ? "checked" : ""}> Published <span class="muted t-footnote" style="font-weight:500">– students in the selected classes can see it</span></label>
      </div>
    </div>
    <div class="pane-head"><div class="pane-head__title">Sections</div><div class="pane-head__actions"><span class="muted t-footnote">Text supports **bold**, \`code\`, lists and \`\`\`code blocks\`\`\`.</span></div></div>
    <div id="sections" class="vstack"></div>
    <div class="add-bar">
      ${Object.entries(TYPE_LABELS).map(([type, label]) => `<button class="create-card" data-add="${type}"><span class="create-card__icon">${icon("plus", 16)}</span><span class="create-card__title" style="font-size:14px">${label}</span></button>`).join("")}
    </div>
    <div class="savebar">
      <span class="badge badge--success" id="save-state">✓ Saved</span>
      <span class="spacer"></span>
      <button class="btn btn--ghost" id="preview">${icon("eye", 16)} Preview</button>
      <button class="btn btn--primary" id="save">Save lesson</button>
    </div>`;
  const title = document.getElementById("f-title"), summary = document.getElementById("f-summary"), spec = document.getElementById("f-spec");
  title.value = lesson.title; summary.value = lesson.summary; spec.value = lesson.spec || "";
    title.oninput = () => { lesson.title = title.value; document.getElementById("title-display").textContent = title.value || "Untitled lesson"; markDirty(); };
  summary.oninput = () => { lesson.summary = summary.value; markDirty(); };
  spec.onchange = () => { lesson.spec = spec.value; markDirty(); };
  document.getElementById("f-published").onchange = e => { lesson.published = e.target.checked; markDirty(); };
  root.querySelectorAll(".class-checks input").forEach(cb => cb.onchange = () => {
    lesson.classIds = [...root.querySelectorAll(".class-checks input:checked")].map(x => x.value);
    markDirty();
  });
  root.querySelectorAll("[data-add]").forEach(b => b.onclick = () => addSection(b.dataset.add));
  document.getElementById("save").onclick = save;
  document.getElementById("preview").onclick = preview;
  renderSections();
  if (dirty) markDirty();
  watchSavebar();
}

// The Save bar keeps to the bottom of the screen, so Bit's button and toasts move up to sit above it
// (fit.css) by however tall it is: taller on a phone, where its buttons wrap.
let savebarWatch = null;
function watchSavebar() {
  const bar = root.querySelector(".savebar");
  savebarWatch?.disconnect();
  if (!bar || !("ResizeObserver" in window)) return;
  savebarWatch = new ResizeObserver(() => document.documentElement.style.setProperty("--savebar-h", `${Math.ceil(bar.offsetHeight)}px`));
  savebarWatch.observe(bar);
}

function addSection(type) {
  const blank = {
    text: { type, body: "" },
    example: { type, title: "", code: 'print("Hello!")\n' },
    exercise: { type, title: "", prompt: "", starter: "", solution: "", hint: "", tests: [{ input: "", expected: "" }] },
    question: { type, question: "", options: ["", ""], answer: 0, explanation: "" },
  }[type];
  blank.id = Math.random().toString(36).slice(2, 10);
  lesson.sections.push(blank);
  markDirty();
  renderSections();
  document.getElementById("sec-" + (lesson.sections.length - 1))?.scrollIntoView({ behavior: "smooth", block: "center" });
}

function renderSections() {
  const box = document.getElementById("sections");
  box.innerHTML = "";
  if (!lesson.sections.length) {
    box.innerHTML = `<div class="empty" style="padding:36px"><div class="empty__title">No sections yet</div><div class="empty__body" style="margin-bottom:0">Add text to explain an idea, an example students can run, an exercise to mark, or a quick multiple-choice check.</div></div>`;
  }
  let taskNo = 0;
  lesson.sections.forEach((s, i) => {
    const card = document.createElement("section");
    card.className = "card";
    card.id = "sec-" + i;
    if (s.type === "exercise") taskNo++;
    card.innerHTML = `<div class="sec-head">
        <span class="badge badge--accent">${TYPE_LABELS[s.type]}${s.type === "exercise" ? " " + taskNo : ""}</span><span class="spacer"></span>
        <button class="icon-btn" data-move="-1" title="Move up" aria-label="Move section up" ${i === 0 ? "disabled" : ""}>${icon("up")}</button>
        <button class="icon-btn" data-move="1" title="Move down" aria-label="Move section down" ${i === lesson.sections.length - 1 ? "disabled" : ""}>${icon("down")}</button>
        <button class="icon-btn icon-btn--danger" data-remove title="Delete section" aria-label="Delete section">${icon("trash")}</button>
      </div><div class="sec-body"></div>`;
    box.append(card);
    const body = card.querySelector(".sec-body");
    card.querySelector('[data-move="-1"]').onclick = () => move(i, -1);
    card.querySelector('[data-move="1"]').onclick = () => move(i, 1);
    card.querySelector("[data-remove]").onclick = async () => {
      if (!await confirmDialog("Delete this section?", "Any student progress on it will no longer count.")) return;
      lesson.sections.splice(i, 1);
      markDirty();
      renderSections();
    };
    ({ text: textSection, example: exampleSection, exercise: exerciseSection, question: questionSection })[s.type](body, s);
  });
}

function move(i, dir) {
  const j = i + dir;
  [lesson.sections[i], lesson.sections[j]] = [lesson.sections[j], lesson.sections[i]];
  markDirty();
  renderSections();
}

function field(label, html, hint = "") {
  return `<label class="field"><span class="field__label">${label}</span>${html}${hint ? `<span class="field__hint">${hint}</span>` : ""}</label>`;
}

function bindText(el, s, key) {
  el.value = s[key] ?? "";
  el.addEventListener("input", () => { s[key] = el.value; markDirty(); });
}

function codeField(container, label, s, key, hint) {
  const wrap = document.createElement("div");
  wrap.className = "field";
  wrap.innerHTML = `<span class="field__label">${label}</span><div class="ed"></div>${hint ? `<span class="field__hint">${hint}</span>` : ""}`;
  container.append(wrap);
  createEditor(wrap.querySelector(".ed"), { value: s[key] ?? "", minLines: 4, label, onChange: v => { s[key] = v; markDirty(); } });
}

function textSection(body, s) {
  body.innerHTML = field("Text", `<textarea class="textarea" rows="7" placeholder="## Heading&#10;Explain the idea here…"></textarea>`) +
    `<details class="disclosure"><summary>Preview</summary><div class="disclosure__body prose" data-preview></div></details>`;
  const ta = body.querySelector("textarea");
  bindText(ta, s, "body");
  const prev = body.querySelector("[data-preview]");
  const update = () => prev.innerHTML = renderMarkdown(s.body) || '<span class="muted">Nothing to preview yet.</span>';
  ta.addEventListener("input", update);
  update();
}

function exampleSection(body, s) {
  body.innerHTML = field("Title", `<input class="input" maxlength="120" placeholder="e.g. Try changing the numbers">`);
  bindText(body.querySelector("input"), s, "title");
  codeField(body, "Code", s, "code", "Students can edit and run this code.");
}

function exerciseSection(body, s) {
  body.innerHTML = field("Title", `<input class="input" maxlength="120" placeholder="e.g. Times table">`) +
    field("Task", `<textarea class="textarea" rows="3" placeholder="Describe exactly what the program should print"></textarea>`, "Be precise about the output – it's compared character for character (ignoring trailing spaces).");
  bindText(body.querySelector("input"), s, "title");
  bindText(body.querySelector("textarea"), s, "prompt");
  codeField(body, "Starter code", s, "starter", "What students see when they start. Can be empty.");
  codeField(body, "Model solution", s, "solution", "Never sent to students. Used to fill in expected outputs, and shown in your preview.");
  const hint = document.createElement("div");
  hint.innerHTML = field("Hint (optional)", `<input class="input" maxlength="2000" placeholder="A nudge in the right direction">`);
  body.append(hint);
  bindText(hint.querySelector("input"), s, "hint");

  const tests = document.createElement("div");
  tests.className = "field";
  body.append(tests);
  const renderTests = () => {
    tests.innerHTML = `<span class="field__label">Tests</span>
      <span class="field__hint">Each test feeds the input lines to <code class="inline">input()</code> and compares what's printed with the expected output.</span>
      <div class="vstack mt-1" style="gap:8px">${s.tests.map((t, j) => `<div class="test-row">
        <div class="test-row__n">${j + 1}</div>
        <textarea class="textarea" data-t="${j}" data-k="input" placeholder="Input – one line per input()" aria-label="Test ${j + 1} input"></textarea>
        <textarea class="textarea" data-t="${j}" data-k="expected" placeholder="Expected output" aria-label="Test ${j + 1} expected output"></textarea>
        <button class="icon-btn icon-btn--danger" data-del="${j}" aria-label="Delete test ${j + 1}">${icon("trash")}</button></div>`).join("")}</div>
      <div class="hstack mt-1">
        <button class="btn btn--secondary btn--sm" data-add-test>${icon("plus", 14)} Add test</button>
        <button class="btn btn--secondary btn--sm" data-fill>⚡ Fill expected outputs from solution</button>
        <button class="btn btn--ghost btn--sm" data-verify>✓ Check solution passes</button>
        <span class="py-status"></span>
      </div><div class="feedback" data-test-result></div>`;
    bindPythonStatus(tests.querySelector(".py-status"));
    tests.querySelectorAll("textarea[data-t]").forEach(ta => {
      const t = s.tests[Number(ta.dataset.t)];
      ta.value = t[ta.dataset.k];
      ta.oninput = () => { t[ta.dataset.k] = ta.value; markDirty(); };
    });
    tests.querySelectorAll("[data-del]").forEach(b => b.onclick = () => { s.tests.splice(Number(b.dataset.del), 1); markDirty(); renderTests(); });
    tests.querySelector("[data-add-test]").onclick = () => { s.tests.push({ input: "", expected: "" }); markDirty(); renderTests(); };
    tests.querySelector("[data-fill]").onclick = async e => {
      if (!s.solution.trim()) return toast("Write a model solution first.", { kind: "error" });
      e.target.disabled = true;
      const result = tests.querySelector("[data-test-result]");
      showFeedback(result, true, "Running your solution…");
      try {
        for (const t of s.tests) {
          const r = await Python.run(s.solution, { stdin: t.input, echo: false, timeout: 6000 });
          if (!r.ok) throw new Error(`Your solution failed${t.input ? ` with input "${t.input.split("\n").join(", ")}"` : ""}: ${(r.error || "it took too long").split("\n").pop()}`);
          t.expected = normaliseOutput(r.output);
        }
        markDirty();
        renderTests();
        showFeedback(tests.querySelector("[data-test-result]"), true, `✅ Filled in ${s.tests.length} expected output${s.tests.length === 1 ? "" : "s"}.`);
      } catch (err) {
        showFeedback(result, false, "⚠️ " + escapeHtml(err.message));
        e.target.disabled = false;
      }
    };
    tests.querySelector("[data-verify]").onclick = async () => {
      const result = tests.querySelector("[data-test-result]");
      showFeedback(result, true, "Checking…");
      try {
        const outcome = await runTests(s.solution, s.tests);
        const failed = outcome.results.map((r, i) => r.pass ? null : i + 1).filter(Boolean);
        showFeedback(result, outcome.passed, outcome.passed ? `✅ Your solution passes all ${outcome.results.length} test${outcome.results.length === 1 ? "" : "s"}.` : `❌ Your solution fails test${failed.length === 1 ? "" : "s"} ${failed.join(", ")}. Check the expected output, or use "Fill expected outputs".`);
      } catch (err) { showFeedback(result, false, "⚠️ " + escapeHtml(err.message)); }
    };
  };
  renderTests();
}

function questionSection(body, s) {
  body.innerHTML = field("Question", `<input class="input" maxlength="1000" placeholder="e.g. Which loop is count-controlled?">`) +
    `<div class="field"><span class="field__label">Options</span><span class="field__hint">Tick the correct answer.</span><div class="vstack mt-1" style="gap:8px" data-opts></div>
      <div><button class="btn btn--secondary btn--sm mt-1" data-add-opt>${icon("plus", 14)} Add option</button></div></div>` +
    field("Explanation (shown after answering)", `<input class="input" maxlength="1000" data-expl placeholder="Why the answer is right">`);
  bindText(body.querySelector("input"), s, "question");
  bindText(body.querySelector("[data-expl]"), s, "explanation");
  const name = "ans-" + s.id;
  const renderOpts = () => {
    const box = body.querySelector("[data-opts]");
    box.innerHTML = s.options.map((o, j) => `<div class="opt-row">
      <input type="radio" name="${name}" value="${j}" ${s.answer === j ? "checked" : ""} aria-label="Option ${j + 1} is correct">
      <input class="input" data-o="${j}" maxlength="300" placeholder="Option ${j + 1}" aria-label="Option ${j + 1}">
      <button class="icon-btn icon-btn--danger" data-del-opt="${j}" aria-label="Delete option ${j + 1}" ${s.options.length <= 2 ? "disabled" : ""}>${icon("trash")}</button></div>`).join("");
    box.querySelectorAll("[data-o]").forEach(inp => { inp.value = s.options[Number(inp.dataset.o)]; inp.oninput = () => { s.options[Number(inp.dataset.o)] = inp.value; markDirty(); }; });
    box.querySelectorAll("input[type=radio]").forEach(r => r.onchange = () => { s.answer = Number(r.value); markDirty(); });
    box.querySelectorAll("[data-del-opt]").forEach(b => b.onclick = () => {
      const j = Number(b.dataset.delOpt);
      s.options.splice(j, 1);
      if (s.answer >= s.options.length || s.answer === j) s.answer = 0;
      else if (s.answer > j) s.answer--;
      markDirty();
      renderOpts();
    });
    body.querySelector("[data-add-opt]").disabled = s.options.length >= 6;
  };
  body.querySelector("[data-add-opt]").onclick = () => { if (s.options.length < 6) { s.options.push(""); markDirty(); renderOpts(); } };
  renderOpts();
}

async function save() {
  const btn = document.getElementById("save");
  if (!btn) return false;
  btn.disabled = true;
  try {
    lesson = await Api.call("PUT", `/api/lessons/${encodeURIComponent(lessonId)}`, {
      title: lesson.title, summary: lesson.summary, spec: lesson.spec, published: lesson.published, classIds: lesson.classIds, sections: lesson.sections,
    });
    dirty = false;
    const s = document.getElementById("save-state");
    s.className = "badge badge--success";
    s.textContent = "✓ Saved";
    toast(lesson.published && lesson.classIds.length ? "Saved – students can see this lesson" : "Saved", { emoji: "💾" });
    return true;
  } catch (err) {
    toast(escapeHtml(err.message), { kind: "error", ms: 6000 });
    return false;
  } finally {
    btn.disabled = false;
  }
}

async function preview() {
  const win = window.open("", "_blank");
  if (dirty && !await save()) { win?.close(); return; }
  const url = `/teacher/lessons/${encodeURIComponent(lessonId)}/preview`;
  if (win) win.location = url; else location.href = url;
}

init();
