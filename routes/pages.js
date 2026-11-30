// Page routes, rendered with EJS. Data that lives in the database (classes, lessons, progress,
// leaderboards) is rendered here; the browser keeps a copy of each player's XP and scores.
"use strict";

const express = require("express");
const { HttpError } = require("../lib/security");
const m = require("../lib/model");
const { GAMES, BADGES, SPEC_SECTIONS } = require("../public/js/catalog.js");
const { EXAM_QUESTIONS, COMMAND_WORDS, examMarks } = require("../public/js/exam-questions.js");
const { PRACTICE_PAPERS } = require("../public/js/exam-papers.js");
const { CHANGELOG } = require("../public/js/changelog.js");
const { TOPICS, QUESTIONS } = require("../public/js/questions.js");
const { GLOSSARY } = require("../public/js/glossary.js");
const { LESSON_TEMPLATES } = require("../public/js/lesson-templates.js");
const SPEC = require("../lib/spec");
const { SEARCH_INDEX } = require("../lib/topics");
const { classExamSummary, SECTION_TOTALS, EXAM_TOTAL, LEVEL_NAMES, STAR_TOTAL } = require("../lib/reports");
const hw = require("../lib/homework");
const { STAR_TARGETS } = require("../public/js/catalog.js");
const DAY = 24 * 60 * 60 * 1000;
const { teacherCode } = require("../lib/teacher-code");
const db = require("../lib/db");
const emails = require("../lib/account-email");
const announcements = require("../lib/broadcast");
const mail = require("../lib/mailer");
const status = require("../lib/status");

const router = express.Router();
const isTeacher = req => req.user?.role === "teacher";
const isStudent = req => req.user?.role === "student";
const taskCount = lesson => lesson.sections.filter(s => s.type === "exercise" || s.type === "question").length;
// Lets a page handler be async: anything it throws goes to the error page.
const page = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
// Only allow redirects back to a page on this site.
const safeNext = value => (typeof value === "string" && /^\/(?!\/)[\w\-./?=&%]*$/.test(value) ? value : "/");

// Pages that depend on who's signed in must never be cached.
router.use((req, res, next) => { res.set("Cache-Control", "no-store"); next(); });

router.get("/", page(async (req, res) => {
  let homework = [], messages = [];
  if (isStudent(req)) {
    const { student, classes } = req.user;
    homework = (await hw.studentHomework(student, classes)).filter(a => a.state !== "done").slice(0, 4);
    messages = await hw.studentMessages(student, classes, { limit: 3, since: Date.now() - 14 * DAY });
  }
  // "Trusted by N teachers" on the landing page: the real number of teacher accounts.
  const teacherCount = req.user ? 0 : Number((await db.one("SELECT COUNT(*) AS n FROM teachers")).n);
  res.render("index", {
    title: "CSGame – GCSE Computer Science Games", active: "home", templates: LESSON_TEMPLATES, badgeCount: BADGES.length, homework, messages, teacherCount,
    cardTotal: Object.values(GLOSSARY).flat().length,
  });
}));

for (const game of GAMES) {
  router.get(game.href, (req, res) => res.render(`games/${game.id}`, {
    title: `${game.name} – CSGame`, active: game.id, game,
    topicCounts: Object.fromEntries(Object.keys(TOPICS).map(t => [t, QUESTIONS.filter(q => q.t === t).length])),
    topics: TOPICS,
  }));
}

