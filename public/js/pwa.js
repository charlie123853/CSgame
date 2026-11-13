// CSGame as an app: on the web, an installable app that works offline (public/sw.js); in the
// iPhone and iPad app (ios-app/), the phone's haptics and status bar.
//  - Registers the service worker named in this script's data-sw.
//  - Shows every [data-install] button once the browser says CSGame can be installed, and installs
//    it when one is pressed. /app (views/app.ejs) explains how on devices that don't ask.
//  - Shows a bar while offline, or on a page the app saved for offline use (body[data-offline-copy]).
(() => {
  "use strict";
  const root = document.documentElement;
  const native = Boolean(window.Capacitor?.isNativePlatform?.());
  const standalone = () => native || matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  if (native) root.classList.add("is-app");
  if (standalone()) root.classList.add("is-installed");

  // --- The service worker -------------------------------------------------------------------
  const sw = document.currentScript?.dataset.sw;
  if (sw && "serviceWorker" in navigator) {
    addEventListener("load", () => navigator.serviceWorker.register(sw, { scope: "/" }).catch(() => {}));
  }

  // --- Installing ---------------------------------------------------------------------------
  let prompt = null;
  const installButtons = () => document.querySelectorAll("[data-install]");
  const showInstall = on => installButtons().forEach(b => b.classList.toggle("hidden", !on));
  const setState = state => document.querySelectorAll("[data-install-state]").forEach(el => { el.dataset.installState = state; });

  addEventListener("beforeinstallprompt", e => {
    e.preventDefault();
    prompt = e;
    showInstall(true);
    setState("ready");
  });
  addEventListener("appinstalled", () => {
    prompt = null;
    showInstall(false);
    setState("installed");
    if (typeof toast === "function") toast("CSGame is installed. Open it from your home screen or apps.", { icon: "check-circle" });
  });
  document.addEventListener("click", async e => {
    const button = e.target instanceof Element ? e.target.closest("[data-install]") : null;
    if (!button) return;
    if (!prompt) { location.href = "/app"; return; }
    const shown = prompt;
    prompt = null;
    showInstall(false);
    await shown.prompt();
    const { outcome } = await shown.userChoice.catch(() => ({ outcome: "dismissed" }));
    if (outcome !== "accepted") setState("dismissed");
  });
  if (standalone()) setState("installed");

  // /app shows the steps for the device it's opened on first.
  const guide = document.querySelector("[data-app-guide]");
  if (guide) {
    const ua = navigator.userAgent;
    const touchMac = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
    const device = /iPhone|iPad|iPod/.test(ua) || touchMac ? "ios"
      : /Android/.test(ua) ? "android"
      : /CrOS/.test(ua) ? "chromebook"
      : /Macintosh/.test(ua) ? (/Chrome|Edg\//.test(ua) ? "desktop" : "mac")
      : "desktop";
    guide.dataset.device = device;
    const mine = guide.querySelector(`details[data-device="${device}"]`);
    if (mine) {
      mine.open = true;
      mine.classList.add("is-yours");
      guide.prepend(mine);
    }
  }

  // --- Offline ------------------------------------------------------------------------------
  const copy = document.body.hasAttribute("data-offline-copy");
  let bar = null;
  function offlineBar() {
    const offline = copy || navigator.onLine === false;
    if (!offline) { bar?.remove(); bar = null; return; }
    if (!bar) {
      bar = document.createElement("div");
      bar.className = "offline-bar";
      bar.setAttribute("role", "status");
      document.body.append(bar);
    }
    const back = navigator.onLine !== false;
    bar.classList.toggle("is-back", back);
    bar.innerHTML = back
      ? `<span class="offline-bar__dot" aria-hidden="true"></span><span>You're back online.</span><button type="button" class="link-btn" data-offline-reload>Reload</button>`
      : `<span class="offline-bar__dot" aria-hidden="true"></span><span>You're offline. Games still work, and your progress saves on this device.</span>`;
  }
  addEventListener("online", offlineBar);
  addEventListener("offline", offlineBar);
  document.addEventListener("click", e => { if (e.target instanceof Element && e.target.closest("[data-offline-reload]")) location.reload(); });
  offlineBar();

  // --- The iPhone and iPad app (Capacitor) --------------------------------------------------
  // The app's native code puts its plugins on window.Capacitor.Plugins (ios-app/README.md).
  if (native) {
    const { Haptics, StatusBar, SplashScreen } = window.Capacitor.Plugins || {};
    // The page is up: put the launch screen away (it would go by itself after 3 seconds).
    SplashScreen?.hide({ fadeOutDuration: 250 })?.catch?.(() => {});
    if (Haptics && typeof Arcade !== "undefined") {
      Arcade.haptic = kind => {
        const done = kind === "fever" ? Haptics.notification({ type: "SUCCESS" })
          : kind === "miss" ? Haptics.notification({ type: "ERROR" })
          : Haptics.impact({ style: "LIGHT" });
        done?.catch?.(() => {});
      };
    }
    if (StatusBar) {
      // DARK means light text, for the dark theme.
      const paint = () => StatusBar.setStyle({ style: root.dataset.theme === "dark" ? "DARK" : "LIGHT" })?.catch?.(() => {});
      paint();
      document.addEventListener("themechange", paint);
    }
  }
})();
