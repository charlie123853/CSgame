// What's new on CSGame, newest first. Add an entry at the top whenever an update is worth telling people
// about. Everyone who has used the site before sees it once, in a "What's new" window the next time they
// open a page (whatsNew() in common.js), and /changelog lists every entry. Shared by the server and browser.
//   id     – unique; a later update has a later id (the date, then -2, -3 for more on the same day)
//   date   – the day it went live, "YYYY-MM-DD"
//   title  – the update in a few words
//   items  – what changed: { icon (an ICONS name), title, text, href? (a page to try it on),
//            bit? (true: a button that opens Bit), for? ("students" or "teachers": only they see it) }
const CHANGELOG = [
  {
    id: "2026-11-30", date: "2026-11-30", title: "Flashcards and Data Dash",
    items: [
      { icon: "cards", title: "Flashcards", href: "/flashcards", text: "All 125 key terms as flashcards. The ones you know come back less often and the ones you don't come back tomorrow, so they stick for the exam." },
      { icon: "braces", title: "New game: Data Dash", href: "/datadash", text: "Data types, MOD and DIV, casting, string handling and arrays in Exam Reference Language (spec 2.2), with new numbers every round." },
      { icon: "mail", title: "A nudge when you've been away", href: "/profile", for: "students", text: "Haven't played for a week? CSGame emails you what's waiting: homework, a topic to revise and flashcards that are due. You can turn it off on your profile." },
      { icon: "mail", title: "Your classes, by email", for: "teachers", text: "Away for a couple of weeks? You'll get an email saying how many of each class have played and how their homework is going." },
    ],
  },
  {
    id: "2026-11-18", date: "2026-11-18", title: "Goals, topics and challenges",
    items: [
      { icon: "target", title: "A weekly goal", href: "/", text: "Pick how much XP to earn each week and hit it for a <b>+100 XP</b> bonus. Add your exam date for a countdown." },
      { icon: "trophy", title: "A new league every week", href: "/leaderboard", for: "students", text: "Your class leaderboard now starts again every Monday, so anyone can top it. Your home page shows your place." },
      { icon: "map", title: "Your topics", href: "/", text: "A ring for every section of the spec fills as you practise, and <b>Revise this next</b> picks the one thing that will help most." },
      { icon: "share", title: "Challenge a friend", text: "Send a link from any game's results. Your friend sees your score to beat on the game's banner." },
      { icon: "search", title: "Search everything", text: "Press <b>Ctrl K</b>, or the search button, to find any game, lesson, topic or key term, with its meaning." },
      { icon: "smartphone", title: "A tab bar on phones", text: "Home, Games, Exam, Python and Me are always a tap away at the bottom of the screen." },
    ],
  },
  {
    id: "2026-11-15", date: "2026-11-15", title: "Made for every screen",
    items: [
      { icon: "smartphone", title: "Fits your screen", text: "Tablets get three games a row and cards side by side, big monitors get a wider page, and a phone held sideways shows the game instead of just its banner." },
      { icon: "check-circle", title: "Easier to tap", text: "Buttons, links and chips are bigger on touch screens, and tapping a box to type no longer zooms an iPhone in." },
      { icon: "zap", title: "Livelier", text: "A bar shows the next page loading the moment you tap a link, cards rise into view as you scroll, numbers count up, and game icons wiggle when you point at them." },
    ],
  },
  {
    id: "2026-11-13", date: "2026-11-13", title: "CSGame is an app",
    items: [
      { icon: "smartphone", title: "Install CSGame on any device", href: "/app", text: "Add CSGame to your phone's home screen, or install it on your laptop or Chromebook. It opens full screen with its own icon, like any other app." },
      { icon: "wifi-off", title: "Play offline", href: "/app", text: "Once it's installed, every game, exam practice, the practice papers and the spec map work with no internet connection. Your progress saves on your device and syncs to your account when you're back online." },
    ],
  },
  {
    id: "2026-11-10-5", date: "2026-11-10", title: "A fresh coat of paint",
    items: [
      { icon: "star", title: "Every page has its own colours", text: "Python lessons, exam practice, practice papers, the leaderboard and the rest each open on a banner in their own colour." },
      { icon: "home", title: "A warmer welcome", href: "/", text: "Your home page greets you on a banner with your level and XP." },
      { icon: "award", title: "Badges are medals now", href: "/profile", for: "students", text: "Every badge you earn is a gold medal on your profile." },
    ],
  },
  {
    id: "2026-11-10-4", date: "2026-11-10", title: "A more polished way to play",
    items: [
      { icon: "gamepad", title: "Every game has its own banner", href: "/#games", text: "Each game opens in its own colours and cover art, with a track showing your best score and how far you are from each star." },
      { icon: "target", title: "See how your round is going", text: "A progress bar fills green or red as you answer, your score counts up, and every answer is explained in its own panel." },
      { icon: "award", title: "Your rewards, all in one place", text: "At the end of a round, the badges, levels and quests you earned appear on your results, with gold stars, instead of piling up in the corner." },
    ],
  },
  {
    id: "2026-11-10-3", date: "2026-11-10", title: "Liquid Glass",
    items: [
      { icon: "star", title: "A new glass look", text: "The things that float above the page are now made of clear glass that catches the light: the <b>Ask Bit</b> button and chat, a game's score bar, notifications and pop-up windows." },
      { icon: "menu", title: "A floating header on phones", text: "On a phone, the header is a glass capsule that the page scrolls underneath, and the menu slides out as a sheet of glass." },
    ],
  },
  {
    id: "2026-11-10-2", date: "2026-11-10", title: "Nine new Python lessons",
    items: [
      { icon: "terminal", title: "30 Python lessons, up from 21", href: "/learn", text: "Nine new lessons, each with worked examples, six auto-marked tasks and quiz questions: <b>DIV and MOD</b>, <b>string handling</b>, <b>totals, counts, maximum and minimum</b>, <b>validation</b> and <b>data files</b>." },
      { icon: "binary", title: "Paper 1 topics, in code", href: "/learn/binary-hex", text: "Convert between binary, denary and hexadecimal, shift and add bytes, work out image and sound file sizes, and compress data with run-length encoding." },
      { icon: "gamepad", title: "Two new projects", href: "/learn/project-hangman", text: "Build a login system with password rules and access levels, and build Hangman step by step." },
    ],
  },
  {
    id: "2026-11-10", date: "2026-11-10", title: "A fresh look for logging in and signing up",
    items: [
      { icon: "user", title: "New log-in and sign-up pages", href: "/login", text: "Cleaner pages for students and teachers, with a button to show your password while you type it, and a warning when Caps Lock is on." },
      { icon: "lock", title: "Know how strong your password is", href: "/signup", text: "A strength bar shows how hard your new password would be to guess. Longer is stronger: try three random words." },
      { icon: "shield-check", title: "Safer accounts", text: "The log-in now turns away anything that isn't a real username or email address before it gets anywhere near the database." },
    ],
  },
  {
    id: "2026-11-09-4", date: "2026-11-09", title: "Four new games on threats and prevention",
    items: [
      { icon: "fish-hook", title: "Phish Finder", href: "/phish", text: "Click the warning signs in fake emails, texts and web pages, tell phishing from genuine messages, and name the trick: phishing, blagging, shouldering or baiting." },
      { icon: "password", title: "Password Cracker", href: "/cracker", text: "Count the combinations a brute-force attack has to try, build a password the bot can't crack, and choose between lockout, two-factor authentication and user access levels." },
      { icon: "virus", title: "Malware Lab", href: "/malware", text: "Name the malware, scan files for signatures like anti-malware software does, and predict where a worm spreads when there's no firewall in the way." },
      { icon: "radar", title: "Threat Hunter", href: "/hunter", text: "Be the security analyst: find <b>denial of service</b>, <b>brute-force</b> and <b>SQL injection</b> attacks in a server log, see what can be intercepted on café Wi-Fi, and decrypt a message with the key." },
      { icon: "award", title: "Four new badges", href: "/profile", text: "Finish a round of each without a mistake to earn Phish-proof, Uncrackable, Clean machine and Eagle eye." },
    ],
  },
  {
    id: "2026-11-09-3", date: "2026-11-09", title: "Seven new games: two for every topic",
    items: [
      { icon: "gauge", title: "CPU Race (1.1)", href: "/cpurace", text: "Will the faster clock, the extra cores or the bigger cache win? Pick, then watch the race. Plus embedded systems and the parts of the CPU." },
      { icon: "blocks", title: "Defrag Dash (1.5)", href: "/defrag", text: "Defragment a hard drive block by block, then match utilities, compression and the jobs of the operating system." },
      { icon: "globe", title: "Tech Dilemmas (1.6)", href: "/dilemma", text: "Sort the ethical, legal, cultural, environmental and privacy issues in real scenarios, plus licences and the law." },
      { icon: "flow", title: "Flowchart Factory (2.1)", href: "/flowchart", text: "Abstraction, decomposition, flowchart symbols, following flowcharts and finding the error in an algorithm." },
      { icon: "filter", title: "Input Gatekeeper (2.3)", href: "/gatekeeper", text: "Stop bad inputs with the right validation check, and keep code easy to maintain." },
      { icon: "circuit", title: "Gate Builder (2.4)", href: "/gates", text: "Build AND, OR and NOT circuits to match an expression, with a live truth table." },
      { icon: "code-window", title: "IDE Detective (2.5)", href: "/ide", text: "Find the parts of an IDE, and predict what a compiler and an interpreter do with buggy code." },
      { icon: "file-code", title: "File handling in Code Tracer (2.2)", href: "/tracer", text: "New questions on reading and writing files in OCR Exam Reference Language." },
    ],
  },
  {
    id: "2026-11-09-2", date: "2026-11-09", title: "New game: Hack Attack",
    items: [
      { icon: "shield-alert", title: "Hack Attack", href: "/hack",
        text: "A new game for spec 1.4. Five organisations need protecting: read the warning signs, name each threat, then spend the budget on the defences that stop them." },
      { icon: "zap", title: "Then the hackers strike",
        text: "Watch every attack hit the network: blocked by a defence you bought, or a breach. Each one explains what would have stopped it." },
      { icon: "award", title: "Chief security officer badge", href: "/hack",
        text: "Block every attack in all five levels to earn it." },
    ],
  },
  {
    id: "2026-11-09", date: "2026-11-09", title: "New game: Topology Lab",
    items: [
      { icon: "topology", title: "Topology Lab", href: "/topology",
        text: "A new game for spec 1.3. Star or mesh? Cut a cable, crash a PC or break the switch, then tap everyone who can't reach the server any more." },
      { icon: "help", title: "Count the cables, find the weak spot",
        text: "Work out how many cables a full mesh needs, and find the single point of failure that would bring a whole network down." },
      { icon: "award", title: "Network architect badge", href: "/topology",
        text: "Finish a round of Topology Lab without a single mistake to earn it." },
    ],
  },
  {
    id: "2026-11-08", date: "2026-11-08", title: "More fun in every game",
    items: [
      { icon: "flame", title: "Get 10 right in a row to go on fire", href: "/#games",
        text: "The screen glows, your combo catches fire, and every right answer earns <b>double XP</b> until you miss one." },
      { icon: "star", title: "Bit cheers you on",
        text: "In every game Bit watches from the corner: cheering your streaks, telling you to shake off a miss, and celebrating new bests and stars." },
      { icon: "zap", title: "Sparkles, banners and new bests",
        text: "Right answers burst with sparkles, big banners mark your combos, and you'll know the moment you beat your best." },
      { icon: "award", title: "A new badge to find", href: "/profile",
        text: "Hear 10 of Bit's jokes and facts to earn the <b>Joker</b> badge. Press Bit on the home page or in the footer to hear one." },
    ],
  },
  {
    id: "2026-11-07", date: "2026-11-07", title: "Meet Bit",
    items: [
      { icon: "lightbulb", title: "Ask Bit anything", bit: true,
        text: "Press <b>Ask Bit</b> in the corner of any page. Bit explains key terms, tells you which games and lessons cover a topic, and helps you find your way round." },
      { icon: "gamepad", title: "A fresh look for every game", href: "/#games",
        text: "All 20 games have new cover art, in their paper's colour, so it's easier to find the one you want." },
      { icon: "star", title: "Bit, our new mascot",
        text: "Bit waves hello, cheers when you get three stars, and tells a computer science joke when you press it." },
    ],
  },
  {
    id: "2026-10-25", date: "2026-10-25", title: "A status page",
    items: [
      { icon: "monitor-cog", title: "Is CSGame working?", href: "/status",
        text: "The status page shows whether every part of CSGame is up, with 90 days of history." },
    ],
  },
  {
    id: "2026-10-24", date: "2026-10-24", title: "Full practice papers",
    items: [
      { icon: "edit", title: "Practice papers", href: "/papers",
        text: "Two full 80-mark papers, one for each component, laid out like the real OCR exams. Sit one online against the clock, or print it with its mark scheme." },
      { icon: "calendar-check", title: "Set a whole paper as homework", href: "/papers", for: "teachers",
        text: "Set either practice paper for a class, and see every student's marks as they go." },
      { icon: "file-text", title: "Printed papers that look like OCR's", href: "/teacher/papers", for: "teachers",
        text: "Papers you build print with an OCR-style front cover, and mark schemes print as OCR-style tables with marking instructions." },
    ],
  },
  {
    id: "2026-10-23", date: "2026-10-23", title: "Exam practice and homework",
    items: [
      { icon: "clipboard", title: "Exam practice", href: "/exam",
        text: "Exam-style questions for every section of the J277 specification, with mark schemes. They get harder as you go, or try a timed mini mock." },
      { icon: "calendar-check", title: "Homework", href: "/homework", for: "students",
        text: "Your teachers can set homework here. It ticks itself off as you do it." },
      { icon: "school", title: "Homework, messages and exam papers", href: "/teacher", for: "teachers",
        text: "Set homework with due dates, message a class, add students in bulk, and build printable exam papers from the question bank." },
    ],
  },
];

if (typeof module !== "undefined") module.exports = { CHANGELOG };