// --- Exam practice --------------------------------------------------------------
router.get("/exam", page(async (req, res) => {
  // ?set=<homework id>: a student doing exam questions their teacher set.
  let set = null;
  if (isStudent(req) && req.query.set) {
    const a = (await hw.studentHomework(req.user.student, req.user.classes)).find(x => x.id === String(req.query.set) && x.kind === "exam");
    if (a) set = { id: a.id, title: a.title, questions: a.details.questions, due: a.due, className: a.className };
  }
  // ?paper=<id>: sitting one of the full practice papers, in order and timed.
  const found = !set && req.query.paper ? PRACTICE_PAPERS.find(p => p.id === String(req.query.paper)) : null;
  const paper = found && { ...paperSummary(found), questions: found.questions.map(q => q.id) };
  res.render("exam", {
  title: paper ? `${paper.code} ${paper.title} – CSGame` : "Exam Practice – CSGame", active: paper ? "practice" : "exam", commandWords: COMMAND_WORDS, xpPerMark: 4, set, paper,
  pageData: set ? { set } : paper ? { paper } : undefined,
  description: "OCR GCSE Computer Science (J277) exam-style questions with mark schemes, by topic or as mini mock papers.",
  sections: Object.entries(SPEC_SECTIONS).map(([code, name]) => {
    const qs = EXAM_QUESTIONS.filter(q => q.spec === code);
    return { code, name, questions: qs.length, marks: qs.reduce((t, q) => t + examMarks(q), 0) };
  }),
  });
}));

// --- Practice papers --------------------------------------------------------------
// Full-length papers written in the style of OCR's J277 papers, to sit online or print with a mark scheme.
function paperSummary(p) {
  return {
    id: p.id, code: p.code, name: p.name, title: p.title, minutes: p.minutes, sections: p.sections || null,
    marks: p.questions.reduce((t, q) => t + examMarks(q), 0), count: p.questions.length,
    topics: [...new Set(p.questions.map(q => q.spec))].sort().map(code => ({ code, name: SPEC_SECTIONS[code] })),
  };
}
router.get("/papers", page(async (req, res) => {
  const classes = isTeacher(req) ? (await m.teacherClasses(req.user.teacher)).map(c => ({ id: c.id, name: c.name })) : [];
  res.render("papers", {
    title: "Practice Papers – CSGame", active: "practice", practicePapers: PRACTICE_PAPERS.map(paperSummary),
    description: "Full-length GCSE Computer Science practice papers in the style of OCR J277, with mark schemes. Sit them online against the clock or print them.",
    pageData: { classes },
  });
}));

// --- What's new ----------------------------------------------------------------------
router.get("/changelog", (req, res) => res.render("changelog", {
  title: "What's new – CSGame", active: "changelog", entries: CHANGELOG,
  description: "Every update to CSGame, the GCSE Computer Science revision site, newest first.",
}));

// --- The app ---------------------------------------------------------------------
// CSGame installs as an app (public/sw.js, public/js/pwa.js). /app says how; /offline is shown when
// a page the app hasn't saved is opened with no connection; offline-pages.json lists what it saves.
const OFFLINE_PAGES = ["/", "/offline", "/exam", "/papers", "/spec", "/flashcards", "/profile", "/changelog",
  ...GAMES.filter(g => g.ready !== false).map(g => g.href)];
const offlineGames = () => GAMES.filter(g => g.ready !== false);

router.get("/app", (req, res) => res.render("app", {
  title: "Get the app – CSGame", active: "app", styles: ["app"], gameCount: offlineGames().length,
  description: "Install CSGame on your phone, tablet or computer. It opens full screen and the games work offline.",
}));
router.get("/offline", (req, res) => res.render("offline", {
  title: "You're offline – CSGame", active: "offline", styles: ["app"], list: offlineGames(),
}));
// What search looks through (public/js/search.js): lessons, spec sections and key terms. It only
// changes when the code does, so it's cached with the scripts' stamp.
router.get("/search.json", (req, res) => {
  res.set("Cache-Control", req.query.v ? "public, max-age=31536000, immutable" : "no-cache").json(SEARCH_INDEX);
});
router.get("/app/offline-pages.json", (req, res) => res.json({
  pages: OFFLINE_PAGES,
  assets: ["/favicon.ico", "/img/app-icon-192.png", "/img/app-icon-512.png", "/img/app-icon-maskable-512.png"],
}));

// --- Homework (students) --------------------------------------------------------
router.get("/homework", page(async (req, res) => {
  if (isTeacher(req)) return res.redirect("/teacher");
  if (!isStudent(req)) return res.redirect("/login?next=/homework");
  const { student, classes } = req.user;
  res.render("homework", {
    title: "Homework – CSGame", active: "homework", classes,
    homework: await hw.studentHomework(student, classes),
    messages: await hw.studentMessages(student, classes, { limit: 30 }),
  });
}));

