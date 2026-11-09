// Topology Lab (J277 1.3 Networks, connections and protocols): star and mesh topologies, the two in
// the specification. A round is twelve challenges: name the topology from a diagram, break a cable or
// a device and tap everyone who's cut off from the server, sort facts into star or mesh, count the
// cables, and find the single point of failure. Who's cut off is worked out from the diagram itself.
(() => {
"use strict";
const $ = id => document.getElementById(id);

const GAME_ID = "topology";
const BADGE = "network-architect";
const LIVES = 3;
const POINTS = 100, SPEED_MAX = 50, STREAK_BONUS = 20;
const FAST = 4, SLOW = 24; // seconds: the whole speed bonus up to FAST, none after SLOW
const KINDS = { name: "Name it", break: "Break it", fact: "Star or mesh?", count: "Count the cables", spof: "Single point of failure" };
const pickOne = list => list[Math.floor(Math.random() * list.length)];
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

// --- Networks ------------------------------------------------------------------------------------
// { type: "star" | "mesh", full?, nodes: [{ id, kind: "switch" | "server" | "pc" | "printer", label, x, y }], links: [[id, id]] }
const W = 440, H = 300, CX = 220, CY = 140;
const around = count => Array.from({ length: count }, (_, i) => {
  const a = ((-90 + (i * 360) / count) * Math.PI) / 180;
  return [Math.round(CX + Math.cos(a) * 160), Math.round(CY + Math.sin(a) * 100)];
});
function devices(count, { printer = false } = {}) {
  const list = [{ kind: "server", label: "Server" }];
  for (let i = 1; list.length < count - (printer ? 1 : 0); i++) list.push({ kind: "pc", label: `PC ${i}` });
  if (printer) list.push({ kind: "printer", label: "Printer" });
  return list;
}
const placed = (count, opts) => { const pos = around(count); return devices(count, opts).map((d, i) => ({ id: `d${i}`, ...d, x: pos[i][0], y: pos[i][1] })); };

function star(count, opts) {
  const nodes = [{ id: "sw", kind: "switch", label: "Switch", x: CX, y: CY }, ...placed(count, opts)];
  return { type: "star", nodes, links: nodes.slice(1).map(n => ["sw", n.id]) };
}
function fullMesh(count) {
  const nodes = placed(count), links = [];
  nodes.forEach((a, i) => nodes.slice(i + 1).forEach(b => links.push([a.id, b.id])));
  return { type: "mesh", full: true, nodes, links };
}
// A partial mesh: a loop of six with cross links (so never a plain ring). With leaf, one PC hangs off a
// single link, so losing that link, or the device at its other end, cuts it off.
function partialMesh({ leaf = false } = {}) {
  const count = 6, nodes = placed(count), links = new Map();
  const add = (i, j) => { const a = nodes[i % count].id, b = nodes[j % count].id; if (a !== b) links.set([a, b].sort().join(), [a, b]); };
  for (let i = 0; i < count; i++) add(i, i + 1);
  for (let i = 0; i < count; i += 2) add(i, i + 2);
  add(1, 4);
  const net = { type: "mesh", full: false, nodes, links: [...links.values()] };
  if (leaf) {
    const l = 1 + Math.floor(Math.random() * (count - 1)); // any PC
    const nb = nodes[(l + (Math.random() < 0.5 ? 1 : count - 1)) % count];
    net.links = net.links.filter(link => !link.includes(nodes[l].id));
    net.links.push([nodes[l].id, nb.id]);
    net.leaf = { id: nodes[l].id, via: nb.id };
  }
  return net;
}

const nodeOf = (net, id) => net.nodes.find(n => n.id === id);
const sameLink = (a, b) => b && ((a[0] === b[0] && a[1] === b[1]) || (a[0] === b[1] && a[1] === b[0]));
// Every device (not the switch, nor a broken device) that can no longer reach the server.
function cutOff(net, broken = {}) {
  const server = net.nodes.find(n => n.kind === "server").id;
  const seen = new Set([server]), queue = [server];
  while (queue.length) {
    const at = queue.shift();
    for (const link of net.links) {
      if (sameLink(link, broken.link) || link.includes(broken.node)) continue;
      const other = link[0] === at ? link[1] : link[1] === at ? link[0] : null;
      if (other && !seen.has(other)) { seen.add(other); queue.push(other); }
    }
  }
  return net.nodes.filter(n => n.kind !== "switch" && n.id !== broken.node && !seen.has(n.id)).map(n => n.id);
}
// Whether one device failing stops the others talking to each other (the switch in a star).
function splits(net, id) {
  const rest = net.nodes.filter(n => n.id !== id && n.kind !== "switch");
  if (rest.length < 2) return false;
  const seen = new Set([rest[0].id]), queue = [rest[0].id];
  while (queue.length) {
    const at = queue.shift();
    for (const link of net.links) {
      if (link.includes(id)) continue;
      const other = link[0] === at ? link[1] : link[1] === at ? link[0] : null;
      if (other && !seen.has(other)) { seen.add(other); queue.push(other); }
    }
  }
  return rest.some(n => !seen.has(n.id));
}

// --- Facts: one clear answer each, from J277 ------------------------------------------------------
const FACTS = [
  ["star", "Each device has its own cable to a central switch", "That's what makes a star: one cable from every device to the switch."],
  ["star", "If the central switch fails, the whole network stops working", "All traffic in a star goes through the switch, so it's a single point of failure."],
  ["star", "If one cable breaks, only the device on that cable is affected", "In a star, each device has its own cable, so the others carry on."],
  ["star", "Easy to add a new device: plug another cable into the switch", "Adding to a star means one new cable to the switch, without disturbing anyone."],
  ["star", "The usual choice for a LAN in a school or office", "Stars are reliable, cheap enough and easy to manage, so most LANs use them."],
  ["star", "Needs fewer cables than a full mesh, so it's cheaper to set up", "A star needs one cable per device; a full mesh needs one for every pair."],
  ["star", "Performance stays good, as the switch sends data only to the device it's for", "A switch sends each frame to the right port, so devices don't see each other's traffic."],
  ["mesh", "Data can take another route if one connection fails", "Devices in a mesh link to several others, so there's more than one route."],
  ["mesh", "In the full version, every device is connected to every other device", "That's a full mesh. In a partial mesh, devices link to several others."],
  ["mesh", "Needs lots of cables, so it's expensive to set up", "Every extra link is another cable (or radio connection) to pay for."],
  ["mesh", "There's no single point of failure", "With several routes, no one cable or device brings the whole network down."],
  ["mesh", "The internet's routers are connected like this", "Routers on the internet link to many others, so packets can be routed around problems."],
  ["mesh", "Chosen when the network must keep working even if a cable or device fails", "Several routes make a mesh very reliable (fault tolerant)."],
  ["mesh", "Each new device needs links to many of the others", "Adding to a mesh means connecting the new device to several (or all) others."],
];

// --- Challenges ------------------------------------------------------------------------------------
// Each: { kind, prompt, net?, broken?, hideLinks?, mode: "choice" | "pick" | "spof", options?, answer, why }
const nameIt = type => {
  const net = type === "star" ? star(pickOne([5, 6, 7]), { printer: Math.random() < 0.4 }) : Math.random() < 0.5 ? fullMesh(5) : partialMesh();
  return {
    kind: "name", prompt: "What topology is this network?", net, mode: "choice",
    options: [["star", "Star"], ["mesh", "Mesh"]], answer: net.type,
    why: net.type === "star" ? "Every device has its own cable to one central switch: that's a star."
      : net.full ? "Every device is connected to every other device: that's a full mesh."
      : "Devices connect to several others, giving more than one route: that's a mesh (a partial mesh, as not every pair is linked).",
  };
};
const factIt = used => {
  const fresh = FACTS.filter(f => !used.has(f[1]));
  const [answer, text, why] = pickOne(fresh.length ? fresh : FACTS);
  used.add(text);
  return { kind: "fact", prompt: "Star or mesh?", fact: text, mode: "choice", options: [["star", "Star"], ["mesh", "Mesh"]], answer, why };
};
function countIt(type) {
  if (type === "star") {
    const n = pickOne([4, 5, 6, 7]);
    // n computers round a switch (the server's place taken by one more PC).
    const net = star(n);
    net.nodes = net.nodes.map(x => (x.kind === "server" ? { ...x, kind: "pc", label: "PC " + n } : x));
    return {
      kind: "count", prompt: `How many cables does it take to connect these ${n} computers to the switch in a star?`, net, hideLinks: true,
      mode: "choice", options: numberOptions(n, [n - 1, n + 1, (n * (n - 1)) / 2, n * 2]), answer: String(n),
      why: `In a star, each computer needs one cable to the switch: ${n} computers, ${n} cables.`,
    };
  }
  const n = pickOne([4, 5, 6]), ans = (n * (n - 1)) / 2;
  return {
    kind: "count", prompt: `How many cables does it take to connect these ${n} devices in a full mesh?`, net: fullMesh(n), hideLinks: true,
    mode: "choice", options: numberOptions(ans, [n * (n - 1), n - 1, n, ans + 1, ans - 1]), answer: String(ans),
    why: `Each of the ${n} devices links to the ${n - 1} others, and each cable joins two devices: ${n} × ${n - 1} ÷ 2 = ${ans}.`,
  };
}
function numberOptions(answer, wrong) {
  const opts = [answer];
  for (const w of shuffle(wrong)) if (w > 0 && !opts.includes(w) && opts.length < 4) opts.push(w);
  return shuffle(opts).map(v => [String(v), String(v)]);
}
function breakIt(variant) {
  let net, broken, what, why;
  const label = id => nodeOf(net, id).label;
  if (variant === "star-cable") {
    net = star(pickOne([6, 7]), { printer: Math.random() < 0.5 });
    const victim = pickOne(net.nodes.filter(n => n.kind === "pc" || n.kind === "printer"));
    broken = { link: ["sw", victim.id] };
    what = `The cable between the switch and ${victim.label} has been cut.`;
    why = `In a star, each device has its own cable to the switch. Only ${victim.label}'s cable is cut, so only ${victim.label} is cut off.`;
  } else if (variant === "star-switch") {
    net = star(pickOne([5, 6]), { printer: Math.random() < 0.5 });
    broken = { node: "sw" };
    what = "The switch has broken down.";
    why = "Everything in a star goes through the switch. When it fails, no device can reach the server: the switch is a single point of failure.";
  } else if (variant === "star-pc") {
    net = star(6);
    const victim = pickOne(net.nodes.filter(n => n.kind === "pc"));
    broken = { node: victim.id };
    what = `${victim.label} has crashed.`;
    why = `Each device in a star has its own cable to the switch, so ${victim.label} crashing doesn't affect anyone else.`;
  } else if (variant === "mesh-cable") {
    net = fullMesh(5);
    const victim = pickOne(net.nodes.filter(n => n.kind === "pc"));
    broken = { link: ["d0", victim.id] };
    what = `The cable between the server and ${victim.label} has been cut.`;
    why = `In a mesh, data can take another route: ${victim.label} still reaches the server through the other devices. Losing one cable cuts nobody off.`;
  } else if (variant === "leaf-link") {
    net = partialMesh({ leaf: true });
    broken = { link: [net.leaf.id, net.leaf.via] };
    what = `The cable between ${label(net.leaf.id)} and ${label(net.leaf.via)} has been cut.`;
    why = `${label(net.leaf.id)} only had one connection, so when it was cut there was no other route. More links would give it a backup route.`;
  } else {
    // The device a lone PC hangs off crashes (never the server: then nobody could reach it).
    do net = partialMesh({ leaf: true }); while (net.leaf.via === "d0");
    broken = { node: net.leaf.via };
    what = `${label(net.leaf.via)} has crashed.`;
    const lost = cutOff(net, broken);
    why = lost.length === 1
      ? `${label(net.leaf.id)} only connects through ${label(net.leaf.via)}, so it's cut off. Everyone else still has another route, which is the point of a mesh.`
      : `${lost.map(label).join(" and ")} only reached the server through ${label(net.leaf.via)}, so they're cut off.`;
  }
  return {
    kind: "break", net, broken, mode: "pick", answer: cutOff(net, broken),
    prompt: `${what} Tap every device that can't reach the server now.`, why,
  };
}
function spofIt(type) {
  const net = type === "star" ? star(6, { printer: Math.random() < 0.5 }) : fullMesh(5);
  const answer = net.nodes.find(n => splits(net, n.id))?.id || "none";
  return {
    kind: "spof", net, mode: "spof", answer,
    prompt: "Which one device, if it failed, would stop all the others talking to each other? Tap it, or press There isn't one.",
    why: answer === "none" ? "In a full mesh every device has a direct link to every other, so no single failure splits the network."
      : "If the switch fails, nothing in a star can talk to anything: it's the single point of failure.",
  };
}
function plan() {
  const first = pickOne(["star", "mesh"]), countFirst = pickOne(["star", "mesh"]), used = new Set();
  return [
    nameIt(first), factIt(used), breakIt("star-cable"), countIt(countFirst), factIt(used), nameIt(first === "star" ? "mesh" : "star"),
    breakIt("star-switch"), spofIt(pickOne(["star", "mesh"])), factIt(used), breakIt(pickOne(["mesh-cable", "star-pc"])),
    countIt(countFirst === "star" ? "mesh" : "star"), breakIt(pickOne(["leaf-link", "leaf-node"])),
  ];
}

// --- Drawing ------------------------------------------------------------------------------------------
function shape(n) {
  if (n.kind === "switch") return `<rect x="-30" y="-12" width="60" height="24" rx="6" class="tl-dev"/>${[-18, -6, 6, 18].map(x => `<rect x="${x - 3}" y="-3" width="6" height="6" rx="1" class="tl-port"/>`).join("")}`;
  if (n.kind === "server") return `<rect x="-15" y="-20" width="30" height="40" rx="5" class="tl-dev"/><path d="M-8 -10h16M-8 0h16M-8 10h16" class="tl-detail"/>`;
  if (n.kind === "printer") return `<rect x="-11" y="-17" width="22" height="10" rx="2" class="tl-dev"/><rect x="-19" y="-9" width="38" height="18" rx="4" class="tl-dev"/><rect x="-11" y="5" width="22" height="10" rx="1.5" class="tl-paper"/>`;
  return `<rect x="-19" y="-17" width="38" height="27" rx="4" class="tl-dev"/><rect x="-15" y="-13" width="30" height="19" rx="2" class="tl-screen"/><path d="M-7 15h14M0 10v5" class="tl-detail"/>`;
}
const cross = (x, y, r = 9) => `<g class="tl-x" transform="translate(${x} ${y})"><circle r="${r}"/><path d="M${-r / 2.2} ${-r / 2.2}l${r / 1.1} ${r / 1.1}M${r / 2.2} ${-r / 2.2}l${-r / 1.1} ${r / 1.1}"/></g>`;
function draw(c, { reveal = false } = {}) {
  const { net, broken = {} } = c;
  const pickable = n => (c.mode === "pick" ? n.kind !== "switch" && n.kind !== "server" && n.id !== broken.node : c.mode === "spof");
  const links = c.hideLinks ? "" : net.links.map(l => {
    const a = nodeOf(net, l[0]), b = nodeOf(net, l[1]), cut = sameLink(l, broken.link);
    return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="tl-link${cut ? " tl-link--cut" : ""}"/>${cut ? cross((a.x + b.x) / 2, (a.y + b.y) / 2) : ""}`;
  }).join("");
  const nodes = net.nodes.map(n => {
    const down = n.id === broken.node, pick = pickable(n) && !reveal;
    const cls = ["tl-node", `tl-node--${n.kind}`, down && "is-down", c.selected?.has(n.id) && "is-selected",
      reveal && c.marks?.[n.id]].filter(Boolean).join(" ");
    const attrs = pick ? ` role="button" tabindex="0" aria-pressed="${c.selected?.has(n.id) ? "true" : "false"}" aria-label="${n.label}" data-node="${n.id}"` : "";
    return `<g class="${cls}${pick ? " is-pickable" : ""}" transform="translate(${n.x} ${n.y})"${attrs}>
      <circle class="tl-ring" r="${n.kind === "switch" ? 38 : 30}"/>${shape(n)}
      <text class="tl-label" y="${n.kind === "switch" ? 28 : 36}">${n.label}</text>${down ? cross(0, 0, 13) : ""}</g>`;
  }).join("");
  return `<svg class="tl-net" viewBox="0 0 ${W} ${H}" role="img" aria-label="${describe(c)}">${links}${nodes}</svg>`;
}
function describe(c) {
  const { net, broken = {} } = c;
  const others = id => net.links.filter(l => l.includes(id)).map(l => nodeOf(net, l[0] === id ? l[1] : l[0]).label);
  let text = c.hideLinks ? `${net.nodes.length} devices, not yet connected: ${net.nodes.map(n => n.label).join(", ")}.`
    : net.type === "star" ? `A switch in the middle with a cable to each of: ${net.nodes.filter(n => n.kind !== "switch").map(n => n.label).join(", ")}.`
    : `A network where ${net.nodes.map(n => `${n.label} links to ${others(n.id).join(" and ")}`).join("; ")}.`;
  if (broken.link) text += ` The cable between ${nodeOf(net, broken.link[0]).label} and ${nodeOf(net, broken.link[1]).label} is cut.`;
  if (broken.node) text += ` ${nodeOf(net, broken.node).label} has failed.`;
  return text;
}

// --- Playing ---------------------------------------------------------------------------------------------
let s = null, frame = 0;
const show = (id, on) => $(id).classList.toggle("hidden", !on);

function start() {
  s = { challenges: plan(), index: -1, score: 0, lives: LIVES, streak: 0, bestStreak: 0, right: 0, wrong: 0, over: false,
    byKind: Object.fromEntries(Object.keys(KINDS).map(k => [k, { right: 0, total: 0 }])) };
  Arcade.combo = 0;
  $("log").innerHTML = "";
  show("intro", false); show("results", false); show("play", true); show("quit", true); show("log-wrap", true);
  next();
}

function next() {
  if (!s || s.over) return;
  s.index++;
  if (s.index >= s.challenges.length) return finish();
  const c = s.challenges[s.index];
  c.selected = new Set();
  c.started = performance.now();
  c.done = false;
  $("kind").textContent = KINDS[c.kind];
  $("kind").dataset.kind = c.kind;
  $("challenge-num").textContent = `Challenge ${s.index + 1} of ${s.challenges.length}`;
  $("round-num").textContent = `Challenge ${s.index + 1} of ${s.challenges.length}`;
  $("challenge-title").textContent = c.prompt;
  $("feedback").textContent = "";
  $("feedback").className = "tl-feedback";
  drawStage(c);
  drawAnswers(c);
  if (!reduceMotion) { const a = document.querySelector(".tl-arena"); a.classList.remove("tl-deal"); void a.offsetWidth; a.classList.add("tl-deal"); }
  renderHud();
  tick();
}

function drawStage(c, opts) {
  $("stage").innerHTML = c.fact ? `<blockquote class="tl-fact">${escapeHtml(c.fact)}</blockquote>` : draw(c, opts);
  $("stage-text").textContent = c.fact ? c.fact : describe(c);
  $("stage").querySelectorAll("[data-node]").forEach(g => {
    const act = () => tapNode(g.dataset.node);
    g.addEventListener("click", act);
    g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); act(); } });
  });
}

function drawAnswers(c) {
  const box = $("answers");
  if (c.mode === "choice") {
    box.className = `tl-answers tl-answers--${c.options.length}`;
    box.innerHTML = c.options.map(([value, label], i) => `<button type="button" class="tl-choice" data-value="${value}"><span class="kbd" aria-hidden="true">${i + 1}</span>${escapeHtml(label)}</button>`).join("");
    box.querySelectorAll("[data-value]").forEach(b => { b.onclick = () => answer(b.dataset.value, b); });
  } else if (c.mode === "pick") {
    box.className = "tl-answers tl-answers--pick";
    box.innerHTML = `<span class="tl-picked" id="picked">Tap the devices that are cut off</span>
      <button type="button" class="btn btn--secondary" id="nobody">Nobody's cut off</button>
      <button type="button" class="btn btn--primary" id="check">Check ${icon("check", 15)}</button>`;
    $("nobody").onclick = () => { c.selected.clear(); answer([], $("nobody")); };
    $("check").onclick = () => answer([...c.selected], $("check"));
  } else {
    box.className = "tl-answers tl-answers--pick";
    box.innerHTML = `<span class="tl-picked">Tap a device in the diagram</span><button type="button" class="btn btn--secondary" id="none">There isn't one</button>`;
    $("none").onclick = () => answer("none", $("none"));
  }
}

function tapNode(id) {
  const c = s?.challenges[s.index];
  if (!c || c.done) return;
  if (c.mode === "spof") return answer(id, $("stage").querySelector(`[data-node="${id}"]`));
  c.selected.has(id) ? c.selected.delete(id) : c.selected.add(id);
  Sfx.play("click");
  drawStage(c);
  $("stage").querySelector(`[data-node="${id}"]`)?.focus();
  const n = c.selected.size;
  $("picked").textContent = n ? `${n} device${n === 1 ? "" : "s"} chosen` : "Tap the devices that are cut off";
}

function tick() {
  cancelAnimationFrame(frame);
  const c = s?.challenges[s.index];
  if (!c || c.done || s.over) return;
  const t = (performance.now() - c.started) / 1000;
  $("bonus").style.width = `${Math.max(0, Math.min(1, (SLOW - t) / (SLOW - FAST))) * 100}%`;
  frame = requestAnimationFrame(tick);
}

function answer(given, anchor) {
  const c = s?.challenges[s.index];
  if (!c || c.done || s.over) return;
  c.done = true;
  cancelAnimationFrame(frame);
  let ok;
  if (c.mode === "pick") {
    const want = new Set(c.answer), got = new Set(given);
    ok = want.size === got.size && [...want].every(id => got.has(id));
    c.marks = {};
    for (const id of want) c.marks[id] = got.has(id) ? "is-cut" : "is-missed";
    for (const id of got) if (!want.has(id)) c.marks[id] = "is-wrong";
  } else {
    ok = String(given) === String(c.answer);
    if (c.mode === "spof") { c.marks = {}; if (c.answer !== "none") c.marks[c.answer] = "is-answer"; if (!ok && given !== "none") c.marks[given] = "is-wrong"; }
  }
  const stats = s.byKind[c.kind];
  stats.total++;
  let gained = 0;
  if (ok) {
    const t = (performance.now() - c.started) / 1000;
    s.right++; stats.right++; s.streak++; s.bestStreak = Math.max(s.bestStreak, s.streak);
    gained = POINTS + Math.round(Math.max(0, Math.min(1, (SLOW - t) / (SLOW - FAST))) * SPEED_MAX) + (s.streak >= 3 ? STREAK_BONUS : 0);
    s.score += gained;
    Arcade.hit(4, anchor || $("stage"));
  } else {
    s.wrong++; s.streak = 0; s.lives--;
    Arcade.miss(document.querySelector(".tl-arena"));
  }
  // Show the answer: the right button, or who was really cut off.
  if (c.mode === "choice") {
    $("answers").querySelectorAll("[data-value]").forEach(b => {
      b.disabled = true;
      if (b.dataset.value === String(c.answer)) b.classList.add("is-right");
      else if (b.dataset.value === String(given)) b.classList.add("is-wrong");
    });
  }
  if (c.net) drawStage(c, { reveal: true });
  const answerText = c.mode === "pick" ? (c.answer.length ? c.answer.map(id => nodeOf(c.net, id).label).join(", ") : "Nobody")
    : c.mode === "spof" ? (c.answer === "none" ? "There isn't one" : nodeOf(c.net, c.answer).label)
    : (c.options.find(o => o[0] === String(c.answer)) || [])[1];
  $("feedback").className = `tl-feedback ${ok ? "is-right" : "is-wrong"}`;
  $("feedback").innerHTML = `<b>${ok ? `Right! +${gained}` : `Not quite: ${escapeHtml(answerText)}`}.</b> ${escapeHtml(c.why)}`;
  $("log").insertAdjacentHTML("afterbegin", `<li class="tl-log__item ${ok ? "is-right" : "is-wrong"}">
    <span class="tl-log__mark" aria-hidden="true">${icon(ok ? "check" : "x", 14)}</span>
    <span class="tl-log__text"><span class="tl-log__q">${escapeHtml(KINDS[c.kind])}: ${escapeHtml(c.fact || c.prompt)}</span>
    <span class="tl-log__why"><b>${escapeHtml(answerText)}.</b> ${escapeHtml(c.why)}</span></span></li>`);
  renderHud();
  const box = $("answers");
  if (s.lives <= 0) {
    box.insertAdjacentHTML("beforeend", `<button type="button" class="btn btn--primary tl-next" id="next">See your score ${icon("arrow", 15)}</button>`);
    $("next").onclick = finish;
  } else {
    box.insertAdjacentHTML("beforeend", `<button type="button" class="btn btn--primary tl-next" id="next">${s.index + 1 < s.challenges.length ? "Next challenge" : "See your score"} ${icon("arrow", 15)}</button>`);
    $("next").onclick = next;
  }
  box.querySelectorAll("#check, #nobody, #none").forEach(b => b.remove());
  $("next").focus({ preventScroll: true });
}

function renderHud() {
  $("score").textContent = fmtNum(s ? s.score : 0);
  $("streak").textContent = s ? s.streak : 0;
  $("lives").innerHTML = Array.from({ length: LIVES }, (_, i) => `<span class="tl-life${s && i >= s.lives ? " is-lost" : ""}" aria-hidden="true">${icon("heart", 15)}</span>`).join("") +
    `<span class="sr-only">${s ? s.lives : LIVES} lives left</span>`;
}

function finish() {
  if (!s || s.over) return;
  s.over = true;
  cancelAnimationFrame(frame);
  const total = s.right + s.wrong;
  if (s.wrong === 0 && total === s.challenges.length) Arcade.unlock(BADGE);
  const { record } = Arcade.finish(GAME_ID, s.score, { xp: 10 + s.right * 2 });
  $("best").textContent = fmtNum(getBest(GAME_ID));
  show("play", false); show("quit", false);
  $("round-num").textContent = "12 challenges";
  renderResults($("results-main"), {
    title: s.lives > 0 ? (s.wrong ? "Lab complete" : "A perfect network") : "Out of lives",
    summary: `You got <b>${s.right} of ${total}</b> challenges right.`,
    stats: [["Score", fmtNum(s.score), record ? "New best" : ""], ["Right", `${s.right} of ${total}`], ["Best streak", String(s.bestStreak)]],
    actions: [{ label: "Play again", primary: true, icon: "reset", onClick: start }, { label: "All games", href: "/#games" }],
  });
  $("breakdown").innerHTML = Object.entries(KINDS).map(([k, name]) => {
    const b = s.byKind[k];
    return `<li class="tl-break__item"><span class="tl-break__name">${escapeHtml(name)}</span><span class="tl-break__score">${b.total ? `${b.right} of ${b.total}` : "Not reached"}</span></li>`;
  }).join("");
  show("results", true);
}

async function quit() {
  if (s && !s.over && !(await confirmDialog("End this game?", "Your score won't be saved.", "End game"))) return;
  cancelAnimationFrame(frame);
  s = null;
  show("play", false); show("results", false); show("quit", false); show("log-wrap", false); show("intro", true);
  $("round-num").textContent = "12 challenges";
  renderHud();
  $("start").focus({ preventScroll: true });
}

renderHud();
$("start").onclick = start;
$("quit").onclick = quit;
$("best").textContent = fmtNum(getBest(GAME_ID));
$("goal").innerHTML = `Daily challenge target: <b>${fmtNum(GAMES.find(g => g.id === GAME_ID).daily.target)}</b> in one game.`;
document.addEventListener("keydown", e => {
  if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || document.querySelector(".modal")) return;
  if (!s || s.over) {
    if (e.key === "Enter" && !$("intro").classList.contains("hidden") && e.target === document.body) { e.preventDefault(); start(); }
    return;
  }
  const c = s.challenges[s.index];
  const n = Number(e.key);
  if (!c.done && c.mode === "choice" && n >= 1 && n <= c.options.length) {
    e.preventDefault();
    const b = $("answers").querySelectorAll("[data-value]")[n - 1];
    answer(b.dataset.value, b);
  } else if (e.key === "Enter" && e.target === document.body) {
    e.preventDefault();
    (c.done ? $("next") : $("check"))?.click();
  }
});

// For automated tests.
window.TopologyLab = { cutOff, splits, star, fullMesh, partialMesh, plan, FACTS, current: () => s && s.challenges[s.index], state: () => s && { lives: s.lives, score: s.score, index: s.index, over: s.over } };
})();
