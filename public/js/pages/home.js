// Home: the server draws every part of the page. This only brings in what lives in this browser
// (XP, streak, bests, today's challenge, starter-lesson progress) and, for a signed-in student or
// teacher, a little from their account (class lessons, class counts). Text changes; nothing moves.
(() => {
  const $ = sel => document.querySelector(sel);
  const setText = (sel, text) => { const el = $(sel); if (el) el.textContent = text; };
  const plural = (n, one, many = one + "s") => `${fmtNum(n)} ${n === 1 ? one : many}`;
  // Today's goal without the game's name, which is the card's title (index.ejs has the same rule).
  const dailyGoal = g => { const t = g.daily.text.replace(` in ${g.name}`, ""); return /^Score \d/.test(t) ? `${t} or more in one round` : t; };
  // One numbered lesson row, the same markup index.ejs draws: "02  Numbers, operators and casting  4 tasks".
  const lessonRow = ({ n, title, href, passed, total, topic }) => {
    const done = total > 0 && passed >= total;
    const meta = done ? `${icon("check", 14)} Done` : passed ? `${passed} of ${total} tasks` : plural(total, "task");
    return `<li><a class="lesson-row${done ? " lesson-row--done" : ""}" href="${href}" data-topic="${topic}">`
      + `<span class="icon-tile icon-tile--sm icon-tile--num${done ? " icon-tile--success" : ""}" aria-hidden="true">${done ? icon("check", 16) : String(n).padStart(2, "0")}</span>`
      + `<span class="lesson-row__title">${escapeHtml(title)}</span><span class="lesson-row__meta">${meta}</span></a></li>`;
  };
  const role = document.body.dataset.role;
  const p = Profile.get();
  const prog = Levels.progress(p.xp);

  // --- Greeting: this computer's date and time of day -----------------------------------
  const title = $("[data-greeting-title]");
  if (title) {
    const hour = new Date().getHours();
    const part = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
    const name = role === "teacher" ? title.dataset.name : /^Player \d+$/.test(p.name) ? "" : String(p.name).trim().split(/\s+/)[0];
    setText("[data-greeting-date]", new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }));
    if (name) title.textContent = `${part}, ${name}`;
  }

  // --- A student's level and stats ----------------------------------------------------------
  if (role === "student") {
    setText("[data-level-text]", `Level ${prog.level} · ${prog.rank} · ${fmtNum(prog.needed - prog.into)} XP to level ${prog.level + 1}`);
    const bar = $("[data-level-bar]");
    if (bar) bar.style.width = prog.pct + "%";

    const today = todayKey(), yesterday = todayKey(new Date(Date.now() - 86400000));
    const streak = [today, yesterday].includes(p.streak.last) ? p.streak.count || 0 : 0;
    const playable = playableGames();
    const tried = playable.filter(g => p.games[g.id]?.plays).length;
    const badges = Object.keys(p.badges).length;
    const stats = {
      xp: [fmtNum(p.xp), `Level ${prog.level} · ${prog.rank}`],
      streak: [`${streak} <small>${streak === 1 ? "day" : "days"}</small>`, !streak ? "Play today to start one" : p.streak.last === today ? "You played today" : "Play today to keep it going"],
      badges: [`${badges} <small>of ${BADGES.length}</small>`, badges ? "Earned so far" : "Finish a game to earn one"],
      tried: [`${tried} <small>of ${playable.length}</small>`, tried === playable.length ? "Every game played" : `Play all ${playable.length} for Explorer`],
    };
    for (const [key, [value, meta]] of Object.entries(stats)) {
      const el = $(`[data-stat="${key}"]`);
      if (el) el.innerHTML = value;
      setText(`[data-stat-meta="${key}"]`, meta);
    }
  }

  // --- A guest who has played before: their progress is only in this browser -----------------
  const welcome = $("[data-welcome]");
  if (welcome && p.xp > 0) {
    setText("[data-welcome-text]", `Welcome back. Your ${fmtNum(p.xp)} XP and level ${prog.level} are saved in this browser only – create an account to keep them on any computer.`);
    welcome.hidden = false;
  }

  // --- Today's challenge --------------------------------------------------------------------
  const daily = dailyChallenge();
  const card = $("[data-daily-card]");
  // The server picks the game by the UK date; a browser in another time zone may be on another day.
  document.querySelectorAll("[data-daily-href]").forEach(a => { a.href = daily.game.href; });
  if (card && card.dataset.game !== daily.game.id) {
    card.dataset.game = daily.game.id;
    const tile = card.querySelector("[data-daily-tile]");
    tile.dataset.topic = daily.game.topic;
    tile.innerHTML = icon(daily.game.svg, 26);
    setText("[data-daily-link]", daily.game.name);
    setText("[data-daily-target]", dailyGoal(daily.game));
    setText("[data-daily-blurb]", daily.game.blurb);
    setText("[data-daily-topic]", daily.game.spec === "All" ? "All topics" : `Spec ${daily.game.spec}`);
  }
  if (card && daily.done && role !== "teacher") {
    card.dataset.done = "true";
    setText("[data-daily-target]", "Today's challenge complete");
    $("[data-daily-reward]").innerHTML = `<span class="badge badge--success">${icon("check", 14)} +${daily.reward} XP earned</span>`;
    setText("[data-daily-left-label]", "Next one in");
    const go = card.querySelector("[data-daily-go]");
    go.classList.replace("btn--primary", "btn--secondary");
    go.querySelector("span").textContent = "Play again";
  }
  // Counts down to midnight on this computer, when the challenge changes.
  const left = $("[data-daily-left]");
  const tick = () => {
    const midnight = new Date();
    midnight.setHours(24, 0, 0, 0);
    const mins = Math.max(1, Math.ceil((midnight - Date.now()) / 60000));
    left.textContent = mins >= 60 ? `${Math.floor(mins / 60)} hr ${mins % 60} min` : `${mins} min`;
  };
  if (left) { tick(); setInterval(tick, 30000); }

  // --- Python lessons: the next starter lesson, from this browser's progress -------------------
  const lessons = pageData()?.lessons || [];
  const saved = Account.readLessons();
  const passedIn = l => l.tasks.filter(id => saved[l.slug]?.[id]?.passed).length;
  const finished = l => passedIn(l) === l.tasks.length;
  const started = lessons.some(l => saved[l.slug] && Object.keys(saved[l.slug]).length);
  const nextIndex = Math.max(0, lessons.findIndex(l => !finished(l)));
  const next = lessons[nextIndex];
  const lessonsDone = lessons.filter(finished).length;
  const learnGo = $("[data-learn-go]");

  if (next && role === "guest" && started) {
    // A guest who has started: show where they are rather than lesson 1.
    setText("[data-learn-title]", lessonsDone === lessons.length ? "Every starter lesson complete" : "Pick up where you left off");
    setText("[data-learn-sub]", `${lessonsDone} of ${lessons.length} lessons complete. Your code is saved in this browser.`);
    const first = Math.min(nextIndex, Math.max(0, lessons.length - 3));
    const list = $("[data-learn-list]");
    if (list) {
      list.innerHTML = lessons.slice(first, first + 3).map((l, i) => lessonRow({
        n: first + i + 1, title: l.title, href: `/learn/${encodeURIComponent(l.slug)}`, passed: passedIn(l), total: l.tasks.length, topic: topicOf(l),
      })).join("");
    }
    if (learnGo) {
      learnGo.href = `/learn/${encodeURIComponent(next.slug)}`;
      learnGo.querySelector("span").textContent = `${passedIn(next) ? "Continue" : "Start"} lesson ${nextIndex + 1}`;
    }
  }

  if (next && role === "student") {
    const showStarter = () => {
      const done = passedIn(next);
      setText("[data-learn-eyebrow] span", started ? "Continue learning" : "Start learning Python");
      showLesson({
        href: `/learn/${encodeURIComponent(next.slug)}`, title: next.title, summary: next.summary,
        meta: done ? `${done} of ${next.tasks.length} tasks done` : `${plural(next.tasks.length, "task")} · Spec ${next.spec}`,
        total: `${lessonsDone} of ${lessons.length} lessons complete`, pct: next.tasks.length ? done / next.tasks.length : 0,
        go: done ? "Continue" : "Start lesson",
      });
    };
    showStarter();
    // A lesson set by their teacher comes first, and the "All lessons" link names their class.
    Promise.all([Api.me(), Api.call("GET", "/api/student/lessons")]).then(([me, set]) => {
      const classes = me.classes || [];
      const link = $("[data-class-link]");
      if (link && classes.length) link.innerHTML = `${escapeHtml(classes.length === 1 ? `${classes[0].name} lessons` : "Class lessons")} ${icon("arrow", 14)}`;
      const todo = set.find(l => l.passed < l.taskCount);
      if (!todo) return;
      const names = classes.filter(c => (todo.classIds || []).includes(c.id)).map(c => c.name);
      setText("[data-learn-eyebrow] span", names.length ? `Set for ${names.join(", ")}` : "Set by your teacher");
      const finishedSet = set.filter(l => l.passed >= l.taskCount).length;
      showLesson({
        href: `/lessons/${encodeURIComponent(todo.id)}`, title: todo.title, summary: todo.summary || "",
        meta: todo.passed ? `${todo.passed} of ${todo.taskCount} tasks done` : plural(todo.taskCount, "task"),
        total: `${finishedSet} of ${set.length} class ${set.length === 1 ? "lesson" : "lessons"} complete`,
        pct: todo.taskCount ? todo.passed / todo.taskCount : 0,
        go: todo.passed ? "Continue" : "Start lesson",
      });
      // The rows under it: the class's other unfinished lessons. With none left, the starter
      // lessons already listed stay, under a label that says what they are.
      const others = set.filter(l => l !== todo && l.passed < l.taskCount).slice(0, 2);
      const label = $("[data-learn-next-label]"), list = $("[data-learn-list]");
      if (others.length && list) {
        list.innerHTML = others.map(l => lessonRow({
          n: set.indexOf(l) + 1, title: l.title, href: `/lessons/${encodeURIComponent(l.id)}`, passed: l.passed, total: l.taskCount, topic: topicOf(l),
        })).join("");
        if (label) { label.textContent = "Also set for your class"; label.hidden = false; }
      } else if (label && list?.children.length) {
        label.textContent = "Starter lessons";
      }
    }).catch(() => {});
  }

  function showLesson({ href, title, summary, meta, total, pct, go }) {
    const link = $("[data-learn-link]");
    if (link) { link.href = href; link.textContent = title; }
    setText("[data-learn-sub]", summary);
    setText("[data-learn-meta]", meta);
    setText("[data-learn-total]", total);
    const bar = $("[data-learn-bar]");
    if (bar) bar.style.width = Math.round(pct * 100) + "%";
    if (learnGo) { learnGo.href = href; learnGo.querySelector("span").textContent = go; }
  }

  // --- Jump back in: the games this browser played last (2 or 4, so the row is never ragged) ----
  const recentSection = $("[data-recent]");
  if (recentSection) {
    let recent = [];
    try { recent = JSON.parse(localStorage.getItem("csgame-recent-games")) || []; } catch {}
    const list = (Array.isArray(recent) ? recent : []).map(id => GAMES.find(g => g.id === id)).filter(Boolean);
    const shown = list.slice(0, list.length >= 4 ? 4 : list.length >= 2 ? 2 : 0);
    if (shown.length) {
      recentSection.querySelector(".game-grid").innerHTML = shown.map(gameTileHTML).join("");
      initGameTiles(recentSection);
      recentSection.hidden = false;
    }
  }

  // --- A teacher's classes at a glance ----------------------------------------------------------
  if ($("[data-teacher-stats]")) {
    const setCount = (key, value, meta) => { setText(`[data-count="${key}"]`, value); setText(`[data-count-meta="${key}"]`, meta); };
    Promise.all([Api.call("GET", "/api/classes"), Api.call("GET", "/api/lessons")]).then(([classes, own]) => {
      const students = classes.reduce((n, c) => n + (c.studentCount || 0), 0);
      const published = own.filter(l => l.published).length;
      setCount("classes", fmtNum(classes.length), classes.length ? classes.slice(0, 2).map(c => c.name).join(", ") + (classes.length > 2 ? ` and ${classes.length - 2} more` : "") : "Create one on your dashboard");
      setCount("students", fmtNum(students), students ? `In ${plural(classes.length, "class", "classes")}` : "Share a class code to add them");
      setCount("lessons", fmtNum(own.length), own.length ? `${published} published` : "Copy a starter lesson to begin");
    }).catch(() => {
      for (const key of ["classes", "students", "lessons"]) setText(`[data-count-meta="${key}"]`, "See your dashboard");
    });
  }

  // --- The hero's "Try it": set the bits to make a number ---------------------------------------
  const preview = $("[data-preview]");
  if (preview) {
    const bits = [...preview.querySelectorAll("[data-bit]")];
    const status = preview.querySelector("[data-preview-status]");
    const targetEl = preview.querySelector("[data-preview-target]");
    let target = Number(targetEl.textContent) || 77, solved = 0, waiting = false;
    const isOn = b => b.getAttribute("aria-pressed") === "true";
    const draw = () => {
      const value = bits.reduce((n, b) => n + (isOn(b) ? Number(b.dataset.bit) : 0), 0);
      const binary = value.toString(2).padStart(8, "0");
      bits.forEach(b => { b.classList.toggle("on", isOn(b)); b.querySelector(".v").textContent = isOn(b) ? "1" : "0"; });
      preview.querySelector("[data-preview-binary]").textContent = `${binary.slice(0, 4)} ${binary.slice(4)}`;
      preview.querySelector("[data-preview-denary]").textContent = value;
      return value;
    };
    const setStatus = (kind, html) => { status.className = `badge preview__status${kind ? " badge--" + kind : ""}`; status.innerHTML = html; };
    preview.addEventListener("click", e => {
      const bit = e.target.closest("[data-bit]");
      if (!bit || waiting) return;
      bit.setAttribute("aria-pressed", String(!isOn(bit)));
      Sfx.play("click");
      if (draw() !== target) return;
      waiting = true;
      solved++;
      Sfx.play("correct");
      // Bit cheers, then goes back to waving.
      const heroBit = document.querySelector("[data-hero-bit]");
      if (heroBit) {
        heroBit.innerHTML = mascot({ mood: "cheer", size: 88 });
        setTimeout(() => { heroBit.innerHTML = mascot({ mood: "wave", size: 88 }); }, 1600);
      }
      setStatus("success", `${icon("check", 14)} Correct`);
      setText("[data-preview-solved]", `${plural(solved, "number")} solved. Here comes another.`);
      setTimeout(() => {
        let n;
        do n = randInt(3, 254); while (n === target);
        target = n;
        targetEl.textContent = target;
        bits.forEach(b => b.setAttribute("aria-pressed", "false"));
        draw();
        setStatus("", "Your turn");
        waiting = false;
      }, 1400);
    });
  }
})();

