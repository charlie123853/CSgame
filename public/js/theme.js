// Sets the theme before first paint (load this in <head>, not deferred), then keeps every
// .theme-toggle button in step with it. Like Apple's apps, it follows the device's light or
// dark setting until somebody picks one with the toggle; their choice is remembered.
// data-theme is always "light" or "dark".
(function () {
  var KEY = "csgame-theme";
  var root = document.documentElement;
  var media = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  if (saved !== "light" && saved !== "dark") saved = null;

  function systemTheme() { return media && media.matches ? "dark" : "light"; }
  function isLight() { return root.getAttribute("data-theme") === "light"; }
  function apply(theme) { root.setAttribute("data-theme", theme); }

  function sync() {
    var buttons = document.querySelectorAll(".theme-toggle");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute("aria-pressed", String(isLight()));
      buttons[i].setAttribute("aria-label", isLight() ? "Switch to dark theme" : "Switch to light theme");
    }
  }
  function changed() {
    sync();
    document.dispatchEvent(new CustomEvent("themechange"));
  }

  function toggle() {
    saved = isLight() ? "dark" : "light";
    apply(saved);
    try { localStorage.setItem(KEY, saved); } catch (e) {}
    changed();
  }

  apply(saved || systemTheme());
  // Until somebody chooses, a change to the device's setting changes the page too.
  if (media) {
    var follow = function () { if (!saved) { apply(systemTheme()); changed(); } };
    if (media.addEventListener) media.addEventListener("change", follow);
    else if (media.addListener) media.addListener(follow);
  }

  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest(".theme-toggle");
    if (btn) toggle();
  });
  document.addEventListener("DOMContentLoaded", sync);
  window.CSTheme = { toggle: toggle, sync: sync, isLight: isLight };
})();
