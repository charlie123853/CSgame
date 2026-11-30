// What keeps players coming back, on top of every game: stars for each game, a result card when a
// round ends, three daily quests, star badges, the class rank for a score, and a pulse on the score.
// It listens to Arcade events (common.js), so the games themselves don't need to know about it.
(() => {
"use strict";

const page = document.body.dataset.page;
const game = GAMES.find(g => g.id === page) || null;
const isStudent = document.body.dataset.role === "student";
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------------------------------------------------------------------------
// Stars
// ---------------------------------------------------------------------------
const totalStars = () => GAMES.reduce((n, g) => n + starsFor(g.id, getBest(g.id)), 0);

function checkStarBadges() {
  const n = totalStars();
  if (n >= 30) Arcade.unlock("star-30");
  if (n >= STAR_TOTAL) Arcade.unlock("star-60");
}

// The three star targets and your best. On a game's hero banner it's a track that fills towards each
// star; anywhere else, the targets as a row under the HUD, with the ones already earned lit up.
function drawGoals() {
  if (!game || !starTargets(game.id)) return;
  const hero = document.querySelector(".game-hero");
  let el = document.getElementById("star-goals");
  if (!el) {
    el = document.createElement("div");
    el.id = "star-goals";
    el.className = hero ? "star-track" : "star-goals";
    if (hero) hero.append(el);
    else {
      const anchor = document.querySelector(".main .hud") || document.querySelector(".page-head");
      if (!anchor) return;
      anchor.insertAdjacentElement("afterend", el);
    }
  }
  const targets = starTargets(game.id), best = getBest(game.id), earned = starsFor(game.id, best);
  if (hero) {
    const at = v => Math.min(100, Math.round((v / targets[2]) * 1000) / 10);
    el.innerHTML = `<div class="star-track__head"><span class="star-track__best">${best ? `Your best <b>${fmtNum(best)}</b>` : "Not played yet"}</span>${starRowHTML(earned, { size: 15 })}</div>
      <div class="star-track__bar" role="img" aria-label="${earned} of 3 stars. ${best ? `Best score ${fmtNum(best)}.` : "Not played yet."} Stars at ${targets.map(fmtNum).join(", ")}.">
        <div class="star-track__fill" style="width:${at(best)}%"></div>
        ${targets.map((t, i) => `<span class="star-track__mark${i < earned ? " is-on" : ""}${i === 2 ? " is-last" : ""}" style="left:${at(t)}%"><span class="star-track__pin">${icon("star", 10)}</span><span class="star-track__score">${fmtNum(t)}</span></span>`).join("")}
      </div>`;
    return;
  }
  el.innerHTML = `<span class="star-goals__label">Stars</span>${targets.map((t, i) => `
    <span class="star-goal${i < earned ? " is-on" : ""}" title="${i + 1} star${i ? "s" : ""}: score ${fmtNum(t)}">
      <span class="star-goal__stars" aria-hidden="true">${icon("star", 12).repeat(i + 1)}</span><span class="sr-only">${i + 1} star${i ? "s" : ""}:</span>
      <span class="star-goal__score">${fmtNum(t)}</span></span>`).join("")}
    <span class="star-goals__best">${best ? `Best ${fmtNum(best)}` : "Not played yet"}</span>`;
}

Arcade.on("stars", ({ gameId, prevStars, bestStars, endless }) => {
  const g = GAMES.find(x => x.id === gameId);
  // Round-based games show their stars at the end of the round; endless ones get a toast as they climb.
  if (endless) {
    toast(`${starRowHTML(bestStars, { size: 14 })} <b>${bestStars === 3 ? "Three stars" : `Star ${bestStars}`}</b> in ${escapeHtml(g?.name || "")}`, { icon: "star", kind: "reward" });
    Sfx.play("combo");
  }
  questEvent("star", bestStars - prevStars);
  checkStarBadges();
  drawGoals();
});

// ---------------------------------------------------------------------------
// The end of a round
// ---------------------------------------------------------------------------
Arcade.on("finish", result => {
  questPlayed(result.gameId);
  questEvent("rounds", 1);
  if (result.record && result.prevBest > 0) questEvent("record", 1);
  drawGoals();
  // Games with their own end screen (renderResults) show stars there. Otherwise, a result card.
  setTimeout(() => { if (!result.shown) showResultCard(result); }, 450);
});

Arcade.on("results", ({ el, result }) => {
  const extra = el.querySelector("[data-results-extra]");
  if (extra) classRank(result).then(html => { if (html) extra.innerHTML = html; });
});

function showResultCard(result) {
  result.shown = true;
  const g = GAMES.find(x => x.id === result.gameId);
  document.querySelector(".result-card")?.remove();
  const card = document.createElement("div");
  card.className = "result-card";
  card.setAttribute("role", "status");
  card.innerHTML = `<button type="button" class="icon-btn result-card__close" aria-label="Close">${icon("x", 16)}</button>
    <div class="result-card__head"><span class="icon-tile icon-tile--sm" data-topic="${g?.topic || ""}" aria-hidden="true">${icon(g?.svg || "star", 16)}</span>
      <span class="result-card__game">${escapeHtml(g?.name || "Round over")}</span></div>
    <div class="result-card__stars">${starRowHTML(result.roundStars, { size: 26, animate: true })}</div>
    <div class="result-card__score"><span>Score</span><b>${fmtNum(result.score)}</b>${result.record ? `<span class="badge badge--success">New best</span>` : ""}</div>
    <p class="result-card__goal">${escapeHtml(nextGoalText(result))}</p>
    <p class="result-card__rank" data-rank></p>`;
  document.body.append(card);
  for (let i = 0; i < result.roundStars; i++) setTimeout(() => Sfx.play(i === 2 ? "combo" : "click"), 260 + i * 220);
  const close = () => { card.classList.add("is-leaving"); setTimeout(() => card.remove(), 250); };
  card.querySelector(".result-card__close").onclick = close;
  let timer = setTimeout(close, 9000);
  card.addEventListener("mouseenter", () => clearTimeout(timer));
  card.addEventListener("mouseleave", () => { timer = setTimeout(close, 4000); });
  classRank(result).then(html => { if (html && card.isConnected) card.querySelector("[data-rank]").innerHTML = html; });
}

// "#2 of 14 in 10X/Cs1": where this best score sits among classmates (signed-in students in a class).
async function classRank({ gameId, best }) {
  if (!isStudent) return "";
  try {
    const res = await fetch(`/api/class-scores?game=${encodeURIComponent(gameId)}`, { credentials: "same-origin" });
    if (!res.ok) return "";
    const data = await res.json();
    if (!data.class) return "";
    const players = data.players.map(p => (p.me ? { ...p, best: Math.max(p.best, best) } : p)).filter(p => p.best > 0).sort((a, b) => b.best - a.best);
    const at = players.findIndex(p => p.me);
    if (at === -1) return "";
    const cls = escapeHtml(data.class.name);
    const href = `/leaderboard?class=${encodeURIComponent(data.class.id)}&game=${encodeURIComponent(gameId)}`;
    const leader = players[0];
    const text = at === 0
      ? (players.length > 1 ? `You're top of <b>${cls}</b>, ${fmtNum(players[0].best - players[1].best)} ahead of ${escapeHtml(players[1].name)}.` : `You're the first in <b>${cls}</b> to set a score.`)
      : `<b>#${at + 1} of ${players.length}</b> in ${cls}. ${escapeHtml(leader.name)} leads with ${fmtNum(leader.best)}.`;
    return `${icon("users", 14)} <span>${text}</span> <a href="${href}">Class board</a>`;
  } catch { return ""; }
}

// ---------------------------------------------------------------------------
// Daily quests: three a day, the same for everyone, so classmates can race each other.
// ---------------------------------------------------------------------------
const QUESTS = [
  { id: "variety", text: "Play 3 different games", goal: 3, href: "/#games" },
  { id: "xp", text: "Earn 300 XP", goal: 300, href: "/#games" },
  { id: "combo", text: "Get 8 right in a row", goal: 8, href: "/quiz" },
  { id: "star", text: "Earn a new star in any game", goal: 1, href: "/#games" },
  { id: "record", text: "Beat one of your best scores", goal: 1, href: "/#games" },
  { id: "paper1", text: "Play a Paper 1 game", goal: 1, href: "/#games" },
  { id: "paper2", text: "Play a Paper 2 game", goal: 1, href: "/#games" },
  { id: "python", text: "Pass a Python exercise", goal: 1, href: "/learn" },
  { id: "rounds", text: "Finish 4 rounds of any games", goal: 4, href: "/#games" },
  { id: "daily", text: "Complete today's challenge", goal: 1, href: "/" },
  { id: "exam", text: "Earn 10 marks in Exam practice", goal: 10, href: "/exam" },
  { id: "cards", text: "Review 10 flashcards", goal: 10, href: "/flashcards" },
];
const QUEST_XP = 50, BONUS_XP = 100;

function questsFor(date) {
  // A small seeded shuffle, so every player gets the same three today.
  let h = 2166136261;
  for (const c of date) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const pool = QUESTS.slice();
  const out = [];
  while (out.length < 3) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
    const q = pool.splice(h % pool.length, 1)[0];
    if (q.id === "paper1" && out.some(x => x.id === "paper2") || q.id === "paper2" && out.some(x => x.id === "paper1")) continue;
    out.push(q);
  }
  return out;
}

function questState() {
  const p = Profile.get();
  const today = todayKey();
  if (!p.quests || p.quests.date !== today) p.quests = { date: today, progress: {}, done: [], played: [], bonus: false };
  return p.quests;
}

let awarding = false;
function questEvent(kind, amount = 1, { max = false } = {}) {
  if (awarding) return;
  const today = questsFor(todayKey());
  const q = today.find(x => x.id === kind);
  if (!q) return;
  const st = questState();
  if (st.done.includes(q.id)) return;
  st.progress[q.id] = max ? Math.max(st.progress[q.id] || 0, amount) : (st.progress[q.id] || 0) + amount;
  if (st.progress[q.id] >= q.goal) completeQuest(q, st, today);
  else Profile.save();
  drawQuests();
}

function questPlayed(gameId) {
  const st = questState();
  if (!st.played.includes(gameId)) st.played.push(gameId);
  questEvent("variety", st.played.length, { max: true });
  const g = GAMES.find(x => x.id === gameId);
  if (g?.topic === "p1") questEvent("paper1", 1);
  if (g?.topic === "p2") questEvent("paper2", 1);
}

function completeQuest(q, st, today) {
  st.done.push(q.id);
  st.progress[q.id] = q.goal;
  awarding = true;
  try {
    Arcade.xp(QUEST_XP);
    Sfx.play("badge");
    toast(`Quest complete: <b>${escapeHtml(q.text)}</b> +${QUEST_XP} XP`, { icon: "target", kind: "reward", ms: 4500 });
    if (today.every(x => st.done.includes(x.id)) && !st.bonus) {
      st.bonus = true;
      Arcade.xp(BONUS_XP);
      Arcade.unlock("quest-master");
      setTimeout(() => {
        toast(`All three quests done: <b>+${BONUS_XP} XP bonus</b>`, { icon: "award", kind: "reward", ms: 5000 });
        if (!reduceMotion) confetti();
      }, 900);
    }
  } finally { awarding = false; }
  Profile.save();
}

function drawQuests() {
  const lists = document.querySelectorAll("[data-quests]");
  if (!lists.length) return;
  const today = questsFor(todayKey());
  const st = questState();
  const doneCount = today.filter(q => st.done.includes(q.id)).length;
  const html = `<ol class="quests">${today.map(q => {
    const done = st.done.includes(q.id);
    const n = Math.min(q.goal, st.progress[q.id] || 0);
    return `<li class="quest${done ? " is-done" : ""}">
      <span class="quest__mark" aria-hidden="true">${icon(done ? "check" : "target", 16)}</span>
      <span class="quest__main"><a class="quest__text" href="${q.href}">${escapeHtml(q.text)}</a>
        <span class="quest__bar" aria-hidden="true"><span style="width:${(n / q.goal) * 100}%"></span></span></span>
      <span class="quest__count">${done ? "Done" : `${fmtNum(n)} / ${fmtNum(q.goal)}`}</span>
      <span class="quest__xp">+${QUEST_XP} XP</span>
    </li>`;
  }).join("")}</ol>
  <p class="quests__bonus${st.bonus ? " is-done" : ""}">${icon(st.bonus ? "award" : "star", 14)} ${st.bonus
    ? `All three done today: +${BONUS_XP} XP bonus earned. New quests tomorrow.`
    : `${doneCount} of 3 done. Finish all three for a +${BONUS_XP} XP bonus.`}</p>`;
  lists.forEach(el => { el.innerHTML = html; });
}

Arcade.on("xp", ({ amount }) => { if (amount > 0) questEvent("xp", amount); });
Arcade.on("hit", ({ combo }) => questEvent("combo", combo, { max: true }));
Arcade.on("daily", () => questEvent("daily", 1));
Arcade.on("python", () => questEvent("python", 1));
Arcade.on("exam", ({ marks }) => questEvent("exam", marks));
Arcade.on("cards", ({ count }) => questEvent("cards", count));
Arcade.on("played", ({ gameId }) => questPlayed(gameId));

// ---------------------------------------------------------------------------
// A pulse on the score when it goes up.
// ---------------------------------------------------------------------------
function watchScore() {
  const el = document.querySelector(".main .hud .hud__stat--accent b");
  if (!el || reduceMotion) return;
  const read = () => Number(String(el.textContent).replace(/[^\d.-]/g, "")) || 0;
  let before = read(), last = 0;
  new MutationObserver(() => {
    const now = read();
    // Once per change: a score that counts up changes its text on every frame.
    if (now > before && performance.now() - last > 450) {
      last = performance.now();
      const stat = el.closest(".hud__stat");
      stat.classList.remove("is-bumped"); void stat.offsetWidth; stat.classList.add("is-bumped");
    }
    before = now;
  }).observe(el, { childList: true, characterData: true, subtree: true });
}

// ---------------------------------------------------------------------------
// Start-up
// ---------------------------------------------------------------------------
drawGoals();
drawQuests();
watchScore();
checkStarBadges();
document.querySelectorAll("[data-stat='stars']").forEach(el => { el.innerHTML = `${totalStars()} <small>of ${STAR_TOTAL}</small>`; });

window.Engage = { questsFor, totalStars, QUESTS };
})();
