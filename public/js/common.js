// Shared by every page (after catalog.js): hydrates the server-rendered Shift One sidebar,
// and provides the player profile (XP, levels,
// badges, streaks, daily challenge), sound effects, confetti, toasts and helpers.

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
// Shows a feedback panel. `kind` is true (good), false (bad), or one of "good", "bad", "info", "warn",
// "neutral". The panel draws its own icon, so a leading emoji in `html` is dropped.
function showFeedback(el, kind, html) {
  el.className = "feedback show " + (typeof kind === "string" ? kind : kind ? "good" : "bad");
  el.innerHTML = String(html).replace(/^\s*(?:\p{Extended_Pictographic}[\uFE0F\u200D]*)+\s*/u, "");
}
function hideFeedback(el) { el.className = "feedback"; el.innerHTML = ""; }
const todayKey = (d = new Date()) => d.toLocaleDateString("en-CA");
const fmtNum = n => Number(n).toLocaleString("en-GB");
const cssVar = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

// ---------------------------------------------------------------------------
// Player profile (kept in this browser)
// ---------------------------------------------------------------------------
const PROFILE_KEY = "csgame-profile";
// Whether this browser had been here before this page (the profile is made on someone's first visit).
const WAS_HERE_BEFORE = (() => { try { return localStorage.getItem(PROFILE_KEY) !== null; } catch { return false; } })();
const Profile = (() => {
  let data;
  function fresh() {
    return {
      v: 1, name: "Player " + randInt(100, 999), avatar: pick(AVATARS.slice(0, 20)), xp: 0,
      badges: {}, games: {}, bestCombo: 0, streak: { count: 0, last: "" }, daily: { date: "", done: false },
      quests: { date: "", progress: {}, done: [], played: [], bonus: false },
      stats: {}, exam: {}, sound: true, created: Date.now(),
    };
  }
  // Fills in anything missing, e.g. from a profile saved by an older version or a partial copy from the server.
  function complete(p) {
    const base = fresh();
    return {
      ...base, ...p, avatar: p.avatar || base.avatar, badges: { ...p.badges }, games: { ...p.games }, stats: { ...p.stats }, exam: { ...p.exam },
      streak: { ...base.streak, ...p.streak }, daily: { ...base.daily, ...p.daily },
      quests: { ...base.quests, ...p.quests },
    };
  }
  function load() {
    try { data = JSON.parse(localStorage.getItem(PROFILE_KEY)); } catch { data = null; }
    if (data && data.v === 1) data = complete(data);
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
    // Saving also queues a sync to the player's account, if they're signed in.
    save(sync = true) {
      try { localStorage.setItem(PROFILE_KEY, JSON.stringify(Profile.get())); } catch {}
      if (sync) window.CSAccount?.schedule();
    },
    replace(profile, { sync = true } = {}) { data = complete(profile); Profile.save(sync); },
    reset() {
      data = fresh();
      Profile.save(false);
      try { localStorage.removeItem("csgame-recent-games"); } catch {}
    },
    fresh,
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

// Today's challenge: one playable game a day, the same one the server picks (catalog.js dailyGameFor).
function dailyChallenge(date = new Date()) {
  const game = dailyGameFor(todayKey(date));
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
    // "On fire": a rising run; and the fizzle when the streak ends.
    fever: () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, 0.09, { type: "square", vol: 0.04, when: i * 0.05 })),
    fizzle: () => { tone(600, 0.35, { type: "triangle", vol: 0.05, slide: 150 }); noise(0.25, 0.03); },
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
// A toast. Options: icon (an ICONS name), kind ("success", "error", "reward" for XP, badges and
// bests, or "info"), ms. An old `emoji` option is mapped to a matching icon.
// While a round ends, its rewards (badges, a new level, quests, a new best, the daily challenge) are
// gathered and shown on the results screen, instead of piling up as toasts on top of it. A game that
// has no results screen gets them as toasts after all, a moment later.
const RewardTray = {
  items: null, el: null, timer: 0,
  open() {
    if (this.items) return;
    this.items = []; this.el = null;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.release(), 900);
  },
  // Called by toast(): true if the reward was taken.
  take(message, iconName) {
    if (!this.items) return false;
    const item = { message, iconName };
    this.items.push(item);
    if (this.el) this.el.append(this.chip(item, this.items.length - 1));
    return true;
  },
  chip({ message, iconName }, i) {
    const li = document.createElement("li");
    li.className = "reward-chip";
    li.style.setProperty("--i", i);
    li.innerHTML = `<span class="reward-chip__icon" aria-hidden="true">${icon(iconName || "star", 15)}</span><span>${message}</span>`;
    return li;
  },
  // The results screen takes what has been gathered, and anything that arrives in the next moment.
  attach(list) {
    if (!this.items) return;
    this.el = list;
    this.items.forEach((item, i) => list.append(this.chip(item, i)));
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.close(), 2500);
  },
  release() {
    const items = this.items || [];
    const attached = Boolean(this.el);
    this.close();
    if (!attached) items.forEach((item, i) => setTimeout(() => toast(item.message, { icon: item.iconName, kind: "reward", ms: 4500 }), i * 350));
  },
  close() { clearTimeout(this.timer); this.items = null; this.el = null; },
};

