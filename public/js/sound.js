// Sound Studio (spec 1.2): three studio desks played as one session, or one desk on its own.
//   Sampling desk  – an analogue wave and its sampled copy, with sliders for sample rate and bit depth.
//   File-size desk – sound file sizes: sample rate × bit depth × duration, then bytes, KB and MB.
//   Character desk – ASCII, Unicode, sequential codes, binary messages and bits per character.
// Every correct answer scores 30 points plus a streak bonus; every answer shows a short explanation.
(() => {
"use strict";

const GAME_ID = "sound";
const BADGE = { id: "sound-engineer", score: 500 };
const RULES = { base: 30, step: 10, maxBonus: 40 };
const RECENT_KEY = "csgame-sound-recent";
const $ = id => document.getElementById(id);
const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// Points for a correct answer, given the streak including it: 30, 40, 50, 60, then 70 each.
const pointsFor = streak => RULES.base + Math.min((streak - 1) * RULES.step, RULES.maxBonus);

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const sup = n => String(n).split("").map(d => SUP[d]).join("");
// A number for people: 44,100 or 5.29 (up to three decimal places, no float noise).
const num = x => Number(x).toLocaleString("en-GB", { maximumFractionDigits: 3 });
// The same with every digit, for working that must stay exact (2.97675 MB, not 2.977).
const numExact = x => Number(x).toLocaleString("en-GB", { maximumFractionDigits: 8 });
const decimals = x => { const t = String(+Number(x).toFixed(6)); return t.includes(".") ? t.split(".")[1].length : 0; };
const plural = (n, one, many = one + "s") => `${num(n)} ${n === 1 ? one : many}`;
const bin8 = code => code.toString(2).padStart(8, "0");
const ch = c => `'${c}'`;
const UNIT_NAMES = { bits: "bits", bytes: "bytes", KB: "kilobytes (KB)", MB: "megabytes (MB)", s: "seconds", Hz: "hertz (Hz)" };

// Options for a multiple-choice task: the right answer plus up to three distinct wrong ones.
function choices(correct, wrong, fmt = String) {
  const seen = new Set([fmt(correct)]);
  const out = [{ text: fmt(correct), correct: true }];
  for (const w of wrong) {
    if (out.length === 4) break;
    if (w === undefined || w === null || Number.isNaN(w) || (typeof w === "number" && w <= 0)) continue;
    const t = fmt(w);
    if (seen.has(t)) continue;
    seen.add(t);
    out.push({ text: t, correct: false });
  }
  return shuffle(out);
}
const fixedChoices = list => shuffle(list.map((text, i) => ({ text, correct: i === 0 })));

function loadRecent() {
  try { const v = JSON.parse(localStorage.getItem(RECENT_KEY)); return Array.isArray(v) ? v : []; } catch { return []; }
}
function saveRecent(ids) {
  try { localStorage.setItem(RECENT_KEY, JSON.stringify(ids.slice(-60))); } catch { /* storage may be blocked */ }
}

// ---------------------------------------------------------------------------
// Icons: the game's own line drawings, on the same 24px grid as catalog.js ICONS.
// ---------------------------------------------------------------------------
const SND_ICONS = {
  wave: '<path d="M2 12c1.5-5 3.5-5 5 0s3.5 5 5 0 3.5-5 5 0 3.5 5 5 0"/>',
};
const ALIASES = { file: "file-text", text: "type", studio: "audio" };
function sndIcon(name, size = 18) {
  if (!SND_ICONS[name]) return icon(ALIASES[name] || name, size);
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${SND_ICONS[name]}</svg>`;
}

// ---------------------------------------------------------------------------
// Desks and sessions
// ---------------------------------------------------------------------------
const DESKS = {
  sampling: { name: "Sampling desk", short: "Sampling", icon: "wave", go: "Go to the sampling desk",
    blurb: "Sample a sound wave and see how sample rate and bit depth change the copy." },
  files: { name: "File-size desk", short: "File sizes", icon: "file", go: "Go to the file-size desk",
    blurb: "Work out how big sound files are in bits, bytes, KB and MB." },
  chars: { name: "Character desk", short: "Characters", icon: "text", go: "Go to the character desk",
    blurb: "ASCII, Unicode and the binary codes behind every character." },
};
const MODES = {
  full: { desks: ["sampling", "files", "chars"], per: 5 },
  sampling: { desks: ["sampling"], per: 10 },
  files: { desks: ["files"], per: 10 },
  chars: { desks: ["chars"], per: 10 },
};
// The kinds of task each desk deals, in order, for a 5-task or 10-task visit.
const RECIPES = {
  sampling: {
    5: ["concept", "settings", "visual", "concept", "budget"],
    10: ["concept", "settings", "visual", "concept", "budget", "concept", "visual", "settings", "concept", "budget"],
  },
  files: {
    5: ["easy", "concept", "hard", "choice", "reverse"],
    10: ["easy", "concept", "hard", "choice", "reverse", "hard", "choice", "concept", "reverse", "hard"],
  },
  chars: {
    5: ["concept", "seq", "decode", "bits", "concept"],
    10: ["concept", "seq", "decode", "concept", "bits", "encode", "seq", "concept", "bits", "decode"],
  },
};

// ---------------------------------------------------------------------------
// The sound model: a 1 millisecond stretch of an analogue wave, sampled and quantised.
// ---------------------------------------------------------------------------
// Each wave is a sum of sine parts [amplitude, cycles per millisecond (kHz), phase].
const WAVES = [
  { id: "flute", name: "a flute note", parts: [[0.8, 2, 0.2], [0.12, 4, 1.0]] },
  { id: "guitar", name: "a guitar string", parts: [[0.55, 1.5, 0.4], [0.3, 3, 1.4], [0.12, 5, 0.3]] },
  { id: "voice", name: "a singer's voice", parts: [[0.5, 1, 0.3], [0.32, 2.5, 1.1], [0.14, 6, 0.4]] },
  { id: "bass", name: "a bass note", parts: [[0.75, 0.75, 1.2], [0.2, 2.25, 0.2]] },
  { id: "synth", name: "a synth sound", parts: [[0.6, 2, 0], [0.25, 6, 0.9]] },
];
const SMOOTH_WAVES = WAVES.filter(w => ["flute", "guitar", "bass"].includes(w.id));
const RATE = { min: 2, max: 40 };   // kHz, so also the number of samples in the 1 ms window
const DEPTH = { min: 1, max: 8 };   // bits

const waveFns = new Map();
function waveFn(w) {
  if (!waveFns.has(w.id)) {
    const raw = t => w.parts.reduce((sum, [a, f, p]) => sum + a * Math.sin(2 * Math.PI * f * t + p), 0);
    let peak = 0;
    for (let i = 0; i <= 1000; i++) peak = Math.max(peak, Math.abs(raw(i / 1000)));
    waveFns.set(w.id, t => raw(t) * 0.9 / peak);
  }
  return waveFns.get(w.id);
}
// Levels run from -1 (code 0) to +1 (code L-1); a sample is rounded to the nearest one.
const levelIndex = (y, L) => Math.max(0, Math.min(L - 1, Math.round((y + 1) / 2 * (L - 1))));
const levelValue = (i, L) => -1 + 2 * i / (L - 1);
// n samples across the window, each taken in the middle of its slot and held for the slot.
function sampleWave(w, n, bits) {
  const f = waveFn(w), L = 2 ** bits;
  return Array.from({ length: n }, (_, k) => {
    const t = (k + 0.5) / n, i = levelIndex(f(t), L);
    return { t, i, v: levelValue(i, L) };
  });
}
// The average gap between the original and the copy, as a percentage of the full height, to 1 dp.
const errCache = new Map();
function errorPct(w, n, bits) {
  const key = `${w.id}:${n}:${bits}`;
  if (!errCache.has(key)) {
    const f = waveFn(w), samples = sampleWave(w, n, bits), N = 480;
    let sum = 0;
    for (let j = 0; j < N; j++) {
      const t = (j + 0.5) / N;
      sum += Math.abs(f(t) - samples[Math.min(n - 1, Math.floor(t * n))].v);
    }
    errCache.set(key, Math.round(sum / N / 2 * 1000) / 10);
  }
  return errCache.get(key);
}

// Draws the wave and its digital copy into `box` at the box's own pixel width.
function drawWave(box, { wave, n, bits, error = false, codes = false, highlight = -1 }) {
  const W = Math.max(260, Math.round(box.clientWidth || 640));
  const H = Math.round(Math.min(250, Math.max(176, W * 0.4)));
  const L = 2 ** bits;
  const showCodes = codes && L <= 8;
  const padL = showCodes ? 18 + bits * 8 : 10, padR = 10, padT = 10, padB = 34;
  const pw = W - padL - padR, ph = H - padT - padB;
  const X = t => padL + t * pw, Y = v => padT + (1 - v) / 2 * ph;
  const f = waveFn(wave), samples = sampleWave(wave, n, bits);
  const pt = (x, y) => `${x.toFixed(1)},${y.toFixed(1)}`;
  let svg = `<rect class="snd-svg__plot" x="${padL}" y="${padT}" width="${pw}" height="${ph}" rx="6"/>`;
  if (L <= 16) {
    for (let i = 0; i < L; i++) {
      const y = Y(levelValue(i, L)).toFixed(1);
      svg += `<line class="snd-svg__level" x1="${padL}" x2="${W - padR}" y1="${y}" y2="${y}"/>`;
      if (showCodes) svg += `<text class="snd-svg__code" x="${padL - 7}" y="${y}" text-anchor="end" dominant-baseline="central">${i.toString(2).padStart(bits, "0")}</text>`;
    }
  } else {
    svg += `<line class="snd-svg__level" x1="${padL}" x2="${W - padR}" y1="${Y(0)}" y2="${Y(0)}"/>`;
  }
  // Time axis: ticks at each sample, 0 ms to 1 ms.
  const axisY = H - padB + 8;
  svg += `<line class="snd-svg__axis" x1="${padL}" x2="${W - padR}" y1="${axisY}" y2="${axisY}"/>`;
  if (n <= 24) samples.forEach(sm => { const x = X(sm.t).toFixed(1); svg += `<line class="snd-svg__tick" x1="${x}" x2="${x}" y1="${axisY - 3}" y2="${axisY + 3}"/>`; });
  svg += `<text class="snd-svg__label" x="${padL}" y="${H - 6}">0 ms</text>`;
  svg += `<text class="snd-svg__label" x="${W / 2}" y="${H - 6}" text-anchor="middle">Time</text>`;
  svg += `<text class="snd-svg__label" x="${W - padR}" y="${H - 6}" text-anchor="end">1 ms</text>`;

  const P = Math.min(320, Math.round(pw / 2));
  const orig = Array.from({ length: P + 1 }, (_, j) => pt(X(j / P), Y(f(j / P))));
  const steps = samples.flatMap((sm, k) => [pt(X(k / n), Y(sm.v)), pt(X((k + 1) / n), Y(sm.v))]);
  if (error) svg += `<path class="snd-svg__error" d="M${orig.join("L")}L${steps.slice().reverse().join("L")}Z"/>`;
  svg += `<path class="snd-svg__orig" d="M${orig.join("L")}"/>`;
  svg += `<path class="snd-svg__copy" d="M${steps.join("L")}"/>`;
  const r = n > 24 ? 2.5 : n > 12 ? 3.5 : 4.5;
  samples.forEach((sm, k) => {
    const x = X(sm.t).toFixed(1), y = Y(sm.v).toFixed(1);
    if (k === highlight) svg += `<circle class="snd-svg__ring" cx="${x}" cy="${y}" r="11"/>`;
    svg += `<circle class="snd-svg__dot${k === highlight ? " is-hl" : ""}" cx="${x}" cy="${y}" r="${k === highlight ? r + 1 : r}"/>`;
  });
  const label = `Graph of 1 millisecond of ${wave.name}: the original sound wave and a digital copy made of ${n} samples` +
    (L <= 16 ? `, each rounded to one of ${L} values` : "") + (highlight >= 0 ? `. Sample ${highlight + 1} is highlighted` : "") + ".";
  box.innerHTML = `<svg class="snd-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${escapeHtml(label)}">${svg}</svg>`;
  box.dataset.width = String(box.clientWidth);
}

const LEGEND = (error = false) => `<ul class="snd-legend" aria-hidden="true">
  <li><span class="snd-legend__swatch snd-legend__swatch--orig"></span>Original sound</li>
  <li><span class="snd-legend__swatch snd-legend__swatch--copy"></span>Digital copy</li>
  ${error ? '<li><span class="snd-legend__swatch snd-legend__swatch--error"></span>Error</li>' : ""}</ul>`;

// ---------------------------------------------------------------------------
// Fixed questions. o[0] is the right answer; e is the explanation shown after answering.
// ---------------------------------------------------------------------------
const CONCEPTS = {
  sampling: [
    { id: "s-sample", topic: "Samples", q: "What is a sample?",
      o: ["A measurement of the sound wave's amplitude at one point in time", "One second of recorded sound", "The number of bits used to store a sound", "A short clip copied from another song"],
      e: "A sample measures the amplitude (height) of the analogue wave at one moment. Taking samples at regular intervals turns the wave into numbers that can be stored in binary." },
    { id: "s-store", topic: "Samples", q: "What does each sample in a sound file store?",
      o: ["A binary number for the amplitude of the wave at that moment", "A tiny recording of the whole sound", "The time of day the sample was taken", "The pitch of the whole recording"],
      e: "Each sample is one number: the amplitude of the wave when the sample was taken, stored using the number of bits set by the bit depth." },
    { id: "s-rate", topic: "Sample rate", q: "What does sample rate mean?",
      o: ["The number of samples taken each second", "The number of bits used to store each sample", "How loud the recording is", "How many seconds the recording lasts"],
      e: "Sample rate is how many samples are taken per second, measured in hertz (Hz). A sample rate of 44,100 Hz means 44,100 samples every second." },
    { id: "s-unit", topic: "Sample rate", q: "Which unit is sample rate measured in?",
      o: ["Hertz (Hz)", "Bits", "Bytes", "Decibels (dB)"],
      e: "Hertz means 'per second'. A sample rate of 8,000 Hz (8 kHz) means 8,000 samples are taken every second." },
    { id: "s-interval", topic: "Sample rate", q: "A sound is sampled at 1,000 Hz. How often is a sample taken?",
      o: ["Every 1/1,000 of a second (every millisecond)", "Once every second", "1,000 times a minute", "Once every 1,000 seconds"],
      e: "1,000 Hz means 1,000 samples per second, so there is one sample every thousandth of a second – every millisecond." },
    { id: "s-cd", topic: "Sample rate", q: "CD-quality audio has a sample rate of 44.1 kHz. How many samples is that each second?",
      o: ["44,100", "441", "4,410", "44.1"],
      e: "k means thousand and Hz means per second, so 44.1 kHz is 44,100 samples every second." },
    { id: "s-depth", topic: "Bit depth", q: "What is bit depth?",
      o: ["The number of bits used to store each sample", "The number of samples taken each second", "The total number of bits in the sound file", "The highest pitch the recording can store"],
      e: "Bit depth is the number of bits available for each sample. With n bits, each sample can be one of 2ⁿ different values." },
    { id: "s-more-rate", topic: "Sample rate", q: "What happens when the sample rate is increased?",
      o: ["The copy is closer to the original sound, and the file is bigger", "The copy is closer to the original sound, and the file is smaller", "Each sample can store more possible values", "The sound gets louder"],
      e: "More samples per second capture more of the wave's shape, so the copy is closer to the original – but there are more samples to store, so the file is bigger." },
    { id: "s-more-depth", topic: "Bit depth", q: "What happens when the bit depth is increased?",
      o: ["Each sample can take more values, so amplitude is stored more accurately and the file is bigger", "More samples are taken each second, so the file is smaller", "The recording lasts longer", "Each sample is stored using fewer bits"],
      e: "Each extra bit doubles the number of values a sample can take, so samples are rounded less. Every sample uses more bits, so the file is bigger." },
    { id: "s-low-depth", topic: "Bit depth", q: "What is the drawback of recording with a low bit depth?",
      o: ["Each sample is rounded to one of only a few values, so the sound is less accurate", "Fewer samples are taken each second", "The file is much bigger", "The recording can't be played back"],
      e: "With few bits there are only a few amplitude values to choose from, so each sample is rounded a long way and the copy sounds less like the original." },
    { id: "s-24bit", topic: "Bit depth", q: "Music studios often record with a bit depth of 24 bits. Why?",
      o: ["Each sample can take millions of values, so amplitude is stored very accurately", "It makes the files smaller", "It means 24 samples are taken each second", "Speakers can only play 24-bit sound"],
      e: "24 bits give 2²⁴ = 16,777,216 possible values per sample, so even small changes in amplitude are captured. The cost is a bigger file." },
    { id: "s-exact", topic: "Sampling", q: "Why is a digital recording never a perfect copy of the original sound?",
      o: ["Samples are only taken at intervals, and each is rounded to the nearest value the bit depth allows", "Microphones can only record quiet sounds", "Binary can't store numbers bigger than 255", "The computer deletes every other sample to save space"],
      e: "The wave changes continuously, but it is only measured at set times, and each measurement is rounded. Whatever happens between samples, and the rounding, is lost." },
    { id: "s-analogue", topic: "Sampling", q: "Why does sound have to be sampled before a computer can store it?",
      o: ["Sound is an analogue wave, but computers can only store digital (binary) data", "Sampling makes the sound loud enough to store", "Computers can only store text", "Sampling removes all background noise"],
      e: "Sound is a continuously changing analogue wave. Sampling measures it at regular intervals so it can be stored as binary numbers." },
    { id: "s-smaller", topic: "Sampling", q: "Which change would make a sound file smaller?",
      o: ["Recording at a lower sample rate", "Recording at a higher bit depth", "Recording for longer", "Recording at a higher sample rate"],
      e: "Fewer samples per second means fewer numbers to store, so the file is smaller – but the copy is less like the original." },
    { id: "s-best", topic: "Sampling", q: "Which settings give the most accurate recording?",
      o: ["48,000 Hz with a bit depth of 24 bits", "48,000 Hz with a bit depth of 8 bits", "22,050 Hz with a bit depth of 24 bits", "11,025 Hz with a bit depth of 8 bits"],
      e: "The highest sample rate captures the most points on the wave, and the highest bit depth rounds each one the least – but together they make the biggest file." },
    { id: "s-stream", topic: "Sampling", q: "A music app streams songs with a lower sample rate. What is the main benefit?",
      o: ["The files are smaller, so they download faster and use less data", "The songs sound closer to the original", "Each sample can store more values", "The songs last longer"],
      e: "A lower sample rate means fewer samples to send, so files are smaller and quicker to stream – at the cost of some quality." },
    { id: "s-duration", topic: "Duration", q: "In the sound file size calculation, what is the duration?",
      o: ["How long the sound lasts, in seconds", "How many samples are taken each second", "The number of bits per sample", "How loud the sound is"],
      e: "Duration is the length of the recording in seconds. Twice as long means twice as many samples, so twice the file size." },
    { id: "s-amplitude", topic: "Samples", q: "On a sound wave graph, what does the height of the wave show?",
      o: ["The amplitude of the sound at that moment", "The sample rate", "The bit depth", "The duration"],
      e: "The vertical axis shows amplitude and the horizontal axis shows time. Each sample records the amplitude at one point in time." },
  ],
  files: [
    { id: "f-formula", topic: "File size", q: "Which calculation gives a sound file's size in bits?",
      o: ["sample rate × bit depth × duration", "sample rate + bit depth + duration", "sample rate × duration ÷ bit depth", "bit depth × duration ÷ 8"],
      e: "Each second has (sample rate) samples, each sample uses (bit depth) bits, and there are (duration) seconds – so multiply all three." },
    { id: "f-samples", topic: "File size", q: "Why do you multiply the sample rate by the duration?",
      o: ["It gives the total number of samples in the recording", "It gives the bit depth", "It converts bits into bytes", "It gives the number of bits in each sample"],
      e: "Sample rate is samples per second, so samples per second × seconds = the total number of samples. Multiply by the bit depth to get the total bits." },
    { id: "f-bytes", topic: "Units", q: "You have worked out a file size in bits. How do you convert it to bytes?",
      o: ["Divide by 8", "Multiply by 8", "Divide by 1,000", "Multiply by 1,000"],
      e: "There are 8 bits in a byte, so divide the number of bits by 8." },
    { id: "f-kb", topic: "Units", q: "How do you convert a size in bytes to kilobytes (KB)?",
      o: ["Divide by 1,000", "Multiply by 1,000", "Divide by 8", "Divide by 100"],
      e: "1 KB is 1,000 bytes, so divide by 1,000. (The exam also accepts 1,024.)" },
    { id: "f-mb", topic: "Units", q: "Using 1,000 for each step, how many bytes are in 1 MB?",
      o: ["1,000,000", "1,000", "8,000,000", "100,000"],
      e: "1 MB = 1,000 KB, and 1 KB = 1,000 bytes, so 1 MB = 1,000 × 1,000 = 1,000,000 bytes." },
    { id: "f-order", topic: "Units", q: "Which list is in order from smallest to largest?",
      o: ["bit, byte, kilobyte, megabyte", "byte, bit, kilobyte, megabyte", "bit, kilobyte, byte, megabyte", "megabyte, kilobyte, byte, bit"],
      e: "A byte is 8 bits, a kilobyte is 1,000 bytes and a megabyte is 1,000 kilobytes." },
    { id: "f-double", topic: "File size", q: "Which statement about sound file size is true?",
      o: ["Doubling the duration doubles the file size", "Doubling the bit depth has no effect on the file size", "File size depends only on the sample rate", "Doubling the sample rate halves the file size"],
      e: "File size = sample rate × bit depth × duration, so doubling any one of the three doubles the file size." },
  ],
  chars: [
    { id: "c-set", topic: "Character sets", q: "What is a character set?",
      o: ["A defined list of characters a computer can represent, each with its own unique binary code", "The font used to display text on screen", "The keys on a keyboard", "A list of passwords stored by the computer"],
      e: "A character set gives every character it includes a unique binary code, so text can be stored and sent as binary." },
    { id: "c-stored", topic: "Character sets", q: "How is each character in a text file stored?",
      o: ["As the binary code given to it by a character set", "As a tiny picture of the letter", "As its position on the keyboard", "As the number of strokes needed to write it"],
      e: "The computer looks up each character in the character set and stores its binary code. To display the text, it turns the codes back into characters." },
    { id: "c-ascii-bits", topic: "ASCII", q: "How many bits does standard ASCII use for each character?",
      o: ["7", "8", "16", "4"],
      e: "Standard ASCII uses 7 bits per character, giving 2⁷ = 128 characters. Extended ASCII uses 8 bits for 256 characters." },
    { id: "c-ascii-count", topic: "ASCII", q: "How many different characters can 7-bit ASCII represent?",
      o: ["128", "127", "256", "7"],
      e: "7 bits give 2⁷ = 128 different codes, numbered 0 to 127." },
    { id: "c-extended", topic: "ASCII", q: "Extended ASCII uses 8 bits per character. How many characters can it represent?",
      o: ["256", "255", "128", "512"],
      e: "8 bits give 2⁸ = 256 codes, numbered 0 to 255. The extra 128 codes hold symbols such as accented letters." },
    { id: "c-why-unicode", topic: "Unicode", q: "Why was Unicode created?",
      o: ["ASCII doesn't have enough codes for the characters of other languages, such as Arabic, Chinese and Greek", "ASCII files were too big", "ASCII can't store numbers", "ASCII only works on old computers"],
      e: "With only 128 (or 256) codes, ASCII can't cover the world's writing systems. Unicode uses 16 bits or more per character, so it can represent many more characters, including emoji." },
    { id: "c-unicode-size", topic: "Unicode", q: "A text file is saved in Unicode instead of ASCII. Why is the file bigger?",
      o: ["Unicode uses more bits for each character", "Unicode adds extra characters to the text", "Unicode stores a copy of the font", "Unicode stores each character twice"],
      e: "Unicode uses 16 bits or more per character, compared with 7 or 8 bits in ASCII, so the same text takes up more space." },
    { id: "c-emoji", topic: "Unicode", q: "Which character set can represent emoji?",
      o: ["Unicode", "7-bit ASCII", "Extended ASCII", "Neither ASCII nor Unicode"],
      e: "Emoji have their own Unicode codes. ASCII only has 128 (or 256) codes, with no room for them." },
    { id: "c-world", topic: "Unicode", q: "A website must show text in Japanese, Hindi and English. Which character set should it use?",
      o: ["Unicode", "7-bit ASCII", "Extended ASCII", "Any of them – they all include every alphabet"],
      e: "Only Unicode has codes for the characters of almost every writing system. ASCII covers English letters, digits and punctuation." },
    { id: "c-ascii-adv", topic: "ASCII", q: "Why might a program store English text in ASCII rather than Unicode?",
      o: ["ASCII uses fewer bits per character, so the file is smaller", "ASCII can represent more characters", "ASCII includes emoji", "ASCII text can't be read by other computers"],
      e: "English text only needs the characters ASCII already has, and ASCII uses 7 or 8 bits per character instead of 16 or more." },
    { id: "c-compat", topic: "Unicode", q: "How do the first 128 Unicode characters compare with ASCII?",
      o: ["They have the same codes as ASCII", "They are all emoji", "They are ASCII in reverse order", "They are Chinese characters"],
      e: "Unicode was designed to include ASCII, so 'A' is 65 in both." },
    { id: "c-seq", topic: "Character codes", q: "In ASCII, the code for 'B' is one more than the code for 'A'. Why is this useful?",
      o: ["Letters are in order, so you can work out any letter's code from another", "It means each letter uses one bit", "It makes text files smaller", "It stops letters being mixed up with digits"],
      e: "Codes are sequential: if 'A' is 65, 'B' is 66 and 'C' is 67. This also lets a computer sort text alphabetically by comparing codes." },
    { id: "c-sort", topic: "Character codes", q: "A program sorts words by comparing character codes. Why does 'Zebra' come before 'apple'?",
      o: ["Upper-case letters have smaller codes than lower-case letters", "Z comes before a in the alphabet", "Longer words always come first", "Computers sort words backwards"],
      e: "'Z' is 90 and 'a' is 97, so 'Zebra' comes first. Upper-case letters (65 to 90) all come before lower-case letters (97 to 122)." },
    { id: "c-digit", topic: "Character codes", q: "Is the character '7' stored using the code 7?",
      o: ["No – digit characters have their own codes: '0' is 48, so '7' is 55", "Yes – digits are stored as their own value", "No – digits can't be stored in ASCII", "Yes, but only in Unicode"],
      e: "The character '7' is text, not the number 7. In ASCII the digits '0' to '9' have the codes 48 to 57." },
    { id: "c-case", topic: "Character codes", q: "In ASCII, how much bigger is the code for a lower-case letter than for the same letter in upper case?",
      o: ["32", "26", "1", "64"],
      e: "'A' is 65 and 'a' is 97: 97 − 65 = 32. The gap is 32 for every letter." },
    { id: "c-extra-bit", topic: "Bits per character", q: "A character set gives each character one more bit. What happens to the number of characters it can represent?",
      o: ["It doubles", "It goes up by one", "It goes up by 8", "It stays the same"],
      e: "n bits give 2ⁿ codes, so one more bit gives 2ⁿ⁺¹ – twice as many." },
    { id: "c-16bit", topic: "Bits per character", q: "How many different characters can a 16-bit character set represent?",
      o: ["65,536", "16", "256", "32,768"],
      e: "16 bits give 2¹⁶ = 65,536 different codes." },
  ],
};

// ---------------------------------------------------------------------------
// Sampling desk generators
// ---------------------------------------------------------------------------
function genSettings() {
  const n = pick([4, 5, 6, 8, 10, 12, 16, 20, 24, 32]);
  const b = randInt(1, 6), L = 2 ** b;
  const rate = pick([
    { text: `${num(n * 1000)} samples every second`, why: `Samples per second are measured in hertz, so that's a sample rate of ${num(n * 1000)} Hz.` },
    { text: `${n} samples every millisecond`, why: `A second is 1,000 milliseconds, so ${n} samples every millisecond is ${n} × 1,000 = ${num(n * 1000)} samples per second: ${num(n * 1000)} Hz.` },
    { text: `samples at a rate of ${n} kHz`, why: `k means thousand, so ${n} kHz is ${num(n * 1000)} Hz – ${num(n * 1000)} samples every second.` },
  ]);
  const depth = pick([`${L} possible values for each sample`, `${L} different amplitude values per sample`]);
  let start;
  do { start = { n: randInt(3, 30), b: randInt(1, 8) }; } while (start.n === n || start.b === b);
  return {
    desk: "sampling", gen: "settings", topic: "Sample rate and bit depth",
    prompt: `Set up the recorder to take ${rate.text}, with ${depth}.`,
    answer: { type: "studio", mode: "settings", wave: pick(WAVES), target: { n, b }, start },
    explain: `${rate.why} ${L} values need ${plural(b, "bit")}, because 2${sup(b)} = ${L}.`,
    answerText: `${num(n * 1000)} Hz and ${plural(b, "bit")}`,
  };
}

