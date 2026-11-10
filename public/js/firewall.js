const $ = id => document.getElementById(id);

// Icons for the defences that ICONS (catalog.js) doesn't have, in the same 24px stroke style.
const svgIcon = (paths, size = 20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const LOCAL_ICONS = {
  wall: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M12 3v6M8 9v6M16 9v6M12 15v6"/>',
  input: '<rect x="2" y="7" width="20" height="10" rx="2"/><path d="M7 10v4"/>',
  "id-card": '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="11" r="2"/><path d="M5 16a3 3 0 0 1 6 0M14 10h4M14 14h3"/>',
  door: '<path d="M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16"/><path d="M3 21h18M14 12h.01"/>',
};
const defenceIcon = name => (LOCAL_ICONS[name] ? svgIcon(LOCAL_ICONS[name]) : icon(name, 20));

// The first eight are the defence grid; Allow is its own button below it (key 9).
const DEFENCES = [
  { id: "firewall", svg: "wall", name: "Firewall" },
  { id: "antimalware", svg: "bug", name: "Anti-malware" },
  { id: "training", svg: "school", name: "Staff training" },
  { id: "passwords", svg: "key", name: "Passwords & lockout" },
  { id: "validation", svg: "input", name: "Input validation" },
  { id: "encryption", svg: "lock", name: "Encryption" },
  { id: "access", svg: "id-card", name: "User access levels" },
  { id: "physical", svg: "door", name: "Physical security" },
  { id: "allow", svg: "arrow", name: "Allow safe traffic" },
];

const THREATS = {
  phishing: { defence: "training", why: "Phishing is social engineering: staff training teaches people to spot fake messages and never hand over details.", items: [
    "Email: 'Your account will be closed! Click here and enter your password to keep it.'",
    "Email from 'paypa1.com' asking you to confirm your bank details",
    "Caller pretending to be IT support asks for your password",
    "Text: 'You've won a free phone! Reply with your card number'",
  ] },
  brute: { defence: "passwords", why: "Brute-force attacks try password after password. Strong passwords and locking accounts after a few failed attempts stop them.", items: [
    "5,000 login attempts on one account in a minute",
    "Script trying every password from aaaa to zzzz",
    "Repeated logins using common passwords like 123456",
  ] },
  dos: { defence: "firewall", why: "A denial of service attack floods a server with requests. A firewall can spot and block the flood of traffic.", items: [
    "Millions of requests per second flooding the web server",
    "Botnet sending junk traffic to take the school site offline",
    "Sudden traffic spike from thousands of hijacked devices",
  ] },
  sqli: { defence: "validation", why: "SQL injection hides database commands in an input box. Validating and sanitising input stops the commands being run.", items: [
    "Login box input:  ' OR 1=1 --",
    "Search box input:  '; DROP TABLE students; --",
    "Web form field stuffed with SQL commands",
  ] },
  malware: { defence: "antimalware", why: "Malware is malicious software (viruses, worms, trojans, ransomware, spyware). Anti-malware software detects and removes it.", items: [
    "Email attachment: homework.pdf.exe",
    "USB stick from the car park labelled 'Exam answers'",
    "'Free games' download that installs ransomware",
    "Hidden program logging every key you press",
    "Worm copying itself from computer to computer",
  ] },
  intercept: { defence: "encryption", why: "Data can be intercepted as it travels. If it's encrypted, whoever intercepts it can't read it without the key.", items: [
    "Passwords sent as plain text over café Wi-Fi",
    "Hacker sniffing packets on a public network",
    "Card details sent over HTTP instead of HTTPS",
  ] },
  insider: { defence: "access", why: "User access levels mean people can only open the files and settings they actually need.", items: [
    "Student account trying to open the staff exam folder",
    "Reception login trying to change payroll records",
    "Year 7 account trying to delete the shared drive",
  ] },
  physical: { defence: "physical", why: "Physical security – locks, keycards, CCTV, security staff – stops people getting their hands on the hardware.", items: [
    "Stranger tailgating staff into the server room",
    "Someone walking out with a server hard drive",
    "Visitor plugging a laptop into the network cupboard",
  ] },
  safe: { defence: "allow", why: "That's normal, legitimate traffic – it should be allowed through.", items: [
    "Teacher opening the school website",
    "Student logging in with the correct password",
    "Normal email from a parent about a trip",
    "Software update from the official vendor",
    "Homework uploaded to the school site over HTTPS",
  ] },
};
const TYPES = Object.keys(THREATS);

let s = null, running = false, paused = false, last = 0;
$("best").textContent = fmtNum(getBest("firewall"));

$("defences").innerHTML = DEFENCES.filter(d => d.id !== "allow").map((d, i) =>
  `<button type="button" class="defence" data-id="${d.id}"><span class="kbd">${i + 1}</span><span class="defence__icon">${defenceIcon(d.svg)}</span><span class="defence__name">${d.name}</span></button>`).join("");
$("defences").onclick = e => {
  const b = e.target.closest(".defence");
  if (b) deploy(b.dataset.id);
};
$("allow").onclick = () => deploy("allow");
$("lanes").onclick = e => {
  const card = e.target.closest(".packet");
  if (!card || !s) return;
  const p = s.packets.find(x => x.el === card);
  if (p && !p.done) { s.selected = p; Sfx.play("click"); renderTarget(); }
};
document.addEventListener("keydown", e => {
  if (e.target.matches("input, textarea, select")) return;
  const n = Number(e.key);
  if (n >= 1 && n <= DEFENCES.length && running && !paused) { deploy(DEFENCES[n - 1].id); e.preventDefault(); }
  else if (e.key === "p" || e.key === "P") togglePause();
  else if (e.key === "Tab" && running) { cycleTarget(); e.preventDefault(); }
});
$("start").onclick = startGame;
$("pause").onclick = togglePause;
document.addEventListener("visibilitychange", () => { if (document.hidden && running && !paused) togglePause(); });

function startGame() {
  document.querySelectorAll(".packet").forEach(el => el.remove());
  s = { score: 0, wave: 0, hp: 100, blocked: 0, packets: [], selected: null, toSpawn: 0, spawnTimer: 0, interval: 2.4, speed: 40, waveBreak: 0, deck: [] };
  running = true; paused = false;
  Arcade.combo = 0;
  $("overlay").classList.add("hidden");
  $("ov-results").classList.add("hidden");
  $("pause").classList.remove("hidden");
  renderPause();
  hideFeedback($("tip"));
  nextWave();
  last = performance.now();
  requestAnimationFrame(loop);
}

function nextWave() {
  s.wave++;
  s.toSpawn = 6 + s.wave * 2;
  s.interval = Math.max(0.9, 2.5 - s.wave * 0.22);
  s.speed = 34 + s.wave * 9;
  s.spawnTimer = 1.2;
  if (s.wave >= 5) Arcade.unlock("firewall-hero");
  toast(`Wave ${s.wave}`, { icon: "shield-wall", kind: "info", ms: 1800 });
  updateHud();
}

function laneWidth() { return $("lanes").clientWidth; }

// Every threat moves at the same speed, so two in a lane can only overlap if one arrives on top of
// another. A new threat takes a lane that's clear, or failing that one with room for it behind the
// last threat to set off; if there's no room anywhere it waits (spawn() returns false), never landing
// on top of another card.
const START_X = -240, GAP = 16;
function spawn() {
  const width = s.packets.find(p => !p.done)?.el.offsetWidth || 230;
  const nearest = lane => Math.min(Infinity, ...s.packets.filter(p => !p.done && p.lane === lane).map(p => p.x));
  const clear = [0, 1, 2].filter(l => nearest(l) >= 260);
  const room = [0, 1, 2].filter(l => nearest(l) >= START_X + width + GAP);
  const lanes = clear.length ? clear : room;
  if (!lanes.length) return false;
  if (!s.deck.length) s.deck = shuffle(TYPES.flatMap(t => THREATS[t].items.map(text => ({ type: t, text }))));
  const { type, text } = s.deck.pop();
  const lane = pick(lanes);
  const el = document.createElement("div");
  el.className = "packet";
  el.textContent = text;
  el.style.top = `calc(${lane * 33.33}% + 10px)`;
  $("lanes").append(el);
  s.packets.push({ el, type, x: START_X, lane, done: false });
  return true;
}

function target() {
  if (s.selected && !s.selected.done) return s.selected;
  const live = s.packets.filter(p => !p.done);
  return live.sort((a, b) => b.x - a.x)[0] || null;
}

function cycleTarget() {
  const live = s.packets.filter(p => !p.done).sort((a, b) => b.x - a.x);
  if (!live.length) return;
  const i = live.indexOf(target());
  s.selected = live[(i + 1) % live.length];
  renderTarget();
}

function renderTarget() {
  const t = s && target();
  s?.packets.forEach(p => p.el.classList.toggle("targeted", p === t));
}

function deploy(defenceId) {
  if (!running || paused) return;
  const p = target();
  if (!p) return;
  const info = THREATS[p.type];
  const defence = DEFENCES.find(d => d.id === defenceId);
  if (defenceId === info.defence) {
    if (p.type === "safe") {
      s.score += 50;
      finishPacket(p, "allowed");
      showFeedback($("tip"), true, `<b>Allowed.</b> ${info.why}`);
      Arcade.hit(2, p.el);
    } else {
      const points = 100 + s.wave * 10;
      s.score += points;
      s.blocked++;
      finishPacket(p, "blocked");
      showFeedback($("tip"), true, `<b>${defence.name} blocked it: +${points}.</b> ${info.why}`);
      Arcade.hit(5, p.el);
      Sfx.play("boom");
    }
  } else if (defenceId === "allow") {
    // Letting a threat through: it reaches the server straight away.
    damage(p, `You let a threat through. It needed <b>${DEFENCES.find(d => d.id === info.defence).name}</b>. ${info.why}`);
  } else {
    s.score = Math.max(0, s.score - 30);
    Arcade.miss(p.el);
    const right = DEFENCES.find(d => d.id === info.defence);
    showFeedback($("tip"), false, p.type === "safe"
      ? `That was safe traffic, and blocking it stops real users working. Use <b>Allow safe traffic</b>.`
      : `${defence.name} won't stop that. It needs <b>${right.name}</b>. ${info.why}`);
    if (p.type === "safe") { s.score = Math.max(0, s.score - 20); finishPacket(p, "hit"); }
  }
  updateHud();
}

function finishPacket(p, cls) {
  p.done = true;
  p.el.style.setProperty("--t", `translateX(${p.x}px)`);
  p.el.classList.remove("targeted");
  p.el.classList.add(cls);
  if (s.selected === p) s.selected = null;
  setTimeout(() => p.el.remove(), 450);
  renderTarget();
  checkWaveEnd();
}

function damage(p, message) {
  const hit = p.type === "safe" ? 0 : 20;
  s.hp = Math.max(0, s.hp - hit);
  finishPacket(p, "hit");
  if (hit) {
    Sfx.play("hurt");
    Arcade.miss($("hp").closest(".stage"));
    showFeedback($("tip"), false, message || `A threat reached the server. ${THREATS[p.type].why}`);
  }
  updateHud();
  if (s.hp <= 0) gameOver();
}

function checkWaveEnd() {
  if (!running || s.toSpawn > 0 || s.packets.some(p => !p.done) || s.waveBreak > 0) return;
  const bonus = s.wave * 50 + s.hp;
  s.score += bonus;
  toast(`Wave ${s.wave} cleared: <b>+${bonus}</b>`, { icon: "shield-check", ms: 2200 });
  Sfx.play("win");
  s.waveBreak = 2.2;
  updateHud();
}

function gameOver() {
  running = false;
  $("pause").classList.add("hidden");
  const { record } = Arcade.finish("firewall", s.score, { xp: s.wave * 10 });
  if (!record) Sfx.play("lose");
  $("best").textContent = fmtNum(getBest("firewall"));
  $("ov-intro").classList.add("hidden");
  $("overlay").classList.remove("hidden");
  renderResults($("ov-results"), {
    title: "Server down",
    summary: `You reached <b>wave ${s.wave}</b> and blocked <b>${s.blocked}</b> threat${s.blocked === 1 ? "" : "s"}.`,
    stats: [["Score", fmtNum(s.score), record ? "New best" : ""], ["Wave", String(s.wave)], ["Best", fmtNum(getBest("firewall"))]],
    actions: [{ label: "Defend again", primary: true, icon: "reset", onClick: startGame }, { label: "All games", href: "/#games" }],
  });
}

function renderPause() {
  $("pause").innerHTML = paused ? `${icon("play", 16)}<span>Resume</span>` : `${icon("pause", 16)}<span>Pause</span>`;
}

function togglePause() {
  if (!running) return;
  paused = !paused;
  renderPause();
  $("stage").classList.toggle("is-paused", paused);
  if (!paused) { last = performance.now(); requestAnimationFrame(loop); }
}

function updateHud() {
  $("score").textContent = fmtNum(s.score);
  $("wave").textContent = s.wave;
  $("blocked").textContent = s.blocked;
  $("hp").style.width = s.hp + "%";
  $("hp").style.background = s.hp > 60 ? "var(--success)" : s.hp > 30 ? "var(--warning)" : "var(--danger)";
  $("hp-text").textContent = s.hp + "%";
}

function loop(t) {
  if (!running || paused) return;
  const dt = Math.min(0.05, (t - last) / 1000);
  last = t;
  if (s.waveBreak > 0) {
    s.waveBreak -= dt;
    if (s.waveBreak <= 0) nextWave();
  } else if (s.toSpawn > 0) {
    s.spawnTimer -= dt;
    if (s.spawnTimer <= 0) {
      if (spawn()) { s.toSpawn--; s.spawnTimer = s.interval; }
      else s.spawnTimer = 0.15;   // no room in any lane yet: try again in a moment
    }
  }
  const width = laneWidth();
  const end = width - (s.packets[0]?.el.offsetWidth || 230) + 10;
  const speed = s.speed * Math.max(0.6, width / 800);
  for (const p of s.packets) {
    if (p.done) continue;
    p.x += speed * dt;
    p.el.style.transform = `translateX(${p.x}px)`;
    if (p.x >= end) {
      if (p.type === "safe") { s.score += 25; finishPacket(p, "allowed"); updateHud(); }
      else damage(p);
      if (!running) return;
    }
  }
  s.packets = s.packets.filter(p => !p.done || p.el.isConnected);
  renderTarget();
  requestAnimationFrame(loop);
}
