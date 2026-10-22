// Renders a Python lesson (text, runnable examples, auto-marked exercises and quick
// questions). Used by the lesson page for starter lessons, class lessons and teacher previews.

function bindPythonStatus(el) {
  const labels = { idle: "Python sleeping", loading: "Starting Python…", ready: "Python ready", running: "Running…", error: "Python couldn't start" };
  Python.onStatus((state, detail) => {
    el.dataset.state = state;
    el.innerHTML = `<span class="dot"></span>${labels[state] || state}`;
    el.title = detail || "";
  });
}

// Runs code with live input() where possible, streaming output to a console.
async function runInConsole(code, cons, { inputBox, helpEl } = {}) {
  cons.clear();
  if (helpEl) helpEl.classList.add("hidden");
  const live = Python.isolated;
  let result;
  try {
    result = await Python.run(code, {
      interactive: live,
      stdin: inputBox ? inputBox.value : "",
      onStdout: t => cons.write(t),
      onStderr: t => cons.write(t, "console__err"),
      onInput: () => cons.ask(),
      timeout: live ? 0 : 10000,
    });
  } catch (err) {
    cons.note(err.message, "console__err");
    return { ok: false };
  }
  cons.cancelInput();
  if (result.error) {
    cons.note(result.error.trimEnd(), "console__err");
    if (helpEl) { helpEl.innerHTML = icon("lightbulb", 14) + " " + escapeHtml(explainPythonError(result.error)); helpEl.classList.remove("hidden"); }
  } else if (result.stopped) cons.note(result.stopped === "timeout" ? "Stopped – it took too long. Is there an infinite loop?" : "Stopped.");
  else cons.note("Finished", "console__ok");
  return result;
}

// Runs code against each test. Returns { passed, results }.
async function runTests(code, tests) {
  const results = [];
  if (!tests.length) {
    const r = await Python.run(code, { echo: false, timeout: 6000 });
    return { passed: r.ok, results: [{ input: "", expected: "(runs without errors)", got: normaliseOutput(r.output), pass: r.ok, error: r.error }] };
  }
  for (const t of tests) {
    const r = await Python.run(code, { stdin: t.input, echo: false, timeout: 6000 });
    const got = normaliseOutput(r.output);
    const pass = r.ok && got === normaliseOutput(t.expected);
    results.push({ ...t, got, pass, error: r.error || (r.stopped === "timeout" ? "Took too long – is there an infinite loop?" : null) });
  }
  return { passed: results.every(r => r.pass), results };
}

