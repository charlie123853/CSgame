// Class page: the class is rendered by the server; this handles the actions.
const { classId, code, name, origin } = pageData();
const base = `/api/classes/${encodeURIComponent(classId)}`;

document.getElementById("copy").onclick = async () => {
  const text = `Join our CSGame class!\n1. Go to ${origin}/signup?class=${code} and create an account (or log in at ${origin}/login if you already have one)\n2. Our class code is ${code} – it's filled in for you on the sign-up page, or enter it under Python lessons\n3. Remember your username and password!`;
  try { await navigator.clipboard.writeText(text); toast("Instructions copied – paste them into Teams, Classroom or the board", { emoji: "📋" }); }
  catch { toast("Couldn't copy – the code is " + code, { kind: "error" }); }
};

document.getElementById("rename").onclick = async () => {
  const res = await openModal({
    title: "Rename class",
    body: `<label class="field"><span class="field__label">Class name</span><input class="input" name="name" required maxlength="60" value="${escapeHtml(name)}"></label>`,
    actions: [{ label: "Cancel", value: null }, { label: "Save", primary: true, onClick: f => Api.call("PATCH", base, { name: f.name.value }) }],
  });
  if (res) location.reload();
};

document.getElementById("delete").onclick = async () => {
  if (!await confirmDialog(`Delete ${escapeHtml(name)}?`, "Students keep their accounts and progress but leave the class. Your lessons are kept. This can't be undone.", "Delete class")) return;
  try { await Api.call("DELETE", base); }
  catch (err) { toast(`Couldn't delete the class: ${escapeHtml(err.message)}`, { kind: "error" }); return; }
  location.href = "/teacher";
};

// Readable temporary passwords, e.g. "tiger-river-42".
function tempPassword() {
  const words = ["tiger", "river", "pixel", "rocket", "maple", "comet", "lemon", "otter", "cloud", "piano", "cactus", "falcon", "mango", "nova", "pebble", "quartz"];
  return `${pick(words)}-${pick(words)}-${randInt(10, 99)}`;
}

document.querySelectorAll("[data-password]").forEach(b => b.onclick = async () => {
  const res = await openModal({
    title: `Reset ${escapeHtml(b.dataset.name)}'s password`,
    sub: `Their username is <b>@${escapeHtml(b.dataset.username)}</b>. Tell them the new password; they'll be signed out and can change it on their profile page.`,
    body: `<label class="field"><span class="field__label">New password</span><input class="input t-mono" name="password" required minlength="8" value="${tempPassword()}"></label>`,
    actions: [{ label: "Cancel", value: null }, { label: "Reset password", primary: true, onClick: async f => { await Api.call("POST", `${base}/students/${b.dataset.password}/password`, { password: f.password.value }); return f.password.value; } }],
  });
  if (res) toast(`${escapeHtml(b.dataset.name)}'s new password is <b>${escapeHtml(res)}</b>`, { emoji: "🔑", ms: 10000 });
});

document.querySelectorAll("[data-remove]").forEach(b => b.onclick = async () => {
  if (!await confirmDialog(`Remove ${escapeHtml(b.dataset.name)} from ${escapeHtml(name)}?`, "They keep their account and progress, but won't see this class's lessons. They can rejoin with the class code.", "Remove")) return;
  try { await Api.call("DELETE", `${base}/students/${b.dataset.remove}`); }
  catch (err) { toast(`Couldn't remove ${escapeHtml(b.dataset.name)}: ${escapeHtml(err.message)}`, { kind: "error" }); return; }
  location.reload();
});

