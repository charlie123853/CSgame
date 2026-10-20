// Starts CSGame: `npm start` (or `node server.js`), then open http://localhost:1001.
"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const app = require("./app");

const PORT = Number(process.env.PORT) || 1001;
const server = http.createServer(app);

if (require.main === module) {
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
  server.listen(PORT, () => {
    console.log(`CSGame running at http://localhost:${PORT}`);
    console.log(fs.existsSync(path.join(__dirname, "node_modules", "pyodide", "pyodide.js"))
      ? "Python: serving Pyodide locally from node_modules."
      : "Python: Pyodide not installed locally (run `npm install`); browsers will load it from the jsDelivr CDN.");
    const { teacherCode } = require("./lib/teacher-code");
    console.log(process.env.TEACHER_SIGNUP_CODE
      ? "Teacher sign-up code: set by TEACHER_SIGNUP_CODE."
      : `Teacher sign-up code: ${teacherCode()}  (teachers need this to create an account; set TEACHER_SIGNUP_CODE to choose your own)`);
  });
}

module.exports = { app, server };
