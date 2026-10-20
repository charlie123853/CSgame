// Python lessons: progress badges for starter lessons (kept in this browser), joining and leaving a class.
let local = {};
try { local = JSON.parse(localStorage.getItem("csgame-lessons")) || {}; } catch {}

document.querySelectorAll("#templates [data-slug]").forEach(item => {
  const lesson = LESSON_TEMPLATES.find(l => l.slug === item.dataset.slug);
  const tasks = lesson.sections.filter(s => s.type === "exercise" || s.type === "question");
  const done = tasks.filter(t => local[lesson.slug]?.[t.id]?.passed).length;
  const badge = item.querySelector("[data-progress]");
  if (done === tasks.length) { badge.className = "badge badge--success"; badge.textContent = "✓ Complete"; }
  else if (done) { badge.className = "badge badge--warning"; badge.textContent = `◐ ${done}/${tasks.length}`; }
});

const join = document.getElementById("join");
if (join) {
  join.onsubmit = async e => {
    e.preventDefault();
    const f = new FormData(join);
    const error = document.getElementById("join-error");
    error.textContent = "";
    try {
      const res = await Api.call("POST", "/api/student/join", { code: f.get("code"), name: f.get("name"), pin: f.get("pin") });
      const p = Profile.get();
      if (p.name.startsWith("Player ")) { p.name = res.user.name; Profile.save(); }
      scheduleSync();
      location.reload();
    } catch (err) { error.textContent = err.message; }
  };
}

document.getElementById("leave")?.addEventListener("click", async () => {
  await Api.call("POST", "/api/logout").catch(() => {});
  location.reload();
});
