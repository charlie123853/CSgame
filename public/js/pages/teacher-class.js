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
