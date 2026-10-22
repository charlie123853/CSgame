const $ = id => document.getElementById(id);

const WORDS = [
  ["CACHE", "1.1", "Small, very fast memory in the CPU for frequently used data"],
  ["CORES", "1.1", "Independent processing units inside a CPU"],
  ["CLOCK", "1.1", "Its speed sets how many fetch–execute cycles run per second"],
  ["BYTES", "1.2", "Groups of 8 bits"],
  ["PIXEL", "1.2", "The smallest element of a bitmap image"],
  ["LOSSY", "1.2", "Compression that permanently removes some data"],
  ["ASCII", "1.2", "A 7-bit character set"],
  ["SHIFT", "1.2", "Moving bits left or right to multiply or divide by 2"],
  ["HERTZ", "1.2", "The unit for sample rate and clock speed"],
  ["CLOUD", "1.3", "Remote servers you reach over the internet"],
  ["ROUTE", "1.3", "The path a packet takes across a network"],
  ["VIRUS", "1.4", "Malware that attaches itself to files"],
  ["WORMS", "1.4", "Malware that copies itself across a network on its own"],
  ["LOGIN", "2.3", "Where authentication usually happens"],
  ["QUERY", "2.2", "A request to search a database, e.g. in SQL"],
  ["ARRAY", "2.2", "A data structure holding items of the same type"],
  ["FLOAT", "2.2", "A data type for numbers with a decimal part"],
  ["WHILE", "2.2", "A condition-controlled loop"],
  ["INPUT", "2.2", "Data entered into a program"],
  ["PRINT", "2.2", "Python's function for output"],
  ["LOCAL", "2.2", "A variable that only exists inside its sub program"],
  ["CONST", "2.2", "Short for a value that can't change while a program runs"],
  ["FIELD", "2.2", "One item of data in a database record"],
  ["TABLE", "2.2", "Where a database stores its records"],
  ["FILES", "2.2", "Programs can open, read, write and close these"],
  ["RANGE", "2.3", "A validation check on upper and lower limits"],
  ["DEBUG", "2.3", "To find and fix errors in code"],
  ["ERROR", "2.3", "Syntax or logic – these stop code working properly"],
  ["VALID", "2.3", "Describes data that passes validation"],
  ["TRACE", "2.1", "A ___ table tracks variable values as code runs"],
  ["MERGE", "2.1", "A divide-and-conquer sorting algorithm"],
  ["SWAPS", "2.1", "What a bubble sort does to adjacent items in the wrong order"],
  ["GATES", "2.4", "AND, OR and NOT are logic ___"],
  ["TRUTH", "2.4", "A ___ table shows the output for every input"],
  ["LOGIC", "2.4", "Boolean ___ uses AND, OR and NOT"],
  ["SERVE", "1.3", "What a server does for its clients"],
  ["FETCH", "1.1", "The first stage of the CPU's cycle"],
  ["FLASH", "1.2", "Solid state storage uses ___ memory"],
  ["DISKS", "1.2", "Magnetic hard ___ have spinning platters"],
  ["SOUND", "1.2", "Sampled at regular intervals to be stored digitally"],
  ["IMAGE", "1.2", "Stored as pixels, with a resolution and colour depth"],
  ["DEPTH", "1.2", "Colour ___: the number of bits used for each pixel"],
  ["MEDIA", "1.3", "Copper, fibre or radio waves: the transmission ___"],
  ["CABLE", "1.3", "Copper or fibre optic ___ carries a wired connection"],
  ["LAYER", "1.3", "Protocols are grouped into these, e.g. the application ___"],
  ["HTTPS", "1.3", "The secure protocol for web pages"],
  ["NODES", "1.3", "The devices connected to a network"],
  ["WIRED", "1.3", "Ethernet is a ___ connection"],
  ["HOSTS", "1.3", "A web server ___ websites"],
  ["BRUTE", "1.4", "A ___-force attack tries every possible password"],
  ["PATCH", "1.4", "A software update that fixes a vulnerability"],
  ["USERS", "1.5", "The OS manages these with accounts and permissions"],
  ["LEGAL", "1.6", "Issues about laws, like copyright and data protection"],
  ["WASTE", "1.6", "E-___: thrown-away electronic devices"],
  ["UNTIL", "2.2", "do … ___ is a condition-controlled loop"],
  ["INDEX", "2.2", "The position of an item in an array or string"],
  ["ROUND", "2.2", "Function that rounds a real number to some decimal places"],
  ["UPPER", "2.2", ".___() converts a string to capital letters"],
  ["LOWER", "2.2", ".___() converts a string to small letters"],
  ["SCOPE", "2.2", "Local or global: where a variable can be used"],
  ["WRITE", "2.2", "Open a file, then read from it or ___ to it"],
  ["WHERE", "2.2", "The SQL keyword that filters records"],
  ["TESTS", "2.3", "Iterative and final ___ check a program works"],
  ["SORTS", "2.1", "Bubble, insertion and merge are all ___"],
];
const MAX_GUESSES = 6;
const KEY_ROWS = ["QWERTYUIOP", "ASDFGHJKL", "↵ZXCVBNM⌫"];

