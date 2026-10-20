// Gives each test file its own throwaway database on the MySQL/MariaDB server in TEST_DATABASE_URL,
// and drops it afterwards. Tests that need a database are skipped when TEST_DATABASE_URL isn't set.
"use strict";

const crypto = require("node:crypto");
const mysql = require("mysql2/promise");

const TEST_URL = process.env.TEST_DATABASE_URL;
const skip = TEST_URL ? false : "set TEST_DATABASE_URL (for example mysql://root:password@localhost) to run the database tests";

function connection() {
  const url = new URL(TEST_URL);
  return mysql.createConnection({ host: url.hostname, port: Number(url.port) || 3306, user: decodeURIComponent(url.username), password: decodeURIComponent(url.password) });
}

// Points DATABASE_URL at a new, empty database and returns a function that drops it.
async function useTestDatabase() {
  const name = `csgame_test_${process.pid}_${crypto.randomBytes(3).toString("hex")}`;
  const conn = await connection();
  await conn.query(`CREATE DATABASE ${name} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await conn.end();
  const url = new URL(TEST_URL);
  url.pathname = `/${name}`;
  process.env.DATABASE_URL = url.toString();
  return async () => {
    const c = await connection();
    await c.query(`DROP DATABASE IF EXISTS ${name}`);
    await c.end();
  };
}

module.exports = { skip, useTestDatabase };