function genBudget() {
  for (let tries = 0; tries < 40; tries++) {
    const wave = pick(WAVES);
    const budget = pick([40, 48, 56, 64, 72, 80, 96]); // bits per millisecond = kilobits per second
    const combos = [];
    for (let n = RATE.min; n <= RATE.max; n++) {
      for (let b = DEPTH.min; b <= DEPTH.max; b++) if (n * b <= budget) combos.push({ n, b, e: errorPct(wave, n, b) });
    }
    combos.sort((x, y) => x.e - y.e || x.n * x.b - y.n * y.b);
    const best = combos[0];
    const target = Math.ceil((best.e + Math.max(0.6, best.e * 0.15)) * 2) / 2;
    const good = combos.filter(c => c.e < target);
    if (good.length < 3 || good.length > 14 || good.some(c => c.b === 1 || c.n < 5)) continue;
    const kb = budget / 8;
    return {
      desk: "sampling", gen: "budget", topic: "Quality and file size",
      prompt: `Record ${wave.name} with an error below ${target.toFixed(1)}%, using no more than ${kb} KB of data per second.`,
      answer: { type: "studio", mode: "budget", wave, target: { error: target, budget }, best, start: { n: 4, b: 2 } },
      explain: "Raising the sample rate or the bit depth brings the copy closer to the original, but each one costs more data. Too few samples miss the shape of the wave; too few values round every sample a long way. Within a budget you need a balance of the two.",
      answerText: `for example ${num(best.n * 1000)} Hz at ${plural(best.b, "bit")}: ${best.e.toFixed(1)}% error using ${num(best.n * best.b / 8)} KB per second`,
    };
  }
  return null;
}

