// Sets the Shift One theme before first paint (load this in <head>, not deferred),
// then keeps every .theme-toggle button in step with it.
(function () {
  var KEY = "csgame-theme";
  var root = document.documentElement;
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  if (saved === "light") root.setAttribute("data-theme", "light");

  function isLight() { return root.getAttribute("data-theme") === "light"; }

  function sync() {
    var buttons = document.querySelectorAll(".theme-toggle");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute("aria-pressed", String(isLight()));
      buttons[i].setAttribute("aria-label", isLight() ? "Switch to dark theme" : "Switch to light theme");
    }
  }

  function toggle() {
    if (isLight()) root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", "light");
    try { localStorage.setItem(KEY, isLight() ? "light" : "dark"); } catch (e) {}
    sync();
    document.dispatchEvent(new CustomEvent("themechange"));
  }

  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest(".theme-toggle");
    if (btn) toggle();
  });
  document.addEventListener("DOMContentLoaded", sync);
  window.CSTheme = { toggle: toggle, sync: sync, isLight: isLight };
})();
