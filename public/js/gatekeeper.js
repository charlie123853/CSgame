// Input Gatekeeper (J277 2.3 Producing robust programs: defensive design): inputs arrive at a form;
// pick the validation check that stops each bad one, or accept a good one. Then maintainability
// (comments, names, indentation, sub programs), and authentication and anticipating misuse.
(() => {
"use strict";
const pickOne = list => list[Math.floor(Math.random() * list.length)];

// Each field's rule, and inputs with the one check that stops each (or accept). A field only uses the
// checks its rule needs, so there's one right answer every time.
const FIELDS = [
  { label: "Age", rule: "A whole number from 11 to 18", inputs: [
    ["25", "range", "25 is a whole number, but it's above 18, so a range check stops it."],
    ["10", "range", "10 is below 11, so a range check stops it."],
    ["", "presence", "Nothing was typed, so a presence check stops it."],
    ["twelve", "type", "\"twelve\" is text, not a number, so a type check stops it."],
    ["14", "accept", "14 is a whole number from 11 to 18, so it's let through."],
    ["18", "accept", "18 is inside the range (11 to 18 includes 18), so it's let through."],
  ] },
  { label: "Exam mark", rule: "A whole number from 0 to 100", inputs: [
    ["105", "range", "105 is above 100, so a range check stops it."],
    ["-3", "range", "-3 is below 0, so a range check stops it."],
    ["seventy", "type", "\"seventy\" is text, not a number, so a type check stops it."],
    ["87", "accept", "87 is a whole number from 0 to 100, so it's let through."],
  ] },
  { label: "Username", rule: "5 to 12 characters", inputs: [
    ["Al", "length", "\"Al\" is only 2 characters, fewer than 5, so a length check stops it."],
    ["supercoolgamer2025", "length", "That's 18 characters, more than 12, so a length check stops it."],
    ["", "presence", "Nothing was typed, so a presence check stops it."],
    ["maya_k", "accept", "\"maya_k\" is 6 characters, between 5 and 12, so it's let through."],
  ] },
  { label: "Postcode", rule: "Letters and numbers in a postcode pattern, like SW1A 1AA", inputs: [
    ["1234", "format", "1234 doesn't follow the postcode pattern of letters and numbers, so a format check stops it."],
    ["HELLO", "format", "HELLO isn't in the postcode pattern, so a format check stops it."],
    ["", "presence", "Nothing was typed, so a presence check stops it."],
    ["SW1A 1AA", "accept", "SW1A 1AA follows the postcode pattern, so it's let through."],
  ] },
  { label: "Email address", rule: "Must have an @ with text before and after it", inputs: [
    ["sam.gmail.com", "format", "There's no @, so it doesn't match the pattern of an email address: a format check stops it."],
    ["sam@school.org", "accept", "sam@school.org has text, an @, then more text, so it's let through."],
    ["", "presence", "Nothing was typed, so a presence check stops it."],
  ] },
  { label: "Phone number", rule: "Exactly 11 digits", inputs: [
    ["0790012345", "length", "That's only 10 digits, not 11, so a length check stops it."],
    ["07900ABCDEF", "type", "It's 11 characters, but some are letters, not digits, so a type check stops it."],
    ["07900123456", "accept", "07900123456 is exactly 11 digits, so it's let through."],
  ] },
];
const CHECKS = { accept: "Accept it", range: "Range check", type: "Type check", length: "Length check", presence: "Presence check", format: "Format check" };

function validate(field, [value, answer, why]) {
  return {
    kind: "validate", prompt: "Stop it with a check, or let it through?", answer, why, slow: 16,
    logText: `${field.label} (${field.rule}): "${value}"`,
    stageText: `Field: ${field.label}. Rule: ${field.rule}. Input: ${value || "nothing"}.`,
    stage: `<div class="gk-form"><div class="gk-field"><span class="gk-label">${escapeHtml(field.label)}</span><span class="gk-rule">${escapeHtml(field.rule)}</span></div>
      <div class="gk-input${value ? "" : " is-empty"}" aria-hidden="true">${value ? escapeHtml(value) : "(left blank)"}<i class="gk-caret"></i></div></div>`,
    options: Object.entries(CHECKS), answerText: () => CHECKS[answer],
  };
}

const MAINTAIN = [
  ["comments", "Adding  // work out the VAT  above a calculation"],
  ["comments", "Explaining at the top of a function what it does and what it returns"],
  ["names", "Calling a variable totalScore instead of t"],
  ["names", "Naming a function calculateDiscount() instead of f2()"],
  ["indentation", "Moving the code inside each loop and if statement in from the left, so you can see where each block starts and ends"],
  ["subprograms", "Putting the code that checks a password into one function, and calling it from five places"],
  ["subprograms", "Splitting a long program into procedures like drawBoard() and checkWinner()"],
];
const MAINTAIN_NAMES = { comments: "Comments", names: "Sensible names", indentation: "Indentation", subprograms: "Sub programs" };
const MAINTAIN_WHY = {
  comments: "Comments explain what the code does, so someone else (or you, later) can understand and change it.",
  names: "Sensible names say what each variable or sub program is for, so the code explains itself.",
  indentation: "Indentation shows the structure of the code, so it's clear what's inside each loop and selection.",
  subprograms: "Sub programs split code into named, reusable parts, so you write it once and only fix it in one place.",
};
const maintain = ([answer, text]) => ({ kind: "maintain", prompt: "Which way of making code easier to maintain is this?", fact: text, answer,
  options: Object.entries(MAINTAIN_NAMES), why: MAINTAIN_WHY[answer] });

const DEFENCE = [
  ["auth", "Asking for a username and password before showing a student their grades"],
  ["auth", "Texting a one-time code to your phone as well as asking for your password"],
  ["misuse", "Planning what the program should do if someone types letters where a number should go"],
  ["misuse", "Thinking about how a user might try to break the program, and stopping it before it happens"],
  ["validation", "Checking that a quantity entered is between 1 and 99 before using it"],
];
const DEFENCE_NAMES = { auth: "Authentication", misuse: "Anticipating misuse", validation: "Input validation" };
const DEFENCE_WHY = {
  auth: "Authentication checks that users are who they say they are, before they get access.",
  misuse: "Anticipating misuse means planning for the ways users might (on purpose or by accident) break the program.",
  validation: "Input validation checks data is sensible and allowed before the program uses it.",
};
const defend = ([answer, text]) => ({ kind: "defend", prompt: "Which part of defensive design is this?", fact: text, answer,
  options: Object.entries(DEFENCE_NAMES), why: DEFENCE_WHY[answer] });

function plan() {
  // Eight inputs from different fields, with a mix of answers.
  const inputs = shuffle(FIELDS.flatMap(f => f.inputs.map(i => [f, i])));
  const picked = [];
  for (const want of ["accept", "range", "type", "length", "presence", "format", "accept", null]) {
    const found = inputs.find(([f, i]) => !picked.includes(i) && (want === null || i[1] === want) && picked.filter(p => p.field === f).length < 2);
    if (found) { picked.push(found[1]); found[1].field = found[0]; }
  }
  const v = shuffle(picked).map(i => validate(i.field, i));
  const m = shuffle(MAINTAIN), d = shuffle(DEFENCE);
  return [v[0], v[1], v[2], maintain(m[0]), v[3], defend(d[0]), v[4], v[5], maintain(m.find(x => x[0] !== m[0][0])), v[6], defend(d.find(x => x[0] !== d[0][0])), v[7]];
}

const round = playRound({
  gameId: "gatekeeper", badge: "gatekeeper", perfectTitle: "Nothing gets past you",
  kinds: { validate: "Validation", maintain: "Maintainability", defend: "Defensive design" },
  plan,
});
// For automated tests.
window.InputGatekeeper = { FIELDS, CHECKS, MAINTAIN, DEFENCE, plan, round };
})();