// A static graph to read: n samples, b bits.
function visualTask(gen, { n, b, codes = false, highlight = -1 }) {
  const wave = pick(SMOOTH_WAVES);
  return { desk: "sampling", gen, visual: { type: "wave", wave, n, bits: b, codes, highlight } };
}
function genVisualRate() {
  const n = randInt(5, 12), b = randInt(2, 3);
  return Object.assign(visualTask("v-rate", { n, b }), {
    topic: "Sample rate",
    prompt: "This graph shows 1 millisecond of a recording. Each dot is one sample. What is the sample rate?",
    answer: { type: "mcq", options: choices(n * 1000, [n, (n - 1) * 1000, (n + 1) * 1000, n * 2000], v => `${num(v)} Hz`) },
    explain: `There are ${n} samples in 1 millisecond. A second is 1,000 milliseconds, so that's ${n} × 1,000 = ${num(n * 1000)} samples per second: ${num(n * 1000)} Hz.`,
    answerText: `${num(n * 1000)} Hz`,
  });
}
function genVisualDepth() {
  const n = randInt(6, 12), b = randInt(2, 3), L = 2 ** b;
  return Object.assign(visualTask("v-depth", { n, b }), {
    topic: "Bit depth",
    prompt: "Each dashed line is a value a sample can take. What is the bit depth of this recording?",
    answer: { type: "mcq", options: choices(b, [L, b + 1, L - 1, b - 1, L * 2], v => plural(v, "bit")) },
    explain: `There are ${L} possible values. ${plural(b, "bit")} give 2${sup(b)} = ${L} different codes, so the bit depth is ${plural(b, "bit")}.`,
    answerText: plural(b, "bit"),
  });
}
function genVisualBits() {
  const n = randInt(5, 10), b = randInt(2, 3), L = 2 ** b;
  return Object.assign(visualTask("v-bits", { n, b, codes: true }), {
    topic: "Bits per sample",
    prompt: "Each sample is stored using one of the binary codes on the left. How many bits are needed to store all the samples in this graph?",
    answer: { type: "mcq", options: choices(n * b, [n * L, n + b, (n - 1) * b, n * b * 8, n * (b + 1)], v => plural(v, "bit")) },
    explain: `There are ${n} samples, and each code is ${plural(b, "bit")} long (the bit depth). ${n} × ${b} = ${n * b} bits.`,
    answerText: `${n * b} bits`,
  });
}
function genVisualCode() {
  const n = randInt(5, 9), b = 3, L = 2 ** b;
  const wave = pick(SMOOTH_WAVES);
  const samples = sampleWave(wave, n, b);
  const k = randInt(0, n - 1), i = samples[k].i;
  const code = v => v.toString(2).padStart(b, "0");
  return {
    desk: "sampling", gen: "v-code", topic: "Samples as binary",
    visual: { type: "wave", wave, n, bits: b, codes: true, highlight: k },
    prompt: `Sample ${k + 1} is ringed. Which binary code is stored for it?`,
    // Codes are passed as strings: choices() skips numbers below 1, and 000 is a real code here.
    answer: { type: "mcq", mono: true, options: choices(code(i), [i + 1, i - 1, i + 2, i - 2, L - 1 - i, i + 3, i - 3].filter(v => v >= 0 && v < L).map(code)) },
    explain: `The sample is rounded to the nearest dashed line. That line's code is ${code(i)}, so ${code(i)} is stored for this sample (${i} in denary).`,
    answerText: code(i),
  };
}
function genLevels() {
  const b = pick([2, 3, 4, 5, 6, 8, 16]), L = 2 ** b;
  return {
    desk: "sampling", gen: "levels", topic: "Bit depth",
    prompt: `A sound is recorded with a bit depth of ${b} bits. How many different values can each sample take?`,
    answer: { type: "mcq", options: choices(L, [b, 2 * b, L - 1, L * 2, b * b], num) },
    explain: `Each bit doubles the number of values, so ${b} bits give 2${sup(b)} = ${num(L)} different values.`,
    answerText: num(L),
  };
}
function genBitsForLevels() {
  const V = pick([5, 6, 10, 12, 20, 24, 30, 40, 50, 60, 100, 120, 200, 250, 500, 1000]);
  const b = Math.ceil(Math.log2(V));
  return {
    desk: "sampling", gen: "bits-for-levels", topic: "Bit depth",
    prompt: `Each sample must be able to take ${num(V)} different values. What is the smallest bit depth that will do?`,
    answer: { type: "mcq", options: choices(b, [b - 1, b + 1, b + 2, Math.round(V / 2)], v => plural(v, "bit")) },
    explain: `${plural(b - 1, "bit")} give 2${sup(b - 1)} = ${num(2 ** (b - 1))} values, which is not enough. ${plural(b, "bit")} give 2${sup(b)} = ${num(2 ** b)}, which is.`,
    answerText: plural(b, "bit"),
  };
}

