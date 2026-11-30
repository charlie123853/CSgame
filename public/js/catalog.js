// The catalogue shared by the browser and the server (EJS views): games, badges, ranks,
// avatars, icons, spec sections and the navigation. In Node it is loaded with require().
// ---------------------------------------------------------------------------
// Catalogue
// ---------------------------------------------------------------------------
// svg  – the game's icon, a key of ICONS below. This is what the interface shows.
// icon – the old emoji. Kept for code that still reads it; don't render it as chrome.
// ready: false – the game is still a "Coming soon" page. It stays reachable at its address, but
//   it is never the daily challenge and doesn't count towards the Explorer badge. Delete the
//   flag when the game ships.
const GAMES = [
  { id: "invaders", href: "/invaders", name: "Binary Invaders", svg: "invader", icon: "👾", spec: "1.2", cat: "Arcade",
    blurb: "Set the 8 bits on your cannon to match each invader's number before it lands.", daily: { target: 1500, text: "Score 1,500 in Binary Invaders" } },
  { id: "firewall", href: "/firewall", name: "Firewall Defender", svg: "shield-wall", icon: "🛡️", spec: "1.4", cat: "Arcade",
    blurb: "Phishing, malware, SQL injection: pick the right defence before each threat reaches the server.", daily: { target: 1200, text: "Score 1,200 in Firewall Defender" } },
  { id: "hack", href: "/hack", name: "Hack Attack", svg: "shield-alert", icon: "🚨", spec: "1.4", cat: "Puzzles",
    blurb: "Read the intel, name each threat, then spend your budget on the defences that stop them before the hackers strike.", daily: { target: 2400, text: "Score 2,400 in Hack Attack" } },
  { id: "byteword", href: "/byteword", name: "Byteword", svg: "letter", icon: "🔤", spec: "All", cat: "Arcade",
    blurb: "Guess the five-letter computer science word in six tries. A new word every day.", daily: { target: 1, text: "Solve today's Byteword" } },
  { id: "quiz", href: "/quiz", name: "Quiz Blitz", svg: "zap", icon: "⚡", spec: "All", cat: "Arcade",
    blurb: "160+ quick-fire questions on every topic. Answer fast and build a streak multiplier.", daily: { target: 1500, text: "Score 1,500 in Quiz Blitz" } },
  { id: "kernel", href: "/kernel", name: "Kernel Control", svg: "monitor-cog", icon: "🖥️", spec: "1.5", cat: "Arcade",
    blurb: "Requests flood in. Send each one to the right part of the operating system before the queue overflows.", daily: { target: 400, text: "Score 400 in Kernel Control" } },
  { id: "storage", href: "/storage", name: "Storage Shop", svg: "hard-drive", icon: "💾", spec: "1.2", cat: "Arcade",
    blurb: "Customers need storage. Recommend magnetic, optical or solid state – and get the capacity right.", daily: { target: 500, text: "Score 500 in Storage Shop" } },
  { id: "sql", href: "/sql", name: "SQL Detective", svg: "database", icon: "🕵️", spec: "2.2", cat: "Puzzles",
    blurb: "Three case files: a leaked exam, a tuck shop fraud and a website hack. Write SQL queries to catch each culprit.", daily: { target: 1, text: "Crack the case in SQL Detective" } },
  { id: "cpu", href: "/cpu", name: "CPU Simulator", svg: "cpu", icon: "🧠", spec: "1.1", cat: "Puzzles",
    blurb: "Be the control unit: move data between the PC, MAR, MDR and ACC to run a program.", daily: { target: 150, text: "Score 150 in CPU Simulator" } },
  { id: "pixels", href: "/pixels", name: "Pixel Decoder", svg: "image", icon: "🎨", spec: "1.2", cat: "Puzzles",
    blurb: "Decode binary into pixel art, then work out how big the image file is.", daily: { target: 300, text: "Score 300 in Pixel Decoder" } },
  { id: "logic", href: "/logic", name: "Logic Lab", svg: "gate", icon: "🔌", spec: "2.4", cat: "Puzzles",
    blurb: "Read AND, OR and NOT circuits and complete their truth tables.", daily: { target: 150, text: "Score 150 in Logic Lab" } },
  { id: "algorithms", href: "/algorithms", name: "Algorithm Arena", svg: "bars", icon: "📊", spec: "2.1", cat: "Puzzles",
    blurb: "Step through bubble, insertion and merge sort, and binary and linear search, one decision at a time.", daily: { target: 150, text: "Score 150 in Algorithm Arena" } },
  { id: "network", href: "/network", name: "Packet Path", svg: "network", icon: "📡", spec: "1.3", cat: "Puzzles",
    blurb: "Guide a packet across the internet: pick the right protocol, device and route at every hop.", daily: { target: 300, text: "Score 300 in Packet Path" } },
  { id: "topology", href: "/topology", name: "Topology Lab", svg: "topology", icon: "🕸️", spec: "1.3", cat: "Puzzles",
    blurb: "Star or mesh? Break a cable or the switch, then work out who's cut off from the server.", daily: { target: 1200, text: "Score 1,200 in Topology Lab" } },
  { id: "sound", href: "/sound", name: "Sound Studio", svg: "audio", icon: "🎧", spec: "1.2", cat: "Puzzles",
    blurb: "Sample a sound wave, work out file sizes and decode messages written in ASCII.", daily: { target: 300, text: "Score 300 in Sound Studio" } },
  { id: "trace", href: "/trace", name: "Trace Table", svg: "table", icon: "📝", spec: "2.1", cat: "Puzzles",
    blurb: "Be the computer: fill in the trace table line by line for exam-style programs.", daily: { target: 200, text: "Score 200 in Trace Table" } },
  { id: "binary", href: "/binary", name: "Binary Blaster", svg: "binary", icon: "🔢", spec: "1.2", cat: "Practice",
    blurb: "90-second rounds: binary, hex, binary addition, shifts and file sizes.", daily: { target: 200, text: "Score 200 in Binary Blaster" } },
  { id: "tracer", href: "/tracer", name: "Code Tracer", svg: "file-code", icon: "🧾", spec: "2.2", cat: "Practice",
    blurb: "Predict what Exam Reference Language programs output and hunt down bugs.", daily: { target: 100, text: "Score 100 in Code Tracer" } },
  { id: "datadash", href: "/datadash", name: "Data Dash", svg: "braces", icon: "🔣", spec: "2.2", cat: "Practice",
    blurb: "Data types, MOD and DIV, casting, string handling and arrays: work out what each line of code gives, fast.", daily: { target: 1200, text: "Score 1,200 in Data Dash" } },
  { id: "match", href: "/match", name: "Keyword Match", svg: "link", icon: "🧩", spec: "All", cat: "Practice",
    blurb: "Pair key terms with their definitions over five rounds, each board bigger than the last.", daily: { target: 1000, text: "Score 1,000 in Keyword Match" } },
  { id: "law", href: "/law", name: "Cyber Court", svg: "scale", icon: "⚖️", spec: "1.6", cat: "Practice",
    blurb: "You're the judge: decide which law was broken, or whether it's an ethical issue rather than a legal one.", daily: { target: 300, text: "Score 300 in Cyber Court" } },
  { id: "testlab", href: "/testlab", name: "Test Lab", svg: "flask", icon: "🧪", spec: "2.3", cat: "Practice",
    blurb: "Choose normal, boundary, invalid and erroneous test data, and catch syntax and logic errors.", daily: { target: 300, text: "Score 300 in Test Lab" } },
  { id: "translators", href: "/translators", name: "Compile Clash", svg: "languages", icon: "⚙️", spec: "2.5", cat: "Practice",
    blurb: "Compiler, interpreter or assembler? High or low level? Sort the facts before time runs out.", daily: { target: 400, text: "Score 400 in Compile Clash" } },
  { id: "cpurace", href: "/cpurace", name: "CPU Race", svg: "gauge", icon: "🏎️", spec: "1.1", cat: "Arcade",
    blurb: "Which CPU wins? Back clock speed, cores or cache, watch the race, then spot the embedded systems.", daily: { target: 1200, text: "Score 1,200 in CPU Race" } },
  { id: "defrag", href: "/defrag", name: "Defrag Dash", svg: "blocks", icon: "🧩", spec: "1.5", cat: "Puzzles",
    blurb: "Defragment a hard drive block by block, then match utilities and operating system jobs.", daily: { target: 1200, text: "Score 1,200 in Defrag Dash" } },
  { id: "dilemma", href: "/dilemma", name: "Tech Dilemmas", svg: "globe", icon: "🌍", spec: "1.6", cat: "Practice",
    blurb: "Self-checkouts, face recognition, a new phone every year: sort the ethical, legal, cultural, environmental and privacy issues.", daily: { target: 1200, text: "Score 1,200 in Tech Dilemmas" } },
  { id: "flowchart", href: "/flowchart", name: "Flowchart Factory", svg: "flow", icon: "🔀", spec: "2.1", cat: "Puzzles",
    blurb: "Abstraction, decomposition and flowcharts: read the symbols, follow the arrows and fix broken algorithms.", daily: { target: 1200, text: "Score 1,200 in Flowchart Factory" } },
  { id: "gatekeeper", href: "/gatekeeper", name: "Input Gatekeeper", svg: "filter", icon: "🚧", spec: "2.3", cat: "Arcade",
    blurb: "Inputs are queuing at the form: pick the validation check that stops each bad one, and let the good ones through.", daily: { target: 1200, text: "Score 1,200 in Input Gatekeeper" } },
  { id: "gates", href: "/gates", name: "Gate Builder", svg: "circuit", icon: "💡", spec: "2.4", cat: "Puzzles",
    blurb: "Build AND, OR and NOT circuits to match an expression, with a truth table that lights up as you go.", daily: { target: 1200, text: "Score 1,200 in Gate Builder" } },
  { id: "ide", href: "/ide", name: "IDE Detective", svg: "code-window", icon: "🕵️", spec: "2.5", cat: "Puzzles",
    blurb: "Reach for the right IDE tool for each problem, and predict what a compiler and an interpreter do with buggy code.", daily: { target: 1200, text: "Score 1,200 in IDE Detective" } },
  { id: "phish", href: "/phish", name: "Phish Finder", svg: "fish-hook", icon: "🎣", spec: "1.4", cat: "Puzzles",
    blurb: "Click the warning signs in fake emails, texts and web pages, tell phishing from genuine, and name the social engineering trick.", daily: { target: 1200, text: "Score 1,200 in Phish Finder" } },
  { id: "cracker", href: "/cracker", name: "Password Cracker", svg: "password", icon: "🔑", spec: "1.4", cat: "Puzzles",
    blurb: "Count the combinations, build a password a brute-force bot can't crack, and pick the defence that stops each login attack.", daily: { target: 1200, text: "Score 1,200 in Password Cracker" } },
  { id: "malware", href: "/malware", name: "Malware Lab", svg: "virus", icon: "🦠", spec: "1.4", cat: "Puzzles",
    blurb: "Name the malware, scan files for signatures like anti-malware does, predict where a worm spreads, and stop each infection.", daily: { target: 1200, text: "Score 1,200 in Malware Lab" } },
  { id: "hunter", href: "/hunter", name: "Threat Hunter", svg: "radar", icon: "📡", spec: "1.4", cat: "Puzzles",
    blurb: "Read server logs and Wi-Fi captures like a security analyst: spot the attack, decrypt the message and choose the fix.", daily: { target: 1200, text: "Score 1,200 in Threat Hunter" } },
];