document.querySelectorAll("[data-student]").forEach(b => b.onclick = async () => {
  let work;
  try { work = await Api.call("GET", `${base}/students/${b.dataset.student}/lessons/${b.dataset.lesson}`); }
  catch (err) { toast(escapeHtml(err.message), { kind: "error" }); return; }
  const byId = Object.fromEntries(work.progress.map(p => [p.sectionId, p]));
  let n = 0;
  const body = work.lesson.sections.map(s => {
    const p = byId[s.id];
    const status = !p ? '<span class="badge">○ Not tried</span>' : p.passed ? '<span class="badge badge--success">✓ Passed</span>' : '<span class="badge badge--danger">✗ Not yet</span>';
    const tries = p ? `<span class="muted t-footnote">${p.attempts} attempt${p.attempts === 1 ? "" : "s"} · ${timeAgo(p.updatedAt)}</span>` : "";
    if (s.type === "question") {
      return `<div class="item" style="display:block"><div class="hstack"><b>❓ ${escapeHtml(s.question)}</b><span class="spacer"></span>${status}</div>
        ${p ? `<div class="mt-1 t-callout">Answered: <b>${escapeHtml(s.options[p.choice] ?? "?")}</b> ${tries}</div>` : ""}</div>`;
    }
    n++;
    return `<div class="item" style="display:block"><div class="hstack"><b>🧩 Task ${n}: ${escapeHtml(s.title || "")}</b><span class="spacer"></span>${tries}${status}</div>
      ${p?.code ? `<pre class="code mt-1">${highlightPython(p.code)}</pre>` : ""}</div>`;
  }).join("");
  openModal({
    title: `${escapeHtml(work.student.name)} · ${escapeHtml(work.lesson.title)}`,
    body: `<div class="item-stack">${body || '<p class="muted">This lesson has no tasks.</p>'}</div>`,
    actions: [{ label: "Close", primary: true, value: true }],
    onOpen: f => f.classList.add("wide"),
  });
});

// --- Scores: each student's exam practice marks and game scores -----------------------------
const { students = [], sections = {}, sectionTotals = {}, levels = {}, starTotal = 0, games = [], lessons = [], templates = [], homework = [] } = pageData();
const studentById = Object.fromEntries(students.map(s => [s.id, s]));
const pctText = v => (v === null || v === undefined ? "–" : `${v}%`);
const heatClass = v => (v === null || v === undefined ? "heat--none" : v >= 70 ? "heat--hi" : v >= 40 ? "heat--mid" : "heat--lo");
const starsHTML = n => `<span class="scores__stars" aria-label="${n} star${n === 1 ? "" : "s"}">${[0, 1, 2].map(i => icon("star", 13, i < n ? "icon--fill" : "")).join("")}</span>`;

// The best score in one game, as a column of the game scores table.
const gamePick = document.getElementById("game-pick");
function showGame(id) {
  const g = games.find(x => x.id === id);
  if (!g) return;
  document.getElementById("game-head").textContent = `Best in ${g.name}`;
  document.querySelectorAll("[data-game-cell]").forEach(td => {
    const r = studentById[td.dataset.gameCell]?.report.games[id];
    td.innerHTML = r && r.best ? `${fmtNum(r.best)} ${starsHTML(r.stars)}` : '<span class="muted">–</span>';
  });
}
if (gamePick) {
  // Start on the game most of the class has played.
  const popular = games.slice().sort((a, b) =>
    students.filter(s => s.report.games[b.id].plays).length - students.filter(s => s.report.games[a.id].plays).length)[0];
  if (popular) gamePick.value = popular.id;
  gamePick.onchange = () => showGame(gamePick.value);
  showGame(gamePick.value);
}