function renderLessonView(root, lesson, { progress = {}, record, showSolutions = false, solutionAfter = 3, onComplete } = {}) {
  const tasks = lesson.sections.filter(s => s.type === "exercise" || s.type === "question");
  const state = Object.fromEntries(tasks.map(s => [s.id, { passed: Boolean(progress[s.id]?.passed), attempts: 0 }]));
  let taskNo = 0;

  root.innerHTML = `
    <div class="lesson-progress"><div class="hstack"><span class="t-subhead" id="lp-text"></span><span class="spacer"></span><span class="py-status" id="py-status"></span></div>
      <div class="progress mt-1"><div id="lp-bar" style="width:0"></div></div></div>
    <div id="lesson-sections" class="mt-2"></div>`;
  bindPythonStatus(root.querySelector("#py-status"));
  const container = root.querySelector("#lesson-sections");

  const inlineMd = text => renderMarkdown(text).replace(/^<p>|<\/p>$/g, "");

  function updateProgress() {
    const done = tasks.filter(t => state[t.id].passed).length;
    root.querySelector("#lp-text").textContent = tasks.length ? `${done} of ${tasks.length} done (tasks and quick checks)` : "No tasks in this lesson";
    root.querySelector("#lp-bar").style.width = (tasks.length ? done / tasks.length * 100 : 0) + "%";
    return done === tasks.length && tasks.length > 0;
  }

  async function report(section, payload) {
    const before = state[section.id].passed;
    let res = { passed: payload.passed, firstPass: payload.passed && !before };
    try { if (record) res = { ...res, ...(await record(section.id, payload)) }; }
    catch (err) { toast("Couldn't save your progress: " + escapeHtml(err.message), { kind: "error" }); }
    state[section.id].passed = before || res.passed;
    const complete = updateProgress();
    if (res.firstPass && !before) {
      if (section.type === "exercise") { Arcade.xp(30); Arcade.unlock("pythonista"); Arcade._emit("python", { lesson: lesson.slug || lesson.id }); }
      else Arcade.xp(10);
      if (complete) {
        Arcade.unlock("graduate");
        Arcade.xp(100);
        Sfx.play("win");
        confetti(220);
        toast(`Lesson complete: <b>${escapeHtml(lesson.title)}</b> +100 XP`, { emoji: "🎓", ms: 5000 });
        onComplete?.();
      }
    }
    return res;
  }

  for (const section of lesson.sections) {
    const el = document.createElement("section");
    el.className = "card lesson-section";
    el.id = "s-" + section.id;
    container.append(el);
    if (section.type === "text") {
      el.classList.add("prose");
      el.innerHTML = renderMarkdown(section.body);
    } else if (section.type === "example") {
      el.innerHTML = `<div class="task-head"><span class="badge badge--accent">${icon("play", 12)} Example</span><span class="task-head__title">${escapeHtml(section.title || "Try this code")}</span></div>
        <div class="ed"></div>
        <div class="runbar"><button class="btn btn--primary btn--sm" data-run>${icon("play", 14)} Run</button><button class="btn btn--ghost btn--sm hidden" data-stop>${icon("stop", 14)} Stop</button><button class="btn btn--ghost btn--sm" data-reset>${icon("reset", 14)} Reset</button></div>
        <pre class="console hidden" data-placeholder="Output will appear here."></pre><div class="err-help hidden"></div>`;
      wireRunner(el, section.code, null);
    } else if (section.type === "exercise") {
      taskNo++;
      el.innerHTML = `<div class="task-head"><span class="badge badge--accent">${icon("code", 12)} Task ${taskNo}</span><span class="task-head__title">${escapeHtml(section.title || "")}</span><span class="spacer"></span><span data-status></span></div>
        <div class="prose">${renderMarkdown(section.prompt)}</div>
        <div class="ed mt-2"></div>
        ${Python.isolated ? "" : `<details class="disclosure mt-1" data-input-wrap><summary>Program input <span class="disclosure__count">for input() – one line each</span></summary><div class="disclosure__body"><textarea class="textarea t-mono" rows="3" data-input placeholder="Type what your program should read, one line per input()"></textarea></div></details>`}
        <div class="runbar">
          <button class="btn btn--secondary btn--sm" data-run>${icon("play", 14)} Run</button>
          <button class="btn btn--primary btn--sm" data-check>${icon("check", 14)} Check my code</button>
          <button class="btn btn--ghost btn--sm hidden" data-stop>${icon("stop", 14)} Stop</button>
          <span class="spacer"></span>
          ${section.hint ? `<button class="btn btn--ghost btn--sm" data-hint>${icon("lightbulb", 14)} Hint</button>` : ""}
          <button class="btn btn--ghost btn--sm hidden" data-solution>${icon("eye", 14)} Solution</button>
          <button class="btn btn--ghost btn--sm" data-reset>${icon("reset", 14)} Reset</button>
        </div>
        <div class="feedback" data-hint-box></div>
        <pre class="console hidden" data-placeholder="Output will appear here."></pre><div class="err-help hidden"></div>
        <div class="feedback" data-result></div>
        <div class="tests" data-tests></div>`;
      const ed = wireRunner(el, progress[section.id]?.code ?? section.starter ?? "", section);
      const setStatus = () => el.querySelector("[data-status]").innerHTML = state[section.id].passed ? `<span class="badge badge--success">${icon("check", 12)} Done</span>` : '<span class="badge">To do</span>';
      setStatus();
      const solutionBtn = el.querySelector("[data-solution]");
      const canShowSolution = () => section.solution && (showSolutions || state[section.id].attempts >= solutionAfter);
      solutionBtn.classList.toggle("hidden", !canShowSolution());
      el.querySelector("[data-hint]")?.addEventListener("click", () => showFeedback(el.querySelector("[data-hint-box]"), "info", inlineMd(section.hint)));
      solutionBtn.onclick = () => {
        showFeedback(el.querySelector("[data-hint-box]"), "info", `One possible solution:<pre class="code">${highlightPython(section.solution)}</pre>`);
      };
      el.querySelector("[data-check]").onclick = async () => {
        const btns = el.querySelectorAll("[data-run],[data-check]");
        btns.forEach(b => b.disabled = true);
        const result = el.querySelector("[data-result]");
        showFeedback(result, "neutral", "Testing your code…");
        let outcome;
        try { outcome = await runTests(ed.value, section.tests || []); }
        catch (err) { showFeedback(result, false, escapeHtml(err.message)); btns.forEach(b => b.disabled = false); return; }
        btns.forEach(b => b.disabled = false);
        state[section.id].attempts++;
        el.querySelector("[data-tests]").innerHTML = outcome.results.map((r, i) => `
          <div class="test test--${r.pass ? "pass" : "fail"}">
            <div class="test__mark">${icon(r.pass ? "check" : "x", 18)}</div>
            <div><div class="test__label">Test ${i + 1} input</div><pre>${r.input ? escapeHtml(r.input) : "<span class='muted'>(none)</span>"}</pre></div>
            <div><div class="test__label">Expected output</div><pre>${escapeHtml(r.expected)}</pre></div>
            <div><div class="test__label">Your output</div><pre>${escapeHtml(r.got) || "<span class='muted'>(nothing)</span>"}${r.error ? `\n<span class="console__err">${escapeHtml(r.error.split("\n").pop())}</span>` : ""}</pre></div>
          </div>`).join("");
        if (outcome.passed) {
          Arcade.hit(5, el.querySelector("[data-check]"));
          showFeedback(result, true, `<b>All ${outcome.results.length} test${outcome.results.length === 1 ? "" : "s"} passed!</b> Nice work.`);
        } else {
          Arcade.miss(el);
          const failed = outcome.results.filter(r => !r.pass);
          const err = failed.find(r => r.error)?.error;
          showFeedback(result, false, `${failed.length} of ${outcome.results.length} test${outcome.results.length === 1 ? "" : "s"} didn't match. Compare your output with the expected output below${err ? `<div class="err-help">${icon("lightbulb", 14)} ${escapeHtml(explainPythonError(err))}</div>` : " – check spelling, spaces and capital letters."}`);
        }
        await report(section, { passed: outcome.passed, code: ed.value });
        setStatus();
        solutionBtn.classList.toggle("hidden", !canShowSolution());
      };
    } else if (section.type === "question") {
      el.innerHTML = `<div class="task-head"><span class="badge badge--accent">${icon("help", 12)} Quick check</span><span class="spacer"></span><span data-status></span></div>
        <div class="question" style="margin-top:0">${inlineMd(section.question)}</div>
        <div data-options>${section.options.map((o, i) => `<button class="option" data-i="${i}">${inlineMd(o)}</button>`).join("")}</div>
        <div class="feedback" data-result></div>`;
      const setStatus = () => el.querySelector("[data-status]").innerHTML = state[section.id].passed ? `<span class="badge badge--success">${icon("check", 12)} Done</span>` : "";
      setStatus();
      const prev = progress[section.id];
      if (prev?.choice !== undefined && prev.passed) {
        const b = el.querySelector(`[data-i="${prev.choice}"]`);
        b?.classList.add("correct");
        el.querySelectorAll(".option").forEach(x => x.disabled = true);
      }
      el.querySelector("[data-options]").onclick = async e => {
        const b = e.target.closest(".option");
        if (!b || b.disabled) return;
        const choice = Number(b.dataset.i);
        el.querySelectorAll(".option").forEach(x => x.disabled = true);
        const local = section.answer !== undefined ? { passed: choice === section.answer, answer: section.answer, explanation: section.explanation } : {};
        const res = await report(section, { passed: local.passed, choice });
        const answer = res.answer ?? local.answer;
        const explanation = res.explanation ?? local.explanation;
        const ok = choice === answer;
        if (ok) { b.classList.add("correct"); Arcade.hit(3, b); }
        else {
          b.classList.add("wrong");
          el.querySelector(`[data-i="${answer}"]`)?.classList.add("correct");
          Arcade.miss(el);
        }
        showFeedback(el.querySelector("[data-result]"), ok, `<b>${ok ? "Correct!" : "Not quite."}</b> ${inlineMd(explanation || "")}`);
        setStatus();
      };
    }
  }

  function wireRunner(el, code, section) {
    const ed = createEditor(el.querySelector(".ed"), { value: code, onRun: () => el.querySelector("[data-run]").click(), minLines: Math.min(14, Math.max(4, code.split("\n").length + 1)) });
    const cons = createConsole(el.querySelector(".console"));
    const runBtn = el.querySelector("[data-run]"), stopBtn = el.querySelector("[data-stop]");
    const helpEl = el.querySelector(".err-help");
    runBtn.onclick = async () => {
      el.querySelector(".console").classList.remove("hidden");
      runBtn.disabled = true;
      stopBtn.classList.remove("hidden");
      await runInConsole(ed.value, cons, { inputBox: el.querySelector("[data-input]"), helpEl });
      runBtn.disabled = false;
      stopBtn.classList.add("hidden");
    };
    stopBtn.onclick = () => { Python.stop(); cons.cancelInput(); };
    el.querySelector("[data-reset]").onclick = () => {
      if (ed.value !== code && !confirm("Reset this code to how it started?")) return;
      ed.value = section ? section.starter ?? "" : code;
    };
    // Show the input box automatically when the code uses input() and Python can't pause for typing.
    const wrap = el.querySelector("[data-input-wrap]");
    if (wrap && /input\s*\(/.test(code)) wrap.open = true;
    return ed;
  }

  updateProgress();
  // Start Python in the background so the first Run is quick.
  setTimeout(() => Python.boot().catch(() => {}), 300);
}