// The J277 sections, with the short names used in eyebrows ("Spec 1.2 · Memory and storage").
const SPEC_SECTIONS = {
  "1.1": "Systems architecture",
  "1.2": "Memory and storage",
  "1.3": "Networks, connections and protocols",
  "1.4": "Network security",
  "1.5": "Systems software",
  "1.6": "Ethical, legal, cultural and environmental impact",
  "2.1": "Algorithms",
  "2.2": "Programming fundamentals",
  "2.3": "Producing robust programs",
  "2.4": "Boolean logic",
  "2.5": "Programming languages and IDEs",
};

// Each game (or lesson, or bare spec code) belongs to one of three topic tints, used only in
// icon tiles, spec codes and hover borders: p1 = Paper 1 (sky), p2 = Paper 2 (violet), mix = all topics (pink).
const PAPERS = {
  p1: { short: "Paper 1", name: "Paper 1 · Computer systems" },
  p2: { short: "Paper 2", name: "Paper 2 · Algorithms and programming" },
  mix: { short: "Mixed", name: "All topics · Papers 1 and 2" },
};
function topicOf(x) {
  const spec = String(typeof x === "object" && x ? x.spec : x || "");
  return spec === "All" || !spec ? "mix" : spec[0] === "1" ? "p1" : "p2";
}
for (const g of GAMES) g.topic = topicOf(g);
// "1.2" or "All topics": the text of a .spec-tag.
const specLabel = g => (g.spec === "All" ? "All topics" : g.spec);
// The tooltip for a .spec-tag.
const specTitle = g => (g.spec === "All" ? "Covers every OCR J277 topic" : `OCR J277 ${g.spec} ${SPEC_SECTIONS[g.spec] || ""}`.trim());
// The page-head eyebrow for a game.
const gameEyebrow = g => (g.spec === "All" ? "All topics · Papers 1 and 2" : `Spec ${g.spec} · ${SPEC_SECTIONS[g.spec] || "OCR J277"}`);