function reportHTML(s) {
  const r = s.report, e = r.exam;
  const totalQuestions = Object.values(sectionTotals).reduce((t, x) => t + x.questions, 0);
  const stat = (label, value, meta = "") => `<div class="stat-strip__item"><div class="stat-strip__label">${label}</div><div class="stat-strip__value">${value}</div>${meta ? `<div class="stat-strip__meta">${meta}</div>` : ""}</div>`;
  const sectionRows = Object.entries(sections).map(([code, name]) => {
    const x = e.sections[code];
    return `<li class="report__row"><span class="spec-tag">${code}</span><span class="report__name">${escapeHtml(name)}</span>
      <div class="progress progress--sm report__bar"><div class="${heatClass(x.pct)}" style="width:${x.pct || 0}%"></div></div>
      <span class="report__marks"><span class="heat ${heatClass(x.pct)}">${pctText(x.pct)}</span>
      <span class="muted">${x.questions ? `${x.earned}/${x.attempted} marks · ${x.questions} of ${sectionTotals[code].questions} questions` : "not tried"}</span></span></li>`;
  }).join("");
  const levelCells = Object.entries(levels).map(([lv, name]) => {
    const x = e.levels[lv];
    return `<div class="report__level"><span class="report__level-name">${name}</span><span class="heat ${heatClass(x.pct)}">${pctText(x.pct)}</span><span class="muted t-footnote">${x.questions} question${x.questions === 1 ? "" : "s"}</span></div>`;
  }).join("");
  const played = games.filter(g => r.games[g.id].plays || r.games[g.id].best).sort((a, b) => r.games[b.id].stars - r.games[a.id].stars || r.games[b.id].best - r.games[a.id].best);
  const gameRows = played.map(g => {
    const x = r.games[g.id];
    return `<li class="report__game" data-topic="${g.topic}"><span class="icon-tile icon-tile--sm" aria-hidden="true">${icon(g.svg, 15)}</span>
      <span class="report__game-name">${escapeHtml(g.name)}</span><span class="report__game-best">${x.best ? fmtNum(x.best) : "–"}</span>${starsHTML(x.stars)}
      <span class="muted t-footnote">${x.plays} play${x.plays === 1 ? "" : "s"}</span></li>`;
  }).join("");
  return `<div class="report">
    <p class="report__meta">@${escapeHtml(s.username)} · Level ${s.level} · ${fmtNum(s.xp)} XP · seen ${timeAgo(s.lastSeen)}</p>
    <div class="stat-strip report__stats" style="--cols:4">
      ${stat("Exam score", pctText(e.pct), e.questions ? `${e.earned} of ${e.attempted} marks` : "not started")}
      ${stat("Questions tried", `${e.questions}`, `of ${totalQuestions}`)}
      ${stat("Best mini mock", pctText(e.mockBest))}
      ${stat("Game stars", `${r.stars}`, `of ${starTotal}`)}
    </div>
    <h3 class="report__title">Exam practice by topic</h3>
    <ul class="report__rows">${sectionRows}</ul>
    <div class="report__levels">${levelCells}</div>
    <h3 class="report__title">Games <span class="muted t-footnote">${played.length} of ${games.length} played · ${r.badges} badge${r.badges === 1 ? "" : "s"} · best combo ${r.bestCombo}</span></h3>
    ${played.length ? `<ul class="report__games">${gameRows}</ul>` : '<p class="muted">No games played yet.</p>'}
  </div>`;
}

document.querySelectorAll("[data-report]").forEach(b => b.onclick = () => {
  const s = studentById[b.dataset.report];
  if (!s) return;
  openModal({
    title: `${escapeHtml(s.avatar)} ${escapeHtml(s.name)}`,
    body: reportHTML(s) + `<label class="field report__message"><span class="field__label">Send ${escapeHtml(s.name)} a message</span>
      <textarea class="textarea" name="message" rows="2" maxlength="1000" placeholder="Only ${escapeHtml(s.name)} will see it, on their home page."></textarea></label>`,
    actions: [
      { label: "Close", value: true },
      { label: "Send message", primary: true, onClick: async f => {
        if (!f.message.value.trim()) { f.message.focus(); return false; }
        await Api.call("POST", `${base}/messages`, { body: f.message.value, studentId: s.id });
        toast(`Message sent to ${escapeHtml(s.name)}`, { icon: "check" });
      } },
    ],
    onOpen: f => f.classList.add("wide"),
  });
});

