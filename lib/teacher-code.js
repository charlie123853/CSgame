// The code a teacher needs to create an account. TEACHER_SIGNUP_CODE sets it; otherwise one is
// generated on first start, saved in the settings table, and printed when the server starts.
"use strict";

const crypto = require("node:crypto");
const db = require("./db");

let saved = null;

// Called once when the database connects. If two servers start at once, both end up with the first code saved.
async function loadTeacherCode() {
  if (process.env.TEACHER_SIGNUP_CODE) return;
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const part = () => Array.from({ length: 4 }, () => alphabet[crypto.randomInt(alphabet.length)]).join("");
  await db.query("INSERT IGNORE INTO settings (name, value) VALUES ('teacherCode', ?)", [`${part()}-${part()}`]);
  saved = (await db.one("SELECT value FROM settings WHERE name = 'teacherCode'")).value;
}

function teacherCode() {
  if (process.env.TEACHER_SIGNUP_CODE) return process.env.TEACHER_SIGNUP_CODE;
  if (!saved) throw new Error("The teacher code hasn't been loaded – the database isn't connected yet.");
  return saved;
}

// Compares in constant time, ignoring case and spaces around the code.
function isTeacherCode(value) {
  const want = Buffer.from(teacherCode().trim().toUpperCase());
  const got = Buffer.from(String(value ?? "").trim().toUpperCase());
  return got.length === want.length && crypto.timingSafeEqual(got, want);
}

module.exports = { teacherCode, isTeacherCode, loadTeacherCode };