// Games in spec order, for grids and lists (GAMES itself stays in the order it was written).
const GAMES_BY_SPEC = (() => {
  const order = ["cpu", "cpurace", "storage", "binary", "invaders", "pixels", "sound", "network", "topology", "firewall", "hack", "phish", "cracker", "malware", "hunter", "kernel", "defrag", "law", "dilemma",
    "flowchart", "algorithms", "trace", "sql", "tracer", "datadash", "testlab", "gatekeeper", "logic", "gates", "translators", "ide", "quiz", "byteword", "match"];
  const rank = g => (order.includes(g.id) ? order.indexOf(g.id) : order.length);
  return GAMES.slice().sort((a, b) => rank(a) - rank(b));
})();
const playableGames = () => GAMES.filter(g => g.ready !== false);

// Today's daily-challenge game. `day` is a "YYYY-MM-DD" key (or a Date, read in local time), so the
// server and every browser agree. Steps through the playable games with a stride that shares no
// factor with their number, so every game comes up once per cycle in a shuffled-looking order.
function dailyGameFor(day = new Date()) {
  const key = day instanceof Date ? day.toLocaleDateString("en-CA") : String(day).slice(0, 10);
  const n = Math.floor(Date.parse(key + "T00:00:00Z") / 86400000);
  const pool = playableGames();
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const stride = [7, 11, 13, 17, 19, 23, 1].find(s => gcd(s, pool.length) === 1);
  return pool[(((n * stride) % pool.length) + pool.length) % pool.length];
}

