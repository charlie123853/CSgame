// Storage: one JSON file, loaded at start and rewritten atomically after each change.
"use strict";

const fs = require("node:fs");
const path = require("node:path");

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "..", "data");
const DB_FILE = path.join(DATA_DIR, "db.json");
const EMPTY_DB = { teachers: [], sessions: [], classes: [], students: [], lessons: [], progress: [] };

function load() {
  try {
    return { ...structuredClone(EMPTY_DB), ...JSON.parse(fs.readFileSync(DB_FILE, "utf8")) };
  } catch (err) {
    if (err.code !== "ENOENT") throw err;
    return structuredClone(EMPTY_DB);
  }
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

module.exports = { db, save, DATA_DIR };
