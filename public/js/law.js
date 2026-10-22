// Cyber Court (J277 1.6): the player is the judge. Each case asks which law was broken – the Data
// Protection Act 2018, the Computer Misuse Act 1990, the Copyright, Designs and Patents Act 1988 – or
// whether no law is broken, and many have a follow-up (the DPA principle, the CMA offence, the kind
// of issue, or the software licence). Every answer shows a short judgement explaining why.
const GAME_ID = "law";
const BADGE = { id: "high-court", streak: 10 };
const CASES_PER_SESSION = 10;
const POINTS = { main: 20, follow: 15, step: 5, maxBonus: 20 };
const RECENT_KEY = "csgame-law-recent";
const $ = id => document.getElementById(id);
const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const plural = (n, one, many = one + "s") => `${n} ${n === 1 ? one : many}`;
// Scrolls the window so an element's top is in view when it's above the viewport or hidden under
// the sticky mobile header (its scroll-margin-top, set in law.css, is the gap to leave), or so its
// bottom is in view. scrollIntoView isn't used: the stage clips its overflow, which makes it a
// scroll container, and Chrome then lines up the stage rather than the element.
const scrollPage = by => scrollBy({ top: by, behavior: reducedMotion() ? "auto" : "smooth" });
function revealTop(el) {
  const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
  const top = el.getBoundingClientRect().top;
  if (top < margin) scrollPage(top - margin);
}
function revealBottom(el, gap = 16) {
  const bottom = el.getBoundingClientRect().bottom;
  if (bottom > innerHeight - gap) scrollPage(bottom - innerHeight + gap);
}

