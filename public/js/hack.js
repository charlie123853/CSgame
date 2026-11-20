// Hack Attack (J277 1.4 Network security): threats and how to prevent them. Five organisations, each
// with warning signs and a budget. Name the threat behind each sign, buy the defences that stop those
// threats, then watch the attacks: each is blocked by a defence you bought, or gets through. Every
// level's budget covers the cheapest set of defences that blocks everything (worked out below), plus
// a little to spare, so it can always be won but not by buying everything.
(() => {
"use strict";
const $ = id => document.getElementById(id);

const GAME_ID = "hack";
const BADGE = "ciso";
const POINTS_TAG = 50, POINTS_BLOCK = 100, POINTS_PERFECT = 100, POINTS_PER_K = 10;

// The threats in J277 1.4.1.
const THREATS = [
  { id: "malware", name: "Malware", hint: "Viruses, worms, trojans, ransomware, spyware" },
  { id: "social", name: "Social engineering", hint: "Phishing and tricking people" },
  { id: "brute", name: "Brute-force attack", hint: "Guessing passwords over and over" },
  { id: "dos", name: "Denial of service", hint: "Flooding a server until it fails" },
  { id: "intercept", name: "Data interception and theft", hint: "Data read in transit, or stolen" },
  { id: "sqli", name: "SQL injection", hint: "Database code typed into a form" },
];
const threatName = id => THREATS.find(t => t.id === id).name;

// Defences: the seven in J277 1.4.2, plus staff training and input validation. Costs in £1,000s.
const DEFENCES = [
  { id: "antimalware", name: "Anti-malware software", cost: 3, svg: "bug", text: "Scans for and removes viruses, worms, trojans, spyware and ransomware." },
  { id: "firewall", name: "Firewall", cost: 4, svg: "shield-check", text: "Checks traffic in and out of the network and blocks anything suspicious, like a flood of requests." },
  { id: "training", name: "Staff training", cost: 2, svg: "school", text: "Teaches people to spot phishing and never hand over passwords or details." },
  { id: "passwords", name: "Strong passwords and lockout", cost: 1, svg: "key", text: "Long, complex passwords, and accounts that lock after a few wrong guesses." },
  { id: "encryption", name: "Encryption", cost: 3, svg: "lock", text: "Scrambles data so anyone who intercepts or steals it can't read it without the key." },
  { id: "access", name: "User access levels", cost: 2, svg: "users", text: "Each person can only open the files and settings their job needs." },
  { id: "physical", name: "Physical security", cost: 4, svg: "eye", text: "Locks, ID badges and CCTV keep people away from the hardware." },
  { id: "pentest", name: "Penetration testing", cost: 5, svg: "search", text: "Experts attack your own system to find weak spots before criminals do." },
  { id: "validation", name: "Input validation", cost: 2, svg: "check-circle", text: "Checks what's typed into forms, so database commands can't sneak through." },
];
const defence = id => DEFENCES.find(d => d.id === id);

// Warning signs: the threat behind each, the defences that would block it (any one is enough), and why.
const CLUES = [
  { threat: "malware", stops: ["antimalware"], text: "A teacher opened 'invoice.pdf.exe' from an email, and every file on the shared drive was locked with a ransom note.",
    why: "That's ransomware, a kind of malware. Anti-malware software would have caught it before it encrypted the files." },
  { threat: "malware", stops: ["antimalware"], text: "PCs are running slowly, and a program nobody installed is sending every key pressed to an unknown server.",
    why: "A keylogger is spyware, a kind of malware. Anti-malware software detects and removes it." },
  { threat: "malware", stops: ["antimalware", "firewall"], text: "A worm is copying itself from computer to computer across the network.",
    why: "Worms are malware. Anti-malware removes them, and a firewall can block the traffic they use to spread." },
  { threat: "malware", stops: ["antimalware"], text: "A 'free game' downloaded at lunchtime opened a hidden back door for an attacker.",
    why: "Software that pretends to be useful but harms you is a trojan, a kind of malware. Anti-malware software spots it." },
  { threat: "social", stops: ["training"], text: "Staff got an email from 'IT support' asking them to confirm their password through a link.",
    why: "That's phishing, a kind of social engineering. Staff training teaches people to spot fake messages and never give out passwords." },
  { threat: "social", stops: ["training"], text: "Someone rang reception pretending to be from the bank, and was given the account login.",
    why: "Pretending to be someone trustworthy to get information is social engineering (blagging). Training stops staff falling for it." },
  { threat: "social", stops: ["training"], text: "Customers were texted that they'd won a prize, and asked to reply with their card number.",
    why: "Fake messages fishing for details are phishing. Training (for staff, and warnings for customers) is the defence." },
  { threat: "brute", stops: ["passwords"], text: "The login page logged 20,000 failed attempts on the admin account overnight.",
    why: "Trying password after password is a brute-force attack. Strong passwords and locking accounts after a few wrong guesses stop it." },
  { threat: "brute", stops: ["passwords"], text: "Lots of staff use 'password123', and accounts never lock however many wrong guesses there are.",
    why: "Weak passwords and no lockout make a brute-force attack easy. Strong passwords and a lockout fix both." },
  { threat: "dos", stops: ["firewall"], text: "The website crashed after millions of requests poured in from thousands of hijacked computers.",
    why: "Flooding a server so it can't cope is a denial of service attack. A firewall can spot the flood and block it." },
  { threat: "dos", stops: ["firewall"], text: "Every evening the booking system grinds to a halt as junk traffic pours in.",
    why: "Junk traffic stopping real users is a denial of service attack. A firewall filters it out." },
  { threat: "intercept", stops: ["encryption"], text: "Card details are sent to the website over plain HTTP, where anyone listening on the network could read them.",
    why: "Reading data as it travels is data interception. Encryption (HTTPS) means anyone who intercepts it can't read it." },
  { threat: "intercept", stops: ["encryption"], text: "Staff log in over a café's free Wi-Fi, where someone could be capturing the traffic.",
    why: "Capturing traffic on a shared network is data interception. Encrypted connections make what's captured unreadable." },
  { threat: "intercept", stops: ["encryption", "physical"], text: "A laptop full of patient records was stolen from a car.",
    why: "That's data theft. If the laptop's drive is encrypted the thief can't read the records; physical security makes it harder to steal in the first place." },
  { threat: "intercept", stops: ["physical"], text: "The server room door is propped open, and a visitor walked out with a backup drive.",
    why: "That's data theft. Physical security (locks, ID badges, CCTV) keeps people away from the hardware." },
  { threat: "intercept", stops: ["access"], text: "An apprentice could open everyone's salary records, and copied them to a USB stick.",
    why: "That's data theft by someone inside. User access levels mean people can only open the files their job needs." },
  { threat: "sqli", stops: ["validation", "pentest"], text: "Typing ' OR 1=1 -- into the login box let someone in without a password.",
    why: "That's SQL injection. Input validation stops database code getting through, and penetration testing would have found the hole first." },
  { threat: "sqli", stops: ["validation", "pentest"], text: "A search box on the website showed someone the whole customers table.",
    why: "Database commands typed into a search box are SQL injection. Validating input stops them; penetration testing finds the weakness." },
];

const ORGS = [
  { name: "Riverside Primary School", svg: "school", about: "300 pupils, 40 staff and one very old server.", clues: 3, spare: 3 },
  { name: "Pixel Pets online shop", svg: "monitor-cog", about: "Sells pet gadgets online and takes card payments.", clues: 4, spare: 2 },
  { name: "Greenfield Medical Centre", svg: "heart", about: "A GP surgery keeping thousands of patient records.", clues: 4, spare: 1 },
  { name: "Nova Games studio", svg: "gamepad", about: "Its new game is a secret until launch day.", clues: 5, spare: 1 },
  { name: "Northgate Bank", svg: "lock", about: "Every criminal's favourite target.", clues: 5, spare: 0 },
];

// The cheapest set of defences that blocks every clue (with 9 defences, just try all 512 sets).
function cheapestCover(clues) {
  let best = null;
  for (let mask = 0; mask < 1 << DEFENCES.length; mask++) {
    const set = DEFENCES.filter((_, i) => mask & (1 << i));
    const cost = set.reduce((t, d) => t + d.cost, 0);
    if (best && cost >= best.cost) continue;
    if (clues.every(c => c.stops.some(id => set.some(d => d.id === id)))) best = { cost, ids: set.map(d => d.id) };
  }
  return best;
}
// A level: the organisation's clues (each about a different threat, if there are enough), and its budget.
function makeLevel(org) {
  const threats = shuffle(THREATS.map(t => t.id)).slice(0, org.clues);
  const clues = threats.map(t => ({ ...shuffle(CLUES.filter(c => c.threat === t))[0] }));
  const cover = cheapestCover(clues);
  return { org, clues, budget: cover.cost + org.spare, cheapest: cover };
}
const blockedBy = (clue, bought) => clue.stops.find(id => bought.has(id)) || null;

// --- Playing ---------------------------------------------------------------------------------------
let s = null;
const show = (id, on) => $(id).classList.toggle("hidden", !on);
const money = k => `£${fmtNum(k * 1000)}`;

function start() {
  s = { levels: ORGS.map(makeLevel), at: -1, score: 0, blocked: 0, breaches: 0, tagged: 0, tagRight: 0, results: [], over: false };
  Arcade.combo = 0;
  show("intro", false); show("results", false); show("play", true); show("quit", true);
  nextLevel();
}

function nextLevel() {
  s.at++;
  if (s.at >= s.levels.length) return finish();
  const L = s.levels[s.at];
  L.tags = L.clues.map(() => null);
  L.bought = new Set();
  $("level-num").textContent = `Job ${s.at + 1} of ${s.levels.length}`;
  $("org-icon").innerHTML = icon(L.org.svg, 22);
  $("org-name").textContent = L.org.name;
  $("org-about").textContent = L.org.about;
  $("budget").textContent = money(L.budget);
  phase("intel");
  drawClues();
  renderHud();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function phase(name) {
  for (const p of ["intel", "shop", "attack"]) show(p, p === name);
  document.querySelectorAll(".ha-phases [data-phase]").forEach(li => {
    const order = ["intel", "shop", "attack"];
    li.className = order.indexOf(li.dataset.phase) < order.indexOf(name) ? "is-done" : li.dataset.phase === name ? "is-on" : "";
  });
}

// Step 1: name the threat behind each warning sign.
function drawClues() {
  const L = s.levels[s.at];
  $("clues").innerHTML = L.clues.map((c, i) => {
    const tag = L.tags[i];
    const chips = THREATS.map(t => {
      const state = tag === null ? "" : t.id === c.threat ? " is-right" : t.id === tag ? " is-wrong" : "";
      return `<button type="button" class="ha-chip${state}" data-clue="${i}" data-threat="${t.id}"${tag !== null ? " disabled" : ""} title="${escapeHtml(t.hint)}">${escapeHtml(t.name)}</button>`;
    }).join("");
    return `<li class="ha-clue${tag === null ? "" : tag === c.threat ? " is-right" : " is-wrong"}">
      <p class="ha-clue__text"><span class="ha-clue__tag">${icon("alert", 14)} Warning ${i + 1}</span>${escapeHtml(c.text)}</p>
      <div class="ha-chips" role="group" aria-label="Threat for warning ${i + 1}">${chips}</div>
      ${tag === null ? "" : `<p class="ha-clue__result">${tag === c.threat ? `<b>Right: ${escapeHtml(threatName(c.threat))}.</b> +${POINTS_TAG}` : `<b>It's ${escapeHtml(threatName(c.threat))}.</b>`}</p>`}
    </li>`;
  }).join("");
  $("clues").querySelectorAll("[data-threat]").forEach(b => { b.onclick = () => tag(Number(b.dataset.clue), b.dataset.threat, b); });
  $("to-shop").disabled = L.tags.some(t => t === null);
}

function tag(i, threat, btn) {
  const L = s.levels[s.at];
  if (L.tags[i] !== null) return;
  L.tags[i] = threat;
  s.tagged++;
  if (threat === L.clues[i].threat) { s.tagRight++; s.score += POINTS_TAG; Arcade.hit(3, btn); }
  else Arcade.miss(btn.closest(".ha-clue"));
  drawClues();
  renderHud();
  const nextOpen = $("clues").querySelector(".ha-chip:not([disabled])");
  (nextOpen || $("to-shop")).focus({ preventScroll: true });
}

// Step 2: buy defences within the budget.
function drawShop() {
  const L = s.levels[s.at];
  const spent = [...L.bought].reduce((t, id) => t + defence(id).cost, 0), left = L.budget - spent;
  $("threat-list").innerHTML = L.clues.map(c => `<li class="ha-threat"><b>${escapeHtml(threatName(c.threat))}</b><span>${escapeHtml(c.text)}</span></li>`).join("");
  $("defences").innerHTML = DEFENCES.map(d => {
    const on = L.bought.has(d.id), afford = on || d.cost <= left;
    return `<button type="button" class="ha-def${on ? " is-on" : ""}" data-def="${d.id}" aria-pressed="${on}"${afford ? "" : " disabled"}>
      <span class="ha-def__icon" aria-hidden="true">${icon(d.svg, 20)}</span>
      <span class="ha-def__name">${escapeHtml(d.name)}</span><span class="ha-def__cost">${money(d.cost)}</span>
      <span class="ha-def__text">${escapeHtml(d.text)}</span>
      <span class="ha-def__state" aria-hidden="true">${on ? `${icon("check", 14)} Bought` : afford ? "Buy" : "Can't afford"}</span></button>`;
  }).join("");
  $("defences").querySelectorAll("[data-def]").forEach(b => {
    b.onclick = () => {
      L.bought.has(b.dataset.def) ? L.bought.delete(b.dataset.def) : L.bought.add(b.dataset.def);
      Sfx.play("click");
      drawShop();
      $("defences").querySelector(`[data-def="${b.dataset.def}"]`)?.focus();
    };
  });
  $("spent-bar").style.width = `${Math.min(100, (spent / L.budget) * 100)}%`;
  $("wallet-text").innerHTML = `<b>${money(left)}</b> left of ${money(L.budget)}`;
}

// Step 3: the attacks, one at a time. They play out on timers, so each one checks that its game is
// still the one being played: ending the game (or starting another) mid-attack drops the rest.
function launch() {
  if (!s || s.over) return;
  const L = s.levels[s.at];
  if (L.launched) return;
  L.launched = true;
  const round = s;
  const live = () => s === round && !round.over;
  phase("attack");
  $("hits").innerHTML = "";
  show("level-sum", false); show("next-level", false);
  let blocked = 0;
  L.clues.forEach((c, i) => setTimeout(() => {
    if (!live()) return;
    const by = blockedBy(c, L.bought);
    if (by) { blocked++; s.blocked++; s.score += POINTS_BLOCK; } else s.breaches++;
    $("hits").insertAdjacentHTML("beforeend", `<li class="ha-hit ${by ? "is-blocked" : "is-breach"}">
      <span class="ha-hit__mark" aria-hidden="true">${icon(by ? "shield-check" : "alert", 18)}</span>
      <div class="ha-hit__text"><b>${by ? `${escapeHtml(threatName(c.threat))}: blocked by ${escapeHtml(defence(by).name)}` : `${escapeHtml(threatName(c.threat))}: breach!`}</b>
        <span>${escapeHtml(c.why)}${by ? "" : ` You needed ${c.stops.map(id => defence(id).name).join(" or ")}.`}</span></div>
      <span class="ha-hit__points">${by ? `+${POINTS_BLOCK}` : "0"}</span></li>`);
    const row = $("hits").lastElementChild;
    if (by) Arcade.hit(5, row.querySelector(".ha-hit__mark")); else Arcade.miss(row);
    renderHud();
    if (i === L.clues.length - 1) setTimeout(() => { if (live()) endLevel(blocked); }, 500);
  }, (matchMedia("(prefers-reduced-motion: reduce)").matches ? 150 : 650) * (i + 1)));
}

function endLevel(blocked) {
  const L = s.levels[s.at];
  const spent = [...L.bought].reduce((t, id) => t + defence(id).cost, 0), left = L.budget - spent;
  const perfect = blocked === L.clues.length;
  const bonus = left * POINTS_PER_K + (perfect ? POINTS_PERFECT : 0);
  s.score += bonus;
  s.results.push({ org: L.org.name, blocked, total: L.clues.length, left });
  $("level-sum").innerHTML = `<p class="ha-level-sum__title">${perfect ? `${icon("shield-check", 18)} ${escapeHtml(L.org.name)} is safe!` : `${icon("alert", 18)} ${blocked} of ${L.clues.length} attacks blocked`}</p>
    <p>${perfect ? `Every attack blocked: +${POINTS_PERFECT}. ` : ""}${left ? `${money(left)} left over: +${left * POINTS_PER_K}. ` : "Not a penny wasted. "}The cheapest way to block everything was ${L.cheapest.ids.map(id => defence(id).name).join(", ")} (${money(L.cheapest.cost)}).</p>`;
  show("level-sum", true);
  $("next-level").innerHTML = `${s.at + 1 < s.levels.length ? "Next job" : "See your score"} ${icon("arrow", 16)}`;
  show("next-level", true);
  $("next-level").focus({ preventScroll: true });
  renderHud();
}

function renderHud() {
  $("score").textContent = fmtNum(s ? s.score : 0);
  $("blocked").textContent = s ? s.blocked : 0;
  $("breaches").textContent = s ? s.breaches : 0;
}

function finish() {
  if (!s || s.over) return;
  s.over = true;
  const attacks = s.blocked + s.breaches;
  if (s.breaches === 0 && s.results.length === ORGS.length) Arcade.unlock(BADGE);
  const { record } = Arcade.finish(GAME_ID, s.score, { xp: 10 + s.blocked * 2 + s.tagRight });
  $("best").textContent = fmtNum(getBest(GAME_ID));
  show("play", false); show("quit", false);
  $("level-num").textContent = "Five organisations";
  renderResults($("results-main"), {
    title: s.breaches === 0 ? "Not a single breach" : s.blocked >= attacks * 0.75 ? "Networks secured" : "Some got through",
    summary: `You blocked <b>${s.blocked} of ${attacks}</b> attacks and named <b>${s.tagRight} of ${s.tagged}</b> threats.`,
    stats: [["Score", fmtNum(s.score), record ? "New best" : ""], ["Blocked", `${s.blocked} of ${attacks}`], ["Threats named", `${s.tagRight} of ${s.tagged}`]],
    actions: [{ label: "Play again", primary: true, icon: "reset", onClick: start }, { label: "All games", href: "/#games" }],
  });
  $("breakdown").innerHTML = s.results.map(r => `<li class="ha-break__item"><span class="ha-break__name">${escapeHtml(r.org)}</span>
    <span class="ha-break__score">${r.blocked} of ${r.total} blocked${r.left ? ` · ${money(r.left)} spare` : ""}</span></li>`).join("");
  show("results", true);
}

async function quit() {
  if (s && !s.over && !(await confirmDialog("End this game?", "Your score won't be saved.", "End game"))) return;
  s = null;
  show("play", false); show("results", false); show("quit", false); show("intro", true);
  $("level-num").textContent = "Five organisations";
  renderHud();
  $("start").focus({ preventScroll: true });
}

renderHud();
$("start").onclick = start;
$("quit").onclick = quit;
$("to-shop").onclick = () => { phase("shop"); drawShop(); $("defences").querySelector("button")?.focus({ preventScroll: true }); };
$("launch").onclick = launch;
$("next-level").onclick = nextLevel;
$("best").textContent = fmtNum(getBest(GAME_ID));
$("goal").innerHTML = `Daily challenge target: <b>${fmtNum(GAMES.find(g => g.id === GAME_ID).daily.target)}</b> in one game.`;

// For automated tests.
window.HackAttack = { THREATS, DEFENCES, CLUES, ORGS, cheapestCover, makeLevel, blockedBy, current: () => s && s.levels[s.at], state: () => s && { at: s.at, score: s.score, over: s.over } };
})();
