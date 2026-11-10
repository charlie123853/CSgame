// CPU Race (J277 1.1 Systems architecture): what makes a CPU fast, and the rest of 1.1. Races between
// two CPUs where one factor decides it (clock speed, cores or cache) and the task matters: extra cores
// don't help a program that can only use one. Then which upgrade helps most, embedded or not, and the
// parts of the CPU and the Von Neumann architecture.
(() => {
"use strict";
const pickOne = list => list[Math.floor(Math.random() * list.length)];

// --- Races ---------------------------------------------------------------------------------------
const TASKS = {
  single: "Running an old program that can only use one core",
  multi: "Rendering a video, split into lots of parts that can run at the same time",
  data: "Searching the same table of data over and over again",
};
// How fast a CPU gets through a task: clock speed, times the cores it can use, times a cache boost
// when the task keeps reusing the same data.
function speed(cpu, task) {
  const cores = task === "multi" ? cpu.cores : 1;
  const cache = task === "data" ? 1 + Math.log2(cpu.cache / 2) * 0.35 : 1;
  return cpu.clock * cores * cache;
}
const RACES = {
  clock: () => ({ a: { clock: 3.2, cores: 4, cache: 8 }, b: { clock: 4.2, cores: 4, cache: 8 }, task: pickOne(["single", "multi", "data"]),
    why: "Same cores and cache, so the faster clock wins: more fetch-execute cycles every second." }),
  coresMulti: () => ({ a: { clock: 3.5, cores: 2, cache: 8 }, b: { clock: 3.5, cores: 8, cache: 8 }, task: "multi",
    why: "The video is split into parts that run at the same time, so 8 cores get through it far faster than 2." }),
  coresSingle: () => ({ a: { clock: 3.5, cores: 2, cache: 8 }, b: { clock: 3.5, cores: 8, cache: 8 }, task: "single",
    why: "A program that can only use one core runs no faster with more cores. Same clock and cache, so it's a dead heat." }),
  cache: () => ({ a: { clock: 3.5, cores: 4, cache: 2 }, b: { clock: 3.5, cores: 4, cache: 16 }, task: "data",
    why: "The same data is used again and again, so the bigger cache keeps it close: less waiting for slower RAM." }),
  tradeSingle: () => ({ a: { clock: 4.6, cores: 2, cache: 8 }, b: { clock: 3.0, cores: 8, cache: 8 }, task: "single",
    why: "This program can only use one core, so the extra cores are no help and the faster clock wins." }),
  tradeMulti: () => ({ a: { clock: 4.6, cores: 2, cache: 8 }, b: { clock: 3.0, cores: 8, cache: 8 }, task: "multi",
    why: "The work can be shared out, so 8 cores at 3.0 GHz beat 2 cores at 4.6 GHz." }),
};
function race(name) {
  let { a, b, task, why } = RACES[name]();
  if (Math.random() < 0.5) [a, b] = [b, a];
  const sa = speed(a, task), sb = speed(b, task);
  const answer = Math.abs(sa - sb) / Math.max(sa, sb) < 0.01 ? "tie" : sa > sb ? "A" : "B";
  const chip = (cpu, label) => `<div class="cr-cpu" data-cpu="${label}"><div class="cr-cpu__name">CPU ${label}</div>
    <dl><div><dt>Clock speed</dt><dd>${cpu.clock.toFixed(1)} GHz</dd></div><div><dt>Cores</dt><dd>${cpu.cores}</dd></div><div><dt>Cache</dt><dd>${cpu.cache} MB</dd></div></dl></div>`;
  return {
    kind: "race", prompt: "Which CPU finishes this task first?", answer, why, slow: 30,
    logText: `${TASKS[task]}: CPU A ${a.clock} GHz, ${a.cores} cores, ${a.cache} MB vs CPU B ${b.clock} GHz, ${b.cores} cores, ${b.cache} MB`,
    stageText: `The task: ${TASKS[task]}. CPU A: ${a.clock} GHz, ${a.cores} cores, ${a.cache} MB cache. CPU B: ${b.clock} GHz, ${b.cores} cores, ${b.cache} MB cache.`,
    stage: `<div class="cr-race"><p class="cr-task">${icon("clock", 15)} <b>The task:</b> ${TASKS[task]}</p>
      <div class="cr-cpus">${chip(a, "A")}<span class="cr-vs">vs</span>${chip(b, "B")}</div>
      <div class="cr-lanes" aria-hidden="true">
        <div class="cr-lane"><span>A</span><div class="cr-track"><i data-lane="A"></i></div><em data-time="A"></em></div>
        <div class="cr-lane"><span>B</span><div class="cr-track"><i data-lane="B"></i></div><em data-time="B"></em></div></div></div>`,
    options: [["A", "CPU A"], ["B", "CPU B"], ["tie", "Dead heat"]],
    // The race itself, once you've answered: each bar takes as long as its CPU would.
    reveal(stage) {
      const slowest = Math.min(sa, sb), base = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0.01 : 1.6;
      for (const [lane, sp] of [["A", sa], ["B", sb]]) {
        // Held now, so a race that finishes after you've moved on can't write into the next challenge.
        const bar = stage.querySelector(`[data-lane="${lane}"]`), time = stage.querySelector(`[data-time="${lane}"]`), secs = (base * slowest) / sp;
        bar.style.transitionDuration = `${secs}s`;
        requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.width = "100%"; }));
        setTimeout(() => { time.textContent = `${((10 * slowest) / sp).toFixed(1)} s`; }, secs * 1000);
      }
      stage.querySelectorAll(".cr-cpu").forEach(el => el.classList.toggle("is-winner", answer === "tie" || el.dataset.cpu === answer));
    },
  };
}