// Icons the shared set doesn't have, drawn in the same style.
const LAW_ICONS = {
  gavel: '<path d="m14.5 12.5-8 8a2.12 2.12 0 1 1-3-3l8-8"/><path d="m16 16 6-6"/><path d="m8 8 6-6"/><path d="m9 7 8 8"/><path d="m21 11-8-8"/>',
  bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
  briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
  leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
};
function lawIcon(name, size = 18) {
  if (!LAW_ICONS[name]) return icon(name, size);
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${LAW_ICONS[name]}</svg>`;
}

// Where each case happens: a label and an icon for the case file.
const SETTINGS = {
  school: { label: "School", icon: "school" },
  social: { label: "Social media", icon: "share" },
  gaming: { label: "Gaming", icon: "gamepad" },
  shopping: { label: "Shopping", icon: "bag" },
  money: { label: "Money", icon: "card" },
  home: { label: "Home", icon: "home" },
  work: { label: "Work", icon: "briefcase" },
  town: { label: "In town", icon: "map" },
  health: { label: "Health", icon: "heart" },
  music: { label: "Music and film", icon: "audio" },
  sport: { label: "Sport", icon: "trophy" },
  software: { label: "Software", icon: "code" },
  online: { label: "Online", icon: "globe" },
};

// ---------------------------------------------------------------------------
// The answers each kind of question offers
// ---------------------------------------------------------------------------
const LAWS = [
  { id: "dpa", label: "Data Protection Act 2018", icon: "database" },
  { id: "cma", label: "Computer Misuse Act 1990", icon: "terminal" },
  { id: "cdpa", label: "Copyright, Designs and Patents Act 1988", icon: "copy" },
  { id: "none", label: "No law broken", sub: "It may still be an issue", icon: "scale" },
];
const PRINCIPLES = [
  { id: "fair", label: "Used fairly, lawfully and transparently" },
  { id: "purpose", label: "Used only for specified purposes" },
  { id: "minimal", label: "Adequate, relevant and limited to what is necessary" },
  { id: "accurate", label: "Accurate and kept up to date" },
  { id: "retention", label: "Kept no longer than necessary" },
  { id: "secure", label: "Handled securely" },
  { id: "access", label: "People's right to see the data held about them" },
];
const OFFENCES = [
  { id: "s1", label: "Unauthorised access to computer material", sub: "Section 1" },
  { id: "s2", label: "Unauthorised access with intent to commit or facilitate further offences", sub: "Section 2" },
  { id: "s3", label: "Unauthorised acts with intent to impair the operation of a computer", sub: "Section 3" },
];
const ISSUES = [
  { id: "ethical", label: "Ethical", sub: "Is it right or fair?", icon: "heart" },
  { id: "cultural", label: "Cultural", sub: "How we live, work and communicate", icon: "users" },
  { id: "environmental", label: "Environmental", sub: "The impact on the planet", icon: "leaf" },
  { id: "privacy", label: "Privacy", sub: "Who can see, track or record us", icon: "eye" },
];
const FIXES = [
  { id: "permission", label: "Getting permission or a licence from the copyright owner" },
  { id: "credit", label: "Giving credit to the original creator" },
  { id: "short", label: "Only using a short clip of under 30 seconds" },
  { id: "free", label: "Not making any money from it" },
];
const LICENCES = [
  { id: "open", label: "Open source", icon: "code" },
  { id: "proprietary", label: "Proprietary", icon: "lock" },
];
const OPEN_CONS = [
  { id: "community", label: "Support usually comes from an online community, not a company" },
  { id: "hidden", label: "Nobody is allowed to see or check the source code" },
  { id: "paid", label: "Every user has to buy a paid licence" },
  { id: "noshare", label: "It's illegal to share it with anyone else" },
];
const PROP_CONS = [
  { id: "cost", label: "It usually costs money, and its code can't be changed to fit their needs" },
  { id: "nosupport", label: "There's no official support if something goes wrong" },
  { id: "public", label: "Anyone can read and change its source code" },
  { id: "banned", label: "Businesses aren't allowed to use it" },
];

// q: the question; options: the answers; pick: show this many (always including the right one);
// order: "fixed" keeps the list order (so 1–4 always mean the same thing), "shuffle" mixes them.
const KINDS = {
  law: { q: "Which law, if any, has been broken?", options: LAWS, order: "fixed" },
  licence: { q: "Which type of software licence fits best?", options: LICENCES, order: "fixed" },
  dpa: { q: "Which part of the Data Protection Act was broken?", options: PRINCIPLES, pick: 4, order: "fixed" },
  cma: { q: "Which Computer Misuse Act offence fits best?", options: OFFENCES, order: "fixed" },
  issue: { q: "So what kind of issue is it?", options: ISSUES, order: "fixed" },
  fix: { q: "What would have made it legal?", options: FIXES, order: "shuffle" },
  openCon: { q: "What's a drawback of choosing open source here?", options: OPEN_CONS, order: "shuffle" },
  propCon: { q: "What's a drawback of choosing proprietary software here?", options: PROP_CONS, order: "shuffle" },
};
const OPTION_SETS = [LAWS, PRINCIPLES, OFFENCES, ISSUES, FIXES, LICENCES, OPEN_CONS, PROP_CONS];
const labelOf = (kind, id) => KINDS[kind].options.find(o => o.id === id)?.label || id;

// ---------------------------------------------------------------------------
// The cases
// ---------------------------------------------------------------------------
// group: dpa, cma, cdpa, allowed (no law broken, no issue), issue (no law broken: ethical, cultural,
// environmental or privacy) or licence. law / licence: the right verdict. why: the judgement.
// follow (optional): { kind, answer, also (also accepted), near (never offered as a wrong answer), why }.
const CASES = [
  // --- Data Protection Act 2018 --------------------------------------------------------------
  { id: "lost-usb", group: "dpa", setting: "school", title: "The lost memory stick", party: "Hillside Academy",
    facts: "A teacher copies a spreadsheet of students' home addresses and medical notes onto a USB stick that isn't encrypted or password protected, then leaves it on the bus.",
    law: "dpa", why: "Names, addresses and medical notes are personal data about living people, and the school is responsible for them. The Data Protection Act 2018 sets the rules for how organisations look after personal data.",
    follow: { kind: "dpa", answer: "secure", why: "Personal data must be handled securely. Anyone who finds an unencrypted stick can read everything on it. Encrypting the file, or keeping it on the school's secure system, would have protected it." } },
  { id: "gym-records", group: "dpa", setting: "sport", title: "Members since 2009", party: "PowerHouse Gym",
    facts: "The gym still keeps the names, bank details and photos of every member who has left since 2009, \"just in case they come back\".",
    law: "dpa", why: "Bank details, names and photos of former members are personal data held by a business, so the Data Protection Act 2018 applies.",
    follow: { kind: "dpa", answer: "retention", why: "Personal data must be kept no longer than necessary. Once a member has left and their account is settled, the gym has no good reason to keep their bank details for years. It should delete them." } },
  { id: "old-address", group: "dpa", setting: "shopping", title: "Return to sender", party: "TalkMore Mobile, a phone network",
    facts: "Priya tells her phone network that she has moved house. Months later its records still show her old address, and a letter with her account details goes to the people now living there.",
    law: "dpa", why: "Priya's address and account details are personal data held by a company, so the Data Protection Act 2018 applies.",
    follow: { kind: "dpa", answer: "accurate", near: ["secure"], why: "Personal data must be accurate and kept up to date. Priya told them she'd moved, so they should have changed her record. Because they didn't, her details went to strangers." } },
  { id: "pizza-passport", group: "dpa", setting: "shopping", title: "Extra toppings", party: "SliceNow, a pizza delivery app",
    facts: "Before you can order a pizza, the app makes you type in your passport number, your date of birth and your religion.",
    law: "dpa", why: "A passport number, date of birth and religion are personal data, and the app collects them as a business. The Data Protection Act 2018 applies.",
    follow: { kind: "dpa", answer: "minimal", near: ["fair"], why: "Personal data must be adequate, relevant and limited to what is necessary. Delivering a pizza needs a name, an address and a way to pay. A passport number and religion have nothing to do with it." } },
  { id: "parent-numbers", group: "dpa", setting: "school", title: "Text from a tutor", party: "Oakfield School",
    facts: "The school collected parents' phone numbers so it could contact them in an emergency. It then gives the numbers to a local tutoring company, which texts parents with adverts.",
    law: "dpa", why: "Parents' phone numbers are personal data held by the school, so the Data Protection Act 2018 applies.",
    follow: { kind: "dpa", answer: "purpose", near: ["fair"], why: "Personal data must only be used for the purposes it was collected for. The numbers were collected for emergencies, not for adverts, so handing them to another company breaks that promise." } },
  { id: "secret-location", group: "dpa", setting: "health", title: "Always watching", party: "StepUp, a fitness app",
    facts: "The app records users' exact location all day, even when they aren't exercising. Its privacy notice doesn't mention this, so users have no idea.",
    law: "dpa", why: "Location data that shows where someone goes is personal data, and the app collects it as a company. The Data Protection Act 2018 applies.",
    follow: { kind: "dpa", answer: "fair", near: ["purpose", "minimal"], why: "Personal data must be used fairly, lawfully and transparently. Transparent means people are told what is collected and why. Secretly tracking users breaks this." } },
  { id: "access-refused", group: "dpa", setting: "gaming", title: "What do you know about me?", party: "Blockfort Games",
    facts: "Sam asks the company behind his favourite online game for a copy of the personal data it holds about him. It replies that the information belongs to the company and refuses to share it.",
    law: "dpa", why: "The company holds personal data about Sam, such as his account details and chat history, so the Data Protection Act 2018 applies.",
    follow: { kind: "dpa", answer: "access", near: ["fair"], why: "People have the right to see the personal data an organisation holds about them. This is called a subject access request, and the company must normally reply within one month, usually free of charge." } },
  { id: "plain-passwords", group: "dpa", setting: "gaming", title: "Passwords on show", party: "PixelPals, a games company",
    facts: "The company stores players' email addresses and passwords without any encryption. Hackers break in and post the whole list online.",
    law: "dpa", why: "The hackers broke the Computer Misuse Act, but the accused here is the company. It held players' personal data, so the Data Protection Act 2018 covers how well it looked after it.",
    follow: { kind: "dpa", answer: "secure", why: "Personal data must be handled securely. Because nothing was encrypted, the stolen list could be read and used straight away." } },
  { id: "wrong-debts", group: "dpa", setting: "money", title: "Mistaken identity", party: "QuickCredit, a loans company",
    facts: "QuickCredit mixes Leon up with someone who has the same name. Its records say he owes £2,000 he never borrowed, and it ignores his emails asking for the mistake to be fixed.",
    law: "dpa", why: "Leon's name and financial records are personal data held by a company, so the Data Protection Act 2018 applies.",
    follow: { kind: "dpa", answer: "accurate", why: "Personal data must be accurate and kept up to date. Leon has also told them it's wrong, and people have the right to have incorrect data about them corrected." } },
  { id: "club-photos", group: "dpa", setting: "sport", title: "Poster players", party: "Riverside Youth Football Club",
    facts: "The club took members' photos for their ID cards. Without asking anyone, it then uses the photos on posters around town to advertise a new kit sponsor.",
    law: "dpa", why: "Photos of people who can be identified are personal data, and the club holds them as an organisation, so the Data Protection Act 2018 applies.",
    follow: { kind: "dpa", answer: "purpose", near: ["fair"], why: "Personal data must only be used for the purposes it was collected for. The photos were taken for ID cards, not for adverts." } },
  { id: "salary-form", group: "dpa", setting: "school", title: "Football sign-up", party: "Brookside School",
    facts: "The sign-up form for an after-school football club asks for each parent's salary, their National Insurance number and the family's medical history.",
    law: "dpa", why: "Salaries, National Insurance numbers and medical history are personal data that the school would be holding, so the Data Protection Act 2018 applies.",
    follow: { kind: "dpa", answer: "minimal", near: ["fair"], why: "Personal data must be adequate, relevant and limited to what is necessary. A football club needs an emergency contact and the student's own medical needs, not parents' salaries." } },
  { id: "cctv-forever", group: "dpa", setting: "shopping", title: "Keeping the tapes", party: "MegaMart, a supermarket",
    facts: "MegaMart records its car park on CCTV to prevent crime. It keeps every recording from the last eight years, even though nothing happened on most days.",
    law: "dpa", why: "CCTV footage of people who can be identified is personal data. A business that records it has to follow the Data Protection Act 2018.",
    follow: { kind: "dpa", answer: "retention", near: ["minimal"], why: "Personal data must be kept no longer than necessary. Footage should be deleted after a short, set time unless it's needed, for example as evidence of a crime." } },
  { id: "sold-list", group: "dpa", setting: "shopping", title: "Mailing list for sale", party: "TrendyKicks, an online trainer shop",
    facts: "TrendyKicks sells its customer list, with names, email addresses and shoe sizes, to a betting company. Customers were never told this might happen.",
    law: "dpa", why: "Customers' names and email addresses are personal data held by a business, so the Data Protection Act 2018 applies.",
    follow: { kind: "dpa", answer: "fair", also: ["purpose"], why: "Selling people's data without telling them isn't fair, lawful or transparent. It also uses the data for a purpose it wasn't collected for, so either answer is accepted." } },
  { id: "reply-all", group: "dpa", setting: "school", title: "Reply all", party: "St Mary's College",
    facts: "The college emails all 300 Year 11 parents at once, with every address in the 'To' box, so everyone can see everyone else's email address.",
    law: "dpa", why: "Parents' email addresses are personal data held by the college, so the Data Protection Act 2018 applies.",
    follow: { kind: "dpa", answer: "secure", near: ["fair"], why: "Personal data must be handled securely. Putting every address in the 'To' box shared them with 300 people. Using 'Bcc' would have kept them private." } },

  // --- Computer Misuse Act 1990 ----------------------------------------------------------------
  { id: "shoulder-surf", group: "cma", setting: "school", title: "Over the shoulder", party: "Jay, a Year 10 student",
    facts: "Jay watches his friend type her password in the computer room. Later he logs in to her school account to read her messages. He doesn't change anything.",
    law: "cma", why: "Logging in to someone else's account without their permission is a crime under the Computer Misuse Act 1990, even if you only look.",
    follow: { kind: "cma", answer: "s1", why: "Jay got into an account he wasn't allowed to use, but he didn't plan another crime or change anything. That's unauthorised access to computer material: section 1." } },
  { id: "admin-guess", group: "cma", setting: "school", title: "Just to see if it works", party: "Ellie, a Year 11 student",
    facts: "Ellie guesses that the IT technician's admin password is 'Password123'. She logs in \"just to see if it works\", then logs straight out again.",
    law: "cma", why: "Using an account without permission is against the Computer Misuse Act 1990, even for a few seconds and even as a test.",
    follow: { kind: "cma", answer: "s1", why: "Ellie got in without permission but did nothing else, so it's unauthorised access to computer material: section 1." } },
  { id: "insta-guess", group: "cma", setting: "social", title: "The pet's name", party: "Ollie, aged 15",
    facts: "Ollie guesses his sister's social media password from her dog's name. He logs in on his own phone and scrolls through her private messages.",
    law: "cma", why: "Getting into someone else's account without their permission breaks the Computer Misuse Act 1990, even if it's your sister's.",
    follow: { kind: "cma", answer: "s1", why: "He accessed the account without permission but didn't plan another crime or change anything, so it's unauthorised access to computer material: section 1." } },
  { id: "bank-transfer", group: "cma", setting: "money", title: "Moving money", party: "An online fraudster",
    facts: "A hacker breaks in to a building society's computer system so that he can move money out of customers' accounts and into his own.",
    law: "cma", why: "Breaking in to a computer system without permission is a crime under the Computer Misuse Act 1990.",
    follow: { kind: "cma", answer: "s2", why: "He got in so that he could commit another crime: stealing money. That's unauthorised access with intent to commit or facilitate further offences: section 2." } },
  { id: "blackmail-email", group: "cma", setting: "school", title: "Something to hide", party: "A former student",
    facts: "A former student logs in to a teacher's email account without permission, looking for embarrassing messages so that he can blackmail the teacher.",
    law: "cma", why: "Logging in to someone's email without permission is a crime under the Computer Misuse Act 1990.",
    follow: { kind: "cma", answer: "s2", why: "He accessed the account planning a further crime, blackmail. That's unauthorised access with intent to commit or facilitate further offences: section 2." } },
  { id: "card-numbers", group: "cma", setting: "shopping", title: "Shopping spree", party: "A criminal gang",
    facts: "A gang gets into an online shop's customer database without permission and copies thousands of card numbers so they can buy things with them.",
    law: "cma", why: "Getting into a computer system without permission breaks the Computer Misuse Act 1990.",
    follow: { kind: "cma", answer: "s2", why: "They broke in to commit fraud with the stolen card numbers. Access with intent to commit or facilitate further offences is section 2." } },
  { id: "identity-theft", group: "cma", setting: "town", title: "Borrowed identities", party: "An identity thief",
    facts: "Someone hacks into a council's database to collect people's names, addresses and dates of birth, planning to take out loans in their names.",
    law: "cma", why: "Hacking into a database is unauthorised access, which is a crime under the Computer Misuse Act 1990.",
    follow: { kind: "cma", answer: "s2", why: "The hacking was a step towards fraud: taking out loans in other people's names. That's unauthorised access with intent to commit further offences: section 2." } },
  { id: "coursework-virus", group: "cma", setting: "school", title: "Deleted coursework", party: "Max, a Year 11 student",
    facts: "Max emails a file containing a virus to the school network. When it's opened, it deletes students' coursework.",
    law: "cma", why: "Deliberately spreading a virus is a crime under the Computer Misuse Act 1990.",
    follow: { kind: "cma", answer: "s3", why: "Spreading malware that deletes files is an unauthorised act with intent to impair the operation of a computer: section 3. It covers viruses and other malware, and DoS attacks." } },
  { id: "ddos-rival", group: "cma", setting: "gaming", title: "Lag attack", party: "A gamer called xNova",
    facts: "During an online tournament, xNova pays for a botnet to flood the rival team's game server with traffic until it crashes.",
    law: "cma", why: "Deliberately knocking a computer system offline is a crime under the Computer Misuse Act 1990.",
    follow: { kind: "cma", answer: "s3", why: "This is a distributed denial of service (DDoS) attack. Stopping a computer from working properly is an unauthorised act with intent to impair its operation: section 3." } },
  { id: "revenge-delete", group: "cma", setting: "work", title: "Leaving present", party: "Dana, a former office worker",
    facts: "A week after leaving her job, Dana logs in with an old password that should have been removed and deletes the company's customer records out of revenge.",
    law: "cma", why: "Dana no longer works there, so she has no permission to use the system. That breaks the Computer Misuse Act 1990.",
    follow: { kind: "cma", answer: "s3", why: "Getting in without permission is section 1, but deleting the records goes further. It's an unauthorised act with intent to impair the computer and its data: section 3, the more serious offence." } },
  { id: "defaced-site", group: "cma", setting: "school", title: "New homepage", party: "A group of Year 11 students",
    facts: "Some students get into the admin area of the school website without permission and replace the homepage with a joke picture of the head teacher.",
    law: "cma", why: "Getting into the website's admin area without permission is a crime under the Computer Misuse Act 1990.",
    follow: { kind: "cma", answer: "s3", why: "They changed the website, not just looked at it. Altering a system or its data without permission is an unauthorised act with intent to impair: section 3." } },
  { id: "worm-skins", group: "cma", setting: "gaming", title: "Free skins", party: "The creator of a 'free skins' download",
    facts: "A download that promises free skins for a popular game secretly contains a worm. It copies itself across players' computers and slows them down until they crash.",
    law: "cma", why: "Writing and spreading malware is a crime under the Computer Misuse Act 1990.",
    follow: { kind: "cma", answer: "s3", why: "A worm is malware. Spreading it to stop computers working properly is an unauthorised act with intent to impair the operation of a computer: section 3." } },

  // --- Copyright, Designs and Patents Act 1988 ---------------------------------------------------
  { id: "torrent-album", group: "cdpa", setting: "music", title: "Free download", party: "Kai, a Year 9 student",
    facts: "Instead of buying or streaming it, Kai downloads a new album from a file-sharing site that uploaded it without permission.",
    law: "cdpa", why: "Music is protected by copyright. Downloading a copy that was shared without the copyright owner's permission breaks the Copyright, Designs and Patents Act 1988." },
  { id: "youtube-song", group: "cdpa", setting: "social", title: "Background music", party: "A YouTuber with 50,000 subscribers",
    facts: "Every video on the channel uses a chart hit as its background music. The YouTuber has never asked the record label.",
    law: "cdpa", why: "Songs are protected by copyright. Using one in your videos without permission or a licence breaks the Copyright, Designs and Patents Act 1988.",
    follow: { kind: "fix", answer: "permission", why: "Only permission or a licence from the copyright owner makes it legal. Giving credit, keeping clips short and not earning money are common myths: none of them counts as permission." } },
  { id: "game-upload", group: "cdpa", setting: "gaming", title: "Sharing is caring?", party: "Zara, aged 16",
    facts: "Zara buys a PC game, then uploads the installer to a website so that anyone can download and play it for free.",
    law: "cdpa", why: "Games are protected by copyright. Buying a copy lets you play it, not share it, so uploading it breaks the Copyright, Designs and Patents Act 1988." },
  { id: "google-image", group: "cdpa", setting: "school", title: "Found it on Google", party: "Greenway Primary School",
    facts: "The school's new website uses a professional photographer's picture that a teacher found on an image search. Nobody asked the photographer or paid for it.",
    law: "cdpa", why: "Photos are protected by copyright from the moment they're taken. Finding one through a search engine doesn't make it free to use, so this breaks the Copyright, Designs and Patents Act 1988.",
    follow: { kind: "fix", answer: "permission", why: "They needed the photographer's permission or a licence: buying the image, or choosing one with a free licence such as Creative Commons. A credit on its own isn't enough." } },
  { id: "one-licence", group: "cdpa", setting: "school", title: "One key, thirty computers", party: "Westfield School's IT department",
    facts: "The school buys one licence for a photo-editing program, then uses the same licence key to install it on 30 computers.",
    law: "cdpa", why: "Software is protected by copyright, and its licence says how many copies may be used. Installing it on 30 computers with one licence is software piracy, which breaks the Copyright, Designs and Patents Act 1988." },
  { id: "cartoon-shirts", group: "cdpa", setting: "shopping", title: "Market stall merch", party: "A market stall owner",
    facts: "The stall sells T-shirts printed with a famous cartoon character. The owner copied the pictures from the internet and never bought a licence.",
    law: "cdpa", why: "Characters and artwork are protected by copyright. Copying them onto products to sell without a licence breaks the Copyright, Designs and Patents Act 1988.",
    follow: { kind: "fix", answer: "permission", why: "The stall needed a licence from the copyright owner. Companies buy licences like this to make official merchandise." } },
  { id: "match-stream", group: "cdpa", setting: "sport", title: "Free match stream", party: "The owner of a streaming website",
    facts: "The website shows live football matches by re-streaming a TV channel's coverage, without permission from the broadcaster.",
    law: "cdpa", why: "TV broadcasts are protected by copyright. Re-streaming them without permission breaks the Copyright, Designs and Patents Act 1988." },
  { id: "app-clone", group: "cdpa", setting: "software", title: "Copy, paste, profit", party: "Leo, a sixth-former",
    facts: "Leo gets hold of the source code of a paid app, changes the colours and logo, and sells it on an app store as his own.",
    law: "cdpa", why: "Program code is protected by copyright, just like books and music. Copying it and selling it without permission breaks the Copyright, Designs and Patents Act 1988." },
  { id: "film-share", group: "cdpa", setting: "music", title: "Movie night", party: "Fin, aged 15",
    facts: "Fin borrows a film on Blu-ray from a friend, copies it to his laptop and shares the file in a group chat.",
    law: "cdpa", why: "Films are protected by copyright. Copying a disc and sharing it breaks the Copyright, Designs and Patents Act 1988, even if nobody pays for it." },
  { id: "art-prints", group: "cdpa", setting: "social", title: "Credit to the artist", party: "A popular meme account",
    facts: "The account reposts an illustrator's artwork and sells prints of it, with \"credit to the artist\" in the caption. The illustrator was never asked.",
    law: "cdpa", why: "Artwork is protected by copyright. Selling prints of someone's art without permission breaks the Copyright, Designs and Patents Act 1988.",
    follow: { kind: "fix", answer: "permission", why: "Only the artist's permission, or a licence, would make it legal. \"Credit to the artist\" isn't permission, and making money from it makes things worse." } },

  // --- No law broken, and no issue: these show what the laws allow -------------------------------
  { id: "pen-test", group: "allowed", setting: "school", title: "Hired to hack", party: "SecureCheck, a security company",
    facts: "A school hires a company to try to hack into its network and find weaknesses. The head teacher signs a written agreement giving them permission first.",
    law: "none", why: "The Computer Misuse Act 1990 is about access without permission. The school gave written permission, so this is legal. It's called penetration testing, and it finds security holes before criminals do." },
  { id: "creative-commons", group: "allowed", setting: "school", title: "Photo credit", party: "Amira, a Year 10 student",
    facts: "For a school project, Amira uses a photo from a Creative Commons website. Its licence lets anyone reuse it if they credit the photographer, so she does.",
    law: "none", why: "The photographer gave permission in advance through the Creative Commons licence, and Amira followed its condition by giving credit. No law is broken." },
  { id: "sar-answered", group: "allowed", setting: "music", title: "Request answered", party: "StreamBox, a music streaming service",
    facts: "Noah asks StreamBox for a copy of all the personal data it holds about him. Three weeks later it sends him the full file, free of charge.",
    law: "none", why: "This is the Data Protection Act 2018 working as it should. People have the right to see the data held about them, and StreamBox replied within one month at no cost." },
  { id: "open-mod", group: "allowed", setting: "gaming", title: "Fork it", party: "Ben, a Year 11 student",
    facts: "Ben downloads the source code of an open source game, adds new levels, and shares his version online, just as the game's licence allows.",
    law: "none", why: "Open source licences let anyone view, change and share the code. Ben followed the licence, so he hasn't broken the Copyright, Designs and Patents Act 1988." },

  // --- No law broken: privacy ---------------------------------------------------------------------
  { id: "game-location", group: "issue", setting: "gaming", title: "Local adverts", party: "Monster Dash, a free phone game",
    facts: "The game shows adverts for shops near you. To do this it tracks your phone's location, which you agreed to when you installed it.",
    law: "none", why: "You were told and you gave consent, so no law is broken. That doesn't mean there's nothing to think about.",
    follow: { kind: "issue", answer: "privacy", why: "It's a privacy issue: a company knows where you are. Location tracking can build up a detailed picture of someone's life, so it's worth checking which apps can see where you go." } },
  { id: "cookie-ads", group: "issue", setting: "online", title: "Following you around", party: "Websites and advertisers",
    facts: "Mia clicks 'Accept all cookies' and looks at some trainers on a shop's website. For days afterwards, adverts for the same trainers follow her onto other websites.",
    law: "none", why: "Mia agreed to the cookies, so this is legal.",
    follow: { kind: "issue", answer: "privacy", why: "It's a privacy issue. Tracking cookies record the sites you visit so advertisers can build a profile of your interests." } },
  { id: "high-street-cctv", group: "issue", setting: "town", title: "More cameras", party: "Ashby Town Council",
    facts: "The council puts up 40 new CCTV cameras along the high street to cut crime, with signs telling people they're being recorded. Some shoppers say they feel watched.",
    law: "none", why: "The cameras have a clear purpose and people are told about them with signs, so the council is following the law.",
    follow: { kind: "issue", answer: "privacy", why: "It's a privacy issue: people are recorded as they go about their day. CCTV can help prevent crime, but many people don't like being watched." } },
  { id: "smart-speaker", group: "issue", setting: "home", title: "Always listening", party: "A smart speaker company",
    facts: "The smart speaker in Tom's kitchen listens all the time for its wake word. The family agreed to the terms when they set it up, but his gran isn't sure she likes it listening in.",
    law: "none", why: "The family agreed to the terms, so no law is broken.",
    follow: { kind: "issue", answer: "privacy", why: "It's a privacy issue: a device in your home is always listening, and some recordings may be stored by the company." } },
  { id: "tagged-photo", group: "issue", setting: "social", title: "Tagged", party: "Josh, Lucy's friend",
    facts: "Josh posts a group photo from a party on his social media and tags everyone in it, including Lucy, without asking her first.",
    law: "none", why: "Josh is a person sharing a photo for personal reasons, not an organisation, so the Data Protection Act doesn't apply here. No law is broken.",
    follow: { kind: "issue", answer: "privacy", why: "It's a privacy issue: Lucy didn't choose to have her photo shared and her name tagged. It's good manners to ask before posting or tagging someone." } },
  { id: "parent-tracker", group: "issue", setting: "home", title: "Where are you?", party: "Ruby's parents",
    facts: "Ruby's parents install an app on her phone that shows them exactly where she is at all times. Ruby is 15, knows about the app, but can't turn it off.",
    law: "none", why: "Parents keeping track of their child's phone isn't against the law.",
    follow: { kind: "issue", answer: "privacy", also: ["ethical"], why: "It's mainly a privacy issue: someone can always see where Ruby is. Whether it's right to track a teenager all the time is an ethical question too, so both answers are accepted." } },

  // --- No law broken: ethical ---------------------------------------------------------------------
  { id: "self-checkout", group: "issue", setting: "shopping", title: "Unexpected item", party: "FreshCo Supermarkets",
    facts: "FreshCo replaces most of its checkout staff with self-service tills. It saves money, but 60 jobs go.",
    law: "none", why: "Companies are allowed to use technology instead of staff, so none of these laws is broken.",
    follow: { kind: "issue", answer: "ethical", why: "It's an ethical issue: automation and jobs. Is it right to replace people with machines? Automation can cut costs and prices, but people lose their jobs and may need to retrain." } },
  { id: "robot-warehouse", group: "issue", setting: "work", title: "Lights-out warehouse", party: "ParcelGo, a delivery company",
    facts: "ParcelGo opens a warehouse run almost entirely by robots. It needs 300 fewer workers than its old one.",
    law: "none", why: "Using robots instead of people isn't against the law.",
    follow: { kind: "issue", answer: "ethical", why: "It's an ethical issue: automation and jobs. Robots can work around the clock and make fewer mistakes, but people lose work." } },
  { id: "self-driving", group: "issue", setting: "town", title: "The unavoidable crash", party: "AutoGo, a self-driving car company",
    facts: "AutoGo's programmers must decide what its cars should do if a crash can't be avoided: protect the passengers, or swerve and risk hurting someone else.",
    law: "none", why: "Writing these rules into software isn't against any of these laws.",
    follow: { kind: "issue", answer: "ethical", why: "It's an ethical issue: who should an AI system protect, and who is responsible when it decides? Decisions made by computers, not people, raise big questions about right and wrong." } },
  { id: "call-centre", group: "issue", setting: "work", title: "Calls per hour", party: "CallFast, a call centre company",
    facts: "CallFast tells its staff that it records every call and tracks how many calls each person answers per hour. Workers who fall behind get a warning.",
    law: "none", why: "Employers may monitor work calls if they tell staff and have a good reason, so no law is broken.",
    follow: { kind: "issue", answer: "ethical", also: ["privacy"], why: "It's an ethical issue: is it fair to watch workers this closely and judge them by the numbers? Workplace surveillance is a privacy issue too, so both answers are accepted." } },
  { id: "ai-homework", group: "issue", setting: "school", title: "Who wrote this?", party: "Nadia, a Year 11 student",
    facts: "Nadia gets an AI chatbot to write her English homework and hands it in as her own work.",
    law: "none", why: "It's against school rules, but it doesn't break any of these laws.",
    follow: { kind: "issue", answer: "ethical", why: "It's an ethical issue: it's dishonest to pass off something else's work as your own, and Nadia misses out on the learning." } },
  { id: "loot-boxes", group: "issue", setting: "gaming", title: "Mystery prizes", party: "Galaxy Raiders, a free online game",
    facts: "The game sells loot boxes: players pay real money for a random prize. Some young players spend hundreds of pounds chasing rare items.",
    law: "none", why: "Loot boxes are legal in the UK, and none of these laws covers them.",
    follow: { kind: "issue", answer: "ethical", why: "It's an ethical issue: is it fair to sell gambling-style rewards to young players who may not understand the odds?" } },

  // --- No law broken: cultural --------------------------------------------------------------------
  { id: "gp-app", group: "issue", setting: "health", title: "Book through the app", party: "Parkview GP Surgery",
    facts: "The surgery asks patients to book appointments through its app, and the phone line is often busy for an hour. Dev's grandad has no smartphone or internet at home.",
    law: "none", why: "Offering appointments through an app isn't against any of these laws.",
    follow: { kind: "issue", answer: "cultural", why: "It's a cultural issue: the digital divide. People without devices, internet access or digital skills, often older or poorer people, get left behind as services move online." } },
  { id: "online-homework", group: "issue", setting: "school", title: "Homework online", party: "Northgate School",
    facts: "All homework is now set and handed in online. Some students have no laptop or broadband at home and have to do it on a parent's phone.",
    law: "none", why: "Setting homework online isn't against the law.",
    follow: { kind: "issue", answer: "cultural", why: "It's a cultural issue: the digital divide. Not everyone has the same access to technology, so moving everything online can hold some students back. Lending laptops would help." } },
  { id: "work-from-home", group: "issue", setting: "work", title: "Office? What office?", party: "BrightPath Insurance",
    facts: "BrightPath closes its city-centre office. Staff now work from home and meet on video calls.",
    law: "none", why: "Closing an office and working online isn't against any of these laws.",
    follow: { kind: "issue", answer: "cultural", why: "It's a cultural issue: technology changes how people work. There's no commute and more flexibility, but less face-to-face contact, and some people feel isolated." } },
  { id: "message-not-call", group: "issue", setting: "social", title: "Seen at 9:42", partyLabel: "Before the court", party: "How teenagers keep in touch",
    facts: "A survey finds that most teenagers would rather send a message than make a phone call, and many talk to their friends more online than face to face.",
    law: "none", why: "This is a change in how people behave, not a crime.",
    follow: { kind: "issue", answer: "cultural", why: "It's a cultural issue: technology changes how people communicate and socialise. Staying in touch is easy, but some people worry about losing face-to-face skills." } },
  { id: "rural-signal", group: "issue", setting: "town", title: "No signal", partyLabel: "Before the court", party: "Low Fell, a rural village",
    facts: "Low Fell has no 4G signal and very slow broadband. The village café can't take card payments, and local businesses struggle to sell online.",
    law: "none", why: "A poor connection isn't anyone breaking the law.",
    follow: { kind: "issue", answer: "cultural", why: "It's a cultural issue: the digital divide affects places as well as people. Rural areas often have worse connections than cities, so people there miss out." } },
  { id: "card-only", group: "issue", setting: "shopping", title: "Card only", party: "Café Bloom",
    facts: "Café Bloom stops taking cash. Customers have to pay by card or phone, and some older regulars stop coming in.",
    law: "none", why: "In the UK, shops are allowed to refuse cash, so no law is broken.",
    follow: { kind: "issue", answer: "cultural", why: "It's a cultural issue: the digital divide. People without bank cards or smartphones, or who aren't confident with them, can be shut out as society goes cashless." } },

  // --- No law broken: environmental ---------------------------------------------------------------
  { id: "yearly-phone", group: "issue", setting: "home", title: "New phone, again", party: "Charlie, aged 16",
    facts: "Charlie upgrades to the newest phone every year, even though the old one still works. The old phones end up in a drawer or the bin.",
    law: "none", why: "Buying a new phone isn't against the law.",
    follow: { kind: "issue", answer: "environmental", why: "It's an environmental issue: e-waste. Devices contain toxic materials and are hard to recycle, and a lot of e-waste ends up in landfill. Keeping devices longer, or recycling them properly, helps." } },
  { id: "data-centre", group: "issue", setting: "online", title: "Power hungry", party: "StreamFlix, a video streaming company",
    facts: "StreamFlix builds a huge new data centre to store and stream its films. It uses as much electricity as a small town and needs constant cooling.",
    law: "none", why: "Building a data centre isn't against any of these laws.",
    follow: { kind: "issue", answer: "environmental", why: "It's an environmental issue: data centres use huge amounts of energy to run and cool their servers. If that electricity comes from fossil fuels, it adds to carbon emissions." } },
  { id: "rare-metals", group: "issue", setting: "work", title: "What's inside", party: "A phone manufacturer",
    facts: "To make its phones, a company buys metals such as cobalt and lithium. They're dug out of mines that damage the land and pollute rivers nearby.",
    law: "none", why: "Buying metals from mines isn't covered by any of these laws.",
    follow: { kind: "issue", answer: "environmental", why: "It's an environmental issue: devices need metals that have to be mined, which destroys habitats and pollutes water. Using devices for longer and recycling them reduces the need for new mining." } },
  { id: "computers-on", group: "issue", setting: "school", title: "Lights on, nobody home", party: "Eastbrook School",
    facts: "Eastbrook School leaves its 200 computers switched on every night and all weekend, so they're ready on Monday morning.",
    law: "none", why: "Leaving computers on isn't against the law.",
    follow: { kind: "issue", answer: "environmental", why: "It's an environmental issue: energy use. Leaving computers on wastes electricity. Switching them off, or using power-saving settings, saves energy and money." } },
  { id: "crypto-mining", group: "issue", setting: "money", title: "Mining money", party: "A cryptocurrency mining company",
    facts: "The company runs a warehouse full of computers non-stop to mine cryptocurrency. It uses as much electricity as thousands of homes.",
    law: "none", why: "Mining cryptocurrency is legal in the UK, and none of these laws covers it.",
    follow: { kind: "issue", answer: "environmental", why: "It's an environmental issue: running and cooling thousands of computers non-stop uses an enormous amount of energy." } },
  { id: "laptop-upgrade", group: "issue", setting: "school", title: "Shiny new laptops", party: "Hilltop Academy",
    facts: "The academy replaces 300 laptops that still work perfectly, just to get the newest model.",
    law: "none", why: "Buying new laptops isn't against any of these laws.",
    follow: { kind: "issue", answer: "environmental", why: "It's an environmental issue: making new devices takes energy and mined materials, and the old ones become e-waste. Using, repairing or passing on devices for longer reduces the impact." } },

  // --- Software licences --------------------------------------------------------------------------
  { id: "charity-editor", group: "licence", setting: "software", title: "No budget", partyLabel: "The client", party: "Paws for Thought, an animal charity",
    facts: "The charity needs an image editor for its posters. It has no money to spend, and a volunteer would like to add a feature to the program.",
    licence: "open", why: "Open source fits: it's usually free, and because the source code is available, the volunteer is allowed to change it.",
    follow: { kind: "openCon", answer: "community", why: "With open source there's usually no company to call. Help comes from forums and an online community of users and developers." } },
  { id: "studio-release", group: "licence", setting: "gaming", title: "Three years in the making", partyLabel: "The client", party: "Moonbeam Studios",
    facts: "The studio has spent three years making a game. It wants to sell it and stop anyone copying or changing its code.",
    licence: "proprietary", why: "A proprietary licence keeps the source code closed. Players pay for a licence to use the game but can't modify or share it." },
  { id: "hospital-system", group: "licence", setting: "health", title: "Can't fail", partyLabel: "The client", party: "St Luke's Hospital",
    facts: "The hospital needs software to manage patient appointments. It must have guaranteed support from the company 24 hours a day, and regular tested updates.",
    licence: "proprietary", why: "Proprietary software usually comes with official support and updates from the company that makes it, which matters when a system can't be allowed to fail.",
    follow: { kind: "propCon", answer: "cost", why: "Proprietary licences usually cost money, and the hospital can't see or change the code to fit its own needs." } },
  { id: "student-editor", group: "licence", setting: "software", title: "Make it your own", partyLabel: "The client", party: "Aisha, a Year 11 programmer",
    facts: "Aisha wants a free code editor that she can add her own features to, then share her improved version with her computing club.",
    licence: "open", why: "Open source licences let you see the source code, modify it and share your version, usually for free." },
  { id: "security-check", group: "licence", setting: "work", title: "Check every line", partyLabel: "The client", party: "A government department",
    facts: "The department wants its own experts to read every line of code in the software it uses, to be sure there are no hidden security holes.",
    licence: "open", why: "With open source software the source code is available, so anyone, including the department's own experts, can inspect it.",
    follow: { kind: "openCon", answer: "community", why: "Open source software usually has no company offering a support contract. Help comes from the community, so the department may need its own experts to fix problems." } },
  { id: "bank-software", group: "licence", setting: "money", title: "Specialist support", partyLabel: "The client", party: "Lakeland Building Society",
    facts: "It needs specialist banking software that comes with a support contract, training for staff, and a company that is responsible if something goes wrong.",
    licence: "proprietary", why: "Proprietary software is sold by a company that provides support, training and updates, often under a contract.",
    follow: { kind: "propCon", answer: "cost", why: "Proprietary software usually has to be paid for, and the building society can't modify the code itself. It relies on the company for any changes." } },
  { id: "revision-app", group: "licence", setting: "software", title: "Better together", partyLabel: "The client", party: "Sunil, who made a revision app",
    facts: "Sunil wants other programmers to be able to improve his app for free and share their improvements with everyone.",
    licence: "open", why: "An open source licence lets other people view, change and share the code, so a community can improve it together." },
  { id: "school-office", group: "licence", setting: "school", title: "A thousand users", partyLabel: "The client", party: "Hilltop School",
    facts: "The school needs a word processor, spreadsheets and presentation software for 1,000 students. The budget is tight, and staff are happy to get help from online forums.",
    licence: "open", why: "Open source office software is usually free, so it costs nothing for 1,000 users, and community forums can provide the help." },
];

// Case numbers: fixed for each case, but shuffled, so a number never hints at which law applies
// (the bank above is grouped by law).
const hashId = id => [...id].reduce((h, ch) => (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0, 7);
const CASE_NO = new Map(CASES.slice().sort((a, b) => hashId(a.id) - hashId(b.id)).map((c, i) => [c.id, i + 1]));

// ---------------------------------------------------------------------------
// Drawing a session: a balanced mix, avoiding cases seen recently
// ---------------------------------------------------------------------------
function loadRecent() {
  try {
    const list = JSON.parse(localStorage.getItem(RECENT_KEY));
    return Array.isArray(list) ? list.filter(x => typeof x === "string") : [];
  } catch { return []; }
}
function saveRecent(ids) {
  const list = [...ids, ...loadRecent().filter(id => !ids.includes(id))].slice(0, 45);
  try { localStorage.setItem(RECENT_KEY, JSON.stringify(list)); } catch {}
}

function drawSession() {
  const recent = loadRecent();
  // Unseen cases first (shuffled), then the ones seen longest ago.
  const fresh = list => [
    ...shuffle(list.filter(c => !recent.includes(c.id))),
    ...list.filter(c => recent.includes(c.id)).sort((a, b) => recent.indexOf(b.id) - recent.indexOf(a.id)),
  ];
  const picks = [];
  const take = (list, n) => { for (const c of fresh(list)) { if (n <= 0) break; if (!picks.includes(c)) { picks.push(c); n--; } } };
  const group = g => CASES.filter(c => c.group === g);
  take(group("dpa"), 2);
  take(group("cma"), 2);
  take(group("cdpa"), 1);
  // Three different kinds of issue.
  for (const kind of shuffle(["privacy", "ethical", "cultural", "environmental"]).slice(0, 3)) {
    take(group("issue").filter(c => c.follow.answer === kind), 1);
  }
  take(group("licence"), 1);
  take([...group("allowed"), ...group("cdpa")], 1);
  return shuffle(picks).slice(0, CASES_PER_SESSION);
}

function stepsFor(c) {
  const main = c.licence ? { kind: "licence", answer: c.licence, why: c.why } : { kind: "law", answer: c.law, why: c.why };
  return c.follow ? [main, c.follow] : [main];
}

// The answers to show for a step: the right one, anything also accepted, and wrong answers that
// can't be argued for (`near` is never offered).
function optionsFor(step) {
  const kind = KINDS[step.kind];
  let list = kind.options;
  if (kind.pick && list.length > kind.pick) {
    const keep = [step.answer, ...(step.also || [])];
    const wrong = shuffle(list.filter(o => !keep.includes(o.id) && !(step.near || []).includes(o.id)));
    const chosen = new Set([...keep, ...wrong.slice(0, kind.pick - keep.length).map(o => o.id)]);
    list = list.filter(o => chosen.has(o.id));
  }
  return kind.order === "shuffle" ? shuffle(list) : list;
}
const isRight = (step, id) => id === step.answer || (step.also || []).includes(id);

// ---------------------------------------------------------------------------
// The session
// ---------------------------------------------------------------------------
let s = null;

function start() {
  const cases = drawSession();
  s = {
    cases, index: 0, steps: [], step: 0, answering: false, finished: false,
    score: 0, streak: 0, bestStreak: 0, right: 0, total: 0, badge: false,
    results: cases.map(() => ({ right: 0, total: 0 })), log: [],
  };
  Arcade.combo = 0;
  Arcade._showCombo();
  $("stage").classList.remove("is-overlay");
  $("overlay").classList.add("hidden");
  $("ov-results").classList.add("hidden");
  $("ov-intro").classList.remove("hidden");
  $("quit").classList.remove("hidden");
  $("docket").classList.remove("hidden");
  $("docket").style.setProperty("--n", cases.length);
  saveRecent(cases.map(c => c.id));
  showCase();
}

function showCase() {
  const c = s.cases[s.index];
  s.steps = stepsFor(c);
  s.step = 0;
  const setting = SETTINGS[c.setting] || SETTINGS.online;
  $("case-no").textContent = `Case no. ${String(CASE_NO.get(c.id)).padStart(3, "0")}`;
  $("case-setting").innerHTML = `${lawIcon(setting.icon, 13)}<span>${escapeHtml(setting.label)}</span>`;
  $("case-title").textContent = c.title;
  $("party-label").textContent = c.partyLabel || (c.licence ? "The client" : "The accused");
  $("party").textContent = c.party;
  $("facts").textContent = c.facts;
  $("verdict").innerHTML = "";
  $("verdict").classList.remove("is-struck");
  $("case").classList.remove("is-upheld");
  $("ruled").innerHTML = "";
  $("ruled").classList.add("hidden");
  renderStep();
  renderHud();
  renderDocket();
  $("case-title").focus({ preventScroll: true });
  // On a phone the new case starts above the fold: bring the case file into view.
  revealTop($("case"));
}

function renderStep() {
  const step = s.steps[s.step];
  const kind = KINDS[step.kind];
  $("step-label").textContent = s.step === 0 ? "Your verdict" : "Follow-up question";
  $("question").textContent = kind.q;
  $("options").className = `law-options law-options--${step.kind}`;
  $("options").innerHTML = optionsFor(step).map((o, i) => `
    <button type="button" class="law-opt" data-id="${o.id}" aria-keyshortcuts="${i + 1}">
      <span class="kbd law-opt__key" aria-hidden="true">${i + 1}</span>
      ${o.icon ? `<span class="law-opt__icon" aria-hidden="true">${lawIcon(o.icon, 18)}</span>` : ""}
      <span class="law-opt__text">${o.sub && step.kind === "cma" ? `<span class="law-opt__sub">${escapeHtml(o.sub)}</span>` : ""}<span class="law-opt__label">${escapeHtml(o.label)}</span>${o.sub && step.kind !== "cma" ? `<span class="law-opt__sub">${escapeHtml(o.sub)}</span>` : ""}</span>
      <span class="law-opt__mark" aria-hidden="true"></span>
    </button>`).join("");
  hideFeedback($("judgement"));
  $("next-row").classList.add("hidden");
  s.answering = true;
}

function answer(id) {
  if (!s || !s.answering) return;
  s.answering = false;
  const c = s.cases[s.index];
  const step = s.steps[s.step];
  const ok = isRight(step, id);
  const main = s.step === 0;
  const picked = $("options").querySelector(`[data-id="${CSS.escape(id)}"]`);

  $("options").classList.add("is-done");
  $("options").querySelectorAll(".law-opt").forEach(b => {
    const right = isRight(step, b.dataset.id);
    b.disabled = true;
    b.classList.toggle("is-correct", right);
    b.classList.toggle("is-wrong", b === picked && !right);
    b.classList.toggle("is-picked", b === picked);
    if (right) b.setAttribute("aria-label", `${b.querySelector(".law-opt__label").textContent} (correct answer)`);
    else if (b === picked) b.setAttribute("aria-label", `${b.querySelector(".law-opt__label").textContent} (your answer, incorrect)`);
    const mark = b.querySelector(".law-opt__mark");
    mark.innerHTML = right ? icon("check", 18) : b === picked ? icon("x", 18) : "";
  });

  s.total++;
  s.results[s.index].total++;
  let gained = 0;
  if (ok) {
    s.streak++;
    s.right++;
    s.results[s.index].right++;
    s.bestStreak = Math.max(s.bestStreak, s.streak);
    gained = (main ? POINTS.main : POINTS.follow) + Math.min((s.streak - 1) * POINTS.step, POINTS.maxBonus);
    s.score += gained;
    Arcade.hit(main ? 5 : 4, picked);
    if (s.streak === BADGE.streak) {
      s.badge = true;
      Arcade.unlock(BADGE.id);
    }
  } else {
    s.streak = 0;
    Arcade.miss($("options"));
  }
  strike(ok, gained);
  s.log.push({ c, step, picked: id, ok });

  const answerLabel = labelOf(step.kind, step.answer);
  const head = ok
    ? `<b>Correct${gained ? ` · +${gained}` : ""}.</b>`
    : `<b>Not quite.</b> The answer is <b>${escapeHtml(answerLabel)}</b>.`;
  showFeedback($("judgement"), ok, `<span class="law-judgement__label">Judgement</span>${head} ${escapeHtml(step.why)}`);

  const lastStep = s.step >= s.steps.length - 1;
  const lastCase = s.index >= s.cases.length - 1;
  $("next").innerHTML = !lastStep
    ? `Follow-up question ${icon("arrow", 16)}`
    : lastCase ? `See the results ${icon("arrow", 16)}` : `Next case ${icon("arrow", 16)}`;
  $("next-row").classList.remove("hidden");
  renderHud();
  if (lastStep) renderDocket();
  $("next").focus({ preventScroll: true });
  // Keep the judgement and the button on screen (a phone, or a short window).
  revealBottom($("next-row"));
}

// The gavel moment: a strike and a stamp on the case file.
function strike(ok, gained) {
  const v = $("verdict");
  v.innerHTML = ok
    ? `<span class="law-gavel">${lawIcon("gavel", 22)}</span><span class="law-stamp law-stamp--good">Upheld${gained ? ` <b>+${gained}</b>` : ""}</span>`
    : `<span class="law-stamp law-stamp--bad">Overruled</span>`;
  v.classList.remove("is-struck");
  $("case").classList.remove("is-upheld");
  void v.offsetWidth;
  v.classList.add("is-struck");
  if (ok) $("case").classList.add("is-upheld");
}

function next() {
  if (!s || s.answering || s.finished) return;
  if (s.step < s.steps.length - 1) {
    const done = s.log[s.log.length - 1];
    addRuled(done);
    s.step++;
    $("verdict").innerHTML = "";
    $("case").classList.remove("is-upheld");
    renderStep();
    $("question").focus({ preventScroll: true });
    return;
  }
  s.index++;
  if (s.index >= s.cases.length) finishSession();
  else showCase();
}

// The first ruling, kept as one line once the follow-up is asked.
function addRuled({ step, picked, ok }) {
  const label = escapeHtml(labelOf(step.kind, step.answer));
  $("ruled").innerHTML = `<div class="law-ruled__row ${ok ? "is-good" : "is-bad"}">
    ${icon(ok ? "check-circle" : "x-circle", 18)}
    <span><span class="law-ruled__q">Verdict</span> <b>${label}</b>${ok ? "" : ` <span class="law-ruled__yours">· you said ${escapeHtml(labelOf(step.kind, picked))}</span>`}</span>
  </div>`;
  $("ruled").classList.remove("hidden");
}

function renderHud() {
  $("case-num").textContent = s ? `${Math.min(s.index + 1, s.cases.length)}/${s.cases.length}` : "–";
  $("score").textContent = fmtNum(s ? s.score : 0);
  $("streak").textContent = s ? s.streak : 0;
}

function renderDocket() {
  const words = { good: "all right", mixed: "partly right", bad: "wrong" };
  $("docket").innerHTML = s.cases.map((c, i) => {
    const r = s.results[i];
    const done = i < s.index || (i === s.index && r.total === stepsFor(c).length);
    const state = done ? (r.right === r.total ? "good" : r.right ? "mixed" : "bad") : i === s.index ? "current" : "";
    const text = done ? `Case ${i + 1}: ${words[state]}` : i === s.index ? `Case ${i + 1}: in progress` : `Case ${i + 1}: waiting`;
    return `<li class="${state ? "is-" + state : ""}"${i === s.index && !done ? ' aria-current="step"' : ""}><span class="sr-only">${text}</span></li>`;
  }).join("");
}

function finishSession() {
  if (!s || s.finished) return;
  s.finished = true;
  s.answering = false;
  const heard = s.results.filter(r => r.total).length;
  const { record } = Arcade.finish(GAME_ID, s.score, { xp: 10 + s.right * 2 });
  $("best").textContent = fmtNum(getBest(GAME_ID));
  $("quit").classList.add("hidden");
  renderDocket();

  const pct = s.total ? Math.round(s.right / s.total * 100) : 0;
  const title = pct >= 90 ? "Outstanding judging" : pct >= 70 ? "Sound judgement" : pct >= 50 ? "Court adjourned" : "Court adjourned: time to revise";
  const daily = dailyChallenge();
  let summary = `You got <b>${s.right} of ${s.total}</b> verdicts right across ${plural(heard, "case")}.`;
  if (daily.game.id === GAME_ID) summary += s.score >= daily.target ? " Today's challenge is complete." : ` Today's challenge is ${fmtNum(daily.target)} points.`;
  const hasBadge = Boolean(Profile.get().badges[BADGE.id]);
  $("stage").classList.add("is-overlay");
  $("overlay").classList.remove("hidden");
  $("ov-intro").classList.add("hidden");
  $("ov-results").classList.remove("hidden");
  renderResults($("results-main"), {
    title,
    summary,
    stats: [
      ["Score", fmtNum(s.score), record ? "New best" : `Best ${fmtNum(getBest(GAME_ID))}`],
      ["Verdicts right", `${s.right}/${s.total}`, `${pct}%`],
      ["Best streak", String(s.bestStreak), s.badge ? "Badge earned" : hasBadge ? "Badge held" : `Badge at ${BADGE.streak}`],
    ],
    actions: [{ label: "Hear more cases", primary: true, icon: "refresh", onClick: start }, { label: "All games", href: "/#games" }],
  });
  // renderResults shows the element it draws into; the panel around it is what we toggle.
  $("results-main").classList.remove("hidden");
  renderReview();
  revealTop($("stage"));
}

