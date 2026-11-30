// Starts CSGame: `npm start` (or `node server.js`), then open http://localhost:1001.
// Settings, including the database, come from .env (see .env.example) or the environment.
"use strict";

const fs = require("node:fs");
const path = require("node:path");

const ENV_FILE = path.join(__dirname, ".env");
const EXAMPLE_FILE = path.join(__dirname, ".env.example");
if (require.main === module) require("dotenv").config({ path: ENV_FILE, quiet: true });

const http = require("node:http");
const app = require("./app");
const db = require("./lib/db");

const PORT = Number(process.env.PORT) || 1001;
const server = http.createServer(app);

// Straight after the server reboots, PM2 can start CSGame before MySQL is ready, so wait a while for it.
async function connectToDatabase() {
  const giveUpAt = Date.now() + 2 * 60 * 1000;
  for (let attempt = 1; ; attempt++) {
    try {
      return await db.connect();
    } catch (err) {
      if (!err.retryable || Date.now() > giveUpAt) throw err;
      if (attempt === 1) console.error(`${err.message}\nWaiting for MySQL: trying again every 5 seconds for 2 minutes.`);
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
  }
}

function start() {
  server.on("error", err => {
    if (err.code === "EADDRINUSE") {
      console.error(`Port ${PORT} is already in use, so CSGame can't start. Another program – often an older copy of CSGame, ` +
        `still running under PM2 or in another terminal – is listening on it. Stop that program, or set PORT to a free port.`);
    } else if (err.code === "EACCES") {
      console.error(`Not allowed to listen on port ${PORT}. Ports below 1024 need root or extra permissions; try a port such as 3000.`);
    } else {
      console.error(err);
    }
    process.exit(1);
  });

  connectToDatabase().then(c => {
    console.log(`Database: connected to ${c.database} as ${c.user} ${c.socket ? `through ${c.socket}` : `on ${c.host}:${c.port}`}.`);
    server.listen(PORT, () => {
      console.log(`CSGame running at http://localhost:${PORT}`);
      console.log(fs.existsSync(path.join(__dirname, "node_modules", "pyodide", "pyodide.js"))
        ? "Python: serving Pyodide locally from node_modules."
        : "Python: Pyodide not installed locally (run `npm install`); browsers will load it from the jsDelivr CDN.");
      console.log(require("./lib/teacher-code").teacherCode()
        ? "Teacher accounts: need the code in TEACHER_SIGNUP_CODE."
        : "Teacher accounts: anyone can create one (set TEACHER_SIGNUP_CODE to require a code).");
      console.log(require("./lib/mailer").describe());
      require("./lib/broadcast").describe().then(console.log, err => console.error(err));
      console.log(require("./lib/status").describe());
      console.log(require("./lib/bit").describe());
      console.log(require("./lib/reminders").describe());
      require("./lib/status").start({ port: server.address().port });
      require("./lib/reminders").start();
    });
  }).catch(err => {
    if (!(err instanceof db.DatabaseConfigError)) {
      console.error(err);
      process.exit(1);
    }
    console.error(err.message);
    // First run: give them a .env to fill in.
    if (!fs.existsSync(ENV_FILE) && !process.env.DATABASE_URL && fs.existsSync(EXAMPLE_FILE)) {
      fs.copyFileSync(EXAMPLE_FILE, ENV_FILE);
      console.error(`Created ${ENV_FILE} – open it, fill in your MySQL details, then start CSGame again.`);
    }
    process.exit(1);
  });
}

if (require.main === module) start();

module.exports = { app, server };
