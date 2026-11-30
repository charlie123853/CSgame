// Reminder emails for people who haven't been on CSGame for a while.
//   - Students with a confirmed email: one after 7 days away and another after 21, then no more until
//     they come back (any visit starts the count again). Each says what's waiting for them: homework
//     that's due, the topic to revise next (the same one as "Revise this next" on the home page), key
//     terms due for review and the days to their exam, with a button straight to the most useful one.
//   - Teachers with a class: one after 14 days away and another after 42, saying how many of each
//     class's students played in the last week and how their latest homework is going.
// Nobody away longer than 60 days (students) or 90 days (teachers) is emailed: they've moved on.
//
// Sent between 4pm and 8pm UK time, at most REMINDER_EMAILS_PER_DAY a day (50 unless set, which
// leaves room in Resend's free 100 a day for sign-up and password emails). Each email's link turns
// reminders off (announcements are separate), and students can also turn them off on their profile.
// REMINDER_EMAILS=off turns them off for everyone. Links in them need PUBLIC_URL, the site's address.
//
// Safe under PM2's cluster mode: a reminder is claimed in the database before it's sent, so two
// copies of the server never send the same one.
"use strict";

const crypto = require("node:crypto");
const db = require("./db");
const mail = require("./mailer");
const hw = require("./homework");
const { classesOf } = require("./sessions");
const { withKeys } = require("./broadcast");
const { emailShell, esc } = require("./account-email");
const { TOPIC_INDEX } = require("./topics");
const { measureAll, pick } = require("../public/js/mastery-core.js");
const { dueCount } = require("../public/js/flashcards-core.js");
const { GAMES, starsFor } = require("../public/js/catalog.js");

const DAY = 864e5;
// Days away before each reminder, and the most days away anyone is still emailed after.
const RULES = { student: { after: [7, 21], within: 60 }, teacher: { after: [14, 42], within: 90 } };
const MIN_GAP_DAYS = 7;          // between someone's first and second reminder
const WINDOW = [16, 20];         // 4pm to 8pm, UK time
const TICK_MS = 15 * 60 * 1000;

const enabled = () => !/^(off|false|no|0)$/i.test(String(process.env.REMINDER_EMAILS ?? "on").trim());
const perDay = () => {
  const n = Number(String(process.env.REMINDER_EMAILS_PER_DAY ?? "").trim() || NaN);
  return Number.isInteger(n) && n >= 0 ? n : 50;
};
const siteUrl = () => (process.env.PUBLIC_URL || "").trim().replace(/\/+$/, "");

// --- UK time -----------------------------------------------------------------------------------
const ukHour = ms => Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour: "2-digit", hourCycle: "h23" }).format(new Date(ms)));
const ukDay = ms => new Date(ms).toLocaleDateString("en-CA", { timeZone: "Europe/London" });
// Midnight at the start of the UK day `ms` is in.
function startOfUkDay(ms) {
  const d = new Date(ms);
  const offset = new Date(d.toLocaleString("en-US", { timeZone: "Europe/London" })) - new Date(d.toLocaleString("en-US", { timeZone: "UTC" }));
  return Date.parse(`${ukDay(ms)}T00:00:00Z`) - offset;
}
// Whole days from today (UK) to a "YYYY-MM-DD" date; null if there's no such date.
function daysTo(date, now) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date || ""))) return null;
  const days = (Date.parse(`${date}T00:00:00Z`) - Date.parse(`${ukDay(now)}T00:00:00Z`)) / DAY;
  return Number.isFinite(days) ? days : null;
}

