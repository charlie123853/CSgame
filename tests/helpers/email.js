// Student sign-up in tests: register with an email address, then confirm it from the emailed link.
// Tests never set RESEND_API_KEY, so emails land in the mailer's outbox instead of being sent.
"use strict";

delete process.env.RESEND_API_KEY;
process.env.EMAIL_DNS_CHECK = "off";
process.env.MAIL_LOG = "off";
const mail = require("../../lib/mailer");

// The token in the newest email sent to this address with a link to `page`.
function linkToken(to, page = "verify-email") {
  const message = [...mail.outbox].reverse().find(m => m.to === to && m.text.includes(`/${page}?token=`));
  return message ? message.text.match(/\?token=([\w-]+)/)[1] : null;
}

// Signs `call` (a cookie-keeping test client) up as a student and confirms the email, which signs
// them in. Returns the confirmation's response (the new account and its classes).
async function signUp(call, details) {
  const email = details.email || `${details.username.toLowerCase()}@example.com`;
  const r = await call("POST", "/api/account/register", { ...details, email });
  if (r.status !== 200) return r;
  return call("POST", "/api/account/verify-email", { token: linkToken(email) });
}

module.exports = { signUp, linkToken, outbox: mail.outbox };