// Flashcards under "Continue learning": the key terms due today (flashcards-core.js schedules them).
// Shown to students, and to visitors once they've started; a brand-new visitor sees the landing page.
(() => {
  const box = document.querySelector("[data-flashcards-strip]");
  const F = window.FlashcardsCore;
  if (!box || !F) return;
  const total = Number(pageData()?.cardTotal) || 0;
  const draw = () => {
    const cards = Profile.get().cards || {};
    const studied = Object.keys(cards).length, due = F.dueCount(cards, todayKey());
    const learned = Object.values(cards).filter(F.isLearned).length;
    if (!studied && document.body.dataset.role !== "student" && !Profile.get().xp) { box.hidden = true; return; }
    const tally = `You've studied ${fmtNum(studied)} of ${fmtNum(total)} key terms${learned ? ` and learned ${fmtNum(learned)}` : ""}.`;
    const text = !studied ? `Learn all ${fmtNum(total)} key terms with cards that come back just before you'd forget them.`
      : due ? `<b>${fmtNum(due)} ${due === 1 ? "key term is" : "key terms are"} ready to review.</b> ${tally}`
      : `Nothing due today. ${tally}`;
    box.innerHTML = `<span class="fc-strip__icon" aria-hidden="true">${icon("cards", 20)}</span>
      <div class="fc-strip__text"><h2 class="fc-strip__title">Flashcards</h2><p>${text}</p></div>
      <a class="btn ${due || !studied ? "btn--primary" : "btn--secondary"} fc-strip__go" href="/flashcards">${due ? `Review ${fmtNum(Math.min(due, 20))}` : studied ? "Learn more" : "Start"} ${icon("arrow", 15)}</a>`;
    box.hidden = false;
  };
  draw();
  // Cards reviewed in another tab: catch up when this one is looked at again.
  addEventListener("focus", draw);
})();