// --- Python ------------------------------------------------------------------
router.get("/learn", page(async (req, res) => {
  const classLessons = isStudent(req) ? await m.studentLessons(req.user.student) : null;
  res.render("learn/index", {
    title: "Python Lessons – CSGame", active: "learn", templates: LESSON_TEMPLATES, classLessons, taskCount,
    classes: isStudent(req) ? req.user.classes : [],
  });
}));

router.get("/learn/:slug", (req, res, next) => {
  const index = LESSON_TEMPLATES.findIndex(t => t.slug === req.params.slug);
  if (index === -1) return next(new HttpError(404, "That lesson doesn't exist."));
  const lesson = LESSON_TEMPLATES[index];
  res.render("learn/lesson", {
    title: `${lesson.title} – CSGame`, active: "learn", lesson,
    eyebrow: `Starter lesson ${index + 1} · Spec ${lesson.spec}`,
    crumbs: [{ href: "/learn", label: "Python lessons" }],
    next: LESSON_TEMPLATES[index + 1] || null,
    pageData: { mode: "template", lesson },
  });
});

router.get("/lessons/:id", page(async (req, res) => {
  if (!isStudent(req)) return res.redirect(`/login?next=${encodeURIComponent(req.originalUrl)}`);
  const student = req.user.student;
  const lesson = await m.assignedLesson(student, req.params.id);
  const view = m.lessonForStudent(lesson);
  res.render("learn/lesson", {
    title: `${lesson.title} – CSGame`, active: "learn", lesson: view,
    eyebrow: `Set by ${view.teacher || "your teacher"}${lesson.spec ? " · Spec " + lesson.spec : ""}`,
    crumbs: [{ href: "/learn", label: "Python lessons" }],
    next: null,
    pageData: { mode: "class", lesson: view, progress: await m.studentProgress(student, lesson) },
  });
}));

router.get("/playground", (req, res) => res.render("playground", { title: "Python Playground – CSGame", active: "playground" }));

// --- Players -----------------------------------------------------------------
router.get("/profile", page(async (req, res) => {
  if (isTeacher(req)) return res.redirect("/teacher");
  const student = isStudent(req) ? req.user.student : null;
  res.render("profile", {
    title: "Profile – CSGame", active: "profile",
    // Not "account": that name is the student's saved progress, which every page carries (app.js).
    me: student ? m.studentView(student) : null,
    email: student ? student.email : null,
    classes: student ? req.user.classes : [],
    // Which emails they get, if they have a confirmed address to get them at.
    emailPrefs: student && student.email && student.emailVerified ? await announcements.prefsOf("student", student.id) : null,
  });
}));

// --- Accounts ----------------------------------------------------------------
// The numbers on the brand panel beside the log-in and sign-up forms. All real: the teacher count is
// the number of teacher accounts (counted at most once a minute).
let teacherTally = { n: 0, at: 0 };
async function authInfo() {
  if (Date.now() - teacherTally.at > 60_000) teacherTally = { n: Number((await db.one("SELECT COUNT(*) AS n FROM teachers")).n), at: Date.now() };
  return { games: GAMES.filter(g => g.ready !== false).length, questions: EXAM_QUESTIONS.length, lessons: LESSON_TEMPLATES.length, teachers: teacherTally.n };
}

router.get("/login", page(async (req, res) => {
  if (req.user) return res.redirect(safeNext(req.query.next));
  res.render("account/login", { title: "Log in – CSGame", active: "login", next: safeNext(req.query.next), auth: await authInfo() });
}));

router.get("/signup", page(async (req, res) => {
  if (req.user) return res.redirect(safeNext(req.query.next));
  res.render("account/signup", { title: "Create an account – CSGame", active: "login", next: safeNext(req.query.next), classCode: String(req.query.class || "").slice(0, 12), auth: await authInfo() });
}));