let mode = "daily", answer, info, guesses, current, over, clueUsed, practiceRun = 0, countdown = 0;
$("best").textContent = fmtNum(getBest("byteword"));
const STREAK_BADGE = 5;
// The clue line: empty (and hidden) until the clue is revealed or the round is over.
function showClue(on) {
  $("clue").innerHTML = on ? `${icon("lightbulb", 16)}<span>${escapeHtml(info.clue)}</span>` : "";
}
const DELETE_ICON = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 5a2 2 0 0 0-1.34.52l-6.33 5.74a1 1 0 0 0 0 1.48l6.33 5.74A2 2 0 0 0 10 19h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2z"/><path d="m12 9 6 6M18 9l-6 6"/></svg>`;

const dayNumber = () => Math.floor(new Date(todayKey() + "T00:00:00Z").getTime() / 86400000);
const dailyKey = () => "csgame-byteword-" + todayKey();
// The daily word steps through the list by a stride that shares no factor with its length, so every word gets a turn.
const dailyWord = () => WORDS[(dayNumber() * ([7, 11, 13].find(n => WORDS.length % n) || 1) + 3) % WORDS.length];

// Daily results live in the profile's stats, so they follow a signed-in player between devices.
const K = key => "byteword-" + key;
const stats = () => Profile.get().stats;
const currentStreak = () => (stats()[K("win-day")] >= dayNumber() - 1 ? stats()[K("streak")] || 0 : 0);

function recordDaily(won, n) {
  const p = Profile.get(), s = p.stats, today = dayNumber();
  if (s[K("day")] >= today) return; // already counted today
  s[K("day")] = today;
  s[K("played")] = (s[K("played")] || 0) + 1;
  if (won) {
    s[K("wins")] = (s[K("wins")] || 0) + 1;
    s[K("streak")] = s[K("win-day")] === today - 1 ? (s[K("streak")] || 0) + 1 : 1;
    s[K("win-day")] = today;
    s[K("max-streak")] = Math.max(s[K("max-streak")] || 0, s[K("streak")]);
    s[K("dist-" + n)] = (s[K("dist-" + n)] || 0) + 1;
  } else s[K("streak")] = 0;
  Profile.save();
  if (won && s[K("streak")] >= STREAK_BADGE) Arcade.unlock("word-streak");
}

function renderStats(today = 0) {
  const s = stats(), played = s[K("played")] || 0, wins = s[K("wins")] || 0;
  const dist = Array.from({ length: MAX_GUESSES }, (_, i) => s[K("dist-" + (i + 1))] || 0);
  const top = Math.max(1, ...dist);
  const tiles = [["Played", played], ["Win %", played ? Math.round((wins / played) * 100) : 0], ["Streak", currentStreak()], ["Best streak", s[K("max-streak")] || 0]];
  $("stats").innerHTML = `
    <div class="bw-stats__head"><h2 class="bw-stats__title">Daily word statistics</h2><span class="bw-stats__next" id="next-word"></span></div>
    <div class="stat-strip bw-stats__strip" style="--cols:4">${tiles.map(([label, value]) =>
      `<div class="stat-strip__item"><div class="stat-strip__label">${label}</div><div class="stat-strip__value">${fmtNum(value)}</div></div>`).join("")}</div>
    <div class="bw-dist" aria-label="Guess distribution">
      <div class="bw-dist__title">Guesses needed</div>
      ${dist.map((c, i) => `<div class="bw-dist__row${today === i + 1 ? " is-today" : ""}"><span class="bw-dist__n">${i + 1}</span>
        <span class="bw-dist__track"><span class="bw-dist__bar" style="width:${Math.max(7, (c / top) * 100)}%">${c}</span></span></div>`).join("")}
    </div>`;
  $("streak").textContent = fmtNum(currentStreak());
  tick();
}

