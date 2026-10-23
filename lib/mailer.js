// Sends email with Resend's API (https://resend.com/docs/api-reference/emails/send-email), using Node's
// own fetch, so there's nothing extra to install. Set RESEND_API_KEY and EMAIL_FROM in .env.
// EMAIL_FROM must be an address on a domain you've verified in Resend, e.g. "CSGame <noreply@yourschool.org>".
// Without RESEND_API_KEY nothing is sent: each email is printed in the server's log instead (so the site
// still works while you set it up), and kept in `outbox` for the tests.
"use strict";

const RESEND_URL = "https://api.resend.com/emails";
const TIMEOUT_MS = 15_000;

class MailError extends Error {}

const outbox = [];

const apiKey = () => (process.env.RESEND_API_KEY || "").trim();
const sender = () => (process.env.EMAIL_FROM || "").trim() || "CSGame <onboarding@resend.dev>";
const configured = () => Boolean(apiKey());

// Posts one email to Resend. Returns { data } on success or { error: { statusCode, name, message } },
// the shape of Resend's own error replies. Throws only if Resend can't be reached at all.
async function post(body) {
  const res = await fetch(RESEND_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey()}`, "Content-Type": "application/json", "User-Agent": "CSGame" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch {}
  if (res.ok) return { data: json };
  return { error: { statusCode: res.status, name: json?.name || "", message: json?.message || text.slice(0, 200) || res.statusText } };
}

// What the server prints at start-up about email.
function describe() {
  if (!configured()) return "Email: RESEND_API_KEY isn't set, so verification and password emails are printed in this log instead of being sent.";
  return `Email: sending with Resend from ${sender()}${process.env.EMAIL_FROM ? "" : " (set EMAIL_FROM to an address on your own verified domain)"}.`;
}

// Resend's errors, said in a way that tells the site's owner what to fix. Students see a simpler message.
function explain(error) {
  const msg = String(error?.message || "");
  const name = String(error?.name || "");
  if (/only send testing emails to your own email/i.test(msg)) {
    return "Resend will only send to your own address until you verify a domain at resend.com/domains and set EMAIL_FROM to an address on it.";
  }
  if (name === "invalid_api_Key" || name === "missing_api_key" || /api key/i.test(msg)) return "Resend didn't accept RESEND_API_KEY. Check it in .env (it starts with re_).";
  if (/domain/i.test(msg) && /verif/i.test(msg)) return `Resend says the domain in EMAIL_FROM (${sender()}) isn't verified. Verify it at resend.com/domains.`;
  if (name === "rate_limit_exceeded" || error?.statusCode === 429) return "Resend's sending limit was reached. Try again in a minute.";
  return `Resend couldn't send the email: ${msg || name || "unknown error"}`;
}

// Sends one email. Throws MailError (with a message for the site's owner in .detail) if it can't.
async function send({ to, subject, html, text }) {
  const message = { to, subject, html, text, at: Date.now() };
  if (!configured()) {
    outbox.push(message);
    if (outbox.length > 50) outbox.shift();
    if (process.env.MAIL_LOG !== "off") console.log(`\n[email not sent – RESEND_API_KEY isn't set]\n  To: ${to}\n  Subject: ${subject}\n  ${text.replace(/\n/g, "\n  ")}\n`);
    return { id: null, logged: true };
  }
  let result;
  try {
    result = await post({ from: sender(), to: [to], subject, html, text });
  } catch (err) {
    throw Object.assign(new MailError("We couldn't send the email just now. Please try again in a minute."), { detail: `Couldn't reach Resend: ${err.message}` });
  }
  if (result.error) {
    const detail = explain(result.error);
    console.error(`[email] ${detail}`);
    // Resend calls a badly formed address 'Invalid `to` field'. (Its "testing emails only" refusal is
    // also a validation_error, but that's for the site's owner to fix, not the student.)
    const bounced = result.error.name === "validation_error" && /invalid\s+`?to`?\b/i.test(String(result.error.message || ""));
    throw Object.assign(new MailError(bounced ? "That email address doesn't look right. Check it and try again."
      : "We couldn't send the email just now. Please try again later, or ask your teacher."), { detail });
  }
  return { id: result.data?.id || null };
}

module.exports = { send, configured, describe, outbox, MailError, explain };
