// Announcements emailed to everyone with an account, which only the site's owner can send.
// ADMIN_EMAIL in .env names who that is: the email address of their teacher account (several, separated
// by commas, if more than one person should be able to). Anyone else gets "Page not found".
"use strict";

const crypto = require("node:crypto");
const db = require("./db");
const mail = require("./mailer");
const { emailShell, esc, maskEmail } = require("./account-email");
const { HttpError } = require("./security");

const adminEmails = () => (process.env.ADMIN_EMAIL || "").split(",").map(s => s.trim().toLowerCase()).filter(Boolean);
const isAdmin = user => user?.role === "teacher" && adminEmails().includes(String(user.teacher.email || "").toLowerCase());

const AUDIENCES = { all: "Everyone", students: "Students", teachers: "Teachers" };
const BATCH_GAP_MS = 600; // Resend takes a few requests a second
const STALLED_MS = 2 * 60 * 1000; // a send with no progress for this long was cut off (the server restarted)
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

// --- Who it goes to ----------------------------------------------------------------------------
// Students only with a confirmed email (accounts a teacher made, or from before emails, have none).
const STUDENTS = `SELECT 'student' AS role, s.id, s.name, s.email, p.unsub_key AS unsubKey, COALESCE(p.opted_out, 0) AS optedOut
  FROM students s LEFT JOIN email_prefs p ON p.role = 'student' AND p.user_id = s.id
  WHERE s.email IS NOT NULL AND s.email_verified = 1`;
const TEACHERS = `SELECT 'teacher' AS role, t.id, t.name, t.email, p.unsub_key AS unsubKey, COALESCE(p.opted_out, 0) AS optedOut
  FROM teachers t LEFT JOIN email_prefs p ON p.role = 'teacher' AND p.user_id = t.id`;

const everyone = async audience => [
  ...(audience === "teachers" ? [] : await db.query(STUDENTS)),
  ...(audience === "students" ? [] : await db.query(TEACHERS)),
];

// The numbers the page shows.
async function summary() {
  const [students, teachers, { n: noEmail }] = await Promise.all([
    db.query(STUDENTS), db.query(TEACHERS), db.one("SELECT COUNT(*) AS n FROM students WHERE email IS NULL OR email_verified = 0"),
  ]);
  const reach = rows => rows.filter(r => !Number(r.optedOut)).length;
  return { students: reach(students), teachers: reach(teachers), noEmail: Number(noEmail), optedOut: students.length - reach(students) + teachers.length - reach(teachers) };
}

// Gives each account an unsubscribe key the first time it's emailed.
async function withKeys(rows) {
  const missing = rows.filter(r => !r.unsubKey);
  if (!missing.length) return rows;
  const now = Date.now();
  await db.query("INSERT IGNORE INTO email_prefs (role, user_id, unsub_key, opted_out, updated_at) VALUES ?",
    [missing.map(r => [r.role, r.id, crypto.randomBytes(32).toString("base64url"), 0, now])]);
  const keys = new Map((await db.query("SELECT role, user_id, unsub_key FROM email_prefs WHERE (role, user_id) IN (?)", [missing.map(r => [r.role, r.id])]))
    .map(k => [`${k.role}:${k.user_id}`, k.unsub_key]));
  return rows.map(r => r.unsubKey ? r : { ...r, unsubKey: keys.get(`${r.role}:${r.id}`) });
}

async function recipients(audience) {
  const seen = new Set();
  const rows = (await everyone(audience)).filter(r => !Number(r.optedOut) && !seen.has(r.email) && seen.add(r.email));
  return withKeys(rows);
}

