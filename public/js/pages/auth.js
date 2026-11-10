// Shared by the log-in, sign-up and password pages: a busy state for the submit button, a button that
// shows or hides the password, and a warning when Caps Lock is on.
"use strict";

// Disables a button while its form is sending, with a spinner if the button has one.
function busy(button, on) {
  if (!button) return;
  button.disabled = on;
  button.classList.toggle("is-busy", on);
  if (on) button.setAttribute("aria-busy", "true");
  else button.removeAttribute("aria-busy");
}

document.querySelectorAll("[data-reveal]").forEach(button => {
  const input = document.getElementById(button.dataset.reveal);
  if (!input) return;
  button.addEventListener("click", () => {
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    button.setAttribute("aria-pressed", String(show));
    button.setAttribute("aria-label", show ? "Hide password" : "Show password");
    button.innerHTML = icon(show ? "eye-off" : "eye", 17);
    input.focus({ preventScroll: true });
  });
  // Hidden again before the form is sent, so the browser never offers to save it as plain text.
  input.form?.addEventListener("submit", () => {
    if (input.type === "text") button.click();
  });
});

document.querySelectorAll(".auth-field").forEach(field => {
  const input = field.querySelector("input[name=password]"), hint = field.querySelector("[data-caps]");
  if (!input || !hint) return;
  const check = e => { if (e.getModifierState) hint.classList.toggle("hidden", !e.getModifierState("CapsLock")); };
  input.addEventListener("keydown", check);
  input.addEventListener("keyup", check);
  input.addEventListener("blur", () => hint.classList.add("hidden"));
});

// A strength bar under a new password. Length counts most; common passwords are flagged whatever
// their length. (The server only insists on 8 characters: this is advice, not a rule.)
const EASY = ["password", "123456", "12345678", "qwerty", "letmein", "football", "iloveyou", "welcome", "abc123", "monkey", "dragon", "sunshine", "princess", "admin"];
function strength(pw) {
  if (!pw) return [0, ""];
  if (pw.length < 8) return [1, `Too short: ${8 - pw.length} more character${pw.length === 7 ? "" : "s"} to go.`];
  const plain = pw.toLowerCase().replace(/[^a-z0-9]/g, "").replace(/\d+$/, "");
  if (EASY.some(w => plain === w || plain.startsWith(w)) || new Set(pw).size < 4) return [1, "Easy to guess: avoid common words and repeated characters."];
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^a-zA-Z0-9]/].filter(r => r.test(pw)).length;
  if (pw.length >= 16 || (pw.length >= 12 && kinds >= 3)) return [4, "Strong password."];
  if (pw.length >= 12 || kinds >= 3) return [3, "Good. Longer is even stronger: try three random words."];
  return [2, "OK. Make it longer to make it stronger: try three random words."];
}
document.querySelectorAll("input[autocomplete=new-password]").forEach(input => {
  const field = input.closest(".auth-field"), bar = field?.querySelector("[data-strength]"), text = field?.querySelector("[data-strength-text]");
  if (!bar || !text) return;
  const advice = text.textContent;
  input.addEventListener("input", () => {
    const [level, words] = strength(input.value);
    bar.dataset.level = level;
    text.textContent = words || advice;
  });
});