// --- Who's due one -----------------------------------------------------------------------------
// Each row: the person, their time away (`seen`: when they were last here) and the reminders it's had.
async function dueStudents(now, limit) {
  const [first, second] = RULES.student.after.map(d => now - d * DAY);
  return db.query(
    `SELECT s.id, s.name, s.email, s.xp, s.last_seen AS seen, s.profile, s.lessons, r.away_since, r.sent, r.last_sent, p.unsub_key
     FROM students s
     LEFT JOIN reminders r ON r.role = 'student' AND r.user_id = s.id
     LEFT JOIN email_prefs p ON p.role = 'student' AND p.user_id = s.id
     WHERE s.email IS NOT NULL AND s.email_verified = 1 AND COALESCE(p.reminders, 1) = 1 AND s.last_seen >= ?
       AND ((s.last_seen < ? AND (r.user_id IS NULL OR r.away_since <> s.last_seen))
         OR (s.last_seen < ? AND r.away_since = s.last_seen AND r.sent = 1 AND r.last_sent < ?))
     ORDER BY s.last_seen DESC LIMIT ?`,
    [now - RULES.student.within * DAY, first, second, now - MIN_GAP_DAYS * DAY, limit]);
}
async function dueTeachers(now, limit) {
  const [first, second] = RULES.teacher.after.map(d => now - d * DAY);
  const seen = "GREATEST(t.last_seen, t.created_at)";
  return db.query(
    `SELECT t.id, t.name, t.email, ${seen} AS seen, r.away_since, r.sent, r.last_sent, p.unsub_key
     FROM teachers t
     LEFT JOIN reminders r ON r.role = 'teacher' AND r.user_id = t.id
     LEFT JOIN email_prefs p ON p.role = 'teacher' AND p.user_id = t.id
     WHERE COALESCE(p.reminders, 1) = 1 AND ${seen} >= ?
       AND EXISTS (SELECT 1 FROM classes c JOIN class_members m ON m.class_id = c.id WHERE c.teacher_id = t.id)
       AND ((${seen} < ? AND (r.user_id IS NULL OR r.away_since <> ${seen}))
         OR (${seen} < ? AND r.away_since = ${seen} AND r.sent = 1 AND r.last_sent < ?))
     ORDER BY seen DESC LIMIT ?`,
    [now - RULES.teacher.within * DAY, first, second, now - MIN_GAP_DAYS * DAY, limit]);
}

// Which reminder this is for them: the first of this time away, or the second.
const stageOf = r => (r.away_since !== null && r.away_since !== undefined && Number(r.away_since) === Number(r.seen) ? Number(r.sent) + 1 : 1);

// Claims a reminder before it's sent: returns the claim, or null if another copy of the server has it.
async function claim(role, r, now) {
  const had = r.away_since !== null && r.away_since !== undefined;
  const prev = had ? { awaySince: Number(r.away_since), sent: Number(r.sent), lastSent: Number(r.last_sent) } : null;
  const result = prev
    ? await db.query("UPDATE reminders SET away_since = ?, sent = ?, last_sent = ? WHERE role = ? AND user_id = ? AND away_since = ? AND sent = ? AND last_sent = ?",
      [Number(r.seen), stageOf(r), now, role, r.id, prev.awaySince, prev.sent, prev.lastSent])
    : await db.query("INSERT IGNORE INTO reminders (role, user_id, away_since, sent, last_sent) VALUES (?, ?, ?, ?, ?)", [role, r.id, Number(r.seen), 1, now]);
  return result.affectedRows === 1 ? { role, id: r.id, prev, now } : null;
}
// Gives a claim back when its email couldn't be sent, so it's tried again later.
async function release(c) {
  if (c.prev) {
    await db.query("UPDATE reminders SET away_since = ?, sent = ?, last_sent = ? WHERE role = ? AND user_id = ? AND last_sent = ?",
      [c.prev.awaySince, c.prev.sent, c.prev.lastSent, c.role, c.id, c.now]);
  } else {
    await db.query("DELETE FROM reminders WHERE role = ? AND user_id = ? AND last_sent = ?", [c.role, c.id, c.now]);
  }
}

// --- What a student's says -----------------------------------------------------------------------
const firstName = name => String(name || "").trim().split(/\s+/)[0] || "there";
const plural = (n, one, many = `${one}s`) => `${n.toLocaleString("en-GB")} ${n === 1 ? one : many}`;
const awayText = days => (days < 14 ? `${plural(days, "day")}` : `${plural(Math.floor(days / 7), "week")}`);

