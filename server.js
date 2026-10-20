// Starts CSGame: `npm start` (or `node server.js`), then open http://localhost:3000.
"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const app = require("./app");

const PORT = Number(process.env.PORT) || 3000;
const server = http.createServer(app);

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`CSGame running at http://localhost:${PORT}`);
    console.log(fs.existsSync(path.join(__dirname, "node_modules", "pyodide", "pyodide.js"))
      ? "Python: serving Pyodide locally from node_modules."
      : "Python: Pyodide not installed locally (run `npm install`); browsers will load it from the jsDelivr CDN.");
    if (!process.env.TEACHER_SIGNUP_CODE) console.log("Teacher sign-up is open to anyone. Set TEACHER_SIGNUP_CODE to require a code.");
  });
}

module.exports = { app, server };
