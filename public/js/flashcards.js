// Flashcards (/flashcards): the key terms in glossary.js, reviewed with spaced repetition
// (flashcards-core.js). A session is the cards due today, then up to 10 new ones, 20 cards at most;
// a card you don't know comes round once more at the end. Progress is saved in the profile, so it
// follows a signed-in student to any device, and the home page and reminder emails count what's due.
(() => {
"use strict";
const $ = id => document.getElementById(id);
const F = window.FlashcardsCore;
const { sections } = pageData();
const CARDS = F.allCards(GLOSSARY);
const SESSION = 20, NEW_PER_SESSION = 10, EARLY = 10;
const XP_KNEW = 3, XP_TRIED = 1;
const MILESTONES = [[25, "cards-25"], [CARDS.length, "cards-all"]];

let topic = pageData().topic || "";
let s = null;

const saved = () => Profile.get().cards || {};
const inTopic = () => CARDS.filter(c => !topic || c.spec === topic);
const show = (id, on) => $(id).classList.toggle("hidden", !on);
const plural = (n, one, many = `${one}s`) => `${fmtNum(n)} ${n === 1 ? one : many}`;

function counts(list = inTopic()) {
  const cards = saved(), today = todayKey();
  return {
    due: list.filter(c => F.isDue(cards[c.id], today)).length,
    fresh: list.filter(c => !cards[c.id]).length,
    learned: list.filter(c => F.isLearned(cards[c.id])).length,
    total: list.length,
    boxes: [1, 2, 3, 4, 5].map(b => list.filter(c => cards[c.id]?.[0] === b).length),
  };
}

// The cards for a session: those due (most overdue first), then new ones in spec order. With
// nothing due or new, the ones due soonest, for anyone who wants to keep going.
function deal() {
  const cards = saved(), today = todayKey(), list = inTopic();
  const due = list.filter(c => F.isDue(cards[c.id], today))
    .sort((a, b) => cards[a.id][1].localeCompare(cards[b.id][1]) || cards[a.id][0] - cards[b.id][0]).slice(0, SESSION);
  const fresh = list.filter(c => !cards[c.id]).slice(0, Math.min(NEW_PER_SESSION, SESSION - due.length));
  if (due.length || fresh.length) return { cards: [...due, ...fresh], early: false };
  const soonest = list.filter(c => cards[c.id]).sort((a, b) => cards[a.id][1].localeCompare(cards[b.id][1])).slice(0, EARLY);
  return { cards: soonest, early: true };
}

// --- The overview ----------------------------------------------------------------------------------
function drawHome() {
  const n = counts();
  $("fc-due").textContent = fmtNum(n.due);
  $("fc-new").textContent = fmtNum(n.fresh);
  $("fc-learned").textContent = `${fmtNum(n.learned)} of ${fmtNum(n.total)}`;
  const studied = n.boxes.reduce((t, x) => t + x, 0);
  $("fc-boxes").innerHTML = studied ? n.boxes.map((x, i) => `<span class="fc-box" data-box="${i + 1}" style="flex-grow:${x}" title="Box ${i + 1}: ${x}"></span>`).join("")
    + (n.fresh ? `<span class="fc-box fc-box--new" style="flex-grow:${n.fresh}"></span>` : "") : "";
  $("fc-boxes").hidden = !studied;
  const { cards, early } = deal();
  const fresh = cards.filter(c => !saved()[c.id]).length, due = cards.length - fresh;
  $("fc-note").textContent = !cards.length ? "No cards here yet."
    : early ? "Nothing's due today: you're up to date. You can still go over the cards due soonest."
    : due && fresh ? `${plural(due, "card")} to review and ${plural(fresh, "new card")}.`
    : due ? `${plural(due, "card")} to review.` : studied ? `${plural(fresh, "new card")} to learn.` : `Start with ${plural(fresh, "card")}. A few minutes a day is all it takes.`;
  $("fc-start").querySelector("span").textContent = early ? "Practise anyway" : `Start ${plural(cards.length, "card")}`;
  $("fc-start").disabled = !cards.length;
  drawTopics();
}

function drawTopics() {
  const cards = saved(), today = todayKey();
  $("fc-topics").innerHTML = Object.entries(sections).map(([code, name]) => {
    const list = CARDS.filter(c => c.spec === code);
    const learned = list.filter(c => F.isLearned(cards[c.id])).length;
    const due = list.filter(c => F.isDue(cards[c.id], today)).length;
    const pct = Math.round((learned / list.length) * 100);
    return `<li><button type="button" class="fc-topic-row${code === topic ? " is-on" : ""}" data-topic="${code}" aria-pressed="${code === topic}">
      <span class="spec-tag">${code}</span><span class="fc-topic-row__name">${escapeHtml(name)}</span>
      <span class="fc-topic-row__meta">${due ? `<b>${due} due</b> · ` : ""}${learned} of ${list.length} learned</span>
      <span class="progress progress--sm fc-topic-row__bar"><span style="width:${pct}%"></span></span></button></li>`;
  }).join("");
}

function setTopic(code) {
  topic = code;
  $("fc-topic").value = code;
  const url = new URL(location.href);
  if (code) url.searchParams.set("topic", code); else url.searchParams.delete("topic");
  history.replaceState(null, "", url);
  drawHome();
}

// --- A session -------------------------------------------------------------------------------------
function start() {
  const { cards } = deal();
  if (!cards.length) return;
  s = { queue: cards.slice(), at: 0, flipped: false, knew: 0, missed: 0, first: new Set(), again: new Set(), xp: 0 };
  show("fc-home", false); show("fc-done", false); show("fc-study", true);
  draw();
  // On a phone the session can start below the top of the screen: bring it into view.
  const top = $("fc-study").getBoundingClientRect().top;
  if (top < 60 || top > innerHeight * 0.35) $("fc-study").scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}

function draw() {
  const c = s.queue[s.at];
  $("fc-spec").textContent = `${c.spec} ${sections[c.spec] || ""}`;
  $("fc-term").textContent = c.term;
  $("fc-term-back").textContent = c.term;
  $("fc-def").textContent = c.def;
  s.flipped = false;
  $("fc-card").classList.remove("is-flipped", "is-in");
  void $("fc-card").offsetWidth;
  $("fc-card").classList.add("is-in");
  $("fc-card").setAttribute("aria-label", `${c.term}. Flip to see what it means.`);
  $("fc-answer").hidden = true;
  $("fc-flip").hidden = false;
  $("fc-said").textContent = "";
  const done = Math.min(s.at, s.queue.length);
  $("fc-progress").style.width = `${(done / s.queue.length) * 100}%`;
  $("fc-left").textContent = `${fmtNum(s.queue.length - s.at)} left`;
  $("fc-card").focus({ preventScroll: true });
}

function flip() {
  if (!s) return;
  const c = s.queue[s.at];
  s.flipped = !s.flipped;
  $("fc-card").classList.toggle("is-flipped", s.flipped);
  Sfx.play("click");
  if (s.flipped) {
    $("fc-card").setAttribute("aria-label", `${c.term}: ${c.def}`);
    $("fc-said").textContent = `${c.term}: ${c.def}. Did you know it?`;
    $("fc-answer").hidden = false;
    $("fc-flip").hidden = true;
  } else {
    $("fc-card").setAttribute("aria-label", `${c.term}. Flip to see what it means.`);
  }
}

function answer(knew) {
  if (!s || $("fc-answer").hidden) return;
  const c = s.queue[s.at];
  // The first answer in a session decides when the card comes back; going over a missed card again
  // at the end is practice.
  if (!s.first.has(c.id)) {
    s.first.add(c.id);
    const p = Profile.get();
    const before = counts(CARDS).learned;
    p.cards = { ...(p.cards || {}), [c.id]: F.review(p.cards?.[c.id], knew, todayKey()) };
    if (knew) s.knew++; else s.missed++;
    const xp = knew ? XP_KNEW : XP_TRIED;
    s.xp += xp;
    Arcade.xp(xp, $(knew ? "fc-yes" : "fc-no"));
    Arcade._emit("cards", { count: 1 });
    const after = counts(CARDS).learned;
    for (const [n, badge] of MILESTONES) if (before < n && after >= n) Arcade.unlock(badge);
  }
  if (!knew && !s.again.has(c.id)) { s.again.add(c.id); s.queue.push(c); }
  Sfx.play(knew ? "correct" : "click");
  s.at++;
  if (s.at >= s.queue.length) finish();
  else draw();
}

function finish() {
  const reviewed = s.knew + s.missed;
  $("fc-summary").innerHTML = `You went through <b>${plural(reviewed, "card")}</b>: you knew <b>${s.knew}</b>${s.missed ? `, and <b>${s.missed}</b> will come back tomorrow` : ""}. <b>+${fmtNum(s.xp)} XP</b>.`;
  const next = deal();
  $("fc-again").hidden = !next.cards.length || next.early;
  s = null;
  show("fc-study", false); show("fc-done", true); show("fc-home", true);
  drawHome();
  $("fc-done").focus({ preventScroll: true });
  $("fc-done").scrollIntoView({ block: "nearest" });
}

async function stop() {
  if (s && s.first.size && !(await confirmDialog("Stop here?", "The cards you've answered are saved.", "Stop"))) return;
  s = null;
  show("fc-study", false); show("fc-home", true);
  drawHome();
  $("fc-start").focus({ preventScroll: true });
}

// --- Wiring --------------------------------------------------------------------------------------
$("fc-start").onclick = start;
$("fc-again").onclick = () => { show("fc-done", false); start(); };
$("fc-stop").onclick = stop;
$("fc-card").onclick = flip;
$("fc-flip").onclick = flip;
$("fc-yes").onclick = () => answer(true);
$("fc-no").onclick = () => answer(false);
$("fc-topic").onchange = e => setTopic(e.target.value);
$("fc-topics").addEventListener("click", e => {
  const row = e.target instanceof Element ? e.target.closest("[data-topic]") : null;
  if (!row) return;
  setTopic(row.dataset.topic === topic ? "" : row.dataset.topic);
  $("fc-home").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
});
document.addEventListener("keydown", e => {
  if (!s || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || document.querySelector(".modal")) return;
  if (e.key === " " || e.key === "Enter") {
    // Space and Enter flip the card. On a button (the card is one), the button's own click does it.
    if (e.target instanceof HTMLButtonElement || e.target instanceof HTMLAnchorElement) return;
    e.preventDefault();
    flip();
  } else if (e.key === "1" || e.key === "ArrowLeft") { e.preventDefault(); answer(false); }
  else if (e.key === "2" || e.key === "ArrowRight") { e.preventDefault(); answer(true); }
});
// Another tab (or the account loading) may change the saved cards: keep the overview current.
addEventListener("focus", () => { if (!s) drawHome(); });
drawHome();

// For automated tests.
window.Flashcards = { CARDS, deal, counts, state: () => s && { at: s.at, length: s.queue.length, flipped: s.flipped, card: s.queue[s.at]?.id } };
})();