// svg – the badge's icon (a key of ICONS); icon – its emoji artwork, which the profile may still show.
const BADGES = [
  { id: "first-steps", svg: "gamepad", icon: "🎮", name: "First steps", desc: "Finish your first game" },
  { id: "combo-10", svg: "flame", icon: "🔥", name: "On fire", desc: "Get 10 right in a row" },
  { id: "combo-25", svg: "zap", icon: "☄️", name: "Unstoppable", desc: "Get 25 right in a row" },
  { id: "joker", svg: "lightbulb", icon: "😄", name: "Joker", desc: "Hear 10 of Bit's jokes and facts" },
  { id: "level-5", svg: "star", icon: "⭐", name: "Rising star", desc: "Reach level 5" },
  { id: "level-10", svg: "award", icon: "🌟", name: "Superstar", desc: "Reach level 10" },
  { id: "level-20", svg: "crown", icon: "👑", name: "Legend", desc: "Reach level 20" },
  { id: "daily-1", svg: "calendar", icon: "📅", name: "Daily grind", desc: "Complete a daily challenge" },
  { id: "streak-3", svg: "calendar-check", icon: "🗓️", name: "Hat-trick", desc: "Play three days in a row" },
  { id: "streak-7", svg: "trophy", icon: "🏆", name: "Week warrior", desc: "Play seven days in a row" },
  { id: "explorer", svg: "compass", icon: "🧭", name: "Explorer", desc: "Play every game at least once" },
  { id: "night-owl", svg: "moon", icon: "🦉", name: "Night owl", desc: "Finish a game after 9pm" },
  { id: "early-bird", svg: "sunrise", icon: "🐦", name: "Early bird", desc: "Finish a game before 8am" },
  { id: "perfect-quiz", svg: "target", icon: "💯", name: "Perfectionist", desc: "100% on a Quiz Blitz of 10+ questions" },
  { id: "cards-25", svg: "cards", icon: "🗂️", name: "Word wise", desc: "Learn 25 key terms in Flashcards" },
  { id: "cards-all", svg: "languages", icon: "📚", name: "Walking glossary", desc: "Learn every key term in Flashcards" },
  { id: "binary-boss", svg: "binary", icon: "🔢", name: "Binary boss", desc: "Score 300 in Binary Blaster" },
  { id: "logic-lord", svg: "gate", icon: "🔌", name: "Logic lord", desc: "Solve 10 circuits in a row" },
  { id: "sort-sensei", svg: "bars", icon: "📊", name: "Sort sensei", desc: "Finish bubble, insertion and merge sort" },
  { id: "bug-hunter", svg: "bug", icon: "🐛", name: "Bug hunter", desc: "Find 10 bugs in Code Tracer" },
  { id: "speed-demon", svg: "wind", icon: "💨", name: "Speed demon", desc: "Clear a Keyword Match board of 6+ pairs in under 20s, no mistakes" },
  { id: "invader-ace", svg: "invader", icon: "👾", name: "Invader ace", desc: "Reach wave 5 in Binary Invaders" },
  { id: "firewall-hero", svg: "shield-wall", icon: "🛡️", name: "Firewall hero", desc: "Reach wave 5 in Firewall Defender" },
  { id: "pixel-artist", svg: "image", icon: "🎨", name: "Pixel artist", desc: "Decode 5 images in Pixel Decoder" },
  { id: "sql-sleuth", svg: "database", icon: "🕵️", name: "SQL sleuth", desc: "Solve an SQL Detective case" },
  { id: "case-closed", svg: "shield-check", icon: "🔎", name: "Case closed", desc: "Solve all three SQL Detective cases" },
  { id: "cpu-whisperer", svg: "cpu", icon: "🧠", name: "CPU whisperer", desc: "Run a CPU Simulator program with no mistakes" },
  { id: "wordsmith", svg: "letter", icon: "🔤", name: "Wordsmith", desc: "Solve a Byteword in 3 guesses or fewer" },
  { id: "word-streak", svg: "flame", icon: "🔥", name: "Word streak", desc: "Solve the daily Byteword 5 days in a row" },
  { id: "packet-pro", svg: "network", icon: "📡", name: "Packet pro", desc: "Deliver a packet in Packet Path without a single mistake" },
  { id: "overclocked", svg: "gauge", icon: "🏎️", name: "Overclocked", desc: "Finish a round of CPU Race without a mistake" },
  { id: "tidy-drive", svg: "blocks", icon: "🧩", name: "Tidy drive", desc: "Finish a round of Defrag Dash without a mistake" },
  { id: "big-thinker", svg: "globe", icon: "🌍", name: "Big thinker", desc: "Finish a round of Tech Dilemmas without a mistake" },
  { id: "flow-master", svg: "flow", icon: "🔀", name: "Flow master", desc: "Finish a round of Flowchart Factory without a mistake" },
  { id: "gatekeeper", svg: "filter", icon: "🚧", name: "Gatekeeper", desc: "Finish a round of Input Gatekeeper without a mistake" },
  { id: "circuit-maker", svg: "circuit", icon: "💡", name: "Circuit maker", desc: "Finish a round of Gate Builder without a mistake" },
  { id: "type-safe", svg: "braces", icon: "🔣", name: "Type safe", desc: "Finish a round of Data Dash without a mistake" },
  { id: "debugger", svg: "code-window", icon: "🕵️", name: "Debugger", desc: "Finish a round of IDE Detective without a mistake" },
  { id: "ciso", svg: "shield-alert", icon: "🚨", name: "Chief security officer", desc: "Block every attack in all five levels of Hack Attack" },
  { id: "phish-proof", svg: "fish-hook", icon: "🎣", name: "Phish-proof", desc: "Finish a round of Phish Finder without a mistake" },
  { id: "uncrackable", svg: "password", icon: "🔑", name: "Uncrackable", desc: "Finish a round of Password Cracker without a mistake" },
  { id: "clean-machine", svg: "virus", icon: "🦠", name: "Clean machine", desc: "Finish a round of Malware Lab without a mistake" },
  { id: "eagle-eye", svg: "radar", icon: "📡", name: "Eagle eye", desc: "Finish a round of Threat Hunter without a mistake" },
  { id: "network-architect", svg: "topology", icon: "🕸️", name: "Network architect", desc: "Finish a round of Topology Lab without a single mistake" },
  { id: "storage-tycoon", svg: "hard-drive", icon: "💾", name: "Storage tycoon", desc: "Score 1,000 in Storage Shop" },
  { id: "sound-engineer", svg: "audio", icon: "🎧", name: "Sound engineer", desc: "Score 500 in Sound Studio" },
  { id: "high-court", svg: "scale", icon: "⚖️", name: "High Court judge", desc: "Get 10 verdicts right in a row in Cyber Court" },
  { id: "sysadmin", svg: "monitor-cog", icon: "🖥️", name: "Sysadmin", desc: "Handle 40 requests in one game of Kernel Control" },
  { id: "quality-control", svg: "flask", icon: "🧪", name: "Quality control", desc: "Finish a Test Lab round with no mistakes" },
  { id: "polyglot", svg: "languages", icon: "⚙️", name: "Polyglot", desc: "Sort 20 cards in a row in Compile Clash" },
  { id: "trace-ace", svg: "table", icon: "📝", name: "Trace ace", desc: "Complete 3 trace tables in a row with no mistakes" },
  { id: "pythonista", svg: "terminal", icon: "🐍", name: "Pythonista", desc: "Pass your first Python exercise" },
  { id: "graduate", svg: "school", icon: "🎓", name: "Graduate", desc: "Finish every task in a Python lesson" },
  { id: "star-30", svg: "star", icon: "⭐", name: "Star collector", desc: "Earn 30 stars across the games" },
  { id: "star-60", svg: "award", icon: "🌟", name: "All-star", desc: "Earn all three stars in every game" },
  { id: "full-marks", svg: "check-circle", icon: "✅", name: "Full marks", desc: "Get full marks on an exam question worth 4 marks or more" },
  { id: "challenger", svg: "flame", icon: "🔥", name: "Challenger", desc: "Get full marks on a Challenge exam question" },
  { id: "mock-ace", svg: "clipboard", icon: "📝", name: "Mock ace", desc: "Score 80% or more on a mini mock paper" },
  { id: "quest-master", svg: "target", icon: "🎯", name: "Quest master", desc: "Finish all three daily quests in one day" },
];