function toast(message, { icon: iconName, emoji, kind = "success", ms = 3600 } = {}) {
  const fromEmoji = {
    "🏆": ["trophy", "reward"], "📅": ["calendar-check", "reward"], "🚀": ["star", "reward"], "🎓": ["school", "reward"],
    "🎉": ["star", "reward"], "🔥": ["flame", "reward"], "📋": ["copy"], "🔑": ["key"], "💾": ["check"], "🧹": ["reset"],
    "🌊": ["shield-wall", "info"], "🛡️": ["shield-check"], "✅": ["check"],
  }[emoji];
  if (!iconName && fromEmoji) {
    iconName = fromEmoji[0];
    if (fromEmoji[1] && kind === "success") kind = fromEmoji[1];
  }
  iconName ||= kind === "error" ? "alert" : kind === "info" ? "info" : "check";
  if (kind === "reward" && RewardTray.take(message, iconName)) return;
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
  el.innerHTML = `<span class="toast__icon" aria-hidden="true">${icon(iconName, 16)}</span><span class="toast__text">${message}</span>`;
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
      err.data = data;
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

// ---------------------------------------------------------------------------
// This week: the XP earned since Monday (profile.week), towards a weekly goal the player picks
// (profile.goal), and the days they played. The class league on /leaderboard ranks by it, and
// goals.js draws the "This week" card. weekKey() is in progress-merge.js.
// ---------------------------------------------------------------------------
const Weekly = {
  GOALS: [
    [250, "Light", "A game or two a week"],
    [500, "Regular", "A little most days"],
    [1000, "Serious", "Revising every day"],
    [2000, "Exam mode", "Going all out before the exams"],
  ],
  DEFAULT: 500,
  BONUS: 100,
  id: () => weekKey(todayKey()),
  // This week's record, or an empty one when the saved week is an old one.
  get(p = Profile.get()) {
    const id = Weekly.id();
    return p.week && p.week.id === id ? { xp: 0, done: false, days: [], ...p.week } : { id, xp: 0, done: false, days: [] };
  },
  goal: (p = Profile.get()) => Number(p.goal) || Weekly.DEFAULT,
  // Adds XP to this week. Returns true the moment the goal is met.
  add(p, amount) {
    if (!(amount > 0)) return false;
    const w = Weekly.get(p);
    w.xp = (Number(w.xp) || 0) + amount;
    w.days = [...new Set([...(w.days || []), todayKey()])].sort();
    p.week = w;
    if (!w.done && w.xp >= Weekly.goal(p)) { w.done = true; return true; }
    return false;
  },
  celebrate() {
    toast(`Weekly goal reached: <b>+${Weekly.BONUS} XP</b> bonus`, { icon: "target", kind: "reward", ms: 5000 });
    Sfx.play("fever");
    confetti();
    Arcade.xp(Weekly.BONUS);
    Arcade._emit("goal", {});
  },
};

// ---------------------------------------------------------------------------
// Accounts: a signed-in player's progress is saved to their account, so it follows them to any
// computer. The server puts their saved copy in the page (#account-data) for us to reconcile.
// ---------------------------------------------------------------------------
const LESSONS_KEY = "csgame-lessons";
const Account = (() => {
  const el = document.getElementById("account-data");
  const data = el ? JSON.parse(el.textContent) : null;
  let timer = null;
  const readLessons = () => { try { return JSON.parse(localStorage.getItem(LESSONS_KEY)) || {}; } catch { return {}; } };
  const writeLessons = v => { try { localStorage.setItem(LESSONS_KEY, JSON.stringify(v || {})); } catch {} };
  const withoutOwner = ({ owner, ...rest }) => rest;
  const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

  // Brings this browser's copy into step with whoever is signed in. Returns true if the account
  // needs updating. On shared computers, one student's progress is never shown to the next.
  function reconcile() {
    const local = Profile.get();
    if (!data) {
      // An offline copy of a page (sw.js) never carries an account, so it isn't a sign-out: keep the
      // progress, and it syncs to the account the next time they open a page online.
      if (local.owner && !document.body.hasAttribute("data-offline-copy")) { Profile.reset(); writeLessons({}); }
      return false;
    }
    const localLessons = readLessons();
    let profile, lessons;
    if (local.owner === data.id) {
      profile = mergeProfiles(data.profile, local);
      lessons = mergeLessons(data.lessons, localLessons) || {};
    } else if (!local.owner && !data.profile) {
      // A brand-new account keeps whatever they played before signing up.
      profile = local;
      lessons = localLessons;
    } else {
      profile = data.profile || Profile.fresh();
      lessons = data.lessons || {};
    }
    profile = { ...profile, owner: data.id };
    if (!profile.name || String(profile.name).startsWith("Player ")) profile.name = data.name;
    // Keep the avatar saved on the account rather than picking a random one.
    if (!profile.avatar && data.avatar) profile.avatar = data.avatar;
    Profile.replace(profile, { sync: false });
    writeLessons(lessons);
    return !same(withoutOwner(profile), data.profile) || !same(lessons, data.lessons || {});
  }

  async function push({ reset = false, keepalive = false } = {}) {
    clearTimeout(timer);
    timer = null;
    if (!data) return;
    try {
      const res = await fetch("/api/account/progress", {
        method: "PUT", credentials: "same-origin", keepalive,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile: withoutOwner(Profile.get()), lessons: readLessons(), reset }),
      });
      if (!res.ok || keepalive) return;
      // Pick up anything saved from another computer in the meantime.
      const saved = await res.json();
      if (saved.profile) Profile.replace({ ...mergeProfiles(saved.profile, Profile.get()), owner: data.id }, { sync: false });
      if (saved.lessons) writeLessons(mergeLessons(saved.lessons, readLessons()));
    } catch {}
  }

  return {
    signedIn: Boolean(data),
    id: data?.id ?? null,
    username: data?.username ?? null,
    reconcile,
    push,
    readLessons,
    writeLessons,
    schedule() {
      if (!data) return;
      clearTimeout(timer);
      timer = setTimeout(push, 1500);
    },
    flush() { if (timer) push({ keepalive: true }); },
    async resetProgress() {
      Profile.replace({ ...Profile.fresh(), owner: data?.id, name: Profile.get().name, avatar: Profile.get().avatar }, { sync: false });
      writeLessons({});
      await push({ reset: true });
    },
    async signOut(to = "/") {
      if (data) await push();
      try { await Api.call("POST", "/api/logout"); } catch {}
      if (data) { Profile.reset(); writeLessons({}); }
      location.href = to;
    },
  };
})();
window.CSAccount = Account;
// Save anything still waiting when the page is closed.
addEventListener("pagehide", () => Account.flush());

