// Teacher dashboard: the lists are rendered by the server; this handles tabs and actions.
const hour = new Date().getHours();
document.querySelector("[data-greeting]").textContent = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
document.querySelector("[data-today]").textContent = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

function showTab(tab) {
  document.querySelectorAll("[data-tab]").forEach(b => b.setAttribute("aria-selected", String(b.dataset.tab === tab)));
  document.querySelectorAll("[data-panel]").forEach(p => p.hidden = p.dataset.panel !== tab);
  try { sessionStorage.setItem("teacher-tab", tab); } catch {}
}
document.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => showTab(b.dataset.tab));
// ?tab=lessons (from "Set more lessons" on a class page) wins over the tab last used.
const askedTab = new URLSearchParams(location.search).get("tab");
if (askedTab && document.querySelector(`[data-tab="${CSS.escape(askedTab)}"]`)) showTab(askedTab);
else { try { const saved = sessionStorage.getItem("teacher-tab"); if (saved) showTab(saved); } catch {} }

const copyCode = document.getElementById("copy-code");
if (copyCode) copyCode.onclick = async () => {
  const code = document.getElementById("teacher-code").textContent.trim();
  try { await navigator.clipboard.writeText(code); toast("Teacher code copied", { emoji: "🔑" }); }
  catch { toast(`The teacher code is ${escapeHtml(code)}`, { kind: "error" }); }
};

document.getElementById("new-class").onclick = async () => {
  const created = await openModal({
    title: "New class",
    sub: "Give it a name your students will recognise.",
    body: `<label class="field"><span class="field__label">Class name</span><input class="input" name="name" required maxlength="60" placeholder="e.g. 10X/Cs1"></label>`,
    actions: [{ label: "Cancel", value: null }, { label: "Create class", primary: true, onClick: f => Api.call("POST", "/api/classes", { name: f.name.value }) }],
  });
  if (created) location.href = `/teacher/classes/${encodeURIComponent(created.id)}`;
};

async function openNewLesson(request) {
  try {
    const lesson = await request();
    location.href = `/teacher/lessons/${encodeURIComponent(lesson.id)}`;
  } catch (err) { toast(escapeHtml(err.message), { kind: "error" }); }
}

document.getElementById("new-lesson").onclick = () => openNewLesson(() => Api.call("POST", "/api/lessons", {
  title: "Untitled lesson", summary: "", spec: "2.2", published: false, classIds: [],
  sections: [{ type: "text", body: "## Introduction\nWrite what students will learn here." }],
}));

document.querySelectorAll("[data-template]").forEach(b => b.onclick = () =>
  openNewLesson(() => Api.call("POST", "/api/lessons/from-template", { slug: b.dataset.template })));

document.querySelectorAll("[data-delete]").forEach(b => b.onclick = async () => {
  if (!await confirmDialog(`Delete "${escapeHtml(b.dataset.title)}"?`, "Students will lose access to it and their progress on it will be deleted. This can't be undone.")) return;
  try {
    await Api.call("DELETE", `/api/lessons/${encodeURIComponent(b.dataset.delete)}`);
    location.reload();
  } catch (err) { toast(escapeHtml(err.message), { kind: "error" }); }
});
