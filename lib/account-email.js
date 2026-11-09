// Student email addresses: checking them, the one-time links we email (verify an address, reset a
// password), and the emails themselves.
"use strict";

const crypto = require("node:crypto");
const dns = require("node:dns").promises;
const db = require("./db");
const { HttpError } = require("./security");

const HOUR = 60 * 60 * 1000;
const VERIFY_MS = 48 * HOUR, RESET_MS = HOUR;
const sha256 = s => crypto.createHash("sha256").update(s).digest("hex");
const EMAIL_RE = /^[^\s@"<>(),;:\\[\]]{1,64}@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

function cleanEmail(value) {
  const email = String(value ?? "").trim().toLowerCase();
  if (!email) throw new HttpError(400, "Enter your email address.");
  if (email.length > 254 || !EMAIL_RE.test(email)) throw new HttpError(400, "That doesn't look like an email address. Check it and try again.");
  return email;
}

const isEmail = value => typeof value === "string" && value.length <= 254 && EMAIL_RE.test(value);

// "sam@school.org" → "s••@school.org", to show which address a link went to.
const maskEmail = email => {
  const [local, domain] = String(email).split("@");
  return `${local.charAt(0)}${"•".repeat(Math.min(6, Math.max(2, local.length - 1)))}@${domain}`;
};

// Catches typos like "gmial.com" before we send anything: the domain must be able to receive
// email (an MX record, or failing that an address record). If DNS itself fails or is slow, the
// address is given the benefit of the doubt, and the verification email settles it.
let resolver = dns;
async function domainAcceptsMail(email) {
  if (process.env.EMAIL_DNS_CHECK === "off") return true;
  const domain = email.split("@")[1];
  const timed = p => Promise.race([p, new Promise((_, reject) => setTimeout(() => reject(Object.assign(new Error("DNS timeout"), { code: "ETIMEOUT" })), 4000))]);
  const missing = err => err && (err.code === "ENOTFOUND" || err.code === "ENODATA");
  try {
    const mx = await timed(resolver.resolveMx(domain));
    // A "null MX" (a single record pointing at ".") means the domain takes no email.
    if (mx.length) return !mx.every(r => !r.exchange || r.exchange === ".");
  } catch (err) {
    if (err.code === "ENOTFOUND") return false;
    if (!missing(err)) return true;
  }
  try { return (await timed(resolver.resolve4(domain))).length > 0; } catch (err) { return !missing(err); }
}
const setResolver = r => { resolver = r || dns; };

// --- One-time links ----------------------------------------------------------------------------
async function issueToken({ purpose, role, userId, email }) {
  const token = crypto.randomBytes(32).toString("base64url");
  const now = Date.now();
  await db.query("DELETE FROM email_tokens WHERE expires < ?", [now - 7 * 24 * HOUR]);
  // A new link replaces any earlier unused one for the same thing.
  await db.query("DELETE FROM email_tokens WHERE user_id = ? AND role = ? AND purpose = ? AND used_at IS NULL", [userId, role, purpose]);
  await db.query("INSERT INTO email_tokens (token_hash, purpose, role, user_id, email, created_at, expires) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [sha256(token), purpose, role, userId, email, now, now + (purpose === "reset" ? RESET_MS : VERIFY_MS)]);
  return token;
}

// The token's row if it's for this purpose and hasn't expired (used or not).
async function findToken(token, purpose) {
  if (typeof token !== "string" || token.length < 20 || token.length > 100) return null;
  const row = await db.one("SELECT * FROM email_tokens WHERE token_hash = ? AND purpose = ? AND expires > ?", [sha256(token), purpose, Date.now()]);
  return row ? { hash: row.token_hash, role: row.role, userId: row.user_id, email: row.email, usedAt: row.used_at === null ? null : Number(row.used_at) } : null;
}
// Uses up a link. Returns false if it had already been used (say, by a second click at the same moment).
async function claimToken(hash) {
  const result = await db.query("UPDATE email_tokens SET used_at = ? WHERE token_hash = ? AND used_at IS NULL", [Date.now(), hash]);
  return result.affectedRows > 0;
}

// Where links in emails point. PUBLIC_URL overrides it, e.g. when the site is behind a proxy.
function siteUrl(req) {
  const fixed = (process.env.PUBLIC_URL || "").trim().replace(/\/+$/, "");
  return fixed || `${req.protocol}://${req.get("host")}`;
}

// --- The emails --------------------------------------------------------------------------------
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// The frame every CSGame email shares: a grey page, a white card with the CSGame name, and a footer.
// `rows` are the card's table rows; `footer` is HTML.
function emailShell(rows, footer = "CSGame · Revision games and Python lessons for GCSE Computer Science") {
  return `<!doctype html><html><body style="margin:0;padding:0;background:#f5f5f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#1d1d1f">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f7;padding:32px 16px"><tr><td align="center">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:18px;padding:32px">
      <tr><td style="font-size:20px;font-weight:700;letter-spacing:-0.02em;padding-bottom:4px"><span style="color:#7c3aed">CS</span>Game</td></tr>
      ${rows}
    </table>
    <p style="font-size:12px;line-height:1.5;color:#86868b;margin:16px 0 0;max-width:480px">${footer}</p>
  </td></tr></table></body></html>`;
}

function layout({ heading, intro, button, link, after }) {
  return emailShell(`<tr><td style="font-size:22px;font-weight:700;letter-spacing:-0.02em;padding:16px 0 8px">${esc(heading)}</td></tr>
      <tr><td style="font-size:15px;line-height:1.55;color:#424245;padding-bottom:24px">${intro}</td></tr>
      <tr><td><a href="${esc(link)}" style="display:inline-block;background:#0071e3;color:#ffffff;text-decoration:none;font-size:16px;font-weight:600;padding:12px 26px;border-radius:980px">${esc(button)}</a></td></tr>
      <tr><td style="font-size:13px;line-height:1.5;color:#6e6e73;padding-top:24px">${after}<br><br>If the button doesn't work, copy this link into your browser:<br><a href="${esc(link)}" style="color:#0066cc;word-break:break-all">${esc(link)}</a></td></tr>`);
}

function verifyEmail({ name, link }) {
  return {
    subject: "Confirm your email for CSGame",
    html: layout({
      heading: `Hi ${name}, confirm your email`,
      intro: "You're nearly done. Confirm this is your email address to finish creating your CSGame account.",
      button: "Confirm my email", link,
      after: "The link works for 48 hours. If you didn't create a CSGame account, you can ignore this email.",
    }),
    text: `Hi ${name},\n\nConfirm your email to finish creating your CSGame account:\n${link}\n\nThe link works for 48 hours. If you didn't create a CSGame account, you can ignore this email.`,
  };
}

function resetEmail({ name, link }) {
  return {
    subject: "Reset your CSGame password",
    html: layout({
      heading: `Hi ${name}, reset your password`,
      intro: "Someone (hopefully you) asked to reset the password for your CSGame account. Choose a new one with the button below.",
      button: "Choose a new password", link,
      after: "The link works for 1 hour and can only be used once. If you didn't ask for this, you can ignore this email: your password hasn't changed.",
    }),
    text: `Hi ${name},\n\nChoose a new password for your CSGame account:\n${link}\n\nThe link works for 1 hour and can only be used once. If you didn't ask for this, ignore this email: your password hasn't changed.`,
  };
}

module.exports = { cleanEmail, isEmail, maskEmail, domainAcceptsMail, setResolver, issueToken, findToken, claimToken, siteUrl, verifyEmail, resetEmail, emailShell, esc };