// ---------------------------------------------------------------------------
// Arcade: what games call to reward the player
// ---------------------------------------------------------------------------
const Arcade = {
  combo: 0,
  last: null,       // the most recent finish() on this page: { gameId, score, prevBest, best, roundStars, bestStars, prevStars, record, at, shown }
  _listeners: {},

  on(type, fn) { (Arcade._listeners[type] ??= []).push(fn); },
  _emit(type, data) { for (const fn of Arcade._listeners[type] || []) { try { fn(data); } catch (err) { console.error(err); } } },

  xp(amount, anchor) {
    if (!amount) return;
    const p = Profile.get();
    const before = Levels.levelOf(p.xp);
    p.xp += Math.round(amount);
    Arcade._touchStreak();
    const goalMet = Weekly.add(p, Math.round(amount));
    Profile.save();
    Arcade._floatXp(amount, anchor);
    const after = Levels.levelOf(p.xp);
    if (after > before) Arcade._levelUp(after);
    Arcade._refreshIdentity();
    Arcade._emit("xp", { amount: Math.round(amount) });
    if (goalMet) Weekly.celebrate();
  },

  // A short vibration on phones that have one, as long as sound is on (the same switch: it's feedback).
  // kind is "hit", "fever" or "miss". In the iPhone app, Arcade.haptic (set by pwa.js) uses the
  // phone's own haptics instead, since Safari can't vibrate.
  BUZZ: { hit: 12, fever: [12, 40, 12, 40, 24], miss: [30, 50, 30] },
  haptic: null,
  buzz(kind) {
    try {
      if (!Profile.get().sound) return;
      if (Arcade.haptic) return Arcade.haptic(kind);
      if (navigator.vibrate && matchMedia("(pointer: coarse)").matches) navigator.vibrate(Arcade.BUZZ[kind] ?? kind);
    } catch {}
  },

  // A correct answer: sound, XP and the combo counter. From 10 in a row you're "on fire": XP counts double.
  FEVER: 10,
  hit(xp = 5, anchor) {
    Arcade.combo++;
    const p = Profile.get();
    if (Arcade.combo > (p.bestCombo || 0)) p.bestCombo = Arcade.combo;
    if (Arcade.combo === 10) Arcade.unlock("combo-10");
    if (Arcade.combo === 25) Arcade.unlock("combo-25");
    Sfx.play(Arcade.combo === Arcade.FEVER ? "fever" : Arcade.combo >= 5 && Arcade.combo % 5 === 0 ? "combo" : "correct");
    Arcade.buzz(Arcade.combo === Arcade.FEVER ? "fever" : "hit");
    Arcade.xp(Arcade.combo >= Arcade.FEVER ? xp * 2 : xp, anchor);
    Arcade._showCombo();
    Arcade._emit("hit", { combo: Arcade.combo, anchor });
  },

  miss(el) {
    const was = Arcade.combo;
    Arcade.combo = 0;
    Sfx.play(was >= Arcade.FEVER ? "fizzle" : "wrong");
    Arcade.buzz("miss");
    Arcade._emit("miss", { combo: was });
    Arcade._showCombo();
    const target = el || document.querySelector(".main .card");
    if (target) { target.classList.remove("shake"); void target.offsetWidth; target.classList.add("shake"); }
  },

  // A game calls this just before a round ends (before unlocking a badge for it), so that badge joins
  // the rest of the round's rewards on the results screen. finish() opens it too.
  endingRound() { RewardTray.open(); },

  unlock(id) {
    const p = Profile.get();
    if (p.badges[id]) return false;
    const badge = BADGES.find(b => b.id === id);
    if (!badge) return false;
    p.badges[id] = Date.now();
    Profile.save();
    Sfx.play("badge");
    toast(`Badge unlocked: <b>${badge.name}</b>`, { icon: badge.svg, kind: "reward", ms: 4500 });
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
    // Endless games never call finish(), so this is where they count as played.
    if (!(Arcade._played ??= new Set()).has(gameId)) { Arcade._played.add(gameId); Arcade._emit("played", { gameId }); }
    const p = Profile.get();
    const g = (p.games[gameId] ??= { best: 0, plays: 0 });
    if (!g.plays) {
      g.plays = 1;
      Profile.save();
      Arcade.unlock("first-steps");
      if (playableGames().every(x => p.games[x.id]?.plays)) Arcade.unlock("explorer");
    }
    const prevBest = g.best || 0;
    if (saveBest(gameId, score)) {
      const prevStars = starsFor(gameId, prevBest), bestStars = starsFor(gameId, score);
      if (bestStars > prevStars) Arcade._emit("stars", { gameId, prevStars, bestStars, score, endless: true });
      // The moment an endless game passes the old best (once a page).
      if (prevBest > 0 && !(Arcade._passedBest ??= new Set()).has(gameId)) { Arcade._passedBest.add(gameId); Arcade._emit("best", { gameId, score, prevBest }); }
    }
    Arcade._checkDaily(gameId, score);
  },

  // Call when a round or game ends. Returns { record, best, stars } (stars: 0–3 for this round).
  finish(gameId, score, { xp = 0 } = {}) {
    RewardTray.open();
    const p = Profile.get();
    const g = (p.games[gameId] ??= { best: 0, plays: 0 });
    g.plays++;
    const prevBest = g.best || 0;
    const record = score > g.best && score > 0;
    const firstTime = g.plays === 1 && g.best === 0;
    if (record) g.best = score;
    Profile.save();
    Arcade.unlock("first-steps");
    if (playableGames().every(x => p.games[x.id]?.plays)) Arcade.unlock("explorer");
    const hour = new Date().getHours();
    if (hour >= 21) Arcade.unlock("night-owl");
    if (hour < 8) Arcade.unlock("early-bird");
    if (xp) Arcade.xp(xp);
    if (record && !firstTime) {
      Sfx.play("win");
      confetti();
      toast(`New personal best: <b>${fmtNum(score)}</b>`, { icon: "trophy", kind: "reward" });
    }
    Arcade._checkDaily(gameId, score);
    const result = {
      gameId, score, prevBest, best: g.best, record, firstTime,
      roundStars: starsFor(gameId, score), prevStars: starsFor(gameId, prevBest), bestStars: starsFor(gameId, g.best),
      at: Date.now(), shown: false,
    };
    Arcade.last = result;
    Arcade._emit("finish", result);
    if (result.bestStars > result.prevStars) Arcade._emit("stars", { gameId, prevStars: result.prevStars, bestStars: result.bestStars, score });
    return { record, best: g.best, stars: result.roundStars };
  },

  _checkDaily(gameId, score) {
    const d = dailyChallenge();
    if (d.done || d.game.id !== gameId || score < d.target) return;
    const p = Profile.get();
    p.daily = { date: todayKey(), done: true };
    Profile.save();
    Arcade.unlock("daily-1");
    Arcade._emit("daily", { gameId });
    toast(`Today's challenge complete: <b>+${d.reward} XP</b>`, { icon: "calendar-check", kind: "reward", ms: 5000 });
    confetti();
    Arcade.xp(d.reward);
    document.querySelectorAll("[data-daily]").forEach(el => el.dataset.done = "true");
    Arcade._refreshDaily();
  },

  // The daily-challenge card in the sidebar.
  _refreshDaily() {
    const promo = document.querySelector("[data-daily-promo]");
    if (!promo) return;
    const daily = dailyChallenge();
    promo.href = daily.game.href;
    promo.dataset.topic = daily.game.topic;
    promo.dataset.done = String(daily.done);
    promo.querySelector("[data-daily-icon]").innerHTML = icon(daily.done ? "check" : daily.game.svg, 16);
    promo.querySelector("[data-daily-text]").textContent = daily.done ? "Today's challenge complete" : `${daily.text} · +${daily.reward} XP`;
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
    toast(rank !== Levels.rankOf(level - 1) ? `<b>Level ${level}!</b> New rank: <b>${rank}</b>` : `<b>Level ${level}</b> reached`, { icon: "star", kind: "reward", ms: 5000 });
    if (level >= 5) Arcade.unlock("level-5");
    if (level >= 10) Arcade.unlock("level-10");
    if (level >= 20) Arcade.unlock("level-20");
  },

  // Fills in the player's name, avatar, level and XP wherever a page shows them. A signed-in
  // teacher's sidebar has none of these hooks, so it is left as the server drew it.
  _refreshIdentity() {
    const p = Profile.get();
    const prog = Levels.progress(p.xp);
    const guest = !Account.signedIn;
    const rank = `Level ${prog.level} · ${prog.rank}`;
    document.querySelectorAll("[data-identity-level]").forEach(el => el.textContent = prog.level);
    document.querySelectorAll("[data-identity-rank]").forEach(el => el.textContent = rank);
    // The sidebar: a guest who hasn't played or named themselves is just "Guest".
    document.querySelectorAll("[data-identity-meta]").forEach(el => el.textContent = guest && !p.xp ? "Not signed in" : rank);
    document.querySelectorAll("[data-identity-name]").forEach(el => el.textContent = guest && /^Player \d+$/.test(p.name) ? "Guest" : p.name);
    document.querySelectorAll("[data-identity-avatar]").forEach(el => el.textContent = p.avatar);
    document.querySelectorAll("[data-xpwrap]").forEach(el => el.classList.toggle("hidden", !p.xp));
    document.querySelectorAll("[data-xpbar]").forEach(el => el.style.width = prog.pct + "%");
    document.querySelectorAll("[data-xptext]").forEach(el => el.textContent = `${fmtNum(prog.needed - prog.into)} XP to level ${prog.level + 1}`);
  },
};