// Counts down to midnight, when the next daily word arrives.
function tick() {
  const el = $("next-word");
  if (!el) return;
  const now = new Date(), next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const secs = Math.max(0, Math.round((next - now) / 1000));
  const pad = n => String(n).padStart(2, "0");
  el.innerHTML = `${icon("clock", 14)} Next daily word in <b>${pad(Math.floor(secs / 3600))}:${pad(Math.floor(secs / 60) % 60)}:${pad(secs % 60)}</b>`;
}
function showStats(on, today = 0) {
  $("stats").classList.toggle("hidden", !on);
  $("stats-btn").setAttribute("aria-expanded", String(on));
  clearInterval(countdown);
  if (!on) return;
  renderStats(today);
  countdown = setInterval(tick, 1000);
}

function start(newMode = mode) {
  mode = newMode;
  [...$("mode").children].forEach(b => b.setAttribute("aria-selected", String(b.dataset.mode === mode)));
  let entry = mode === "daily" ? dailyWord() : pick(WORDS);
  while (mode === "practice" && entry[0] === answer) entry = pick(WORDS);
  [answer] = entry;
  info = { spec: entry[1], clue: entry[2] };
  guesses = []; current = ""; over = false; clueUsed = false;
  if (mode === "daily") {
    try {
      const saved = JSON.parse(localStorage.getItem(dailyKey()));
      if (saved?.answer === answer) { guesses = saved.guesses; over = saved.over; clueUsed = saved.clueUsed; }
    } catch {}
  }
  $("topic-code").textContent = info.spec;
  $("topic-name").textContent = typeof TOPICS !== "undefined" ? TOPICS[info.spec] || "" : "";
  showClue(clueUsed || over);
  $("clue-btn").classList.toggle("hidden", clueUsed || over);
  hideFeedback($("feedback"));
  // While a practice word is in play, "New word" (in the game bar) skips it. Once a word is over,
  // the primary button under the result offers the next one.
  $("again").classList.add("hidden");
  $("new-word").classList.toggle("hidden", mode === "daily" || over);
  $("streak").textContent = fmtNum(currentStreak());
  showStats(false);
  render();
  if (over) showResult(guesses[guesses.length - 1] === answer, true);
}

function score(guess) {
  // Standard Wordle marking, counting repeated letters correctly.
  const res = Array(5).fill("absent");
  const counts = {};
  for (let i = 0; i < 5; i++) {
    if (guess[i] === answer[i]) res[i] = "correct";
    else counts[answer[i]] = (counts[answer[i]] || 0) + 1;
  }
  for (let i = 0; i < 5; i++) {
    if (res[i] !== "correct" && counts[guess[i]]) { res[i] = "present"; counts[guess[i]]--; }
  }
  return res;
}

function render(revealRow = -1) {
  const rows = [];
  for (let r = 0; r < MAX_GUESSES; r++) {
    const word = r < guesses.length ? guesses[r] : r === guesses.length ? current : "";
    const marks = r < guesses.length ? score(guesses[r]) : [];
    rows.push(`<div class="bw-row${r === guesses.length && current.length === 5 ? " full" : ""}" data-row="${r}">` +
      Array.from({ length: 5 }, (_, i) => {
        const ch = word[i] || "";
        const m = marks[i] || (ch ? "typed" : "");
        const label = ch ? `${ch}${marks[i] ? ", " + marks[i] : ""}` : "empty";
        return `<div class="bw-tile ${m}${r === revealRow ? " reveal" : ""}" style="animation-delay:${i * 120}ms" aria-label="${label}">${ch}</div>`;
      }).join("") + "</div>");
  }
  $("board").innerHTML = rows.join("");
  $("guess").textContent = `${Math.min(guesses.length + (over ? 0 : 1), MAX_GUESSES)}/${MAX_GUESSES}`;
  const keyState = {};
  const rank = { absent: 1, present: 2, correct: 3 };
  guesses.forEach(g => score(g).forEach((m, i) => { if ((rank[m] || 0) > (rank[keyState[g[i]]] || 0)) keyState[g[i]] = m; }));
  $("keyboard").innerHTML = KEY_ROWS.map(row => `<div class="bw-krow">${[...row].map(k => {
    const wide = k === "↵" || k === "⌫";
    return `<button type="button" class="bw-key ${keyState[k] || ""}${wide ? " wide" : ""}" data-key="${k}" aria-label="${k === "↵" ? "Enter" : k === "⌫" ? "Delete" : k}">${k === "↵" ? "Enter" : k === "⌫" ? DELETE_ICON : k}</button>`;
  }).join("")}</div>`).join("");
}

