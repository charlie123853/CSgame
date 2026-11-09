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
