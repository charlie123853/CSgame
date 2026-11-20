// Goals that bring students back, on every page:
//  - "This week" ([data-week], home page): XP this week towards the weekly goal (Weekly in common.js),
//    the days played, where they are in their class's weekly league, and a countdown to their exam.
//  - "Get started" ([data-start], home page): five first steps for someone new, with a bonus at the end.
//  - Challenge a friend: a link from a game's results ("beat my 1,840"), and on the game's page, the
//    challenge it brings ("Sam challenges you to beat 1,840") and a celebration when it's beaten.
(() => {
"use strict";
const isStudent = document.body.dataset.role === "student";
const isTeacher = document.body.dataset.role === "teacher";
const page = document.body.dataset.page;
const DAY = 864e5;
// Whole days from today to a "YYYY-MM-DD" date, counted between UTC midnights so that a clock change
// on the way (a 23- or 25-hour day) doesn't put the countdown a day out.
const dayNumber = key => Date.parse(`${key}T00:00:00Z`) / DAY;
const daysUntil = date => dayNumber(date) - dayNumber(todayKey());
const firstName = () => {
  const name = String(Profile.get().name || "").trim();
  return /^Player \d+$/.test(name) ? "" : name.split(/\s+/)[0].replace(/[^\p{L}\p{N}'-]/gu, "").slice(0, 20);
};

// --- Choosing a weekly goal and an exam date -------------------------------------------------------
async function editGoals() {
  const p = Profile.get();
  const goal = Weekly.goal(p);
  const body = `<fieldset class="goal-pick"><legend class="field__label">Weekly XP goal</legend>${Weekly.GOALS.map(([xp, name, hint]) => `
      <label class="goal-pick__option"><input type="radio" name="goal" value="${xp}"${xp === goal ? " checked" : ""}>
        <span class="goal-pick__name">${name}</span><span class="goal-pick__xp">${fmtNum(xp)} XP</span><span class="goal-pick__hint">${hint}</span></label>`).join("")}</fieldset>
    <label class="field mt-2"><span class="field__label">Your first Computer Science exam</span>
      <input class="input" type="date" name="exam" value="${escapeHtml(p.examDate || "")}" min="${todayKey()}">
      <span class="field__hint">Ask your teacher if you're not sure. OCR's GCSE exams are usually in May and June. Leave it empty to hide the countdown.</span></label>`;
  const saved = await openModal({
    title: "Your goals", sub: "Hit your weekly goal for a bonus 100 XP. A new week starts every Monday.", body,
    actions: [{ label: "Cancel", value: false }, { label: "Save", primary: true, onClick: form => {
      const xp = Number(form.goal.value);
      const exam = form.exam.value;
      if (exam && daysUntil(exam) < 0) throw new Error("That date has passed. Pick a date from today on, or leave it empty.");
      const q = Profile.get();
      q.goal = Weekly.GOALS.some(([x]) => x === xp) ? xp : Weekly.DEFAULT;
      q.examDate = exam || "";
      q.stats = { ...q.stats, "goal-set": 1 };
      // A goal lowered below this week's XP counts as met, without a second bonus.
      const w = Weekly.get(q);
      if (w.xp >= q.goal && !w.done) { w.done = true; q.week = w; }
      Profile.save();
      return true;
    } }],
  });
  if (saved) { drawWeek(); drawStart(); toast("Goals saved", { icon: "check-circle" }); }
}
document.addEventListener("click", e => {
  if (e.target instanceof Element && e.target.closest("[data-edit-goals]")) { e.preventDefault(); editGoals(); }
});

// --- This week -------------------------------------------------------------------------------------
function ring(pct, size) {
  const r = 18, c = 2 * Math.PI * r, off = c * (1 - Math.min(100, pct) / 100);
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 44 44" aria-hidden="true"><circle class="ring__track" cx="22" cy="22" r="${r}" />
    <circle class="ring__fill" cx="22" cy="22" r="${r}" stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${off.toFixed(2)}" transform="rotate(-90 22 22)" /></svg>`;
}
// The class's weekly league, fetched once per page; the student's own XP is kept up to date here.
let league = null;
async function classPlace(box) {
  const el = box.querySelector("[data-week-class]");
  if (!el || !isStudent) return;
  try {
    league ??= fetch("/api/class-week", { credentials: "same-origin" }).then(r => (r.ok ? r.json() : null)).catch(() => null);
    const data = await league;
    if (!data || !data.class || !el.isConnected) return;
    const mine = Math.max(Weekly.get().xp, data.players.find(x => x.me)?.xp || 0);
    const others = data.players.filter(x => !x.me).map(x => x.xp);
    // Places as a league table gives them: level players share a place ("joint 2nd").
    const above = others.filter(xp => xp > mine), level = others.some(xp => xp === mine);
    const place = above.length + 1, named = `<b>${level ? "Joint " : ""}${ordinal(place)}</b>`;
    const behind = Math.max(0, ...others.filter(xp => xp < mine));
    const href = `/leaderboard?class=${encodeURIComponent(data.class.id)}`;
    const cls = escapeHtml(data.class.name);
    const text = !mine ? `Earn XP to join <b>${cls}</b>'s league this week`
      : place > 1 ? `${named} of ${others.length + 1} in ${cls} this week. ${fmtNum(Math.min(...above) - mine + 1)} XP to go up a place`
      : level ? `${named} in ${cls} this week. 1 XP puts you in the lead`
      : behind ? `${named} in ${cls} this week, ${fmtNum(mine - behind)} XP ahead` : `${named} in ${cls} this week`;
    el.innerHTML = `${icon("trophy", 15)}<span>${text}</span><a href="${href}">League</a>`;
    el.hidden = false;
  } catch {}
}
const ordinal = n => { const s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };

function drawWeek() {
  document.querySelectorAll("[data-week]").forEach(box => {
    const p = Profile.get();
    if (!isStudent && !p.xp) { box.hidden = true; return; }
    const w = Weekly.get(p), goal = Weekly.goal(p);
    // Reached is today's XP against today's goal: a goal raised after the bonus is a new target, and
    // the bonus (w.done) isn't promised twice in one week.
    const reached = w.xp >= goal;
    const pct = Math.round(Math.min(1, w.xp / goal) * 100);
    // Monday to Sunday of this week, with the days they earned XP.
    const today = new Date(`${todayKey()}T12:00:00`);
    const monday = new Date(today.getTime() - ((today.getDay() + 6) % 7) * DAY);
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday.getTime() + i * DAY), key = todayKey(d);
      const state = (w.days || []).includes(key) ? "is-on" : key === todayKey() ? "is-today" : key > todayKey() ? "is-later" : "";
      return `<li class="week-day ${state}" title="${d.toLocaleDateString("en-GB", { weekday: "long" })}"><span>${"MTWTFSS"[i]}</span></li>`;
    }).join("");
    const left = 7 - ((today.getDay() + 6) % 7);
    const exam = p.examDate && daysUntil(p.examDate) >= 0 ? daysUntil(p.examDate) : null;
    box.innerHTML = `<div class="week-goal${reached ? " is-done" : ""}">
        <div class="week-goal__ring">${ring(pct, 76)}<span class="week-goal__xp"><b>${fmtNum(w.xp)}</b><small>of ${fmtNum(goal)}</small></span></div>
        <div class="week-goal__text">
          <h2 class="week-goal__title">${reached ? `${icon("check-circle", 18)} Weekly goal reached` : "This week"}</h2>
          <p class="week-goal__sub">${reached ? `Brilliant. Every XP from here climbs the league.` : `${fmtNum(goal - w.xp)} XP to your weekly goal${w.done ? "" : ` and a <b>+${Weekly.BONUS} XP</b> bonus`}. ${left === 1 ? "Last day!" : `${left} days left.`}`}</p>
          <ol class="week-days" aria-label="Days you earned XP this week">${days}</ol>
        </div>
      </div>
      <div class="week-side">
        <p class="week-side__row week-side__class" data-week-class hidden></p>
        <p class="week-side__row">${icon("calendar", 15)}<span>${exam === null ? "When's your exam? Add the date for a countdown." : exam === 0 ? "<b>Your exam is today.</b> Good luck!" : `<b>${fmtNum(exam)} ${exam === 1 ? "day" : "days"}</b> until your exam`}</span>
          <button type="button" class="link-btn" data-edit-goals>${p.examDate || p.goal ? "Change goals" : "Set goals"}</button></p>
      </div>`;
    box.hidden = false;
    classPlace(box);
  });
}

// --- Get started -----------------------------------------------------------------------------------
const START_BONUS = 100;
let finishedNow = false;   // the last step was done on this page: the card stays to say so
function steps() {
  const p = Profile.get(), lessons = Account.readLessons();
  const first = pageData()?.lessons?.[0];
  return [
    { done: Object.values(p.games || {}).some(g => g.plays), text: "Play your first game", href: dailyChallenge().game.href, svg: "gamepad" },
    { done: (window.Engage?.totalStars?.() || 0) > 0, text: "Win a star", href: "/#games", svg: "star" },
    { done: Object.keys(p.exam || {}).length > 0, text: "Answer an exam question", href: "/exam", svg: "clipboard" },
    { done: Object.values(lessons).some(l => Object.values(l || {}).some(t => t && t.passed)), text: "Pass a Python task", href: first ? `/learn/${first.slug}` : "/learn", svg: "terminal" },
    { done: Boolean(p.stats?.["goal-set"]), text: "Set your weekly goal", action: "goals", svg: "target" },
  ];
}
function drawStart() {
  document.querySelectorAll("[data-start]").forEach(box => {
    const p = Profile.get();
    const list = steps();
    const done = list.filter(s => s.done).length;
    if ((p.stats?.["started-bonus"] && !finishedNow) || p.stats?.["start-hidden"]) { box.hidden = true; return; }
    if (done === list.length && !p.stats?.["started-bonus"]) {
      finishedNow = true;
      // Every step done: the bonus, once, and the card says so until the next page.
      p.stats = { ...p.stats, "started-bonus": 1 };
      Profile.save();
      Arcade.xp(START_BONUS);
      toast(`You're all set: <b>+${START_BONUS} XP</b>`, { icon: "award", kind: "reward", ms: 5000 });
      confetti();
    }
    box.innerHTML = `<div class="start-card__head"><div><div class="card__eyebrow">${icon("compass", 14)} Get started</div>
        <h2 class="start-card__title">${done === list.length ? "You're all set" : "Five first steps"}</h2>
        <p class="start-card__sub">${done === list.length ? "That's everything. Keep your streak going and fill your topic rings." : `Do all five for a <b>+${START_BONUS} XP</b> bonus.`}</p></div>
        <div class="start-card__count"><b>${done}</b> of ${list.length}</div>
        <button type="button" class="icon-btn start-card__hide" data-start-hide aria-label="Hide these steps" title="Hide">${icon("x", 16)}</button></div>
      <div class="progress progress--sm"><div style="width:${(done / list.length) * 100}%"></div></div>
      <ol class="start-steps">${list.map((s, i) => {
        const inner = `<span class="start-step__mark" aria-hidden="true">${s.done ? icon("check", 15) : i + 1}</span><span class="start-step__icon" aria-hidden="true">${icon(s.svg, 16)}</span><span class="start-step__text">${s.text}</span>${s.done ? `<span class="sr-only">(done)</span>` : icon("arrow", 15)}`;
        return `<li class="start-step${s.done ? " is-done" : ""}">${s.action ? `<button type="button" class="start-step__go" data-edit-goals>${inner}</button>` : `<a class="start-step__go" href="${s.href}">${inner}</a>`}</li>`;
      }).join("")}</ol>`;
    box.hidden = false;
  });
}
document.addEventListener("click", e => {
  if (!(e.target instanceof Element) || !e.target.closest("[data-start-hide]")) return;
  const p = Profile.get();
  p.stats = { ...p.stats, "start-hidden": 1 };
  Profile.save();
  document.querySelectorAll("[data-start]").forEach(b => { b.hidden = true; });
});

// --- Challenge a friend -----------------------------------------------------------------------------
const game = GAMES.find(g => g.id === page) || null;
const KEY = "csgame-challenge";
// An incoming challenge, from the link (?beat=1840&by=Sam), kept for the rest of the visit to the game.
function incoming() {
  if (!game) return null;
  const q = new URLSearchParams(location.search);
  if (q.has("beat")) {
    const beat = Math.round(Number(q.get("beat")));
    const by = String(q.get("by") || "").replace(/[^\p{L}\p{N}' -]/gu, "").trim().slice(0, 20);
    if (beat > 0 && beat < 1e7) {
      try { sessionStorage.setItem(KEY, JSON.stringify({ game: game.id, beat, by })); } catch {}
      // Keep the address tidy, so a reload or a shared link from here doesn't carry the old challenge.
      history.replaceState(history.state, "", location.pathname + location.hash);
    }
  }
  try {
    const c = JSON.parse(sessionStorage.getItem(KEY) || "null");
    return c && c.game === game.id ? c : null;
  } catch { return null; }
}
const challenge = incoming();
const who = c => (c.by ? escapeHtml(c.by) : "A friend");

function showChallenge() {
  if (!challenge) return;
  const hero = document.querySelector(".game-hero");
  if (!hero || hero.querySelector(".challenge-pill")) return;
  hero.insertAdjacentHTML("beforeend", `<div class="challenge-pill${challenge.won ? " is-won" : ""}" role="status">${icon(challenge.won ? "trophy" : "flame", 16)}<span>${challenge.won
    ? `You beat ${who(challenge)}'s <b>${fmtNum(challenge.beat)}</b>`
    : `${who(challenge)} challenges you: beat <b>${fmtNum(challenge.beat)}</b>`}</span></div>`);
}
Arcade.on("finish", result => {
  if (!challenge || challenge.won || result.gameId !== challenge.game || result.score <= challenge.beat) return;
  challenge.won = true;
  try { sessionStorage.setItem(KEY, JSON.stringify(challenge)); } catch {}
  document.querySelector(".challenge-pill")?.remove();
  showChallenge();
  setTimeout(() => {
    toast(`Challenge won: you beat ${who(challenge)}'s <b>${fmtNum(challenge.beat)}</b>`, { icon: "trophy", kind: "reward", ms: 5000 });
    confetti();
  }, 600);
});

