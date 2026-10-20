// Storage: one JSON file, loaded at start and rewritten atomically after each change.
"use strict";

const fs = require("node:fs");
const path = require("node:path");

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "..", "data");
const DB_FILE = path.join(DATA_DIR, "db.json");
const EMPTY_DB = { settings: {}, teachers: [], sessions: [], classes: [], students: [], lessons: [], progress: [] };

function load() {
  try {
    return { ...structuredClone(EMPTY_DB), ...JSON.parse(fs.readFileSync(DB_FILE, "utf8")) };
  } catch (err) {
    if (err.code !== "ENOENT") throw err;
    return structuredClone(EMPTY_DB);
  }
}

// Students used to join one class with a name and a 4-digit PIN. They are now accounts with a
// username and password, and can be in several classes. Old records become accounts whose
// password is their old PIN, so nobody is locked out.
function migrate(data) {
  const taken = new Set(data.students.filter(s => s.username).map(s => s.username.toLowerCase()));
  let changed = 0;
  for (const s of data.students) {
    if (s.username) continue;
    const base = (s.name || "student").toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 16).padEnd(3, "0");
    let username = base;
    for (let n = 2; taken.has(username); n++) username = base + n;
    taken.add(username);
    s.username = username;
    s.passwordHash = s.pinHash;
    s.classIds = s.classId ? [s.classId] : [];
    delete s.pinHash;
    delete s.classId;
    changed++;
  }
  if (changed) console.log(`Turned ${changed} PIN-based student${changed === 1 ? "" : "s"} into account${changed === 1 ? "" : "s"} (password = their old PIN).`);
  return changed > 0;
}

// Every module shares this one object, so reassigning its arrays is seen everywhere.
const db = load();
let writing = Promise.resolve();

function save() {
  const snapshot = JSON.stringify(db);
  writing = writing.then(async () => {
    await fs.promises.mkdir(DATA_DIR, { recursive: true });
    const tmp = DB_FILE + ".tmp";
    await fs.promises.writeFile(tmp, snapshot);
    await fs.promises.rename(tmp, DB_FILE);
  }).catch(err => console.error("Failed to save database:", err));
  return writing;
}

if (migrate(db)) save();

module.exports = { db, save, DATA_DIR };