// ---------------------------------------------------------------------------
// File-size desk generators
// ---------------------------------------------------------------------------
const toUnit = (bits, unit) => ({ bits, bytes: bits / 8, KB: bits / 8000, MB: bits / 8e6 }[unit]);
// The working for sample rate × bit depth × duration, as far as `unit`.
function sizeWorking(rate, depth, dur, unit) {
  const bits = rate * depth * dur;
  const lines = ["File size = sample rate × bit depth × duration", `= ${num(rate)} × ${depth} × ${num(dur)} = ${num(bits)} bits`];
  if (unit === "bits") return lines;
  lines.push(`${num(bits)} bits ÷ 8 = ${num(bits / 8)} bytes`);
  if (unit === "bytes") return lines;
  lines.push(`${num(bits / 8)} bytes ÷ 1,000 = ${numExact(bits / 8000)} KB`);
  if (unit === "KB") return lines;
  lines.push(`${numExact(bits / 8000)} KB ÷ 1,000 = ${numExact(bits / 8e6)} MB`);
  return lines;
}
const specRows = rows => ({ type: "spec", rows });
const RECORDING = (rate, depth, dur) => [["Sample rate", `${num(rate)} Hz`], ["Bit depth", plural(depth, "bit")], ["Duration", plural(dur, "second")]];

function calcTask(gen, rate, depth, dur, unit, topic) {
  const exact = toUnit(rate * depth * dur, unit);
  const dp = unit === "MB" && decimals(exact) > 2 ? 2 : null;
  const value = dp === null ? exact : Math.round(exact * 100) / 100;
  const working = sizeWorking(rate, depth, dur, unit);
  if (dp !== null) working.push(`= ${num(value)} MB to 2 decimal places`);
  return {
    desk: "files", gen, topic,
    prompt: `What is the size of this sound file in ${UNIT_NAMES[unit]}?${dp !== null ? " Give your answer to 2 decimal places." : ""}`,
    context: `${num(rate)} Hz, ${depth}-bit, ${num(dur)} s`,
    visual: specRows([...RECORDING(rate, depth, dur), ["File size", `? ${unit}`, true]]),
    answer: { type: "number", value: exact, dp, unit, hint: dp !== null ? "Give your answer to 2 decimal places." : "" },
    explain: unit === "bits" ? "Multiply the sample rate by the bit depth and the duration." : `Work out the size in bits first, then convert: ÷ 8 for bytes${unit === "bytes" ? "" : ", then ÷ 1,000 for each step up to " + unit}.`,
    working,
    answerText: `${num(value)} ${unit}`,
  };
}
function genCalcBits() {
  const rate = pick([100, 200, 250, 500, 1000, 2000, 4000, 5000, 8000, 10000]);
  return calcTask("calc-bits", rate, pick([4, 8, 16]), pick([2, 3, 4, 5, 6, 8, 10, 12, 20, 30]), "bits", "File size in bits");
}
function genCalcBytes() {
  let rate, depth, dur;
  do { rate = pick([500, 1000, 2000, 4000, 5000, 8000, 10000]); depth = pick([4, 8, 16]); dur = pick([2, 3, 4, 5, 10, 15, 20]); } while ((rate * depth * dur) % 8);
  return calcTask("calc-bytes", rate, depth, dur, "bytes", "File size in bytes");
}
function genCalcKB() {
  let rate, depth, dur;
  do {
    rate = pick([8000, 11025, 16000, 22050, 32000, 44100, 48000]);
    depth = pick([8, 16, 24]);
    dur = pick([1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 30]);
  } while (decimals(rate * depth * dur / 8000) > 1);
  return calcTask("calc-kb", rate, depth, dur, "KB", "File size in KB");
}
function genCalcMB() {
  const rate = pick([22050, 32000, 44100, 48000]);
  return calcTask("calc-mb", rate, pick([16, 24]), pick([10, 15, 20, 30, 45, 60, 90, 120, 150, 180, 240]), "MB", "File size in MB");
}

