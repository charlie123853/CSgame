// Bit, the assistant: the chat panel on every page answers questions about GCSE Computer Science and
// about CSGame.
//
// With ANTHROPIC_API_KEY set, signed-in students and teachers get answers from Claude, streamed as
// they're written. Visitors who aren't signed in, and everyone when there's no key (or once the day's
// limit is used up), get Bit's built-in answers, worked out here from the site's own content: the
// glossary, the specification map, the games and lessons, and the pages.
//
// Nothing anyone asks is stored. The browser keeps the conversation and sends it with each question.
"use strict";

const { GAMES, SPEC_SECTIONS, BIT_LINES } = require("../public/js/catalog.js");
const { GLOSSARY } = require("../public/js/glossary.js");
const { LESSON_TEMPLATES } = require("../public/js/lesson-templates.js");

const MODEL = () => (process.env.BIT_MODEL || "").trim() || "claude-opus-5-5";
const DAILY_LIMIT = () => Math.max(0, Math.round(Number(process.env.BIT_DAILY_LIMIT ?? 300)) || 0);
const MAX_QUESTION = 500;     // characters in one question
const MAX_ANSWER = 4000;      // characters of an earlier answer sent back as history
const MAX_HISTORY = 12;       // messages of history sent to Claude
const MAX_TOKENS = 4000;      // thinking plus a short answer; answers are asked to stay brief
const off = name => /^(off|false|no|0)$/i.test((process.env[name] || "").trim());
const ukDate = () => new Date().toLocaleDateString("en-CA", { timeZone: "Europe/London" });

// --- The Anthropic SDK, loaded only when it's needed --------------------------------------------
// A server that hasn't run `npm install` since Bit arrived still starts; Bit just uses its built-in answers.
let sdk;
function anthropic() {
  if (sdk === undefined) {
    try {
      const mod = require("@anthropic-ai/sdk");
      const Anthropic = mod.default || mod.Anthropic || mod;
      sdk = { Anthropic, client: new Anthropic({ maxRetries: 1, timeout: 60_000 }) };
    } catch (err) {
      if (err.code !== "MODULE_NOT_FOUND") throw err;
      sdk = null;
    }
  }
  return sdk;
}
const hasKey = () => Boolean((process.env.ANTHROPIC_API_KEY || "").trim()) && !off("BIT_AI");
const aiReady = () => hasKey() && Boolean(anthropic());

// --- Today's numbers, for the limit and the status page (kept in memory, from midnight UK time) ---
let today = { date: ukDate(), answers: 0, input: 0, cached: 0, output: 0, builtIn: 0, errors: 0 };
function day() {
  if (today.date !== ukDate()) today = { date: ukDate(), answers: 0, input: 0, cached: 0, output: 0, builtIn: 0, errors: 0 };
  return today;
}
const stats = () => ({ ...day(), limit: DAILY_LIMIT(), model: MODEL(), ai: aiReady(), keySet: hasKey(), sdkInstalled: Boolean(anthropic()) });

// Who gets answers from Claude: anyone signed in, while there's a key and today's limit isn't used up.
function mode(user) {
  if (!aiReady()) return { ai: false, why: hasKey() ? "sdk" : "off" };
  if (!user) return { ai: false, why: "guest" };
  if (day().answers >= DAILY_LIMIT()) return { ai: false, why: "limit" };
  return { ai: true };
}

