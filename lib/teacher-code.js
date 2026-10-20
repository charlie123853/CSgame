// The code a teacher needs to create an account. TEACHER_SIGNUP_CODE sets it; otherwise one is
// generated on first start, saved with the data, and printed when the server starts.
"use strict";

const crypto = require("node:crypto");
const { db, save } = require("./store");

function teacherCode() {
  if (process.env.TEACHER_SIGNUP_CODE) return process.env.TEACHER_SIGNUP_CODE;
  if (!db.settings.teacherCode) {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const part = () => Array.from({ length: 4 }, () => alphabet[crypto.randomInt(alphabet.length)]).join("");
    db.settings.teacherCode = `${part()}-${part()}`;
    save();
  }
  return db.settings.teacherCode;
}

// Compares in constant time, ignoring case and spaces around the code.
function isTeacherCode(value) {
  const want = Buffer.from(teacherCode().trim().toUpperCase());
  const got = Buffer.from(String(value ?? "").trim().toUpperCase());
  return got.length === want.length && crypto.timingSafeEqual(got, want);
}

module.exports = { teacherCode, isTeacherCode };