// Gives a known file size in the largest unit that keeps it a whole number.
function sizeIn(bits) {
  for (const unit of ["KB", "bytes"]) {
    const v = toUnit(bits, unit);
    if (Number.isInteger(v)) return { unit, value: v };
  }
  return { unit: "bits", value: bits };
}
function toBitsWorking(size) {
  if (size.unit === "KB") return [`${num(size.value)} KB × 1,000 = ${num(size.value * 1000)} bytes`, `${num(size.value * 1000)} bytes × 8 = ${num(size.value * 8000)} bits`];
  if (size.unit === "bytes") return [`${num(size.value)} bytes × 8 = ${num(size.value * 8)} bits`];
  return [];
}
function genReverseDuration() {
  const rate = pick([1000, 2000, 4000, 5000, 8000, 10000, 16000]), depth = pick([8, 16]), dur = pick([2, 4, 5, 8, 10, 15, 20, 25, 30, 40, 60]);
  const bits = rate * depth * dur, size = sizeIn(bits);
  return {
    desk: "files", gen: "rev-duration", topic: "Working backwards",
    prompt: "How long is this recording, in seconds?",
    context: `${num(size.value)} ${size.unit}, ${num(rate)} Hz, ${depth}-bit`,
    visual: specRows([["File size", `${num(size.value)} ${size.unit}`], ["Sample rate", `${num(rate)} Hz`], ["Bit depth", plural(depth, "bit")], ["Duration", "? seconds", true]]),
    answer: { type: "number", value: dur, dp: null, unit: "seconds" },
    explain: "Turn the file size back into bits, then divide by the bits used each second (sample rate × bit depth).",
    working: [...toBitsWorking(size), `Bits each second = ${num(rate)} × ${depth} = ${num(rate * depth)}`, `Duration = ${num(bits)} ÷ ${num(rate * depth)} = ${dur} seconds`],
    answerText: plural(dur, "second"),
  };
}
function genReverseDepth() {
  const rate = pick([1000, 2000, 4000, 5000, 8000, 10000]), depth = pick([4, 8, 12, 16, 24]), dur = pick([2, 4, 5, 10]);
  const bits = rate * depth * dur, size = Number.isInteger(bits / 8) ? { unit: "bytes", value: bits / 8 } : { unit: "bits", value: bits };
  return {
    desk: "files", gen: "rev-depth", topic: "Working backwards",
    prompt: "What bit depth was this sound recorded with?",
    context: `${num(size.value)} ${size.unit}, ${num(rate)} Hz, ${num(dur)} s`,
    visual: specRows([["File size", `${num(size.value)} ${size.unit}`], ["Sample rate", `${num(rate)} Hz`], ["Duration", plural(dur, "second")], ["Bit depth", "? bits", true]]),
    answer: { type: "number", value: depth, dp: null, unit: "bits" },
    explain: "Turn the file size into bits, then divide by the total number of samples (sample rate × duration) to get the bits for each sample.",
    working: [...toBitsWorking(size), `Samples = ${num(rate)} × ${dur} = ${num(rate * dur)}`, `Bit depth = ${num(bits)} ÷ ${num(rate * dur)} = ${depth} bits`],
    answerText: plural(depth, "bit"),
  };
}
function genReverseRate() {
  const rate = pick([1000, 2000, 4000, 5000, 8000, 10000, 16000, 20000]), depth = pick([8, 16]), dur = pick([2, 4, 5, 10]);
  const bits = rate * depth * dur, size = sizeIn(bits);
  return {
    desk: "files", gen: "rev-rate", topic: "Working backwards",
    prompt: "What sample rate was this sound recorded at, in hertz?",
    context: `${num(size.value)} ${size.unit}, ${depth}-bit, ${num(dur)} s`,
    visual: specRows([["File size", `${num(size.value)} ${size.unit}`], ["Bit depth", plural(depth, "bit")], ["Duration", plural(dur, "second")], ["Sample rate", "? Hz", true]]),
    answer: { type: "number", value: rate, dp: null, unit: "Hz" },
    explain: "Turn the file size into bits, then divide by bit depth × duration. What's left is the number of samples each second.",
    working: [...toBitsWorking(size), `Bit depth × duration = ${depth} × ${dur} = ${depth * dur}`, `Sample rate = ${num(bits)} ÷ ${depth * dur} = ${num(rate)} Hz`],
    answerText: `${num(rate)} Hz`,
  };
}
function genFit() {
  let rate, depth, secs, kb;
  do {
    rate = pick([4000, 8000, 10000, 16000, 20000]); depth = pick([8, 16]); secs = pick([10, 20, 25, 30, 40, 50, 60, 90, 120]);
    kb = secs * rate * depth / 8000;
  } while (!Number.isInteger(kb));
  const perSec = rate * depth;
  return {
    desk: "files", gen: "fit", topic: "Working backwards",
    prompt: `A voice recorder has ${num(kb)} KB of free space. How many seconds of sound can it store at these settings?`,
    context: `${num(kb)} KB free, ${num(rate)} Hz, ${depth}-bit`,
    visual: specRows([["Free space", `${num(kb)} KB`], ["Sample rate", `${num(rate)} Hz`], ["Bit depth", plural(depth, "bit")], ["Duration", "? seconds", true]]),
    answer: { type: "number", value: secs, dp: null, unit: "seconds" },
    explain: "Turn the free space into bits, then divide by the bits needed for each second of sound (sample rate × bit depth).",
    working: [...toBitsWorking({ unit: "KB", value: kb }), `Bits each second = ${num(rate)} × ${depth} = ${num(perSec)}`, `${num(kb * 8000)} ÷ ${num(perSec)} = ${secs} seconds`],
    answerText: plural(secs, "second"),
  };
}
const CHANGES = [
  { text: "the sample rate is doubled", f: 2, why: "Doubling the sample rate doubles the number of samples, so the size doubles." },
  { text: "the sample rate is halved", f: 0.5, why: "Half as many samples means half the size." },
  { text: "the recording is three times as long", f: 3, why: "Three times the duration means three times as many samples." },
  { text: "the duration is halved", f: 0.5, why: "Half the duration means half as many samples." },
  { text: "the bit depth goes from 8 bits to 16 bits", f: 2, why: "Each sample now uses twice as many bits." },
  { text: "the bit depth goes from 16 bits to 24 bits", f: 1.5, why: "Each sample now uses 24 ÷ 16 = 1.5 times as many bits." },
  { text: "the bit depth goes from 24 bits to 8 bits", f: 1 / 3, why: "Each sample now uses a third as many bits." },
  { text: "the sample rate is doubled and the bit depth is halved", f: 1, why: "Twice as many samples, each half the size: the two changes cancel out." },
  { text: "the sample rate is halved and the duration is doubled", f: 1, why: "Half as many samples each second, for twice as long: the same number of samples overall." },
  { text: "both the sample rate and the duration are doubled", f: 4, why: "Twice the samples per second for twice as long: 2 × 2 = 4 times the size." },
];
function genScale() {
  const change = pick(CHANGES);
  const base = change.f === 1 / 3 ? pick([3, 6, 9, 12, 24]) : pick([2, 4, 6, 8, 10, 12, 20]);
  const mb = v => `${num(Math.round(v * 100) / 100)} MB`;
  const right = base * change.f;
  return {
    desk: "files", gen: "scale", topic: "Changing the settings",
    prompt: `A sound file is ${base} MB. It is recorded again with the same settings, except that ${change.text}. How big is the new file?`,
    answer: { type: "mcq", options: choices(right, [base, base * 2, base / 2, base * 4, base * 3, base / 4, base * 1.5], mb) },
    explain: `File size = sample rate × bit depth × duration, so it changes in proportion to each one. ${change.why} ${base} MB × ${num(Math.round(change.f * 1000) / 1000) === "0.333" ? "⅓" : num(change.f)} = ${mb(right)}.`,
    answerText: mb(right),
  };
}
function genLargest() {
  for (;;) {
    const recs = Array.from({ length: 4 }, () => ({ rate: pick([8000, 11025, 22050, 44100, 48000]), depth: pick([8, 16, 24]), dur: pick([10, 20, 30, 60, 90]) }));
    recs.forEach(r => { r.bits = r.rate * r.depth * r.dur; });
    if (new Set(recs.map(r => r.bits)).size < 4 || new Set(recs.map(r => `${r.rate}-${r.depth}-${r.dur}`)).size < 4) continue;
    const best = recs.reduce((a, b) => (b.bits > a.bits ? b : a));
    // Make it worth thinking about: the biggest file shouldn't also have the highest sample rate.
    if (best.rate === Math.max(...recs.map(r => r.rate)) && Math.random() < 0.7) continue;
    const label = r => `${num(r.rate)} Hz, ${r.depth}-bit, ${r.dur} seconds`;
    return {
      desk: "files", gen: "largest", topic: "Comparing files",
      prompt: "Which of these recordings makes the largest file?",
      answer: { type: "mcq", options: shuffle(recs.map(r => ({ text: label(r), correct: r === best }))) },
      explain: "Multiply sample rate × bit depth × duration for each one. The highest sample rate alone doesn't decide it.",
      working: recs.slice().sort((a, b) => b.bits - a.bits).map(r => `${num(r.rate)} × ${r.depth} × ${r.dur} = ${num(r.bits)} bits (${numExact(r.bits / 8e6)} MB)`),
      answerText: label(best),
    };
  }
}
function genKBChoice() {
  let rate, depth, dur, kb;
  do {
    rate = pick([1000, 2000, 4000, 8000, 10000, 16000]); depth = pick([8, 16]); dur = pick([2, 4, 5, 10, 20, 30]);
    kb = rate * depth * dur / 8000;
  } while (!Number.isInteger(kb));
  return {
    desk: "files", gen: "kb-choice", topic: "File size in KB",
    prompt: "What is the size of this sound file in kilobytes (KB)?",
    context: `${num(rate)} Hz, ${depth}-bit, ${dur} s`,
    visual: specRows([...RECORDING(rate, depth, dur), ["File size", "? KB", true]]),
    answer: { type: "mcq", options: choices(kb, [kb * 8, kb * 1000, kb / 8, kb * 8000], v => `${num(v)} KB`) },
    explain: "Work out the size in bits, divide by 8 for bytes, then divide by 1,000 for kilobytes.",
    working: sizeWorking(rate, depth, dur, "KB"),
    answerText: `${num(kb)} KB`,
  };
}

// ---------------------------------------------------------------------------
// Character desk generators
// ---------------------------------------------------------------------------
const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const code = c => c.charCodeAt(0);
function genSeqCode() {
  const kind = pick(["upper", "upper", "lower", "digit"]);
  let from, to;
  if (kind === "digit") { from = "0"; to = String(randInt(1, 9)); }
  else {
    const letters = kind === "upper" ? UPPER : UPPER.toLowerCase();
    const a = Math.random() < 0.7 ? 0 : randInt(1, 12);
    from = letters[a];
    to = letters[randInt(a + 2, 25)];
  }
  const gap = code(to) - code(from);
  const what = kind === "digit" ? "digits are" : "letters are";
  return {
    desk: "chars", gen: "seq-code", topic: "Character codes",
    prompt: `In ASCII, ${ch(from)} has the code ${code(from)}. What is the code for ${ch(to)}?`,
    answer: { type: "number", value: code(to), dp: null, unit: "" },
    explain: `ASCII ${what} given codes in order, so count on from ${ch(from)}.`,
    working: [`${ch(to)} is ${gap} after ${ch(from)}`, `${code(from)} + ${gap} = ${code(to)}`],
    answerText: String(code(to)),
  };
}
function genSeqChar() {
  const lower = Math.random() < 0.5;
  const base = lower ? "a" : "A";
  const off = randInt(2, 24);
  const target = String.fromCharCode(code(base) + off);
  const other = lower ? target.toUpperCase() : target.toLowerCase();
  const options = choices(target, [String.fromCharCode(code(target) - 1), String.fromCharCode(code(target) + 1), other], ch);
  return {
    desk: "chars", gen: "seq-char", topic: "Character codes",
    prompt: `In ASCII, ${ch(base)} has the code ${code(base)}. Which character has the code ${code(target)}?`,
    answer: { type: "mcq", mono: true, options },
    explain: `${code(target)} − ${code(base)} = ${off}, so it is the character ${off} places after ${ch(base)}: ${ch(target)}. ${lower ? "Upper-case letters have codes 32 lower, so it can't be " + ch(other) + "." : "Lower-case letters have codes 32 higher, so it can't be " + ch(other) + "."}`,
    answerText: ch(target),
  };
}
function genCaseCode() {
  const L = UPPER[randInt(0, 25)];
  const up = Math.random() < 0.6;
  const from = up ? L : L.toLowerCase(), to = up ? L.toLowerCase() : L;
  return {
    desk: "chars", gen: "case", topic: "Character codes",
    prompt: `In ASCII, ${ch(from)} has the code ${code(from)}. What is the code for ${ch(to)}?`,
    answer: { type: "number", value: code(to), dp: null, unit: "" },
    explain: "Every lower-case letter's code is 32 more than the same letter in upper case ('A' is 65, 'a' is 97).",
    working: [up ? `${code(from)} + 32 = ${code(to)}` : `${code(from)} − 32 = ${code(to)}`],
    answerText: String(code(to)),
  };
}
const WORDS = ["BIT", "BYTE", "CODE", "DATA", "BUG", "RAM", "ROM", "CPU", "HEX", "LOOP", "WAVE", "BEAT", "TUNE", "SONG", "NOTE", "DRUM", "ECHO", "BASS", "MIC", "KEY", "FILE", "DISK", "CHIP", "GATE", "NODE"];
function genDecode() {
  const word = pick(WORDS);
  const bytes = [...word].map(c => bin8(code(c)));
  return {
    desk: "chars", gen: "decode", topic: "Binary messages",
    prompt: "Decode this message. Each byte is the ASCII code for one capital letter.",
    context: bytes.join(" "),
    visual: { type: "bytes", bytes, key: "A" },
    answer: { type: "text", value: word, label: "Message", hint: "Type the letters, for example CAT." },
    explain: "Convert each byte to denary, then count on from 'A' (65).",
    working: [...word].map((c, i) => `${bytes[i]} = ${code(c)} → ${code(c) - 65 === 0 ? "'A'" : `65 + ${code(c) - 65} → ${ch(c)}`}`),
    answerText: word,
  };
}
function genEncode() {
  const lower = Math.random() < 0.35;
  const base = lower ? "a" : "A";
  const off = randInt(1, 20);
  const target = String.fromCharCode(code(base) + off), t = code(target);
  return {
    desk: "chars", gen: "encode", topic: "Binary codes",
    prompt: `In ASCII, ${ch(base)} is ${bin8(code(base))}. Which binary code is ${ch(target)}?`,
    answer: { type: "mcq", mono: true, options: choices(t, [t - 1, t + 1, lower ? t - 32 : t + 32, t + 2], bin8) },
    explain: `${ch(target)} is ${off} after ${ch(base)}, so its code is ${code(base)} + ${off} = ${t}, which is ${bin8(t)} in binary.`,
    answerText: bin8(t),
  };
}
const SETS_FOR_N = [
  { n: 10, text: "just the 10 digits 0 to 9" },
  { n: 26, text: "the 26 capital letters A to Z" },
  { n: 36, text: "the 26 capital letters and the 10 digits (36 characters)" },
  { n: 62, text: "26 capital letters, 26 lower-case letters and 10 digits (62 characters)" },
  { n: 90, text: "90 different characters" },
  { n: 150, text: "150 different characters" },
  { n: 300, text: "300 different characters" },
  { n: 1000, text: "1,000 different characters" },
  { n: 40, text: "40 different characters" },
  { n: 20, text: "20 different characters" },
];
function genBitsForN() {
  const set = pick(SETS_FOR_N), b = Math.ceil(Math.log2(set.n));
  return {
    desk: "chars", gen: "bits-for-n", topic: "Bits per character",
    prompt: `A character set must include ${set.text}. What is the smallest number of bits each character needs?`,
    answer: { type: "number", value: b, dp: null, unit: "bits" },
    explain: `Find the smallest power of 2 that is at least ${num(set.n)}.`,
    working: [`${plural(b - 1, "bit")}: 2${sup(b - 1)} = ${num(2 ** (b - 1))} codes – not enough`, `${plural(b, "bit")}: 2${sup(b)} = ${num(2 ** b)} codes – enough`],
    answerText: plural(b, "bit"),
  };
}
function genCharsForBits() {
  const b = pick([3, 4, 5, 6, 7, 8, 10, 12, 16]);
  const note = b === 7 ? " That's standard ASCII." : b === 8 ? " That's extended ASCII." : b === 16 ? " A 16-bit Unicode character set has this many codes." : "";
  return {
    desk: "chars", gen: "chars-for-bits", topic: "Bits per character",
    prompt: `A character set uses ${b} bits for each character. How many different characters can it represent?`,
    answer: { type: "number", value: 2 ** b, dp: null, unit: "characters" },
    explain: `Each extra bit doubles the number of codes, so ${b} bits give 2${sup(b)} codes.${note}`,
    working: [`2${sup(b)} = ${num(2 ** b)}`],
    answerText: num(2 ** b),
  };
}
const TEXT_SETS = [
  { name: "7-bit ASCII", bits: 7, unit: "bits" },
  { name: "8-bit extended ASCII", bits: 8, unit: "bytes" },
  { name: "16-bit Unicode", bits: 16, unit: "bytes" },
  { name: "32-bit Unicode", bits: 32, unit: "bytes" },
];
function genTextSize() {
  const set = pick(TEXT_SETS), n = pick([40, 60, 120, 250, 500, 800, 1200, 2000]);
  const bits = n * set.bits, value = set.unit === "bits" ? bits : bits / 8;
  return {
    desk: "chars", gen: "text-size", topic: "Text file size",
    prompt: `A message of ${num(n)} characters is stored using ${set.name}, ${set.bits} bits per character. How big is it in ${set.unit}?`,
    answer: { type: "number", value, dp: null, unit: set.unit },
    explain: "Multiply the number of characters by the bits per character" + (set.unit === "bytes" ? ", then divide by 8 for bytes." : "."),
    working: [`${num(n)} × ${set.bits} = ${num(bits)} bits`, ...(set.unit === "bytes" ? [`${num(bits)} ÷ 8 = ${num(value)} bytes`] : [])],
    answerText: `${num(value)} ${set.unit}`,
  };
}

