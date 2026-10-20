// A lesson page. The server renders the lesson into the page; this decides where progress is saved.
const { mode, lesson, progress } = pageData();
const root = document.getElementById("lesson");

const localProgress = () => Account.readLessons();

if (mode === "template") {
  // Starter lessons are marked and saved in the browser, so they work for anyone.
  renderLessonView(root, lesson, {
    progress: localProgress()[lesson.slug] || {},
    record(sectionId, payload) {
      const store = localProgress();
      const mine = (store[lesson.slug] ??= {});
      const before = mine[sectionId]?.passed;
      mine[sectionId] = { passed: Boolean(before || payload.passed), code: payload.code ?? mine[sectionId]?.code, choice: payload.choice };
      // Saved in this browser, and to the player's account if they're signed in.
      Account.writeLessons(store);
      Account.schedule();
      return { passed: mine[sectionId].passed, firstPass: Boolean(payload.passed && !before) };
    },
  });
} else if (mode === "class") {
  renderLessonView(root, lesson, {
    progress,
    record: (sectionId, payload) => Api.call("POST", "/api/student/progress", { lessonId: lesson.id, sectionId, ...payload }),
  });
} else {
  renderLessonView(root, lesson, { showSolutions: true });
}