function renderReview() {
  const wrong = s.log.filter(l => !l.ok);
  $("review-title").textContent = wrong.length ? `Verdicts to review (${wrong.length})` : "Verdicts to review";
  $("review").innerHTML = wrong.length ? wrong.map(({ c, step, picked }) => `
    <article class="law-review__item">
      <div class="law-review__case">${escapeHtml(c.title)}</div>
      <div class="law-review__q">${escapeHtml(KINDS[step.kind].q)}</div>
      <div class="law-review__answers">
        <span class="law-review__yours">${icon("x", 14)}<span><span class="sr-only">Your answer: </span>${escapeHtml(labelOf(step.kind, picked))}</span></span>
        <span class="law-review__right">${icon("check", 14)}<span><span class="sr-only">Correct answer: </span>${escapeHtml(labelOf(step.kind, step.answer))}</span></span>
      </div>
      <p class="law-review__why">${escapeHtml(step.why)}</p>
    </article>`).join("")
    : `<p class="law-review__none">${icon("check-circle", 18)}<span>Nothing to review: every verdict stood.</span></p>`;
}

function quit() {
  if (!s || s.finished) return;
  if (s.total) { finishSession(); return; }
  // Nothing answered yet: back to the start, with no play recorded.
  s = null;
  $("quit").classList.add("hidden");
  $("docket").classList.add("hidden");
  $("stage").classList.add("is-overlay");
  $("overlay").classList.remove("hidden");
  $("ov-results").classList.add("hidden");
  $("ov-intro").classList.remove("hidden");
  renderHud();
  renderGoal();
  $("start").focus();
}

