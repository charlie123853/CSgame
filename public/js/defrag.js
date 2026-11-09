// Defrag Dash (J277 1.5 Systems software): defragment a hard disk by moving file fragments until each
// file sits in one run of blocks, in order, and see how many read-head jumps that saves. Between the
// puzzles: what each utility does (defragmentation, compression, encryption), lossy or lossless, and
// the jobs of the operating system.
(() => {
"use strict";
const pickOne = list => list[Math.floor(Math.random() * list.length)];

// --- The disk ---------------------------------------------------------------------------------------
// blocks: an array of null (free) or { file, part } (part 1, 2, 3… of that file).
const COLS = 6, ROWS = 4;
const FILES = { A: "essay.docx", B: "photo.jpg", C: "game.exe", D: "song.mp3" };
function scatter(sizes) {
  for (;;) {
    const blocks = Array(COLS * ROWS).fill(null);
    const free = shuffle(blocks.map((_, i) => i));
    Object.entries(sizes).forEach(([file, n]) => { for (let part = 1; part <= n; part++) blocks[free.pop()] = { file, part }; });
    if (jumps(blocks) >= Object.keys(sizes).length + 2) return blocks;
  }
}
// Read-head jumps: reading each file in order, every time the next part isn't in the very next block.
function jumps(blocks) {
  let n = 0;
  const where = {};
  blocks.forEach((b, i) => { if (b) (where[b.file] ??= [])[b.part - 1] = i; });
  for (const list of Object.values(where)) for (let i = 1; i < list.length; i++) if (list[i] !== list[i - 1] + 1) n++;
  return n;
}
const solved = blocks => jumps(blocks) === 0;

function puzzle(sizes, label) {
  const start = scatter(sizes);
  const before = jumps(start);
  const c = {
    kind: "defrag", answer: "solved", slow: 90, stageClass: "df-stage",
    prompt: `Defragment the disk: move the blocks so each file's parts sit next to each other, in order (1, 2, 3…), reading left to right.`,
    logText: `Defragment the disk (${label})`,
    why: "",
    stageText: "A hard disk drawn as a grid of blocks. Pick a block, then an empty space to move it to.",
    mount(stage, api) {
      const blocks = start.slice();
      let picked = null, moves = 0;
      const draw = () => {
        stage.innerHTML = `<div class="df-disk" role="group" aria-label="Disk blocks">${blocks.map((b, i) => b
          ? `<button type="button" class="df-block df-block--${b.file}${picked === i ? " is-picked" : ""}" data-i="${i}" aria-label="${FILES[b.file]} part ${b.part}${picked === i ? ", picked up" : ""}"><b>${b.file}${b.part}</b></button>`
          : `<button type="button" class="df-block df-block--free" data-i="${i}" aria-label="Free block ${i + 1}"></button>`).join("")}</div>
          <div class="df-legend">${Object.keys(sizes).map(f => `<span><i class="df-key df-block--${f}"></i>${f} = ${FILES[f]}</span>`).join("")}</div>
          <p class="df-status"><span>Moves: <b>${moves}</b></span><span>Read-head jumps: <b>${jumps(blocks)}</b> (it started at ${before})</span></p>`;
        stage.querySelectorAll("[data-i]").forEach(btn => { btn.onclick = () => click(Number(btn.dataset.i)); });
      };
      const click = i => {
        if (c.done) return;
        if (blocks[i] && picked !== i) { picked = i; Sfx.play("click"); }
        else if (blocks[i] && picked === i) picked = null;
        else if (!blocks[i] && picked !== null) {
          blocks[i] = blocks[picked]; blocks[picked] = null; picked = null; moves++;
          Sfx.play("tick");
          if (solved(blocks)) {
            c.why = `Every file is now in one piece, so the read head reads each straight through: ${before} jumps down to 0, in ${moves} moves. That's why a defragmented hard disk loads files faster.`;
            draw();
            return api.submit("solved", stage.querySelector(".df-disk"));
          }
        }
        draw();
        stage.querySelector(`[data-i="${i}"]`)?.focus();
      };
      draw();
      api.answers.className = "rd-answers rd-answers--row";
      api.answers.innerHTML = `<button type="button" class="btn btn--secondary" data-round-action id="give-up">Give up</button>`;
      api.answers.querySelector("#give-up").onclick = () => {
        c.why = `Defragmenting moves each file's parts next to each other so the read head doesn't have to jump around the disk. This one started with ${before} jumps.`;
        api.submit("gave-up");
      };
    },
    answerText: () => "Every file in one piece",
  };
  return c;
}

// --- Utilities, compression and the operating system ------------------------------------------------------
const UTILITIES = [
  ["defrag", "Files are split up all over the hard disk, so they take ages to load"],
  ["defrag", "The hard disk's read head keeps jumping about to load a single file"],
  ["compression", "Make a big folder of files small enough to email"],
  ["compression", "Fit more photos onto a memory card"],
  ["encryption", "Scramble the files on a laptop so a thief can't read them"],
  ["encryption", "Make sure nobody without the key can read the backups"],
];
const UTILITY_NAMES = { defrag: "Defragmentation", compression: "Data compression", encryption: "Encryption" };
const UTILITY_WHY = {
  defrag: "Defragmentation moves the parts of each file together, so a hard disk can read them without jumping about.",
  compression: "Compression makes files smaller, so they take less storage and are quicker to send.",
  encryption: "Encryption scrambles data so it can't be read without the key.",
};
const utility = ([answer, text]) => ({ kind: "utility", prompt: "Which utility would you use?", fact: text, answer,
  options: Object.entries(UTILITY_NAMES), why: UTILITY_WHY[answer] });
const ssd = () => ({
  kind: "utility", prompt: "Should you defragment a solid state drive (SSD)?", answer: "no",
  fact: "A school's new laptops all have solid state drives.",
  options: [["no", "No: it won't make it faster"], ["yes", "Yes: once a week"], ["only", "Only when it's nearly full"]],
  why: "An SSD has no moving read head, so it reads any block as fast as any other. Defragmenting gains nothing, and the extra writes wear it out.",
});

const LOSSY = [
  ["lossless", "A Python program's source code", "Losing even one character could stop the program working, so it must come back exactly: lossless."],
  ["lossless", "A spreadsheet of exam results", "Every number has to stay exactly right, so it needs lossless compression."],
  ["lossless", "A letter typed in a word processor", "Text has to come back exactly as it was written: lossless."],
  ["lossy", "Photos for a website, where slightly lower quality doesn't matter", "Lossy compression makes images much smaller by removing detail people barely notice."],
  ["lossy", "Music to stream on a phone", "Lossy compression removes sounds people can hardly hear, so the files are far smaller to stream."],
  ["lossy", "A video to share on social media", "Video files are huge, and losing a little quality is fine, so lossy compression is used."],
  ["lossy", "Permanently removes some of the data to make a file smaller", "That's lossy compression: the removed data can't be put back."],
  ["lossless", "The original file can be rebuilt exactly, bit for bit", "That's lossless compression: nothing is lost, it's just stored more efficiently."],
];
const lossy = ([answer, text, why]) => ({ kind: "compression", prompt: "Lossy or lossless compression?", fact: text, answer, why,
  options: [["lossy", "Lossy"], ["lossless", "Lossless"]] });

const OS = [
  ["files", "Lets you open, rename, move and delete files and folders"],
  ["files", "Organises files into folders, and keeps track of where each is stored"],
  ["memory", "Decides which part of RAM each running program uses"],
  ["memory", "Shares the CPU between programs, so music plays while you write an essay"],
  ["peripherals", "Uses a driver so the new printer understands what the computer sends it"],
  ["peripherals", "Handles the keyboard, mouse and webcam through their drivers"],
  ["users", "Asks for a username and password, and keeps each person's files private"],
  ["users", "Sets access rights, so pupils can't change the school's settings"],
  ["ui", "Gives you windows, icons, menus and a pointer to control the computer with"],
  ["ui", "Lets you type commands, or tap and swipe, to tell the computer what to do"],
];
const OS_NAMES = { ui: "User interface", memory: "Memory management and multitasking", peripherals: "Peripheral management and drivers", users: "User management", files: "File management" };
const OS_WHY = {
  ui: "The user interface is how people control the computer: a GUI, a command line, or touch.",
  memory: "Memory management and multitasking: the OS shares RAM and the CPU between the programs running at once.",
  peripherals: "Peripheral management: the OS talks to devices through drivers, which translate its instructions for each device.",
  users: "User management: logins, access rights and keeping each user's work separate.",
  files: "File management: naming, organising, moving and deleting files and folders, and tracking where they're stored.",
};
const os = ([answer, text]) => {
  const others = shuffle(Object.keys(OS_NAMES).filter(k => k !== answer)).slice(0, 3);
  return { kind: "os", prompt: "Which job of the operating system is this?", fact: text, answer, why: OS_WHY[answer],
    options: shuffle([answer, ...others]).map(k => [k, OS_NAMES[k]]) };
};

function plan() {
  const utils = shuffle(UTILITIES), comp = shuffle(LOSSY);
  const osJobs = shuffle(Object.keys(OS_NAMES)).slice(0, 4).map(job => pickOne(OS.filter(o => o[0] === job)));
  return [
    puzzle({ A: 3, B: 3, C: 2 }, "three files"), os(osJobs[0]), lossy(comp[0]), utility(utils[0]), os(osJobs[1]), ssd(),
    puzzle({ A: 4, B: 3, C: 3, D: 3 }, "four files"), lossy(comp[1]), os(osJobs[2]), utility(utils[1]), lossy(comp[2]), os(osJobs[3]),
  ];
}

const round = playRound({
  gameId: "defrag", badge: "tidy-drive", perfectTitle: "A perfectly tidy drive",
  kinds: { defrag: "Defragment", utility: "Utilities", compression: "Lossy or lossless?", os: "The operating system" },
  plan,
});
// For automated tests.
window.DefragDash = { scatter, jumps, solved, plan, OS, LOSSY, UTILITIES, round };
})();