const RANKS = [
  [1, "Boot Sequence"], [3, "Bit Flipper"], [5, "Byte Wrangler"], [8, "Loop Master"],
  [11, "Packet Pusher"], [15, "Algorithm Ace"], [20, "Kernel Legend"], [30, "Quantum Overlord"],
];

const AVATARS = ["🙂", "😎", "🤓", "🦊", "🐱", "🐼", "🐸", "🦄", "🐙", "🦖", "🐧", "🦁", "🐯", "🐨", "🐵", "👾", "🤖", "👻", "🎃", "🐲", "🚀", "⚡", "🔥", "🌈", "🍕", "🎧", "🎮", "🧠", "💾", "🛸"];


// Inline SVG icons (Lucide-style: 24px grid, 2px round stroke), used by pages and the
// server-rendered shell. Render one with icon(name, size).
const ICONS = {
  // Interface
  home: '<path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z"/>',
  book: '<path d="M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2z"/><path d="M22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z"/>',
  terminal: '<polyline points="4 17 10 11 4 5"/><path d="M12 19h8"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  users: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0"/><path d="M16 4a4 4 0 0 1 0 8M22 21a7 7 0 0 0-4-6.3"/>',
  school: '<path d="M22 10 12 5 2 10l10 5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>',
  map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  sunrise: '<path d="M12 2v8M4.9 10.9l1.4 1.4M2 18h2M20 18h2M17.7 12.3l1.4-1.4M22 22H2M8 6l4-4 4 4M16 18a4 4 0 0 0-8 0"/>',
  volume: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
  mute: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="m22 9-6 6M16 9l6 6"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  "check-circle": '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  "x-circle": '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6M9 9l6 6"/>',
  circle: '<circle cx="12" cy="12" r="9"/>',
  "circle-half": '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>',
  alert: '<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>',
  lightbulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6M10 22h4"/>',
  star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
  award: '<circle cx="12" cy="8" r="6"/><path d="M15.5 13 17 22l-5-3-5 3 1.5-9"/>',
  crown: '<path d="m2 4 3 12h14l3-12-6 7-4-7-4 7z"/><path d="M5 20h14"/>',
  flame: '<path d="M12 22c4 0 7-3 7-7 0-4-3-6-4-10-2 2-3 4-3 6-1-1-2-2-2-4-2 2-5 5-5 8 0 4 3 7 7 7z"/>',
  heart: '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  compass: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
  bug: '<rect x="8" y="6" width="8" height="14" rx="4"/><path d="M12 20v-9M8 13H4M20 13h-4M9.5 6 8 3.5M14.5 6 16 3.5M8.5 9.5 5 8M15.5 9.5 19 8M8.5 17 5 19M15.5 17 19 19"/>',
  wind: '<path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2M9.6 4.6A2 2 0 1 1 11 8H2M12.6 19.4A2 2 0 1 0 14 16H2"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  "calendar-check": '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M9 16l2 2 4-4"/>',
  chevron: '<polyline points="9 18 15 12 9 6"/>',
  up: '<polyline points="18 15 12 9 6 15"/>',
  down: '<polyline points="6 9 12 15 18 9"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  "arrow-left": '<path d="M19 12H5M11 18l-6-6 6-6"/>',
  external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><path d="M21 12H9"/>',
  play: '<polygon points="6 4 20 12 6 20 6 4"/>',
  pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
  stop: '<rect x="5" y="5" width="14" height="14" rx="2"/>',
  skip: '<polygon points="5 4 15 12 5 20 5 4"/><path d="M19 5v14"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>',
  reset: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  swap: '<path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><path d="M12 15V3"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  cards: '<rect x="8" y="3" width="13" height="16" rx="2"/><path d="M5 6.5 3.1 7.4a1.5 1.5 0 0 0-.7 2l4.7 10.5a1.5 1.5 0 0 0 2 .7l1.9-.9"/><path d="M12 9h5M12 13h3"/>',
  clipboard: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
  "id-card": '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8.5" cy="11" r="2.5"/><path d="M5 16.5a3.5 3.5 0 0 1 7 0M15 10h4M15 14h3"/>',
  "eye-off": '<path d="M10.7 5.1A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a17.7 17.7 0 0 1-2.4 3.4M6.6 6.6C3.7 8.4 2 12 2 12s3.5 7 10 7a9.6 9.6 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2M2 2l20 20"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  gamepad: '<rect x="2" y="6" width="20" height="12" rx="4"/><path d="M6 12h4M8 10v4M15 11h.01M18 13h.01"/>',
  "shield-check": '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  "file-text": '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
  text: '<path d="M21 6H3M15 12H3M17 18H3"/>',
  // Programming (lessons)
  code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
  hash: '<path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"/>',
  branch: '<path d="M6 3v12"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/>',
  repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
  type: '<polyline points="4 7 4 4 20 4 20 7"/><path d="M9 20h6M12 4v16"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  braces: '<path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1"/><path d="M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1"/>',
  grid: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
  // Games (one per game; see GAMES[].svg)
  invader: '<path d="M8 2l2 3h4l2-3"/><rect x="4" y="5" width="16" height="11" rx="4"/><path d="M9 10h.01M15 10h.01"/><path d="M4 11H2v4M20 11h2v4M8 16l-2 5M16 16l2 5M10 19h4"/>',
  "shield-wall": '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M4 9h16M4.5 14h15M12 9v5M8 14v3.5M16 14v3.5M9 4v5M15 4v5"/>',
  letter: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m8 16 4-9 4 9M9.5 13h5"/>',
  zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
  database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/>',
  cpu: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
  gate: '<path d="M7 5h5a7 7 0 0 1 0 14H7z"/><path d="M2 9h5M2 15h5M19 12h3"/>',
  bars: '<path d="M4 20h16"/><rect x="5" y="12" width="3" height="5" rx="1"/><rect x="10.5" y="8" width="3" height="9" rx="1"/><rect x="16" y="4" width="3" height="13" rx="1"/>',
  binary: '<rect x="14" y="14" width="4" height="6" rx="2"/><rect x="6" y="4" width="4" height="6" rx="2"/><path d="M6 20h4M14 10h4M6 14h2v6M14 4h2v6"/>',
  "file-code": '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="m10 12-2 2.5 2 2.5M14 17l2-2.5-2-2.5"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  gauge: '<path d="M12 14l4.5-4.5"/><path d="M3.3 19a10 10 0 1 1 17.4 0"/><circle cx="12" cy="14" r="1.6"/>',
  blocks: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 17.5h7M17.5 14v7"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>',
  flow: '<rect x="7" y="2" width="10" height="5" rx="2.5"/><path d="M12 7v3M12 10l5 4-5 4-5-4zM12 18v4"/>',
  filter: '<path d="M3 4h18l-7 8.5V19l-4 2v-8.5z"/>',
  circuit: '<path d="M6 6h5a6 6 0 0 1 0 12H6z"/><path d="M2 9h4M2 15h4M17 12h5"/>',
  "code-window": '<rect x="2" y="3" width="20" height="18" rx="2"/><path d="M2 8h20M9 12l-3 3 3 3M15 12l3 3-3 3"/>',
  "shield-alert": '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v4M12 16h.01"/>',
  "fish-hook": '<path d="M15 5v8a5 5 0 0 1-10 0V9l3 3"/><circle cx="15" cy="3.5" r="1.5"/>',
  password: '<rect x="2" y="7" width="20" height="10" rx="2"/><path d="M6.5 10.5v3M5 11.3l3 1.4M8 11.3l-3 1.4M12 10.5v3M10.5 11.3l3 1.4M13.5 11.3l-3 1.4M16.5 14h3"/>',
  virus: '<circle cx="12" cy="12" r="5"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5M4.9 4.9l3.6 3.6M15.5 15.5l3.6 3.6M4.9 19.1l3.6-3.6M15.5 8.5l3.6-3.6"/>',
  radar: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.5"/><path d="m12 12 7-7"/>',
  topology: '<circle cx="12" cy="12" r="2.6"/><circle cx="4.5" cy="5" r="2"/><circle cx="19.5" cy="5" r="2"/><circle cx="4.5" cy="19" r="2"/><circle cx="19.5" cy="19" r="2"/><path d="M6.2 6.4l3.8 3.7M17.8 6.4L14 10.1M6.2 17.6l3.8-3.7M17.8 17.6L14 13.9M6.6 5h10.8M6.6 19h10.8"/>',
  network: '<rect x="16" y="16" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="9" y="2" width="6" height="6" rx="1"/><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3M12 12V8"/>',
  "hard-drive": '<path d="M22 12H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/><path d="M6 16h.01M10 16h.01"/>',
  audio: '<path d="M2 10v3M6 6v11M10 3v18M14 8v7M18 5v13M22 10v3"/>',
  scale: '<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1z"/><path d="M7 21h10M12 3v18M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>',
  "monitor-cog": '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/><circle cx="12" cy="10" r="2.5"/><path d="M12 6v1.5M12 12.5V14M8 10h1.5M14.5 10H16"/>',
  flask: '<path d="M10 2v7.53a2 2 0 0 1-.21.9L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.07-10.12a2 2 0 0 1-.21-.9V2"/><path d="M8.5 2h7M7 16h10"/>',
  languages: '<path d="m5 8 6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6"/>',
  table: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 9v12M15 9v12"/>',
  smartphone: '<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>',
  laptop: '<rect x="4" y="4" width="16" height="11" rx="2"/><path d="M2 19h20"/>',
  "wifi-off": '<path d="m2 2 20 20"/><path d="M8.5 16.5a5 5 0 0 1 7 0"/><path d="M5 12.9a10 10 0 0 1 5.2-2.8"/><path d="M19 12.9a10 10 0 0 0-2.3-1.7"/><path d="M2 8.8a15 15 0 0 1 4.2-2.7"/><path d="M22 8.8a15 15 0 0 0-11.3-3.8"/><path d="M12 20h.01"/>',
  "share-up": '<path d="M12 3v12"/><path d="m8 7 4-4 4 4"/><path d="M8 11H6a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-2"/>',
  "plus-square": '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/>',
};
// An inline SVG icon. `cls` adds a class (e.g. "icon--fill" for a filled heart).
function icon(name, size = 18, cls = "") {
  return `<svg${cls ? ` class="${cls}"` : ""} width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name] || ""}</svg>`;
}


