// Exam practice: original questions in the style of OCR GCSE Computer Science (J277) papers.
// Each question has an optional context (and code or a table), then parts (a), (b), (c)…
// Part types:
//   mc       one answer: options, answer (index)
//   multi    "Tick two boxes": options, answers (indexes); exactly that many must be ticked
//   exact    a short exact answer: answers (accepted strings). norm: "list" compares the numbers in
//            order; "rows" gives partial marks for each character in the right place (truth tables)
//   number   answer, alt (other accepted values, e.g. using 1024), tol, unit; working lists the
//            method marks a student can claim if their final answer is wrong
//   written  self-marked against points: [text, [keywords that suggest the point was made]];
//            code: true for program code; model: a model answer shown with the mark scheme;
//            bands: level descriptors for extended answers (6–8 marks)
// Auto-marked parts can carry why: the reason shown after marking. Text is trusted HTML.
// level: 1 Core (recall and short answers), 2 Higher (explain, apply and calculate),
// 3 Challenge (extended answers, longer code and multi-step problems).

// OCR marks extended answers by level; the points list the content a good answer covers.
const BANDS_8 = [
  ["Level 3 · 6–8 marks", "A thorough answer covering a wide range of points in detail, applied to the scenario, with a supported conclusion."],
  ["Level 2 · 3–5 marks", "Several relevant points with some explanation, partly applied to the scenario."],
  ["Level 1 · 1–2 marks", "A few relevant points, mostly listed, with little explanation."],
];
const BANDS_6 = [
  ["Level 3 · 5–6 marks", "A detailed answer that explains several points and applies them to the scenario."],
  ["Level 2 · 3–4 marks", "Some relevant points, with some explanation."],
  ["Level 1 · 1–2 marks", "One or two relevant points, with little explanation."],
];

