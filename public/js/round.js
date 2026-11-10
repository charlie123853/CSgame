// A round of challenges, shared by several games: the intro, a HUD (score, streak, lives, best), a
// speed bonus, the challenge, an explanation after each answer, a log of every answer, and the results.
// The page uses views/partials/round.ejs; the game calls playRound() with its challenges.
//
// playRound({ gameId, badge, kinds: { id: "Name" }, plan: () => [challenge, …], lives?, slow?, … })
// A challenge: { kind, prompt, why, answer,
//   options?: [[value, label]] (buttons; labels are text unless optionsHTML),
//   stage?: trusted HTML for the stage, fact?: a quote shown as the stage,
//   mount?(stageEl, api): draws an interactive stage, then calls api.submit(given, anchorEl),
//   check?(given): true if right (default: String(given) === String(answer)),
//   reveal?(stageEl, given, ok): shows the answer on the stage afterwards,
//   answerText?(given): the right answer in words, slow?: seconds before the speed bonus runs out,
//   columns?: how many answers to a row, for long ones }
function playRound(cfg) {
  "use strict";
  const $ = id => document.getElementById(id);
  const C = { lives: 3, points: 100, speedMax: 50, fast: 4, slow: 24, streakBonus: 20, xp: 4, length: null, ...cfg };
  const game = GAMES.find(g => g.id === C.gameId);
  let s = null, frame = 0;
  const show = (id, on) => $(id).classList.toggle("hidden", !on);
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const speedOf = (c, t) => Math.max(0, Math.min(1, ((c.slow || C.slow) - t) / ((c.slow || C.slow) - C.fast)));

  function start() {
    const challenges = C.plan();
    s = { challenges, index: -1, score: 0, lives: C.lives, streak: 0, bestStreak: 0, right: 0, wrong: 0, over: false,
      byKind: Object.fromEntries(Object.keys(C.kinds).map(k => [k, { right: 0, total: 0 }])) };
    Arcade.combo = 0;
    $("log").innerHTML = "";
    $("track").innerHTML = challenges.map(() => "<li></li>").join("");
    $("score").dataset.value = 0;
    show("intro", false); show("results", false); show("play", true); show("quit", true); show("log-wrap", true);
    next();
  }

  function next() {
    if (!s || s.over) return;
    s.index++;
    if (s.index >= s.challenges.length) return finish();
    const c = s.challenges[s.index];
    c.done = false;
    c.started = performance.now();
    const count = `Challenge ${s.index + 1} of ${s.challenges.length}`;
    $("track").children[s.index]?.classList.add("is-current");
    $("kind").textContent = C.kinds[c.kind] || "";
    $("kind").dataset.kind = c.kind;
    $("challenge-num").textContent = count;
    $("round-num").textContent = count;
    $("challenge-title").textContent = c.prompt;
    $("feedback").textContent = "";
    $("feedback").className = "rd-feedback";
    const stage = $("stage");
    stage.className = `rd-stage${c.stageClass ? " " + c.stageClass : ""}`;
    stage.innerHTML = c.fact ? `<blockquote class="rd-fact">${escapeHtml(c.fact)}</blockquote>` : c.stage || "";
    stage.classList.toggle("hidden", !c.fact && !c.stage && !c.mount);
    $("stage-text").textContent = c.fact || c.stageText || "";
    const box = $("answers");
    box.innerHTML = "";
    box.className = "rd-answers";
    if (c.options) {
      box.classList.add(`rd-answers--${c.columns || Math.min(c.options.length, 5)}`);
      box.innerHTML = c.options.map(([value, label], i) => `<button type="button" class="rd-choice${c.codeOptions ? " rd-choice--code" : ""}" data-value="${escapeHtml(String(value))}">
        <span class="kbd" aria-hidden="true">${i + 1}</span><span class="rd-choice__label">${c.optionsHTML ? label : escapeHtml(label)}</span></button>`).join("");
      box.querySelectorAll("[data-value]").forEach(b => { b.onclick = () => submit(b.dataset.value, b); });
    }
    if (c.mount) c.mount(stage, { submit, answers: box });
    if (!reduceMotion) { const a = document.querySelector(".rd-arena"); a.classList.remove("rd-deal"); void a.offsetWidth; a.classList.add("rd-deal"); }
    renderHud();
    tick();
    // An interactive stage gets the focus first, so Enter can't press a button like "Give up" by accident.
    (c.mount ? stage.querySelector("button, [tabindex]") || box.querySelector("button") : box.querySelector("button"))?.focus({ preventScroll: true });
  }

  function tick() {
    cancelAnimationFrame(frame);
    const c = s?.challenges[s.index];
    if (!c || c.done || s.over) return;
    $("bonus").style.width = `${speedOf(c, (performance.now() - c.started) / 1000) * 100}%`;
    frame = requestAnimationFrame(tick);
  }

  function submit(given, anchor) {
    const c = s?.challenges[s.index];
    if (!c || c.done || s.over) return;
    c.done = true;
    cancelAnimationFrame(frame);
    const ok = c.check ? Boolean(c.check(given)) : String(given) === String(c.answer);
    const stats = s.byKind[c.kind] || (s.byKind[c.kind] = { right: 0, total: 0 });
    stats.total++;
    let gained = 0;
    if (ok) {
      s.right++; stats.right++; s.streak++; s.bestStreak = Math.max(s.bestStreak, s.streak);
      gained = C.points + Math.round(speedOf(c, (performance.now() - c.started) / 1000) * C.speedMax) + (s.streak >= 3 ? C.streakBonus : 0);
      s.score += gained;
      Arcade.hit(C.xp, anchor || $("stage"));
    } else {
      s.wrong++; s.streak = 0; s.lives--;
      Arcade.miss(document.querySelector(".rd-arena"));
    }
    const step = $("track").children[s.index];
    if (step) { step.classList.remove("is-current"); step.classList.add(ok ? "is-right" : "is-wrong"); }
    $("answers").querySelectorAll("[data-value]").forEach(b => {
      b.disabled = true;
      if (b.dataset.value === String(c.answer)) b.classList.add("is-right");
      else if (b.dataset.value === String(given)) b.classList.add("is-wrong");
    });
    c.reveal?.($("stage"), given, ok);
    const answerText = c.answerText ? c.answerText(given) : (c.options?.find(o => String(o[0]) === String(c.answer)) || [, String(c.answer)])[1];
    const plainAnswer = String(answerText).replace(/<[^>]+>/g, "");
    $("feedback").className = `rd-feedback ${ok ? "is-right" : "is-wrong"}`;
    $("feedback").innerHTML = `<b>${ok ? `Right! +${gained}` : `Not quite: ${escapeHtml(plainAnswer)}`}.</b> ${escapeHtml(c.why)}`;
    $("log").insertAdjacentHTML("afterbegin", `<li class="rd-log__item ${ok ? "is-right" : "is-wrong"}">
      <span class="rd-log__mark" aria-hidden="true">${icon(ok ? "check" : "x", 14)}</span>
      <span class="rd-log__text"><span class="rd-log__q">${escapeHtml(C.kinds[c.kind] || "")}: ${escapeHtml(c.logText || c.fact || c.prompt)}</span>
      <span class="rd-log__why"><b>${escapeHtml(plainAnswer)}.</b> ${escapeHtml(c.why)}</span></span></li>`);
    renderHud();
    const box = $("answers");
    box.querySelectorAll("[data-round-action]").forEach(b => b.remove());
    const last = s.lives <= 0 || s.index + 1 >= s.challenges.length;
    box.insertAdjacentHTML("beforeend", `<button type="button" class="btn btn--primary rd-next" id="next">${last ? "See your score" : "Next challenge"} ${icon("arrow", 15)}</button>`);
    $("next").onclick = s.lives <= 0 ? finish : next;
    $("next").focus({ preventScroll: true });
  }

  // The score counts up to its new value, rather than jumping.
  function showScore(to) {
    const el = $("score"), from = Number(el.dataset.value || 0);
    el.dataset.value = to;
    if (reduceMotion || to <= from) { el.textContent = fmtNum(to); return; }
    const t0 = performance.now(), ms = 560;
    const step = now => {
      if (Number(el.dataset.value) !== to) return;
      const k = Math.min(1, (now - t0) / ms), eased = 1 - Math.pow(1 - k, 3);
      el.textContent = fmtNum(Math.round(from + (to - from) * eased));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function renderHud() {
    showScore(s ? s.score : 0);
    $("streak").textContent = s ? s.streak : 0;
    $("lives").innerHTML = Array.from({ length: C.lives }, (_, i) => `<span class="rd-life${s && i >= s.lives ? " is-lost" : ""}" aria-hidden="true">${icon("heart", 15)}</span>`).join("") +
      `<span class="sr-only">${s ? s.lives : C.lives} lives left</span>`;
  }

  function finish() {
    if (!s || s.over) return;
    s.over = true;
    cancelAnimationFrame(frame);
    const total = s.right + s.wrong;
    Arcade.endingRound();
    if (C.badge && s.wrong === 0 && total === s.challenges.length) Arcade.unlock(C.badge);
    const { record } = Arcade.finish(C.gameId, s.score, { xp: 10 + s.right * 2 });
    $("best").textContent = fmtNum(getBest(C.gameId));
    show("play", false); show("quit", false);
    $("round-num").textContent = `${s.challenges.length} challenges`;
    renderResults($("results-main"), {
      title: s.lives > 0 ? (s.wrong ? (C.doneTitle || "Round complete") : (C.perfectTitle || "A perfect round")) : "Out of lives",
      summary: `You got <b>${s.right} of ${total}</b> challenges right.`,
      stats: [["Score", fmtNum(s.score), record ? "New best" : ""], ["Right", `${s.right} of ${total}`], ["Best streak", String(s.bestStreak)]],
      actions: [{ label: "Play again", primary: true, icon: "reset", onClick: start }, { label: "All games", href: "/#games" }],
    });
    $("breakdown").innerHTML = Object.entries(C.kinds).map(([k, name]) => {
      const b = s.byKind[k];
      return `<li class="rd-break__item"><span class="rd-break__name">${escapeHtml(name)}</span><span class="rd-break__score">${b && b.total ? `${b.right} of ${b.total}` : "Not reached"}</span></li>`;
    }).join("");
    show("results", true);
  }

  async function quit() {
    if (s && !s.over && !(await confirmDialog("End this game?", "Your score won't be saved.", "End game"))) return;
    cancelAnimationFrame(frame);
    s = null;
    show("play", false); show("results", false); show("quit", false); show("log-wrap", false); show("intro", true);
    renderHud();
    $("start").focus({ preventScroll: true });
  }

  renderHud();
  $("start").onclick = start;
  $("quit").onclick = quit;
  $("best").textContent = fmtNum(getBest(C.gameId));
  $("goal").innerHTML = game?.daily ? `Daily challenge target: <b>${fmtNum(game.daily.target)}</b> in one game.` : "";
  document.addEventListener("keydown", e => {
    if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || document.querySelector(".modal")) return;
    if (!s || s.over) {
      if (e.key === "Enter" && !$("intro").classList.contains("hidden") && e.target === document.body) { e.preventDefault(); start(); }
      return;
    }
    const c = s.challenges[s.index];
    const n = Number(e.key);
    if (!c.done && c.options && n >= 1 && n <= c.options.length) {
      e.preventDefault();
      const b = $("answers").querySelectorAll("[data-value]")[n - 1];
      submit(b.dataset.value, b);
    } else if (e.key === "Enter" && e.target === document.body && c.done) {
      e.preventDefault();
      $("next")?.click();
    }
  });
  return { current: () => s && s.challenges[s.index], state: () => s && { lives: s.lives, score: s.score, index: s.index, over: s.over }, start, submit };
}