// ---------------------------------------------------------------------------
// Game tiles (views/partials/game-tile.ejs) and the end-of-round results panel
// ---------------------------------------------------------------------------
// The same markup as the game-tile partial, for lists drawn in the browser.
function gameTileHTML(g) {
  const soon = g.ready === false;
  return `<a class="game-tile${soon ? " game-tile--soon" : ""}" href="${g.href}" data-topic="${g.topic}" data-game="${g.id}" data-cat="${g.cat}">
  <span class="game-tile__cover" style="--cover-hue: ${coverHue(g)}deg" aria-hidden="true"><span class="game-tile__art">${icon(g.svg, 24)}</span><span class="game-tile__ghost">${icon(g.svg, 104)}</span></span>
  <span class="icon-tile" aria-hidden="true">${icon(g.svg, 22)}</span>
  <span class="game-tile__name">${escapeHtml(g.name)}</span>
  <span class="game-tile__blurb">${escapeHtml(g.blurb)}</span>
  <span class="game-tile__foot"><span class="spec-tag" title="${escapeHtml(specTitle(g))}">${escapeHtml(specLabel(g))}</span><span class="game-tile__type">${soon ? "Coming soon" : g.cat}</span><span class="game-tile__stars" data-tile-stars="${g.id}"></span><span class="game-tile__best" data-best="${g.id}">${bestHTML(g.id)}</span></span>
</a>`;
}
const bestHTML = id => (getBest(id) ? `${icon("trophy", 12)}<span>Best ${fmtNum(getBest(id))}</span>` : "");