// The page a verification email links to. It checks the link and shows a button; pressing it
// (POST /api/account/verify-email) confirms the address and signs the student in.
router.get("/verify-email", page(async (req, res) => {
  const token = String(req.query.token || "");
  const found = await emails.findToken(token, "verify");
  const row = found?.role === "student" ? await db.one("SELECT name, email, email_verified FROM students WHERE id = ?", [found.userId]) : null;
  let state = "ready";
  if (!row || row.email !== found.email) state = "invalid";
  else if (found.usedAt || row.email_verified) state = "done";
  res.render("account/verify", {
    title: "Confirm your email – CSGame", active: "login", state, token,
    name: row?.name || "", email: row ? emails.maskEmail(row.email) : "", signedIn: Boolean(req.user),
  });
}));

router.get("/forgot-password", (req, res) => res.render("account/forgot", { title: "Reset your password – CSGame", active: "login" }));

router.get("/reset-password", page(async (req, res) => {
  const token = String(req.query.token || "");
  const found = await emails.findToken(token, "reset");
  res.render("account/reset", { title: "Choose a new password – CSGame", active: "login", token, valid: Boolean(found && !found.usedAt), email: found ? found.email : "" });
}));

// --- Emailing everyone (the site's owner only) --------------------------------------------------
router.get("/admin/email", page(async (req, res, next) => {
  if (!announcements.isAdmin(req.user)) return next();
  const [summary, sent, reminders] = await Promise.all([announcements.summary(), announcements.list(), require("../lib/reminders").overview()]);
  res.render("admin/email", {
    title: "Email everyone – CSGame", active: "announce", teacher: req.user.teacher, summary, configured: mail.configured(), reminders,
    pageData: { email: req.user.teacher.email, configured: mail.configured(), summary, sent },
  });
}));

// The status page: public unless STATUS_PUBLIC=off. The server's own details are for the site's owner only.
router.get("/status", page(async (req, res, next) => {
  const admin = announcements.isAdmin(req.user);
  if (!status.isPublic() && !admin) return next();
  res.render("status", {
    title: "Status – CSGame", active: "status", admin,
    description: "Whether each CSGame service is up, with uptime over the last 90 days.",
    pageData: await status.summary({ admin }),
  });
}));

// The page an email's unsubscribe link opens: from announcements, or (?from=reminders) from reminder
// emails. Opening it changes nothing (mail scanners open links); its button does, through POST
// /api/unsubscribe.
const listOf = req => (req.query.from === "reminders" ? "reminders" : "announcements");
router.get("/unsubscribe", page(async (req, res) => {
  const key = String(req.query.k || "");
  res.render("account/unsubscribe", { title: "Unsubscribe – CSGame", active: "", key, list: listOf(req), subscriber: await announcements.findByKey(key) });
}));

// "One-click" unsubscribing from a mail app's own Unsubscribe button (RFC 8058): the app posts
// List-Unsubscribe=One-Click to the link in the email's List-Unsubscribe header.
router.post("/unsubscribe", express.urlencoded({ extended: false, limit: "1kb" }), page(async (req, res) => {
  const list = listOf(req);
  const ok = await announcements.setOptedOut(String(req.query.k || ""), true, list);
  res.status(ok ? 200 : 404).type("text/plain").send(ok ? `Unsubscribed from CSGame ${list}.` : "Unknown link.");
}));

router.get("/leaderboard", page(async (req, res) => {
  let board = null, classes = null;
  if (isStudent(req)) classes = req.user.classes;
  else if (isTeacher(req)) classes = await m.teacherClasses(req.user.teacher);
  const chosen = classes && (classes.find(c => c.id === req.query.class) || classes[0]);
  // ?board= is "week" (the default), "all" or a game's id; ?game= (links from a game's results) still works.
  const boardParam = String(req.query.board || "");
  const game = GAMES.find(g => g.id === (req.query.game || boardParam) && g.ready !== false) || null;
  // This week's league unless the page asks for all-time XP or a game. A fresh race every Monday gives
  // everyone a chance, however long they've been playing.
  const by = game ? "game" : boardParam === "all" || req.query.by === "all" ? "all" : "week";
  if (chosen) board = isStudent(req) && !(await hw.classSettings(chosen.id)).leaderboard ? { hidden: true, class: { id: chosen.id, name: chosen.name } } : await m.leaderboard(chosen.id, game?.id, { by });
  res.render("leaderboard", { title: "Leaderboard – CSGame", active: "leaderboard", board, classes, game, by, meId: isStudent(req) ? req.user.student.id : null });
}));

