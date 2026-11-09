// Password Cracker (J277 1.4 Network security: brute-force attacks, passwords, user access levels):
// count the combinations a brute-force attack has to try, pick the password that would take longest
// to crack, build one the bot can't crack in time, and choose the defence that stops each attack.
(() => {
"use strict";
const pickOne = list => list[Math.floor(Math.random() * list.length)];
const randomFrom = (chars, n) => Array.from({ length: n }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
const num = n => Number(n).toLocaleString("en-GB");

// --- The model ---------------------------------------------------------------------------------------
// A brute-force attack tries every combination of the characters a password could use. A fast cracking
// computer makes about 10 billion guesses a second. Common passwords and words are tried first (a
// dictionary attack), so they fall almost at once, however long they are.
const GUESSES = 1e10;
const POOLS = [["lower", /[a-z]/, 26, "a–z"], ["upper", /[A-Z]/, 26, "A–Z"], ["digit", /[0-9]/, 10, "0–9"], ["symbol", /[^a-zA-Z0-9]/, 33, "symbols"]];
const COMMON = ["123456", "password", "qwerty", "letmein", "football", "iloveyou", "sunshine", "dragon", "monkey", "welcome", "admin", "abc123",
  "111111", "chocolate", "princess", "summer", "winter", "liverpool", "arsenal", "chelsea", "biscuit", "secret", "master", "shadow", "superman",
  "batman", "starwars", "hello", "freedom", "whatever", "trustno1", "computer", "minecraft", "pokemon", "london", "charlie", "jordan"];
const LEET = { 0: "o", 1: "l", 3: "e", 4: "a", 5: "s", 7: "t", $: "s", "@": "a", "!": "i" };
const RUNS = ["abcdefghijklmnopqrstuvwxyz", "qwertyuiopasdfghjklzxcvbnm", "01234567890", "09876543210"];
// Why a password falls at once, whatever its length: null, "common" (a common password, or a word with
// numbers or symbols stuck on or swapped in, like Password1!) or "pattern" (repeats, or a run like abcdef).
function weakness(pw) {
  const lower = pw.toLowerCase();
  const core = lower.replace(/^[^a-z]+|[^a-z]+$/g, "");
  const plain = lower.replace(/[01345$@!7]/g, ch => LEET[ch]).replace(/[^a-z]+$/, "");
  if ([lower, core, plain].some(w => w && COMMON.includes(w)) || /^(123456|qwerty|password)/.test(plain)) return "common";
  if (pw.length > 3 && (new Set(lower).size <= Math.max(2, pw.length / 4) || RUNS.some(r => r.includes(lower)))) return "pattern";
  return null;
}
const isCommon = pw => weakness(pw) !== null;
const WEAK = { common: "It's built on a common password or word, which a dictionary attack tries first.",
  pattern: "It's a pattern (repeated characters, or a run like abcdef), which attackers try early." };
const poolOf = pw => POOLS.filter(([, re]) => re.test(pw));
const poolSize = pw => poolOf(pw).reduce((n, p) => n + p[2], 0);
const combos = pw => Math.pow(poolSize(pw), pw.length);
const seconds = pw => (isCommon(pw) ? 0.001 : combos(pw) / GUESSES);
const YEAR = 365.25 * 24 * 3600;
function duration(s) {
  if (s < 1) return "under a second";
  const unit = (n, w) => `${num(Math.round(n))} ${w}${Math.round(n) === 1 ? "" : "s"}`;
  if (s < 60) return unit(s, "second");
  if (s < 3600) return unit(s / 60, "minute");
  if (s < 86400) return unit(s / 3600, "hour");
  if (s < YEAR) return unit(s / 86400, "day");
  const y = s / YEAR;
  if (y < 10000) return unit(y, "year");
  if (y < 1e6) return `${num(Math.round(y / 1000))} thousand years`;
  if (y < 1e9) return `${num(Math.round(y / 1e6))} million years`;
  if (y < 1.38e10) return `${num(Math.round(y / 1e9))} billion years`;
  return "longer than the universe has existed";
}
// A big number in words: "17,576", "2 hundred billion", or "a 24-digit number".
function bigWords(n) {
  if (n < 1e6) return num(n);
  for (const [v, w] of [[1e15, "quadrillion"], [1e12, "trillion"], [1e9, "billion"], [1e6, "million"]]) {
    if (n >= v && n < v * 1000) return `${num(Math.round(n / v))} ${w}`;
  }
  return `a ${Math.floor(Math.log10(n)) + 1}-digit number of`;
}
const explain = pw => (isCommon(pw)
  ? `"${pw}" is ${weakness(pw) === "pattern" ? "a simple pattern" : "built on a common password or word"}, so it's guessed almost at once`
  : `"${pw}" is ${pw.length} characters from a pool of ${poolSize(pw)} (${poolOf(pw).map(p => p[3]).join(", ")}), so it has ${bigWords(combos(pw))} combinations: about ${duration(seconds(pw))} to try them all`);

// --- Count the combinations ---------------------------------------------------------------------------
const COUNTS = [[10, 4, "a 4-digit PIN"], [10, 6, "a 6-digit passcode"], [26, 2, "a password of 2 lowercase letters"],
  [26, 3, "a password of 3 lowercase letters"], [36, 2, "a password of 2 characters, each a lowercase letter or a digit"], [10, 3, "a 3-digit padlock code"]];
function count([pool, len, what]) {
  const right = Math.pow(pool, len);
  const options = shuffle([right, pool * len, Math.pow(pool, len - 1), Math.pow(pool, len + 1)]).map(n => [n, num(n)]);
  return { kind: "count", prompt: `How many combinations does a brute-force attack have to try for ${what}?`, answer: right, options,
    stage: `<div class="pc-sum" aria-hidden="true">${Array.from({ length: len }, () => `<span class="pc-slot">${pool}</span>`).join('<span class="pc-x">×</span>')}</div>`,
    stageText: `${len} positions, each with ${pool} possible characters.`, stageClass: "pc-stage", logText: what,
    why: `Each of the ${len} positions can be any of ${pool} characters, so it's ${Array(len).fill(pool).join(" × ")} = ${num(right)}.` };
}
const LOCKS = [[5, 60, "locks for an hour after every 5 wrong guesses"], [3, 30, "locks for 30 minutes after every 3 wrong guesses"], [10, 60, "locks for an hour after every 10 wrong guesses"]];
function lockout([tries, minutes, rule]) {
  const right = tries * (24 * 60 / minutes);
  const options = shuffle([right, tries, right / 2, right * 2]).map(n => [n, num(n)]);
  const days = Math.ceil(10000 / right);
  return { kind: "count", prompt: `A thief is guessing the PIN of a stolen phone, which ${rule}. How many guesses can they make in a day?`, answer: right, options,
    fact: `${tries} guesses, then locked for ${minutes === 60 ? "an hour" : `${minutes} minutes`}, again and again, all day and all night.`, logText: `A phone that ${rule}`,
    why: `${tries} guesses every ${minutes} minutes is ${num(right)} a day, so trying all 10,000 four-digit PINs would take up to ${days} days. That's why lockout defeats brute force.` };
}

// --- Hardest to crack -------------------------------------------------------------------------------------------
const LOWER = "abcdefghijkmnpqrstuvwxyz", UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ", DIGITS = "23456789", SYMBOLS = "!#$%&*?@+=";
const WORDS = ["purple", "camel", "rocket", "pencil", "garden", "window", "marble", "jungle", "copper", "violin", "pirate", "ocean", "tractor",
  "lemon", "giraffe", "cactus", "planet", "teapot", "hammer", "comet", "wizard", "ladder"];
const mixed = n => {
  const pick = [randomFrom(LOWER, 1), randomFrom(UPPER, 1), randomFrom(DIGITS, 1), randomFrom(SYMBOLS, 1), randomFrom(LOWER + UPPER + DIGITS + SYMBOLS, n - 4)].join("");
  return shuffle(pick.split("")).join("");
};
const MAKERS = {
  common: () => pickOne(["password1", "Password123", "qwerty123", "football2026", "Summer2026!", "letmein", "iloveyou", "Liverpool1", "dragon99", "Pa$$w0rd"]),
  digits: () => randomFrom("0123456789", pickOne([8, 9, 10])),
  lower8: () => randomFrom(LOWER, 8),
  mixed7: () => mixed(7),
  mixed9: () => mixed(9),
  mixed12: () => mixed(12),
  words: () => shuffle(WORDS).slice(0, 3).join(""),
};
function crack() {
  for (;;) {
    const kinds = ["common", ...shuffle(["digits", "lower8", "mixed7", "mixed9", "mixed12", "words"]).slice(0, 3)];
    const list = kinds.map(k => MAKERS[k]());
    if (new Set(list).size < 4) continue;
    const sorted = list.slice().sort((a, b) => seconds(b) - seconds(a));
    if (seconds(sorted[0]) < 100 * seconds(sorted[1])) continue;
    const best = sorted[0], worst = list[0];
    return { kind: "crack", prompt: "Which password would take a brute-force attack the longest to crack?", answer: best,
      options: shuffle(list).map(p => [p, p]), codeOptions: true, columns: 2, logText: list.join(", "),
      fact: "The attacker's computer makes 10 billion guesses a second.",
      why: `${explain(best)}. Length matters most: every extra character multiplies the work. ${explain(worst).replace(/^"/, "By contrast, \"")}.` };
  }
}

// --- Beat the bot -----------------------------------------------------------------------------------------------
const TARGETS = [
  { years: 1000, only: null, text: "Make up a password the bot would need at least 1,000 years to crack." },
  { years: 1e6, only: null, text: "Make up a password the bot would need at least a million years to crack." },
  { years: 1000, only: /^[a-z]*$/, onlyText: "lowercase letters (a–z)", text: "This site only allows lowercase letters. Make up a password the bot would need at least 1,000 years to crack." },
];
function verdict(pw, t) {
  if (!pw) return { ok: false, why: "Type a password first." };
  if (t.only && !t.only.test(pw)) return { ok: false, why: `This site only allows ${t.onlyText}.` };
  if (isCommon(pw)) return { ok: false, why: WEAK[weakness(pw)] };
  const s = seconds(pw);
  return { ok: s >= t.years * YEAR, why: `${pw.length} characters from a pool of ${poolSize(pw)} gives ${bigWords(combos(pw))} combinations: ${duration(s)} for the bot.` };
}
// The shortest random password from a pool of characters that would last that many years.
const needLength = (pool, years) => Math.ceil(Math.log(years * YEAR * GUESSES) / Math.log(pool) - 1e-9);
function build(t) {
  const target = t.years >= 1e6 ? "a million years" : `${num(t.years)} years`;
  const c = {
    kind: "build", answer: "strong", slow: 40, stageClass: "pc-stage", prompt: t.text, logText: `Build a password that lasts ${target}`,
    stageText: "Type a password. The meter shows the character types you've used, the number of combinations and how long the bot would take.",
    why: `Length beats everything: with all four kinds of character, ${needLength(95, t.years)} characters is enough; with lowercase letters only, you need ${needLength(26, t.years)}. Three random words make a long password that's easy to remember.`,
    check: given => verdict(given, t).ok,
    mount(stage, api) {
      stage.innerHTML = `<div class="pc-build">
        <label class="pc-field"><span>Your made-up password</span><input type="text" id="pc-input" tabindex="0" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="40"></label>
        <div class="pc-pools" aria-hidden="true">${POOLS.map(([id, , n, label]) => `<span class="pc-pool" data-pool="${id}">${label} <small>+${n}</small></span>`).join("")}</div>
        <div class="pc-meter" aria-hidden="true"><div class="pc-meter__bar" id="pc-bar"></div><span class="pc-meter__goal">${escapeHtml(target)}</span></div>
        <dl class="pc-stats"><div><dt>Length</dt><dd id="pc-len">0</dd></div><div><dt>Pool</dt><dd id="pc-pool">0</dd></div><div><dt>Time to crack</dt><dd id="pc-time">—</dd></div></dl>
        <p class="pc-warn" id="pc-warn" aria-live="polite"></p>
        <p class="pc-note">${icon("lock", 13)} Make one up: never type a real password into a game.</p></div>`;
      const input = stage.querySelector("#pc-input");
      const update = () => {
        const pw = input.value;
        stage.querySelectorAll("[data-pool]").forEach(el => el.classList.toggle("is-on", poolOf(pw).some(p => p[0] === el.dataset.pool)));
        const s = pw ? seconds(pw) : 0;
        const need = t.years * YEAR;
        stage.querySelector("#pc-len").textContent = pw.length;
        stage.querySelector("#pc-pool").textContent = pw ? poolSize(pw) : 0;
        stage.querySelector("#pc-time").textContent = pw ? duration(s) : "—";
        const v = verdict(pw, t);
        const share = s <= 1 ? 0 : Math.min(1, Math.log10(s) / Math.log10(need));
        const bar = stage.querySelector("#pc-bar");
        bar.style.width = `${Math.max(pw ? 4 : 0, share * 100)}%`;
        bar.classList.toggle("is-strong", v.ok);
        stage.querySelector("#pc-warn").classList.toggle("is-ok", v.ok);
        stage.querySelector("#pc-warn").textContent = !pw ? "" : v.ok ? "Strong enough: lock it in!" : t.only && !t.only.test(pw) ? `Only ${t.onlyText}, please.` : isCommon(pw) ? `${WEAK[weakness(pw)].replace(/^It's/, "That's")}` : "";
      };
      input.addEventListener("input", update);
      const lock = () => {
        const v = verdict(input.value, t);
        c.why = v.ok ? `Locked in. ${v.why} Length beats everything, so long passwords (like three random words) are the strongest.` : `${v.why} ${c.why}`;
        input.disabled = true;
        api.submit(input.value, input);
      };
      input.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); lock(); } });
      api.answers.className = "rd-answers rd-answers--row";
      api.answers.innerHTML = `<span class="rd-note">Every extra character multiplies the work</span><button type="button" class="btn btn--primary" data-round-action id="pc-lock">Lock it in ${icon("lock", 15)}</button>`;
      api.answers.querySelector("#pc-lock").onclick = lock;
      update();
    },
    answerText: () => `a password that lasts ${target}`,
  };
  return c;
}

