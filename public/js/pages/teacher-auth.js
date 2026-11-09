// Teacher log in / sign up. On success the server sets a session cookie and /teacher shows the dashboard.
const form = document.getElementById("auth-form");
form.onsubmit = async e => {
  e.preventDefault();
  const button = form.querySelector("button[type=submit]");
  document.getElementById("auth-error").textContent = "";
  busy(button, true);
  try {
    const url = form.dataset.mode === "register" ? "/api/teacher/register" : "/api/teacher/login";
    await Api.call("POST", url, Object.fromEntries(new FormData(form)));
    location.href = "/teacher";
  } catch (err) {
    document.getElementById("auth-error").textContent = err.message;
    busy(button, false);
  }
};