// Everything the email needs, from the student's saved progress and their classes' homework.
async function studentFacts(r, now) {
  const profile = db.json(r.profile) || {}, lessons = db.json(r.lessons) || {};
  const classes = await classesOf(r.id);
  const homework = (await hw.studentHomework({ id: r.id, profile, lessons }, classes))
    .filter(h => h.state !== "done" && (!h.dueAt || h.dueAt >= now - 7 * DAY)).slice(0, 3)
    .map(h => ({ title: h.title, className: h.className, due: h.due, dueAt: h.dueAt, href: h.href, overdue: h.state === "overdue" }));
  const focus = pick(measureAll(TOPIC_INDEX, profile, lessons, { games: GAMES, starsFor }));
  return {
    first: firstName(r.name), away: Math.max(1, Math.floor((now - Number(r.seen)) / DAY)), homework,
    focus: focus && { code: focus.code, name: focus.name, level: focus.level, pct: focus.pct, started: focus.started, next: { text: focus.next.text, why: focus.next.why, href: focus.next.href } },
    cards: dueCount(profile.cards, ukDay(now)),
    examDays: daysTo(profile.examDate, now),
    xp: Number(r.xp) || 0, badges: Object.keys(profile.badges || {}).length,
  };
}

// The email itself, from those facts. stage: 1 or 2. Pure, so the site's owner can be sent a sample.
function studentEmail(f, { stage, site, unsubLink }) {
  const url = href => `${site}${href}`;
  const upcoming = f.homework.find(h => h.dueAt && !h.overdue);
  const examSoon = f.examDays !== null && f.examDays > 0 && f.examDays <= 120;
  const subject = upcoming ? `${f.first}, homework ${upcoming.due.replace(/^Due/, "due")}: ${upcoming.title}`
    : examSoon ? `${f.first}, ${plural(f.examDays, "day")} until your Computer Science exam`
    : stage > 1 ? `${f.first}, your revision is right where you left it` : `${f.first}, fancy a quick round of CSGame?`;
  // The button goes to the most useful thing: homework first, then the topic to revise.
  const main = f.homework[0] ? { text: "Do your homework", href: f.homework[0].href }
    : f.focus ? { text: f.focus.next.text.startsWith("Play ") ? f.focus.next.text : "Start revising", href: f.focus.next.href }
    : { text: "Open CSGame", href: "/" };

  const blocks = [];   // [title, html, text]
  if (f.homework.length) {
    blocks.push(["Homework", f.homework.map(h => `<a href="${esc(url(h.href))}" style="color:#0066cc;font-weight:600;text-decoration:none">${esc(h.title)}</a><br><span style="color:${h.overdue ? "#c2410c" : "#6e6e73"}">${esc(h.due)}${h.className ? ` · ${esc(h.className)}` : ""}</span>`).join('<div style="height:10px"></div>'),
      f.homework.map(h => `- ${h.title} (${h.due}${h.className ? `, ${h.className}` : ""}): ${url(h.href)}`).join("\n")]);
  }
  if (f.focus) {
    const where = f.focus.started ? `${f.focus.level}, ${f.focus.pct}% mastered` : "Not started yet";
    blocks.push(["Revise this next", `<b>${esc(f.focus.code)} ${esc(f.focus.name)}</b> <span style="color:#6e6e73">(${esc(where)})</span><br><a href="${esc(url(f.focus.next.href))}" style="color:#0066cc;font-weight:600;text-decoration:none">${esc(f.focus.next.text)}</a>${f.focus.next.why ? `<br><span style="color:#6e6e73">${esc(f.focus.next.why)}</span>` : ""}`,
      `${f.focus.code} ${f.focus.name} (${where}). ${f.focus.next.text}: ${url(f.focus.next.href)}`]);
  }
  if (f.cards > 0) {
    blocks.push(["Flashcards", `<a href="${esc(url("/flashcards"))}" style="color:#0066cc;font-weight:600;text-decoration:none">${esc(plural(f.cards, "key term"))} ${f.cards === 1 ? "is" : "are"} ready to review</a><br><span style="color:#6e6e73">Five minutes now and they'll stick for the exam.</span>`,
      `${plural(f.cards, "key term")} ${f.cards === 1 ? "is" : "are"} ready to review: ${url("/flashcards")}`]);
  }
  if (examSoon || (f.examDays !== null && f.examDays > 120)) {
    blocks.push(["Your exam", `<b>${esc(plural(f.examDays, "day"))} to go.</b> A little revision often beats a lot at the end.`, `${plural(f.examDays, "day")} to go until your exam.`]);
  }

  const intro = `It's been ${awayText(f.away)} since you were last on CSGame. ${blocks.length ? "Here's what's waiting for you." : "Ten minutes today keeps your revision fresh."}`;
  const tally = f.xp ? `So far you've earned ${plural(f.xp, "XP", "XP")}${f.badges ? ` and ${plural(f.badges, "badge")}` : ""}. Keep it going!` : "";
  const html = emailShell(`<tr><td style="font-size:22px;font-weight:700;letter-spacing:-0.02em;padding:16px 0 8px">Hi ${esc(f.first)}</td></tr>
      <tr><td style="font-size:15px;line-height:1.55;color:#424245;padding-bottom:16px">${esc(intro)}</td></tr>
      ${blocks.map(([title, body]) => `<tr><td style="padding:0 0 12px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f7;border-radius:12px"><tr><td style="padding:14px 16px;font-size:14px;line-height:1.5;color:#1d1d1f">
        <div style="font-size:12px;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;color:#7c3aed;padding-bottom:6px">${esc(title)}</div>${body}</td></tr></table></td></tr>`).join("")}
      <tr><td style="padding-top:8px"><a href="${esc(url(main.href))}" style="display:inline-block;background:#0071e3;color:#ffffff;text-decoration:none;font-size:16px;font-weight:600;padding:12px 26px;border-radius:980px">${esc(main.text)}</a></td></tr>
      ${tally ? `<tr><td style="font-size:14px;line-height:1.5;color:#6e6e73;padding-top:20px">${esc(tally)}</td></tr>` : ""}`,
    `You're getting this because you have a CSGame account and haven't been on for a while. We send two of these at most, then wait until you're back. <a href="${esc(unsubLink)}" style="color:#86868b">Turn off reminders</a> (you can also change this on your profile).`);
  const text = [`Hi ${f.first},`, intro, ...blocks.map(([title, , t]) => `${title.toUpperCase()}\n${t}`), `${main.text}: ${url(main.href)}`, tally,
    `--\nYou're getting this because you have a CSGame account and haven't been on for a while. We send two of these at most.\nTurn off reminders: ${unsubLink}`].filter(Boolean).join("\n\n");
  return { subject, html, text };
}

