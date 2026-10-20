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
function showFeedback(el, ok, html) { el.className = "feedback show " + (ok ? "good" : "bad"); el.innerHTML = html; }
function hideFeedback(el) { el.className = "feedback"; el.innerHTML = ""; }
const todayKey = (d = new Date()) => d.toLocaleDateString("en-CA");
const fmtNum = n => Number(n).toLocaleString("en-GB");
const cssVar = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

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
  // Fills in anything missing, e.g. from a profile saved by an older version or a partial copy from the server.
  function complete(p) {
    const base = fresh();
    return {
      ...base, ...p, badges: { ...p.badges }, games: { ...p.games }, stats: { ...p.stats },
      streak: { ...base.streak, ...p.streak }, daily: { ...base.daily, ...p.daily },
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
    reset() { data = fresh(); Profile.save(false); },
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
      if (local.owner) { Profile.reset(); writeLessons({}); }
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
// App shell: the sidebar is rendered by the server; fill in this player's details.
// ---------------------------------------------------------------------------
function initChrome() {
  const p = Profile.get();
  Arcade._refreshIdentity();
  const daily = dailyChallenge();
  const promo = document.querySelector("[data-daily-promo]");
  if (promo) {
    promo.href = daily.game.href;
    promo.dataset.done = String(daily.done);
    promo.querySelector("[data-daily-text]").innerHTML = daily.done ? "✅ Done for today – come back tomorrow!" : `${daily.text} · <b>+${daily.reward} XP</b>`;
  }
  const sound = document.getElementById("sound-toggle");
  if (sound) {
    const show = on => { sound.setAttribute("aria-pressed", String(on)); sound.innerHTML = icon(on ? "volume" : "mute"); };
    show(p.sound);
    sound.onclick = () => show(Sfx.toggle());
  }
  const streak = document.querySelector("[data-streak]");
  if (streak && p.streak.count > 1) {
    streak.innerHTML = `${icon("flame", 12)} ${p.streak.count}-day streak`;
    streak.classList.remove("hidden");
  }
  window.CSTheme?.sync();
  document.querySelectorAll("[data-sign-out]").forEach(b => b.addEventListener("click", e => { e.preventDefault(); Account.signOut(); }));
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
if (Account.reconcile()) Account.push();
initChrome();