// Bit, CSGame's mascot: the logo's purple tile as a little computer, with a face on its screen and the
// logo's green cursor for a mouth. Pressing Bit gets a joke or a fact (common.js). mood: "happy",
// "wave", "cheer", "think" or "confused". Each drawing gets its own gradient ids, so one hidden copy
// can't blank out the others.
let mascotCount = 0;
function mascotSVG({ mood = "happy", size = 96, cls = "" } = {}) {
  const id = `bit${++mascotCount}`;
  const eye = (x, extra = "") => `<rect class="mascot__eye" x="${x}" y="50" width="11" height="16" rx="5.5" fill="#ecfeff"${extra}/>`;
  const arc = x => `<path d="M${x} 61q5.5-9 11 0" fill="none" stroke="#ecfeff" stroke-width="4.5" stroke-linecap="round"/>`;
  const armDown = side => `<rect class="mascot__arm mascot__arm--${side}" x="${side === "l" ? 3 : 104}" y="62" width="13" height="24" rx="6.5" fill="#6d28d9"/>`;
  // A raised arm leans out from the shoulder; the group is what waves.
  const armUp = side => `<g class="mascot__arm mascot__arm--${side} mascot__arm--up"><rect x="${side === "l" ? 4 : 103}" y="34" width="13" height="30" rx="6.5" fill="#6d28d9" transform="rotate(${side === "l" ? -24 : 24} ${side === "l" ? 12 : 108} 62)"/></g>`;
  const cursor = '<rect class="mascot__mouth" x="54" y="73" width="12" height="5" rx="2" fill="#34d399"/>';
  const faces = {
    happy: eye(41) + eye(68) + cursor,
    wave: eye(41) + eye(68) + cursor,
    cheer: arc(41) + arc(68) + '<path d="M50 71q10 11 20 0z" fill="#34d399"/>',
    think: '<rect class="mascot__eye" x="44" y="47" width="10" height="13" rx="5" fill="#ecfeff"/><rect class="mascot__eye" x="70" y="47" width="10" height="13" rx="5" fill="#ecfeff"/>' +
      [51, 58, 65].map(x => `<rect x="${x}" y="73" width="5" height="5" rx="1.5" fill="#34d399"/>`).join(""),
    confused: eye(41) + '<rect class="mascot__eye" x="69" y="54" width="9" height="10" rx="4.5" fill="#ecfeff"/>' +
      '<path d="M50 76q5-5 10 0t10 0" fill="none" stroke="#34d399" stroke-width="3.5" stroke-linecap="round"/>',
  };
  const arms = mood === "cheer" ? armUp("l") + armUp("r") : mood === "wave" ? armDown("l") + armUp("r") : armDown("l") + armDown("r");
  const extra = mood === "confused" ? '<text class="mascot__extra" x="104" y="22" font-size="22" font-weight="800" fill="#8b5cf6" font-family="system-ui, sans-serif">?</text>'
    : mood === "think" ? '<circle class="mascot__extra" cx="104" cy="22" r="6" fill="#c4b5fd"/><circle class="mascot__extra" cx="112" cy="9" r="3.5" fill="#c4b5fd"/>' : "";
  return `<svg class="mascot mascot--${mood}${cls ? " " + cls : ""}" viewBox="0 0 120 130" overflow="visible" width="${size}" height="${Math.round(size * 130 / 120)}" aria-hidden="true" focusable="false">
<defs><linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9b6dff"/><stop offset="1" stop-color="#5b21b6"/></linearGradient>
<linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e1b4b"/><stop offset="1" stop-color="#2e1065"/></linearGradient></defs>
<ellipse class="mascot__shadow" cx="60" cy="120" rx="30" ry="4" fill="#000" opacity=".14"/>
<g class="mascot__bob">${extra}<path d="M60 22V12" stroke="#6d28d9" stroke-width="4" stroke-linecap="round"/><circle class="mascot__signal" cx="60" cy="9" r="5.5" fill="#34d399"/>
${arms}<rect x="34" y="102" width="18" height="13" rx="5" fill="#4c1d95"/><rect x="68" y="102" width="18" height="13" rx="5" fill="#4c1d95"/>
<rect x="12" y="20" width="96" height="88" rx="26" fill="url(#${id}b)"/><rect x="12.75" y="20.75" width="94.5" height="86.5" rx="25.25" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="1.5"/>
<ellipse cx="42" cy="27.5" rx="17" ry="3" fill="#fff" opacity=".2"/><rect x="24" y="34" width="72" height="56" rx="16" fill="url(#${id}s)"/>
<g class="mascot__face"><circle cx="35" cy="73" r="4" fill="#f472b6" opacity=".5"/><circle cx="85" cy="73" r="4" fill="#f472b6" opacity=".5"/>${faces[mood] || faces.happy}</g></g></svg>`;
}
// A game's cover art is its topic's colour, nudged a little round the colour wheel so neighbouring
// tiles differ: the same nudge for a game every time.
const coverHue = g => [-14, -7, 0, 7, 14][[...g.id].reduce((t, c) => t + c.charCodeAt(0), 0) % 5];

