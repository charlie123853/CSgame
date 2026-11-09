// Threat Hunter (J277 1.4 Network security: denial of service, brute-force attacks, SQL injection,
// data interception and theft, encryption, penetration testing, physical security): read a server log
// like a security analyst and click the attack, name the attack, intercept Wi-Fi packets and decrypt a
// message with the key, then choose the fix. Addresses are from the ranges kept for examples.
(() => {
"use strict";
const pickOne = list => list[Math.floor(Math.random() * list.length)];
const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pad = n => String(n).padStart(2, "0");
const clock = s => `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;

// --- Server logs ------------------------------------------------------------------------------------
// Ordinary traffic on a school website, including one mistyped password, which on its own isn't an attack.
const NORMAL = [
  ["10.0.4.12", "GET /timetable → 200 OK"], ["10.0.4.37", "Login OK: user m.patel"], ["10.0.4.9", "POST /homework/upload essay.docx → 200 OK"],
  ["10.0.4.21", "GET /images/logo.png → 200 OK"], ["10.0.4.37", "Login failed: user j.hill (wrong password)"], ["10.0.4.18", "GET /search?q=binary+search → 200 OK"],
  ["10.0.4.37", "Logout: user m.patel"], ["10.0.4.44", "GET /news/sports-day → 200 OK"], ["10.0.4.12", "GET /files/timetable.pdf → 200 OK"],
  ["10.0.4.30", "Login OK: user a.khan"], ["10.0.4.25", "GET /homework/week-12 → 200 OK"],
];
const ATTACKS = { dos: "Denial of service", brute: "Brute-force attack", sqli: "SQL injection", theft: "Malware stealing data" };
const ATTACK_THE = { dos: "the denial of service attack", brute: "the brute-force attack", sqli: "the SQL injection", theft: "the malware stealing data" };
const ATTACK_WHY = {
  dos: "Tens of thousands of requests a second from lots of addresses, and a server too busy to answer genuine users: that's a denial of service attack.",
  brute: "Hundreds of failed logins for one account, seconds apart, from one address: that's a brute-force attack. One mistyped password on its own is nothing to worry about.",
  sqli: "SQL code typed into the website's inputs (like ' OR '1'='1) changed the database query, so it returned every row or let the attacker in: that's SQL injection.",
  theft: "A computer sending gigabytes of data to an unknown server in the middle of the night: that's malware stealing data.",
};
// The attack's lines, starting at second t.
function attackLines(type, t) {
  if (type === "brute") {
    const n = rand(900, 4000), ip = `203.0.113.${rand(10, 250)}`;
    return [0, 1, 2, 3].map(i => [t + i, ip, `Login failed: user admin (attempt ${(n + i).toLocaleString("en-GB")})`]);
  }
  if (type === "dos") {
    const ips = shuffle([`198.51.100.${rand(2, 99)}`, `203.0.113.${rand(2, 99)}`, `198.51.100.${rand(100, 250)}`, `192.0.2.${rand(2, 250)}`]);
    return [[t, ips[0], "GET / → 200 OK"], [t, ips[1], "GET / → 503 Server busy"], [t, ips[2], "GET / → 503 Server busy"],
      [t, "server", `Warning: ${rand(30, 90)},${rand(100, 999)} requests in the last second`]];
  }
  if (type === "sqli") {
    const ip = `192.0.2.${rand(10, 250)}`;
    return [[t, ip, `GET /search?q=' OR '1'='1 → 200 OK (${rand(2, 9)},${rand(100, 999)} rows)`], [t + rand(20, 60), ip, "POST /login user: admin'-- → Login OK"]];
  }
  const ip = `203.0.113.${rand(150, 250)}`, pc = `PC-${rand(10, 40)}`, at = rand(2, 4) * 3600 + rand(0, 50) * 60;
  return [[at, pc, `Upload ${rand(1, 3)}.${rand(1, 9)} GB to ${ip} (unknown server)`], [at + rand(60, 300), pc, `Upload ${rand(1, 3)}.${rand(1, 9)} GB to ${ip} (unknown server)`]];
}
// A log: five ordinary lines in the school day, and the attack, in time order.
function makeLog(type) {
  const start = rand(9, 13) * 3600 + rand(0, 59) * 60;
  const normal = shuffle(NORMAL).slice(0, 5).map(([ip, msg]) => ({ time: start + rand(0, 7200), src: ip, msg, attack: false }));
  const bad = attackLines(type, start + rand(600, 6600)).map(([time, src, msg]) => ({ time, src, msg, attack: true }));
  return [...normal, ...bad].sort((a, b) => a.time - b.time);
}
const lineHTML = (l, i, clickable) => `<${clickable ? `button type="button" data-line="${i}"` : "div"} class="th-line${clickable ? "" : " is-static"}">
  <span class="th-time">${clock(l.time)}</span><span class="th-src">${escapeHtml(l.src)}</span><span class="th-msg">${escapeHtml(l.msg)}</span></${clickable ? "button" : "div"}>`;
const logHTML = (lines, clickable) => `<div class="th-log" role="group" aria-label="Server log"><div class="th-log__head"><span>Time</span><span>From</span><span>Event</span></div>${lines.map((l, i) => lineHTML(l, i, clickable)).join("")}</div>`;
const logText = lines => lines.map(l => `${clock(l.time)}, from ${l.src}: ${l.msg}`).join(". ");

function log(type) {
  const lines = makeLog(type);
  const c = {
    kind: "log", answer: "attack", lines, slow: 30, stageClass: "th-stage", logText: `Find the attack in a server log (${ATTACKS[type]})`,
    prompt: "An attack is hiding in this server log. Click one of its lines.",
    stageText: logText(lines), why: ATTACK_WHY[type],
    mount(stage, api) {
      stage.innerHTML = logHTML(lines, true);
      stage.querySelectorAll("[data-line]").forEach(b => {
        b.onclick = () => {
          const l = lines[Number(b.dataset.line)];
          if (!l.attack) c.why = `${l.msg.startsWith("Login failed") ? "One failed login is just someone mistyping their password." : "That's ordinary traffic."} ${ATTACK_WHY[type]}`;
          api.submit(l.attack ? "attack" : b.dataset.line, b);
        };
      });
    },
    reveal(stage, given) {
      stage.querySelectorAll("[data-line]").forEach(b => {
        b.disabled = true;
        if (lines[Number(b.dataset.line)].attack) b.classList.add("is-attack");
        else if (b.dataset.line === String(given)) b.classList.add("is-wrong");
      });
    },
    answerText: () => ATTACK_THE[type],
  };
  return c;
}
function name(type) {
  const lines = attackLines(type, rand(9, 14) * 3600 + rand(0, 3599)).map(([time, src, msg]) => ({ time, src, msg }));
  return { kind: "name", prompt: "Which attack do these log lines show?", answer: type, options: Object.entries(ATTACKS), columns: 2,
    stage: logHTML(lines, false), stageClass: "th-stage", stageText: logText(lines), logText: lines[0].msg, why: ATTACK_WHY[type] };
}

// --- Intercept ------------------------------------------------------------------------------------------------
// Packets captured on café Wi-Fi. Anything sent over plain HTTP can be read; HTTPS is encrypted.
const scramble = () => `17 03 03 ${Array.from({ length: 6 }, () => Math.floor(Math.random() * 256).toString(16).toUpperCase().padStart(2, "0")).join(" ")} …`;
const SECRETS = [
  { what: "a password", site: "retro-games-forum.net", info: "POST /login  username=sam.k&password=Tiger42!" },
  { what: "a password", site: "old-recipes.org", info: "POST /signin  email=jo@mail.example&pass=Biscuit2009" },
  { what: "a card number", site: "cheap-trainers.shop", info: "POST /checkout  card=1234 5678 9012 3456&expiry=08/28" },
];
function sniff() {
  const secret = pickOne(SECRETS);
  const packets = shuffle([
    { proto: "HTTP", dst: secret.site, info: secret.info, leak: true },
    { proto: "HTTPS", dst: "northwaybank.co.uk", info: `Encrypted: ${scramble()}`, why: "That packet went over HTTPS, so it's encrypted: without the key, it's gibberish." },
    { proto: "HTTPS", dst: "mail.oakfieldschool.org.uk", info: `Encrypted: ${scramble()}`, why: "That packet went over HTTPS, so it's encrypted: without the key, it's gibberish." },
    { proto: "HTTP", dst: "weather-now.net", info: "GET /images/sun.png", why: "That packet isn't encrypted, but it's only a picture of the sun." },
    { proto: "DNS", dst: "DNS server", info: "Where is streamflix.com?", why: "That's a DNS lookup: it gives away which website someone visited, but not their details." },
  ]);
  const base = `The packet to ${secret.site} went over plain HTTP, so ${secret.what} crossed the Wi-Fi as readable text: anyone could intercept it. The HTTPS packets are encrypted, so they're unreadable without the key.`;
  const c = {
    kind: "intercept", answer: "leak", packets, slow: 25, stageClass: "th-stage", logText: `Find ${secret.what} in packets captured on café Wi-Fi`,
    prompt: `You're testing a café's Wi-Fi, and you've captured these packets. Click the one that gives away ${secret.what}.`,
    stageText: packets.map((p, i) => `Packet ${i + 1}: ${p.proto} to ${p.dst}: ${p.info}`).join(". "), why: base,
    mount(stage, api) {
      stage.innerHTML = `<div class="th-cap" role="group" aria-label="Captured packets"><div class="th-cap__head"><span>${icon("wind", 14)} Café Wi-Fi capture</span><span>${packets.length} packets</span></div>
        ${packets.map((p, i) => `<button type="button" class="th-pkt" data-pkt="${i}"><span class="th-proto th-proto--${p.proto.toLowerCase()}">${p.proto}</span><span class="th-dst">${escapeHtml(p.dst)}</span><code class="th-info">${escapeHtml(p.info)}</code></button>`).join("")}</div>`;
      stage.querySelectorAll("[data-pkt]").forEach(b => {
        b.onclick = () => {
          const p = packets[Number(b.dataset.pkt)];
          if (!p.leak) c.why = `${p.why} ${base}`;
          api.submit(p.leak ? "leak" : b.dataset.pkt, b);
        };
      });
    },
    reveal(stage, given) {
      stage.querySelectorAll("[data-pkt]").forEach(b => {
        b.disabled = true;
        if (packets[Number(b.dataset.pkt)].leak) b.classList.add("is-attack");
        else if (b.dataset.pkt === String(given)) b.classList.add("is-wrong");
      });
    },
    answerText: () => `the HTTP packet to ${secret.site}`,
  };
  return c;
}
// A Caesar cipher stands in for encryption: easy with the key, gibberish without it.
const caesar = (text, k) => text.replace(/[A-Z]/g, ch => String.fromCharCode((ch.charCodeAt(0) - 65 + k + 260) % 26 + 65));
const WORDS = [["TIGER", "LOGIN", "HELLO", "CYBER", "PIXEL", "VIRUS", "ROUTE", "PATCH", "ADMIN", "LASER", "ROBOT", "MOUSE"],
  ["SECRET", "BACKUP", "SERVER", "BINARY", "ATTACK", "CIPHER", "ROUTER", "ACCESS", "KEYPAD", "PLANET", "TUNNEL", "SIGNAL"]];
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
function decrypt() {
  for (;;) {
    const list = pickOne(WORDS), k = rand(2, 6);
    const [plain, ...others] = shuffle(list);
    const cipher = caesar(plain, k);
    const values = [plain, others[0], others[1], caesar(cipher, k)];
    if (new Set(values).size < 4) continue;
    return { kind: "intercept", prompt: `You intercepted this message. It was encrypted by shifting every letter ${k} places forward, and you've found the key. What does it say?`,
      answer: plain, options: shuffle(values).map(v => [v, v]), codeOptions: true, logText: `Decrypt ${cipher} with a shift of ${k}`, stageClass: "th-stage",
      stage: `<div class="th-cipher"><p class="th-cipher__text" aria-hidden="true">${cipher.split("").map(ch => `<span>${ch}</span>`).join("")}</p>
        <div class="th-strip" aria-hidden="true"><div><span class="th-strip__k">Plain</span>${ALPHABET.split("").map(ch => `<span>${ch}</span>`).join("")}</div>
        <div><span class="th-strip__k">Encrypted</span>${ALPHABET.split("").map(ch => `<span>${caesar(ch, k)}</span>`).join("")}</div></div></div>`,
      stageText: `The encrypted message is ${cipher.split("").join(" ")}. Each letter was shifted ${k} places forward.`,
      why: `Shift each letter back ${k}: ${cipher} becomes ${plain}. With the key it's easy; without it, it's gibberish. This cipher only has 25 keys, so it's easy to brute-force, but real encryption has so many that trying them all would take longer than the universe has existed.` };
  }
}

// --- Fix it ---------------------------------------------------------------------------------------------------
const FIXES = [
  ["A website is flooded with millions of requests a second, and genuine users can't get in.", "firewall",
    [["firewall", "A firewall that spots and blocks the flood"], ["encrypt", "Encrypt the website"], ["password", "Make staff use stronger passwords"], ["physical", "Lock the server room"]],
    "A firewall (with help from the internet provider) can spot the flood of traffic and block it before it reaches the server."],
  ["One account has thousands of failed logins from the same address.", "lockout",
    [["lockout", "Lock the account after 3 wrong tries"], ["encrypt", "Encrypt the login page"], ["physical", "Lock the server room"], ["access", "Change the account's access level"]],
    "Locking the account after a few wrong tries stops a brute-force attack: thousands of guesses become three."],
  ["Attackers are typing SQL code into the website's search box.", "validate",
    [["validate", "Validate inputs and use parameterised queries"], ["password", "A stronger admin password"], ["encrypt", "Encrypt the search box"], ["physical", "Lock the server room"]],
    "Input validation rejects inputs containing SQL code, and parameterised queries treat whatever is typed as data, never as part of the query."],
  ["Passwords are being stolen as they travel across a café's Wi-Fi.", "encrypt",
    [["encrypt", "Encrypt the data (use HTTPS)"], ["lockout", "Lock accounts after 3 wrong tries"], ["access", "User access levels"], ["antimalware", "Anti-malware software"]],
    "Encryption scrambles the data, so anyone who intercepts it sees gibberish without the key. HTTPS does this for websites."],
  ["A company is about to launch a new website, and wants to find its weaknesses before criminals do.", "pentest",
    [["pentest", "Penetration testing"], ["encrypt", "Encryption"], ["physical", "Physical security"], ["antimalware", "Anti-malware software"]],
    "Penetration testing pays authorised experts to attack the system like a criminal would, so the weaknesses can be fixed first."],
  ["A visitor walks into an unlocked server room and copies files onto a USB stick.", "physical",
    [["physical", "Physical security: locks, key cards and CCTV"], ["firewall", "A firewall"], ["lockout", "Lock accounts after 3 wrong tries"], ["validate", "Input validation"]],
    "Physical security keeps people away from the hardware: locked doors, key cards, CCTV and alarms. A firewall can't stop someone standing in the room."],
  ["Malware on a PC is secretly sending files to an unknown server.", "antimalware",
    [["antimalware", "Anti-malware software"], ["password", "A stronger password"], ["physical", "Lock the office"], ["pentest", "Penetration testing next year"]],
    "Anti-malware finds the malware and removes or quarantines it, which stops the data leaving."],
  ["A trainee can open, change and delete the company's payroll files.", "access",
    [["access", "User access levels"], ["encrypt", "Encryption"], ["firewall", "A firewall"], ["antimalware", "Anti-malware software"]],
    "User access levels give each person only the access their job needs, so a trainee can't open the payroll."],
];
const fix = ([text, answer, options, why]) => ({ kind: "fix", prompt: "What's the best fix?", fact: text, answer, options: shuffle(options), columns: 2, why });

function plan() {
  const types = shuffle(Object.keys(ATTACKS));
  const fixes = shuffle(FIXES).map(fix);
  return [log(types[0]), sniff(), fixes[0], name(types[3]), decrypt(), log(types[1]), fixes[1], sniff(), name(pickOne(types.slice(0, 3))), log(types[2]), decrypt(), fixes[2]];
}

const round = playRound({
  gameId: "hunter", badge: "eagle-eye", perfectTitle: "Nothing gets past you",
  kinds: { log: "Read the log", name: "Name the attack", intercept: "Intercept", fix: "Fix it" },
  plan,
});
// For automated tests.
window.ThreatHunter = { ATTACKS, attackLines, makeLog, log, name, sniff, decrypt, caesar, FIXES, plan, round };
})();
