// The J277 specification sections, and which games and starter lessons practise each one.
// A section's own games (a game's `spec` in the catalogue) and its lessons (a lesson's `spec`) come
// from the catalogue, so a new game or lesson appears here by itself. `alsoGames` are the games from
// other sections, and the all-topic games, that practise this section too.
"use strict";

const { GAMES_BY_SPEC } = require("../public/js/catalog.js");
const { LESSON_TEMPLATES } = require("../public/js/lesson-templates.js");
const { specCodes } = require("./topics");

const SECTIONS = [
  { code: "1.1", content: ["Purpose of the CPU and the fetch–execute cycle", "CPU components: ALU, CU, cache, registers (MAR, MDR, PC, ACC); Von Neumann architecture", "Performance: clock speed, cache size, number of cores", "Embedded systems"], alsoGames: ["storage", "quiz", "match", "byteword"] },
  { code: "1.2", content: ["Primary storage: RAM, ROM, virtual memory", "Secondary storage: optical, magnetic, solid state", "Units: bit, nibble, byte, KB, MB, GB, TB, PB", "Binary ↔ denary ↔ hex, binary addition, overflow, binary shifts", "Characters: ASCII, Unicode, character sets", "Images: pixels, colour depth, resolution, metadata, file size", "Sound: sample rate, duration, bit depth, file size", "Compression: lossy and lossless"], alsoGames: ["quiz", "match", "tracer", "byteword"] },
  { code: "1.3", content: ["LAN and WAN; factors affecting performance", "Client–server and peer-to-peer", "Hardware: WAP, routers, switches, NIC, transmission media", "The internet: DNS, hosting, the cloud", "Star and mesh topologies", "Ethernet, Wi-Fi, Bluetooth, encryption, IP and MAC addressing", "Protocols: TCP/IP, HTTP, HTTPS, FTP, POP, IMAP, SMTP; layers"], alsoGames: ["quiz", "match", "byteword"] },
  { code: "1.4", content: ["Threats: malware, social engineering (phishing), brute-force, denial of service, data interception and theft, SQL injection", "Prevention: penetration testing, anti-malware, firewalls, user access levels, passwords, encryption, physical security"], alsoGames: ["quiz", "match", "byteword"] },
  { code: "1.5", content: ["Operating systems: user interface, memory management and multitasking, peripheral management and drivers, user management, file management", "Utility software: encryption, defragmentation, data compression"], alsoGames: ["quiz", "match"] },
  { code: "1.6", content: ["Ethical, legal, cultural, environmental and privacy issues", "Data Protection Act 2018, Computer Misuse Act 1990, Copyright Designs and Patents Act 1988", "Open source and proprietary software"], alsoGames: ["quiz", "match"] },
  { code: "2.1", content: ["Abstraction, decomposition, algorithmic thinking", "Structure diagrams, pseudocode, flowcharts, trace tables", "Searching: binary and linear search", "Sorting: bubble, merge and insertion sort"], alsoGames: ["tracer", "quiz", "match", "byteword"] },
  { code: "2.2", content: ["Variables, constants, operators, inputs, outputs, assignment", "Sequence, selection, count- and condition-controlled iteration", "Arithmetic (including MOD, DIV and ^), comparison and Boolean operators", "Data types and casting", "String manipulation, file handling, records, SQL, 1D and 2D arrays", "Sub programs: functions, procedures, local and global variables, random numbers"], alsoGames: ["quiz", "match", "byteword"] },
  { code: "2.3", content: ["Defensive design: anticipating misuse, authentication, input validation", "Maintainability: sub programs, naming, indentation, comments", "Iterative and final testing; syntax and logic errors; normal, boundary, invalid and erroneous test data"], alsoGames: ["tracer", "quiz", "match", "byteword"] },
  { code: "2.4", content: ["AND, OR and NOT gates", "Truth tables", "Logic diagrams with up to three inputs"], alsoGames: ["quiz", "match", "byteword"] },
  { code: "2.5", content: ["High-level and low-level languages", "Translators: compiler, interpreter, assembler", "IDE features: editors, error diagnostics, run-time environment, translators"], alsoGames: ["quiz", "match"] },
];

const playable = GAMES_BY_SPEC.filter(g => g.ready !== false);
module.exports = SECTIONS.map(({ alsoGames, ...section }) => ({
  ...section,
  games: [
    ...playable.filter(g => g.spec === section.code).map(g => g.id),
    ...alsoGames.filter(id => playable.some(g => g.id === id && g.spec !== section.code)),
  ],
  lessons: LESSON_TEMPLATES.filter(l => specCodes(l.spec).includes(section.code)).map(l => l.slug),
}));
