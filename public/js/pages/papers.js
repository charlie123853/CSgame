// Practice papers: your best marks on each paper so far, printing a paper and its mark scheme, and
// (for teachers) setting a whole paper as homework.
const { classes = [] } = pageData() || {};
const paperOf = id => PRACTICE_PAPERS.find(p => p.id === id);
const marksOf = p => p.questions.reduce((t, q) => t + examMarks(q), 0);

// Adds up the best mark saved for each of the paper's questions, from exam practice or homework.
function drawBests() {
  const bests = Profile.get().exam || {};
  document.querySelectorAll("[data-paper]").forEach(card => {
    const p = paperOf(card.dataset.paper), max = marksOf(p);
    const tried = p.questions.filter(q => q.id in bests);
    const got = tried.reduce((t, q) => t + Math.min(examMarks(q), Number(bests[q.id]) || 0), 0);
    card.querySelector("[data-best]").innerHTML = tried.length
      ? `Your best: <b>${got} / ${max} marks</b> (${Math.round((got / max) * 100)}%)${tried.length < p.questions.length ? ` · ${tried.length} of ${p.questions.length} questions answered` : ""}`
      : "Not tried yet";
  });
}

const printOptions = p => ({ title: p.title, sections: p.sections, source: "paper" });

async function setHomework(p) {
  if (!classes.length) { toast("Create a class first, from your dashboard.", { kind: "error" }); return; }
  const week = new Date(Date.now() + 7 * 864e5).toLocaleDateString("en-CA");
  const made = await openModal({
    title: "Set as homework",
    sub: `${p.code} ${escapeHtml(p.title)}: ${p.questions.length} questions · ${marksOf(p)} marks. Students answer it online in exam practice, and you see their marks.`,
    body: `<label class="field"><span class="field__label">Class</span><select class="select" name="cls">${classes.map(c => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join("")}</select></label>
      <label class="field"><span class="field__label">Due date</span><input class="input" type="date" name="due" value="${week}" min="${new Date().toLocaleDateString("en-CA")}"></label>
      <label class="field"><span class="field__label">Title</span><input class="input" name="hwtitle" maxlength="120" value="${escapeHtml(`${p.code} ${p.title}`)}"></label>`,
    actions: [{ label: "Cancel", value: null }, { label: "Set homework", primary: true, onClick: f =>
      Api.call("POST", `/api/classes/${encodeURIComponent(f.cls.value)}/assignments`, {
        kind: "exam", details: { questions: p.questions.map(q => q.id) }, title: f.hwtitle.value,
        dueAt: f.due.value ? new Date(`${f.due.value}T23:59:00`).getTime() : null,
      }).then(a => ({ ...a, className: f.cls.selectedOptions[0].textContent })) }],
  });
  if (made) toast(`Set for ${escapeHtml(made.className)}: <b>${escapeHtml(made.title)}</b>`, { icon: "calendar-check", ms: 5000 });
}

document.querySelectorAll("[data-paper]").forEach(card => {
  const p = paperOf(card.dataset.paper);
  card.querySelector('[data-print="paper"]').onclick = () => PaperPrint.printPaper(p.questions, printOptions(p));
  card.querySelector('[data-print="scheme"]').onclick = () => PaperPrint.printScheme(p.questions, printOptions(p));
  const hw = card.querySelector("[data-homework]");
  if (hw) hw.onclick = () => setHomework(p);
});

drawBests();
