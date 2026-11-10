// The arcade layer on every game: Bit cheers you on from the corner, sparkles burst from each right
// answer, big banners mark combos and new bests, and 10 in a row puts you "on fire" (the screen glows,
// and XP counts double). Like engage.js it only listens to Arcade events, so the games don't change.
(() => {
"use strict";

const game = GAMES.find(g => g.id === document.body.dataset.page);
if (!game) return;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
// On a game, the Ask Bit button is just Bit's face, so it covers less of the board.
document.querySelector(".bit-launcher")?.classList.add("bit-launcher--compact");
const pickOne = list => list[Math.floor(Math.random() * list.length)];

// ---------------------------------------------------------------------------
// Into the game: pressing Start (or Play again) brings the game up under the top of the screen, past
// the game's banner, so the whole play area is in view.
// ---------------------------------------------------------------------------
function focusGame() {
  const top = document.querySelector(".main .game-bar, .main .hud");
  if (!top || !document.querySelector(".game-hero")) return;
  const gap = innerWidth <= 900 ? 72 : 16;   // clear of the phone header
  const y = top.getBoundingClientRect().top;
  if (y >= 0 && y <= gap + 60) return;       // already there
  scrollTo({ top: Math.max(0, scrollY + y - gap), behavior: calm ? "auto" : "smooth" });
}
// (A results screen's buttons all play again or carry on, in the page.)
document.addEventListener("click", e => {
  if (e.target instanceof Element && e.target.closest("#start, [data-result-action]")) setTimeout(focusGame, 80);
});

// ---------------------------------------------------------------------------
// Bit, the coach: the Ask Bit button in the corner changes its face and says a line.
// ---------------------------------------------------------------------------
let lastSaid = 0, faceTimer = 0, bubbleTimer = 0;
const launcher = () => { const b = document.querySelector(".bit-launcher"); return b && !b.hidden && !document.documentElement.classList.contains("bit-is-open") ? b : null; };
function face(mood, ms = 1600) {
  const b = launcher();
  const svg = b?.querySelector(".mascot");
  if (!svg) return;
  svg.outerHTML = mascotSVG({ mood, size: 34 });
  clearTimeout(faceTimer);
  if (mood !== "happy") faceTimer = setTimeout(() => face("happy"), ms);
}
// say(text, { mood, important, hold }): ordinary lines wait their turn, so Bit doesn't chatter.
// hold: false lets the next line come straight after this one (the hello shouldn't hold up the game).
function say(text, { mood = "cheer", important = false, hold = true } = {}) {
  const b = launcher();
  if (!b) return;
  const now = Date.now();
  if (!important && now - lastSaid < 2800) return;
  if (hold) lastSaid = now;
  face(mood);
  let bubble = document.querySelector(".coach-bubble");
  if (!bubble) {
    bubble = document.createElement("div");
    bubble.className = "coach-bubble";
    bubble.setAttribute("aria-hidden", "true"); // the toasts and the score already say what matters
    document.body.append(bubble);
  }
  bubble.textContent = text;
  bubble.classList.remove("is-on"); void bubble.offsetWidth; bubble.classList.add("is-on");
  clearTimeout(bubbleTimer);
  bubbleTimer = setTimeout(() => bubble.classList.remove("is-on"), 2400);
}

const LINES = {
  hello: best => best ? [`Your best here is ${fmtNum(best)}. Let's beat it!`, `Ready? Beat ${fmtNum(best)} for a new best!`] : [`First go at ${game.name}? You've got this!`, "Let's play! I'll be cheering."],
  first: ["Nice start!", "That's the way!", "Off you go!"],
  3: ["Three in a row!", "Hat-trick!"],
  5: ["Five in a row!", "You're warming up!"],
  10: ["You're on fire! Double XP!", "Ten in a row! Double XP!"],
  15: ["Fifteen! Unbelievable!", "Still on fire!"],
  20: ["Twenty! Unstoppable!", "Are you even human?"],
  25: ["Legendary streak!", "Twenty-five! Legend!"],
  miss: ["Shake it off!", "Unlucky. Go again!", "Everyone misses one. Keep going!"],
  fizzle: ["Ooh, so close! Build it up again.", "The fire's out. Light it again!"],
  best: ["New personal best!", "That's a record!"],
  stars: { 1: ["First star!"], 2: ["Two stars! One more to go."], 3: ["Three stars! Legendary."] },
  done: ["So close. One more go?", "Good game! Try again?"],
};

setTimeout(() => say(pickOne(LINES.hello(getBest(game.id))), { mood: "wave", hold: false }), 1500);

// ---------------------------------------------------------------------------
// Sparkles from a right answer, and banners across the screen.
// ---------------------------------------------------------------------------
const SPARK_COLOURS = ["#34d399", "#8b5cf6", "#fbbf24", "#38bdf8", "#f472b6"];
function sparkle(anchor, combo) {
  if (calm || !anchor?.getBoundingClientRect) return;
  const r = anchor.getBoundingClientRect();
  if (!r.width || r.bottom < 0 || r.top > innerHeight) return;
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  const n = combo >= Arcade.FEVER ? 16 : 9;
  for (let i = 0; i < n; i++) {
    const s = document.createElement("i");
    s.className = "spark";
    const angle = (i / n) * Math.PI * 2 + Math.random() * 0.5, dist = 34 + Math.random() * (combo >= Arcade.FEVER ? 60 : 34);
    s.style.cssText = `left:${x}px;top:${y}px;--dx:${Math.cos(angle) * dist}px;--dy:${Math.sin(angle) * dist}px;background:${combo >= Arcade.FEVER ? pickOne(["#fb923c", "#f97316", "#fbbf24", "#ef4444"]) : pickOne(SPARK_COLOURS)}`;
    document.body.append(s);
    setTimeout(() => s.remove(), 700);
  }
}

let bannerTimer = 0;
function banner(text, kind = "") {
  let el = document.querySelector(".arcade-banner");
  if (!el) {
    el = document.createElement("div");
    el.className = "arcade-banner";
    el.setAttribute("aria-hidden", "true");
    document.body.append(el);
  }
  el.className = `arcade-banner${kind ? ` arcade-banner--${kind}` : ""}`;
  el.textContent = text;
  void el.offsetWidth;
  el.classList.add("is-on");
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => el.classList.remove("is-on"), 1100);
}

// ---------------------------------------------------------------------------
// Reacting to the game
// ---------------------------------------------------------------------------
let firstHit = true;
const setFever = on => document.documentElement.classList.toggle("is-fever", on);

Arcade.on("hit", ({ combo, anchor }) => {
  sparkle(anchor, combo);
  if (combo === Arcade.FEVER) {
    setFever(true);
    banner("On fire!", "fever");
    say(pickOne(LINES[10]), { important: true });
  } else if (combo >= 15 && combo % 5 === 0) {
    banner(`${combo} in a row!`, "fever");
    say(pickOne(LINES[combo >= 25 ? 25 : combo >= 20 ? 20 : 15]), { important: true });
  } else if (combo === 5) {
    banner("Combo ×5");
    say(pickOne(LINES[5]));
  } else if (combo === 3) {
    say(pickOne(LINES[3]));
  } else if (firstHit) {
    say(pickOne(LINES.first));
  }
  firstHit = false;
});

Arcade.on("miss", ({ combo }) => {
  if (combo >= Arcade.FEVER) {
    setFever(false);
    say(pickOne(LINES.fizzle), { mood: "think", important: true });
  } else if (combo >= 3) {
    say(pickOne(LINES.miss), { mood: "think" });
  }
});

// Passing the old best in an endless game; a record at the end of a round.
Arcade.on("best", () => {
  banner("New best!", "best");
  say(pickOne(LINES.best), { important: true });
});
Arcade.on("stars", ({ bestStars, endless }) => { if (endless) say(pickOne(LINES.stars[bestStars] || LINES.stars[1]), { important: true }); });
Arcade.on("finish", result => {
  setFever(false);
  firstHit = true;
  if (result.record && !result.firstTime) { banner("New best!", "best"); say(pickOne(LINES.best), { important: true }); }
  else if (result.roundStars) say(pickOne(LINES.stars[result.roundStars]), { important: true });
  else say(pickOne(LINES.done), { mood: "think", important: true });
});
})();
