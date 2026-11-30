// MySQL / MariaDB: the connection pool, the tables, and friendly errors when the database can't be reached.
// Settings come from the environment (or .env): DATABASE_URL, or DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME.
"use strict";

const fs = require("node:fs");
const net = require("node:net");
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
    created_at BIGINT NOT NULL,
    last_seen BIGINT NOT NULL DEFAULT 0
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
    last_seen BIGINT NOT NULL,
    email VARCHAR(254) NULL UNIQUE,
    email_verified TINYINT(1) NOT NULL DEFAULT 1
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
  // Homework a teacher sets for a class: exam questions, a game score or a lesson, with a due date.
  // details is JSON: { questions: [ids] } | { game, target } | { lesson } | { slug }.
  `CREATE TABLE IF NOT EXISTS assignments (
    id VARCHAR(64) NOT NULL PRIMARY KEY,
    class_id VARCHAR(64) NOT NULL,
    teacher_id VARCHAR(64) NOT NULL,
    kind VARCHAR(12) NOT NULL,
    title VARCHAR(120) NOT NULL,
    details TEXT NOT NULL,
    notes VARCHAR(500) NOT NULL DEFAULT '',
    due_at BIGINT NULL,
    created_at BIGINT NOT NULL,
    KEY (class_id),
    FOREIGN KEY (class_id) REFERENCES classes (id) ON DELETE CASCADE,
    FOREIGN KEY (teacher_id) REFERENCES teachers (id) ON DELETE CASCADE
  )`,
  // Messages from a teacher to a whole class, or to one student in it (student_id).
  `CREATE TABLE IF NOT EXISTS messages (
    id VARCHAR(64) NOT NULL PRIMARY KEY,
    class_id VARCHAR(64) NOT NULL,
    teacher_id VARCHAR(64) NOT NULL,
    student_id VARCHAR(64) NULL,
    body VARCHAR(1000) NOT NULL,
    created_at BIGINT NOT NULL,
    KEY (class_id),
    KEY (student_id),
    FOREIGN KEY (class_id) REFERENCES classes (id) ON DELETE CASCADE,
    FOREIGN KEY (teacher_id) REFERENCES teachers (id) ON DELETE CASCADE,
    FOREIGN KEY (student_id) REFERENCES students (id) ON DELETE CASCADE
  )`,
  // Per-class choices. A class with no row uses the defaults.
  `CREATE TABLE IF NOT EXISTS class_settings (
    class_id VARCHAR(64) NOT NULL PRIMARY KEY,
    leaderboard TINYINT(1) NOT NULL DEFAULT 1,
    FOREIGN KEY (class_id) REFERENCES classes (id) ON DELETE CASCADE
  )`,
  // One-time links sent by email: verifying a student's address, or resetting a password.
  // Only a hash of the token is stored; the token itself is in the link.
  `CREATE TABLE IF NOT EXISTS email_tokens (
    token_hash CHAR(64) NOT NULL PRIMARY KEY,
    purpose VARCHAR(10) NOT NULL,
    role VARCHAR(10) NOT NULL,
    user_id VARCHAR(64) NOT NULL,
    email VARCHAR(254) NOT NULL,
    created_at BIGINT NOT NULL,
    expires BIGINT NOT NULL,
    used_at BIGINT NULL,
    KEY (user_id),
    KEY (expires)
  )`,
  // Announcements the site's owner emailed to everyone (see lib/broadcast.js), newest last.
  `CREATE TABLE IF NOT EXISTS broadcasts (
    id VARCHAR(64) NOT NULL PRIMARY KEY,
    teacher_id VARCHAR(64) NOT NULL,
    audience VARCHAR(10) NOT NULL,
    subject VARCHAR(150) NOT NULL,
    body TEXT NOT NULL,
    recipients INT NOT NULL,
    sent INT NOT NULL DEFAULT 0,
    status VARCHAR(10) NOT NULL,
    error VARCHAR(500) NULL,
    created_at BIGINT NOT NULL,
    updated_at BIGINT NOT NULL,
    finished_at BIGINT NULL,
    KEY (created_at)
  )`,
  // Each account's key for the unsubscribe links in emails, and which emails they've turned off:
  // announcements (opted_out) and reminders when they haven't been on for a while (reminders = 0).
  `CREATE TABLE IF NOT EXISTS email_prefs (
    role VARCHAR(10) NOT NULL,
    user_id VARCHAR(64) NOT NULL,
    unsub_key CHAR(43) NOT NULL,
    opted_out TINYINT(1) NOT NULL DEFAULT 0,
    reminders TINYINT(1) NOT NULL DEFAULT 1,
    updated_at BIGINT NOT NULL,
    PRIMARY KEY (role, user_id),
    UNIQUE KEY (unsub_key)
  )`,
  // Reminder emails (lib/reminders.js): for each person, the time away they were last reminded about
  // (their last_seen when it began), how many reminders that time away has had, and when the last was sent.
  `CREATE TABLE IF NOT EXISTS reminders (
    role VARCHAR(10) NOT NULL,
    user_id VARCHAR(64) NOT NULL,
    away_since BIGINT NOT NULL,
    sent INT NOT NULL DEFAULT 0,
    last_sent BIGINT NOT NULL,
    PRIMARY KEY (role, user_id),
    KEY (last_sent)
  )`,
  // The status page: each service's checks for each day (UTC), and each time one went down.
  `CREATE TABLE IF NOT EXISTS status_daily (
    service_id VARCHAR(80) NOT NULL,
    day CHAR(10) NOT NULL,
    name VARCHAR(60) NOT NULL,
    grp VARCHAR(10) NOT NULL,
    checks INT NOT NULL DEFAULT 0,
    up INT NOT NULL DEFAULT 0,
    latency_ms BIGINT NOT NULL DEFAULT 0,
    PRIMARY KEY (service_id, day),
    KEY (day)
  )`,
  `CREATE TABLE IF NOT EXISTS status_incidents (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    service_id VARCHAR(80) NOT NULL,
    name VARCHAR(60) NOT NULL,
    started_at BIGINT NOT NULL,
    ended_at BIGINT NULL,
    detail VARCHAR(255) NOT NULL DEFAULT '',
    KEY (started_at),
    KEY (ended_at)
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

// Where MySQL and MariaDB usually put their local socket file.
const SOCKETS = ["/run/mysqld/mysqld.sock", "/var/run/mysqld/mysqld.sock", "/var/lib/mysql/mysql.sock", "/tmp/mysql.sock"];
const isSocket = file => { try { return fs.statSync(file).isSocket(); } catch { return false; } };

// Like the mysql command-line client, "localhost" means MySQL's socket file when there is one, so a
// 'user'@'localhost' account works exactly as it does in `mysql -u user -p`. DB_HOST=127.0.0.1 forces TCP.
function withSocket(c) {
  const socket = process.env.DB_SOCKET || (c.host === "localhost" && c.port === 3306 ? SOCKETS.find(isSocket) : null);
  return socket ? { ...c, socket } : c;
}

function config() {
  const env = process.env;
  if (env.DATABASE_URL) {
    let url;
    try { url = new URL(env.DATABASE_URL); } catch { throw new DatabaseConfigError("DATABASE_URL isn't a valid URL. It should look like mysql://user:password@localhost:3306/csgame"); }
    if (!/^(mysql|mariadb):$/.test(url.protocol)) throw new DatabaseConfigError("DATABASE_URL must start with mysql:// (CSGame works with MySQL and MariaDB).");
    return withSocket({
      host: url.hostname, port: Number(url.port) || 3306,
      user: decodeURIComponent(url.username), password: decodeURIComponent(url.password),
      database: decodeURIComponent(url.pathname.slice(1)) || "csgame",
      ssl: url.searchParams.get("ssl") === "true" || env.DB_SSL === "true",
    });
  }
  if (!env.DB_HOST && !env.DB_USER) {
    throw new DatabaseConfigError("No database is set up. Put your MySQL details in .env (see .env.example), or set DATABASE_URL.");
  }
  return withSocket({
    host: env.DB_HOST || "localhost", port: Number(env.DB_PORT) || 3306,
    user: env.DB_USER || "root", password: env.DB_PASSWORD || "",
    database: env.DB_NAME || "csgame",
    ssl: env.DB_SSL === "true",
  });
}

// After a timeout: is anything listening there at all, and if so, what? It sends PostgreSQL's 8-byte
// "SSL request": PostgreSQL answers with one byte, S or N, and web servers answer "HTTP/1.1 400".
function probe(host, port) {
  return new Promise(resolve => {
    const socket = net.connect({ host, port, timeout: 4000 });
    let reply = Buffer.alloc(0);
    const done = what => { socket.destroy(); resolve(what); };
    const kind = () => {
      if (reply.length === 1 && (reply[0] === 0x53 || reply[0] === 0x4e)) return "postgres";
      if (reply.toString("latin1").startsWith("HTTP/")) return "website";
      return reply.length ? "other" : "closed";
    };
    socket.on("connect", () => socket.write(Buffer.from([0, 0, 0, 8, 0x04, 0xd2, 0x16, 0x2f])));
    socket.on("data", data => {
      reply = Buffer.concat([reply, data]);
      if (reply.length >= 5) done(kind());
      else setTimeout(() => done(kind()), 300);
    });
    socket.on("end", () => done(kind()));
    socket.on("timeout", () => done(socket.connecting ? "unreachable" : "silent"));
    socket.on("error", () => done("unreachable"));
  });
}

// Turns the usual connection problems into advice. `retryable` marks the one worth waiting out:
// MySQL not accepting connections yet, as happens for a few seconds after the server reboots.
async function explain(err, c) {
  const where = c.socket ? `the socket ${c.socket}` : `${c.host}:${c.port}`;
  const local = ["localhost", "127.0.0.1", "::1"].includes(c.host);
  const portTip = c.port !== 3306 && !c.socket ? ` MySQL normally listens on port 3306, not ${c.port}.` : "";
  const sameServer = local ? "" : " If MySQL runs on this same server, use DB_HOST=localhost.";
  const said = err.sqlMessage || err.message;
  const createUser = host => `To create the user or give it a new password, as a MySQL admin (for example \`sudo mysql\`) run:\n` +
    `  CREATE USER IF NOT EXISTS '${c.user}'@'${host}' IDENTIFIED BY 'new-password';\n` +
    `  ALTER USER '${c.user}'@'${host}' IDENTIFIED BY 'new-password';\n` +
    `  GRANT ALL PRIVILEGES ON \`${c.database}\`.* TO '${c.user}'@'${host}';\n` +
    `then put that password in DB_PASSWORD. If it contains a #, wrap it in quotes (DB_PASSWORD="my#password"), ` +
    `because .env treats everything after # as a comment.`;
  switch (err.code) {
    case "ECONNREFUSED":
      return { retryable: true, advice: `Nothing is accepting connections at ${where}. Is MySQL running? Check DB_HOST and DB_PORT in .env.${portTip}` };
    case "ENOENT":
      return { advice: `There's no MySQL socket at ${c.socket}. Check DB_SOCKET in .env, or remove it.` };
    case "ENOTFOUND": case "EAI_AGAIN":
      return { advice: `Can't find the database server "${c.host}". Check DB_HOST in .env.` };
    case "ETIMEDOUT": {
      const found = c.socket ? "unreachable" : await probe(c.host, c.port);
      if (found === "website") {
        return { advice: `${where} is a website, not MySQL (it answered like a web server – phpMyAdmin or a hosting panel, perhaps). ` +
          `Point DB_PORT at MySQL itself, usually 3306.${sameServer}` };
      }
      if (found === "postgres") {
        return { advice: `${where} is a PostgreSQL database, not MySQL. CSGame needs MySQL or MariaDB: point DB_HOST and DB_PORT at a MySQL ` +
          `server (port 3306 by default).` };
      }
      if (found !== "unreachable") return { advice: `Something at ${where} accepted the connection but didn't answer like MySQL. Check DB_PORT.${portTip}` };
      return { advice: `Couldn't reach ${where}: nothing answered.${portTip}${sameServer} If MySQL is on another server, its firewall must let ` +
        `this server in on port ${c.port}, and MySQL must accept outside connections (bind-address in its config).` };
    }
    case "ER_ACCESS_DENIED_ERROR": {
      // MySQL says how it saw the login: "Access denied for user 'csgame'@'10.0.0.5' (using password: YES)".
      const seen = /@'([^']*)'/.exec(said)?.[1] || "localhost";
      if (/using password: NO/.test(said)) {
        return { advice: `MySQL turned down the login ("${said}"). No password was sent: DB_PASSWORD in .env is empty, or starts with # ` +
          `(wrap a password like that in quotes: DB_PASSWORD="#secret").` };
      }
      const seenLocal = ["localhost", "127.0.0.1", "::1"].includes(seen);
      return { advice: `MySQL turned down the login ("${said}"). ` + (seenLocal
        ? `Either DB_PASSWORD is wrong or there's no user "${c.user}". Try the same login yourself with: mysql -u ${c.user} -p\n`
        : `MySQL sees this server as ${seen}, so "${c.user}" needs an account for that address – one made for 'localhost' doesn't count.${sameServer}\n`) +
        createUser(seenLocal ? "localhost" : seen) };
    }
    case "ER_HOST_NOT_PRIVILEGED": {
      const seen = /Host '([^']*)'/.exec(said)?.[1] || "this server";
      return { advice: `MySQL doesn't accept logins from ${seen} ("${said}").${sameServer}\n` + createUser(seen) };
    }
    case "ER_DBACCESS_DENIED_ERROR":
      return { advice: `User "${c.user}" can't use the database "${c.database}" (it may not exist yet). As a MySQL admin, run:\n` +
        `  CREATE DATABASE IF NOT EXISTS \`${c.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;\n` +
        `  GRANT ALL PRIVILEGES ON \`${c.database}\`.* TO '${c.user}'@'localhost';` };
    case "ER_BAD_DB_ERROR":
      return { advice: `The database "${c.database}" doesn't exist and user "${c.user}" can't create it. As a MySQL admin, run:\n` +
        `  CREATE DATABASE \`${c.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;` };
    default:
      return null;
  }
}