// --- What a teacher's says ------------------------------------------------------------------------
// Each of their classes with students: how many played in the last week, and the homework due next
// (or, if none is, the latest set) with how many have done it.
async function teacherFacts(r, now) {
  const classes = (await db.query(
    `SELECT c.id, c.name FROM classes c WHERE c.teacher_id = ? AND EXISTS (SELECT 1 FROM class_members m WHERE m.class_id = c.id)
     ORDER BY c.created_at, c.id LIMIT 6`, [r.id]));
  const out = [];
  for (const c of classes) {
    const rows = await db.query("SELECT s.id, s.last_seen, s.profile, s.lessons FROM students s JOIN class_members m ON m.student_id = s.id WHERE m.class_id = ?", [c.id]);
    const students = rows.map(s => ({ id: s.id, profile: db.json(s.profile), lessons: db.json(s.lessons) }));
    const homework = await hw.classHomework(c.id, students);
    const next = homework.filter(a => a.dueAt && a.dueAt >= now - DAY).sort((a, b) => a.dueAt - b.dueAt)[0]
      || homework.slice().sort((a, b) => b.createdAt - a.createdAt)[0];
    out.push({
      name: c.name, href: `/teacher/classes/${encodeURIComponent(c.id)}`, total: rows.length,
      active: rows.filter(s => Number(s.last_seen) >= now - 7 * DAY).length,
      homework: next ? { title: next.title, due: next.due, done: next.counts.done, total: rows.length } : null,
    });
  }
  return { name: String(r.name || "").trim() || "there", away: Math.max(1, Math.floor((now - Number(r.seen)) / DAY)), classes: out };
}

