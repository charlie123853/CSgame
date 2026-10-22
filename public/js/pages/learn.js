// Python lessons: starter-lesson progress badges, and joining or leaving a class.
const local = Account.readLessons();

document.querySelectorAll("#templates [data-slug]").forEach(item => {
  const lesson = LESSON_TEMPLATES.find(l => l.slug === item.dataset.slug);
  const tasks = lesson.sections.filter(s => s.type === "exercise" || s.type === "question");
  const done = tasks.filter(t => local[lesson.slug]?.[t.id]?.passed).length;
  const badge = item.querySelector("[data-progress]");
  const step = item.querySelector(".lesson-step");
  if (done === tasks.length) {
    badge.className = "badge badge--success"; badge.innerHTML = `${icon("check", 12)} Complete`;
    step.dataset.state = "done"; step.innerHTML = icon("check", 15);
  } else if (done) {
    badge.className = "badge badge--warning"; badge.textContent = `${done} of ${tasks.length} done`;
    step.dataset.state = "doing";
  }
});

const join = document.getElementById("join");
if (join) {
  join.onsubmit = async e => {
    e.preventDefault();
    const error = document.getElementById("join-error");
    error.textContent = "";
    try {
      const res = await Api.call("POST", "/api/student/join", { code: new FormData(join).get("code") });
      if (!res.joined) { error.textContent = `You're already in ${res.class.name}.`; return; }
      location.reload();
    } catch (err) { error.textContent = err.message; }
  };
}

document.querySelectorAll("[data-leave]").forEach(b => b.onclick = async () => {
  if (!await confirmDialog(`Leave ${escapeHtml(b.dataset.name)}?`, "You'll stop seeing its lessons and leaderboard. You can rejoin with the class code.", "Leave class")) return;
  await Api.call("POST", "/api/student/leave", { classId: b.dataset.leave });
  location.reload();
});