// --- Which defence stops it? ----------------------------------------------------------------------------------------
const DEFENCES = { lockout: "Lock the account after 3 wrong tries", twofa: "Two-factor authentication", strong: "Strong password rules",
  access: "User access levels", encrypt: "Encryption", firewall: "A firewall", antimalware: "Anti-malware software", physical: "Physical security" };
const ATTACKS = [
  ["lockout", ["access", "encrypt", "physical"], "A bot is trying thousands of passwords a minute on one student's account.",
    "Locking the account after a few wrong tries stops a brute-force attack: the bot gets 3 guesses, not millions."],
  ["lockout", ["access", "firewall", "encrypt"], "A thief has a stolen phone and is trying every 4-digit PIN.",
    "Locking (or wiping) the phone after a few wrong tries means the thief can't try all 10,000 PINs."],
  ["twofa", ["lockout", "strong", "firewall"], "A teacher's password leaked in a data breach on another website, and an attacker tries it on their school email.",
    "With two-factor authentication the attacker also needs the code sent to the teacher's phone. Lockout can't help: the attacker gets the password right first time."],
  ["twofa", ["strong", "lockout", "antimalware"], "Someone watched a student type their password in the library, and later logs in as them from home.",
    "With two-factor authentication a watched password isn't enough: the attacker also needs the code from the student's phone. A strong password doesn't help once someone has seen it."],
  ["strong", ["lockout", "encrypt", "antimalware"], "An attacker tries 123456 and password on every account at a school, so each account only gets two guesses.",
    "Strong password rules stop people choosing common passwords. Lockout never kicks in, because each account only gets two guesses."],
  ["strong", ["lockout", "firewall", "encrypt"], "Sam's password is the name of their dog, Biscuit, which is all over their social media.",
    "Strong password rules ban names and personal details that are easy to find. Lockout won't help: the attacker gets it right in a guess or two."],
  ["access", ["lockout", "twofa", "strong"], "Every member of staff at a hospital, including the receptionists, can open every patient's medical records.",
    "User access levels mean each person can only see what their job needs: receptionists see appointments, not medical records."],
  ["access", ["lockout", "twofa", "strong"], "Students can open the folder of next week's exam papers on the school network.",
    "User access levels let teachers open the exam folder, but not students. Logins can't help: the students are logged in properly."],
];
const defend = ([answer, others, text, why]) => ({ kind: "defend", prompt: "Which defence stops this?", fact: text, answer, why,
  options: shuffle([answer, ...others]).map(k => [k, DEFENCES[k]]), columns: 2 });

function plan() {
  const counts = shuffle(COUNTS), attacks = shuffle(ATTACKS);
  const defences = [attacks[0], attacks.find(a => a[0] !== attacks[0][0])];
  defences.push(...attacks.filter(a => !defences.includes(a) && !defences.some(d => d[0] === a[0])).slice(0, 2));
  while (defences.length < 4) defences.push(attacks.find(a => !defences.includes(a)));
  const d = shuffle(defences).map(defend);
  const builds = shuffle(TARGETS).slice(0, 2).map(build);
  return [count(counts[0]), crack(), d[0], builds[0], lockout(pickOne(LOCKS)), crack(), d[1], count(counts[1]), d[2], crack(), builds[1], d[3]];
}

const round = playRound({
  gameId: "cracker", badge: "uncrackable", perfectTitle: "Uncrackable",
  kinds: { count: "Count the combinations", crack: "Hardest to crack", build: "Beat the bot", defend: "Lock it down" },
  plan,
});
// For automated tests.
window.PasswordCracker = { isCommon, weakness, needLength, build, poolSize, combos, seconds, duration, verdict, TARGETS, ATTACKS, crack, count, lockout, plan, round, YEAR };
})();