// --- Which upgrade? ------------------------------------------------------------------------------------
const UPGRADES = [
  { text: "A video editor that uses every core. The CPU has 2 cores at 4.2 GHz with 16 MB of cache.", answer: "cores",
    why: "The software can share its work across cores, and there are only 2, so more cores help most." },
  { text: "An old game that can only use one core. The CPU has 8 cores at 2.2 GHz with 16 MB of cache.", answer: "clock",
    why: "Extra cores are wasted on a one-core program. A faster clock means more instructions a second on that one core." },
  { text: "A program that keeps fetching the same records. The CPU has 8 cores at 4.2 GHz but only 1 MB of cache.", answer: "cache",
    why: "With a bigger cache, the records it keeps reusing stay in fast cache instead of being fetched from slower RAM." },
  { text: "A web server answering thousands of requests at once. The CPU has 2 cores at 4.0 GHz with 12 MB of cache.", answer: "cores",
    why: "Thousands of separate requests can be handled at the same time, one per core, so more cores help most." },
];
const UPGRADE_OPTIONS = [["cores", "More cores"], ["clock", "A faster clock speed"], ["cache", "A bigger cache"]];
const upgrade = item => ({ kind: "upgrade", prompt: "Which upgrade would make this run fastest?", fact: item.text, answer: item.answer, why: item.why, options: UPGRADE_OPTIONS });

// --- Embedded or not? --------------------------------------------------------------------------------------
const DEVICES = [
  ["embedded", "The computer that runs a washing machine's cycles"], ["embedded", "A smart thermostat"], ["embedded", "A car's engine management system"],
  ["embedded", "The controller in a microwave oven"], ["embedded", "A fitness tracker on your wrist"], ["embedded", "The computer in a set of traffic lights"],
  ["embedded", "A dishwasher's control board"], ["general", "A laptop"], ["general", "A desktop PC in the school library"], ["general", "A tablet you install apps on"],
];
const embedded = ([answer, text]) => ({
  kind: "embedded", prompt: "Embedded system or general-purpose computer?", fact: text, answer,
  options: [["embedded", "Embedded system"], ["general", "General-purpose computer"]],
  why: answer === "embedded" ? "It's built into a larger device to do one dedicated job, so it's an embedded system."
    : "It runs whatever programs the user chooses, so it's a general-purpose computer.",
});

// --- Parts of the CPU, and the Von Neumann architecture ---------------------------------------------------
const PARTS = [
  ["ALU", "Carries out calculations and logical comparisons", "parts"],
  ["Control unit", "Decodes instructions and sends out signals to control the other parts", "parts"],
  ["Cache", "Small, very fast memory inside the CPU, holding frequently used data and instructions", "parts"],
  ["Clock", "Sends out a regular pulse that sets the pace of the fetch-execute cycle", "parts"],
  ["Program counter", "Holds the address of the next instruction to be fetched", "registers"],
  ["MAR", "Holds the address of the memory location being read from or written to", "registers"],
  ["MDR", "Holds the data or instruction just fetched from memory, or about to be written to it", "registers"],
  ["Accumulator", "Holds the result of the calculation the ALU has just done", "registers"],
];
function part(item) {
  if (item === "vn") {
    return { kind: "part", prompt: "What is this describing?", fact: "A computer design where data and program instructions are stored together in the same memory",
      answer: "Von Neumann architecture", options: shuffle(["Von Neumann architecture", "An embedded system", "Cache", "Virtual memory"]).map(o => [o, o]),
      why: "In the Von Neumann architecture, instructions and data share the same memory, and are fetched from it one at a time." };
  }
  const [name, text, group] = item;
  const others = shuffle(PARTS.filter(p => p[2] === group && p[0] !== name)).slice(0, 3).map(p => p[0]);
  return { kind: "part", prompt: "Which part of the CPU is this?", fact: text, answer: name, options: shuffle([name, ...others]).map(o => [o, o]),
    why: `${name}: ${text.charAt(0).toLowerCase()}${text.slice(1)}.` };
}

function plan() {
  const devices = shuffle(DEVICES), parts = shuffle(PARTS), ups = shuffle(UPGRADES);
  const devs = [devices.find(d => d[0] === "general"), ...devices.filter(d => d[0] === "embedded").slice(0, 2)].sort(() => Math.random() - 0.5);
  return [
    race("clock"), embedded(devs[0]), part(parts[0]), race(pickOne(["coresMulti", "coresSingle"])), upgrade(ups[0]), embedded(devs[1]),
    race("cache"), part(Math.random() < 0.5 ? "vn" : parts[1]), upgrade(ups[1]), embedded(devs[2]), race(pickOne(["tradeSingle", "tradeMulti"])), part(parts[2]),
  ];
}

const round = playRound({
  gameId: "cpurace", badge: "overclocked", perfectTitle: "Overclocked!",
  kinds: { race: "Race", upgrade: "Best upgrade", embedded: "Embedded?", part: "Inside the CPU" },
  plan,
});
// For automated tests.
window.CpuRace = { speed, race, plan, RACES, UPGRADES, DEVICES, PARTS, round };
})();
