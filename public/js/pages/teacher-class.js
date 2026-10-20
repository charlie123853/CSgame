// Class page: the class is rendered by the server; this handles the actions.
const { classId, code, name, joinUrl } = pageData();
const base = `/api/classes/${encodeURIComponent(classId)}`;

document.getElementById("copy").onclick = async () => {
  const text = `Join our CSGame class!\n1. Go to ${joinUrl}\n2. Enter the class code: ${code}\n3. Type your name and choose a 4-digit PIN (remember it!)`;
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
  if (!await confirmDialog(`Delete ${escapeHtml(name)}?`, "All students in this class, and their progress, will be removed. Your lessons are kept. This can't be undone.", "Delete class")) return;
  await Api.call("DELETE", base);
  location.href = "/teacher";
};

document.querySelectorAll("[data-pin]").forEach(b => b.onclick = async () => {
  const res = await openModal({
    title: `Reset ${escapeHtml(b.dataset.name)}'s PIN`,
    sub: "Tell them the new PIN. They'll be signed out and can sign back in with it.",
    body: `<label class="field"><span class="field__label">New 4-digit PIN</span><input class="input t-mono" name="pin" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" required value="${String(randInt(0, 9999)).padStart(4, "0")}"></label>`,
    actions: [{ label: "Cancel", value: null }, { label: "Reset PIN", primary: true, onClick: async f => { await Api.call("POST", `${base}/students/${b.dataset.pin}/pin`, { pin: f.pin.value }); return f.pin.value; } }],
  });
  if (res) toast(`${escapeHtml(b.dataset.name)}'s new PIN is <b>${res}</b>`, { emoji: "🔑", ms: 8000 });
});

document.querySelectorAll("[data-remove]").forEach(b => b.onclick = async () => {
  if (!await confirmDialog(`Remove ${escapeHtml(b.dataset.name)}?`, "Their progress in this class will be deleted.", "Remove")) return;
  await Api.call("DELETE", `${base}/students/${b.dataset.remove}`);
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