// A spreadsheet of everyone's scores. Cells that a spreadsheet could read as a formula are
// prefixed with an apostrophe, because names come from the students.
function csvCell(v) {
  let text = v === null || v === undefined ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(text)) text = "'" + text;
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}
const downloadBtn = document.getElementById("download");
if (downloadBtn) downloadBtn.onclick = () => {
  const head = ["Name", "Username", "Level", "XP", "Last seen", "Exam score %", "Exam marks earned", "Exam marks attempted", "Exam questions tried",
    ...Object.keys(sections).map(c => `${c} ${sections[c]} %`), ...Object.values(levels).map(n => `${n} %`), "Best mini mock %",
    "Games played", "Stars", "Badges", "Best combo", ...games.map(g => `${g.name} best`)];
  const rows = students.map(s => {
    const r = s.report, e = r.exam;
    return [s.name, s.username, s.level, s.xp, new Date(s.lastSeen).toISOString().slice(0, 10), e.pct, e.earned, e.attempted, e.questions,
      ...Object.keys(sections).map(c => e.sections[c].pct), ...Object.keys(levels).map(lv => e.levels[lv].pct), e.mockBest,
      r.played, r.stars, r.badges, r.bestCombo, ...games.map(g => r.games[g.id].best || "")];
  });
  const csv = [head, ...rows].map(row => row.map(csvCell).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: `${name.replace(/[^\w\- ]+/g, "")} scores ${todayKey()}.csv` });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

// --- Homework ----------------------------------------------------------------------------------
const nextWeek = () => { const d = new Date(Date.now() + 7 * 864e5); return d.toLocaleDateString("en-CA"); };
const option = (value, label, selected = false) => `<option value="${escapeHtml(value)}"${selected ? " selected" : ""}>${escapeHtml(label)}</option>`;

function homeworkForm() {
  const sectionBoxes = Object.entries(sections).map(([code, title]) =>
    `<label class="check hw-form__section"><input type="checkbox" name="section" value="${code}"><span><b>${code}</b> ${escapeHtml(title)}</span></label>`).join("");
  return `
    <div class="segmented hw-form__kinds" role="radiogroup" aria-label="Type of homework">
      <label><input type="radio" name="kind" value="exam" checked> Exam questions</label>
      <label><input type="radio" name="kind" value="game"> A game</label>
      <label><input type="radio" name="kind" value="lesson"> A Python lesson</label>
    </div>
    <div data-kind-panel="exam" class="hw-form__panel">
      <fieldset class="field"><legend class="field__label">Topics <span class="muted">(none ticked means any topic)</span></legend><div class="hw-form__sections">${sectionBoxes}</div></fieldset>
      <div class="hw-form__row">
        <fieldset class="field"><legend class="field__label">Levels</legend><div class="hstack">
          ${Object.entries(levels).map(([lv, n]) => `<label class="check"><input type="checkbox" name="level" value="${lv}"${lv !== "3" ? " checked" : ""}> ${n}</label>`).join("")}</div></fieldset>
        <label class="field"><span class="field__label">Questions</span><select class="select" name="count">${[3, 5, 8, 10, 15].map(n => option(n, `${n} questions`, n === 5)).join("")}</select></label>
      </div>
    </div>
    <div data-kind-panel="game" class="hw-form__panel" hidden>
      <div class="hw-form__row">
        <label class="field"><span class="field__label">Game</span><select class="select" name="game">${games.map(g => option(g.id, g.name)).join("")}</select></label>
        <label class="field"><span class="field__label">Target score</span><input class="input" name="target" type="number" min="1" step="1" value="${games[0]?.target || 100}"></label>
      </div>
      <p class="field__hint">The target starts at the game's two-star score. Students who already beat it are done straight away.</p>
    </div>
    <div data-kind-panel="lesson" class="hw-form__panel" hidden>
      <label class="field"><span class="field__label">Lesson</span><select class="select" name="lesson">
        ${lessons.length ? `<optgroup label="Your lessons">${lessons.map(l => option("own:" + l.id, l.title + (l.published ? "" : " (draft)"))).join("")}</optgroup>` : ""}
        <optgroup label="Starter lessons">${templates.map(t => option("starter:" + t.slug, t.title)).join("")}</optgroup></select></label>
      <p class="field__hint">Setting one of your lessons as homework sets it for this class and publishes it.</p>
    </div>
    <div class="hw-form__row">
      <label class="field"><span class="field__label">Due date</span><input class="input" type="date" name="due" value="${nextWeek()}" min="${new Date().toLocaleDateString("en-CA")}"></label>
      <label class="field"><span class="field__label">Title <span class="muted">(optional)</span></span><input class="input" name="title" maxlength="120" placeholder="Made from your choices"></label>
    </div>
    <label class="field"><span class="field__label">Instructions <span class="muted">(optional)</span></span><textarea class="textarea" name="notes" rows="2" maxlength="500" placeholder="E.g. Aim for at least 70%. Use the mark scheme honestly."></textarea></label>`;
}