// --- The email ---------------------------------------------------------------------------------
const fill = (text, name) => text.replace(/\{name\}/g, name);
// Web addresses in a message become links. (The text is already HTML-escaped.)
const linkify = html => html.replace(/https?:\/\/[^\s<]*[^\s<.,;:!?)'"]/g, url => `<a href="${url}" style="color:#0066cc">${url}</a>`);

function announcementEmail({ subject, body, name, from, unsubLink }) {
  const title = fill(subject, name).replace(/\s+/g, " ").trim(), text = fill(body, name);
  const paragraphs = text.split(/\n\s*\n/).map(p => `<p style="margin:0 0 14px">${linkify(esc(p.trim())).replace(/\n/g, "<br>")}</p>`).join("");
  const html = emailShell(`<tr><td style="font-size:22px;font-weight:700;letter-spacing:-0.02em;padding:16px 0 12px">${esc(title)}</td></tr>
      <tr><td style="font-size:15px;line-height:1.6;color:#424245">${paragraphs}</td></tr>
      <tr><td style="font-size:14px;color:#6e6e73;padding-top:4px">${esc(from)}, CSGame</td></tr>`,
    `You're getting this because you have a CSGame account. <a href="${esc(unsubLink)}" style="color:#86868b">Unsubscribe from announcements</a>. You'll still get emails about your account, like password resets.`);
  return {
    subject: title, html,
    text: `${text}\n\n${from}, CSGame\n\n--\nYou're getting this because you have a CSGame account.\nUnsubscribe from announcements: ${unsubLink}`,
  };
}

function messageFor(person, { subject, body }, { from, replyTo, siteUrl }) {
  const unsubLink = `${siteUrl}/unsubscribe?k=${person.unsubKey}`;
  return {
    to: person.email, replyTo,
    ...announcementEmail({ subject, body, name: person.name, from, unsubLink }),
    // Lets mail apps show their own Unsubscribe button (one click, RFC 8058).
    headers: { "List-Unsubscribe": `<${unsubLink}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
  };
}

function clean({ audience = "all", subject, message }) {
  if (!Object.hasOwn(AUDIENCES, audience)) throw new HttpError(400, "Choose who to send it to.");
  const title = String(subject ?? "").replace(/\s+/g, " ").trim();
  if (!title) throw new HttpError(400, "Add a subject.");
  if (title.length > 150) throw new HttpError(400, "The subject is too long (150 characters at most).");
  const body = String(message ?? "").replace(/\r\n?/g, "\n").trim();
  if (!body) throw new HttpError(400, "Write a message.");
  if (body.length > 10000) throw new HttpError(400, "The message is too long (10,000 characters at most).");
  return { audience, subject: title, body };
}

const owner = (teacher, siteUrl) => ({ from: teacher.name, replyTo: teacher.email, siteUrl });

// --- Sending -----------------------------------------------------------------------------------
// The one announcement being sent right now, if any: { id, done }.
let current = null;

// Sends the message to the owner only, to check it before everyone gets it.
async function sendTest(teacher, input, siteUrl) {
  const content = clean(input);
  const [me] = await withKeys([{ role: "teacher", id: teacher.id, name: teacher.name, email: teacher.email }]);
  const message = messageFor(me, content, owner(teacher, siteUrl));
  try {
    await mail.sendBatch([{ ...message, subject: `[Test] ${message.subject}` }]);
  } catch (err) {
    if (err instanceof mail.MailError) throw new HttpError(502, err.detail || err.message);
    throw err;
  }
  return { email: teacher.email };
}

// Starts sending to everyone in the audience, in the background. Returns the new announcement.
async function start(teacher, input, siteUrl) {
  const content = clean(input);
  if (current) throw new HttpError(409, "An announcement is still being sent. Wait for it to finish.");
  const id = crypto.randomUUID();
  current = { id, done: null };
  try {
    const list = await recipients(content.audience);
    if (!list.length) throw new HttpError(400, "Nobody can be emailed yet: no accounts have a confirmed email address.");
    const row = { id, teacher_id: teacher.id, ...content, recipients: list.length, sent: 0, status: "sending", created_at: Date.now() };
    await db.query("INSERT INTO broadcasts (id, teacher_id, audience, subject, body, recipients, sent, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [id, teacher.id, content.audience, content.subject, content.body, list.length, 0, "sending", row.created_at, row.created_at]);
    current.done = run(row, list, owner(teacher, siteUrl)).finally(() => { current = null; });
    return view({ ...row, teacher_name: teacher.name });
  } catch (err) {
    current = null;
    throw err;
  }
}

async function run(row, list, opts) {
  let sent = 0, error = null;
  try {
    for (let i = 0; i < list.length; i += mail.BATCH_SIZE) {
      if (i) await sleep(BATCH_GAP_MS);
      const batch = list.slice(i, i + mail.BATCH_SIZE).map(person => messageFor(person, row, opts));
      await mail.sendBatch(batch, { key: `announcement-${row.id}-${i}` });
      sent += batch.length;
      if (sent < list.length) await db.query("UPDATE broadcasts SET sent = ?, updated_at = ? WHERE id = ?", [sent, Date.now(), row.id]);
    }
  } catch (err) {
    if (!(err instanceof mail.MailError)) console.error(err);
    error = err instanceof mail.MailError ? err.detail || err.message : "Something went wrong on the server.";
  }
  const now = Date.now();
  await db.query("UPDATE broadcasts SET sent = ?, status = ?, error = ?, updated_at = ?, finished_at = ? WHERE id = ?",
    [sent, error ? "stopped" : "sent", error ? error.slice(0, 500) : null, now, now, row.id]).catch(err => console.error(err));
}

// Resolves once the announcement being sent (if any) has finished. For tests.
const idle = () => current?.done || Promise.resolve();

const view = r => ({
  id: r.id, audience: r.audience, audienceName: AUDIENCES[r.audience] || r.audience, subject: r.subject, body: r.body,
  recipients: Number(r.recipients), sent: Number(r.sent), status: r.status, error: r.error || null,
  from: r.teacher_name || null, createdAt: Number(r.created_at), finishedAt: r.finished_at === null || r.finished_at === undefined ? null : Number(r.finished_at),
});

async function list(limit = 20) {
  const rows = await db.query("SELECT b.*, t.name AS teacher_name FROM broadcasts b LEFT JOIN teachers t ON t.id = b.teacher_id ORDER BY b.created_at DESC LIMIT ?", [limit]);
  const out = rows.map(view);
  // Still "sending" in the database, but not by this server and with no progress for a while: it was
  // cut off by a restart. (Another copy of the server, under PM2's cluster mode, might be sending it.)
  const stalled = rows.filter(r => r.status === "sending" && r.id !== current?.id && Number(r.updated_at) < Date.now() - STALLED_MS).map(r => r.id);
  for (const b of out.filter(b => stalled.includes(b.id))) {
    Object.assign(b, { status: "stopped", error: "The server restarted while this was being sent." });
    await db.query("UPDATE broadcasts SET status = 'stopped', error = ?, finished_at = ? WHERE id = ? AND status = 'sending'", [b.error, Date.now(), b.id]);
  }
  return out;
}

// What the server prints at start-up. Warns if no teacher account uses an ADMIN_EMAIL address yet,
// because whoever creates one first would be the site's owner (teachers' addresses aren't confirmed).
async function describe() {
  const admins = adminEmails();
  if (!admins.length) return "Email everyone: nobody can (set ADMIN_EMAIL to your teacher account's email address).";
  const found = new Set((await db.query("SELECT email FROM teachers WHERE email IN (?)", [admins])).map(r => r.email.toLowerCase()));
  const missing = admins.filter(e => !found.has(e));
  return `Email everyone: ${admins.join(", ")} can email every student and teacher (from /admin/email).` + (missing.length
    ? `\nWARNING: no teacher account uses ${missing.join(", ")} yet. Create it now at /teacher?mode=register: until you do, anyone who signs up as a teacher with that address could email everyone.`
    : "");
}

// --- Unsubscribing -----------------------------------------------------------------------------
// Everyone has one key, in the unsubscribe link of every email they get. Each kind of email can be
// turned off on its own: "announcements" (from this page) and "reminders" (lib/reminders.js).
const LISTS = ["announcements", "reminders"];

// The account an unsubscribe link belongs to: { role, name, email (masked), optedOut (from
// announcements), remindersOff }, or null.
async function findByKey(key) {
  if (typeof key !== "string" || !/^[\w-]{43}$/.test(key)) return null;
  const p = await db.one("SELECT role, user_id, opted_out, reminders FROM email_prefs WHERE unsub_key = ?", [key]);
  if (!p) return null;
  const who = await db.one(`SELECT name, email FROM ${p.role === "teacher" ? "teachers" : "students"} WHERE id = ?`, [p.user_id]);
  return who ? { role: p.role, name: who.name, email: who.email ? maskEmail(who.email) : "", optedOut: Boolean(p.opted_out), remindersOff: !Number(p.reminders) } : null;
}

// Turns one kind of email off (or back on). Returns false if there's no such key.
async function setOptedOut(key, optedOut, list = "announcements") {
  if (typeof key !== "string" || !/^[\w-]{43}$/.test(key) || !LISTS.includes(list)) return false;
  const sql = list === "reminders" ? "UPDATE email_prefs SET reminders = ?, updated_at = ? WHERE unsub_key = ?" : "UPDATE email_prefs SET opted_out = ?, updated_at = ? WHERE unsub_key = ?";
  await db.query(sql, [list === "reminders" ? (optedOut ? 0 : 1) : (optedOut ? 1 : 0), Date.now(), key]);
  return Boolean(await db.one("SELECT 1 FROM email_prefs WHERE unsub_key = ?", [key]));
}

// A signed-in person's own choices, from their profile: { announcements, reminders } (true = on).
async function prefsOf(role, id) {
  const p = await db.one("SELECT opted_out, reminders FROM email_prefs WHERE role = ? AND user_id = ?", [role, id]);
  return { announcements: !Number(p?.opted_out || 0), reminders: p ? Boolean(Number(p.reminders)) : true };
}
async function setPrefs(role, person, { announcements, reminders }) {
  await withKeys([{ role, id: person.id }]);
  if (typeof announcements === "boolean") await db.query("UPDATE email_prefs SET opted_out = ?, updated_at = ? WHERE role = ? AND user_id = ?", [announcements ? 0 : 1, Date.now(), role, person.id]);
  if (typeof reminders === "boolean") await db.query("UPDATE email_prefs SET reminders = ?, updated_at = ? WHERE role = ? AND user_id = ?", [reminders ? 1 : 0, Date.now(), role, person.id]);
  return prefsOf(role, person.id);
}

module.exports = {
  adminEmails, isAdmin, describe, AUDIENCES, summary, recipients, announcementEmail, sendTest, start, idle, list,
  LISTS, findByKey, setOptedOut, prefsOf, setPrefs, withKeys,
};
