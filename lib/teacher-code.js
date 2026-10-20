// Optional: set TEACHER_SIGNUP_CODE to make teachers enter a code to create an account.
// Left unset (the default), anyone can create a teacher account.
"use strict";

const crypto = require("node:crypto");

const teacherCode = () => process.env.TEACHER_SIGNUP_CODE?.trim() || null;

// True when no code is required. Otherwise compares in constant time, ignoring case and spaces around the code.
function isTeacherCode(value) {
  const code = teacherCode();
  if (!code) return true;
  const want = Buffer.from(code.toUpperCase());
  const got = Buffer.from(String(value ?? "").trim().toUpperCase());
  return got.length === want.length && crypto.timingSafeEqual(got, want);
}

module.exports = { teacherCode, isTeacherCode };
