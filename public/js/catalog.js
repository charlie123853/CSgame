// The catalogue shared by the browser and the server (EJS views): games, badges, ranks,
// avatars, icons and the navigation. In Node it is loaded with require().
// ---------------------------------------------------------------------------
// Catalogue
// ---------------------------------------------------------------------------
const GAMES = [
  { id: "invaders", href: "/invaders", name: "Binary Invaders", icon: "👾", spec: "1.2", cat: "Arcade", isNew: true, c1: "#7c3aed", c2: "#db2777",
    blurb: "Set the bits on your laser cannon to blast the invaders before they land.", daily: { target: 1500, text: "Score 1,500 in Binary Invaders" } },
  { id: "firewall", href: "/firewall", name: "Firewall Defender", icon: "🛡️", spec: "1.4", cat: "Arcade", isNew: true, c1: "#0ea5e9", c2: "#1e3a8a",
    blurb: "Phishing, malware, SQL injection… deploy the right defence before threats hit the server.", daily: { target: 1200, text: "Score 1,200 in Firewall Defender" } },
  { id: "byteword", href: "/byteword", name: "Byteword", icon: "🔤", spec: "All", cat: "Arcade", isNew: true, c1: "#16a34a", c2: "#065f46",
    blurb: "Guess the five-letter computer science word in six tries. New word every day.", daily: { target: 1, text: "Solve today's Byteword" } },
  { id: "quiz", href: "/quiz", name: "Quiz Blitz", icon: "⚡", spec: "All", cat: "Arcade", c1: "#f59e0b", c2: "#b45309",
    blurb: "160+ rapid-fire questions on every topic. Answer fast and build a streak multiplier.", daily: { target: 1500, text: "Score 1,500 in Quiz Blitz" } },
  { id: "kernel", href: "/kernel", name: "Kernel Control", icon: "🖥️", spec: "1.5", cat: "Arcade", c1: "#0d9488", c2: "#134e4a",
    blurb: "Requests flood in. Send each one to the right part of the operating system before the queue overflows.", daily: { target: 400, text: "Score 400 in Kernel Control" } },
  { id: "storage", href: "/storage", name: "Storage Shop", icon: "💾", spec: "1.2", cat: "Arcade", c1: "#d97706", c2: "#92400e",
    blurb: "Customers need storage. Recommend magnetic, optical or solid state – and get the capacity right.", daily: { target: 500, text: "Score 500 in Storage Shop" } },
  { id: "sql", href: "/sql", name: "SQL Detective", icon: "🕵️", spec: "2.2", cat: "Puzzles", isNew: true, c1: "#0f766e", c2: "#1e293b",
    blurb: "The exam papers have been leaked. Write SQL queries to find the culprit.", daily: { target: 1, text: "Crack the case in SQL Detective" } },
  { id: "cpu", href: "/cpu", name: "CPU Simulator", icon: "🧠", spec: "1.1", cat: "Puzzles", isNew: true, c1: "#9333ea", c2: "#312e81",
    blurb: "Be the control unit: move data between the PC, MAR, MDR and ACC to run a program.", daily: { target: 150, text: "Score 150 in CPU Simulator" } },
  { id: "pixels", href: "/pixels", name: "Pixel Decoder", icon: "🎨", spec: "1.2", cat: "Puzzles", isNew: true, c1: "#ec4899", c2: "#f97316",
    blurb: "Decode binary into pixel art, then work out how big the file is.", daily: { target: 300, text: "Score 300 in Pixel Decoder" } },
  { id: "logic", href: "/logic", name: "Logic Lab", icon: "🔌", spec: "2.4", cat: "Puzzles", c1: "#22c55e", c2: "#0369a1",
    blurb: "Read AND, OR and NOT circuits and complete their truth tables.", daily: { target: 150, text: "Score 150 in Logic Lab" } },
  { id: "algorithms", href: "/algorithms", name: "Algorithm Arena", icon: "📊", spec: "2.1", cat: "Puzzles", c1: "#6366f1", c2: "#0891b2",
    blurb: "Be the computer for bubble, insertion and merge sort, binary and linear search.", daily: { target: 150, text: "Score 150 in Algorithm Arena" } },
  { id: "network", href: "/network", name: "Packet Path", icon: "📡", spec: "1.3", cat: "Puzzles", c1: "#0891b2", c2: "#1e40af",
    blurb: "Guide a packet across the internet: pick the right protocol, device and route at every hop.", daily: { target: 300, text: "Score 300 in Packet Path" } },
  { id: "sound", href: "/sound", name: "Sound Studio", icon: "🎧", spec: "1.2", cat: "Puzzles", c1: "#db2777", c2: "#7e22ce",
    blurb: "Sample a sound wave, work out file sizes and decode messages written in ASCII.", daily: { target: 300, text: "Score 300 in Sound Studio" } },
  { id: "trace", href: "/trace", name: "Trace Table", icon: "📝", spec: "2.1", cat: "Puzzles", c1: "#0369a1", c2: "#1e3a8a",
    blurb: "Be the computer: fill in the trace table line by line for exam-style programs.", daily: { target: 200, text: "Score 200 in Trace Table" } },
  { id: "binary", href: "/binary", name: "Binary Blaster", icon: "🔢", spec: "1.2", cat: "Practice", c1: "#0284c7", c2: "#7c3aed",
    blurb: "90-second rounds: binary, hex, binary addition, shifts and file sizes.", daily: { target: 200, text: "Score 200 in Binary Blaster" } },
  { id: "tracer", href: "/tracer", name: "Code Tracer", icon: "🧾", spec: "2.2", cat: "Practice", c1: "#475569", c2: "#7c3aed",
    blurb: "Predict what Exam Reference Language programs output and hunt down bugs.", daily: { target: 100, text: "Score 100 in Code Tracer" } },
  { id: "match", href: "/match", name: "Keyword Match", icon: "🧩", spec: "All", cat: "Practice", c1: "#e11d48", c2: "#7c2d12",
    blurb: "Pair key terms with their definitions against the clock.", daily: { target: 600, text: "Score 600 in Keyword Match" } },
  { id: "law", href: "/law", name: "Cyber Court", icon: "⚖️", spec: "1.6", cat: "Practice", c1: "#475569", c2: "#1e293b",
    blurb: "You're the judge: decide which law was broken, or whether it's an ethical issue rather than a legal one.", daily: { target: 300, text: "Score 300 in Cyber Court" } },
  { id: "testlab", href: "/testlab", name: "Test Lab", icon: "🧪", spec: "2.3", cat: "Practice", c1: "#ea580c", c2: "#9a3412",
    blurb: "Choose normal, boundary, invalid and erroneous test data, and catch syntax and logic errors.", daily: { target: 300, text: "Score 300 in Test Lab" } },
  { id: "translators", href: "/translators", name: "Compile Clash", icon: "⚙️", spec: "2.5", cat: "Practice", c1: "#4f46e5", c2: "#312e81",
    blurb: "Compiler, interpreter or assembler? High or low level? Sort the facts before time runs out.", daily: { target: 400, text: "Score 400 in Compile Clash" } },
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
  { id: "packet-pro", icon: "📡", name: "Packet pro", desc: "Deliver a packet in Packet Path without a single mistake" },
  { id: "storage-tycoon", icon: "💾", name: "Storage tycoon", desc: "Score 1,000 in Storage Shop" },
  { id: "sound-engineer", icon: "🎧", name: "Sound engineer", desc: "Score 500 in Sound Studio" },
  { id: "high-court", icon: "⚖️", name: "High Court judge", desc: "Get 10 verdicts right in a row in Cyber Court" },
  { id: "sysadmin", icon: "🖥️", name: "Sysadmin", desc: "Handle 40 requests in one game of Kernel Control" },
  { id: "quality-control", icon: "🧪", name: "Quality control", desc: "Finish a Test Lab round with no mistakes" },
  { id: "polyglot", icon: "⚙️", name: "Polyglot", desc: "Sort 20 cards in a row in Compile Clash" },
  { id: "trace-ace", icon: "📝", name: "Trace ace", desc: "Complete 3 trace tables in a row with no mistakes" },
  { id: "pythonista", icon: "🐍", name: "Pythonista", desc: "Pass your first Python exercise" },
  { id: "graduate", icon: "🎓", name: "Graduate", desc: "Finish every task in a Python lesson" },
];

