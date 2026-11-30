// Log in, sign up, confirm an email address and reset a password. The server sets a session
// cookie; the next page reconciles saved progress.
const $ = id => document.getElementById(id);

// Runs a form's request with its button disabled, showing any error in the form's error line.
function wire(form, run, errorEl = $("form-error")) {
  form.onsubmit = async e => {
    e.preventDefault();
    const button = form.querySelector("button[type=submit]");
    errorEl.textContent = "";
    busy(button, true);
    try {
      await run(Object.fromEntries(new FormData(form)));
    } catch (err) {
      errorEl.textContent = err.message;
    }
    busy(button, false);
  };
}

// A button that sends another email, then waits a little before it can be pressed again.
function cooldown(button, seconds = 30) {
  const label = button.innerHTML;
  button.disabled = true;
  let left = seconds;
  const tick = () => {
    if (left <= 0) { button.innerHTML = label; button.disabled = false; return; }
    button.textContent = `Send again in ${left--}s`;
    setTimeout(tick, 1000);
  };
  tick();
}

// Leaves for the next page. The promise never settles, so the button keeps its spinner until it goes.
const goNext = (form, role) => {
  location.href = role === "teacher" && form.dataset.next === "/" ? "/teacher" : form.dataset.next;
  return new Promise(() => {});
};

// --- Log in ----------------------------------------------------------------------------------
const loginForm = $("login-form");
if (loginForm) {
  const unverified = $("unverified"), status = $("resend-status");
  wire(loginForm, async body => {
    unverified.classList.add("hidden");
    try {
      await goNext(loginForm, (await Api.call("POST", "/api/account/login", body)).role);
    } catch (err) {
      if (err.data?.code === "unverified") { status.textContent = ""; unverified.classList.remove("hidden"); }
      throw err;
    }
  });
  $("resend").onclick = async () => {
    const button = $("resend");
    const { login, password } = Object.fromEntries(new FormData(loginForm));
    button.disabled = true;
    try {
      const res = await Api.call("POST", "/api/account/resend-verification", { login, password });
      status.textContent = res.verified ? "Your email is already confirmed. Log in." : `Sent to ${res.email}. Check your inbox and spam folder.`;
      cooldown(button);
    } catch (err) {
      status.textContent = err.message;
      button.disabled = false;
    }
  };
}

// --- Sign up: create the account, then wait for them to confirm their email ------------------
const signupForm = $("signup-form");
if (signupForm) {
  let pending = null;
  const sentError = $("sent-error");
  const showSent = email => {
    document.querySelector("[data-sent-email]").textContent = email;
    $("signup-card").classList.add("hidden");
    $("signup-sent").classList.remove("hidden");
    $("change-form").classList.add("hidden");
  };
  wire(signupForm, async body => {
    const res = await Api.call("POST", "/api/account/register", body);
    if (!res.pending) return goNext(signupForm, res.role);
    pending = { login: res.username, password: body.password };
    $("change-form").elements.email.value = body.email;
    showSent(res.email);
  });
  const resend = async extra => {
    sentError.textContent = "";
    const res = await Api.call("POST", "/api/account/resend-verification", { ...pending, ...extra });
    if (res.verified) { location.href = "/login"; return; }
    showSent(res.email);
    toast("Email sent", { icon: "mail" });
  };
  $("resend").onclick = async () => {
    const button = $("resend");
    button.disabled = true;
    try { await resend(); cooldown(button); } catch (err) { sentError.textContent = err.message; button.disabled = false; }
  };
  $("change-email").onclick = () => {
    const form = $("change-form");
    form.classList.toggle("hidden");
    if (!form.classList.contains("hidden")) form.elements.email.focus();
  };
  wire($("change-form"), ({ email }) => resend({ email }), sentError);
}

// --- The page a confirmation link opens ------------------------------------------------------
const verifyForm = $("verify-form");
if (verifyForm) {
  wire(verifyForm, async () => {
    const res = await Api.call("POST", "/api/account/verify-email", { token: verifyForm.dataset.token });
    if (res.already) { location.reload(); return; }
    verifyForm.classList.add("hidden");
    $("verified").classList.remove("hidden");
    document.querySelector("[data-verify-eyebrow]").textContent = "All done";
    document.querySelector("[data-verify-title]").textContent = `Welcome, ${res.user.name}!`;
    document.querySelector("[data-verify-sub]").textContent = "Your account is ready. Your XP, badges and lessons will be saved to it.";
  });
}

// --- Forgotten password ----------------------------------------------------------------------
const forgotForm = $("forgot-form");
if (forgotForm) {
  wire(forgotForm, async ({ email }) => {
    await Api.call("POST", "/api/account/forgot-password", { email });
    document.querySelector("[data-sent-email]").textContent = email.trim();
    forgotForm.classList.add("hidden");
    $("forgot-sent").classList.remove("hidden");
  });
}

const resetForm = $("reset-form");
if (resetForm) {
  wire(resetForm, async ({ password }) => {
    const res = await Api.call("POST", "/api/account/reset-password", { token: resetForm.dataset.token, password });
    location.href = res.role === "teacher" ? "/teacher" : "/";
  });
}

// --- Unsubscribing from announcements --------------------------------------------------------
const unsubscribeForm = $("unsubscribe-form");
if (unsubscribeForm) {
  wire(unsubscribeForm, async () => {
    await Api.call("POST", "/api/unsubscribe", { key: unsubscribeForm.dataset.key, subscribe: unsubscribeForm.dataset.subscribe === "true", list: unsubscribeForm.dataset.list || "announcements" });
    location.reload();
  });
}
