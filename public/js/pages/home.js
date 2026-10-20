// Home: fills in the parts that depend on this player's progress (kept in their browser).
const $ = id => document.getElementById(id);
const p = Profile.get();
const prog = Levels.progress(p.xp);
const hour = new Date().getHours();

$("date").textContent = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
$("hello").textContent = `${hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening"}, ${p.name.startsWith("Player ") ? "player" : p.name.split(" ")[0]} 👋`;
if (p.xp) $("hello-sub").innerHTML = `You're a <b>${prog.rank}</b> on level ${prog.level}. ${fmtNum(prog.needed - prog.into)} XP until level ${prog.level + 1} – let's go!`;

const played = GAMES.filter(g => p.games[g.id]?.plays).length;
const stats = {
  level: [prog.level, prog.rank],
  streak: [p.streak.count || 0, p.streak.count ? "days in a row" : "play today to start one"],
  badges: [`${Object.keys(p.badges).length}/${BADGES.length}`, "unlocked"],
  played: [`${played}/${GAMES.length}`, played === GAMES.length ? "Explorer!" : "try them all"],
};
for (const [key, [value, meta]] of Object.entries(stats)) {
  document.querySelector(`[data-stat="${key}"]`).textContent = value;
  document.querySelector(`[data-stat-meta="${key}"]`).textContent = meta;
}

document.querySelectorAll("[data-best]").forEach(el => {
  const best = getBest(el.dataset.best);
  if (best) el.textContent = `🏆 Best ${fmtNum(best)} · `;
});

const d = dailyChallenge();
$("daily").innerHTML = `<div class="card__head" style="margin-bottom:0"><div><div class="page-head__eyebrow" style="margin-bottom:4px">${icon("calendar", 12)} Daily challenge</div>
  <div class="card__title t-title-3">${d.done ? "Done for today! ✅" : escapeHtml(d.text)}</div></div><span class="badge badge--accent">+${d.reward} XP</span></div>
  <div class="daily__game" style="--c1:${d.game.c1};--c2:${d.game.c2}">
    <div class="daily__icon" aria-hidden="true">${d.game.icon}</div>
    <div style="flex:1"><div class="t-headline">${d.game.name}</div><div class="c-3 t-callout">${escapeHtml(d.game.blurb)}</div></div>
    <a class="btn btn--primary btn--lg" href="${d.game.href}">${d.done ? "Play again" : "Play now"} ${icon("arrow", 16)}</a>
  </div>`;

// Suggest the first starter lesson that isn't finished.
let local = {};
try { local = JSON.parse(localStorage.getItem("csgame-lessons")) || {}; } catch {}
const tasksOf = l => l.sections.filter(s => s.type === "exercise" || s.type === "question");
const isDone = l => tasksOf(l).every(t => local[l.slug]?.[t.id]?.passed);
const nextLesson = LESSON_TEMPLATES.find(l => !isDone(l)) || LESSON_TEMPLATES[0];
const lessonsDone = LESSON_TEMPLATES.filter(isDone).length;
$("learn-card").innerHTML = `<div class="page-head__eyebrow" style="margin-bottom:4px">${icon("book", 12)} Learn Python</div>
  <div class="card__title t-title-3">${lessonsDone ? "Keep going" : "Start coding"}: ${escapeHtml(nextLesson.title)}</div>
  <div class="card__sub">${escapeHtml(nextLesson.summary)}</div>
  <div class="progress mt-2"><div style="width:${lessonsDone / LESSON_TEMPLATES.length * 100}%"></div></div>
  <div class="muted t-footnote mt-1">${lessonsDone} of ${LESSON_TEMPLATES.length} starter lessons complete</div>
  <div class="hstack mt-2"><a class="btn btn--primary" href="/learn/${nextLesson.slug}">${icon("play", 14)} Continue</a><a class="btn btn--ghost" href="/learn" id="class-link">All lessons</a></div>`;
Api.me().then(me => {
  if (me.role === "student") $("class-link").innerHTML = `${icon("users", 14)} ${escapeHtml(me.class?.name || "My class")}'s lessons`;
});
