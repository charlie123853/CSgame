// Tests of Bit, the assistant: its built-in answers, what reaches Claude (through a stand-in for
// Anthropic's API), who gets which, and what streams back to the browser.
"use strict";

const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { skip, useTestDatabase } = require("./helpers/database");
const { fakeAnthropic } = require("./helpers/fake-anthropic");
const bit = require("../lib/bit");

test("built-in answers: key terms, spec sections, finding your way round, and a joke", () => {
  const ram = bit.builtInAnswer("What is RAM?");
  assert.match(ram.text, /^\*\*RAM\*\*: Volatile primary memory/);
  assert.match(ram.text, /Spec 1\.2 Memory and storage/);
  assert.ok(ram.links.some(l => l.href === "/exam"));
  assert.match(bit.builtInAnswer("what does MAR stand for").text, /\*\*MAR\*\*: Register holding the address/);
  assert.match(bit.builtInAnswer("tell me about network security").text, /\*\*1\.4 Network security\*\*/);
  assert.deepEqual(bit.builtInAnswer("where is my homework?").links, [{ label: "Homework", href: "/homework" }]);
  assert.ok(bit.builtInAnswer("are there any past papers").links.some(l => l.href === "/papers"));
  assert.ok(bit.builtInAnswer("tell me a joke").text.length > 20);
  assert.match(bit.builtInAnswer("what is the meaning of life").text, /I don't have an answer for that one yet/);
  assert.match(bit.builtInAnswer("What is RAM?", { why: "guest" }).text, /Log in or sign up/);
});

test("the conversation from the browser is checked: alternating turns, ending with a question, and capped", () => {
  assert.throws(() => bit.cleanMessages([]), /Ask Bit a question/);
  assert.throws(() => bit.cleanMessages([{ role: "assistant", content: "hi" }]), /Ask Bit a question/);
  const msgs = bit.cleanMessages([
    { role: "assistant", content: "I go first?" }, { role: "user", content: "a" }, { role: "user", content: "b" },
    { role: "assistant", content: "c" }, { role: "system", content: "x".repeat(900) },
  ]);
  assert.deepEqual(msgs.map(m => m.role), ["user", "assistant", "user"], "an answer can't come first; only user and assistant turns");
  assert.equal(msgs[0].content, "a\n\nb", "two questions in a row become one turn");
  assert.equal(msgs[2].content.length, 500, "a question is capped at 500 characters");
  assert.equal(bit.cleanMessages(Array.from({ length: 41 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", content: `m${i}` }))).length, 11, "only recent history is sent");
});

test("where someone is comes from the path, never from what the browser claims", () => {
  assert.match(bit.pageContext("/invaders"), /^the Binary Invaders game \(spec 1\.2 Memory and storage\)/);
  assert.equal(bit.pageContext("/learn/loops"), 'the Python lesson "Loops: iteration" (spec 2.2)');
  assert.equal(bit.pageContext("/exam?paper=j277-01-a"), "Exam practice (exam-style questions with mark schemes)");
  assert.equal(bit.pageContext("/nowhere"), null);
});

test("the system prompt is the same on every request (so it's cached) and keeps Bit on topic and safe", () => {
  assert.equal(bit.SYSTEM, require("../lib/bit").SYSTEM);
  assert.doesNotMatch(bit.SYSTEM, /\d{4}-\d{2}-\d{2}T|Date\.now/, "nothing that changes from request to request");
  for (const rule of [/OCR GCSE \(9-1\) Computer Science \(J277\)/, /British English/, /Never ask for personal details/, /Childline/, /Only use paths from the site map/, /\[Binary Invaders\]\(\/invaders\)/, /RAM = Volatile primary memory/]) {
    assert.match(bit.SYSTEM, rule);
  }
});

if (skip) {
  test("Bit API tests", { skip }, () => {});
  return;
}

delete process.env.TEACHER_SIGNUP_CODE;
delete process.env.ANTHROPIC_API_KEY;
const { server } = require("../server.js");
const db = require("../lib/db");
const { signUp } = require("./helpers/email");

let base, dropDatabase;
const fake = fakeAnthropic();
before(async () => {
  dropDatabase = await useTestDatabase();
  await db.connect();
  await new Promise(resolve => server.listen(0, resolve));
  base = `http://127.0.0.1:${server.address().port}`;
  process.env.ANTHROPIC_BASE_URL = await fake.start();
});
after(async () => {
  server.close();
  await fake.stop();
  await db.close();
  await dropDatabase();
  delete process.env.ANTHROPIC_BASE_URL;
  delete process.env.ANTHROPIC_API_KEY;
});

function client() {
  let cookie = "";
  const call = async (method, url, body) => {
    const res = await fetch(base + url, { method, headers: { ...(body ? { "Content-Type": "application/json" } : {}), ...(cookie ? { Cookie: cookie } : {}) }, body: body ? JSON.stringify(body) : undefined });
    const set = res.headers.get("set-cookie");
    if (set) cookie = set.split(";")[0];
    return res;
  };
  // Asks Bit and collects the streamed events.
  call.ask = async (question, path = "/", history = []) => {
    const res = await call("POST", "/api/bit", { messages: [...history, { role: "user", content: question }], path });
    if (!res.ok) return { status: res.status, error: (await res.json()).error };
    const events = (await res.text()).trim().split("\n").map(l => JSON.parse(l));
    return { status: res.status, type: res.headers.get("content-type"), events, text: events.filter(e => e.t === "text").map(e => e.v).join("") };
  };
  return call;
}
const guest = client(), student = client();
const useClaude = () => { process.env.ANTHROPIC_API_KEY = "sk-ant-test"; bit._reset(); };

test("set up a student", async () => {
  assert.equal((await signUp(student, { name: "Ada", username: "ada", password: "password123" })).status, 200);
});

test("without a key, everyone gets built-in answers, streamed as lines of JSON", async () => {
  bit._reset();
  const r = await student.ask("What is cache?");
  assert.equal(r.status, 200);
  assert.match(r.type, /application\/x-ndjson/);
  assert.deepEqual(r.events[0], { t: "mode", ai: false, why: "off" });
  assert.match(r.text, /\*\*Cache\*\*: Small, fast memory/);
  assert.ok(r.events.some(e => e.t === "links"));
  assert.deepEqual(r.events.at(-1), { t: "done" });
  assert.equal(fake.requests.length, 0, "nothing was sent to Anthropic");
  assert.match(await (await guest("GET", "/")).text(), /data-bit="basic"/);
  assert.equal((await student.ask("   ")).status, 400, "an empty question is a 400, before anything streams");
});

test("with a key, a signed-in student's question goes to Claude and the answer streams back", async () => {
  useClaude();
  fake.setReply(() => ({ text: ["A **cache** is ", "small, fast memory ", "in the CPU."] }));
  const r = await student.ask("What's a cache for?", "/invaders", [{ role: "user", content: "hi" }, { role: "assistant", content: "Hello!" }]);
  assert.deepEqual(r.events[0], { t: "mode", ai: true });
  assert.equal(r.text, "A **cache** is small, fast memory in the CPU.");
  assert.deepEqual(r.events.filter(e => e.t === "text").length, 3, "streamed in pieces, as written");
  const sent = fake.requests.at(-1);
  assert.ok(sent.headers["x-api-key"] === "sk-ant-test" || sent.headers.authorization === "Bearer sk-ant-test", "the key from ANTHROPIC_API_KEY");
  assert.equal(sent.body.model, "claude-opus-5-5");
  assert.equal(sent.body.stream, true);
  assert.deepEqual(sent.body.output_config, { effort: "low" });
  assert.equal(sent.body.fallbacks, "default");
  assert.match(sent.headers["anthropic-beta"], /server-side-fallback-2026-07-01/);
  assert.deepEqual(sent.body.system[0].cache_control, { type: "ephemeral" });
  assert.equal(sent.body.system[0].text, bit.SYSTEM);
  assert.deepEqual(sent.body.messages.map(m => m.role), ["user", "assistant", "user"]);
  const last = sent.body.messages.at(-1).content;
  assert.match(last[0].text, /this is a student, on the Binary Invaders game/);
  assert.equal(last[1].text, "What's a cache for?");
  const s = bit.stats();
  assert.equal(s.answers, 1);
  assert.equal(s.cached, 3000);
  assert.match(await (await student("GET", "/")).text(), /data-bit="ai"/);
});

test("visitors who aren't signed in still get built-in answers, with a nudge to log in", async () => {
  useClaude();
  const before = fake.requests.length;
  const r = await guest.ask("What is RAM?");
  assert.deepEqual(r.events[0], { t: "mode", ai: false, why: "guest" });
  assert.match(r.text, /Log in or sign up/);
  assert.equal(fake.requests.length, before);
});

test("a declined question says so; a broken key falls back to the built-in answer", async () => {
  useClaude();
  fake.setReply(() => ({ text: [], stop: "refusal" }));
  assert.ok((await student.ask("Something Claude declines")).events.some(e => e.t === "refusal"));
  fake.setReply(() => ({ status: 401 }));
  const realError = console.error;
  const logged = [];
  console.error = (...a) => logged.push(a.join(" "));
  try {
    const r = await student.ask("What is ROM?");
    assert.deepEqual(r.events[0], { t: "mode", ai: true });
    assert.deepEqual(r.events[1], { t: "mode", ai: false, why: "error" });
    assert.match(r.text, /\*\*ROM\*\*: Non-volatile memory/);
    await student.ask("What is RAM?");
    assert.equal(logged.filter(l => /Check ANTHROPIC_API_KEY/.test(l)).length, 1, "the bad key is logged once, not every time");
  } finally {
    console.error = realError;
  }
});

test("after the day's limit, Bit gives built-in answers until tomorrow", async () => {
  useClaude();
  process.env.BIT_DAILY_LIMIT = "1";
  fake.setReply(() => ({ text: ["One answer."] }));
  try {
    assert.equal((await student.ask("First?")).text, "One answer.");
    const r = await student.ask("What is RAM?");
    assert.deepEqual(r.events[0], { t: "mode", ai: false, why: "limit" });
  } finally {
    delete process.env.BIT_DAILY_LIMIT;
  }
});

test("every page has the Ask Bit script, and the footer can open it", async () => {
  const html = await (await guest("GET", "/exam")).text();
  assert.match(html, /<script src="\/js\/assistant\.js\?v=[0-9a-f]{10}"><\/script>/);
  assert.match(html, /data-open-bit>Ask me a question</);
});
