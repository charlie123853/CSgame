renderChrome("sql");
const $ = id => document.getElementById(id);

const table = (columns, rows) => ({ columns, rows: rows.map(r => Object.fromEntries(columns.map((c, i) => [c, r[i]]))) });

const DB = {
  students: table(["id", "name", "year", "form", "club"], [
    [1, "Amir Khan", 11, "11A", "Football"], [2, "Bella Hughes", 10, "10C", "Drama"], [3, "Callum Reid", 11, "11B", "Coding"],
    [4, "Daisy Patel", 9, "9A", "Chess"], [5, "Ethan Brooks", 11, "11A", "Coding"], [6, "Freya Lewis", 10, "10B", "Coding"],
    [7, "Jess Moore", 11, "11C", "Coding"], [8, "Jordan Price", 11, "11B", "Football"], [9, "Kai Turner", 9, "9C", "Coding"],
    [10, "Lily Evans", 11, "11C", "Drama"], [11, "Mason Clarke", 10, "10A", "Chess"], [12, "Nia Roberts", 11, "11A", "Netball"],
    [13, "Oscar Wright", 10, "10C", "Football"], [14, "Priya Shah", 11, "11B", "Chess"], [15, "Ruby Hall", 9, "9B", "Drama"],
    [16, "Sam Ali", 11, "11C", "Coding"],
  ]),
  print_log: table(["id", "device", "document", "day", "time"], [
    ["P1", "D3", "maths_homework.pdf", "Monday", "08:55"], ["P2", "D7", "exam_timetable.pdf", "Monday", "12:10"],
    ["P3", "D1", "drama_script.docx", "Monday", "15:30"], ["P4", "D5", "football_fixtures.pdf", "Tuesday", "09:15"],
    ["P5", "D7", "canteen_menu.pdf", "Tuesday", "12:40"], ["P6", "D2", "chess_club_poster.png", "Tuesday", "13:05"],
    ["P7", "D7", "cs_EXAM_paper_FINAL.pdf", "Tuesday", "16:45"], ["P8", "D4", "trip_letter.docx", "Wednesday", "10:20"],
  ]),
  devices: table(["id", "type", "location", "owner"], [
    ["D1", "Desktop", "Drama studio", "Ms Green"], ["D2", "Laptop", "Staff room", "Mr Patel"], ["D3", "Desktop", "Maths room", "Mrs Ahmed"],
    ["D4", "Desktop", "Office", "Reception"], ["D5", "Tablet", "PE office", "Mr Stone"], ["D6", "Laptop", "IT office", "Ms Lovelace"],
    ["D7", "Laptop", "Library", "Shared"], ["D8", "Desktop", "Library", "Shared"],
  ]),
  access_log: table(["id", "name", "room", "day", "time"], [
    ["A1", "Amir Khan", "Library", "Monday", "12:05"], ["A2", "Jess Moore", "Library", "Tuesday", "08:40"],
    ["A3", "Kai Turner", "Library", "Tuesday", "12:30"], ["A4", "Lily Evans", "Library", "Tuesday", "13:00"],
    ["A5", "Jordan Price", "Library", "Tuesday", "16:20"], ["A6", "Jess Moore", "Library", "Tuesday", "16:31"],
    ["A7", "Ethan Brooks", "IT room", "Tuesday", "16:35"], ["A8", "Priya Shah", "Library", "Wednesday", "09:10"],
    ["A9", "Callum Reid", "Sports hall", "Tuesday", "16:40"], ["A10", "Sam Ali", "Library", "Tuesday", "15:10"],
    ["A11", "Freya Lewis", "Library", "Tuesday", "16:55"], ["A12", "Nia Roberts", "Science lab", "Tuesday", "16:10"],
  ]),
};