async function shareChallenge(gameId, score) {
  const g = GAMES.find(x => x.id === gameId);
  if (!g || !(score > 0)) return;
  const by = firstName();
  const url = `${location.origin}${g.href}?beat=${Math.round(score)}${by ? `&by=${encodeURIComponent(by)}` : ""}`;
  const text = `I scored ${fmtNum(score)} in ${g.name} on CSGame. Can you beat it?`;
  try {
    if (navigator.share && matchMedia("(pointer: coarse)").matches) { await navigator.share({ title: `Beat my ${g.name} score`, text, url }); return; }
  } catch (e) { if (e && e.name === "AbortError") return; }
  try {
    await navigator.clipboard.writeText(`${text} ${url}`);
    toast("Challenge link copied. Send it to a friend!", { icon: "link" });
  } catch {
    openModal({ title: "Challenge a friend", sub: "Copy this link and send it to a friend.", body: `<input class="input" readonly value="${escapeHtml(url)}" data-challenge-link>`,
      onOpen: form => { const input = form.querySelector("[data-challenge-link]"); input.addEventListener("focus", () => input.select()); } });
  }
}
// A "Challenge a friend" button on every game's results.
Arcade.on("results", ({ el, result }) => {
  const actions = el.querySelector(".results__actions");
  if (!actions || !(result.score > 0) || actions.querySelector("[data-challenge]")) return;
  const b = document.createElement("button");
  b.type = "button";
  b.className = "btn btn--secondary";
  b.dataset.challenge = "";
  b.innerHTML = `${icon("share", 16)} ${challenge?.won ? "Challenge them back" : "Challenge a friend"}`;
  b.onclick = () => shareChallenge(result.gameId, result.score);
  actions.append(b);
});
// Games whose round ends without a results panel show a small result card instead (engage.js).
new MutationObserver(() => {
  const card = document.querySelector(".result-card:not([data-challenge-ready])");
  if (!card || !Arcade.last || !(Arcade.last.score > 0)) return;
  card.dataset.challengeReady = "";
  const b = document.createElement("button");
  b.type = "button";
  b.className = "link-btn result-card__challenge";
  b.innerHTML = `${icon("share", 14)} Challenge a friend`;
  const { gameId, score } = Arcade.last;
  b.onclick = () => shareChallenge(gameId, score);
  card.append(b);
}).observe(document.body, { childList: true });

// --- Start-up ------------------------------------------------------------------------------------------
if (!isTeacher) {
  drawWeek();
  drawStart();
  // Redraw as XP, stars and quests change on this page.
  for (const type of ["xp", "goal", "stars", "python", "exam", "played"]) Arcade.on(type, () => { drawWeek(); drawStart(); });
}
showChallenge();
window.Goals = { editGoals, shareChallenge };
})();