// Flashcards: every key term, reviewed with spaced repetition (public/js/flashcards.js). ?topic= picks a section.
router.get("/flashcards", (req, res) => res.render("flashcards", {
  title: "Flashcards – CSGame", active: "flashcards",
  description: "Every key term in the OCR GCSE Computer Science (J277) specification as flashcards that come back just before you forget them.",
  sections: SPEC_SECTIONS, cardTotal: Object.values(GLOSSARY).flat().length,
  topic: Object.hasOwn(SPEC_SECTIONS, String(req.query.topic || "")) ? String(req.query.topic) : "",
}));

router.get("/spec", (req, res) => res.render("spec", {
  title: "Spec Map – CSGame", active: "spec", spec: SPEC, topics: TOPICS,
  questionCount: code => QUESTIONS.filter(q => q.t === code).length,
  termCount: code => (GLOSSARY[code] || []).length,
  gameById: Object.fromEntries(GAMES.map(g => [g.id, g])),
  lessonBySlug: Object.fromEntries(LESSON_TEMPLATES.map(l => [l.slug, l])),
}));

// --- Teachers ----------------------------------------------------------------
router.get("/teacher", page(async (req, res) => {
  if (!isTeacher(req)) {
    return res.render("teacher/auth", {
      title: "Teacher Login – CSGame", active: "teacher",
      mode: req.query.mode === "register" ? "register" : "login", codeRequired: Boolean(teacherCode()), auth: await authInfo(),
    });
  }
  const teacher = req.user.teacher;
  const classes = await m.teacherClasses(teacher);
  res.render("teacher/dashboard", {
    title: "Teacher Dashboard – CSGame", active: "teacher", teacher, classes,
    lessons: await m.teacherLessons(teacher), templates: LESSON_TEMPLATES, teacherCode: teacherCode(),
    className: id => classes.find(c => c.id === id)?.name,
  });
}));

const teacherOnly = (req, res, next) => (isTeacher(req) ? next() : res.redirect("/teacher"));

router.get("/teacher/classes/:id", teacherOnly, page(async (req, res) => {
  const teacher = req.user.teacher;
  const detail = await m.classDetail(teacher, await m.ownClass(teacher, req.params.id));
  const total = detail.lessons.reduce((n, l) => n + l.taskCount, 0);
  const pct = s => total ? Math.round(detail.lessons.reduce((n, l) => n + (s.progress[l.id] || 0), 0) / total * 100) : 0;
  const byName = detail.students.slice().sort((a, b) => a.name.localeCompare(b.name));
  const progress = await hw.classProgress(detail.class.id);
  const homework = await hw.classHomework(detail.class.id, progress);
  const now = Date.now();
  // Students to check in with: not seen for two weeks, struggling in exam practice, or overdue homework.
  const checkIn = byName.map(s => {
    const reasons = [];
    if (now - s.lastSeen > 14 * DAY) reasons.push(`not seen for ${Math.round((now - s.lastSeen) / DAY)} days`);
    if (s.report.exam.questions >= 3 && s.report.exam.pct < 40) reasons.push(`exam practice average ${s.report.exam.pct}%`);
    const overdue = homework.filter(a => a.statuses[s.id]?.state === "overdue").length;
    if (overdue) reasons.push(`${overdue} overdue homework`);
    return { id: s.id, name: s.name, reasons };
  }).filter(x => x.reasons.length);
  const ownLessons = await m.teacherLessons(teacher);
  res.render("teacher/class", {
    homework, checkIn, settings: await hw.classSettings(detail.class.id), messages: await hw.classMessages(detail.class.id),
    activeWeek: detail.students.filter(s => now - s.lastSeen <= 7 * DAY).length,
    title: `${detail.class.name} – CSGame`, active: "teacher", ...detail, pct,
    sections: SPEC_SECTIONS, sectionTotals: SECTION_TOTALS, examTotal: EXAM_TOTAL, starTotal: STAR_TOTAL,
    exam: classExamSummary(detail.students.map(s => s.report)),
    average: detail.students.length ? Math.round(detail.students.reduce((n, s) => n + pct(s), 0) / detail.students.length) : 0,
    signupUrl: `${req.protocol}://${req.get("host")}/signup?class=${detail.class.code}`,
    byName,
    byXp: detail.students.slice().sort((a, b) => b.xp - a.xp),
    pageData: {
      classId: detail.class.id, code: detail.class.code, name: detail.class.name, origin: `${req.protocol}://${req.get("host")}`,
      // For the student reports and the CSV download.
      students: byName.map(s => ({ id: s.id, name: s.name, username: s.username, avatar: s.avatar, xp: s.xp, level: s.level, lastSeen: s.lastSeen, report: s.report })),
      sections: SPEC_SECTIONS, sectionTotals: SECTION_TOTALS, levels: LEVEL_NAMES, starTotal: STAR_TOTAL,
      games: GAMES.map(g => ({ id: g.id, name: g.name, href: g.href, svg: g.svg, topic: g.topic, target: STAR_TARGETS[g.id]?.[1] || 100 })),
      // For setting homework.
      lessons: ownLessons.map(l => ({ id: l.id, title: l.title, published: l.published })),
      templates: LESSON_TEMPLATES.map(t => ({ slug: t.slug, title: t.title })),
      homework: homework.map(a => ({ id: a.id, title: a.title, kind: a.kind, due: a.due, statuses: a.statuses })),
    },
  });
}));