// What Bit says when pressed (and in the assistant, when asked for a joke): jokes, facts and exam tips.
// Simple HTML: only <b>.
const BIT_LINES = [
  "There are <b>10</b> kinds of people: those who understand binary and those who don't.",
  "Why do programmers prefer dark mode? Because light attracts <b>bugs</b>.",
  "I'd tell you a UDP joke, but you might not get it.",
  "How many programmers does it take to change a light bulb? None: that's a <b>hardware</b> problem.",
  "Fun fact: the first computer \"bug\" was a real moth, found stuck in a relay in <b>1947</b>.",
  "Why did the programmer quit? They didn't get <b>arrays</b>.",
  "Fun fact: <b>Ada Lovelace</b> wrote the first published computer program, in 1843.",
  "An SQL query walks into a bar, goes up to two tables and asks: \"Can I <b>JOIN</b> you?\"",
  "Fun fact: hexadecimal <b>FF</b> is 255, which is 1111 1111 in binary.",
  "Why was the computer cold? It left its <b>Windows</b> open.",
  "Fun fact: <b>Grace Hopper</b> made one of the first compilers, in 1952.",
  "Debugging is being the detective in a crime film where you're also the culprit.",
  "Exam tip: an <b>explain</b> question wants a reason. Try adding \"because…\" to your answer.",
  "Why do Python programmers wear glasses? Because they can't <b>C</b>.",
  "Fun fact: <b>Alan Turing</b> described a general-purpose computer in 1936, before anyone had built one.",
  "Fun fact: <b>Boolean</b> logic is named after George Boole, who wrote about it in 1854.",
  "Why did the function stop calling? It had too many <b>arguments</b>.",
  "Exam tip: in a trace table, write down <b>every</b> change to a variable, in order.",
  "A byte walks into a bar. The barman says: \"You look a <b>bit</b> off.\"",
  "Every mark you earn in exam practice is worth <b>4 XP</b>. Keep going!",
];

