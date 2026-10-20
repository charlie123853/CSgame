// MySQL / MariaDB: the connection pool, the tables, and friendly errors when the database can't be reached.
// Settings come from the environment (or .env): DATABASE_URL, or DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME.
"use strict";

const mysql = require("mysql2/promise");

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS settings (
    name VARCHAR(64) NOT NULL PRIMARY KEY,
    value TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS teachers (
    id VARCHAR(64) NOT NULL PRIMARY KEY,
    name VARCHAR(60) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at BIGINT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS students (
    id VARCHAR(64) NOT NULL PRIMARY KEY,
    username VARCHAR(20) NOT NULL UNIQUE,
    name VARCHAR(60) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    xp INT NOT NULL DEFAULT 0,
    level INT NOT NULL DEFAULT 1,
    avatar VARCHAR(16) NOT NULL DEFAULT '🙂',
    profile MEDIUMTEXT NULL,
    lessons MEDIUMTEXT NULL,
    created_at BIGINT NOT NULL,
    last_seen BIGINT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS classes (
    id VARCHAR(64) NOT NULL PRIMARY KEY,
    teacher_id VARCHAR(64) NOT NULL,
    name VARCHAR(60) NOT NULL,
    code VARCHAR(12) NOT NULL UNIQUE,
    created_at BIGINT NOT NULL,
    FOREIGN KEY (teacher_id) REFERENCES teachers (id) ON DELETE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS class_members (
    class_id VARCHAR(64) NOT NULL,
    student_id VARCHAR(64) NOT NULL,
    joined_at BIGINT NOT NULL,
    PRIMARY KEY (class_id, student_id),
    KEY (student_id),
    FOREIGN KEY (class_id) REFERENCES classes (id) ON DELETE CASCADE,
    FOREIGN KEY (student_id) REFERENCES students (id) ON DELETE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS lessons (
    id VARCHAR(64) NOT NULL PRIMARY KEY,
    teacher_id VARCHAR(64) NOT NULL,
    title VARCHAR(120) NOT NULL,
    summary VARCHAR(500) NOT NULL DEFAULT '',
    spec VARCHAR(12) NOT NULL DEFAULT '',
    published TINYINT(1) NOT NULL DEFAULT 0,
    sections MEDIUMTEXT NOT NULL,
    created_at BIGINT NOT NULL,
    updated_at BIGINT NOT NULL,
    KEY (teacher_id),
    FOREIGN KEY (teacher_id) REFERENCES teachers (id) ON DELETE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS lesson_classes (
    lesson_id VARCHAR(64) NOT NULL,
    class_id VARCHAR(64) NOT NULL,
    PRIMARY KEY (lesson_id, class_id),
    KEY (class_id),
    FOREIGN KEY (lesson_id) REFERENCES lessons (id) ON DELETE CASCADE,
    FOREIGN KEY (class_id) REFERENCES classes (id) ON DELETE CASCADE
  )`,
  // Section ids are case-sensitive ("a1" and "A1" are different tasks).
  `CREATE TABLE IF NOT EXISTS progress (
    student_id VARCHAR(64) NOT NULL,
    lesson_id VARCHAR(64) NOT NULL,
    section_id VARCHAR(40) COLLATE utf8mb4_bin NOT NULL,
    passed TINYINT(1) NOT NULL DEFAULT 0,
    attempts INT NOT NULL DEFAULT 0,
    code MEDIUMTEXT NULL,
    choice INT NULL,
    passed_at BIGINT NULL,
    updated_at BIGINT NOT NULL,
    PRIMARY KEY (student_id, lesson_id, section_id),
    KEY (lesson_id),
    FOREIGN KEY (student_id) REFERENCES students (id) ON DELETE CASCADE,
    FOREIGN KEY (lesson_id) REFERENCES lessons (id) ON DELETE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS sessions (
    token_hash CHAR(64) NOT NULL PRIMARY KEY,
    role VARCHAR(10) NOT NULL,
    user_id VARCHAR(64) NOT NULL,
    expires BIGINT NOT NULL,
    KEY (user_id),
    KEY (expires)
  )`,
].map(sql => `${sql} ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);

class DatabaseConfigError extends Error {}

function config() {
  const env = process.env;
  if (env.DATABASE_URL) {
    let url;
    try { url = new URL(env.DATABASE_URL); } catch { throw new DatabaseConfigError("DATABASE_URL isn't a valid URL. It should look like mysql://user:password@localhost:3306/csgame"); }
    if (!/^(mysql|mariadb):$/.test(url.protocol)) throw new DatabaseConfigError("DATABASE_URL must start with mysql:// (CSGame works with MySQL and MariaDB).");
    return {
      host: url.hostname, port: Number(url.port) || 3306,
      user: decodeURIComponent(url.username), password: decodeURIComponent(url.password),
      database: decodeURIComponent(url.pathname.slice(1)) || "csgame",
      ssl: url.searchParams.get("ssl") === "true" || env.DB_SSL === "true",
    };
  }
  if (!env.DB_HOST && !env.DB_USER) {
    throw new DatabaseConfigError("No database is set up. Put your MySQL details in .env (see .env.example), or set DATABASE_URL.");
  }
  return {
    host: env.DB_HOST || "localhost", port: Number(env.DB_PORT) || 3306,
    user: env.DB_USER || "root", password: env.DB_PASSWORD || "",
    database: env.DB_NAME || "csgame",
    ssl: env.DB_SSL === "true",
  };
}

// Turns the usual connection problems into advice.
function explain(err, c) {
  const where = `${c.host}:${c.port}`;
  switch (err.code) {
    case "ECONNREFUSED":
      return `Nothing is accepting connections at ${where}. Is MySQL running? Check DB_HOST and DB_PORT in .env` +
        (c.host === "localhost" ? " (if MySQL only listens on IPv4, try DB_HOST=127.0.0.1)." : ".");
    case "ENOTFOUND": case "EAI_AGAIN":
      return `Can't find the database server "${c.host}". Check DB_HOST in .env.`;
    case "ETIMEDOUT":
      return `Timed out connecting to ${where}. Check DB_HOST, DB_PORT and that a firewall isn't blocking it.`;
    case "ER_ACCESS_DENIED_ERROR":
      return `MySQL turned down user "${c.user}" – check DB_USER and DB_PASSWORD in .env.`;
    case "ER_DBACCESS_DENIED_ERROR":
      return `User "${c.user}" can't use the database "${c.database}" (it may not exist yet). As a MySQL admin, run:\n` +
        `  CREATE DATABASE IF NOT EXISTS \`${c.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;\n` +
        `  GRANT ALL PRIVILEGES ON \`${c.database}\`.* TO '${c.user}'@'localhost';`;
    case "ER_BAD_DB_ERROR":
      return `The database "${c.database}" doesn't exist and user "${c.user}" can't create it. As a MySQL admin, run:\n  CREATE DATABASE \`${c.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`;
    default:
      return null;
  }
}

let pool = null;
let connecting = null;

async function open(c) {
  const options = {
    host: c.host, port: c.port, user: c.user, password: c.password,
    ssl: c.ssl ? {} : undefined, charset: "UTF8MB4_UNICODE_CI", connectionLimit: 10, connectTimeout: 10_000,
  };
  const first = mysql.createPool({ ...options, database: c.database });
  try {
    await first.query("SELECT 1");
    return first;
  } catch (err) {
    await first.end().catch(() => {});
    if (err.code !== "ER_BAD_DB_ERROR") throw err;
  }
  // The database doesn't exist yet: create it if this user is allowed to.
  const conn = await mysql.createConnection(options);
  try {
    await conn.query(`CREATE DATABASE IF NOT EXISTS ${mysql.escapeId(c.database)} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  } catch (err) {
    if (err.code === "ER_DBACCESS_DENIED_ERROR" || err.code === "ER_SPECIFIC_ACCESS_DENIED_ERROR") err.code = "ER_BAD_DB_ERROR";
    throw err;
  } finally {
    await conn.end();
  }
  console.log(`Created the database "${c.database}".`);
  const p = mysql.createPool({ ...options, database: c.database });
  await p.query("SELECT 1");
  return p;
}

// Connects, creates any missing tables and runs the one-off import of data/db.json. Safe to call more than once.
function connect() {
  connecting ??= (async () => {
    const c = config();
    try {
      pool = await open(c);
    } catch (err) {
      const advice = explain(err, c);
      if (advice) throw new DatabaseConfigError(`Couldn't connect to the database: ${advice}`);
      throw err;
    }
    for (const sql of SCHEMA) await pool.query(sql);
    await require("./legacy-import").importJsonFile();
    await require("./teacher-code").loadTeacherCode();
    return c;
  })();
  connecting.catch(() => { connecting = null; });
  return connecting;
}

async function close() {
  const p = pool;
  pool = null;
  connecting = null;
  if (p) await p.end();
}

function active() {
  if (!pool) throw new Error("The database isn't connected yet – call db.connect() first.");
  return pool;
}

const query = async (sql, params) => (await active().query(sql, params))[0];
const one = async (sql, params) => (await query(sql, params))[0] || null;

// Runs fn with its own connection inside a transaction: committed if fn succeeds, rolled back if it throws.
async function transaction(fn) {
  const conn = await active().getConnection();
  const tx = {
    query: async (sql, params) => (await conn.query(sql, params))[0],
    one: async (sql, params) => (await conn.query(sql, params))[0][0] || null,
  };
  try {
    await conn.beginTransaction();
    const result = await fn(tx);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    conn.release();
  }
}

const json = text => {
  if (text === null || text === undefined) return null;
  try { return JSON.parse(text); } catch { return null; }
};

module.exports = { connect, close, query, one, transaction, json, config, DatabaseConfigError };