function renderGoal() {
  const daily = dailyChallenge();
  const best = getBest(GAME_ID);
  let text = "";
  if (daily.game.id === GAME_ID && !daily.done) text = `Today's challenge: score <b>${fmtNum(daily.target)}</b> in one session for <b>+${daily.reward} XP</b>.`;
  else if (best) text = `Your best so far: <b>${fmtNum(best)}</b>.`;
  else text = `A strong session scores <b>${fmtNum(GAMES.find(g => g.id === GAME_ID)?.daily.target || 300)}</b> or more.`;
  $("goal").innerHTML = text;
}

// ---------------------------------------------------------------------------
// Wiring
// ---------------------------------------------------------------------------
$("best").textContent = fmtNum(getBest(GAME_ID));
renderGoal();
$("start").addEventListener("click", start);
$("next").addEventListener("click", next);
$("quit").addEventListener("click", quit);
$("options").addEventListener("click", e => {
  const b = e.target.closest(".law-opt");
  if (b && !b.disabled) answer(b.dataset.id);
});

document.addEventListener("keydown", e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  if (e.target.closest("input, textarea, select, [contenteditable='true']") || document.querySelector(".modal.is-open")) return;
  const onControl = e.target.closest("button, a, summary");
  if (!s || s.finished) {
    // On the start panel, Enter opens court.
    if (e.key === "Enter" && !onControl && !s && !$("ov-intro").classList.contains("hidden")) { e.preventDefault(); start(); }
    return;
  }
  if (s.answering && /^[1-9]$/.test(e.key)) {
    const b = $("options").querySelectorAll(".law-opt")[Number(e.key) - 1];
    if (b) { e.preventDefault(); answer(b.dataset.id); }
    return;
  }
  if (e.key === "Enter" && !onControl && !$("next-row").classList.contains("hidden")) { e.preventDefault(); next(); }
});

// For tests and the curious: the size of the case bank.
window.CyberCourt = { cases: CASES.length, groups: CASES.reduce((m, c) => ((m[c.group] = (m[c.group] || 0) + 1), m), {}) };
