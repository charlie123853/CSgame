// How the site feels, on every page:
//  - A progress bar runs along the top the moment you follow a link, so a tap always does something
//    straight away, even while the next page loads.
//  - Cards and sections below the fold rise into view as you scroll to them. What's on screen when
//    the page opens is left alone, and game pages are left alone completely.
//  - Numbers count up the first time you see them: the facts on a page's banner and stat cards.
//  - On iPhones and iPads, tapping a field with small text (the code editor) doesn't zoom the page.
// Anyone who prefers reduced motion gets the bar but no rising or counting.
(() => {
  "use strict";
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // --- The progress bar -------------------------------------------------------------------------
  const bar = document.createElement("div");
  bar.className = "nav-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.append(bar);
  const stop = () => {
    bar.classList.remove("is-going");
    removeEventListener("pointerdown", stop, true);
    removeEventListener("keydown", stop, true);
  };
  document.addEventListener("click", e => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target instanceof Element ? e.target.closest("a[href]") : null;
    if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download") || a.hasAttribute("data-no-progress")) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || url.pathname.startsWith("/api/")) return;
    if (url.pathname === location.pathname && url.search === location.search) return;   // a link to a part of this page
    // Started once every other handler has had the click, as one of them may cancel it.
    setTimeout(() => {
      if (e.defaultPrevented) return;
      stop();
      void bar.offsetWidth;
      bar.classList.add("is-going");
      // Using the page again means nothing is loading after all: the visitor chose to stay on a page
      // that asked before leaving (the lesson editor with unsaved changes), or the link was a download.
      addEventListener("pointerdown", stop, true);
      addEventListener("keydown", stop, true);
    });
  });
  // Coming back with the back button can show the page as it was left: put the bar away.
  addEventListener("pageshow", stop);

  if (calm || !("IntersectionObserver" in window)) return;

  // --- Rising into view -------------------------------------------------------------------------
  const RISE = ".wrap .card, .wrap .game-tile, .wrap .pane-head, .wrap .stat-strip, .wrap .app-perk, .wrap .badge-tile";
  const fold = innerHeight * 0.9;
  // Not on a game's page: nothing a game lays out or measures should ever be mid-animation.
  const rising = document.querySelector(".game-hero") ? [] : [...document.querySelectorAll(RISE)].filter(el => {
    if (el.closest(".hero-banner, .rise")) return false;               // inside something that rises already
    const r = el.getBoundingClientRect();
    return r.height > 0 && r.top > fold;
  });
  const settle = el => {
    el.classList.remove("rise", "is-in");
    el.style.removeProperty("--rise-delay");
  };
  const riser = new IntersectionObserver(entries => {
    let n = 0;
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      const el = en.target;
      riser.unobserve(el);
      el.style.setProperty("--rise-delay", `${Math.min(n++, 6) * 55}ms`);
      el.classList.add("is-in");
      el.addEventListener("transitionend", function done(ev) {
        if (ev.target !== el || ev.propertyName !== "transform") return;
        el.removeEventListener("transitionend", done);
        settle(el);
      });
      setTimeout(() => settle(el), 1400);                               // in case the transition never ends
    }
  }, { rootMargin: "0px 0px -6% 0px" });
  for (const el of rising) { el.classList.add("rise"); riser.observe(el); }

  // --- Counting up ------------------------------------------------------------------------------
  const COUNT = ".hero-fact b, .stat-strip__value, .stat__value, [data-count-up]";
  const countUp = el => {
    const text = el.textContent.trim();
    const m = text.match(/^(\d{1,3}(?:,\d{3})+|\d+)(%?)$/);
    if (!m) return;
    const target = Number(m[1].replace(/,/g, ""));
    if (target < 10) return;
    const commas = m[1].includes(",");
    const show = v => (commas ? v.toLocaleString("en-GB") : String(v)) + m[2];
    const start = performance.now(), ms = Math.min(1100, 500 + target * 2);
    let shown = show(0);
    el.textContent = shown;
    const step = now => {
      if (el.textContent !== shown) return;                               // a page script has changed it: leave it be
      const k = Math.min(1, Math.max(0, (now - start) / ms));
      shown = show(Math.round(target * (1 - Math.pow(1 - k, 3))));
      el.textContent = shown;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const counter = new IntersectionObserver(entries => {
    for (const en of entries) if (en.isIntersecting) { counter.unobserve(en.target); countUp(en.target); }
  }, { threshold: 0.6 });
  // Numbers already on screen start now, before the page is painted, so they never flash their final
  // value first. A page script that fills in its own number later wins (see step above).
  for (const el of document.querySelectorAll(COUNT)) {
    const r = el.getBoundingClientRect();
    if (r.height > 0 && r.top < innerHeight && r.bottom > 0) countUp(el);
    else counter.observe(el);
  }
})();

// iPhones and iPads zoom into a field whose text is under 16px when it's tapped, and stay zoomed.
// maximum-scale stops that; iOS still lets people pinch to zoom whenever they like.
(() => {
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const meta = document.querySelector('meta[name="viewport"]');
  if (apple && meta && !/maximum-scale/.test(meta.content)) meta.content += ", maximum-scale=1";
})();