function teacherEmail(f, { site, unsubLink }) {
  const url = href => `${site}${href}`;
  const played = f.classes.reduce((n, c) => n + c.active, 0);
  const subject = f.classes.length === 1 ? `${f.classes[0].name}: ${f.classes[0].active} of ${plural(f.classes[0].total, "student")} played this week`
    : `Your classes this week: ${plural(played, "student")} played`;
  const intro = `It's been ${awayText(f.away)} since you were last on CSGame. Here's what your ${f.classes.length === 1 ? "class has" : "classes have"} been doing.`;
  const line = c => `${c.active} of ${plural(c.total, "student")} played in the last 7 days`;
  const work = h => `Homework: ${h.title} (${h.due}): ${h.done} of ${h.total} done`;
  const html = emailShell(`<tr><td style="font-size:22px;font-weight:700;letter-spacing:-0.02em;padding:16px 0 8px">Hi ${esc(f.name)}</td></tr>
      <tr><td style="font-size:15px;line-height:1.55;color:#424245;padding-bottom:16px">${esc(intro)}</td></tr>
      ${f.classes.map(c => `<tr><td style="padding:0 0 12px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f7;border-radius:12px"><tr><td style="padding:14px 16px;font-size:14px;line-height:1.5;color:#1d1d1f">
        <a href="${esc(url(c.href))}" style="color:#0066cc;font-weight:700;text-decoration:none;font-size:15px">${esc(c.name)}</a><br>${esc(line(c))}${c.homework ? `<br><span style="color:#6e6e73">${esc(work(c.homework))}</span>` : ""}</td></tr></table></td></tr>`).join("")}
      <tr><td style="padding-top:8px"><a href="${esc(url("/teacher"))}" style="display:inline-block;background:#0071e3;color:#ffffff;text-decoration:none;font-size:16px;font-weight:600;padding:12px 26px;border-radius:980px">Open your dashboard</a></td></tr>`,
    `You're getting this because you have a CSGame teacher account and haven't been on for a while. We send two of these at most, then wait until you're back. <a href="${esc(unsubLink)}" style="color:#86868b">Turn off reminders</a>.`);
  const text = [`Hi ${f.name},`, intro, ...f.classes.map(c => `${c.name}: ${url(c.href)}\n${line(c)}${c.homework ? `\n${work(c.homework)}` : ""}`),
    `Open your dashboard: ${url("/teacher")}`, `--\nYou're getting this because you have a CSGame teacher account and haven't been on for a while.\nTurn off reminders: ${unsubLink}`].join("\n\n");
  return { subject, html, text };
}

function messageFor(person, content, unsubLink) {
  return {
    to: person.email, subject: content.subject, html: content.html, text: content.text,
    // Mail apps' own Unsubscribe button (one click, RFC 8058) turns reminders off.
    headers: { "List-Unsubscribe": `<${unsubLink}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
  };
}

// --- Sending -----------------------------------------------------------------------------------
const sentSince = async since => Number((await db.one("SELECT COUNT(*) AS n FROM reminders WHERE last_sent >= ?", [since])).n);

// Sends the reminders that are due now, up to today's limit, in one batch. Returns { sent, students, teachers }.
// The timer only calls it in the sending window; tests call it directly.
async function run({ now = Date.now() } = {}) {
  const site = siteUrl();
  if (!site) return { sent: 0, students: 0, teachers: 0, skipped: "PUBLIC_URL isn't set" };
  const room = Math.min(mail.BATCH_SIZE, perDay() - await sentSince(startOfUkDay(now)));
  const batch = [];
  for (const role of ["student", "teacher"]) {
    if (batch.length >= room) break;
    const rows = await (role === "student" ? dueStudents : dueTeachers)(now, room - batch.length);
    for (const r of await withKeys(rows.map(row => ({ ...row, role, unsubKey: row.unsub_key })))) {
      const unsubLink = `${site}/unsubscribe?k=${r.unsubKey}&from=reminders`;
      let content;
      if (role === "student") {
        content = studentEmail(await studentFacts(r, now), { stage: stageOf(r), site, unsubLink });
      } else {
        const facts = await teacherFacts(r, now);
        if (!facts.classes.length) continue;   // their classes emptied since
        content = teacherEmail(facts, { site, unsubLink });
      }
      const claimed = await claim(role, r, now);
      if (claimed) batch.push({ role, claimed, message: messageFor(r, content, unsubLink) });
    }
  }
  if (!batch.length) return { sent: 0, students: 0, teachers: 0 };
  try {
    await mail.sendBatch(batch.map(b => b.message), { key: `reminders-${crypto.randomUUID()}` });
  } catch (err) {
    for (const b of batch) await release(b.claimed).catch(e => console.error(e));
    throw err;
  }
  const students = batch.filter(b => b.role === "student").length;
  return { sent: batch.length, students, teachers: batch.length - students };
}

let timer = null, running = null, pausedUntil = 0, last = null;

// Every 15 minutes: in the sending window, send what's due.
function tick(now = Date.now()) {
  if (running || !enabled() || !mail.configured() || !siteUrl() || now < pausedUntil) return running;
  const hour = ukHour(now);
  if (hour < WINDOW[0] || hour >= WINDOW[1]) return null;
  running = run({ now })
    .then(result => {
      last = { at: now, ...result };
      if (result.sent) console.log(`[reminders] Sent ${plural(result.sent, "reminder email")} (${result.students} to students, ${result.teachers} to teachers).`);
    })
    .catch(err => {
      // Try again tomorrow rather than every 15 minutes.
      pausedUntil = now + 6 * 60 * 60 * 1000;
      last = { at: now, sent: 0, error: err instanceof mail.MailError ? err.detail || err.message : "Something went wrong on the server." };
      console.error(`[reminders] Couldn't send reminder emails: ${last.error}`);
      if (!(err instanceof mail.MailError)) console.error(err);
    })
    .finally(() => { running = null; });
  return running;
}

