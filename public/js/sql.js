const $ = id => document.getElementById(id);

const table = (columns, rows) => ({ columns, rows: rows.map(r => Object.fromEntries(columns.map((c, i) => [c, r[i]]))) });

// Each case has its own database, a list of steps and a culprit. A step is solved by any query on
// its table that returns exactly the expected records (by first field). A step can also insist on
// which fields are shown (columns) or on the order of the rows (ordered).
const LEAK_DB = {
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

const TUCK_DB = {
  refunds: table(["id", "till", "amount", "reason", "day", "time"], [
    ["R1", "T1", 1.2, "Wrong change", "Monday", "10:45"], ["R2", "T2", 0.8, "Dropped crisps", "Tuesday", "12:20"],
    ["R3", "T1", 12, "Cancelled order", "Thursday", "10:50"], ["R4", "T2", 2.5, "Out of date", "Wednesday", "12:35"],
    ["R5", "T1", 15, "Cancelled order", "Thursday", "12:55"], ["R6", "T2", 0.6, "Wrong change", "Thursday", "12:30"],
    ["R7", "T1", 15, "Cancelled order", "Thursday", "13:05"], ["R8", "T2", 1.5, "Dropped drink", "Friday", "10:40"],
  ]),
  till_log: table(["id", "till", "pin", "action", "day", "time"], [
    ["L1", "T2", 2093, "log in", "Thursday", "10:30"], ["L2", "T1", 4417, "log in", "Thursday", "12:51"],
    ["L3", "T1", 3150, "log in", "Thursday", "10:30"], ["L4", "T1", 3150, "log out", "Thursday", "10:48"],
    ["L5", "T1", 4417, "log in", "Thursday", "10:49"], ["L6", "T1", 4417, "log out", "Thursday", "11:00"],
    ["L7", "T1", 3150, "log in", "Thursday", "12:30"], ["L8", "T1", 3150, "log out", "Thursday", "12:50"],
    ["L9", "T1", 4417, "log out", "Thursday", "13:10"], ["L10", "T1", 3150, "log in", "Wednesday", "12:30"],
    ["L11", "T2", 2093, "log out", "Thursday", "11:00"], ["L12", "T1", 3150, "log out", "Wednesday", "13:15"],
  ]),
  staff: table(["pin", "name", "role"], [
    [2093, "Mr Dunn", "Canteen assistant"], [3150, "Volunteers", "Shared student volunteer login"],
    [4417, "Mrs Okafor", "Tuck shop manager"], [5820, "Mr Patel", "Business teacher"],
  ]),
  rota: table(["id", "name", "day", "shift", "till"], [
    ["S1", "Oscar Wright", "Wednesday", "Lunch", "T1"], ["S2", "Ruby Hall", "Thursday", "Break", "T1"],
    ["S3", "Priya Shah", "Thursday", "Break", "T2"], ["S4", "Mason Clarke", "Thursday", "Break", "T1"],
    ["S5", "Ruby Hall", "Thursday", "Lunch", "T1"], ["S6", "Oscar Wright", "Thursday", "Lunch", "T2"],
    ["S7", "Mason Clarke", "Thursday", "Lunch", "T1"], ["S8", "Nia Roberts", "Friday", "Break", "T1"],
  ]),
  sign_out: table(["id", "name", "day", "time", "reason"], [
    ["O1", "Mason Clarke", "Thursday", "12:45", "Football match"], ["O2", "Ruby Hall", "Thursday", "13:15", "End of lunch"],
    ["O3", "Mason Clarke", "Thursday", "11:00", "End of break"], ["O4", "Ruby Hall", "Thursday", "11:00", "End of break"],
    ["O5", "Oscar Wright", "Thursday", "13:15", "End of lunch"], ["O6", "Priya Shah", "Thursday", "11:00", "End of break"],
  ]),
};

const HACK_DB = {
  web_log: table(["id", "page", "action", "account", "day", "time"], [
    ["W1", "index.html", "view", "guest", "Saturday", "20:15"], ["W2", "news.html", "edit", "mr_hart", "Friday", "15:30"],
    ["W3", "index.html", "edit", "admin", "Saturday", "23:42"], ["W4", "sports.html", "edit", "ms_cole", "Friday", "16:05"],
    ["W5", "index.html", "view", "admin", "Saturday", "23:41"], ["W6", "staff.html", "delete", "admin", "Saturday", "23:45"],
    ["W7", "index.html", "edit", "mr_hart", "Thursday", "11:10"], ["W8", "contact.html", "view", "guest", "Sunday", "09:00"],
  ]),
  logins: table(["id", "account", "result", "ip", "day", "time"], [
    ["G1", "admin", "fail", "81.2.69.160", "Saturday", "23:31"], ["G2", "mr_hart", "success", "10.0.0.15", "Friday", "15:25"],
    ["G3", "admin", "fail", "81.2.69.160", "Saturday", "23:33"], ["G4", "admin", "fail", "81.2.69.160", "Saturday", "23:35"],
    ["G5", "ms_cole", "fail", "10.0.0.22", "Friday", "16:01"], ["G6", "ms_cole", "success", "10.0.0.22", "Friday", "16:02"],
    ["G7", "admin", "success", "81.2.69.160", "Saturday", "23:40"], ["G8", "admin", "success", "10.0.0.15", "Thursday", "08:30"],
  ]),
  homework_logins: table(["id", "student", "ip", "day", "time"], [
    ["H1", "Daisy Patel", "86.14.3.201", "Saturday", "10:20"], ["H2", "Callum Reid", "81.2.69.160", "Saturday", "19:05"],
    ["H3", "Freya Lewis", "10.0.3.40", "Friday", "13:15"], ["H4", "Lily Evans", "92.40.1.18", "Saturday", "18:00"],
    ["H5", "Ethan Brooks", "81.2.69.160", "Saturday", "21:30"], ["H6", "Kai Turner", "86.14.3.201", "Sunday", "11:45"],
    ["H7", "Sam Ali", "81.2.69.160", "Saturday", "22:10"], ["H8", "Priya Shah", "10.0.3.41", "Friday", "13:20"],
  ]),
  students: table(["id", "name", "year", "club"], [
    [1, "Callum Reid", 11, "Football"], [2, "Daisy Patel", 9, "Chess"], [3, "Ethan Brooks", 11, "Digital Leaders"],
    [4, "Freya Lewis", 10, "Digital Leaders"], [5, "Kai Turner", 9, "Digital Leaders"], [6, "Lily Evans", 11, "Drama"],
    [7, "Priya Shah", 11, "Digital Leaders"], [8, "Sam Ali", 10, "Digital Leaders"],
  ]),
  esports: table(["id", "player", "game", "day", "start", "finish"], [
    ["E1", "Lily Evans", "Rocket League", "Saturday", "19:00", "19:40"], ["E2", "Ethan Brooks", "Rocket League", "Saturday", "23:20", "23:58"],
    ["E3", "Priya Shah", "Chess.com blitz", "Friday", "17:00", "17:30"], ["E4", "Kai Turner", "Minecraft build-off", "Saturday", "15:00", "16:30"],
    ["E5", "Freya Lewis", "Rocket League", "Saturday", "21:00", "21:45"],
  ]),
};

const CASES = [
  {
    id: "leak", title: "The leaked exam", level: "Easy", icon: "file-text", db: LEAK_DB, culprit: "jess moore",
    skills: "SELECT *, WHERE, LIKE, AND",
    steps: [
      { story: "<b>The Year 11 Computer Science exam paper has been leaked online.</b> The head teacher has handed you the school database. Start by getting to know it.",
        task: "Show <b>every record</b> in the <code class='inline'>students</code> table.",
        hint: "Use * to mean every field.", answer: "SELECT * FROM students", table: "students", ids: LEAK_DB.students.rows.map(r => r.id),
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
    ],
    accuse: "Who was in the Library at the right time <i>and</i> matches the witness description?",
    retry: "Who appears in <b>both</b> clue 5 and clue 6?",
    closing: "Jess Moore was in the Library at 16:31, is in Year 11 and is in Coding Club. Jordan Price is in Football club.",
  },
  {
    id: "tuck", title: "The tuck shop takings", level: "Medium", icon: "key", db: TUCK_DB, culprit: "ruby hall",
    skills: "Choosing fields, >=, ORDER BY, OR",
    steps: [
      { story: "<b>£42 is missing from the tuck shop cash box after Thursday.</b> Mrs Okafor, the manager, thinks someone has been putting through fake refunds.",
        task: "Show only the <b>till</b>, <b>amount</b> and <b>reason</b> fields for every record in <code class='inline'>refunds</code>.",
        hint: "List the fields you want after SELECT, separated by commas, instead of *.", answer: "SELECT till, amount, reason FROM refunds", table: "refunds",
        ids: TUCK_DB.refunds.rows.map(r => r.id), columns: ["till", "amount", "reason"],
        done: "Eight refunds. Most are for pennies – but a few look much bigger." },
      { story: "Genuine refunds are almost always small change.",
        task: "Find the refunds with an <b>amount</b> of <b>10 or more</b>.",
        hint: "Use >= for 'or more'. Numbers don't need quotes: amount >= 10.", answer: "SELECT * FROM refunds WHERE amount >= 10", table: "refunds", ids: ["R3", "R5", "R7"],
        done: "Three 'cancelled orders' on <b>Thursday</b> at till <b>T1</b> – at <b>10:50</b>, <b>12:55</b> and <b>13:05</b>. £12 + £15 + £15 = exactly <b>£42</b>." },
      { story: "Everyone logs in to a till with a PIN. The <code class='inline'>till_log</code> table records each log-in and log-out, but not in order.",
        task: "List till <b>T1</b>'s log-ins and log-outs on <b>Thursday</b>, <b>earliest first</b>.",
        hint: "Filter with WHERE … AND …, then sort with ORDER BY time (ascending is the default).", answer: "SELECT * FROM till_log WHERE till = 'T1' AND day = 'Thursday' ORDER BY time", table: "till_log",
        ids: ["L3", "L4", "L5", "L6", "L7", "L8", "L2", "L9"], ordered: true,
        done: "PIN <b>3150</b> logs out at 10:48 and PIN <b>4417</b> logs in a minute later. At lunch it happens again: 3150 out at 12:50, 4417 in at 12:51. The refunds were all made on PIN 4417." },
      { story: "Whose PIN is 4417?",
        task: "Find the record in <code class='inline'>staff</code> whose <b>pin</b> is <b>4417</b>.",
        hint: "PINs are stored as numbers, so no quotes: WHERE pin = 4417.", answer: "SELECT * FROM staff WHERE pin = 4417", table: "staff", ids: [4417],
        done: "It's <b>Mrs Okafor's</b> – the only PIN allowed to give big refunds. But she was on a training course all day Thursday. PIN 3150 is the shared <b>student volunteer</b> login, so a volunteer must have learned her PIN and swapped logins." },
      { story: "The volunteer rota says who worked each till.",
        task: "Find the <code class='inline'>rota</code> entries for till <b>T1</b> on <b>Thursday</b>.",
        hint: "Two conditions, both true: WHERE till = 'T1' AND day = 'Thursday'.", answer: "SELECT * FROM rota WHERE till = 'T1' AND day = 'Thursday'", table: "rota", ids: ["S2", "S4", "S5", "S7"],
        done: "<b>Ruby Hall</b> and <b>Mason Clarke</b> both worked till T1 at break <i>and</i> at lunch." },
      { story: "Volunteers sign out when they leave the tuck shop. Mason says he left lunch early.",
        task: "Find every <code class='inline'>sign_out</code> record for <b>Ruby Hall</b> or <b>Mason Clarke</b>.",
        hint: "Either name can match, so join the two conditions with OR.", answer: "SELECT * FROM sign_out WHERE name = 'Ruby Hall' OR name = 'Mason Clarke'", table: "sign_out", ids: ["O1", "O2", "O3", "O4"],
        done: "Mason signed out at <b>12:45</b> for a football match. Compare that with the refund times…" },
    ],
    accuse: "Who was at till T1 for <i>every</i> fake refund?",
    retry: "Check the refund times in clue 2 against the sign-out times in clue 6.",
    closing: "Ruby Hall was the only volunteer still at till T1 for all three refunds, and switched to Mrs Okafor's PIN at 10:49 and 12:51. Mason Clarke had left for football at 12:45.",
  },
  {
    id: "hack", title: "The website hack", level: "Hard", icon: "network", db: HACK_DB, culprit: "sam ali", points: 120,
    skills: "!=, NOT LIKE, brackets, ORDER BY DESC",
    steps: [
      { story: "<b>On Saturday night the school website's homepage was replaced with 'SCHOOL'S OUT FOREVER'.</b> The staff page was deleted too. The web server keeps a log of every page change in <code class='inline'>web_log</code>.",
        task: "Find everything the <b>admin</b> account did that was <b>not</b> just a <b>view</b>.",
        hint: "Not equal is != (or &lt;&gt;). You need two conditions joined with AND.", answer: "SELECT * FROM web_log WHERE account = 'admin' AND action != 'view'", table: "web_log", ids: ["W3", "W6"],
        done: "At <b>23:42</b> admin edited index.html, and at <b>23:45</b> deleted staff.html. Only the network manager uses admin – and he was asleep. Someone stole the password." },
      { story: "School computers all have IP addresses that start <b>10.</b> – anything else is from outside school.",
        task: "Find <b>admin</b> logins from IP addresses that do <b>not</b> start with <b>10.</b>",
        hint: "NOT LIKE '10.%' matches text that doesn't begin with 10. Remember the AND for the account.", answer: "SELECT * FROM logins WHERE account = 'admin' AND ip NOT LIKE '10.%'", table: "logins", ids: ["G1", "G3", "G4", "G7"],
        done: "Three wrong passwords from <b>81.2.69.160</b>, then a success at <b>23:40</b>. That's a home broadband connection – and whoever it was only needed four guesses." },
      { story: "The homework website records the IP address students log in from.",
        task: "Show just the <b>student</b> and <b>time</b> fields for <code class='inline'>homework_logins</code> from IP <b>81.2.69.160</b>.",
        hint: "Put the two field names after SELECT, then filter: WHERE ip = '81.2.69.160'.", answer: "SELECT student, time FROM homework_logins WHERE ip = '81.2.69.160'", table: "homework_logins",
        ids: ["H2", "H5", "H7"], columns: ["student", "time"],
        done: "Three students on the same connection on Saturday: <b>Callum Reid</b>, <b>Ethan Brooks</b> and <b>Sam Ali</b>. A sleepover at Callum's?" },
      { story: "The admin password follows a pattern that was shown to the <b>Year 10 and 11 Digital Leaders</b> at a training session. That's how the hacker guessed it so fast.",
        task: "Find the <code class='inline'>students</code> in the <b>Digital Leaders</b> club who are in year <b>10 or 11</b>.",
        hint: "Mix AND with OR using brackets: club = 'Digital Leaders' AND (year = 10 OR year = 11).", answer: "SELECT * FROM students WHERE club = 'Digital Leaders' AND (year = 10 OR year = 11)", table: "students", ids: [3, 4, 7, 8],
        done: "<b>Ethan Brooks</b> and <b>Sam Ali</b> are on the list. Callum Reid isn't, so he couldn't have known the pattern." },
      { story: "Ethan says he was streaming a school esports match on Saturday night, live on camera.",
        task: "List Saturday's <code class='inline'>esports</code> matches, <b>latest start first</b>.",
        hint: "ORDER BY start DESC puts the latest times first.", answer: "SELECT * FROM esports WHERE day = 'Saturday' ORDER BY start DESC", table: "esports",
        ids: ["E2", "E5", "E1", "E4"], ordered: true,
        done: "Ethan Brooks was playing Rocket League from <b>23:20 to 23:58</b> – on stream for the whole break-in." },
    ],
    accuse: "Who used that connection, knew the password pattern <i>and</i> has no alibi?",
    retry: "Find the name in clue 3 and clue 4 that clue 5 doesn't rule out.",
    closing: "Sam Ali was on the 81.2.69.160 connection, is a Year 10 Digital Leader who was shown the password pattern, and has no alibi. Ethan Brooks was live on stream from 23:20, and Callum Reid never saw the pattern.",
  },
];
const CASE_BADGE = "case-closed";

const solvedKey = id => `sql-solved-${id}`;
const bestKey = id => `sql-best-${id}`;
const stats = () => Profile.get().stats || {};

let current = null, step = 0, score = 0, hintsUsed = 0, solved = false, hintLevel = 0;
$("best").textContent = fmtNum(getBest("sql"));

function renderCases() {
  const s = stats();
  $("cases").innerHTML = CASES.map((c, i) => {
    const done = s[solvedKey(c.id)] > 0, best = s[bestKey(c.id)] || 0;
    return `<button type="button" class="case-pick${c === current ? " is-current" : ""}${done ? " is-solved" : ""}" data-case="${c.id}" aria-pressed="${c === current}">
      <span class="icon-tile icon-tile--sm" aria-hidden="true">${icon(done ? "check" : c.icon, 16)}</span>
      <span class="case-pick__text"><span class="case-pick__title">Case ${i + 1}: ${c.title}</span>
      <span class="case-pick__meta"><span class="case-pick__level case-pick__level--${c.level.toLowerCase()}">${c.level}</span>${done ? `Solved · best ${fmtNum(best)}` : escapeHtml(c.skills)}</span></span>
    </button>`;
  }).join("");
}
$("cases").onclick = e => {
  const b = e.target.closest("[data-case]");
  if (b && CASES.find(c => c.id === b.dataset.case) !== current) openCase(b.dataset.case);
};

function openCase(id) {
  current = CASES.find(c => c.id === id) || CASES[0];
  step = 0; score = 0; hintsUsed = 0; solved = false;
  $("log").innerHTML = "";
  $("results").innerHTML = "";
  hideFeedback($("feedback"));
  $("accuse-form").classList.add("hidden");
  $("accuse-name").value = "";
  $("query").value = "SELECT * FROM ";
  $("schema").innerHTML = Object.entries(current.db).map(([name, t]) =>
    `<div class="schema-table"><button type="button" class="schema-name" data-insert="${name}">${icon("database", 14)}${name}</button>
     <div class="schema-cols">${t.columns.map(c => `<button type="button" data-insert="${c}">${c}</button>`).join("")}</div></div>`).join("");
  $("case-title").textContent = current.title;
  renderCases();
  renderStep();
}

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
  const steps = current.steps, s = steps[step];
  $("step").textContent = `${Math.min(step + 1, steps.length + 1)}/${steps.length + 1}`;
  $("score").textContent = fmtNum(score);
  if (!s) {
    $("story").innerHTML = `<b>Time to make your accusation.</b> ${current.accuse}`;
    $("task").innerHTML = "Type the culprit's full name.";
    $("accuse-form").classList.remove("hidden");
    $("hint").classList.add("hidden");
    $("hint-btn").classList.add("hidden");
    $("accuse-name").focus();
    return;
  }
  $("story").innerHTML = s.story;
  $("task").innerHTML = s.task;
  $("hint").classList.add("hidden");
  $("hint-btn").classList.remove("hidden");
  $("hint-btn").innerHTML = `${icon("lightbulb", 16)} Hint · −20 points`;
  hintLevel = 0;
}

const listAnd = items => items.length > 1 ? `${items.slice(0, -1).join(", ")} and ${items.at(-1)}` : items.join("");
const sameSet = (a, b) => a.length === b.length && b.every(x => a.includes(x));

function runQuery() {
  const sql = $("query").value.trim();
  if (!sql) return;
  hideFeedback($("feedback"));
  let result;
  try {
    result = MiniSQL.run(sql, current.db);
  } catch (err) {
    if (!(err instanceof SqlError)) throw err;
    showFeedback($("feedback"), "warn", escapeHtml(err.message));
    Sfx.play("wrong");
    $("results").innerHTML = "";
    return;
  }
  Sfx.play("click");
  renderRows(result);
  const s = current.steps[step];
  if (!s || solved || result.table !== s.table) return;
  const ids = result.rows.map(r => r._id);
  const cols = result.columns.map(c => c.toLowerCase());
  if (!ids.length) return;
  if (!sameSet(ids, s.ids)) {
    showFeedback($("feedback"), "info", `Your query returned ${ids.length} row${ids.length === 1 ? "" : "s"}, but that isn't quite the clue yet. Re-read the task.`);
  } else if (s.columns && !sameSet(cols, s.columns)) {
    showFeedback($("feedback"), "info", `Right rows! Now show <b>only</b> the ${listAnd(s.columns.map(c => `<code class="inline">${c}</code>`))} field${s.columns.length === 1 ? "" : "s"}.`);
  } else if (s.ordered && ids.some((id, i) => id !== s.ids[i])) {
    showFeedback($("feedback"), "info", "Right rows, but not in the right order yet. Sort them with <code class=\"inline\">ORDER BY</code>.");
  } else {
    const points = Math.max(40, (current.points || 100) - hintLevel * 20);
    score += points;
    Arcade.hit(12);
    showFeedback($("feedback"), true, `<b>Clue found: +${points}.</b> ${s.done}`);
    $("log").insertAdjacentHTML("beforeend", `<div class="item clue"><span class="icon-tile icon-tile--sm icon-tile--num" aria-hidden="true">${String(step + 1).padStart(2, "0")}</span><div class="item__main"><div class="item__title">Clue ${step + 1}</div><div class="clue__text">${s.done}</div><code class="clue__query">${escapeHtml(sql)}</code></div></div>`);
    step++;
    renderStep();
  }
}

// The query's result table (renderRows, so it doesn't hide common.js renderResults).
function renderRows(r) {
  if (!r.rows.length) {
    $("results").innerHTML = `<div class="empty sql-empty"><div class="empty__title">No rows</div><div class="empty__body">Nothing in ${escapeHtml(r.table)} matches that condition. Check the spelling and the quotes.</div></div>`;
    return;
  }
  $("results").innerHTML = `<div class="sql-results__meta">${r.rows.length} row${r.rows.length === 1 ? "" : "s"} from ${escapeHtml(r.table)}</div>
    <div class="table-wrap"><table class="table"><thead><tr>${r.columns.map(c => `<th>${escapeHtml(c)}</th>`).join("")}</tr></thead>
    <tbody>${r.rows.map(row => `<tr>${row.values.map(v => `<td>${escapeHtml(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}

$("run").onclick = runQuery;
$("query").addEventListener("keydown", e => {
  if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); runQuery(); }
});
$("hint-btn").onclick = () => {
  const s = current.steps[step];
  if (!s) return;
  hintLevel = Math.min(2, hintLevel + 1);
  hintsUsed++;
  $("hint").classList.remove("hidden");
  $("hint").innerHTML = hintLevel === 1 ? s.hint : `${s.hint}<br>Try: <code class="inline">${escapeHtml(s.answer)}</code>`;
  $("hint-btn").innerHTML = `${icon("lightbulb", 16)} ${hintLevel === 1 ? "Show the query · −20 points" : "Hint shown"}`;
  if (hintLevel === 2) $("hint-btn").classList.add("hidden");
};
$("accuse-form").onsubmit = e => {
  e.preventDefault();
  const name = $("accuse-name").value.trim().toLowerCase().replace(/\s+/g, " ");
  if (!name) return;
  if (name === current.culprit) {
    solved = true;
    score += 200;
    $("accuse-form").classList.add("hidden");
    const p = Profile.get();
    p.stats[bestKey(current.id)] = Math.max(p.stats[bestKey(current.id)] || 0, score);
    Profile.save();
    Arcade.stat(solvedKey(current.id));
    Arcade.unlock("sql-sleuth");
    if (CASES.every(c => stats()[solvedKey(c.id)] > 0)) Arcade.unlock(CASE_BADGE);
    const { record } = Arcade.finish("sql", score, { xp: 60 });
    if (!record) { Sfx.play("win"); confetti(); }
    $("best").textContent = fmtNum(getBest("sql"));
    $("score").textContent = fmtNum(score);
    const who = current.culprit.replace(/\b\w/g, ch => ch.toUpperCase());
    showFeedback($("feedback"), true, `<b>Case closed!</b> ${current.closing} Final score: <b>${fmtNum(score)}</b>${hintsUsed ? ` (${hintsUsed} hint${hintsUsed === 1 ? "" : "s"} used)` : ", with no hints"}.`);
    const next = CASES.find(c => !(stats()[solvedKey(c.id)] > 0)) || CASES[(CASES.indexOf(current) + 1) % CASES.length];
    $("story").innerHTML = `<b>${escapeHtml(who)} confessed.</b> The database is yours to explore: try ORDER BY, OR and NOT.`;
    $("task").innerHTML = next !== current ? `<button type="button" class="btn btn--primary btn--sm" data-next-case="${next.id}">${icon("arrow", 15)} Open case ${CASES.indexOf(next) + 1}: ${next.title}</button>` : "";
    renderCases();
  } else {
    score = Math.max(0, score - 50);
    $("score").textContent = fmtNum(score);
    Arcade.miss();
    showFeedback($("feedback"), false, `The evidence doesn't point to "${escapeHtml($("accuse-name").value)}". ${current.retry}`);
  }
};
$("task").addEventListener("click", e => {
  const b = e.target.closest("[data-next-case]");
  if (b) { openCase(b.dataset.nextCase); window.scrollTo({ top: 0, behavior: "smooth" }); }
});

// Start on the first case that hasn't been solved yet.
openCase((CASES.find(c => !(stats()[solvedKey(c.id)] > 0)) || CASES[0]).id);