// The generators behind each kind of task, by desk.
const POOLS = {
  sampling: {
    concept: ["@concept", "@concept", "@concept", genLevels, genBitsForLevels],
    settings: [genSettings], budget: [genBudget],
    visual: [genVisualRate, genVisualDepth, genVisualBits, genVisualCode],
  },
  files: {
    concept: ["@concept"],
    easy: [genCalcBits, genCalcBytes], hard: [genCalcKB, genCalcMB, genCalcKB],
    reverse: [genReverseDuration, genReverseDepth, genReverseRate, genFit],
    choice: [genScale, genLargest, genKBChoice],
  },
  chars: {
    concept: ["@concept"],
    seq: [genSeqCode, genSeqChar, genCaseCode], decode: [genDecode], encode: [genEncode],
    bits: [genBitsForN, genCharsForBits, genTextSize],
  },
};

function conceptTask(desk, item) {
  return {
    desk, gen: "concept", id: item.id, topic: item.topic, prompt: item.q,
    answer: { type: "mcq", options: fixedChoices(item.o) },
    explain: escapeHtml(item.e), answerText: item.o[0],
  };
}

// Deals the tasks for one desk visit: no repeats, unseen fixed questions first.
function dealDesk(desk, count, recent) {
  const recipe = RECIPES[desk][count];
  const decks = {};
  const concepts = shuffle(CONCEPTS[desk]).sort((a, b) => recent.indexOf(a.id) - recent.indexOf(b.id));
  const draw = kind => {
    if (!decks[kind]?.length) decks[kind] = shuffle(POOLS[desk][kind]);
    return decks[kind].pop();
  };
  return recipe.map(kind => {
    let task = null;
    for (let tries = 0; !task && tries < 6; tries++) {
      const g = draw(kind);
      if (g === "@concept") task = concepts.length ? conceptTask(desk, concepts.shift()) : null;
      else task = g();
    }
    return task || conceptTask(desk, CONCEPTS[desk][0]);
  });
}

// ---------------------------------------------------------------------------
// Session state
// ---------------------------------------------------------------------------
let s = null;

function newSession(mode) {
  const m = MODES[mode];
  const recent = loadRecent();
  const tasks = m.desks.flatMap(d => dealDesk(d, m.per, recent));
  return {
    mode, desks: m.desks, per: m.per, tasks, idx: 0, answered: false, finished: false, early: false,
    score: 0, streak: 0, bestStreak: 0, log: [], record: false, badgeNow: false,
  };
}

const task = () => s.tasks[s.idx];
const deskOf = i => s.tasks[i].desk;

// ---------------------------------------------------------------------------
// Rendering a task
// ---------------------------------------------------------------------------
function renderTask() {
  const t = task();
  s.answered = false;
  $("task").classList.remove("hidden");
  $("break").classList.add("hidden");
  const desk = DESKS[t.desk];
  $("task-desk").innerHTML = `${sndIcon(desk.icon, 14)}<span>${desk.name}</span>`;
  $("task-topic").textContent = t.topic;
  $("task-prompt").textContent = t.prompt;
  $("task").dataset.kind = t.answer.type;
  $("task").dataset.answered = "false";
  hideFeedback($("feedback"));
  $("next-row").classList.add("hidden");
  renderVisual(t);
  renderAnswer(t);
  updateHud();
  $("task-prompt").focus({ preventScroll: true });
  frameTask();
}

function renderVisual(t) {
  const box = $("task-visual");
  box.className = "snd-task__visual";
  box.innerHTML = "";
  const v = t.visual;
  if (t.answer.type === "studio") return; // the studio draws its own graph
  if (!v) { box.classList.add("hidden"); return; }
  if (v.type === "wave") {
    box.innerHTML = `<div class="snd-graph" id="graph"></div>${LEGEND(false)}`;
    drawWave($("graph"), v);
  } else if (v.type === "spec") {
    box.innerHTML = `<dl class="snd-spec">${v.rows.map(([k, val, unknown]) =>
      `<div class="snd-spec__item${unknown ? " is-unknown" : ""}"><dt>${escapeHtml(k)}</dt><dd>${escapeHtml(val)}</dd></div>`).join("")}</dl>`;
  } else if (v.type === "bytes") {
    box.innerHTML = `<div class="snd-key"><span class="snd-key__label">Key</span><span>${ch(v.key)} = ${code(v.key)} = <code class="snd-mono">${bin8(code(v.key))}</code></span></div>
      <ol class="snd-bytes" aria-label="Message in binary">${v.bytes.map(b => `<li class="snd-byte">${b}</li>`).join("")}</ol>
      <p class="snd-places"><span class="snd-places__label">Place values</span>${[128, 64, 32, 16, 8, 4, 2, 1].map(p => `<span>${p}</span>`).join("")}</p>`;
  }
}

function renderAnswer(t) {
  const box = $("task-answer");
  const a = t.answer;
  if (a.type === "mcq") {
    const short = a.options.every(o => o.text.length <= 22);
    box.innerHTML = `<div class="snd-options${short ? " snd-options--grid" : ""}${a.mono ? " snd-options--mono" : ""}" role="group" aria-labelledby="task-prompt">` +
      a.options.map((o, i) => `<button type="button" class="option snd-option" data-i="${i}" aria-keyshortcuts="${i + 1}"><span class="kbd">${i + 1}</span><span class="snd-option__text">${escapeHtml(o.text)}</span></button>`).join("") +
      `</div><p class="snd-keys kbd-hint"><span class="kbd">1</span>–<span class="kbd">${a.options.length}</span> to answer</p>`;
    box.querySelectorAll(".snd-option").forEach(b => { b.onclick = () => answerChoice(b); });
  } else if (a.type === "number" || a.type === "text") {
    const isNum = a.type === "number";
    box.innerHTML = `<form class="snd-typed" id="typed" novalidate>
      <label class="field__label" for="typed-input">${escapeHtml(a.label || "Your answer")}</label>
      <div class="snd-typed__row">
        <div class="snd-typed__box"><input class="input snd-typed__input${isNum ? "" : " snd-typed__input--text"}" id="typed-input" type="text"
          inputmode="${isNum ? "decimal" : "text"}" autocomplete="off" autocorrect="off" spellcheck="false"${isNum ? "" : ' autocapitalize="characters"'} aria-describedby="typed-hint">${a.unit ? `<span class="snd-typed__unit">${escapeHtml(a.unit)}</span>` : ""}</div>
        <button class="btn btn--primary" type="submit">Check</button>
      </div>
      <p class="field__hint" id="typed-hint">${escapeHtml(a.hint || (isNum ? "Type a number. Commas are fine." : ""))}</p>
    </form>`;
    $("typed").onsubmit = e => { e.preventDefault(); answerTyped(); };
  } else if (a.type === "studio") {
    renderStudio(t);
  }
}