// Bit as a button: pressing it gets a joke or a fact in a speech bubble.
const mascot = (opts = {}) => `<button type="button" class="mascot-btn${opts.wrap ? " " + opts.wrap : ""}" data-mascot aria-label="Bit, the CSGame mascot. Press for a computer science joke or fact.">${mascotSVG(opts)}</button>`;

// The sidebar navigation, which depends on who is signed in. Each link: id (matched against the
// page's `active`), href, name, svg, and optionally `match` (more `active` ids that light it up).
const NAV_LINKS = {
  home: { id: "home", href: "/", name: "Home", svg: "home" },
  games: { id: "games", href: "/#games", name: "Games", svg: "gamepad", match: GAMES.map(g => g.id) },
  exam: { id: "exam", href: "/exam", name: "Exam practice", svg: "clipboard" },
  practice: { id: "practice", href: "/papers", name: "Practice papers", svg: "edit" },
  homework: { id: "homework", href: "/homework", name: "Homework", svg: "calendar-check" },
  papers: { id: "papers", href: "/teacher/papers", name: "Exam papers", svg: "file-text" },
  learn: { id: "learn", href: "/learn", name: "Python lessons", svg: "book" },
  playground: { id: "playground", href: "/playground", name: "Python playground", svg: "terminal" },
  spec: { id: "spec", href: "/spec", name: "Spec map", svg: "map" },
  flashcards: { id: "flashcards", href: "/flashcards", name: "Flashcards", svg: "cards" },
  leaderboard: { id: "leaderboard", href: "/leaderboard", name: "Leaderboard", svg: "trophy" },
  profile: { id: "profile", href: "/profile", name: "Profile & badges", svg: "user" },
  teacher: { id: "teacher", href: "/teacher", name: "Teacher dashboard", svg: "school" },
  announce: { id: "announce", href: "/admin/email", name: "Email everyone", svg: "mail" },
  status: { id: "status", href: "/status", name: "Server status", svg: "monitor-cog" },
};
// role: "teacher", "student", or anything else for a guest. admin: the site's owner (ADMIN_EMAIL).
function navFor(role, { admin = false } = {}) {
  const L = NAV_LINKS;
  if (role === "teacher") return [
    { label: "Teaching", links: [{ ...L.teacher, name: "My classes & lessons" }, L.papers, { ...L.leaderboard, name: "Class leaderboards" }, L.spec, ...(admin ? [L.announce, L.status] : [])] },
    { label: "For students", links: [L.home, L.games, L.exam, L.practice, L.flashcards, L.learn, L.playground] },
  ];
  const menu = { label: "Menu", links: [L.home, L.games, L.exam, L.practice, L.flashcards, L.learn, L.playground, L.spec, L.leaderboard, L.profile] };
  if (role === "student") return [{ ...menu, links: [L.home, L.homework, ...menu.links.slice(1)] }];
  return [menu, { label: "Teachers", links: [L.teacher] }];
}
// Kept for older code: the guest navigation.
const NAV = navFor(null);


// Star targets for each game's best score: [one star, two stars, three stars]. Two stars is the
// daily challenge target (or, for Byteword and SQL Detective, a good solve); three takes a strong round.
const STAR_TARGETS = {
  invaders: [600, 1500, 3000], firewall: [500, 1200, 2500], byteword: [100, 300, 400], quiz: [600, 1500, 2500],
  kernel: [150, 400, 800], storage: [200, 500, 1000], sql: [450, 650, 800], cpu: [80, 150, 400],
  pixels: [150, 300, 500], logic: [60, 150, 300], algorithms: [60, 150, 300], network: [120, 300, 500],
  sound: [120, 300, 500], trace: [80, 200, 380], binary: [100, 200, 350], tracer: [50, 100, 200],
  match: [500, 1000, 1500], law: [120, 300, 450], testlab: [150, 300, 360], translators: [200, 400, 520], datadash: [600, 1200, 1700],
  topology: [600, 1200, 1700], hack: [1200, 2400, 3200],
  cpurace: [600, 1200, 1700], defrag: [600, 1200, 1700], dilemma: [600, 1200, 1700], flowchart: [600, 1200, 1700],
  gatekeeper: [600, 1200, 1700], gates: [600, 1200, 1700], ide: [600, 1200, 1700],
  phish: [600, 1200, 1700], cracker: [600, 1200, 1700], malware: [600, 1200, 1700], hunter: [600, 1200, 1700],
};
const starTargets = gameId => STAR_TARGETS[gameId] || null;
function starsFor(gameId, score) {
  const t = STAR_TARGETS[gameId];
  return t && score > 0 ? t.filter(x => score >= x).length : 0;
}
const STAR_TOTAL = GAMES.filter(g => STAR_TARGETS[g.id]).length * 3;

if (typeof module !== "undefined") module.exports = {
  GAMES, GAMES_BY_SPEC, BADGES, RANKS, AVATARS, ICONS, icon, mascotSVG, mascot, coverHue, BIT_LINES, NAV, navFor, SPEC_SECTIONS, PAPERS,
  topicOf, specLabel, specTitle, gameEyebrow, playableGames, dailyGameFor,
  STAR_TARGETS, starTargets, starsFor, STAR_TOTAL,
};