const RANKS = [
  [1, "Boot Sequence"], [3, "Bit Flipper"], [5, "Byte Wrangler"], [8, "Loop Master"],
  [11, "Packet Pusher"], [15, "Algorithm Ace"], [20, "Kernel Legend"], [30, "Quantum Overlord"],
];

const AVATARS = ["🙂", "😎", "🤓", "🦊", "🐱", "🐼", "🐸", "🦄", "🐙", "🦖", "🐧", "🦁", "🐯", "🐨", "🐵", "👾", "🤖", "👻", "🎃", "🐲", "🚀", "⚡", "🔥", "🌈", "🍕", "🎧", "🎮", "🧠", "💾", "🛸"];


// Inline SVG icons (Lucide-style), used by pages and the server-rendered sidebar.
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


const NAV = [
  { label: "Menu", links: [
    { id: "home", href: "/", name: "Home", svg: "home" },
    { id: "learn", href: "/learn", name: "Python lessons", svg: "book" },
    { id: "playground", href: "/playground", name: "Python playground", svg: "terminal" },
    { id: "leaderboard", href: "/leaderboard", name: "Leaderboard", svg: "trophy" },
    { id: "profile", href: "/profile", name: "Profile & badges", svg: "user" },
  ] },
  ...["Arcade", "Puzzles", "Practice"].map(cat => ({ label: cat, links: GAMES.filter(g => g.cat === cat).map(g => ({ id: g.id, href: g.href, name: g.name, emoji: g.icon, isNew: g.isNew })) })),
  { label: "Teachers", links: [
    { id: "teacher", href: "/teacher", name: "Teacher dashboard", svg: "school" },
    { id: "spec", href: "/spec", name: "Spec map", svg: "map" },
  ] },
];


if (typeof module !== "undefined") module.exports = { GAMES, BADGES, RANKS, AVATARS, ICONS, icon, NAV };
