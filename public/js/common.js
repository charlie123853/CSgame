// Shared by every page: the Shift One app shell, the player profile (XP, levels,
// badges, streaks, daily challenge), sound effects, confetti, toasts and helpers.

// ---------------------------------------------------------------------------
// Catalogue
// ---------------------------------------------------------------------------
const GAMES = [
  { id: "invaders", href: "invaders.html", name: "Binary Invaders", icon: "👾", spec: "1.2", cat: "Arcade", isNew: true, c1: "#7c3aed", c2: "#db2777",
    blurb: "Set the bits on your laser cannon to blast the invaders before they land.", daily: { target: 1500, text: "Score 1,500 in Binary Invaders" } },
  { id: "firewall", href: "firewall.html", name: "Firewall Defender", icon: "🛡️", spec: "1.4", cat: "Arcade", isNew: true, c1: "#0ea5e9", c2: "#1e3a8a",
    blurb: "Phishing, malware, SQL injection… deploy the right defence before threats hit the server.", daily: { target: 1200, text: "Score 1,200 in Firewall Defender" } },
  { id: "byteword", href: "byteword.html", name: "Byteword", icon: "🔤", spec: "All", cat: "Arcade", isNew: true, c1: "#16a34a", c2: "#065f46",
    blurb: "Guess the five-letter computer science word in six tries. New word every day.", daily: { target: 1, text: "Solve today's Byteword" } },
  { id: "quiz", href: "quiz.html", name: "Quiz Blitz", icon: "⚡", spec: "All", cat: "Arcade", c1: "#f59e0b", c2: "#b45309",
    blurb: "160+ rapid-fire questions on every topic. Answer fast and build a streak multiplier.", daily: { target: 1500, text: "Score 1,500 in Quiz Blitz" } },
  { id: "sql", href: "sql.html", name: "SQL Detective", icon: "🕵️", spec: "2.2", cat: "Puzzles", isNew: true, c1: "#0f766e", c2: "#1e293b",
    blurb: "The exam papers have been leaked. Write SQL queries to find the culprit.", daily: { target: 1, text: "Crack the case in SQL Detective" } },
  { id: "cpu", href: "cpu.html", name: "CPU Simulator", icon: "🧠", spec: "1.1", cat: "Puzzles", isNew: true, c1: "#9333ea", c2: "#312e81",
    blurb: "Be the control unit: move data between the PC, MAR, MDR and ACC to run a program.", daily: { target: 150, text: "Score 150 in CPU Simulator" } },
  { id: "pixels", href: "pixels.html", name: "Pixel Decoder", icon: "🎨", spec: "1.2", cat: "Puzzles", isNew: true, c1: "#ec4899", c2: "#f97316",
    blurb: "Decode binary into pixel art, then work out how big the file is.", daily: { target: 300, text: "Score 300 in Pixel Decoder" } },
  { id: "logic", href: "logic.html", name: "Logic Lab", icon: "🔌", spec: "2.4", cat: "Puzzles", c1: "#22c55e", c2: "#0369a1",
    blurb: "Read AND, OR and NOT circuits and complete their truth tables.", daily: { target: 150, text: "Score 150 in Logic Lab" } },
  { id: "algorithms", href: "algorithms.html", name: "Algorithm Arena", icon: "📊", spec: "2.1", cat: "Puzzles", c1: "#6366f1", c2: "#0891b2",
    blurb: "Be the computer for bubble, insertion and merge sort, binary and linear search.", daily: { target: 150, text: "Score 150 in Algorithm Arena" } },
  { id: "binary", href: "binary.html", name: "Binary Blaster", icon: "🔢", spec: "1.2", cat: "Practice", c1: "#0284c7", c2: "#7c3aed",
    blurb: "90-second rounds: binary, hex, binary addition, shifts and file sizes.", daily: { target: 200, text: "Score 200 in Binary Blaster" } },
  { id: "tracer", href: "tracer.html", name: "Code Tracer", icon: "🧾", spec: "2.2", cat: "Practice", c1: "#475569", c2: "#7c3aed",
    blurb: "Predict what Exam Reference Language programs output and hunt down bugs.", daily: { target: 100, text: "Score 100 in Code Tracer" } },
  { id: "match", href: "match.html", name: "Keyword Match", icon: "🧩", spec: "All", cat: "Practice", c1: "#e11d48", c2: "#7c2d12",
    blurb: "Pair key terms with their definitions against the clock.", daily: { target: 600, text: "Score 600 in Keyword Match" } },
];

