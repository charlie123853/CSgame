// Errors, input validation, secret hashing and rate limiting.
"use strict";

const crypto = require("node:crypto");
const { promisify } = require("node:util");

const scrypt = promisify(crypto.scrypt);

class HttpError extends Error {
  // extra: more fields for the JSON error, e.g. { code: "unverified" }.
  constructor(status, message, extra = null) { super(message); this.status = status; this.extra = extra; }
}

async function hashSecret(secret) {
  const salt = crypto.randomBytes(16);
  const hash = await scrypt(secret, salt, 64);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

async function verifySecret(secret, stored) {
  const [, saltHex, hashHex] = String(stored).split("$");
  if (!saltHex || !hashHex) return false;
  const hash = await scrypt(secret, Buffer.from(saltHex, "hex"), 64);
  return crypto.timingSafeEqual(hash, Buffer.from(hashHex, "hex"));
}

// Fixed-window rate limiter keyed by an arbitrary string.
const attempts = new Map();
function rateLimit(key, max, windowMs) {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || entry.reset < now) {
    attempts.set(key, { count: 1, reset: now + windowMs });
    return;
  }
  if (++entry.count > max) throw new HttpError(429, "Too many attempts. Please wait a few minutes and try again.");
}
setInterval(() => {
  const now = Date.now();
  for (const [k, v] of attempts) if (v.reset < now) attempts.delete(k);
}, 60 * 60 * 1000).unref();

function str(value, { min = 0, max = 200, field = "Value" } = {}) {
  if (value === undefined || value === null) value = "";
  if (typeof value !== "string") throw new HttpError(400, `${field} must be text.`);
  const v = value.trim();
  if (v.length < min) throw new HttpError(400, min === 1 ? `${field} is required.` : `${field} must be at least ${min} characters.`);
  if (v.length > max) throw new HttpError(400, `${field} must be at most ${max} characters.`);
  return v;
}

// Like str() but keeps leading/trailing whitespace (code and expected output).
function text(value, max, field) {
  if (value === undefined || value === null) return "";
  if (typeof value !== "string") throw new HttpError(400, `${field} must be text.`);
  if (value.length > max) throw new HttpError(400, `${field} is too long.`);
  return value.replace(/\r\n/g, "\n");
}

module.exports = { HttpError, hashSecret, verifySecret, rateLimit, str, text };