// A printable exam paper (and mark scheme) built from the question bank.
router.get("/teacher/papers", teacherOnly, page(async (req, res) => {
  const classes = await m.teacherClasses(req.user.teacher);
  res.render("teacher/papers", {
    title: "Exam Papers – CSGame", active: "papers", sections: SPEC_SECTIONS, levels: LEVEL_NAMES,
    pageData: { classes: classes.map(c => ({ id: c.id, name: c.name })), sections: SPEC_SECTIONS, levels: LEVEL_NAMES },
  });
}));

router.get("/teacher/lessons/:id", teacherOnly, page(async (req, res) => {
  const teacher = req.user.teacher;
  const lesson = await m.ownLesson(teacher, req.params.id);
  res.render("teacher/lesson", {
    title: `Edit: ${lesson.title} – CSGame`, active: "teacher", lesson,
    pageData: { lesson, classes: await m.teacherClasses(teacher), topics: TOPICS },
  });
}));

router.get("/teacher/lessons/:id/preview", teacherOnly, page(async (req, res) => {
  const lesson = await m.ownLesson(req.user.teacher, req.params.id);
  res.render("learn/lesson", {
    title: `Preview: ${lesson.title} – CSGame`, active: "teacher", lesson,
    eyebrow: "Teacher preview",
    crumbs: [{ href: "/teacher", label: "Teacher dashboard" }, { href: `/teacher/lessons/${lesson.id}`, label: "Edit lesson" }],
    next: null, preview: true,
    pageData: { mode: "preview", lesson },
  });
}));

// --- Old .html addresses ------------------------------------------------------
const OLD_PAGES = new Set(["learn", "exam", "playground", "leaderboard", "profile", "teacher", "spec", ...GAMES.map(g => g.id)]);
router.get("/:page.html", (req, res, next) => {
  const { page } = req.params;
  const q = req.query;
  const enc = encodeURIComponent;
  let to = null;
  if (page === "index") to = "/";
  else if (OLD_PAGES.has(page)) to = "/" + page;
  else if (page === "lesson") to = q.t ? `/learn/${enc(q.t)}` : q.id ? `/lessons/${enc(q.id)}` : q.preview ? `/teacher/lessons/${enc(q.preview)}/preview` : "/learn";
  else if (page === "teacher-lesson") to = q.id ? `/teacher/lessons/${enc(q.id)}` : "/teacher";
  else if (page === "teacher-class") to = q.id ? `/teacher/classes/${enc(q.id)}` : "/teacher";
  if (!to) return next();
  res.redirect(301, to);
});

module.exports = router;