// Each step is solved by any query that returns exactly the expected records (any fields, any order).
const STEPS = [
  { story: "🚨 <b>The Year 11 Computer Science exam paper has been leaked online.</b> The head teacher has handed you the school database. Start by getting to know it.",
    task: "Show <b>every record</b> in the <code class='inline'>students</code> table.",
    hint: "Use * to mean every field.", answer: "SELECT * FROM students", table: "students", ids: DB.students.rows.map(r => r.id),
    done: "16 students. Any of them could be our leaker…" },
  { story: "The leaked copy has printer markings on it. Every print job is recorded in <code class='inline'>print_log</code>.",
    task: "Find the print jobs whose <b>document</b> name contains the word <b>exam</b>.",
    hint: "LIKE with % matches any characters: '%exam%' means 'exam' anywhere in the text.", answer: "SELECT * FROM print_log WHERE document LIKE '%exam%'", table: "print_log", ids: ["P2", "P7"],
    done: "Two results – but the timetable isn't secret. <b>cs_EXAM_paper_FINAL.pdf</b> was printed on <b>Tuesday at 16:45</b> from device <b>D7</b>." },
  { story: "So which machine is D7?",
    task: "Look up the device whose <b>id</b> is <b>D7</b> in the <code class='inline'>devices</code> table.",
    hint: "Text values go in quotes: WHERE id = 'D7'", answer: "SELECT * FROM devices WHERE id = 'D7'", table: "devices", ids: ["D7"],
    done: "A <b>shared laptop in the Library</b>. Anyone could have used it – we need to know who was there." },
  { story: "Students swipe their lanyard to get into rooms. Swipes are stored in <code class='inline'>access_log</code>.",
    task: "Find everyone who swiped into the <b>Library</b> on <b>Tuesday</b>.",
    hint: "Two conditions must both be true, so join them with AND.", answer: "SELECT * FROM access_log WHERE room = 'Library' AND day = 'Tuesday'", table: "access_log", ids: ["A2", "A3", "A4", "A5", "A6", "A10", "A11"],
    done: "Seven swipes. Too many suspects – let's narrow down the time." },
  { story: "The paper was printed at 16:45, and the library laptop logs out after 30 minutes of no use.",
    task: "Find Library swipes on Tuesday <b>after 16:00</b> and <b>before 16:45</b>.",
    hint: "Times like '16:20' can be compared with < and >. You'll need four conditions joined with AND.", answer: "SELECT * FROM access_log WHERE room = 'Library' AND day = 'Tuesday' AND time > '16:00' AND time < '16:45'", table: "access_log", ids: ["A5", "A6"],
    done: "Two suspects: <b>Jordan Price</b> (16:20) and <b>Jess Moore</b> (16:31)." },
  { story: "A witness saw the person printing wearing a <b>Coding Club</b> hoodie with a <b>Year 11</b> badge.",
    task: "Find the students who are in <b>year 11</b> and whose <b>club</b> is <b>Coding</b>.",
    hint: "Numbers don't need quotes: year = 11. Text does: club = 'Coding'.", answer: "SELECT * FROM students WHERE year = 11 AND club = 'Coding'", table: "students", ids: [3, 5, 7, 16],
    done: "Compare this list with your two suspects…" },
];
const CULPRIT = "jess moore";

let step = 0, score = 0, hintsUsed = 0, solved = false;
$("best").textContent = fmtNum(getBest("sql"));

$("schema").innerHTML = Object.entries(DB).map(([name, t]) =>
  `<div class="schema-table"><button class="schema-name" data-insert="${name}">🗂️ ${name}</button>
   <div class="schema-cols">${t.columns.map(c => `<button data-insert="${c}">${c}</button>`).join("")}</div></div>`).join("");
$("schema").onclick = e => {
  const b = e.target.closest("[data-insert]");
  if (!b) return;
  const q = $("query");
  const start = q.selectionStart, end = q.selectionEnd;
  const text = b.dataset.insert;
  q.value = q.value.slice(0, start) + text + q.value.slice(end);
  q.focus();
  q.selectionStart = q.selectionEnd = start + text.length;
};

function renderStep() {
  const s = STEPS[step];
  $("step").textContent = `${Math.min(step + 1, STEPS.length + 1)}/${STEPS.length + 1}`;
  $("score").textContent = fmtNum(score);
  if (!s) {
    $("story").innerHTML = "🕵️ <b>Time to make your accusation.</b> Who was in the Library at the right time <i>and</i> matches the witness description?";
    $("task").innerHTML = "Type the culprit's full name.";
    $("accuse-form").classList.remove("hidden");
    $("hint-btn").classList.add("hidden");
    $("accuse-name").focus();
    return;
  }
  $("story").innerHTML = s.story;
  $("task").innerHTML = s.task;
  $("hint").classList.add("hidden");
  $("hint-btn").classList.remove("hidden");
  $("hint-btn").textContent = "💡 Hint (−20)";
  s.hintLevel = 0;
}