const BADGES = [
  { id: "first-steps", icon: "🎮", name: "First steps", desc: "Finish your first game" },
  { id: "combo-10", icon: "🔥", name: "On fire", desc: "Get 10 right in a row" },
  { id: "combo-25", icon: "☄️", name: "Unstoppable", desc: "Get 25 right in a row" },
  { id: "level-5", icon: "⭐", name: "Rising star", desc: "Reach level 5" },
  { id: "level-10", icon: "🌟", name: "Superstar", desc: "Reach level 10" },
  { id: "level-20", icon: "👑", name: "Legend", desc: "Reach level 20" },
  { id: "daily-1", icon: "📅", name: "Daily grind", desc: "Complete a daily challenge" },
  { id: "streak-3", icon: "🗓️", name: "Hat-trick", desc: "Play three days in a row" },
  { id: "streak-7", icon: "🏆", name: "Week warrior", desc: "Play seven days in a row" },
  { id: "explorer", icon: "🧭", name: "Explorer", desc: "Play every game at least once" },
  { id: "night-owl", icon: "🦉", name: "Night owl", desc: "Finish a game after 9pm" },
  { id: "early-bird", icon: "🐦", name: "Early bird", desc: "Finish a game before 8am" },
  { id: "perfect-quiz", icon: "💯", name: "Perfectionist", desc: "100% on a Quiz Blitz of 10+ questions" },
  { id: "binary-boss", icon: "🔢", name: "Binary boss", desc: "Score 300 in Binary Blaster" },
  { id: "logic-lord", icon: "🔌", name: "Logic lord", desc: "Solve 10 circuits in a row" },
  { id: "sort-sensei", icon: "📊", name: "Sort sensei", desc: "Finish bubble, insertion and merge sort" },
  { id: "bug-hunter", icon: "🐛", name: "Bug hunter", desc: "Find 10 bugs in Code Tracer" },
  { id: "speed-demon", icon: "💨", name: "Speed demon", desc: "Clear Keyword Match in under 20s, no mistakes" },
  { id: "invader-ace", icon: "👾", name: "Invader ace", desc: "Reach wave 5 in Binary Invaders" },
  { id: "firewall-hero", icon: "🛡️", name: "Firewall hero", desc: "Reach wave 5 in Firewall Defender" },
  { id: "pixel-artist", icon: "🎨", name: "Pixel artist", desc: "Decode 5 images in Pixel Decoder" },
  { id: "sql-sleuth", icon: "🕵️", name: "SQL sleuth", desc: "Solve the SQL Detective case" },
  { id: "cpu-whisperer", icon: "🧠", name: "CPU whisperer", desc: "Run a CPU Simulator program with no mistakes" },
  { id: "wordsmith", icon: "🔤", name: "Wordsmith", desc: "Solve a Byteword in 3 guesses or fewer" },
  { id: "pythonista", icon: "🐍", name: "Pythonista", desc: "Pass your first Python exercise" },
  { id: "graduate", icon: "🎓", name: "Graduate", desc: "Finish every task in a Python lesson" },
];

const RANKS = [
  [1, "Boot Sequence"], [3, "Bit Flipper"], [5, "Byte Wrangler"], [8, "Loop Master"],
  [11, "Packet Pusher"], [15, "Algorithm Ace"], [20, "Kernel Legend"], [30, "Quantum Overlord"],
];