// --- The studio: a live graph with sample rate and bit depth sliders -------------------------
function renderStudio(t) {
  const a = t.answer, budget = a.mode === "budget";
  s.studio = { n: a.start.n, b: a.start.b };
  $("task-visual").innerHTML = `<div class="snd-graph snd-graph--live" id="graph"></div>${LEGEND(true)}`;
  $("task-answer").innerHTML = `
    <div class="snd-studio${budget ? " snd-studio--budget" : ""}">
      <div class="snd-sliders">
        <div class="snd-slider">
          <div class="snd-slider__head"><label class="snd-slider__label" for="rate">Sample rate</label><output class="snd-slider__value" id="rate-out" for="rate"></output></div>
          <input class="snd-range" type="range" id="rate" min="${RATE.min}" max="${RATE.max}" step="1" value="${s.studio.n}">
          <div class="snd-slider__scale" aria-hidden="true"><span>${num(RATE.min * 1000)} Hz</span><span>${num(RATE.max * 1000)} Hz</span></div>
        </div>
        <div class="snd-slider">
          <div class="snd-slider__head"><label class="snd-slider__label" for="depth">Bit depth</label><output class="snd-slider__value" id="depth-out" for="depth"></output></div>
          <input class="snd-range" type="range" id="depth" min="${DEPTH.min}" max="${DEPTH.max}" step="1" value="${s.studio.b}">
          <div class="snd-slider__scale" aria-hidden="true"><span>${DEPTH.min} bit</span><span>${DEPTH.max} bits</span></div>
        </div>
      </div>
      ${budget ? `<dl class="snd-readouts">
        <div class="snd-readout"><dt>Values per sample</dt><dd id="ro-values"></dd></div>
        <div class="snd-readout" id="ro-data-wrap"><dt>Data per second</dt><dd id="ro-data"></dd><span class="snd-readout__target">Budget: ${a.target.budget / 8} KB or less</span></div>
        <div class="snd-readout" id="ro-error-wrap"><dt>Error</dt><dd id="ro-error"></dd><span class="snd-readout__target">Target: below ${a.target.error.toFixed(1)}%</span></div>
      </dl>
      <p class="snd-studio__note">Error is the average gap between the original wave and the copy, as a percentage of the wave's full height.</p>` : ""}
      <div class="snd-studio__foot">
        <button class="btn btn--primary" id="check-studio" type="button">Check recording</button>
        <span class="snd-hint kbd-hint">Arrow keys adjust a slider · <span class="kbd">Enter</span> checks</span>
      </div>
      <p class="sr-only" id="studio-status" aria-live="polite"></p>
    </div>`;
  const onInput = () => {
    s.studio.n = Number($("rate").value);
    s.studio.b = Number($("depth").value);
    updateStudio();
  };
  $("rate").oninput = onInput;
  $("depth").oninput = onInput;
  const announce = () => { if (budget) $("studio-status").textContent = `Error ${errorPct(a.wave, s.studio.n, s.studio.b).toFixed(1)}%, ${num(s.studio.n * s.studio.b / 8)} KB per second.`; };
  $("rate").onchange = announce;
  $("depth").onchange = announce;
  $("check-studio").onclick = answerStudio;
  updateStudio();
}

function updateStudio() {
  const a = task().answer, { n, b } = s.studio, L = 2 ** b;
  $("rate-out").textContent = `${num(n * 1000)} Hz`;
  $("depth-out").textContent = plural(b, "bit");
  $("rate").setAttribute("aria-valuetext", `${num(n * 1000)} hertz`);
  $("depth").setAttribute("aria-valuetext", plural(b, "bit"));
  const fill = (el, v, lo, hi) => el.style.setProperty("--pct", `${(v - lo) / (hi - lo) * 100}%`);
  fill($("rate"), n, RATE.min, RATE.max);
  fill($("depth"), b, DEPTH.min, DEPTH.max);
  drawWave($("graph"), { wave: a.wave, n, bits: b, error: true });
  if (a.mode !== "budget") return;
  const err = errorPct(a.wave, n, b), kb = n * b / 8;
  $("ro-values").textContent = num(L);
  $("ro-data").innerHTML = `${num(kb)} KB <small>${num(n * b * 1000)} bits</small>`;
  $("ro-error").textContent = `${err.toFixed(1)}%`;
  $("ro-data-wrap").dataset.ok = String(n * b <= a.target.budget);
  $("ro-error-wrap").dataset.ok = String(err < a.target.error);
}

// ---------------------------------------------------------------------------
// Answering
// ---------------------------------------------------------------------------
function answerChoice(btn) {
  if (!s || s.answered) return;
  const t = task(), opts = t.answer.options;
  const buttons = [...$("task-answer").querySelectorAll(".snd-option")];
  const ok = opts[Number(btn.dataset.i)].correct;
  buttons.forEach((b, i) => {
    b.disabled = true;
    if (opts[i].correct) b.classList.add("correct");
  });
  if (!ok) btn.classList.add("wrong");
  resolve(ok, { given: opts[Number(btn.dataset.i)].text, anchor: btn });
}

function parseNumber(raw) {
  const t = String(raw).trim().toLowerCase().replace(/[,\s]/g, "").replace(/[a-z]+$/, "");
  return /^-?(\d+\.?\d*|\.\d+)$/.test(t) ? Number(t) : NaN;
}

function answerTyped() {
  if (!s || s.answered) return;
  const t = task(), a = t.answer, input = $("typed-input");
  const raw = input.value.trim();
  let ok, given;
  if (a.type === "number") {
    const x = parseNumber(raw);
    if (!raw || Number.isNaN(x)) {
      $("typed-hint").textContent = raw ? "That isn't a number. Type digits only, like 40 or 2.5." : "Type your answer first.";
      $("typed-hint").classList.add("field__error");
      input.focus();
      return;
    }
    ok = a.dp === null || a.dp === undefined
      ? Math.abs(x - a.value) <= 1e-9 * Math.max(1, Math.abs(a.value))
      : Math.abs(x - a.value) <= 0.5 * 10 ** -a.dp + 1e-9;
    const unit = x === 1 && /s$/.test(a.unit || "") ? a.unit.slice(0, -1) : a.unit;
    given = `${num(x)}${unit ? " " + unit : ""}`;
  } else {
    const guess = raw.toUpperCase().replace(/[^A-Z]/g, "");
    if (!guess) {
      $("typed-hint").textContent = "Type the letters you decoded first.";
      $("typed-hint").classList.add("field__error");
      input.focus();
      return;
    }
    ok = guess === a.value;
    given = guess;
  }
  input.disabled = true;
  input.closest(".snd-typed__box").dataset.state = ok ? "right" : "wrong";
  $("typed").querySelector("button").disabled = true;
  $("typed-hint").classList.remove("field__error");
  $("typed-hint").textContent = "";
  resolve(ok, { given, anchor: input });
}

function answerStudio() {
  if (!s || s.answered) return;
  const t = task(), a = t.answer, { n, b } = s.studio;
  let ok, detail;
  if (a.mode === "settings") {
    const rateOk = n === a.target.n, depthOk = b === a.target.b;
    ok = rateOk && depthOk;
    detail = ok ? `You set ${num(n * 1000)} Hz and ${plural(b, "bit")}.`
      : `You set ${num(n * 1000)} Hz${rateOk ? " (right)" : ""} and ${plural(b, "bit")}${depthOk ? " (right)" : ""}.`;
  } else {
    const err = errorPct(a.wave, n, b), within = n * b <= a.target.budget, close = err < a.target.error;
    ok = within && close;
    const problems = [];
    if (!close) problems.push(`its error was ${err.toFixed(1)}%, not below ${a.target.error.toFixed(1)}%`);
    if (!within) problems.push(`it used ${num(n * b / 8)} KB per second, over the ${a.target.budget / 8} KB budget`);
    detail = ok ? `Your copy has an error of ${err.toFixed(1)}% using ${num(n * b / 8)} KB per second.`
      : `Your copy missed the brief: ${problems.join(", and ")}. The closest copy within budget is ${num(a.best.n * 1000)} Hz at ${plural(a.best.b, "bit")}, with ${a.best.e.toFixed(1)}% error.`;
  }
  $("rate").disabled = true;
  $("depth").disabled = true;
  $("check-studio").disabled = true;
  resolve(ok, { given: `${num(n * 1000)} Hz, ${plural(b, "bit")}`, anchor: $("check-studio"), detail });
}

// Scores the answer, explains it and offers the next step.
function resolve(ok, { given, anchor, detail = "" }) {
  const t = task();
  s.answered = true;
  $("task").dataset.answered = "true";
  let pts = 0;
  if (ok) {
    s.streak++;
    s.bestStreak = Math.max(s.bestStreak, s.streak);
    pts = pointsFor(s.streak);
    s.score += pts;
    Arcade.hit(5, anchor);
    if (s.score >= BADGE.score && Arcade.unlock(BADGE.id)) s.badgeNow = true;
  } else {
    s.streak = 0;
    Arcade.miss($("task"));
  }
  s.log.push({ desk: t.desk, ok, pts, prompt: t.prompt, context: t.context || "", answer: t.answerText, given, explain: t.explain, working: t.working || null, gen: t.gen, id: t.id });

  const bonus = pts - RULES.base;
  const head = ok
    ? `<p class="snd-fb__head"><b>Correct.</b> <span class="badge badge--success">+${pts} points</span>${bonus > 0 ? `<span class="snd-fb__bonus">includes a ${bonus}-point streak bonus</span>` : ""}</p>`
    : `<p class="snd-fb__head"><b>Not quite.</b> The answer is <b class="snd-fb__answer">${escapeHtml(t.answerText)}</b>.</p>`;
  const working = t.working ? `<ol class="snd-working" aria-label="Working">${t.working.map(l => `<li>${escapeHtml(l)}</li>`).join("")}</ol>` : "";
  showFeedback($("feedback"), ok, `${head}${detail ? `<p>${escapeHtml(detail)}</p>` : ""}<p>${t.explain}</p>${working}`);

  const last = s.idx === s.tasks.length - 1;
  const deskEnds = !last && deskOf(s.idx + 1) !== t.desk;
  $("next").innerHTML = last ? `See results ${icon("arrow", 16)}` : deskEnds ? `Finish the ${DESKS[t.desk].short.toLowerCase()} desk ${icon("arrow", 16)}` : `Next task ${icon("arrow", 16)}`;
  $("next-row").classList.remove("hidden");
  updateHud();
  if (last) finishSession(false);
  $("next").focus({ preventScroll: true });
  keepInView($("next-row"));
}

function next() {
  if (!s || !s.answered) return;
  if (s.idx === s.tasks.length - 1) return showResults();
  const from = deskOf(s.idx);
  s.idx++;
  if (deskOf(s.idx) !== from) return showBreak(from);
  renderTask();
}

// Between desks in a full session: how that desk went, and what's next.
function showBreak(doneDesk) {
  const rows = s.log.filter(l => l.desk === doneDesk);
  const right = rows.filter(l => l.ok).length;
  const nextDesk = DESKS[deskOf(s.idx)];
  $("task").classList.add("hidden");
  $("break").classList.remove("hidden");
  $("break").querySelector("[data-icon]").innerHTML = icon("check", 16);
  $("break-title").textContent = `${DESKS[doneDesk].name} complete`;
  $("break-sub").textContent = `${right} of ${rows.length} correct · ${num(s.score)} points so far.`;
  $("break-icon").innerHTML = sndIcon(nextDesk.icon, 22);
  $("break-name").textContent = nextDesk.name;
  $("break-blurb").textContent = nextDesk.blurb;
  $("break-go").innerHTML = `${nextDesk.go} ${icon("arrow", 16)}`;
  s.answered = false;
  s.onBreak = true;
  updateHud();
  $("break-go").focus({ preventScroll: true });
  frameEl($("break"));
}

$("break-go").onclick = () => { if (!s) return; s.onBreak = false; renderTask(); };

// ---------------------------------------------------------------------------
// HUD, desk steps and progress
// ---------------------------------------------------------------------------
function updateHud() {
  if (!s) return;
  const done = s.log.length, total = s.tasks.length;
  $("score").textContent = num(s.score);
  $("tasknum").textContent = `${Math.min(s.idx + 1, total)}/${total}`;
  $("streak").textContent = s.streak;
  const pct = Math.round(done / total * 100);
  $("bar").style.width = pct + "%";
  $("progress").setAttribute("aria-valuenow", String(pct));
  $("progress").setAttribute("aria-valuetext", `${done} of ${total} tasks answered`);
  renderSteps();
}

function renderSteps() {
  const steps = $("steps");
  if (s.desks.length < 2) { steps.classList.add("hidden"); return; }
  steps.classList.remove("hidden");
  const current = deskOf(s.idx);
  steps.innerHTML = s.desks.map(d => {
    const rows = s.log.filter(l => l.desk === d);
    const finished = rows.length === s.per;
    const state = finished ? "done" : d === current ? "current" : "todo";
    return `<li class="snd-step" data-state="${state}"${state === "current" ? ' aria-current="step"' : ""}>
      <span class="snd-step__icon" aria-hidden="true">${finished ? icon("check", 14) : sndIcon(DESKS[d].icon, 14)}</span>
      <span class="snd-step__name">${DESKS[d].short}</span>
      <span class="snd-step__count">${rows.filter(l => l.ok).length}/${s.per}<span class="sr-only"> correct</span></span></li>`;
  }).join("");
}

// ---------------------------------------------------------------------------
// Starting and finishing
// ---------------------------------------------------------------------------
const chosenMode = () => document.querySelector('input[name="mode"]:checked')?.value || "full";

function start(mode = chosenMode()) {
  s = newSession(mode);
  Arcade.combo = 0;
  Arcade._showCombo?.();
  $("setup").classList.add("hidden");
  $("results").classList.add("hidden");
  $("play").classList.remove("hidden");
  renderTask();
}

// Records the session (exactly once) as soon as the last answer is in, or when it's ended early.
function finishSession(early) {
  if (!s || s.finished) return;
  s.finished = true;
  s.early = early;
  if (s.score >= BADGE.score && Arcade.unlock(BADGE.id)) s.badgeNow = true;
  const prev = Profile.get().games[GAME_ID];
  const firstTime = !prev || (!prev.plays && !prev.best);
  const { record } = Arcade.finish(GAME_ID, s.score, { xp: Math.round(s.score / 20) });
  s.record = record;
  const correct = s.log.filter(l => l.ok).length;
  if (!(record && !firstTime)) Sfx.play(correct >= s.log.length * 0.6 ? "win" : "lose");
  $("best").textContent = num(getBest(GAME_ID));
  const used = s.log.map(l => l.id).filter(Boolean);
  saveRecent([...loadRecent().filter(id => !used.includes(id)), ...used]);
}

function quit() {
  if (!s) return;
  if (!s.log.length) { showSetup(); return; }
  finishSession(true);
  showResults();
}

function showSetup() {
  s = null;
  Arcade.combo = 0;
  Arcade._showCombo?.();
  $("play").classList.add("hidden");
  $("results").classList.add("hidden");
  $("setup").classList.remove("hidden");
  document.querySelector('input[name="mode"]:checked')?.focus({ preventScroll: true });
  frameEl($("setup"));
}

function showResults() {
  if (!s) return;
  const right = s.log.filter(l => l.ok).length, total = s.log.length;
  const pct = total ? Math.round(right / total * 100) : 0;
  $("play").classList.add("hidden");
  $("results").classList.remove("hidden");
  $("res-title").textContent = pct === 100 && !s.early ? "Perfect session" : pct >= 80 ? "Excellent work" : pct >= 50 ? "Good session" : "Keep practising";
  $("res-sub").textContent = `You answered ${right} of ${total} correctly and scored ${num(s.score)} points${s.early ? " before ending the session early" : ""}.`;

  const cell = (svg, label, value, meta) => `<div class="stat-strip__item"><div class="stat-strip__label">${icon(svg, 14)}${label}</div><div class="stat-strip__value">${value}</div><div class="stat-strip__meta">${meta}</div></div>`;
  $("res-stats").innerHTML = [
    cell("trophy", "Score", num(s.score), s.record ? "New personal best" : `Best ${num(getBest(GAME_ID))}`),
    cell("target", "Accuracy", `${pct}%`, `${right} of ${total} correct`),
    cell("flame", "Best streak", s.bestStreak, s.bestStreak === 1 ? "answer in a row" : "answers in a row"),
  ].join("");

  // Goals: the badge, and today's daily challenge when it's this game.
  const goals = [];
  const earned = Boolean(Profile.get().badges[BADGE.id]);
  goals.push(goal(earned, "award", "Sound engineer badge",
    s.badgeNow ? "Earned this session for scoring 500 or more." : earned ? "Earned in an earlier session." : `Score ${num(BADGE.score)} in one session. You were ${num(BADGE.score - s.score)} points short.`));
  const daily = dailyChallenge();
  if (daily.game.id === GAME_ID) {
    goals.push(goal(daily.done, "calendar-check", "Daily challenge",
      daily.done ? `${daily.text}: complete.` : `${daily.text}. You were ${num(daily.target - s.score)} points short.`));
  }
  $("res-goals").innerHTML = goals.join("");

  $("res-table").innerHTML = `<thead><tr><th scope="col">Desk</th><th scope="col">Correct</th><th scope="col">Points</th></tr></thead><tbody>` +
    s.desks.map(d => {
      const rows = s.log.filter(l => l.desk === d);
      if (!rows.length) return `<tr><td>${DESKS[d].name}</td><td colspan="2" class="muted">Not reached</td></tr>`;
      const r = rows.filter(l => l.ok).length, ratio = r / rows.length;
      const tone = ratio >= 0.8 ? "success" : ratio >= 0.5 ? "warning" : "danger";
      const glyph = ratio >= 0.8 ? "check" : ratio >= 0.5 ? "circle-half" : "x";
      return `<tr><td>${DESKS[d].name}</td><td><span class="badge badge--${tone}">${icon(glyph, 12)}${r} of ${rows.length}</span></td><td class="tabular">${num(rows.reduce((a, l) => a + l.pts, 0))}</td></tr>`;
    }).join("") + "</tbody>";

  const missed = s.log.filter(l => !l.ok);
  $("review-title").textContent = missed.length ? `To review (${missed.length})` : "To review";
  $("res-review").innerHTML = missed.length
    ? missed.map(l => `<div class="item snd-review"><div class="item__main">
        <div class="snd-review__desk">${DESKS[l.desk].name}</div>
        <div class="item__title">${escapeHtml(l.prompt)}</div>
        ${l.context ? `<div class="snd-review__context">${escapeHtml(l.context)}</div>` : ""}
        <div class="snd-review__answer">${icon("check", 14)}<span>${escapeHtml(l.answer)}</span></div>
        <div class="snd-review__given">You answered: ${escapeHtml(l.given)}</div>
        <div class="snd-review__why">${l.explain}</div>
        ${l.working ? `<ol class="snd-working snd-working--review" aria-label="Working">${l.working.map(w => `<li>${escapeHtml(w)}</li>`).join("")}</ol>` : ""}</div></div>`).join("")
    : `<div class="item snd-review snd-review--clear"><span class="icon-tile icon-tile--sm icon-tile--success">${icon("check", 16)}</span><div class="item__main">
        <div class="item__title">Nothing to review</div><div class="snd-review__why">You answered every task correctly. Play again for a fresh set.</div></div></div>`;
  $("res-title").focus({ preventScroll: true });
  frameEl($("results"));
}

function goal(done, svg, title, text) {
  return `<li class="snd-goal" data-done="${done}"><span class="icon-tile icon-tile--sm${done ? " icon-tile--success" : " icon-tile--quiet"}">${icon(done ? "check" : svg, 16)}</span>
    <div><div class="snd-goal__title">${title}</div><div class="snd-goal__text">${escapeHtml(text)}</div></div></li>`;
}

// ---------------------------------------------------------------------------
// Scrolling: keep the task on screen without jumping more than needed.
// ---------------------------------------------------------------------------
function topOffset() {
  const bar = document.querySelector(".sidebar__bar") || document.querySelector(".sidebar");
  if (!bar) return 16;
  const r = bar.getBoundingClientRect();
  const pos = getComputedStyle(bar).position;
  const pinned = pos === "sticky" || pos === "fixed" || getComputedStyle(bar.closest(".sidebar") || bar).position === "sticky";
  return pinned && r.top <= 1 && r.width >= innerWidth * 0.9 && r.height < innerHeight / 3 ? r.bottom + 12 : 16;
}
const scrollToY = y => window.scrollTo({ top: Math.max(0, y), behavior: reducedMotion() ? "auto" : "smooth" });
// Brings the top of the HUD (or el) into view when it's above the viewport or far down it.
function frameTask() {
  const hud = document.querySelector(".snd-hud").getBoundingClientRect(), off = topOffset();
  if (hud.top < off || hud.top > innerHeight * 0.4) scrollToY(scrollY + hud.top - off);
}
function frameEl(el) {
  const r = el.getBoundingClientRect(), off = topOffset();
  if (r.top < off || r.top > innerHeight * 0.5) scrollToY(scrollY + r.top - off);
}
function keepInView(el) {
  const r = el.getBoundingClientRect();
  if (r.bottom > innerHeight - 12) scrollToY(scrollY + r.bottom - innerHeight + 24);
}

// ---------------------------------------------------------------------------
// Wiring
// ---------------------------------------------------------------------------
document.querySelectorAll("[data-icon]").forEach(el => { el.innerHTML = sndIcon(el.dataset.icon, el.classList.contains("icon-tile") ? 16 : 18); });
document.querySelectorAll("[data-count]").forEach(el => {
  const m = MODES[el.dataset.count];
  el.textContent = `${m.desks.length * m.per} tasks`;
});
$("rule-points").innerHTML = `<b>${RULES.base} points</b> for every correct answer, with a short explanation after each one.`;
$("rule-streak").innerHTML = `<b>Streak bonus:</b> ${RULES.step} more points for each answer in a row, up to ${RULES.maxBonus} extra an answer.`;
$("rule-goal").innerHTML = `Score <b>${num(BADGE.score)}</b> in one session to earn the <b>Sound engineer</b> badge.`;
$("best").textContent = num(getBest(GAME_ID));

$("start").onclick = () => start();
$("next").onclick = next;
$("quit").onclick = quit;
$("again").onclick = () => start(s ? s.mode : chosenMode());
$("change").onclick = showSetup;

const isControl = el => el && (el.closest("button, a, summary, select, textarea") || (el.tagName === "INPUT" && !["radio", "range"].includes(el.type)));

document.addEventListener("keydown", e => {
  if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
  const target = e.target;
  // Setup: Enter starts (from a session card or anywhere that isn't a control).
  if (!$("setup").classList.contains("hidden")) {
    if (e.key === "Enter" && (!isControl(target) || target.type === "radio")) { e.preventDefault(); start(); }
    return;
  }
  if (!s || $("play").classList.contains("hidden")) return;
  if (s.onBreak) {
    if (e.key === "Enter" && !isControl(target)) { e.preventDefault(); $("break-go").click(); }
    return;
  }
  if (s.answered) {
    if (e.key === "Enter" && !isControl(target)) { e.preventDefault(); next(); }
    return;
  }
  const a = task().answer;
  if (a.type === "mcq" && /^[1-9]$/.test(e.key) && !(target.tagName === "INPUT" && target.type === "text")) {
    const b = $("task-answer").querySelectorAll(".snd-option")[Number(e.key) - 1];
    if (b) { e.preventDefault(); b.click(); }
  } else if (a.type === "studio" && e.key === "Enter" && target.type === "range") {
    e.preventDefault();
    answerStudio();
  }
});

// Redraw a graph when its box changes width (a resize or a rotate).
let resizeFrame = 0;
addEventListener("resize", () => {
  cancelAnimationFrame(resizeFrame);
  resizeFrame = requestAnimationFrame(() => {
    const box = $("graph");
    if (!box || !s || $("task").classList.contains("hidden") || box.dataset.width === String(box.clientWidth)) return;
    const t = task();
    if (t.answer.type === "studio") updateStudio();
    else if (t.visual?.type === "wave") drawWave(box, t.visual);
  });
});
})();