const EXAM_QUESTIONS = [
  // --- 1.1 Systems architecture ---------------------------------------------------------
  {
    id: "1.1-registers", spec: "1.1", level: 1,
    context: "A games console contains a CPU with a Von Neumann architecture.",
    parts: [
      { type: "mc", marks: 1, q: "Which register holds the address of the next instruction to be fetched?",
        options: ["Memory Address Register (MAR)", "Memory Data Register (MDR)", "Program Counter (PC)", "Accumulator (ACC)"], answer: 2,
        why: "The PC holds the address of the next instruction. It is copied into the MAR at the start of each fetch." },
      { type: "written", marks: 2, q: "Describe the purpose of the Memory Address Register (MAR).",
        points: [["It holds an address", ["address"]], ["…of the location in memory (RAM) that is about to be read from or written to", ["memory", "ram", "read", "written", "write", "fetch"]]] },
      { type: "written", marks: 3, q: "Explain how cache memory improves the performance of the CPU.",
        points: [["Cache is very fast memory (faster than RAM)", ["fast"]], ["It is on or very close to the CPU", ["close", "on the cpu", "inside", "built in", "near"]],
          ["It stores frequently or recently used data and instructions", ["frequent", "recent", "often", "regular"]],
          ["…so the CPU waits less, because it doesn't have to fetch them from slower RAM", ["ram", "main memory", "wait"]]] },
    ],
  },
  {
    id: "1.1-fetch", spec: "1.1", level: 1,
    context: "The CPU carries out the fetch–execute cycle billions of times a second.",
    parts: [
      { type: "multi", marks: 2, q: "Tick (✓) <b>two</b> things that happen during the <b>fetch</b> stage.",
        options: ["The address in the PC is copied to the MAR", "The ALU carries out a calculation", "The PC is incremented", "The CU decodes the instruction", "A result is stored in the accumulator"], answers: [0, 2],
        why: "Fetch: PC → MAR, the instruction comes back via the MDR, and the PC is incremented. Decoding and calculating come later." },
      { type: "written", marks: 2, q: "State <b>two</b> types of operation carried out by the Arithmetic Logic Unit (ALU).",
        points: [["Arithmetic operations / calculations, e.g. addition and subtraction", ["arithmetic", "calculat", "add", "subtract"]],
          ["Logical operations or comparisons, e.g. AND, OR, comparing two values", ["logic", "compar", "boolean"]]] },
      { type: "written", marks: 2, q: "State <b>two</b> roles of the Control Unit (CU).",
        points: [["Decodes instructions", ["decod"]], ["Sends control signals to coordinate the other components / controls the flow of data", ["signal", "coordinat", "direct", "manage", "flow"]]] },
    ],
  },
  {
    id: "1.1-performance", spec: "1.1", level: 2,
    context: "Priya is choosing between two laptops.",
    table: { head: ["", "Clock speed", "Cores", "Cache"], rows: [["Laptop A", "2.4 GHz", "4", "8 MB"], ["Laptop B", "3.2 GHz", "2", "4 MB"]] },
    parts: [
      { type: "written", marks: 1, q: "State what is meant by a clock speed of 3.2 GHz.",
        points: [["3.2 billion (3 200 000 000) cycles per second", ["billion", "3 200 000 000", "3,200,000,000", "3200000000", "per second", "cycles"]]] },
      { type: "written", marks: 4, q: "Priya edits videos using software that carries out many tasks at the same time. Explain which laptop would be better for her.",
        points: [["Laptop A, because it has more cores", ["core"]], ["More cores can process more instructions at the same time (in parallel)", ["same time", "simultaneous", "parallel", "at once"]],
          ["Laptop A has a larger cache, so more frequently used data can be kept close to the CPU", ["cache"]],
          ["Laptop B's higher clock speed means more cycles per second for each core, but software that runs many tasks gains more from extra cores", ["clock", "ghz", "cycles"]]],
        tip: "‘Explain which’ questions need a choice <i>and</i> reasons linked to the scenario." },
      { type: "mc", marks: 1, q: "Which of these would <b>not</b> directly improve the performance of the CPU?",
        options: ["A higher clock speed", "More cores", "A larger cache", "A larger hard disk drive"], answer: 3,
        why: "Secondary storage capacity doesn't change how quickly the CPU processes instructions." },
    ],
  },
  {
    id: "1.1-embedded", spec: "1.1", level: 1,
    context: "A washing machine contains an embedded system.",
    parts: [
      { type: "written", marks: 2, q: "Define the term <b>embedded system</b>.",
        points: [["A computer system built into a larger device or machine", ["inside", "built into", "built in", "part of", "within", "larger"]], ["…that has a dedicated (single, specific) function", ["dedicated", "specific", "single", "one task", "one job", "particular"]]] },
      { type: "written", marks: 2, q: "Give <b>two</b> other examples of devices that contain an embedded system.",
        points: [["One valid example, e.g. microwave, dishwasher, traffic lights, central heating controller, car engine management system", ["microwave", "dishwasher", "traffic", "heating", "thermostat", "car", "fridge", "camera", "oven", "router"]], ["A second, different valid example", []]] },
      { type: "written", marks: 2, q: "Explain why the washing machine uses an embedded system rather than a general-purpose computer.",
        points: [["Cheaper to manufacture", ["cheap", "cost"]], ["Smaller, so it fits inside the device", ["small", "size", "fit"]], ["Uses less power", ["power", "energy"]], ["More reliable because it only does one job", ["reliab"]]] },
    ],
  },

  // --- 1.2 Memory and storage -----------------------------------------------------------
  {
    id: "1.2-primary", spec: "1.2", level: 1,
    parts: [
      { type: "multi", marks: 2, q: "Tick (✓) <b>two</b> statements that are true about RAM.",
        options: ["It is volatile", "It is non-volatile", "It holds the programs and data currently in use", "It stores the computer's boot-up instructions (BIOS)", "It is read-only"], answers: [0, 2],
        why: "RAM loses its contents when the power is off, and holds whatever is in use. The boot-up instructions are in ROM." },
      { type: "written", marks: 2, q: "State <b>two</b> differences between RAM and ROM.",
        points: [["RAM is volatile; ROM is non-volatile", ["volatile"]], ["RAM can be written to; ROM is read-only", ["read only", "read-only", "written", "write", "change", "edit"]],
          ["RAM holds programs and data in use; ROM holds the boot-up instructions (BIOS)", ["boot", "start", "bios"]], ["RAM usually has a much larger capacity than ROM", ["capacity", "larger", "bigger"]]] },
      { type: "written", marks: 3, q: "Explain how virtual memory is used when RAM is full.",
        points: [["Part of secondary storage (e.g. the hard drive) is used", ["secondary", "hard", "ssd", "disk", "storage"]], ["…as if it were extra RAM", ["as ram", "extra", "temporar", "as if"]],
          ["Data or programs not currently needed are moved from RAM to virtual memory", ["moved", "swap", "transfer", "paged", "not needed", "not in use"]],
          ["…and moved back when needed; this is slower because secondary storage is slower than RAM", ["slow"]]] },
    ],
  },
  {
    id: "1.2-secondary", spec: "1.2", level: 2,
    context: "A photographer stores thousands of high-resolution photos and takes some of them to clients' homes.",
    parts: [
      { type: "written", marks: 2, q: "Explain why computers need secondary storage.",
        points: [["RAM is volatile, so its contents are lost when the power is turned off", ["volatile", "lost", "power", "turned off", "switched off"]], ["Secondary storage is non-volatile, so files and programs are kept long term", ["non-volatile", "permanent", "long term", "keep", "save"]]] },
      { type: "mc", marks: 1, q: "Which device would be most suitable for carrying the photos to clients' homes?",
        options: ["Magnetic tape", "A portable solid state drive", "An internal magnetic hard disk drive", "ROM"], answer: 1,
        why: "A portable SSD is small, light, durable (no moving parts) and fast." },
      { type: "written", marks: 4, q: "For backups in her studio she is choosing between a magnetic hard disk drive (HDD) and a solid state drive (SSD). Compare the two devices.",
        points: [["HDDs are available with larger capacities", ["capacity", "larger", "more space"]], ["HDDs are cheaper per gigabyte", ["cheap", "cost", "price"]],
          ["SSDs are more durable because they have no moving parts", ["moving parts", "durab", "robust", "drop", "shock"]], ["SSDs are faster to read from and write to", ["fast", "speed", "quick"]]],
        tip: "‘Compare’ means say how the two are different: ‘HDDs are cheaper per GB <i>than</i> SSDs’, not just facts about one." },
    ],
  },
  {
    id: "1.2-units", spec: "1.2", level: 1,
    context: "OCR uses 1 kilobyte (KB) = 1000 bytes, 1 megabyte (MB) = 1000 KB and so on. Answers using 1024 are also accepted.",
    parts: [
      { type: "mc", marks: 1, q: "Which of these is the largest amount of data?",
        options: ["4000 kilobytes", "3 megabytes", "0.002 terabytes", "1 gigabyte"], answer: 2,
        why: "0.002 TB = 2 GB. 4000 KB is only 4 MB." },
      { type: "number", marks: 1, q: "A file is 3.5 MB. How many kilobytes is this?", answer: 3500, alt: [3584], unit: "KB" },
      { type: "number", marks: 3, q: "An image is 800 pixels wide and 600 pixels high, with a colour depth of 8 bits. Calculate its file size in kilobytes.",
        answer: 480, alt: [468.75], tol: 0.01, unit: "KB",
        working: ["800 × 600 × 8 (= 3 840 000 bits)", "÷ 8 to get bytes (= 480 000 bytes)"],
        why: "800 × 600 × 8 = 3 840 000 bits ÷ 8 = 480 000 bytes ÷ 1000 = 480 KB." },
    ],
  },
  {
    id: "1.2-number", spec: "1.2", level: 1,
    parts: [
      { type: "exact", marks: 1, q: "Convert the denary number 179 into 8-bit binary.", answers: ["10110011"], mono: true,
        why: "179 = 128 + 32 + 16 + 2 + 1 → 1011 0011." },
      { type: "exact", marks: 1, q: "Convert the binary number 0110 1110 into hexadecimal.", answers: ["6E"], mono: true,
        why: "0110 = 6 and 1110 = 14 = E, so 6E." },
      { type: "number", marks: 1, q: "Convert the hexadecimal number 3D into denary.", answer: 61,
        why: "3 × 16 + 13 = 61." },
      { type: "written", marks: 2, q: "Explain why programmers often use hexadecimal instead of binary.",
        points: [["Hex is shorter: each digit represents 4 bits (a nibble)", ["shorter", "fewer", "4 bits", "nibble", "compact"]], ["It is easier for people to read, remember and write", ["read", "remember", "easier", "understand"]], ["People are less likely to make mistakes", ["mistake", "error"]]] },
    ],
  },
  {
    id: "1.2-binary", spec: "1.2", level: 2,
    parts: [
      { type: "exact", marks: 2, q: "Add the binary numbers 0101 1011 and 0011 0110. Give your answer in 8-bit binary.", answers: ["10010001"], mono: true,
        why: "91 + 54 = 145, which is 1001 0001." },
      { type: "written", marks: 2, q: "Adding 1100 1000 and 0111 0000 causes an <b>overflow error</b>. Explain what this means.",
        points: [["The result is too large to fit in the number of bits available (8 bits)", ["too large", "too big", "more than 8", "9 bits", "255", "not enough bits", "fit"]], ["An extra carry bit is produced, which cannot be stored and is lost", ["carry", "extra bit", "lost", "ninth"]]] },
      { type: "exact", marks: 1, q: "Give the result of a 2-place left shift on 0001 0110.", answers: ["01011000"], mono: true,
        why: "Every bit moves two places left and zeros fill the gap: 0101 1000." },
      { type: "mc", marks: 1, q: "What effect does a 2-place left shift have on the value of a binary number?",
        options: ["It multiplies it by 2", "It multiplies it by 4", "It divides it by 4", "It adds 2"], answer: 1,
        why: "Each place left doubles the value, so two places multiply by 4 (22 → 88)." },
    ],
  },
  {
    id: "1.2-sound", spec: "1.2", level: 2,
    parts: [
      { type: "written", marks: 2, q: "Explain why Unicode is used instead of ASCII for websites that are used around the world.",
        points: [["Unicode uses more bits per character (e.g. 16 or 32) than ASCII (7 or 8)", ["bits", "16", "32"]], ["…so it can represent far more characters, including other alphabets and languages, and emoji", ["language", "alphabet", "emoji", "more characters", "symbol"]]] },
      { type: "number", marks: 3, q: "A sound is recorded for 10 seconds with a sample rate of 44 100 Hz and a bit depth of 16 bits. Calculate the file size in kilobytes.",
        answer: 882, alt: [861.33], tol: 0.5, unit: "KB",
        working: ["44 100 × 16 × 10 (= 7 056 000 bits)", "÷ 8 to get bytes (= 882 000 bytes)"],
        why: "44 100 × 16 × 10 = 7 056 000 bits ÷ 8 = 882 000 bytes ÷ 1000 = 882 KB." },
      { type: "written", marks: 2, q: "State <b>two</b> effects of increasing the sample rate.",
        points: [["The recording is closer to the original sound (better quality)", ["quality", "accurate", "closer", "original"]], ["The file size increases", ["file size", "larger", "bigger"]]] },
      { type: "written", marks: 2, q: "Describe the difference between lossy and lossless compression.",
        points: [["Lossy compression permanently removes some data", ["permanent", "remove", "lose", "delet", "lost"]], ["Lossless compression keeps all the data, so the original file can be restored exactly", ["restor", "original", "all the data", "no data"]]] },
    ],
  },

  // --- 1.3 Networks, connections and protocols ----------------------------------------------
  {
    id: "1.3-lan", spec: "1.3", level: 1,
    context: "A small school has 60 computers connected in a LAN with a star topology. The LAN is connected to the internet.",
    parts: [
      { type: "written", marks: 2, q: "Describe the difference between a LAN and a WAN.",
        points: [["A LAN covers a small geographical area, such as one building or site", ["small", "building", "site", "local"]], ["A WAN covers a large geographical area, often using infrastructure owned by other companies", ["large", "wide", "country", "third party", "leased", "telecom"]]] },
      { type: "mc", marks: 1, q: "Which device connects the school's LAN to the internet?",
        options: ["Switch", "Router", "Network interface controller (NIC)", "Wireless access point"], answer: 1,
        why: "A router forwards data between different networks, such as the LAN and the internet." },
      { type: "written", marks: 2, q: "Describe the role of the switch in the school's network.",
        points: [["It connects the devices on the LAN together", ["connect"]], ["It receives data and sends it only to the device it is meant for, using its MAC address", ["mac", "intended", "correct device", "destination", "only to"]]] },
      { type: "written", marks: 3, q: "State <b>three</b> factors that could affect the performance of the school's network.",
        points: [["Bandwidth", ["bandwidth"]], ["The number of users or devices using it at the same time", ["number of", "users", "devices"]], ["Wired or wireless connections / the type of cable", ["wired", "wireless", "cable", "media", "fibre"]], ["Interference or distance (for wireless)", ["interference", "distance", "walls"]], ["Errors and collisions causing data to be resent", ["error", "collision"]]] },
    ],
  },
  {
    id: "1.3-topology", spec: "1.3", level: 2,
    parts: [
      { type: "written", marks: 2, q: "Describe a <b>star</b> topology.",
        points: [["Every device is connected to a central switch", ["central", "switch", "hub", "middle"]], ["Each device has its own cable to the switch", ["own", "individual", "separate"]]] },
      { type: "written", marks: 4, q: "Compare a star topology with a mesh topology.",
        points: [["In a star, if one cable fails only that device is affected", ["one cable", "only that", "one device"]], ["In a star, if the central switch fails the whole network fails", ["switch fails", "central", "whole network"]],
          ["In a full mesh, every device is connected to every other device", ["every", "each other", "all other"]],
          ["A mesh is more fault tolerant (data can take another route) but needs more cabling, so costs more", ["another route", "fault", "more cable", "expensive", "cost"]]] },
      { type: "mc", marks: 1, q: "Which topology is the internet most like?",
        options: ["Star", "Mesh", "Bus", "Ring"], answer: 1,
        why: "Routers on the internet have many connections between them, so data has many possible routes." },
    ],
  },
  {
    id: "1.3-protocols", spec: "1.3", level: 1,
    parts: [
      { type: "mc", marks: 1, q: "Which protocol is used to send an email from a device to a mail server?",
        options: ["SMTP", "POP", "HTTP", "FTP"], answer: 0, why: "SMTP sends email. POP and IMAP collect it." },
      { type: "mc", marks: 1, q: "Which protocol lets emails be read on several devices because they stay stored on the server?",
        options: ["POP", "IMAP", "SMTP", "FTP"], answer: 1, why: "IMAP keeps messages on the server; POP downloads them and usually deletes them." },
      { type: "written", marks: 2, q: "Explain the difference between HTTP and HTTPS.",
        points: [["Both are used to transfer web pages between a web server and a browser", ["web", "page", "browser"]], ["HTTPS encrypts the data, so it can't be understood if it is intercepted", ["encrypt", "secure"]]] },
      { type: "written", marks: 2, q: "Give <b>two</b> advantages of dividing network protocols into layers.",
        points: [["Each layer can be changed without affecting the others", ["independ", "without affecting", "separately", "change one"]], ["It breaks a complex system into smaller, manageable parts", ["smaller", "manageable", "simpler", "complex"]],
          ["Different manufacturers' hardware and software can work together (standards)", ["standard", "manufactur", "compatib", "work together"]], ["Errors are easier to find and fix", ["error", "debug", "fault"]]] },
    ],
  },
  {
    id: "1.3-addressing", spec: "1.3", level: 2,
    parts: [
      { type: "written", marks: 2, q: "State <b>two</b> differences between an IP address and a MAC address.",
        points: [["An IP address identifies a device on a network or the internet; a MAC address identifies the network hardware (NIC)", ["nic", "hardware", "network card", "interface"]],
          ["An IP address can change; a MAC address is fixed when the device is made", ["change", "fixed", "permanent", "manufactur", "assigned"]],
          ["An IPv4 address is 32 bits written as four denary numbers; a MAC address is 48 bits written in hex", ["32", "48", "hex", "denary"]]] },
      { type: "written", marks: 3, q: "Describe how the Domain Name System (DNS) is used when someone types a web address into a browser.",
        points: [["The browser sends the domain name to a DNS server", ["dns server", "send", "request"]], ["The DNS server looks up the matching IP address", ["look", "ip address", "match", "find"]],
          ["If it doesn't have it, it passes the request on to another DNS server", ["another", "higher", "pass"]], ["The IP address is returned to the browser, which then contacts the web server", ["return", "sent back", "web server", "contact"]]] },
      { type: "written", marks: 2, q: "Give <b>one</b> advantage and <b>one</b> disadvantage of storing files in the cloud.",
        points: [["Advantage, e.g. files can be reached from anywhere on any device; automatic backups; storage is easy to increase; no hardware to buy or maintain", ["anywhere", "any device", "backup", "back up", "increase", "maintain"]],
          ["Disadvantage, e.g. needs an internet connection; a third party controls the security of the data; ongoing subscription costs", ["internet connection", "no internet", "offline", "third party", "subscription", "security", "provider"]]] },
    ],
  },

  // --- 1.4 Network security ---------------------------------------------------------------
  {
    id: "1.4-phishing", spec: "1.4", level: 1,
    context: "Staff at a hospital receive an email that appears to come from the IT department. It asks them to confirm their password by clicking a link.",
    parts: [
      { type: "mc", marks: 1, q: "What type of attack is this?",
        options: ["Brute-force attack", "Phishing", "Denial of service", "SQL injection"], answer: 1,
        why: "Phishing uses fake messages that look genuine to trick people into giving away details." },
      { type: "written", marks: 2, q: "Explain why this attack might succeed.",
        points: [["The email looks genuine and seems to come from a trusted source", ["genuine", "trusted", "real", "legitimate", "official"]], ["It targets people rather than computers (social engineering): staff may be busy or worried about getting into trouble", ["people", "human", "social", "rush", "hurry", "urgent", "trick"]]] },
      { type: "written", marks: 3, q: "Describe <b>three</b> ways the hospital could reduce the risk of attacks like this succeeding.",
        points: [["Train staff to recognise phishing emails", ["train", "educat", "aware"]], ["Use email filters to block suspicious messages", ["filter", "spam", "block"]],
          ["Use two-factor authentication, so a stolen password isn't enough on its own", ["two-factor", "2fa", "two factor", "multi-factor"]],
          ["Have a policy that IT never asks for passwords, and tell staff how to check", ["never ask", "policy", "check", "verify"]], ["Use anti-malware software and firewalls to block malicious links", ["anti", "firewall", "malware"]]] },
    ],
  },
  {
    id: "1.4-attacks", spec: "1.4", level: 1,
    parts: [
      { type: "written", marks: 2, q: "Describe what happens in a <b>brute-force attack</b>.",
        points: [["Every possible combination (or a huge list of common passwords) is tried", ["every", "all possible", "combination", "many", "repeated", "list"]], ["…using automated software, until the right password is found", ["automat", "software", "program", "guess"]]] },
      { type: "written", marks: 2, q: "Give <b>two</b> ways a website can protect accounts from brute-force attacks.",
        points: [["Lock the account after a number of failed attempts", ["lock", "attempts", "limit"]], ["Require strong, long passwords", ["strong", "long", "complex", "character"]], ["Use CAPTCHA or two-factor authentication", ["captcha", "two-factor", "2fa"]], ["Add a delay between login attempts", ["delay", "wait"]]] },
      { type: "written", marks: 2, q: "Describe what happens in a <b>denial of service (DoS)</b> attack.",
        points: [["A server is flooded with huge numbers of requests", ["flood", "request", "traffic", "overload"]], ["…so it can't respond to genuine users and the service becomes slow or unavailable", ["genuine", "real users", "unavailable", "crash", "slow", "cannot respond", "can't respond"]]] },
    ],
  },
  {
    id: "1.4-sql", spec: "1.4", level: 2,
    context: "An online shop's login page passes whatever the user types straight into an SQL query.",
    parts: [
      { type: "written", marks: 2, q: "Explain how an SQL injection attack could be carried out on this page.",
        points: [["The attacker types SQL code into an input box such as the username field", ["input", "form", "box", "field", "typed", "enter"]], ["The database runs the code, so the attacker can view, change or delete data, or bypass the login", ["database", "view", "delete", "change", "bypass", "run", "execut"]]] },
      { type: "written", marks: 2, q: "State <b>two</b> ways the programmer could prevent SQL injection.",
        points: [["Validate or sanitise inputs, e.g. reject special characters such as quotes", ["validat", "sanitis", "sanitiz", "special character", "quote"]], ["Use parameterised queries (prepared statements)", ["parameter", "prepared"]],
          ["Limit the database permissions of the account the website uses", ["permission", "access level", "privilege"]], ["Use penetration testing to find the weakness first", ["penetration"]]] },
      { type: "mc", marks: 1, q: "Which type of malware pretends to be useful software?",
        options: ["Virus", "Worm", "Trojan", "Spyware"], answer: 2, why: "A trojan looks like something wanted, so users install it themselves." },
      { type: "written", marks: 2, q: "Describe how ransomware affects a victim.",
        points: [["It encrypts the victim's files (or locks them out of their computer)", ["encrypt", "lock"]], ["It demands a payment to decrypt them", ["pay", "ransom", "money", "demand"]]] },
    ],
  },
  {
    id: "1.4-prevention", spec: "1.4", level: 1,
    parts: [
      { type: "written", marks: 2, q: "Describe how a firewall protects a network.",
        points: [["It monitors incoming and outgoing traffic", ["monitor", "traffic", "incoming", "outgoing", "packet"]], ["It blocks traffic that doesn't meet a set of rules", ["block", "rules", "unauthori", "filter"]]] },
      { type: "written", marks: 2, q: "Explain why a company might pay for penetration testing.",
        points: [["Authorised people carry out a simulated attack on the system", ["authori", "simulat", "ethical", "hack", "attack"]], ["…to find weaknesses so they can be fixed before real attackers exploit them", ["weak", "vulnerab", "fix", "before"]]] },
      { type: "written", marks: 2, q: "Explain how user access levels help keep data secure.",
        points: [["Each user can only access the files and data they need", ["only", "need", "certain", "specific", "restrict"]], ["This limits the damage if an account is misused, and stops accidental or deliberate changes to sensitive data", ["damage", "accident", "deliberate", "sensitive", "change", "delete"]]] },
      { type: "mc", marks: 1, q: "Which method makes intercepted data unreadable without a key?",
        options: ["Firewall", "Encryption", "Anti-malware software", "Physical security"], answer: 1 },
    ],
  },

  // --- 1.5 Systems software ---------------------------------------------------------------
  {
    id: "1.5-os", spec: "1.5", level: 1,
    parts: [
      { type: "multi", marks: 2, q: "Tick (✓) <b>two</b> functions of an operating system.",
        options: ["Memory management", "Compressing image files", "Peripheral management", "Defragmenting the hard disk", "Translating source code into machine code"], answers: [0, 2],
        why: "Compression and defragmentation are utility software; translating code is done by a translator." },
      { type: "written", marks: 3, q: "Describe how the operating system manages memory so that several programs can run at once (multitasking).",
        points: [["Moves programs and data into RAM when they are needed, and out when they are not", ["move", "load", "ram", "remove"]], ["Allocates each program its own area of memory", ["allocat", "divid", "share", "space"]],
          ["Stops programs from overwriting each other's memory", ["overwrit", "each other", "interfer", "protect"]], ["Uses virtual memory when RAM is full", ["virtual"]],
          ["Gives each process turns on the CPU so they appear to run at the same time", ["schedul", "processor time", "cpu time", "turns", "same time"]]] },
      { type: "written", marks: 2, q: "Explain why an operating system needs device drivers.",
        points: [["A driver translates instructions between the operating system and a hardware device", ["translat", "convert", "communicat", "instructions"]], ["Every device works differently, so the OS doesn't need to know how each one works, and new devices can be added", ["different", "every device", "new", "each device", "specific"]]] },
    ],
  },
  {
    id: "1.5-users", spec: "1.5", level: 1,
    parts: [
      { type: "written", marks: 3, q: "Describe <b>three</b> ways an operating system manages users.",
        points: [["Users log in with a username and password (authentication)", ["log", "password", "username", "authentic"]], ["Access rights control which files and programs each user can use", ["access", "permission", "rights"]],
          ["Accounts can be created, changed and deleted", ["create", "account", "delete"]], ["Each user's files and settings are kept separate", ["separate", "settings", "own", "personal"]]] },
      { type: "written", marks: 2, q: "State <b>two</b> features of file management in an operating system.",
        points: [["Naming and renaming files", ["name"]], ["Organising files into folders (directories)", ["folder", "director", "organis", "hierarch"]], ["Moving, copying, saving and deleting files", ["move", "copy", "delete", "save"]], ["Setting file permissions", ["permission", "access"]]] },
      { type: "mc", marks: 1, q: "Which user interface is most suitable for a network technician who needs to run scripts and type commands quickly?",
        options: ["Graphical user interface (GUI)", "Command-line interface", "Touch screen interface", "Voice interface"], answer: 1 },
    ],
  },
  {
    id: "1.5-utilities", spec: "1.5", level: 2,
    context: "A student's laptop has become slow at opening files stored on its magnetic hard disk drive.",
    parts: [
      { type: "written", marks: 3, q: "Explain how defragmentation could make the laptop quicker at opening files.",
        points: [["Over time, files are split into fragments stored in different places on the disk", ["fragment", "split", "scatter", "different places", "pieces"]], ["Defragmentation moves the fragments so each file is stored together", ["together", "contiguous", "next to", "reorganis", "rearrang"]],
          ["Free space is grouped together too", ["free space"]], ["The read/write head moves less, so files are read more quickly", ["head", "moves less", "less movement", "quicker", "faster"]]] },
      { type: "written", marks: 2, q: "Explain why a solid state drive should <b>not</b> be defragmented.",
        points: [["An SSD can reach any location equally quickly (no moving parts), so there is no speed benefit", ["no moving", "moving parts", "no benefit", "equally", "same speed"]], ["Each write wears it out a little, so defragmenting shortens its life", ["limited", "write", "lifespan", "wear"]]] },
      { type: "written", marks: 2, q: "Describe the purpose of compression software.",
        points: [["It reduces the size of files", ["reduc", "smaller", "size"]], ["…so they take up less storage space and are quicker to send", ["storage", "space", "faster", "quicker", "transmit", "send", "upload", "download"]]] },
      { type: "mc", marks: 1, q: "Which utility scrambles data so it can only be read with the correct key?",
        options: ["Defragmentation software", "Compression software", "Encryption software", "Backup software"], answer: 2 },
    ],
  },

  // --- 1.6 Ethical, legal, cultural and environmental impact --------------------------------
  {
    id: "1.6-law", spec: "1.6", level: 1,
    parts: [
      { type: "mc", marks: 1, q: "Which law makes it illegal to gain unauthorised access to a computer system?",
        options: ["Data Protection Act 2018", "Computer Misuse Act 1990", "Copyright, Designs and Patents Act 1988", "Freedom of Information Act 2000"], answer: 1 },
      { type: "written", marks: 3, q: "A company stores its customers' personal data. Describe <b>three</b> principles of the Data Protection Act 2018 that it must follow.",
        points: [["Use data fairly, lawfully and transparently", ["fair", "lawful", "transparent"]], ["Use it only for specified, explicit purposes", ["purpose", "specific", "explicit"]],
          ["Only collect data that is adequate, relevant and necessary", ["relevant", "necessary", "limited", "adequate"]], ["Keep it accurate and up to date", ["accura", "up to date"]],
          ["Keep it no longer than necessary", ["no longer", "longer than", "delete"]], ["Keep it secure", ["secur", "protect", "safe"]]] },
      { type: "written", marks: 2, q: "A student copies a song and shares it online without permission. Identify the law they have broken and explain why.",
        points: [["Copyright, Designs and Patents Act 1988", ["copyright"]], ["The song is someone else's work, and it has been copied and shared without the owner's permission", ["permission", "owner", "without", "intellectual", "creator", "artist"]]] },
    ],
  },
  {
    id: "1.6-licences", spec: "1.6", level: 2,
    parts: [
      { type: "written", marks: 4, q: "A school is deciding whether to use open source or proprietary software. Discuss the advantages and disadvantages of each.",
        points: [["Open source software is usually free", ["free", "no cost"]], ["With open source, the source code can be viewed and changed to suit the school", ["source code", "modif", "adapt", "change", "edit"]],
          ["Proprietary software usually comes with official support and regular updates, and is well tested", ["support", "update", "tested", "help"]],
          ["Proprietary software costs money (licence fees) and its code can't be changed", ["cost", "licen", "pay", "cannot", "can't"]], ["Open source may rely on a community for support", ["community", "less support"]]],
        tip: "In ‘discuss’ questions, cover both options and both sides to reach the top marks." },
      { type: "mc", marks: 1, q: "What is distributed with open source software?",
        options: ["Only the compiled program", "The source code", "A paid licence key", "A guarantee of support"], answer: 1 },
    ],
  },
  {
    id: "1.6-impact", spec: "1.6", level: 2,
    parts: [
      { type: "written", marks: 4, q: "Discuss the environmental impact of people replacing their smartphones every year.",
        points: [["Making phones uses raw materials, including rare metals that have to be mined", ["raw", "metal", "mined", "mining", "resource", "material"]], ["Manufacturing, shipping and charging use energy, often from fossil fuels", ["energy", "electricity", "fossil", "carbon", "co2"]],
          ["Old phones become e-waste, which may go to landfill or be shipped abroad", ["waste", "landfill", "dump"]], ["Toxic chemicals can leak into soil and water", ["toxic", "chemical", "harm", "pollut"]],
          ["Recycling, refurbishing or donating phones reduces the impact", ["recycl", "refurb", "donat", "reuse"]]] },
      { type: "written", marks: 2, q: "Give <b>two</b> reasons why some people are on the wrong side of the ‘digital divide’.",
        points: [["They can't afford devices or internet access", ["afford", "cost", "money", "expensive"]], ["They live somewhere with a poor or no internet connection", ["rural", "area", "signal", "connection", "broadband"]], ["They lack the skills or confidence to use technology", ["skill", "older", "elderly", "confiden", "knowledge"]]] },
      { type: "written", marks: 2, q: "A shop installs cameras with facial recognition. Describe <b>two</b> privacy concerns.",
        points: [["People are recorded and identified without their consent", ["consent", "permission", "without knowing"]], ["The data could be kept for a long time, shared, sold or hacked", ["stored", "kept", "shared", "hack", "sold", "leak"]],
          ["People could be wrongly identified", ["wrong", "false", "mistak"]], ["People's movements and habits could be tracked", ["track", "movement", "habit", "monitor"]]] },
    ],
  },

  // --- 2.1 Algorithms ------------------------------------------------------------------------
  {
    id: "2.1-thinking", spec: "2.1", level: 1,
    parts: [
      { type: "written", marks: 2, q: "Define the term <b>abstraction</b>.",
        points: [["Removing or hiding unnecessary details", ["remov", "ignor", "unnecessary", "irrelevant", "hide", "hiding"]], ["…to focus on the parts of the problem that matter", ["important", "relevant", "focus", "key", "matter"]]] },
      { type: "written", marks: 2, q: "Explain how <b>decomposition</b> could help a team write a quiz app.",
        points: [["The problem is broken down into smaller parts, e.g. questions, scoring and login", ["break", "smaller", "sub", "parts", "module"]], ["Each part can be written and tested separately, or by different people, which makes it easier to manage", ["separately", "different people", "team", "easier", "manage", "test"]]] },
      { type: "mc", marks: 1, q: "Which of these is an example of abstraction?",
        options: ["Splitting a game into levels, menus and scoring", "A Tube map that shows the stations but not the real distances between them", "Testing a program with boundary data", "Writing a sub program to calculate a total"], answer: 1,
        why: "The map leaves out detail travellers don't need. Splitting a game into parts is decomposition." },
    ],
  },
  {
    id: "2.1-search", spec: "2.1", level: 1,
    context: "A sorted list of 8 numbers is stored in positions 0 to 7:",
    table: { head: ["Position", "0", "1", "2", "3", "4", "5", "6", "7"], rows: [["Value", "3", "8", "12", "19", "25", "31", "40", "47"]] },
    parts: [
      { type: "written", marks: 1, q: "State the condition that must be true for a binary search to be used.",
        points: [["The data must be sorted (in order)", ["sort", "order"]]] },
      { type: "mc", marks: 1, q: "A binary search for 31 checks the item at position (first + last) DIV 2. Which value is checked first?",
        options: ["3", "19", "25", "47"], answer: 1, why: "(0 + 7) DIV 2 = 3, and position 3 holds 19." },
      { type: "mc", marks: 1, q: "31 is bigger than 19, so the search continues in positions 4 to 7. Which value is checked next?",
        options: ["25", "31", "40", "47"], answer: 1, why: "(4 + 7) DIV 2 = 5, and position 5 holds 31: found." },
      { type: "written", marks: 2, q: "Give <b>one</b> advantage and <b>one</b> disadvantage of a linear search compared with a binary search.",
        points: [["Advantage: it works on unsorted data (and is simpler to program)", ["unsorted", "not sorted", "any order", "simple", "easier"]], ["Disadvantage: it is slower for large lists because more items may be checked", ["slow", "longer", "more comparisons", "large", "inefficient"]]] },
    ],
  },
  {
    id: "2.1-sort", spec: "2.1", level: 2,
    context: "A list contains: <b>7, 3, 9, 1, 5</b>",
    parts: [
      { type: "exact", marks: 2, q: "Show the list after the <b>first pass</b> of a bubble sort into ascending order.", answers: ["3,7,1,5,9"], norm: "list", placeholder: "e.g. 1, 2, 3, 4, 5",
        why: "7 and 3 swap, 7 and 9 stay, 9 and 1 swap, 9 and 5 swap: 3, 7, 1, 5, 9." },
      { type: "number", marks: 1, q: "How many swaps were made during that first pass?", answer: 3 },
      { type: "written", marks: 4, q: "Describe how a <b>merge sort</b> would sort the list.",
        points: [["The list is repeatedly split in half until each sub-list has one item", ["split", "divid", "half", "one item", "single"]], ["Pairs of sub-lists are merged back together", ["merg", "combin"]],
          ["Items are compared as they are merged so each new list is in order", ["compar", "order"]], ["This repeats until there is one sorted list: 1, 3, 5, 7, 9", ["one list", "until", "1, 3, 5, 7, 9", "sorted list"]]] },
      { type: "mc", marks: 1, q: "Which sort builds up a sorted section by inserting each item into its correct place?",
        options: ["Bubble sort", "Merge sort", "Insertion sort", "Binary sort"], answer: 2 },
    ],
  },
  {
    id: "2.1-trace", spec: "2.1", level: 1,
    code: `total = 0
for i = 1 to 4
    if i MOD 2 == 0 then
        total = total + i
    endif
next i
print(total)`,
    parts: [
      { type: "number", marks: 1, q: "State the output of the algorithm.", answer: 6, why: "Only i = 2 and i = 4 are even, so total = 2 + 4 = 6." },
      { type: "mc", marks: 1, q: "What would be output if the first line was changed to <code class=\"inline\">total = 10</code>?",
        options: ["6", "10", "16", "20"], answer: 2 },
      { type: "written", marks: 3, q: "A program asks for the length and width of a room and displays its area. Identify the input, process and output.",
        points: [["Input: the length and the width", ["length", "width", "input"]], ["Process: multiply the length by the width", ["multipl", "×", "*", "times"]], ["Output: display the area", ["output", "display", "area", "print"]]] },
    ],
  },

  // --- 2.2 Programming fundamentals -------------------------------------------------------------
  {
    id: "2.2-types", spec: "2.2", level: 1,
    parts: [
      { type: "written", marks: 2, q: "State the most suitable data type for a <b>phone number</b>, and explain why.",
        points: [["String", ["string", "str"]], ["A leading zero would be lost if it were stored as an integer (and no calculations are done on it; it may contain + or spaces)", ["zero", "calculat", "space", "+"]]] },
      { type: "exact", marks: 1, q: "State the most suitable data type for the price of a cinema ticket, e.g. 8.75.", answers: ["REAL", "FLOAT"], placeholder: "Data type" },
      { type: "exact", marks: 1, q: "State the most suitable data type for whether a seat is booked or not.", answers: ["BOOLEAN", "BOOL"], placeholder: "Data type" },
      { type: "number", marks: 1, q: "What is the value of <code class=\"inline\">17 MOD 5</code>?", answer: 2, why: "17 ÷ 5 = 3 remainder 2. MOD gives the remainder." },
      { type: "number", marks: 1, q: "What is the value of <code class=\"inline\">17 DIV 5</code>?", answer: 3, why: "DIV gives the whole number part of the division." },
      { type: "number", marks: 1, q: "What is the value of <code class=\"inline\">2 ^ 5</code>?", answer: 32 },
    ],
  },
  {
    id: "2.2-delivery", spec: "2.2", level: 1,
    code: `const VAT = 0.2
price = input("Enter price")
price = float(price)
total = price + price * VAT
if total > 100 then
    print("Free delivery")
else
    print("Delivery: £4.99")
endif`,
    parts: [
      { type: "written", marks: 1, q: "Identify the constant in the program.", points: [["VAT", ["vat"]]] },
      { type: "written", marks: 2, q: "Explain why VAT has been declared as a constant rather than a variable.",
        points: [["Its value doesn't change while the program runs", ["not change", "doesn't change", "does not change", "fixed", "same"]], ["It can't be changed by mistake, and only needs updating in one place", ["mistake", "accident", "one place", "once", "update"]]] },
      { type: "written", marks: 2, q: "Explain why the program uses <code class=\"inline\">float(price)</code>.",
        points: [["input() returns a string", ["string", "text"]], ["It must be converted (cast) to a real number before it can be used in a calculation", ["calculat", "convert", "cast", "decimal", "number", "maths"]]] },
      { type: "mc", marks: 1, q: "What is output if the user enters 90?",
        options: ["Free delivery", "Delivery: £4.99", "108", "Nothing"], answer: 0, why: "90 + 90 × 0.2 = 108, which is more than 100." },
      { type: "mc", marks: 1, q: "Which programming construct does the if statement use?",
        options: ["Sequence", "Selection", "Iteration", "Recursion"], answer: 1 },
    ],
  },
  {
    id: "2.2-loops", spec: "2.2", level: 2,
    code: `word = "COMPUTER"`,
    parts: [
      { type: "written", marks: 2, q: "Describe the difference between count-controlled and condition-controlled iteration.",
        points: [["Count-controlled repeats a set number of times (e.g. a for loop)", ["set number", "fixed", "number of times", "for loop"]], ["Condition-controlled repeats until (or while) a condition is met, so the number of repeats may not be known (e.g. a while loop)", ["condition", "until", "while", "not known"]]] },
      { type: "exact", marks: 1, q: "What is returned by <code class=\"inline\">word.substring(2, 3)</code>? (OCR Exam Reference Language: start at position 2 and take 3 characters.)", answers: ["MPU"], mono: true,
        why: "Positions start at 0: C(0) O(1) M(2) P(3) U(4), so three characters from position 2 are MPU." },
      { type: "number", marks: 1, q: "What is returned by <code class=\"inline\">word.length</code>?", answer: 8 },
      { type: "written", code: true, marks: 4, q: "Write an algorithm that asks the user for a password and keeps asking until they enter one that is at least 8 characters long. It should then output “Accepted”.",
        points: [["Asks the user to input a password", ["input"]], ["Uses a loop that repeats (while / do … until)", ["while", "until", "loop", "do"]],
          ["Checks the length is at least 8 (≥ 8 to stop, or < 8 to repeat)", [">=", "< 8", "<8", "length", "len("]], ["Outputs “Accepted” once the loop ends", ["accepted"]]],
        model: `password = input("Enter a password")
while password.length < 8
    password = input("Too short – try again")
endwhile
print("Accepted")` },
    ],
  },
  {
    id: "2.2-arrays", spec: "2.2", level: 2,
    code: `array scores = [12, 5, 18, 9, 14]`,
    parts: [
      { type: "number", marks: 1, q: "What is the value of <code class=\"inline\">scores[2]</code>?", answer: 18, why: "Arrays start at 0, so scores[2] is the third item." },
      { type: "written", code: true, marks: 4, q: "Write a function called <code class=\"inline\">highest</code> that takes the array as a parameter and returns the largest value in it.",
        points: [["Defines a function with a parameter", ["function", "def "]], ["Sets a starting value, e.g. the first item", ["[0]", "= 0"]],
          ["Loops through every item in the array", ["for", "while"]], ["Compares each item with the largest so far and replaces it if bigger", [">", "if"]], ["Returns the largest value", ["return"]]],
        model: `function highest(nums)
    biggest = nums[0]
    for i = 1 to nums.length - 1
        if nums[i] > biggest then
            biggest = nums[i]
        endif
    next i
    return biggest
endfunction` },
      { type: "written", marks: 2, q: "Give <b>two</b> benefits of using sub programs.",
        points: [["The code can be reused, called as many times as needed", ["reuse", "re-use", "called", "again", "many times"]], ["The program is easier to read, test, debug and maintain", ["read", "maintain", "test", "debug", "easier"]], ["Different people can work on different sub programs", ["team", "different people", "decompos"]]] },
      { type: "written", marks: 2, q: "Describe the difference between a function and a procedure.",
        points: [["A function returns a value", ["return"]], ["A procedure does not return a value; it just carries out a task", ["does not return", "doesn't return", "no value", "not return"]]] },
    ],
  },
  {
    id: "2.2-sql", spec: "2.2", level: 2,
    context: "A club stores its members in a table called <b>Members</b>.",
    table: { head: ["MemberID", "Name", "Age", "Town"], rows: [["M1", "Aisha", "15", "Leeds"], ["M2", "Ben", "17", "York"], ["M3", "Chloe", "16", "Leeds"], ["M4", "Dev", "18", "Leeds"], ["M5", "Ella", "14", "York"]] },
    parts: [
      { type: "written", code: true, marks: 3, q: "Write an SQL statement to show the <b>Name</b> and <b>Town</b> of every member aged over 16.",
        points: [["SELECT Name, Town", ["select name", "select town"]], ["FROM Members", ["from members"]], ["WHERE Age > 16", ["where", "> 16", ">16"]]],
        model: `SELECT Name, Town
FROM Members
WHERE Age > 16` },
      { type: "number", marks: 1, q: "How many records are returned by <code class=\"inline\">SELECT * FROM Members WHERE Town = \"Leeds\"</code>?", answer: 3 },
      { type: "written", marks: 2, q: "Explain why a record is a good way to store the data about one member.",
        points: [["It keeps several related items (fields) together", ["related", "together", "field", "group"]], ["The fields can have different data types", ["different data type", "types", "different types"]]] },
      { type: "written", code: true, marks: 3, q: "Write code that opens a text file called members.txt, writes the line <code class=\"inline\">Aisha,15,Leeds</code> to it, and closes it.",
        points: [["Opens the file", ["open"]], ["Writes the line to the file", ["write"]], ["Closes the file", ["close"]]],
        model: `memberFile = open("members.txt")
memberFile.writeLine("Aisha,15,Leeds")
memberFile.close()` },
    ],
  },

  // --- 2.3 Producing robust programs ------------------------------------------------------------
  {
    id: "2.3-validation", spec: "2.3", level: 1,
    context: "A cinema booking system asks users for their age. It must be a whole number from 12 to 99.",
    parts: [
      { type: "written", marks: 2, q: "Describe <b>two</b> validation checks that could be used on the age.",
        points: [["Range check: between 12 and 99", ["range"]], ["Type check: must be a whole number (integer)", ["type", "integer", "whole number"]], ["Presence check: can't be left blank", ["presence", "blank", "empty"]], ["Length check: one or two digits", ["length"]]] },
      { type: "mc", marks: 1, q: "What type of test data is <b>99</b>?", options: ["Normal", "Boundary", "Invalid", "Erroneous"], answer: 1, why: "99 is the largest value that should be accepted." },
      { type: "mc", marks: 1, q: "What type of test data is <b>150</b>?", options: ["Normal", "Boundary", "Invalid", "Erroneous"], answer: 2, why: "It's the right data type, but outside the allowed range." },
      { type: "mc", marks: 1, q: "What type of test data is <b>“twelve”</b>?", options: ["Normal", "Boundary", "Invalid", "Erroneous"], answer: 3, why: "It's the wrong data type: text instead of a number." },
      { type: "written", marks: 2, q: "Explain why authentication is part of defensive design.",
        points: [["It confirms a user is who they say they are, e.g. with a username and password", ["identity", "who", "username", "password", "confirm"]], ["It stops unauthorised people using or misusing the system", ["unauthori", "prevent", "stop", "misuse", "access"]]] },
    ],
  },
  {
    id: "2.3-maintain", spec: "2.3", level: 1,
    code: `// Should print the average of three marks
average = mark1 + mark2 + mark3 / 3
print(average)`,
    parts: [
      { type: "written", marks: 3, q: "Give <b>three</b> ways a programmer can make their code easier to maintain.",
        points: [["Comments that explain the code", ["comment"]], ["Meaningful names for variables and sub programs", ["name", "meaningful", "descriptive"]], ["Indentation", ["indent"]], ["Using sub programs", ["sub program", "subprogram", "function", "procedure"]], ["Using constants", ["constant"]]] },
      { type: "written", marks: 2, q: "Describe the difference between a syntax error and a logic error.",
        points: [["A syntax error breaks the rules of the language, so the program can't be translated or run", ["rules", "grammar", "won't run", "will not run", "not run", "translat", "compile"]], ["A logic error lets the program run, but it gives the wrong result", ["runs", "wrong", "unexpected", "incorrect"]]] },
      { type: "mc", marks: 1, q: "What type of error is in the program above?", options: ["Syntax error", "Logic error", "No error"], answer: 1,
        why: "It runs, but only mark3 is divided by 3, because division happens before addition." },
      { type: "written", code: true, marks: 1, q: "Write the corrected line.", points: [["average = (mark1 + mark2 + mark3) / 3", ["("]]] },
    ],
  },
  {
    id: "2.3-testing", spec: "2.3", level: 2,
    parts: [
      { type: "written", marks: 2, q: "Describe the difference between iterative testing and final (terminal) testing.",
        points: [["Iterative testing happens during development, testing each part as it is written", ["during", "each part", "module", "as it", "develop"]], ["Final testing happens at the end, testing the whole program against the requirements", ["end", "whole", "complete", "requirement", "finished"]]] },
      { type: "written", marks: 2, q: "Explain why a program should be tested with boundary data.",
        points: [["It checks values at the edges of the allowed range", ["edge", "limit", "boundary", "either side"]], ["Mistakes are common at the boundaries, e.g. using < instead of <=", ["<=", "often", "common", "off by one", "mistake"]]] },
      { type: "written", marks: 3, q: "A program accepts a test score from 0 to 100. Give one <b>normal</b>, one <b>boundary</b> and one <b>erroneous</b> test value.",
        points: [["Normal: a whole number between 1 and 99, e.g. 50", ["normal"]], ["Boundary: 0 or 100", ["boundary", "0", "100"]], ["Erroneous: the wrong data type, e.g. “ten”", ["erroneous", "ten", "abc", "text", "string"]]] },
    ],
  },

  // --- 2.4 Boolean logic ----------------------------------------------------------------------
  {
    id: "2.4-gates", spec: "2.4", level: 1,
    parts: [
      { type: "mc", marks: 1, q: "What is the output of an AND gate when A = 1 and B = 0?", options: ["0", "1"], answer: 0, why: "AND only outputs 1 when both inputs are 1." },
      { type: "exact", marks: 2, q: "Complete the truth table for <b>Q = NOT (A OR B)</b>. Give the four outputs in order for A B = 00, 01, 10, 11.", answers: ["1000"], norm: "rows", mono: true, placeholder: "e.g. 0110",
        why: "A OR B is 0 only when both inputs are 0, so NOT gives 1, 0, 0, 0." },
      { type: "written", marks: 2, q: "An alarm (Q) sounds if the door is open (A) <b>and</b> the alarm is set (B), <b>or</b> if the panic button is pressed (C). Write a Boolean expression for Q.",
        points: [["A AND B", ["a and b", "a ∧ b"]], ["… OR C", ["or c", "∨ c"]]], model: "Q = (A AND B) OR C" },
    ],
  },
  {
    id: "2.4-tables", spec: "2.4", level: 2,
    parts: [
      { type: "exact", marks: 2, q: "Complete the truth table for <b>Q = (NOT A) AND B</b>. Give the four outputs in order for A B = 00, 01, 10, 11.", answers: ["0100"], norm: "rows", mono: true, placeholder: "e.g. 0110",
        why: "Q is 1 only when A is 0 and B is 1." },
      { type: "exact", marks: 4, q: "Complete the truth table for <b>Q = (A OR B) AND NOT C</b>. Give the eight outputs in order for A B C = 000, 001, 010, 011, 100, 101, 110, 111.", answers: ["00101010"], norm: "rows", mono: true, placeholder: "8 digits",
        why: "Q is 1 when at least one of A and B is 1 and C is 0: rows 010, 100 and 110." },
      { type: "mc", marks: 1, q: "How many rows does a truth table with three inputs need?", options: ["3", "6", "8", "9"], answer: 2, why: "2 × 2 × 2 = 8 combinations." },
      { type: "mc", marks: 1, q: "What is the output of <b>NOT (1 AND 1)</b>?", options: ["0", "1"], answer: 0 },
    ],
  },

  // --- 2.5 Programming languages and IDEs --------------------------------------------------------
  {
    id: "2.5-translators", spec: "2.5", level: 2,
    parts: [
      { type: "written", marks: 2, q: "Give <b>two</b> reasons why most programs are written in high-level languages.",
        points: [["Easier to read, write and understand, because they are closer to English", ["english", "read", "understand", "easier"]], ["Easier to find and fix errors", ["debug", "error", "fix"]],
          ["Portable: the same code can run on different types of processor once translated", ["portable", "different", "processor", "machine", "hardware"]], ["One statement does the work of many machine code instructions, so programs are quicker to write", ["quicker", "faster to write", "many instructions", "one line"]]] },
      { type: "written", marks: 2, q: "Give <b>two</b> reasons why a programmer might use a low-level language.",
        points: [["Direct control of the hardware, e.g. memory and registers", ["hardware", "control", "memory", "register"]], ["Programs can run faster and use less memory", ["fast", "efficient", "less memory", "smaller"]], ["Useful for embedded systems and device drivers", ["embedded", "driver"]]] },
      { type: "written", marks: 4, q: "Compare a compiler with an interpreter.",
        points: [["A compiler translates the whole program in one go", ["whole", "all at once", "entire", "one go"]], ["An interpreter translates and runs one line at a time", ["line by line", "one line", "each line", "line at a time"]],
          ["A compiler produces an executable file, so the program can run again without being translated", ["executable", "exe", "file", "again"]],
          ["An interpreter stops at the first error, which helps debugging; a compiler reports all the errors at the end", ["stops", "first error", "all errors", "report", "debug"]],
          ["Compiled programs run faster; interpreted programs need the interpreter every time they run", ["faster", "each time", "every time"]]] },
      { type: "mc", marks: 1, q: "Which translator converts assembly language into machine code?", options: ["Compiler", "Interpreter", "Assembler", "Linker"], answer: 2 },
    ],
  },
  {
    id: "2.5-ide", spec: "2.5", level: 1,
    context: "Sam is writing a Python program in an IDE.",
    parts: [
      { type: "written", marks: 3, q: "Describe <b>three</b> features of an IDE that would help Sam write and test the program.",
        points: [["An editor with syntax highlighting, auto-indent or auto-complete", ["highlight", "indent", "complet", "colour", "editor"]], ["Error diagnostics that show where errors are", ["error", "diagnos", "line number"]],
          ["A run-time environment that runs the code and shows the output", ["run", "output", "environment"]], ["Breakpoints and stepping through code to find logic errors", ["breakpoint", "step", "watch", "trace"]], ["A built-in translator", ["translat", "compil", "interpret"]]] },
      { type: "mc", marks: 1, q: "Which IDE tool lets a programmer pause a program at a chosen line to check the values of variables?",
        options: ["Syntax highlighting", "A breakpoint", "Auto-indent", "Auto-complete"], answer: 1 },
    ],
  },

  // =====================================================================================
  // Higher and Challenge questions
  // =====================================================================================

  // --- 1.1 Systems architecture ---------------------------------------------------------
  {
    id: "1.1-clock", spec: "1.1", level: 2,
    parts: [
      { type: "written", marks: 2, q: "Describe the role of the system clock in the CPU.",
        points: [["It sends out regular electrical pulses (ticks)", ["pulse", "tick", "signal", "regular"]], ["Each pulse times a step of the fetch–execute cycle, keeping the components in step", ["sync", "time", "step", "coordinat"]]] },
      { type: "written", marks: 2, q: "Explain why overclocking a CPU (running it faster than its rated clock speed) can cause problems.",
        points: [["The CPU produces more heat and may overheat", ["heat", "hot"]], ["This can make the computer unstable and crash, or damage the CPU", ["crash", "unstable", "damage", "error"]], ["It uses more power", ["power", "battery", "energy"]]] },
      { type: "mc", marks: 1, q: "A CPU's clock speed rises from 2 GHz to 4 GHz. What is the most likely effect?",
        options: ["It can fetch and execute more instructions each second", "It can store more data", "It has more cores", "It uses less power"], answer: 0 },
    ],
  },
  {
    id: "1.1-cycle", spec: "1.1", level: 3,
    context: "Address 5 in memory holds the instruction <code class=\"inline\">LOAD 12</code>, which copies the value stored at address 12 into the accumulator. Address 12 holds the value 47. The Program Counter holds 5.",
    parts: [
      { type: "written", marks: 4, q: "Describe the <b>fetch</b> stage for this instruction, naming each register used and the value it holds.",
        points: [["The value 5 is copied from the PC into the MAR", ["mar"]], ["The instruction at address 5 (LOAD 12) is copied from memory into the MDR", ["mdr", "load 12"]],
          ["The PC is incremented to 6", ["6", "increment"]], ["The instruction is passed to the control unit to be decoded", ["cu", "control unit", "decod"]]] },
      { type: "number", marks: 1, q: "What value does the PC hold once the instruction has been fetched?", answer: 6 },
      { type: "number", marks: 1, q: "During the <b>execute</b> stage, which address is placed in the MAR?", answer: 12, why: "The instruction needs the data stored at address 12." },
      { type: "number", marks: 1, q: "What value is in the accumulator once the instruction has been executed?", answer: 47 },
      { type: "written", marks: 2, q: "Explain why the MDR is needed in the fetch–execute cycle.",
        points: [["It holds the data or instruction that has just been fetched from memory (or is about to be written to it)", ["fetched", "read", "written", "holds"]], ["It acts as a buffer between memory and the rest of the CPU", ["buffer", "between", "temporar"]]] },
    ],
  },
  {
    id: "1.1-cores", spec: "1.1", level: 3,
    context: "A games company claims that doubling the number of cores in a CPU will always double the speed of its games.",
    parts: [
      { type: "written", marks: 6, q: "Evaluate this claim.", bands: BANDS_6,
        points: [["More cores can process more instructions at the same time, so some tasks finish faster", ["same time", "parallel", "simultaneous"]],
          ["Not every task can be split up: some instructions depend on the results of others, so must run in order", ["depend", "order", "sequence", "split"]],
          ["The software must be written to use several cores; a game written for one core gains nothing", ["software", "written", "designed"]],
          ["Cores spend time sharing out work and combining results, which adds overhead", ["overhead", "communicat", "coordinat", "share"]],
          ["Other factors also limit speed, e.g. clock speed, cache size and RAM", ["clock", "cache", "ram"]],
          ["More cores use more power and produce more heat", ["heat", "power"]],
          ["Conclusion: performance usually improves, but by less than double, so the claim is not always true", ["not always", "less than", "not double", "won't double", "conclu"]]] },
      { type: "mc", marks: 1, q: "Which change lets a single core carry out more fetch–execute cycles each second?",
        options: ["More cores", "A higher clock speed", "A larger hard drive", "More RAM"], answer: 1 },
    ],
  },

  // --- 1.2 Memory and storage -----------------------------------------------------------
  {
    id: "1.2-image", spec: "1.2", level: 2,
    context: "A photo is 1920 pixels wide and 1080 pixels high, with a colour depth of 24 bits.",
    parts: [
      { type: "number", marks: 3, q: "Calculate the file size of the photo in megabytes, to 2 decimal places.", answer: 6.22, alt: [5.93], tol: 0.011, unit: "MB",
        working: ["1920 × 1080 × 24 (= 49 766 400 bits)", "÷ 8 to get bytes (= 6 220 800 bytes)"],
        why: "1920 × 1080 × 24 = 49 766 400 bits ÷ 8 = 6 220 800 bytes ÷ 1 000 000 = 6.22 MB." },
      { type: "written", marks: 2, q: "Explain why increasing the colour depth increases the file size.",
        points: [["Each pixel is stored using more bits", ["more bits", "bits per pixel", "each pixel"]], ["So the total number of bits (width × height × colour depth) is larger", ["total", "multipl", "width", "height"]]] },
      { type: "written", marks: 2, q: "State <b>two</b> items of metadata a bitmap image needs so that it can be displayed correctly.",
        points: [["Width in pixels", ["width"]], ["Height in pixels", ["height"]], ["Colour depth", ["colour depth", "color depth", "bits per pixel"]], ["Resolution", ["resolution"]]] },
    ],
  },
  {
    id: "1.2-colours", spec: "1.2", level: 2,
    parts: [
      { type: "number", marks: 1, q: "How many different colours can be shown with a colour depth of 5 bits?", answer: 32, why: "2⁵ = 32." },
      { type: "number", marks: 1, q: "What is the smallest colour depth that can show 200 different colours?", answer: 8, unit: "bits", why: "7 bits gives only 2⁷ = 128 colours; 8 bits gives 256." },
      { type: "number", marks: 2, q: "An image is 100 pixels wide and 50 pixels high, with a colour depth of 4 bits. Calculate its file size in bytes.", answer: 2500, unit: "bytes",
        working: ["100 × 50 × 4 (= 20 000 bits)"], why: "100 × 50 × 4 = 20 000 bits ÷ 8 = 2500 bytes." },
      { type: "written", marks: 2, q: "Explain the effect of increasing an image's resolution.",
        points: [["The image is made of more pixels", ["more pixels", "pixel"]], ["So it shows more detail (better quality) but has a larger file size", ["detail", "quality", "file size", "larger"]]] },
    ],
  },
  {
    id: "1.2-characters", spec: "1.2", level: 2,
    parts: [
      { type: "number", marks: 1, q: "Standard ASCII uses 7 bits for each character. How many different characters can it represent?", answer: 128 },
      { type: "number", marks: 1, q: "The ASCII code for A is 65. What is the code for E?", answer: 69, why: "Letters are in order: A 65, B 66, C 67, D 68, E 69." },
      { type: "number", marks: 1, q: "How many bits are needed to store the word HELLO using 8 bits for each character?", answer: 40, unit: "bits" },
      { type: "written", marks: 2, q: "Explain why computers need a character set.",
        points: [["Computers can only store data in binary", ["binary"]], ["A character set gives every character a unique binary code, so all devices store and display text the same way", ["unique", "code", "agree", "same", "each character"]]] },
    ],
  },
  {
    id: "1.2-compress", spec: "1.2", level: 2,
    parts: [
      { type: "written", marks: 3, q: "Explain why lossy compression is suitable for streaming music, but a program file must use lossless compression.",
        points: [["Lossy compression makes files much smaller, so music streams faster and uses less data", ["smaller", "faster", "less data", "bandwidth", "stream"]],
          ["The data removed is barely noticeable to a listener", ["notice", "hear", "quality", "listener", "ear"]],
          ["A program must be restored exactly, or it won't run correctly, so no data can be lost", ["exact", "won't run", "not run", "no data", "restore"]]] },
      { type: "mc", marks: 1, q: "Which type of compression should be used for a text document?", options: ["Lossy", "Lossless"], answer: 1, why: "Losing any data would change or remove characters." },
      { type: "number", marks: 1, q: "A 40 MB file is compressed to 10 MB. What percentage of its original size is it now?", answer: 25, unit: "%" },
    ],
  },
  {
    id: "1.2-shifts", spec: "1.2", level: 3,
    context: "A programmer wants to divide 107 by 4 using a binary shift. 107 in binary is 0110 1011.",
    parts: [
      { type: "exact", marks: 1, q: "Give the result of a 2-place <b>right</b> shift on 0110 1011.", answers: ["00011010"], mono: true, why: "Every bit moves two places right; the two right-most bits (1 and 1) fall off the end." },
      { type: "number", marks: 1, q: "Convert your answer to denary.", answer: 26 },
      { type: "written", marks: 2, q: "107 ÷ 4 = 26.75. Explain why the shift doesn't give exactly this answer.",
        points: [["The bits shifted off the right-hand end are lost", ["lost", "off the end", "right", "dropped", "discard"]], ["So the fractional part (the remainder) is lost and the answer is rounded down", ["fraction", "remainder", "decimal", "round", "precision", "accura"]]] },
      { type: "exact", marks: 1, q: "Convert 1011 1101 into hexadecimal.", answers: ["BD"], mono: true, why: "1011 = 11 = B and 1101 = 13 = D." },
      { type: "number", marks: 1, q: "Convert the hexadecimal number A7 into denary.", answer: 167, why: "A = 10, so 10 × 16 + 7 = 167." },
    ],
  },
  {
    id: "1.2-archive", spec: "1.2", level: 3,
    context: "A hospital must keep a backup of 20 years of patient scans, about 400 TB in total. The backup is rarely read, but must never be lost.",
    parts: [
      { type: "written", marks: 6, q: "Recommend a type of secondary storage for the backup. Justify your choice by comparing it with other types of storage.", bands: BANDS_6,
        points: [["Recommends magnetic storage, e.g. magnetic tape or hard disk drives", ["magnetic", "tape", "hdd", "hard disk"]], ["Very high capacity, suitable for 400 TB", ["capacity", "400"]],
          ["Low cost per gigabyte, which matters with this much data", ["cost", "cheap", "price"]], ["Slow access doesn't matter because the backup is rarely read", ["rarely", "access", "slow", "speed"]],
          ["Tape is reliable for long-term storage when kept carefully", ["reliab", "long term", "long-term", "durab", "years"]], ["Solid state storage would cost far more for this capacity", ["solid state", "ssd", "expensive"]],
          ["Optical discs hold too little: thousands would be needed", ["optical", "dvd", "blu", "cd"]], ["More than one copy, kept in different places", ["off site", "off-site", "copies", "another location", "two copies"]]] },
      { type: "number", marks: 2, q: "Each scan is about 300 MB. How many scans fit on a 6 TB drive?", answer: 20000, alt: [20971.52], tol: 1,
        working: ["Converts 6 TB into MB (6 000 000 MB)"], why: "6 TB = 6 000 000 MB, and 6 000 000 ÷ 300 = 20 000." },
    ],
  },

  // --- 1.3 Networks, connections and protocols -------------------------------------------
  {
    id: "1.3-wireless", spec: "1.3", level: 2,
    parts: [
      { type: "written", marks: 4, q: "A school is choosing between wired (Ethernet) and wireless (Wi-Fi) connections for its classrooms. Compare the two.",
        points: [["Wired connections are usually faster and more reliable", ["fast", "reliab", "speed"]], ["Wireless needs no cables, so laptops and tablets can be used anywhere in range", ["move", "mobil", "anywhere", "no cable", "portable"]],
          ["Wireless can suffer from interference, walls and distance", ["interfer", "wall", "distance", "range"]], ["Wired is more secure because it is harder to intercept", ["secure", "intercept"]],
          ["Wired needs cables to be installed, which costs more and is harder to change", ["install", "cable", "cost"]]] },
      { type: "written", marks: 2, q: "Explain why data sent over Wi-Fi should be encrypted.",
        points: [["Radio signals can be picked up by anyone in range", ["anyone", "range", "radio", "intercept", "pick"]], ["Encrypted data can't be understood without the key", ["key", "unreadable", "understood", "scramble"]]] },
      { type: "mc", marks: 1, q: "Which is most suitable for connecting wireless headphones to a phone?", options: ["Ethernet", "Wi-Fi", "Bluetooth", "Fibre optic"], answer: 2 },
    ],
  },
  {
    id: "1.3-clientserver", spec: "1.3", level: 2,
    parts: [
      { type: "written", marks: 4, q: "Compare client–server and peer-to-peer networks.",
        points: [["In client–server, a central server stores files and provides services to the clients", ["server", "central"]], ["Client–server makes backups, security and updates easier to manage in one place", ["backup", "security", "manage", "update"]],
          ["In peer-to-peer, every device is equal and devices share files directly", ["equal", "directly", "each other", "share"]], ["Peer-to-peer is cheaper to set up (no server) but harder to manage and back up", ["cheap", "no server", "cost", "harder"]],
          ["If the server fails, the clients lose its services", ["fail", "down"]]] },
      { type: "written", marks: 2, q: "Describe what is meant by <b>web hosting</b>.",
        points: [["A website's files are stored on a web server", ["store", "server", "files"]], ["The server is connected to the internet, so anyone can view the site", ["internet", "access", "visit", "view", "anyone"]]] },
      { type: "mc", marks: 1, q: "Which is a disadvantage of a client–server network?",
        options: ["Files are harder to back up", "The server is expensive to buy and maintain", "Every device must share its files", "There is no central security"], answer: 1 },
    ],
  },
  {
    id: "1.3-standards", spec: "1.3", level: 3,
    parts: [
      { type: "written", marks: 3, q: "Explain why protocols and standards are needed in networking.",
        points: [["Protocols are rules for how data is sent and received", ["rules"]], ["Standards let hardware and software from different manufacturers work together", ["manufactur", "different", "compatib", "work together"]],
          ["Both devices use the same format, so the data can be understood", ["format", "same", "understood", "interpret"]]] },
      { type: "mc", marks: 1, q: "Which protocol is used to transfer files between computers?", options: ["SMTP", "FTP", "IMAP", "HTTP"], answer: 1 },
      { type: "written", marks: 2, q: "Describe the role of IP in the TCP/IP protocols.",
        points: [["It gives each packet the source and destination IP addresses", ["address"]], ["So packets can be routed across networks to the right place", ["rout", "destination", "across", "network"]]] },
      { type: "written", marks: 2, q: "Describe the role of TCP.",
        points: [["It splits data into numbered packets", ["split", "packet", "number"]], ["It checks every packet arrives, asks for missing ones again and puts them back in order", ["reassembl", "order", "missing", "resend", "arrive"]]] },
    ],
  },
  {
    id: "1.3-design", spec: "1.3", level: 3,
    context: "A business has offices in three cities. Each office has 20 desktop computers, and staff also use laptops. Staff in every office need to share files securely.",
    parts: [
      { type: "written", marks: 8, q: "Discuss how the business could set up its network.", bands: BANDS_8,
        points: [["A LAN in each office, in a star topology around a switch", ["lan", "star", "switch"]], ["Desktops connected with Ethernet cables for speed and reliability", ["ethernet", "cable", "wired"]],
          ["Wireless access points so laptops can connect", ["access point", "wap", "wi-fi", "wifi", "wireless"]], ["Every device needs a NIC", ["nic", "network interface"]],
          ["Routers connect each office to the internet, forming a WAN", ["router", "wan", "internet"]], ["Files stored on a server at one office, or in the cloud, so every office can reach them", ["server", "cloud"]],
          ["Data travelling between offices should be encrypted", ["encrypt"]], ["Enough bandwidth for the number of users", ["bandwidth", "users"]],
          ["Firewalls and user access levels protect the files", ["firewall", "access level", "password"]]] },
    ],
  },

  // --- 1.4 Network security ---------------------------------------------------------------
  {
    id: "1.4-interception", spec: "1.4", level: 2,
    parts: [
      { type: "written", marks: 2, q: "Describe what is meant by <b>data interception</b>.",
        points: [["Data is captured while it travels across a network, e.g. with packet-sniffing software", ["captur", "sniff", "intercept", "transmi", "travel"]], ["If it isn't encrypted, the attacker can read or steal it", ["read", "steal", "stolen", "unencrypt"]]] },
      { type: "written", marks: 2, q: "Explain how encryption protects data that is intercepted.",
        points: [["The data is scrambled using an algorithm and a key", ["scramble", "key", "algorithm"]], ["Without the key, the attacker can't understand it", ["without the key", "can't", "cannot", "unreadable", "understand"]]] },
      { type: "written", marks: 2, q: "Give <b>two</b> examples of physical security for a server room.",
        points: [["Locks, key cards or biometric entry", ["lock", "key card", "keycard", "biometric", "fingerprint"]], ["CCTV, alarms or security guards", ["cctv", "camera", "alarm", "guard"]], ["A room away from public areas, with no windows", ["window", "public", "restricted"]]] },
    ],
  },
  {
    id: "1.4-social", spec: "1.4", level: 2,
    parts: [
      { type: "written", marks: 2, q: "Explain why people are often described as the weakest point in a network's security.",
        points: [["People can be tricked into giving away information or access", ["trick", "decei", "manipulat", "fool"]], ["People make mistakes, e.g. weak passwords, clicking links or leaving computers unlocked", ["mistake", "weak password", "click", "unlocked", "careless"]]] },
      { type: "written", marks: 3, q: "Describe <b>one</b> social engineering technique other than phishing.",
        points: [["Names a technique, e.g. blagging (pretexting), shoulder surfing or baiting", ["blag", "pretext", "shoulder", "bait"]],
          ["Describes how it works, e.g. blagging is inventing a believable story to persuade someone to hand over information", ["story", "scenario", "pretend", "watch", "usb", "persuade"]],
          ["Says what the attacker gains, e.g. a password or access to a building", ["password", "access", "information", "details"]]] },
      { type: "mc", marks: 1, q: "Watching someone type their PIN at a cash machine is called…", options: ["Blagging", "Shoulder surfing", "Phishing", "Brute force"], answer: 1 },
    ],
  },
  {
    id: "1.4-malware", spec: "1.4", level: 2,
    parts: [
      { type: "written", marks: 4, q: "Compare a virus with a worm.",
        points: [["Both are malware that can damage files or systems", ["both", "malware", "damage"]], ["A virus attaches itself to a file or program", ["attach", "file", "host"]],
          ["A virus spreads when a user opens or runs the infected file", ["open", "run", "user", "execute"]], ["A worm copies itself across a network on its own, without anyone doing anything", ["replicat", "copies itself", "network", "own", "without"]],
          ["Worms can spread very quickly and use up bandwidth", ["quick", "fast", "bandwidth"]]] },
      { type: "written", marks: 2, q: "Explain how anti-malware software protects a computer.",
        points: [["It scans files and compares them with a database of known malware", ["scan", "compare", "database", "signature", "known"]], ["It quarantines or deletes infected files, and must be kept up to date", ["quarantine", "delete", "remove", "update"]]] },
    ],
  },
  {
    id: "1.4-bank", spec: "1.4", level: 3,
    context: "A bank stores the personal and financial details of millions of customers, who log in through a website and an app.",
    parts: [
      { type: "written", marks: 8, q: "Discuss the threats to the bank's systems and the methods it should use to protect its customers' data.", bands: BANDS_8,
        points: [["Phishing could trick staff or customers; train staff and warn customers", ["phish", "train"]], ["Brute-force attacks on accounts; lock accounts after failed attempts and require strong passwords", ["brute", "lock", "strong password"]],
          ["Two-factor authentication, so a stolen password isn't enough", ["two-factor", "2fa", "two factor"]], ["SQL injection through login forms; validate inputs and use parameterised queries", ["sql", "validat", "parameter"]],
          ["Denial of service could take the website offline; use firewalls and monitor traffic", ["denial", "dos", "firewall"]], ["Malware could steal data; use anti-malware software", ["malware", "virus", "anti"]],
          ["Data could be intercepted; encrypt it, e.g. with HTTPS", ["intercept", "encrypt", "https"]], ["User access levels limit what each member of staff can see", ["access level", "permission"]],
          ["Penetration testing finds weaknesses before attackers do", ["penetration"]]] },
    ],
  },

  // --- 1.5 Systems software ---------------------------------------------------------------
  {
    id: "1.5-interface", spec: "1.5", level: 2,
    parts: [
      { type: "written", marks: 4, q: "Compare a graphical user interface (GUI) with a command-line interface.",
        points: [["A GUI uses windows, icons, menus and a pointer, which beginners find easy", ["icon", "window", "menu", "pointer", "mouse", "easy", "beginner"]], ["A command line needs users to know and type exact commands", ["type", "command", "know", "remember"]],
          ["A command line is faster for experts, and tasks can be automated with scripts", ["faster", "expert", "script", "automat"]], ["A command line uses fewer resources (memory and processing)", ["resource", "memory", "fewer", "less processing"]]] },
      { type: "written", marks: 2, q: "Explain why a smartphone's operating system uses a touch-screen GUI.",
        points: [["There's no keyboard or mouse: the screen is the main input", ["keyboard", "mouse", "input", "screen"]], ["Users tap and swipe icons directly, which is quick and easy to learn", ["tap", "swipe", "icon", "easy", "intuitive"]]] },
    ],
  },
  {
    id: "1.5-encryption", spec: "1.5", level: 2,
    parts: [
      { type: "written", marks: 3, q: "A laptop containing customer data is stolen. Explain how encryption software would protect the data.",
        points: [["Encryption software scrambles the data using an algorithm and a key", ["scramble", "algorithm", "key"]], ["Without the key (or password), the thief only sees meaningless data", ["without", "meaningless", "unreadable", "can't read", "cannot read"]],
          ["Only someone with the key can decrypt it back to the original", ["decrypt", "original", "authoris"]]] },
      { type: "written", marks: 2, q: "Explain why a disk with plenty of free space needs defragmenting less often.",
        points: [["With more free space, files can usually be saved in one continuous block", ["continuous", "together", "one block", "contiguous"]], ["So files become fragmented less often", ["less often", "fewer fragments", "less fragment"]]] },
      { type: "mc", marks: 1, q: "Which of these is utility software rather than a core function of the operating system?",
        options: ["Memory management", "User management", "Data compression", "Peripheral management"], answer: 2 },
    ],
  },
  {
    id: "1.5-multitask", spec: "1.5", level: 3,
    context: "Jo has a web browser, a music player and a word processor open at the same time.",
    parts: [
      { type: "written", marks: 6, q: "Explain how the operating system allows all three programs to run at the same time.", bands: BANDS_6,
        points: [["It loads each program into RAM and gives each its own area of memory", ["ram", "memory", "allocat", "load"]], ["It stops programs using each other's memory", ["each other", "overwrit", "protect"]],
          ["If RAM is full, it uses virtual memory", ["virtual"]], ["Each core runs one process at a time, so the OS gives each program short turns on the CPU", ["turn", "schedul", "time slice", "one at a time"]],
          ["It switches between them so quickly that they appear to run at once", ["quick", "appear", "switch"]], ["It manages peripherals through drivers, e.g. sending the music to the speakers", ["driver", "peripheral", "speaker", "sound"]],
          ["It manages the files that each program opens and saves", ["file"]]] },
      { type: "mc", marks: 1, q: "Jo wants to email a large file. Which utility would make it smaller?", options: ["Defragmentation", "Compression", "Encryption", "A device driver"], answer: 1 },
    ],
  },

  // --- 1.6 Ethical, legal, cultural and environmental impact --------------------------------
  {
    id: "1.6-cma", spec: "1.6", level: 2,
    parts: [
      { type: "written", marks: 3, q: "Describe the three offences in the Computer Misuse Act 1990.",
        points: [["Unauthorised access to computer material, e.g. guessing someone's password", ["access"]], ["Unauthorised access with intent to commit (or help commit) further offences", ["intent", "further", "crime"]],
          ["Unauthorised modification of computer material, e.g. deleting files or spreading malware", ["modif", "change", "delete", "malware"]]] },
      { type: "mc", marks: 1, q: "Sam guesses a teacher's password and changes his own marks in the school system. Which offence covers changing the marks?",
        options: ["Unauthorised access to computer material", "Unauthorised modification of computer material", "Breaking the Copyright, Designs and Patents Act", "Breaking the Data Protection Act"], answer: 1 },
      { type: "written", marks: 2, q: "Explain why it is illegal to log in to someone else's account even if nothing is changed.",
        points: [["Accessing a computer system without permission is an offence in itself", ["permission", "without", "offence", "itself"]], ["The person could see private or personal data", ["see", "view", "private", "personal"]]] },
    ],
  },
  {
    id: "1.6-dpa", spec: "1.6", level: 2,
    context: "A fitness app collects its users' locations and health data. Without telling them, it sells the data to advertisers.",
    parts: [
      { type: "written", marks: 4, q: "Explain which principles of the Data Protection Act 2018 the company has broken.",
        points: [["Data must be used fairly, lawfully and transparently, but users weren't told", ["fair", "lawful", "transparen", "told", "inform"]], ["Data must only be used for the purpose it was collected for: fitness, not advertising", ["purpose", "advertis"]],
          ["Users didn't agree to their data being shared", ["consent", "permission", "agree"]], ["Health data is sensitive, so it must be especially well protected", ["sensitive", "health", "secure", "protect"]]] },
      { type: "written", marks: 2, q: "State <b>two</b> rights that people have over their personal data.",
        points: [["To see the data held about them", ["see", "access", "copy", "request"]], ["To have incorrect data corrected", ["correct", "rectif", "wrong", "incorrect"]], ["To have their data deleted", ["delet", "erase", "remove"]], ["To object to their data being used, e.g. for marketing", ["object", "stop", "marketing"]]] },
    ],
  },
  {
    id: "1.6-positive", spec: "1.6", level: 2,
    parts: [
      { type: "written", marks: 4, q: "Discuss how technology can reduce harm to the environment.",
        points: [["Video calls and remote working reduce travel and pollution", ["video", "remote", "travel", "commut"]], ["Smart thermostats and lighting cut energy use", ["smart", "thermostat", "energy", "heating"]],
          ["Computer models help scientists predict and understand climate change", ["model", "simulat", "predict", "climate"]], ["Sensors help farmers use less water and fertiliser", ["sensor", "farm", "water", "fertili"]],
          ["Digital documents reduce paper use", ["paper"]]] },
      { type: "mc", marks: 1, q: "Which of these is an environmental issue linked to data centres?",
        options: ["They use large amounts of electricity for power and cooling", "They make the internet slower", "They break copyright law", "They stop people using social media"], answer: 0 },
    ],
  },
  {
    id: "1.6-ai", spec: "1.6", level: 3,
    context: "A supermarket chain replaces most of its checkout staff with self-service tills, and uses AI software to set prices based on customers' shopping data.",
    parts: [
      { type: "written", marks: 8, q: "Discuss the ethical, legal, cultural and environmental issues this raises.", bands: BANDS_8,
        points: [["Ethical: many checkout staff could lose their jobs", ["job", "unemploy", "staff"]], ["New jobs are created maintaining the tills and software", ["new job", "maintain", "technician"]],
          ["Cultural: some customers, e.g. older people, may struggle with self-service (the digital divide)", ["older", "elderly", "digital divide", "difficult", "struggle"]],
          ["Shopping becomes less social, with fewer people to talk to", ["social", "interaction", "talk", "human contact"]],
          ["Legal: shopping data is personal data, so the Data Protection Act applies: it must be kept secure and used fairly", ["data protection", "dpa", "personal data", "secure"]],
          ["Ethical: AI pricing could be unfair, e.g. charging some customers more", ["unfair", "fair", "price", "bias", "discriminat"]],
          ["Environmental: making and powering the machines uses resources and energy, and old ones become e-waste", ["energy", "resource", "waste", "power"]],
          ["Benefits: quicker checkouts, and the supermarket saves money", ["faster", "quicker", "save", "cheaper", "benefit"]]] },
    ],
  },

  // --- 2.1 Algorithms ------------------------------------------------------------------------
  {
    id: "2.1-while", spec: "2.1", level: 2,
    code: `x = 1
count = 0
while x < 20
    x = x * 3
    count = count + 1
endwhile
print(count)`,
    parts: [
      { type: "number", marks: 1, q: "State the output of the algorithm.", answer: 3, why: "x becomes 3, then 9, then 27, so the loop runs three times." },
      { type: "number", marks: 1, q: "What is the value of x when the loop ends?", answer: 27 },
      { type: "number", marks: 1, q: "What would be output if the condition was changed to <code class=\"inline\">x &lt; 30</code>?", answer: 4, why: "27 is still less than 30, so the loop runs once more and x becomes 81." },
      { type: "written", marks: 2, q: "Explain why this loop is condition-controlled.",
        points: [["It repeats while a condition (x < 20) is true", ["condition", "while", "true"]], ["The number of repeats isn't fixed in advance; it depends on x", ["not fixed", "depends", "not known", "number of times"]]] },
    ],
  },
  {
    id: "2.1-insertion", spec: "2.1", level: 2,
    context: "An insertion sort is used to put this list into ascending order: <b>5, 2, 8, 1, 9</b>",
    parts: [
      { type: "exact", marks: 1, q: "Show the list after the second item (2) has been inserted.", answers: ["2,5,8,1,9"], norm: "list", placeholder: "e.g. 1, 2, 3, 4, 5" },
      { type: "exact", marks: 1, q: "Show the list after the fourth item (1) has been inserted.", answers: ["1,2,5,8,9"], norm: "list", placeholder: "e.g. 1, 2, 3, 4, 5",
        why: "8 is already in place, then 1 is moved in front of 8, 5 and 2." },
      { type: "mc", marks: 1, q: "How many passes does an insertion sort make to sort a list of 5 items?", options: ["4", "5", "10", "25"], answer: 0, why: "Every item after the first is inserted once." },
      { type: "written", marks: 3, q: "Compare insertion sort with merge sort.",
        points: [["Insertion sort is simple to code and works well on small or nearly sorted lists", ["simple", "small", "nearly sorted", "easy"]], ["Merge sort is much faster on large lists", ["faster", "large", "efficient", "quick"]],
          ["Merge sort needs extra memory for the sub-lists; insertion sort sorts the list in place", ["memory", "in place", "extra"]]] },
    ],
  },
  {
    id: "2.1-merge", spec: "2.1", level: 3,
    context: "A merge sort is used on this list: <b>38, 27, 43, 3, 9, 82, 10, 15</b>",
    parts: [
      { type: "exact", marks: 2, q: "The list is split into single items, which are merged into sorted pairs. Write the list after this first merge.", answers: ["27,38,3,43,9,82,10,15"], norm: "list", placeholder: "8 numbers" },
      { type: "exact", marks: 2, q: "Write the list after the pairs are merged into sorted groups of four.", answers: ["3,27,38,43,9,10,15,82"], norm: "list", placeholder: "8 numbers" },
      { type: "exact", marks: 1, q: "Write the final sorted list.", answers: ["3,9,10,15,27,38,43,82"], norm: "list", placeholder: "8 numbers" },
      { type: "written", marks: 2, q: "Explain why merge sort is usually faster than bubble sort on large lists.",
        points: [["Bubble sort compares neighbouring items and needs many passes through the whole list", ["pass", "neighbour", "adjacent", "whole list"]], ["Merge sort divides the list up, so it makes far fewer comparisons on large lists", ["divide", "fewer", "comparisons", "efficient"]]] },
    ],
  },
  {
    id: "2.1-linear", spec: "2.1", level: 3,
    parts: [
      { type: "number", marks: 1, q: "A sorted list has 15 items. What is the largest number of items a binary search will check?", answer: 4, why: "15 → 7 → 3 → 1: at most 4 checks." },
      { type: "number", marks: 1, q: "What is the largest number of items a binary search could check in a sorted list of 1000 items?", answer: 10, why: "Each check halves the list; 2¹⁰ = 1024 is the first power of 2 above 1000." },
      { type: "number", marks: 1, q: "And a linear search of the same 1000 items?", answer: 1000 },
      { type: "written", code: true, marks: 4, q: "Write an algorithm that uses a linear search to find a name (entered by the user) in an array called <code class=\"inline\">names</code>. Output the position of the name, or “Not found”.",
        points: [["Inputs the name to search for", ["input"]], ["Loops through every item in the array", ["for", "while"]],
          ["Compares each item with the name and outputs the position if they match", ["==", "if"]], ["Outputs “Not found” only if nothing matched, e.g. using a flag", ["not found", "found", "flag"]]],
        model: `target = input("Name to find")
found = false
for i = 0 to names.length - 1
    if names[i] == target then
        print(i)
        found = true
    endif
next i
if found == false then
    print("Not found")
endif` },
    ],
  },
  {
    id: "2.1-cinema", spec: "2.1", level: 3,
    context: "A cinema charges £8 for each adult and £5 for each child. Groups of 10 or more people get 10% off the total.",
    parts: [
      { type: "written", code: true, marks: 6, q: "Write an algorithm that asks for the number of adults and the number of children, then outputs the total cost.",
        points: [["Inputs the number of adults and children", ["input"]], ["Converts the inputs to integers", ["int("]], ["Calculates adults × 8 + children × 5", ["* 8", "*8", "* 5", "*5"]],
          ["Checks whether there are 10 or more people", [">= 10", ">=10", "> 9", ">9"]], ["Applies the 10% discount", ["0.9", "0.1", "10 / 100", "/ 10", "/10"]], ["Outputs the total cost", ["print", "output"]]],
        model: `adults = int(input("Number of adults"))
children = int(input("Number of children"))
cost = adults * 8 + children * 5
if adults + children >= 10 then
    cost = cost * 0.9
endif
print("Total: £" + str(cost))` },
      { type: "number", marks: 1, q: "What should be output for 6 adults and 4 children?", answer: 61.2, tol: 0.01, unit: "£", why: "6 × 8 + 4 × 5 = 68, and 10 people get 10% off: 68 × 0.9 = 61.20." },
      { type: "written", marks: 2, q: "Explain how abstraction has been used in describing this problem.",
        points: [["Unnecessary details, e.g. film times or seat numbers, are left out", ["ignor", "remov", "left out", "unnecessary", "detail"]], ["Only what is needed to work out the cost is kept: numbers of people, prices and the discount rule", ["needed", "relevant", "only", "price"]]] },
    ],
  },

  // --- 2.2 Programming fundamentals -------------------------------------------------------------
  {
    id: "2.2-casting", spec: "2.2", level: 2,
    parts: [
      { type: "mc", marks: 1, q: "Which values can <code class=\"inline\">random(1, 6)</code> return?",
        options: ["Whole numbers from 1 to 5", "Whole numbers from 1 to 6", "Whole numbers from 0 to 6", "Any real number between 1 and 6"], answer: 1 },
      { type: "exact", marks: 1, q: "What is the result of <code class=\"inline\">str(5) + str(3)</code>?", answers: ["53", "\"53\""], mono: true, why: "Joining two strings puts them side by side: \"53\"." },
      { type: "number", marks: 1, q: "What is the result of <code class=\"inline\">int(\"7\") + 3</code>?", answer: 10 },
      { type: "number", marks: 1, q: "What is the result of <code class=\"inline\">int(7.9)</code>?", answer: 7, why: "Casting a real to an integer drops the decimal part." },
      { type: "written", marks: 2, q: "Explain why the value returned by <code class=\"inline\">input()</code> often has to be cast.",
        points: [["input() always returns a string", ["string", "text"]], ["It must be converted to an integer or real before calculations or number comparisons", ["calculat", "integer", "int", "real", "compar", "number"]]] },
    ],
  },
  {
    id: "2.2-functions", spec: "2.2", level: 2,
    code: `function discount(price, percent)
    saving = price * percent / 100
    return price - saving
endfunction

total = discount(80, 25)
print(total)`,
    parts: [
      { type: "number", marks: 1, q: "State the output of the program.", answer: 60 },
      { type: "written", marks: 2, q: "Identify the parameters of the function, and the arguments passed to it.",
        points: [["Parameters: price and percent", ["price", "percent"]], ["Arguments: 80 and 25", ["80", "25"]]] },
      { type: "written", marks: 2, q: "<code class=\"inline\">saving</code> is a local variable. Explain what this means.",
        points: [["It is declared inside the function", ["inside", "within", "declared"]], ["It can only be used there: it doesn't exist outside the function", ["only", "outside", "not accessible", "can't be used", "cannot be used"]]] },
      { type: "written", marks: 2, q: "Give <b>one</b> advantage of local variables over global variables, and explain it.",
        points: [["An advantage, e.g. they can't be changed by mistake elsewhere in the program", ["mistake", "accident", "elsewhere", "other parts"]], ["An explanation, e.g. so there are fewer bugs and the function can be reused safely", ["bug", "error", "reuse", "safe", "easier"]]] },
    ],
  },
  {
    id: "2.2-2d", spec: "2.2", level: 3,
    context: "A 2D array called <code class=\"inline\">scores</code> holds the marks of 3 students in 4 tests. <code class=\"inline\">scores[s, t]</code> is student <i>s</i>'s mark in test <i>t</i>.",
    table: { head: ["", "Test 0", "Test 1", "Test 2", "Test 3"], rows: [["Student 0", "12", "15", "9", "18"], ["Student 1", "20", "11", "14", "16"], ["Student 2", "8", "19", "17", "13"]] },
    parts: [
      { type: "number", marks: 1, q: "What is <code class=\"inline\">scores[1, 2]</code>?", answer: 14 },
      { type: "number", marks: 1, q: "What is <code class=\"inline\">scores[2, 0] + scores[0, 3]</code>?", answer: 26, why: "8 + 18 = 26." },
      { type: "written", code: true, marks: 6, q: "Write a procedure called <code class=\"inline\">showTotals</code> that outputs the total mark for each student.",
        points: [["Defines a procedure", ["procedure", "def "]], ["Loops through each student (row)", ["for"]], ["Sets the total to 0 for each student, inside the outer loop", ["= 0"]],
          ["Uses a nested loop through each test (column)", ["next t", "for t", "for j", "in range(4)"]], ["Adds scores[s, t] to the total", ["total +", "+="]], ["Outputs each student's total after the inner loop", ["print", "output"]]],
        model: `procedure showTotals()
    for s = 0 to 2
        total = 0
        for t = 0 to 3
            total = total + scores[s, t]
        next t
        print("Student " + str(s) + ": " + str(total))
    next s
endprocedure` },
      { type: "number", marks: 1, q: "What total should be output for student 1?", answer: 61 },
    ],
  },
  {
    id: "2.2-strings", spec: "2.2", level: 3,
    code: `name = "Ada Lovelace"`,
    parts: [
      { type: "exact", marks: 1, q: "What is returned by <code class=\"inline\">name.left(3)</code>?", answers: ["Ada"] },
      { type: "exact", marks: 1, q: "What is returned by <code class=\"inline\">name.right(4)</code>?", answers: ["lace"] },
      { type: "number", marks: 1, q: "What is returned by <code class=\"inline\">name.length</code>?", answer: 12, why: "The space counts as a character: 3 + 1 + 8 = 12." },
      { type: "number", marks: 1, q: "<code class=\"inline\">ASC(\"A\")</code> returns 65. What does <code class=\"inline\">ASC(\"D\")</code> return?", answer: 68 },
      { type: "written", code: true, marks: 4, q: "Write an algorithm that makes a username from the first three letters of a first name, the first three letters of a surname and a random number from 10 to 99, e.g. AdaLov42.",
        points: [["Inputs the first name and the surname", ["input"]], ["Takes the first three letters of each", ["left(3)", ".left", "substring", "[:3]", "[0:3]"]],
          ["Generates a random number from 10 to 99", ["random"]], ["Joins the parts, casting the number to a string, and outputs the username", ["str(", "+"]]],
        model: `first = input("First name")
last = input("Surname")
number = random(10, 99)
username = first.left(3) + last.left(3) + str(number)
print(username)` },
    ],
  },
  {
    id: "2.2-files", spec: "2.2", level: 3,
    context: "A text file called scores.txt holds one whole-number score on each line.",
    parts: [
      { type: "written", code: true, marks: 6, q: "Write an algorithm that reads every score in the file, then outputs the highest score and the mean (average) score.",
        points: [["Opens the file, and closes it at the end", ["open", "close"]], ["Loops until the end of the file", ["endoffile", "while", "for"]], ["Reads each line and converts it to an integer", ["readline", "int("]],
          ["Keeps a running total and a count of the scores", ["total", "count"]], ["Keeps track of the highest score, replacing it when a bigger one is read", ["highest", ">", "max"]], ["Outputs the highest score and the mean (total ÷ count)", ["print", "/"]]],
        model: `scoreFile = open("scores.txt")
total = 0
count = 0
highest = 0
while NOT scoreFile.endOfFile()
    score = int(scoreFile.readLine())
    total = total + score
    count = count + 1
    if score > highest then
        highest = score
    endif
endwhile
scoreFile.close()
print("Highest: " + str(highest))
print("Mean: " + str(total / count))` },
      { type: "written", marks: 2, q: "Explain why programs store data in files rather than only in variables.",
        points: [["Variables are held in RAM and are lost when the program closes", ["lost", "close", "end", "ram", "volatile"]], ["Files are kept in secondary storage, so the data can be used next time or by other programs", ["secondary", "saved", "next time", "permanent", "kept"]]] },
    ],
  },
  {
    id: "2.2-books", spec: "2.2", level: 3,
    context: "A library stores its books in a table called <b>Books</b>.",
    table: { head: ["BookID", "Title", "Author", "Year", "Price"], rows: [["B1", "Animal Farm", "Orwell", "1945", "7.99"], ["B2", "Nineteen Eighty-Four", "Orwell", "1949", "8.99"], ["B3", "Emma", "Austen", "1815", "5.50"], ["B4", "Persuasion", "Austen", "1817", "12.00"], ["B5", "Dune", "Herbert", "1965", "9.50"]] },
    parts: [
      { type: "written", code: true, marks: 4, q: "Write an SQL statement to show the <b>Title</b> and <b>Year</b> of every book by Orwell that costs less than £9.",
        points: [["SELECT Title, Year", ["select title", "select year"]], ["FROM Books", ["from books"]], ["WHERE Author = \"Orwell\"", ["orwell"]], ["AND Price < 9", ["and price", "price < 9", "price<9"]]],
        model: `SELECT Title, Year
FROM Books
WHERE Author = "Orwell" AND Price < 9` },
      { type: "number", marks: 1, q: "How many records are returned by <code class=\"inline\">SELECT * FROM Books WHERE Year &lt; 1900 OR Price &gt; 9</code>?", answer: 3,
        why: "Emma and Persuasion are before 1900; Persuasion and Dune cost more than £9. That's B3, B4 and B5." },
      { type: "number", marks: 1, q: "How many fields does the Books table have?", answer: 5 },
      { type: "written", marks: 2, q: "Explain what <code class=\"inline\">*</code> means in <code class=\"inline\">SELECT * FROM Books</code>.",
        points: [["It is a wildcard", ["wildcard"]], ["It means every field is shown", ["all field", "every field", "all column", "all"]]] },
    ],
  },

  // --- 2.3 Producing robust programs ------------------------------------------------------------
  {
    id: "2.3-testplan", spec: "2.3", level: 2,
    context: "A sign-up form accepts usernames of 5 to 12 characters.",
    parts: [
      { type: "written", marks: 4, q: "Give one <b>normal</b>, two <b>boundary</b> and one <b>invalid</b> test for the username, with the expected result of each.",
        points: [["Normal: e.g. an 8-character username, accepted", ["normal"]], ["Boundary: a 5-character username, accepted", ["5", "five"]], ["Boundary: a 12-character username, accepted", ["12", "twelve"]], ["Invalid: e.g. 4 or 13 characters, rejected", ["4", "13", "reject"]]] },
      { type: "mc", marks: 1, q: "Which username is boundary data?", options: ["sam", "alexandra", "abcde", "averyveryverylongname"], answer: 2, why: "abcde is exactly 5 characters, the shortest allowed." },
      { type: "written", marks: 2, q: "Explain why each test in a test plan has an expected result.",
        points: [["So the actual result can be compared with it", ["compar", "actual"]], ["To show whether the program works correctly, and which tests failed and need fixing", ["work", "correct", "fail", "fix", "pass"]]] },
    ],
  },
  {
    id: "2.3-refine", spec: "2.3", level: 3,
    code: `// Should keep asking until the mark is from 0 to 100, then output it
mark = input("Enter a mark")
while mark < 0 AND mark > 100
    mark = input("Enter a mark")
endwhile
print(mark)`,
    parts: [
      { type: "written", marks: 2, q: "Identify the logic error in the while condition and explain how to fix it.",
        points: [["AND should be OR", ["or"]], ["A mark can't be below 0 and above 100 at the same time, so the loop never runs", ["never", "both", "same time", "can't be"]]] },
      { type: "written", marks: 2, q: "Explain one other problem with the code.",
        points: [["input() returns a string", ["string"]], ["It must be cast to an integer before it is compared with numbers", ["int(", "cast", "convert", "integer"]]] },
      { type: "written", code: true, marks: 3, q: "Write the refined algorithm.",
        points: [["Casts each input to an integer", ["int("]], ["Loops while mark < 0 OR mark > 100", ["or"]], ["Asks again inside the loop, and outputs the mark after it", ["print", "input"]]],
        model: `mark = int(input("Enter a mark"))
while mark < 0 OR mark > 100
    mark = int(input("Enter a mark from 0 to 100"))
endwhile
print(mark)` },
      { type: "mc", marks: 1, q: "Which test data would show the original error most clearly?", options: ["50", "150", "100", "0"], answer: 1, why: "150 should be rejected, but the original loop never runs, so it's accepted." },
    ],
  },
  {
    id: "2.3-defensive", spec: "2.3", level: 3,
    context: "A school is building an online homework system where students log in, see their homework and upload their work.",
    parts: [
      { type: "written", marks: 6, q: "Describe how defensive design should be used to make the system robust.", bands: BANDS_6,
        points: [["Anticipate misuse: think about how users might enter unexpected data or try to break in", ["anticipat", "misuse", "unexpected"]],
          ["Authentication: usernames and strong passwords (or two-factor) to confirm who users are", ["authenticat", "password", "username", "two-factor"]],
          ["Input validation, e.g. presence, length, type and range checks", ["validat", "presence", "length", "type", "range"]], ["Sanitise inputs to prevent SQL injection", ["sanitis", "sql"]],
          ["Check uploaded files' type and size", ["upload", "file type", "size"]], ["Maintainable code: comments, sensible names, indentation and sub programs", ["comment", "name", "indent", "sub program", "maintain"]],
          ["Thorough testing with normal, boundary, invalid and erroneous data", ["test", "boundary", "erroneous"]]] },
    ],
  },

  // --- 2.4 Boolean logic ----------------------------------------------------------------------
  {
    id: "2.4-circuit", spec: "2.4", level: 2,
    context: "In a logic circuit, inputs A and B go into an OR gate. The OR gate's output and input C go into an AND gate. The AND gate's output goes through a NOT gate to give Q.",
    parts: [
      { type: "written", marks: 2, q: "Write the Boolean expression for Q.",
        points: [["(A OR B) AND C", ["a or b", "and c"]], ["NOT applied to the whole of that", ["not"]]], model: "Q = NOT ((A OR B) AND C)" },
      { type: "exact", marks: 4, q: "Complete the truth table for Q. Give the eight outputs in order for A B C = 000, 001, 010, 011, 100, 101, 110, 111.", answers: ["11101010"], norm: "rows", mono: true, placeholder: "8 digits",
        why: "(A OR B) AND C is 1 for 011, 101 and 111, so Q is 0 on those rows and 1 on the rest." },
      { type: "number", marks: 1, q: "For how many of the eight input combinations is Q = 1?", answer: 5 },
    ],
  },
  {
    id: "2.4-greenhouse", spec: "2.4", level: 3,
    context: "A greenhouse fan (F) switches on when the temperature is high (T) and the window is <b>not</b> open (W), or when the humidity is high (H).",
    parts: [
      { type: "written", marks: 2, q: "Write a Boolean expression for F.",
        points: [["T AND NOT W", ["t and not w"]], ["… OR H", ["or h"]]], model: "F = (T AND NOT W) OR H" },
      { type: "exact", marks: 4, q: "Complete the truth table for F. Give the eight outputs in order for T W H = 000, 001, 010, 011, 100, 101, 110, 111.", answers: ["01011101"], norm: "rows", mono: true, placeholder: "8 digits",
        why: "F is 1 whenever H is 1, and also for 100 (hot with the window closed)." },
      { type: "number", marks: 1, q: "How many logic gates are needed to build the circuit, counting each AND, OR and NOT?", answer: 3 },
    ],
  },

  // --- 2.5 Programming languages and IDEs --------------------------------------------------------
  {
    id: "2.5-compiler", spec: "2.5", level: 2,
    parts: [
      { type: "written", marks: 4, q: "A games developer is about to release a game. Explain why they would translate the final version with a compiler rather than an interpreter.",
        points: [["A compiler produces an executable file that can be given to customers", ["executable", "exe", "file"]], ["Customers don't need a translator to run it", ["don't need", "no need", "interpreter", "translator"]],
          ["The source code isn't shared, so it can't easily be copied or changed", ["source code", "copied", "protect", "not shared"]], ["Compiled code runs faster, which matters in a game", ["faster", "speed", "quick"]]] },
      { type: "written", marks: 2, q: "Explain why an interpreter is useful while the game is being developed.",
        points: [["It runs the code straight away, line by line, without waiting to compile", ["line by line", "straight away", "immediately", "each line"]], ["It stops at an error and shows where it is, which makes debugging easier", ["stop", "error", "debug", "where"]]] },
    ],
  },
  {
    id: "2.5-debug", spec: "2.5", level: 2,
    parts: [
      { type: "written", marks: 3, q: "A program runs but gives the wrong answer. Explain how features of an IDE could help find the logic error.",
        points: [["Set a breakpoint to pause the program at a chosen line", ["breakpoint", "pause"]], ["Step through the code one line at a time", ["step", "line by line", "one line"]],
          ["Watch variables change, to spot where a value goes wrong", ["watch", "variable", "value"]], ["Run it in the run-time environment with different test inputs", ["output", "run-time", "run time", "test"]]] },
      { type: "mc", marks: 1, q: "Which IDE feature colours keywords, strings and comments differently?", options: ["Syntax highlighting", "Breakpoints", "Error diagnostics", "A run-time environment"], answer: 0 },
      { type: "written", marks: 2, q: "Explain how error diagnostics help a programmer.",
        points: [["They report errors, such as syntax errors, with the line number", ["report", "line", "syntax", "error"]], ["Often with a message suggesting a fix, so errors are found and fixed quickly", ["message", "suggest", "fix", "quick"]]] },
    ],
  },
  {
    id: "2.5-levels", spec: "2.5", level: 3,
    parts: [
      { type: "written", marks: 6, q: "Discuss whether the software for a washing machine's embedded system should be written in a high-level or a low-level language.", bands: BANDS_6,
        points: [["Low-level languages give direct control of the hardware, e.g. memory and registers", ["direct", "hardware", "register", "memory"]], ["Low-level code can be very efficient (fast and small), suiting limited embedded hardware", ["efficient", "fast", "small", "limited"]],
          ["But low-level code is hard to write, read and debug, so it takes longer", ["hard", "difficult", "debug", "longer"]], ["High-level languages are quicker to write and easier to maintain", ["quicker", "easier", "maintain"]],
          ["High-level code is portable: it can be compiled for different processors", ["portable", "different processor"]], ["High-level code must be compiled, and may be less efficient than hand-written low-level code", ["compil", "less efficient", "slower"]],
          ["A reasoned conclusion, e.g. a high-level language with low-level code for hardware-specific parts", ["conclu", "overall", "best", "both"]]] },
      { type: "mc", marks: 1, q: "What is machine code?", options: ["Binary instructions that a CPU can execute directly", "A high-level language for embedded systems", "Code written in English sentences", "A type of translator"], answer: 0 },
    ],
  },
];