document.getElementById("set-homework")?.addEventListener("click", async () => {
  const made = await openModal({
    title: "Set homework",
    sub: "It appears on your students' home pages, and ticks itself off as they do it.",
    body: homeworkForm(),
    actions: [{ label: "Cancel", value: null }, { label: "Set homework", primary: true, onClick: async f => {
      const kind = f.kind.value, details = {};
      if (kind === "exam") {
        details.sections = [...f.querySelectorAll("[name=section]:checked")].map(x => x.value);
        details.levels = [...f.querySelectorAll("[name=level]:checked")].map(x => Number(x.value));
        details.count = Number(f.count.value);
      } else if (kind === "game") { details.game = f.game.value; details.target = Number(f.target.value); }
      else { const [type, id] = f.lesson.value.split(/:(.*)/); details[type === "own" ? "lesson" : "slug"] = id; }
      // Due at the end of the chosen day.
      const dueAt = f.due.value ? new Date(`${f.due.value}T23:59:00`).getTime() : null;
      return Api.call("POST", `${base}/assignments`, { kind, details, dueAt, title: f.elements.title.value, notes: f.elements.notes.value });
    } }],
    onOpen: f => {
      f.classList.add("wide");
      const show = () => f.querySelectorAll("[data-kind-panel]").forEach(p => { p.hidden = p.dataset.kindPanel !== f.kind.value; });
      f.querySelectorAll("[name=kind]").forEach(r => r.addEventListener("change", show));
      f.game.addEventListener("change", () => { f.target.value = games.find(g => g.id === f.game.value)?.target || 100; });
    },
  });
  if (made) { toast(`Homework set: <b>${escapeHtml(made.title)}</b>`, { icon: "calendar-check" }); location.reload(); }
});

const STATE_TEXT = { done: "Done", started: "Started", todo: "Not started", overdue: "Overdue" };
document.querySelectorAll("[data-hw-results]").forEach(b => b.onclick = () => {
  const a = homework.find(x => x.id === b.dataset.hwResults);
  if (!a) return;
  const order = { overdue: 0, todo: 1, started: 2, done: 3 };
  const rows = students.slice().sort((x, y) => order[a.statuses[x.id]?.state] - order[a.statuses[y.id]?.state] || x.name.localeCompare(y.name)).map(s => {
    const st = a.statuses[s.id] || { state: "todo", detail: "", progress: 0 };
    return `<tr><th scope="row">${escapeHtml(s.avatar)} ${escapeHtml(s.name)}</th><td><span class="hw-state hw-state--${st.state}">${STATE_TEXT[st.state]}</span></td>
      <td>${escapeHtml(st.detail)}</td><td class="num">${st.score !== null && st.score !== undefined && a.kind === "exam" ? `${st.score}%` : st.progress + "%"}</td></tr>`;
  }).join("");
  openModal({
    title: escapeHtml(a.title),
    sub: escapeHtml(a.due),
    body: `<div class="table-scroll"><table class="table scores-table"><thead><tr><th>Student</th><th>Status</th><th>Progress</th><th class="num">${a.kind === "exam" ? "Score" : "Done"}</th></tr></thead><tbody>${rows}</tbody></table></div>`,
    actions: [{ label: "Close", primary: true, value: true }],
    onOpen: f => f.classList.add("wide"),
  });
});

document.querySelectorAll("[data-hw-delete]").forEach(b => b.onclick = async () => {
  if (!await confirmDialog(`Delete “${escapeHtml(b.dataset.title)}”?`, "It disappears from your students' homework. Their marks and scores are kept.", "Delete")) return;
  try { await Api.call("DELETE", `${base}/assignments/${b.dataset.hwDelete}`); location.reload(); }
  catch (err) { toast(escapeHtml(err.message), { kind: "error" }); }
});

