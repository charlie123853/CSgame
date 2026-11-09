// Tech Dilemmas (J277 1.6 Ethical, legal, cultural and environmental impact): real scenarios, each
// with points to sort into the five kinds of impact in the specification, plus open source and
// proprietary licences and which law applies. Each point is written to fit one kind clearly.
(() => {
"use strict";

const IMPACTS = { ethical: "Ethical", legal: "Legal", cultural: "Cultural", environmental: "Environmental", privacy: "Privacy" };
const MEANS = {
  ethical: "Ethical issues are about what's right and fair",
  legal: "Legal issues are about what the law says",
  cultural: "Cultural issues are about how technology changes the way people live and behave",
  environmental: "Environmental issues are about energy, materials, pollution and waste",
  privacy: "Privacy issues are about personal data and being watched",
};

const SCENARIOS = [
  { title: "A supermarket replaces most of its checkouts with self-checkout machines", points: [
    ["ethical", "Is it fair to replace checkout staff with machines, just to save the company money?"],
    ["cultural", "Shopping becomes a quick trip, with much less chatting to anyone."],
    ["environmental", "Every machine uses electricity, and becomes e-waste when it's replaced."],
    ["legal", "The card payments the machines take must be kept secure, as the Data Protection Act requires."],
    ["privacy", "A camera on each machine records every shopper's face."],
  ] },
  { title: "A council puts face-recognition cameras all over the town centre", points: [
    ["privacy", "Everyone's face is scanned and recorded as they walk past, without being asked."],
    ["legal", "The council has to follow the Data Protection Act for every image it stores."],
    ["ethical", "The system makes more mistakes with some groups of people, so they're wrongly stopped more often."],
    ["cultural", "People start to act differently in public, knowing they're always being watched."],
    ["environmental", "Hundreds of cameras and a data centre run day and night, using a lot of energy."],
  ] },
  { title: "A phone company brings out a new phone every year", points: [
    ["environmental", "Millions of old phones are thrown away, and their toxic metals end up in landfill."],
    ["environmental", "Mining the rare metals in each phone damages the land around the mines."],
    ["ethical", "Some of the metals are mined by workers paid very little, in dangerous conditions."],
    ["cultural", "People feel they need the newest phone to fit in with their friends."],
    ["legal", "Copying the phone's software and selling it would break the Copyright, Designs and Patents Act."],
  ] },
  { title: "A social network uses an algorithm to choose what you see", points: [
    ["privacy", "It records everything you look at, and for how long, to build up a profile of you."],
    ["ethical", "It shows people more and more extreme posts, because those keep them scrolling."],
    ["cultural", "People spend hours scrolling instead of seeing friends face to face."],
    ["legal", "If you ask, the law says it must show you the personal data it holds about you."],
    ["environmental", "Its data centres need huge amounts of electricity, and water to keep them cool."],
  ] },
  { title: "A school gives every pupil a laptop to take home", points: [
    ["environmental", "Hundreds of laptops need charging every night, and will one day become e-waste."],
    ["privacy", "Monitoring software records every website each pupil visits."],
    ["legal", "The school may only install software it has licences for, or it breaks copyright law."],
    ["cultural", "Lessons change: pupils research online instead of reading textbooks."],
    ["ethical", "Is it right to sell pupils' laptops to a company that wipes them badly, to save money?"],
  ] },
];
const impact = (scenario, [answer, text]) => ({
  kind: "impact", prompt: scenario.title, fact: text, answer, logText: `${scenario.title}: ${text}`,
  options: Object.entries(IMPACTS), why: `${MEANS[answer]}.`,
});

const LICENCES = [
  ["open", "Anyone can see, change and share the source code"],
  ["open", "Free to use, and others can improve it and share their changes"],
  ["open", "Linux, LibreOffice and Firefox are examples"],
  ["proprietary", "Usually paid for, and you can't see or change the source code"],
  ["proprietary", "Comes with support and tested updates from the company that made it"],
  ["proprietary", "You can't legally copy it or give it to your friends"],
  ["proprietary", "Microsoft Office and Adobe Photoshop are examples"],
];
const LICENCE_WHY = {
  open: "Open source software comes with its source code, which anyone may study, change and share, usually for free.",
  proprietary: "Proprietary software is owned by a company: you buy a licence to use it, but can't see, change or copy the code.",
};
const licence = ([answer, text]) => ({ kind: "licence", prompt: "Open source or proprietary software?", fact: text, answer,
  options: [["open", "Open source"], ["proprietary", "Proprietary"]], why: LICENCE_WHY[answer] });

const LAWS = [
  ["cma", "Guessing a teacher's password to change your marks on the school system"],
  ["cma", "Writing a virus and spreading it to other people's computers"],
  ["cdpa", "Selling copies of a film you downloaded"],
  ["cdpa", "Putting someone else's photos on your website without permission"],
  ["dpa", "A company keeps customers' details for years after they leave, with no reason"],
  ["dpa", "A shop sells its customers' email addresses to another company without asking"],
];
const LAW_NAMES = { dpa: "Data Protection Act 2018", cma: "Computer Misuse Act 1990", cdpa: "Copyright, Designs and Patents Act 1988" };
const LAW_WHY = {
  dpa: "The Data Protection Act 2018 controls how personal data is collected, used, kept and shared.",
  cma: "The Computer Misuse Act 1990 makes it illegal to get into or change a computer system without permission, or spread malware.",
  cdpa: "The Copyright, Designs and Patents Act 1988 protects people's creative work, like films, music, photos and software, from being copied.",
};
const law = ([answer, text]) => ({ kind: "law", prompt: "Which law does this break?", fact: text, answer, options: Object.entries(LAW_NAMES), why: LAW_WHY[answer] });

function plan() {
  const [first, second] = shuffle(SCENARIOS);
  // Four points from each of two scenarios, so you see a scenario from several sides.
  const a = shuffle(first.points).slice(0, 4).map(p => impact(first, p));
  const b = shuffle(second.points).slice(0, 4).map(p => impact(second, p));
  const lic = shuffle(LICENCES), laws = shuffle(LAWS);
  const open = lic.find(l => l[0] === "open"), prop = lic.find(l => l[0] === "proprietary"), any = lic.find(l => l !== open && l !== prop);
  return [a[0], a[1], licence(open), a[2], a[3], law(laws[0]), b[0], licence(prop), b[1], b[2], licence(any), b[3]];
}

const round = playRound({
  gameId: "dilemma", badge: "big-thinker", perfectTitle: "A big thinker",
  kinds: { impact: "Impacts", licence: "Licences", law: "The law" },
  plan,
});
// For automated tests.
window.TechDilemmas = { SCENARIOS, LICENCES, LAWS, plan, round };
})();
