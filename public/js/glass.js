// Liquid Glass (glass.css): the highlight on a piece of glass follows the pointer, as if the light
// were moving across it. It only sets two CSS variables, --lg-x and --lg-y, on the glass under the
// pointer; glass.css eases them, and puts the highlight back when the pointer leaves.
(() => {
  "use strict";
  if (matchMedia("(prefers-reduced-motion: reduce), (prefers-reduced-transparency: reduce), (hover: none)").matches) return;
  // The glass that catches the light. A game tile (and a game's hero banner) passes the light on to
  // the glass on it.
  const LIVE = ".bit-launcher, a.game-tile, .hero-banner, .hud__stat, .hero__proof, .auth-aside__icon, .auth-aside__proof";
  let lit = null, frame = 0, last = null;

  const place = () => {
    frame = 0;
    if (!lit || !last) return;
    const r = lit.getBoundingClientRect();
    const x = ((last.clientX - r.left) / r.width) * 100, y = ((last.clientY - r.top) / r.height) * 100;
    lit.style.setProperty("--lg-x", `${Math.max(-20, Math.min(120, x)).toFixed(1)}%`);
    lit.style.setProperty("--lg-y", `${Math.max(-40, Math.min(120, y)).toFixed(1)}%`);
  };
  const reset = el => { el.style.removeProperty("--lg-x"); el.style.removeProperty("--lg-y"); };

  document.addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
    const el = e.target instanceof Element ? e.target.closest(LIVE) : null;
    if (el !== lit) { if (lit) reset(lit); lit = el; }
    last = e;
    if (lit && !frame) frame = requestAnimationFrame(place);
  }, { passive: true });
  document.addEventListener("pointerleave", () => { if (lit) reset(lit); lit = null; });
})();