// Three stars, `count` of them lit. With animate, they pop in one after another.
function starRowHTML(count, { size = 16, animate = false } = {}) {
  return `<span class="stars${animate ? " stars--animate" : ""}" role="img" aria-label="${count} of 3 stars">${[0, 1, 2].map(i =>
    `<span class="stars__star${i < count ? " is-on" : ""}" style="--i:${i}">${icon("star", size)}</span>`).join("")}</span>`;
}

// What to aim for next, after a round: the next star, or a best score to beat.
function nextGoalText({ gameId, score, prevBest, best, roundStars, record }) {
  const targets = starTargets(gameId) || [];
  const parts = [];
  if (record && prevBest) parts.push(`New personal best, ${fmtNum(score - prevBest)} more than before.`);
  else if (record) parts.push("Your first score in this game.");
  if (roundStars >= 3) parts.push("Three stars: a top-class round.");
  else if (targets[roundStars]) parts.push(`Score ${fmtNum(targets[roundStars])} for ${roundStars + 1} star${roundStars ? "s" : ""}.`);
  if (!record && best > score) parts.push(`Your best is ${fmtNum(best)}.`);
  return parts.join(" ");
}

// Counts the numbers in stat values up from zero (skipped for reduced motion).
function countUp(root) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  root.querySelectorAll("[data-count]").forEach(el => {
    const m = /^(\D*)([\d,]+)(.*)$/.exec(el.textContent);
    if (!m) return;
    const target = Number(m[2].replace(/,/g, ""));
    if (!target || target < 10) return;
    const start = performance.now(), ms = 700;
    (function step(t) {
      const k = Math.min(1, (t - start) / ms), eased = 1 - Math.pow(1 - k, 3);
      el.textContent = m[1] + fmtNum(Math.round(target * eased)) + m[3];
      if (k < 1) requestAnimationFrame(step);
    })(start);
  });
}

// Fills in the best score on every game tile, and wires any game-filter (All · Paper 1 · Paper 2 · Mixed).
// Runs on every page; call it again after drawing tiles yourself.
function initGameTiles(root = document) {
  root.querySelectorAll(".game-tile__best[data-best]").forEach(el => { el.innerHTML = bestHTML(el.dataset.best); });
  root.querySelectorAll("[data-tile-stars]").forEach(el => { el.innerHTML = starRowHTML(starsFor(el.dataset.tileStars, getBest(el.dataset.tileStars)), { size: 12 }); });
  root.querySelectorAll("[data-game-filter]").forEach(bar => {
    if (bar.dataset.wired) return;
    bar.dataset.wired = "true";
    bar.addEventListener("click", e => {
      const button = e.target.closest("[data-topic-filter]");
      const grid = document.getElementById(bar.dataset.gameFilter);
      if (!button || !grid) return;
      const topic = button.dataset.topicFilter;
      bar.querySelectorAll("[data-topic-filter]").forEach(b => b.setAttribute("aria-pressed", String(b === button)));
      grid.querySelectorAll(".game-tile").forEach(tile => { tile.hidden = topic !== "all" && tile.dataset.topic !== topic; });
    });
  });
}

