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
//            code: true for program code; model: a model answer shown with the mark scheme
// Auto-marked parts can carry why: the reason shown after marking. Text is trusted HTML.
const EXAM_QUESTIONS = [
  // --- 1.1 Systems architecture ---------------------------------------------------------
  {
    id: "1.1-registers", spec: "1.1",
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
    id: "1.1-fetch", spec: "1.1",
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
    id: "1.1-performance", spec: "1.1",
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
    id: "1.1-embedded", spec: "1.1",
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
    id: "1.2-primary", spec: "1.2",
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
    id: "1.2-secondary", spec: "1.2",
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
    id: "1.2-units", spec: "1.2",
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
    id: "1.2-number", spec: "1.2",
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
    id: "1.2-binary", spec: "1.2",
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
    id: "1.2-sound", spec: "1.2",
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
    id: "1.3-lan", spec: "1.3",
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
    id: "1.3-topology", spec: "1.3",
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
    id: "1.3-protocols", spec: "1.3",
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
    id: "1.3-addressing", spec: "1.3",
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
    id: "1.4-phishing", spec: "1.4",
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
    id: "1.4-attacks", spec: "1.4",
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
    id: "1.4-sql", spec: "1.4",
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
    id: "1.4-prevention", spec: "1.4",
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
    id: "1.5-os", spec: "1.5",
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
    id: "1.5-users", spec: "1.5",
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
    id: "1.5-utilities", spec: "1.5",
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
    id: "1.6-law", spec: "1.6",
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
    id: "1.6-licences", spec: "1.6",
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
    id: "1.6-impact", spec: "1.6",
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
    id: "2.1-thinking", spec: "2.1",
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
    id: "2.1-search", spec: "2.1",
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
    id: "2.1-sort", spec: "2.1",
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
    id: "2.1-trace", spec: "2.1",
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
    id: "2.2-types", spec: "2.2",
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
    id: "2.2-delivery", spec: "2.2",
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
    id: "2.2-loops", spec: "2.2",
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
    id: "2.2-arrays", spec: "2.2",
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
    id: "2.2-sql", spec: "2.2",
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
    id: "2.3-validation", spec: "2.3",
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
    id: "2.3-maintain", spec: "2.3",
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
    id: "2.3-testing", spec: "2.3",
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
    id: "2.4-gates", spec: "2.4",
    parts: [
      { type: "mc", marks: 1, q: "What is the output of an AND gate when A = 1 and B = 0?", options: ["0", "1"], answer: 0, why: "AND only outputs 1 when both inputs are 1." },
      { type: "exact", marks: 2, q: "Complete the truth table for <b>Q = NOT (A OR B)</b>. Give the four outputs in order for A B = 00, 01, 10, 11.", answers: ["1000"], norm: "rows", mono: true, placeholder: "e.g. 0110",
        why: "A OR B is 0 only when both inputs are 0, so NOT gives 1, 0, 0, 0." },
      { type: "written", marks: 2, q: "An alarm (Q) sounds if the door is open (A) <b>and</b> the alarm is set (B), <b>or</b> if the panic button is pressed (C). Write a Boolean expression for Q.",
        points: [["A AND B", ["a and b", "a ∧ b"]], ["… OR C", ["or c", "∨ c"]]], model: "Q = (A AND B) OR C" },
    ],
  },
  {
    id: "2.4-tables", spec: "2.4",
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
    id: "2.5-translators", spec: "2.5",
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
    id: "2.5-ide", spec: "2.5",
    context: "Sam is writing a Python program in an IDE.",
    parts: [
      { type: "written", marks: 3, q: "Describe <b>three</b> features of an IDE that would help Sam write and test the program.",
        points: [["An editor with syntax highlighting, auto-indent or auto-complete", ["highlight", "indent", "complet", "colour", "editor"]], ["Error diagnostics that show where errors are", ["error", "diagnos", "line number"]],
          ["A run-time environment that runs the code and shows the output", ["run", "output", "environment"]], ["Breakpoints and stepping through code to find logic errors", ["breakpoint", "step", "watch", "trace"]], ["A built-in translator", ["translat", "compil", "interpret"]]] },
      { type: "mc", marks: 1, q: "Which IDE tool lets a programmer pause a program at a chosen line to check the values of variables?",
        options: ["Syntax highlighting", "A breakpoint", "Auto-indent", "Auto-complete"], answer: 1 },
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

if (typeof module !== "undefined") module.exports = { EXAM_QUESTIONS, COMMAND_WORDS, examMarks };