let pool = null;
let connecting = null;

async function open(c) {
  const options = {
    ...(c.socket ? { socketPath: c.socket } : { host: c.host, port: c.port }), user: c.user, password: c.password,
    ssl: c.ssl ? {} : undefined, charset: "UTF8MB4_UNICODE_CI", connectionLimit: 10, connectTimeout: 10_000,
    // Values only ever go into queries through ? placeholders. These make sure a value can't turn into
    // SQL even by accident: an object (say, from a JSON body) is sent as text rather than expanded
    // into "column = value" pairs, and a query can never run more than one statement.
    stringifyObjects: true, multipleStatements: false,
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

// Columns added after a table was first created. CREATE TABLE IF NOT EXISTS leaves an existing
// table alone, so these are added to older databases here, each followed by anything that fills it in.
//   - Students who signed up before emails were needed count as verified (the column's default), and
//     keep logging in with their username.
//   - Teachers' last visit starts at the moment it's first recorded, so nobody gets a reminder for
//     time away from before it was.
//   - Anyone who had unsubscribed from announcements doesn't get reminders either.
const ADDED_COLUMNS = [
  ["students", "email", "ADD COLUMN email VARCHAR(254) NULL UNIQUE"],
  ["students", "email_verified", "ADD COLUMN email_verified TINYINT(1) NOT NULL DEFAULT 1"],
  ["teachers", "last_seen", "ADD COLUMN last_seen BIGINT NOT NULL DEFAULT 0", p => p.query("UPDATE teachers SET last_seen = ?", [Date.now()])],
  ["email_prefs", "reminders", "ADD COLUMN reminders TINYINT(1) NOT NULL DEFAULT 1", p => p.query("UPDATE email_prefs SET reminders = 0 WHERE opted_out = 1")],
];
async function migrate(p) {
  for (const [table, column, change, fill] of ADDED_COLUMNS) {
    const [rows] = await p.query("SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?", [table, column]);
    if (rows.length) continue;
    await p.query(`ALTER TABLE ${table} ${change}`);
    if (fill) await fill(p);
  }
}

// Connects, creates any missing tables and runs the one-off import of data/db.json. Safe to call more than once.
function connect() {
  connecting ??= (async () => {
    const c = config();
    try {
      pool = await open(c);
    } catch (err) {
      const explained = await explain(err, c);
      if (!explained) throw err;
      throw Object.assign(new DatabaseConfigError(`Couldn't connect to the database: ${explained.advice}`), { retryable: Boolean(explained.retryable) });
    }
    for (const sql of SCHEMA) await pool.query(sql);
    await migrate(pool);
    await require("./legacy-import").importJsonFile();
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
