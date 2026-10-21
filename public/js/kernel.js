// Kernel Control (spec 1.5 Systems software): requests queue up for the operating system and the
// player routes each one to the OS function or utility program that deals with it.
const $ = id => document.getElementById(id);

// --- Content -----------------------------------------------------------------
// Icons in the same stroke style as catalog.js ICONS (which has no hardware icons).
const KC_ICONS = {
  ui: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
  memory: '<path d="M6 19v-3M10 19v-3M14 19v-3M18 19v-3M8 11V9M12 11V9M16 11V9M2 15h20"/><path d="M2 7a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v1.1a2 2 0 0 0 0 3.8V17a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-5.1a2 2 0 0 0 0-3.8z"/>',
  peripheral: '<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
  users: '<circle cx="9" cy="7" r="4"/><path d="M2 21v-1a7 7 0 0 1 14 0v1"/><polyline points="16 11 18 13 22 9"/>',
  files: '<path d="M3 6a2 2 0 0 1 2-2h4l2 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  encryption: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  defrag: '<path d="M22 12H2"/><path d="M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1z"/><path d="M6 16h.01M10 16h.01"/>',
  compression: '<polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><path d="m14 10 7-7M3 21l7-7"/>',
  route: '<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
  pulse: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  stack: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
};
function kIcon(name, size = 18) {
  if (!KC_ICONS[name]) return icon(name, size);
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${KC_ICONS[name]}</svg>`;
}

// The five OS functions and three utilities named in J277 1.5, in shortcut-key order.
// `label` and `sub` split long names over two lines on the buttons.
const COMPONENTS = [
  { id: "ui", group: "os", name: "User interface", label: "User interface",
    role: "lets people interact with the computer",
    note: "Lets people interact with the computer. A GUI (windows, icons, menus, pointer) is easy to learn; a command-line interface takes typed commands and suits experts; menu-driven and voice interfaces suit simple devices." },
  { id: "memory", group: "os", name: "Memory management and multitasking", label: "Memory management", sub: "and multitasking",
    role: "shares RAM and processor time between programs",
    note: "Loads programs into RAM, gives each one its own area so they can't overwrite each other, frees RAM when they close and uses virtual memory when RAM is full. Multitasking shares processor time so several programs appear to run at once." },
  { id: "peripheral", group: "os", name: "Peripheral management and drivers", label: "Peripheral management", sub: "and drivers",
    role: "controls input and output devices using drivers",
    note: "Controls input and output devices. A device driver translates the operating system's general instructions into commands that one particular device understands, so a new device needs the right driver." },
  { id: "users", group: "os", name: "User management", label: "User management",
    role: "controls accounts, logins and access rights",
    note: "Controls user accounts: checks usernames and passwords, creates and deletes accounts, sets access rights for different users and locks accounts after repeated failed logins." },
  { id: "files", group: "os", name: "File management", label: "File management",
    role: "names, saves and organises files and folders",
    note: "Lets users name, save, open, copy, move, rename and delete files, organises them into folders (directories) and uses file extensions to decide which program opens each file." },
  { id: "encryption", group: "util", name: "Encryption software", label: "Encryption", sub: "software",
    role: "scrambles data so only someone with the key can read it",
    note: "Scrambles data into ciphertext using a key. It doesn't stop data being stolen or intercepted, but without the key nobody can understand it." },
  { id: "defrag", group: "util", name: "Defragmentation", label: "Defrag\u00admentation",
    role: "puts the parts of each file back together on a hard disk",
    note: "Rearranges a magnetic hard disk so each file's parts are stored next to each other and free space is grouped together. The read/write head moves less, so files load faster. SSDs don't need it." },
  { id: "compression", group: "util", name: "Data compression", label: "Data compression",
    role: "makes files smaller",
    note: "Makes files smaller, so they take up less storage space and transfer faster. Lossless compression restores the original exactly; lossy compression permanently removes some detail for much smaller files." },
];
const COMP = Object.fromEntries(COMPONENTS.map(c => [c.id, c]));

// [component, who is asking, request, explanation]
const REQUESTS = [
  // User interface
  ["ui", "Laptop", "Show windows, icons, menus and a pointer on screen", "That's a graphical user interface (GUI): windows, icons, menus and a pointer (WIMP), so users click instead of typing commands."],
  ["ui", "Technician", "Type commands at a prompt instead of clicking icons", "A command-line interface (CLI) takes typed commands. It's harder to learn, but fast and powerful for experts."],
  ["ui", "Tablet", "Let users tap and swipe icons on a touch screen", "The user interface turns taps and swipes into actions: a touch-screen GUI built for phones and tablets."],
  ["ui", "Ticket machine", "Show a short menu of numbered options", "A menu-driven interface offers a short list of choices, which suits simple devices like ticket machines."],
  ["ui", "Pupil", "Make text bigger and turn on high contrast to help with poor eyesight", "Accessibility settings such as larger text, magnifiers and high contrast are part of the user interface."],
  ["ui", "Smart speaker", "Respond to the spoken command 'Set a timer for 10 minutes'", "A voice (natural language) interface lets people control a device by speaking instead of typing or clicking."],
  ["ui", "Server", "Let an admin control a server with no desktop, using text only", "A command-line interface needs no graphics, so it uses few resources: ideal for servers run by experts."],
  ["ui", "New user", "Someone new to computers must use one without learning any commands", "A GUI is easy to learn: users point and click on icons and menus instead of memorising commands."],
  // Memory management and multitasking
  ["memory", "Game", "A game needs more RAM than is free", "When RAM is full, memory management uses virtual memory: part of secondary storage acting as extra (slower) RAM."],
  ["memory", "Pupil", "Switch between a web browser and a music player", "Multitasking: the OS keeps several programs in RAM and shares the processor between them, so you can switch instantly."],
  ["memory", "Laptop", "Keep music playing while an essay is typed", "Multitasking: the OS shares processor time between programs so they appear to run at the same time."],
  ["memory", "Spreadsheet", "Stop one program overwriting another program's data in RAM", "Memory management gives each program its own area of RAM, so programs can't overwrite each other's data."],
  ["memory", "Photo editor", "A program closes: give its RAM back for other programs", "Memory management frees the RAM a closed program was using so it can be allocated to other programs."],
  ["memory", "Operating system", "Copy a program from storage into RAM so the CPU can run it", "Programs must be in RAM to run. Memory management decides where in RAM each program is loaded."],
  ["memory", "Office PC", "RAM is full: move data that isn't being used out to the disk", "That's virtual memory: inactive data moves from RAM to secondary storage to make room, and is swapped back when needed."],
  ["memory", "Browser", "40 tabs open: the PC slows as data swaps between RAM and disk", "Relying on virtual memory slows a computer down, because secondary storage is much slower than RAM."],
  ["memory", "Laptop", "Decide which running program gets the processor next", "Multitasking: the OS schedules processor time between running programs, switching between them very quickly."],
  // Peripheral management and drivers
  ["peripheral", "Printer", "New printer plugged in: the OS needs to talk to it", "Peripheral management: the OS needs a device driver, software that lets it communicate with that printer model."],
  ["peripheral", "Webcam", "A webcam isn't recognised until its driver is installed", "A device driver translates the OS's instructions into commands that one particular piece of hardware understands."],
  ["peripheral", "Scanner", "The scanner's maker releases an updated driver to fix a fault", "Drivers are updated to fix faults or add features. The OS uses the driver to control the scanner."],
  ["peripheral", "Classroom", "30 pupils print at once: hold the jobs and send them one at a time", "Peripheral management: the OS holds print jobs in a queue (spooling) and sends them to the printer one at a time."],
  ["peripheral", "Controller", "Plug in a USB game controller for the first time", "The OS detects the new device and loads its driver, so it can understand the controller's input."],
  ["peripheral", "Headphones", "Headphones plugged in: send sound to them, not the speakers", "Peripheral management controls output devices, sending sound to whichever device is connected."],
  ["peripheral", "Operating system", "Turn a general 'print' instruction into commands for this printer model", "That's exactly what a device driver does: it translates general OS instructions into commands for one specific device."],
  ["peripheral", "Microphone", "A USB microphone is connected for a video call", "Peripheral management: the OS uses the microphone's driver to receive its input and pass it to the app."],
  ["peripheral", "Keyboard", "Pass each key press to the program that's being used", "Peripheral management handles input devices: key presses arrive through the keyboard's driver and go to the active program."],
  ["peripheral", "Teacher", "Show the slides on a second monitor plugged in for a lesson", "Peripheral management controls output devices: the OS uses the display driver to send the picture to the second monitor."],
  // User management
  ["users", "Pupil", "Log in with a username and password", "User management checks usernames and passwords so only authorised users can get in."],
  ["users", "Login screen", "Lock an account after 3 wrong passwords", "User management can lock an account after repeated failed logins, which stops brute-force password guessing."],
  ["users", "Network manager", "Create accounts for 30 new Year 7 pupils", "User management creates and deletes accounts, each with its own username, password and settings."],
  ["users", "School", "Pupil accounts can't install software, but staff accounts can", "User management sets access rights, so different types of user are allowed to do different things."],
  ["users", "Visitor", "Give a visitor a guest account with limited access", "User management can provide guest accounts with restricted access rights."],
  ["users", "Office", "A member of staff leaves: remove their account", "User management deletes accounts that are no longer needed, so former staff can't log in."],
  ["users", "Parent", "Set screen-time limits on a child's account", "User management (parental controls) restricts what a particular account can do and when."],
  ["users", "Family laptop", "Two siblings share a laptop but each wants their own login", "User management gives each person a separate account with their own settings, files and desktop."],
  ["users", "Network manager", "Make everyone change their password every 90 days", "User management enforces password rules, such as minimum length and how often passwords must change."],
  ["users", "Network manager", "Keep a record of who logged in and when", "User management can log every login, so administrators can see who accessed the system and when."],
  // File management
  ["files", "Pupil", "Rename a folder from 'New folder' to 'Coursework'", "File management lets users name, rename, move, copy and delete files and folders."],
  ["files", "Pupil", "Move a file into a different folder", "File management organises files into folders (directories) and lets users move them between folders."],
  ["files", "Word processor", "Save an essay with the file name essay_v2.docx", "File management saves data as named files in secondary storage so they can be found and opened later."],
  ["files", "Teacher", "Organise worksheets into folders and sub-folders", "File management uses a hierarchy of folders and sub-folders (directories) to keep files organised."],
  ["files", "Pupil", "Search the computer for a file called 'budget'", "File management keeps track of where every file is stored, so files can be searched for and opened."],
  ["files", "Photographer", "Copy a photo from one folder into another", "File management handles copying, moving and deleting files and folders."],
  ["files", "Laptop", "Open a .docx file in the right program using its file extension", "File management uses file extensions (file types) to decide which program opens each file."],
  ["files", "Pupil", "Delete old files and empty the recycle bin", "File management handles deleting files, keeping them in the recycle bin until it's emptied."],
  ["files", "Teacher", "Sort a folder's files by the date they were last changed", "File management stores details about each file, such as its name, type, size and date modified."],
  ["files", "Pupil", "Two files in one folder can't both be called notes.txt", "File management makes sure each file in a folder has a unique name, so every file can be found."],
  // Encryption software
  ["encryption", "Hospital", "A laptop holding patient records might be stolen", "Encryption software scrambles the data, so a thief can't understand it without the decryption key."],
  ["encryption", "Exams officer", "A USB stick of exam papers must be unreadable if it's lost", "Encrypting the USB stick means anyone who finds it sees only scrambled data unless they have the key."],
  ["encryption", "Online shop", "Store card details so a hacker who copies the file can't read them", "Encryption doesn't stop data being stolen, but it makes stolen data useless without the key."],
  ["encryption", "Business", "Send confidential plans that only the person with the key can read", "Encryption scrambles data before it's sent; only someone with the right key can decrypt it."],
  ["encryption", "Office", "Back up payroll files to the cloud so nobody else can read them", "Encrypting files before backing them up keeps them confidential, even if someone else gets into the storage."],
  ["encryption", "Phone", "A stolen phone's photos must stay unreadable without the passcode", "Device encryption scrambles everything stored on the phone, so it can't be read without unlocking it."],
  ["encryption", "Law firm", "Scramble a file so only someone with the key can understand it", "That's encryption: data becomes unreadable ciphertext, and only the key can turn it back into plaintext."],
  // Defragmentation
  ["defrag", "Office PC", "Hard disk is slow: a file's parts are scattered across it", "Defragmentation moves the parts of each file back together on a magnetic hard disk, so it reads faster."],
  ["defrag", "Old PC", "Months of saving and deleting have split files into pieces on the HDD", "Defragmentation rearranges fragmented files so each one is stored in one continuous block."],
  ["defrag", "Hard disk", "Group all the free space on a hard disk drive together", "Defragmentation also gathers free space together, so new files can be saved in one piece."],
  ["defrag", "Hard disk", "Cut how far the read/write head moves to load each file", "With each file's parts stored together, the read/write head moves less, so files load faster."],
  ["defrag", "School PC", "A PC with a magnetic hard drive takes ages to open files", "Files fragment over time on magnetic disks; defragmentation speeds up access. SSDs don't need it."],
  ["defrag", "Technician", "Put each file's fragments next to each other on a magnetic disk", "That's defragmentation. It only helps magnetic hard disks: SSDs read every location equally fast."],
  // Data compression
  ["compression", "Pupil", "Email a 40 MB video when the limit is 25 MB", "Compression reduces the file size so it fits under the email limit and sends faster."],
  ["compression", "Photographer", "Zip a folder of 200 photos into one smaller file", "Compression software (such as making a zip file) reduces the total size, saving space and transfer time."],
  ["compression", "Website", "Images make a web page load slowly: make the files smaller", "Compressed images are smaller files, so the page downloads faster."],
  ["compression", "Phone", "Fit more songs on a phone with little storage", "Compressing audio (for example as MP3) means each song takes up less storage space."],
  ["compression", "Pupil", "Upload a huge coursework file faster on slow Wi-Fi", "A compressed file has fewer bits to send, so the upload takes less time."],
  ["compression", "Programmer", "Make a folder of source code files smaller without losing a single character", "Lossless compression makes files smaller and restores them exactly, which is essential for text and code."],
  ["compression", "Laptop", "The SSD is nearly full: make big files take up less space", "Compression makes files smaller to free up space. Defragmentation wouldn't help: it frees no space, and SSDs don't need it."],
  ["compression", "Camera", "Make a photo smaller by removing detail people won't notice", "Lossy compression permanently removes some data to make files much smaller. Fine for photos, not for text."],
].map(([c, from, text, why]) => ({ c, from, text, why }));

// --- Rules ---------------------------------------------------------------------
const CAPACITY = 6;          // queue slots; one more arrival crashes the system
const PER_LEVEL = 8;         // requests dealt with per level
const DAMAGE = 15;           // health lost for a wrong route or a timeout
const REGEN = 10;            // health back for every 10 in a row
const BADGE_TARGET = 40;     // Sysadmin: handle 40 requests in one game
const interval = level => Math.max(1.7, 4.6 - 0.42 * (level - 1));   // seconds between arrivals
const cardTime = level => Math.max(5, 13 - 1.1 * (level - 1));       // seconds to route the front request
const multiplier = streak => Math.min(3, 1 + 0.5 * Math.floor(streak / 5));

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const EMPTY = Array.from({ length: CAPACITY }, () => {
  const li = document.createElement("li");
  li.className = "kc-empty";
  li.setAttribute("aria-hidden", "true");
  return li;
});
let s = null, last = 0, rafId = 0, bannerTimer = 0;
const flashTimers = new Map();

// --- Set up the page -------------------------------------------------------------
$("best").textContent = fmtNum(getBest("kernel"));
document.querySelectorAll("[data-icon]").forEach(el => el.innerHTML = kIcon(el.dataset.icon, 16));
$("slots").innerHTML = "<i></i>".repeat(CAPACITY);

function buttonHtml(c, i) {
  return `<button type="button" class="kc-btn kc-btn--${c.group}" data-id="${c.id}" aria-keyshortcuts="${i + 1}">
    <span class="kc-btn__icon">${kIcon(c.id, 18)}</span>
    <span class="kc-btn__name">${c.label}${c.sub ? ` <span class="kc-btn__sub">${c.sub}</span>` : ""}</span>
    <span class="kbd" aria-hidden="true">${i + 1}</span></button>`;
}
$("os-buttons").innerHTML = COMPONENTS.map((c, i) => c.group === "os" ? buttonHtml(c, i) : "").join("");
$("util-buttons").innerHTML = COMPONENTS.map((c, i) => c.group === "util" ? buttonHtml(c, i) : "").join("");
const buttonFor = id => document.querySelector(`.kc-btn[data-id="${id}"]`);
document.querySelector(".kc-routes").addEventListener("click", e => {
  const b = e.target.closest(".kc-btn");
  if (b) route(b.dataset.id);
});

$("guide").innerHTML = COMPONENTS.map((c, i) => `<div class="kc-guide__row">
  <dt><span class="kc-guide__icon kc-guide__icon--${c.group}">${kIcon(c.id, 16)}</span><span class="kc-guide__name">${c.name}</span>
    <span class="badge${c.group === "os" ? " badge--accent" : ""}">${c.group === "os" ? "OS function" : "Utility"}</span></dt>
  <dd>${c.note}</dd></div>`).join("");

$("start").onclick = startGame;
$("again").onclick = startGame;
$("pause").onclick = togglePause;
$("resume").onclick = togglePause;
document.addEventListener("keydown", e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.matches("input, textarea, select")) return;
  if (!s?.running) {
    // On the start screen, Enter begins a game unless focus is on another link or button.
    if (e.key === "Enter" && !$("intro").classList.contains("hidden") && !e.target.closest("a, button")) { e.preventDefault(); startGame(); }
    return;
  }
  if (e.key === "p" || e.key === "P") { e.preventDefault(); togglePause(); return; }
  if (e.key === "Escape") { if (!s.paused) { e.preventDefault(); togglePause(); } return; }
  if (s.paused || e.repeat) return;
  const n = /^[1-8]$/.test(e.key) ? Number(e.key) : 0;
  if (n) { e.preventDefault(); route(COMPONENTS[n - 1].id); }
});
document.addEventListener("visibilitychange", () => { if (document.hidden && s?.running && !s.paused) togglePause(); });
setOverlay("intro");
setPauseLabel();
renderQueue();

// --- A game ------------------------------------------------------------------------
function startGame() {
  document.querySelectorAll(".kc-ghost").forEach(el => el.remove());
  s = {
    score: 0, level: 1, handled: 0, processed: 0, streak: 0, bestStreak: 0, health: 100,
    queue: [], deck: [], recent: [], nextId: 1, spawnTimer: interval(1), running: true, paused: false, log: [], lastSecond: 0,
  };
  Arcade.combo = 0;
  Arcade._showCombo();
  hideFeedback($("feedback"));
  hideBanner();
  $("hint").classList.remove("hidden");
  $("results").classList.add("hidden");
  $("game").classList.remove("hidden");
  $("pause").disabled = false;
  setPauseLabel();
  setOverlay(null);
  spawn();
  spawn();
  updateHud();
  // On a phone the page heading fills the screen: bring the whole game into view.
  if (innerWidth <= 900) $("game").scrollIntoView({ block: "start", behavior: reducedMotion.matches ? "auto" : "smooth" });
  $("queue").focus({ preventScroll: true });
  last = performance.now();
  cancelAnimationFrame(rafId);
  rafId = requestAnimationFrame(loop);
}

function loop(t) {
  if (!s?.running || s.paused) return;
  const dt = Math.min(0.05, Math.max(0, (t - last) / 1000));
  last = t;
  // Never leave the player waiting with an empty queue.
  if (!s.queue.length) s.spawnTimer = Math.min(s.spawnTimer, 0.6);
  s.spawnTimer -= dt;
  if (s.spawnTimer <= 0) {
    s.spawnTimer = interval(s.level) * (0.85 + Math.random() * 0.3);
    spawn();
    if (!s.running) return;
  }
  const front = s.queue[0];
  if (front) {
    front.timeLeft -= dt;
    drawTimer(front);
    if (front.timeLeft <= 0) {
      timeout(front);
      if (!s.running) return;
    }
  }
  rafId = requestAnimationFrame(loop);
}

// Deals requests from a shuffled deck, never three for the same component in a row.
function draw() {
  if (!s.deck.length) s.deck = shuffle(REQUESTS.filter(r => !s.queue.some(q => q.req === r)));
  const [a, b] = s.recent;
  const top = s.deck.length - 1;
  if (a && a === b && s.deck[top].c === a) {
    const j = s.deck.findIndex(r => r.c !== a);
    if (j !== -1) [s.deck[top], s.deck[j]] = [s.deck[j], s.deck[top]];
  }
  const req = s.deck.pop();
  s.recent = [req.c, a];
  return req;
}

function spawn() {
  if (s.queue.length >= CAPACITY) { crash("overflow"); return; }
  const req = draw();
  const id = s.nextId++;
  const el = document.createElement("li");
  el.className = "kc-req is-new";
  el.innerHTML = `<span class="kc-req__id">#${String(id).padStart(3, "0")}</span>
    <span class="kc-req__from">${escapeHtml(req.from)}</span>
    <span class="kc-req__time" aria-hidden="true"></span>
    <span class="kc-req__text">${escapeHtml(req.text)}</span>
    <span class="kc-req__timer" aria-hidden="true"><span></span></span>`;
  setTimeout(() => el.classList.remove("is-new"), 400);
  const q = { id, req, el, bar: el.querySelector(".kc-req__timer > span"), time: el.querySelector(".kc-req__time"), timeLeft: 0, timeMax: 0 };
  s.queue.push(q);
  if (s.queue.length === 1) {
    activate(q);
    if (s.processed) announce(`New request: ${req.text}`);
  }
  renderQueue();
}

// The request at the front of the queue gets its own timer.
function activate(q) {
  if (!q) return;
  q.timeMax = q.timeLeft = cardTime(s.level);
  s.lastSecond = Math.ceil(q.timeLeft);
  drawTimer(q);
}

function drawTimer(q) {
  const frac = Math.max(0, q.timeLeft / q.timeMax);
  const secs = Math.max(0, Math.ceil(q.timeLeft));
  q.bar.style.transform = `scaleX(${frac})`;
  q.time.textContent = `${secs}s`;
  q.el.classList.toggle("is-low", frac <= 0.4 && frac > 0.2);
  q.el.classList.toggle("is-critical", frac <= 0.2);
  if (secs !== s.lastSecond) {
    s.lastSecond = secs;
    if (secs > 0 && secs <= 3) Sfx.play("tick");
  }
}

function route(id) {
  if (!s?.running || s.paused) return;
  const q = s.queue[0];
  if (!q) return;
  const right = COMP[q.req.c], chosen = COMP[id];
  const ok = id === q.req.c;
  const btn = buttonFor(id);
  ghost(q.el, ok);
  s.queue.shift();
  s.processed++;
  s.log.push({ req: q.req, chosen: id, ok });
  let spoken;
  if (ok) {
    s.handled++;
    s.streak++;
    s.bestStreak = Math.max(s.bestStreak, s.streak);
    const frac = q.timeLeft / q.timeMax;
    const points = Math.round((10 + 2 * (s.level - 1)) * multiplier(s.streak)) + (frac >= 0.6 ? 5 : frac >= 0.3 ? 2 : 0);
    s.score += points;
    let extra = "";
    if (s.streak % 10 === 0 && s.health < 100) {
      s.health = Math.min(100, s.health + REGEN);
      extra = ` <b>${s.streak} in a row: +${REGEN}% health.</b>`;
    }
    flash(btn, "is-right");
    Arcade.hit(3, btn);
    showLog(true, `${kIcon("check", 16)}<span><b>${right.name}.</b> ${escapeHtml(q.req.why)}${extra}</span><span class="kc-pts">+${points}</span>`);
    spoken = `Correct, ${right.name}. ${q.req.why}`;
    if (s.handled === BADGE_TARGET) Arcade.unlock("sysadmin");
  } else {
    s.streak = 0;
    s.health = Math.max(0, s.health - DAMAGE);
    flash(btn, "is-wrong");
    flash(buttonFor(right.id), "is-answer", 1400);
    Arcade.miss(btn);
    showLog(false, `${kIcon("x", 16)}<span><b>Needed ${right.name}.</b> ${escapeHtml(q.req.why)}</span>`);
    spoken = `Wrong. This needed ${right.name}, not ${chosen.name}. ${q.req.why}`;
  }
  afterRequest(spoken);
}

function timeout(q) {
  const right = COMP[q.req.c];
  ghost(q.el, false);
  s.queue.shift();
  s.processed++;
  s.log.push({ req: q.req, chosen: null, ok: false });
  s.streak = 0;
  s.health = Math.max(0, s.health - DAMAGE);
  flash(buttonFor(right.id), "is-answer", 1400);
  Arcade.miss($("listwrap"));
  showLog(false, `${kIcon("clock", 16)}<span><b>Timed out: needed ${right.name}.</b> ${escapeHtml(q.req.why)}</span>`);
  afterRequest(`Timed out. This needed ${right.name}. ${q.req.why}`);
}

function afterRequest(spoken) {
  const level = 1 + Math.floor(s.processed / PER_LEVEL);
  if (level > s.level) {
    s.level = level;
    s.spawnTimer = Math.min(s.spawnTimer, interval(level));
    showBanner(`Level ${level}`, `Requests now arrive every ${interval(level).toFixed(1)} seconds`);
    pop($("level").parentElement);
    spoken += ` Level ${level}.`;
  }
  activate(s.queue[0]);
  renderQueue();
  updateHud();
  if (s.health <= 0) { crash("health"); return; }
  announce(s.queue[0] ? `${spoken} Next: ${s.queue[0].req.text}` : spoken);
}

function crash(reason) {
  s.running = false;
  cancelAnimationFrame(rafId);
  $("pause").disabled = true;
  hideBanner();
  renderQueue();
  updateHud();
  const { record } = Arcade.finish("kernel", s.score, { xp: 10 + s.level * 5 });
  if (!record) Sfx.play("lose");
  if (s.handled) Arcade.stat("kernel-handled", s.handled);
  $("best").textContent = fmtNum(getBest("kernel"));
  renderResults(reason, record);
}

function togglePause() {
  if (!s?.running) return;
  s.paused = !s.paused;
  setPauseLabel();
  cancelAnimationFrame(rafId);
  if (s.paused) {
    setOverlay("paused");
    $("resume").focus();
  } else {
    setOverlay(null);
    $("queue").focus({ preventScroll: true });
    last = performance.now();
    rafId = requestAnimationFrame(loop);
  }
}

function setPauseLabel() {
  const paused = Boolean(s?.paused);
  $("pause").innerHTML = `${kIcon(paused ? "play" : "pause", 14)}<span class="kc-pause__text">${paused ? "Resume" : "Pause"}</span>`;
  $("pause").setAttribute("aria-label", paused ? "Resume" : "Pause");
}

// --- Drawing ---------------------------------------------------------------------
function setOverlay(which) {
  $("overlay").classList.toggle("hidden", !which);
  $("intro").classList.toggle("hidden", which !== "intro");
  $("paused").classList.toggle("hidden", which !== "paused");
  // Nothing behind the overlay can be reached with Tab while it's showing.
  document.querySelector(".kc").inert = Boolean(which);
}

// The list runs front-first in the DOM (and for screen readers); CSS stacks it from the bottom,
// so new requests drop in at the top and the front of the queue sits by the controls.
function renderQueue() {
  const queue = s ? s.queue : [];
  const want = [...queue.map((q, i) => {
    q.el.classList.toggle("is-front", i === 0);
    return q.el;
  }), ...EMPTY.slice(0, CAPACITY - queue.length)];
  const list = $("queue");
  [...list.children].forEach(el => { if (!want.includes(el)) el.remove(); });
  want.forEach((el, i) => { if (list.children[i] !== el) list.insertBefore(el, list.children[i] || null); });
  const n = queue.length;
  [...$("slots").children].forEach((dot, i) => dot.classList.toggle("on", i < n));
  $("qcount").textContent = n >= CAPACITY ? "Full" : `${n}/${CAPACITY}`;
  const warn = n >= CAPACITY - 1 && n < CAPACITY, full = n >= CAPACITY;
  $("queue-meter").classList.toggle("is-warn", warn);
  $("queue-meter").classList.toggle("is-full", full);
  $("listwrap").classList.toggle("is-warn", warn);
  $("listwrap").classList.toggle("is-full", full);
}

function updateHud() {
  $("score").textContent = fmtNum(s.score);
  $("level").textContent = s.level;
  $("handled").textContent = s.handled;
  $("streak").textContent = s.streak;
  const m = multiplier(s.streak);
  $("mult").textContent = `×${m}`;
  $("mult").classList.toggle("is-on", m > 1);
  $("health").textContent = `${s.health}%`;
  $("health-bar").style.width = `${s.health}%`;
  $("health-bar").parentElement.dataset.level = s.health > 60 ? "high" : s.health > 30 ? "mid" : "low";
}

function showLog(ok, html) {
  $("hint").classList.add("hidden");
  showFeedback($("feedback"), ok, html);
}

function showBanner(title, sub) {
  clearTimeout(bannerTimer);
  $("banner").innerHTML = `<b>${title}</b><span>${sub}</span>`;
  $("banner").classList.remove("is-show");
  void $("banner").offsetWidth;
  $("banner").classList.add("is-show");
  Sfx.play("combo");
  bannerTimer = setTimeout(hideBanner, 1900);
}
function hideBanner() {
  clearTimeout(bannerTimer);
  $("banner").classList.remove("is-show");
}

// The routed request slides out of the queue while the next one moves up.
function ghost(el, ok) {
  if (reducedMotion.matches || !el.isConnected) return;
  const g = el.cloneNode(true);
  g.classList.remove("is-new");
  g.classList.add("kc-ghost", ok ? "is-good" : "is-bad");
  g.setAttribute("aria-hidden", "true");
  Object.assign(g.style, { top: el.offsetTop + "px", left: el.offsetLeft + "px", width: el.offsetWidth + "px", height: el.offsetHeight + "px" });
  $("listwrap").append(g);
  setTimeout(() => g.remove(), 380);
}

function flash(el, cls, ms = 650) {
  if (!el) return;
  const key = el.dataset.id + cls;
  clearTimeout(flashTimers.get(key));
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
  flashTimers.set(key, setTimeout(() => el.classList.remove(cls), ms));
}

function pop(el) {
  el.classList.remove("is-pop");
  void el.offsetWidth;
  el.classList.add("is-pop");
}

function announce(text) {
  const box = $("announce");
  box.textContent = "";
  requestAnimationFrame(() => box.textContent = text);
}

// --- Results -------------------------------------------------------------------------
function renderResults(reason, record) {
  const total = s.log.length;
  const accuracy = total ? Math.round(s.handled / total * 100) : 0;
  $("res-reason").innerHTML = `${kIcon("alert", 12)} ${reason === "overflow" ? "Queue overflow" : "System health ran out"}`;
  $("res-title").textContent = `You handled ${s.handled} request${s.handled === 1 ? "" : "s"}`;
  $("res-sub").textContent = `${reason === "overflow"
    ? "A request arrived with all six queue slots full."
    : "Wrong routes and timeouts used up the system's health."} You reached level ${s.level}.`;

  const stat = (iconName, label, value, meta, tone = "") =>
    `<div class="stat${tone}"><div class="stat__label">${kIcon(iconName, 14)} ${label}</div><div class="stat__meta">${meta}</div><div class="stat__value">${value}</div></div>`;
  $("res-stats").innerHTML = [
    stat("trophy", "Score", fmtNum(s.score), record ? "New personal best" : `Best ${fmtNum(getBest("kernel"))}`),
    stat("check", "Handled", s.handled, "routed correctly", " stat--success"),
    stat("target", "Accuracy", `${accuracy}%`, `${s.handled} of ${total} routed`),
    stat("flame", "Best streak", s.bestStreak, "in a row", " stat--warning"),
  ].join("");

  const earned = Boolean(Profile.get().badges.sysadmin);
  $("res-badge").innerHTML = earned
    ? `<div class="kc-progress__row"><span class="kc-progress__done">${kIcon("check", 16)} <b>Sysadmin badge earned</b></span><span class="muted">${s.handled >= BADGE_TARGET ? "Earned in this game" : "Handle 40 requests in one game"}</span></div>`
    : `<div class="kc-progress__row"><span><b>Sysadmin badge</b>: handle ${BADGE_TARGET} requests in one game</span><span class="kc-progress__count">${s.handled} / ${BADGE_TARGET}</span></div>
       <div class="progress" role="progressbar" aria-label="Sysadmin badge progress" aria-valuemin="0" aria-valuemax="${BADGE_TARGET}" aria-valuenow="${Math.min(s.handled, BADGE_TARGET)}"><div style="width:${Math.min(100, s.handled / BADGE_TARGET * 100)}%"></div></div>`;

  // What to revise: the components behind the most misses, and the most common mix-up.
  const misses = s.log.filter(l => !l.ok);
  const pairs = {};
  misses.filter(l => l.chosen).forEach(l => { const k = `${l.req.c}>${l.chosen}`; pairs[k] = (pairs[k] || 0) + 1; });
  const topPair = Object.entries(pairs).sort((a, b) => b[1] - a[1])[0];
  if (!total) $("res-mixup").textContent = "No requests were routed this time. Read the component guide below, then try again.";
  else if (!misses.length) $("res-mixup").textContent = "No wrong routes and no timeouts: the queue simply filled up. Learn the key words so you can decide faster.";
  else if (topPair) {
    const [c, chosen] = topPair[0].split(">");
    $("res-mixup").innerHTML = `Most common mix-up: sending <b>${COMP[c].name}</b> requests to <b>${COMP[chosen].name}</b>${topPair[1] > 1 ? ` (${topPair[1]} times)` : ""}.
      ${COMP[c].name} ${COMP[c].role}; ${lowerFirst(COMP[chosen].name)} ${COMP[chosen].role}.`;
  } else $("res-mixup").textContent = "Every miss was a timeout. Learn the key words for each component so you can decide faster.";

  const byComp = {};
  misses.forEach(l => (byComp[l.req.c] ??= []).push(l));
  const groups = Object.entries(byComp).sort((a, b) => b[1].length - a[1].length).slice(0, 3);
  $("res-revise").innerHTML = groups.map(([c, list]) => `<div class="item kc-revise">
    <div class="kc-revise__head"><span class="kc-guide__icon kc-guide__icon--${COMP[c].group}">${kIcon(c, 16)}</span><span class="item__title">${COMP[c].name}</span>
      <span class="badge badge--danger">${kIcon("x", 12)} ${list.length} missed</span></div>
    <p class="kc-revise__note">${COMP[c].note}</p>
    <ul class="kc-revise__list">${list.slice(0, 4).map(l => `<li><span class="kc-revise__req">${escapeHtml(l.req.text)}</span>
      <span class="kc-revise__chose">${l.chosen ? `You chose ${COMP[l.chosen].name}` : "Timed out"}</span></li>`).join("")}</ul>
  </div>`).join("");

  const seen = {};
  s.log.forEach(l => { seen[l.req.c] ??= [0, 0]; seen[l.req.c][1]++; if (l.ok) seen[l.req.c][0]++; });
  $("res-table").innerHTML = `<thead><tr><th scope="col">Component</th><th scope="col">Correct</th></tr></thead><tbody>` +
    (COMPONENTS.filter(c => seen[c.id]).map(c => {
      const [r, n] = seen[c.id];
      const tone = r / n >= 0.75 ? ["badge--success", "check"] : r / n >= 0.5 ? ["badge--warning", "alert"] : ["badge--danger", "x"];
      return `<tr><td>${c.name}<small>${c.group === "os" ? "OS function" : "Utility software"}</small></td>
        <td><span class="badge ${tone[0]}">${kIcon(tone[1], 12)} ${r}/${n}</span></td></tr>`;
    }).join("") || `<tr><td colspan="2" class="muted">No requests routed.</td></tr>`) + "</tbody>";

  $("game").classList.add("hidden");
  $("results").classList.remove("hidden");
  $("results").scrollIntoView({ block: "start", behavior: reducedMotion.matches ? "auto" : "smooth" });
  $("results").focus({ preventScroll: true });
}

function lowerFirst(text) { return text.charAt(0).toLowerCase() + text.slice(1); }