// --- Messages and settings ------------------------------------------------------------------------
document.getElementById("message-form")?.addEventListener("submit", async e => {
  e.preventDefault();
  const body = e.target.body.value.trim();
  if (!body) return e.target.body.focus();
  try { await Api.call("POST", `${base}/messages`, { body }); location.reload(); }
  catch (err) { toast(escapeHtml(err.message), { kind: "error" }); }
});
document.querySelectorAll("[data-msg-delete]").forEach(b => b.onclick = async () => {
  try { await Api.call("DELETE", `${base}/messages/${b.dataset.msgDelete}`); b.closest("li").remove(); }
  catch (err) { toast(escapeHtml(err.message), { kind: "error" }); }
});
document.getElementById("leaderboard-toggle")?.addEventListener("change", async e => {
  try {
    const r = await Api.call("PATCH", `${base}/settings`, { leaderboard: e.target.checked });
    toast(r.leaderboard ? "Students can see the class leaderboard" : "The leaderboard is hidden from students", { icon: "trophy", kind: "info" });
  } catch (err) { e.target.checked = !e.target.checked; toast(escapeHtml(err.message), { kind: "error" }); }
});

// --- Adding students in bulk, with login cards ----------------------------------------------------
function loginCards(list, cls) {
  return `<h1>${escapeHtml(cls.name)}: CSGame logins</h1><p class="ps-sub">Cut along the dashed lines. Students log in at ${escapeHtml(origin)}/login and can change their password on their profile page.</p>
    <div class="ps-cards">${list.map(s => `<div class="ps-card"><div class="ps-card__site">CSGame · ${escapeHtml(origin.replace(/^https?:\/\//, ""))}/login</div>
      <div class="ps-card__name">${escapeHtml(s.name)}</div>
      <dl><dt>Username</dt><dd>${escapeHtml(s.username)}</dd><dt>Password</dt><dd>${escapeHtml(s.password)}</dd></dl>
      <div class="ps-card__note">Class: ${escapeHtml(cls.name)} · Keep your password secret.</div></div>`).join("")}</div>`;
}
document.getElementById("add-students")?.addEventListener("click", async () => {
  const res = await openModal({
    title: "Add students",
    sub: `Create accounts for students who don't have one yet. They're put straight into ${escapeHtml(name)}. Students who already have an account can join with the class code instead.`,
    body: `<label class="field"><span class="field__label">Names, one per line</span><textarea class="textarea" name="names" rows="8" placeholder="Amara Okafor\nBen Carter\nChloe Singh"></textarea>
      <span class="field__hint">Up to 60 at a time. Usernames and passwords are made for you, and you can print them as login cards.</span></label>`,
    actions: [{ label: "Cancel", value: null }, { label: "Create accounts", primary: true, onClick: f => Api.call("POST", `${base}/students/bulk`, { names: f.names.value.split("\n") }) }],
  });
  if (!res) return;
  const rows = res.students.map(s => `<tr><th scope="row">${escapeHtml(s.name)}</th><td class="t-mono">${escapeHtml(s.username)}</td><td class="t-mono">${escapeHtml(s.password)}</td></tr>`).join("");
  await openModal({
    title: `${res.students.length} account${res.students.length === 1 ? "" : "s"} created`,
    sub: "Print the login cards or download the list now: the passwords won't be shown again. You can reset any password later.",
    body: `<div class="table-scroll"><table class="table scores-table"><thead><tr><th>Name</th><th>Username</th><th>Password</th></tr></thead><tbody>${rows}</tbody></table></div>`,
    actions: [
      { label: "Download list (CSV)", onClick: () => {
        const csv = [["Name", "Username", "Password"], ...res.students.map(s => [s.name, s.username, s.password])].map(r => r.map(csvCell).join(",")).join("\r\n");
        const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
        const a = Object.assign(document.createElement("a"), { href: url, download: `${name.replace(/[^\w\- ]+/g, "")} logins.csv` });
        document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
        return false;
      } },
      { label: "Done", value: true },
      { label: "Print login cards", primary: true, onClick: () => { printSheet(loginCards(res.students, res.class), `${res.class.name} logins`); return false; } },
    ],
    onOpen: f => f.classList.add("wide"),
  });
  location.reload();
});