function runQuery() {
  const sql = $("query").value.trim();
  if (!sql) return;
  hideFeedback($("feedback"));
  let result;
  try {
    result = MiniSQL.run(sql, DB);
  } catch (err) {
    if (!(err instanceof SqlError)) throw err;
    showFeedback($("feedback"), false, `⚠️ ${escapeHtml(err.message)}`);
    Sfx.play("wrong");
    $("results").innerHTML = "";
    return;
  }
  Sfx.play("click");
  renderResults(result);
  const s = STEPS[step];
  if (!s || solved) return;
  const ids = result.rows.map(r => r._id);
  const match = result.table === s.table && ids.length === s.ids.length && s.ids.every(id => ids.includes(id));
  if (match) {
    const points = Math.max(40, 100 - s.hintLevel * 20);
    score += points;
    Arcade.hit(12);
    showFeedback($("feedback"), true, `✅ <b>Clue found! +${points}</b> ${s.done}`);
    $("log").insertAdjacentHTML("beforeend", `<div class="item"><div class="item__main"><div class="item__title">🔎 Clue ${step + 1}</div><div class="card__sub">${s.done}</div><div class="t-mono mt-1 muted">${escapeHtml(sql)}</div></div></div>`);
    step++;
    renderStep();
  } else if (result.table === s.table && ids.length) {
    $("feedback").className = "feedback show good";
    $("feedback").innerHTML = `Query ran – ${ids.length} row${ids.length === 1 ? "" : "s"}. That's not quite the clue we need yet. Re-read the task.`;
  }
}

function renderResults(r) {
  if (!r.rows.length) {
    $("results").innerHTML = `<div class="empty" style="padding:28px"><div class="empty__title">No rows</div><div class="empty__body" style="margin-bottom:0">Nothing in ${r.table} matches that condition. Check spelling and quotes.</div></div>`;
    return;
  }
  $("results").innerHTML = `<div class="muted t-footnote mb-2">${r.rows.length} row${r.rows.length === 1 ? "" : "s"} from ${r.table}</div>
    <div class="table-wrap"><table class="table"><thead><tr>${r.columns.map(c => `<th>${escapeHtml(c)}</th>`).join("")}</tr></thead>
    <tbody>${r.rows.map(row => `<tr>${row.values.map(v => `<td>${escapeHtml(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}

$("run").onclick = runQuery;
$("query").addEventListener("keydown", e => {
  if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); runQuery(); }
});
$("hint-btn").onclick = () => {
  const s = STEPS[step];
  if (!s) return;
  s.hintLevel = Math.min(2, s.hintLevel + 1);
  hintsUsed++;
  $("hint").classList.remove("hidden");
  $("hint").innerHTML = s.hintLevel === 1 ? `💡 ${s.hint}` : `💡 ${s.hint}<br>Try: <code class="inline">${escapeHtml(s.answer)}</code>`;
  $("hint-btn").textContent = s.hintLevel === 1 ? "💡 Show the query (−20)" : "💡 Hint shown";
  if (s.hintLevel === 2) $("hint-btn").classList.add("hidden");
};
$("accuse-form").onsubmit = e => {
  e.preventDefault();
  const name = $("accuse-name").value.trim().toLowerCase().replace(/\s+/g, " ");
  if (!name) return;
  if (name === CULPRIT) {
    solved = true;
    score += 200;
    $("accuse-form").classList.add("hidden");
    Arcade.unlock("sql-sleuth");
    const { record } = Arcade.finish("sql", score, { xp: 60 });
    if (!record) { Sfx.play("win"); confetti(); }
    $("best").textContent = fmtNum(getBest("sql"));
    $("score").textContent = fmtNum(score);
    showFeedback($("feedback"), true, `🎉 <b>Case closed!</b> Jess Moore was in the Library at 16:31, is in Year 11 and in Coding Club. Jordan Price is in Football club. Final score: <b>${fmtNum(score)}</b>${hintsUsed ? ` (${hintsUsed} hint${hintsUsed === 1 ? "" : "s"} used)` : " – no hints, legendary!"}. Keep exploring the database with your own queries.`);
    $("story").innerHTML = "✅ Case solved. The database is yours to explore – try ORDER BY, OR and NOT.";
    $("task").innerHTML = "";
  } else {
    score = Math.max(0, score - 50);
    $("score").textContent = fmtNum(score);
    Arcade.miss();
    showFeedback($("feedback"), false, `❌ The evidence doesn't point to "${escapeHtml($("accuse-name").value)}". Who appears in <b>both</b> clue 5 and clue 6?`);
  }
};

renderStep();