// Command words used in OCR questions, and what each asks for.
const COMMAND_WORDS = [
  ["State / Give / Identify", "A short answer: a word, phrase or fact. No explanation needed."],
  ["Describe", "Say what something is like or what happens, step by step."],
  ["Explain", "Give reasons: say why or how, and link each point to the next (‘…so…’, ‘…because…’)."],
  ["Compare", "Say how two things are similar or different, using both in the same point."],
  ["Discuss", "Cover several sides, with advantages and disadvantages, in a balanced answer."],
  ["Calculate", "Work out a value. Show your working: method marks are given even if the final answer is wrong."],
  ["Write / Complete", "Write code, an SQL statement or a Boolean expression, or fill in a table."],
];

const examMarks = q => q.parts.reduce((t, p) => t + p.marks, 0);

// A part's label: (a), (b)… in order, or its own label such as "b(i)" for a sub-part.
// Returns { letter, sub, text }, e.g. { letter: "b", sub: "i", text: "(b)(i)" }.
function partLabel(p, i) {
  const m = /^([a-z])(?:\(([ivx]+)\))?$/.exec(p.label || "");
  const letter = m ? m[1] : "abcdefghijklmnop"[i], sub = m?.[2] || "";
  return { letter, sub, text: `(${letter})${sub ? `(${sub})` : ""}` };
}

if (typeof module !== "undefined") module.exports = { EXAM_QUESTIONS, COMMAND_WORDS, examMarks, partLabel, BANDS_8, BANDS_6 };
