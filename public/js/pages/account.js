// Log in and sign up. The server sets a session cookie; the next page reconciles saved progress.
for (const [id, url] of [["login-form", "/api/account/login"], ["signup-form", "/api/account/register"]]) {
  const form = document.getElementById(id);
  if (!form) continue;
  form.onsubmit = async e => {
    e.preventDefault();
    const button = form.querySelector("button[type=submit]");
    const error = document.getElementById("form-error");
    error.textContent = "";
    button.disabled = true;
    try {
      const res = await Api.call("POST", url, Object.fromEntries(new FormData(form)));
      location.href = res.role === "teacher" && form.dataset.next === "/" ? "/teacher" : form.dataset.next;
    } catch (err) {
      error.textContent = err.message;
      button.disabled = false;
    }
  };
}