// --- Where the person is on the site, worked out from the path (never from what the browser says it is) ---
function pageContext(path) {
  const p = String(path || "/").split(/[?#]/)[0];
  const game = GAMES.find(g => g.href === p);
  if (game) return `the ${game.name} game (spec ${game.spec === "All" ? "all topics" : `${game.spec} ${SPEC_SECTIONS[game.spec]}`}): ${game.blurb}`;
  const lesson = /^\/learn\/([\w-]+)$/.exec(p) && LESSON_TEMPLATES.find(l => l.slug === p.slice(7));
  if (lesson) return `the Python lesson "${lesson.title}" (spec ${lesson.spec})`;
  const pages = {
    "/": "the home page", "/exam": "Exam practice (exam-style questions with mark schemes)", "/papers": "the full practice papers page",
    "/learn": "the list of Python lessons", "/playground": "the Python playground", "/homework": "their homework list",
    "/leaderboard": "the leaderboard", "/profile": "their profile and badges", "/spec": "the specification map",
    "/teacher": "the teacher dashboard", "/teacher/papers": "the exam paper builder",
  };
  return pages[p] || (p.startsWith("/teacher/") ? "a page of the teacher dashboard" : null);
}

// --- Checking what the browser sends ----------------------------------------------------------------
// messages: [{ role: "user" | "assistant", content: "..." }], oldest first, ending with the new question.
function cleanMessages(input) {
  if (!Array.isArray(input) || !input.length) throw Object.assign(new Error("Ask Bit a question."), { status: 400 });
  const msgs = input.slice(-MAX_HISTORY).map(m => ({
    role: m?.role === "assistant" ? "assistant" : "user",
    content: String(m?.content ?? "").trim().slice(0, m?.role === "assistant" ? MAX_ANSWER : MAX_QUESTION),
  })).filter(m => m.content);
  // Claude needs turns that alternate, starting and ending with the person.
  const out = [];
  for (const m of msgs) {
    if (out.length && out[out.length - 1].role === m.role) out[out.length - 1].content += "\n\n" + m.content;
    else out.push(m);
  }
  while (out.length && out[0].role !== "user") out.shift();
  if (!out.length || out[out.length - 1].role !== "user") throw Object.assign(new Error("Ask Bit a question."), { status: 400 });
  return out;
}

// --- Bit's built-in answers -------------------------------------------------------------------------
const TERMS = Object.entries(GLOSSARY).flatMap(([spec, list]) => list.map(([term, meaning]) => ({ term, meaning, spec })));
const norm = s => String(s).toLowerCase().replace(/[^a-z0-9.+ ]+/g, " ").replace(/\s+/g, " ").trim();
const gamesFor = spec => GAMES.filter(g => g.ready !== false && g.spec === spec);
const lessonsFor = spec => LESSON_TEMPLATES.filter(l => String(l.spec).split(/[\/–-]/).map(s => s.trim()).includes(spec));
const link = (label, href) => ({ label, href });
const sectionLinks = spec => [
  ...gamesFor(spec).slice(0, 2).map(g => link(`Play ${g.name}`, g.href)),
  ...lessonsFor(spec).slice(0, 1).map(l => link(`Lesson: ${l.title}`, `/learn/${l.slug}`)),
  link(`Exam questions on ${spec}`, "/exam"),
];

const SITE = [
  [/\bhomework\b/, "Your homework is on the **Homework** page. It ticks itself off as you do it, and shows anything your teacher has sent.", [link("Homework", "/homework")]],
  [/\b(past|practice|mock) ?papers?\b|\bfull paper\b/, "There are full-length practice papers, laid out like the real OCR exams: 80 marks in 1 hour 30 minutes. You can sit one online against the clock, or print it with its mark scheme. OCR's own past papers are on OCR's website, and the page links to them.", [link("Practice papers", "/papers")]],
  [/\bexam (practice|questions?)\b|\bmark scheme\b/, "**Exam practice** has exam-style questions for every section of the specification, with mark schemes. Practise by topic, or sit a timed mini mock.", [link("Exam practice", "/exam")]],
  [/\bleaderboard\b|\brank(ing)?\b/, "The **leaderboard** ranks your class by XP, or by best score in any game.", [link("Leaderboard", "/leaderboard")]],
  [/\b(xp|level|badges?|streak|stars?)\b/, "You earn **XP** from every game, lesson and exam mark, and level up as it grows. Badges are for milestones, and each game gives up to three stars for a good score. Your profile shows them all.", [link("Profile & badges", "/profile")]],
  [/\bplayground\b|\b(run|write) (my own )?(python|code)\b/, "The **Python playground** runs real Python in your browser. Nothing to install.", [link("Python playground", "/playground")]],
  [/\b(python|lessons?|coding|programming)\b/, "There are 21 **Python lessons**, from `print()` to a full quiz project. Every task is checked automatically.", [link("Python lessons", "/learn"), link("Python playground", "/playground")]],
  [/\b(spec|specification|syllabus|topics?)\b/, "The **spec map** shows every section of OCR J277, with the games and lessons for each one.", [link("Spec map", "/spec")]],
  [/\b(join|class code|teacher code)\b/, "To join your teacher's class, enter the class code on your profile page.", [link("Profile", "/profile")]],
  [/\b(password|log ?in|sign ?up|account)\b/, "You can play without an account. An account saves your XP, badges and lessons, and lets you join your class. Forgotten your password? Reset it from the log-in page.", [link("Log in", "/login"), link("Sign up", "/signup")]],
  [/\b(games?|play)\b/, `There are ${GAMES.filter(g => g.ready !== false).length} games, each for a section of the J277 specification. Today's challenge is on the home page.`, [link("All games", "/#games")]],
];

function builtInAnswer(question, { path, why } = {}) {
  const q = norm(question);
  const add = [];
  if (why === "guest") add.push("*Log in or sign up and I can answer any Computer Science question in full.*");
  if (/^(hi|hello|hey|hiya|yo|good (morning|afternoon|evening))\b/.test(q) && q.split(" ").length <= 4) {
    return { text: "Hi! I'm **Bit**. Ask me what a key term means, which game helps with a topic, or where to find something on CSGame.", links: [link("Spec map", "/spec")] };
  }
  if (/\b(joke|fun fact|make me laugh)\b/.test(q)) {
    return { text: BIT_LINES[Math.floor(Math.random() * BIT_LINES.length)].replace(/<\/?b>/g, "**"), links: [] };
  }
  // A key term from the glossary: the longest one named in the question wins, then any that start with a word of it.
  const what = q.replace(/^(what (is|are|does)( an?| the)?|define|definition of|meaning of|explain|describe|tell me about)\s+/, "").replace(/\s*(mean|means|stand for)?\s*\??$/, "").trim();
  const named = TERMS.filter(t => new RegExp(`(^|[^a-z0-9])${norm(t.term).replace(/[.+]/g, "\\$&")}s?($|[^a-z0-9])`).test(q)).sort((a, b) => b.term.length - a.term.length);
  const close = named.length ? named : TERMS.filter(t => what.length >= 3 && norm(t.term).startsWith(what));
  if (close.length) {
    const shown = close.slice(0, 3);
    const spec = shown[0].spec;
    return {
      text: [...shown.map(t => `**${t.term}**: ${t.meaning}. *(Spec ${t.spec} ${SPEC_SECTIONS[t.spec]})*`), ...add].join("\n\n"),
      links: sectionLinks(spec),
    };
  }
  // A section of the specification, by number or name.
  const code = (q.match(/\b([12]\.[1-6])\b/) || [])[1] || Object.keys(SPEC_SECTIONS).find(c => q.includes(norm(SPEC_SECTIONS[c])));
  if (code && SPEC_SECTIONS[code]) {
    const games = gamesFor(code), lessons = lessonsFor(code), terms = (GLOSSARY[code] || []).map(([t]) => t);
    return {
      text: [`**${code} ${SPEC_SECTIONS[code]}**${terms.length ? ` covers terms like ${terms.slice(0, 5).join(", ")}.` : "."}`,
        games.length ? `Games for it: ${games.map(g => g.name).join(", ")}.` : "",
        lessons.length ? `Python lessons: ${lessons.slice(0, 3).map(l => l.title).join(", ")}.` : "", ...add].filter(Boolean).join("\n\n"),
      links: sectionLinks(code),
    };
  }
  for (const [re, text, links] of SITE) if (re.test(q)) return { text: [text, ...add].join("\n\n"), links };
  return {
    text: ["I don't have an answer for that one yet. Try asking what a key term means (like \"What is RAM?\"), or name a topic such as \"network security\".", ...add].join("\n\n"),
    links: [link("Spec map", "/spec"), link("Exam practice", "/exam")],
  };
}

// --- Answers from Claude ----------------------------------------------------------------------------
// The system prompt never changes between requests, so it's cached: the site map and glossary are the bulk.
const SYSTEM = [
  `You are Bit, the friendly assistant on CSGame, a free revision website for OCR GCSE (9-1) Computer Science (J277). Bit is CSGame's mascot: a small purple computer with a face on its screen. You talk with UK students aged about 14 to 16, and sometimes their teachers.

How to answer:
- Write in British English, warmly and plainly, like a good teacher. Keep answers short: usually under 120 words, unless someone asks for more detail or a longer explanation genuinely helps.
- Use simple Markdown only: **bold**, short bullet or numbered lists, \`inline code\` and \`\`\` code blocks. No tables, no headings, no images.
- Follow OCR J277: its terms, its definitions and its exam conventions. For example, a kilobyte is 1,000 bytes (OCR also accepts 1,024), and pseudocode is OCR Exam Reference Language, though Python is fine. When you're not sure what OCR expects, say so rather than guess.
- Help people learn, not just finish. If a question looks like homework or an exam question, explain the idea or give a hint and invite them to try first; if they've had a go, or ask again for the answer, give a clear model answer and show how marks would be earned. Point out the command word (state, describe, explain, compare, evaluate) and what it asks for.
- When it helps, point to a CSGame page with a Markdown link using the path from the site map below, such as [Binary Invaders](/invaders). Only use paths from the site map. Never invent other links.
- Stick to computer science, revision and study skills, and using CSGame. If asked about something else, say kindly that you're here for Computer Science and offer to help with that.
- Never ask for personal details (full name, school, address, phone number, social media) and tell people not to share them.
- If someone says they are being hurt, are in danger or are thinking about harming themselves, respond with kindness, encourage them to talk to a trusted adult such as a teacher or parent, and mention that Childline is free and confidential on 0800 1111 or childline.org.uk.
- You're an AI and can make mistakes. If someone asks, say so, and suggest checking important things with their teacher.`,
  "",
  "Site map (paths you may link to):",
  "- / home page, with today's challenge; /exam exam-style questions by topic, with mark schemes and mini mocks; /papers full-length practice papers (80 marks, 1 hour 30 minutes) to sit online or print",
  "- /learn the Python lessons; /playground a Python playground; /spec the specification map; /leaderboard class leaderboards; /profile XP, levels and badges; /homework homework set by teachers; /teacher the teacher dashboard",
  "Games (each for a section of J277):",
  ...GAMES.filter(g => g.ready !== false).map(g => `- [${g.name}](${g.href}), spec ${g.spec}: ${g.blurb}`),
  "Python lessons:",
  ...LESSON_TEMPLATES.map(l => `- [${l.title}](/learn/${l.slug}), spec ${l.spec}`),
  "",
  "Key terms from CSGame's glossary (use these definitions where they fit):",
  ...Object.entries(GLOSSARY).map(([spec, list]) => `${spec} ${SPEC_SECTIONS[spec]}: ${list.map(([t, m]) => `${t} = ${m}`).join("; ")}`),
].join("\n");

const FALLBACK_MODELS = /^claude-(opus-5|fable-5|sonnet-5-5)/;

// Streams Claude's answer through send({ t: "text", v }). Returns { stop } once it's finished.
async function askClaude({ messages, user, path }, send, signal) {
  const { Anthropic, client } = anthropic();
  const here = pageContext(path);
  const who = user.role === "teacher" ? "a teacher" : "a student";
  // Where they are goes with the newest question, so the cached system prompt stays the same for everyone.
  const last = messages[messages.length - 1];
  const turns = [...messages.slice(0, -1), {
    role: "user",
    content: [
      { type: "text", text: `(From CSGame: this is ${who}${here ? `, on ${here}` : ""}.)` },
      { type: "text", text: last.content },
    ],
  }];
  const params = {
    model: MODEL(),
    max_tokens: MAX_TOKENS,
    output_config: { effort: "low" }, // a chat answer: quick, and thinking only as much as it needs
    system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
    messages: turns,
  };
  // If a safety check declines the question, Anthropic retries it on its recommended model instead.
  if (FALLBACK_MODELS.test(params.model)) Object.assign(params, { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" });
  const stream = client.beta.messages.stream(params, { signal });
  for await (const event of stream) {
    if (event.type === "content_block_delta" && event.delta.type === "text_delta") send({ t: "text", v: event.delta.text });
  }
  const final = await stream.finalMessage();
  const d = day();
  d.answers++;
  d.input += (final.usage.input_tokens || 0) + (final.usage.cache_creation_input_tokens || 0);
  d.cached += final.usage.cache_read_input_tokens || 0;
  d.output += final.usage.output_tokens || 0;
  return { stop: final.stop_reason, Anthropic };
}

// Answers one question, streaming events through send(): { t: "mode", ai }, { t: "text", v },
// { t: "links", v: [{ label, href }] }, { t: "refusal" }, then { t: "done" }.
async function answer({ messages: input, user, path }, send, { signal } = {}) {
  const messages = cleanMessages(input);
  const question = messages[messages.length - 1].content;
  const m = mode(user);
  if (m.ai) {
    send({ t: "mode", ai: true });
    let sent = false;
    try {
      const { stop } = await askClaude({ messages, user, path }, ev => { sent = true; send(ev); }, signal);
      if (stop === "refusal") send({ t: "refusal" });
      else if (stop === "max_tokens") send({ t: "text", v: "…" });
      send({ t: "done" });
      return;
    } catch (err) {
      if (signal?.aborted) return;
      day().errors++;
      logOnce(err);
      // Part of an answer has been shown: say it stopped. Nothing yet: give the built-in answer instead.
      if (sent) { send({ t: "text", v: "\n\n*Sorry, I lost my train of thought. Try asking again.*" }); send({ t: "done" }); return; }
    }
  }
  day().builtIn++;
  const local = builtInAnswer(question, { path, why: m.why });
  send({ t: "mode", ai: false, why: m.why || "error" });
  send({ t: "text", v: local.text });
  if (local.links.length) send({ t: "links", v: local.links });
  send({ t: "done" });
}

// Each kind of failure is logged once, not on every question (a wrong key would fill the log).
const logged = new Set();
function logOnce(err) {
  const s = sdk?.Anthropic;
  const kind = s && err instanceof s.AuthenticationError ? "auth" : s && err instanceof s.RateLimitError ? "rate" : s && err instanceof s.APIError ? `api-${err.status}` : "other";
  if (logged.has(kind)) return;
  logged.add(kind);
  const advice = kind === "auth" ? " Check ANTHROPIC_API_KEY in .env." : kind === "rate" ? " Anthropic's rate limit was reached; Bit uses its built-in answers until it clears." : "";
  console.error(`Bit: Claude couldn't answer (${err.message}).${advice} Bit gives its built-in answers instead.`);
}

// What the server prints at start-up.
function describe() {
  if (off("BIT_AI")) return "Bit: built-in answers only (BIT_AI=off).";
  if (!hasKey()) return "Bit: built-in answers only. Set ANTHROPIC_API_KEY to have Claude answer signed-in students and teachers.";
  if (!anthropic()) return "Bit: ANTHROPIC_API_KEY is set, but the Anthropic SDK isn't installed. Run `npm install`, then restart. Until then Bit gives its built-in answers.";
  return `Bit: Claude (${MODEL()}) answers signed-in students and teachers, up to ${DAILY_LIMIT()} answers a day (BIT_DAILY_LIMIT).`;
}

module.exports = { answer, builtInAnswer, cleanMessages, pageContext, mode, stats, describe, SYSTEM, _reset: () => { today.date = ""; sdk = undefined; logged.clear(); } };