// The end of a round, the same in every game. Draws into `el` (and shows it):
//   renderResults(el, {
//     title: "Round over",                       // no emoji, no exclamation mark unless it's a celebration
//     summary: "You answered 12 of 15 correctly.", // optional, may contain <b>
//     stats: [["Score", "1,340", "New best"], ["Accuracy", "80%"], ["Best", "1,340"]], // [label, value, meta?]
//     actions: [{ label: "Play again", primary: true, onClick }, { label: "All games", href: "/#games" }],
//   })
// Returns the panel element. Values are text; labels are escaped.
// mood: how Bit looks above the results ("cheer", "happy" or "think"). A game's results pick it from
// the round's stars; exam practice passes its own.
function renderResults(el, { title, summary = "", stats = [], actions = [{ label: "All games", href: "/#games" }], mood } = {}) {
  el.classList.remove("hidden");
  el.hidden = false;
  // A game that has just called Arcade.finish gets its stars and next goal here.
  const last = Arcade.last && !Arcade.last.shown && Date.now() - Arcade.last.at < 5000 ? Arcade.last : null;
  if (last) last.shown = true;
  const face = mood || (last ? (last.roundStars >= 3 ? "cheer" : last.roundStars ? "happy" : "think") : "happy");
  el.innerHTML = `<div class="results">
    <div class="results__bit">${mascot({ mood: face, size: 64 })}</div>
    ${last ? `<div class="results__stars">${starRowHTML(last.roundStars, { size: 34, animate: true })}</div>` : ""}
    <h2 class="results__title">${escapeHtml(title)}</h2>
    ${summary ? `<p class="results__summary">${summary}</p>` : ""}
    ${last ? `<p class="results__goal">${escapeHtml(nextGoalText(last))}</p>` : ""}
    <ul class="results__rewards" data-results-rewards aria-label="Rewards"></ul>
    <div class="results__extra" data-results-extra></div>
    ${stats.length ? `<div class="stat-strip results__stats" style="--cols:${stats.length}">${stats.map(([label, value, meta]) => `
      <div class="stat-strip__item"><div class="stat-strip__label">${escapeHtml(label)}</div><div class="stat-strip__value" data-count>${escapeHtml(value)}</div>${meta ? `<div class="stat-strip__meta">${escapeHtml(meta)}</div>` : ""}</div>`).join("")}
    </div>` : ""}
    <div class="results__actions">${actions.map((a, i) => a.href
      ? `<a class="btn ${a.primary ? "btn--primary" : "btn--secondary"}" href="${a.href}">${escapeHtml(a.label)} ${icon("arrow", 16)}</a>`
      : `<button type="button" class="btn ${a.primary ? "btn--primary" : "btn--secondary"}" data-result-action="${i}">${a.icon ? icon(a.icon, 16) + " " : ""}${escapeHtml(a.label)}</button>`).join("")}</div>
  </div>`;
  el.querySelectorAll("[data-result-action]").forEach(b => { b.onclick = () => actions[Number(b.dataset.resultAction)].onClick?.(); });
  el.querySelector(".btn--primary")?.focus({ preventScroll: true });
  RewardTray.attach(el.querySelector("[data-results-rewards]"));
  if (last?.roundStars >= 3) el.firstElementChild.classList.add("results--gold");
  // Bring the results into view if the round ended with them off screen.
  // (Clear of the phone header and the combo counter.)
  const top = el.getBoundingClientRect().top;
  if (top < 72 || top > innerHeight * 0.6) {
    scrollTo({ top: Math.max(0, scrollY + top - 96), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  countUp(el);
  if (last) {
    // A soft tick for each star as it lands.
    for (let i = 0; i < last.roundStars; i++) setTimeout(() => Sfx.play(i === 2 ? "combo" : "click"), 260 + i * 220);
    Arcade._emit("results", { el: el.firstElementChild, result: last });
  }
  return el.firstElementChild;
}

// ---------------------------------------------------------------------------
// Bit, the mascot (drawn by mascot() in catalog.js). Pressing Bit shows a joke or a fact in a
// speech bubble, a new one each press; its eyes follow the pointer.
// ---------------------------------------------------------------------------
let bitLine = randInt(0, BIT_LINES.length - 1);
document.addEventListener("click", e => {
  const bit = e.target.closest("[data-mascot]");
  document.querySelectorAll(".mascot-bubble").forEach(b => { if (!bit || !bit.contains(b)) b.remove(); });
  if (!bit) return;
  e.preventDefault();
  bit.querySelector(".mascot-bubble")?.remove();
  const bubble = document.createElement("span");
  bubble.className = "mascot-bubble";
  bubble.setAttribute("role", "status");
  bubble.innerHTML = BIT_LINES[bitLine++ % BIT_LINES.length];
  if (Arcade.stat("bit-jokes") >= 10) Arcade.unlock("joker");
  bit.append(bubble);
  // Below Bit when there isn't room above.
  if (bit.getBoundingClientRect().top < bubble.offsetHeight + 24) bubble.classList.add("mascot-bubble--below");
  bit.classList.remove("is-poked");
  void bit.offsetWidth;
  bit.classList.add("is-poked");
  Sfx.play("click");
  clearTimeout(bit._bubbleTimer);
  bit._bubbleTimer = setTimeout(() => bubble.remove(), 7000);
});
document.addEventListener("keydown", e => { if (e.key === "Escape") document.querySelectorAll(".mascot-bubble").forEach(b => b.remove()); });
let bitFrame = 0;
document.addEventListener("pointermove", e => {
  if (bitFrame || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  bitFrame = requestAnimationFrame(() => {
    bitFrame = 0;
    document.querySelectorAll(".mascot__face").forEach(face => {
      const r = face.ownerSVGElement.getBoundingClientRect();
      if (!r.width || r.bottom < 0 || r.top > innerHeight) return;
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1;
      const reach = Math.min(1, d / 300) * 3.5;
      face.style.transform = `translate(${((dx / d) * reach).toFixed(2)}px, ${((dy / d) * reach).toFixed(2)}px)`;
    });
  });
}, { passive: true });

// ---------------------------------------------------------------------------
// App shell: the sidebar is rendered by the server; fill in this player's details,
// and run the mobile menu (at 900px and below the sidebar is a header with a drawer).
// ---------------------------------------------------------------------------
function initChrome() {
  const p = Profile.get();
  Arcade._refreshIdentity();

  Arcade._refreshDaily();

  const sound = document.getElementById("sound-toggle");
  if (sound) {
    const show = on => {
      sound.setAttribute("aria-pressed", String(on));
      sound.title = on ? "Sound effects on" : "Sound effects off";
      sound.innerHTML = icon(on ? "volume" : "mute");
    };
    show(p.sound);
    sound.onclick = () => show(Sfx.toggle());
  }
  const streak = document.querySelector("[data-streak]");
  if (streak && p.streak.count > 1) {
    streak.innerHTML = `${icon("flame", 14)} ${p.streak.count}-day streak`;
    streak.classList.remove("hidden");
  }
  window.CSTheme?.sync();
  document.querySelectorAll("[data-sign-out]").forEach(b => b.addEventListener("click", e => { e.preventDefault(); Account.signOut(); }));

  // Recently played: the last three games opened in this browser (not the one you're on).
  const page = document.body.dataset.page;
  let recent = [];
  try { recent = JSON.parse(localStorage.getItem("csgame-recent-games")) || []; } catch {}
  if (!Array.isArray(recent)) recent = [];
  if (GAMES.some(g => g.id === page)) {
    recent = [page, ...recent.filter(id => id !== page)].slice(0, 4);
    try { localStorage.setItem("csgame-recent-games", JSON.stringify(recent)); } catch {}
  }
  const recentNav = document.querySelector("[data-recent-games]");
  const recentGames = recent.filter(id => id !== page).map(id => GAMES.find(g => g.id === id)).filter(Boolean).slice(0, 3);
  if (recentNav && recentGames.length) {
    recentNav.insertAdjacentHTML("beforeend", recentGames.map(g =>
      `<a class="nav-link nav-link--game" href="${g.href}" data-topic="${g.topic}"><span class="icon-tile icon-tile--nav" aria-hidden="true">${icon(g.svg, 14)}</span><span>${escapeHtml(g.name)}</span></a>`).join(""));
    recentNav.classList.remove("hidden");
  }

  // The best-score badge in an old-style page head shows only once there is a best to show.
  const bestBadge = document.querySelector("[data-best-badge]");
  const bestValue = bestBadge?.querySelector("#best");
  if (bestValue) {
    const sync = () => bestBadge.classList.toggle("hidden", !/[1-9]/.test(bestValue.textContent));
    new MutationObserver(sync).observe(bestValue, { childList: true, characterData: true, subtree: true });
    sync();
  }

  initGameTiles();
  initNavDrawer();
}

// The mobile menu: the button in the header opens the rest of the sidebar as a drawer.
// Escape, the scrim, a link or the button again closes it; focus stays inside while it's open.
function initNavDrawer() {
  const sidebar = document.querySelector("[data-sidebar]");
  const toggle = sidebar?.querySelector("[data-nav-toggle]");
  const menu = document.getElementById("sidebar-menu");
  if (!sidebar || !toggle || !menu) return;
  const scrim = document.querySelector("[data-nav-scrim]");
  const main = document.getElementById("main");
  const narrow = matchMedia("(max-width: 900px)");
  let open = false;
  const focusables = () => [...sidebar.querySelectorAll("a[href], button:not([disabled]), input, select")].filter(el => el.offsetParent !== null);

  function setOpen(state, { returnFocus = true } = {}) {
    if (state === open) return;
    open = state;
    sidebar.classList.toggle("is-open", state);
    scrim?.classList.toggle("is-open", state);
    document.documentElement.classList.toggle("nav-open", state);
    toggle.setAttribute("aria-expanded", String(state));
    toggle.setAttribute("aria-label", state ? "Close menu" : "Menu");
    if (main) main.inert = state;
    if (state) (menu.querySelector('.nav-link[aria-current="page"]') || menu.querySelector("a[href], button"))?.focus();
    else if (returnFocus) toggle.focus();
  }

  toggle.addEventListener("click", () => setOpen(!open));
  scrim?.addEventListener("click", () => setOpen(false));
  menu.addEventListener("click", e => { if (e.target.closest("a[href]")) setOpen(false, { returnFocus: false }); });
  document.addEventListener("keydown", e => {
    if (!open) return;
    if (e.key === "Escape") { e.preventDefault(); setOpen(false); return; }
    if (e.key !== "Tab") return;
    const items = focusables();
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  narrow.addEventListener("change", () => { if (!narrow.matches) setOpen(false, { returnFocus: false }); });
}

// Data the server rendered into the page for its script, if any.
function pageData() {
  const el = document.getElementById("page-data");
  return el ? JSON.parse(el.textContent) : null;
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

// Prints a sheet of HTML (login cards, an exam paper) on its own, without the page around it.
function printSheet(html, title = document.title, { landscape = false } = {}) {
  document.querySelector(".print-sheet")?.remove();
  const sheet = document.createElement("div");
  sheet.className = "print-sheet" + (landscape ? " print-sheet--landscape" : "");
  // The printed page has no margins, so browsers don't add their own header and footer (the date,
  // title and web address). The table's header and footer rows repeat on every page as the margins instead.
  sheet.innerHTML = `<table class="ps-frame"><thead><tr><td></td></tr></thead><tfoot><tr><td></td></tr></tfoot><tbody><tr><td>${html}</td></tr></tbody></table>`;
  document.body.append(sheet);
  document.documentElement.classList.add("is-printing");
  const before = document.title;
  document.title = title;
  const done = () => {
    document.documentElement.classList.remove("is-printing");
    sheet.remove();
    document.title = before;
    window.removeEventListener("afterprint", done);
  };
  window.addEventListener("afterprint", done);
  window.print();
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

// Reconcile before anything else reads the profile, then fill in the sidebar.
// ---------------------------------------------------------------------------
// What's new: the first time someone who has used CSGame before opens a page after an update (a new
// entry at the top of changelog.js), a window shows what changed. Each browser shows it once.
// ---------------------------------------------------------------------------
const SEEN_UPDATE_KEY = "csgame-seen-update";
// Not over a log-in form or an email link's page, and not on the changelog itself.
const NO_NEWS_PAGES = /^\/(login|signup|verify-email|forgot-password|reset-password|unsubscribe)\b/;
// Loads another of the site's scripts, stamped like the page's own.
function loadScript(name) {
  return new Promise(resolve => {
    const s = document.createElement("script");
    const common = document.querySelector('script[src*="/js/common.js"]');
    s.src = common ? common.src.replace("/js/common.js", `/js/${name}.js`) : `/js/${name}.js`;
    s.onload = s.onerror = () => resolve();
    document.head.append(s);
  });
}
function whatsNew() {
  const latest = document.body.dataset.update;
  let seen = null;
  try { seen = localStorage.getItem(SEEN_UPDATE_KEY); } catch { return; }
  if (!latest || (seen && seen >= latest)) return;
  const remember = () => { try { localStorage.setItem(SEEN_UPDATE_KEY, latest); } catch {} };
  // On someone's first visit nothing is new to them; on the changelog they're reading it already.
  if ((!seen && !WAS_HERE_BEFORE) || location.pathname === "/changelog") return remember();
  if (NO_NEWS_PAGES.test(location.pathname)) return;
  setTimeout(async () => {
    if (document.querySelector(".modal.is-open") || document.documentElement.classList.contains("is-printing")) return;
    if (typeof CHANGELOG === "undefined") await loadScript("changelog");
    if (typeof CHANGELOG === "undefined") return;
    const role = document.body.dataset.role;
    const forMe = item => !item.for || (item.for === "teachers" ? role === "teacher" : role !== "teacher");
    // Everything since their last visit (up to three updates); someone from before the changelog gets the latest.
    const entries = CHANGELOG.filter(e => (seen ? e.id > seen : e.id === CHANGELOG[0].id))
      .map(e => ({ ...e, items: e.items.filter(forMe) })).filter(e => e.items.length).slice(0, 3);
    remember();
    if (entries.length) showWhatsNew(entries);
  }, 900);
}
function showWhatsNew(entries) {
  const date = d => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long" });
  const item = it => `<li class="news__item"><span class="icon-tile icon-tile--sm" aria-hidden="true">${icon(it.icon, 16)}</span>
    <div><div class="news__title">${it.title}</div><div class="news__text">${it.text}</div>
    ${it.href ? `<a class="link-more news__try" href="${it.href}">Try it ${icon("arrow", 13)}</a>` : it.bit ? `<button type="button" class="link-btn news__try" data-open-bit>Ask Bit now</button>` : ""}</div></li>`;
  openModal({
    title: `${mascotSVG({ mood: "cheer", size: 60 })}<span>What's new on CSGame</span>`,
    sub: entries.length === 1 ? `${escapeHtml(entries[0].title)} · ${date(entries[0].date)}` : "Since you were last here",
    body: entries.map(e => `${entries.length > 1 ? `<div class="news__date">${escapeHtml(e.title)} · ${date(e.date)}</div>` : ""}<ul class="news__list">${e.items.map(item).join("")}</ul>`).join(""),
    actions: [{ label: "See every update", onClick: () => { location.href = "/changelog"; return false; } }, { label: "Got it", primary: true, value: true }],
    onOpen: form => {
      form.classList.add("modal__box--news");
      // "Ask Bit now" closes this window as Bit opens.
      form.querySelector("[data-open-bit]")?.addEventListener("click", () => form.requestSubmit());
    },
  });
}

if (Account.reconcile()) Account.push();
initChrome();
whatsNew();