function start() {
  if (timer || !enabled()) return;
  timer = setInterval(() => tick(), TICK_MS);
  timer.unref();
  setTimeout(() => tick(), 60_000).unref();
}
function stop() {
  clearInterval(timer);
  timer = null;
}

// Why reminders aren't going out, or null if they are.
function blocker() {
  if (!enabled()) return "REMINDER_EMAILS is off in .env.";
  if (!siteUrl()) return "PUBLIC_URL isn't set in .env, so the links in them would have nowhere to go. Set it to the site's address, e.g. https://csgame.yourschool.org.";
  if (!mail.configured()) return "RESEND_API_KEY isn't set in .env, so no email can be sent.";
  return null;
}

// What the server prints at start-up.
function describe() {
  const why = blocker();
  if (why) return `Reminder emails: not sending. ${why}`;
  return `Reminder emails: on. Students away ${RULES.student.after[0]} days and teachers away ${RULES.teacher.after[0]} get one, between 4pm and 8pm UK time, at most ${perDay()} a day.`;
}

// For the site's owner (/admin/email): whether they're going out, and how many.
async function overview(now = Date.now()) {
  const counts = await db.query("SELECT role, COUNT(*) AS n FROM reminders WHERE last_sent >= ? GROUP BY role", [now - 7 * DAY]);
  const week = Object.fromEntries(counts.map(r => [r.role, Number(r.n)]));
  return {
    on: !blocker(), blocker: blocker(), perDay: perDay(), today: await sentSince(startOfUkDay(now)),
    week: { students: week.student || 0, teachers: week.teacher || 0 },
    rules: { student: RULES.student.after, teacher: RULES.teacher.after },
    last,
  };
}

// Emails the site's owner what a student's reminder looks like, filled in with made-up progress.
async function sendSample(teacher, site) {
  const now = Date.now();
  const focus = pick(measureAll(TOPIC_INDEX, { games: { cpu: { best: 120, plays: 2 } }, exam: {} }, {}, { games: GAMES, starsFor }));
  const facts = {
    first: "Sam", away: 9, xp: 1240, badges: 6, cards: 12, examDays: 150,
    homework: [{ title: "CPU and data units", className: "11X Computer Science", due: hw.dueText(now + 3 * DAY, now), dueAt: now + 3 * DAY, href: "/homework", overdue: false }],
    focus: focus && { code: focus.code, name: focus.name, level: focus.level, pct: focus.pct, started: focus.started, next: { text: focus.next.text, why: focus.next.why, href: focus.next.href } },
  };
  const [me] = await withKeys([{ role: "teacher", id: teacher.id }]);
  const content = studentEmail(facts, { stage: 1, site, unsubLink: `${site}/unsubscribe?k=${me.unsubKey}&from=reminders` });
  await mail.sendBatch([{ to: teacher.email, ...content, subject: `[Sample] ${content.subject}` }]);
  return { email: teacher.email };
}

module.exports = {
  RULES, WINDOW, start, stop, tick, run, describe, overview, sendSample, studentFacts, studentEmail, teacherFacts, teacherEmail,
  _reset: () => { pausedUntil = 0; last = null; },
};