const AVATARS = ["🙂", "😎", "🤓", "🦊", "🐱", "🐼", "🐸", "🦄", "🐙", "🦖", "🐧", "🦁", "🐯", "🐨", "🐵", "👾", "🤖", "👻", "🎃", "🐲", "🚀", "⚡", "🔥", "🌈", "🍕", "🎧", "🎮", "🧠", "💾", "🛸"];

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------
function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function showFeedback(el, ok, html) { el.className = "feedback show " + (ok ? "good" : "bad"); el.innerHTML = html; }
function hideFeedback(el) { el.className = "feedback"; el.innerHTML = ""; }
const todayKey = (d = new Date()) => d.toLocaleDateString("en-CA");
const fmtNum = n => Number(n).toLocaleString("en-GB");
const cssVar = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z"/>',
  book: '<path d="M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2z"/><path d="M22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z"/>',
  terminal: '<polyline points="4 17 10 11 4 5"/><path d="M12 19h8"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  school: '<path d="M22 10 12 5 2 10l10 5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>',
  map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  volume: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
  mute: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="m22 9-6 6M16 9l6 6"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  alert: '<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',
  star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
  flame: '<path d="M12 22c4 0 7-3 7-7 0-4-3-6-4-10-2 2-3 4-3 6-1-1-2-2-2-4-2 2-5 5-5 8 0 4 3 7 7 7z"/>',
  chevron: '<polyline points="9 18 15 12 9 6"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  users: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0"/><path d="M16 4a4 4 0 0 1 0 8M22 21a7 7 0 0 0-4-6.3"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><path d="M21 12H9"/>',
  play: '<polygon points="6 4 20 12 6 20 6 4"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  gamepad: '<rect x="2" y="6" width="20" height="12" rx="4"/><path d="M6 12h4M8 10v4M15 11h.01M18 13h.01"/>',
  up: '<polyline points="18 15 12 9 6 15"/>',
  down: '<polyline points="6 9 12 15 18 9"/>',
  key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
};
function icon(name, size = 18) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ""}</svg>`;
}

// ---------------------------------------------------------------------------
// Player profile (kept in this browser)
// ---------------------------------------------------------------------------
const PROFILE_KEY = "csgame-profile";
const Profile = (() => {
  let data;
  function fresh() {
    return {
      v: 1, name: "Player " + randInt(100, 999), avatar: pick(AVATARS.slice(0, 20)), xp: 0,
      badges: {}, games: {}, bestCombo: 0, streak: { count: 0, last: "" }, daily: { date: "", done: false },
      stats: {}, sound: true, created: Date.now(),
    };
  }
  function load() {
    try { data = JSON.parse(localStorage.getItem(PROFILE_KEY)); } catch { data = null; }
    if (!data || data.v !== 1) {
      data = fresh();
      // Carry over best scores saved by the first version of the site.
      for (const g of GAMES) {
        let old = 0;
        try { old = Number(localStorage.getItem("csgame-best-" + g.id)) || 0; } catch {}
        if (old) data.games[g.id] = { best: old, plays: 1 };
      }
      try { localStorage.setItem(PROFILE_KEY, JSON.stringify(data)); } catch {}
    }
    return data;
  }
  return {
    get: () => data || load(),
    save() { try { localStorage.setItem(PROFILE_KEY, JSON.stringify(Profile.get())); } catch {} },
    reset() { data = fresh(); Profile.save(); },
  };
})();

function getBest(id) { return Profile.get().games[id]?.best || 0; }
function saveBest(id, score) {
  const p = Profile.get();
  const g = (p.games[id] ??= { best: 0, plays: 0 });
  if (score <= g.best) return false;
  g.best = score;
  Profile.save();
  return true;
}

const Levels = {
  xpFor: level => 50 * level * (level - 1),
  levelOf(xp) { let l = 1; while (xp >= Levels.xpFor(l + 1)) l++; return l; },
  rankOf(level) { let r = RANKS[0][1]; for (const [min, name] of RANKS) if (level >= min) r = name; return r; },
  progress(xp) {
    const level = Levels.levelOf(xp);
    const from = Levels.xpFor(level), to = Levels.xpFor(level + 1);
    return { level, rank: Levels.rankOf(level), into: xp - from, needed: to - from, pct: Math.round((xp - from) / (to - from) * 100) };
  },
};

function dailyChallenge(date = new Date()) {
  const day = Math.floor(new Date(todayKey(date) + "T00:00:00Z").getTime() / 86400000);
  const game = GAMES[(day * 5) % GAMES.length];
  return { game, target: game.daily.target, text: game.daily.text, reward: 150, done: Profile.get().daily.date === todayKey(date) && Profile.get().daily.done };
}

// ---------------------------------------------------------------------------
// Sound effects, synthesised with Web Audio (no files to download)
// ---------------------------------------------------------------------------
const Sfx = (() => {
  let ctx = null;
  function audio() {
    if (!Profile.get().sound) return null;
    try {
      ctx ??= new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume();
      return ctx;
    } catch { return null; }
  }
  function tone(freq, dur, { type = "square", vol = 0.06, when = 0, slide } = {}) {
    const a = audio();
    if (!a) return;
    const t = a.currentTime + when;
    const osc = a.createOscillator(), gain = a.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(slide, t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(a.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }
  function noise(dur, vol = 0.08) {
    const a = audio();
    if (!a) return;
    const buf = a.createBuffer(1, Math.floor(a.sampleRate * dur), a.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length);
    const src = a.createBufferSource(), gain = a.createGain();
    src.buffer = buf;
    gain.gain.value = vol;
    src.connect(gain).connect(a.destination);
    src.start();
  }
  const sounds = {
    correct: () => { tone(660, 0.08, { vol: 0.05 }); tone(990, 0.12, { vol: 0.05, when: 0.07 }); },
    wrong: () => tone(180, 0.28, { type: "sawtooth", vol: 0.05, slide: 90 }),
    click: () => tone(1400, 0.03, { type: "triangle", vol: 0.04 }),
    combo: () => { tone(880, 0.06, { vol: 0.045 }); tone(1320, 0.1, { vol: 0.045, when: 0.06 }); },
    levelup: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.16, { vol: 0.05, when: i * 0.09 })),
    badge: () => { tone(784, 0.12, { type: "triangle", vol: 0.07 }); tone(1175, 0.25, { type: "triangle", vol: 0.07, when: 0.1 }); },
    win: () => [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, 0.14, { vol: 0.05, when: i * 0.1 })),
    lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.22, { type: "triangle", vol: 0.07, when: i * 0.16 })),
    shoot: () => tone(1100, 0.12, { vol: 0.035, slide: 220 }),
    boom: () => { noise(0.35, 0.09); tone(120, 0.3, { type: "sine", vol: 0.12, slide: 40 }); },
    hurt: () => { noise(0.2, 0.07); tone(140, 0.25, { type: "sawtooth", vol: 0.06, slide: 70 }); },
    tick: () => tone(2000, 0.02, { type: "sine", vol: 0.03 }),
  };
  return {
    play(name) { try { sounds[name]?.(); } catch {} },
    toggle() {
      const p = Profile.get();
      p.sound = !p.sound;
      Profile.save();
      if (p.sound) sounds.click();
      return p.sound;
    },
  };
})();

// ---------------------------------------------------------------------------
// Toasts and confetti
// ---------------------------------------------------------------------------
function toast(message, { emoji, kind = "success", ms = 3600 } = {}) {
  let box = document.querySelector(".toasts");
  if (!box) {
    box = document.createElement("div");
    box.className = "toasts";
    box.setAttribute("role", "status");
    box.setAttribute("aria-live", "polite");
    document.body.append(box);
  }
  const el = document.createElement("div");
  el.className = `toast toast--${kind}`;
  el.innerHTML = (emoji ? `<span style="font-size:20px;line-height:1" aria-hidden="true">${emoji}</span>` : icon(kind === "error" ? "alert" : "check")) + `<span>${message}</span>`;
  box.append(el);
  setTimeout(() => { el.classList.add("is-leaving"); setTimeout(() => el.remove(), 300); }, ms);
}

function confetti(pieces = 160) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const canvas = document.createElement("canvas");
  canvas.className = "confetti";
  const dpr = window.devicePixelRatio || 1;
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  document.body.append(canvas);
  const c = canvas.getContext("2d");
  c.scale(dpr, dpr);
  const colours = ["--accent", "--accent-bright", "--success", "--warning", "--danger"].map(cssVar);
  const parts = Array.from({ length: pieces }, () => ({
    x: innerWidth / 2 + (Math.random() - 0.5) * innerWidth * 0.5, y: innerHeight * 0.35,
    vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 14 - 4,
    w: 6 + Math.random() * 6, h: 4 + Math.random() * 6, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4,
    col: pick(colours),
  }));
  const start = performance.now();
  (function frame(t) {
    c.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of parts) {
      p.vy += 0.38; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.fillStyle = p.col; c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); c.restore();
    }
    if (t - start < 2600) requestAnimationFrame(frame); else canvas.remove();
  })(start);
}

// ---------------------------------------------------------------------------
// Server API (only available when the site is run with `node server.js`)
// ---------------------------------------------------------------------------
const Api = {
  available: location.protocol === "http:" || location.protocol === "https:",
  _me: null,
  async call(method, url, body) {
    const res = await fetch(url, {
      method,
      headers: body !== undefined ? { "Content-Type": "application/json" } : {},
      body: body !== undefined ? JSON.stringify(body) : undefined,
      credentials: "same-origin",
    });
    let data = null;
    try { data = await res.json(); } catch {}
    if (!res.ok || data === null) {
      const err = new Error(data?.error || (res.status === 404 && !data ? "The CSGame server isn't running here." : "Something went wrong. Please try again."));
      err.status = res.status;
      throw err;
    }
    return data;
  },
  me(refresh = false) {
    if (refresh) Api._me = null;
    Api._me ??= Api.available ? Api.call("GET", "/api/me").catch(() => ({ role: null, offline: true })) : Promise.resolve({ role: null, offline: true });
    return Api._me;
  },
};

let syncTimer = null;
function scheduleSync() {
  clearTimeout(syncTimer);
  syncTimer = setTimeout(async () => {
    const me = await Api.me();
    if (me.role !== "student") return;
    const p = Profile.get();
    Api.call("POST", "/api/student/profile", { xp: p.xp, level: Levels.levelOf(p.xp), avatar: p.avatar }).catch(() => {});
  }, 1500);
}

// ---------------------------------------------------------------------------
// Arcade: what games call to reward the player
// ---------------------------------------------------------------------------
const Arcade = {
  combo: 0,

  xp(amount, anchor) {
    if (!amount) return;
    const p = Profile.get();
    const before = Levels.levelOf(p.xp);
    p.xp += Math.round(amount);
    Arcade._touchStreak();
    Profile.save();
    Arcade._floatXp(amount, anchor);
    const after = Levels.levelOf(p.xp);
    if (after > before) Arcade._levelUp(after);
    Arcade._refreshIdentity();
    scheduleSync();
  },

  // A correct answer: sound, XP and the combo counter.
  hit(xp = 5, anchor) {
    Arcade.combo++;
    const p = Profile.get();
    if (Arcade.combo > (p.bestCombo || 0)) p.bestCombo = Arcade.combo;
    if (Arcade.combo === 10) Arcade.unlock("combo-10");
    if (Arcade.combo === 25) Arcade.unlock("combo-25");
    Sfx.play(Arcade.combo >= 5 && Arcade.combo % 5 === 0 ? "combo" : "correct");
    Arcade.xp(xp, anchor);
    Arcade._showCombo();
  },

  miss(el) {
    Arcade.combo = 0;
    Sfx.play("wrong");
    Arcade._showCombo();
    const target = el || document.querySelector(".main .card");
    if (target) { target.classList.remove("shake"); void target.offsetWidth; target.classList.add("shake"); }
  },

  unlock(id) {
    const p = Profile.get();
    if (p.badges[id]) return false;
    const badge = BADGES.find(b => b.id === id);
    if (!badge) return false;
    p.badges[id] = Date.now();
    Profile.save();
    Sfx.play("badge");
    toast(`Badge unlocked: <b>${badge.name}</b>`, { emoji: badge.icon, ms: 4500 });
    return true;
  },

  stat(key, inc = 1) {
    const p = Profile.get();
    p.stats[key] = (p.stats[key] || 0) + inc;
    Profile.save();
    return p.stats[key];
  },

  // Saves a score for endless games without celebrating every time.
  progress(gameId, score) {
    const p = Profile.get();
    const g = (p.games[gameId] ??= { best: 0, plays: 0 });
    if (!g.plays) {
      g.plays = 1;
      Profile.save();
      Arcade.unlock("first-steps");
      if (GAMES.every(x => p.games[x.id]?.plays)) Arcade.unlock("explorer");
    }
    saveBest(gameId, score);
    Arcade._checkDaily(gameId, score);
  },

  // Call when a round or game ends. Returns { record } for a new personal best.
  finish(gameId, score, { xp = 0 } = {}) {
    const p = Profile.get();
    const g = (p.games[gameId] ??= { best: 0, plays: 0 });
    g.plays++;
    const record = score > g.best && score > 0;
    const firstTime = g.plays === 1 && g.best === 0;
    if (record) g.best = score;
    Profile.save();
    Arcade.unlock("first-steps");
    if (GAMES.every(x => p.games[x.id]?.plays)) Arcade.unlock("explorer");
    const hour = new Date().getHours();
    if (hour >= 21) Arcade.unlock("night-owl");
    if (hour < 8) Arcade.unlock("early-bird");
    if (xp) Arcade.xp(xp);
    if (record && !firstTime) {
      Sfx.play("win");
      confetti();
      toast(`New personal best: <b>${fmtNum(score)}</b>`, { emoji: "🏆" });
    }
    Arcade._checkDaily(gameId, score);
    return { record, best: g.best };
  },

  _checkDaily(gameId, score) {
    const d = dailyChallenge();
    if (d.done || d.game.id !== gameId || score < d.target) return;
    const p = Profile.get();
    p.daily = { date: todayKey(), done: true };
    Profile.save();
    Arcade.unlock("daily-1");
    toast(`Daily challenge complete! <b>+${d.reward} XP</b>`, { emoji: "📅", ms: 5000 });
    confetti();
    Arcade.xp(d.reward);
    document.querySelectorAll("[data-daily]").forEach(el => el.dataset.done = "true");
  },

  _touchStreak() {
    const p = Profile.get();
    const today = todayKey();
    if (p.streak.last === today) return;
    const yesterday = todayKey(new Date(Date.now() - 86400000));
    p.streak.count = p.streak.last === yesterday ? p.streak.count + 1 : 1;
    p.streak.last = today;
    if (p.streak.count >= 3) setTimeout(() => Arcade.unlock("streak-3"));
    if (p.streak.count >= 7) setTimeout(() => Arcade.unlock("streak-7"));
  },

  _floatXp(amount, anchor) {
    let x = innerWidth / 2, y = 120;
    const el = anchor && anchor.getBoundingClientRect ? anchor : document.querySelector(".hud") || null;
    if (el) {
      const r = el.getBoundingClientRect();
      x = r.left + Math.min(r.width, 260) / 2;
      y = Math.max(20, r.top - 4);
    }
    const f = document.createElement("div");
    f.className = "xp-float";
    f.textContent = `+${Math.round(amount)} XP`;
    f.style.left = x + "px";
    f.style.top = y + "px";
    document.body.append(f);
    setTimeout(() => f.remove(), 1200);
  },

  _showCombo() {
    let el = document.querySelector(".combo");
    if (Arcade.combo < 3) { el?.remove(); return; }
    if (!el) {
      el = document.createElement("div");
      el.className = "combo";
      el.setAttribute("aria-live", "polite");
      document.body.append(el);
    }
    el.innerHTML = `${icon("flame", 16)} ${Arcade.combo} combo`;
    el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop");
  },

  _levelUp(level) {
    Sfx.play("levelup");
    confetti(220);
    const rank = Levels.rankOf(level);
    toast(rank !== Levels.rankOf(level - 1) ? `<b>Level ${level}!</b> New rank: <b>${rank}</b>` : `<b>Level ${level}</b> reached – keep going!`, { emoji: "🚀", ms: 5000 });
    if (level >= 5) Arcade.unlock("level-5");
    if (level >= 10) Arcade.unlock("level-10");
    if (level >= 20) Arcade.unlock("level-20");
  },

  _refreshIdentity() {
    const p = Profile.get();
    const prog = Levels.progress(p.xp);
    document.querySelectorAll("[data-identity-level]").forEach(el => el.textContent = prog.level);
    document.querySelectorAll("[data-identity-rank]").forEach(el => el.textContent = `Level ${prog.level} · ${prog.rank}`);
    document.querySelectorAll("[data-identity-name]").forEach(el => el.textContent = p.name);
    document.querySelectorAll("[data-identity-avatar]").forEach(el => el.textContent = p.avatar);
    document.querySelectorAll("[data-xpbar]").forEach(el => el.style.width = prog.pct + "%");
    document.querySelectorAll("[data-xptext]").forEach(el => el.textContent = `${fmtNum(prog.into)} / ${fmtNum(prog.needed)} XP to level ${prog.level + 1}`);
  },
};

// ---------------------------------------------------------------------------
// App shell
// ---------------------------------------------------------------------------
const NAV = [
  { label: "Menu", links: [
    { id: "home", href: "index.html", name: "Home", svg: "home" },
    { id: "learn", href: "learn.html", name: "Python lessons", svg: "book" },
    { id: "playground", href: "playground.html", name: "Python playground", svg: "terminal" },
    { id: "leaderboard", href: "leaderboard.html", name: "Leaderboard", svg: "trophy" },
    { id: "profile", href: "profile.html", name: "Profile & badges", svg: "user" },
  ] },
  ...["Arcade", "Puzzles", "Practice"].map(cat => ({ label: cat, links: GAMES.filter(g => g.cat === cat).map(g => ({ id: g.id, href: g.href, name: g.name, emoji: g.icon, isNew: g.isNew })) })),
  { label: "Teachers", links: [
    { id: "teacher", href: "teacher.html", name: "Teacher dashboard", svg: "school" },
    { id: "spec", href: "spec.html", name: "Spec map", svg: "map" },
  ] },
];

function renderChrome(activeId) {
  const p = Profile.get();
  const prog = Levels.progress(p.xp);
  const daily = dailyChallenge();
  const app = document.querySelector(".app");
  const main = document.querySelector(".main");
  if (main && !main.id) main.id = "main";

  const skip = document.createElement("a");
  skip.className = "skip-link";
  skip.href = "#main";
  skip.textContent = "Skip to content";
  document.body.prepend(skip);

  const aside = document.createElement("aside");
  aside.className = "sidebar";
  aside.setAttribute("aria-label", "Main menu");
  aside.innerHTML = `
    <a class="identity" href="profile.html" title="Your profile">
      <span class="identity__avatar"><span class="avatar-emoji" data-identity-avatar>${escapeHtml(p.avatar)}</span><span class="identity__level" data-identity-level>${prog.level}</span></span>
      <span class="identity__text"><span class="identity__name" data-identity-name>${escapeHtml(p.name)}</span><span class="identity__meta" data-identity-rank>Level ${prog.level} · ${prog.rank}</span></span>
    </a>
    <div class="xpwrap"><div class="xpbar"><div data-xpbar style="width:${prog.pct}%"></div></div><div class="xpbar__text" data-xptext>${fmtNum(prog.into)} / ${fmtNum(prog.needed)} XP to level ${prog.level + 1}</div></div>
    ${NAV.map(group => `<nav class="nav" aria-label="${group.label}"><div class="nav__label">${group.label}</div>
      ${group.links.map(l => `<a class="nav-link" href="${l.href}"${l.id === activeId ? ' aria-current="page"' : ""}>
        ${l.svg ? icon(l.svg) : `<span class="nav-emoji" aria-hidden="true">${l.emoji}</span>`}<span>${l.name}</span>
        ${l.isNew ? '<span class="badge badge--accent nav-new">New</span>' : ""}</a>`).join("")}</nav>`).join("")}
    <div class="sidebar__footer">
      <a class="promo promo--daily" href="${daily.game.href}" data-daily data-done="${daily.done}">
        <div class="promo__title">${icon("calendar", 16)} Daily challenge</div>
        <div class="promo__body">${daily.done ? "✅ Done for today – come back tomorrow!" : `${daily.text} · <b>+${daily.reward} XP</b>`}</div>
      </a>
      <div class="sidebar__tools">
        <button class="icon-btn theme-toggle" type="button" aria-label="Switch theme"><span class="theme-toggle__sun">${icon("sun")}</span><span class="theme-toggle__moon">${icon("moon")}</span></button>
        <button class="icon-btn" type="button" id="sound-toggle" aria-pressed="${p.sound}" aria-label="Sound effects">${icon(p.sound ? "volume" : "mute")}</button>
        ${p.streak.count > 1 ? `<span class="badge badge--warning" title="Days in a row">${icon("flame", 12)} ${p.streak.count}-day streak</span>` : ""}
      </div>
    </div>`;
  app.prepend(aside);
  aside.querySelector("#sound-toggle").onclick = e => {
    const on = Sfx.toggle();
    e.currentTarget.setAttribute("aria-pressed", String(on));
    e.currentTarget.innerHTML = icon(on ? "volume" : "mute");
  };
  window.CSTheme?.sync();

  if (main) {
    const footer = document.createElement("footer");
    footer.className = "legal-footer";
    footer.innerHTML = `<p class="legal-footer__line">Revision games for OCR GCSE (9–1) Computer Science J277. Not affiliated with or endorsed by OCR.</p>
      <div class="legal-footer__links"><a href="spec.html">Specification map</a><a href="learn.html">Python lessons</a><a href="teacher.html">For teachers</a></div>`;
    main.append(footer);
  }

  // A student signed in to a class uses their class name.
  Api.me().then(me => {
    if (me.role === "student" && me.user && p.name.startsWith("Player ")) {
      p.name = me.user.name;
      Profile.save();
      Arcade._refreshIdentity();
    }
  });
}

// ---------------------------------------------------------------------------
// Modal dialogs (Shift One .modal). Resolves with the clicked action's value.
// ---------------------------------------------------------------------------
function openModal({ title, sub = "", body = "", actions = [{ label: "OK", value: true, primary: true }], onOpen } = {}) {
  return new Promise(resolve => {
    const previous = document.activeElement;
    const wrap = document.createElement("div");
    wrap.className = "modal is-open";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.setAttribute("aria-labelledby", "modal-title");
    wrap.innerHTML = `<form class="modal__box" method="dialog" novalidate>
      <div class="modal__title" id="modal-title">${title}</div>
      ${sub ? `<div class="modal__sub">${sub}</div>` : ""}
      ${body ? `<div class="modal__body">${body}</div>` : ""}
      <div class="field__error mt-1" data-modal-error role="alert"></div>
      <div class="modal__actions">${actions.map((a, i) => `<button type="${a.primary ? "submit" : "button"}" class="btn ${a.primary ? "btn--primary" : a.danger ? "btn--danger" : "btn--secondary"}" data-i="${i}">${a.label}</button>`).join("")}</div>
    </form>`;
    document.body.append(wrap);
    const form = wrap.querySelector("form");
    const close = value => {
      wrap.remove();
      document.removeEventListener("keydown", onKey);
      previous?.focus?.();
      resolve(value);
    };
    const run = async action => {
      if (!action.onClick) return close(action.value);
      const err = wrap.querySelector("[data-modal-error]");
      err.textContent = "";
      try {
        const result = await action.onClick(form);
        if (result !== false) close(result === undefined ? action.value : result);
      } catch (e) { err.textContent = e.message; }
    };
    const onKey = e => { if (e.key === "Escape") close(null); };
    document.addEventListener("keydown", onKey);
    wrap.addEventListener("mousedown", e => { if (e.target === wrap) close(null); });
    wrap.querySelectorAll("[data-i]").forEach(b => { if (b.type === "button") b.onclick = () => run(actions[Number(b.dataset.i)]); });
    form.onsubmit = e => { e.preventDefault(); run(actions.find(a => a.primary)); };
    onOpen?.(form);
    (form.querySelector("input, textarea, select") || form.querySelector(".btn--primary"))?.focus();
  });
}

function confirmDialog(title, sub, label = "Delete") {
  return openModal({ title, sub, actions: [{ label: "Cancel", value: false }, { label, value: true, danger: true }] });
}

function timeAgo(ms) {
  const s = Math.round((Date.now() - ms) / 1000);
  if (s < 60) return "just now";
  const m = Math.round(s / 60); if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60); if (h < 24) return `${h} hr ago`;
  const d = Math.round(h / 24); if (d < 30) return `${d} day${d === 1 ? "" : "s"} ago`;
  return new Date(ms).toLocaleDateString("en-GB");
}