function press(k) {
  if (over) return;
  if (k === "↵" || k === "ENTER") return submit();
  if (k === "⌫" || k === "BACKSPACE") { current = current.slice(0, -1); render(); return; }
  if (/^[A-Z]$/.test(k) && current.length < 5) { current += k; Sfx.play("click"); render(); }
}

function submit() {
  if (current.length < 5) {
    Sfx.play("wrong");
    const row = document.querySelector(`[data-row="${guesses.length}"]`);
    row?.classList.add("shake");
    toast("Not enough letters", { kind: "error", ms: 1400 });
    return;
  }
  guesses.push(current);
  current = "";
  const won = guesses[guesses.length - 1] === answer;
  over = won || guesses.length >= MAX_GUESSES;
  render(guesses.length - 1);
  save();
  if (won) Sfx.play("correct");
  else Sfx.play("tick");
  if (over) setTimeout(() => showResult(won, false), 5 * 120 + 350);
}

function save() {
  if (mode !== "daily") return;
  try { localStorage.setItem(dailyKey(), JSON.stringify({ answer, guesses, over, clueUsed })); } catch {}
}

function showResult(won, restored) {
  showClue(true);
  $("clue-btn").classList.add("hidden");
  $("new-word").classList.add("hidden");
  $("again").innerHTML = `${mode === "daily" ? "Practise another word" : "Next word"} ${icon("arrow", 16)}`;
  $("again").classList.remove("hidden");
  const n = guesses.length;
  const points = won ? Math.max(50, (MAX_GUESSES + 1 - n) * 100 - (clueUsed ? 100 : 0)) : 0;
  const pattern = guesses.map(g => score(g).map(m => m === "correct" ? "🟩" : m === "present" ? "🟨" : "⬛").join("")).join("\n");
  if (mode === "practice" && !restored) practiceRun = won ? practiceRun + 1 : 0;
  const run = mode === "practice" && practiceRun > 1 ? ` That's <b>${practiceRun}</b> in a row.` : "";
  showFeedback($("feedback"), won, won
    ? `Solved: <b>${answer}</b> in ${n} guess${n === 1 ? "" : "es"}.${restored ? "" : ` <b>+${points}</b> points.`}${run}`
    : `The word was <b>${answer}</b>.`);
  if (mode === "daily") {
    if (!restored) recordDaily(won, n);
    showStats(true, won ? n : 0);
  }
  $("share").classList.remove("hidden");
  $("share").onclick = async () => {
    const text = `Byteword ${mode === "daily" ? todayKey() : "practice"} ${won ? n : "X"}/${MAX_GUESSES}\n${pattern}`;
    try { await navigator.clipboard.writeText(text); toast("Result copied. Paste it anywhere to share it.", { icon: "copy" }); }
    catch { toast("Couldn't copy – your browser blocked it.", { kind: "error" }); }
  };
  if (restored) return;
  if (won) {
    if (n <= 3) Arcade.unlock("wordsmith");
    Arcade.hit(5 + (MAX_GUESSES + 1 - n) * 3);
    const { record } = Arcade.finish("byteword", points, { xp: 10 });
    if (!record) { Sfx.play("win"); confetti(); }
    $("best").textContent = fmtNum(getBest("byteword"));
  } else {
    Arcade.finish("byteword", 0);
    Sfx.play("lose");
  }
}

$("keyboard").onclick = e => { const b = e.target.closest(".bw-key"); if (b) press(b.dataset.key); };
document.addEventListener("keydown", e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.matches("input, textarea, select")) return;
  const k = e.key.toUpperCase();
  if (k === "ENTER" || k === "BACKSPACE" || /^[A-Z]$/.test(k)) { e.preventDefault(); press(k); }
});
$("mode").onclick = e => { const b = e.target.closest("button"); if (b) { $("share").classList.add("hidden"); start(b.dataset.mode); } };
$("again").onclick = () => { $("share").classList.add("hidden"); start("practice"); };
$("new-word").onclick = () => { $("share").classList.add("hidden"); start("practice"); };
$("stats-btn").onclick = () => showStats($("stats").classList.contains("hidden"));
$("clue-btn").onclick = () => {
  clueUsed = true;
  showClue(true);
  $("clue-btn").classList.add("hidden");
  save();
};
start("daily");
