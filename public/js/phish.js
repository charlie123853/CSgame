// Phish Finder (J277 1.4 Network security: social engineering): find the warning signs in phishing
// emails, texts and web pages; decide whether a message is phishing or genuine; and name the social
// engineering trick (phishing, blagging, shouldering, baiting). Every company and address is made up.
(() => {
"use strict";
const pickOne = list => list[Math.floor(Math.random() * list.length)];
const joinAnd = list => (list.length < 2 ? list.join("") : `${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}`);

// --- Messages ---------------------------------------------------------------------------------------
// A message is a list of parts. A part with a flag is a warning sign (label: the sign in a few words;
// flag: why). Any other part isn't one, and ok says why, for anyone who clicks it.
const NOUN = { email: "email", text: "text message", web: "web page", dm: "message" };
const SPOT = [
  { type: "email", title: "An email from 'Northway Bank'", avatar: "N", parts: [
    { slot: "from", text: "Northway Bank <alerts@northway-bank.account-check.xyz>", label: "a fake sender address",
      flag: "The address ends account-check.xyz, not the bank's own website. Anyone can type 'Northway Bank' in front of a made-up address." },
    { slot: "date", text: "Mon 9 Nov, 08:14", ok: "The date is just when it was sent." },
    { slot: "greet", text: "Dear valued customer,", label: "a greeting without your name", flag: "Your real bank knows your name and uses it." },
    { slot: "p", text: "We have noticed unusual activity, so your account will be closed in 24 hours unless you act now.", label: "pressure to act fast",
      flag: "Deadlines and threats rush you, so you don't stop and think." },
    { slot: "p", text: "To keep it open, confirm your card number, password and PIN on our secure page.", label: "a request for your password and PIN",
      flag: "A bank never asks for your password or PIN by email." },
    { slot: "link", text: "Confirm my details", url: "http://northway-bank.account-check.xyz/confirm", label: "a link to the wrong website",
      flag: "The link goes to account-check.xyz, not the bank's real website." },
    { slot: "footer", text: "Northway Bank plc · 1 Market Street, Leeds", ok: "A footer with an address isn't a warning sign, though it doesn't prove the email is real either." },
  ] },
  { type: "text", title: "A text from 'ParcelGo'", sender: "ParcelGo", parts: [
    { slot: "time", text: "Today 10:02", ok: "The time is just when it arrived." },
    { slot: "bubble", text: "ParcelGo: we couldn't deliver your parcel because of an unpaid fee of £1.45.", label: "a surprise fee",
      flag: "You weren't expecting a fee. Scammers ask for a tiny amount to get your card details." },
    { slot: "bubble", text: "Your tracking number is PG-48213.", ok: "A tracking number isn't a warning sign, though scammers often add one to look real." },
    { slot: "bubble", text: "Pay within 12 hours or it will be sent back.", label: "pressure to act fast", flag: "A deadline rushes you into paying before you check." },
    { slot: "link", text: "parcelgo-redeliver.top/pay", url: "", label: "a link to a strange website",
      flag: "That isn't ParcelGo's website: it's a look-alike address ending .top." },
    { slot: "bubble", text: "Kind regard's, ParcelGo Delivery Team", label: "spelling mistakes", flag: "Real companies check their messages. \"Regard's\" is a mistake a scammer makes." },
  ] },
  { type: "email", title: "A prize email from 'StreamBox'", avatar: "S", parts: [
    { slot: "from", text: "StreamBox Prizes <winner@streambox-prizes.biz>", label: "a look-alike sender address",
      flag: "streambox-prizes.biz isn't StreamBox's own website: it's made to look like it." },
    { slot: "subject", text: "You've WON a StreamBox X console!!!", label: "a prize that's too good to be true",
      flag: "You didn't enter a competition. A surprise prize is bait." },
    { slot: "greet", text: "Hi Alex,", ok: "Using your name isn't a warning sign, though scammers can find your name too." },
    { slot: "p", text: "To claim it, just pay the £2.99 delivery charge with your card.", label: "a request for card details",
      flag: "A free prize that needs your card details is a trick to steal them." },
    { slot: "attach", text: "Claim_form.exe", label: "an unexpected attachment", flag: "A .exe file is a program. Opening it could install malware." },
    { slot: "p", text: "Hurry, the offer end's at midnite!", label: "a rush, with spelling mistakes", flag: "A deadline rushes you, and the mistakes show it isn't from a real company." },
    { slot: "sign", text: "The StreamBox team", ok: "A sign-off isn't a warning sign on its own." },
  ] },
  { type: "email", title: "An email from 'Oakfield School IT'", avatar: "O", parts: [
    { slot: "from", text: "Oakfield IT <it-support@oakfie1d-school.com>", label: "a look-alike sender address",
      flag: "Look closely: 'oakfie1d' has a 1 instead of an l, and your school's addresses end oakfieldschool.org.uk." },
    { slot: "to", text: "maya.k@oakfieldschool.org.uk", ok: "That's your own school address. It's the sender's address that's wrong." },
    { slot: "greet", text: "Dear user,", label: "a greeting without your name", flag: "Your school knows your name." },
    { slot: "p", text: "Your mailbox is full and will be deleted today.", label: "a threat to rush you", flag: "A scary deadline is there to stop you checking." },
    { slot: "p", text: "Reply with your username and password so we can upgrade it.", label: "a request for your password",
      flag: "IT staff never need your password: they can reset an account without it." },
    { slot: "sign", text: "Thanks, the Oakfield School IT team", ok: "A sign-off isn't a warning sign on its own." },
  ] },
  { type: "web", title: "A 'StreamFlix' login page", brand: "StreamFlix", parts: [
    { slot: "url", text: "http://streamflix.account-verify.net/login", label: "the wrong web address",
      flag: "The site is account-verify.net, not StreamFlix's own. It isn't even https." },
    { slot: "banner", text: "Your session has expired. Log in within 5 minutes or your account will be deleted.", label: "pressure to act fast",
      flag: "A countdown rushes you into typing before you've checked the address." },
    { slot: "field", text: "Email address", ok: "A login page asking for your email address is normal." },
    { slot: "field", text: "Password", ok: "A login page asking for your password is normal: the question is whether the page is real." },
    { slot: "field", text: "Card number and security code", label: "card details just to log in", flag: "You never need your card number and security code just to log in." },
    { slot: "button", text: "Log in", ok: "Every login page has a button." },
  ] },
  { type: "email", title: "An email from 'the headteacher'", avatar: "P", parts: [
    { slot: "from", text: "Mrs Patel (Headteacher) <patel.oakfield.head@freemailbox.net>", label: "a personal email address",
      flag: "The headteacher would email from the school's address, not a free personal account." },
    { slot: "greet", text: "Hi Jordan,", ok: "Using your name isn't a warning sign: scammers look names up." },
    { slot: "p", text: "I'm in meetings all day, so I can't take any calls.", label: "a reason you can't check",
      flag: "Saying they can't talk stops you phoning to check it's really them." },
    { slot: "p", text: "Please buy five £100 gift cards for staff prizes and email me the codes.", label: "an odd request for money",
      flag: "Gift cards are a scammer favourite: once the codes are sent, the money's gone." },
    { slot: "p", text: "Keep it quiet: it's a surprise!", label: "a request to keep it secret", flag: "Secrecy stops you mentioning it to someone who'd spot the scam." },
    { slot: "sign", text: "Thanks, Mrs Patel. Sent from my phone", ok: "A sign-off isn't a warning sign on its own." },
  ] },
  { type: "dm", title: "A message from a friend's account", sender: "Jamie Reed", parts: [
    { slot: "time", text: "Today 19:46", ok: "The time is just when it arrived." },
    { slot: "bubble", text: "omg is this you in this video?? everyone's seen it", label: "bait to make you curious",
      flag: "A shocking message is bait to make you click without thinking." },
    { slot: "link", text: "vid-share.click/watch?v=8812", url: "", label: "a link to a strange website", flag: "The link goes to an unknown website, not the app you're in." },
    { slot: "bubble", text: "you have to log in with your account to watch it", label: "a link that wants your login",
      flag: "A link that asks you to log in is a classic way to steal passwords. Your friend's account has probably been hacked." },
  ] },
];

// Phishing or genuine? Each needs its context to judge it fairly.
const JUDGE = [
  { phish: true, type: "text", sender: "StreamFlix", title: "A text about a failed StreamFlix payment", parts: [
    { slot: "bubble", text: "StreamFlix: your payment failed. Update your card within 24 hours at streamflix-billing.help or your account will be closed." }],
    why: "A deadline, a threat and a link to streamflix-billing.help, which isn't StreamFlix's website. If you're worried, open the app yourself." },
  { phish: true, type: "text", sender: "+44 7700 900461", title: "A text from a new number", context: "A text from a number you don't know.", parts: [
    { slot: "bubble", text: "Hi Mum, I dropped my phone in the bath so this is my new number. Can you send me £300 for a new one today? Don't ring, the speaker's broken." }],
    why: "A new number, an urgent request for money, and a reason you can't ring to check. Call your child's old number first." },
  { phish: true, type: "email", avatar: "O", title: "An email from Oakfield School IT", parts: [
    { slot: "from", text: "Oakfield School IT <it@oakfieldschool.org.uk>" }, { slot: "greet", text: "Hi Maya," },
    { slot: "p", text: "We're moving everyone's files to a new system tonight. Reply with your password so we can move yours." }],
    why: "Even though the address looks right, IT staff never need your password. Addresses can be faked, and real accounts get hacked." },
  { phish: true, type: "email", avatar: "F", title: "A FreshMart voucher email", parts: [
    { slot: "from", text: "FreshMart <rewards@freshmart-giftcard.win>" }, { slot: "subject", text: "You've been chosen for a £500 voucher!" },
    { slot: "p", text: "Claim yours before midnight tonight." }, { slot: "link", text: "Claim my £500", url: "freshmart-giftcard.win/claim" }],
    why: "A prize that's too good to be true, a deadline, and a look-alike website ending .win." },
  { phish: false, type: "email", avatar: "H", title: "An email from your teacher", context: "Ms Hill is your Computer Science teacher.", parts: [
    { slot: "from", text: "Ms Hill <j.hill@oakfieldschool.org.uk>" }, { slot: "greet", text: "Hi Maya," },
    { slot: "p", text: "Just a reminder that your homework is due on Thursday: it's question 3 on page 42 of the textbook." }, { slot: "sign", text: "See you in class, Ms Hill" }],
    why: "It's from your teacher's school address, it uses your name, and it asks for nothing: no link, no details, no rush." },
  { phish: false, type: "text", sender: "ParcelGo", title: "A delivery text you were expecting", context: "You ordered a book from Bloomfield Books yesterday.", parts: [
    { slot: "bubble", text: "ParcelGo: your parcel from Bloomfield Books will arrive today between 1pm and 3pm. You can track it in the ParcelGo app." }],
    why: "You're expecting the parcel, and it asks for nothing: no fee, no link, no personal details." },
  { phish: false, type: "email", avatar: "N", title: "A statement email from your bank", context: "You bank with Northway.", parts: [
    { slot: "from", text: "Northway Bank <statements@northwaybank.co.uk>" }, { slot: "greet", text: "Hi Sam Patel," },
    { slot: "p", text: "Your November statement is ready. To see it, open the Northway app or type northwaybank.co.uk into your browser." },
    { slot: "p", text: "We will never ask for your password or PIN." }],
    why: "It uses your full name, has no link to click, asks for nothing, and tells you to go to the bank's website yourself." },
  { phish: false, type: "text", sender: "StreamFlix", title: "A sign-in alert you caused", context: "You've just logged in to StreamFlix on your new laptop at home in Leeds.", parts: [
    { slot: "bubble", text: "StreamFlix: new sign-in to your account from a laptop in Leeds. If this was you, there's nothing to do. If not, open the StreamFlix app and change your password." }],
    why: "You've just logged in, and it tells you to use the app rather than a link. It doesn't ask for anything." },
];

function partHTML(p, i, clickable) {
  const attrs = clickable ? ` role="button" tabindex="0" data-part="${i}" aria-label="${escapeHtml(p.text)}"` : "";
  const cls = `ph-part ph-${p.slot}${clickable ? " is-clickable" : ""}`;
  const t = escapeHtml(p.text);
  switch (p.slot) {
    case "from": return `<div class="${cls}"${attrs}><span class="ph-k">From</span> ${t}</div>`;
    case "to": return `<div class="${cls}"${attrs}><span class="ph-k">To</span> ${t}</div>`;
    case "link": return `<div class="${cls}"${attrs}><span class="ph-linkbtn">${icon("link", 14)} ${t}</span>${p.url ? `<span class="ph-goes">Goes to: ${escapeHtml(p.url)}</span>` : ""}</div>`;
    case "attach": return `<div class="${cls}"${attrs}><span class="ph-file">${icon("file-text", 15)} ${t}</span></div>`;
    case "url": return `<div class="${cls}"${attrs}>${icon("globe", 13)} ${t}</div>`;
    case "field": return `<div class="${cls}"${attrs}><span class="ph-label">${t}</span><span class="ph-box" aria-hidden="true"></span></div>`;
    case "button": return `<div class="${cls}"${attrs}><span class="ph-btn">${t}</span></div>`;
    case "banner": return `<div class="${cls}"${attrs}>${icon("alert", 14)} ${t}</div>`;
    default: return `<div class="${cls}"${attrs}>${t}</div>`;
  }
}
function messageHTML(m, clickable) {
  const parts = m.parts.map((p, i) => partHTML(p, i, clickable));
  const context = m.context ? `<p class="ph-context">${icon("info", 14)} ${escapeHtml(m.context)}</p>` : "";
  if (m.type === "email") {
    const head = [], body = [];
    m.parts.forEach((p, i) => (["from", "to", "date", "subject"].includes(p.slot) ? head : body).push(parts[i]));
    return `${context}<article class="ph-msg ph-msg--email" aria-label="An email"><header class="ph-mail__head"><span class="ph-avatar" aria-hidden="true">${escapeHtml(m.avatar || "?")}</span><div class="ph-mail__meta">${head.join("")}</div></header>
      <div class="ph-mail__body">${body.join("")}</div></article>`;
  }
  if (m.type === "web") {
    const [bar, ...rest] = parts;
    return `${context}<article class="ph-msg ph-msg--web" aria-label="A web page"><div class="ph-web__bar"><span class="ph-web__dots" aria-hidden="true"><i></i><i></i><i></i></span>${bar}</div>
      <div class="ph-web__body"><b class="ph-web__brand">${escapeHtml(m.brand)}</b>${rest.join("")}</div></article>`;
  }
  return `${context}<article class="ph-msg ph-msg--text" aria-label="A ${NOUN[m.type]}"><header class="ph-phone__head"><span class="ph-avatar" aria-hidden="true">${icon(m.type === "dm" ? "user" : "mail", 15)}</span><b>${escapeHtml(m.sender)}</b></header>
    <div class="ph-bubbles">${parts.join("")}</div></article>`;
}
const messageText = m => `${m.context ? `${m.context} ` : ""}${m.type === "email" ? "An email" : m.type === "web" ? "A web page" : `A message from ${m.sender}`}: ${m.parts.map(p => p.text).join(". ")}`;

function spot(m) {
  const flags = m.parts.filter(p => p.flag);
  const need = Math.min(3, flags.length);
  const signs = `The warning signs: ${joinAnd(flags.map(f => f.label))}.`;
  const c = {
    kind: "spot", answer: "found", message: m, slow: 30, stageClass: "ph-stage", logText: m.title,
    prompt: `Find ${need} warning signs in this ${NOUN[m.type]}. Click each one.`,
    stageText: `${messageText(m)}. Each part of the ${NOUN[m.type]} is a button.`,
    why: `It's phishing. ${signs}`,
    mount(stage, api) {
      stage.innerHTML = `${messageHTML(m, true)}<p class="ph-progress" aria-live="polite">Warning signs found: <b>0</b> of ${need}</p>`;
      const found = new Set();
      stage.querySelectorAll("[data-part]").forEach(el => {
        const p = m.parts[Number(el.dataset.part)];
        const pick = () => {
          if (c.done || found.has(p)) return;
          if (!p.flag) {
            c.why = `${p.ok || "That part isn't a warning sign."} ${signs}`;
            return api.submit(el.dataset.part, el);
          }
          found.add(p);
          el.classList.add("is-flag");
          el.insertAdjacentHTML("beforeend", `<span class="ph-tip">${icon("alert", 13)} ${escapeHtml(p.flag)}</span>`);
          stage.querySelector(".ph-progress b").textContent = found.size;
          if (found.size >= need) api.submit("found", el);
          else if (typeof Sfx !== "undefined") Sfx.play("tick");
        };
        el.addEventListener("click", pick);
        el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
      });
    },
    reveal(stage, given) {
      stage.querySelectorAll("[data-part]").forEach(el => {
        const p = m.parts[Number(el.dataset.part)];
        el.removeAttribute("tabindex");
        if (p.flag && !el.classList.contains("is-flag")) {
          el.classList.add("is-flag", "is-missed");
          el.insertAdjacentHTML("beforeend", `<span class="ph-tip">${icon("alert", 13)} ${escapeHtml(p.flag)}</span>`);
        }
        if (el.dataset.part === String(given)) el.classList.add("is-wrong");
      });
    },
    answerText: given => (given === "found" ? `${need} warning signs found` : "that part isn't a warning sign"),
  };
  return c;
}

const judge = m => ({
  kind: "judge", prompt: "Phishing, or genuine?", answer: m.phish ? "phish" : "genuine", logText: m.title,
  stage: messageHTML(m, false), stageClass: "ph-stage", stageText: messageText(m),
  options: [["phish", "Phishing: don't trust it"], ["genuine", "Genuine: it's safe"]], columns: 2,
  why: `${m.phish ? "It's phishing." : "It's genuine."} ${m.why}`,
});

// --- Name the trick ---------------------------------------------------------------------------------------
const TRICKS = { phishing: "Phishing", blagging: "Blagging", shouldering: "Shouldering", baiting: "Baiting" };
const TRICK_WHY = {
  phishing: "Phishing is a fake message, sent to lots of people, pretending to come from someone you trust so you'll click a link or hand over details. Training and email filters help stop it.",
  blagging: "Blagging (or pretexting) is inventing a believable story to talk someone into handing over information or access. Stop it by checking who people are, and by training staff.",
  shouldering: "Shouldering (shoulder surfing) is watching someone type a password or PIN. Cover the keypad, and use two-factor authentication so a stolen password isn't enough.",
  baiting: "Baiting leaves something tempting, like a USB stick or a free download, so the victim infects their own computer. Never plug in a USB stick you've found.",
};
const SCENARIOS = [
  ["phishing", "The same email goes to thousands of people, pretending to be from their bank, with a link to a fake login page."],
  ["phishing", "A text pretending to be from a delivery company asks you to pay a small fee through a link."],
  ["blagging", "Someone rings the school office, says they're a supply teacher who's locked out, and talks the receptionist into reading out a password."],
  ["blagging", "A visitor in a hi-vis jacket says they've come to fix the air conditioning, and asks to be let into the server room."],
  ["shouldering", "On a crowded bus, someone watches over a student's shoulder as they type their phone's passcode."],
  ["shouldering", "A person stands close behind you at a cash machine and watches you type your PIN."],
  ["baiting", "USB sticks labelled 'Staff pay 2026' are left in a company car park. An employee plugs one in to see what's on it."],
  ["baiting", "A website offers a free download of a film that's still in cinemas, but the file installs malware."],
];
const trick = ([answer, text]) => ({ kind: "trick", prompt: "Which social engineering trick is this?", fact: text, answer,
  options: Object.entries(TRICKS), why: TRICK_WHY[answer] });

function plan() {
  const s = shuffle(SPOT).map(spot);
  const phish = shuffle(JUDGE.filter(m => m.phish)), real = shuffle(JUDGE.filter(m => !m.phish));
  const j = shuffle([phish[0], phish[1], real[0], real[1]]).map(judge);
  const t = shuffle(Object.keys(TRICKS)).map(k => trick(pickOne(SCENARIOS.filter(x => x[0] === k))));
  return [s[0], j[0], t[0], s[1], j[1], t[1], s[2], j[2], t[2], s[3], j[3], t[3]];
}

const round = playRound({
  gameId: "phish", badge: "phish-proof", perfectTitle: "Nobody's catching you",
  kinds: { spot: "Spot the signs", judge: "Phishing or genuine?", trick: "Name the trick" },
  plan,
});
// For automated tests.
window.PhishFinder = { SPOT, JUDGE, SCENARIOS, TRICKS, plan, round };
})();
